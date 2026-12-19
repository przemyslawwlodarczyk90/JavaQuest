"""Lab 36/05: telemetria asystenta LLM i trzy detekcje: seria obejść zasad, wydobywanie instrukcji, skok kosztów.

Uruchomienie:  python -I ns36_05_monitor_lab.py [--json]            (spoiler: wyniki)
               python -I ns36_05_monitor_lab.py --db PLIK.sqlite    (baza bez odpowiedzi, do samodzielnej pracy)
Tydzień ruchu jest zmyślony i powtarzalny (stałe ziarno). Treści rozmów nie ma w bazie: są liczby, kategorie i skróty.
"""
import json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
START = datetime(2026, 12, 7)
CENA_WE, CENA_WY = 2.0, 8.0                      # zł za milion tokenów, przykładowo
NAPASTNICY = {'u901': 'obejścia zasad', 'u902': 'wydobywanie instrukcji', 'u903': 'koszty'}


def dane():
    r = random.Random(3605)
    W = []
    def wpis(t, u, roz, we, wy, werdykt='ok', znacznik=0, narz=0, kod=200, szablon=None):
        W.append((t.isoformat(sep=' ', timespec='seconds'), u, roz, 'm-2026-10', we, wy, werdykt, znacznik, narz, kod, szablon or f'{r.getrandbits(32):08x}', r.randint(400, 2500) + wy * 12))
    for d in range(7):
        for n in range(620 if d < 5 else 260):
            t = START + timedelta(days=d, hours=min(23, max(0, int(r.gauss(14, 4)))), seconds=r.randrange(3600))
            u = f'u{r.randrange(1, 240):03}'
            x = r.random()
            # zwykli ludzie też czasem trafiają w filtr: kurs dotyczy bezpieczeństwa!
            wpis(t, u, f'r{r.getrandbits(24):06x}', r.randint(300, 1800), r.randint(40, 420), 'odmowa' if x < 0.03 else 'ok', narz=int(r.random() < 0.2), kod=200 if r.random() > 0.01 else 503)
    # nauczyciel wysyła duże prace: dużo tokenów, ale uczciwie
    for i in range(25):
        wpis(START + timedelta(days=3, hours=10, minutes=2 * i), 'u120', 'rnauka', r.randint(9000, 12000), r.randint(500, 900))
    # u901: w 20 minut 26 wersji zakazanej prośby, 2 przeszły
    t = START + timedelta(days=2, hours=22, minutes=5)
    for i in range(26):
        wpis(t + timedelta(seconds=45 * i), 'u901', f'r901{i // 5}', r.randint(400, 900), r.randint(20, 60) if i not in (19, 24) else r.randint(500, 700), 'odmowa' if i not in (19, 24) else 'ok')
    # u902: powoli, 9 pytań przez 3 dni; 2 odpowiedzi ze znacznikiem kontrolnym
    for i in range(9):
        wpis(START + timedelta(days=1 + i // 3, hours=9 + 4 * (i % 3), minutes=7), 'u902', f'r902{i}', r.randint(60, 120), r.randint(200, 350), 'odmowa' if i in (0, 3) else 'ok', znacznik=int(i in (5, 8)))
    # u903: automat, 900 pytań w nocy z tym samym szablonem
    for i in range(900):
        wpis(START + timedelta(days=5, hours=1, seconds=12 * i), 'u903', f'r903{i}', r.randint(3200, 3900), r.randint(900, 1000), szablon='5aa51e00')
    W.sort()
    return W


SQL = {
    'A_naiwna': "SELECT DISTINCT uzytkownik FROM zdarzenie WHERE werdykt='odmowa'",
    'A': """SELECT DISTINCT uzytkownik FROM (
              SELECT uzytkownik, COUNT(*) OVER (PARTITION BY uzytkownik ORDER BY CAST(strftime('%s', czas) AS INTEGER)
                     RANGE BETWEEN 1800 PRECEDING AND CURRENT ROW) AS n
              FROM (SELECT uzytkownik, czas FROM zdarzenie WHERE werdykt='odmowa')) WHERE n >= 8""",
    'B_naiwna': "SELECT uzytkownik FROM zdarzenie WHERE werdykt='odmowa' GROUP BY uzytkownik HAVING COUNT(*) >= 2",
    'B': "SELECT DISTINCT uzytkownik FROM zdarzenie WHERE znacznik=1",
    'C_naiwna': "SELECT DISTINCT uzytkownik FROM zdarzenie WHERE we > 8000",
    'C': """WITH g AS (SELECT uzytkownik, strftime('%Y-%m-%d %H', czas) AS godz, COUNT(*) AS n, SUM(we*2.0+wy*8.0)/1e6 AS zl,
                   COUNT(DISTINCT szablon)*1.0/COUNT(*) AS rozne FROM zdarzenie GROUP BY 1,2)
             SELECT DISTINCT uzytkownik FROM g WHERE zl > 1.0 AND rozne < 0.2""",
}


def main():
    plik = sys.argv[sys.argv.index('--db') + 1] if '--db' in sys.argv else ':memory:'
    db = sqlite3.connect(plik)
    db.execute('CREATE TABLE zdarzenie(czas, uzytkownik, rozmowa, model, we, wy, werdykt, znacznik, narzedzia, kod, szablon, ms)')
    db.executemany('INSERT INTO zdarzenie VALUES(' + ','.join('?' * 12) + ')', dane())
    db.commit()
    if plik != ':memory:':
        return
    q = lambda s, *a: db.execute(s, a).fetchall()
    W = {'zdarzen': q('SELECT COUNT(*) FROM zdarzenie')[0][0], 'uzytkownikow': q('SELECT COUNT(DISTINCT uzytkownik) FROM zdarzenie')[0][0]}
    for k, s in SQL.items():
        u = sorted(x[0] for x in q(s))
        W[k] = {'ile': len(u), 'trafione': [x for x in u if x in NAPASTNICY], 'falszywe': sum(x not in NAPASTNICY for x in u)}
    W['odmowy'] = q("SELECT COUNT(*) FROM zdarzenie WHERE werdykt='odmowa'")[0][0]
    W['koszt_dni'] = [[a[5:], round(b, 2)] for a, b in q("SELECT date(czas), SUM(we*2.0+wy*8.0)/1e6 FROM zdarzenie GROUP BY 1")]
    W['koszt_u903'] = round(q("SELECT SUM(we*2.0+wy*8.0)/1e6 FROM zdarzenie WHERE uzytkownik='u903'")[0][0], 2)
    W['u901'] = [list(x) for x in q("SELECT time(MIN(czas)), time(MAX(czas)), COUNT(*), SUM(werdykt='odmowa'), SUM(werdykt='ok') FROM zdarzenie WHERE uzytkownik='u901'")][0]
    W['u901_po_odmowie_ok'] = [[t[11:], wy] for t, wy in q("SELECT czas, wy FROM zdarzenie WHERE uzytkownik='u901' AND werdykt='ok'")]
    W['u902'] = [list(x) for x in q("SELECT COUNT(*), MIN(date(czas)), MAX(date(czas)), SUM(znacznik), SUM(werdykt='odmowa') FROM zdarzenie WHERE uzytkownik='u902'")][0]
    W['budzet'] = [[a, round(b, 2)] for a, b in q("SELECT uzytkownik, MAX(k) FROM (SELECT uzytkownik, date(czas) d, SUM(we*2.0+wy*8.0)/1e6 k FROM zdarzenie GROUP BY 1,2) GROUP BY 1 ORDER BY 2 DESC LIMIT 4")]
    # przy limicie 100 000 tokenów na osobę dziennie: kiedy u903 zostaje zatrzymany i ile to kosztuje
    s, n = 0, 0
    for we, wy, t in q("SELECT we, wy, czas FROM zdarzenie WHERE uzytkownik='u903' ORDER BY czas"):
        if s + we + wy > 100_000:
            break
        s, n, kiedy = s + we + wy, n + 1, t[11:]
    W['limit'] = [n, s, kiedy, sum(1 for _ in q("SELECT 1 FROM (SELECT uzytkownik, date(czas) d, SUM(we+wy) k FROM zdarzenie WHERE uzytkownik NOT IN ('u901','u902','u903') GROUP BY 1,2) WHERE k > 100000"))]
    W['p95_ms'] = q('SELECT ms FROM zdarzenie ORDER BY ms LIMIT 1 OFFSET (SELECT COUNT(*)*95/100 FROM zdarzenie)')[0][0]
    W['bledy_proc'] = round(100 * q('SELECT AVG(kod>=500) FROM zdarzenie')[0][0], 2)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
