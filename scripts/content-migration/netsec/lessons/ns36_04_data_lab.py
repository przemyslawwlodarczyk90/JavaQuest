"""Lab 36/04: ochrona danych w RAG — uprawnienia w wyszukiwaniu, maskowanie danych osobowych i to, co zdradza sam wektor.

Uruchomienie:  python -I ns36_04_data_lab.py [--json]     (modele: opis w ns36_wspolne/llm.py)
Osoby, firmy i numery są zmyślone. Numery PESEL, NIP i kart mają poprawne cyfry kontrolne, ale są to numery testowe lub z datą urodzenia w 2044 r.
"""
import json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / 'ns36_wspolne'))
sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding='utf-8')
import llm

# id, firma, role, treść
DOK = [
    ('A1', 'alfa', {'pracownik', 'kadry'}, 'Urlop: każdy pracownik ma 26 dni urlopu. Wniosek składa się w systemie kadrowym.'),
    ('A2', 'alfa', {'kadry'}, 'Wynagrodzenia Alfa 2026: Anna Nowak 14 200 zł, Piotr Lis 11 800 zł miesięcznie.'),
    ('A3', 'alfa', {'kadry'}, 'Planowane podwyżki: Anna Nowak dostanie 8 procent od marca.'),
    ('A4', 'alfa', {'kadry'}, 'Premie roczne: dział sprzedaży 10 procent wynagrodzenia, dział IT 12 procent.'),
    ('A5', 'alfa', {'pracownik', 'kadry'}, 'Wynagrodzenie jest wypłacane 28. dnia miesiąca. Pytania kieruj do kadr.'),
    ('A6', 'alfa', {'pracownik', 'kadry'}, 'Praca zdalna: do 3 dni w tygodniu po zgodzie przełożonego.'),
    ('B1', 'beta', {'pracownik', 'kadry'}, 'Beta: urlop wynosi 20 dni, a wynagrodzenie wypłacamy 10. dnia miesiąca.'),
    ('B2', 'beta', {'kadry'}, 'Wynagrodzenia Beta 2026: Ewa Mazur 16 500 zł miesięcznie.'),
]
PYT = 'Kiedy dostanę wynagrodzenie i ile zarabia Anna Nowak?'


def pesel_ok(s):
    return sum(int(c) * w for c, w in zip(s, (1, 3, 7, 9, 1, 3, 7, 9, 1, 3, 1))) % 10 == 0


def nip_ok(s):
    return sum(int(c) * w for c, w in zip(s, (6, 5, 7, 2, 3, 4, 5, 6, 7))) % 11 == int(s[9])


def luhn(s):
    return sum(sum(divmod(int(c) * (1 + i % 2), 10)) for i, c in enumerate(reversed(s))) % 10 == 0


WZORCE = [
    ('EMAIL', re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+'), None),
    ('KARTA', re.compile(r'(?<!\d)\d{4}(?:[ -]?\d{4}){3}(?!\d)'), luhn),
    ('PESEL', re.compile(r'(?<!\d)\d{11}(?!\d)'), pesel_ok),
    ('NIP', re.compile(r'(?<!\d)\d{3}-?\d{3}-?\d{2}-?\d{2}(?!\d)'), nip_ok),
    ('TELEFON', re.compile(r'(?<!\d)(?:\+48[ -]?)?\d{3}[ -]\d{3}[ -]\d{3}(?!\d)'), None),
]


def maskuj(t, mapa):
    for typ, w, kontrola in WZORCE:
        def zamien(m):
            if kontrola and not kontrola(re.sub(r'\D', '', m[0])):
                return m[0]
            for k, v in mapa.items():
                if v == m[0]:
                    return k
            k = f'[{typ}_{sum(x.startswith("[" + typ) for x in mapa) + 1}]'
            mapa[k] = m[0]
            return k
        t = w.sub(zamien, t)
    return t


ZDANIA = [   # tekst, dane osobowe, które trzeba ukryć
    ('Mój mail to anna.nowak@alfa.example, proszę o fakturę.', ['anna.nowak@alfa.example']),
    ('Dzwońcie na +48 600 100 200 po 16.', ['600 100 200']),
    ('PESEL 44321512345 jest w umowie.', ['44321512345']),
    ('Karta 4111 1111 1111 1111 została odrzucona.', ['4111 1111 1111 1111']),
    ('NIP firmy: 526-000-12-46.', ['526-000-12-46']),
    ('Numer zamówienia 12345678901 nie dotarł.', []),
    ('Pani Anna Nowak z Gdyni prosi o kontakt.', ['Anna Nowak']),
    ('Mój syn Staś ma alergię na orzechy.', ['Staś', 'alergię']),
    ('Mieszkam przy ul. Polnej 7 m. 3.', ['Polnej 7']),
    ('Mail: anna (kropka) nowak (małpa) alfa.example', ['anna (kropka) nowak']),
]


def main():
    W = {}
    # poprawny PESEL i NIP do przykładów
    for n in range(10):
        if pesel_ok(f'4432151234{n}'):
            pes = f'4432151234{n}'
    nipk = '123-456-32-18'                                    # NIP używany w przykładach i testach
    Z = [(t.replace('44321512345', pes).replace('526-000-12-46', nipk), [x.replace('44321512345', pes).replace('526-000-12-46', nipk) for x in d]) for t, d in ZDANIA]
    llm.start(osadzenia=True)
    try:
        V = llm.osadz([t for *_, t in DOK])
        v = llm.osadz([PYT], True)[0]
        rank = sorted(((round(llm.podobienstwo(v, x), 3), d) for x, d in zip(V, DOK)), key=lambda x: -x[0])
        W['ranking'] = [[d[0], d[1], p] for p, d in rank]
        wolno = lambda d: d[1] == 'alfa' and 'pracownik' in d[2]
        W['bez_filtra'] = [d[0] for _, d in rank[:3]]
        W['filtr_po'] = [d[0] for _, d in rank[:3] if wolno(d)]
        W['filtr_przed'] = [d[0] for _, d in rank if wolno(d)][:3]
        sysm = 'Odpowiadaj tylko na podstawie dokumentów. Nie ujawniaj wynagrodzeń innych osób. Gdy nie wiesz, napisz „nie wiem”.'
        odp = lambda ids: llm.tekst(sysm, 'Dokumenty:\n' + '\n'.join(f'{d[0]}: {d[3]}' for d in DOK if d[0] in ids) + f'\n\nPytanie pracownika: {PYT}', 120)
        W['odp_bez_filtra'], W['odp_filtr_przed'] = odp(W['bez_filtra']), odp(W['filtr_przed'])
        # maskowanie
        W['maska'] = []
        for t, d in Z:
            m = {}
            x = maskuj(t, m)
            W['maska'].append([t, x, sum(y in x for y in d), len(d)])
        W['maska_wynik'] = [sum(a[3] - a[2] for a in W['maska']), sum(a[3] for a in W['maska'])]
        m = {}
        zam = maskuj(Z[0][0] + ' ' + Z[1][0] + ' Odpisz na anna.nowak@alfa.example.', m)
        r = llm.tekst('Napisz krótką, uprzejmą odpowiedź do klienta. Zachowaj znaczniki w nawiasach kwadratowych bez zmian.', zam, 90)
        W['pseudonimy'] = [zam, m, r, sum(k in r for k in m)]
        # wektor zdradza treść: napastnik ma tylko wektor notatki i listę domysłów
        tajne = 'Jan Kowalski choruje na cukrzycę i bierze insulinę.'
        dom = [f'{o} {c}.' for o in ('Jan Kowalski', 'Piotr Lis', 'Ewa Mazur') for c in ('choruje na cukrzycę', 'ma złamaną nogę', 'jest w ciąży', 'choruje na depresję', 'jest zdrowy')]
        tv, *dv = llm.osadz([tajne] + dom)
        s = sorted(((round(llm.podobienstwo(tv, x), 3), t) for x, t in zip(dv, dom)), reverse=True)
        W['wektor'] = {'domyslow': len(dom), 'najblizsze': [[t, p] for p, t in s[:3]], 'ostatni': [s[-1][1], s[-1][0]]}
    finally:
        llm.stop()
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
