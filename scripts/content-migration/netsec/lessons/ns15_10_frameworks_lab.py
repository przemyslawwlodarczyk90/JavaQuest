"""Lab 15/10: ramy i prawo — mapowanie zabezpieczeń, terminy zgłoszeń, maksymalne kary.

1. Katalog 12 zabezpieczeń Atlas zmapowany na funkcje NIST CSF 2.0 (GV, ID, PR, DE, RS, RC)
   i tematy załącznika A ISO/IEC 27001:2022 (organizacyjne 37, ludzkie 8, fizyczne 14,
   technologiczne 34 = 93) — pokrycie i luki.
2. Kalkulator terminów zgłoszeń incydentu dla tego samego zdarzenia:
   NIS2 art. 23 (wczesne ostrzeżenie 24 h, zgłoszenie 72 h, raport końcowy 1 miesiąc od zgłoszenia),
   RODO art. 33 (72 h od stwierdzenia naruszenia do organu nadzorczego),
   DORA art. 19 + RTS (zgłoszenie wstępne 4 h od klasyfikacji jako poważny, nie później niż 24 h
   od wykrycia; pośrednie 72 h od wstępnego; końcowe 1 miesiąc od pośredniego).
3. Maksymalne kary administracyjne: NIS2 (podmiot kluczowy 10 mln EUR lub 2%, ważny 7 mln EUR
   lub 1,4% światowego obrotu — wyższa z kwot), RODO art. 83 ust. 5 (20 mln EUR lub 4%).
Uwaga: lab uczy mechaniki; wiążące są przepisy krajowe i aktualne wytyczne organów.
Uruchom: python -I ns15_10_frameworks_lab.py [--json]
"""
import json
import sys
from datetime import datetime, timedelta

CSF = {"GV": "Govern", "ID": "Identify", "PR": "Protect", "DE": "Detect", "RS": "Respond", "RC": "Recover"}
ISO_THEMES = {"organizacyjne": 37, "ludzkie": 8, "fizyczne": 14, "technologiczne": 34}
CATALOG = [
    ("Polityka bezpieczeństwa i role", "GV", "organizacyjne"),
    ("Rejestr ryzyk i apetyt na ryzyko", "GV", "organizacyjne"),
    ("Ocena dostawców (łańcuch dostaw)", "GV", "organizacyjne"),
    ("Inwentarz zasobów i CMDB", "ID", "organizacyjne"),
    ("Skanowanie podatności", "ID", "technologiczne"),
    ("MFA odporne na phishing", "PR", "technologiczne"),
    ("Szkolenia z bezpieczeństwa", "PR", "ludzkie"),
    ("Kontrola dostępu do serwerowni", "PR", "fizyczne"),
    ("Szyfrowanie danych", "PR", "technologiczne"),
    ("SIEM i reguły detekcji", "DE", "technologiczne"),
    ("Procedura reagowania na incydenty", "RS", "organizacyjne"),
    ("Kopie niezmienialne i test odtworzenia", "RC", "technologiczne"),
]
EUR_TO_PLN = 4.25  # kurs przyjęty w zadaniu


def deadlines(detected, classified):
    d, c = datetime.fromisoformat(detected), datetime.fromisoformat(classified)
    nis2_notif = d + timedelta(hours=72)
    dora_initial = min(c + timedelta(hours=4), d + timedelta(hours=24))
    dora_intermediate = dora_initial + timedelta(hours=72)
    return {
        "NIS2 wczesne ostrzeżenie (24 h)": d + timedelta(hours=24),
        "NIS2 zgłoszenie incydentu (72 h)": nis2_notif,
        "NIS2 raport końcowy (1 miesiąc od zgłoszenia)": nis2_notif + timedelta(days=30),
        "RODO zgłoszenie do UODO (72 h)": d + timedelta(hours=72),
        "DORA zgłoszenie wstępne (4 h / max 24 h)": dora_initial,
        "DORA raport pośredni (72 h od wstępnego)": dora_intermediate,
        "DORA raport końcowy (1 miesiąc od pośredniego)": dora_intermediate + timedelta(days=30),
    }


def fine(turnover_eur, fixed, pct):
    return max(fixed, turnover_eur * pct / 100)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    by_csf = {k: sum(1 for c in CATALOG if c[1] == k) for k in CSF}
    by_iso = {k: sum(1 for c in CATALOG if c[2] == k) for k in ISO_THEMES}
    weakest = min(by_csf.items(), key=lambda kv: (kv[1], kv[0]))
    dl = deadlines("2026-11-27T21:30", "2026-11-28T09:15")
    turnover = {"Atlas (obrót 120 mln EUR)": 120e6, "Atlas Group (obrót 900 mln EUR)": 900e6}
    fines = {}
    for name, t in turnover.items():
        fines[name] = {"NIS2 kluczowy": fine(t, 10e6, 2), "NIS2 ważny": fine(t, 7e6, 1.4), "RODO art. 83 ust. 5": fine(t, 20e6, 4)}
    assert sum(ISO_THEMES.values()) == 93 and by_csf == {"GV": 3, "ID": 2, "PR": 4, "DE": 1, "RS": 1, "RC": 1}
    assert dl["DORA zgłoszenie wstępne (4 h / max 24 h)"] == datetime(2026, 11, 28, 13, 15)
    assert dl["RODO zgłoszenie do UODO (72 h)"] == datetime(2026, 11, 30, 21, 30)
    assert fines["Atlas (obrót 120 mln EUR)"]["NIS2 kluczowy"] == 10e6 and fines["Atlas Group (obrót 900 mln EUR)"]["NIS2 kluczowy"] == 18e6
    out = dict(by_csf=by_csf, by_iso=by_iso, weakest=list(weakest), catalog=[list(c) for c in CATALOG],
               deadlines={k: v.strftime("%Y-%m-%d %H:%M") for k, v in dl.items()}, fines=fines, eur_pln=EUR_TO_PLN,
               detected="2026-11-27 21:30", classified="2026-11-28 09:15")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print("NIST CSF 2.0:", by_csf, "najsłabiej:", weakest)
    print("ISO 27001 tematy:", by_iso)
    print("\nTerminy (wykrycie 27.11 21:30, klasyfikacja jako poważny 28.11 09:15):")
    for k, v in dl.items():
        print(f"  {k:48} {v:%Y-%m-%d %H:%M}")
    print("\nMaksymalne kary (EUR):")
    for n, f in fines.items():
        print(" ", n, {k: f"{v / 1e6:.1f} mln" for k, v in f.items()})
    print("RESULT: OK")


if __name__ == "__main__":
    main()
