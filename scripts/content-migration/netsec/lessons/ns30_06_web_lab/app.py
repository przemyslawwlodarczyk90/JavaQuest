"""Celowo dziurawa aplikacja labu 30/06: SQL z wklejonym tekstem, odczyt pliku bez kontroli katalogu, brak kontroli właściciela.
Działa tylko w sieci labu, a wszystkie dane są zmyślone."""
import json, os, sqlite3, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

DANE, KONF = '/tmp/dane', '/tmp/konfig'
os.makedirs(DANE, exist_ok=True), os.makedirs(KONF, exist_ok=True)
open(DANE + '/regulamin.txt', 'w').write('Regulamin sklepu. ' * 40)
open(DANE + '/cennik.txt', 'w').write('Cennik. ' * 60)
open(KONF + '/app.properties', 'w').write('db.url=jdbc:postgresql://baza/sklep\ndb.password=HASLO-Z-LABU\n')
db, lock = sqlite3.connect(':memory:', check_same_thread=False), threading.Lock()
db.execute('CREATE TABLE produkty(id,nazwa,cena)')
db.executemany('INSERT INTO produkty VALUES(?,?,?)', [(i, '%s %d' % (('stół', 'lampa', 'krzesło', 'półka')[i % 4], i), 50 + i) for i in range(60)])
db.execute('CREATE TABLE klienci(id,email,skrot)')
db.executemany('INSERT INTO klienci VALUES(?,?,?)', [(i, 'klient%03d@przyklad.example' % i, '%064x' % (i * 7919)) for i in range(1, 121)])
STRONA = ('<!doctype html><title>Sklep</title>' + '<p>Witaj w sklepie.</p>' * 120).encode()


class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def odp(self, kod, tresc, typ='application/json'):
        tresc = tresc if isinstance(tresc, bytes) else json.dumps(tresc, ensure_ascii=False).encode()
        self.send_response(kod), self.send_header('Content-Type', typ), self.send_header('Content-Length', str(len(tresc))), self.end_headers()
        self.wfile.write(tresc)

    def do_GET(self):
        u = urlsplit(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        zd = {'id': self.headers.get('X-Request-ID'), 'zdarzenie': 'strona'}
        try:
            if u.path == '/api/produkty':
                with lock:
                    w = db.execute("SELECT id,nazwa,cena FROM produkty WHERE nazwa LIKE '%" + q.get('q', '') + "%'").fetchall()     # LUKA
                zd |= {'zdarzenie': 'szukaj', 'wiersze': len(w), 'spoza_tabeli': sum('@' in str(x[1]) for x in w)}
                self.odp(200, w)
            elif u.path == '/api/dokument':
                p = os.path.normpath(os.path.join(DANE, q.get('plik', '')))                                                         # LUKA
                zd |= {'zdarzenie': 'dokument', 'plik': p, 'poza_katalogiem': not p.startswith(DANE + '/')}
                self.odp(200, open(p, 'rb').read(), 'text/plain')
            elif u.path == '/api/profil':
                ja = self.headers.get('X-Lab-Konto', '')
                with lock:
                    w = db.execute('SELECT id,email FROM klienci WHERE id=?', (int(q.get('id', 0)),)).fetchone()                      # LUKA: brak kontroli właściciela
                zd |= {'zdarzenie': 'profil', 'konto': ja, 'obiekt': q.get('id'), 'cudzy': ja != q.get('id')}
                self.odp(200 if w else 404, w or [])
            else:
                self.odp(200, STRONA, 'text/html')                                                                                  # aplikacja SPA: każda ścieżka daje tę samą stronę
        except (FileNotFoundError, IsADirectoryError, PermissionError):
            zd['blad'] = 'brak pliku'
            self.odp(404, {'blad': 'brak dokumentu'})
        except sqlite3.Error as e:
            zd |= {'zdarzenie': 'szukaj', 'blad': type(e).__name__}
            self.odp(500, {'blad': 'wewnętrzny'})
        print(json.dumps(zd, ensure_ascii=False), flush=True)


ThreadingHTTPServer(('', 9000), H).serve_forever()
