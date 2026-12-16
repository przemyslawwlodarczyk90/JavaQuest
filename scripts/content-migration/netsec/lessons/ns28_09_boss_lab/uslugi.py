"""Usługi scenariusza 28/09: sklep (celowo źle skonfigurowany), atrapa bazy i serwer zewnętrzny. Żadna nie wykonuje otrzymanych plików ani poleceń."""
import base64
import http.server
import json
import pathlib
import socketserver
import ssl
import sys
import threading

ADMIN = "Basic " + base64.b64encode(b"raporty:Lab-2809").decode()
AGENT = pathlib.Path("/tmp/agent.bin").read_bytes()
BAZA = pathlib.Path("/tmp/klienci.csv").read_bytes()


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def odp(self, kod, b, typ="text/html"):
        self.send_response(kod)
        self.send_header("Content-Type", typ)
        self.send_header("Content-Length", str(len(b)))
        if kod == 401:
            self.send_header("WWW-Authenticate", 'Basic realm="panel"')
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


class Sklep(H):
    def do_GET(self):
        p = self.path
        if p == "/actuator/env":
            return self.odp(200, json.dumps({"propertySources": [{"name": "application.properties", "properties": {"panel.user": {"value": "raporty"}, "panel.password": {"value": "Lab-2809"}, "spring.datasource.url": {"value": "jdbc:postgresql://10.28.1.104:5432/sklep"}}}]}).encode(), "application/json")
        if p.startswith("/panel"):
            return self.odp(200, b"<h1>panel</h1>" * 40) if self.headers.get("Authorization") == ADMIN else self.odp(401, b"brak")
        if p in ("/", "/produkty", "/koszyk"):
            return self.odp(200, b"<p>sklep</p>" * 300)
        self.odp(404, b"brak")

    def do_POST(self):
        self.rfile.read(int(self.headers["Content-Length"]))
        self.odp(200 if self.headers.get("Authorization") == ADMIN else 401, b"przyjeto")


class Zewn(H):
    def do_GET(self):
        self.odp(200, AGENT if self.path == "/p/agent.bin" else b"czekaj 5\n" if self.path.startswith("/z") else b"<p>zwykla strona</p>" * 200, "application/octet-stream" if "agent" in self.path else "text/html")

    def do_POST(self):
        self.rfile.read(int(self.headers["Content-Length"]))
        self.odp(200, b"ok")


class Baza(socketserver.StreamRequestHandler):
    """Nie jest to prawdziwy PostgreSQL: po jednym wierszu tekstu odsyła syntetyczny plik."""
    def handle(self):
        if self.rfile.readline().startswith(b"SELECT"):
            self.wfile.write(BAZA)


def start(k, ip, port, cert=None, tcp=False):
    s = socketserver.ThreadingTCPServer((ip, port), k) if tcp else http.server.ThreadingHTTPServer((ip, port), k)
    if cert:
        c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        c.load_cert_chain(cert + ".pem", cert + ".key")
        s.socket = c.wrap_socket(s.socket, server_side=True, do_handshake_on_connect=False)
    threading.Thread(target=s.serve_forever, daemon=True).start()


if sys.argv[1] == "www":
    start(Sklep, "0.0.0.0", 80)
    start(Sklep, "0.0.0.0", 8080)
elif sys.argv[1] == "db":
    start(Baza, "0.0.0.0", 5432, tcp=True)
else:
    for ip in ("192.0.2.10", "198.51.100.66"):
        start(Zewn, ip, 80)
        start(Zewn, ip, 443, "/tmp/s" if ip.startswith("192") else "/tmp/c2")
    start(Zewn, "198.51.100.66", 8080)
open("/tmp/ok-" + sys.argv[1], "w").close()
threading.Event().wait()
