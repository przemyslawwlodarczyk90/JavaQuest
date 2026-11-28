"""Lab 15/09: bezpieczeństwo fizyczne — analiza dziennika kontroli dostępu (kart) Atlas.

Dane syntetyczne z jednego dnia w dwóch lokalizacjach (Warszawa, Kraków):
  - przejścia kartą przez drzwi stref (recepcja, biuro, serwerownia),
  - licznik osób z czujnika przy drzwiach serwerowni (wykrywanie wejścia „na doczepkę”),
  - lista uprawnień do stref i lista kart zablokowanych (osoby odchodzące).
Reguły: wejście bez uprawnienia, karta zablokowana, anti-passback (dwa wejścia bez wyjścia),
wejście do serwerowni poza godzinami 7–19 bez zgłoszenia, niemożliwa podróż między miastami
(< 150 min), tailgating (czujnik policzył więcej osób niż odbić kart).
Uruchom: python -I ns15_09_physical_lab.py [--json]
"""
import json
import sys
from datetime import datetime

ACCESS = {"anna": {"recepcja", "biuro", "serwerownia"}, "jan": {"recepcja", "biuro"}, "ola": {"recepcja", "biuro"},
          "piotr": {"recepcja", "biuro", "serwerownia"}, "serwis-klima": {"recepcja", "serwerownia"}, "marek": {"recepcja", "biuro"}}
REVOKED = {"marek"}
TICKETS = {("piotr", "2026-11-26")}  # zgłoszona praca nocna w serwerowni
EVENTS = [  # czas, osoba, miasto, strefa, kierunek
    ("2026-11-26T07:55", "anna", "Warszawa", "biuro", "in"),
    ("2026-11-26T08:10", "jan", "Warszawa", "biuro", "in"),
    ("2026-11-26T08:12", "jan", "Warszawa", "serwerownia", "in"),
    ("2026-11-26T09:00", "ola", "Warszawa", "biuro", "in"),
    ("2026-11-26T09:40", "ola", "Warszawa", "biuro", "in"),
    ("2026-11-26T10:05", "marek", "Warszawa", "biuro", "in"),
    ("2026-11-26T11:00", "anna", "Warszawa", "serwerownia", "in"),
    ("2026-11-26T11:30", "anna", "Warszawa", "serwerownia", "out"),
    ("2026-11-26T12:00", "anna", "Kraków", "biuro", "in"),
    ("2026-11-26T14:20", "serwis-klima", "Warszawa", "serwerownia", "in"),
    ("2026-11-26T15:10", "serwis-klima", "Warszawa", "serwerownia", "out"),
    ("2026-11-26T22:40", "piotr", "Warszawa", "serwerownia", "in"),
    ("2026-11-26T23:55", "anna", "Kraków", "serwerownia", "in"),
]
SENSOR = {"2026-11-26T11:00": 1, "2026-11-26T14:20": 3, "2026-11-26T22:40": 1, "2026-11-26T08:12": 1}
TRAVEL_MIN = 150  # najkrótszy realny czas Warszawa–Kraków


def t(s):
    return datetime.fromisoformat(s)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    alerts = []
    inside = {}
    last_city = {}
    for ts, who, city, zone, d in EVENTS:
        if who in REVOKED:
            alerts.append((ts, who, "karta zablokowanej osoby (odejście z firmy)"))
        if zone not in ACCESS.get(who, set()):
            alerts.append((ts, who, f"brak uprawnienia do strefy {zone}"))
        key = (who, city, zone)
        if d == "in":
            if inside.get(key):
                alerts.append((ts, who, f"anti-passback: drugie wejście do {zone} bez wyjścia"))
            inside[key] = True
        else:
            inside[key] = False
        hour = t(ts).hour
        if zone == "serwerownia" and d == "in" and not (7 <= hour < 19) and (who, ts[:10]) not in TICKETS:
            alerts.append((ts, who, "serwerownia poza godzinami bez zgłoszenia"))
        if who in last_city and last_city[who][0] != city:
            gap = (t(ts) - t(last_city[who][1])).total_seconds() / 60
            if gap < TRAVEL_MIN:
                alerts.append((ts, who, f"niemożliwa podróż {last_city[who][0]} → {city} w {int(gap)} min"))
        last_city[who] = (city, ts)
        if ts in SENSOR and zone == "serwerownia" and d == "in" and SENSOR[ts] > 1:
            alerts.append((ts, who, f"tailgating: czujnik {SENSOR[ts]} osoby, odbicie 1"))
    kinds = {}
    for a in alerts:
        k = a[2].split(":")[0].split(" ")[0]
        kinds[k] = kinds.get(k, 0) + 1
    expected = [
        ("2026-11-26T08:12", "jan", "brak uprawnienia do strefy serwerownia"),
        ("2026-11-26T09:40", "ola", "anti-passback: drugie wejście do biuro bez wyjścia"),
        ("2026-11-26T10:05", "marek", "karta zablokowanej osoby (odejście z firmy)"),
        ("2026-11-26T12:00", "anna", "niemożliwa podróż Warszawa → Kraków w 30 min"),
        ("2026-11-26T14:20", "serwis-klima", "tailgating: czujnik 3 osoby, odbicie 1"),
        ("2026-11-26T23:55", "anna", "serwerownia poza godzinami bez zgłoszenia"),
    ]
    assert alerts == expected, alerts
    out = dict(alerts=[list(a) for a in alerts], events=[list(e) for e in EVENTS], n_events=len(EVENTS),
               access={k: sorted(v) for k, v in ACCESS.items()})
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for a in alerts:
        print(" | ".join(a))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
