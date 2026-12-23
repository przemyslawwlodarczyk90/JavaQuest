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
  '04': [
    { plik: 'bec', pytania: [1, 2, 80, 81, 91], svg: ['warstwy', {
      title: 'Pilny przelew od prezesa',
      alt: 'Trzy sygnały w jednej wiadomości.',
      rows: [{ name: 'nadawca', desc: 'prezes z freemail.example', tag: '+2', tone: 'no' }, { name: 'odpowiedź pójdzie do', desc: 'mailbox.example', tag: '+2', tone: 'no' }, { name: 'treść', desc: 'pilne, dzisiaj, nie dzwoń', tag: '+2', tone: 'no' }, { name: 'SPF, DKIM, DMARC', desc: 'wszystko pass', tag: '0', tone: 'ok' }],
      note: 'Próg to 5, a razem jest 6.' }] },
    { plik: 'przelew', pytania: [3, 43, 44, 45, 74, 99], svg: ['przeplyw', {
      title: 'Nowy numer konta',
      alt: 'Dostawca pisze e-mail.',
      steps: [{ code: 'e-mail', lines: ['nowy numer', 'konta'], tone: 'host' }, { code: 'telefon', lines: ['numer', 'z umowy'], tone: 'ok' }, { code: 'druga osoba', lines: ['sprawdza', 'i zatwierdza'], tone: 'ok' }, { code: 'przelew', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Odpowiedź na e-mail trafi do oszusta.' }] },
    { plik: 'rn', pytania: [4, 5, 66, 84, 85, 86], svg: ['warstwy', {
      title: 'Przyjrzyj się literom',
      alt: 'Jedna z nich nie jest Wasza.',
      rows: [{ name: 'atlas-example', desc: 'm jak m', tag: 'prawdziwa', tone: 'ok' }, { name: 'atlas-exarnple', desc: 'r i n obok siebie', tag: 'podrobiona', tone: 'no' }, { name: 'szkielet obu', desc: 'atlasexample', tag: 'takie same', tone: 'host' }],
      note: 'Komputer widzi różnicę, a oko podobieństwo.' }] },
    { plik: 'kampania', pytania: [6, 97, 98], svg: ['przeplyw', {
      title: '120 dostało, 7 kliknęło',
      alt: 'Kto potrzebuje pomocy najpierw?',
      steps: [{ code: 'poczta', lines: ['dostało', '120 osób'], tone: 'host' }, { code: 'proxy', lines: ['kliknęło', '7 osób'], tone: 'no' }, { code: 'logowania', lines: ['hasło podały', '2 osoby'], tone: 'no' }, { code: 'teraz', lines: ['reset haseł', 'i sesji'], tone: 'ok' }],
      note: 'Potem dopiero reszta.' }] },
    { plik: 'spoof', pytania: [7, 8, 9, 68, 78, 87, 88], svg: ['warstwy', {
      title: 'From: kadry@atlas.example',
      alt: 'Czy to naprawdę Wy?',
      rows: [{ name: 'SPF', desc: 'wysłał bulk-sender', tag: 'fail', tone: 'no' }, { name: 'DKIM', desc: 'podpis się nie zgadza', tag: 'fail', tone: 'no' }, { name: 'DMARC', desc: 'nic nie pasuje do From', tag: 'fail', tone: 'no' }, { name: 'p=reject', desc: 'odbiorca nie przyjmie', tag: 'stop', tone: 'ok' }],
      note: 'Przy p=none list i tak by doszedł.' }] },
    { plik: 'puny', pytania: [10, 11, 12, 70, 79, 89, 90], svg: ['warstwy', {
      title: 'Co kryje się pod xn--?',
      alt: 'Zdekoduj i porównaj.',
      rows: [{ name: 'xn--atls-7na', desc: 'atlás, z akcentem', tag: 'podobna', tone: 'no' }, { name: 'atlas', desc: 'bez akcentu', tag: 'Wasza', tone: 'ok' }, { name: 'xn--…', desc: 'np. polska nazwa z „ż”', tag: 'uczciwa', tone: 'ok' }],
      note: 'Samo xn-- jeszcze nic nie znaczy.' }] },
    { plik: 'link', pytania: [13, 14, 15, 83], svg: ['warstwy', {
      title: 'Napis i adres',
      alt: 'To dwie różne rzeczy.',
      rows: [{ name: 'widzisz', desc: 'login.atlas.example', tag: 'napis', tone: 'host' }, { name: 'klikasz', desc: 'login.atlas-exarnple.example', tag: 'adres', tone: 'no' }],
      note: 'Najedź myszą, zanim klikniesz.' }] },
    { plik: 'fatigue', pytania: [16, 17, 18, 67, 95, 96], svg: ['przeplyw', {
      title: '30 pytań w nocy',
      alt: 'Ktoś zna już hasło.',
      steps: [{ code: '2:14', lines: ['pierwsze', 'powiadomienie'], tone: 'host' }, { code: '2:31', lines: ['zmęczone', '„tak”'], tone: 'no' }, { code: '2:32', lines: ['logowanie', 'z innego kraju'], tone: 'no' }, { code: 'rano', lines: ['reset', 'i passkey'], tone: 'ok' }],
      note: 'Passkey nie wysyła żadnych pytań.' }] },
    { plik: 'telefon', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Dzwoni „bank”',
      alt: 'Na ekranie jest numer banku.',
      rows: [{ name: 'numer na ekranie', desc: 'da się podrobić', tag: 'nie dowód', tone: 'no' }, { name: 'oddzwaniam z listy', desc: 'mógł być podrobiony', tag: 'nie dowód', tone: 'host' }, { name: 'numer z karty', desc: 'sam go wybieram', tag: 'pewny', tone: 'ok' }],
      note: 'O kod z SMS-a bank nie pyta nigdy.' }] },
    { plik: 'nazwy', pytania: [22, 61, 62, 63, 64, 65], svg: ['warstwy', {
      title: 'Jedna sztuczka, wiele dróg',
      alt: 'Jak do Ciebie dotarli?',
      rows: [{ name: 'phishing', desc: 'e-mail', tag: 'do wielu', tone: 'net' }, { name: 'BEC', desc: 'e-mail „od prezesa”', tag: 'o przelew', tone: 'no' }, { name: 'vishing', desc: 'telefon', tag: 'głosem', tone: 'net' }, { name: 'smishing', desc: 'SMS', tag: 'z linkiem', tone: 'net' }, { name: 'quishing', desc: 'kod QR', tag: 'z linkiem', tone: 'net' }, { name: 'watering hole', desc: 'znana strona', tag: 'przychodzisz sam', tone: 'host' }],
      note: 'Obrona jest podobna: sprawdź inną drogą.' }] },
    { plik: 'sms', pytania: [23, 24, 76], svg: ['przeplyw', {
      title: 'Dopłata 1,99 zł',
      alt: 'Co zrobić z tym SMS-em?',
      steps: [{ code: 'SMS', lines: ['przekaż', 'na 8080'], tone: 'ok' }, { code: 'CERT', lines: ['sprawdza', 'domenę'], tone: 'net' }, { code: 'blokada', lines: ['u operatorów', 'dla wszystkich'], tone: 'ok' }, { code: 'reszta', lines: ['widzi', 'ostrzeżenie'], tone: 'ok' }],
      note: 'Skasowany SMS chroni tylko Ciebie.' }] },
    { plik: 'qr', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Plakat z kodem QR',
      alt: 'Którędy idzie link?',
      rows: [{ name: 'link w e-mailu', desc: 'filtr, proxy, komputer', tag: 'trzy kontrole', tone: 'ok' }, { name: 'kod QR', desc: 'prywatny telefon', tag: 'żadnej', tone: 'no' }],
      note: 'Najpierw przeczytaj adres, potem otwieraj.' }] },
    { plik: 'usb', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Pendrive „Premie 2026”',
      alt: 'Czym on naprawdę jest?',
      rows: [{ name: 'dysk', desc: 'plik czeka na kliknięcie', tag: 'groźny', tone: 'no' }, { name: '„klawiatura”', desc: 'sam wpisuje polecenia', tag: 'groźniejszy', tone: 'no' }, { name: 'blokada USB', desc: 'komputer go odrzuca', tag: 'nie działa', tone: 'ok' }],
      note: 'Ciekawość działa lepiej niż włamanie.' }] },
    { plik: 'twin', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Sieć o znanej nazwie',
      alt: 'Hotel, laptop łączy się sam.',
      rows: [{ name: 'nazwa', desc: 'każdy może ją ustawić', tag: 'nie dowód', tone: 'no' }, { name: 'certyfikat RADIUS', desc: 'ma go tylko firma', tag: 'dowód', tone: 'ok' }],
      note: 'Laptop musi umieć powiedzieć „nie”.' }] },
    { plik: 'helpdesk', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '„Zapomniałem hasła”',
      alt: 'Co dowodzi, że to on?',
      rows: [{ name: 'data urodzenia', desc: 'jest w sieci', tag: 'nie dowód', tone: 'no' }, { name: 'zna nazwisko szefa', desc: 'jest na stronie firmy', tag: 'nie dowód', tone: 'no' }, { name: 'oddzwonienie', desc: 'numer z listy firmy', tag: 'dowód', tone: 'ok' }],
      note: 'Miła rozmowa też niczego nie dowodzi.' }] },
    { plik: 'wodopoj', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Atak czeka na znanej stronie',
      alt: 'Strona stowarzyszenia branżowego.',
      steps: [{ code: 'strona', lines: ['ktoś dodał', 'skrypt'], tone: 'no' }, { code: 'proxy', lines: ['kto tam', 'wszedł?'], tone: 'net' }, { code: 'EDR', lines: ['co się', 'uruchomiło?'], tone: 'net' }, { code: 'właściciel', lines: ['też musi', 'wiedzieć'], tone: 'ok' }],
      note: 'On też jest ofiarą.' }] },
    { plik: 'callback', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'List bez linku',
      alt: 'Dlatego filtr go przepuścił.',
      steps: [{ code: 'e-mail', lines: ['„zadzwoń,', 'by anulować”'], tone: 'host' }, { code: 'telefon', lines: ['„pomogę', 'panu”'], tone: 'no' }, { code: 'program', lines: ['zdalny', 'dostęp'], tone: 'no' }, { code: 'napastnik', lines: ['widzi', 'ekran'], tone: 'no' }],
      note: 'Pozwól tylko na jedno takie narzędzie.' }] },
    { plik: 'glos', pytania: [46, 47, 48, 72], svg: ['warstwy', {
      title: 'Głos prezesa w słuchawce',
      alt: 'Co mam sprawdzić?',
      rows: [{ name: 'czy to jego głos?', desc: 'komputer umie go podrobić', tag: 'nie wiem', tone: 'no' }, { name: 'czy oddzwoniłem?', desc: 'znany numer', tag: 'wiem', tone: 'ok' }],
      note: 'Na drugie pytanie zawsze da się odpowiedzieć.' }] },
    { plik: 'pakiet', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Jedna literówka w pom.xml',
      alt: 'Skąd build bierze pakiety?',
      rows: [{ name: 'prosto z Internetu', desc: 'znajdzie cudzy pakiet', tag: 'obcy kod', tone: 'no' }, { name: 'własne repozytorium', desc: 'nie ma go na liście', tag: 'błąd builda', tone: 'ok' }],
      note: 'Błąd builda to tutaj dobra wiadomość.' }] },
    { plik: 'redirect', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Link z Waszą domeną',
      alt: 'login.atlas.example?next=…',
      steps: [{ code: 'ofiara', lines: ['widzi', 'atlas.example'], tone: 'ok' }, { code: 'aplikacja', lines: ['czyta', 'next'], tone: 'host' }, { code: 'odsyła', lines: ['na', 'zly.example'], tone: 'no' }, { code: 'lista', lines: ['puszcza tylko', '/panel'], tone: 'ok' }],
      note: 'Sprawdź też next=//zly.example.' }] },
    { plik: 'kamera', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kamera IP, admin/admin',
      alt: 'Trzy poprawki.',
      rows: [{ name: 'własne hasło', desc: 'nie to z instrukcji', tag: 'trudniej wejść', tone: 'host' }, { name: 'bez Internetu', desc: 'skaner jej nie widzi', tag: 'nie znajdą', tone: 'ok' }, { name: 'osobna sieć', desc: 'nie widzi serwerów', tag: 'nie pójdą dalej', tone: 'ok' }],
      note: 'Kamera to też komputer.' }] },
    { plik: 'kara', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kliknąłem. Powiedzieć?',
      alt: 'Ile czasu ma napastnik?',
      rows: [{ name: '„będzie kara”', desc: 'zgłosi po tygodniu', tag: '7 dni', tone: 'no' }, { name: '„dziękujemy”', desc: 'zgłosi od razu', tag: '10 minut', tone: 'ok' }],
      note: 'Kara za kliknięcie to nagroda za milczenie.' }] },
    { plik: 'pass', pytania: [69, 77, 82], svg: ['warstwy', {
      title: 'DMARC pass. I co z tego?',
      alt: 'Trzy wiadomości.',
      rows: [{ name: 'newsletter Atlasu', desc: 'naprawdę atlas.example', tag: 'pass', tone: 'ok' }, { name: '„prezes”', desc: 'naprawdę freemail.example', tag: 'pass', tone: 'no' }, { name: 'faktura', desc: 'naprawdę atlás.example', tag: 'pass', tone: 'no' }],
      note: 'Wiesz, kto wysłał, ale nie po co.' }] },
    { plik: 'mfa', pytania: [75], svg: ['warstwy', {
      title: 'Podrobiona strona logowania',
      alt: 'Co odda jej użytkownik?',
      rows: [{ name: 'kod SMS', desc: 'przepisze go', tag: 'oddany', tone: 'no' }, { name: 'kod z aplikacji', desc: 'przepisze go', tag: 'oddany', tone: 'no' }, { name: 'passkey', desc: 'zna tylko atlas.example', tag: 'nie zadziała', tone: 'ok' }],
      note: 'Nie musisz niczego zauważyć.' }] },
    { plik: 'contains', pytania: [93, 94], svg: ['warstwy', {
      title: 'Czyj to host?',
      alt: 'Szukamy atlas.example.',
      rows: [{ name: 'login.atlas.example', desc: 'kończy się na .atlas.example', tag: 'nasz', tone: 'ok' }, { name: 'evil-atlas.example', desc: 'brak kropki przed atlas', tag: 'obcy', tone: 'no' }, { name: 'na końcu zly.example', desc: 'atlas.example.zly.example', tag: 'obcy', tone: 'no' }],
      note: 'contains() przepuści wszystkie trzy.' }] },
    { plik: 'dzwignie', pytania: [71, 92, 100], svg: ['warstwy', {
      title: 'Na co Cię biorą?',
      alt: 'Nazwij to, zanim klikniesz.',
      rows: [{ name: '„do 24 godzin”', desc: 'presja czasu', tag: 'nie śpiesz się', tone: 'host' }, { name: '„konto zablokujemy”', desc: 'strach', tag: 'sprawdź sam', tone: 'no' }, { name: '„zostały 3 miejsca”', desc: 'niedostępność', tag: 'nie uciekną', tone: 'host' }, { name: '„prezes prosi”', desc: 'autorytet', tag: 'oddzwoń', tone: 'no' }],
      note: 'Baner „z zewnątrz” przypomina, by zwolnić.' }] },
  ],
  '05': [
    { plik: 'jndi', pytania: [1, 2, 3, 73], svg: ['przeplyw', {
      title: 'Jedna linia w logu',
      alt: 'Log4j 2.14.',
      steps: [{ code: 'nagłówek', lines: ['${jndi:', 'ldap://…}'], tone: 'no' }, { code: 'Log4j', lines: ['wykonuje', 'zamiast zapisać'], tone: 'no' }, { code: 'serwer', lines: ['pyta', 'obcy LDAP'], tone: 'no' }, { code: 'kod', lines: ['napastnika', 'działa'], tone: 'no' }],
      note: 'W 2.17.1 kończy się na samym zapisie.' }] },
    { plik: 'sqli', pytania: [4, 5, 6, 74], svg: ['warstwy', {
      title: 'Gdzie kończy się tekst?',
      alt: 'Ktoś wpisał: x’ OR ’1’=’1',
      rows: [{ name: 'sklejanie', desc: 'apostrof zamyka tekst', tag: 'to już SQL', tone: 'no' }, { name: 'parametr ?', desc: 'apostrof jest literą', tag: 'to nadal tekst', tone: 'ok' }],
      note: 'Parametr nie może zmienić zapytania.' }] },
    { plik: 'ssrf', pytania: [7, 8, 9, 76, 79, 91, 92], svg: ['przeplyw', {
      title: 'Kto pobiera link?',
      alt: 'Podgląd linku w aplikacji.',
      steps: [{ code: 'napastnik', lines: ['podaje', '169.254…'], tone: 'no' }, { code: 'Twój serwer', lines: ['idzie', 'pod adres'], tone: 'host' }, { code: 'chmura', lines: ['oddaje', 'klucze roli'], tone: 'no' }, { code: 'konto AWS', lines: ['jest', 'otwarte'], tone: 'no' }],
      note: 'Sam napastnik nigdy by tam nie doszedł.' }] },
    { plik: 'xxe', pytania: [10, 11, 12, 75], svg: ['warstwy', {
      title: 'XML, który prosi o plik',
      alt: 'Co zrobi parser?',
      rows: [{ name: 'DOCTYPE wolno', desc: 'wstawia /etc/passwd', tag: 'oddaje plik', tone: 'no' }, { name: 'DOCTYPE zakazany', desc: 'przerywa od razu', tag: 'błąd', tone: 'ok' }],
      note: 'Schemat sprawdza się dopiero później.' }] },
    { plik: 'path', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Dokąd prowadzi ścieżka?',
      alt: 'Pliki leżą w /srv/data.',
      rows: [{ name: 'a.txt', desc: '/srv/data/a.txt', tag: 'w środku', tone: 'ok' }, { name: '../database/x', desc: '/srv/database/x', tag: 'na zewnątrz', tone: 'no' }, { name: '../../etc/passwd', desc: '/etc/passwd', tag: 'na zewnątrz', tone: 'no' }],
      note: 'Porównuj Path, a nie tekst: drugi też by przeszedł.' }] },
    { plik: 'idor', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Faktura 18 dla klienta B',
      alt: 'Dwa zapytania.',
      rows: [{ name: 'WHERE id = 18', desc: 'jest, należy do A', tag: 'widzi cudzą', tone: 'no' }, { name: '… AND org = B', desc: 'nie ma takiej', tag: '404', tone: 'ok' }],
      note: 'Losowy numer tylko utrudni zgadywanie.' }] },
    { plik: 'redos', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Ile prób robi (a+)+ ?',
      alt: 'Tekst prawie pasuje.',
      rows: [{ name: '10 liter', desc: 'około tysiąca', tag: 'od razu', tone: 'ok' }, { name: '20 liter', desc: 'około miliona', tag: 'chwila', tone: 'host' }, { name: '30 liter', desc: 'około miliarda', tag: 'stoi', tone: 'no' }],
      note: 'Każda litera podwaja pracę.' }] },
    { plik: 'deser', pytania: [22, 23, 24, 77], svg: ['przeplyw', {
      title: 'Kiedy działa filtr?',
      alt: 'Odczyt obiektu z kolejki.',
      steps: [{ code: 'bajty', lines: ['nazwa klasy', 'w środku'], tone: 'net' }, { code: 'filtr', lines: ['jest', 'na liście?'], tone: 'ok' }, { code: 'obiekt', lines: ['powstaje, kod', 'może ruszyć'], tone: 'no' }, { code: 'rzutowanie', lines: ['na Twój typ:', 'za późno'], tone: 'host' }],
      note: 'Bez setObjectInputFilter filtr nie istnieje.' }] },
    { plik: 'kev', pytania: [25, 26, 27, 71, 80, 97, 98], svg: ['warstwy', {
      title: 'Trzy pytania zamiast jednego',
      alt: 'Atakowane? Widać? Ile CVSS?',
      rows: [{ name: '7,5 na bramie VPN', desc: 'atakowane, widać', tag: '48 h', tone: 'no' }, { name: '7,5 w sieci zarządzania', desc: 'atakowane, nie widać', tag: '7 dni', tone: 'host' }, { name: '7,5 w publicznym API', desc: 'nieatakowane, widać', tag: '30 dni', tone: 'net' }],
      note: 'Ten sam wynik i trzy różne terminy.' }] },
    { plik: 'osiag', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Czy ta dziura mnie dotyczy?',
      alt: 'Od Twojego kodu do funkcji.',
      steps: [{ code: 'Twój kod', lines: ['woła', 'bibliotekę'], tone: 'ok' }, { code: 'biblioteka', lines: ['funkcja A', 'używana'], tone: 'ok' }, { code: 'funkcja B', lines: ['dziurawa,', 'nikt nie woła'], tone: 'host' }, { code: 'VEX', lines: ['zapis,', 'dlaczego'], tone: 'net' }],
      note: 'I tak zaktualizuj przy okazji.' }] },
    { plik: 'zero', pytania: [31, 32, 33, 72], svg: ['przeplyw', {
      title: 'Zero dni na przygotowanie',
      alt: 'Oś czasu jednej dziury.',
      steps: [{ code: 'atak', lines: ['ktoś już', 'jej używa'], tone: 'no' }, { code: 'ogłoszenie', lines: ['obejście', 'dziś'], tone: 'host' }, { code: 'poprawka', lines: ['instaluj', 'od razu'], tone: 'ok' }, { code: 'logi', lines: ['sprawdź czas', 'przed ogłoszeniem'], tone: 'net' }],
      note: 'Do poprawki to zero-day.' }] },
    { plik: 'eol', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Nowa dziura w 2026',
      alt: 'Kto dostanie poprawkę?',
      rows: [{ name: 'wersja wspierana', desc: 'poprawka w tydzień', tag: 'bezpieczna', tone: 'ok' }, { name: 'wersja po terminie', desc: 'poprawki nie będzie', tag: 'dziura na zawsze', tone: 'no' }],
      note: 'Izolacja daje czas, a nie naprawę.' }] },
    { plik: 'csrf', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Kliknięcie na cudzej stronie',
      alt: 'Jesteś zalogowany w Atlasie.',
      steps: [{ code: 'zla.example', lines: ['wysyła', 'formularz'], tone: 'no' }, { code: 'przeglądarka', lines: ['dokłada', 'ciasteczko'], tone: 'host' }, { code: 'token', lines: ['obca strona', 'go nie zna'], tone: 'ok' }, { code: 'Atlas', lines: ['odrzuca', '403'], tone: 'ok' }],
      note: 'SameSite zatrzyma je już w drugim kroku.' }] },
    { plik: 'xss', pytania: [40, 41, 42, 94], svg: ['warstwy', {
      title: 'Tekst czy program?',
      alt: 'Ktoś dodał komentarz z <script>.',
      rows: [{ name: 'bez zamiany znaków', desc: 'przeglądarka go wykona', tag: 'program', tone: 'no' }, { name: '< jako &lt;', desc: 'przeglądarka go pokaże', tag: 'tekst', tone: 'ok' }, { name: 'CSP', desc: 'nie pozwoli uruchomić', tag: 'druga ochrona', tone: 'ok' }],
      note: 'Działa u ofiary, a nie u autora.' }] },
    { plik: 'wyscig', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Saldo 100, dwie wypłaty po 100',
      alt: 'Kto pierwszy?',
      rows: [{ name: 'A czyta saldo', desc: '100, wystarczy', tag: 'OK', tone: 'ok' }, { name: 'B czyta saldo', desc: 'nadal 100, wystarczy', tag: 'OK?', tone: 'no' }, { name: 'A i B wypłacają', desc: 'razem 200', tag: 'saldo -100', tone: 'no' }, { name: 'UPDATE … WHERE', desc: 'sprawdza i zmienia naraz', tag: 'tylko jedna', tone: 'ok' }],
      note: 'Jedno po drugim zawsze działa dobrze.' }] },
    { plik: 'cert', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Z kim rozmawiasz?',
      alt: 'TrustManager akceptuje wszystko.',
      rows: [{ name: 'bank', desc: 'prawdziwy certyfikat', tag: 'połączono', tone: 'ok' }, { name: 'napastnik', desc: 'własny certyfikat', tag: 'połączono', tone: 'no' }, { name: 'po poprawce', desc: 'własny certyfikat', tag: 'błąd', tone: 'ok' }],
      note: 'Test ma sprawdzać ten trzeci wiersz.' }] },
    { plik: 'klucz', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Klucz w repozytorium',
      alt: 'Czy skasowanie wystarczy?',
      steps: [{ code: 'commit 1', lines: ['klucz', 'jest'], tone: 'no' }, { code: 'commit 2', lines: ['klucz', 'skasowany'], tone: 'host' }, { code: 'historia', lines: ['klucz', 'nadal jest'], tone: 'no' }, { code: 'nowy klucz', lines: ['dane szyfruj', 'od nowa'], tone: 'ok' }],
      note: 'Stary uznaj za znany wszystkim.' }] },
    { plik: 'docker', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Przez gniazdo na hosta',
      alt: 'docker.sock w kontenerze.',
      steps: [{ code: 'kontener', lines: ['ma', 'docker.sock'], tone: 'host' }, { code: 'Docker', lines: ['„uruchom', 'nowy”'], tone: 'no' }, { code: 'nowy', lines: ['widzi dysk', 'hosta'], tone: 'no' }, { code: 'host', lines: ['jest', 'napastnika'], tone: 'no' }],
      note: 'Nie trzeba do tego żadnej dziury.' }] },
    { plik: 'opiekun', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Wersja 3.2.1 wydana dziś',
      alt: 'Dobra nazwa, dobry podpis, zły kod.',
      rows: [{ name: 'dziś, automat', desc: 'bierze najnowszą', tag: 'masz ją', tone: 'no' }, { name: 'za 7 dni', desc: 'już ją wycofano', tag: 'nie masz', tone: 'ok' }],
      note: 'Kilka dni zwłoki to tani filtr.' }] },
    { plik: 'srod', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Ta sama dziura, inne miejsce',
      alt: 'Wpisz do kalkulatora swoją sytuację.',
      rows: [{ name: 'bazowy', desc: 'jak w Internecie', tag: '9,8', tone: 'no' }, { name: 'środowiskowy', desc: 'najpierw VPN', tag: 'niższy', tone: 'host' }, { name: 'ważne dane', desc: 'wymagania C: wysokie', tag: 'wyższy', tone: 'no' }],
      note: 'Zapisz powód, bo sytuacja się zmieni.' }] },
    { plik: 'cve', pytania: [61, 62, 63, 84, 86, 88], svg: ['warstwy', {
      title: 'Cztery znane dziury',
      alt: 'Co różni ich wyniki?',
      rows: [{ name: 'Log4Shell', desc: 'sięga poza aplikację', tag: '10,0', tone: 'no' }, { name: 'Spring4Shell', desc: 'wszystko w aplikacji', tag: '9,8', tone: 'no' }, { name: 'Dirty Pipe', desc: 'trzeba mieć konto na miejscu', tag: '7,8', tone: 'host' }, { name: 'Heartbleed', desc: 'tylko czytanie', tag: '7,5', tone: 'host' }],
      note: 'Wektor mówi więcej niż sama liczba.' }] },
    { plik: 'wagi', pytania: [64, 65, 66, 67, 87], svg: ['warstwy', {
      title: 'Skąd atakuje? Waga AV',
      alt: 'Im łatwiej, tym więcej.',
      rows: [{ name: 'sieć', desc: 'N', tag: '0,85', tone: 'no' }, { name: 'sieć obok', desc: 'A', tag: '0,62', tone: 'host' }, { name: 'lokalnie', desc: 'L', tag: '0,55', tone: 'host' }, { name: 'fizycznie', desc: 'P', tag: '0,2', tone: 'ok' }],
      note: 'Najwyższa waga wpływu to 0,56.' }] },
    { plik: 'licz', pytania: [81, 82, 83, 85], svg: ['warstwy', {
      title: 'Spring4Shell krok po kroku',
      alt: 'Trzy razy H.',
      rows: [{ name: 'ISS', desc: '1 − 0,44 x 0,44 x 0,44', tag: '0,9148', tone: 'net' }, { name: 'wpływ', desc: '6,42 x 0,9148', tag: '5,8731', tone: 'net' }, { name: 'łatwość', desc: '8,22 x 0,85 x 0,77 x 0,85 x 0,85', tag: '3,887', tone: 'net' }, { name: 'razem', desc: '9,7601 w górę', tag: '9,8', tone: 'no' }],
      note: 'Przy S:C drugi wiersz ma inny wzór.' }] },
    { plik: 'skala', pytania: [68], svg: ['warstwy', {
      title: 'Od ilu jest krytyczna?',
      alt: 'CVSS v3.1.',
      rows: [{ name: 'niska', desc: '0,1 – 3,9', tag: 'spokojnie', tone: 'ok' }, { name: 'średnia', desc: '4,0 – 6,9', tag: 'planuj', tone: 'net' }, { name: 'wysoka', desc: '7,0 – 8,9', tag: 'pilne', tone: 'host' }, { name: 'krytyczna', desc: '9,0 – 10,0', tag: 'teraz', tone: 'no' }],
      note: 'Potem dopiero pytaj o KEV i Internet.' }] },
    { plik: 'roundup', pytania: [69, 99, 100], svg: ['warstwy', {
      title: 'Zawsze w górę, prawie',
      alt: 'Roundup w CVSS 3.1.',
      rows: [{ name: '4,0', desc: 'nic nie wystaje', tag: '4,0', tone: 'ok' }, { name: '4,02', desc: 'wystaje 0,02', tag: '4,1', tone: 'host' }, { name: '4,000001', desc: 'błąd obliczeń', tag: '4,0', tone: 'ok' }],
      note: 'W 3.0 trzeci wiersz mógł dać 4,1.' }] },
    { plik: 'epss', pytania: [70], svg: ['warstwy', {
      title: 'Dwa różne pytania',
      alt: 'EPSS i KEV.',
      rows: [{ name: 'EPSS', desc: 'czy ktoś jej użyje?', tag: 'prognoza 30 dni', tone: 'net' }, { name: 'KEV', desc: 'czy ktoś jej użył?', tag: 'potwierdzone', tone: 'no' }, { name: 'CVSS', desc: 'jak źle by było?', tag: 'waga', tone: 'host' }],
      note: 'Żadne z nich nie zastąpi pozostałych.' }] },
    { plik: 'atlas', pytania: [78, 89, 90, 93], svg: ['warstwy', {
      title: 'Co podnosi wynik?',
      alt: 'Dziury w Atlasie.',
      rows: [{ name: 'SQL bez logowania', desc: 'czyta i zmienia', tag: '9,1', tone: 'no' }, { name: 'SQL z kontem', desc: 'czyta i zmienia', tag: '8,1', tone: 'host' }, { name: 'XSS z kontem', desc: 'trochę czyta i zmienia', tag: '5,4', tone: 'net' }],
      note: 'Potrzebne konto zabiera tu cały punkt.' }] },
  ],
  '06': [
    { plik: 'webhook', pytania: [1, 2, 3, 92], svg: ['przeplyw', {
      title: 'Kto to napisał?',
      alt: '„Płatność przyjęta”.',
      steps: [{ code: 'ktoś', lines: ['zna tylko', 'adres'], tone: 'no' }, { code: 'podpis', lines: ['nie ma', 'sekretu'], tone: 'no' }, { code: 'API', lines: ['liczy', 'i porównuje'], tone: 'net' }, { code: '401', lines: ['raport', 'zamknięty'], tone: 'ok' }],
      note: 'Czas w podpisie zatrzyma też stare wiadomości.' }] },
    { plik: 'worker', pytania: [4, 5, 6, 90], svg: ['warstwy', {
      title: 'Przejęty worker',
      alt: 'Co zobaczy w bazie?',
      rows: [{ name: 'SELECT na wszystkim', desc: 'klienci, hasła, płace', tag: 'cała baza', tone: 'no' }, { name: 'SELECT na widokach', desc: 'kolumny z raportu', tag: 'niewiele', tone: 'ok' }],
      note: 'Dziś obie wersje działają tak samo.' }] },
    { plik: 'kolejka', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Kto wrzucił to zadanie?',
      alt: 'Kolejka eksportów.',
      steps: [{ code: 'Reports API', lines: ['wolno', 'pisać'], tone: 'ok' }, { code: 'inna usługa', lines: ['odmowa', 'z kolejki'], tone: 'no' }, { code: 'kolejka', lines: ['zna', 'nadawców'], tone: 'net' }, { code: 'worker', lines: ['robi tylko', 'dobre zadania'], tone: 'ok' }],
      note: '„To sieć wewnętrzna” nie jest dowodem.' }] },
    { plik: 'log', pytania: [10, 11, 12, 69, 95, 96], svg: ['warstwy', {
      title: '„To nie ja”',
      alt: 'Kto może zmienić dziennik?',
      rows: [{ name: 'w bazie aplikacji', desc: 'administrator usunie wpis', tag: 'brak dowodu', tone: 'no' }, { name: 'osobne miejsce', desc: 'można tylko dopisać', tag: 'dowód zostaje', tone: 'ok' }],
      note: 'Dlatego dziennik ma dodatkową literę R.' }] },
    { plik: 'eksport', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Jeden eksport 10 GB',
      alt: 'Co z resztą?',
      rows: [{ name: 'jedna kolejka', desc: 'wszyscy czekają', tag: 'stoi', tone: 'no' }, { name: 'druga dla dużych', desc: 'małe idą swoją drogą', tag: 'działa', tone: 'ok' }, { name: 'limit rozmiaru', desc: 'gigant dostaje odmowę', tag: 'działa', tone: 'ok' }],
      note: 'To też DoS, nawet jeśli niechcący.' }] },
    { plik: 'bucket', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'raport-1041.csv',
      alt: 'A co z raport-1042.csv?',
      rows: [{ name: 'publiczny', desc: 'zmieniasz cyfrę', tag: 'widać', tone: 'no' }, { name: 'losowa nazwa', desc: 'link w historii i logach', tag: 'może wyciec', tone: 'host' }, { name: 'link na 15 minut', desc: 'jeden plik, jedna osoba', tag: 'zamknięty', tone: 'ok' }],
      note: 'Najpierw zamknij, potem dawaj linki.' }] },
    { plik: 'mtls', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Między bramą a aplikacją',
      alt: 'Co zobaczy ktoś w DMZ?',
      rows: [{ name: 'HTTP', desc: 'token i dane', tag: 'wszystko', tone: 'no' }, { name: 'TLS', desc: 'szyfr', tag: 'nic', tone: 'host' }, { name: 'mTLS', desc: 'szyfr i sprawdzona brama', tag: 'nie połączy się', tone: 'ok' }],
      note: 'Podsłuchaj swój ruch i sprawdź sam.' }] },
    { plik: 'stary', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Czego nie ma na rysunku?',
      alt: 'Model z 2024 roku.',
      steps: [{ code: '2024', lines: ['rysunek', 'gotowy'], tone: 'ok' }, { code: '2026', lines: ['dochodzi', 'webhook'], tone: 'host' }, { code: 'rysunek', lines: ['bez', 'zmian'], tone: 'no' }, { code: 'zagrożenia', lines: ['nikt o nich', 'nie pomyślał'], tone: 'no' }],
      note: 'Zmiana gotowa, gdy zna ją też model.' }] },
    { plik: 'zakres', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Dwie godziny warsztatu',
      alt: 'Od czego zależy wynik?',
      rows: [{ name: '60 systemów', desc: 'samo rysowanie', tag: 'ładny plakat', tone: 'no' }, { name: 'jedna usługa', desc: 'rysunek i sześć liter', tag: 'lista zadań', tone: 'ok' }],
      note: 'Reszta dostanie swój warsztat później.' }] },
    { plik: 'wpis', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Czy da się z tym coś zrobić?',
      alt: 'Dwa wpisy w rejestrze.',
      rows: [{ name: '„hakerzy się włamią”', desc: 'kto? gdzie? jak?', tag: 'nie da się', tone: 'no' }, { name: '„fałszywy webhook”', desc: 'partner, S, raport za darmo', tag: 'podpis HMAC', tone: 'ok' }],
      note: 'Dobry wpis sam podpowiada obronę.' }] },
    { plik: 'token', pytania: [31, 32, 33], svg: ['warstwy', {
      title: '„Jestem Anna”',
      alt: 'Co sprawdza API?',
      rows: [{ name: 'tylko odczytuje', desc: 'każdy może to napisać', tag: 'wpuszcza', tone: 'no' }, { name: 'podpis', desc: 'nikt nie zmienił treści', tag: 'sprawdzone', tone: 'ok' }, { name: 'wystawca', desc: 'wydał go nasz serwer', tag: 'sprawdzone', tone: 'ok' }],
      note: 'Test: zmień nazwę i zostaw stary podpis.' }] },
    { plik: 'cena', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto zmienił cenę?',
      alt: 'Co zostało po zmianie?',
      rows: [{ name: 'updated_at', desc: 'wczoraj 14:02', tag: 'nie wiadomo kto', tone: 'no' }, { name: 'wpis audytu', desc: 'ola, z 100 na 10, 14:02', tag: 'wiadomo', tone: 'ok' }],
      note: 'Zmiana mogła być dobra, brakuje dowodu.' }] },
    { plik: 'org', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'org_id w żądaniu',
      alt: 'Skąd serwer bierze organizację?',
      rows: [{ name: 'z żądania', desc: 'pisze ją użytkownik', tag: 'cudze raporty', tone: 'no' }, { name: 'z tokenu', desc: 'podpisał ją serwer', tag: 'własne raporty', tone: 'ok' }],
      note: 'Testuj zawsze dwoma kontami.' }] },
    { plik: 'siem', pytania: [40, 41, 42, 71, 72, 73], svg: ['warstwy', {
      title: 'Technika i alarm',
      alt: 'Czy ktoś się o niej dowie?',
      rows: [{ name: 'T1190', desc: 'dziura w publicznej usłudze', tag: 'jest reguła', tone: 'ok' }, { name: 'T1078', desc: 'logowanie cudzym kontem', tag: 'brak reguły', tone: 'no' }],
      note: 'Reguła dla T1078: nowy kraj, dziwna godzina.' }] },
    { plik: 'dowod', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Status: ograniczone',
      alt: 'Skąd to wiadomo?',
      rows: [{ name: 'ktoś tak wpisał', desc: 'w marcu', tag: 'nie wiadomo', tone: 'no' }, { name: 'test w potoku', desc: 'przy każdej zmianie', tag: 'wiadomo', tone: 'ok' }],
      note: 'Bez dowodu wróć do „otwarte”.' }] },
    { plik: 'pesel', pytania: [46, 47, 48, 74], svg: ['warstwy', {
      title: 'Po co ta kolumna?',
      alt: 'Eksport raportu.',
      rows: [{ name: 'kwota', desc: 'o nią chodzi w raporcie', tag: 'zostaje', tone: 'ok' }, { name: 'data', desc: 'potrzebna do okresu', tag: 'zostaje', tone: 'ok' }, { name: 'PESEL', desc: '„może się przyda”', tag: 'usuń', tone: 'no' }],
      note: 'Nie wycieknie coś, czego nie ma.' }] },
    { plik: 'partner', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Prawdziwy partner',
      alt: 'Co mu wolno?',
      rows: [{ name: 'POST /webhook', desc: 'po to tu jest', tag: '200', tone: 'ok' }, { name: 'GET /raporty', desc: 'nie jego sprawa', tag: '403', tone: 'no' }],
      note: 'Podpis mówi kto, a nie co wolno.' }] },
    { plik: 'granice', pytania: [52, 53, 54, 70, 77, 83, 84], svg: ['warstwy', {
      title: 'Która strzałka zmienia strefę?',
      alt: 'Sprawdź oba końce.',
      rows: [{ name: 'brama, API', desc: 'DMZ, aplikacja', tag: 'granica', tone: 'no' }, { name: 'API, baza', desc: 'aplikacja, dane', tag: 'granica', tone: 'no' }, { name: 'partner, API', desc: 'partner, aplikacja', tag: 'granica', tone: 'no' }, { name: 'API, worker', desc: 'aplikacja, aplikacja', tag: 'bez granicy', tone: 'ok' }],
      note: '7 z 8 strzałek przecina granicę.' }] },
    { plik: 'akceptacja', pytania: [55, 56, 57, 100], svg: ['warstwy', {
      title: '„Zaakceptowane”',
      alt: 'Co musi stać obok?',
      rows: [{ name: 'dlaczego', desc: 'dostawca ma SLA 99,9%', tag: 'powód', tone: 'net' }, { name: 'kto', desc: 'właściciel usługi', tag: 'osoba', tone: 'net' }, { name: 'do kiedy', desc: 'przegląd w czerwcu', tag: 'data', tone: 'net' }],
      note: 'Bez tych trzech to zapomniane zadanie.' }] },
    { plik: 'drzewo', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Cel: raport za darmo',
      alt: 'Cztery drogi.',
      rows: [{ name: 'fałszywy webhook', desc: 'podpis', tag: 'zamknięta', tone: 'ok' }, { name: 'cudzy raport', desc: 'organizacja z tokenu', tag: 'zamknięta', tone: 'ok' }, { name: 'zmiana ceny', desc: 'uprawnienia i audyt', tag: 'zamknięta', tone: 'ok' }, { name: 'wyścig', desc: 'nikt nie sprawdził', tag: 'otwarta', tone: 'no' }],
      note: 'Wystarczy ta jedna otwarta.' }] },
    { plik: 'litery', pytania: [61, 62, 63, 64, 65, 93, 94], svg: ['warstwy', {
      title: 'Sześć liter STRIDE',
      alt: 'Co psuje każda z nich?',
      rows: [{ name: 'S: udaję kogoś', desc: 'kim jesteś?', tag: 'uwierzytelnienie', tone: 'net' }, { name: 'T: zmieniam', desc: 'czy to to samo?', tag: 'integralność', tone: 'net' }, { name: 'R: „to nie ja”', desc: 'gdzie dowód?', tag: 'dowód', tone: 'net' }, { name: 'I: podglądam', desc: 'kto widzi?', tag: 'poufność', tone: 'net' }, { name: 'D: blokuję', desc: 'czy działa?', tag: 'dostępność', tone: 'net' }, { name: 'E: robię więcej', desc: 'czy wolno?', tag: 'autoryzacja', tone: 'net' }],
      note: 'Przy literze zapytaj, czego brakuje.' }] },
    { plik: 'elementy', pytania: [66, 67, 68, 80, 81, 82, 91], svg: ['warstwy', {
      title: 'Ile liter ma każdy element?',
      alt: 'Razem z ośmiu elementów: 32.',
      rows: [{ name: 'encja', desc: 'S R', tag: '2 x 2 = 4', tone: 'net' }, { name: 'proces', desc: 'S T R I D E', tag: '3 x 6 = 18', tone: 'no' }, { name: 'magazyn', desc: 'T I D', tag: '2 x 3 = 6', tone: 'net' }, { name: 'dziennik', desc: 'T I D i R', tag: '1 x 4 = 4', tone: 'host' }, { name: 'przepływ', desc: 'T I D', tag: '7 x 3 = 21', tone: 'net' }],
      note: 'Z przepływami jest ich 53.' }] },
    { plik: 'pytania', pytania: [75], svg: ['warstwy', {
      title: 'Cztery pytania',
      alt: 'I nic więcej na start.',
      rows: [{ name: 'nad czym pracujemy?', desc: 'rysunek', tag: 'DFD', tone: 'net' }, { name: 'co może pójść źle?', desc: 'sześć liter', tag: 'STRIDE', tone: 'no' }, { name: 'co z tym zrobimy?', desc: 'decyzja i osoba', tag: 'rejestr', tone: 'host' }, { name: 'czy jest dobrze?', desc: 'sprawdzenie', tag: 'test', tone: 'ok' }],
      note: 'Czwarte najłatwiej pominąć.' }] },
    { plik: 'rejestr', pytania: [76, 78, 85, 86, 87, 88], svg: ['warstwy', {
      title: '53 zagrożenia',
      alt: 'Co już wiadomo?',
      rows: [{ name: 'ograniczone', desc: 'mają zabezpieczenie', tag: '13', tone: 'ok' }, { name: 'zaakceptowane', desc: 'ktoś tak zdecydował', tag: '1', tone: 'net' }, { name: 'otwarte', desc: '39 : 53 = 73,6%', tag: '39', tone: 'no' }],
      note: 'Zaakceptowane nie jest otwarte.' }] },
    { plik: 'otwarte', pytania: [79, 89, 97, 98, 99], svg: ['warstwy', {
      title: 'Gdzie zostało najwięcej?',
      alt: 'Otwarte litery.',
      rows: [{ name: 'worker', desc: 'S T R I D E', tag: '6', tone: 'no' }, { name: 'brama API', desc: 'R I E', tag: '3', tone: 'host' }, { name: 'partner', desc: 'S R, chodzi o pieniądze', tag: '2', tone: 'no' }],
      note: 'Liczba to nie wszystko: partner idzie pierwszy.' }] },
  ],
  '07': [
    { plik: 'laptop', pytania: [1, 2, 3, 75, 87, 88], svg: ['warstwy', {
      title: 'Laptop bez szyfrowania, w biurze',
      alt: 'O co pyta każdy model?',
      rows: [{ name: 'perymetr', desc: 'jesteś w biurze?', tag: 'wchodzisz', tone: 'no' }, { name: 'Zero Trust', desc: 'laptop spełnia zasady?', tag: 'nie wchodzisz', tone: 'ok' }, { name: 'po naprawie', desc: 'szyfrowanie włączone', tag: 'wchodzisz', tone: 'ok' }],
      note: 'Napisz, co naprawić, a sprawa zajmie kwadrans.' }] },
    { plik: 'ryzyko', pytania: [4, 5, 6, 89, 90], svg: ['warstwy', {
      title: 'Hasło wyciekło',
      alt: 'Logowanie z biura.',
      rows: [{ name: 'miejsce', desc: 'biuro', tag: 'nic nie mówi', tone: 'host' }, { name: 'ryzyko', desc: 'hasło jest w sieci', tag: 'stop', tone: 'no' }, { name: 'nowe hasło', desc: 'to za mało', tag: 'połowa', tone: 'host' }, { name: 'nowe MFA', desc: 'stare mógł dodać napastnik', tag: 'całość', tone: 'ok' }],
      note: 'Ryzyko sprawdza się przed laptopem.' }] },
    { plik: 'dom', pytania: [7, 8, 9, 81, 82, 94], svg: ['warstwy', {
      title: 'Ola pracuje z domu',
      alt: 'Żądanie #1.',
      rows: [{ name: 'grupa', desc: 'analysts', tag: 'pasuje', tone: 'ok' }, { name: 'laptop', desc: 'zarządzany, zgodny', tag: 'pasuje', tone: 'ok' }, { name: 'logowanie', desc: 'passkey', tag: 'pasuje', tone: 'ok' }, { name: 'miejsce', desc: 'dom', tag: 'nikt nie pyta', tone: 'net' }],
      note: 'Perymetr pytałby tylko o ten ostatni wiersz.' }] },
    { plik: 'tablet', pytania: [10, 11, 12, 72, 76, 85, 86], svg: ['warstwy', {
      title: 'Tablet w kawiarni',
      alt: 'Osoba pewna, urządzenie nie.',
      rows: [{ name: 'oglądanie', desc: 'w przeglądarce', tag: 'wolno', tone: 'ok' }, { name: 'pobieranie', desc: 'plik zostałby na tablecie', tag: 'nie wolno', tone: 'no' }, { name: 'bez passkey', desc: 'nie wiadomo, kto to', tag: 'odmowa', tone: 'no' }],
      note: 'Między „tak” i „nie” jest jeszcze „mniej”.' }] },
    { plik: 'stepup', pytania: [13, 14, 15, 65, 83, 84], svg: ['warstwy', {
      title: 'Ile trzeba udowodnić?',
      alt: 'Im cenniejsze dane, tym więcej.',
      rows: [{ name: 'wiki', desc: 'dowolne MFA', tag: 'push starczy', tone: 'ok' }, { name: 'raporty', desc: 'MFA i dobry laptop', tag: 'push starczy', tone: 'ok' }, { name: 'panel HR', desc: 'passkey i dobry laptop', tag: 'poproś o więcej', tone: 'host' }, { name: 'baza produkcyjna', desc: 'passkey i dobry laptop', tag: 'poproś o więcej', tone: 'no' }],
      note: 'Step-up to prośba, a nie odmowa.' }] },
    { plik: 'sesja', pytania: [16, 17, 18, 67, 77, 95, 96], svg: ['przeplyw', {
      title: 'Sesja, która zmienia zdanie',
      alt: 'Laptop Oli.',
      steps: [{ code: '9:00', lines: ['laptop czysty', 'wchodzi'], tone: 'ok' }, { code: '9:40', lines: ['EDR widzi', 'wirusa'], tone: 'no' }, { code: 'sygnał', lines: ['EDR mówi', 'do PDP'], tone: 'net' }, { code: '9:41', lines: ['sesja', 'zerwana'], tone: 'ok' }],
      note: 'Bez sygnału trwałaby do końca tokenu.' }] },
    { plik: 'web', pytania: [19, 20, 21, 66, 79], svg: ['warstwy', {
      title: 'Skrót do bazy',
      alt: 'Lista dozwolonych dróg.',
      rows: [{ name: 'web do API', desc: 'sprawdza uprawnienia', tag: 'jest na liście', tone: 'ok' }, { name: 'API do bazy', desc: 'po sprawdzeniu', tag: 'jest na liście', tone: 'ok' }, { name: 'web do bazy', desc: 'nikt nie sprawdza', tag: 'odrzucone', tone: 'no' }],
      note: 'NetworkPolicy zatrzyma skrót nawet po włamaniu.' }] },
    { plik: 'przeplywy', pytania: [22, 23, 24, 78, 97, 98], svg: ['warstwy', {
      title: 'Trzy drogi spoza listy',
      alt: 'Co mogą znaczyć?',
      rows: [{ name: 'web do bazy', desc: '3 razy, omija API', tag: 'skrót', tone: 'host' }, { name: 'worker do kadr', desc: '51 razy, nie ma po co', tag: 'błąd lub atak', tone: 'no' }, { name: 'raporty do paste', desc: '7 razy, w Internet', tag: 'wyciek?', tone: 'no' }],
      note: 'Najpierw zamknij, potem szukaj przyczyny.' }] },
    { plik: 'egress', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dokąd może dzwonić serwer?',
      alt: 'Ruch wychodzący z Reports API.',
      steps: [{ code: 'bank', lines: ['jest na liście', 'wolno'], tone: 'ok' }, { code: 'poczta', lines: ['jest na liście', 'wolno'], tone: 'ok' }, { code: 'paste', lines: ['nie ma', 'stop'], tone: 'no' }, { code: 'reszta', lines: ['nie ma', 'stop'], tone: 'no' }],
      note: 'Lista dozwolonych jest krótsza niż zakazanych.' }] },
    { plik: 'xuser', pytania: [28, 29, 30, 71], svg: ['warstwy', {
      title: 'X-User: szef',
      alt: 'Kto to napisał?',
      rows: [{ name: 'brama', desc: 'po zalogowaniu', tag: 'może', tone: 'ok' }, { name: 'inny pod', desc: 'z ręki', tag: 'też może', tone: 'no' }, { name: 'podpisany token', desc: 'klucz ma tylko brama', tag: 'nie da się', tone: 'ok' }],
      note: 'Sprawdź z innego poda, a nie przez bramę.' }] },
    { plik: 'vpn', pytania: [31, 32, 33, 68], svg: ['warstwy', {
      title: 'Firma od drukarek',
      alt: 'Dokąd dojdzie?',
      rows: [{ name: 'VPN', desc: 'drukarki, płace, kopie', tag: 'cała sieć', tone: 'no' }, { name: 'ZTNA', desc: 'panel drukarek, 4 godziny', tag: 'jedna aplikacja', tone: 'ok' }],
      note: 'Przejęte konto widzi dokładnie to samo.' }] },
    { plik: 'obejscie', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dokąd idzie zakaz?',
      alt: 'Dostęp z domu zablokowany.',
      steps: [{ code: 'zakaz', lines: ['nie wejdę', 'z domu'], tone: 'no' }, { code: 'praca', lines: ['i tak trzeba', 'skończyć'], tone: 'host' }, { code: 'prywatny', lines: ['e-mail', 'z plikiem'], tone: 'no' }, { code: 'lepiej', lines: ['zobaczysz,', 'nie pobierzesz'], tone: 'ok' }],
      note: 'Zapytaj, czego brakuje, zanim zablokujesz więcej.' }] },
    { plik: 'wyjatek', pytania: [37, 38, 39], svg: ['warstwy', {
      title: '„Tylko na chwilę”',
      alt: '40 wyjątków sprzed roku.',
      rows: [{ name: 'bez daty', desc: 'nikt nie pamięta', tag: 'na zawsze', tone: 'no' }, { name: 'z datą i osobą', desc: 'znika sam', tag: 'do 31 marca', tone: 'ok' }],
      note: 'Kto nadal potrzebuje, poprosi jeszcze raz.' }] },
    { plik: 'mdm', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto się loguje, a kogo znamy?',
      alt: 'Dwie listy obok siebie.',
      rows: [{ name: 'logują się', desc: '200 urządzeń', tag: 'wszystkie', tone: 'net' }, { name: 'są w MDM', desc: '100 urządzeń', tag: 'znane', tone: 'ok' }, { name: 'różnica', desc: '100 urządzeń', tag: 'do zapisania', tone: 'no' }],
      note: 'Prywatnym daj podgląd zamiast odmowy.' }] },
    { plik: 'haslo', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jak długo działa skradzione hasło?',
      alt: 'Usługa i jej baza.',
      rows: [{ name: 'stałe', desc: 'w pliku od dwóch lat', tag: 'bez końca', tone: 'no' }, { name: 'zmieniane co kwartał', desc: 'lepiej, ale', tag: 'miesiące', tone: 'host' }, { name: 'tworzone na godzinę', desc: 'potem nie działa', tag: 'godzina', tone: 'ok' }],
      note: 'Krótki czas broni także przed tym, o czym nie wiesz.' }] },
    { plik: 'petla', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Po co logi decyzji?',
      alt: 'Koło, które się kręci.',
      steps: [{ code: 'decyzja', lines: ['wpuścić', 'czy nie'], tone: 'net' }, { code: 'log', lines: ['kto, co,', 'dlaczego'], tone: 'net' }, { code: 'raport', lines: ['100 odmów', 'w środę'], tone: 'host' }, { code: 'reguła', lines: ['poprawiona', 'albo alarm'], tone: 'ok' }],
      note: 'Bez czytania koło staje na drugim kroku.' }] },
    { plik: 'baza', pytania: [49, 50, 51, 99, 100], svg: ['warstwy', {
      title: 'Kasia i baza produkcyjna',
      alt: 'To samo konto, dwa logowania.',
      rows: [{ name: '#5: VPN, passkey', desc: 'poziom 2', tag: 'wchodzi', tone: 'ok' }, { name: '#10: biuro, TOTP', desc: 'poziom 1', tag: 'step-up', tone: 'host' }, { name: 'potem', desc: 'dwie godziny, z nagraniem', tag: 'JIT i PAM', tone: 'net' }],
      note: 'Biuro nie podnosi poziomu.' }] },
    { plik: 'gosc', pytania: [52, 53, 54, 91, 92], svg: ['warstwy', {
      title: 'Gość i wiki',
      alt: 'Podłączył się w biurze.',
      rows: [{ name: 'sieć gości', desc: 'tylko Internet', tag: 'nie dojdzie', tone: 'ok' }, { name: 'wiki', desc: 'pyta o MFA', tag: 'nie wejdzie', tone: 'ok' }, { name: 'dziś', desc: 'żadne z nich nie działa', tag: 'czyta wszystko', tone: 'no' }],
      note: 'Jedna zapora może zawieść, dlatego są dwie.' }] },
    { plik: 'uslugi', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: 'Kto dzwoni?',
      alt: 'Trzy usługi pytają API.',
      rows: [{ name: 'wspólny klucz', desc: 'któraś z trzech', tag: 'nie wiadomo', tone: 'no' }, { name: 'własny certyfikat', desc: 'worker', tag: 'wiadomo', tone: 'ok' }, { name: 'i reguła', desc: 'worker może tylko czytać', tag: 'wolno mu tyle', tone: 'ok' }],
      note: 'Certyfikat mówi kto, a reguła, co wolno.' }] },
    { plik: 'filary', pytania: [58, 59, 60, 69], svg: ['warstwy', {
      title: 'Kupiliśmy bramę. Co dalej?',
      alt: 'Pięć filarów CISA.',
      rows: [{ name: 'tożsamość', desc: 'brama i MFA', tag: 'zaczęte', tone: 'ok' }, { name: 'urządzenia', desc: 'połowa nieznana', tag: 'brak', tone: 'no' }, { name: 'sieci', desc: 'w środku płasko', tag: 'brak', tone: 'no' }, { name: 'aplikacje', desc: 'ufają nagłówkom', tag: 'brak', tone: 'no' }, { name: 'dane', desc: 'nikt nie opisał', tag: 'brak', tone: 'no' }],
      note: 'Napastnik wybierze najsłabszy.' }] },
    { plik: 'pdp', pytania: [62, 63], svg: ['przeplyw', {
      title: 'Kto pyta, kto decyduje?',
      alt: 'Jedno żądanie.',
      steps: [{ code: 'PEP', lines: ['stoi przed', 'zasobem'], tone: 'ok' }, { code: 'PE', lines: ['podejmuje', 'decyzję'], tone: 'net' }, { code: 'PA', lines: ['wykonuje', 'ją'], tone: 'net' }, { code: 'PEP', lines: ['wpuszcza', 'albo nie'], tone: 'ok' }],
      note: 'PE i PA razem to PDP.' }] },
    { plik: 'miejsce', pytania: [64, 73, 74, 93], svg: ['warstwy', {
      title: '10 żądań, dwa modele',
      alt: 'Gdzie się różnią?',
      rows: [{ name: '2, 4, 6, 8, 10', desc: 'w biurze, coś nie gra', tag: 'tylko perymetr', tone: 'no' }, { name: '1, 3, 9', desc: 'poza biurem, w porządku', tag: 'tylko ZT', tone: 'ok' }, { name: '5', desc: 'VPN, wszystko gra', tag: 'oba', tone: 'net' }, { name: '7', desc: 'brak uprawnień, dom', tag: 'żaden', tone: 'net' }],
      note: 'Perymetr myli się w obie strony.' }] },
    { plik: 'start', pytania: [70], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Co zaboli najbardziej?',
      rows: [{ name: 'dane klientów', desc: 'ich strata zatrzyma firmę', tag: 'pierwsze', tone: 'no' }, { name: 'raporty', desc: 'ważne, da się odtworzyć', tag: 'drugie', tone: 'host' }, { name: 'wiki', desc: 'niemiło', tag: 'później', tone: 'ok' }],
      note: 'Produkt wybierz dopiero, gdy to wiesz.' }] },
  ],
  '08': [
    { plik: 'brama', pytania: [1, 2, 3, 93, 94], svg: ['przeplyw', {
      title: 'Skąd się wzięło 95 minut?',
      alt: 'Brama, piątek 10:12.',
      steps: [{ code: '10:12', lines: ['ręczna', 'zmiana'], tone: 'no' }, { code: '10:13', lines: ['błędy', 'u klientów'], tone: 'no' }, { code: 'do 11:48', lines: ['„jak było', 'wcześniej?”'], tone: 'no' }, { code: 'z Git', lines: ['poprzednia', 'wersja: chwila'], tone: 'ok' }],
      note: 'Najdłużej trwało przypominanie.' }] },
    { plik: 'zgoda', pytania: [4, 5, 6, 73, 81], svg: ['warstwy', {
      title: 'Trzy pytania przed wdrożeniem',
      alt: 'Wystarczy jedno „nie”.',
      rows: [{ name: 'billing 3.7.0', desc: 'jest wniosek, brak zgody', tag: 'stop', tone: 'no' }, { name: 'brama conf-77', desc: 'brak wniosku', tag: 'stop', tone: 'no' }, { name: 'worker 2.0.0', desc: 'jest zgoda, zły czas', tag: 'stop', tone: 'no' }, { name: 'worker 2.0.1', desc: 'wniosek, zgoda, czas', tag: 'jedź', tone: 'ok' }],
      note: 'Udane wdrożenie też mogło być bez zgody.' }] },
    { plik: 'okno', pytania: [7, 8, 9, 82], svg: ['przeplyw', {
      title: 'Zgoda miała godzinę',
      alt: 'CR-106.',
      steps: [{ code: '19.11 20:00', lines: ['okno', 'otwarte'], tone: 'ok' }, { code: '19.11 20:10', lines: ['billing', 'w oknie'], tone: 'ok' }, { code: '19.11 22:00', lines: ['okno', 'zamknięte'], tone: 'host' }, { code: '20.11 9:00', lines: ['worker', 'za późno'], tone: 'no' }],
      note: 'Wieczorem jest mało ludzi i ktoś dyżuruje.' }] },
    { plik: 'actuator', pytania: [10, 11, 12, 65, 76, 87], svg: ['warstwy', {
      title: 'Miało być, a jest',
      alt: 'Cztery pliki, dwa inne.',
      rows: [{ name: 'gateway.conf', desc: '78568d… i 78568d…', tag: 'zgodny', tone: 'ok' }, { name: 'application-prod.yml', desc: '7f1744… i 01f8a9…', tag: 'dryf', tone: 'no' }, { name: 'networkpolicy-db.yaml', desc: 'c43037… i c43037…', tag: 'zgodny', tone: 'ok' }, { name: 'sshd_config', desc: 'd65ec1… i 54af76…', tag: 'dryf', tone: 'no' }],
      note: 'Skrót mówi, że inaczej, a treść, co inaczej.' }] },
    { plik: 'ssh', pytania: [13, 14, 15, 88, 99, 100], svg: ['przeplyw', {
      title: 'Najpierw ślady, potem porządek',
      alt: 'PasswordAuthentication yes.',
      steps: [{ code: 'ślady', lines: ['skopiuj plik', 'i logi'], tone: 'net' }, { code: 'kto?', lines: ['i o której', 'godzinie'], tone: 'net' }, { code: 'logowania', lines: ['hasłem od', 'tej godziny'], tone: 'no' }, { code: 'przywróć', lines: ['z linii', 'bazowej'], tone: 'ok' }],
      note: 'Odwrotna kolejność kasuje odpowiedzi.' }] },
    { plik: 'awaryjne', pytania: [16, 17, 18, 77, 89, 90], svg: ['warstwy', {
      title: 'Dlaczego tyle pożarów?',
      alt: '2 z 8 wniosków, 25%.',
      rows: [{ name: 'zwykła droga', desc: 'CAB za tydzień', tag: 'za długo', tone: 'no' }, { name: '„awaryjna”', desc: 'od razu, bez testu', tag: 'skrót', tone: 'host' }, { name: 'standardowa', desc: 'testy i pipeline', tag: 'godzina', tone: 'ok' }],
      note: 'Przyspiesz drogę, a skrót przestanie kusić.' }] },
    { plik: 'wycofanie', pytania: [19, 20, 21, 64, 78, 91], svg: ['przeplyw', {
      title: 'A jeśli się nie uda?',
      alt: 'Plan wycofania.',
      steps: [{ code: 'wersja 2.0.0', lines: ['błędy', 'powyżej 1%'], tone: 'no' }, { code: 'decyzja', lines: ['wracamy', 'po 5 minutach'], tone: 'host' }, { code: 'komenda', lines: ['helm', 'rollback'], tone: 'net' }, { code: 'wersja 1.9.4', lines: ['działa,', 'sprawdzone'], tone: 'ok' }],
      note: 'CR-106 nie miał żadnego z tych kroków.' }] },
    { plik: 'skrot', pytania: [22, 23, 24, 63], svg: ['warstwy', {
      title: 'Co można pominąć w nocy?',
      alt: 'Zmiana awaryjna.',
      rows: [{ name: 'spotkanie', desc: 'porozmawiacie jutro', tag: 'można', tone: 'ok' }, { name: 'pełne testy', desc: 'rano, w tle', tag: 'można', tone: 'ok' }, { name: 'testy dymne', desc: '2 minuty: czy wstaje?', tag: 'nie można', tone: 'no' }, { name: 'przegląd po', desc: 'do dwóch dni', tag: 'nie można', tone: 'no' }],
      note: 'CR-107 bez testu dołożył 22 minuty awarii.' }] },
    { plik: 'cfr', pytania: [25, 26, 27, 69, 74, 83], svg: ['warstwy', {
      title: '3 z 10 się nie udały',
      alt: 'Duża czy mała zmiana?',
      rows: [{ name: '50 zmian naraz', desc: 'która zepsuła?', tag: 'szukaj pół dnia', tone: 'no' }, { name: '1 zmiana', desc: 'ta', tag: 'cofnij', tone: 'ok' }],
      note: 'Rzadsze wdrożenia oznaczają większe paczki.' }] },
    { plik: 'lead', pytania: [28, 29, 30, 70, 80], svg: ['przeplyw', {
      title: 'Gdzie stoi poprawka?',
      alt: 'Trzy dni do produkcji.',
      steps: [{ code: 'kod', lines: ['2 godziny', 'pracy'], tone: 'ok' }, { code: 'testy', lines: ['20 minut', 'maszyny'], tone: 'ok' }, { code: 'zgoda', lines: ['3 dni', 'czekania'], tone: 'no' }, { code: 'wdrożenie', lines: ['5 minut', 'i gotowe'], tone: 'ok' }],
      note: 'Gotowy wzór usuwa trzecie okienko.' }] },
    { plik: 'wniosek', pytania: [31, 32, 33], svg: ['warstwy', {
      title: '„Wpływ: brak”',
      alt: 'O co pyta formularz?',
      rows: [{ name: 'opis', desc: '„aktualizacja”', tag: 'nic nie wiemy', tone: 'no' }, { name: 'kto z tego korzysta?', desc: 'billing i worker', tag: 'wiemy', tone: 'ok' }, { name: 'nowe porty, dane?', desc: 'port 9090', tag: 'wiemy', tone: 'ok' }, { name: 'jak wrócić?', desc: 'helm rollback', tag: 'wiemy', tone: 'ok' }],
      note: 'Dostajesz tyle, o ile zapytasz.' }] },
    { plik: 'dokument', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kiedy zmiana jest skończona?',
      alt: 'Co trzeba odhaczyć?',
      rows: [{ name: 'działa na produkcji', desc: 'to dopiero połowa', tag: 'za wcześnie', tone: 'host' }, { name: 'diagram', desc: 'nowa strzałka', tag: 'jest', tone: 'ok' }, { name: 'linia bazowa', desc: 'nowy skrót', tag: 'jest', tone: 'ok' }],
      note: 'Bez tego jutro dobra zmiana wygląda jak dryf.' }] },
    { plik: 'zaleznosc', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Jedna cyfra w pom.xml',
      alt: 'PR od bota.',
      steps: [{ code: 'bot', lines: ['proponuje', '2.4.1'], tone: 'net' }, { code: 'testy', lines: ['przeszły', 'wszystkie'], tone: 'ok' }, { code: 'skan', lines: ['brak', 'nowych dziur'], tone: 'ok' }, { code: 'merge', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Bez wymaganych testów przycisk działa od razu.' }] },
    { plik: 'restart', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Restart bazy to nie tylko baza',
      alt: 'Kto stanie razem z nią?',
      rows: [{ name: 'baza', desc: 'restart 2 minuty', tag: 'stoi', tone: 'no' }, { name: 'billing', desc: 'traci połączenia', tag: 'stoi', tone: 'no' }, { name: 'worker', desc: 'traci połączenia', tag: 'stoi', tone: 'no' }],
      note: 'Zapytaj o to przed oknem.' }] },
    { plik: 'port', pytania: [43, 44, 45, 72, 95, 96], svg: ['warstwy', {
      title: 'Zmiana bez numeru',
      alt: 'Kogo zapytać?',
      rows: [{ name: 'pipeline', desc: 'wdraża z wnioskiem', tag: 'cisza', tone: 'ok' }, { name: 'Ola, ma wniosek', desc: 'CR-120, w oknie', tag: 'cisza', tone: 'ok' }, { name: 'Ola, brak wniosku', desc: 'port 22 otwarty', tag: 'alarm', tone: 'no' }],
      note: 'Może to nie Ola, tylko ktoś na jej koncie.' }] },
    { plik: 'lista', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Agent, który nie wstaje',
      alt: 'Ochrona działa, lista jest stara.',
      rows: [{ name: 'agent 2.0', desc: 'nie ma go na liście', tag: 'zatrzymany', tone: 'no' }, { name: 'agent i wpis', desc: 'w jednej zmianie', tag: 'działa', tone: 'ok' }, { name: 'lista wyłączona', desc: 'wejdzie każdy program', tag: 'nigdy tak', tone: 'no' }],
      note: 'Dopisz go w tym samym wniosku.' }] },
    { plik: 'exec', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Poprawka do pierwszego restartu',
      alt: 'kubectl exec.',
      steps: [{ code: 'obraz', lines: ['ma', 'błąd'], tone: 'no' }, { code: 'exec', lines: ['poprawiony', 'plik'], tone: 'host' }, { code: 'restart', lines: ['znowu', 'obraz'], tone: 'net' }, { code: 'błąd', lines: ['wrócił', 'sam'], tone: 'no' }],
      note: 'Popraw obraz, a zostanie na zawsze.' }] },
    { plik: 'git', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy serwer da się odtworzyć?',
      alt: 'Dysk padł w nocy.',
      rows: [{ name: 'plik tylko na nim', desc: 'nikt nie pamięta', tag: 'od zera', tone: 'no' }, { name: 'plik w Git', desc: 'kto, kiedy, dlaczego', tag: 'w kwadrans', tone: 'ok' }],
      note: 'Najpierw zbierz to, co jest dziś.' }] },
    { plik: 'autor', pytania: [55, 56, 57, 97], svg: ['warstwy', {
      title: 'Kto zatwierdził?',
      alt: 'PR na produkcję.',
      rows: [{ name: 'Jan napisał', desc: 'Jan zatwierdził', tag: 'jedna para oczu', tone: 'no' }, { name: 'Jan napisał', desc: 'Ola zatwierdziła', tag: 'dwie pary oczu', tone: 'ok' }],
      note: 'Ustawienie w repozytorium, a nie umowa.' }] },
    { plik: 'po', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co zostało po nocy?',
      alt: 'Zmiana awaryjna z 1:25.',
      rows: [{ name: 'hasło na chwilę', desc: 'nadal działa', tag: 'usuń', tone: 'no' }, { name: 'port na chwilę', desc: 'nadal otwarty', tag: 'zamknij', tone: 'no' }, { name: 'przyczyna', desc: 'jutro jeszcze pamiętamy', tag: 'zapisz', tone: 'ok' }],
      note: 'Po miesiącu nikt tego nie odtworzy.' }] },
    { plik: 'typy', pytania: [61, 62], svg: ['warstwy', {
      title: 'Trzy drogi zmiany',
      alt: 'Kto mówi „tak”?',
      rows: [{ name: 'standardowa', desc: 'wzór zatwierdzony wcześniej', tag: 'pipeline', tone: 'ok' }, { name: 'normalna', desc: 'ocena ryzyka', tag: 'właściciel, CAB', tone: 'net' }, { name: 'awaryjna', desc: 'szybko, przegląd potem', tag: 'dyżurny', tone: 'host' }],
      note: 'Każda z nich zostawia ślad.' }] },
    { plik: 'selfheal', pytania: [66, 67], svg: ['przeplyw', {
      title: 'Jak wraca stan z Git?',
      alt: 'Argo CD z selfHeal.',
      steps: [{ code: 'Git', lines: ['ma być', '3 repliki'], tone: 'ok' }, { code: 'ktoś', lines: ['ręcznie', 'zmienia na 1'], tone: 'no' }, { code: 'Argo CD', lines: ['widzi', 'różnicę'], tone: 'net' }, { code: 'klaster', lines: ['znowu', '3 repliki'], tone: 'ok' }],
      note: 'Twoją szybką poprawkę też cofnie.' }] },
    { plik: 'dora', pytania: [68], svg: ['warstwy', {
      title: 'Cztery pytania DORA',
      alt: 'I wyniki Atlasu.',
      rows: [{ name: 'jak często?', desc: 'wdrożenia', tag: '2,33 na tydzień', tone: 'net' }, { name: 'jak szybko?', desc: 'od commita', tag: '23,25 h', tone: 'net' }, { name: 'ile się psuje?', desc: '3 z 10', tag: '30%', tone: 'no' }, { name: 'jak długo naprawa?', desc: 'średnio', tag: '51,67 min', tone: 'host' }],
      note: 'Dwie o szybkości i dwie o jakości.' }] },
    { plik: 'mediana', pytania: [75, 84, 85, 86], svg: ['warstwy', {
      title: 'Średnia czy środek?',
      alt: 'Dwa różne pytania.',
      rows: [{ name: '38, 95, 22', desc: '155 : 3', tag: '51,67', tone: 'net' }, { name: '… 18 | 28,5 …', desc: 'środek z dziesięciu', tag: '23,25', tone: 'ok' }, { name: '10 w 30 dni', desc: '10 : 30 x 7', tag: '2,33', tone: 'net' }],
      note: 'Jedno wielkie opóźnienie psuje średnią, ale nie środek.' }] },
    { plik: 'expand', pytania: [79, 92, 98], svg: ['przeplyw', {
      title: 'Kolumnę usuwa się na końcu',
      alt: 'Migracja, którą da się cofnąć.',
      steps: [{ code: 'wersja 1', lines: ['stara', 'kolumna'], tone: 'net' }, { code: 'wersja 2', lines: ['dodana', 'nowa'], tone: 'ok' }, { code: 'wersja 3', lines: ['czyta', 'tylko nową'], tone: 'ok' }, { code: 'wersja 4', lines: ['usuń', 'starą'], tone: 'host' }],
      note: 'Helm cofa aplikację, a bazy nie.' }] },
  ],
  '09': [
    { plik: 'sluza', pytania: [1, 2, 3, 61, 62, 77, 89, 90], svg: ['przeplyw', {
      title: 'Jedna karta, trzy osoby',
      alt: 'Zwykłe drzwi i śluza.',
      steps: [{ code: 'karta', lines: ['odbicie', 'jedno'], tone: 'ok' }, { code: 'drzwi', lines: ['weszły', '3 osoby'], tone: 'no' }, { code: 'śluza', lines: ['drzwi 1', 'zamknięte'], tone: 'net' }, { code: 'drzwi 2', lines: ['wchodzi', 'jedna osoba'], tone: 'ok' }],
      note: 'Drugie drzwi czekają na pierwsze.' }] },
    { plik: 'odejscie', pytania: [4, 5, 6, 76, 85, 86, 93], svg: ['przeplyw', {
      title: 'Marek odszedł tydzień temu',
      alt: 'Co się wyłączyło?',
      steps: [{ code: 'kadry', lines: ['ostatni', 'dzień'], tone: 'net' }, { code: 'konto', lines: ['wyłączone', 'od razu'], tone: 'ok' }, { code: 'VPN', lines: ['wyłączony', 'od razu'], tone: 'ok' }, { code: 'karta', lines: ['nadal', 'otwiera drzwi'], tone: 'no' }],
      note: 'Jeden przycisk powinien gasić wszystkie trzy.' }] },
    { plik: 'podroz', pytania: [7, 8, 9, 78, 87, 88], svg: ['przeplyw', {
      title: 'Warszawa i Kraków w 30 minut',
      alt: 'Karta Anny.',
      steps: [{ code: '11:30', lines: ['Warszawa', 'wyjście'], tone: 'net' }, { code: '12:00', lines: ['Kraków', 'wejście'], tone: 'no' }, { code: '14:00', lines: ['najszybszy', 'możliwy przyjazd'], tone: 'host' }, { code: 'wniosek', lines: ['dwie karty', 'lub dwie osoby'], tone: 'no' }],
      note: 'Sprawdź oba nagrania i zegary drzwi.' }] },
    { plik: 'passback', pytania: [10, 11, 12, 64, 83, 84], svg: ['przeplyw', {
      title: 'Wejście, wejście',
      alt: 'Karta Oli.',
      steps: [{ code: '9:00', lines: ['wejście', 'do biura'], tone: 'ok' }, { code: '…', lines: ['wyjścia', 'nie ma'], tone: 'host' }, { code: '9:40', lines: ['wejście', 'do biura'], tone: 'no' }, { code: 'drzwi', lines: ['odmowa', 'i pytanie'], tone: 'ok' }],
      note: 'Kto był w środku, a kto przyłożył kartę?' }] },
    { plik: 'jan', pytania: [13, 14, 15, 81, 82], svg: ['warstwy', {
      title: 'Jan przy serwerowni',
      alt: 'Gdzie jest błąd?',
      rows: [{ name: 'lista uprawnień', desc: 'biuro, recepcja', tag: 'bez serwerowni', tone: 'ok' }, { name: 'czytnik', desc: 'powinien odmówić', tag: 'wpuścił', tone: 'no' }, { name: 'dziennik', desc: 'zapisał wejście', tag: 'widać błąd', tone: 'net' }],
      note: 'Dziennik zauważył, ale nikogo nie zatrzymał.' }] },
    { plik: 'noc', pytania: [16, 17, 18, 79, 91, 92], svg: ['warstwy', {
      title: 'Dwie nocne wizyty',
      alt: 'Kto miał zgłoszenie?',
      rows: [{ name: 'Piotr, 22:40', desc: 'zgłoszenie jest', tag: 'cisza', tone: 'ok' }, { name: 'Anna, 23:55', desc: 'brak zgłoszenia', tag: 'alarm', tone: 'no' }],
      note: 'Uprawnienie mieli oboje.' }] },
    { plik: 'klon', pytania: [19, 20, 21, 67, 94], svg: ['warstwy', {
      title: 'O co pyta czytnik?',
      alt: 'I co usłyszy złodziej?',
      rows: [{ name: 'karta 125 kHz', desc: '„numer 4711”', tag: 'zawsze to samo', tone: 'no' }, { name: 'karta z kluczem', desc: 'odpowiedź na nowe pytanie', tag: 'za każdym inna', tone: 'ok' }, { name: 'i PIN', desc: 'trzeba go znać', tag: 'masz go w głowie', tone: 'ok' }],
      note: 'Stary czytnik psuje nawet nową kartę.' }] },
    { plik: 'ewak', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Drzwi na papierosa',
      alt: 'Co wolno zrobić?',
      rows: [{ name: 'podpórka', desc: 'wejdzie każdy z ulicy', tag: 'źle', tone: 'no' }, { name: 'kłódka', desc: 'w pożarze nikt nie wyjdzie', tag: 'zabronione', tone: 'no' }, { name: 'alarm i kamera', desc: 'otwiera się, ale głośno', tag: 'dobrze', tone: 'ok' }],
      note: 'I wskaż inne miejsce dla palących.' }] },
    { plik: 'nagrania', pytania: [25, 26, 27, 70], svg: ['przeplyw', {
      title: 'Kiedy znika film?',
      alt: 'Incydent wykryto po 5 dniach.',
      steps: [{ code: 'dzień 0', lines: ['włamanie', 'nagrane'], tone: 'net' }, { code: 'dzień 1', lines: ['film', 'skasowany'], tone: 'no' }, { code: 'dzień 5', lines: ['ktoś', 'zauważył'], tone: 'host' }, { code: 'dzień 30', lines: ['tyle wystarczy', 'prawo: 3 mies.'], tone: 'ok' }],
      note: 'Film musi żyć dłużej niż niewiedza.' }] },
    { plik: 'pudelko', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Małe pudełko w szafie',
      alt: 'Skąd się wzięło?',
      steps: [{ code: 'człowiek', lines: ['wszedł', 'do szafy'], tone: 'no' }, { code: 'pudełko', lines: ['wpięte', 'w port 14'], tone: 'no' }, { code: 'modem', lines: ['łączy się', 'z domem'], tone: 'no' }, { code: '802.1X', lines: ['port pyta:', 'kim jesteś?'], tone: 'ok' }],
      note: 'Port wyłącz, a pudełko zachowaj.' }] },
    { plik: 'goscie', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto jest teraz w budynku?',
      alt: 'Pytanie strażaka.',
      rows: [{ name: 'bez rejestru', desc: '„chyba ktoś był”', tag: 'nie wiadomo', tone: 'no' }, { name: 'z rejestrem', desc: '3 gości, sala 2', tag: 'wiadomo', tone: 'ok' }],
      note: 'Rejestr przydaje się nie tylko ochronie.' }] },
    { plik: 'laptop', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Laptop zniknął z auta',
      alt: 'Co zobaczy złodziej?',
      rows: [{ name: 'bez szyfrowania', desc: 'wyjmie dysk i czyta', tag: 'wyciek danych', tone: 'no' }, { name: 'z szyfrowaniem', desc: 'ciąg losowych bajtów', tag: 'strata sprzętu', tone: 'ok' }, { name: 'zdalne wymazanie', desc: 'gdy wejdzie do sieci', tag: 'może nigdy', tone: 'host' }],
      note: 'O szyfrowaniu decydujesz przed kradzieżą.' }] },
    { plik: 'woda', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Woda pod podłogą',
      alt: 'Trzy linie obrony.',
      rows: [{ name: 'rury', desc: 'nie nad serwerami', tag: 'nie zaleje', tone: 'ok' }, { name: 'czujnik', desc: 'pierwsze krople', tag: 'zdążysz', tone: 'ok' }, { name: 'kopia', desc: 'w innym budynku', tag: 'odtworzysz', tone: 'ok' }],
      note: 'Kopia w tym samym pokoju też zmoknie.' }] },
    { plik: 'gaz', pytania: [40, 41, 42, 68], svg: ['warstwy', {
      title: 'Co wyleci z sufitu?',
      alt: 'Pożar jednej szafy.',
      rows: [{ name: 'woda', desc: 'zalewa wszystkie szafy', tag: 'sprzęt stracony', tone: 'no' }, { name: 'gaz', desc: 'gasi i znika', tag: 'sprzęt działa', tone: 'ok' }, { name: 'alarm przed gazem', desc: 'ludzie wychodzą', tag: 'musi być', tone: 'host' }],
      note: 'Wczesny czujnik poczuje dym przed płomieniem.' }] },
    { plik: 'cieplo', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Noc bez klimatyzacji',
      alt: 'Kiedy ktoś się dowie?',
      steps: [{ code: '1:00', lines: ['klimatyzacja', 'staje'], tone: 'no' }, { code: '1:20', lines: ['28 stopni', 'alarm'], tone: 'host' }, { code: '1:21', lines: ['druga', 'przejmuje'], tone: 'ok' }, { code: '3:00', lines: ['bez alarmu:', 'serwery gasną'], tone: 'no' }],
      note: 'Alarm daje czas, a drugi klimatyzator spokój.' }] },
    { plik: 'auto', pytania: [46, 47, 48, 63], svg: ['warstwy', {
      title: 'Kto przejdzie?',
      alt: 'Przed głównym wejściem.',
      rows: [{ name: 'nic', desc: 'ludzie i auta', tag: 'wjedzie', tone: 'no' }, { name: 'szlaban', desc: 'rozpędzone auto go złamie', tag: 'może wjedzie', tone: 'host' }, { name: 'bollardy', desc: 'ludzie między słupkami', tag: 'nie wjedzie', tone: 'ok' }],
      note: 'Kamera tylko by to nagrała.' }] },
    { plik: 'szafa', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Szafa obok ekspresu',
      alt: 'Kto może wpiąć kabel?',
      rows: [{ name: 'otwarta', desc: 'każdy, kto robi kawę', tag: 'port wolny', tone: 'no' }, { name: 'na kluczyk', desc: 'klucz pasuje do wielu', tag: 'trochę lepiej', tone: 'host' }, { name: 'na kartę', desc: 'lista osób i zapis', tag: 'wiadomo kto', tone: 'ok' }],
      note: 'Zacznij od spisania, gdzie takie stoją.' }] },
    { plik: 'kosz', pytania: [52, 53, 54, 74], svg: ['przeplyw', {
      title: 'Droga wydruku',
      alt: 'Dane klientów na papierze.',
      steps: [{ code: 'biurko', lines: ['kartka', 'niepotrzebna'], tone: 'net' }, { code: 'kosz', lines: ['ktoś obcy', 'opróżnia'], tone: 'host' }, { code: 'kontener', lines: ['stoi', 'na ulicy'], tone: 'no' }, { code: 'niszczarka', lines: ['obok', 'drukarki'], tone: 'ok' }],
      note: 'Wygra to, co stoi bliżej.' }] },
    { plik: 'biurko', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Karta na biurku',
      alt: 'Dziesięć minut nieuwagi.',
      rows: [{ name: 'ktoś ją bierze', desc: 'wchodzi jako Ty', tag: 'dziennik: Ty', tone: 'no' }, { name: 'odkłada', desc: 'niczego nie zauważysz', tag: 'cisza', tone: 'no' }, { name: 'karta i PIN', desc: 'PIN masz w głowie', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Dziennik zna kartę, a nie człowieka.' }] },
    { plik: 'dwa', pytania: [58, 59, 60, 80], svg: ['warstwy', {
      title: 'Dwa zwyczajne dzienniki',
      alt: 'Obok siebie już nie.',
      rows: [{ name: 'karta, 9:00', desc: 'jan, biuro w Warszawie', tag: 'zwyczajne', tone: 'ok' }, { name: 'VPN, 9:12', desc: 'jan, z innego kraju', tag: 'zwyczajne', tone: 'ok' }, { name: 'razem', desc: 'jeden Jan, dwa miejsca', tag: 'alarm', tone: 'no' }],
      note: 'Nazwy użytkowników muszą się zgadzać.' }] },
    { plik: 'fail', pytania: [65, 66, 95, 96], svg: ['warstwy', {
      title: 'Nie ma prądu',
      alt: 'Co zrobią drzwi?',
      rows: [{ name: 'droga ewakuacyjna', desc: 'fail-safe, chroni ludzi', tag: 'otwarte', tone: 'ok' }, { name: 'sejf z kopiami', desc: 'fail-secure, chroni dane', tag: 'zamknięte', tone: 'net' }, { name: 'serwerownia', desc: 'wyjdziesz zawsze', tag: 'nie wejdziesz', tone: 'host' }],
      note: 'Gdzie jest człowiek, tam wygrywa fail-safe.' }] },
    { plik: 'prad', pytania: [72], svg: ['przeplyw', {
      title: 'Co działa bez prądu?',
      alt: 'Zanik o 14:00.',
      steps: [{ code: '14:00:00', lines: ['UPS', 'od razu'], tone: 'ok' }, { code: '14:00:30', lines: ['generator', 'startuje'], tone: 'net' }, { code: '14:01', lines: ['generator', 'przejmuje'], tone: 'ok' }, { code: 'jutro', lines: ['paliwo', 'trzeba dowieźć'], tone: 'host' }],
      note: 'Bez UPS serwery zgasłyby w pierwszej sekundzie.' }] },
    { plik: 'chmura', pytania: [71, 99, 100], svg: ['warstwy', {
      title: 'Czyj to budynek?',
      alt: 'Aplikacja w chmurze.',
      rows: [{ name: 'centrum danych', desc: 'płot, ochrona, gaszenie', tag: 'dostawca', tone: 'net' }, { name: 'biuro i szafy', desc: 'karty, goście', tag: 'Atlas', tone: 'host' }, { name: 'laptopy i kopie', desc: 'szyfrowanie, sejf', tag: 'Atlas', tone: 'host' }],
      note: 'Dowód od dostawcy: SOC 2 typ II, ISO 27001.' }] },
    { plik: 'alerty', pytania: [75, 97, 98], svg: ['warstwy', {
      title: '13 zdarzeń, 6 pytań',
      alt: 'Policz sam.',
      rows: [{ name: 'w laboratorium', desc: '6 z 13', tag: '46,2%', tone: 'no' }, { name: 'w prawdziwym biurze', desc: 'kilka z tysięcy', tag: 'ułamek', tone: 'host' }],
      note: 'Tysięcy wierszy nikt nie przeczyta, a reguła tak.' }] },
  ],
  '10': [
    { plik: 'weekend', pytania: [1, 2, 3, 68, 78, 87, 88], svg: ['przeplyw', {
      title: '72 godziny od piątku',
      alt: 'RODO, wykryto o 21:30.',
      steps: [{ code: 'pt 21:30', lines: ['zegar', 'rusza'], tone: 'no' }, { code: 'sob, nd', lines: ['zegar', 'idzie dalej'], tone: 'host' }, { code: 'pn 9:00', lines: ['zostało', '12,5 godziny'], tone: 'host' }, { code: 'pn 21:30', lines: ['koniec', 'terminu'], tone: 'no' }],
      note: 'Wyślij, co wiesz, a resztę dopisz później.' }] },
    { plik: 'bank', pytania: [4, 5, 6, 73, 99], svg: ['przeplyw', {
      title: 'Skąd się wzięły 2 godziny?',
      alt: 'Atlas, bank i nadzór.',
      steps: [{ code: 'Atlas', lines: ['2 godziny', 'z umowy'], tone: 'host' }, { code: 'bank', lines: ['4 godziny', 'z DORA'], tone: 'net' }, { code: 'nadzór', lines: ['dostaje', 'zgłoszenie'], tone: 'ok' }, { code: 'noc', lines: ['ktoś musi', 'odebrać'], tone: 'no' }],
      note: 'Im dalej od nadzoru, tym mniej czasu.' }] },
    { plik: 'iso', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Co potwierdza certyfikat?',
      alt: 'ISO 27001 i dziurawy VPN.',
      rows: [{ name: 'jest sposób działania', desc: 'sprawdził audytor', tag: 'tak', tone: 'ok' }, { name: 'dotyczy działu X', desc: 'napisane w zakresie', tag: 'zobacz', tone: 'host' }, { name: 'VPN jest załatany', desc: 'tego nikt nie obiecał', tag: 'nie', tone: 'no' }],
      note: 'Zapytaj o zakres i o dowody.' }] },
    { plik: 'nis2', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Czy podlegamy NIS2?',
      alt: 'Dwa pytania i zapis.',
      steps: [{ code: 'sektor', lines: ['czy jest', 'na liście?'], tone: 'net' }, { code: 'wielkość', lines: ['średnia', 'lub duża?'], tone: 'net' }, { code: 'kategoria', lines: ['kluczowy', 'czy ważny?'], tone: 'host' }, { code: 'zapis', lines: ['wynik', 'z powodem'], tone: 'ok' }],
      note: 'Odpowiedź „nie” też zapisz.' }] },
    { plik: 'csf', pytania: [13, 14, 15, 61, 62, 80, 81, 82], svg: ['warstwy', {
      title: 'Gdzie Atlas ma mało?',
      alt: 'Sześć funkcji CSF 2.0.',
      rows: [{ name: 'Govern', desc: 'kto rządzi, nowość w 2.0', tag: '3', tone: 'ok' }, { name: 'Identify', desc: 'co mamy?', tag: '2', tone: 'host' }, { name: 'Protect', desc: 'zamki', tag: '4', tone: 'ok' }, { name: 'Detect', desc: 'czujniki', tag: '1', tone: 'no' }, { name: 'Respond', desc: 'co robimy?', tag: '1', tone: 'no' }, { name: 'Recover', desc: 'jak wracamy?', tag: '1', tone: 'no' }],
      note: 'Kolejny zamek nie zastąpi czujnika.' }] },
    { plik: 'klucz', pytania: [16, 17, 18], svg: ['warstwy', {
      title: '„Dane były zaszyfrowane”',
      alt: 'Czy ludziom coś grozi?',
      rows: [{ name: 'klucz bezpieczny', desc: 'złodziej ma tylko szum', tag: 'małe ryzyko', tone: 'ok' }, { name: 'klucz też wyciekł', desc: 'złodziej czyta dane', tag: 'zgłoś do UODO', tone: 'no' }],
      note: 'Zawsze pytaj, gdzie leżał klucz.' }] },
    { plik: 'kary', pytania: [19, 20, 21, 70, 71, 72, 77, 93, 94, 95, 96], svg: ['warstwy', {
      title: 'Weź większą kwotę',
      alt: 'Obrót 900 mln EUR.',
      rows: [{ name: 'NIS2 kluczowy', desc: '10 mln lub 2%', tag: '18 mln', tone: 'no' }, { name: 'NIS2 ważny', desc: '7 mln lub 1,4%', tag: '12,6 mln', tone: 'host' }, { name: 'RODO', desc: '20 mln lub 4%', tag: '36 mln', tone: 'no' }],
      note: 'Przy 120 mln obrotu wygrywają kwoty stałe.' }] },
    { plik: 'zarzad', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kto odpowiada?',
      alt: 'NIS2 mówi o zarządzie.',
      rows: [{ name: 'szkoli się', desc: 'lista obecności', tag: 'dowód', tone: 'ok' }, { name: 'zatwierdza', desc: 'uchwała', tag: 'dowód', tone: 'ok' }, { name: '„to sprawa IT”', desc: 'nie da się przekazać', tag: 'nie działa', tone: 'no' }],
      note: 'Bez zapisu nie da się tego wykazać.' }] },
    { plik: 'kanaly', pytania: [25, 26, 27, 74, 75], svg: ['warstwy', {
      title: 'Do kogo dzwonić?',
      alt: 'Jeden incydent, kilka numerów.',
      rows: [{ name: 'właściwy CSIRT', desc: 'NASK, GOV lub MON', tag: 'pomaga', tone: 'net' }, { name: 'UODO', desc: 'gdy są dane osobowe', tag: '72 h', tone: 'no' }, { name: 'KNF', desc: 'gdy chodzi o finanse', tag: 'nadzór', tone: 'net' }, { name: 'policja', desc: 'ściga sprawców', tag: 'nie zastępuje', tone: 'host' }],
      note: 'Konta i loginy załóż przed incydentem.' }] },
    { plik: 'sbom', pytania: [28, 29, 30, 100], svg: ['przeplyw', {
      title: '„Czy macie log4j?”',
      alt: 'Klient dzwoni o 10:00.',
      steps: [{ code: 'build', lines: ['zapisuje', 'listę'], tone: 'ok' }, { code: 'wydanie 3.2', lines: ['ma swój', 'SBOM'], tone: 'ok' }, { code: 'szukanie', lines: ['jedna', 'komenda'], tone: 'net' }, { code: '10:20', lines: ['odpowiedź', 'dla klienta'], tone: 'ok' }],
      note: 'Trzymaj listę każdej wydanej wersji.' }] },
    { plik: 'polityka', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Polityka z 2019 roku',
      alt: 'Co się od tego czasu zmieniło?',
      rows: [{ name: '2019', desc: 'serwerownia w piwnicy', tag: 'opisana', tone: 'ok' }, { name: '2022', desc: 'przejście do chmury', tag: 'brak', tone: 'no' }, { name: '2026', desc: 'nowe przepisy', tag: 'brak', tone: 'no' }],
      note: 'Przegląd raz w roku i po dużej zmianie.' }] },
    { plik: 'soa', pytania: [34, 35, 36, 66], svg: ['warstwy', {
      title: '„Nie dotyczy”, bo…',
      alt: 'Deklaracja stosowania.',
      rows: [{ name: 'puste pole', desc: 'może ktoś zapomniał?', tag: 'źle', tone: 'no' }, { name: '„za drogie”', desc: 'to nie jest ocena ryzyka', tag: 'źle', tone: 'no' }, { name: '„brak serwerowni”', desc: 'wszystko w chmurze', tag: 'dobrze', tone: 'ok' }],
      note: 'Jedno zdanie wystarczy, ale musi być.' }] },
    { plik: 'dora', pytania: [37, 38, 39, 69, 97, 98], svg: ['przeplyw', {
      title: 'Co mija wcześniej?',
      alt: 'DORA, wykryto o 2:00.',
      steps: [{ code: '2:00', lines: ['wykrycie', 'start doby'], tone: 'net' }, { code: '23:00', lines: ['klasyfikacja', 'start 4 godzin'], tone: 'net' }, { code: '2:00', lines: ['koniec', 'doby'], tone: 'no' }, { code: '3:00', lines: ['koniec', '4 godzin'], tone: 'host' }],
      note: 'Liczy się wcześniejszy: 2:00.' }] },
    { plik: 'cra', pytania: [40, 41, 42, 76], svg: ['przeplyw', {
      title: 'Dziura w Twoim produkcie',
      alt: 'CRA, ktoś ją już atakuje.',
      steps: [{ code: 'wiadomość', lines: ['trafia do', 'PSIRT'], tone: 'net' }, { code: '24 godziny', lines: ['pierwsze', 'ostrzeżenie'], tone: 'no' }, { code: '72 godziny', lines: ['więcej', 'szczegółów'], tone: 'host' }, { code: 'poprawka', lines: ['i raport', 'końcowy'], tone: 'ok' }],
      note: 'Cicha poprawka nie zastąpi zgłoszenia.' }] },
    { plik: 'cis', pytania: [43, 44, 45, 65], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'CIS, grupa IG1.',
      rows: [{ name: 'spis', desc: 'co w ogóle mamy?', tag: '1', tone: 'ok' }, { name: 'łatanie', desc: 'co jest dziurawe?', tag: '2', tone: 'ok' }, { name: 'MFA', desc: 'kto wchodzi?', tag: '3', tone: 'ok' }, { name: 'kopie', desc: 'jak wrócimy?', tag: '4', tone: 'ok' }],
      note: '56 rzeczy na start, reszta później.' }] },
    { plik: 'terminy', pytania: [46, 47, 48, 67, 79, 85, 86, 89, 91], svg: ['przeplyw', {
      title: 'Trzy zegary naraz',
      alt: 'Wykryto 27.11 o 21:30.',
      steps: [{ code: '28.11 13:15', lines: ['DORA', 'wstępne'], tone: 'no' }, { code: '28.11 21:30', lines: ['NIS2', 'ostrzeżenie'], tone: 'no' }, { code: '30.11 21:30', lines: ['NIS2 i RODO', '72 godziny'], tone: 'host' }, { code: '01.12 13:15', lines: ['DORA', 'pośredni'], tone: 'net' }],
      note: 'Klasyfikacja o 9:15 uruchomiła zegar DORA.' }] },
    { plik: 'dowod', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Skąd wiadomo, że kopie działają?',
      alt: 'Pytanie audytora.',
      rows: [{ name: 'polityka', desc: '„robimy kopie”', tag: 'obietnica', tone: 'host' }, { name: 'zielony zapis', desc: 'plik powstał', tag: 'połowa', tone: 'host' }, { name: 'protokół', desc: 'odtworzono w 42 minuty', tag: 'dowód', tone: 'ok' }],
      note: 'Sprawdza się powrót, a nie zapis.' }] },
    { plik: 'chmura', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'My czy oni?',
      alt: 'Przy każdym obowiązku jedno słowo.',
      rows: [{ name: 'budynek i dyski', desc: 'raport SOC 2', tag: 'oni', tone: 'net' }, { name: 'konta i hasła', desc: 'MFA, przeglądy', tag: 'my', tone: 'host' }, { name: 'otwarty bucket', desc: 'nasze ustawienie', tag: 'my', tone: 'host' }, { name: 'kopie danych', desc: '„myślałem, że oni”', tag: 'nikt?', tone: 'no' }],
      note: 'Pustych miejsc szukaj najpierw.' }] },
    { plik: 'wiemy', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dobre pierwsze zgłoszenie',
      alt: 'Po dobie nikt nie wie wszystkiego.',
      rows: [{ name: 'wiemy', desc: 'kiedy i które systemy', tag: 'napisz', tone: 'ok' }, { name: 'sprawdzamy', desc: 'ile osób', tag: 'też napisz', tone: 'ok' }, { name: 'zgadujemy', desc: '„chyba nic nie wyciekło”', tag: 'nie pisz', tone: 'no' }],
      note: 'Potem dosyłasz uzupełnienie.' }] },
    { plik: 'luki', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kiedy luka zniknie?',
      alt: 'Trzy pola w tabeli.',
      rows: [{ name: '„zespół, wkrótce”', desc: 'nie ma kogo zapytać', tag: 'nigdy', tone: 'no' }, { name: 'Ola, do 31 marca', desc: 'alarmy z 5 systemów', tag: '31 marca', tone: 'ok' }],
      note: 'Po czym poznacie, że gotowe?' }] },
    { plik: 'iso93', pytania: [63, 64, 83, 84], svg: ['warstwy', {
      title: 'Z czego składa się 93?',
      alt: 'Załącznik A, ISO 27001:2022.',
      rows: [{ name: 'organizacyjne', desc: 'Atlas ma 5', tag: '37', tone: 'net' }, { name: 'ludzkie', desc: 'Atlas ma 1', tag: '8', tone: 'net' }, { name: 'fizyczne', desc: 'Atlas ma 1', tag: '14', tone: 'net' }, { name: 'technologiczne', desc: 'Atlas ma 5', tag: '34', tone: 'net' }],
      note: '114 miało stare wydanie z 2013 roku.' }] },
    { plik: 'koniec', pytania: [90, 92], svg: ['przeplyw', {
      title: 'Dlaczego DORA kończy później?',
      alt: 'Miesiąc liczony od czego innego.',
      steps: [{ code: '30.11 21:30', lines: ['NIS2', 'zgłoszenie'], tone: 'net' }, { code: '30.12 21:30', lines: ['NIS2', 'końcowy'], tone: 'ok' }, { code: '01.12 13:15', lines: ['DORA', 'pośredni'], tone: 'net' }, { code: '31.12 13:15', lines: ['DORA', 'końcowy'], tone: 'ok' }],
      note: 'W laboratorium miesiąc to 30 dni.' }] },
  ],
  '11': [
    { plik: 'log4j', pytania: [1, 2, 3, 49, 50, 51], svg: ['przeplyw', {
      title: 'Skąd się wziął Log4j?',
      alt: 'Nikt go nie dodawał.',
      steps: [{ code: 'pom.xml', lines: ['raporty', '3.0'], tone: 'ok' }, { code: 'raporty', lines: ['przynoszą', 'log4j'], tone: 'host' }, { code: 'log4j-core', lines: ['2.14.1', 'w aplikacji'], tone: 'no' }, { code: 'BOM', lines: ['wymusza', '2.24.3'], tone: 'ok' }],
      note: 'mvn dependency:tree pokaże całą drogę.' }] },
    { plik: 'webhook', pytania: [4, 5, 6, 73, 80], svg: ['przeplyw', {
      title: '„Bank potwierdza wypłatę”',
      alt: 'Kto to wysłał?',
      steps: [{ code: 'ktoś', lines: ['zna adres', 'bez sekretu'], tone: 'no' }, { code: 'API', lines: ['liczy podpis', 'nie zgadza się'], tone: 'net' }, { code: 'odpowiedź', lines: ['401', 'odrzucone'], tone: 'ok' }, { code: 'wypłata', lines: ['bez', 'zmian'], tone: 'ok' }],
      note: 'Ten sam test uruchamiaj przy każdej zmianie.' }] },
    { plik: 'sod', pytania: [7, 8, 9, 67], svg: ['warstwy', {
      title: 'Prosi i zatwierdza',
      alt: 'Wypłata 50 000 zł.',
      rows: [{ name: 'Jan prosi', desc: 'Jan zatwierdza', tag: '403', tone: 'no' }, { name: 'Jan prosi', desc: 'Ola zatwierdza', tag: '200', tone: 'ok' }],
      note: 'Testuj pierwszy wiersz, nie tylko drugi.' }] },
    { plik: 'actuator', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Co widać z Internetu?',
      alt: 'Port publiczny i wewnętrzny.',
      rows: [{ name: ':8080/actuator/env', desc: 'hasła i tokeny', tag: 'dziś: 200', tone: 'no' }, { name: ':8080/actuator/health', desc: 'niepotrzebne na zewnątrz', tag: 'po: 404', tone: 'ok' }, { name: ':9090/actuator/health', desc: 'dla monitoringu', tag: 'po: 200', tone: 'ok' }],
      note: 'Sprawdzaj z zewnątrz, a nie z serwera.' }] },
    { plik: 'kafka', pytania: [13, 14, 15, 52, 53, 54], svg: ['przeplyw', {
      title: 'Kto może wysłać wniosek?',
      alt: 'Temat payouts.requests.',
      steps: [{ code: 'API wypłat', lines: ['może', 'pisać'], tone: 'ok' }, { code: 'inna usługa', lines: ['ACL:', 'odmowa'], tone: 'no' }, { code: 'wiadomość', lines: ['JSON,', 'tylko dane'], tone: 'ok' }, { code: 'konsument', lines: ['sprawdza', 'pola'], tone: 'ok' }],
      note: 'ACL pilnuje nadawcy, a JSON treści.' }] },
    { plik: 'audyt', pytania: [16, 17, 18, 74, 97], svg: ['warstwy', {
      title: 'Kto może zmienić historię?',
      alt: 'Dziennik zatwierdzeń.',
      rows: [{ name: 'ta sama baza', desc: 'UPDATE i DELETE', tag: 'można wymazać', tone: 'no' }, { name: 'eksport do SIEM', desc: 'już dziś, na chwilę', tag: 'kopia zostaje', tone: 'host' }, { name: 'tylko dopisywanie', desc: 'docelowo', tag: 'nie da się', tone: 'ok' }],
      note: 'Dlatego F6 może poczekać, a F3 nie.' }] },
    { plik: 'idor', pytania: [19, 20, 21, 75, 92], svg: ['warstwy', {
      title: 'Wypłata firmy B',
      alt: 'Pyta firma A.',
      rows: [{ name: 'dziś', desc: 'GET /payouts/18', tag: 'dane firmy B', tone: 'no' }, { name: 'po poprawce', desc: 'AND org = A', tag: '404', tone: 'ok' }],
      note: 'Nie jest blokerem, a i tak zrób to wcześniej.' }] },
    { plik: 'eksport', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dwa miliony wierszy',
      alt: 'Ile naraz w pamięci?',
      rows: [{ name: 'cała lista', desc: '2 000 000', tag: 'pada', tone: 'no' }, { name: 'strumień', desc: 'po 500', tag: 'działa', tone: 'ok' }, { name: 'strumień i limit', desc: 'po 500, do 100 000', tag: 'działa zawsze', tone: 'ok' }],
      note: 'Pamięć nie powinna rosnąć z liczbą wierszy.' }] },
    { plik: 'kopie', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Ile stracimy?',
      alt: 'Próba odtworzenia.',
      steps: [{ code: '2:00', lines: ['ostatnia', 'kopia'], tone: 'ok' }, { code: '11:00', lines: ['awaria', 'bazy'], tone: 'no' }, { code: 'RPO', lines: ['9 godzin', 'danych'], tone: 'no' }, { code: 'RTO', lines: ['odtworzenie', '3 godziny'], tone: 'host' }],
      note: 'Bez próby te dwie liczby są zgadywaniem.' }] },
    { plik: 'nocne', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kiedy zadzwonić?',
      alt: 'Zatwierdzenia wypłat.',
      rows: [{ name: 'wtorek, 11:00', desc: 'zwykła praca', tag: 'cisza', tone: 'ok' }, { name: 'niedziela, 3:00', desc: 'o tej porze nikt nie pracuje', tag: 'alarm', tone: 'no' }, { name: '12 odmów z rzędu', desc: 'ktoś próbuje', tag: 'alarm', tone: 'no' }],
      note: 'Alarm na wszystko szybko ktoś wyłączy.' }] },
    { plik: 'testy', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Dwa rodzaje pytań',
      alt: 'Testy przechodzą. I co?',
      rows: [{ name: 'funkcjonalne', desc: 'czy wypłata wychodzi?', tag: 'tak', tone: 'ok' }, { name: 'bezpieczeństwa', desc: 'czy cudza też wyjdzie?', tag: 'nikt nie pytał', tone: 'no' }],
      note: 'Zielone odpowiada tylko na zadane pytanie.' }] },
    { plik: 'kryteria', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Najpierw miarka, potem pomiar',
      alt: 'Kolejność ma znaczenie.',
      steps: [{ code: '1 grudnia', lines: ['kryteria', 'podpisane'], tone: 'ok' }, { code: '5 grudnia', lines: ['przegląd,', '6 blokerów'], tone: 'net' }, { code: '8 grudnia', lines: ['„to może', 'CVSS 9?”'], tone: 'no' }, { code: 'decyzja', lines: ['według', '1 grudnia'], tone: 'ok' }],
      note: 'Zmiana w trzecim kroku psuje cały przegląd.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 76], svg: ['warstwy', {
      title: 'Czyj podpis?',
      alt: 'Ryzyko, które zostaje.',
      rows: [{ name: 'zespół', desc: 'zna kod', tag: 'doradza', tone: 'net' }, { name: 'właściciel usługi', desc: 'odpowie za stratę', tag: 'podpisuje', tone: 'ok' }, { name: 'data przeglądu', desc: '1 marca', tag: 'zgoda wygasa', tone: 'ok' }],
      note: 'Podpisuje ten, kto zapłaci.' }] },
    { plik: 'dowod', pytania: [40, 41, 42], svg: ['warstwy', {
      title: '„Poprawione”',
      alt: 'Co to znaczy?',
      rows: [{ name: 'wpis w zgłoszeniu', desc: 'ktoś tak napisał', tag: 'słowo', tone: 'no' }, { name: 'ręczna próba', desc: 'działało we wtorek', tag: 'jeden dzień', tone: 'host' }, { name: 'test w CI', desc: 'przy każdej zmianie', tag: 'dowód', tone: 'ok' }],
      note: 'Poproś o wynik testu, a nie o status.' }] },
    { plik: 'stop', pytania: [43, 44, 45, 79], svg: ['przeplyw', {
      title: 'Zatrzymaj wypłaty',
      alt: 'Incydent o 3:00.',
      steps: [{ code: '3:00', lines: ['alarm', 'dzwoni'], tone: 'no' }, { code: '3:05', lines: ['przełącznik', 'wypłaty stoją'], tone: 'ok' }, { code: '3:06', lines: ['reszta', 'działa'], tone: 'ok' }, { code: 'do 7:00', lines: ['klasyfikacja', 'i zgłoszenia'], tone: 'host' }],
      note: 'Funkcja Respond nie miała ani jednego ustalenia.' }] },
    { plik: 'raport', pytania: [46, 47, 48, 58, 59, 60, 100], svg: ['warstwy', {
      title: 'Jedna strona dla zarządu',
      alt: 'Pięć minut czytania.',
      rows: [{ name: 'co znaleziono?', desc: '10 ustaleń', tag: '6 blokerów', tone: 'net' }, { name: 'co naprawiono?', desc: '6, każde z testem', tag: 'dowody', tone: 'ok' }, { name: 'co zostało?', desc: '4, terminy 30 i 90 dni', tag: 'otwarte', tone: 'host' }, { name: 'startujemy?', desc: 'tak, gdy testy zielone', tag: 'podpis', tone: 'ok' }],
      note: 'Bank poprosi o to samo.' }] },
    { plik: 'logi', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Numer konta w logu',
      alt: 'Kto go zobaczy?',
      rows: [{ name: 'DEBUG', desc: '61 1090 1014 0000 0712…', tag: 'każdy z logami', tone: 'no' }, { name: 'INFO i maska', desc: '61 1090 **** ****', tag: 'nikt', tone: 'ok' }],
      note: 'Samo INFO nie wystarczy: ktoś kiedyś dopisze.' }] },
    { plik: 'bloker', pytania: [66, 82, 84, 86, 88, 90], svg: ['warstwy', {
      title: 'Trzy powody, wystarczy jeden',
      alt: 'Dlaczego nie startujemy?',
      rows: [{ name: 'jest w KEV', desc: 'F10', tag: '1', tone: 'no' }, { name: 'od 7,0 z Internetu', desc: 'F4, F1', tag: '2', tone: 'no' }, { name: 'może ruszyć wypłaty', desc: 'F5, F2, F6', tag: '3', tone: 'no' }, { name: 'żaden z nich', desc: 'F3, F7, F9, F8', tag: 'nie blokuje', tone: 'ok' }],
      note: 'F6 ma tylko 4,9, a i tak zatrzymuje.' }] },
    { plik: 'cvss', pytania: [61, 62, 63, 64, 65, 81, 83, 85, 87, 89, 91], svg: ['warstwy', {
      title: 'Co zabiera punkty?',
      alt: 'Jeden skutek wysoki, z sieci.',
      rows: [{ name: 'bez konta', desc: 'F1, F4', tag: '7,5', tone: 'no' }, { name: 'zwykłe konto', desc: 'F2, F3, F7', tag: '6,5', tone: 'host' }, { name: 'konto administratora', desc: 'F6', tag: '4,9', tone: 'net' }, { name: 'sieć obok, trzy skutki', desc: 'F5', tag: '8,0', tone: 'no' }, { name: 'wszystko naraz', desc: 'F10', tag: '10,0', tone: 'no' }],
      note: 'Im więcej trzeba mieć, tym niższy wynik.' }] },
    { plik: 'sprinty', pytania: [69, 93, 94, 98], svg: ['warstwy', {
      title: 'Dwa sprinty po 10 dni',
      alt: 'Blokery najpierw.',
      rows: [{ name: 'sprint 1', desc: 'F10 F5 F4 F1 F2 F6', tag: '10 dni', tone: 'no' }, { name: 'sprint 2', desc: 'F3 F7 F9 F8', tag: '6 dni', tone: 'net' }, { name: 'po zamianie', desc: 'F3 zamiast F6', tag: '8 dni', tone: 'ok' }],
      note: '10 − 3 + 1 = 8.' }] },
    { plik: 'suma', pytania: [70, 71, 95, 96], svg: ['warstwy', {
      title: 'Ile zostaje?',
      alt: 'Suma wyników CVSS.',
      rows: [{ name: 'przed', desc: 'dziesięć ustaleń', tag: '66,1', tone: 'no' }, { name: 'znika', desc: 'sześć blokerów, 67,2%', tag: '44,4', tone: 'ok' }, { name: 'zostaje', desc: 'cztery ustalenia, 32,8%', tag: '21,7', tone: 'host' }],
      note: 'To tylko skrót: CVSS nie mierzy pieniędzy.' }] },
    { plik: 'fips', pytania: [77], svg: ['warstwy', {
      title: 'Jak ważna jest usługa?',
      alt: 'FIPS 199: liczy się najwyższa.',
      rows: [{ name: 'poufność', desc: 'dane klientów', tag: 'umiarkowana', tone: 'net' }, { name: 'integralność', desc: 'kwoty wypłat', tag: 'wysoka', tone: 'no' }, { name: 'dostępność', desc: 'wypłaty na czas', tag: 'wysoka', tone: 'no' }],
      note: 'Cała usługa: wysoka.' }] },
    { plik: 'go', pytania: [72, 99], svg: ['warstwy', {
      title: 'GO, ale…',
      alt: 'Kiedy wolno zacząć?',
      rows: [{ name: 'testy blokerów', desc: 'wszystkie zielone', tag: 'warunek 1', tone: 'ok' }, { name: 'reszta', desc: 'ma terminy', tag: 'warunek 2', tone: 'ok' }, { name: 'właściciel', desc: 'podpisał', tag: 'warunek 3', tone: 'ok' }],
      note: 'Bez któregoś z nich to jeszcze nie jest GO.' }] },
    { plik: 'termin', pytania: [68, 78], svg: ['warstwy', {
      title: 'Ten sam wynik, inny termin',
      alt: 'Co przyspiesza?',
      rows: [{ name: 'KEV i Internet', desc: 'F10', tag: '48 godzin', tone: 'no' }, { name: 'samo wysokie CVSS', desc: 'F5, F4, F1', tag: '30 dni', tone: 'host' }, { name: 'średnie, niżej', desc: 'F6, F9, F8', tag: '90 dni', tone: 'net' }],
      note: 'Bloker i tak musi zniknąć przed startem.' }] },
  ],
};
