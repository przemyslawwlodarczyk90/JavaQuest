"""Lab 33/08: odchodzący programista i repozytoria — zbadaj fakty w logach Git, tożsamości, proxy i USB.

Uruchomienie:  python -I ns33_08_insider_lab.py [--json | --csv plik]
Dane są syntetyczne (ziarno 3308). Osoby i zdarzenia są zmyślone. Celem jest ocena zachowania, a nie tworzenie rankingu pracowników.
"""
import csv, json, random, statistics, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
D = datetime(2026, 12, 18)
OS = ['d%02d' % i for i in range(1, 21)]
REPO = ['r%02d' % i for i in range(1, 61)]
WYP = D - timedelta(days=12)            # d07 składa wypowiedzenie; kadry informują IT tego samego dnia


def dane():
    R, Z = random.Random(3308), []
    moje = {o: R.sample(REPO, 5) for o in OS}

    def z(t, zr, o, akcja, cel, mb=0, urz=None, uw=''):
        Z.append({'czas': t, 'zrodlo': zr, 'osoba': o, 'akcja': akcja, 'cel': cel, 'mb': mb, 'urzadzenie': urz or 'LAP-' + o, 'uwaga': uw})
    for d in range(-45, 0):
        dz = D + timedelta(days=d)
        if dz.weekday() > 4:
            continue
        for o in OS:
            for r in R.sample(moje[o], R.randint(0, 2)):
                z(dz + timedelta(hours=R.randint(8, 16), minutes=R.randint(0, 59)), 'git', o, 'fetch', r, R.randint(1, 30))
            if R.random() < .15:
                z(dz + timedelta(hours=R.randint(9, 15)), 'proxy', o, 'wysyłka', 'dysk.firma.example', R.randint(1, 60))
        if R.random() < .12:                    # zwykłe, rzadkie klonowanie innego repozytorium
            o = R.choice(OS)
            z(dz + timedelta(hours=11), 'git', o, 'clone', R.choice(REPO), R.randint(30, 200))
    # uczciwe odstępstwa
    for i, r in enumerate(REPO[:24]):
        z(D - timedelta(days=21) + timedelta(hours=10, minutes=3 * i), 'git', 'd15', 'clone', r, 90, uw='zgłoszenie SEC-118: przegląd zależności')
    z(D - timedelta(days=9) + timedelta(hours=13), 'usb', 'd03', 'kopia', 'prezentacja-targi', 700, uw='nośnik firmowy, zgoda')
    # d07: po wypowiedzeniu, ostatniego dnia wieczorem
    t = D - timedelta(days=2) + timedelta(hours=19, minutes=10)
    for i, r in enumerate(REPO[5:43]):
        z(t + timedelta(minutes=i), 'git', 'd07', 'clone', r, R.randint(40, 160))
    z(t + timedelta(minutes=47), 'idp', 'd07', 'nowe hasło aplikacji', 'git-desktop')
    z(t + timedelta(minutes=58), 'proxy', 'd07', 'wysyłka', 'prywatny-dysk.example', 3100)
    z(D - timedelta(hours=9), 'idp', 'd07', 'konto wyłączone', 'koniec umowy 15:00')
    z(D - timedelta(hours=3), 'git', 'd07', 'fetch', 'r10', 22, urz='NIEZNANE', uw='hasło aplikacji git-desktop')
    Z = [x for x in Z if not (x['osoba'] == 'd07' and x['uwaga'] == '' and x['zrodlo'] in ('git', 'proxy') and x['czas'] > D - timedelta(hours=9))]
    return sorted(Z, key=lambda x: x['czas']), moje


def main():
    Z, moje = dane()
    if '--csv' in sys.argv:
        with open(sys.argv[sys.argv.index('--csv') + 1], 'w', newline='', encoding='utf-8') as f:
            w = csv.DictWriter(f, Z[0])
            w.writeheader()
            w.writerows(Z)
        return
    # dzienna liczba różnych repozytoriów na osobę
    dni = {}
    for x in Z:
        if x['zrodlo'] == 'git':
            dni.setdefault((x['osoba'], x['czas'].date()), set()).add(x['cel'])
    W = {'zdarzen': len(Z), 'mediana': statistics.median(len(v) for v in dni.values())}
    W['najwiecej'] = [[o, str(d)[5:], len(v)] for (o, d), v in sorted(dni.items(), key=lambda x: -len(x[1]))[:4]]
    d7 = [x for x in Z if x['osoba'] == 'd07' and x['czas'] > D - timedelta(days=3)]
    kl = [x for x in d7 if x['akcja'] == 'clone']
    W['klony'] = {'ile': len(kl), 'spoza_pracy': len({x['cel'] for x in kl} - set(moje['d07'])), 'mb': sum(x['mb'] for x in kl), 'od': kl[0]['czas'].strftime('%d.%m %H:%M'), 'do': kl[-1]['czas'].strftime('%H:%M')}
    W['os'] = [[x['czas'].strftime('%d.%m %H:%M'), x['zrodlo'], x['akcja'], x['cel'], x['mb'], x['urzadzenie']] for x in d7 if x['akcja'] not in ('clone', 'fetch') or x['urzadzenie'] == 'NIEZNANE']
    W['po_wylaczeniu'] = sum(x['osoba'] == 'd07' and x['czas'] > D - timedelta(hours=9) for x in Z)
    REG = {'≥ 20 repozytoriów dziennie': {o for (o, _), v in dni.items() if len(v) >= 20}, 'jakikolwiek USB': {x['osoba'] for x in Z if x['zrodlo'] == 'usb'}, 'osoba odchodzi z firmy': {'d07', 'd12', 'd19'}, 'masowe klonowanie bez zgłoszenia': {o for (o, dz), v in dni.items() if len(v) >= 20 and not any(x['uwaga'].startswith('zgłoszenie') for x in Z if x['osoba'] == o and x['czas'].date() == dz)},
           'użycie po wyłączeniu konta': {x['osoba'] for x in Z if x['czas'] > D - timedelta(hours=9) and x['osoba'] == 'd07'}}
    W['reguly'] = [[n, sorted(v)] for n, v in REG.items()]
    W['wykonane_mb'] = next(x['mb'] for x in d7 if x['cel'] == 'prywatny-dysk.example')
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
