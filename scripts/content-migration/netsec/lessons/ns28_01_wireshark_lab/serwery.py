"""Serwery „internetu” labu: zwykłe strony, strona podszywająca się pod faktury i kontrolowany serwer C2 (tylko odpowiada tekstem)."""
import http.server
import io
import os
import ssl
import sys
import threading
import zipfile


def jar():
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
        for n, t in (("META-INF/MANIFEST.MF", "Manifest-Version: 1.0\nMain-Class: lab.Faktura\n"), ("lab/README.txt", "Nieszkodliwy plik laboratoryjny, nie zawiera kodu.\n" * 400)):
            z.writestr(zipfile.ZipInfo(n, (2026, 11, 1, 0, 0, 0)), t)
    return b.getvalue() + b"\0" * 22000


JAR, DUZY = jar(), bytes(range(256)) * 12000


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "nginx"
    sys_version = ""

    def odp(self, kod, typ, tresc, **n):
        self.send_response(kod)
        self.send_header("Content-Type", typ)
        self.send_header("Content-Length", str(len(tresc)))
        for k, v in n.items():
            self.send_header(k.replace("_", "-"), v)
        self.end_headers()
        self.wfile.write(tresc)

    def do_GET(self):
        h, p = self.headers.get("Host", "").split(":")[0], self.path
        if h == "faktury-online.example" and p == "/f/4471":
            return self.odp(302, "text/html", b"", Location="http://pliki.faktury-online.example/pobierz?id=4471")
        if h == "pliki.faktury-online.example":
            return self.odp(200, "application/pdf", JAR, Content_Disposition='attachment; filename="faktura_4471.pdf"')
        if h == "aktualizacje.example":
            return self.odp(200, "application/octet-stream", DUZY)
        if h == "cdn-sync.example":
            return self.odp(200, "text/plain", b"czekaj 6\n" if "n=4" not in p else b"wyslij raport\n")
        if p == "/favicon.ico":
            return self.odp(404, "text/html", b"brak")
        self.odp(200, "text/html; charset=utf-8", (f"<html><title>{h}</title>" + "<p>zwykla tresc strony</p>" * 60 + "</html>").encode())

    def do_POST(self):
        self.rfile.read(int(self.headers.get("Content-Length", 0)))
        self.odp(200, "text/plain", b"ok\n")

    def log_message(self, *a):
        pass


def start(ip, port, cert=None):
    s = http.server.ThreadingHTTPServer((ip, port), H)
    if cert:
        c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        c.load_cert_chain(f"/tmp/{cert}.pem", f"/tmp/{cert}.key")
        s.socket = c.wrap_socket(s.socket, server_side=True)
    threading.Thread(target=s.serve_forever, daemon=True).start()


for ip in ("192.0.2.10", "192.0.2.20", "203.0.113.45"):
    start(ip, 80)
start("192.0.2.10", 443, "strony")
start("192.0.2.30", 443, "strony")
start("198.51.100.20", 8443, "c2")
open("/tmp/serwery.ok", "w").close()
threading.Event().wait()
