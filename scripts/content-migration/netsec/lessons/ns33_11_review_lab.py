"""Lab 33/11: dlaczego to było możliwe? Drzewo przyczyn i osiem działań sprawdzonych na trzech wariantach ataku.

Uruchomienie:  python -I ns33_11_review_lab.py [--json]
Incydent: hasło administratora bazy w obrazie kontenera (lekcja 33/10). Model pokazuje, które poprawki naprawdę przerywają drogę ataku.
"""
import itertools, json, sys

sys.stdout.reconfigure(encoding='utf-8')
# wariant ataku: kolejne warunki; poprawka usuwa warunek
WAR = {'A: hasło w obrazie (to, co się stało)': ['sekret w obrazie', 'obraz dostępny dla obcych', 'hasło stałe', 'baza dostępna z internetu', 'konto administratora', 'późne wykrycie'],
       'B: hasło w logu CI': ['sekret w logu CI', 'hasło stałe', 'baza dostępna z internetu', 'konto administratora', 'późne wykrycie'],
       'C: przejęty laptop z VPN': ['przejęty laptop', 'baza dostępna z VPN', 'hasło stałe', 'konto administratora', 'późne wykrycie']}
DZ = [  # nazwa, usuwa warunki, dni pracy, rodzaj, dowód wykonania
    ('D1 skan sekretów zatrzymuje budowę obrazu', {'sekret w obrazie'}, 2, 'zapobiega', 'obraz testowy z hasłem nie przechodzi'), ('D2 prywatny rejestr obrazów', {'obraz dostępny dla obcych'}, 1, 'zapobiega', 'pobranie bez logowania daje 401'),
    ('D3 krótkotrwałe dane dostępu zamiast hasła', {'hasło stałe'}, 5, 'zapobiega', 'hasło sprzed godziny nie działa'), ('D4 baza tylko z sieci aplikacji', {'baza dostępna z internetu', 'baza dostępna z VPN'}, 2, 'zapobiega', 'połączenie z laptopa i internetu odrzucone'),
    ('D5 osobne konto aplikacji bez praw administratora', {'konto administratora'}, 3, 'ogranicza', 'SELECT spoza listy tabel daje błąd'), ('D6 alarm: nowe miejsce i konto bazy', {'późne wykrycie'}, 1, 'wykrywa', 'alarm testowy w 2 minuty'),
    ('D7 szkolenie o sekretach', set(), 2, 'uczy', 'lista obecności'), ('D8 przypomnienie: uważajcie na hasła', set(), 0, 'uczy', 'wiadomość wysłana')]
WEJ = {'sekret w obrazie', 'sekret w logu CI', 'przejęty laptop', 'obraz dostępny dla obcych', 'hasło stałe', 'baza dostępna z internetu', 'baza dostępna z VPN'}


def wynik(war, akcje):
    """Atak jest przerwany, gdy zniknie warunek wejścia; ograniczony, gdy zniknie tylko uprawnienie lub opóźnienie."""
    us = set().union(*[a[1] for a in akcje]) if akcje else set()
    if us & set(war) & WEJ:
        return 'przerwany'
    return 'ograniczony' if us & set(war) else 'bez zmian'


def main():
    W = {'dzialania': [[a[0], a[2], a[3], a[4], *[wynik(v, [a]) for v in WAR.values()]] for a in DZ], 'warianty': list(WAR)}
    naj = None
    for r in range(1, 5):
        for k in itertools.combinations(DZ, r):
            if all(wynik(v, k) == 'przerwany' for v in WAR.values()):
                c = (sum(a[2] for a in k), r, [a[0][:2] for a in k])
                naj = min(naj, c) if naj else c
    W['najtanszy_zestaw'] = {'dni': naj[0], 'dzialania': naj[2]}
    W['tylko_przyczyna'] = [wynik(v, [DZ[0]]) for v in WAR.values()]
    W['dni_razem'] = sum(a[2] for a in DZ)
    # stan po 60 dniach: zadanie, osoba, termin, dowód
    ST = [('D1', 'Bartek', 14, 'jest'), ('D2', 'Celina', 7, 'jest'), ('D3', 'Bartek', 60, 'brak'), ('D4', 'Celina', 21, 'jest'), ('D5', 'Bartek', 30, 'jest'), ('D6', 'Darek', 14, 'test nieudany'), ('D7', '-', None, 'brak'), ('D8', 'Ala', 1, 'brak miary')]
    W['stan60'] = [list(x) for x in ST]
    W['zamkniete'] = sum(x[3] == 'jest' for x in ST)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
