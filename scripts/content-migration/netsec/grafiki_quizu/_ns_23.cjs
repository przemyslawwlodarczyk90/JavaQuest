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
};
