"""Lab 30/03: pięć huntów na nagraniu Sysmon i dziennika Windows z odtworzonej kampanii APT29 (OTRF Security-Datasets).

Uruchomienie:  python -I ns30_03_winhunt_lab.py [--json] [--dane katalog] [--db plik.sqlite]
Pobiera ok. 14 MB z przypiętego commitu i czyta JSON prosto z ZIP-a. Niczego z nagrania nie uruchamia.
Nagranie powstało w laboratorium (dmevals.local); hasło widoczne w wierszu polecenia jest zamazywane.
"""
import collections, json, os, re, shutil, sqlite3, sys, tempfile, urllib.request, zipfile

sys.stdout.reconfigure(encoding='utf-8')
COMMIT = 'd9d40ef123d2c87d5d3df28c96bcab4f0faccc87'
URL = f'https://raw.githubusercontent.com/OTRF/Security-Datasets/{COMMIT}/datasets/compound/apt29/day1/apt29_evals_day1_manual.zip'
bn = lambda s: (s or '').split('\\')[-1].lower()
POLA = ('Image', 'CommandLine', 'ParentImage', 'ParentCommandLine', 'User', 'UtcTime', 'IntegrityLevel')


def wczytaj(zip_):
    with zipfile.ZipFile(zip_) as z:
        for n in z.namelist():
            if n.endswith('.json'):
                with z.open(n) as f:
                    for l in f:
                        if l.strip():
                            yield json.loads(l)


def popraw(s):
    """Nagranie zapisało znak U+202E (odwrócenie kierunku tekstu) jako trzy błędnie odczytane bajty."""
    s = (s or '').replace('\u00e2\u20ac\u00ae', '<U+202E>').replace('\u202e', '<U+202E>')
    return re.sub(r'(?i)(\s-p\s+|\s-hp)\S+', r'\1***', s)


def main():
    kat = tempfile.mkdtemp(prefix='ns3003_', dir=os.environ.get('LAB_TMP'))
    try:
        zip_ = os.path.join(sys.argv[sys.argv.index('--dane') + 1] if '--dane' in sys.argv else kat, 'apt29_day1.zip')
        if not os.path.exists(zip_):
            with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'curl-lab'}), timeout=300) as r, open(zip_, 'wb') as f:
                shutil.copyfileobj(r, f)
        W = licz(zip_)
    finally:
        shutil.rmtree(kat, ignore_errors=True)
    if '--json' in sys.argv:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for k, v in W.items():
            print(k, json.dumps(v, ensure_ascii=False))


def licz(zip_):
    proc, lsass, uslugi, siec, n, hosty, bez_pol = [], [], [], [], 0, collections.Counter(), []
    for e in wczytaj(zip_):
        n += 1
        h = (e.get('Hostname') or '').split('.')[0]
        hosty[h] += 1
        sysmon, nr = 'Sysmon' in e['Channel'], e['EventID']
        if sysmon and nr == 1:
            if 'Image' not in e:                                      # kolektor nie rozebrał pól: zostaje tekst Message
                bez_pol.append(e)
                e = {**e, **dict(re.findall(r'(?m)^(\w+): (.*?)\r?$', e['Message']))}
            proc.append({'host': h, **{k: popraw(e.get(k)) for k in POLA}})
        elif sysmon and nr == 10 and bn(e.get('TargetImage')) == 'lsass.exe':
            lsass.append((h, e['SourceImage'], e['GrantedAccess'].lower(), e['UtcTime']))
        elif nr in (7045, 4697):
            uslugi.append((h, nr, e.get('ServiceName'), e.get('ImagePath') or e.get('ServiceFileName')))
        elif sysmon and nr == 3:
            siec.append((h, bn(e.get('Image')), str(e.get('DestinationIp')), str(e.get('DestinationPort')), str(e.get('Initiated'))))
    proc.sort(key=lambda p: p['UtcTime'])
    if '--db' in sys.argv:
        db = sqlite3.connect(sys.argv[sys.argv.index('--db') + 1])
        db.execute('CREATE TABLE procesy(host,%s)' % ','.join(POLA))
        db.executemany('INSERT INTO procesy VALUES(%s)' % ','.join('?' * 8), [(p['host'], *(p[k] for k in POLA)) for p in proc])
        db.execute('CREATE TABLE lsass(host,SourceImage,GrantedAccess,UtcTime)')
        db.executemany('INSERT INTO lsass VALUES(?,?,?,?)', lsass)
        db.commit()
    krotko = lambda p: [p['UtcTime'][11:19], p['host'], bn(p['ParentImage']), bn(p['Image']), p['CommandLine'][:130]]
    W = {'zdarzen': n, 'hosty': dict(hosty), 'procesy': len(proc), 'procesy_bez_pol': len(bez_pol), 'lsass_wszystkie': len(lsass)}
    W['bez_pol'] = [krotko(p) for p in proc if any(e['Message'].find(p['UtcTime']) > 0 for e in bez_pol)]
    W['zakres'] = [proc[0]['UtcTime'], proc[-1]['UtcTime']]
    # H1: procesy spoza zwykłych katalogów
    zwykle = re.compile(r'(?i)^c:\\(windows\\(?!temp\\)|program files( \(x86\))?\\|windowsazure\\|packages\\)')
    W['h1'] = [krotko(p) for p in proc if not zwykle.match(p['Image'])]
    # H2: powłoka uruchomiona przez nietypowego rodzica
    POWL = {'cmd.exe', 'powershell.exe', 'pwsh.exe', 'wscript.exe', 'cscript.exe'}
    h2 = [p for p in proc if bn(p['Image']) in POWL and bn(p['ParentImage']) not in POWL | {'explorer.exe'}]
    W['powloki'] = sum(bn(p['Image']) in POWL for p in proc)
    W['h2'] = [[k[0], k[1], k[2], v] for k, v in collections.Counter((p['host'], bn(p['ParentImage']), bn(p['Image'])) for p in h2).items()]
    W['h2_office'] = sum(bn(p['ParentImage']) in {'winword.exe', 'excel.exe', 'powerpnt.exe', 'outlook.exe'} for p in proc)
    W['office_procesy'] = sum(bn(p['Image']) in {'winword.exe', 'excel.exe', 'powerpnt.exe', 'outlook.exe'} for p in proc)
    # H3: LOLBins
    LOL = ('certutil.exe', 'mshta.exe', 'regsvr32.exe', 'rundll32.exe', 'bitsadmin.exe', 'installutil.exe')
    W['h3_licznik'] = {x: sum(bn(p['Image']) == x for p in proc) for x in LOL}
    W['h3'] = [krotko(p) for p in proc if bn(p['Image']) in LOL]
    # H4: odczyt pamięci LSASS (PROCESS_VM_READ = 0x10)
    W['h4_stos'] = sorted([[v, *k] for k, v in collections.Counter((h, bn(s), g) for h, s, g, _ in lsass).items()], reverse=True)
    W['h4'] = [[t[11:19], h, bn(s), g] for h, s, g, t in sorted(lsass, key=lambda x: x[3]) if int(g, 16) & 0x10]
    # H5: nowe usługi
    W['h5_wszystkie'] = len(uslugi)
    us = collections.Counter((h, re.sub(r'_[0-9a-f]{5,}$', '_{ID}', s), p) for h, nr, s, p in uslugi)
    W['h5_stos'] = [[v, *k] for k, v in us.items() if not k[1].endswith('_{ID}')]
    W['h5_uzytkownika'] = sum(v for k, v in us.items() if k[1].endswith('_{ID}'))
    W['sdelete'] = [krotko(p) for p in proc if bn(p['Image']).startswith('sdelete')]
    W['wybrane'] = [krotko(p) for p in proc if re.search(r'(?i)sdclt|control\.exe|psexe|hostui|javamtsup|\\rar\.exe|202E', p['Image'] + p['ParentImage'])]
    ip = collections.Counter((h, i, a, po) for h, i, a, po, _ in siec if not a.startswith(('127.', '0:', 'fe80', '224', '239', '::', 'ff')))
    W['siec'] = [[v, *k] for k, v in ip.most_common() if re.search(r'powershell|cod\.3|python|explorer|rundll32|hostui|java|system', k[1])]
    return W


if __name__ == '__main__':
    main()
