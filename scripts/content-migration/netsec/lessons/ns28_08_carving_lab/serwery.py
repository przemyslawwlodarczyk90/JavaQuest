"""Serwery labu 28/08: HTTP (gzip, zakresy, wysyłka formularzem), minimalny FTP i SMTP. Wszystkie treści są nieszkodliwe."""
import gzip
import http.server
import pathlib
import socketserver
import threading

P = {p.name: p.read_bytes() for p in pathlib.Path("/tmp/pliki").iterdir()}


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def odp(self, kod, b, **n):
        self.send_response(kod)
        for k, v in {"Content-Type": "application/octet-stream", "Content-Length": len(b), **n}.items():
            self.send_header(k.replace("_", "-"), str(v))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        b = P.get(self.path.lstrip("/"))
        if b is None:
            return self.odp(404, b"brak")
        r = self.headers.get("Range")
        if r:
            a, z = r.removeprefix("bytes=").split("-")
            z = min(int(z or len(b) - 1), len(b) - 1)
            return self.odp(206, b[int(a):z + 1], Content_Range=f"bytes {a}-{z}/{len(b)}")
        if self.path.endswith(".csv"):
            return self.odp(200, gzip.compress(b, mtime=0), Content_Encoding="gzip")
        self.odp(200, b)

    def do_POST(self):
        self.rfile.read(int(self.headers["Content-Length"]))
        self.odp(200, b"ok")

    def log_message(self, *a):
        pass


class Ftp(socketserver.StreamRequestHandler):
    def handle(self):
        import socket
        o = lambda s: self.wfile.write((s + "\r\n").encode())
        o("220 lab ftp")
        d = None
        for x in self.rfile:
            k, _, a = x.decode().strip().partition(" ")
            k = k.upper()
            if k in ("PASV", "EPSV"):
                d = socket.create_server((self.server.server_address[0], 0))
                p = d.getsockname()[1]
                o("227 Entering Passive Mode (" + self.server.server_address[0].replace(".", ",") + f",{p >> 8},{p & 255})" if k == "PASV" else f"229 Entering Extended Passive Mode (|||{p}|)")
            elif k == "RETR":
                o("150 dane")
                c, _ = d.accept()
                c.sendall(P[a])
                c.close()
                o("226 koniec")
            elif k == "QUIT":
                o("221 do widzenia")
                return
            else:
                o({"USER": "331 haslo", "PASS": "230 ok", "TYPE": "200 ok"}.get(k, "200 ok"))


class Smtp(socketserver.StreamRequestHandler):
    def handle(self):
        o = lambda s: self.wfile.write((s + "\r\n").encode())
        o("220 lab smtp")
        for x in self.rfile:
            k = x.decode().strip().upper()
            if k.startswith("EHLO"):
                o("250 lab")
            elif k == "DATA":
                o("354 dalej")
                for y in self.rfile:
                    if y == b".\r\n":
                        break
                o("250 przyjeto")
            elif k == "QUIT":
                o("221 koniec")
                return
            else:
                o("250 ok")


socketserver.ThreadingTCPServer.allow_reuse_address = True
for s in (http.server.ThreadingHTTPServer(("203.0.113.45", 80), H), socketserver.ThreadingTCPServer(("192.0.2.21", 21), Ftp), socketserver.ThreadingTCPServer(("192.0.2.25", 25), Smtp)):
    threading.Thread(target=s.serve_forever, daemon=True).start()
open("/tmp/serwery.ok", "w").close()
threading.Event().wait()
