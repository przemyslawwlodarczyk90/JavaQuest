"""Lab 32/03: ta sama próbka uruchomiona cztery razy — dlaczego „nic nie robi” bywa fałszywym wynikiem.

Uruchomienie:  python -I ns32_03_dynamic_lab.py [--json]     (Docker; buduje mały obraz z strace i usuwa go po pracy)
Próbka jest nieszkodliwa (ns32_03_dynamic_lab/probka.py): czyta przynętę z labu i wysyła słowo TEST do fałszywego serwera w sieci bez wyjścia.
"""
import collections, json, os, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).with_suffix('')
BAZA, OBRAZ, P = 'python:3.13-alpine', 'ns3203-lab:1', 'ns3203-'
WYL = 'nie-istnieje-7f3a9c.atak.example'
L = ['--label', 'lab=ns3203', '--memory', '256m']


def d(*a, ok=True, t=300):
    r = subprocess.run(['docker', *a], capture_output=True, timeout=t)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + r.stderr.decode('utf-8', 'replace')[-900:])
    return r.stdout.decode('utf-8', 'replace').strip()


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'label=lab=ns3203', ok=False).split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    d('network', 'rm', P + 'net', ok=False)


def przebieg(arg):
    nazwa, ukryj, nx, pomin = arg
    k = nazwa[0]
    d('run', '-d', *L, '--name', P + 'siec' + k, '--network', P + 'net', '-v', str(KAT) + ':/lab:ro', BAZA, 'python', '-u', '/lab/siec.py', *([WYL] if nx else []))
    for _ in range(60):
        o = d('logs', P + 'siec' + k)
        if 'GOTOWE' in o:
            break
        time.sleep(.2)
    ip = o.split('GOTOWE ')[1].split()[0]
    st = 'strace -f -qq -s 200 -e trace=execve,open,openat,stat,connect,chmod,clock_nanosleep ' + ('-e inject=clock_nanosleep:retval=0 ' if pomin else '') + '-o /tmp/st timeout 12 python /lab/probka.py'
    d('run', '-d', *L, '--name', P + 'p' + k, '--network', P + 'net', '--dns', ip, '-v', str(KAT) + ':/lab:ro', OBRAZ, 'sh', '-c', ('rm /.dockerenv; ' if ukryj else '') + 'echo START=$(cut -d" " -f1 /proc/uptime); ' + st + '; echo KOD=$?')
    d('wait', P + 'p' + k, t=40)
    dz = d('logs', P + 'p' + k)
    kod, start = int(dz.split('KOD=')[1].split()[0]), float(dz.split('START=')[1].split()[0])
    tmp = Path(tempfile.mkdtemp(prefix='ns3203_', dir=os.environ.get('LAB_TMP')))
    try:
        d('cp', P + 'p' + k + ':/tmp/st', str(tmp / 'st'))
        S = (tmp / 'st').read_text(encoding='utf-8', errors='replace').splitlines()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    wyk = [re.search(r'execve\("([^"]+)", \[(.*?)\]', x).groups() for x in S if 'execve(' in x and x.endswith('= 0')]
    szum = lambda p: p.startswith(('/usr/', '/lib', '/proc', '/dev', '/lab')) or p.endswith(('.pyc', '/etc/localtime'))
    otw = [(m[1], 'zapis' if re.search('O_WRONLY|O_RDWR', m[2]) else 'odczyt') for x in S if (m := re.search(r'open(?:at)?\([^"]*"([^"]+)", ([^)]*)\) = \d', x))]
    W = {'kod': kod, 'wywolania': len(S), 'procesy': [a.replace('"', '') for p, a in wyk][2:], 'pliki': list(dict.fromkeys(x for x in otw if not szum(x[0]))), 'otwarc': len(otw),
         'sen': [round(int(x) - start, -1) for x in re.findall(r'clock_nanosleep\([^{]*\{tv_sec=(\d+)', '\n'.join(S))], 'siec': [x for x in d('logs', P + 'siec' + k).splitlines() if not x.startswith('GOTOWE')],
         'nowe': sorted(x[2:] for x in d('diff', P + 'p' + k).splitlines() if x[0] == 'A' and x[2:] != '/lab' and '__pycache__' not in x and x[2:] != '/tmp/st'), 'zmienione': sorted(x[2:] for x in d('diff', P + 'p' + k).splitlines() if x[0] == 'C' and x[2:].count('/') > 2 and '__pycache__' not in x and 'python' not in x)}
    W['dostep_srodowisko'] = any('/.dockerenv' in x for x in S)
    return nazwa, W


def main():
    byl = bool(d('images', '-q', BAZA))
    sprzataj()
    try:
        tmp = Path(tempfile.mkdtemp(prefix='ns3203_', dir=os.environ.get('LAB_TMP')))
        (tmp / 'Dockerfile').write_text('FROM %s\nRUN apk add --no-cache strace && mkdir -p /root/.aws && echo "[przyneta] TEST" > /root/.aws/credentials\n' % BAZA, encoding='utf-8')
        d('build', '-q', '-t', OBRAZ, str(tmp))
        shutil.rmtree(tmp, ignore_errors=True)
        d('network', 'create', '--internal', P + 'net')
        KONF = [('1 zwykły kontener', False, True, False), ('2 ukryte środowisko, DNS zna wszystko', True, False, False), ('3 DNS z NXDOMAIN, limit 12 s', True, True, False), ('4 pominięte czekanie', True, True, True)]
        with ThreadPoolExecutor(4) as w:
            W = {'przebiegi': dict(w.map(przebieg, KONF))}
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        sprzataj()
        d('rmi', OBRAZ, ok=False)
        if not byl:
            d('rmi', BAZA, ok=False)


if __name__ == '__main__':
    main()
