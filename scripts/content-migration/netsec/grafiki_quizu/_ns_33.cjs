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
};
