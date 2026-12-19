"""Lab 34/09: raport śledczy, który można sprawdzić. Każde ustalenie ma źródło, regułę obliczenia, stopień pewności i ograniczenie; program liczy je drugi raz z dowodów.

Uruchomienie:  python -I ns34_09_report_lab.py [--json]
Dowód: ns34_05_timeline_lab/zdarzenia.csv (publiczny przypadek „Stolen Szechuan Sauce”, DFIR Madness). Autor i numery sprawy są zmyślone.
"""
import csv, hashlib, io, json, re, sys
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().parent
T = datetime.fromisoformat
KOREKTA = 3600  # zegar DC01 wyprzedzał zegar zapisu ruchu (lekcja 34/05)


def wczytaj(b):
    Z = []
    for nr, r in enumerate(csv.DictReader(io.StringIO(b.decode('utf-8'))), 2):
        t = T(r['czas_surowy_utc'])
        Z.append({'nr': nr, 't': t - timedelta(seconds=KOREKTA) if r['host'] == 'DC01' else t, 'z': r['zrodlo'], 'o': r['opis']})
    return Z


def reguly(Z):
    """nazwa reguły -> (wynik, numery wierszy dowodu)"""
    w = lambda z, f: [x for x in Z if x['z'] == z and f in x['o']]
    g = lambda x: x['t'].isoformat(timespec='seconds')[11:]
    zle, rdp = w('Security', 'nieudane logowanie'), w('Security', 'logowanie RDP')
    us, z1, z2 = w('System', 'coreupdater')[0], w('USN', 'nowa nazwa Secret.zip')[0], w('USN', 'skasowano Secret.zip')[0]
    out = [x for x in w('PCAP', 'połączenie DC01 -> 203.78')]
    n = lambda x: [y['nr'] for y in x]
    return {'nieudane': (len(zle), n(zle)), 'pierwsze_rdp': (g(rdp[0]), n(rdp[:1])), 'usluga': (g(us), n([us])), 'zip_s': (int((z2['t'] - z1['t']).total_seconds()), n([z1, z2])),
            'wyslano_b': (sum(int(re.search(r'wysłano (\d+)', x['o'])[1]) for x in out), n(out))}


def raport(dobry, zip_s=99):
    u = lambda i, pyt, tekst, rodzaj, pewnosc, regula, wynik, ogr='', alt='': dict(id=i, pytanie=pyt, tekst=tekst, rodzaj=rodzaj, pewnosc=pewnosc, regula=regula, wynik=wynik, ograniczenie=ogr, alternatywa=alt)
    if dobry:
        return {'autor': 'Darek Przykładowy, analityk DFIR', 'uczestnicy': 'Celina: skopiowanie logów', 'czas_badan': '2026-12-18 08:00 – 2026-12-19 12:00 UTC', 'data': '2026-12-19', 'czynnosci': 'kontrola skrótu, korekta zegara o 3600 s, obliczenie reguł', 'podpis': 'tak', 'ustalenia': [
            u('U1', 'P1', 'Zapisano 95 nieudanych logowań na konto Administrator.', 'fakt', '', 'nieudane', 95, 'Log nie pokazuje prób, które nie doszły do sprawdzenia hasła.'),
            u('U2', 'P1', 'O 02:21:48 UTC zapisano pierwsze udane logowanie RDP z adresu 194.61.24[.]102.', 'fakt', '', 'pierwsze_rdp', '02:21:48', 'Adres nie wskazuje osoby.'),
            u('U3', 'P2', 'O 02:27:49 UTC powstała usługa coreupdater.', 'fakt', '', 'usluga', '02:27:49', 'Nie badano pliku programu.'),
            u('U4', 'P3', f'Plik Secret.zip istniał {zip_s} sekund.', 'fakt', '', 'zip_s', zip_s, 'Nie odzyskano treści pliku.'),
            u('U5', 'P3', 'Serwer wysłał do adresu 203.78.103[.]109 łącznie 111603 bajty.', 'fakt', '', 'wyslano_b', 111603, 'Treści połączeń nie zbadano; liczba obejmuje cały ruch.'),
            u('U6', 'P3', 'Wyniesienie Secret.zip było możliwe.', 'wniosek', 'średnia', None, None, 'Brak treści ruchu i pliku po drugiej stronie.', 'Plik mógł zostać usunięty bez wysłania.')]}
    return {'autor': 'Darek', 'uczestnicy': '', 'czas_badan': '', 'data': '2026-12-19', 'czynnosci': 'użyto profesjonalnych narzędzi', 'podpis': 'tak', 'ustalenia': [
        u('U1', 'P1', 'Wykonano 29309 nieudanych logowań.', 'fakt', '', 'nieudane', 29309),
        u('U2', 'P1', 'Haker zalogował się o 03:21:48.', 'fakt', '', 'pierwsze_rdp', '03:21:48'),
        u('U3', 'P2', 'Zainstalowano malware.', 'fakt', '', None, None),
        u('U4', 'P3', 'Secret.zip na pewno wysłano do Tajlandii.', 'fakt', '', None, None),
        u('U6', 'P4', 'Sprawca działał umyślnie i popełnił przestępstwo.', 'wniosek', '', None, None)]}


PYTANIA = {'P1': 'Jak i kiedy uzyskano dostęp do DC01?', 'P2': 'Co utworzono na DC01, aby zachować dostęp?', 'P3': 'Czy skopiowano dane na zewnątrz?'}
POLA = {'autor': 'autor', 'uczestnicy': 'uczestnicy i ich czynności', 'czas_badan': 'czas badań', 'data': 'data opinii', 'czynnosci': 'opis czynności', 'podpis': 'podpis'}


def recenzja(R, W, skrot_ok=True):
    b = [] if skrot_ok else ['dowód: skrót niezgodny, nie oceniaj ustaleń']
    if not skrot_ok:
        return b
    b += [f'raport: brak pola „{n}”' for k, n in POLA.items() if not R[k]]
    for u in R['ustalenia']:
        i = u['id']
        if u['pytanie'] not in PYTANIA:
            b.append(f'{i}: poza zakresem pytań')
        if u['rodzaj'] == 'fakt' and not u['regula']:
            b.append(f'{i}: fakt bez sprawdzalnego źródła')
        if u['regula'] and W[u['regula']][0] != u['wynik']:
            b.append(f"{i}: w raporcie {u['wynik']}, z dowodu {W[u['regula']][0]}")
        if u['rodzaj'] == 'wniosek' and not (u['pewnosc'] and u['alternatywa']):
            b.append(f'{i}: wniosek bez pewności i alternatywy')
        if not u['ograniczenie']:
            b.append(f'{i}: brak ograniczenia')
        if re.search(r'na pewno|[Hh]aker|umyślnie|przestępstwo|malware', u['tekst']):
            b.append(f'{i}: ocena zamiast obserwacji')
    b += [f'{p}: pytanie bez odpowiedzi' for p in PYTANIA if not any(u['pytanie'] == p for u in R['ustalenia'])]
    return b


def main():
    surowe = (KAT / 'ns34_05_timeline_lab/zdarzenia.csv').read_bytes()
    lf = surowe.replace(b'\r\n', b'\n')
    sk = lambda b: hashlib.sha256(b).hexdigest()
    W = reguly(wczytaj(lf))
    D, Z = raport(True), raport(False)
    zmien = lf.replace(b'2020-09-19T03:27:49', b'2020-09-19T03:17:49', 1)
    out = {'skrot': sk(lf), 'skrot_crlf': sk(lf.replace(b'\n', b'\r\n')), 'pytania': PYTANIA, 'reguly': {k: [v, n[:4], len(n)] for k, (v, n) in W.items()}, 'dobry': [[u['id'], u['tekst'], u['rodzaj'], u['pewnosc'], u['ograniczenie']] for u in D['ustalenia']], 'bledy_dobry': recenzja(D, W), 'bledy_szkic': recenzja(raport(True, 98), W),
           'zly': [[u['id'], u['tekst']] for u in Z['ustalenia']], 'bledy_zly': recenzja(Z, W), 'po_zmianie_dowodu': recenzja(D, W, sk(zmien) == sk(lf)), 'zmieniona_usluga': reguly(wczytaj(zmien))['usluga'][0], 'bajtow_zmienionych': sum(a != b for a, b in zip(lf, zmien))}
    print(json.dumps(out, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
