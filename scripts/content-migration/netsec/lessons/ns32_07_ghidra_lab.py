"""Lab 32/07: Ghidra bez okna — od nieznanego pliku ELF do odszyfrowanej konfiguracji.

Uruchomienie:  python -I ns32_07_ghidra_lab.py [--json] [--ghidra katalog]
Kompiluje nieszkodliwą próbkę w kontenerze Alpine (Docker), usuwa symbole i analizuje ją w Ghidrze 12.2 (570 MB, pobierana bez --ghidra, SHA-256 sprawdzane).
Próbka wypisuje słowo TEST; nie otwiera sieci ani plików.
"""
import collections, hashlib, json, os, re, shutil, struct, subprocess, sys, tempfile, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
URL = 'https://github.com/NationalSecurityAgency/ghidra/releases/download/Ghidra_12.2_build/ghidra_12.2_PUBLIC_20261016.zip'
SHA = '2c2cd776db3c1f6a097ba418922378ac3649cadd5e844a6f5f088ae628a7be67'
OBRAZ = 'ns3207-gcc:1'


def strumien(b, z):
    w = bytearray()
    for x in b:
        z = (z * 0x19660D + 0x3C6EF35F) & 0xFFFFFFFF
        w.append(x ^ z >> 24)
    return bytes(w)


def kompiluj(t):
    k = struct.pack('<4sHH40s16s', b'LAB1', 8443, 300, b'konfiguracja.atak.example', b'ZIMA-2026')
    (t / 'dane.inc').write_text(','.join(map(str, strumien(k, 0x32070707))))
    shutil.copy(KAT / 'probka.c', t)
    (t / 'Dockerfile').write_text('FROM alpine:3.22\nRUN apk add --no-cache gcc musl-dev\n')
    subprocess.run(['docker', 'build', '-q', '-t', OBRAZ, str(t)], check=True, capture_output=True)
    try:
        r = subprocess.run(['docker', 'run', '--rm', '--network', 'none', '-v', '%s:/w' % t, OBRAZ, 'sh', '-c', 'cd /w && gcc -O1 -fno-inline -fno-tree-vectorize -s -o probka probka.c && ./probka; echo kod=$?; strings -n 6 probka | wc -l; strings probka | grep -c atak'], capture_output=True, text=True)
        if r.returncode not in (0, 1) or not (t / 'probka').exists():
            raise RuntimeError(r.stderr)
        return r.stdout.split()
    finally:
        if '--zostaw-obraz' not in sys.argv:
            subprocess.run(['docker', 'rmi', OBRAZ], capture_output=True)


def main():
    baza = Path(__file__).resolve().parents[4] / 'target' / 'tmp'          # ścieżka bez spacji
    baza.mkdir(parents=True, exist_ok=True)
    t = Path(tempfile.mkdtemp(prefix='ns3207_', dir=baza))
    try:
        if '--ghidra' in sys.argv:
            g = Path(sys.argv[sys.argv.index('--ghidra') + 1])
        else:
            z = t / 'g.zip'
            h = hashlib.sha256()
            with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'curl-lab'}), timeout=600) as r, open(z, 'wb') as f:
                while b := r.read(1 << 20):
                    h.update(b)
                    f.write(b)
            if h.hexdigest() != SHA:
                raise RuntimeError('zły skrót Ghidry')
            zipfile.ZipFile(z).extractall(t / 'g')
            g = next((t / 'g').iterdir())
        wy = kompiluj(t)
        W = {'uruchomienie': wy[:2], 'ciagi': int(wy[2]), 'ciagi_atak': int(wy[3]), 'rozmiar': (t / 'probka').stat().st_size, 'sha256': hashlib.sha256((t / 'probka').read_bytes()).hexdigest()}
        (t / 'p').mkdir()
        env = {**os.environ, 'JAVA_HOME': os.environ['JAVA_HOME'], 'MAXMEM': '1G'}
        r = subprocess.run([str(g / 'support' / ('analyzeHeadless.bat' if os.name == 'nt' else 'analyzeHeadless')), str(t / 'p'), 'lab', '-import', str(t / 'probka'), '-scriptPath', str(KAT), '-postScript', 'Wypisz.java', str(t / 'wynik.txt'), '-deleteProject'], capture_output=True, env=env, timeout=280)
        o = r.stdout.decode('utf-8', 'replace')
        if not (t / 'wynik.txt').exists():
            raise RuntimeError(o[-1500:] + r.stderr.decode('utf-8', 'replace')[-1500:])
        l = (t / 'wynik.txt').read_text(encoding='utf-8').splitlines()
        W['jezyk'], W['funkcji'] = next(x for x in l if x.startswith('@@INFO')).split()[1:]
        F = {x.split()[1]: {'nazwa': x.split()[2], 'instrukcji': int(x.split()[3]), 'wola': x.split()[4:]} for x in l if x.startswith('@@FUN')}
        C, A = collections.defaultdict(list), collections.defaultdict(list)
        for x in l:
            if x.startswith('@@C '):
                C[x.split()[1]].append(x[4 + len(x.split()[1]) + 1:])
            if x.startswith('@@ASM '):
                A[x.split()[1]].append(x.split(' ', 2)[2])
        W['funkcje'] = [[a, f['nazwa'], f['instrukcji'], f['wola']] for a, f in F.items()]
        W['stale'] = next(a for a, c in C.items() if '0x19660d' in '\n'.join(c).lower())
        W['dekoder_c'] = '\n'.join(x for x in C[W['stale']] if x.strip())
        W['dekoder_asm'] = A[W['stale']]
        W['ptrace'] = next(a for a, f in F.items() if 'ptrace' in f['wola'])
        W['ptrace_c'] = '\n'.join(x for x in C[W['ptrace']] if x.strip())
        wc = next(a for a, f in F.items() if F[W['stale']]['nazwa'] in f['wola'])
        W['wczytaj'] = wc
        W['wczytaj_c'] = '\n'.join(x for x in C[wc] if x.strip())
        W['main_c'] = '\n'.join(x for x in next('\n'.join(c) for a, c in C.items() if 'puts(' in '\n'.join(c)).splitlines() if x.strip())
        dane = sorted({(x.split()[2], x.split()[3]) for x in l if x.startswith('@@DANE') and x.split()[1] == wc}, key=lambda x: -len(x[1]))
        W['dane'] = [[a, h] for a, h in dane]
        # odtworzenie deszyfratora poza próbką, na podstawie dekompilacji
        z = int(re.search(r'0x32070707', W['wczytaj_c']).group(0), 16)
        for a, h in dane:
            p = strumien(bytes.fromhex(h), z)
            if p.startswith(b'LAB1'):
                zn, port, prz, host, kam = struct.unpack('<4sHH40s16s', p)
                W['konfiguracja'] = {'znacznik': zn.decode(), 'port': port, 'przerwa_s': prz, 'host': host.rstrip(b'\0').decode(), 'kampania': kam.rstrip(b'\0').decode(), 'adres_danych': a}
        # druga próbka tej samej rodziny różni się ziarnem: ile kluczy sprawdzić znanym początkiem?
        W['znany_poczatek'] = bytes(x ^ y for x, y in zip(bytes.fromhex(dane[0][1])[:4], b'LAB1')).hex()
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(t, ignore_errors=True)


if __name__ == '__main__':
    main()
