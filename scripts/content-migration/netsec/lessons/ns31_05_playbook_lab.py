"""Lab 31/05: półautomatyczny playbook — od zgłoszenia phishingu do raportu, przez API testowych skrzynek.

Uruchomienie:  python -I ns31_05_playbook_lab.py [--json]
API skrzynek to prawdziwy serwer HTTP na 127.0.0.1: wyszukiwanie, kwarantanna, limit żądań (429) i dziennik. Dane są syntetyczne.
"""
import collections, hashlib, http.server, json, random, re, sys, threading, time, urllib.error, urllib.request
from urllib.parse import parse_qs, quote, urlsplit

sys.stdout.reconfigure(encoding='utf-8')
TOKEN = 'token-tylko-do-labu'
OSOBY = ['u%03d' % i for i in range(1, 121)]
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
ZIP_SHA = sha('zlosliwy-zip-TEST')


# ---------- testowa poczta ----------
def skrzynki():
    R = random.Random(3105)
    M = []

    def m(do, od, temat, url='', plik='', typ='zwykła', min_=0):
        M.append({'id': 'm%05d' % (len(M) + 1), 'do': do, 'od': od, 'temat': temat, 'url': url, 'sha256': plik, 'typ': typ, 'min': min_, 'stan': 'skrzynka'})
    for u in OSOBY:
        for _ in range(R.randint(35, 60)):
            m(u, 'klient%d@klient.example' % R.randint(1, 200), R.choice(['Oferta', 'Pytanie', 'Spotkanie', 'Faktura', 'Raport', 'Zamówienie']), min_=R.randint(-5000, 0))
    for u in R.sample(OSOBY, 31):
        m(u, 'partner@partner.example', 'Pliki do projektu', 'https://pliki.chmura.example/w/%s' % sha(u)[:8], min_=R.randint(-3000, 0))
    for u in OSOBY:
        m(u, 'news@sklep-biurowy.example', 'Promocja na papier', 'https://klik.sklep-biurowy.example/p/5', typ='newsletter', min_=-60)
    for u in OSOBY:
        m(u, 'kadry@firma.example', 'Zmiana regulaminu pracy', 'https://intranet.firma.example/regulamin', typ='wewnętrzna', min_=-30)
    for u in R.sample(OSOBY, 40):
        m(u, 'it@szkolenie-phish.example', 'Odbierz nagrodę', 'https://szkolenie-phish.example/t/%s' % sha(u)[:6], typ='symulacja', min_=-20)
    # kampania A: jeden katalog w dużej usłudze plików, zmienne tematy i nadawcy
    A = R.sample(OSOBY, 47)
    for i, u in enumerate(A):
        m(u, ['ksiegowosc@rozliczenia.example', 'biuro@faktury-online.example'][i % 5 < 2], ['Faktura', 'Zaległa płatność', 'Korekta faktury'][i % 3], 'https://pliki.chmura.example/s/9f2c/%s' % sha(u + 'A')[:8], typ='A', min_=i // 4)
    for u in R.sample(OSOBY, 12):
        m(u, 'kurier@paczki.example', 'Etykieta zwrotna', '', ZIP_SHA, 'B', R.randint(30, 60))
    pozno = [x for x in OSOBY if x not in A][:4]
    return M, A, pozno


class Api(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def _odp(self, kod, dane, **nag):
        b = json.dumps(dane).encode()
        self.send_response(kod)
        self.send_header('Content-Length', str(len(b)))
        for k, v in nag.items():
            self.send_header(k.replace('_', '-'), v)
        self.end_headers()
        self.wfile.write(b)

    def _wstep(self):
        s = self.server
        with s.blok:
            s.licznik['żądania'] += 1
            if self.headers.get('Authorization') != 'Bearer ' + TOKEN:
                self._odp(401, {})
                return False
            if s.licznik['żądania'] % 25 == 0:
                s.licznik['429'] += 1
                self._odp(429, {}, Retry_After='0')
                return False
        return True

    def do_GET(self):
        if self._wstep():
            q = {k: v[0] for k, v in parse_qs(urlsplit(self.path).query).items()}
            w = [x for x in self.server.M if x['min'] <= self.server.teraz and x['stan'] == 'skrzynka' and all(x[k] == v if k != 'url' else x['url'].startswith(v) for k, v in q.items())]
            self._odp(200, [{k: x[k] for k in ('id', 'do', 'od', 'temat', 'url', 'sha256')} for x in w])

    def do_POST(self):
        self.rfile.read(int(self.headers.get('Content-Length') or 0))
        if self._wstep():
            i = re.fullmatch(r'/wiadomosci/(m\d{5})/kwarantanna', self.path)
            x = next((x for x in self.server.M if i and x['id'] == i.group(1)), None)
            if not x:
                return self._odp(404, {})
            zm = x['stan'] == 'skrzynka'
            x['stan'] = 'kwarantanna'
            self.server.licznik['przeniesione'] += zm
            self._odp(200, {'zmiana': zm})

    def log_message(self, *a):
        pass


class Klient:
    def __init__(self, port):
        self.baza, self.ponowien = 'http://127.0.0.1:%d' % port, 0

    def _z(self, metoda, sciezka):
        for _ in range(5):
            r = urllib.request.Request(self.baza + sciezka, method=metoda, data=b'' if metoda == 'POST' else None, headers={'Authorization': 'Bearer ' + TOKEN})
            try:
                with urllib.request.urlopen(r, timeout=10) as o:
                    return json.load(o)
            except urllib.error.HTTPError as e:
                if e.code != 429:
                    raise
                self.ponowien += 1
                time.sleep(float(e.headers['Retry-After']))
        raise RuntimeError('za dużo odpowiedzi 429')

    def szukaj(self, **k):
        return self._z('GET', '/wiadomosci?' + '&'.join(a + '=' + quote(b, safe='') for a, b in k.items()))

    def kwarantanna(self, i):
        return self._z('POST', '/wiadomosci/%s/kwarantanna' % i)['zmiana']


# ---------- playbook ----------
WLASNE, SYMULACJE = {'firma.example'}, {'szkolenie-phish.example'}
REPUTACJA = {'rozliczenia.example': 'domena ma 2 dni', 'faktury-online.example': 'domena ma 2 dni', 'paczki.example': 'domena ma 5 dni'}
ZNANI = {'sklep-biurowy.example': 'nadawca od 3 lat', 'partner.example': 'nadawca od 2 lat'}
dom = lambda a: a.split('@')[-1]


def odcisk(z):
    """Wspólna cecha kampanii: skrót pliku, stały początek adresu albo nadawca."""
    if z['sha256']:
        return 'plik', z['sha256']
    if z['url']:
        s = urlsplit(z['url'])
        cz = s.path.strip('/').split('/')
        return 'url', s.scheme + '://' + s.netloc + '/' + '/'.join(cz[:-1]) + ('/' if cz[:-1] else '')
    return 'nadawca', z['od']


def ocen(z, dmarc):
    p, pow_ = 0, []
    d = dom(z['od'])
    if d in SYMULACJE:
        return 'symulacja', 0, ['własne ćwiczenie']
    if d in WLASNE and dmarc:
        return 'czysta', 0, ['nasza domena i DMARC pass']
    if d in REPUTACJA:
        p += 2
        pow_.append(REPUTACJA[d])
    if z['sha256'] == ZIP_SHA:
        p += 3
        pow_.append('znany zły skrót')
    if z['url'].startswith('https://pliki.chmura.example/s/9f2c/'):
        p += 2
        pow_.append('strona z polem hasła')
    if d in ZNANI:
        p -= 2
        pow_.append(ZNANI[d])
    return ('złośliwa' if p >= 3 else 'czysta' if p < 0 else 'do człowieka'), p, pow_


def main():
    M, A, pozno = skrzynki()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Api)
    srv.daemon_threads = True
    srv.M, srv.teraz, srv.licznik, srv.blok = M, 61, collections.Counter(), threading.Lock()
    threading.Thread(target=srv.serve_forever, kwargs={'poll_interval': .02}, daemon=True).start()
    k = Klient(srv.server_port)
    W = {'skrzynki': len(OSOBY), 'wiadomosci': len(M)}
    try:
        R = random.Random(5)
        wez = lambda t, n: R.sample([x for x in M if x['typ'] == t], n)
        zgl = wez('A', 6) + wez('B', 2) + wez('newsletter', 3) + wez('symulacja', 1) + wez('wewnętrzna', 1)
        M.append({'id': 'm%05d' % (len(M) + 1), 'do': 'u009', 'od': 'nowy@hurtownia.example', 'temat': 'Współpraca', 'url': '', 'sha256': '', 'typ': 'zwykła', 'min': 50, 'stan': 'skrzynka'})
        zgl.append(M[-1])
        spr = collections.OrderedDict()
        for z in zgl:
            spr.setdefault(odcisk(z) if z['typ'] != 'symulacja' else ('nadawca', z['od']), []).append(z)
        W['zgloszen'], W['spraw'] = len(zgl), len(spr)
        W['sprawy'] = []
        zle = []
        for o, zz in spr.items():
            oc, p, pw = ocen(zz[0], True)
            W['sprawy'].append([o[0], len(zz), oc, p, '; '.join(pw) or 'brak danych', zz[0]['temat']])
            if oc == 'złośliwa':
                zle.append((o, zz))
        # szukanie kampanii A po różnych cechach
        z = zle[0][1][0]
        pr = {x['id'] for x in M if x['typ'] == 'A'}
        W['szukanie'] = []
        for n, q in (('temat i nadawca zgłoszenia', {'temat': z['temat'], 'od': z['od']}), ('temat „Faktura”', {'temat': 'Faktura'}), ('nadawca zgłoszenia', {'od': z['od']}), ('cała domena linku', {'url': 'https://pliki.chmura.example/'}), ('wspólny początek linku', {'url': zle[0][0][1]})):
            s = {x['id'] for x in k.szukaj(**q)}
            W['szukanie'].append([n, len(s), len(s & pr), len(s - pr), len(pr - s)])
        W['odcisk_A'] = zle[0][0][1]
        # zatwierdzanie i kwarantanna
        LIMIT = 25
        W['dzialania'] = []
        for (rodz, w), zz in zle:
            q = {'plik': 'sha256', 'url': 'url', 'nadawca': 'od'}[rodz]
            zn = k.szukaj(**{q: w})
            zgoda = len(zn) > LIMIT
            prz = sum(k.kwarantanna(x['id']) for x in zn)
            jesz = sum(k.kwarantanna(x['id']) for x in zn)
            W['dzialania'].append([zz[0]['temat'] if rodz != 'url' else 'kampania z linkiem', len(zn), 'człowiek' if zgoda else 'automat', prz, jesz])
        # spóźnione wiadomości
        for i, u in enumerate(pozno):
            M.append({'id': 'm%05d' % (len(M) + 1), 'do': u, 'od': 'biuro@faktury-online.example', 'temat': 'Przypomnienie', 'url': 'https://pliki.chmura.example/s/9f2c/%08d' % i, 'sha256': '', 'typ': 'A', 'min': 90, 'stan': 'skrzynka'})
        W['po_0'] = len(k.szukaj(url=zle[0][0][1]))
        srv.teraz = 121
        pon = k.szukaj(url=zle[0][0][1])
        W['po_60'] = len(pon)
        for x in pon:
            k.kwarantanna(x['id'])
        # kto kliknął: log proxy
        Rk = random.Random(11)
        klik = Rk.sample(A, 9)
        haslo = klik[:3]
        log = [(u, 'GET', W['odcisk_A'] + 'x') for u in klik] + [(u, 'POST', W['odcisk_A'] + 'x') for u in haslo] + [(u, 'GET', 'https://pliki.chmura.example/w/y') for u in Rk.sample(OSOBY, 28)]
        W['klik'] = len({u for u, _, s in log if s.startswith(W['odcisk_A'])})
        W['wyslali'] = len({u for u, me, s in log if s.startswith(W['odcisk_A']) and me == 'POST'})
        W['klik_zglosili'] = len(set(klik) & {z['do'] for z in zgl})
        W['blokada_domeny_uczciwi'] = len({x['do'] for x in M if x['typ'] == 'zwykła' and x['url'].startswith('https://pliki.chmura.example/')})
        W['api'] = {'żądania': srv.licznik['żądania'], '429': srv.licznik['429'], 'ponowienia': k.ponowien, 'przeniesione': srv.licznik['przeniesione']}
        W['zostalo_zlych'] = sum(x['typ'] in 'AB' and x['stan'] == 'skrzynka' for x in M)
        W['przeniesione_dobre'] = sum(x['typ'] not in ('A', 'B') and x['stan'] != 'skrzynka' for x in M)
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        srv.shutdown()
        srv.server_close()


if __name__ == '__main__':
    main()
