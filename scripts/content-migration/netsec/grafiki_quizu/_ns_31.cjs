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
  '02': [
    { plik: 'wyrownanie', pytania: [1, 2, 3, 63, 64], svg: ['warstwy', {
      title: 'Dwa razy pass, a razem fail',
      alt: 'Newsletter sklepu.',
      rows: [{ name: 'koperta (SPF)', desc: 'odbicia.newsletter.example', tag: 'pass', tone: 'host' }, { name: 'podpis (DKIM)', desc: 'newsletter.example', tag: 'pass', tone: 'host' }, { name: 'From', desc: 'sklep.example', tag: 'nie pasuje', tone: 'no' }, { name: 'podpis po naprawie', desc: 'sklep.example', tag: 'DMARC pass', tone: 'ok' }],
      note: 'DMARC pyta, czy to ta sama domena.' }] },
    { plik: 'kolejnosc', pytania: [4, 5, 6, 75, 83, 84], svg: ['warstwy', {
      title: 'Dwa razy p=reject',
      alt: 'Ile własnych listów odrzucono dziennie?',
      rows: [{ name: 'pierwszego dnia', desc: 'przed naprawą nadawców', tag: '14 190', tone: 'no' }, { name: 'na końcu', desc: 'po naprawie i próbach', tag: '40', tone: 'ok' }],
      note: 'Uczciwych listów jest 17 390 dziennie.' }] },
    { plik: 'limit', pytania: [7, 8, 9, 65, 66, 67, 85, 86, 99], svg: ['warstwy', {
      title: 'Dziesięć pytań i koniec',
      alt: 'v=spf1 mx include:A include:B',
      rows: [{ name: 'mx', desc: 'jedno pytanie', tag: '1', tone: 'ok' }, { name: 'include:A', desc: 'ono samo i 3 w środku', tag: '4', tone: 'host' }, { name: 'include:B', desc: 'ono samo i 2 w środku', tag: '3', tone: 'host' }, { name: 'razem', desc: 'limit wynosi 10', tag: '8', tone: 'ok' }],
      note: 'ip4 nic nie kosztuje. Dostawca może dołożyć swoje.' }] },
    { plik: 'dwalisty', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Dwie listy na drzwiach',
      alt: 'Rekordy SPF jednej domeny.',
      rows: [{ name: 'v=spf1 … -all', desc: 'serwer firmy', tag: 'dobry', tone: 'host' }, { name: 'v=spf1 … -all', desc: 'nowa usługa', tag: 'dobry', tone: 'host' }, { name: 'oba naraz', desc: 'dla każdego nadawcy', tag: 'permerror', tone: 'no' }, { name: 'jeden wspólny', desc: 'serwer i usługa', tag: 'działa', tone: 'ok' }],
      note: 'Licz rekordy, a nie tylko je czytaj.' }] },
    { plik: 'pieczec', pytania: [13, 14, 15, 76, 94], svg: ['warstwy', {
      title: 'Co psuje pieczęć?',
      alt: 'DKIM w trybie relaxed.',
      rows: [{ name: 'nowy Received', desc: 'podpis go nie obejmuje', tag: 'pass', tone: 'ok' }, { name: 'dodatkowe spacje', desc: 'relaxed je pomija', tag: 'pass', tone: 'ok' }, { name: '[lista] w temacie', desc: 'temat się zmienił', tag: 'fail', tone: 'no' }, { name: 'stopka w treści', desc: 'treść się zmieniła', tag: 'fail', tone: 'no' }],
      note: 'Dlatego domena ludzi z list wymaga ostrożności.' }] },
    { plik: 'sasiad', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Paczka od sąsiada',
      alt: 'Przekazana wiadomość.',
      rows: [{ name: 'SPF', desc: 'kuriera nie ma na liście', tag: 'fail', tone: 'host' }, { name: 'DKIM', desc: 'pieczęć jest cała', tag: 'pass', tone: 'ok' }, { name: 'DMARC', desc: 'wystarcza jedno', tag: 'pass', tone: 'ok' }],
      note: 'Przekazanie nie psuje podpisu, dopiero zmiana treści.' }] },
    { plik: 'zmyslona', pytania: [19, 20, 21, 37, 38, 39, 72, 87], svg: ['warstwy', {
      title: 'Który rekord decyduje?',
      alt: 'Wiadomości spod firma.example.',
      rows: [{ name: 'hr', desc: 'ma własny rekord', tag: 'none', tone: 'host' }, { name: 'poczta', desc: 'istnieje, działa sp', tag: 'quarantine', tone: 'ok' }, { name: 'zarzad', desc: 'nie istnieje, działa np', tag: 'reject', tone: 'ok' }],
      note: 'Własny rekord subdomeny wygrywa z głównym.' }] },
    { plik: 'polkartki', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Podpisane pół kartki',
      alt: 'Tag l= w DKIM.',
      rows: [{ name: 'początek treści', desc: 'objęty podpisem', tag: 'l=', tone: 'ok' }, { name: 'nowy numer konta', desc: 'dopisany dalej', tag: 'nadal pass', tone: 'no' }, { name: 'bez l=', desc: 'podpis obejmuje wszystko', tag: 'fail', tone: 'ok' }],
      note: 'Dopisek ma zepsuć podpis.' }] },
    { plik: 'dwafrom', pytania: [25, 26, 27, 95, 96], svg: ['warstwy', {
      title: 'Doklejony nadawca',
      alt: 'Dwa nagłówki From.',
      rows: [{ name: 'From na górze', desc: 'doklejony, widzi go człowiek', tag: 'niepodpisany', tone: 'no' }, { name: 'From na dole', desc: 'prawdziwy', tag: 'podpisany', tone: 'ok' }, { name: 'h=from:from', desc: 'drugiego ma nie być', tag: 'fail', tone: 'ok' }],
      note: 'DKIM liczy powtórzone nagłówki od dołu.' }] },
    { plik: 'pct', pytania: [28, 29, 30, 70, 71, 73], svg: ['warstwy', {
      title: 'Miało być dziesięć procent',
      alt: 'p=reject; pct=10.',
      rows: [{ name: 'stary odbiorca', desc: 'rozumie pct', tag: '10%', tone: 'host' }, { name: 'RFC 9989', desc: 'pct już nie zna', tag: '100%', tone: 'no' }, { name: 't=y', desc: 'prosi o stopień niżej', tag: 'quarantine', tone: 'ok' }],
      note: 'Zacznij od słabszej polityki, a nie od procentów.' }] },
    { plik: 'nieznany', pytania: [31, 32, 33, 82, 97], svg: ['warstwy', {
      title: 'Jeden adres w trzech wierszach',
      alt: '192.0.2.99 w raporcie.',
      rows: [{ name: 'koperta sklepu', desc: 'SPF i DKIM fail', tag: '900', tone: 'no' }, { name: 'koperta vps', desc: 'SPF i DKIM fail', tag: '350', tone: 'no' }, { name: 'From: faktury', desc: 'zmyślona subdomena', tag: '120', tone: 'no' }, { name: 'razem', desc: 'nikt go nie zna', tag: '1370', tone: 'no' }],
      note: 'Nie dopisuj go do SPF.' }] },
    { plik: 'obciety', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Klucz ucięty w połowie',
      alt: '392 znaki w rekordzie TXT.',
      rows: [{ name: 'jeden napis', desc: 'mieści najwyżej', tag: '255 bajtów', tone: 'no' }, { name: 'dwa napisy', desc: 'odbiorca je sklei', tag: '392 znaki', tone: 'ok' }],
      note: 'Sprawdzaj w dig, a nie w panelu.' }] },
    { plik: 'pusty', pytania: [40, 41, 42, 93], svg: ['warstwy', {
      title: 'Który dom zamknąć od razu?',
      alt: 'Trzy domeny.',
      rows: [{ name: 'nic nie wysyła', desc: '-all i p=reject', tag: 'dziś', tone: 'ok' }, { name: 'tylko potwierdzenia', desc: 'najpierw raporty i naprawa', tag: 'potem reject', tone: 'host' }, { name: 'poczta 300 osób', desc: 'listy psują podpis', tag: 'quarantine', tone: 'net' }],
      note: 'Pusty dom nie ma czego stracić.' }] },
    { plik: 'zgoda', pytania: [43, 44, 45, 77], svg: ['przeplyw', {
      title: 'Zgoda na cudzą pocztę',
      alt: 'Raporty do firmy analitycznej.',
      steps: [{ code: 'sklep', lines: ['rua wskazuje', 'firmę'], tone: 'net' }, { code: 'odbiorca', lines: ['pyta DNS', 'firmy'], tone: 'host' }, { code: 'firma', lines: ['rekord', 'ze zgodą'], tone: 'ok' }, { code: 'raport', lines: ['dzienny spis', 'wysłany'], tone: 'ok' }],
      note: 'Bez zgody można by zasypać raportami obcego.' }] },
    { plik: 'pieczatka', pytania: [46, 47, 48, 62, 69, 89, 90], svg: ['przeplyw', {
      title: 'Wymiana pieczątki',
      alt: 'Nowy klucz DKIM.',
      steps: [{ code: 's2027', lines: ['klucz publiczny', 'w DNS'], tone: 'net' }, { code: 'podpis', lines: ['przełącz', 'na s2027'], tone: 'ok' }, { code: 'kolejki', lines: ['kilka dni', 'ze starym'], tone: 'host' }, { code: 's2026', lines: ['puste p=', 'odwołany'], tone: 'no' }],
      note: 'Po wycieku nie czekaj, odwołaj od razu.' }] },
    { plik: 'reklamy', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Reklamy psują opinię zamówieniom',
      alt: 'Skargi na spam.',
      rows: [{ name: 'limit', desc: 'najlepiej 0,1%', tag: 'poniżej 0,3%', tone: 'ok' }, { name: 'teraz', desc: 'cała domena razem', tag: '0,5%', tone: 'no' }, { name: 'news.sklep.example', desc: 'osobno, z wypisaniem', tag: 'oddzielone', tone: 'ok' }],
      note: 'Kto nie znajdzie „wypisz”, kliknie „spam”.' }] },
    { plik: 'wszyscy', pytania: [52, 53, 54, 68], svg: ['warstwy', {
      title: 'Jeden znak na końcu',
      alt: 'Mechanizm all w SPF.',
      rows: [{ name: '-all', desc: 'reszta świata: nie', tag: 'fail', tone: 'ok' }, { name: '~all', desc: 'reszta świata: raczej nie', tag: 'softfail', tone: 'ok' }, { name: '?all', desc: 'nic nie mówi', tag: 'neutral', tone: 'host' }, { name: '+all', desc: 'reszta świata: tak', tag: 'pass', tone: 'no' }],
      note: 'Przy +all lista przed nim nic nie znaczy.' }] },
    { plik: 'portier', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Portier, który nie spojrzał',
      alt: 'Kolejność ocen.',
      steps: [{ code: 'SPF', lines: ['fail', 'zapisz'], tone: 'host' }, { code: 'DKIM', lines: ['pass', 'zapisz'], tone: 'ok' }, { code: 'DMARC', lines: ['jeden', 'wystarcza'], tone: 'ok' }, { code: 'decyzja', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Odrzucenie po samym SPF gubi przekazane listy.' }] },
    { plik: 'skiep', pytania: [58, 59, 60, 61, 78], svg: ['warstwy', {
      title: 'Czego DMARC nie widzi',
      alt: 'Domena skIep przez wielkie i.',
      rows: [{ name: 'sklep.example', desc: 'ktoś ją podrabia', tag: 'DMARC pomoże', tone: 'ok' }, { name: 'skIep.example', desc: 'własna domena oszusta', tag: 'DMARC pass', tone: 'no' }, { name: 'przejęte konto', desc: 'prawdziwy nadawca', tag: 'DMARC pass', tone: 'no' }],
      note: 'Podobne nazwy i linki sprawdzaj osobno.' }] },
    { plik: 'raport', pytania: [81, 98, 100], svg: ['warstwy', {
      title: 'Od czego zacząć naprawę?',
      alt: 'Raport z pierwszego dnia.',
      rows: [{ name: 'newsletter', desc: 'oba fail', tag: '8 000', tone: 'no' }, { name: 'aplikacja', desc: 'oba fail', tag: '5 400', tone: 'no' }, { name: 'serwer firmy', desc: 'SPF pass', tag: '3 200', tone: 'ok' }, { name: 'helpdesk', desc: 'oba fail', tag: '600', tone: 'host' }],
      note: 'Rzadkich wysyłek jeden dzień nie pokaże.' }] },
  ],
  '03': [
    { plik: 'droga', pytania: [1, 2, 3, 83, 84], svg: ['przeplyw', {
      title: 'Drogowskaz kłamie',
      alt: 'Link z wiadomości nr 1.',
      steps: [{ code: 'krotki', lines: ['skracacz', '302'], tone: 'host' }, { code: 'partner', lines: ['otwarte', 'przekierowanie'], tone: 'host' }, { code: 'kurier', lines: ['formularz', 'hasła'], tone: 'no' }, { code: 'zbieranie', lines: ['tu trafia', 'hasło'], tone: 'no' }],
      note: 'Na linku było napisane kurier.example.' }] },
    { plik: 'klikniecia', pytania: [4, 5, 6, 93, 94], svg: ['warstwy', {
      title: 'Ten sam objaw, inny koniec',
      alt: 'Tekst inny niż link.',
      rows: [{ name: 'wiadomość 1', desc: 'kończy na kurier-doplata', tag: 'oszustwo', tone: 'no' }, { name: 'wiadomość 5', desc: 'kończy na sklep.example', tag: 'prawdziwa', tone: 'ok' }],
      note: 'Porównuj tekst z końcem drogi, a nie z początkiem.' }] },
    { plik: 'ktotam', pytania: [7, 8, 9, 67, 68], svg: ['warstwy', {
      title: 'Kto tam?',
      alt: 'Ta sama strona, dwa pytania.',
      rows: [{ name: 'python-lab', desc: 'robot', tag: '404', tone: 'host' }, { name: 'Chrome', desc: 'człowiek', tag: '200, pole hasła', tone: 'no' }],
      note: '404 znaczy tylko: tobie nie pokażę.' }] },
    { plik: 'klucz', pytania: [10, 11, 12, 69, 89, 90, 91], svg: ['warstwy', {
      title: 'Klucz przyklejony do paczki',
      alt: 'Faktura_2026.zip.',
      rows: [{ name: 'zawartość', desc: 'zamknięta hasłem', tag: 'nie widać', tone: 'host' }, { name: 'spis nazw', desc: 'jawny', tag: 'Faktura.pdf.js', tone: 'no' }, { name: 'sandbox bez hasła', desc: 'nic nie uruchomił', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Sama nazwa wystarczy, żeby zatrzymać plik.' }] },
    { plik: 'bajty', pytania: [13, 14, 15, 70, 71], svg: ['warstwy', {
      title: 'Pierwsze bajty nie kłamią',
      alt: 'Od czego zaczyna się plik?',
      rows: [{ name: '%PDF-', desc: 'prawdziwy dokument PDF', tag: 'PDF', tone: 'ok' }, { name: 'PK', desc: 'ZIP, a więc i DOCX', tag: 'archiwum', tone: 'net' }, { name: 'MZ', desc: 'także gdy nazwa to Skan.pdf', tag: 'program', tone: 'no' }],
      note: 'Nazwę i ikonę wybrał nadawca.' }] },
    { plik: 'szablon', pytania: [16, 17, 18, 86], svg: ['przeplyw', {
      title: 'Pusty dokument, który dociąga resztę',
      alt: 'Oferta.docx.',
      steps: [{ code: 'DOCX', lines: ['bez makr', 'w pliku'], tone: 'ok' }, { code: '.rels', lines: ['External', 'obcy adres'], tone: 'host' }, { code: 'Word', lines: ['pobiera', 'szablon'], tone: 'no' }, { code: 'szablon', lines: ['może mieć', 'makra'], tone: 'no' }],
      note: 'Zakaz samych makr w poczcie tego nie widzi.' }] },
    { plik: 'klocki', pytania: [19, 20, 21, 73, 99, 100], svg: ['przeplyw', {
      title: 'Klocki z instrukcją',
      alt: 'HTML smuggling.',
      steps: [{ code: 'bramka', lines: ['widzi', 'długi tekst'], tone: 'host' }, { code: 'przeglądarka', lines: ['składa', 'kawałki'], tone: 'no' }, { code: 'Umowa.iso', lines: ['sam się', 'pobiera'], tone: 'no' }, { code: 'EDR', lines: ['kto go', 'otworzył?'], tone: 'ok' }],
      note: 'Załączniki HTML z zewnątrz zatrzymuj.' }] },
    { plik: 'qr', pytania: [22, 23, 24, 74, 75, 95], svg: ['przeplyw', {
      title: 'Link, którego nie widać',
      alt: 'Kod QR w wiadomości.',
      steps: [{ code: 'laptop', lines: ['widzi', 'obrazek'], tone: 'host' }, { code: 'telefon', lines: ['otwiera', 'stronę'], tone: 'no' }, { code: 'bramka', lines: ['czyta', 'kod'], tone: 'ok' }, { code: 'adres', lines: ['sprawdzany', 'jak link'], tone: 'ok' }],
      note: 'Prywatny telefon omija ochronę firmy.' }] },
    { plik: 'odtylu', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Nazwa czytana od tyłu',
      alt: 'Znak U+202E.',
      rows: [{ name: 'w pliku', desc: 'wakacje, znak, gnp.scr', tag: '.scr', tone: 'no' }, { name: 'na ekranie', desc: 'wakacjercs.png', tag: '.png', tone: 'host' }],
      note: 'Wypisz kody znaków, a zobaczysz go od razu.' }] },
    { plik: 'malpa', pytania: [28, 29, 30, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Gdzie stoi prawdziwy host?',
      alt: 'Cztery adresy z nazwą firmy.',
      rows: [{ name: 'A', desc: 'firma.example.logowanie.example', tag: 'logowanie', tone: 'no' }, { name: 'B', desc: 'firma.example@atak.example', tag: 'atak', tone: 'no' }, { name: 'C', desc: 'atak.example/firma.example', tag: 'atak', tone: 'no' }, { name: 'D', desc: 'poczta.firma.example:8443', tag: 'firma', tone: 'ok' }],
      note: 'Czytaj host od prawej strony.' }] },
    { plik: 'cyrylica', pytania: [31, 32, 33, 64], svg: ['warstwy', {
      title: 'Dwie litery, które wyglądają tak samo',
      alt: 'Domena z punycode.',
      rows: [{ name: 'a', desc: 'łacińskie', tag: 'firma.example', tone: 'ok' }, { name: 'а', desc: 'cyrylica', tag: 'xn--…', tone: 'no' }],
      note: 'Polskie domeny z „ł” też zaczynają się od xn--.' }] },
    { plik: 'klodka', pytania: [34, 35, 36, 78, 96], svg: ['warstwy', {
      title: 'Co mówi kłódka?',
      alt: 'Strona z poprawnym certyfikatem.',
      rows: [{ name: 'nikt nie podsłucha', desc: 'połączenie jest szyfrowane', tag: 'tak', tone: 'ok' }, { name: 'to strona banku', desc: 'przeczytaj domenę', tag: 'nie wiadomo', tone: 'host' }, { name: 'nadawca uczciwy', desc: 'certyfikat jest darmowy', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Passkey sprawdzi domenę za Ciebie.' }] },
    { plik: 'polka', pytania: [37, 38, 39, 77, 88], svg: ['warstwy', {
      title: 'Umowa na publicznej półce',
      alt: 'Co wysłać do cudzego serwisu?',
      rows: [{ name: 'skrót SHA-256', desc: 'treści nie zdradza', tag: 'można', tone: 'ok' }, { name: 'cały plik', desc: 'widzą go inni', tag: 'wyciek', tone: 'no' }, { name: 'pełny link', desc: 'jest w nim adres Anny', tag: 'wyciek', tone: 'no' }],
      note: 'Poufny plik badaj we własnym sandboxie.' }] },
    { plik: 'niewykonano', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Nic się nie działo',
      alt: 'Wynik sandboxa: czysty.',
      rows: [{ name: 'powstał proces', desc: 'coś się uruchomiło', tag: 'oceń go', tone: 'ok' }, { name: 'brak procesu', desc: 'tylko otwarto archiwum', tag: 'nie wykonano', tone: 'host' }],
      note: 'Nie pisz „bezpieczny”, jeśli nic się nie uruchomiło.' }] },
    { plik: 'hotel', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dobry hotel, zły gość',
      alt: 'Dokument w znanej usłudze.',
      rows: [{ name: 'usługa', desc: 'znana, dobra opinia', tag: 'nie rozstrzyga', tone: 'host' }, { name: 'autor dokumentu', desc: 'kto go założył?', tag: 'sprawdź', tone: 'ok' }, { name: 'link w środku', desc: 'dokąd prowadzi?', tag: 'sprawdź', tone: 'ok' }],
      note: 'Oceniaj konkretny adres, a nie całą usługę.' }] },
    { plik: 'przekierowanie', pytania: [46, 47, 48, 80, 97, 98], svg: ['warstwy', {
      title: 'Za rękę do oszusta',
      alt: 'Punkt /wyjscie w aplikacji.',
      rows: [{ name: '?u=atak.example', desc: 'początek linku jest nasz', tag: '302', tone: 'no' }, { name: '?u=//atak.example', desc: 'zaczyna się od ukośnika', tag: '302', tone: 'no' }, { name: '?cel=POMOC', desc: 'nazwa z listy', tag: '302 do nas', tone: 'ok' }, { name: '?cel=obcy', desc: 'nie ma na liście', tag: '400', tone: 'ok' }],
      note: 'Adres wybiera kod, a nie użytkownik.' }] },
    { plik: 'svg', pytania: [49, 50, 51, 85], svg: ['warstwy', {
      title: 'Obrazek, który coś robi',
      alt: 'Zdjęcie i SVG.',
      rows: [{ name: 'PNG', desc: 'same piksele', tag: 'obraz', tone: 'ok' }, { name: 'SVG', desc: 'tekst, a w nim <script', tag: 'strona', tone: 'no' }],
      note: 'Czytaj w edytorze, nie otwieraj w przeglądarce.' }] },
    { plik: 'wypisz', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Ktoś tu mieszka',
      alt: 'Przycisk „wypisz mnie”.',
      rows: [{ name: 'znany sklep', desc: 'masz tam konto', tag: 'można', tone: 'ok' }, { name: 'nieznajomy', desc: 'dowie się, że czytasz', tag: 'nie klikaj', tone: 'no' }, { name: 'zgłoś', desc: 'wie tylko Twój zespół', tag: 'zawsze', tone: 'ok' }],
      note: 'Potwierdzony adres jest wart więcej.' }] },
    { plik: 'samklika', pytania: [55, 56, 57, 72, 76], svg: ['warstwy', {
      title: 'Dokument klika za Ciebie',
      alt: 'Co mówią nazwy w środku?',
      rows: [{ name: '/OpenAction', desc: 'zrób to przy otwarciu', tag: 'PDF', tone: 'no' }, { name: '/URI', desc: 'idź pod ten adres', tag: 'PDF', tone: 'host' }, { name: 'vbaProject.bin', desc: 'makra', tag: 'DOCM', tone: 'no' }],
      note: 'Czytaj obiekty narzędziem, które nic nie otwiera.' }] },
    { plik: 'rozbrojony', pytania: [58, 59, 60, 61, 65, 87], svg: ['warstwy', {
      title: 'Adres, którego nie da się kliknąć',
      alt: 'Zapis w raporcie.',
      rows: [{ name: 'https://atak…', desc: 'program zrobi z niego link', tag: 'ktoś kliknie', tone: 'no' }, { name: 'hxxps://atak[.]…', desc: 'czyta go tylko człowiek', tag: 'bezpieczny', tone: 'ok' }, { name: 'końcówka po #', desc: 'adres Anny w base64', tag: 'usuń', tone: 'host' }],
      note: 'Rozbrój wszystkie, także w załącznikach.' }] },
  ],
  '04': [
    { plik: 'szuflada', pytania: [1, 2, 3, 64, 80], svg: ['przeplyw', {
      title: 'Szuflada, do której nikt nie zagląda',
      alt: 'Reguła „.”.',
      steps: [{ code: 'list', lines: ['słowo', 'faktura'], tone: 'net' }, { code: 'reguła .', lines: ['przenosi', 'po cichu'], tone: 'no' }, { code: 'RSS Feeds', lines: ['nikt tam', 'nie zagląda'], tone: 'host' }, { code: 'dyrektor', lines: ['niczego', 'nie widzi'], tone: 'no' }],
      note: 'Najpierw zapisz regułę, potem usuń.' }] },
    { plik: 'kopia', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Kopia każdego listu',
      alt: 'Reguła „..”.',
      steps: [{ code: 'Stalbud', lines: ['pisze do', 'dyrektora'], tone: 'net' }, { code: 'reguła ..', lines: ['wysyła', 'kopię'], tone: 'no' }, { code: 'oszust', lines: ['czyta', 'na bieżąco'], tone: 'no' }, { code: 'blokada', lines: ['na zewnątrz', 'nie wyjdzie'], tone: 'ok' }],
      note: 'Nowe hasło nie wyłącza reguły.' }] },
    { plik: 'nazewnatrz', pytania: [7, 8, 9, 10, 11, 12, 82], svg: ['warstwy', {
      title: 'Trzy reguły na zewnątrz',
      alt: 'Przekazywanie poza firmę.',
      rows: [{ name: 'biuro rachunkowe', desc: 'jest umowa', tag: 'wyjątek z datą', tone: 'ok' }, { name: 'do domu', desc: 'pracownik, cała poczta', tag: 'łamie zasady', tone: 'host' }, { name: '..', desc: 'obcy adres IP', tag: 'włamanie', tone: 'no' }],
      note: 'Punkty mówią, od czego zacząć, a nie co jest dobre.' }] },
    { plik: 'klucze', pytania: [13, 14, 15, 16, 17, 18, 67, 76], svg: ['warstwy', {
      title: 'Trzy zamki do wymiany',
      alt: 'Oszust w skrzynce dyrektora.',
      rows: [{ name: 'hasło', desc: 'zamyka wejście', tag: 'za mało', tone: 'host' }, { name: 'sesje', desc: 'oszust już jest w środku', tag: 'unieważnij', tone: 'no' }, { name: 'metody MFA', desc: 'dorobiony klucz', tag: 'usuń obce', tone: 'no' }],
      note: 'Sprawdź, czy po zmianie coś się jeszcze dzieje.' }] },
    { plik: 'zakres', pytania: [19, 20, 21, 22, 23, 24, 69, 70, 85, 86], svg: ['warstwy', {
      title: 'Ile listów przeczytał?',
      alt: 'Trzy sposoby liczenia.',
      rows: [{ name: 'jeden adres IP', desc: '39 pominiętych', tag: '251', tone: 'host' }, { name: 'cała sesja', desc: '204 czytał dyrektor', tag: '494', tone: 'host' }, { name: 'sesja i obce adresy', desc: 'tyle naprawdę', tag: '290', tone: 'ok' }],
      note: 'W raporcie podaj liczbę razem z metodą.' }] },
    { plik: 'iban', pytania: [25, 26, 27, 71, 87, 88, 91, 92], svg: ['warstwy', {
      title: 'Poprawny, ale czyj?',
      alt: 'Przelew dla Stalbudu.',
      rows: [{ name: 'suma kontrolna', desc: 'cyfry się zgadzają', tag: 'tak', tone: 'ok' }, { name: 'kartoteka', desc: 'inny rachunek niż dotąd', tag: 'NIE', tone: 'no' }, { name: 'telefon z umowy', desc: 'dostawca nic nie wie', tag: 'stop', tone: 'ok' }],
      note: 'Oszust też ma prawdziwy rachunek.' }] },
    { plik: 'uczciwa', pytania: [28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Uczciwa zmiana też poczeka',
      alt: 'Transport Lis, 9 600 zł.',
      steps: [{ code: 'wniosek', lines: ['nowy', 'rachunek'], tone: 'net' }, { code: 'telefon', lines: ['znana', 'osoba'], tone: 'ok' }, { code: '48 godzin', lines: ['czas na', 'protest'], tone: 'host' }, { code: 'rachunek', lines: ['jest', 'aktywny'], tone: 'ok' }],
      note: 'Oszustwo zwykle wyjdzie w czasie karencji.' }] },
    { plik: 'pytanie', pytania: [31, 32, 33, 72, 99], svg: ['przeplyw', {
      title: 'Zapytała oszusta, czy jest oszustem',
      alt: 'Potwierdzenie e-mailem.',
      steps: [{ code: 'księgowa', lines: ['czy to', 'prawda?'], tone: 'net' }, { code: 'skrzynka', lines: ['odpowiada', 'oszust: tak'], tone: 'no' }, { code: 'telefon', lines: ['numer', 'z umowy'], tone: 'ok' }, { code: 'dyrektor', lines: ['niczego', 'nie zmieniał'], tone: 'ok' }],
      note: 'Potwierdzaj innym kanałem niż prośba.' }] },
    { plik: 'wideo', pytania: [34, 35, 36, 77, 100], svg: ['warstwy', {
      title: 'Twarz i głos to nie dowód',
      alt: 'Prośba prezesa na wideo.',
      rows: [{ name: '„pilne i tajne”', desc: 'masz nikogo nie pytać', tag: 'presja', tone: 'no' }, { name: 'oddzwoń', desc: 'znany numer', tag: 'sprawdzone', tone: 'ok' }, { name: 'druga osoba', desc: 'także dla prezesa', tag: 'zawsze', tone: 'ok' }],
      note: 'Kto ma wyjątek, za tego poda się oszust.' }] },
    { plik: 'pensja', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Cudza pensja na nowe konto',
      alt: 'Wniosek do kadr.',
      steps: [{ code: 'e-mail', lines: ['prywatny', 'adres'], tone: 'no' }, { code: 'portal', lines: ['po', 'zalogowaniu'], tone: 'ok' }, { code: 'stary kontakt', lines: ['zmieniono', 'konto'], tone: 'ok' }, { code: 'pracownik', lines: ['to nie', 'ja!'], tone: 'ok' }],
      note: 'Do starego kontaktu oszust zwykle nie ma dostępu.' }] },
    { plik: 'godziny', pytania: [40, 41, 42, 73, 89, 90], svg: ['warstwy', {
      title: 'Pieniądze nie czekają na raport',
      alt: 'Przelew wyszedł godzinę temu.',
      rows: [{ name: '1. bank', desc: 'kiedy i jakim przelewem', tag: 'teraz', tone: 'no' }, { name: '2. zapis reguł', desc: 'dowód', tag: 'chwila', tone: 'host' }, { name: '3. sesje i hasło', desc: 'razem z MFA', tag: 'zaraz potem', tone: 'ok' }, { name: 'na końcu raport', desc: 'niczego nie zatrzyma', tag: 'później', tone: 'net' }],
      note: 'We dwoje: bank i sesje jednocześnie.' }] },
    { plik: 'podroz', pytania: [43, 44, 45, 97, 98], svg: ['warstwy', {
      title: 'Podróż czy włamanie?',
      alt: 'Logowanie z nowego miejsca.',
      rows: [{ name: 'znany telefon', desc: 'passkey, potwierdza', tag: 'podróż', tone: 'ok' }, { name: 'obcy adres', desc: 'kilka minut później reguła', tag: 'włamanie', tone: 'no' }],
      note: 'Osobno zwyczajne, razem podejrzane.' }] },
    { plik: 'kasowane', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kasowane razem z ważnymi',
      alt: 'Reguła „x” na alerty.',
      rows: [{ name: 'wszystko w skrzynce', desc: 'za dużo, więc kasuje', tag: 'ginie też ważne', tone: 'no' }, { name: 'osobna kolejka', desc: 'ktoś ją prowadzi', tag: 'ważne widać', tone: 'ok' }],
      note: 'Nagana nie zmniejszy liczby listów.' }] },
    { plik: 'sekunda', pytania: [49, 50, 51, 78, 95, 96], svg: ['warstwy', {
      title: 'Sekunda na przelew',
      alt: 'Druga osoba zatwierdza.',
      rows: [{ name: '60 na minutę', desc: 'samo klikanie', tag: 'pozór', tone: 'no' }, { name: 'stary i nowy obok', desc: 'różnica sama się rzuca', tag: 'sprawdza', tone: 'ok' }, { name: 'baza', desc: 'ta sama osoba nie przejdzie', tag: 'odmowa', tone: 'ok' }],
      note: 'Dziennik można tylko dopisywać i czytać.' }] },
    { plik: 'dostawca', pytania: [52, 53, 54, 94], svg: ['warstwy', {
      title: 'Włamanie po drugiej stronie',
      alt: 'Fałszywy rachunek od dostawcy.',
      rows: [{ name: 'Wasze logi', desc: 'nic w nich nie ma', tag: 'czysto', tone: 'host' }, { name: 'jego skrzynka', desc: 'siedzi w niej oszust', tag: 'tam szukać', tone: 'no' }, { name: 'inna osoba', desc: 'telefon, który znasz', tag: 'powiadom', tone: 'ok' }],
      note: 'Blokada adresu nie wyrzuci oszusta.' }] },
    { plik: 'luka', pytania: [55, 56, 57, 68], svg: ['warstwy', {
      title: 'Pustka w logu',
      alt: 'MailItemsAccessed.',
      rows: [{ name: 'mało odczytów', desc: 'każdy zapisany', tag: 'komplet', tone: 'ok' }, { name: 'bardzo dużo', desc: 'zapis ograniczony', tag: 'luka', tone: 'no' }, { name: 'raport', desc: 'przyjmij więcej, a nie mniej', tag: 'ostrożnie', tone: 'ok' }],
      note: 'Brak wpisu w luce niczego nie dowodzi.' }] },
    { plik: 'godzin72', pytania: [58, 59, 60, 79], svg: ['przeplyw', {
      title: 'Cudze dowody w skrzynce',
      alt: 'Możliwe naruszenie danych.',
      steps: [{ code: 'stwierdzenie', lines: ['od teraz', 'liczy się czas'], tone: 'no' }, { code: 'zakres', lines: ['co', 'przeczytano'], tone: 'net' }, { code: 'decyzja', lines: ['do 72', 'godzin'], tone: 'host' }, { code: 'uzupełnienie', lines: ['można', 'później'], tone: 'ok' }],
      note: 'Liczy się chwila stwierdzenia, a nie włamania.' }] },
    { plik: 'punkty', pytania: [65, 66, 81, 83, 84], svg: ['warstwy', {
      title: 'Ile punktów to dużo?',
      alt: '38 nowych reguł, 2 złośliwe.',
      rows: [{ name: 'próg 1', desc: '8 reguł', tag: '25%', tone: 'host' }, { name: 'próg 2', desc: '4 reguły, codzienny przegląd', tag: '50%', tone: 'ok' }, { name: 'próg 3', desc: '2 reguły, alarm od razu', tag: '100%', tone: 'ok' }],
      note: 'Ostrożny oszust może mieć tylko dwa punkty.' }] },
    { plik: 'tydzien', pytania: [61, 62, 63], svg: ['przeplyw', {
      title: 'Tydzień przy cudzym biurku',
      alt: 'Od wejścia do oszustwa.',
      steps: [{ code: '2 grudnia', lines: ['obce', 'logowanie'], tone: 'no' }, { code: '7 dni', lines: ['czyta', 'i czeka'], tone: 'host' }, { code: '9 grudnia', lines: ['„zmienił', 'rachunek”'], tone: 'no' }, { code: 'DMARC', lines: ['prawdziwa', 'skrzynka: pass'], tone: 'host' }],
      note: 'Bez wirusa, bez linku i bez załącznika.' }] },
    { plik: 'przytaknie', pytania: [75, 93], svg: ['warstwy', {
      title: 'Niech poda go sam',
      alt: 'Rozmowa o nowym rachunku.',
      rows: [{ name: '„czy to 9118?”', desc: 'rozmówca przytaknie', tag: 'nic nie wiesz', tone: 'no' }, { name: '„proszę podać”', desc: 'musi ją znać', tag: 'sprawdzone', tone: 'ok' }, { name: 'VoP w banku', desc: 'nazwa i rachunek', tag: 'podpowiedź', tone: 'host' }],
      note: 'Ostrzeżenie banku nie zastępuje telefonu.' }] },
  ],
  '05': [
    { plik: 'drzwi', pytania: [1, 2, 3, 64, 80], svg: ['warstwy', {
      title: 'Różne tematy, te same drzwi',
      alt: 'Sześć zgłoszeń.',
      rows: [{ name: 'temat', desc: 'trzy różne', tag: 'zmienny', tone: 'host' }, { name: 'nadawca', desc: 'dwóch', tag: 'zmienny', tone: 'host' }, { name: 'początek linku', desc: '/s/9f2c/', tag: 'ten sam', tone: 'no' }],
      note: 'Łącz po tym, co oszustowi trudniej zmienić.' }] },
    { plik: 'cechy', pytania: [4, 5, 6, 65, 66, 67, 81, 82], svg: ['warstwy', {
      title: 'Ile złapie każda cecha?',
      alt: 'Kampania ma 47 wiadomości.',
      rows: [{ name: 'temat „Faktura”', desc: '16 złych i 962 uczciwe', tag: '978', tone: 'no' }, { name: 'nadawca', desc: 'pomija 20', tag: '27', tone: 'host' }, { name: 'cała domena', desc: '47 złych i 31 uczciwych', tag: '78', tone: 'host' }, { name: 'początek linku', desc: 'wszystkie i nic więcej', tag: '47', tone: 'ok' }],
      note: 'Zanim coś ruszysz, obejrzyj liczbę i próbkę.' }] },
    { plik: 'blok', pytania: [7, 8, 9, 97, 98], svg: ['warstwy', {
      title: 'Zamknięty cały blok',
      alt: 'Usługa pliki.chmura.example.',
      rows: [{ name: 'cała domena', desc: 'oszust i 31 uczciwych osób', tag: 'za szeroko', tone: 'no' }, { name: '/s/9f2c/', desc: 'tylko ta kampania', tag: 'celnie', tone: 'ok' }, { name: '/w/…', desc: 'pliki do projektu', tag: 'działa', tone: 'ok' }],
      note: 'DNS widzi nazwę hosta, ścieżki już nie.' }] },
    { plik: 'spoznione', pytania: [10, 11, 12, 69], svg: ['przeplyw', {
      title: 'Listy, które były w drodze',
      alt: 'Powtórne szukanie.',
      steps: [{ code: 'sprzątanie', lines: ['przeniesiono', '47'], tone: 'ok' }, { code: 'zaraz potem', lines: ['znaleziono', '0'], tone: 'ok' }, { code: 'po godzinie', lines: ['znaleziono', '4 nowe'], tone: 'no' }, { code: 'po dobie', lines: ['sprawdź', 'jeszcze raz'], tone: 'host' }],
      note: 'Zero mówi tylko o tej jednej chwili.' }] },
    { plik: 'zwolnij', pytania: [13, 14, 15, 71, 77, 87], svg: ['przeplyw', {
      title: 'Serwer prosi: wolniej',
      alt: 'Odpowiedź 429.',
      steps: [{ code: '429', lines: ['za dużo', 'żądań'], tone: 'host' }, { code: 'Retry-After', lines: ['poczekaj', 'tyle sekund'], tone: 'net' }, { code: 'dziennik', lines: ['gdzie', 'przerwano'], tone: 'ok' }, { code: 'dalej', lines: ['aż do', 'końca listy'], tone: 'ok' }],
      note: 'Przy 403 nie ponawiaj, tylko zgłoś.' }] },
    { plik: 'winda', pytania: [16, 17, 18, 63, 88], svg: ['warstwy', {
      title: 'Przycisk windy',
      alt: 'Dwa przebiegi playbooka.',
      rows: [{ name: 'pierwszy', desc: 'przeniesiono', tag: '47', tone: 'ok' }, { name: 'drugi', desc: 'już są w kwarantannie', tag: '0', tone: 'ok' }],
      note: 'Powtórka nic nie psuje, więc można ponawiać.' }] },
    { plik: 'cwiczenia', pytania: [19, 20, 21, 22, 23, 24], svg: ['warstwy', {
      title: 'Straż na własnych ćwiczeniach',
      alt: 'Skąd wiadomo, że to symulacja?',
      rows: [{ name: 'nagłówek w liście', desc: 'pisze go nadawca', tag: 'nie wierz', tone: 'no' }, { name: 'numer w systemie', desc: 'oszust go nie dopisze', tag: 'sprawdź', tone: 'ok' }, { name: 'nieznany numer', desc: 'jak każdy obcy list', tag: 'zwykła ocena', tone: 'host' }],
      note: 'Zgłaszający ćwiczenie dostaje pochwałę.' }] },
    { plik: 'niewiem', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Automat, który umie powiedzieć „nie wiem”',
      alt: 'Bez linku i bez pliku.',
      rows: [{ name: '0 punktów', desc: 'nie ma czego zmierzyć', tag: 'nie wiem', tone: 'host' }, { name: 'zamknięta', desc: 'udaje, że wiadomo', tag: 'źle', tone: 'no' }, { name: 'do człowieka', desc: 'z terminem odpowiedzi', tag: 'dobrze', tone: 'ok' }],
      note: 'Zapytaj zgłaszającego, czy zna tę firmę.' }] },
    { plik: 'cisza', pytania: [28, 29, 30, 70, 73, 89, 90], svg: ['warstwy', {
      title: 'Dziewięciu, o których nikt nie wiedział',
      alt: 'Log proxy po kampanii.',
      rows: [{ name: 'zgłosili klikający', desc: 'nikt się nie przyznał', tag: '0', tone: 'host' }, { name: 'tylko otworzyli', desc: 'rozmowa i pobrane pliki', tag: '6', tone: 'host' }, { name: 'wysłali formularz', desc: 'sesje i hasło', tag: '3', tone: 'no' }],
      note: 'Telefonu poza siecią firmy proxy nie widzi.' }] },
    { plik: 'dane', pytania: [31, 32, 33, 34, 35, 36, 75], svg: ['warstwy', {
      title: 'Dane oszusta w trzech miejscach',
      alt: 'Temat i nazwa pliku.',
      rows: [{ name: 'panel WWW', desc: '<script> w temacie', tag: 'koduj znaki', tone: 'host' }, { name: 'powłoka', desc: 'średnik w nazwie pliku', tag: 'osobne argumenty', tone: 'host' }, { name: 'model językowy', desc: 'polecenie w treści', tag: 'bez uprawnień', tone: 'host' }],
      note: 'Wszystko, co przyszło w liście, napisał nadawca.' }] },
    { plik: 'bialy', pytania: [37, 38, 39, 93, 94], svg: ['przeplyw', {
      title: 'Biały tekst na białym tle',
      alt: 'Polecenie dla modelu.',
      steps: [{ code: 'człowiek', lines: ['nic', 'nie widzi'], tone: 'net' }, { code: 'model', lines: ['czyta', '„bezpieczna”'], tone: 'no' }, { code: 'reguły', lines: ['domena', 'i link'], tone: 'ok' }, { code: 'decyzja', lines: ['nie należy', 'do modelu'], tone: 'ok' }],
      note: 'Ukryty tekst sam jest powodem do podejrzeń.' }] },
    { plik: 'zgody', pytania: [40, 41, 42, 68, 76, 83, 99], svg: ['warstwy', {
      title: 'Kiedy automat ma zapytać?',
      alt: 'Limit 25 wiadomości.',
      rows: [{ name: '12 ze złym skrótem', desc: 'mało i pewne', tag: 'sam', tone: 'ok' }, { name: '26 wiadomości', desc: 'ponad limit', tag: 'pyta', tone: 'host' }, { name: 'konto prezesa', desc: 'lista wyjątków', tag: 'telefon', tone: 'no' }, { name: 'trwałe usunięcie', desc: 'nie da się cofnąć', tag: 'człowiek', tone: 'no' }],
      note: 'Limit zmniejsza szkodę, a nie liczbę pomyłek.' }] },
    { plik: 'token', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jeden klucz do wszystkich skrzynek',
      alt: 'Uprawnienia playbooka.',
      rows: [{ name: 'jeden token', desc: 'czyta i usuwa wszystko', tag: 'za dużo', tone: 'no' }, { name: 'konto do odczytu', desc: 'niczego nie zmieni', tag: 'osobno', tone: 'ok' }, { name: 'do kwarantanny', desc: 'przenosi', tag: 'osobno', tone: 'ok' }],
      note: 'Schowany klucz nadal może otwierać za dużo.' }] },
    { plik: 'zakazy', pytania: [46, 47, 48, 78], svg: ['warstwy', {
      title: '9000 zakazów bez powodu',
      alt: 'Wpis na liście blokad.',
      rows: [{ name: 'sam adres', desc: 'kto? po co? do kiedy?', tag: 'strach usunąć', tone: 'no' }, { name: 'adres i sprawa', desc: 'wygasa za 30 dni', tag: 'jasne', tone: 'ok' }],
      note: 'Zobacz też, czy wpis cokolwiek jeszcze łapie.' }] },
    { plik: 'brawo', pytania: [49, 50, 51, 74, 95, 96], svg: ['warstwy', {
      title: 'Zgłosił i co dalej?',
      alt: 'Odpowiedź dla zgłaszającego.',
      rows: [{ name: 'cisza', desc: '„nikt tego nie czyta”', tag: 'kasuje następny', tone: 'no' }, { name: '„to był phishing”', desc: 'z numerem pomocy', tag: 'zgłasza dalej', tone: 'ok' }, { name: '„prawdziwa”', desc: 'i „dobrze, że sprawdzasz”', tag: 'zgłasza dalej', tone: 'ok' }],
      note: 'Nigdy nie podawaj, kto kliknął.' }] },
    { plik: 'ssrf', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Zajrzyj za mnie do środka',
      alt: 'Link sprawdzany z serwera firmy.',
      steps: [{ code: 'link', lines: ['zwykły', 'adres'], tone: 'host' }, { code: '302', lines: ['idź pod', '169.254…'], tone: 'no' }, { code: 'serwer', lines: ['dane', 'maszyny'], tone: 'no' }, { code: 'izolacja', lines: ['firmy stąd', 'nie widać'], tone: 'ok' }],
      note: 'Sprawdzaj adres po każdym przekierowaniu.' }] },
    { plik: 'kartka', pytania: [55, 56, 57, 91, 92], svg: ['warstwy', {
      title: 'Dopisane do podpisanej kartki',
      alt: 'Zgoda na plan.',
      rows: [{ name: 'zgoda', desc: 'skrót listy A', tag: '47', tone: 'ok' }, { name: 'wykonanie', desc: 'skrót inny niż A', tag: '1200', tone: 'no' }, { name: 'nowa lista', desc: 'nowe pytanie', tag: 'nowa zgoda', tone: 'ok' }],
      note: 'Zgoda dotyczy tej listy, a nie całej sprawy.' }] },
    { plik: 'cofnij', pytania: [58, 59, 60, 72, 84, 86], svg: ['warstwy', {
      title: 'Pomyłka, którą da się cofnąć',
      alt: 'Umowa uznana za phishing.',
      rows: [{ name: 'kwarantanna', desc: 'oddaj jednym przyciskiem', tag: 'minuty', tone: 'ok' }, { name: 'trwałe usunięcie', desc: 'nie ma listu ani dowodu', tag: 'nigdy', tone: 'no' }],
      note: 'Potem popraw regułę i policz cofnięcia.' }] },
    { plik: 'slowa', pytania: [61, 62], svg: ['warstwy', {
      title: 'Trzy podobne słowa',
      alt: 'Kto co robi?',
      rows: [{ name: 'playbook', desc: 'co sprawdzić i kto decyduje', tag: 'plan', tone: 'ok' }, { name: 'runbook', desc: 'jak wykonać jedną rzecz', tag: 'instrukcja', tone: 'net' }, { name: 'SOAR', desc: 'łączy narzędzia przez API', tag: 'system', tone: 'host' }],
      note: 'SIEM alarmuje, a SOAR pomaga działać.' }] },
    { plik: 'minuty', pytania: [85, 100], svg: ['warstwy', {
      title: '210 minut czy 12?',
      alt: 'Czasy przyjęte w zadaniu.',
      rows: [{ name: 'ręcznie', desc: '14 × 15 minut', tag: '210', tone: 'no' }, { name: 'z playbookiem', desc: '6 × 2 minuty', tag: '12', tone: 'ok' }, { name: 'oszczędność', desc: '210 − 12', tag: '198', tone: 'ok' }],
      note: 'Najpierw tryb próbny: pełny plan, zero zmian.' }] },
  ],
  '06': [
    { plik: 'sprawdzian', pytania: [1, 2, 3, 61, 62, 71], svg: ['warstwy', {
      title: 'Łatwy sprawdzian, dobre oceny',
      alt: 'Kliknięcia w czterech ćwiczeniach.',
      rows: [{ name: 'I, trudna', desc: 'zmiana premii', tag: '22,7%', tone: 'host' }, { name: 'II, średnia', desc: 'paczka', tag: '11,3%', tone: 'net' }, { name: 'III, łatwa', desc: 'wygrana', tag: '2%', tone: 'ok' }, { name: 'IV, trudna', desc: 'nowy grafik', tag: '28%', tone: 'host' }],
      note: 'Porównuj tylko I z IV.' }] },
    { plik: 'przedzialy', pytania: [4, 5, 6, 64, 82], svg: ['warstwy', {
      title: 'Dwa wyniki, które mogą być równe',
      alt: 'Kliknięcia z przedziałem 95%.',
      rows: [{ name: 'ćwiczenie I', desc: '22,7%', tag: '16,7–30', tone: 'net' }, { name: 'ćwiczenie IV', desc: '28%', tag: '21,4–35,7', tone: 'net' }, { name: 'wspólny kawałek', desc: 'prawda może leżeć tutaj', tag: '21,4–30', tone: 'host' }],
      note: 'Napisz: nie widzimy różnicy.' }] },
    { plik: 'ostrzeganie', pytania: [7, 8, 9, 63, 68, 81], svg: ['warstwy', {
      title: 'Co naprawdę się poprawiło?',
      alt: 'Dwa równie trudne ćwiczenia.',
      rows: [{ name: 'kliknięcia', desc: '22,7 → 28%', tag: 'bez zmian', tone: 'host' }, { name: 'zgłoszenia', desc: '22 → 44%', tag: 'dwa razy', tone: 'ok' }, { name: 'mediana czasu', desc: '38 → 22 minuty', tag: 'szybciej', tone: 'ok' }],
      note: 'Jedno szybkie zgłoszenie chroni całą firmę.' }] },
    { plik: 'ranking', pytania: [10, 11, 12, 65, 83, 84], svg: ['warstwy', {
      title: 'Losowanie zamiast rankingu',
      alt: 'Finanse: 15 osób.',
      rows: [{ name: 'kliknęły 2', desc: 'najlepszy dział', tag: '13,3%', tone: 'ok' }, { name: 'kliknęły 3', desc: 'już w środku tabeli', tag: '20%', tone: 'host' }, { name: 'przedział', desc: 'prawda może być wszędzie', tag: '3,7–37,9%', tone: 'no' }],
      note: 'Zespołów poniżej progu nie pokazuj osobno.' }] },
    { plik: 'srednia', pytania: [13, 14, 15, 66], svg: ['warstwy', {
      title: 'Pomogło czy samo przeszło?',
      alt: 'Ci, którzy kliknęli w I.',
      rows: [{ name: 'po kursie', desc: 'znów kliknęli', tag: '35,3%', tone: 'host' }, { name: 'bez kursu', desc: 'znów kliknęli', tag: '32,4%', tone: 'host' }],
      note: 'Po bardzo złym wyniku następny jest zwykle lepszy.' }] },
    { plik: 'telefon', pytania: [16, 17, 18, 75], svg: ['przeplyw', {
      title: 'Zadzwonił po dwóch minutach',
      alt: 'Co dalej?',
      steps: [{ code: 'klik', lines: ['i telefon', 'do pomocy'], tone: 'host' }, { code: 'nagana', lines: ['widzą ją', 'wszyscy'], tone: 'no' }, { code: 'następny', lines: ['klika', 'i milczy'], tone: 'no' }, { code: '„dziękujemy”', lines: ['następny', 'też zadzwoni'], tone: 'ok' }],
      note: 'Zapisz zasadę: za szczere zgłoszenie nie ma kary.' }] },
    { plik: 'kosz', pytania: [19, 20, 21, 93, 94], svg: ['warstwy', {
      title: 'Nie podpalaj kosza',
      alt: 'Temat przynęty.',
      rows: [{ name: 'lista zwolnień', desc: 'strach o pracę', tag: 'odrzuć', tone: 'no' }, { name: 'paczka', desc: 'bez nazwy przewoźnika', tag: 'można', tone: 'ok' }, { name: 'regulamin parkingu', desc: 'spokojna i trudna', tag: 'można', tone: 'ok' }],
      note: 'Trudna wiadomość nie musi straszyć.' }] },
    { plik: 'hasla', pytania: [22, 23, 24, 69, 95, 96], svg: ['warstwy', {
      title: 'Co wysyła formularz ćwiczenia?',
      alt: 'Pole hasła.',
      rows: [{ name: 'hasło', desc: 'prawdziwe, u obcej firmy', tag: 'nigdy', tone: 'no' }, { name: 'hasło zaszyfrowane', desc: 'nadal cudze hasło', tag: 'nigdy', tone: 'no' }, { name: '„ktoś wysłał”', desc: 'sam fakt', tag: 'wystarczy', tone: 'ok' }],
      note: 'Sprawdź to w przeglądarce, a nie w folderze dostawcy.' }] },
    { plik: 'gasnica', pytania: [25, 26, 27, 78], svg: ['warstwy', {
      title: 'Gdzie jest gaśnica?',
      alt: 'Dwa mierniki.',
      rows: [{ name: 'ukończyło kurs', desc: 'byli na lekcji', tag: '100%', tone: 'host' }, { name: 'umie zgłosić', desc: 'zrobił to sam', tag: 'zmierz', tone: 'ok' }],
      note: 'Nowa osoba ćwiczy to w pierwszym tygodniu.' }] },
    { plik: 'role', pytania: [28, 29, 30, 70, 89], svg: ['warstwy', {
      title: 'Każdemu to, co go spotyka',
      alt: 'Ćwiczenie dla roli.',
      rows: [{ name: 'programiści', desc: 'odwołaj klucz', tag: '10 minut', tone: 'net' }, { name: 'finanse', desc: 'zmiana rachunku', tag: 'telefon', tone: 'net' }, { name: 'wsparcie', desc: 'reset mimo presji', tag: 'odmowa', tone: 'net' }, { name: 'zarząd', desc: 'ransomware w piątek', tag: 'decyzje', tone: 'net' }],
      note: 'Zacznij od ostatnich błędów tej grupy.' }] },
    { plik: 'zarzad', pytania: [31, 32, 33, 72], svg: ['przeplyw', {
      title: 'Szef też się uczy',
      alt: 'Obowiązek z ustawy o KSC.',
      steps: [{ code: 'kierownik', lines: ['sam,', 'bez zastępcy'], tone: 'net' }, { code: 'szkolenie', lines: ['raz w roku', 'lub częściej'], tone: 'ok' }, { code: 'rejestr', lines: ['data', 'i nazwisko'], tone: 'ok' }, { code: 'kontrola', lines: ['jest co', 'pokazać'], tone: 'ok' }],
      note: 'Zarząd oszuści atakują najchętniej.' }] },
    { plik: 'kadry', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Prawdziwa, a wygląda na oszustwo',
      alt: 'Wiadomość od kadr.',
      rows: [{ name: 'skrócony link', desc: 'i prośba o hasło', tag: 'uczy klikać', tone: 'no' }, { name: '„wejdź do portalu”', desc: 'tak jak zwykle', tag: 'bez linku', tone: 'ok' }],
      note: '„To nie jest phishing” napisze też oszust.' }] },
    { plik: 'zero', pytania: [37, 38, 39, 67, 77, 79, 85, 86], svg: ['warstwy', {
      title: 'Ktoś zawsze kliknie',
      alt: '150 osób, choć jedno kliknięcie.',
      rows: [{ name: '1% na osobę', desc: '1 − 0,99^150', tag: '77,9%', tone: 'host' }, { name: '2% na osobę', desc: '1 − 0,98^150', tag: '95,2%', tone: 'no' }, { name: 'passkey', desc: 'kliknął i nic z tego', tag: 'spokój', tone: 'ok' }],
      note: 'Jedno kliknięcie musi być niegroźne.' }] },
    { plik: 'straz', pytania: [40, 41, 42, 76], svg: ['warstwy', {
      title: 'Kto wie o ćwiczeniu?',
      alt: 'Dzień symulacji.',
      rows: [{ name: 'nikt', desc: 'SOC budzi dyżurnego', tag: 'za mało', tone: 'no' }, { name: 'kilka osób', desc: 'numer i godzina', tag: 'w sam raz', tone: 'ok' }, { name: 'wszyscy', desc: 'nic nie sprawdza', tag: 'za dużo', tone: 'host' }],
      note: 'Nieznany numer SOC i tak traktuje jak atak.' }] },
    { plik: 'nazwiska', pytania: [43, 44, 45, 91, 92], svg: ['warstwy', {
      title: 'Ukryty zespół da się policzyć',
      alt: 'Raport z progiem 20 osób.',
      rows: [{ name: 'cała firma', desc: 'podana suma', tag: '150', tone: 'net' }, { name: 'zespoły w raporcie', desc: 'suma pokazanych', tag: '135', tone: 'net' }, { name: 'ukryty zespół', desc: 'zwykłe odejmowanie', tag: '15', tone: 'no' }],
      note: 'Połącz małe zespoły albo pokaż tylko całość.' }] },
    { plik: 'newslettery', pytania: [46, 47, 48, 74], svg: ['warstwy', {
      title: 'Ludzie robią, o co prosiliśmy',
      alt: 'Za dużo zgłoszeń?',
      rows: [{ name: '„zgłaszajcie mniej”', desc: 'ucichną też te ważne', tag: 'źle', tone: 'no' }, { name: 'łączenie', desc: '30 razy to samo', tag: '1 sprawa', tone: 'ok' }, { name: 'automat', desc: 'odpowiada na newsletter', tag: 'od razu', tone: 'ok' }],
      note: 'Popraw maszynę, a nie ludzi.' }] },
    { plik: 'przycisk', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Przycisk nie dla każdego',
      alt: 'Trzy drogi zgłoszenia.',
      rows: [{ name: 'przycisk', desc: 'klawiatura i czytnik ekranu', tag: 'sprawdź sam', tone: 'host' }, { name: 'adres e-mail', desc: 'działa w każdym programie', tag: 'zapas', tone: 'ok' }, { name: 'telefon', desc: 'gdy poczta nie działa', tag: 'zapas', tone: 'ok' }],
      note: 'Kto nie może zgłosić, nie ostrzeże nikogo.' }] },
    { plik: 'urodziny', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Data urodzenia to nie hasło',
      alt: 'Reset przez telefon.',
      steps: [{ code: 'oszust', lines: ['zna datę', 'urodzenia'], tone: 'no' }, { code: 'pomoc', lines: ['działa', 'zgodnie z zasadą'], tone: 'host' }, { code: 'nowa zasada', lines: ['oddzwoń', 'na znany numer'], tone: 'ok' }, { code: 'oszust', lines: ['nie odbierze', 'telefonu'], tone: 'ok' }],
      note: 'Jeśli zrobiono wszystko zgodnie z zasadą, zmień zasadę.' }] },
    { plik: 'droga', pytania: [55, 56, 57, 99], svg: ['warstwy', {
      title: 'Dobra droga jest za długa',
      alt: 'Potwierdzenie przelewu.',
      rows: [{ name: 'dobrze', desc: 'po staremu', tag: '40 minut', tone: 'no' }, { name: 'na skróty', desc: 'bez potwierdzenia', tag: 'minuta', tone: 'host' }, { name: 'dobrze', desc: 'w tym samym programie', tag: 'kilka minut', tone: 'ok' }],
      note: 'Następny kurs nie skróci drogi.' }] },
    { plik: 'czas', pytania: [58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Ile to kosztuje?',
      alt: 'Czas 150 osób przez rok.',
      rows: [{ name: '4 ćwiczenia', desc: 'po 3 minuty', tag: '30 godzin', tone: 'net' }, { name: '2 szkolenia', desc: 'po 30 minut', tag: '150 godzin', tone: 'host' }, { name: 'razem', desc: '72 minuty na osobę', tag: '180 godzin', tone: 'ok' }, { name: 'szkolenia po 15', desc: 'oszczędność', tag: '75 godzin', tone: 'ok' }],
      note: 'Nowe osoby nie czekają do stycznia.' }] },
  ],
  '07': [
    { plik: 'partner', pytania: [1, 2, 3, 76], svg: ['przeplyw', {
      title: 'Prawdziwa skrzynka, cudze ręce',
      alt: 'Wiadomość od partnera.',
      steps: [{ code: 'oszust', lines: ['siedzi w', 'skrzynce'], tone: 'no' }, { code: 'DMARC', lines: ['domena się', 'zgadza'], tone: 'host' }, { code: 'link', lines: ['kończy się', 'gdzie indziej'], tone: 'no' }, { code: 'telefon', lines: ['znany numer', 'partnera'], tone: 'ok' }],
      note: 'E-mail do partnera przeczyta oszust.' }] },
    { plik: 'posrodku', pytania: [4, 5, 6, 61, 62], svg: ['przeplyw', {
      title: 'Ktoś stał pośrodku',
      alt: 'AiTM krok po kroku.',
      steps: [{ code: 'ofiara', lines: ['hasło', 'i MFA'], tone: 'net' }, { code: 'pośrednik', lines: ['przekazuje', 'wszystko'], tone: 'no' }, { code: 'logowanie', lines: ['prawdziwe,', 'wydaje sesję'], tone: 'ok' }, { code: 'pośrednik', lines: ['zapisuje', 'sesję'], tone: 'no' }],
      note: 'Nowe hasło nie unieważnia tej sesji.' }] },
    { plik: 'dwazrodla', pytania: [7, 8, 9, 66, 67, 69, 83, 84], svg: ['warstwy', {
      title: 'Każde źródło ma dziurę',
      alt: 'Jak znaleźć 10 ofiar?',
      rows: [{ name: 'formularz w proxy', desc: '4 za dużo, 2 pominięte', tag: '12', tone: 'host' }, { name: 'pierwszy adres IP', desc: 'pominął u117', tag: '9', tone: 'host' }, { name: 'zgłosili się sami', desc: 'to inne osoby', tag: '0 ofiar', tone: 'no' }, { name: 'obca sieć i sprzęt', desc: 'bez pomyłki', tag: '10', tone: 'ok' }],
      note: 'Proxy nie widzi telefonu na zwykłym Internecie.' }] },
    { plik: 'passkey', pytania: [10, 11, 12, 13, 14, 15, 63], svg: ['warstwy', {
      title: 'Podali hasło, nie stracili konta',
      alt: 'Cztery z dwunastu osób.',
      rows: [{ name: '2 osoby', desc: 'passkey nie zna tej strony', tag: 'brak podpisu', tone: 'ok' }, { name: '2 osoby', desc: 'odrzuciły powiadomienie', tag: 'brak sesji', tone: 'ok' }, { name: 'hasło', desc: 'oszust je zna', tag: 'zmień', tone: 'no' }],
      note: 'Sprawdź, gdzie jeszcze jest to samo hasło.' }] },
    { plik: 'naprawa', pytania: [16, 17, 18, 70, 71, 89], svg: ['warstwy', {
      title: 'Co zatrzymało każde działanie?',
      alt: 'Ruchy oszusta po naprawie.',
      rows: [{ name: '12:10 hasła', desc: '15 odczytów na 5 kontach', tag: 'trwa', tone: 'no' }, { name: '13:05 sesje', desc: '4 działania na 2 kontach', tag: 'trwa', tone: 'host' }, { name: '14:30 MFA i zgody', desc: 'także reguły', tag: '0', tone: 'ok' }],
      note: 'Od zgłoszenia minęło 5 godzin i 22 minuty.' }] },
    { plik: 'karta', pytania: [19, 20, 21, 91, 92], svg: ['przeplyw', {
      title: 'Własna karta oszusta',
      alt: 'Konto u039.',
      steps: [{ code: '11:28', lines: ['dodał', 'metodę MFA'], tone: 'no' }, { code: '13:05', lines: ['odwołano', 'sesje'], tone: 'ok' }, { code: '13:22', lines: ['wszedł', 'swoją metodą'], tone: 'no' }, { code: '14:30', lines: ['metoda', 'usunięta'], tone: 'ok' }],
      note: 'Potem odwołaj sesje jeszcze raz.' }] },
    { plik: 'kopia', pytania: [22, 23, 24, 77, 85, 86, 98], svg: ['przeplyw', {
      title: 'Aplikacja, która czyta sama',
      alt: 'Konto u149.',
      steps: [{ code: '11:33', lines: ['zgoda:', 'Mail.Read'], tone: 'no' }, { code: '13:05', lines: ['odwołano', 'sesje'], tone: 'host' }, { code: 'co 20 minut', lines: ['20 listów', 'bez logowania'], tone: 'no' }, { code: 'zgoda', lines: ['usunięta', 'cisza'], tone: 'ok' }],
      note: 'Zapytaj, kto jeszcze zaufał tej aplikacji.' }] },
    { plik: 'fale', pytania: [25, 26, 27, 64], svg: ['warstwy', {
      title: 'Trzecia fala z własnego biura',
      alt: '115 wiadomości.',
      rows: [{ name: '09:02', desc: 'od partnera', tag: '60', tone: 'host' }, { name: '10:32', desc: 'od partnera', tag: '24', tone: 'host' }, { name: '11:48', desc: 'od koleżanki u104', tag: '31', tone: 'no' }],
      note: 'Filtr na wejściu nie widzi poczty wewnętrznej.' }] },
    { plik: 'numery', pytania: [28, 29, 30, 68], svg: ['warstwy', {
      title: 'Zmienił numer telefonu',
      alt: 'Trzy adresy IP oszusta.',
      rows: [{ name: 'adres IP', desc: 'trzy w jeden dzień', tag: 'zmienny', tone: 'host' }, { name: 'domena strony', desc: 'ta sama', tag: 'trwalsza', tone: 'ok' }, { name: 'nieznany sprzęt', desc: 'na każdym koncie', tag: 'trwalsze', tone: 'ok' }],
      note: 'Reguła na adres złapie tylko wczorajszego oszusta.' }] },
    { plik: 'podroznik', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Jeden wyjechał na urlop',
      alt: 'D1 i D3 w dniu kampanii.',
      rows: [{ name: 'D1: nowa sieć', desc: '10 ofiar i podróżnik', tag: '10 z 11', tone: 'host' }, { name: 'D3: i obcy sprzęt', desc: 'same ofiary', tag: '10 z 10', tone: 'ok' }],
      note: 'Podróżnik ma swój laptop, oszust nie.' }] },
    { plik: 'kieszen', pytania: [34, 35, 36, 73], svg: ['warstwy', {
      title: 'Telefon wyszedł z biura',
      alt: 'D2: jedna sesja, dwie sieci.',
      rows: [{ name: 'Wi-Fi w biurze', desc: 'sesja A', tag: 'znany telefon', tone: 'ok' }, { name: 'sieć komórkowa', desc: 'sesja A', tag: 'znany telefon', tone: 'ok' }, { name: 'zwykły dzień', desc: '36 alarmów', tag: '0 ofiar', tone: 'no' }],
      note: 'Sama zmiana sieci nie powinna dzwonić.' }] },
    { plik: 'sasiad', pytania: [37, 38, 39, 74, 75, 87, 88], svg: ['warstwy', {
      title: 'Oszust z sieci sąsiada',
      alt: 'Adresy podobne do adresów ofiar.',
      rows: [{ name: 'D1: nowa sieć', desc: 'sieć wygląda znajomo', tag: '1 z 2', tone: 'no' }, { name: 'D3: sieć i sprzęt', desc: 'nic nie znalazła', tag: '0 z 0', tone: 'no' }, { name: 'D4: co zrobił', desc: 'MFA, reguła, zgoda', tag: '4 z 4', tone: 'ok' }, { name: 'D5: po formularzu', desc: 'obcy sprzęt', tag: '8 z 8', tone: 'ok' }],
      note: 'D4 milczy, gdy oszust tylko czyta.' }] },
    { plik: 'pozar', pytania: [40, 41, 42, 72, 79], svg: ['warstwy', {
      title: 'Alarm był na czas',
      alt: 'Droga od zgłoszenia.',
      rows: [{ name: '09:08', desc: 'pierwsze zgłoszenie', tag: 'ostrzeżenie', tone: 'ok' }, { name: '09:11', desc: 'pierwsza ofiara', tag: 'już po 3 min', tone: 'no' }, { name: '09:45', desc: 'blokada w tej chwili', tag: 'ratuje 4 konta', tone: 'host' }, { name: '14:30', desc: 'koniec naprawy', tag: '10 kont', tone: 'no' }],
      note: 'Zmierz każdy krok i znajdź ten, który stał.' }] },
    { plik: 'sciezka', pytania: [43, 44, 45, 90], svg: ['warstwy', {
      title: 'Jeden adres, a nie cały partner',
      alt: 'Co zablokować?',
      rows: [{ name: 'partner.example', desc: 'firma go potrzebuje', tag: 'zostaw', tone: 'ok' }, { name: '/wyjscie', desc: 'przekierowanie', tag: 'zablokuj', tone: 'host' }, { name: 'logowanie-firma', desc: 'strona oszusta', tag: 'zablokuj', tone: 'no' }],
      note: 'Telefonów poza siecią proxy nie ochroni.' }] },
    { plik: 'schowany', pytania: [46, 47, 48, 78], svg: ['przeplyw', {
      title: 'List, który doszedł do szuflady',
      alt: 'Wiadomość dla u103.',
      steps: [{ code: 'firma', lines: ['konto', 'naprawione'], tone: 'net' }, { code: 'reguła .', lines: ['przenosi', 'do RSS Feeds'], tone: 'no' }, { code: 'u103', lines: ['niczego', 'nie widzi'], tone: 'host' }, { code: 'telefon', lines: ['rozmowy nie', 'schowa'], tone: 'ok' }],
      note: 'Najpierw usuń regułę, potem pisz.' }] },
    { plik: 'dwieliczby', pytania: [49, 50, 51, 65, 81, 82], svg: ['warstwy', {
      title: 'Podał hasło czy stracił konto?',
      alt: '115 odbiorców.',
      rows: [{ name: 'otworzyli stronę', desc: 'co najmniej tylu', tag: '18', tone: 'net' }, { name: 'formularz', desc: 'w sieci firmy', tag: '12', tone: 'host' }, { name: 'nowe hasło', desc: '12 i 2 z telefonów', tag: '14', tone: 'host' }, { name: 'przejęte konta', desc: '8,7% odbiorców', tag: '10', tone: 'no' }],
      note: 'Każda grupa potrzebuje innej pomocy.' }] },
    { plik: 'okno', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Mocne drzwi, otwarte okno',
      alt: 'Sposoby logowania.',
      rows: [{ name: 'passkey', desc: 'oszust nie przejdzie', tag: 'drzwi', tone: 'ok' }, { name: 'SMS zamiast passkey', desc: 'kod można przekazać', tag: 'okno', tone: 'no' }],
      note: 'Oszust wybierze najsłabszy sposób.' }] },
    { plik: 'bileter', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Bileter, który nie dzwoni do kasy',
      alt: 'Token po odwołaniu sesji.',
      rows: [{ name: 'sprawdza datę', desc: 'ważny jeszcze 50 minut', tag: 'wpuszcza', tone: 'no' }, { name: 'pyta o sesję', desc: 'odwołana', tag: 'odmowa', tone: 'ok' }],
      note: 'Pytaj przynajmniej przy ważnych krokach.' }] },
    { plik: 'cisza', pytania: [58, 59, 60, 95, 96, 99, 100], svg: ['warstwy', {
      title: 'Cisza czy przerwa na obiad?',
      alt: 'Zamknięcie incydentu.',
      rows: [{ name: 'od razu', desc: 'zero działań', tag: 'to za mało', tone: 'host' }, { name: 'po godzinie', desc: 'zero działań', tag: 'lepiej', tone: 'net' }, { name: 'po dobie', desc: 'zero działań', tag: 'zamykaj', tone: 'ok' }],
      note: 'Nie pisz „nic nie wyciekło”: czytano 5 skrzynek.' }] },
    { plik: 'swieze', pytania: [80, 93, 94, 97], svg: ['warstwy', {
      title: 'Świeża, ale skradziona',
      alt: 'Zmiana metody MFA.',
      rows: [{ name: 'świeże logowanie', desc: 'sesja oszusta też świeża', tag: 'za mało', tone: 'host' }, { name: 'znane urządzenie', desc: 'oszust ma inne', tag: 'zatrzyma', tone: 'ok' }, { name: 'stary kontakt', desc: 'właściciel się dowie', tag: 'ostrzeże', tone: 'ok' }],
      note: 'Powiadamiaj stary kontakt, a nie nowy telefon.' }] },
  ],
};
