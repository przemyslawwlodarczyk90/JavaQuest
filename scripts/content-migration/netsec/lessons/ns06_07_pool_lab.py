"""Ponowne użycie HTTP/1.1 na loopbacku. Python 3."""
import http.client
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        with self.server.counter_lock:
            self.server.accepted += 1
            self.connection_id = self.server.accepted

    def log_message(self, *_args):
        pass

    def do_GET(self):
        payload = b"report"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Lab-Connection", str(self.connection_id))
        if self.path == "/close":
            self.send_header("Connection", "close")
            self.close_connection = True
        self.end_headers()
        self.wfile.write(payload)


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.accepted = 0
    server.counter_lock = threading.Lock()
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    client = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=3)

    def get(route):
        client.request("GET", route)
        response = client.getresponse()
        body = response.read()  # Odbierz całe body przed kolejnym żądaniem.
        assert response.status == 200 and body == b"report"
        return int(response.getheader("X-Lab-Connection"))

    try:
        ids = [get("/report"), get("/report"), get("/close"), get("/report")]
        assert ids == [1, 1, 1, 2], ids
        print("Połączenia dla czterech odpowiedzi:", ids)
        print("Pierwsze trzy żądania użyły jednego TCP")
        print("Po Connection: close klient otworzył nowe TCP")
        print("RESULT: OK")
    finally:
        client.close()
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)
        assert not thread.is_alive()


if __name__ == "__main__":
    main()
