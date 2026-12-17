"""Lab 29/03: od raportu PDF do STIX 2.1, serwera TAXII 2.1 i dopasowania w logach.

Uruchomienie:  python -I ns29_03_stix_lab.py [--json]
Wymaga: pip (instalacja do katalogu tymczasowego) i pdftotext (jest w Git for Windows).
Pobiera raport CERT Polska (6 MB) i ATT&CK v20.1 (ok. 50 MB); serwer TAXII (medallion) działa tylko na 127.0.0.1.
Wskaźniki pochodzą z raportu i służą tylko do porównań w pamięci: lab nie łączy się z żadnym z nich.
"""
import json, logging, os, re, shutil, subprocess, sys, tempfile, threading, time, urllib.request, uuid
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding='utf-8')
PDF = 'https://cert.pl/uploads/docs/CERT_Polska_Raport_Incydent_Sektor_Energii_2025.pdf'
ATTACK = 'https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack-20.1.json'
PAKIETY = ['stix2==3.0.2', 'stix2-validator==3.3.2', 'stix2-patterns==2.1.2', 'medallion==3.0.0']
TTP = '''T1133 T1078.003 T1053.005 T1569.002 T1053 T1134 T1484.001 T1222 T1562.013 T1070.004 T1003 T1558 T1087 T1083 T1680 T1046
T1135 T1057 T1018 T1016 T1049 T1033 T1021 T1602.002 T1665 T1105 T1090 T1219.002 T1567 T1567.004 T1485 T1561.002 T1490 T1529'''.split()
CLEAR = 'marking-definition--94868c89-83c2-464b-929b-a1a8aa3c8487'        # TLP:CLEAR (TLP 2.0, obiekt OASIS)
KOL = '8e1b6a3c-4e0e-4a5e-9c25-2b0f5b0c2903'
PLIKI = {'65099f30': 'Source.exe', '835b0d87': 'dynacom_update.exe', '60c70cdc': 'schtask.exe', 'd1389a1f': 'schtask.exe',
         '8759e79c': 'dynacom_update.ps1', 'f4e9a3dd': 'exp.ps1', '033cb31c': 'KB284726.ps1', '68192ca0': 'dynacom_update.ps1 (nieuzyskany)'}


def pobierz(u, p):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl-lab'}), timeout=180) as r, open(p, 'wb') as f:
        shutil.copyfileobj(r, f)


def wydobycie(tekst):
    hexy = lambda n: re.findall(r'(?<![0-9A-Fa-f])[0-9A-Fa-f]{%d}(?![0-9A-Fa-f])' % n, tekst)
    naiwne = sorted(set(re.findall(r'\b\d{1,3}(?:\.\d{1,3}){3}\b', tekst)))
    ip = sorted(set(re.findall(r'\b\d{1,3}(?:\.\d{1,3}){2}\[\.\]\d{1,3}\b', tekst)))
    # SHA-256 w tabelach jest złamany na dwa wiersze po 32 znaki; sklejamy tylko znane z tabel połówki
    pol = [h.lower() for h in hexy(32)]
    sha = {h.lower() for h in hexy(64)}
    dolne = {'71812ec5': '65099f30', 'e03f5aeb': '835b0d87', 'bb3d90df': '60c70cdc', '8398699d': 'd1389a1f', 'f2b46e61': '68192ca0'}
    gora = {h[:8]: h for h in pol}
    for d, g in dolne.items():
        if d in gora and g in gora:
            sha.add(gora[g] + gora[d])
    return {'naiwne_ip': naiwne, 'prawdziwe_ip': [x.replace('[.]', '.') for x in ip], 'polowki_jak_md5': len(set(pol)), 'sha256': sorted(sha)}


def buduj(stix2, W, teraz):
    cert = stix2.Identity(name='CERT Polska', identity_class='organization', sectors=['government-national'])
    autor = stix2.Identity(name='Lab javaQuest', identity_class='organization')
    znak = dict(created_by_ref=autor.id, object_marking_refs=[CLEAR], allow_custom=True)
    wid = datetime(2025, 12, 29, tzinfo=timezone.utc)
    dyno = stix2.Malware(name='DynoWiper', is_family=True, malware_types=['wiper'], **znak)
    lazy = stix2.Malware(name='LazyWiper', is_family=True, malware_types=['wiper'], **znak)
    obj, rel = [cert, autor, dyno, lazy], []
    for ip in W['prawdziwe_ip']:
        i = stix2.Indicator(name='Logowanie VPN lub serwer pośredni ' + ip, indicator_types=['malicious-activity'], pattern_type='stix',
                            pattern="[ipv4-addr:value = '%s']" % ip, valid_from=wid, valid_until=wid + timedelta(days=90), confidence=60, **znak)
        obj.append(i)
    for h in W['sha256']:
        rodz = lazy if h.startswith('033cb31c') else dyno
        i = stix2.Indicator(name=PLIKI.get(h[:8], 'plik'), indicator_types=['malicious-activity'], pattern_type='stix',
                            pattern="[file:hashes.'SHA-256' = '%s']" % h, valid_from=wid, confidence=95, **znak)
        obj.append(i)
        rel.append(stix2.Relationship(i, 'indicates', rodz, **znak))
    tech = stix2.AttackPattern(name='Group Policy Modification', external_references=[
        {'source_name': 'mitre-attack', 'external_id': 'T1484.001', 'url': 'https://attack.mitre.org/techniques/T1484/001/'}], **znak)
    obj.append(tech)
    rel += [stix2.Relationship(dyno, 'uses', tech, **znak), stix2.Relationship(lazy, 'uses', tech, **znak)]
    rap = stix2.Report(name='Incydent w sektorze energii 29.12.2025', report_types=['campaign'], published=datetime(2026, 1, 30, tzinfo=timezone.utc),
                       object_refs=[x.id for x in obj + rel], external_references=[{'source_name': 'CERT Polska', 'url': PDF}], **znak)
    return obj + rel + [rap], rap


def http(metoda, url, cialo=None, haslo='lab:lab', akc='application/taxii+json;version=2.1'):
    import base64
    n = {'Accept': akc, 'Authorization': 'Basic ' + base64.b64encode(haslo.encode()).decode()}
    if cialo is not None:
        n['Content-Type'] = 'application/taxii+json;version=2.1'
    z = urllib.request.Request(url, method=metoda, headers=n, data=None if cialo is None else json.dumps(cialo).encode())
    try:
        with urllib.request.urlopen(z, timeout=30) as r:
            return r.status, dict(r.headers), json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), {}


def serwer(kat):
    import medallion
    from werkzeug.serving import make_server, WSGIRequestHandler
    logging.getLogger('werkzeug').setLevel(logging.ERROR)
    logging.getLogger('medallion').setLevel(logging.ERROR)
    typ = 'application/taxii+json;version=2.1'
    dane = {'/discovery': {'title': 'Lab TAXII', 'description': 'tylko 127.0.0.1', 'default': 'http://127.0.0.1/api/', 'api_roots': ['http://127.0.0.1/api/']},
            'api': {'information': {'title': 'API', 'versions': [typ], 'max_content_length': 9765625}, 'status': [],
                    'collections': [{'id': KOL, 'title': 'Raporty publiczne', 'can_read': True, 'can_write': True,
                                     'media_types': ['application/stix+json;version=2.1'], 'objects': [], 'manifest': []},
                                    {'id': str(uuid.UUID(int=uuid.UUID(KOL).int + 1)), 'title': 'Tylko odczyt', 'can_read': True, 'can_write': False,
                                     'media_types': ['application/stix+json;version=2.1'], 'objects': [], 'manifest': []}]}}
    p, k = os.path.join(kat, 'dane.json'), os.path.join(kat, 'konfig.json')
    json.dump(dane, open(p, 'w'))
    json.dump({'backend': {'module': 'medallion.backends.memory_backend', 'module_class': 'MemoryBackend', 'filename': p},
               'users': {'lab': 'lab'}, 'taxii': {'max_page_size': 10}}, open(k, 'w'))

    class Cichy(WSGIRequestHandler):
        def log(self, *a):
            pass
    s = make_server('127.0.0.1', 0, medallion.load_app(k), request_handler=Cichy)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, 'http://127.0.0.1:%d' % s.server_port


def pobierz_wszystko(baza, **par):
    q = '&'.join('%s=%s' % x for x in par.items())
    wyn, strony, nastepna = [], 0, None
    while True:
        u = baza + '?limit=10' + ('&' + q if q else '') + ('&next=' + nastepna if nastepna else '')
        st, nag, d = http('GET', u)
        assert st == 200, (st, u)
        strony += 1
        wyn += d.get('objects', [])
        if not d.get('more'):
            return wyn, strony, nag
        nastepna = d['next']


def pasuje(wzorzec, typ, wartosc):
    """Tylko dwa proste kształty wzorca używane w labie; pełny język STIX jest dużo szerszy."""
    m = re.fullmatch(r"\[(ipv4-addr):value = '([^']+)'\]|\[(file):hashes\.'SHA-256' = '([0-9a-f]{64})'\]", wzorzec)
    return bool(m) and ((m[1], m[2]) == (typ, wartosc) or (m[3], m[4]) == (typ, wartosc.lower()))


def main():
    kat = tempfile.mkdtemp(prefix='ns2903_', dir=os.environ.get('LAB_TMP'))
    try:
        r = subprocess.run([sys.executable, __file__, '--worker', kat], stdout=subprocess.PIPE, text=True, encoding='utf-8')
        if r.returncode:
            sys.exit(r.returncode)
        print(r.stdout.strip() if '--json' in sys.argv else json.dumps(json.loads(r.stdout), ensure_ascii=False, indent=1))
    finally:
        shutil.rmtree(kat, ignore_errors=True)


def worker(kat):
    pip = os.path.join(kat, 'pip')
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--disable-pip-version-check', '--target', pip, *PAKIETY], check=True, stdout=sys.stderr)
    sys.path.insert(0, pip)
    import stix2, stix2validator
    from stix2patterns.v21.pattern import Pattern
    R = {}
    pobierz(PDF, os.path.join(kat, 'r.pdf'))
    subprocess.run(['pdftotext', '-layout', '-enc', 'UTF-8', os.path.join(kat, 'r.pdf'), os.path.join(kat, 'r.txt')], check=True)
    W = wydobycie(open(os.path.join(kat, 'r.txt'), encoding='utf-8').read())
    R['wydobycie'] = {**W, 'sha256': len(W['sha256'])}

    teraz = datetime.now(timezone.utc)
    ob, rap = buduj(stix2, W, teraz)
    js = [json.loads(o.serialize()) for o in ob]
    R['obiekty'] = {}
    for o in js:
        R['obiekty'][o['type']] = R['obiekty'].get(o['type'], 0) + 1
        if o['type'] == 'indicator':
            Pattern(o['pattern'])
    R['razem'] = len(js)
    R['przyklad'] = next(o for o in js if o['type'] == 'indicator' and '185.200.177.10' in o['pattern'])
    R['relacja'] = next(o for o in js if o['type'] == 'relationship')

    # Walidacja: poprawny zbiór i cztery celowe błędy
    opc = stix2validator.ValidationOptions(version='2.1')
    R['poprawny'] = stix2validator.validate_string(json.dumps({'type': 'bundle', 'id': 'bundle--' + str(uuid.uuid4()), 'objects': js}), opc).is_valid
    zle = []
    for opis, zmiana in [('brak pattern_type', lambda o: o.pop('pattern_type')),
                         ('valid_until przed valid_from', lambda o: o.update(valid_until='2025-01-01T00:00:00Z')),
                         ('wzorzec bez nawiasów', lambda o: o.update(pattern="ipv4-addr:value = '192.0.2.1'")),
                         ('confidence 150', lambda o: o.update(confidence=150))]:
        o = json.loads(json.dumps(R['przyklad']))
        zmiana(o)
        w = stix2validator.validate_string(json.dumps(o), opc)
        zle.append([opis, not w.is_valid, str(w.errors[0])[:140] if w.errors else ''])
    R['bledne'] = zle

    # TAXII
    s, adres = serwer(kat)
    kol = adres + '/api/collections/' + KOL + '/objects/'
    T = {'bez_hasla': http('GET', adres + '/taxii2/', haslo='lab:zle')[0], 'zly_accept': http('GET', kol, akc='application/json')[0]}
    st, nag, d = http('GET', adres + '/taxii2/')
    T['odkrywanie'] = [st, nag.get('Content-Type'), d.get('title')]
    st, _, d = http('POST', kol, {'objects': js})
    T['wyslanie'] = [st, d.get('status'), d.get('total_count'), d.get('success_count')]
    T['tylko_odczyt'] = http('POST', adres + '/api/collections/' + str(uuid.UUID(int=uuid.UUID(KOL).int + 1)) + '/objects/', {'objects': js[:1]})[0]
    wsz, strony, nag = pobierz_wszystko(kol)
    T['pobranie'] = [len(wsz), strony]
    kursor = nag.get('X-TAXII-Date-Added-Last')
    time.sleep(1.1)
    T['od_kursora'] = len(pobierz_wszystko(kol, added_after=kursor)[0])
    # Odwołanie jednego wskaźnika: ta sama tożsamość, nowa wersja
    ofiara = next(o for o in ob if o.type == 'indicator' and '193.200.17.163' in o.pattern)
    nowa = json.loads(ofiara.new_version(revoked=True).serialize())
    http('POST', kol, {'objects': [nowa]})
    zm = pobierz_wszystko(kol, added_after=kursor)[0]
    T['przyrost'] = [[o['type'], o.get('revoked'), o['id'] == ofiara.id] for o in zm]
    T['wersje'] = len(pobierz_wszystko(adres + '/api/collections/' + KOL + '/objects/' + ofiara.id + '/', **{'match[version]': 'all'})[0])
    R['taxii'] = T
    # Ponowne utworzenie zamiast nowej wersji
    ob2, _ = buduj(stix2, W, teraz)
    R['duplikaty'] = len({o.id for o in ob if o.type == 'indicator'} | {o.id for o in ob2 if o.type == 'indicator'})

    # Dopasowanie z uwzględnieniem czasu i odwołania
    klient = {}
    for o in wsz + zm:
        if o['id'] not in klient or o.get('modified', '') > klient[o['id']].get('modified', ''):
            klient[o['id']] = o
    wsk = [o for o in klient.values() if o['type'] == 'indicator']
    sha = W['sha256'][0]
    logi = [('2025-12-29T05:40:00Z', 'ipv4-addr', '185.200.177.10'), ('2025-12-20T21:00:00Z', 'ipv4-addr', '193.200.17.163'),
            ('2026-12-17T10:00:00Z', 'ipv4-addr', '159.69.50.242'), ('2026-12-17T10:05:00Z', 'file', sha), ('2025-12-29T06:00:00Z', 'ipv4-addr', '192.0.2.10')]
    D = []
    for t, typ, w in logi:
        tr = [o for o in wsk if pasuje(o['pattern'], typ, w)]
        czynne = [o for o in tr if not o.get('revoked') and o['valid_from'] <= t < o.get('valid_until', '9999')]
        D.append([t, typ, w if typ != 'file' else w[:8] + '…', len(tr), len(czynne)])
    R['dopasowanie'] = D

    # Techniki z raportu wobec ATT&CK v20.1
    pobierz(ATTACK, os.path.join(kat, 'a.json'))
    A = json.load(open(os.path.join(kat, 'a.json'), encoding='utf-8'))['objects']
    poid = {o['id']: o for o in A}
    ext = lambda o: next((x['external_id'] for x in o.get('external_references', []) if x['source_name'] == 'mitre-attack'), '?')
    tech = {}
    for o in A:
        if o['type'] == 'attack-pattern':
            e = ext(o)
            if e not in tech or tech[e].get('revoked'):
                tech[e] = o
    nast = {o['source_ref']: o['target_ref'] for o in A if o['type'] == 'relationship' and o['relationship_type'] == 'revoked-by'}
    R['attack'] = {'sprawdzone': len(TTP), 'brak': [t for t in TTP if t not in tech],
                   'odwolane': [[t, tech[t]['name'], ext(poid[nast[tech[t]['id']]]), poid[nast[tech[t]['id']]]['name']] for t in TTP
                                if t in tech and tech[t].get('revoked') and tech[t]['id'] in nast],
                   'wycofane': [t for t in TTP if t in tech and tech[t].get('x_mitre_deprecated')]}
    print(json.dumps(R, ensure_ascii=False))
    sys.stdout.flush()
    os._exit(0)


if __name__ == '__main__':
    worker(sys.argv[2]) if '--worker' in sys.argv else main()
