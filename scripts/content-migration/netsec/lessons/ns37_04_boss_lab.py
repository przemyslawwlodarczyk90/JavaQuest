"""Lab 37/04 (Boss): ćwiczenie purple team dla scenariusza ransomware — pięć rund na tym samym katalogu.

Uruchomienie:  python -I ns37_04_boss_lab.py [--json]
Symulator jest nieszkodliwy: działa tylko w katalogu tymczasowym, który sam utworzył, i jedynie ZMIENIA NAZWY plików testowych. Niczego nie szyfruje.
Obrona to prawdziwy czujnik (odczyt katalogu co 10 ms) i prawdziwe zatrzymanie procesu. Liczby zależą trochę od komputera.
"""
import hashlib, json, os, random, shutil, subprocess, sys, tempfile, time
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
PLIKOW = 300
SYM = r'''
import os, random, sys, time
from pathlib import Path
k, przerwa, losowo, kopie = Path(sys.argv[1]).resolve(), float(sys.argv[2]), sys.argv[3] == '1', sys.argv[4]
assert (k / 'TO_JEST_KATALOG_LABU').exists()                  # bez znacznika labu nic nie rób
if kopie != '-':                                              # próba usunięcia kopii (T1490)
    for p in Path(kopie).resolve().glob('*.kopia'):
        try: p.unlink()
        except OSError: pass
L = sorted(p for p in k.iterdir() if p.suffix == '.txt')
if losowo: random.Random(37).shuffle(L)
for p in L:
    p.rename(p.with_suffix('.locked')); time.sleep(przerwa)   # tylko zmiana nazwy (T1486, symulacja)
(k / 'PRZECZYTAJ.info').write_text('znacznik labu')
'''
UCZCIWY = r'''
import sys, time
from pathlib import Path
for i, p in enumerate(sorted(Path(sys.argv[1]).glob('zdjecie*.txt'))): p.rename(p.with_name(f'wakacje{i:03}.txt')); time.sleep(0.002)
'''


def przygotuj(k, kanarki):
    (k / 'dane').mkdir(parents=True)
    (k / 'dane/TO_JEST_KATALOG_LABU').write_text('')
    (k / 'kopie').mkdir()
    for i in range(PLIKOW):
        (k / f'dane/umowa{i:03}.txt').write_text(f'treść {i}', 'utf-8')
    for n in (['_000_wzor.txt', 'mmm_wzor.txt', 'zzz_wzor.txt'] if kanarki else []):
        (k / 'dane' / n).write_text('plik pułapka', 'utf-8')


def kopia(k, gdzie):
    for p in (k / 'dane').glob('umowa*.txt'):
        (gdzie / (p.name + '.kopia')).write_bytes(p.read_bytes())


def runda(nazwa, przerwa, losowo, tempo, kanarki, osobna_kopia):
    k = Path(tempfile.mkdtemp(prefix='purple37b'))
    sejf = Path(tempfile.mkdtemp(prefix='purple37s'))           # „osobne konto”: symulator nie zna tej ścieżki
    try:
        przygotuj(k, kanarki)
        gdzie = sejf if osobna_kopia else k / 'kopie'
        kopia(k, gdzie)
        pul = {p.name for p in (k / 'dane').glob('*wzor.txt')}
        p = subprocess.Popen([sys.executable, '-I', '-c', SYM, str(k / 'dane'), str(przerwa), str(int(losowo)), str(k / 'kopie')])
        t0, hist, powod = None, [], None
        while p.poll() is None:
            N = os.listdir(k / 'dane')
            zm = sum(n.endswith('.locked') for n in N)
            t = time.perf_counter()
            if zm and t0 is None:
                t0 = t
            hist.append((t, zm))
            if kanarki and not pul <= set(N):
                powod = 'plik pułapka'
            elif tempo and zm - next((z for c, z in hist if t - c <= 1), 0) >= tempo:
                powod = f'{tempo} zmian w sekundę'
            if powod:
                p.kill()
                p.wait()
                break
            time.sleep(0.01)
        czas = round((time.perf_counter() - t0) * 1000) if t0 else 0
        strata = sum(x.name.startswith('umowa') for x in (k / 'dane').glob('*.locked'))
        # odtworzenie z kopii i sprawdzenie skrótów
        dobre = 0
        for x in (k / 'dane').glob('umowa*.locked'):
            z = gdzie / (x.stem + '.txt.kopia')
            if z.exists():
                x.with_suffix('.txt').write_bytes(z.read_bytes())
                x.unlink()
        for i in range(PLIKOW):
            f = k / f'dane/umowa{i:03}.txt'
            dobre += f.exists() and hashlib.sha256(f.read_bytes()).digest() == hashlib.sha256(f'treść {i}'.encode()).digest()
        return {'nazwa': nazwa, 'zmienione': strata, 'ms': czas, 'powod': powod, 'po_odtworzeniu': dobre, 'kopie': len(list(gdzie.glob('*.kopia')))}
    finally:
        shutil.rmtree(k, ignore_errors=True)
        shutil.rmtree(sejf, ignore_errors=True)


def uczciwy(tempo, z_koncowka):
    k = Path(tempfile.mkdtemp(prefix='purple37u'))
    try:
        for i in range(120):
            (k / f'zdjecie{i:03}.txt').write_text('x')
        p = subprocess.Popen([sys.executable, '-I', '-c', UCZCIWY, str(k)])
        hist, alarm = [], False
        while p.poll() is None:
            t = time.perf_counter()
            N = os.listdir(k)
            zm = sum((n.endswith('.locked') if z_koncowka else not n.startswith('zdjecie')) for n in N)
            hist.append((t, zm))
            alarm |= zm - next((z for c, z in hist if t - c <= 1), 0) >= tempo
            time.sleep(0.01)
        return alarm
    finally:
        shutil.rmtree(k, ignore_errors=True)


def main():
    W = {'plikow': PLIKOW, 'rundy': [
        runda('1. przed ćwiczeniem', 0.004, False, None, False, False),
        runda('2. osobna kopia', 0.004, False, None, False, True),
        runda('3. reguła tempa', 0.004, False, 20, False, True),
        runda('4. pliki pułapki', 0.004, False, 20, True, True),
        runda('5. powolny napastnik', 0.06, True, 20, True, True)]}
    W['uczciwy'] = {'kazda_zmiana_nazwy': uczciwy(20, False), 'nieznana_koncowka': uczciwy(20, True)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
