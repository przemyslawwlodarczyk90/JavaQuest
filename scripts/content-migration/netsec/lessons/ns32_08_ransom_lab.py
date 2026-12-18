"""Lab 32/08: ile czasu jest przed szyfrowaniem? Sześć reguł na odtworzonych zdarzeniach z 14 dni.

Uruchomienie:  python -I ns32_08_ransom_lab.py [--json | --db plik.sqlite]
Dane są syntetyczne (ziarno 3208). Lab przetwarza wyłącznie wpisy logów: nie zawiera kodu szyfrującego i nie zmienia żadnych plików użytkownika.
--db zapisuje tabelę zdarzenia bez oznaczenia, które należą do ataku.
"""
import json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
D = datetime(2026, 12, 6)                       # niedziela, dzień szyfrowania
HOSTY = ['LAP-%03d' % i for i in range(1, 61)] + ['SRV-%02d' % i for i in range(1, 13)]
KOL = 'czas, typ, host, konto, proces, polecenie, cel, bajty'


def zbuduj(ziarno=3208, atak=True, ostrozny=False):
    R, Z = random.Random(ziarno), []

    def z(t, typ, host, konto, proces='', polecenie='', cel='', bajty=0, zly=0):
        Z.append((t, typ, host, konto, proces, polecenie, cel, bajty, zly))
    for d in range(-13, 1):
        dz = D + timedelta(days=d)
        rob = dz.weekday() < 5
        for i in range(60 if rob else 8):
            z(dz + timedelta(hours=7, minutes=R.randint(0, 180)), 'vpn', HOSTY[i], 'u%02d' % i, cel='PL')
        if rob and R.random() < .35:
            z(dz + timedelta(hours=19), 'vpn', R.choice(HOSTY[:60]), 'u%02d' % R.randint(0, 59), cel=R.choice(['DE', 'CZ', 'IT']))
        # administrator: pojedyncze polecenia, kopie zapasowe, zwykłe narzędzia
        if rob:
            for _ in range(R.randint(2, 6)):
                z(dz + timedelta(hours=R.randint(8, 16), minutes=R.randint(0, 59)), 'proces', R.choice(HOSTY), 'admin1', 'net.exe', R.choice(['net user', 'net localgroup administrators', 'net group "Domain Admins" /domain']))
            z(dz + timedelta(hours=12), 'proces', 'SRV-03', 'admin1', 'vssadmin.exe', 'vssadmin list shadows')
        z(dz + timedelta(hours=1), 'proces', 'SRV-09', 'svc_backup', 'kopia.exe', 'kopia.exe --cykl nocny')
        z(dz + timedelta(hours=1, minutes=40), 'wysylka', 'SRV-09', 'svc_backup', 'kopia.exe', cel='kopie.chmura.example', bajty=R.randint(180, 240) * 10 ** 9)
        if dz.weekday() == 2:
            z(dz + timedelta(hours=1, minutes=5), 'proces', 'SRV-09', 'svc_backup', 'vssadmin.exe', 'vssadmin delete shadows /for=D: /oldest /quiet')
        for h in R.sample(HOSTY[:60], 12 if rob else 1):
            z(dz + timedelta(hours=R.randint(9, 16)), 'wysylka', h, 'u', 'przegladarka.exe', cel='dysk.biuro.example', bajty=R.randint(1, 900) * 10 ** 6)
        if rob and R.random() < .3:
            z(dz + timedelta(hours=11), 'zdalny', R.choice(HOSTY[:60]), 'pomoc', 'wsparcie.exe', 'sesja pomocy', 'firmowe')
        if d in (-9, -2):
            z(dz + timedelta(hours=14), 'usluga', R.choice(HOSTY[:60]), 'admin1', 'sc.exe', 'sc stop AgentEDR (aktualizacja, zgłoszenie)', 'AgentEDR')
    z(D + timedelta(days=-6, hours=15), 'wysylka', 'LAP-014', 'u13', 'rclone.exe', cel='repo.klient.example', bajty=3 * 10 ** 9)
    if atak:
        t = lambda d, h, m: D + timedelta(days=d, hours=h, minutes=m)
        A = dict(zly=1)
        z(t(-3, 22, 10), 'vpn', 'nieznany-host', 'svc_skan', cel='PL' if ostrozny else 'RO', **A)
        for i, p in enumerate(('whoami /all', 'net group "Domain Admins" /domain', 'nltest /domain_trusts', 'net view /domain', 'dsquery computer -limit 0', 'net group "Enterprise Admins" /domain', 'ping SRV-09')):
            z(t(-3, 22, 45) + timedelta(minutes=(47 * i if ostrozny else i)), 'proces', 'SRV-05', 'svc_skan', p.split()[0] + '.exe', p, **A)
        for k, h in enumerate(('SRV-05', 'SRV-02')):
            z(t(-2, 1, 20 + 8 * k), 'zdalny', h, 'svc_skan', 'wsparcie.exe' if ostrozny else 'anydesk.exe', 'instalacja jako usługa', 'firmowe' if ostrozny else 'nieznane', **A)
        for k in range(8):
            z(t(-1, 23, 30) + timedelta(minutes=25 * k), 'wysylka', 'SRV-02', 'svc_skan', 'svchosts.exe' if ostrozny else 'rclone.exe', cel='magazyn-%d.example' % (k % 2), bajty=8 * 10 ** 9, **A)
        for k in range(22):
            z(t(0, 2, 10) + timedelta(seconds=9 * k), 'usluga', HOSTY[(k * 3) % 72], 'adm_domeny', 'sc.exe', 'sc stop AgentEDR', 'AgentEDR', **A)
        for k in range(22):
            z(t(0, 3, 40) + timedelta(seconds=11 * k), 'proces', HOSTY[(k * 3) % 72], 'adm_domeny', 'powershell.exe' if ostrozny else 'vssadmin.exe', 'Get-CimInstance Win32_ShadowCopy | Remove-CimInstance' if ostrozny else 'vssadmin delete shadows /all /quiet', **A)
    Z.sort(key=lambda r: r[0])
    return Z


START = D + timedelta(hours=3, minutes=52)
WEW = "('DE','CZ','IT','PL')"
REGULY = {
    'R1 VPN: konto usługowe lub nowy kraj': "SELECT czas, host, konto FROM zdarzenia WHERE typ='vpn' AND (konto LIKE 'svc_%' OR cel NOT IN " + WEW + ')',
    'R2 ≥5 poleceń rozpoznania w 10 minut': """SELECT a.czas, a.host, a.konto FROM zdarzenia a JOIN zdarzenia b ON b.typ='proces' AND b.host=a.host AND b.konto=a.konto AND b.czas BETWEEN datetime(a.czas,'-10 minutes') AND a.czas
 AND (b.polecenie LIKE 'net %' OR b.polecenie LIKE 'nltest%' OR b.polecenie LIKE 'dsquery%' OR b.polecenie LIKE 'whoami%')
 WHERE a.typ='proces' AND (a.polecenie LIKE 'net %' OR a.polecenie LIKE 'nltest%' OR a.polecenie LIKE 'dsquery%' OR a.polecenie LIKE 'whoami%') GROUP BY a.rowid HAVING COUNT(DISTINCT b.polecenie)>=5""",
    'R3 niezatwierdzone zdalne sterowanie': "SELECT czas, host, konto FROM zdarzenia WHERE typ='zdalny' AND cel<>'firmowe'",
    'R4 serwer wysyła >20 GB na dobę do nowego celu': """WITH n AS (SELECT * FROM zdarzenia z WHERE typ='wysylka' AND host LIKE 'SRV%' AND NOT EXISTS (SELECT 1 FROM zdarzenia w
 WHERE w.typ='wysylka' AND w.host=z.host AND w.cel=z.cel AND w.czas < datetime(z.czas,'-1 day')))
 SELECT MIN(czas), host, konto FROM n a WHERE (SELECT SUM(bajty) FROM n b WHERE b.host=a.host AND b.czas BETWEEN datetime(a.czas,'-1 day') AND a.czas) > 20000000000 GROUP BY host, konto""",
    'R5 EDR zatrzymany na ≥3 hostach w 10 minut': """SELECT a.czas, a.host, a.konto FROM zdarzenia a JOIN zdarzenia b ON b.typ='usluga' AND b.cel='AgentEDR' AND b.czas BETWEEN datetime(a.czas,'-10 minutes') AND a.czas WHERE a.typ='usluga' AND a.cel='AgentEDR' GROUP BY a.rowid HAVING COUNT(DISTINCT b.host)>=3""",
    'R6 usuwanie wszystkich kopii w tle': "SELECT czas, host, konto FROM zdarzenia WHERE typ='proces' AND (polecenie LIKE '%delete shadows%/all%' OR polecenie LIKE '%Win32_ShadowCopy%Remove%')",
}


def baza(Z, plik=':memory:'):
    c = sqlite3.connect(plik)
    c.execute('CREATE TABLE zdarzenia (' + KOL + ')')
    c.executemany('INSERT INTO zdarzenia VALUES (?,?,?,?,?,?,?,?)', [(r[0].strftime('%Y-%m-%d %H:%M:%S'), *r[1:8]) for r in Z])
    c.commit()
    return c


def ocen(Z):
    c, W = baza(Z), []
    zle = {(r[0].strftime('%Y-%m-%d %H:%M:%S'), r[2]) for r in Z if r[8]}
    for n, s in REGULY.items():
        w = sorted(c.execute(s).fetchall())
        tr = [x for x in w if (x[0], x[1]) in zle]
        p = tr[0] if tr else None
        zap = int((START - datetime.fromisoformat(p[0])).total_seconds() // 60) if p else None
        W.append([n, len(w), len(tr), p[0][5:16] if p else None, p[1] if p else None, zap])
    c.close()
    return W


def main():
    Z = zbuduj()
    if '--db' in sys.argv:
        baza(Z, sys.argv[sys.argv.index('--db') + 1]).close()
        return
    W = {'zdarzen': len(Z), 'atak': sum(r[8] for r in Z), 'start': START.strftime('%m-%d %H:%M'), 'reguly': ocen(Z), 'spokojne': [x[:3] for x in ocen(zbuduj(77, False))], 'ostrozny': ocen(zbuduj(3208, True, True))}
    c = baza(Z)
    W['slabe'] = {n: c.execute('SELECT COUNT(*) FROM zdarzenia WHERE ' + w).fetchone()[0] for n, w in (('vssadmin w poleceniu', "polecenie LIKE 'vssadmin%'"), ('net group w poleceniu', "polecenie LIKE 'net group%'"), ('zatrzymanie EDR na 1 hoście', "typ='usluga'"), ('rclone', "proces='rclone.exe'"))}
    W['wyslano_gb'] = sum(r[7] for r in Z if r[8] and r[1] == 'wysylka') // 10 ** 9
    # model strat: 22 hosty, 40 plików/s na host, 9000 plików na host
    H, V, N = 22, 40, 9000
    W['model'] = {'hosty': H, 'plikow_s': V, 'na_host': N, 'calosc_min': round(N / V / 60, 1)}
    W['straty'] = [[n, s, min(N, V * s) * H, round(100 * min(N, V * s) / N, 1)] for n, s in (('automat: proces zatrzymany po 5 s', 5), ('automat: host odcięty po 30 s', 30), ('człowiek po 10 minutach', 600))]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
