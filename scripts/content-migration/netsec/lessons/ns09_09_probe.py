"""Sonda warstwowa: DNS → TCP → TLS → HTTP → aplikacja. Dla każdego URL zatrzymuje się na pierwszej niedziałającej
warstwie i podaje dowód (czas, kod, komunikat). Używana w laboratorium 09/09; działa też samodzielnie:
    python3 ns09_09_probe.py --cafile ca.pem https://api.example/health [...]
Wynik: jedna linia JSON na URL.
"""
import http.client
import json
import socket
import ssl
import sys
import time
from urllib.parse import urlsplit


def probe(url, cafile=None, connect_timeout=2.0, read_timeout=2.0):
    u = urlsplit(url)
    host, port = u.hostname, u.port or (443 if u.scheme == "https" else 80)
    rep = dict(url=url, layers=[])

    def layer(name, ok, ms, evidence):
        rep["layers"].append(dict(layer=name, ok=ok, ms=round(ms, 1), evidence=evidence))
        if not ok:
            rep["failed"] = name
        return ok
    t = time.perf_counter()
    try:
        ip = socket.getaddrinfo(host, port, socket.AF_INET, socket.SOCK_STREAM)[0][4][0]
        layer("DNS", True, (time.perf_counter() - t) * 1000, f"{host} -> {ip}")
    except socket.gaierror as e:
        layer("DNS", False, (time.perf_counter() - t) * 1000, f"{type(e).__name__}: {e.strerror}")
        return rep
    t = time.perf_counter()
    s = socket.socket(); s.settimeout(connect_timeout)
    try:
        s.connect((ip, port))
        layer("TCP", True, (time.perf_counter() - t) * 1000, f"connected {ip}:{port}")
    except (ConnectionRefusedError, socket.timeout, OSError) as e:
        layer("TCP", False, (time.perf_counter() - t) * 1000, f"{type(e).__name__}: {e}")
        return rep
    if u.scheme == "https":
        t = time.perf_counter()
        ctx = ssl.create_default_context(cafile=cafile)
        try:
            s = ctx.wrap_socket(s, server_hostname=host)
            cert = s.getpeercert()
            na = cert.get("notAfter")
            layer("TLS", True, (time.perf_counter() - t) * 1000, f"{s.version()} {s.cipher()[0]}, notAfter {na}")
        except ssl.SSLCertVerificationError as e:
            layer("TLS", False, (time.perf_counter() - t) * 1000, f"SSLCertVerificationError: {e.verify_message}")
            return rep
        except (ssl.SSLError, OSError) as e:
            layer("TLS", False, (time.perf_counter() - t) * 1000, f"{type(e).__name__}: {e}")
            return rep
    t = time.perf_counter()
    s.settimeout(read_timeout)
    conn = http.client.HTTPConnection(host, port)
    conn.sock = s
    try:
        conn.request("GET", u.path or "/", headers={"User-Agent": "layer-probe/1"})
        r = conn.getresponse()
        body = r.read(300).decode(errors="replace")
        ms = (time.perf_counter() - t) * 1000
        layer("HTTP", True, ms, f"HTTP {r.status} {r.reason}, TTFB+body {round(ms)} ms")
        app_ok = r.status < 500
        ev = f"status {r.status}" + (f", Retry-After {r.getheader('Retry-After')}" if r.getheader("Retry-After") else "") + (f", body {body.strip()[:120]}" if not app_ok else "")
        layer("APP", app_ok and ms < 1000, ms, ev + (", wolna odpowiedź" if app_ok and ms >= 1000 else ""))
    except socket.timeout as e:
        layer("HTTP", False, (time.perf_counter() - t) * 1000, f"timeout czytania odpowiedzi: {e}")
    return rep


if __name__ == "__main__":
    args = sys.argv[1:]
    ca = None
    if "--cafile" in args:
        i = args.index("--cafile"); ca = args[i + 1]; del args[i:i + 2]
    for url in args:
        print(json.dumps(probe(url, ca)), flush=True)
