"""Lab 20/09: atrapy RDP i WinRM (sam początek protokołu, żeby Zeek miał co rozpoznać).
serve — nasłuch 3389 i 5985; rdp IP / winrm IP — jedno połączenie klienta, kod wyjścia 0 = połączono."""
import socket
import struct
import sys
import threading

CR = b"Cookie: mstshash=admin1\r\n" + bytes.fromhex("0100080003000000")
RDP_REQ = struct.pack("!BBH", 3, 0, 11 + len(CR)) + bytes([6 + len(CR), 0xE0, 0, 0, 0, 0, 0]) + CR
RDP_RSP = bytes.fromhex("030000130ed000001234000200080002000000")
WSMAN = b"POST /wsman HTTP/1.1\r\nHost: lab:5985\r\nUser-Agent: Microsoft WinRM Client\r\nContent-Length: 0\r\n\r\n"


def serve(port, reply):
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(("0.0.0.0", port))
    s.listen(16)
    while True:
        c, _ = s.accept()
        c.recv(4096)
        c.sendall(reply)
        c.close()


if sys.argv[1] == "serve":
    threading.Thread(target=serve, args=(3389, RDP_RSP)).start()
    serve(5985, b"HTTP/1.1 401 Unauthorized\r\nWWW-Authenticate: Negotiate\r\nContent-Length: 0\r\n\r\n")
else:
    try:
        c = socket.create_connection((sys.argv[2], 3389 if sys.argv[1] == "rdp" else 5985), 2)
        c.sendall(RDP_REQ if sys.argv[1] == "rdp" else WSMAN)
        sys.exit(0 if c.recv(4096) else 1)
    except OSError:
        sys.exit(1)
