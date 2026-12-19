"""Egzamin próbny w konsoli: losuje pytania według wag domen, pilnuje czasu i pokazuje słabe domeny.

Z katalogu projektu:  python -I scripts/content-migration/netsec/lessons/ns40_wspolne/egzamin.py 03
Wybór:                --pytania 90  --minuty 90  --ziarno 7
Egzaminy:             03 Network+, 04 CCNA, 05 Security+, 06 CySA+, 07 SecAI+
Próba programu:       --symulacja 0.9,0.5,0.8,0.7,0.6   (szansa poprawnej odpowiedzi w kolejnych domenach)
Odpowiadasz literą; pusta odpowiedź = wrócę później; q = koniec. Wyjaśnienia są dopiero po egzaminie.
To własne pytania kursu, a nie pytania z prawdziwego egzaminu.
"""
import argparse, json, pathlib, random, re, sys, time

sys.stdout.reconfigure(encoding='utf-8')
TRESC = pathlib.Path(__file__).resolve().parents[5] / 'src/main/resources/content'


def wczytaj(nr):
    p = next(next(TRESC.glob('_ns_40_*')).glob(f'{nr}_*.json'))
    D = {}
    for q in json.loads(p.read_text(encoding='utf-8'))['quiz']:
        m = re.match(r'Domena (\d): ([^.]+)\. ', q['explanation'])
        D.setdefault((int(m[1]), m[2]), []).append(q)
    return dict(sorted(D.items()))


def podzial(D, n):
    """największe reszty: suma zawsze równa n"""
    w = {d: len(q) * n / 100 for d, q in D.items()}
    ile = {d: int(x) for d, x in w.items()}
    for d in sorted(w, key=lambda d: w[d] - ile[d], reverse=True)[:n - sum(ile.values())]:
        ile[d] += 1
    return ile


def losuj(D, n, los):
    z = [(d, q) for d, k in podzial(D, n).items() for q in los.sample(D[d], k)]
    los.shuffle(z)
    return z


def raport(z, odp):
    R = {}
    for (d, q), o in zip(z, odp):
        r = R.setdefault(d, [0, 0])
        r[0] += o == q['correct']
        r[1] += 1
    return dict(sorted(R.items()))


def pokaz(R):
    for (i, n), (ok, w) in R.items():
        print(f'{i}. {n:<42} {ok:>3}/{w:<3} {ok / w:>4.0%}{"   <- powtórz" if ok / w < 0.75 else ""}')
    ok, w = (sum(x[i] for x in R.values()) for i in (0, 1))
    print(f'RAZEM {ok}/{w} = {ok / w:.0%}  (procent próbny, nie punkty wydawcy)')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('egzamin', choices=['03', '04', '05', '06', '07'])
    a.add_argument('--pytania', type=int, default=90)
    a.add_argument('--minuty', type=float, default=90)
    a.add_argument('--ziarno', type=int)
    a.add_argument('--symulacja')
    o = a.parse_args()
    if not 5 <= o.pytania <= 100:
        a.error('liczba pytań: 5–100')
    los, D = random.Random(o.ziarno), wczytaj(o.egzamin)
    z = losuj(D, o.pytania, los)
    if o.symulacja:
        s = [float(x) for x in o.symulacja.split(',')]
        return pokaz(raport(z, [q['correct'] if los.random() < s[d[0] - 1] else '-' for d, q in z]))
    odp, koniec = [None] * len(z), time.monotonic() + o.minuty * 60
    for _ in range(2):                                       # drugie przejście: tylko puste
        for i, (_, q) in enumerate(z):
            if odp[i]:
                continue
            zostalo = koniec - time.monotonic()
            if zostalo <= 0:
                break
            print(f'\n[{i + 1}/{len(z)}] zostało {zostalo / 60:.0f} min\n{q["question"]}' + (f'\n{q["code"]}' if q.get('code') else ''))
            for k, t in q['options'].items():
                print(f'  {k}. {t}')
            x = input('> ').strip().upper()
            if x == 'Q':
                koniec = 0
            elif x in q['options'] and time.monotonic() < koniec:
                odp[i] = x
    print()
    pokaz(raport(z, odp))
    for i, ((_, q), x) in enumerate(zip(z, odp), 1):
        if x != q['correct']:
            print(f'\n{i}. {q["question"]}\n   Twoja: {x or "brak"}, poprawna: {q["correct"]}. {q["options"][q["correct"]]}\n   {q["explanation"]}')


if __name__ == '__main__':
    main()
