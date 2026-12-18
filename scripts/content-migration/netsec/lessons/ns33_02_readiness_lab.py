"""Lab 33/02: audyt gotowości — czy logi sięgają początku włamania, czy ktoś odbierze telefon i co pokazało ćwiczenie tabletop.

Uruchomienie:  python -I ns33_02_readiness_lab.py [--json]
Dane są przykładowe. Prawdopodobieństwa odebrania telefonu to założenia zadania, a nie pomiar.
"""
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
# źródło: (dni przechowywania, czy kopia poza hostem, do czego potrzebne)
LOGI = {'aplikacja JavaQuest': (14, False, 'co pobrano'), 'nginx': (30, True, 'kto wszedł'), 'logowania IdP': (30, True, 'czyje konto'), 'DNS': (7, True, 'dokąd łączył się serwer'), 'audyt PostgreSQL': (0, False, 'które dane odczytano'), 'audyt chmury': (90, True, 'użycie kluczy'), 'EDR': (30, True, 'procesy')}
WIEK = [3, 12, 25, 45]                  # ile dni temu zaczęło się włamanie
KOSZT = {'aplikacja JavaQuest': 1.2, 'nginx': .8, 'logowania IdP': .1, 'DNS': 2.0, 'audyt PostgreSQL': .6, 'audyt chmury': .2, 'EDR': 3.0}      # GB na dobę po kompresji

# szansa, że osoba odbierze w 10 minut: dzień roboczy / noc z soboty na niedzielę
TEL = {'Ala': (.95, .5), 'Darek': (.9, .5), 'Celina': (.9, .4), 'Bartek': (.85, .3), 'Ewa': (.8, .4)}


def choc_jeden(osoby, pora):
    p = 1
    for o in osoby:
        p *= 1 - TEL[o][pora]
    return round(100 * (1 - p), 1)


def oczekiwanie(osoby, pora, rownolegle):
    """Średni czas (min) do pierwszego kontaktu: 10 minut czekania na osobę; brak kontaktu liczony jako pełna kolejka."""
    if rownolegle:
        return 10
    t, zost = 0, 1.0
    for o in osoby:
        t += 10 * zost
        zost *= 1 - TEL[o][pora]
    return round(t, 1)


CWICZENIE = [  # wrzutka, oczekiwana decyzja, limit min, czas zespołu (None = brak decyzji)
    ('Notatka z żądaniem na serwerze plików', 'ogłoszenie incydentu', 10, 6), ('EDR milczy na 12 hostach', 'izolacja segmentu', 15, 22), ('Konto kopii zapasowych logowało się w nocy', 'odcięcie systemu kopii', 10, None),
    ('Wiki z planem jest niedostępna', 'sięgnięcie po kopię papierową', 5, 14), ('Klient pyta na portalu, czy wyciekły dane', 'uzgodniona pierwsza odpowiedź', 30, 25), ('Oszust pokazuje 3 prawdziwe pliki', 'ocena naruszenia danych i prawnik', 30, 48),
    ('Prezes chce natychmiast zapłacić', 'decyzja według planu, z prawnikiem', 30, 20), ('Kopia z wczoraj jest zaszyfrowana', 'wybór starszej kopii i test', 30, None)]


def main():
    W = {'pokrycie': [[n, d, zd, cel, *[d >= w for w in WIEK]] for n, (d, zd, cel) in LOGI.items()], 'wiek': WIEK}
    W['pelne'] = [sum(d >= w for d, _, _ in LOGI.values()) for w in WIEK]
    W['po_kasowaniu'] = [sum(d >= w and zd for d, zd, _ in LOGI.values()) for w in WIEK]
    W['miejsce_90'] = round(sum(KOSZT.values()) * 90)
    W['miejsce_teraz'] = round(sum(KOSZT[n] * d for n, (d, _, _) in LOGI.items()))
    kol = ['Ala', 'Darek', 'Celina', 'Bartek', 'Ewa']
    W['telefony'] = [[n, choc_jeden(kol[:n], 0), choc_jeden(kol[:n], 1), oczekiwanie(kol[:n], 1, False)] for n in (1, 2, 3, 5)]
    W['cwiczenie'] = [[a, b, c, d, d is not None and d <= c] for a, b, c, d in CWICZENIE]
    W['cw_w_limicie'] = sum(x[4] for x in W['cwiczenie'])
    W['cw_po_limicie'] = sum(x[3] is not None and not x[4] for x in W['cwiczenie'])
    W['cw_brak'] = sum(x[3] is None for x in W['cwiczenie'])
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
