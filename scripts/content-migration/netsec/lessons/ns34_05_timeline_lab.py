"""Lab 34/05: jedna oś czasu z logów, systemu plików i sieci. Wylicz błąd zegara ze wspólnych zdarzeń, popraw czas i skróć oś do ważnych wierszy.

Uruchomienie:  python -I ns34_05_timeline_lab.py [--json]
Dane: ns34_05_timeline_lab/zdarzenia.csv, 133 zdarzenia z publicznego przypadku szkoleniowego „Stolen Szechuan Sauce” (DFIR Madness).
Czas w pliku jest surowy. Skrypt przygotuj.py pokazuje, jak plik powstał z oryginałów.
"""
import csv, json, statistics, sys
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
T = datetime.fromisoformat
iso = lambda t: t.isoformat(timespec='milliseconds')

# to samo zdarzenie widziane przez serwer i przez sieć: (fragment opisu serwera, które wystąpienie, fragment sieci, które)
PARY = [('logowanie RDP', 2, 'połączenie 194.61.24.102 -> DC01:3389', 0), ('logowanie RDP', 3, 'połączenie 194.61.24.102 -> DC01:3389', 1), ('sesja rozłączona', 0, 'ostatni pakiet 194.61.24.102', 0),
        ('logowanie RDP', 4, 'połączenie 194.61.24.102 -> DC01:3389', 2), ('sesja rozłączona', 1, 'ostatni pakiet 194.61.24.102', 1)]


def main():
    with open(Path(__file__).with_suffix('') / 'zdarzenia.csv', encoding='utf-8') as f:
        Z = [{'t': T(r['czas_surowy_utc']), 'zrodlo': r['zrodlo'], 'host': r['host'], 'opis': r['opis']} for r in csv.DictReader(f)]
    W = {'zdarzen': len(Z), 'zrodla': dict(Counter(z['zrodlo'] for z in Z))}
    znajdz = lambda frag, n: [z for z in Z if frag in z['opis']][n]
    # 1. błąd zegara: serwer minus sieć
    R = []
    for a, i, b, j in PARY:
        s, p = znajdz(a, i - 1 if 'logowanie' in a else i), znajdz(b, j)
        R.append([iso(s['t'])[11:], iso(p['t'])[11:], round((s['t'] - p['t']).total_seconds(), 3), a])
    W['pary'] = R
    blad = round(statistics.median(x[2] for x in R) / 60) * 60
    W['blad_s'], W['rozrzut_s'] = blad, round(max(x[2] for x in R) - min(x[2] for x in R), 3)
    # 2. surowa oś: ile skutków wyprzedza przyczynę?
    pob, plik = znajdz('odebrano 7373', 0), znajdz('nowa nazwa coreupdater.exe', 0)
    W['pobranie'] = {'siec': iso(pob['t'])[11:], 'plik_surowo': iso(plik['t'])[11:], 'plik_po_korekcie': iso(plik['t'] - timedelta(seconds=blad))[11:], 'roznica_s': round((plik['t'] - timedelta(seconds=blad) - pob['t']).total_seconds(), 3)}
    for z in Z:
        z['p'] = z['t'] - timedelta(seconds=blad) if z['host'] == 'DC01' else z['t']
    Z.sort(key=lambda z: z['p'])
    # 3. data, która leży daleko od reszty
    W['odstajace'] = [[z['zrodlo'], iso(z['t']), z['opis']] for z in Z if z['p'] < T('2020-09-19T02:00')]
    # 4. scalenie powtórzeń
    O = []
    for z in Z:
        if O and O[-1]['opis'] == z['opis'] and z['p'] - O[-1]['do'] < timedelta(seconds=5):
            O[-1]['ile'] += 1
            O[-1]['do'] = z['p']
        else:
            O.append({**z, 'do': z['p'], 'ile': 1})
    W['po_scaleniu'] = len(O)
    W['os'] = [[iso(z['p'])[11:19], z['zrodlo'], (f"{z['ile']}× " if z['ile'] > 1 else '') + z['opis'].replace('194.61.24.102', '194.61.24[.]102').replace('203.78.103.109', '203.78.103[.]109')] for z in O if z['zrodlo'] != 'MFT $SI']
    # 5. okno wokół punktu zwrotnego
    os_ = znajdz('nowa usługa coreupdater', 0)['p']
    W['okno_5min'] = sum(abs(z['p'] - os_) <= timedelta(minutes=5) for z in O)
    zip1, zip2 = znajdz('nowa nazwa Secret.zip', 0)['p'], znajdz('skasowano Secret.zip', 0)['p']
    W['zip'] = {'od': iso(zip1)[11:19], 'do': iso(zip2)[11:19], 'sesje': [z['opis'] for z in O if z['opis'].startswith('połączenie') and z['p'] < zip1 and 'DC01' in z['opis'] and any(k['opis'].startswith('ostatni pakiet') and z['opis'].split(', ')[0][11:] in k['opis'] and iso(z['p'])[11:19] in k['opis'] and k['p'] > zip2 for k in O)]}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
