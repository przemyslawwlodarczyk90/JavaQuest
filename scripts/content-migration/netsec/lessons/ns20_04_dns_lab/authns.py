"""Autorytatywny serwer DNS „atakującego” dla labu 20/04 (tylko w izolowanym labie). Odpowiada TXT "ack" na każde
zapytanie w swojej strefie i zapisuje otrzymane nazwy — tak dane wyprowadzane tunelem DNS docierają do napastnika.
Użycie: authns.py IP LOGFILE"""
import socket
import struct
import sys

ip, logf = sys.argv[1], sys.argv[2]
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind((ip, 53))


def qname(data, off=12):
    labels = []
    while data[off]:
        n = data[off]
        labels.append(data[off + 1:off + 1 + n].decode("ascii", "replace"))
        off += 1 + n
    return ".".join(labels), off + 1


with open(logf, "a", buffering=1) as log:
    while True:
        data, addr = s.recvfrom(4096)
        if len(data) < 12:
            continue
        tid = data[:2]
        name, end = qname(data)
        qtype = struct.unpack("!H", data[end:end + 2])[0]
        question = data[12:end + 4]
        log.write("%s %s %d\n" % (addr[0], name, qtype))
        txt = b"ack"
        answer = b"\xc0\x0c" + struct.pack("!HHIH", 16, 1, 0, len(txt) + 1) + bytes([len(txt)]) + txt
        hdr = tid + struct.pack("!HHHHH", 0x8400, 1, 1, 0, 0)
        s.sendto(hdr + question + answer, addr)
