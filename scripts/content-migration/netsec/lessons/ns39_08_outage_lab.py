"""Lab 39/08: zła aktualizacja na 2000 stacji: ile padnie i jak długo potrwa naprawa.

Uruchomienie:  python -I ns39_08_outage_lab.py [--json]
Rachunek bez prawdziwych stacji. Awarię zauważamy po czasie T od pierwszej zepsutej maszyny i wtedy zatrzymujemy wdrożenie.
"""
import json, math, sys

sys.stdout.reconfigure(encoding='utf-8')
STACJE = 2000
# plan: lista (udział stacji, minuta startu grupy); stacja bierze aktualizację w ciągu 30 minut od startu grupy
PLANY = {'wszyscy naraz': [(1.0, 0)], '1%, po godzinie reszta': [(0.01, 0), (0.99, 60)], '1%, 10%, reszta co 2 godziny': [(0.01, 0), (0.10, 120), (0.89, 240)],
         '1%, 10%, 30%, reszta co 4 godziny': [(0.01, 0), (0.10, 240), (0.30, 480), (0.59, 720)]}


def padlo(plan, wykrycie):
    return sum(round(STACJE * u * min(1.0, max(0.0, (wykrycie - start) / 30))) for u, start in plan)


def naprawa(stacji, technikow, minut, brak_klucza=0.0, dluzej=45):
    """godziny pracy: każdy technik naprawia jedną stację; część nie ma klucza BitLocker od ręki"""
    laczny = stacji * minut + stacji * brak_klucza * dluzej
    return round(laczny / 60 / technikow, 1)


def main():
    W = {'stacje': STACJE, 'padlo': {n: [padlo(p, t) for t in (15, 78, 180)] for n, p in PLANY.items()},
         'naprawa_h': {'10 techników, po 15 min': naprawa(STACJE, 10, 15), '10 techników, 20% bez klucza': naprawa(STACJE, 10, 15, 0.2),
                       '40 osób z instrukcją, po 15 min': naprawa(STACJE, 40, 15), '10 techników, pendrive po 5 min': naprawa(STACJE, 10, 5), '20 stacji z pierwszej grupy': naprawa(20, 10, 15)},
         'krytyczne_h': {str(n): naprawa(n, 10, 15) for n in (60, 340)}}
    W['dni_robocze'] = math.ceil(W['naprawa_h']['10 techników, po 15 min'] / 8)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
