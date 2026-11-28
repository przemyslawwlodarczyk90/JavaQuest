"""Lab 07/10: HTTPS na brzegu — terminacja TLS, przekierowanie, HSTS i nagłówki X-Forwarded-*.

Prawdziwe gniazda na 127.0.0.1:
  - backend HTTP (jak aplikacja Spring Boot za proxy): /secure wymaga HTTPS i przekierowuje,
    gdy uważa żądanie za HTTP; /login odpowiada 302 z adresem bezwzględnym,
  - proxy brzegowe: nasłuch HTTPS (terminacja TLS, certyfikat openssl) z HSTS i X-Forwarded-Proto/For,
    oraz nasłuch HTTP, który odpowiada 301 na https://,
  - klient: http.client, podąża za przekierowaniami (maks. 6).
Dwa tryby backendu: bez zaufania do X-Forwarded-* (jak domyślny Spring Boot bez
server.forward-headers-strategy) i z zaufaniem tylko do adresu proxy.
Do tego linter konfiguracji nginx i Spring Boot oraz obliczenia HSTS.
Uruchom: python -I ns07_10_edge_lab.py [--json]   (openssl w PATH)
"""
import http.client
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
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "api.atlas.test"
HSTS = "max-age=31536000; includeSubDomains"


def make_backend(trust_forwarded, proxy_ip="127.0.0.1"):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def scheme(self):
            if trust_forwarded and self.client_address[0] == proxy_ip:
                return self.headers.get("X-Forwarded-Proto", "http")
            return "http"

        def do_GET(self):
            host = self.headers.get("Host", HOST).split(":")[0]
            sch = self.scheme()
            if self.path.startswith("/secure") and sch != "https":
                self.send_response(302); self.send_header("Location", f"https://{host}{self.path}"); self.end_headers(); return
            if self.path.startswith("/login"):
                self.send_response(302); self.send_header("Location", f"{sch}://{host}/home"); self.end_headers(); return
            body = json.dumps({"scheme": sch, "client": self.headers.get("X-Forwarded-For", self.client_address[0])}).encode()
            self.send_response(200); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def make_edge(d, backend_port):
    key, crt = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", key, "-out", crt,
                    "-days", "2", "-subj", "/CN=" + HOST, "-addext", "subjectAltName=DNS:" + HOST], check=True, capture_output=True)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(crt, key)

    class Edge(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_GET(self):
            c = http.client.HTTPConnection("127.0.0.1", backend_port, timeout=5)
            hdr = {"Host": HOST, "X-Forwarded-Proto": "https", "X-Forwarded-For": "203.0.113.50"}
            c.request("GET", self.path, headers=hdr)
            r = c.getresponse(); body = r.read()
            self.send_response(r.status)
            for k, v in r.getheaders():
                if k.lower() not in ("content-length", "server", "date"):
                    self.send_header(k, v)
            self.send_header("Strict-Transport-Security", HSTS)
            self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)

    class Plain(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_GET(self):
            self.send_response(301); self.send_header("Location", f"https://{HOST}{self.path}"); self.end_headers()

    tls = ThreadingHTTPServer(("127.0.0.1", 0), Edge)
    tls.socket = ctx.wrap_socket(tls.socket, server_side=True)
    plain = ThreadingHTTPServer(("127.0.0.1", 0), Plain)
    for s in (tls, plain):
        threading.Thread(target=s.serve_forever, daemon=True).start()
    return tls, plain, crt


def fetch(url, ports, crt, max_hops=6):
    hops = []
    cctx = ssl.create_default_context(cafile=crt)
    for _ in range(max_hops):
        m = re.match(r"(https?)://([^/]+)(/.*)", url)
        sch, host, path = m.groups()
        if sch == "https":
            raw = socket.create_connection(("127.0.0.1", ports["https"]))
            conn = http.client.HTTPSConnection(host, context=cctx); conn.sock = cctx.wrap_socket(raw, server_hostname=host)
        else:
            conn = http.client.HTTPConnection("127.0.0.1", ports["http"])
        conn.request("GET", path, headers={"Host": host})
        r = conn.getresponse(); body = r.read().decode()
        hops.append(dict(url=url, status=r.status, location=r.getheader("Location"), hsts=r.getheader("Strict-Transport-Security"), body=body))
        if r.status in (301, 302) and r.getheader("Location"):
            url = r.getheader("Location")
            continue
        return dict(hops=hops, final=r.status, loop=False)
    return dict(hops=hops, final=None, loop=True)


NGINX = """server {
    listen 80;
    server_name api.atlas.test;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl;
    http2 on;
    server_name api.atlas.test;
    ssl_certificate     /etc/ssl/api.crt;
    ssl_certificate_key /etc/ssl/api.key;
    ssl_protocols TLSv1 TLSv1.1 TLSv1.2;
    location / {
        proxy_pass http://reports-api:8080;
    }
}"""
SPRING = """server.port=8080
server.ssl.enabled=false
"""


def lint_nginx(cfg):
    f = []
    if "return 301 https://" not in cfg:
        f.append("brak przekierowania HTTP→HTTPS")
    if re.search(r"ssl_protocols[^;]*TLSv1(\s|;|\.1)", cfg):
        f.append("TLS 1.0/1.1 włączone")
    if "TLSv1.3" not in cfg:
        f.append("brak TLS 1.3")
    if "Strict-Transport-Security" not in cfg:
        f.append("brak nagłówka HSTS")
    if re.search(r"ssl_certificate\s+\S*(?<!fullchain\.pem);", cfg) and "fullchain" not in cfg:
        f.append("certyfikat bez łańcucha (fullchain?)")
    if "X-Forwarded-Proto" not in cfg:
        f.append("brak X-Forwarded-Proto do backendu")
    if "proxy_pass http://" in cfg:
        f.append("ruch do backendu niezaszyfrowany (rozważ re-encryption)")
    return f


def lint_spring(props):
    f = []
    if "server.forward-headers-strategy" not in props:
        f.append("brak server.forward-headers-strategy (aplikacja nie zobaczy https z proxy)")
    return f


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0710-")
    try:
        res = {}
        for mode, trust in (("bez zaufania do X-Forwarded-*", False), ("z zaufaniem do proxy", True)):
            be = make_backend(trust)
            tls, plain, crt = make_edge(d, be.server_address[1])
            ports = {"https": tls.server_address[1], "http": plain.server_address[1]}
            res[mode] = {
                "http://…/home": fetch(f"http://{HOST}/home", ports, crt),
                "https://…/secure": fetch(f"https://{HOST}/secure", ports, crt),
                "https://…/login": fetch(f"https://{HOST}/login", ports, crt),
            }
            for s in (be, tls, plain):
                s.shutdown()
    finally:
        shutil.rmtree(d, ignore_errors=True)
    n, s = lint_nginx(NGINX), lint_spring(SPRING)
    a, b2 = res["bez zaufania do X-Forwarded-*"], res["z zaufaniem do proxy"]
    assert a["http://…/home"]["hops"][0]["status"] == 301 and a["http://…/home"]["final"] == 200
    assert a["https://…/secure"]["loop"] and b2["https://…/secure"]["final"] == 200
    assert a["https://…/login"]["hops"][0]["location"].startswith("http://") and b2["https://…/login"]["hops"][0]["location"].startswith("https://")
    assert all(h["hsts"] == HSTS for h in b2["https://…/secure"]["hops"])
    body = json.loads(b2["https://…/secure"]["hops"][-1]["body"])
    assert body == {"scheme": "https", "client": "203.0.113.50"}
    hsts = dict(max_age=31536000, days=31536000 // 86400, preload_min=31536000)
    out = dict(res=res, nginx=NGINX, nginx_findings=n, spring_findings=s, hsts=hsts, body=body)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for mode, r in res.items():
        print("==", mode)
        for k, v in r.items():
            chain = " → ".join(f"{h['status']}" + (f" {h['location']}" if h["location"] else "") for h in v["hops"])
            print(f"  {k:18} {'PĘTLA' if v['loop'] else 'final ' + str(v['final'])}: {chain[:160]}")
    print("Backend widzi:", body)
    print("Linter nginx:", n)
    print("Linter Spring:", s)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
