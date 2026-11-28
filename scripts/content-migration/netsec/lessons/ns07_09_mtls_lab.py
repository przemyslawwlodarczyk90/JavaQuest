"""Lab 07/09: mutual TLS — uwierzytelnienie klienta certyfikatem i mapowanie tożsamości.

openssl buduje CA usług (root + intermediate) i certyfikaty klientów z tożsamością SPIFFE w SAN URI
(spiffe://atlas.test/ns/<przestrzeń>/sa/<konto>) oraz „obce” CA. Serwer Pythona wymaga certyfikatu klienta
(CERT_REQUIRED), po handshake’u odczytuje SAN URI i stosuje autoryzację (lista dozwolonych tożsamości
dla zasobu). Klient: sonda JDK z lekcji 07/08 (TlsProbe.java) z keystore PKCS12.
Rozróżniamy: odrzucenie w TLS (uwierzytelnienie) i odmowę w aplikacji (autoryzacja).
Uruchom: python -I ns07_09_mtls_lab.py [--json]   (openssl w PATH, JDK 25)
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
HOST = "payouts.atlas.test"
SPIFFE = "spiffe://atlas.test/ns/{ns}/sa/{sa}"
ALLOWED = {SPIFFE.format(ns="app", sa="reports"): "PAYOUTS_READ", SPIFFE.format(ns="app", sa="payout-approver"): "PAYOUTS_APPROVE"}
CNF = """[ca]
default_ca = d
[d]
database = {d}/index.txt
new_certs_dir = {d}
serial = {d}/serial
default_md = sha256
policy = p
unique_subject = no
copy_extensions = none
[p]
commonName = supplied
[ca_ext]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
[server]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:{h}
"""
CLIENT_EXT = """[c]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = {eku}
subjectAltName = URI:{uri}
"""


def sh(d, *a):
    r = subprocess.run(list(a), cwd=d, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr


def build(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/"), h=HOST))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("4000\n")
    c = ["openssl", "ca", "-batch", "-config", "ca.cnf", "-notext"]
    v = ["-startdate", "20261101000000Z", "-enddate", "20271101000000Z"]

    def req(n, cn):
        sh(d, "openssl", "req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", n + ".key",
           "-out", n + ".csr", "-subj", "/CN=" + cn)
    for n, cn in [("root", "Atlas Service Root"), ("inter", "Atlas Service Issuing"), ("server", HOST)]:
        req(n, cn)
    sh(d, *c, *v, "-selfsign", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", "root.csr", "-out", "root.pem")
    sh(d, *c, *v, "-cert", "root.pem", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", "inter.csr", "-out", "inter.pem")
    sh(d, *c, *v, "-cert", "inter.pem", "-keyfile", "inter.key", "-extensions", "server", "-in", "server.csr", "-out", "server.pem")
    open(os.path.join(d, "server-full.pem"), "w").write(open(os.path.join(d, "server.pem")).read() + open(os.path.join(d, "inter.pem")).read())
    clients = {
        "reports (poprawny)": ("app", "reports", "clientAuth", v, "inter"),
        "billing (poprawny, brak uprawnień)": ("app", "billing", "clientAuth", v, "inter"),
        "reports, certyfikat wygasły": ("app", "reports", "clientAuth", ["-startdate", "20250101000000Z", "-enddate", "20250201000000Z"], "inter"),
        "reports, EKU tylko serverAuth": ("app", "reports", "serverAuth", v, "inter"),
        "obce CA": ("app", "reports", "clientAuth", v, "rogue"),
    }
    req("rogue", "Rogue CA")
    sh(d, "openssl", "req", "-x509", "-key", "rogue.key", "-in", "rogue.csr", "-out", "rogue.pem", "-days", "30",
       "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign")
    for i, (name, (ns, sa, eku, val, ca)) in enumerate(clients.items()):
        n = f"cl{i}"
        req(n, sa)
        open(os.path.join(d, n + ".ext"), "w").write(CLIENT_EXT.format(eku=eku, uri=SPIFFE.format(ns=ns, sa=sa)))
        if ca == "rogue":
            sh(d, "openssl", "x509", "-req", "-in", n + ".csr", "-CA", "rogue.pem", "-CAkey", "rogue.key", "-CAcreateserial", "-out", n + ".pem",
               "-days", "30", "-extfile", n + ".ext", "-extensions", "c")
            chain = ["-certfile", "rogue.pem"]
        else:
            sh(d, "openssl", "ca", "-batch", "-config", "ca.cnf", "-notext", *val, "-cert", "inter.pem", "-keyfile", "inter.key",
               "-extfile", n + ".ext", "-extensions", "c", "-in", n + ".csr", "-out", n + ".pem")
            chain = ["-certfile", "inter.pem"]
        sh(d, "openssl", "pkcs12", "-export", "-inkey", n + ".key", "-in", n + ".pem", *chain, "-out", n + ".p12", "-passout", "pass:lab")
    return {name: f"cl{i}.p12" for i, name in enumerate(clients)}


def serve(d, log):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(os.path.join(d, "server-full.pem"), os.path.join(d, "server.key"))
    ctx.verify_mode = ssl.CERT_REQUIRED
    ctx.load_verify_locations(os.path.join(d, "root.pem"))
    ctx.load_verify_locations(os.path.join(d, "inter.pem"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def run():
        c, _ = s.accept()
        t = ctx.wrap_socket(c, server_side=True, do_handshake_on_connect=False)
        try:
            t.do_handshake()
            cert = t.getpeercert()
            uris = [v for k, v in cert.get("subjectAltName", ()) if k == "URI"]
            role = next((ALLOWED[u] for u in uris if u in ALLOWED), None)
            log.append(dict(tls="OK", identity=uris[0] if uris else None, role=role))
            t.sendall(b"A" if role else b"D")
            t.recv(1)
        except ssl.SSLError as e:
            log.append(dict(tls="FAIL", reason=e.reason))
            time.sleep(1.0)
        except OSError:
            pass
        finally:
            t.close()
    th = threading.Thread(target=run, daemon=True); th.start()
    return s.getsockname()[1], th


def probe(d, port, p12):
    args = [JAVA, "-Dstdout.encoding=UTF-8", PROBE, str(port), HOST, os.path.join(d, "root.pem"), "-", "-"]
    if p12:
        args += [os.path.join(d, p12), "lab"]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", timeout=60)
    return (r.stdout or r.stderr).strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0709-")
    res = {}
    try:
        clients = build(d)
        cases = {"brak certyfikatu klienta": None, **clients}
        for name, p12 in cases.items():
            log = []
            port, th = serve(d, log)
            cl = probe(d, port, p12)
            th.join(3)
            srv = log[0] if log else {}
            res[name] = dict(client=cl, server=srv)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    r = res
    assert "certificate_required" in r["brak certyfikatu klienta"]["client"]
    assert r["reports (poprawny)"]["server"]["role"] == "PAYOUTS_READ" and "read=65" in r["reports (poprawny)"]["client"]
    assert r["billing (poprawny, brak uprawnień)"]["server"]["tls"] == "OK" and "read=68" in r["billing (poprawny, brak uprawnień)"]["client"]
    for k in ("reports, certyfikat wygasły", "reports, EKU tylko serverAuth", "obce CA"):
        assert r[k]["server"].get("tls") == "FAIL", (k, r[k])
    out = dict(res=res, allowed=ALLOWED)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in res.items():
        print(f"{k:38} serwer: {v['server']}\n{'':38} klient: {v['client'][:150]}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
