"""Lab 31/07 (Boss): kampania AiTM w firmie 150 osób — zasięg, ofiary, sesje i trzy trwałe dostępy.

Uruchomienie:  python -I ns31_07_boss_lab.py [--json | --db plik.sqlite]
--db zapisuje tabele poczta, proxy, logowania, audyt i zgloszenia BEZ odpowiedzi. Dane są syntetyczne (ziarno 3107), czas lokalny.
"""
import json, random, sqlite3, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
D = datetime(2026, 12, 15)
OS = ['u%03d' % i for i in range(1, 151)]
BIURO = ('198.51.100.20', 'AS-BIURO')
ZLE = [('192.0.2.140', 'AS-HOST-9'), ('192.0.2.77', 'AS-HOST-4'), ('192.0.2.201', 'AS-HOST-12')]
LINK = 'https://partner.example/wyjscie?u=https%3A%2F%2Flogowanie-firma.example'
TABELE = {'poczta': 'czas od do_kogo temat link dmarc', 'proxy': 'czas konto metoda host', 'logowania': 'czas konto ip asn urzadzenie mfa wynik sesja', 'audyt': 'czas konto operacja ip sesja szczegol', 'zgloszenia': 'czas konto temat'}


def zbuduj(ziarno, atak=True, ostrozny=False, dni=10):
    R = random.Random(ziarno)
    T = {k: [] for k in TABELE}
    dom = {u: ('203.0.113.%d' % (i + 1), 'AS-DOM-%d' % (i % 5)) for i, u in enumerate(OS)}
    kom = {u: ('100.64.%d.%d' % (i // 200, i % 200 + 1), 'AS-KOM-%d' % (i % 3)) for i, u in enumerate(OS)}
    ses = {}

    def log(t, u, adr, urz, mfa='push', wynik='OK', s=None):
        T['logowania'].append((t, u, *adr, urz, mfa, wynik, s or ses.get(u, '-')))
    for d in range(-dni, 1):
        for u in OS:
            adr = dom[u] if R.random() < .4 else BIURO
            ses[u] = 's%06x' % R.getrandbits(24)
            t = D + timedelta(days=d, hours=8, minutes=R.randint(0, 45))
            log(t, u, adr, 'LAP-' + u[1:], 'passkey' if int(u[1:]) % 6 == 0 else 'push')
            if R.random() < .25:                       # ta sama sesja z telefonu: zmiana Wi-Fi → LTE
                log(t + timedelta(minutes=R.randint(5, 500)), u, kom[u], 'TEL-' + u[1:], 'sesja')
            if R.random() < .01:                       # podróż lub nowy dostawca
                log(t + timedelta(hours=11), u, ('203.0.113.%d' % R.randint(200, 250), 'AS-HOTEL-%d' % R.randint(1, 9)), 'LAP-' + u[1:])
            if R.random() < .006:                      # uczciwa nowa metoda MFA lub reguła
                T['audyt'].append((t + timedelta(minutes=30), u, R.choice(['dodano metodę MFA', 'nowa reguła skrzynki']), adr[0], ses[u], 'nowy telefon / porządek w poczcie'))
    P = {'ofiary': set(), 'adresaci': set()}
    if atak:
        kto = R.sample(OS, 115)
        f1, f2 = kto[:60], kto[60:84]
        tem = ['Oferta 2027 do akceptacji', 'Udostępniono plik: budżet', 'Prośba o podpis']
        for fala, start in ((f1, 2), (f2, 92)):
            for i, u in enumerate(fala):
                T['poczta'].append((D + timedelta(hours=9, minutes=start, seconds=11 * i), 'anna.lis@partner.example', u, tem[i % 3], LINK, 'pass'))
        adresaci = f1 + f2
        pas = [u for u in adresaci if int(u[1:]) % 6 == 0]
        zwy = [u for u in adresaci if int(u[1:]) % 6]
        of = R.sample(zwy, 9)                          # konta przejęte w falach 1 i 2
        tylko_klik = R.sample([u for u in zwy if u not in of], 6)
        zle_haslo = R.sample([u for u in zwy if u not in of + tylko_klik], 2)
        tel = of[:2]                                   # otworzyli na telefonie poza siecią firmy
        cz = {r[2]: r[0] for r in T['poczta']}

        def ofiara(u, t, ip):
            ses[u] = 's%06x' % R.getrandbits(24)
            log(t + timedelta(seconds=40), u, dom[u] if ostrozny else ip, 'nieznane', 'push', 'OK', ses[u])
            P['ofiary'].add(u)
        for u in of:
            t = cz[u] + timedelta(minutes=R.randint(2, 25))
            if u not in tel:
                T['proxy'] += [(t, u, 'GET', 'partner.example'), (t, u, 'GET', 'logowanie-firma.example'), (t + timedelta(seconds=30), u, 'POST', 'logowanie-firma.example')]
            ofiara(u, t, ZLE[0])
        for u in tylko_klik:
            T['proxy'] += [(cz[u] + timedelta(minutes=9), u, 'GET', 'partner.example'), (cz[u] + timedelta(minutes=9), u, 'GET', 'logowanie-firma.example')]
        for u in zle_haslo:                            # wpisali hasło, lecz odrzucili powiadomienie MFA
            t = cz[u] + timedelta(minutes=14)
            T['proxy'] += [(t, u, 'GET', 'logowanie-firma.example'), (t, u, 'POST', 'logowanie-firma.example')]
            log(t + timedelta(seconds=45), u, dom[u] if ostrozny else ZLE[0], 'nieznane', 'push', 'ODRZUCONO MFA', '-')
        for u in pas[:2]:                              # passkey nie działa na obcej domenie
            T['proxy'] += [(cz[u] + timedelta(minutes=7), u, 'GET', 'logowanie-firma.example'), (cz[u] + timedelta(minutes=8), u, 'POST', 'logowanie-firma.example')]
        # druga infrastruktura używa skradzionych sesji
        h = lambda g, m: D + timedelta(hours=g, minutes=m)
        aud = lambda t, u, op, ip, sz: T['audyt'].append((t, u, op, ip[0], ses[u], sz))
        for i, u in enumerate(of[:5]):
            log(h(11, 5 + 3 * i), u, dom[u] if ostrozny else ZLE[1], 'nieznane', 'sesja')
            aud(h(11, 6 + 3 * i), u, 'odczyt poczty', ZLE[1], '%d wiadomości' % R.randint(40, 300))
        aud(h(11, 20), of[0], 'nowa reguła skrzynki', ZLE[1], 'nazwa „.”; przenieś do RSS Feeds')
        aud(h(11, 24), of[3], 'nowa reguła skrzynki', ZLE[1], 'nazwa „..”; przekaż poza firmę')
        aud(h(11, 28), of[1], 'dodano metodę MFA', ZLE[1], 'aplikacja na nowym telefonie')
        aud(h(11, 33), of[2], 'zgoda aplikacji', ZLE[1], '„Kopia poczty”: Mail.Read, offline_access')
        # fala 3: wysłana z przejętej skrzynki
        nad = of[4]
        f3 = kto[84:]
        for i, u in enumerate(f3):
            T['poczta'].append((h(11, 48) + timedelta(seconds=4 * i), nad + '@firma.example', u, 'Udostępniono plik: grafik', LINK, 'wewnętrzna'))
        n3 = next(u for u in f3 if int(u[1:]) % 6)
        t = h(11, 57)
        T['proxy'] += [(t, n3, 'GET', 'logowanie-firma.example'), (t, n3, 'POST', 'logowanie-firma.example')]
        ofiara(n3, t, ZLE[2])
        P['adresaci'] = set(adresaci) | set(f3)
        # reakcja: zgłoszenia, hasła 12:10, sesje 13:05, trwałe dostępy 14:30
        spok = [u for u in adresaci if u not in of and u not in tylko_klik + zle_haslo]
        for u, m in ((spok[0], 6), (spok[20], 14), (tylko_klik[0], 21), (zle_haslo[0], 17), (spok[-1], 8)):
            T['zgloszenia'].append((cz[u] + timedelta(minutes=m), u, 'Dziwna prośba o logowanie'))
        for i, u in enumerate(of[:5]):                 # po zmianie hasła, przed unieważnieniem sesji
            for j in range(3):
                aud(h(12, 15 + 4 * i + j), u, 'odczyt poczty', ZLE[1], '%d wiadomości' % R.randint(5, 60))
        ses[of[1]] = 's%06x' % R.getrandbits(24)       # nowa sesja dzięki dodanej metodzie MFA
        log(h(13, 22), of[1], dom[of[1]] if ostrozny else ZLE[1], 'nieznane', 'nowa aplikacja MFA')
        aud(h(13, 25), of[1], 'odczyt poczty', ZLE[1], '31 wiadomości')
        for m in (30, 50, 70):
            T['audyt'].append((h(13, 0) + timedelta(minutes=m), of[2], 'odczyt przez aplikację', '192.0.2.77', '-', '„Kopia poczty”: 20 wiadomości'))
        P.update(of=of, tel=tel, nad=nad, n3=n3, h=h, pas=pas, zle_haslo=zle_haslo)
    for k in T:
        T[k].sort(key=lambda r: r[0])
    return T, P


def baza(T, plik=':memory:'):
    c = sqlite3.connect(plik)
    for k, p in TABELE.items():
        c.execute('CREATE TABLE %s (%s)' % (k, p.replace(' ', ', ')))
        c.executemany('INSERT INTO %s VALUES (%s)' % (k, ','.join('?' * len(p.split()))), [(r[0].strftime('%Y-%m-%d %H:%M:%S'), *r[1:]) for r in T[k]])
    c.commit()
    return c


NOWE = """SELECT l.* FROM logowania l WHERE l.czas >= '2026-12-15' AND l.wynik='OK'
  AND NOT EXISTS (SELECT 1 FROM logowania w WHERE w.konto=l.konto AND w.asn=l.asn AND w.czas < '2026-12-15')"""
DET = {
    'D1 sieć nowa dla konta': 'SELECT DISTINCT konto FROM (' + NOWE + ')',
    'D2 jedna sesja w dwóch sieciach': "SELECT DISTINCT a.konto FROM logowania a JOIN logowania b ON a.sesja=b.sesja AND a.asn<>b.asn WHERE a.czas>='2026-12-15' AND b.czas>='2026-12-15'",
    'D3 nowa sieć i nieznane urządzenie': 'SELECT DISTINCT konto FROM (' + NOWE + ") WHERE urzadzenie='nieznane'",
    'D4 logowanie z nieznanego urządzenia, potem zmiana w koncie': "SELECT DISTINCT l.konto FROM logowania l JOIN audyt a ON a.konto=l.konto AND a.sesja=l.sesja WHERE l.czas>='2026-12-15' AND l.urzadzenie='nieznane' AND l.wynik='OK' AND a.operacja IN ('nowa reguła skrzynki','dodano metodę MFA','zgoda aplikacji')",
    'D5 formularz na obcej domenie, potem nowe urządzenie': "SELECT DISTINCT l.konto FROM proxy p JOIN logowania l ON l.konto=p.konto AND l.czas BETWEEN p.czas AND datetime(p.czas,'+10 minutes') WHERE p.metoda='POST' AND p.host='logowanie-firma.example' AND l.urzadzenie='nieznane' AND l.wynik='OK'",
}


def main():
    T, P = zbuduj(3107)
    if '--db' in sys.argv:
        baza(T, sys.argv[sys.argv.index('--db') + 1]).close()
        return
    c = baza(T)
    q = lambda s, *a: c.execute(s, a).fetchall()
    of = P['ofiary']
    W = {'rekordow': {k: len(v) for k, v in T.items()}, 'ofiary': len(of), 'ofiary_lista': sorted(of)}
    W['poczta'] = q("SELECT od, COUNT(*), COUNT(DISTINCT do_kogo), MIN(substr(czas,12,5)), MAX(substr(czas,12,5)), dmarc, COUNT(DISTINCT temat) FROM poczta GROUP BY od, czas < '2026-12-15 10:00' ORDER BY MIN(czas)")
    W['odbiorcy'] = q('SELECT COUNT(DISTINCT do_kogo) FROM poczta')[0][0]
    G = "host='logowanie-firma.example'"
    W['otworzyli'] = q("SELECT COUNT(DISTINCT konto) FROM proxy WHERE " + G)[0][0]
    W['formularz'] = q("SELECT COUNT(DISTINCT konto) FROM proxy WHERE metoda='POST' AND " + G)[0][0]
    W['passkey_formularz'] = q("SELECT COUNT(DISTINCT p.konto) FROM proxy p JOIN logowania l ON l.konto=p.konto AND l.mfa='passkey' WHERE p.metoda='POST' AND " + G)[0][0]
    W['odrzucili_mfa'] = q("SELECT COUNT(DISTINCT konto) FROM logowania WHERE wynik<>'OK'")[0][0]
    S = lambda s: {r[0] for r in q(s)}
    MET = {'wysłali formularz (proxy)': "SELECT DISTINCT konto FROM proxy WHERE metoda='POST' AND " + G, 'pierwszy adres IP oszusta': "SELECT DISTINCT konto FROM logowania WHERE wynik='OK' AND ip='192.0.2.140'",
           'zgłosili się sami': 'SELECT DISTINCT konto FROM zgloszenia', 'nieznane urządzenie i nowa sieć': DET['D3 nowa sieć i nieznane urządzenie']}
    W['metody'] = [[n, len(s := S(x)), len(s & of), len(s - of), len(of - s)] for n, x in MET.items()]
    W['ip_oszusta'] = q("SELECT ip, asn, COUNT(DISTINCT konto), MIN(substr(czas,12,5)), MAX(substr(czas,12,5)) FROM logowania WHERE urzadzenie='nieznane' AND wynik='OK' GROUP BY ip ORDER BY MIN(czas)")
    W['trwale'] = q("SELECT substr(a.czas,12,5), a.konto, a.operacja, a.szczegol FROM audyt a WHERE a.ip IN ('192.0.2.140','192.0.2.77','192.0.2.201') AND a.operacja NOT LIKE 'odczyt%' ORDER BY a.czas")
    od = lambda a, b, w='': q("SELECT COUNT(*), COUNT(DISTINCT konto) FROM audyt WHERE ip LIKE '192.0.2.%' AND czas >= '2026-12-15 " + a + "' AND czas < '2026-12-15 " + b + "'" + w)[0]
    W['po_hasle'] = od('12:10', '13:05')
    W['po_sesjach'] = od('13:05', '14:30')
    W['po_sesjach_szczegol'] = q("SELECT substr(czas,12,5), konto, operacja, szczegol FROM audyt WHERE ip LIKE '192.0.2.%' AND czas >= '2026-12-15 13:05' ORDER BY czas")
    W['po_trwalych'] = od('14:30', '23:59')
    W['zgloszenia'] = q('SELECT substr(czas,12,5), konto FROM zgloszenia ORDER BY czas')
    z1 = W['zgloszenia'][0][0]
    W['ofiary_po_zgloszeniu'] = q("SELECT COUNT(DISTINCT konto) FROM logowania WHERE urzadzenie='nieznane' AND wynik='OK' AND mfa='push' AND czas > '2026-12-15 " + z1 + "'")[0][0]
    W['ofiary_godziny'] = q("SELECT konto, substr(MIN(czas),12,5), ip FROM logowania WHERE urzadzenie='nieznane' AND wynik='OK' GROUP BY konto ORDER BY 2")
    W['po_0945'] = sum(r[1] >= '09:45' for r in W['ofiary_godziny'])
    W['odczyty'] = q("SELECT COUNT(*), COUNT(DISTINCT konto) FROM audyt WHERE ip LIKE '192.0.2.%' AND operacja LIKE 'odczyt%'")[0]
    # test detekcji
    W['testy'] = {}
    for n, (TT, PP) in {'ta kampania': (T, P), 'zwykły dzień': zbuduj(41, False), 'inny zwykły dzień': zbuduj(42, False), 'adresy jak u ofiar': zbuduj(3107, True, True)}.items():
        cc = baza(TT)
        W['testy'][n] = {d: [len(s := {r[0] for r in cc.execute(x)}), len(s & PP['ofiary'])] for d, x in DET.items()}
        cc.close()
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
