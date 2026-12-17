"""Lab 30/07 (Boss): kampania huntingowa — ukryty przeciwnik w 30 dniach logów, mimo że istniejące reguły go nie widzą.

Uruchomienie:  python -I ns30_07_boss_lab.py [--json | --db plik.sqlite]
--db zapisuje bazę bez oznaczeń ataku: najpierw poluj samodzielnie, potem porównaj wynik z lekcją.
Dane są syntetyczne. Detekcje sprawdzane są na trzech innych miesiącach: spokojnym, z tym samym stylem ataku i z ostrożniejszym napastnikiem.
"""
import collections, json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
SERWERY = ['SRV-APP-%02d' % i for i in range(1, 13)] + ['SRV-DB-%02d' % i for i in range(1, 7)] + ['SRV-WEB-%02d' % i for i in range(1, 9)] + ['SRV-FILE-%02d' % i for i in range(1, 5)]
TABELE = {'vpn': 'czas,konto,asn,siec,urzadzenie,mfa', 'repo': 'czas,konto,repozytorium', 'procesy': 'czas,host,rodzic,proces,polecenie',
          'jednostki': 'host,nazwa,polecenie,utworzono', 'dns': 'czas,host,nazwa,typ', 'wysylka': 'czas,host,cel,mb'}
GLOWNY = dict(seed=3007, start=datetime(2026, 11, 17), atak='zwykly', kto='u023', app='SRV-APP-07', baza='SRV-DB-02', unit='sysstat-summary', cmd='/usr/lib/sysstat/.sa2 -A', dom='px-metrics.example')
TESTY = {'spokojny miesiąc': dict(GLOWNY, seed=41, start=datetime(2026, 10, 1), atak=None),
         'ten sam styl, nowe nazwy': dict(GLOWNY, seed=42, start=datetime(2026, 9, 1), kto='u051', app='SRV-WEB-03', baza='SRV-DB-05', unit='logrotate', cmd='/usr/sbin/.logrotate -f', dom='cdn-stat.example'),
         'ostrożniejszy napastnik': dict(GLOWNY, seed=43, start=datetime(2026, 8, 1), atak='cichy', kto='u037', app='SRV-APP-04', baza='SRV-DB-03', unit='app-cache-warm', cmd='/opt/app/bin/cache-warm', dom='static-img.example')}


def swiat(p):
    R, T = random.Random(p['seed']), collections.defaultdict(list)
    t = lambda d, g: (p['start'] + timedelta(days=d, hours=g)).strftime('%Y-%m-%d %H:%M:%S')
    hx = lambda n: '%0*x' % (n, R.getrandbits(4 * n))
    domowe = {'u%03d' % i: R.choice([(5617, 'operator A'), (5588, 'operator B'), (8374, 'operator C'), (12912, 'operator D')]) for i in range(1, 61)}
    zespol = {k: R.sample(range(1, 81), R.randint(3, 6)) for k in domowe}
    for d in range(30):
        for k, a in domowe.items():
            if R.random() < .7:
                T['vpn'].append((t(d, R.uniform(6.5, 18)), k, *a, 'LT-' + k[1:], 'tak'))
                for r in R.sample(zespol[k], R.randint(1, 3)):
                    T['repo'].append((t(d, R.uniform(7, 19)), k, 'repo-%02d' % r))
        for r in range(1, 81):
            T['repo'].append((t(d, 1.5), 'svc_ci', 'repo-%02d' % r))
        for s in SERWERY:
            for _ in range(8):
                T['procesy'].append((t(d, R.uniform(0, 24)), s, 'systemd', *R.choice([('logrotate', '/usr/sbin/logrotate /etc/logrotate.conf'), ('sa1', '/usr/lib/sysstat/sa1 1 1'), ('apt.systemd.daily', '/usr/lib/apt/apt.systemd.daily update')])))
            for _ in range(R.randint(3, 6)):                           # sprawdzanie reputacji plików: losowe nazwy, ale z wszystkich serwerów
                T['dns'].append((t(d, R.uniform(0, 24)), s, hx(32) + '.av-reputacja.example', 'TXT'))
            for n in ('repo.ubuntu.example', 'ntp.firma.example', 'api.platnosci.example'):
                T['dns'].append((t(d, R.uniform(0, 24)), s, n, 'A'))
        for s in ('SRV-APP-03', 'SRV-APP-09'):
            T['procesy'].append((t(d, R.uniform(8, 17)), s, 'java', 'sh', 'sh /opt/app/pdf.sh'))
        T['wysylka'].append((t(d, 2), 'SRV-FILE-04', 'kopie.chmura.example', R.randint(38000, 52000)))
        for s in SERWERY[:12]:
            T['wysylka'].append((t(d, R.uniform(6, 22)), s, 'api.platnosci.example', R.randint(1, 30)))
    for s in SERWERY:
        for n, c in (('logrotate', '/usr/sbin/logrotate /etc/logrotate.conf'), ('apt-daily', '/usr/lib/apt/apt.systemd.daily update'), ('fstrim', '/sbin/fstrim -a')):
            T['jednostki'].append((s, n, c, '2025-03-01 10:00:00'))
        if not s.startswith('SRV-FILE'):
            T['jednostki'].append((s, 'sysstat-summary', '/usr/lib/sysstat/sa2 -A', '2025-03-01 10:00:00'))
    for s, n, c, d in (('SRV-FILE-01', 'kopia-faktur', '/opt/skrypty/kopia.sh', 9), ('SRV-WEB-08', 'certbot', '/usr/bin/certbot -q renew', 2), ('SRV-DB-06', 'pg-vacuum', '/opt/db/vacuum.sh', 15), ('SRV-APP-12', 'raport-nocny', '/opt/app/raport.sh', 20)):
        T['jednostki'].append((s, n, c, t(d, 11)))
    for k, a, d in (('u004', (9009, 'operator zagraniczny'), 3), ('u011', (39603, 'operator komórkowy'), 8), ('u030', (39603, 'operator komórkowy'), 12), ('u045', (3320, 'operator zagraniczny'), 17), ('u052', (39603, 'operator komórkowy'), 22)):
        T['vpn'].append((t(d, R.uniform(7, 20)), k, *a, 'LT-' + k[1:], 'tak'))
    T['repo'] += [(t(14, 10 + i / 20), 'u007', 'repo-%02d' % r) for i, r in enumerate(R.sample(range(1, 81), 18))]     # architekt, przegląd zależności
    for i in range(14):                                                                                              # zapomniane hasła → stare reguły
        T['vpn'] += [(t(R.randrange(30), 8), 'u%03d' % R.randint(1, 60), 5617, 'operator A', 'LT', 'blad')] * 6
    prawda = {}
    if p['atak']:
        cichy = p['atak'] == 'cichy'
        T['vpn'].append((t(6, 21.67), p['kto'], 64500, 'hosting', 'DESKTOP-8F2K', 'tak'))
        ile = 9 if cichy else 41
        T['repo'] += [(t(6, 22.1 + i / 60), p['kto'], 'repo-%02d' % r) for i, r in enumerate(R.sample(range(1, 81), ile))]
        T['procesy'] += [(t(8, 2.33), p['app'], 'java', 'sh', 'sh -c curl -s http://127.0.0.1:8080/actuator/info'), (t(8, 2.35), p['app'], 'sh', 'systemctl', 'systemctl enable --now %s.timer' % p['unit'])]
        hosty = [(p['app'], 8)] if cichy else [(p['app'], 8), (p['baza'], 11)]
        for h, d in hosty:
            T['jednostki'] = [j for j in T['jednostki'] if not (j[0] == h and j[1] == p['unit'])]
            T['jednostki'].append((h, p['unit'], p['cmd'], t(d, 2.5)))
            g = d * 24 + 2.6
            while g < 720:
                T['dns'].append((t(0, g), h, hx(30) + '.' + p['dom'], 'TXT'))
                g += R.uniform(5, 7) if cichy else R.uniform(.75, 1.25)
        T['wysylka'].append((t(24, 3.1), p['baza'], 'kopie.chmura.example', 2100))
        prawda = {'konto': p['kto'], 'hosty': sorted({p['app'], p['baza']}), 'domena': p['dom']}
    return T, prawda


def baza(T, plik=':memory:'):
    db = sqlite3.connect(plik)
    for n, k in TABELE.items():
        db.execute('CREATE TABLE %s(%s)' % (n, k))
        db.executemany('INSERT INTO %s VALUES(%s)' % (n, ','.join('?' * len(k.split(',')))), sorted(T[n]))
    db.commit()
    return db


DOM = "substr(nazwa, instr(nazwa,'.')+1)"
H = {
    'H1 nowa sieć logowania': """SELECT v.czas, v.konto, v.siec, v.urzadzenie FROM vpn v WHERE v.mfa='tak'
 AND NOT EXISTS(SELECT 1 FROM vpn w WHERE w.konto=v.konto AND w.asn=v.asn AND w.czas<>v.czas) ORDER BY v.czas""",
    'H2 wiele repozytoriów': "SELECT konto, date(czas) dzien, COUNT(DISTINCT repozytorium) ile FROM repo WHERE konto NOT LIKE 'svc_%' GROUP BY konto, dzien HAVING ile>=8 ORDER BY ile DESC",
    'H3 potomkowie Javy': "SELECT polecenie, COUNT(DISTINCT host) hosty, COUNT(*) razy, MIN(host) host, MIN(czas) FROM procesy WHERE rodzic='java' GROUP BY polecenie ORDER BY razy",
    'H4 stos: nazwa': "SELECT nazwa, COUNT(DISTINCT host) hosty FROM jednostki GROUP BY nazwa ORDER BY hosty, nazwa",
    'H4 stos: nazwa i polecenie': "SELECT nazwa, polecenie, COUNT(DISTINCT host) hosty, GROUP_CONCAT(host) FROM jednostki GROUP BY nazwa, polecenie ORDER BY hosty, nazwa",
    'H5 losowe nazwy DNS': f"SELECT {DOM} domena, COUNT(DISTINCT host) hosty, COUNT(*) pytania, COUNT(DISTINCT nazwa) rozne FROM dns WHERE typ='TXT' GROUP BY domena ORDER BY hosty",
    'H6 nowy nadawca do znanego celu': "SELECT host, cel, COUNT(*) razy, SUM(mb) mb, MIN(czas) FROM wysylka GROUP BY host, cel HAVING razy<3 ORDER BY mb DESC",
}
DET = {
    'D1 znana nazwa, inne polecenie': """SELECT j.host FROM jednostki j WHERE
 (SELECT COUNT(*) FROM jednostki k WHERE k.nazwa=j.nazwa)>=5 AND (SELECT COUNT(*) FROM jednostki k WHERE k.nazwa=j.nazwa AND k.polecenie=j.polecenie)<=3""",
    'D2 rzadka domena, dużo losowych nazw': f"""SELECT DISTINCT host FROM dns WHERE typ='TXT' AND {DOM} IN
 (SELECT {DOM} FROM dns WHERE typ='TXT' GROUP BY {DOM} HAVING COUNT(DISTINCT host)<=3) GROUP BY host, date(czas), {DOM} HAVING COUNT(DISTINCT nazwa)>=12""",
    'D3 nowa sieć i wiele repozytoriów': """SELECT DISTINCT v.konto FROM vpn v WHERE v.mfa='tak' AND NOT EXISTS(SELECT 1 FROM vpn w WHERE w.konto=v.konto AND w.asn=v.asn AND w.czas<>v.czas)
 AND (SELECT COUNT(DISTINCT repozytorium) FROM repo r WHERE r.konto=v.konto AND julianday(r.czas)-julianday(v.czas) BETWEEN 0 AND 1)>=15""",
}
IOC = {'domena px-metrics.example': "SELECT DISTINCT host FROM dns WHERE nazwa LIKE '%.px-metrics.example'", 'plik .sa2': "SELECT host FROM jednostki WHERE polecenie LIKE '%/.sa2%'"}


def main():
    T, prawda = swiat(GLOWNY)
    if '--db' in sys.argv:
        baza(T, sys.argv[sys.argv.index('--db') + 1])
        return print('Zapisano. Tabele:', ', '.join(TABELE))
    db = baza(T)
    q = lambda db, s: [list(x) for x in db.execute(s)]
    W = {'zdarzen': {n: len(T[n]) for n in TABELE}, 'prawda': prawda}
    W['stare_reguly'] = {'5 błędnych logowań': len(q(db, "SELECT konto,czas FROM vpn WHERE mfa='blad' GROUP BY konto,czas HAVING COUNT(*)>=5")), 'wysyłka ponad 5 GB poza serwerem kopii': len(q(db, "SELECT 1 FROM wysylka WHERE mb>5000 AND host<>'SRV-FILE-04'"))}
    W['hunty'] = {k: q(db, s) for k, s in H.items()}
    b = sorted(x[0] for x in T['dns'] if x[2].endswith('.' + GLOWNY['dom']) and x[1] == GLOWNY['app'])
    od = [(datetime.fromisoformat(y) - datetime.fromisoformat(x)).total_seconds() / 60 for x, y in zip(b, b[1:])]
    W['rytm'] = {'pytan': len(b), 'min': round(min(od)), 'max': round(max(od)), 'srednio': round(sum(od) / len(od))}
    W['testy'] = {}
    for n, p in [('miesiąc huntu', GLOWNY), *TESTY.items()]:
        t2, pr = swiat(p)
        d2 = baza(t2)
        zle = {pr.get('konto'), *pr.get('hosty', [])}
        W['testy'][n] = {k: [len(r := {x[0] for x in q(d2, s)}), len(r & zle)] for k, s in {**DET, **IOC}.items()}
    # ostrożniejszy napastnik: detekcje milczą, ale czy ręczny hunt ma go na krótkiej liście?
    t3, pr = swiat(TESTY['ostrożniejszy napastnik'])
    d3 = baza(t3)
    W['ostrozny_hunty'] = {k: [len(w := q(d3, s)), sum(any(x in json.dumps(r) for x in (pr['konto'], *pr['hosty'], pr['domena'])) for r in w if len(json.dumps(r)) < 200)] for k, s in H.items()}
    W['dni_do_wysylki'] = round((datetime.fromisoformat(W['hunty']['H6 nowy nadawca do znanego celu'][0][4]) - datetime.fromisoformat(W['hunty']['H1 nowa sieć logowania'][1][0])).total_seconds() / 86400, 1)
    if '--json' in sys.argv:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for k, v in W.items():
            print(k, json.dumps(v, ensure_ascii=False, indent=1) if k in ('hunty', 'testy') else json.dumps(v, ensure_ascii=False))


if __name__ == '__main__':
    main()
