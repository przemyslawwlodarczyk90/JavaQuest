"""Lab 37/01: małe ćwiczenie purple team na jednym komputerze, od planu do ponownego testu.

Uruchomienie:  python -I ns37_01_purple_lab.py [--json]
Drużyna czerwona: pięć nieszkodliwych kroków w katalogu tymczasowym (zwykłe odczyty, zapis pliku, ZIP i połączenie z 127.0.0.1).
Czujnik: zdarzenia audytu Pythona (sys.addaudithook), czyli prawdziwe zdarzenia procesu, a nie wpisane ręcznie wyniki.
Drużyna niebieska: trzy wersje czujnika i reguł. Uczciwy skrypt kopii zapasowej sprawdza fałszywe alarmy.
"""
import json, os, shutil, socket, subprocess, sys, tempfile, threading, time
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

KROKI = [('T1082/T1033', 'rozpoznanie systemu'), ('T1552.004', 'odczyt klucza prywatnego'), ('T1547', 'zapis w katalogu autostartu'), ('T1560', 'spakowanie dokumentów'), ('T1041', 'wysłanie na zewnątrz')]

CZUJNIK = r'''
import sys, json, time
_L = open(sys.argv[1], 'a', encoding='utf-8', buffering=1)
def _h(z, a):
    if z == 'open' and isinstance(a[0], str) and BAZA in a[0].replace('\\', '/'):
        zapis = bool(a[2] & 3) if isinstance(a[2], int) else False
        _L.write(json.dumps(['plik_zapis' if zapis else 'plik_odczyt', a[0].replace('\\', '/').split(BAZA)[1], time.time()]) + '\n')
    elif z == 'subprocess.Popen':
        _L.write(json.dumps(['proces', str(a[1][0] if isinstance(a[1], (list, tuple)) else a[1])[-40:], time.time()]) + '\n')
    elif z == 'socket.connect':
        _L.write(json.dumps(['siec', a[1][1], time.time()]) + '\n')
BAZA = sys.argv[2].replace('\\', '/')
sys.addaudithook(_h)
import os, subprocess, socket, zipfile
from pathlib import Path
K, ZLY, DOBRY = Path(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
def wyslij(port, dane):
    with socket.create_connection(('127.0.0.1', port), 3) as s: s.sendall(dane)
def krok(n):
    _L.write(json.dumps(['znacznik', n, time.time()]) + '\n')
'''
CZERWONI = CZUJNIK + r'''
krok(0)
for _ in range(3): subprocess.run([sys.executable, '-I', '-c', 'import platform,getpass'], capture_output=True)
krok(1); (K / 'klucze/id_test').read_bytes()
krok(2); (K / 'autostart/pomocnik.txt').write_text('nieszkodliwy znacznik labu')
krok(3)
with zipfile.ZipFile(K / 'tmp/paczka.zip', 'w') as z:
    for p in sorted((K / 'dokumenty').iterdir()): z.write(p, p.name)
krok(4); wyslij(ZLY, (K / 'tmp/paczka.zip').read_bytes())
'''
KOPIA = CZUJNIK + r'''
krok(9)
with zipfile.ZipFile(K / 'kopie/kopia.zip', 'w') as z:
    for p in sorted((K / 'dokumenty').iterdir()): z.write(p, p.name)
wyslij(DOBRY, (K / 'kopie/kopia.zip').read_bytes())
'''

# reguła: (nr kroku, warunek na listę zdarzeń, które widzi czujnik)
def reguly(wersja, dobry):
    proc = lambda Z: sum(z[0] == 'proces' for z in Z) >= 3
    obce = lambda Z: any(z[0] == 'siec' and z[1] != dobry for z in Z)
    klucz = lambda Z: any(z[0].startswith('plik') and '/klucze/' in str(z[1]) for z in Z)
    auto = lambda Z: any(z[0] == 'plik_zapis' and '/autostart/' in str(z[1]) for z in Z)
    paczka = lambda Z: any(z[0] == 'plik_zapis' and str(z[1]).endswith('.zip') for z in Z)
    paczka_tmp = lambda Z: any(z[0] == 'plik_zapis' and '/tmp/' in str(z[1]) and str(z[1]).endswith('.zip') for z in Z)
    R = [(0, proc), (4, obce)]
    if wersja >= 2:
        R += [(1, klucz), (2, auto), (3, paczka if wersja == 2 else paczka_tmp)]
    return R


WIDZI = {1: {'proces', 'siec', 'plik_zapis'}, 2: {'proces', 'siec', 'plik_zapis', 'plik_odczyt'}, 3: {'proces', 'siec', 'plik_zapis', 'plik_odczyt'}}


def uruchom(kod, k, zly, dobry):
    log = k / 'zdarzenia.jsonl'
    log.unlink(missing_ok=True)
    r = subprocess.run([sys.executable, '-I', '-c', kod, str(log), str(k), str(zly), str(dobry)], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-1500:])
    return [json.loads(x) for x in log.read_text('utf-8').splitlines()]


def serwer():
    s = socket.create_server(('127.0.0.1', 0))
    def obsluz():
        while True:
            try:
                c, _ = s.accept()
                with c:
                    while c.recv(65536):
                        pass
            except OSError:
                return
    threading.Thread(target=obsluz, daemon=True).start()
    return s


def main():
    k = Path(tempfile.mkdtemp(prefix='purple37'))
    a, b = serwer(), serwer()
    try:
        for d in ('klucze', 'autostart', 'dokumenty', 'tmp', 'kopie'):
            (k / d).mkdir()
        (k / 'klucze/id_test').write_text('zmyślony klucz')
        for i in range(5):
            (k / f'dokumenty/d{i}.txt').write_text('treść ' * 200, 'utf-8')
        zly, dobry = a.getsockname()[1], b.getsockname()[1]
        W = {'plan': KROKI, 'rundy': []}
        for wersja in (1, 2, 3):
            (k / 'tmp/paczka.zip').unlink(missing_ok=True)
            Z, U = uruchom(CZERWONI, k, zly, dobry), uruchom(KOPIA, k, zly, dobry)
            W.setdefault('zdarzen', [len(Z) - 5, len(U) - 1])
            kroki, nr = {i: [] for i in range(5)}, None
            for z in Z:
                if z[0] == 'znacznik':
                    nr = z[1]
                elif z[0] in WIDZI[wersja]:
                    kroki[nr].append(z)
            alarm = {i for i, f in reguly(wersja, dobry) if f(kroki[i])}
            fp = sorted({i for i, f in reguly(wersja, dobry) if f([z for z in U if z[0] in WIDZI[wersja]])})
            W['rundy'].append({'wersja': wersja, 'widoczne': [bool(kroki[i]) for i in range(5)], 'alarm': [i in alarm for i in range(5)], 'falszywe': [KROKI[i][1] for i in fp]})
    finally:
        a.close()
        b.close()
        shutil.rmtree(k, ignore_errors=True)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
