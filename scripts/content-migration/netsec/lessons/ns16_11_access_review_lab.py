"""Laboratorium 16/11: przegląd dostępu na podstawie eksportu HR, kont IdP i grup (dane syntetyczne).

Reguły:
- konto osierocone: włączone konto osoby bez aktywnego zatrudnienia w HR (albo bez rekordu w HR),
- konto uśpione: brak logowania od ponad 90 dni,
- nadmiarowe uprawnienia: grupy spoza profilu działu (birthright) bez zatwierdzonego wyjątku,
- konflikt SoD: zakazana para grup u jednej osoby,
- konto usługi bez właściciela lub z właścicielem, który nie pracuje.
Uruchom: python -I scripts/content-migration/netsec/lessons/ns16_11_access_review_lab.py [--json]
"""
import json
import sys
from datetime import date

TODAY = date(2026, 11, 26)

HR = {  # id: (dział, status, data końca)
    "ala": ("Edukacja", "active", None), "bartek": ("Edukacja", "active", None),
    "celina": ("Finanse", "active", None), "darek": ("Finanse", "terminated", date(2026, 9, 30)),
    "ewa": ("IT", "active", None), "filip": ("IT", "active", None), "gosia": ("Finanse", "active", None),
    "henryk": ("Edukacja", "leave", None), "iza": ("IT", "terminated", date(2026, 11, 20)),
}

PROFILE = {
    "Edukacja": {"all-staff", "lms-mentors"},
    "Finanse": {"all-staff", "payments-submit"},
    "IT": {"all-staff", "dev", "prod-deploy"},
}

SOD = [("payments-submit", "payments-approve"), ("prod-deploy", "change-approve")]
EXCEPTIONS = {("gosia", "payments-approve"): "zastępstwo kierownika do 2026-12-31"}

ACCOUNTS = [  # (konto, typ, włączone, ostatnie logowanie, grupy, właściciel)
    ("ala", "user", True, date(2026, 11, 25), {"all-staff", "lms-mentors"}, None),
    ("bartek", "user", True, date(2026, 11, 24), {"all-staff", "lms-mentors", "payments-submit"}, None),
    ("celina", "user", True, date(2026, 11, 26), {"all-staff", "payments-submit", "payments-approve"}, None),
    ("darek", "user", True, date(2026, 9, 29), {"all-staff", "payments-submit"}, None),
    ("ewa", "user", True, date(2026, 11, 26), {"all-staff", "dev", "prod-deploy", "change-approve"}, None),
    ("filip", "user", True, date(2026, 7, 1), {"all-staff", "dev", "prod-deploy"}, None),
    ("gosia", "user", True, date(2026, 11, 20), {"all-staff", "payments-submit", "payments-approve"}, None),
    ("henryk", "user", True, date(2026, 6, 15), {"all-staff", "lms-mentors"}, None),
    ("jan.kontraktor", "user", True, date(2026, 11, 1), {"all-staff", "dev"}, None),
    ("svc-reports", "service", True, date(2026, 11, 26), {"reports-read"}, "iza"),
]


def review():
    rows = []
    for acc, kind, enabled, last, groups, owner in ACCOUNTS:
        findings = []
        if kind == "service":
            if owner is None or HR.get(owner, (None, "missing"))[1] != "active":
                findings.append("konto usługi bez aktywnego właściciela")
        else:
            hr = HR.get(acc)
            if hr is None:
                findings.append("osierocone: brak rekordu w HR")
            elif hr[1] == "terminated" and enabled:
                findings.append("osierocone: zatrudnienie zakończone " + hr[2].isoformat())
            if (TODAY - last).days > 90:
                findings.append(f"uśpione: {(TODAY - last).days} dni bez logowania")
            if hr is not None:
                extra = sorted(g for g in groups - PROFILE[hr[0]] if (acc, g) not in EXCEPTIONS)
                if extra:
                    findings.append("nadmiarowe: " + ", ".join(extra))
                for a, b in SOD:
                    if a in groups and b in groups:
                        exc = EXCEPTIONS.get((acc, b))
                        findings.append(f"SoD {a} + {b}" + (f" (wyjątek: {exc})" if exc else ""))
        if not findings:
            action = "bez zmian"
        elif any(f.startswith("osierocone") for f in findings):
            action = "wyłącz konto i odbierz dostęp"
        elif any(f.startswith("konto usługi") for f in findings):
            action = "przypisz właściciela lub wyłącz konto usługi"
        elif any(f.startswith("SoD") and "wyjątek" not in f for f in findings):
            action = "usuń jedną z kolidujących grup"
        elif any(f.startswith("nadmiarowe") for f in findings):
            action = "odbierz grupy spoza profilu lub udokumentuj wyjątek"
        elif any(f.startswith("uśpione") for f in findings):
            action = "potwierdź potrzebę z przełożonym lub wyłącz"
        else:
            action = "przejrzyj wyjątek przed datą wygaśnięcia"
        rows.append({"account": acc, "kind": kind, "groups": sorted(groups), "last": last.isoformat(),
                     "findings": findings, "action": action})
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = review()
    by = {r["account"]: r for r in rows}
    assert by["ala"]["action"] == "bez zmian"
    assert by["darek"]["action"] == "wyłącz konto i odbierz dostęp"
    assert by["jan.kontraktor"]["findings"] == ["osierocone: brak rekordu w HR"]
    assert by["celina"]["action"] == "usuń jedną z kolidujących grup"
    assert any("wyjątek" in f for f in by["gosia"]["findings"]) and by["gosia"]["action"] == "przejrzyj wyjątek przed datą wygaśnięcia"
    assert by["svc-reports"]["action"] == "przypisz właściciela lub wyłącz konto usługi"
    assert by["filip"]["action"] == "potwierdź potrzebę z przełożonym lub wyłącz"
    metrics = {
        "kont": len(rows),
        "osierocone": sum(any(f.startswith("osierocone") for f in r["findings"]) for r in rows),
        "uśpione": sum(any(f.startswith("uśpione") for f in r["findings"]) for r in rows),
        "konflikty SoD bez wyjątku": sum(any(f.startswith("SoD") and "wyjątek" not in f for f in r["findings"]) for r in rows),
        "bez zmian": sum(r["action"] == "bez zmian" for r in rows),
    }
    if "--json" in sys.argv:
        print(json.dumps({"rows": rows, "metrics": metrics}, ensure_ascii=False))
        return
    for r in rows:
        print(f"{r['account']:15} {'; '.join(r['findings']) or '-':80} -> {r['action']}")
    print("\nMetryki przeglądu:", metrics)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
