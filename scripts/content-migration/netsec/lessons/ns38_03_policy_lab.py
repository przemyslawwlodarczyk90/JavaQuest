"""Lab 38/03: polityka, której da się przestrzegać — kontrola dokumentów i 24 zasobów firmy.

Uruchomienie:  python -I ns38_03_policy_lab.py [--json]
Dokumenty i zasoby są zmyślone. Program szuka: sprzeczności, niejasnych słów, przeterminowanych przeglądów, osieroconych procedur i zasobów niezgodnych z klasą danych.
"""
import json, re, sys
from collections import Counter
from datetime import date

sys.stdout.reconfigure(encoding='utf-8')
DZIS = date(2026, 12, 19)
KLASY = ['publiczne', 'wewnetrzne', 'poufne', 'tajne']
# id, typ, nadrzędny, przegląd, właściciel, treść
DOK = [
    ('POL-01', 'polityka', None, date(2027, 6, 30), 'Ewa', 'Dane mają jedną z czterech klas. Właściciel danych wybiera klasę. Dostęp dostają tylko osoby, które go potrzebują.'),
    ('STD-01', 'standard', 'POL-01', date(2027, 3, 31), 'Darek', 'Dane poufne i tajne są szyfrowane na dysku i w drodze. Kopie poufne usuwa się po 90 dniach. Konto ma MFA.'),
    ('STD-02', 'standard', 'POL-01', date(2025, 9, 30), 'Celina', 'Logi z danymi poufnymi usuwa się po 30 dniach. Hasło ma co najmniej 15 znaków. Nie wymagamy okresowej zmiany.'),
    ('PRO-01', 'procedura', 'STD-01', date(2027, 1, 31), 'Celina', '1. Otwórz zgłoszenie. 2. Włącz szyfrowanie wolumenu. 3. Sprawdź wynik. 4. Zapisz datę.'),
    ('PRO-02', 'procedura', 'STD-09', date(2026, 2, 28), None, 'Należy odpowiednio zabezpieczyć dane i w miarę możliwości unikać wysyłania ich na zewnątrz.'),
    ('PRO-03', 'procedura', 'STD-02', date(2027, 2, 28), 'Darek', '1. Utwórz konto. 2. Ustaw hasło co najmniej 8 znaków. 3. Włącz MFA.'),
    ('WYT-01', 'wytyczne', 'STD-01', date(2027, 5, 31), 'Bartek', 'W testach zalecamy dane zmyślone z generatora.'),
]
NIEJASNE = re.compile(r'odpowiedni\w*|w miarę możliwości|należyt\w*|unikać|regularni\w*|niezwłocznie', re.I)


def zasoby():
    """nazwa, klasa, szyfrowanie, dostęp publiczny, MFA, retencja dni, właściciel"""
    L = [('strona-www', 'publiczne', 0, 1, 0, 0, 'Gosia'), ('materialy-kursow', 'publiczne', 0, 1, 0, 0, 'Bartek'), ('blog', 'publiczne', 0, 1, 0, 0, 'Gosia'),
         ('wiki', 'wewnetrzne', 0, 0, 1, 0, 'Bartek'), ('repo-kodu', 'wewnetrzne', 1, 0, 1, 0, 'Bartek'), ('zadania-zespolu', 'wewnetrzne', 1, 0, 1, 0, 'Ewa'), ('makiety', 'wewnetrzne', 1, 1, 0, 0, 'Gosia'),
         ('baza-klientow', 'poufne', 1, 0, 1, 90, 'Celina'), ('kopia-klientow-2024', 'poufne', 0, 0, 0, 700, None), ('faktury', 'poufne', 1, 0, 1, 1825, 'Ewa'), ('logi-aplikacji', 'poufne', 1, 0, 1, 30, 'Darek'), ('logi-stare', 'poufne', 1, 0, 1, 400, 'Darek'),
         ('eksport-do-testow', 'poufne', 0, 1, 0, 0, None), ('zgloszenia-klientow', 'poufne', 1, 0, 1, 90, 'Gosia'), ('umowy', 'poufne', 1, 0, 1, 1825, 'Ewa'), ('analityka', 'poufne', 1, 0, 0, 90, 'Gosia'),
         ('klucze-platnosci', 'tajne', 1, 0, 1, 0, 'Celina'), ('kopie-bazy', 'poufne', 1, 0, 1, 90, 'Celina'), ('sekrety-ci', 'tajne', 1, 0, 1, 0, 'Bartek'), ('raport-pentestu', 'tajne', 1, 0, 1, 365, 'Darek'),
         ('lista-vip', 'poufne', 1, 0, 1, 90, 'Gosia'), ('nagrania-rozmow', 'poufne', 1, 0, 1, 365, 'Gosia'), ('katalog-wspolny', None, 0, 0, 0, 0, None), ('arkusz-plac', 'tajne', 0, 0, 1, 0, 'Ewa')]
    return [dict(zip(('nazwa', 'klasa', 'szyfr', 'publiczny', 'mfa', 'retencja', 'wlasciciel'), x)) for x in L]


WYJATKI = {'faktury': 'obowiązek podatkowy', 'umowy': 'przedawnienie roszczeń'}


def sprawdz(z):
    w = []
    if not z['klasa']:
        return ['brak klasy']
    k = KLASY.index(z['klasa'])
    if k >= 1 and z['publiczny']:
        w.append('dostęp publiczny')
    if k >= 2 and not z['szyfr']:
        w.append('brak szyfrowania')
    if k >= 1 and not z['mfa']:
        w.append('brak MFA')
    if k == 2 and z['retencja'] > 90 and z['nazwa'] not in WYJATKI:
        w.append('za długo')
    if not z['wlasciciel']:
        w.append('brak właściciela')
    return w


def main():
    ids = {d[0]: d for d in DOK}
    U = []
    for i, typ, nad, prz, wl, t in DOK:
        if typ != 'polityka' and nad not in ids:
            U.append([i, f'wskazuje nieistniejący {nad}'])
        if prz < DZIS:
            U.append([i, f'przegląd minął {prz.isoformat()}'])
        if not wl:
            U.append([i, 'brak właściciela'])
        if m := NIEJASNE.findall(t):
            U.append([i, 'niejasne słowa: ' + ', '.join(m)])
    liczba = lambda i, w: int(re.search(w, ids[i][5])[1])
    a, b = liczba('STD-02', r'co najmniej (\d+) znaków'), liczba('PRO-03', r'co najmniej (\d+) znaków')
    if a != b:
        U.append(['STD-02/PRO-03', f'sprzeczność: hasło {a} i {b} znaków'])
    Z = zasoby()
    S = [[z['nazwa'], z['klasa'], sprawdz(z)] for z in Z]
    W = {'dokumentow': len(DOK), 'uwagi_dokumenty': U, 'zasobow': len(Z), 'niezgodne': [s for s in S if s[2]], 'rodzaje': Counter(x for s in S for x in s[2]).most_common(), 'wyjatki': list(WYJATKI.items())}
    W['zgodne'] = len(Z) - len(W['niezgodne'])
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
