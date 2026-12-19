"""Lab 40/08: śledztwo w stylu egzaminu praktycznego: sześć plików dowodów, 20 pytań i ocena raportu.

Przygotuj dowody:   python -I ns40_08_sledztwo_lab.py przygotuj KATALOG
Pytania:            python -I ns40_08_sledztwo_lab.py pytania
Sprawdź odpowiedzi: python -I ns40_08_sledztwo_lab.py sprawdz odpowiedzi.txt      (20 wierszy, po jednej odpowiedzi)
Oceń raport:        python -I ns40_08_sledztwo_lab.py raport raport.md            (0–20 punktów)
Próba programu:     python -I ns40_08_sledztwo_lab.py --json
Firma, osoby i zdarzenia są wymyślone, adresy pochodzą z zakresów do dokumentacji. Nie ma tu złośliwych plików.
"""
import collections, csv, datetime as dt, hashlib, json, os, pathlib, random, re, shutil, statistics as st, sys, tempfile

sys.stdout.reconfigure(encoding='utf-8')
DZIEN = dt.datetime(2027, 1, 14)
LUDZIE = ['anna', 'bartek', 'celina', 'darek', 'ewa', 'filip', 'gosia', 'hubert', 'iza', 'marek', 'nina', 'olek']
KOMP = {u: f'PC-{i + 5:02d}' for i, u in enumerate(LUDZIE)}
KOLUMNY = {'poczta': 'czas,od,do,temat,zalacznik,spf', 'procesy': 'czas,host,konto,rodzic,proces,polecenie,sha256', 'dns': 'czas,host,nazwa,adres',
           'proxy': 'czas,host,cel,metoda,wyslano,pobrano', 'logowania': 'czas,host,konto,zrodlo,typ,wynik', 'pliki': 'czas,host,konto,dzialanie,sciezka,rozmiar'}


def t(g, m=0, s=0):
    return (DZIEN + dt.timedelta(hours=g, minutes=m, seconds=s)).strftime('%Y-%m-%dT%H:%M:%SZ')


def skrot(x):
    return hashlib.sha256(x.encode()).hexdigest()


def dowody():
    r, D = random.Random(4008), collections.defaultdict(list)
    czas = lambda: t(r.randint(6, 14), r.randint(0, 59), r.randint(0, 59))
    for _ in range(420):
        D['poczta'].append([czas(), r.choice(['biuro@partner.example', 'kadry@firma.example', 'sklep@dostawca.example']), r.choice(LUDZIE), r.choice(['Spotkanie', 'Oferta', 'Grafik']), r.choice(['', '', 'plan.pdf']), 'pass'])
    for _ in range(1500):
        u = r.choice(LUDZIE)
        p = r.choice(['chrome.exe', 'outlook.exe', 'teams.exe', 'excel.exe', 'winword.exe'])
        D['procesy'].append([czas(), KOMP[u], u, 'explorer.exe', p, p, skrot(p)])
        n = r.choice(['intranet.firma.example', 'mapy.example', 'wiadomosci.example', 'dokumenty.example'])
        D['dns'].append([czas(), KOMP[u], n, f'198.51.100.{len(n)}'])
        D['proxy'].append([czas(), KOMP[u], n, 'GET', r.randint(400, 4000), r.randint(2000, 900000)])
    for _ in range(700):
        u = r.choice(LUDZIE)
        D['logowania'].append([czas(), r.choice([KOMP[u], 'SRV-PLIKI']), u, KOMP[u], r.choice(['2', '3']), 'udane' if r.random() > 0.06 else 'nieudane'])
        D['pliki'].append([czas(), 'SRV-PLIKI', u, 'odczyt', f'D:/wspolne/{r.choice(["plan", "cennik", "notatki"])}{r.randint(1, 60)}.docx', r.randint(9000, 900000)])
    D['logowania'].append([t(2, 0), 'SRV-PLIKI', 'svc-kopia', 'SRV-KOPIA', '3', 'udane'])          # zwykła praca konta kopii
    # --- atak ---
    for u in ('anna', 'ewa', 'iza', 'marek', 'olek'):
        D['poczta'].append([t(8, 41, 7), 'faktury@dostawca-platnosci.example', u, 'Korekta faktury 01/2027', 'korekta_faktury.docm', 'fail'])
    zly, pc = skrot('lab-nieszkodliwy-aktualizator'), KOMP['marek']
    P, C2 = D['procesy'], '203.0.113.80'
    P += [[t(8, 57, 12), pc, 'marek', 'outlook.exe', 'winword.exe', 'winword.exe korekta_faktury.docm', skrot('winword.exe')],
          [t(8, 57, 31), pc, 'marek', 'winword.exe', 'powershell.exe', 'powershell.exe -w hidden -enc [usunięto w labie]', skrot('powershell.exe')],
          [t(8, 57, 44), pc, 'marek', 'powershell.exe', 'pdfaktualizator.exe', 'C:/Users/marek/AppData/Roaming/pdfaktualizator.exe', zly],
          [t(8, 58, 2), pc, 'marek', 'pdfaktualizator.exe', 'schtasks.exe', 'schtasks.exe /create /tn AktualizacjaPDF /sc minute /mo 15', skrot('schtasks.exe')],
          [t(10, 12, 40), pc, 'marek', 'pdfaktualizator.exe', 'rundll32.exe', 'odczyt pamięci lsass.exe [szczegóły usunięto]', skrot('rundll32.exe')],
          [t(11, 2, 5), 'SRV-PLIKI', 'svc-kopia', 'cmd.exe', '7z.exe', '7z.exe a C:/Windows/Temp/k.7z D:/klienci', skrot('7z.exe')]]
    D['dns'] += [[t(8, 57, 36), pc, 'pobierz.dokumenty-cdn.example', C2], [t(8, 58, 10), pc, 'api.dokumenty-cdn.example', C2]]
    D['proxy'].append([t(8, 57, 37), pc, 'pobierz.dokumenty-cdn.example', 'GET', 612, 284160])
    k = DZIEN + dt.timedelta(hours=8, minutes=58, seconds=10)
    while k < DZIEN + dt.timedelta(hours=11, minutes=40):
        D['proxy'].append([k.strftime('%Y-%m-%dT%H:%M:%SZ'), pc, 'api.dokumenty-cdn.example', 'POST', 412, 96])
        k += dt.timedelta(seconds=60 + r.randint(-3, 3))
    D['logowania'] += [[t(10, 30, 48), 'SRV-PLIKI', 'svc-kopia', pc, '3', 'nieudane'], [t(10, 31, 15), 'SRV-PLIKI', 'svc-kopia', pc, '3', 'udane']]
    for i in range(312):
        D['pliki'].append([t(10, 40 + i // 20, (i % 20) * 3), 'SRV-PLIKI', 'svc-kopia', 'odczyt', f'D:/klienci/umowa{i:03d}.pdf', r.randint(90000, 250000)])
    D['pliki'].append([t(11, 3, 20), 'SRV-PLIKI', 'svc-kopia', 'utworzenie', 'C:/Windows/Temp/k.7z', 48_300_000])
    for i in range(6):
        D['proxy'].append([t(11, 9 + i), 'SRV-PLIKI', 'wymiana.dokumenty-cdn.example', 'POST', 8_050_000, 120])
    D['pliki'].append([t(11, 16, 2), 'SRV-PLIKI', 'svc-kopia', 'usunięcie', 'C:/Windows/Temp/k.7z', 0])
    return {n: sorted(w) for n, w in D.items()}


PYTANIA = ['Nadawca złej wiadomości?', 'Ile osób ją dostało?', 'Wynik SPF?', 'Na którym komputerze uruchomiono załącznik?', 'O której godzinie (UTC, HH:MM:SS) Word uruchomił PowerShell?', 'Nazwa pobranego programu?',
           'Pierwsze 12 znaków SHA-256 tego programu?', 'Nazwa zaplanowanego zadania?', 'Adres IP serwera napastnika?', 'Nazwa domeny używanej do regularnych połączeń?', 'Mediana odstępu regularnych połączeń w sekundach?', 'O której godzinie odczytano pamięć procesu z hasłami?',
           'Które konto przejęto po drodze?', 'O której godzinie (UTC) konto weszło na serwer plików?', 'Z którego komputera?', 'Ile plików klientów odczytano?', 'Nazwa archiwum?', 'Ile megabajtów wysłano (MB = 1 000 000 B, jedno miejsce po przecinku)?', 'Ile minut minęło od uruchomienia dokumentu do pierwszego wysłania archiwum (pełne minuty)?', 'Czy archiwum usunięto (tak/nie)?']


def rozwiaz(D):
    """Wyłącznie z dowodów, tak jak robi to zdający."""
    ev = {n: [dict(zip(KOLUMNY[n].split(','), map(str, w))) for w in D[n]] for n in D}
    cz = lambda x: dt.datetime.strptime(x, '%Y-%m-%dT%H:%M:%SZ')
    g = lambda x: x[11:19]
    zle = [x for x in ev['poczta'] if x['spf'] == 'fail']
    ps = next(x for x in ev['procesy'] if x['rodzic'] == 'winword.exe')
    pc = ps['host']
    prog = next(x for x in ev['procesy'] if x['rodzic'] == 'powershell.exe' and x['host'] == pc)
    zad = next(x for x in ev['procesy'] if x['proces'] == 'schtasks.exe')
    dom = collections.Counter(x['cel'] for x in ev['proxy'] if x['host'] == pc and x['metoda'] == 'POST').most_common(1)[0][0]
    b = [cz(x['czas']) for x in ev['proxy'] if x['cel'] == dom]
    ls = next(x for x in ev['procesy'] if 'lsass' in x['polecenie'])
    lg = next(x for x in ev['logowania'] if x['zrodlo'] == pc and x['host'] == 'SRV-PLIKI' and x['konto'] not in LUDZIE and x['wynik'] == 'udane')
    od = {x['sciezka'] for x in ev['pliki'] if x['konto'] == lg['konto'] and x['dzialanie'] == 'odczyt' and '/klienci/' in x['sciezka']}
    arch = next(x for x in ev['pliki'] if x['dzialanie'] == 'utworzenie')
    wys = [x for x in ev['proxy'] if x['host'] == 'SRV-PLIKI' and int(x['wyslano']) > 1_000_000]
    start = next(x for x in ev['procesy'] if 'korekta_faktury' in x['polecenie'])
    return [zle[0]['od'], len({x['do'] for x in zle}), zle[0]['spf'], pc, g(ps['czas']), prog['proces'], prog['sha256'][:12], re.search(r'/tn (\S+)', zad['polecenie'])[1], next(x['adres'] for x in ev['dns'] if x['nazwa'] == dom), dom,
            round(st.median((y - x).total_seconds() for x, y in zip(b, b[1:]))), g(ls['czas']), lg['konto'], g(lg['czas']), lg['zrodlo'], len(od), arch['sciezka'].split('/')[-1], round(sum(int(x['wyslano']) for x in wys) / 1e6, 1),
            int((cz(wys[0]['czas']) - cz(start['czas'])).total_seconds() // 60), 'tak' if any(x['dzialanie'] == 'usunięcie' and x['sciezka'] == arch['sciezka'] for x in ev['pliki']) else 'nie']


def norma(x):
    return re.sub(r'\s+|(mb|minut|min|s|utc)$', '', str(x).strip().lower().replace(',', '.'))


def ocen(odp, klucz):
    return [norma(a) == norma(b) for a, b in zip(list(odp) + [''] * 20, klucz)]


CZESCI = {'streszczenie': 2, 'oś czasu': 2, 'ustalenia': 2, 'zasięg': 2, 'zalecenia': 2, 'czego nie wiemy': 2}


def raport(txt):
    m, p = txt.lower(), {}
    for c, w in CZESCI.items():
        r = re.search(rf'^#+ *{c}\s*$(.*?)(?=^#|\Z)', m, re.M | re.S)
        p[c] = w if r and len(r[1].split()) >= 15 else 0
    p['co najmniej 6 godzin na osi czasu'] = 3 if len(set(re.findall(r'\b\d\d:\d\d(?::\d\d)?\b', m))) >= 6 and 'utc' in m else 0
    p['dowody: co najmniej 4 pliki źródłowe'] = 3 if len({n for n in KOLUMNY if f'{n}.csv' in m}) >= 4 else 0
    p['zalecenia mają osobę i termin'] = 2 if len(re.findall(r'(właściciel|odpowiada):.*?termin:', m)) >= 3 else 0
    return p


WZOR = """# Streszczenie
14 stycznia 2027 pracownik otworzył dokument z fałszywej wiadomości. Napastnik przejął konto kopii i wysłał archiwum z umowami klientów. Komputer i konto są odcięte.
# Oś czasu
Wszystkie godziny w UTC. 08:41:07 wiadomość (poczta.csv). 08:57:31 Word uruchamia PowerShell (procesy.csv). 08:58:02 zadanie AktualizacjaPDF. 10:12:40 odczyt pamięci lsass. 10:31:15 logowanie svc-kopia (logowania.csv). 11:03:20 archiwum (pliki.csv). 11:09:00 pierwsze wysłanie (proxy.csv).
# Ustalenia
Wejściem był dokument z makrem od nadawcy bez poprawnego SPF. Program łączył się co minutę z jednym adresem. Hasło konta kopii pochodziło najpewniej z pamięci komputera PC-14.
# Zasięg
Pięć osób dostało wiadomość, jedna ją otworzyła. Zajęty jest PC-14 i SRV-PLIKI. Odczytano 312 umów klientów i wysłano 48,3 MB danych na zewnątrz.
# Zalecenia
Wyłączyć makra z Internetu. Właściciel: Celina, termin: 18 stycznia. Ograniczyć konto kopii do jednego serwera. Właściciel: Darek, termin: 15 stycznia. Alarm na regularne połączenia. Właściciel: Bartek, termin: 22 stycznia.
# Czego nie wiemy
Nie znamy treści archiwum, bo zostało usunięte. Dowody obejmują jeden dzień, więc nie wiemy, czy podobna wiadomość przyszła wcześniej do innych osób w firmie.
"""


def main():
    a = [x for x in sys.argv[1:] if x != '--json']
    D = dowody()
    klucz = rozwiaz(D)
    if not a:
        kat = pathlib.Path(tempfile.mkdtemp(dir=os.environ.get('LAB_TMP')))
        try:
            zapisz(D, kat)
            z = {n: [list(w) for w in csv.reader(open(kat / f'{n}.csv', encoding='utf-8', newline=''))][1:] for n in KOLUMNY}
            W = {'wiersze': {n: len(w) for n, w in D.items()}, 'razem': sum(map(len, D.values())), 'klucz': klucz, 'z_plikow_tak_samo': rozwiaz(z) == klucz, 'wzor_odpowiedzi': sum(ocen(klucz, klucz)),
                 'czesc': sum(ocen(klucz[:14], klucz)), 'raport_wzor': sum(raport(WZOR).values()), 'raport_slaby': sum(raport('# Streszczenie\nHakerzy weszli. Wszystko naprawione.').values())}
        finally:
            shutil.rmtree(kat)
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    elif a[0] == 'przygotuj':
        kat = pathlib.Path(a[1])
        kat.mkdir(parents=True, exist_ok=True)
        zapisz(D, kat)
        print(f'Zapisano 6 plików w {kat}. Czas: 24 godziny. Zacznij od alarmu: 11:40, duży ruch wychodzący z SRV-PLIKI.')
    elif a[0] == 'pytania':
        print('\n'.join(f'{i:2}. {p}' for i, p in enumerate(PYTANIA, 1)))
    elif a[0] == 'sprawdz':
        w = ocen(pathlib.Path(a[1]).read_text(encoding='utf-8').splitlines(), klucz)
        print('\n'.join(f'{i:2}. {"OK" if x else "BRAK"}  {p}' for i, (x, p) in enumerate(zip(w, PYTANIA), 1)) + f'\nWynik {sum(w)}/20 = {sum(w) * 5}%  ({"zaliczone" if sum(w) >= 14 else "jeszcze nie"}, próg 70%)')
    elif a[0] == 'raport':
        p = raport(pathlib.Path(a[1]).read_text(encoding='utf-8'))
        print('\n'.join(f'{w:>2}  {n}' for n, w in p.items()) + f'\nRaport: {sum(p.values())}/20. Program sprawdza budowę. Prawdziwość sprawdź sam.')


def zapisz(D, kat):
    for n, w in D.items():
        with open(kat / f'{n}.csv', 'w', encoding='utf-8', newline='') as f:
            csv.writer(f).writerows([KOLUMNY[n].split(',')] + w)


if __name__ == '__main__':
    main()
