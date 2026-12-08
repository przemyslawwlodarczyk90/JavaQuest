"""Panel labu 21/07: ufa nagłówkowi X-Forwarded-Email — bezpieczne tylko, gdy wejść można wyłącznie przez proxy."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        b = ("panel: " + (self.headers.get("X-Forwarded-Email") or "anonim")).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


ThreadingHTTPServer(("", 8000), H).serve_forever()
