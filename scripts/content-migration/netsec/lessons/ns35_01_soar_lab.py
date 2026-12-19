"""Lab 35/01: dwa playbooki SOAR dla alertu „podejrzany adres IP” na tych samych 40 alertach.

Uruchomienie:  python -I ns35_01_soar_lab.py [--json]
Program startuje lokalny serwer HTTP (127.0.0.1) z czterema usługami: reputacja, zapora, zgłoszenia, stan.
Reputacja ma limit zapytań i czasem zwraca błąd 500. Alerty, adresy i liczby klientów są zmyślone (RFC 5737); wyniki są liczone.
Decyzję analityka udaje znana z góry prawda o adresie. To założenie modelu, a nie pomiar ludzi.
"""
import json, sys, threading, time
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.stdout.reconfigure(encoding='utf-8')
# adres: (ocena reputacji 0-100, czy to atak, ilu uczciwych klientów korzysta z adresu)
ADRESY = {f'203.0.113.{i}': (o, True, 0) for i, o in ((10, 96), (11, 91), (12, 88), (13, 99), (14, 85), (15, 93), (16, 62))}
ADRESY |= {f'198.51.100.{i}': (o, False, k) for i, o, k in ((5, 88, 1400), (6, 81, 260), (7, 90, 35))}     # sieć komórkowa, biuro partnera, nasz monitoring
ADRESY |= {f'192.0.2.{i}': (o, False, 1) for i, o in ((20, 0), (21, 3), (22, 12), (23, 0), (24, 7), (25, 0), (26, 22), (27, 0), (28, 5), (29, 0))}
ADRESY['203.0.113.17'] = (4, True, 0)                                                                         # nowy atakujący, którego nikt jeszcze nie zgłosił
PARTNERZY = {'198.51.100.6': 'biuro partnera', '198.51.100.7': 'nasz monitoring'}
WSPOLNE = {'198.51.100.5'}                                                                                    # adres wyjściowy sieci komórkowej (CGNAT)
BLEDY_500 = {'203.0.113.12': 1, '203.0.113.15': 9, '192.0.2.23': 1}                                            # ile pierwszych prób kończy się błędem
LIMIT = 30


def alerty():
    wagi = {'203.0.113.10': 9, '203.0.113.11': 5, '203.0.113.13': 4, '198.51.100.5': 3}
    L = [a for a in ADRESY for _ in range(wagi.get(a, 1))]
    L += ['203.0.113.12', '203.0.113.14']
    L = [L[i * 17 % len(L)] for i in range(len(L))]
    return [{'id': f'A{i + 1:02}', 'ip': a} for i, a in enumerate(L)]


class Stan:
    def __init__(s):
        s.pytania, s.zgloszenia, s.blokady, s.bledy, s.klucze, s.limit, s.odmowy = 0, [], {}, dict(BLEDY_500), {}, LIMIT, 0


def serwer(st):
    zamek = threading.Lock()

    class H(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'
        log_message = lambda *a: None

        def odp(s, kod, tresc, nagl={}):
            b = json.dumps(tresc).encode()
            s.send_response(kod)
            s.send_header('Content-Length', str(len(b)))
            for k, v in nagl.items():
                s.send_header(k, v)
            s.end_headers()
            s.wfile.write(b)

        def do_GET(s):
            ip = s.path.rsplit('/', 1)[1]
            with zamek:
                if s.path.startswith('/blokady'):
                    return s.odp(200, {'zablokowany': ip in st.blokady})
                st.pytania += 1
                if st.pytania > st.limit:
                    st.odmowy += 1
                    st.limit = st.pytania + LIMIT if s.headers.get('X-Poczekano') else st.limit     # okno limitu odnawia się po odczekaniu
                    return s.odp(429, {}, {'Retry-After': '1'})
                if st.bledy.get(ip, 0) > 0:
                    st.bledy[ip] -= 1
                    return s.odp(500, {})
                s.odp(200, {'ocena': ADRESY[ip][0]})

        def do_POST(s):
            d = json.loads(s.rfile.read(int(s.headers['Content-Length'])))
            k = s.headers.get('Idempotency-Key')
            with zamek:
                if k and k in st.klucze:
                    return s.odp(200, {'powtorka': True})
                if k:
                    st.klucze[k] = 1
                if s.path == '/blokady':
                    st.blokady[d['ip']] = d.get('ttl_h')
                else:
                    st.zgloszenia.append(d)
                s.odp(201, {})

        def do_DELETE(s):
            with zamek:
                st.blokady.pop(s.path.rsplit('/', 1)[1], None)
            s.odp(200, {})

    srv = ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


class Awaria(Exception):
    pass


def wywolaj(port, metoda, sciezka, dane=None, nagl={}):
    c = HTTPConnection('127.0.0.1', port, timeout=5)
    b = json.dumps(dane).encode() if dane is not None else None
    c.request(metoda, sciezka, b, dict(nagl))
    r = c.getresponse()
    w = r.status, json.loads(r.read() or b'{}'), r.headers
    c.close()
    return w


def prosty(port, A, dziennik):
    """Playbook A: alert → reputacja → blokada na stałe → zgłoszenie. Błąd oznacza ocenę 0."""
    for a in A:
        kod, d, _ = wywolaj(port, 'GET', '/reputacja/' + a['ip'])
        ocena = d.get('ocena', 0)
        if ocena >= 50:
            wywolaj(port, 'POST', '/blokady', {'ip': a['ip']})
        wywolaj(port, 'POST', '/zgloszenia', {'alert': a['id'], 'ip': a['ip'], 'ocena': ocena})


def reputacja(port, ip):
    n = {}
    for proba in range(3):
        kod, d, h = wywolaj(port, 'GET', '/reputacja/' + ip, nagl=n)
        if kod == 200:
            return d['ocena']
        if kod == 429:
            time.sleep(float(h['Retry-After']) / 100)            # w labie 1 s = 10 ms
            n = {'X-Poczekano': '1'}
        else:
            time.sleep(0.005 * 2 ** proba)
    return None                                                  # brak danych to nie ocena 0


def ostrozny(port, A, dziennik, awaria_po=None):
    """Playbook B: łączenie, lista wyjątków, stan „nieznany”, zgoda człowieka, blokada na czas, sprawdzenie i powtórzenie bez skutków ubocznych."""
    grupy = {}
    for a in A:
        grupy.setdefault(a['ip'], []).append(a['id'])
    for nr, (ip, ids) in enumerate(grupy.items()):
        k = {'Idempotency-Key': f'dzien-1/{ip}'}
        ocena = None if ip in PARTNERZY else reputacja(port, ip)
        if ip in PARTNERZY:
            droga, powod = 'człowiek', PARTNERZY[ip]
        elif ocena is None:
            droga, powod = 'człowiek', 'brak danych o reputacji'
        elif ocena >= 80 and ip not in WSPOLNE:
            droga, powod = 'automat', f'ocena {ocena}'
        elif ocena >= 50:
            droga, powod = 'człowiek', 'adres wspólny' if ip in WSPOLNE else f'ocena {ocena}'
        else:
            droga, powod = 'tylko zgłoszenie', f'ocena {ocena}'
        blokuj = droga == 'automat' or droga == 'człowiek' and ADRESY[ip][1]
        if blokuj:
            wywolaj(port, 'POST', '/blokady', {'ip': ip, 'ttl_h': 24}, {'Idempotency-Key': 'blokada/' + k['Idempotency-Key']})
            if not wywolaj(port, 'GET', '/blokady/' + ip)[1]['zablokowany']:
                droga, powod = 'człowiek', 'blokada nie działa'
        if nr == awaria_po:
            raise Awaria
        wywolaj(port, 'POST', '/zgloszenia', {'alerty': ids, 'ip': ip, 'ocena': ocena, 'droga': droga, 'powod': powod}, k)
        dziennik[ip] = [droga, powod, blokuj]


def wynik(st):
    zab = set(st.blokady)
    ataki = {a for a, x in ADRESY.items() if x[1]}
    return {'zapytan': st.pytania, 'odmow_429': st.odmowy, 'zgloszen': len(st.zgloszenia), 'zablokowane_ataki': len(zab & ataki), 'ataki': len(ataki), 'pominiete': sorted(ataki - zab), 'bledne_blokady': sorted(zab - ataki),
            'odcieci_klienci': sum(ADRESY[a][2] for a in zab - ataki), 'na_stale': sum(v is None for v in st.blokady.values())}


def main():
    A, W = alerty(), {}
    W['alertow'], W['adresow'] = len(A), len({a['ip'] for a in A})
    for n, f in (('A', prosty), ('B', ostrozny)):
        st, dz = Stan(), {}
        srv = serwer(st)
        f(srv.server_port, A, dz)
        W[n] = wynik(st)
        if n == 'B':
            W['drogi'] = {d: [[ip, x[1], x[2]] for ip, x in dz.items() if x[0] == d] for d in ('automat', 'człowiek', 'tylko zgłoszenie')}
        # ten sam playbook uruchomiony drugi raz, np. po restarcie
        przed = len(st.zgloszenia)
        f(srv.server_port, A, {})
        W[n]['po_powtorzeniu'] = [przed, len(st.zgloszenia)]
        srv.shutdown()
        srv.server_close()
    # awaria po blokadzie, a przed zgłoszeniem; potem wznowienie
    st = Stan()
    srv = serwer(st)
    try:
        ostrozny(srv.server_port, A, {}, awaria_po=2)
    except Awaria:
        W['awaria'] = {'blokady': len(st.blokady), 'zgloszenia': len(st.zgloszenia)}
    ostrozny(srv.server_port, A, {})
    W['awaria']['po_wznowieniu'] = [len(st.blokady), len(st.zgloszenia)]
    srv.shutdown()
    srv.server_close()
    reczne, decyzja = 6, 4
    W['minuty'] = {'recznie': len(A) * reczne, 'B': len(W['drogi']['człowiek']) * decyzja}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
