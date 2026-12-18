"""Lab 34/07: badanie działającego serwera Linux. Skasowany, ale uruchomiony program, niepełna historia powłoki, sfałszowany czas pliku i paczka z narzędzia UAC.

Uruchomienie:  python -I ns34_07_linux_lab.py --uac uac-3.5.0.tar.gz [--json] [--zostaw]     (Docker, ok. 1 min)
UAC: github.com/tclahr/uac/releases v3.5.0; lab sprawdza SHA-256. Kontener nie ma sieci, a „obcy program” to kopia perla, która tylko czeka.
"""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
SHA = '2c1aec27e5194453ed51e355a0c7c4bd1fe62274caca701f9b00be64544200bb'
OBRAZ, K = 'ns3407-lab:1', 'ns3407-srv'
ZAKRES = ['live_response/process/ps.yaml', 'live_response/process/deleted.yaml', 'live_response/process/procfs_information.yaml', 'live_response/process/hash_running_processes.yaml', 'live_response/network/*', 'bodyfile/bodyfile.yaml', 'files/logs/var_log.yaml', 'files/shell/*', 'files/system/etc.yaml']


def d(*a, ok=True, t=100):
    r = subprocess.run(['docker', *a], capture_output=True, timeout=t)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + (r.stdout + r.stderr).decode('utf-8', 'replace')[-1500:])
    return r.stdout.decode('utf-8', 'replace')


def main():
    uac = Path(sys.argv[sys.argv.index('--uac') + 1])
    if hashlib.sha256(uac.read_bytes()).hexdigest() != SHA:
        raise SystemExit('Inna wersja UAC niż w labie')
    t = Path(tempfile.mkdtemp(prefix='ns3407_', dir=os.environ.get('LAB_TMP')))
    d('rm', '-f', '-v', K, ok=False)
    try:
        shutil.copy(uac, t / 'uac.tgz')
        for s in KAT.glob('*.sh'):
            shutil.copy(s, t)
        (t / 'Dockerfile').write_text('FROM debian:12-slim\nRUN apt-get update -qq && apt-get install -y -qq --no-install-recommends perl procps iproute2 >/dev/null && rm -rf /var/lib/apt/lists/*\nADD uac.tgz /uac/\nCOPY *.sh /uac/\nRUN mkdir /dowody\n')
        d('build', '-q', '-t', OBRAZ, str(t))
        d('run', '-d', '--name', K, '--hostname', 'srv-web1', '--network', 'none', '--memory', '512m', OBRAZ, 'bash', '/uac/zdarzenie.sh')
        for _ in range(40):
            if d('exec', K, 'sh', '-c', 'test -e /tmp/.gotowe && echo tak || true').strip():
                break
            time.sleep(.5)
        else:
            raise RuntimeError('Zdarzenie nie skończyło się: ' + d('logs', K))
        W = dict(l.split('\t', 1) for l in d('exec', K, 'bash', '/uac/badanie.sh').splitlines() if '\t' in l)
        for k, v in W.items():
            W[k] = int(v) if v.isdigit() else v.strip('|').split('|') if '|' in v else v
        # warstwa kontenera widziana z hosta
        W['docker_diff'] = [x for x in d('diff', K).splitlines() if re.search(r'cron|systemd/system|/who|\.cache|auth\.log|bash_history', x)]
        # ten sam serwer zebrany przez UAC
        c = time.time()
        d('exec', '-w', '/uac/uac-3.5.0', K, './uac', *[x for a in ZAKRES for x in ('-a', './artifacts/' + a)], '/dowody')
        W['uac_s'] = round(time.time() - c, 1)
        (t / 'w').mkdir()
        d('cp', K + ':/dowody/.', str(t / 'w'))
        W['uac_pliki'] = sorted(p.name for p in (t / 'w').iterdir())
        import tarfile
        with tarfile.open(next((t / 'w').glob('uac-*.tar.gz'))) as a:
            n = a.getnames()
            W['uac_wpisow'] = len(n)
            W['uac_bajtow'] = next((t / 'w').glob('uac-*.tar.gz')).stat().st_size
            W['uac_glowne'] = sorted({x.split('/')[0] for x in n})
            W['uac_deleted'] = [x for x in n if 'deleted' in x or 'recover' in x][:10]
            W['uac_exe_zgodny'] = hashlib.sha256(a.extractfile(next(x for x in n if x.endswith('recovered_exe'))).read()).digest() == hashlib.sha256((t / 'w/kopia-agent.odzyskany').read_bytes()).digest()
            b = a.extractfile('bodyfile/bodyfile.txt').read().decode('utf-8', 'replace').splitlines()
            W['bodyfile_wierszy'] = len(b)
            W['bodyfile_cron'] = [x for x in b if 'sysstat-old' in x]
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(t, ignore_errors=True)
        if '--zostaw' not in sys.argv:
            d('rm', '-f', '-v', K, ok=False)
            d('rmi', OBRAZ, ok=False)


if __name__ == '__main__':
    main()
