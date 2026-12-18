"""Lab 33/01: plan reagowania dla JavaQuest — sprawdzenie macierzy RACI, klasyfikacja zgłoszeń i powroty między fazami incydentu.

Uruchomienie:  python -I ns33_01_lifecycle_lab.py [--json]
Dane są przykładowe. Skrypt sprawdza plan tak, jak test sprawdza kod: jedna osoba rozliczana, wykonawca i zastępstwo w każdej godzinie.
"""
import collections, json, sys
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')
OSOBY = {'Ala': 'kieruje incydentem', 'Bartek': 'programista, backend', 'Celina': 'infrastruktura', 'Darek': 'bezpieczeństwo', 'Ewa': 'właścicielka firmy', 'Filip': 'prawnik zewnętrzny', 'Gosia': 'obsługa klienta'}
# R = wykonuje, A = odpowiada za wynik, C = doradza przed decyzją, I = jest informowany
V1 = {'ocena zgłoszenia': {'Darek': 'RA'}, 'ogłoszenie incydentu': {'Darek': 'R', 'Ala': 'A', 'Ewa': 'A'}, 'izolacja serwera': {'Celina': 'RA', 'Darek': 'C'}, 'zabezpieczenie dowodów': {'Darek': 'R'},
      'wymiana sekretów': {'Celina': 'R', 'Bartek': 'R', 'Ala': 'A'}, 'decyzja o wyłączeniu usługi': {'Ewa': 'RA', 'Ala': 'C'}, 'zgłoszenie do urzędu': {'Filip': 'C', 'Ewa': 'A'}, 'wiadomość do klientów': {'Gosia': 'RA', 'Ewa': 'C', 'Filip': 'C'},
      'odtworzenie z kopii': {'Celina': 'RA', 'Bartek': 'C'}, 'przegląd po incydencie': {'Ala': 'RA', 'Bartek': 'C', 'Celina': 'C', 'Darek': 'C', 'Ewa': 'I'}}
V2 = {'ocena zgłoszenia': {'Darek': 'R', 'Bartek': 'R', 'Ala': 'A'}, 'ogłoszenie incydentu': {'Darek': 'R', 'Bartek': 'R', 'Ala': 'A', 'Ewa': 'I'}, 'izolacja serwera': {'Celina': 'R', 'Bartek': 'R', 'Ala': 'A', 'Darek': 'C'},
      'zabezpieczenie dowodów': {'Darek': 'R', 'Celina': 'R', 'Ala': 'A'}, 'wymiana sekretów': {'Celina': 'R', 'Bartek': 'R', 'Ala': 'A'}, 'decyzja o wyłączeniu usługi': {'Ala': 'R', 'Ewa': 'A', 'Celina': 'C'},
      'zgłoszenie do urzędu': {'Ala': 'R', 'Darek': 'R', 'Ewa': 'A', 'Filip': 'C'}, 'wiadomość do klientów': {'Gosia': 'R', 'Ala': 'R', 'Ewa': 'A', 'Filip': 'C'}, 'odtworzenie z kopii': {'Celina': 'R', 'Bartek': 'R', 'Ala': 'A'},
      'przegląd po incydencie': {'Ala': 'R', 'Darek': 'R', 'Ewa': 'A', 'Bartek': 'C', 'Celina': 'C', 'Gosia': 'C'}}
ZASTEPCY = {'Ala': 'Darek', 'Ewa': 'Ala'}


def sprawdz(m, zast=None):
    w = {'bez_A': [], 'wiele_A': [], 'bez_R': []}
    for z, r in m.items():
        a, wy = [o for o, x in r.items() if 'A' in x], [o for o, x in r.items() if 'R' in x]
        if not a:
            w['bez_A'].append(z)
        if len(a) > 1:
            w['wiele_A'].append(z)
        if not wy:
            w['bez_R'].append(z)
    # ktoś jest nieosiągalny: które zadania nie mają wykonawcy albo osoby z prawem decyzji?
    brak = {}
    for o in OSOBY:
        x = [z for z, r in m.items() if not [p for p, v in r.items() if 'R' in v and p != o] or not [p for p, v in r.items() if 'A' in v and (p != o or (zast or {}).get(p))]]
        brak[o] = len(x)
    w['po_nieobecnosci'] = brak
    w['obciazenie'] = dict(collections.Counter(o for r in m.values() for o, v in r.items() if 'R' in v).most_common())
    return w


ZGL = [
    ('Skaner z internetu pyta o /wp-login.php', 0, 0, 0, 0), ('10 błędnych haseł jednego użytkownika, potem sukces z jego laptopa', 0, 0, 0, 0), ('Usługa nie działa przez błąd wdrożenia', 1, 0, 0, 0), ('Klucz AWS w publicznym repozytorium, brak obcego użycia', 1, 1, 0, 0),
    ('Obcy adres IP pobrał kopię bazy z e-mailami użytkowników', 1, 1, 1, 1), ('Pracownik wysłał listę 40 klientów do złej osoby', 1, 0, 1, 1), ('Szyfrowanie plików na serwerze plików', 1, 1, 1, 0), ('Zgubiony laptop z zaszyfrowanym dyskiem', 1, 0, 1, 0)]


def klasa(z):
    """(opis, szkoda lub realne zagrożenie, działanie wrogie, dane osobowe w zasięgu, ujawnienie lub utrata danych osobowych)"""
    _, szk, wr, dane, uj = z
    k = ['zdarzenie']
    if szk:
        k = ['incydent bezpieczeństwa'] if wr or dane else ['awaria']
    if uj:
        k.append('naruszenie danych osobowych')
    elif szk and dane:
        k.append('sprawdzić naruszenie danych')
    return ' + '.join(k)


OS = [('2026-12-14 08:10', 'analiza'), ('2026-12-14 08:55', 'powstrzymanie'), ('2026-12-14 10:20', 'analiza'), ('2026-12-14 11:40', 'powstrzymanie'), ('2026-12-14 13:00', 'usunięcie'), ('2026-12-14 15:30', 'odtworzenie'),
      ('2026-12-14 17:05', 'analiza'), ('2026-12-14 18:15', 'usunięcie'), ('2026-12-14 20:00', 'odtworzenie'), ('2026-12-15 09:00', 'koniec')]


def main():
    W = {'v1': sprawdz(V1), 'v2': sprawdz(V2, ZASTEPCY), 'zadan': len(V1), 'zgloszenia': [[z[0], klasa(z)] for z in ZGL]}
    cz = collections.Counter()
    for (a, f), (b, _) in zip(OS, OS[1:]):
        cz[f] += int((datetime.fromisoformat(b) - datetime.fromisoformat(a)).total_seconds() // 60)
    W['fazy_min'] = dict(cz)
    kol = {'analiza': 0, 'powstrzymanie': 1, 'usunięcie': 2, 'odtworzenie': 3}
    W['powroty'] = sum(kol[b] < kol[a] for (_, a), (_, b) in zip(OS, OS[1:]) if b in kol)
    W['os'] = [list(x) for x in OS]
    W['v2_macierz'] = [[z, *[r.get(o, '-') for o in OSOBY]] for z, r in V2.items()]
    W['osoby'] = OSOBY
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
