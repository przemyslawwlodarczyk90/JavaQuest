"""Lab 21/04: celowo podatny serwer labu (HTTP 80 i HTTPS 443), zwraca zmyśloną treść passwd dla ścieżek z ../"""
import ssl
import sys
import threading
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        p = urllib.parse.unquote(self.path.split("?")[0])
        body = b"root:x:0:0:lab:/root:/bin/sh\n" if p.endswith("../etc/passwd") else b"<h1>strona</h1>\n"
        self.send_response(200 if "missing" not in p else 404)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


class S(ThreadingHTTPServer):
    def server_bind(self):
        self.socket.bind(self.server_address)
        self.server_name, self.server_port = "lab", self.server_address[1]


t = S(("0.0.0.0", 443), H)
c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
c.load_cert_chain(sys.argv[1], sys.argv[2])
t.socket = c.wrap_socket(t.socket, server_side=True)
threading.Thread(target=t.serve_forever).start()
S(("0.0.0.0", 80), H).serve_forever()
