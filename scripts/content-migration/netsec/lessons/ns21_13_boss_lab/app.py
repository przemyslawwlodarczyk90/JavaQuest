"""Boss 21/13: aplikacja przychodni. Tryb BAD: panel ufa nagłówkowi X-User. Tryb GOOD: panel wymaga podpisanego tokenu."""
import hashlib
import hmac
import os
import socket
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

GOOD = sys.argv[1] == "GOOD"
KEY = os.environ["PANEL_KEY"].encode()


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        code, body = 200, b"ok"
        if self.path.startswith("/admin"):
            if GOOD:
                user, _, sig = self.headers.get("Authorization", "").removeprefix("Bearer ").partition(".")
                ok = hmac.compare_digest(sig, hmac.new(KEY, user.encode(), hashlib.sha256).hexdigest()) and user == "admin"
            else:
                ok = self.headers.get("X-User") == "admin"
            code, body = (200, b"pacjenci: 1204") if ok else (401, b"")
        self.send_response(code)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


class S(ThreadingHTTPServer):
    request_queue_size = 128

    def server_bind(self):
        self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)  # restart bez czekania na TIME_WAIT
        self.socket.bind(self.server_address)
        self.server_name, self.server_port = "app", 8080


S(("10.13.2.10", 8080), H).serve_forever()
