"""Wspólne narzędzia labów rozdziału 31: mały serwer SMTP, SPF (RFC 7208), DKIM rsa-sha256 (RFC 6376), DMARC (RFC 9989).

Tylko biblioteka standardowa. Kod do nauki, a nie do produkcji: klucze powstają ze stałego ziarna.
"""
import base64, hashlib, ipaddress, random, re, smtplib, socketserver, threading
from email.utils import format_datetime


# ---------- SMTP ----------
class _Sesja(socketserver.StreamRequestHandler):
    def handle(self):
        def w(s):
            self.server.dialog.append('S: ' + s)
            self.wfile.write((s + '\r\n').encode())
        k = {'peer': self.client_address[0], 'rcpt': []}
        w('220 ' + self.server.nazwa + ' ESMTP')
        while True:
            r = self.rfile.readline().decode('utf-8').rstrip('\r\n')
            if not r:
                return
            self.server.dialog.append('C: ' + r)
            c = r.upper()
            if c.startswith('EHLO'):
                k['helo'] = r.split()[1]
                w('250 ' + self.server.nazwa)
            elif c.startswith('MAIL FROM:'):
                k['od'] = re.search('<(.*?)>', r).group(1)
                w('250 2.1.0 Ok')
            elif c.startswith('RCPT TO:'):
                k['rcpt'].append(re.search('<(.*?)>', r).group(1))
                w('250 2.1.5 Ok')
            elif c == 'DATA':
                w('354 End data with <CR><LF>.<CR><LF>')
                d = b''
                while (x := self.rfile.readline()) != b'.\r\n':
                    d += x[1:] if x.startswith(b'.') else x
                k['dane'] = d
                self.server.poczta.append(k)
                self.server.dialog.append('C: (nagłówki, pusty wiersz, treść)')
                self.server.dialog.append('C: .')
                w('250 2.0.0 Ok: queued')
            elif c == 'QUIT':
                w('221 2.0.0 Bye')
                return
            else:
                w('502 5.5.2 Command not implemented')


def smtp(nazwa, zrodlo, helo, od, do, dane):
    """Prawdziwa sesja SMTP na pętli zwrotnej. Zwraca (koperta widziana przez serwer, zapis dialogu)."""
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), _Sesja)
    s.nazwa, s.poczta, s.dialog = nazwa, [], []
    threading.Thread(target=s.serve_forever, kwargs={'poll_interval': .01}, daemon=True).start()
    try:
        with smtplib.SMTP('127.0.0.1', s.server_address[1], local_hostname=helo, source_address=(zrodlo, 0)) as c:
            c.sendmail(od, [do], dane)
    finally:
        s.shutdown()
        s.server_close()
    return s.poczta[0], s.dialog


def received(helo, rdns, ip, przez, do, czas, idq, proto='ESMTPS'):
    return ('Received: from %s (%s [%s])\r\n\tby %s with %s id %s\r\n\tfor <%s>; %s\r\n' % (helo, rdns, ip, przez, proto, idq, do, format_datetime(czas))).encode()


# ---------- DNS na słowniku ----------
class Dns:
    def __init__(self, rekordy):
        self.r, self.zapytania = rekordy, []

    def txt(self, n, pocz=''):
        self.zapytania.append(('TXT', n))
        return [x for x in self.r.get((n.lower(), 'TXT'), []) if x.lower().startswith(pocz)]

    def get(self, n, typ):
        self.zapytania.append((typ, n))
        return self.r.get((n.lower(), typ), [])

    def istnieje(self, n):
        n = n.lower()
        return any(k == n or k.endswith('.' + n) for k, _ in self.r)


# ---------- SPF ----------
class SpfBlad(Exception):
    pass


def spf(ip, domena, dns):
    """Zwraca (wynik, powód, liczba zapytań liczonych do limitu 10)."""
    st = {'n': 0, 'puste': 0}
    adr = ipaddress.ip_address(ip)

    def licz():
        st['n'] += 1
        if st['n'] > 10:
            raise SpfBlad('ponad 10 zapytań DNS')

    def pusta(odp):
        if not odp:
            st['puste'] += 1
            if st['puste'] > 2:
                raise SpfBlad('ponad 2 puste odpowiedzi DNS')

    def ocen(d):
        rek = [x for x in dns.txt(d) if x.lower().split(' ')[0] == 'v=spf1']
        if not rek:
            return 'none', 'brak rekordu SPF'
        if len(rek) > 1:
            raise SpfBlad('dwa rekordy SPF')
        red = None
        for m in rek[0].split()[1:]:
            if m.lower().startswith('redirect='):
                red = m[9:]
                continue
            q = {'+': 'pass', '-': 'fail', '~': 'softfail', '?': 'neutral'}.get(m[0])
            g = m[1:] if q else m
            q = q or 'pass'
            n, _, arg = g.partition(':')
            n = n.lower()
            if n == 'all':
                traf = True
            elif n in ('ip4', 'ip6'):
                siec = ipaddress.ip_network(arg, strict=False)
                traf = adr.version == siec.version and adr in siec
            elif n == 'include':
                licz()
                w, _p = ocen(arg)
                if w == 'none':
                    raise SpfBlad('include bez rekordu SPF: ' + arg)
                traf = w == 'pass'
            elif n in ('a', 'mx'):
                licz()
                cel = arg or d
                nazwy = [cel] if n == 'a' else dns.get(cel, 'MX')
                a = [x for h in nazwy for x in dns.get(h, 'A')]
                pusta(a)
                traf = str(adr) in a
            else:
                raise SpfBlad('nieznany mechanizm: ' + m)
            if traf:
                return q, m + (' (w ' + d + ')' if d != domena else '')
        if red:
            licz()
            return ocen(red)
        return 'neutral', 'nic nie pasuje'
    try:
        w, p = ocen(domena)
    except SpfBlad as e:
        w, p = 'permerror', str(e)
    return w, p, st['n']


# ---------- DKIM ----------
def _pierwsza(R, bity):
    while True:
        p = R.getrandbits(bity) | 1 | (3 << (bity - 2))
        if p % 65537 == 1 or any(p % q == 0 for q in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31)):
            continue
        d, s = p - 1, 0
        while d % 2 == 0:
            d, s = d // 2, s + 1
        for _ in range(24):
            x = pow(R.randrange(2, p - 1), d, p)
            if x in (1, p - 1):
                continue
            for _ in range(s - 1):
                x = x * x % p
                if x == p - 1:
                    break
            else:
                break
        else:
            return p


def klucz(ziarno, bity=2048):
    R = random.Random(ziarno)
    p, q = _pierwsza(R, bity // 2), _pierwsza(R, bity // 2)
    return {'n': p * q, 'e': 65537, 'd': pow(65537, -1, (p - 1) * (q - 1)), 'p': p, 'q': q}


def _der(tag, b):
    n = len(b)
    if n < 128:
        return bytes([tag, n]) + b
    x = n.to_bytes((n.bit_length() + 7) // 8, 'big')
    return bytes([tag, 0x80 | len(x)]) + x + b


def _int(i):
    return _der(2, i.to_bytes(i.bit_length() // 8 + 1, 'big'))


def pub_b64(k):
    rsa = _der(0x30, _int(k['n']) + _int(k['e']))
    return base64.b64encode(_der(0x30, bytes.fromhex('300d06092a864886f70d0101010500') + _der(3, b'\0' + rsa))).decode()


def pem(k):
    p, q, d = k['p'], k['q'], k['d']
    b = base64.b64encode(_der(0x30, b''.join(map(_int, (0, k['n'], k['e'], d, p, q, d % (p - 1), d % (q - 1), pow(q, -1, p)))))).decode()
    return '-----BEGIN RSA PRIVATE KEY-----\n' + '\n'.join(re.findall('.{1,64}', b)) + '\n-----END RSA PRIVATE KEY-----\n'


def _czytaj_pub(b64):
    b = base64.b64decode(b64)

    def tlv(i):
        n, j = b[i + 1], i + 2
        if n & 0x80:
            m = n & 0x7f
            n, j = int.from_bytes(b[j:j + m], 'big'), j + m
        return j, j + n
    i, _ = tlv(0)          # SubjectPublicKeyInfo
    _, i = tlv(i)          # pomiń AlgorithmIdentifier
    i, _ = tlv(i)          # BIT STRING
    i, _ = tlv(i + 1)      # RSAPublicKey
    a, k = tlv(i)
    c, l = tlv(k)
    return int.from_bytes(b[a:k], 'big'), int.from_bytes(b[c:l], 'big')


def _em(h, n):
    ile = (n.bit_length() + 7) // 8
    t = bytes.fromhex('3031300d060960864801650304020105000420') + h
    return int.from_bytes(b'\0\1' + b'\xff' * (ile - len(t) - 3) + b'\0' + t, 'big')


def rozdziel(dane):
    g, _, t = dane.partition(b'\r\n\r\n')
    pola = []
    for w in g.split(b'\r\n'):
        if w[:1] in (b' ', b'\t'):
            pola[-1] += b'\r\n' + w
        else:
            pola.append(w)
    return [(p.split(b':', 1)[0].decode(), p.split(b':', 1)[1]) for p in pola], t


def kan_tresc(t, tryb='relaxed'):
    if tryb == 'relaxed':
        t = b'\r\n'.join(re.sub(rb'[ \t]+', b' ', w).rstrip(b' ') for w in t.split(b'\r\n'))
    t = re.sub(rb'(\r\n)*\Z', b'', t)
    return t + b'\r\n' if t or tryb == 'simple' else b''


def kan_nag(n, v, tryb='relaxed'):
    if tryb == 'simple':
        return n.encode() + b':' + v
    return n.lower().encode() + b':' + re.sub(rb'[ \t]+', b' ', v.replace(b'\r\n', b'')).strip(b' \t')


def _do_podpisu(pola, h, sig, c):
    uz, w = {}, b''
    for n in h:
        n = n.strip().lower()
        kand = [x for x in pola if x[0].lower() == n]
        i = len(kand) - 1 - uz.get(n, 0)      # powtórzone nagłówki bierze się od dołu
        uz[n] = uz.get(n, 0) + 1
        if i >= 0:
            w += kan_nag(*kand[i], c) + b'\r\n'
    return w + kan_nag('DKIM-Signature', sig, c)


def podpisz(dane, domena, selektor, k, h='from:to:subject:date:message-id', c='relaxed/relaxed', extra=''):
    pola, t = rozdziel(dane)
    cn, ct = c.split('/')
    bh = base64.b64encode(hashlib.sha256(kan_tresc(t, ct)).digest()).decode()
    s = (' v=1; a=rsa-sha256; c=%s; d=%s; s=%s;%s\r\n\th=%s;\r\n\tbh=%s;\r\n\tb=' % (c, domena, selektor, extra, h, bh)).encode()
    m = _em(hashlib.sha256(_do_podpisu(pola, h.split(':'), s, cn)).digest(), k['n'])
    b = pow(m, k['d'], k['n']).to_bytes((k['n'].bit_length() + 7) // 8, 'big')
    b = base64.b64encode(b).decode()
    return b'DKIM-Signature:' + s + '\r\n\t '.join(re.findall('.{1,70}', b)).encode() + b'\r\n' + dane


def tagi(s):
    return {x.split('=', 1)[0].strip(): re.sub(r'\s', '', x.split('=', 1)[1]) for x in s.split(';') if '=' in x}


def dkim(dane, dns):
    """Lista wyników: (wynik, domena d=, selektor, powód)."""
    pola, t = rozdziel(dane)
    wy = []
    for n, v in pola:
        if n.lower() != 'dkim-signature':
            continue
        g = tagi(v.decode())
        cn, ct = (g.get('c', 'simple/simple') + '/simple').split('/')[:2]
        rek = dns.txt(g['s'] + '._domainkey.' + g['d'])
        if not rek or not tagi(rek[0]).get('p'):
            wy.append(('permerror', g['d'], g['s'], 'klucz odwołany (puste p=)' if rek else 'brak klucza w DNS'))
            continue
        tr = kan_tresc(t, ct)
        if 'l' in g:
            tr = tr[:int(g['l'])]
        if base64.b64encode(hashlib.sha256(tr).digest()).decode() != g['bh']:
            wy.append(('fail', g['d'], g['s'], 'treść zmieniona (bh się nie zgadza)'))
            continue
        N, e = _czytaj_pub(tagi(rek[0])['p'])
        bez_b = re.sub(rb'(;[ \t\r\n]*b[ \t]*=)[^;]*', rb'\1', v)
        m = _em(hashlib.sha256(_do_podpisu(pola, g['h'].split(':'), bez_b, cn)).digest(), N)
        ok = pow(int.from_bytes(base64.b64decode(g['b']), 'big'), e, N) == m
        wy.append(('pass' if ok else 'fail', g['d'], g['s'], 'podpis poprawny' if ok else 'podpisany nagłówek zmieniony'))
    return wy


# ---------- DMARC (RFC 9989, przejście po drzewie DNS) ----------
def _rek(d, dns):
    x = dns.txt('_dmarc.' + d, 'v=dmarc1')
    return tagi(x[0]) if len(x) == 1 else None


def drzewo(d, dns):
    et = d.lower().split('.')
    cele = [et]
    et = et[-7:] if len(et) > 8 else et[1:]
    while et:
        cele.append(et)
        et = et[1:]
    zn = []
    for e in cele[:8]:
        n = '.'.join(e)
        r = _rek(n, dns)
        if r:
            zn.append((n, r))
            if r.get('psd') == 'n' or (r.get('psd') == 'y' and n != d.lower()):
                break
    return zn


def organizacyjna(d, dns):
    zn = drzewo(d, dns)
    for n, r in zn:
        if r.get('psd') == 'n':
            return n
        if r.get('psd') == 'y' and n != d.lower():
            return '.'.join(d.lower().split('.')[-len(n.split('.')) - 1:])
    return zn[-1][0] if zn else d.lower()


def dmarc(od, spf_wynik, spf_dom, dkim_wyn, dns):
    """Wynik DMARC dla domeny z widocznego From. dkim_wyn to lista z funkcji dkim()."""
    od = od.lower()
    org = organizacyjna(od, dns)
    r, skad = _rek(od, dns), od
    if not r:
        r, skad = _rek(org, dns), org
    if not r and (zn := drzewo(od, dns)):
        skad, r = zn[-1]
    if not r:
        return {'wynik': 'none', 'polityka': None, 'org': org, 'skad': None, 'spf_wyr': False, 'dkim_wyr': False}

    def wyr(d, tryb):
        return d.lower() == od if tryb == 's' else organizacyjna(d, dns) == org
    s = spf_wynik == 'pass' and wyr(spf_dom, r.get('aspf', 'r'))
    k = any(x[0] == 'pass' and wyr(x[1], r.get('adkim', 'r')) for x in dkim_wyn)
    p = r.get('p', 'none')
    if skad != od:
        p = r.get('sp', p)
        if not dns.istnieje(od):
            p = r.get('np', p)
    if r.get('t') == 'y':
        p = {'reject': 'quarantine', 'quarantine': 'none'}.get(p, p)
    return {'wynik': 'pass' if s or k else 'fail', 'polityka': p, 'org': org, 'skad': skad, 'spf_wyr': s, 'dkim_wyr': k}
