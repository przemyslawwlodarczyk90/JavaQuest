// 10/04 Implementacja DAO na JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz umowę `UserDao`. Teraz zajrzysz do klasy, która wykonuje ją na bazie. Zobaczysz, że prawie każda metoda ma ten sam kształt, i nauczysz się nie pisać go w kółko.\n\nPo tej lekcji będziesz umieć:\n\n- napisać odczyt i zapis, które zawsze zamykają swoje zasoby,\n- zamienić wiersz na obiekt w jednym miejscu,\n- opisać błąd tak, żeby dało się znaleźć jego powód,\n- zdecydować, co zrobić z błędem w środku listy.' },
    2: { t: '- zapytanie ze znakami `?`,\n- wartości wstawiane przez `setString`, `setInt`…,\n- `mapRow`: jeden wiersz zamieniony na jeden obiekt,\n- `try (…)`, które zamyka polecenie i wynik,\n- `catch`, które zamienia `SQLException` na jasny wyjątek.\n\nTo zwykle najdłuższa klasa przy danych i tak ma być: cały SQL zebrał się w jednym miejscu. Długość nie znaczy jednak, że trzeba powtarzać te same linie.' },
    3: { t: 'Foremka jest jedna, a ciasto za każdym razem inne. W DAO foremką jest „przygotuj, wstaw wartości, przejdź po wierszach, zamknij”. Ciastem są zapytanie i sposób zamiany wiersza na obiekt.\n\n`JdbcUserDao` i `JdbcProductDao` różnią się więc tylko nazwami kolumn i typami pól. Zrób foremkę raz, a kolejne DAO napiszesz szybciej i z mniejszą liczbą pomyłek.' },
    4: { t: 'Od pytania do obiektu są cztery kroki. Gdy któryś rzuci `SQLException`, `try (…)` najpierw zamknie wynik i polecenie, a dopiero potem ruszy `catch`. Kolejność w kodzie jest zawsze taka sama: wartości przed wykonaniem, `next()` przed czytaniem:' },
    5: { t: 'Czyta bieżący wiersz i nie woła `next()`, bo o przesuwanie dba metoda, która go używa. Nazwy kolumn są tylko tutaj i w stałej `SELECT`, więc nowa kolumna to zmiana w dwóch miejscach:' },
    6: { t: 'Numer nadaje baza, a metoda oddaje gotowy obiekt. `RETURN_GENERATED_KEYS` prosi sterownik o przywiezienie nadanego numeru razem z odpowiedzią. Bez tej stałej `getGeneratedKeys()` nie miałoby czego oddać. Wynik z numerem też jest `ResultSet`, więc ma własne `try`. Opis w wyjątku jest dla człowieka, a przyczyna `e` niesie kod bazy i ślad stosu:' },
    7: { t: 'Metoda `query(sql, mapper, wartości…)` ma w środku całą powtarzalną część:\n\n1. Przygotowuje polecenie w `try (…)`.\n2. Wstawia wartości po kolei za znaki `?`.\n3. Przechodzi po wierszach i dla każdego woła mapper.\n4. Zamienia `SQLException` na wyjątek programu.\n5. Oddaje listę, pustą, gdy nic nie znaleziono.\n\nNowe zapytanie to wtedy jedna linia.' },
    8: { t: '`UserDao` i `OrderDao` mogą dostać to samo połączenie. Wtedy oba zapisy mieszczą się w jednej transakcji, bo transakcja należy do połączenia, a nie do DAO.\n\nAle jedno połączenie nie jest dla wielu wątków naraz: `rollback()` w jednym cofnąłby zapisy drugiego. Każdy wątek bierze własne, zwykle z puli.' },
    9: { t: '- `JdbcTemplate` i `JdbcClient` w Springu: gotowa foremka, piszesz SQL i mapper.\n- jOOQ i MyBatis: inne sposoby na ten sam kłopot.\n- Raporty i importy: często zwykły SQL nawet obok Hibernate.\n- Sortowanie: `ORDER BY` w zapytaniu zamiast `sort` w Javie, bo baza może użyć indeksu i oddać tylko potrzebną stronę.\n- Nazwa tabeli jako parametr klasy: znak `?` jej nie obsłuży, więc może pochodzić tylko ze stałych w kodzie.' },
    10: { t: '- `saveAll` w pętli: przy błędzie część wierszy zostaje. Zdecyduj, czy to ma być wszystko albo nic, czy raport z odrzuconymi.\n- `mapRow` woła `next()`: gubisz co drugi wiersz.\n- `getInt` na pustej kolumnie: dostajesz 0 zamiast braku wartości.\n- `new DataException("błąd")` bez `e`: nikt nie znajdzie powodu.\n- `finally { connection.close(); }` w DAO: zamykasz cudze połączenie.\n- `SELECT *`: nowa kolumna zmienia wynik bez ostrzeżenia.' },
    11: { t: 'Trzeci adres się powtarza. Dwa pierwsze są już zapisane, a reszty nikt nie spróbował. Wywołujący dostaje wyjątek i nie wie, ile wierszy weszło, więc nie może po prostu powtórzyć całej listy: pierwsze dwa adresy byłyby już zajęte:' },
    12: { t: 'Import z raportem idzie dalej, bo wiersze są od siebie niezależne. Zamówienie z pozycjami cofnij w całości, bo połowa zamówienia to zepsute dane. O tym, który przypadek zachodzi, decyduje usługa, a nie DAO:' },
    13: { t: '- Jedno DAO, dwa zapytania: zwykłe metody z `mapRow`.\n- Kilka DAO: wspólne `query` i `RowMapper`.\n- Setki wierszy do zapisu: jedno polecenie i `addBatch`.\n- Pojedynczy, rzadki zapis: nowe polecenie za każdym razem wystarczy.\n- Projekt ze Springiem: `JdbcClient` zamiast własnych metod.' },
    14: { t: 'Każda metoda DAO na JDBC robi to samo: przygotuj, wstaw, czytaj, zamknij. Kolumny zna tylko `mapRow`. Wyjątek dostaje jasny opis i zachowuje przyczynę. Połączenia DAO nie zamyka i nie zatwierdza, bo należy ono do kogoś wyżej. Przy liście najpierw ustal, co ma się stać z resztą, gdy jeden wiersz zawiedzie: cofnąć wszystko czy zapisać dobre wiersze i wypisać odrzucone.' },
  },
  q: {
    49: 'deleteById() rzuca w H2 albo PostgreSQL wyjątek z kodem 23503. Co to najczęściej znaczy?',
  },
  o: {
    1: { D: 'Łączy wiersze z dwóch tabel w jeden wynik' },
    4: { C: 'Wypisze Olek' },
    12: { A: 'Wypisze false', B: 'Wypisze true', C: 'Wypisze null' },
    15: { D: 'Pięć stałych, po jednej na metodę' },
    16: { C: 'Baza, gdy skończy się ostatnie zapytanie' },
    17: { A: 'Zapytania wykonają się dwa razy szybciej', D: 'Sterownik odmówi drugiemu wątkowi dostępu' },
    18: { B: 'Zastąpić ją strumieniem w każdym DAO osobno' },
    19: { B: 'Bo interfejs z jedną metodą musi mieć throws' },
    20: { A: 'Lambda nie może tworzyć rekordów', C: 'Liczba kolumn w rekordzie jest ograniczona' },
    21: { A: 'Pełne dane klienta, żeby łatwiej go znaleźć', D: 'Treść całego wiersza z tabeli zamówień' },
    22: { D: 'Nie zatwierdzi transakcji' },
    23: { B: 'Gdy tabela nie ma klucza głównego', D: 'Nigdy, bez commit wiersz się nie zapisze' },
    26: { B: 'Oddać ten z mniejszą liczbą sztuk' },
    27: { C: 'W przeglądarce, po pobraniu wszystkich wierszy' },
    29: { C: 'Dodanie DISTINCT do zapytania' },
    30: { D: 'Kompilator nie pozwoli zwrócić null z metody z catch' },
    34: { D: 'Baza odrzuci zapytanie, bo wynik jest za szeroki' },
    36: { C: 'Zwrócenie kodu błędu zamiast obiektu User' },
    38: { A: 'Zestawem gotowych zapytań dla typowych tabel' },
    42: { B: 'Zawsze 20, bo getDouble zaokrągla do całości' },
    43: { B: 'Usunąć komentarze i skrócić nazwy metod', C: 'Zamienić metody na statyczne' },
    44: { C: 'Mapper rzuci wyjątek przy pierwszym wierszu' },
    45: { D: 'Zawsze, bo prywatnej metody nie da się przetestować' },
    46: { B: 'Złej składni w zapytaniu INSERT' },
    47: { B: 'W długości nazw metod i liczbie klas w pakiecie', C: 'W mapperze: rekordy tworzą się powoli', D: 'W commit: trzeba go wołać po każdym odczycie' },
    48: { C: 'Żeby przyspieszyć następne zapytanie SELECT' },
    51: { D: 'Bo SQLException nie ma konstruktora z przyczyną' },
    52: { C: 'Baza zatwierdzi pierwsze 1000 wierszy' },
    54: { B: 'Przy tekście z polskimi znakami' },
    55: { C: 'Podwojenie cudzysłowu w kodzie Javy' },
    56: { C: 'Podwoić go: %%' },
    57: { A: 'Zapisać wiersz jeszcze raz i porównać', D: 'Nadawać kolejne numery w usłudze' },
    59: { D: 'Nic, bo każda metoda potrzebuje własnego mappera' },
    60: { A: 'Średnika po nazwie klasy', B: 'Wywołania e.printStackTrace() przed rzuceniem', C: 'Zamknięcia połączenia' },
    61: { C: 'Nie, bo metoda zamknie je po powrocie', D: 'Tak, ale tylko gdy metoda jest statyczna' },
    62: { A: 'Zapytania ustawią się w kolejce i nic się nie stanie' },
    63: { B: 'Zawsze true, bo UPDATE nie rzucił wyjątku', C: 'Tekst „zaktualizowano”' },
    65: { A: 'PostgreSQL ma błąd, trzeba poczekać na nową wersję', D: 'Trzeba zamienić MERGE na DELETE' },
    66: { B: 'Lista skróci się do osób z adresem' },
    68: { A: 'Kopiuję najlepszą klasę i zmieniam nazwy', C: 'Trzymam gotowe wyniki w pamięci programu' },
    69: { A: 'Zawsze pomijam złe wiersze i idę dalej', C: 'Zawsze usuwam wszystko, co było w tabeli', D: 'Zapisuję listę drugi raz od początku' },
    70: { A: 'Dobry, bo krótki i czytelny' },
    72: { B: 'LocalDate.of(row.getInt("data"))' },
    74: { D: 'O tym, że obie rzeczy są w jednej transakcji' },
    75: { B: 'Działa szybciej, bo Java pomija tworzenie obiektu' },
    76: { A: 'Po liczbie wierszy w pliku loga' },
    77: { A: 'connection.setAutoCommit(false)', C: 'statement.setMaxRows(5)' },
    78: { B: 'Tak, najlepiej w mapRow, dla każdego wiersza osobno', D: 'Nie, bo ponowione zapytanie zawsze da ten sam błąd' },
    79: { B: 'Wczytać listę dwa razy po połowie i skleić ją w pliku', C: 'Zwiększyć pamięć programu i zostawić listę', D: 'Usunąć mapper i oddawać Object[]' },
    82: { D: 'Obiekt User z numerem 0' },
    83: { D: 'Bo pole niestatyczne nie może mieć typu String' },
    85: { D: 'Tak, bo zapis trafił do dziennika bazy' },
    86: { A: 'Pierwszy INSERT zablokował tabelę na resztę połączenia', B: 'Sterownik zamknął polecenie po błędzie' },
    87: { B: 'Wykonało się tylko pierwsze polecenie' },
    90: { B: 'Podzielić na dwa zapytania i połączyć wyniki w Javie', D: 'Wpisać w jednej linii i zawinąć ekran' },
    91: { C: 'Zapytanie odda wszystkie wiersze, bo WHERE zniknie' },
    94: { A: 'Gdy zapytanie ma więcej niż jeden znak ?', D: 'Nigdy, bo mapper musi znać pola DAO' },
    95: { C: 'Osobny wątek do pobierania', D: 'SELECT * zamiast trzech kolumn' },
    96: { A: 'Czy tabela ma klucz główny typu INT' },
    97: { C: 'Bo drugie połączenie czyta szybciej z pamięci' },
    99: { B: 'Co najmniej 30, żeby obsłużyć błędy', D: 'Zero, bo wszystko robi interfejs' },
  },
  w: {
    1: 'mapRow dostaje wynik ustawiony na wierszu i tylko czyta kolumny. O next() dba metoda, która go woła, dlatego ten sam mapRow pasuje do findById i do findAll. Przesuwanie w środku zgubiłoby wiersze.',
    2: 'Pętla stanęła na Annie, a drugie next() od razu przeskoczyło na Olka, więc na listę trafił tylko on. Znika co drugi wiersz. Przy nieparzystej liczbie wierszy byłoby gorzej: ostatni odczyt rzuciłby wyjątek.',
    3: 'getInt() oddaje typ int, który nie umie być pusty, więc NULL zamienia się w 0 i talerz wygląda na darmowy. Użyj getObject("cena", Integer.class), które odda null, albo sprawdź wasNull() zaraz po odczycie.',
    4: 'Na początku wynik stoi przed pierwszym wierszem, nawet gdy wiersz jest tylko jeden. Bez next() nie ma czego czytać i H2 zgłasza „No data is available”. Dlatego w findById zawsze jest if (row.next()).',
    5: 'W wyniku jest kolumna imie, a name to pole rekordu w Javie. H2 odpowiada: „Column "name" not found”. Kompilator nie sprawdza nazw w cudzysłowie, więc pomyłkę wykryje dopiero uruchomienie, najlepiej w teście.',
    6: 'Autocommit zatwierdził „a” i „b” od razu, każde osobno. Trzeci zapis rzucił wyjątek, a że try obejmuje całą pętlę, program z niej wyszedł i „c” nikt nie spróbował. Zostają dwa wiersze.',
    7: 'try jest teraz wewnątrz pętli, więc wyjątek kończy tylko jeden obrót. Odpadła powtórka „a”, a zapisały się a, b i c. Taki układ pasuje do importu, ale pusty catch zamień na listę odrzuconych.',
    8: 'Zapisy czekały na commit(), a wyjątek wysłał program do catch z rollback(). Cofnęły się więc także poprawne „a” i „b”. Tak zapisuj zamówienie z pozycjami: wszystko albo nic.',
    9: 'Blok try z nawiasem woła close() przy wyjściu, także po wyjątku. Zmienna kept nadal wskazuje obiekt, ale polecenie jest zamknięte i kolejne zapytanie rzuci wyjątek. Dlatego nie oddawaj go z metody.',
    10: 'W nawiasie try stoi tylko polecenie, więc tylko ono zostaje zamknięte. Połączenie należy do tego, kto je otworzył, i może obsłużyć następne DAO. Zamykanie działa od połączenia w dół, a nie odwrotnie.',
    11: 'Dwa koty dostały numery 1 i 2, więc Bonifacy ma 3. getGeneratedKeys() oddaje numery z tego jednego INSERT, dlatego pierwszy wiersz wyniku to 3, a nie 1. Bez RETURN_GENERATED_KEYS wynik byłby pusty.',
    12: 'Zapytanie ma jeden znak ?, a nikt nie zawołał setInt(1, …). H2 odpowiada: „Parameter "#1" is not set”. Brak wartości to nie to samo co NULL: gdy chcesz NULL, trzeba go podać przez setNull lub setObject.',
    13: 'getMessage() oddaje opis dla człowieka, a getCause() pierwotny wyjątek, w którym siedzi kod. Oba są dostępne, bo e podano jako drugi argument. Bez niego kod błędu zniknąłby bezpowrotnie.',
    14: 'Nowy wyjątek powstał z samym opisem, więc getCause() oddaje null. To, że rzucono go wewnątrz catch, nie wystarczy: Java nie dołącza przyczyny sama. W logu zostaje „błąd zapisu” i zgadywanka.',
    15: 'Lista kolumn jest wtedy w jednym miejscu, a nowa kolumna to zmiana w stałej i w mapperze. SELECT * wygląda na krótsze, ale przywozi też kolumny, których nikt nie czyta, i zmienia się razem z tabelą.',
    16: 'Właściciel połączenia wie, kiedy praca się skończyła. Gdyby DAO zamknęło je po swojej metodzie, drugie DAO w tej samej operacji dostałoby „The object is already closed”, a transakcja by przepadła.',
    17: 'Transakcja należy do połączenia, a nie do wątku. Gdy pierwszy wątek zapisuje, a drugi woła rollback(), znikają oba zapisy. Sterownik nie musi tego zabronić, więc błąd wychodzi rzadko i losowo. Każdy wątek bierze własne z puli.',
    18: 'Pętla, zamykanie i obsługa błędów są identyczne, zmienia się tylko SQL i mapper, więc to one stają się parametrami. Poprawka trafia od razu do wszystkich DAO. Przy kopiowaniu poprawisz cztery klasy, a piątą pominiesz.',
    19: 'row.getString() deklaruje SQLException, który jest sprawdzany, więc lambda bez throws by się nie skompilowała. Zwykła Function na to nie pozwala. Wyjątek łapie query(), dzięki czemu mapper zostaje krótki.',
    20: 'Numery oznaczają kolejność w SELECT, a nie nazwy. Gdy ktoś zamieni dwie kolumny tekstowe, imię trafi do pola z miastem i nikt nie zgłosi błędu. Nazwa kolumny chroni przed tym. Numery zostaw dla jednej wartości.',
    21: '„Nie odczytano zamówienia nr 58” wskazuje miejsce i dane, więc kłopot da się odtworzyć. Same dane klienta, a tym bardziej hasła, nie powinny trafić do loga, bo czyta go wiele osób i trafia on do kopii.',
    22: 'Numer zna tylko baza i oddaje go przez getGeneratedKeys(). Gdy metoda go zgubi, zostaje zgadywanie. SELECT MAX(id) bywa zdradliwe: między zapisem a pytaniem ktoś mógł dodać swój wiersz i dostaniesz cudzy numer.',
    23: 'Po commit() pierwszego zapisu nie da się już cofnąć, więc błąd w drugim zostawi połowę pracy. Zatwierdza ten, kto zna całość, czyli usługa. Przy autocommit pojedynczy zapis i tak zatwierdza się sam.',
    24: 'Znak ? działa tylko dla wartości, a nazwa tabeli trafia wprost do tekstu SQL. Gdyby pochodziła od użytkownika, mógłby wpisać tam własne polecenie. Stała lista albo enum przepuszcza tylko nazwy, które znasz.',
    25: 'Baza przygotowuje polecenie raz, wiersze jadą paczkami, a zatwierdzenie jest jedno zamiast pięciuset. Najwięcej czasu zabierają podróże przez sieć. Długi tekst z wklejonymi wartościami grozi SQL Injection.',
    26: 'Cichy wybór ukrywa bałagan: klient kupi nie ten produkt, a nikt nie zobaczy błędu. UNIQUE nie dopuści do powtórek. Jeśli dwa produkty mogą mieć tę samą nazwę, metoda powinna oddawać listę.',
    27: 'Baza może użyć indeksu i oddać tylko jedną stronę. Sortowanie w Javie wymaga pobrania wszystkiego, a przy stronicowaniu uporządkuje jedynie bieżącą stronę, więc wynik będzie zły.',
    28: 'Przy równych cenach baza może wybrać dowolny z produktów i za każdym razem inny. Drugi warunek, np. id, rozstrzyga remis zawsze tak samo. LIMIT 4 tylko przesuwa kłopot o jedno miejsce dalej.',
    29: 'PostgreSQL traktuje NULL jak wartość największą, więc przy DESC stoi on na początku. Inne bazy robią odwrotnie, dlatego napisz wprost, gdzie ma być. DISTINCT usuwa powtórki i na kolejność nie wpływa.',
    30: 'Metoda ukryła błąd i oddała null, więc program idzie dalej i wysypuje się w innej klasie jako NullPointerException. Powód został w konsoli, daleko od skutku. Rzuć wyjątek tam, gdzie znasz przyczynę.',
    31: 'Polecenie powstaje razem z DAO i nikt nie wie, kiedy je zamknąć. Do tego dwa wątki nadpisywałyby sobie wartości za znakami ?. Twórz je w metodzie w try. Pule i sterowniki zwykle same pamiętają przygotowane polecenia.',
    32: 'Zamiana na granicy sprawia, że reszta programu widzi tylko enum i kompilator pilnuje literówek. Status.valueOf() rzuci wyjątek przy nieznanej wartości, więc zły wiersz wyjdzie na jaw od razu, a nie na fakturze.',
    33: 'INSERT nie wymienia kolumny, więc baza próbuje wpisać NULL i odmawia kodem 23502. Program sam się o nowej kolumnie nie dowie. Dodaj ją najpierw z wartością domyślną albo bez NOT NULL, a potem zmień kod.',
    34: 'Gwiazdka znaczy „wszystko, co jest teraz w tabeli”, więc nowa kolumna jedzie przez sieć przy każdym odczycie. Mapper czyta po nazwach i niczego nie zgłosi, program tylko zwolni. Wypisuj potrzebne kolumny.',
    35: 'Gdy każde pole ma inną wartość, zamiana dwóch kolumn zmieni wynik i porównanie obiektów to pokaże. Przy samych „x” oba pola są równe także po zamianie, a sprawdzenie „nie null” nie patrzy na treść.',
    36: 'Usługa łapie nazwany typ i nie musi znać java.sql ani numerów, które różnią się między bazami. Komunikat jest jeszcze gorszy, bo H2 tłumaczy go nawet na język systemu. Tak samo robi Spring.',
    37: 'Transakcja żyje na jednym połączeniu, więc rollback() na magazynie nie rusza zamówienia. Jeśli tamto nie jest jeszcze zatwierdzone, można je cofnąć osobno. Prościej podać obu DAO to samo połączenie i cofać razem.',
    38: 'Podajesz SQL, mapper i wartości, a biblioteka otwiera, przechodzi po wierszach, zamyka i zamienia wyjątki. Zapytania nadal piszesz sam, bo JdbcTemplate ich nie wymyśla. Działa z każdą bazą, która ma sterownik JDBC.',
    39: 'Gotowe narzędzie jest sprawdzone, ma dokumentację i zna je nowa osoba w zespole. Własne query() warto napisać, by zrozumieć, co dzieje się w środku, albo gdy w projekcie nie ma Springa.',
    40: 'H2 zgłosi „Invalid value "2" for parameter "parameterIndex"” przy próbie wstawienia nadmiarowej wartości. Kompilator widzi tylko tekst i znaków ? nie liczy. Dlatego każda metoda DAO potrzebuje choć jednego testu z bazą.',
    41: 'Polecenie wolno wykonać wiele razy, zmieniając tylko wartości, więc oszczędzasz 9 999 przygotowań. Sterowniki łagodzą to pamięcią poleceń, ale podróż dla każdego wiersza zostaje. Tę usuwa dopiero addBatch().',
    42: 'double zapisuje liczby dwójkowo i 19.99 nie ma w nim dokładnej postaci. BigDecimal wiernie pokazuje to, co dostał: 19.98999…. Kolumna DECIMAL ma dobrą wartość, psuje ją dopiero getDouble. Użyj getBigDecimal("cena").',
    43: 'Raporty zmieniają się z powodu zarządu, a zapisy z powodu tabeli, więc rozdzielenie zmniejsza liczbę wspólnych poprawek. Skracanie nazw niczego nie rozwiązuje. Wspólne query() przyda się obu klasom.',
    44: 'Przy dwóch kolumnach o tej samej nazwie getInt("id") bierze pierwszą z wyniku, bez ostrzeżenia. Zależy to więc od kolejności w SELECT. Nadaj aliasy: k.id AS klient_id, z.id AS zamowienie_id.',
    45: 'Publiczna stała pozwala użyć tej samej zamiany w raporcie, zamiast ją kopiować. Dopóki korzysta z niej jedno DAO, prywatny jest bezpieczniejszy: możesz go zmienić, nie pytając nikogo. Szybkość jest taka sama.',
    46: 'Liczba wierszy zgadza się nawet wtedy, gdy imię trafiło do kolumny z miastem. Zła składnia lub brak tabeli rzuciłyby wyjątek, więc to test wykryje. Porównaj cały obiekt: rekord ma equals, więc to jedna linia.',
    47: 'Tysiąc podróży po 5 ms to właśnie 5 sekund, a tworzenie rekordów jest przy tym niewidoczne. Jedno zapytanie z IN albo JOIN oszczędzi 999 podróży. Szukaj zawsze najpierw liczby zapytań, a potem ich szybkości.',
    48: 'Połączenie wraca do puli i ktoś dostanie je z wyłączonym autocommit, więc jego zapisy nie zostaną zatwierdzone. Najpierw musi być commit() albo rollback(), bo samo setAutoCommit(true) w trakcie transakcji ją zatwierdza.',
    49: 'Klucz obcy chroni np. zamówienia klienta przed utratą właściciela. Gdyby wiersza nie było, dostałbyś 0 bez wyjątku. Zdecyduj: usunąć zamówienia, odłączyć je czy tylko oznaczyć konto. Odwrotną sytuację, brak rodzica, H2 oznacza 23506.',
    50: 'Długość hasła to zasada firmy, więc jej miejsce jest w usłudze, zanim powstanie skrót. DAO dostaje już sam skrót i nie ma czego mierzyć. Pozostałe czynności dotyczą SQL i wierszy, czyli jego pracy.',
    51: 'SQLException jest sprawdzany, więc każda warstwa musiałaby go łapać lub dopisywać throws, razem z importem java.sql. Niesprawdzany przechodzi sam aż do miejsca, które umie coś z nim zrobić. Szybkość jest ta sama.',
    52: 'Transakcja jest jedna, więc cofa się w całości, także 49 999 dobrych wierszy. Zwykle lepsze są porcje po 1000 z commitem i zapisem, dokąd doszło. Wtedy po błędzie powtarzasz jedną porcję, a nie cały import.',
    53: 'Otwarty wynik trzyma zasoby w sterowniku i bazie, a jeden taki nie przeszkadza. Kłopot przychodzi po setkach wywołań, zwykle pod obciążeniem, więc test tego nie pokaże. try z nawiasem kosztuje jedną linię.',
    54: 'Sterownik zna String, Integer czy LocalDate, ale nie Twój enum. H2 próbuje go zapisać jako obiekt Javy i kończy błędem zamiany danych 22018. Zamień enum na name() przed przekazaniem.',
    55: 'Wartość jedzie do bazy osobno od polecenia, więc apostrof jest zwykłym znakiem. Przy sklejaniu kończyłby napis w SQL i reszta imienia stałaby się błędnym poleceniem. Zmiana danych klienta to nie rozwiązanie.',
    56: 'setString chroni przed wstrzyknięciem SQL, ale LIKE nadal rozumie % jako „cokolwiek”, więc znajdzie za dużo. Poprzedź znak wybranym symbolem i podaj go w ESCAPE. To samo dotyczy znaku _, który oznacza jeden dowolny znak.',
    57: 'getGeneratedKeys() przywozi numer z tej samej operacji, bez drugiego zapytania. MAX(id) może oddać numer kogoś, kto zapisał chwilę później. A findById() potrzebuje numeru, którego właśnie szukasz.',
    58: 'Obiekt powstał z wartości podanych w Javie, a datę wpisała baza. JDBC nie odczytuje wiersza sam. Zrób SELECT po numerze albo podaj nazwy kolumn w prepareStatement: H2 odda wtedy numer i datę razem.',
    59: 'Lista kolumn i pętla są wspólne, a warunki zostają w kodzie DAO. Mapper też jest jeden, bo wynik ma te same kolumny. Warunek jako tekst od użytkownika otwierałby drogę do SQL Injection.',
    60: 'Sam komunikat to napis, więc znika SQLState i ślad z numerem linii, w której powstał błąd. Podaj opis i e: new DataException("Nie zapisano", e). Wypisanie przed rzuceniem dałoby tylko podwójny wpis w logu.',
    61: 'Połączenie z parametru żyje tyle, co jedna operacja, więc DAO może służyć wielu wątkom. Popularny układ to pole DataSource i połączenie brane na czas pracy. Parametr nie zmienia właściciela, więc nikt go sam nie zamknie.',
    62: 'Aplikacja obsługuje prośby w wielu wątkach, a tu wszystkie dzielą jedną transakcję. commit() jednej osoby zatwierdzi połowę pracy drugiej. Dlatego do DAO wstrzykuje się DataSource, a połączenie bierze na czas operacji.',
    63: 'UPDATE dla nieistniejącego numeru nie rzuca wyjątku, tylko zmienia zero wierszy. Bez wyniku nikt się o tym nie dowie i użytkownik zobaczy „zapisano”. boolean mówi to krótko, a resztę zdecyduje usługa.',
    64: 'Formularz trzyma wartości sprzed kilku minut, a update zapisuje je wszystkie. Adres poprawiony w tym czasie przez kogoś innego wróci do starego. Pomaga osobna metoda updatePhone() albo numer wersji w WHERE.',
    65: 'KEY przy MERGE to dodatek H2, więc zielony test na H2 niczego nie mówi o PostgreSQL. Tam użyjesz INSERT … ON CONFLICT. Samo MERGE istnieje w wielu bazach, ale z inną składnią. Testuj na tej bazie, na której pracujesz.',
    66: 'Jedno zapytanie po listę i po jednym na każdą z 500 osób daje 501. Nazywa się to N+1 i na małych danych jest niewidoczne. Mapper powinien tylko czytać wiersz, a adres dołącz przez JOIN.',
    67: 'Lista powstaje przed pętlą, a pętla nie wykonała się ani razu, więc wraca pusta. Wywołujący może od razu po niej przejść. Wyjątek byłby przesadą, bo brak wyników to zwykła odpowiedź.',
    68: 'Pokazujesz, że odróżniasz część stałą od zmiennej: pętla i zamykanie raz, SQL i mapper osobno. Jedna metoda execute(sql) dla wszystkich przeniosłaby SQL do usług. Dopowiedz, że w Springu robi to JdbcClient.',
    69: 'Dobra odpowiedź zaczyna się od pytania, co znaczą dane. Zamówienie bez jednej pozycji jest błędne, więc cofasz całość. Import może pominąć zły wiersz, byle go wypisał. „Zawsze” w takim pytaniu to zwykle pułapka.',
    70: 'Wystarczy wpisać w pole: \' OR \'1\'=\'1 i warunek jest prawdziwy dla każdego wiersza. W naszej próbie zapytanie oddało całą tabelę. Zmiana cudzysłowów nic nie da, a LIMIT 1 nadal wpuści napastnika na pierwsze konto.',
    71: 'int mieści trochę ponad 2 miliardy. H2 nie obcina wartości po cichu, tylko zgłasza „Numeric value out of range”, kod 22003. Użyj getLong i pola typu long. Kłopot pojawia się zwykle dopiero, gdy numery urosną.',
    72: 'Prosisz sterownik o konkretny typ i dostajesz gotowy LocalDate, a dla pustej wartości null. Wycinanie z tekstu zależy od formatu, a Timestamp dokłada godzinę, której w kolumnie DATE nie ma.',
    73: 'INSERT, który nie wymienia id, zostawia numer bazie, więc powstanie drugi wiersz z tymi samymi danymi. Numer w obiekcie nie ma tu znaczenia. Do zmiany istniejącego służy update() z WHERE id = ?.',
    74: 'Mail nie jest zapisem i nie da się go cofnąć przez rollback(), więc nie może udawać części transakcji. Nazwa z „And” to przydatny sygnał. Wysyłka należy do usługi, i to po zatwierdzeniu.',
    75: 'Metoda dostaje wszystko w parametrach i niczego nie pamięta, więc może jej używać każde DAO. Połączenie nadal należy do wywołującego: metoda zamyka tylko swoje polecenie i wynik. Zysku na szybkości nie zauważysz.',
    76: 'Opis mówi, co się nie udało, a ślad stosu pokazuje klasę i linię, także dla przyczyny. „Nie odczytano zamówienia nr 58” prowadzi wprost do metody, a „Błąd SQL” pasuje do każdej z nich.',
    77: 'Po pięciu sekundach sterownik przerwie zapytanie i rzuci wyjątek, w H2 z kodem 57014. Możesz wtedy oddać połączenie i odpowiedzieć użytkownikowi. setMaxRows ogranicza wynik, a nie czas. Potem poszukaj brakującego indeksu.',
    78: 'Powtórka pomaga przy błędach chwilowych, np. zakleszczeniu, ale 23505 zawsze wróci. Po zakleszczeniu trzeba powtórzyć całą transakcję, a jej granice zna usługa. DAO widzi tylko jedno polecenie.',
    79: 'Pięć milionów obiektów naraz może nie zmieścić się w pamięci. Metoda forEach(sql, mapper, consumer) oddaje wiersz od razu do pliku i zapomina. fetchSize mówi sterownikowi, ile wierszy przywozić na raz.',
    80: 'Program przywozi całą tabelę, tworzy obiekty i wyrzuca je, żeby poznać jedną liczbę. SELECT COUNT(*) liczy w bazie i przesyła tylko wynik. Na 20 wierszach w teście różnicy nie widać, na milionie bardzo.',
    81: 'getObject z klasą oddaje null dla pustej ceny. getInt zamieni ją na 0, także z dodanym zerem. Rzutowanie (int) rzuci NullPointerException, bo null nie da się zamienić na int. Pole rekordu też musi być typu Integer.',
    82: 'Usługa złapie ten jeden typ i odpowie „adres zajęty”, a inne błędy puści dalej. Optional.empty() i false wyglądają tak samo dla każdego powodu, więc usługa musiałaby zgadywać.',
    83: 'private ukrywa SQL przed resztą, static daje jeden egzemplarz dla klasy, a final nie pozwala go podmienić. Tekst zapytania to szczegół DAO. Gdy stanie się publiczny, ktoś zacznie go doklejać u siebie.',
    84: 'setInt przyjmuje int, a "Lublin" to String, więc pomyłkę widać przed uruchomieniem. Wspólna metoda z setObject przyjmuje wszystko i takich pomyłek nie wyłapie. To cena wygody, dlatego potrzebny jest test z bazą.',
    85: 'Zapis był widoczny tylko dla tego połączenia. Gdy ono znika bez commit(), baza cofa zmiany. To zaleta: po awarii w połowie pracy nie zostają zepsute dane. Dziennik bazy służy właśnie do takiego cofania.',
    86: 'PostgreSQL po błędzie odrzuca kolejne polecenia: „current transaction is aborted”. Trzeba wrócić do savepoint ustawionego przed wierszem albo zatwierdzać osobno. H2 pozwala iść dalej, więc test tam przejdzie i uśpi czujność.',
    87: 'Tablica ma tyle elementów, ile poleceń, a każdy mówi, ile wierszy zmieniło jego polecenie. Numery wierszy oddaje getGeneratedKeys(). Czasem zobaczysz −2: udało się, ale liczba jest nieznana, a −3 to nieudane polecenie.',
    88: 'Użytkownik bez ról albo role bez użytkownika to zepsute dane, więc oba zapisy muszą się udać razem. Granicę ustawia ten, kto widzi całość, czyli usługa. Osobna transakcja dla roli zostawi połowę listy.',
    89: 'Dziedziczenie daje krótki zapis, ale klasa może mieć tylko jedną bazową. Obiekt w polu można podmienić w teście i połączyć z innymi. Oba sposoby są poprawne, najważniejsze, by pętla była w jednym miejscu.',
    90: 'Blok tekstu zachowuje podział na linie i nie wymaga plusów ani \\n. Zapytanie skopiujesz wprost do konsoli bazy i sprawdzisz. Przy sklejaniu 40 napisów łatwo zgubić spację między słowami.',
    91: 'Java łączy napisy bez dodawania spacji, więc baza widzi „klienciWHERE”. H2 szuka wtedy tabeli o takiej nazwie i zgłasza, że jej nie ma, co myli przy szukaniu powodu. Zostaw spację na końcu stałej albo użyj bloku tekstu.',
    92: 'Wszystkie zapytania przechodzą przez query, a zapisy przez run, więc zamianę wyjątków poprawiasz tylko tam. Gdy każda metoda ma własny catch, trzeba przejrzeć je wszystkie i łatwo jedną pominąć.',
    93: 'Wyjątek z mappera wychodzi z pętli, więc nie wróci nawet to, co już przeczytano. Podaj numer w opisie, a zły wiersz znajdziesz od razu. Jeśli puste ceny są dozwolone, zmień typ pola zamiast rzucać.',
    94: 'Krótka lambda obok zapytania czyta się najłatwiej, bo widać kolumny i pola razem. Osobny plik opłaca się przy długiej zamianie albo gdy używa jej kilka klas. Mapper dostaje wiersz w parametrze, więc pól DAO nie potrzebuje.',
    95: 'Baza odda 20 wierszy zamiast 200 000, więc spada czas, sieć i pamięć. Potrzebne jest też stałe sortowanie, inaczej ta sama osoba pojawi się na dwóch stronach. Osobny wątek pobierałby tyle samo danych.',
    96: 'Na tym samym połączeniu niezatwierdzone wiersze widać, więc test przechodzi. Inne połączenie ich nie zobaczy, a po zamknięciu programu znikną. W naszej próbie własne połączenie widziało 1 wiersz, a obce 0.',
    97: 'Własne połączenie widzi też to, czego jeszcze nie zatwierdziło, więc test przejdzie bez commit(). Drugie widzi tylko zatwierdzone dane, jak każdy inny program. Tak wykryjesz brak zatwierdzenia przed wdrożeniem.',
    98: 'Najpierw powstaje polecenie, potem wartości, dopiero wtedy zapytanie rusza. Wynik stoi przed pierwszym wierszem, więc next() musi być przed mapRow. Kolejność wynika z tego, co jest potrzebne w następnym kroku.',
    99: 'Zostaje tylko to, co naprawdę inne: zapytanie i wartości. Obsługa błędów, pętla i zamykanie są w query i run. Jeśli metoda nadal ma 30 linii, zwykle siedzi w niej zasada, która należy do usługi.',
    100: 'Pętla, zamykanie i zamiana wyjątków mieszkają w jednym miejscu, a nazwy kolumn w mapperze. Połączenie i commit należą do tego, kto prowadzi całą operację. mapRow zajmuje się jednym wierszem, nie całym wynikiem.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć adresów, trzy sposoby', t: 'Zapisujemy listę pięciu adresów, a trzeci z nich już jest w bazie. Startujemy za każdym razem z jednym wierszem.\n\n1. **Zwykła pętla.** Wchodzą dwa adresy, trzeci rzuca wyjątek, a dwóch ostatnich nikt nie próbuje. W tabeli są trzy wiersze. Druga próba z tą samą listą padnie już na pierwszym.\n2. **Transakcja.** Po błędzie wszystko się cofa. W tabeli jest znowu jeden wiersz i listę można poprawić i wysłać jeszcze raz.\n3. **Raport.** Każdy adres osobno, zły trafia na listę. W tabeli jest pięć wierszy, a my wiemy, kogo brakuje.\n\nŻaden sposób nie jest najlepszy zawsze. Zły jest tylko pierwszy, bo zostawia stan, którego nikt nie wybrał.\n\nNa końcu zobacz dwie drobne pomyłki w odczycie. `mapRow`, które samo woła `next()`, gubi co drugi wiersz, a przy nieparzystej liczbie wierszy kończy się wyjątkiem.', k: String.raw`import java.sql.*;

static class DataException extends RuntimeException { DataException(String m, Throwable c) { super(m, c); } }

static void save(Connection c, String email) {
    try (PreparedStatement p = c.prepareStatement("INSERT INTO uzytkownicy VALUES (?)")) {
        p.setString(1, email);
        p.executeUpdate();
    } catch (SQLException e) {
        throw new DataException("Nie zapisano " + email, e);
    }
}

static int ile(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM uzytkownicy")) {
        r.next();
        return r.getInt(1);
    }
}

static void odNowa(Connection c) throws SQLException {
    try (Statement s = c.createStatement()) { s.execute("DELETE FROM uzytkownicy"); }
    save(c, "c@x.pl");
}

static String zlyMapRow(ResultSet r) throws SQLException {
    r.next();                                                // tego tu być nie powinno
    return r.getString(1);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:lista"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uzytkownicy (email VARCHAR(50) PRIMARY KEY)");
    List<String> lista = List.of("a@x.pl", "b@x.pl", "c@x.pl", "d@x.pl", "e@x.pl");

    odNowa(c);
    try {
        for (String e : lista) save(c, e);
    } catch (DataException e) {
        System.out.println("pętla: " + e.getMessage() + ", w tabeli " + ile(c));
    }

    odNowa(c);
    c.setAutoCommit(false);
    try {
        for (String e : lista) save(c, e);
        c.commit();
    } catch (DataException e) {
        c.rollback();
        System.out.println("transakcja: " + e.getMessage() + ", w tabeli " + ile(c));
    } finally {
        c.setAutoCommit(true);
    }

    odNowa(c);
    List<String> odrzucone = new ArrayList<>();
    for (String e : lista) {
        try { save(c, e); } catch (DataException x) { odrzucone.add(e); }
    }
    System.out.println("raport: odrzucone " + odrzucone + ", w tabeli " + ile(c));

    List<String> przeczytane = new ArrayList<>();
    try (ResultSet r = s.executeQuery("SELECT email FROM uzytkownicy ORDER BY email")) {
        while (r.next()) przeczytane.add(zlyMapRow(r));
    } catch (SQLException e) {
        System.out.println("zły mapRow: " + przeczytane + ", potem błąd " + e.getSQLState());
    }
}
// pętla: Nie zapisano c@x.pl, w tabeli 3
// transakcja: Nie zapisano c@x.pl, w tabeli 1
// raport: odrzucone [c@x.pl], w tabeli 5
// zły mapRow: [b@x.pl, d@x.pl], potem błąd 02000`,
    grafika: { plik: 'piec-adresow', svg: ['tabele', { title: 'Lista pięciu adresów, trzeci zajęty', alt: 'Porównanie trzech sposobów zapisu listy. Zwykła pętla zapisuje a i b, a dalszych nie próbuje. Transakcja nie zostawia żadnego. Raport zapisuje cztery i wymienia odrzucony adres.', note: 'Powiązane dane: transakcja. Niezależne wiersze: raport. Sama pętla: nigdy.', tables: [{ name: 'Co zostaje w tabeli', cols: ['adres', 'sama pętla', 'transakcja', 'raport'], rows: [['a@x.pl', 'zapisany', 'cofnięty', 'zapisany'], ['b@x.pl', 'zapisany', 'cofnięty', 'zapisany'], ['c@x.pl', 'błąd', 'błąd', 'odrzucony'], ['d@x.pl', 'nie próbowano', 'nie próbowano', 'zapisany'], ['e@x.pl', 'nie próbowano', 'nie próbowano', 'zapisany']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no', '4,1': 'no', '0,2': 'net', '1,2': 'net', '2,2': 'no', '0,3': 'ok', '1,3': 'ok', '2,3': 'host', '3,3': 'ok', '4,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dwa DAO z jednej foremki', t: 'Powtarzalna część trafia do klasy `Db`. Oba DAO mają już tylko SQL i zamianę wiersza.\n\n1. **`query`** zamyka zasoby, wstawia wartości i zbiera wiersze. **`insert`** oddaje numer z bazy. Obie zamieniają `SQLException` na `DataException` i dołączają treść zapytania.\n2. **Wartości nie trafiają do opisu błędu.** Mogą być wśród nich hasła albo adresy. Samo zapytanie ze znakami `?` jest bezpieczne.\n3. **`JdbcUserDao` i `JdbcOrderDao`** wyglądają prawie tak samo. Różnią się kolumnami i typami.\n4. **Wspólne połączenie** pozwala objąć oba zapisy jedną transakcją. Trzecie zamówienie ma kwotę ujemną, więc znika razem z użytkownikiem.\n5. **Pusty opis** czytamy jako `null`, a kwotę jako `BigDecimal`.\n\nNa końcu widać przyczynę: nasz opis po polsku, a w środku kod bazy. Kod 23513 znaczy, że wartość nie spełnia warunku `CHECK`.', k: String.raw`import java.sql.*;

static class DataException extends RuntimeException { DataException(String m, Throwable c) { super(m, c); } }
interface RowMapper<T> { T map(ResultSet row) throws SQLException; }

record Db(Connection connection) {
    private static void fill(PreparedStatement p, Object[] values) throws SQLException {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
    }
    <T> List<T> query(String sql, RowMapper<T> mapper, Object... values) {
        try (PreparedStatement p = connection.prepareStatement(sql)) {
            fill(p, values);
            try (ResultSet row = p.executeQuery()) {
                List<T> result = new ArrayList<>();
                while (row.next()) result.add(mapper.map(row));
                return result;
            }
        } catch (SQLException e) {
            throw new DataException("Nie udało się: " + sql, e);
        }
    }
    int insert(String sql, Object... values) {
        try (PreparedStatement p = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            fill(p, values);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return keys.getInt(1); }
        } catch (SQLException e) {
            throw new DataException("Nie udało się: " + sql, e);
        }
    }
}

record User(int id, String email) { }
record Order(int id, int userId, BigDecimal amount, String note) { }

record JdbcUserDao(Db db) {
    private static final String SELECT = "SELECT id, email FROM uzytkownicy";
    private static User mapRow(ResultSet row) throws SQLException { return new User(row.getInt("id"), row.getString("email")); }

    User save(String email) { return new User(db.insert("INSERT INTO uzytkownicy (email) VALUES (?)", email), email); }
    List<User> findAll() { return db.query(SELECT + " ORDER BY email", row -> mapRow(row)); }
    Optional<User> findByEmail(String email) {
        return db.query(SELECT + " WHERE email = ?", row -> mapRow(row), email).stream().findFirst();
    }
}

record JdbcOrderDao(Db db) {
    private static Order mapRow(ResultSet row) throws SQLException {
        return new Order(row.getInt("id"), row.getInt("uzytkownik"), row.getBigDecimal("kwota"), row.getString("opis"));
    }
    int save(int userId, String amount, String note) {
        return db.insert("INSERT INTO zamowienia (uzytkownik, kwota, opis) VALUES (?, ?, ?)", userId, new BigDecimal(amount), note);
    }
    List<Order> findByUser(int userId) {
        return db.query("SELECT id, uzytkownik, kwota, opis FROM zamowienia WHERE uzytkownik = ? ORDER BY id", row -> mapRow(row), userId);
    }
}

static void naraz(Connection c, Runnable praca) throws SQLException {
    c.setAutoCommit(false);
    try {
        praca.run();
        c.commit();
    } catch (RuntimeException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:foremka")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE uzytkownicy (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(50) UNIQUE)");
        s.execute("CREATE TABLE zamowienia (id INT AUTO_INCREMENT PRIMARY KEY, uzytkownik INT REFERENCES uzytkownicy, "
                + "kwota DECIMAL(10, 2) CHECK (kwota > 0), opis VARCHAR(50))");
    }
    Db db = new Db(c);
    JdbcUserDao users = new JdbcUserDao(db);
    JdbcOrderDao orders = new JdbcOrderDao(db);

    naraz(c, () -> {
        User olek = users.save("olek@x.pl");
        orders.save(olek.id(), "19.90", "na prezent");
        orders.save(olek.id(), "5", null);
    });
    try {
        naraz(c, () -> {
            User anna = users.save("anna@x.pl");
            orders.save(anna.id(), "-1", null);
        });
    } catch (DataException e) {
        System.out.println(e.getMessage());
        System.out.println("przyczyna: " + ((SQLException) e.getCause()).getSQLState());
    }
    System.out.println(users.findAll());
    System.out.println("Anna: " + users.findByEmail("anna@x.pl"));
    for (Order o : orders.findByUser(1)) System.out.println(o);
}
// Nie udało się: INSERT INTO zamowienia (uzytkownik, kwota, opis) VALUES (?, ?, ?)
// przyczyna: 23513
// [User[id=1, email=olek@x.pl]]
// Anna: Optional.empty
// Order[id=1, userId=1, amount=19.90, note=na prezent]
// Order[id=2, userId=1, amount=5.00, note=null]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Brakuje co drugiego wiersza.** `mapRow` samo woła `next()`.\n- **`No data is available` w H2 (po polsku „Dane nie są dostępne”).** Czytasz wiersz bez wcześniejszego `next()` albo już za ostatnim.\n- **Po błędzie w tabeli jest połowa listy.** Pętla bez transakcji i bez raportu.\n- **W logu widać tylko „błąd zapisu”.** Wyjątek nie dostał przyczyny jako drugiego argumentu.\n- **Drugie DAO dostaje „połączenie zamknięte”.** Pierwsze zamknęło cudze połączenie.\n- **Przy wielu użytkownikach znikają czyjeś zmiany.** Wątki dzielą jedno połączenie i jeden cofa pracę drugiego.\n- **`getGeneratedKeys()` nic nie oddaje.** Zabrakło `RETURN_GENERATED_KEYS` przy `prepareStatement`.\n- **Każde nowe DAO ma 200 linii.** Powtarzasz pętlę i zamykanie. Przenieś je do wspólnej metody.' },
];
