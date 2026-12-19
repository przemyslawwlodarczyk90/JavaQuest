"""Lab 38/07: odporność płatności, gdy zawodzi zewnętrzny dostawca, oraz kontrola umowy z art. 30 DORA.

Uruchomienie:  python -I ns38_07_dora_lab.py [--json]
Prawdziwe żądania HTTP na 127.0.0.1. Udawany operator ma cztery fazy: działa, wolno odpowiada, gubi odpowiedź po wykonaniu płatności, znów działa.
Kwoty, umowa i operator są zmyślone.
"""
import json, sys, threading, time
from http.client import HTTPConnection, HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.stdout.reconfigure(encoding='utf-8')
ILE = 80


class Operator:
    """Faza zależy od numeru klienta: 0–19 dobrze, 20–39 bardzo wolno, 40–59 pobiera pieniądze i zrywa połączenie, 60–79 dobrze."""
    def __init__(s, klucze):
        s.klucze, s.pobrania, s.znane, s.naprawiony, s.zamek = klucze, {}, {}, False, threading.Lock()
        op = s

        class H(BaseHTTPRequestHandler):
            log_message = lambda *a: None

            def do_POST(self):
                d = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                n, faza = d['klient'], (0 if op.naprawiony else d['klient'] // 20)
                if faza == 1:
                    time.sleep(1.0)                          # dłużej niż limit klienta; płatność nie powstaje
                    return
                with op.zamek:
                    k = self.headers.get('Idempotency-Key')
                    if not (op.klucze and k in op.znane):
                        op.pobrania[n] = op.pobrania.get(n, 0) + 1
                        op.znane[k] = 1
                if faza == 2:
                    self.connection.close()                  # pieniądze pobrane, odpowiedź zgubiona
                    return
                self.send_response(200)
                self.send_header('Content-Length', '2')
                self.end_headers()
                self.wfile.write(b'ok')
        s.srv = ThreadingHTTPServer(('127.0.0.1', 0), H)
        s.srv.handle_error = lambda *a: None
        threading.Thread(target=s.srv.serve_forever, daemon=True).start()


def zaplac(port, n, limit, klucz):
    c = HTTPConnection('127.0.0.1', port, timeout=limit)
    try:
        c.request('POST', '/', json.dumps({'klient': n}), {'Idempotency-Key': klucz})
        return c.getresponse().status == 200
    except (OSError, HTTPException):
        return False
    finally:
        c.close()


def prosta():
    """Ponawia 3 razy z nowym kluczem, potem zgłasza błąd klientowi."""
    op, ok = Operator(True), 0
    t = time.perf_counter()
    for n in range(ILE):
        ok += any(zaplac(op.srv.server_port, n, 0.12, f'{n}-{p}') for p in range(3))
    return op, ok, 0, time.perf_counter() - t


def odporna():
    """Stały klucz, bezpiecznik po 5 błędach, kolejka „w toku” i uzgodnienie po naprawie operatora."""
    op, ok, kolejka, bledy, otwarty = Operator(True), 0, [], 0, 0
    t = time.perf_counter()
    for n in range(ILE):
        if otwarty > 0:                                      # bezpiecznik: nie pytamy, zamówienie czeka
            otwarty -= 1
            kolejka.append(n)
            continue
        if zaplac(op.srv.server_port, n, 0.12, f'zam-{n}'):
            ok, bledy = ok + 1, 0
        else:
            kolejka.append(n)
            bledy += 1
            if bledy >= 5:
                otwarty, bledy = 10, 4                       # po przerwie jedna próba; kolejny błąd znów otwiera
    czas = time.perf_counter() - t
    op.naprawiony = True
    pozniej = sum(zaplac(op.srv.server_port, n, 1, f'zam-{n}') for n in kolejka)
    return op, ok, pozniej, czas


# elementy umowy: ust. 2 (każda usługa ICT) i ust. 3 (krytyczna lub istotna funkcja)
ART30 = {'opis usług i podwykonawstwa': (2, 1), 'miejsca świadczenia i danych': (2, 1), 'ochrona danych': (2, 1), 'dostęp i zwrot danych po zakończeniu': (2, 0), 'poziomy usług': (2, 1), 'pomoc przy incydencie': (2, 0), 'współpraca z organami': (2, 1), 'wypowiedzenie i okresy': (2, 1), 'udział w szkoleniach': (2, 0),
         'mierzalne cele usług': (3, 1), 'powiadamianie o istotnych zmianach': (3, 0), 'plany awaryjne i ich testy': (3, 0), 'udział w TLPT, gdy wymagany': (3, 0), 'prawo dostępu, kontroli i audytu': (3, 0), 'strategia wyjścia i okres przejściowy': (3, 0)}


def main():
    W = {'klientow': ILE}
    for n, f in (('prosta', prosta), ('odporna', odporna)):
        op, ok, poz, czas = f()
        W[n] = {'od_razu': ok, 'pozniej': poz, 'blad_dla_klienta': ILE - ok - poz, 'podwojne': sum(v - 1 for v in op.pobrania.values()), 'pobrano_bez_potwierdzenia': sum(1 for k in op.pobrania) - ok - poz, 'sekundy': round(czas, 1)}
        op.srv.shutdown()
        op.srv.server_close()
    W['umowa'] = {str(u): [sum(v for p, v in ART30.values() if p == u), sum(p == u for p, _ in ART30.values()), [k for k, (p, v) in ART30.items() if p == u and not v]] for u in (2, 3)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
