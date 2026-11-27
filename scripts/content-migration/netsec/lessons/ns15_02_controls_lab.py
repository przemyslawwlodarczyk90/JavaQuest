"""Lab 15/02: rodzaje zabezpieczeń — katalog Atlas, macierz pokrycia, warstwy i czas ochrony.

1. Katalog 16 zabezpieczeń z kategorią (techniczne, zarządcze, operacyjne, fizyczne)
   i typem (prewencyjne, odstraszające, detekcyjne, korygujące, kompensujące, dyrektywne)
   wg CompTIA Security+ i NIST SP 800-53.
2. Macierz pokrycia etapów ataku: który etap nie ma zabezpieczenia detekcyjnego lub korygującego.
3. Obrona w głąb: prawdopodobieństwo przejścia przez niezależne warstwy prewencyjne
   i wykrycia przez warstwy detekcyjne (model uproszczony: warstwy niezależne).
4. Bezpieczeństwo oparte na czasie (Schwartau): ochrona skuteczna, gdy P > D + R;
   ekspozycja E = D + R − P, gdy dodatnia.
Uruchom: python -I ns15_02_controls_lab.py [--json]
"""
import json
import math
import sys

CATALOG = [
    # nazwa, kategoria, typ, etap ataku
    ("Filtr poczty z sandboxem załączników", "techniczne", "prewencyjne", "wejście"),
    ("MFA odporne na phishing (passkey)", "techniczne", "prewencyjne", "wejście"),
    ("Szkolenie i zgłaszanie phishingu", "operacyjne", "detekcyjne", "wejście"),
    ("Polityka akceptowalnego użycia", "zarządcze", "dyrektywne", "wejście"),
    ("EDR na stacjach", "techniczne", "detekcyjne", "wykonanie"),
    ("Kontrola uruchamiania aplikacji", "techniczne", "prewencyjne", "wykonanie"),
    ("Najmniejsze uprawnienia i PAM", "techniczne", "prewencyjne", "eskalacja"),
    ("Przegląd uprawnień kwartalny", "zarządcze", "detekcyjne", "eskalacja"),
    ("Segmentacja sieci i ZTNA", "techniczne", "prewencyjne", "ruch boczny"),
    ("DLP na bramie internetowej", "techniczne", "prewencyjne", "wyciek"),
    ("Kopie zapasowe niezmienialne", "techniczne", "korygujące", "wpływ"),
    ("Procedura reagowania na incydenty", "operacyjne", "korygujące", "wpływ"),
    ("Kamery i tabliczki o monitoringu", "fizyczne", "odstraszające", "fizyczny"),
    ("Kontrola dostępu kartą do serwerowni", "fizyczne", "prewencyjne", "fizyczny"),
    ("Izolacja sieciowa starego systemu bez MFA", "techniczne", "kompensujące", "wejście"),
    ("Baner logowania o monitorowaniu", "techniczne", "odstraszające", "wejście"),
]
STAGES = ["wejście", "wykonanie", "eskalacja", "ruch boczny", "wyciek", "wpływ"]

LAYERS_PREVENT = [("Filtr poczty", 0.90), ("Kontrola uruchamiania", 0.60), ("EDR – blokada", 0.50)]
LAYERS_DETECT = [("Zgłoszenie użytkownika", 0.30), ("EDR – alert", 0.70), ("SIEM – reguła", 0.40)]

TIME_CASES = {  # minuty: P (czas ochrony), D (wykrycie), R (reakcja)
    "serwerownia: drzwi + alarm": (15, 2, 10),
    "konto admina: hasło bez MFA": (20, 45, 30),
    "ransomware: szyfrowanie udziału": (40, 12, 35),
    "ransomware po automatycznej izolacji EDR": (40, 12, 3),
}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cats = sorted({c[1] for c in CATALOG})
    types = ["prewencyjne", "odstraszające", "detekcyjne", "korygujące", "kompensujące", "dyrektywne"]
    matrix = {c: {t: sum(1 for x in CATALOG if x[1] == c and x[2] == t) for t in types} for c in cats}
    by_type = {t: sum(matrix[c][t] for c in cats) for t in types}
    coverage = {s: sorted({x[2] for x in CATALOG if x[3] == s}) for s in STAGES}
    gaps_detect = [s for s in STAGES if not ({"detekcyjne", "korygujące"} & set(coverage[s]))]
    p_pass = math.prod(1 - p for _, p in LAYERS_PREVENT)
    p_detect = 1 - math.prod(1 - d for _, d in LAYERS_DETECT)
    p_pass_undetected = p_pass * (1 - p_detect)
    no_filter = math.prod(1 - p for n, p in LAYERS_PREVENT if n != "Filtr poczty")
    times = {k: dict(P=P, D=D, R=R, E=D + R - P, ok=P > D + R) for k, (P, D, R) in TIME_CASES.items()}
    assert len(CATALOG) == 16 and by_type["prewencyjne"] == 7 and by_type["detekcyjne"] == 3
    assert gaps_detect == ["ruch boczny", "wyciek"]
    assert abs(p_pass - 0.02) < 1e-12 and abs(p_detect - 0.874) < 1e-12
    assert [v["ok"] for v in times.values()] == [True, False, False, True]
    out = dict(catalog=[list(x) for x in CATALOG], matrix=matrix, by_type=by_type, cats=cats, types=types,
               by_cat={c: sum(matrix[c].values()) for c in cats}, coverage=coverage, gaps=gaps_detect,
               prevent=LAYERS_PREVENT, detect=LAYERS_DETECT, p_pass=round(p_pass, 4), p_detect=round(p_detect, 4),
               p_pass_undetected=round(p_pass_undetected, 5), no_filter=round(no_filter, 4), times=times)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(f"{'':12}" + "".join(f"{t[:11]:>13}" for t in types))
    for c in cats:
        print(f"{c:12}" + "".join(f"{matrix[c][t]:>13}" for t in types))
    print("\nPokrycie etapów:", coverage)
    print("Etapy bez detekcji i korekty:", gaps_detect)
    print(f"\nPrzejście przez 3 warstwy prewencyjne: {p_pass:.4f}; wykrycie przez ≥1 z 3 detekcyjnych: {p_detect:.4f}")
    print(f"Przejście niewykryte: {p_pass_undetected:.5f}; bez filtra poczty przejście: {no_filter:.4f}")
    print("\nCzas: P > D + R?")
    for k, v in times.items():
        print(f"  {k:42} P={v['P']:>3} D={v['D']:>3} R={v['R']:>3} E={v['E']:>4} {'OK' if v['ok'] else 'EKSPOZYCJA'}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
