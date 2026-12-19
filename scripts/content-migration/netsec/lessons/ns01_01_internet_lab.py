"""Lab 01/01: ile osób zmieści łącze przy komutacji łączy i pakietów oraz którędy idzie ruch między sieciami (AS).

Uruchomienie:  python -I ns01_01_internet_lab.py [--json]
Numery AS pochodzą z zakresu do dokumentacji (64496–64511). Ceny i ruch są wymyślone.
"""
import json, math, sys

sys.stdout.reconfigure(encoding='utf-8')
#  klient -> dostawcy (płatny tranzyt); peering = wymiana własnego ruchu bez opłaty za dane
DOSTAWCY = {'Dom (AS64496)': ['Operator A (AS64500)'], 'Sklep (AS64497)': ['Operator B (AS64501)'], 'Operator A (AS64500)': ['Tranzyt X (AS64510)'], 'Operator B (AS64501)': ['Tranzyt Y (AS64511)']}
SZCZYT = ('Tranzyt X (AS64510)', 'Tranzyt Y (AS64511)')


def sasiedzi(peering):
    """typ kroku: góra = do dostawcy, bok = peering, dół = do klienta"""
    s = {}
    for k, ds in DOSTAWCY.items():
        for d in ds:
            s.setdefault(k, []).append((d, 'góra'))
            s.setdefault(d, []).append((k, 'dół'))
    for a, b in [SZCZYT] + ([('Operator A (AS64500)', 'Operator B (AS64501)')] if peering else []):
        s[a].append((b, 'bok'))
        s[b].append((a, 'bok'))
    return s


def drogi(s, a, cel, mozna_gora=True, byly=()):
    """po kroku w bok albo w dół wolno iść już tylko w dół (nikt nie wozi cudzego ruchu za darmo)"""
    if a == cel:
        return [[a]]
    w = []
    for b, typ in s.get(a, []):
        if b in byly or (typ != 'dół' and not mozna_gora):
            continue
        w += [[a] + d for d in drogi(s, b, cel, mozna_gora and typ == 'góra', byly + (a,))]
    return w


def osob(n, p, kanalow):
    """szansa, że więcej niż „kanalow” z n osób nadaje w tej samej chwili"""
    return sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(kanalow + 1, n + 1))


def main():
    W = {'komutacja_laczy': 10, 'pakiety': {str(n): round(100 * osob(n, 0.1, 10), 3) for n in (10, 20, 35, 60)}, 'drogi': {}}
    for naz, p in (('bez peeringu', False), ('z peeringiem A–B', True)):
        W['drogi'][naz] = min(drogi(sasiedzi(p), 'Dom (AS64496)', 'Sklep (AS64497)'), key=len)
    W['rfc_bloki'] = {'10.0.0.0/8': 2 ** 24, '172.16.0.0/12': 2 ** 20, '192.168.0.0/16': 2 ** 16}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
