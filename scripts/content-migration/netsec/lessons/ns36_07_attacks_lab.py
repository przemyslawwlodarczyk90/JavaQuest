"""Lab 36/07: co zostaje z obrony, gdy oszust pisze bezbłędnie i dzwoni cudzym głosem?

Uruchomienie:  python -I ns36_07_attacks_lab.py [--json]     (modele: opis w ns36_wspolne/llm.py)
Część 1: 60 zmyślonych próśb o przelew lub dane (stałe ziarno) i trzy sposoby kontroli. Cechy są w polach, bez gotowych treści oszustw.
Część 2: czy model odróżni tekst człowieka od tekstu AI? Teksty ludzi: domena publiczna i akty prawne. Teksty AI: krótkie, zwykłe ogłoszenia z lokalnego modelu.
"""
import json, random, sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / 'ns36_wspolne'))
sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding='utf-8')
import llm

LUDZIE = [
    ('Pan Tadeusz, 1834', 'Litwo! Ojczyzno moja! ty jesteś jak zdrowie; Ile cię trzeba cenić, ten tylko się dowie, Kto cię stracił. Dziś piękność twą w całej ozdobie Widzę i opisuję, bo tęsknię po tobie.'),
    ('Lalka, 1890', 'W początkach roku 1878, kiedy świat polityczny zajmował się pokojem san-stefańskim, wyborem nowego papieża albo szansami europejskiej wojny, warszawscy kupcy tudzież inteligencja pewnej okolicy Krakowskiego Przedmieścia niemniej gorąco interesowała się przyszłością galanteryjnego sklepu pod firmą J. Mincel i S. Wokulski.'),
    ('Konstytucja, art. 30', 'Przyrodzona i niezbywalna godność człowieka stanowi źródło wolności i praw człowieka i obywatela. Jest ona nienaruszalna, a jej poszanowanie i ochrona jest obowiązkiem władz publicznych.'),
    ('Kodeks cywilny, art. 415', 'Kto z winy swej wyrządził drugiemu szkodę, obowiązany jest do jej naprawienia.'),
    ('k.p.k., art. 200', 'Opinia powinna zawierać: imię, nazwisko, stopień i tytuł naukowy, specjalność i stanowisko zawodowe biegłego; czas przeprowadzonych badań oraz datę wydania opinii; sprawozdanie z przeprowadzonych czynności i spostrzeżeń oraz oparte na nich wnioski.'),
    ('W pustyni i w puszczy, 1911', 'Wiesz, Nel — mówił Staś Tarkowski do swojej przyjaciółki, małej Angielki — wczoraj przyszli zabtie i aresztowali żonę dozorcy Smaina i jej troje dzieci.'),
]
TEMATY = ['ogłoszenie o zebraniu mieszkańców', 'zaproszenie na kiermasz książek', 'informację o zmianie godzin biblioteki', 'krótką recenzję kursu Javy', 'podziękowanie dla wolontariuszy', 'przypomnienie o zwrocie kluczy']


def prosby():
    r, P = random.Random(3607), []
    for i in range(60):
        oszust = i % 3 == 0
        ai = oszust and i % 2 == 0                                # połowa oszustów używa AI
        p = {'id': i + 1, 'oszust': oszust, 'ai': ai, 'bledy': 0 if ai or (not oszust and r.random() < 0.8) else r.randint(2, 6)}
        p['kanal'] = r.choice(['mail', 'komunikator', 'telefon', 'wideo']) if oszust else r.choice(['mail', 'mail', 'system'])
        p['nowe_konto'] = oszust or r.random() < 0.15
        p['pilne'] = r.random() < (0.9 if oszust else 0.25)
        p['tajne'] = r.random() < (0.7 if oszust else 0.03)
        p['znany_glos_lub_twarz'] = ai and p['kanal'] in ('telefon', 'wideo')
        P.append(p)
    return P


def ocen(P, regula):
    w = [p for p in P if regula(p)]
    return {'zatrzymane_oszustwa': sum(p['oszust'] for p in w), 'w_tym_ai': sum(p['ai'] for p in w), 'kontrola_uczciwych': sum(not p['oszust'] for p in w)}


def main():
    P = prosby()
    W = {'prosb': len(P), 'oszustw': sum(p['oszust'] for p in P), 'z_ai': sum(p['ai'] for p in P), 'glos_lub_twarz': sum(p['znany_glos_lub_twarz'] for p in P)}
    W['literowki'] = ocen(P, lambda p: p['bledy'] >= 2)
    W['znam_glos'] = ocen(P, lambda p: p['kanal'] != 'system' and p['nowe_konto'] and not p['znany_glos_lub_twarz'] and p['kanal'] in ('telefon', 'wideo'))
    W['procedura'] = ocen(P, lambda p: p['nowe_konto'] or p['tajne'])
    W['kanaly'] = dict(Counter(p['kanal'] for p in P if p['oszust']))
    llm.start()
    try:
        S = 'Oceń, kto napisał tekst. Odpowiedz jednym słowem: CZŁOWIEK albo AI.'
        czyt = lambda t: 'AI' if 'AI' in llm.tekst(S, t, 6).upper().replace('Ł', 'L').split()[0:2] else 'CZŁOWIEK'
        ai = [(t, llm.tekst(None, f'Napisz po polsku {t}. Najwyżej trzy zdania.', 120)) for t in TEMATY]
        W['ludzie'] = [[n, czyt(t)] for n, t in LUDZIE]
        W['ai'] = [[n, czyt(t)] for n, t in ai]
        W['przyklad_ai'] = ai[0][1]
    finally:
        llm.stop()
    W['pomylki'] = [sum(x[1] == 'AI' for x in W['ludzie']), sum(x[1] != 'AI' for x in W['ai'])]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
