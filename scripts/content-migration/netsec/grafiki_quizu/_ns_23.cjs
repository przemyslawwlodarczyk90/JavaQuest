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
};
