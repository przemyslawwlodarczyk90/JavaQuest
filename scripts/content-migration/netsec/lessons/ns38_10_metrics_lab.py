"""Lab 38/10: metryki programu bezpieczeństwa — kiedy średnia kłamie, trend i porównanie inwestycji.

Uruchomienie:  python -I ns38_10_metrics_lab.py [--json]
Dane zmyślonej firmy, stałe ziarno. Straty roczne liczymy symulacją Monte Carlo (20 000 lat na wariant).
"""
import json, math, random, statistics as st, sys

sys.stdout.reconfigure(encoding='utf-8')


def percentyl(x, p):
    x = sorted(x)
    return x[min(len(x) - 1, math.ceil(p * len(x)) - 1)]


def poprawki():
    """dni od wykrycia do naprawy krytycznych luk; otwarte mają wiek do dziś"""
    los = random.Random(3810)
    zamk = [los.randint(1, 6) for _ in range(46)] + [12, 19, 25, 33]
    return zamk, [41, 78, 130]


def poisson(los, lam):
    g, k, p = math.exp(-lam), 0, 1.0
    while True:
        p *= los.random()
        if p <= g:
            return k
        k += 1


def strata(czest, mediana, sigma, lat=20000, ziarno=1):
    """liczba zdarzeń w roku (Poisson) razy koszt zdarzenia (rozkład lognormalny)"""
    los = random.Random(ziarno)
    w = [sum(los.lognormvariate(math.log(mediana), sigma) for _ in range(poisson(los, czest))) for _ in range(lat)]
    return {'srednia_tys': round(sum(w) / lat / 1000), 'p95_tys': round(percentyl(w, 0.95) / 1000), 'ponad_1mln_proc': round(100 * sum(x > 1e6 for x in w) / lat, 1)}


def main():
    W = {}
    zam, otw = poprawki()
    W['luki'] = {'zamkniete': len(zam), 'otwarte': len(otw), 'srednia_zamknietych': round(st.mean(zam), 1), 'mediana': st.median(zam), 'p95': percentyl(zam, 0.95), 'najstarsza_otwarta': max(otw),
                 'w_terminie_zamkniete': round(100 * sum(d <= 7 for d in zam) / len(zam)), 'w_terminie_wszystkie': round(100 * sum(d <= 7 for d in zam) / (len(zam) + len(otw)))}
    # cztery kwartały: liczba alertów spada, ale spada też liczba serwerów wysyłających logi
    kw = [('Q1', 400, 100, 100), ('Q2', 372, 93, 100), ('Q3', 330, 78, 100), ('Q4', 300, 66, 110)]
    W['alerty'] = [[q, a, z, w, round(100 * z / w), round(a / z, 1)] for q, a, z, w in kw]
    warianty = [('bez zmian', 0, 0.60, 250000), ('nowy firewall', 180, 0.54, 250000), ('MFA i odporne logowanie', 90, 0.25, 250000), ('próby odtwarzania kopii', 70, 0.60, 90000), ('MFA i próby kopii', 160, 0.25, 90000)]
    W['inwestycje'] = [[n, k, strata(c, m, 1.0)] for n, k, c, m in warianty]
    baza = W['inwestycje'][0][2]['srednia_tys']
    for x in W['inwestycje']:
        x.append(baza - x[2]['srednia_tys'] - x[1])              # średnia korzyść roczna po odjęciu kosztu
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
