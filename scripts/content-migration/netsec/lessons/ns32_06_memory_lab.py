"""Lab 32/06: pamięć — Volatility 3 na CZYSTYM obrazie Windows 10, obszary wykonywalne na Linuksie i sekrety w zrzucie sterty JVM.

Uruchomienie:  python ns32_06_memory_lab.py [--json] [--vol katalog]
--vol wskazuje katalog z rozpakowanym obrazem win-10_19041-2025_03.dmp (oficjalne dane testowe Volatility 3, 2,1 GB), pakietami w pkg/ i symbolami w sym/.
Bez --vol lab pobiera je sam (ok. 700 MB). Część linuksowa używa Dockera. Procesy szkoleniowe są nieszkodliwe: zawierają słowo TEST.
"""
import collections, gzip, json, os, re, shutil, subprocess, sys, tempfile, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).with_suffix('')
BAZA = 'https://github.com/volatilityfoundation/volatility3-test-data/releases/download/v0.0.1/'
DMP, SYM = 'win-10_19041-2025_03.dmp', 'symbols_win-10_19041-2025_03.zip'
OBRAZ = 'ns3206-lab:1'


def przygotuj(v):
    v.mkdir(parents=True, exist_ok=True)
    g = lambda n: urllib.request.urlopen(urllib.request.Request(BAZA + n, headers={'User-Agent': 'curl-lab'}), timeout=600)
    if not (v / DMP).exists():
        with g(DMP + '.gz') as r, gzip.open(r) as z, open(v / DMP, 'wb') as f:
            shutil.copyfileobj(z, f, 1 << 20)
    s = v / 'sym/windows/ntkrnlmp.pdb'
    if not s.exists():
        s.mkdir(parents=True)
        with g(SYM) as r:
            (v / SYM).write_bytes(r.read())
        zipfile.ZipFile(v / SYM).extractall(s)
    if not (v / 'pkg').exists():
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--target', str(v / 'pkg'), 'volatility3==2.28.2'], check=True, capture_output=True)
    (v / 'cache').mkdir(exist_ok=True)


def vol(v, wt):
    env = {**os.environ, 'PYTHONPATH': str(v / 'pkg'), 'PYTHONUTF8': '1'}
    r = subprocess.run([sys.executable, '-c', "import sys;sys.argv[0]='vol';from volatility3.cli import main;main()", '-q', '-r', 'json', '--cache-path', str(v / 'cache'), '-s', str(v / 'sym'), '-f', str(v / DMP), 'windows.' + wt], capture_output=True, env=env, timeout=300)
    o = r.stdout.decode('utf-8', 'replace')
    if r.returncode:
        raise RuntimeError(wt + r.stderr.decode('utf-8', 'replace')[-1500:])
    return json.loads(o[o.index('['):])


def windows(v):
    vol(v, 'info.Info')                     # zapełnia pamięć podręczną symboli przed pracą równoległą
    W = {}
    with ThreadPoolExecutor(3) as w:
        ps, sc, mf, nt, cm = w.map(lambda x: vol(v, x), ['pslist.PsList', 'psscan.PsScan', 'malware.malfind.Malfind', 'netscan.NetScan', 'cmdline.CmdLine'])
    W['pslist'], W['psscan'] = len(ps), len(sc)
    k = lambda x: (x['PID'], x['ImageFileName'])
    W['tylko_psscan'] = [[x['PID'], x['ImageFileName'], x['CreateTime'][11:19], (x['ExitTime'] or '')[11:19] or None] for x in sc if k(x) not in {k(y) for y in ps}]
    W['zakonczone_w_pslist'] = sum(bool(x['ExitTime']) for x in ps)
    W['malfind'] = [[x['PID'], x['Process'], x['Protection'], x.get('Hexdump', '').strip()[:23].replace('\n', ' ')] for x in mf]
    W['malfind_procesy'] = dict(collections.Counter(x['Process'] for x in mf))
    W['svchost'] = sum(x['ImageFileName'] == 'svchost.exe' for x in ps)
    sv = next(x['PID'] for x in ps if x['ImageFileName'] == 'services.exe')
    W['svchost_zly_rodzic'] = sum(x['ImageFileName'] == 'svchost.exe' and x['PPID'] != sv for x in ps)
    W['sluchajace_porty'] = sorted({(x['LocalPort'], x['Owner']) for x in nt if x['State'] == 'LISTENING' and x['LocalPort'] < 10000})
    W['ustanowione'] = sorted({(x['Owner'], x['ForeignAddr'], x['ForeignPort']) for x in nt if x['State'] == 'ESTABLISHED'})
    W['cmd_sshd'] = [x['Args'] for x in cm if x['Process'] == 'sshd.exe']
    return W


def linux():
    t = Path(tempfile.mkdtemp(prefix='ns3206_', dir=os.environ.get('LAB_TMP')))
    try:
        (t / 'Dockerfile').write_text('FROM eclipse-temurin:25-jdk-alpine\nRUN apk add --no-cache python3\n')
        subprocess.run(['docker', 'build', '-q', '-t', OBRAZ, str(t)], check=True, capture_output=True)
        r = subprocess.run(['docker', 'run', '--rm', '--name', 'ns3206', '--network', 'none', '--memory', '512m', '--cap-add', 'SYS_PTRACE', '-v', str(KAT) + ':/lab:ro', OBRAZ, 'python3', '/lab/skan.py'], capture_output=True, timeout=90)
        if r.returncode:
            raise RuntimeError(r.stderr.decode()[-1500:])
        return json.loads(r.stdout)
    finally:
        shutil.rmtree(t, ignore_errors=True)
        if '--zostaw-obraz' not in sys.argv:
            subprocess.run(['docker', 'rmi', OBRAZ], capture_output=True)


def sterta():
    J = Path(os.environ['JAVA_HOME']) / 'bin'
    t = Path(tempfile.mkdtemp(prefix='ns3206_', dir=os.environ.get('LAB_TMP')))
    p = subprocess.Popen([str(J / 'java'), '-Xmx64m', str(KAT / 'Sekrety.java')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, cwd=t)
    try:
        pid = p.stdout.readline().split()[1]
        S = {'pole static String': 'POLE-7777-LAB', 'String bez referencji': 'ODRZUCONY-15554-LAB', 'char[] wyzerowane (String źródłowy)': 'WYZEROWANY-23331-LAB', 'tablica byte[]': 'BAJTY-31108-LAB'}
        W = {'wiersze': [[n] for n in S]}
        for nazwa, op in (('pelny', ['-all']), ('zywe', [])):
            subprocess.run([str(J / 'jcmd'), pid, 'GC.heap_dump', *op, nazwa + '.hprof'], check=True, capture_output=True)
            b = (t / (nazwa + '.hprof')).read_bytes()
            W[nazwa + '_mb'] = round(len(b) / 1e6, 1)
            for w, s in zip(W['wiersze'], S.values()):
                w.append(b.count(s.encode()) + b.count(s.encode('utf-16-be')))
        return W
    finally:
        p.stdin.close()
        p.wait(20)
        shutil.rmtree(t, ignore_errors=True)


def main():
    wl = '--vol' not in sys.argv
    v = Path(tempfile.mkdtemp(prefix='ns3206v_', dir=os.environ.get('LAB_TMP'))) if wl else Path(sys.argv[sys.argv.index('--vol') + 1])
    try:
        przygotuj(v)
        print(json.dumps({'windows': windows(v), 'linux': linux(), 'sterta': sterta()}, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        if wl:
            shutil.rmtree(v, ignore_errors=True)


if __name__ == '__main__':
    main()
