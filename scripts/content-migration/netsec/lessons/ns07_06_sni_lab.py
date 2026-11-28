"""Lab 07/06: SNI, ALPN i wznawianie sesji TLS 1.3 na jednym adresie IP.

1. Jeden serwer, trzy certyfikaty (api.atlas.test, admin.atlas.test, domyślny default.atlas.test);
   wybór certyfikatu w callbacku SNI. Klient łączy się z różnymi nazwami i bez SNI (po adresie IP).
2. ALPN: serwer oferuje h2 i http/1.1; klienci z różnymi listami.
3. Wznawianie: pierwsze połączenie (pełny handshake, certyfikat w odpowiedzi), drugie z biletem
   sesji (PSK) — porównanie bajtów od serwera i flagi session_reused.
Uruchom: python -I ns07_06_sni_lab.py [--json]   (wymaga openssl w PATH)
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

NAMES = ["api.atlas.test", "admin.atlas.test", "default.atlas.test"]


def mk(d, name):
    k, c = os.path.join(d, name + ".key"), os.path.join(d, name + ".pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", k,
                    "-out", c, "-days", "2", "-subj", "/CN=" + name, "-addext", "subjectAltName=DNS:" + name], check=True, capture_output=True)
    return k, c


class Server:
    def __init__(self, d):
        self.ctxs = {}
        for n in NAMES:
            k, c = mk(d, n)
            ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            ctx.minimum_version = ssl.TLSVersion.TLSv1_3
            ctx.load_cert_chain(c, k)
            ctx.set_alpn_protocols(["h2", "http/1.1"])
            self.ctxs[n] = ctx
        self.seen = []
        base = self.ctxs["default.atlas.test"]

        def cb(sock, name, _ctx):
            self.seen.append(name)
            if name in self.ctxs:
                sock.context = self.ctxs[name]
        base.sni_callback = cb
        self.base = base
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(16)
        self.stop = False
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while not self.stop:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            threading.Thread(target=self.handle, args=(c,), daemon=True).start()

    def handle(self, c):
        try:
            with self.base.wrap_socket(c, server_side=True) as t:
                t.sendall(b"hello")
                t.recv(1)
        except (ssl.SSLError, OSError):
            pass


class Counter:
    """Proxy liczący bajty od serwera do klienta."""
    def __init__(self, target):
        self.target, self.bytes = target, 0
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(4)

    def once(self):
        def run():
            c, _ = self.s.accept()
            u = socket.create_connection(self.target)

            def pump(a, b, count):
                try:
                    while True:
                        x = a.recv(65536)
                        if not x:
                            break
                        if count:
                            self.bytes += len(x)
                        b.sendall(x)
                except OSError:
                    pass
                finally:
                    try:
                        b.shutdown(socket.SHUT_WR)
                    except OSError:
                        pass
            t1 = threading.Thread(target=pump, args=(c, u, False)); t2 = threading.Thread(target=pump, args=(u, c, True))
            t1.start(); t2.start(); t1.join(); t2.join()
        self.bytes = 0
        th = threading.Thread(target=run); th.start()
        return th


def mkctx(d, sni, alpn):
    ctx = ssl.create_default_context()
    for n in NAMES:
        ctx.load_verify_locations(os.path.join(d, n + ".pem"))
    ctx.minimum_version = ssl.TLSVersion.TLSv1_3
    ctx.set_alpn_protocols(list(alpn))
    if sni is None:
        ctx.check_hostname = False
    return ctx


def client(addr, d, sni, alpn=("h2", "http/1.1"), session=None, ctx=None):
    ctx = ctx or mkctx(d, sni, alpn)
    try:
        with socket.create_connection(addr) as raw, ctx.wrap_socket(raw, server_hostname=sni, session=session) as t:
            t.recv(5)
            cn = dict(x[0] for x in t.getpeercert()["subject"])["commonName"]
            return dict(ok=True, cert=cn, alpn=t.selected_alpn_protocol(), reused=t.session_reused, session=t.session)
    except ssl.SSLCertVerificationError as e:
        return dict(ok=False, err=e.verify_message)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0706-")
    try:
        srv = Server(d)
        a = srv.s.getsockname()
        sni = {
            "api.atlas.test": client(a, d, "api.atlas.test"),
            "admin.atlas.test": client(a, d, "admin.atlas.test"),
            "reports.atlas.test": client(a, d, "reports.atlas.test"),
            "brak SNI (po IP)": client(a, d, None),
        }
        alpn = {
            "h2, http/1.1": client(a, d, "api.atlas.test", ("h2", "http/1.1"))["alpn"],
            "http/1.1": client(a, d, "api.atlas.test", ("http/1.1",))["alpn"],
            "spdy/3": client(a, d, "api.atlas.test", ("spdy/3",))["alpn"],
        }
        cnt = Counter(a)
        shared = mkctx(d, "api.atlas.test", ("h2", "http/1.1"))
        th = cnt.once(); full = client(cnt.s.getsockname(), d, "api.atlas.test", ctx=shared); th.join(3); full_bytes = cnt.bytes
        th = cnt.once(); res = client(cnt.s.getsockname(), d, "api.atlas.test", session=full["session"], ctx=shared); th.join(3); res_bytes = cnt.bytes
        seen = list(srv.seen)
        srv.stop = True; srv.s.close()
    finally:
        shutil.rmtree(d, ignore_errors=True)
    for v in sni.values():
        v.pop("session", None)
    assert sni["api.atlas.test"]["cert"] == "api.atlas.test" and sni["admin.atlas.test"]["cert"] == "admin.atlas.test"
    assert not sni["reports.atlas.test"]["ok"] and sni["brak SNI (po IP)"]["cert"] == "default.atlas.test"
    assert alpn == {"h2, http/1.1": "h2", "http/1.1": "http/1.1", "spdy/3": None}
    assert not full["reused"] and res["reused"] and res_bytes < full_bytes
    out = dict(sni=sni, alpn=alpn, full_bytes=full_bytes, res_bytes=res_bytes, saved=round(100 * (full_bytes - res_bytes) / full_bytes, 1),
               seen=[s if s else None for s in seen])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, v in sni.items():
        print(f"SNI {k:22} → {v}")
    print("ALPN:", alpn)
    print(f"Pełny handshake: {full_bytes} B od serwera; wznowiony (bilet): {res_bytes} B, reused={res['reused']} (−{out['saved']}%)")
    print("Serwer widział SNI:", out["seen"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
