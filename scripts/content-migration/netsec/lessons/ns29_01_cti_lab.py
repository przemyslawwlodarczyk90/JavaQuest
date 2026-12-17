"""Lab 29/01: prawdziwe publiczne feedy zagrożeń i dopasowanie ich do (syntetycznych) logów firmy.

Uruchomienie:  python -I ns29_01_cti_lab.py [--json]
Pobiera ok. 27 MB do katalogu tymczasowego i usuwa go po pracy. Łączy się tylko z wydawcami list;
z żadnym adresem ani domeną z listy się nie łączy i nie odpytuje o nie DNS.
Logi są syntetyczne, więc poprawna odpowiedź jest znana i można policzyć trafność.
"""
import bisect, collections, csv, ipaddress, json, os, random, shutil, statistics, sys, tempfile, urllib.request
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding='utf-8')
WL = 'https://raw.githubusercontent.com/MISP/misp-warninglists/main/lists/%s/list.json'
ZRODLA = {
    'cert': 'https://hole.cert.pl/domains/v2/domains.json',
    'feodo': 'https://feodotracker.abuse.ch/downloads/ipblocklist_aggressive.csv',
    'kev': 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
    'tor': 'https://check.torproject.org/torbulkexitlist',
    'cins': 'https://cinsscore.com/list/ci-badguys.txt',
    'blde': 'https://lists.blocklist.de/lists/all.txt',
    'top': WL % 'cisco_top1000', 'aws': WL % 'amazon-aws', 'cf': WL % 'cloudflare',
}
WSPOLNE = ('pages.dev', 'workers.dev', 'vercel.app', 'amazonaws.com', 'weebly.com', 'netlify.app', 'github.io', 'r2.dev')
# Zwykłe nazwy odwiedzane przez pracowników; dwie ostatnie to legalne witryny na wspólnych platformach.
LEGALNE = ['github.com', 'repo.maven.apache.org', 'stackoverflow.com', 'allegro.pl', 'www.olx.pl', 'inpost.pl', 'www.gov.pl',
           'outlook.office365.com', 'teams.microsoft.com', 's3.eu-central-1.amazonaws.com', 'docs.spring.io', 'www.onet.pl',
           'dokumentacja-firmy.pages.dev', 'panel-partnera.vercel.app']


def pobierz(kat):
    for n, u in ZRODLA.items():
        zad = urllib.request.Request(u, headers={'User-Agent': 'curl-lab'})
        with urllib.request.urlopen(zad, timeout=120) as r, open(os.path.join(kat, n), 'wb') as f:
            shutil.copyfileobj(r, f)


def linie(kat, n):
    with open(os.path.join(kat, n), encoding='utf-8') as f:
        return [x.strip() for x in f if x.strip() and not x.startswith('#')]


def js(kat, n):
    with open(os.path.join(kat, n), encoding='utf-8') as f:
        return json.load(f)


class Zakresy:
    def __init__(self, lista):
        s = ipaddress.collapse_addresses(ipaddress.ip_network(x, strict=False) for x in lista if ':' not in x)
        self.z = [(int(x.network_address), int(x.broadcast_address)) for x in s]
        self.p = [a for a, _ in self.z]

    def __contains__(self, ip):
        i = int(ipaddress.ip_address(ip))
        k = bisect.bisect(self.p, i) - 1
        return k >= 0 and self.z[k][1] >= i


def norm(d):
    return d.strip().rstrip('.').lower()


def rodzice(d):
    """a.b.c.pl → a.b.c.pl, b.c.pl, c.pl (bez samej końcówki)."""
    e = d.split('.')
    return ['.'.join(e[i:]) for i in range(len(e) - 1)]


def main():
    baza = os.environ.get('LAB_TMP')
    kat = tempfile.mkdtemp(prefix='ns2901_', dir=baza)
    try:
        pobierz(kat)
        wynik = analiza(kat)
    finally:
        shutil.rmtree(kat, ignore_errors=True)
    print(json.dumps(wynik, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


def analiza(kat):
    teraz = datetime.now(timezone.utc).replace(microsecond=0)
    R = {'data': teraz.date().isoformat()}

    # 1. Profil feedów
    cert = js(kat, 'cert')
    czynne = {norm(x['DomainAddress']): datetime.fromisoformat(x['InsertDate']) for x in cert if not x['DeleteDate']}
    wiek = {d: (teraz - t).days for d, t in czynne.items()}
    R['cert'] = {'wszystkie': len(cert), 'czynne': len(czynne), 'wycofane': sum(1 for x in cert if x['DeleteDate']),
                 'mediana_wieku': statistics.median(wiek.values()), 'najstarszy': max(wiek.values()),
                 'nowe_7d': sum(w < 7 for w in wiek.values()), 'nowe_30d': sum(w < 30 for w in wiek.values())}
    R['cert_marki'] = {m: sum(m in d for d in czynne) for m in ('allegro', 'olx', 'vinted', 'inpost', 'gov')}
    R['cert_wspolne'] = {s: sum(d.endswith('.' + s) for d in czynne) for s in WSPOLNE}
    feodo = {r[1]: r for r in csv.reader(linie(kat, 'feodo')) if len(r) >= 6 and r[1] != 'dst_ip'}
    ost = [(teraz.date() - datetime.fromisoformat(r[4]).date()).days for r in feodo.values() if r[4]]
    R['feodo'] = {'adresy': len(feodo), 'mediana_dni_od_aktywnosci': statistics.median(ost), 'najswiezszy_dni': min(ost)}
    ip = {'feodo': set(feodo), 'tor': set(linie(kat, 'tor')), 'cins': set(linie(kat, 'cins')), 'blde': set(linie(kat, 'blde'))}
    R['rozmiary'] = {k: len(v) for k, v in ip.items()}
    R['wspolne_pary'] = {a + '+' + b: len(ip[a] & ip[b]) for a in ip for b in ip if a < b}
    R['suma_ip'] = len(set().union(*ip.values()))
    R['w_dwoch_lub_wiecej'] = sum(1 for _, n in collections.Counter(x for v in ip.values() for x in v).items() if n > 1)
    aws, cf = Zakresy(js(kat, 'aws')['list']), Zakresy(js(kat, 'cf')['list'])
    R['w_aws'] = {k: sum(1 for x in v if ':' not in x and x in aws) for k, v in ip.items()}
    R['w_cloudflare'] = {k: sum(1 for x in v if ':' not in x and x in cf) for k, v in ip.items()}

    # 2. Wymaganie wywiadowcze (PIR): które wykorzystywane podatności dotyczą NASZEGO stosu?
    kev = js(kat, 'kev')['vulnerabilities']
    stos = {('Apache', 'Tomcat'), ('Apache', 'Log4j2'), ('Apache', 'ActiveMQ'), ('Jenkins', 'Jenkins'),
            ('Atlassian', 'Confluence Data Center and Server'), ('VMware', 'Spring Framework')}
    nasze = [v for v in kev if (v['vendorProject'], v['product']) in stos or 'spring' in (v['product'] + v['vulnerabilityName']).lower()]
    rok = (teraz.date() - timedelta(days=365)).isoformat()
    R['kev'] = {'wszystkie': len(kev), 'ransomware': sum(v['knownRansomwareCampaignUse'] == 'Known' for v in kev),
                'ostatni_rok': sum(v['dateAdded'] >= rok for v in kev), 'nasz_stos': len(nasze),
                'nasz_stos_rok': sorted((v['dateAdded'], v['cveID'], v['product']) for v in nasze if v['dateAdded'] >= rok)}

    # 3. Syntetyczna doba logów firmy z czterema ukrytymi prawdziwymi trafieniami
    rnd = random.Random(2901)
    swieze = sorted(d for d, w in wiek.items() if w < 7 and d.count('.') == 1 and d.isascii())
    nasze_f = rnd.sample(swieze, 3)
    stary_c2 = min((r for r in feodo.values() if r[4]), key=lambda r: (r[4], r[1]))[1]
    isac_ip = '203.0.113.50'                       # wpis z zamkniętej grupy zaufania (TLP:AMBER), adres dokumentacyjny
    dns, proxy, www = [], [], []
    for i in range(20000):
        dns.append(('stacja-%02d' % rnd.randrange(1, 61), rnd.choice(LEGALNE), False))
    dns += [('stacja-07', nasze_f[0], True), ('stacja-21', nasze_f[1].upper() + '.', True), ('stacja-33', 'logowanie.' + nasze_f[2], True)]
    for i in range(3000):
        proxy.append(('srv-%d' % rnd.randrange(1, 9), '192.0.2.%d' % rnd.randrange(1, 200), 443, False))
    proxy += [('srv-4', isac_ip, 8443, True), ('srv-2', stary_c2, 443, False)]
    skanery = rnd.sample(sorted(x for x in ip['cins'] | ip['blde'] if ':' not in x), 420)
    for a in skanery:
        www.append((a, rnd.choice(['/wp-login.php', '/.env', '/phpmyadmin/', '/actuator/env']), rnd.choice([404, 404, 403]), False))
    for a in rnd.sample(sorted(x for x in ip['tor'] if ':' not in x), 6):
        www.append((a, '/koszyk', 200, False))
    for i in range(9000):
        www.append(('198.51.100.%d' % rnd.randrange(1, 255), '/produkt/%d' % rnd.randrange(500), 200, False))
    R['log'] = {'dns': len(dns), 'polaczenia': len(proxy), 'www': len(www), 'prawdziwe': 4}

    # 4. Trzy strategie dopasowania
    def licz(nazwa, trafienia):
        tp = sum(1 for t in trafienia if t[-1])
        return {'nazwa': nazwa, 'alerty': len(trafienia), 'prawdziwe': tp, 'pominiete': 4 - tp,
                'trafnosc': round(100 * tp / max(1, len(trafienia)), 1)}
    wszystkie_ip = set().union(*ip.values())
    koncowki = {'.'.join(d.split('.')[-2:]) for d in czynne}
    uciete = [r for r in dns if '.'.join(norm(r[1]).split('.')[-2:]) in koncowki]
    dokladne = [r for r in dns if r[1] in czynne]
    poprawne = [r for r in dns if any(p in czynne for p in rodzice(norm(r[1])))]
    wych = [r for r in proxy if r[1] in wszystkie_ip]
    wej = [r for r in www if r[0] in wszystkie_ip]
    swieze_ip = {a for a in feodo if feodo[a][4] and (teraz.date() - datetime.fromisoformat(feodo[a][4]).date()).days <= 90}
    wych_sw = [r for r in proxy if r[1] in swieze_ip or (r[1], r[2]) == (isac_ip, 8443)]
    R['strategie'] = [
        licz('dwie ostatnie etykiety + każdy adres', uciete + wych + wej),
        licz('dokładny napis + każdy adres', dokladne + wych + wej),
        licz('nazwa i jej rodzice + wyjście, do 90 dni', poprawne + wych_sw),
    ]
    R['skladniki'] = {'uciete_dns': len(uciete), 'dokladne_dns': len(dokladne), 'poprawne_dns': len(poprawne),
                      'wejscie_www': len(wej), 'wejscie_tor': sum(1 for r in wej if r[1] == '/koszyk'), 'wyjscie': len(wych),
                      'uciete_legalne': sorted({norm(r[1]) for r in uciete if not r[2]})}
    R['stary_c2'] = {'ostatnio': feodo[stary_c2][4], 'malware': feodo[stary_c2][5]}
    R['wartosc_zrodel'] = {'CERT Polska': 3, 'zamknięta grupa (ISAC)': 1, 'Feodo': 0, 'CINS i blocklist.de': 0, 'Tor': 0}
    assert R['strategie'][2]['prawdziwe'] == 4 and len(nasze_f) == 3
    return R


if __name__ == '__main__':
    main()
