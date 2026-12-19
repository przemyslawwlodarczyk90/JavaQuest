"""Lab 39/04: co jest w paczce wydania, a czego nie ma w repozytorium, i ocena pięciu zależności Javy.

Uruchomienie:  python -I ns39_04_xz_lab.py [--json]           (zapisany wynik z 19.12.2026)
Od nowa:       LAB_XZ=katalog python -I ns39_04_xz_lab.py --zapisz
Katalog zawiera publiczne archiwa BEZPIECZNYCH wersji: xz 5.6.4 (dist.tar.gz i repo.tar.gz), gson 2.13.2
(gson-src.jar i gson-repo.tar.gz) oraz build-to-host.m4 z projektu gnulib (bth-gnulib.m4).
Nie pobieraj 5.6.0 ani 5.6.1. Program tylko porównuje pliki, niczego z archiwów nie uruchamia.
"""
import json, os, pathlib, sys, tarfile, zipfile

sys.stdout.reconfigure(encoding='utf-8')
DANE = pathlib.Path(__file__).with_name('ns39_04_xz_lab') / 'dane.json'
# OpenSSF Scorecard (api.scorecard.dev) i historia git z 12 miesięcy do 19.12.2026, bez botów i scaleń:
# wynik, Code-Review, Branch-Protection, commity, osoby, udział najaktywniejszej osoby w %
ZALEZNOSCI = {'pgjdbc': [8.1, 6, 3, 358, 21, 43], 'jackson-databind': [7.8, 0, 3, 1263, 65, 81], 'hibernate-orm': [7.2, 2, 4, 3676, 153, 38],
              'flyway': [4.8, 0, 0, 43, 3, 93], 'lombok': [3.6, 0, 0, 94, 15, 47], 'xz (do porównania)': [5.8, 0, 0, 221, 16, 89]}


def tar(p):
    with tarfile.open(p) as t:
        return {m.name.split('/', 1)[1]: t.extractfile(m).read().replace(b'\r', b'') for m in t if m.isfile()}


def porownaj(repo, paczka):
    return {'repo': len(repo), 'paczka': len(paczka), 'tylko_paczka': sorted(set(paczka) - set(repo)), 'tylko_repo': sorted(set(repo) - set(paczka)),
            'zmienione': sorted(k for k in repo if k in paczka and repo[k] != paczka[k])}


def policz(k):
    r, d = tar(k / 'repo.tar.gz'), tar(k / 'dist.tar.gz')
    x = porownaj(r, d)
    nowe = x.pop('tylko_paczka')
    x |= {'nowe_pliki': len(nowe), 'nowe_wiersze': sum(d[n].count(b'\n') for n in nowe), 'nowe_m4': sum(n.endswith('.m4') for n in nowe),
          'configure': d['configure'].count(b'\n'), 'probki_testowe': sum(n.startswith('tests/files/') and n.endswith(('.xz', '.lzma', '.lz')) for n in r)}
    a, b = ((p.splitlines()) for p in (d['m4/build-to-host.m4'], (k / 'bth-gnulib.m4').read_bytes().replace(b'\r', b'')))
    x['build_to_host'] = {'wiersze': len(a), 'rozne': [i + 1 for i, (p, q) in enumerate(zip(a, b)) if p != q], 'ta_sama_dlugosc': len(a) == len(b)}
    p = 'gson/src/main/java/'
    g = {n[len(p):]: v for n, v in tar(k / 'gson-repo.tar.gz').items() if n.startswith(p)}
    with zipfile.ZipFile(k / 'gson-src.jar') as z:
        j = {n: z.read(n).replace(b'\r', b'') for n in z.namelist() if n.endswith('.java')}
    return {'xz': x, 'gson': porownaj(g, j)}


def main():
    if os.environ.get('LAB_XZ') and '--zapisz' in sys.argv:
        DANE.write_text(json.dumps(policz(pathlib.Path(os.environ['LAB_XZ'])), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    W = json.loads(DANE.read_text(encoding='utf-8')) | {'zaleznosci': ZALEZNOSCI, 'ssh': {'przed': 0.299, 'po': 0.807}}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
