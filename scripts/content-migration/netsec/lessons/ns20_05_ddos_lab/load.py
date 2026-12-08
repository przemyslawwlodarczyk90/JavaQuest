"""Klienci labu 20/05 (tylko izolowane przestrzenie nazw; liczby połączeń są stałe i małe).
good URL N ODSTĘP   — legalny klient: N kolejnych żądań, limit czasu 1 s, wynik: udane i czasy
hammer URL K S      — K równoległych klientów przez S sekund, wynik: liczba odpowiedzi wg kodu
half IP N S         — N zwykłych nieblokujących connect(), trzymanych S sekund
idle IP N S         — N połączeń z niedokończonym nagłówkiem HTTP, trzymanych S sekund"""
import json
import socket
import sys
import threading
import time
import urllib.error
import urllib.request
from collections import Counter

mode, target, n, t = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])


def get(url, timeout):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as r:
            r.read()
            return str(r.status)
    except urllib.error.HTTPError as e:
        return str(e.code)
    except Exception:
        return "error"


if mode == "good":
    times, codes = [], Counter()
    for _ in range(n):
        s = time.monotonic()
        c = get(target, 1)
        codes[c] += 1
        if c == "200":
            times.append((time.monotonic() - s) * 1000)
        time.sleep(t)
    times.sort()
    print(json.dumps({"n": n, "ok": codes["200"], "codes": codes, "median_ms": round(times[len(times) // 2]) if times else None}))
elif mode == "hammer":
    codes, end, lock = Counter(), time.monotonic() + t, threading.Lock()

    def w():
        while time.monotonic() < end:
            c = get(target, 10)
            with lock:
                codes[c] += 1
            if c != "200":
                time.sleep(0.1)

    ts = [threading.Thread(target=w) for _ in range(n)]
    [x.start() for x in ts]
    [x.join() for x in ts]
    print(json.dumps(codes))
else:
    socks, ok = [], 0
    for _ in range(n):
        s = socket.socket()
        if mode == "half":
            s.setblocking(False)
            s.connect_ex((target, 80))
        else:
            s.settimeout(0.5)
            try:
                s.connect((target, 80))
                s.sendall(b"GET /health HTTP/1.1\r\nHost: lab\r\n")
                ok += 1
            except OSError:
                pass
        socks.append(s)
    time.sleep(t)
    print(json.dumps({"tried": n, "connected": ok}))
