"""Lab 38/04: ocena dostawców usług (ankieta z dowodami) i bibliotek open source (prawdziwe dane publiczne).

Uruchomienie:  python -I ns38_04_vendor_lab.py [--json]
Biblioteki: migawka ns38_04_vendor_lab/dane.json z deps.dev i OpenSSF Scorecard (pobrana 19.12.2026 programem pobierz.py).
Dostawcy usług są zmyśleni. Wynik pomaga zadać pytania; nie jest oceną projektu ani jego autorów.
"""
import json, sys
from datetime import date
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
DZIS = date(2026, 12, 19)
PYT = ['mfa', 'szyfrowanie', 'umowa_rodo', 'zgloszenie_24h', 'kopie_test', 'raport_niezalezny', 'podwykonawcy', 'wyjscie']
NOKAUT = {'mfa', 'umowa_rodo', 'zgloszenie_24h'}
# 2 = jest dowód, 1 = tylko deklaracja, 0 = brak
DOST = {
    'Płatności A': dict(dane='tajne', zalezne=3, odp=[2, 2, 2, 2, 2, 2, 2, 2]),
    'Poczta masowa B': dict(dane='poufne', zalezne=1, odp=[0, 2, 2, 2, 2, 2, 2, 2]),
    'Wideo C': dict(dane='publiczne', zalezne=1, odp=[1, 1, 1, 1, 0, 0, 1, 1]),
    'Hosting D': dict(dane='poufne', zalezne=5, odp=[2, 2, 2, 2, 1, 2, 2, 0]),
    'Księgowość E': dict(dane='poufne', zalezne=1, odp=[1, 1, 1, 1, 1, 1, 1, 1]),
}


def dostawca(x):
    p = round(100 * sum(x['odp']) / (2 * len(PYT)))
    o = dict(zip(PYT, x['odp']))
    if x['dane'] == 'publiczne':
        return p, 'prosta umowa', []
    n = sorted(q for q in NOKAUT if o[q] == 0)
    if n:
        return p, 'STOP do naprawy', n
    bez = [q for q in PYT if o[q] == 1]
    if len(bez) > 2:
        return p, 'poproś o dowody', bez
    return p, 'zgoda z planem' if 0 in x['odp'] else 'zgoda', [q for q in PYT if o[q] < 2]


def biblioteka(d):
    w = []
    lat = (DZIS - date.fromisoformat(d['data_ostatniej'])).days / 365.25
    if lat > 2:
        w.append(f'ostatnie wydanie {lat:.0f} lat temu')
    if d['ostrzezenia']:
        w.append(f"{len(d['ostrzezenia'])} ostrz. w wersji {d['wersja']}")
    if d['wersja'] != d['najwyzsza']:
        w.append(f"najwyższa to {d['najwyzsza']}")
    if d['scorecard'] is None:
        w.append('brak oceny Scorecard')
    elif (DZIS - date.fromisoformat(d['data_oceny'])).days > 180:
        w.append(f"ocena z {d['data_oceny'][:4]} r.")
    return w


def main():
    D = json.loads((Path(__file__).with_suffix('') / 'dane.json').read_text('utf-8'))
    W = {'dostawcy': [[n, x['dane'], x['zalezne'], *dostawca(x)] for n, x in DOST.items()]}
    W['biblioteki'] = [[d['pakiet'].split(':')[1] if d['pakiet'] != 'com.github.mwiede:jsch' else 'jsch (mwiede)', d['wersja'], d['data_ostatniej'], d['scorecard'], biblioteka(d)] for d in D]
    pg = next(d for d in D if 'postgresql' in d['pakiet'])
    W['pg'] = [pg['wersja'], pg['data_ostatniej'], pg['najwyzsza'], pg['ostrzezenia']]
    W['spring'] = {k: next(d for d in D if d['pakiet'].endswith(':spring-boot'))['testy'].get(k) for k in ('Maintained', 'Code-Review')}
    # koncentracja: ile usług staje, gdy zniknie jeden dostawca
    W['koncentracja'] = max(((x['zalezne'], n) for n, x in DOST.items()))
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
