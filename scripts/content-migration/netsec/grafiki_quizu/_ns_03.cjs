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
};
