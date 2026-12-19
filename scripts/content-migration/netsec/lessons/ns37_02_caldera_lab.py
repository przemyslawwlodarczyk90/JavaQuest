"""Lab 37/02: prawdziwa operacja Caldera w odciętej sieci Dockera i porównanie z detekcjami.

Uruchomienie:  python -I ns37_02_caldera_lab.py [--json] [--zostaw-obraz]
Potrzebny Docker, ok. 1 GB RAM i ok. 4 GB miejsca na obraz. Po pracy kontenery, sieć i obrazy labu są usuwane.
Sieć labu ma opcję --internal: nie ma wyjścia do Internetu ani do innych komputerów. Operacja używa tylko pięciu własnych,
nieszkodliwych zdolności (odczyt nazwy, zmyślony klucz, plik znacznika, archiwum, kopia w katalogu). Uruchamiaj wyłącznie we własnym labie.
Czujnikiem jest strace na procesie agenta, czyli prawdziwe wywołania systemowe.
"""
import json, re, subprocess, sys, time

sys.stdout.reconfigure(encoding='utf-8')
CAL, CEL, SIEC = 'ns3702cal', 'ns3702cel', 'ns3702net'
OBRAZ, OBRAZ_CEL = 'ghcr.io/mitre/caldera:5.2.0', 'ns3702cel:1'
KLUCZ = 'ADMIN123'            # domyślny klucz trybu --insecure; nigdy poza labem

ZDOLNOSCI = [
    ('pt-01', 'Nazwa użytkownika i systemu', 'discovery', 'T1033', 'id; uname -a'),
    ('pt-02', 'Odczyt zmyślonego klucza', 'credential-access', 'T1552.004', 'cat /srv/pt/klucze/id_test'),
    ('pt-03', 'Znacznik w katalogu autostartu', 'persistence', 'T1546', 'echo znacznik-labu > /srv/pt/autostart/pomocnik.txt'),
    ('pt-04', 'Spakowanie dokumentów', 'collection', 'T1560.001', 'tar czf /srv/pt/tmp/paczka.tgz -C /srv/pt dokumenty'),
    ('pt-05', 'Zmiana dat pliku', 'defense-evasion', 'T1070.006', 'touch -d 2020-01-01 /srv/pt/autostart/pomocnik.txt'),
]
CZYSC = {'pt-03': 'rm -f /srv/pt/autostart/pomocnik.txt', 'pt-04': 'rm -f /srv/pt/tmp/paczka.tgz'}

# detekcje na wierszach strace: (technika, nazwa, wzorzec)
DETEKCJE = [
    ('T1033', 'rozpoznanie: id i uname', r'execve\("[^"]*/(id|uname)"'),
    ('T1552.004', 'odczyt klucza', r'open(?:at)?\([^)]*"/srv/pt/klucze/[^"]*", O_RDONLY'),
    ('T1546', 'zapis w autostarcie', r'open(?:at)?\([^)]*"/srv/pt/autostart/[^"]*", O_WRONLY\|O_CREAT'),
    ('T1560.001', 'narzędzie archiwum', r'execve\("[^"]*/(zip|7z)"'),
]
POPRAWKI = [('T1560.001', 'zapis archiwum', r'open(?:at)?\([^)]*"[^"]+\.(tgz|tar|zip|7z)", O_(WRONLY|RDWR)\|O_CREAT'), ('T1070.006', 'zmiana dat pliku', r'utimensat\([^\[]*\[\{tv_sec=\d+')]

dok = lambda *a, **k: subprocess.run(['docker', *a], capture_output=True, text=True, encoding='utf-8', errors='replace', **k)


def api(metoda, sciezka, dane=None):
    """Żądanie wychodzi z kontenera Caldera, bo sieć labu nie ma dostępu z zewnątrz."""
    kod = ("import sys,json,urllib.request as u;d=sys.stdin.read();"
           f"r=u.Request('http://127.0.0.1:8888/api/v2{sciezka}',d.encode() if d else None,{{'KEY':'{KLUCZ}','Content-Type':'application/json'}},method='{metoda}');"
           "print(u.urlopen(r,timeout=20).read().decode())")
    r = dok('exec', '-i', CAL, 'python3', '-c', kod, input=json.dumps(dane) if dane is not None else '')
    if r.returncode:
        raise RuntimeError(r.stderr[-400:])
    return json.loads(r.stdout) if r.stdout.strip() else None


def czekaj(f, ile, co):
    for _ in range(ile):
        try:
            if w := f():
                return w
        except (RuntimeError, ValueError):
            pass
        time.sleep(1)
    raise RuntimeError('za długo: ' + co)


def main():
    mamy = bool(dok('images', '-q', OBRAZ).stdout.strip())
    sprzatnij = lambda: [dok('rm', '-f', '-v', CAL, CEL), dok('network', 'rm', SIEC)]
    sprzatnij()
    W, t0 = {}, time.time()
    try:
        df = 'FROM alpine:3.22\nRUN apk add -q --no-cache strace curl tar coreutils && mkdir -p /srv/pt/klucze /srv/pt/autostart /srv/pt/tmp /srv/pt/dokumenty && echo zmyslony-klucz > /srv/pt/klucze/id_test && for i in 1 2 3; do echo tresc $i > /srv/pt/dokumenty/d$i.txt; done\n'
        r = dok('build', '-q', '-t', OBRAZ_CEL, '-', input=df)
        if r.returncode:
            sys.exit(r.stderr)
        dok('network', 'create', '--internal', SIEC)
        dok('run', '-d', '--name', CAL, '--network', SIEC, '-m', '1500m', OBRAZ, '--insecure')
        dok('run', '-d', '--name', CEL, '--network', SIEC, '--cap-add', 'SYS_PTRACE', '-m', '256m', OBRAZ_CEL, 'sleep', '900')
        W['internet'] = dok('exec', CEL, 'curl', '-s', '-m', '4', '-o', '/dev/null', '-w', '%{http_code}', 'https://example.com').stdout
        zd = czekaj(lambda: api('GET', '/health'), 90, 'Caldera')
        W['caldera'] = [zd.get('application'), zd.get('version')]
        W['start_s'] = round(time.time() - t0)
        for i, n, t, tid, cmd in ZDOLNOSCI:
            api('POST', '/abilities', {'ability_id': i, 'name': n, 'tactic': t, 'technique_id': tid, 'technique_name': n, 'executors': [{'name': 'sh', 'platform': 'linux', 'command': cmd, 'cleanup': [CZYSC[i]] if i in CZYSC else [], 'timeout': 30}]})
        api('POST', '/adversaries', {'adversary_id': 'pt-profil', 'name': 'PT nieszkodliwy', 'description': 'lab', 'atomic_ordering': [z[0] for z in ZDOLNOSCI]})
        # agent: pobrany z serwera labu i uruchomiony pod strace
        p = dok('exec', CEL, 'sh', '-c', f'curl -s -m 60 -X POST -H "file:sandcat.go" -H "platform:linux" http://{CAL}:8888/file/download > /tmp/agent && chmod +x /tmp/agent && ls -l /tmp/agent')
        W['agent_bajty'] = int(p.stdout.split()[4]) if p.stdout else 0
        dok('exec', '-d', CEL, 'sh', '-c', f'strace -f -tt -s 200 -e trace=execve,open,openat,utimensat -o /tmp/czujnik.log /tmp/agent -server http://{CAL}:8888 -group czerwoni')
        ag = czekaj(lambda: api('GET', '/agents'), 40, 'agent')[0]
        W['agent'] = [ag['platform'], ag['username'], ag['group']]
        api('PATCH', f"/agents/{ag['paw']}", {'sleep_min': 1, 'sleep_max': 2, 'watchdog': 0})
        t1 = time.time()
        op = api('POST', '/operations', {'name': 'PT-37', 'adversary': {'adversary_id': 'pt-profil'}, 'group': 'czerwoni', 'planner': {'id': 'aaa7c857-37a0-4c4a-85f7-4e9f7f30e31a'}, 'source': {'id': 'ed32b9c3-9593-4c33-b0db-e2007315096b'}, 'jitter': '1/2', 'auto_close': True, 'state': 'running'})
        stan = czekaj(lambda: (lambda o: o if o['state'] == 'finished' else None)(api('GET', f"/operations/{op['id']}")), 150, 'operacja')
        W['operacja_s'] = round(time.time() - t1)
        W['zaraz_po'] = dok('exec', CEL, 'sh', '-c', 'find /srv/pt/autostart /srv/pt/tmp -type f').stdout.split()
        def po_sprzataniu():
            o = api('GET', f"/operations/{op['id']}")
            return o if all(l['status'] != -3 for l in o['chain']) else None
        try:
            stan = czekaj(po_sprzataniu, 25, 'sprzątanie')
        except RuntimeError:
            pass
        W['agentow'] = len(api('GET', '/agents'))
        W['wykonawcow'] = len(api('GET', '/abilities/pt-01')['executors'])
        W['kroki'] = [[l['ability']['ability_id'], l['ability']['technique_id'], l['status'], bool(l.get('cleanup')), l['paw']] for l in stan['chain']]
        LOG = dok('exec', CEL, 'cat', '/tmp/czujnik.log').stdout.splitlines()
        W['wywolan'] = len(LOG)
        tech = [z[3] for z in ZDOLNOSCI]
        def wykryte(reg):
            w = {t: 0 for t in tech}
            for t, _, wz in reg:
                w[t] += sum(bool(re.search(wz, x)) for x in LOG)
            return w
        W['przed'], W['po'] = wykryte(DETEKCJE), wykryte(DETEKCJE + POPRAWKI)
        W['przyklad'] = next((x[:170] for x in LOG if 'utimensat' in x and 'tv_sec=1' in x), None)
        W['zostalo'] = dok('exec', CEL, 'sh', '-c', 'find /srv/pt/autostart /srv/pt/tmp -type f').stdout.split()
        W['agent_dziala'] = bool(dok('exec', CEL, 'pgrep', '-f', '/tmp/agent').stdout.strip())
    finally:
        sprzatnij()
        dok('rmi', OBRAZ_CEL)
        if not mamy and '--zostaw-obraz' not in sys.argv:
            dok('rmi', OBRAZ)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
