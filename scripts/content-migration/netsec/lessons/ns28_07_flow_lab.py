"""Lab 28/07: detekcja na przepływach — VPC Flow Logs bez treści pakietów (czysty Python + SQLite).

Wpisy są syntetyczne (ziarno 2807), ale mają prawdziwy format AWS: pola wersji 2 oraz vpc-id, tcp-flags, pkt-srcaddr, pkt-dstaddr i flow-direction.
Siedem dni historii i jeden dzień oceny; agregacja 60 s. Ukryte: skan poziomy, skan pionowy, ruch boczny SSH, nocna wysyłka z bazy i koparka.
Uruchom: python -I ns28_07_flow_lab.py [--json]
"""
import ipaddress
import json
import random
import sqlite3
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding="utf-8")
POLA = "version account-id interface-id srcaddr dstaddr srcport dstport protocol packets bytes start end action log-status vpc-id tcp-flags pkt-srcaddr pkt-dstaddr flow-direction".split()
T0 = int(datetime(2026, 12, 8, tzinfo=timezone.utc).timestamp())
H, D = 3600, 86400
HOSTY = {"lb-1": "10.0.1.10", "lb-2": "10.0.1.11", **{f"app-{i}": f"10.0.2.{20 + i}" for i in range(1, 7)}, "db-1": "10.0.3.10", "db-2": "10.0.3.11", "cache": "10.0.3.20", "bastion": "10.0.1.50", "nat": "10.0.1.5", "ci": "10.0.4.30", "skaner": "10.0.4.5"}
KTO = {v: k for k, v in HOSTY.items()}
SYN, FIN, RST, ACK = 2, 1, 4, 16


def eni(ip):
    return "eni-0" + format(int(ipaddress.ip_address(ip)), "016x")


def dzien(nr, ocena=False):
    R, w = random.Random(2807 + nr), []
    b = T0 + nr * D

    def wpis(wl, s, d, sp, dp, pk, by, t, akcja="ACCEPT", fl=SYN | FIN, kier="ingress", ps=None, pd=None, proto=6, dl=None):
        t = int(b + t)
        w.append(f"5 123456789012 {eni(wl)} {s} {d} {sp} {dp} {proto} {pk} {by} {t} {t + (dl or R.randint(5, 59))} {akcja} OK vpc-0lab {fl} {ps or s} {pd or d} {kier}")

    def para(t, c, s, dp, gora, dol, sp=None, **k):
        """Jedno połączenie wewnątrz VPC: wpis po obu stronach i w obu kierunkach."""
        sp = sp or R.randint(32768, 60999)
        for wl, kc, ks in ((c, "egress", "ingress"), (s, "ingress", "egress")):
            wpis(wl, c, s, sp, dp, gora // 900 + 4, gora + 240, t, fl=SYN | FIN, kier=kc, **k)
            wpis(wl, s, c, dp, sp, dol // 900 + 4, dol + 240, t, fl=SYN | ACK | FIN, kier=ks, **k)

    def wyjscie(t, c, zew, dp, gora, dol, dl=None):
        """Wyjście przez NAT: na interfejsie hosta widać prawdziwy cel, na interfejsie NAT adres tłumaczony."""
        sp = R.randint(32768, 60999)
        wpis(c, c, zew, sp, dp, gora // 1200 + 4, gora + 240, t, kier="egress", dl=dl)
        wpis(c, zew, c, dp, sp, dol // 1200 + 4, dol + 240, t, fl=SYN | ACK | FIN, dl=dl)
        wpis(HOSTY["nat"], HOSTY["nat"], zew, sp, dp, gora // 1200 + 4, gora + 240, t, kier="egress", dl=dl)
    A, DB, LB = [HOSTY[f"app-{i}"] for i in range(1, 7)], HOSTY["db-1"], [HOSTY["lb-1"], HOSTY["lb-2"]]
    for _ in range(2500):
        t = min(max(R.gauss(14 * H, 4 * H), 0), D - 60)
        para(t, R.choice(LB), R.choice(A), 8080, R.randint(400, 4000), R.randint(2000, 60000))
    for _ in range(1200):
        para(R.uniform(0, D), R.choice(A), DB, 5432, R.randint(500, 9000), R.randint(800, 90000))
        para(R.uniform(0, D), R.choice(A), HOSTY["cache"], 6379, R.randint(200, 900), R.randint(200, 5000))
    for _ in range(500):
        wyjscie(R.uniform(0, D), R.choice(A), f"192.0.2.{R.randint(1, 6)}", 443, R.randint(900, 12000), R.randint(2000, 40000))
    for k in range(24):
        para(k * H + 60, DB, HOSTY["db-2"], 5432, R.randint(8_000_000, 30_000_000), 4000)
    for _ in range(2):                                      # kopia bazy do magazynu obiektów
        wyjscie(2 * H + R.randint(0, 600), DB, "192.0.2.200", 443, R.randint(1_900_000_000, 2_300_000_000), 9000, 900)
    for _ in range(40):
        para(R.uniform(8 * H, 17 * H), HOSTY["bastion"], R.choice(A), 22, 9000, 22000)
    for h in A + [DB]:                                       # skaner podatności raz dziennie: znany, szeroki skan
        for p in range(1, 201):
            wpis(h, HOSTY["skaner"], h, R.randint(40000, 60000), p, 1, 44, 3 * H + p, akcja="ACCEPT" if p in (22, 443) else "REJECT", fl=SYN)
    for _ in range(4000):                                    # szum Internetu na balanserach
        wpis(R.choice(LB), f"203.0.113.{R.randint(1, 254)}", R.choice(LB), R.randint(1024, 65000), R.choice([22, 23, 80, 3389, 5900, 8080, 6379, 445]), 1, 44, R.uniform(0, D), akcja="REJECT", fl=SYN)
    if ocena:
        z = HOSTY["app-3"]
        for k in range(1, 121):                             # skan poziomy portu 22 w podsieciach
            ip = f"10.0.{2 + k % 3}.{k}"
            wpis(z, z, ip, 41000 + k, 22, 1, 60, 13 * H + k, fl=SYN, kier="egress")
            if ip in KTO:
                wpis(ip, z, ip, 41000 + k, 22, 1, 60, 13 * H + k, fl=SYN, akcja="REJECT")
        for p in range(1, 401):                             # skan pionowy jednego hosta
            wpis(HOSTY["ci"], z, HOSTY["ci"], 42000, p, 1, 60, 13.3 * H + p // 4, fl=SYN, akcja="REJECT" if p != 22 else "ACCEPT")
        para(13.6 * H, z, HOSTY["ci"], 22, 26000, 88000)     # udane wejście na ci
        for k in range(30):                                  # wysyłka z bazy w nocy, po 40 MB
            wyjscie(1 * H + k * 120, DB, "198.51.100.77", 443, 40_000_000 + R.randint(-2_000_000, 2_000_000), 3000)
        for k in range(823, 1440):                           # koparka: jedno długie połączenie, wpis co minutę; sam ACK to w AWS flaga 0
            wpis(HOSTY["ci"], HOSTY["ci"], "198.51.100.90", 51515, 3333, 3, 310, k * 60, kier="egress", fl=SYN if k == 823 else 0, dl=59)
        w.append(f"5 123456789012 {eni(HOSTY['app-5'])} - - - - - - - {b + 15 * H} {b + 15 * H + 60} - SKIPDATA vpc-0lab - - - -")
    return w


def parsuj(linie):
    for x in linie:
        p = dict(zip(POLA, x.split()))
        if p["log-status"] != "OK":
            yield {"status": p["log-status"], "eni": p["interface-id"], "start": int(p["start"])}
            continue
        yield {"status": "OK", "eni": p["interface-id"], "src": p["srcaddr"], "dst": p["dstaddr"], "sp": int(p["srcport"]), "dp": int(p["dstport"]), "pk": int(p["packets"]), "by": int(p["bytes"]),
               "start": int(p["start"]), "end": int(p["end"]), "akcja": p["action"], "fl": int(p["tcp-flags"]), "kier": p["flow-direction"]}


def wewn(ip):
    return ip.startswith("10.0.")


def sql(wpisy):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE flow(eni TEXT, srcaddr TEXT, dstaddr TEXT, srcport INT, dstport INT, packets INT, bytes INT, start INT, action TEXT, tcp_flags INT, flow_direction TEXT)")
    db.executemany("INSERT INTO flow VALUES(?,?,?,?,?,?,?,?,?,?,?)", [(x["eni"], x["src"], x["dst"], x["sp"], x["dp"], x["pk"], x["by"], x["start"], x["akcja"], x["fl"], x["kier"]) for x in wpisy if x["status"] == "OK"])
    return db


def main():
    hist, lin = [list(parsuj(dzien(i))) for i in range(7)], dzien(7, True)
    oc = list(parsuj(lin))
    ok = [x for x in oc if x["status"] == "OK"]
    w = {"wpisow_dzien": len(lin), "wpisow_historia": sum(map(len, hist)), "przyklad": next(x for x in lin if " 198.51.100.77 " in x and " egress" in x), "przyklad_skip": next(x for x in lin if "SKIPDATA" in x), "pola": POLA,
         "pominiete": [KTO[next(ip for ip in KTO if eni(ip) == x["eni"])] for x in oc if x["status"] == "SKIPDATA"]}
    n = lambda ip: KTO.get(ip, ip)
    # naiwne: liczba odrzuceń na źródło i pojedynczy duży wpis
    rej = Counter(x["src"] for x in ok if x["akcja"] == "REJECT")
    w["naiwnie_reject"] = {"zrodel_ponad_10": sum(v > 10 for v in rej.values()), "z_internetu": sum(v > 10 and not wewn(k) for k, v in rej.items()), "wewn": [[n(k), v] for k, v in rej.most_common() if wewn(k)]}
    w["naiwnie_duzy"] = sorted({(n(x["src"]), x["dst"]) for x in ok if x["by"] > 500e6})
    db = sql(oc)
    q = lambda s: [list(r) for r in db.execute(s)]
    SK = "SELECT srcaddr, dstport, COUNT(DISTINCT dstaddr) AS cele FROM flow WHERE srcaddr LIKE '10.0.%' AND dstaddr LIKE '10.0.%' AND tcp_flags = 2 AND packets <= 3 GROUP BY srcaddr, dstport HAVING COUNT(DISTINCT dstaddr) >= 20"
    SP = "SELECT srcaddr, dstaddr, COUNT(DISTINCT dstport) AS porty FROM flow WHERE srcaddr LIKE '10.0.%' AND tcp_flags = 2 AND packets <= 3 GROUP BY srcaddr, dstaddr HAVING COUNT(DISTINCT dstport) >= 50"
    w["skan_poziomy"] = [[n(a), b, c] for a, b, c in q(SK)]
    w["skan_pionowy"] = [[n(a), n(b), c] for a, b, c in q(SP)]
    # ruch boczny: zaakceptowane, dwustronne połączenie administracyjne, którego para nie wystąpiła w historii
    pary = lambda z: {(x["src"], x["dst"], x["dp"]) for x in z if x["status"] == "OK" and x["akcja"] == "ACCEPT" and x["pk"] > 10 and wewn(x["src"]) and wewn(x["dst"]) and x["dp"] in (22, 3389, 445, 5985)}
    stare = set().union(*map(pary, hist))
    w["nowe_pary_admin"] = [[n(a), n(b), p] for a, b, p in sorted(pary(ok) - stare)]
    w["par_admin_historia"] = len(stare)
    # wysyłka na zewnątrz: tylko wpisy egress na interfejsie hosta; NAT liczymy osobno, żeby nie podwoić
    def wys(z):
        s = defaultdict(int)
        for x in z:
            if x["status"] == "OK" and x["kier"] == "egress" and not wewn(x["dst"]) and x["src"] != HOSTY["nat"]:
                s[(x["src"], x["dst"])] += x["by"]
        return s
    S, hw = wys(ok), [wys(z) for z in hist]
    cele = {d for z in hw for _, d in z}
    w["wysylka_top"] = [[n(a), b, round(v / 1e6, 1), b not in cele] for (a, b), v in sorted(S.items(), key=lambda x: -x[1])[:4]]
    w["wysylka_podwojona_mb"] = round(sum(x["by"] for x in ok if x["kier"] == "egress" and x["dst"] == "198.51.100.77") / 1e6, 1)
    w["wysylka_noc"] = {"wpisow": sum(x["dst"] == "198.51.100.77" and x["src"] == HOSTY["db-1"] for x in ok), "maks_wpis_mb": round(max(x["by"] for x in ok if x["dst"] == "198.51.100.77") / 1e6, 1),
                        "od": datetime.fromtimestamp(min(x["start"] for x in ok if x["dst"] == "198.51.100.77"), timezone.utc).strftime("%H:%M"), "do": datetime.fromtimestamp(max(x["end"] for x in ok if x["dst"] == "198.51.100.77"), timezone.utc).strftime("%H:%M")}
    # długie połączenie złożone z wielu wpisów: ta sama czwórka adresów i portów
    f = defaultdict(list)
    for x in ok:
        if x["kier"] == "egress" and not wewn(x["dst"]) and x["src"] != HOSTY["nat"]:
            f[(x["src"], x["dst"], x["sp"], x["dp"])].append(x)
    w["dlugie"] = [[n(a), b, p, len(v), round((max(x["end"] for x in v) - min(x["start"] for x in v)) / H, 1), sum(x["by"] for x in v)] for (a, b, _, p), v in f.items() if len(v) > 60]
    w["flagi"] = {"SYN": SYN, "SYN+ACK": SYN | ACK, "FIN": FIN, "RST": RST, "SYN+FIN": SYN | FIN, "SYN+ACK+FIN": SYN | ACK | FIN}
    db.close()
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
