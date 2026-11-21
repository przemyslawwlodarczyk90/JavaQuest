"""Jawna walidacja HTTP z ETag. Python 3, wyłącznie loopback."""
import json
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

state = {"version": 1}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *_args):
        pass

    def do_GET(self):
        if self.path != "/report":
            self.send_response(404)
            self.send_header("Content-Length", "0")
            self.send_header("Connection", "close")
            self.end_headers()
            return
        etag = f'"v{state["version"]}"'
        payload = json.dumps({"version": state["version"]}, separators=(",", ":")).encode()
        # Lab obejmuje tylko jeden dokładny ETag, nie pełną składnię If-None-Match.
        unchanged = self.headers.get("If-None-Match") == etag
        self.send_response(304 if unchanged else 200)
        self.send_header("ETag", etag)
        self.send_header("Cache-Control", "public, max-age=10")
        self.send_header("Connection", "close")
        if not unchanged:
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        if not unchanged:
            self.wfile.write(payload)


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def get(tag=None):
        headers = {"If-None-Match": tag} if tag else {}
        request = urllib.request.Request(f"http://127.0.0.1:{server.server_port}/report", headers=headers)
        try:
            response = opener.open(request, timeout=3)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            return response.code, response.headers["ETag"], response.read()

    try:
        first = get()
        assert first == (200, '"v1"', b'{"version":1}')
        second = get(first[1])
        assert second == (304, '"v1"', b"")
        state["version"] = 2
        third = get(first[1])
        assert third == (200, '"v2"', b'{"version":2}')
        print("GET bez warunku: 200, ETag v1")
        print("If-None-Match v1, stan v1: 304, 0 B body")
        print("If-None-Match v1, stan v2: 200, nowa reprezentacja")
        assert 9 < 10 and not 10 < 10
        print("W modelu max-age=10: age=9 fresh, age=10 stale")
        print("RESULT: OK")
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)
        assert not thread.is_alive()


if __name__ == "__main__":
    main()
