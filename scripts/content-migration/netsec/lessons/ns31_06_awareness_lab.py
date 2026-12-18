"""Lab 31/06: rok programu świadomości w firmie 150 osób — które mierniki mówią prawdę?

Uruchomienie:  python -I ns31_06_awareness_lab.py [--json]
Dane są syntetyczne (ziarno 3106). Znamy prawdziwe skłonności osób, więc widać, kiedy miernik myli.
"""
import json, math, random, statistics, sys

sys.stdout.reconfigure(encoding='utf-8')
ROLE = [('programiści', 70), ('finanse', 15), ('sprzedaż', 25), ('administracja', 20), ('wsparcie', 20)]
# kwartał: (nazwa, trudność 0–1, opis)
KW = [('I', .75, 'trudna: zmiana premii'), ('II', .35, 'średnia: paczka'), ('III', .10, 'łatwa: wygrana'), ('IV', .75, 'trudna: nowy grafik')]


def wilson(k, n, z=1.96):
    p = k / n
    m = 1 + z * z / n
    s = (p + z * z / (2 * n)) / m
    o = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / m
    return round(100 * max(0, s - o), 1), round(100 * min(1, s + o), 1)


def main():
    R = random.Random(3106)
    os_ = []
    for rola, n in ROLE:
        for _ in range(n):
            os_.append({'rola': rola, 'sklonnosc': R.betavariate(2.2, 5), 'zglasza': R.betavariate(2, 5)})
    W = {'osob': len(os_), 'kwartaly': []}
    wyn = []
    for i, (kw, tr, opis) in enumerate(KW):
        # program wzmacnia zgłaszanie (przycisk, odpowiedzi); wpływ na klikanie jest mały
        zgl_mn, klik_mn = 1 + .45 * i, 1 - .03 * i
        kl, zg, czas, oba = [], [], [], 0
        for j, o in enumerate(os_):
            k = R.random() < min(.95, o['sklonnosc'] * 1.1 * tr * klik_mn)
            z = R.random() < min(.95, o['zglasza'] * (1.1 - .5 * tr) * zgl_mn)
            if k:
                kl.append(j)
            if z:
                zg.append(j)
                czas.append(R.expovariate(1 / (70 / (1 + .5 * i))))
            oba += k and z
        wyn.append((set(kl), set(zg)))
        n = len(os_)
        W['kwartaly'].append({'kw': kw, 'opis': opis, 'trudnosc': tr, 'klik': len(kl), 'klik_proc': round(100 * len(kl) / n, 1), 'klik_przedzial': wilson(len(kl), n), 'zgl': len(zg), 'zgl_proc': round(100 * len(zg) / n, 1),
                              'stosunek': round(len(zg) / len(kl), 2), 'pierwsze_min': round(min(czas), 1), 'mediana_min': round(statistics.median(czas)), 'klik_i_zgl': oba})
    # małe zespoły w kwartale I
    W['zespoly'] = []
    od = 0
    for rola, n in ROLE:
        k = sum(j in wyn[0][0] for j in range(od, od + n))
        W['zespoly'].append([rola, n, k, round(100 * k / n, 1), *wilson(k, n)])
        od += n
    # „powtarzający”: kto kliknął w I, ile razy kliknie w IV bez żadnej zmiany w programie
    I, IV = wyn[0][0], wyn[3][0]
    W['klik_I'] = len(I)
    W['klik_I_i_IV'] = len(I & IV)
    W['klik_IV_z_reszty'] = len(IV - I)
    W['reszta'] = len(os_) - len(I)
    # ten sam test drugi raz bez szkolenia: powrót do średniej
    Rb = random.Random(99)
    pon = sum(Rb.random() < min(.95, os_[j]['sklonnosc'] * 1.1 * .75) for j in I)
    W['ponowny_bez_szkolenia'] = [pon, round(100 * pon / len(I), 1)]
    W['nigdy'] = sum(not any(j in w[0] for w in wyn) for j in range(len(os_)))
    W['cztery_razy'] = sum(all(j in w[0] for w in wyn) for j in range(len(os_)))
    # szansa, że choć jedna z n osób kliknie przy 5% i 1%
    W['choc_jedna'] = [[p, round(100 * (1 - (1 - p / 100) ** 150), 1)] for p in (10, 5, 2, 1)]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
