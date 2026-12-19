"""Lab 36/06: spis systemów AI w firmie, wstępna klasyfikacja według AI Act i wykrycie nieznanych narzędzi w logu proxy.

Uruchomienie:  python -I ns36_06_gov_lab.py [--json]
Firma, systemy i log są zmyślone. Reguły są uproszczeniem rozporządzenia (UE) 2024/1689 po zmianie rozporządzeniem (UE) 2026/1744 (stan: 19 grudnia 2026).
Program pomaga ułożyć pytania do prawnika. Nie wydaje opinii prawnej.
"""
import json, random, sys
from collections import defaultdict
from datetime import date

sys.stdout.reconfigure(encoding='utf-8')
DZIS = date(2026, 12, 19)
ZAKAZ = {'emocje_w_pracy_lub_szkole', 'ocena_spoleczna', 'intymne_bez_zgody'}
ZAL_III = {'ocena_uczniow': 'kształcenie', 'nadzor_egzaminu': 'kształcenie', 'rekrutacja': 'zatrudnienie', 'ocena_pracownika': 'zatrudnienie', 'scoring_kredytowy': 'usługi podstawowe'}
PRZEJRZYSTOSC = {'rozmowa_z_czlowiekiem': 'poinformuj, że to AI', 'generuje_tresci': 'oznacz wynik maszynowo', 'deepfake': 'ujawnij sztuczną treść'}
# art. 50: kto ma obowiązek
ROLA = {'rozmowa_z_czlowiekiem': 'dostawca', 'generuje_tresci': 'dostawca', 'deepfake': 'stosujący'}
DATY = {'zakaz': date(2025, 2, 2), 'zakaz_nowy': date(2026, 12, 2), 'przejrzystosc': date(2026, 8, 2), 'wysokie_III': date(2027, 12, 2), 'wysokie_I': date(2028, 8, 2)}
# nazwa, rola firmy, cechy, właściciel, profiluje ludzi
SYSTEMY = [
    ('Asystent JavaQuest (czat pomocy)', 'dostawca', {'rozmowa_z_czlowiekiem', 'generuje_tresci'}, 'Bartek'),
    ('Ocena projektów zaliczeniowych', 'dostawca', {'ocena_uczniow'}, 'Ewa'),
    ('Wykrywanie ściągania z kamery', 'stosujący', {'nadzor_egzaminu', 'emocje_w_pracy_lub_szkole'}, None),
    ('Sortowanie CV kandydatów', 'stosujący', {'rekrutacja'}, 'Gosia'),
    ('Podpowiedzi kodu w IDE', 'stosujący', set(), 'Bartek'),
    ('Filtr spamu', 'stosujący', set(), 'Celina'),
    ('Lektor wideo z głosem Ewy', 'stosujący', {'deepfake', 'generuje_tresci'}, 'Gosia'),
]


def klasa(cechy, rola):
    """Kolejność ma znaczenie: zakaz, wysokie ryzyko, przejrzystość. Obowiązki przejrzystości dochodzą do wysokiego ryzyka."""
    w = []
    for c in sorted(cechy & ZAKAZ):
        d = DATY['zakaz_nowy' if c == 'intymne_bez_zgody' else 'zakaz']
        w.append(('zakaz', c, d))
    for c in sorted(cechy & set(ZAL_III)):
        w.append(('wysokie ryzyko', ZAL_III[c], DATY['wysokie_III']))
    for c in sorted(cechy & set(PRZEJRZYSTOSC)):
        if ROLA[c] != rola:
            continue
        w.append(('przejrzystość', PRZEJRZYSTOSC[c], DATY['przejrzystosc']))
    return w or [('bez szczególnych obowiązków', 'nadal RODO, umowa i polityka', None)]


def kara(naruszenie, obrot, msp):
    kw, pr = {'zakaz': (35_000_000, 0.07), 'inne': (15_000_000, 0.03)}[naruszenie]
    return round((min if msp else max)(kw, obrot * pr))


def main():
    W = {'systemy': []}
    for n, rola, cechy, wl in SYSTEMY:
        k = klasa(cechy, rola)
        W['systemy'].append({'nazwa': n, 'rola': rola, 'klasa': k[0][0], 'obowiazki': [[a, b, d.isoformat() if d else '-', ('obowiązuje' if d <= DZIS else f'za {(d - DZIS).days} dni') if d else '-'] for a, b, d in k], 'wlasciciel': wl})
    W['bez_wlasciciela'] = [s['nazwa'] for s in W['systemy'] if not s['wlasciciel']]
    W['dni'] = {k: (d - DZIS).days for k, d in DATY.items()}
    W['kary'] = {'zakaz_msp_20mln': kara('zakaz', 20_000_000, True), 'zakaz_duza_2mld': kara('zakaz', 2_000_000_000, False), 'inne_msp_20mln': kara('inne', 20_000_000, True)}
    # shadow AI: domeny AI w logu proxy, których nie ma w spisie
    r = random.Random(3606)
    ai = {'ide-ai.example': 'zatwierdzone', 'czat-free.example': None, 'pdf-streszczenia.example': None, 'tlumacz-ai.example': 'zatwierdzone', 'notatki-spotkan.example': None}
    log = [(f'p{r.randrange(1, 61):02}', r.choices(list(ai), [50, 20, 6, 25, 4])[0], r.choice([2, 3, 5, 8]) * 1000) for _ in range(600)]
    log += [('p17', 'pdf-streszczenia.example', 48_000_000)]
    u = defaultdict(lambda: [set(), 0, 0])
    for o, d, b in log:
        u[d][0].add(o)
        u[d][1] += 1
        u[d][2] += b
    W['shadow'] = [[d, len(x[0]), x[1], x[2]] for d, x in sorted(u.items(), key=lambda x: -x[1][2]) if ai[d] is None]
    W['shadow_osob'] = len({o for o, d, _ in log if ai[d] is None})
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
