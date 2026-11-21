"""Kontrolowane statusy HTTP na loopbacku. Python 3, bez zależności."""
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *_args):
        pass

    def do_GET(self):
        fixtures = {
            "/ok": (200, b"ok", {}),
            "/queued": (202, b"pending", {"Location": "/jobs/1"}),
            "/empty": (204, b"", {}),
            "/limited": (429, b"limited", {"Retry-After": "3"}),
            "/unavailable": (503, b"maintenance", {"Retry-After": "5"}),
        }
        status, payload, extra = fixtures.get(self.path, (404, b"missing", {}))
        self.send_response(status)
        for name, value in extra.items():
            self.send_header(name, value)
        if status != 204:
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(payload)))
        self.send_header("Connection", "close")
        self.end_headers()
        if status != 204:
            self.wfile.write(payload)


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        base = f"http://127.0.0.1:{server.server_port}"
        for route, expected in [
            ("/ok", 200), ("/queued", 202), ("/empty", 204),
            ("/missing", 404), ("/limited", 429), ("/unavailable", 503),
        ]:
            try:
                response = opener.open(base + route, timeout=3)
            except urllib.error.HTTPError as error:
                # HTTPError nadal zawiera odpowiedź HTTP z kodem i nagłówkami.
                response = error
            with response:
                payload = response.read()
                assert response.code == expected
                if expected == 204:
                    assert payload == b""
                    assert response.headers.get("Content-Length") is None
                if expected == 202:
                    assert response.headers["Location"] == "/jobs/1"
                if expected in (429, 503):
                    assert int(response.headers["Retry-After"]) > 0
                print(f"{route}: {response.code}, bytes={len(payload)}")
        print("RESULT: 6 odpowiedzi OK")
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)
        assert not thread.is_alive()


if __name__ == "__main__":
    main()
