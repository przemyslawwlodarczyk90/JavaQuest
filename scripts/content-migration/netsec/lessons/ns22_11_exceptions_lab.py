"""Lab 22/11: rejestr wyjątków od SLA naprawy i miesięczny raport podatności.

Dane: syntetyczny rejestr zgłoszeń z III kwartału 2026 (ten sam generator i ziarno co w 22/10) oraz rejestr 12 wyjątków
z typowymi błędami. Walidator sprawdza wyjątki regułami polityki, a generator raportu liczy migawki na koniec lipca,
sierpnia i września: otwarte wg priorytetu, po terminie, odsetek w SLA, wiek zaległości, wyjątki i pokrycie skanami.
Uruchom: python -I ns22_11_exceptions_lab.py [--json]   (czysty Python, bez sieci)
"""
import datetime as dt
import json
import random
import statistics
import sys

SLA = {"P1": 3, "P2": 7, "P3": 30, "P4": 90}
MAX_EXC = {"P1": 30, "P2": 90, "P3": 180, "P4": 365}  # maksymalny czas wyjątku wg polityki
APPROVER = {"P1": "CISO", "P2": "CISO", "P3": "kierownik", "P4": "kierownik"}
LEVEL = {"kierownik": 1, "CISO": 2, "zarząd": 3}
REPORT = dt.date(2026, 10, 1)
D = dt.date.fromisoformat


def tickets():
    rnd = random.Random(2210)
    start = dt.date(2026, 7, 1)
    weights = [("P1", 8), ("P2", 27), ("P3", 85), ("P4", 60)]
    shape = {"P1": (0.9, 0.7), "P2": (0.8, 0.8), "P3": (0.7, 0.9), "P4": (0.6, 0.9)}
    pool = [p for p, n in weights for _ in range(n)]
    rnd.shuffle(pool)
    out = []
    for i, p in enumerate(pool):
        opened = start + dt.timedelta(days=rnd.randrange(0, 92))
        med, sig = shape[p]
        days = max(0.2, rnd.lognormvariate(0, sig) * med * SLA[p])
        closed = opened + dt.timedelta(days=round(days))
        exc = p in ("P2", "P3") and rnd.random() < 0.05
        out.append({"id": f"VULN-{1001 + i}", "p": p, "otwarte": opened, "dni": days,
                    "zamkniete": None if exc else closed, "wyjatek": exc})
    return out


# rejestr wyjątków: id, zgłoszenie, zasób, prio, powód, właściciel, zatwierdzający (rola), utworzony, wygasa, kontrole, przegląd, status
EXC = [
    ("EXC-01", None, "brama-vpn", "P2", "producent wyda poprawkę w 10.2026", "J. Nowak", "CISO", "2026-08-20", "2026-10-31", ["dostęp tylko z listy IP partnerów", "reguła IPS"], "2026-09-24", "aktywny"),
    ("EXC-02", None, "raporty-legacy", "P3", "aplikacja dostawcy, aktualizacja log4j w wersji 7.2", "A. Wiśniewska", "kierownik", "2026-07-15", "2026-12-31", ["usunięta klasa JndiLookup", "blokada egress"], "2026-09-10", "aktywny"),
    ("EXC-03", None, "sterownik-linii-2", "P3", "system OT, przestój tylko w przeglądzie rocznym", "M. Zieliński", "kierownik", "2026-07-02", "2027-06-30", ["segmentacja OT", "monitoring NSM"], "2026-09-30", "aktywny"),
    ("EXC-04", None, "sklep-www", "P1", "biblioteka płatności, nowa wersja wymaga certyfikacji", "K. Lewandowski", "kierownik", "2026-09-05", "2026-12-05", ["reguła WAF"], "2026-09-05", "aktywny"),
    ("EXC-05", None, "intranet", "P3", "brak zasobów zespołu", "P. Kamiński", "kierownik", "2026-03-01", "2026-09-01", [], "2026-03-01", "aktywny"),
    ("EXC-06", None, "drukarki-biuro", "P4", "firmware bez poprawki", "dział IT", "kierownik", "2026-01-10", "2027-01-10", ["VLAN drukarek bez dostępu do internetu"], "2026-07-01", "aktywny"),
    ("EXC-07", None, "ci-jenkins", "P2", "migracja do nowego CI w Q4", "T. Wójcik", "T. Wójcik", "2026-08-01", "2026-12-31", ["dostęp tylko przez VPN"], "2026-08-01", "aktywny"),
    ("EXC-08", None, "hurtownia-danych", "P2", "okno serwisowe dopiero w listopadzie", "E. Kowalczyk", "CISO", "2026-09-12", None, ["monitoring zapytań"], "2026-09-12", "aktywny"),
    ("EXC-09", None, "api-mobilne", "P3", "fałszywy pozytyw — biblioteka nieużywana (VEX)", "zespół mobile", "kierownik", "2026-08-03", "2027-02-03", ["VEX not_affected z uzasadnieniem"], "2026-09-20", "aktywny"),
    ("EXC-10", None, "stacje-graficzne", "P4", "oprogramowanie z licencją na starą wersję", "dział grafiki", "kierownik", "2026-05-01", "2027-05-01", ["brak uprawnień administratora", "EDR"], "2026-08-15", "aktywny"),
    ("EXC-11", None, "kolejka-zamowien", "P2", "poprawka zrywa zgodność z klientem B2B", "R. Szymański", "zarząd", "2026-09-28", "2026-11-15", ["filtr wiadomości na brokerze", "blokada portu z internetu"], "2026-09-28", "aktywny"),
    ("EXC-12", None, "serwer-plikow", "P3", "wymiana serwera w 2027", "dział IT", "kierownik", "2026-06-01", "2026-11-30", ["SMB tylko z sieci biurowej"], "2026-06-05", "aktywny"),
]


def validate(exc, tk):
    """Reguły polityki wyjątków; zwraca listę naruszeń."""
    open_exc_tickets = [t for t in tk if t["wyjatek"]]
    rows = []
    for i, (eid, _, asset, p, why, owner, appr, created, exp, ctl, review, st) in enumerate(exc):
        v = []
        c = D(created)
        if not exp:
            v.append("brak daty wygaśnięcia")
        else:
            e = D(exp)
            if (e - c).days > MAX_EXC[p]:
                v.append(f"czas {(e - c).days} dni > limit {MAX_EXC[p]} dla {p}")
            if e < REPORT and st == "aktywny":
                v.append(f"wygasł {exp}, nadal aktywny")
        if appr not in LEVEL:
            v.append("zatwierdził właściciel, nie rola z polityki" if appr == owner else "zatwierdzający spoza polityki")
        elif LEVEL[appr] < LEVEL[APPROVER[p]]:
            v.append(f"zatwierdził {appr}, wymagany {APPROVER[p]}")
        if not ctl:
            v.append("brak kontroli kompensujących")
        elif p in ("P1", "P2") and len(ctl) < 2:
            v.append(f"{p}: wymagane co najmniej 2 kontrole kompensujące")
        if (REPORT - D(review)).days > 90:
            v.append(f"ostatni przegląd {review} (> 90 dni)")
        if "brak zasobów" in why:
            v.append("powód nie uzasadnia ryzyka (brak zasobów)")
        if "VEX" in why:
            v.append("to nie wyjątek: VEX zamyka zgłoszenie jako nie dotyczy")
        rows.append({"id": eid, "zasob": asset, "p": p, "powod": why, "wlasciciel": owner, "zatwierdzil": appr,
                     "utworzony": created, "wygasa": exp or "", "kontrole": ctl, "przeglad": review,
                     "dni_do_wygasniecia": (D(exp) - REPORT).days if exp else None, "naruszenia": v})
    return rows, len(open_exc_tickets)


def snapshot(tk, day):
    """Stan na koniec dnia `day` (zgłoszenia otwarte przed tą datą)."""
    seen = [t for t in tk if t["otwarte"] < day]
    res = {}
    for p in SLA:
        t = [x for x in seen if x["p"] == p]
        closed = [x for x in t if x["zamkniete"] and x["zamkniete"] <= day]
        open_ = [x for x in t if not (x["zamkniete"] and x["zamkniete"] <= day)]
        overdue = [x for x in open_ if (day - x["otwarte"]).days > SLA[p] and not x["wyjatek"]]
        in_sla = sum(1 for x in closed if x["dni"] <= SLA[p])
        due = len(closed) + len(overdue)
        res[p] = {"nowe_w_miesiacu": sum(1 for x in t if (day - x["otwarte"]).days <= 31),
                  "otwarte": len(open_), "po_terminie": len(overdue),
                  "w_sla_narastajaco_proc": round(100 * in_sla / due, 1) if due else None,
                  "wiek_max": max(((day - x["otwarte"]).days for x in open_), default=0)}
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    tk = tickets()
    exc, exc_tk = validate(EXC, tk)
    months = {"2026-07": snapshot(tk, D("2026-08-01")), "2026-08": snapshot(tk, D("2026-09-01")), "2026-09": snapshot(tk, REPORT)}
    # pokrycie skanami: zasoby w CMDB vs zeskanowane w miesiącu (dane syntetyczne)
    coverage = {"2026-07": (412, 351), "2026-08": (418, 377), "2026-09": (431, 409)}
    bad = [e for e in exc if e["naruszenia"]]
    out = {
        "raport": REPORT.isoformat(), "zgloszen": len(tk), "zgloszen_z_wyjatkiem": exc_tk,
        "polityka": {"max_dni": MAX_EXC, "zatwierdza": APPROVER, "sla": SLA},
        "wyjatki": exc, "wyjatki_z_naruszeniami": len(bad), "wyjatki_poprawne": [e["id"] for e in exc if not e["naruszenia"]],
        "naruszenia_razem": sum(len(e["naruszenia"]) for e in exc),
        "wygasaja_30_dni": [e["id"] for e in exc if e["dni_do_wygasniecia"] is not None and 0 <= e["dni_do_wygasniecia"] <= 30],
        "miesiace": months,
        "pokrycie": {m: {"zasoby": a, "zeskanowane": s, "proc": round(100 * s / a, 1)} for m, (a, s) in coverage.items()},
        "otwarte_razem": {m: sum(v["otwarte"] for v in s.values()) for m, s in months.items()},
        "po_terminie_razem": {m: sum(v["po_terminie"] for v in s.values()) for m, s in months.items()},
    }
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
