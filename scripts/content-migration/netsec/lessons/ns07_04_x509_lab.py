"""Lab 07/04: certyfikaty X.509 i łańcuch zaufania — własne CA i sześć scenariuszy walidacji.

openssl buduje: root CA (EC P-256, CA:TRUE), intermediate CA (CA:TRUE, pathlen:0), certyfikaty
liści dla api.atlas.test (poprawny, wygasły, z błędnym SAN, z EKU tylko clientAuth) oraz „fałszywe CA”
(liść bez CA:TRUE, który podpisuje inny certyfikat). Walidacja openssl verify z -purpose sslserver
i -verify_hostname oraz prawdziwy handshake Pythona: serwer wysyła sam liść kontra liść + intermediate.
Uruchom: python -I ns07_04_x509_lab.py [--json]   (wymaga openssl w PATH)
"""
import json
import os
import re
import shutil
import socket
import ssl
import subprocess
import sys
import tempfile
import threading

HOST = "api.atlas.test"
CNF = """[ca]
default_ca = d
[d]
database = {d}/index.txt
new_certs_dir = {d}
serial = {d}/serial
default_md = sha256
policy = p
copy_extensions = none
unique_subject = no
[p]
commonName = supplied
[root_ext]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
[inter_ext]
basicConstraints = critical,CA:TRUE,pathlen:0
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid
[leaf_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:{host},DNS:www.atlas.test
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid
[badsan_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:old.atlas.test
[client_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = clientAuth
subjectAltName = DNS:{host}
[fakeca_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature,keyCertSign
subjectAltName = DNS:{host}
"""


def sh(*a, cwd):
    r = subprocess.run(list(a), cwd=cwd, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr)


def build(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/"), host=HOST))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("1000\n")
    cnf = os.path.join(d, "ca.cnf")

    def key(n):
        sh("openssl", "genpkey", "-algorithm", "EC", "-pkeyopt", "ec_paramgen_curve:P-256", "-out", n + ".key", cwd=d)

    def csr(n, cn):
        sh("openssl", "req", "-new", "-key", n + ".key", "-subj", "/CN=" + cn, "-out", n + ".csr", cwd=d)

    def sign(n, ca, ext, start="20261101000000Z", end="20271201000000Z", selfsign=False):
        args = ["openssl", "ca", "-batch", "-config", cnf, "-extensions", ext, "-in", n + ".csr", "-out", n + ".pem",
                "-startdate", start, "-enddate", end, "-notext"]
        args += ["-selfsign", "-keyfile", n + ".key"] if selfsign else ["-cert", ca + ".pem", "-keyfile", ca + ".key"]
        rc, out = sh(*args, cwd=d)
        assert rc == 0, out

    for n, cn in [("root", "Atlas Root CA"), ("inter", "Atlas Issuing CA 1"), ("leaf", HOST), ("expired", HOST),
                  ("badsan", HOST), ("client", HOST), ("fakeca", "Atlas Fake CA"), ("victim", HOST)]:
        key(n); csr(n, cn)
    sign("root", None, "root_ext", end="20361101000000Z", selfsign=True)
    sign("inter", "root", "inter_ext", end="20311101000000Z")
    sign("leaf", "inter", "leaf_ext")
    sign("expired", "inter", "leaf_ext", start="20250101000000Z", end="20250401000000Z")
    sign("badsan", "inter", "badsan_ext")
    sign("client", "inter", "client_ext")
    sign("fakeca", "inter", "fakeca_ext")
    sign("victim", "fakeca", "leaf_ext")


def verify(d, leaf, chain=("inter",), host=HOST):
    args = ["openssl", "verify", "-CAfile", "root.pem", "-purpose", "sslserver", "-verify_hostname", host,
            "-attime", "1795770000"]  # 2026-11-27 (stały czas, powtarzalny wynik)
    for c in chain:
        args += ["-untrusted", c + ".pem"]
    rc, out = sh(*(args + [leaf + ".pem"]), cwd=d)
    m = re.search(r"error (\d+) at (\d+) depth lookup: (.+)", out)
    return dict(ok=rc == 0, code=int(m.group(1)) if m else 0, depth=int(m.group(2)) if m else None,
                msg=m.group(3).strip() if m else "OK")


def fields(d, n):
    _, out = sh("openssl", "x509", "-in", n + ".pem", "-noout", "-subject", "-issuer", "-dates", "-ext",
                "basicConstraints,keyUsage,extendedKeyUsage,subjectAltName", cwd=d)
    return out.strip()


def handshake(d, send_chain):
    sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    if send_chain:
        open(os.path.join(d, "fullchain.pem"), "w").write(open(os.path.join(d, "leaf.pem")).read() + open(os.path.join(d, "inter.pem")).read())
        sctx.load_cert_chain(os.path.join(d, "fullchain.pem"), os.path.join(d, "leaf.key"))
    else:
        sctx.load_cert_chain(os.path.join(d, "leaf.pem"), os.path.join(d, "leaf.key"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def srv():
        c, _ = s.accept()
        try:
            with sctx.wrap_socket(c, server_side=True) as t:
                t.recv(1)
        except (ssl.SSLError, OSError):
            pass
    th = threading.Thread(target=srv); th.start()
    cctx = ssl.create_default_context(cafile=os.path.join(d, "root.pem"))
    try:
        with socket.create_connection(s.getsockname()) as raw, cctx.wrap_socket(raw, server_hostname=HOST) as t:
            res = "OK, łańcuch: " + " → ".join(x["subject"][0][0][1] for x in [t.getpeercert()]) + " (+ intermediate)"
    except ssl.SSLCertVerificationError as e:
        res = e.verify_message
    th.join(3)
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0704-")
    try:
        build(d)
        sc = {
            "poprawny łańcuch": verify(d, "leaf"),
            "brak intermediate": verify(d, "leaf", chain=()),
            "wygasły": verify(d, "expired"),
            "zła nazwa (SAN old.atlas.test)": verify(d, "badsan"),
            "EKU tylko clientAuth": verify(d, "client"),
            "liść jako CA": verify(d, "victim", chain=("fakeca", "inter")),
            "inna nazwa hosta (www)": verify(d, "leaf", host="www.atlas.test"),
        }
        f = {n: fields(d, n) for n in ("root", "inter", "leaf")}
        hs_leaf, hs_chain = handshake(d, False), handshake(d, True)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    codes = {k: v["code"] for k, v in sc.items()}
    assert sc["poprawny łańcuch"]["ok"] and sc["inna nazwa hosta (www)"]["ok"]
    assert codes["brak intermediate"] == 20 and codes["wygasły"] == 10 and codes["zła nazwa (SAN old.atlas.test)"] == 62
    assert codes["EKU tylko clientAuth"] == 26 and codes["liść jako CA"] == 79, codes
    assert "unable to get local issuer certificate" in hs_leaf and hs_chain.startswith("OK")
    out = dict(sc=sc, fields=f, hs_leaf=hs_leaf, hs_chain=hs_chain)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in f.items():
        print(f"== {k} ==\n{v}\n")
    for k, v in sc.items():
        print(f"{k:32} {'OK' if v['ok'] else 'BŁĄD'}  kod {v['code']} głębokość {v['depth']}: {v['msg']}")
    print("Handshake, serwer wysyła sam liść:", hs_leaf)
    print("Handshake, serwer wysyła liść + intermediate:", hs_chain)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
