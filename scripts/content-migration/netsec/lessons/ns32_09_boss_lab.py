"""Lab 32/09 (Boss): jedna próbka, trzy metody i raport — analiza statyczna, dynamiczna i pamięci oraz test detekcji na odmianie.

Uruchomienie:  python ns32_09_boss_lab.py [--json] [--pakiety katalog] [--probki katalog]     (Docker)
--probki zapisuje próbkę i odmianę do samodzielnej analizy (nieszkodliwe programy ELF dla Alpine). Kontenery działają w sieci bez wyjścia.
"""
import hashlib, io, json, os, re, shutil, struct, subprocess, sys, tarfile, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
SIEC = KAT.parent / 'ns32_03_dynamic_lab' / 'siec.py'
OBRAZ, P = 'ns3209-lab:1', 'ns3209-'
PROBKI = {'probka': (0x32090909, b'statystyka-libcache.atak.example', b'zapas-libcache.atak.example', b'ZIMA-2026', b'/api/stan'),
          'odmiana': (0x41C6A7B1, b'cdn-ikony.atak.example', b'cdn-ikony2.atak.example', b'LUTY-2027', b'/v3/i')}


def d(*a, ok=True, t=200):
    r = subprocess.run(['docker', *a], capture_output=True, timeout=t)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + r.stderr.decode('utf-8', 'replace')[-1500:])
    return r.stdout


def strumien(b, z):
    w = bytearray()
    for x in b:
        z = (z * 0x19660D + 0x3C6EF35F) & 0xFFFFFFFF
        w.append(x ^ z >> 24)
    return bytes(w)


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'label=lab=ns3209', ok=False).decode().split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    d('network', 'rm', P + 'net', ok=False)


def statyczna(b):
    """Znajdź algorytm po stałych, zbierz stałe 32-bitowe z kodu i wypróbuj je jako ziarno na danych."""
    C = re.findall(rb'[\x20-\x7e]{6,}', b)
    W = {'rozmiar': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'ciagi': len(C), 'adresy_w_ciagach': [c.decode() for c in C if b'http' in c and b'://' in c], 'sciezki': sorted({c.decode() for c in C if c.startswith((b'/root', b'/etc/cron'))})}
    W['stale_lcg'] = [bool(re.search(rb'\x69.\x0d\x66\x19\x00', b, re.S)), bool(re.search(rb'\x81.\x5f\xf3\x6e\x3c', b, re.S))]
    ziarna = sorted({int.from_bytes(m[1], 'little') for m in re.finditer(rb'(?=[\xb8-\xbf](.{4}))', b, re.S)})
    W['ziaren'] = len(ziarna)
    for z in ziarna:
        st = strumien(bytes(4), z)
        i = b.find(bytes(x ^ y for x, y in zip(b'LAB2', st)))
        if i >= 0 and i + 128 <= len(b):
            p = strumien(b[i:i + 128], z)
            s = lambda x: x.split(b'\0')[0].decode('ascii', 'replace')
            port, prz = struct.unpack('<HH', p[4:8])
            W['konfiguracja'] = {'ziarno': hex(z), 'port': port, 'przerwa_s': prz, 'host': s(p[8:48]), 'zapas': s(p[48:88]), 'kampania': s(p[88:104]), 'sciezka': s(p[104:128])}
    return W


def dynamiczna(n, t):
    """Próbka w sieci z fałszywym internetem; plik .pgpass to przynęta."""
    d('run', '-d', '--label', 'lab=ns3209', '--memory', '256m', '--name', P + 's' + n, '--network', P + 'net', '-v', str(SIEC) + ':/siec.py:ro', OBRAZ, 'python3', '-u', '/siec.py')
    for _ in range(60):
        o = d('logs', P + 's' + n).decode()
        if 'GOTOWE' in o:
            break
        time.sleep(.2)
    ip = o.split('GOTOWE ')[1].split()[0]
    r = d('run', '--rm', '--label', 'lab=ns3209', '--memory', '256m', '--cap-add', 'SYS_PTRACE', '--network', P + 'net', '--dns', ip, '-v', str(t) + ':/w:ro', '-v', str(KAT) + ':/lab:ro', OBRAZ, 'sh', '-c',
          'echo "baza:5432:sklep:app:PRZYNETA" > /root/.pgpass; cp /w/%s /tmp/a; python3 /lab/obserwuj.py /tmp/a' % n)
    W = json.loads(r)
    W['siec'] = [x for x in d('logs', P + 's' + n).decode().splitlines() if not x.startswith('GOTOWE')]
    return W


def main():
    t = Path(tempfile.mkdtemp(prefix='ns3209_', dir=os.environ.get('LAB_TMP')))
    sprzataj()
    try:
        if '--pakiety' in sys.argv:
            sys.path.insert(0, sys.argv[sys.argv.index('--pakiety') + 1])
        else:
            subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--target', str(t / 'p'), 'yara-x==1.25.0'], check=True, capture_output=True)
            sys.path.insert(0, str(t / 'p'))
        import yara_x
        (t / 'o').mkdir()
        (t / 'o/Dockerfile').write_text('FROM alpine:3.22\nRUN apk add --no-cache gcc musl-dev strace python3\n')
        d('build', '-q', '-t', OBRAZ, str(t / 'o'))
        d('network', 'create', '--internal', P + 'net')
        w = t / 'w'
        w.mkdir()
        for n, (z, h, za, k, s) in PROBKI.items():
            (w / n).with_suffix('.d').mkdir()
            (w / (n + '.d') / 'dane.inc').write_text(','.join(map(str, strumien(struct.pack('<4sHH40s40s16s24s', b'LAB2', 80, 2, h, za, k, s), z))))
        shutil.copy(KAT / 'probka.c', w)
        d('run', '--rm', '--network', 'none', '-v', str(w) + ':/w', OBRAZ, 'sh', '-c', 'cd /w && ' + ' && '.join('gcc -O1 -fno-inline -fno-tree-vectorize -s -I%s.d -DZIARNO=%du -o %s probka.c' % (n, z[0], n) for n, z in PROBKI.items()))
        B = {n: (w / n).read_bytes() for n in PROBKI}
        if '--probki' in sys.argv:
            for n, b in B.items():
                (Path(sys.argv[sys.argv.index('--probki') + 1]) / n).write_bytes(b)
        W = {'statyczna': {n: statyczna(b) for n, b in B.items()}}
        with ThreadPoolExecutor(2) as ex:
            W['dynamiczna'] = dict(zip(B, ex.map(lambda n: dynamiczna(n, w), B)))
        # detekcje: skrót, domena, YARA, zachowanie
        r = yara_x.compile((KAT / 'regula.yar').read_text(encoding='utf-8'))
        traf = lambda b: {x.identifier for x in r.scan(b).matching_rules}
        czyste, licz = 0, {'rodzina_lab_konfiguracja': 0, 'slaba_crontab': 0}
        with tarfile.open(fileobj=io.BytesIO(d('run', '--rm', '--network', 'none', OBRAZ, 'tar', 'c', '/bin', '/usr/bin', '/usr/lib', '/sbin', '/usr/sbin', '/usr/libexec'))) as tf:
            for m in tf:
                if m.isfile() and m.size < 60 << 20:
                    b = tf.extractfile(m).read()
                    if b[:4] == b'\x7fELF':
                        czyste += 1
                        for x in traf(b):
                            licz[x] += 1
        W['czyste_elf'], W['czyste_trafienia'] = czyste, licz
        zach = lambda o: any(p.startswith('/etc/crontabs/') and tr == 'zapis' for p, tr in o['pliki']) and any('/.cache/' in p and tr == 'zapis' for p, tr in o['pliki'])
        wz = W['statyczna']['probka']
        W['detekcje'] = {'SHA-256 próbki': [hashlib.sha256(B[n]).hexdigest() == wz['sha256'] for n in B], 'domena główna': [any(wz['konfiguracja']['host'] in x for x in W['dynamiczna'][n]['siec']) for n in B],
                         'YARA: algorytm i ścieżki': ['rodzina_lab_konfiguracja' in traf(B[n]) for n in B], 'zachowanie: cron + program w .cache': [zach(W['dynamiczna'][n]) for n in B]}
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        sprzataj()
        if '--zostaw-obraz' not in sys.argv:
            d('rmi', OBRAZ, ok=False)
        shutil.rmtree(t, ignore_errors=True)


if __name__ == '__main__':
    main()
