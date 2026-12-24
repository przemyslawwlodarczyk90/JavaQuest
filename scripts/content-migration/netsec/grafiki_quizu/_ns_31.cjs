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
};
