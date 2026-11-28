"""Lab 07/11: certificate pinning — przypinanie kluczy (SPKI) a rotacje certyfikatów.

openssl buduje root, dwa certyfikaty pośrednie (I1, I2) i trzy wersje certyfikatu serwera:
  v1 — klucz A, wystawca I1; v2 — klucz B (rotacja klucza), I1; v3 — klucz C, nowy pośredni I2.
Pin = base64(SHA-256(SubjectPublicKeyInfo DER)) jak w HPKP/OkHttp („sha256/…”); klucz zapasowy B
wygenerowany z wyprzedzeniem. Klient Pythona robi prawdziwy handshake z weryfikacją PKIX,
pobiera zweryfikowany łańcuch (SSLSocket.get_verified_chain, Python 3.13) i sprawdza politykę pinów.
Macierz: 5 polityk × 3 wersje serwera + atak MITM z certyfikatem od innego zaufanego CA.
Uruchom: python -I ns07_11_pinning_lab.py [--json]   (openssl w PATH)
"""
import base64
import hashlib
import json
import os
import shutil
import socket
import ssl
import subprocess
import sys
import tempfile
import threading

HOST = "pay.partner.test"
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
"""


def sh(d, *a, out=False):
    r = subprocess.run(list(a), cwd=d, capture_output=True)
    assert r.returncode == 0, r.stderr.decode()
    return r.stdout


def spki_pin_from_key(d, key):
    der = sh(d, "openssl", "pkey", "-in", key, "-pubout", "-outform", "DER", out=True)
    return base64.b64encode(hashlib.sha256(der).digest()).decode()


def spki_pin_from_cert_der(der_cert, d, tag):
    p = os.path.join(d, tag + ".der")
    open(p, "wb").write(der_cert)
    pub = sh(d, "openssl", "x509", "-inform", "DER", "-in", p, "-pubkey", "-noout").decode()
    open(p + ".pub", "w").write(pub)
    der = sh(d, "openssl", "pkey", "-pubin", "-in", p + ".pub", "-outform", "DER")
    return base64.b64encode(hashlib.sha256(der).digest()).decode()


def build(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/"), h=HOST))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("5000\n")
    c = ["openssl", "ca", "-batch", "-config", "ca.cnf", "-notext", "-startdate", "20261101000000Z", "-enddate", "20271101000000Z"]
    for n, cn in [("root", "Partner Root"), ("i1", "Partner Issuing 1"), ("i2", "Partner Issuing 2"), ("A", HOST), ("B", HOST), ("C", HOST),
                  ("evilroot", "Public Root X"), ("evil", HOST)]:
        sh(d, "openssl", "req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", n + ".key",
           "-out", n + ".csr", "-subj", "/CN=" + cn)
    sh(d, *c, "-selfsign", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", "root.csr", "-out", "root.pem")
    sh(d, *c, "-selfsign", "-keyfile", "evilroot.key", "-extensions", "ca_ext", "-in", "evilroot.csr", "-out", "evilroot.pem")
    for i in ("i1", "i2"):
        sh(d, *c, "-cert", "root.pem", "-keyfile", "root.key", "-extensions", "ca_ext", "-in", i + ".csr", "-out", i + ".pem")
    for leaf, ca in (("A", "i1"), ("B", "i1"), ("C", "i2")):
        sh(d, *c, "-cert", ca + ".pem", "-keyfile", ca + ".key", "-extensions", "leaf", "-in", leaf + ".csr", "-out", leaf + ".pem")
        open(os.path.join(d, leaf + "-full.pem"), "w").write(open(os.path.join(d, leaf + ".pem")).read() + open(os.path.join(d, ca + ".pem")).read())
    sh(d, *c, "-cert", "evilroot.pem", "-keyfile", "evilroot.key", "-extensions", "leaf", "-in", "evil.csr", "-out", "evil.pem")
    open(os.path.join(d, "trust.pem"), "w").write(open(os.path.join(d, "root.pem")).read() + open(os.path.join(d, "evilroot.pem")).read())
    return {n: spki_pin_from_key(d, n + ".key") for n in ("root", "i1", "i2", "A", "B", "C")}


def chain_pins(d, full, key):
    sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    sctx.load_cert_chain(os.path.join(d, full), os.path.join(d, key))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def run():
        c, _ = s.accept()
        try:
            with sctx.wrap_socket(c, server_side=True) as t:
                t.recv(1)
        except (ssl.SSLError, OSError):
            pass
    th = threading.Thread(target=run, daemon=True); th.start()
    cctx = ssl.create_default_context(cafile=os.path.join(d, "trust.pem"))  # ufa dwóm „publicznym” CA
    with socket.create_connection(s.getsockname()) as raw, cctx.wrap_socket(raw, server_hostname=HOST) as t:
        chain = t.get_verified_chain()
        pins = [spki_pin_from_cert_der(c if isinstance(c, (bytes, bytearray)) else c.public_bytes(ssl.Encoding.DER),
                                       d, f"{full}-{i}") for i, c in enumerate(chain)]
    th.join(2)
    return pins


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0711-")
    try:
        keypins = build(d)
        servers = {"v1 (klucz A, I1)": ("A-full.pem", "A.key"), "v2 (klucz B, I1)": ("B-full.pem", "B.key"),
                   "v3 (klucz C, I2)": ("C-full.pem", "C.key"), "MITM (inne zaufane CA)": ("evil.pem", "evil.key")}
        chains = {k: chain_pins(d, *v) for k, v in servers.items()}
    finally:
        shutil.rmtree(d, ignore_errors=True)
    P = keypins
    policies = {
        "brak pinningu": None,
        "liść A": {P["A"]},
        "liść A + zapasowy B": {P["A"], P["B"]},
        "pośredni I1": {P["i1"]},
        "root partnera": {P["root"]},
    }
    matrix = {pol: {srv: (True if pins is None else bool(pins & set(chain))) for srv, chain in chains.items()} for pol, pins in policies.items()}
    m = matrix
    assert m["brak pinningu"] == {k: True for k in chains}
    assert list(m["liść A"].values()) == [True, False, False, False]
    assert list(m["liść A + zapasowy B"].values()) == [True, True, False, False]
    assert list(m["pośredni I1"].values()) == [True, True, False, False]
    assert list(m["root partnera"].values()) == [True, True, True, False]
    assert chains["v1 (klucz A, I1)"][0] == P["A"] and chains["v1 (klucz A, I1)"][-1] == P["root"]
    out = dict(pins={k: "sha256/" + v for k, v in P.items()}, chains={k: ["sha256/" + p for p in v] for k, v in chains.items()},
               matrix=matrix, chain_len={k: len(v) for k, v in chains.items()})
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in out["pins"].items():
        print(f"  pin {k:5} {v}")
    print()
    print(f"{'':22}" + "".join(f"{s[:14]:>16}" for s in chains))
    for pol, row in matrix.items():
        print(f"{pol:22}" + "".join(f"{('OK' if v else 'ODRZUCONY'):>16}" for v in row.values()))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
