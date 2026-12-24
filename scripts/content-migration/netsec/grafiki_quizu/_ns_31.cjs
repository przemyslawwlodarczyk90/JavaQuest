module.exports = {
  '01': [
    { plik: 'prezes', pytania: [1, 2, 3, 65, 81, 82], svg: ['warstwy', {
      title: 'Prezes z wynajętego serwera',
      alt: 'Wiadomość nr 2.',
      rows: [{ name: 'From i EHLO', desc: 'wpisał je nadawca', tag: 'to słowa', tone: 'host' }, { name: '203.0.113.66', desc: 'zapisał nasz mx', tag: 'to fakt', tone: 'ok' }, { name: 'SPF firmy', desc: 'tego serwera nie ma na liście', tag: 'fail', tone: 'no' }],
      note: 'Przy p=reject list nie wejdzie do skrzynki.' }] },
    { plik: 'firrna', pytania: [4, 5, 6, 69, 90], svg: ['warstwy', {
      title: 'Dwie litery udają jedną',
      alt: 'Wiadomość „Dział IT”.',
      rows: [{ name: 'firma.example', desc: 'm', tag: 'prawdziwa', tone: 'ok' }, { name: 'firrna.example', desc: 'r i n', tag: 'cudza', tone: 'no' }, { name: 'SPF, DKIM, DMARC', desc: 'sprawdzają domenę firrna', tag: 'pass', tone: 'host' }],
      note: 'Podpis jest prawdziwy, tylko domena nie ta.' }] },
    { plik: 'faktura', pytania: [7, 8, 9, 87, 88], svg: ['warstwy', {
      title: 'Dwie domeny i wszystko w porządku',
      alt: 'Faktura od dostawcy.',
      rows: [{ name: 'koperta', desc: 'odbicia.wysylka.example', tag: 'SPF', tone: 'net' }, { name: 'podpis DKIM', desc: 'dostawca.example', tag: 'zgodny', tone: 'ok' }, { name: 'From', desc: 'dostawca.example', tag: 'zgodny', tone: 'ok' }],
      note: 'Numer rachunku i tak porównaj z umową.' }] },
    { plik: 'okrezna', pytania: [10, 11, 12, 66, 67, 68, 99], svg: ['przeplyw', {
      title: 'List okrężną drogą',
      alt: 'Wiadomość nr 5.',
      steps: [{ code: 'nadawca', lines: ['podpisuje', 'list'], tone: 'ok' }, { code: 'stara skrzynka', lines: ['przesyła', 'dalej'], tone: 'net' }, { code: 'SPF', lines: ['obcy serwer:', 'fail'], tone: 'host' }, { code: 'DKIM', lines: ['podpis cały:', 'pass'], tone: 'ok' }],
      note: 'DMARC wystarcza jeden zgodny wynik.' }] },
    { plik: 'zegar', pytania: [13, 14, 15, 83, 84], svg: ['warstwy', {
      title: 'Wyszedł po tym, jak przyszedł',
      alt: 'Wiadomość nr 4.',
      rows: [{ name: '09:00:06', desc: 'nasz mx, 198.51.100.200', tag: 'prawda', tone: 'ok' }, { name: '10:30:00', desc: 'brama1 banku', tag: 'zmyślone', tone: 'no' }, { name: '10:29:58', desc: 'system banku', tag: 'zmyślone', tone: 'no' }],
      note: 'Zgłaszaj adres z granicy, a nie banku.' }] },
    { plik: 'swiadectwo', pytania: [16, 17, 18, 74], svg: ['przeplyw', {
      title: 'Świadectwo wypisane przez ucznia',
      alt: 'Cudzy Authentication-Results.',
      steps: [{ code: 'oszust', lines: ['dopisuje', 'dmarc=pass'], tone: 'no' }, { code: 'nasz mx', lines: ['usuwa', 'cudzy wpis'], tone: 'ok' }, { code: 'nasz mx', lines: ['dodaje', 'własny wynik'], tone: 'ok' }, { code: 'filtr', lines: ['czyta tylko', 'prawdziwy'], tone: 'net' }],
      note: 'Bez sprzątania filtr uwierzy oszustowi.' }] },
    { plik: 'eml', pytania: [19, 20, 21, 75], svg: ['warstwy', {
      title: 'Co zostaje z listu?',
      alt: 'Zgłoszenie phishingu.',
      rows: [{ name: 'zrzut ekranu', desc: 'sam wygląd', tag: 'bez drogi', tone: 'no' }, { name: 'przekaż dalej', desc: 'nowy list, nowe nagłówki', tag: 'bez drogi', tone: 'no' }, { name: 'plik .eml', desc: 'wszystkie stemple i treść', tag: 'komplet', tone: 'ok' }],
      note: 'Przycisk „zgłoś” powinien dołączać plik.' }] },
    { plik: 'odpowiedz', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Odpowiedź do oszusta',
      alt: 'Reply-To.',
      steps: [{ code: 'From', lines: ['prezes', 'firmy'], tone: 'host' }, { code: 'Anna', lines: ['klika', 'Odpowiedz'], tone: 'net' }, { code: 'Reply-To', lines: ['poczta-szybka', '.example'], tone: 'no' }, { code: 'telefon', lines: ['znany numer', 'prezesa'], tone: 'ok' }],
      note: 'Pytanie w tym samym wątku dostanie oszust.' }] },
    { plik: 'miasto', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Zamknięta cała poczta w mieście',
      alt: 'Co blokować?',
      rows: [{ name: 'IP dużej usługi', desc: 'tysiące uczciwych firm', tag: 'za szeroko', tone: 'no' }, { name: 'konto lub domena', desc: 'należy do oszusta', tag: 'celnie', tone: 'ok' }, { name: 'adres URL', desc: 'należy do oszusta', tag: 'celnie', tone: 'ok' }],
      note: 'Najpierw policz, kto jeszcze z tego adresu pisze.' }] },
    { plik: 'zalogowany', pytania: [28, 29, 30, 70, 71], svg: ['warstwy', {
      title: 'Litery po słowie with',
      alt: 'Jak przyjęto wiadomość?',
      rows: [{ name: 'ESMTP', desc: 'zwykła rozmowa', tag: 'port 25', tone: 'net' }, { name: 'ESMTPS', desc: 'z szyfrowaniem TLS', tag: 'S', tone: 'ok' }, { name: 'ESMTPSA', desc: 'ktoś się zalogował', tag: 'S i A', tone: 'host' }],
      note: 'Zalogowany to jeszcze nie właściciel konta.' }] },
    { plik: 'formularz', pytania: [31, 32, 33, 77, 78, 95], svg: ['warstwy', {
      title: 'Kto pisze z formularza?',
      alt: 'Pola wiadomości ze sklepu.',
      rows: [{ name: 'From: klient', desc: 'sklep udaje klienta', tag: 'odrzucone', tone: 'no' }, { name: 'From: sklep', desc: 'pisze własna domena', tag: 'dobrze', tone: 'ok' }, { name: 'Reply-To: klient', desc: 'tam pójdzie odpowiedź', tag: 'dobrze', tone: 'ok' }],
      note: 'Obsługa nadal klika „Odpowiedz”.' }] },
    { plik: 'enter', pytania: [34, 35, 36, 79, 96], svg: ['przeplyw', {
      title: 'Enter w temacie',
      alt: 'Wstrzyknięty nagłówek.',
      steps: [{ code: 'Ala', lines: ['zwykły', 'temat'], tone: 'ok' }, { code: 'CR LF', lines: ['zaczyna', 'nowy wiersz'], tone: 'no' }, { code: 'Bcc: x', lines: ['nowy', 'odbiorca'], tone: 'no' }, { code: 'walidacja', lines: ['błąd,', 'nic nie wyszło'], tone: 'ok' }],
      note: 'Sprawdź też wersję biblioteki poczty.' }] },
    { plik: 'odbicia', pytania: [37, 38, 39, 62], svg: ['przeplyw', {
      title: 'Adresat nieznany',
      alt: 'Skrzynka z Return-Path.',
      steps: [{ code: 'sklep', lines: ['pisze na', 'zły adres'], tone: 'host' }, { code: 'odbicie', lines: ['wraca na', 'kopertę'], tone: 'no' }, { code: 'aplikacja', lines: ['czyta', 'odbicie'], tone: 'ok' }, { code: 'adres', lines: ['więcej', 'nie pisz'], tone: 'ok' }],
      note: 'Na widoczny From odbicia mogą nie przyjść.' }] },
    { plik: 'nazwa', pytania: [40, 41, 42, 61, 93, 94], svg: ['warstwy', {
      title: 'Podpis to nie adres',
      alt: 'Co naprawdę jest w polu From?',
      rows: [{ name: 'przed nawiasem', desc: 'prezes@firma.example', tag: 'dowolny tekst', tone: 'no' }, { name: 'między < i >', desc: 'x@atak.example', tag: 'adres', tone: 'ok' }],
      note: 'Telefon często pokazuje tylko pierwszą część.' }] },
    { plik: 'zegarki', pytania: [43, 44, 45, 85, 86, 91, 92], svg: ['warstwy', {
      title: 'Trzy zegary, jedna chwila',
      alt: 'Czasy z nagłówków.',
      rows: [{ name: '08:00:02 +0000', desc: 'C, najwcześniej', tag: '08:00:02 UTC', tone: 'ok' }, { name: '03:00:04 -0500', desc: 'B, dwie sekundy później', tag: '08:00:04 UTC', tone: 'ok' }, { name: '09:00:06 +0100', desc: 'A, na końcu', tag: '08:00:06 UTC', tone: 'ok' }],
      note: 'Najpierw jedna strefa, potem porównanie.' }] },
    { plik: 'jedna', pytania: [46, 47, 48, 76, 97, 98], svg: ['warstwy', {
      title: 'Jeden list, 44 koperty',
      alt: 'Szukanie całej kampanii.',
      rows: [{ name: 'Message-ID', desc: 'ten sam numer', tag: 'bywa zmieniany', tone: 'host' }, { name: 'IP i Reply-To', desc: 'serwer i adres oszusta', tag: 'trwalsze', tone: 'ok' }, { name: 'link lub załącznik', desc: 'cel oszustwa', tag: 'trwalsze', tone: 'ok' }],
      note: 'Oryginały zabezpiecz, zanim coś usuniesz.' }] },
    { plik: 'slaby', pytania: [49, 50, 51, 89], svg: ['warstwy', {
      title: 'Żółte światło',
      alt: 'Jak mocny jest ślad?',
      rows: [{ name: 'HELO inne niż rDNS', desc: '300 uczciwych też tak ma', tag: 'słaby', tone: 'host' }, { name: 'SPF fail', desc: 'bywa przy przekazaniu', tag: 'średni', tone: 'host' }, { name: 'DMARC fail', desc: 'w labie same oszustwa', tag: 'mocny', tone: 'no' }],
      note: 'Słaby ślad dodaje punkt, ale nie blokuje.' }] },
    { plik: 'przejete', pytania: [52, 53, 54, 80], svg: ['przeplyw', {
      title: 'Prawdziwa skrzynka, zły człowiek',
      alt: 'Przejęte konto dostawcy.',
      steps: [{ code: 'oszust', lines: ['zna', 'hasło'], tone: 'no' }, { code: 'skrzynka', lines: ['wysyła', 'naprawdę'], tone: 'host' }, { code: 'DMARC', lines: ['domena się', 'zgadza'], tone: 'host' }, { code: 'telefon', lines: ['numer', 'z umowy'], tone: 'ok' }],
      note: 'Poczta potwierdza domenę, a nie zamiary.' }] },
    { plik: 'wklejone', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co jest w nagłówkach?',
      alt: 'Publiczny analizator.',
      rows: [{ name: 'adresy i temat', desc: 'klient i umowa', tag: 'wyszły', tone: 'no' }, { name: 'nazwy serwerów', desc: 'mapa sieci', tag: 'wyszły', tone: 'no' }, { name: 'lokalny program', desc: 'ten sam wynik', tag: 'zostaje u nas', tone: 'ok' }],
      note: 'Sprawdź, co serwis robi z wklejonym tekstem.' }] },
    { plik: 'stemple', pytania: [58, 59, 60, 63, 64, 72, 73], svg: ['warstwy', {
      title: 'Stemple od góry',
      alt: 'Kolejność wpisów Received.',
      rows: [{ name: 'skrzynki', desc: 'nasz, najnowszy', tag: 'ufaj', tone: 'ok' }, { name: 'filtr', desc: 'nasz', tag: 'ufaj', tone: 'ok' }, { name: 'mx', desc: 'nasz: tu jest granica', tag: 'ufaj', tone: 'ok' }, { name: 'wszystko niżej', desc: 'przyszło razem z listem', tag: 'twierdzenie', tone: 'no' }],
      note: 'Poczta wewnętrzna nie przechodzi przez tę granicę.' }] },
  ],
};
