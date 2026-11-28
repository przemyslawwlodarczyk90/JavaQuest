"""Lab 07/07: keystore, truststore i JSSE w Javie — prawdziwy serwer i klienci JDK.

Przygotowanie (openssl + keytool z JDK): CA firmy, dwa certyfikaty serwera (przed i po rotacji,
nowy klucz), keystore serwera PKCS12 z łańcuchem, truststore aplikacji z CA, „zły” truststore
z samym liściem. Następnie ns07_07_jsse_lab/JsseLab.java: serwer SSLServerSocket (TLS 1.3)
i klienci: cacerts JDK, -Djavax.net.ssl.trustStore, własny TrustManagerFactory, połączony
truststore (cacerts + CA firmy). Po rotacji certyfikatu serwera sprawdzamy, który klient przeżył.
Uruchom: python -I ns07_07_jsse_lab.py [--json]   (openssl w PATH, JAVA_HOME lub domyślny JDK 25)
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

JDK = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
JAVA, KEYTOOL = os.path.join(JDK, "bin", "java"), os.path.join(JDK, "bin", "keytool")
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "ns07_07_jsse_lab", "JsseLab.java")
PW = "changeit-lab"


def sh(d, *a):
    r = subprocess.run(list(a), cwd=d, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    return r.stdout


def prepare(d):
    sh(d, "openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", "ca.key", "-out", "ca.pem",
       "-days", "30", "-subj", "/CN=Atlas Internal CA", "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign")
    open(os.path.join(d, "leaf.ext"), "w").write("basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\n"
                                                 "extendedKeyUsage=serverAuth\nsubjectAltName=DNS:api.atlas.test,DNS:localhost\n")
    for n in ("v1", "v2"):
        sh(d, "openssl", "req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", n + ".key",
           "-out", n + ".csr", "-subj", "/CN=api.atlas.test")
        sh(d, "openssl", "x509", "-req", "-in", n + ".csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-out", n + ".pem",
           "-days", "10", "-extfile", "leaf.ext")
        sh(d, "openssl", "pkcs12", "-export", "-inkey", n + ".key", "-in", n + ".pem", "-certfile", "ca.pem", "-name", "server",
           "-out", "server-" + n + ".p12", "-passout", "pass:" + PW)
    sh(d, KEYTOOL, "-importcert", "-noprompt", "-alias", "atlas-ca", "-file", "ca.pem", "-keystore", "app-trust.p12", "-storetype", "PKCS12", "-storepass", PW)
    sh(d, KEYTOOL, "-importcert", "-noprompt", "-alias", "api-leaf", "-file", "v1.pem", "-keystore", "leaf-trust.p12", "-storetype", "PKCS12", "-storepass", PW)
    lst = sh(d, KEYTOOL, "-list", "-keystore", "server-v1.p12", "-storetype", "PKCS12", "-storepass", PW)
    cac = sh(d, KEYTOOL, "-list", "-cacerts", "-storepass", "changeit")
    chain_len = int(sh(d, KEYTOOL, "-list", "-v", "-keystore", "server-v1.p12", "-storetype", "PKCS12", "-storepass", PW)
                    .split("Certificate chain length: ")[1].split()[0])
    entries = int([l for l in cac.splitlines() if "contains" in l][0].split("contains ")[1].split()[0])
    return dict(server_list=[l for l in lst.splitlines() if "PrivateKeyEntry" in l][0].split(",")[0], chain_len=chain_len, cacerts=entries)


def start(d, ks):
    pf = os.path.join(d, "port.txt")
    if os.path.exists(pf):
        os.remove(pf)
    p = subprocess.Popen([JAVA, SRC, "server", os.path.join(d, ks), PW, pf], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(200):
        if os.path.exists(pf) and open(pf).read().strip():
            return p, open(pf).read().strip()
        time.sleep(0.05)
    raise RuntimeError("serwer nie wystartował")


def client(d, port, mode, ts=None, props=False):
    args = [JAVA]
    if props:
        args += ["-Djavax.net.ssl.trustStore=" + os.path.join(d, ts), "-Djavax.net.ssl.trustStorePassword=" + PW, "-Djavax.net.ssl.trustStoreType=PKCS12"]
    args += [SRC, "client", port, mode]
    if ts and not props:
        args += [os.path.join(d, ts), PW]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
    return r.stdout.strip() or r.stderr.strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0707-")
    srv = None
    try:
        info = prepare(d)
        srv, port = start(d, "server-v1.p12")
        before = {
            "cacerts JDK (domyślnie)": client(d, port, "default"),
            "-Djavax.net.ssl.trustStore=app-trust.p12": client(d, port, "props", "app-trust.p12", props=True),
            "TrustManagerFactory z app-trust.p12": client(d, port, "tmf", "app-trust.p12"),
            "TrustManagerFactory z samym liściem": client(d, port, "tmf", "leaf-trust.p12"),
            "cacerts + CA firmy (merged)": client(d, port, "merged", "app-trust.p12"),
        }
        srv.kill(); srv.wait()
        srv, port = start(d, "server-v2.p12")
        after = {
            "TrustManagerFactory z app-trust.p12": client(d, port, "tmf", "app-trust.p12"),
            "TrustManagerFactory z samym liściem": client(d, port, "tmf", "leaf-trust.p12"),
        }
    finally:
        if srv:
            srv.kill()
        shutil.rmtree(d, ignore_errors=True)
    assert before["cacerts JDK (domyślnie)"].startswith("FAIL") and "PKIX path building failed" in before["cacerts JDK (domyślnie)"]
    assert all(" OK " in " " + before[k] + " " or before[k].startswith("OK") for k in ("-Djavax.net.ssl.trustStore=app-trust.p12", "TrustManagerFactory z app-trust.p12",
                                                    "TrustManagerFactory z samym liściem", "cacerts + CA firmy (merged)"))
    assert after["TrustManagerFactory z app-trust.p12"].startswith("OK") and after["TrustManagerFactory z samym liściem"].startswith("FAIL")
    merged = before["cacerts + CA firmy (merged)"]
    out = dict(info=info, before=before, after=after,
               merged_entries=int(merged.split("merged_entries=")[1].split()[0]), jdk_entries=int(merged.split("jdk_entries=")[1].split()[0]))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("Keystore serwera:", info)
    print("\n== Przed rotacją ==")
    for k, v in before.items():
        print(f"  {k:44} {v[:150]}")
    print("\n== Po rotacji certyfikatu serwera (nowy klucz, to samo CA) ==")
    for k, v in after.items():
        print(f"  {k:44} {v[:150]}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
