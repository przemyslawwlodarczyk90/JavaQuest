"""Lab 21/02: serve IP PORT… — nasłuch odpowiadający „ok”; try IP PORT SPORT [PROXY:PORT/HOST] — 1 = połączono i odebrano."""
import socket
import sys
import threading

a = sys.argv[2:]
if sys.argv[1] == "serve":
    def loop(port):
        s = socket.create_server((a[0], port))
        while True:
            c, _ = s.accept()
            c.sendall(b"ok")
            c.close()
    for p in a[1:]:
        threading.Thread(target=loop, args=(int(p),)).start()
else:
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.settimeout(1.5)
    try:
        if a[2] != "0":
            s.bind(("10.21.9.99", int(a[2])))
        if len(a) > 3 and a[3]:
            px, host = a[3].split("/")
            s.connect((px.split(":")[0], int(px.split(":")[1])))
            s.sendall(f"CONNECT {host}:443 HTTP/1.1\r\nHost: {host}\r\n\r\n".encode())
            f = s.makefile("rb")
            ok = b" 200 " in f.readline()
            while ok and f.readline() not in (b"\r\n", b""):
                pass
            print(int(ok and f.read(2) == b"ok"))
        else:
            s.connect((a[0], int(a[1])))
            print(int(s.recv(2) == b"ok"))
    except OSError:
        print(0)
