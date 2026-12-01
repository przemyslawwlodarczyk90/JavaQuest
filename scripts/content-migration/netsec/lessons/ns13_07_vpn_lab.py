"""Guided Lab 13/07: VPN — WireGuard w kontenerze (scenariusz ns13_07_wg_scenario.sh) + kalkulator narzutu IPsec/WireGuard.

Scenariusz (Docker, alpine:3.20, --privileged, zmiany tylko w namespace'ach kontenera): „oddział” i „centrala” połączone
„internetem”; przechwyt poufnych danych bez tunelu i w tunelu, handshake WireGuard (148/92 B), długości pakietów,
MTU 1420 i największy ping bez fragmentacji, routing kluczami (AllowedIPs odrzuca sfałszowane źródło), split vs full tunnel.
Kalkulator: narzut ESP w trybie tunelowym (AES-GCM, z NAT-T i bez) i WireGuard dla IPv4/IPv6, MTU wewnętrzne i MSS.
Lab usuwa obraz alpine:3.20, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns13_07_vpn_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "alpine:3.20"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns13_07_wg_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if not out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-1500:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def wg_overhead(ipv6_outer=False):
    return (40 if ipv6_outer else 20) + 8 + 16 + 16          # IP + UDP + nagłówek danych WG (typ, odbiorca, licznik) + tag Poly1305


def wg_data_len(inner):
    return 16 + ((inner + 15) // 16) * 16 + 16                # wypełnienie do 16 B, nagłówek 16 B, tag 16 B


def esp_tunnel(inner, natt=False, iv=8, icv=16, align=4):
    """ESP tryb tunelowy z AES-GCM (RFC 4106): zewnętrzny IP 20 + [UDP 8 przy NAT-T] + SPI 4 + seq 4 + IV 8 +
    dane (wewnętrzny pakiet + padding + pad len 1 + next header 1, wyrównane do 4) + ICV 16."""
    body = inner + 2
    pad = (-body) % align
    return 20 + (8 if natt else 0) + 8 + iv + body + pad + icv


def max_inner(mtu, f):
    n = mtu
    while f(n) > mtu:
        n -= 1
    return n


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    S = scenario()
    calc = dict(
        wg_v4=wg_overhead(), wg_v6=wg_overhead(True), wg_ping100=wg_data_len(128), wg_syn=wg_data_len(60),
        wg_max_inner_v4=1500 - wg_overhead(), wg_max_inner_v6=1500 - wg_overhead(True),
        esp_1400=esp_tunnel(1400), esp_1400_natt=esp_tunnel(1400, natt=True),
        esp_max_inner=max_inner(1500, esp_tunnel), esp_max_inner_natt=max_inner(1500, lambda n: esp_tunnel(n, natt=True)),
    )
    calc["mss_wg"] = 1420 - 40
    calc["mss_esp_natt"] = calc["esp_max_inner_natt"] - 40
    lengths = {int(n): int(c) for c, n in re.findall(r"(\d+) length (\d+)", S["WG_LENGTHS"])}
    res = dict(scenario=S, calc=calc, lengths=lengths)
    assert "YWxpY2U6VGFqbmUxMjM=" in S["PLAIN_SEEN"] and S["WG_SEEN"].strip() == ""
    assert "length 148" in S["WG_FIRST"] and "length 92" in S["WG_FIRST"] and lengths.get(calc["wg_ping100"])
    assert S["WG_MTU"].strip() == "1420" and int(S["MAX_PING_TUNNEL"]) == 1420 - 28 and int(S["MAX_PING_UNDERLAY"]) == 1472
    assert "100% packet loss" in S["SPOOF"] and " 0% packet loss" in S["LEGIT"]
    assert re.search(r"203\.0\.113\.80 (via \S+ )?dev inet0", S["SPLIT_ROUTE"]) and "203.0.113.80 dev wg0" in S["FULL_ROUTE"] and "198.51.100.20 dev inet0" in S["FULL_ROUTE"]
    assert S["KEY_LEN"].split() == ["44", "32"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("PLAIN_SEEN", "WG_FIRST", "WG_SEEN", "WG_LENGTHS", "MAX_PING_UNDERLAY", "MAX_PING_TUNNEL", "SPOOF", "LEGIT", "SPLIT_ROUTE", "FULL_ROUTE"):
        print(f"== {k}\n{S[k]}")
    print("calc", json.dumps(calc))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
