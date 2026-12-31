// 09/11 tworzenie i zmiana tabel z Javy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Na Twoim komputerze program działa. Na serwerze: „nie ma kolumny telefon”, bo ktoś dodał ją ręcznie tylko u siebie. W tej lekcji nauczysz się tworzyć i zmieniać tabele z Javy tak, żeby każda baza wyglądała tak samo, a dane przetrwały zmianę.\n\nPo tej lekcji będziesz umieć:\n\n- przygotować świeżą bazę dla testu,\n- dodać wymaganą kolumnę do tabeli, w której są już dane,\n- zmienić nazwę kolumny bez zatrzymywania programu,\n- powiedzieć, kiedy `CREATE TABLE` w kodzie to za mało.' },
    2: { t: '- `CREATE`, `ALTER`, `DROP` zmieniają **budowę** bazy (DDL).\n- `INSERT`, `UPDATE`, `DELETE` zmieniają **dane** (DML).\n\nJedne i drugie wysyłasz przez `Statement`. Dla DDL użyj `execute()`; zwróci `false`, bo nie ma wierszy do odczytania. To nie znaczy, że się nie udało: porażkę zgłasza `SQLException`. Po `DROP TABLE` każde zapytanie do tej tabeli kończy się błędem 42S02, „nie ma takiej tabeli”.' },
    3: { t: 'Namiot rozstawiasz i zwijasz, kiedy chcesz. Tak działa tabela w teście. W domu ktoś mieszka: zanim zburzysz ścianę, musisz wynieść meble i zapisać zmianę na planie. Tak działa tabela z prawdziwymi danymi: jedno złe `DROP` i nie ma czego odbudować. Planem są ponumerowane skrypty, czyli migracje. Z tego samego planu każdy postawi taki sam dom: na Twoim komputerze, na testach i na serwerze.' },
    4: { t: 'Każda baza pamięta, które skrypty już wykonała. Przy starcie dostaje tylko brakujące, w kolejności numerów. Dlatego pusta baza kolegi i baza działająca od roku kończą z takimi samymi tabelami:' },
    5: { t: 'Baza w pamięci bez nazwy należy do jednego połączenia i znika razem z nim. Każdy test zaczyna więc od tego samego stanu, bez względu na kolejność testów. Potem wstawiasz znane dane i sprawdzasz wynik. Gdy testy dzielą jedną nazwaną bazę, zacznij od `DROP TABLE IF EXISTS`:' },
    6: { t: 'Tabela ma już dane, więc kolumnę wymaganą dodajesz na raty. Gdyby od razu miała `NOT NULL`, baza nie wiedziałaby, co wpisać starym wierszom, i odmówiłaby. Tak samo sprawdza stare dane przy dodawaniu `UNIQUE`, `CHECK` i klucza obcego:' },
    7: { t: 'Podczas wdrożenia przez chwilę działa stary i nowy program. Dlatego nazwy nie zmienia się jednym `RENAME`: samo polecenie trwa chwilę i niczego nie gubi, ale stary program pyta jeszcze o dawną kolumnę. Najpierw dokładasz nową, a starą zabierasz na końcu:' },
    8: { t: 'H2 zapisuje nazwy bez cudzysłowu wielkimi literami, PostgreSQL małymi. Dlatego porównuj bez względu na wielkość liter. Listę kolumn da podobna metoda `getColumns()`:' },
    9: { t: '- Testy: świeża baza przed każdym testem.\n- Flyway i Liquibase: wykonują skrypty przy starcie aplikacji.\n- `ddl-auto` w Hibernate: `create-drop` w testach, `validate` na serwerze.\n- Import pliku do tabeli tymczasowej, sprawdzenie i dopiero przepisanie.\n- Rekrutacja: „po co Flyway, skoro Hibernate sam zmienia tabele?”.' },
    10: { t: '- `IF NOT EXISTS` patrzy tylko na nazwę. Stara tabela bez nowej kolumny też „istnieje”.\n- W H2, MySQL i Oracle `CREATE TABLE` zatwierdza otwartą transakcję. `rollback()` już nic nie cofnie. W H2 dzieje się tak nawet wtedy, gdy samo polecenie skończy się błędem.\n- Tabeli, na którą wskazuje klucz obcy, nie usuniesz pierwszej. Kolejność to od dzieci do rodzica: opinie, książki, autorzy.\n- `CREATE TABLE … AS SELECT` kopiuje dane, ale bez kluczy, indeksów, `DEFAULT` i `NOT NULL`.\n- Nazwy tabeli nie podasz przez `?`. Bierz ją tylko z listy w kodzie.' },
    11: { t: 'Na nowej bazie działa, na starej nie zrobi nic. Autor zmiany tego nie zauważy, bo sam ma bazę tworzoną od nowa. Błąd pokaże się dopiero przy pierwszym użyciu kolumny:' },
    12: { t: 'Każda zmiana to nowy skrypt. Baza zapisuje, że już go ma. Wykonanego skryptu nie poprawiasz, bo inne bazy drugi raz go nie wezmą: poprawka to kolejny numer:' },
    13: { t: '- Test, demo, nauka: `CREATE TABLE` wprost z kodu, baza w pamięci.\n- Dane robocze na chwilę: tabela tymczasowa.\n- Program, z którego ktoś korzysta: migracje (Flyway, Liquibase).\n- Własny migrator: tylko do nauki, żeby wiedzieć, co robią gotowe.\n\nPrzed zmianą dużej tabeli sprawdź czas na kopii. W naszej próbie w H2 na 300 000 wierszy wydłużenie `VARCHAR` było natychmiastowe, a zmiana `INT` na `BIGINT` trwała 0,7 s, bo baza przepisała całą tabelę. Przy stu milionach to już minuty czekania dla wszystkich.' },
    14: { t: 'Tabele da się tworzyć z Javy tak samo jak wysyłać inne polecenia. Gdy są w nich prawdziwe dane, zmieniaj je ponumerowanymi skryptami, małymi krokami i po sprawdzeniu danych. Usuwanie kolumny zostaw na koniec, gdy nikt już z niej nie korzysta, i zrób przedtem kopię. `CREATE TABLE` wprost w kodzie zostaw testom i próbom, w których bazy nikomu nie szkoda.' },
  },
  o: {
    2: { A: 'Przez getMetaData()', C: 'Tylko z konsoli bazy' },
    21: { C: 'Wypisze pusty tekst' },
    24: { C: 'We wszystkich, ale z pustymi wartościami', D: 'Tylko w bazie na serwerze' },
    25: { A: 'Kopią danych na inny serwer', B: 'Zmianą wersji sterownika', C: 'Przejściem z H2 na PostgreSQL' },
    26: { A: 'Z daty pliku na dysku', D: 'Z nazw tabel, które już są' },
    28: { D: 'Tylko po usunięciu pliku V4' },
    29: { C: 'V10, V2, V1' },
    33: { A: 'Każdy wykonuje jedną trzecią', C: 'Pierwszy wyłącza pozostałe' },
    34: { C: 'RENAME usuwa klucze obce', D: 'RENAME zawsze przepisuje całą tabelę' },
    38: { C: 'Usuń dane i dodaj je jeszcze raz', D: 'DEFAULT z pustym tekstem na stałe' },
    40: { D: 'Kolumna ma inną nazwę niż klucz' },
    41: { B: 'Baza odłoży zmianę do nocy', C: 'Część wierszy straci dane' },
    42: { A: 'CREATE INDEX IF NOT EXISTS' },
    45: { C: 'Nie utworzy klucza głównego' },
    46: { A: 'Wspólna baza zespołu', C: 'Kopia bazy z serwera', D: 'DELETE na końcu każdego testu' },
    47: { A: 'H2 pozwala na jeden test', D: 'CREATE TABLE wymaga commit()' },
    48: { D: 'Włączyć ddl-auto=update' },
    49: { A: 'Do pamięci podręcznej wszystkich serwerów', B: 'Do przyspieszenia commit()' },
    51: { B: 'JDBC nie wstawia dat z pliku', D: 'Tekst nie wymaga transakcji' },
    53: { A: 'Że kopia zniknie po restarcie', B: 'Że oryginał jest zablokowany' },
    54: { C: 'Zawsze alfabetycznie', D: 'Dowolnie, baza sama to ułoży' },
    55: { D: 'Wyłączyć autocommit przed CREATE' },
    56: { C: 'Usuwa też tabelę ksiazki', D: 'Usuwa autorów, a w książkach wpisuje NULL' },
    57: { A: 'Wkleić ją w apostrofach', C: 'Usunąć z niej spacje i średniki' },
    58: { C: 'Tak, ale tylko w nocy' },
    59: { A: 'getMetaData().getURL()', B: 'Tylko w konsoli bazy' },
    60: { B: 'Tabela jest pusta', C: 'Metadane odświeżają się po restarcie', D: 'Brakuje indeksu' },
    61: { B: 'Zwróci zero wierszy', C: 'Utworzy drugą tabelę' },
    62: { A: 'Są za krótkie', C: 'Są zajęte przez sterownik JDBC', D: 'H2 zamienia je na małe litery' },
    65: { B: 'Zmienić migrację', C: 'Wyłączyć klucz główny' },
    66: { A: 'W sklepie z klientami', D: 'Gdy bazę dzieli kilka zespołów' },
    67: { A: 'Gdy plik ma puste wiersze', B: 'Gdy polecenie zajmuje kilka linii' },
    68: { B: 'Baza czyta je prosto z repozytorium', C: 'Git wykonuje skrypty po scaleniu', D: 'Kopie zapasowe stają się zbędne' },
    69: { B: 'Kolumna zniknie po restarcie' },
    70: { C: 'Wykonać V1 mimo istniejących tabel', D: 'Włączyć ddl-auto=create' },
    71: { A: 'Wyłączyć logi zapytań', B: 'Włączyć autocommit' },
    72: { B: 'Policzyć polecenia w skrypcie', D: 'Sprawdzić czas w logu testów' },
    74: { D: 'INT, bez groszy' },
    76: { D: 'UPDATE wydłużający stare teksty' },
    79: { A: 'Wersję Javy', B: 'Rozmiar tabeli', D: 'Liczbę indeksów' },
    80: { B: 'Wiersz sam zniknie po czasie', C: 'Wymaga jej klucz główny', D: 'SELECT zwróci wiersze od najnowszych' },
    82: { C: 'Usunięciem pliku migracji', D: 'Zmianą numeru wersji w tabeli' },
    83: { D: 'Nie, indeks działa dopiero po restarcie' },
    84: { B: 'Nikt, sprawdzi ją baza', C: 'Tylko administrator, już po wdrożeniu', D: 'Tylko autor, następnego dnia' },
    86: { C: 'Trzy osobne tabele' },
    87: { D: 'Usunięcie starego CHECK na stałe' },
    88: { C: 'Każdy program zobaczy własne nazwy' },
    89: { B: 'Diagram tabel' },
    91: { A: 'Flyway szybciej wykonuje zapytania', D: 'Bo Hibernate nie tworzy tabel' },
    93: { A: 'Niczym, to dwie nazwy' },
    94: { C: 'Nazwę klucza głównego', D: 'Kolejność kolumn w tabeli' },
    95: { A: 'O większej puli połączeń', D: 'O osobnej kolumnie na każdy dzień' },
    96: { B: 'Dodać komentarz UWAGA', C: 'Nazwać ją clearTest()' },
    97: { A: 'Gdy zadzwoni klient', C: 'Przy nocnym raporcie' },
  },
  w: {
    1: 'CREATE, ALTER i DROP zmieniają tabele i kolumny, to DDL. Pozostałe trzy ruszają tylko wiersze, to DML. Tabela po UPDATE ma te same kolumny co przedtem.',
    2: 'Dla sterownika to zwykłe polecenie SQL, bez dodatkowych bibliotek. executeQuery() odpada, bo czeka na wiersze, a ich nie będzie. Działa też executeUpdate().',
    3: 'execute() mówi, czy wynikiem są wiersze do odczytania. CREATE TABLE ich nie daje, stąd false. To nie jest informacja o porażce: tę zgłosiłby wyjątek.',
    4: 'executeUpdate() liczy zmienione wiersze, a tworzenie tabeli żadnego nie zmienia. O błędzie powiedziałby wyjątek, więc zera nie sprawdzaj w if.',
    5: 'Baza nie nadpisuje tabeli po cichu, bo zniknęłyby dane. Kod to 42S01. Pomoże IF NOT EXISTS, ale tylko gdy budowa tabeli naprawdę się zgadza.',
    6: 'Tabela już jest, więc całe CREATE zostało pominięte razem z nową kolumną, bez ostrzeżenia. Trzeba ALTER TABLE … ADD COLUMN.',
    7: 'Kolumna doszła do gotowych wierszy, a nikt nie podał dla nich wartości. Zero nie pojawia się samo: brak liczby to NULL. Z DEFAULT dostałyby wartość od razu.',
    8: 'DEFAULT podany przy dodawaniu kolumny trafia też do wierszy, które już są w tabeli. Dodany później, osobnym poleceniem, działałby tylko dla nowych.',
    9: 'Kolumna wymagana bez DEFAULT nie wie, co wpisać starym wierszom. Dodaj ją bez NOT NULL, uzupełnij i dopiero wtedy wymagaj. Na pustej tabeli to samo polecenie przejdzie.',
    10: 'DROP zabrał tabelę razem z danymi. Nowa ma tylko tę samą nazwę. Taki „szybki reset” z testów uruchomiony na serwerze kasuje wszystko.',
    11: 'Klucz obcy pilnuje też całych tabel, nie tylko wierszy. Najpierw usuń dziela, a potem autorzy. H2 przyjmie też oba naraz: DROP TABLE autorzy, dziela.',
    12: 'Kopia dostała oba wiersze. CREATE TABLE … AS SELECT kopiuje kolumny i dane jednym poleceniem. Sama budowa, bez wierszy, to dopisek WITH NO DATA.',
    13: 'Kopia przez AS SELECT nie ma klucza głównego, więc przyjęła drugi raz numer 1 i ma trzy wiersze. Klucze i indeksy dodaj do niej osobno.',
    14: 'CREATE TABLE po cichu zatwierdza otwartą transakcję, więc rollback() nie miał już czego cofać. Tak samo robi MySQL, a PostgreSQL nie.',
    15: 'H2 zapisało nazwę jako KSIAZKI, a metadane porównują dokładnie. W PostgreSQL byłoby odwrotnie, bo tam nazwy są małymi literami. To false nie znaczy „nie ma tabeli”.',
    16: 'Po zmianie nazwy dane i klucze są w tabeli lektury, nic nie zginęło. Każdy program ze starą nazwą w tej chwili przestaje jednak działać.',
    17: 'Baza nie ucina danych po cichu: „Lalka” ma 5 liter, więc cała zmiana odpada. Przed skróceniem kolumny sprawdź MAX(LENGTH(tytul)).',
    18: 'IF EXISTS sprawia, że brak tabeli nie jest błędem. Przydaje się przy sprzątaniu przed testem. Bez niego poleciałby wyjątek 42S02.',
    19: 'Znak ? zastępuje wartość, a nazwę tabeli baza musi znać już przy przygotowaniu zapytania. Nazwę wybierz z listy dozwolonych i doklej.',
    20: 'Były dwie kolumny i doszła jedna. Metadane wyniku mówią, ile ich jest, nawet gdy nie znasz tabeli. SELECT * też oddał nową kolumnę, choć nikt go nie zmieniał.',
    21: 'DROP COLUMN usuwa kolumnę razem z danymi ze wszystkich wierszy. Cofnąć to można tylko z kopii zapasowej: ADD COLUMN doda pustą.',
    22: 'Baza sprawdza też wiersze, które już są, i sama żadnego nie usunie. Najpierw znajdź i usuń powtórki (GROUP BY z HAVING), potem dodaj UNIQUE.',
    23: 'Tabela o tej nazwie z innymi kolumnami też „istnieje”. Dlatego to polecenie nie zastąpi migracji. Różnica wyjdzie dopiero przy pierwszym zapytaniu.',
    24: 'Na starej bazie polecenie jest pomijane. Stąd klasyczne „u mnie działa”: programista ma świeżą bazę, a serwer taką sprzed roku.',
    25: 'Leży w repozytorium razem z kodem. Każda baza wykonuje go raz i zapisuje, że już go ma. Przenosiny na inną bazę też nazywa się migracją, ale to inna praca.',
    26: 'To flyway_schema_history: numer, nazwa, skrót treści i wynik. Każda baza ma własną, więc każda wie, na czym stoi. Data pliku zmienia się przy zwykłym kopiowaniu.',
    27: 'Inne bazy mają już starą wersję V3 i nie wykonają jej ponownie. Flyway zauważy też zmieniony skrót i odmówi startu, zamiast udawać, że wszystko gra.',
    28: 'Zakaz dotyczy skryptów, które ktoś już wykonał. Sprawdź jednak, czy połowa zmian nie została w Twojej bazie: H2 i MySQL zatwierdzają każdy krok osobno.',
    29: 'Porównywać trzeba liczby. Zwykłe sortowanie tekstu stawia V10 przed V2, bo „1” jest przed „2”. Własny migrator myli się tu dopiero przy dziesiątym skrypcie.',
    30: 'Jedna osoba zmienia numer na V9. Niektóre zespoły używają daty i godziny jako numeru, żeby tego uniknąć. Git konfliktu nie zgłosi, bo to dwa różne pliki.',
    31: 'Każdy ALTER zatwierdza się tam osobno, więc pierwszy został, a trzeci nie ruszył. Dlatego w MySQL jeden skrypt to najlepiej jedna zmiana.',
    32: 'PostgreSQL cofa też CREATE i ALTER, jak zwykłe zmiany danych. Możesz poprawić skrypt i uruchomić go jeszcze raz, bez ręcznego sprzątania.',
    33: 'Drugi serwer po zdjęciu blokady widzi zapisane wersje i nie ma nic do zrobienia. Bez niej dwa naraz próbowałyby dodać tę samą kolumnę.',
    34: 'Samo RENAME jest szybkie i zachowuje dane. Podczas wdrożenia przez chwilę chodzą jednak obie wersje programu, a ta ze starą nazwą zacznie sypać błędami.',
    35: 'Dodanie niczego nie psuje. Potem program pisze do obu, przepisujesz stare wiersze, przełączasz odczyt, a starą usuwasz na końcu.',
    36: 'Czyli zwykle w następnym wdrożeniu. Wtedy cofnięcie programu o jedną wersję też jeszcze zadziała. Zaraz po dodaniu nowej stary program nadal czyta dawną.',
    37: 'Dodatki stara wersja po prostu zignoruje. Usuniętej kolumny jej nie oddasz bez kopii zapasowej, więc cofnięcie programu skończy się błędami.',
    38: 'Stare wiersze muszą mieć co wpisać, zanim baza zacznie tego wymagać. Jeden wspólny DEFAULT nie wystarczy, skoro każdy wiersz ma dostać co innego.',
    39: 'Jeden wpis „ok. 2005” zatrzyma całą zmianę: H2 odpowiedział nam kodem 22018. O tym, co z nim zrobić, decyduje człowiek, a nie skrypt.',
    40: 'Znajdziesz je przez LEFT JOIN … WHERE k.id IS NULL. NULL w kolumnie wskazującej nie przeszkadza. Tabela wcale nie musi być pusta.',
    41: 'Zależy od zmiany i bazy. Dodanie kolumny bywa natychmiastowe, a zmiana typu często przepisuje całą tabelę. Żadna baza nie przełoży tego sama na noc.',
    42: 'Trwa dłużej, ale inni piszą dalej. Nie działa wewnątrz transakcji, więc migracja musi ją wyłączyć. Przerwane zostawia zepsuty indeks, który trzeba usunąć.',
    43: 'Program sprawdzi przy starcie, czy tabele pasują do klas, i niczego nie zmieni. update dokładałoby kolumny obok migracji, więc bazy znów by się rozjechały.',
    44: 'Nadaje się tylko do testów. Jedna taka linijka w konfiguracji serwera kasuje wszystkie dane przy starcie, bez pytania. Brakujące kolumny dodaje update.',
    45: 'Po zmianie nazwy pola doda drugą kolumnę, a stara zostanie z danymi. Nie zgadnie, że to ta sama. Migracja robi to, co naprawdę masz na myśli.',
    46: 'Taka baza należy do jednego połączenia i znika z jego zamknięciem. Nie trzeba niczego sprzątać. Drugie połączenie z tym samym adresem dostaje osobną, pustą bazę.',
    47: 'DB_CLOSE_DELAY=-1 trzyma ją do końca programu, razem z tabelami. Daj każdemu testowi inną nazwę bazy, np. losową, albo usuwaj tabele po teście.',
    48: 'Bazy różnią się poleceniami i typami. Testcontainers uruchamia na czas testu taką samą bazę jak na serwerze, więc błąd wychodzi u Ciebie, a nie przy wdrożeniu.',
    49: 'Inni jej nie widzą, a po zamknięciu połączenia znika. Dobra na listę numerów z pliku, z którą robisz JOIN. Na kopię zapasową się więc nie nadaje.',
    50: 'close() w puli nie zamyka prawdziwego połączenia, więc następna osoba trafi na cudzą tabelę. Usuń ją sam albo użyj ON COMMIT DROP w PostgreSQL.',
    51: 'Przy wstawianiu od razu do tabeli docelowej pierwszy zły wiersz przerwałby pracę i nie wiadomo, ile jest następnych. Tu wypiszesz wszystkie jednym SELECT.',
    52: 'W naszej próbie w H2 zginęło też NOT NULL i numerowanie. To dobra kopia danych na chwilę, ale nie zamiennik tabeli. W PostgreSQL budowę kopiuje LIKE … INCLUDING ALL.',
    53: 'Usuń ją, gdy zmiana się udała. Zapomniane kopie zostają latami, nikt ich nie pilnuje, a żądanie usunięcia danych klienta je pomija.',
    54: 'Klucz obcy może wskazać tylko na tabelę, która już jest. Usuwa się je w odwrotnej kolejności: najpierw opinie, na końcu autorzy.',
    55: 'W chwili tworzenia pierwszej drugiej jeszcze nie ma, więc klucz nie miałby na co wskazać. Dodany na końcu widzi już obie. Przy usuwaniu też zacznij od niego.',
    56: 'Tabela ksiazki i jej wiersze zostają, ale już nikt nie pilnuje autorów. Znikną też widoki, które z niej czytały. To nie to samo co ON DELETE CASCADE.',
    57: 'Znak ? działa tylko dla wartości. Lista dozwolonych nazw zamyka drogę do wstrzyknięcia SQL. Wycinanie znaków zawsze coś pominie, a i tak odda cudzą tabelę.',
    58: 'Gdy ktoś włamie się przez program, nie skasuje tabel. Migracje uruchamia się na innym koncie. Do zapisu wystarczą prawa SELECT, INSERT, UPDATE i DELETE.',
    59: 'Dostajesz ResultSet z nazwą, typem i długością każdej kolumny. To samo pokaże zapytanie do information_schema.columns.',
    60: 'Porównuj bez względu na wielkość liter. W PostgreSQL zawiodłoby odwrotnie: szukanie KLIENCI. Pusta tabela też jest na liście, bo metadane mówią o budowie.',
    61: 'Cudzysłów zachowuje wielkość liter, więc odtąd trzeba go pisać zawsze. H2 podpowie nawet: „candidates are: "Klienci"”. Najprościej nie używać go wcale.',
    62: 'Bez cudzysłowu H2 odrzucił obie nazwy już przy CREATE TABLE. W cudzysłowie przejdą, ale trzeba go potem pisać wszędzie. Wystarczy orders, users albo zamowienia.',
    63: 'Inaczej baza wymyśli własną, np. CONSTRAINT_84, w każdej bazie inną. Migracja usuwająca ograniczenie nie wiedziałaby, co wpisać. Na szybkość nazwa nie wpływa.',
    64: 'MERGE albo ON CONFLICT na kodzie kraju: drugi start niczego nie podwaja. Usuwanie i dodawanie od nowa rozbije się o klucze obce, gdy ktoś już ma adres w Polsce.',
    65: 'Test nie zakłada wtedy, że tabela jest pusta. Migracje w testach zostają, bo też wymagają sprawdzenia, a wykonanej nie wolno zmieniać dla wygody testu.',
    66: 'Tam nikt nie żałuje danych, a baza zaraz zniknie. Przy prawdziwych danych potrzebujesz historii zmian i pewności, że każda baza dostała to samo.',
    67: 'Np. \'mleko; chleb\' rozpadnie się na dwa kawałki, a każdy z nich to błąd składni. Gotowe narzędzia czytają SQL znak po znaku. Podział na linie nie przeszkadza.',
    68: 'Kto pobierze wersję z marca, dostanie też tabele z marca. Zmianę bazy widać w tym samym przeglądzie kodu. Same skrypty wykonuje jednak Flyway, a nie Git.',
    69: 'ADD COLUMN zgłosi, że kolumna już jest, i wdrożenie stanie. Kod to 42S21. Zmiany na serwerze rób tylko migracją, nawet te na minutę.',
    70: 'Służy do tego baseline: Flyway uznaje, że ta baza ma już V1, i wykona dopiero następne. Wykonanie V1 na siłę padłoby na „tabela już jest”.',
    71: 'Kopia, której nikt nigdy nie odtworzył, to tylko nadzieja. DROP COLUMN po commit nie ma cofnięcia, a stary program może jeszcze tych danych potrzebować.',
    72: 'Na 10 wierszach wszystko trwa chwilę. Przy milionach zmiana typu może zablokować tabelę na wiele minut. Liczba poleceń nic nie mówi: jedno bywa najwolniejsze.',
    73: 'Serwer uzna go za martwy i może go zabić w połowie. Dane uzupełnij porcjami w tle, a NOT NULL dodaj później. Sam UPDATE w migracji jest dozwolony.',
    74: 'DECIMAL trzyma dokładnie dwa miejsca po przecinku. DOUBLE zaokrągla, więc sumy potrafią się nie zgadzać o grosz. W tekście 9 byłoby większe od 10.',
    75: 'Ma 15 znaków, a baza nie ucina po cichu. Zostaw zapas: powiększyć kolumnę jest łatwo, ale dopiero gdy ktoś zauważy, że klienci nie mogą się zapisać.',
    76: 'Dłuższy limit pasuje do wszystkich starych wartości. W naszej próbie zmiana 300 000 wierszy była natychmiastowa. Odwrotna wymaga sprawdzenia danych.',
    77: 'To nie jest zmiana typu, tylko nowa pusta kolumna o znajomej nazwie. Użyj ALTER COLUMN albo przepisz dane przez kolumnę pomocniczą.',
    78: 'H2 i PostgreSQL to przyjmą, MySQL domyślnie odmówi. W przenośnym kodzie wysyłaj po jednym: wtedy wiesz też, które polecenie padło.',
    79: 'Wypisz getMetaData().getURL() i getSchema(). Bardzo często tabela powstała po prostu w innej bazie albo w innym schemacie niż domyślny.',
    80: 'Nie zależy to od programu ani od zegara w komputerze użytkownika. Przy pierwszej awarii bardzo się przyda. O kolejności wyników nadal decyduje ORDER BY.',
    81: 'DROP skasuje dane, a połykanie wyjątków ukryje prawdziwe błędy. IF NOT EXISTS pomaga tylko przy samym tworzeniu. Tabela wersji mówi, co już zrobiono.',
    82: 'Zmiana jest już zatwierdzona, więc cofnięcie to kolejna zmiana. Historia mówi wtedy prawdę. Usunięcie pliku nie usunie kolumny, a Flyway zgłosi brak.',
    83: 'Indeks opłaca się przy tysiącach wierszy, bo wtedy omija większość tabeli. Sprawdzaj go na danych podobnych do prawdziwych, poleceniem EXPLAIN.',
    84: 'Błąd w kodzie naprawia nowa wersja, a skasowanych danych już nie. Pytaj o blokady, cofnięcie i stare dane. Baza sprawdzi tylko, czy polecenie jest poprawne.',
    85: 'Pusta tabela przyjmie każde NOT NULL i UNIQUE, więc test będzie zielony. Ważne zmiany sprawdź też na kopii z danymi. Resztę z tej listy taki test wykryje.',
    86: 'Baza odrzuci literówkę z każdego programu. Nowa wartość wymaga potem migracji zmieniającej warunek. Indeks przyspiesza szukanie, ale niczego nie zabrania.',
    87: 'Baza musi przyjąć nową wartość, zanim ktoś ją wyśle. Stary program o niej nie wie i nic mu to nie zmienia. „W tej samej chwili” w praktyce się nie zdarza.',
    88: 'Dlatego usługi zwykle mają osobne bazy i rozmawiają przez API. Tam zmianę można zapowiedzieć, a tu autorzy drugiego programu dowiedzą się z logu błędów.',
    89: 'sklep.klienci i magazyn.klienci to dwie różne tabele w jednej bazie. Połączenie ma jeden schemat domyślny, więc „nie ma tabeli” bywa tylko złym schematem.',
    90: 'Najpierw zmień widok, potem usuń kolumnę. CASCADE usunąłby widok po cichu. H2 w naszej próbie też odmówił i podał nazwę widoku.',
    91: 'ddl-auto zgaduje różnicę i nigdy nic nie przepisze. Migrację ktoś napisał, przeczytał i sprawdził. Na szybkość zapytań żadne z nich nie wpływa.',
    92: 'Ten wzorzec nazywa się expand and contract: najpierw dokładasz, a zabierasz dopiero na końcu. Pozostałe sposoby mają przerwę albo gubią zapisy z tej chwili.',
    93: 'Po TRUNCATE można od razu dodawać dane, bo kolumny i klucze zostały. Po DROP najpierw trzeba utworzyć tabelę, a indeksy i uprawnienia założyć od nowa.',
    94: 'INT kończy się na 2 147 483 647. Klucze obce muszą pomieścić te same numery, a w Javie int zmienia się w long. Pominięta kolumna padnie dopiero przy dużym numerze.',
    95: 'Stary miesiąc wyrzucisz wtedy jednym poleceniem. Podział tabeli, która już ma miliardy wierszy, jest dużo trudniejszy, bo trzeba je przepisać.',
    96: 'Pomyłka w konfiguracji kończy się wtedy odmową. Sprawdzaj, że adres jest dozwolony, a nie że nie jest zakazany: nowego serwera nikt nie dopisze do zakazów.',
    97: 'Niezgodna wersja nie powinna w ogóle przyjąć ruchu. Robi to validate w Hibernate i w Flyway: wdrożenie staje, a stary program obsługuje klientów dalej.',
    98: 'Zmiana budowy i danych często idą razem, np. ADD COLUMN i UPDATE. Przy ogromnych tabelach dane przepisuj osobno, porcjami, poza startem programu.',
    99: 'Stare wiersze i stary program działają dalej. Każda z pozostałych zmian może coś zepsuć albo skasować, a skrócenie VARCHAR baza może wręcz odrzucić.',
    100: 'Dzięki temu każda baza dochodzi do tego samego stanu tą samą drogą. IF NOT EXISTS nie zauważy brakującej kolumny, a CREATE TABLE w H2 i MySQL się nie cofa.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: dwie bazy, jeden program', t: 'Program ma w kodzie nowszą wersję tabeli, z kolumną `telefon`. Uruchamiamy go na dwóch bazach: pustej u programisty i starej na serwerze.\n\n1. **`CREATE TABLE IF NOT EXISTS`** nie zgłasza błędu na żadnej. Na starej po prostu nic nie robi.\n2. **Kolumny** pokazują prawdę: na serwerze telefonu nie ma.\n3. **Pierwsze użycie kolumny** kończy się tam kodem 42S22: nie ma takiej kolumny.\n4. **`ALTER TABLE … ADD COLUMN IF NOT EXISTS`** naprawia obie bazy, bo patrzy na kolumnę, a nie na tabelę.\n5. **Wymagana kolumna bez wartości** w tabeli z danymi: odmowa. Z `DEFAULT` przechodzi i uzupełnia stare wiersze.\n6. **`CREATE TABLE` w środku transakcji** ją zatwierdza. Wiersz, który miał zniknąć po `rollback()`, zostaje.', k: String.raw`import java.sql.*;

static String zrob(Connection c, String sql) {
    try (Statement s = c.createStatement()) {
        s.execute(sql);
        return "ok";
    } catch (SQLException e) {
        return "błąd " + e.getSQLState();
    }
}

static List<String> kolumny(Connection c, String tabela) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = c.getMetaData().getColumns(null, "PUBLIC", tabela, "%")) {
        while (r.next()) wynik.add(r.getString("COLUMN_NAME"));
    }
    return wynik;
}

try (Connection programista = DriverManager.getConnection("jdbc:h2:mem:");
     Connection serwer = DriverManager.getConnection("jdbc:h2:mem:")) {
    zrob(serwer, "CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50))");       // rok temu
    zrob(serwer, "INSERT INTO klienci VALUES (1, 'ala@x.pl')");

    for (Connection c : List.of(programista, serwer)) {
        String nazwa = c == serwer ? "serwer" : "programista";
        String tworz = zrob(c, "CREATE TABLE IF NOT EXISTS klienci (id INT PRIMARY KEY, email VARCHAR(50), telefon VARCHAR(12))");
        System.out.println(nazwa + ": " + tworz + ", kolumny " + kolumny(c, "KLIENCI"));
        System.out.println("  użycie: " + zrob(c, "UPDATE klienci SET telefon = '600' WHERE id = 1"));
        System.out.println("  ALTER:  " + zrob(c, "ALTER TABLE klienci ADD COLUMN IF NOT EXISTS telefon VARCHAR(12)")
                + ", użycie: " + zrob(c, "UPDATE klienci SET telefon = '600' WHERE id = 1"));
    }
    System.out.println("wymagana bez wartości: " + zrob(serwer, "ALTER TABLE klienci ADD COLUMN kraj VARCHAR(2) NOT NULL"));
    System.out.println("wymagana z DEFAULT:    " + zrob(serwer, "ALTER TABLE klienci ADD COLUMN kraj VARCHAR(2) DEFAULT 'PL' NOT NULL"));

    serwer.setAutoCommit(false);
    zrob(serwer, "INSERT INTO klienci (id, email) VALUES (2, 'miał zniknąć')");
    zrob(serwer, "CREATE TABLE notatki (id INT)");
    serwer.rollback();
    try (Statement s = serwer.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM klienci")) {
        r.next();
        System.out.println("klienci po rollback: " + r.getInt(1));
    }
}
// programista: ok, kolumny [ID, EMAIL, TELEFON]
//   użycie: ok
//   ALTER:  ok, użycie: ok
// serwer: ok, kolumny [ID, EMAIL]
//   użycie: błąd 42S22
//   ALTER:  ok, użycie: ok
// wymagana bez wartości: błąd 23502
// wymagana z DEFAULT:    ok
// klienci po rollback: 2`,
    grafika: { plik: 't-bezpieczna-zmiana', svg: ['tabele', { title: 'Która zmiana jest bezpieczna?', alt: 'Tabela sześciu zmian tabeli z danymi. Dodanie kolumny bez wymagania i dodanie tabeli są bezpieczne. Dodanie NOT NULL wymaga uzupełnienia danych. Zmiana nazwy psuje stary program. Usunięcie kolumny gubi dane. Zmiana typu może przepisać całą tabelę.', note: 'Stary program działa jeszcze podczas wdrożenia. Pomyśl też o nim.', tables: [{ name: 'Tabela, w której są dane', cols: ['zmiana', 'stary program', 'dane', 'jak zrobić'], rows: [['nowa tabela', 'działa', 'bez zmian', 'od razu'], ['nowa kolumna, może być pusta', 'działa', 'bez zmian', 'od razu'], ['NOT NULL', 'może się psuć', 'sprawdzane', 'uzupełnij, potem wymagaj'], ['RENAME kolumny', 'psuje się', 'bez zmian', 'dodaj nową, usuń starą później'], ['zmiana typu', 'może się psuć', 'przepisywane', 'zmierz na kopii'], ['DROP kolumny', 'psuje się', 'giną', 'na końcu, po kopii']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'host', '3,1': 'no', '4,1': 'host', '5,1': 'no', '5,2': 'no', '0,2': 'ok', '1,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własny Flyway', t: 'Migrator w kilkudziesięciu liniach. Pokazuje, co gotowe narzędzia robią przy starcie Twojej aplikacji.\n\n1. **Tabela `wersje`** pamięta numer i odcisk palca każdego wykonanego skryptu.\n2. **Pusta baza** dostaje wszystkie trzy skrypty, baza z zeszłego miesiąca tylko brakujący.\n3. **Drugie uruchomienie** nic nie robi. Dlatego migrator może chodzić przy każdym starcie.\n4. **Odcisk palca** (suma kontrolna) wykrywa, że ktoś poprawił stary skrypt. Program odmawia startu, bo inne bazy mają już poprzednią wersję.\n5. **Błąd w skrypcie** zatrzymuje kolejkę. Nieudany nie trafia do tabeli, więc po poprawce wykona się od nowa.\n6. **Uwaga na H2 i MySQL**: skrypt z dwoma poleceniami może wykonać się w połowie, bo `CREATE` zatwierdza transakcję. W PostgreSQL cofnie się całość. Bezpieczna zasada: jeden skrypt, jedna zmiana.', k: String.raw`import java.sql.*;

record Skrypt(int numer, String nazwa, String sql) {
    String odcisk() {
        CRC32 crc = new CRC32();
        crc.update(sql.getBytes(StandardCharsets.UTF_8));
        return Long.toHexString(crc.getValue());
    }
}

static List<Integer> migruj(Connection c, List<Skrypt> skrypty) throws SQLException {
    List<Integer> wykonane = new ArrayList<>();
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE IF NOT EXISTS wersje (numer INT PRIMARY KEY, nazwa VARCHAR(40), odcisk VARCHAR(20))");
        Map<Integer, String> znane = new HashMap<>();
        try (ResultSet r = s.executeQuery("SELECT numer, odcisk FROM wersje")) {
            while (r.next()) znane.put(r.getInt(1), r.getString(2));
        }
        for (Skrypt skrypt : skrypty.stream().sorted(Comparator.comparingInt(Skrypt::numer)).toList()) {
            String stary = znane.get(skrypt.numer());
            if (stary != null) {
                if (!stary.equals(skrypt.odcisk())) throw new IllegalStateException("zmieniono wykonany skrypt " + skrypt.numer());
                continue;
            }
            s.execute(skrypt.sql());
            try (PreparedStatement p = c.prepareStatement("INSERT INTO wersje VALUES (?, ?, ?)")) {
                p.setInt(1, skrypt.numer());
                p.setString(2, skrypt.nazwa());
                p.setString(3, skrypt.odcisk());
                p.executeUpdate();
            }
            wykonane.add(skrypt.numer());
        }
    }
    return wykonane;
}

static String sprobuj(Connection c, List<Skrypt> skrypty) {
    try {
        return "wykonane " + migruj(c, skrypty);
    } catch (SQLException e) {
        return "stop, błąd " + e.getSQLState();
    } catch (IllegalStateException e) {
        return "stop, " + e.getMessage();
    }
}

Skrypt v1 = new Skrypt(1, "klienci", "CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(50))");
Skrypt v2 = new Skrypt(2, "telefon", "ALTER TABLE klienci ADD COLUMN telefon VARCHAR(12)");
Skrypt v3 = new Skrypt(3, "indeks", "CREATE INDEX ix_email ON klienci (email)");
Skrypt v3zly = new Skrypt(3, "indeks", "CREATE INDEX ix_email ON klienci (emial)");
Skrypt v1poprawiony = new Skrypt(1, "klienci", "CREATE TABLE klienci (id BIGINT PRIMARY KEY, email VARCHAR(50))");

try (Connection nowa = DriverManager.getConnection("jdbc:h2:mem:"); Connection stara = DriverManager.getConnection("jdbc:h2:mem:")) {
    System.out.println("pusta baza:     " + sprobuj(nowa, List.of(v3, v1, v2)));
    System.out.println("jeszcze raz:    " + sprobuj(nowa, List.of(v1, v2, v3)));
    System.out.println("miesiąc temu:   " + sprobuj(stara, List.of(v1, v2)));
    System.out.println("zły skrypt:     " + sprobuj(stara, List.of(v1, v2, v3zly)));
    System.out.println("po poprawce:    " + sprobuj(stara, List.of(v1, v2, v3)));
    System.out.println("ruszony stary:  " + sprobuj(stara, List.of(v1poprawiony, v2, v3)));
}
// pusta baza:     wykonane [1, 2, 3]
// jeszcze raz:    wykonane []
// miesiąc temu:   wykonane [1, 2]
// zły skrypt:     stop, błąd 42S22
// po poprawce:    wykonane [3]
// ruszony stary:  stop, zmieniono wykonany skrypt 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`Column not found` tylko na serwerze.** Tabela istniała wcześniej i `IF NOT EXISTS` ją pominęło.\n- **`Validate failed: Migration checksum mismatch`.** Ktoś poprawił wykonany skrypt. Cofnij poprawkę i dodaj nowy.\n- **`Table already exists`.** Test nie sprząta albo dwa testy dzielą jedną nazwaną bazę.\n- **`Cannot drop … because … depends on it`.** Najpierw usuń tabelę, która wskazuje na tę.\n- **Nie znajduje tabeli `Klienci`.** Utworzono ją w cudzysłowie i wielkość liter ma teraz znaczenie.\n- **`rollback()` niczego nie cofnął.** W środku było `CREATE` albo `ALTER`.\n- **Wdrożenie stoi.** `ALTER TABLE` czeka, aż skończy się długie zapytanie na tej tabeli, a za nim czekają wszyscy inni.' },
];
