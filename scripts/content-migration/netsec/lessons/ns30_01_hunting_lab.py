"""Lab 30/01: trzy hipotezy (zachowanie, wywiad, odchylenie od normy) i polowanie w 30 dniach logów firmy.

Uruchomienie:  python -I ns30_01_hunting_lab.py [--json | --db plik.sqlite]
Nie potrzebuje Dockera ani pakietów. Logi są syntetyczne; --db zapisuje bazę do samodzielnych zapytań.
"""
import json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
START, DNI = datetime(2026, 11, 16), 30                       # 16.11–15.12.2026, czas UTC
SERWERY = ['SRV-APP-%02d' % i for i in range(1, 21)] + ['SRV-DB-%02d' % i for i in range(1, 9)] + ['SRV-FILE-%02d' % i for i in range(1, 7)] + ['SRV-WEB-%02d' % i for i in range(1, 7)]
BEZ_AGENTA = {'SRV-APP-17', 'SRV-APP-18', 'SRV-APP-19', 'SRV-APP-20', 'SRV-DB-07', 'SRV-DB-08', 'SRV-WEB-05', 'SRV-WEB-06', 'SRV-FILE-06'}
RETENCJA_PROC = 14                                             # dziennik procesów trzymany jest 14 dni
iso = lambda t: t.strftime('%Y-%m-%d %H:%M:%S')


def dane():
    R = random.Random(3001)
    log, proc, siec = [], [], []
    t = lambda d, g: START + timedelta(days=d, hours=g)

    def logowanie(d, g, konto, zrodlo, cel, wynik='ok'):
        log.append((iso(t(d, g)), konto, zrodlo, cel, wynik))

    def proces(d, g, host, rodzic, proc_, cmd, konto):         # agent zapisuje czas lokalny (UTC+1)
        if host not in BEZ_AGENTA and d >= DNI - RETENCJA_PROC:
            proc.append((iso(t(d, g) + timedelta(hours=1)), host, rodzic, proc_, cmd, konto))

    def polaczenie(d, g, host, cel, port, bajty):
        siec.append((iso(t(d, g)), host, cel, port, bajty))

    for d in range(DNI):
        for s in SERWERY:
            logowanie(d, 1 + R.random(), 'svc_backup', 'SRV-BACKUP', s)
            logowanie(d, 6 + R.random(), 'svc_monitor', 'SRV-MON', s)
            proces(d, 1.5 + R.random() / 3, s, 'sshd', 'rsync', 'rsync --server -az /dane', 'svc_backup')
            for _ in range(6):
                proces(d, R.uniform(0, 24), s, 'systemd', R.choice(['logrotate', 'apt-check', 'chronyc', 'fstrim']), 'zadanie systemowe', 'root')
            polaczenie(d, 3 + R.random(), s, 'repo.ubuntu.example', 443, R.randint(2000, 90000))
            polaczenie(d, R.uniform(0, 24), s, 'ntp.firma.example', 123, 90)
            if s.startswith('SRV-APP'):
                for c in ('platnosci.example', 'kurier.example', 'repo.maven.example'):
                    polaczenie(d, R.uniform(6, 20), s, c, 443, R.randint(1000, 60000))
                proces(d, 4 + R.random(), s, 'systemd', 'java', 'java -jar /app/sklep.jar', 'sklep')
        for _ in range(4):
            logowanie(d, R.uniform(8, 16), 'svc_deploy', 'SRV-CI-1', R.choice(SERWERY[:20]))
        for _ in range(55):
            u = R.randint(1, 60)
            logowanie(d, R.uniform(7, 18), 'u%03d' % u, 'LAP-%03d' % u, R.choice(SERWERY), 'ok' if R.random() > .05 else 'blad')
    # podobne do ataku, lecz wyjaśnione
    for g in (9, 9.5, 11):
        logowanie(12, g, 'svc_deploy', 'SRV-CI-2', R.choice(SERWERY[:20]))          # praca zapasowego serwera CI, zmiana CHG-118
    logowanie(21, 13.2, 'svc_deploy', 'LAP-012', 'SRV-APP-03')                      # wdrożenie ręczne z laptopa: złamana zasada
    for i in range(9):
        logowanie(8, 10 + i / 100, 'u044', 'LAP-044', 'SRV-FILE-02', 'blad')        # zapomniane hasło
    # INCYDENT: kradzione dane konta kopii zapasowych
    for d, g, cel in ((24, 2.10, 'SRV-FILE-01'), (24, 2.35, 'SRV-DB-02'), (26, 1.90, 'SRV-DB-02'), (27, 2.20, 'SRV-APP-19')):
        logowanie(d, g, 'svc_backup', 'LAP-031', cel)
    proces(24, 2.40, 'SRV-DB-02', 'sshd', 'bash', '-bash', 'svc_backup')
    proces(26, 1.95, 'SRV-DB-02', 'bash', 'pg_dump', 'pg_dump -Fc -f /var/tmp/.k klienci', 'svc_backup')
    proces(27, 2.25, 'SRV-APP-19', 'sshd', 'bash', '-bash', 'svc_backup')           # nie zapisze się: brak agenta
    # zmiany w ruchu wychodzącym w ostatnich 7 dniach
    for d in range(24, 30):
        for s in SERWERY[:20]:
            polaczenie(d, R.uniform(6, 20), s, 'faktury.example', 443, R.randint(900, 5000))   # nowa integracja
        polaczenie(d, 12, 'SRV-WEB-02', 'cdn.example', 443, 40000)                            # nowa wersja strony
        polaczenie(d, 5, 'SRV-APP-07', 'diagnostyka.example', 80, 48_000_000)                 # zrzuty pamięci JVM bez TLS
    polaczenie(28, 12.5, 'SRV-FILE-03', 'sterowniki.example', 443, 900_000)
    return log, proc, siec


def baza(plik):
    db = sqlite3.connect(plik)
    db.executescript('CREATE TABLE logowania(czas,konto,zrodlo,cel,wynik);CREATE TABLE procesy(czas_lokalny,host,rodzic,proces,polecenie,konto);CREATE TABLE siec(czas,host,cel,port,bajty);')
    a, b, c = dane()
    db.executemany('INSERT INTO logowania VALUES(?,?,?,?,?)', sorted(a))
    db.executemany('INSERT INTO procesy VALUES(?,?,?,?,?,?)', sorted(b))
    db.executemany('INSERT INTO siec VALUES(?,?,?,?,?)', sorted(c))
    db.commit()
    return db


H1 = """SELECT konto, zrodlo, COUNT(*) ile, COUNT(DISTINCT cel) cele, MIN(czas) od, MAX(czas) do_
FROM logowania WHERE konto LIKE 'svc_%' AND wynik='ok'
GROUP BY konto, zrodlo ORDER BY ile"""
ZLACZ = """SELECT l.czas, l.cel, p.proces, p.polecenie FROM logowania l JOIN procesy p
ON p.host=l.cel AND p.konto=l.konto AND p.proces<>'rsync'
AND julianday({czas}) BETWEEN julianday(l.czas) AND julianday(l.czas)+10.0/1440
WHERE l.konto='svc_backup' AND l.zrodlo='LAP-031'"""
H2 = "SELECT COUNT(*) FROM procesy WHERE rodzic='java' AND proces IN ('sh','bash','dash','curl','wget','python3')"
H3 = """SELECT cel, port, COUNT(DISTINCT host) hosty, SUM(bajty) bajty, MIN(czas) od FROM siec
WHERE czas >= :gr AND cel NOT IN (SELECT cel FROM siec WHERE czas < :gr)
GROUP BY cel, port ORDER BY hosty, cel"""
REGULA = """SELECT czas, konto, zrodlo, cel FROM logowania WHERE wynik='ok' AND
((konto='svc_backup' AND zrodlo<>'SRV-BACKUP') OR (konto='svc_monitor' AND zrodlo<>'SRV-MON')
 OR (konto='svc_deploy' AND zrodlo NOT IN ('SRV-CI-1','SRV-CI-2')))"""


def main():
    db = baza(sys.argv[sys.argv.index('--db') + 1] if '--db' in sys.argv else ':memory:')
    q = lambda s, p=(): [list(x) for x in db.execute(s, p)]
    W = {'zdarzen': {n: q('SELECT COUNT(*) FROM ' + n)[0][0] for n in ('logowania', 'procesy', 'siec')}}
    W['stara_regula'] = q("SELECT konto,zrodlo,COUNT(*) FROM logowania WHERE wynik='blad' GROUP BY konto,zrodlo,substr(czas,1,16) HAVING COUNT(*)>=5")
    W['H1'] = q(H1)
    W['H1_zlaczenie_bez_strefy'] = q(ZLACZ.format(czas='p.czas_lokalny'))
    W['H1_zlaczenie'] = q(ZLACZ.format(czas="datetime(p.czas_lokalny,'-1 hour')"))
    W['H2'] = q(H2)[0][0]
    # test pozytywny: czy zapytanie H2 zobaczyłoby prawdziwy przypadek?
    db.execute("INSERT INTO procesy VALUES('2026-12-14 12:00:00','SRV-APP-01','java','sh','sh -c id','sklep')")
    W['H2_proba_kontrolna'] = q(H2)[0][0]
    db.execute("DELETE FROM procesy WHERE rodzic='java'")
    hosty = q('SELECT COUNT(DISTINCT host) FROM procesy')[0][0]
    W['H2_pokrycie'] = {'serwery': len(SERWERY), 'z_agentem': hosty, 'hosty_%': round(100 * hosty / len(SERWERY), 1), 'od': q('SELECT MIN(czas_lokalny) FROM procesy')[0][0],
                        'dni_%': round(100 * RETENCJA_PROC / DNI, 1), 'hosto_dni_%': round(100 * hosty * RETENCJA_PROC / (len(SERWERY) * DNI), 1), 'bez_agenta': sorted(BEZ_AGENTA),
                        'app_z_agentem': q("SELECT COUNT(DISTINCT host) FROM procesy WHERE host LIKE 'SRV-APP%'")[0][0]}
    W['H3'] = q(H3, {'gr': iso(START + timedelta(days=23))})
    W['H3_hosty'] = {c: [x[0] for x in q('SELECT DISTINCT host FROM siec WHERE cel=?', (c,))][:3] for c in ('diagnostyka.example', 'cdn.example', 'sterowniki.example')}
    W['regula'] = q(REGULA)
    if '--json' in sys.argv:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for k, v in W.items():
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == '__main__':
    main()
