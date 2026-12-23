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
  '04': [
    { plik: 'siec-broadcast', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], svg: ['warstwy', {
      title: 'Sieć i broadcast: gdzie leży adres?',
      alt: 'Znajdujesz paczkę z adresem: jej początek to sieć, a ostatni adres przed następną paczką to broadcast.',
      rows: [{ name: '10.99.99.99/12', desc: '2. liczba co 16: 96 ≤ 99 < 112', tag: '96 – 111', tone: 'net' }, { name: '10.20.37.200/19', desc: '3. liczba co 32: 32 ≤ 37 < 64', tag: '32 – 63', tone: 'host' }, { name: '172.16.45.130/21', desc: '3. liczba co 8: 40 ≤ 45 < 48', tag: '40 – 47', tone: 'host' }, { name: '192.168.1.190/26', desc: '4. liczba co 64: 128 ≤ 190 < 192', tag: '.128 – .191', tone: 'vio' }, { name: '192.168.5.5/30', desc: '4. liczba co 4: 4 ≤ 5 < 8', tag: '.4 – .7', tone: 'ok' }],
      note: 'Zawsze schodź w dół do początku paczki. Nie zaokrąglaj w górę.' }] },
    { plik: 'wildcard', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 77, 78, 79], svg: ['warstwy', {
      title: 'Maska i jej odwrotność',
      alt: 'Wildcard powstaje przez odjęcie każdej liczby maski od 255.',
      rows: [{ name: '/17', desc: '255.255.128.0', tag: '0.0.127.255', tone: 'net' }, { name: '/19', desc: '255.255.224.0', tag: '0.0.31.255', tone: 'net' }, { name: '/22', desc: '255.255.252.0', tag: '0.0.3.255', tone: 'host' }, { name: '/26', desc: '255.255.255.192', tag: '0.0.0.63', tone: 'vio' }, { name: '/29', desc: '255.255.255.248', tag: '0.0.0.7', tone: 'vio' }],
      note: 'Wildcard: 0 znaczy „musi się zgadzać”, 1 „wszystko jedno”.' }] },
    { plik: 'rozmiar', pytania: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 84, 86, 93, 95], svg: ['warstwy', {
      title: 'Najmniejsza podsieć, która wystarczy',
      alt: 'Zwykle odejmujesz dwa adresy, a w AWS pięć, dlatego przy 12 hostach potrzebna jest już sieć /27.',
      rows: [{ name: '/31 · 2 adresy', desc: 'łącze dwóch routerów: 2', tag: 'AWS: nie', tone: 'brak' }, { name: '/28 · 16 adresów', desc: 'zwykle 14 miejsc', tag: 'AWS: 11', tone: 'no' }, { name: '/27 · 32 adresy', desc: 'zwykle 30 miejsc', tag: 'AWS: 27', tone: 'host' }, { name: '/26 · 64 adresy', desc: 'zwykle 62 miejsca', tag: 'AWS: 59', tone: 'host' }, { name: '/24 · 256 adresów', desc: 'zwykle 254 miejsca', tag: 'AWS: 251', tone: 'net' }, { name: '/19 · 8192 adresy', desc: 'zwykle 8190 miejsc, zapas na pody', tag: 'AWS: 8187', tone: 'ok' }],
      note: 'AWS zajmuje pierwsze cztery adresy i ostatni.' }] },
    { plik: 'numer-podsieci', pytania: [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 90], svg: ['przeplyw', {
      title: 'Podsieć numer 5 w 10.20.0.0/16 po /19',
      alt: 'Różnica prefiksów mówi, ile jest podsieci, a numer pomnożony przez rozmiar paczki daje początek podsieci.',
      steps: [{ code: '19 − 16 = 3', lines: ['2 × 2 × 2 =', '8 podsieci'], tone: 'net' }, { code: '256 : 8 = 32', lines: ['paczki co 32', 'w 3. liczbie'], tone: 'host' }, { code: '5 × 32 = 160', lines: ['numery liczysz', 'od zera'], tone: 'vio' }, { code: '10.20.160.0', lines: ['podsieć nr 5,', 'szósta z kolei'], tone: 'ok' }],
      note: 'Terraform: cidrsubnet(blok, 3, 5) liczy dokładnie to samo.' }] },
    { plik: 'agregat', pytania: [69, 70, 71, 72, 91, 92, 96], svg: ['warstwy', {
      title: 'Kiedy sieci da się połączyć w jedną trasę?',
      alt: 'Sieci łączą się w jeden blok, gdy leżą obok siebie i zaczynają się od właściwej granicy.',
      rows: [{ name: '4, 5, 6, 7', desc: '10.1.4.0/24 – 10.1.7.0/24', tag: '/22', tone: 'ok' }, { name: '0, 1', desc: '192.168.0.0/24 i 192.168.1.0/24', tag: '/23', tone: 'ok' }, { name: '1, 2', desc: 'obok siebie, ale 1 nie zaczyna pary', tag: 'osobno', tone: 'host' }, { name: '4 i 9', desc: 'wspólny blok /20 ma 3584 obce adresy', tag: 'nie łącz', tone: 'no' }],
      note: 'Za szeroka trasa ściąga cudzy ruch i go gubi.' }] },
    { plik: 'kolizja', pytania: [73, 74, 75, 76, 83, 87, 88, 89, 97], svg: ['warstwy', {
      title: 'VPN kontra Docker: kto dostanie pakiet?',
      alt: 'Cel 172.17.5.10 pasuje do obu tras, a wygrywa dłuższy prefiks, czyli lokalna sieć Dockera.',
      rows: [{ name: '172.17.0.0/16', desc: 'Docker: zgadza się 16 bitów', tag: 'wygrywa', tone: 'no' }, { name: '172.16.0.0/12', desc: 'VPN: zgadza się 12 bitów', tag: 'przegrywa', tone: 'net' }, { name: '0.0.0.0/0', desc: 'trasa domyślna pasuje zawsze', tag: 'na końcu', tone: 'brak' }],
      note: 'Naprawa: inny zakres dla Dockera w daemon.json, poza siecią firmy.' }] },
    { plik: 'vlsm', pytania: [80, 81, 82, 85, 94, 98, 99, 100], svg: ['przeplyw', {
      title: 'VLSM: zaczynaj od największej',
      alt: 'Największa podsieć dostaje miejsce pierwsza, a kolejne mniejsze wypadają same na dobrych granicach.',
      steps: [{ code: '/25: 0–127', lines: ['biuro,', '100 hostów'], tone: 'net' }, { code: '/26: 128–191', lines: ['magazyn,', '50 hostów'], tone: 'host' }, { code: '/27: 192–223', lines: ['serwery,', '20 hostów'], tone: 'vio' }, { code: '/28, /30', lines: ['224–239,', '240–243'], tone: 'ok' }],
      note: 'Początek dzieli się przez rozmiar. W AWS podsieci później nie zmienisz.' }] },
  ],
  '05': [
    { plik: 'nalezy', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 93, 94], svg: ['przeplyw', {
      title: 'Czy adres należy do podsieci?',
      alt: 'Najpierw muszą się zgadzać wcześniejsze liczby, potem sprawdzasz, czy niepełna liczba mieści się w paczce.',
      steps: [{ code: '/21', lines: ['niepełna jest', 'trzecia liczba'], tone: 'net' }, { code: '100.100 = tak', lines: ['wcześniejsze', 'muszą być równe'], tone: 'host' }, { code: '40 – 47', lines: ['paczka ma', '256 − 248 = 8'], tone: 'vio' }, { code: '46 → tak', lines: ['czwarta liczba', 'bez znaczenia'], tone: 'ok' }],
      note: 'Przykład: 100.100.46.50 i sieć 100.100.40.0/21.' }] },
    { plik: 'kroki', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 95, 96, 98], svg: ['warstwy', {
      title: 'Ściąga: maska, paczka, przykład',
      alt: 'Rozmiar paczki to 256 minus liczba z maski, a broadcast to ostatni adres przed następną paczką.',
      rows: [{ name: '/28 · maska 240', desc: 'co 16 w 4. liczbie: 164 → 160', tag: 'koniec 175', tone: 'net' }, { name: '/25 · maska 128', desc: 'co 128 w 4. liczbie: 138 → 128', tag: 'koniec 255', tone: 'net' }, { name: '/23 · maska 254', desc: 'co 2 w 3. liczbie: 109 → 108', tag: '109.255', tone: 'host' }, { name: '/21 · maska 248', desc: 'co 8 w 3. liczbie: 182 → 176', tag: '183.255', tone: 'host' }, { name: '/17 · maska 128', desc: 'co 128 w 3. liczbie: 5 → 0', tag: '127.255', tone: 'vio' }],
      note: 'Broadcast to początek następnej paczki minus jeden.' }] },
    { plik: 'rozmiary', pytania: [45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56], svg: ['warstwy', {
      title: 'Ile hostów się zmieści?',
      alt: 'Każda następna większa sieć mieści mniej więcej dwa razy więcej hostów niż poprzednia.',
      rows: [{ name: '/28', desc: '16 − 2', tag: '14', tone: 'net' }, { name: '/27', desc: '32 − 2', tag: '30', tone: 'net' }, { name: '/26', desc: '64 − 2', tag: '62', tone: 'net' }, { name: '/25', desc: '128 − 2: tu wejdzie 100', tag: '126', tone: 'host' }, { name: '/23', desc: '512 − 2: tu wejdzie 300', tag: '510', tone: 'host' }, { name: '/22', desc: '1024 − 2: tu wejdzie 700', tag: '1022', tone: 'vio' }, { name: '/20', desc: '4096 − 2: tu wejdzie 2500', tag: '4094', tone: 'vio' }],
      note: 'Wybierz pierwszą, w której się mieścisz.' }] },
    { plik: 'nakladanie', pytania: [57, 58, 59, 60, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Dwa bloki: w środku albo osobno',
      alt: 'Bloki CIDR nigdy nie zachodzą na siebie częściowo: jeden leży w drugim albo są rozłączne.',
      rows: [{ name: '10.20.64.0/18', desc: 'sięga od 64 do 127', tag: 'większy blok', tone: 'net' }, { name: '10.20.100.0/22', desc: 'od 100 do 103: w środku', tag: 'nakłada się', tone: 'no' }, { name: '10.20.128.0/22', desc: 'od 128: zaraz za końcem', tag: 'osobno', tone: 'ok' }, { name: '172.16.0.0/12', desc: 'sięga od 172.16 do 172.31', tag: 'większy blok', tone: 'net' }, { name: '172.31.255.0/24', desc: 'sam koniec, ale w środku', tag: 'nakłada się', tone: 'no' }, { name: '172.32.0.0/16', desc: 'zaraz za końcem', tag: 'osobno', tone: 'ok' }],
      note: 'Policz koniec większego bloku i porównaj z początkiem mniejszego.' }] },
    { plik: 'numer', pytania: [65, 66, 67, 68, 69, 70, 71, 72], svg: ['przeplyw', {
      title: 'Podsieć numer 7 z 10.20.0.0/16 po /20',
      alt: 'Numer liczony od zera mnożysz przez rozmiar paczki i dodajesz do początku bloku.',
      steps: [{ code: '/20', lines: ['paczki co 16', 'w 3. liczbie'], tone: 'net' }, { code: '7 × 16 = 112', lines: ['numer 0 zaczyna', 'się od 0'], tone: 'host' }, { code: '0 + 112', lines: ['dodaj do', 'początku bloku'], tone: 'vio' }, { code: '10.20.112.0', lines: ['następna, nr 8:', 'od 128'], tone: 'ok' }],
      note: 'Gdy wynik przekracza 255, przechodzi na liczbę wcześniejszą.' }] },
    { plik: 'wspolny-blok', pytania: [73, 74, 75, 76, 77, 78, 79, 80], svg: ['warstwy', {
      title: 'Jeden blok zamiast kilku sieci',
      alt: 'Najmniejszy wspólny blok musi objąć wszystkie sieci i zaczynać się od swojej granicy.',
      rows: [{ name: '8, 9, 10, 11', desc: 'cztery /24, 8 dzieli się przez 4', tag: '/22', tone: 'ok' }, { name: '16 i 24, po /21', desc: '16 dzieli się przez 16', tag: '/20', tone: 'ok' }, { name: '10.1 i 10.2', desc: 'razem z obcymi 10.0 i 10.3', tag: '/14', tone: 'host' }, { name: '4 i 8, po /22', desc: '8 zaczyna nowy /21, więc od 0 do 15', tag: '/20', tone: 'host' }],
      note: 'Zielone pasują dokładnie. W pomarańczowych są adresy spoza listy.' }] },
    { plik: 'ipv6', pytania: [81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 99, 100], svg: ['warstwy', {
      title: 'IPv6: numer podsieci w czwartej grupie',
      alt: 'W IPv6 każda cyfra szesnastkowa to cztery bity, a między /48 i /64 cała czwarta grupa jest numerem podsieci.',
      rows: [{ name: '2001:db8:77::/48', desc: '65 536 sieci: 0000 – ffff', tag: 'cztery cyfry', tone: 'net' }, { name: '/56', desc: '256 sieci, zostają dwie cyfry', tag: 'np. ab00 – abff', tone: 'host' }, { name: '/60', desc: '16 sieci, zostaje jedna cyfra', tag: 'np. abc0 – abcf', tone: 'vio' }, { name: 'sieć nr 42', desc: '42 = 2 × 16 + 10, czyli 2a', tag: '77:2a::/64', tone: 'ok' }, { name: ':: tylko raz', desc: '2001:db8:0:0:1:0:0:ff', tag: '…db8::1:0:0:ff', tone: 'brak' }],
      note: 'Sieć LAN to zawsze /64. Numer zapisz szesnastkowo.' }] },
  ],
  '06': [
    { plik: 'prywatne', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 38, 43, 44, 57, 77, 99], svg: ['warstwy', {
      title: 'Trzy zakresy prywatne i ich granice',
      alt: 'Prywatne są 10.x, 172.16 do 172.31 oraz 192.168.x; adresy tuż obok tych granic są już publiczne.',
      rows: [{ name: '10.0.0.0/8', desc: '10.0.0.0 – 10.255.255.255', tag: 'prywatny', tone: 'net' }, { name: '172.16.0.0/12', desc: '172.16.0.0 – 172.31.255.255', tag: 'prywatny', tone: 'net' }, { name: '192.168.0.0/16', desc: '192.168.0.0 – 192.168.255.255', tag: 'prywatny', tone: 'net' }, { name: '172.15 i 172.32', desc: 'tuż przed i tuż za zakresem', tag: 'publiczny', tone: 'host' }, { name: '11.0 i 192.169', desc: 'tuż za zakresem', tag: 'publiczny', tone: 'host' }],
      note: 'W Javie: isSiteLocalAddress(). Do Internetu prowadzi NAT.' }] },
    { plik: 'lokalne', pytania: [10, 11, 12, 13, 14, 15, 39, 40, 58, 60, 78, 93], svg: ['warstwy', {
      title: 'Adresy, które nie wychodzą daleko',
      alt: 'Loopback zostaje w komputerze, a link-local na jednym łączu, także adres metadanych chmury.',
      rows: [{ name: '127.0.0.0/8', desc: 'sam komputer, nie tylko 127.0.0.1', tag: 'loopback', tone: 'net' }, { name: '169.254.0.0/16', desc: 'jedno łącze: nie było odpowiedzi DHCP', tag: 'link-local', tone: 'host' }, { name: '169.254.169.254', desc: 'ten sam zakres, dane maszyny w chmurze', tag: 'metadane', tone: 'no' }, { name: '0.0.0.0', desc: 'nadawca, który nie ma jeszcze adresu', tag: 'DHCP', tone: 'vio' }, { name: '126 · 128 · 169.255', desc: 'tuż obok zakresów specjalnych', tag: 'publiczny', tone: 'brak' }],
      note: '169.254 na laptopie? Sprawdź kabel, VLAN i serwer DHCP.' }] },
    { plik: 'inne-zakresy', pytania: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 41, 42, 61, 83, 88, 89, 95, 96, 97, 98], svg: ['warstwy', {
      title: 'Pozostałe zakresy specjalne IPv4',
      alt: 'Każdy zakres specjalny ma własne zadanie, a adresy tuż za jego końcem są zwykłymi adresami publicznymi.',
      rows: [{ name: '100.64 – 100.127', desc: 'między klientem a operatorem', tag: 'CGNAT', tone: 'host' }, { name: '192.0.2 · 198.51.100', desc: 'oraz 203.0.113: do przykładów', tag: 'dokumentacja', tone: 'net' }, { name: '198.18 – 198.19', desc: 'testy wydajności urządzeń', tag: 'benchmark', tone: 'brak' }, { name: '224 – 239', desc: 'grupy odbiorców: OSPF, mDNS', tag: 'multicast', tone: 'vio' }, { name: '240 – 255', desc: 'zarezerwowane, na końcu broadcast', tag: 'nie używać', tone: 'no' }, { name: '0.0.0.0/8', desc: '„ta sieć”', tag: 'nie używać', tone: 'no' }],
      note: 'Pakiet z Internetu z takim nadawcą to bogon: odrzuć go.' }] },
    { plik: 'ipv6-typy', pytania: [45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 79, 80, 84, 85, 86, 87], svg: ['warstwy', {
      title: 'IPv6: rodzaj adresu widać na początku',
      alt: 'Pierwsze cyfry adresu IPv6 mówią, czy jest globalny, prywatny, lokalny na łączu, czy grupowy.',
      rows: [{ name: '2… lub 3…', desc: 'działa w całym Internecie', tag: 'globalny', tone: 'ok' }, { name: '2001:db8…', desc: 'wyjątek: tylko do przykładów', tag: 'dokumentacja', tone: 'brak' }, { name: 'fd…', desc: 'wewnątrz firmy, jak 10.x', tag: 'ULA', tone: 'net' }, { name: 'fe80…', desc: 'tylko na jednym łączu, ma go każda karta', tag: 'link-local', tone: 'host' }, { name: 'ff…', desc: 'grupa odbiorców', tag: 'multicast', tone: 'vio' }, { name: '::1 i ::', desc: 'ten komputer oraz „brak adresu”', tag: 'specjalne', tone: 'brak' }, { name: '::ffff:a.b.c.d', desc: 'adres IPv4 zapisany jako IPv6', tag: 'mapowany', tone: 'no' }],
      note: 'Zanim porównasz adresy, zamień tekst na InetAddress.' }] },
    { plik: 'nasluch', pytania: [62, 63, 64, 65, 66, 67, 90, 91, 92], svg: ['warstwy', {
      title: 'Kto dosięgnie usługi?',
      alt: 'O dostępności decyduje adres nasłuchu: 127.0.0.1 widzi tylko ten sam komputer, a 0.0.0.0 cała sieć.',
      rows: [{ name: 'Host: 127.0.0.1', desc: 'tylko programy na tym komputerze', tag: 'ja', tone: 'ok' }, { name: 'Host: 0.0.0.0', desc: 'wszystkie karty, także LAN', tag: 'cała sieć', tone: 'host' }, { name: 'Kontener: 127.0.0.1', desc: 'słucha w środku, port z -p nie trafi', tag: 'nikt', tone: 'no' }, { name: '-p 8080:8080', desc: 'w kontenerze 0.0.0.0', tag: 'cała sieć', tone: 'host' }, { name: '-p 127.0.0.1:8080:8080', desc: 'w kontenerze 0.0.0.0', tag: 'ja', tone: 'ok' }],
      note: 'Sprawdzisz to przez ss -ltnp. Port z -p może ominąć UFW.' }] },
    { plik: 'ssrf', pytania: [59, 68, 69, 70, 71, 72, 73, 74, 75, 76, 100], svg: ['osCzasu', {
      title: 'SSRF: serwer pobiera cudzy adres',
      alt: 'Napastnik podaje adres wewnętrzny, serwer go pobiera i oddaje klucze, dlatego adres trzeba sprawdzić przed połączeniem.',
      actors: ['Napastnik', 'Aplikacja', 'Metadane'],
      steps: [{ who: 0, text: 'podaje adres URL', tone: 'no' }, { who: 1, text: 'pobiera go', tone: 'host' }, { who: 2, text: 'oddaje klucze', tone: 'no' }, { who: 1, text: 'zwraca je dalej', tone: 'host' }],
      note: 'Obrona: lista dozwolonych, sprawdzony adres, bez przekierowań, IMDSv2.' }] },
    { plik: 'cgnat', pytania: [81, 82], svg: ['warstwy', {
      title: 'CGNAT: wielu klientów, jeden adres',
      alt: 'Operator zamienia adresy wielu klientów na jeden publiczny, więc rozróżnia ich dopiero port i czas.',
      rows: [{ name: 'klient A: 100.64.1.7', desc: 'serwer widzi 203.0.113.5, port 40001', tag: 'ten sam adres', tone: 'net' }, { name: 'klient B: 100.64.9.3', desc: 'serwer widzi 203.0.113.5, port 40002', tag: 'ten sam adres', tone: 'host' }, { name: 'sam adres w logu', desc: 'pasuje do setek osób', tag: 'za mało', tone: 'no' }, { name: 'adres, port i czas', desc: 'operator wskaże jednego klienta', tag: 'wystarczy', tone: 'ok' }],
      note: 'Blokada adresu zatrzyma wszystkich. Limituj raczej konto.' }] },
  ],
  '07': [
    { plik: 'router', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], svg: ['warstwy', {
      title: 'Która trasa z tablicy routera?',
      alt: 'Każda trasa obejmuje pewien zakres adresów; gdy pasuje kilka, wygrywa ta z najdłuższym prefiksem.',
      rows: [{ name: '10.20.30.128/25', desc: '10.20.30.128 – 10.20.30.255', tag: 'eth4', tone: 'ok' }, { name: '10.20.30.0/24', desc: 'reszta 10.20.30.x: od 0 do 127', tag: 'eth3', tone: 'net' }, { name: '10.20.0.0/16', desc: 'reszta 10.20.x.x', tag: 'eth2', tone: 'host' }, { name: '10.0.0.0/8', desc: 'reszta 10.x.x.x', tag: 'eth1', tone: 'vio' }, { name: '192.168.50.0/24', desc: 'dwie trasy: wygrywa metryka 10, nie 30', tag: 'eth5', tone: 'ok' }, { name: '192.168.0.0/16', desc: 'reszta 192.168.x.x', tag: 'eth1', tone: 'host' }, { name: 'default (/0)', desc: 'wszystko inne, np. 11.0.0.1', tag: 'wan0', tone: 'brak' }],
      note: 'Sprawdzaj od najdłuższego prefiksu do najkrótszego.' }] },
    { plik: 'laptop', pytania: [13, 14, 15, 16, 17, 18, 19, 20], svg: ['warstwy', {
      title: 'Laptop z Dockerem i VPN',
      alt: 'Trasa VPN 172.16.0.0/12 jest szersza niż sieci Dockera /16, więc im nie przeszkadza.',
      rows: [{ name: '10.8.0.0/24', desc: 'brama i klienci VPN, bez „via”', tag: 'tun0', tone: 'ok' }, { name: '192.168.1.0/24', desc: 'sieć domowa', tag: 'wlan0', tone: 'net' }, { name: '172.17.0.0/16', desc: 'domyślna sieć Dockera', tag: 'docker0', tone: 'host' }, { name: '172.18.0.0/16', desc: 'sieć z Compose', tag: 'br-3f1c', tone: 'host' }, { name: '172.16.0.0/12', desc: 'firma: reszta 172.16 – 172.31', tag: 'tun0', tone: 'ok' }, { name: '10.0.0.0/8', desc: 'firma: reszta 10.x', tag: 'tun0', tone: 'ok' }, { name: 'default (/0)', desc: 'Internet, także 192.168.2.x', tag: 'wlan0', tone: 'brak' }],
      note: 'Sprawdzaj od góry. Pierwsza trasa, w której jest adres, wygrywa.' }] },
    { plik: 'konflikt', pytania: [21, 22, 23, 24, 25, 26, 57, 58, 59], svg: ['warstwy', {
      title: 'VPN zabiera połowę sieci Dockera',
      alt: 'Trasa VPN /17 jest dłuższa niż /16 Dockera, więc adresy 172.18.0.0–172.18.127.255 trafiają do tunelu.',
      rows: [{ name: '172.18.0.0/17', desc: '172.18.0.0 – 172.18.127.255', tag: 'tunel VPN', tone: 'no' }, { name: '172.18.0.0/16', desc: 'zostaje 172.18.128.0 – 172.18.255.255', tag: 'Docker', tone: 'host' }, { name: '172.17.0.0/16', desc: 'bez konfliktu', tag: 'Docker', tone: 'host' }, { name: '0.0.0.0/1', desc: 'reszta adresów 0 – 127', tag: 'tunel VPN', tone: 'vio' }, { name: '128.0.0.0/1', desc: 'reszta adresów 128 – 255', tag: 'tunel VPN', tone: 'vio' }, { name: 'default (/0)', desc: 'nieużywana, bo /1 jest dłuższe', tag: 'wlan0', tone: 'brak' }],
      note: 'Trwała naprawa: inne adresy dla Dockera, a nie inna metryka.' }] },
    { plik: 'przyklad', pytania: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42], svg: ['warstwy', {
      title: 'Trasy jedna w drugiej',
      alt: 'Im dłuższy prefiks, tym mniejszy zakres; wygrywa najmniejszy zakres, w którym mieści się adres.',
      rows: [{ name: '10.75.168.0/23', desc: '168.0 – 169.255, metryka 900', tag: 'sprawdź 1.', tone: 'ok' }, { name: '10.75.168.0/21', desc: '168.0 – 175.255, metryka 500', tag: 'sprawdź 2.', tone: 'net' }, { name: '10.75.160.0/19', desc: '160.0 – 191.255, metryka 10', tag: 'sprawdź 3.', tone: 'host' }, { name: 'default (/0)', desc: 'każdy adres', tag: 'na końcu', tone: 'brak' }],
      note: '10.75.168.1 → /23, 10.75.175.9 → /21, 10.75.190.1 → /19, 10.76.0.5 → default.' }] },
    { plik: 'kolejnosc', pytania: [43, 44, 45, 48, 88, 91, 92, 95], svg: ['przeplyw', {
      title: 'Co po kolei decyduje o trasie?',
      alt: 'Najpierw liczy się najdłuższy prefiks, metryka rozstrzyga tylko remis, a przy pełnym remisie ruch dzieli się na kilka tras.',
      steps: [{ code: '1. pasuje?', lines: ['adres mieści się', 'w prefiksie'], tone: 'brak' }, { code: '2. prefiks', lines: ['najdłuższy', 'wygrywa'], tone: 'ok' }, { code: '3. metryka', lines: ['tylko przy remisie,', 'niższa wygrywa'], tone: 'net' }, { code: '4. ECMP', lines: ['pełny remis:', 'podział ruchu'], tone: 'vio' }],
      note: '/24 z metryką 1000 wygra z /16 z metryką 1.' }] },
    { plik: 'wpis', pytania: [46, 49, 50, 51, 52, 72, 86], svg: ['warstwy', {
      title: 'Jak czytać wpis z ip route?',
      alt: 'Najważniejsze jest via: gdy jest, host pyta przez ARP o bramę, a gdy go nie ma, pyta o sam cel.',
      rows: [{ name: 'via 10.8.0.1', desc: 'idź przez bramę; ARP pyta o bramę', tag: 'brama', tone: 'net' }, { name: 'brak via, scope link', desc: 'sieć tuż za kartą; ARP pyta o cel', tag: 'bez bramy', tone: 'ok' }, { name: 'proto kernel', desc: 'jądro dodało ją po nadaniu adresu', tag: 'skąd', tone: 'brak' }, { name: 'src 172.17.0.1', desc: 'ten adres będzie nadawcą', tag: 'nadawca', tone: 'vio' }, { name: 'linkdown', desc: 'karta nie ma teraz łącza', tag: 'uwaga', tone: 'no' }],
      note: 'Jeden konkretny cel sprawdzisz przez ip route get.' }] },
    { plik: 'split-full', pytania: [53, 54, 55, 56, 85, 87], svg: ['warstwy', {
      title: 'Split tunnel czy full tunnel?',
      alt: 'W split tunnel tunelem idzie tylko ruch do firmy, a w full tunnel dwie trasy /1 przejmują cały Internet.',
      rows: [{ name: 'Split: 10.0.0.0/8', desc: 'tylko sieci firmy', tag: 'tunel', tone: 'ok' }, { name: 'Split: default', desc: 'Internet zwykłą drogą, bez filtrów firmy', tag: 'Wi-Fi', tone: 'host' }, { name: 'Full: dwie trasy /1', desc: 'cały IPv4, stara default zostaje', tag: 'tunel', tone: 'ok' }, { name: 'Full: serwer VPN /32', desc: 'sam tunel musi iść poza tunelem', tag: 'Wi-Fi', tone: 'net' }, { name: 'IPv6 bez trasy VPN', desc: 'wyciek poza tunel', tag: 'Wi-Fi', tone: 'no' }],
      note: 'Trasy /1 bez firmowego VPN to sygnał alarmowy.' }] },
    { plik: 'tabele', pytania: [60, 61, 62, 93, 94], svg: ['przeplyw', {
      title: 'Najpierw reguła, potem tabela',
      alt: 'Reguły ip rule wskazują tabelę, więc samo ip route, które pokazuje tylko main, może nie mówić całej prawdy.',
      steps: [{ code: 'ip rule', lines: ['która tabela', 'dla pakietu?'], tone: 'net' }, { code: 'local', lines: ['własne adresy', 'hosta'], tone: 'brak' }, { code: '51820', lines: ['tabela VPN:', 'trasa przez wg0'], tone: 'ok' }, { code: 'main', lines: ['tylko tu zagląda', 'samo ip route'], tone: 'host' }],
      note: 'Wszystko pokaże ip route show table all.' }] },
    { plik: 'objawy', pytania: [47, 65, 75, 81, 82, 97, 98], svg: ['warstwy', {
      title: 'Komunikat mówi, gdzie szukać',
      alt: 'Natychmiastowy błąd oznacza brak trasy, a błąd po kilku sekundach oznacza, że następny skok nie odpowiada na ARP.',
      rows: [{ name: 'Network unreachable', desc: 'od razu: żadna trasa nie pasuje', tag: 'brak trasy', tone: 'no' }, { name: 'Host Unreachable', desc: 'po chwili: trasa jest, sąsiad milczy', tag: 'brak ARP', tone: 'host' }, { name: 'invalid gateway', desc: 'brama poza siecią karty', tag: 'zły adres', tone: 'vio' }, { name: 'File exists', desc: 'taka trasa już jest: użyj replace', tag: 'powtórka', tone: 'net' }, { name: 'tylko z włączonym VPN', desc: 'porównaj ip route get z VPN i bez', tag: 'trasy VPN', tone: 'host' }],
      note: 'W Windows zamiast ip route get użyj Find-NetRoute.' }] },
    { plik: 'powrot', pytania: [66, 67], svg: ['osCzasu', {
      title: 'Odpowiedź sama szuka drogi',
      alt: 'Pytanie i odpowiedź mają osobne decyzje o trasie, więc odpowiedź może wyjść inną kartą i zostać odrzucona.',
      actors: ['Klient', 'Serwer: eth1', 'Serwer: eth0'],
      steps: [{ who: 0, text: 'wysyła pytanie', tone: 'net' }, { who: 1, text: 'odbiera je', tone: 'ok' }, { who: 2, text: 'odpowiada tędy', tone: 'no' }],
      note: 'Naprawa: ip rule add from <adres eth1> table <n>.' }] },
    { plik: 'ecmp', pytania: [63, 64, 76], svg: ['warstwy', {
      title: 'ECMP dzieli połączenia, nie pakiety',
      alt: 'Pakiety jednego połączenia idą jedną drogą, a różne połączenia mogą iść różnymi drogami.',
      rows: [{ name: 'połączenie A', desc: 'wszystkie pakiety', tag: 'droga 1', tone: 'net' }, { name: 'połączenie B', desc: 'wszystkie pakiety', tag: 'droga 2', tone: 'ok' }, { name: 'połączenie C', desc: 'skrót wypadł jak dla A', tag: 'droga 1', tone: 'net' }, { name: 'zmiana liczby dróg', desc: 'część połączeń przeskakuje', tag: 'ryzyko', tone: 'no' }],
      note: 'Dwa łącza do Internetu mają różne adresy, więc przeskok zrywa sesję.' }] },
    { plik: 'vpc', pytania: [70, 71, 89, 90], svg: ['warstwy', {
      title: 'O podsieci w AWS decyduje jej tablica',
      alt: 'Podsieć jest publiczna, gdy trasa domyślna prowadzi do Internet Gateway, a prywatna, gdy do NAT Gateway albo jej nie ma.',
      rows: [{ name: 'CIDR sieci VPC', desc: 'ruch wewnątrz, zawsze obecna', tag: 'local', tone: 'net' }, { name: '0.0.0.0/0 → IGW', desc: 'ruch w obie strony', tag: 'publiczna', tone: 'host' }, { name: '0.0.0.0/0 → NAT', desc: 'tylko połączenia na zewnątrz', tag: 'prywatna', tone: 'ok' }, { name: 'adresy S3 → endpoint', desc: 'bez Internetu i bez NAT', tag: 'prywatna', tone: 'ok' }],
      note: 'Tu też wygrywa najdłuższy prefiks.' }] },
  ],
  '08': [
    { plik: 'dystans', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 46, 47, 52, 53], svg: ['warstwy', {
      title: 'Komu router ufa bardziej?',
      alt: 'Im niższy dystans administracyjny, tym większe zaufanie do źródła trasy.',
      rows: [{ name: 'connected', desc: 'sieć na własnej karcie', tag: '0', tone: 'ok' }, { name: 'static', desc: 'wpis administratora', tag: '1', tone: 'ok' }, { name: 'eBGP', desc: 'od innej firmy, np. operatora', tag: '20', tone: 'net' }, { name: 'EIGRP własny', desc: 'trasa zewnętrzna EIGRP ma 170', tag: '90', tone: 'net' }, { name: 'OSPF', desc: 'IS-IS tuż za nim: 115', tag: '110', tone: 'host' }, { name: 'RIP', desc: 'zna tylko liczbę routerów', tag: '120', tone: 'host' }, { name: 'iBGP', desc: 'BGP wewnątrz firmy', tag: '200', tone: 'vio' }, { name: 'nieosiągalna', desc: 'nigdy nieużywana', tag: '255', tone: 'no' }],
      note: 'Metryki porównuje się tylko w obrębie jednego protokołu.' }] },
    { plik: 'kolejnosc', pytania: [45, 94], svg: ['przeplyw', {
      title: 'Prefiks, dystans, metryka',
      alt: 'Dystans porównuje się tylko dla tej samej sieci, więc /24 z OSPF wygrywa z /16 wpisanym ręcznie.',
      steps: [{ code: '10.9.5.7', lines: ['cel', 'pakietu'], tone: 'brak' }, { code: '1. prefiks', lines: ['/24 wygrywa', 'z /16'], tone: 'ok' }, { code: '2. dystans', lines: ['ta sama sieć,', 'różne źródła'], tone: 'net' }, { code: '3. metryka', lines: ['ta sama sieć,', 'jeden protokół'], tone: 'vio' }],
      note: 'Tu wybór kończy się na kroku 1, więc AD nie ma znaczenia.' }] },
    { plik: 'zapas', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 48, 54, 61, 95, 100], svg: ['warstwy', {
      title: 'Jaki dystans dla trasy zapasowej?',
      alt: 'Zapasowy statyk musi mieć dystans większy niż trasa główna, bo inaczej wygra z nią albo będzie działał razem z nią.',
      rows: [{ name: 'mniejszy niż główna', desc: 'zapas wygrywa zawsze, np. drogie LTE', tag: 'źle', tone: 'no' }, { name: 'taki sam', desc: 'obie działają naraz (dwa statyki)', tag: 'podział ruchu', tone: 'host' }, { name: 'większy', desc: 'czeka, aż główna zniknie', tag: 'dobrze', tone: 'ok' }, { name: '255', desc: 'nie wejdzie nigdy', tag: 'źle', tone: 'no' }, { name: 'Linux', desc: 'zamiast dystansu wyższa metryka', tag: 'to samo', tone: 'net' }],
      note: 'Dla static 2+, eBGP 21+, EIGRP 91+, OSPF 111+, RIP 121+, iBGP 201+.' }] },
    { plik: 'awaria', pytania: [39, 40, 41, 42, 43, 44], svg: ['warstwy', {
      title: 'Kto wchodzi po awarii?',
      alt: 'Po awarii interfejsu odpadają jego trasy i wygrywa następne źródło w kolejności dystansu.',
      rows: [{ name: '10.50.0.0/16', desc: 'static (1) przez Gi0/2, potem OSPF (110) przez Gi0/1', tag: '2 źródła', tone: 'net' }, { name: '10.60.0.0/16', desc: 'OSPF (110) przez Gi0/1, potem static (130) przez Gi0/2', tag: '2 źródła', tone: 'ok' }, { name: '0.0.0.0/0', desc: 'eBGP (20) przez Gi0/0, potem static (210) przez Gi0/3', tag: '2 źródła', tone: 'vio' }, { name: '10.70.0.0/16', desc: 'RIP (120) przez Gi0/4, potem iBGP (200) przez Gi0/5', tag: '2 źródła', tone: 'host' }, { name: 'padły oba interfejsy', desc: 'nie ma już kandydata', tag: 'brak trasy', tone: 'no' }],
      note: 'W zapisie [110/20] pierwsza liczba to dystans, druga to metryka.' }] },
    { plik: 'za-sasiadem', pytania: [49, 50, 51, 96], svg: ['przeplyw', {
      title: 'Statyk nie widzi awarii za sąsiadem',
      alt: 'Łącze do sąsiada działa, więc trasa zostaje, choć pakiety giną dalej; wykryje to dopiero sonda IP SLA.',
      steps: [{ code: 'Twój router', lines: ['łącze sprawne,', 'trasa zostaje'], tone: 'net' }, { code: 'sąsiad', lines: ['odbiera pakiety,', 'sam działa'], tone: 'ok' }, { code: 'awaria', lines: ['tu pakiety', 'przepadają'], tone: 'no' }, { code: 'cel sondy', lines: ['brak odpowiedzi:', 'usuń trasę'], tone: 'host' }],
      note: 'Sondę wysyłaj zawsze głównym łączem, przez trasę /32.' }] },
    { plik: 'nastepny-skok', pytania: [55, 56, 57, 58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Trzy sposoby zapisania trasy',
      alt: 'Trasa może podawać następny skok, sam interfejs albo jedno i drugie; dla adresów fe80 potrzebne są oba.',
      rows: [{ name: 'tylko następny skok', desc: 'router sam szuka, którą kartą', tag: 'zwykle dobre', tone: 'ok' }, { name: 'tylko interfejs', desc: 'na Ethernecie ARP o każdy cel', tag: 'łącza P2P', tone: 'host' }, { name: 'interfejs i skok', desc: 'nie trzeba szukać, konieczne przy fe80', tag: 'pełna', tone: 'net' }, { name: 'skok nieosiągalny', desc: 'trasa nie wejdzie do tablicy', tag: 'nie działa', tone: 'no' }],
      note: 'Trasa domyślna to 0.0.0.0/0, a do jednego hosta /32.' }] },
    { plik: 'rib-fib', pytania: [62, 63, 64, 65, 66], svg: ['przeplyw', {
      title: 'Od wielu źródeł do jednej tablicy',
      alt: 'RIB zbiera trasy i wybiera zwycięzcę ze znakiem >, a FIB z gwiazdką to trasy naprawdę używane.',
      steps: [{ code: 'źródła', lines: ['statyki, OSPF,', 'BGP, własne sieci'], tone: 'brak' }, { code: 'RIB', lines: ['wszystkie znane', 'trasy'], tone: 'net' }, { code: 'znak >', lines: ['najlepsza', 'dla tej sieci'], tone: 'host' }, { code: 'znak *', lines: ['FIB: tędy idą', 'pakiety'], tone: 'ok' }],
      note: 'Linia z samym S to zapas, który czeka.' }] },
    { plik: 'blackhole', pytania: [67, 68, 69, 70, 80, 99], svg: ['warstwy', {
      title: 'Po co trasa donikąd?',
      alt: 'Trasa do Null0 wyrzuca pakiety, które nie pasują do żadnej dokładniejszej trasy.',
      rows: [{ name: '10.0.1.0/24', desc: 'istniejąca podsieć, dłuższy prefiks', tag: 'dochodzi', tone: 'ok' }, { name: '10.0.0.0/16 → Null0', desc: 'reszta ogłaszanego zakresu', tag: 'odrzucone', tone: 'no' }, { name: 'bez Null0', desc: 'wraca do operatora i krąży', tag: 'pętla', tone: 'host' }, { name: 'atak DDoS', desc: 'adres ofiary /32, community 65535:666', tag: 'RTBH', tone: 'vio' }],
      note: 'W Linuksie: blackhole milczy, unreachable odsyła błąd.' }] },
    { plik: 'vlany', pytania: [71, 72, 73, 74, 75, 76, 77, 78, 79], svg: ['warstwy', {
      title: 'Dwa sposoby na ruch między VLAN-ami',
      alt: 'Router na jednym kablu przesyła każdy pakiet dwa razy, a przełącznik L3 kieruje ruch wewnątrz siebie.',
      rows: [{ name: 'Router-on-a-stick', desc: 'jeden trunk, podinterfejs dla każdego VLAN-u', tag: '2 razy kabel', tone: 'host' }, { name: 'Gi0/0.10', desc: 'encapsulation dot1Q 10 i adres bramy', tag: 'VLAN 10', tone: 'brak' }, { name: 'Przełącznik L3', desc: 'ip routing i interface Vlan10', tag: 'w układzie', tone: 'ok' }, { name: 'SVI', desc: 'potrzebuje czynnego portu w VLAN-ie', tag: 'brama', tone: 'net' }, { name: 'Routed port', desc: 'no switchport: port z własnym adresem', tag: 'do routera', tone: 'vio' }],
      note: 'Komputery nie widzą różnicy: brama to dla nich zwykły adres.' }] },
    { plik: 'petla', pytania: [82, 83, 84], svg: ['osCzasu', {
      title: 'Pętla routingu',
      alt: 'Dwa routery odsyłają sobie pakiet, aż TTL spadnie do zera, więc w traceroute ich adresy się powtarzają.',
      actors: ['Router A', 'Router B'],
      steps: [{ who: 0, text: 'TTL 4: do B', tone: 'net' }, { who: 1, text: 'TTL 3: do A', tone: 'host' }, { who: 0, text: 'TTL 2: do B', tone: 'net' }, { who: 1, text: 'TTL 1: odrzuca', tone: 'no' }],
      note: 'traceroute: A, B, A, B… Popraw trasę na jednym z routerów.' }] },
  ],
  '09': [
    { plik: 'zajetosc', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 43, 44, 86], svg: ['przeplyw', {
      title: 'Ile portów zajmie ruch do jednego celu?',
      alt: 'Zajęte porty to liczba nowych połączeń na sekundę razy czas trzymania, a wynik dzielony przez 55 000 daje liczbę adresów.',
      steps: [{ code: '2000 / s', lines: ['nowe połączenia', 'do jednego celu'], tone: 'net' }, { code: '× 60 s', lines: ['tak długo port', 'jest zajęty'], tone: 'host' }, { code: '= 120 000', lines: ['portów zajętych', 'jednocześnie'], tone: 'no' }, { code: '/ 55 000', lines: ['2,18, czyli', '3 adresy AWS'], tone: 'ok' }],
      note: 'Liczbę adresów zawsze zaokrąglaj w górę.' }] },
    { plik: 'ten-sam-port', pytania: [17, 18, 19, 20, 21, 22, 23, 24, 42, 85, 94], svg: ['warstwy', {
      title: 'Kiedy port można użyć drugi raz?',
      alt: 'Port na routerze można powtórzyć, jeśli różni się protokół, adres celu albo port celu.',
      rows: [{ name: 'TCP → .7:443', desc: 'pierwsze połączenie', tag: '40000', tone: 'net' }, { name: 'TCP → .7:443', desc: 'ten sam cel: kolizja', tag: '40001', tone: 'no' }, { name: 'TCP → .8:443', desc: 'inny adres celu', tag: '40000', tone: 'ok' }, { name: 'TCP → .7:80', desc: 'inny port celu', tag: '40000', tone: 'ok' }, { name: 'UDP → .7:443', desc: 'inny protokół', tag: '40000', tone: 'ok' }],
      note: 'Do jednego celu: tyle połączeń, ile portów.' }] },
    { plik: 'lancuchy', pytania: [25, 26, 27, 28, 29, 78, 79, 90, 91], svg: ['przeplyw', {
      title: 'Gdzie Linux zmienia adresy?',
      alt: 'Cel zmienia się przed wyborem trasy, a nadawca po nim, więc FORWARD widzi już port po zmianie celu.',
      steps: [{ code: 'PREROUTING', lines: ['DNAT: nowy cel', '8443 → 443'], tone: 'net' }, { code: 'trasa', lines: ['potrzebne', 'ip_forward=1'], tone: 'brak' }, { code: 'FORWARD', lines: ['firewall widzi', 'port 443'], tone: 'host' }, { code: 'POSTROUTING', lines: ['SNAT: nowy', 'nadawca'], tone: 'ok' }],
      note: 'DNAT bez zgody w FORWARD nie zadziała.' }] },
    { plik: 'conntrack', pytania: [35, 36, 37, 38, 39, 73, 74, 84, 95, 96], svg: ['warstwy', {
      title: 'Jak czytać wpis conntrack?',
      alt: 'Pierwsza krotka to pakiet klienta, a druga to odpowiedź, jakiej router się spodziewa.',
      rows: [{ name: 'tcp 6 118', desc: 'protokół nr 6, wpis zniknie za 118 s', tag: 'czas', tone: 'brak' }, { name: 'src=192.168.1.20 …', desc: 'co wysłał klient', tag: 'przed NAT', tone: 'net' }, { name: '… dst=203.0.113.5', desc: 'dokąd wróci odpowiedź', tag: 'po NAT', tone: 'ok' }, { name: '[ASSURED]', desc: 'ruch w obie strony, usuwany na końcu', tag: 'rozmowa', tone: 'host' }, { name: 'table full', desc: 'nowe połączenia giną, stare działają', tag: 'za mało miejsca', tone: 'no' }],
      note: 'Reguła działa na pierwszy pakiet, resztę prowadzi ten wpis.' }] },
    { plik: 'pola', pytania: [40, 41, 81], svg: ['warstwy', {
      title: 'Co NAT zmienia w pakiecie?',
      alt: 'SNAT zmienia nadawcę i sumy kontrolne, a danych aplikacji nie dotyka, dlatego FTP i SIP potrzebują pomocy.',
      rows: [{ name: 'adres nadawcy', desc: '192.168.1.20 → 203.0.113.5', tag: 'zmiana', tone: 'host' }, { name: 'port nadawcy', desc: 'tylko gdy jest zajęty', tag: 'czasem', tone: 'brak' }, { name: 'sumy IP i TCP', desc: 'liczone od nowa, bo obejmują adresy', tag: 'zmiana', tone: 'host' }, { name: 'TTL', desc: 'o 1 mniej, jak w każdym routerze', tag: 'zmiana', tone: 'host' }, { name: 'numery TCP i dane', desc: 'także adres wpisany w treści', tag: 'bez zmian', tone: 'ok' }],
      note: 'Z tego powodu FTP aktywny wysyła prywatny adres.' }] },
    { plik: 'cisco', pytania: [31, 32, 33, 34, 99, 30, 72], svg: ['warstwy', {
      title: 'Nazwy adresów w Cisco',
      alt: 'Pierwsze słowo mówi, czyj jest adres, a drugie, z której strony patrzymy.',
      rows: [{ name: 'inside local', desc: 'nasz komputer od środka', tag: '192.168.1.20', tone: 'net' }, { name: 'inside global', desc: 'nasz komputer z Internetu', tag: '203.0.113.5', tone: 'ok' }, { name: 'outside global', desc: 'obcy serwer w Internecie', tag: '198.51.100.7', tone: 'host' }, { name: 'static', desc: 'jeden adres dla jednego komputera', tag: '1:1', tone: 'brak' }, { name: 'overload', desc: 'wielu na jednym adresie, różne porty', tag: 'PAT', tone: 'vio' }],
      note: 'show ip nat translations pokaże wszystkie pary.' }] },
    { plik: 'pula', pytania: [45, 46, 47, 48], svg: ['warstwy', {
      title: '500 żądań na sekundę do jednego API',
      alt: 'Nowe połączenie na każde żądanie zajmuje dziesiątki tysięcy portów, a pula stałych połączeń tylko kilkadziesiąt.',
      rows: [{ name: 'nowy klient co żądanie', desc: '500 / s × 120 s w TIME_WAIT', tag: '60 000 portów', tone: 'no' }, { name: 'jeden HttpClient, pula', desc: 'np. 50 stałych połączeń', tag: '50 portów', tone: 'ok' }, { name: 'endpoint w VPC', desc: 'ruch omija NAT', tag: '0 portów', tone: 'ok' }],
      note: 'Port zajmuje połączenie, a nie żądanie.' }] },
    { plik: 'hairpin', pytania: [49, 50, 51, 80], svg: ['osCzasu', {
      title: 'Bez hairpin NAT odpowiedź przychodzi od obcego',
      alt: 'Serwer odpowiada klientowi wprost z adresu prywatnego, a klient czeka na adres publiczny, więc odrzuca odpowiedź.',
      actors: ['Klient LAN', 'Router', 'Serwer LAN'],
      steps: [{ who: 0, text: 'do 203.0.113.5', tone: 'net' }, { who: 1, text: 'zmienia cel', tone: 'host' }, { who: 2, text: 'odpowiada wprost', tone: 'no' }, { who: 0, text: 'odrzuca', tone: 'no' }],
      note: 'Najprościej: DNS w biurze podaje od razu adres prywatny.' }] },
    { plik: 'kontenery', pytania: [54, 55, 56, 57, 58, 59, 60], svg: ['warstwy', {
      title: 'NAT w Dockerze, Kubernetesie i AWS',
      alt: 'Docker, Service i Elastic IP zmieniają adresy w pakietach, a kubectl port-forward jest zwykłym tunelem.',
      rows: [{ name: 'docker run -p', desc: 'port hosta → port kontenera', tag: 'DNAT', tone: 'net' }, { name: 'kontener → Internet', desc: 'adres kontenera → adres hosta', tag: 'masquerade', tone: 'ok' }, { name: 'Service ClusterIP', desc: 'adres bez karty → adres poda', tag: 'DNAT', tone: 'net' }, { name: 'policy: Local', desc: 'pod widzi adres klienta', tag: 'bez SNAT', tone: 'ok' }, { name: 'Elastic IP', desc: 'jeden prywatny ↔ jeden publiczny', tag: '1:1', tone: 'vio' }, { name: 'kubectl port-forward', desc: 'tunel przez API, tylko do testów', tag: 'nie NAT', tone: 'brak' }],
      note: 'Ruch do kontenerów filtruj w DOCKER-USER.' }] },
    { plik: 'adres-klienta', pytania: [61, 62, 63, 93, 97], svg: ['przeplyw', {
      title: 'Skąd aplikacja zna adres klienta?',
      alt: 'Proxy otwiera nowe połączenie, więc adres klienta trzeba przekazać w nagłówku i ufać mu tylko od własnego proxy.',
      steps: [{ code: 'klient', lines: ['203.0.113.7', 'pyta o stronę'], tone: 'net' }, { code: 'proxy', lines: ['kończy połączenie,', 'dopisuje nagłówek'], tone: 'host' }, { code: 'aplikacja', lines: ['w gnieździe:', 'adres proxy'], tone: 'brak' }, { code: 'nagłówek', lines: ['X-Forwarded-For:', '203.0.113.7'], tone: 'ok' }],
      note: 'Nagłówek od obcych łatwo sfałszować, więc proxy go nadpisuje.' }] },
    { plik: 'przebicie', pytania: [64, 65, 66, 67, 68, 69, 100], svg: ['warstwy', {
      title: 'Jak połączyć się przez NAT?',
      alt: 'Klient poznaje swój adres przez STUN i próbuje połączyć się wprost, a gdy NAT na to nie pozwala, ruch idzie przez TURN.',
      rows: [{ name: 'STUN', desc: '„widzę Cię jako 203.0.113.5:40000”', tag: 'poznaj adres', tone: 'net' }, { name: 'NAT typu cone', desc: 'ten sam port dla każdego rozmówcy', tag: 'uda się', tone: 'ok' }, { name: 'NAT symetryczny', desc: 'inny port dla każdego rozmówcy', tag: 'trudne', tone: 'no' }, { name: 'TURN', desc: 'serwer przekazuje cały ruch', tag: 'zawsze działa', tone: 'host' }, { name: 'IPsec', desc: 'ESP w UDP 4500, start na UDP 500', tag: 'NAT-T', tone: 'vio' }],
      note: 'Przy CGNAT NAT jest dwa razy: w domu i u operatora.' }] },
    { plik: 'nie-firewall', pytania: [52, 53, 76, 82, 83, 98], svg: ['warstwy', {
      title: 'NAT to nie firewall',
      alt: 'NAT zatrzymuje obce połączenia tylko dlatego, że nie wie, komu je oddać, więc łatwo tę blokadę ominąć.',
      rows: [{ name: 'obcy pakiet', desc: 'brak wpisu, nie wiadomo do kogo', tag: 'odrzucony', tone: 'ok' }, { name: 'przekierowanie portu', desc: 'RDP lub baza widoczna dla skanerów', tag: 'otwarte', tone: 'no' }, { name: 'UPnP', desc: 'program sam otwiera port', tag: 'otwarte', tone: 'no' }, { name: 'malware od środka', desc: 'połączenie wychodzące', tag: 'przechodzi', tone: 'no' }, { name: 'IPv6', desc: 'adresy globalne, bez NAT', tag: 'tylko firewall', tone: 'host' }],
      note: 'Do bazy i RDP wpuszczaj przez VPN z MFA.' }] },
    { plik: 'sledztwo', pytania: [70, 71, 87], svg: ['przeplyw', {
      title: 'Kto stał za adresem publicznym?',
      alt: 'Do wskazania komputera potrzebne są adres, port i dokładny czas, a brakujące ogniwo to log NAT.',
      steps: [{ code: 'log serwera', lines: ['203.0.113.5', 'port 51000, 14:02'], tone: 'host' }, { code: 'log NAT', lines: ['14:02, port 51000', 'należał do…'], tone: 'net' }, { code: 'komputer', lines: ['192.168.1.20', 'to jeden laptop'], tone: 'ok' }],
      note: 'Sam adres publiczny wskazuje całą firmę, a nie osobę.' }] },
  ],
  '10': [
    { plik: 'typy', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 60, 61, 89, 97], svg: ['warstwy', {
      title: 'Typ mówi co, a kod dlaczego',
      alt: 'Typ 3 to nieudane dostarczenie, a jego kod wskazuje sieć, hosta, port, rozmiar albo zaporę.',
      rows: [{ name: '8/0 i 0/0', desc: 'ping: pytanie i odpowiedź', tag: 'echo', tone: 'ok' }, { name: '3/0', desc: 'brak trasy do sieci', tag: 'routing', tone: 'host' }, { name: '3/1', desc: 'sieć jest, host milczy', tag: 'brak ARP', tone: 'host' }, { name: '3/3', desc: 'host działa, port UDP zamknięty', tag: 'usługa', tone: 'net' }, { name: '3/4', desc: 'pakiet za duży, nie wolno dzielić', tag: 'rozmiar', tone: 'no' }, { name: '3/13', desc: 'zabroniła zapora', tag: 'reguła', tone: 'vio' }, { name: '5/1', desc: 'użyj innej bramy', tag: 'podpowiedź', tone: 'brak' }, { name: '11/0 i 11/1', desc: 'TTL doszedł do 0 lub brak kawałka', tag: 'czas minął', tone: 'net' }],
      note: 'W Wiresharku: icmp.type == 3 && icmp.code == 4.' }] },
    { plik: 'typy-ipv6', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 29, 45, 46, 64, 65, 99, 100], svg: ['warstwy', {
      title: 'ICMPv6: do 127 błędy, od 128 informacje',
      alt: 'ICMPv6 zastępuje też ARP i ogłasza bramę, dlatego jego blokada wyłącza IPv6.',
      rows: [{ name: '1', desc: 'nie dostarczono', tag: 'błąd', tone: 'host' }, { name: '2', desc: 'pakiet za duży, zmniejszy go nadawca', tag: 'błąd', tone: 'no' }, { name: '3', desc: 'TTL (hop limit) doszedł do 0', tag: 'błąd', tone: 'host' }, { name: '128 i 129', desc: 'ping: pytanie i odpowiedź', tag: 'echo', tone: 'ok' }, { name: '133 i 134', desc: '„czy jest router?” i „ja nim jestem”', tag: 'brama', tone: 'vio' }, { name: '135 i 136', desc: '„kto ma ten adres?” i „ja, oto MAC”', tag: 'zamiast ARP', tone: 'net' }],
      note: '133–136 przyjmuj tylko z hop limit 255, czyli od sąsiada.' }] },
    { plik: 'ttl', pytania: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 84], svg: ['przeplyw', {
      title: 'Ile routerów po drodze?',
      alt: 'Od najbliższej wartości startowej 64, 128 lub 255 odejmij TTL z odpowiedzi, a otrzymasz liczbę routerów.',
      steps: [{ code: 'ttl=119', lines: ['to zostało', 'z licznika'], tone: 'net' }, { code: 'start 128', lines: ['najbliższy z 64,', '128 i 255 w górę'], tone: 'host' }, { code: '128 − 119', lines: ['tyle routerów', 'odjęło po 1'], tone: 'brak' }, { code: '9 routerów', lines: ['pewnie Windows', '(tylko wskazówka)'], tone: 'ok' }],
      note: 'To droga powrotna: od serwera do Ciebie.' }] },
    { plik: 'mtr', pytania: [40, 41, 42, 43, 44, 52, 53, 54, 95, 96], svg: ['warstwy', {
      title: 'mtr: zacznij od ostatniego wiersza',
      alt: 'Problem jest prawdziwy tylko wtedy, gdy strata lub opóźnienie trwa od pewnego skoku aż do celu.',
      rows: [{ name: '0 · 0 · 40% · 0 · 0%', desc: 'cel bez strat, router rzadko odpisuje', tag: 'w porządku', tone: 'ok' }, { name: '0 · 0 · 12 · 13 · 12%', desc: 'strata trwa do celu', tag: 'prawdziwa', tone: 'no' }, { name: '9 · 22 · 112 · 115 ms', desc: 'czas rośnie i zostaje: ocean', tag: 'odległość', tone: 'host' }, { name: '8 · 210 · 11 · 12 ms', desc: 'jeden router wolno odpisuje', tag: 'w porządku', tone: 'ok' }, { name: '2–410 ms od skoku 1', desc: 'kłopot zaczyna się w domu', tag: 'Wi-Fi', tone: 'vio' }],
      note: 'Zbierz co najmniej 100 prób i zmierz z obu stron.' }] },
    { plik: 'traceroute', pytania: [47, 48, 51, 58, 85, 86, 91, 92], svg: ['osCzasu', {
      title: 'Jak działa traceroute?',
      alt: 'Pakiety z TTL 1, 2 i 3 giną u kolejnych routerów, a każdy odsyła swój adres.',
      actors: ['Router 1', 'Router 2', 'Cel'],
      steps: [{ who: 0, text: 'TTL 1: kończy się', tone: 'net' }, { who: 1, text: 'TTL 2: kończy się', tone: 'host' }, { who: 2, text: 'TTL 3: doszedł', tone: 'ok' }],
      note: 'Gwiazdka znaczy „nie odpisał”, a nie „nie przepuścił”.' }] },
    { plik: 'narzedzia', pytania: [49, 50, 55, 56, 57, 59, 81, 82, 83, 93, 94, 98], svg: ['warstwy', {
      title: 'Którym narzędziem sprawdzić?',
      alt: 'Do usługi za zaporą najlepiej pasuje sonda TCP na jej własny port.',
      rows: [{ name: 'ping', desc: 'host odpowiada, czas tam i z powrotem', tag: 'ICMP', tone: 'net' }, { name: 'tracert (Windows)', desc: 'droga; w Linuksie traceroute -I', tag: 'ICMP', tone: 'net' }, { name: 'traceroute (Linux)', desc: 'droga; porty od 33434', tag: 'UDP', tone: 'host' }, { name: 'traceroute -T -p 443', desc: 'droga przez zaporę do HTTPS', tag: 'TCP', tone: 'ok' }, { name: 'mtr / pathping', desc: 'droga i straty na każdym skoku', tag: 'pomiar ciągły', tone: 'vio' }, { name: 'blackbox exporter', desc: 'stały monitoring z alarmem', tag: 'Prometheus', tone: 'brak' }],
      note: 'Do operatora wyślij mtr z obu stron i godzinę pomiaru.' }] },
    { plik: 'za-duzy', pytania: [63, 66, 87, 88], svg: ['osCzasu', {
      title: 'Czemu nie wolno blokować 3/4?',
      alt: 'Bez komunikatu o za dużym pakiecie nadawca wysyła go wciąż w tym samym rozmiarze i połączenie wisi.',
      actors: ['Serwer', 'Router VPN', 'Zapora'],
      steps: [{ who: 0, text: 'pakiet 1500 B', tone: 'net' }, { who: 1, text: '3/4: max 1420', tone: 'host' }, { who: 2, text: 'odrzuca 3/4', tone: 'no' }, { who: 0, text: 'znowu 1500 B', tone: 'no' }],
      note: 'Ping i początek połączenia działają, bo mają małe pakiety.' }] },
    { plik: 'polityka', pytania: [67, 68, 69, 70, 71, 72, 73, 80, 90], svg: ['warstwy', {
      title: 'Co przepuścić, a co zablokować?',
      alt: 'Komunikaty o błędach przepuszczaj, ping ogranicz, a Redirect blokuj.',
      rows: [{ name: '3, 11, Packet Too Big', desc: 'potrzebne do działania sieci', tag: 'przepuść', tone: 'ok' }, { name: 'Echo (ping)', desc: 'np. 10 na sekundę', tag: 'ogranicz', tone: 'host' }, { name: 'Redirect', desc: 'może przekierować ruch do napastnika', tag: 'blokuj', tone: 'no' }, { name: 'duże, zmienne Echo', desc: 'dane ukryte w pingu', tag: 'alarm', tone: 'vio' }, { name: 'Echo do wielu adresów', desc: 'ktoś szuka działających komputerów', tag: 'alarm', tone: 'vio' }],
      note: 'W środku sieci REJECT jest lepszy niż DROP: błąd widać od razu.' }] },
    { plik: 'java', pytania: [62, 74, 75, 76, 77, 78, 79], svg: ['warstwy', {
      title: 'Co mówi wyjątek w Javie?',
      alt: 'Szybka odmowa oznacza działający host z zamkniętym portem, a timeout oznacza ciszę po drugiej stronie.',
      rows: [{ name: 'Connection refused', desc: 'przyszło RST: host działa, usługa nie', tag: 'od razu', tone: 'host' }, { name: 'SocketTimeoutException', desc: 'cisza: zapora DROP lub host wyłączony', tag: 'po limicie', tone: 'no' }, { name: 'NoRouteToHost…', desc: 'brak trasy albo host milczy', tag: 'sieć', tone: 'vio' }, { name: 'isReachable()', desc: 'bez praw próbuje TCP na port 7', tag: 'nie ufaj', tone: 'brak' }, { name: 'connect() na port 5432', desc: 'pyta o usługę, której używasz', tag: 'dobry test', tone: 'ok' }],
      note: 'Load balancer może nie odpowiadać na ping, choć działa.' }] },
  ],
  '11': [
    { plik: 'podzial', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 55], svg: ['przeplyw', {
      title: 'Jak policzyć fragmenty?',
      alt: 'Od MTU odejmij 20 B nagłówka, zaokrąglij w dół do wielokrotności 8 i podziel dane na takie porcje.',
      steps: [{ code: '4000 − 20', lines: ['3980 B danych', 'do podziału'], tone: 'net' }, { code: '1500 − 20', lines: ['1480 B w jednym', '(dzieli się przez 8)'], tone: 'host' }, { code: '3 fragmenty', lines: ['1480 + 1480', '+ 1020'], tone: 'ok' }, { code: 'offset 185', lines: ['1480 / 8: start', 'drugiego'], tone: 'vio' }],
      note: 'Dla MTU 1400: 1380 nie dzieli się przez 8, więc bierzesz 1376.' }] },
    { plik: 'narzuty', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 63, 64, 65, 75, 76, 77, 81], svg: ['warstwy', {
      title: 'Ile zostaje w tunelu?',
      alt: 'MTU w tunelu to 1500 minus narzut, a MSS dla IPv4 to jeszcze 40 B mniej.',
      rows: [{ name: 'bez tunelu', desc: 'MTU 1500, narzut 0', tag: 'MSS 1460', tone: 'ok' }, { name: 'PPPoE', desc: 'MTU 1492, narzut 8', tag: 'MSS 1452', tone: 'net' }, { name: 'IPIP · GRE', desc: 'MTU 1480 · 1476, narzut 20 · 24', tag: 'MSS 1440 · 1436', tone: 'net' }, { name: 'VXLAN · GENEVE', desc: 'MTU 1450 · 1442, narzut 50 · 58', tag: 'MSS 1410 · 1402', tone: 'host' }, { name: 'WireGuard', desc: 'MTU 1440 (po IPv4) · 1420 (po IPv6)', tag: 'MSS 1400 · 1380', tone: 'vio' }, { name: 'IPsec z NAT-T', desc: 'MTU 1427, narzut 73', tag: 'MSS 1387', tone: 'vio' }],
      note: 'MSS w IPv6 to MTU − 60, bo nagłówek jest większy o 20 B.' }] },
    { plik: 'najwezsze', pytania: [41, 42, 43, 44, 45, 46, 59, 60, 78, 79, 92], svg: ['przeplyw', {
      title: 'Path MTU to najwęższe miejsce',
      alt: 'Pakiet musi przejść przez każde łącze, więc rozmiar wyznacza najmniejsze MTU na drodze.',
      steps: [{ code: 'Twoja karta', lines: ['1500', 'przejdzie'], tone: 'ok' }, { code: 'operator', lines: ['1500', 'przejdzie'], tone: 'ok' }, { code: 'tunel VPN', lines: ['1420', 'tu decyduje'], tone: 'no' }, { code: 'serwer', lines: ['1500', 'przejdzie'], tone: 'ok' }],
      note: 'Path MTU = 1420. Nie licz średniej ani sumy.' }] },
    { plik: 'ping', pytania: [47, 48, 49, 50, 51, 52, 70, 71, 90, 91, 93], svg: ['warstwy', {
      title: 'Ile wpisać w ping -s?',
      alt: 'Parametr -s to same dane, więc od MTU odejmij 28 B dla IPv4 albo 48 B dla IPv6.',
      rows: [{ name: 'IPv4', desc: '− 20 (IP) − 8 (ICMP)', tag: '− 28', tone: 'net' }, { name: 'IPv6', desc: '− 40 (IP) − 8 (ICMP)', tag: '− 48', tone: 'vio' }, { name: 'MTU 1500, IPv4', desc: 'ping -M do -s 1472', tag: '1472', tone: 'ok' }, { name: 'MTU 1420, IPv4', desc: 'ping -M do -s 1392', tag: '1392', tone: 'ok' }, { name: 'MTU 1280, IPv6', desc: 'ping -6 -M do -s 1232', tag: '1232', tone: 'ok' }],
      note: 'Windows: ping -f -l 1472. Od razu wynik poda tracepath.' }] },
    { plik: 'pmtud', pytania: [53, 56, 57, 58, 94], svg: ['osCzasu', {
      title: 'Tak ma działać Path MTU Discovery',
      alt: 'Router odrzuca za duży pakiet, podaje dozwolony rozmiar, a serwer wysyła mniejsze.',
      actors: ['Serwer', 'Router'],
      steps: [{ who: 0, text: '1500 B z DF', tone: 'net' }, { who: 1, text: '3/4: max 1400', tone: 'host' }, { who: 0, text: '1400 B', tone: 'ok' }, { who: 1, text: 'przepuszcza', tone: 'ok' }],
      note: 'W IPv6 zamiast 3/4 jest Packet Too Big.' }] },
    { plik: 'czarna-dziura', pytania: [61, 62, 82, 99, 100], svg: ['osCzasu', {
      title: 'Ping działa, a TLS wisi',
      alt: 'Gdy zapora blokuje komunikat 3/4, serwer w kółko wysyła za duże pakiety i nie wie, że giną.',
      actors: ['Serwer', 'Router', 'Zapora'],
      steps: [{ who: 0, text: '1500 B z DF', tone: 'net' }, { who: 1, text: '3/4: max 1400', tone: 'host' }, { who: 2, text: 'blokuje 3/4', tone: 'no' }, { who: 0, text: 'znowu 1500 B', tone: 'no' }],
      note: 'Właściwa naprawa: przepuść ICMP 3/4 i Packet Too Big.' }] },
    { plik: 'clamping', pytania: [66, 67, 68, 69, 98], svg: ['osCzasu', {
      title: 'MSS clamping: mniejsze od początku',
      alt: 'Router zmniejsza liczbę MSS w pakiecie SYN, więc druga strona od razu wysyła mniejsze segmenty.',
      actors: ['Klient', 'Router', 'Serwer'],
      steps: [{ who: 0, text: 'SYN, MSS 1460', tone: 'net' }, { who: 1, text: 'wpisuje 1360', tone: 'host' }, { who: 2, text: 'segmenty 1360', tone: 'ok' }],
      note: '1400 − 40 = 1360. Działa tylko dla TCP.' }] },
    { plik: 'sposoby', pytania: [72, 73, 74, 80, 89, 96, 97], svg: ['warstwy', {
      title: 'Kto pilnuje rozmiaru?',
      alt: 'TCP zostaw systemowi, a w UDP o rozmiar musi zadbać aplikacja albo protokół.',
      rows: [{ name: 'TCP', desc: 'system: DF, PMTUD, MSS', tag: 'jądro', tone: 'ok' }, { name: 'TCP bez ICMP', desc: 'tcp_mtu_probing=1 próbuje mniejszych', tag: 'jądro', tone: 'net' }, { name: 'QUIC (HTTP/3)', desc: 'start od 1200 B, potem próby większych', tag: 'protokół', tone: 'net' }, { name: 'DNS po UDP', desc: 'najwyżej 1232 B, więcej przez TCP', tag: 'bufor EDNS0', tone: 'host' }, { name: 'własny UDP', desc: 'datagramy do 1200–1400 B', tag: 'aplikacja', tone: 'vio' }, { name: 'sieć Dockera', desc: '"mtu" w daemon.json, gdy jest VPN', tag: 'Ty', tone: 'brak' }],
      note: '1232 = 1280 − 40 (IPv6) − 8 (UDP).' }] },
    { plik: 'fragmenty', pytania: [54, 83, 84, 85, 86, 87, 88, 95], svg: ['warstwy', {
      title: 'Dlaczego fragmentów się unika?',
      alt: 'Port widać tylko w pierwszym fragmencie, a zgubienie jednego niszczy cały datagram.',
      rows: [{ name: 'fragment 1', desc: 'offset 0, MF=1, nagłówek TCP/UDP', tag: 'ma port', tone: 'ok' }, { name: 'fragment 2', desc: 'offset 185, MF=1, same dane', tag: 'bez portu', tone: 'host' }, { name: 'fragment 3', desc: 'offset 370, MF=0, same dane', tag: 'bez portu', tone: 'host' }, { name: 'brak jednego', desc: 'odbiorca wyrzuca wszystkie', tag: 'strata', tone: 'no' }, { name: 'nakładające się', desc: 'stare ataki: Teardrop, omijanie IDS', tag: 'atak', tone: 'no' }],
      note: 'Składa dopiero odbiorca. Suricata składa je przed sprawdzeniem.' }] },
  ],
  '12': [
    { plik: 'skracanie', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 52], svg: ['przeplyw', {
      title: 'Jak skrócić adres?',
      alt: 'Usuń zera z przodu każdej grupy, a najdłuższy ciąg grup zerowych zastąp jednym ::.',
      steps: [{ code: '0db8 → db8', lines: ['zera z przodu', 'znikają'], tone: 'net' }, { code: 'a0 zostaje a0', lines: ['zer z tyłu', 'nie ruszaj'], tone: 'host' }, { code: '0:0:0 → ::', lines: ['raz, najdłuższy', 'ciąg zer'], tone: 'ok' }, { code: 'AB → ab', lines: ['zawsze małe', 'litery'], tone: 'brak' }],
      note: 'Remis: skróć pierwszy ciąg. Jednej grupy zer nie skracaj.' }] },
    { plik: 'rozwijanie', pytania: [13, 14, 15, 16, 17, 18, 51, 87], svg: ['przeplyw', {
      title: 'Ile zer kryje ::?',
      alt: 'Adres ma 8 grup, więc :: zastępuje tyle grup zer, ilu brakuje.',
      steps: [{ code: 'fe80::1:2', lines: ['widać', '3 grupy'], tone: 'net' }, { code: '8 − 3 = 5', lines: ['tyle grup zer', 'kryje ::'], tone: 'host' }, { code: '0001 i 0002', lines: ['dopełnij', 'do 4 cyfr'], tone: 'brak' }, { code: '8 grup', lines: ['po 4 cyfry:', '32 cyfry'], tone: 'ok' }],
      note: 'fe80:0000:0000:0000:0000:0000:0001:0002' }] },
    { plik: 'rodzaje', pytania: [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 57, 58, 59, 60, 61, 100], svg: ['warstwy', {
      title: 'Początek adresu zdradza rodzaj',
      alt: 'Po pierwszych cyfrach adresu IPv6 poznasz, jak daleko działa.',
      rows: [{ name: '2… lub 3…', desc: 'cały Internet', tag: 'GUA', tone: 'ok' }, { name: '2001:db8…', desc: 'tylko do przykładów', tag: 'dokumentacja', tone: 'brak' }, { name: 'fd…', desc: 'wewnątrz firmy', tag: 'ULA', tone: 'net' }, { name: 'fe80…%eth0', desc: 'jedno łącze, podaj kartę', tag: 'link-local', tone: 'host' }, { name: 'ff02::1 · ff02::2', desc: 'wszyscy na łączu · tylko routery', tag: 'multicast', tone: 'vio' }, { name: '::1 · ::', desc: 'ten komputer · brak adresu', tag: 'specjalne', tone: 'brak' }, { name: '::ffff:10.0.0.1', desc: 'adres IPv4 zapisany jako IPv6', tag: 'IPv4-mapped', tone: 'no' }, { name: '64:ff9b::…', desc: 'adres IPv4 dla bramki', tag: 'NAT64', tone: 'no' }],
      note: 'GUA jest dostępny z Internetu, jeśli zapora na to pozwala.' }] },
    { plik: 'eui64', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 70], svg: ['przeplyw', {
      title: 'Z adresu MAC do końcówki adresu',
      alt: 'Wstaw ff:fe w środek MAC i odwróć jeden bit w pierwszym bajcie.',
      steps: [{ code: '00:1a:2b', lines: ['3c:4d:5e', 'adres MAC'], tone: 'net' }, { code: '+ ff:fe', lines: ['001a:2bff:', 'fe3c:4d5e'], tone: 'host' }, { code: '00 → 02', lines: ['odwróć bit', 'w 1. bajcie'], tone: 'vio' }, { code: 'fe80::21a:', lines: ['2bff:fe3c:', '4d5e'], tone: 'ok' }],
      note: 'Też tak: 02 → 00, 08 → 0a, b8 → ba. MAC widać w adresie.' }] },
    { plik: 'solicited', pytania: [37, 38, 39, 40, 41, 42, 43, 44, 62, 63, 64, 65, 97], svg: ['przeplyw', {
      title: 'Kogo zapytać o adres MAC?',
      alt: 'Pytanie trafia tylko do grupy zbudowanej z ostatnich sześciu cyfr adresu, a nie do wszystkich.',
      steps: [{ code: 'fe80::21a:', lines: ['2bff:fe3c:4d5e', 'cel'], tone: 'net' }, { code: '3c:4d5e', lines: ['ostatnie', '6 cyfr'], tone: 'host' }, { code: 'ff02::1:', lines: ['ff3c:4d5e', 'grupa'], tone: 'ok' }, { code: '33:33:ff:', lines: ['3c:4d:5e', 'adres MAC'], tone: 'vio' }],
      note: 'Pozostałe komputery nawet nie zobaczą pytania.' }] },
    { plik: 'podsieci', pytania: [45, 46, 47, 48, 49, 50, 54, 55, 56, 92, 94], svg: ['warstwy', {
      title: 'Gdzie wpisać numer podsieci?',
      alt: 'Numer podsieci zapisuje się szesnastkowo w czwartej grupie adresu.',
      rows: [{ name: '2001:db8:abcd::/48', desc: 'firma: 65 536 podsieci /64', tag: 'cała sieć', tone: 'net' }, { name: 'nr 18 → …:abcd:12::', desc: '18 dziesiętnie to 12 szesnastkowo', tag: '/64', tone: 'ok' }, { name: 'nr 4096 → …:1000::', desc: '4096 to 1000 szesnastkowo', tag: '/64', tone: 'ok' }, { name: 'nr 5 → …:500::', desc: 'dwie ostatnie cyfry zostają na /64', tag: '/56', tone: 'host' }, { name: 'nr 3 → …:3000::', desc: 'trzy ostatnie cyfry zostają na /64', tag: '/52', tone: 'host' }],
      note: 'Dom zwykle dostaje /56, LAN zawsze /64, łącze routerów /127.' }] },
    { plik: 'slaac', pytania: [66, 67, 68, 69, 71, 72, 95, 98], svg: ['osCzasu', {
      title: 'Jak host dostaje adres?',
      alt: 'Router ogłasza początek adresu i siebie jako bramę, a host sam tworzy końcówkę i sprawdza, czy jest wolna.',
      actors: ['Host', 'Router'],
      steps: [{ who: 0, text: 'czy jest router?', tone: 'net' }, { who: 1, text: 'prefiks i brama', tone: 'ok' }, { who: 0, text: 'tworzy końcówkę', tone: 'vio' }, { who: 0, text: 'czy jest wolna?', tone: 'host' }],
      note: 'Flaga M: adres z DHCPv6. Flaga O: stamtąd tylko DNS i dodatki.' }] },
    { plik: 'naglowek', pytania: [73, 74, 75, 76, 77, 78, 79, 80, 81], svg: ['warstwy', {
      title: 'Nagłówek IPv6: zawsze 40 B',
      alt: 'Opcje są w osobnych nagłówkach, a pole Next Header mówi, co jest następne.',
      rows: [{ name: 'Next Header', desc: '6 TCP, 17 UDP, 58 ICMPv6, 44 fragment', tag: 'co dalej', tone: 'net' }, { name: 'Hop Limit', desc: 'maleje o 1 na każdym routerze', tag: 'dawny TTL', tone: 'host' }, { name: 'Flow Label', desc: 'ten sam dla całego połączenia', tag: 'podział dróg', tone: 'vio' }, { name: 'adresy', desc: '2 razy po 16 B', tag: '32 B', tone: 'ok' }, { name: 'brak', desc: 'suma kontrolna, pola fragmentacji', tag: 'usunięte', tone: 'brak' }],
      note: 'Długi łańcuch dodatkowych nagłówków utrudnia pracę zaporze.' }] },
    { plik: 'java', pytania: [53, 85, 86, 88, 89, 90, 91], svg: ['warstwy', {
      title: 'IPv6 w aplikacji: źle i dobrze',
      alt: 'Adres IPv6 wymaga nawiasów w URL, dłuższej kolumny w bazie i limitu dla całego /64.',
      rows: [{ name: 'URL', desc: '[2001:db8::1]:8080, składaj przez new URI(…)', tag: 'nawiasy', tone: 'net' }, { name: 'nasłuch', desc: '0.0.0.0 to tylko IPv4', tag: '::', tone: 'ok' }, { name: 'kolumna w bazie', desc: 'VARCHAR(15) jest za krótka', tag: 'inet', tone: 'ok' }, { name: 'limit zapytań', desc: 'jeden adres łatwo zmienić', tag: 'cały /64', tone: 'host' }, { name: '::ffff:192.0.2.7', desc: 'Java zwraca Inet4Address', tag: 'zwykły IPv4', tone: 'brak' }, { name: 'Docker', desc: 'docker network create --ipv6', tag: 'sieć', tone: 'vio' }],
      note: 'Porównuj obiekty InetAddress, a nie tekst.' }] },
    { plik: 'obrona', pytania: [82, 83, 84, 93, 99], svg: ['warstwy', {
      title: 'Czego pilnować w IPv6?',
      alt: 'Fałszywe ogłoszenia routera zatrzymuje przełącznik, a połączenia z Internetu zapora.',
      rows: [{ name: 'fałszywy router (RA)', desc: 'RA Guard na portach użytkowników', tag: 'przełącznik', tone: 'ok' }, { name: 'serwer ze stałym IP', desc: 'accept_ra=0', tag: 'sysctl', tone: 'ok' }, { name: 'brak NAT', desc: 'zapora: wpuszczaj tylko odpowiedzi', tag: 'firewall', tone: 'net' }, { name: 'AWS', desc: 'egress-only Internet Gateway', tag: 'tylko wyjście', tone: 'net' }, { name: 'tunele (Teredo)', desc: 'IPv6 ukryte w IPv4', tag: 'wykrywaj', tone: 'no' }],
      note: 'Samo wyłączenie IPv6 nie rozwiązuje problemu tuneli.' }] },
  ],
  '13': [
    { plik: 'po-kolei', pytania: [1, 2, 5, 6, 13, 14, 17, 18, 38, 45, 46, 47, 94], svg: ['osCzasu', {
      title: 'Klient, który próbuje po kolei',
      alt: 'Gdy pierwszy adres milczy, klient czeka cały timeout, zanim spróbuje następnego.',
      actors: ['IPv6', 'IPv4'],
      steps: [{ who: 0, text: 'start w 0 ms', tone: 'net' }, { who: 0, text: 'cisza: 10 000 ms', tone: 'no' }, { who: 1, text: '+ 28 ms: działa', tone: 'ok' }],
      note: 'Razem 10 028 ms. Dwa martwe adresy: 20 028 ms.' }] },
    { plik: 'he', pytania: [3, 4, 7, 8, 15, 16, 19, 20, 34, 35, 36, 79, 81, 88, 97], svg: ['osCzasu', {
      title: 'Happy Eyeballs: druga próba obok',
      alt: 'Po 250 ms ciszy rusza równolegle IPv4, a wygrywa pierwsze gotowe połączenie.',
      actors: ['IPv6', 'IPv4'],
      steps: [{ who: 0, text: 'start w 0 ms', tone: 'net' }, { who: 0, text: 'cisza', tone: 'no' }, { who: 1, text: 'start: 250 ms', tone: 'host' }, { who: 1, text: 'gotowe: 278 ms', tone: 'ok' }],
      note: 'Gdy IPv6 odpowie w 30 ms, IPv4 w ogóle nie rusza.' }] },
    { plik: 'szybki-blad', pytania: [9, 10, 11, 12, 37, 89], svg: ['osCzasu', {
      title: 'Szybki błąd nie szkodzi',
      alt: 'Po odmowie klient od razu próbuje następnego adresu i nie czeka na timeout.',
      actors: ['IPv6', 'IPv4'],
      steps: [{ who: 0, text: 'błąd po 2 ms', tone: 'no' }, { who: 1, text: 'start od razu', tone: 'host' }, { who: 1, text: 'gotowe: 30 ms', tone: 'ok' }],
      note: 'Dlatego w sieci wewnętrznej lepszy jest REJECT niż DROP.' }] },
    { plik: 'synteza', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 56, 73], svg: ['przeplyw', {
      title: 'IPv4 ukryty w adresie IPv6',
      alt: 'Każdą liczbę adresu IPv4 zapisz dwiema cyframi szesnastkowymi i dopisz do 64:ff9b::.',
      steps: [{ code: '140.82.121.4', lines: ['adres', 'serwera'], tone: 'net' }, { code: '8c 52 79 04', lines: ['każda liczba', 'szesnastkowo'], tone: 'host' }, { code: '8c52:7904', lines: ['po dwie', 'w grupę'], tone: 'vio' }, { code: '64:ff9b::', lines: ['8c52:7904', 'adres NAT64'], tone: 'ok' }],
      note: 'Z powrotem: dopisz zera do 4 cyfr i czytaj po dwie.' }] },
    { plik: 'java', pytania: [40, 41, 42, 43, 44, 72, 82], svg: ['warstwy', {
      title: 'Ustawienia IPv6 w Javie',
      alt: 'Java domyślnie zaczyna od IPv4, a kolejność i pamięć DNS zmienisz właściwościami.',
      rows: [{ name: 'preferIPv6Addresses', desc: 'false: najpierw IPv4 (domyślnie)', tag: 'false', tone: 'net' }, { name: 'preferIPv6Addresses', desc: 'system: kolejność jak w systemie', tag: 'system', tone: 'ok' }, { name: 'preferIPv4Stack=true', desc: 'wyłącza IPv6 w całej aplikacji', tag: 'tylko IPv4', tone: 'no' }, { name: 'cache.ttl', desc: 'pamięć udanych odpowiedzi DNS', tag: '30 s', tone: 'host' }, { name: 'cache.negative.ttl', desc: 'pamięć odpowiedzi „nie ma”', tag: '10 s', tone: 'host' }, { name: 'server.address', desc: 'przyjmuje IPv4 i IPv6', tag: '::', tone: 'ok' }],
      note: 'Pełne nazwy: java.net.prefer…, networkaddress.cache…' }] },
    { plik: 'kolejnosc', pytania: [33, 48, 49, 50, 51, 52, 78], svg: ['warstwy', {
      title: 'Który adres będzie pierwszy?',
      alt: 'System sortuje adresy według liczby precedence: większa wygrywa.',
      rows: [{ name: '::1', desc: 'własny komputer', tag: '50', tone: 'ok' }, { name: 'zwykły IPv6', desc: '::/0', tag: '40', tone: 'ok' }, { name: 'IPv4', desc: 'w tabeli jako ::ffff:0:0/96', tag: '35', tone: 'net' }, { name: 'ULA', desc: 'fc00::/7, glibc może ustawić inaczej', tag: '3', tone: 'host' }, { name: 'bez adresu źródłowego', desc: 'brak globalnego IPv6: adres spada niżej', tag: 'na koniec', tone: 'no' }],
      note: 'Wynik: getent ahosts. Zmiana: /etc/gai.conf lub netsh.' }] },
    { plik: 'nat64', pytania: [53, 54, 55, 57, 84, 85, 92, 93], svg: ['przeplyw', {
      title: 'Z sieci IPv6 do serwera IPv4',
      alt: 'DNS64 podaje adres prowadzący do bramki, a NAT64 tłumaczy pakiety.',
      steps: [{ code: 'klient', lines: ['ma tylko IPv6', 'pyta o nazwę'], tone: 'net' }, { code: 'DNS64', lines: ['brak AAAA?', 'tworzy go z A'], tone: 'vio' }, { code: 'NAT64', lines: ['zmienia IPv6', 'na IPv4'], tone: 'host' }, { code: 'serwer IPv4', lines: ['widzi adres', 'bramki'], tone: 'ok' }],
      note: 'Adres IPv4 wpisany na stałe omija DNS, więc nie zadziała.' }] },
    { plik: 'xlat', pytania: [58, 59, 87, 91], svg: ['przeplyw', {
      title: '464XLAT: IPv4 dla starej aplikacji',
      alt: 'CLAT w telefonie tłumaczy IPv4 na IPv6, a bramka operatora z powrotem na IPv4.',
      steps: [{ code: 'aplikacja', lines: ['łączy się z', '203.0.113.5'], tone: 'net' }, { code: 'CLAT', lines: ['w telefonie:', 'IPv4 → IPv6'], tone: 'vio' }, { code: 'PLAT', lines: ['u operatora:', 'IPv6 → IPv4'], tone: 'host' }, { code: 'serwer', lines: ['dostaje', 'zwykłe IPv4'], tone: 'ok' }],
      note: 'Dzięki temu działa nawet adres IPv4 wpisany na stałe.' }] },
    { plik: 'tunele', pytania: [62, 63, 64, 65, 66, 67, 83, 90], svg: ['warstwy', {
      title: 'Tunele i tłumaczenie: jak rozpoznać?',
      alt: 'Stare tunele poznasz po numerze protokołu, porcie albo początku adresu.',
      rows: [{ name: '6in4', desc: 'IPv6 w pakiecie IPv4', tag: 'protokół 41', tone: 'host' }, { name: '6to4', desc: 'adresy 2002:…, protokół 41', tag: 'wycofane', tone: 'no' }, { name: 'Teredo', desc: 'adresy 2001:0:…, przez NAT', tag: 'UDP 3544', tone: 'no' }, { name: 'DS-Lite', desc: 'IPv4 w pakiecie IPv6, u operatora', tag: 'tunel', tone: 'net' }, { name: 'SIIT', desc: 'zmienia nagłówki, nic nie pamięta', tag: 'bez stanu', tone: 'brak' }],
      note: 'Zablokuj protokół 41 i UDP 3544, jeśli ich nie używasz.' }] },
    { plik: 'diagnoza', pytania: [68, 69, 75, 76, 77, 98, 99, 100], svg: ['warstwy', {
      title: 'Aplikacja czeka, przeglądarka nie',
      alt: 'Sprawdź osobno IPv4 i IPv6, a potem napraw IPv6 albo usuń rekord AAAA.',
      rows: [{ name: 'objaw', desc: 'aplikacja czeka, przeglądarka działa', tag: 'podejrzenie', tone: 'host' }, { name: 'curl -4', desc: 'łączy się od razu', tag: 'działa', tone: 'ok' }, { name: 'curl -6', desc: 'limit czasu', tag: 'zepsute', tone: 'no' }, { name: 'naprawa', desc: 'działające IPv6 albo brak AAAA', tag: 'najlepsza', tone: 'ok' }, { name: 'osłona', desc: 'connectTimeout 2–3 s', tag: 'łagodzi', tone: 'net' }, { name: 'monitoring', desc: 'dwie sondy, bez przejścia na IPv4', tag: 'na stałe', tone: 'vio' }],
      note: 'Zwykły curl przejdzie na IPv4 i ukryje awarię.' }] },
  ],
  '14': [
    { plik: 'koszt', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 69, 70, 71, 72, 73, 90], svg: ['warstwy', {
      title: 'Referencja decyduje o koszcie',
      alt: 'Koszt to referencja podzielona przez szybkość łącza, ale nigdy mniej niż 1.',
      rows: [{ name: '10 Mb/s', desc: 'referencja 100: 10', tag: 'ref. 10k: 1000', tone: 'net' }, { name: '100 Mb/s', desc: 'referencja 100: 1', tag: 'ref. 10k: 100', tone: 'host' }, { name: '1 Gb/s', desc: 'referencja 100: 1', tag: 'ref. 10k: 10', tone: 'ok' }, { name: '10 Gb/s', desc: 'referencja 100: 1', tag: 'ref. 10k: 1', tone: 'vio' }],
      note: 'Przy 100 trzy różne łącza mają koszt 1. Ustaw większą wszędzie.' }] },
    { plik: 'najtansza', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 44, 89], svg: ['przeplyw', {
      title: 'Wygrywa najmniejsza suma',
      alt: 'OSPF dodaje koszty łączy i wybiera najtańszą drogę, nawet gdy ma więcej skoków.',
      steps: [{ code: 'wypisz drogi', lines: ['z A do B', 'i ich łącza'], tone: 'net' }, { code: 'A→D→B', lines: ['10 + 100', '= 110'], tone: 'no' }, { code: 'A→E→C→B', lines: ['10 + 5 + 20', '= 35'], tone: 'ok' }, { code: 'porównaj', lines: ['35 < 110', 'mimo 3 skoków'], tone: 'vio' }],
      note: 'Dwie drogi z tą samą sumą: router użyje obu (ECMP).' }] },
    { plik: 'topologia', pytania: [29, 30, 31, 32], svg: ['warstwy', {
      title: 'Z R1 do R4: przez R2 czy przez R3?',
      alt: 'Ta sama sieć daje inną drogę zależnie od referencji i ręcznego kosztu.',
      rows: [{ name: 'referencja 100', desc: 'przez R2: 1 + 1 = 2, przez R3: 1 + 1 = 2', tag: 'obie', tone: 'no' }, { name: 'referencja 10 000', desc: 'przez R2: 10 + 10 = 20, przez R3: 200', tag: 'R2', tone: 'ok' }, { name: 'koszt R1–R2 = 500', desc: 'przez R2: 510, przez R3: 200', tag: 'R3', tone: 'host' }, { name: 'koszt R2–R4 = 300', desc: 'przez R2: 310, przez R3: 200', tag: 'R3', tone: 'host' }],
      note: 'Szybkie łącza to R1–R2–R4, wolne R1–R3–R4.' }] },
    { plik: 'dr', pytania: [33, 34, 35, 36, 37, 38, 39, 40, 62, 63, 64], svg: ['przeplyw', {
      title: 'Kto zostanie DR?',
      alt: 'Najpierw liczy się priorytet, a dopiero przy remisie Router ID.',
      steps: [{ code: 'priorytet 0', lines: ['odpada, nawet', 'z wysokim ID'], tone: 'no' }, { code: 'priorytet', lines: ['wyższy', 'wygrywa'], tone: 'net' }, { code: 'remis?', lines: ['wyższe', 'Router ID'], tone: 'host' }, { code: 'DR i BDR', lines: ['pierwszy', 'i drugi'], tone: 'ok' }],
      note: 'Router włączony później nie odbierze roli.' }] },
    { plik: 'stany', pytania: [49, 50, 51, 52, 53, 54, 56, 57], svg: ['przeplyw', {
      title: 'Na czym utknęło sąsiedztwo?',
      alt: 'Każdy stan ma swoją typową przyczynę, jeśli na nim się zatrzyma.',
      steps: [{ code: 'Init', lines: ['słychać tylko', 'w jedną stronę'], tone: 'no' }, { code: '2-Way', lines: ['słyszą się,', 'wybór DR'], tone: 'net' }, { code: 'ExStart', lines: ['spis bazy;', 'stoi: złe MTU'], tone: 'host' }, { code: 'Full', lines: ['ta sama', 'mapa'], tone: 'ok' }],
      note: 'Brak sąsiada: inny obszar, timery, maska albo klucz.' }] },
    { plik: 'pakiety', pytania: [41, 45, 46, 47, 48, 82, 96, 97, 98], svg: ['warstwy', {
      title: 'Kto do kogo pisze w OSPF?',
      alt: 'OSPF używa protokołu IP 89 i adresów grupowych zamiast TCP i portów.',
      rows: [{ name: 'Hello', desc: 'co 10 s, brak przez 40 s = awaria', tag: '224.0.0.5', tone: 'ok' }, { name: 'do DR i BDR', desc: 'zmiany od zwykłych routerów', tag: '224.0.0.6', tone: 'net' }, { name: 'IPv6 (OSPFv3)', desc: 'wszyscy · DR i BDR', tag: 'ff02::5 · ::6', tone: 'vio' }, { name: 'flooding', desc: 'nowy opis łącza trafia do wszystkich', tag: 'LSU', tone: 'host' }, { name: 'odświeżanie', desc: 'nawet bez zmian', tag: 'co 30 min', tone: 'brak' }],
      note: 'W zaporze blokuj protokół 89, a nie port 89.' }] },
    { plik: 'po-co-dr', pytania: [55, 65, 66, 75], svg: ['warstwy', {
      title: 'Po co jest DR?',
      alt: 'Przy wielu routerach w jednym segmencie DR zmniejsza liczbę pełnych sąsiedztw.',
      rows: [{ name: '10 routerów bez DR', desc: 'każdy z każdym: 10 × 9 / 2', tag: '45 sąsiedztw', tone: 'no' }, { name: '10 routerów z DR', desc: '8 × 2 + 1 (DR z BDR)', tag: '17 sąsiedztw', tone: 'ok' }, { name: 'dwa zwykłe routery', desc: 'tylko się widzą', tag: '2-Way: dobrze', tone: 'net' }, { name: 'łącze 2 routerów', desc: 'DR niepotrzebny', tag: 'point-to-point', tone: 'vio' }],
      note: 'DR opisuje cały segment jednym wpisem typu 2.' }] },
    { plik: 'trasa', pytania: [42, 74, 95, 67, 68, 87], svg: ['warstwy', {
      title: 'Jak czytać trasę z OSPF?',
      alt: 'W nawiasie stoi najpierw zaufanie do źródła, potem koszt całej drogi.',
      rows: [{ name: 'O', desc: 'trasa z OSPF, z tego samego obszaru', tag: 'źródło', tone: 'net' }, { name: '[110/20]', desc: '110: dystans OSPF, mniejszy wygrywa', tag: 'dystans', tone: 'host' }, { name: '[110/20]', desc: '20: suma kosztów łączy', tag: 'koszt', tone: 'ok' }, { name: 'via 10.0.12.12', desc: 'adres następnego routera', tag: 'dokąd', tone: 'vio' }, { name: 'trasa statyczna', desc: 'ta sama sieć, dystans 1', tag: 'wygra z OSPF', tone: 'no' }],
      note: 'Inne dystanse: RIP 120, OSPF 110, statyczna 1.' }] },
    { plik: 'ochrona', pytania: [76, 77, 78, 92, 93], svg: ['warstwy', {
      title: 'Żeby laptop nie został routerem',
      alt: 'Hello wysyłaj tylko do prawdziwych routerów i sprawdzaj klucz.',
      rows: [{ name: 'passive-interface', desc: 'sieć ogłoszona, ale bez Hello', tag: 'użytkownicy', tone: 'ok' }, { name: 'HMAC-SHA', desc: 'bez klucza nie ma sąsiedztwa', tag: 'routery', tone: 'ok' }, { name: 'ACL', desc: 'blokuje protokół IP 89', tag: 'użytkownicy', tone: 'net' }, { name: '%OSPF-5-ADJCHG', desc: 'zmiana sąsiada: wyślij do SIEM', tag: 'alarm', tone: 'host' }],
      note: 'Bez ochrony obcy może ogłosić własne trasy.' }] },
    { plik: 'awaria', pytania: [79, 99], svg: ['osCzasu', {
      title: 'Awaria za przełącznikiem',
      alt: 'Port routera świeci dalej, więc OSPF czeka na brak Hello, a aplikacja widzi timeouty.',
      actors: ['Łącze', 'OSPF', 'Aplikacja'],
      steps: [{ who: 0, text: 'pada za switchem', tone: 'no' }, { who: 1, text: 'czeka do 40 s', tone: 'host' }, { who: 2, text: 'timeouty', tone: 'no' }, { who: 1, text: 'nowa trasa', tone: 'ok' }],
      note: 'Z BFD czekanie skraca się do ułamka sekundy.' }] },
  ],
  '15': [
    { plik: 'czas', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 52, 53, 100], svg: ['przeplyw', {
      title: 'Kiedy zapasowy przejmie rolę?',
      alt: 'Zapasowy czeka na trzy ogłoszenia i dodatek, który zależy od jego priorytetu.',
      steps: [{ code: '3 × 1000 ms', lines: ['trzy opuszczone', 'ogłoszenia'], tone: 'net' }, { code: '256 − 100', lines: ['= 156, bo', 'priorytet 100'], tone: 'host' }, { code: '156 / 256', lines: ['× 1000 ms', '= 609,4 ms'], tone: 'vio' }, { code: '3609,4 ms', lines: ['przejmuje', 'rolę'], tone: 'ok' }],
      note: 'Ogłoszenia co 100 ms dają 360,9 ms, czyli 10 razy mniej.' }] },
    { plik: 'mac', pytania: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 37, 58, 59, 81, 82], svg: ['warstwy', {
      title: 'Numer grupy widać w adresie MAC',
      alt: 'Koniec wirtualnego MAC to numer grupy zapisany szesnastkowo.',
      rows: [{ name: 'VRRP', desc: '00:00:5e:00:01:XX', tag: '10 → 0a', tone: 'ok' }, { name: 'VRRP dla IPv6', desc: '00:00:5e:00:02:XX', tag: '10 → 0a', tone: 'net' }, { name: 'HSRPv1', desc: '00:00:0c:07:ac:XX', tag: '200 → c8', tone: 'host' }, { name: 'HSRPv2', desc: '00:00:0c:9f:fX:XX (trzy cyfry)', tag: '300 → 12c', tone: 'vio' }, { name: 'keepalived', desc: 'domyślnie zwykły MAC węzła', tag: 'bez numeru', tone: 'brak' }],
      note: 'Wspólny MAC przechodzi na nowy router razem z adresem IP.' }] },
    { plik: 'wybor', pytania: [23, 24, 25, 26, 27, 28, 29, 30, 44, 45, 46], svg: ['przeplyw', {
      title: 'Kto będzie bramą?',
      alt: 'Wygrywa wyższy priorytet, a przy remisie wyższy adres IP.',
      steps: [{ code: 'działa?', lines: ['router po awarii', 'odpada'], tone: 'no' }, { code: 'priorytet', lines: ['wyższy wygrywa,', 'domyślnie 100'], tone: 'net' }, { code: 'remis?', lines: ['wyższy adres:', '.10 > .9'], tone: 'host' }, { code: 'brama', lines: ['255 ma tylko', 'właściciel'], tone: 'ok' }],
      note: 'Adres liczy się dopiero przy równych priorytetach.' }] },
    { plik: 'powrot', pytania: [31, 32, 33, 34, 47, 48, 49, 64, 65, 99], svg: ['warstwy', {
      title: 'Główny router wrócił. Co dalej?',
      alt: 'Preempt decyduje, czy lepszy router odbierze rolę po powrocie.',
      rows: [{ name: 'z preempt', desc: '110 odbiera rolę setce', tag: 'druga przerwa', tone: 'host' }, { name: 'bez preempt', desc: 'zostaje ten, kto działa', tag: 'brak przerwy', tone: 'ok' }, { name: 'równy priorytet', desc: 'wracający nie jest lepszy', tag: 'zostaje', tone: 'net' }, { name: 'HSRP', desc: 'domyślnie bez preempt', tag: 'trzeba włączyć', tone: 'brak' }, { name: 'VRRP', desc: 'domyślnie z preempt', tag: 'nopreempt', tone: 'vio' }],
      note: 'Opóźnienie powrotu daje routerowi czas na zbudowanie tras.' }] },
    { plik: 'przelaczenie', pytania: [35, 36, 69, 87, 93], svg: ['osCzasu', {
      title: 'Co się dzieje po awarii bramy?',
      alt: 'Zapasowy router przejmuje wspólny adres, a komputery niczego nie zmieniają.',
      actors: ['Główny', 'Zapasowy', 'Przełącznik'],
      steps: [{ who: 0, text: 'awaria', tone: 'no' }, { who: 1, text: 'cisza: czeka 3 s', tone: 'host' }, { who: 1, text: 'przejmuje adres', tone: 'ok' }, { who: 2, text: 'zna nowy port', tone: 'ok' }],
      note: 'Brama w komputerach to cały czas ten sam adres.' }] },
    { plik: 'protokoly', pytania: [38, 39, 40, 41, 42, 43, 50, 51, 54, 55, 56, 57, 83, 84, 85], svg: ['warstwy', {
      title: 'HSRP, VRRP i GLBP obok siebie',
      alt: 'VRRP jest otwartym standardem, HSRP i GLBP należą do Cisco.',
      rows: [{ name: 'HSRP: role i czas', desc: 'active i standby, Hello 3 s, limit 10 s', tag: 'Cisco', tone: 'host' }, { name: 'HSRP: pakiety', desc: '224.0.0.2 (v1), 224.0.0.102 (v2)', tag: 'UDP 1985', tone: 'host' }, { name: 'VRRP: role i czas', desc: 'master i backup, ogłoszenie co 1 s', tag: 'standard', tone: 'ok' }, { name: 'VRRP: pakiety', desc: '224.0.0.18, bez portu', tag: 'protokół 112', tone: 'ok' }, { name: 'GLBP', desc: 'AVG rozdaje adresy MAC, AVF przekazują', tag: 'dzieli ruch', tone: 'vio' }],
      note: 'VRRPv3 nie ma hasła. HSRP ma hasło jawne albo MD5.' }] },
    { plik: 'tracking', pytania: [60, 61, 79, 80], svg: ['przeplyw', {
      title: 'Router działa, ale nie ma Internetu',
      alt: 'Tracking obniża priorytet, gdy padnie łącze na zewnątrz.',
      steps: [{ code: 'łącze pada', lines: ['w sieci lokalnej', 'nic nie widać'], tone: 'no' }, { code: '110 − 20', lines: ['tracking odejmuje', '= 90'], tone: 'host' }, { code: '90 < 100', lines: ['drugi ma', 'więcej'], tone: 'net' }, { code: 'przejmuje', lines: ['tylko z', 'preempt'], tone: 'ok' }],
      note: 'Bez trackingu ruch dalej idzie do routera bez wyjścia.' }] },
    { plik: 'keepalived', pytania: [62, 63, 66, 67, 88, 92, 95, 96, 98], svg: ['warstwy', {
      title: 'keepalived: co może pójść źle?',
      alt: 'Zabezpiecz się przed martwą usługą i przed dwoma głównymi węzłami naraz.',
      rows: [{ name: 'Nginx nie działa', desc: 'track_script pyta /healthz', tag: 'oddaje VIP', tone: 'ok' }, { name: 'weight + nopreempt', desc: 'priorytet spada, a VIP zostaje', tag: 'nie łącz', tone: 'no' }, { name: 'split brain', desc: 'węzły się nie słyszą, oba mają VIP', tag: 'dwa MAC', tone: 'no' }, { name: 'zapora', desc: 'przepuść od drugiego węzła', tag: 'protokół 112', tone: 'net' }, { name: 'zmiana roli', desc: 'skrypt notify: alarm albo API', tag: 'notify', tone: 'vio' }],
      note: 'Split brain sprawdzisz przez arping na adres VIP.' }] },
    { plik: 'gdzie', pytania: [71, 72, 73, 74, 75, 89, 91, 94, 97], svg: ['warstwy', {
      title: 'Co wybrać i jak chronić?',
      alt: 'Sposób na wspólny adres zależy od miejsca, w którym działa usługa.',
      rows: [{ name: 'chmura', desc: 'load balancer albo adres przez API', tag: 'nie VRRP', tone: 'net' }, { name: 'Kubernetes u siebie', desc: 'kube-vip lub MetalLB', tag: 'adres usługi', tone: 'net' }, { name: 'dwie grupy', desc: 'każdy router główny w jednej', tag: 'dzieli ruch', tone: 'vio' }, { name: 'BFD', desc: 'wykrywa awarię sąsiada', tag: 'ułamek sekundy', tone: 'ok' }, { name: 'port użytkownika', desc: 'blokuj protokół 112 i UDP 1985', tag: 'ochrona', tone: 'host' }],
      note: 'FHRP daje zapas, a nie większą wydajność.' }] },
    { plik: 'klient', pytania: [68, 70, 86], svg: ['osCzasu', {
      title: 'Co widzi klient Java?',
      alt: 'Połączenie ze starym węzłem przepada, więc klient musi szybko połączyć się od nowa.',
      actors: ['Klient', 'Stary węzeł', 'Nowy węzeł'],
      steps: [{ who: 1, text: 'awaria', tone: 'no' }, { who: 0, text: 'krótki timeout', tone: 'host' }, { who: 2, text: 'przejmuje VIP', tone: 'net' }, { who: 0, text: 'ponowienie: OK', tone: 'ok' }],
      note: 'Ponawiaj tylko operacje, które można wykonać dwa razy.' }] },
  ],
  '16': [
    { plik: 'wybor', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 78, 80, 81, 82, 83, 84], svg: ['przeplyw', {
      title: 'Pierwsza różnica rozstrzyga',
      alt: 'Router sprawdza cechy ścieżek po kolei i kończy przy pierwszej różnicy.',
      steps: [{ code: 'LOCAL_PREF', lines: ['większy wygrywa', '(domyślnie 100)'], tone: 'net' }, { code: 'AS_PATH', lines: ['krótsza', 'wygrywa'], tone: 'ok' }, { code: 'ORIGIN i MED', lines: ['IGP lepsze niż ?,', 'niższy MED'], tone: 'host' }, { code: 'eBGP, IGP, ID', lines: ['obcy AS, bliżej,', 'niższe ID'], tone: 'vio' }],
      note: 'Na Cisco przed wszystkim jest weight. MED: tylko ten sam sąsiad.' }] },
    { plik: 'petla', pytania: [25, 26, 27, 28, 29, 30, 31, 32], svg: ['przeplyw', {
      title: 'Czy mój numer jest na liście?',
      alt: 'Router odrzuca trasę, która już raz przez niego przeszła.',
      steps: [{ code: 'przychodzi', lines: ['3356 64500', '15169'], tone: 'net' }, { code: 'mój AS', lines: ['64500', 'szukam go'], tone: 'host' }, { code: 'jest na liście', lines: ['trasa już', 'tu była'], tone: 'no' }, { code: 'odrzuć', lines: ['inaczej', 'pętla'], tone: 'no' }],
      note: 'Nie ma mojego numeru: przyjmij. Długość listy nie przeszkadza.' }] },
    { plik: 'aspath', pytania: [33, 34, 35, 36, 37, 38, 66, 99], svg: ['przeplyw', {
      title: 'Jak czytać AS_PATH?',
      alt: 'Sąsiad stoi na początku listy, a właściciel prefiksu na końcu.',
      steps: [{ code: '64510', lines: ['sąsiad, od niego', 'mam trasę'], tone: 'net' }, { code: '3356', lines: ['pośrednik', 'po drodze'], tone: 'host' }, { code: '15169', lines: ['właściciel', '(origin)'], tone: 'ok' }],
      note: 'Każdy AS dopisuje się z przodu, więc źródło zostaje na końcu.' }] },
    { plik: 'prepend', pytania: [39, 40, 41, 42, 43, 44, 79], svg: ['przeplyw', {
      title: 'Ile razy zobaczysz swój numer?',
      alt: 'Router dopisuje swój AS raz, a prepending dodaje kolejne kopie.',
      steps: [{ code: 'polecenie', lines: ['prepend', '64500 64500'], tone: 'net' }, { code: '+ 1 zawsze', lines: ['router dopisuje', '64500'], tone: 'host' }, { code: 'razem 3', lines: ['64500 64500', '64500'], tone: 'ok' }, { code: 'inni wolą', lines: ['krótszą drogę:', 'łącze główne'], tone: 'vio' }],
      note: 'Numeru odbiorcy jeszcze nie ma. Dopisze się, gdy poda trasę dalej.' }] },
    { plik: 'najdluzszy', pytania: [45, 46, 47, 48, 49, 50, 51, 52, 89], svg: ['warstwy', {
      title: 'Najdłuższy pasujący prefiks',
      alt: 'Najpierw odrzuć trasy, które nie pasują, a z reszty wybierz najdłuższą.',
      rows: [{ name: '192.0.2.0/24', desc: '0–255: pasuje 150 i 100', tag: 'pasuje', tone: 'net' }, { name: '192.0.2.0/25', desc: '0–127: pasuje tylko 100', tag: 'wygra dla .100', tone: 'ok' }, { name: '192.0.2.128/26', desc: '128–191: pasuje tylko 150', tag: 'wygra dla .150', tone: 'vio' }, { name: '0.0.0.0/0', desc: 'pasuje zawsze, ale jest najkrótsza', tag: 'na końcu', tone: 'brak' }],
      note: 'Długość AS_PATH nie ma tu znaczenia: to różne wpisy.' }] },
    { plik: 'siatka', pytania: [53, 54, 55, 56, 85, 86, 64, 65], svg: ['warstwy', {
      title: 'iBGP: każdy z każdym',
      alt: 'Router nie podaje dalej tras z iBGP, więc każda para routerów ma swoją sesję.',
      rows: [{ name: '4 routery', desc: '4 × 3 / 2', tag: '6 sesji', tone: 'ok' }, { name: '10 routerów', desc: '10 × 9 / 2', tag: '45 sesji', tone: 'host' }, { name: '20 routerów', desc: '20 × 19 / 2', tag: '190 sesji', tone: 'no' }, { name: 'route reflector', desc: 'przekazuje trasy za innych', tag: 'mniej sesji', tone: 'vio' }, { name: 'dystans', desc: 'eBGP 20, OSPF 110, iBGP 200', tag: 'niższy wygrywa', tone: 'net' }],
      note: 'Router brzegowy podaje siebie jako następny skok: next-hop-self.' }] },
    { plik: 'ile24', pytania: [57, 58, 59, 60, 67, 68, 69, 70], svg: ['warstwy', {
      title: 'Ile sieci /24 jest w bloku?',
      alt: 'Każdy bit różnicy podwaja liczbę sieci.',
      rows: [{ name: '/22', desc: '24 − 22 = 2 bity', tag: '2² = 4', tone: 'ok' }, { name: '/21', desc: '24 − 21 = 3 bity', tag: '2³ = 8', tone: 'ok' }, { name: '/20', desc: '24 − 20 = 4 bity', tag: '2⁴ = 16', tone: 'net' }, { name: '/16', desc: '24 − 16 = 8 bitów', tag: '2⁸ = 256', tone: 'host' }, { name: 'do Internetu', desc: 'najwyżej /24 w IPv4, /48 w IPv6', tag: 'dłuższe odpadną', tone: 'no' }],
      note: 'AS 64512–65534 prywatne, 64496–64511 do przykładów.' }] },
    { plik: 'sesja', pytania: [61, 71, 72, 73, 74, 75, 76, 77, 95], svg: ['przeplyw', {
      title: 'Od konfiguracji do tras',
      alt: 'Sesja BGP przechodzi kolejne stany, a trasy płyną dopiero w Established.',
      steps: [{ code: 'Idle', lines: ['sąsiad wpisany', 'ręcznie'], tone: 'brak' }, { code: 'Active', lines: ['próbuje', 'TCP 179'], tone: 'host' }, { code: 'OpenConfirm', lines: ['ustalają', 'zasady'], tone: 'net' }, { code: 'Established', lines: ['UPDATE:', 'trasy płyną'], tone: 'ok' }],
      note: 'Długo Active? Sprawdź zaporę. W FRR (Policy): brak route-map.' }] },
    { plik: 'zagrozenia', pytania: [87, 88, 90, 93, 94, 96, 98], svg: ['warstwy', {
      title: 'Co może pójść źle w BGP?',
      alt: 'BGP wierzy sąsiadom, więc trasy i sesje trzeba sprawdzać samemu.',
      rows: [{ name: 'hijack', desc: 'ktoś ogłasza cudzy prefiks', tag: 'ROA i RPKI', tone: 'no' }, { name: 'route leak', desc: 'trasy operatora idą do drugiego', tag: 'filtr out', tone: 'no' }, { name: 'za dużo tras', desc: 'błąd sąsiada zapełnia pamięć', tag: 'maximum-prefix', tone: 'host' }, { name: 'atak na sesję', desc: 'przyjmuj tylko TTL 255', tag: 'ttl-security', tone: 'net' }, { name: 'DDoS', desc: 'operator wyrzuca ruch do /32', tag: '65535:666', tone: 'vio' }],
      note: 'Wycofane trasy do DNS: w Javie UnknownHostException.' }] },
    { plik: 'anycast', pytania: [91, 92, 97, 100], svg: ['przeplyw', {
      title: 'Anycast: jeden adres, wiele miast',
      alt: 'BGP prowadzi każdego do jednego z węzłów, a zmiana trasy może zerwać połączenie.',
      steps: [{ code: '1.1.1.1', lines: ['ogłaszany', 'z wielu miast'], tone: 'net' }, { code: 'Warszawa', lines: ['trafia do', 'bliskiego'], tone: 'ok' }, { code: 'zmiana trasy', lines: ['inny węzeł,', 'nie zna Cię'], tone: 'host' }, { code: 'RST', lines: ['połącz się', 'od nowa'], tone: 'no' }],
      note: 'Skąd widać Twój prefiks, sprawdzisz w looking glass.' }] },
  ],
  '17': [
    { plik: 'algorytm', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 47, 58, 78], svg: ['przeplyw', {
      title: 'Dwa pytania ROV',
      alt: 'Najpierw router pyta, czy jakaś ROA obejmuje trasę, a potem, czy któraś pasuje.',
      steps: [{ code: 'obejmuje?', lines: ['żadna ROA:', 'NotFound'], tone: 'brak' }, { code: 'AS zgodny?', lines: ['inny albo AS0:', 'Invalid'], tone: 'no' }, { code: 'długość?', lines: ['ponad maxLength:', 'Invalid'], tone: 'no' }, { code: 'pasuje', lines: ['wystarczy', 'jedna ROA: Valid'], tone: 'ok' }],
      note: 'Krótszy prefiks niż w ROA (np. /16 przy /24) to NotFound.' }] },
    { plik: 'origin', pytania: [41, 42, 43, 44, 45, 73, 74], svg: ['przeplyw', {
      title: 'Który AS sprawdza ROV?',
      alt: 'ROV porównuje z ROA tylko ostatni numer z listy AS_PATH.',
      steps: [{ code: '174', lines: ['sąsiad:', 'nie sprawdza'], tone: 'brak' }, { code: '3356', lines: ['pośrednik:', 'nie sprawdza'], tone: 'brak' }, { code: '64500', lines: ['właściciel:', 'porównaj z ROA'], tone: 'ok' }],
      note: 'ORIGIN (IGP, EGP, INCOMPLETE) to zupełnie inny atrybut.' }] },
    { plik: 'droga', pytania: [48, 49, 50, 51, 52, 53, 54, 92, 94, 99], svg: ['przeplyw', {
      title: 'Od ROA do routera',
      alt: 'Walidator sprawdza podpisy, a router dostaje tylko gotową listę.',
      steps: [{ code: 'ROA', lines: ['właściciel tworzy', 'w portalu RIR'], tone: 'net' }, { code: 'walidator', lines: ['sprawdza', 'podpisy'], tone: 'host' }, { code: 'RTR', lines: ['lista VRP,', 'port 3323'], tone: 'vio' }, { code: 'router', lines: ['porównuje', 'trasy z listą'], tone: 'ok' }],
      note: 'show rpki cache-connection pokazuje, czy router ma walidator.' }] },
    { plik: 'maxlength', pytania: [55, 56, 57, 96, 100], svg: ['warstwy', {
      title: 'Na co pozwala ROA?',
      alt: 'Im więcej pozwala ROA, tym więcej miejsca ma oszust.',
      rows: [{ name: '/16, bez maxLength', desc: 'wolno ogłosić tylko /16', tag: 'bezpiecznie', tone: 'ok' }, { name: '/16, maxLength 24', desc: 'także 256 sieci /24, których nikt nie używa', tag: 'furtka', tone: 'no' }, { name: 'AS0', desc: 'nikt nie może ogłaszać', tag: 'pusty blok', tone: 'net' }],
      note: 'ROA ma odpowiadać temu, co naprawdę ogłaszasz.' }] },
    { plik: 'granice', pytania: [60, 61, 62, 63, 64, 65, 66, 97], svg: ['warstwy', {
      title: 'Czego ROV nie zatrzyma?',
      alt: 'ROV zna właściciela, ale nie wie, czy droga do niego jest prawdziwa.',
      rows: [{ name: 'obcy właściciel', desc: 'ostatni AS inny niż w ROA', tag: 'ROV: Invalid', tone: 'ok' }, { name: 'podrobiony koniec', desc: 'oszust dopisuje prawdziwy AS na końcu', tag: 'ROV: Valid', tone: 'no' }, { name: 'route leak', desc: 'prawdziwa trasa, zła droga', tag: 'ROV: Valid', tone: 'no' }, { name: 'co pomaga', desc: 'filtry, peerlock, role BGP', tag: 'ASPA', tone: 'net' }],
      note: 'Samo obniżenie LOCAL_PREF nie zatrzyma dłuższego prefiksu.' }] },
    { plik: 'incydenty', pytania: [67, 68, 69, 70], svg: ['warstwy', {
      title: 'Cztery znane awarie',
      alt: 'Trzy razy winna była cudza trasa, raz własny błąd.',
      rows: [{ name: 'YouTube 2008', desc: 'obcy operator ogłosił dokładniejszy /24', tag: 'hijack', tone: 'no' }, { name: 'Route 53, 2018', desc: 'fałszywy DNS, kradzież kryptowalut', tag: 'hijack', tone: 'no' }, { name: 'KlaySwap 2022', desc: 'podmieniony skrypt JavaScript', tag: 'hijack', tone: 'no' }, { name: 'Facebook 2021', desc: 'wycofane własne trasy do DNS', tag: 'własny błąd', tone: 'host' }],
      note: 'Skutek widać w aplikacji, choć jej kod się nie zmienił.' }] },
    { plik: 'migracja', pytania: [75, 76, 77, 90], svg: ['przeplyw', {
      title: 'Zmiana operatora bez przerwy',
      alt: 'Nowa ROA musi istnieć, zanim nowy AS ogłosi prefiks.',
      steps: [{ code: '1. dodaj', lines: ['ROA dla', 'nowego AS'], tone: 'net' }, { code: '2. potwierdź', lines: ['walidator', 'pokazuje Valid'], tone: 'host' }, { code: '3. przełącz', lines: ['ogłasza', 'nowy AS'], tone: 'ok' }, { code: '4. usuń', lines: ['starą ROA', 'na końcu'], tone: 'brak' }],
      note: 'Tak samo przy chmurze i ochronie DDoS. Zła ROA: awaria u części sieci.' }] },
    { plik: 'wygasniecie', pytania: [59, 71, 72, 93, 95], svg: ['przeplyw', {
      title: 'Gdy walidator milknie',
      alt: 'Bez świeżej listy ochrona znika, a ruch działa dalej, więc nikt nie widzi problemu.',
      steps: [{ code: 'walidator', lines: ['przestaje', 'działać'], tone: 'no' }, { code: 'stara lista', lines: ['działa jeszcze', 'jakiś czas'], tone: 'host' }, { code: 'NotFound', lines: ['lista znika,', 'fałszywe wchodzą'], tone: 'no' }, { code: 'drugi', lines: ['inny program', 'i alarm'], tone: 'ok' }],
      note: 'Reguła: deny dla Invalid, Valid i NotFound przechodzą.' }] },
    { plik: 'aplikacja', pytania: [85, 86, 87, 88, 89], svg: ['warstwy', {
      title: 'Co chroni aplikację?',
      alt: 'Gdy trasa zawiedzie, aplikację bronią warstwy powyżej.',
      rows: [{ name: 'TLS', desc: 'obcy serwer nie ma certyfikatu', tag: 'handshake pada', tone: 'ok' }, { name: 'CAA', desc: 'kto może wydać certyfikat', tag: 'rekord DNS', tone: 'net' }, { name: 'wiele punktów', desc: 'CA sprawdza domenę z kilku sieci', tag: 'trudniej oszukać', tone: 'net' }, { name: 'integrity', desc: 'przeglądarka liczy hash skryptu', tag: 'stop podmianie', tone: 'vio' }, { name: 'dostępność', desc: 'pakiety i tak idą do obcego', tag: 'TLS nie pomoże', tone: 'no' }],
      note: 'Nigdy nie wyłączaj sprawdzania certyfikatu.' }] },
    { plik: 'kontrole', pytania: [79, 80, 81, 82, 83, 84, 91, 98], svg: ['warstwy', {
      title: 'Zapobiega czy wykrywa?',
      alt: 'Część narzędzi zatrzymuje problem, a część tylko o nim mówi.',
      rows: [{ name: 'ROV', desc: 'odrzuca trasy niezgodne z ROA', tag: 'zapobiega', tone: 'ok' }, { name: 'filtry z IRR', desc: 'co klient może ogłaszać', tag: 'zapobiega', tone: 'ok' }, { name: 'TCP-AO', desc: 'chroni sesję między routerami', tag: 'zapobiega', tone: 'ok' }, { name: 'BCP 38', desc: 'odrzuca fałszywe adresy źródłowe', tag: 'zapobiega', tone: 'ok' }, { name: 'BGPalerter', desc: 'alarm o obcym ogłoszeniu', tag: 'wykrywa', tone: 'host' }, { name: 'RIPEstat', desc: 'sprawdzasz ręcznie stan prefiksu', tag: 'wykrywa', tone: 'host' }],
      note: 'MANRS to zbiór zasad, a nie program.' }] },
  ],
  '18': [
    { plik: 'brama', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 43, 44, 45, 100], svg: ['skala', {
      title: 'Czy brama leży w podsieci hosta?',
      alt: 'Przy masce /25 klient .130 i brama .1 są w dwóch różnych podsieciach.',
      parts: [{ label: '10.1.0.0 – 10.1.0.127', sub: 'pierwsza połowa: 10.1.0.0/25', tone: 'no' }, { label: '10.1.0.128 – 10.1.0.255', sub: 'druga połowa: 10.1.0.128/25', tone: 'net' }],
      marks: [{ part: 0, at: 0.2, label: 'brama .1', tone: 'no' }, { part: 1, at: 0.2, label: 'klient .130', tone: 'net' }],
      note: 'Maska /24 łączy obie połowy i brama staje się sąsiadem.' }] },
    { plik: 'bloki', pytania: [13, 14, 15, 16, 17, 18, 19, 20], svg: ['warstwy', {
      title: 'Ile adresów ma blok?',
      alt: 'Każdy kolejny bit maski dzieli blok na pół.',
      rows: [{ name: '/20', desc: '4096 adresów, trzeci bajt co 16: 0, 16, 32', tag: '4096', tone: 'net' }, { name: '/24', desc: 'cały ostatni bajt: 0–255', tag: '256', tone: 'net' }, { name: '/25', desc: 'bloki od 0 i 128', tag: '128', tone: 'host' }, { name: '/26', desc: 'bloki od 0, 64, 128, 192', tag: '64', tone: 'host' }, { name: '/27', desc: 'bloki od 0, 32, 64, 96, 128…', tag: '32', tone: 'vio' }, { name: '/28', desc: 'bloki od 0, 16, 32, 48, 64…', tag: '16', tone: 'vio' }, { name: '/30', desc: 'bloki co 4: 0, 4, 8, 12…', tag: '4', tone: 'ok' }],
      note: 'Zakres zaczyna się na początku bloku, a nie na adresie hosta.' }] },
    { plik: 'nat', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 49, 50, 51, 72, 96], svg: ['przeplyw', {
      title: 'Dlaczego odpowiedź nie wraca?',
      alt: 'Gdy adres nie pasuje do reguły NAT, serwer widzi prywatne źródło i nie ma dokąd odpisać.',
      steps: [{ code: '10.1.0.130', lines: ['klient wysyła', 'pakiet'], tone: 'net' }, { code: '-s 10.1.0.0/25', lines: ['obejmuje tylko .0–.127', 'licznik: 0'], tone: 'no' }, { code: 'źródło: .130', lines: ['wychodzi adres', 'prywatny'], tone: 'host' }, { code: 'serwer', lines: ['nie zna trasy', 'do 10.0.0.0/8'], tone: 'no' }],
      note: 'Po zmianie reguły na /24 serwer widzi 203.0.113.1.' }] },
    { plik: 'rozmiar', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 78, 79], svg: ['warstwy', {
      title: 'Co mieści się w MTU 1400?',
      alt: 'Od MTU odejmujesz 28 bajtów dla pinga i 40 bajtów dla TCP.',
      rows: [{ name: 'ping -s 1372', desc: '20 B IPv4 + 8 B ICMP + 1372 B danych = 1400 B', tag: 'przejdzie', tone: 'ok' }, { name: 'ping -s 1373', desc: '20 B IPv4 + 8 B ICMP + 1373 B danych = 1401 B', tag: 'Frag needed', tone: 'no' }, { name: 'TCP, MSS 1360', desc: '20 B IPv4 + 20 B TCP + 1360 B danych = 1400 B', tag: 'przejdzie', tone: 'ok' }, { name: 'TCP, MSS 1460', desc: '20 B IPv4 + 20 B TCP + 1460 B danych = 1500 B', tag: 'za duży', tone: 'no' }],
      note: 'Dla IPv6 nagłówek IP ma 40 B zamiast 20 B.' }] },
    { plik: 'petla', pytania: [46, 47, 48, 62, 63, 94, 95], svg: ['osCzasu', {
      title: 'Odpowiedź serwera krąży między R2 i R3',
      alt: 'Oba routery odsyłają odpowiedź do siebie, a TTL spada, aż pakiet zniknie.',
      actors: ['R2', 'R3'],
      steps: [{ who: 1, text: 'od serwera', tone: 'net' }, { who: 0, text: 'domyślna → R3', tone: 'no' }, { who: 1, text: 'LAN jest za R2', tone: 'no' }, { who: 0, text: 'domyślna → R3', tone: 'no' }, { who: 0, text: 'TTL 0: koniec', tone: 'host' }],
      note: 'Naprawa: na R2 trasa 10.1.0.0/24 przez R1.' }] },
    { plik: 'pmtud', pytania: [52, 53, 54, 55, 65, 66, 68, 73, 74, 93, 98, 99], svg: ['osCzasu', {
      title: 'Czarna dziura: małe działa, duże wisi',
      alt: 'Serwer powtarza za duży pakiet, bo nie dostał wiadomości o mniejszym MTU.',
      actors: ['serwer', 'R3', 'klient'],
      steps: [{ who: 0, text: 'nagłówki, mały', tone: 'net' }, { who: 2, text: 'HTTP 200', tone: 'ok' }, { who: 0, text: '1500 B z DF', tone: 'net' }, { who: 1, text: 'ICMP → DROP', tone: 'no' }, { who: 0, text: 'znowu 1500 B', tone: 'no' }],
      note: 'Przepuść ICMP typ 3 kod 4. MSS clamping pomoże tylko TCP.' }] },
    { plik: 'java', pytania: [56, 57, 58, 80, 81, 82, 83, 84], svg: ['warstwy', {
      title: 'Co mówi wyjątek w Javie?',
      alt: 'Szybki błąd to jasna odpowiedź, a czekanie oznacza, że pakiet gdzieś zginął.',
      rows: [{ name: 'od razu', desc: 'SocketException: Network is unreachable', tag: 'brak trasy', tone: 'host' }, { name: 'od razu', desc: 'ConnectException: serwer odesłał RST', tag: 'zamknięty port', tone: 'vio' }, { name: 'po connectTimeout', desc: 'HttpConnectTimeoutException: SYN bez odpowiedzi', tag: 'trasa, NAT, DROP', tone: 'no' }, { name: 'HTTP 200 i cisza', desc: 'treść nie dochodzi', tag: 'MTU', tone: 'no' }],
      note: 'Daj limit na całą wymianę, a nie tylko na połączenie.' }] },
    { plik: 'lancuchy', pytania: [69, 70, 71, 85, 86, 87, 88], svg: ['warstwy', {
      title: 'Który łańcuch widzi pakiet?',
      alt: 'Własne ICMP routera idzie przez OUTPUT, a cudzy ruch przez FORWARD.',
      rows: [{ name: 'INPUT', desc: 'ruch do samego routera, np. SSH', tag: 'do mnie', tone: 'net' }, { name: 'OUTPUT', desc: 'ruch, który router sam tworzy, np. Frag Needed', tag: 'ode mnie', tone: 'no' }, { name: 'FORWARD', desc: 'ruch klienta do serwera i z powrotem', tag: 'przeze mnie', tone: 'ok' }, { name: 'POSTROUTING', desc: 'tabela nat: zmiana adresu źródłowego', tag: 'na wyjściu', tone: 'vio' }],
      note: 'W labie OUTPUT blokuje ICMP, więc FORWARD działa, a PMTUD nie.' }] },
    { plik: 'dowod', pytania: [64, 67, 91, 92], svg: ['warstwy', {
      title: 'Co widać na serwerze?',
      alt: 'tcpdump po stronie serwera mówi, w którą stronę szukać usterki.',
      rows: [{ name: 'nic', desc: 'żądanie zginęło w drodze tam', tag: 'trasa tam, DROP', tone: 'no' }, { name: 'źródło prywatne', desc: 'dotarło, ale bez translacji', tag: 'NAT', tone: 'no' }, { name: 'odpowiedź wychodzi', desc: 'dotarła tam, ginie w drodze powrotnej', tag: 'droga powrotna', tone: 'host' }, { name: 'te same 1500 B', desc: 'duży pakiet bez potwierdzenia', tag: 'MTU', tone: 'vio' }],
      note: 'Klient w każdym z tych przypadków widzi tylko czekanie.' }] },
  ],
};
