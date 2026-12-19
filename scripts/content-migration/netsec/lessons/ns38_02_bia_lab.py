"""Lab 38/02: analiza wpływu na biznes (BIA) dla usług JavaQuest — zależności, prawdziwy czas powrotu i próba ciągłości.

Uruchomienie:  python -I ns38_02_bia_lab.py [--json]
Usługi, kwoty i czasy są zmyślone. Program liczy wynik z grafu zależności i symuluje odtwarzanie przez dwie osoby.
"""
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
# usługa: (opis, MTPD h, RTO cel h, RPO cel h, strata zł/h w kolejnych progach [(do_h, zł/h)], zależności, odtwarzanie h, kopia co h)
U = {
    'platnosci': ('Płatności i zakup kursu', 24, 4, 0.25, [(4, 800), (24, 2500), (999, 6000)], ['baza', 'logowanie', 'dns'], 1.0, 0),
    'nauka': ('Lekcje i zadania', 48, 8, 1, [(8, 200), (24, 900), (999, 2000)], ['baza', 'logowanie', 'pliki', 'dns'], 1.5, 0),
    'pomoc': ('Obsługa klienta', 72, 24, 24, [(24, 50), (999, 300)], ['poczta'], 1.0, 24),
    'ksiegowosc': ('Faktury i rozliczenia', 120, 48, 24, [(48, 20), (999, 400)], ['pliki'], 2.0, 24),
    'raporty': ('Raporty wewnętrzne', 336, 168, 168, [(999, 10)], ['baza'], 1.0, 168),
    'baza': ('Baza danych', None, None, None, [], ['klucze'], 3.0, 1),
    'logowanie': ('Logowanie', None, None, None, [], ['baza', 'dns'], 1.0, 0),
    'pliki': ('Pliki kursów i dokumenty', None, None, None, [], ['klucze'], 4.0, 24),
    'poczta': ('Poczta (dostawca)', None, None, None, [], ['dns'], 0.5, 0),
    'dns': ('DNS i domena', None, None, None, [], [], 0.5, 0),
    'klucze': ('Menedżer sekretów', None, None, None, [], [], 1.5, 24),
}
BIZNES = [u for u, x in U.items() if x[1]]


def wszystkie(u):
    w = set()
    def idz(a):
        for b in U[a][5]:
            if b not in w:
                w.add(b)
                idz(b)
    idz(u)
    return w


def strata(u, h):
    s, od = 0.0, 0
    for do, zl in U[u][4]:
        if h <= od:
            break
        s += (min(h, do) - od) * zl
        od = do
    return round(s)


def odtwarzaj(kolejnosc, osob=2, opoznienie=1.0, zmiany=None):
    """Praca dwóch osób; usługa startuje, gdy gotowe są zależności. Zwraca godzinę powrotu każdej usługi."""
    got, wolny, zostalo = {}, [opoznienie] * osob, list(kolejnosc)
    while zostalo:
        for u in zostalo:
            if all(z in got for z in U[u][5]):
                i = min(range(osob), key=lambda k: wolny[k])
                start = max([wolny[i]] + [got[z] for z in U[u][5]])
                czas = (zmiany or {}).get(u, U[u][6])
                got[u] = wolny[i] = start + czas
                zostalo.remove(u)
                break
        else:
            raise ValueError('pętla zależności: ' + ', '.join(zostalo))
    return got


def main():
    W = {'uslugi': [[U[u][0], U[u][1], U[u][2], U[u][3], strata(u, 24), strata(u, 72)] for u in BIZNES]}
    W['ukryte'] = {u: len([b for b in BIZNES if u in wszystkie(b)]) for u in U if u not in BIZNES}
    # wymaganie dziedziczone: najostrzejsze RTO i RPO usług, które z niej korzystają
    W['dziedziczone'] = {u: [min(U[b][2] for b in BIZNES if u in wszystkie(b)), min(U[b][3] for b in BIZNES if u in wszystkie(b))] for u in U if u not in BIZNES}
    W['rpo_luki'] = [[U[u][0], U[u][7], W['dziedziczone'][u][1]] for u in W['dziedziczone'] if U[u][7] > W['dziedziczone'][u][1]]
    zle = ['raporty', 'ksiegowosc', 'pomoc', 'nauka', 'platnosci', 'pliki', 'poczta', 'logowanie', 'baza', 'dns', 'klucze']
    dobre = ['klucze', 'dns', 'baza', 'logowanie', 'platnosci', 'pliki', 'nauka', 'poczta', 'pomoc', 'ksiegowosc', 'raporty']
    W['plany'] = {}
    for n, k, kl in (('kto głośniej prosi', zle, None), ('według BIA', dobre, None), ('BIA, klucze tylko w biurze', dobre, {'klucze': 12.0}), ('BIA, replika bazy i klucze pod ręką', dobre, {'klucze': 0.5, 'baza': 0.5})):
        g = odtwarzaj(k, zmiany=kl)
        W['plany'][n] = {'godziny': {U[b][0]: g[b] for b in BIZNES}, 'spoznione': [U[b][0] for b in BIZNES if g[b] > U[b][2]], 'strata': sum(strata(b, g[b]) for b in BIZNES)}
    d, u = ['platnosci'], 'platnosci'                    # ścieżka krytyczna płatności w planie według BIA
    g = odtwarzaj(dobre)
    while U[u][5]:
        u = max(U[u][5], key=lambda x: g[x])
        d.append(u)
    W['sciezka'] = [[U[x][0], U[x][6], g[x]] for x in reversed(d)]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
