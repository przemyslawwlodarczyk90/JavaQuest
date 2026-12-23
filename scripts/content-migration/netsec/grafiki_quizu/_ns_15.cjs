module.exports = {
  '01': [
    { plik: 'cia', pytania: [4, 7, 61, 62, 72], svg: ['warstwy', {
      title: 'Trzy pytania po incydencie',
      alt: 'Panel faktur, jeden dzień.',
      rows: [{ name: 'ktoś zobaczył?', desc: 'faktura A u klienta B', tag: 'poufność', tone: 'no' }, { name: 'coś się zmieniło?', desc: 'inna kwota, brak śladu', tag: 'integralność', tone: 'no' }, { name: 'nie działa?', desc: 'dwie godziny przerwy', tag: 'dostępność', tone: 'no' }],
      note: 'Każde z nich naprawia się inaczej.' }] },
    { plik: 'idor', pytania: [1, 2, 3, 74], svg: ['przeplyw', {
      title: 'Zalogowany, ale nie u siebie',
      alt: 'Klient B zmienia numer w adresie.',
      steps: [{ code: 'klient B', lines: ['faktura', 'nr 18'], tone: 'net' }, { code: 'logowanie', lines: ['hasło', 'poprawne'], tone: 'ok' }, { code: 'czyja to?', lines: ['nikt nie', 'zapytał'], tone: 'no' }, { code: 'odpowiedź', lines: ['faktura', 'klienta A'], tone: 'no' }],
      note: 'Brakuje jednego porównania: organizacja z organizacją.' }] },
    { plik: 'pula', pytania: [8, 9], svg: ['warstwy', {
      title: 'Co pomaga, gdy pula jest pusta?',
      alt: '20 połączeń, wszystkie zajęte.',
      rows: [{ name: 'restart', desc: 'zwalnia na chwilę', tag: 'wróci', tone: 'no' }, { name: 'większa pula', desc: 'zapełni się później', tag: 'wróci', tone: 'host' }, { name: 'limit czasu', desc: 'oddaje połączenie', tag: 'działa', tone: 'ok' }],
      note: 'Najpierw sprawdź, które zapytanie je trzyma.' }] },
    { plik: 'sod', pytania: [10, 11, 12, 68, 78, 90, 94], svg: ['warstwy', {
      title: 'Kto może zrobić oba kroki?',
      alt: 'Dostawca i przelew.',
      rows: [{ name: 'piotr', desc: 'tworzy', tag: 'jeden krok', tone: 'ok' }, { name: 'kasia', desc: 'zatwierdza', tag: 'jeden krok', tone: 'ok' }, { name: 'eva', desc: 'tworzy i zatwierdza', tag: 'oba kroki', tone: 'no' }],
      note: 'Każda z ról osobno wygląda normalnie.' }] },
    { plik: 'audytor', pytania: [13, 14, 15, 87, 88], svg: ['warstwy', {
      title: 'Co wolno audytorowi?',
      alt: 'Konto jana.',
      rows: [{ name: 'czytać dziennik', desc: 'jest reguła', tag: 'allow', tone: 'ok' }, { name: 'czytać zgłoszenia', desc: 'jest reguła, własna organizacja', tag: 'allow', tone: 'ok' }, { name: 'zmieniać zgłoszenia', desc: 'nie ma reguły', tag: 'deny', tone: 'no' }],
      note: 'Kto ocenia, ten nie poprawia.' }] },
    { plik: 'raporty', pytania: [16, 17, 18, 91], svg: ['warstwy', {
      title: 'Konto raportów przejęte',
      alt: 'Co zobaczy atakujący?',
      rows: [{ name: 'dostęp do całej bazy', desc: 'płace, klienci, faktury', tag: 'wszystko', tone: 'no' }, { name: 'dostęp do widoków', desc: 'kilka zestawień', tag: 'niewiele', tone: 'ok' }],
      note: 'Mocne hasło nie zmniejszy tej listy.' }] },
    { plik: 'pola', pytania: [19, 20, 21, 95, 96], svg: ['warstwy', {
      title: 'Pięć pól zdarzenia',
      alt: 'Zdarzenie #4: nieudane logowanie.',
      rows: [{ name: 'kto', desc: 'puste', tag: 'brak', tone: 'no' }, { name: 'co', desc: 'logowanie', tag: 'jest', tone: 'ok' }, { name: 'kiedy', desc: 'godzina', tag: 'jest', tone: 'ok' }, { name: 'skąd', desc: '203.0.113.9', tag: 'jest', tone: 'ok' }, { name: 'wynik', desc: 'odmowa', tag: 'jest', tone: 'ok' }],
      note: 'Jedno puste pole wystarczy, żeby zgubić trop.' }] },
    { plik: 'zgadywanie', pytania: [22, 23, 24], svg: ['warstwy', {
      title: '100 nieudanych logowań',
      alt: 'Co widać, gdy jest nazwa?',
      rows: [{ name: '100 razy „ola”', desc: 'zgadywanie jednego hasła', tag: 'chroń konto', tone: 'no' }, { name: '100 różnych nazw', desc: 'jedno hasło na wszystkich', tag: 'chroń system', tone: 'no' }, { name: '100 razy puste', desc: 'nie wiadomo', tag: 'zgaduj', tone: 'host' }],
      note: 'Zapisuj nazwę, a hasła nigdy.' }] },
    { plik: 'lancuch', pytania: [25, 26, 27, 75, 79, 97, 98], svg: ['przeplyw', {
      title: 'Zmiana wpisu #3',
      alt: 'Każdy wpis ma skrót poprzedniego.',
      steps: [{ code: '#2', lines: ['skrót', 'zgodny'], tone: 'ok' }, { code: '#3', lines: ['allow', 'na deny'], tone: 'no' }, { code: '#4', lines: ['stary skrót', 'nie pasuje'], tone: 'no' }, { code: 'SIEM', lines: ['ma kopię', 'skrótów'], tone: 'ok' }],
      note: 'Bez kopii ktoś przeliczy cały łańcuch od nowa.' }] },
    { plik: 'wspolne', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto usunął dane?',
      alt: 'Dziennik, godzina 14:02.',
      rows: [{ name: 'admin', desc: 'pięć osób zna hasło', tag: 'nie wiadomo', tone: 'no' }, { name: 'ola.admin', desc: 'jedna osoba', tag: 'wiadomo', tone: 'ok' }],
      note: 'Mocniejsze hasło tego nie zmieni.' }] },
    { plik: 'failsecure', pytania: [31, 32, 33, 67], svg: ['warstwy', {
      title: 'Serwis uprawnień milczy',
      alt: 'Co robi aplikacja?',
      rows: [{ name: 'przelew', desc: 'wpuszcza wszystkich', tag: 'źle', tone: 'no' }, { name: 'przelew', desc: 'wstrzymany', tag: 'dobrze', tone: 'ok' }, { name: 'publiczny katalog', desc: 'działa dalej', tag: 'dobrze', tone: 'ok' }],
      note: 'Cisza to nie zgoda.' }] },
    { plik: 'mover', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Trzy działy w pięć lat',
      alt: 'Uprawnienia jednej osoby.',
      rows: [{ name: 'płace', desc: 'stary dział', tag: 'odbierz', tone: 'no' }, { name: 'zakupy', desc: 'stary dział', tag: 'odbierz', tone: 'no' }, { name: 'sprzedaż', desc: 'obecny dział', tag: 'zostaw', tone: 'ok' }],
      note: 'Zmiana działu to też odbieranie.' }] },
    { plik: 'nieuzywane', pytania: [37, 38, 39, 80, 93], svg: ['warstwy', {
      title: '9 uprawnień, 90 dni',
      alt: '2 : 9 = 22,2%.',
      rows: [{ name: '7 używanych', desc: 'potrzebne do pracy', tag: 'zostaw', tone: 'ok' }, { name: 'jan: read:audit', desc: 'nieużywane', tag: 'zapytaj', tone: 'host' }, { name: 'eva: approve:payment', desc: 'nieużywane', tag: 'zapytaj', tone: 'host' }],
      note: 'Odbierz albo zapisz, po co zostaje.' }] },
    { plik: 'webhook', pytania: [40, 41, 42, 73], svg: ['warstwy', {
      title: 'Czy to na pewno partner?',
      alt: 'Przyszła wiadomość.',
      rows: [{ name: 'HTTPS', desc: 'chroni w drodze', tag: 'nie mówi, kto', tone: 'host' }, { name: 'HMAC', desc: 'nadawca zna klucz', tag: 'treść bez zmian', tone: 'ok' }, { name: 'znacznik czasu', desc: 'nie starsza niż 5 min', tag: 'nie powtórzona', tone: 'ok' }],
      note: 'Potrzebujesz wszystkich trzech.' }] },
    { plik: 'dowod', pytania: [43, 44, 45, 63], svg: ['warstwy', {
      title: '„To nie ja zatwierdzałem”',
      alt: 'Czym potwierdzono płatność?',
      rows: [{ name: 'hasło', desc: 'mógł je znać ktoś inny', tag: 'słaby dowód', tone: 'no' }, { name: 'HMAC', desc: 'klucz mają obie strony', tag: 'słaby dowód', tone: 'host' }, { name: 'własny klucz', desc: 'ma go jedna osoba', tag: 'mocny dowód', tone: 'ok' }],
      note: 'Dowód musi wskazywać jedną osobę.' }] },
    { plik: 'tls', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co jest wolne w TLS?',
      alt: 'Sto zapytań do bazy.',
      rows: [{ name: '100 połączeń', desc: '100 powitań TLS', tag: 'wolno', tone: 'no' }, { name: 'pula', desc: '1 powitanie na połączenie', tag: 'szybko', tone: 'ok' }, { name: 'bez TLS', desc: 'dane widać w sieci', tag: 'szybko, źle', tone: 'no' }],
      note: 'Nie trzeba wybierać między tymi dwoma.' }] },
    { plik: 'status', pytania: [49, 50, 51, 83, 84], svg: ['warstwy', {
      title: 'Awaria platformy',
      alt: 'Czy strona statusu działa?',
      rows: [{ name: 'na tej samej platformie', desc: 'pada razem z nią', tag: 'cisza', tone: 'no' }, { name: 'u innego dostawcy', desc: 'zwykłe pliki', tag: 'informuje', tone: 'ok' }],
      note: 'Wystarczy jedna wspólna zależność, żeby padły razem.' }] },
    { plik: 'kopia', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy mamy kopię?',
      alt: 'Co naprawdę wiesz?',
      rows: [{ name: '„kopia wykonana”', desc: 'coś zapisano', tag: 'nie wiadomo', tone: 'host' }, { name: 'próba odtworzenia', desc: 'dane są, trwało 40 min', tag: 'wiadomo', tone: 'ok' }],
      note: 'Sprawdź to, zanim będzie potrzebna.' }] },
    { plik: 'zasob', pytania: [55, 56, 57, 58, 59, 60, 69, 85, 86], svg: ['warstwy', {
      title: 'Rola to połowa pytania',
      alt: 'ola jest agentem w t1.',
      rows: [{ name: 'zgłoszenie oli, t1', desc: 'jej i u niej', tag: 'allow', tone: 'ok' }, { name: 'zgłoszenie marka, t1', desc: 'nie jej', tag: 'deny', tone: 'no' }, { name: 'zgłoszenie z t2', desc: 'inna organizacja', tag: 'deny', tone: 'no' }],
      note: 'Reguła musi zajrzeć do samego zgłoszenia.' }] },
    { plik: 'aaa', pytania: [64, 65, 70, 99, 100], svg: ['przeplyw', {
      title: 'Trzy A po kolei',
      alt: 'ola zmienia zgłoszenie 4411.',
      steps: [{ code: 'kim jesteś?', lines: ['hasło', 'i TOTP'], tone: 'net' }, { code: 'czy wolno?', lines: ['to jej', 'zgłoszenie'], tone: 'ok' }, { code: 'zmiana', lines: ['zapisana', 'w bazie'], tone: 'ok' }, { code: 'co zrobiono?', lines: ['wpis', 'w SIEM'], tone: 'host' }],
      note: 'Pierwsze pytanie zadajesz raz, drugie za każdym razem.' }] },
    { plik: 'fips', pytania: [66, 76, 81, 82], svg: ['warstwy', {
      title: 'Jedna ocena z trzech',
      alt: 'Bierzemy najwyższą.',
      rows: [{ name: 'panel faktur', desc: 'C średni, I wysoki, A średni', tag: 'wysoki', tone: 'no' }, { name: 'dziennik', desc: 'C średni, I wysoki, A niski', tag: 'wysoki', tone: 'no' }, { name: 'strona statusu', desc: 'C niski, I niski, A średni', tag: 'średni', tone: 'host' }],
      note: 'W FIPS 199 „średni” nazywa się „umiarkowany”.' }] },
    { plik: 'dziewiec', pytania: [77, 89, 92], svg: ['warstwy', {
      title: 'Dziewięć żądań',
      alt: 'Co odpowiedział system?',
      rows: [{ name: 'jest reguła i warunek', desc: 'ola, jan, kasia, raporty', tag: '4 allow', tone: 'ok' }, { name: 'warunek niespełniony', desc: 'ola 2 razy, eva', tag: '3 deny', tone: 'no' }, { name: 'nie ma reguły', desc: 'jan, raporty', tag: '2 deny', tone: 'no' }],
      note: 'Brak reguły też jest odmową.' }] },
    { plik: 'kerckhoffs', pytania: [71], svg: ['warstwy', {
      title: 'Co wyciekło?',
      alt: 'Co trzeba wymienić?',
      rows: [{ name: 'klucz', desc: 'wygeneruj nowy', tag: 'minuty', tone: 'ok' }, { name: 'tajny algorytm', desc: 'przepisz cały system', tag: 'miesiące', tone: 'no' }],
      note: 'Dlatego tajny ma być tylko klucz.' }] },
  ],
};
