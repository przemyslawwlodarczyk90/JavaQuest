"""Lab 07/03: TLS 1.2, starsze wersje i ochrona przed downgrade — mini-skaner w stylu testssl.sh.

Trzy lokalne serwery (certyfikat RSA 2048 z openssl):
  legacy  — TLS 1.0–1.2, zestawy z wymianą kluczy RSA i CBC (jak stary serwer w firmie),
  modern  — TLS 1.2–1.3, tylko ECDHE + AEAD,
  strict  — tylko TLS 1.3.
Skaner sprawdza akceptowane wersje i zestawy TLS 1.2 z listy kandydatów, rozkłada nazwy
(wymiana kluczy, uwierzytelnienie, szyfr, MAC), wystawia ocenę według prostych reguł
i przez rejestrujący proxy pokazuje wartownika „DOWNGRD\\x01” w ServerHello.random
(RFC 8446 §4.1.3), gdy serwer z TLS 1.3 negocjuje TLS 1.2.
Uruchom: python -I ns07_03_legacy_lab.py [--json]   (wymaga openssl w PATH)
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
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)
HOST = "legacy.atlas.test"
CANDIDATES = ["AES128-SHA", "AES256-SHA256", "AES128-GCM-SHA256", "ECDHE-RSA-AES128-SHA", "ECDHE-RSA-AES256-SHA384",
              "ECDHE-RSA-AES128-GCM-SHA256", "ECDHE-RSA-AES256-GCM-SHA384", "ECDHE-RSA-CHACHA20-POLY1305", "DHE-RSA-AES128-GCM-SHA256"]
VERS = {"TLSv1": ssl.TLSVersion.TLSv1, "TLSv1.1": ssl.TLSVersion.TLSv1_1, "TLSv1.2": ssl.TLSVersion.TLSv1_2, "TLSv1.3": ssl.TLSVersion.TLSv1_3}
PROFILES = {
    "legacy": dict(minv="TLSv1", maxv="TLSv1.2", ciphers="AES128-SHA:AES256-SHA256:ECDHE-RSA-AES128-SHA:ECDHE-RSA-AES128-GCM-SHA256:@SECLEVEL=0"),
    "modern": dict(minv="TLSv1.2", maxv="TLSv1.3", ciphers="ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-CHACHA20-POLY1305"),
    "strict": dict(minv="TLSv1.3", maxv="TLSv1.3", ciphers=None),
}


def cert(d):
    k, c = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", k, "-out", c, "-days", "2",
                    "-subj", "/CN=" + HOST, "-addext", "subjectAltName=DNS:" + HOST], check=True, capture_output=True)
    return k, c


def server(profile, k, c, stop):
    p = PROFILES[profile]
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    if p["ciphers"]:
        ctx.set_ciphers(p["ciphers"])
    ctx.minimum_version, ctx.maximum_version = VERS[p["minv"]], VERS[p["maxv"]]
    ctx.load_cert_chain(c, k)
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(64); s.settimeout(0.2)

    def loop():
        while not stop.is_set():
            try:
                conn, _ = s.accept()
            except OSError:
                continue
            try:
                with ctx.wrap_socket(conn, server_side=True) as t:
                    t.settimeout(1)
                    try:
                        t.recv(1)
                    except OSError:
                        pass
            except (ssl.SSLError, OSError):
                pass
    threading.Thread(target=loop, daemon=True).start()
    return s.getsockname()


def try_conn(addr, ver, cipher=None):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE  # skaner ocenia konfigurację, nie zaufanie (to robi lekcja 07/04)
    ctx.minimum_version = ctx.maximum_version = VERS[ver]
    ctx.set_ciphers((cipher or "ALL") + ":@SECLEVEL=0")
    try:
        with socket.create_connection(addr, timeout=2) as raw, ctx.wrap_socket(raw, server_hostname=HOST) as t:
            return t.version(), t.cipher()[0]
    except (ssl.SSLError, OSError):
        return None


def describe(name):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ctx.set_ciphers(name + ":@SECLEVEL=0")
    d = [x for x in ctx.get_ciphers() if x["name"] == name][0]
    return dict(kea=d["kea"].replace("kx-", ""), auth=d["auth"].replace("auth-", ""), sym=d["symmetric"], aead=d["aead"],
                digest=d["digest"], pfs=d["kea"] in ("kx-ecdhe", "kx-dhe"))


def grade(vers, suites):
    issues = []
    if "TLSv1" in vers or "TLSv1.1" in vers:
        issues.append("TLS 1.0/1.1 włączone")
    if any(not describe(s)["pfs"] for s in suites):
        issues.append("wymiana kluczy RSA (brak forward secrecy)")
    if any(not describe(s)["aead"] for s in suites):
        issues.append("tryb CBC z HMAC (brak AEAD)")
    if any(describe(s)["digest"] == "sha1" for s in suites):
        issues.append("MAC SHA-1")
    if "TLSv1.3" not in vers:
        issues.append("brak TLS 1.3")
    g = "A" if not issues else "B" if issues == ["brak TLS 1.3"] else "C" if len(issues) <= 2 else "F"
    return g, issues


def downgrade_random(addr):
    """Klient z maksymalną wersją TLS 1.2 do serwera z TLS 1.3 — odczyt ServerHello.random przez proxy."""
    buf = bytearray()
    prx = socket.socket(); prx.bind(("127.0.0.1", 0)); prx.listen(1)

    def run():
        c, _ = prx.accept()
        s = socket.create_connection(addr)

        def pump(a, b, rec):
            try:
                while True:
                    x = a.recv(65536)
                    if not x:
                        break
                    if rec is not None:
                        rec += x
                    b.sendall(x)
            except OSError:
                pass
            finally:
                try:
                    b.shutdown(socket.SHUT_WR)
                except OSError:
                    pass
        t1 = threading.Thread(target=pump, args=(c, s, None)); t2 = threading.Thread(target=pump, args=(s, c, buf))
        t1.start(); t2.start(); t1.join(); t2.join()
    th = threading.Thread(target=run); th.start()
    r = try_conn(prx.getsockname(), "TLSv1.2")
    th.join(3)
    data = bytes(buf)
    rnd = data[5 + 4 + 2: 5 + 4 + 2 + 32]
    return r, rnd.hex()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0703-")
    stop = threading.Event()
    try:
        k, c = cert(d)
        addrs = {p: server(p, k, c, stop) for p in PROFILES}
        res = {}
        for p, a in addrs.items():
            vers = [v for v in VERS if try_conn(a, v)]
            suites = [s for s in CANDIDATES if try_conn(a, "TLSv1.2", s)] if "TLSv1.2" in vers else []
            g, issues = grade(vers, suites)
            res[p] = dict(versions=vers, suites=suites, grade=g, issues=issues)
        neg, rnd = downgrade_random(addrs["modern"])
    finally:
        stop.set()
        shutil.rmtree(d, ignore_errors=True)
    desc = {s: describe(s) for s in CANDIDATES}
    sentinel = rnd[-16:]
    assert res["legacy"]["versions"] == ["TLSv1", "TLSv1.1", "TLSv1.2"], res["legacy"]
    assert res["modern"]["versions"] == ["TLSv1.2", "TLSv1.3"] and res["strict"]["versions"] == ["TLSv1.3"]
    assert set(res["legacy"]["suites"]) == {"AES128-SHA", "AES256-SHA256", "ECDHE-RSA-AES128-SHA", "ECDHE-RSA-AES128-GCM-SHA256"}, res["legacy"]
    assert res["legacy"]["grade"] == "F" and res["modern"]["grade"] == "A" and res["strict"]["grade"] == "A"
    assert sentinel == "444f574e47524401" and neg[0] == "TLSv1.2", (neg, rnd)
    out = dict(res=res, desc=desc, downgrade=dict(negotiated=list(neg), random=rnd, sentinel=sentinel))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for p, r in res.items():
        print(f"{p:7} wersje {r['versions']}  zestawy 1.2: {r['suites']}  ocena {r['grade']}  {r['issues']}")
    for s, x in desc.items():
        print(f"  {s:30} kex={x['kea']:6} auth={x['auth']:5} szyfr={x['sym']:18} AEAD={x['aead']} MAC={x['digest']} PFS={x['pfs']}")
    print("Downgrade: wynegocjowano", neg, "ServerHello.random kończy się", sentinel, "= 'DOWNGRD\\x01'")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
