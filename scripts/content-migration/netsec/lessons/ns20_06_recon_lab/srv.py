"""Usługi labu 20/06: proste gniazda TCP. open = wszystko na 0.0.0.0, hard = porty wewnętrzne tylko na loopback."""
import socket
import sys
import threading

PUBLIC, INTERNAL = [22, 80, 443], [5005, 6379, 8081, 9090]


def serve(host, port):
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((host, port))
    s.listen(256)
    while True:
        c, _ = s.accept()
        c.close()


for p in PUBLIC + INTERNAL:
    h = "127.0.0.1" if sys.argv[1] == "hard" and p in INTERNAL else "0.0.0.0"
    threading.Thread(target=serve, args=(h, p)).start()
