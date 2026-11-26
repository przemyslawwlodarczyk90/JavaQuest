"""Defense Lab 16/08: syntetyczny dziennik logowań z ukrytą kampanią.

Generuje deterministyczny zbiór zdarzeń w stylu dziennika logowań Entra ID (pola uproszczone),
a następnie wykrywa: password spraying, przejęte konta, MFA fatigue, ponowne użycie sesji (AiTM)
i niemożliwe podróże. Adresy IP pochodzą z zakresów dokumentacyjnych (RFC 5737), konta są fikcyjne.
Uruchom:  python -I scripts/content-migration/netsec/lessons/ns16_08_identity_detection_lab.py [--json]
"""
import json
import math
import random
import sys
from collections import defaultdict
from datetime import datetime, timedelta

CITIES = {
    "Warszawa": (52.2297, 21.0122), "Kraków": (50.0647, 19.9450), "Gdańsk": (54.3520, 18.6466),
    "Berlin": (52.5200, 13.4050), "Londyn": (51.5074, -0.1278), "Nowy Jork": (40.7128, -74.0060),
    "Singapur": (1.3521, 103.8198), "Lagos": (6.5244, 3.3792), "Tokio": (35.6762, 139.6503),
    "São Paulo": (-23.5505, -46.6333), "Dubaj": (25.2048, 55.2708),
}


def haversine_km(a, b):
    (lat1, lon1), (lat2, lon2) = CITIES[a], CITIES[b]
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(h))


def build_log():
    rnd = random.Random(16008)
    start = datetime(2026, 11, 24, 7, 0)
    users = [f"user{i:02d}@atlas.example" for i in range(1, 41)]
    office = {"Warszawa": "198.51.100.10", "Kraków": "198.51.100.20", "Gdańsk": "198.51.100.30"}
    home = {u: rnd.choice(list(office)) for u in users}
    log, sid = [], 0

    def add(t, user, ip, city, code, method="", session="", ua="Edge/131 Windows"):
        log.append({"time": t, "user": user, "ip": ip, "city": city, "code": code,
                    "mfa": method, "session": session, "ua": ua})

    # Ruch zwykły: logowania z biura, czasem pomyłka w haśle.
    for u in users:
        for day in range(2):
            t = start + timedelta(days=day, minutes=rnd.randint(0, 120))
            if rnd.random() < 0.15:
                add(t, u, office[home[u]], home[u], 50126)
                t += timedelta(minutes=1)
            sid += 1
            add(t, u, office[home[u]], home[u], 0, "authenticator-push", f"s{sid}")

    # Kampania password spraying: 3 adresy, jedno hasło na konto, powolne tempo.
    spray_ips = ["203.0.113.5", "203.0.113.6", "203.0.113.7"]
    weak = {"user07@atlas.example", "user23@atlas.example"}
    t = start + timedelta(hours=26)
    for i, u in enumerate(users[:36]):
        ip = spray_ips[i % 3]
        t += timedelta(minutes=2)
        if u in weak:
            add(t, u, ip, "Lagos", 50074, ua="python-requests/2.32")   # hasło poprawne, wymagane MFA
        else:
            add(t, u, ip, "Lagos", 50126, ua="python-requests/2.32")

    # MFA fatigue na user07: seria odrzuconych push, potem akceptacja.
    t2 = t + timedelta(minutes=5)
    for k in range(7):
        add(t2 + timedelta(minutes=k), "user07@atlas.example", "203.0.113.5", "Lagos", 500121, "authenticator-push")
    add(t2 + timedelta(minutes=8), "user07@atlas.example", "203.0.113.5", "Lagos", 0, "authenticator-push", "s-fatigue", "python-requests/2.32")
    # user23 nie zaakceptował: tylko odrzucone wyzwania.
    for k in range(3):
        add(t2 + timedelta(minutes=k), "user23@atlas.example", "203.0.113.6", "Lagos", 500121, "authenticator-push")

    # AiTM: user12 loguje się przez stronę pośredniczącą; ciasteczko sesji użyte z innego miejsca.
    t3 = start + timedelta(hours=27, minutes=10)
    add(t3, "user12@atlas.example", "198.51.100.20", "Kraków", 0, "authenticator-push", "s-aitm")
    add(t3 + timedelta(minutes=4), "user12@atlas.example", "192.0.2.44", "Singapur", 0, "", "s-aitm", "Chrome/131 Linux")
    log.sort(key=lambda e: e["time"])
    return log


def detect(log):
    by_ip = defaultdict(set)
    for e in log:
        if e["code"] in (50126, 50074):
            by_ip[e["ip"]].add(e["user"])
    spray_ips = sorted(ip for ip, us in by_ip.items() if len(us) >= 10)
    targeted = set().union(*(by_ip[ip] for ip in spray_ips)) if spray_ips else set()
    valid_pw = sorted({e["user"] for e in log if e["ip"] in spray_ips and e["code"] == 50074})
    compromised = sorted({e["user"] for e in log if e["ip"] in spray_ips and e["code"] == 0})

    fatigue = []
    per_user = defaultdict(list)
    for e in log:
        if e["mfa"] == "authenticator-push":
            per_user[e["user"]].append(e)
    for u, evs in per_user.items():
        denied = [e for e in evs if e["code"] == 500121]
        if len(denied) >= 5 and any(e["code"] == 0 and e["time"] > denied[-1]["time"] for e in evs):
            fatigue.append(u)

    sessions = defaultdict(list)
    for e in log:
        if e["session"]:
            sessions[e["session"]].append(e)
    replay = sorted(s for s, evs in sessions.items() if len({e["ip"] for e in evs}) > 1)

    travel = []
    last = {}
    for e in log:
        if e["code"] != 0:
            continue
        prev = last.get(e["user"])
        if prev and prev["city"] != e["city"]:
            hours = (e["time"] - prev["time"]).total_seconds() / 3600
            km = haversine_km(prev["city"], e["city"])
            if hours > 0 and km / hours > 900:
                travel.append((e["user"], prev["city"], e["city"], round(km), round(km / hours)))
        last[e["user"]] = e
    return {"events": len(log), "spray_ips": spray_ips, "targeted": len(targeted), "valid_password": valid_pw,
            "compromised": compromised, "mfa_fatigue": sorted(fatigue), "session_replay": replay, "impossible_travel": travel}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    log = build_log()
    r = detect(log)
    assert r["spray_ips"] == ["203.0.113.5", "203.0.113.6", "203.0.113.7"], r["spray_ips"]
    assert r["targeted"] == 36 and r["valid_password"] == ["user07@atlas.example", "user23@atlas.example"]
    assert r["compromised"] == ["user07@atlas.example"] and r["mfa_fatigue"] == ["user07@atlas.example"]
    assert r["session_replay"] == ["s-aitm"]
    assert sorted(t[0] for t in r["impossible_travel"]) == ["user07@atlas.example", "user12@atlas.example"], r["impossible_travel"]
    if "--json" in sys.argv:
        print(json.dumps(r, ensure_ascii=False))
        return
    print(f"Zdarzeń w dzienniku: {r['events']}")
    print(f"Adresy sprayingu (≥10 różnych kont z błędem hasła lub wymogiem MFA): {r['spray_ips']}")
    print(f"Konta, w które celowano: {r['targeted']}")
    print(f"Poprawne hasło (kod 50074 z adresu kampanii): {r['valid_password']}")
    print(f"Udane logowanie z adresu kampanii: {r['compromised']}")
    print(f"MFA fatigue (≥5 odrzuconych push, potem akceptacja): {r['mfa_fatigue']}")
    print(f"Ta sama sesja z wielu adresów (AiTM / token replay): {r['session_replay']}")
    for u, a, b, km, speed in r["impossible_travel"]:
        print(f"Niemożliwa podróż: {u} {a} -> {b}: {km} km, {speed} km/h")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
