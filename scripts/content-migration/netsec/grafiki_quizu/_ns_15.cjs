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
  '02': [
    { plik: 'mapa', pytania: [1, 2, 3, 31, 32, 33, 77, 85, 86], svg: ['warstwy', {
      title: 'Gdzie nikt nie patrzy?',
      alt: 'Etapy ataku na Atlas.',
      rows: [{ name: 'wejście', desc: 'blokada i alarm', tag: 'widać', tone: 'ok' }, { name: 'wykonanie', desc: 'blokada i alarm', tag: 'widać', tone: 'ok' }, { name: 'ruch boczny', desc: 'tylko blokada', tag: 'nie widać', tone: 'no' }, { name: 'wyciek', desc: 'tylko blokada', tag: 'nie widać', tone: 'no' }, { name: 'wpływ', desc: 'kopie', tag: 'da się wrócić', tone: 'host' }],
      note: 'Tu atak może trwać tygodniami.' }] },
    { plik: 'kamera', pytania: [4, 5, 6, 64], svg: ['warstwy', {
      title: 'Co zatrzyma intruza?',
      alt: 'Drzwi serwerowni.',
      rows: [{ name: 'tabliczka', desc: 'zniechęca', tag: 'nie zatrzyma', tone: 'host' }, { name: 'kamera', desc: 'nagrywa', tag: 'nie zatrzyma', tone: 'host' }, { name: 'zamek z czytnikiem', desc: 'nie otwiera się', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Nagranie pomaga dopiero po fakcie.' }] },
    { plik: 'kompens', pytania: [7, 8, 9, 67, 97], svg: ['warstwy', {
      title: 'Ktoś zna już hasło',
      alt: 'Stary system bez MFA. Co go zatrzyma?',
      rows: [{ name: 'szkolenie', desc: 'hasło i tak wyciekło', tag: 'wejdzie', tone: 'no' }, { name: 'hasło 16 znaków', desc: 'hasło i tak wyciekło', tag: 'wejdzie', tone: 'no' }, { name: 'host z MFA po drodze', desc: 'brakuje drugiego składnika', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Zastępstwo musi chronić przed tym samym.' }] },
    { plik: 'ransom', pytania: [10, 11, 12, 95, 96, 100], svg: ['warstwy', {
      title: '40 minut na uratowanie plików',
      alt: 'Wykrycie trwa 12 minut.',
      rows: [{ name: 'człowiek', desc: '12 + 35 = 47 min', tag: 'brakuje 7', tone: 'no' }, { name: 'automat', desc: '12 + 3 = 15 min', tag: 'zapas 25', tone: 'ok' }],
      note: 'Wykrycie jest to samo, zmieniła się tylko reakcja.' }] },
    { plik: 'admin', pytania: [13, 14, 15, 78, 93, 94], svg: ['warstwy', {
      title: 'Hasło wyciekło. Ile mamy czasu?',
      alt: 'P = 20, D = 45, R = 30 minut.',
      rows: [{ name: 'P: hasło trzyma', desc: 'MFA wydłuża', tag: '20 min', tone: 'host' }, { name: 'D: wykrycie', desc: 'szybki alert skraca', tag: '45 min', tone: 'no' }, { name: 'R: reakcja', desc: 'automat skraca', tag: '30 min', tone: 'no' }],
      note: '45 + 30 − 20 = 55 minut dla napastnika.' }] },
    { plik: 'usb', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Zakaz pendrive’ów',
      alt: 'Co się stanie po podłączeniu?',
      rows: [{ name: 'sama polityka', desc: 'komputer go otwiera', tag: 'działa', tone: 'no' }, { name: 'polityka i blokada', desc: 'komputer go odrzuca', tag: 'nie działa', tone: 'ok' }, { name: 'zgoda na wniosek', desc: 'ten jeden pendrive', tag: 'działa', tone: 'ok' }],
      note: 'Daj ludziom drogę do wyjątku.' }] },
    { plik: 'siem', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Alarm bez czytelnika',
      alt: 'SIEM w jeden dzień.',
      steps: [{ code: '3000', lines: ['alertów', 'wysłano'], tone: 'host' }, { code: '12', lines: ['ktoś', 'otworzył'], tone: 'no' }, { code: 'ważny', lines: ['był wśród', 'reszty'], tone: 'no' }, { code: '30', lines: ['po strojeniu', 'da się czytać'], tone: 'ok' }],
      note: 'Najpierw mniej, potem dyżur.' }] },
    { plik: 'kopie', pytania: [22, 23, 24, 66], svg: ['warstwy', {
      title: 'Do czego sięga ransomware?',
      alt: 'Ma konto administratora domeny.',
      rows: [{ name: 'pliki', desc: 'może zmienić', tag: 'zaszyfrowane', tone: 'no' }, { name: 'kopia na udziale', desc: 'może zmienić', tag: 'zaszyfrowana', tone: 'no' }, { name: 'kopia niezmienialna', desc: 'nikt nie może zmienić', tag: 'cała', tone: 'ok' }],
      note: 'I raz na jakiś czas ją odtwórz.' }] },
    { plik: 'silnik', pytania: [25, 26, 27, 80], svg: ['warstwy', {
      title: 'Nowy wirus, dwie warstwy',
      alt: 'Czy druga złapie to, co minęło pierwszą?',
      rows: [{ name: 'sygnatury i sygnatury', desc: 'ten sam silnik', tag: 'przejdzie obie', tone: 'no' }, { name: 'sygnatury i zachowanie', desc: 'patrzą na co innego', tag: 'druga złapie', tone: 'ok' }],
      note: 'Licz sposoby, a nie nazwy produktów.' }] },
    { plik: 'dlp', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '40 GB wychodzi w nocy',
      alt: 'Kto to zauważy?',
      rows: [{ name: 'DLP, wzorce', desc: 'szuka numerów kart', tag: 'cisza', tone: 'no' }, { name: 'ilość', desc: 'zwykle 200 MB', tag: 'alarm', tone: 'ok' }, { name: 'adres', desc: 'nigdy tam nie wysyłano', tag: 'alarm', tone: 'ok' }],
      note: 'Nie trzeba wiedzieć, co jest w środku.' }] },
    { plik: 'papier', pytania: [37, 38, 39, 43, 44, 45], svg: ['warstwy', {
      title: 'Napisane czy zrobione?',
      alt: 'O co poprosić?',
      rows: [{ name: 'polityka przeglądu', desc: 'dokument', tag: 'to za mało', tone: 'no' }, { name: 'protokół z marca', desc: 'data i nazwisko', tag: 'dowód', tone: 'ok' }, { name: 'procedura IR', desc: 'dokument', tag: 'to za mało', tone: 'no' }, { name: 'ćwiczenie', desc: 'kto odłącza system?', tag: 'dowód', tone: 'ok' }],
      note: 'Papier mówi „trzeba”, dowód mówi „było”.' }] },
    { plik: 'ekran', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dwie drogi do serwera',
      alt: 'Cel jest ten sam.',
      rows: [{ name: 'drzwi serwerowni', desc: 'czytnik kart', tag: 'zamknięte', tone: 'ok' }, { name: 'biurko administratora', desc: 'ekran bez blokady', tag: 'otwarte', tone: 'no' }],
      note: 'Napastnik wybierze drugą.' }] },
    { plik: 'baner', pytania: [28, 29, 30, 46, 47, 48], svg: ['warstwy', {
      title: '„Dostęp monitorowany”',
      alt: 'Co robi ten napis?',
      rows: [{ name: 'zatrzymuje?', desc: 'kliknij dalej i jesteś', tag: 'nie', tone: 'no' }, { name: 'zniechęca?', desc: 'część osób', tag: 'tak', tone: 'ok' }, { name: 'uprzedza?', desc: 'nikt nie powie „nie wiedziałem”', tag: 'tak', tone: 'ok' }],
      note: 'To za mało, żeby nazwać go blokadą.' }] },
    { plik: 'wyjatek', pytania: [49, 50, 51, 98], svg: ['warstwy', {
      title: 'Cztery pola wyjątku',
      alt: 'Stary system bez MFA.',
      rows: [{ name: 'ryzyko', desc: 'ktoś użyje cudzego hasła', tag: 'po co', tone: 'net' }, { name: 'zamiast', desc: 'host z MFA', tag: 'co chroni', tone: 'ok' }, { name: 'właściciel', desc: 'jedna osoba', tag: 'kto', tone: 'net' }, { name: 'przegląd', desc: '30 czerwca', tag: 'do kiedy', tone: 'host' }],
      note: 'Bez daty tymczasowe zostaje na zawsze.' }] },
    { plik: 'tydzien', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Raport w poniedziałek',
      alt: 'Wyciek trwa godzinę.',
      steps: [{ code: 'środa', lines: ['14:00', 'start'], tone: 'no' }, { code: 'środa', lines: ['15:00', 'dane wyszły'], tone: 'no' }, { code: 'piątek', lines: ['nikt', 'nie wie'], tone: 'host' }, { code: 'poniedziałek', lines: ['raport:', 'był wyciek'], tone: 'host' }],
      note: 'Alert ma wyjść o 14:05.' }] },
    { plik: 'zysk', pytania: [55, 56, 57, 79, 88, 99], svg: ['warstwy', {
      title: 'Ile daje kolejna warstwa?',
      alt: 'Na 100 ataków.',
      rows: [{ name: 'bez warstw', desc: 'przechodzi', tag: '100', tone: 'no' }, { name: 'filtr 90%', desc: 'przechodzi', tag: '10', tone: 'host' }, { name: '+ aplikacje 60%', desc: 'przechodzą', tag: '4', tone: 'host' }, { name: '+ EDR 50%', desc: 'przechodzą', tag: '2', tone: 'ok' }, { name: '+ czwarta 50%', desc: 'przechodzi', tag: '1', tone: 'ok' }],
      note: 'Bez filtra poczty przeszłoby 20.' }] },
    { plik: 'wlasciciel', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto pilnuje filtra?',
      alt: 'Rok po wdrożeniu.',
      rows: [{ name: 'nikt', desc: 'ustawienia sprzed roku', tag: 'przestał pasować', tone: 'no' }, { name: '„dział IT”', desc: 'kogo zapytać?', tag: 'nie wiadomo', tone: 'host' }, { name: 'jedna osoba', desc: 'dowód co kwartał', tag: 'działa', tone: 'ok' }],
      note: 'Psuje się powoli i po cichu.' }] },
    { plik: 'kategorie', pytania: [61, 62, 63, 70, 81, 82], svg: ['warstwy', {
      title: 'Czym to działa?',
      alt: 'Cztery kategorie.',
      rows: [{ name: 'dokument', desc: 'polityka', tag: 'zarządcze', tone: 'net' }, { name: 'ludzie w pracy', desc: 'szkolenie, dyżur', tag: 'operacyjne', tone: 'host' }, { name: 'system', desc: 'zapora, MFA', tag: 'techniczne', tone: 'ok' }, { name: 'rzecz', desc: 'ogrodzenie, zamek', tag: 'fizyczne', tone: 'net' }],
      note: 'Kategoria to czym, a typ to po co.' }] },
    { plik: 'typy', pytania: [65, 68, 69], svg: ['warstwy', {
      title: 'Jeden EDR, trzy typy',
      alt: 'Co akurat robi?',
      rows: [{ name: 'zgłasza', desc: 'proces działa dalej', tag: 'detekcyjny', tone: 'net' }, { name: 'blokuje', desc: 'proces nie ruszył', tag: 'prewencyjny', tone: 'ok' }, { name: 'odcina komputer', desc: 'atak już trwa', tag: 'korygujący', tone: 'host' }],
      note: 'Nazwa narzędzia nie zdradza typu.' }] },
    { plik: 'drzwi', pytania: [71, 72, 91, 92], svg: ['warstwy', {
      title: 'Czy ochrona zdąży?',
      alt: 'Drzwi trzymają 15 minut.',
      rows: [{ name: 'alarm', desc: '2 min', tag: '2', tone: 'ok' }, { name: 'dojazd', desc: '10 min', tag: '12', tone: 'ok' }, { name: 'drzwi puszczają', desc: '15 min', tag: '15', tone: 'host' }],
      note: 'Zostają 3 minuty, więc E = −3.' }] },
    { plik: 'mnozenie', pytania: [73, 74, 87, 89, 90], svg: ['warstwy', {
      title: 'Mnoż to, co się nie udało',
      alt: 'Warstwy niezależne.',
      rows: [{ name: 'przejdzie', desc: '0,1 x 0,4 x 0,5', tag: '2%', tone: 'no' }, { name: 'nikt nie zauważy', desc: '0,7 x 0,3 x 0,6', tag: '12,6%', tone: 'no' }, { name: 'ktoś zauważy', desc: '1 − 0,126', tag: '87,4%', tone: 'ok' }, { name: 'przejdzie po cichu', desc: '0,02 x 0,126', tag: '0,252%', tone: 'ok' }],
      note: 'Dodawanie dałoby ponad 100%.' }] },
    { plik: 'macierz', pytania: [75, 76, 83, 84], svg: ['warstwy', {
      title: '16 zabezpieczeń Atlasu',
      alt: 'Policz wierszami albo kolumnami.',
      rows: [{ name: 'techniczne', desc: '6 blokad i 4 inne', tag: '10', tone: 'net' }, { name: 'fizyczne', desc: '1 blokada i 1 inne', tag: '2', tone: 'net' }, { name: 'operacyjne', desc: '0 blokad i 2 inne', tag: '2', tone: 'net' }, { name: 'zarządcze', desc: '0 blokad i 2 inne', tag: '2', tone: 'net' }],
      note: 'Razem 7 blokad i tylko 3 wykrywające.' }] },
  ],
  '03': [
    { plik: 'bucket', pytania: [1, 2, 3, 75, 81, 82], svg: ['warstwy', {
      title: 'Raporty dla partnera',
      alt: 'Kto może je pobrać?',
      rows: [{ name: 'odczyt publiczny', desc: 'każdy, kto zna adres', tag: '27', tone: 'no' }, { name: 'trudna nazwa', desc: 'każdy, kto zna adres', tag: '27', tone: 'no' }, { name: 'link na 15 minut', desc: 'ten, komu go dasz', tag: '9', tone: 'ok' }],
      note: 'I sprawdź w logach, kto już pobrał.' }] },
    { plik: 'actuator', pytania: [4, 5, 6, 71, 83, 84], svg: ['warstwy', {
      title: 'Dwa porty tej samej aplikacji',
      alt: 'Który jest groźniejszy?',
      rows: [{ name: '443, API', desc: '3 x 3 x 1, pyta o token', tag: '9', tone: 'ok' }, { name: '8081, Actuator', desc: '3 x 2 x 3, nie pyta o nic', tag: '18', tone: 'no' }],
      note: 'Actuator przenieś na port tylko wewnętrzny.' }] },
    { plik: 'jenkins', pytania: [7, 8, 9, 90], svg: ['przeplyw', {
      title: 'Kto znajdzie go pierwszy?',
      alt: 'Jenkins 2.150 z 2018 roku.',
      steps: [{ code: '2018', lines: ['ktoś go', 'postawił'], tone: 'host' }, { code: 'odszedł', lines: ['nikt nie', 'aktualizuje'], tone: 'no' }, { code: 'skaner', lines: ['szuka tej', 'wersji'], tone: 'no' }, { code: 'CMDB', lines: ['właściciel', 'albo koniec'], tone: 'ok' }],
      note: 'Skanera nie obchodzi, czyja to firma.' }] },
    { plik: 'mx', pytania: [10, 11, 12, 87, 88], svg: ['warstwy', {
      title: 'Czy to błąd?',
      alt: 'Port 25 nie pyta o hasło.',
      rows: [{ name: 'list do nas', desc: 'od każdego serwera', tag: 'tak ma być', tone: 'ok' }, { name: 'list do kogoś innego', desc: 'otwarty relay', tag: 'błąd', tone: 'no' }],
      note: 'Punkty mówią, co sprawdzić, a nie co zamknąć.' }] },
    { plik: 'ct', pytania: [13, 14, 15, 68], svg: ['przeplyw', {
      title: 'Certyfikat zdradza nazwę',
      alt: 'Rejestr jest publiczny.',
      steps: [{ code: 'zespół', lines: ['stawia', 'test-admin'], tone: 'host' }, { code: 'certyfikat', lines: ['trafia do', 'rejestru'], tone: 'net' }, { code: 'napastnik', lines: ['czyta', 'rejestr'], tone: 'no' }, { code: 'Ty', lines: ['masz alert', 'w tym dniu'], tone: 'ok' }],
      note: 'Kto pierwszy przeczyta, ten ma przewagę.' }] },
    { plik: 'insider', pytania: [16, 17, 18, 64, 100], svg: ['warstwy', {
      title: 'Eksport z bazy klientów',
      alt: 'Ten sam pracownik.',
      rows: [{ name: 'wtorek', desc: '200 rekordów', tag: 'jak zwykle', tone: 'ok' }, { name: 'ostatni piątek', desc: '50 000 rekordów', tag: 'alarm', tone: 'no' }],
      note: 'Wolno mu eksportować, więc patrz na ilość.' }] },
    { plik: 'skan', pytania: [19, 20, 21], svg: ['warstwy', {
      title: '10 000 prób na VPN',
      alt: 'Od czego zależy, co dalej?',
      rows: [{ name: 'wersja z dziurą', desc: 'jedna próba wystarczy', tag: 'łataj dziś', tone: 'no' }, { name: 'wersja załatana', desc: 'żadna nie zadziała', tag: 'to tylko szum', tone: 'ok' }],
      note: 'Blokowanie adresów nie ma końca.' }] },
    { plik: 'aktorzy', pytania: [22, 23, 25, 61, 62, 63, 93, 94, 95], svg: ['warstwy', {
      title: 'Po czym ich poznać?',
      alt: 'Każdy chce czego innego.',
      rows: [{ name: 'państwo', desc: 'cicho, miesiącami', tag: 'tajemnic', tone: 'no' }, { name: 'przestępcy', desc: 'szybko, z żądaniem', tag: 'pieniędzy', tone: 'no' }, { name: 'haktywiści', desc: 'głośno, po wypowiedzi', tag: 'rozgłosu', tone: 'host' }, { name: 'insider', desc: 'ma już dostęp', tag: 'różnie', tone: 'host' }, { name: 'bez umiejętności', desc: 'gotowe narzędzia', tag: 'efektu', tone: 'net' }],
      note: 'Zapytaj: co chce zyskać i czy się chowa?' }] },
    { plik: 'ddos', pytania: [24], svg: ['przeplyw', {
      title: 'Gdzie zatrzymać DDoS?',
      alt: 'Łącze firmy: 1 Gb/s.',
      steps: [{ code: 'atak', lines: ['50 Gb/s', 'z sieci'], tone: 'no' }, { code: 'dostawca', lines: ['tu się', 'zmieści'], tone: 'ok' }, { code: 'łącze', lines: ['1 Gb/s', 'jest pełne'], tone: 'no' }, { code: 'zapora', lines: ['już za', 'późno'], tone: 'host' }],
      note: 'Umowę z dostawcą podpisz wcześniej.' }] },
    { plik: 'apt', pytania: [26, 27], svg: ['warstwy', {
      title: 'Zmieniono jedno hasło',
      alt: 'Napastnik był 9 miesięcy.',
      rows: [{ name: 'konto w R&D', desc: 'nowe hasło', tag: 'zamknięte', tone: 'ok' }, { name: 'reguła w poczcie', desc: 'kopia listów na zewnątrz', tag: 'działa dalej', tone: 'no' }, { name: 'drugie konto', desc: 'założone w marcu', tag: 'działa dalej', tone: 'no' }],
      note: 'Najpierw znajdź wszystko, potem zamykaj razem.' }] },
    { plik: 'grafana', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Dwa problemy, dwie poprawki',
      alt: 'Grafana, admin/admin.',
      rows: [{ name: 'jak jest', desc: 'Internet 3 x 2 x słabe 2', tag: '12', tone: 'no' }, { name: 'nowe hasło', desc: 'Internet 3 x 2 x silne 1', tag: '6', tone: 'host' }, { name: 'także w sieci', desc: 'wewnątrz 1 x 2 x silne 1', tag: '2', tone: 'ok' }],
      note: 'Schowaj i dopiero wtedy daj logowanie.' }] },
    { plik: 'dostawca', pytania: [31, 32, 33, 67], svg: ['warstwy', {
      title: 'Przejęto komputer serwisanta',
      alt: 'Dokąd sięga jego VPN?',
      rows: [{ name: 'cała sieć, zawsze', desc: '400 serwerów', tag: 'źle', tone: 'no' }, { name: '2 serwery, 4 godziny', desc: 'tylko w czasie pracy', tag: 'lepiej', tone: 'ok' }],
      note: 'Ich bezpieczeństwo jest częścią Twojego.' }] },
    { plik: 'jdwp', pytania: [34, 35, 36, 80], svg: ['przeplyw', {
      title: 'Port 5005',
      alt: 'Debugger w produkcji.',
      steps: [{ code: 'napastnik', lines: ['łączy się', 'z 5005'], tone: 'no' }, { code: 'JDWP', lines: ['nie pyta', 'o hasło'], tone: 'no' }, { code: 'JVM', lines: ['wykonuje', 'jego kod'], tone: 'no' }, { code: 'aplikacja', lines: ['jest', 'jego'], tone: 'no' }],
      note: 'Na produkcji ten port ma nie istnieć.' }] },
    { plik: 'zgoda', pytania: [37, 38, 39, 70], svg: ['warstwy', {
      title: 'Czy wolno skanować?',
      alt: 'Ten sam program, różne adresy.',
      rows: [{ name: 'własne serwery', desc: 'Twoja firma', tag: 'tak', tone: 'ok' }, { name: 'partner, pismo', desc: 'zakres i termin', tag: 'tak, w zakresie', tone: 'ok' }, { name: 'partner, „żeby pomóc”', desc: 'bez zgody', tag: 'nie', tone: 'no' }],
      note: 'Po drugiej stronie wygląda to jak atak.' }] },
    { plik: 'cmdb', pytania: [40, 41, 42, 65, 76, 89], svg: ['warstwy', {
      title: 'Co widzi skan, a co spis?',
      alt: 'Dziewięć nazw Atlasu.',
      rows: [{ name: 'www, api, vpn, mail', desc: 'skan: tak, spis: tak', tag: 'pilnowane', tone: 'ok' }, { name: 'sftp, db-replica', desc: 'skan: tak, spis: tak', tag: 'pilnowane', tone: 'ok' }, { name: 'files, grafana', desc: 'skan: tak, spis: nie', tag: 'niczyje', tone: 'no' }, { name: 'jenkins-old', desc: 'skan: tak, spis: nie', tag: 'niczyje', tone: 'no' }],
      note: 'Różnica między listami to shadow IT.' }] },
    { plik: 'swagger', pytania: [43, 44, 45, 99], svg: ['warstwy', {
      title: 'Mapa czy zamek?',
      alt: 'Swagger UI na produkcji.',
      rows: [{ name: 'Swagger publiczny', desc: 'mapa dla każdego', tag: 'szybki atak', tone: 'no' }, { name: 'Swagger wyłączony', desc: 'bez mapy', tag: 'wolniejszy atak', tone: 'host' }, { name: 'autoryzacja w API', desc: 'sprawdza każde żądanie', tag: 'odmowa', tone: 'ok' }],
      note: 'Zabierz mapę, ale nie zapomnij o zamku.' }] },
    { plik: 'port', pytania: [46, 47, 48, 69], svg: ['przeplyw', {
      title: 'Skąd nowy port?',
      alt: 'Skan w piątek pokazał 9000.',
      steps: [{ code: 'czwartek', lines: ['porty:', '443'], tone: 'ok' }, { code: 'wdrożenie', lines: ['dopisało', '9000'], tone: 'host' }, { code: 'piątek', lines: ['porty:', '443, 9000'], tone: 'no' }, { code: 'przegląd', lines: ['kto go', 'potrzebuje?'], tone: 'ok' }],
      note: 'Pytaj „co to otwiera?” przed wdrożeniem.' }] },
    { plik: 'niedbaly', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Chciał popracować w domu',
      alt: 'Co zrobi następnym razem?',
      rows: [{ name: 'sam zakaz', desc: 'weźmie pendrive', tag: 'gorzej', tone: 'no' }, { name: 'zakaz i laptop z VPN', desc: 'nie musi kombinować', tag: 'dobrze', tone: 'ok' }],
      note: 'Daj ludziom wygodną i bezpieczną drogę.' }] },
    { plik: 'biblioteka', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Złośliwa wersja 2.4.1',
      alt: 'Wydano ją dziś rano.',
      rows: [{ name: 'zawsze najnowsza', desc: 'pobierze 2.4.1', tag: 'masz ją', tone: 'no' }, { name: 'przypięta 2.4.0', desc: 'zostaje przy swojej', tag: 'nie masz jej', tone: 'ok' }, { name: 'SBOM', desc: 'pokaże, gdzie jest', tag: 'wiesz', tone: 'ok' }],
      note: 'Własna zapora nic tu nie pomoże.' }] },
    { plik: 'kev', pytania: [55, 56, 57, 72], svg: ['warstwy', {
      title: 'Od której zacząć?',
      alt: 'Trzy z 200 podatności.',
      rows: [{ name: 'CVSS 9,8', desc: 'odcięty serwer, nikt nie atakuje', tag: '3.', tone: 'net' }, { name: 'CVSS 8,1', desc: 'Internet, nikt nie atakuje', tag: '2.', tone: 'host' }, { name: 'CVSS 7,5', desc: 'Internet, jest na KEV', tag: '1.', tone: 'no' }],
      note: 'Liczy się, czy ktoś dojdzie i czy już próbuje.' }] },
    { plik: 'wyciek', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Dane klientów w sieci',
      alt: '72 godziny od chwili, gdy wiesz.',
      steps: [{ code: 'które pola?', lines: ['z jakiego', 'systemu'], tone: 'net' }, { code: 'źródło', lines: ['zamknij', 'od razu'], tone: 'no' }, { code: 'UODO', lines: ['do', '72 godzin'], tone: 'host' }, { code: 'klienci', lines: ['powiedz', 'wprost'], tone: 'ok' }],
      note: 'Na koniec śledztwa nie wolno czekać.' }] },
    { plik: 'wynik', pytania: [73, 74, 79, 85, 86, 97, 98], svg: ['warstwy', {
      title: 'Trzy liczby do pomnożenia',
      alt: 'Skąd widać x jakie dane x jakie logowanie.',
      rows: [{ name: 'API', desc: '3 x 3 x 1', tag: '9', tone: 'ok' }, { name: 'SFTP, hasło', desc: '2 x 3 x 2', tag: '12', tone: 'no' }, { name: 'SFTP, klucz', desc: '2 x 3 x 1', tag: '6', tone: 'ok' }, { name: 'replika bazy', desc: '1 x 4 x 2', tag: '8', tone: 'host' }],
      note: 'Replikę zobaczy tylko ktoś, kto już jest w środku.' }] },
    { plik: 'plan', pytania: [77, 91, 92, 96], svg: ['warstwy', {
      title: '152 punkty przed planem',
      alt: 'Cztery zmiany.',
      rows: [{ name: 'Actuator zamknięty', desc: '18 na 0', tag: '134', tone: 'ok' }, { name: 'Jenkins wyłączony', desc: '18 na 0', tag: '116', tone: 'ok' }, { name: 'bucket prywatny', desc: '27 na 9', tag: '98', tone: 'ok' }, { name: 'Grafana za SSO', desc: '12 na 2', tag: '88', tone: 'ok' }],
      note: '64 : 152 = 42,1% mniej.' }] },
  ],
};
