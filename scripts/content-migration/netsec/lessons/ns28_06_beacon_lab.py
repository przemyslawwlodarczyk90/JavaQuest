"""Lab 28/06: beaconing i eksfiltracja — statystyka odstępów, rozmiarów i kontekstu na przepływach (czysty Python).

Dane są syntetyczne (ziarno 2806): siedem dni historii do zbudowania profilu i jeden dzień oceny. Beacony to tylko wiersze logu.
Ocena okresowości wzorowana na pomyśle narzędzia RITA (skośność Bowleya, MAD, liczba połączeń, stałość rozmiaru), uproszczona na potrzeby labu.
Uruchom: python -I ns28_06_beacon_lab.py [--json]
"""
import json
import random
import statistics
import sys
from collections import defaultdict

sys.stdout.reconfigure(encoding="utf-8")
H, D = 3600, 86400
LAP = [f"lap-{i:02d}" for i in range(1, 41)]
ATAKI = {("lap-04", "198.51.100.21"): "beacon 60 s, małe odchylenia", ("lap-11", "198.51.100.22"): "beacon 5 min, odchylenia 50%", ("srv-java", "198.51.100.23"): "beacon co 2 h",
         ("lap-17", "198.51.100.24"): "beacon z przerwą na uśpienie laptopa", ("lap-29", "198.51.100.25"): "odstępy całkiem losowe"}
WYCIEKI = {("lap-22", "203.0.113.70"): "jednorazowo 900 MB", ("srv-java", "203.0.113.71"): "po 3 MB co pół godziny", ("lap-33", "192.0.2.50"): "600 MB do znanej chmury"}
LEGALNE = {"192.0.2.31": "monitoring", "192.0.2.32": "sprawdzanie aktualizacji", "192.0.2.33": "poczta", "192.0.2.34": "zegar NTP", "192.0.2.35": "licencja programu", "192.0.2.36": "nowa usługa firmowa", "192.0.2.50": "chmura plików", "192.0.2.60": "kopia zapasowa"}


def dzien(nr, ocena=False):
    R, w = random.Random(2806 + nr), []

    def d(t, h, c, wys, odb, cz=1.0):
        if 0 <= t < D:
            w.append({"t": t, "host": h, "cel": c, "wys": int(wys), "odb": int(odb), "czas": cz})

    def seria(h, c, okres, odch, wys, od=0, do=D, rozklad="rowny", przerwa=None):
        t = od + R.uniform(0, okres)
        while t < do:
            if not (przerwa and przerwa[0] <= t < przerwa[1]):
                d(t, h, c, wys(), R.randint(180, 260))
            t += R.expovariate(1 / okres) if rozklad == "wykl" else okres * R.uniform(1 - odch, 1 + odch)
    stale = lambda n: lambda: n + R.randint(-3, 3)
    for h in LAP:
        a, b = 8 * H + R.uniform(0, 1800), 17 * H + R.uniform(0, 1800)
        for _ in range(R.randint(250, 400)):                # przeglądanie: skupiska zależne od człowieka
            s = R.uniform(a, b)
            c = f"192.0.2.{100 + min(int(R.paretovariate(.9)), 120)}"
            for k in range(R.randint(1, 5)):
                d(s + k * R.uniform(.1, 20), h, c, R.lognormvariate(7, .8), R.lognormvariate(10, 1.2))
        seria(h, "192.0.2.31", 60, .02, stale(420), a, b)
        seria(h, "192.0.2.32", 3600, .1, stale(900), a, b)
        seria(h, "192.0.2.33", 300, .1, lambda: R.lognormvariate(6.8, .7), a, b)
        seria(h, "192.0.2.34", 1024, .03, stale(48), 0, D)
        for _ in range(R.randint(0, 3)):                    # zwykła praca z chmurą plików
            d(R.uniform(a, b), h, "192.0.2.50", R.lognormvariate(15.5, 1), 4000, 20)
    seria("lap-08", "192.0.2.35", 600, .02, stale(310), 8 * H, 17 * H)   # legalne, ale tylko jeden host
    d(1 * H, "srv-kopie", "192.0.2.60", R.uniform(2.7e9, 3.3e9), 5000, 900)
    for _ in range(300):
        d(R.uniform(0, D), "srv-java", "192.0.2.40", R.lognormvariate(8, .6), R.lognormvariate(9, .8))
    if ocena:
        seria("lap-04", "198.51.100.21", 60, .05, stale(212), 9 * H, 17 * H)
        seria("lap-11", "198.51.100.22", 300, .5, stale(340), 9 * H, 17 * H)
        seria("srv-java", "198.51.100.23", 7200, .05, stale(500))
        seria("lap-17", "198.51.100.24", 120, .1, stale(260), 8.2 * H, 17 * H, przerwa=(11 * H, 14.5 * H))
        seria("lap-29", "198.51.100.25", 240, 0, stale(300), 9 * H, 17 * H, rozklad="wykl")
        d(2.4 * H, "lap-22", "203.0.113.70", 900e6, 9000, 240)
        for k in range(48):
            d(k * 1800 + R.uniform(0, 200), "srv-java", "203.0.113.71", 3e6 + R.randint(-200000, 200000), 900, 4)
        d(12.5 * H, "lap-33", "192.0.2.50", 600e6, 9000, 200)
        for h in LAP[:30]:                                  # nowa, legalna usługa wdrożona na 30 laptopach
            seria(h, "192.0.2.36", 900, .05, stale(640), 9 * H, 16 * H)
    return sorted(w, key=lambda x: x["t"])


def cechy(z):
    t = [x["t"] for x in z]
    o = [b - a for a, b in zip(t, t[1:])]
    if len(o) < 5:
        return None
    q1, q2, q3 = statistics.quantiles(o, n=4)
    mad = statistics.median(abs(x - q2) for x in o)
    r = [x["wys"] for x in z]
    mr = statistics.median(r)
    return {"n": len(z), "mediana": q2, "mad": mad, "srednia": statistics.mean(o), "odch": statistics.pstdev(o), "skos": abs((q1 + q3 - 2 * q2) / (q3 - q1)) if q3 > q1 else 0.0,
            "rozmiar": mr, "mad_rozm": statistics.median(abs(x - mr) for x in r)}


def wynik(c):
    """0–1: symetria odstępów, mała względna zmienność, stały rozmiar i liczba połączeń wobec oczekiwanej dla doby."""
    sym = 1 - min(c["skos"], 1)
    zm = max(0.0, 1 - c["mad"] / c["mediana"] * 2) if c["mediana"] else 0.0
    roz = max(0.0, 1 - c["mad_rozm"] / max(c["rozmiar"], 1) * 4)
    ile = min(1.0, c["n"] / 12)
    return round((sym + zm + roz + ile) / 4, 3)


def main():
    hist, ocena = [dzien(i) for i in range(7)], dzien(7, True)
    znane, klienci, wysyl = set(), defaultdict(set), defaultdict(list)
    for dz in hist:
        s = defaultdict(int)
        for x in dz:
            znane.add((x["host"], x["cel"]))
            klienci[x["cel"]].add(x["host"])
            s[(x["host"], x["cel"])] += x["wys"]
        for k, v in s.items():
            wysyl[k].append(v)
    pary = defaultdict(list)
    for x in ocena:
        pary[(x["host"], x["cel"])].append(x)
        klienci[x["cel"]].add(x["host"])
    C = {p: c for p, z in pary.items() if (c := cechy(z))}
    S = {p: wynik(c) for p, c in C.items()}
    nowy = lambda p: not any((h, p[1]) in znane for h in klienci[p[1]])
    M = {
        "odchylenie / średnia < 0,1": lambda p: C[p]["odch"] / C[p]["srednia"] < .1,
        "wynik okresowości ≥ 0,8": lambda p: S[p] >= .8,
        "wynik ≥ 0,8 i cel u ≤ 2 hostów": lambda p: S[p] >= .8 and len(klienci[p[1]]) <= 2,
        "wynik ≥ 0,7, ≤ 2 hosty, nowy cel": lambda p: S[p] >= .7 and len(klienci[p[1]]) <= 2 and nowy(p),
    }
    w = {"przeplywow_historia": sum(map(len, hist)), "przeplywow_ocena": len(ocena), "par": len(pary), "metody": {}}
    for n, f in M.items():
        a = {p for p in C if f(p)}
        w["metody"][n] = {"alertow": len(a), "wykryte": len(a & set(ATAKI)), "razem": len(ATAKI), "falszywe": sorted({LEGALNE.get(p[1], p[1]) for p in a - set(ATAKI) - set(WYCIEKI)}), "wykryte_opis": sorted(ATAKI[p] for p in a & set(ATAKI)),
                          "inne": sorted(WYCIEKI[p] for p in a & set(WYCIEKI))}
    wyb = [("lap-08", "192.0.2.31"), ("lap-08", "192.0.2.35"), *ATAKI]
    w["przyklady"] = [{"host": p[0], "opis": ATAKI.get(p) or LEGALNE[p[1]], "n": C[p]["n"], "mediana": round(C[p]["mediana"], 1), "mad": round(C[p]["mad"], 1), "wzgl_odch": round(C[p]["odch"] / C[p]["srednia"], 2), "wynik": S[p], "hostow": len(klienci[p[1]]), "nowy": nowy(p)} for p in wyb]
    # --- eksfiltracja: suma na parę w dobie ---
    suma = {p: sum(x["wys"] for x in z) for p, z in pary.items()}

    def odstaje(p):
        """Nowy cel: liczy się sama wielkość; znany: porównanie z maksimum pary z 7 dni."""
        h = wysyl.get(p)
        return suma[p] > 20e6 and (nowy(p) or not h or suma[p] > 5 * max(h))
    E = {"jedno połączenie > 500 MB": lambda p: max(x["wys"] for x in pary[p]) > 500e6, "suma dobowa > 100 MB": lambda p: suma[p] > 100e6, "suma wobec własnej historii": odstaje}
    w["wycieki"] = {}
    for n, f in E.items():
        a = {p for p in pary if f(p)}
        w["wycieki"][n] = {"alertow": len(a), "wykryte": len(a & set(WYCIEKI)), "razem": len(WYCIEKI), "wykryte_opis": sorted(WYCIEKI[p] for p in a & set(WYCIEKI)), "falszywe": sorted(f"{p[0]}: {LEGALNE.get(p[1], p[1])}" for p in a - set(WYCIEKI))}
    w["wycieki_mb"] = {v: [p[0], round(suma[p] / 1e6, 1), round(max(wysyl.get(p, [0])) / 1e6, 1)] for p, v in WYCIEKI.items()}
    if "--json" in sys.argv:
        print(json.dumps(w, ensure_ascii=False))
        return
    for k, v in w.items():
        if isinstance(v, dict):
            print(k)
            for a, b in v.items():
                print("   ", a, json.dumps(b, ensure_ascii=False))
        elif isinstance(v, list):
            print(k)
            for x in v:
                print("   ", json.dumps(x, ensure_ascii=False))
        else:
            print(k, v)


if __name__ == "__main__":
    main()
