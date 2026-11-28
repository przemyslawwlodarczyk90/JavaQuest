"""Lab 07/05: PKI w praktyce — odwołania (CRL, OCSP), Certificate Transparency i ACME.

1. openssl: CA wystawia dwa certyfikaty, jeden zostaje odwołany (keyCompromise). Generujemy CRL,
   sprawdzamy openssl verify -crl_check, a responder OCSP (openssl ocsp w trybie plikowym)
   odpowiada good/revoked.
2. Certificate Transparency (RFC 6962): skróty liści i węzłów z prefiksami 0x00/0x01,
   korzeń drzewa Merkle dla 7 wpisów, dowód włączenia wpisu nr 5 i jego weryfikacja.
3. ACME (RFC 8555): odcisk JWK (RFC 7638, wektor z dokumentu), autoryzacja klucza
   dla wyzwania HTTP-01 i wartość rekordu TXT _acme-challenge dla DNS-01.
Uruchom: python -I ns07_05_pki_lab.py [--json]   (wymaga openssl w PATH)
"""
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

CNF = """[ca]
default_ca = d
[d]
database = {d}/index.txt
new_certs_dir = {d}
serial = {d}/serial
crlnumber = {d}/crlnumber
default_md = sha256
default_crl_days = 7
policy = p
unique_subject = no
[p]
commonName = supplied
[ca_ext]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
[leaf_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
crlDistributionPoints = URI:http://crl.atlas.test/issuing.crl
authorityInfoAccess = OCSP;URI:http://ocsp.atlas.test
[ocsp_ext]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = OCSPSigning
"""


def run(d, *a):
    r = subprocess.run(list(a), cwd=d, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def pki(d):
    open(os.path.join(d, "ca.cnf"), "w").write(CNF.format(d=d.replace("\\", "/")))
    open(os.path.join(d, "index.txt"), "w").close()
    open(os.path.join(d, "serial"), "w").write("2000\n")
    open(os.path.join(d, "crlnumber"), "w").write("01\n")
    for n, cn in [("ca", "Atlas Issuing CA"), ("good", "api.atlas.test"), ("bad", "old-api.atlas.test"), ("ocsp", "Atlas OCSP")]:
        run(d, "openssl", "genpkey", "-algorithm", "EC", "-pkeyopt", "ec_paramgen_curve:P-256", "-out", n + ".key")
        run(d, "openssl", "req", "-new", "-key", n + ".key", "-subj", "/CN=" + cn, "-out", n + ".csr")
    c = ["openssl", "ca", "-batch", "-config", "ca.cnf", "-notext", "-startdate", "20261101000000Z", "-enddate", "20270101000000Z"]
    run(d, *c, "-selfsign", "-keyfile", "ca.key", "-extensions", "ca_ext", "-in", "ca.csr", "-out", "ca.pem")
    for n, ext in [("good", "leaf_ext"), ("bad", "leaf_ext"), ("ocsp", "ocsp_ext")]:
        rc, out = run(d, *c, "-cert", "ca.pem", "-keyfile", "ca.key", "-extensions", ext, "-in", n + ".csr", "-out", n + ".pem")
        assert rc == 0, out
    rc, out = run(d, "openssl", "ca", "-config", "ca.cnf", "-cert", "ca.pem", "-keyfile", "ca.key", "-revoke", "bad.pem", "-crl_reason", "keyCompromise")
    assert rc == 0, out
    run(d, "openssl", "ca", "-config", "ca.cnf", "-cert", "ca.pem", "-keyfile", "ca.key", "-gencrl", "-out", "issuing.crl")
    _, crl = run(d, "openssl", "crl", "-in", "issuing.crl", "-noout", "-text")
    res = {}
    for n in ("good", "bad"):
        _, v = run(d, "openssl", "verify", "-crl_check", "-CAfile", "ca.pem", "-CRLfile", "issuing.crl", n + ".pem")
        m = re.search(r"error (\d+) at \d+ depth lookup: (.+)", v)
        res[n] = dict(crl="OK" if not m else f"{m.group(1)}: {m.group(2).strip()}")
        run(d, "openssl", "ocsp", "-issuer", "ca.pem", "-cert", n + ".pem", "-reqout", n + ".req")
        run(d, "openssl", "ocsp", "-index", "index.txt", "-CA", "ca.pem", "-rsigner", "ocsp.pem", "-rkey", "ocsp.key",
            "-reqin", n + ".req", "-respout", n + ".resp", "-ndays", "1")
        _, o = run(d, "openssl", "ocsp", "-respin", n + ".resp", "-issuer", "ca.pem", "-cert", n + ".pem", "-CAfile", "ca.pem",
                   "-VAfile", "ocsp.pem", "-no_nonce")
        st = re.search(n + r"\.pem: (\w+)", o)
        res[n]["ocsp"] = st.group(1) if st else o.strip().splitlines()[-1]
        reason = re.search(r"Reason: (\w+)", o)
        if reason:
            res[n]["reason"] = reason.group(1)
        res[n]["resp_size"] = os.path.getsize(os.path.join(d, n + ".resp"))
    _, ext = run(d, "openssl", "x509", "-in", "good.pem", "-noout", "-ext", "crlDistributionPoints,authorityInfoAccess")
    revoked = re.findall(r"Serial Number: (\w+)", crl)
    return res, revoked, ext.strip(), re.search(r"Next Update: (.+)", crl).group(1).strip()


# ---------- RFC 6962: drzewo Merkle ----------
def lh(x):
    return hashlib.sha256(b"\x00" + x).digest()


def nh(a, b):
    return hashlib.sha256(b"\x01" + a + b).digest()


def mth(leaves):
    n = len(leaves)
    if n == 1:
        return lh(leaves[0])
    k = 1
    while k * 2 < n:
        k *= 2
    return nh(mth(leaves[:k]), mth(leaves[k:]))


def path(m, leaves):
    n = len(leaves)
    if n == 1:
        return []
    k = 1
    while k * 2 < n:
        k *= 2
    if m < k:
        return path(m, leaves[:k]) + [mth(leaves[k:])]
    return path(m - k, leaves[k:]) + [mth(leaves[:k])]


def verify_inclusion(m, n, leaf, proof, root):
    # RFC 9162 §2.1.3.2 (algorytm weryfikacji ścieżki)
    fn, sn, r = m, n - 1, lh(leaf)
    for p in proof:
        if sn == 0:
            return False
        if fn & 1 or fn == sn:
            r = nh(p, r)
            while not (fn & 1) and fn != 0:
                fn >>= 1; sn >>= 1
        else:
            r = nh(r, p)
        fn >>= 1; sn >>= 1
    return sn == 0 and r == root


# ---------- ACME ----------
def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


RFC7638_N = ("0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx4cbbfAAtVT86zwu1RK7aPFFxuhDR1L6tSoc_BJECPebWKRXjBZCiFV4n3oknjhMs"
             "tn64tZ_2W-5JsGY4Hc5n9yBXArwl93lqt7_RN5w6Cf0h4QyQ5v-65YGjQR0_FDW2QvzqY368QQMicAtaSqzs8KJZgnYb9c7d0zgdAZHzu6qMQvRL5h"
             "ajrn1n91CbOpbISD08qNLyrdkt-bFTWhAI4vMQFh6WeZu0fM4lFd2NcRwr3XPksINHaQ-G_xBniIqbw0Ls1jF44-csFCur-kEgU8awapJzKnqDKgw")


def thumbprint(jwk):
    req = {"EC": ("crv", "kty", "x", "y"), "RSA": ("e", "kty", "n")}[jwk["kty"]]
    canon = json.dumps({k: jwk[k] for k in req}, separators=(",", ":"), sort_keys=True)
    return b64u(hashlib.sha256(canon.encode()).digest())


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0705-")
    try:
        rev, revoked, ext, next_update = pki(d)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    entries = [f"certyfikat-{i}".encode() for i in range(7)]
    root = mth(entries)
    proof = path(5, entries)
    ok = verify_inclusion(5, 7, entries[5], proof, root)
    bad = verify_inclusion(5, 7, b"podrobiony", proof, root)
    tp_rfc = thumbprint({"kty": "RSA", "n": RFC7638_N, "e": "AQAB"})
    account = {"kty": "EC", "crv": "P-256", "x": "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU", "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0"}
    tp = thumbprint(account)
    token = "evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA"
    key_auth = token + "." + tp
    dns_txt = b64u(hashlib.sha256(key_auth.encode()).digest())
    assert rev["good"]["crl"] == "OK" and rev["bad"]["crl"].startswith("23") and rev["good"]["ocsp"] == "good" and rev["bad"]["ocsp"] == "revoked"
    assert ok and not bad and len(proof) == 3
    assert tp_rfc == "NzbLsXh8uDCcd-6MNwXF4W_7noWXFZAfHkxZsRGC9Xs"
    out = dict(rev=rev, revoked=revoked, ext=ext, next_update=next_update, ct=dict(root=root.hex(), proof=[p.hex() for p in proof],
               ok=ok, bad=bad, leaf5=lh(entries[5]).hex(), n=len(entries)), acme=dict(tp_rfc=tp_rfc, tp=tp, token=token,
               key_auth=key_auth, dns_txt=dns_txt, http_url="http://api.atlas.test/.well-known/acme-challenge/" + token))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("CRL/OCSP:", rev, "\nOdwołane numery:", revoked, "| Next Update:", next_update)
    print(ext)
    print("CT: korzeń", root.hex(), "dowód", len(proof), "węzły; poprawny", ok, "podrobiony", bad)
    print("ACME: odcisk RFC 7638", tp_rfc, "| konto", tp)
    print("HTTP-01:", out["acme"]["http_url"], "→", key_auth)
    print("DNS-01: _acme-challenge.api.atlas.test TXT", dns_txt)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
