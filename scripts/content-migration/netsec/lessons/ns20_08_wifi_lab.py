"""Lab 20/08: mini-WIDS. Program buduje w pamięci bajty ramek zarządzających 802.11 (beacon z elementem RSN, deauth),
niczego nie nadaje, a następnie parsuje je jak sensor i porównuje z inwentarzem punktów dostępowych oraz tablicą MAC
przełącznika. Porównuje naiwny detektor („nieznany BSSID = alarm”) z regułami używającymi SSID, RSN, kanału i sieci
przewodowej. Dodatkowo mierzy koszt PBKDF2 z WPA2-Personal (wektor testowy IEEE 802.11i).
Uruchom: python -I ns20_08_wifi_lab.py [--json]
"""
import hashlib
import json
import struct
import sys
import time
from collections import Counter, defaultdict

OUI = b"\x00\x0f\xac"
AKM = {1: "802.1X", 2: "PSK", 5: "802.1X-SHA256", 8: "SAE"}
mac = lambda s: bytes.fromhex(s.replace(":", ""))
txt = lambda b: ":".join("%02x" % x for x in b)

# inwentarz: BSSID → (SSID, kanał, AKM, PMF)
INV = {"02:aa:00:00:01:10": ("FIRMA", 36, {"802.1X-SHA256"}, "required"), "02:aa:00:00:02:10": ("FIRMA", 44, {"802.1X-SHA256"}, "required"),
       "02:aa:00:00:03:10": ("FIRMA", 149, {"802.1X-SHA256"}, "required"), "02:aa:00:00:01:11": ("FIRMA-GOSC", 36, {"SAE"}, "required")}
WIRED = {"02:bb:00:00:77:20": "sw3 Gi1/0/14", "02:cc:00:00:00:05": "sw1 Gi1/0/3"}  # adresy MAC widziane przez przełączniki


def rsn(akms, pmf):
    cap = {"none": 0, "capable": 0x80, "required": 0xC0}[pmf]
    body = struct.pack("<H", 1) + OUI + b"\x04" + struct.pack("<H", 1) + OUI + b"\x04" + struct.pack("<H", len(akms))
    body += b"".join(OUI + bytes([a]) for a in akms) + struct.pack("<H", cap)
    return bytes([48, len(body)]) + body


def beacon(bssid, ssid, ch, akms=(), pmf="none"):
    hdr = b"\x80\x00\x00\x00" + b"\xff" * 6 + mac(bssid) * 2 + b"\x00\x00"
    cap = 0x0011 if akms else 0x0001
    return hdr + struct.pack("<QHH", 0, 100, cap) + bytes([0, len(ssid)]) + ssid.encode() + bytes([3, 1, ch]) + (rsn(akms, pmf) if akms else b"")


def deauth(bssid, dst, reason):
    return b"\xc0\x00\x00\x00" + mac(dst) + mac(bssid) * 2 + b"\x00\x00" + struct.pack("<H", reason)


def parse(f):
    sub = f[0] >> 4
    if sub == 12:
        return {"type": "deauth", "dst": txt(f[4:10]), "bssid": txt(f[16:22]), "reason": struct.unpack("<H", f[24:26])[0]}
    d, off = {"type": "beacon", "bssid": txt(f[16:22]), "akm": set(), "pmf": "none", "open": True}, 36
    while off < len(f):
        i, n = f[off], f[off + 1]
        v = f[off + 2:off + 2 + n]
        if i == 0:
            d["ssid"] = v.decode()
        elif i == 3:
            d["channel"] = v[0]
        elif i == 48:
            p = 6
            p += 2 + 4 * struct.unpack("<H", v[p:p + 2])[0]
            k = struct.unpack("<H", v[p:p + 2])[0]
            d["akm"] = {AKM[v[p + 2 + 4 * j + 3]] for j in range(k)}
            cap = struct.unpack("<H", v[p + 2 + 4 * k:p + 4 + 4 * k])[0]
            d["pmf"], d["open"] = "required" if cap & 0x40 else "capable" if cap & 0x80 else "none", False
        off += 2 + n
    return d


def traffic():
    ev = []
    for t in range(0, 600, 5):  # 10 minut, próbka beaconów co 5 s
        for b, (s, ch, _, _) in INV.items():
            ev.append((t, beacon(b, s, ch, (8,) if s == "FIRMA-GOSC" else (5,), "required")))
        for i in range(6):
            ev.append((t, beacon("02:dd:00:00:0%d:01" % i, "Sasiad-%d" % i, 1 + 5 * (i % 3), (2,), "capable")))
        ev.append((t, beacon("02:ee:00:00:00:01", "Telefon Ani", 6, (2,), "capable")))
        if t >= 200:
            ev.append((t, beacon("02:99:00:00:00:01", "FIRMA", 11)))                        # bliźniak otwarty
        if t >= 300:
            ev.append((t, beacon("02:aa:00:00:02:10", "FIRMA", 6, (2,), "none")))           # sklonowany BSSID
        if t >= 100:
            ev.append((t, beacon("02:bb:00:00:77:21", "drukarka", 1, (2,), "none")))        # AP wpięty do LAN
    for i in range(6):
        ev.append((60 + 80 * i, deauth("02:aa:00:00:01:10", "02:10:00:00:00:%02x" % i, 3)))  # zwykłe wyjścia
    for i in range(128):
        ev.append((320 + i / 64, deauth("02:aa:00:00:01:10", "ff:ff:ff:ff:ff:ff", 7)))       # seria rozgłoszeniowa
    return sorted(ev, key=lambda e: e[0])


def near(bssid):
    n = int(bssid.replace(":", ""), 16)
    return next((p for m, p in WIRED.items() if 0 < abs(int(m.replace(":", ""), 16) - n) <= 8), None)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ev = [(t, parse(f)) for t, f in traffic()]
    naive, alerts, deauths = set(), {}, defaultdict(list)
    for t, d in ev:
        if d["type"] == "deauth":
            deauths[d["bssid"]].append(t)
            continue
        b, inv = d["bssid"], INV.get(d["bssid"])
        if not inv:
            naive.add(b)
        kind = None
        if not inv and d["ssid"] in {v[0] for v in INV.values()}:
            kind = "zły bliźniak: firmowy SSID, obcy BSSID" + (", sieć otwarta" if d["open"] else "")
        elif inv and (d["channel"], d["akm"], d["pmf"]) != inv[1:]:
            kind = "sklonowany BSSID: kanał %d zamiast %d, %s zamiast %s, PMF %s" % (d["channel"], inv[1], "/".join(d["akm"]), "/".join(inv[2]), d["pmf"])
        elif not inv and near(b):
            kind = "obcy AP w sieci LAN: " + near(b)
        if kind and kind not in alerts:
            alerts[kind] = {"t": t, "bssid": b, "ssid": d["ssid"], "kind": kind}
    burst = {b: max(sum(1 for x in ts if t0 <= x < t0 + 10) for t0 in ts) for b, ts in deauths.items()}
    for b, n in burst.items():
        if n >= 20:
            alerts["deauth"] = {"t": 320, "bssid": b, "ssid": INV[b][0], "kind": "seria deauth: %d ramek w 10 s" % n}
    # klienci wobec niepodpisanej ramki deauth: PMF wymagane/uzgodnione → ramka odrzucona
    clients = ["pmf"] * 14 + ["bez pmf"] * 6
    c = Counter("rozłączony" if x == "bez pmf" else "pozostał" for x in clients)
    # PBKDF2 WPA2-Personal: wektor IEEE 802.11i, H.4.1
    pmk = hashlib.pbkdf2_hmac("sha1", b"password", b"IEEE", 4096, 32).hex()
    assert pmk == "f42c6fc52df0ebef9ebb4b90b38a5f902e83fe1b135a70e23aed762e9710a12e"
    s = time.perf_counter()
    for i in range(200):
        hashlib.pbkdf2_hmac("sha1", b"%08d" % i, b"FIRMA", 4096, 32)
    rate = 200 / (time.perf_counter() - s)
    out = {"frames": len(ev), "beacons": sum(d["type"] == "beacon" for _, d in ev), "deauth": sum(d["type"] == "deauth" for _, d in ev),
           "bssids": len({d["bssid"] for _, d in ev}), "naive": sorted(naive), "alerts": sorted(alerts.values(), key=lambda a: a["t"]),
           "pmf": c, "pmk": pmk, "rate": round(rate, -2), "rsn_hex": rsn((5,), "required").hex(" "), "rsn_bad": rsn((2,), "none").hex(" ")}
    assert len(out["alerts"]) == 4 and len(naive) == 9, out
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
