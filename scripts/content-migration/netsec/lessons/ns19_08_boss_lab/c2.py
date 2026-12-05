"""Symulowany serwer atakującego (C2) dla labu 19/08 — działa wyłącznie na 127.0.0.77 wewnątrz kontenera.
GET /s.sh — etap 2; POST /upload — przyjmuje „wyciek” i zapisuje go z hashem (dowód rozmiaru i zawartości)."""
import hashlib
import http.server
import json
import os
import time


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        body = open("/lab_c2/s.sh", "rb").read() if self.path == "/s.sh" else b"ok"
        self.send_response(200)
        self.end_headers()
        self.wfile.write(body)
        with open("/c2/requests.log", "a") as f:
            f.write(json.dumps({"t": time.time(), "src": self.client_address[0], "m": "GET", "path": self.path}) + "\n")

    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0))
        data = self.rfile.read(n)
        open("/c2/upload.bin", "wb").write(data)
        with open("/c2/requests.log", "a") as f:
            f.write(json.dumps({"t": time.time(), "src": self.client_address[0], "m": "POST", "path": self.path,
                                "bytes": n, "sha256": hashlib.sha256(data).hexdigest()}) + "\n")
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ok")


os.makedirs("/c2", exist_ok=True)
http.server.ThreadingHTTPServer(("127.0.0.77", 8000), H).serve_forever()
