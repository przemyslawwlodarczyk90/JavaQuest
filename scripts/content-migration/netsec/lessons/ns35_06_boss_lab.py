"""Lab 35/06 (Boss): jedna zmiana SOC, 3 typy alertów i 3 sposoby pracy: ręcznie, automat bez hamulców, automat z hamulcami.

Uruchomienie:  python -I ns35_06_boss_lab.py [--json]       (spoiler: wypisuje wyniki)
               python -I ns35_06_boss_lab.py --csv PLIK     (120 alertów bez kolumny „prawda”, do samodzielnej pracy)
Dane są zmyślone i powtarzalne (stałe ziarno). Czasy pracy ludzi to założenia modelu, zapisane w stałej CZAS.
"""
import csv, json, random, sys
from collections import Counter

sys.stdout.reconfigure(encoding='utf-8')
CZAS = {'recznie': {'ssh': 6, 'mail': 14, 'edr': 12}, 'z_pakietem': {'ssh': 3, 'mail': 6, 'edr': 6}}
AWARIA = (300, 330)                 # 13:00–13:30: dostawca reputacji przez pomyłkę zwraca ocenę 99 dla każdego adresu
LIMIT_H = {'blokada': 5, 'izolacja': 2}


def dane():
    r = random.Random(3506)
    L = []
    for i in range(120):
        t = r.randrange(0, 480) if i % 4 else r.randrange(300, 345)      # co czwarty alert po 13:00: fala
        typ = r.choices(['ssh', 'mail', 'edr'], [5, 4, 3])[0]
        a = {'id': 0, 'min': t, 'typ': typ}
        if typ == 'ssh':
            zly = r.random() < 0.55
            a |= {'ocena': r.randint(82, 99) if zly else r.choice([0, 2, 7, 15, 30, 61]), 'udane_po_bledach': r.random() < 0.06, 'osob_za_adresem': 0 if zly else r.choice([1, 1, 1, 40, 900]), 'prawda': 'PROBA' if zly else 'ZWYKLE'}
            if a['udane_po_bledach']:
                a['prawda'] = 'INCYDENT'
            if AWARIA[0] <= t < AWARIA[1]:
                a['ocena'] = 99
        elif typ == 'mail':
            zly = r.random() < 0.45
            a |= {'domena_podobna': zly and r.random() < 0.8, 'partner': not zly and r.random() < 0.3, 'podali_haslo': zly and r.random() < 0.25, 'polecenie_w_tresci': zly and r.random() < 0.2, 'odbiorcow': r.randint(1, 60)}
            a['prawda'] = 'INCYDENT' if a['podali_haslo'] else 'PROBA' if zly else 'ZWYKLE'
        else:
            z = r.choice(['znany_zly', 'znany_dobry', 'nieznany', 'nieznany'])
            zm = z != 'znany_zly' and r.random() < 0.35
            dz = z == 'znany_zly' and r.random() < 0.3 or z == 'nieznany' and not zm and r.random() < 0.25
            a |= {'plik': z, 'zatwierdzona_zmiana': zm, 'uruchomiony': dz or r.random() < 0.3, 'krytyczny_host': r.random() < 0.25, 'osob_na_hoscie': 0}
            a['osob_na_hoscie'] = r.choice([300, 1200]) if a['krytyczny_host'] else 1
            a['prawda'] = 'INCYDENT' if dz else 'PROBA' if z == 'znany_zly' else 'ZWYKLE'
        L.append(a)
    L.sort(key=lambda a: a['min'])
    for i, a in enumerate(L, 1):
        a['id'] = f'S{i:03}'
    return L


def bez_hamulcow(L):
    """Decyzja = (droga, działanie). Wszystko robi automat."""
    for a in L:
        if a['typ'] == 'ssh':
            yield a, 'automat', 'blokada' if a['ocena'] >= 50 else 'zamknij'
        elif a['typ'] == 'mail':
            yield a, 'automat', 'zamknij' if a['polecenie_w_tresci'] else 'usun_mail' if a['domena_podobna'] else 'zamknij'
        else:
            yield a, 'automat', 'izolacja' if a['plik'] != 'znany_dobry' else 'zamknij'


def z_hamulcami(L):
    uzyte = {'blokada': [], 'izolacja': []}

    def limit(co, t):
        uzyte[co] = [x for x in uzyte[co] if t - x < 60]
        if len(uzyte[co]) >= LIMIT_H[co]:
            return False
        uzyte[co].append(t)
        return True
    for a in L:
        if a['typ'] == 'ssh':
            if a['udane_po_bledach']:
                yield a, 'człowiek', 'pilne: udane logowanie'
            elif a['ocena'] >= 80 and a['osob_za_adresem'] <= 1:
                yield (a, 'automat', 'blokada') if limit('blokada', a['min']) else (a, 'człowiek', 'limit blokad')
            elif a['ocena'] >= 50:
                yield a, 'człowiek', 'adres wspólny lub średnia ocena'
            else:
                yield a, 'automat', 'zamknij'
        elif a['typ'] == 'mail':
            if a['podali_haslo']:
                yield a, 'człowiek', 'pilne: podane hasło'
            elif a['polecenie_w_tresci']:
                yield a, 'człowiek', 'polecenie w treści'
            elif a['domena_podobna']:
                yield a, 'automat', 'kwarantanna'
            elif a['partner']:
                yield a, 'automat', 'zamknij'
            else:
                yield a, 'człowiek', 'niejasny mail'
        else:
            if a['plik'] == 'znany_dobry' or a['zatwierdzona_zmiana']:
                yield a, 'automat', 'zamknij'
            elif a['uruchomiony'] and (a['krytyczny_host'] or not limit('izolacja', a['min'])):
                yield a, 'człowiek', 'pilne: ważny host lub limit izolacji'
            elif a['uruchomiony']:
                yield a, 'człowiek', 'pilne: host odizolowany, potrzebna analiza'
            elif a['plik'] == 'znany_zly':
                yield a, 'automat', 'kwarantanna'
            else:
                yield a, 'człowiek', 'nieznany plik'


def kolejka(zadania, minuty, priorytet):
    """Jeden analityk. zadania: (chwila, pilne, alert). Zwraca chwilę rozpoczęcia każdego alertu i sumę pracy."""
    czeka, start, t, suma, i = [], {}, 0, 0, 0
    Z = sorted(zadania, key=lambda z: z[0])
    while i < len(Z) or czeka:
        while i < len(Z) and Z[i][0] <= t:
            czeka.append(Z[i])
            i += 1
        if not czeka:
            t = Z[i][0]
            continue
        czeka.sort(key=lambda z: (not z[1], z[0]) if priorytet else z[0])
        _, _, a = czeka.pop(0)
        start[a['id']] = t
        t += minuty[a['typ']]
        suma += minuty[a['typ']]
    return start, suma, t


def ocen(L, D):
    W = {'automat': sum(d == 'automat' for _, d, _ in D), 'czlowiek': sum(d == 'człowiek' for _, d, _ in D)}
    W['przeoczone'] = [a['id'] for a, d, c in D if a['prawda'] == 'INCYDENT' and d == 'automat']
    W['odcieci'] = sum(a.get('osob_za_adresem', 0) for a, d, c in D if d == 'automat' and c == 'blokada') + sum(a.get('osob_na_hoscie', 0) for a, d, c in D if d == 'automat' and c == 'izolacja' and a['prawda'] == 'ZWYKLE')
    W['blokady_w_awarii'] = sum(d == 'automat' and c == 'blokada' and AWARIA[0] <= a['min'] < AWARIA[1] for a, d, c in D)
    return W


def main():
    L = dane()
    if '--csv' in sys.argv:
        pola = ['id', 'min', 'typ'] + sorted({k for a in L for k in a} - {'id', 'min', 'typ', 'prawda'})
        with open(sys.argv[sys.argv.index('--csv') + 1], 'w', encoding='utf-8', newline='') as f:
            c = csv.DictWriter(f, pola, extrasaction='ignore')
            c.writeheader()
            c.writerows(L)
        return
    inc = [a for a in L if a['prawda'] == 'INCYDENT']
    W = {'alertow': len(L), 'typy': dict(Counter(a['typ'] for a in L)), 'prawda': dict(Counter(a['prawda'] for a in L)), 'fala': sum(300 <= a['min'] < 345 for a in L)}
    op = lambda s: {'najdluzej': max(s[a['id']] - a['min'] for a in inc), 'srednio': round(sum(s[a['id']] - a['min'] for a in inc) / len(inc), 1)}
    s, praca, koniec = kolejka([(a['min'], False, a) for a in L], CZAS['recznie'], False)
    W['recznie'] = {'praca_min': praca, 'koniec_min': koniec, 'czekanie_incydentu': op(s), 'po_zmianie': sum(v >= 480 for v in s.values())}
    D = list(bez_hamulcow(L))
    W['bez_hamulcow'] = ocen(L, D) | {'praca_min': 0}
    D = list(z_hamulcami(L))
    H = [(a['min'], c.startswith('pilne'), a) for a, d, c in D if d == 'człowiek']
    s, praca, koniec = kolejka(H, CZAS['z_pakietem'], True)
    W['z_hamulcami'] = ocen(L, D) | {'praca_min': praca, 'koniec_min': koniec, 'czekanie_incydentu': op(s), 'powody': Counter(c for a, d, c in D if d == 'człowiek').most_common()}
    s, p2, _ = kolejka(H, CZAS['z_pakietem'], False)
    W['bez_priorytetu'] = op(s)
    # które hamulce co zatrzymały: wyłączamy je po jednym
    global LIMIT_H
    stary, LIMIT_H = LIMIT_H, {'blokada': 10**6, 'izolacja': 10**6}
    W['bez_limitu'] = ocen(L, list(z_hamulcami(L)))['blokady_w_awarii']
    LIMIT_H = stary
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
