"""Lab 26/08: UEBA — wykrywanie anomalii wolumenu pobrań na użytkownika z progiem dynamicznym (czysty Python, bez zależności).

Dane (deterministyczne, ziarno 2608): 60 dni (2026-10-01…2026-11-29) pobrań z systemu dokumentów dla 40 użytkowników w 4 grupach
(sprzedaż, księgowość, IT, zarząd), sezonowość: weekendy ~10% ruchu, księgowość ×3 w ostatnich 3 dniach roboczych miesiąca,
różne poziomy indywidualne (rozkład log-normalny). Wstrzyknięte, oznaczone anomalie w ostatnich 14 dniach (okno testowe):
eksfiltracja przed odejściem, wolne „sączenie” (+60%/dzień przez 10 dni), konto przejęte w weekend, nowy kraj i godzina nocna,
oraz zdarzenia normalne, które wyglądają podejrzanie (koniec miesiąca w księgowości, migracja IT — legalna, zgłoszona).
Metody: próg statyczny, z-score globalny, z-score per użytkownik, odporny z-score (mediana/MAD), percentyl 99 per użytkownik,
baseline sezonowy (ten sam typ dnia), grupa rówieśnicza; do tego scoring ryzyka (suma sygnałów z wagami) na encję.
Wynik: alerty, TP/FP/FN, precyzja i czułość dla każdej metody.
Uruchom: python -I ns26_08_ueba_lab.py [--json]
"""
import json
import math
import random
import statistics
import sys
from datetime import date, timedelta

sys.stdout.reconfigure(encoding="utf-8")
R = random.Random(2608)
D0 = date(2026, 10, 1)
DNI = 60
TEST_OD = DNI - 14
GRUPY = {"sprzedaz": 14, "ksiegowosc": 8, "it": 10, "zarzad": 8}
POZIOM = {"sprzedaz": 40, "ksiegowosc": 25, "it": 60, "zarzad": 15}


def dzien(i):
    return D0 + timedelta(days=i)


def koniec_miesiaca(d):
    # ostatnie 3 dni robocze miesiąca
    nast = (d.replace(day=28) + timedelta(days=4)).replace(day=1)
    robocze = [nast - timedelta(days=k) for k in range(1, 8) if (nast - timedelta(days=k)).weekday() < 5][:3]
    return d in robocze


def generuj():
    users = []
    for g, n in GRUPY.items():
        for k in range(n):
            users.append({"user": f"{g[:3]}{k + 1:02d}", "grupa": g, "poziom": POZIOM[g] * math.exp(R.gauss(0, 0.45))})
    dane = {}  # (user, i) -> {"pobrania": n, "kraj": .., "godzina_max": ..}
    for u in users:
        for i in range(DNI):
            d = dzien(i)
            mu = u["poziom"] * (0.1 if d.weekday() >= 5 else 1.0)
            if u["grupa"] == "ksiegowosc" and koniec_miesiaca(d):
                mu *= 3
            n = max(0, int(round(R.gauss(mu, max(1.0, mu * 0.25)))))
            dane[(u["user"], i)] = {"pobrania": n, "kraj": "PL", "godzina_max": R.randint(15, 18) if n else 0}
    prawda = {}  # (user, i) -> opis

    def ustaw(user, i, mnoznik=None, absolut=None, opis="", kraj=None, godzina=None, prawdziwa=True):
        r = dane[(user, i)]
        if mnoznik is not None:
            r["pobrania"] = int(r["pobrania"] * mnoznik)
        if absolut is not None:
            r["pobrania"] = absolut
        if kraj:
            r["kraj"] = kraj
        if godzina is not None:
            r["godzina_max"] = godzina
        if prawdziwa:
            prawda[(user, i)] = opis
    # 1) eksfiltracja przed odejściem: spr03, dwa dni ×12
    for i in (DNI - 6, DNI - 5):
        ustaw("spr03", i, mnoznik=12, opis="eksfiltracja przed odejściem")
    # 2) wolne sączenie: ksi02 przez 10 dni rośnie o 60%/dzień od poziomu bazowego
    baza = statistics.median(dane[("ksi02", i)]["pobrania"] for i in range(TEST_OD) if dzien(i).weekday() < 5)
    for k, i in enumerate(range(TEST_OD + 2, TEST_OD + 12)):
        if dzien(i).weekday() < 5:
            ustaw("ksi02", i, absolut=int(baza * (1.6 ** (k / 2 + 0.5))), opis="wolne sączenie (rosnący wolumen)")
    # 3) konto przejęte w weekend: zar05 (zarząd prawie nie pracuje w weekend) — 90 pobrań w sobotę w nocy z NL
    sob = next(i for i in range(TEST_OD, DNI) if dzien(i).weekday() == 5)
    ustaw("zar05", sob, absolut=90, opis="przejęte konto w weekend (noc, NL)", kraj="NL", godzina=3)
    # 4) nowy kraj, zwykły wolumen (tylko sygnał kontekstowy)
    i4 = TEST_OD + 4
    ustaw("spr10", i4, kraj="BR", godzina=2, opis="logowanie z nowego kraju w nocy, zwykły wolumen")
    # 5) pułapki — NIE są incydentami: koniec miesiąca w księgowości (już w danych), migracja IT (zgłoszona, ×8 przez 1 dzień)
    i5 = TEST_OD + 7
    ustaw("it04", i5, mnoznik=8, opis="migracja IT (zgłoszona zmiana)", prawdziwa=False)
    return users, dane, prawda, {"it04": i5}


def metody(users, dane, zmiany):
    gr = {u["user"]: u["grupa"] for u in users}
    alerty = {m: set() for m in ["statyczny_200", "z_globalny_3", "z_uzytkownik_3", "odporny_mad_3_5", "p99_uzytkownik", "sezonowy_mad_3_5", "grupa_mad_3_5", "ryzyko_ueba"]}
    trening = range(TEST_OD)
    wszystkie = [dane[(u["user"], i)]["pobrania"] for u in users for i in trening]
    gm, gs = statistics.mean(wszystkie), statistics.pstdev(wszystkie)
    ryzyko = {}
    for u in users:
        U = u["user"]
        hist = [dane[(U, i)]["pobrania"] for i in trening]
        m, s = statistics.mean(hist), statistics.pstdev(hist) or 1
        med = statistics.median(hist)
        mad = statistics.median(abs(x - med) for x in hist) or 1
        p99 = sorted(hist)[int(0.99 * (len(hist) - 1))]
        typ = lambda i: "weekend" if dzien(i).weekday() >= 5 else ("koniec" if gr[U] == "ksiegowosc" and koniec_miesiaca(dzien(i)) else "roboczy")
        sez = {}
        for t in ("weekend", "roboczy", "koniec"):
            h = [dane[(U, i)]["pobrania"] for i in trening if typ(i) == t]
            if len(h) >= 3:
                md = statistics.median(h)
                sez[t] = (md, statistics.median(abs(x - md) for x in h) or max(1.0, md * 0.1))
        kraje = {dane[(U, i)]["kraj"] for i in trening}
        for i in range(TEST_OD, DNI):
            x = dane[(U, i)]["pobrania"]
            klucz = (U, i)
            if x > 200:
                alerty["statyczny_200"].add(klucz)
            if (x - gm) / gs > 3:
                alerty["z_globalny_3"].add(klucz)
            if (x - m) / s > 3:
                alerty["z_uzytkownik_3"].add(klucz)
            rz = 0.6745 * (x - med) / mad
            if rz > 3.5:
                alerty["odporny_mad_3_5"].add(klucz)
            if x > p99 * 1.5 and x - p99 > 10:
                alerty["p99_uzytkownik"].add(klucz)
            t = typ(i)
            sz = None
            if t in sez:
                md, mdd = sez[t]
                sz = 0.6745 * (x - md) / mdd
                if sz > 3.5 and x - md > 10:
                    alerty["sezonowy_mad_3_5"].add(klucz)
            # grupa rówieśnicza: ten sam dzień, ta sama grupa
            peers = [dane[(v["user"], i)]["pobrania"] for v in users if v["grupa"] == gr[U] and v["user"] != U]
            pm = statistics.median(peers)
            pmad = statistics.median(abs(p - pm) for p in peers) or 1
            pz = 0.6745 * (x - pm) / pmad
            if pz > 3.5 and x > 2 * pm:
                alerty["grupa_mad_3_5"].add(klucz)
            # scoring ryzyka: sygnały z wagami, decyzja na sumie
            r = 0
            sygnaly = []
            if sz is not None and sz > 3.5 and x - sez[t][0] > 10:
                r += 40; sygnaly.append("wolumen vs własny sezon")
            if pz > 3.5 and x > 2 * pm:
                r += 20; sygnaly.append("wolumen vs grupa")
            if dane[klucz]["kraj"] not in kraje:
                r += 30; sygnaly.append("nowy kraj")
            if dane[klucz]["godzina_max"] and dane[klucz]["godzina_max"] < 6:
                r += 15; sygnaly.append("noc")
            if t == "weekend" and x > 3 * max(1, sez.get("weekend", (1, 1))[0]):
                r += 15; sygnaly.append("aktywność w weekend")
            # trend: 3 kolejne dni robocze rosnące o > 30%
            prev = [dane[(U, j)]["pobrania"] for j in range(i - 6, i + 1) if dzien(j).weekday() < 5][-4:]
            if len(prev) == 4 and all(b > a * 1.3 for a, b in zip(prev, prev[1:])):
                r += 35; sygnaly.append("trend wzrostowy")
            if U in zmiany and zmiany[U] == i:
                r -= 50; sygnaly.append("zgłoszona zmiana (−50)")
            ryzyko[klucz] = (r, sygnaly)
            if r >= 50:
                alerty["ryzyko_ueba"].add(klucz)
    return alerty, ryzyko, {"srednia_globalna": round(gm, 1), "odch_globalne": round(gs, 1)}


def ocena(alerty, prawda):
    res = {}
    for m, A in alerty.items():
        tp = len(A & prawda.keys())
        fp = len(A - prawda.keys())
        fn = len(prawda.keys() - A)
        # wykryte incydenty (a nie dni): incydent wykryty, gdy choć jeden jego dzień jest w alertach
        inc = {}
        for k, opis in prawda.items():
            inc.setdefault(opis, set()).add(k)
        wykryte = sorted(o for o, ks in inc.items() if ks & A)
        res[m] = {"alerty": len(A), "TP": tp, "FP": fp, "FN": fn, "precyzja": round(tp / len(A), 2) if A else 0.0,
                  "czulosc": round(tp / len(prawda), 2), "incydenty_wykryte": wykryte, "incydentow": len(inc),
                  "fp_przyklady": sorted(f"{u} {dzien(i).isoformat()}" for u, i in A - prawda.keys())[:6]}
    return res


def main():
    users, dane, prawda, zmiany = generuj()
    alerty, ryzyko, glob = metody(users, dane, zmiany)
    out = {"uzytkownikow": len(users), "dni": DNI, "okno_testowe": [dzien(TEST_OD).isoformat(), dzien(DNI - 1).isoformat()],
           "zdarzen_dni": len(dane), "pobran_razem": sum(r["pobrania"] for r in dane.values()), "globalnie": glob,
           "anomalie_dni": len(prawda), "anomalie": sorted({f"{u}: {o}" for (u, i), o in prawda.items()}),
           "ocena": ocena(alerty, prawda)}
    top = sorted(((k, v) for k, v in ryzyko.items()), key=lambda kv: -kv[1][0])[:10]
    out["ryzyko_top"] = [[k[0], dzien(k[1]).isoformat(), v[0], v[1], dane[k]["pobrania"], k in prawda] for k, v in top]
    enc = {}
    for (u, i), (r, sg) in ryzyko.items():
        enc[u] = enc.get(u, 0) + max(0, r)
    prawdziwi = {u for (u, i) in prawda}
    out["ryzyko_encji_top"] = [[u, r, u in prawdziwi] for u, r in sorted(enc.items(), key=lambda kv: -kv[1])[:8]]
    out["przyklady"] = {
        "spr03_historia": [dane[("spr03", i)]["pobrania"] for i in range(DNI - 14, DNI)],
        "ksi02_historia": [dane[("ksi02", i)]["pobrania"] for i in range(TEST_OD - 4, DNI)],
        "ksi_koniec_miesiaca": [[u["user"], dzien(i).isoformat(), dane[(u["user"], i)]["pobrania"]] for u in users if u["grupa"] == "ksiegowosc"
                                for i in range(TEST_OD, DNI) if koniec_miesiaca(dzien(i))][:4],
        "it04_migracja": dane[("it04", zmiany["it04"])]["pobrania"]}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
