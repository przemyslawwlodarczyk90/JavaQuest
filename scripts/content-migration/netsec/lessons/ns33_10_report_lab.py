"""Lab 33/10: jeden dziennik incydentu, trzy teksty — automatyczna kontrola liczb, pewności i zbędnych danych.

Uruchomienie:  python -I ns33_10_report_lab.py [--json]
Incydent: przejęte konto administratora bazy JavaQuest (zgłoszenia Z1 i Z6 z lekcji 33/03). Dane są zmyślone.
"""
import json, re, sys
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')
# czas, rodzaj (F fakt, H hipoteza, D decyzja), tekst, źródło
DZ = [('2026-12-14T08:41', 'F', 'obce logowanie konta baza_admin', 'log bazy'), ('2026-12-14T09:07', 'F', 'alert: logowanie z nowego kraju', 'SIEM'), ('2026-12-14T09:24', 'D', 'konto zablokowane, sesje zakończone', 'Ala'),
      ('2026-12-14T09:50', 'H', 'hasło ujawniono w dawnym pliku konfiguracji', 'Bartek'), ('2026-12-14T11:30', 'F', 'potwierdzono plik z hasłem w obrazie kontenera z 2 grudnia', 'skan obrazów'), ('2026-12-14T12:10', 'F', 'sesja wykonała 14 zapytań do tabeli klienci; zwrócono 6200 wierszy', 'log bazy'),
      ('2026-12-14T15:20', 'D', 'usługa wróciła z nowym kontem i obrazem', 'Celina'), ('2026-12-15T10:00', 'F', 'log ruchu wychodzącego ma lukę 08:50–09:05', 'NetFlow')]
FAKTY = {'wiersze': 6200, 'osoby': 5870, 'minuty_dostepu': 43}

T1 = {'techniczny': 'Konto baza_admin zostało użyte z obcego adresu od 08:41 do 09:24 UTC (43 min). Sesja wykonała 14 zapytań do tabeli klienci i otrzymała 6200 wierszy (5870 osób). Hasło znajdowało się w obrazie kontenera z 2 grudnia. Nie potwierdzono wysłania danych poza bazę; log ruchu ma lukę 08:50–09:05.',
      'zarząd': 'Osoba nieuprawniona miała przez 43 minuty dostęp do bazy i odczytała dane 5870 klientów. Dostęp zamknięto, usługa działa. Przyczyną było hasło pozostawione w obrazie programu. Prosimy o zgodę na 12 dni pracy: wymianę haseł na krótkotrwałe dane dostępu i blokadę takich obrazów.',
      'klienci': '14 grudnia osoba nieuprawniona odczytała imiona, adresy e-mail i adresy dostaw 5870 klientów. Nie odczytała haseł ani danych kart. Zamknęliśmy dostęp tego samego dnia. Uważaj na wiadomości o dopłacie do przesyłki; nie prosimy o hasło. Pytania: bezpieczenstwo@javaquest.example. Następną informację opublikujemy 18 grudnia.'}
T0 = {'zarząd': 'Nastąpił SQL recon z ASN 64500 via leaked cred w OCI layer. MTTR nominalny. Wszystko jest pod kontrolą i na 100% nic nie wyciekło.',
      'klienci': 'Dbamy o Twoje bezpieczeństwo! Wykryliśmy możliwy incydent dotyczący 6200 klientów, np. Anny Nowak (anna.nowak@poczta.example). Winę ponosi Bartek. Prosimy zachować ostrożność.'}
ZARGON = r'\b(SQL|ASN|OCI|MTTR|recon|layer|IoC|C2|SIEM|NetFlow|via|cred)\b'


def sprawdz(t, odb):
    u = []
    if re.search(r'na 100%|na pewno nic|nic nie wyciekło', t):
        u.append('pewność bez dowodu')
    if re.search(r'[\w.]+@(?!javaquest)[\w.]+', t) or re.search(r'\bAnn[ay] Nowak', t):
        u.append('dane konkretnej osoby')
    if re.search(r'[Ww]in[ęay]', t):
        u.append('wskazanie winnego')
    if odb != 'techniczny' and (z := sorted(set(re.findall(ZARGON, t)))):
        u.append('żargon: ' + ', '.join(z))
    if re.search(r'\b6\s?200 (klient|osób)', t):
        u.append('wiersze podane jako osoby')
    if odb != 'techniczny' and str(FAKTY['osoby']) not in t:
        u.append('brak liczby osób')
    if odb == 'klienci' and not re.search(r'[Uu]ważaj|[Zz]mień|[Ss]prawdź', t):
        u.append('brak czynności dla klienta')
    if odb == 'klienci' and not re.search(r'[Nn]astępn', t):
        u.append('brak terminu następnej informacji')
    if odb == 'zarząd' and not re.search(r'[Pp]rosimy o zgodę|decyzj', t):
        u.append('brak decyzji')
    return u


def main():
    t = {a: datetime.fromisoformat(a) for a, *_ in DZ}
    m = lambda a, b: int((t[b] - t[a]).total_seconds() // 60)
    k = [x[0] for x in DZ]
    W = {'dziennik': [[a[5:10] + ' ' + a[11:], r, o, z] for a, r, o, z in DZ], 'dobre': {o: [x, sprawdz(x, o), len(x.split())] for o, x in T1.items()}, 'zle': {o: [x, sprawdz(x, o)] for o, x in T0.items()},
         'metryki': {'do wykrycia': m(k[0], k[1]), 'do ograniczenia': m(k[1], k[2]), 'dostęp oszusta': m(k[0], k[2]), 'do odtworzenia': m(k[1], k[6])}, 'fakty': FAKTY}
    W['zgodne'] = W['metryki']['dostęp oszusta'] == FAKTY['minuty_dostepu']
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
