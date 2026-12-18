"""Lab 34/06: polowanie Velociraptorem na 20 hostach. Szukaj po nazwie i po skrócie, dołącz host, który był wyłączony, i zbierz z trafień małą paczkę plików.

Uruchomienie:  python -I ns34_06_triage_lab.py --velo KATALOG_Z_PROGRAMEM [--json] [--zostaw]     (Docker, ok. 2 GB RAM)
Program: velociraptor-v0.77.5-linux-amd64-musl z github.com/Velocidex/velociraptor/releases, zapisany jako „velociraptor”; lab sprawdza SHA-256.
Hosty to kontenery w sieci bez wyjścia do Internetu. „Wskaźnik” to nieszkodliwy plik tekstowy.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
SHA = 'aee2c5f2a5199ef96bd6180b1319abf7522772ea3b224588bcf934c84728db54'
OBRAZ, SIEC = 'ns3406-lab:1', 'ns3406'
HOSTY = [f'jq-{i:02d}' for i in range(1, 21)]
PROBKA = ('LAB: nieszkodliwy plik udajacy agenta kopii\n' * 40).encode()
SKROT = hashlib.sha256(PROBKA).hexdigest()
# host -> (ścieżka, treść). jq-20 jest wyłączony, gdy polowanie rusza.
PLIKI = {'jq-03': ('/var/tmp/.cache/kopia-agent', PROBKA), 'jq-07': ('/var/tmp/.cache/kopia-agent', PROBKA), 'jq-20': ('/var/tmp/.cache/kopia-agent', PROBKA),
         'jq-11': ('/opt/narzedzia/fontcache', PROBKA), 'jq-15': ('/var/tmp/backup/kopia-agent', b'#!/bin/sh\necho prawdziwa kopia zapasowa\n')}


def d(*a, wej=None, ok=True):
    r = subprocess.run(['docker', *a], input=wej, capture_output=True, timeout=90)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + (r.stdout + r.stderr).decode('utf-8', 'replace')[-1500:])
    return r.stdout.decode('utf-8', 'replace')


def vql(q, **env):
    a = [x for k, v in env.items() for x in ('--env', f'{k}={v}')]
    o = d('exec', 'ns3406-serwer', 'velociraptor', '--api_config', '/s/api.yaml', 'query', '--format', 'jsonl', *a, q)
    return [json.loads(l) for l in o.splitlines() if l.startswith('{')]


def czekaj(f, opis, s=60):
    k = time.time() + s
    while time.time() < k:
        x = f()
        if x:
            return x
        if d('inspect', '-f', '{{.State.Running}}', 'ns3406-serwer').strip() != 'true':
            raise RuntimeError('Serwer nie działa: ' + subprocess.run(['docker', 'logs', '--tail', '5', 'ns3406-serwer'], capture_output=True, text=True).stderr)
        time.sleep(.7)
    raise RuntimeError('Przekroczony czas: ' + opis)


def poluj(art, opis, spec='dict()', **env):
    return vql(f'SELECT hunt(description="{opis}", artifacts="{art}", spec=dict(`{art}`={spec}), timeout=60, cpu_limit=20) AS H FROM scope()', **env)[0]['H']['HuntId']


def stan(h):
    """flows() podaje stan każdego hosta w polowaniu."""
    return vql('SELECT ClientId, Flow.state AS Stan FROM hunt_flows(hunt_id=H)', H=h)


def gotowe(h, ile):
    return czekaj(lambda: (lambda f: f if sum(x['Stan'] == 'FINISHED' for x in f) >= ile else None)(stan(h)), f'polowanie {h} na {ile} hostach')


def wyniki(h, art):
    return vql(f'SELECT Fqdn, OSPath, Size, SHA256 FROM hunt_results(hunt_id=H, artifact="{art}") ORDER BY Fqdn', H=h)


def start_hosta(h):
    s, t = PLIKI.get(h, (None, b''))
    kron = '*/10 * * * * root /var/tmp/.cache/kopia-agent --do grafana-kopie.example\n' if t == PROBKA else '17 3 * * * root /usr/local/bin/sprzataj\n'
    sk = f'mkdir -p /etc/cron.d /var/log/javaquest /opt/narzedzia; printf "%s" "$KRON" > /etc/cron.d/javaquest; seq 1 400 | sed "s/^/{h} zadanie /" > /var/log/javaquest/app.log; echo "{h} sshd: Accepted publickey for deploy" > /var/log/auth.log; '
    if s:
        sk += f'mkdir -p "$(dirname {s})"; printf "%s" "$TRESC" > {s}; '
        if t == PROBKA:
            sk += f'printf "\\n" >> {s}; '
    d('run', '-d', '--name', 'ns3406-' + h, '--hostname', h, '--network', SIEC, '--memory', '220m', '-e', 'KRON=' + kron, '-e', 'TRESC=' + t.decode().rstrip('\n'), OBRAZ, 'sh', '-c', sk + 'exec velociraptor --config /s/client.yaml client')


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'name=^ns3406-', ok=False).split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    d('network', 'rm', SIEC, ok=False)
    d('rmi', OBRAZ, ok=False)


def main():
    prog = Path(sys.argv[sys.argv.index('--velo') + 1]) / 'velociraptor'
    if hashlib.sha256(prog.read_bytes()).hexdigest() != SHA:
        raise SystemExit('Inny program niż w labie')
    t = Path(tempfile.mkdtemp(prefix='ns3406_', dir=os.environ.get('LAB_TMP')))
    sprzataj()
    try:
        shutil.copy(prog, t / 'velociraptor')
        for y in KAT.glob('*.yaml'):
            shutil.copy(y, t)
        ust = {'Client': {'server_urls': ['https://ns3406-serwer:8000/'], 'use_self_signed_ssl': True, 'max_poll': 4, 'max_poll_std': 1}, 'Frontend': {'hostname': 'ns3406-serwer', 'bind_address': '0.0.0.0'}, 'Datastore': {'location': '/d', 'filestore_directory': '/d'}}
        (t / 'ust.json').write_text(json.dumps(ust))
        (t / 'Dockerfile').write_text('FROM debian:12-slim\nCOPY velociraptor /usr/local/bin/velociraptor\nCOPY ust.json *.yaml /s/\n'
            'RUN chmod +x /usr/local/bin/velociraptor && mkdir /d && cd /s && velociraptor config generate --merge_file ust.json > server.yaml && velociraptor --config server.yaml config client > client.yaml && velociraptor --config server.yaml config api_client --name lab --role administrator,api api.yaml\n')
        d('build', '-q', '-t', OBRAZ, str(t))
        d('network', 'create', '--internal', SIEC)
        d('run', '-d', '--name', 'ns3406-serwer', '--network', SIEC, '--memory', '900m', OBRAZ, 'velociraptor', '--config', '/s/server.yaml', 'frontend')
        czekaj(lambda: 'true' in d('exec', 'ns3406-serwer', 'velociraptor', '--api_config', '/s/api.yaml', 'query', '--format', 'jsonl', 'SELECT TRUE AS ok FROM scope()', ok=False), 'serwer', 25)
        for y in sorted(KAT.glob('*.yaml')):
            vql('SELECT artifact_set(definition=D).name AS N FROM scope()', D=y.read_text(encoding='utf-8'))
        W = {'wersja': d('exec', 'ns3406-serwer', 'velociraptor', 'version').split('version: ')[1].split()[0], 'skrot': SKROT, 'rozmiar': len(PROBKA)}
        with ThreadPoolExecutor(5) as p:
            list(p.map(start_hosta, HOSTY[:-1]))
        czekaj(lambda: vql('SELECT count() AS N FROM clients() GROUP BY 1')[-1:] == [{'N': 19}], '19 hostów', 80)
        # 1. po nazwie
        c = time.time()
        h1 = poluj('Lab.Nazwa', 'nazwa')
        f = gotowe(h1, 19)
        W['nazwa'] = {'hostow': len(f), 'sekund': round(time.time() - c, 1), 'trafienia': wyniki(h1, 'Lab.Nazwa')}
        # 2. po skrócie
        c = time.time()
        h2 = poluj('Lab.Skrot', 'skrot', 'dict(Skrot=S, Rozmiar=R)', S=SKROT, R=len(PROBKA))
        f = gotowe(h2, 19)
        W['skrot_hunt'] = {'hostow': len(f), 'sekund': round(time.time() - c, 1), 'trafienia': wyniki(h2, 'Lab.Skrot')}
        # 3. host, który wrócił
        c = time.time()
        start_hosta('jq-20')
        f = gotowe(h2, 20)
        W['po_powrocie'] = {'hostow': len(f), 'sekund': round(time.time() - c, 1), 'trafienia': wyniki(h2, 'Lab.Skrot')}
        # 4. paczka tylko z trafień
        traf = sorted({x['Fqdn'] for x in W['po_powrocie']['trafienia']})
        kl = {x['H']: x['C'] for x in vql('SELECT client_id AS C, os_info.hostname AS H FROM clients()')}
        F = {h: vql('SELECT collect_client(client_id=C, artifacts="Lab.Triage", timeout=60).flow_id AS F FROM scope()', C=kl[h])[0]['F'] for h in traf}
        P = {}
        for h, fl in F.items():
            x = czekaj(lambda: [r for r in vql('SELECT state, total_uploaded_files AS N, total_uploaded_bytes AS B FROM flows(client_id=C, flow_id=F)', C=kl[h], F=fl) if r['state'] == 'FINISHED'], 'paczka ' + h)[0]
            r = vql('SELECT OSPath, Size, Kopia.sha256 AS S FROM source(client_id=C, flow_id=F, artifact="Lab.Triage")', C=kl[h], F=fl)
            prawd = {w.split()[1]: w.split()[0] for w in d('exec', 'ns3406-' + h, 'sha256sum', *[y['OSPath'] for y in r]).splitlines()}
            P[h] = {'plikow': x['N'], 'bajtow': x['B'], 'zgodne': sum(prawd[y['OSPath']] == y['S'] for y in r), 'pliki': [[y['OSPath'], y['Size']] for y in r]}
        W['paczki'] = P
        W['dysk_hosta_kb'] = int(d('exec', 'ns3406-jq-03', 'du', '-skx', '/').split()[0])
        W['kron'] = d('exec', 'ns3406-jq-03', 'cat', '/etc/cron.d/javaquest').strip()
        # 5. kto co uruchomił: dziennik audytu serwera
        W['audyt'] = vql('SELECT operation, principal, count() AS Ile FROM source(artifact="Server.Audit.Logs", client_id="server") GROUP BY operation, principal')
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(t, ignore_errors=True)
        if '--zostaw' not in sys.argv:
            sprzataj()


if __name__ == '__main__':
    main()
