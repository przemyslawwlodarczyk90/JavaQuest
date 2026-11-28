"""Lab 07/08: diagnostyka SSLHandshakeException — osiem zepsutych serwerów, prawdziwy klient Javy.

openssl buduje CA (root + intermediate) i certyfikaty; serwery Pythona (moduł ssl) mają po jednym
błędzie konfiguracji, a sonda ns07_08_debug_lab/TlsProbe.java (JDK) łączy się z nimi jak aplikacja
i wypisuje wyjątek. Dla każdego przypadku zapisujemy komunikat JSSE i kategorię przyczyny,
żeby zbudować drzewo decyzji diagnostyki.
Uruchom: python -I ns07_08_debug_lab.py [--json]   (openssl w PATH, JDK 25)
"""
import json
import os
import shutil
import socket
import ssl
import subprocess
import sys
import tempfile
import threading
import time

JDK = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
JAVA = os.path.join(JDK, "bin", "java")
HERE = os.path.dirname(os.path.abspath(__file__))
PROBE = os.path.join(HERE, "ns07_08_debug_lab", "TlsProbe.java")
HOST = "api.atlas.test"
CNF = """[ca]
default_ca = d
[d]
database = {d}/index.txt
new_certs_dir = {d}
serial = {d}/serial
default_md = sha256
policy = p
unique_subject = no
[p]
commonName = supplied
[ca_ext]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
[leaf]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:{h}
[wrongname]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:old-api.atlas.test
[clientonly]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = clientAuth
subjectAltName = DNS:{h}
[clientcert]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = clientAuth
"""


def sh(d, *a):
    r = subprocess.run(list(a), cwd=d, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


def build(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/"), h=HOST))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("3000\n")
    names = {"root": "Atlas Root", "inter": "Atlas Issuing", "ok": HOST, "expired": HOST, "wrongname": HOST, "clientonly": HOST,
             "rogue": HOST, "client": "svc-reports"}
    for n, cn in names.items():
        sh(d, "openssl", "req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", n + ".key",
           "-out", n + ".csr", "-subj", "/CN=" + cn)
    c = ["openssl", "ca", "-batch", "-config", "ca.cnf", "-notext"]
    v = ["-startdate", "20261101000000Z", "-enddate", "20271101000000Z"]
    sh(d, *c, *v, "-selfsign", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", "root.csr", "-out", "root.pem")
    sh(d, *c, *v, "-cert", "root.pem", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", "inter.csr", "-out", "inter.pem")
    for n, ext in [("ok", "leaf"), ("wrongname", "wrongname"), ("clientonly", "clientonly"), ("client", "clientcert")]:
        sh(d, *c, *v, "-cert", "inter.pem", "-keyfile", "inter.key", "-extensions", ext, "-in", n + ".csr", "-out", n + ".pem")
    sh(d, *c, "-startdate", "20250101000000Z", "-enddate", "20250301000000Z", "-cert", "inter.pem", "-keyfile", "inter.key",
       "-extensions", "leaf", "-in", "expired.csr", "-out", "expired.pem")
    sh(d, "openssl", "req", "-x509", "-key", "rogue.key", "-in", "rogue.csr", "-out", "rogue.pem", "-days", "30",
       "-addext", "subjectAltName=DNS:" + HOST)
    for n in ("ok", "expired", "wrongname", "clientonly"):
        open(os.path.join(d, n + "-full.pem"), "w").write(open(os.path.join(d, n + ".pem")).read() + open(os.path.join(d, "inter.pem")).read())
    sh(d, "openssl", "pkcs12", "-export", "-inkey", "client.key", "-in", "client.pem", "-certfile", "inter.pem", "-out", "client.p12", "-passout", "pass:lab")


SCENARIOS = {  # nazwa: (plik certyfikatu, klucz, opcje serwera, opcje klienta)
    "poprawny serwer": ("ok-full.pem", "ok.key", {}, {}),
    "samopodpisany certyfikat": ("rogue.pem", "rogue.key", {}, {}),
    "brak certyfikatu pośredniego": ("ok.pem", "ok.key", {}, {}),
    "certyfikat wygasły": ("expired-full.pem", "expired.key", {}, {}),
    "nazwa spoza SAN": ("wrongname-full.pem", "wrongname.key", {}, {}),
    "EKU tylko clientAuth": ("clientonly-full.pem", "clientonly.key", {}, {}),
    "serwer tylko TLS 1.2, klient tylko 1.3": ("ok-full.pem", "ok.key", {"max": "1.2"}, {"protocols": "TLSv1.3"}),
    "brak wspólnego zestawu szyfrów": ("ok-full.pem", "ok.key", {"max": "1.2", "ciphers": "ECDHE-ECDSA-CHACHA20-POLY1305"},
                                       {"protocols": "TLSv1.2", "suites": "TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384"}),
    "serwer wymaga mTLS, klient bez certyfikatu": ("ok-full.pem", "ok.key", {"mtls": True}, {}),
    "mTLS z certyfikatem klienta": ("ok-full.pem", "ok.key", {"mtls": True}, {"client": True}),
}


def serve(d, cert, key, o):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(os.path.join(d, cert), os.path.join(d, key))
    if o.get("max") == "1.2":
        ctx.maximum_version = ssl.TLSVersion.TLSv1_2
    if o.get("ciphers"):
        ctx.set_ciphers(o["ciphers"])
    if o.get("mtls"):
        ctx.verify_mode = ssl.CERT_REQUIRED
        ctx.load_verify_locations(os.path.join(d, "root.pem"))
        ctx.load_verify_locations(os.path.join(d, "inter.pem"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(4)

    def run():
        c, _ = s.accept()
        t = ctx.wrap_socket(c, server_side=True, do_handshake_on_connect=False)
        try:
            t.do_handshake()
            t.sendall(b"x")
            t.recv(1)
        except (ssl.SSLError, OSError):
            time.sleep(1.0)  # daj klientowi odczytać alert przed zamknięciem (inaczej RST na Windows)
        finally:
            t.close()
    th = threading.Thread(target=run, daemon=True); th.start()
    return s.getsockname()[1], th


def probe(d, port, o):
    args = [JAVA, "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8", PROBE, str(port), HOST, os.path.join(d, "root.pem"), o.get("protocols", "-"), o.get("suites", "-")]
    if o.get("client"):
        args += [os.path.join(d, "client.p12"), "lab"]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", timeout=60)
    return (r.stdout.strip() or r.stderr.strip()).replace(os.linesep, " ")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0708-")
    res = {}
    try:
        build(d)
        for name, (cert, key, so, co) in SCENARIOS.items():
            port, th = serve(d, cert, key, so)
            res[name] = probe(d, port, co)
            th.join(3)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    exp = {
        "poprawny serwer": "OK", "samopodpisany certyfikat": "PKIX path building failed", "brak certyfikatu pośredniego": "PKIX path building failed",
        "certyfikat wygasły": "validity check failed", "nazwa spoza SAN": "No subject alternative DNS name matching",
        "EKU tylko clientAuth": "Extended key usage does not permit", "serwer tylko TLS 1.2, klient tylko 1.3": "protocol_version",
        "brak wspólnego zestawu szyfrów": "handshake_failure", "serwer wymaga mTLS, klient bez certyfikatu": "certificate_required",
        "mTLS z certyfikatem klienta": "OK",
    }
    for k, v in exp.items():
        assert v in res[k], (k, res[k])
    out = dict(res=res, expected=exp)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in res.items():
        print(f"{k:44} {v[:200]}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
