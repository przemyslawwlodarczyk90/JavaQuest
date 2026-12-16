"""Lab 28/05: tunelowanie DNS, DGA i fast flux w logach DNS — metryki na domenę i na host (czysty Python + SQLite).

Dwa syntetyczne dni (ziarno 2805): pierwszy do doboru progów, drugi do oceny z nowymi przypadkami. Legalne, podobne do ataku:
usługa reputacji plików (długie skróty w nazwach), listy blokowe poczty, CDN z losowymi nazwami, sondy przeglądarki, literówki, DKIM.
Uruchom: python -I ns28_05_dns_lab.py [--json]
"""
import hashlib
import json
import math
import random
import sqlite3
import statistics
import sys
from collections import Counter, defaultdict

sys.stdout.reconfigure(encoding="utf-8")
ALF = "abcdefghijklmnopqrstuvwxyz234567"
SLOWA = "zielony kubek rower chmura lampa okno morze papier kawa stolik wiatr kamien sklep poranek drzewo most".split()


def entropia(s):
    n = len(s)
    return -sum(c / n * math.log2(c / n) for c in Counter(s).values()) if n else 0.0


def domena(q):
    """Uproszczenie labu: dwie ostatnie etykiety. Naprawdę użyj Public Suffix List (np. co.uk)."""
    return ".".join(q.split(".")[-2:])


def podnazwa(q):
    return q[: -len(domena(q)) - 1]


def dzien(nr):
    R, w = random.Random(2805 + nr), []

    def los(n, a=ALF):
        return "".join(R.choice(a) for _ in range(n))

    def d(t, h, q, typ="A", rc="NOERROR", odp=(), ttl=300, et=None):
        w.append({"t": t, "host": h, "q": q, "typ": typ, "rcode": rc, "odp": list(odp), "ttl": ttl, "etykieta": et})

    def T():
        return R.uniform(8 * 3600, 18 * 3600)
    lap = [f"lap-{i:02d}" for i in range(1, 41)]
    for h in lap:
        for _ in range(R.randint(150, 260)):
            n = min(int(R.paretovariate(1.1)), 150)
            d(T(), h, R.choice(["www", "api", "static", "img"]) + f".serwis{n:03d}.example", odp=[f"192.0.2.{n}"])
        for _ in range(R.randint(10, 25)):                  # CDN: losowa, ale krótka i powtarzalna nazwa
            d(T(), h, f"{hashlib.md5(str(R.randint(1, 60)).encode()).hexdigest()[:14]}.cdn-szybki.example", odp=[f"192.0.2.{R.randint(200, 206)}"], ttl=60)
        for _ in range(R.randint(2, 6)):                    # literówki
            d(T(), h, f"www.serwsi{R.randint(1, 60):02d}.example", rc="NXDOMAIN")
        t = T()
        for _ in range(3):                                  # sonda przeglądarki: trzy losowe nazwy bez kropki
            d(t, h, los(R.randint(7, 15), "abcdefghijklmnopqrstuvwxyz"), rc="NXDOMAIN")
        for _ in range(R.randint(8, 18)):                   # reputacja plików: skrót w nazwie, odpowiedź A
            d(T(), h, f"{los(32)}.{los(20)}.reputacja-av.example", odp=["127.0.0.2"])
    for _ in range(900):                                    # listy blokowe: odwrócony adres
        d(R.uniform(0, 86400), "poczta", ".".join(str(R.randint(1, 250)) for _ in range(4)) + ".lista-dnsbl.example", rc=R.choices(["NXDOMAIN", "NOERROR"], [9, 1])[0])
    for k in range(60):
        d(R.uniform(0, 86400), "poczta", f"selektor{R.randint(1, 5)}._domainkey.partner{k % 20}.example", "TXT", odp=["v=DKIM1; p=" + los(200)])
    # --- ataki ---
    for k in range(1400):                                   # szybki tunel: 10 minut, TXT
        d(11 * 3600 + k * .45, "lap-07", f"{los(50)}.{los(50)}.{k:04x}.t-kanal.example", "TXT", odp=[los(180)], ttl=0, et="tunel szybki")
    for k in range(120):                                    # wolny tunel: rekord A, krótsze nazwy, cały dzień
        d(k * 700 + R.uniform(0, 60), "srv-java", f"{los(28)}.{k:02x}.metryki-app.example", odp=[f"198.51.100.{R.randint(1, 250)}"], ttl=0, et="tunel wolny")
    for k in range(240):                                    # DGA: losowe nazwy, prawie wszystkie NXDOMAIN, jedna odpowiada
        ok = k == 211
        d(13 * 3600 + k * 2, "lap-19", f"{los(R.randint(12, 18), 'abcdefghijklmnopqrstuvwxyz')}.example", rc="NOERROR" if ok else "NXDOMAIN", odp=["203.0.113.90"] if ok else [], et="DGA")
    if nr == 2:
        for k in range(160):                                # DGA słownikowe: nazwy wyglądają zwyczajnie
            ok = k == 140
            d(15 * 3600 + k * 3, "lap-31", "".join(R.sample(SLOWA, 2)) + str(R.randint(1, 99)) + ".example", rc="NOERROR" if ok else "NXDOMAIN", odp=["203.0.113.91"] if ok else [], et="DGA słownikowe")
        for k in range(300):                                # zepsuta konfiguracja aplikacji pyta o jedną nieistniejącą nazwę
            d(R.uniform(0, 86400), "srv-ci", "artefakty-stare.firma.example", rc="NXDOMAIN")
        for k in range(130):                                # nowa legalna telemetria jednego programu na jednym hoście
            d(R.uniform(0, 86400), "lap-05", f"{los(26)}.telemetria-ide.example", odp=["192.0.2.240"], ttl=0)
    # fast flux i CDN: oba zwracają wiele adresów
    for k in range(48):
        d(k * 1800, "lap-25", "promocja-bank.example", odp=[f"{R.choice(['198.51.100', '203.0.113', '192.0.2'])}.{R.randint(1, 250)}" for _ in range(5)], ttl=60, et="fast flux")
        d(k * 1800 + 5, R.choice(lap), "wideo.cdn-szybki.example", odp=[f"192.0.2.{x}" for x in R.sample(range(200, 207), 4)], ttl=60)
    return sorted(w, key=lambda x: x["t"])


def cechy(zd):
    g = defaultdict(list)
    for z in zd:
        if "." in z["q"]:
            g[domena(z["q"])].append(z)
    o = {}
    for dom, v in g.items():
        pod = [podnazwa(z["q"]) for z in v]
        u = {p for p in pod if p}
        o[dom] = {"zapytan": len(v), "unikalnych": len(u), "dl": round(statistics.mean(len(p) for p in u), 1) if u else 0,
                  "entropia": round(statistics.mean(entropia(p.replace(".", "")) for p in u), 2) if u else 0,
                  "txt": round(100 * sum(z["typ"] == "TXT" for z in v) / len(v)), "hostow": len({z["host"] for z in v}),
                  "kB": round(sum(len(p.replace(".", "")) for p in pod) * 5 / 8 / 1000, 1), "adresow": len({a for z in v for a in z["odp"]}),
                  "sieci": len({a.rsplit(".", 1)[0] for z in v for a in z["odp"] if z["typ"] == "A"}), "etykieta": next((z["etykieta"] for z in v if z["etykieta"]), None)}
    return o


def hosty(zd):
    g = defaultdict(list)
    for z in zd:
        g[z["host"]].append(z)
    o = {}
    for h, v in g.items():
        nx = [z for z in v if z["rcode"] == "NXDOMAIN"]
        o[h] = {"zapytan": len(v), "nx": len(nx), "nx_domen": len({domena(z["q"]) for z in nx if "." in z["q"]}), "nx_proc": round(100 * len(nx) / len(v)),
                "etykieta": next((z["etykieta"] for z in v if z["etykieta"] and "DGA" in z["etykieta"]), None)}
    return o


TUNEL = {
    "entropia jednej nazwy > 3,5": lambda zd, c: {domena(z["q"]) for z in zd if "." in z["q"] and entropia(podnazwa(z["q"]).replace(".", "")) > 3.5},
    "nazwa dłuższa niż 50 znaków": lambda zd, c: {domena(z["q"]) for z in zd if len(z["q"]) > 50},
    "zachowanie domeny": lambda zd, c: {d for d, x in c.items() if x["unikalnych"] >= 50 and x["dl"] >= 20 and x["entropia"] >= 3.3 and x["hostow"] <= 3},
}
DGA = {
    "ponad 100 NXDOMAIN na host": lambda h: {k for k, x in h.items() if x["nx"] > 100},
    "ponad 100 różnych domen": lambda h: {k for k, x in h.items() if x["nx_domen"] > 100},
}


def main():
    w = {}
    for nr in (1, 2):
        zd = dzien(nr)
        c, h = cechy(zd), hosty(zd)
        tun = {d for d, x in c.items() if x["etykieta"] and "tunel" in x["etykieta"]}
        dga = {k for k, x in h.items() if x["etykieta"]}

        def oc(wyn, cel):
            return {"alertow": len(wyn), "wykryte": len(wyn & cel), "razem": len(cel), "falszywe": sorted(wyn - cel)}
        o = {"zapytan": len(zd), "hostow": len(h), "domen": len(c), "tunel": {n: oc(f(zd, c), tun) for n, f in TUNEL.items()}, "dga": {n: oc(f(h), dga) for n, f in DGA.items()}}
        wyb = ["t-kanal.example", "metryki-app.example", "reputacja-av.example", "cdn-szybki.example", "lista-dnsbl.example"] + (["telemetria-ide.example"] if nr == 2 else [])
        o["domeny"] = {k: c[k] for k in wyb}
        o["hosty"] = {k: h[k] for k in ("lap-19", "poczta", "lap-02") + (("lap-31", "srv-ci") if nr == 2 else ())}
        wid = [a for z in zd if z["q"] == "wideo.cdn-szybki.example" for a in z["odp"]]
        o["flux"] = {"promocja-bank.example": {k: c["promocja-bank.example"][k] for k in ("adresow", "sieci")}, "wideo.cdn-szybki.example": {"adresow": len(set(wid)), "sieci": len({a.rsplit(".", 1)[0] for a in wid})}}
        # pierwsza udana odpowiedź w serii DGA: domena warta sprawdzenia
        o["dga_kontakt"] = [[z["host"], z["q"], z["odp"][0]] for z in zd if z["etykieta"] and "DGA" in z["etykieta"] and z["odp"]]
        o["dga_entropia"] = {e: round(statistics.mean(entropia(z["q"].split(".")[0]) for z in zd if z["etykieta"] == e), 2) for e in ("DGA", "DGA słownikowe") if any(z["etykieta"] == e for z in zd)}
        # to samo pytanie w SQL
        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE dns(host TEXT, domena TEXT, pod TEXT, rcode TEXT)")
        db.executemany("INSERT INTO dns VALUES(?,?,?,?)", [(z["host"], domena(z["q"]), podnazwa(z["q"]), z["rcode"]) for z in zd if "." in z["q"]])
        o["sql_tunel"] = [list(r) for r in db.execute("SELECT domena, COUNT(DISTINCT pod) AS unikalne, ROUND(AVG(LENGTH(pod))) AS dlugosc, COUNT(DISTINCT host) AS hosty FROM dns WHERE pod <> '' GROUP BY domena HAVING COUNT(DISTINCT pod) >= 50 AND AVG(LENGTH(pod)) >= 20 AND COUNT(DISTINCT host) <= 3 ORDER BY unikalne DESC")]
        o["sql_dga"] = [list(r) for r in db.execute("SELECT host, COUNT(DISTINCT domena) AS domeny FROM dns WHERE rcode = 'NXDOMAIN' GROUP BY host HAVING COUNT(DISTINCT domena) > 100 ORDER BY host")]
        db.close()
        w[str(nr)] = o
    w["przyklady"] = {q: abs(round(entropia(q), 2)) for q in ("www", "serwis", "zielonykubek", "d41d8cd98f00b2", "mfzwizltoq2gk3ten5xgs3lqmvzg")}
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for nr in ("1", "2"):
        print("=== dzień", nr)
        for k, v in w[nr].items():
            if isinstance(v, dict):
                print(k)
                for a, b in v.items():
                    print("   ", a, json.dumps(b, ensure_ascii=False)[:420])
            else:
                print(k, v)
    print(w["przyklady"])


if __name__ == "__main__":
    main()
