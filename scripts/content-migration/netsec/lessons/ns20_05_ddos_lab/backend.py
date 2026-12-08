"""Backend labu 20/05: kosztowny endpoint. 4 miejsca wykonawcze, 100 ms pracy na żądanie (teoretycznie 40 żądań/s)."""
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

slots = threading.Semaphore(4)


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        with slots:
            time.sleep(0.1)
        body = b"raport\n"
        try:
            self.send_response(200)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except OSError:
            pass

    def log_message(self, *a):
        pass


class S(ThreadingHTTPServer):
    request_queue_size = 512
    daemon_threads = True

    def server_bind(self):
        self.socket.bind(self.server_address)
        self.server_name, self.server_port = "lab", 8080


S(("127.0.0.1", 8080), H).serve_forever()
