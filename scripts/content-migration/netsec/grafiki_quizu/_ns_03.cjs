module.exports = {
  '01': [
    { plik: 'bajty', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 61, 70, 71, 72, 80], svg: ['warstwy', {
      title: 'Gdzie szukać w 20 bajtach nagłówka?',
      alt: 'Bajt 0 to wersja i długość nagłówka, bajty 2–3 długość pakietu, bajt 8 TTL, bajt 9 protokół, a 12–19 oba adresy.',
      rows: [{ name: 'bajt 0', desc: '45: wersja 4, nagłówek 5 słów po 4 B', tag: '20 B', tone: 'net' }, { name: 'bajty 2–3', desc: '00 3c: długość całego pakietu', tag: '60 B', tone: 'host' }, { name: 'bajt 8', desc: '40: ile routerów jeszcze może minąć', tag: 'TTL 64', tone: 'ok' }, { name: 'bajt 9', desc: '06 TCP, 11 UDP, 01 ICMP, 32 ESP, 2f GRE', tag: 'TCP', tone: 'vio' }, { name: 'bajty 12–15', desc: 'c0 a8 01 0a: nadawca', tag: '192.168.1.10', tone: 'brak' }, { name: 'bajty 16–19', desc: '5d b8 d8 22: odbiorca', tag: '93.184.216.34', tone: 'brak' }],
      note: 'Bajty są zapisane szesnastkowo i licz je od zera.' }] },
    { plik: 'flagi', pytania: [25, 26, 27, 28, 29, 30, 60, 63, 64, 65, 94, 99], svg: ['warstwy', {
      title: 'Bajty 6–7: czy to fragment?',
      alt: 'DF zakazuje cięcia, MF zapowiada kolejną część, a przesunięcie liczone po 8 bajtów mówi, gdzie część zaczyna się w całości.',
      rows: [{ name: '40 00', desc: 'DF: nie wolno ciąć', tag: 'cały pakiet', tone: 'ok' }, { name: '00 00', desc: 'brak flag, początek 0', tag: 'cały pakiet', tone: 'ok' }, { name: '20 00', desc: 'MF, początek 0', tag: 'pierwsza część', tone: 'net' }, { name: '20 b9', desc: 'MF, 185 × 8 = 1480', tag: 'środkowa część', tone: 'host' }, { name: '00 b9', desc: 'bez MF, 185 × 8 = 1480', tag: 'ostatnia część', tone: 'vio' }],
      note: 'Fragment ma MF = 1 albo przesunięcie większe od 0.' }] },
    { plik: 'suma', pytania: [31, 32, 33, 34, 35, 36, 75, 76, 77, 78, 79], svg: ['przeplyw', {
      title: 'Suma kontrolna w czterech krokach',
      alt: 'Dodajesz słowa nagłówka, przeniesienie dodajesz na koniec, odwracasz bity, a odbiorca po zsumowaniu wszystkiego dostaje ffff.',
      steps: [{ code: '2d914', lines: ['suma słów', 'po 16 bitów'], tone: 'net' }, { code: 'd914 + 2', lines: ['przeniesienie', 'wraca na koniec'], tone: 'host' }, { code: '~d916 = 26e9', lines: ['odwrócone bity', 'do nagłówka'], tone: 'vio' }, { code: 'ffff', lines: ['wynik odbiorcy:', 'nagłówek cały'], tone: 'ok' }],
      note: 'Router zmienia TTL, więc poprawia sumę. Danych ona nie chroni.' }] },
    { plik: 'dscp', pytania: [37, 38, 39, 40, 41, 42, 73, 74], svg: ['warstwy', {
      title: 'Drugi bajt: 6 bitów DSCP i 2 bity ECN',
      alt: 'Drugi bajt nagłówka to DSCP pomnożone przez 4 plus ECN, dlatego 46 daje b8.',
      rows: [{ name: '46, ECN 0', desc: '46 × 4 + 0 = 184: głos', tag: 'b8', tone: 'ok' }, { name: '34, ECN 0', desc: '34 × 4 + 0 = 136: wideo', tag: '88', tone: 'net' }, { name: '26, ECN 2', desc: '26 × 4 + 2 = 106: nadawca zna ECN', tag: '6a', tone: 'host' }, { name: '0, ECN 3', desc: '0 × 4 + 3 = 3: router jest przepełniony', tag: '03', tone: 'no' }],
      note: 'Mnożysz przez 4, bo za DSCP są jeszcze dwa bity.' }] },
    { plik: 'klasy', pytania: [43, 44, 45, 46, 47, 48, 49, 50, 86, 87, 88, 89, 90, 91, 92, 93], svg: ['warstwy', {
      title: 'Dawne klasy: granice 128, 192, 224, 240',
      alt: 'Klasa zależała od pierwszych bitów adresu, a od 1993 roku granicę sieci podaje maska zapisana jawnie.',
      rows: [{ name: 'A · 0–127', desc: 'początek 0', tag: '/8', tone: 'net' }, { name: 'B · 128–191', desc: 'początek 10', tag: '/16', tone: 'host' }, { name: 'C · 192–223', desc: 'początek 110', tag: '/24', tone: 'ok' }, { name: 'D · 224–239', desc: 'początek 1110: grupy odbiorców', tag: 'multicast', tone: 'vio' }, { name: 'Dziś: CIDR', desc: 'maska podana jawnie, dowolnej długości', tag: '/22, /27 …', tone: 'brak' }],
      note: '10.1.2.3 może mieć maskę /24. Klasa niczego dziś nie narzuca.' }] },
    { plik: 'dlugosci', pytania: [51, 52, 53, 54, 55, 56, 57, 58, 59, 62, 98], svg: ['warstwy', {
      title: 'Ile danych jest w pakiecie?',
      alt: 'Od Total Length odejmujesz IHL pomnożone przez 4, bo IHL liczy słowa po cztery bajty.',
      rows: [{ name: 'IHL 5, razem 1500', desc: '1500 − 5 × 4', tag: '1480 B', tone: 'ok' }, { name: 'IHL 6, razem 576', desc: '576 − 6 × 4: 4 bajty opcji', tag: '552 B', tone: 'net' }, { name: 'IHL 15, razem 1500', desc: '1500 − 15 × 4: największy nagłówek', tag: '1440 B', tone: 'host' }, { name: 'Częsty błąd', desc: '1500 − 5: słowa wzięte za bajty', tag: '1495', tone: 'no' }],
      note: 'IHL większe niż 5 oznacza opcje. W zwykłym ruchu to rzadkość.' }] },
    { plik: 'ttl', pytania: [66, 67, 68, 69, 95, 96, 100], svg: ['osCzasu', {
      title: 'TTL: każdy router odejmuje jeden',
      alt: 'Pakiet z TTL 2 mija pierwszy router, a drugi odrzuca go i odsyła Time Exceeded.',
      actors: ['Ty', 'Router 1', 'Router 2'],
      steps: [{ who: 0, text: 'TTL 2', tone: 'net' }, { who: 1, text: '2 − 1 = 1, dalej', tone: 'ok' }, { who: 2, text: '1 − 1 = 0, stop', tone: 'no' }, { who: 2, text: 'Time Exceeded', tone: 'host' }],
      note: 'Start: Linux 64, Windows 128. Bez TTL pętla trwałaby bez końca.' }] },
    { plik: 'spoofing', pytania: [83, 84, 85, 97], svg: ['osCzasu', {
      title: 'Fałszywy adres nadawcy',
      alt: 'Serwer odpowiada na adres wpisany w pakiecie, więc odpowiedź trafia do ofiary, chyba że dostawca nadawcy odrzuci taki pakiet.',
      actors: ['Nadawca', 'Serwer UDP', 'Ofiara'],
      steps: [{ who: 0, text: 'podaje adres ofiary', tone: 'no' }, { who: 1, text: 'wysyła odpowiedź', tone: 'host' }, { who: 2, text: 'dostaje cudze dane', tone: 'no' }],
      note: 'Obrona: dostawca przepuszcza tylko własne adresy klienta (BCP 38).' }] },
  ],
  '02': [
    { plik: 'wagi', pytania: [3, 4, 8, 9, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65], svg: ['warstwy', {
      title: 'Liczba dziesiętna jako suma wag',
      alt: 'Od lewej wagi to 128, 64, 32, 16, 8, 4, 2, 1; jedynka znaczy, że waga wchodzi do sumy.',
      rows: [{ name: '77', desc: '64 + 8 + 4 + 1', tag: '01001101', tone: 'net' }, { name: '150', desc: '128 + 16 + 4 + 2', tag: '10010110', tone: 'host' }, { name: '201', desc: '128 + 64 + 8 + 1', tag: '11001001', tone: 'vio' }, { name: '224', desc: '128 + 64 + 32', tag: '11100000', tone: 'ok' }, { name: '255', desc: 'wszystkie osiem wag', tag: '11111111', tone: 'brak' }],
      note: 'Największa waga jest po lewej. Liczba nieparzysta kończy się jedynką.' }] },
    { plik: 'and', pytania: [10, 11, 12, 13, 35, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85], svg: ['warstwy', {
      title: 'AND: maska przepuszcza bity albo je kasuje',
      alt: 'W AND wynik ma jedynkę tylko tam, gdzie obie liczby mają jedynkę, więc 37 AND 248 daje 32.',
      rows: [{ name: '37', desc: '00100101', tag: 'adres', tone: 'net' }, { name: '248', desc: '11111000', tag: 'maska', tone: 'host' }, { name: 'AND = 32', desc: '00100000', tag: 'sieć', tone: 'ok' }, { name: 'OR', desc: 'jedynka, gdy choć jeden bit to 1', tag: 'broadcast', tone: 'vio' }, { name: 'NOT', desc: 'odwraca wszystkie bity: 255 − x', tag: 'wildcard', tone: 'brak' }],
      note: 'Jedynka maski zostawia bit adresu, zero go kasuje.' }] },
    { plik: 'potegi', pytania: [1, 22, 23, 24, 25, 26, 27, 66, 67, 68, 69, 70, 71, 72, 73], svg: ['warstwy', {
      title: 'Ile wartości mieści n bitów?',
      alt: 'Każdy bit podwaja liczbę wartości, a największa wartość jest zawsze o jeden mniejsza.',
      rows: [{ name: '8 bitów · 256', desc: 'oktet, TTL', tag: '0–255', tone: 'net' }, { name: '10 bitów · 1024', desc: 'sieć /22, około tysiąca', tag: '0–1023', tone: 'brak' }, { name: '12 bitów · 4096', desc: 'numer VLAN', tag: '0–4095', tone: 'host' }, { name: '16 bitów · 65 536', desc: 'numer portu, grupa IPv6', tag: '0–65 535', tone: 'ok' }, { name: '24 bity · 16,7 mln', desc: 'sieć /8', tag: '0–16 777 215', tone: 'vio' }, { name: '32 bity · 4,3 mld', desc: 'wszystkie adresy IPv4', tag: 'cały IPv4', tone: 'no' }],
      note: 'Liczba możliwości i największa wartość to dwie różne liczby.' }] },
    { plik: 'hex', pytania: [5, 6, 20, 21, 32, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96], svg: ['warstwy', {
      title: 'Bajt szesnastkowo: dwie czwórki bitów',
      alt: 'Podziel bajt na dwie czwórki bitów i zamień każdą na jedną cyfrę od 0 do F.',
      rows: [{ name: '192', desc: '1100 | 0000 = 12 i 0', tag: 'c0', tone: 'net' }, { name: '168', desc: '1010 | 1000 = 10 i 8', tag: 'a8', tone: 'host' }, { name: '172', desc: '1010 | 1100 = 10 i 12', tag: 'ac', tone: 'vio' }, { name: '127', desc: '0111 | 1111 = 7 i 15', tag: '7f', tone: 'ok' }, { name: '16', desc: '0001 | 0000 = 1 i 0', tag: '10', tone: 'brak' }],
      note: 'A=10, B=11, C=12, D=13, E=14, F=15. W drugą stronę: pierwsza × 16 + druga.' }] },
    { plik: 'java-byte', pytania: [14, 15, 16, 17, 18, 19, 28], svg: ['przeplyw', {
      title: 'Dlaczego Java pokazuje −64 zamiast 192?',
      alt: 'Bajt w Javie ma znak, więc bity 11000000 to minus 64, a operacja & 0xFF przywraca 192.',
      steps: [{ code: '11000000', lines: ['bity w pakiecie', 'są dobre'], tone: 'net' }, { code: '(byte) → −64', lines: ['pierwszy bit', 'znaczy minus'], tone: 'no' }, { code: '& 0xFF', lines: ['zostaje 8 bitów,', 'znak znika'], tone: 'host' }, { code: '192', lines: ['wartość', 'od 0 do 255'], tone: 'ok' }],
      note: 'Przy przesuwaniu używaj >>>, bo >> powiela minus.' }] },
    { plik: 'zapisy', pytania: [29, 30, 31], svg: ['warstwy', {
      title: 'Jeden adres, wiele zapisów',
      alt: 'Ten sam adres 127.0.0.1 można zapisać na kilka sposobów, dlatego filtr musi sprawdzać liczbę, a nie tekst.',
      rows: [{ name: '127.0.0.1', desc: 'zwykły zapis', tag: 'filtr widzi', tone: 'ok' }, { name: '2130706433', desc: 'ta sama wartość jako jedna liczba', tag: 'filtr pomija', tone: 'no' }, { name: '0x7f000001', desc: 'ta sama wartość szesnastkowo', tag: 'filtr pomija', tone: 'no' }, { name: 'InetAddress', desc: 'zamień na adres i sprawdź zakres', tag: 'działa zawsze', tone: 'net' }],
      note: '010.0.0.1 bywa czytane ósemkowo jako 8.0.0.1. Nie dopisuj zer.' }] },
    { plik: 'jedynki-maski', pytania: [34, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Dziewięć możliwych liczb w masce',
      alt: 'Jedynki w masce idą od lewej, więc w jednej liczbie jest od zera do ośmiu jedynek.',
      rows: [{ name: '0 i 128', desc: 'zero lub jedna jedynka', tag: '0 i 1', tone: 'brak' }, { name: '192 i 224', desc: '11000000 i 11100000', tag: '2 i 3', tone: 'net' }, { name: '240 i 248', desc: '11110000 i 11111000', tag: '4 i 5', tone: 'host' }, { name: '252 i 254', desc: '11111100 i 11111110', tag: '6 i 7', tone: 'vio' }, { name: '255', desc: '11111111', tag: '8', tone: 'ok' }],
      note: 'Inna liczba w masce, na przykład 200, to błąd.' }] },
  ],
  '03': [
    { plik: 'decyzja', pytania: [1, 5, 13, 27, 28], svg: ['przeplyw', {
      title: 'Wprost czy przez bramę?',
      alt: 'Host maską liczy sieć swoją i odbiorcy: gdy są równe, wysyła wprost, a gdy różne, do bramy.',
      steps: [{ code: 'moja sieć', lines: ['1.10 AND /24', '= 192.168.1.0'], tone: 'net' }, { code: 'sieć celu', lines: ['2.5 AND /24', '= 192.168.2.0'], tone: 'host' }, { code: 'równe?', lines: ['tak: wprost', 'nie: do bramy'], tone: 'vio' }, { code: 'ramka', lines: ['MAC bramy,', 'IP celu'], tone: 'ok' }],
      note: 'Maski nie ma w pakiecie. Każdy host używa własnej.' }] },
    { plik: 'maska-prefiks', pytania: [2, 3, 4, 12, 17, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 59, 60, 61, 62, 63, 64, 65], svg: ['warstwy', {
      title: 'Prefiks i maska: policz jedynki',
      alt: 'Każde 255 to osiem jedynek, a ostatnia niepełna liczba dodaje resztę prefiksu.',
      rows: [{ name: '255.255.240.0', desc: '8 + 8 + 4', tag: '/20', tone: 'net' }, { name: '255.255.252.0', desc: '8 + 8 + 6', tag: '/22', tone: 'net' }, { name: '255.255.255.128', desc: '8 + 8 + 8 + 1', tag: '/25', tone: 'host' }, { name: '255.255.255.224', desc: '8 + 8 + 8 + 3', tag: '/27', tone: 'host' }, { name: '255.255.255.252', desc: '8 + 8 + 8 + 6', tag: '/30', tone: 'vio' }],
      note: '1→128, 2→192, 3→224, 4→240, 5→248, 6→252, 7→254, 8→255.' }] },
    { plik: 'hosty', pytania: [6, 7, 8, 14, 18, 19, 29, 30, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58], svg: ['warstwy', {
      title: 'Ile miejsc ma podsieć?',
      alt: 'Liczba adresów to dwa do potęgi bitów hosta, a dla hostów odejmujesz adres sieci i broadcast.',
      rows: [{ name: '/22', desc: '2^10 = 1024 adresy, − 2', tag: '1022', tone: 'net' }, { name: '/24', desc: '2^8 = 256 adresów, − 2', tag: '254', tone: 'net' }, { name: '/26', desc: '2^6 = 64 adresy, − 2', tag: '62', tone: 'host' }, { name: '/28', desc: '2^4 = 16 adresów, − 2 (w AWS − 5)', tag: '14 (AWS: 11)', tone: 'vio' }, { name: '/31', desc: '2 adresy, łącze dwóch routerów', tag: '2', tone: 'ok' }],
      note: 'O jeden większy prefiks to połowa adresów.' }] },
    { plik: 'magiczna', pytania: [11, 25, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80], svg: ['przeplyw', {
      title: '10.4.37.200/21 w czterech krokach',
      alt: 'Od 256 odejmujesz liczbę z maski, dostajesz rozmiar paczki i szukasz jej początku nie większego niż adres.',
      steps: [{ code: '/21 → 248', lines: ['niepełna jest', 'trzecia liczba'], tone: 'net' }, { code: '256 − 248 = 8', lines: ['paczki:', '0, 8, 16, 24, 32'], tone: 'host' }, { code: '32 ≤ 37 < 40', lines: ['paczka 37', 'zaczyna się od 32'], tone: 'vio' }, { code: '10.4.32.0', lines: ['czwarta liczba', 'zmienia się na 0'], tone: 'ok' }],
      note: 'Liczby przed niepełną przepisujesz bez zmian.' }] },
    { plik: 'broadcast', pytania: [20, 21, 22, 23, 24, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90], svg: ['warstwy', {
      title: 'Broadcast: następna paczka minus jeden',
      alt: 'Ostatni adres podsieci leży tuż przed początkiem następnej, a liczby po prawej to 255.',
      rows: [{ name: '192.168.1.77/26', desc: '64, następna 128, więc 127', tag: '.1.127', tone: 'net' }, { name: '10.4.37.200/21', desc: '32, następna 40, więc 39 i 255', tag: '.39.255', tone: 'host' }, { name: '10.0.255.1/23', desc: '254, następna 256, więc 255 i 255', tag: '.255.255', tone: 'vio' }, { name: '172.16.0.0/12', desc: '16, następna 32, więc 31 i 255', tag: '172.31.255.255', tone: 'ok' }],
      note: 'W Javie: siec | ~maska. Samo ~maska to wildcard, dla /20 0.0.15.255.' }] },
    { plik: 'ta-sama', pytania: [16, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Czy między adresami biegnie granica?',
      alt: 'Dwa adresy są w jednej podsieci, gdy leżą w tej samej paczce; sama odległość między nimi o niczym nie mówi.',
      rows: [{ name: '.63 i .64, /26', desc: 'granica co 64: 0, 64, 128', tag: 'osobno', tone: 'no' }, { name: '.1 i .6, /30', desc: 'granica co 4: 0, 4, 8', tag: 'osobno', tone: 'no' }, { name: '.5 i .14, /28', desc: 'granica co 16: 0, 16', tag: 'razem', tone: 'ok' }, { name: '4.1 i 7.254, /22', desc: 'granica co 4 w trzeciej liczbie: 4, 8', tag: 'razem', tone: 'ok' }, { name: '0.1 i 15.200, /20', desc: 'granica co 16 w trzeciej liczbie: 0, 16', tag: 'razem', tone: 'ok' }],
      note: 'Gdy hosty mają różne maski, każdy może odpowiedzieć inaczej.' }] },
    { plik: 'reguly', pytania: [9, 10, 15, 26, 31], svg: ['warstwy', {
      title: 'Ile adresów wpuszcza reguła?',
      alt: 'Im mniejszy prefiks w regule, tym więcej adresów wpuszczasz, dlatego dla jednego serwera wpisz /32.',
      rows: [{ name: '10.0.5.17/32', desc: 'dokładnie jeden serwer', tag: '1', tone: 'ok' }, { name: '10.0.5.0/28', desc: 'podsieć aplikacji', tag: '16', tone: 'net' }, { name: '10.0.5.17/16', desc: 'cała sieć 10.0.x.x, mimo 5.17', tag: '65 536', tone: 'host' }, { name: '0.0.0.0/0', desc: 'cały Internet', tag: '4,3 mld', tone: 'no' }],
      note: 'Zbyt szerokie zakresy też się nakładają: VPN i Docker w 172.16.0.0/12.' }] },
  ],
};
