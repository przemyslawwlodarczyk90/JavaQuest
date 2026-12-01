"""Lab 13/06: technologie WAN i SD-WAN — model kosztu, opóźnienia i dostępności dla firmy z 5 oddziałami.

1. Fizyka opóźnień: światłowód ~5 µs/km, satelita GEO (35 786 km) i LEO (550 km) — minimalne RTT.
2. Przepustowość TCP na łączu ze stratami (wzór Mathisa: MSS / RTT × 1,22 / √p).
3. Dostępność łączy równoległych: niezależne 1 − Π(1 − a), z wspólną ostatnią milą (awaria wspólna).
4. Trzy warianty WAN dla 5 oddziałów: koszt miesięczny, dostępność, przestój w roku, koszt za Mb/s.
5. Symulacja SD-WAN: pomiary sond co 10 s (opóźnienie, jitter, straty) na dwóch łączach, „brownout” łącza
   internetowego; polityka wyboru ścieżki dla głosu (SLA wg ITU-T G.114 / praktyki VoIP) kontra statyczny routing.
Ceny są orientacyjne (PLN/mies.) — liczy się metoda porównania.
Uruchom: python -I ns13_06_wan_lab.py [--json]
"""
import json
import math
import random
import sys

C = 299_792.458                      # km/s


def fiber_rtt_ms(km, factor=1.5):    # trasa kabla dłuższa od linii prostej
    return 2 * km * factor / (C / 1.468) * 1000


def sat_rtt_ms(alt_km):              # klient → satelita → stacja naziemna i z powrotem (4 przeloty), satelita w zenicie
    return 4 * alt_km / C * 1000


def mathis_mbps(rtt_ms, loss, mss=1448):
    return mss * 8 / (rtt_ms / 1000) * 1.22 / math.sqrt(loss) / 1e6


LINKS = {  # nazwa: koszt PLN/mies., Mb/s, RTT do centrali [ms], dostępność (SLA/obserwowana), opis
    "MPLS 100": dict(cost=2400, mbps=100, rtt=12, avail=0.9995, kind="prywatne, SLA operatora"),
    "DIA 500 (światłowód)": dict(cost=1500, mbps=500, rtt=14, avail=0.999, kind="internet dedykowany z SLA"),
    "Światłowód biznes 1000": dict(cost=350, mbps=1000, rtt=16, avail=0.995, kind="internet bez gwarancji"),
    "5G/LTE": dict(cost=150, mbps=150, rtt=45, avail=0.99, kind="komórkowe, zmienne"),
    "LEO (satelita)": dict(cost=500, mbps=200, rtt=45, avail=0.99, kind="satelitarne niskoorbitalne"),
}


def par(*a, common=None):
    """Dostępność łączy równoległych; common = dostępność wspólnego elementu (np. ta sama kanalizacja kablowa)."""
    p = 1 - math.prod(1 - x for x in a)
    return p * common if common else p


def downtime_h(a):
    return (1 - a) * 8760


DUCT = 0.9998        # wspólna kanalizacja / wejście kablowe do budynku (przecięcie koparką bierze wszystkie kable)
EDGE = 0.9999        # pojedynczy router brzegowy oddziału (sprzęt + zasilanie)
WIRED = {"MPLS 100", "DIA 500 (światłowód)", "Światłowód biznes 1000"}

VARIANTS = {
    "A: MPLS": dict(links=["MPLS 100"], diverse=False),
    "B1: MPLS + światłowód, ta sama trasa kabli": dict(links=["MPLS 100", "Światłowód biznes 1000"], diverse=False),
    "B2: MPLS + światłowód, różne trasy (dywersyfikacja)": dict(links=["MPLS 100", "Światłowód biznes 1000"], diverse=True),
    "C: DIA + światłowód (wspólna trasa) + 5G, bez MPLS": dict(links=["DIA 500 (światłowód)", "Światłowód biznes 1000", "5G/LTE"], diverse=False),
    "D: jak C + para routerów brzegowych (HA)": dict(links=["DIA 500 (światłowód)", "Światłowód biznes 1000", "5G/LTE"], diverse=False, ha=True),
}


def avail(links, diverse, ha=False):
    """Łącza przewodowe na wspólnej trasie dzielą awarię kanalizacji; łącza bezprzewodowe i trasy rozdzielone są niezależne."""
    wired = [LINKS[l]["avail"] for l in links if l in WIRED]
    other = [LINKS[l]["avail"] for l in links if l not in WIRED]
    if diverse or len(wired) < 2:
        groups = wired
    else:
        groups = [DUCT * par(*[a / DUCT for a in wired])]
    return par(*(groups + other)) * (par(EDGE, EDGE) if ha else EDGE)


def variants(branches=5):
    out = {}
    for name, v in VARIANTS.items():
        a = avail(v["links"], v["diverse"], v.get("ha", False))
        cost = sum(LINKS[l]["cost"] for l in v["links"]) + (120 if len(v["links"]) > 1 else 0) + (180 if v.get("ha") else 0)   # licencja SD-WAN, drugi router
        mbps = sum(LINKS[l]["mbps"] for l in v["links"])
        out[name] = dict(links=v["links"], diverse=v["diverse"], avail=round(a, 7), downtime_h=round(downtime_h(a), 2), downtime_min=round(downtime_h(a) * 60, 1),
                         cost_branch=cost, cost_total=cost * branches, mbps=mbps, pln_per_mbps=round(cost / mbps, 2))
    return out


# --- SD-WAN: pomiary co 10 s przez 30 min; brownout internetu od 10. do 20. minuty
SLA_VOICE = dict(latency=150, jitter=30, loss=1.0)   # jednokierunkowo ms / ms / %


def simulate():
    rnd = random.Random(1306)
    ticks = 180
    series = []
    for t in range(ticks):
        brown = 60 <= t < 120
        mpls = dict(latency=12 + rnd.uniform(0, 2), jitter=rnd.uniform(0.5, 2), loss=rnd.choice([0, 0, 0, 0.1]))
        inet = dict(latency=(95 if brown else 16) + rnd.uniform(0, 40 if brown else 4),
                    jitter=rnd.uniform(25, 60) if brown else rnd.uniform(1, 4),
                    loss=rnd.uniform(1.5, 4) if brown else rnd.choice([0, 0, 0.1, 0.2]))
        series.append(dict(t=t, mpls=mpls, inet=inet))
    ok = lambda m: m["latency"] < SLA_VOICE["latency"] and m["jitter"] < SLA_VOICE["jitter"] and m["loss"] < SLA_VOICE["loss"]
    static_bad = sum(1 for s in series if not ok(s["inet"]))           # głos zawsze przez internet (tańszy)
    path, switches, sdwan_bad, hold = "inet", 0, 0, 0
    for s in series:                                                  # SD-WAN: przejdź, gdy 3 kolejne pomiary łamią SLA; wróć po 6 dobrych
        if path == "inet":
            hold = hold + 1 if not ok(s["inet"]) else 0
            if hold >= 3:
                path, hold, switches = "mpls", 0, switches + 1
        else:
            hold = hold + 1 if ok(s["inet"]) else 0
            if hold >= 6:
                path, hold, switches = "inet", 0, switches + 1
        if not ok(s[path]):
            sdwan_bad += 1
    brown_ticks = sum(1 for s in series if 60 <= s["t"] < 120)
    peak = max(series, key=lambda s: s["inet"]["jitter"])["inet"]
    return dict(ticks=ticks, interval_s=10, brown_ticks=brown_ticks, static_bad=static_bad, sdwan_bad=sdwan_bad, switches=switches,
                static_bad_min=round(static_bad * 10 / 60, 1), sdwan_bad_min=round(sdwan_bad * 10 / 60, 1),
                sample_brown={k: round(v, 1) for k, v in series[75]["inet"].items()}, sample_ok={k: round(v, 1) for k, v in series[10]["inet"].items()},
                peak_jitter=round(peak["jitter"], 1))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    phys = dict(fiber_300km=round(fiber_rtt_ms(300), 1), fiber_1500km=round(fiber_rtt_ms(1500), 1), fiber_7000km=round(fiber_rtt_ms(7000), 1),
                geo=round(sat_rtt_ms(35786)), leo=round(sat_rtt_ms(550), 1))
    tcp = dict(fiber=round(mathis_mbps(16, 0.0001)), lte=round(mathis_mbps(45, 0.005), 1), geo=round(mathis_mbps(600, 0.001), 1),
               lte_clean=round(mathis_mbps(45, 0.0001)))
    av = dict(single_mpls=LINKS["MPLS 100"]["avail"], two_indep=round(par(0.995, 0.99), 6), two_common=round(par(0.995, 0.99, common=0.999), 6))
    out = dict(links=LINKS, phys=phys, tcp=tcp, avail=av, variants=variants(), duct=DUCT, edge=EDGE, sdwan=simulate(), sla=SLA_VOICE)
    assert 470 < phys["geo"] < 480 and phys["leo"] < 10
    assert out["sdwan"]["sdwan_bad"] < out["sdwan"]["static_bad"] / 5 and out["sdwan"]["switches"] == 2
    assert av["two_common"] < av["two_indep"]
    V = out["variants"]
    assert V["B2: MPLS + światłowód, różne trasy (dywersyfikacja)"]["downtime_min"] < V["B1: MPLS + światłowód, ta sama trasa kabli"]["downtime_min"] < V["A: MPLS"]["downtime_min"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k in ("phys", "tcp", "avail", "sdwan"):
        print(k, json.dumps(out[k], ensure_ascii=False))
    for k, v in out["variants"].items():
        print(k, json.dumps(v, ensure_ascii=False))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
