// 10/25 Migracje bazy z Flyway: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program zmienia się co tydzień, a z nim tabele. Baza klientów ma jednak dane, więc nie można jej utworzyć od nowa. Migracje to zapisane, ponumerowane zmiany tabel. Poznasz Flyway, jego błędy i sposób na zmiany bez wyłączania sklepu.\n\nPo tej lekcji będziesz umieć:\n\n- nazwać plik migracji tak, żeby Flyway go znalazł,\n- wyjaśnić, czemu wykonanego pliku się nie zmienia,\n- rozbić zmianę nazwy kolumny na bezpieczne kroki,\n- przeczytać historię i naprawić nieudaną migrację.' },
    2: { t: '**Migracja** to plik SQL z numerem, na przykład „dodaj kolumnę cena”. Leży w repozytorium obok kodu. **Flyway** przy starcie programu sprawdza w bazie, które numery już wykonał, i dokłada tylko brakujące.\n\nListę wykonanych trzyma w tabeli `flyway_schema_history`.\n\nBez tego każdy zmienia tabele ręcznie i po miesiącu laptop, test i produkcja wyglądają inaczej. Kod działa wtedy tylko tam, gdzie ktoś pamiętał o poleceniu.' },
    3: { t: 'W zeszycie zapisujesz: 1) postaw ścianę, 2) wstaw okno. Drugi dom budujesz według tego samego zeszytu. Nie wymazujesz punktu 1, bo dom już stoi. Dopisujesz: 3) przesuń ścianę.\n\nGdyby ktoś zmienił punkt 1, nowe domy wyglądałyby inaczej niż stare, a zeszyt udawałby, że są takie same.' },
    4: { t: 'Pliki są te same. Różni się tylko to, ile z nich dana baza już ma. Nowa wykona wszystkie, produkcja tylko ostatni, a na końcu obie wyglądają jednakowo. Drugie uruchomienie nic nie robi, bo nie ma już brakujących numerów:' },
    5: { t: 'Dwa podkreślenia oddzielają numer od opisu. Plik z jednym podkreśleniem Flyway pominie po cichu, chyba że włączysz `validateMigrationNaming`. Numery porównuje jak liczby, więc `V10` jest po `V2`:' },
    6: { t: 'W Spring Boot dzieje się to samo przy starcie, przed pierwszą prośbą klienta. Gdy migracja zawiedzie, nowy program nie wstanie, a stary działa dalej:' },
    7: { t: 'Podczas wdrożenia przez chwilę działa stary i nowy program. Oba muszą rozumieć tabelę. Zmianę nazwy kolumny rozbij więc na kroki: dodaj nową, pisz do obu, skopiuj stare dane, przełącz odczyt, a starą usuń dopiero w następnym wdrożeniu:' },
    8: { t: 'Zajrzyj do niej, gdy coś nie działa. `success` równe `false` to migracja, która się nie udała. `checksum` to suma, z którą Flyway porównuje pliki. H2 wymaga cudzysłowów, bo nazwa jest małymi literami. W PostgreSQL można je pominąć:' },
    10: { t: '- Zmiana wykonanego pliku: Flyway porówna sumę kontrolną i zatrzyma start. Wystarczy dodany komentarz albo spacja. Same końce wierszy nie szkodzą.\n- `repair` poprawia zapis w historii, a nie tabelę.\n- `validate` porównuje pliki z historią. Kolumny dodanej ręcznie nie zauważy.\n- Nieudana migracja: PostgreSQL cofa ją całą, a H2 i MySQL zostawiają połowę zmian.\n- Kolumna `NOT NULL` bez wartości domyślnej w tabeli z danymi: błąd.\n- Zwykły `CREATE INDEX` na dużej tabeli blokuje zapisy. W PostgreSQL użyj `CONCURRENTLY`.' },
    11: { t: 'Na twoim laptopie działa, bo masz nową bazę. Na produkcji start się zatrzyma. Tabela ma tam nadal 20 znaków, bo zmiana pliku niczego w bazie nie robi:' },
    12: { t: 'Stary plik zostaje bez zmian. Poprawka to kolejny krok, więc wykona się raz na każdej bazie, także na tej, która powstanie za rok:' },
    13: { t: '- `migrate()`: wykonaj brakujące.\n- `info()`: pokaż, co jest wykonane, a co czeka.\n- `validate()`: porównaj pliki z historią.\n- `baseline()`: zacznij używać Flyway na bazie, która już ma tabele.\n- `repair()`: popraw historię po nieudanej migracji. Najpierw sam posprzątaj to, co zdążyło powstać.\n- `clean()`: usuń wszystko. Domyślnie wyłączone i niech tak zostanie.\n- `undo()`: cofanie jest tylko w wersji płatnej. Zwykle pisze się nową migrację w przód.' },
    14: { t: '- Baza z danymi, których szkoda: migracje od pierwszego dnia.\n- Prototyp na wieczór: `ddl-auto=create` wystarczy.\n- Jedna baza i czysty SQL: Flyway.\n- Kilka różnych baz lub gotowe cofanie zmian: Liquibase.\n- Miliony wierszy do przeliczenia: osobne zadanie porcjami, a nie jedna migracja przy starcie.' },
    15: { t: 'Zmiana tabel to nowy plik z kolejnym numerem. Wykonanych plików nie zmieniaj. Najpierw dodawaj, a usuwaj dopiero, gdy nikt nie używa starej kolumny. Sprawdzaj migracje na kopii danych, a nie tylko na pustej bazie. Na pustej uda się także to, co na produkcji się zatrzyma.' },
  },
  o: {
    16: { D: 'Tylko po wywołaniu repair na produkcji' },
    18: { A: 'Oznaczają wersję testową migracji', B: 'Zastępują spację w opisie' },
    19: { D: 'Usuwa widok przed migracją' },
    20: { B: 'W kolejności alfabetycznej razem z V', D: 'Tylko przy pierwszym uruchomieniu' },
    21: { C: 'Uruchomić migrate, Flyway rozpozna tabele', D: 'Uruchomić repair, a on utworzy V1' },
    24: { A: 'Nic, baza sama cofnie zmiany', D: 'Zmienić numer pliku na większy' },
    25: { C: 'Bo każdy plik ma osobną blokadę', D: 'Bo suma kontrolna obejmuje tylko pierwsze polecenie' },
    26: { C: 'Każda wykona po jednej migracji' },
    27: { C: 'Flyway dokończy ją w tle', D: 'Program ruszy, a migracja zostanie pominięta' },
    28: { A: 'Ręcznie z laptopa po wdrożeniu', D: 'W zadaniu uruchamianym po wdrożeniu' },
    29: { A: 'Bo Flyway porównuje kod programu z bazą', C: 'Bo to stara wersja uruchamia migracje' },
    31: { C: 'Puste ceny zamiast błędu', D: 'Stare ceny z pamięci podręcznej' },
    32: { A: 'Żeby suma kontrolna się zgadzała', B: 'Żeby mieć kopię zapasową na zawsze' },
    33: { D: 'Suma kontrolna będzie zbyt duża' },
    34: { A: 'CREATE INDEX IF NOT EXISTS', C: 'CREATE UNIQUE INDEX' },
    35: { C: 'Dodaj COMMIT przed CREATE INDEX', D: 'Uruchom go w pliku R__' },
    36: { A: 'Nic, wszystko się cofa', B: 'Blokada tabeli do restartu bazy', D: 'Działający indeks na połowie wierszy' },
    37: { C: 'Flyway blokuje całą bazę na czas migracji', D: 'Po ALTER trzeba odbudować indeksy' },
    38: { A: 'Dodać go zwykłym ALTER w nocy', B: 'Usunąć najpierw indeksy z obu tabel' },
    39: { C: 'Działa tylko z H2', D: 'Zatrzymuje się przy sumie kontrolnej' },
    41: { A: 'Hibernate, potem migracje, potem prośby', D: 'Migracje ruszają przy pierwszej prośbie' },
    42: { A: 'Nowszego sterownika JDBC', B: 'Tabeli flyway_schema_history', C: 'Pliku V0 z nazwą bazy' },
    43: { D: 'Wykona tylko pierwszą i pominie drugą' },
    44: { A: 'Równoległe wykonywanie plików', B: 'Możliwość zmiany wykonanych plików', D: 'Automatyczne cofanie zmian' },
    45: { D: 'Wykona ją po następnej V5' },
    46: { A: 'Zawsze, bo numery i tak są w historii', C: 'Gdy starszy plik usuwa kolumnę' },
    47: { D: 'Flyway cofnie bazę do wersji 0' },
    48: { A: 'Usunąć stare pliki i uruchomić repair', B: 'Wyłączyć migracje w testach' },
    49: { A: 'Usunęło pliki migracji z dysku', C: 'Wyczyściło tylko historię migracji', D: 'Usunęło nieudane migracje' },
    50: { A: 'Działa samo po każdym błędzie' },
    52: { A: 'Bo Flyway nie działa na pustej bazie', B: 'Bo suma kontrolna zależy od danych', D: 'Bo kopia ma więcej uprawnień' },
    53: { C: 'Nazwa tabeli z historią', D: 'Kolejność numerów migracji' },
    54: { A: 'W V1 razem z tabelami', B: 'W pliku R__, bo wykona się wszędzie', C: 'W ostatniej migracji z dopiskiem test' },
    55: { B: 'Nie, migracje nie mogą mieć INSERT', C: 'Tak, ale tylko w plikach dla testów' },
    56: { D: 'Flyway zapisze je w tabeli historii' },
    57: { A: 'Wstawi pusty tekst', C: 'Zostawi napis ${miasto} w danych', D: 'Weźmie wartość z poprzedniej migracji' },
    58: { A: 'Zawsze, bo kompilator sprawdzi SQL' },
    60: { A: 'Nie trzyma historii w bazie', D: 'Działa bez numerów i dlatego bez ustalonej kolejności' },
    61: { C: 'Tylko autor, po wdrożeniu', D: 'Administrator, gdy pojawi się błąd' },
    63: { B: 'Zostawić, bo indeks nie zmienia danych', C: 'Uruchomić repair, on dopisze indeks', D: 'Dopisać go do V1' },
    64: { B: 'Tak, bo wtedy historia jest zbędna', D: 'Nie, bo zmienia sumę kontrolną' },
    65: { C: 'Konto administratora używane tylko w nocy' },
    66: { A: 'BIGINT nie może być kluczem głównym', B: 'Wartości zmienią się przy zamianie', C: 'Flyway nie obsługuje zmiany typu' },
    67: { B: 'Droga, przepisuje całą tabelę', C: 'Niemożliwa bez usunięcia kolumny' },
    69: { A: 'Odczyt towarów przez stary program', C: 'Suma kontrolna poprzedniej migracji', D: 'Uruchomienie nowego programu' },
    70: { A: 'Sprawdzić nazwy plików regexem', C: 'Uruchomić tylko najnowszą migrację' },
    71: { C: 'Schemat jest pusty', D: 'Brak tabeli z historią' },
    72: { A: 'SELECT nie działa w migracjach', B: 'Kopia zmieni sumę kontrolną V1' },
    73: { A: 'V8 się nie udała', C: 'V8 trwa właśnie teraz', D: 'V8 została pominięta na stałe' },
    74: { A: 'Usunie V9 z bazy', B: 'Zmieni w historii 9 na 8', C: 'Odmówi, bo suma V9 się nie zgadza' },
    75: { C: 'Uruchamiana dwa razy, po razie dla wersji', D: 'Zgodna tylko ze starą' },
    76: { A: 'Tak, jeśli kolumna jest pusta', B: 'Tak, bo migracja wykona się przed startem', D: 'Tak, jeśli dodasz IF EXISTS' },
    77: { A: 'NOW() nie działa w UPDATE', D: 'Każdy wiersz dostanie inny czas' },
    78: { B: 'Bo Flyway nie uruchamia kodu Javy' },
    79: { B: 'W polu checksum w historii', C: 'W wyniku info()', D: 'W pliku pom.xml' },
    80: { A: 'Czy plik ma datę w nazwie', B: 'Czy kopia jest większa od bazy', D: 'Czy leży na tym samym dysku co baza' },
    81: { A: 'Nie, funkcje trzeba dodawać ręcznie', C: 'Tylko gdy funkcja ma jeden średnik', D: 'Tylko w migracji w Javie' },
    82: { B: 'Zmieni się, ale Flyway tylko ostrzeże' },
    83: { B: 'Czy konto ma prawo do ALTER', C: 'Czy tabela historii ma indeks', D: 'Czy pliki mają polskie znaki' },
    84: { A: 'Flyway nie czyta plików z kropką w nazwie', B: 'Folder musi być w src/main/java', D: 'Folder trzeba dodać do pom.xml' },
    85: { D: 'Baza przepisze całą tabelę' },
    86: { A: 'Tylko dla pierwszego, reszta skopiuje', B: 'Jedną wspólną historią dla wszystkich' },
    87: { B: 'Do porównania sum kontrolnych', C: 'Do ustalenia kolejności plików', D: 'Do wykrycia nieudanej migracji' },
    88: { A: 'Nie, bo Flyway go nie zapisuje', D: 'Tak, od opisu zależy kolejność' },
    89: { D: 'Flyway doda drugi wpis z nowym opisem' },
    90: { B: 'ALTER TYPE CONCURRENTLY', C: 'Usunę indeksy i zrobię zwykły ALTER' },
    91: { B: 'Gdy tabela jest pusta', C: 'Na stałe, zamiast usuwania starej kolumny', D: 'Gdy obie kolumny mają indeks' },
    92: { A: 'Żeby policzyć, ile potrwa migracja', B: 'Żeby wybrać typ indeksu', D: 'Żeby zmienić sumę kontrolną' },
    93: { C: 'Nikt, wystarczy ddl-auto=update w obu', D: 'Ten, który startuje później' },
    94: { A: 'Sam sterownik JDBC', B: 'spring-boot-starter-data-jpa', C: 'Wystarczy samo flyway-core' },
    95: { C: 'Flyway wykona ją przy pierwszym zapytaniu', D: 'Puste wartości w miejscu kolumny' },
    96: { A: 'Uruchomienie repair', B: 'Zwiększenie numeru wersji', D: 'rollback poprzednich porcji' },
    97: { A: 'Trwa tyle, ile usuwanie wierszy po jednym', C: 'Usunie też tabele, do których prowadzą jej klucze', D: 'Nie zadziała w migracji' },
    98: { A: 'Liczba autorów i data', B: 'Tylko poprawna nazwa pliku' },
    99: { D: 'Nowa kolumna: plik R; widok: plik V' },
  },
  w: {
    1: 'IF NOT EXISTS widzi, że tabela jest, i nic nie robi. Nie porównuje kolumn, więc nie zastąpi migracji. Gorsze jest to, że błędu też nie ma: brak kolumny wyjdzie dopiero przy zapytaniu.',
    2: 'Stare wiersze dostają NULL, bo nikt nie podał wartości. Program musi umieć to przyjąć, dopóki ich nie wypełnisz. Zero pojawiłoby się tylko z DEFAULT 0 albo przy odczycie przez getInt.',
    3: 'Baza nie wie, co wpisać do starych wierszy, a pustych nie wolno zostawić. Na pustej bazie testowej to samo polecenie działa, dlatego testuj na danych.',
    4: 'Stare wiersze dostają podaną wartość, więc NOT NULL jest od razu spełnione. PostgreSQL od wersji 11 robi to dla stałej bez przepisywania tabeli, nawet bardzo dużej.',
    5: 'W H2 i MySQL zmiana tabel zatwierdza wcześniejsze zmiany, więc rollback nie miał już czego cofać i wiersz został. PostgreSQL cofnąłby i wiersz, i tabelę.',
    6: 'Wzór wymaga dwóch podkreśleń, a tu jest jedno. Flyway domyślnie pominie taki plik po cichu, więc kolumny nie będzie, a start się uda. Włącz validateMigrationNaming.',
    7: 'Teksty porównuje się znak po znaku, więc „10” jest przed „2”. Tak układa pliki edytor. Flyway porównuje liczby, więc wykona 1, 2, 10.',
    8: 'RENAME działa natychmiast, a stary program jeszcze chodzi i pyta o kolumnę, której nie ma. Baza nie pamięta dawnych nazw. Dlatego dodaje się nową kolumnę obok starej.',
    9: 'Baza sprawdza też stare wiersze i odmawia, bo nie wie, którą powtórkę zostawić. Najpierw znajdź je przez GROUP BY i HAVING i zdecyduj, co z nimi zrobić.',
    10: 'Obie stare pozycje miały NULL. Warunek IS NULL pozwala uruchomić polecenie ponownie bez psucia danych: za drugim razem zmieni 0 wierszy i nie nadpisze cudzych poprawek.',
    11: '„kubek” ma 5 znaków i nie mieści się w 3, a baza nie utnie danych bez pytania. Najpierw sprawdź najdłuższą wartość: MAX(LENGTH(nazwa)).',
    12: 'Wartość domyślna działa tylko przy nowych INSERT, więc oba stare wiersze zostają puste. Trzeba je wypełnić przez UPDATE. Inaczej jest, gdy DEFAULT podasz już w ADD COLUMN.',
    13: 'Każda baza ma swoją historię, więc produkcja i laptop mogą być na różnych wersjach. Tabel Flyway nie ogląda: gdy ktoś skasuje kolumnę ręcznie, historia nadal mówi „wykonane”.',
    14: 'Suma w historii nie zgadza się z plikiem, więc nie wiadomo, co naprawdę jest w bazie. Lepiej stanąć, niż udawać, że bazy są takie same. Wystarczy nawet dodana spacja.',
    15: 'Stary plik opisuje to, co naprawdę się stało. Poprawka to następny krok. Zmiana pliku zatrzyma start wszędzie, gdzie już go wykonano, a kolumny i tak nie poprawi.',
    16: 'Zasada dotyczy plików, które trafiły do innych. Twoja baza ma jednak starą sumę, więc usuń ją i zbuduj od nowa. Przed połączeniem gałęzi poprawiaj swobodnie.',
    17: 'Baza może się więc nadal różnić od pliku, a Flyway przestanie o tym mówić. Używaj tylko, gdy wiesz, że różnica nie ma znaczenia, np. zmieniono komentarz.',
    18: 'Pojedyncze podkreślenie w numerze znaczy kropkę: V1_1__x.sql to wersja 1.1. Gdyby opis też zaczynał się od jednego, nie byłoby wiadomo, gdzie kończy się numer.',
    19: 'Dobry dla widoków, funkcji i słowników, które wymienia się w całości. Musi dać się wykonać wiele razy, np. CREATE OR REPLACE. Bez zmiany treści jest pomijany.',
    20: 'Widok może więc korzystać z kolumny dodanej w tej samej paczce. Między sobą pliki R__ idą według opisu, więc gdy jeden widok używa drugiego, nazwij je po kolei.',
    21: 'Nowe bazy powstaną z V1, a stara dostanie wpis „V1 już jest” i wykona od razu V2. Sam migrate odmawia pracy na niepustej bazie bez historii, bo nie wie, co w niej jest.',
    22: 'Zwykle Flyway odmówi na niepustej bazie bez historii i to cię ratuje. Z tym ustawieniem zacznie dokładać tabele do cudzej. Zrób baseline raz i wyłącz je.',
    23: 'PostgreSQL obejmuje transakcją także CREATE i ALTER, więc dwa pierwsze polecenia też znikają. Popraw plik i uruchom ponownie. W historii nie zostaje nawet nieudany wpis.',
    24: 'Tam zmiany tabel zatwierdzają się od razu: w naszej próbie po błędzie została tabela z wierszem i wpis success = false. Następny start staje na „Detected failed migration”.',
    25: 'Gdy w pliku jest jedno polecenie, albo się wykonało, albo nie. Przy pięciu trzeba sprawdzać każde. Szczególnie ważne tam, gdzie zmian tabel nie da się cofnąć.',
    26: 'Flyway zakłada blokadę, a po jej zdjęciu reszta widzi, że nic nie zostało. U nas trzy starty naraz wykonały 2, 0 i 0 migracji. W PostgreSQL to blokada doradcza.',
    27: 'Każdy restart zaczyna od nowa i znów nie zdąży, a na MySQL zostają połowy zmian. Długie zmiany uruchom osobno przed wdrożeniem albo jako zadanie w tle.',
    28: 'Program może mieć wtedy konto bez prawa zmiany tabel, a błąd zatrzyma wdrożenie, zanim ruszy nowy kod. Przy małych zmianach start aplikacji też wystarczy.',
    29: 'Daje to też drogę powrotu: po błędzie wracasz do starego programu bez ruszania bazy. Gdy migracja usuwa coś od razu, powrotu nie ma.',
    30: 'W każdej chwili działający program ma wszystko, czego potrzebuje. Tego samego momentu nie ma: kopie wymieniają się po kolei. Sprawdź jeszcze, czy kolumny nie czyta raport.',
    31: 'Stary program pyta o kolumnę, której już nie ma, i dostaje wyjątek, a nie pustą wartość. Stąd droga: dodaj, skopiuj, przełącz, usuń.',
    32: 'Bez tego klient zmieniłby cenę w nowym programie, a stary pokazywałby poprzednią. Zapis do obu kończy się dopiero, gdy nie działa już żadna stara kopia.',
    33: 'Każdy zmieniony wiersz zapisuje się w PostgreSQL od nowa, więc tabela rośnie prawie dwa razy. Rób porcje po kilka tysięcy, każda w osobnej transakcji, z warunkiem „jeszcze niewypełnione”.',
    34: 'Zwykły blokuje zapisy na czas budowy. Ten drugi trwa dłużej, bo czyta tabelę dwa razy, ale sklep działa. IF NOT EXISTS sprawdza tylko nazwę i niczego nie skraca.',
    35: 'Nie mieszaj go z innymi poleceniami. Transakcję wyłączysz też w pliku .sql.conf: executeInTransaction=false. COMMIT w środku pliku rozjechałby się z transakcją Flyway.',
    36: 'Działał bez transakcji, więc nie ma czego cofnąć. Baza nie używa takiego indeksu, ale nadal go poprawia przy zapisach. Usuń go i utwórz ponownie. Pokaże go pg_index: indisvalid = false.',
    37: 'ALTER potrzebuje pełnej blokady, więc czeka na trwający raport. Następne zapytania stają już za nim. Ustaw krótki lock_timeout i ponów próbę, zamiast blokować kolejkę.',
    38: 'Pierwszy krok pilnuje nowych wierszy i trwa chwilę. Drugi sprawdza stare z lżejszą blokadą, więc zapisy działają. Zwykłe ADD CONSTRAINT robi jedno i drugie naraz.',
    39: 'Zmieniona nazwa pola da nową, pustą kolumnę obok starej, a program uzna, że danych nie ma. Kolumn nie usuwa. Do nauki i prototypów wystarcza.',
    40: 'Hibernate tylko sprawdza, czy tabele pasują do klas, a zmienia je wyłącznie Flyway. Przy update byłoby dwóch autorów zmian i jeden by o drugim nie wiedział.',
    41: 'Hibernate może wtedy od razu sprawdzić tabele. Gdy migracja zawiedzie, program nie wstanie i nie przyjmie próśb. To dobrze: stary nadal działa.',
    42: 'Od wersji 10 obsługa wielu baz jest w osobnych bibliotekach, a w samym rdzeniu zostało tylko kilka, np. H2. Dlatego testy na H2 przechodzą, a produkcja nie rusza.',
    43: 'Komunikat brzmi „Found more than one migration with version” i podaje oba pliki. Druga osoba zmienia swój numer na V13. Test migracji w CI wykryje to przed wdrożeniem.',
    44: 'Dwie osoby rzadko trafią w tę samą minutę. Zostaje problem kolejności: starsza data może dotrzeć później. Wtedy potrzebne jest outOfOrder.',
    45: 'Flyway pisze „resolved migration not applied” i staje, bo na nowej bazie kolejność byłaby inna niż na starej. Najprościej nadać pliki nowy numer.',
    46: 'Dwie tabele dodane przez dwie osoby nie przeszkadzają sobie. Gdy obie zmiany ruszają tę samą kolumnę, wynik zależy od kolejności i bazy się rozjadą.',
    47: 'Historia mówi „wykonano V1”, a pliku nie ma, więc Flyway nie może tego sprawdzić. Tabel nie rusza. Bez V1 nie da się też zbudować nowej bazy, więc przywróć go z Git.',
    48: 'Flyway ma do tego migracje bazowe (B__): nowa baza zaczyna od takiego pliku, a stare go pomijają. Można też raz przygotować obraz bazy dla testów.',
    49: 'Dlatego jest domyślnie wyłączone i zgłasza błąd z nazwą flyway.cleanDisabled. Konto programu nie powinno mieć nawet prawa do DROP. Do testów na pustej bazie bywa wygodne.',
    50: 'Wersja 11 odpowiada wprost, że potrzebna jest płatna. Usuniętej kolumny i tak nie odtworzy, bo danych już nie ma. Zwykle pisze się nową migrację w przód.',
    51: 'undo i nowa kolumna odtworzą najwyżej strukturę, a wartości zniknęły. repair zmienia tylko historię. Przed usuwaniem zrób kopię albo poczekaj kilka wdrożeń.',
    52: 'Migracja NOT NULL lub UNIQUE na pustej bazie zawsze się uda, bo nie ma czego sprawdzać. Dane osobowe w kopii wcześniej zamaskuj.',
    53: 'Np. po błędzie H2 zostawia połowę zmian, a PostgreSQL nic, a CONCURRENTLY w H2 w ogóle nie ma. Uruchamiaj migracje na tej samej bazie, np. przez Testcontainers.',
    54: 'spring.flyway.locations może mieć kilka miejsc, inne dla każdego profilu. Produkcja nie widzi wtedy tego folderu, więc testowy klient nigdy tam nie trafi.',
    55: 'Bez niej program nie działa, więc należy do schematu tak jak tabela. Dane klientów nigdy nie powinny być w repozytorium, bo widzi je każdy, kto ma kod.',
    56: 'Usunięcie pliku nic nie da, bo Git pamięta historię, a sam plik trzeba zachować. Konto utwórz osobno, z hasłem podanym przy wdrożeniu. To hasło trzeba już zmienić.',
    57: 'Komunikat to „No value provided for placeholder”. Lepszy błąd niż dziwny napis w danych. Jeśli taki tekst ma zostać dosłownie, wyłącz podstawianie: placeholderReplacement=false.',
    58: 'Kolumnę, indeks i zwykły UPDATE zrobi SQL. Klasa nie powinna używać encji programu, bo te się zmienią, a migracja ma działać za rok tak samo.',
    59: 'W historii suma jest wtedy pusta, więc nie ma czego porównać. Dwie bazy mogą dostać różny wynik i nikt się nie dowie. Możesz zwrócić własną wartość w getChecksum().',
    60: 'Oba trzymają historię w bazie i rozwiązują ten sam problem. Opis w XML da się przełożyć na różne bazy. Ważne, żeby zespół używał jednego.',
    61: 'Błędu w kodzie łatwo się pozbyć następnym wdrożeniem. Usunięte dane nie wrócą same. Flyway sprawdza numery i sumy, a nie to, czy zmiana ma sens.',
    62: 'W naszej próbie ręcznie dodana kolumna przeszła bez słowa. Porównaj strukturę z czystą bazą zbudowaną z migracji. Najlepiej odebrać ludziom prawo do ręcznych zmian.',
    63: 'CREATE INDEX IF NOT EXISTS da ten sam wynik na każdej bazie. Inaczej nowa baza będzie bez indeksu, a powód wolnego działania trudno będzie znaleźć.',
    64: 'Historia i tak pilnuje jednego wykonania. Gdy tabela już jest, ktoś utworzył ją inaczej, a błąd „już istnieje” o tym mówi. Przydaje się po ręcznej poprawce.',
    65: 'Włamanie przez program nie pozwoli wtedy usunąć tabel. spring.flyway.user przyjmie inne konto. Prawo tylko do SELECT to za mało, bo sklep musi zapisywać.',
    66: 'Zmienia się liczba bajtów w każdym wierszu, stąd przepisanie. Robi się to jak zmianę nazwy: nowa kolumna, kopiowanie porcjami, przełączenie. Nowe tabele zakładaj od razu z BIGINT.',
    67: 'Stare wartości na pewno się zmieszczą, więc nie trzeba ich oglądać. W drugą stronę baza musi sprawdzić wszystkie wiersze i może odmówić.',
    68: 'NOT NULL na początku się nie uda, bo stare wiersze są puste. Jeśli stary program jeszcze wstawia wiersze bez tej kolumny, NOT NULL dodaj dopiero w następnym wdrożeniu.',
    69: 'Stary INSERT nie podaje kolumny, więc baza go odrzuci, a odczyt działa dalej. Pomaga DEFAULT albo odłożenie NOT NULL do następnego wdrożenia.',
    70: 'To wykryje powtórzony numer, literówkę w SQL i pole bez kolumny. Drugi, cenniejszy test: baza w wersji z produkcji plus nowe pliki.',
    71: 'Lokalnie często pracujesz na koncie administratora, więc wszystko wolno. Od PostgreSQL 15 zwykłe konto nie tworzy już tabel w schemacie public. Testuj z prawami jak na produkcji.',
    72: 'Kopia nie ma indeksów, uprawnień ani terminu usunięcia, a przy prośbie o skasowanie danych klienta nikt o niej nie pomyśli. Dodaj od razu migrację, która ją sprzątnie.',
    73: 'Plik jest, a wpisu w historii jeszcze nie ma. Nieudana miałaby stan FAILED, a zbyt nowa względem target: ABOVE_TARGET. info() niczego nie wykonuje, więc można je puścić na produkcji.',
    74: 'W naszej próbie migrate wykonał 0 plików i nie zgłosił błędu. Stary program ruszy, jeśli V9 była z nim zgodna. To kolejny powód, by najpierw tylko dodawać.',
    75: 'Przełączenie z powrotem ma działać bez zmiany bazy, bo ta jest jedna. Kolumnę usuniesz dopiero wtedy, gdy stara wersja jest wyłączona na dobre.',
    76: 'Między migracją a wymianą kopii programu mija czas, w którym stary kod trafia na brak kolumny. Pusta kolumna też jest w jego SELECT, więc jej rozmiar nic nie zmienia.',
    77: 'Raport pokaże tysiące zamówień jednego dnia i nikt nie odróżni ich od prawdziwych. Lepiej zostawić NULL albo wziąć datę z innego źródła i opisać, skąd jest.',
    78: 'Za rok PriceService doliczy inny podatek, a nowa baza dostanie inne ceny niż stara. Migracja ma być zamrożona. Skopiuj do niej tyle logiki, ile potrzeba.',
    79: 'Flyway podaje dokładne miejsce i komunikat bazy, np. 23502 i nazwę kolumny. Zacznij od pierwszego błędu, a nie od ostatniego. info() powie tylko, że stan to FAILED.',
    80: 'Kopia, której nikt nie odtworzył, to tylko nadzieja. Czas też się liczy: sześć godzin odtwarzania to sześć godzin bez sklepu. Na tym samym dysku zginie razem z bazą.',
    81: 'Zwykłe dzielenie po średniku przecięłoby funkcję w połowie. Flyway ma dla każdej bazy osobny sposób czytania. Dlatego własne „mini Flyway” szybko się komplikuje.',
    82: 'Sprawdziliśmy na wersji 11: zamiana na CRLF przeszła bez błędu. Dodatkowa spacja w środku wiersza albo nowy komentarz już zmienia sumę i zatrzymuje start.',
    83: 'To tylko ostrzeżenie, więc start się uda, a tabel nie będzie. failOnMissingLocations zamieni brak folderu w błąd. Brak praw dałby od razu wyjątek.',
    84: 'Częsta pomyłka: to dwa zagnieżdżone foldery, db/migration. Edytor pokazuje je tak samo, bo skraca zapis jak przy pakietach. Zajrzyj na dysk.',
    85: 'Podziel na dwa pliki, wtedy między nimi jest commit. Usunięcie wartości z typu ENUM jest jeszcze trudniejsze, więc bywa wygodniejszy tekst z CHECK.',
    86: 'Każdy może być na innej wersji, więc wspólna historia by kłamała. Zaplanuj, co robić, gdy zawiedzie u jednego z nich. Pozostali powinni działać dalej.',
    87: 'Mierz na bazie o podobnym rozmiarze. Pusta baza zawsze pokaże milisekundy. O powodzeniu mówi kolumna success, a o kolejności installed_rank.',
    88: 'Opis trafia do historii w bazie i pomaga przy awarii, gdy nie ma czasu otwierać plików. Kolejność zależy tylko od numeru, a dla plików R__ od opisu.',
    89: 'Komunikat to „Migration description mismatch”. validate porównuje też opis i rodzaj, a nie tylko numer i sumę. Wykonany plik zostaw bez żadnych zmian.',
    90: 'Dodaj, że każdy krok to osobne wdrożenie i że sprawdzisz zgodność obu kolumn. Zwykły ALTER TYPE przepisuje 200 mln wierszy pod pełną blokadą, a wersji CONCURRENTLY nie ma.',
    91: 'Nie trzeba wtedy zmieniać wszystkich naraz: kto pisze po staremu, wypełnia też nową kolumnę. Usuń go na końcu, bo ukryta kopia zaskoczy następną osobę.',
    92: 'Gdy najdłuższa ma 70 znaków, skrócenie do 50 się nie uda i start stanie. Takie pytania zadaj produkcyjnej bazie (tylko odczyt), zanim napiszesz plik.',
    93: 'Dwie historie do tych samych tabel skończą się konfliktem: jeden program zmieni kolumnę, o której drugi nic nie wie. Najlepiej, gdy każdy ma własne tabele.',
    94: 'W Boot 4 sama biblioteka flyway-core nie włącza automatycznej konfiguracji, więc migracje się nie wykonają i nikt nie ostrzeże. Do PostgreSQL dodaj też flyway-database-postgresql.',
    95: 'validate jest lepsze: błąd pojawi się od razu, a nie u klienta. Nikt inny kolumny nie doda, bo Hibernate w tym trybie tylko porównuje.',
    96: 'Każda porcja jest zatwierdzona, więc wypełnione wiersze już nie pasują do warunku, a następne uruchomienie bierze resztę. Nie trzeba pamiętać, gdzie się skończyło.',
    97: 'Samo usunięcie to skasowanie plików, więc trwa chwilę, ale blokada musi poczekać na trwające zapytania. Najpierw zmień nazwę i poczekaj tydzień: jeśli ktoś jej używał, odezwie się błąd.',
    98: 'Pięć pytań na pięć minut, a oszczędza nocne telefony. Każde dotyczy czegoś, czego pusta baza testowa nie pokaże. Nazwę i numer sprawdzi sam Flyway.',
    99: 'Widok można wymienić w całości, bo nie ma własnych danych. Kolumnę z danymi trzeba zmieniać krok po kroku, a ADD COLUMN w pliku R zawiódłby za drugim razem.',
    100: 'Numery dają taki sam wynik wszędzie, a zgodność wstecz daje wdrożenie bez przestoju. Flyway pilnuje kolejności, a nie danych, więc kopia zapasowa nadal jest potrzebna.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć uruchomień Flyway', t: 'Program tworzy w katalogu tymczasowym prawdziwe pliki migracji i uruchamia na nich prawdziwy Flyway. Potrzebne są biblioteki `flyway-core` i `h2`.\n\n1. **Pierwszy start.** Wykonują się trzy pliki. `V10` jest po `V2`, bo numery porównuje się jak liczby. Plik `V3_opis.sql` z jednym podkreśleniem został pominięty. Nie ma błędu, jest tylko krótki wpis `INFO` w logu, który łatwo przeoczyć.\n2. **Drugi start.** Zero migracji. Wszystkie numery są już w historii.\n3. **Ktoś poprawił stary plik.** Suma kontrolna się nie zgadza i start się zatrzymuje. Przywracamy plik.\n4. **Migracja z błędem w połowie.** Plik tworzy tabelę, a potem ma literówkę. H2 zostawia tabelę, a w historii jest wpis `false`. Następny start też odmawia.\n5. **Sprzątanie.** Usuwamy resztki ręcznie, `repair` kasuje nieudany wpis, a poprawiony plik wykonuje się normalnie.\n\nFlyway wypisuje też własny log. Poniżej są tylko linie z naszego programu.\n\nW PostgreSQL punkt 4 wyglądałby łagodniej: cała migracja cofnęłaby się sama.', k: String.raw`import java.sql.*;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;

static Path katalog;
static final String URL = "jdbc:h2:mem:migracje;DB_CLOSE_DELAY=-1";

static void plik(String nazwa, String sql) throws IOException { Files.writeString(katalog.resolve(nazwa), sql); }

static Flyway flyway() {
    return Flyway.configure().dataSource(URL, "sa", "").locations("filesystem:" + katalog).load();
}
static void start(String opis) {
    try {
        System.out.println(opis + ": wykonane " + flyway().migrate().migrationsExecuted);
    } catch (FlywayException e) {
        System.out.println(opis + ": STOP, " + e.getClass().getSimpleName());
    }
}
static List<String> lista(String sql) throws SQLException {
    try (Connection c = DriverManager.getConnection(URL, "sa", ""); Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        List<String> all = new ArrayList<>();
        while (r.next()) all.add(r.getString(1));
        return all;
    }
}
static List<String> historia() throws SQLException {
    return lista("SELECT \"version\" || ' ' || \"success\" FROM \"flyway_schema_history\" WHERE \"version\" IS NOT NULL ORDER BY \"installed_rank\"");
}
static List<String> tabele() throws SQLException {
    return lista("SELECT table_name FROM information_schema.tables WHERE table_schema = 'PUBLIC' AND table_name <> 'flyway_schema_history' ORDER BY 1");
}

katalog = Files.createTempDirectory("migracje");
try {
    String v1 = "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20));";
    plik("V1__utworz_towary.sql", v1);
    plik("V2__dodaj_cene.sql", "ALTER TABLE towary ADD COLUMN cena INT;");
    plik("V10__utworz_klientow.sql", "CREATE TABLE klienci (id INT PRIMARY KEY);");
    plik("V3_opis.sql", "ALTER TABLE towary ADD COLUMN opis VARCHAR(100);");
    start("1. pierwszy start");
    System.out.println("   historia " + historia());
    start("2. drugi start");

    plik("V1__utworz_towary.sql", v1.replace("20", "30"));
    start("3. zmieniony stary plik");
    plik("V1__utworz_towary.sql", v1);

    plik("V11__opinie.sql", "CREATE TABLE opinie (id INT);\nINSERT INTO opinieee VALUES (1);");
    start("4. błąd w połowie");
    System.out.println("   historia " + historia() + ", tabele " + tabele());
    start("   jeszcze raz");

    try (Connection c = DriverManager.getConnection(URL, "sa", ""); Statement s = c.createStatement()) { s.execute("DROP TABLE opinie"); }
    flyway().repair();
    plik("V11__opinie.sql", "CREATE TABLE opinie (id INT);\nINSERT INTO opinie VALUES (1);");
    start("5. po sprzątaniu");
    System.out.println("   historia " + historia());
} finally {
    try (Stream<Path> pliki = Files.list(katalog)) { for (Path p : pliki.toList()) Files.delete(p); }
    Files.delete(katalog);
}
// 1. pierwszy start: wykonane 3
//    historia [1 TRUE, 2 TRUE, 10 TRUE]
// 2. drugi start: wykonane 0
// 3. zmieniony stary plik: STOP, FlywayValidateException
// 4. błąd w połowie: STOP, FlywayMigrateException
//    historia [1 TRUE, 2 TRUE, 10 TRUE, 11 FALSE], tabele [KLIENCI, OPINIE, TOWARY]
//    jeszcze raz: STOP, FlywayValidateException
// 5. po sprzątaniu: wykonane 1
//    historia [1 TRUE, 2 TRUE, 10 TRUE, 11 TRUE]`,
    grafika: { plik: 'kto-dziala-kiedy', svg: ['tabele', { title: 'Zmiana nazwy kolumny: który program kiedy działa', alt: 'Tabela czterech etapów zmiany kolumny imie na nazwa i trzech wersji programu. Na początku działa tylko stary. Po dodaniu kolumny działają stary i przejściowy. Po skopiowaniu danych działają wszystkie. Po usunięciu starej kolumny działa tylko nowy.', note: 'W każdym etapie działają dwie sąsiednie wersje, więc wdrożenie nie zatrzyma sklepu.', tables: [{ name: 'Kolumna imie zmienia się w nazwa', cols: ['po migracji', 'stary', 'przejściowy', 'nowy'], rows: [['V1 jest imie', 'działa', 'błąd', 'błąd'], ['V2 dodana nazwa', 'działa', 'działa', 'błąd'], ['V3 dane skopiowane', 'działa', 'działa', 'działa'], ['V4 usunięte imie', 'błąd', 'błąd', 'działa']], cell: { '0,1': 'ok', '0,2': 'no', '0,3': 'no', '1,1': 'ok', '1,2': 'ok', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'ok', '3,1': 'no', '3,2': 'no', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własny mały Flyway i zmiana bez przestoju', t: 'Najpierw piszemy narzędzie do migracji. Ma kilkadziesiąt linii i robi to samo, co najważniejsza część Flyway. Potem zmieniamy nim nazwę kolumny, a po każdym kroku pytamy trzy wersje programu, czy jeszcze działają.\n\n1. **`Migrator`** zakłada tabelę historii, czyta wykonane numery i dokłada brakujące.\n2. **Suma kontrolna.** Liczymy ją z treści. Gdy wykonany krok ma dziś inną sumę, zatrzymujemy się.\n3. **Stary program** zna tylko `imie`. Działa aż do usunięcia tej kolumny.\n4. **Przejściowy** pisze do obu kolumn, a czyta nową, z zapasem w postaci starej. Działa od kroku 2 do 3.\n5. **Nowy** zna tylko `nazwa`. Po kroku 2 nie zapisze nic, bo `imie` jest wymagane. Ruszy po kroku 3.\n\nKrok 4 wykonaj dopiero, gdy na serwerach nie ma już ani starej, ani przejściowej wersji. Zwykle jest to następne wdrożenie. W prawdziwym projekcie użyj gotowego Flyway: pilnuje też, żeby dwa serwery nie migrowały naraz.', k: String.raw`import java.sql.*;
import java.util.zip.CRC32;

record Migration(int version, String name, String... sql) {
    long checksum() {
        CRC32 crc = new CRC32();
        crc.update(String.join("\n", sql).getBytes(StandardCharsets.UTF_8));
        return crc.getValue();
    }
}

record Migrator(Connection c) {
    int migrate(List<Migration> all) throws SQLException {
        run("CREATE TABLE IF NOT EXISTS historia (numer INT PRIMARY KEY, nazwa VARCHAR(50), suma BIGINT)");
        Map<Integer, Long> done = new HashMap<>();
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT numer, suma FROM historia")) {
            while (r.next()) done.put(r.getInt(1), r.getLong(2));
        }
        int count = 0;
        for (Migration m : all.stream().sorted(Comparator.comparingInt(Migration::version)).toList()) {
            Long old = done.get(m.version());
            if (old != null && old != m.checksum()) throw new IllegalStateException("zmieniony krok " + m.version());
            if (old != null) continue;
            for (String sql : m.sql()) run(sql);
            run("INSERT INTO historia VALUES (?, ?, ?)", m.version(), m.name(), m.checksum());
            count++;
        }
        return count;
    }
    int run(String sql, Object... values) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            return p.executeUpdate();
        }
    }
}

record Program(String name, String insert, String select) {
    String check(Connection c) throws SQLException {         // zapis i odczyt, a potem rollback
        c.setAutoCommit(false);
        try (PreparedStatement p = c.prepareStatement(insert)) {
            for (int i = 1; i <= p.getParameterMetaData().getParameterCount(); i++) p.setString(i, "Olek");
            p.executeUpdate();
            try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(select)) {
                while (r.next()) if (r.getString(1) == null) return "puste imię";
            }
            return "działa";
        } catch (SQLException e) {
            return "błąd " + e.getSQLState();
        } finally {
            c.rollback();
            c.setAutoCommit(true);
        }
    }
}

List<Migration> kroki = List.of(
        new Migration(1, "klienci", "CREATE TABLE klienci (imie VARCHAR(20) NOT NULL)", "INSERT INTO klienci VALUES ('Anna')"),
        new Migration(2, "nowa kolumna", "ALTER TABLE klienci ADD COLUMN nazwa VARCHAR(20)"),
        new Migration(3, "kopia danych", "UPDATE klienci SET nazwa = imie WHERE nazwa IS NULL", "ALTER TABLE klienci ALTER COLUMN imie DROP NOT NULL"),
        new Migration(4, "koniec starej", "ALTER TABLE klienci DROP COLUMN imie"));
List<Program> programy = List.of(
        new Program("stary", "INSERT INTO klienci (imie) VALUES (?)", "SELECT imie FROM klienci"),
        new Program("przejściowy", "INSERT INTO klienci (imie, nazwa) VALUES (?, ?)", "SELECT COALESCE(nazwa, imie) FROM klienci"),
        new Program("nowy", "INSERT INTO klienci (nazwa) VALUES (?)", "SELECT nazwa FROM klienci"));

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:bezprzestoju")) {
    Migrator migrator = new Migrator(c);
    for (int n = 1; n <= kroki.size(); n++) {
        int wykonane = migrator.migrate(kroki.subList(0, n));
        StringJoiner opis = new StringJoiner(", ");
        for (Program p : programy) opis.add(p.name() + " " + p.check(c));
        System.out.println("V" + n + " (nowych " + wykonane + "): " + opis);
    }
    System.out.println("jeszcze raz: nowych " + migrator.migrate(kroki));
    try {
        migrator.migrate(List.of(new Migration(1, "klienci", "CREATE TABLE klienci (imie VARCHAR(99) NOT NULL)")));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}
// V1 (nowych 1): stary działa, przejściowy błąd 42S22, nowy błąd 42S22
// V2 (nowych 1): stary działa, przejściowy działa, nowy błąd 23502
// V3 (nowych 1): stary działa, przejściowy działa, nowy działa
// V4 (nowych 1): stary błąd 42S22, przejściowy błąd 42S22, nowy działa
// jeszcze raz: nowych 0
// zmieniony krok 1` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„Migration checksum mismatch”.** Ktoś zmienił wykonany plik. Przywróć go z repozytorium i dopisz nowy krok.\n- **Migracja się nie wykonała, a błędu nie ma.** W nazwie jest jedno podkreślenie albo plik leży w złym katalogu.\n- **„Detected failed migration”.** Poprzednia próba padła. Posprzątaj resztki, potem `repair`.\n- **Dwa pliki mają numer 7.** Dwie osoby pracowały równolegle. Drugi plik dostaje następny numer.\n- **Podczas wdrożenia stare serwery sypią błędami o kolumnie.** Usunięto ją za wcześnie.\n- **Na teście działa, na produkcji „kolumna nie może być pusta”.** Na teście tabela była pusta.\n- **Start trwa kwadrans.** Migracja przelicza miliony wierszy. Przenieś to do zadania w porcjach.\n- **Sklep stoi podczas zakładania indeksu.** Zwykły `CREATE INDEX` blokuje zapisy.' },
];
