"""Lab 31/01: pięć wiadomości .eml — droga, koperta, nagłówki i prawdziwe źródło.

Uruchomienie:  python -I ns31_01_headers_lab.py [--json | --eml katalog]
Wiadomości przechodzą przez prawdziwe sesje SMTP na pętli zwrotnej. Adresy IP i czas pochodzą ze scenariusza.
Nic nie wychodzi poza komputer: domeny .example i adresy dokumentacyjne.
"""
import email, email.policy, json, re, sys
from datetime import datetime, timedelta, timezone
from email.utils import parseaddr, parsedate_to_datetime
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent / 'ns31_wspolne'))
import poczta as P

sys.stdout.reconfigure(encoding='utf-8')
T0 = datetime(2026, 12, 17, 9, 0, 0, tzinfo=timezone(timedelta(hours=1)))
NASZE = ('mx.firma.example', 'filtr.firma.example', 'skrzynki.firma.example')
ODB = 'anna@firma.example'
K_DOST, K_PODOBNA, K_STOW = (P.klucz(i, 1024) for i in (1, 2, 3))
DNS = P.Dns({
    ('firma.example', 'TXT'): ['v=spf1 ip4:198.51.100.10 -all'],
    ('_dmarc.firma.example', 'TXT'): ['v=DMARC1; p=reject'],
    ('dostawca.example', 'TXT'): ['v=spf1 ip4:192.0.2.25 -all'],
    ('_dmarc.dostawca.example', 'TXT'): ['v=DMARC1; p=quarantine'],
    ('s1._domainkey.dostawca.example', 'TXT'): ['v=DKIM1; k=rsa; p=' + P.pub_b64(K_DOST)],
    ('odbicia.wysylka.example', 'TXT'): ['v=spf1 ip4:203.0.113.128/27 -all'],
    ('firrna.example', 'TXT'): ['v=spf1 ip4:203.0.113.77 -all'],
    ('_dmarc.firrna.example', 'TXT'): ['v=DMARC1; p=reject'],
    ('x._domainkey.firrna.example', 'TXT'): ['v=DKIM1; k=rsa; p=' + P.pub_b64(K_PODOBNA)],
    ('bank.example', 'TXT'): ['v=spf1 ip4:192.0.2.80/28 -all'],
    ('_dmarc.bank.example', 'TXT'): ['v=DMARC1; p=reject'],
    ('stowarzyszenie.example', 'TXT'): ['v=spf1 ip4:192.0.2.140 -all'],
    ('_dmarc.stowarzyszenie.example', 'TXT'): ['v=DMARC1; p=reject'],
    ('k1._domainkey.stowarzyszenie.example', 'TXT'): ['v=DKIM1; k=rsa; p=' + P.pub_b64(K_STOW)],
})


def wiad(od, temat, mid, tresc, dod=(), do='Anna <%s>' % ODB):
    g = ['From: ' + od, 'To: ' + do, 'Subject: ' + temat, 'Date: ' + P.format_datetime(T0), 'Message-ID: <%s>' % mid, *dod,
         'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: 8bit']
    return ('\r\n'.join(g) + '\r\n\r\n' + '\r\n'.join(tresc) + '\r\n').encode()


dialogi = []


def przyjmij(dane, koperta, ip, rdns, helo, n, t):
    """Granica firmy: sesja SMTP, ocena SPF/DKIM/DMARC, usunięcie cudzego wyniku i dwa wewnętrzne skoki."""
    k, dialog = P.smtp('mx.firma.example', '127.0.0.%d' % (10 + n), helo, koperta, ODB, dane)
    dialogi.append(dialog)
    dane = k['dane']
    pola, tr = P.rozdziel(dane)
    obcy = lambda nz, v: nz.lower() == 'authentication-results' and v.strip().startswith(b'mx.firma.example')
    usuniete = sum(obcy(*x) for x in pola)
    czysta = b'\r\n'.join(nz.encode() + b':' + v for nz, v in pola if not obcy(nz, v)) + b'\r\n\r\n' + tr
    od = parseaddr(str(email.message_from_bytes(dane)['From']))[1].split('@')[1]
    sd = k['od'].split('@')[1]
    sw, _, _ = P.spf(ip, sd, DNS)
    dk = P.dkim(dane, DNS)
    dm = P.dmarc(od, sw, sd, dk, DNS)
    ar = 'Authentication-Results: mx.firma.example;\r\n\tspf=%s smtp.mailfrom=%s;\r\n' % (sw, k['od'])
    ar += ''.join('\tdkim=%s header.d=%s header.s=%s;\r\n' % w[:3] for w in dk) or '\tdkim=none;\r\n'
    ar += '\tdmarc=%s header.from=%s\r\n' % (dm['wynik'], od)
    w = ar.encode() + P.received(k['helo'], rdns, ip, 'mx.firma.example', ODB, t, '4Xq%dAB' % n) + czysta
    w = P.received('mx.firma.example', 'mx.firma.example', '10.20.0.10', 'filtr.firma.example', ODB, t + timedelta(seconds=2), 'F%d' % n) + w
    w = P.received('filtr.firma.example', 'filtr.firma.example', '10.20.0.11', 'skrzynki.firma.example', ODB, t + timedelta(seconds=5), 'S%d' % n, 'LMTP') + w
    return b'Return-Path: <' + k['od'].encode() + b'>\r\n' + w, usuniete


def scenariusz():
    s = lambda n: T0 + timedelta(seconds=n)
    # 1. Prawdziwa faktura wysłana przez firmę mailingową
    m1 = wiad('Dostawca Faktury <faktury@dostawca.example>', 'Faktura 12/2026', 'a1b2@dostawca.example', ['Dzień dobry,', 'w załączniku faktura 12/2026. Rachunek bez zmian.'])
    m1 = P.podpisz(m1, 'dostawca.example', 's1', K_DOST)
    m1 = P.received('fakturownia', 'unknown', '10.9.0.4', 'smtp7.wysylka.example', ODB, s(1), 'W1', 'ESMTPSA') + m1
    # 2. Proste podszycie: widoczny nadawca to nasza domena
    m2 = wiad('Jan Prezes <prezes@firma.example>', 'Pilne', '17659-33@vps-66.hosting.example', ['Zadzwoń, gdy to przeczytasz. Sprawa poufna.'], ['Reply-To: prezes.zarzad@poczta-szybka.example'])
    # 3. Domena podobna: firrna zamiast firma, własne i poprawne SPF, DKIM, DMARC
    m3 = wiad('Dział IT <it@firrna.example>', 'Nowe logowanie do poczty', '9f31@firrna.example', ['Zaloguj się ponownie: https://poczta.firrna.example/'])
    m3 = P.podpisz(m3, 'firrna.example', 'x', K_PODOBNA)
    # 4. Dopisane nagłówki: fałszywa droga przez bank i fałszywy wynik naszej granicy
    m4 = wiad('Bank <powiadomienia@bank.example>', 'Blokada rachunku', 'b-77@bank.example', ['Potwierdź dane na stronie banku.'])
    m4 = (b'Authentication-Results: mx.firma.example;\r\n\tspf=pass smtp.mailfrom=powiadomienia@bank.example;\r\n\tdkim=pass header.d=bank.example;\r\n\tdmarc=pass header.from=bank.example\r\n'
          + P.received('brama2.bank.example', 'brama2.bank.example', '192.0.2.82', 'brama1.bank.example', ODB, s(5400), 'BNK2')
          + P.received('system.bank.example', 'system.bank.example', '10.1.1.5', 'brama2.bank.example', ODB, s(5398), 'BNK1') + m4)
    # 5. Uczciwe przekazanie: SPF nie przechodzi, DKIM tak
    m5 = wiad('Biuro <biuro@stowarzyszenie.example>', 'Spotkanie w czwartek', 'sp-5@stowarzyszenie.example', ['Spotkanie o 17:00 w sali 3.'], do='Anna <anna@absolwenci.example>')
    m5 = P.podpisz(m5, 'stowarzyszenie.example', 'k1', K_STOW)
    m5 = P.received('poczta.stowarzyszenie.example', 'poczta.stowarzyszenie.example', '192.0.2.140', 'mx.absolwenci.example', 'anna@absolwenci.example', s(3), 'AB5') + m5
    return [
        ('1-faktura', m1, 'odbicia+anna=firma.example@odbicia.wysylka.example', '203.0.113.135', 'smtp7.wysylka.example', 'smtp7.wysylka.example', s(4)),
        ('2-prezes', m2, 'prezes@firma.example', '203.0.113.66', 'vps-66.hosting.example', 'mail.firma.example', s(2)),
        ('3-nowe-logowanie', m3, 'it@firrna.example', '203.0.113.77', 'poczta.firrna.example', 'poczta.firrna.example', s(2)),
        ('4-bank', m4, 'powiadomienia@bank.example', '198.51.100.200', 'unknown', 'poczta.bank.example', s(6)),
        ('5-spotkanie', m5, 'biuro@stowarzyszenie.example', '198.51.100.45', 'mx.absolwenci.example', 'mx.absolwenci.example', s(8)),
    ]


RE_REC = re.compile(r'from (\S+) \((\S+) \[([\d.]+)\]\) by (\S+) with (\S+) id (\S+)(?: for <[^>]+>)?; (.+)')


def analizuj(surowa):
    """Czyta .eml tak, jak analityk: od góry (zaufane) do pierwszego hosta spoza firmy."""
    m = email.message_from_bytes(surowa, policy=email.policy.default)
    skoki = []
    for r in m.get_all('Received', []):
        f, rd, ip, by, proto, _, t = RE_REC.match(re.sub(r'\s+', ' ', str(r))).groups()
        skoki.append({'from': f, 'rdns': rd, 'ip': ip, 'by': by, 'czas': parsedate_to_datetime(t)})
    i = 0                                     # granica = ostatni nieprzerwany skok zapisany przez nasz serwer
    while i + 1 < len(skoki) and skoki[i + 1]['by'] in NASZE:
        i += 1
    gr, uw = skoki[i], []
    W = {'granica': {k: gr[k] for k in ('from', 'rdns', 'ip', 'by')}, 'skoki': [[s['from'], s['ip'], s['by'], s['czas'].strftime('%H:%M:%S')] for s in skoki], 'niezaufane': len(skoki) - i - 1}
    if gr['from'] != gr['rdns']:
        uw.append('HELO %s, a rDNS %s' % (gr['from'], gr['rdns']))
    for a, b in zip(skoki, skoki[1:]):        # a jest wyżej, czyli powinno być później
        d = (b['czas'] - a['czas']).total_seconds()
        if d > 60:
            uw.append('czas cofa się o %d min: %s → %s' % (d // 60, b['by'], a['by']))
    if len(skoki) > i + 1 and skoki[i + 1]['by'] not in (gr['from'], gr['rdns']):
        uw.append('przerwa w drodze: %s → %s' % (skoki[i + 1]['by'], gr['from']))
    od, rp = parseaddr(str(m['From']))[1], parseaddr(str(m['Return-Path']))[1]
    W.update(od=od, koperta=rp, reply=parseaddr(str(m['Reply-To'] or ''))[1] or None, mid=str(m['Message-ID']).strip('<>').split('@')[1])
    ar = [re.sub(r'\s+', ' ', str(x)) for x in m.get_all('Authentication-Results', [])]
    W['ar_ile'] = len(ar)
    nasz = next(x for x in ar if x.startswith('mx.firma.example'))
    W['ar'] = {k: re.search(k + r'=(\w+)', nasz).group(1) for k in ('spf', 'dkim', 'dmarc')}
    if rp.split('@')[1] != od.split('@')[1]:
        uw.append('inna domena koperty (%s) i From (%s)' % (rp.split('@')[1], od.split('@')[1]))
    if W['reply'] and W['reply'].split('@')[1] != od.split('@')[1]:
        uw.append('odpowiedź trafi do innej domeny: ' + W['reply'].split('@')[1])
    W['uwagi'] = uw
    return W


ZNANE = ['firma.example', 'dostawca.example', 'bank.example', 'stowarzyszenie.example', 'absolwenci.example']


def szkielet(d):
    for a, b in (('rn', 'm'), ('vv', 'w'), ('0', 'o'), ('1', 'l')):
        d = d.replace(a, b)
    return d


def main():
    wyn = {}
    kat = Path(sys.argv[sys.argv.index('--eml') + 1]) if '--eml' in sys.argv else None
    for n, (nazwa, dane, kop, ip, rdns, helo, t) in enumerate(scenariusz(), 1):
        eml, usun = przyjmij(dane, kop, ip, rdns, helo, n, t)
        if kat:
            (kat / (nazwa + '.eml')).write_bytes(eml)
        w = analizuj(eml)
        d = w['od'].split('@')[1]
        if d not in ZNANE:
            w['uwagi'].append('domena %s wygląda jak %s' % (d, next(z for z in ZNANE if szkielet(z) == szkielet(d))))
        w['usuniete_ar'] = usun
        w['ocena'] = 'nadawca nieprawdziwy' if w['ar']['dmarc'] == 'fail' else 'cudza, podobna domena' if d not in ZNANE else 'autentyczna'
        w['naglowki'] = eml.split(b'\r\n\r\n')[0].decode().replace('\r\n', '\n').replace('\t', '    ')
        wyn[nazwa] = w
    if kat:
        return
    W = {'wiadomosci': wyn, 'dialog': dialogi[1],
         'spf_blad': [k for k, w in wyn.items() if w['ar']['spf'] != 'pass'],
         'dmarc_blad': [k for k, w in wyn.items() if w['ar']['dmarc'] != 'pass']}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
