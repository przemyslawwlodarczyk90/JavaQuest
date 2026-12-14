"""Usługa sklepu dla labu 26/06: HTTP :8080 i HTTPS :8443, log JSON (ECS) z adresem i PORTEM klienta — klucz do korelacji z siecią."""
import http.server
import json
import os
import socketserver
import ssl
import threading
import time

LOG = "/out/app.log"
LOCK = threading.Lock()
TOKEN = "t-7f3a9c"
EXPORT = (b'{"klient":"' + b"x" * 60 + b'"}\n') * 30000  # ok. 2,3 MB


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def send(self, code, body, user=None, action="http"):
        b = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)
        now = time.time()
        rec = {"@timestamp": time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime(now)) + ".%03dZ" % int(now * 1000 % 1000),
               "source.ip": self.client_address[0], "source.port": self.client_address[1], "destination.port": self.server.server_address[1],
               "http.request.method": self.command, "url.path": self.path, "http.response.status_code": code, "http.response.body.bytes": len(b),
               "user_agent.original": self.headers.get("User-Agent"), "user.name": user, "event.action": action,
               "tls": self.server.server_address[1] == 8443}
        with LOCK, open(LOG, "a") as f:
            f.write(json.dumps(rec) + "\n")

    def do_GET(self):
        if self.path == "/api/produkty":
            self.send(200, {"produkty": ["kubek", "koszulka", "naklejka"]})
        elif self.path == "/api/export":
            if self.headers.get("Authorization") == "Bearer " + TOKEN:
                self.send(200, EXPORT, user="ola", action="eksport-klientow")
            else:
                self.send(401, {"blad": "brak tokenu"}, action="eksport-klientow")
        else:
            self.send(404, {"blad": "nie ma"})

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        data = json.loads(self.rfile.read(n) or b"{}")
        if self.path == "/api/login":
            ok = data.get("user") == "ola" and data.get("haslo") == "Zima2026!"
            self.send(200 if ok else 401, {"token": TOKEN} if ok else {"blad": "zle dane"}, user=data.get("user"), action="logowanie")
        else:
            self.send(404, {"blad": "nie ma"})


class S(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def run(port, tls):
    s = S(("0.0.0.0", port), H)
    if tls:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain("/tmp/cert.pem", "/tmp/key.pem")
        s.socket = ctx.wrap_socket(s.socket, server_side=True)
    s.serve_forever()


if __name__ == "__main__":
    threading.Thread(target=run, args=(8080, False), daemon=True).start()
    open("/out/gotowe", "w").write("ok")
    run(8443, True)
