"""Lab 39/10: przykład własnego studium — zatrute wydania axios z 31 marca 2026 r.

Uruchomienie:  python -I ns39_10_studium_lab.py [--json]
1. Porównuje godziny z trzech publicznych raportów (UTC): analiza opiekuna projektu, Google GTIG i Datadog.
2. Liczy, które budowania trafiłyby w okno ataku przy czterech sposobach instalacji (1000 budowań na dobę, wymyślone).
3. Sprawdza szkic studium: czy każde twierdzenie ma źródło, stopień pewności i datę.
"""
import json, random, sys

sys.stdout.reconfigure(encoding='utf-8')
ZDARZENIA = {'publikacja 1.14.1': {'opiekun': '00:21', 'GTIG': '00:21', 'Datadog': '00:21'}, 'publikacja 0.30.4': {'opiekun': '01:00', 'Datadog': '01:00'},
             'zgłoszenie do npm, PR #10591': {'opiekun': '01:38', 'Datadog': '01:38'}, 'usunięcie złych wersji axios': {'opiekun': '03:15', 'GTIG': '03:20', 'Datadog': '03:40'}}


def minuty(s):
    return int(s[:2]) * 60 + int(s[3:])


def budowania():
    """chwila budowania w minutach doby; ^1.14.0 bez pliku blokady bierze najnowszą pasującą wersję"""
    los = random.Random(3910)
    t = [los.randrange(1440) for _ in range(1000)]
    okno = [x for x in t if minuty('00:21') <= x < minuty('03:15')]
    return {'zakres wersji bez pliku blokady': len(okno), 'npm ci i plik blokady sprzed ataku': 0, 'minimalny wiek wersji 7 dni': 0, 'zakres wersji, ignore-scripts': len(okno)}


SZKIC = [('1.14.1 opublikowano o 00:21 UTC', ['opiekun', 'GTIG', 'Datadog'], 'potwierdzone'), ('konto opiekuna przejęto po zakażeniu komputera', ['opiekun'], 'prawdopodobne'),
         ('sprawcą była grupa UNC1069', ['GTIG'], 'ocena jednego zespołu'), ('zła wersja działała około 3 godzin', ['opiekun', 'Datadog'], 'potwierdzone'),
         ('ucierpiało 100 milionów osób', [], ''), ('nasz projekt był bezpieczny', [], 'potwierdzone')]


def sprawdz(szkic):
    b = []
    for t, z, p in szkic:
        if not z:
            b.append([t, 'brak źródła'])
        elif p == 'potwierdzone' and len(z) < 2:
            b.append([t, 'jedno źródło to za mało na „potwierdzone”'])
        elif not p:
            b.append([t, 'brak stopnia pewności'])
    return b


def main():
    W = {'zdarzenia': {n: z | {'rozrzut_min': max(map(minuty, z.values())) - min(map(minuty, z.values()))} for n, z in ZDARZENIA.items()},
         'okno_min': [minuty(x) - minuty('00:21') for x in ('03:15', '03:40')], 'budowania': budowania(), 'bledy_szkicu': sprawdz(SZKIC)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
