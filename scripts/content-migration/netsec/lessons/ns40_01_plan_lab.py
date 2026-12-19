"""Lab 40/01: ile materiału toru pokrywa egzamin i jak rozłożyć naukę według wag oraz samooceny.

Uruchomienie (z katalogu projektu):  python -I ns40_01_plan_lab.py [--json]
Liczby lekcji, zadań i pytań pochodzą z prawdziwych plików kursu. Samoocena i tempo to przykład.
"""
import datetime as dt, json, pathlib, sys

sys.stdout.reconfigure(encoding='utf-8')
TRESC = pathlib.Path(__file__).resolve().parents[4] / 'src/main/resources/content'
EGZ = {'Network+ N10-009': [('Koncepcje sieci', 23, [1, 2, 3, 4, 5, 6, 7, 8]), ('Implementacja sieci', 20, [2, 3, 13]), ('Operacje sieci', 19, [9, 14]), ('Bezpieczeństwo sieci', 14, [13, 20, 21]), ('Rozwiązywanie problemów', 24, [9, 14])],
       'CCNA 200-301 v2.0': [('Infrastruktura i łączność', 25, [1, 2, 3, 13]), ('Przełączanie', 25, [2, 13]), ('Routing IP', 20, [3]), ('Usługi i bezpieczeństwo', 20, [5, 8, 20, 21]), ('AI, operacje i zarządzanie', 10, [14])],
       'Security+ SY0-801': [('Koncepcje', 16, [15, 16, 17]), ('Zagrożenia i podatności', 24, [15, 20, 23, 31, 36]), ('Architektura', 19, [21, 24, 25]), ('Operacje', 27, [22, 26, 27, 28, 29, 30, 33, 34, 35]), ('Zarządzanie programem', 14, [38])],
       'CySA+ CS0-004': [('Operacje bezpieczeństwa', 34, [18, 19, 26, 27, 28, 29, 30, 35]), ('Podatności', 26, [22, 24]), ('Reagowanie', 24, [32, 33, 34]), ('Raportowanie', 16, [26, 33, 38])],
       'SecAI+ CY0-001': [('Pojęcia AI', 17, [36]), ('Ochrona systemów AI', 40, [36]), ('AI w bezpieczeństwie', 24, [35]), ('Ład i ryzyko AI', 19, [36, 38])]}
CENY = {'Network+ N10-009': 399, 'Security+ SY0-801': 439, 'CySA+ CS0-004': 439, 'SecAI+ CY0-001': 298}  # USD, ceny katalogowe z grudnia 2026
SAMOOCENA = {'Koncepcje': 4, 'Zagrożenia i podatności': 3, 'Architektura': 4, 'Operacje': 2, 'Zarządzanie programem': 1}


def rozdzial(n):
    k = next(TRESC.glob(f'_ns_{n:02d}_*'))
    return [json.loads(p.read_text(encoding='utf-8')) for p in sorted(k.glob('*.json'))]


def plan(egz, ocena, godzin_tyg, start, godzin_razem):
    """godziny dla domeny ~ waga * (6 - samoocena); tygodnie po kolei od największej luki"""
    w = [(n, p, p * (6 - ocena[n])) for n, p, _ in EGZ[egz]]
    suma, t, wynik = sum(x[2] for x in w), start, []
    for n, p, pkt in sorted(w, key=lambda x: -x[2]):
        h = round(godzin_razem * pkt / suma)
        tyg = max(1, -(-h // godzin_tyg))
        wynik.append({'domena': n, 'waga': p, 'ocena': ocena[n], 'godziny': h, 'tygodnie': tyg, 'od': t.isoformat(), 'do': (t + dt.timedelta(days=7 * tyg - 1)).isoformat()})
        t += dt.timedelta(days=7 * tyg)
    return wynik, t.isoformat()


def main():
    cache = {}
    W = {'pokrycie': {}, 'ceny': CENY, 'suma_trzech': sum(CENY[x] for x in ('Network+ N10-009', 'Security+ SY0-801', 'CySA+ CS0-004'))}
    for e, d in EGZ.items():
        r = sorted({x for _, _, k in d for x in k})
        for n in r:
            cache.setdefault(n, rozdzial(n))
        W['pokrycie'][e] = {'rozdzialy': len(r), 'lekcje': sum(len(cache[n]) for n in r), 'zadania': sum(len(x['exercises']) for n in r for x in cache[n]), 'pytania': sum(len(x['quiz']) for n in r for x in cache[n])}
    W['plan'], W['powtorka_od'] = plan('Security+ SY0-801', SAMOOCENA, 6, dt.date(2027, 1, 4), 72)
    W['plan_rowny'] = [round(72 * x['waga'] / 100) for x in W['plan']]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
