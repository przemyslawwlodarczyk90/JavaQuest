"""Lab 39/05: śledztwo w dzienniku serwera wymiany plików i porównanie pięciu reguł wykrywania.

Uruchomienie:  python -I ns39_05_moveit_lab.py [--json]
Dziennik jest wymyślony (siedem dni, format podobny do W3C z IIS). Adresy pochodzą z zakresów do dokumentacji.
Program nie zawiera kodu ataku: wiersze opisują tylko kolejność zdarzeń podobną do publicznych raportów o MOVEit.
"""
import collections, json, random, statistics as st, sys

sys.stdout.reconfigure(encoding='utf-8')
STRONY = ['/human.aspx', '/guestaccess.aspx', '/api/v1/folders', '/api/v1/files', '/pobierz']
DZIEN, OSTATNI = 86400, 6


def zwykly(los):
    w = []
    for d in range(7):
        for k in range(60):                                   # 60 klientów, każdy robi kilka rzeczy dziennie
            ip = f'192.0.2.{k + 10}'
            for _ in range(los.randint(4, 14)):
                s = los.choices(STRONY, [4, 1, 3, 3, 4])[0]
                w.append((d * DZIEN + los.randint(6 * 3600, 20 * 3600), ip, 'POST' if s.startswith('/guest') else 'GET', s, 200, los.randint(200_000, 9_000_000) if s == '/pobierz' else los.randint(800, 9000), f'firma{k:02d}' if s == '/pobierz' else '-'))
        w.append((d * DZIEN + 2 * 3600, '198.51.100.9', 'GET', '/pobierz', 200, 900_000_000, 'kopia'))      # nocna kopia partnera
    return w


def atak(los, wariant):
    t, w, skan, kradnie = OSTATNI * DZIEN + 3 * 3600, [], '203.0.113.5', '203.0.113.77'
    for i in range(6):
        w.append((t + i * 4, skan, 'POST', '/guestaccess.aspx', 200, 1200, '-'))
    strona = {'znana nazwa': '/human2.aspx', 'inna nazwa': '/pomoc.aspx', 'bez nowej strony': '/pobierz'}[wariant]
    if wariant != 'bez nowej strony':
        w.append((t + 60, skan, 'GET', strona, 404, 0, '-'))   # strona bez hasła udaje, że jej nie ma
    for i in range(45):
        w.append((t + 240 + i * (20 if wariant != 'bez nowej strony' else 400), kradnie, 'GET', strona, 200, los.randint(5_000_000, 60_000_000), f'firma{i % 38:02d}'))
    return w


def reguly(w):
    stare = [x for x in w if x[0] < OSTATNI * DZIEN]
    nowe = [x for x in w if x[0] >= OSTATNI * DZIEN]
    znane_strony, znane_ip = {x[3] for x in stare}, {x[1] for x in stare}
    baj, firmy = collections.Counter(), collections.defaultdict(set)
    for x in nowe:
        if x[4] == 200:
            baj[x[1]] += x[5]
            firmy[x[1]].add(x[6])
    R = {'nazwa human2.aspx': {x[1] for x in nowe if x[3] == '/human2.aspx'},
         'strona, której wcześniej nie było': {x[1] for x in nowe if x[3] not in znane_strony},
         'ponad 500 MB na adres': {i for i, b in baj.items() if b > 500_000_000},
         'nowy adres i ponad 100 MB': {i for i, b in baj.items() if b > 100_000_000 and i not in znane_ip},
         'jeden adres, pliki ponad 5 firm': {i for i, f in firmy.items() if len(f - {'-'}) > 5}}
    return R


def main():
    W = {'warianty': {}}
    for v in ('znana nazwa', 'inna nazwa', 'bez nowej strony'):
        los = random.Random(3905)
        w = sorted(zwykly(los) + atak(los, v))
        zli = {'203.0.113.5', '203.0.113.77'}
        W['warianty'][v] = {n: ['tak' if s & zli else 'nie', len(s - zli)] for n, s in reguly(w).items()}
        if v == 'znana nazwa':
            k = [x for x in w if x[1] == '203.0.113.77']
            p = [x for x in w if x[1] == '203.0.113.5']
            W['sledztwo'] = {'wierszy': len(w), 'proby': len(p) - 1, 'od_proby_do_kradziezy_s': k[0][0] - p[0][0], 'kradziez_min': round((k[-1][0] - k[0][0]) / 60), 'pobran': len(k),
                             'GB': round(sum(x[5] for x in k) / 1e9, 2), 'firm': len({x[6] for x in k}), 'zwykly_dzien_mediana_MB': round(st.median(sum(x[5] for x in w if x[1] == f'192.0.2.{i + 10}' and x[0] < DZIEN) for i in range(60)) / 1e6)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
