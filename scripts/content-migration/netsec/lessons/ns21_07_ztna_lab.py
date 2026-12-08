"""Lab 21/07: panel admina za proxy tożsamościowym (oauth2-proxy + dex, OIDC) zamiast otwartego portu lub szerokiego VPN.

Mierzy: zasięg sieciowy klienta VPN i klienta ZTNA, wejście bez logowania, z kontem uprawnionym i nieuprawnionym oraz
podrobiony nagłówek tożsamości. Docker Compose, bez publikowania portów na hoście.
Uruchom: python -I ns21_07_ztna_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, "ns21_07_ztna_lab", "compose.yaml")
IMGS = ["ghcr.io/dexidp/dex:v2.41.1", "quay.io/oauth2-proxy/oauth2-proxy:v7.7.1", "alpine:3"]


def dc(*a, check=True):
    r = subprocess.run(["docker", "compose", "-p", "ns2107lab", "-f", FILE, *a], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=400)
    if check and r.returncode:
        raise SystemExit(r.stdout + r.stderr)
    return r.stdout


def client(who, *a):
    return json.loads(dc("exec", "-T", who, "python3", "/lab/client.py", *a))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i: subprocess.run(["docker", "images", "-q", i], capture_output=True, text=True).stdout.strip() != "" for i in IMGS}
    try:
        dc("up", "-d")
        for _ in range(60):
            if "ok" in dc("exec", "-T", "laptop", "sh", "-c", "[ -f /ready ] && wget -qO- http://proxy.lab:4180/ping >/dev/null && echo ok", check=False) and \
               "ok" in dc("exec", "-T", "vpn", "sh", "-c", "[ -f /ready ] && wget -qO- http://panel:8000/ >/dev/null && echo ok", check=False):
                break
            time.sleep(1)
        out = {"scan_vpn": client("vpn", "scan"), "scan_ztna": client("laptop", "scan"),
               "vpn_direct": client("vpn", "get", "http://panel:8000/"), "vpn_spoof": client("vpn", "get", "http://panel:8000/", "szef@corp.lab"),
               "ztna_anon": client("laptop", "get", "http://proxy.lab:4180/"), "ztna_direct": client("laptop", "get", "http://panel:8000/"),
               "alice": client("laptop", "login", "alice@corp.lab"), "bob": client("laptop", "login", "bob@corp.lab")}
        out["log"] = [x.split("| ", 1)[-1].strip() for x in dc("logs", "--no-color", "proxy").splitlines() if "[AuthSuccess]" in x or "[AuthFailure]" in x or "Permission Denied" in x or "unauthorized" in x.lower()][:6]
    finally:
        dc("down", "-t", "0", "--volumes", check=False)
        for i, h in had.items():
            if not h and "--keep-image" not in sys.argv:
                subprocess.run(["docker", "rmi", i], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
