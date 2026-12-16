"""Serwery HTTPS labu 28/04: dwa zwykłe (certyfikat z CA labu) i jeden „C2” (samopodpisany, TLS 1.2)."""
import http.server
import ssl
import threading


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        b = b"<html>lab</html>" if "/s" not in self.path else b"czekaj\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


def start(ip, port, cert, wersja=None):
    s = http.server.ThreadingHTTPServer((ip, port), H)
    c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    c.load_cert_chain(f"/tmp/{cert}.pem", f"/tmp/{cert}.key")
    if wersja:
        c.maximum_version = wersja
    s.socket = c.wrap_socket(s.socket, server_side=True, do_handshake_on_connect=False)
    threading.Thread(target=s.serve_forever, daemon=True).start()


start("192.0.2.10", 443, "sklep")
start("192.0.2.20", 443, "stary", ssl.TLSVersion.TLSv1_2)
start("198.51.100.20", 443, "c2", ssl.TLSVersion.TLSv1_2)
open("/tmp/serwery.ok", "w").close()
threading.Event().wait()
