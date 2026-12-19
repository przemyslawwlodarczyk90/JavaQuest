"""Lab 39/03: symulacja rozchodzenia się robaka w zmyślonej sieci i 12 ustawień ochrony, które mogą go ograniczyć.

Uruchomienie:  python -I ns39_03_worm_lab.py [--json]
To wyłącznie obliczenia na grafie. Program niczego nie skanuje, nie łączy się z siecią i nie zawiera kodu ataku.
Dwa modele: „WannaCry” (tylko luka SMBv1) i „NotPetya” (luka SMBv1 albo hasła administratora znalezione na zajętej maszynie).
"""
import json, random, statistics as st, sys

sys.stdout.reconfigure(encoding='utf-8')
PODSIECI, NA = 10, 40                                        # 400 komputerów
# kontrola -> zestaw cech: lata95, lata100, bezsmb1, segment, stacje, lokalne, domena, kopie
KONTROLE = {'brak kontroli': '', 'łatka na 95% maszyn': 'lata95', 'łatka na wszystkich': 'lata100', 'SMBv1 wyłączone': 'bezsmb1', 'brak SMB między podsieciami': 'segment', 'brak SMB do stacji': 'stacje',
            'różne hasła lokalne': 'lokalne', 'admin domeny poza stacjami': 'domena', 'kopie offline': 'kopie', 'obie ochrony haseł': 'lokalne domena', 'łatka na wszystkich i obie ochrony haseł': 'lata100 lokalne domena', 'brak SMB między podsieciami i ochrona haseł': 'segment lokalne domena'}


def siec(los, c):
    """dla każdej maszyny: podatna?, hasło lokalne, czy jest na niej ślad hasła admina domeny, serwer?"""
    laty = 1.0 if 'lata100' in c else 0.95 if 'lata95' in c else 0.60
    dom = 0.0 if 'domena' in c else 0.05
    m = []
    for i in range(PODSIECI * NA):
        m.append({'p': i // NA, 'podatna': los.random() > laty and 'bezsmb1' not in c, 'lokalne': i if 'lokalne' in c else 0, 'domena': los.random() < dom, 'serwer': i % NA < 4})
    return m


def wolno(a, b, c):
    return not ('segment' in c and a['p'] != b['p'] or 'stacje' in c and not b['serwer'])


def przebieg(los, c, hasla):
    m = siec(los, c)
    start = 5                                                # stacja w pierwszej podsieci
    zajete, nowe, ma_domene, ma_lokalne = {start}, {start}, False, set()
    tury = 0
    while nowe and tury < 60:
        tury += 1
        if hasla:
            for i in nowe:
                ma_domene |= m[i]['domena']
                ma_lokalne.add(m[i]['lokalne'])
        kandydaci = set()
        for i in zajete:
            for j in los.sample(range(len(m)), 12):           # każda zajęta maszyna próbuje 12 losowych na turę
                if j in zajete or not wolno(m[i], m[j], c):
                    continue
                if m[j]['podatna'] or hasla and (ma_domene or m[j]['lokalne'] in ma_lokalne):
                    kandydaci.add(j)
        nowe = kandydaci
        zajete |= nowe
        if not nowe and tury < 8:
            nowe = {start}                                    # jeszcze kilka prób na początku
    return len(zajete), tury


def main():
    W = {'komputerow': PODSIECI * NA, 'wyniki': []}
    for k, c in KONTROLE.items():
        w = [k]
        for hasla in (False, True):
            los = random.Random(3903)
            x = [przebieg(los, c.split(), hasla)[0] for _ in range(40)]
            w.append(round(st.mean(x)))
        W['wyniki'].append(w)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
