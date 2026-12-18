"""Lab 33/04: playbook „wyciek klucza AWS” jako graf kroków — kolejność, ścieżka krytyczna i dwa błędne warianty.

Uruchomienie:  python -I ns33_04_playbook_lab.py [--json]
Mała symulacja: klucz z repozytorium, dwie działające usługi, oszust wykonujący działania co kilka minut. Nie łączy się z AWS.
"""
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
# krok: (czas w min, zależności, kto)
KROKI = {'potwierdź klucz i konto': (2, [], 'dyżurny'), 'zapisz zakres uprawnień': (3, ['potwierdź klucz i konto'], 'chmura'), 'wyłącz klucz': (1, ['potwierdź klucz i konto'], 'chmura'), 'wydaj nowe dane usługom': (8, ['potwierdź klucz i konto'], 'programista'),
         'zabezpiecz CloudTrail': (4, ['potwierdź klucz i konto'], 'bezpieczeństwo'), 'znajdź działania klucza': (12, ['zabezpiecz CloudTrail'], 'bezpieczeństwo'), 'usuń obce role i klucze': (6, ['znajdź działania klucza', 'zapisz zakres uprawnień'], 'chmura'),
         'test usług': (4, ['wydaj nowe dane usługom', 'wyłącz klucz'], 'programista'), 'oceń dane i obowiązki': (10, ['znajdź działania klucza'], 'prawnik'), 'usuń klucz z historii i procesu': (15, ['wyłącz klucz'], 'programista'), 'kontrola po 24 h': (5, ['usuń obce role i klucze', 'test usług', 'oceń dane i obowiązki'], 'dyżurny')}


def harmonogram(k):
    st, kon = {}, {}
    while len(kon) < len(k):
        dalej = [n for n, (_, z, _) in k.items() if n not in kon and all(x in kon for x in z)]
        if not dalej:
            raise ValueError('cykl albo nieznana zależność')
        for n in dalej:
            st[n] = max([kon[x] for x in k[n][1]], default=0)
            kon[n] = st[n] + k[n][0]
    return st, kon


def sciezka(k, kon):
    n = max(kon, key=kon.get)
    w = [n]
    while k[n][1]:
        n = max(k[n][1], key=kon.get)
        w.append(n)
    return w[::-1]


OSZUST = [(4, 'ListBuckets'), (7, 'GetObject × 40'), (11, 'CreateAccessKey dla serwis-kopii'), (16, 'PutUserPolicy'), (22, 'GetObject × 900'), (31, 'RunInstances × 20')]


def symuluj(wylaczenie, nowe_gotowe, czysci_obce):
    """Po utworzeniu drugiego klucza oszust działa dalej, dopóki ktoś go nie usunie."""
    dz = [(t, a) for t, a in OSZUST if t < wylaczenie or (wylaczenie > 11 and (czysci_obce is None or t < czysci_obce))]
    return {'dzialania': [a for _, a in dz], 'ostatnie': dz[-1][0] if dz else None, 'przerwa_min': max(0, nowe_gotowe - wylaczenie)}


def main():
    st, kon = harmonogram(KROKI)
    W = {'plan': [[n, st[n], kon[n], KROKI[n][2]] for n in sorted(KROKI, key=lambda x: (st[x], kon[x]))], 'koniec': max(kon.values()), 'suma_pracy': sum(v[0] for v in KROKI.values()), 'krytyczna': sciezka(KROKI, kon)}
    W['warianty'] = {'najpierw usuwamy commit, klucz po 35 min': symuluj(35, 8, None), 'najpierw nowe klucze, wyłączenie po 14 min': symuluj(14, 8, None), 'wyłączenie po 14 min + usunięcie obcych kluczy po 25': symuluj(14, 8, 25), 'playbook: wyłączenie po 3 min': symuluj(3, 10, 25)}
    z = {**KROKI, 'wyłącz klucz': (1, ['test usług'], 'chmura')}
    try:
        harmonogram(z)
        W['cykl'] = False
    except ValueError as e:
        W['cykl'] = str(e)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
