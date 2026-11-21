"""Lokalny eksperyment HTTP/1.1. Python 3, wyłącznie 127.0.0.1, bez zależności."""
import socket
import threading
from contextlib import closing

BODY = "Zażółć".encode("utf-8")


def serve(listener):
    connection, _ = listener.accept()
    with connection:
        connection.settimeout(3)
        request = bytearray()
        while b"\r\n\r\n" not in request:
            chunk = connection.recv(4096)
            if not chunk:
                raise RuntimeError("Żądanie przerwane przed końcem nagłówków")
            request.extend(chunk)
            if len(request) > 8192:
                raise RuntimeError("Limit nagłówków")
        start = bytes(request).split(b"\r\n", 1)[0]
        if start != b"GET /report?format=txt HTTP/1.1":
            raise RuntimeError("Nieoczekiwana linia żądania")
        header = (
            "HTTP/1.1 200 OK\r\n"
            "Content-Type: text/plain; charset=utf-8\r\n"
            f"Content-Length: {len(BODY)}\r\n"
            "Connection: close\r\n\r\n"
        ).encode("ascii")
        # Dwa sendall nie tworzą dwóch wiadomości HTTP.
        connection.sendall(header)
        connection.sendall(BODY)


def main():
    errors = []

    def worker(listener):
        try:
            serve(listener)
        except Exception as error:
            errors.append(error)

    with closing(socket.socket()) as listener:
        listener.bind(("127.0.0.1", 0))
        listener.listen(1)
        listener.settimeout(5)
        port = listener.getsockname()[1]
        server = threading.Thread(target=worker, args=(listener,), daemon=True)
        server.start()
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=3) as client:
                request = (
                    "GET /report?format=txt HTTP/1.1\r\n"
                    f"Host: 127.0.0.1:{port}\r\n"
                    "Accept: text/plain\r\n"
                    "Connection: close\r\n\r\n"
                ).encode("ascii")
                client.sendall(request)
                response = bytearray()
                reads = 0
                while True:
                    part = client.recv(7)  # Celowo mniejszy bufor niż nagłówki.
                    if not part:
                        break
                    reads += 1
                    response.extend(part)
        finally:
            server.join(timeout=5)
        if server.is_alive():
            raise RuntimeError("Serwer nie zakończył pracy")
        if errors:
            raise errors[0]
    headers, payload = bytes(response).split(b"\r\n\r\n", 1)
    declared = int(next(
        line.split(b":", 1)[1].strip()
        for line in headers.split(b"\r\n")[1:]
        if line.lower().startswith(b"content-length:")
    ))
    assert headers.startswith(b"HTTP/1.1 200 OK\r\n")
    assert declared == len(payload) == len(BODY) == 10
    assert payload.decode("utf-8") == "Zażółć"
    print("REQUEST: GET /report?format=txt HTTP/1.1")
    print("STATUS: HTTP/1.1 200 OK")
    print(f"CHARS: {len(payload.decode('utf-8'))}")
    print(f"BODY_BYTES: {len(payload)}")
    print(f"CONTENT_LENGTH: {declared}")
    print(f"READ_CALLS: {reads} (zależy od segmentacji i systemu)")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
