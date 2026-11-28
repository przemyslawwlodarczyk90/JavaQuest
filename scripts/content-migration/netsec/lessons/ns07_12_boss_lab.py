"""Incident Lab 07/12 (Boss): TLS Trust Failure po rotacji certyfikatów.

Usługa wypłat (klient JDK — sonda TlsProbe.java z lekcji 07/08) łączy się z:
  - bazą db.atlas.internal (TLS jak PostgreSQL z sslmode=verify-full; tu bez SSLRequest),
  - API partnera pay.partner.test przez mTLS (certyfikat klienta z CA usług Atlas).
Trzy fazy: przed rotacją (wszystko działa), po rotacji (trzy różne awarie), po naprawach.
Rotacja: CA bazy wymieniło certyfikat pośredni (I1 → I2), partner wdrożył nowy certyfikat bez
łańcucha, a job odnawiający certyfikat klienta mTLS nie zadziałał (certyfikat wygasł).
Aplikacja ufała certyfikatowi pośredniemu bazy zamiast roota — to druga połowa problemu z bazą.
Uruchom: python -I ns07_12_boss_lab.py [--json]   (openssl w PATH, JDK 25)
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
[db]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:db.atlas.internal
[pay]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:pay.partner.test
[cli]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = clientAuth
subjectAltName = URI:spiffe://atlas.test/ns/app/sa/payouts
"""


def sh(d, *a):
    r = subprocess.run(list(a), cwd=d, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


def build(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/")))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("6000\n")
    names = {"dbroot": "Atlas DB Root", "dbi1": "Atlas DB Issuing 1", "dbi2": "Atlas DB Issuing 2", "db1": "db", "db2": "db",
             "proot": "Partner Root", "pint": "Partner Issuing", "pay1": "pay", "pay2": "pay",
             "sroot": "Atlas Service Root", "cli1": "payouts", "cli2": "payouts"}
    for n, cn in names.items():
        sh(d, "openssl", "req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", n + ".key",
           "-out", n + ".csr", "-subj", "/CN=" + cn)
    ok = ["-startdate", "20261101000000Z", "-enddate", "20271101000000Z"]
    c = ["openssl", "ca", "-batch", "-config", "ca.cnf", "-notext"]
    for r in ("dbroot", "proot", "sroot"):
        sh(d, *c, *ok, "-selfsign", "-keyfile", r + ".key", "-extensions", "ca_ext", "-in", r + ".csr", "-out", r + ".pem")

    def sign(n, ca, ext, val=ok):
        sh(d, *c, *val, "-cert", ca + ".pem", "-keyfile", ca + ".key", "-extensions", ext, "-in", n + ".csr", "-out", n + ".pem")
    sign("dbi1", "dbroot", "ca_ext"); sign("dbi2", "dbroot", "ca_ext"); sign("pint", "proot", "ca_ext")
    sign("db1", "dbi1", "db"); sign("db2", "dbi2", "db")
    sign("pay1", "pint", "pay"); sign("pay2", "pint", "pay")
    sign("cli1", "sroot", "cli", ["-startdate", "20261101000000Z", "-enddate", "20261126000000Z"])  # wygasł 26.11
    sign("cli2", "sroot", "cli")
    cat = lambda out, *fs: open(os.path.join(d, out), "w").write("".join(open(os.path.join(d, f)).read() for f in fs))
    cat("db1-full.pem", "db1.pem", "dbi1.pem"); cat("db2-full.pem", "db2.pem", "dbi2.pem")
    cat("pay1-full.pem", "pay1.pem", "pint.pem")
    cat("trust-old.pem", "dbi1.pem", "proot.pem")   # błąd: zaufany pośredni bazy zamiast roota
    cat("trust-fixed.pem", "dbroot.pem", "proot.pem")
    cat("services-ca.pem", "sroot.pem")
    for n in ("cli1", "cli2"):
        sh(d, "openssl", "pkcs12", "-export", "-inkey", n + ".key", "-in", n + ".pem", "-out", n + ".p12", "-passout", "pass:lab")


def serve(d, cert, key, mtls):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(os.path.join(d, cert), os.path.join(d, key))
    if mtls:
        ctx.verify_mode = ssl.CERT_REQUIRED
        ctx.load_verify_locations(os.path.join(d, "services-ca.pem"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def run():
        c, _ = s.accept()
        t = ctx.wrap_socket(c, server_side=True, do_handshake_on_connect=False)
        try:
            t.do_handshake(); t.sendall(b"x"); t.recv(1)
        except (ssl.SSLError, OSError):
            time.sleep(1.0)
        finally:
            t.close()
    th = threading.Thread(target=run, daemon=True); th.start()
    return s.getsockname()[1], th


def probe(d, port, host, trust, p12=None):
    args = [JAVA, "-Dstdout.encoding=UTF-8", PROBE, str(port), host, os.path.join(d, trust), "-", "-"]
    if p12:
        args += [os.path.join(d, p12), "lab"]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", timeout=60)
    out = (r.stdout or r.stderr).strip()
    return out.split(" || ")[0].replace("FAIL SSLHandshakeException: ", "FAIL ").replace(" sun.security.provider.certpath.SunCertPathBuilderException:", "")


PHASES = {
    "przed rotacją": dict(db=("db1-full.pem", "db1.key"), pay=("pay1-full.pem", "pay1.key"), trust="trust-old.pem", cli="cli2.p12"),
    "po rotacji": dict(db=("db2-full.pem", "db2.key"), pay=("pay2.pem", "pay2.key"), trust="trust-old.pem", cli="cli1.p12"),
    "po naprawach": dict(db=("db2-full.pem", "db2.key"), pay=("pay2-full.pem", "pay2.key"), trust="trust-fixed.pem", cli="cli2.p12"),
}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0712-")
    res = {}
    try:
        build(d)
        open(os.path.join(d, "pay2-full.pem"), "w").write(open(os.path.join(d, "pay2.pem")).read() + open(os.path.join(d, "pint.pem")).read())
        for ph, cfg in PHASES.items():
            r = {}
            port, th = serve(d, *cfg["db"], False); r["db"] = probe(d, port, "db.atlas.internal", cfg["trust"]); th.join(3)
            port, th = serve(d, *cfg["pay"], True); r["pay"] = probe(d, port, "pay.partner.test", cfg["trust"], cfg["cli"]); th.join(3)
            res[ph] = r
        # krok pośredni: tylko podany łańcuch partnera i nowy certyfikat klienta, truststore wciąż stary
        port, th = serve(d, "pay2-full.pem", "pay2.key", True)
        partial_pay = probe(d, port, "pay.partner.test", "trust-old.pem", "cli1.p12"); th.join(3)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    b, a, f = res["przed rotacją"], res["po rotacji"], res["po naprawach"]
    assert b["db"].startswith("OK") and b["pay"].startswith("OK")
    assert "PKIX" in a["db"] and "PKIX" in a["pay"]
    assert "certificate_expired" in partial_pay
    assert f["db"].startswith("OK") and f["pay"].startswith("OK")
    out = dict(res=res, partial_pay=partial_pay)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for ph, r in res.items():
        print(f"== {ph}\n  baza:    {r['db'][:140]}\n  partner: {r['pay'][:140]}")
    print("Partner po dodaniu łańcucha, ze starym certyfikatem klienta:", partial_pay[:140])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
