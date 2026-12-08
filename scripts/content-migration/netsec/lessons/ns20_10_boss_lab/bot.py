"""Boss 20/10: zdarzenia „red bota” o stałej, małej liczbie, tylko w izolowanych przestrzeniach nazw labu.
services RUNDA — usługi serwera (w rundzie DEF wewnętrzne tylko na loopback); arp IP CEL MAC — jedna odpowiedź ARP;
scan IP — 200 portów zwykłym connect(), wynik: liczba znalezionych usług wewnętrznych; tls CERT KEY LOG — obcy serwer."""
import socket
import ssl
import sys
import threading

INTERNAL = [5005, 6379, 8081, 9090]
a = sys.argv[1:]


def listen(host, port):
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((host, port))
    s.listen(64)
    return s


def loop(s):
    while True:
        s.accept()[0].close()


if a[0] == "services":
    for p in INTERNAL:
        threading.Thread(target=loop, args=(listen("127.0.0.1" if a[1] == "DEF" else "0.0.0.0", p),)).start()
elif a[0] == "arp":
    mac = bytes.fromhex(open("/sys/class/net/eth0/address").read().strip().replace(":", ""))
    dst = bytes.fromhex(a[3].replace(":", ""))
    s = socket.socket(socket.AF_PACKET, socket.SOCK_RAW)
    s.bind(("eth0", 0))
    s.send(dst + mac + bytes.fromhex("08060001080006040002") + mac + socket.inet_aton(a[1]) + dst + socket.inet_aton(a[2]))
elif a[0] == "scan":
    found = 0
    for p in sorted(set(range(1, 197)) | set(INTERNAL)):
        c = socket.socket()
        c.settimeout(0.05)
        found += c.connect_ex((a[1], p)) == 0 and p in INTERNAL
        c.close()
    print(found)
else:
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(a[1], a[2])
    s = listen("0.0.0.0", 443)
    while True:
        c, _ = s.accept()
        try:
            with ctx.wrap_socket(c, server_side=True) as t:
                open(a[3], "a").write(t.recv(4096).decode("latin-1"))
                t.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
        except OSError:
            pass
