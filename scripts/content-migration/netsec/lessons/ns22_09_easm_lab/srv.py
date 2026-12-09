"""Minimalna usługa WWW do labu: tytuł strony i nagłówki z argumentów, opcjonalnie TLS.
python3 srv.py PORT TYTUŁ [--tls cert.pem key.pem] [--header Nazwa:wartość]..."""
import http.server
import ssl
import sys

port, title = int(sys.argv[1]), sys.argv[2]
args, headers, tls = sys.argv[3:], [], None
i = 0
while i < len(args):
    if args[i] == "--tls":
        tls = (args[i + 1], args[i + 2])
        i += 3
    elif args[i] == "--header":
        headers.append(args[i + 1].split(":", 1))
        i += 2
    else:
        i += 1


class H(http.server.BaseHTTPRequestHandler):
    server_version = "lab"
    sys_version = ""

    def do_GET(self):
        body = f"<html><head><title>{title}</title></head><body><h1>{title}</h1></body></html>".encode()
        self.send_response(200)
        for k, v in headers:
            self.send_header(k, v)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


class S(http.server.ThreadingHTTPServer):
    def server_bind(self):  # bez getfqdn (brak DNS rekurencyjnego w sieci labu)
        import socketserver
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = "lab", self.server_address[1]


s = S(("0.0.0.0", port), H)
if tls:
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(*tls)
    s.socket = ctx.wrap_socket(s.socket, server_side=True)
s.serve_forever()
