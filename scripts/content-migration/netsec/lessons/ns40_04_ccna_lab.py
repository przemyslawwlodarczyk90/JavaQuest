"""Lab 40/04: cztery zadania konfiguracyjne w stylu CCNA na FRR i Linuksie, z automatycznym sprawdzeniem.

Uruchomienie:   python ns40_04_ccna_lab.py [--json]       (potrzebny Docker)
Samodzielnie:   python ns40_04_ccna_lab.py --powloka      (otwiera kontener; potem: /lab/topologia.sh start)
Program mierzy: stan początkowy, stan po każdym zadaniu i próbę ujemną. Na końcu usuwa kontener i pobrany obraz.
"""
import json, pathlib, subprocess, sys

sys.stdout.reconfigure(encoding='utf-8')
OBRAZ, NAZWA = 'quay.io/frrouting/frr:10.4.1', 'ns4004ccna'
SKRYPT = pathlib.Path(__file__).with_name('ns40_04_ccna_lab') / 'topologia.sh'


def d(*a, **k):
    return subprocess.run(['docker', *a], capture_output=True, text=True, encoding='utf-8', **k)


def main():
    byl = bool(d('images', '-q', OBRAZ).stdout.strip())
    d('rm', '-f', NAZWA)
    try:
        r = d('run', '-d', '--privileged', '--name', NAZWA, '--entrypoint', 'sleep', OBRAZ, '3600')
        if r.returncode:
            raise SystemExit(r.stderr)
        d('exec', NAZWA, 'mkdir', '-p', '/lab')
        if d('exec', NAZWA, 'apk', 'add', '-q', '--no-cache', 'iptables').returncode:
            raise SystemExit('nie udało się dodać iptables')
        subprocess.run(['docker', 'exec', '-i', NAZWA, 'sh', '-c', 'cat > /lab/topologia.sh; chmod +x /lab/topologia.sh'], input=SKRYPT.read_bytes().replace(b'\r', b''), check=True)
        if '--powloka' in sys.argv:
            return subprocess.run(['docker', 'exec', '-it', NAZWA, 'bash'])
        t = lambda *a: d('exec', NAZWA, '/lab/topologia.sh', *a)
        x = t('start')
        W = {'start_err': x.stderr.strip()[:400], 'kroki': {}}
        W['kroki']['początek'] = t('sprawdz').stdout.split('\n')[:4]
        for i in '1234':
            e = t('rozwiaz', i)
            if e.stderr.strip() or 'nknown' in e.stdout:
                W.setdefault('bledy', []).append((i, (e.stdout + e.stderr)[:300]))
            W['kroki'][f'po zadaniu {i}'] = t('sprawdz').stdout.split('\n')[:4]
        v = lambda r, c: d('exec', NAZWA, 'vtysh', '-N', r, '-c', c).stdout.strip()
        W['ospf'], W['trasa'] = v('r1', 'show ip ospf neighbor'), v('r1', 'show ip route 10.30.0.0/24')
        W['wersja'] = v('r1', 'show version').split('\n')[0]
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        d('rm', '-f', '-v', NAZWA)
        if not byl and '--zostaw-obraz' not in sys.argv:
            d('rmi', OBRAZ)


if __name__ == '__main__':
    main()
