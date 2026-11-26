"""Laboratorium 04/11: QUIC od środka na wektorach testowych z RFC (bez sieci, tylko biblioteka standardowa).

1. Liczby o zmiennej długości (RFC 9000 §16) — przykłady z dodatku A.1.
2. Dekodowanie skróconego numeru pakietu (RFC 9000 dodatek A.3).
3. Klucze pakietów Initial wyprowadzane z Destination Connection ID (RFC 9001 §5.2, wektory z dodatku A.1):
   każdy, kto widzi pierwszy pakiet, może je policzyć — Initial chroni przed przypadkową modyfikacją, nie przed podsłuchem.
4. Model head-of-line blocking: trzy strumienie, utrata jednego pakietu, TCP kontra QUIC.
Uruchom: python -I scripts/content-migration/netsec/lessons/ns04_11_quic_lab.py [--json]
"""
import hashlib
import hmac
import json
import sys


# ---------- 1. Varint ----------
def varint_encode(v):
    if v < 2 ** 6:
        return v.to_bytes(1, "big")
    if v < 2 ** 14:
        return (v | 0x4000).to_bytes(2, "big")
    if v < 2 ** 30:
        return (v | 0x8000_0000).to_bytes(4, "big")
    if v < 2 ** 62:
        return (v | 0xC000_0000_0000_0000).to_bytes(8, "big")
    raise ValueError("za duża wartość")


def varint_decode(b):
    length = 1 << (b[0] >> 6)
    v = b[0] & 0x3F
    for x in b[1:length]:
        v = (v << 8) | x
    return v, length


# ---------- 2. Numer pakietu ----------
def decode_pn(largest_pn, truncated_pn, pn_nbits):
    expected = largest_pn + 1
    win = 1 << pn_nbits
    hwin, mask = win // 2, win - 1
    candidate = (expected & ~mask) | truncated_pn
    if candidate <= expected - hwin and candidate < (1 << 62) - win:
        return candidate + win
    if candidate > expected + hwin and candidate >= win:
        return candidate - win
    return candidate


# ---------- 3. Klucze Initial (HKDF-SHA256) ----------
INITIAL_SALT_V1 = bytes.fromhex("38762cf7f55934b34d179ae6a4c80cadccbb7f0a")


def hkdf_extract(salt, ikm):
    return hmac.new(salt, ikm, hashlib.sha256).digest()


def hkdf_expand_label(secret, label, length):
    full = b"tls13 " + label.encode()
    info = length.to_bytes(2, "big") + bytes([len(full)]) + full + b"\x00"
    out, t, i = b"", b"", 1
    while len(out) < length:
        t = hmac.new(secret, t + info + bytes([i]), hashlib.sha256).digest()
        out += t
        i += 1
    return out[:length]


def initial_keys(dcid):
    initial = hkdf_extract(INITIAL_SALT_V1, dcid)
    client = hkdf_expand_label(initial, "client in", 32)
    return {"client_initial_secret": client.hex(),
            "key": hkdf_expand_label(client, "quic key", 16).hex(),
            "iv": hkdf_expand_label(client, "quic iv", 12).hex(),
            "hp": hkdf_expand_label(client, "quic hp", 16).hex()}


# ---------- 4. Head-of-line blocking ----------
def hol(rtt_ms=40):
    """Pakiety 1..6 niosą po kolei: A1 B1 C1 A2 B2 C2; pakiet 1 (A1) ginie i jest powtórzony po 1 RTT."""
    packets = [("A", 1), ("B", 1), ("C", 1), ("A", 2), ("B", 2), ("C", 2)]
    arrive = {i: i * 2 for i in range(1, 7)}          # ms od startu
    arrive[1] = 2 + rtt_ms                             # retransmisja
    tcp, quic = {}, {}
    # TCP: jeden uporządkowany strumień bajtów — nic po pakiecie 1 nie trafi do aplikacji przed nim.
    released = 0
    for i, (s, _) in enumerate(packets, 1):
        released = max(released, arrive[i])
        tcp[s] = max(tcp.get(s, 0), released)
    # QUIC: porządek tylko w obrębie strumienia.
    last = {}
    for i, (s, _) in enumerate(packets, 1):
        last[s] = max(last.get(s, 0), arrive[i])
        quic[s] = last[s]
    return {"tcp": tcp, "quic": quic}


VARINTS = [37, 63, 64, 15293, 16383, 16384, 494878333, 1073741823, 1073741824, 151288809941952652]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    # RFC 9000 A.1
    for hx, val in [("c2197c5eff14e88c", 151288809941952652), ("9d7f3e7d", 494878333), ("7bbd", 15293), ("25", 37)]:
        assert varint_decode(bytes.fromhex(hx))[0] == val and varint_encode(val).hex() == hx, hx
    assert varint_decode(bytes.fromhex("4025"))[0] == 37                  # nieminimalne kodowanie też jest poprawne
    # RFC 9000 A.3
    assert decode_pn(0xA82F30EA, 0x9B32, 16) == 0xA82F9B32
    # RFC 9001 A.1
    k = initial_keys(bytes.fromhex("8394c8f03e515708"))
    assert k["client_initial_secret"] == "c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea"
    assert k["key"] == "1f369613dd76d5467730efcbe3b1a22d" and k["iv"] == "fa044b2f42a3fd3b46fb255c"
    assert k["hp"] == "9f50449e04a0e810283a1e9933adedd2"
    h = hol()
    assert h["tcp"] == {"A": 42, "B": 42, "C": 42} and h["quic"] == {"A": 42, "B": 10, "C": 12}
    rows = [{"value": str(v), "hex": varint_encode(v).hex(), "bytes": len(varint_encode(v))} for v in VARINTS]  # napis: JSON w JS traci precyzję > 2^53
    if "--json" in sys.argv:
        print(json.dumps({"varints": rows, "initial": k, "pn": hex(decode_pn(0xA82F30EA, 0x9B32, 16)), "hol": h}))
        return
    print("== Varint (RFC 9000 §16) ==")
    for r in rows:
        print(f"{int(r['value']):>20} -> {r['hex']:<16} ({r['bytes']} B)")
    print(f"\nNumer pakietu: largest 0xa82f30ea, skrócony 0x9b32 (16 bit) -> {hex(decode_pn(0xA82F30EA, 0x9B32, 16))}")
    print("\nKlucze Initial z DCID 8394c8f03e515708 (każdy obserwator może je policzyć):")
    for name, val in k.items():
        print(f"  {name:22} {val}")
    print(f"\nHead-of-line (RTT 40 ms, ginie pakiet z A1): TCP {h['tcp']}  QUIC {h['quic']} (ms do dostarczenia strumienia)")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
