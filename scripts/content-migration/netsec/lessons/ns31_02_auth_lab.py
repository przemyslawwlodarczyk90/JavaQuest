"""Lab 31/02: SPF, DKIM i DMARC dla domeny sklep.example — wdrożenie etapami i raporty zbiorcze.

Uruchomienie:  python -I ns31_02_auth_lab.py [--json | --xml plik | --sprawdz katalog_z_dkimpy_i_pyspf]
Podpisy RSA, skróty i ocena SPF/DMARC liczą się naprawdę (ns31_wspolne/poczta.py). DNS to słownik, a ruch jest syntetyczny.
--sprawdz porównuje każdy wynik z bibliotekami dkimpy i pyspf.
"""
import json, sys
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent / 'ns31_wspolne'))
import poczta as P

sys.stdout.reconfigure(encoding='utf-8')
T0 = datetime(2026, 12, 1, 9, tzinfo=timezone(timedelta(hours=1)))
K, K_LIST, K_HELP, K_OBCY = (P.klucz(100 + i, 2048 if i == 0 else 1024) for i in range(4))
pub = lambda k: ['v=DKIM1; k=rsa; p=' + P.pub_b64(k)]
TXT = lambda n, *w: {(n, 'TXT'): list(w)}
USLUGI = {**TXT('spf.newsletter.example', 'v=spf1 ip4:203.0.113.0/26 ~all'), **TXT('n1._domainkey.newsletter.example', *pub(K_LIST)), **TXT('odbicia.newsletter.example', 'v=spf1 include:spf.newsletter.example -all'),
          **TXT('spf.helpdesk.example', 'v=spf1 ip4:203.0.113.64/27 ~all'), **TXT('h._domainkey.helpdesk.example', *pub(K_HELP)),
          **TXT('vps.example', 'v=spf1 ip4:192.0.2.99 -all')}
SPF1 = 'v=spf1 ip4:198.51.100.10 -all'
SPF2 = 'v=spf1 ip4:198.51.100.10 ip4:198.51.100.64/28 include:spf.newsletter.example include:spf.helpdesk.example -all'


def wiad(od='Sklep <zamowienia@sklep.example>', temat='Zamówienie 1042', nr=1, dod=()):
    g = ['From: ' + od, 'To: Klient <klient@odbiorca.example>', 'Subject: ' + temat, 'Date: ' + P.format_datetime(T0), 'Message-ID: <%d@sklep.example>' % nr, *dod, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8']
    return ('\r\n'.join(g) + '\r\n\r\nDziękujemy za zakupy.\r\nNumer zamówienia: 1042\r\n').encode()


# ---------- 1. Wdrożenie etapami ----------
# źródło: (nazwa, uczciwe?, dzienna liczba wiadomości, IP, domena koperty, podpisy przed naprawą, podpisy po naprawie, domena From)
ZR = [
    ('serwer poczty', 1, 3200, '198.51.100.10', 'sklep.example', [], ['s'], 'sklep.example'),
    ('aplikacja Spring', 1, 5400, '198.51.100.70', 'sklep.example', [], ['s'], 'sklep.example'),
    ('newsletter', 1, 8000, '203.0.113.20', 'odbicia.newsletter.example', ['n'], ['n', 's'], 'sklep.example'),
    ('helpdesk', 1, 600, '203.0.113.70', 'sklep.example', ['h'], ['h', 's'], 'sklep.example'),
    ('przekazane dalej', 1, 150, '192.0.2.200', 'sklep.example', [], ['s'], 'sklep.example'),
    ('lista dyskusyjna', 1, 40, '192.0.2.210', 'lista.example', [], ['s', 'zmiana'], 'sklep.example'),
    ('podszycie: ta sama domena', 0, 900, '192.0.2.99', 'sklep.example', [], [], 'sklep.example'),
    ('podszycie: własny SPF', 0, 350, '192.0.2.99', 'vps.example', [], [], 'sklep.example'),
    ('podszycie: zmyślona subdomena', 0, 120, '192.0.2.99', 'vps.example', [], [], 'faktury.sklep.example'),
]
ETAPY = [
    ('1. stan początkowy, p=none', SPF1, 'v=DMARC1; p=none; rua=mailto:dmarc@sklep.example', 0),
    ('2. błąd: od razu p=reject', SPF1, 'v=DMARC1; p=reject; rua=mailto:dmarc@sklep.example', 0),
    ('3. po naprawie, p=none', SPF2, 'v=DMARC1; p=none; rua=mailto:dmarc@sklep.example', 1),
    ('4. próba, p=quarantine; t=y', SPF2, 'v=DMARC1; p=quarantine; t=y; rua=mailto:dmarc@sklep.example', 1),
    ('5. p=quarantine; np=reject', SPF2, 'v=DMARC1; p=quarantine; np=reject; rua=mailto:dmarc@sklep.example', 1),
    ('6. p=reject', SPF2, 'v=DMARC1; p=reject; rua=mailto:dmarc@sklep.example', 1),
]


def strefa(spf, dmarc, dkim=True):
    d = {**USLUGI, **TXT('sklep.example', spf), **TXT('_dmarc.sklep.example', dmarc)}
    if dkim:
        d.update(TXT('s2026._domainkey.sklep.example', *pub(K)))
    return P.Dns(d)


def zbuduj(z, po):
    nazwa, _, _, _, _, przed, popr, od = z
    m = wiad('Sklep <zamowienia@%s>' % od, nr=ZR.index(z) + 1)
    for p in (popr if po else przed):
        if p == 'zmiana':
            m = m.replace(b'Subject: ', b'Subject: [lista] ')
        else:
            m = P.podpisz(m, *{'s': ('sklep.example', 's2026', K), 'n': ('newsletter.example', 'n1', K_LIST), 'h': ('helpdesk.example', 'h', K_HELP)}[p])
    return m


ocenione = []                                    # do porównania z bibliotekami


def etap(nazwa, spf, dm, po):
    dns, wier = strefa(spf, dm), []
    for z in ZR:
        m = zbuduj(z, po)
        sw, sp, _ = P.spf(z[3], z[4], dns)
        dk = P.dkim(m, dns)
        ocenione.append((z[3], z[4], m, dns, sw, dk))
        d = P.dmarc(z[7], sw, z[4], dk, dns)
        los = 'none' if d['wynik'] == 'pass' else d['polityka']
        wier.append({'zrodlo': z[0], 'dobre': z[1], 'ile': z[2], 'ip': z[3], 'spf': sw, 'spf_dom': z[4], 'spf_wyr': d['spf_wyr'], 'dkim': [[x[0], x[1], x[2]] for x in dk], 'dkim_wyr': d['dkim_wyr'], 'dmarc': d['wynik'], 'los': los, 'od': z[7]})
    s = lambda f: sum(w['ile'] for w in wier if f(w))
    return {'etap': nazwa, 'rekord': dm, 'wiersze': wier, 'dobre_razem': s(lambda w: w['dobre']), 'dobre_zatrzymane': s(lambda w: w['dobre'] and w['los'] != 'none'), 'dobre_odrzucone': s(lambda w: w['dobre'] and w['los'] == 'reject'),
            'zle_razem': s(lambda w: not w['dobre']), 'zle_zatrzymane': s(lambda w: not w['dobre'] and w['los'] != 'none'), 'dobre_dmarc_pass': s(lambda w: w['dobre'] and w['dmarc'] == 'pass')}


def raport_xml(e):
    """Raport zbiorczy w układzie RFC 9990."""
    NS = 'urn:ietf:params:xml:ns:dmarc-2.0'
    f = ET.Element('feedback', xmlns=NS)

    def el(r, n, t=None):
        x = ET.SubElement(r, n)
        x.text = None if t is None else str(t)
        return x
    el(f, 'version', '1.0')
    m = el(f, 'report_metadata')
    for n, t in (('org_name', 'odbiorca.example'), ('email', 'raporty@odbiorca.example'), ('report_id', '20261201.sklep')):
        el(m, n, t)
    d = el(m, 'date_range')
    el(d, 'begin', 1796083200)
    el(d, 'end', 1796169599)
    t = P.tagi(e['rekord'])
    p = el(f, 'policy_published')
    for n, w in (('domain', 'sklep.example'), ('discovery_method', 'treewalk'), ('p', t['p']), ('testing', t.get('t', 'n'))):
        el(p, n, w)
    for w in e['wiersze']:
        r = el(f, 'record')
        x = el(r, 'row')
        el(x, 'source_ip', w['ip'])
        el(x, 'count', w['ile'])
        y = el(x, 'policy_evaluated')
        el(y, 'disposition', w['los'])
        el(y, 'dkim', 'pass' if w['dkim_wyr'] else 'fail')
        el(y, 'spf', 'pass' if w['spf_wyr'] else 'fail')
        el(el(r, 'identifiers'), 'header_from', w['od'])
        a = el(r, 'auth_results')
        for wyn, dom, sel in w['dkim']:
            q = el(a, 'dkim')
            el(q, 'domain', dom)
            el(q, 'selector', sel)
            el(q, 'result', wyn)
        q = el(a, 'spf')
        el(q, 'domain', w['spf_dom'])
        el(q, 'result', w['spf'])
    ET.indent(f)
    return ET.tostring(f, encoding='unicode')


def czytaj_xml(x):
    """Analityk nie zna nazw źródeł: widzi IP, liczby i wyniki."""
    ns = {'d': 'urn:ietf:params:xml:ns:dmarc-2.0'}
    w = []
    for r in ET.fromstring(x).findall('d:record', ns):
        g = lambda s: r.findtext(s, namespaces=ns)
        w.append([g('d:row/d:source_ip'), int(g('d:row/d:count')), g('d:identifiers/d:header_from'), g('d:row/d:policy_evaluated/d:spf'), g('d:row/d:policy_evaluated/d:dkim'), g('d:auth_results/d:spf/d:domain'),
                  ','.join(x.findtext('d:domain', namespaces=ns) for x in r.findall('d:auth_results/d:dkim', ns)) or '-'])
    return sorted(w, key=lambda r: -r[1])


# ---------- 2. Limit zapytań SPF ----------
def limit_spf():
    r = {}
    for i in range(1, 5):
        r.update(TXT('spf.usluga%d.example' % i, 'v=spf1 include:a.usluga%d.example include:b.usluga%d.example ~all' % (i, i)))
        r.update(TXT('a.usluga%d.example' % i, 'v=spf1 ip4:203.0.113.%d ~all' % (10 * i)))
        r.update(TXT('b.usluga%d.example' % i, 'v=spf1 ip4:203.0.113.%d ~all' % (10 * i + 1)))
    r.update({('sklep.example', 'MX'): ['mx.sklep.example'], ('mx.sklep.example', 'A'): ['198.51.100.10']})
    w = []
    for opis, rek in (('mx + 4 usługi', 'v=spf1 mx ' + ' '.join('include:spf.usluga%d.example' % i for i in range(1, 5)) + ' -all'),
                      ('ip4 + 3 usługi', 'v=spf1 ip4:198.51.100.10 ' + ' '.join('include:spf.usluga%d.example' % i for i in range(1, 4)) + ' -all'),
                      ('+all', 'v=spf1 +all'), ('dwa rekordy', None)):
        dns = P.Dns({**r, ('sklep.example', 'TXT'): [rek] if rek else ['v=spf1 mx -all', 'v=spf1 ip4:203.0.113.10 -all']})
        for ip in ('198.51.100.10', '203.0.113.41', '192.0.2.99'):
            x = P.spf(ip, 'sklep.example', dns)
            ocenione.append((ip, 'sklep.example', None, dns, x[0], None))
            w.append([opis, ip, *x])
    return w


# ---------- 3. Co psuje podpis DKIM ----------
def zmiany():
    dns = strefa(SPF2, 'v=DMARC1; p=reject')
    zam = lambda a, b: lambda m: m.replace(a, b, 1)
    Z = [
        ('bez zmian', lambda m: m),
        ('nowy nagłówek Received na górze', lambda m: b'Received: from a.example by b.example; Tue, 01 Dec 2026 09:00:05 +0100\r\n' + m),
        ('dwie spacje w temacie', zam('Zamówienie 1042'.encode(), 'Zamówienie  1042'.encode())),
        ('spacje na końcu wiersza treści', zam(b'zakupy.\r\n', b'zakupy.  \r\n')),
        ('puste wiersze na końcu', lambda m: m + b'\r\n\r\n'),
        ('[lista] przed tematem', zam(b'Subject: ', b'Subject: [lista] ')),
        ('stopka dopisana do treści', lambda m: m + b'-- \r\nWypisz sie: https://lista.example/\r\n'),
        ('zmieniony numer zamówienia', zam(b'ia: 1042', b'ia: 9999')),
    ]
    w = []
    for opis, f in Z:
        x = []
        for c in ('simple/simple', 'relaxed/relaxed'):
            m = f(P.podpisz(wiad(), 'sklep.example', 's2026', K, c=c))
            dk = P.dkim(m, dns)
            ocenione.append((None, None, m, dns, None, dk))
            x.append(dk[0][0])
        w.append([opis, *x])
    # l= i podwójny From
    d = {}
    tresc = len(P.kan_tresc(P.rozdziel(wiad())[1]))
    for n, kw, f in (('l= i dopisana treść', {'extra': ' l=%d;' % tresc}, lambda m: m + b'Nowy numer konta: 00 0000\r\n'),
                     ('drugi From, h=from', {}, lambda m: b'From: Bank <bok@bank.example>\r\n' + m),
                     ('drugi From, h=from:from', {'h': 'from:from:to:subject:date:message-id'}, lambda m: b'From: Bank <bok@bank.example>\r\n' + m)):
        m = f(P.podpisz(wiad(), 'sklep.example', 's2026', K, **kw))
        dk = P.dkim(m, dns)
        ocenione.append((None, None, m, dns, None, dk))
        d[n] = dk[0][0]
    return w, d


# ---------- 4. Wyrównanie i wyszukiwanie polityki ----------
def polityki():
    baza = {**TXT('_dmarc.firma.example', 'v=DMARC1; p=reject; sp=quarantine; np=reject'), **TXT('firma.example', 'v=spf1 -all'), **TXT('poczta.firma.example', 'v=spf1 -all'), **TXT('_dmarc.hr.firma.example', 'v=DMARC1; p=none')}
    dns = P.Dns(baza)
    scisle = P.Dns({**baza, **TXT('_dmarc.firma.example', 'v=DMARC1; p=reject; adkim=s; aspf=s')})
    dk = lambda d: [('pass', d, 's', '')]
    w = []
    for opis, od, sw, sd, k, D in (('DKIM z subdomeny', 'firma.example', 'none', 'x.example', dk('poczta.firma.example'), dns), ('to samo, adkim=s', 'firma.example', 'none', 'x.example', dk('poczta.firma.example'), scisle),
                                   ('DKIM obcej usługi', 'firma.example', 'pass', 'usluga.example', dk('usluga.example'), dns), ('istniejąca subdomena', 'poczta.firma.example', 'fail', 'poczta.firma.example', [], dns),
                                   ('subdomena z własnym rekordem', 'hr.firma.example', 'fail', 'hr.firma.example', [], dns), ('zmyślona subdomena', 'zarzad.firma.example', 'none', 'x.example', [], dns),
                                   ('domena bez DMARC', 'inna.example', 'fail', 'inna.example', [], dns)):
        r = P.dmarc(od, sw, sd, k, D)
        w.append([opis, od, r['wynik'], r['polityka'] or '-', r['skad'] or '-'])
    d2 = P.Dns(TXT('_dmarc.firma.example', 'v=DMARC1; p=reject'))
    P.drzewo('a.b.c.d.e.f.g.h.i.j.mail.firma.example', d2)
    return w, [n for _, n in d2.zapytania]


def sprawdz(kat):
    sys.path.insert(0, kat)
    import dkim, spf
    zg = {'dkim': 0, 'spf': 0, 'razem_dkim': 0, 'razem_spf': 0}
    for ip, dom, m, dns, sw, dk in ocenione:
        if dk:
            f = lambda n, timeout=5: (dns.r.get((n.decode().rstrip('.').lower(), 'TXT'), [''])[0]).encode()
            v = dkim.DKIM(m, minkey=1024)
            for i, x in enumerate(dk):
                zg['razem_dkim'] += 1
                try:
                    ok = v.verify(idx=i, dnsfunc=f)
                except dkim.DKIMException:
                    ok = False
                zg['dkim'] += ok == (x[0] == 'pass')
                if ok != (x[0] == 'pass'):
                    print('RÓŻNICA DKIM', x, ok, m[:60])
        if sw:
            def DNSLookup(name, qtype, *a, **k):
                n = name.rstrip('.').lower()
                o = dns.r.get((n, qtype), [])
                return [((name, qtype), (10, x) if qtype == 'MX' else (x.encode(),) if qtype == 'TXT' else x) for x in o]
            spf.DNSLookup = DNSLookup
            r = spf.check2(i=ip, s='x@' + dom, h='helo.example')[0]
            zg['razem_spf'] += 1
            zg['spf'] += r == sw
            if r != sw:
                print('RÓŻNICA SPF', ip, dom, sw, r)
    print(zg)


def main():
    et = [etap(*e) for e in ETAPY]
    x1 = raport_xml(et[0])
    if '--xml' in sys.argv:
        Path(sys.argv[sys.argv.index('--xml') + 1]).write_text(x1, encoding='utf-8')
        return
    dk, dk2 = zmiany()
    pol, drz = polityki()
    W = {'etapy': et, 'raport1': czytaj_xml(x1), 'raport3': czytaj_xml(raport_xml(et[2])), 'xml': x1.split('<record>')[0] + '<record>' + x1.split('<record>')[3].rstrip(), 'limit': limit_spf(), 'dkim': dk, 'dkim_sztuczki': dk2,
         'polityki': pol, 'drzewo': drz, 'klucz_znaki': {'1024': len(P.pub_b64(K_LIST)), '2048': len(P.pub_b64(K))}, 'podpis': P.podpisz(wiad(), 'sklep.example', 's2026', K).decode().split('From:')[0].replace('\r\n', '\n').replace('\t', '  ')}
    if '--sprawdz' in sys.argv:
        sprawdz(sys.argv[sys.argv.index('--sprawdz') + 1])
        return
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
