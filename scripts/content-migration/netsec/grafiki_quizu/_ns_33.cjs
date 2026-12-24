module.exports = {
  '01': [
    { plik: 'dwaa', pytania: [1, 2, 3, 61, 62], svg: ['warstwy', {
      title: 'Ile osób ma literę A?',
      alt: 'Zadanie: ogłoszenie incydentu.',
      rows: [{ name: 'zero osób A', desc: 'nikt nie ma prawa zdecydować', tag: 'stoi', tone: 'no' }, { name: 'dwie osoby A', desc: 'każda czeka na drugą', tag: 'stoi', tone: 'no' }, { name: 'jedna osoba A', desc: 'decyduje, a zastępca czeka w odwodzie', tag: 'działa', tone: 'ok' }],
      note: 'Wykonawców R może być wielu, A zawsze jedna.' }] },
    { plik: 'dowody', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Dowody bez właściciela',
      alt: 'Serwer usunięto przed zrobieniem kopii.',
      rows: [{ name: 'pierwszy plan', desc: 'R: Darek, A: nikt', tag: 'kopii brak', tone: 'no' }, { name: 'poprawiony plan', desc: 'R: Celina i Darek, A: Ala', tag: 'kopia jest', tone: 'ok' }],
      note: 'Osoba A pilnuje, by kopia powstała przed naprawą.' }] },
    { plik: 'raci', pytania: [7, 8, 9, 63, 64], svg: ['warstwy', {
      title: 'Cztery litery RACI',
      alt: 'Zgłoszenie do urzędu po poprawce.',
      rows: [{ name: 'R wykonuje', desc: 'Ala i Darek piszą zgłoszenie', tag: 'praca', tone: 'ok' }, { name: 'A odpowiada', desc: 'Ewa zatwierdza i wysyła', tag: 'decyzja', tone: 'ok' }, { name: 'C doradza', desc: 'Filip czyta przed wysłaniem', tag: 'przed', tone: 'net' }, { name: 'I dowiaduje się', desc: 'dostaje wiadomość o wyniku', tag: 'po', tone: 'host' }],
      note: 'W pierwszym planie brakowało litery R.' }] },
    { plik: 'nieobecnosc', pytania: [10, 11, 12, 77, 78], svg: ['warstwy', {
      title: 'Ile zadań staje bez jednej osoby?',
      alt: 'Pierwszy plan i plan poprawiony.',
      rows: [{ name: 'bez Ali', desc: 'w pierwszym planie 4', tag: 'teraz 1', tone: 'host' }, { name: 'bez Celiny', desc: 'w pierwszym planie 4', tag: 'teraz 0', tone: 'ok' }, { name: 'bez Darka', desc: 'w pierwszym planie 4', tag: 'teraz 0', tone: 'ok' }, { name: 'bez Ewy', desc: 'w pierwszym planie 3', tag: 'teraz 0', tone: 'ok' }],
      note: 'Usuwaj z macierzy po jednej osobie i licz luki.' }] },
    { plik: 'luka', pytania: [13, 14, 15, 81, 82], svg: ['warstwy', {
      title: 'Ostatnia luka w planie',
      alt: 'Decyzja o wyłączeniu usługi, gdy nie ma Ali.',
      rows: [{ name: 'Ewa, litera A', desc: 'może zdecydować', tag: 'jest', tone: 'ok' }, { name: 'Ala, jedyne R', desc: 'nieobecna, brak danych do decyzji', tag: 'luka', tone: 'no' }, { name: 'Darek, drugie R', desc: 'przygotuje dane zamiast Ali', tag: 'naprawa', tone: 'ok' }],
      note: 'Drugie A dla Darka byłoby nowym błędem.' }] },
    { plik: 'powrot', pytania: [16, 17, 18, 69, 76], svg: ['przeplyw', {
      title: 'Praca wraca do analizy',
      alt: 'Dziennik incydentu z labu.',
      steps: [{ code: '15:30', lines: ['odtworzenie', 'zaczyna się'], tone: 'ok' }, { code: '17:05', lines: ['nieznany proces', 'znów analiza'], tone: 'no' }, { code: '18:15', lines: ['usunięcie', 'drugi raz'], tone: 'host' }, { code: '20:00', lines: ['odtworzenie', 'od nowa'], tone: 'ok' }],
      note: 'Drugi powrót tego dnia. Pierwszy był o 10:20.' }] },
    { plik: 'klasy', pytania: [19, 20, 21, 71, 86], svg: ['warstwy', {
      title: 'Zdarzenie, awaria czy incydent?',
      alt: 'Pytaj o skutek i przyczynę.',
      rows: [{ name: 'skan /wp-login.php', desc: 'nic się nie stało', tag: 'zdarzenie', tone: 'ok' }, { name: 'błąd wdrożenia', desc: 'strona stoi, obcych śladów brak', tag: 'awaria', tone: 'host' }, { name: 'obcy proces na CPU', desc: 'ktoś działa na serwerze', tag: 'incydent', tone: 'no' }],
      note: 'Nowy fakt może zmienić klasę.' }] },
    { plik: 'klucz', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Klucz publiczny przez 20 minut',
      alt: 'Czego nie widać w logach?',
      rows: [{ name: 'użycie klucza', desc: 'CloudTrail od chwili publikacji', tag: 'sprawdzisz', tone: 'ok' }, { name: 'skopiowanie klucza', desc: 'ktoś mógł go tylko zapisać', tag: 'nie widać', tone: 'no' }, { name: 'historia Gita', desc: 'klucz zostaje po usunięciu pliku', tag: 'odwołaj', tone: 'host' }],
      note: 'Brak użycia dziś nie znaczy braku użycia jutro.' }] },
    { plik: 'rodo', pytania: [25, 26, 27, 72, 85], svg: ['warstwy', {
      title: 'Naruszenie danych bez włamania',
      alt: 'RODO pyta o skutek, a nie o hakera.',
      rows: [{ name: 'lista do złej osoby', desc: 'obcy widzi dane klientów', tag: 'oceń', tone: 'no' }, { name: 'płace u kolegi z firmy', desc: 'nie miał prawa ich widzieć', tag: 'oceń', tone: 'no' }, { name: 'alert CPU', desc: 'danych osób nie dotyczy', tag: 'nie teraz', tone: 'ok' }],
      note: 'Wpis do rejestru robisz także przy małym ryzyku.' }] },
    { plik: 'laptop', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Zgubiony laptop',
      alt: 'Co może zrobić znalazca?',
      rows: [{ name: 'wyłączony, zaszyfrowany', desc: 'nie odczyta dysku bez klucza', tag: 'małe ryzyko', tone: 'ok' }, { name: 'odblokowany', desc: 'widzi pliki i pocztę', tag: 'duże ryzyko', tone: 'no' }, { name: 'otwarte sesje', desc: 'działają do odwołania', tag: 'odwołaj', tone: 'host' }],
      note: 'Zapisz, na jakiej podstawie oceniono ryzyko.' }] },
    { plik: 'kanal', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Oszust czyta Wasz czat',
      alt: 'Który kanał jest bezpieczny?',
      rows: [{ name: 'firmowy komunikator', desc: 'oszust ma w nim konto', tag: 'przejęty', tone: 'no' }, { name: 'nowy pokój tamże', desc: 'administrator też go zobaczy', tag: 'niepewny', tone: 'no' }, { name: 'telefony z planu', desc: 'inne konta i inna sieć', tag: 'drugi kanał', tone: 'ok' }],
      note: 'Ustal go przed incydentem.' }] },
    { plik: 'planwiki', pytania: [34, 35, 36, 75, 100], svg: ['warstwy', {
      title: 'Gdzie leży plan?',
      alt: 'Główny serwer jest odcięty.',
      rows: [{ name: 'wiki na serwerze', desc: 'odcięta razem z nim', tag: 'niedostępna', tone: 'no' }, { name: 'wydruk', desc: 'działa bez sieci i hasła', tag: 'dostępny', tone: 'ok' }, { name: 'kopia poza firmą', desc: 'gdy nie ma wstępu do biura', tag: 'dostępna', tone: 'ok' }],
      note: 'Sprawdź dostęp poza siecią firmy.' }] },
    { plik: 'ssh', pytania: [37, 38, 39], svg: ['warstwy', {
      title: '„Tylko sprawdzę” zostawia ślady',
      alt: 'Co zmienia zwykłe logowanie?',
      rows: [{ name: 'logowanie SSH', desc: 'nowe wpisy w logach', tag: 'ślad', tone: 'host' }, { name: 'polecenia', desc: 'dopisują się do historii', tag: 'ślad', tone: 'host' }, { name: 'edycja pliku', desc: 'nowy czas zmiany', tag: 'ślad zatarty', tone: 'no' }],
      note: 'Najpierw zgoda prowadzącego i wpis w dzienniku.' }] },
    { plik: 'kierownik', pytania: [40, 41, 42, 73, 74], svg: ['warstwy', {
      title: 'Kto co robi w incydencie?',
      alt: 'Trzy role, trzy zajęcia.',
      rows: [{ name: 'kierownik', desc: 'cele, zadania, rozmowa z biznesem', tag: 'koordynuje', tone: 'net' }, { name: 'prowadzący technicznie', desc: 'dowody i propozycje działań', tag: 'analizuje', tone: 'ok' }, { name: 'protokolant', desc: 'czas, fakty, decyzje', tag: 'zapisuje', tone: 'host' }],
      note: 'Jedna osoba może łączyć role, jeśli to zapisano.' }] },
    { plik: 'wiem', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: 'Trzy rodzaje zdań',
      alt: 'Dziesiąta minuta incydentu.',
      rows: [{ name: 'wiem', desc: 'obcy adres pobierał pliki, jest log', tag: 'fakt', tone: 'ok' }, { name: 'przypuszczam', desc: 'wszedł skradzionym kluczem', tag: 'sprawdź', tone: 'host' }, { name: 'nie wiem', desc: 'logów bazy nikt nie czytał', tag: 'zadanie', tone: 'net' }],
      note: '„Na pewno nic nie wyciekło” nie ma tu dowodu.' }] },
    { plik: 'zamkniecie', pytania: [46, 47, 48, 79, 97, 98], svg: ['warstwy', {
      title: 'Usługa działa. Czy można zamknąć?',
      alt: 'Warunki zamknięcia incydentu.',
      rows: [{ name: 'strona działa', desc: 'klienci mogą kupować', tag: 'za mało', tone: 'host' }, { name: 'klucze i sesje', desc: 'obce dostępy odwołane', tag: 'konieczne', tone: 'ok' }, { name: 'droga wejścia', desc: 'znana albo opisany jej brak', tag: 'konieczna', tone: 'ok' }, { name: 'obserwacja', desc: 'bez nowych śladów', tag: 'konieczna', tone: 'ok' }],
      note: 'Restart nie unieważnia skradzionego klucza.' }] },
    { plik: 'malafirma', pytania: [49, 50, 51, 95, 96], svg: ['warstwy', {
      title: 'Plan dla trzech osób',
      alt: 'Role dopasowane do ludzi.',
      rows: [{ name: 'właścicielka', desc: 'decyzje, klienci, prawo', tag: 'A', tone: 'net' }, { name: 'programista', desc: 'kierowanie, aplikacja, dziennik', tag: 'kilka ról', tone: 'ok' }, { name: 'administrator', desc: 'blokady, dowody, odtworzenie', tag: 'R', tone: 'ok' }, { name: 'firma zewnętrzna', desc: 'gdy podejrzany jest ktoś z zespołu', tag: 'na telefon', tone: 'host' }],
      note: 'Zapisz też, kto kogo zastępuje.' }] },
    { plik: 'prog', pytania: [52, 53, 54, 89, 90], svg: ['warstwy', {
      title: 'Ogłosić czy czekać?',
      alt: 'Dyżurny nie umie wyjaśnić faktu.',
      rows: [{ name: 'ogłoś po 15 minutach', desc: 'pomyłka: kilkanaście minut pracy', tag: 'tanio', tone: 'ok' }, { name: 'czekaj na pewność', desc: 'atak trwa całą noc', tag: 'drogo', tone: 'no' }],
      note: 'Wagę można potem obniżyć.' }] },
    { plik: 'dziennik', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Wpis, który da się sprawdzić',
      alt: 'Ta sama chwila, dwa zapisy.',
      rows: [{ name: 'rano wyłączono', desc: 'nie wiadomo kiedy i przez kogo', tag: 'bezużyteczny', tone: 'no' }, { name: '07:16 UTC', desc: 'zgadza się z logami serwera', tag: 'czas', tone: 'ok' }, { name: 'Ala, Celina', desc: 'jedna zdecydowała, druga wykonała', tag: 'osoby', tone: 'ok' }, { name: 'test: 503', desc: 'blokada naprawdę działa', tag: 'dowód', tone: 'ok' }],
      note: 'Pisz od razu, a nie następnego dnia z pamięci.' }] },
    { plik: 'csf', pytania: [65, 66, 67, 68, 87, 88], svg: ['warstwy', {
      title: 'Sześć funkcji CSF 2.0',
      alt: 'Gdzie pasuje dane działanie?',
      rows: [{ name: 'GOVERN', desc: 'budżet i role; nowa w wersji 2.0', tag: 'na co dzień', tone: 'net' }, { name: 'IDENTIFY', desc: 'spis systemów', tag: 'na co dzień', tone: 'net' }, { name: 'PROTECT', desc: 'kopie i podział sieci', tag: 'na co dzień', tone: 'net' }, { name: 'DETECT', desc: 'reguła SIEM', tag: 'w incydencie', tone: 'no' }, { name: 'RESPOND', desc: 'izolacja hosta', tag: 'w incydencie', tone: 'no' }, { name: 'RECOVER', desc: 'odtworzenie usługi', tag: 'w incydencie', tone: 'no' }],
      note: 'Od Rev. 3 z 2025 roku NIST opisuje tak reagowanie.' }] },
    { plik: 'minuty', pytania: [70, 83, 84], svg: ['warstwy', {
      title: 'Na co poszły 24 h 50 min?',
      alt: 'Czas w fazach, razem 1490 minut.',
      rows: [{ name: 'analiza', desc: '195 minut', tag: '13,1%', tone: 'net' }, { name: 'powstrzymanie', desc: '165 minut', tag: '11,1%', tone: 'net' }, { name: 'usunięcie', desc: '255 minut', tag: '17,1%', tone: 'net' }, { name: 'odtworzenie', desc: '875 minut, w tym noc obserwacji', tag: '58,7%', tone: 'host' }],
      note: 'Zapisuj osobno pracę i samą obserwację.' }] },
  ],
  '02': [
    { plik: 'wstecz', pytania: [1, 2, 3, 63, 65, 75, 81], svg: ['warstwy', {
      title: 'Jak daleko wstecz widzisz?',
      alt: 'Włamanie zaczęło się 25 dni temu.',
      rows: [{ name: 'audyt chmury', desc: '90 dni', tag: 'sięga', tone: 'ok' }, { name: 'nginx, IdP, EDR', desc: '30 dni', tag: 'sięga', tone: 'ok' }, { name: 'aplikacja', desc: '14 dni', tag: 'za krótko', tone: 'no' }, { name: 'DNS', desc: '7 dni', tag: 'za krótko', tone: 'no' }, { name: 'audyt PostgreSQL', desc: '0 dni, nigdy nie włączony', tag: 'brak', tone: 'no' }],
      note: 'Przy 45 dniach zostaje tylko audyt chmury.' }] },
    { plik: 'kasuje', pytania: [4, 5, 6, 64, 74], svg: ['warstwy', {
      title: 'Oszust kasuje logi na serwerze',
      alt: 'Włamanie sprzed 12 dni.',
      rows: [{ name: 'log aplikacji', desc: 'tylko na zajętym serwerze', tag: 'znika', tone: 'no' }, { name: 'kopia, prawo zapisu', desc: 'serwer może tylko dopisywać', tag: 'zostaje', tone: 'ok' }, { name: 'kopia, pełne prawa', desc: 'serwer może też usuwać', tag: 'znika', tone: 'no' }],
      note: 'Z pięciu źródeł zostają cztery.' }] },
    { plik: 'odczyty', pytania: [7, 8, 9, 82], svg: ['warstwy', {
      title: 'Kto czytał dane klientów?',
      alt: 'Co wie każde źródło?',
      rows: [{ name: 'nginx', desc: 'adres i żądanie', tag: 'część', tone: 'host' }, { name: 'EDR', desc: 'procesy na serwerze', tag: 'część', tone: 'host' }, { name: 'audyt bazy', desc: 'konto i odczytana tabela', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Włącz audyt dla danych wrażliwych, a nie dla wszystkiego.' }] },
    { plik: 'telefony', pytania: [10, 11, 66, 67, 85], svg: ['warstwy', {
      title: 'Czy ktoś odbierze w nocy?',
      alt: 'Szansa odpowiedzi w 10 minut.',
      rows: [{ name: '1 osoba', desc: 'odbiera co drugi raz', tag: '50%', tone: 'no' }, { name: '2 osoby', desc: '1 − 0,5 × 0,5', tag: '75%', tone: 'host' }, { name: '5 osób', desc: 'każda dodaje coraz mniej', tag: '93,7%', tone: 'ok' }],
      note: 'Rachunek zakłada, że telefony są niezależne.' }] },
    { plik: 'kolejka', pytania: [12, 13, 14, 15, 68], svg: ['warstwy', {
      title: 'Po kolei czy naraz?',
      alt: 'Druga osoba odbiera od razu, pierwsza śpi.',
      rows: [{ name: 'tylko jedna osoba', desc: 'dzwonisz do skutku', tag: 'bez końca', tone: 'no' }, { name: 'po kolei, co 10 min', desc: 'druga dostaje telefon później', tag: 'po 10 min', tone: 'host' }, { name: 'eskalacja co 5 min', desc: 'automat dzwoni sam', tag: 'po 5 min', tone: 'ok' }, { name: 'dwie naraz', desc: 'oba telefony dzwonią razem', tag: 'od razu', tone: 'ok' }],
      note: 'Mierz czas do słowa „przejmuję”.' }] },
    { plik: 'planwtorbie', pytania: [16, 17, 18, 76], svg: ['warstwy', {
      title: 'Plan, którego nie da się otworzyć',
      alt: 'Wiki stoi na zajętym serwerze.',
      rows: [{ name: 'wiki', desc: 'niedostępna podczas ataku', tag: '14 min straty', tone: 'no' }, { name: 'papier', desc: 'bez sieci i hasła', tag: 'od razu', tone: 'ok' }, { name: 'drugie miejsce', desc: 'gdy biuro jest zamknięte', tag: 'od razu', tone: 'ok' }],
      note: 'Sprawdź, odłączając się od sieci firmy.' }] },
    { plik: 'prawo', pytania: [19, 20, 21, 87, 88, 96], svg: ['warstwy', {
      title: 'Czy wolno mi odciąć kopie?',
      alt: 'Nocne logowanie na konto kopii.',
      rows: [{ name: 'odcinam od razu', desc: 'kilka godzin bez nowej kopii', tag: 'mała strata', tone: 'ok' }, { name: 'czekam na zgodę', desc: 'oszust kasuje kopie', tag: 'utrata firmy', tone: 'no' }],
      note: 'Prawo do odcięcia zapisz przed incydentem.' }] },
    { plik: 'wersja', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Która kopia jest czysta?',
      alt: 'Oszust wszedł w środę.',
      rows: [{ name: 'kopia z wtorku', desc: 'sprzed włamania', tag: 'odtwórz', tone: 'ok' }, { name: 'kopia ze środy', desc: 'niepewna', tag: 'sprawdź', tone: 'host' }, { name: 'kopia z czwartku', desc: 'zaszyfrowane pliki', tag: 'odrzuć', tone: 'no' }],
      note: 'Ćwicz też odtwarzanie starszej wersji.' }] },
    { plik: 'obietnica', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Co powiedzieć po godzinie?',
      alt: 'Analiza jeszcze trwa.',
      rows: [{ name: 'nic nie wyciekło', desc: 'nikt tego nie sprawdził', tag: 'obietnica', tone: 'no' }, { name: 'badamy, śladów brak', desc: 'prawda na tę chwilę', tag: 'uczciwe', tone: 'ok' }, { name: 'napiszemy o 14:00', desc: 'klient wie, kiedy czekać', tag: 'uczciwe', tone: 'ok' }],
      note: 'Milczenie zostawia miejsce na plotki.' }] },
    { plik: 'awaryjne', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dwie drogi, jedna awaria',
      alt: 'Dostawca MFA nie działa.',
      rows: [{ name: 'zwykłe konto', desc: 'potrzebuje dostawcy MFA', tag: 'nie wejdziesz', tone: 'no' }, { name: 'awaryjne z tym MFA', desc: 'też go potrzebuje', tag: 'nie wejdziesz', tone: 'no' }, { name: 'klucz sprzętowy', desc: 'sprawdzany bez dostawcy', tag: 'wejdziesz', tone: 'ok' }],
      note: 'Testuj przy odciętym dostawcy.' }] },
    { plik: 'szybka', pytania: [31, 32, 33, 62, 73, 91, 92], svg: ['warstwy', {
      title: 'Konto za szybką',
      alt: 'Po użyciu konta awaryjnego.',
      rows: [{ name: 'alarm', desc: 'do kilku osób, dwoma kanałami', tag: 'od razu', tone: 'no' }, { name: 'przegląd', desc: 'kto i co zrobił', tag: 'tego dnia', tone: 'host' }, { name: 'wymiana', desc: 'nowe hasło lub klucz', tag: 'na koniec', tone: 'ok' }],
      note: 'Firmowa poczta może być wtedy zajęta.' }] },
    { plik: 'umowa', pytania: [34, 35, 36, 71], svg: ['warstwy', {
      title: 'Numer to nie umowa',
      alt: 'Dzwonisz do firmy IR w noc ataku.',
      rows: [{ name: 'sam numer', desc: 'najpierw klienci z umową', tag: 'czekasz', tone: 'no' }, { name: 'umowa', desc: 'zakres, stawka, czas reakcji', tag: 'zaczynają', tone: 'ok' }, { name: 'próbny telefon', desc: 'ktoś odebrał i zna firmę', tag: 'sprawdzone', tone: 'ok' }],
      note: 'W trakcie ataku na negocjacje nie ma czasu.' }] },
    { plik: 'prowadzacy', pytania: [37, 38, 39, 77, 89, 90], svg: ['warstwy', {
      title: 'Co mówi prowadzący?',
      alt: 'Ćwiczenie tabletop.',
      rows: [{ name: 'fakt', desc: 'konto kopii logowało się o 2:00', tag: 'podaje', tone: 'ok' }, { name: 'pytanie', desc: 'co robicie i kto decyduje?', tag: 'podaje', tone: 'ok' }, { name: 'rozwiązanie', desc: 'odetnijcie system kopii', tag: 'przemilcza', tone: 'no' }],
      note: 'Cisza zespołu wskazuje lukę w planie.' }] },
    { plik: 'dwacwiczenia', pytania: [40, 41, 42, 61, 80], svg: ['warstwy', {
      title: 'Rozmowa i wykonanie',
      alt: 'Dwa rodzaje ćwiczeń.',
      rows: [{ name: 'tabletop', desc: 'rozmowa, nic nie zmieniasz', tag: 'decyzje', tone: 'net' }, { name: 'funkcjonalne', desc: 'odtwarzasz kopię na teście', tag: 'wykonanie', tone: 'ok' }, { name: 'na produkcji', desc: 'bez zgody i granic', tag: 'szkoda', tone: 'no' }],
      note: 'Najpierw zgoda, limit i plan cofnięcia.' }] },
    { plik: 'zadania', pytania: [43, 44, 45, 78, 100], svg: ['warstwy', {
      title: '22 zadania czy trzy?',
      alt: 'Miesiąc po ćwiczeniu.',
      rows: [{ name: '22 bez osoby i daty', desc: 'wykonano dwa', tag: 'luki zostały', tone: 'no' }, { name: '3 najważniejsze', desc: 'osoba, termin, ponowny test', tag: 'zamknięte', tone: 'ok' }],
      note: 'Zrobione znaczy sprawdzone drugi raz.' }] },
    { plik: 'zegar', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Skutek przed przyczyną',
      alt: 'Zegar bazy spóźnia się 7 minut.',
      steps: [{ code: '10:05', lines: ['logowanie', 'log aplikacji'], tone: 'net' }, { code: '09:59', lines: ['odczyt danych', 'log bazy'], tone: 'no' }, { code: '+7 min', lines: ['znane', 'przesunięcie'], tone: 'host' }, { code: '10:06', lines: ['odczyt danych', 'po poprawce'], tone: 'ok' }],
      note: 'NTP naprawia przyszłość, a przesunięcie stare logi.' }] },
    { plik: 'torba', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Torba sprzed pięciu lat',
      alt: 'Narzędzie do zapisu pamięci.',
      rows: [{ name: 'stary system', desc: 'działa', tag: 'w porządku', tone: 'ok' }, { name: 'nowy system', desc: 'nie uruchamia się', tag: 'brak dowodu', tone: 'no' }, { name: 'karta narzędzia', desc: 'data próby i skrót pliku', tag: 'sprawdzone', tone: 'ok' }],
      note: 'Wypróbuj je na każdym używanym systemie.' }] },
    { plik: 'migawki', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto pobierze dowody z chmury?',
      alt: 'Konto administratora jest zajęte.',
      rows: [{ name: 'konto administratora', desc: 'zablokowane, ma je oszust', tag: 'nie używaj', tone: 'no' }, { name: 'rola dowodowa', desc: 'tworzy migawki, nic nie usuwa', tag: 'działa', tone: 'ok' }],
      note: 'Przygotuj ją wcześniej. W trakcie nie ma kto.' }] },
    { plik: 'tokeny', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Log pełen kluczy',
      alt: 'Token zapisany w logu.',
      rows: [{ name: 'pełny token', desc: 'działa jak hasło', tag: 'groźny', tone: 'no' }, { name: 'ukryty token', desc: 'widać tylko końcówkę', tag: 'bezpieczny', tone: 'ok' }, { name: '90 dni', desc: 'potem automatyczne usunięcie', tag: 'termin', tone: 'net' }],
      note: 'Ukrywaj przed zapisem do logu.' }] },
    { plik: 'polisa', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Najpierw telefon, potem pomoc',
      alt: 'Kolejność z planu.',
      steps: [{ code: 'polisa', lines: ['numer i', 'warunki'], tone: 'net' }, { code: 'telefon', lines: ['zgłoszenie', 'w terminie'], tone: 'ok' }, { code: 'firma IR', lines: ['z listy', 'ubezpieczyciela'], tone: 'ok' }, { code: 'zwrot', lines: ['kosztów', 'możliwy'], tone: 'ok' }],
      note: 'Zamówienie pomocy bez zgody może odebrać zwrot.' }] },
    { plik: 'wynik', pytania: [69, 70, 95], svg: ['warstwy', {
      title: 'Trzy z ośmiu',
      alt: 'Wynik ćwiczenia.',
      rows: [{ name: 'w limicie', desc: '3 decyzje', tag: '37,5%', tone: 'ok' }, { name: 'za późno', desc: '3 decyzje', tag: '37,5%', tone: 'host' }, { name: 'bez decyzji', desc: '2, obie o kopiach', tag: '25%', tone: 'no' }],
      note: 'Podjęto 75% decyzji, ale na czas tylko połowę z nich.' }] },
    { plik: 'miejsce', pytania: [79, 83, 84], svg: ['warstwy', {
      title: 'Ile kosztuje 90 dni logów?',
      alt: '7,9 GB na dobę.',
      rows: [{ name: 'teraz', desc: 'różne, krótsze okresy', tag: '166 GB', tone: 'net' }, { name: '90 dni', desc: '7,9 × 90', tag: '711 GB', tone: 'host' }, { name: 'do dokupienia', desc: '711 − 166', tag: '545 GB', tone: 'no' }],
      note: 'Tanie archiwum może oddawać dane po godzinach.' }] },
  ],
  '03': [
    { plik: 'niepewne', pytania: [1, 2, 3, 62, 74], svg: ['warstwy', {
      title: 'Niepewne nie znaczy błahe',
      alt: 'Logowanie administratora, pewność 0,5.',
      rows: [{ name: 'to właściciel', desc: 'koszt sprawdzenia: jeden telefon', tag: 'mała strata', tone: 'ok' }, { name: 'to oszust', desc: 'czyta całą bazę', tag: 'ogromna strata', tone: 'no' }],
      note: 'Sprawdź od razu, bo telefon jest tani.' }] },
    { plik: 'jedno', pytania: [4, 5, 6, 66, 87, 88], svg: ['przeplyw', {
      title: 'Dwa zgłoszenia, jedno konto',
      alt: 'Jak łączą się Z6 i Z1?',
      steps: [{ code: 'Z6', lines: ['logowanie', 'z obcego kraju'], tone: 'no' }, { code: 'konto', lines: ['administratora', 'bazy'], tone: 'host' }, { code: 'SELECT', lines: ['ciężkie', 'zapytania'], tone: 'host' }, { code: 'Z1', lines: ['CPU bazy', '90%'], tone: 'no' }],
      note: 'Zapisz sesje, a potem zatrzymaj konto.' }] },
    { plik: 'klucz', pytania: [7, 8, 9, 67, 81], svg: ['warstwy', {
      title: 'Usunięty plik, działający klucz',
      alt: 'Co naprawdę zatrzymuje oszusta?',
      rows: [{ name: 'usunięty commit', desc: 'kopie klucza działają dalej', tag: 'nic nie daje', tone: 'no' }, { name: 'odwołany klucz', desc: 'usługa go nie przyjmie', tag: 'zatrzymuje', tone: 'ok' }, { name: 'próba użycia', desc: 'kończy się odmową', tag: 'dowód', tone: 'ok' }],
      note: 'Sprawdź też użycie od chwili publikacji.' }] },
    { plik: 'spoznione', pytania: [10, 11, 12, 97, 98], svg: ['przeplyw', {
      title: 'Log, który przyszedł później',
      alt: 'Klucz Z4.',
      steps: [{ code: '09:08', lines: ['użycie', 'klucza'], tone: 'no' }, { code: '09:11', lines: ['klucz', 'odwołany'], tone: 'ok' }, { code: '09:20', lines: ['log pusty', 'ocena P4'], tone: 'host' }, { code: '10:30', lines: ['wpis z 09:08', 'znów w górę'], tone: 'no' }],
      note: 'Zapisz, do której godziny log jest kompletny.' }] },
    { plik: 'wyciek', pytania: [13, 14, 15, 63, 77], svg: ['warstwy', {
      title: 'Najpierw zakręć kran',
      alt: 'Klient widzi cudze zamówienie.',
      rows: [{ name: 'wyłącz endpoint', desc: 'flaga, kilka sekund', tag: 'najpierw', tone: 'no' }, { name: 'policz osoby', desc: 'logi, bez otwierania zamówień', tag: 'potem', tone: 'host' }, { name: 'popraw kod', desc: 'i dodaj test uprawnień', tag: 'na końcu', tone: 'ok' }],
      note: 'Czekanie na pełną listę tylko ją wydłuża.' }] },
    { plik: 'prezes', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Głośne nie znaczy ważne',
      alt: 'Dwa zgłoszenia o tej samej godzinie.',
      rows: [{ name: 'prezes i wiki', desc: 'niewygoda, dane bezpieczne', tag: 'P4', tone: 'ok' }, { name: 'administrator bazy', desc: 'możliwy dostęp do wszystkiego', tag: 'P1', tone: 'no' }],
      note: 'Wyjątek: wiki potrzebna do decyzji kryzysowej.' }] },
    { plik: 'producent', pytania: [19, 20, 21, 78], svg: ['warstwy', {
      title: 'Ten sam alert, dwa komputery',
      alt: 'Producent oba oznaczył CRITICAL.',
      rows: [{ name: 'odcięta maszyna testowa', desc: 'brak danych i dostępów', tag: 'niski', tone: 'ok' }, { name: 'serwer płatności', desc: 'dane i dostęp do bazy', tag: 'krytyczny', tone: 'no' }],
      note: 'Producent zna atak, a Ty znasz swoją firmę.' }] },
    { plik: 'skala', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Gdy wszystko jest P1',
      alt: 'Poziomy JavaQuest.',
      rows: [{ name: 'P1', desc: 'trwa wyciek danych wielu osób', tag: 'natychmiast', tone: 'no' }, { name: 'P2', desc: 'stoi duża część usługi', tag: 'od razu', tone: 'host' }, { name: 'P3', desc: 'mały zasięg, jest obejście', tag: 'tego dnia', tone: 'net' }, { name: 'P4', desc: 'drobna sprawa', tag: 'kolejka', tone: 'ok' }],
      note: 'Dziesięć spraw P1 nie mówi, od której zacząć.' }] },
    { plik: 'laczenie', pytania: [25, 26, 27, 91, 92], svg: ['warstwy', {
      title: 'Czy to ta sama sprawa?',
      alt: 'Co łączy dwa zgłoszenia?',
      rows: [{ name: 'wspólne konto', desc: 'działa zwykle jedna osoba', tag: 'mocny powód', tone: 'ok' }, { name: 'wspólny host i czas', desc: 'ślady obok siebie', tag: 'dobry powód', tone: 'ok' }, { name: 'wspólny adres IP', desc: 'za proxy siedzi wiele osób', tag: 'wskazówka', tone: 'host' }],
      note: 'Pokaż powód połączenia, a decyzję zostaw człowiekowi.' }] },
    { plik: 'zadanie', pytania: [28, 29, 30], svg: ['warstwy', {
      title: '„Sprawdzić bazę” to za mało',
      alt: 'Dwa wpisy w dzienniku.',
      rows: [{ name: 'sprawdzić bazę', desc: 'kto? co? na kiedy?', tag: 'nikt nie robi', tone: 'no' }, { name: 'Celina', desc: 'kto', tag: 'osoba', tone: 'ok' }, { name: 'lista aktywnych sesji', desc: 'co', tag: 'wynik', tone: 'ok' }, { name: 'do 09:15', desc: 'na kiedy', tag: 'termin', tone: 'ok' }],
      note: 'O 09:15 można zapytać o rezultat.' }] },
    { plik: 'restart', pytania: [31, 32, 33, 82], svg: ['warstwy', {
      title: 'Restart kasuje świadka',
      alt: 'Aktywne sesje bazy.',
      rows: [{ name: 'zapisz sesje', desc: 'kto, skąd, jakie zapytanie', tag: 'najpierw', tone: 'ok' }, { name: 'zablokuj konto', desc: 'oszust traci dostęp', tag: 'potem', tone: 'host' }, { name: 'restart bazy', desc: 'lista sesji znika', tag: 'nie teraz', tone: 'no' }],
      note: 'Po restarcie szukaj w logach na innym serwerze.' }] },
    { plik: 'przyczyna', pytania: [34, 35, 36, 71], svg: ['przeplyw', {
      title: 'Winne wdrożenie?',
      alt: 'Kolejność zdarzeń.',
      steps: [{ code: 'tydzień temu', lines: ['pierwszy', 'błąd'], tone: 'no' }, { code: 'wczoraj', lines: ['nowa', 'wersja'], tone: 'host' }, { code: 'dziś', lines: ['ktoś mówi:', 'to wdrożenie'], tone: 'host' }, { code: 'logi', lines: ['błąd był', 'wcześniej'], tone: 'ok' }],
      note: 'Hipotezę zapisz razem ze sposobem sprawdzenia.' }] },
    { plik: 'zmiana', pytania: [37, 38, 39, 75], svg: ['warstwy', {
      title: 'Dlaczego waga spadła?',
      alt: 'Dwa wpisy w dzienniku.',
      rows: [{ name: 'P1 → P3', desc: 'bez powodu i osoby', tag: 'niejasne', tone: 'no' }, { name: 'P1 → P4, 09:20', desc: 'klucz odwołany, log pusty', tag: 'uzasadnione', tone: 'ok' }],
      note: 'Stary wpis zostaje, a nowy dopisujesz.' }] },
    { plik: 'jednaosoba', pytania: [40, 41, 42, 76], svg: ['warstwy', {
      title: 'Dwie oceny jednej sprawy',
      alt: 'Wyciek danych jednego klienta.',
      rows: [{ name: 'waga techniczna', desc: 'system działa, mały zasięg', tag: 'P3', tone: 'ok' }, { name: 'ocena prawna', desc: 'co grozi tej osobie?', tag: 'osobno', tone: 'no' }],
      note: 'P3 nie zwalnia z obowiązku zgłoszenia.' }] },
    { plik: 'ogladanie', pytania: [43, 44, 45, 72, 89, 90], svg: ['warstwy', {
      title: 'Ile zamówień wyciekło?',
      alt: 'Trzy drogi do odpowiedzi.',
      rows: [{ name: 'otwieranie zamówień', desc: 'oglądasz cudze dane', tag: 'nowa szkoda', tone: 'no' }, { name: 'logi', desc: 'konto żądania i właściciel', tag: 'policzone', tone: 'ok' }, { name: 'konta testowe', desc: 'A próbuje zobaczyć B', tag: 'błąd widać', tone: 'ok' }],
      note: 'Treści zamówień otwierać nie trzeba.' }] },
    { plik: 'zielony', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Zielona kontrolka, puste konto',
      alt: 'Co sprawdza monitoring?',
      rows: [{ name: 'strona główna', desc: 'odpowiada', tag: 'zielona', tone: 'ok' }, { name: 'płatność', desc: 'nikt jej nie mierzy', tag: 'nie działa', tone: 'no' }, { name: 'próbna płatność', desc: 'pokazuje prawdę', tag: 'dodaj', tone: 'net' }],
      note: 'Kontrolka zna tylko to, co mierzy.' }] },
    { plik: 'minuta', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co można zrobić w minutę?',
      alt: 'Konto z prawami globalnymi.',
      rows: [{ name: 'sesja', desc: 'minęła po minucie', tag: 'koniec', tone: 'ok' }, { name: 'nowy administrator', desc: 'działa dalej', tag: 'zostaje', tone: 'no' }, { name: 'nowy klucz', desc: 'działa dalej', tag: 'zostaje', tone: 'no' }],
      note: 'Przejrzyj całą sesję, a nie sam alert.' }] },
    { plik: 'eskalacja', pytania: [52, 53, 54, 73, 93, 94], svg: ['przeplyw', {
      title: 'P1 o drugiej w nocy',
      alt: 'Kto i kiedy dołącza?',
      steps: [{ code: '0 min', lines: ['dwóch', 'dyżurnych'], tone: 'no' }, { code: '5 min', lines: ['zastępca,', 'gdy cisza'], tone: 'host' }, { code: '15 min', lines: ['właścicielka', 'lub zastępca'], tone: 'net' }, { code: '30 min', lines: ['prawnik,', 'gdy są dane'], tone: 'net' }],
      note: 'Pilną blokadę dyżurny ma zatwierdzoną z góry.' }] },
    { plik: 'zrzut', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dowód na oczach 80 osób',
      alt: 'Zrzut z adresem klienta.',
      rows: [{ name: 'wspólny kanał', desc: 'widzi 80 osób', tag: 'nowy wyciek', tone: 'no' }, { name: 'magazyn dowodów', desc: 'widzą prowadzący sprawę', tag: 'dobrze', tone: 'ok' }, { name: 'kanał', desc: 'odnośnik i numer sprawy', tag: 'dobrze', tone: 'ok' }],
      note: 'Skasowanie wiadomości nie usuwa pobranych kopii.' }] },
    { plik: 'pytanie', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Które pytanie teraz?',
      alt: 'Sprawa Z6.',
      rows: [{ name: 'czy sesja trwa?', desc: 'tak: blokuj', tag: 'zmienia krok', tone: 'ok' }, { name: 'czy to właściciel?', desc: 'nie: ogłoś incydent', tag: 'zmienia krok', tone: 'ok' }, { name: 'jaka to grupa?', desc: 'robisz to samo', tag: 'może czekać', tone: 'host' }],
      note: 'Pytaj o to, co zmieni następną decyzję.' }] },
    { plik: 'kolejka', pytania: [64, 69, 70], svg: ['warstwy', {
      title: 'Ile czeka administrator bazy?',
      alt: 'Dwie osoby, każda sprawa po 10 minut.',
      rows: [{ name: 'kolejność zgłoszeń', desc: 'przed Z6 są cztery sprawy', tag: '20 min', tone: 'no' }, { name: 'kolejność wagi', desc: 'Z4 i Z6 idą pierwsze', tag: '0 min', tone: 'ok' }],
      note: 'Prezes czeka w obu wypadkach 20 minut.' }] },
    { plik: 'nowefakty', pytania: [65, 79], svg: ['warstwy', {
      title: 'Kilka minut później',
      alt: 'Zmiana punktów po nowych faktach.',
      rows: [{ name: 'Z6 administrator', desc: 'właściciel zaprzeczył', tag: '12,2 → 15,0', tone: 'no' }, { name: 'Z1 wolna baza', desc: 'to samo konto co Z6', tag: '6,2 → 11,2', tone: 'no' }, { name: 'Z4 klucz', desc: 'odwołany, log pusty', tag: '14,0 → 2,5', tone: 'ok' }],
      note: 'Triage powtarzaj po każdym ważnym fakcie.' }] },
    { plik: 'rachunek', pytania: [83, 84], svg: ['warstwy', {
      title: 'Punkty dla Z6',
      alt: 'Wpływ 4, 3, 4, 4; suma 15.',
      rows: [{ name: 'największy i średnia', desc: '2 × 4 + 15 / 4', tag: '11,75', tone: 'net' }, { name: 'szkoda trwa', desc: '× 1,3', tag: '15,28', tone: 'host' }, { name: 'pewność 0,5', desc: '× 0,8', tag: '12,2', tone: 'ok' }],
      note: 'Różnica 0,1 punktu niczego nie rozstrzyga.' }] },
    { plik: 'fakty', pytania: [85, 86, 99, 100], svg: ['warstwy', {
      title: 'Do której szuflady?',
      alt: 'Cztery zdania o 09:30.',
      rows: [{ name: 'logowanie z IP X', desc: 'jest wpis w logu', tag: 'fakt', tone: 'ok' }, { name: 'był phishing', desc: 'brak dowodu', tag: 'hipoteza', tone: 'host' }, { name: 'ile rekordów?', desc: 'brak logu odczytów', tag: 'niewiadoma', tone: 'net' }, { name: 'następna wiadomość', desc: '10:05', tag: 'rytm', tone: 'ok' }],
      note: 'Niewiadoma nie znaczy, że nic nie wyciekło.' }] },
  ],
  '04': [
    { plik: 'wybor', pytania: [1, 2, 3, 68, 69, 95], svg: ['warstwy', {
      title: 'Siedem minut przerwy czy oszust?',
      alt: 'Kiedy wyłączyć ujawniony klucz?',
      rows: [{ name: 'po 3 minutach', desc: 'dwie usługi stoją 7 minut', tag: '0 działań', tone: 'ok' }, { name: 'po 14 minutach', desc: 'oszust ma już własny klucz', tag: '6 działań', tone: 'no' }, { name: 'po 35 minutach', desc: 'najpierw usuwano commit', tag: '6 działań', tone: 'no' }],
      note: 'Zgodę na przerwę zapisz przed incydentem.' }] },
    { plik: 'drugi', pytania: [4, 5, 6, 67, 83, 84], svg: ['przeplyw', {
      title: 'Oszust dorobił drugi klucz',
      alt: 'Wyłączenie po 14 minutach.',
      steps: [{ code: '0 min', lines: ['klucz A', 'ujawniony'], tone: 'no' }, { code: '11 min', lines: ['oszust robi', 'klucz B'], tone: 'no' }, { code: '14 min', lines: ['klucz A', 'wyłączony'], tone: 'ok' }, { code: 'potem', lines: ['klucz B', 'działa dalej'], tone: 'no' }],
      note: 'Szukaj w logu CreateAccessKey.' }] },
    { plik: 'commit', pytania: [7, 8, 9, 70], svg: ['warstwy', {
      title: 'Tekst zniknął, dostęp został',
      alt: 'Co zatrzymuje klucz?',
      rows: [{ name: 'usunięty commit', desc: 'kopie i historia zostają', tag: 'działa', tone: 'no' }, { name: 'prywatne repozytorium', desc: 'skopiowany klucz nadal ważny', tag: 'działa', tone: 'no' }, { name: 'status Inactive', desc: 'AWS odrzuca żądania', tag: 'odmowa', tone: 'ok' }],
      note: 'Sprawdź próbą, a nie przeglądaniem plików.' }] },
    { plik: 'konto', pytania: [10, 11, 12, 73], svg: ['przeplyw', {
      title: 'Czy to na pewno to konto?',
      alt: 'Początek runbooka.',
      steps: [{ code: 'konto', lines: ['porównaj', 'numer'], tone: 'net' }, { code: 'różne', lines: ['zakończ', 'bez zmian'], tone: 'no' }, { code: 'zgodne', lines: ['zapisz', 'obecny stan'], tone: 'ok' }, { code: 'zmiana', lines: ['wyłącz', 'i sprawdź'], tone: 'ok' }],
      note: 'Numer podaje aws sts get-caller-identity.' }] },
    { plik: 'dwakarty', pytania: [13, 14, 15, 61, 62, 85, 86], svg: ['warstwy', {
      title: 'Playbook i runbook',
      alt: 'Dwie różne instrukcje.',
      rows: [{ name: 'playbook', desc: 'co zrobić i dlaczego', tag: 'decyzje', tone: 'net' }, { name: 'przykład', desc: 'czy powiadomić klientów?', tag: 'playbook', tone: 'net' }, { name: 'runbook', desc: 'jak dokładnie to zrobić', tag: 'polecenia', tone: 'ok' }, { name: 'przykład', desc: 'wyłącz klucz i sprawdź status', tag: 'runbook', tone: 'ok' }],
      note: 'Jedna strona decyzji i odnośniki do poleceń.' }] },
    { plik: 'cykl', pytania: [16, 17, 18, 66, 92], svg: ['przeplyw', {
      title: 'Kroki czekają na siebie',
      alt: 'Plan z cyklem.',
      steps: [{ code: 'test', lines: ['czeka na', 'wdrożenie'], tone: 'host' }, { code: 'wdrożenie', lines: ['czeka na', 'test'], tone: 'host' }, { code: 'start', lines: ['nie ma', 'pierwszego'], tone: 'no' }, { code: 'CI', lines: ['zgłasza', 'cykl'], tone: 'ok' }],
      note: 'Więcej ludzi tego nie przyspieszy.' }] },
    { plik: 'prefiks', pytania: [19, 20, 21, 72], svg: ['warstwy', {
      title: 'AKIA czy ASIA?',
      alt: 'Dwa rodzaje dostępu, dwa runbooki.',
      rows: [{ name: 'AKIA', desc: 'stały klucz użytkownika', tag: 'wyłącz klucz', tone: 'net' }, { name: 'ASIA', desc: 'dane tymczasowe z tokenem sesji', tag: 'odwołaj sesję', tone: 'host' }],
      note: 'Zły runbook wykona się bez skutku dla oszusta.' }] },
    { plik: 'wymiana', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Nowy klucz, stara pamięć',
      alt: 'Dlaczego usługa nie wstaje?',
      rows: [{ name: 'czyta raz przy starcie', desc: 'trzyma stary klucz w pamięci', tag: 'odmowa', tone: 'no' }, { name: 'odświeża dane', desc: 'pobiera nowe przed końcem starych', tag: 'działa', tone: 'ok' }],
      note: 'Ćwicz wymianę w zwykłym wydaniu.' }] },
    { plik: 'petla', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Naprawa, która robi wyciek',
      alt: 'Skrypt z lekcji.',
      steps: [{ code: 'klucz 1', lines: ['wyciekł', 'do Git'], tone: 'no' }, { code: 'skrypt', lines: ['tworzy', 'klucz 2'], tone: 'host' }, { code: 'nowy.txt', lines: ['trafia', 'do Git'], tone: 'no' }, { code: '2 minuty', lines: ['znów', 'wyciek'], tone: 'no' }],
      note: 'Rola usługi nie tworzy pliku z sekretem.' }] },
    { plik: 'automat', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Ile wolno automatowi?',
      alt: 'Alarm dotyczył jednego klucza.',
      rows: [{ name: 'jeden klucz', desc: 'wyłącza sam', tag: 'od razu', tone: 'ok' }, { name: 'wiele usług', desc: 'pyta człowieka', tag: 'zgoda', tone: 'host' }, { name: 'całe konto', desc: 'firma staje', tag: 'zabronione', tone: 'no' }],
      note: 'Przed działaniem policz zależne usługi.' }] },
    { plik: 'ransom', pytania: [31, 32, 33, 77], svg: ['warstwy', {
      title: 'Najpierw zatrzymaj, potem buduj',
      alt: 'Kolejność przy ransomware.',
      rows: [{ name: 'odetnij hosty i konta', desc: 'szyfrowanie nie idzie dalej', tag: '1', tone: 'ok' }, { name: 'ochroń kopie', desc: 'odłącz ich system', tag: '2', tone: 'ok' }, { name: 'zbierz dowody', desc: 'pamięć i dyski', tag: '3', tone: 'host' }, { name: 'odbuduj', desc: 'na czystym środowisku', tag: '4', tone: 'net' }],
      note: 'Formatowanie na początku niszczy dowody.' }] },
    { plik: 'sesja', pytania: [34, 35, 36, 78, 87, 88], svg: ['warstwy', {
      title: 'Nowe hasło nie wyrzuca gościa',
      alt: 'Co przetrwa zmianę hasła?',
      rows: [{ name: 'otwarta sesja', desc: 'ma własny token', tag: 'odwołaj', tone: 'no' }, { name: 'obce MFA', desc: 'pozwala wrócić', tag: 'usuń', tone: 'no' }, { name: 'tokeny aplikacji', desc: 'działają bez hasła', tag: 'odwołaj', tone: 'no' }, { name: 'nowe logowanie', desc: 'stare hasło nie działa', tag: 'zamknięte', tone: 'ok' }],
      note: 'Przetestuj starą sesję. Ma dostać odmowę.' }] },
    { plik: 'ddos', pytania: [37, 38, 39, 89, 90], svg: ['warstwy', {
      title: 'Filtr zatrzymał też klientów',
      alt: 'Co mierzyć podczas DDoS?',
      rows: [{ name: 'spadek ruchu', desc: 'może odcięto wszystkich', tag: 'nie wystarcza', tone: 'host' }, { name: 'udane transakcje', desc: 'klienci kupują', tag: 'dobra miara', tone: 'ok' }, { name: 'blokada całego kraju', desc: 'odcina także klientów', tag: 'za szeroka', tone: 'no' }],
      note: 'Próbny klient ma przejść przez filtr.' }] },
    { plik: 'autor', pytania: [40, 41, 42, 76, 97, 98], svg: ['warstwy', {
      title: 'Czego autor nie zapisał?',
      alt: 'Ta sama instrukcja, dwie osoby.',
      rows: [{ name: 'autor', desc: 'resztę ma w pamięci', tag: '3 minuty', tone: 'host' }, { name: 'druga osoba', desc: 'widzi tylko tekst', tag: 'utknęła', tone: 'no' }, { name: 'poprawiony tekst', desc: 'kończy bez pytań', tag: 'gotowy', tone: 'ok' }],
      note: 'Każde pytanie to brakujący wiersz instrukcji.' }] },
    { plik: 'opoznienie', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Pusty log czy spóźniony?',
      alt: 'CloudTrail zaraz po wyłączeniu klucza.',
      rows: [{ name: 'starsze godziny', desc: 'wszystkie wpisy dotarły', tag: 'wiadomo', tone: 'ok' }, { name: 'ostatnie minuty', desc: 'wpisy jeszcze idą', tag: 'nie wiadomo', tone: 'host' }, { name: 'po 24 godzinach', desc: 'okres jest kompletny', tag: 'sprawdź znowu', tone: 'ok' }],
      note: 'Napisz, do której godziny sięga pewność.' }] },
    { plik: 'sekret', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co wolno wkleić do zgłoszenia?',
      alt: 'Dwie części klucza AWS.',
      rows: [{ name: 'AccessKeyId', desc: 'wystarczy do szukania w logach', tag: 'wolno', tone: 'ok' }, { name: 'SecretAccessKey', desc: 'daje dostęp razem z ID', tag: 'nigdy', tone: 'no' }],
      note: 'Wklejony sekret uznaj za drugi raz ujawniony.' }] },
    { plik: 'polityka', pytania: [49, 50, 51, 71], svg: ['warstwy', {
      title: 'Co oszust zostawił po sobie?',
      alt: 'Szukaj tych wpisów w CloudTrail.',
      rows: [{ name: 'CreateAccessKey', desc: 'nowy klucz', tag: 'usuń', tone: 'no' }, { name: 'CreateRole', desc: 'nowa rola', tag: 'usuń', tone: 'no' }, { name: 'PutUserPolicy', desc: 'prawa dla innego użytkownika', tag: 'usuń politykę', tone: 'no' }, { name: 'RunInstances', desc: 'nowy serwer', tag: 'zbadaj', tone: 'host' }],
      note: 'Główny klucz może być już wyłączony, a one działają.' }] },
    { plik: 'dowod', pytania: [52, 53, 54, 63, 75], svg: ['warstwy', {
      title: 'Wykonano czy zadziałało?',
      alt: 'Trzy zapisy tego samego kroku.',
      rows: [{ name: 'wykonano', desc: 'ktoś uruchomił polecenie', tag: 'za mało', tone: 'no' }, { name: 'status: Inactive', desc: 'stan po zmianie', tag: 'dowód', tone: 'ok' }, { name: 'stary klucz: odmowa', desc: 'próba, która ma się nie udać', tag: 'najlepszy', tone: 'ok' }],
      note: 'Wynik ustal, zanim uruchomisz krok.' }] },
    { plik: 'zapasowy', pytania: [55, 56, 57, 74, 96, 99], svg: ['warstwy', {
      title: 'Zapasowy klucz przywrócił ryzyko',
      alt: 'Skąd usługa bierze dostęp?',
      rows: [{ name: 'rola', desc: 'dane same wygasają', tag: 'bezpieczna', tone: 'ok' }, { name: 'klucz na zapas', desc: 'nie wygasa, można go skopiować', tag: 'usuń', tone: 'no' }],
      note: 'Stary klucz w zmiennych może wygrać z rolą.' }] },
    { plik: 'migracja', pytania: [58, 59, 60, 79], svg: ['warstwy', {
      title: 'Instrukcja do serwera, którego nie ma',
      alt: 'Kiedy przejrzeć playbook?',
      rows: [{ name: 'po migracji', desc: 'adresy i polecenia się zmieniły', tag: 'od razu', tone: 'no' }, { name: 'po incydencie', desc: 'widać, czego brakowało', tag: 'od razu', tone: 'no' }, { name: 'zwykły termin', desc: 'nic się nie działo', tag: 'co pół roku', tone: 'ok' }],
      note: 'Zapisz datę ostatniej próby, a nie samej edycji.' }] },
    { plik: 'sciezka', pytania: [64, 65, 80, 81, 82], svg: ['warstwy', {
      title: 'Dlaczego 33, a nie 70 minut?',
      alt: 'Najdłuższa droga przez plan.',
      rows: [{ name: 'potwierdź klucz', desc: '2 minuty', tag: 'do 2', tone: 'no' }, { name: 'zabezpiecz CloudTrail', desc: '4 minuty', tag: 'do 6', tone: 'no' }, { name: 'znajdź działania', desc: '12 minut', tag: 'do 18', tone: 'no' }, { name: 'oceń dane', desc: '10 minut', tag: 'do 28', tone: 'no' }, { name: 'kontrola', desc: '5 minut', tag: 'do 33', tone: 'no' }, { name: 'usuń z historii Git', desc: '15 minut, obok', tag: 'ma zapas', tone: 'ok' }],
      note: 'Skracaj kroki z czerwonej drogi.' }] },
    { plik: 'proba', pytania: [93, 94], svg: ['warstwy', {
      title: 'Próba na sucho',
      alt: 'Co pokaże --dry-run?',
      rows: [{ name: 'konto i użytkownik', desc: 'zgadzają się', tag: 'sprawdzi', tone: 'ok' }, { name: 'planowana zmiana', desc: 'Active na Inactive', tag: 'wypisze', tone: 'ok' }, { name: 'prawo do zmiany', desc: 'polecenia nie wysłano', tag: 'nie wykaże', tone: 'no' }],
      note: 'Pełną próbę zrób na koncie testowym.' }] },
  ],
  '05': [
    { plik: 'szesc', pytania: [1, 2, 3, 4, 7, 63, 64, 67, 81], svg: ['warstwy', {
      title: 'Co zostaje po każdym poleceniu?',
      alt: 'Obcy proces i jego ślady.',
      rows: [{ name: 'odłączenie sieci', desc: 'proces, dysk, tmpfs, logi', tag: 'wszystko', tone: 'ok' }, { name: 'docker pause', desc: 'proces i dysk; tmpfs trudno odczytać', tag: 'prawie', tone: 'host' }, { name: 'docker stop', desc: 'dysk i logi', tag: 'bez pamięci', tone: 'host' }, { name: 'docker restart', desc: 'dysk i logi', tag: 'bez pamięci', tone: 'host' }, { name: 'docker rm -f', desc: 'nic', tag: 'pusto', tone: 'no' }],
      note: 'Kontakt z oszustem ustał po każdym z nich.' }] },
    { plik: 'gdzielogi', pytania: [5, 6, 78, 84], svg: ['warstwy', {
      title: 'Kontener usunięty. Gdzie szukać?',
      alt: 'Po docker rm -f.',
      rows: [{ name: 'docker logs', desc: 'kontenera już nie ma', tag: 'nic', tone: 'no' }, { name: 'centralny serwer logów', desc: 'kopia sprzed usunięcia', tag: 'jest', tone: 'ok' }, { name: 'inne instancje', desc: 'ten sam ślad', tag: 'sprawdź', tone: 'ok' }],
      note: 'Usuwaj dopiero po sprawdzeniu kopii przez drugą osobę.' }] },
    { plik: 'pauza', pytania: [8, 9, 10, 11, 12, 68, 83], svg: ['przeplyw', {
      title: 'Najpierw odczyt, potem pauza',
      alt: 'Kolejność z labu.',
      steps: [{ code: '0,2 s', lines: ['sieć', 'odłączona'], tone: 'ok' }, { code: '0,4 s', lines: ['procesy i tmpfs', 'zapisane'], tone: 'ok' }, { code: 'pauza', lines: ['exec już', 'nie działa'], tone: 'host' }, { code: '2,9 s', lines: ['pliki i logi', 'skopiowane'], tone: 'ok' }],
      note: 'Odwrotna kolejność utrudni odczyt tmpfs.' }] },
    { plik: 'export', pytania: [13, 14, 15, 65, 73, 74], svg: ['warstwy', {
      title: 'Czego nie ma w eksporcie?',
      alt: 'Cztery miejsca, cztery kopie.',
      rows: [{ name: 'warstwa zapisu', desc: 'docker export', tag: 'jest', tone: 'ok' }, { name: 'tmpfs', desc: 'docker exec, przed pauzą', tag: 'osobno', tone: 'no' }, { name: 'wolumeny', desc: 'kopia wolumenu', tag: 'osobno', tone: 'no' }, { name: 'konfiguracja', desc: 'docker inspect', tag: 'osobno', tone: 'host' }],
      note: 'Export nie ostrzega o brakach.' }] },
    { plik: 'wraca', pytania: [16, 17, 18, 62], svg: ['przeplyw', {
      title: 'Zabity proces wraca',
      alt: 'Godzina po pkill.',
      steps: [{ code: 'pkill', lines: ['proces', 'znika'], tone: 'ok' }, { code: 'zadanie', lines: ['nadal', 'istnieje'], tone: 'no' }, { code: 'godzina', lines: ['uruchamia', 'program'], tone: 'no' }, { code: 'proces', lines: ['znów', 'działa'], tone: 'no' }],
      note: 'Usuń to, co go uruchamia, a nie sam proces.' }] },
    { plik: 'token', pytania: [19, 20, 21, 69, 70, 71, 86], svg: ['warstwy', {
      title: 'Nowy program, stary token',
      alt: 'Dwie próby po wymianie.',
      rows: [{ name: 'stary token', desc: 'ma dostać odmowę', tag: '401', tone: 'ok' }, { name: 'nowy token', desc: 'ma działać', tag: '200', tone: 'ok' }, { name: 'stary daje 200', desc: 'oszust nadal ma dostęp', tag: 'błąd', tone: 'no' }],
      note: 'Serwer sprawdza token, a nie wiek kontenera.' }] },
    { plik: 'kierunek', pytania: [22, 23, 24, 76], svg: ['warstwy', {
      title: 'Drzwi wejściowe i wyjściowe',
      alt: 'Pod usunięty z Service.',
      rows: [{ name: 'klient do poda', desc: 'Service już go nie wskazuje', tag: 'zatrzymane', tone: 'ok' }, { name: 'pod do internetu', desc: 'Service tego nie pilnuje', tag: 'płynie', tone: 'no' }, { name: 'NetworkPolicy egress', desc: 'ogranicza ruch wychodzący', tag: 'zatrzymuje', tone: 'ok' }],
      note: 'Sprawdź próbą połączenia z wnętrza poda.' }] },
    { plik: 'stare', pytania: [25, 26, 27, 93, 94], svg: ['warstwy', {
      title: 'Reguła jest, a połączenie trwa',
      alt: 'Co zrobi NetworkPolicy?',
      rows: [{ name: 'nowe połączenie', desc: 'sprawdzane przy nawiązaniu', tag: 'odmowa', tone: 'ok' }, { name: 'otwarte połączenie', desc: 'zależy od dodatku sieciowego', tag: 'może trwać', tone: 'host' }, { name: 'dodatek bez obsługi', desc: 'polityka jest tylko plikiem', tag: 'brak blokady', tone: 'no' }],
      note: 'Zmierz licznik bajtów po włączeniu.' }] },
    { plik: 'kanal', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto jeszcze widzi dowody?',
      alt: 'Sieć dochodzeniowa.',
      rows: [{ name: 'zespół IR', desc: 'zbiera pamięć i pliki', tag: 'wchodzi', tone: 'ok' }, { name: 'oszust', desc: 'mógłby zmienić dowody', tag: 'odmowa', tone: 'no' }, { name: 'internet', desc: 'proces nie może się łączyć', tag: 'odmowa', tone: 'no' }],
      note: 'Próbę wejścia zrób także spoza zespołu.' }] },
    { plik: 'sesja', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Konto wyłączone, sesja trwa',
      alt: 'Proces nie loguje się ponownie.',
      steps: [{ code: '09:00', lines: ['sesja', 'wydana'], tone: 'net' }, { code: '09:20', lines: ['konto', 'wyłączone'], tone: 'ok' }, { code: '09:30', lines: ['stary token', 'działa'], tone: 'no' }, { code: 'odmowa', lines: ['dla starych', 'sesji'], tone: 'ok' }],
      note: 'Sprawdź starym tokenem, a nie w panelu.' }] },
    { plik: 'dwiewazne', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Jedna nazwa, dwa kontenery',
      alt: 'Polecenie docker stop javaquest.',
      rows: [{ name: 'SRV-04, 4e71…', desc: 'zajęty przez oszusta', tag: 'zatrzymaj', tone: 'no' }, { name: 'SRV-07, 9b20…', desc: 'zdrowy, ta sama nazwa', tag: 'zostaw', tone: 'ok' }],
      note: 'Podaj pełny ID, host i usługę.' }] },
    { plik: 'prune', pytania: [37, 38, 39, 75], svg: ['warstwy', {
      title: 'Sprzątanie całego hosta',
      alt: 'docker system prune z opcją --volumes.',
      rows: [{ name: 'stary kontener', desc: 'chciałeś go usunąć', tag: 'znika', tone: 'host' }, { name: 'baza innego projektu', desc: 'akurat zatrzymana', tag: 'może zniknąć', tone: 'no' }, { name: 'rm z podanym ID', desc: 'tylko ten jeden', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Najpierw wypisz, co zniknie.' }] },
    { plik: 'inspect', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Sekret w pliku konfiguracji',
      alt: 'Co zawiera inspect.json?',
      rows: [{ name: 'oryginał', desc: 'TOKEN jawnie', tag: 'magazyn dowodów', tone: 'no' }, { name: 'kopia robocza', desc: 'TOKEN zasłonięty', tag: 'zgłoszenie', tone: 'ok' }, { name: 'token', desc: 'widziało go wiele osób', tag: 'wymień', tone: 'host' }],
      note: 'Usunięcie załącznika nie cofa pobranych kopii.' }] },
    { plik: 'obraz', pytania: [43, 44, 45, 85], svg: ['przeplyw', {
      title: 'Ten sam obraz, ta sama dziura',
      alt: 'Pięć minut po powrocie.',
      steps: [{ code: 'stary obraz', lines: ['nowy', 'kontener'], tone: 'host' }, { code: '5 minut', lines: ['oszust', 'znów wchodzi'], tone: 'no' }, { code: 'poprawka', lines: ['nowy obraz', 'inny skrót'], tone: 'ok' }, { code: 'test wejścia', lines: ['luka już', 'nie działa'], tone: 'ok' }],
      note: 'Test zdrowia 200 nie wykrywa luki.' }] },
    { plik: 'zasieg', pytania: [46, 47, 48, 87, 88], svg: ['warstwy', {
      title: 'Odciąć kontener czy cały host?',
      alt: 'Na hoście działa wiele usług.',
      rows: [{ name: 'brak dostępu do hosta', desc: 'reszta usług działa dalej', tag: 'kontener', tone: 'ok' }, { name: 'miał docker.sock', desc: 'mógł przejąć wszystko obok', tag: 'cały host', tone: 'no' }, { name: 'pozostałe usługi', desc: 'sprawdź i przygotuj przeniesienie', tag: 'plan', tone: 'host' }],
      note: 'Cenę blokady poznaj przed jej włączeniem.' }] },
    { plik: 'szyfruje', pytania: [49, 50, 51, 79, 82], svg: ['warstwy', {
      title: 'Gdy pliki właśnie giną',
      alt: 'Ransomware na udziale.',
      rows: [{ name: 'odetnij udział', desc: 'pliki przestają ginąć', tag: 'najpierw', tone: 'ok' }, { name: 'zrzut 64 GB', desc: 'w tym czasie giną dane', tag: 'za późno', tone: 'no' }, { name: 'wpis w dzienniku', desc: 'czego nie zebrano i dlaczego', tag: 'potem', tone: 'net' }],
      note: 'Samo odcięcie internetu nie chroni zamontowanego katalogu.' }] },
    { plik: 'magazyn', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dowód w rękach oszusta',
      alt: 'Gdzie zapisać kopię?',
      rows: [{ name: 'zajęty host', desc: 'oszust zmieni plik i skrót', tag: 'źle', tone: 'no' }, { name: 'inny folder na nim', desc: 'te same uprawnienia', tag: 'źle', tone: 'no' }, { name: 'osobne konto', desc: 'oszust nie ma dostępu', tag: 'dobrze', tone: 'ok' }],
      note: 'Skrót trzymaj na innym systemie niż plik.' }] },
    { plik: 'root', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Nowy obraz, za duże prawa',
      alt: 'Próba zapisu pliku systemowego.',
      rows: [{ name: 'root', desc: 'zapis się udaje', tag: 'groźne', tone: 'no' }, { name: 'użytkownik 65534', desc: 'odmowa zapisu', tag: 'dobrze', tone: 'ok' }, { name: 'dysk tylko do odczytu', desc: 'odmowa nawet dla root', tag: 'dobrze', tone: 'ok' }],
      note: 'Sprawdzaj działający kontener, a nie Dockerfile.' }] },
    { plik: 'flota', pytania: [58, 59, 60, 80, 95, 96], svg: ['warstwy', {
      title: 'Jedna czysta, osiem nieznanych',
      alt: 'Ten sam obraz i te same sekrety.',
      rows: [{ name: '1 instancja', desc: 'sprawdzona', tag: 'czysta', tone: 'ok' }, { name: '8 instancji', desc: 'nikt nie patrzył', tag: 'nie wiadomo', tone: 'no' }, { name: 'wspólny cel i sekret', desc: 'jedna blokada dla wszystkich', tag: 'odetnij', tone: 'ok' }],
      note: 'Plik obecny w obrazie nie musi być zły.' }] },
    { plik: 'czas', pytania: [89, 90], svg: ['warstwy', {
      title: 'Który czas się liczy?',
      alt: 'Pomiar z labu.',
      rows: [{ name: 'sieć odłączona', desc: 'szkoda przestaje rosnąć', tag: '0,2 s', tone: 'ok' }, { name: 'dowody zapisane', desc: 'można zatrzymać proces', tag: '2,9 s', tone: 'net' }, { name: 'nowa usługa', desc: 'klienci wracają', tag: '6,1 s', tone: 'net' }],
      note: 'W firmie dojdą zgody, duże dane i poprawka luki.' }] },
    { plik: 'obejscie', pytania: [97, 98, 99, 100], svg: ['warstwy', {
      title: 'Klienci chcą kupować',
      alt: 'Bezpieczne obejście.',
      rows: [{ name: 'nowa instancja', desc: 'poprawka i nowe sekrety', tag: '5% ruchu', tone: 'ok' }, { name: 'import plików', desc: 'tędy wszedł oszust', tag: 'wyłączony', tone: 'host' }, { name: 'zajęta instancja', desc: 'nawet na pięć minut', tag: 'zakazana', tone: 'no' }],
      note: 'Ruch zwiększaj etapami i patrz na błędy.' }] },
    { plik: 'stany', pytania: [61, 91, 92], svg: ['warstwy', {
      title: 'Kiedy wolno usunąć kontener?',
      alt: 'Wszystkie warunki muszą być spełnione.',
      rows: [{ name: 'dane ulotne', desc: 'zapisane', tag: 'tak', tone: 'ok' }, { name: 'dowody', desc: 'sprawdziła je druga osoba', tag: 'tak', tone: 'ok' }, { name: 'dostępy', desc: 'odwołane, także wcześniej', tag: 'tak', tone: 'ok' }, { name: 'nowa usługa', desc: 'działa', tag: 'tak', tone: 'ok' }],
      note: 'Konto odwołuj od razu, bez czekania na kopie.' }] },
  ],
  '06': [
    { plik: 'wybor', pytania: [1, 2, 3, 61, 62, 63, 81], svg: ['warstwy', {
      title: 'Która kopia jest czysta?',
      alt: 'Pierwszy ślad: 11.12 o 2:40.',
      rows: [{ name: '9.12', desc: 'czytelna, 2 administratorów', tag: 'starsza', tone: 'host' }, { name: '10.12', desc: 'zły skrót, nie otwiera się', tag: 'odpada', tone: 'no' }, { name: '11.12, 1:00', desc: 'czytelna, 2 administratorów', tag: 'ta', tone: 'ok' }, { name: '12.12 i nowsze', desc: '3 administratorów, obcy rachunek', tag: 'odpadają', tone: 'no' }],
      note: 'Skrót zgadza się także w zajętych kopiach.' }] },
    { plik: 'skrot', pytania: [4, 5, 6, 64, 69], svg: ['warstwy', {
      title: 'Cztery pytania do kopii',
      alt: 'Co sprawdza każdy test?',
      rows: [{ name: 'skrót', desc: 'czy plik się zmienił?', tag: 'plik', tone: 'net' }, { name: 'otwarcie bazy', desc: 'czy da się go czytać?', tag: 'plik', tone: 'net' }, { name: 'konta i rachunek', desc: 'czy są obce zmiany?', tag: 'treść', tone: 'ok' }, { name: 'liczby i daty', desc: 'czy dane mają sens?', tag: 'treść', tone: 'ok' }],
      note: 'Dwa pierwsze nie wykryją obcego administratora.' }] },
    { plik: 'uzupelnij', pytania: [7, 8, 9, 65, 66, 68, 84], svg: ['warstwy', {
      title: 'Skąd wziąć brakujące zamówienia?',
      alt: 'Kopia i lista operatora.',
      rows: [{ name: 'czysta kopia', desc: 'stan z 11.12', tag: '204', tone: 'ok' }, { name: 'operator płatności', desc: 'ma własny zapis', tag: '+ 226', tone: 'net' }, { name: 'razem', desc: 'suma kwot 194 579', tag: '430', tone: 'ok' }],
      note: 'Porównaj numery operacji, a nie same liczby.' }] },
    { plik: 'dwarazy', pytania: [10, 11, 12, 77, 83, 91, 92], svg: ['warstwy', {
      title: 'Import uruchomiony drugi raz',
      alt: 'Zamówienie o numerze 77.',
      rows: [{ name: 'bez UNIQUE', desc: 'drugi taki sam wiersz', tag: 'podwójne', tone: 'no' }, { name: 'UNIQUE i DO NOTHING', desc: 'wiersz już jest, pomiń', tag: 'bez zmian', tone: 'ok' }, { name: '77, ale inna kwota', desc: 'któreś źródło się myli', tag: 'wyjaśnij', tone: 'host' }],
      note: 'Drugi przebieg ma dodać zero wierszy.' }] },
    { plik: 'przesuniety', pytania: [13, 14, 15, 82], svg: ['przeplyw', {
      title: 'Atak zaczął się wcześniej',
      alt: 'Nowy dowód z 10.12.',
      steps: [{ code: '9.12', lines: ['czytelna', 'teraz ta'], tone: 'ok' }, { code: '10.12', lines: ['uszkodzona', 'odpada'], tone: 'no' }, { code: '10.12', lines: ['nowy', 'ślad ataku'], tone: 'no' }, { code: '11.12', lines: ['już po', 'ataku'], tone: 'no' }],
      note: 'Po nowym dowodzie wybierz kopię od nowa.' }] },
    { plik: 'schemat', pytania: [16, 17, 18, 75], svg: ['przeplyw', {
      title: 'Stara baza, nowy program',
      alt: 'Trzy wersje różnicy.',
      steps: [{ code: 'kopia', lines: ['stary', 'schemat'], tone: 'host' }, { code: 'Flyway', lines: ['trzy', 'migracje'], tone: 'net' }, { code: 'izolacja', lines: ['test na', 'kopii'], tone: 'ok' }, { code: 'program', lines: ['pasuje do', 'bazy'], tone: 'ok' }],
      note: 'Pierwszą próbę zrób na kopii, a nie w produkcji.' }] },
    { plik: 'fale', pytania: [19, 20, 21, 71, 72, 85], svg: ['warstwy', {
      title: 'Kto startuje przed kim?',
      alt: 'Pięć fal z labu.',
      rows: [{ name: 'fala 1', desc: 'tożsamość', tag: 'najpierw', tone: 'ok' }, { name: 'fala 2', desc: 'sekrety', tag: 'po niej', tone: 'ok' }, { name: 'fala 3', desc: 'baza i kolejka', tag: 'potem', tone: 'net' }, { name: 'fala 4', desc: 'zamówienia i raporty', tag: 'potem', tone: 'net' }, { name: 'fala 5', desc: 'płatności i strona', tag: 'na końcu', tone: 'host' }],
      note: 'Następna rusza po teście poprzedniej.' }] },
    { plik: 'sekrety', pytania: [22, 23, 24, 93], svg: ['warstwy', {
      title: 'Sekret z migawki zna już oszust',
      alt: 'Dwie próby po odtworzeniu.',
      rows: [{ name: 'nowy klucz', desc: 'ma działać', tag: '200', tone: 'ok' }, { name: 'stary klucz', desc: 'ma dostać odmowę', tag: 'odmowa', tone: 'ok' }, { name: 'stary klucz działa', desc: 'oszust też może go użyć', tag: 'stop', tone: 'no' }],
      note: 'Wymień wszystko, co istniało podczas włamania.' }] },
    { plik: 'etapy', pytania: [25, 26, 27, 73, 87, 88], svg: ['warstwy', {
      title: 'Dwa osobne światła',
      alt: 'Etap 50% ruchu.',
      rows: [{ name: 'błędy 1,4%', desc: 'w granicach normy', tag: 'zielone', tone: 'ok' }, { name: 'alarm bezpieczeństwa', desc: 'jeden wystarczy', tag: 'czerwone', tone: 'no' }, { name: 'decyzja', desc: 'powrót do 25%, potem znów 50%', tag: 'stop', tone: 'host' }],
      note: 'Oba światła muszą być zielone.' }] },
    { plik: 'wszyscy', pytania: [28, 29, 30, 74], svg: ['warstwy', {
      title: 'Ilu klientów zobaczy błąd?',
      alt: 'Ten sam błąd, inny początek.',
      rows: [{ name: '100% od razu', desc: 'widzą go wszyscy', tag: 'cała firma', tone: 'no' }, { name: 'najpierw 5%', desc: 'widzi go co dwudziesty', tag: 'mała grupa', tone: 'ok' }],
      note: 'Potem 25%, 50% i 100%.' }] },
    { plik: 'obraz', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Właściwy obraz z luką',
      alt: 'Co potwierdza każde sprawdzenie?',
      rows: [{ name: 'skrót', desc: 'to ten sam obraz', tag: 'zgodny', tone: 'ok' }, { name: 'SBOM', desc: 'jakie ma biblioteki', tag: 'stara wersja', tone: 'host' }, { name: 'test luki', desc: 'czy da się wejść', tag: 'da się', tone: 'no' }],
      note: 'Zgodny skrót potwierdza też starą lukę.' }] },
    { plik: 'odbudowa', pytania: [34, 35, 36, 70, 89, 90], svg: ['warstwy', {
      title: 'Czyścić czy budować od nowa?',
      alt: 'Host z zajętym kontem administratora.',
      rows: [{ name: 'usunięcie pliku', desc: 'reszta zmian nieznana', tag: 'ryzyko', tone: 'no' }, { name: 'stara migawka', desc: 'wraca luka i stare hasła', tag: 'ryzyko', tone: 'host' }, { name: 'nowy serwer', desc: 'zaufana konfiguracja, czyste dane', tag: 'pewniejsze', tone: 'ok' }],
      note: 'Migawkę uruchamiaj najpierw w izolacji.' }] },
    { plik: 'cache', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dobra baza, zły rachunek',
      alt: 'Dwa miejsca z tą samą wartością.',
      rows: [{ name: 'baza', desc: 'PL-STARY-1111', tag: 'poprawna', tone: 'ok' }, { name: 'cache', desc: 'PL-OBCY-9999, stara kopia', tag: 'zła', tone: 'no' }, { name: 'klient', desc: 'dostaje wartość z cache', tag: 'płaci obcemu', tone: 'no' }],
      note: 'Wyczyść cache przed pierwszym ruchem.' }] },
    { plik: 'recovery', pytania: [40, 41, 42, 80, 100], svg: ['przeplyw', {
      title: 'Konto „na chwilę”',
      alt: 'Miesiąc później.',
      steps: [{ code: 'odtworzenie', lines: ['konto', 'recovery'], tone: 'host' }, { code: 'termin', lines: ['nikt', 'nie wpisał'], tone: 'no' }, { code: 'miesiąc', lines: ['hasło nadal', 'działa'], tone: 'no' }, { code: 'wygaśnięcie', lines: ['samo znika', 'i alarmuje'], tone: 'ok' }],
      note: 'Tymczasowe konto dostaje osobę i datę.' }] },
    { plik: 'czesciowo', pytania: [43, 44, 45, 76, 86], svg: ['warstwy', {
      title: 'Otworzyć bez raportów?',
      alt: 'Czego brakuje?',
      rows: [{ name: 'raporty', desc: 'zarząd poczeka do piątku', tag: 'otwórz', tone: 'ok' }, { name: 'płatności', desc: 'zamów teraz, zapłać później', tag: 'za zgodą', tone: 'host' }, { name: 'oszust ma dostęp', desc: 'może wszystko zniszczyć', tag: 'nie otwieraj', tone: 'no' }],
      note: 'Napisz klientom, co jeszcze nie działa.' }] },
    { plik: 'zdrowie', pytania: [46, 47, 48, 78, 94], svg: ['warstwy', {
      title: '200 to za mało',
      alt: 'Co sprawdza test?',
      rows: [{ name: 'health check', desc: 'program odpowiada', tag: '200', tone: 'host' }, { name: 'droga klienta', desc: 'logowanie, koszyk, płatność', tag: 'działa?', tone: 'ok' }, { name: 'webhook', desc: 'podpis i zmiana stanu zamówienia', tag: 'działa?', tone: 'ok' }],
      note: 'Powtarzaj całą drogę na każdym etapie.' }] },
    { plik: 'gotowka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Różnica, która jest prawidłowa',
      alt: 'Baza 430, operator 428.',
      rows: [{ name: 'karta', desc: 'jest w bazie i u operatora', tag: '428', tone: 'ok' }, { name: 'gotówka', desc: 'operator o niej nie wie', tag: '2', tone: 'host' }, { name: 'bez wyjaśnienia', desc: 'może to być kradzież', tag: '0', tone: 'no' }],
      note: 'Każda różnica ma mieć powód.' }] },
    { plik: 'obserwacja', pytania: [52, 53, 54, 79, 99], svg: ['warstwy', {
      title: 'Cisza po trzech godzinach',
      alt: 'Kiedy skończyć obserwację?',
      rows: [{ name: 'minęło 72 godziny', desc: 'a nie trzy', tag: 'warunek 1', tone: 'ok' }, { name: 'brak nowych śladów', desc: 'konta, procesy, ruch', tag: 'warunek 2', tone: 'ok' }, { name: 'czujnik działa', desc: 'alarm testowy doszedł', tag: 'warunek 3', tone: 'ok' }],
      note: 'Zepsuty czujnik też jest cichy.' }] },
    { plik: 'klient', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Co widzi klient po powrocie?',
      alt: 'Zamówienie cofnięte do starego stanu.',
      rows: [{ name: 'bez wiadomości', desc: 'zapłaci drugi raz albo zadzwoni', tag: 'chaos', tone: 'no' }, { name: 'z wiadomością', desc: 'wie, co się stało i gdzie pomoc', tag: 'spokój', tone: 'ok' }],
      note: 'Najpierw wypisz, co klient zobaczy inaczej.' }] },
    { plik: 'druga', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Autor nie widzi swojej dziury',
      alt: 'Kto sprawdza powrót?',
      rows: [{ name: 'autor poprawki', desc: 'testuje to, o czym pomyślał', tag: 'za mało', tone: 'host' }, { name: 'druga osoba', desc: 'idzie po całej liście', tag: 'znajduje konto', tone: 'ok' }, { name: 'bezpieczeństwo', desc: 'podpisuje wynik testów', tag: 'zgoda', tone: 'ok' }],
      note: 'Podpis bez obejrzenia wyników nic nie daje.' }] },
    { plik: 'godziny', pytania: [67, 95, 96], svg: ['przeplyw', {
      title: 'Trzy różne czasy',
      alt: 'Kopia, atak, odcięcie.',
      steps: [{ code: '11.12 1:00', lines: ['czysta', 'kopia'], tone: 'ok' }, { code: '+1 h 40 min', lines: ['pierwszy', 'ślad'], tone: 'no' }, { code: '+78 h 20 min', lines: ['odcięcie', 'usługi'], tone: 'host' }, { code: 'razem 80 h', lines: ['danych do', 'uzupełnienia'], tone: 'net' }],
      note: 'Czas ataku i utrata danych to nie to samo.' }] },
  ],
  '07': [
    { plik: 'replika', pytania: [1, 2, 3, 64, 66], svg: ['warstwy', {
      title: 'Replika powtarza także błędy',
      alt: 'DROP TABLE na bazie głównej.',
      rows: [{ name: 'baza główna', desc: 'tabela usunięta', tag: 'brak', tone: 'no' }, { name: 'replika', desc: 'powtórzyła to samo', tag: 'brak', tone: 'no' }, { name: 'kopia i WAL', desc: 'stan sprzed usunięcia', tag: 'jest', tone: 'ok' }],
      note: 'Replika chroni przed awarią serwera, a nie przed usunięciem.' }] },
    { plik: 'sejf', pytania: [4, 5, 6, 69, 70], svg: ['warstwy', {
      title: 'Oszust sięga tylko tam, gdzie serwer',
      alt: 'Co zostało po ataku?',
      rows: [{ name: 'tabela', desc: 'serwer miał do niej dostęp', tag: 'usunięta', tone: 'no' }, { name: 'lokalne archiwum', desc: 'serwer miał do niego dostęp', tag: '0 plików', tone: 'no' }, { name: 'sejf', desc: 'serwer go nie widział', tag: '6 elementów', tone: 'ok' }],
      note: 'Administrator hosta mógłby usunąć także ten sejf.' }] },
    { plik: 'film', pytania: [7, 8, 9, 63, 65, 82], svg: ['przeplyw', {
      title: 'Zatrzymaj film w dobrej chwili',
      alt: 'Odtwarzanie dziennika WAL.',
      steps: [{ code: 'kopia', lines: ['20 000', 'zamówień'], tone: 'ok' }, { code: 'WAL', lines: ['kolejne', '3 000'], tone: 'ok' }, { code: 'STOP', lines: ['23 000,', 'tuż przed DROP'], tone: 'ok' }, { code: 'do końca', lines: ['DROP TABLE,', 'tabeli brak'], tone: 'no' }],
      note: 'Najnowszy stan nie zawsze jest najlepszy.' }] },
    { plik: 'suma', pytania: [10, 11, 12, 61, 62, 81], svg: ['warstwy', {
      title: 'Skąd 23 000 wierszy?',
      alt: 'Kopia i dziennik razem.',
      rows: [{ name: 'pełna kopia', desc: 'stan z jej chwili', tag: '20 000', tone: 'net' }, { name: 'WAL', desc: 'zmiany po kopii', tag: '+ 3 000', tone: 'ok' }, { name: 'razem', desc: 'suma kwot 9 620 200', tag: '23 000', tone: 'ok' }],
      note: 'Brak jednego pliku WAL zatrzyma odtwarzanie.' }] },
    { plik: 'prawa', pytania: [13, 14, 15, 74], svg: ['warstwy', {
      title: 'Plik jest, a odczytać się nie da',
      alt: 'Pierwsza próba z labu.',
      rows: [{ name: 'zwykłe kopiowanie', desc: 'zmienia właściciela pliku', tag: 'odmowa', tone: 'no' }, { name: 'cp -a', desc: 'zachowuje właściciela i prawa', tag: 'działa', tone: 'ok' }, { name: 'chmod 777', desc: 'czyta każdy, także oszust', tag: 'zły pomysł', tone: 'no' }],
      note: 'Takie błędy wykrywa próba, a nie zielona ikona.' }] },
    { plik: 'dysk', pytania: [16, 17, 18, 90], svg: ['przeplyw', {
      title: 'Niewysłany WAL zapełnia dysk',
      alt: 'Od błędu kopii do awarii sklepu.',
      steps: [{ code: 'polecenie', lines: ['archiwizacji', 'zawodzi'], tone: 'no' }, { code: 'pg_wal', lines: ['pliki', 'zostają'], tone: 'host' }, { code: 'dysk', lines: ['zapełnia', 'się'], tone: 'host' }, { code: 'baza', lines: ['przestaje', 'działać'], tone: 'no' }],
      note: 'Alarm ustaw, gdy jest jeszcze miejsce.' }] },
    { plik: 'prawabazy', pytania: [19, 20, 21, 80, 87], svg: ['warstwy', {
      title: 'Co wolno roli bazy?',
      alt: 'Magazyn kopii.',
      rows: [{ name: 'PutObject', desc: 'dodaje nową kopię', tag: 'tak', tone: 'ok' }, { name: 'DeleteObject', desc: 'usuwa plik', tag: 'nie', tone: 'no' }, { name: 'DeleteObjectVersion', desc: 'usuwa zachowaną wersję', tag: 'nie', tone: 'no' }, { name: 'skrócenie blokady', desc: 'omija ochronę', tag: 'nie', tone: 'no' }],
      note: 'Przejęty serwer nie skasuje wtedy historii.' }] },
    { plik: 'klucz', pytania: [22, 23, 24, 88], svg: ['warstwy', {
      title: 'Sejf cały, klucz zgubiony',
      alt: 'Kopia zaszyfrowana kluczem KMS.',
      rows: [{ name: 'blokada obiektu', desc: 'nikt nie usunie pliku', tag: 'działa', tone: 'ok' }, { name: 'klucz KMS', desc: 'usunięty', tag: 'brak', tone: 'no' }, { name: 'kopia', desc: 'istnieje, ale nieczytelna', tag: 'bezużyteczna', tone: 'no' }],
      note: 'Test musi odczytać dane, a nie policzyć pliki.' }] },
    { plik: 'rozmiar', pytania: [25, 26, 27, 78], svg: ['warstwy', {
      title: '4,5 sekundy to nie obietnica',
      alt: 'Mały lab i duża firma.',
      rows: [{ name: 'lab', desc: '23 000 wierszy, sam start bazy', tag: '4,5 s', tone: 'ok' }, { name: 'firma', desc: '5 TB do pobrania i wczytania', tag: 'zmierz', tone: 'host' }, { name: 'razem z tym', desc: 'decyzja, sekrety, testy', tag: 'dolicz', tone: 'host' }],
      note: 'Podaj przedział i warunki próby.' }] },
    { plik: 'rpo', pytania: [28, 29, 30, 67, 83, 84], svg: ['warstwy', {
      title: 'Ile minut danych przepadnie?',
      alt: 'Cel firmy: RPO 5 minut.',
      rows: [{ name: 'WAL sprzed 2 minut', desc: '14:15, atak o 14:17', tag: 'spełnia', tone: 'ok' }, { name: 'WAL sprzed godziny', desc: 'alarm powinien już być', tag: 'nie spełnia', tone: 'no' }, { name: 'sama kopia z 1:00', desc: '13 h 17 min straty', tag: 'nie spełnia', tone: 'no' }],
      note: 'Licz tylko WAL, który dotarł do magazynu.' }] },
    { plik: 'rto', pytania: [31, 32, 33, 68, 85, 86], svg: ['warstwy', {
      title: 'Baza to nie cały powrót',
      alt: 'Cel: 180 minut.',
      rows: [{ name: 'wykrycie i decyzja', desc: '12 + 8', tag: '20 min', tone: 'net' }, { name: 'kopia i baza', desc: '30 + 90', tag: '120 min', tone: 'host' }, { name: 'sekrety i testy', desc: '15 + 25', tag: '40 min', tone: 'net' }, { name: 'razem', desc: 'bez żadnego zapasu', tag: '180 min', tone: 'no' }],
      note: 'Zegar zatrzymaj, gdy klient kupi.' }] },
    { plik: 'dwiewarstwy', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Świeża i bezpieczna to dwie cechy',
      alt: 'Dwie kopie o różnych zaletach.',
      rows: [{ name: 'online', desc: 'sprzed kilku minut, w sieci', tag: 'świeża', tone: 'net' }, { name: 'offline', desc: 'sprzed 35 dni, odłączona', tag: 'bezpieczna', tone: 'ok' }, { name: 'obie razem', desc: 'awaria i atak', tag: 'komplet', tone: 'ok' }],
      note: 'Częściej odświeżaj też kopię offline.' }] },
    { plik: 'pusty', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Pusty plik i zielona ikona',
      alt: 'O co pyta skrypt?',
      rows: [{ name: 'czy plik istnieje?', desc: 'ma 0 bajtów', tag: 'tak', tone: 'no' }, { name: 'jaki ma rozmiar?', desc: '0 bajtów', tag: 'błąd', tone: 'ok' }, { name: 'co jest w środku?', desc: 'pg_restore --list', tag: 'błąd', tone: 'ok' }],
      note: 'Pusta kopia ma wywołać alarm.' }] },
    { plik: 'blokada', pytania: [40, 41, 42, 93, 94], svg: ['warstwy', {
      title: 'Blokada na 10 lat',
      alt: 'Dwa tryby Object Lock.',
      rows: [{ name: 'governance', desc: 'osoba z prawem skróci blokadę', tag: 'elastyczny', tone: 'host' }, { name: 'compliance', desc: 'nie skróci jej nikt', tag: 'twardy', tone: 'no' }, { name: 'dane osobowe', desc: 'przepis: usuń po roku', tag: 'konflikt', tone: 'no' }],
      note: 'Okres zatwierdź przed zapisem.' }] },
    { plik: 'region', pytania: [43, 44, 45, 97], svg: ['warstwy', {
      title: 'Daleko, ale pod tym samym kluczem',
      alt: 'Druga kopia.',
      rows: [{ name: 'ta sama szafa', desc: 'pożar i administrator', tag: 'oba groźne', tone: 'no' }, { name: 'drugi region', desc: 'pożar już nie, konto tak', tag: 'jedno zostaje', tone: 'host' }, { name: 'osobne konto daleko', desc: 'ani pożar, ani konto', tag: 'chroni', tone: 'ok' }],
      note: 'Potem i tak sprawdź odtworzenie.' }] },
    { plik: 'urlop', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Hasło na urlopie',
      alt: 'Kto otworzy kopię?',
      rows: [{ name: 'jedna osoba', desc: 'jest na urlopie', tag: 'nikt', tone: 'no' }, { name: 'wspólny plik z hasłem', desc: 'przeczyta go też oszust', tag: 'każdy', tone: 'no' }, { name: 'procedura i druga osoba', desc: 'dostęp zapisany w logu', tag: 'dyżurny', tone: 'ok' }],
      note: 'Próbę zrób bez osoby, która zna hasło.' }] },
    { plik: 'zegar', pytania: [49, 50, 51, 96], svg: ['warstwy', {
      title: 'Zegar spóźniony o 12 minut',
      alt: 'Jak wskazać punkt odtworzenia?',
      rows: [{ name: 'sama godzina', desc: 'zależy od zegara serwera', tag: 'niepewna', tone: 'no' }, { name: 'numer transakcji', desc: 'jedno miejsce w dzienniku', tag: 'pewny', tone: 'ok' }, { name: 'dane po odtworzeniu', desc: 'dobre zamówienie jest, błędu brak', tag: 'dowód', tone: 'ok' }],
      note: 'Godziny zapisuj w UTC.' }] },
    { plik: 'entropia', pytania: [52, 53, 54, 95], svg: ['warstwy', {
      title: 'Skan czysty, pliki zaszyfrowane',
      alt: 'Czego szuka każdy test?',
      rows: [{ name: 'skaner wirusów', desc: 'programu, a ten już zniknął', tag: 'czysto', tone: 'host' }, { name: 'porównanie z kopią', desc: 'wszystkie pliki się zmieniły', tag: 'atak', tone: 'no' }, { name: 'wersja sprzed zmian', desc: 'pliki się otwierają', tag: 'odtwórz', tone: 'ok' }],
      note: 'Zajętą kopię zachowaj jako dowód.' }] },
    { plik: 'rozszerzenie', pytania: [55, 56, 57, 100], svg: ['warstwy', {
      title: 'Baza wstała, zapytanie nie',
      alt: 'Brak rozszerzenia na serwerze.',
      rows: [{ name: 'SELECT 1', desc: 'działa na każdej bazie', tag: 'przechodzi', tone: 'host' }, { name: 'zapytanie klienta', desc: 'potrzebuje rozszerzenia', tag: 'błąd', tone: 'no' }, { name: 'te same wersje', desc: 'jak w produkcji', tag: 'działa', tone: 'ok' }],
      note: 'Ręczny krok zapisz jako zadanie do naprawy.' }] },
    { plik: 'czterdziesci', pytania: [58, 59, 60, 76, 77, 98, 99], svg: ['warstwy', {
      title: '40 kopii, zero prób',
      alt: 'Co wpisać do raportu?',
      rows: [{ name: 'status: ukończono', desc: 'plik zapisano', tag: 'nic nie mówi', tone: 'no' }, { name: 'dane', desc: '23 000 wierszy, suma zgodna', tag: 'zgodne', tone: 'ok' }, { name: 'czas', desc: '5 + 8 + 17 + 8', tag: '38 min', tone: 'ok' }, { name: 'data próby', desc: 'losowy punkt z tygodnia', tag: 'co tydzień', tone: 'net' }],
      note: 'Ostatnia cyfra w 3-2-1-1-0 to zero błędów.' }] },
    { plik: 'archiwizer', pytania: [71, 72, 73, 79, 89], svg: ['warstwy', {
      title: 'Co znaczy archive_command?',
      alt: 'test ! -f /archiwum/%f i cp %p /archiwum/%f',
      rows: [{ name: '%p', desc: 'ścieżka pliku do skopiowania', tag: 'skąd', tone: 'net' }, { name: '%f', desc: 'sama nazwa pliku', tag: 'jak nazwać', tone: 'net' }, { name: 'test ! -f', desc: 'kopiuj, gdy pliku jeszcze nie ma', tag: 'nie nadpisuj', tone: 'ok' }],
      note: 'Patrz, czy failed_count rośnie, a nie czy jest większy od zera.' }] },
    { plik: 'duplikat', pytania: [91, 92], svg: ['warstwy', {
      title: 'Suma dobra, dane złe',
      alt: 'Jedno zamówienie zniknęło, inne jest dwa razy.',
      rows: [{ name: 'suma kwot', desc: 'kwoty były takie same', tag: 'zgodna', tone: 'host' }, { name: 'liczba wierszy', desc: 'minus jeden, plus jeden', tag: 'zgodna', tone: 'host' }, { name: 'różne numery', desc: 'jednego brakuje', tag: '22 999', tone: 'no' }],
      note: 'Trzy sprawdzenia wykryją to, czego nie widzi jedno.' }] },
  ],
  '08': [
    { plik: 'dwoch', pytania: [1, 2, 3, 61, 62, 66, 72], svg: ['warstwy', {
      title: 'Podobna liczba, dwie różne sprawy',
      alt: 'Masowe klonowanie d07 i d15.',
      rows: [{ name: 'd07: 38 projektów', desc: '36 nowych, brak zgłoszenia', tag: 'zbadaj', tone: 'no' }, { name: 'd15: 24 projekty', desc: 'przegląd SEC-118', tag: 'uczciwe', tone: 'ok' }],
      note: 'Pytaj o zgłoszenie, rolę i dalszą wysyłkę.' }] },
    { plik: 'wyjatek', pytania: [4, 5, 6, 91], svg: ['warstwy', {
      title: 'Jak wąski ma być wyjątek?',
      alt: 'Alarm: 20 repozytoriów dziennie.',
      rows: [{ name: 'próg 50 dla wszystkich', desc: 'd07 z 38 też nie wywoła alarmu', tag: 'za szeroko', tone: 'no' }, { name: 'd15 zawsze wolny', desc: 'także po końcu przeglądu', tag: 'za szeroko', tone: 'no' }, { name: 'd15, SEC-118, do piątku', desc: 'jeden cel i termin', tag: 'dobrze', tone: 'ok' }],
      note: 'Zgoda ma zakres i datę końca.' }] },
    { plik: 'status', pytania: [7, 8, 9, 71, 80, 84], svg: ['warstwy', {
      title: 'Odejście to nie zdarzenie',
      alt: 'Trzy osoby odchodzą z firmy.',
      rows: [{ name: 'd12', desc: 'nic nietypowego', tag: 'bez sprawy', tone: 'ok' }, { name: 'd19', desc: 'nic nietypowego', tag: 'bez sprawy', tone: 'ok' }, { name: 'd07', desc: 'konkretne pobrania i wysyłka', tag: 'sprawa', tone: 'no' }],
      note: 'Oceniaj czyny, a nie status w kadrach.' }] },
    { plik: 'pudelko', pytania: [10, 11, 12, 58, 59, 60, 63, 64, 82], svg: ['warstwy', {
      title: 'Znasz wagę, a nie zawartość',
      alt: 'Wysyłka 3,1 GB.',
      rows: [{ name: 'cel i rozmiar', desc: 'log proxy', tag: 'wiadomo', tone: 'ok' }, { name: 'zawartość', desc: 'skrót lub lista plików', tag: 'nie wiadomo', tone: 'host' }, { name: 'zamiar', desc: 'w logach go nie ma', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Pobrano 4,3 GB, wysłano 3,1. Różnicę też wyjaśnij.' }] },
    { plik: 'szescgodzin', pytania: [13, 14, 65, 78, 79], svg: ['przeplyw', {
      title: 'Konto zamknięte, dostęp otwarty',
      alt: 'Hasło aplikacji git-desktop.',
      steps: [{ code: '16.12 19:57', lines: ['nowe hasło', 'aplikacji'], tone: 'host' }, { code: '17.12 15:00', lines: ['konto SSO', 'wyłączone'], tone: 'ok' }, { code: '17.12 21:00', lines: ['hasło nadal', 'działa'], tone: 'no' }, { code: 'r10', lines: ['pobrany', '22 MB'], tone: 'no' }],
      note: 'SSO zamyka tylko jedne drzwi.' }] },
    { plik: 'drzwi', pytania: [15, 37, 38, 39, 69, 70], svg: ['warstwy', {
      title: 'Ile drzwi trzeba zamknąć?',
      alt: 'Każdy sposób dostępu ma własny sekret.',
      rows: [{ name: 'SSO', desc: 'konto wyłączone', tag: '401', tone: 'ok' }, { name: 'PAT', desc: 'odwołaj osobno', tag: '401', tone: 'ok' }, { name: 'klucz SSH', desc: 'usuń osobno', tag: 'odmowa', tone: 'ok' }, { name: 'hasło aplikacji', desc: 'zapomniane', tag: '200', tone: 'no' }],
      note: 'Po odejściu wypróbuj każde z nich.' }] },
    { plik: 'ktoto', pytania: [16, 17, 18, 93, 94], svg: ['warstwy', {
      title: 'Czyje konto, a czyje ręce?',
      alt: 'Pobranie z nieznanego urządzenia.',
      rows: [{ name: 'sekret', desc: 'należał do d07', tag: 'z logu', tone: 'ok' }, { name: 'urządzenie', desc: 'nikt go nie zna', tag: 'z logu', tone: 'ok' }, { name: 'osoba', desc: 'd07 albo ktoś, kto ma sekret', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Odwołaj sekret od razu, a osoby jeszcze nie wskazuj.' }] },
    { plik: 'kanal', pytania: [19, 20, 21, 74], svg: ['warstwy', {
      title: 'Kto musi o tym wiedzieć?',
      alt: 'Podejrzenie wobec pracownika.',
      rows: [{ name: 'wszyscy, 140 osób', desc: 'niepotwierdzone oskarżenie', tag: 'szkoda', tone: 'no' }, { name: 'zespół sprawy', desc: 'IR, prawnik, kadry', tag: 'potrzebne', tone: 'ok' }, { name: 'właściciel projektu', desc: 'tylko pytanie o zgodę', tag: 'część', tone: 'net' }],
      note: 'Przeczytanej wiadomości nie da się cofnąć.' }] },
    { plik: 'zakres', pytania: [22, 23, 24, 89], svg: ['warstwy', {
      title: 'Najmniejsze potrzebne sprawdzenie',
      alt: 'Pytanie: czy wysłano kod?',
      rows: [{ name: 'log wysyłki', desc: 'służbowe dane', tag: 'najpierw', tone: 'ok' }, { name: 'skrót jednej paczki', desc: 'bez otwierania innych plików', tag: 'potem', tone: 'ok' }, { name: 'cały prywatny dysk', desc: 'zdjęcia, listy, rodzina', tag: 'nie wolno', tone: 'no' }],
      note: 'Zakres zatwierdza prawnik przed startem.' }] },
    { plik: 'pomylka', pytania: [25, 26, 27, 67], svg: ['warstwy', {
      title: 'Trzech różnych insiderów',
      alt: 'Skąd bierze się szkoda?',
      rows: [{ name: 'złośliwy', desc: 'kradnie świadomie', tag: 'zamiar', tone: 'no' }, { name: 'nieostrożny', desc: 'wysyła do złej osoby', tag: 'pomyłka', tone: 'host' }, { name: 'przejęty', desc: 'kontem steruje ktoś obcy', tag: 'kradzież konta', tone: 'net' }],
      note: 'Dane wyciekają w każdym z trzech wypadków.' }] },
    { plik: 'urlop', pytania: [28, 29, 30, 86], svg: ['warstwy', {
      title: 'Konto pracuje, właściciel na plaży',
      alt: 'Kto kopiuje projekty?',
      rows: [{ name: 'właściciel', desc: 'laptop został w biurze', tag: 'raczej nie', tone: 'ok' }, { name: 'obca sesja', desc: 'nieznany adres i urządzenie', tag: 'podejrzana', tone: 'no' }, { name: 'co robić?', desc: 'odetnij konto, zadzwoń do osoby', tag: 'teraz', tone: 'net' }],
      note: 'Odcięcie konta nie jest oskarżeniem.' }] },
    { plik: 'dlp', pytania: [31, 32, 33, 68], svg: ['warstwy', {
      title: '900 blokad i żadnego wycieku',
      alt: 'Na co patrzy reguła DLP?',
      rows: [{ name: 'samo słowo', desc: 'jest też w publicznych plikach', tag: 'za szeroko', tone: 'no' }, { name: 'dane klientów', desc: 'do klienta przez umówiony kanał', tag: 'przepuść', tone: 'ok' }, { name: 'dane klientów', desc: 'na prywatny dysk', tag: 'zatrzymaj', tone: 'host' }],
      note: 'Dane, droga i okoliczności razem.' }] },
    { plik: 'laptop', pytania: [34, 35, 36, 76, 88, 100], svg: ['przeplyw', {
      title: 'Laptop, zanim go wyczyścisz',
      alt: 'Bezpieczna kolejność.',
      steps: [{ code: 'odbiór', lines: ['kto i', 'kiedy'], tone: 'net' }, { code: 'zgoda', lines: ['prawnik', 'określa zakres'], tone: 'net' }, { code: 'kopia', lines: ['i jej', 'skrót'], tone: 'ok' }, { code: 'czyszczenie', lines: ['dopiero', 'na końcu'], tone: 'host' }],
      note: 'Odwrotnej kolejności nie da się naprawić.' }] },
    { plik: 'wspolne', pytania: [40, 41, 42, 87], svg: ['warstwy', {
      title: 'Hasło zostaje w głowie',
      alt: 'Odejście d07.',
      rows: [{ name: 'konto d07', desc: 'zamknięte', tag: 'odmowa', tone: 'ok' }, { name: 'hasło admina testów', desc: 'to samo co wczoraj', tag: 'działa', tone: 'no' }, { name: 'nowe hasło', desc: 'stare już nie pasuje', tag: 'odmowa', tone: 'ok' }],
      note: 'Spisz wspólne hasła, które osoba znała.' }] },
    { plik: 'historia', pytania: [43, 44, 45, 73, 95, 96], svg: ['warstwy', {
      title: 'Usunięte z pliku, nie z historii',
      alt: 'Eksport 800 adresów klientów.',
      rows: [{ name: 'obecny commit', desc: 'pliku już nie ma', tag: '0 adresów', tone: 'ok' }, { name: 'stary commit', desc: 'plik nadal jest', tag: '800 adresów', tone: 'no' }, { name: 'każdy klon', desc: 'zawiera całą historię', tag: '800 adresów', tone: 'no' }],
      note: 'W raporcie podaj liczbę, a nie listę.' }] },
    { plik: 'konkurencja', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Otworzył publiczny projekt',
      alt: 'Czy to dowód?',
      rows: [{ name: 'wejście na stronę', desc: 'może wejść każdy', tag: 'nie', tone: 'ok' }, { name: 'podobny pomysł', desc: 'mógł powstać osobno', tag: 'słaby', tone: 'host' }, { name: 'ten sam unikalny kod', desc: 'porównanie legalnych danych', tag: 'mocny', tone: 'no' }],
      note: 'Nie wchodź po dowód na cudze konto.' }] },
    { plik: 'ci', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Automat pod nazwiskiem człowieka',
      alt: 'Kto zrobił masowe pobranie?',
      rows: [{ name: 'nazwa w logu', desc: 'programista', tag: 'myli', tone: 'host' }, { name: 'adres', desc: 'serwer CI', tag: 'prawda', tone: 'ok' }, { name: 'osobne konto CI', desc: 'widać od razu, kto działa', tag: 'napraw', tone: 'net' }],
      note: 'Automat nie powinien używać konta osoby.' }] },
    { plik: 'noc', pytania: [52, 53, 54, 92], svg: ['warstwy', {
      title: 'Druga w nocy to za mało',
      alt: 'Kiedy budzić zespół?',
      rows: [{ name: 'nocne pobranie', desc: 'dyżur albo inna strefa', tag: 'nie budź', tone: 'ok' }, { name: '38 projektów', desc: 'może mieć zgłoszenie', tag: 'sprawdź', tone: 'host' }, { name: '38 nowych bez zgody', desc: 'nocą, z wysyłką poza firmę', tag: 'budź', tone: 'no' }],
      note: 'Jedna cecha to pytanie, kilka to sprawa.' }] },
    { plik: 'wypowiedzenie', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Wypowiedzenie i dostępy',
      alt: 'Co odebrać i kiedy?',
      rows: [{ name: 'prawo eksportu', desc: 'już niepotrzebne', tag: 'od razu', tone: 'host' }, { name: 'zwykłe projekty', desc: 'przekazanie zadań', tag: 'do końca umowy', tone: 'ok' }, { name: 'wszystko', desc: '30 minut po końcu pracy', tag: 'na koniec', tone: 'no' }],
      note: 'Potwierdzone zagrożenie ma osobną, pilną drogę.' }] },
    { plik: 'os', pytania: [81], svg: ['przeplyw', {
      title: 'Jeden wieczór d07',
      alt: 'Fakty z logów, 16 grudnia.',
      steps: [{ code: '19:10', lines: ['początek', 'klonowania'], tone: 'net' }, { code: '19:47', lines: ['koniec,', '37 minut'], tone: 'net' }, { code: '19:57', lines: ['hasło', 'aplikacji'], tone: 'host' }, { code: '20:08', lines: ['wysyłka', '3,1 GB'], tone: 'no' }],
      note: 'Kolejność to fakt, a powód to pytanie.' }] },
    { plik: 'hipotezy', pytania: [75, 85, 90, 99], svg: ['warstwy', {
      title: 'Trzy wyjaśnienia, trzy dowody',
      alt: 'Skąd wysyłka?',
      rows: [{ name: 'd07 wysłał kod', desc: 'zawartość paczki', tag: 'sprawdź', tone: 'no' }, { name: 'laptop był przejęty', desc: 'obce sesje i programy', tag: 'sprawdź', tone: 'host' }, { name: 'była zgoda', desc: 'zgłoszenie, właściciel projektu', tag: 'sprawdź', tone: 'ok' }],
      note: 'Czego nie ustalisz, to napisz wprost.' }] },
    { plik: 'mocny', pytania: [83], svg: ['warstwy', {
      title: 'Jak mocny jest sygnał?',
      alt: 'Ile jest uczciwych wyjaśnień?',
      rows: [{ name: 'użycie USB', desc: 'wiele, na przykład zgoda', tag: 'słaby', tone: 'ok' }, { name: 'masowe klony', desc: 'kilka, na przykład przegląd', tag: 'średni', tone: 'host' }, { name: 'token po końcu umowy', desc: 'prawie żadnego', tag: 'mocny', tone: 'no' }],
      note: 'Przy mocnym odwołaj dostęp od razu.' }] },
  ],
  '09': [
    { plik: 'trzy', pytania: [1, 2, 3, 66], svg: ['warstwy', {
      title: 'Wyciek to nie jedyne naruszenie',
      alt: 'RODO chroni trzy cechy danych.',
      rows: [{ name: 'poufność', desc: 'ktoś obcy je zobaczył', tag: 'wyciek', tone: 'no' }, { name: 'poprawność', desc: 'ktoś je zmienił', tag: 'zmiana', tone: 'no' }, { name: 'dostępność', desc: 'lekarz nie widzi wyników', tag: 'szyfrowanie', tone: 'no' }],
      note: 'Ransomware narusza dostępność także bez wycieku.' }] },
    { plik: 'starty', pytania: [4, 5, 6, 64, 82], svg: ['przeplyw', {
      title: 'Dwie chwile, dwa zegary',
      alt: 'Szpital, maj 2027.',
      steps: [{ code: '14.05 22:30', lines: ['wykrycie,', 'start KSC'], tone: 'net' }, { code: '15.05 06:00', lines: ['naruszenie,', 'start RODO'], tone: 'host' }, { code: '17.05 22:30', lines: ['limit KSC', '72 h'], tone: 'net' }, { code: '18.05 06:00', lines: ['limit RODO', '72 h'], tone: 'host' }],
      note: 'Każdy termin zapisz razem z chwilą startu.' }] },
    { plik: 'lista40', pytania: [7, 8, 9, 83, 84, 90], svg: ['warstwy', {
      title: '40 osób i zła skrzynka',
      alt: 'Od czego zależy decyzja?',
      rows: [{ name: 'książki', desc: 'niewielka szkoda', tag: 'oceń', tone: 'ok' }, { name: 'leki lub testy', desc: 'zdradzają stan zdrowia', tag: 'duże ryzyko', tone: 'no' }, { name: 'rejestr naruszeń', desc: 'wpis bez względu na decyzję', tag: 'zawsze', tone: 'net' }],
      note: 'Rodzaj danych bywa ważniejszy niż liczba osób.' }] },
    { plik: 'awaria', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Awaria bez włamania',
      alt: 'Instytucja płatnicza i DORA.',
      rows: [{ name: 'czy ktoś się włamał?', desc: 'to nie decyduje', tag: 'nieważne', tone: 'host' }, { name: 'kryteria', desc: 'klienci, czas, strata', tag: 'sprawdź', tone: 'net' }, { name: 'poważny', desc: 'zapisz godzinę klasyfikacji', tag: '4 godziny', tone: 'no' }],
      note: 'DORA pilnuje ciągłości usług, a nie tylko ataków.' }] },
    { plik: 'dora', pytania: [13, 14, 15, 16, 17, 18, 67, 77, 85, 86], svg: ['warstwy', {
      title: 'Który limit DORA wygrywa?',
      alt: 'Dowiedzenie się 16.12 o 8:00.',
      rows: [{ name: 'klasyfikacja po 5 h', desc: 'decydują 4 godziny', tag: '16.12 17:00', tone: 'ok' }, { name: 'klasyfikacja po 22 h', desc: 'decyduje doba', tag: '17.12 08:00', tone: 'host' }, { name: 'klasyfikacja po 30 h', desc: 'znów 4 godziny od niej', tag: '17.12 18:00', tone: 'net' }],
      note: 'Do doby wygrywa wcześniejszy z dwóch terminów.' }] },
    { plik: 'cra', pytania: [19, 20, 21, 22, 23, 24, 71, 87, 88], svg: ['przeplyw', {
      title: 'Dwa starty w CRA',
      alt: 'Podatność, którą ktoś już wykorzystuje.',
      steps: [{ code: '15.12 16:45', lines: ['firma', 'wie'], tone: 'no' }, { code: '16.12 i 18.12', lines: ['ostrzeżenie,', 'zgłoszenie'], tone: 'net' }, { code: '19.12 12:00', lines: ['poprawka', 'dostępna'], tone: 'ok' }, { code: '2.01 12:00', lines: ['raport', '14 dni później'], tone: 'host' }],
      note: 'Raport końcowy liczysz od poprawki.' }] },
    { plik: 'godzina', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Zegar nie czeka na naprawę',
      alt: 'Programista zauważył wyciek.',
      steps: [{ code: 'zauważył', lines: ['zapisz', 'godzinę'], tone: 'net' }, { code: 'do 1 h', lines: ['fakty dla', 'prawnika'], tone: 'ok' }, { code: 'naprawa', lines: ['trwa', 'równolegle'], tone: 'host' }, { code: 'organ', lines: ['przed', 'limitem'], tone: 'ok' }],
      note: 'Do zgłoszenia w firmie nie trzeba znać przyczyny.' }] },
    { plik: 'dostawca', pytania: [28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Od dostawcy do ludzi',
      alt: 'Naruszenie u dostawcy hostingu.',
      steps: [{ code: 'dostawca', lines: ['wykrył', 'naruszenie'], tone: 'no' }, { code: 'od razu', lines: ['mówi', 'klientowi'], tone: 'ok' }, { code: 'klient', lines: ['ocenia', 'ryzyko'], tone: 'net' }, { code: 'UODO', lines: ['i osoby, gdy', 'trzeba'], tone: 'host' }],
      note: 'Dostawca nie czeka na koniec własnego śledztwa.' }] },
    { plik: 'rejestr', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Nie zgłaszamy, bo...',
      alt: 'Wpis, który da się obronić.',
      rows: [{ name: 'tylko: nie zgłaszamy', desc: 'nikt nie wie dlaczego', tag: 'za mało', tone: 'no' }, { name: 'fakty', desc: 'co się stało i jakie dane', tag: 'wpisz', tone: 'ok' }, { name: 'powód', desc: 'dlaczego ryzyko jest małe', tag: 'wpisz', tone: 'ok' }, { name: 'osoba i data', desc: 'kto zdecydował', tag: 'wpisz', tone: 'ok' }],
      note: 'Bez wpisu decyzja wygląda jak przeoczenie.' }] },
    { plik: 'laptop', pytania: [34, 35, 36, 99, 100], svg: ['warstwy', {
      title: 'Zgubiony laptop',
      alt: 'Czy znalazca zobaczy dane?',
      rows: [{ name: 'pełne szyfrowanie', desc: 'potwierdzone w raporcie', tag: 'małe ryzyko', tone: 'ok' }, { name: 'hasło na karteczce', desc: 'klucz leży obok', tag: 'duże ryzyko', tone: 'no' }, { name: 'nowe logowanie', desc: 'ktoś go otworzył', tag: 'oceń od nowa', tone: 'no' }],
      note: 'Ocena jest ważna tylko dla znanych faktów.' }] },
    { plik: 'adresat', pytania: [37, 38, 39, 72, 73, 80, 89], svg: ['warstwy', {
      title: 'Do kogo z tym zgłoszeniem?',
      alt: 'Jeden incydent, różne adresy.',
      rows: [{ name: 'KSC', desc: 'CSIRT NASK, GOV, MON lub sektorowy', tag: 'przez S46', tone: 'net' }, { name: 'RODO', desc: 'Prezes UODO', tag: 'dane osobowe', tone: 'ok' }, { name: 'DORA', desc: 'w Polsce zwykle KNF', tag: 'finanse', tone: 'host' }, { name: 'CRA', desc: 'CSIRT koordynator i ENISA', tag: 'producent', tone: 'net' }],
      note: 'Brak zespołu sektorowego nie zawiesza terminu.' }] },
    { plik: 'niedziela', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: '72 godziny mają też niedzielę',
      alt: 'Stwierdzenie w czwartek 17.12.',
      steps: [{ code: 'czw. 11:30', lines: ['start', 'zegara'], tone: 'net' }, { code: 'pt.', lines: ['treść', 'gotowa'], tone: 'ok' }, { code: 'nd. 11:30', lines: ['koniec', 'terminu'], tone: 'host' }, { code: 'pn.', lines: ['za', 'późno'], tone: 'no' }],
      note: 'Licz godziny po kolei, a nie dni robocze.' }] },
    { plik: 'dwadni', pytania: [43, 44, 45, 76, 93], svg: ['warstwy', {
      title: 'Zdanie większe niż dowód',
      alt: 'Logi obejmują tylko dwa dni.',
      rows: [{ name: 'nic nie wyciekło', desc: 'a co było wcześniej?', tag: 'zgadywanie', tone: 'no' }, { name: 'nie potwierdzono', desc: 'logi z dwóch dni, sprawdzamy dalej', tag: 'prawda', tone: 'ok' }],
      note: 'Opisz też to, czego logi nie obejmują.' }] },
    { plik: 'ile', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Organ pyta o rodzaje danych',
      alt: 'Co wysłać?',
      rows: [{ name: 'cała baza', desc: 'nazwiska prawdziwych ludzi', tag: 'drugi wyciek', tone: 'no' }, { name: 'kategorie i liczba', desc: 'imię, adres, około 1 000 osób', tag: 'wystarczy', tone: 'ok' }],
      note: 'Więcej danych to nie lepsza współpraca.' }] },
    { plik: 'umowa', pytania: [49, 50, 51, 95, 96], svg: ['warstwy', {
      title: 'Terminy spoza ustawy',
      alt: 'Kto jeszcze czeka na telefon?',
      rows: [{ name: 'ubezpieczyciel', desc: 'termin jest w polisie', tag: 'karta', tone: 'host' }, { name: 'klient', desc: 'termin jest w umowie', tag: 'karta', tone: 'host' }, { name: 'organ', desc: 'termin jest w przepisie', tag: 'karta', tone: 'net' }],
      note: 'Umowa działa także bez statusu KSC.' }] },
    { plik: 'projekt', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Projekt to jeszcze nie prawo',
      alt: '72 czy 96 godzin w RODO?',
      rows: [{ name: '72 godziny', desc: 'przepis, który się stosuje', tag: 'używaj', tone: 'ok' }, { name: '96 godzin', desc: 'propozycja zmiany', tag: 'jeszcze nie', tone: 'no' }],
      note: 'Sprawdź status aktu i datę jego stosowania.' }] },
    { plik: 'kazda', pytania: [55, 56, 57, 70, 79], svg: ['warstwy', {
      title: 'Nie każda luka uruchamia zegar',
      alt: 'CRA, 24 godziny.',
      rows: [{ name: 'luka w bibliotece', desc: 'nikt jej nie używa', tag: 'napraw', tone: 'ok' }, { name: 'wysoki CVSS', desc: 'mówi, jak groźna jest luka', tag: 'napraw szybko', tone: 'host' }, { name: 'ślad ataku', desc: 'ktoś już jej używa', tag: '24 h', tone: 'no' }],
      note: 'Dotyczy to producenta produktu cyfrowego.' }] },
    { plik: 'postep', pytania: [58, 59, 60, 63], svg: ['warstwy', {
      title: 'Miesiąc minął, incydent trwa',
      alt: 'Szpital nadal usuwa skutki.',
      rows: [{ name: 'milczenie', desc: 'bo nie ma ustaleń', tag: 'źle', tone: 'no' }, { name: 'raport na siłę', desc: 'ze zgadniętą przyczyną', tag: 'źle', tone: 'no' }, { name: 'sprawozdanie z postępu', desc: 'końcowe po zakończeniu', tag: 'dobrze', tone: 'ok' }],
      note: 'Tak mówi art. 12b ustawy.' }] },
    { plik: 'liczby', pytania: [61, 62, 68, 69, 78], svg: ['warstwy', {
      title: 'Która liczba do którego aktu?',
      alt: 'Pierwsze zgłoszenia.',
      rows: [{ name: 'KSC', desc: '24 h i 72 h', tag: 'od wykrycia', tone: 'net' }, { name: 'RODO', desc: '72 h', tag: 'od stwierdzenia', tone: 'ok' }, { name: 'DORA', desc: '4 h, najwyżej 24 h', tag: 'od klasyfikacji', tone: 'host' }, { name: 'CRA', desc: '24 h i 72 h', tag: 'od wiedzy', tone: 'net' }],
      note: 'Limit to ostatnia chwila, a nie plan wysyłki.' }] },
    { plik: 'szpital', pytania: [81, 94], svg: ['przeplyw', {
      title: 'Weekend w szpitalu',
      alt: 'Najwcześniejszy limit jest w sobotę.',
      steps: [{ code: 'pt. 22:30', lines: ['wykrycie', 'ataku'], tone: 'no' }, { code: 'sb. 22:30', lines: ['ostrzeżenie', 'KSC'], tone: 'net' }, { code: 'pn. 22:30', lines: ['zgłoszenie', 'KSC'], tone: 'net' }, { code: 'wt. 06:00', lines: ['zgłoszenie', 'RODO'], tone: 'host' }],
      note: 'W ostrzeżeniu możesz poprosić CSIRT o pomoc.' }] },
    { plik: 'luty', pytania: [91, 92], svg: ['warstwy', {
      title: '31 stycznia i jeden miesiąc',
      alt: 'Rok 2027.',
      rows: [{ name: 'plusMonths(1)', desc: 'ostatni dzień lutego', tag: '28.02', tone: 'ok' }, { name: 'plus 30 dni', desc: 'to już marzec', tag: '2.03', tone: 'no' }, { name: '31 lutego', desc: 'nie ma takiego dnia', tag: 'nie istnieje', tone: 'no' }],
      note: 'Miesiąc licz w strefie Europe/Warsaw.' }] },
    { plik: 'osoby', pytania: [97, 98], svg: ['warstwy', {
      title: 'Odczyty, konta, ludzie',
      alt: 'Co wpisać do zgłoszenia?',
      rows: [{ name: '1 200', desc: 'jedno konto można czytać kilka razy', tag: 'odczyty', tone: 'host' }, { name: '940', desc: '880 zwykłych i 60 wspólnych', tag: 'konta', tone: 'net' }, { name: '880 + 2 × 60', desc: 'tyle osób', tag: '1 000', tone: 'ok' }],
      note: 'Podaj też, skąd wzięła się ta liczba.' }] },
    { plik: 'wysokie', pytania: [65], svg: ['warstwy', {
      title: 'Kiedy pisać do ludzi?',
      alt: 'Trzy poziomy ryzyka.',
      rows: [{ name: 'mało prawdopodobne', desc: 'wpis w rejestrze', tag: 'rejestr', tone: 'ok' }, { name: 'ryzyko', desc: 'zgłoszenie do UODO', tag: '72 godziny', tone: 'host' }, { name: 'wysokie ryzyko', desc: 'także wiadomość do osób', tag: 'bez zwłoki', tone: 'no' }],
      note: 'Osoba ma wiedzieć, jak może się bronić.' }] },
  ],
  '10': [
    { plik: 'wiersze', pytania: [1, 2, 3, 62, 63, 85], svg: ['warstwy', {
      title: 'Wiersze to nie ludzie',
      alt: 'Wynik 14 zapytań oszusta.',
      rows: [{ name: '6200', desc: 'COUNT(*), część osób kilka razy', tag: 'wiersze', tone: 'host' }, { name: '5870', desc: 'COUNT(DISTINCT klient_id)', tag: 'osoby', tone: 'ok' }, { name: 'około 5000', desc: 'zaniżone, bez źródła', tag: 'zgadywanie', tone: 'no' }],
      note: 'Obok słowa klienci stoi tylko 5870.' }] },
    { plik: 'trzej', pytania: [4, 5, 6, 61, 69, 89, 90], svg: ['warstwy', {
      title: 'Jeden incydent, trzy pytania',
      alt: 'Kto czego szuka w tekście?',
      rows: [{ name: 'administrator', desc: 'które zapytania wykonano?', tag: 'raport', tone: 'net' }, { name: 'zarząd', desc: 'co mam zdecydować i ile to kosztuje?', tag: 'streszczenie', tone: 'host' }, { name: 'klient', desc: 'czy chodzi o mnie i co mam zrobić?', tag: 'komunikat', tone: 'ok' }],
      note: 'Liczby są w każdym tekście takie same.' }] },
    { plik: 'luka', pytania: [7, 8, 9, 67, 68, 82], svg: ['przeplyw', {
      title: 'Luka w samym środku ataku',
      alt: 'Logi ruchu z 14 grudnia.',
      steps: [{ code: '8:41', lines: ['oszust', 'wchodzi'], tone: 'no' }, { code: '8:50', lines: ['logi', 'znikają'], tone: 'host' }, { code: '9:05', lines: ['logi', 'wracają'], tone: 'host' }, { code: '9:24', lines: ['oszust', 'odcięty'], tone: 'ok' }],
      note: 'Napisz: nie potwierdziliśmy wysłania danych.' }] },
    { plik: 'ostroznosc', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Na co dokładnie uważać?',
      alt: 'Oszust zna e-mail i adres dostawy.',
      rows: [{ name: 'zachowaj ostrożność', desc: 'nie wiadomo, na co', tag: 'nic nie robi', tone: 'no' }, { name: 'zmień hasło', desc: 'haseł nie odczytano', tag: 'nie pomaga', tone: 'host' }, { name: 'dopłata do paczki?', desc: 'nie klikaj, wejdź sam do sklepu', tag: 'pomaga', tone: 'ok' }],
      note: 'Jeden prawdziwy przykład zamiast listy porad.' }] },
    { plik: 'bartek', pytania: [13, 14, 15, 70], svg: ['przeplyw', {
      title: 'Błąd minął trzy kontrole',
      alt: 'Dlaczego nikt go nie zatrzymał?',
      steps: [{ code: 'zmiana', lines: ['pomyłka', 'w kodzie'], tone: 'host' }, { code: 'przegląd', lines: ['nie', 'zauważył'], tone: 'no' }, { code: 'testy', lines: ['nie', 'sprawdzały'], tone: 'no' }, { code: 'wdrożenie', lines: ['nie', 'zatrzymało'], tone: 'no' }],
      note: 'Popraw kontrole, a nie listę winnych.' }] },
    { plik: 'hipoteza', pytania: [16, 17, 18, 74, 79], svg: ['przeplyw', {
      title: 'Kiedy naprawdę było wiadomo?',
      alt: 'Przyczyna w dzienniku.',
      steps: [{ code: '9:07', lines: ['alert', 'z SIEM'], tone: 'host' }, { code: '9:50', lines: ['hipoteza', 'Bartka'], tone: 'net' }, { code: '11:30', lines: ['dowód ze', 'skanu'], tone: 'ok' }, { code: 'raport', lines: ['podaje obie', 'godziny'], tone: 'ok' }],
      note: 'Dziennika nie poprawia się po fakcie.' }] },
    { plik: 'zestaw', pytania: [19, 20, 21, 71, 86], svg: ['warstwy', {
      title: 'Skąd autor wziął liczbę?',
      alt: 'Jeden zestaw faktów.',
      rows: [{ name: 'urząd', desc: 'ze starego raportu', tag: 'różnica', tone: 'no' }, { name: 'klienci', desc: 'z pamięci autora', tag: 'różnica', tone: 'no' }, { name: 'zestaw faktów', desc: 'źródło, godzina, opiekun', tag: 'jedna liczba', tone: 'ok' }],
      note: 'Błąd już wysłany sprostuj z datą i powodem.' }] },
    { plik: 'poczta', pytania: [22, 23, 24, 75, 93], svg: ['warstwy', {
      title: 'Komunikat przez skrzynkę oszusta',
      alt: 'Którą drogą pisać?',
      rows: [{ name: 'przejęta poczta', desc: 'oszust czyta i dopisuje', tag: 'nie', tone: 'no' }, { name: 'link w mailu', desc: 'każdy może go podrobić', tag: 'ryzyko', tone: 'host' }, { name: 'strona sklepu', desc: 'klient sam wpisuje adres', tag: 'tak', tone: 'ok' }],
      note: 'Przed wysyłką sprawdź, czy skrzynka jest czysta.' }] },
    { plik: 'dziennikarz', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Telefon od dziennikarza',
      alt: 'Kto odpowiada?',
      steps: [{ code: 'telefon', lines: ['odbiera', 'programista'], tone: 'host' }, { code: 'zdanie', lines: ['proszę dzwonić', 'do Gosi'], tone: 'ok' }, { code: 'Gosia', lines: ['ma ustalony', 'tekst'], tone: 'ok' }, { code: 'gazeta', lines: ['dostaje jedną', 'wersję'], tone: 'net' }],
      note: 'Każdy pracownik zna to jedno zdanie.' }] },
    { plik: 'czasy', pytania: [28, 29, 30, 64, 65, 66, 76, 81, 87, 88], svg: ['przeplyw', {
      title: 'Cztery czasy jednego incydentu',
      alt: 'Od czego do czego liczysz?',
      steps: [{ code: '8:41', lines: ['wejście', 'oszusta'], tone: 'no' }, { code: '9:07', lines: ['alert,', 'po 26 min'], tone: 'host' }, { code: '9:24', lines: ['blokada,', 'po 17 min'], tone: 'ok' }, { code: '15:20', lines: ['usługa, 373 min', 'od alertu'], tone: 'net' }],
      note: 'Dostęp oszusta trwał 26 + 17 = 43 minuty.' }] },
    { plik: 'srednia', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Średnia z dwóch spraw',
      alt: 'Czas do wykrycia, przykład.',
      rows: [{ name: 'łatwy phishing', desc: 'zgłosił go pracownik', tag: 'krótko', tone: 'ok' }, { name: 'ukryte włamanie', desc: 'znaleziono przypadkiem', tag: 'długo', tone: 'no' }, { name: 'średnia', desc: 'nie opisuje żadnej z nich', tag: 'myli', tone: 'host' }],
      note: 'Pokaż każdą sprawę osobno.' }] },
    { plik: 'hxxp', pytania: [34, 35, 36, 100], svg: ['warstwy', {
      title: 'Adres, którego nie da się kliknąć',
      alt: 'Wskaźnik w załączniku.',
      rows: [{ name: 'https://zly.example', desc: 'program robi z niego link', tag: 'otwiera się', tone: 'no' }, { name: 'hxxps://zly[.]example', desc: 'człowiek nadal go odczyta', tag: 'nie otwiera', tone: 'ok' }],
      note: 'Sam napis: nie klikaj, nie wystarczy.' }] },
    { plik: 'pierwszy', pytania: [37, 38, 39, 73, 97, 98], svg: ['warstwy', {
      title: 'Pierwszy komunikat ma cztery części',
      alt: 'Gdy wiadomo jeszcze mało.',
      rows: [{ name: 'wiemy', desc: 'ktoś obcy używał konta', tag: 'fakt', tone: 'ok' }, { name: 'nie wiemy', desc: 'ile danych odczytał', tag: 'uczciwie', tone: 'host' }, { name: 'robimy', desc: 'konto zamknięte, sprawdzamy logi', tag: 'praca', tone: 'net' }, { name: 'wrócimy', desc: 'o 15:00, także bez nowości', tag: 'termin', tone: 'ok' }],
      note: 'Potwierdzony wpływ na dane ogłoś od razu.' }] },
    { plik: 'obsluga', pytania: [40, 41, 42, 94], svg: ['przeplyw', {
      title: 'Kto dostaje zmianę pierwszy?',
      alt: 'Nowa wersja komunikatu.',
      steps: [{ code: 'fakty', lines: ['nowa', 'liczba'], tone: 'net' }, { code: 'obsługa', lines: ['dostaje', 'tekst'], tone: 'ok' }, { code: 'strona', lines: ['publikuje', 'to samo'], tone: 'ok' }, { code: 'klienci', lines: ['dzwonią', 'i pytają'], tone: 'host' }],
      note: 'Nie znasz odpowiedzi? Podaj termin kontaktu.' }] },
    { plik: 'korekta', pytania: [43, 44, 45, 72], svg: ['warstwy', {
      title: 'Poprawka, którą widać',
      alt: 'Zmiana liczby na stronie.',
      rows: [{ name: 'cicha zmiana', desc: 'ktoś pamięta starą liczbę', tag: 'brak zaufania', tone: 'no' }, { name: 'dopisana korekta', desc: 'data, stara i nowa liczba, powód', tag: 'jasne', tone: 'ok' }],
      note: 'Napisz też, skąd wzięła się pomyłka.' }] },
    { plik: 'tlp', pytania: [46, 47, 48, 95, 96], svg: ['warstwy', {
      title: 'Kto może to przeczytać?',
      alt: 'Części jednego raportu.',
      rows: [{ name: 'skutek i termin', desc: 'firma', tag: '300 osób', tone: 'ok' }, { name: 'kroki ataku', desc: 'zespół, który naprawia lukę', tag: 'kilka osób', tone: 'host' }, { name: 'oryginalne logi', desc: 'magazyn dowodów', tag: '2 osoby', tone: 'host' }, { name: 'wartość hasła', desc: 'nie trafia do raportu', tag: 'nikt', tone: 'no' }],
      note: 'TLP mówi, komu wolno przekazać dokument.' }] },
    { plik: 'zdanie', pytania: [49, 50, 51, 78, 83, 84], svg: ['warstwy', {
      title: 'Najważniejsze na początku',
      alt: 'Pierwsze zdanie komunikatu.',
      rows: [{ name: 'dbamy o Twoje...', desc: 'nie mówi, co się stało', tag: 'puste', tone: 'no' }, { name: 'możliwy incydent', desc: 'a odczyt już potwierdzono', tag: 'pomniejsza', tone: 'host' }, { name: 'co, kiedy, ile osób', desc: 'odczytano dane 5870 klientów', tag: 'dobre', tone: 'ok' }],
      note: 'Wielu klientów przeczyta tylko jedno zdanie.' }] },
    { plik: 'przyczyna', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Gdy przyczyny nie znaleziono',
      alt: 'Co wpisać do raportu?',
      rows: [{ name: 'zaawansowany atak', desc: 'brzmi mądrze, nic nie mówi', tag: 'puste', tone: 'no' }, { name: 'nie ustalono', desc: 'brakło logów proxy', tag: 'uczciwe', tone: 'ok' }, { name: 'zadanie', desc: 'zbierać logi proxy', tag: 'naprawa', tone: 'ok' }],
      note: 'Brak dowodu ma prowadzić do poprawki.' }] },
    { plik: 'zadanie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Zgoda to jeszcze nie praca',
      alt: '12 dni zatwierdzone przez zarząd.',
      rows: [{ name: 'zatwierdzono', desc: 'nikt nie dostał zadania', tag: 'stoi', tone: 'no' }, { name: 'osoba i termin', desc: 'wiadomo, kto i do kiedy', tag: 'rusza', tone: 'host' }, { name: 'dowód końca', desc: 'test blokuje obraz z hasłem', tag: 'zrobione', tone: 'ok' }],
      note: 'Przeczytaj listę zadań po spotkaniu.' }] },
    { plik: 'minuty', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co klient zrobi z tą liczbą?',
      alt: '43 minuty dostępu.',
      rows: [{ name: '43 minuty', desc: 'nic nie zmieni', tag: 'do raportu', tone: 'host' }, { name: 'e-mail i adres', desc: 'uważa na fałszywe dopłaty', tag: 'do klienta', tone: 'ok' }],
      note: 'Liczba bez wyjaśnienia tylko straszy.' }] },
    { plik: 'automat', pytania: [80, 91, 92], svg: ['warstwy', {
      title: 'Co widzi automat?',
      alt: 'Szukana liczba: 5870.',
      rows: [{ name: '15870', desc: 'cyfra stoi przed liczbą', tag: 'odrzuca', tone: 'ok' }, { name: '5870 wierszy', desc: 'liczba się zgadza, słowo nie', tag: 'przepuszcza', tone: 'no' }, { name: '5870 osób', desc: 'liczba i słowo są dobre', tag: 'przepuszcza', tone: 'ok' }],
      note: 'Znaczenie sprawdza człowiek.' }] },
    { plik: 'sprawdzenie', pytania: [77, 99], svg: ['warstwy', {
      title: 'Kto czyta przed wysłaniem?',
      alt: 'Każdy znajduje inny błąd.',
      rows: [{ name: 'technika', desc: 'liczby bez źródła', tag: 'fakty', tone: 'net' }, { name: 'prawo i dane osobowe', desc: 'zbędne nazwiska, obowiązki', tag: 'ryzyko', tone: 'host' }, { name: 'komunikacja', desc: 'skróty, których klient nie zna', tag: 'język', tone: 'ok' }],
      note: 'Liczba bez źródła zatrzymuje wysyłkę.' }] },
  ],
  '11': [
    { plik: 'ser', pytania: [80, 100], svg: ['przeplyw', {
      title: 'Światło przez cztery dziury',
      alt: 'Każda kontrola była, ale z dziurą.',
      steps: [{ code: 'obraz', lines: ['hasło', 'w środku'], tone: 'no' }, { code: 'rejestr', lines: ['publiczny', 'dostęp'], tone: 'no' }, { code: 'sieć', lines: ['baza', 'w internecie'], tone: 'no' }, { code: 'konto', lines: ['prawa', 'administratora'], tone: 'no' }],
      note: 'Zatkanie jednej dziury zatrzymałoby ten atak, ale nie każdy.' }] },
    { plik: 'slad', pytania: [1, 2, 3, 62], svg: ['warstwy', {
      title: 'Hasło usunięte, droga otwarta',
      alt: 'Skąd może wyciec następne?',
      rows: [{ name: 'obraz kontenera', desc: 'hasło usunięte', tag: 'zamknięte', tone: 'ok' }, { name: 'log CI', desc: 'to samo hasło nadal pasuje', tag: 'otwarte', tone: 'no' }, { name: 'laptop z VPN', desc: 'baza przyjmie połączenie', tag: 'otwarte', tone: 'no' }],
      note: 'Poprawka ma działać także po następnym wycieku.' }] },
    { plik: 'wyjatek', pytania: [4, 5, 6, 77], svg: ['przeplyw', {
      title: 'Na chwilę, czyli od maja',
      alt: 'Reguła otwarta na czas migracji.',
      steps: [{ code: 'maj', lines: ['otwarta na', 'migrację'], tone: 'host' }, { code: 'po migracji', lines: ['nikt nie', 'zamknął'], tone: 'no' }, { code: 'grudzień', lines: ['oszust', 'wchodzi'], tone: 'no' }, { code: 'z datą końca', lines: ['znika', 'sama'], tone: 'ok' }],
      note: 'Przy regule zapisz osobę, powód i datę.' }] },
    { plik: 'dlaczego', pytania: [7, 8, 9, 68, 69, 87, 93], svg: ['warstwy', {
      title: 'Nie zatrzymuj się na człowieku',
      alt: 'Dlaczego oszust odczytał bazę?',
      rows: [{ name: 'miał hasło', desc: 'szablon bez skanu sekretów', tag: 'popraw szablon', tone: 'ok' }, { name: 'baza w internecie', desc: 'reguła bez daty końca', tag: 'dodaj datę', tone: 'ok' }, { name: 'alarm po 26 min', desc: 'brak logów bazy w SIEM', tag: 'dodaj krok', tone: 'ok' }, { name: 'Bartek się pomylił', desc: 'i co dalej?', tag: 'koniec pytań', tone: 'no' }],
      note: 'Każda gałąź ma skończyć się zmianą systemu.' }] },
    { plik: 'sila', pytania: [10, 55, 66, 67, 76], svg: ['warstwy', {
      title: 'Co działa bez pamiętania?',
      alt: 'Od najsłabszego do najsilniejszego.',
      rows: [{ name: 'przypomnienie', desc: 'każdy musi pamiętać', tag: 'słabe', tone: 'no' }, { name: 'ostrzeżenie', desc: 'ktoś musi je zauważyć', tag: 'średnie', tone: 'host' }, { name: 'blokada', desc: 'budowa z hasłem staje', tag: 'mocne', tone: 'ok' }, { name: 'usunięcie możliwości', desc: 'baza bez publicznego adresu', tag: 'najmocniejsze', tone: 'ok' }],
      note: 'Wybieraj jak najbliżej dołu.' }] },
    { plik: 'drogi', pytania: [11, 12, 63, 64, 81], svg: ['warstwy', {
      title: 'Ile dróg przerywa zmiana?',
      alt: 'Trzy warianty ataku z labu.',
      rows: [{ name: 'D1 skan obrazu, 2 dni', desc: 'tylko hasło w obrazie', tag: '1 z 3', tone: 'host' }, { name: 'D4 sieć bazy, 2 dni', desc: 'obraz, log CI, laptop', tag: '3 z 3', tone: 'ok' }, { name: 'D3 krótkie dane, 5 dni', desc: 'obraz, log CI, laptop', tag: '3 z 3', tone: 'ok' }, { name: 'D7 szkolenie, 2 dni', desc: 'żadna', tag: '0 z 3', tone: 'no' }],
      note: 'Po zmianie przejdź wszystkie warianty jeszcze raz.' }] },
    { plik: 'alarm', pytania: [13, 14, 15, 74, 89], svg: ['przeplyw', {
      title: 'Wdrożony, ale milczy',
      alt: 'Droga alarmu D6.',
      steps: [{ code: 'zdarzenie', lines: ['jest', 'w logu'], tone: 'ok' }, { code: 'reguła', lines: ['pasuje do', 'zdarzenia'], tone: 'ok' }, { code: 'wiadomość', lines: ['nie', 'dochodzi'], tone: 'no' }, { code: 'SOC', lines: ['nic', 'nie wie'], tone: 'no' }],
      note: 'Zadanie zamyka dopiero udany test.' }] },
    { plik: 'dni60', pytania: [16, 17, 18, 65, 72, 90], svg: ['warstwy', {
      title: 'Co zrobiono po 60 dniach?',
      alt: 'Osiem działań z przeglądu.',
      rows: [{ name: 'D1, D2, D4, D5', desc: 'test potwierdza', tag: '4 z dowodem', tone: 'ok' }, { name: 'D3', desc: 'trzy usługi naraz', tag: 'po terminie', tone: 'host' }, { name: 'D6', desc: 'test nieudany', tag: 'nie działa', tone: 'no' }, { name: 'D7', desc: 'bez osoby i terminu', tag: 'życzenie', tone: 'no' }, { name: 'D8', desc: 'nie wiadomo, co zmieniło', tag: 'skreśl', tone: 'host' }],
      note: 'Skreślenie też wymaga powodu i osoby.' }] },
    { plik: 'etapy', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Duże zadanie w kawałkach',
      alt: 'Etapy D3.',
      steps: [{ code: 'dziś', lines: ['wybierz', 'jedną usługę'], tone: 'net' }, { code: '14 dni', lines: ['zamówienia bez', 'stałego hasła'], tone: 'ok' }, { code: '45 dni', lines: ['pozostałe', 'usługi'], tone: 'ok' }, { code: 'koniec', lines: ['stare hasło', 'odwołane'], tone: 'ok' }],
      note: 'Każdy etap ma własny dowód.' }] },
    { plik: 'kto', pytania: [22, 23, 24, 61, 79], svg: ['warstwy', {
      title: 'Pytanie zmienia odpowiedź',
      alt: 'Co usłyszysz na spotkaniu?',
      rows: [{ name: 'kto to zrobił?', desc: 'ludzie bronią siebie', tag: 'cisza', tone: 'no' }, { name: 'co wtedy widziałeś?', desc: 'ludzie opisują fakty', tag: 'wiedza', tone: 'ok' }],
      note: 'Prowadzi osoba, która nie kierowała incydentem.' }] },
    { plik: 'wstecz', pytania: [25, 26, 27, 70, 88], svg: ['warstwy', {
      title: 'Jeden z dwustu',
      alt: 'Alert o 8:50.',
      rows: [{ name: 'wtedy', desc: '200 alertów, niski priorytet', tag: 'nie widać', tone: 'host' }, { name: 'dziś', desc: 'znasz zakończenie', tag: 'oczywiste', tone: 'no' }, { name: 'na następny raz', desc: 'alert mówi: konto administratora', tag: 'widać', tone: 'ok' }],
      note: 'Oceniaj decyzję według wiedzy z tamtej chwili.' }] },
    { plik: 'kiedy', pytania: [28, 29, 30, 71], svg: ['warstwy', {
      title: 'Kiedy się spotkać?',
      alt: 'Przegląd po incydencie.',
      rows: [{ name: 'w trakcie ataku', desc: 'trzeba go najpierw zatrzymać', tag: 'za wcześnie', tone: 'no' }, { name: 'po kilku dniach', desc: 'ludzie pamiętają i odpoczęli', tag: 'dobrze', tone: 'ok' }, { name: 'po 4 miesiącach', desc: 'zostały logi, zniknęły powody', tag: 'za późno', tone: 'no' }],
      note: 'Termin ustal już przy zamykaniu incydentu.' }] },
    { plik: 'kolejnosc', pytania: [31, 32, 33, 34, 35, 36, 95], svg: ['warstwy', {
      title: 'Co zrobić najpierw?',
      alt: 'Ten sam skutek, inny czas.',
      rows: [{ name: 'D4', desc: 'trzy drogi zamknięte po 2 dniach', tag: 'pierwsze', tone: 'ok' }, { name: 'D3', desc: 'trzy drogi zamknięte po 5 dniach', tag: 'drugie', tone: 'net' }, { name: '24 najważniejsze', desc: 'czyli żadne nie jest ważne', tag: 'wybierz', tone: 'no' }],
      note: 'Razem 7 dni pracy.' }] },
    { plik: 'terraform', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Kto cofnął poprawkę?',
      alt: 'Ręczna zmiana i Terraform.',
      steps: [{ code: 'ręcznie', lines: ['baza', 'zamknięta'], tone: 'ok' }, { code: 'kod', lines: ['nadal mówi:', 'otwarta'], tone: 'host' }, { code: 'wdrożenie', lines: ['przywraca', 'stan z kodu'], tone: 'no' }, { code: 'w kodzie', lines: ['baza zostaje', 'zamknięta'], tone: 'ok' }],
      note: 'Test w CI nie przepuści ponownego otwarcia.' }] },
    { plik: 'szablon', pytania: [40, 41, 42, 78], svg: ['przeplyw', {
      title: 'Jeden szablon, wiele usług',
      alt: 'Ten sam Dockerfile.',
      steps: [{ code: 'szablon', lines: ['kopiuje', 'cały katalog'], tone: 'no' }, { code: 'usługa A', lines: ['poprawiona', 'ręcznie'], tone: 'ok' }, { code: 'usługa B', lines: ['nadal z', 'dziurą'], tone: 'no' }, { code: 'nowa', lines: ['z nowego', 'szablonu'], tone: 'ok' }],
      note: 'Popraw szablon oraz usługi, które już istnieją.' }] },
    { plik: 'udalo', pytania: [43, 44, 45, 73, 99], svg: ['warstwy', {
      title: 'Zapisz też to, co pomogło',
      alt: 'Blokada po 17 minutach.',
      rows: [{ name: 'prawo do blokady', desc: 'dyżurny nie szukał zgody', tag: 'utrzymaj', tone: 'ok' }, { name: 'centralne logi', desc: 'oszust ich nie skasował', tag: 'utrzymaj', tone: 'ok' }, { name: 'zapis w playbooku', desc: 'zrobi to też nowa osoba', tag: 'dodaj', tone: 'net' }],
      note: 'Niezapisany dobry krok łatwo stracić.' }] },
    { plik: 'porownanie', pytania: [46, 47, 48], svg: ['warstwy', {
      title: '26 minut i 5 minut',
      alt: 'Czy zespół się poprawił?',
      rows: [{ name: 'konto bazy', desc: 'nowy kraj logowania', tag: '26 min', tone: 'net' }, { name: 'phishing', desc: 'zgłosił go pracownik', tag: '5 min', tone: 'host' }, { name: 'wniosek', desc: 'to dwa różne rodzaje spraw', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Porównuj phishing z phishingiem.' }] },
    { plik: 'celowo', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Pomyłka czy celowe działanie?',
      alt: 'Dwie osobne drogi.',
      rows: [{ name: 'pomyłka', desc: 'popraw system', tag: 'przegląd', tone: 'ok' }, { name: 'działanie dla siebie', desc: 'dowody, prawnik, kadry', tag: 'osobna sprawa', tone: 'no' }, { name: 'w obu wypadkach', desc: 'dlaczego system na to pozwolił?', tag: 'przegląd', tone: 'net' }],
      note: 'Nie łącz tych rozmów w jednym spotkaniu.' }] },
    { plik: 'konto', pytania: [52, 53, 54, 83, 84], svg: ['warstwy', {
      title: 'Oszust wszedł przez aplikację',
      alt: 'Baza jest już tylko w sieci aplikacji.',
      rows: [{ name: 'reguła sieci', desc: 'aplikacja jest dozwolona', tag: 'przepuszcza', tone: 'no' }, { name: 'konto administratora', desc: 'wszystkie tabele', tag: 'duża szkoda', tone: 'no' }, { name: 'małe uprawnienia', desc: 'tylko potrzebne tabele', tag: 'mała szkoda', tone: 'ok' }],
      note: 'Sieć nie zna różnicy między aplikacją a oszustem w niej.' }] },
    { plik: 'kod', pytania: [56, 57, 94], svg: ['warstwy', {
      title: 'Ostrzeżenie i zielona budowa',
      alt: 'Na co patrzy CI?',
      rows: [{ name: 'tekst: znaleziono hasło', desc: 'CI go nie czyta', tag: 'zielone', tone: 'no' }, { name: 'kod zakończenia 0', desc: 'znaczy: wszystko dobrze', tag: 'zielone', tone: 'no' }, { name: 'kod zakończenia 1', desc: 'budowa staje', tag: 'czerwone', tone: 'ok' }],
      note: 'Sprawdź to obrazem z podstawionym hasłem.' }] },
    { plik: 'publikacja', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Kiedy pokazać szczegóły?',
      alt: 'Ta sama luka w pięciu usługach.',
      steps: [{ code: 'teraz', lines: ['tylko zespół', 'naprawczy'], tone: 'host' }, { code: 'naprawa', lines: ['wszystkie', 'pięć'], tone: 'ok' }, { code: 'sprawdzenie', lines: ['luka już', 'nie działa'], tone: 'ok' }, { code: 'raport', lines: ['dla całej', 'firmy'], tone: 'net' }],
      note: 'Wcześniej raport byłby instrukcją ataku.' }] },
    { plik: 'odmowa', pytania: [91, 92], svg: ['warstwy', {
      title: 'Błąd, ale właściwy',
      alt: 'Konto aplikacji czyta tabelę audyt.',
      rows: [{ name: '42501', desc: 'brak uprawnień', tag: 'test zaliczony', tone: 'ok' }, { name: '42P01', desc: 'nie ma takiej tabeli', tag: 'zły test', tone: 'no' }, { name: 'brak błędu', desc: 'konto widzi za dużo', tag: 'dziura', tone: 'no' }],
      note: 'Prawa w teście bierz z migracji produkcyjnej.' }] },
    { plik: 'noc', pytania: [82, 85, 86], svg: ['warstwy', {
      title: 'Zmień życzenie w pomiar',
      alt: 'Poprawić komunikację, czyli co?',
      rows: [{ name: 'lepsza atmosfera', desc: 'jak to zmierzyć?', tag: 'życzenie', tone: 'no' }, { name: 'potwierdzenie do 15 min', desc: 'test w dzień', tag: 'zmierzone', tone: 'ok' }, { name: 'potwierdzenie do 15 min', desc: 'test w nocy, inny dyżur', tag: 'zmierzone', tone: 'ok' }],
      note: 'Alarm też wypróbuj, bo łapie nieznane drogi.' }] },
    { plik: 'procent', pytania: [96, 97, 98], svg: ['warstwy', {
      title: 'Liczba, której nikt nie zmierzył',
      alt: 'Jak uzasadnić 7 dni pracy?',
      rows: [{ name: 'ryzyko mniejsze o 87%', desc: 'brak danych', tag: 'nie pisz', tone: 'no' }, { name: 'trzy drogi zamknięte', desc: 'wynik modelu', tag: 'napisz', tone: 'ok' }, { name: 'incydent: 34 dni', desc: 'zapisany czas pracy', tag: 'napisz', tone: 'ok' }],
      note: 'Sporny fakt sprawdź, zamiast nad nim głosować.' }] },
  ],
  '12': [
    { plik: 'wejscie', pytania: [1, 2, 3, 61], svg: ['przeplyw', {
      title: 'Od pliku ZIP do powłoki',
      alt: '18 grudnia, czas UTC.',
      steps: [{ code: '6:02', lines: ['pierwszy', 'plik ZIP'], tone: 'host' }, { code: '6:04', lines: ['3 z 34 prób', 'udane'], tone: 'no' }, { code: '6:05', lines: ['java', 'uruchamia sh'], tone: 'no' }, { code: '6:06', lines: ['env pokazuje', 'sekrety'], tone: 'no' }],
      note: 'Najpierw sprawdź, co serwer dostał tuż przedtem.' }] },
    { plik: 'wersje', pytania: [4, 5, 6, 34, 35, 36, 62], svg: ['warstwy', {
      title: 'Która wersja ma dziurę?',
      alt: 'Bliskość w czasie to nie przyczyna.',
      rows: [{ name: 'sprzed 5.2.0', desc: 'nie ma importu ZIP', tag: 'można wrócić', tone: 'ok' }, { name: '5.2.0', desc: 'dodała import ZIP', tag: 'luka', tone: 'no' }, { name: '5.2.1', desc: 'zmieniła styl, luka została', tag: 'luka', tone: 'no' }],
      note: 'Powrót do 5.2.0 przywraca wejście oszusta.' }] },
    { plik: 'flota', pytania: [7, 8, 9, 64, 76], svg: ['warstwy', {
      title: 'Zapytaj wszystkie serwery',
      alt: 'Ślad: java uruchamia sh.',
      rows: [{ name: 'SRV-WEB1', desc: '6:05, z alertu', tag: 'odetnij', tone: 'no' }, { name: 'SRV-WEB2', desc: '7:30, bez alertu', tag: 'odetnij', tone: 'no' }, { name: 'pozostałe', desc: 'brak śladu', tag: 'obserwuj', tone: 'ok' }],
      note: 'Alert mówi, gdzie zacząć, a nie gdzie skończyć.' }] },
    { plik: 'rola', pytania: [10, 11, 12, 65], svg: ['przeplyw', {
      title: 'Rola wyszła z serwera',
      alt: 'Dane roli w cudzych rękach.',
      steps: [{ code: '6:06', lines: ['env na', 'SRV-WEB1'], tone: 'no' }, { code: '6:20', lines: ['obcy adres,', 'rola web'], tone: 'no' }, { code: '6:24', lines: ['kopia bazy', 'pobrana'], tone: 'no' }, { code: '6:31', lines: ['nowy klucz', 'oszusta'], tone: 'no' }],
      note: 'Wyłączenie serwera nie odbiera skopiowanych danych.' }] },
    { plik: 'klucz', pytania: [13, 14, 15, 67, 69, 70, 77, 83], svg: ['warstwy', {
      title: 'Co oszust po sobie zostawił?',
      alt: 'Po odcięciu serwerów o 8:40.',
      rows: [{ name: 'SRV-WEB1 i WEB2', desc: 'bez sieci', tag: 'odcięte', tone: 'ok' }, { name: 'rola web', desc: 'odwołana', tag: 'odcięta', tone: 'ok' }, { name: 'klucz serwis-raporty', desc: 'o 9:50 pobiera faktury', tag: 'działa', tone: 'no' }],
      note: 'Szukaj w audycie CreateAccessKey.' }] },
    { plik: 'kopia', pytania: [16, 17, 18, 71, 93], svg: ['warstwy', {
      title: '8120 to tylko początek',
      alt: 'Co naprawdę wyszło?',
      rows: [{ name: 'SELECT', desc: 'jedna tabela', tag: '8120 wierszy', tone: 'host' }, { name: 'dzien.dump', desc: 'wszystkie tabele z tej nocy', tag: 'cała baza', tone: 'no' }, { name: 'w zgłoszeniu', desc: 'co najmniej 8120 kont', tag: 'uczciwie', tone: 'ok' }],
      note: 'Zakres licz z pliku, który pobrano.' }] },
    { plik: 'audyt', pytania: [19, 20, 21, 66, 88], svg: ['warstwy', {
      title: 'Odmowa, która uratowała ślady',
      alt: 'DeleteTrail o 7:02.',
      rows: [{ name: 'rola web', desc: 'nie ma prawa usuwać audytu', tag: 'odmowa', tone: 'ok' }, { name: 'wpisy', desc: 'całe działanie w chmurze widać', tag: 'zostały', tone: 'ok' }, { name: 'kopia w innym koncie', desc: 'przetrwa też drugą próbę', tag: 'dodaj', tone: 'net' }],
      note: 'Sprawdź jeszcze, czy w audycie nie ma przerw.' }] },
    { plik: 'rytm', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Co dziesięć minut to samo',
      alt: 'grafana-kopie[.]example',
      steps: [{ code: '6:13', lines: ['pierwszy', 'kontakt'], tone: 'no' }, { code: '6:23', lines: ['drugi', 'kontakt'], tone: 'no' }, { code: '6:33', lines: ['trzeci', 'kontakt'], tone: 'no' }, { code: 'alarm', lines: ['na każdy', 'równy rytm'], tone: 'ok' }],
      note: 'Człowiek nie pyta tak równo.' }] },
    { plik: 'adres', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Zablokowano jeden adres',
      alt: 'Którędy oszust może jeszcze wejść?',
      rows: [{ name: '192.0.2.88', desc: 'zablokowany', tag: 'zamknięte', tone: 'ok' }, { name: '198.51.100.231', desc: 'używa chmury', tag: 'otwarte', tone: 'no' }, { name: 'import ZIP', desc: 'działa z każdego adresu', tag: 'otwarte', tone: 'no' }, { name: 'obcy klucz', desc: 'działa z każdego adresu', tag: 'otwarte', tone: 'no' }],
      note: 'Zamknij funkcję i dostępy, a nie listę adresów.' }] },
    { plik: 'dowod', pytania: [28, 29, 30, 75, 87], svg: ['warstwy', {
      title: 'Restart kasuje odpowiedź',
      alt: 'Co zebrać i kiedy?',
      rows: [{ name: 'odetnij sieć', desc: 'oszust traci serwer', tag: '1', tone: 'ok' }, { name: 'pamięć i procesy', desc: 'znikną po restarcie', tag: '2', tone: 'no' }, { name: '/tmp i pliki ZIP', desc: 'program i to, co go wpuściło', tag: '3', tone: 'host' }, { name: 'obraz dysku', desc: 'na końcu', tag: '4', tone: 'net' }],
      note: 'Drugi serwer może mieć to, co zginęło na pierwszym.' }] },
    { plik: 'czesc', pytania: [31, 32, 33, 54, 79, 90], svg: ['warstwy', {
      title: 'Sklep wraca bez importu',
      alt: 'Co włączyć?',
      rows: [{ name: 'lekcje i zamówienia', desc: 'czysta instancja', tag: 'włącz', tone: 'ok' }, { name: 'logi i alarmy', desc: 'pokażą powrót oszusta', tag: 'włącz', tone: 'ok' }, { name: 'import ZIP', desc: 'luka nadal nieznana', tag: 'wyłączony', tone: 'no' }],
      note: 'Zajęty serwer z wyłączonym przyciskiem to za mało.' }] },
    { plik: 'rodo', pytania: [37, 38, 39, 72], svg: ['przeplyw', {
      title: 'Od której godziny 72?',
      alt: 'Trzy godziny w dzienniku.',
      steps: [{ code: '8:10', lines: ['alert:', 'powłoka'], tone: 'net' }, { code: '9:15', lines: ['Filip', 'wie'], tone: 'net' }, { code: '9:30', lines: ['naruszenie', 'stwierdzone'], tone: 'no' }, { code: '21.12 9:30', lines: ['termin', 'UODO'], tone: 'host' }],
      note: 'Zegar RODO rusza od stwierdzenia naruszenia.' }] },
    { plik: 'niepelne', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Zgłoszenie z lukami',
      alt: 'Poniedziałek, liczba osób nieznana.',
      rows: [{ name: 'czekać na liczbę', desc: 'termin minie', tag: 'za późno', tone: 'no' }, { name: 'co najmniej 8120', desc: 'przybliżenie z opisem', tag: 'wyślij', tone: 'ok' }, { name: 'reszta', desc: 'podaj, kiedy ją doślesz', tag: 'później', tone: 'net' }],
      note: 'Pusta rubryka bez wyjaśnienia wygląda jak błąd.' }] },
    { plik: 'k0777', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Czyje konto, czyje ręce?',
      alt: 'Konto k0777, nowy kraj.',
      rows: [{ name: 'log', desc: 'użyto konta k0777', tag: 'wiadomo', tone: 'ok' }, { name: 'kto to był?', desc: 'klient albo ktoś z jego hasłem', tag: 'nie wiadomo', tone: 'host' }, { name: 'co zrobić?', desc: 'zamknij sesje, zadzwoń', tag: 'teraz', tone: 'net' }],
      note: 'Nie pisz na e-mail, który może czytać oszust.' }] },
    { plik: 'cisza', pytania: [46, 47, 48, 78], svg: ['warstwy', {
      title: 'Dwa zera, dwa znaczenia',
      alt: 'Zapytanie końcowe daje 0.',
      rows: [{ name: 'agent działa', desc: 'zdarzenie testowe doszło', tag: 'spokój', tone: 'ok' }, { name: 'agent nie działa', desc: 'zdarzenie testowe nie doszło', tag: 'ślepota', tone: 'no' }],
      note: 'Najpierw sprawdź czujnik, potem wierz w zero.' }] },
    { plik: 'raporty', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Dwa klucze jednego konta',
      alt: 'serwis-raporty.',
      rows: [{ name: 'stary klucz', desc: 'używały go raporty', tag: 'sprawdź', tone: 'host' }, { name: 'klucz z 6:31', desc: 'utworzył go oszust', tag: 'usuń', tone: 'no' }, { name: 'krótka rola', desc: 'wygasa sama', tag: 'zamiast obu', tone: 'ok' }],
      note: 'Przed usunięciem zapytaj właściciela raportów.' }] },
    { plik: 'piatek', pytania: [52, 53, 91, 92], svg: ['warstwy', {
      title: 'Piątek, 18:00. Zamykamy?',
      alt: 'Co wiadomo o imporcie ZIP?',
      rows: [{ name: 'którędy wszedł', desc: 'import ZIP', tag: 'wiadomo', tone: 'ok' }, { name: 'jaka to luka', desc: 'trzeba powtórzyć ją w izolacji', tag: 'nie wiadomo', tone: 'no' }, { name: '../../x.java', desc: 'startsWith odrzuca taką ścieżkę', tag: 'jedna z wielu', tone: 'host' }],
      note: 'Sprawdź poprawkę plikiem użytym w ataku.' }] },
    { plik: 'zaklocenie', pytania: [55, 56, 57, 94, 95, 96], svg: ['warstwy', {
      title: 'Zakłócenie czy kradzież?',
      alt: 'Co klient z tym zrobi?',
      rows: [{ name: 'zakłócenie techniczne', desc: 'nic, przecież to awaria', tag: 'ukrywa', tone: 'no' }, { name: 'pobrano kopię bazy', desc: 'rozumie, że chodzi o niego', tag: 'fakt', tone: 'ok' }, { name: 'zmień powtarzane hasło', desc: 'robi to także w poczcie', tag: 'czynność', tone: 'ok' }],
      note: 'Bartek potwierdza najpierw, jak zapisano hasła.' }] },
    { plik: 'skutek', pytania: [58, 59, 60, 80, 89, 97], svg: ['warstwy', {
      title: 'Następna luka będzie inna',
      alt: 'Co, gdy skan ZIP zawiedzie?',
      rows: [{ name: 'rola czyta kopie', desc: 'oszust bierze całą bazę', tag: 'duża szkoda', tone: 'no' }, { name: 'rola bez kopii i IAM', desc: 'odmowa', tag: 'mała szkoda', tone: 'ok' }, { name: 'test', desc: 'spróbuj odczytać kopię tą rolą', tag: 'odmowa', tone: 'net' }],
      note: 'Ogranicz wejście i osobno jego skutek.' }] },
    { plik: 'proby', pytania: [63], svg: ['warstwy', {
      title: 'Policz tylko udane importy',
      alt: 'Konto k0777.',
      rows: [{ name: 'SRV-WEB1, błędne', desc: 'kod 400', tag: '31', tone: 'ok' }, { name: 'SRV-WEB1, udane', desc: 'kod 200', tag: '3', tone: 'no' }, { name: 'SRV-WEB2, udane', desc: 'kod 200', tag: '1', tone: 'no' }, { name: 'razem udane', desc: '3 + 1', tag: '4', tone: 'host' }],
      note: '31 odrzuconych prób nie znaczy, że atak się nie udał.' }] },
    { plik: 'zespoly', pytania: [68, 85, 86, 99, 100], svg: ['warstwy', {
      title: 'Trzy zespoły, jeden alert',
      alt: 'Działania oszusta po 8:10, bez reakcji 29.',
      rows: [{ name: 'zespół 1', desc: 'jeden serwer', tag: '16, stop 44,8%', tone: 'no' }, { name: 'zespół 2', desc: 'dwa serwery, klucz został', tag: '5, stop 82,8%', tone: 'host' }, { name: 'zespół 3', desc: 'serwery, rola i klucz', tag: '4, stop 86,2%', tone: 'ok' }],
      note: 'To jedno działanie więcej to kradzież faktur.' }] },
    { plik: 'spoznienie', pytania: [73, 74, 81, 82, 98], svg: ['przeplyw', {
      title: 'Dwie godziny przed alertem',
      alt: 'Od powłoki do zespołu.',
      steps: [{ code: '6:05', lines: ['sh pod', 'Javą'], tone: 'no' }, { code: '6:24', lines: ['kopia bazy', 'pobrana'], tone: 'no' }, { code: '6:31', lines: ['nowy', 'klucz'], tone: 'no' }, { code: '8:10', lines: ['alert po', '125 min'], tone: 'host' }],
      note: 'Alarm w 5 minut zdążyłby przed kopią bazy.' }] },
    { plik: 'env', pytania: [84], svg: ['warstwy', {
      title: 'Które sekrety wymienić?',
      alt: 'Zmienne widoczne dla procesu.',
      rows: [{ name: 'dane roli', desc: 'oszust już ich użył', tag: 'wymień', tone: 'no' }, { name: 'hasło bazy', desc: 'mógł je przeczytać', tag: 'wymień', tone: 'no' }, { name: 'klucz API i poczta', desc: 'mógł je przeczytać', tag: 'wymień', tone: 'no' }],
      note: 'Brak śladu użycia nie znaczy, że sekret jest bezpieczny.' }] },
  ],
};
