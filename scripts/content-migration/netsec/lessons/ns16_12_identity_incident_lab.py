"""Incident Lab 16/12: przejęta tożsamość — oś czasu z trzech źródeł, zakres i reguły detekcji.

Źródła (syntetyczne, uproszczone pola): dziennik logowań i audytu IdP, audyt JSON aplikacji Spring,
zdarzenia chmury w stylu CloudTrail. Skrypt scala zdarzenia w oś czasu, liczy minuty od wejścia,
wyznacza zakres dostępu napastnika, kolejność działań naprawczych i sprawdza reguły detekcji
na danych z incydentem oraz na zbiorze bez ataku (reguła nie może dawać tam alertu).
Adresy z zakresów dokumentacyjnych RFC 5737. Uruchom: python -I <ten plik> [--json]
"""
import json
import sys
from datetime import datetime

ATTACK = [
    {"t": "2026-11-23T08:02", "src": "IdP", "event": "logowanie udane", "user": "user05", "ip": "192.0.2.77", "session": "s-77", "detail": "MFA push zatwierdzone, przeglądarka przez serwer pośredniczący"},
    {"t": "2026-11-23T08:05", "src": "IdP", "event": "rejestracja metody MFA", "user": "user05", "ip": "192.0.2.77", "detail": "nowy telefon +31 (spoza kraju pracownika)"},
    {"t": "2026-11-23T08:09", "src": "IdP", "event": "zgoda na aplikację", "user": "user05", "ip": "192.0.2.77", "detail": "Atlas Report Sync: Mail.Read, offline_access"},
    {"t": "2026-11-23T08:15", "src": "app", "event": "authn.success", "user": "user05", "ip": "192.0.2.77", "detail": "GET /api/reports?tenant=t1 → 200 (lista)"},
    {"t": "2026-11-23T08:21", "src": "app", "event": "eksport danych", "user": "user05", "ip": "192.0.2.77", "detail": "GET /api/reports/export?all=true → 200, 48 MB"},
    {"t": "2026-11-23T08:30", "src": "app", "event": "authz.denied", "user": "user05", "ip": "192.0.2.77", "detail": "12 × POST /api/admin/** → 403"},
    {"t": "2026-11-23T08:40", "src": "cloud", "event": "GetSecretValue", "user": "user05", "ip": "192.0.2.77", "detail": "rola atlas-support (SSO), sekret atlas/prod/reporting-db"},
    {"t": "2026-11-23T08:52", "src": "cloud", "event": "CreateAccessKey", "user": "user05", "ip": "192.0.2.77", "detail": "użytkownik IAM ci-legacy"},
    {"t": "2026-11-23T09:10", "src": "IdP", "event": "logowanie nieinteraktywne", "user": "user05", "ip": "203.0.113.50", "session": "s-77", "detail": "token odświeżania, inny kraj i ASN"},
    {"t": "2026-11-23T09:30", "src": "helpdesk", "event": "zgłoszenie użytkownika", "user": "user05", "ip": "-", "detail": "dziwne powiadomienie o nowym telefonie"},
]

PHASES = ["Initial Access (AiTM, ważne konto)", "Persistence (nowa metoda MFA)", "Persistence (zgoda OAuth)",
          "Discovery (przegląd zasobów)", "Collection / Exfiltration (eksport)", "Privilege Escalation (próba)",
          "Credential Access (sekrety w chmurze)", "Persistence (klucz dostępu w chmurze)",
          "Lateral Movement (użycie tokenu z innego miejsca)", "Detection (zgłoszenie)"]

BENIGN = [
    {"t": "2026-11-22T08:00", "src": "IdP", "event": "logowanie udane", "user": "user09", "ip": "198.51.100.10", "session": "s-9", "detail": "MFA push zatwierdzone"},
    {"t": "2026-11-22T08:30", "src": "IdP", "event": "rejestracja metody MFA", "user": "user09", "ip": "198.51.100.10", "detail": "nowy telefon +48 (wymiana służbowego telefonu, zgłoszenie IT-2231)"},
    {"t": "2026-11-22T09:00", "src": "app", "event": "eksport danych", "user": "user09", "ip": "198.51.100.10", "detail": "GET /api/reports/export?tenant=t1 → 200, 2 MB"},
    {"t": "2026-11-22T10:00", "src": "IdP", "event": "logowanie nieinteraktywne", "user": "user09", "ip": "198.51.100.10", "session": "s-9", "detail": "token odświeżania"},
    {"t": "2026-11-22T11:00", "src": "app", "event": "authz.denied", "user": "user09", "ip": "198.51.100.10", "detail": "1 × POST /api/admin/users → 403"},
]

KNOWN_IPS = {"198.51.100.10", "198.51.100.20"}


def rule_new_mfa_from_unknown_ip(evs):
    return [e for e in evs if e["event"] == "rejestracja metody MFA" and e["ip"] not in KNOWN_IPS]


def rule_session_from_two_ips(evs):
    seen, hits = {}, []
    for e in evs:
        s = e.get("session")
        if s:
            if s in seen and seen[s] != e["ip"]:
                hits.append(e)
            seen.setdefault(s, e["ip"])
    return hits


def rule_large_export(evs):
    return [e for e in evs if e["event"] == "eksport danych" and ("all=true" in e["detail"] or "48 MB" in e["detail"])]


def rule_denied_burst(evs):
    return [e for e in evs if e["event"] == "authz.denied" and int(e["detail"].split(" ")[0]) >= 10]


def rule_access_key_created(evs):
    return [e for e in evs if e["event"] == "CreateAccessKey"]


RULES = {
    "Nowa metoda MFA z nieznanego adresu": rule_new_mfa_from_unknown_ip,
    "Ta sama sesja z dwóch adresów": rule_session_from_two_ips,
    "Eksport wszystkich danych": rule_large_export,
    "Seria odmów do /api/admin": rule_denied_burst,
    "Utworzenie klucza dostępu IAM": rule_access_key_created,
}

REMEDIATION = [
    "Odwołaj sesje i tokeny odświeżania user05 (IdP) i zablokuj logowanie na czas analizy",
    "Usuń metodę MFA dodaną przez napastnika i zresetuj hasło",
    "Odwołaj zgodę i zablokuj aplikację Atlas Report Sync",
    "Dezaktywuj klucz dostępu ci-legacy i przejrzyj jego użycie",
    "Zrotuj sekret atlas/prod/reporting-db i sprawdź logowania do bazy",
    "Zablokuj wskaźniki 192.0.2.77 i 203.0.113.50, przeszukaj logi innych kont",
    "Oceń wyciek 48 MB raportów (zakres danych osobowych, obowiązki zgłoszeniowe)",
]


def minutes(e, start):
    return int((datetime.fromisoformat(e["t"]) - start).total_seconds() // 60)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    timeline = sorted(ATTACK, key=lambda e: e["t"])
    start = datetime.fromisoformat(timeline[0]["t"])
    rows = [{**e, "minute": minutes(e, start), "phase": PHASES[i]} for i, e in enumerate(timeline)]
    scope = {
        "adresy": sorted({e["ip"] for e in ATTACK if e["ip"] != "-"}),
        "sesje": sorted({e["session"] for e in ATTACK if e.get("session")}),
        "dane": "48 MB eksportu raportów tenant t1",
        "poświadczenia": ["sekret atlas/prod/reporting-db", "klucz dostępu ci-legacy", "token odświeżania s-77",
                          "zgoda OAuth Atlas Report Sync", "metoda MFA +31"],
        "czas do zgłoszenia (min)": rows[-1]["minute"],
    }
    detections = {}
    for name, rule in RULES.items():
        a, b = rule(ATTACK), rule(BENIGN)
        assert a, f"reguła nie wykrywa incydentu: {name}"
        assert not b, f"fałszywy alarm na danych bez ataku: {name}"
        first = min(minutes(e, start) for e in a)
        detections[name] = first
    assert scope["czas do zgłoszenia (min)"] == 88 and detections["Nowa metoda MFA z nieznanego adresu"] == 3
    earliest = min(detections.values())
    if "--json" in sys.argv:
        print(json.dumps({"rows": rows, "scope": scope, "detections": detections, "remediation": REMEDIATION}, ensure_ascii=False))
        return
    print("== Oś czasu (minuty od wejścia) ==")
    for r in rows:
        print(f"+{r['minute']:>3} {r['t'][11:]} [{r['src']:8}] {r['event']:26} {r['detail'][:58]:58} | {r['phase']}")
    print("\n== Zakres ==")
    for k, v in scope.items():
        print(f"{k}: {v}")
    print("\n== Reguły detekcji (pierwszy alert, minuta) — bez alertów na danych bez ataku ==")
    for k, v in detections.items():
        print(f"+{v:>3}  {k}")
    print(f"Najwcześniejszy możliwy alert: +{earliest} min zamiast zgłoszenia użytkownika w +{scope['czas do zgłoszenia (min)']} min")
    print("\n== Działania naprawcze (kolejność) ==")
    for i, r in enumerate(REMEDIATION, 1):
        print(f"{i}. {r}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
