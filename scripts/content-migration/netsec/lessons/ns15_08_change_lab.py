"""Lab 15/08: zarządzanie zmianą jako zabezpieczenie — wnioski, wdrożenia, dryf konfiguracji.

Dane syntetyczne z miesiąca pracy zespołu Atlas:
  - wnioski o zmianę (standardowa, normalna z CAB, awaryjna) z oknem, planem wycofania i testem,
  - log wdrożeń z CI/CD (czas commita, czas wdrożenia, wynik, czas przywrócenia),
  - migawki konfiguracji porównane z linią bazową skrótami SHA-256.
Liczymy: wdrożenia bez autoryzacji (brak wniosku, wniosek niezatwierdzony, poza oknem),
metryki DORA (częstotliwość, czas realizacji, odsetek nieudanych zmian, czas przywrócenia),
udział zmian awaryjnych i pliki z dryfem.
Uruchom: python -I ns15_08_change_lab.py [--json]
"""
import hashlib
import json
import statistics
import sys
from datetime import datetime

CR = {  # id: typ, zatwierdzony, okno (od, do), plan wycofania, test
    "CR-101": ("standardowa", True, ("2026-11-03T08:00", "2026-11-03T18:00"), True, True),
    "CR-102": ("normalna", True, ("2026-11-05T20:00", "2026-11-05T22:00"), True, True),
    "CR-103": ("normalna", False, ("2026-11-10T20:00", "2026-11-10T22:00"), True, False),
    "CR-104": ("awaryjna", True, ("2026-11-12T02:00", "2026-11-12T04:00"), True, False),
    "CR-105": ("standardowa", True, ("2026-11-17T08:00", "2026-11-17T18:00"), True, True),
    "CR-106": ("normalna", True, ("2026-11-19T20:00", "2026-11-19T22:00"), False, True),
    "CR-107": ("awaryjna", True, ("2026-11-24T01:00", "2026-11-24T03:00"), True, False),
    "CR-108": ("standardowa", True, ("2026-11-26T08:00", "2026-11-26T18:00"), True, True),
}
DEPLOYS = [  # usługa, wersja, CR, commit, wdrożenie, wynik, przywrócenie (min) lub None
    ("reports-api", "1.41.0", "CR-101", "2026-11-02T15:10", "2026-11-03T09:05", "ok", None),
    ("reports-api", "1.42.0", "CR-102", "2026-11-04T11:30", "2026-11-05T20:20", "fail", 38),
    ("billing", "3.7.0", "CR-103", "2026-11-09T16:00", "2026-11-10T20:30", "ok", None),
    ("reports-api", "1.42.1", "CR-104", "2026-11-12T01:20", "2026-11-12T02:15", "ok", None),
    ("gateway", "conf-77", None, "2026-11-13T10:00", "2026-11-13T10:12", "fail", 95),
    ("reports-api", "1.43.0", "CR-105", "2026-11-14T09:00", "2026-11-17T10:40", "ok", None),
    ("billing", "3.8.0", "CR-106", "2026-11-18T13:00", "2026-11-19T20:10", "ok", None),
    ("worker", "2.0.0", "CR-106", "2026-11-18T13:30", "2026-11-20T09:00", "ok", None),
    ("reports-api", "1.43.1", "CR-107", "2026-11-24T00:30", "2026-11-24T01:25", "fail", 22),
    ("worker", "2.0.1", "CR-108", "2026-11-25T17:00", "2026-11-26T11:00", "ok", None),
]
BASELINE = {
    "nginx/gateway.conf": "server_tokens off;\nssl_protocols TLSv1.2 TLSv1.3;\nlimit_req zone=api burst=50;\n",
    "app/application-prod.yml": "management.endpoints.web.exposure.include: health,prometheus\nlogging.level.root: INFO\n",
    "k8s/networkpolicy-db.yaml": "policyTypes: [Ingress]\ningress: from reports-api, worker\n",
    "sshd_config": "PermitRootLogin no\nPasswordAuthentication no\n",
}
ACTUAL = dict(BASELINE)
ACTUAL["app/application-prod.yml"] = "management.endpoints.web.exposure.include: '*'\nlogging.level.root: DEBUG\n"
ACTUAL["sshd_config"] = "PermitRootLogin no\nPasswordAuthentication yes\n"

DAYS = 30


def ts(s):
    return datetime.fromisoformat(s)


def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    unauthorized = []
    for svc, ver, cr, c, d, res, rst in DEPLOYS:
        if cr is None:
            unauthorized.append((svc, ver, "brak wniosku o zmianę"))
            continue
        typ, ok, (a, b), rb, test = CR[cr]
        if not ok:
            unauthorized.append((svc, ver, f"{cr} niezatwierdzony"))
        elif not (ts(a) <= ts(d) <= ts(b)):
            unauthorized.append((svc, ver, f"poza oknem {cr} ({a[11:]}–{b[11:]})"))
    n = len(DEPLOYS)
    failed = [x for x in DEPLOYS if x[5] == "fail"]
    cfr = round(100 * len(failed) / n, 1)
    mttr = statistics.mean(x[6] for x in failed)
    lead_h = sorted(round((ts(x[4]) - ts(x[3])).total_seconds() / 3600, 2) for x in DEPLOYS)
    lead_median = statistics.median(lead_h)
    emergency = [k for k, v in CR.items() if v[0] == "awaryjna"]
    no_rollback = [k for k, v in CR.items() if not v[3]]
    drift = sorted(k for k in BASELINE if sha(BASELINE[k]) != sha(ACTUAL[k]))
    freq = round(n / DAYS * 7, 2)
    assert unauthorized == [("billing", "3.7.0", "CR-103 niezatwierdzony"), ("gateway", "conf-77", "brak wniosku o zmianę"),
                            ("worker", "2.0.0", "poza oknem CR-106 (20:00–22:00)")], unauthorized
    assert cfr == 30.0 and round(mttr, 2) == 51.67 and drift == ["app/application-prod.yml", "sshd_config"]
    assert len(emergency) == 2 and no_rollback == ["CR-106"]
    out = dict(unauthorized=[list(u) for u in unauthorized], n=n, failed=len(failed), cfr=cfr, mttr=round(mttr, 2),
               lead_h=lead_h, lead_median=lead_median, emergency=emergency, emergency_share=round(100 * len(emergency) / len(CR), 1),
               no_rollback=no_rollback, drift=drift, freq_week=freq, crs=len(CR),
               hashes={k: [sha(BASELINE[k])[:12], sha(ACTUAL[k])[:12]] for k in BASELINE},
               failed_list=[[x[0], x[1], x[2], x[6]] for x in failed], deploys=[list(x) for x in DEPLOYS],
               cr={k: [v[0], v[1], v[2][0], v[2][1], v[3], v[4]] for k, v in CR.items()})
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("Wdrożenia bez autoryzacji:")
    for u in unauthorized:
        print("  ", u)
    print(f"Wdrożeń {n} w {DAYS} dni → {freq}/tydzień; nieudane {len(failed)} → CFR {cfr}%; średni czas przywrócenia {mttr:.2f} min")
    print(f"Czas realizacji (h): {lead_h}; mediana {lead_median}")
    print(f"Zmiany awaryjne: {emergency} ({out['emergency_share']}% wniosków); bez planu wycofania: {no_rollback}")
    print("Dryf konfiguracji:", drift)
    for k, (a, b) in out["hashes"].items():
        print(f"  {k:28} baza {a} teraz {b} {'DRYF' if a != b else ''}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
