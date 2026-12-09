"""Usługi sieci labu 23/07 w jednym kontenerze; odpowiedź zależy od adresu, na który przyszło połączenie:
198.51.100.10 — serwer partnera („internet”), 10.0.7.20 — wewnętrzny panel administracyjny,
169.254.169.254 — model usługi metadanych chmury (IMDSv1, bez tokenu). Dane są fikcyjne."""
import http.server
import socketserver
import threading


class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        local = self.connection.getsockname()[0]
        if local == "198.51.100.10":
            if self.path.startswith("/redirect"):
                self.send_response(302)
                self.send_header("Location", "http://169.254.169.254/latest/meta-data/iam/security-credentials/app-role")
                self.end_headers()
                return
            body = b"PNG-partner-logo"
        elif local == "169.254.169.254":
            body = b'{"AccessKeyId":"ASIA-LAB-EXAMPLE","SecretAccessKey":"lab-secret-metadata","Token":"lab-session-token"}'
        else:
            body = b"PANEL ADMINA: db.password=lab-admin-secret"
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *a):
        print("ZADANIE", self.client_address[0], "->", self.connection.getsockname()[0], self.requestline, flush=True)


class S(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True

    def server_bind(self):
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = "lab", self.server_address[1]


for port in (80, 8080):
    threading.Thread(target=S(("0.0.0.0", port), H).serve_forever, daemon=True).start()
print("gotowe", flush=True)
threading.Event().wait()
