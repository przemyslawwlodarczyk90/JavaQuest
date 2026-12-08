"""Lab 21/11: model floty 200 telefonów, silnik zgodności i symulacja zgubionego telefonu (czysty Python, dane syntetyczne).

Flota ma stałe ziarno losowości. Silnik decyduje o dostępie do trzech zasobów na podstawie stanu urządzenia. Druga część
liczy, jak długo dane i sesja są narażone po zgubieniu telefonu przy różnych ustawieniach, także gdy telefon jest offline.
Uruchom: python -I ns21_11_mobile_lab.py [--json]
"""
import json
import random
import sys
from collections import Counter

RES = ["komunikator", "poczta i pliki", "panel administracyjny"]


def fleet():
    r, out = random.Random(21), []
    for i in range(200):
        own = "firmowy" if i < 80 else "prywatny"
        corp = own == "firmowy"
        out.append({"id": i, "own": own, "lock": r.random() < (0.99 if corp else 0.93), "enc": r.random() < (1 if corp else 0.97),
                    "patch": int(r.expovariate(1 / (35 if corp else 70))), "root": r.random() < (0.0 if corp else 0.03),
                    "sideload": r.random() < (0.01 if corp else 0.12), "enrolled": r.random() < (0.98 if corp else 0.75)})
    return out


def problems(d):
    p = []
    if not d["enrolled"]:
        p.append("brak rejestracji w MDM")
    if not d["lock"]:
        p.append("brak blokady ekranu")
    if not d["enc"]:
        p.append("brak szyfrowania")
    if d["root"]:
        p.append("root/jailbreak")
    if d["patch"] > 90:
        p.append("łatki starsze niż 90 dni")
    if d["sideload"]:
        p.append("aplikacje spoza sklepu")
    return p


def access(d, res):
    p = set(problems(d))
    if p & {"root/jailbreak", "brak blokady ekranu", "brak szyfrowania"}:
        return False
    if res == "komunikator":
        return True
    if res == "poczta i pliki":
        return d["enrolled"] and d["patch"] <= 90
    return not p and d["own"] == "firmowy" and d["patch"] <= 45


# zgubiony telefon: minuta zgłoszenia, czy online, blokada, kontener, życie tokenu (min), unieważnienie sesji po zgłoszeniu
def lost(lock, container, token, revoke, report, wipe_online):
    data = 0 if lock else (report + 5 if wipe_online else None)       # None = bez końca: telefon offline, brak blokady
    if not lock and container:
        data = 0                                                     # dane firmowe za osobnym kodem kontenera
    session = 0 if lock or container else (min(token, report + 5) if revoke else token)
    return {"dane_min": data, "sesja_min": session}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    f = fleet()
    c = Counter(p for d in f for p in problems(d))
    acc = {r: {o: sum(access(d, r) for d in f if d["own"] == o) for o in ("firmowy", "prywatny")} for r in RES}
    sc = {"bez blokady, offline, token 90 dni": lost(False, False, 129600, False, 120, False),
          "bez blokady, online, zdalne wymazanie": lost(False, False, 129600, True, 120, True),
          "bez blokady, offline, unieważniona sesja": lost(False, False, 129600, True, 120, False),
          "bez blokady, kontener z osobnym kodem": lost(False, True, 129600, True, 120, False),
          "blokada i szyfrowanie": lost(True, False, 129600, True, 120, False)}
    out = {"n": len(f), "firmowe": 80, "prywatne": 120, "problems": c, "clean": sum(not problems(d) for d in f), "access": acc,
           "blocked_all": sum(not access(d, "komunikator") for d in f), "median_patch": {o: sorted(d["patch"] for d in f if d["own"] == o)[(80 if o == "firmowy" else 120) // 2] for o in ("firmowy", "prywatny")}, "lost": sc}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
