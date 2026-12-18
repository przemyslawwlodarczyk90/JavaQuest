"""Lab 33/06: która kopia jest czysta i w jakiej kolejności wracają usługi?

Uruchomienie:  python -I ns33_06_recovery_lab.py [--json]
Kopie to prawdziwe bazy SQLite w pamięci; włamanie dodaje konto administratora i zmienia rachunek. Nie potrzebuje Dockera.
"""
import hashlib, json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
T = lambda s: datetime.fromisoformat('2026-12-' + s)
WLAMANIE, ODCIECIE = T('11 02:40'), T('14 09:00')        # pierwszy ślad ustalony w analizie; chwila odcięcia
KOPIE = [T('%02d 01:00' % d) for d in range(8, 15)]
USZKODZONA = T('10 01:00')


def baza():
    c = sqlite3.connect(':memory:')
    c.executescript('CREATE TABLE konta(login TEXT PRIMARY KEY, rola TEXT, utworzono TEXT); CREATE TABLE zamowienia(id INTEGER PRIMARY KEY, kwota INT, czas TEXT); CREATE TABLE ustawienia(klucz TEXT PRIMARY KEY, wartosc TEXT);')
    c.executemany('INSERT INTO konta VALUES (?,?,?)', [('ewa', 'admin', '2025-01-10'), ('celina', 'admin', '2025-02-01')] + [('klient%03d' % i, 'klient', '2026-01-01') for i in range(200)])
    c.execute("INSERT INTO ustawienia VALUES ('rachunek_wyplat','PL-STARY-1111')")
    return c


def main():
    R = random.Random(3306)
    c, kopie, platnosci, t, nr = baza(), {}, [], T('08 00:00'), 0
    zd = [(WLAMANIE, 'atak')] + [(k, 'kopia') for k in KOPIE]
    while t < ODCIECIE:
        t += timedelta(minutes=R.randint(8, 34))
        zd.append((t, 'zam'))
    for t, r in sorted(zd):
        if t >= ODCIECIE:
            continue
        if r == 'zam':
            nr += 1
            kw = R.randint(20, 900)
            c.execute('INSERT INTO zamowienia VALUES (?,?,?)', (nr, kw, t.isoformat()))
            platnosci.append((nr, kw, t))                    # niezależny rejestr operatora płatności
        elif r == 'atak':
            c.execute("INSERT INTO konta VALUES ('serwis_kopii','admin',?)", (t.isoformat(),))
            c.execute("UPDATE ustawienia SET wartosc='PL-OBCY-9999' WHERE klucz='rachunek_wyplat'")
        else:
            c.commit()
            b = c.serialize()
            sha = hashlib.sha256(b).hexdigest()
            if t == USZKODZONA:
                b = b[:4096] + b'\0' * 4096 + b[8192:]       # plik uszkodzony po policzeniu skrótu
            kopie[t] = (b, sha)
    W = {'zamowien': nr, 'kopie': []}
    for t, (b, sha) in kopie.items():
        w = {'czas': t.strftime('%d.12 %H:%M'), 'skrot': hashlib.sha256(b).hexdigest() == sha, 'otwiera': False, 'admini': None, 'rachunek': None, 'zamowien': None}
        k = sqlite3.connect(':memory:')
        try:
            k.deserialize(b)
            w['otwiera'] = k.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
            w['admini'] = k.execute("SELECT COUNT(*) FROM konta WHERE rola='admin'").fetchone()[0]
            w['rachunek'] = k.execute('SELECT wartosc FROM ustawienia').fetchone()[0]
            w['zamowien'] = k.execute('SELECT COUNT(*) FROM zamowienia').fetchone()[0]
        except sqlite3.DatabaseError:
            pass
        w['czysta'] = t < WLAMANIE and w['skrot'] and w['otwiera'] and w['admini'] == 2
        W['kopie'].append(w)
        k.close()
    dobra = max(t for t, w in zip(kopie, W['kopie']) if w['czysta'])
    k = sqlite3.connect(':memory:')
    k.deserialize(kopie[dobra][0])
    ma = {r[0] for r in k.execute('SELECT id FROM zamowienia')}
    brak = [p for p in platnosci if p[0] not in ma]
    k.executemany('INSERT INTO zamowienia VALUES (?,?,?)', [(a, b, t.isoformat()) for a, b, t in brak])
    W['wybrana'], W['uzupelnione'], W['po'] = dobra.strftime('%d.12 %H:%M'), len(brak), k.execute('SELECT COUNT(*), SUM(kwota) FROM zamowienia').fetchone()
    W['zgodne_z_platnosciami'] = tuple(W['po']) == (len(platnosci), sum(p[1] for p in platnosci))
    W['cofniecie_h'] = round((ODCIECIE - dobra).total_seconds() / 3600)
    # kolejność usług
    U = {'tożsamość': [], 'sekrety': ['tożsamość'], 'baza': ['sekrety'], 'kolejka': ['sekrety'], 'zamówienia': ['baza', 'kolejka'], 'płatności': ['zamówienia'], 'strona': ['zamówienia', 'tożsamość'], 'raporty': ['baza']}
    fal, gotowe = [], set()
    while len(gotowe) < len(U):
        f = sorted(u for u, z in U.items() if u not in gotowe and set(z) <= gotowe)
        fal.append(f)
        gotowe |= set(f)
    W['fale'] = fal
    # stopniowy powrót: próg błędów 2%, alarm bezpieczeństwa zatrzymuje etap
    W['etapy'] = [[5, .6, 0, 'dalej'], [25, 1.1, 0, 'dalej'], [50, 1.4, 1, 'STOP i powrót do 25%'], [50, 1.2, 0, 'dalej'], [100, .9, 0, 'obserwacja 72 h']]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
