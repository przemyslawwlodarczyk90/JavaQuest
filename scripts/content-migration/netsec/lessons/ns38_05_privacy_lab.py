"""Lab 38/05: czy dane bez nazwisk są anonimowe? Wyjątkowe osoby, k-anonimowość, skrót PESEL i różnica dwóch statystyk.

Uruchomienie:  python -I ns38_05_privacy_lab.py [--json]
1200 zmyślonych kursantów (stałe ziarno). Numery PESEL w labie mają datę urodzenia w 2044 r., więc nie należą do żyjących osób.
"""
import hashlib, hmac, json, random, sys, time
from collections import Counter

sys.stdout.reconfigure(encoding='utf-8')


def ludzie():
    r = random.Random(3805)
    kody = [f'{a:02}-{b:03}' for a in (80, 81, 30, 31, 50, 1, 60) for b in range(100, 112)]
    return [{'kod': r.choice(kody), 'rok': int(min(2008, max(1955, r.gauss(1993, 9)))), 'plec': r.choice('KM'), 'trudnosci': r.random() < 0.08, 'wynik': r.randint(20, 100)} for _ in range(1200)]


def grupy(L, f):
    c = Counter(f(x) for x in L)
    n = [c[f(x)] for x in L]
    return {'jedyni': sum(v == 1 for v in n), 'ponizej_5': sum(v < 5 for v in n), 'najmniejsza': min(n)}


def pesel(rok2, mies, dzien, seria):
    s = f'{rok2:02}{mies:02}{dzien:02}{seria:04}'
    k = (10 - sum(int(c) * w for c, w in zip(s, (1, 3, 7, 9, 1, 3, 7, 9, 1, 3))) % 10) % 10
    return s + str(k)


def main():
    L = ludzie()
    W = {'osob': len(L)}
    W['dokladne'] = grupy(L, lambda x: (x['kod'], x['rok'], x['plec']))
    W['ogolne'] = grupy(L, lambda x: (x['kod'][:2], x['rok'] // 10, x['plec']))
    W['bardzo_ogolne'] = grupy(L, lambda x: (x['kod'][0], x['rok'] // 20))
    # usunięcie małych grup zamiast dalszego uogólniania
    k = Counter((x['kod'][:2], x['rok'] // 10, x['plec']) for x in L)
    zost = [x for x in L if k[(x['kod'][:2], x['rok'] // 10, x['plec'])] >= 5]
    W['po_usunieciu'] = [len(zost), len(L) - len(zost)]
    # skrót PESEL: znamy dzień urodzenia, sprawdzamy 10 000 numerów serii
    tajny = pesel(44, 32, 15, 7342)
    skrot = hashlib.sha256(tajny.encode()).hexdigest()
    t = time.perf_counter()
    prob = 0
    for s in range(10_000):
        prob += 1
        if hashlib.sha256(pesel(44, 32, 15, s).encode()).hexdigest() == skrot:
            break
    W['pesel'] = {'prob': prob, 'ms': round((time.perf_counter() - t) * 1000), 'znaleziony': pesel(44, 32, 15, s) == tajny}
    n, t = 0, time.perf_counter()
    while time.perf_counter() - t < 1:
        for s in range(2000):
            hashlib.sha256(pesel(44, 32, 15, s).encode()).digest()
        n += 2000
    W['pesel']['na_sekunde_tys'] = round(n / 1000)
    W['pesel']['dni_100_lat_min'] = round(36525 * 10_000 / n / 60)
    W['hmac'] = any(hmac.new(b'tajny-klucz', pesel(44, 32, 15, s).encode(), 'sha256').hexdigest() == skrot for s in range(10_000))
    # różnica dwóch „anonimowych” średnich
    G = [x for x in L if x['kod'][:2] == '80' and x['rok'] // 10 == 199][:24]
    sr = lambda g: round(sum(x['wynik'] for x in g) / len(g), 2)
    przed, po = sr(G), sr(G[:-1])
    W['roznica'] = {'n': len(G), 'przed': przed, 'po': po, 'odtworzony': round(przed * len(G) - po * (len(G) - 1)), 'prawdziwy': G[-1]['wynik']}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
