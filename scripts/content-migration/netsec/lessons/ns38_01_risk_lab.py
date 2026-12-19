"""Lab 38/01: rejestr 10 ryzyk JavaQuest — ocena kolorami, ALE i 50 000 symulowanych lat.

Uruchomienie:  python -I ns38_01_risk_lab.py [--json]
Kwoty i częstości są zmyślone na potrzeby lekcji. Symulacja ma stałe ziarno, więc wynik da się powtórzyć.
Częstość to średnia liczba zdarzeń w roku (rozkład Poissona), strata to przedział od małej do dużej (rozkład log-normalny, 90% wartości w przedziale).
"""
import json, math, random, sys

sys.stdout.reconfigure(encoding='utf-8')
# id, nazwa, AV wartość [zł], EF, ARO, strata 5–95% [zł], prawdopodobieństwo 1-5, skutek 1-5, właściciel
R = [
    ('R1', 'Ransomware na serwerze plików i bazy', 900_000, 0.6, 0.10, (120_000, 1_800_000), 2, 5, 'Celina'),
    ('R2', 'Przejęcie konta administratora', 600_000, 0.4, 0.20, (40_000, 800_000), 3, 4, 'Darek'),
    ('R3', 'Wyciek danych klientów z API', 800_000, 0.5, 0.15, (60_000, 1_500_000), 2, 5, 'Bartek'),
    ('R4', 'Awaria hostingu ponad 8 godzin', 120_000, 0.25, 1.5, (8_000, 90_000), 4, 2, 'Celina'),
    ('R5', 'Oszustwo z fałszywym kontem dostawcy', 80_000, 0.75, 0.30, (15_000, 150_000), 3, 3, 'Gosia'),
    ('R6', 'Podatna biblioteka Java w produkcji', 400_000, 0.3, 0.40, (10_000, 500_000), 3, 4, 'Bartek'),
    ('R7', 'Utrata laptopa bez szyfrowania', 60_000, 0.5, 0.50, (5_000, 80_000), 3, 2, 'Darek'),
    ('R8', 'Odejście jedynego administratora', 150_000, 0.4, 0.25, (20_000, 120_000), 3, 3, 'Ewa'),
    ('R9', 'Atak DDoS w czasie promocji', 100_000, 0.3, 0.60, (5_000, 80_000), 3, 3, 'Celina'),
    ('R10', 'Błąd kopii wykryty dopiero przy odtwarzaniu', 700_000, 0.5, 0.05, (80_000, 1_200_000), 1, 5, 'Celina'),
]
# kontrola: koszt roczny, {ryzyko: (mnożnik ARO, mnożnik straty)}
KONTROLE = {
    'kopia odporna na usunięcie i testy odtworzenia': (14_000, {'R1': (1, 0.25), 'R10': (0.2, 0.5)}),
    'passkeys dla administratorów': (6_000, {'R2': (0.15, 1), 'R1': (0.7, 1)}),
    'drugi hosting czynny cały czas': (95_000, {'R4': (0.1, 1), 'R9': (0.6, 1)}),
    'szyfrowanie laptopów': (2_000, {'R7': (1, 0.1)}),
}


def poisson(r, lam):
    g, k, p = math.exp(-lam), 0, 1.0
    while True:
        p *= r.random()
        if p <= g:
            return k
        k += 1


def symuluj(ryzyka, lat=50_000, mn=None):
    r = random.Random(3801)
    par = []
    for x in ryzyka:
        a, s = (mn or {}).get(x[0], (1, 1))
        lo, hi = (math.log(v * s) for v in x[5])
        par.append((x[4] * a, (lo + hi) / 2, (hi - lo) / (2 * 1.6449)))
    L = []
    for _ in range(lat):
        s = 0.0
        for lam, mi, si in par:
            for _ in range(poisson(r, lam)):
                s += r.lognormvariate(mi, si)
        L.append(s)
    L.sort()
    q = lambda p: round(L[int(p * lat)] / 1000) * 1000
    return {'srednia': round(sum(L) / lat / 1000) * 1000, 'mediana': q(0.5), 'p90': q(0.9), 'p95': q(0.95), 'p99': q(0.99), 'powyzej_500': round(100 * sum(x > 500_000 for x in L) / lat, 1), 'bez_straty': round(100 * sum(x == 0 for x in L) / lat, 1)}


def main():
    W = {'ryzyka': []}
    for i, n, av, ef, aro, prz, p, s, w in R:
        sle = av * ef
        W['ryzyka'].append({'id': i, 'nazwa': n, 'sle': round(sle), 'aro': aro, 'ale': round(sle * aro), 'punkty': p * s, 'wlasciciel': w})
    W['wg_ale'] = [x['id'] for x in sorted(W['ryzyka'], key=lambda x: -x['ale'])]
    W['wg_punktow'] = [x['id'] for x in sorted(W['ryzyka'], key=lambda x: (-x['punkty'], x['id']))]
    W['ale_razem'] = sum(x['ale'] for x in W['ryzyka'])
    W['sym'] = symuluj(R)
    W['kontrole'] = []
    for n, (koszt, mn) in KONTROLE.items():
        po = sum(round(x['ale'] * mn.get(x['id'], (1, 1))[0] * mn.get(x['id'], (1, 1))[1]) for x in W['ryzyka'])
        s = symuluj(R, 20_000, mn)
        W['kontrole'].append({'nazwa': n, 'koszt': koszt, 'ale_mniej': W['ale_razem'] - po, 'netto': W['ale_razem'] - po - koszt, 'p95_po': s['p95'], 'powyzej_500': s['powyzej_500']})
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
