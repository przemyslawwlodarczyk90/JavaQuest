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
};
