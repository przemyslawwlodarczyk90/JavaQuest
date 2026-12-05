"""Centralny kolektor logów aplikacji (lab 19/08): UDP 127.0.0.1:5140 → /collector/app-access.log.
Symuluje SIEM poza zasięgiem atakującego — lokalne czyszczenie access.log go nie dotyczy."""
import os
import socket

os.makedirs("/collector", exist_ok=True)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("127.0.0.1", 5140))
with open("/collector/app-access.log", "a", buffering=1) as f:
    while True:
        data, _ = s.recvfrom(65535)
        f.write(data.decode("utf-8", "replace") + "\n")
