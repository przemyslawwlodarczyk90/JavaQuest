"""Lab 34/10 (Boss): całe śledztwo na publicznym przypadku „Stolen Szechuan Sauce” (DFIR Madness, case001).

Uruchomienie:  python -I ns34_10_boss_lab.py [--json]     (spoiler: program wypisuje odpowiedzi)
Do samodzielnej pracy wystarczy ns34_10_boss_lab/dowody.csv: 696 wierszy z ruchu, logów, $MFT, dziennika USN, rejestru i pamięci dwóch komputerów.
Czas w pliku jest surowy. Plik powstał programem przygotuj.py z oryginalnych dowodów.
"""
import csv, json, re, sys
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
T = datetime.fromisoformat
g = lambda t: t.strftime('%H:%M:%S')


def main():
    with open(Path(__file__).with_suffix('') / 'dowody.csv', encoding='utf-8') as f:
        Z = [dict(t=T(r['czas_surowy_utc']), z=r['zrodlo'], h=r['host'], o=r['opis']) for r in csv.DictReader(f)]
    W = {'wierszy': len(Z), 'zrodla': dict(Counter(x['z'] for x in Z))}
    w = lambda frag, h=None: [x for x in Z if frag in x['o'] and h in (None, x['h'])]

    # 1. zegary: ten sam fakt w sieci i na komputerze
    start = lambda h, p: next(x for x in w(f'początek sesji {h}:{p}'))['t']
    pary = {'DC01': [(w('nowa nazwa coreupdater.exe')[0]['t'], w('pobrany plik coreupdater.exe -> DC01')[0]['t']), (w('start procesu coreupdater', 'DC01')[0]['t'], start('DC01', 62613))],
            'DESKTOP': [(w('start procesu coreupdater', 'DESKTOP')[0]['t'], start('DESKTOP', 50875)), (w('powershell.exe PID 3316 rodzic')[0]['t'], start('DESKTOP', 50972))]}
    W['pary'] = {h: [[g(a), g(b), round((a - b).total_seconds())] for a, b in p] for h, p in pary.items()}
    kor = {h: 3600 * round(sum(x[2] for x in p) / len(p) / 3600) for h, p in W['pary'].items()}
    W['korekta'] = kor
    for x in Z:
        x['p'] = x['t'] - timedelta(seconds=kor.get(x['h'], 0))
    c = lambda frag, h=None, i=0: g(w(frag, h)[i]['p'])

    # 2. ten sam plik w czterech miejscach: dwa pobrania i dwa dyski
    W['pliki'] = [[g(x['p']), *re.search(r'-> (\w+), (\d+) bajtów, MD5 (\w+)', x['o']).groups()] for x in w('pobrany plik')]

    W['na_dysku'] = [[x['h'], x['o'][-32:]] for x in Z if x['z'] == 'AUTORUNS']

    # 3. przebieg
    W['os'] = [[c('pierwsza z 29309'), 'skan RDP'], [c('logowanie RDP', 'DC01'), 'pierwsze udane logowanie RDP'], [g(start('DC01', 62414)), 'pierwsza sesja C2 z DC01'],
               [c('usługa coreupdater', 'DC01'), 'usługa na DC01'], [c('klucz Run', 'DC01'), 'klucz Run na DC01'], [c('Szechuan Sauce.lnk'), 'otwarto przepis'], [c('nowa nazwa Secret.zip'), 'Secret.zip'], [c('skasowano Secret.zip'), 'usunięto Secret.zip'],
               [c('DC01 -> DESKTOP:3389'), 'RDP z DC01 do DESKTOP'], [c('zmiana dat'), 'cofnięto daty Beth_Secret.txt'], [g(start('DESKTOP', 50875)), 'sesja C2 z DESKTOP'], [c('usługa coreupdater', 'DESKTOP'), 'usługa na DESKTOP'], [c('klucz Run', 'DESKTOP'), 'klucz Run na DESKTOP']]

    # 4. wyniesienie: ile bajtów wysłano w oknie?
    B = []
    for x in w('', 'sieć'):
        if x['z'] == 'C2 BAJTY':
            h, p, n = re.match(r'(\w+):(\d+) wysłał (\d+)', x['o']).groups()
            B.append((x['t'], h, int(p), int(n)))
    z1, z2 = (w(f + ' Secret.zip')[0]['p'] for f in ('nowa nazwa', 'skasowano'))
    W['zip'] = {'okno_s': round((z2 - z1).total_seconds()), 'pliki_b': sum(int(re.search(r'(\d+) bajt', x['o'])[1]) for x in w('FileShare')), 'wyslano_b': sum(n for t, h, p, n in B if h == 'DC01' and z1 <= t <= z2)}
    t, h, p, n = max((b for b in B if b[1] == 'DESKTOP'), key=lambda b: b[3])
    reszta = sorted(b[3] for b in B if b[1] == 'DESKTOP')[-2]
    W['loot'] = {'czas': g(t), 'bajty': n, 'druga_najwieksza': reszta, 'razem_desktop': sum(b[3] for b in B if b[1] == 'DESKTOP')}

    # 5. logowanie, które uruchomiło program napastnika
    W['logowanie'] = [[c('explorer.exe PID 5896'), 'pulpit użytkownika ricksanchez'], [c('powershell.exe PID 508'), 'PowerShell z klucza Run'], [c('powershell.exe PID 3316 rodzic'), 'drugi PowerShell, PID 3316'], [g(start('DESKTOP', 50972)), 'nowa sesja do 203.78.103[.]109'], [c('FTK Imager.exe', 'DESKTOP'), 'FTK Imager']]
    W['obszary'] = {f"{h} {p}": sorted({int(re.search(r'(\d+) stron', x['o'])[1]) for x in w('obszar RWX', h) if p in x['o']}) for h, p in (('DC01', 'spoolsv'), ('DESKTOP', 'powershell'), ('DESKTOP', 'spoolsv'))}

    # 6. ostatni kontakt: trzy różne odpowiedzi
    kon = w('koniec zapisu ruchu')[0]['t']
    W['ostatni'] = {'koniec_rdp': g(max(x['t'] for x in w('ostatni pakiet 194.61'))), 'otwarte': [[re.search(r'sesja (\w+:\d+)', x['o'])[1], g(x['t'])] for x in w('nadal otwarta')], 'koniec_zapisu': g(kon)}

    # 7. trzy plany naprawy: co zostaje napastnikowi?
    DROGI = ['hasło Administrator', 'RDP z Internetu', 'DC01: usługa', 'DC01: klucz Run', 'DC01: sesja w pamięci', 'DESKTOP: usługa', 'DESKTOP: klucz Run', 'DESKTOP: sesje w pamięci']
    PLANY = {'A: usuń usługę i plik z DC01, zamknij RDP': {'RDP z Internetu', 'DC01: usługa'},
             'B: A + to samo na DESKTOP + restart obu': {'RDP z Internetu', 'DC01: usługa', 'DESKTOP: usługa', 'DC01: sesja w pamięci', 'DESKTOP: sesje w pamięci'},
             'C: izolacja, dowody, nowe systemy, nowe hasła domeny': set(DROGI)}
    W['plany'] = {k: [d for d in DROGI if d not in v] for k, v in PLANY.items()}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
