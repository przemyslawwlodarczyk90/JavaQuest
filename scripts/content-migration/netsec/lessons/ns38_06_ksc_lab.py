"""Lab 38/06: co ustawa o KSC oznacza dla software house’u, który pisze system dla podmiotu kluczowego.

Uruchomienie:  python -I ns38_06_ksc_lab.py [--json]
Przepisy: ustawa z 5 lipca 2018 r. o KSC zmieniona ustawą z 23 stycznia 2026 r. (Dz.U. 2026 poz. 252). Stan: 19 grudnia 2026.
Firmy są zmyślone, a klasyfikacja uproszczona (sektor, wielkość, kilka wyjątków). To nie jest porada prawna.
"""
import json, sys
from datetime import date

sys.stdout.reconfigure(encoding='utf-8')
DZIS, WEJSCIE = date(2026, 12, 19), date(2026, 4, 3)
plus = lambda r: date(WEJSCIE.year + r, WEJSCIE.month, WEJSCIE.day)


def klasa(sektor, wielkosc, szczegolny=None):
    """sektor: 1 lub 2 (załącznik), None; wielkosc: mikro, mala, srednia, duza; szczegolny: rodzaj usługi z art. 5"""
    if szczegolny in ('dns', 'tld', 'krytyczny'):
        return 'kluczowy'
    if szczegolny == 'mssp':                                # usługi zarządzane w zakresie cyberbezpieczeństwa: od małej firmy
        return 'kluczowy' if wielkosc != 'mikro' else 'poza'
    if sektor == 1:
        return {'duza': 'kluczowy', 'srednia': 'ważny'}.get(wielkosc, 'poza')
    if sektor == 2:
        return 'ważny' if wielkosc in ('srednia', 'duza') else 'poza'
    return 'poza'


FIRMY = [('Elektrownia, 900 osób', 1, 'duza', None), ('Wodociągi, 120 osób', 1, 'srednia', None), ('Producent maszyn, 300 osób', 2, 'duza', None), ('Operator DNS, 8 osób', 1, 'mikro', 'dns'),
         ('SOC jako usługa, 20 osób', 1, 'mala', 'mssp'), ('JavaQuest Studio: pisze oprogramowanie, 60 osób', None, 'srednia', None), ('JavaQuest Studio: także zdalnie administruje systemami klientów', 1, 'srednia', None), ('Piekarnia, 15 osób', None, 'mala', None)]
# wymaganie klienta, przepis, dowód zespołu, stan w JavaQuest Studio (2 działa z dowodem, 1 częściowo, 0 brak)
WYM = [
    ('bezpieczny rozwój i testowanie', 'art. 8 ust. 1 pkt 2 lit. b', 'przegląd kodu, SAST, testy bezpieczeństwa w CI', 2),
    ('łańcuch dostaw i jakość dostawcy', 'art. 8 ust. 1 pkt 2 lit. e, ust. 2', 'SBOM, polityka zależności, lista podwykonawców', 1),
    ('ciągłość i odtworzenie', 'art. 8 ust. 1 pkt 2 lit. f', 'instrukcja odtworzenia i wynik próby', 1),
    ('ciągłe monitorowanie', 'art. 8 ust. 1 pkt 2 lit. g', 'logi ECS, metryki, opis alertów', 1),
    ('kryptografia', 'art. 8 ust. 1 pkt 2 lit. k', 'lista algorytmów i miejsc kluczy', 2),
    ('MFA w stosownych przypadkach', 'art. 8 ust. 1 pkt 2 lit. l', 'MFA do repozytorium, CI i panelu', 2),
    ('kontrola dostępu i aktywa', 'art. 8 ust. 1 pkt 2 lit. m–n', 'role, przegląd dostępów co kwartał', 1),
    ('aktualizacje stosownie do zaleceń', 'art. 8 ust. 1 pkt 5 lit. b', 'terminy poprawek i wydania awaryjne', 0),
    ('działanie po wykryciu podatności', 'art. 8 ust. 1 pkt 5 lit. d', 'kontakt security.txt, zgłoszenie do klienta w 12 h', 0),
    ('incydent poważny: 24 h, 72 h, miesiąc', 'art. 11 i 12', 'dane dla klienta: czas, skutek, wersje, adresy', 0),
    ('dokumentacja', 'art. 10', 'wersje dokumentów i okres przechowania', 1),
]


def main():
    W = {'firmy': [[n, klasa(s, w, x)] for n, s, w, x in FIRMY]}
    T = [('wejście w życie', WEJSCIE), ('obowiązki z rozdziału 3 (dla podmiotów od początku)', plus(1)), ('pierwszy audyt podmiotu kluczowego i możliwe kary', plus(2))]
    W['terminy'] = [[n, d.isoformat(), (d - DZIS).days] for n, d in T]
    W['wymagania'] = [list(x) for x in WYM]
    W['stan'] = {str(k): sum(x[3] == k for x in WYM) for k in (2, 1, 0)}
    kara = lambda przych, kw, pr: round(max(kw, przych * pr))
    W['kary'] = {'kluczowy_100mln': kara(100e6, 10e6, 0.02), 'kluczowy_900mln': kara(900e6, 10e6, 0.02)}
    # czas zgłoszenia: ile zostaje klientowi, gdy dostawca czeka
    W['zegar'] = [[h, 24 - h] for h in (1, 12, 20, 30)]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
