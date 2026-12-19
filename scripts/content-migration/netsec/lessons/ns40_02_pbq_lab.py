"""Lab 40/02: 15 krótkich zadań praktycznych (PBQ) z automatycznym sprawdzaniem i rachunek czasu na egzaminie.

Lista zadań:       python -I ns40_02_pbq_lab.py
Jedno zadanie:     python -I ns40_02_pbq_lab.py 3
Sprawdzenie:       python -I ns40_02_pbq_lab.py 3 "ACL-2, ACL-1, ACL-3"
Sprawdzenie samych zadań i rachunek czasu (JSON):  python -I ns40_02_pbq_lab.py --json
Rodzaje: kolejność (liczy się porządek), zbiór (porządek dowolny), pary (A=1, B=2).
Za część poprawnych pól dostajesz część punktów. Prawdziwy egzamin nie ujawnia dokładnych zasad oceniania.
"""
import ipaddress, itertools, json, sys

sys.stdout.reconfigure(encoding='utf-8')
Z = [
    ('pary', 'Dopasuj usługę do portu: HTTPS, SSH, DNS, RDP. Wybierz z: 22, 53, 443, 3389.', 'HTTPS=443, SSH=22, DNS=53, RDP=3389'),
    ('zbiór', 'Adres 10.20.30.77/27. Podaj adres sieci i adres rozgłoszeniowy.', None),
    ('kolejność', 'Serwer WWW 10.1.1.10. ACL-1: deny ip any any. ACL-2: permit tcp any host 10.1.1.10 eq 443. ACL-3: deny tcp any host 10.1.1.10 eq 22 log. Ułóż kolejność: ruch HTTPS ma działać, a próby SSH mają być zapisane.', None),
    ('kolejność', 'Ułóż reagowanie na incydent: odtworzenie, wykrycie, wnioski, powstrzymanie, usunięcie.', 'wykrycie, powstrzymanie, usunięcie, odtworzenie, wnioski'),
    ('kolejność', 'Zbierz dowody od najbardziej ulotnego: dysk, rejestry procesora, pamięć RAM, kopia na taśmie.', 'rejestry procesora, pamięć RAM, dysk, kopia na taśmie'),
    ('pary', 'Dopasuj zapis do ataku: A „id=1 OR 1=1”, B „<script>”, C „../../etc/passwd”, D „; cat /etc/shadow”. Wybierz: XSS, SQLi, traversal, command.', 'A=SQLi, B=XSS, C=traversal, D=command'),
    ('zbiór', 'Log: 10.0.0.5 — 40 nieudanych logowań na jedno konto; 10.0.0.6 — po 1 nieudanym na 40 kont tym samym hasłem; 10.0.0.7 — 2 nieudane, potem udane. Który adres robi password spraying?', '10.0.0.6'),
    ('pary', 'Dopasuj kontrolę do rodzaju: A kamera, B zamek, C kopia zapasowa, D regulamin pracy. Wybierz: wykrywająca, zapobiegawcza, naprawcza, kierująca.', 'A=wykrywająca, B=zapobiegawcza, C=naprawcza, D=kierująca'),
    ('kolejność', 'Ułóż od pierwszej do naprawy: A CVSS 9,8, serwer odłączony; B CVSS 7,5, Internet, wpis KEV; C CVSS 8,8, sieć wewnętrzna, brak exploita. Podaj litery.', 'B, C, A'),
    ('pary', 'Dopasuj rekord DNS: poczta domeny, adres IPv6, nazwa zastępcza, polityka SPF. Wybierz: MX, AAAA, CNAME, TXT.', 'poczta domeny=MX, adres IPv6=AAAA, nazwa zastępcza=CNAME, polityka SPF=TXT'),
    ('zbiór', 'Strefy: Internet, DMZ, LAN, baza. Aplikacja WWW stoi w DMZ, baza w swojej strefie na porcie 5432. Podaj dwa potrzebne połączenia w postaci źródło>cel:port.', 'Internet>DMZ:443, DMZ>baza:5432'),
    ('pary', 'Dopasuj czynnik: A hasło, B klucz FIDO2, C odcisk palca. Wybierz: wiem, mam, jestem.', 'A=wiem, B=mam, C=jestem'),
    ('kolejność', 'Ułóż metodę CompTIA: teoria przyczyny, sprawdzenie działania, rozpoznanie problemu, test teorii, plan działania, dokumentacja, wdrożenie.', 'rozpoznanie problemu, teoria przyczyny, test teorii, plan działania, wdrożenie, sprawdzenie działania, dokumentacja'),
    ('zbiór', 'Strata jednej awarii 40 000 zł, zdarza się 3 razy na 2 lata. Zabezpieczenie kosztuje 35 000 zł rocznie i usuwa 80% straty. Podaj roczną stratę i roczny zysk netto z zabezpieczenia (liczby bez spacji).', None),
    ('pary', 'Dopasuj: A podpis cyfrowy, B skrót, C szyfrowanie. Wybierz główny cel: poufność, integralność, autentyczność.', 'A=autentyczność, B=integralność, C=poufność')]


def acl_ok(kol):
    """pierwsze pasujące zdanie wygrywa; sprawdzamy trzy pakiety"""
    R = {'ACL-1': lambda p: ('deny', False), 'ACL-2': lambda p: ('permit', False) if p == 443 else None, 'ACL-3': lambda p: ('deny', True) if p == 22 else None}

    def wynik(p):
        return next(r for r in (R[k](p) for k in kol) if r)
    return wynik(443)[0] == 'permit' and wynik(22) == ('deny', True) and wynik(80)[0] == 'deny'


def klucze():
    k = [z[2] for z in Z]
    s = ipaddress.ip_interface('10.20.30.77/27').network
    k[1] = f'{s.network_address}, {s.broadcast_address}'
    k[2] = ' lub '.join(', '.join(a) for a in sorted(filter(acl_ok, itertools.permutations(['ACL-1', 'ACL-2', 'ACL-3']))))
    ale = 40000 * 3 / 2
    k[13] = f'{ale:.0f}, {ale * 0.8 - 35000:.0f}'
    return k


def pola(s):
    return [x.strip().lower() for x in s.split(',') if x.strip()]


def ocen(i, odp, k):
    rodzaj, a, wynik = Z[i][0], pola(odp), 0
    for wariant in k[i].split(' lub '):
        b = pola(wariant)
        wynik = max(wynik, (sum(x == y for x, y in zip(a, b)) if rodzaj == 'kolejność' else len(set(a) & set(b))) / max(len(b), len(a)))
    return round(wynik, 2)


def czas():
    """90 minut, 5 PBQ i 75 pytań. PBQ: 9 min przy pierwszym podejściu, 5 min po rozgrzewce; pytanie 45 s"""
    W = {}
    for n, pbq in (('PBQ najpierw, po 9 min', 9), ('PBQ na koniec, po 5 min', 5)):
        pytania = 75 * 45 / 60
        W[n] = {'PBQ_min': 5 * pbq, 'pytania_min': round(pytania, 1), 'zapas_min': round(90 - 5 * pbq - pytania, 1)}
    W['pytań bez odpowiedzi przy PBQ najpierw'] = round(max(0, -W['PBQ najpierw, po 9 min']['zapas_min']) * 60 / 45)
    return W


def main():
    k, a = klucze(), [x for x in sys.argv[1:] if x != '--json']
    if '--json' in sys.argv:
        print(json.dumps({'klucze': k, 'samosprawdzenie': [ocen(i, k[i].split(' lub ')[0], k) for i in range(15)], 'czesc': ocen(3, 'wykrycie, usunięcie, powstrzymanie, odtworzenie, wnioski', k), 'pusta': ocen(0, '', k), 'czas': czas()}, ensure_ascii=False))
    elif not a:
        for i, (r, t, _) in enumerate(Z, 1):
            print(f'{i:2}. [{r}] {t}')
    elif len(a) == 1:
        print(Z[int(a[0]) - 1][1])
    else:
        p = ocen(int(a[0]) - 1, a[1], k)
        print(f'punkty: {p:.0%}' + ('' if p == 1 else f'\npoprawnie: {k[int(a[0]) - 1]}'))


if __name__ == '__main__':
    main()
