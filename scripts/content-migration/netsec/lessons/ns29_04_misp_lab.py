"""Lab 29/04: prawdziwy MISP 3 w Dockerze — zdarzenia, korelacja, feedy, warninglisty, udostępnianie i eksport do Suricaty.

Uruchomienie:  python -I ns29_04_misp_lab.py [--json] [--zostaw] [--dziala]
  --zostaw   nie usuwa kontenerów (panel: http://localhost:18080, login i hasło niżej)
  --dziala   używa już uruchomionego labu
Wymaga Dockera, ok. 4,5 GB na obrazy i ok. 1,2 GB RAM. Pierwszy start trwa 5–8 minut.
Panel jest dostępny tylko na 127.0.0.1; hasła i klucz są fikcyjne i służą wyłącznie temu labowi.
"""
import collections, json, os, random, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
TU = Path(__file__).parent
sys.path.insert(0, str(TU / 'ns28_wspolne'))
SIEC, P = 'ns2904', 'ns2904-'
REJ = 'ghcr.io/misp/misp-docker/'
OBRAZY = {'redis': 'ghcr.io/valkey-io/valkey:7.2', 'db': 'ghcr.io/mariadb/mariadb:10.11', 'core': REJ + 'misp-core:latest', 'web': REJ + 'misp-nginx:latest'}
SUR = 'jasonish/suricata:8.0.8'
BAZA, KLUCZ, HASLO = 'http://localhost:18080', 'abcdefghijklmnopqrstuvwxyz01234567892904', 'Lab-Haslo-2904-Xy!'
IP_WEJ = '185.200.177.10 193.200.17.163 185.82.127.20 41.111.178.225 72.62.35.76 89.116.111.143 194.61.121.178 159.69.50.242'.split()
IP_WYJ = '31.172.71.5'
SHA = {'Source.exe': '65099f306d27c8bcdd7ba3062c012d2471812ec5e06678096394b238210f0f7c', 'KB284726.ps1': '033cb31c081ff4292f82e528f5cb78a503816462daba8cc18a6c4531009602c2'}


def sh(*a, **k):
    r = subprocess.run(a, capture_output=True, text=True, encoding='utf-8', **k)
    if r.returncode:
        raise RuntimeError(' '.join(a[:6]) + '\n' + r.stdout[-500:] + r.stderr[-1500:])
    return r.stdout


def api(sciezka, dane=None, klucz=KLUCZ, tekst=False):
    z = urllib.request.Request(BAZA.replace('localhost', '127.0.0.1') + sciezka, data=None if dane is None else json.dumps(dane).encode(),
                               headers={'Authorization': klucz, 'Accept': 'application/json', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(z, timeout=300) as r:
            t = r.read().decode()
            return t if tekst else json.loads(t)
    except urllib.error.HTTPError as e:
        return {'_kod': e.code}


def start():
    sh('docker', 'network', 'create', SIEC)
    run = lambda n, alias, mem, *x: sh('docker', 'run', '-d', '--name', P + n, '--network', SIEC, '--network-alias', alias, '--memory', mem, *x)
    run('redis', 'redis', '96m', OBRAZY['redis'], 'valkey-server', '--requirepass', 'redispassword', '--save', '')
    run('db', 'db', '450m', '-e', 'MYSQL_USER=misp', '-e', 'MYSQL_PASSWORD=example', '-e', 'MYSQL_ROOT_PASSWORD=password', '-e', 'MYSQL_DATABASE=misp',
        OBRAZY['db'], '--innodb-buffer-pool-size=128M', '--performance-schema=OFF')
    time.sleep(20)
    e = dict(BASE_URL=BAZA, ADMIN_EMAIL='admin@lab.example', ADMIN_PASSWORD=HASLO, ADMIN_KEY=KLUCZ, ADMIN_ORG='LAB', MYSQL_HOST='db', MYSQL_PORT='3306',
             MYSQL_USER='misp', MYSQL_PASSWORD='example', MYSQL_DATABASE='misp', REDIS_HOST='redis', REDIS_PORT='6379', REDIS_PASSWORD='redispassword',
             PHP_LISTEN_FPM='true', FASTCGI_LISTEN_STATUS='misp-core:9003', PHP_MEMORY_LIMIT='700M', PHP_FCGI_CHILDREN='3', DISABLE_IPV6='true',
             DISABLE_CA_REFRESH='true', SUPERVISOR_HOST='127.0.0.1', SUPERVISOR_USERNAME='supervisor', SUPERVISOR_PASSWORD='supervisor',
             AUTOCONF_GPG='false', TZ='UTC')
    run('core', 'misp-core', '1300m', *[y for k, v in e.items() for y in ('-e', k + '=' + v)], OBRAZY['core'])
    run('web', 'misp-web', '96m', '-p', '127.0.0.1:18080:8080', '-e', 'BASE_URL=' + BAZA, '-e', 'FASTCGI_LISTEN=misp-core:9002',
        '-e', 'FASTCGI_LISTEN_STATUS=misp-core:9003', '-e', 'DISABLE_IPV6=true', '-e', 'TZ=UTC', OBRAZY['web'])
    for _ in range(120):
        time.sleep(10)
        try:
            if 'version' in api('/servers/getVersion'):
                return
        except Exception:
            pass
    raise RuntimeError('MISP nie wystartował:\n' + sh('docker', 'logs', '--tail', '20', P + 'core'))


def stop(przed):
    for n in OBRAZY:
        subprocess.run(['docker', 'rm', '-f', '-v', P + n], capture_output=True)
    subprocess.run(['docker', 'network', 'rm', SIEC], capture_output=True)
    for o in [*OBRAZY.values(), SUR]:
        if o not in przed:
            subprocess.run(['docker', 'rmi', o], capture_output=True)


def atr(typ, kat, w, ids=True, kom='', **x):
    return dict(type=typ, category=kat, value=w, to_ids=ids, comment=kom, **x)


def publikuj(nr):
    api('/events/publish/%s' % nr, {})
    for _ in range(40):
        time.sleep(2)
        if api('/events/view/%s' % nr)['Event']['published']:
            return


def reguly(**x):
    return [r for r in api('/attributes/restSearch', {'returnFormat': 'suricata', 'to_ids': True, **x}, tekst=True).splitlines() if r.startswith('alert')]


def suricata(kat, nazwa, rg):
    (kat / (nazwa + '.rules')).write_text('\n'.join(rg) + '\n', encoding='utf-8', newline='\n')
    wy = kat / nazwa
    wy.mkdir()
    sh('docker', 'run', '--rm', '--network', 'none', '-v', '%s:/d' % kat, '--entrypoint', 'suricata', SUR, '-r', '/d/ruch.pcap', '-S', '/d/%s.rules' % nazwa,
       '-l', '/d/' + nazwa, '-k', 'none', '--runmode', 'single', '--set', 'vars.address-groups.HOME_NET=[10.0.0.0/8]')
    al = [json.loads(x) for x in (wy / 'eve.json').read_text(encoding='utf-8').splitlines() if '"event_type":"alert"' in x]
    return dict(collections.Counter(a['alert']['metadata']['misp_ioc'][0] for a in al))


def ruch(plik):
    from pcapgen import Pcap
    rnd = random.Random(2904)
    p, t = Pcap(rnd), 1766988000.0
    for i in range(40):
        p.dns(t + i * 20, '10.0.5.%d' % rnd.randrange(10, 30), '8.8.8.8', 'repo.maven.apache.org', odp=['192.0.2.80'])
        p.sesja(t + i * 20 + 1, '10.0.5.%d' % rnd.randrange(10, 30), '192.0.2.80', 443, [(0.05, 'c', b'x' * 200), (0.05, 's', b'y' * 900)])
    p.sesja(t + 100, '185.200.177.10', '10.0.0.5', 443, [(0.05, 'c', b'a' * 300), (0.05, 's', b'b' * 700)])
    p.sesja(t + 400, '10.0.5.20', IP_WYJ, 50443, [(0.05, 'c', b'P' * 1200), (0.05, 's', b'OK')])
    p.zapisz(plik)


def badanie(kat):
    R = {'wersja': api('/servers/getVersion')['version']}
    # 1. Zdarzenie z raportu
    a = [atr('ip-src', 'Network activity', x, kom='logowania do VPN') for x in IP_WEJ]
    a += [atr('ip-dst', 'Network activity', IP_WYJ, kom='serwer pośredni, odbiór danych'), atr('ip-dst', 'Network activity', '8.8.8.8', kom='wpis dodany omyłkowo')]
    a += [atr('sha256', 'Payload delivery', v, kom=k) for k, v in SHA.items()]
    a += [atr('text', 'Other', 'Custom GPO Task', False, 'nazwa zadania')]
    e1 = api('/events/add', {'Event': {'info': 'CERT Polska: atak na sektor energii 29.12.2025', 'date': '2025-12-29', 'distribution': '1', 'threat_level_id': '1',
                                       'analysis': '2', 'Attribute': a}})['Event']
    R['e1'] = {'atrybuty': len(e1['Attribute']), 'do_ids': sum(x['to_ids'] for x in e1['Attribute'])}
    for t in ('tlp:clear', 'misp-galaxy:mitre-attack-pattern="Group Policy Modification - T1484.001"'):
        api('/tags/attachTagToObject', {'uuid': e1['uuid'], 'tag': t})
    R['reguly_przed_publikacja'] = len(reguly(eventid=e1['id']))
    publikuj(e1['id'])
    w = api('/events/view/' + e1['id'])['Event']
    R['e1'].update(tagi=[t['name'] for t in w.get('Tag', [])], galaktyki=[[g['name'], c['value']] for g in w.get('Galaxy', []) for c in g['GalaxyCluster']])

    # 2. Dwa feedy w pamięci podręcznej (bez tworzenia zdarzeń)
    lista = urllib.request.urlopen(urllib.request.Request('https://lists.blocklist.de/lists/all.txt', headers={'User-Agent': 'curl-lab'}), timeout=60).read().decode().split()
    skaner = next(x for x in lista if ':' not in x and x not in IP_WEJ)
    F = {}
    for n, u in (('blocklist.de', 'https://lists.blocklist.de/lists/all.txt'), ('Tor', 'https://check.torproject.org/torbulkexitlist')):
        f = api('/feeds/add', {'Feed': {'name': n, 'provider': n, 'url': u, 'source_format': 'freetext', 'input_source': 'network', 'enabled': True,
                                        'caching_enabled': True, 'distribution': '0'}})['Feed']
        api('/feeds/cacheFeeds/' + f['id'], {})
        F[n] = f['id']
    time.sleep(40)
    R['feedy'] = {n: api('/feeds/view/' + i)['Feed'].get('cached_elements') for n, i in F.items()}

    # 3. Nasze obserwacje i korelacja
    e2 = api('/events/add', {'Event': {'info': 'Nasze logi VPN i WWW', 'distribution': '0', 'threat_level_id': '3', 'analysis': '0', 'Attribute': [
        atr('ip-src', 'Network activity', '185.200.177.10', False, 'logowanie VPN konta serwis'), atr('ip-src', 'Network activity', skaner, False, 'skan strony WWW'),
        atr('ip-src', 'Network activity', '198.51.100.20', False, 'logowanie pracownika')]}})['Event']
    w = api('/events/restSearch', {'returnFormat': 'json', 'eventid': e2['id'], 'includeFeedCorrelations': True})['response'][0]['Event']
    R['e2'] = {'powiazane': [x['Event']['info'] for x in w.get('RelatedEvent', [])],
               'feedy': {('skaner' if x['value'] == skaner else x['value']): [f['name'] for f in x.get('Feed', [])] for x in w['Attribute']}}

    # 4. Warninglisty i eksport
    R['ostrzezenie_przed'] = api('/warninglists/checkValue', ['8.8.8.8'])
    rb = reguly(eventid=e1['id'])
    R['wlaczone'] = api('/warninglists/toggleEnable', {'name': ['%public DNS%'], 'enabled': True}).get('success')
    o = api('/warninglists/checkValue', ['8.8.8.8', '185.200.177.10'])
    R['ostrzezenie'] = {k: [x['name'] for x in v] for k, v in o.items()}
    rz = reguly(eventid=e1['id'], enforceWarninglist=True)
    R['reguly'] = {'bez_ostrzezen': len(rb), 'z_ostrzezeniami': len(rz), 'przyklad': next(x for x in rz if IP_WYJ in x)}
    ruch(str(kat / 'ruch.pcap'))
    R['alerty'] = {'bez': suricata(kat, 'bez', rb), 'z': suricata(kat, 'z', rz)}

    # 5. Udostępnianie: druga organizacja widzi tylko to, na co pozwala distribution
    org = api('/admin/organisations/add', {'name': 'PARTNER', 'local': True})['Organisation']
    u = api('/admin/users/add', {'User': {'email': 'analityk@partner.example', 'org_id': org['id'], 'role_id': '3', 'password': HASLO, 'change_pw': False}})
    k2 = api('/auth_keys/add/' + u['User']['id'], {'comment': 'lab'})['AuthKey']['authkey_raw']
    widzi = lambda i: '_kod' not in api('/events/view/' + i, klucz=k2)
    R['partner'] = {'zdarzenie z raportu (distribution 1)': widzi(e1['id']), 'nasze logi (distribution 0)': widzi(e2['id'])}

    # 6. Zaobserwowanie i STIX
    api('/sightings/add', {'value': '185.200.177.10', 'source': 'vpn-gw'})
    api('/sightings/add', {'value': '8.8.8.8', 'source': 'siem', 'type': '1'})
    s = api('/sightings/listSightings/' + e1['id'] + '/event', {})
    R['sightings'] = dict(collections.Counter({'0': 'zaobserwowano', '1': 'fałszywy alarm'}[str(x['Sighting']['type'])] for x in s))
    st = api('/events/restSearch', {'returnFormat': 'stix2', 'eventid': e1['id']})
    st = st if 'objects' in st else st.get('response', st)
    R['stix'] = dict(collections.Counter(x['type'] for x in st['objects']))
    R['pamiec'] = [x.split('|') for x in sh('docker', 'stats', '--no-stream', '--format', '{{.Name}}|{{.MemUsage}}').splitlines() if x.startswith(P)]
    return R


def main():
    przed = set(sh('docker', 'images', '--format', '{{.Repository}}:{{.Tag}}').split())
    kat = Path(tempfile.mkdtemp(prefix='ns2904_', dir=os.environ.get('LAB_TMP')))
    try:
        if '--dziala' not in sys.argv:
            start()
        R = badanie(kat)
        print(json.dumps(R, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(kat, ignore_errors=True)
        if '--zostaw' not in sys.argv:
            stop(przed)


if __name__ == '__main__':
    main()
