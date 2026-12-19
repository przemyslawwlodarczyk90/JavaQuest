"""Lab 38/11 (Boss): roczny plan programu bezpieczeństwa dla software house’u 200 osób z klientem finansowym.

Uruchomienie:  python -I ns38_11_program_lab.py [--json]
Zadania mają pracę (osobodni), zależności, termin i ocenę redukcji ryzyka. Zespół ma 10 osobodni na tydzień, 50 tygodni.
Plan zaczyna się 4 stycznia 2027. Porównujemy trzy kolejności. Wszystkie liczby firmy są zmyślone.
"""
import json, sys
from datetime import date, timedelta

sys.stdout.reconfigure(encoding='utf-8')
START, MOC = date(2027, 1, 4), 10
# id: (nazwa, praca, zależności, termin albo None, redukcja ryzyka 0–10, obszar)
Z = {
    'Z01': ('właściciel, zakres i rejestr ryzyka', 10, [], '2027-01-31', 6, 'rządzenie'),
    'Z02': ('ocena statusu KSC i umów', 5, [], '2027-01-31', 5, 'prawo'),
    'Z03': ('spis usług, danych i dostawców', 15, ['Z01'], '2027-02-28', 6, 'rozpoznanie'),
    'Z04': ('MFA odporne na phishing', 15, ['Z03'], '2027-03-15', 9, 'ochrona'),
    'Z05': ('kontakt, dyżur i zgłoszenia incydentów', 15, ['Z02'], '2027-03-15', 8, 'reagowanie'),
    'Z06': ('SBOM i terminy poprawek', 20, ['Z03'], '2027-03-31', 8, 'ochrona'),
    'Z07': ('kontrola zmian z niezależnym przeglądem', 15, ['Z03'], '2027-03-31', 6, 'ochrona'),
    'Z08': ('polityki krótkie i wyjątki', 15, ['Z01'], '2027-03-31', 3, 'rządzenie'),
    'Z09': ('kopie i próba odtworzenia', 25, ['Z03'], '2027-05-31', 9, 'odtwarzanie'),
    'Z10': ('logi i próbne alerty', 35, ['Z03'], '2027-06-30', 8, 'wykrywanie'),
    'Z11': ('luki w umowie z bankiem (DORA)', 15, ['Z02', 'Z05'], '2027-04-30', 5, 'dostawcy'),
    'Z12': ('test awarii operatora', 20, ['Z09', 'Z11'], '2027-07-31', 7, 'odtwarzanie'),
    'Z13': ('ocena 15 ważnych dostawców', 25, ['Z03', 'Z08'], '2027-08-31', 5, 'dostawcy'),
    'Z14': ('modelowanie zagrożeń i szkolenia', 30, ['Z07'], '2027-09-30', 6, 'ochrona'),
    'Z15': ('pentest i poprawki', 30, ['Z06', 'Z07'], '2027-09-30', 7, 'ochrona'),
    'Z16': ('automatyczne dowody', 30, ['Z07', 'Z10'], '2027-09-30', 3, 'rządzenie'),
    'Z17': ('audyt wewnętrzny ISO 27001', 20, ['Z08', 'Z13', 'Z16'], '2027-10-31', 3, 'rządzenie'),
    'Z18': ('przegląd kierownictwa i poprawki', 15, ['Z17'], '2027-11-30', 3, 'rządzenie'),
    'Z19': ('nowa platforma GRC', 60, [], None, 1, 'narzędzia'),
    'Z20': ('wspólny panel z 80 wykresami', 40, [], None, 1, 'narzędzia'),
}


def koncowy(ids):
    """najpóźniejszy sensowny termin zadania, z uwzględnieniem terminów zadań, które na nie czekają"""
    t = {}

    def f(i):
        if i not in t:
            wlasny = date.fromisoformat(Z[i][3]) if Z[i][3] else date(2028, 12, 31)
            t[i] = min([wlasny] + [f(j) - timedelta(days=Z[j][1] * 7 / MOC) for j in Z if i in Z[j][2]])
        return t[i]
    return {i: f(i) for i in ids}


def wykonaj(klucz):
    """bierze po kolei pierwsze dozwolone zadanie; zwraca dzień zakończenia"""
    gotowe, dni, zostaly = {}, 0.0, set(Z)
    while zostaly:
        mozna = [i for i in zostaly if all(p in gotowe for p in Z[i][2])]
        i = min(mozna, key=klucz)
        dni += Z[i][1] * 7 / MOC
        gotowe[i] = START + timedelta(days=dni - 1)
        zostaly.remove(i)
    return gotowe


def main():
    pozny = koncowy(Z)
    plany = {'najpierw narzędzia': lambda i: (Z[i][5] != 'narzędzia', i), 'największe ryzyko z dostępnych': lambda i: (-Z[i][4] / Z[i][1], i), 'terminy i zależności': lambda i: (pozny[i], -Z[i][4], i)}
    W = {'zadan': len(Z), 'praca': sum(z[1] for z in Z.values()), 'moc_50_tyg': MOC * 50, 'plany': {}}
    for n, k in plany.items():
        g = wykonaj(k)
        sp = sorted(i for i in Z if Z[i][3] and g[i] > date.fromisoformat(Z[i][3]))
        polrocze = sum(Z[i][4] for i in Z if g[i] <= date(2027, 6, 30))
        W['plany'][n] = {'spoznione': len(sp), 'ktore': sp, 'ryzyko_do_30_06': polrocze, 'koniec': max(g.values()).isoformat(), 'mfa': g['Z04'].isoformat(), 'kolejnosc': sorted(g, key=g.get)}
    W['ryzyko_razem'] = sum(z[4] for z in Z.values())
    W['bez_narzedzi'] = sum(z[1] for z in Z.values() if z[5] != 'narzędzia')
    g = wykonaj(plany['terminy i zależności'])
    W['kalendarz'] = [[i, Z[i][0], Z[i][1], g[i].isoformat(), Z[i][3]] for i in sorted(g, key=g.get)]
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
