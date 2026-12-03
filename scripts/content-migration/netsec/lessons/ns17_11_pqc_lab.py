"""Lab 17/11: gotowość postkwantowa.

1) PqcLab.java bench (JDK 25): ML-KEM vs X25519, ML-DSA vs Ed25519/ECDSA, TLS 1.3 w procesie (hybryda X25519MLKEM768 vs
   klasyczny x25519 vs serwer tylko secp256r1 → HelloRetryRequest), skan CBOM kodu labów tego katalogu.
2) Zgodność z OpenSSL 3.5 (debian:trixie w Dockerze): trzy serwery s_server z różnymi grupami, klient JDK 25 z domyślną
   konfiguracją; grupa odczytana z ServerHello oraz s_client do OpenSSL z ML-KEM. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns17_11_pqc_lab.py [--json] [--keep-image]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "ns17_11_pqc_lab", "PqcLab.java")
IMG = "debian:trixie"
JH = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
JAVA, KEYTOOL = os.path.join(JH, "bin", "java"), os.path.join(JH, "bin", "keytool")
SERVERS = [("hybryda", 18451, "X25519MLKEM768:X25519"), ("klasyczny_x25519", 18452, "X25519"), ("tylko_secp384r1", 18453, "secp384r1")]

SCRIPT = r"""
set +e
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq >/dev/null 2>&1 && apt-get install -y -qq openssl >/dev/null 2>&1
cd /tmp
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout k.pem -out c.pem -days 1 -subj /CN=localhost -addext subjectAltName=DNS:localhost >/dev/null 2>&1
cp c.pem /out/ossl.pem
openssl version > /out/version.txt
openssl list -kem-algorithms 2>/dev/null | grep -i mlkem | head -3 > /out/kems.txt
openssl s_server -accept 4451 -cert c.pem -key k.pem -groups X25519MLKEM768:X25519 -www -quiet > /out/s1.log 2>&1 &
openssl s_server -accept 4452 -cert c.pem -key k.pem -groups X25519 -www -quiet > /out/s2.log 2>&1 &
openssl s_server -accept 4453 -cert c.pem -key k.pem -groups secp384r1 -www -quiet > /out/s3.log 2>&1 &
sleep 1
echo | openssl s_client -connect 127.0.0.1:4451 -groups X25519MLKEM768 -brief 2>&1 | grep -i -E "group|protocol" > /out/sc_hybrid.txt
echo | openssl s_client -connect 127.0.0.1:4452 -groups X25519MLKEM768 -brief 2>&1 | grep -i -E "group|alert|error" | head -2 > /out/sc_nomatch.txt
touch /out/ready
while [ ! -f /out/stop ]; do sleep 1; done
"""


def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    return r.returncode, (r.stdout + r.stderr).strip()


def kv(out):
    return dict(l.split("\t", 1) for l in out.splitlines() if "\t" in l)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    work = tempfile.mkdtemp(prefix="ns17pqc")
    ks = os.path.join(work, "ks.p12")
    had = sh(["docker", "images", "-q", IMG])[1] != ""
    res = {}
    try:
        sh([KEYTOOL, "-genkeypair", "-alias", "lab", "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=localhost",
            "-ext", "SAN=dns:localhost,ip:127.0.0.1", "-validity", "2", "-keystore", ks, "-storetype", "PKCS12",
            "-storepass", "Lab17-Pqc", "-keypass", "Lab17-Pqc"])
        res["bench"] = kv(sh([JAVA, "-Dstdout.encoding=UTF-8", SRC, "bench", ks, HERE])[1])
        res["java"] = sh([JAVA, "-version"])[1].splitlines()[0]
        # OpenSSL 3.5 w kontenerze
        sh(["docker", "rm", "-f", "ns17pqc"])
        ports = sum([["-p", f"127.0.0.1:{p}:{4450 + i + 1}"] for i, (_, p, _) in enumerate(SERVERS)], [])
        proc = subprocess.Popen(["docker", "run", "--rm", "-i", "--name", "ns17pqc", "-v", f"{work}:/out"] + ports + [IMG, "sh", "-s"],
                                stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        proc.stdin.write(SCRIPT.encode("utf-8")); proc.stdin.close()   # bajty: bez zamiany LF na CRLF w Windows
        for _ in range(300):
            if os.path.exists(os.path.join(work, "ready")): break
            time.sleep(1)
        inter = {}
        for name, port, groups in SERVERS:
            inter[name] = {"server_groups": groups, "java": kv(sh([JAVA, "-Dstdout.encoding=UTF-8", SRC, "client", str(port), os.path.join(work, "ossl.pem")])[1]).get("result", "BŁĄD")}
        res["interop"] = inter
        rd = lambda f: open(os.path.join(work, f), encoding="utf-8", errors="replace").read().strip()
        res["openssl_version"] = rd("version.txt")
        res["openssl_kems"] = rd("kems.txt")
        res["sc_hybrid"] = rd("sc_hybrid.txt")
        res["sc_nomatch"] = rd("sc_nomatch.txt")
        open(os.path.join(work, "stop"), "w").close()
        try: proc.wait(20)
        except Exception: sh(["docker", "rm", "-f", "ns17pqc"])
    finally:
        sh(["docker", "rm", "-f", "ns17pqc"])
        if not had and "--keep-image" not in sys.argv:
            sh(["docker", "rmi", IMG])
        shutil.rmtree(work, ignore_errors=True)
    b = res["bench"]
    assert "X25519MLKEM768:1120" in b["tls_default"] and "|true|" in b["tls_server_classic"]
    assert "X25519MLKEM768" in res["interop"]["hybryda"]["java"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
