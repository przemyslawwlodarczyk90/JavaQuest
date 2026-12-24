module.exports = {
  '01': [
    { plik: 'czyje', pytania: [1, 2, 3, 73], svg: ['warstwy', {
      title: 'Zalogowany czy uprawniony?',
      alt: 'Klient A pyta o zamówienie B.',
      rows: [{ name: 'kim jesteś?', desc: 'klient A, hasło dobre', tag: 'sprawdzone', tone: 'ok' }, { name: 'czyje to?', desc: 'klienta B', tag: 'nikt nie pyta', tone: 'no' }, { name: 'po poprawce', desc: 'szukaj w zamówieniach A', tag: '404', tone: 'ok' }],
      note: 'CWE-639 prowadzi do A01.' }] },
    { plik: 'ssrf', pytania: [4, 5, 6, 61], svg: ['przeplyw', {
      title: 'Serwer idzie, dokąd każe obcy',
      alt: 'SSRF.',
      steps: [{ code: 'obcy', lines: ['podaje', 'adres'], tone: 'no' }, { code: 'serwer', lines: ['idzie', 'za niego'], tone: 'host' }, { code: '169.254…', lines: ['hasła', 'chmury'], tone: 'no' }, { code: 'obcy', lines: ['czyta', 'odpowiedź'], tone: 'no' }],
      note: 'Od 2025 to A01. W 2021 była osobna kategoria.' }] },
    { plik: 'konfig', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Kto zostawił otwarte drzwi?',
      alt: 'Actuator /env.',
      rows: [{ name: 'kod', desc: 'działa poprawnie', tag: 'dobry', tone: 'ok' }, { name: 'ustawienie', desc: 'include=*', tag: 'A02', tone: 'no' }, { name: 'test na profilu prod', desc: 'bez logowania ma być odmowa', tag: 'pilnuje', tone: 'ok' }],
      note: 'Brak logowania kusi, żeby wybrać A07.' }] },
    { plik: 'sort', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Skąd kod w parametrze sort?',
      alt: 'JPQL sklejany z tekstu.',
      rows: [{ name: 'sort=total', desc: 'kolumna', tag: 'dobrze', tone: 'ok' }, { name: 'sort=id; coś', desc: 'kawałek zapytania', tag: 'wykona', tone: 'no' }, { name: 'lista dozwolonych', desc: 'created, total, reszta 400', tag: 'odmówi', tone: 'ok' }],
      note: 'Nazwy kolumny nie podasz przez znak zapytania.' }] },
    { plik: 'sha', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Co z SHA-1 bez soli?',
      alt: 'Hasła w bazie.',
      rows: [{ name: 'szybki', desc: 'miliardy prób na sekundę', tag: 'źle', tone: 'no' }, { name: 'bez soli', desc: 'te same hasła, te same skróty', tag: 'źle', tone: 'no' }, { name: 'bcrypt, Argon2', desc: 'celowo wolny i z solą', tag: 'dobrze', tone: 'ok' }],
      note: 'CWE-916 to A04, a nie A07.' }] },
    { plik: 'dostawy', pytania: [16, 17, 18, 55, 56, 57, 63], svg: ['przeplyw', {
      title: 'Którędy wchodzi cudzy kod?',
      alt: 'A03, łańcuch dostaw.',
      steps: [{ code: 'pakiet', lines: ['stary albo', 'podmieniony'], tone: 'no' }, { code: 'CI', lines: ['przejęte', 'konto'], tone: 'no' }, { code: 'artefakt', lines: ['bez', 'podpisu'], tone: 'host' }, { code: 'produkcja', lines: ['Wasz kod', 'był czysty'], tone: 'net' }],
      note: 'Do 2021 pytano tylko o wersję biblioteki.' }] },
    { plik: 'proby', pytania: [19, 20, 21, 82, 94], svg: ['warstwy', {
      title: 'Kiedy powiedzieć „dość”?',
      alt: 'Logowanie.',
      rows: [{ name: 'dziś', desc: 'próbuj bez końca', tag: 'A07', tone: 'no' }, { name: 'limit', desc: 'na konto i na adres', tag: '429', tone: 'ok' }],
      note: 'Brak limitu na kupony byłby już A06.' }] },
    { plik: 'sesja', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Nowy zamek, stary gość',
      alt: 'Zmiana hasła.',
      steps: [{ code: 'złodziej', lines: ['ma', 'sesję'], tone: 'no' }, { code: 'Ty', lines: ['zmieniasz', 'hasło'], tone: 'ok' }, { code: 'złodziej', lines: ['dalej', 'w środku'], tone: 'no' }, { code: 'naprawa', lines: ['skasuj', 'stare sesje'], tone: 'ok' }],
      note: 'Do testu potrzebne są dwie sesje.' }] },
    { plik: 'cookie', pytania: [25, 26, 27, 70, 87, 88], svg: ['warstwy', {
      title: 'A08 czy A05?',
      alt: 'Dwa podobne skutki.',
      rows: [{ name: 'A08, CWE-502', desc: 'program składa obiekt od obcego', tag: 'ActiveMQ', tone: 'no' }, { name: 'A05, CWE-917', desc: 'tekst staje się poleceniem', tag: 'Log4Shell', tone: 'no' }],
      note: 'Oba kończą się cudzym kodem, więc patrz na CWE.' }] },
    { plik: 'komentarz', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto widzi komentarz w HTML?',
      alt: 'Hasło w źródle strony.',
      rows: [{ name: 'programista', desc: '„to tylko dla nas”', tag: 'myśli', tone: 'host' }, { name: 'każdy', desc: 'Ctrl+U w przeglądarce', tag: 'widzi', tone: 'no' }],
      note: 'Usuń i zmień hasło. CWE-615 to A01.' }] },
    { plik: 'logi', pytania: [31, 32, 33, 34, 35, 36, 72, 85], svg: ['warstwy', {
      title: 'Za mało i za dużo',
      alt: 'A09, logi.',
      rows: [{ name: 'brak nieudanych prób', desc: 'nikt nie zauważy ataku', tag: 'za mało', tone: 'no' }, { name: 'numer karty', desc: 'czyta go pół firmy', tag: 'za dużo', tone: 'no' }, { name: 'kto, co, kiedy', desc: 'bez danych klienta', tag: 'w sam raz', tone: 'ok' }],
      note: 'Test: podstaw własny odbiornik logów.' }] },
    { plik: 'awaria', pytania: [37, 38, 39, 62], svg: ['warstwy', {
      title: 'Strażnik zemdlał',
      alt: 'Wyjątek w filtrze.',
      rows: [{ name: 'brama otwarta', desc: 'wchodzi każdy', tag: 'A10', tone: 'no' }, { name: 'brama zamknięta', desc: 'nikt nie wchodzi', tag: 'dobrze', tone: 'ok' }],
      note: 'W teście zepsuj filtr celowo.' }] },
    { plik: 'stack', pytania: [40, 41, 42, 71, 86], svg: ['warstwy', {
      title: 'Co pokazać przy błędzie?',
      alt: 'Odpowiedź 500.',
      rows: [{ name: 'klientowi', desc: '„coś poszło źle, sprawa 123”', tag: 'mało', tone: 'ok' }, { name: 'do logu', desc: 'cały opis pod numerem 123', tag: 'wszystko', tone: 'net' }, { name: 'cały opis klientowi', desc: 'plan maszynowni dla obcego', tag: 'A10', tone: 'no' }],
      note: 'Numer sprawy łączy jedno z drugim.' }] },
    { plik: 'kupon', pytania: [43, 44, 45, 81], svg: ['przeplyw', {
      title: 'Jeden kupon, dwie zniżki',
      alt: 'Dwa żądania naraz.',
      steps: [{ code: 'żądanie 1', lines: ['wolny?', 'tak'], tone: 'net' }, { code: 'żądanie 2', lines: ['wolny?', 'tak'], tone: 'net' }, { code: 'oba', lines: ['zniżka', 'i zniżka'], tone: 'no' }, { code: 'naprawa', lines: ['zajmij', 'jednym krokiem'], tone: 'ok' }],
      note: 'Po kolei test zawsze przejdzie.' }] },
    { plik: 'rok', pytania: [46, 47, 48, 90], svg: ['warstwy', {
      title: 'Co znaczy A03?',
      alt: 'Ten sam numer, dwa wydania.',
      rows: [{ name: 'A03:2021', desc: 'Injection', tag: 'dziś A05', tone: 'host' }, { name: 'A03:2025', desc: 'łańcuch dostaw', tag: 'dziś A03', tone: 'net' }, { name: 'CWE-89', desc: 'SQL injection', tag: 'bez zmian', tone: 'ok' }],
      note: 'Pisz rok i CWE.' }] },
    { plik: 'api', pytania: [49, 50, 51, 74, 75, 79, 93], svg: ['warstwy', {
      title: 'Trzy pytania do każdego endpointu',
      alt: 'API Security Top 10.',
      rows: [{ name: 'BOLA', desc: 'czyj to obiekt?', tag: 'zamówienie', tone: 'no' }, { name: 'BOPLA', desc: 'które pola?', tag: 'marża, rola', tone: 'no' }, { name: 'BFLA', desc: 'która funkcja?', tag: 'panel admina', tone: 'no' }],
      note: 'DTO: czego w nim nie ma, tego nikt nie przyśle.' }] },
    { plik: 'kodeks', pytania: [52, 53, 54, 76, 77, 91, 92, 80, 100], svg: ['warstwy', {
      title: 'Mapa czy kodeks?',
      alt: 'Top 10 i ASVS.',
      rows: [{ name: 'Top 10', desc: 'gdzie są wypadki', tag: '10 haseł', tone: 'host' }, { name: 'ASVS L1', desc: 'strona bez kont', tag: 'początek', tone: 'ok' }, { name: 'ASVS L2', desc: 'sklep z kontami', tag: 'większość', tone: 'net' }, { name: 'ASVS L3', desc: 'bank', tag: 'najwięcej', tone: 'no' }],
      note: 'Odhaczyć da się tylko ASVS.' }] },
    { plik: 'pamiec', pytania: [58, 59, 60, 66, 67, 95, 96], svg: ['warstwy', {
      title: 'Czego Top 10 nie obejmuje?',
      alt: '1819 pozycji KEV.',
      rows: [{ name: 'w Top 10', desc: 'aplikacje webowe', tag: '1079', tone: 'ok' }, { name: 'poza', desc: 'pamięć: przeglądarki, systemy, VPN', tag: '565', tone: 'no' }, { name: 'bez CWE', desc: 'nie da się przypisać', tag: '175', tone: 'host' }],
      note: 'W czystej Javie CWE-787 nie wystąpi, chyba że przez JNI.' }] },
    { plik: 'a03', pytania: [68, 69, 83, 84, 65, 64], svg: ['warstwy', {
      title: 'Dlaczego A03 jest tak wysoko?',
      alt: 'Dane z labu.',
      rows: [{ name: 'A05', desc: '62 445 CVE', tag: '443 KEV', tone: 'no' }, { name: 'A01', desc: '32 654 CVE', tag: '273 KEV', tone: 'no' }, { name: 'A03', desc: '11 CVE, impact 5,23', tag: '0 KEV', tone: 'host' }],
      note: 'Danych prawie nie ma, wskazali ją ludzie w ankiecie.' }] },
    { plik: 'xss', pytania: [78], svg: ['warstwy', {
      title: 'Gdzie jest XSS?',
      alt: 'Trzy wydania.',
      rows: [{ name: '2017', desc: 'osobna kategoria', tag: 'A07', tone: 'host' }, { name: '2021', desc: 'w Injection', tag: 'A03', tone: 'host' }, { name: '2025', desc: 'w Injection', tag: 'A05', tone: 'ok' }],
      note: 'Tekst obcego staje się kodem w przeglądarce.' }] },
    { plik: 'klucz', pytania: [89, 99, 97, 98], svg: ['przeplyw', {
      title: 'Jak liczyć znaleziska?',
      alt: 'Od skanera do szkolenia.',
      steps: [{ code: 'znalezisko', lines: ['ma', 'CWE'], tone: 'net' }, { code: 'tabela', lines: ['CWE daje', 'kategorię'], tone: 'ok' }, { code: 'kwartał', lines: ['gdzie jest', 'ich najwięcej'], tone: 'host' }, { code: 'szkolenie', lines: ['zacznij', 'od A01'], tone: 'ok' }],
      note: 'Potem sprawdź, czy tych błędów jest mniej.' }] },
  ],
  '02': [
    { plik: 'wyscig', pytania: [1, 2, 3, 61, 62, 65, 81, 89, 90, 99], svg: ['przeplyw', {
      title: 'Jeden kupon, trzydzieści rabatów',
      alt: '30 żądań naraz.',
      steps: [{ code: 'sprawdź', lines: ['wszystkie:', '„wolny”'], tone: 'net' }, { code: '5 ms', lines: ['baza', 'odpowiada'], tone: 'host' }, { code: 'zapisz', lines: ['wszystkie:', '„mój”'], tone: 'no' }, { code: 'jeden krok', lines: ['zajmij,', 'jeśli wolny'], tone: 'ok' }],
      note: 'Naiwnie 30 z 30, a w jednym kroku 1 z 30.' }] },
    { plik: 'update', pytania: [34, 35, 36, 71, 83, 84], svg: ['warstwy', {
      title: 'Kto pilnuje przy trzech replikach?',
      alt: 'synchronized i baza.',
      rows: [{ name: 'synchronized', desc: 'każda replika pilnuje siebie', tag: '3 rabaty', tone: 'no' }, { name: 'UPDATE … IS NULL', desc: 'pierwsza', tag: '1 wiersz', tone: 'ok' }, { name: 'ten sam UPDATE', desc: 'każda następna', tag: '0 wierszy', tone: 'host' }],
      note: 'Pilnuj tam, gdzie wszystkie się spotykają.' }] },
    { plik: 'znak', pytania: [4, 5, 6, 43, 44, 45], svg: ['warstwy', {
      title: 'Liczba może mieć minus',
      alt: 'Ilość i napiwek.',
      rows: [{ name: 'ilość -3', desc: 'suma spada', tag: 'zwrot na kartę', tone: 'no' }, { name: 'napiwek -10', desc: 'to już rabat', tag: 'strata', tone: 'no' }, { name: 'zakres od–do', desc: 'reszta dostaje 400', tag: 'dobrze', tone: 'ok' }],
      note: 'Formularz tego nie wyśle, ale API przyjmie.' }] },
    { plik: 'cena', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Kto ustala cenę?',
      alt: 'Koszulka za grosz.',
      rows: [{ name: 'klient, pole price', desc: '1 grosz', tag: 'kasa wierzy', tone: 'no' }, { name: 'serwer, katalog', desc: '7900 groszy', tag: 'kasa wie', tone: 'ok' }],
      note: 'Czego nie ma w DTO, tego nie da się podmienić.' }] },
    { plik: 'stany', pytania: [10, 11, 12, 82, 87, 88, 100, 77], svg: ['przeplyw', {
      title: 'Czy da się przeskoczyć kasę?',
      alt: 'Maszyna stanów.',
      steps: [{ code: 'NEW', lines: ['koszyk', 'i kupon'], tone: 'net' }, { code: 'PAID', lines: ['mówi to', 'bramka'], tone: 'ok' }, { code: 'CONFIRMED', lines: ['tylko', 'z PAID'], tone: 'ok' }, { code: 'skrót', lines: ['z NEW', 'od razu: 409'], tone: 'no' }],
      note: '„Zmień, jeśli poprzedni stan to…” w jednym zdaniu.' }] },
    { plik: 'kupony', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Trzy kupony naraz',
      alt: 'Regulamin.',
      rows: [{ name: 'nic nie napisano', desc: 'program pozwala', tag: 'cena: 0', tone: 'no' }, { name: 'jeden na zamówienie', desc: 'pilnuje program i baza', tag: 'cena: 6900', tone: 'ok' }],
      note: 'Program robi to, co napisano, a nie to, co myślano.' }] },
    { plik: 'licznik', pytania: [16, 17, 18, 69, 70, 85, 86], svg: ['warstwy', {
      title: 'Licznik, który zaczyna od minusa',
      alt: '300 000 sztuk × 7900 gr.',
      rows: [{ name: 'prawdziwy wynik', desc: '2 370 000 000', tag: 'za dużo', tone: 'host' }, { name: 'int', desc: 'koniec: 2 147 483 647', tag: '-1 924 967 296', tone: 'no' }, { name: 'multiplyExact', desc: 'rzuca wyjątek', tag: 'wiadomo', tone: 'ok' }],
      note: '2 370 000 000 - 4 294 967 296 = -1 924 967 296' }] },
    { plik: 'reset', pytania: [19, 20, 21, 95, 96], svg: ['warstwy', {
      title: 'Klucz z maila',
      alt: 'Token resetu hasła.',
      rows: [{ name: 'raz', desc: 'drugie użycie: odmowa', tag: 'jednorazowy', tone: 'ok' }, { name: 'przez kwadrans', desc: 'w teście przesuń zegar', tag: 'z terminem', tone: 'ok' }, { name: 'w bazie jako skrót', desc: 'złodziej bazy nie wejdzie', tag: 'bez kopii', tone: 'ok' }],
      note: 'Bez tego stary mail otwiera konto.' }] },
    { plik: 'kody', pytania: [22, 23, 24, 74, 75, 91, 92], svg: ['warstwy', {
      title: 'Jak trudno zgadnąć kod?',
      alt: 'LATO-0137.',
      rows: [{ name: 'po kolei', desc: '0001, 0002, 0003…', tag: '138 prób', tone: 'no' }, { name: 'limit pięciu prób', desc: 'szósta: odmowa', tag: 'nie trafił', tone: 'ok' }, { name: '12 losowych znaków', desc: '12 × 5 bitów', tag: '60 bitów', tone: 'ok' }],
      note: 'Potrzebne są oba: losowość i limit.' }] },
    { plik: 'boty', pytania: [25, 26, 27, 49, 50, 51, 67], svg: ['warstwy', {
      title: 'Człowiek czy maszyna?',
      alt: 'Każde żądanie poprawne.',
      rows: [{ name: 'czas między krokami', desc: '40 ms na wpisanie adresu', tag: 'maszyna', tone: 'no' }, { name: 'podobne dane', desc: 'jan1, jan2, jan3', tag: 'maszyna', tone: 'no' }, { name: 'limit i kolejka', desc: 'po sztuce na osobę', tag: 'pomaga', tone: 'ok' }],
      note: 'Mocniejszy serwer obsłuży boty jeszcze szybciej.' }] },
    { plik: 'idempotencja', pytania: [28, 29, 30, 72], svg: ['przeplyw', {
      title: 'Dwa kliknięcia, jedna zapłata',
      alt: 'Idempotency-Key.',
      steps: [{ code: 'klik 1', lines: ['klucz', 'abc'], tone: 'net' }, { code: 'serwer', lines: ['płaci,', 'zapisuje abc'], tone: 'ok' }, { code: 'klik 2', lines: ['znowu', 'abc'], tone: 'host' }, { code: 'serwer', lines: ['oddaje', 'tę samą odpowiedź'], tone: 'ok' }],
      note: 'Wyszarzony przycisk nie pomoże, gdy zerwie się sieć.' }] },
    { plik: 'polecenie', pytania: [31, 32, 33, 93, 94], svg: ['warstwy', {
      title: 'Klient poleca sam siebie',
      alt: '100 kont.',
      rows: [{ name: 'nagroda za konto', desc: 'konto nic nie kosztuje', tag: 'zarobi', tone: 'no' }, { name: 'nagroda po zakupie', desc: 'kupi, odbierze i zwróci', tag: 'zarobi', tone: 'no' }, { name: 'po okresie zwrotu', desc: 'i jedna karta na osobę', tag: 'nie zarobi', tone: 'ok' }],
      note: 'Zapytaj zawczasu: a jak to oszukać?' }] },
    { plik: 'zwrot', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Zwrot towaru z kuponem',
      alt: 'Cena 100, kupon 20.',
      steps: [{ code: 'zakup', lines: ['klient', 'płaci 80'], tone: 'net' }, { code: 'zwrot', lines: ['oddaj', '100?'], tone: 'no' }, { code: 'zwrot', lines: ['oddaj', '80'], tone: 'ok' }, { code: 'kupon', lines: ['zostaje', 'zużyty'], tone: 'ok' }],
      note: 'Każdy krok osobno wyglądał dobrze.' }] },
    { plik: 'adres', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co zamarza po płatności?',
      alt: 'Zamówienie.',
      rows: [{ name: 'NEW', desc: 'adres, towary, kupon', tag: 'zmieniaj', tone: 'ok' }, { name: 'PAID', desc: 'adres tylko przez obsługę', tag: 'zamrożone', tone: 'host' }, { name: 'SHIPPED', desc: 'paczka już jedzie', tag: 'nic', tone: 'no' }],
      note: 'Bez tej tabelki wolno wszystko i zawsze.' }] },
    { plik: 'historyjka', pytania: [46, 47, 48, 73, 79, 80, 97, 98], svg: ['warstwy', {
      title: 'Kiedy pytać „jak to oszukać?”',
      alt: 'Koszt poprawki.',
      rows: [{ name: 'przy historyjce', desc: 'dopisujesz zdanie i test', tag: 'minuty', tone: 'ok' }, { name: 'po wdrożeniu', desc: 'zmieniasz kod i bazę', tag: 'tydzień', tone: 'host' }, { name: 'po oszustwie', desc: 'płacisz za kupony', tag: 'pieniądze', tone: 'no' }],
      note: 'Zaproś kogoś, kto zna wymówki klientów.' }] },
    { plik: 'promocja', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Rabat 150%',
      alt: 'Wpisał to pracownik.',
      rows: [{ name: 'bez sprawdzania', desc: 'sklep dopłaca klientowi', tag: '150%', tone: 'no' }, { name: 'zakres do 90%', desc: 'panel odmawia', tag: 'błąd', tone: 'ok' }, { name: 'druga osoba', desc: 'zauważy też 90 zamiast 9', tag: 'zgoda', tone: 'ok' }],
      note: 'Dane od swoich też trzeba sprawdzać.' }] },
    { plik: 'token', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Zapłacono raz. Za co?',
      alt: 'Token płatności.',
      rows: [{ name: 'token bez numeru', desc: 'pasuje do obu zamówień', tag: 'dwie paczki', tone: 'no' }, { name: 'token z numerem', desc: 'pasuje do jednego, raz', tag: 'jedna paczka', tone: 'ok' }],
      note: 'Bramka wie, ile razy pobrała pieniądze.' }] },
    { plik: 'przycisk', pytania: [58, 59, 60, 76], svg: ['warstwy', {
      title: 'Kogo zatrzyma wyszarzony przycisk?',
      alt: 'CWE-602.',
      rows: [{ name: 'klient', desc: 'klika na stronie', tag: 'zatrzyma', tone: 'ok' }, { name: 'curl', desc: 'nie widzi strony', tag: 'nie zatrzyma', tone: 'no' }, { name: 'serwer sprawdza', desc: 'każdego tak samo', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Front jest dla wygody, serwer dla ochrony.' }] },
    { plik: 'zielone', pytania: [63, 64, 66, 68], svg: ['warstwy', {
      title: 'Zielone testy, osiem dziur',
      alt: 'Dwie wersje sklepu.',
      rows: [{ name: 'naiwna', desc: 'zwykłe zakupy działają', tag: '8 z 8 oszustw', tone: 'no' }, { name: 'bezpieczna', desc: 'zwykłe zakupy działają', tag: '0 z 8 oszustw', tone: 'ok' }],
      note: 'A06: kod był dobry, a plan zły.' }] },
    { plik: 'version', pytania: [78], svg: ['warstwy', {
      title: 'Dwie osoby zmieniają zamówienie',
      alt: '@Version w JPA.',
      rows: [{ name: 'Ania', desc: 'czyta wersję 5, zapisuje 6', tag: 'udane', tone: 'ok' }, { name: 'Bartek', desc: 'też czytał 5, a jest 6', tag: 'odmowa', tone: 'no' }],
      note: 'Bez @Version zmiana Ani by przepadła.' }] },
  ],
  '03': [
    { plik: 'tautologia', pytania: [1, 2, 3, 61, 62, 64, 97], svg: ['warstwy', {
      title: 'Co przeczytała baza?',
      alt: 'email = x’ OR ’1’=’1',
      rows: [{ name: 'sklejone', desc: 'adres x albo 1 równa się 1', tag: '5 klientów', tone: 'no' }, { name: 'parametr', desc: 'taki dziwny adres', tag: 'pusta lista', tone: 'ok' }],
      note: 'Na koncie z małymi prawami tautologia też oddała 5.' }] },
    { plik: 'union', pytania: [4, 5, 6, 63, 78], svg: ['przeplyw', {
      title: 'Dwie tabele w jednym wyniku',
      alt: 'UNION.',
      steps: [{ code: 'szukaj', lines: ['klienci', 'na „zzz”'], tone: 'net' }, { code: 'UNION', lines: ['doklej', 'tabelę users'], tone: 'no' }, { code: 'app_full', lines: ['wynik:', '2 skróty haseł'], tone: 'no' }, { code: 'app_least', lines: ['permission', 'denied'], tone: 'ok' }],
      note: 'Parametr zamyka dziurę, uprawnienia zamykają szafę.' }] },
    { plik: 'kolejnosc', pytania: [7, 8, 9, 65, 81, 84], svg: ['warstwy', {
      title: 'Lista, która odpowiada „tak” i „nie”',
      alt: 'ORDER BY z warunkiem.',
      rows: [{ name: 'prawda', desc: '104, 102, 101, 103, 105', tag: 'tak', tone: 'no' }, { name: 'fałsz', desc: '105, 103, 101, 102, 104', tag: 'nie', tone: 'no' }, { name: 'allow-lista', desc: 'id, total, status', tag: 'reszta: 400', tone: 'ok' }],
      note: 'Nazwy kolumny nie da się podać jako parametru.' }] },
    { plik: 'szesc', pytania: [83], svg: ['przeplyw', {
      title: 'Dlaczego 6 pytań na znak?',
      alt: 'Dzielenie na pół.',
      steps: [{ code: '64', lines: ['pierwsza', 'połowa?'], tone: 'net' }, { code: '32, 16', lines: ['i znowu', 'na pół'], tone: 'net' }, { code: '8, 4, 2', lines: ['i znowu', 'na pół'], tone: 'net' }, { code: '1', lines: ['po szóstym', 'pytaniu'], tone: 'ok' }],
      note: '60 znaków × 6 = najwyżej 360 pytań.' }] },
    { plik: 'srednik', pytania: [10, 11, 12, 66, 89, 92], svg: ['warstwy', {
      title: 'Jeden średnik, dwa polecenia',
      alt: 'id = 1; UPDATE …',
      rows: [{ name: 'sklejone', desc: 'odczyt, a potem zmiana roli', tag: 'ADMIN', tone: 'no' }, { name: 'Long.parseLong', desc: 'to nie jest liczba', tag: '400', tone: 'ok' }, { name: 'konto bez UPDATE', desc: 'baza odmawia', tag: 'denied', tone: 'ok' }],
      note: 'Tu nie było ani jednego apostrofu.' }] },
    { plik: 'ping', pytania: [13, 14, 15, 70, 71], svg: ['warstwy', {
      title: '127.0.0.1; id',
      alt: 'Powłoka i lista argumentów.',
      rows: [{ name: 'sh -c', desc: 'średnik zaczyna drugie polecenie', tag: 'uid=0(root)', tone: 'no' }, { name: 'lista argumentów', desc: 'średnik to zwykły znak', tag: 'zły adres', tone: 'ok' }],
      note: 'Sprawdź też początek: „-f” to opcja.' }] },
    { plik: 'ldap', pytania: [16, 17, 18, 72, 75, 90], svg: ['warstwy', {
      title: 'Login z gwiazdką',
      alt: 'LDAP.',
      rows: [{ name: 'uid=*', desc: 'ktokolwiek', tag: 'wszyscy', tone: 'no' }, { name: 'uid=\\2a', desc: 'ktoś o nazwie „gwiazdka”', tag: 'nikt', tone: 'ok' }],
      note: 'JNDI z {0} zamieni znaki za Ciebie.' }] },
    { plik: 'dwazamki', pytania: [19, 20, 21, 43, 44, 45, 80, 85, 86, 98], svg: ['warstwy', {
      title: 'Co wolno któremu kontu?',
      alt: 'Role w PostgreSQL.',
      rows: [{ name: 'postgres', desc: 'wszystko, nawet programy', tag: 'za dużo', tone: 'no' }, { name: 'właściciel, Flyway', desc: 'zmienia tabele przy wdrożeniu', tag: 'rzadko', tone: 'host' }, { name: 'aplikacja', desc: 'czyta i zapisuje swoje', tag: 'na co dzień', tone: 'ok' }, { name: 'aplikacja: audit_log', desc: 'tylko dopisuje', tag: 'INSERT', tone: 'ok' }],
      note: 'To drugi zamek, a nie naprawa kodu.' }] },
    { plik: 'cisza', pytania: [22, 23, 24, 58, 59, 60, 67, 69], svg: ['warstwy', {
      title: 'Gdzie zostaje ślad?',
      alt: 'Trzy próby.',
      rows: [{ name: 'sam apostrof', desc: 'zatrzymał go sterownik', tag: 'log aplikacji', tone: 'host' }, { name: 'udany atak', desc: 'poprawny SQL', tag: 'w bazie cisza', tone: 'no' }, { name: 'brak uprawnień', desc: 'baza odmówiła', tag: 'log bazy', tone: 'ok' }],
      note: 'Udana kradzież nie jest błędem.' }] },
    { plik: 'sygnal', pytania: [25, 26, 27, 68, 87, 88], svg: ['warstwy', {
      title: 'Który sygnał prawie nie myli?',
      alt: 'Alarmy.',
      rows: [{ name: 'apostrof', desc: 'może to O’Brien', tag: 'myli', tone: 'host' }, { name: 'wyjątek SQL', desc: 'kilka z jednego adresu', tag: 'raczej atak', tone: 'net' }, { name: 'permission denied', desc: 'aplikacja tam nie chodzi', tag: 'atak', tone: 'no' }],
      note: 'traceId połączy odmowę z żądaniem.' }] },
    { plik: 'mybatis', pytania: [28, 29, 30, 73, 99], svg: ['warstwy', {
      title: 'Jeden znak różnicy',
      alt: 'MyBatis.',
      rows: [{ name: '#{email}', desc: 'osobne okienko', tag: 'oddziela', tone: 'ok' }, { name: '${email}', desc: 'wkleja tekst do zapytania', tag: 'skleja', tone: 'no' }],
      note: 'Szukaj ${ w plikach XML, a nie w Javie.' }] },
    { plik: 'jpa', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Czy JPA chroni?',
      alt: 'createQuery.',
      rows: [{ name: '… = :email', desc: 'osobne okienko', tag: 'tak', tone: 'ok' }, { name: '… = ’ + email', desc: 'zwykłe sklejanie', tag: 'nie', tone: 'no' }],
      note: 'Plus psuje każde z tych narzędzi.' }] },
    { plik: 'procent', pytania: [34, 35, 36, 79], svg: ['warstwy', {
      title: 'Klient szuka „100%”',
      alt: 'LIKE.',
      rows: [{ name: '%', desc: 'cokolwiek', tag: 'wszystko', tone: 'no' }, { name: '\\% i ESCAPE', desc: 'znak procentu', tag: '100%', tone: 'ok' }],
      note: 'Sam parametr tu nie wystarczy.' }] },
    { plik: 'bomba', pytania: [37, 38, 39, 77], svg: ['przeplyw', {
      title: 'Bomba z opóźnieniem',
      alt: 'Drugi rząd.',
      steps: [{ code: 'formularz', lines: ['parametr,', 'wszystko dobrze'], tone: 'ok' }, { code: 'baza', lines: ['tekst', 'czeka'], tone: 'net' }, { code: 'raport', lines: ['skleja', 'z zapytaniem'], tone: 'no' }, { code: 'wybuch', lines: ['tydzień', 'później'], tone: 'no' }],
      note: '„Z naszej bazy” nie znaczy „od nas”.' }] },
    { plik: 'obrien', pytania: [40, 41, 42, 91], svg: ['warstwy', {
      title: 'Klient O’Brien',
      alt: 'Walidacja i parametr.',
      rows: [{ name: 'zakaz apostrofu', desc: 'klient nie założy konta', tag: 'źle', tone: 'no' }, { name: 'zakaz apostrofu', desc: '1 OR 1=1 przejdzie', tag: 'źle', tone: 'no' }, { name: 'parametr', desc: 'apostrof to litera nazwiska', tag: 'dobrze', tone: 'ok' }],
      note: 'Walidacja pilnuje długości i formatu.' }] },
    { plik: 'plik', pytania: [46, 47, 48, 93, 94], svg: ['warstwy', {
      title: 'Co może zrobić nazwa pliku?',
      alt: 'convert + plik.',
      rows: [{ name: 'kot.png', desc: 'jeden argument', tag: 'dobrze', tone: 'ok' }, { name: 'x.png -write y', desc: 'trzy argumenty', tag: 'nowa opcja', tone: 'no' }, { name: 'nazwa z serwera', desc: 'a7f3.png', tag: 'bez wpływu', tone: 'ok' }],
      note: 'Najlepiej nie uruchamiać programu wcale.' }] },
    { plik: 'spel', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Klient napisał program',
      alt: 'SpEL.',
      rows: [{ name: 'tekst z żądania', desc: 'serwer go wykona', tag: 'zły pomysł', tone: 'no' }, { name: 'wyrażenie w kodzie', desc: 'napisał je programista', tag: 'w porządku', tone: 'ok' }, { name: 'lista opcji', desc: 'klient tylko wybiera', tag: 'najlepiej', tone: 'ok' }],
      note: 'Szukaj w kodzie ExpressionParser.' }] },
    { plik: 'crlf', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Enter w nagłówku',
      alt: 'Location z parametrem.',
      rows: [{ name: 'Location: /start', desc: 'to miało być', tag: 'jeden', tone: 'ok' }, { name: 'enter', desc: 'kończy linię', tag: '\\r\\n', tone: 'host' }, { name: 'Set-Cookie: …', desc: 'dopisał obcy', tag: 'drugi', tone: 'no' }],
      note: 'Framework odrzuci enter, ale adres sprawdź sam.' }] },
    { plik: 'waf', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Strażnik szuka dwóch słów',
      alt: 'WAF.',
      rows: [{ name: 'UNION SELECT', desc: 'znany wzór', tag: 'zatrzyma', tone: 'ok' }, { name: 'UNION/**/SELECT', desc: 'dla bazy to samo', tag: 'przepuści', tone: 'no' }, { name: 'parametr w kodzie', desc: 'nie ma czego szukać', tag: 'naprawia', tone: 'ok' }],
      note: 'WAF daje czas i widok, a nie naprawę.' }] },
    { plik: 'sast', pytania: [95, 96], svg: ['przeplyw', {
      title: 'Kiedy narzędzie ma się odezwać?',
      alt: 'SAST w PR.',
      steps: [{ code: 'PR', lines: ['autor jeszcze', 'pamięta kod'], tone: 'ok' }, { code: 'SAST', lines: ['plus', 'w zapytaniu'], tone: 'no' }, { code: 'pomyłka?', lines: ['powód', 'i drugi podpis'], tone: 'host' }, { code: 'reguła', lines: ['zostaje', 'włączona'], tone: 'ok' }],
      note: 'Wyłączona reguła nie odezwie się nigdy.' }] },
    { plik: 'testy', pytania: [82, 100], svg: ['warstwy', {
      title: 'Czy poprawka nie zepsuła wyszukiwarki?',
      alt: 'Dwa rodzaje testów.',
      rows: [{ name: 'ładunek', desc: 'ma nic nie znaleźć', tag: 'odporny', tone: 'ok' }, { name: 'zwykłe dane', desc: 'mają znaleźć klienta', tag: 'działa', tone: 'ok' }, { name: 'sam ładunek', desc: 'przejdzie też pusty kod', tag: 'za mało', tone: 'no' }],
      note: 'Kod, który odrzuca wszystko, też jest „odporny”.' }] },
    { plik: 'numery', pytania: [74, 76], svg: ['warstwy', {
      title: 'Jaki to numer?',
      alt: 'CWE.',
      rows: [{ name: 'CWE-89', desc: 'SQL', tag: 'A05', tone: 'net' }, { name: 'CWE-78', desc: 'polecenia systemu', tag: 'A05', tone: 'net' }, { name: 'CWE-90', desc: 'LDAP', tag: 'A05', tone: 'net' }, { name: 'CWE-79', desc: 'XSS', tag: 'A05', tone: 'net' }],
      note: 'W wydaniu 2021 było to A03.' }] },
  ],
  '04': [
    { plik: 'odbity', pytania: [1, 2, 3], svg: ['przeplyw', {
      title: 'Link, który wraca jako kod',
      alt: 'Odbity XSS.',
      steps: [{ code: 'link', lines: ['q = <script>', 'wysłany mailem'], tone: 'no' }, { code: 'serwer', lines: ['powtarza', 'bez zmian'], tone: 'no' }, { code: 'przeglądarka', lines: ['myśli:', 'to kod strony'], tone: 'no' }, { code: 'th:text', lines: ['pokazuje', '&lt;script&gt;'], tone: 'ok' }],
      note: 'Ładunek nie jest nigdzie zapisany.' }] },
    { plik: 'zapisany', pytania: [4, 5, 6, 58, 59, 60, 95], svg: ['przeplyw', {
      title: 'Pisze klient, czyta admin',
      alt: 'Zapisany XSS.',
      steps: [{ code: 'opinia', lines: ['klient wpisuje', 'skrypt'], tone: 'no' }, { code: 'baza', lines: ['leży', 'i czeka'], tone: 'host' }, { code: 'panel', lines: ['admin', 'tylko otwiera'], tone: 'no' }, { code: 'skrypt', lines: ['klika', 'jako admin'], tone: 'no' }],
      note: 'HttpOnly nie pomoże, bo skrypt już jest w sesji.' }] },
    { plik: 'dom', pytania: [7, 8, 9, 55, 56, 57, 72, 71, 89], svg: ['warstwy', {
      title: 'Kto widzi to, co po #?',
      alt: 'sklep.example/#<img onerror…>',
      rows: [{ name: 'serwer', desc: 'dostaje adres bez #', tag: 'nie widzi', tone: 'no' }, { name: 'skaner serwera', desc: 'pyta tylko serwer', tag: 'nie widzi', tone: 'no' }, { name: 'skrypt strony', desc: 'innerHTML zrobi z tego kod', tag: 'uruchamia', tone: 'no' }, { name: 'textContent', desc: 'wstawi tekst', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Test potrzebuje prawdziwej przeglądarki.' }] },
    { plik: 'etapy', pytania: [10, 11, 12, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Trzy ataki, cztery etapy',
      alt: 'Wyniki labu.',
      rows: [{ name: 'A, bez ochrony', desc: 'przeszły 3', tag: '0 raportów', tone: 'no' }, { name: 'B, report-only', desc: 'przeszły 3', tag: '12 raportów', tone: 'no' }, { name: 'D, CSP z nonce', desc: 'przeszło 0', tag: '8 raportów', tone: 'ok' }, { name: 'E, kodowanie', desc: 'przeszło 0', tag: '0 raportów', tone: 'ok' }],
      note: 'Report-only zapisuje, ale wpuszcza.' }] },
    { plik: 'wdrozenie', pytania: [13, 14, 15, 81], svg: ['przeplyw', {
      title: 'Jak nie zepsuć koszyka?',
      alt: 'Wdrożenie CSP.',
      steps: [{ code: 'próba', lines: ['report-only', '2 tygodnie'], tone: 'net' }, { code: 'raporty', lines: ['to nasz', 'skrypt koszyka'], tone: 'host' }, { code: 'poprawka', lines: ['nonce', 'albo plik'], tone: 'ok' }, { code: 'blokada', lines: ['koszyk działa,', 'atak nie'], tone: 'ok' }],
      note: 'Kto pominie próbę, dowie się od klientów.' }] },
    { plik: 'unsafe', pytania: [16, 17, 18, 99], svg: ['warstwy', {
      title: 'Nagłówek jest. Czy chroni?',
      alt: 'Dwie polityki.',
      rows: [{ name: '’unsafe-inline’', desc: 'wpuszczaj każdego', tag: 'nie chroni', tone: 'no' }, { name: '’nonce-…’', desc: 'wpuszczaj z przepustką', tag: 'chroni', tone: 'ok' }],
      note: 'Audytor ma przeczytać nagłówek, a nie go policzyć.' }] },
    { plik: 'nonce', pytania: [19, 20, 21, 67, 87, 88], svg: ['warstwy', {
      title: 'Jak długo ważna jest przepustka?',
      alt: 'Nonce.',
      rows: [{ name: 'stała', desc: 'obcy ją przepisze', tag: 'bez sensu', tone: 'no' }, { name: 'raz dziennie', desc: 'obcy ma cały dzień', tag: 'bez sensu', tone: 'no' }, { name: 'ta sama z CDN', desc: 'wszyscy mają jedną', tag: 'bez sensu', tone: 'no' }, { name: 'na każdą odpowiedź', desc: '16 losowych bajtów', tag: 'dobrze', tone: 'ok' }],
      note: 'Pobierz stronę dwa razy i porównaj.' }] },
    { plik: 'szum', pytania: [22, 23, 24, 97], svg: ['warstwy', {
      title: '5000 raportów dziennie',
      alt: 'Skąd się biorą.',
      rows: [{ name: 'chrome-extension://', desc: 'dodatki klientów, 92%', tag: '4600', tone: 'host' }, { name: 'reszta', desc: 'to warto czytać', tag: '400', tone: 'ok' }],
      note: 'Odrzuć dodatki, a raportów nie wyłączaj.' }] },
    { plik: 'wzrost', pytania: [25, 26, 27, 82, 86, 98], svg: ['warstwy', {
      title: 'Czyj to skrypt?',
      alt: 'Próbka z raportu.',
      rows: [{ name: 'jest w repozytorium', desc: 'zapomniany skrypt strony', tag: 'dodaj nonce', tone: 'host' }, { name: 'nie ma go tam', desc: 'ktoś go wpisał w profil', tag: 'atak', tone: 'no' }],
      note: 'CSP zatrzymała skrypt, ale w bazie on dalej leży.' }] },
    { plik: 'utext', pytania: [28, 29, 30, 70, 43, 44, 45, 79], svg: ['warstwy', {
      title: 'Co z <b> i co ze <script>?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'th:text', desc: 'widać oba jako tekst', tag: 'bezpiecznie', tone: 'ok' }, { name: 'sanitizer', desc: 'pogrubi, a skrypt wyrzuci', tag: 'bezpiecznie', tone: 'ok' }, { name: 'th:utext', desc: 'pogrubi i uruchomi', tag: 'groźnie', tone: 'no' }],
      note: 'HTML od klienta? Tylko przez sanitizer.' }] },
    { plik: 'schemat', pytania: [31, 32, 33, 84], svg: ['warstwy', {
      title: 'Czy ten adres to strona?',
      alt: 'Pole „strona WWW”.',
      rows: [{ name: 'https://jan.example', desc: 'strona', tag: 'wolno', tone: 'ok' }, { name: 'javascript:alert(1)', desc: 'polecenie', tag: 'nie wolno', tone: 'no' }],
      note: 'Nie ma tu znaków < ani >, więc kodowanie nic nie zmieni.' }] },
    { plik: 'kontekst', pytania: [34, 35, 36, 69, 83], svg: ['warstwy', {
      title: 'Gdzie wpadają dane?',
      alt: 'Każde miejsce ma swój język.',
      rows: [{ name: 'treść strony', desc: '&lt; &gt; &amp;', tag: 'th:text', tone: 'ok' }, { name: 'atrybut', desc: 'także cudzysłów', tag: 'data-*', tone: 'ok' }, { name: 'adres', desc: 'sprawdź http i https', tag: 'lista', tone: 'host' }, { name: 'środek skryptu', desc: 'nie wstawiaj', tag: 'data-*, JSON', tone: 'no' }],
      note: 'Dobry tłumacz, ale nie z tego języka, nie pomoże.' }] },
    { plik: 'etykieta', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Ta sama treść, dwie etykiety',
      alt: 'Content-Type.',
      rows: [{ name: 'text/html', desc: 'przeglądarka rysuje', tag: 'wykona', tone: 'no' }, { name: 'application/json', desc: 'przeglądarka pokazuje dane', tag: 'nie wykona', tone: 'ok' }],
      note: 'nosniff zabrania zgadywać, ale złej etykiety nie poprawi.' }] },
    { plik: 'ciastko', pytania: [40, 41, 42, 78], svg: ['warstwy', {
      title: 'Przed kim chroni oznaczenie?',
      alt: 'Ciasteczko sesji.',
      rows: [{ name: 'HttpOnly', desc: 'przed skryptem', tag: 'nie odczyta', tone: 'ok' }, { name: 'Secure', desc: 'przed drogą bez HTTPS', tag: 'nie wyśle', tone: 'ok' }, { name: 'SameSite', desc: 'przed obcą stroną', tag: 'nie dołączy', tone: 'ok' }, { name: 'XSS', desc: 'skrypt klika za Ciebie', tag: 'nadal działa', tone: 'no' }],
      note: 'To ogranicza szkody, a nie usuwa błędu.' }] },
    { plik: 'react', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Jedno miejsce, w którym React nie koduje',
      alt: 'Dane z CMS.',
      rows: [{ name: '{opis}', desc: 'tekst', tag: 'koduje', tone: 'ok' }, { name: 'dangerously…', desc: 'HTML tak, jak przyszedł', tag: 'nie koduje', tone: 'no' }, { name: 'DOMPurify', desc: 'czyści tuż przed', tag: 'pomaga', tone: 'ok' }],
      note: '„Z naszego CMS” też ktoś wpisał.' }] },
    { plik: 'hosty', pytania: [49, 50, 51, 68], svg: ['warstwy', {
      title: 'Komu ufa polityka?',
      alt: 'Lista hostów i nonce.',
      rows: [{ name: 'cały CDN', desc: 'tysiące bibliotek, także JSONP', tag: 'ktoś wybierze', tone: 'no' }, { name: 'nonce', desc: 'tylko skrypt z przepustką', tag: 'pewne', tone: 'ok' }, { name: 'strict-dynamic', desc: 'i kogo on przyprowadzi', tag: 'wygodne', tone: 'ok' }],
      note: 'Krótsza lista hostów to dalej lista hostów.' }] },
    { plik: 'raport', pytania: [52, 53, 54, 85], svg: ['przeplyw', {
      title: 'Dlaczego jest cicho?',
      alt: 'Droga raportu.',
      steps: [{ code: 'naruszenie', lines: ['przeglądarka', 'pisze raport'], tone: 'net' }, { code: 'obcy host', lines: ['potrzebna', 'zgoda, CORS'], tone: 'no' }, { code: 'swój host', lines: ['raport', 'dochodzi'], tone: 'ok' }, { code: 'limity', lines: ['ilość', 'i rozmiar'], tone: 'host' }],
      note: 'Hasła nie wymagaj, bo przeglądarka go nie zna.' }] },
    { plik: 'dyrektywy', pytania: [66, 73, 74, 75, 96], svg: ['warstwy', {
      title: 'Która dyrektywa od czego?',
      alt: 'CSP.',
      rows: [{ name: 'script-src-attr', desc: 'onerror, onclick', tag: 'atrybuty', tone: 'net' }, { name: 'script-src-elem', desc: '<script>', tag: 'znaczniki', tone: 'net' }, { name: 'frame-ancestors', desc: 'kto pokaże nas w ramce', tag: 'ramki', tone: 'net' }, { name: 'connect-src', desc: 'z kim rozmawia skrypt', tag: 'fetch', tone: 'net' }],
      note: '’report-sample’ dopisze początek zatrzymanego kodu.' }] },
    { plik: 'tt', pytania: [65, 90], svg: ['warstwy', {
      title: 'Jedne drzwi dla HTML',
      alt: 'Trusted Types.',
      rows: [{ name: 'innerHTML = tekst', desc: 'przeglądarka odmawia', tag: 'błąd', tone: 'no' }, { name: 'innerHTML = z polityki', desc: 'tekst przeszedł czyszczenie', tag: 'wolno', tone: 'ok' }],
      note: 'W labie znalazły się trzy miejsca do poprawy.' }] },
    { plik: 'dwie', pytania: [91, 92], svg: ['warstwy', {
      title: 'Czy wystarczy jedno?',
      alt: 'Kodowanie i CSP.',
      rows: [{ name: 'przeoczony skrypt', desc: 'kodowania zabrakło', tag: 'CSP zatrzyma', tone: 'ok' }, { name: 'fałszywy formularz', desc: 'to nie skrypt', tag: 'CSP przepuści', tone: 'no' }],
      note: 'Kodowanie usuwa przyczynę, CSP łapie resztę.' }] },
    { plik: 'testy', pytania: [93, 94, 100, 80], svg: ['warstwy', {
      title: 'Który test co zobaczy?',
      alt: 'MockMvc i przeglądarka.',
      rows: [{ name: 'MockMvc', desc: 'odpowiedź i nagłówki', tag: 'odbity', tone: 'ok' }, { name: 'MockMvc', desc: 'co zrobi skrypt strony', tag: 'nie zobaczy', tone: 'no' }, { name: 'Playwright', desc: 'czy skrypt ruszył', tag: 'wszystkie trzy', tone: 'ok' }],
      note: 'curl też nie uruchamia skryptów.' }] },
  ],
  '05': [
    { plik: 'trzy', pytania: [4, 65, 66, 67, 78, 79], svg: ['warstwy', {
      title: 'Trzy pytania po zalogowaniu',
      alt: 'BFLA, BOLA, BOPLA.',
      rows: [{ name: 'czy wolno to robić?', desc: 'usunąć zamówienie', tag: 'BFLA', tone: 'net' }, { name: 'czyje to jest?', desc: 'zamówienie 3', tag: 'BOLA', tone: 'net' }, { name: 'które pola?', desc: 'cena, rola, skrót hasła', tag: 'BOPLA', tone: 'net' }],
      note: 'Wszystkie trzy to A01.' }] },
    { plik: 'szatnia', pytania: [1, 2, 3, 22, 23, 24, 70], svg: ['warstwy', {
      title: 'Dlaczego test był zielony?',
      alt: 'Jeden i dwoje klientów.',
      rows: [{ name: 'alice pyta o 1', desc: 'to jej zamówienie', tag: '200, dobrze', tone: 'ok' }, { name: 'alice pyta o 3', desc: 'to zamówienie boba', tag: '200, źle', tone: 'no' }, { name: 'po poprawce', desc: 'szuka tylko wśród swoich', tag: '404', tone: 'ok' }],
      note: 'Bez boba w testach drugi wiersz nie istnieje.' }] },
    { plik: 'funkcja', pytania: [5, 6, 7, 8, 9, 81], svg: ['warstwy', {
      title: 'Komu wolno zrobić zwrot?',
      alt: 'POST /refund.',
      rows: [{ name: 'alice, bob', desc: 'klienci', tag: '403', tone: 'no' }, { name: 'sue', desc: 'obsługa', tag: '200', tone: 'ok' }, { name: 'adam', desc: 'administrator', tag: '200', tone: 'ok' }],
      note: 'Alice nie może nawet przy własnym zamówieniu.' }] },
    { plik: 'pola', pytania: [10, 11, 12, 68, 80, 83, 84], svg: ['warstwy', {
      title: 'Co wolno dopisać w PATCH?',
      alt: 'Zamówienie za 120 zł.',
      rows: [{ name: 'cała encja', desc: 'total: 0.01 zapisane', tag: 'cena 0,01', tone: 'no' }, { name: 'tylko note', desc: 'total nie ma dokąd trafić', tag: 'cena 120', tone: 'ok' }, { name: 'odmowa z 400', desc: 'i widać, że ktoś próbował', tag: 'cena 120', tone: 'ok' }],
      note: 'Klient mówi, co kupuje, a nie za ile.' }] },
    { plik: 'kieszenie', pytania: [13, 14, 15, 69], svg: ['warstwy', {
      title: 'Co wyszło razem z profilem?',
      alt: 'GET /customers/alice.',
      rows: [{ name: 'login, e-mail', desc: 'widać na stronie', tag: 'miało wyjść', tone: 'ok' }, { name: 'skrót hasła', desc: 'nie widać na stronie', tag: 'też wyszło', tone: 'no' }],
      note: 'Oddawaj osobny rekord, a nie encję.' }] },
    { plik: 'lista', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Czyja to lista?',
      alt: '?owner=bob',
      rows: [{ name: 'imię z adresu', desc: 'klient wpisze każde', tag: 'cudze', tone: 'no' }, { name: 'imię z tokenu', desc: 'klient go nie zmieni', tag: 'własne', tone: 'ok' }],
      note: 'Z adresu tylko dla obsługi.' }] },
    { plik: 'enum', pytania: [19, 20, 21, 64, 100, 88], svg: ['warstwy', {
      title: 'Co zdradza odpowiedź?',
      alt: 'Cudze i nieistniejące.',
      rows: [{ name: '403 i 404', desc: '„jest, nie Twoje” i „nie ma”', tag: 'zdradza', tone: 'no' }, { name: '404 i 404', desc: '„nie ma” i „nie ma”', tag: 'milczy', tone: 'ok' }],
      note: '@PreAuthorize sam z siebie daje 403.' }] },
    { plik: 'uuid', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Trudniejszy numerek',
      alt: 'UUID.',
      steps: [{ code: 'mail', lines: ['link', 'z UUID'], tone: 'net' }, { code: 'przesłany', lines: ['do', 'kolegi'], tone: 'host' }, { code: 'kolega', lines: ['otwiera', 'cudze'], tone: 'no' }, { code: 'serwer', lines: ['pyta:', 'czyje to?'], tone: 'ok' }],
      note: 'Numer to nie hasło i nikt go nie chowa.' }] },
    { plik: 'klamka', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Zdjęta klamka, otwarte drzwi',
      alt: 'Panel admina.',
      rows: [{ name: 'strona', desc: 'przycisku nie widać', tag: 'schowane', tone: 'host' }, { name: 'curl /api/admin', desc: 'lista klientów', tag: '200', tone: 'no' }, { name: 'reguła na serwerze', desc: 'klient dostaje odmowę', tag: '403', tone: 'ok' }],
      note: 'Sprawdzaj z konta klienta, a nie admina.' }] },
    { plik: 'nowy', pytania: [31, 32, 33, 74, 85, 86, 95, 96], svg: ['przeplyw', {
      title: 'Nowy endpoint w piątek',
      alt: 'Macierz i denyAll.',
      steps: [{ code: 'kod', lines: ['nowy', 'adres'], tone: 'net' }, { code: 'test', lines: ['nie ma go', 'w macierzy'], tone: 'no' }, { code: 'zespół', lines: ['komu', 'wolno?'], tone: 'host' }, { code: 'zapomniane', lines: ['denyAll:', 'nikomu'], tone: 'ok' }],
      note: 'Listę adresów daje sam Spring, a nie README.' }] },
    { plik: 'najemca', pytania: [34, 35, 36, 77, 91, 92], svg: ['warstwy', {
      title: 'Kto mówi, z której jesteś firmy?',
      alt: 'Aplikacja dla wielu firm.',
      rows: [{ name: 'tenantId w adresie', desc: 'klient wpisze każdą', tag: 'wyciek', tone: 'no' }, { name: 'token', desc: 'podpisany', tag: 'pewne', tone: 'ok' }, { name: 'RLS w bazie', desc: 'odetnie cudze wiersze', tag: 'zapas', tone: 'ok' }],
      note: 'Zapomniany WHERE nie kończy się wtedy wyciekiem.' }] },
    { plik: 'kolekcja', pytania: [37, 38, 39, 76], svg: ['warstwy', {
      title: 'Kto jest właścicielem listy?',
      alt: '@PostAuthorize.',
      rows: [{ name: 'jedno zamówienie', desc: 'ma właściciela', tag: 'działa', tone: 'ok' }, { name: 'lista', desc: 'sama go nie ma', tag: 'nie działa', tone: 'no' }, { name: '@PostFilter', desc: 'pyta każdy element', tag: 'działa, wolno', tone: 'host' }, { name: 'WHERE owner', desc: 'cudzych nie wczyta', tag: 'najlepiej', tone: 'ok' }],
      note: 'Adnotacja wygląda tak samo, a zwraca co innego.' }] },
    { plik: 'drogi', pytania: [40, 41, 42, 55, 56, 57, 75], svg: ['warstwy', {
      title: 'Gdzie postawić strażnika?',
      alt: 'Cztery drogi do serwisu.',
      rows: [{ name: 'REST', desc: 'kontroler pyta', tag: 'pilnowane', tone: 'ok' }, { name: 'GraphQL', desc: 'nikt nie pyta', tag: 'otwarte', tone: 'no' }, { name: 'zadanie nocne', desc: 'nikt nie pyta', tag: 'otwarte', tone: 'no' }, { name: 'strażnik w serwisie', desc: 'pyta każdego', tag: 'pilnowane', tone: 'ok' }],
      note: 'Test zrób dla każdych drzwi osobno.' }] },
    { plik: 'seria', pytania: [43, 44, 45, 90, 59], svg: ['przeplyw', {
      title: 'Ktoś sprawdza numer po numerze',
      alt: 'Log odmów.',
      steps: [{ code: '101', lines: ['odmowa', '404'], tone: 'host' }, { code: '102', lines: ['odmowa', '404'], tone: 'host' }, { code: '103 … 110', lines: ['odmowa', '404'], tone: 'no' }, { code: 'alarm', lines: ['10 odmów', 'w 5 minut'], tone: 'ok' }],
      note: 'Jedna odmowa to zwykle literówka.' }] },
    { plik: 'rola', pytania: [46, 47, 48], svg: ['warstwy', {
      title: '„VIP” dopisane na bilecie',
      alt: 'PATCH /api/me.',
      rows: [{ name: 'przyjmujesz encję', desc: 'role: ADMIN zapisane', tag: 'klient = admin', tone: 'no' }, { name: 'przyjmujesz DTO', desc: 'pola role nie ma', tag: 'klient', tone: 'ok' }],
      note: 'Rolę zmienia admin, osobną drogą i ze śladem.' }] },
    { plik: 'obsluga', pytania: [49, 50, 51, 97, 98], svg: ['warstwy', {
      title: 'Ile widzi obsługa?',
      alt: 'Rola SUPPORT.',
      rows: [{ name: 'dziś', desc: 'wszystko u wszystkich', tag: 'za dużo', tone: 'no' }, { name: 'widok', desc: 'bez kart i skrótów', tag: 'pola', tone: 'ok' }, { name: 'zgłoszenie', desc: 'tylko sprawy, które ktoś zgłosił', tag: 'zakres', tone: 'ok' }, { name: 'log', desc: 'kto, co, w jakiej sprawie', tag: 'ślad', tone: 'net' }],
      note: 'Inaczej ktoś obejrzy sąsiada z ciekawości.' }] },
    { plik: 'kolejnosc', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Spring bierze pierwszą pasującą',
      alt: 'Klient woła /api/admin/x.',
      rows: [{ name: '/api/** pierwsze', desc: 'pasuje: zalogowany', tag: 'wpuszcza', tone: 'no' }, { name: '/api/admin/** pierwsze', desc: 'pasuje: tylko ADMIN', tag: 'odmawia', tone: 'ok' }],
      note: 'Od szczegółu do ogółu, na końcu denyAll.' }] },
    { plik: 'cisza', pytania: [58, 60, 72, 73, 89, 93, 94], svg: ['warstwy', {
      title: 'Która wersja ma więcej odmów?',
      alt: 'Log z labu.',
      rows: [{ name: 'dziurawa', desc: '7, tylko niezalogowani', tag: '12 dziur', tone: 'no' }, { name: 'poprawiona', desc: '15 funkcji i 5 obiektów', tag: '0 dziur', tone: 'ok' }],
      note: 'Cisza nie znaczy spokoju. Licz też, kto ile ogląda.' }] },
    { plik: 'macierz', pytania: [61, 62, 63, 82, 99], svg: ['warstwy', {
      title: '35 pytań, 12 złych odpowiedzi',
      alt: '7 endpointów × 5 osób.',
      rows: [{ name: 'cudzy obiekt', desc: 'GET, PATCH, profil', tag: '4', tone: 'no' }, { name: 'cudza funkcja', desc: 'DELETE, zwrot, lista klientów', tag: '8', tone: 'no' }, { name: 'po poprawce', desc: 'a co wolno, dalej działa', tag: '0', tone: 'ok' }],
      note: '10% z 35 to nadal trzy dziury.' }] },
    { plik: 'wlacz', pytania: [71, 87], svg: ['warstwy', {
      title: 'Co trzeba włączyć?',
      alt: 'Spring Security.',
      rows: [{ name: '@EnableMethodSecurity', desc: 'bez tego @PreAuthorize milczy', tag: 'sprawdza', tone: 'ok' }, { name: 'EventPublisher', desc: 'bez tego nikt nie wie o odmowie', tag: 'zapisuje', tone: 'ok' }],
      note: 'Adnotacja bez włączenia to tylko ozdoba.' }] },
  ],
  '06': [
    { plik: 'csrf', pytania: [1, 2, 3, 63], svg: ['przeplyw', {
      title: 'Kto kliknął przelew?',
      alt: 'CSRF.',
      steps: [{ code: 'forum', lines: ['ukryty', 'formularz'], tone: 'no' }, { code: 'przeglądarka', lines: ['sama dokłada', 'ciasteczko'], tone: 'host' }, { code: 'bank bez tokenu', lines: ['znany klient,', 'wykonuję'], tone: 'no' }, { code: 'bank z tokenem', lines: ['brak tokenu:', '403'], tone: 'ok' }],
      note: 'Token zna tylko prawdziwa strona banku.' }] },
    { plik: 'fixation', pytania: [4, 5, 6, 66, 81], svg: ['przeplyw', {
      title: 'Numerek od obcego',
      alt: 'Session fixation.',
      steps: [{ code: 'obcy', lines: ['podsuwa', 'numer 777'], tone: 'no' }, { code: 'ofiara', lines: ['loguje się', 'na 777'], tone: 'host' }, { code: 'bez zmiany', lines: ['obcy ma', 'zalogowane 777'], tone: 'no' }, { code: 'ze zmianą', lines: ['ofiara ma 912,', '777 jest puste'], tone: 'ok' }],
      note: 'Spring zmienia numer sam, jeśli mu nie zabronisz.' }] },
    { plik: 'wyloguj', pytania: [7, 8, 9, 64, 92], svg: ['warstwy', {
      title: 'Co naprawdę zniknęło?',
      alt: 'Wylogowanie.',
      rows: [{ name: 'tylko ekran', desc: 'stare ciasteczko działa', tag: '200', tone: 'no' }, { name: 'sesja na serwerze', desc: 'stare ciasteczko jest puste', tag: '302 do logowania', tone: 'ok' }],
      note: 'Kopia ciasteczka może leżeć gdzie indziej.' }] },
    { plik: 'oznaczenia', pytania: [10, 11, 12, 67, 68], svg: ['warstwy', {
      title: 'Co znaczy każde oznaczenie?',
      alt: 'Set-Cookie.',
      rows: [{ name: 'HttpOnly', desc: 'skrypt nie przeczyta', tag: 'XSS', tone: 'ok' }, { name: 'Secure', desc: 'tylko przez HTTPS', tag: 'podsłuch', tone: 'ok' }, { name: 'SameSite=Lax', desc: 'obcy formularz go nie dostanie', tag: 'CSRF', tone: 'ok' }, { name: 'Lax i link', desc: 'zwykłe kliknięcie przejdzie', tag: 'uwaga', tone: 'host' }],
      note: 'HttpOnly nie ma nic wspólnego z HTTPS.' }] },
    { plik: 'proby', pytania: [13, 14, 15, 74, 88, 100], svg: ['warstwy', {
      title: 'Pięć prób. Na czym liczonych?',
      alt: 'Lista haseł z wycieku.',
      rows: [{ name: 'na konto', desc: 'po jednej próbie na konto', tag: 'milczy', tone: 'no' }, { name: 'na adres', desc: 'tysiąc z jednego', tag: 'zatrzyma', tone: 'ok' }, { name: 'na replikę', desc: '3 repliki × 5', tag: '15 prób', tone: 'no' }, { name: 'MFA', desc: 'hasło dobre, a kodu brak', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Licznik trzymaj wspólnie, na przykład w Redisie.' }] },
    { plik: 'podpis', pytania: [16, 17, 18, 28, 29, 30, 65, 71, 98], svg: ['warstwy', {
      title: 'Kto decyduje, jak sprawdzić?',
      alt: 'Token mówi o sobie sam.',
      rows: [{ name: 'alg: none', desc: '„mnie nie sprawdzaj”', tag: '401', tone: 'no' }, { name: 'obcy podpis', desc: '„mój kid to ten dobry”', tag: '401', tone: 'no' }, { name: 'RS256, klucz wydawcy', desc: 'ustalone na serwerze', tag: '200', tone: 'ok' }],
      note: 'Nagłówek tokenu pisze ten, kto go przyniósł.' }] },
    { plik: 'przepustka', pytania: [19, 20, 21, 22, 23, 24, 25, 26, 27, 72, 85, 99], svg: ['warstwy', {
      title: 'Cztery pytania do przepustki',
      alt: 'Roszczenia.',
      rows: [{ name: 'podpis', desc: 'czy nikt nie zmienił?', tag: 'klucz', tone: 'ok' }, { name: 'exp', desc: 'czy jeszcze ważna?', tag: 'data', tone: 'ok' }, { name: 'iss', desc: 'kto wydał?', tag: 'nasze biuro', tone: 'ok' }, { name: 'aud', desc: 'dla kogo?', tag: 'dla nas', tone: 'ok' }],
      note: 'Bilet do kina jest prawdziwy, ale nie do teatru.' }] },
    { plik: 'confusion', pytania: [31, 32, 33, 70, 86], svg: ['przeplyw', {
      title: 'Znany klucz jako tajne hasło',
      alt: 'RS256 i HS256.',
      steps: [{ code: 'klucz publiczny', lines: ['zna go', 'każdy'], tone: 'net' }, { code: 'obcy', lines: ['podpisuje nim', 'HS256'], tone: 'no' }, { code: 'naiwny serwer', lines: ['sprawdza', 'tym samym'], tone: 'no' }, { code: 'dobry serwer', lines: ['„u mnie', 'tylko RS256”'], tone: 'ok' }],
      note: 'Klucza publicznego nie ma co ukrywać.' }] },
    { plik: 'sekret', pytania: [34, 35, 36, 93, 82], svg: ['przeplyw', {
      title: 'Jak pada „sklep2024”?',
      alt: 'Zgadywanie w domu.',
      steps: [{ code: 'własny token', lines: ['jeden', 'wystarczy'], tone: 'net' }, { code: 'komputer', lines: ['lista', 'haseł'], tone: 'host' }, { code: 'sekundy', lines: ['podpis', 'się zgadza'], tone: 'no' }, { code: 'token admina', lines: ['podpisany', 'poprawnie'], tone: 'no' }],
      note: '32 losowych bajtów nie ma na żadnej liście.' }] },
    { plik: 'gdzie', pytania: [37, 38, 39, 89, 90], svg: ['warstwy', {
      title: 'Gdzie leży token?',
      alt: 'Trzy miejsca.',
      rows: [{ name: 'localStorage', desc: 'czyta każdy skrypt', tag: 'zły pomysł', tone: 'no' }, { name: 'ciasteczko HttpOnly', desc: 'skrypt nie, ale wraca CSRF', tag: 'z tokenem CSRF', tone: 'host' }, { name: 'na serwerze, BFF', desc: 'przeglądarka go nie zna', tag: 'najlepiej', tone: 'ok' }],
      note: 'Telefon: OAuth z PKCE i krótkie tokeny.' }] },
    { plik: 'komunikat', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co zdradza komunikat?',
      alt: 'Logowanie.',
      rows: [{ name: '„złe hasło dla jan”', desc: 'jan istnieje', tag: 'zdradza', tone: 'no' }, { name: '„zły login lub hasło”', desc: 'nie wiadomo, co', tag: 'milczy', tone: 'ok' }],
      note: 'Czas odpowiedzi też nie powinien się różnić.' }] },
    { plik: 'blokada', pytania: [43, 44, 45, 75, 87], svg: ['warstwy', {
      title: 'Kto zamknął klientów?',
      alt: '5 złych prób.',
      rows: [{ name: 'na zawsze', desc: 'obcy zamknie każdego', tag: 'atak', tone: 'no' }, { name: 'na 15 minut', desc: 'zgadywanie traci sens', tag: 'dobrze', tone: 'ok' }, { name: 'bez blokady', desc: 'obcy zgaduje dalej', tag: 'atak', tone: 'no' }],
      note: 'Dodaj limit na adres i wiadomość do klienta.' }] },
    { plik: 'rest', pytania: [46, 47, 48, 69, 83, 84, 95], svg: ['warstwy', {
      title: 'Czy mnie dotyczy CSRF?',
      alt: 'Co dołącza przeglądarka.',
      rows: [{ name: 'Cookie', desc: 'dołącza się samo', tag: 'tak', tone: 'no' }, { name: 'Authorization', desc: 'dopisuje go skrypt', tag: 'nie', tone: 'ok' }],
      note: 'Przy ciasteczku strona odsyła jeszcze X-XSRF-TOKEN.' }] },
    { plik: 'get', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Link, który kasuje',
      alt: 'GET /delete?id=7',
      rows: [{ name: 'GET', desc: 'Lax wyśle ciasteczko', tag: 'skasuje', tone: 'no' }, { name: 'POST z obcej strony', desc: 'Lax nie wyśle', tag: 'nic', tone: 'ok' }, { name: 'POST z tokenem', desc: 'tylko nasza strona', tag: 'skasuje', tone: 'ok' }],
      note: 'GET jest do czytania.' }] },
    { plik: 'refresh', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Skąd wiadomo, że jest kopia?',
      alt: 'Rotacja refresh tokenu.',
      steps: [{ code: 'token A', lines: ['użyty,', 'spalony'], tone: 'net' }, { code: 'token B', lines: ['nowy', 'dla Ciebie'], tone: 'ok' }, { code: 'znowu A', lines: ['ktoś ma', 'kopię'], tone: 'no' }, { code: 'wszystko', lines: ['odwołane,', 'zaloguj się'], tone: 'host' }],
      note: 'Bez rotacji kopia działa miesiąc.' }] },
    { plik: 'haslo', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Nowy zamek, złodziej w środku',
      alt: 'Zmiana hasła.',
      rows: [{ name: 'samo hasło', desc: 'stare sesje żyją', tag: 'złodziej został', tone: 'no' }, { name: 'hasło i sesje', desc: 'wszystkie skończone', tag: 'wyrzucony', tone: 'ok' }],
      note: 'Spring Session pokaże wszystkie sesje jednej osoby.' }] },
    { plik: 'kontener', pytania: [58, 59, 60, 78, 91, 96], svg: ['warstwy', {
      title: 'Kto dopisuje oznaczenia?',
      alt: 'MockMvc i Tomcat.',
      rows: [{ name: 'MockMvc', desc: 'Tomcata tu nie ma', tag: 'nie zobaczy', tone: 'no' }, { name: 'RANDOM_PORT', desc: 'prawdziwa odpowiedź', tag: 'zobaczy', tone: 'ok' }],
      note: 'W kliencie wyłącz przekierowania, inaczej 302 zniknie.' }] },
    { plik: 'wynik', pytania: [61, 62], svg: ['warstwy', {
      title: 'Drzwi bez zamka też wpuszczą właściciela',
      alt: '12 punktów.',
      rows: [{ name: 'ze skrótami', desc: 'działa tylko poprawny token', tag: '1 z 12', tone: 'no' }, { name: 'domyślny Spring', desc: 'i poprawny token też działa', tag: '12 z 12', tone: 'ok' }],
      note: '„Działa u mnie” sprawdza jeden punkt.' }] },
    { plik: 'pocztowka', pytania: [76, 77, 97], svg: ['warstwy', {
      title: 'Pocztówka z pieczątką',
      alt: 'Podpis nie szyfruje.',
      rows: [{ name: 'przeczytać', desc: 'każdy', tag: 'tak', tone: 'host' }, { name: 'zmienić', desc: 'podpis przestanie pasować', tag: 'nie', tone: 'ok' }, { name: 'odwołać', desc: 'nikt nie dzwoni do biura', tag: 'trudno', tone: 'no' }],
      note: 'Dlatego żyje 5–15 minut i nie trafia do logów.' }] },
    { plik: 'kid', pytania: [94], svg: ['przeplyw', {
      title: 'Dwa klucze przez chwilę',
      alt: 'Zmiana sekretu.',
      steps: [{ code: 'dziś', lines: ['stary', 'klucz'], tone: 'host' }, { code: 'przejście', lines: ['nowe tokeny', 'nowym'], tone: 'net' }, { code: 'przejście', lines: ['stare działają,', 'kid mówi który'], tone: 'net' }, { code: 'koniec', lines: ['stary', 'usunięty'], tone: 'ok' }],
      note: 'Nagła zmiana wyrzuciłaby wszystkich naraz.' }] },
  ],
  '07': [
    { plik: 'metadane', pytania: [1, 2, 3, 65, 70], svg: ['przeplyw', {
      title: 'Serwer idzie po hasła za obcego',
      alt: 'Metadane chmury.',
      steps: [{ code: 'obcy', lines: ['adres', 'w formularzu'], tone: 'no' }, { code: 'aplikacja', lines: ['pyta', '169.254.169.254'], tone: 'host' }, { code: 'metadane', lines: ['hasła', 'roli'], tone: 'no' }, { code: 'obcy', lines: ['używa ich', 'u siebie'], tone: 'no' }],
      note: 'Nikt nie włamał się na serwer. Hasła trzeba wymienić.' }] },
    { plik: 'schemat', pytania: [4, 5, 6, 46, 47, 48, 75, 84, 97], svg: ['warstwy', {
      title: 'Co ten klient umie otworzyć?',
      alt: 'Schematy.',
      rows: [{ name: 'https:, http:', desc: 'strony', tag: 'zostaw', tone: 'ok' }, { name: 'file:', desc: 'plik z dysku, /etc/passwd', tag: 'usuń', tone: 'no' }, { name: 'jar:, ftp:', desc: 'zna je URL.openStream', tag: 'usuń', tone: 'no' }, { name: 'gopher:', desc: 'dowolny tekst, także do Redisa', tag: 'usuń', tone: 'no' }],
      note: 'Zapora sieciowa nie zobaczy file:.' }] },
    { plik: 'zapisy', pytania: [7, 8, 9, 19, 20, 21, 66, 93], svg: ['warstwy', {
      title: 'Jeden adres, cztery zapisy',
      alt: '169.254.169.254',
      rows: [{ name: '169.254.169.254', desc: 'lista zakazów zna', tag: 'blokuje', tone: 'ok' }, { name: '2852039166', desc: 'lista nie zna', tag: 'przepuszcza', tone: 'no' }, { name: '::ffff:a9fe:a9fe', desc: 'lista nie zna', tag: 'przepuszcza', tone: 'no' }, { name: 'po zamianie na adres', desc: 'wszystkie wyglądają tak samo', tag: 'blokuje', tone: 'ok' }],
      note: 'Sprawdzaj adres, a nie tekst.' }] },
    { plik: 'nazwa', pytania: [10, 11, 12, 82], svg: ['przeplyw', {
      title: 'Dokąd naprawdę prowadzi nazwa?',
      alt: 'DNS.',
      steps: [{ code: 'nazwa', lines: ['intranet.', 'partner.test'], tone: 'net' }, { code: 'DNS', lines: ['kilka', 'adresów'], tone: 'net' }, { code: '198.51…', lines: ['publiczny', 'dobrze'], tone: 'ok' }, { code: '10.0.7.20', lines: ['środek', 'naszej sieci'], tone: 'no' }],
      note: 'Sprawdź wszystkie, bo nie wiesz, którego użyje klient.' }] },
    { plik: 'przekier', pytania: [13, 14, 15, 74, 83, 99], svg: ['przeplyw', {
      title: 'Drugie drzwi',
      alt: '302 Location.',
      steps: [{ code: 'partner', lines: ['sprawdzony', 'dobrze'], tone: 'ok' }, { code: '302', lines: ['„idź', 'tam”'], tone: 'host' }, { code: 'automat', lines: ['idzie', 'do metadanych'], tone: 'no' }, { code: 'ręcznie', lines: ['sprawdź', 'znowu'], tone: 'ok' }],
      note: 'Najwyżej trzy kroki, każdy sprawdzony.' }] },
    { plik: 'localhost', pytania: [16, 17, 18], svg: ['warstwy', {
      title: '„Tylko z tej maszyny”',
      alt: '127.0.0.1:8081',
      rows: [{ name: 'obcy z internetu', desc: 'nie jest na tej maszynie', tag: 'odmowa', tone: 'ok' }, { name: 'aplikacja', desc: 'jest na tej maszynie', tag: 'wpuszczona', tone: 'no' }, { name: 'hasło', desc: 'pyta także ją', tag: 'odmowa', tone: 'ok' }],
      note: 'Obcy pyta ustami aplikacji.' }] },
    { plik: 'dwie', pytania: [22, 23, 24, 67, 95, 96], svg: ['warstwy', {
      title: 'Kto pilnuje domu, a kto ulicy?',
      alt: 'Kod i zapora.',
      rows: [{ name: 'metadane, panel', desc: 'kod i zapora', tag: 'oboje', tone: 'ok' }, { name: 'localhost', desc: 'tylko kod', tag: 'zapora nie widzi', tone: 'host' }, { name: 'file:', desc: 'tylko kod', tag: 'zapora nie widzi', tone: 'host' }, { name: 'nowa biblioteka', desc: 'tylko zapora', tag: 'kod nie wie', tone: 'host' }],
      note: 'Dlatego potrzebne są obie warstwy.' }] },
    { plik: 'rebinding', pytania: [25, 26, 27, 68, 87, 88], svg: ['przeplyw', {
      title: 'Dwa pytania, dwie odpowiedzi',
      alt: 'DNS rebinding.',
      steps: [{ code: 'sprawdzenie', lines: ['DNS: 198.51…', 'dobrze'], tone: 'ok' }, { code: 'chwila', lines: ['TTL 0', 'zapomnij'], tone: 'host' }, { code: 'połączenie', lines: ['DNS:', '127.0.0.1'], tone: 'no' }, { code: 'przypięcie', lines: ['jedno pytanie,', 'ten sam adres'], tone: 'ok' }],
      note: 'Proxy łączy się samo, więc też pyta raz.' }] },
    { plik: 'slepy', pytania: [28, 29, 30, 89, 90], svg: ['warstwy', {
      title: 'Co mówi czas odpowiedzi?',
      alt: 'Webhook bez treści.',
      rows: [{ name: 'szybka odmowa', desc: 'port zamknięty', tag: 'jest maszyna', tone: 'host' }, { name: 'szybki sukces', desc: 'port otwarty', tag: 'jest usługa', tone: 'no' }, { name: 'cisza', desc: 'zapora albo nikogo', tag: 'nie wiadomo', tone: 'net' }],
      note: 'Klientowi pokaż tylko „nie udało się”.' }] },
    { plik: 'pdf', pytania: [31, 32, 33, 98], svg: ['przeplyw', {
      title: 'Obrazek, który chodzi po sieci',
      alt: 'Renderer PDF.',
      steps: [{ code: 'klient', lines: ['wysyła', 'HTML'], tone: 'net' }, { code: '<img src=…>', lines: ['adres', 'wewnętrzny'], tone: 'no' }, { code: 'renderer', lines: ['pobiera go', 'sam'], tone: 'no' }, { code: 'bez sieci', lines: ['nie ma', 'dokąd pójść'], tone: 'ok' }],
      note: 'Są jeszcze iframe i CSS, więc wycięcie img nie wystarczy.' }] },
    { plik: 'kropka', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Zabrakło jednej kropki',
      alt: 'endsWith("partner.test")',
      rows: [{ name: 'img.partner.test', desc: 'poddomena partnera', tag: 'przejdzie', tone: 'ok' }, { name: 'evilpartner.test', desc: 'obca domena', tag: 'też przejdzie', tone: 'no' }, { name: 'z kropką z przodu', desc: '.partner.test', tag: 'tylko partner', tone: 'ok' }],
      note: 'contains byłoby jeszcze gorsze.' }] },
    { plik: 'malpa', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'http://partner.test@169.254.169.254/',
      alt: 'Co czyta człowiek, a co komputer.',
      rows: [{ name: 'partner.test', desc: 'przed @', tag: 'login', tone: 'host' }, { name: '169.254.169.254', desc: 'po @', tag: 'adres', tone: 'no' }],
      note: 'Kontrola i klient mają używać tego samego URI.' }] },
    { plik: 'surowa', pytania: [40, 41, 42, 49, 50, 51], svg: ['warstwy', {
      title: 'Miał być obrazek',
      alt: 'Co wraca do klienta.',
      rows: [{ name: 'cała odpowiedź', desc: 'obcy czyta panel', tag: 'wyciek', tone: 'no' }, { name: 'tylko image/*', desc: 'panel to HTML, więc błąd', tag: 'nic', tone: 'ok' }, { name: 'limit 2 MB i 3 s', desc: '5 GB się nie zmieści', tag: 'przerwane', tone: 'ok' }],
      note: 'Licz bajty przy czytaniu, bo nagłówek może kłamać.' }] },
    { plik: 'wyjscie', pytania: [43, 44, 45, 85, 86, 79], svg: ['warstwy', {
      title: 'Dokąd wolno iść?',
      alt: 'Pod w Kubernetes.',
      rows: [{ name: 'bez polityki', desc: 'wszędzie', tag: 'na start', tone: 'no' }, { name: 'baza, DNS, proxy', desc: 'to, co potrzebne', tag: 'wolno', tone: 'ok' }, { name: 'cała reszta', desc: 'także metadane', tag: 'nie wolno', tone: 'ok' }],
      note: 'Do internetu tylko przez proxy.' }] },
    { plik: 'slad', pytania: [52, 53, 54, 55, 56, 57, 91, 80], svg: ['warstwy', {
      title: 'Kto otworzył panel?',
      alt: 'Dwa logi obok siebie.',
      rows: [{ name: 'panel', desc: 'Java z 10.0.7.10, 12:03:07', tag: 'nie człowiek', tone: 'no' }, { name: 'aplikacja', desc: 'klient 88 podał adres, 12:03:07', tag: 'to on', tone: 'host' }],
      note: 'Zapisuj, dokąd aplikacja idzie, a nie tylko kto przyszedł.' }] },
    { plik: 'zbedna', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy ta funkcja jest potrzebna?',
      alt: 'Pobierz z URL.',
      rows: [{ name: 'pobierz z adresu', desc: 'serwer chodzi po sieci', tag: 'ryzyko', tone: 'no' }, { name: 'wyślij plik', desc: 'serwer czeka na miejscu', tag: 'bez ryzyka', tone: 'ok' }],
      note: 'Kodu, którego nie ma, nie trzeba pilnować.' }] },
    { plik: 'wynik', pytania: [61, 62, 63, 64, 81, 100], svg: ['warstwy', {
      title: 'Ile z ośmiu złych przeszło?',
      alt: 'Wyniki labu.',
      rows: [{ name: 'bez kontroli', desc: 'także /etc/passwd', tag: '8', tone: 'no' }, { name: 'lista zakazów', desc: '5 innych zapisów', tag: '5', tone: 'no' }, { name: 'sprawdzenie adresu', desc: 'a dobry obrazek działa', tag: '0', tone: 'ok' }],
      note: 'Test bez dobrego obrazka zdałby też zepsuty kod.' }] },
    { plik: 'hop', pytania: [69, 92], svg: ['warstwy', {
      title: 'Token, który umiera po kroku',
      alt: 'IMDSv2.',
      rows: [{ name: 'maszyna', desc: 'jeden krok', tag: 'dostanie', tone: 'ok' }, { name: 'kontener', desc: 'dwa kroki', tag: 'nie dostanie', tone: 'ok' }, { name: 'zwykły GET', desc: 'bez tokenu', tag: 'odmowa', tone: 'ok' }],
      note: 'MetadataNoToken pokazuje, kto pyta po staremu.' }] },
    { plik: 'metody', pytania: [71, 72, 73, 94], svg: ['warstwy', {
      title: 'Co Java rozpozna sama?',
      alt: 'InetAddress.',
      rows: [{ name: '10.0.0.0/8', desc: 'isSiteLocalAddress', tag: 'tak', tone: 'ok' }, { name: '169.254.0.0/16', desc: 'isLinkLocalAddress', tag: 'tak', tone: 'ok' }, { name: '127.0.0.0/8', desc: 'isLoopbackAddress', tag: 'tak', tone: 'ok' }, { name: '100.64.0.0/10', desc: 'nie ma metody', tag: 'dopisz sam', tone: 'no' }],
      note: 'CGNAT powstał później niż te metody.' }] },
    { plik: 'lista', pytania: [76, 77, 78], svg: ['warstwy', {
      title: 'Gdzie jest SSRF?',
      alt: 'Trzy listy.',
      rows: [{ name: 'Top 10:2021', desc: 'osobna kategoria', tag: 'A10', tone: 'host' }, { name: 'Top 10:2025', desc: 'kontrola dostępu', tag: 'A01', tone: 'ok' }, { name: 'API Top 10', desc: 'osobna kategoria', tag: 'API7', tone: 'net' }],
      note: 'Numer CWE jest wszędzie ten sam: 918.' }] },
  ],
  '08': [
    { plik: 'paczka', pytania: [1, 2, 3, 61, 62, 90], svg: ['przeplyw', {
      title: 'Kiedy rusza cudzy kod?',
      alt: 'readObject.',
      steps: [{ code: 'strumień', lines: ['nazwa', 'klasy'], tone: 'no' }, { code: 'Java', lines: ['tworzy', 'obiekt'], tone: 'host' }, { code: 'readObject', lines: ['kod już', 'działa'], tone: 'no' }, { code: '(Order)', lines: ['rzutowanie', 'za późno'], tone: 'host' }],
      note: 'Filtr sprawdza nazwę przed drugim krokiem.' }] },
    { plik: 'bomba', pytania: [4, 5, 6, 63, 64, 65, 67, 81, 83, 84], svg: ['warstwy', {
      title: 'Dwa razy dłużej na każdy poziom',
      alt: 'Bomba z HashSet.',
      rows: [{ name: 'poziom 16', desc: '954 bajty', tag: '18 ms', tone: 'ok' }, { name: 'poziom 20', desc: '1182 bajty', tag: '105 ms', tone: 'host' }, { name: 'poziom 23', desc: '1353 bajty', tag: '799 ms', tone: 'host' }, { name: 'poziom 26', desc: '1524 bajty', tag: '5348 ms', tone: 'no' }],
      note: 'Pomaga maxdepth, bo sama paczka jest maleńka.' }] },
    { plik: 'jackson', pytania: [7, 8, 9, 70, 71], svg: ['warstwy', {
      title: 'Kto wybiera klasę?',
      alt: 'JSON z typem.',
      rows: [{ name: 'DefaultTyping', desc: 'klient, każdą', tag: 'groźne', tone: 'no' }, { name: 'lista typów', desc: 'klient, z Twojej listy', tag: 'lepiej', tone: 'ok' }, { name: 'Order.class', desc: 'Ty', tag: 'najlepiej', tone: 'ok' }],
      note: 'Przy Order.class nazwa klasy w danych nic nie znaczy.' }] },
    { plik: 'activemq', pytania: [10, 11, 12, 52, 53, 54, 80], svg: ['warstwy', {
      title: 'Komu ufa kolejka?',
      alt: 'ActiveMQ.',
      rows: [{ name: 'stary broker', desc: '61616 otwarty dla sieci', tag: 'aktualizuj', tone: 'no' }, { name: 'trustAll(true)', desc: 'każda klasa', tag: 'zła zgoda', tone: 'no' }, { name: 'trustedPackages', desc: 'pl.sklep.events', tag: 'tylko swoje', tone: 'ok' }],
      note: 'Broker i klient to dwa osobne miejsca do naprawy.' }] },
    { plik: 'redis', pytania: [13, 14, 15, 85, 86], svg: ['przeplyw', {
      title: '„To nasz Redis”',
      alt: 'Cache z typem w danych.',
      steps: [{ code: 'obcy', lines: ['pisze', 'do Redisa'], tone: 'no' }, { code: 'Redis', lines: ['trzyma nazwę', 'klasy'], tone: 'host' }, { code: 'aplikacja', lines: ['czyta', 'i tworzy'], tone: 'no' }, { code: 'jeden typ', lines: ['klasa z kodu,', 'nie z danych'], tone: 'ok' }],
      note: 'Potrzebne są oba: format i zamknięty Redis.' }] },
    { plik: 'nazwa', pytania: [16, 17, 18, 72, 74], svg: ['warstwy', {
      title: 'Droga ukryta w nazwie',
      alt: '../../config/application.properties',
      rows: [{ name: 'nazwa klienta', desc: 'dwa razy w górę', tag: 'konfiguracja', tone: 'no' }, { name: 'a7f3-….png', desc: 'nie ma w niej drogi', tag: 'data/uploads', tone: 'ok' }],
      note: 'Oryginalną nazwę zapisz w bazie jako tekst.' }] },
    { plik: 'polka', pytania: [19, 20, 21, 82, 97], svg: ['warstwy', {
      title: 'Na której półce leży shell.jsp?',
      alt: 'Katalog uploadu.',
      rows: [{ name: 'static/uploads', desc: 'serwer wykona', tag: 'program', tone: 'no' }, { name: 'data/uploads', desc: 'serwer nic stąd nie podaje', tag: 'tekst', tone: 'ok' }, { name: 'lista końcówek', desc: 'png, jpg, pdf', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Zakaz .jsp pominie .jspx, więc lista ma być dozwolonych.' }] },
    { plik: 'srodek', pytania: [22, 23, 24, 73], svg: ['warstwy', {
      title: 'Co jest w środku foto.png?',
      alt: 'Pierwsze bajty.',
      rows: [{ name: 'nazwa', desc: 'foto.png', tag: 'klient tak mówi', tone: 'host' }, { name: 'Content-Type', desc: 'image/png', tag: 'klient tak mówi', tone: 'host' }, { name: 'pierwsze bajty', desc: '<html>', tag: 'to strona', tone: 'no' }],
      note: 'Prawdziwy PNG zaczyna się od 89 50 4E 47.' }] },
    { plik: 'zipbomba', pytania: [25, 26, 27, 75, 76, 78, 87], svg: ['warstwy', {
      title: 'Małe pudełko, 200 MB w środku',
      alt: 'Bomba ZIP.',
      rows: [{ name: 'przy wysyłaniu', desc: '194 kB', tag: 'przejdzie', tone: 'host' }, { name: 'rozmiar z archiwum', desc: 'wpisał go autor', tag: 'nie ufaj', tone: 'no' }, { name: 'licznik w trakcie', desc: 'stop przy 20 MB', tag: 'przerwie', tone: 'ok' }],
      note: 'Policz też pliki, bo milion pustych też szkodzi.' }] },
    { plik: 'zipslip', pytania: [28, 29, 30, 98], svg: ['przeplyw', {
      title: 'Wpis, który wychodzi z katalogu',
      alt: 'Zip slip.',
      steps: [{ code: 'wpis', lines: ['../../app/', 'index.html'], tone: 'no' }, { code: 'resolve', lines: ['imp/../../app', 'zaczyna się od imp'], tone: 'host' }, { code: 'normalize', lines: ['app/', 'index.html'], tone: 'net' }, { code: 'startsWith', lines: ['to nie imp,', 'odmowa'], tone: 'ok' }],
      note: 'Bez normalize() kropki oszukają sprawdzenie.' }] },
    { plik: 'filtr', pytania: [31, 32, 33, 66, 68, 69, 89], svg: ['warstwy', {
      title: '„Nie wolno tych” czy „wolno te”?',
      alt: 'Filtr klas.',
      rows: [{ name: '!zła1;!zła2', desc: 'nowa klasa przejdzie', tag: 'dziurawy', tone: 'no' }, { name: 'Order;String;!*', desc: 'nowa klasa odpadnie', tag: 'szczelny', tone: 'ok' }, { name: 'jdk.serialFilter', desc: 'także cudze biblioteki', tag: 'cała Java', tone: 'ok' }],
      note: '!* na końcu znaczy: reszta nie.' }] },
    { plik: 'yaml', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dwa wykrzykniki w YAML',
      alt: '!!javax.script…',
      rows: [{ name: 'new Yaml(), < 2.0', desc: 'utworzy tę klasę', tag: 'groźne', tone: 'no' }, { name: 'SafeConstructor', desc: 'mapy, listy, napisy', tag: 'bezpieczne', tone: 'ok' }, { name: 'SnakeYAML 2.x', desc: 'odmówi', tag: 'bezpieczne', tone: 'ok' }],
      note: 'To miał być plik z ustawieniami.' }] },
    { plik: 'limit', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kiedy zatrzymać 2 GB?',
      alt: 'spring.servlet.multipart',
      rows: [{ name: 'nic nie ustawiono', desc: '1 MB na plik, 10 MB razem', tag: 'chroni', tone: 'ok' }, { name: '-1', desc: 'ile chcesz', tag: 'nie chroni', tone: 'no' }, { name: 'kontroler', desc: 'plik już przyszedł', tag: 'za późno', tone: 'host' }],
      note: 'Ustaw oba, bo dziesięć małych plików to też dużo.' }] },
    { plik: 'koncowka', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'avatar.png.jsp',
      alt: 'Która końcówka się liczy?',
      rows: [{ name: 'zawiera .png?', desc: 'tak', tag: 'wpuszczony', tone: 'no' }, { name: 'po ostatniej kropce?', desc: '.jsp', tag: 'odrzucony', tone: 'ok' }],
      note: 'Potem i tak nadaj własną nazwę.' }] },
    { plik: 'exif', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co widać, a co jest w zdjęciu?',
      alt: 'EXIF.',
      rows: [{ name: 'na ekranie', desc: 'kot na kanapie', tag: 'widać', tone: 'ok' }, { name: 'w pliku', desc: 'GPS mieszkania', tag: 'nie widać', tone: 'no' }, { name: 'narysowane od nowa', desc: 'tylko kot', tag: 'czyste', tone: 'ok' }],
      note: 'Przy okazji znika też doklejony kod.' }] },
    { plik: 'ciastko', pytania: [46, 47, 48, 95], svg: ['warstwy', {
      title: 'Paczka, która była u klienta',
      alt: 'rO0AB…',
      rows: [{ name: 'obiekt Javy', desc: 'klient odsyła własny', tag: 'groźne', tone: 'no' }, { name: 'JSON z podpisem', desc: 'zmiana psuje podpis', tag: 'bezpieczne', tone: 'ok' }, { name: 'stan na serwerze', desc: 'klient ma tylko numer', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Base64 to inny zapis, a nie zamek.' }] },
    { plik: 'jmx', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto może zacząć rozmowę?',
      alt: 'JMX na porcie 9010.',
      rows: [{ name: 'cała sieć', desc: 'składa obiekty od każdego', tag: 'groźne', tone: 'no' }, { name: 'ta maszyna', desc: 'tylko administrator', tag: 'dobrze', tone: 'ok' }, { name: 'hasło i TLS', desc: 'gdy musi być zdalnie', tag: 'dobrze', tone: 'ok' }],
      note: 'Inny numer portu znajdzie pierwszy skan.' }] },
    { plik: 'bok', pytania: [55, 56, 57, 88, 100], svg: ['przeplyw', {
      title: 'Rozpakuj na boku',
      alt: 'Katalog tymczasowy.',
      steps: [{ code: 'tmp', lines: ['rozpakuj', 'i licz'], tone: 'net' }, { code: 'błąd', lines: ['skasuj', 'całe tmp'], tone: 'host' }, { code: 'sukces', lines: ['przenieś', 'jednym ruchem'], tone: 'ok' }, { code: 'cel', lines: ['cały', 'albo nietknięty'], tone: 'ok' }],
      note: 'W webroot goście zobaczyliby pół strony.' }] },
    { plik: 'pdf', pytania: [58, 59, 60, 91, 92], svg: ['warstwy', {
      title: 'Kto otworzy ten plik?',
      alt: 'Trzy osoby, trzy ryzyka.',
      rows: [{ name: 'serwer', desc: 'przechowuje bajty', tag: 'spokojnie', tone: 'ok' }, { name: 'pracownik', desc: 'otwiera na swoim komputerze', tag: 'skan, sandbox', tone: 'no' }, { name: 'inny klient', desc: 'SVG działa jak strona', tag: 'osobna domena', tone: 'no' }],
      note: 'Osobna domena nie widzi ciasteczek sklepu.' }] },
    { plik: 'name', pytania: [93, 94, 99], svg: ['warstwy', {
      title: '„blik” czy pl.sklep.Blik?',
      alt: 'Typ w JSON-ie.',
      rows: [{ name: 'Id.NAME', desc: 'karta, blik, przelew', tag: 'Twoja lista', tone: 'ok' }, { name: 'Id.CLASS', desc: 'dowolna klasa', tag: 'wybór klienta', tone: 'no' }, { name: '„czek”', desc: 'nie ma na liście', tag: '400', tone: 'host' }],
      note: 'Nieznana metoda to pomyłka klienta, a nie awaria.' }] },
    { plik: 'jfr', pytania: [96, 77, 79], svg: ['warstwy', {
      title: 'Skąd się o tym dowiesz?',
      alt: 'Ślady deserializacji.',
      rows: [{ name: 'jdk.Deserialization', desc: 'klasy i decyzja filtra', tag: 'trzeba włączyć', tone: 'net' }, { name: 'log filtra', desc: 'odrzucone klasy', tag: 'poziom DEBUG', tone: 'net' }],
      note: 'CWE-502 leży w A08.' }] },
  ],
  '09': [
    { plik: 'wklej', pytania: [1, 2, 3, 61, 73], svg: ['przeplyw', {
      title: '„Wklej tu treść tego pliku”',
      alt: 'XXE.',
      steps: [{ code: 'dokument', lines: ['&e; to', 'plik z hasłem'], tone: 'no' }, { code: 'parser', lines: ['czyta', 'plik z dysku'], tone: 'no' }, { code: 'pole uwagi', lines: ['hasło', 'zamiast tekstu'], tone: 'host' }, { code: 'bez DOCTYPE', lines: ['odmowa', 'na wstępie'], tone: 'ok' }],
      note: 'Domyślnie zrobiły to cztery parsery z czterech.' }] },
    { plik: 'dzwoni', pytania: [4, 5, 6, 62, 81, 92, 100], svg: ['przeplyw', {
      title: 'Parser, który dzwoni',
      alt: 'XXE jako SSRF.',
      steps: [{ code: 'dokument', lines: ['&e; to', 'http://…'], tone: 'no' }, { code: 'parser', lines: ['łączy się', 'z serwera'], tone: 'no' }, { code: 'nasłuch', lines: ['licznik:', '1'], tone: 'host' }, { code: 'po poprawce', lines: ['licznik:', '0'], tone: 'ok' }],
      note: 'Sam wyjątek nie dowodzi, że nie zadzwonił.' }] },
    { plik: 'miliard', pytania: [7, 8, 9, 63, 64, 74, 83], svg: ['warstwy', {
      title: 'Dziesięć razy dziesięć razy dziesięć…',
      alt: 'Billion laughs.',
      rows: [{ name: 'po 1 poziomie', desc: '10', tag: 'drobiazg', tone: 'ok' }, { name: 'po 3 poziomach', desc: '1 000', tag: 'jeszcze nic', tone: 'ok' }, { name: 'po 9 poziomach', desc: '1 000 000 000', tag: 'koniec pamięci', tone: 'no' }, { name: 'limit JDK 24+', desc: 'stop po 2500 podstawieniach', tag: 'przerwane', tone: 'ok' }],
      note: 'Sam plik jest cały czas malutki.' }] },
    { plik: 'fabryki', pytania: [10, 11, 12, 65, 66, 67], svg: ['warstwy', {
      title: 'Cztery fabryki, cztery ustawienia',
      alt: 'XML w JDK.',
      rows: [{ name: 'DOM', desc: 'disallow-doctype-decl', tag: 'osobno', tone: 'ok' }, { name: 'SAX', desc: 'disallow-doctype-decl', tag: 'osobno', tone: 'ok' }, { name: 'StAX', desc: 'SUPPORT_DTD=false', tag: 'osobno', tone: 'ok' }, { name: 'Transformer', desc: 'ACCESS_EXTERNAL_DTD pusty', tag: 'osobno', tone: 'ok' }],
      note: 'Utwardzony DOM nie pomaga pozostałym trzem.' }] },
    { plik: 'wciecia', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Miały być tylko ładne wcięcia',
      alt: 'Transformer.',
      rows: [{ name: 'najpierw czyta', desc: 'razem z DOCTYPE', tag: 'groźne', tone: 'no' }, { name: 'potem układa', desc: 'wcięcia w logu', tag: 'niewinne', tone: 'ok' }, { name: 'pusty napis', desc: 'nie wolno sięgać nigdzie', tag: 'zamknięte', tone: 'ok' }],
      note: 'Domyślnie jest tam „all”, czyli zewsząd.' }] },
    { plik: 'jezyk', pytania: [16, 17, 18, 85, 86], svg: ['warstwy', {
      title: 'Kto wybiera język rozmowy?',
      alt: 'Content-Type.',
      rows: [{ name: 'biblioteka XML jest', desc: 'klient wysyła XML', tag: '200', tone: 'no' }, { name: 'consumes = JSON', desc: 'klient wysyła XML', tag: '415', tone: 'ok' }, { name: 'biblioteki nie ma', desc: 'klient wysyła XML', tag: '415', tone: 'ok' }],
      note: '415 znaczy: tego formatu nie przyjmuję.' }] },
    { plik: 'saml', pytania: [19, 20, 21, 97], svg: ['przeplyw', {
      title: 'Ktoś przeczytał drugi raz',
      alt: 'Asercja SAML.',
      steps: [{ code: 'asercja', lines: ['przychodzi', 'z zewnątrz'], tone: 'net' }, { code: 'biblioteka', lines: ['czyta', 'bezpiecznie'], tone: 'ok' }, { code: 'własny kod', lines: ['czyta ją', 'po swojemu'], tone: 'no' }, { code: 'naprawa', lines: ['weź dane', 'z biblioteki'], tone: 'ok' }],
      note: 'Parser rusza, zanim ktoś sprawdzi podpis.' }] },
    { plik: 'srodku', pytania: [22, 23, 24, 25, 26, 27, 78, 98], svg: ['warstwy', {
      title: 'W czym siedzi XML?',
      alt: 'Pliki od klienta.',
      rows: [{ name: 'DOCX, XLSX', desc: 'ZIP pełen plików XML', tag: 'tak', tone: 'no' }, { name: 'SVG', desc: 'sam jest XML-em i ma adresy', tag: 'tak', tone: 'no' }, { name: 'PDF, PNG', desc: 'inna budowa', tag: 'nie', tone: 'ok' }],
      note: 'Otwieraj je w pudełku bez sieci.' }] },
    { plik: 'yaml', pytania: [28, 29, 30, 69, 79, 89], svg: ['warstwy', {
      title: '!!pl.sklep.Marker',
      alt: 'Tag w YAML.',
      rows: [{ name: 'jak 1.x', desc: 'utworzył obiekt', tag: 'groźne', tone: 'no' }, { name: 'SnakeYAML 2.7', desc: 'odmówił', tag: 'dobrze', tone: 'ok' }, { name: 'SafeConstructor', desc: 'odmówił', tag: 'dobrze', tone: 'ok' }],
      note: 'Klient ma podawać dane, a nie klasy.' }] },
    { plik: 'aliasy', pytania: [31, 32, 33, 70, 95, 96], svg: ['warstwy', {
      title: 'Kiedy wybucha ta bomba?',
      alt: 'Aliasy YAML.',
      rows: [{ name: 'w pamięci', desc: 'kilka list, wspólne odwołania', tag: '2 ms', tone: 'ok' }, { name: 'przy wypisywaniu', desc: '387 mln elementów', tag: 'wybuch', tone: 'no' }, { name: 'limit 50', desc: 'odmowa już przy wczytaniu', tag: 'spokój', tone: 'ok' }],
      note: 'Szybkie wczytanie niczego nie dowodzi.' }] },
    { plik: 'nawiasy', pytania: [34, 35, 36, 71, 72], svg: ['warstwy', {
      title: 'Jak głęboko wolno?',
      alt: 'JSON.',
      rows: [{ name: 'zwykłe API', desc: 'kilka poziomów', tag: '5', tone: 'ok' }, { name: 'limit w labie', desc: 'zapas dla API', tag: '64', tone: 'ok' }, { name: 'Jackson 2.23', desc: 'domyślnie', tag: '1000', tone: 'host' }, { name: 'atak', desc: 'same nawiasy', tag: '5000', tone: 'no' }],
      note: 'Napis ma swój limit: 20 mln znaków.' }] },
    { plik: 'bramka', pytania: [37, 38, 39, 90], svg: ['warstwy', {
      title: 'Duży plik nie przeszedł',
      alt: 'Co zrobić z limitem?',
      rows: [{ name: 'bez limitu', desc: 'granicą jest awaria', tag: 'źle', tone: 'no' }, { name: 'wyższy limit', desc: 'wiadomo, gdzie jest koniec', tag: 'dobrze', tone: 'ok' }, { name: 'po kawałku', desc: 'plik nie leży cały w pamięci', tag: 'najlepiej', tone: 'ok' }],
      note: 'Wielkość żądania zatrzymaj jeszcze przed parserem.' }] },
    { plik: 'cudze', pytania: [40, 41, 42, 52, 53, 54], svg: ['warstwy', {
      title: 'Kto wybrał ten parser?',
      alt: 'Biblioteki z własną fabryką.',
      rows: [{ name: 'dom4j', desc: 'sam, po swojemu', tag: 'w SAXReader', tone: 'host' }, { name: 'JAXB, strumień', desc: 'sam, domyślny', tag: 'nieznany', tone: 'no' }, { name: 'JAXB, czytnik', desc: 'Ty, utwardzony', tag: 'znany', tone: 'ok' }],
      note: 'Twoje ustawienia DOM do nich nie docierają.' }] },
    { plik: 'fsp', pytania: [43, 44, 45, 68], svg: ['warstwy', {
      title: '„Bezpieczne przetwarzanie” ma dwa stany',
      alt: 'FEATURE_SECURE_PROCESSING w JDK.',
      rows: [{ name: 'włączone domyślnie', desc: 'tylko limity', tag: 'czyta plik', tone: 'no' }, { name: 'ustawione przez Ciebie', desc: 'limity i brak adresów', tag: 'odmowa', tone: 'ok' }, { name: 'zakaz DOCTYPE', desc: 'w każdym parserze', tag: 'najpewniej', tone: 'ok' }],
      note: 'getFeature w obu stanach zwraca true.' }] },
    { plik: 'klamka', pytania: [46, 47, 48, 91], svg: ['warstwy', {
      title: 'Ktoś szarpie za klamkę',
      alt: 'DOCTYPE is disallowed.',
      rows: [{ name: 'jeden wyjątek', desc: 'może partner ze starym programem', tag: 'sprawdź kto', tone: 'host' }, { name: 'seria z jednego IP', desc: 'ktoś próbuje dalej', tag: 'alarm', tone: 'no' }],
      note: 'Drzwi trzymają, ale warto wiedzieć, kto za nimi stoi.' }] },
    { plik: 'oob', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Dane wyjeżdżają w adresie',
      alt: 'Out-of-band XXE.',
      steps: [{ code: 'dokument', lines: ['każe pobrać', 'obce DTD'], tone: 'no' }, { code: 'parser', lines: ['czyta', 'plik'], tone: 'no' }, { code: 'adres', lines: ['obcy.test/?d=', 'treść pliku'], tone: 'no' }, { code: 'odpowiedź', lines: ['nic', 'nie widać'], tone: 'host' }],
      note: 'Szukaj śladu w DNS i ruchu wychodzącym.' }] },
    { plik: 'siatka', pytania: [55, 56, 57, 76, 77, 84, 88], svg: ['warstwy', {
      title: 'Trzy warstwy pod parserem',
      alt: 'Skąd bierze się ochrona?',
      rows: [{ name: 'Twój kod', desc: 'SecureXml', tag: 'ustawiasz sam', tone: 'ok' }, { name: 'cudza biblioteka', desc: 'tu nic nie zmienisz', tag: 'brak wpływu', tone: 'host' }, { name: 'cała Java', desc: 'kopia szablonu jaxp-strict', tag: 'łapie resztę', tone: 'ok' }],
      note: 'Skopiuj szablon i wskaż go w java.xml.config.file.' }] },
    { plik: 'testy', pytania: [58, 59, 60, 80, 82], svg: ['warstwy', {
      title: 'Który test zauważy brak ochrony?',
      alt: 'Cztery przypadki.',
      rows: [{ name: 'dobre zamówienie', desc: 'przechodzi zawsze', tag: 'nie zauważy', tone: 'host' }, { name: 'plik, HTTP, bomba', desc: 'mają zostać odrzucone', tag: 'zauważy', tone: 'ok' }],
      note: 'Dobry też jest potrzebny: odrzucać wszystko umie każdy.' }] },
    { plik: 'regula', pytania: [87, 99], svg: ['przeplyw', {
      title: 'Nowy parser bez zgody',
      alt: 'ArchUnit w CI.',
      steps: [{ code: 'ktoś pisze', lines: ['newInstance()', 'w serwisie'], tone: 'no' }, { code: 'CI', lines: ['reguła:', 'tylko SecureXml'], tone: 'net' }, { code: 'błąd', lines: ['zmiana', 'nie wejdzie'], tone: 'host' }, { code: 'poprawka', lines: ['SecureXml', '.xmlReader()'], tone: 'ok' }],
      note: 'Szkolenie ktoś zapomni, a CI nie.' }] },
    { plik: 'partner', pytania: [93, 94], svg: ['warstwy', {
      title: 'Partner naprawdę potrzebuje DTD',
      alt: 'Które encje zostawić?',
      rows: [{ name: 'wewnętrzne', desc: 'skróty tekstu w dokumencie', tag: 'zostaw', tone: 'ok' }, { name: 'zewnętrzne', desc: 'pliki i adresy', tag: 'wyłącz', tone: 'no' }, { name: 'DTD z sieci', desc: 'weź własną kopię', tag: 'XML Catalog', tone: 'ok' }],
      note: 'Limity obowiązują także tutaj.' }] },
  ],
  '10': [
    { plik: 'env', pytania: [1, 2, 3, 71], svg: ['warstwy', {
      title: 'Co pokazuje /actuator/env?',
      alt: 'Wartości zakryte i odkryte.',
      rows: [{ name: 'show-values=ALWAYS', desc: 'platnosci.klucz = sk_live_…', tag: 'każdy czyta', tone: 'no' }, { name: 'show-values=NEVER', desc: 'platnosci.klucz = ******', tag: 'zakryte', tone: 'ok' }, { name: 'nie wystawiony', desc: 'nie ma strony', tag: 'najlepiej', tone: 'ok' }],
      note: 'Klucz, który był widoczny, trzeba wymienić.' }] },
    { plik: 'zrzut', pytania: [4, 5, 6, 63, 64, 69, 83, 84], svg: ['warstwy', {
      title: 'Co aplikacja miała w głowie?',
      alt: 'Heapdump, 61 MB.',
      rows: [{ name: 'klucz płatności', desc: 'zwykłym tekstem', tag: 'jest', tone: 'no' }, { name: 'tokeny sesji', desc: 'można się nimi zalogować', tag: 'są', tone: 'no' }, { name: 'dane klientów', desc: 'z ostatnich zapytań', tag: 'są', tone: 'no' }],
      note: 'Zakrycie w /env nie zmienia pamięci.' }] },
    { plik: 'trzymies', pytania: [81, 97, 98], svg: ['przeplyw', {
      title: 'Zrzut był otwarty trzy miesiące',
      alt: 'Reakcja.',
      steps: [{ code: 'zamknij', lines: ['endpoint', 'od razu'], tone: 'ok' }, { code: 'logi', lines: ['kto pobrał', '61 MB'], tone: 'net' }, { code: 'wymień', lines: ['wszystkie', 'hasła i klucze'], tone: 'host' }, { code: 'sesje', lines: ['wyloguj', 'wszystkich'], tone: 'host' }],
      note: 'Zamknięcie drzwi nie cofa tego, co wyniesiono.' }] },
    { plik: 'konsola', pytania: [7, 8, 9, 78, 96], svg: ['przeplyw', {
      title: 'Wygoda, która pojechała dalej',
      alt: 'H2 na produkcji.',
      steps: [{ code: 'biurko', lines: ['konsola', 'pomaga'], tone: 'ok' }, { code: 'ten sam JAR', lines: ['jedzie', 'na serwer'], tone: 'host' }, { code: 'produkcja', lines: ['konsola', 'otwarta'], tone: 'no' }, { code: 'Enforcer', lines: ['H2 w paczce?', 'stop'], tone: 'ok' }],
      note: 'Czego nie ma w paczce, tego nikt nie włączy.' }] },
    { plik: 'blad', pytania: [10, 11, 12, 72, 93, 94], svg: ['warstwy', {
      title: 'Jeden błąd, dwa opisy',
      alt: 'Odpowiedź 500.',
      rows: [{ name: 'dla klienta', desc: '„Błąd”, numer 7f3a', tag: 'krótko', tone: 'ok' }, { name: 'do logu', desc: 'numer 7f3a, wyjątek, baza', tag: 'wszystko', tone: 'net' }, { name: 'oba w odpowiedzi', desc: 'adres bazy dla każdego', tag: 'wyciek', tone: 'no' }],
      note: 'W Boot 4 szukaj spring.web.error, a nie server.error.' }] },
    { plik: 'haslo', pytania: [13, 14, 15, 34, 35, 36], svg: ['warstwy', {
      title: 'Skąd się wzięło to konto?',
      alt: 'Użytkownik domyślny.',
      rows: [{ name: 'admin/admin', desc: 'ktoś wpisał w pliku', tag: 'zgadnie każdy', tone: 'no' }, { name: 'user i losowe hasło', desc: 'Spring sam, wypisał w logu', tag: 'kto ma logi', tone: 'host' }, { name: 'SSO', desc: 'ludzie z firmy', tag: 'dobrze', tone: 'ok' }],
      note: 'Własni użytkownicy wyłączają tego od Springa.' }] },
    { plik: 'cors', pytania: [16, 17, 18, 67, 73, 85, 86], svg: ['przeplyw', {
      title: '„Proszę, czytaj” dla każdego',
      alt: 'CORS z odbiciem Origin.',
      steps: [{ code: 'evil.example', lines: ['pyta', 'w tle'], tone: 'no' }, { code: 'przeglądarka', lines: ['dokłada', 'ciasteczko'], tone: 'net' }, { code: 'serwer', lines: ['„zgoda dla', 'evil.example”'], tone: 'no' }, { code: 'lista', lines: ['nie ma go,', 'brak zgody'], tone: 'ok' }],
      note: 'localhost:3000 należy do profilu dev.' }] },
    { plik: 'naglowki', pytania: [19, 20, 21, 55, 56, 57, 68, 82], svg: ['warstwy', {
      title: 'Przeszkadzała jedna śruba',
      alt: 'headers().disable()',
      rows: [{ name: 'disable()', desc: 'znikają wszystkie', tag: 'całe koło', tone: 'no' }, { name: 'sameOrigin', desc: 'znika zakaz ramki, wszędzie', tag: 'jedna śruba', tone: 'host' }, { name: 'tylko /h2-console', desc: 'reszta strony ma komplet', tag: 'jedna ścieżka', tone: 'ok' }],
      note: 'Spring wysyła je sam, wystarczy nie przeszkadzać.' }] },
    { plik: 'spis', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Spis treści dla włamywacza',
      alt: 'OpenAPI.',
      rows: [{ name: '/api/products', desc: 'i tak znany ze strony', tag: 'nic nowego', tone: 'ok' }, { name: '/admin/stats', desc: 'nikt go nie linkował', tag: 'nowość', tone: 'no' }, { name: '/api/fail', desc: 'nikt go nie linkował', tag: 'nowość', tone: 'no' }],
      note: 'Swagger to tylko ładny widok pliku /v3/api-docs.' }] },
    { plik: 'profil', pytania: [25, 26, 27, 40, 41, 42, 65, 95], svg: ['warstwy', {
      title: 'Co, jeśli ktoś zapomni ustawić profil?',
      alt: 'Dwa układy plików.',
      rows: [{ name: 'wygody domyślnie', desc: 'zapomniany profil', tag: 'otwarte', tone: 'no' }, { name: 'prod domyślnie', desc: 'zapomniany profil', tag: 'bezpieczne', tone: 'ok' }, { name: 'dev w osobnym', desc: 'włączasz sam, na biurku', tag: 'wygodnie', tone: 'ok' }],
      note: 'Domyślne ma być to, co trafi na produkcję.' }] },
    { plik: 'reszta', pytania: [28, 29, 30, 79], svg: ['warstwy', {
      title: 'Ostatnia linijka decyduje',
      alt: 'Nowy adres, o którym zapomniano.',
      rows: [{ name: 'permitAll', desc: 'wchodzi każdy', tag: 'wyciek', tone: 'no' }, { name: 'authenticated', desc: 'wchodzi każdy klient', tag: 'za szeroko', tone: 'host' }, { name: 'denyAll', desc: 'nie wchodzi nikt', tag: 'ktoś zgłosi', tone: 'ok' }],
      note: 'Zapomniany adres jest właśnie „resztą”.' }] },
    { plik: 'ssrf', pytania: [31, 32, 33, 91, 99], svg: ['przeplyw', {
      title: 'Pytanie przychodzi ze środka',
      alt: 'Actuator na localhost:8081.',
      steps: [{ code: 'obcy', lines: ['adres', 'w formularzu'], tone: 'no' }, { code: 'sklep', lines: ['pyta', 'sam siebie'], tone: 'host' }, { code: '8081', lines: ['„swój”,', 'bez hasła'], tone: 'no' }, { code: 'z hasłem', lines: ['401', 'także dla sklepu'], tone: 'ok' }],
      note: 'Osobny port i hasło, a nie jedno z nich.' }] },
    { plik: 'helpdesk', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Plik wyszedł legalnie',
      alt: 'Zrzut w zgłoszeniu.',
      rows: [{ name: 'kto robi?', desc: 'jedna uprawniona osoba', tag: 'lista', tone: 'ok' }, { name: 'gdzie leży?', desc: 'zaszyfrowany, nie w Slacku', tag: 'jedno miejsce', tone: 'ok' }, { name: 'jak długo?', desc: 'do końca sprawy', tag: 'potem skasuj', tone: 'ok' }],
      note: 'Zrzut to kopia bazy, tylko bałaganiarska.' }] },
    { plik: 'piszace', pytania: [43, 44, 45, 46, 47, 48, 70], svg: ['warstwy', {
      title: 'Który endpoint potrafi coś zmienić?',
      alt: 'Actuator.',
      rows: [{ name: 'health, info', desc: 'tylko pokazują', tag: 'na zewnątrz', tone: 'ok' }, { name: 'env, heapdump', desc: 'pokazują za dużo', tag: 'za hasłem', tone: 'host' }, { name: 'loggers, Jolokia', desc: 'także zmieniają', tag: 'za hasłem', tone: 'no' }],
      note: 'Domyślnie przez HTTP widać tylko health.' }] },
    { plik: 'narzedzia', pytania: [52, 53, 54, 77, 89, 90], svg: ['warstwy', {
      title: 'Kto co znajdzie?',
      alt: 'Trzy narzędzia.',
      rows: [{ name: 'ZAP baseline', desc: 'chodzi po linkach', tag: 'nagłówki', tone: 'net' }, { name: 'nuclei', desc: 'puka pod znane adresy', tag: 'Actuator, H2', tone: 'net' }, { name: 'własny test', desc: 'zna Twoją aplikację', tag: 'wszystkie 8', tone: 'ok' }],
      note: 'Cudzego zamówienia nie znajdzie żaden skaner z listą.' }] },
    { plik: 'dryf', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Poprawka, która zniknie',
      alt: 'Dryf konfiguracji.',
      steps: [{ code: 'serwer', lines: ['poprawka', 'ręcznie'], tone: 'host' }, { code: 'repozytorium', lines: ['stare', 'ustawienie'], tone: 'host' }, { code: 'wdrożenie', lines: ['stare', 'wygrywa'], tone: 'no' }, { code: 'jak trzeba', lines: ['najpierw', 'repozytorium'], tone: 'ok' }],
      note: 'Nikt nie będzie wiedział, czemu błąd wrócił.' }] },
    { plik: 'wynik', pytania: [61, 62, 66, 74, 87, 88, 100], svg: ['warstwy', {
      title: '0 z 8 i 8 z 8',
      alt: 'Ten sam kod, inne ustawienia.',
      rows: [{ name: 'po pierwszym wdrożeniu', desc: 'sklep działa', tag: '0 z 8', tone: 'no' }, { name: 'poprawiona', desc: 'sklep działa', tag: '8 z 8', tone: 'ok' }, { name: 'zamknięta na głucho', desc: 'sklep nie działa', tag: '8 z 8', tone: 'host' }],
      note: 'Dlatego kontrola K0 pyta, czy sklep żyje.' }] },
    { plik: 'health', pytania: [92], svg: ['warstwy', {
      title: 'Czy żyjesz?',
      alt: 'Endpoint health.',
      rows: [{ name: 'obcy', desc: '{ status: UP }', tag: 'wystarczy', tone: 'ok' }, { name: 'zalogowany', desc: 'baza, dysk, kolejka', tag: 'szczegóły', tone: 'net' }],
      note: 'Ustawienie: show-details=when-authorized.' }] },
    { plik: 'cwe', pytania: [75, 76, 80], svg: ['warstwy', {
      title: 'Trzy numery do zapamiętania',
      alt: 'Błędy i CORS.',
      rows: [{ name: 'CWE-209', desc: 'komunikat mówi za dużo', tag: 'błąd', tone: 'no' }, { name: 'CWE-942', desc: 'zgoda dla każdej strony', tag: 'CORS', tone: 'no' }, { name: 'RFC 9457', desc: 'jak ma wyglądać odpowiedź', tag: 'ProblemDetail', tone: 'ok' }],
      note: 'Pierwszy błąd leczy się trzecim numerem.' }] },
  ],
  '11': [
    { plik: 'niewiem', pytania: [1, 2, 3, 64, 69, 81, 99], svg: ['przeplyw', {
      title: '„Nie wiem” to nie „tak”',
      alt: 'Usługa uprawnień milczy.',
      steps: [{ code: 'pytanie', lines: ['czy wolno', 'dokument 2?'], tone: 'net' }, { code: 'usługa', lines: ['brak', 'odpowiedzi'], tone: 'host' }, { code: 'ok = true', lines: ['200,', 'cudzy dokument'], tone: 'no' }, { code: 'ok = false', lines: ['503,', 'spróbuj później'], tone: 'ok' }],
      note: '403 to „nie wolno”, a 503 to „nie mogę sprawdzić”.' }] },
    { plik: 'fraud', pytania: [4, 5, 6, 65, 77, 87], svg: ['warstwy', {
      title: 'Co z zamówieniem za 9000 zł?',
      alt: 'Kontrola nie odpowiada.',
      rows: [{ name: 'przyjąć', desc: 'złodziej też przejdzie', tag: 'fail open', tone: 'no' }, { name: 'odrzucić', desc: 'uczciwy też odpadnie', tag: 'za ostro', tone: 'host' }, { name: 'odłożyć', desc: 'sprawdzi człowiek', tag: '202', tone: 'ok' }],
      note: 'Decyzję podejmij wcześniej, a nie w catch.' }] },
    { plik: 'komunikat', pytania: [7, 8, 9, 19, 20, 21, 71, 73, 74, 86], svg: ['warstwy', {
      title: 'Ten sam błąd dla dwóch osób',
      alt: 'ProblemDetail.',
      rows: [{ name: 'klient', desc: '„Nie udało się”, nr 7f3a', tag: 'zdanie i numer', tone: 'ok' }, { name: 'log', desc: 'nr 7f3a, wyjątek, stos, baza', tag: 'wszystko', tone: 'net' }, { name: 'getMessage()', desc: 'adres i hasło do bazy', tag: 'dla każdego', tone: 'no' }],
      note: 'Numer łączy zgłoszenie z jednym wpisem.' }] },
    { plik: 'uchwyty', pytania: [10, 11, 12, 66, 72, 80, 91, 92], svg: ['warstwy', {
      title: 'Kto zamknie plik po wyjątku?',
      alt: '200 błędnych importów.',
      rows: [{ name: 'close() na końcu', desc: 'wyjątek przeskakuje linijkę', tag: '200 otwartych', tone: 'no' }, { name: 'try (…) { }', desc: 'zamyka zawsze', tag: '0 otwartych', tone: 'ok' }],
      note: 'Śledź process.files.open: nie może tylko rosnąć.' }] },
    { plik: 'przelew', pytania: [13, 14, 15, 67], svg: ['przeplyw', {
      title: 'Gdzie jest 300 zł?',
      alt: 'Przelew przerwany w połowie.',
      steps: [{ code: 'przed', lines: ['500 + 500', 'razem 1000'], tone: 'ok' }, { code: 'zabrano', lines: ['200 + 500', 'razem 700'], tone: 'host' }, { code: 'awaria', lines: ['bez transakcji', 'zostaje 700'], tone: 'no' }, { code: 'cofnięcie', lines: ['z transakcją', 'znowu 1000'], tone: 'ok' }],
      note: 'Suma ma się zgadzać także po błędzie.' }] },
    { plik: 'czekanie', pytania: [16, 17, 18, 68, 97, 98], svg: ['warstwy', {
      title: '200 wątków i wolna usługa',
      alt: 'Ile żądań na sekundę?',
      rows: [{ name: 'czeka 4 s', desc: '200 : 4', tag: '50 na sekundę', tone: 'no' }, { name: 'czeka 0,5 s', desc: '200 : 0,5', tag: '400 na sekundę', tone: 'ok' }],
      note: 'Limit ustaw też w kliencie HTTP, bo wątek ma naprawdę odpuścić.' }] },
    { plik: 'planb', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Jaki plan B?',
      alt: 'Fallback.',
      rows: [{ name: 'kurs walut', desc: 'ostatni znany', tag: 'może być', tone: 'ok' }, { name: 'polecane książki', desc: 'pusta lista', tag: 'może być', tone: 'ok' }, { name: 'uprawnienia', desc: '„przepuść”', tag: 'nigdy', tone: 'no' }, { name: 'uprawnienia', desc: '„odmów”', tag: 'tak', tone: 'ok' }],
      note: 'Dla strażnika plan B to zamknięte drzwi.' }] },
    { plik: 'nul', pytania: [25, 26, 27, 78], svg: ['warstwy', {
      title: 'Podstaw null i policz',
      alt: 'Warunek zakazu.',
      rows: [{ name: 'p != null && …', desc: 'przy null: fałsz, nie ma wyjątku', tag: 'wchodzi', tone: 'no' }, { name: 'p == null || …', desc: 'przy null: prawda, jest wyjątek', tag: 'odmowa', tone: 'ok' }],
      note: 'Pytaj o zgodę, a nie o brak zakazu.' }] },
    { plik: 'proxy', pytania: [28, 29, 30, 75], svg: ['warstwy', {
      title: 'Kto otwiera transakcję?',
      alt: 'Pośrednik Springa.',
      rows: [{ name: 'inna klasa', desc: 'wchodzi przez pośrednika', tag: 'jest', tone: 'ok' }, { name: 'ta sama klasa', desc: 'woła this.metoda()', tag: 'nie ma', tone: 'no' }, { name: 'metoda prywatna', desc: 'pośrednik jej nie widzi', tag: 'nie ma', tone: 'no' }],
      note: 'Przenieś metodę do osobnej klasy.' }] },
    { plik: 'retry', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Odpowiedź zginęła, zapłata nie',
      alt: 'Ponowienie.',
      steps: [{ code: 'próba 1', lines: ['bramka', 'pobrała 100 zł'], tone: 'ok' }, { code: 'timeout', lines: ['klient', 'nie wie'], tone: 'host' }, { code: 'bez klucza', lines: ['drugie', '100 zł'], tone: 'no' }, { code: 'z kluczem', lines: ['wynik', 'z próby 1'], tone: 'ok' }],
      note: 'Klucz musi być ten sam przy każdej próbie.' }] },
    { plik: 'cisza', pytania: [34, 35, 36, 49, 50, 51, 95, 96], svg: ['warstwy', {
      title: 'Kto usłyszy ten błąd?',
      alt: 'Trzy sposoby na wyjątek.',
      rows: [{ name: 'pusty catch', desc: 'nie ma śladu', tag: 'nikt', tone: 'no' }, { name: 'sam log', desc: 'tysiąc linijek WARN', tag: 'nikt', tone: 'host' }, { name: 'metryka i alert', desc: 'dyżurny dostaje telefon', tag: 'człowiek', tone: 'ok' }],
      note: 'Log to notatka, a nie alarm.' }] },
    { plik: 'strona', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto odpowiada na zły adres?',
      alt: 'Strona 404.',
      rows: [{ name: 'Tomcat', desc: 'podaje swoją wersję', tag: 'za dużo', tone: 'no' }, { name: 'Twoja strona', desc: '„Nie ma takiej strony”', tag: 'wystarczy', tone: 'ok' }],
      note: 'W Boot 4 ustawienia są pod spring.web.error.' }] },
    { plik: 'import', pytania: [40, 41, 42, 93], svg: ['przeplyw', {
      title: 'Zły wiersz w połowie pliku',
      alt: 'Import 100 wierszy.',
      steps: [{ code: 'wiersze 1–49', lines: ['już', 'zapisane'], tone: 'ok' }, { code: 'wiersz 50', lines: ['błąd', 'stop'], tone: 'no' }, { code: 'baza', lines: ['połowa', 'pliku'], tone: 'host' }, { code: 'lepiej', lines: ['sprawdź 100,', 'potem zapisz'], tone: 'ok' }],
      note: 'Klient poprawi plik i wyśle go od nowa.' }] },
    { plik: 'rozmiar', pytania: [43, 44, 45, 94], svg: ['warstwy', {
      title: 'Ile wolno przysłać?',
      alt: 'Rozmiar żądania.',
      rows: [{ name: 'bez limitu', desc: 'jedno żądanie zjada pamięć', tag: 'awaria', tone: 'no' }, { name: 'z limitem', desc: 'odmowa na wstępie', tag: '413', tone: 'ok' }, { name: 'duży plik', desc: 'czytany po kawałku', tag: 'działa', tone: 'ok' }],
      note: 'Patrz na największe żądania, a nie na średnią.' }] },
    { plik: 'breaker', pytania: [46, 47, 48, 76, 88], svg: ['warstwy', {
      title: 'Wolno, ale bez błędu',
      alt: 'Circuit breaker.',
      rows: [{ name: 'sam breaker', desc: '5 s i odpowiedź: sukces', tag: 'nie reaguje', tone: 'no' }, { name: 'limit czasu', desc: 'po 0,8 s: błąd', tag: 'jest co liczyć', tone: 'ok' }, { name: 'próg wolnych', desc: 'po 0,6 s: za wolne', tag: 'jest co liczyć', tone: 'ok' }],
      note: 'Breaker liczy porażki, więc trzeba mu je pokazać.' }] },
    { plik: 'filtr', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Filtr się potknął',
      alt: 'catch w filtrze.',
      rows: [{ name: 'catch, potem doFilter', desc: 'żądanie idzie dalej', tag: 'wchodzi', tone: 'no' }, { name: 'catch, potem 401', desc: 'żądanie kończy się tutaj', tag: 'odmowa', tone: 'ok' }],
      note: 'doFilter to otwarcie drzwi.' }] },
    { plik: 'kolejka', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Zrobione, ale nikt nie powiedział „gotowe”',
      alt: 'Kolejka.',
      steps: [{ code: 'wiadomość 7', lines: ['praca', 'zrobiona'], tone: 'ok' }, { code: 'awaria', lines: ['brak', 'potwierdzenia'], tone: 'host' }, { code: 'wiadomość 7', lines: ['przychodzi', 'drugi raz'], tone: 'net' }, { code: 'numer 7', lines: ['już był,', 'pomiń'], tone: 'ok' }],
      note: 'Zepsutą po kilku próbach odłóż do DLQ.' }] },
    { plik: 'pogoda', pytania: [58, 59, 60, 61, 62, 63, 82, 100], svg: ['warstwy', {
      title: 'Testy przy ładnej pogodzie',
      alt: 'Dwie wersje programu.',
      rows: [{ name: 'bez awarii', desc: 'obie działają', tag: 'bez różnicy', tone: 'host' }, { name: 'z awarią, zwykła', desc: 'oblewa', tag: '7 z 7', tone: 'no' }, { name: 'z awarią, poprawiona', desc: 'oblewa', tag: '0 z 7', tone: 'ok' }],
      note: 'Różnicę widać dopiero, gdy coś zepsujesz.' }] },
    { plik: 'trzecie', pytania: [83, 84], svg: ['warstwy', {
      title: 'Klienci mają stać?',
      alt: 'Trzy wyjścia przy awarii uprawnień.',
      rows: [{ name: 'wpuścić wszystkich', desc: 'cudze dokumenty', tag: 'nie', tone: 'no' }, { name: 'ostatnia decyzja', desc: 'z cache, przez kilka minut', tag: 'można', tone: 'ok' }, { name: 'tylko własne', desc: 'polityka zapasowa', tag: 'można', tone: 'ok' }],
      note: 'Wybór zapisz w ADR z właścicielem ryzyka.' }] },
    { plik: 'saga', pytania: [89, 90], svg: ['przeplyw', {
      title: 'Dwie bazy, jeden przelew',
      alt: 'Saga.',
      steps: [{ code: 'serwis A', lines: ['zabiera 300', 'i pisze zdarzenie'], tone: 'net' }, { code: 'serwis B', lines: ['nie może', 'dodać'], tone: 'no' }, { code: 'zdarzenie', lines: ['„nie udało się”', 'wraca'], tone: 'host' }, { code: 'serwis A', lines: ['oddaje', '300'], tone: 'ok' }],
      note: '@Transactional kończy się na jednej bazie.' }] },
    { plik: 'walidacja', pytania: [85], svg: ['warstwy', {
      title: 'Co powiedzieć o złym polu?',
      alt: 'Błąd walidacji.',
      rows: [{ name: 'pole i zasada', desc: 'hasło: co najmniej 12 znaków', tag: 'wystarczy', tone: 'ok' }, { name: 'wpisana wartość', desc: 'hasło: Kotek2024', tag: 'wyciek', tone: 'no' }],
      note: 'Odpowiedź potrafi trafić do logów po drodze.' }] },
  ],
  '12': [
    { plik: 'odmowy', pytania: [1, 2, 3, 61, 62, 63, 81, 82], svg: ['warstwy', {
      title: '25 odmów w minutę',
      alt: 'Enumeracja zamówień.',
      rows: [{ name: 'log tekstowy', desc: 'brak wpisu o odmowie', tag: '0', tone: 'no' }, { name: 'log ECS', desc: 'authz_fail, mallory', tag: '25', tone: 'ok' }, { name: 'reguła R1', desc: 'próg 20 na minutę', tag: 'alarm', tone: 'ok' }, { name: 'alice', desc: 'jedna pomyłka', tag: 'cisza', tone: 'net' }],
      note: 'Jedna to pomyłka, a dwadzieścia to zamiar.' }] },
    { plik: 'adres', pytania: [4, 5, 6, 64, 83], svg: ['warstwy', {
      title: 'Skąd ktoś zgadywał?',
      alt: '12 nieudanych logowań.',
      rows: [{ name: '„Login failed”', desc: '12 razy, nie wiadomo skąd', tag: 'nic nie zrobisz', tone: 'no' }, { name: 'source.ip', desc: '12 razy z 203.0.113.50', tag: 'zablokuj', tone: 'ok' }],
      note: 'Adres musi być osobnym polem, a nie częścią zdania.' }] },
    { plik: 'zgadl', pytania: [7, 8, 9, 65], svg: ['przeplyw', {
      title: 'Dopiero razem mówią: zgadł',
      alt: 'Reguła R3.',
      steps: [{ code: '12 porażek', lines: ['ten sam', 'adres'], tone: 'host' }, { code: 'sukces', lines: ['ten sam', 'adres'], tone: 'no' }, { code: 'R3', lines: ['łączy', 'jedno z drugim'], tone: 'net' }, { code: 'reakcja', lines: ['nowe hasło,', 'koniec sesji'], tone: 'ok' }],
      note: 'Reguła na same porażki ucichłaby w najgorszej chwili.' }] },
    { plik: 'rola', pytania: [10, 11, 12, 94, 100], svg: ['warstwy', {
      title: 'Zapisane szeptem',
      alt: 'Zmiana roli na ADMIN.',
      rows: [{ name: 'DEBUG', desc: 'produkcja tego nie słucha', tag: 'brak śladu', tone: 'no' }, { name: 'INFO', desc: 'adam: mallory -> ADMIN', tag: 'jest ślad', tone: 'ok' }, { name: 'reguła R4', desc: 'każde takie zdarzenie', tag: 'alarm', tone: 'ok' }],
      note: 'To zdarza się rzadko, więc alarm nikogo nie zmęczy.' }] },
    { plik: 'sekrety', pytania: [13, 14, 15, 16, 17, 18, 72, 78, 85, 99], svg: ['warstwy', {
      title: 'Co da się zrobić z cudzym logiem?',
      alt: 'Sekrety w logu.',
      rows: [{ name: 'błędne hasło', desc: 'literówka prawdziwego', tag: 'zgadnie resztę', tone: 'no' }, { name: 'token sesji', desc: 'gotowy bilet', tag: 'wejdzie od razu', tone: 'no' }, { name: 'nr sesji skrócony', desc: 'nie da się nim zalogować', tag: 'nic', tone: 'ok' }],
      note: 'Pilnuje tego test, a nie dobra wola.' }] },
    { plik: 'crlf', pytania: [19, 20, 21, 71, 75, 84], svg: ['przeplyw', {
      title: 'Klient dopisał wiersz do logu',
      alt: 'Log injection.',
      steps: [{ code: 'login', lines: ['eve, Enter,', '„Login ok…”'], tone: 'no' }, { code: 'log tekstowy', lines: ['dwa', 'wiersze'], tone: 'no' }, { code: 'analityk', lines: ['widzi', 'admina'], tone: 'host' }, { code: 'JSON', lines: ['eve\\nLogin ok', 'jedno pole'], tone: 'ok' }],
      note: 'Administrator nigdy się nie logował.' }] },
    { plik: 'klamry', pytania: [58, 59, 60, 74, 89, 90], svg: ['warstwy', {
      title: 'Co robią klamry {}?',
      alt: 'log.info(„user={}”, user)',
      rows: [{ name: 'klamry', desc: 'wstawiają tekst jak jest', tag: 'Enter zostaje', tone: 'no' }, { name: 'layout z %enc', desc: 'koduje przy zapisie', tag: 'Enter jako \\n', tone: 'ok' }, { name: 'JSON', desc: 'koduje sam', tag: 'Enter jako \\n', tone: 'ok' }],
      note: 'W SQL parametry chronią, a w logu nie.' }] },
    { plik: 'spring', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kto wymyślił to hasło?',
      alt: 'Using generated security password.',
      rows: [{ name: 'brak konfiguracji', desc: 'Spring tworzy konto user', tag: 'hasło w logu', tone: 'no' }, { name: 'własne konta albo SSO', desc: 'Spring nic nie tworzy', tag: 'czysto', tone: 'ok' }],
      note: 'Ukrycie linijki w logu zostawi konto.' }] },
    { plik: 'czas', pytania: [25, 26, 27, 76], svg: ['warstwy', {
      title: 'Co było pierwsze?',
      alt: 'Dwa serwery.',
      rows: [{ name: 'Warszawa', desc: '21:00, bez strefy', tag: '?', tone: 'no' }, { name: 'Dublin', desc: '20:00, bez strefy', tag: '?', tone: 'no' }, { name: 'oba w UTC', desc: '20:00:03 i 20:00:05', tag: 'wiadomo', tone: 'ok' }],
      note: 'Zegary niech ustawia NTP.' }] },
    { plik: 'wyslij', pytania: [28, 29, 30, 91, 92], svg: ['przeplyw', {
      title: 'Zeszyt nie może leżeć na biurku',
      alt: 'Droga logu.',
      steps: [{ code: 'aplikacja', lines: ['JSON', 'na stdout'], tone: 'ok' }, { code: 'agent', lines: ['wysyła', 'od razu'], tone: 'net' }, { code: 'SIEM', lines: ['inny serwer', 'inne hasła'], tone: 'ok' }, { code: 'archiwum', lines: ['bez', 'kasowania'], tone: 'ok' }],
      note: 'Kto przejmie serwer, skasuje tylko lokalną kopię.' }] },
    { plik: 'prog', pytania: [31, 32, 33, 96], svg: ['warstwy', {
      title: 'Kiedy krzyczeć?',
      alt: 'Odmowy na minutę.',
      rows: [{ name: 'zwykły dzień', desc: '1–3', tag: 'cisza', tone: 'ok' }, { name: 'próg', desc: '20', tag: 'stąd alarm', tone: 'host' }, { name: 'atak', desc: '25', tag: 'alarm', tone: 'no' }],
      note: 'Najpierw zmierz zwykły dzień, potem ustaw próg.' }] },
    { plik: 'karta', pytania: [34, 35, 36, 86], svg: ['warstwy', {
      title: 'Karta czy numer zamówienia?',
      alt: 'Test Luhna.',
      rows: [{ name: '4111 1111 1111 1111', desc: '16 cyfr, Luhn się zgadza', tag: 'karta', tone: 'no' }, { name: '4111 1111 1111 1112', desc: '16 cyfr, Luhn się nie zgadza', tag: 'nie karta', tone: 'ok' }, { name: '20261209', desc: '8 cyfr', tag: 'nie karta', tone: 'ok' }],
      note: 'Karta w logu wciąga go w zakres PCI DSS.' }] },
    { plik: 'obiekt', pytania: [37, 38, 39, 49, 50, 51], svg: ['warstwy', {
      title: 'Koperta czy cały list?',
      alt: 'Ile zapisać?',
      rows: [{ name: 'cały obiekt', desc: 'imię, adres, PESEL, hasło', tag: 'za dużo', tone: 'no' }, { name: 'cała treść żądania', desc: 'to samo, tylko dłużej', tag: 'za dużo', tone: 'no' }, { name: 'klient 88, PUT, 200', desc: 'kto, co, wynik', tag: 'wystarczy', tone: 'ok' }],
      note: 'toString nie pyta, co wolno.' }] },
    { plik: 'cisza', pytania: [40, 41, 42, 88], svg: ['warstwy', {
      title: 'Spokój czy awaria?',
      alt: 'Zdarzenia na godzinę.',
      rows: [{ name: 'zwykle', desc: 'około 400', tag: 'dobrze', tone: 'ok' }, { name: 'w nocy', desc: 'około 40', tag: 'dobrze', tone: 'ok' }, { name: '0 przez kwadrans', desc: 'agent padł albo ktoś go wyłączył', tag: 'alarm', tone: 'no' }],
      note: 'Zielony panel może po prostu nic nie dostawać.' }] },
    { plik: 'test', pytania: [43, 44, 45, 95], svg: ['przeplyw', {
      title: 'Reguła, która zamilkła',
      alt: 'Zmiana nazwy pola.',
      steps: [{ code: 'zmiana', lines: ['event.action', 'na eventType'], tone: 'host' }, { code: 'reguła', lines: ['pyta', 'po staremu'], tone: 'no' }, { code: 'wynik', lines: ['0 zdarzeń,', 'bez błędu'], tone: 'no' }, { code: 'test w CI', lines: ['udaje atak', 'i czeka na alarm'], tone: 'ok' }],
      note: 'Reguła nie zgłasza błędu, tylko nic nie znajduje.' }] },
    { plik: 'trace', pytania: [46, 47, 48, 80], svg: ['przeplyw', {
      title: 'Jeden numer przez całą drogę',
      alt: 'trace.id',
      steps: [{ code: 'sklep', lines: ['433244e6', 'zamówienie'], tone: 'ok' }, { code: 'płatności', lines: ['433244e6', 'odmowa'], tone: 'ok' }, { code: 'magazyn', lines: ['433244e6', 'anulowano'], tone: 'ok' }, { code: 'Ty', lines: ['szukasz', '433244e6'], tone: 'net' }],
      note: 'Godzina nie wystarczy przy stu żądaniach na sekundę.' }] },
    { plik: 'runbook', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Trzecia w nocy, dzwoni alarm',
      alt: 'Runbook.',
      rows: [{ name: '1. sprawdź', desc: 'czy to nasz skaner', tag: '2 minuty', tone: 'ok' }, { name: '2. zablokuj', desc: 'adres i sesje', tag: '5 minut', tone: 'ok' }, { name: '3. zadzwoń', desc: 'imię i numer', tag: 'gdy wszedł', tone: 'ok' }],
      note: '„Zespół” jako właściciel znaczy nikt.' }] },
    { plik: 'xss', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Zadziałało dopiero u analityka',
      alt: 'XSS w panelu logów.',
      steps: [{ code: 'obcy', lines: ['<script>', 'w polu e-mail'], tone: 'no' }, { code: 'sklep', lines: ['odrzuca', 'i zapisuje'], tone: 'ok' }, { code: 'panel', lines: ['pokazuje jako', 'stronę'], tone: 'no' }, { code: 'naprawa', lines: ['pokazuje jako', 'tekst'], tone: 'ok' }],
      note: 'Log to też dane od obcego.' }] },
    { plik: 'jezyki', pytania: [66, 79, 67, 68], svg: ['warstwy', {
      title: 'Ta sama reguła, trzy języki',
      alt: 'Język zapytań.',
      rows: [{ name: 'Elasticsearch', desc: 'STATS COUNT(*) BY user.name', tag: 'ES|QL', tone: 'net' }, { name: 'Splunk', desc: 'stats count by user.name', tag: 'SPL', tone: 'net' }, { name: 'Sentinel', desc: 'summarize count() by …', tag: 'KQL', tone: 'net' }],
      note: 'Działa tylko wtedy, gdy user.name jest osobnym polem.' }] },
    { plik: 'authn', pytania: [69, 70, 73, 77], svg: ['warstwy', {
      title: 'authn czy authz?',
      alt: 'OWASP Logging Vocabulary.',
      rows: [{ name: 'authn_login_fail', desc: 'kim jesteś? nie wiem', tag: 'logowanie', tone: 'host' }, { name: 'authz_fail', desc: 'znam Cię, ale nie wolno', tag: 'uprawnienia', tone: 'no' }, { name: 'authz_admin', desc: 'komuś zmieniono rolę', tag: 'uprawnienia', tone: 'no' }],
      note: 'Jedna litera, a inny problem.' }] },
    { plik: 'spray', pytania: [87, 93], svg: ['warstwy', {
      title: 'Dwa sposoby zgadywania',
      alt: 'Liczba kont i prób.',
      rows: [{ name: 'zgadywanie', desc: '1 konto, wiele haseł', tag: 'konto', tone: 'host' }, { name: 'spraying', desc: 'wiele kont, 1 hasło', tag: 'source.ip', tone: 'no' }],
      note: 'Blokada konta nie zauważy drugiego sposobu.' }] },
    { plik: 'retencja', pytania: [97, 98], svg: ['warstwy', {
      title: 'Jak długo trzymać?',
      alt: 'Logi z adresami IP.',
      rows: [{ name: 'diagnostyczne', desc: 'szukanie błędów', tag: '14–30 dni', tone: 'ok' }, { name: 'bezpieczeństwa', desc: 'śledztwa, PCI DSS', tag: '12 miesięcy', tone: 'ok' }, { name: '„na wszelki wypadek”', desc: 'nie ma celu', tag: '5 lat', tone: 'no' }],
      note: 'Adres IP zwykle prowadzi do człowieka.' }] },
  ],
  '13': [
    { plik: 'gwiazdka', pytania: [1, 2, 3, 61, 62, 83, 84], svg: ['warstwy', {
      title: 'Co zmieści się w gwiazdce?',
      alt: 'https://*sklep.test*',
      rows: [{ name: 'panel.sklep.test', desc: 'nasza poddomena', tag: 'przejdzie', tone: 'ok' }, { name: 'evilsklep.test', desc: 'obca domena', tag: 'przejdzie', tone: 'no' }, { name: 'sklep.test.evil.example', desc: 'obca domena', tag: 'przejdzie', tone: 'no' }, { name: 'po zmianie na listę', desc: 'tylko wypisane w całości', tag: 'nasze', tone: 'ok' }],
      note: 'Z kropką, https://*.sklep.test, obce już nie przejdą.' }] },
    { plik: 'nul', pytania: [4, 5, 6, 73, 99], svg: ['przeplyw', {
      title: '„null” to nie „nikt”',
      alt: 'Origin: null.',
      steps: [{ code: 'strona obcego', lines: ['ramka', 'z sandbox'], tone: 'no' }, { code: 'przeglądarka', lines: ['Origin:', 'null'], tone: 'host' }, { code: 'serwer', lines: ['null na liście:', 'zgoda'], tone: 'no' }, { code: 'po poprawce', lines: ['nie ma go,', 'brak zgody'], tone: 'ok' }],
      note: 'Plik otwarty z dysku też przedstawia się jako null.' }] },
    { plik: 'preflight', pytania: [7, 8, 9, 72], svg: ['przeplyw', {
      title: '„Czy ta strona może usuwać?”',
      alt: 'Preflight.',
      steps: [{ code: 'strona', lines: ['chce', 'DELETE'], tone: 'net' }, { code: 'przeglądarka', lines: ['OPTIONS:', 'czy wolno?'], tone: 'net' }, { code: 'serwer', lines: ['GET i POST,', 'DELETE nie'], tone: 'ok' }, { code: 'DELETE', lines: ['w ogóle', 'nie wyjdzie'], tone: 'ok' }],
      note: 'Zwykły GET idzie bez pytania.' }] },
    { plik: 'kto', pytania: [10, 11, 12, 63, 70, 71, 87, 88], svg: ['warstwy', {
      title: 'Kogo zatrzyma CORS?',
      alt: 'Obcy i Twoje API.',
      rows: [{ name: 'strona w przeglądarce', desc: 'nie przeczyta odpowiedzi', tag: 'zatrzyma', tone: 'ok' }, { name: 'formularz na stronie', desc: 'żądanie dojdzie i zadziała', tag: 'nie zatrzyma', tone: 'no' }, { name: 'curl, inny serwer', desc: 'dostanie dane', tag: 'nie zatrzyma', tone: 'no' }],
      note: 'Od tego są logowanie, uprawnienia i token CSRF.' }] },
    { plik: 'kubelek', pytania: [13, 14, 15, 64, 74, 81], svg: ['przeplyw', {
      title: 'Kubełek z żetonami',
      alt: '5 prób na minutę.',
      steps: [{ code: 'start', lines: ['5 żetonów', 'w kubełku'], tone: 'ok' }, { code: 'próby 1–5', lines: ['każda bierze', 'jeden'], tone: 'ok' }, { code: 'próba 6', lines: ['pusto:', '429'], tone: 'no' }, { code: 'po minucie', lines: ['znowu', '5 żetonów'], tone: 'net' }],
      note: 'Kubełek jest osobny dla pary adres i login.' }] },
    { plik: 'api', pytania: [16, 17, 18, 66, 100], svg: ['warstwy', {
      title: '80 żądań w jednej chwili',
      alt: 'Limit 60 na minutę.',
      rows: [{ name: 'pierwsze 60', desc: 'kubełek był pełny', tag: '200', tone: 'ok' }, { name: 'następne 20', desc: 'kubełek pusty', tag: '429', tone: 'no' }],
      note: '413 to za dużo naraz, a 429 za często.' }] },
    { plik: 'strona', pytania: [19, 20, 21, 67, 98], svg: ['warstwy', {
      title: '„Poproszę sto tysięcy”',
      alt: 'size=100000',
      rows: [{ name: 'bez maksimum', desc: '100 000 pozycji', tag: '3591 KB', tone: 'no' }, { name: 'maksimum 100', desc: '100 pozycji', tag: '3 KB', tone: 'ok' }],
      note: 'Domyślne 20 działa tylko wtedy, gdy klient milczy.' }] },
    { plik: 'tresc', pytania: [22, 23, 24, 68], svg: ['warstwy', {
      title: 'Skąd wiadomo, że 5 MB?',
      alt: 'Rozmiar treści.',
      rows: [{ name: 'Content-Length', desc: 'zapowiada 5 MB', tag: 'odmów od razu', tone: 'ok' }, { name: 'chunked', desc: 'niczego nie zapowiada', tag: 'licz bajty', tone: 'host' }, { name: 'brak limitu', desc: 'wszystko do pamięci', tag: 'awaria', tone: 'no' }],
      note: 'Proxy policzy oba rodzaje za Ciebie.' }] },
    { plik: 'zombie', pytania: [25, 26, 27, 69, 82], svg: ['przeplyw', {
      title: 'Stara wersja nadal stoi',
      alt: 'Zombie API.',
      steps: [{ code: 'v2', lines: ['nowa,', 'bezpieczna'], tone: 'ok' }, { code: 'v1', lines: ['e-maile', 'bez pytania'], tone: 'no' }, { code: 'spis i ruch', lines: ['ktoś woła', 'v1'], tone: 'net' }, { code: '410', lines: ['„już nie ma”', 'i bez kodu'], tone: 'ok' }],
      note: '404 kazałoby szukać literówki.' }] },
    { plik: 'xff', pytania: [28, 29, 30, 91], svg: ['przeplyw', {
      title: '„Przyszedłem z 9.9.9.9”',
      alt: 'X-Forwarded-For.',
      steps: [{ code: 'klient', lines: ['wpisuje', '9.9.9.9'], tone: 'no' }, { code: 'Twoje proxy', lines: ['dopisuje', '203.0.113.50'], tone: 'ok' }, { code: 'zły filtr', lines: ['wierzy', 'w 9.9.9.9'], tone: 'no' }, { code: 'dobry', lines: ['bierze to,', 'co dopisało proxy'], tone: 'ok' }],
      note: 'Klient może co chwilę zmieniać swoją opowieść.' }] },
    { plik: 'klucz', pytania: [31, 32, 33, 52, 53, 54, 92, 95], svg: ['warstwy', {
      title: 'Jeden adres to nie jeden człowiek',
      alt: 'Po czym liczyć?',
      rows: [{ name: 'biuro', desc: '200 osób, 1 adres', tag: 'cierpią inni', tone: 'no' }, { name: 'botnet', desc: '1 osoba, 1000 adresów', tag: 'nie zauważy', tone: 'no' }, { name: 'adres i login', desc: 'pomyłka szkodzi jednemu', tag: 'dobrze', tone: 'ok' }, { name: 'sam login', desc: 'tysiąc prób na Boba', tag: 'widać botnet', tone: 'ok' }],
      note: 'Zalogowanych licz po użytkowniku.' }] },
    { plik: 'repliki', pytania: [34, 35, 36, 75], svg: ['warstwy', {
      title: 'Trzy zeszyty, każdy liczy osobno',
      alt: 'Limit 60 na minutę.',
      rows: [{ name: 'w pamięci, 3 repliki', desc: '60 + 60 + 60', tag: '180', tone: 'no' }, { name: 'wspólny Redis', desc: 'jeden zeszyt', tag: '60', tone: 'ok' }],
      note: 'Dzielenie przez trzy popsuje się przy czwartej replice.' }] },
    { plik: 'shadow', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Czego nie ma w spisie?',
      alt: 'Aplikacja i OpenAPI.',
      rows: [{ name: '/api/v2/orders', desc: 'jest i tu, i tu', tag: 'dobrze', tone: 'ok' }, { name: '/api/test/reset', desc: 'tylko w aplikacji', tag: 'shadow API', tone: 'no' }, { name: '/api/v2/stare', desc: 'tylko w spisie', tag: 'spis nieaktualny', tone: 'host' }],
      note: 'Aplikacja sama zna wszystkie swoje adresy.' }] },
    { plik: 'retry', pytania: [40, 41, 42, 65], svg: ['warstwy', {
      title: 'Kiedy wrócić?',
      alt: 'Odpowiedź 429.',
      rows: [{ name: 'samo 429', desc: 'klient próbuje co sekundę', tag: 'większy tłok', tone: 'no' }, { name: 'Retry-After: 59', desc: 'klient czeka minutę', tag: 'spokój', tone: 'ok' }],
      note: '„Spróbuj później” przeczyta człowiek, ale nie program.' }] },
    { plik: 'odbicie', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Serwer jak lustro',
      alt: 'Odbijanie Origin.',
      rows: [{ name: 'evil.example pyta', desc: '„zgoda dla evil.example”', tag: 'wpuszczony', tone: 'no' }, { name: 'sklep.test pyta', desc: '„zgoda dla sklep.test”', tag: 'wpuszczony', tone: 'ok' }],
      note: 'Zgodę dostaje każdy, i to razem z ciasteczkami.' }] },
    { plik: 'koszt', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dwa żądania, inny wysiłek',
      alt: 'Koszt zapytania.',
      rows: [{ name: 'produkt nr 7', desc: '1 wiersz z indeksu', tag: '1 ms', tone: 'ok' }, { name: 'nazwa LIKE %a%', desc: 'cała tabela', tag: 'kilka sekund', tone: 'no' }],
      note: 'Limit żądań liczy sztuki, a nie wysiłek.' }] },
    { plik: 'sunset', pytania: [49, 50, 51, 80, 89, 90], svg: ['przeplyw', {
      title: 'Jak pożegnać v1?',
      alt: 'Trzy miesiące.',
      steps: [{ code: 'dziś', lines: ['Sunset', 'z datą'], tone: 'ok' }, { code: 'co tydzień', lines: ['kto jeszcze', 'woła v1?'], tone: 'net' }, { code: 'przed końcem', lines: ['wyłącz', 'na godzinę'], tone: 'host' }, { code: 'termin', lines: ['410', 'i koniec'], tone: 'ok' }],
      note: 'Kto zadzwoni w czasie próby, ten jeszcze zdąży.' }] },
    { plik: 'multipart', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Plik poszedł innymi drzwiami',
      alt: 'Dwa limity.',
      rows: [{ name: 'JSON', desc: 'filtr 64 KB', tag: 'pilnowane', tone: 'ok' }, { name: 'plik', desc: 'max-file-size', tag: 'osobno', tone: 'host' }],
      note: 'Zmiana jednego limitu nie rusza drugiego.' }] },
    { plik: 'swagger', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Plan budynku na ulicy',
      alt: 'Wewnętrzne API.',
      rows: [{ name: 'strona Swaggera', desc: 'ładny widok', tag: 'wyłączona', tone: 'ok' }, { name: '/v3/api-docs', desc: 'ten sam plan w JSON-ie', tag: 'nadal otwarte', tone: 'no' }],
      note: 'Wyłącz oba albo daj oba za hasło.' }] },
    { plik: 'limity', pytania: [85, 86], svg: ['warstwy', {
      title: 'Każdemu inny limit',
      alt: 'Pięć operacji.',
      rows: [{ name: 'logowanie', desc: 'adres i login', tag: '5 na minutę', tone: 'ok' }, { name: 'wyszukiwarka', desc: 'użytkownik', tag: '30 na minutę', tone: 'ok' }, { name: 'eksport', desc: 'użytkownik, w tle', tag: '5 dziennie', tone: 'ok' }, { name: 'partner', desc: 'client_id', tag: 'według umowy', tone: 'ok' }],
      note: 'Partner zmienia adresy, ale nie zmienia client_id.' }] },
    { plik: 'numery', pytania: [76, 77, 78, 79], svg: ['warstwy', {
      title: 'Cztery numery',
      alt: 'CORS i limity.',
      rows: [{ name: 'CWE-942', desc: 'zgoda dla obcych stron', tag: 'CORS', tone: 'no' }, { name: 'CWE-307', desc: 'próby bez końca', tag: 'logowanie', tone: 'no' }, { name: 'API4', desc: 'zużywanie bez umiaru', tag: 'limity', tone: 'no' }, { name: 'API9', desc: 'zapomniane wersje', tag: 'spis', tone: 'no' }],
      note: '429 i 413 leczą API4, a 410 leczy API9.' }] },
    { plik: 'keyset', pytania: [97], svg: ['przeplyw', {
      title: 'Pomiń 5000 czy zacznij od 5000?',
      alt: 'Stronicowanie.',
      steps: [{ code: 'OFFSET 5000', lines: ['czyta 5020', 'wierszy'], tone: 'no' }, { code: 'wyrzuca', lines: ['5000', 'z nich'], tone: 'host' }, { code: 'id > 5000', lines: ['skacze', 'w indeksie'], tone: 'ok' }, { code: 'czyta', lines: ['20', 'wierszy'], tone: 'ok' }],
      note: 'Im dalsza strona, tym większa różnica.' }] },
    { plik: '413', pytania: [96], svg: ['warstwy', {
      title: 'Kto przysyła 5 MB opinii?',
      alt: 'Wzrost 413.',
      rows: [{ name: 'zwykły klient', desc: 'kilka zdań', tag: '1 KB', tone: 'ok' }, { name: 'ktoś, kto sprawdza', desc: 'coraz większe', tag: '1, 5, 50 MB', tone: 'no' }],
      note: 'Rosnące rozmiary z jednego adresu to szukanie granicy.' }] },
  ],
  '14': [
    { plik: 'schemat', pytania: [1, 2, 3, 61, 79, 89, 90, 97], svg: ['warstwy', {
      title: 'Ukryta mapa nie zamyka drzwi',
      alt: 'Introspekcja.',
      rows: [{ name: 'introspekcja', desc: 'cały schemat, 15 typów', tag: 'wyłącz', tone: 'no' }, { name: 'kod aplikacji', desc: 'widać w nim zapytania', tag: 'nie ukryjesz', tone: 'host' }, { name: 'limity i właściciel', desc: 'działają, nawet gdy zna mapę', tag: 'to chroni', tone: 'ok' }],
      note: 'Pytanie o __schema na produkcji to ktoś, kto rysuje mapę.' }] },
    { plik: 'glebokosc', pytania: [4, 5, 6, 64], svg: ['przeplyw', {
      title: 'Klient, jego zamówienia, ich klient…',
      alt: 'Zapytanie w kółko.',
      steps: [{ code: 'customer', lines: ['poziom', '1'], tone: 'ok' }, { code: 'orders', lines: ['poziom', '2'], tone: 'ok' }, { code: 'customer', lines: ['poziom', '3'], tone: 'host' }, { code: '… orders', lines: ['poziom', '18'], tone: 'no' }],
      note: 'Limit 6 odmówi, zanim ruszy baza.' }] },
    { plik: 'pole', pytania: [7, 8, 9, 75, 81], svg: ['warstwy', {
      title: 'Szuflady za jednymi drzwiami',
      alt: 'Zapytanie Alice o Boba.',
      rows: [{ name: '/graphql', desc: 'zalogowana', tag: 'wchodzi', tone: 'ok' }, { name: 'name', desc: 'imię może zobaczyć każdy', tag: 'Bob', tone: 'ok' }, { name: 'email bez kontroli', desc: 'nikt nie pyta, czyj', tag: 'bob@…', tone: 'no' }, { name: 'email z kontrolą', desc: 'nie Twój', tag: 'null', tone: 'ok' }],
      note: 'Adres jest jeden, więc pilnuj pól.' }] },
    { plik: 'alias', pytania: [10, 11, 12, 62, 63, 76, 99], svg: ['warstwy', {
      title: 'Jedna koperta, 51 listów',
      alt: 'Aliasy.',
      rows: [{ name: 'licznik żądań', desc: 'p0: login, p1: login, … p50', tag: 'widzi 1', tone: 'no' }, { name: 'licznik logowań', desc: 'p0: login, p1: login, … p50', tag: 'widzi 51', tone: 'ok' }],
      note: 'Licz to, co groźne, a nie koperty.' }] },
    { plik: 'cswsh', pytania: [13, 14, 15, 67, 68, 85, 86], svg: ['przeplyw', {
      title: 'Obca strona dzwoni jako Bob',
      alt: 'CSWSH.',
      steps: [{ code: 'evil.example', lines: ['new WebSocket', 'do sklepu'], tone: 'no' }, { code: 'przeglądarka', lines: ['dokłada', 'ciasteczko Boba'], tone: 'host' }, { code: 'bez kontroli', lines: ['wpuszczony', 'jako Bob'], tone: 'no' }, { code: 'z kontrolą', lines: ['Origin obcy:', 'odmowa'], tone: 'ok' }],
      note: 'SameSite pomaga, ale Origin sprawdzaj i tak.' }] },
    { plik: 'wejscie', pytania: [16, 17, 18, 66], svg: ['warstwy', {
      title: 'Sprawdzony raz, przy wejściu',
      alt: 'WebSocket.',
      rows: [{ name: 'wejście', desc: 'token Alice', tag: 'wpuszczona', tone: 'ok' }, { name: 'sub:1', desc: 'jej zamówienia', tag: '10 i 11', tone: 'ok' }, { name: 'sub:2 bez kontroli', desc: 'zamówienia Boba', tag: '12', tone: 'no' }, { name: 'sub:2 z kontrolą', desc: 'nie jej', tag: 'odmowa', tone: 'ok' }],
      note: 'Połączenie trwa godzinami, a próśb jest wiele.' }] },
    { plik: 'grpc', pytania: [19, 20, 21, 22, 23, 24, 28, 29, 30, 69, 70, 73, 74, 82, 100], svg: ['warstwy', {
      title: 'Cztery pytania w gRPC',
      alt: 'Każda warstwa pyta o co innego.',
      rows: [{ name: 'TLS', desc: 'czy ktoś podsłuchuje?', tag: 'szyfr', tone: 'ok' }, { name: 'mTLS', desc: 'jaki to program?', tag: 'certyfikat', tone: 'ok' }, { name: 'interceptor', desc: 'jaki to człowiek?', tag: 'token', tone: 'ok' }, { name: 'usługa', desc: 'czy to jego zamówienie?', tag: 'właściciel', tone: 'ok' }],
      note: 'Żadna warstwa nie odpowie na pytanie innej.' }] },
    { plik: 'ca', pytania: [25, 26, 27, 91, 92], svg: ['warstwy', {
      title: 'Kto wystawił ten dowód?',
      alt: 'Certyfikat klienta.',
      rows: [{ name: 'nasze CA', desc: 'kasa 12, clientAuth', tag: 'wchodzi', tone: 'ok' }, { name: 'sam sobie', desc: 'ten sam napis, obcy podpis', tag: 'odmowa', tone: 'no' }, { name: 'publiczne CA', desc: 'da każdemu, kto ma domenę', tag: 'odmowa', tone: 'no' }],
      note: 'InsecureTrustManagerFactory przyjmie wszystkie trzy.' }] },
    { plik: 'rozmiar', pytania: [31, 32, 33, 71, 72], svg: ['warstwy', {
      title: 'Ile waży zwykła wiadomość?',
      alt: 'Limit w gRPC.',
      rows: [{ name: 'zamówienie', desc: 'zwykle', tag: 'kilka KB', tone: 'ok' }, { name: 'nasz limit', desc: 'z zapasem', tag: '64 KiB', tone: 'ok' }, { name: 'atak', desc: 'wiadomość z labu', tag: '3 MB', tone: 'no' }, { name: 'domyślny limit', desc: 'przepuści atak', tag: '4 MiB', tone: 'host' }],
      note: 'Brak ustawienia to też ustawienie.' }] },
    { plik: 'torba', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dołożyć czy podmienić torbę?',
      alt: 'GraphQLContext.',
      steps: [{ code: 'framework', lines: ['wkłada', 'ustawienia'], tone: 'ok' }, { code: 'Map', lines: ['nowa torba,', 'stara znika'], tone: 'no' }, { code: 'introspekcja', lines: ['działa', 'inaczej'], tone: 'host' }, { code: 'put', lines: ['dokłada', 'do starej'], tone: 'ok' }],
      note: 'Plik z ustawieniami był dobry, dlatego trudno to znaleźć.' }] },
    { plik: 'deadline', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Ile czekać?',
      alt: 'Deadline w gRPC.',
      steps: [{ code: 'klient', lines: ['czekam', 'najwyżej 5 s'], tone: 'net' }, { code: 'serwer', lines: ['wie o tym', 'od początku'], tone: 'net' }, { code: '5 s', lines: ['klient', 'rezygnuje'], tone: 'host' }, { code: 'serwer', lines: ['też może', 'przerwać'], tone: 'ok' }],
      note: 'gRPC sam nie ustawia żadnego limitu.' }] },
    { plik: 'refleksja', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Usługo, co umiesz?',
      alt: 'gRPC reflection.',
      rows: [{ name: 'na biurku', desc: 'grpcurl list pomaga', tag: 'zostaw', tone: 'ok' }, { name: 'na produkcji', desc: 'pomaga też obcym', tag: 'wyłącz', tone: 'no' }],
      note: 'To introspekcja, tylko w gRPC.' }] },
    { plik: 'bilet', pytania: [43, 44, 45, 88], svg: ['przeplyw', {
      title: 'Bilet stracił ważność, widz siedzi',
      alt: 'Otwarte połączenie.',
      steps: [{ code: '9:00', lines: ['bilet ważny,', 'wchodzi'], tone: 'ok' }, { code: '10:00', lines: ['bilet', 'nieważny'], tone: 'host' }, { code: '17:00', lines: ['nadal', 'słucha'], tone: 'no' }, { code: 'jak trzeba', lines: ['10:00:', 'rozłącz'], tone: 'ok' }],
      note: 'Krótsza sesja sama nikogo nie rozłączy.' }] },
    { plik: 'lista', pytania: [46, 47, 48, 65, 83, 84], svg: ['warstwy', {
      title: 'Jedno pole czy dziesięć tysięcy?',
      alt: 'Koszt listy.',
      rows: [{ name: 'domyślnie', desc: 'orders to jedno pole', tag: 'koszt 1', tone: 'no' }, { name: 'orders(first: 20)', desc: '20 razy po jednym', tag: 'koszt 20', tone: 'ok' }, { name: 'first: 10000', desc: 'ponad limit 60', tag: 'odmowa', tone: 'ok' }],
      note: 'Limit poziomów nie widzi szerokich list.' }] },
    { plik: 'blad', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '200, a w środku błąd',
      alt: 'Odpowiedź GraphQL.',
      rows: [{ name: 'kod HTTP', desc: '200', tag: 'myli', tone: 'host' }, { name: 'errors, extensions', desc: 'SELECT * FROM klienci…', tag: 'wyciek', tone: 'no' }, { name: 'po poprawce', desc: '„Coś poszło nie tak”', tag: 'dobrze', tone: 'ok' }],
      note: 'Patrz na treść, bo kod prawie zawsze będzie 200.' }] },
    { plik: 'stomp', pytania: [52, 53, 54, 93, 94], svg: ['warstwy', {
      title: 'Kto słyszy ten kanał?',
      alt: 'STOMP.',
      rows: [{ name: '/user/queue/…', desc: 'jedna osoba', tag: 'bezpieczny', tone: 'ok' }, { name: '/topic/orders.2', desc: 'każdy, kto nasłuchuje', tag: 'pytaj, czyje', tone: 'host' }, { name: '/topic/admin', desc: 'reguła: rola ADMIN', tag: 'pilnowany', tone: 'host' }, { name: 'cała reszta', desc: 'denyAll', tag: 'zamknięta', tone: 'ok' }],
      note: 'Reguły HTTP pilnują adresów, a nie kanałów.' }] },
    { plik: 'wss', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Jedna litera s',
      alt: 'ws:// i wss://',
      rows: [{ name: 'https://sklep', desc: 'strona', tag: 'szyfrowana', tone: 'ok' }, { name: 'ws://sklep/ws', desc: 'rozmowa i token', tag: 'każdy czyta', tone: 'no' }, { name: 'wss://sklep/ws', desc: 'rozmowa i token', tag: 'szyfrowana', tone: 'ok' }],
      note: 'Kłódka przy stronie nie mówi nic o połączeniu ws.' }] },
    { plik: 'drzwi', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Troje drzwi, te same pytania',
      alt: 'Zestaw testów.',
      rows: [{ name: 'REST', desc: 'kto, czyje, ile', tag: 'sprawdzone', tone: 'ok' }, { name: 'GraphQL', desc: 'kto, czyje, ile', tag: 'pominięte', tone: 'no' }, { name: 'gRPC, WebSocket', desc: 'kto, czyje, ile', tag: 'pominięte', tone: 'no' }],
      note: 'Procent pokrycia kodu tego nie pokaże.' }] },
    { plik: 'lista2', pytania: [77], svg: ['przeplyw', {
      title: 'Pytania tylko z listy',
      alt: 'Persisted queries.',
      steps: [{ code: 'budowanie', lines: ['aplikacja', 'zapisuje pytania'], tone: 'ok' }, { code: 'lista', lines: ['a1: zamówienia', 'b2: profil'], tone: 'net' }, { code: 'klient', lines: ['wysyła', 'a1'], tone: 'ok' }, { code: 'obcy', lines: ['własne pytanie:', 'odmowa'], tone: 'ok' }],
      note: 'Działa, gdy wszyscy klienci są Twoi.' }] },
    { plik: 'jvm', pytania: [78, 95, 96], svg: ['warstwy', {
      title: 'Jeden wyłącznik na całą Javę',
      alt: 'Dwa testy.',
      rows: [{ name: 'test 1', desc: 'introspekcja włączona', tag: 'włącza', tone: 'ok' }, { name: 'test 2', desc: 'introspekcja wyłączona', tag: 'gasi wszystkim', tone: 'host' }, { name: 'osobne JVM', desc: 'każdy ma swój', tag: 'bez kłótni', tone: 'ok' }],
      note: 'Sprawdzaj odpowiedź, a nie wpis w pliku.' }] },
    { plik: 'kody', pytania: [87, 98, 80], svg: ['warstwy', {
      title: 'Co mówi kod gRPC?',
      alt: 'Kody w monitoringu.',
      rows: [{ name: 'UNAUTHENTICATED', desc: 'nie wiem, kim jesteś', tag: 'brak tokenu', tone: 'host' }, { name: 'PERMISSION_DENIED', desc: 'znam Cię, nie wolno', tag: 'seria: atak', tone: 'no' }, { name: 'RESOURCE_EXHAUSTED', desc: 'za dużo', tag: 'seria: atak', tone: 'no' }, { name: 'UNAVAILABLE', desc: 'nie ma połączenia', tag: 'raczej awaria', tone: 'net' }],
      note: 'Kto pyta, powie certyfikat, a nie treść wiadomości.' }] },
  ],
  '15': [
    { plik: 'zolte', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Kto zatrzyma scalenie?',
      alt: 'Trzy ustawienia skanera.',
      rows: [{ name: '|| true', desc: '30 błędów, wynik: dobrze', tag: 'przejdzie', tone: 'no' }, { name: 'exit-code 0', desc: '30 błędów, wynik: dobrze', tag: 'przejdzie', tone: 'no' }, { name: 'exit-code 1', desc: '30 błędów, wynik: źle', tag: 'stop', tone: 'ok' }],
      note: 'Skaner krzyczał cały czas, tylko nikogo nie zatrzymał.' }] },
    { plik: 'dlug', pytania: [4, 5, 6, 85], svg: ['warstwy', {
      title: 'Rachunek za pięć lat',
      alt: '300 alertów w pierwszym PR.',
      rows: [{ name: 'blokuj wszystko', desc: '300 starych i 2 nowe', tag: 'bunt', tone: 'no' }, { name: 'blokuj nowe', desc: '2 nowe', tag: 'da się naprawić', tone: 'ok' }, { name: 'stare', desc: 'plan z terminem', tag: 'po kawałku', tone: 'net' }],
      note: 'Klucze i sekrety blokuj od pierwszego dnia.' }] },
    { plik: 'historia', pytania: [7, 8, 9, 63, 64, 78, 83, 84], svg: ['przeplyw', {
      title: 'Plik zniknął, klucz został',
      alt: 'Sekret w historii gita.',
      steps: [{ code: 'commit 1', lines: ['klucz AWS', 'dodany'], tone: 'no' }, { code: 'commit 2', lines: ['plik', 'skasowany'], tone: 'host' }, { code: 'dziś', lines: ['0 w plikach,', '4 w historii'], tone: 'no' }, { code: 'naprawa', lines: ['unieważnij', 'klucz'], tone: 'ok' }],
      note: 'Przepisana historia nie dotrze do cudzych klonów.' }] },
    { plik: 'klon', pytania: [10, 11, 12, 74, 81], svg: ['warstwy', {
      title: 'Ile kartek pobrało CI?',
      alt: 'fetch-depth.',
      rows: [{ name: '1 (domyślnie)', desc: 'ostatnia kartka', tag: 'nic nie znajdzie', tone: 'no' }, { name: '50', desc: 'pięćdziesiąt ostatnich', tag: 'może starszy', tone: 'host' }, { name: '0', desc: 'cały zeszyt', tag: 'znajdzie', tone: 'ok' }],
      note: 'Zero znaczy tu „wszystko”.' }] },
    { plik: 'wyjatek', pytania: [13, 14, 15, 43, 44, 45, 70, 79, 91, 92, 100], svg: ['przeplyw', {
      title: 'Wyjątek jak przepustka',
      alt: 'Data ważności.',
      steps: [{ code: 'powód', lines: ['„nie', 'używamy”'], tone: 'host' }, { code: 'kto', lines: ['nazwisko', 'i zgoda w PR'], tone: 'ok' }, { code: 'do kiedy', lines: ['31', 'października'], tone: 'ok' }, { code: '10 grudnia', lines: ['nieważny:', 'blokada'], tone: 'no' }],
      note: 'Bez daty przepustka żyje dłużej niż jej autor.' }] },
    { plik: 'boot', pytania: [16, 17, 18, 65, 66, 68, 86, 93, 94], svg: ['warstwy', {
      title: 'Setki dziur, jedna przyczyna',
      alt: 'Trivy na trzech wersjach.',
      rows: [{ name: 'Boot 3.4.4', desc: 'stary, 41 blokuje', tag: '90', tone: 'no' }, { name: 'Boot 3.5.16', desc: 'koniec wsparcia', tag: 'kilka zostaje', tone: 'host' }, { name: 'Boot 4.0.9', desc: 'wspierany', tag: '0', tone: 'ok' }],
      note: 'Jedna zmiana numeru załatwia resztę.' }] },
    { plik: 'pajak', pytania: [19, 20, 21, 71, 89, 96], svg: ['warstwy', {
      title: 'Pająk chodzi po linkach',
      alt: 'ZAP baseline.',
      rows: [{ name: '/api/products', desc: 'podany na starcie', tag: 'odwiedził', tone: 'ok' }, { name: '/actuator/env', desc: 'nikt nie dał linku', tag: 'nie był', tone: 'no' }, { name: '/h2-console', desc: 'nikt nie dał linku', tag: 'nie był', tone: 'no' }],
      note: 'Zero alertów może znaczyć „nie byłem”.' }] },
    { plik: 'aktywny', pytania: [22, 23, 24, 95], svg: ['warstwy', {
      title: 'Skaner, który klika wszystko',
      alt: 'Pełny skan.',
      rows: [{ name: 'produkcja', desc: 'prawdziwe zamówienia', tag: 'nigdy', tone: 'no' }, { name: 'wspólny test', desc: 'praca kolegów', tag: 'nie', tone: 'no' }, { name: 'własne, na godzinę', desc: 'zmyślone dane, potem kasuj', tag: 'tak', tone: 'ok' }],
      note: 'Naprawdę wciśnie też „usuń”.' }] },
    { plik: 'endpoint', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Zarzut czy spis?',
      alt: 'FindSecBugs.',
      rows: [{ name: 'SQL_INJECTION_JDBC', desc: 'tu jest błąd', tag: 'blokuj', tone: 'no' }, { name: 'SPRING_ENDPOINT', desc: 'tu są drzwi', tag: 'zapisz w spisie', tone: 'ok' }],
      note: 'Drzwi mają być, tylko dobrze wiedzieć gdzie.' }] },
    { plik: 'reguly', pytania: [28, 29, 30, 67, 87, 88], svg: ['warstwy', {
      title: 'Kto zna Twój błąd?',
      alt: 'Semgrep.',
      rows: [{ name: 'p/java', desc: 'MD5, SQLi, komendy', tag: 'błędy wszystkich', tone: 'ok' }, { name: 'własne reguły', desc: 'createInterpolator, CORS', tag: 'Twoje błędy', tone: 'ok' }],
      note: 'Reguła też ma testy: ruleid tu trafia, ok tu milczy.' }] },
    { plik: 'sha', pytania: [31, 32, 33, 34, 35, 36, 76, 99], svg: ['warstwy', {
      title: 'Co wolno pożyczonej akcji?',
      alt: 'uses: i permissions:',
      rows: [{ name: '@v1, write-all', desc: 'można podmienić, może pisać', tag: 'groźne', tone: 'no' }, { name: '@v1, read', desc: 'można podmienić, tylko czyta', tag: 'lepiej', tone: 'host' }, { name: '@pełne SHA, read', desc: 'nie zmieni się, tylko czyta', tag: 'dobrze', tone: 'ok' }],
      note: 'Tag to karteczka, którą można przekleić.' }] },
    { plik: 'cron', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Kod się nie zmienił, świat tak',
      alt: 'Nowe CVE.',
      steps: [{ code: '1 marca', lines: ['build:', '0 dziur'], tone: 'ok' }, { code: '9 marca', lines: ['ktoś odkrywa', 'dziurę'], tone: 'no' }, { code: 'bez crona', lines: ['wciąż widać', 'zielone'], tone: 'host' }, { code: 'z cronem', lines: ['10 marca', 'alarm'], tone: 'ok' }],
      note: 'Stary zielony wynik mówi o starym dniu.' }] },
    { plik: 'redact', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Skaner czyta na głos',
      alt: 'Log z CI.',
      rows: [{ name: 'bez --redact', desc: 'AKIAIOSF… w całości', tag: 'każdy widzi', tone: 'no' }, { name: 'z --redact', desc: 'REDACTED, plik i linia', tag: 'wystarczy', tone: 'ok' }],
      note: 'Klucz, który już był w logu, wymień.' }] },
    { plik: 'dziala', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Bardzo bezpieczny, bo nie działa',
      alt: 'Dwa zestawy testów.',
      rows: [{ name: 'skany', desc: 'czy są dziury?', tag: 'zielone', tone: 'ok' }, { name: 'testy funkcji', desc: 'czy sklep sprzedaje?', tag: 'czerwone', tone: 'no' }],
      note: 'Zepsuty endpoint nie ma podatności.' }] },
    { plik: 'gdzie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Gdzie programista to zobaczy?',
      alt: 'Wynik skanu.',
      rows: [{ name: 'plik do pobrania', desc: 'trzeba wejść i rozpakować', tag: 'nikt', tone: 'no' }, { name: 'e-mail', desc: 'trafi do folderu', tag: 'mało kto', tone: 'host' }, { name: 'SARIF w PR', desc: 'uwaga przy tej linijce', tag: 'autor', tone: 'ok' }],
      note: 'Uwaga działa tam, gdzie ktoś akurat patrzy.' }] },
    { plik: 'czas', pytania: [52, 53, 54, 98], svg: ['warstwy', {
      title: 'Kto stoi w której kolejce?',
      alt: 'Czas skanu.',
      rows: [{ name: 'sekrety', desc: 'sekundy', tag: 'w PR', tone: 'ok' }, { name: 'SAST', desc: 'kilka minut', tag: 'w PR', tone: 'ok' }, { name: 'SCA', desc: 'minuta', tag: 'PR i codziennie', tone: 'ok' }, { name: 'DAST', desc: 'pół godziny', tag: 'po wdrożeniu', tone: 'net' }],
      note: 'Na literówkę nikt nie poczeka 40 minut.' }] },
    { plik: 'przepis', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Jeden przepis czy pięć kopii?',
      alt: 'Pipeline w wielu modułach.',
      rows: [{ name: 'kopie', desc: 'nowa reguła trafia do jednej', tag: 'cztery stare', tone: 'no' }, { name: 'wspólny workflow', desc: 'nowa reguła jest wszędzie', tag: 'od razu', tone: 'ok' }],
      note: 'Kopia sprzed roku nie zna wczorajszej reguły.' }] },
    { plik: 'chwila', pytania: [58, 59, 60, 82], svg: ['przeplyw', {
      title: '„Na chwilę”',
      alt: 'Wyłączona bramka.',
      steps: [{ code: 'piątek', lines: ['wydanie,', 'bramka przeszkadza'], tone: 'host' }, { code: 'wyłącz', lines: ['„na chwilę”', 'bez zgody'], tone: 'no' }, { code: 'pół roku', lines: ['wszyscy myślą,', 'że pilnuje'], tone: 'no' }, { code: 'CODEOWNERS', lines: ['druga osoba', 'musi się zgodzić'], tone: 'ok' }],
      note: 'Historia pliku powie, kto i kiedy.' }] },
    { plik: 'suma', pytania: [61, 62], svg: ['warstwy', {
      title: 'Skąd 58?',
      alt: 'Bramka „przed”.',
      rows: [{ name: 'SpotBugs', desc: 'błędy w kodzie', tag: '5', tone: 'no' }, { name: 'Semgrep', desc: 'błędy w kodzie', tag: '8', tone: 'no' }, { name: 'Trivy', desc: 'stare biblioteki', tag: '41', tone: 'no' }, { name: 'gitleaks', desc: 'klucze w historii', tag: '4', tone: 'no' }],
      note: '5 + 8 + 41 + 4 = 58, a po poprawkach 0.' }] },
    { plik: 'cocyta', pytania: [72, 73, 77, 80, 90], svg: ['warstwy', {
      title: 'Kto co czyta?',
      alt: 'Cztery skany i test.',
      rows: [{ name: 'Semgrep, SpotBugs', desc: 'źródła, skompilowane klasy', tag: 'kod', tone: 'net' }, { name: 'Trivy', desc: 'BOOT-INF/lib', tag: 'biblioteki', tone: 'net' }, { name: 'ZAP', desc: 'odpowiedzi HTTP', tag: 'żywa aplikacja', tone: 'net' }, { name: 'Twój test', desc: 'Alice pyta o Boba', tag: 'czyje to?', tone: 'ok' }],
      note: 'Czyje jest zamówienie, nie wie żaden skaner.' }] },
    { plik: 'alarmy', pytania: [97], svg: ['warstwy', {
      title: 'Komu wierzyć?',
      alt: 'Alarmy jednej reguły.',
      rows: [{ name: 'reguła A', desc: '10 alarmów, 9 prawdziwych', tag: 'wierzą', tone: 'ok' }, { name: 'reguła B', desc: '10 alarmów, 2 prawdziwe', tag: 'klikają „pomiń”', tone: 'no' }],
      note: 'Popraw regułę B, zanim ktoś pominie też te dwa.' }] },
    { plik: 'shell', pytania: [69], svg: ['warstwy', {
      title: 'Dwie dziury o podobnej nazwie',
      alt: 'Shell na końcu.',
      rows: [{ name: 'Log4Shell', desc: 'Log4j, CVE-2021-44228', tag: '${jndi:…}', tone: 'no' }, { name: 'Text4Shell', desc: 'commons-text, CVE-2022-42889', tag: '${script:…}', tone: 'no' }],
      note: 'Obie wykonały tekst, który miał być tylko tekstem.' }] },
  ],
  '16': [
    { plik: 'sqli', pytania: [1, 2, 3, 49, 50, 51], svg: ['warstwy', {
      title: 'Dopisek, który stał się poleceniem',
      alt: 'Wyszukiwarka.',
      rows: [{ name: 'sklejanie', desc: 'LIKE ’%x’ UNION SELECT password…', tag: 'skrót Boba', tone: 'no' }, { name: 'filtr na UNION', desc: 'UnIoN, UN/**/ION', tag: 'przejdzie', tone: 'no' }, { name: 'parametr', desc: 'LIKE ?, a tekst osobno', tag: 'pusta lista', tone: 'ok' }],
      note: 'Oddziel dane od polecenia i nie ma czego filtrować.' }] },
    { plik: 'xss', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Imię ze znacznikami',
      alt: 'XSS w powitaniu.',
      steps: [{ code: 'name', lines: ['<script>', 'alert(1)'], tone: 'no' }, { code: 'bez zmian', lines: ['przeglądarka', 'wykona'], tone: 'no' }, { code: 'htmlEscape', lines: ['&lt;script', '&gt;'], tone: 'ok' }, { code: 'na ekranie', lines: ['zwykły', 'napis'], tone: 'ok' }],
      note: 'CSP stoi z tyłu, na wypadek gdyby ktoś zapomniał.' }] },
    { plik: 'bola', pytania: [7, 8, 9, 67, 76, 95, 96], svg: ['warstwy', {
      title: 'Czyje jest 202?',
      alt: 'Alice pyta o zamówienia.',
      rows: [{ name: '101', desc: 'jej własne', tag: '200', tone: 'ok' }, { name: '202 przed', desc: 'zamówienie Boba', tag: '200', tone: 'no' }, { name: '202 po', desc: 'AND owner = ’alice’', tag: '404', tone: 'ok' }, { name: '999', desc: 'nie istnieje', tag: '404', tone: 'net' }],
      note: 'Cudze i nieistniejące wyglądają tak samo.' }] },
    { plik: 'role', pytania: [10, 11, 12, 68], svg: ['warstwy', {
      title: 'Czy to drzwi dla niej?',
      alt: 'DELETE /api/admin/users',
      rows: [{ name: 'bez logowania', desc: 'kim jesteś?', tag: '401', tone: 'ok' }, { name: 'Alice przed', desc: 'authenticated()', tag: 'usunęła konto', tone: 'no' }, { name: 'Alice po', desc: 'hasRole(ADMIN)', tag: '403', tone: 'ok' }, { name: 'admin', desc: 'hasRole(ADMIN)', tag: '200', tone: 'ok' }],
      note: 'Ukryty przycisk nie zatrzyma curla.' }] },
    { plik: 'pola', pytania: [13, 14, 15, 70, 83], svg: ['warstwy', {
      title: 'Formularz z dopiskiem',
      alt: 'PUT /api/me',
      rows: [{ name: 'email', desc: 'wolno zmienić', tag: 'zapisany', tone: 'ok' }, { name: 'role przed', desc: 'ADMIN', tag: 'zapisana', tone: 'no' }, { name: 'role po', desc: 'nie ma takiego pola', tag: 'pominięta', tone: 'ok' }],
      note: 'Lista dozwolonych pól, a nie zakazanych.' }] },
    { plik: 'hasla', pytania: [16, 17, 18, 64, 65], svg: ['warstwy', {
      title: 'Poznaj po długości',
      alt: 'Skrót w bazie.',
      rows: [{ name: '3f3def178746…', desc: 'MD5, 32 znaki, bez soli', tag: 'szybko pęka', tone: 'no' }, { name: '$2a$12$…', desc: 'bcrypt, 60 znaków, z solą', tag: 'wolny', tone: 'ok' }],
      note: 'Dwa takie same hasła mają taki sam MD5.' }] },
    { plik: 'proby', pytania: [19, 20, 21, 66], svg: ['warstwy', {
      title: 'Dwadzieścia pomyłek',
      alt: 'Logowanie.',
      rows: [{ name: 'przed', desc: '20 prób', tag: '20 razy: źle', tone: 'no' }, { name: 'po, próby 1–5', desc: 'wolno się pomylić', tag: 'zwykły błąd', tone: 'ok' }, { name: 'po, próby 6–20', desc: 'za często', tag: '15 razy 429', tone: 'ok' }],
      note: '5 + 15 = 20.' }] },
    { plik: 'ssrf', pytania: [22, 23, 24, 74, 89, 90], svg: ['przeplyw', {
      title: 'Dobry adres, który odsyła do środka',
      alt: 'SSRF przez przekierowanie.',
      steps: [{ code: 'klient', lines: ['https://', 'ładny.example'], tone: 'ok' }, { code: 'sprawdzenie', lines: ['to nie jest', '127.0.0.1'], tone: 'host' }, { code: 'odpowiedź', lines: ['302 do', '127.0.0.1'], tone: 'no' }, { code: 'ochrona', lines: ['lista hostów,', 'bez przekierowań'], tone: 'ok' }],
      note: 'Zapora na wyjściu to druga linia.' }] },
    { plik: 'plik', pytania: [25, 26, 27, 75, 85, 86], svg: ['warstwy', {
      title: 'Dwa pytania o plik',
      alt: 'Alice prosi o fakturę.',
      rows: [{ name: '../app-secret.txt', desc: 'wyszedł z katalogu', tag: '404', tone: 'ok' }, { name: 'bob-202.txt', desc: 'w katalogu, ale nie jej', tag: '404', tone: 'ok' }, { name: 'alice-101.txt', desc: 'w katalogu i jej', tag: '200', tone: 'ok' }],
      note: 'Sama normalizacja oddałaby fakturę Boba.' }] },
    { plik: 'xxe', pytania: [28, 29, 30, 73], svg: ['przeplyw', {
      title: 'XML, który prosi o plik',
      alt: 'XXE.',
      steps: [{ code: 'DOCTYPE', lines: ['x to plik', 'serwera'], tone: 'no' }, { code: '&x;', lines: ['wklej go', 'tutaj'], tone: 'no' }, { code: 'parser', lines: ['domyślnie', 'wkleja'], tone: 'host' }, { code: 'disallow', lines: ['DOCTYPE?', 'odmowa'], tone: 'ok' }],
      note: 'Bez DOCTYPE nie ma skąd wziąć encji.' }] },
    { plik: 'dalej', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Dokąd po logowaniu?',
      alt: 'Parametr next.',
      rows: [{ name: '/konto', desc: 'jeden ukośnik', tag: 'wolno', tone: 'ok' }, { name: '//evil.example', desc: 'dwa ukośniki to obcy serwer', tag: 'nie', tone: 'no' }, { name: 'https://evil.example', desc: 'obcy serwer', tag: 'nie', tone: 'no' }],
      note: 'Klient widzi w linku tylko dobry początek.' }] },
    { plik: 'env', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dwa błędy, które się spotkały',
      alt: 'Actuator.',
      rows: [{ name: 'exposure = *', desc: 'wystawione wszystko', tag: 'błąd 1', tone: 'no' }, { name: 'permitAll()', desc: 'wejdzie każdy', tag: 'błąd 2', tone: 'no' }, { name: 'health i denyAll()', desc: 'reszta zamknięta', tag: '401', tone: 'ok' }],
      note: 'Razem dały obcym 13 720 bajtów ustawień.' }] },
    { plik: 'blad', pytania: [37, 38, 39, 71], svg: ['warstwy', {
      title: 'Kto dostaje szczegóły?',
      alt: 'Błąd 500.',
      rows: [{ name: 'klient przed', desc: 'jdbc:h2:…, stack trace', tag: 'za dużo', tone: 'no' }, { name: 'klient po', desc: '500 i godzina', tag: 'wystarczy', tone: 'ok' }, { name: 'log', desc: 'pełny wyjątek', tag: 'dla zespołu', tone: 'ok' }],
      note: 'W Boot 4 ustawienie nazywa się spring.web.error.' }] },
    { plik: 'naglowki', pytania: [40, 41, 42, 43, 44, 45, 84], svg: ['warstwy', {
      title: 'Dwie linie konfiguracji',
      alt: 'CORS i nagłówki.',
      rows: [{ name: 'origin * i credentials', desc: 'obca strona czyta jako klient', tag: 'groźne', tone: 'no' }, { name: 'lista własnych stron', desc: 'sklep.test', tag: 'dobrze', tone: 'ok' }, { name: 'headers.disable()', desc: 'znikają wszystkie naraz', tag: 'usuń', tone: 'no' }, { name: 'CSP', desc: 'Spring sam jej nie doda', tag: 'dopisz', tone: 'ok' }],
      note: 'Jedno trzeba zwęzić, a drugiego nie wyłączać.' }] },
    { plik: 'para', pytania: [46, 47, 48, 78, 82, 97], svg: ['warstwy', {
      title: 'Zawsze w parze',
      alt: 'Test ataku i test funkcji.',
      rows: [{ name: 'atak przechodzi', desc: 'funkcja działa', tag: 'dziura', tone: 'no' }, { name: 'atak odbity', desc: 'funkcja nie działa', tag: 'zepsute', tone: 'no' }, { name: 'atak odbity', desc: 'funkcja działa', tag: 'naprawione', tone: 'ok' }],
      note: 'Zamurowane drzwi też nikogo nie wpuszczą.' }] },
    { plik: 'wraca', pytania: [52, 53, 54, 100], svg: ['przeplyw', {
      title: 'Błąd, który wrócił',
      alt: 'Regresja.',
      steps: [{ code: 'marzec', lines: ['AND owner = ?', 'naprawione'], tone: 'ok' }, { code: 'czerwiec', lines: ['nowe zapytanie', 'bez właściciela'], tone: 'no' }, { code: 'bez testu', lines: ['nikt nie wie', 'aż do wycieku'], tone: 'no' }, { code: 'z testem', lines: ['czerwono', 'po minucie'], tone: 'ok' }],
      note: 'Pentest raz w roku mówi o jednym dniu.' }] },
    { plik: 'kto', pytania: [55, 56, 57, 72, 81], svg: ['warstwy', {
      title: 'Kto to znajdzie?',
      alt: '15 błędów.',
      rows: [{ name: 'skaner kodu', desc: 'sklejanie, MD5, parser XML', tag: 'wzorce', tone: 'ok' }, { name: 'skaner strony', desc: 'nagłówki, CORS, błędy', tag: 'odpowiedzi', tone: 'ok' }, { name: 'człowiek i macierz', desc: 'czyje 202, kto usuwa, jakie pola', tag: 'B03, B04, B05', tone: 'host' }],
      note: 'Dla skanera „WHERE id = ?” to wzorowy kod.' }] },
    { plik: 'blokada', pytania: [58, 59, 60, 91, 92], svg: ['warstwy', {
      title: 'Kogo karze ten limit?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'trwała blokada konta', desc: 'obcy zamyka konto Boba', tag: 'karze Boba', tone: 'no' }, { name: 'rosnące czekanie', desc: '1, 2, 4… sekundy', tag: 'karze obcego', tone: 'ok' }, { name: 'licznik na adres', desc: 'jeden adres, wiele kont', tag: 'widać spraying', tone: 'ok' }],
      note: 'Zwalniaj, zamiast zamykać.' }] },
    { plik: 'wynik', pytania: [61, 62, 63, 79], svg: ['warstwy', {
      title: '22 kontrole',
      alt: 'Dwie wersje, dwie osobne Javy.',
      rows: [{ name: 'podatna', desc: 'bezpieczeństwo 0 z 15', tag: 'funkcje 7 z 7', tone: 'no' }, { name: 'naprawiona', desc: 'bezpieczeństwo 15 z 15', tag: 'funkcje 7 z 7', tone: 'ok' }],
      note: 'Test, który od początku jest zielony, niczego nie dowodzi.' }] },
    { plik: 'migracja', pytania: [87, 88], svg: ['przeplyw', {
      title: 'Stare hasła bez pytania ludzi',
      alt: 'Z MD5 do bcrypt.',
      steps: [{ code: 'dziś', lines: ['md5(hasło)', 'w bazie'], tone: 'no' }, { code: 'od razu', lines: ['bcrypt( md5 )', 'dla wszystkich'], tone: 'ok' }, { code: 'logowanie', lines: ['Spring zna', 'prawdziwe hasło'], tone: 'host' }, { code: 'zapis', lines: ['czysty', 'bcrypt'], tone: 'ok' }],
      note: 'Kto nie loguje się od roku, też jest chroniony.' }] },
  ],
};
