"""Lab 29/05: raport ekspozycji fikcyjnej firmy oraz pomiary na prawdziwych, publicznych danych.

Uruchomienie:  python -I ns29_05_osint_lab.py [--json] [--domena twoja-domena.pl]
  --domena   dodatkowo pobiera nazwy z Certificate Transparency dla domeny, którą zarządzasz
Firma sklep-lab.example nie istnieje: repozytorium, dokument, strefa DNS i lista certyfikatów powstają w labie.
Prawdziwe źródła: Lista Ostrzeżeń CERT Polska, katalog HIBP, Pwned Passwords (wysyłamy tylko 5 znaków skrótu).
"""
import hashlib, io, json, os, re, shutil, subprocess, sys, tempfile, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')


def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl-lab'}), timeout=120) as r:
        return r.read().decode('utf-8')


def odleglosc(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        n = [i]
        for j, y in enumerate(b, 1):
            n.append(min(p[j] + 1, n[-1] + 1, p[j - 1] + (x != y)))
        p = n
    return p[-1]


def marki():
    """Czy wyszukiwanie literówek wystarczy? Sprawdzamy na prawdziwej liście."""
    dom = [x['DomainAddress'].lower().rstrip('.') for x in json.loads(get('https://hole.cert.pl/domains/v2/domains.json')) if not x['DeleteDate']]
    w = {}
    for m in ('allegro', 'vinted', 'inpost', 'olx'):
        fragment = literowka = 0
        for d in dom:
            czesci = [c for e in d.split('.')[:-1] for c in e.split('-') if c]
            if m in d:
                fragment += 1
            elif any(abs(len(c) - len(m)) <= 1 and c[0] == m[0] and odleglosc(c, m) == 1 for c in czesci):
                literowka += 1
        dokl = sum(1 for d in dom if any(odleglosc(e, m) <= 1 and e != m for e in d.split('.')[:-1] if abs(len(e) - len(m)) <= 1))
        w[m] = {'nazwa_w_domenie': fragment, 'sama_literowka': literowka, 'cala_etykieta_to_literowka': dokl}
    return len(dom), w


def hasla():
    w = []
    for h in ('Haslo123!', 'Polska2026!', 'Wiosna2026!', 'qwerty123', 'SklepLab2026!', 'kran-ósmy-lampart-wtorek-77'):
        s = hashlib.sha1(h.encode()).hexdigest().upper()
        odp = dict(x.split(':') for x in get('https://api.pwnedpasswords.com/range/' + s[:5]).split())
        w.append([h, s[:5], len(odp), int(odp.get(s[5:], 0))])
    return w


def wycieki():
    b = json.loads(get('https://haveibeenpwned.com/api/v3/breaches'))
    pl = [x for x in b if x['Domain'].endswith('.pl')]
    return {'wszystkie': len(b), 'z_haslami': sum('Passwords' in x['DataClasses'] for x in b), 'domeny_pl': len(pl),
            'konta_pl': sum(x['PwnCount'] for x in pl)}


def git(kat, *a, data=None, **k):
    e = {**os.environ, 'GIT_CONFIG_GLOBAL': os.devnull, 'GIT_CONFIG_NOSYSTEM': '1'}
    if data:
        e.update(GIT_AUTHOR_DATE=data, GIT_COMMITTER_DATE=data)
    return subprocess.run(['git', '-C', str(kat), *a], check=True, capture_output=True, text=True, encoding='utf-8', env=e).stdout


def firma(kat):
    Z = []                                     # (rodzaj, co, skąd, wpływ 1–5, łatwość 1–5)
    # Certificate Transparency i DNS
    ct = ['www', 'sklep', 'api', 'm', 'static', 'blog', 'poczta', 'vpn', 'jenkins', 'grafana-dev', 'test-2019', 'promo2023', 'panel-dostawcy', '*.k8s', 'status', 'cdn']
    strefa = {'www': 'A', 'sklep': 'A', 'api': 'A', 'm': 'A', 'static': 'A', 'blog': 'A', 'poczta': 'A', 'vpn': 'A', 'jenkins': 'A', 'grafana-dev': 'A',
              'promo2023': 'CNAME kampania-promo2023.hosting.example (nie istnieje)', 'panel-dostawcy': 'A', 'status': 'A', 'cdn': 'A'}
    zamierzone = {'www', 'sklep', 'api', 'm', 'static', 'blog', 'status', 'cdn', 'poczta', 'vpn', 'panel-dostawcy'}
    for n in ct:
        if n.startswith('*'):
            Z.append(('CT', n, 'certyfikat wieloznaczny ukrywa nazwy hostów', 1, 1))
        elif n not in strefa:
            Z.append(('CT', n, 'nazwa już nie istnieje w DNS', 1, 1))
        elif 'nie istnieje' in strefa[n]:
            Z.append(('DNS', n, 'rekord wskazuje usunięty zasób: możliwe przejęcie subdomeny', 4, 4))
        elif n not in zamierzone:
            Z.append(('CT', n, 'narzędzie wewnętrzne dostępne z Internetu', 5, 3))
    # Repozytorium publiczne z sekretem usuniętym w następnym commicie
    repo = kat / 'repo'
    repo.mkdir()
    git(repo, 'init', '-q', '-b', 'main')
    git(repo, 'config', 'user.name', 'J. Testowa')
    git(repo, 'config', 'user.email', 'j.testowa@sklep-lab.example')
    (repo / 'application.properties').write_text('spring.datasource.url=jdbc:postgresql://db-01.wew.sklep-lab.example/sklep\nspring.datasource.password=fikcyjne-haslo-2905\n', encoding='utf-8')
    git(repo, 'add', '.')
    git(repo, 'commit', '-q', '-m', 'start', data='2025-05-05T10:00:00+00:00')
    (repo / 'application.properties').write_text('spring.datasource.url=${DB_URL}\nspring.datasource.password=${DB_PASSWORD}\n', encoding='utf-8')
    git(repo, 'commit', '-q', '-am', 'usun haslo', data='2025-05-06T10:00:00+00:00')
    teraz, hist = (repo / 'application.properties').read_text(encoding='utf-8'), git(repo, 'log', '-p', '--all')
    wz = re.compile(r'password=(?!\$)(\S+)')
    sek = {'w_plikach': len(wz.findall(teraz)), 'w_historii': len(set(wz.findall(hist))), 'hosty': sorted(set(re.findall(r'[\w-]+\.wew\.sklep-lab\.example', hist))),
           'adresy_autorow': sorted(set(git(repo, 'log', '--format=%ae').split()))}
    Z.append(('Git', 'hasło w historii', 'usunięte z pliku, nadal w poprzednim commicie', 5, 5))
    Z.append(('Git', sek['hosty'][0], 'nazwa wewnętrznego serwera', 2, 2))
    # Metadane dokumentu
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w') as z:
        z.writestr('docProps/core.xml', '<cp:coreProperties xmlns:cp="a" xmlns:dc="b"><dc:creator>SKLEPLAB\\jtestowa</dc:creator><cp:lastModifiedBy>SKLEPLAB\\akowalski.admin</cp:lastModifiedBy></cp:coreProperties>')
        z.writestr('docProps/app.xml', '<Properties><Application>Microsoft Office Word</Application><AppVersion>16.0000</AppVersion><Template>\\\\fs01\\szablony\\oferta.dotx</Template></Properties>')
        z.writestr('word/document.xml', '<w/>')
    with zipfile.ZipFile(io.BytesIO(b.getvalue())) as z:
        t = z.read('docProps/core.xml').decode() + z.read('docProps/app.xml').decode()
    meta = re.findall(r'<(?:dc:creator|cp:lastModifiedBy|Template|AppVersion)>([^<]+)', t)
    Z.append(('Dokument', 'loginy i nazwa domeny', 'metadane pliku DOCX', 3, 3))
    Z.append(('Dokument', meta[-1], 'ścieżka serwera plików', 2, 2))
    Z.append(('Ogłoszenie', 'wersje systemów', 'oferta pracy wymienia dokładne wersje', 2, 2))
    Z.append(('Wyciek', '14 adresów pracowników', 'katalogi wycieków (przykład)', 4, 4))
    Z.append(('Domena', 'sklep-lab-dostawa.example', 'podobna domena z pocztą', 4, 3))
    poz = sorted(({'rodzaj': r, 'co': c, 'opis': o, 'ocena': w * l} for r, c, o, w, l in Z), key=lambda x: -x['ocena'])
    return {'nazwy_ct': len(ct), 'ustalenia': poz, 'pilne': [x for x in poz if x['ocena'] >= 12], 'git': sek, 'metadane': meta}


def moja_domena(d):
    n = set()
    for c in json.loads(get('https://api.certspotter.com/v1/issuances?domain=%s&include_subdomains=true&expand=dns_names' % d)):
        n |= set(c['dns_names'])
    return sorted(n)


def main():
    kat = Path(tempfile.mkdtemp(prefix='ns2905_', dir=os.environ.get('LAB_TMP')))

    def usun(f, p, e):
        os.chmod(p, 0o700)
        f(p)
    try:
        R = {'firma': firma(kat), 'hasla': hasla(), 'wycieki': wycieki()}
        R['lista'], R['marki'] = marki()
        if '--domena' in sys.argv:
            R['moja_domena'] = moja_domena(sys.argv[sys.argv.index('--domena') + 1])
        print(json.dumps(R, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        shutil.rmtree(kat, onexc=usun)


if __name__ == '__main__':
    main()
