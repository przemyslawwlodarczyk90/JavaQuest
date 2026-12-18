"""Lab 33/12 (Boss): pełny incydent JavaQuest — od alertu do raportu, z punktem decyzji i porównaniem trzech zespołów.

Uruchomienie:  python -I ns33_12_boss_lab.py [--json | --db plik.sqlite]
--db zapisuje tabele www, wdrozenia, procesy, baza, chmura i dns bez odpowiedzi. Dane są syntetyczne (ziarno 3312), czas UTC.
"""
import json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
D = datetime(2026, 12, 18)
ZLY, ZLY2, C2 = '192.0.2.88', '198.51.100.231', 'grafana-kopie.example'
TAB = {'www': 'czas ip konto metoda sciezka kod bajty', 'wdrozenia': 'czas osoba wersja opis', 'procesy': 'czas host rodzic proces polecenie', 'baza': 'czas konto adres zapytanie wiersze', 'chmura': 'czas tozsamosc adres akcja zasob wynik', 'dns': 'czas host nazwa'}
t = lambda h, m, s=0: D + timedelta(hours=h, minutes=m, seconds=s)


def zbuduj():
    R, T = random.Random(3312), {k: [] for k in TAB}
    for i in range(2600):                           # zwykły ruch
        c = D + timedelta(seconds=R.randint(0, 11 * 3600))
        T['www'].append((c, '203.0.113.%d' % R.randint(1, 220), 'k%04d' % R.randint(1, 900), 'GET', R.choice(['/', '/lekcje', '/zamowienia/%d' % R.randint(1, 9000), '/api/postep']), R.choice([200] * 20 + [404, 500]), R.randint(300, 9000)))
    for h in range(11):
        for s in ('SRV-WEB1', 'SRV-WEB2'):
            T['procesy'].append((t(h, 15), s, 'cron', 'logrotate', 'logrotate /etc/logrotate.conf'))
            T['dns'] += [(t(h, R.randint(0, 59)), s, n) for n in ('baza.javaquest.example', 'poczta.javaquest.example')]
        T['baza'].append((t(h, 30), 'aplikacja', '10.0.1.11', 'SELECT … FROM zamowienia WHERE id=?', R.randint(200, 900)))
        T['chmura'].append((t(h, 45), 'rola-web', '10.0.1.11', 'GetObject', 'lekcje-obrazy', 'OK'))
    T['wdrozenia'] += [(D - timedelta(days=3) + timedelta(hours=14), 'bartek', '5.2.0', 'import projektów z ZIP'), (t(5, 10), 'bartek', '5.2.1', 'poprawka stylu')]
    # przebieg
    for k in range(34):
        T['www'].append((t(6, 2, 5 * k), ZLY, 'k0777', 'POST', '/api/import', 400 if k < 31 else 200, 120))
    T['procesy'] += [(t(6, 5), 'SRV-WEB1', 'java', 'sh', 'sh -c id'), (t(6, 6), 'SRV-WEB1', 'java', 'sh', 'sh -c env'), (t(6, 12), 'SRV-WEB1', 'sh', 'python3', 'python3 /tmp/.cache-d')]
    for k in range(26):
        T['dns'].append((t(6, 13) + timedelta(minutes=10 * k), 'SRV-WEB1', C2))
    T['chmura'] += [(t(6, 20), 'rola-web', ZLY2, 'GetCallerIdentity', '-', 'OK'), (t(6, 21), 'rola-web', ZLY2, 'ListBuckets', '-', 'OK'), (t(6, 24), 'rola-web', ZLY2, 'GetObject', 'kopie-baza/dzien.dump', 'OK'), (t(6, 31), 'rola-web', ZLY2, 'CreateAccessKey', 'serwis-raporty', 'OK'), (t(7, 2), 'rola-web', ZLY2, 'DeleteTrail', 'audyt', 'ODMOWA')]
    T['baza'].append((t(6, 40), 'aplikacja', '10.0.1.11', 'SELECT * FROM uzytkownicy', 8120))
    T['procesy'].append((t(7, 30), 'SRV-WEB2', 'java', 'sh', 'sh -c id'))
    T['www'].append((t(7, 29, 40), ZLY, 'k0777', 'POST', '/api/import', 200, 130))
    T['dns'] += [(t(7, 34) + timedelta(minutes=10 * k), 'SRV-WEB2', C2) for k in range(18)]
    T['chmura'].append((t(9, 50), 'serwis-raporty', ZLY2, 'GetObject', 'faktury/2026', 'OK'))
    for k in T:
        T[k].sort(key=lambda r: r[0])
    return T


def baza(T, p=':memory:'):
    c = sqlite3.connect(p)
    for k, kol in TAB.items():
        c.execute('CREATE TABLE %s (%s)' % (k, kol.replace(' ', ', ')))
        c.executemany('INSERT INTO %s VALUES (%s)' % (k, ','.join('?' * len(kol.split()))), [(r[0].strftime('%Y-%m-%d %H:%M:%S'), *r[1:]) for r in T[k]])
    c.commit()
    return c


def zespol(odciete, klucze, sekrety):
    """odciete: {host: godzina}; klucze: kiedy usunięto obcy klucz; sekrety: kiedy odwołano rolę web. Które działania oszusta po 08:10 nadal są możliwe?"""
    T = zbuduj()
    ost = []
    for r in T['dns']:
        if r[2] == C2 and r[0] >= t(8, 10) and (r[1] not in odciete or r[0] < odciete[r[1]]):
            ost.append(('kontakt ' + r[1], r[0]))
    for r in T['chmura']:
        if r[2] == ZLY2 and r[0] >= t(8, 10):
            gr = klucze if r[1] == 'serwis-raporty' else sekrety
            if gr is None or r[0] < gr:
                ost.append((r[3] + ' ' + r[4], r[0]))
    return ost


def main():
    T = zbuduj()
    if '--db' in sys.argv:
        baza(T, sys.argv[sys.argv.index('--db') + 1]).close()
        return
    c = baza(T)
    q = lambda s: [list(r) for r in c.execute(s)]
    W = {'rekordow': {k: len(v) for k, v in T.items()}}
    W['alert'] = q("SELECT substr(czas,12,5), host, polecenie FROM procesy WHERE rodzic='java' ORDER BY czas")
    W['wejscie'] = q("SELECT ip, konto, sciezka, SUM(kod=400), SUM(kod=200), MIN(substr(czas,12,8)), MAX(substr(czas,12,8)) FROM www WHERE ip='%s' GROUP BY ip" % ZLY)
    W['wdrozenia'] = q('SELECT substr(czas,6,11), wersja, opis FROM wdrozenia')
    W['c2'] = q("SELECT host, COUNT(*), MIN(substr(czas,12,5)), MAX(substr(czas,12,5)) FROM dns WHERE nazwa='%s' GROUP BY host" % C2)
    W['chmura'] = q("SELECT substr(czas,12,5), tozsamosc, akcja, zasob, wynik FROM chmura WHERE adres NOT LIKE '10.%' ORDER BY czas")
    W['dane'] = q("SELECT substr(czas,12,5), zapytanie, wiersze FROM baza WHERE wiersze > 5000")
    K = sum(1 for r in T['dns'] if r[2] == C2 and r[0] >= t(8, 10)) + sum(1 for r in T['chmura'] if r[2] == ZLY2 and r[0] >= t(8, 10))
    W['po_alercie_bez_reakcji'] = K
    Z = {'1: wyłącza tylko SRV-WEB1 o 08:20': zespol({'SRV-WEB1': t(8, 20)}, None, None), '2: oba serwery o 08:40, bez kluczy': zespol({'SRV-WEB1': t(8, 20), 'SRV-WEB2': t(8, 40)}, None, t(8, 45)), '3: serwery, rola i obcy klucz do 09:05': zespol({'SRV-WEB1': t(8, 20), 'SRV-WEB2': t(8, 40)}, t(9, 5), t(8, 45))}
    W['zespoly'] = {k: [len(v), v[-1][0] if v else None, v[-1][1].strftime('%H:%M') if v else None] for k, v in Z.items()}
    # terminy: wykrycie 08:10; potwierdzenie odczytu danych 09:30 (przyjęto, że firma nie podlega KSC, DORA ani CRA)
    W['rodo'] = (t(9, 30) + timedelta(hours=72)).strftime('%d.%m %H:%M') + ' UTC'
    W['metryki'] = {'do wykrycia': 125, 'do odcięcia serwerów': 30, 'do usunięcia ostatniego dostępu': 55}
    assert W['metryki'] == {'do wykrycia': int((t(8, 10) - t(6, 5)).total_seconds() // 60), 'do odcięcia serwerów': int((t(8, 40) - t(8, 10)).total_seconds() // 60), 'do usunięcia ostatniego dostępu': int((t(9, 5) - t(8, 10)).total_seconds() // 60)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
