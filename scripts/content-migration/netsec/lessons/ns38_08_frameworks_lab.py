"""Lab 38/08: jeden zestaw dowodów z repozytorium i CI dla ISO 27001, SOC 2 i PCI DSS.

Uruchomienie:  python -I ns38_08_frameworks_lab.py [--json]
Tworzy w katalogu tymczasowym prawdziwe repozytorium Git z 60 zmianami z jednego kwartału, czyta je przez `git log` i ocenia.
Zmiany, osoby i wyniki CI są zmyślone. Potrzebny jest git.
"""
import hashlib, json, os, random, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding='utf-8')
START = datetime(2026, 9, 1, 8, tzinfo=timezone.utc)
OSOBY = ['Bartek', 'Celina', 'Darek']
# numer zmiany -> rodzaj odstępstwa
ODST = {7: 'sam', 19: 'brak', 23: 'testy', 38: 'sam', 44: 'sbom', 52: 'brak'}


def git(kat, *a, dane=None):
    sr = {**os.environ, 'GIT_CONFIG_GLOBAL': os.devnull, 'GIT_CONFIG_NOSYSTEM': '1'}
    return subprocess.run(['git', '-C', kat, *a], input=dane, capture_output=True, check=True, env=sr).stdout.decode('utf-8')


def buduj(kat):
    los, t = random.Random(3808), START
    git(kat, 'init', '-q', '-b', 'main')
    strum = b''
    for n in range(1, 61):
        t += timedelta(hours=los.randint(20, 48))
        autor = los.choice(OSOBY)
        inny = los.choice([o for o in OSOBY if o != autor])
        o = ODST.get(n)
        stopka = [f'Zmiana: JQ-{100 + n}']
        if o != 'brak':
            stopka.append('Przeglad: ' + (autor if o == 'sam' else inny))
        stopka.append('Testy: ' + ('blad' if o == 'testy' else 'ok'))
        if o != 'sbom':
            stopka.append('SBOM: sha256-' + hashlib.sha256(str(n).encode()).hexdigest()[:16])
        op = (f'Zmiana {n}\n\n' + '\n'.join(stopka) + '\n').encode()
        tresc = f'wersja {n}\n'.encode()
        strum += (f'commit refs/heads/main\ncommitter {autor} <{autor.lower()}@studio.example> {int(t.timestamp())} +0000\ndata {len(op)}\n').encode() + op + (f'M 644 inline app.txt\ndata {len(tresc)}\n').encode() + tresc
    git(kat, 'fast-import', '--quiet', dane=strum)


def czytaj(kat):
    pola = '%H%x1f%an%x1f%cI%x1f%(trailers:key=Zmiana,valueonly,separator=%x2C)%x1f%(trailers:key=Przeglad,valueonly,separator=%x2C)%x1f%(trailers:key=Testy,valueonly,separator=%x2C)%x1f%(trailers:key=SBOM,valueonly,separator=%x2C)'
    for l in git(kat, 'log', '--reverse', '--format=' + pola).splitlines():
        yield dict(zip(('sha', 'autor', 'czas', 'zmiana', 'przeglad', 'testy', 'sbom'), l.split('\x1f')))


KONTROLE = {
    'niezależny przegląd': lambda z: bool(z['przeglad']) and z['przeglad'] != z['autor'],
    'testy przed wydaniem': lambda z: z['testy'] == 'ok',
    'SBOM wydania': lambda z: bool(z['sbom']),
}


def main():
    W = {}
    with tempfile.TemporaryDirectory() as kat:
        buduj(kat)
        zm = list(czytaj(kat))
    W['zmian'] = len(zm)
    W['okres'] = [zm[0]['czas'][:10], zm[-1]['czas'][:10]]
    W['kwartal'] = {n: [sum(f(z) for z in zm), [z['zmiana'] for z in zm if not f(z)]] for n, f in KONTROLE.items()}
    W['ostatnia'] = {n: bool(f(zm[-1])) for n, f in KONTROLE.items()}
    zle = {z['zmiana'] for z in zm if not all(f(z) for f in KONTROLE.values())}
    W['zmiany_z_odstepstwem'] = len(zle)
    # szansa, że losowa próbka nie trafi na żadne odstępstwo
    W['probka'] = {}
    for k in (5, 10, 25):
        p = 1.0
        for i in range(k):
            p *= (len(zm) - len(zle) - i) / (len(zm) - i)
        W['probka'][str(k)] = round(p * 100, 1)
    paczka = json.dumps(zm, ensure_ascii=False, sort_keys=True).encode()
    zmieniona = json.dumps([{**z, 'przeglad': 'Celina'} if z['zmiana'] == 'JQ-119' else z for z in zm], ensure_ascii=False, sort_keys=True).encode()
    W['skrot'] = [hashlib.sha256(x).hexdigest()[:16] for x in (paczka, zmieniona)]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
