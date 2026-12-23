"""Lab 20/01: krajobraz zagrożeń sieciowych — macierz zagrożenie → warstwa → zabezpieczenie → źródło wykrycia.

Czysty Python, deterministyczny (seed). Generuje godzinę telemetrii sieci 10.20.0.0/24 w trzech źródłach:
 - przepływy (jak NetFlow/IPFIX/Zeek conn): src, dst, sport, dport, proto, flagi TCP, bajty, pakiety, czas;
 - zdarzenia ARP widziane przez przełącznik (IP → MAC, port);
 - zapytania DNS z resolvera (klient, nazwa, typ).
Tło: 30 stacji, serwery (WWW, pliki, baza), resolver, brama — ruch HTTPS, DNS, SMB, baza. Wplecione zagrożenia (tylko
jako rekordy telemetrii): rozpoznanie (skan portów), podszywanie ARP z przechwyceniem ruchu (MITM), odmowa usługi
(SYN flood), wyprowadzanie danych przez DNS (tunel), ruch C2 (beaconing), podsłuch (niewidoczny w przepływach).
Detektory działają na każdym źródle; wynik: trafienia na ataku i fałszywe alarmy na tle.
Uruchom: python -I ns20_01_landscape_lab.py [--json]
"""
import json
import math
import random
import statistics
import sys
from collections import Counter, defaultdict

random.seed(52001)
T0 = 1_796_500_000  # początek godziny (epoch)
GW, DNS, WEB, FILE, DB = "10.20.0.1", "10.20.0.53", "10.20.0.80", "10.20.0.90", "10.20.0.95"
WS = ["10.20.0.%d" % i for i in range(100, 130)]
MAC = {ip: "02:00:00:00:%02x:%02x" % (int(ip.split(".")[2]), int(ip.split(".")[3])) for ip in WS + [GW, DNS, WEB, FILE, DB]}
ATK, ATK_MAC = "10.20.0.66", "02:00:00:00:66:66"
EXT = ["151.101.%d.%d" % (random.randint(0, 255), random.randint(1, 254)) for _ in range(40)]
C2 = "198.51.100.77"
flows, arp, dnsq = [], [], []


def flow(t, s, d, dp, proto="tcp", flags="SAF", by=None, pk=None, sp=None, via=None):
    flows.append({"t": t, "src": s, "dst": d, "sport": sp or random.randint(32768, 60999), "dport": dp, "proto": proto,
                  "flags": flags, "bytes": by or random.randint(800, 90000), "pkts": pk or random.randint(6, 80),
                  "src_mac": via or MAC.get(s, "02:ff:ff:ff:ff:ff")})


# ---------------- tło ----------------
for ip in WS + [GW, DNS, WEB, FILE, DB]:
    for k in range(4):   # okresowe ARP (odświeżanie tablic)
        arp.append({"t": T0 + k * 900 + random.randint(0, 60), "ip": ip, "mac": MAC[ip], "port": "Gi1/0/%d" % (int(ip.split(".")[3]) % 48 + 1)})
DOMAINS = ["github.com", "maven.org", "google.com", "microsoft.com", "slack.com", "atlassian.net", "office.com", "aws.amazon.com", "docker.io"]
for _ in range(9000):
    t = T0 + random.randint(0, 3599)
    w = random.choice(WS)
    r = random.random()
    if r < 0.45:
        flow(t, w, random.choice(EXT), 443)
    elif r < 0.65:
        q = random.choice(["www.", "api.", "cdn.", ""]) + random.choice(DOMAINS)
        dnsq.append({"t": t, "client": w, "qname": q, "qtype": random.choice(["A", "A", "AAAA", "HTTPS"])})
        flow(t, w, DNS, 53, "udp", "", random.randint(60, 300), 2)
    elif r < 0.80:
        flow(t, w, FILE, 445)
    elif r < 0.92:
        flow(t, w, WEB, 443)
    else:
        flow(t, WEB, DB, 5432)
# legalne usługi okresowe (NTP, aktualizacje, monitoring) — test dla detektora beaconingu
for k in range(60):
    flow(T0 + k * 60 + random.randint(0, 1), "10.20.0.80", "10.20.0.1", 123, "udp", "", 90, 2)   # NTP co minutę (wewn.)
for w in WS[:5]:
    for k in range(12):
        flow(T0 + k * 300 + random.randint(-40, 40), w, "20.190.160.10", 443, by=random.randint(2000, 9000))  # aktualizacje

# ---------------- zagrożenia ----------------
TRUTH = defaultdict(set)
# 1) rozpoznanie: skan portów SYN serwera z 10.20.0.66 (2 minuty)
for i, p in enumerate(random.sample(range(1, 10000), 1200)):
    flow(T0 + 600 + i // 10, ATK, WEB, p, "tcp", "S" if p not in (22, 80, 443) else "SA", 60, 1)
TRUTH["rozpoznanie"].add(ATK)
# 2) podszywanie ARP + MITM: 10.20.0.66 ogłasza się jako brama dla ofiary 10.20.0.105
for k in range(20):
    arp.append({"t": T0 + 1500 + k * 10, "ip": GW, "mac": ATK_MAC, "port": "Gi1/0/17"})
for k in range(60):   # ruch ofiary do internetu idzie teraz przez MAC atakującego
    flow(T0 + 1505 + k * 3, "10.20.0.105", random.choice(EXT), 443, via=MAC["10.20.0.105"])
    flows[-1]["l2_dst_mac"] = ATK_MAC
TRUTH["podszywanie_arp"].add(ATK_MAC)
TRUTH["mitm"].add("10.20.0.105")
# 3) odmowa usługi: SYN flood na WEB:443 z losowych (podrobionych) adresów, 90 s
for i in range(30000):
    flow(T0 + 2400 + i // 333, "%d.%d.%d.%d" % (random.randint(1, 223), random.randint(0, 255), random.randint(0, 255), random.randint(1, 254)),
         WEB, 443, "tcp", "S", 60, 1)
TRUTH["dos"].add(WEB)
# 4) wyprowadzanie przez DNS: długie, losowe etykiety pod jedną domeną
import base64
for k in range(400):
    chunk = base64.b32encode(random.randbytes(35)).decode().rstrip("=").lower()
    dnsq.append({"t": T0 + 3000 + k * 2, "client": "10.20.0.118", "qname": chunk + ".x7.exfil-cdn.net", "qtype": "TXT"})
    flow(T0 + 3000 + k * 2, "10.20.0.118", DNS, 53, "udp", "", 180, 2)
TRUTH["dns_exfil"].add("10.20.0.118")
# 5) C2 beaconing: co 60 s ± 2 s, małe porcje, rzadki cel
for k in range(55):
    flow(T0 + 120 + k * 60 + random.randint(-2, 2), "10.20.0.122", C2, 443, by=random.randint(420, 520), pk=6)
TRUTH["c2"].add("10.20.0.122")
# 6) podsłuch: pasywny — brak rekordów w przepływach (wykrywany na hoście/przełączniku, nie w NetFlow)


# ---------------- detektory ----------------
def det_scan(fl):
    per = defaultdict(set)
    for f in fl:
        if f["proto"] == "tcp" and f["flags"] in ("S",):
            per[(f["src"], f["t"] // 60)].add((f["dst"], f["dport"]))
    return {s for (s, _), v in per.items() if len({p for _, p in v}) >= 100}


def det_arp(ev):
    owner, hits = {}, set()
    for e in sorted(ev, key=lambda x: x["t"]):
        if e["ip"] in owner and owner[e["ip"]] != e["mac"]:
            hits.add(e["mac"])
        owner.setdefault(e["ip"], e["mac"])
    return hits


def det_mitm(fl):
    gw_mac = MAC[GW]
    return {f["src"] for f in fl if f.get("l2_dst_mac") and f["l2_dst_mac"] != gw_mac and not f["dst"].startswith("10.20.")}


def det_synflood(fl):
    per = defaultdict(lambda: [0, 0])
    for f in fl:
        if f["proto"] == "tcp":
            k = (f["dst"], f["dport"], f["t"] // 10)
            per[k][0] += 1
            per[k][1] += f["flags"] == "S"
    return {d for (d, _, _), (n, s) in per.items() if n >= 1000 and s / n > 0.9}


def entropy(s):
    c = Counter(s)
    return -sum(v / len(s) * math.log2(v / len(s)) for v in c.values())


def det_dns(qs):
    per = defaultdict(list)
    for q in qs:
        parts = q["qname"].split(".")
        per[(q["client"], ".".join(parts[-2:]))].append(parts[0])
    hits = set()
    for (cl, dom), labels in per.items():
        if len(labels) >= 50 and statistics.mean(len(l) for l in labels) > 40 and statistics.mean(entropy(l) for l in labels) > 3.5:
            hits.add(cl)
    return hits


def det_beacon(fl):
    per = defaultdict(list)
    for f in fl:
        if not f["dst"].startswith("10.20.") and f["dport"] == 443:
            per[(f["src"], f["dst"])].append(f["t"])
    pop = Counter(f["dst"] for f in fl if not f["dst"].startswith("10.20."))
    hits = set()
    for (s, d), ts in per.items():
        if len(ts) >= 20 and pop[d] <= len(ts):          # cel rzadki: tylko ta stacja
            iv = [b - a for a, b in zip(sorted(ts), sorted(ts)[1:])]
            if statistics.pstdev(iv) / statistics.mean(iv) < 0.1:
                hits.add(s)
    return hits


DETS = [
    ("rozpoznanie", "skan portów", "L3/L4", "zapora z domyślnym deny, minimalna ekspozycja, IPS", "NetFlow/zapora/IDS", det_scan(flows), TRUTH["rozpoznanie"]),
    ("podszywanie_arp", "ARP spoofing", "L2", "Dynamic ARP Inspection + DHCP snooping, 802.1X", "przełącznik (DAI, tablica ARP)", det_arp(arp), TRUTH["podszywanie_arp"]),
    ("mitm", "man-in-the-middle", "L2–L7", "TLS z walidacją, HSTS, mTLS + ochrona L2", "przełącznik, NSM, błędy TLS na klientach", det_mitm(flows), TRUTH["mitm"]),
    ("dos", "SYN flood", "L4", "SYN cookies, limity conntrack, scrubbing/CDN", "NetFlow, liczniki serwera/LB", det_synflood(flows), TRUTH["dos"]),
    ("dns_exfil", "wyprowadzanie przez DNS", "L7", "resolver z RPZ, blokada bezpośredniego DNS, DoH tylko firmowy", "logi resolvera", det_dns(dnsq), TRUTH["dns_exfil"]),
    ("c2", "beaconing C2", "L7", "egress filtering, proxy z inspekcją, reputacja", "NetFlow/proxy/Zeek", det_beacon(flows), TRUTH["c2"]),
]
matrix = []
for key, name, layer, control, source, hits, truth in DETS:
    matrix.append({"id": key, "zagrozenie": name, "warstwa": layer, "zabezpieczenie": control, "zrodlo": source,
                   "wykryte": sorted(hits & truth), "falszywe": sorted(hits - truth), "przeoczone": sorted(truth - hits)})
matrix.append({"id": "podsluch", "zagrozenie": "podsłuch (sniffing)", "warstwa": "L1/L2", "zabezpieczenie": "szyfrowanie (TLS, MACsec, WPA3), kontrola portów SPAN",
               "zrodlo": "host (tryb promiscuous), konfiguracja przełącznika — niewidoczny w przepływach", "wykryte": [], "falszywe": [], "przeoczone": ["pasywny"]})

out = {"flows": len(flows), "arp_events": len(arp), "dns_queries": len(dnsq), "matrix": matrix,
       "volume": {"syn_flood_flows": 30000, "scan_flows": 1200, "dns_exfil_queries": 400, "beacons": 55,
                  "dns_example": next(q["qname"] for q in dnsq if q["client"] == "10.20.0.118" and q["qname"].endswith("exfil-cdn.net"))},
       "normal_beacon_like": ["NTP 10.20.0.80→10.20.0.1 co 60 s (wewnętrzny — poza regułą)", "aktualizacje 5 stacji co ~300 s (popularny cel — poza regułą)"]}
# warianty naiwne (bez kontekstu) — skąd biorą się fałszywe alarmy
def naive_beacon(fl):
    per = defaultdict(list)
    for f in fl:
        if f["dport"] in (443, 123):
            per[(f["src"], f["dst"])].append(f["t"])
    hits = set()
    for (s_, d), ts in per.items():
        if len(ts) >= 10:
            iv = [b - a for a, b in zip(sorted(ts), sorted(ts)[1:])]
            if statistics.mean(iv) > 0 and statistics.pstdev(iv) / statistics.mean(iv) < 0.3:
                hits.add(s_)
    return hits


def naive_scan(fl, thr=10):
    per = defaultdict(set)
    for f in fl:
        if f["proto"] == "tcp":
            per[(f["src"], f["t"] // 60)].add(f["dport"])
    return {s_ for (s_, _), v in per.items() if len(v) >= thr}


nb, ns_ = naive_beacon(flows), naive_scan(flows)
out["naive"] = {"beacon_hits": sorted(nb), "beacon_fp": sorted(nb - TRUTH["c2"]),
                "scan_hits": sorted(ns_), "scan_fp": sorted(ns_ - TRUTH["rozpoznanie"])}
# kontrole
for row in matrix[:-1]:
    assert row["wykryte"] and not row["falszywe"] and not row["przeoczone"], row


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("przepływy %d, ARP %d, DNS %d" % (out["flows"], out["arp_events"], out["dns_queries"]))
    for r in matrix:
        print("%-24s %-6s wykryte=%s FP=%s | %s | %s" % (r["zagrozenie"], r["warstwa"], r["wykryte"], r["falszywe"], r["zabezpieczenie"], r["zrodlo"]))
    print("naiwne:", out["naive"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
