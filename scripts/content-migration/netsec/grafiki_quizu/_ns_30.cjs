module.exports = {
  '01': [
    { plik: 'laptop', pytania: [1, 2, 3, 81], svg: ['warstwy', {
      title: 'Rzadkie to kandydat, a nie wyrok',
      alt: 'Konta serwisowe i ich źródła.',
      rows: [{ name: 'SRV-BACKUP', desc: '1200 logowań', tag: 'norma', tone: 'ok' }, { name: 'SRV-CI-2', desc: '3 logowania, jest zmiana', tag: 'wyjaśnione', tone: 'ok' }, { name: 'LAP-012', desc: '1 logowanie, ręczne wdrożenie', tag: 'złamana zasada', tone: 'host' }, { name: 'LAP-031', desc: '4 w nocy, potem pg_dump', tag: 'włamanie', tone: 'no' }],
      note: 'Rozstrzyga dopiero to, co działo się po logowaniu.' }] },
    { plik: 'pokrycie', pytania: [4, 5, 6, 71, 72, 83, 84, 88], svg: ['warstwy', {
      title: 'Ile lasu naprawdę obeszliśmy?',
      alt: 'Hosto-dni.',
      rows: [{ name: 'serwery z agentem', desc: '31 z 40', tag: '77,5%', tone: 'host' }, { name: 'dni w dzienniku', desc: '14 z 30', tag: '46,7%', tone: 'host' }, { name: 'razem', desc: '0,775 × 0,467', tag: '36,2%', tone: 'no' }],
      note: 'O pozostałych 64% nic nie wiadomo.' }] },
    { plik: 'strefy', pytania: [7, 8, 9, 73, 97, 98], svg: ['warstwy', {
      title: 'Godzina różnicy, zero wierszy',
      alt: 'Logowania i procesy.',
      rows: [{ name: 'dziennik logowań', desc: 'UTC', tag: '01:15', tone: 'net' }, { name: 'dziennik procesów', desc: 'czas lokalny, zima', tag: '02:15', tone: 'host' }, { name: 'po poprawce', desc: 'to samo zdarzenie', tag: '2 procesy', tone: 'ok' }],
      note: 'Latem różnica to dwie godziny, więc nie wpisuj jej na stałe.' }] },
    { plik: 'obalic', pytania: [10, 11, 12, 62, 85, 86], svg: ['warstwy', {
      title: 'Zdanie, które może przegrać',
      alt: 'Dwie hipotezy.',
      rows: [{ name: '„ktoś nas atakuje”', desc: 'żaden wynik nie zaprzeczy', tag: 'bez końca', tone: 'no' }, { name: '„konto z laptopa”', desc: 'obali: tylko SRV-BACKUP', tag: 'sprawdzisz', tone: 'ok' }],
      note: 'Napisz przed startem, co Cię przekona, że nie masz racji.' }] },
    { plik: 'cele', pytania: [13, 14, 15, 16, 17, 18, 89, 90], svg: ['warstwy', {
      title: 'Który nowy adres najpierw?',
      alt: 'Cele z ostatniego tygodnia.',
      rows: [{ name: 'faktury.example', desc: '20 serwerów w jeden dzień', tag: 'wdrożenie', tone: 'ok' }, { name: 'cdn.example', desc: 'jeden serwer, mało danych', tag: 'później', tone: 'host' }, { name: 'diagnostyka.example', desc: '288 MB, port 80', tag: 'teraz', tone: 'no' }],
      note: 'Zrzut pamięci może zawierać hasła.' }] },
    { plik: 'skutek', pytania: [19, 20, 21, 46, 47, 48, 75, 99, 100], svg: ['warstwy', {
      title: 'Co zostało po polowaniach?',
      alt: 'Rok pracy.',
      rows: [{ name: '18 huntów', desc: 'ile razy szukaliśmy', tag: 'praca', tone: 'host' }, { name: '11 detekcji', desc: 'pilnują dalej same', tag: 'skutek', tone: 'ok' }, { name: '9 z 14 luk', desc: 'reszta czeka na właściciela', tag: '64%', tone: 'net' }],
      note: 'Liczba włamań zależy od napastnika, nie od zespołu.' }] },
    { plik: 'karta', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Wiedza w głowie czy na karcie?',
      alt: 'Hunt sprzed pół roku.',
      rows: [{ name: 'w głowie', desc: 'ktoś zrobi to drugi raz', tag: 'ginie', tone: 'no' }, { name: 'na karcie', desc: 'zapytanie, daty, pokrycie, wynik', tag: 'zostaje', tone: 'ok' }],
      note: 'Dobra karta: inna osoba dostaje ten sam wynik.' }] },
    { plik: 'zero', pytania: [25, 26, 27, 70, 76, 87, 95], svg: ['warstwy', {
      title: 'Trzy różne zera',
      alt: 'Co znaczy „nic nie znaleziono”?',
      rows: [{ name: 'nie było', desc: 'próba znaleziona, pełne dane', tag: 'dobra wieść', tone: 'ok' }, { name: 'nie widać', desc: 'brak agenta lub dni', tag: 'nie wiadomo', tone: 'host' }, { name: 'złe pytanie', desc: 'nie widzi nawet podłożonego', tag: 'popraw', tone: 'no' }],
      note: 'Podłóż sztuczny przypadek, zanim uwierzysz w zero.' }] },
    { plik: 'eskalacja', pytania: [28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Od potwierdzenia liczy się czas',
      alt: 'Kiedy powiadomić?',
      steps: [{ code: 'ślad', lines: ['sprawdź', 'go'], tone: 'net' }, { code: 'potwierdzony', lines: ['zapisz', 'godzinę'], tone: 'no' }, { code: 'zgłoszenie', lines: ['od razu', 'do IR'], tone: 'ok' }, { code: 'hunt', lines: ['reszta', 'razem'], tone: 'net' }],
      note: 'Dwa dni ciszy to dwa dni dla napastnika.' }] },
    { plik: 'ci', pytania: [31, 32, 33, 34, 35, 36, 82], svg: ['warstwy', {
      title: 'Skąd wolno wdrażać?',
      alt: 'Konto svc_deploy.',
      rows: [{ name: 'SRV-CI-1', desc: 'codzienna praca', tag: 'wolno', tone: 'ok' }, { name: 'SRV-CI-2', desc: 'awaria, zmiana CHG-118', tag: 'wolno', tone: 'ok' }, { name: 'laptop', desc: 'kto go ukradnie, wdroży wszystko', tag: 'zablokuj', tone: 'no' }],
      note: 'Lista konkretnych hostów, a nie „każdy CI”.' }] },
    { plik: 'watek', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Ciekawy ślad na boku',
      alt: 'Jak nie zgubić tematu?',
      steps: [{ code: 'nowy ślad', lines: ['coś', 'w poczcie'], tone: 'host' }, { code: 'pytanie', lines: ['pomaga', 'obecnej?'], tone: 'net' }, { code: 'nie', lines: ['na listę', 'pomysłów'], tone: 'ok' }, { code: 'potem', lines: ['osobna', 'karta'], tone: 'ok' }],
      note: 'Jeden hunt, jedno pytanie.' }] },
    { plik: 'raport', pytania: [40, 41, 42, 93, 94], svg: ['przeplyw', {
      title: 'Raport to dopiero pomysł',
      alt: 'Od wywiadu do hipotezy.',
      steps: [{ code: 'raport', lines: ['nowa', 'technika'], tone: 'net' }, { code: 'u nas?', lines: ['mamy taki', 'sprzęt?'], tone: 'host' }, { code: 'dane?', lines: ['mamy taki', 'log?'], tone: 'host' }, { code: 'hipoteza', lines: ['albo zapisana', 'odmowa'], tone: 'ok' }],
      note: 'Brakuje części logów? Szukaj w tym, co jest.' }] },
    { plik: 'nazwa', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Nazwa czy ślad?',
      alt: 'Szukanie mimikatz.',
      rows: [{ name: 'napis mimikatz', desc: 'wystarczy zmienić nazwę pliku', tag: '0 trafień', tone: 'no' }, { name: 'odczyt pamięci LSASS', desc: 'bez tego nie ma haseł', tag: 'ślad zostaje', tone: 'ok' }],
      note: 'Sprawdź regułę na tym samym programie pod inną nazwą.' }] },
    { plik: 'czat', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '„To ja” napisane z cudzego konta',
      alt: 'Jak potwierdzić tożsamość?',
      rows: [{ name: 'czat lub mail', desc: 'odpisuje ten, kto ma konto', tag: 'niepewne', tone: 'no' }, { name: 'telefon z kadr', desc: 'inna droga', tag: 'pewniejsze', tone: 'ok' }],
      note: 'Kanał nie może należeć do podejrzanego konta.' }] },
    { plik: 'drabina', pytania: [52, 53, 54, 55, 56, 57, 80, 91, 92], svg: ['warstwy', {
      title: 'Kto ma tego pilnować?',
      alt: 'Trafienia decydują o formie.',
      rows: [{ name: '5 na miesiąc', desc: 'jasny warunek', tag: 'reguła', tone: 'ok' }, { name: '60 dziennie', desc: 'prawie zawsze zwykła praca', tag: 'raport', tone: 'host' }, { name: 'raz na kwartał', desc: 'ktoś musi pamiętać', tag: 'kartka', tone: 'no' }],
      note: 'Raport też potrzebuje osoby i terminu.' }] },
    { plik: 'retencja', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Skasowany początek',
      alt: 'Dziennik sięga 14 dni.',
      rows: [{ name: 'dni 1–16', desc: 'już skasowane', tag: 'nie zobaczysz', tone: 'no' }, { name: 'dni 17–30', desc: 'są w dzienniku', tag: 'widać', tone: 'ok' }],
      note: 'Sprawdź najstarszy wpis, a nie ustawienie.' }] },
    { plik: 'kto-pyta', pytania: [61, 67], svg: ['warstwy', {
      title: 'Kto zadaje pytanie?',
      alt: 'Triage, hunting i incydent.',
      rows: [{ name: 'triage', desc: 'dzwoni alarm', tag: 'pyta system', tone: 'net' }, { name: 'hunting', desc: 'nic nie dzwoni', tag: 'pytasz Ty', tone: 'ok' }, { name: 'incydent', desc: 'już wiadomo, że się stało', tag: 'działasz', tone: 'no' }],
      note: 'Do każdego z nich potrzebne są te same logi.' }] },
    { plik: 'able', pytania: [63, 64], svg: ['warstwy', {
      title: 'Cztery pola przed startem',
      alt: 'ABLE dla konta svc_backup.',
      rows: [{ name: 'A: kto', desc: 'może zostać puste', tag: 'nieznany', tone: 'host' }, { name: 'B: co robi', desc: 'loguje się prawdziwym kontem', tag: 'T1078', tone: 'net' }, { name: 'L: gdzie', desc: 'skąd i dokąd', tag: '40 serwerów', tone: 'net' }, { name: 'E: ślad', desc: 'dziennik logowań', tag: 'konieczny', tone: 'ok' }],
      note: 'Bez pola „ślad” nie zaczynaj.' }] },
    { plik: 'fazy', pytania: [65, 66, 68, 69], svg: ['warstwy', {
      title: 'PEAK i TaHiTI',
      alt: 'Ta sama droga, inne nazwy.',
      rows: [{ name: 'początek', desc: 'Prepare / Initiate', tag: 'pytanie', tone: 'net' }, { name: 'środek', desc: 'Execute / Hunt', tag: 'szukanie', tone: 'net' }, { name: 'koniec', desc: 'Act / Finalize', tag: 'zapis i detekcja', tone: 'ok' }],
      note: 'K w PEAK to wiedza potrzebna w każdej fazie.' }] },
    { plik: 'nan', pytania: [96], svg: ['warstwy', {
      title: 'Liczba, która nie jest liczbą',
      alt: '0.0/0.0 w Javie.',
      rows: [{ name: 'poniżej 0 lub ponad 1', desc: 'oba fałszywe dla NaN', tag: 'przepuści', tone: 'no' }, { name: 'nie (od 0 do 1)', desc: 'negacja fałszu to prawda', tag: 'odrzuci', tone: 'ok' }],
      note: 'Pusta lista serwerów daje właśnie 0.0/0.0.' }] },
  ],
  '02': [
    { plik: 'imiona', pytania: [1, 2, 3, 64, 65, 66, 85], svg: ['warstwy', {
      title: 'Anna, Jan i ten sam program',
      alt: 'Autostart na 50 laptopach.',
      rows: [{ name: 'surowe ścieżki', desc: 'imię, wersja, losowy numer', tag: '150 rzadkich', tone: 'no' }, { name: 'po normalizacji', desc: 'zostaje tylko to, co stałe', tag: '7 rzadkich', tone: 'ok' }],
      note: 'Oryginał trzymaj obok, przyda się przy szukaniu starych wersji.' }] },
    { plik: 'svchost', pytania: [4, 5, 6, 67, 69, 70, 84], svg: ['warstwy', {
      title: 'Ta sama nazwa, obcy adres',
      alt: 'Dwa pliki svchost.exe.',
      rows: [{ name: 'System32', desc: 'rodzic services.exe', tag: '50 hostów', tone: 'ok' }, { name: 'ProgramData', desc: 'rodzic powershell.exe', tag: '1 host', tone: 'no' }],
      note: 'Najpierw odetnij host i zachowaj plik, potem usuwaj.' }] },
    { plik: 'siedem', pytania: [7, 8, 9, 56, 57, 77, 81, 82], svg: ['warstwy', {
      title: 'Z siedmiu do jednego',
      alt: 'Rzadkie autostarty.',
      rows: [{ name: 'na jednym hoście', desc: 'od tego zaczynasz', tag: '7', tone: 'net' }, { name: 'bez podpisu', desc: 'helper i skrypt kopii', tag: '2', tone: 'host' }, { name: 'w profilu', desc: 'OneDrive Sync Helper', tag: '1', tone: 'no' }],
      note: 'Dwa pytania skróciły listę do jednego wpisu.' }] },
    { plik: 'czytnik', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Rzadki, bo potrzebny',
      alt: 'Czytnik ekranu NVDA.',
      rows: [{ name: 'do wyjątku', desc: 'ścieżka i wydawca', tag: 'zapisz', tone: 'ok' }, { name: 'do raportu', desc: 'czyj to laptop', tag: 'pomiń', tone: 'no' }],
      note: 'Rzadkie znaczy „obejrzyj”, a nie „złe”.' }] },
    { plik: 'grupy', pytania: [13, 14, 15, 40, 41, 42, 72, 98], svg: ['warstwy', {
      title: 'Z kim się porównujesz?',
      alt: 'Docker na 12 laptopach.',
      rows: [{ name: 'wśród wszystkich', desc: '12 z 50', tag: 'dziwny', tone: 'host' }, { name: 'wśród programistów', desc: '12 z 12', tag: 'norma', tone: 'ok' }, { name: '4 różne serwery', desc: 'brak podobnych', tag: 'patrz wstecz', tone: 'net' }],
      note: 'Zmienia się mianownik, a z nim wniosek.' }] },
    { plik: 'wszedzie', pytania: [16, 17, 18, 73, 74, 89, 90], svg: ['warstwy', {
      title: 'Gdy zły program jest wszędzie',
      alt: 'Porównanie z zeszłym miesiącem.',
      rows: [{ name: '0 → 80', desc: 'nowe na całej flocie', tag: 'czyja zmiana?', tone: 'no' }, { name: '60 → 0', desc: 'coś zniknęło', tag: 'agent ochrony?', tone: 'no' }, { name: '80 → 80', desc: 'bez zmian', tag: 'później', tone: 'ok' }],
      note: 'Lista rzadkich nie pokaże pierwszych dwóch.' }] },
    { plik: 'halas', pytania: [19, 20, 21, 63, 83, 91, 92], svg: ['warstwy', {
      title: 'Hałas z jednego pokoju',
      alt: 'Fałszywy svchost.',
      rows: [{ name: 'COUNT(*)', desc: '288 uruchomień, co 5 minut', tag: '4. od końca', tone: 'no' }, { name: 'liczba hostów', desc: 'COUNT(DISTINCT host)', tag: '1. na liście', tone: 'ok' }],
      note: 'W Javie toSet(), a nie counting().' }] },
    { plik: 'hash', pytania: [22, 23, 24, 71], svg: ['warstwy', {
      title: 'Jeden program, dwanaście skrótów',
      alt: 'gradle-worker.exe.',
      rows: [{ name: 'klucz: hash', desc: 'każdy budował sam', tag: '12 razy po 1', tone: 'no' }, { name: 'klucz: katalog', desc: 'i rodzic, u wszystkich takie same', tag: '1 raz po 12', tone: 'ok' }],
      note: 'Hash jest dobry do szukania, a zły do liczenia.' }] },
    { plik: 'przegladarka', pytania: [25, 26, 27, 75, 76, 93, 94], svg: ['warstwy', {
      title: 'Przeglądarka, która się nie starzeje',
      alt: 'User-Agent w logu proxy.',
      rows: [{ name: 'Chrome/143 i 144', desc: 'po 50 hostów', tag: 'flota', tone: 'ok' }, { name: 'Chrome/98', desc: '1 host, 288 żądań', tag: 'kto to wysłał?', tone: 'no' }],
      note: 'Napis wpisuje sam klient, więc szukaj procesu.' }] },
    { plik: 'przedstaw', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto dzwoni?',
      alt: 'User-Agent aplikacji Java.',
      rows: [{ name: 'domyślny', desc: 'Java-http-client, nie wiadomo czyj', tag: 'zgaduj', tone: 'host' }, { name: 'sklep-zamowienia/2.4', desc: 'nazwa i wersja', tag: 'od razu wiesz', tone: 'ok' }],
      note: 'Ustaw własny nagłówek w każdej usłudze.' }] },
    { plik: 'furtka', pytania: [31, 32, 33, 78, 97], svg: ['warstwy', {
      title: 'Wyjątek jak otwarta furtka',
      alt: 'svchost.exe na liście znanych.',
      rows: [{ name: 'sama nazwa', desc: 'każdy plik tak nazwany', tag: 'przepuszcza', tone: 'no' }, { name: 'trzy warunki', desc: 'System32, rodzic i podpis', tag: 'trzyma', tone: 'ok' }],
      note: 'Sprawdź też, co furtka przepuściła do tej pory.' }] },
    { plik: 'zdjecie', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Włamywacz na zdjęciu rodzinnym',
      alt: 'Norma z dnia włamania.',
      rows: [{ name: 'ta sama flota', desc: 'włamywacz znów w kadrze', tag: 'zła norma', tone: 'no' }, { name: 'kopia sprzed ataku', desc: 'albo czysta instalacja', tag: 'dobra norma', tone: 'ok' }],
      note: 'Nowe zdjęcie tych samych osób nic nie zmieni.' }] },
    { plik: 'rosnie', pytania: [37, 38, 39, 87, 88], svg: ['przeplyw', {
      title: 'Coś się rozchodzi',
      alt: 'Hosty w kolejnych dniach.',
      steps: [{ code: 'dzień 1', lines: ['1', 'host'], tone: 'ok' }, { code: 'dzień 2', lines: ['2', 'hosty'], tone: 'host' }, { code: 'dzień 3', lines: ['4', 'hosty'], tone: 'no' }, { code: 'próg 1', lines: ['widzi tylko', 'dzień 1'], tone: 'net' }],
      note: 'Pokaż wzrost, a nie tylko stan na dziś.' }] },
    { plik: 'sprzatanie', pytania: [43, 44, 45, 68, 86], svg: ['warstwy', {
      title: 'Za mocno posprzątane',
      alt: 'Co zostaje w kluczu?',
      rows: [{ name: 'tylko svchost.exe', desc: '3000 + 288 razem', tag: 'dowód zginął', tone: 'no' }, { name: 'katalog i nazwa', desc: '3000 osobno, 288 osobno', tag: 'widać', tone: 'ok' }],
      note: 'Usuwaj to, co przypadkowe, a nie to, co ważne.' }] },
    { plik: 'mianownik', pytania: [46, 47, 48, 99, 100], svg: ['warstwy', {
      title: 'Kto nie odpowiedział?',
      alt: 'Wartość na jednym hoście.',
      rows: [{ name: '1 z 50', desc: 'sześć milczących udaje czyste', tag: 'nieprawda', tone: 'no' }, { name: '1 z 44', desc: 'i lista sześciu brakujących', tag: 'uczciwie', tone: 'ok' }],
      note: 'Najpierw sprawdź tych, którzy zamilkli niedawno.' }] },
    { plik: 'podpis', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Podpis to nie świadectwo',
      alt: 'Podpisany złośliwy plik.',
      rows: [{ name: 'mówi', desc: 'kto podpisał', tag: 'wydawca', tone: 'ok' }, { name: 'nie mówi', desc: 'czy kluczy nie skradziono', tag: 'ryzyko', tone: 'no' }],
      note: 'Odejmij punkt, ale nie zamykaj sprawy.' }] },
    { plik: 'koncowka', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Usługa z losową końcówką',
      alt: 'CDPUserSvc_4a1c2.',
      rows: [{ name: 'CDPUserSvc_4a1c2', desc: 'u każdego inna', tag: 'wiele jedynek', tone: 'host' }, { name: 'CDPUserSvc_{ID}', desc: 'znany początek i wzór', tag: 'jeden stos', tone: 'ok' }],
      note: 'Sama końcówka to za mało na wyjątek.' }] },
    { plik: 'skrot', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dwa zapisy jednego katalogu',
      alt: 'Skrócona nazwa z dawnych lat.',
      rows: [{ name: 'PROGRA~1', desc: 'stary, skrócony zapis', tag: 'stos 1', tone: 'host' }, { name: 'Program Files', desc: 'pełny zapis', tag: 'stos 2', tone: 'host' }, { name: 'rozwinięta ścieżka', desc: 'oba razem', tag: 'jeden stos', tone: 'ok' }],
      note: 'Same małe litery tego nie naprawią.' }] },
    { plik: 'ogon', pytania: [61, 62, 79, 80], svg: ['warstwy', {
      title: 'Najniższy stos',
      alt: 'Jak czytać listę?',
      rows: [{ name: '50 hostów', desc: 'zwykle firmowe', tag: 'góra', tone: 'ok' }, { name: '12 hostów', desc: 'jedna grupa', tag: 'środek', tone: 'net' }, { name: '1 host', desc: 'zacznij tutaj', tag: 'koniec', tone: 'host' }],
      note: 'Autoruns zbierze autostart, dcount() policzy hosty.' }] },
    { plik: 'klasa', pytania: [95, 96], svg: ['warstwy', {
      title: 'Stary klient czy próba ataku?',
      alt: 'InvalidClassException u 1 z 500.',
      rows: [{ name: 'stara wersja klienta', desc: 'inny numer klasy', tag: 'zaktualizuj', tone: 'host' }, { name: 'obiekty Javy z sieci', desc: 'każdy może je przysłać', tag: 'usuń to wejście', tone: 'no' }],
      note: 'Ukryty wyjątek zabiera jedyny sygnał.' }] },
  ],
  '04': [
    { plik: 'szescioraczki', pytania: [1, 2, 3, 64, 70, 79, 82], svg: ['warstwy', {
      title: 'Które z szóstki ma błoto na butach?',
      alt: 'Procesy i porty replik.',
      rows: [{ name: '5 replik', desc: 'java, baza na porcie 5432', tag: 'takie same', tone: 'ok' }, { name: 'sklep-4', desc: 'jeszcze kworkerd i port 3333', tag: 'inna', tone: 'no' }],
      note: 'Normą jest pięć pozostałych.' }] },
    { plik: 'pdf', pytania: [4, 5, 6, 62, 81], svg: ['warstwy', {
      title: 'Trzy powłoki, jedna obca',
      alt: 'java uruchamia sh.',
      rows: [{ name: 'pdf.sh', desc: 'w obrazie, tworzy PDF', tag: 'dokładny wyjątek', tone: 'ok' }, { name: 'incydent.sh', desc: 'nikt go nie zna', tag: 'sprawdź', tone: 'no' }, { name: 'każde sh z Javy', desc: 'wyłącza cały hunt', tag: 'nie pozwalaj', tone: 'no' }],
      note: 'Porównaj też treść pdf.sh z repozytorium.' }] },
    { plik: 'okno', pytania: [7, 8, 9, 65, 66, 83, 84], svg: ['warstwy', {
      title: 'Patrzy z niewłaściwego okna',
      alt: 'on_disk=0 dało 9 trafień.',
      rows: [{ name: 'osquery u siebie', desc: 'nie ma tu Javy ani nc', tag: '8 fałszywych', tone: 'no' }, { name: '/proc/PID/exe', desc: 'jądro wie: (deleted)', tag: '1 prawdziwe', tone: 'ok' }],
      note: 'Aktualizacja bez restartu też daje (deleted).' }] },
    { plik: 'wychodzi', pytania: [10, 11, 12, 98], svg: ['warstwy', {
      title: 'Dokąd wolno dzwonić?',
      alt: 'Ruch wychodzący sklepu.',
      rows: [{ name: 'zakaz portu 3333', desc: 'kopalnia przejdzie na 443', tag: 'za mało', tone: 'no' }, { name: 'lista celów', desc: 'baza i nic więcej', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Najpierw ustal, który proces dzwonił.' }] },
    { plik: 'watek', pytania: [13, 14, 15, 73], svg: ['warstwy', {
      title: 'Prawdziwy i udawany wątek',
      alt: 'kworkerd na sklep-4.',
      rows: [{ name: 'wątek jądra', desc: 'bez pliku, dziecko kthreadd', tag: 'prawdziwy', tone: 'ok' }, { name: 'kworkerd', desc: 'ma plik w /tmp', tag: 'udawany', tone: 'no' }],
      note: 'Nazwę może sobie nadać każdy program.' }] },
    { plik: 'cron', pytania: [16, 17, 18, 19, 20, 21, 71], svg: ['warstwy', {
      title: 'Kartka, której nikt nie czyta',
      alt: 'apt-sync w cron.d.',
      rows: [{ name: 'w kontenerze', desc: 'demon cron nie działa', tag: 'nic nie robi', tone: 'host' }, { name: 'katalog z hosta', desc: 'cron na węźle ją przeczyta', tag: 'groźne', tone: 'no' }],
      note: 'Nieudany wpis i tak zdradza włamanie.' }] },
    { plik: 'klucz', pytania: [22, 23, 24, 86, 99, 100], svg: ['warstwy', {
      title: 'Trzy sposoby na powrót',
      alt: 'Co przeżyje restart serwera?',
      rows: [{ name: 'authorized_keys', desc: 'wejście bez hasła', tag: 'SSH', tone: 'no' }, { name: 'cron.d', desc: 'uruchomi program', tag: 'o godzinie', tone: 'no' }, { name: 'timer systemd', desc: 'to samo w innym miejscu', tag: 'łatwo pominąć', tone: 'no' }],
      note: 'Szukaj tego samego klucza na wszystkich hostach.' }] },
    { plik: 'migawka', pytania: [25, 26, 27, 61, 74], svg: ['warstwy', {
      title: 'Zdjęcie i nagranie',
      alt: 'Proces żył dwie sekundy.',
      rows: [{ name: 'osquery: zdjęcie', desc: 'widać tylko tę chwilę', tag: 'brak curl', tone: 'no' }, { name: 'Falco: nagranie', desc: 'zapisuje każdy start', tag: 'jest curl', tone: 'ok' }],
      note: 'Brak na zdjęciu to nie dowód.' }] },
    { plik: 'dowody', pytania: [28, 29, 30, 67, 75, 89, 90], svg: ['przeplyw', {
      title: 'Kolejność ma znaczenie',
      alt: 'Przejęta replika.',
      steps: [{ code: 'kopia', lines: ['/proc/PID/exe', 'i pliki'], tone: 'ok' }, { code: 'sieć', lines: ['odetnij', 'i zamroź'], tone: 'ok' }, { code: 'luka', lines: ['popraw', 'obraz'], tone: 'ok' }, { code: 'sekrety', lines: ['do nowej', 'repliki'], tone: 'ok' }],
      note: 'Gdy dane płyną na zewnątrz, najpierw odetnij sieć.' }] },
    { plik: 'petla', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Godzina spokoju',
      alt: 'Nowa replika, stary obraz.',
      steps: [{ code: 'włamanie', lines: ['przez', 'lukę'], tone: 'no' }, { code: 'docker rm', lines: ['sprząta', 'ślady'], tone: 'host' }, { code: 'docker run', lines: ['ten sam', 'obraz'], tone: 'host' }, { code: 'włamanie', lines: ['przez tę', 'samą lukę'], tone: 'no' }],
      note: 'Pętlę przerywa dopiero poprawiony obraz.' }] },
    { plik: 'kieszen', pytania: [34, 35, 36, 76], svg: ['warstwy', {
      title: 'Klucze w kieszeni złodzieja',
      alt: 'Co wymienić?',
      rows: [{ name: 'nowy kontener', desc: 'hasło do bazy stare', tag: 'wróci', tone: 'no' }, { name: 'nowe sekrety', desc: 'baza, API i token konta', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Wymień wszystko, co aplikacja mogła przeczytać.' }] },
    { plik: 'gniazdo', pytania: [37, 38, 39, 80], svg: ['przeplyw', {
      title: 'Z kontenera na cały węzeł',
      alt: 'Podłączony docker.sock.',
      steps: [{ code: 'aplikacja', lines: ['ma', 'gniazdo'], tone: 'host' }, { code: 'Docker', lines: ['przyjmuje', 'polecenia'], tone: 'host' }, { code: 'kontener', lines: ['z dyskiem', 'hosta'], tone: 'no' }, { code: 'węzeł', lines: ['postaw', 'od nowa'], tone: 'ok' }],
      note: '„Tylko do odczytu” nie zatrzymuje poleceń.' }] },
    { plik: 'procesor', pytania: [40, 41, 42, 91, 92], svg: ['warstwy', {
      title: 'Kto zjada procesor?',
      alt: 'CPU z 10% na 100%.',
      rows: [{ name: 'java', desc: 'raport albo sprzątanie pamięci', tag: 'błąd?', tone: 'host' }, { name: 'obcy program', desc: 'z /tmp, z obcym połączeniem', tag: 'kopalnia', tone: 'no' }],
      note: 'Limit CPU zmniejsza rachunek, ale nie usuwa intruza.' }] },
    { plik: 'nc', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dobry młotek w złych rękach',
      alt: 'nc pod inną nazwą.',
      rows: [{ name: 'hash', desc: 'plik z pakietu, znany', tag: 'czysty', tone: 'ok' }, { name: 'użycie', desc: 'z /tmp do obcego adresu', tag: 'atak', tone: 'no' }],
      note: 'Reguła ma opisywać użycie, a nie narzędzie.' }] },
    { plik: 'dzwoni', pytania: [46, 47, 48, 63], svg: ['warstwy', {
      title: 'Serwer dzwoni sam',
      alt: 'Powłoka zwrotna na porcie 443.',
      rows: [{ name: 'zapora na wejściu', desc: 'nikt nie puka z zewnątrz', tag: 'nie widzi', tone: 'no' }, { name: 'lista celów', desc: 'nieznany numer', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Port 443 nie dowodzi, że to HTTPS.' }] },
    { plik: 'nuda', pytania: [49, 50, 51, 68, 69, 85], svg: ['warstwy', {
      title: 'Kontener powinien być nudny',
      alt: 'docker diff na sklep-4.',
      rows: [{ name: 'hsperfdata_root', desc: 'robi to każda JVM', tag: 'norma', tone: 'ok' }, { name: 'cron.d/apt-sync', desc: 'tylko na jednej replice', tag: 'A: dodany', tone: 'no' }, { name: '/tmp/kworkerd', desc: 'skasowany, ale działa', tag: 'nie widać', tone: 'host' }],
      note: 'Dlatego pytaj też o procesy.' }] },
    { plik: 'wezel', pytania: [52, 53, 54, 93, 94], svg: ['warstwy', {
      title: 'Kto się nie zgłosił?',
      alt: 'Hunt na sześciu węzłach.',
      rows: [{ name: '5 węzłów', desc: 'sprawdzone', tag: 'wiadomo', tone: 'ok' }, { name: 'szósty', desc: 'agent nie działa', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Pełną listę weź z orkiestratora, a nie z logów.' }] },
    { plik: 'ps', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Zapytaj kogoś z zewnątrz',
      alt: 'ps nie widzi kopalni.',
      rows: [{ name: 'ps w kontenerze', desc: 'może być podmienione', tag: 'nie ufaj', tone: 'no' }, { name: 'lista z hosta', desc: 'napastnik jej nie sięga', tag: 'ufaj', tone: 'ok' }],
      note: 'Dowody zbieraj narzędziem spoza kontenera.' }] },
    { plik: 'log4shell', pytania: [58, 59, 60, 72, 95, 96], svg: ['przeplyw', {
      title: 'Jedenaście sekund',
      alt: 'Nagranie Log4Shell.',
      steps: [{ code: 'żądanie', lines: ['HTTP', 'z pułapką'], tone: 'no' }, { code: 'LDAP / RMI', lines: ['serwer', 'dzwoni'], tone: 'no' }, { code: '18:10:21', lines: ['java', '→ bash'], tone: 'no' }, { code: '18:10:33', lines: ['whoami:', 'tomcat'], tone: 'no' }],
      note: 'Wejścia szukaj tuż przed powłoką.' }] },
    { plik: 'obrona', pytania: [77, 78, 87, 88, 97], svg: ['warstwy', {
      title: 'Co zatrzymałoby ten atak?',
      alt: 'Ustawienia kontenera.',
      rows: [{ name: 'noexec na /tmp', desc: 'plik się nie uruchomi', tag: 'kopalnia', tone: 'ok' }, { name: '--read-only', desc: 'brak zapisu w /etc', tag: 'cron', tone: 'ok' }, { name: 'bez powłoki', desc: 'nie ma java → sh', tag: 'incydent.sh', tone: 'ok' }],
      note: 'W kodzie podaj program i argumenty, bez sh -c.' }] },
  ],
  '03': [
    { plik: 'od-tylu', pytania: [1, 2, 3, 68, 69, 95, 96], svg: ['warstwy', {
      title: 'Nazwa czytana od tyłu',
      alt: 'Plik ze znakiem U+202E.',
      rows: [{ name: 'co widzi człowiek', desc: 'nazwa kończy się na „doc”', tag: 'dokument?', tone: 'host' }, { name: 'co uruchamia system', desc: 'końcówka .scr', tag: 'program', tone: 'no' }, { name: 'co ma pokazać panel', desc: 'U+202E wypisane jako tekst', tag: 'widać podstęp', tone: 'ok' }],
      note: 'Polskie litery to zwykłe znaki, reguła ich nie rusza.' }] },
    { plik: 'uac', pytania: [4, 5, 6, 78], svg: ['przeplyw', {
      title: 'Winda na wyższe piętro',
      alt: 'Obejście kontroli konta.',
      steps: [{ code: 'rejestr', lines: ['podmieniony', 'wpis'], tone: 'no' }, { code: 'sdclt', lines: ['ma wyższe', 'prawa'], tone: 'host' }, { code: 'control', lines: ['przekazuje', 'je dalej'], tone: 'host' }, { code: 'powershell', lines: ['ukryte', 'okno'], tone: 'no' }],
      note: 'Alarmuj na cały łańcuch, a nie na jedno ogniwo.' }] },
    { plik: 'powloki', pytania: [7, 8, 9, 76, 81, 82], svg: ['warstwy', {
      title: 'Kto uruchomił powłokę?',
      alt: '13 powłok do oceny.',
      rows: [{ name: 'Azure', desc: 'collectguestlogs i agent', tag: '7 zwykłych', tone: 'ok' }, { name: 'plik .scr', desc: 'dwa razy cmd', tag: '2 z ataku', tone: 'no' }, { name: 'control i hostui', desc: 'po jednym PowerShellu', tag: '2 z ataku', tone: 'no' }, { name: 'python z Temp', desc: 'cmd i PowerShell', tag: '2 z ataku', tone: 'no' }],
      note: 'Wyjątek opisuje rodzica ze ścieżką, a nie cmd.exe.' }] },
    { plik: 'rundll', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Taksówka bez adresu',
      alt: 'rundll32 i jego argumenty.',
      rows: [{ name: 'z biblioteką', desc: 'wiadomo, co ma uruchomić', tag: 'zwykłe', tone: 'ok' }, { name: 'bez argumentów', desc: 'nie ma dokąd jechać', tag: 'przebranie', tone: 'no' }],
      note: 'Zachowaj pamięć, bo kod może być tylko tam.' }] },
    { plik: 'lsass', pytania: [13, 14, 15, 16, 17, 18, 65, 66, 67, 85, 86], svg: ['warstwy', {
      title: 'Pyta czy czyta?',
      alt: 'Dostęp do LSASS i bit 0x10.',
      rows: [{ name: '0x1000', desc: 'pytanie o informacje', tag: 'zwykłe', tone: 'ok' }, { name: 'przy starcie', desc: '0x1fffff, wininit i csrss', tag: 'zwykłe', tone: 'host' }, { name: 'z powłoki', desc: '0x1fffff, może zabrać hasła', tag: 'podejrzane', tone: 'no' }],
      note: 'Z 326 otwarć tylko 5 miało prawo czytania.' }] },
    { plik: 'usluga-java', pytania: [19, 20, 21, 70, 99], svg: ['warstwy', {
      title: 'Usługa, która udaje Javę',
      alt: 'javamtsup w System32.',
      rows: [{ name: 'hunt po katalogach', desc: 'pytał o Temp i AppData', tag: 'nie widzi', tone: 'no' }, { name: 'hunt po usługach', desc: 'pytał o nowe wpisy', tag: 'znalazł', tone: 'ok' }],
      note: 'Najpierw kopia pliku i odcięcie, potem usuwanie.' }] },
    { plik: 'uslugi', pytania: [22, 23, 24, 63, 71, 91, 92], svg: ['warstwy', {
      title: 'Od 28 wpisów do dwóch spraw',
      alt: 'Nowe usługi.',
      rows: [{ name: 'końcówka _13619b', desc: 'usługi użytkownika Windows', tag: '18', tone: 'ok' }, { name: 'PSEXESVC', desc: '4 instalacje, dwa dzienniki', tag: '8', tone: 'no' }, { name: 'javamtsup', desc: '1 instalacja, dwa dzienniki', tag: '2', tone: 'no' }],
      note: 'Samej końcówce nie wierz, da się ją podrobić.' }] },
    { plik: 'psexec', pytania: [25, 26, 27, 73, 84], svg: ['przeplyw', {
      title: 'Ktoś działa z daleka',
      alt: 'Zdalne uruchomienie.',
      steps: [{ code: 'SCRANTON', lines: ['przejęty', 'komputer'], tone: 'no' }, { code: 'port 5985', lines: ['zdalny', 'PowerShell'], tone: 'host' }, { code: 'NASHUA', lines: ['PsExec', 'cztery razy'], tone: 'no' }, { code: 'python.exe', lines: ['z katalogu', 'Temp'], tone: 'no' }],
      note: 'Sprawcy szukaj na komputerze, z którego przyszło polecenie.' }] },
    { plik: 'meldunek', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Melduje się po rozkazy',
      alt: 'python.exe z Windows Temp.',
      rows: [{ name: 'miejsce', desc: 'Temp to nie dom dla Pythona', tag: 'dziwne', tone: 'host' }, { name: '348 połączeń', desc: 'wciąż ten sam adres i port', tag: 'dziwne', tone: 'host' }, { name: 'oba razem', desc: 'kto położył ten plik?', tag: 'kanał sterowania', tone: 'no' }],
      note: 'Poszukaj tego samego pliku na innych hostach.' }] },
    { plik: 'word', pytania: [31, 32, 33, 72, 89, 90], svg: ['warstwy', {
      title: 'Szukanie śladów Worda bez Worda',
      alt: 'Office uruchamia powłokę?',
      rows: [{ name: 'procesy Office', desc: 'nie było ich w nagraniu', tag: '0', tone: 'host' }, { name: '„nie znaleziono”', desc: 'ktoś przeczyta: nie ma', tag: 'myli', tone: 'no' }, { name: '„nie sprawdzono”', desc: 'bo nie było na czym', tag: 'uczciwie', tone: 'ok' }],
      note: 'Najpierw policz, czy warunek mógł się spełnić.' }] },
    { plik: 'pole', pytania: [34, 35, 36, 79, 97, 98], svg: ['warstwy', {
      title: 'Jeden rekord bez pola',
      alt: '447 startów procesów.',
      rows: [{ name: '446 z polem Image', desc: 'zapytanie je widzi', tag: 'znalezione', tone: 'ok' }, { name: '1 tylko z tekstem', desc: 'ukryty PowerShell napastnika', tag: 'pominięty', tone: 'no' }],
      note: 'Licz rekordy bez pola i trzymaj surową treść.' }] },
    { plik: 'katalog', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Zaufany katalog z dziurą',
      alt: 'Wyjątek na C:/Windows.',
      rows: [{ name: 'Windows/Temp', desc: 'python.exe napastnika', tag: 'ukryty', tone: 'no' }, { name: 'System32', desc: 'javamtsup.exe napastnika', tag: 'ukryty', tone: 'no' }, { name: 'wąski wyjątek', desc: 'znany plik i podpis', tag: 'reszta widoczna', tone: 'ok' }],
      note: 'Administrator może zapisać plik w obu miejscach.' }] },
    { plik: 'szatnia', pytania: [40, 41, 42, 74], svg: ['warstwy', {
      title: 'Numerek z szatni',
      alt: 'PID i ProcessGuid.',
      rows: [{ name: 'PID 4120', desc: 'po wyjściu dostaje go następny', tag: 'powtarza się', tone: 'no' }, { name: 'ProcessGuid', desc: 'nadany raz na zawsze', tag: 'jedyny', tone: 'ok' }],
      note: 'Drzewo złożone po PID łączy obcych.' }] },
    { plik: 'certutil', pytania: [43, 44, 45, 64], svg: ['warstwy', {
      title: 'Swój program, obce zadanie',
      alt: 'certutil.exe.',
      rows: [{ name: 'certyfikaty', desc: 'do tego służy', tag: 'zwykłe', tone: 'ok' }, { name: '-urlcache i adres', desc: 'pobiera plik z sieci', tag: 'alarm', tone: 'no' }],
      note: 'Zakaz całego programu zepsuje zwykłą pracę.' }] },
    { plik: 'haslo', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'Hasło czyta 40 osób',
      alt: 'PsExec -p w dzienniku.',
      rows: [{ name: 'zamazać w logu', desc: 'hasło nadal działa', tag: 'za mało', tone: 'no' }, { name: 'zmienić hasło', desc: 'kopie logu już nie szkodzą', tag: 'naprawa', tone: 'ok' }],
      note: 'Log ma kopie w SIEM, eksportach i mailach.' }] },
    { plik: 'sprzatanie', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Spakował i posprzątał',
      alt: 'Koniec ataku na NASHUA.',
      steps: [{ code: '03:16:19', lines: ['Rar.exe', 'pakuje'], tone: 'no' }, { code: 'potem', lines: ['plik mógł', 'wyjść'], tone: 'host' }, { code: '03:17:41', lines: ['sdelete', 'nadpisuje'], tone: 'no' }, { code: 'zostaje', lines: ['dziennik zmian', 'i sieć'], tone: 'ok' }],
      note: 'Pliku nie ma, ale ślady po nim są gdzie indziej.' }] },
    { plik: 'webdav', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Folder przez HTTP',
      alt: 'rundll32 i davclnt.dll.',
      rows: [{ name: 'znany serwer', desc: 'na liście firmy', tag: 'wolno', tone: 'ok' }, { name: '192.168.0.4', desc: 'adres wewnętrzny, ale czyj?', tag: 'sprawdź', tone: 'no' }],
      note: 'Prywatny adres nie znaczy, że komputer jest swój.' }] },
    { plik: 'naklejka', pytania: [55, 56, 57, 75], svg: ['warstwy', {
      title: 'Naklejka i tabliczka znamionowa',
      alt: 'PsExec udaje notatnik.',
      rows: [{ name: 'Image', desc: 'notepad.exe, zmienisz w sekundę', tag: 'naklejka', tone: 'no' }, { name: 'OriginalFileName', desc: 'PsExec, wpisane w pliku', tag: 'tabliczka', tone: 'ok' }],
      note: 'Gdy się różnią, zapytaj dlaczego.' }] },
    { plik: 'milczy', pytania: [58, 59, 60, 100], svg: ['warstwy', {
      title: 'Dwa milczące komputery',
      alt: 'Zakres huntu.',
      rows: [{ name: '98 hostów', desc: 'sprawdzone', tag: 'wiadomo', tone: 'ok' }, { name: '2 hosty', desc: 'agent się nie odzywa', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Podaj też okres, bo 30 minut to nie cały rok.' }] },
    { plik: 'os-czasu', pytania: [61, 62, 77, 83, 87, 88], svg: ['przeplyw', {
      title: 'Szesnaście minut na reakcję',
      alt: 'Oś czasu, 2 maja 2020 r.',
      steps: [{ code: '02:55', lines: ['start', 'pliku .scr'], tone: 'no' }, { code: '03:04', lines: ['nowa', 'usługa'], tone: 'no' }, { code: '03:05', lines: ['odczyt', 'LSASS'], tone: 'no' }, { code: '03:11', lines: ['drugi', 'komputer'], tone: 'no' }],
      note: 'Najtaniej było zatrzymać pierwszy krok.' }] },
  ],
  '05': [
    { plik: 'dwa-adresy', pytania: [1, 2, 3, 64, 65, 77, 83, 84], svg: ['warstwy', {
      title: 'Jeden serwer, dwa adresy',
      alt: 'Sesja roli i-0dbc.',
      rows: [{ name: '3.225.16.109', desc: 'agent SSM, codzienna praca', tag: 'sam serwer', tone: 'ok' }, { name: '192.168.10.20', desc: 'kim jestem? co tu jest?', tag: 'ktoś inny', tone: 'no' }],
      note: 'Najpierw wyklucz własny NAT i punkty VPC.' }] },
    { plik: 'klamka', pytania: [4, 5, 6, 62, 66, 67], svg: ['warstwy', {
      title: 'Szarpnięta klamka też się liczy',
      alt: '11 prób zmian w logach.',
      rows: [{ name: 'udane', desc: 'ale dwie to sprzątanie', tag: '6', tone: 'no' }, { name: 'nieudane', desc: 'zła nazwa albo odmowa', tag: '5', tone: 'host' }, { name: 'filtr „tylko udane”', desc: 'chowa zamiar', tag: 'nie używaj', tone: 'no' }],
      note: 'Sprawdź, co ta tożsamość zrobiła przed i po.' }] },
    { plik: 'kamera', pytania: [7, 8, 9, 72, 85, 86, 94], svg: ['warstwy', {
      title: 'Kamera zwrócona do ściany',
      alt: 'Ciche osłabianie logów.',
      rows: [{ name: 'PutEventSelectors', desc: 'zapisuje mniej', tag: 'stan: działa', tone: 'no' }, { name: 'PutBucketLifecycle', desc: 'pliki kasują się szybciej', tag: 'stan: działa', tone: 'no' }, { name: 'osobne konto logów', desc: 'dev nie ma tam wstępu', tag: 'ochrona', tone: 'ok' }],
      note: 'Każda taka zmiana ma kogoś powiadomić.' }] },
    { plik: 'dorobione', pytania: [10, 11, 12, 80, 81, 82], svg: ['przeplyw', {
      title: 'Dorobione klucze',
      alt: 'Dwie minuty konta dev.',
      steps: [{ code: 'dev', lines: ['przejęte', 'konto'], tone: 'no' }, { code: 'nowy', lines: ['użytkownik', 'i admin'], tone: 'no' }, { code: 'nowy klucz', lines: ['działa', 'bez dev'], tone: 'no' }, { code: 'naprawa', lines: ['usuń też', 'pochodne'], tone: 'ok' }],
      note: 'Blokada samego konta dev już nie wystarczy.' }] },
    { plik: 'rn', pytania: [13, 14, 15, 68, 70, 88], svg: ['warstwy', {
      title: 'r i n udają m',
      alt: 'Zgoda dla aplikacji.',
      rows: [{ name: 'rnicrosoft', desc: 'nazwę wpisał twórca', tag: 'nic nie znaczy', tone: 'no' }, { name: 'identyfikator', desc: 'jeden dla aplikacji', tag: 'sprawdź', tone: 'ok' }, { name: 'wydawca i prawa', desc: 'kto i o co prosi', tag: 'sprawdź', tone: 'ok' }],
      note: 'Wrażliwe zgody niech zatwierdza administrator.' }] },
    { plik: 'graph', pytania: [16, 17, 18, 87], svg: ['warstwy', {
      title: 'Znane narzędzie, szeroka zgoda',
      alt: 'Graph explorer i Splunk.',
      rows: [{ name: 'Graph explorer', desc: 'prawdziwy, czyta pocztę', tag: 'zapytaj po co', tone: 'host' }, { name: 'Splunk', desc: '0 z 7 sprawdzanych praw', tag: 'sprawdź inne', tone: 'host' }],
      note: 'Dobra marka nie odpowiada na pytanie „po co?”.' }] },
    { plik: 'token', pytania: [19, 20, 21, 69, 71], svg: ['przeplyw', {
      title: 'Nowe hasło, stary dostęp',
      alt: 'Zgoda OAuth z offline_access.',
      steps: [{ code: 'zgoda', lines: ['token dla', 'aplikacji'], tone: 'no' }, { code: 'nowe hasło', lines: ['aplikacja', 'go nie zna'], tone: 'host' }, { code: 'odnowienie', lines: ['token', 'jak nowy'], tone: 'no' }, { code: 'cofnij', lines: ['zgodę', 'i sesje'], tone: 'ok' }],
      note: 'Czytanie poczty kończy dopiero cofnięcie zgody.' }] },
    { plik: 'szum', pytania: [22, 23, 24, 73, 95], svg: ['warstwy', {
      title: 'Z 2820 do ośmiu',
      alt: 'Zmiany skrzynek.',
      rows: [{ name: 'wszystkie zmiany', desc: 'prawie same z Exchange', tag: '2820', tone: 'host' }, { name: 'konta ludzi', desc: 'da się przeczytać', tag: '14', tone: 'net' }, { name: 'z przekierowaniem', desc: 'razem z kopiami zapisów', tag: '8', tone: 'no' }],
      note: 'Przekierowanie sprawdź też dla kont systemowych.' }] },
    { plik: 'faktury', pytania: [25, 26, 27, 96], svg: ['przeplyw', {
      title: 'Faktury idą bokiem',
      alt: 'Reguła skrzynki.',
      steps: [{ code: 'logowanie', lines: ['nowe', 'miejsce'], tone: 'no' }, { code: '5 minut', lines: ['nowa', 'reguła'], tone: 'no' }, { code: 'faktury', lines: ['kopia do', 'obcego'], tone: 'no' }, { code: 'blokada', lines: ['na zewnątrz', 'dla wszystkich'], tone: 'ok' }],
      note: 'Wysłanych już nie cofniesz, więc ustal które.' }] },
    { plik: 'zgadywanie', pytania: [28, 29, 30, 31, 32, 33, 89, 90], svg: ['warstwy', {
      title: 'Kto tak zgaduje?',
      alt: 'Nieudane logowania.',
      rows: [{ name: '42 próby, 1 konto', desc: '71 sekund, ani razu', tag: 'brute force', tone: 'host' }, { name: '115 prób, 7 kont', desc: 'a także 60 udanych', tag: 'podziel na okna', tone: 'no' }],
      note: 'Ważna jest kolejność: błędy, a zaraz potem sukces.' }] },
    { plik: 'odmowy', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '29 razy „nie”',
      alt: 'GetPasswordData z jednej roli.',
      rows: [{ name: 'GetPasswordData', desc: 'hasło serwera Windows', tag: '29 odmów', tone: 'host' }, { name: 'reszta tej godziny', desc: 'inna droga mogła się udać', tag: 'sprawdź', tone: 'no' }],
      note: 'Odmowa to najtańszy alarm.' }] },
    { plik: 'szuflady', pytania: [37, 38, 39, 97, 98], svg: ['warstwy', {
      title: 'Wszystkie szuflady naraz',
      alt: 'Odczyt sekretów.',
      rows: [{ name: 'zwykły dzień', desc: 'tyle potrzebuje usługa', tag: '2 sekrety', tone: 'ok' }, { name: 'dziś', desc: 'ktoś zagląda wszędzie', tag: '20 sekretów', tone: 'no' }, { name: 'rola na dwa sekrety', desc: '18 prób kończy się odmową', tag: 'sygnał', tone: 'ok' }],
      note: 'Wymień każdy odczytany, a nie tylko rolę.' }] },
    { plik: 'kopia', pytania: [40, 41, 42, 79, 99], svg: ['przeplyw', {
      title: 'Baza wyszła bez pobierania',
      alt: 'Udostępniony snapshot.',
      steps: [{ code: 'baza', lines: ['snapshot,', 'czyli kopia'], tone: 'net' }, { code: 'prawo', lines: ['dla obcego', 'konta'], tone: 'no' }, { code: 'tam', lines: ['robią', 'swoją kopię'], tone: 'no' }, { code: 'cofnięcie', lines: ['nie kasuje', 'tej kopii'], tone: 'host' }],
      note: 'Dlatego w raporcie zostaje „nie wiemy”.' }] },
    { plik: 'drzwi', pytania: [43, 44, 45, 93], svg: ['warstwy', {
      title: 'Drzwi, których nie ma w planie',
      alt: 'Port 22 dla całego Internetu.',
      rows: [{ name: 'kod Terraform', desc: 'nie ma takiej reguły', tag: 'plan', tone: 'ok' }, { name: 'chmura', desc: 'reguła jest', tag: 'dodana ręcznie', tone: 'no' }],
      note: 'Niech automat codziennie porównuje jedno z drugim.' }] },
    { plik: 'regiony', pytania: [46, 47, 48, 76], svg: ['warstwy', {
      title: 'Szukanie w złym pokoju',
      alt: 'Jeden region w zapytaniu.',
      rows: [{ name: 'eu-central-1', desc: 'Twoje serwery', tag: 'sprawdzone', tone: 'ok' }, { name: 'us-east-1', desc: 'nowe konta i klucze IAM', tag: 'pominięte', tone: 'no' }, { name: 'pozostałe', desc: 'napastnik lubi puste', tag: 'pominięte', tone: 'no' }],
      note: 'Jedna trasa dla wszystkich regionów.' }] },
    { plik: 's3', pytania: [49, 50, 51, 63, 100], svg: ['warstwy', {
      title: 'Czy ktoś otwierał pliki?',
      alt: 'CloudTrail i S3.',
      rows: [{ name: 'zmiany w buckecie', desc: 'zapisane od razu', tag: 'wiadomo', tone: 'ok' }, { name: 'czytanie plików', desc: 'trzeba włączyć osobno', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Pisz „nie wiemy”, a nie „nic nie pobrano”.' }] },
    { plik: 'hotel', pytania: [52, 53, 54, 74], svg: ['warstwy', {
      title: 'Logowanie z hotelu',
      alt: 'Nowy numer sieci operatora.',
      rows: [{ name: 'nowa sieć', desc: 'podróż albo kradzież', tag: 'jeszcze nic', tone: 'host' }, { name: 'swój laptop', desc: 'passkey, a potem zwykła praca', tag: 'wyjaśnione', tone: 'ok' }],
      note: 'Zapisz dowód, ale nie dodawaj stałego wyjątku.' }] },
    { plik: 'legitymacja', pytania: [55, 56, 57, 91, 92], svg: ['warstwy', {
      title: 'Jedna legitymacja dla trzech',
      alt: 'Kto był kim na koncie dev?',
      rows: [{ name: 'wspólne konto', desc: 'człowiek, CI i Terraform', tag: 'nie wiadomo kto', tone: 'no' }, { name: 'osobne role', desc: 'sesja zamowienia-prod', tag: 'od razu widać', tone: 'ok' }],
      note: 'Nazwę sesji wymusza warunek w polityce zaufania.' }] },
    { plik: 'powtorka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dwa zapisy, jedno zdarzenie',
      alt: 'Eksport Microsoft 365.',
      rows: [{ name: 'ten sam Id', desc: 'powtórzony zapis', tag: 'licz raz', tone: 'ok' }, { name: 'ten sam czas', desc: 'mogą być dwa zdarzenia', tag: 'sprawdź Id', tone: 'host' }],
      note: 'Bez tego jeden atak udaje dwa.' }] },
    { plik: 'rola', pytania: [61, 75, 78], svg: ['warstwy', {
      title: 'Skąd aplikacja ma klucz?',
      alt: 'Java i AWS.',
      rows: [{ name: 'klucz AKIA w kodzie', desc: 'działa, aż ktoś go wyłączy', tag: 'wycieka', tone: 'no' }, { name: 'rola zadania', desc: 'dane same wygasają', tag: 'bezpieczniej', tone: 'ok' }],
      note: 'CloudTrail zapisze wywołania, ale ich nie zatrzyma.' }] },
  ],
  '06': [
    { plik: 'domyslna', pytania: [1, 2, 3, 61, 62, 80], svg: ['warstwy', {
      title: 'Jedna strona na wszystko',
      alt: 'Skaner pyta o WordPressa.',
      rows: [{ name: '/wp-login.php', desc: '200, 2795 bajtów', tag: 'strona główna', tone: 'host' }, { name: '/losowe-slowo', desc: '200, 2795 bajtów', tag: 'strona główna', tone: 'host' }, { name: '/api/nieznane', desc: 'po poprawce', tag: '404', tone: 'ok' }],
      note: 'Ten sam rozmiar zdradza tę samą stronę.' }] },
    { plik: 'urosla', pytania: [4, 5, 6, 82, 98], svg: ['warstwy', {
      title: 'Odpowiedź, która urosła',
      alt: 'UNION SELECT w wyszukiwarce.',
      rows: [{ name: 'zwykłe szukanie', desc: 'najwyżej tyle', tag: '374 B', tone: 'ok' }, { name: 'UNION SELECT', desc: 'coś jeszcze wyszło', tag: '12 492 B', tone: 'host' }, { name: 'log aplikacji', desc: 'spoza tabeli produktów', tag: '120 wierszy', tone: 'no' }],
      note: 'Rozmiar budzi podejrzenie, log daje dowód.' }] },
    { plik: 'plik', pytania: [7, 8, 9, 72, 81], svg: ['warstwy', {
      title: 'Do trzech razy sztuka',
      alt: 'Szukanie app.properties.',
      rows: [{ name: '../app.properties', desc: 'nie ma', tag: '404', tone: 'ok' }, { name: '../../konfig/', desc: 'nie ma', tag: '404', tone: 'ok' }, { name: '../konfig/', desc: 'hasło do bazy', tag: '200, 61 B', tone: 'no' }],
      note: 'Mało bajtów, duża szkoda: zmień hasło.' }] },
    { plik: 'skaner', pytania: [10, 11, 12, 83, 84, 85, 86], svg: ['warstwy', {
      title: 'Trzy trafienia w hałasie',
      alt: '400 odpowiedzi dla skanera.',
      rows: [{ name: '2795 B', desc: 'strona główna', tag: '391 razy', tone: 'host' }, { name: '2 B i 26 B', desc: 'pusto albo 404', tag: 'po 3 razy', tone: 'ok' }, { name: '260 B', desc: 'plik /etc/shadow', tag: '3 razy', tone: 'no' }],
      note: 'Odrzucaj strony, a nie adres skanera.' }] },
    { plik: 'szuflady', pytania: [13, 14, 15, 65, 66, 67, 76, 87, 88], svg: ['warstwy', {
      title: 'Ważna karta, cudze szuflady',
      alt: 'Profile czytane przez konta.',
      rows: [{ name: '39 klientów', desc: 'każdy swój profil', tag: 'po 1', tone: 'ok' }, { name: 'konto 17', desc: 'swój i 119 cudzych', tag: '120', tone: 'no' }, { name: 'alarmy WAF', desc: 'adres wygląda poprawnie', tag: '0', tone: 'host' }],
      note: 'Czyje jest id=58, wie tylko aplikacja.' }] },
    { plik: 'darc', pytania: [16, 17, 18, 75, 79, 99], svg: ['warstwy', {
      title: 'Lampa, która zepsuła sklep',
      alt: 'Apostrof w nazwie d’Arc.',
      rows: [{ name: 'sklejony tekst', desc: 'apostrof kończy napis', tag: '500', tone: 'no' }, { name: 'parametr', desc: 'apostrof to zwykła litera', tag: 'wynik', tone: 'ok' }, { name: 'zakaz apostrofu', desc: 'klient nie kupi lampy', tag: 'zła naprawa', tone: 'host' }],
      note: 'Klient był uczciwy, a dziura prawdziwa.' }] },
    { plik: 'jndi', pytania: [19, 20, 21, 95, 96], svg: ['warstwy', {
      title: 'Pocisk na inny zamek',
      alt: 'JNDI w User-Agencie.',
      rows: [{ name: 'kod 200', desc: 'nic nie rozstrzyga', tag: 'to nie dowód', tone: 'host' }, { name: 'lista bibliotek', desc: 'brak log4j-core', tag: 'nie dotyczy', tone: 'ok' }, { name: 'połączenie LDAP', desc: 'zaraz po żądaniu', tag: 'zadziałało', tone: 'no' }],
      note: 'Przy „nie dotyczy” zapisz wersje.' }] },
    { plik: 'tryb', pytania: [22, 23, 24, 63, 68, 100], svg: ['warstwy', {
      title: 'Alarm zadzwonił, drzwi otwarte',
      alt: 'Tryb pracy WAF.',
      rows: [{ name: 'DetectionOnly', desc: 'notuje i przepuszcza', tag: '488 zapisów', tone: 'host' }, { name: 'tryb blokowania', desc: 'zatrzyma znane wzorce', tag: 'nie BOLA', tone: 'ok' }],
      note: 'Napisz osobno: wykryto i zatrzymano.' }] },
    { plik: 'listonosz', pytania: [25, 26, 27, 28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Kto naprawdę przyszedł?',
      alt: 'X-Forwarded-For.',
      steps: [{ code: 'klient', lines: ['może wpisać', 'cokolwiek'], tone: 'no' }, { code: 'proxy', lines: ['widzi adres', 'klienta'], tone: 'ok' }, { code: 'nginx', lines: ['wierzy tylko', 'swojemu proxy'], tone: 'ok' }, { code: 'log', lines: ['adres', 'klienta'], tone: 'net' }],
      note: 'Nagłówek od obcego to tylko tekst.' }] },
    { plik: 'papierki', pytania: [31, 32, 33, 93, 94], svg: ['przeplyw', {
      title: 'Dwa papierki na cukierku',
      alt: 'Podwójne kodowanie.',
      steps: [{ code: '%252e', lines: ['tyle', 'przyszło'], tone: 'host' }, { code: '%2e', lines: ['po pierwszym', 'odkodowaniu'], tone: 'host' }, { code: '..', lines: ['po drugim', 'odkodowaniu'], tone: 'no' }, { code: 'kontrola', lines: ['na końcu,', 'raz ustalona'], tone: 'ok' }],
      note: 'Groźnie jest, gdy filtr i aplikacja liczą inaczej.' }] },
    { plik: 'logowanie', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Zalogowany czy nie?',
      alt: '5000 razy POST /login.',
      rows: [{ name: 'log dostępu', desc: '200 przy dobrym i złym haśle', tag: 'nie wiadomo', tone: 'no' }, { name: 'log aplikacji', desc: 'login_ok albo login_blad', tag: 'wiadomo', tone: 'ok' }],
      note: 'Wynik zna tylko ten, kto sprawdzał hasło.' }] },
    { plik: 'cicha', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Ta jedna, która nie zadzwoniła',
      alt: 'Próby z „../”.',
      rows: [{ name: 'setka prób', desc: 'WAF rozpoznał', tag: '403', tone: 'ok' }, { name: 'jedna próba', desc: '12 sekund, bez alarmu', tag: '200', tone: 'no' }],
      note: 'Obejrzyj też to, czego WAF nie zauważył.' }] },
    { plik: 'wyjatek', pytania: [40, 41, 42, 73], svg: ['warstwy', {
      title: 'Swój test, prawdziwa dziura',
      alt: 'Odczyt /etc/shadow.',
      rows: [{ name: 'wyjątek', desc: 'ucisza alarm', tag: 'dobrze', tone: 'ok' }, { name: 'wynik testu', desc: 'ucichł razem z alarmem', tag: 'zginął', tone: 'no' }, { name: 'zadanie', desc: 'osoba i termin', tag: 'napraw', tone: 'ok' }],
      note: 'Program działał jako root, dlatego się udało.' }] },
    { plik: 'pusta', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dwa bajty',
      alt: 'Pusta lista w odpowiedzi.',
      rows: [{ name: '[ ]', desc: 'zapytanie nic nie oddało', tag: '2 B', tone: 'ok' }, { name: 'log aplikacji', desc: 'potwierdza liczbę wierszy', tag: '0', tone: 'ok' }],
      note: 'Napisz „nieudana, bo zero wierszy”.' }] },
    { plik: 'pukanie', pytania: [46, 47, 48, 70, 71], svg: ['przeplyw', {
      title: 'Pukanie w ścianę',
      alt: 'Jak poznaje się zapytanie?',
      steps: [{ code: '1 apostrof', lines: ['błąd', '500'], tone: 'no' }, { code: '2 apostrofy', lines: ['bez błędu', '200'], tone: 'host' }, { code: 'ORDER BY 4', lines: ['błąd', '500'], tone: 'no' }, { code: 'ORDER BY 3', lines: ['trzy', 'kolumny'], tone: 'host' }],
      note: 'Seria 500 od jednego klienta ma wywołać alarm.' }] },
    { plik: 'panel', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Skrypt u analityka',
      alt: 'Log otwarty w panelu.',
      steps: [{ code: 'sklep', lines: ['skrypt w', 'User-Agencie'], tone: 'no' }, { code: 'log', lines: ['zapisany', 'jako tekst'], tone: 'net' }, { code: 'panel', lines: ['wstawia', 'jako stronę'], tone: 'no' }, { code: 'naprawa', lines: ['koduj znaki', 'i dodaj CSP'], tone: 'ok' }],
      note: 'Winny jest panel, a nie log.' }] },
    { plik: 'id', pytania: [52, 53, 54, 69, 77], svg: ['przeplyw', {
      title: 'Jeden numer na całą drogę',
      alt: 'Identyfikator żądania.',
      steps: [{ code: 'nginx', lines: ['kto, kiedy', 'ile bajtów'], tone: 'net' }, { code: 'WAF', lines: ['ocena', 'żądania'], tone: 'net' }, { code: 'aplikacja', lines: ['co', 'oddała'], tone: 'ok' }, { code: 'to samo id', lines: ['cała', 'historia'], tone: 'ok' }],
      note: 'Bez niego świadkowie mówią o różnych sprawach.' }] },
    { plik: 'rok', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Rok z zepsutym zamkiem',
      alt: 'Po naprawie.',
      rows: [{ name: 'od dziś', desc: 'dziura załatana', tag: 'spokój', tone: 'ok' }, { name: 'poprzedni rok', desc: 'kto wchodził?', tag: 'przeszukaj logi', tone: 'no' }],
      note: 'Napisz, od kiedy masz logi, a czego brakuje.' }] },
    { plik: 'post', pytania: [58, 59, 60, 78, 97], svg: ['warstwy', {
      title: 'Log, który sam wycieka',
      alt: 'Treść POST w dzienniku.',
      rows: [{ name: 'całe żądanie', desc: 'hasła czyta każdy analityk', tag: 'wyciek', tone: 'no' }, { name: 'maska przed zapisem', desc: 'kto, co i z jakim wynikiem', tag: 'bez hasła', tone: 'ok' }],
      note: 'Czyszczenie po fakcie nie dotrze do kopii.' }] },
    { plik: 'kolejka', pytania: [64, 89, 90, 91, 92], svg: ['warstwy', {
      title: 'Sześć ważniejszych niż czterysta',
      alt: 'Alarmy WAF.',
      rows: [{ name: 'skaner', desc: 'sprawdź 3 odpowiedzi', tag: '400', tone: 'host' }, { name: 'własny test i JNDI', desc: 'zgłoszenie, brak Log4j', tag: '57 i 25', tone: 'net' }, { name: 'cichy napastnik', desc: 'dwa sukcesy', tag: '6', tone: 'no' }, { name: 'konto 17', desc: 'nie ma go w kolejce', tag: '0', tone: 'no' }],
      note: 'Liczba alarmów nie mówi, co jest pilne.' }] },
  ],
  '07': [
    { plik: 'aitm', pytania: [1, 2, 3, 65, 66], svg: ['przeplyw', {
      title: 'MFA było poprawne',
      alt: 'Podstawiona strona pośrednicząca.',
      steps: [{ code: 'u023', lines: ['zatwierdza', 'MFA'], tone: 'ok' }, { code: 'pośrednik', lines: ['przekazuje', 'dalej'], tone: 'no' }, { code: 'VPN', lines: ['wydaje', 'sesję'], tone: 'net' }, { code: 'napastnik', lines: ['zostawia ją', 'sobie'], tone: 'no' }],
      note: 'Passkey sprawdza adres strony i odmówi.' }] },
    { plik: 'szesc', pytania: [4, 5, 6, 63, 81], svg: ['warstwy', {
      title: 'Sześć nowych sieci',
      alt: 'Logowania z H1.',
      rows: [{ name: 'u011, u030, u052', desc: 'telefon, własny laptop', tag: 'zwykłe', tone: 'ok' }, { name: 'u004, u045', desc: 'za granicą, własny laptop', tag: 'spytaj', tone: 'host' }, { name: 'u023', desc: 'serwerownia, DESKTOP-8F2K', tag: 'pilne', tone: 'no' }],
      note: 'MFA mieli poprawne wszyscy.' }] },
    { plik: 'repozytoria', pytania: [7, 8, 9, 64, 82], svg: ['warstwy', {
      title: 'Dużo to jeszcze nie źle',
      alt: 'Repozytoria w jeden dzień.',
      rows: [{ name: 'zwykły dzień', desc: 'tyle otwiera programista', tag: '1–3', tone: 'ok' }, { name: 'u007', desc: 'przegląd zależności', tag: '18', tone: 'host' }, { name: 'u023', desc: 'obca sieć i obcy komputer', tag: '44', tone: 'no' }],
      note: 'Różnicę robi drugi sygnał, a nie sam próg.' }] },
    { plik: 'kropka', pytania: [10, 11, 12, 67, 68, 69, 83, 84], svg: ['warstwy', {
      title: 'Kropka, która chowa plik',
      alt: 'sysstat-summary na 26 serwerach.',
      rows: [{ name: 'sama nazwa', desc: 'wygląda jak norma', tag: '26', tone: 'host' }, { name: 'sa2', desc: 'z pakietu sysstat', tag: '24', tone: 'ok' }, { name: '.sa2', desc: 'nie należy do pakietu', tag: '2', tone: 'no' }],
      note: 'Licz nazwę razem z poleceniem.' }] },
    { plik: 'jedynki', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Jedynka z właścicielem',
      alt: 'Rzadkie zadania systemowe.',
      rows: [{ name: 'certbot', desc: 'jeden serwer ma certyfikat', tag: 'właściciel jest', tone: 'ok' }, { name: 'kopia-faktur', desc: 'zgłoszenie zmiany', tag: 'właściciel jest', tone: 'ok' }, { name: 'bez właściciela', desc: 'nikt nie wie, co robi', tag: 'sprawdź', tone: 'no' }],
      note: 'Dopisz do normy z datą przeglądu.' }] },
    { plik: 'dns', pytania: [16, 17, 18, 19, 20, 21, 70, 71], svg: ['warstwy', {
      title: 'Losowe nazwy w dwóch domenach',
      alt: 'Zapytania TXT.',
      rows: [{ name: 'av-reputacja', desc: '4042 nazwy, pytają wszyscy', tag: '30 hostów', tone: 'ok' }, { name: 'px-metrics', desc: '977 nazw, co godzinę', tag: '2 hosty', tone: 'no' }],
      note: 'Rozstrzyga, kto pyta, a nie jak wygląda nazwa.' }] },
    { plik: 'nadawca', pytania: [22, 23, 24, 25, 26, 27, 72], svg: ['warstwy', {
      title: 'Znane drzwi, obca osoba',
      alt: 'Wysyłka do chmury kopii.',
      rows: [{ name: 'SRV-FILE-04', desc: 'wysyła tam kopie', tag: 'zwykłe', tone: 'ok' }, { name: 'SRV-DB-02', desc: '2,1 GB, pierwszy raz', tag: 'sprawdź', tone: 'no' }, { name: 'próg 5 GB', desc: '2,1 to mniej', tag: 'milczy', tone: 'host' }],
      note: 'Pilnuj pary: kto i dokąd.' }] },
    { plik: 'naklejki', pytania: [28, 29, 30, 74, 75], svg: ['warstwy', {
      title: 'Nowe naklejki, ten sam styl',
      alt: 'Miesiąc po zmianie nazw.',
      rows: [{ name: 'blokada domeny', desc: 'nowa domena w minutę', tag: '0 z 2', tone: 'no' }, { name: 'nazwa .sa2', desc: 'nowy plik', tag: '0 z 2', tone: 'no' }, { name: 'D1, D2, D3', desc: 'pilnują zachowania', tag: '3 z 3', tone: 'ok' }],
      note: 'Testuj zawsze ze zmienionymi nazwami.' }] },
    { plik: 'cichy', pytania: [31, 32, 33, 76, 77, 87], svg: ['warstwy', {
      title: 'Ten, który przeszedł pod progiem',
      alt: 'Ostrożniejszy napastnik.',
      rows: [{ name: 'D1, D2, D3', desc: 'rzadziej i mniej', tag: '0 z 3', tone: 'no' }, { name: 'hunt H1', desc: 'jest na krótkiej liście', tag: '1 z 6', tone: 'ok' }, { name: 'hunt H6', desc: 'jest na krótkiej liście', tag: '1 z 1', tone: 'ok' }],
      note: 'Listę musi co miesiąc obejrzeć człowiek.' }] },
    { plik: 'ogniwo', pytania: [34, 35, 36, 79, 99], svg: ['przeplyw', {
      title: 'Brakujące ogniwo',
      alt: 'Od laptopa do serwera.',
      steps: [{ code: '23.11', lines: ['u023 otwiera', 'repozytoria'], tone: 'no' }, { code: '28 godzin', lines: ['nikt tego', 'nie zapisał'], tone: 'host' }, { code: '25.11', lines: ['SRV-APP-07', 'java → sh'], tone: 'no' }, { code: 'dowód', lines: ['log użycia', 'sekretu'], tone: 'ok' }],
      note: 'Do tego czasu pisz „oceniamy”.' }] },
    { plik: 'chwast', pytania: [37, 38, 39, 80], svg: ['warstwy', {
      title: 'Wyrwany jeden chwast',
      alt: 'Usunięto plik z SRV-APP-07.',
      rows: [{ name: 'SRV-APP-07', desc: 'plik usunięty', tag: 'cisza', tone: 'ok' }, { name: 'SRV-DB-02', desc: 'nadal pyta DNS', tag: 'ktoś tam jest', tone: 'no' }, { name: 'sesja i sekrety', desc: 'z 44 repozytoriów', tag: 'nadal działają', tone: 'no' }],
      note: 'Szukaj tego samego wzorca na całej flocie.' }] },
    { plik: 'list', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'List do złodzieja',
      alt: 'Jak ostrzec użytkownika u023?',
      rows: [{ name: 'e-mail i czat', desc: 'to samo przejęte konto', tag: 'czyta napastnik', tone: 'no' }, { name: 'telefon', desc: 'numer znany firmie', tag: 'odbierze u023', tone: 'ok' }],
      note: 'Ostrzeżony napastnik sprząta ślady.' }] },
    { plik: 'garnitur', pytania: [43, 44, 45, 88], svg: ['warstwy', {
      title: 'Garnitur na jedną osobę',
      alt: 'Jak sprawdzić regułę?',
      rows: [{ name: 'te same dane', desc: 'z nich powstała', tag: 'zawsze pasuje', tone: 'host' }, { name: 'spokojny miesiąc', desc: 'czy dzwoni bez powodu', tag: 'fałszywe', tone: 'ok' }, { name: 'inny napastnik', desc: 'czego nie widzi', tag: 'pominięte', tone: 'ok' }],
      note: 'Potem miesiąc obserwacji na własnych logach.' }] },
    { plik: 'paczka', pytania: [46, 47, 48, 97, 98], svg: ['warstwy', {
      title: 'Nikt nie otworzył paczki',
      alt: 'Raport o 2,1 GB.',
      rows: [{ name: 'wiemy', desc: 'ile, skąd i kiedy', tag: '2,1 GB', tone: 'ok' }, { name: 'nie wiemy', desc: 'co było w środku', tag: 'brak audytu', tone: 'no' }],
      note: 'Zarząd ma dziś zdecydować o przerwie w sklepie.' }] },
    { plik: 'wycieraczka', pytania: [49, 50, 51, 95, 96], svg: ['przeplyw', {
      title: 'Klucz pod wycieraczką',
      alt: '25 listopada, 02:19.',
      steps: [{ code: 'java', lines: ['uruchamia', 'sh'], tone: 'no' }, { code: 'sh', lines: ['wywołuje', 'systemctl'], tone: 'no' }, { code: 'strict', lines: ['zapis', 'zabroniony'], tone: 'ok' }, { code: 'zadanie', lines: ['nie', 'powstanie'], tone: 'ok' }],
      note: 'JVM potrzebuje JIT, więc nie każdy zakaz do niej pasuje.' }] },
    { plik: 'kampania', pytania: [52, 53, 54, 61], svg: ['warstwy', {
      title: 'Hunt, który się nie kończy',
      alt: 'Granice kampanii.',
      rows: [{ name: 'jeden cel', desc: 'i data końca', tag: 'kampania', tone: 'ok' }, { name: 'nowy pomysł', desc: 'na osobną kartę', tag: 'później', tone: 'net' }, { name: 'cel wciąż inny', desc: 'trzeci miesiąc', tag: 'bez końca', tone: 'no' }],
      note: 'Bez celu nie wiadomo, czy się udało.' }] },
    { plik: 'czekanie', pytania: [55, 56, 57, 73, 78], svg: ['przeplyw', {
      title: 'Raport poczeka, on nie',
      alt: 'Kiedy zgłosić?',
      steps: [{ code: '1. źródło', lines: ['samo', 'podejrzenie'], tone: 'host' }, { code: '2. źródło', lines: ['już', 'potwierdzone'], tone: 'no' }, { code: 'zgłoszenie', lines: ['od razu', 'do IR'], tone: 'ok' }, { code: 'kampania', lines: ['trwa', 'dalej'], tone: 'net' }],
      note: 'Od wejścia do dużej wysyłki minęło 17,2 dnia.' }] },
    { plik: 'niczyje', pytania: [58, 59, 60, 100], svg: ['warstwy', {
      title: 'Zadanie niczyje',
      alt: 'Log odczytów bazy.',
      rows: [{ name: '„należy włączyć”', desc: 'kto? kiedy?', tag: 'nie działa', tone: 'no' }, { name: 'zespół bazy, 8.01', desc: 'i próbny odczyt', tag: 'działa', tone: 'ok' }],
      note: 'Zrobione znaczy: test przeszedł.' }] },
    { plik: 'prog', pytania: [85, 86, 89, 90], svg: ['warstwy', {
      title: 'Pod progiem',
      alt: 'Jak omija się reguły?',
      rows: [{ name: 'DNS co 6 godzin', desc: '4 na dobę, próg 12', tag: 'cisza', tone: 'no' }, { name: 'to samo w 7 dni', desc: '4 × 7', tag: '28 nazw', tone: 'ok' }, { name: '5 × 400 MB', desc: 'próg 500 MB', tag: 'cisza', tone: 'no' }, { name: 'suma z dnia', desc: '5 × 400 MB', tag: '2 GB', tone: 'ok' }],
      note: 'Dłuższe okno widzi więcej, ale później.' }] },
    { plik: 'swiadkowie', pytania: [62, 91, 92, 93, 94], svg: ['warstwy', {
      title: 'Trzej świadkowie',
      alt: 'Hunty na SRV-APP-07.',
      rows: [{ name: 'H3', desc: 'powłoka z Javy', tag: '02:19', tone: 'no' }, { name: 'H4', desc: 'obce zadanie', tag: '02:30', tone: 'no' }, { name: 'H5', desc: 'losowe nazwy DNS', tag: 'chwilę później', tone: 'no' }, { name: 'stare reguły', desc: '14 spraw o hasła', tag: '0 z ataku', tone: 'host' }],
      note: 'Licz różne hunty, a nie wpisy, i zamknij wszystko naraz.' }] },
  ],
};
