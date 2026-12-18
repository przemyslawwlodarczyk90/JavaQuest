"""Lab 33/03: sześć zgłoszeń naraz — waga, kolejność i eskalacja, a potem ponowna ocena po nowych faktach.

Uruchomienie:  python -I ns33_03_triage_lab.py [--json]
Skala jest przykładem dla JavaQuest. Kolejność pracy zależy od wpływu, pilności i pewności, a nie od kolejności zgłoszeń.
"""
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
# wpływ 0–4: dane, dostępność, zasięg, uprawnienia; trwa: szkoda rośnie teraz; pewność 0–1
Z = [
    ('Z1', '09:00', 'Strona działa wolno, CPU bazy 90%', dict(dane=0, dostep=2, zasieg=2, upr=0), True, .9), ('Z2', '09:02', 'Klient widzi zamówienie innej osoby', dict(dane=3, dostep=0, zasieg=3, upr=1), True, .8),
    ('Z3', '09:03', 'Antywirus usunął plik na laptopie', dict(dane=0, dostep=0, zasieg=1, upr=1), False, .9), ('Z4', '09:05', 'Klucz wdrożeniowy w publicznym repozytorium od 6 minut', dict(dane=2, dostep=2, zasieg=3, upr=4), True, 1.0),
    ('Z5', '09:06', 'Prezes nie może zalogować się do wiki', dict(dane=0, dostep=1, zasieg=0, upr=0), False, 1.0), ('Z6', '09:07', 'Logowanie administratora bazy z nowego kraju', dict(dane=4, dostep=3, zasieg=4, upr=4), True, .5)]
NOWE = {'Z1': (dict(dane=3, dostep=3, zasieg=3, upr=3), True, .9, 'zapytania pochodzą z konta administratora z Z6'), 'Z4': (dict(dane=0, dostep=0, zasieg=1, upr=1), False, 1.0, 'klucz odwołano o 09:11; audyt nie pokazuje użycia'), 'Z6': (dict(dane=4, dostep=3, zasieg=4, upr=4), True, .95, 'właściciel konta jest w biurze i zaprzecza')}


def poziom(w):
    m = max(w.values())
    if m == 4 or (w['dane'] >= 3 and w['zasieg'] >= 3):
        return 'P1'
    return {3: 'P2', 2: 'P3'}.get(m, 'P4')


def punkty(w, trwa, pew):
    """Kolejność sprawdzania: duży możliwy skutek nie znika przy małej pewności."""
    return round((2 * max(w.values()) + sum(w.values()) / 4) * (1.3 if trwa else 1) * (.6 + .4 * pew), 1)


def wiersz(i, op, w, trwa, pew):
    return [i, op, poziom(w), punkty(w, trwa, pew), max(w.values()), trwa, pew]


def main():
    po = lambda x: sorted(x, key=lambda r: (-r[3], r[0]))
    A = po([wiersz(i, op, w, t, p) for i, _, op, w, t, p in Z])
    B = po([wiersz(i, op, *(NOWE[i][:3] if i in NOWE else (w, t, p))) for i, _, op, w, t, p in Z])
    W = {'pierwsza': A, 'druga': B, 'nowe': {k: v[3] for k, v in NOWE.items()}}
    naiw = sorted(([i, round(max(w.values()) * p, 1)] for i, _, _, w, _, p in Z), key=lambda r: (-r[1], r[0]))
    W['naiwna'] = naiw                                  # wpływ × pewność spycha Z6 w dół
    # dwie osoby, pierwsze sprawdzenie trwa 10 minut: kiedy każde zgłoszenie zostanie podjęte?
    pod = lambda kol: {i: 10 * (n // 2) for n, i in enumerate(kol)}
    W['start_fifo'], W['start_waga'] = pod([z[0] for z in Z]), pod([a[0] for a in A])
    W['poziomy'] = {p: [x[0] for x in A if x[2] == p] for p in ('P1', 'P2', 'P3', 'P4')}
    W['poziomy2'] = {p: [x[0] for x in B if x[2] == p] for p in ('P1', 'P2', 'P3', 'P4')}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
