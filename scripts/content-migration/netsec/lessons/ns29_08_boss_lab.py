"""Lab 29/08 (Boss): obrona sterowana wywiadem — raport CERT Polska → STIX, Sigma i Suricata → polowanie w 14 dniach logów.

Uruchomienie:  python -I ns29_08_boss_lab.py [--json] [--keep-image]
Wymaga: pip (pakiety do katalogu tymczasowego) i Dockera dla Suricaty (obraz jasonish/suricata:8.0.8, ok. 600 MB).
Logi i ruch są syntetyczne. Ukryty atak używa technik z raportu, ale innych adresów, nazw i hashy.
"""
import collections, json, os, random, re, shutil, sqlite3, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).with_suffix('')
sys.path.insert(0, str(KAT.parent / 'ns28_wspolne'))
PAKIETY = ['pysigma==2.5.0', 'pysigma-backend-sqlite==2.3.0', 'stix2==3.0.2', 'stix2-validator==3.3.2']
SUR = 'jasonish/suricata:8.0.8'
IOC_IP = {'185.200.177.10', '31.172.71.5', '193.200.17.163', '185.82.127.20', '41.111.178.225', '72.62.35.76', '89.116.111.143', '194.61.121.178', '159.69.50.242'}
IOC_SHA = {'65099f306d27c8bcdd7ba3062c012d2471812ec5e06678096394b238210f0f7c', '835b0d87ed2d49899ab6f9479cddb8b4e03f5aeb2365c50a51f9088dcede68d5',
           '60c70cdcb1e998bffed2e6e7298e1ab6bb3d90df04e437486c04e77c411cae4b', 'd1389a1ff652f8ca5576f10e9fa2bf8e8398699ddfc87ddd3e26adb201242160',
           '033cb31c081ff4292f82e528f5cb78a503816462daba8cc18a6c4531009602c2'}
KOL = ['timestamp', 'EventID', 'Hostname', 'User', 'Image', 'CommandLine', 'Sha256', 'TaskName', 'Autor', 'action', 'user', 'remip', 'mfa', 'atak']
START = datetime(2026, 12, 1)
SYS = 'C:\\Windows\\System32\\'
PS = SYS + 'WindowsPowerShell\\v1.0\\powershell.exe'


def logi():
    R, w = random.Random(2908), []

    def d(dzien, godz, atak=0, **k):
        w.append({'timestamp': (START + timedelta(days=dzien, hours=godz)).strftime('%Y-%m-%d %H:%M:%S'), 'atak': atak, **k})

    def proc(dz, g, h, u, im, cl, atak=0):
        d(dz, g, atak, EventID=1, Hostname=h, User='LAB\\' + u, Image=im, CommandLine=cl, Sha256='%064x' % R.getrandbits(256))
    # tło: zwykłe procesy i logowania VPN
    for _ in range(24000):
        proc(R.randrange(14), R.uniform(6, 20), 'LAP-%03d' % R.randint(1, 150), 'u%03d' % R.randint(1, 150), R.choice(['C:\\Program Files\\App\\app.exe', SYS + 'svchost.exe', SYS + 'cmd.exe']), R.choice(['app.exe', 'svchost.exe -k netsvcs', 'cmd.exe /c dir']))
    for _ in range(1600):
        d(R.randrange(14), R.uniform(5, 22), action='tunnel-up', user='u%03d' % R.randint(1, 150), remip='203.0.113.%d' % R.randint(1, 200), mfa='tak', Hostname='FGT-1')
    # legalne działania podobne do ataku
    for dz in range(14):
        proc(dz, 1.5, 'SRV-BACKUP', 'svc_backup', SYS + 'vssadmin.exe', 'vssadmin create shadow /for=D:')
        for g in (3, 15):
            d(dz, g, action='tunnel-up', user='serwis-klima', remip='198.51.100.30', mfa='nie', Hostname='FGT-1')
    for i in range(150):
        d(4, 12 + i / 900, EventID=4698, Hostname='LAP-%03d' % (i + 1), TaskName='\\Firma\\Aktualizacja agenta', Autor='LAB\\svc_wdrozenia')
    for i in range(60):
        d(R.randrange(14), R.uniform(8, 16), EventID=4698, Hostname='LAP-%03d' % R.randint(1, 150), TaskName='\\Przegladarka\\Aktualizacja %d' % R.randint(1, 40), Autor='NT AUTHORITY\\SYSTEM')
    proc(2, 10, 'SRV-FILE-2', 'adm.ola', PS, "powershell New-NetFirewallRule -DisplayName 'SMB pliki' -Protocol TCP -LocalPort 445 -Action Allow")
    proc(6, 11, 'LAP-044', 'adm.jan', SYS + 'cmd.exe', 'cmd /c tasklist > diag.txt && netstat -ano >> diag.txt && arp -a >> diag.txt')
    proc(9, 14, 'SRV-DC-2', 'adm.ola', SYS + 'vssadmin.exe', 'vssadmin create shadow /for=C:')         # test odtwarzania, jest zgłoszenie
    # wejścia z adresów z raportu: nieudane próby na portalu (szum)
    for ip in ('185.82.127.20', '72.62.35.76'):
        d(3, 4.2, action='ssl-login-fail', user='admin', remip=ip, mfa='nie', Hostname='FGT-1')
    # ATAK: te same techniki, nowe wskaźniki
    d(5, 2.1, 1, action='tunnel-up', user='serwis-hmi', remip='192.0.2.66', mfa='nie', Hostname='FGT-1')
    proc(5, 2.6, 'SRV-JUMP', 'serwis-hmi', SYS + 'cmd.exe', 'cmd.exe /c "tasklist > C:\\Windows\\TEMP\\o.log && netstat -nao >> C:\\Windows\\TEMP\\o.log && arp -a >> C:\\Windows\\TEMP\\o.log"', 1)
    proc(7, 1.2, 'SRV-HMI-1', 'serwis-hmi', PS, "powershell.exe New-NetFirewallRule -Name 'Windows Telemetry' -Protocol TCP -LocalPort 445 -Action Allow", 1)
    proc(10, 2.4, 'SRV-DC-1', 'adm.zdalny', SYS + 'vssadmin.exe', 'vssadmin.exe create shadow /for=C:', 1)
    proc(10, 2.5, 'SRV-DC-1', 'adm.zdalny', SYS + 'reg.exe', 'reg save HKLM\\SAM C:\\Windows\\Temp\\s.hiv', 1)
    proc(10, 2.51, 'SRV-DC-1', 'adm.zdalny', SYS + 'reg.exe', 'reg save HKLM\\SYSTEM C:\\Windows\\Temp\\y.hiv', 1)
    for i in range(37):
        d(13, 5 + i / 600, 1, EventID=4698, Hostname='LAP-%03d' % (i + 20), TaskName='\\Policy Refresh', Autor='LAB\\adm.zdalny')
    return sorted(w, key=lambda x: x['timestamp'])


def ruch(plik):
    from pcapgen import Pcap
    R = random.Random(29081)
    p, t0 = Pcap(R), (START.replace(tzinfo=timezone.utc) + timedelta(days=10, hours=2)).timestamp()
    zad = lambda m, h, ua, c: ('%s /x HTTP/1.1\r\nHost: %s\r\nUser-Agent: %s\r\nContent-Type: application/octet-stream\r\nContent-Length: %d\r\n\r\n' % (m, h, ua, len(c))).encode() + c
    ok = b'HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nOK'
    UA = 'Mozilla/5.0 (Windows NT; Windows NT 10.0; pl-PL) WindowsPowerShell/5.1.20348.1'
    zip_ = b'PK\x03\x04' + bytes(R.getrandbits(8) for _ in range(900))
    for i in range(60):                       # skrypty administratorów: pobieranie i telemetria
        p.sesja(t0 + i * 50, '10.0.3.%d' % R.randint(10, 40), '192.0.2.%d' % R.randint(100, 110), 80, [(.05, 'c', zad('GET', 'repo.example', UA, b'')), (.05, 's', ok)])
        p.sesja(t0 + i * 50 + 9, '10.0.3.%d' % R.randint(10, 40), '192.0.2.120', 80, [(.05, 'c', zad('POST', 'telemetria.example', UA, b'{"stan":"ok"}')), (.05, 's', ok)])
    for i in range(5):                        # ZIP do wewnętrznego repozytorium
        p.sesja(t0 + i * 300 + 20, '10.0.3.12', '10.0.9.9', 8081, [(.05, 'c', zad('POST', 'artefakty.wew', UA, zip_)), (.05, 's', ok)])
    for i in range(12):                       # legalna synchronizacja na nietypowym porcie
        p.sesja(t0 + i * 200 + 33, '10.0.3.%d' % (20 + i), '192.0.2.130', 8443, [(.05, 'c', b'\x16\x03\x01' + b'a' * 200), (.05, 's', b'b' * 300)])
    p.sesja(t0 + 2460, '10.0.1.5', '192.0.2.77', 50443, [(.05, 'c', zad('POST', '192.0.2.77:50443', UA, zip_)), (.05, 's', ok)])      # ATAK
    p.zapisz(plik)


def sigma(tekst, ev):
    from sigma.backends.sqlite import sqliteBackend
    from sigma.collection import SigmaCollection
    from sigma.correlations import SigmaCorrelationRule
    from sigma.processing.conditions import LogsourceCondition
    from sigma.processing.pipeline import ProcessingItem, ProcessingPipeline
    from sigma.processing.transformations import AddConditionTransformation
    b = sqliteBackend(ProcessingPipeline(items=[ProcessingItem(AddConditionTransformation({'EventID': 1}), rule_conditions=[LogsourceCondition(category='process_creation')])]))
    db = sqlite3.connect(':memory:')
    db.row_factory = sqlite3.Row
    kol = [k for k in KOL if k != 'user'] + ['uzytkownik']
    db.execute('CREATE TABLE logs(' + ','.join('`%s` %s' % (k, 'INTEGER' if k in ('EventID', 'atak') else 'TEXT') for k in kol) + ')')
    db.executemany('INSERT INTO logs VALUES(%s)' % ','.join('?' * len(kol)), [tuple(e.get('user' if k == 'uzytkownik' else k) for k in kol) for e in ev])
    w, zb = {}, SigmaCollection.from_yaml(tekst.replace('    user: ', '    uzytkownik: '))
    for r in zb.rules:
        kor = isinstance(r, SigmaCorrelationRule)
        q = b.convert_correlation_rule(r) if kor else b.convert_rule(r)
        n = str(r.id)[-2:]
        if n == '90':
            continue
        wier = [dict(x) for y in (q or r.get_conversion_result()) for x in db.execute(y)]
        if kor:
            nazwy = {json.loads(x['group_keys'])['TaskName'].lower() for x in wier}        # backend zapisuje klucz małymi literami
            src = [e for e in ev if (e.get('TaskName') or '').lower() in nazwy]
            w[n] = {'tytul': r.title, 'alerty': len(nazwy), 'prawdziwe': sum(any(e['atak'] for e in src if e['TaskName'].lower() == z) for z in nazwy), 'hosty': len({e['Hostname'] for e in src})}
        else:
            w[n] = {'tytul': r.title, 'alerty': len(wier), 'prawdziwe': sum(x['atak'] for x in wier), 'pierwszy': min((x['timestamp'] for x in wier), default=None)}
    return w


def suricata(kat, reguly, nazwa):
    (kat / (nazwa + '.rules')).write_text(reguly, encoding='utf-8', newline='\n')
    (kat / nazwa).mkdir()
    r = subprocess.run(['docker', 'run', '--rm', '--network', 'none', '-v', '%s:/d' % kat, '--entrypoint', 'suricata', SUR, '-r', '/d/ruch.pcap', '-S', '/d/%s.rules' % nazwa, '-l', '/d/' + nazwa,
                        '-k', 'none', '--runmode', 'single', '--set', 'vars.address-groups.HOME_NET=[10.0.0.0/8]', '--set', 'vars.address-groups.EXTERNAL_NET=!$HOME_NET'], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-1500:])
    al = [json.loads(x) for x in (kat / nazwa / 'eve.json').read_text(encoding='utf-8').splitlines() if '"event_type":"alert"' in x]
    return [[a['alert']['signature_id'], a['src_ip'], a['dest_ip'], a['dest_port']] for a in al]


def stix(tekst):
    import stix2, stix2validator, yaml
    autor = stix2.Identity(name='Zespół CTI (lab)', identity_class='organization')
    ob, wz = [autor], lambda t: re.fullmatch(r'attack\.(t\d{4}(?:\.\d{3})?)', t)
    tech = {}
    for r in yaml.safe_load_all(tekst):
        i = stix2.Indicator(name=r['title'], pattern_type='sigma', pattern=yaml.safe_dump(r, allow_unicode=True), valid_from='2026-12-17T00:00:00Z', indicator_types=['malicious-activity'], created_by_ref=autor.id)
        ob.append(i)
        for t in filter(None, map(wz, r['tags'])):
            e = t[1].upper()
            if e not in tech:
                tech[e] = stix2.AttackPattern(name=e, external_references=[{'source_name': 'mitre-attack', 'external_id': e}], created_by_ref=autor.id)
                ob.append(tech[e])
            ob.append(stix2.Relationship(i, 'indicates', tech[e], created_by_ref=autor.id))
    b = stix2.Bundle(objects=ob)
    return {'obiekty': dict(collections.Counter(o.type for o in ob)), 'poprawny': stix2validator.validate_string(b.serialize(), stix2validator.ValidationOptions(version='2.1')).is_valid}


def main():
    if '--worker' in sys.argv:
        return worker(Path(sys.argv[2]))
    mial = subprocess.run(['docker', 'image', 'inspect', SUR], capture_output=True).returncode == 0
    kat = Path(tempfile.mkdtemp(prefix='ns2908_', dir=os.environ.get('LAB_TMP')))
    try:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--disable-pip-version-check', '--target', str(kat / 'pip'), *PAKIETY], check=True, stdout=sys.stderr)
        r = subprocess.run([sys.executable, '-I', __file__, '--worker', str(kat)], stdout=subprocess.PIPE, text=True, encoding='utf-8')
        if r.returncode:
            sys.exit(r.returncode)
        print(r.stdout.strip() if '--json' in sys.argv else json.dumps(json.loads(r.stdout), ensure_ascii=False, indent=1))
    finally:
        shutil.rmtree(kat, ignore_errors=True)
        if not mial and '--keep-image' not in sys.argv:
            subprocess.run(['docker', 'rmi', SUR], capture_output=True)


def worker(kat):
    sys.path.insert(0, str(kat / 'pip'))
    ev, tekst, rg = logi(), (KAT / 'sigma.yml').read_text(encoding='utf-8'), (KAT / 'suricata.rules').read_text(encoding='utf-8')
    W = {'zdarzen': len(ev), 'zdarzen_ataku': sum(e['atak'] for e in ev)}
    ioc = [e for e in ev if e.get('remip') in IOC_IP or e.get('Sha256') in IOC_SHA]
    W['ioc'] = {'trafienia': len(ioc), 'prawdziwe': sum(e['atak'] for e in ioc), 'opis': sorted({(e['action'], e['remip']) for e in ioc})}
    W['nazwy'] = {n: sum(n.lower() in json.dumps(e).lower() for e in ev) for n in ('Custom GPO Task', 'Microsoft Update', 'outlog.txt', 'rsocx')}
    bez = re.sub(r' and not (kopia|serwery|wdrozenia|partner)\b', '', tekst)
    W['sigma_bez'], W['sigma'] = sigma(bez, ev), sigma(tekst, ev)
    ruch(str(kat / 'ruch.pcap'))
    ioc_r = '\n'.join('alert ip $HOME_NET any -> %s any (msg:"IoC"; sid:%d; rev:1;)' % (x, 2908100 + i) for i, x in enumerate(sorted(IOC_IP))) + '\n'
    s = suricata(kat, rg, 'ttp')
    W['suricata'] = {'ioc': len(suricata(kat, ioc_r, 'ioc')), '2908001': [x[1:] for x in s if x[0] == 2908001], '2908002': len([x for x in s if x[0] == 2908002]),
                     '2908002_prawdziwe': len([x for x in s if x[0] == 2908002 and x[2] == '192.0.2.77'])}
    os_czasu = []
    for e in ev:
        if e['atak'] and (e.get('EventID') != 4698 or not any('zadanie' in x[2] for x in os_czasu)):
            os_czasu.append([e['timestamp'], e['Hostname'], 'zadanie ' + e['TaskName'] if e.get('EventID') == 4698 else e.get('CommandLine') or 'VPN %s z %s, MFA: %s' % (e['user'], e['remip'], e['mfa'])])
    W['os'] = os_czasu
    W['okno_dni'] = round((datetime.fromisoformat(os_czasu[-1][0]) - datetime.fromisoformat(os_czasu[0][0])).total_seconds() / 86400, 1)
    W['stix'] = stix(tekst)
    print(json.dumps(W, ensure_ascii=False))


if __name__ == '__main__':
    main()
