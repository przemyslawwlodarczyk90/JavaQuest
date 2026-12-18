"""Lab 31/04: przejęta skrzynka dyrektora finansowego — reguły, zakres korespondencji i przelew.

Uruchomienie:  python -I ns31_04_bec_lab.py [--json | --csv katalog]
Dane są syntetyczne (ziarno 3104), z polami wzorowanymi na Unified Audit Log (Microsoft 365). Nie potrzeba Dockera ani pakietów.
"""
import collections, csv, json, random, re, sys
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
D0 = datetime(2026, 12, 1)
OSOBY = ['k.nowak', 'a.lis', 'p.mazur', 'm.wrona'] + ['u%02d' % i for i in range(5, 41)]
CFO, KSIEG = 'k.nowak', ['a.lis', 'p.mazur']
BIURO = '198.51.100.20'
DOM = {u: '203.0.113.%d' % (i + 10) for i, u in enumerate(OSOBY)}
ZLE_IP = ['192.0.2.66', '192.0.2.151']
UA = 'Edge/143 Windows'


def iban(R, kod='1140'):
    nr = kod + '2004' + ''.join(str(R.randrange(10)) for _ in range(16))
    k = 98 - int(nr + '2521' + '00') % 97
    return 'PL%02d%s' % (k, nr)


def iban_ok(s):
    return int(s[4:] + str(ord(s[0]) - 55) + str(ord(s[1]) - 55) + s[2:4]) % 97 == 1


def dane():
    R = random.Random(3104)
    Z, regu = [], []

    def z(t, u, op, ip, ses, **k):
        Z.append({'czas': t, 'konto': u, 'operacja': op, 'ip': ip, 'sesja': ses, **k})
    dni = [D0 + timedelta(days=d) for d in range(14) if (D0 + timedelta(days=d)).weekday() < 5]
    for d in dni:
        for u in OSOBY:
            dom = R.random() < .35
            ip, ses = (DOM[u] if dom else BIURO), 'S-%s-%d' % (u, d.day) if u != CFO else 'S-CFO'
            t = d + timedelta(hours=8, minutes=R.randint(0, 50))
            if not (u == CFO and d.day > 2):
                z(t, u, 'UserLoggedIn', ip, ses, ua=UA)
            for _ in range(R.randint(5, 14)):
                t2 = t + timedelta(minutes=R.randint(1, 500))
                z(t2, u, 'MailItemsAccessed', ip, ses, wiadomosci=['%s-%05d' % (u, R.randrange(3000)) for _ in range(R.randint(1, 4))])
            if R.random() < .6:
                z(t + timedelta(minutes=R.randint(5, 400)), u, 'Send', ip, ses, do='klient%d@klient.example' % R.randint(1, 90), temat='Oferta')
    # dwa uczciwe nowe miejsca logowania
    for u, d, ip in (('u17', 3, '192.0.2.201'), ('u31', 8, '192.0.2.202')):
        z(D0 + timedelta(days=d - 1, hours=20), u, 'UserLoggedIn', ip, 'S-%s-podroz' % u, ua=UA)

    def r(t, u, nazwa, warunek, akcja, cel, ip, zly=0, ses=None):
        x = {'czas': t, 'konto': u, 'nazwa': nazwa, 'warunek': warunek, 'akcja': akcja, 'cel': cel, 'ip': ip, 'zly': zly}
        regu.append(x)
        z(t, u, 'New-InboxRule', ip, ses or 'S-%s-%d' % (u, t.day), nazwa=nazwa)
    zw = [('Newslettery', 'od: news@', 'przenieś', 'Newslettery'), ('Jira', 'od: jira@firma.example', 'przenieś', 'Jira'), ('Projekt A', 'temat: Projekt A', 'przenieś', 'Projekt A'), ('CI', 'od: ci@firma.example', 'przenieś', 'CI')]
    for i, u in enumerate(OSOBY[4:34]):
        n, w, a, c = zw[i % 4]
        r(D0 + timedelta(days=(i * 3) % 10, hours=10, minutes=i), u, n, w, a, c, BIURO)
    t = lambda d, h, m: datetime(2026, 12, d, h, m)
    r(t(3, 9, 12), 'a.lis', 'Faktury', 'temat: faktura', 'przenieś', 'Faktury 2026', BIURO)
    r(t(4, 9, 40), 'p.mazur', 'Przelewy', 'temat: przelew', 'przenieś', 'Do zapłaty', BIURO)
    r(t(7, 11, 5), 'u12', 'x', 'od: alert@firma.example', 'usuń', '-', BIURO)
    r(t(8, 14, 30), 'u20', 'do domu', 'wszystkie', 'prześlij', 'u20@poczta-prywatna.example', DOM['u20'])
    r(t(9, 10, 1), 'u25', 'RSS', 'od: blog@', 'przenieś', 'RSS Feeds', BIURO)
    r(t(9, 12, 45), 'u33', 'biuro rachunkowe', 'temat: faktura', 'prześlij', 'fv@rachunki.example', BIURO)
    # ATAK
    z(t(2, 10, 14), CFO, 'UserLoggedIn', ZLE_IP[0], 'S-CFO', ua='Chrome/142 Linux', zly=1)
    r(t(2, 10, 21), CFO, '.', 'treść: faktura; przelew; rachunek; IBAN', 'przenieś', 'RSS Feeds', ZLE_IP[0], 1, 'S-CFO')
    r(t(2, 10, 24), CFO, '..', 'od: @stalbud.example', 'prześlij', 'archiwum.kn@poczta-szybka.example', ZLE_IP[0], 1, 'S-CFO')
    z(t(2, 10, 31), CFO, 'Update user: dodano metodę MFA', ZLE_IP[0], 'S-CFO', zly=1)
    nr = 0
    for d, ip, ile in ((2, ZLE_IP[0], 60), (3, ZLE_IP[0], 45), (7, ZLE_IP[1], 70), (9, ZLE_IP[1], 25)):
        for i in range(ile):
            nr += 1
            stal = i % 5 < 2
            z(t(d, 11, 0) + timedelta(seconds=37 * i), CFO, 'MailItemsAccessed', ip, 'S-CFO', zly=1, wiadomosci=['k.nowak-%s%04d' % ('STAL' if stal else 'INNE', (nr * 7 + j) % (90 if stal else 200)) for j in range(3)])
    for m, do, tem in ((2, 'a.lis@firma.example', 'RE: Stalbud – zmiana rachunku'), (9, 'a.lis@firma.example', 'RE: RE: Stalbud – zmiana rachunku')):
        z(t(9, 11, 40 + m), CFO, 'Send', ZLE_IP[1], 'S-CFO', do=do, temat=tem, zly=1)
        z(t(9, 11, 41 + m), CFO, 'HardDelete', ZLE_IP[1], 'S-CFO', temat=tem, zly=1)
    Z.sort(key=lambda x: x['czas'])
    # przelewy na 10 grudnia
    Rb = random.Random(7)
    konta = {n: iban(Rb) for n in ('Stalbud', 'Energia', 'Biuro Plus', 'Transport Lis')}
    nowe = iban(Rb, '1870')
    prz = [('Energia', 18240, konta['Energia'], '09:10', 'a.lis', 'p.mazur', 0), ('Stalbud', 148000, nowe, '11:52', 'a.lis', '', 1), ('Biuro Plus', 2310, konta['Biuro Plus'], '12:20', 'a.lis', 'p.mazur', 0), ('Transport Lis', 9600, iban(Rb), '13:05', 'p.mazur', '', 0)]
    return Z, regu, konta, prz


def main():
    Z, regu, konta, prz = dane()
    if '--csv' in sys.argv:
        kat = Path(sys.argv[sys.argv.index('--csv') + 1])
        for n, w in (('zdarzenia', Z), ('reguly', regu)):
            pola = [k for k in dict.fromkeys(k for x in w for k in x) if k != 'zly']
            with open(kat / (n + '.csv'), 'w', newline='', encoding='utf-8') as f:
                c = csv.DictWriter(f, pola, extrasaction='ignore')
                c.writeheader()
                c.writerows(w)
        return
    W = {'zdarzen': len(Z), 'kont': len(OSOBY), 'regul': len(regu)}
    # 1. Reguły: pojedyncze sygnały i suma
    znane = collections.defaultdict(set)
    for x in Z:
        if x['operacja'] == 'UserLoggedIn' and not x.get('zly') and x['ip'] not in ('192.0.2.201', '192.0.2.202'):
            znane[x['konto']].add(x['ip'])
    SYG = {'cel poza firmą': lambda r: '@' in r['cel'] and not r['cel'].endswith('@firma.example'), 'rzadko oglądany folder lub usunięcie': lambda r: r['cel'] in ('RSS Feeds', 'Archive', 'Conversation History') or r['akcja'] == 'usuń',
           'słowa o pieniądzach': lambda r: bool(re.search('faktur|przelew|rachun|IBAN', r['warunek'])), 'nazwa bez znaczenia': lambda r: len(r['nazwa'].strip('. ')) <= 1, 'adres IP nowy dla konta': lambda r: r['ip'] not in znane[r['konto']] | {BIURO, DOM[r['konto']]}}
    W['sygnaly'] = [[n, sum(f(r) for r in regu), sum(f(r) and r['zly'] for r in regu)] for n, f in SYG.items()]
    pkt = sorted(((sum(f(r) for f in SYG.values()), r['konto'], r['nazwa'], r['warunek'], r['akcja'], r['cel'], r['zly']) for r in regu), key=lambda x: (-x[0], x[1], x[2]))
    W['reguly_punkty'] = [list(p) for p in pkt if p[0]]
    W['prog'] = [[p, sum(x[0] >= p for x in pkt), sum(x[0] >= p and x[6] for x in pkt)] for p in (1, 2, 3)]
    # 2. Logowania z nowych miejsc
    wid = collections.defaultdict(set)
    nowe = []
    for x in Z:
        if x['operacja'] == 'UserLoggedIn':
            if x['ip'] not in wid[x['konto']] | {BIURO, DOM[x['konto']]}:
                nowe.append([x['czas'].strftime('%d.%m %H:%M'), x['konto'], x['ip'], x['ua'], x.get('zly', 0)])
            wid[x['konto']].add(x['ip'])
    W['nowe_miejsca'] = nowe
    # 3. Zakres: trzy sposoby liczenia przeczytanych wiadomości
    acc = [x for x in Z if x['operacja'] == 'MailItemsAccessed' and x['konto'] == CFO and x['czas'] >= datetime(2026, 12, 2, 10, 14)]
    zbior = lambda f: {w for x in acc if f(x) for w in x['wiadomosci']}
    praw = zbior(lambda x: x.get('zly'))
    W['zakres'] = []
    for n, f in (('tylko pierwszy adres IP', lambda x: x['ip'] == ZLE_IP[0]), ('cała sesja S-CFO', lambda x: x['sesja'] == 'S-CFO'), ('sesja i adres nieznany dla dyrektora', lambda x: x['sesja'] == 'S-CFO' and x['ip'] not in (BIURO, DOM[CFO]))):
        s = zbior(f)
        W['zakres'].append([n, len(s), len(s & praw), len(s - praw), len(praw - s)])
    W['zakres_prawda'] = len(praw)
    W['zakres_stal'] = sum('STAL' in x for x in praw)
    # 4. Oś czasu
    OPIS = {'UserLoggedIn': 'logowanie', 'New-InboxRule': 'nowa reguła', 'Send': 'wysłano', 'HardDelete': 'trwale usunięto'}
    os_ = []
    for x in Z:
        if x['konto'] == CFO and x['ip'] in ZLE_IP and x['operacja'] != 'MailItemsAccessed':
            os_.append([x['czas'].strftime('%d.%m %H:%M'), x['ip'], OPIS.get(x['operacja'], x['operacja']), x.get('nazwa') or (x.get('temat', '') + (' → ' + x['do'] if 'do' in x else ''))])
    W['os'] = os_
    W['odczyty'] = {ip: sum(x['ip'] == ip for x in acc) for ip in ZLE_IP}
    # 5. Przelewy
    W['przelewy'] = [[n, kw, s[:4] + '…' + s[-4:], iban_ok(s), s == konta[n], g, wp, za or '-', zl] for n, kw, s, g, wp, za, zl in prz]
    W['wstrzymane'] = [p[0] for p in W['przelewy'] if not p[4]]
    W['wstrzymane_kwota'] = sum(p[1] for p in W['przelewy'] if not p[4])
    W['literowka'] = iban_ok(konta['Stalbud'][:-1] + str((int(konta['Stalbud'][-1]) + 1) % 10))
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
