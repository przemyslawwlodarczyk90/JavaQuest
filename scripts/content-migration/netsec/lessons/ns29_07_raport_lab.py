"""Lab 29/07: od danych do jednostronicowego raportu — trend, wzorzec nazw, reguła z testem na późniejszych danych,
kontrola języka raportu i kalibracja prognoz.

Uruchomienie:  python -I ns29_07_raport_lab.py [--json]
Źródła: Lista Ostrzeżeń CERT Polska i lista popularnych domen z MISP warninglists. Lab nie łączy się z domenami z listy.
"""
import collections, json, re, statistics, sys, urllib.request
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')
CERT = 'https://hole.cert.pl/domains/v2/domains.json'
TOP = 'https://raw.githubusercontent.com/MISP/misp-warninglists/main/lists/cloudflare-top100k/list.json'
MARKI = ('allegro', 'allegrolokalnie', 'vinted', 'olx', 'inpost')
WLASNE = {'allegro.pl', 'allegrolokalnie.pl', 'allegro.com', 'allegro.cz', 'allegro.sk', 'allegro.hu', 'allegro.tech', 'vinted.pl', 'vinted.com', 'vinted.fr', 'vinted.de',
          'vinted.net', 'olx.pl', 'olx.com', 'olx.ua', 'olx.ro', 'olx.bg', 'olx.pt', 'olx.kz', 'olx.uz', 'olx.com.br', 'olx.ba', 'olxcdn.com', 'inpost.pl', 'inpost.eu', 'inpost.it', 'inpost-group.com'}


def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl-lab'}), timeout=180) as r:
        return json.loads(r.read())


def wlasna(d):
    return any(d == w or d.endswith('.' + w) for w in WLASNE)


def r1(d):
    """Marka jest całą etykietą przed cudzą domeną, np. marka.pl-oferta123.example."""
    return not wlasna(d) and any(e in MARKI for e in d.split('.')[:-2])


def r2(d):
    """Tekst marki w dowolnym miejscu cudzej domeny."""
    return not wlasna(d) and any(m in d for m in MARKI)


def r3(d):
    """Cecha wzorca bez marki: druga domena zaczyna się od pl- i zawiera cyfry."""
    e = d.split('.')
    return not wlasna(d) and len(e) >= 2 and bool(re.match(r'pl-.*\d', e[-2]))


# --- kontrola języka raportu -------------------------------------------------------------------------------
SKALA = [('niemal pewne', 95, 99), ('bardzo prawdopodobne', 80, 95), ('prawdopodobne', 55, 80), ('szanse mniej więcej równe', 45, 55),
         ('mało prawdopodobne', 20, 45), ('bardzo mało prawdopodobne', 5, 20), ('znikome szanse', 1, 5)]
ZLY = '''RAPORT O ZAGROŻENIACH
W ostatnim czasie obserwujemy wzmożoną aktywność cyberprzestępców. Metody są coraz bardziej zaawansowane.
Prawdopodobnie może dojść do ataków na sklepy. Niewykluczone, że ataki mogą się nasilić.
Przykładowa domena: marka.pl-oferta1.example
Zalecamy zwiększenie czujności.'''
DOBRY = '''TLP:CLEAR
WNIOSEK: Oszuści masowo podszywają się pod serwisy sprzedaży: średnio 684 nowe domeny tygodniowo z nazwą Allegro od sześciu tygodni, wcześniej 389. Pewność: wysoka.
OCENA: Utrzymanie wysokiej liczby nowych domen do 31 grudnia 2026 jest bardzo prawdopodobne (80–95%). Pewność: umiarkowana.
FAKTY: źródło: Lista Ostrzeżeń CERT Polska, stan na 2026-12-17.
Wzorzec nazwy: marka.pl-oferta1[.]example
CZEGO NIE WIEMY: ilu klientów podało dane.
DZIAŁANIA:
- SOC wdroży regułę nazw w trybie alertu, termin: 2026-12-18.
- Obsługa klienta doda ostrzeżenie w aplikacji, termin: 2026-12-18.'''


def sprawdz(t):
    p, m = [], t.lower()
    if not re.search(r'TLP:(RED|AMBER(\+STRICT)?|GREEN|CLEAR)', t):
        p.append('brak TLP')
    if not any(x in '\n'.join(t.splitlines()[:3]).lower() for x in ('wniosek', 'bluf')):
        p.append('brak wniosku na początku')
    if 'pewność:' not in m:
        p.append('brak pewności')
    if not re.search(r'\d{4}-\d{2}-\d{2}|\d{1,2} [a-zńśź]+ \d{4}', m):
        p.append('brak daty')
    if 'źródł' not in m:
        p.append('brak źródła')
    if re.search(r'prawdopodobnie może|niewykluczone, że .* mogą', m):
        p.append('piętrowa niepewność')
    if re.search(r'\b[\w-]+\.[\w-]*\d[\w-]*\.[a-z]{2,}\b', m):
        p.append('aktywny zapis domeny')
    if 'termin:' not in m:
        p.append('brak działania z terminem')
    if 'nie wiemy' not in m:
        p.append('brak ograniczeń')
    return p


def main():
    dane = [(x['DomainAddress'].lower().rstrip('.'), datetime.fromisoformat(x['InsertDate'])) for x in get(CERT) if not x['DeleteDate']]
    teraz = max(t for _, t in dane)
    tyg = lambda t: (teraz - t).days // 7
    R = {'stan': teraz.date().isoformat(), 'domeny': len(dane), 'oddnia': min(t for _, t in dane).date().isoformat()}
    trend = {}
    for m in ('allegro', 'vinted', 'olx', 'inpost'):
        c = collections.Counter(tyg(t) for d, t in dane if m in d)
        trend[m] = [c[i] for i in range(25, -1, -1)]
    al = trend['allegro']
    R['trend'] = {m: v[-12:] for m, v in trend.items()}
    R['srednie'] = {m: {'ostatnie_6': round(statistics.mean(v[-6:])), 'wczesniejsze_20': round(statistics.mean(v[:-6]))} for m, v in trend.items()}
    R['szczyt'] = {'najwyzszy': max(al), 'ostatni': al[-1]}
    ost6 = [d for d, t in dane if tyg(t) < 6]
    R['udzial_marek_6tyg'] = round(100 * sum(r2(d) for d in ost6) / len(ost6), 1)

    a = [(d, t) for d, t in dane if 'allegro' in d]
    R['budowa'] = {'wszystkie': len(a), 'marka_jako_cala_etykieta': sum(any(e in MARKI for e in d.split('.')[:-2]) for d, _ in a),
                   'lokalnie': sum('lokalnie' in d for d, _ in a), 'cyfry_4plus': sum(bool(re.search(r'\d{4}', d)) for d, _ in a)}
    R['koncowki'] = [[k, round(100 * n / len(a), 1)] for k, n in collections.Counter(d.rsplit('.', 1)[-1] for d, _ in a).most_common(5)]
    g = collections.Counter(t.hour for _, t in a)
    R['wpisy_17_23_utc'] = round(100 * sum(g[i] for i in range(17, 23)) / len(a), 1)

    # Reguły ułożone na danych starszych niż 4 tygodnie, sprawdzone na ostatnich 4 tygodniach i na popularnych domenach
    top = [x.lower() for x in get(TOP)['list']]
    stare, nowe = [d for d, t in dane if tyg(t) >= 4], [d for d, t in dane if tyg(t) < 4]
    marn = [d for d in nowe if r2(d)]
    R['test'] = {'stare': len(stare), 'nowe': len(nowe), 'nowe_z_marka': len(marn), 'popularne': len(top)}
    R['reguly'] = {n: {'nowe_z_marka_%': round(100 * sum(map(f, marn)) / len(marn), 1), 'wszystkie_nowe_%': round(100 * sum(map(f, nowe)) / len(nowe), 1),
                       'popularne_trafione': sum(map(f, top))} for n, f in (('R1', r1), ('R2', r2), ('R3', r3))}
    R['popularne_R1'] = [d for d in top if r1(d)][:10]
    R['popularne_R2'] = [d for d in top if r2(d)][:10]
    R['popularne_R3'] = [d for d in top if r3(d)][:10]

    R['zly'], R['dobry'], R['bledy_zly'], R['bledy_dobry'] = ZLY, DOBRY, sprawdz(ZLY), sprawdz(DOBRY)
    # Kalibracja: (podane prawdopodobieństwo, czy zaszło) — przykładowe prognozy dwóch analityków
    P = {'Ania': [(.9, 1), (.8, 1), (.7, 1), (.7, 0), (.6, 1), (.4, 0), (.3, 0), (.2, 0), (.8, 1), (.1, 0)],
         'Bartek': [(1, 1), (1, 1), (1, 1), (1, 0), (1, 1), (0, 0), (0, 0), (0, 0), (1, 1), (0, 0)],
         'zawsze 50%': [(.5, y) for y in (1, 1, 1, 0, 1, 0, 0, 0, 1, 0)]}
    R['brier'] = {k: round(sum((p - y) ** 2 for p, y in v) / len(v), 3) for k, v in P.items()}
    print(json.dumps(R, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
