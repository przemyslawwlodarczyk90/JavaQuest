"""Lab 26/10: metryki SOC z danych zgłoszeń (czysty Python + sqlite3 z biblioteki standardowej).

Dane są syntetyczne (ziarno 2610), ułożone jak eksport zgłoszeń z systemu typu TheHive: wrzesień–listopad 2026.
W danych są celowo ukryte pułapki: automatyczne zamykanie od listopada, sprawy nadal otwarte, cofnięcie zegara
25.10.2026 oraz mała liczba incydentów. Każdą metrykę liczy Python, a SQL w SQLite ją potwierdza.
Wynik: metryki miesięczne, porównanie średniej z medianą, skutki pułapek, precyzja reguł, pokrycie technik, raport i dashboard HTML.
Uruchom: python -I ns26_10_metrics_lab.py [--json] [--html plik.html]
"""
import json
import math
import random
import sqlite3
import statistics
import sys
from datetime import datetime, timedelta, timezone
from html import escape

sys.stdout.reconfigure(encoding="utf-8")
R = random.Random(2610)
UTC = timezone.utc
MIES = {"2026-09": 30, "2026-10": 31, "2026-11": 30}
STAN = datetime(2026, 12, 1, tzinfo=UTC)
# reguła: technika ATT&CK, zgłoszeń miesięcznie, odsetek incydentów, odsetek legalnych działań, automatyczne zamykanie od listopada
REGULY = {
    "Niemożliwa podróż": ("T1078", 210, 0.010, 0.35, True),
    "PowerShell zakodowany": ("T1059.001", 150, 0.013, 0.60, True),
    "Skan portów": ("T1046", 90, 0.0, 0.70, True),
    "Phishing zgłoszony": ("T1566", 60, 0.05, 0.20, False),
    "Password spraying": ("T1110.003", 30, 0.07, 0.05, False),
    "Powłoka z procesu java": ("T1190", 6, 0.17, 0.30, False),
}
# techniki wybrane przez zespół z modelu zagrożeń; stan: test = reguła i udany test w kwartale, regula = reguła bez testu
PRIORYTETOWE = {"T1078": "test", "T1059.001": "test", "T1046": "regula", "T1566": "test", "T1110.003": "regula", "T1190": "test",
                "T1567": "brak", "T1486": "brak", "T1098": "brak", "T1552.001": "regula", "T1021.001": "brak", "T1195.002": "brak"}


def logn(mediana, sigma):
    return mediana * math.exp(R.gauss(0, sigma))


def generuj():
    z, n = [], 0
    for mies, dni in MIES.items():
        pocz = datetime.fromisoformat(mies + "-01T00:00:00+00:00")
        for regula, (tech, ile, p_inc, p_leg, auto) in REGULY.items():
            incydentow = round(ile * p_inc)
            for k in range(ile):
                n += 1
                utw = pocz + timedelta(minutes=R.uniform(0, dni * 1440 - 1))
                werdykt = "incydent" if k < incydentow else ("legalne" if R.random() < p_leg else "fałszywy")
                automat = auto and mies == "2026-11" and werdykt != "incydent" and R.random() < 0.8
                if automat:
                    podj = utw + timedelta(seconds=R.uniform(2, 20))
                    zamk = podj + timedelta(seconds=R.uniform(5, 40))
                    pocz_ataku = None
                else:
                    # po automatyzacji ludziom zostają trudniejsze sprawy, a obsługa incydentów w danych listopada jest wolniejsza
                    wolniej = 1.35 if mies == "2026-11" else 1.0
                    inc = werdykt == "incydent"
                    podj = utw + timedelta(minutes=logn(14 if inc else 26, 0.8) * wolniej)
                    zamk = podj + timedelta(minutes=logn(300 if inc else 18, 1.0 if inc else 0.6) * wolniej)
                    pocz_ataku = utw - timedelta(minutes=logn(240, 1.3)) if inc else None
                z.append({"id": n, "mies": mies, "regula": regula, "technika": tech, "werdykt": werdykt, "automat": int(automat),
                          "poczatek": pocz_ataku, "utworzone": utw, "podjete": podj, "zamkniete": zamk, "wznowione": 0})
    # dwa incydenty z końca listopada nadal trwają (zamknięcie nieznane)
    ost = sorted((x for x in z if x["werdykt"] == "incydent" and x["mies"] == "2026-11"), key=lambda x: x["utworzone"])[:2]
    for x, start in zip(ost, (3, 9)):
        x["utworzone"] = datetime(2026, 11, start, 10, tzinfo=UTC)
        x["poczatek"] = x["utworzone"] - timedelta(hours=30)
        x["podjete"] = x["utworzone"] + timedelta(minutes=25)
        x["zamkniete"] = None
    # wznowienia: ręcznie zamknięte sprawy częściej w listopadzie (pośpiech)
    for x in z:
        if not x["automat"] and x["werdykt"] != "incydent" and R.random() < (0.06 if x["mies"] == "2026-11" else 0.02):
            x["wznowione"] = 1
    return z


def minuty(a, b):
    return (b - a).total_seconds() / 60


def pctl(v, p):
    """Percentyl metodą najbliższej rangi — tak samo liczy SQL poniżej."""
    s = sorted(v)
    return s[max(0, math.ceil(p * len(s)) - 1)]


def opis(v):
    return {"n": len(v), "srednia": round(statistics.mean(v), 1), "mediana": round(pctl(v, 0.5), 1), "p95": round(pctl(v, 0.95), 1)}


def metryki(z):
    w = {}
    for m in MIES:
        a = [x for x in z if x["mies"] == m]
        rec = [x for x in a if not x["automat"]]
        inc = [x for x in a if x["werdykt"] == "incydent"]
        zi = [x for x in inc if x["zamkniete"]]
        w[m] = {"zgloszen": len(a), "recznych": len(rec), "incydentow": len(inc), "otwartych": sum(x["zamkniete"] is None for x in a),
                "mtta_wszystkie": opis([minuty(x["utworzone"], x["podjete"]) for x in a]),
                "mtta_reczne": opis([minuty(x["utworzone"], x["podjete"]) for x in rec]),
                "mtta_incydenty": opis([minuty(x["utworzone"], x["podjete"]) for x in inc]),
                "mttd": opis([minuty(x["poczatek"], x["utworzone"]) for x in inc]),
                "mttr_wszystkie": opis([minuty(x["utworzone"], x["zamkniete"]) for x in a if x["zamkniete"]]),
                "mttr_incydenty": opis([minuty(x["utworzone"], x["zamkniete"]) for x in zi]),
                # dolne oszacowanie: otwarte sprawy liczone do chwili raportu
                "mttr_z_otwartymi": opis([minuty(x["utworzone"], x["zamkniete"] or STAN) for x in inc]),
                "wznowione_proc": round(100 * sum(x["wznowione"] for x in rec) / len(rec), 1)}
    return w


SQL = """
WITH c AS (
  SELECT mies, (julianday(podjete) - julianday(utworzone)) * 1440.0 AS mtta
  FROM zgloszenia WHERE automat = 0
), r AS (
  SELECT mies, mtta, ROW_NUMBER() OVER (PARTITION BY mies ORDER BY mtta) AS rn, COUNT(*) OVER (PARTITION BY mies) AS n FROM c
)
SELECT mies, n, AVG(mtta) AS srednia,
       MAX(CASE WHEN rn = (n + 1) / 2 THEN mtta END) AS mediana,
       MAX(CASE WHEN rn = (95 * n + 99) / 100 THEN mtta END) AS p95
FROM r GROUP BY mies, n ORDER BY mies
"""


def sprawdz_sql(z, w):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE zgloszenia(id INTEGER, mies TEXT, regula TEXT, werdykt TEXT, automat INTEGER, utworzone TEXT, podjete TEXT, zamkniete TEXT)")

    def f(d):
        return d.strftime("%Y-%m-%d %H:%M:%S.") + f"{d.microsecond // 1000:03d}" if d else None
    db.executemany("INSERT INTO zgloszenia VALUES(?,?,?,?,?,?,?,?)",
                   [(x["id"], x["mies"], x["regula"], x["werdykt"], x["automat"], f(x["utworzone"]), f(x["podjete"]), f(x["zamkniete"])) for x in z])
    wiersze = db.execute(SQL).fetchall()
    zgodne = 0
    for mies, n, sr, med, p95 in wiersze:
        p = w[mies]["mtta_reczne"]
        zgodne += p["n"] == n
        zgodne += sum(abs(a - b) < 0.11 for a, b in ((p["srednia"], sr), (p["mediana"], med), (p["p95"], p95)))
    prec = db.execute("SELECT regula, COUNT(*), SUM(werdykt = 'incydent') FROM zgloszenia GROUP BY regula ORDER BY 2 DESC").fetchall()
    db.close()
    return {"zgodne": zgodne, "porownan": 4 * len(wiersze), "precyzja_sql": {r: [n, t] for r, n, t in prec}}


def przedzial(v, ile=5000):
    """95% przedział bootstrap dla mediany."""
    B = random.Random(1)
    s = sorted(statistics.median(B.choices(v, k=len(v))) for _ in range(ile))
    return [round(s[int(0.025 * ile)]), round(s[int(0.975 * ile)])]


def zmiana_czasu():
    """25.10.2026 o 01:00 UTC zegary w Polsce cofają się z 03:00 na 02:00 (UTC+2 → UTC+1)."""
    utw, podj = datetime(2026, 10, 25, 0, 50, tzinfo=UTC), datetime(2026, 10, 25, 1, 5, tzinfo=UTC)
    lok = [(utw + timedelta(hours=2)).replace(tzinfo=None), (podj + timedelta(hours=1)).replace(tzinfo=None)]
    return {"lokalnie": [x.strftime("%H:%M") for x in lok], "bledne_min": minuty(lok[0], lok[1]), "prawdziwe_min": minuty(utw, podj)}


def html(w, prec, pok):
    def slupki(tytul, klucz, jedn):
        mx = max(v[klucz]["mediana"] for v in w.values())
        s = f"<section><h2>{escape(tytul)}</h2>"
        for m, v in w.items():
            s += f"<p>{m} <meter min='0' max='{mx}' value='{v[klucz]['mediana']}'></meter> {v[klucz]['mediana']} {jedn} (n={v[klucz]['n']}, p95 {v[klucz]['p95']})</p>"
        return s + "</section>"
    wiersze = "".join(f"<tr><td>{escape(r)}</td><td>{p['n']}</td><td>{p['incydentow']}</td><td>{p['precyzja_proc']}%</td></tr>" for r, p in prec.items())
    return ("<!DOCTYPE html><html lang='pl'><meta charset='utf-8'><title>Metryki SOC</title><style>body{font:16px system-ui;max-width:900px;margin:2rem auto}"
            "meter{width:260px}td,th{padding:4px 12px;text-align:left}</style><h1>Metryki SOC — dane syntetyczne z labu</h1>"
            + slupki("Mediana czasu do podjęcia incydentu", "mtta_incydenty", "min") + slupki("Mediana czasu zamknięcia incydentu", "mttr_incydenty", "min")
            + f"<section><h2>Precyzja reguł</h2><table><tr><th>Reguła</th><th>Zgłoszeń</th><th>Incydentów</th><th>Precyzja</th></tr>{wiersze}</table></section>"
            + f"<section><h2>Pokrycie technik priorytetowych</h2><p>Przetestowane: {pok['test']} z {pok['razem']}, reguła bez testu: {pok['regula']}, brak: {pok['brak']}</p></section></html>")


def main():
    z = generuj()
    w = metryki(z)
    prec = {}
    for r in REGULY:
        a = [x for x in z if x["regula"] == r]
        t = sum(x["werdykt"] == "incydent" for x in a)
        prec[r] = {"n": len(a), "incydentow": t, "legalnych": sum(x["werdykt"] == "legalne" for x in a), "precyzja_proc": round(100 * t / len(a), 1)}
    sql = sprawdz_sql(z, w)
    sql["precyzja_zgodna"] = all(sql["precyzja_sql"][r] == [p["n"], p["incydentow"]] for r, p in prec.items())
    czasy = {m: [minuty(x["utworzone"], x["zamkniete"]) for x in z if x["mies"] == m and x["werdykt"] == "incydent" and x["zamkniete"]] for m in MIES}
    pok = {k: sum(v == k for v in PRIORYTETOWE.values()) for k in ("test", "regula", "brak")}
    pok["razem"] = len(PRIORYTETOWE)
    wynik = {"miesiace": w, "precyzja": prec, "sql": sql, "ufnosc_mttr": {m: przedzial(v) for m, v in czasy.items()},
             "zmiana_czasu": zmiana_czasu(), "pokrycie": pok, "zgloszen": len(z), "zapytanie": SQL.strip()}
    if "--html" in sys.argv:
        with open(sys.argv[sys.argv.index("--html") + 1], "w", encoding="utf-8") as f:
            f.write(html(w, prec, pok))
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for m, v in w.items():
        print(m, json.dumps(v, ensure_ascii=False))
    for k in ("precyzja", "sql", "ufnosc_mttr", "zmiana_czasu", "pokrycie", "zgloszen"):
        print(k, json.dumps(wynik[k], ensure_ascii=False))


if __name__ == "__main__":
    main()
