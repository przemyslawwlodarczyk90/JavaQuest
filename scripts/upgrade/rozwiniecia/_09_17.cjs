// 09/17 mapowanie ResultSet na obiekty: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Baza oddaje wiersze i kolumny. Reszta programu chce obiektów: książki z tytułem i ceną. Ktoś musi jedno zamienić w drugie. W tej lekcji zrobisz to raz, w jednym miejscu, i nie dasz się oszukać pustym wartościom.\n\nPo tej lekcji będziesz umieć:\n\n- napisać metodę, która z jednego wiersza robi jeden obiekt,\n- użyć tej samej pętli dla dowolnego typu,\n- złożyć autora z jego książkami po `JOIN`,\n- rozpoznać problem N+1 i go usunąć.' },
    2: { t: '- Kolumna staje się polem.\n- Typ z bazy staje się typem Javy.\n- Jeden wiersz staje się jednym obiektem.\n\nTa zamiana nazywa się mapowaniem. Piszesz ją jako metodę, która dostaje bieżący wiersz i oddaje gotowy obiekt. Używa jej szukanie po numerze, lista i wyszukiwarka, więc nowa kolumna to poprawka w jednym miejscu.\n\nKompilator nie zna tabeli. Literówka w nazwie kolumny wyjdzie dopiero przy odczycie pierwszego wiersza, dlatego mapowanie potrzebuje testu z danymi.' },
    3: { t: 'Przychodzi karton z częściami krzesła i kartką „noga, noga, siedzisko”. Jedna osoba składa krzesło i stawia je w pokoju. Domownicy siadają i nie zaglądają do kartonu. Karton to `ResultSet`, składający to metoda mapująca, a krzesło to Twój obiekt. Gdy zmieni się opakowanie, uczy się go tylko jedna osoba.' },
    4: { t: 'Zwróć uwagę na pustą liczbę stron. Typ `int` nie umie być pusty, więc `getInt()` zamieni brak danych w zero. `getObject` z klasą `Integer` odda uczciwe `null`:' },
    5: { t: 'Nie woła `next()` i nie ma pętli. Tylko czyta to, na czym stoi. Dzięki temu działa tak samo dla jednego wiersza i dla stu. Nieważne też, czy kolumny pochodzą z tabeli, z `JOIN` czy z obliczenia. Gdy liczba jest wymagana, a w wierszu jej brakuje, rzuć tu wyjątek z numerem wiersza:' },
    6: { t: 'Zapytanie i sposób składania podajesz z zewnątrz, więc pętlę piszesz raz. Własny interfejs jest potrzebny, bo zwykłe `Function` nie pozwala rzucić `SQLException`.\n\nTak samo powstaje `queryOne` dla jednego wyniku: zero wierszy daje `Optional.empty()`, a dwa wiersze powinny dać wyjątek, bo założenie było błędne:' },
    7: { t: 'Po `JOIN` autor powtarza się w każdym wierszu. Trzeba go złożyć raz. Mapa pamięta autorów po numerze: gdy numer jest znany, dodajesz tylko książkę. `LinkedHashMap` zachowa kolejność z `ORDER BY`:' },
    8: { t: 'Obie tabele mają kolumnę `id`. `getInt("id")` odda pierwszą z nich, bez żadnego ostrzeżenia. Nadaj nazwy: `SELECT a.id AS autor_id, k.id AS ksiazka_id`. To samo zrób dla obliczeń: `COUNT(*) AS ile`, bo inaczej nazwę wymyśli baza.\n\nPrzy `LEFT JOIN` autor bez książek ma po prawej same puste wartości, nawet w kolumnach z `NOT NULL`. Reguła dotyczy tabeli, a nie wyniku zapytania. Sprawdź numer książki, zanim ją dodasz do listy.' },
    9: { t: '- Każda klasa, która czyta z bazy przez JDBC.\n- Spring: `RowMapper` i `jdbcTemplate.query(…)`.\n- Hibernate robi to za Ciebie, ale według tych samych zasad.\n- Lista na stronie i strona szczegółów: dwa obiekty i dwa sposoby składania dla tej samej tabeli.\n- Pliki CSV: wiersz też staje się obiektem.' },
    10: { t: '- `getInt()` dla pustej wartości daje 0, a `getBoolean()` daje `false`.\n- `wasNull()` pytaj zaraz po odczycie tej kolumny.\n- Zapytanie w środku mapowania: 100 książek to 101 zapytań.\n- `SELECT *` z numerami kolumn psuje się po dodaniu kolumny.\n- `double` dla pieniędzy gubi grosze.\n- Stare wiersze bywają puste tam, gdzie się tego nie spodziewasz. Lepiej rzucić wyjątek z numerem wiersza niż wpuścić fałszywe zero.' },
    11: { t: 'Działa dla trzech książek, a przy tysiącu strona ładuje się minutę. Na Twoim komputerze tego nie widać, bo danych jest mało, a baza stoi obok. Ten błąd nazywa się N+1: jedno zapytanie po listę i po jednym na każdy jej element:' },
    12: { t: 'Baza łączy tabele, a Ty składasz gotowy wiersz. Jest jedno zapytanie, niezależnie od liczby książek. Mały rekord `BookView` ma tylko to, co widać na stronie. Gdy `JOIN` mnożyłby wiersze, np. przez tagi, zrób drugie zapytanie z `IN` po tagi dla całej strony. Dwa zapytania to nadal nie sto jeden:' },
    13: { t: '- Pieniądze: `BigDecimal`.\n- Data: `getObject(…, LocalDate.class)`.\n- Chwila z godziną: `LocalDateTime`, a ze strefą `OffsetDateTime`.\n- Duże numery (`BIGINT`): `long`. `getInt()` rzuci wyjątek, gdy liczba się nie zmieści.\n- Liczba, której może nie być: `Integer` przez `getObject`.\n- Stan z kilku wartości: `enum`, zapisany w bazie jako nazwa.\n- Lista na stronie: osobny, mniejszy obiekt zamiast całego.' },
    14: { t: 'Jedna metoda zamienia jeden wiersz w jeden obiekt. Pętlę pisz raz i podawaj jej sposób składania. Pustą liczbę czytaj przez `getObject`. Przy `JOIN` nadawaj aliasy, a powtarzającego się rodzica zbieraj w mapie. Nie pytaj bazy w środku pętli. Do testu daj wiersz z samymi różnymi wartościami i drugi z pustymi.' },
  },
  o: {
    1: { C: 'Na połączeniu dwóch tabel w jedną' },
    74: { B: 'Rok urodzenia policzony z wieku', C: 'Wiek zapisany jako tekst z jednostką' },
    78: { A: 'Wczytanie wszystkiego jeszcze raz', B: 'Większa wartość setFetchSize()', C: 'Zamiana nazw kolumn na numery' },
    93: { C: 'Sprawdzić liczbę obiektów na liście' },
  },
  w: {
    1: 'Kolumny stają się polami, a typy SQL typami Javy. Reszta programu nie musi już znać ResultSet ani nazw kolumn. Zapis obiektu do bazy to droga w drugą stronę i osobne polecenie.',
    2: 'Dzięki temu ta sama metoda działa dla jednego wiersza i dla stu. next() w środku pomijałoby co drugi wiersz. Pierwszy wiersz też nie jest gotowy od razu, kursor stoi przed nim.',
    3: 'findById, findAll i wyszukiwarka użyją tej samej metody. Kopie prędzej czy później zaczną się różnić, bo ktoś poprawi dwie z trzech. Na szybkość zapytania ani na zamykanie to nie wpływa.',
    4: 'int nie może być pusty, więc getInt() dla NULL oddaje 0 i nie zgłasza błędu. Tak rodzą się książki o zerowej liczbie stron, które potem zaniżają średnią.',
    5: 'getObject z klasą Integer umie oddać brak wartości. Pole w obiekcie też musi być typu Integer, bo wpisanie null do int skończy się wyjątkiem NullPointerException.',
    6: 'wasNull() pyta o ostatni odczyt, a ostatni był tytuł „Potop”, który nie jest pusty. Liczba stron była pusta, ale to już nieważne. Pytaj zaraz po kolumnie, której dotyczy.',
    7: 'Kolumna nazywa się tytul, a kompilator nie zna tabeli. Błąd wychodzi dopiero przy odczycie wiersza, więc test z pustą tabelą go nie znajdzie. Do testu wstaw choć jeden wiersz.',
    8: 'Kursor zaczyna przed pierwszym wierszem, nawet gdy wynik ma tylko jeden. Najpierw next(), potem odczyt. Zwykle robi to warunek if (rows.next()) albo pętla while.',
    9: 'Obie tabele mają kolumnę id, a getInt("id") bierze pierwszą z lewej, czyli autora. Nie ma ostrzeżenia, więc książka dostaje cudzy numer. Nadaj aliasy, np. autor_id i ksiazka_id.',
    10: 'Alias rozróżnia dwie kolumny id i nie ma wątpliwości, o którą chodzi. Wynik nie zależy już od kolejności w SELECT, więc przestawienie kolumn niczego nie zepsuje.',
    11: 'COUNT(*) liczy wiersze, a są dwa, także ten z pustą liczbą stron. Alias „ile” staje się nazwą kolumny, więc obliczenia mapuje się tak samo jak zwykłe pola.',
    12: 'COUNT(strony) pomija puste wartości, więc liczy tylko Lalkę. COUNT(*) dałoby 2. Różnica jednego znaku w nawiasie odpowiada na inne pytanie: ile jest książek albo ile ma podaną liczbę stron.',
    13: 'Suma z zera wierszy to NULL, a nie zero, bo nie było czego dodawać. getInt() pokazałoby tu 0 i ukryło różnicę. COALESCE(SUM(…), 0) w SQL da prawdziwe zero.',
    14: 'Wielkość liter w nazwie kolumny nie ma dla JDBC znaczenia. Liczy się sama nazwa albo alias. W kodzie i tak trzymaj się jednego zapisu, bo łatwiej go wyszukać.',
    15: 'Ktoś zawołał next() w warunku i drugi raz w środku. Drugi wiersz został przeczytany i pominięty, a po nim już nic nie było. Przy stu wierszach zginęłaby po cichu połowa.',
    16: 'double nie zapisze dokładnie 0,1, tak jak ułamek 1/3 nie ma końca w zapisie dziesiętnym. Drobne błędy się zbierają. Dla pieniędzy czytaj getBigDecimal().',
    17: 'LocalDate to sama data, bez godziny i strefy, wypisywana jako rok-miesiąc-dzień. getObject z klasą omija stare java.sql.Date, które potrafi przesunąć dzień przy zmianie strefy.',
    18: '„Lalka” to nie liczba. Sterownik spróbuje zamiany tylko wtedy, gdy tekst wygląda jak liczba, np. „680”. Zero dostałbyś dla pustej wartości, a nie dla złego tekstu.',
    19: 'getBoolean() dla NULL daje false. „Nie wiemy, czy się zgodził” zamieniło się w „nie zgodził się”, a to nie to samo. getObject z klasą Boolean odda null.',
    20: 'Wtedy widać, że danych nie ma, a średnia nie będzie liczona z fałszywych zer. Samo int nie przyjmie null. Zamiana kolumny na VARCHAR popsułaby liczenie w bazie.',
    21: 'Jedno zapytanie po listę i sto po autorów. To problem N+1. Jeden JOIN albo jedno zapytanie z IN wystarczy, a czas przestaje zależeć od liczby książek.',
    22: 'Trzech autorów po 0,1 ms nikt nie poczuje. Na serwerze tysiąc zapytań po 2 ms to dwie sekundy czekania. H2 niczego nie łączy, po prostu jest w tym samym programie.',
    23: 'Każda książka tworzy wiersz, a w każdym powtarza się ten sam autor. Mapa numer → autor pilnuje, żeby powstał raz. Bez niej miałbyś trzech autorów z jedną książką każdy.',
    24: 'HashMap układa klucze po swojemu i sortowanie w bazie poszłoby na marne. LinkedHashMap oddaje je w kolejności dodania, czyli takiej, w jakiej przyszły wiersze.',
    25: 'Lista z jednym null popsuje potem size() i wyświetlanie, a pominięty autor zniknąłby ze strony. Sprawdź numer książki: gdy jest pusty, autor po prostu nie ma książek.',
    26: 'Numery kuszą krótszym zapisem. Po wstawieniu nowej kolumny w środek czytałyby co innego, często bez błędu, bo typ mógłby się zgadzać. Nazwy działają też z JOIN, jeśli dasz aliasy.',
    27: 'Przy jednej wartości nie ma czego pomylić, a COUNT(*) bez aliasu w każdej bazie nazywa się inaczej. Przy kilku kolumnach wygrywa nazwa, zwłaszcza gdy tabela się zmienia.',
    28: 'Ktoś doda kolumnę ze zdjęciem i lista zacznie ciągnąć megabajty. Wymień to, czego potrzebujesz. Kolejność wierszy to osobna sprawa: bez ORDER BY nikt jej nie obiecuje.',
    29: 'Mniej danych jedzie po sieci i widać, czego strona potrzebuje. Pełny obiekt zostaw na stronę szczegółów. Map i ResultSet zmuszają resztę programu do pamiętania nazw kolumn.',
    30: 'Narzędzie nie zna z góry kolumn, więc mapa pasuje. W zwykłym kodzie literówka w kluczu da null dopiero w działaniu, a pola rekordu sprawdzi kompilator.',
    31: 'Brak wiersza to normalna odpowiedź, więc nie wyjątek. Obiekt z zerami udawałby prawdziwą książkę. Optional przypomina wywołującemu, że musi obsłużyć oba przypadki.',
    32: 'Miał być jeden, a są dwa, więc brakuje UNIQUE albo warunku w zapytaniu. Cicha zgoda na pierwszy ukryje błąd na lata, a który jest pierwszy, zależy od kaprysu bazy.',
    33: 'To ten sam pomysł, który piszesz w tej lekcji: dostajesz wiersz, oddajesz obiekt. Pętlę, wyjątki i zamykanie bierze na siebie JdbcTemplate. Zapisem i tworzeniem tabel się nie zajmuje.',
    34: 'first_name trafi do firstName, więc nie piszesz metody mapującej. Wygodne, ale zmiana nazwy pola albo kolumny wyjdzie dopiero w działaniu. Dlatego i tu potrzebny jest test z danymi.',
    35: 'valueOf() rzuci IllegalArgumentException, gdy w tabeli jest np. „ANULOWANE”, a enum tego nie ma. Dodaj numer wiersza do komunikatu, a w tabeli regułę CHECK. Kolejność stałych tu nie szkodzi.',
    36: 'Wstawienie nowej stałej w środek zmieniłoby znaczenie wszystkich starych wierszy: dawne „2” byłoby już czymś innym. Nazwa zajmuje kilka bajtów więcej i czyta się ją wprost w SQL.',
    37: 'double i float zapisują liczby dwójkowo i nie trafią dokładnie w 0,10. Różnica jednego grosza potrafi zatrzymać księgowość. Na tekście za to nie policzysz sumy bez zamiany.',
    38: 'equals() patrzy też na liczbę miejsc po przecinku, więc 0.5 i 0.50 to dla niego co innego. Baza oddaje tyle miejsc, ile ma kolumna. Do porównania wartości użyj compareTo() == 0.',
    39: 'Urodziny nie mają godziny ani strefy. Zapis z godziną potrafi przesunąć je o jeden dzień, gdy serwer stoi w innym kraju. Instant to punkt w czasie, a nie dzień w kalendarzu.',
    40: 'To konkretna chwila na świecie, taka sama dla klienta w Polsce i w Japonii. Strefę wybierasz dopiero przy wyświetlaniu. LocalDate zgubiłoby godzinę, a tekst trudno porównać.',
    41: 'Reguła dotyczy tabeli, nie wyniku zapytania. Autor bez książek ma po prawej stronie LEFT JOIN same NULL, choć tytuł w tabeli jest wymagany. getString() odda wtedy null bez wyjątku.',
    42: 'Trzy wartości, które mają sens razem, dostają własną nazwę i można je przekazać jako jedną. Baza zostaje przy trzech kolumnach. Gdy wszystkie są puste, całe pole ustaw na null.',
    43: 'Baza przeczyta i wyśle tylko to, co widać. Pobranie wszystkich zajmie pamięć i sieć tylko po to, by wyrzucić prawie całość. subList() wygląda niewinnie, ale działa już po tej pracy.',
    44: 'Bez sortowania kolejność nie jest obiecana i może się zmienić między stronami. Dodaj też unikalną kolumnę na końcu, np. ORDER BY tytul, id, bo dwa takie same tytuły dadzą ten sam kłopot.',
    45: 'Pominięte wiersze baza i tak musi znaleźć i policzyć, choć do Javy ich nie wyśle. Szybciej jest pamiętać ostatni numer: WHERE id > ? ORDER BY id LIMIT 20.',
    46: 'Przyszło 21 zamiast 20, więc jest co pokazać dalej, a dwudziestego pierwszego nie wyświetlasz. Sama pełna strona może być ostatnią. Ostatni numer w tabeli nie mówi, ile wierszy pasuje.',
    47: 'W pamięci masz wtedy jeden obiekt naraz, a nie milion. Pamiętaj o setFetchSize(), a w PostgreSQL także o transakcji. Milion osobnych zapytań to milion podróży do bazy.',
    48: 'Sterownik czyta porcjami tylko w transakcji, z kursorem po stronie bazy. Bez niej wczytuje cały wynik do pamięci i niczego nie zgłasza. Wyjdzie to dopiero przy dużej tabeli.',
    49: 'Z zewnątrz widać jedno wywołanie, a w środku kryje się N+1. ResultSet na to pozwala, więc nic nie ostrzega. Dane dołącz w JOIN albo pobierz osobno raz dla wszystkich.',
    50: 'Odczyt kolumny rzuca SQLException, a to wyjątek sprawdzany, więc lambda dla Function się nie skompiluje. Dlatego piszesz własny interfejs z throws SQLException. To jedna linijka.',
    51: 'Wszystkie pola podajesz od razu, więc nie da się zapomnieć o żadnym. Po utworzeniu nikt go nie zmieni. Rekord może mieć metody i przyjmie null, jeśli typ pola na to pozwala.',
    52: 'Kompilator widzi dwa napisy i nie protestuje, a na stronie pojawi się „Kowalska Anna” zamiast „Anna Kowalska”. Wykryje to test, w którym obie wartości są różne.',
    53: 'Różne wartości wykryją zamienione kolumny, a puste wykryją fałszywe zera. Sama liczba wierszy zgodzi się nawet wtedy, gdy tytuł trafił do pola autora.',
    54: 'Zamiana numeru książki z numerem autora też da 1, więc test przejdzie. Literówkę w nazwie kolumny wykryje, bo poleci wyjątek. Każdej kolumnie daj inną wartość.',
    55: 'Mapa nie wie, że ktoś zmienił cenę w bazie, i dalej oddaje starą. Trzeba ją czyścić po zmianie albo po czasie. Mapa bez limitu zje też całą pamięć.',
    56: 'Dla „tytul AS nazwa” H2 dało nam Label równe NAZWA, a Name równe TYTUL. W mapowaniu liczy się alias, bo to on jest nazwą w wyniku. Bez aliasu obie metody oddają to samo.',
    57: 'SQL i Java mają inne zwyczaje i każda strona trzyma się swojego. Miejscem spotkania jest właśnie metoda mapująca. Numer kolumny też by zadziałał, ale zepsuje się po zmianie SELECT.',
    58: 'Z dwóch pól zrobisz pełną nazwę, a z pełnej nie odtworzysz pewnie dwóch, np. przy podwójnym nazwisku. NULL w jednym psuje też cały wynik: w H2 sprawdziliśmy, że \'a\' || NULL to NULL.',
    59: 'Każda baza nazwie taką kolumnę po swojemu: H2 daje COUNT(*), PostgreSQL count. Kolumny numeruje się od 1, więc getLong(0) skończyło się u nas błędem 90008.',
    60: 'Każdy tag spotka się z każdą opinią: 2 × 3 = 6. Nic tu nie jest zepsute, tak działa złączenie. Lepiej zrobić dwa osobne zapytania z IN, po jednym na każdą listę.',
    61: 'Przy dwóch tagach każda opinia jest w wyniku dwa razy, więc i suma rośnie dwukrotnie. Policz ją w osobnym zapytaniu albo w podzapytaniu przed złączeniem.',
    62: 'Dalej idą obiekty, a nazwy kolumn zostają w jednym miejscu. ResultSet i tak przestanie działać po zamknięciu połączenia, więc kontroler dostałby coś, czego nie przeczyta.',
    63: 'W teście potrzebowałbyś bazy, żeby zrobić jedną książkę, a nazwy kolumn trafiłyby do klasy z zasadami. Trzymaj mapowanie obok SQL. Java na taki konstruktor pozwala, więc sama nie ostrzeże.',
    64: '"T".equals(row.getString("aktywny")) raz i koniec. Reszta programu widzi czysty boolean i nie musi znać starego zapisu. Zamiana w wielu miejscach prędzej czy później się rozjedzie.',
    65: 'int kończy się na około 2,1 miliarda, a H2 zgłosiło nam błąd 22003 zamiast po cichu obciąć wartość. Czytaj getLong() i trzymaj numery w long, zanim tabela urośnie.',
    66: 'split(",") w Javie zadziała, ale zapytanie „książki z tagiem sql” będzie musiało przeszukać tekst w każdym wierszu. Znajdzie też „nosql”. Osobna tabela z tagami rozwiązuje oba kłopoty.',
    67: 'Baza odda tekst, a mapowanie zamieni go w obiekt, np. przez ObjectMapper. Sprawdź, co zrobić z polami, których Twoja klasa nie zna, bo JSON łatwo się zmienia.',
    68: 'Każdy wiersz ciągnie megabajty, choć lista ich nie pokazuje. Zdjęcie dociągniesz osobnym żądaniem. Często lepiej trzymać plik poza bazą, a w tabeli tylko adres. Indeks tu nie pomoże.',
    69: 'Wielkość liter w getInt() nie ma znaczenia, więc przyczyna jest gdzie indziej. Zwykle różni się nazwa nadana automatycznie albo samo zapytanie. Alias usuwa oba powody.',
    70: 'Typ wyniku zależy od przepisu, który podasz: Books::book da List<Book>, a row.getString(1) da List<String>. Rzutowanie nie jest potrzebne, a pomyłkę typu wykryje kompilator.',
    71: 'Lista powstała przed pętlą, a pętla nie wykonała się ani razu. Wywołujący może spokojnie zawołać size() albo forEach(). null zmuszałoby każdego do osobnego sprawdzenia.',
    72: 'Sterowniki zapamiętują numery kolumn, a samo szukanie nazwy trwa ułamki mikrosekundy. Podróż do bazy to tysiące razy więcej. Przy milionach wierszy zmierz, zanim zmienisz.',
    73: 'Dokumentacja radzi czytać od lewej do prawej i każdą kolumnę raz, dla największej zgodności. H2 i inne popularne sterowniki nie robią problemu, ale niektóre starsze już tak.',
    74: 'Wiek zmienia się bez zmiany wiersza, więc zapisany szybko się zestarzeje. Period.between(urodziny, dziś).getYears() da zawsze aktualny. Zapisuj fakty, a wyliczenia rób metodą.',
    75: 'Nikt przypadkiem nie dopisze książki autorowi w pamięci ani jej nie usunie. Rób to dopiero po złożeniu wszystkich wierszy, bo do kopii nic już nie dodasz.',
    76: 'Wiersze jednego autora stoją obok siebie, więc zmiana numeru oznacza koniec poprzedniego. Działa to nawet dla milionów wierszy, bo trzymasz jednego autora. Bez ORDER BY powstałby kilka razy.',
    77: 'Limit liczy wiersze, a nie obiekty. Pierwszy autor z ośmioma książkami zajmie osiem miejsc. Najpierw wybierz 10 autorów w podzapytaniu, potem dociągnij ich książki.',
    78: '„For input string: trzy” bez miejsca to godzina szukania w pięciu tysiącach wierszy. Klucz wiersza skraca ją do minuty. Ponowne wczytanie skończy się tym samym błędem.',
    79: 'Ukryty brak to też błąd, tylko nikt o nim nie wie. Dla faktur zatrzymaj wszystko, dla listy nowości pomiń i zgłoś. Usunięcie wiersza skasowałoby dane, które można jeszcze poprawić.',
    80: 'Zapytanie nie prosi o nową kolumnę, więc jej nie zobaczy. Dlatego najpierw dodaje się kolumnę, a potem nową wersję programu. Usuwanie idzie w odwrotnej kolejności.',
    81: 'Pod spodem jest ten sam ResultSet, te same NULL i te same zapytania w pętli. Kto ich nie rozpozna, nie znajdzie przyczyny wolnej strony. Raporty i tak często pisze się zwykłym SQL.',
    82: 'Pobiera tylko dwie kolumny i nie tworzy całej encji, której zmiany trzeba by śledzić. To odpowiednik osobnego, małego obiektu dla listy. Do tabeli niczego nie zapisuje.',
    83: 'Grupy pól, które zawsze idą razem, zasługują na własny rekord. Mapowanie też się skróci, a pomylenie dwóch napisów w kolejności będzie trudniejsze. Samej tabeli nie trzeba przy tym zmieniać.',
    84: 'return kończy blok, a try zamyka wtedy ResultSet, polecenie i połączenie. Mapuj w środku bloku i oddaj listę. Dane przetrwają wtedy zamknięcie połączenia.',
    85: 'valueOf(1999, 2) to dokładnie 19.99, a dzielenie w double wprowadza błąd. Można też wszędzie trzymać grosze. Jedna zasada w całym programie chroni przed pomyłką sto razy.',
    86: 'Prawie wszystko da się odczytać jako tekst: cena 40 dała nam w H2 „40.00”. Do obliczeń trzeba by go i tak zamienić z powrotem, więc od razu czytaj getBigDecimal().',
    87: 'Każde zapytanie widzi stan z innej chwili. Dla strony to zwykle nieważne. Gdy dane muszą pasować, zrób oba w jednej transakcji z wyższą izolacją, np. REPEATABLE READ w PostgreSQL.',
    88: 'Od razu dodaj lekarstwo: JOIN, IN albo JOIN FETCH w JPA. Powiedz też, jak go wykryć: po liczbie zapytań w logu, bo czas na małej bazie niczego nie pokaże.',
    89: 'Krótko podaj skutek: średnia liczona z fałszywych zer. Metoda zwraca int, a on nie ma wartości „brak”, stąd zero. NullPointerException nie poleci, więc błąd bywa niezauważony.',
    90: 'Regułę rabatu chcesz testować bez bazy i zmieniać bez ruszania zapytań. Mapowanie powinno być nudne: kolumna, pole i nic więcej. Proste wyliczenie, np. zamiana T na true, może zostać.',
    91: 'Kolumna nie wie, jaka to strefa, więc musi ją dodać ktoś, kto zna historię danych. Odczyt od razu jako chwila zgadywałby strefę. Nowe tabele rób z TIMESTAMP WITH TIME ZONE.',
    92: 'Stare klasy mylą datę ze strefą serwera, więc ta sama wartość potrafi wyglądać inaczej na dwóch komputerach. java.time mówi dokładnie, co przechowuje, i sterowniki obsługują je przez getObject().',
    93: 'Liczba zapytań nie może rosnąć z liczbą wierszy. Test z 3 i z 10 książkami powinien dać tyle samo. Czas na laptopie zmienia się przypadkiem, a liczba obiektów zgadza się w obu wersjach.',
    94: 'Bazy mają limity parametrów, np. 65535 w PostgreSQL, a tak długie zapytanie długo się analizuje. Jeśli numery i tak pochodzą z bazy, połącz tabele od razu i nie woź ich tam i z powrotem.',
    95: 'Obiekt z polami, które czasem są puste, zmusza każdego do zgadywania: autora nie ma czy tylko go nie wczytano? Dwa krótkie rekordy odpowiadają na to samym typem.',
    96: 'Zwykły Set układa elementy według hash, więc sortowanie z bazy znika. Przy małych danych kolejność bywa przypadkiem dobra i błąd wychodzi później. Zostaw listę albo użyj LinkedHashSet.',
    97: 'W czystym JDBC obiekt to zwykła kopia danych, bez związku z wierszem. Dopiero UPDATE przenosi zmianę do tabeli. Automatyczny zapis zmian robi dopiero Hibernate.',
    98: 'Nie przesuwa kursora, nie pyta bazy i czyta po nazwach. Pierwszy gubi co drugi wiersz, drugi robi N+1, a trzeci oddaje listę samych null.',
    99: '(680 + 680 + 0) / 3 to 453, a (680 + 680) / 2 to 680. AVG w SQL pomija NULL, a Twoja pętla z getInt() liczy go jako zero. Podejrzanie niska średnia to typowy ślad tego błędu.',
    100: 'Do tego jedna wspólna metoda query, która prowadzi pętlę i zamyka zasoby. NULL znaczy „nie wiemy”, a zero to konkretna wartość, więc nie wolno ich mieszać.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy ciche pomyłki w jednym wierszu', t: 'Mamy dwoje autorów. Lem ma dwie książki, a jedna z nich nie ma wpisanej liczby stron. Nowak nie ma żadnej. `LEFT JOIN` daje trzy wiersze. Żadna z pomyłek nie rzuca wyjątku.\n\n1. **Kolumna `id` jest w obu tabelach.** `getInt("id")` zawsze bierze pierwszą, czyli numer autora. Wygląda jak numer książki, a nim nie jest.\n2. **`wasNull()` zapytane za późno.** Odpowiada o ostatnio czytanej kolumnie. Po odczycie tytułu mówi o tytule, więc brak stron przechodzi jako zero.\n3. **`getObject` z klasą `Integer`** oddaje `null` i nie trzeba o nic dopytywać.\n4. **Nowak** ma pustą całą prawą stronę. Numer książki `null` znaczy „nie ma książki”, a nie „książka bez numeru”.\n\nPorównaj w wyniku drugą i trzecią linię. W kolumnie „strony” obie mają zero, choć w jednej brakuje liczby, a w drugiej całej książki.', k: String.raw`import java.sql.*;

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:ciche"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE autorzy (id INT PRIMARY KEY, nazwa VARCHAR(50))");
    s.execute("CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(50) NOT NULL, strony INT, autor INT)");
    s.execute("INSERT INTO autorzy VALUES (1, 'Lem'), (2, 'Nowak')");
    s.execute("INSERT INTO ksiazki VALUES (10, 'Solaris', 340, 1), (11, 'Cyberiada', NULL, 1)");
    String zlaczenie = " FROM autorzy a LEFT JOIN ksiazki k ON k.autor = a.id ORDER BY a.id, k.id";

    try (ResultSet r = s.executeQuery("SELECT *" + zlaczenie)) {
        while (r.next()) {
            int strony = r.getInt("strony");
            String tytul = r.getString("tytul");
            boolean pusto = r.wasNull();                     // pyta o tytuł, nie o strony
            System.out.println("źle: id=" + r.getInt("id") + " " + tytul + ", strony=" + strony + ", pusto=" + pusto);
        }
    }
    String kolumny = "SELECT a.nazwa AS autor, k.id AS ksiazka_id, k.tytul AS tytul, k.strony AS strony";
    try (ResultSet r = s.executeQuery(kolumny + zlaczenie)) {
        while (r.next()) {
            Integer ksiazka = r.getObject("ksiazka_id", Integer.class);
            System.out.println("dobrze: " + r.getString("autor") + (ksiazka == null
                    ? " nie ma książek"
                    : ", id=" + ksiazka + " " + r.getString("tytul") + ", strony=" + r.getObject("strony", Integer.class)));
        }
    }
}
// źle: id=1 Solaris, strony=340, pusto=false
// źle: id=1 Cyberiada, strony=0, pusto=false
// źle: id=2 null, strony=0, pusto=true
// dobrze: Lem, id=10 Solaris, strony=340
// dobrze: Lem, id=11 Cyberiada, strony=null
// dobrze: Nowak nie ma książek`,
    grafika: { plik: 'typy', svg: ['tabele', { title: 'Czym czytać kolumnę', alt: 'Tabela typów z bazy. Obowiązkową liczbę czytaj przez getInt, a liczbę, której może nie być, przez getObject z klasą Integer. Kwotę czytaj jako BigDecimal, datę jako LocalDate, a stan zamień na enum.', note: 'getInt() i getBoolean() nie umieją powiedzieć „pusto”. getString() i getBigDecimal() oddają null.', tables: [{ name: 'Kolumna i odczyt', cols: ['kolumna w bazie', 'czytaj przez', 'gdy pusto'], rows: [['INT NOT NULL', 'getInt', 'nie dotyczy'], ['INT', 'getObject(…, Integer.class)', 'null'], ['INT', 'getInt', '0, fałszywe zero'], ['BIGINT NOT NULL', 'getLong', 'nie dotyczy'], ['VARCHAR', 'getString', 'null'], ['DECIMAL', 'getBigDecimal', 'null'], ['DATE', 'getObject(…, LocalDate.class)', 'null'], ['BOOLEAN', 'getObject(…, Boolean.class)', 'null']], cell: { '1,2': 'ok', '2,2': 'no', '4,2': 'ok', '5,2': 'ok', '6,2': 'ok', '7,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: półka z licznikiem zapytań', t: 'Sześć książek i dwoje autorów. Tę samą listę robimy na trzy sposoby, a licznik pokazuje, ile razy pytaliśmy bazę.\n\n1. **`query`** to jedyna pętla w programie. Tu też jest licznik, więc żadne zapytanie się nie ukryje.\n2. **N+1**: jedno zapytanie po książki i sześć po autora. Razem siedem. Przy tysiącu książek byłoby 1001.\n3. **Mapa jako pamięć**: autora pobieramy tylko za pierwszym razem. Są trzy zapytania. To pomaga, gdy te same dane wracają często. Wadą jest to, że zmiany w bazie nie trafią do mapy.\n4. **`JOIN`**: jedno zapytanie i zawsze jedno. Tu wygrywa.\n5. **`queryOne`** pilnuje założenia „najwyżej jeden”. Brak wyniku to `Optional.empty()`, a dwa wyniki to wyjątek. Bez tej kontroli dostałbyś przypadkową książkę.\n\nNa końcu książki są zebrane u autorów. `computeIfAbsent` tworzy listę przy pierwszym spotkaniu autora, a `LinkedHashMap` pilnuje kolejności z zapytania.', k: String.raw`import java.sql.*;

record Book(int id, String title, int authorId) { }
record BookView(String title, String author) { }

interface RowMapper<T> { T map(ResultSet row) throws SQLException; }

static int zapytania = 0;

static <T> List<T> query(Connection c, String sql, RowMapper<T> mapper, Object... values) throws SQLException {
    zapytania++;
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet rows = p.executeQuery()) {
            List<T> result = new ArrayList<>();
            while (rows.next()) result.add(mapper.map(rows));
            return result;
        }
    }
}

static <T> Optional<T> queryOne(Connection c, String sql, RowMapper<T> mapper, Object... values) throws SQLException {
    List<T> found = query(c, sql, mapper, values);
    if (found.size() > 1) throw new IllegalStateException("Miał być jeden wiersz, jest " + found.size());
    return found.stream().findFirst();
}

static Book book(ResultSet row) throws SQLException {
    return new Book(row.getInt("id"), row.getString("tytul"), row.getInt("autor"));
}

static String author(Connection c, int id) throws SQLException {
    return queryOne(c, "SELECT nazwa FROM autorzy WHERE id = ?", row -> row.getString("nazwa"), id).orElseThrow();
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:polka")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE autorzy (id INT PRIMARY KEY, nazwa VARCHAR(50) NOT NULL)");
        s.execute("CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(50) NOT NULL, autor INT NOT NULL REFERENCES autorzy)");
        s.execute("INSERT INTO autorzy VALUES (1, 'Lem'), (2, 'Tokarczuk')");
        s.execute("INSERT INTO ksiazki VALUES (1, 'Solaris', 1), (2, 'Bieguni', 2), (3, 'Cyberiada', 1), "
                + "(4, 'Eden', 1), (5, 'Empuzjon', 2), (6, 'Fiasko', 1)");
    }
    String wszystkie = "SELECT id, tytul, autor FROM ksiazki ORDER BY id";

    List<BookView> pierwsza = new ArrayList<>();
    for (Book b : query(c, wszystkie, row -> book(row))) pierwsza.add(new BookView(b.title(), author(c, b.authorId())));
    System.out.println("N+1: " + zapytania);

    zapytania = 0;
    Map<Integer, String> znani = new HashMap<>();
    List<BookView> druga = new ArrayList<>();
    for (Book b : query(c, wszystkie, row -> book(row))) {
        if (!znani.containsKey(b.authorId())) znani.put(b.authorId(), author(c, b.authorId()));
        druga.add(new BookView(b.title(), znani.get(b.authorId())));
    }
    System.out.println("z mapą: " + zapytania);

    zapytania = 0;
    List<BookView> trzecia = query(c, """
            SELECT k.tytul AS tytul, a.nazwa AS autor
            FROM ksiazki k JOIN autorzy a ON a.id = k.autor
            ORDER BY k.id""", row -> new BookView(row.getString("tytul"), row.getString("autor")));
    System.out.println("JOIN: " + zapytania);
    System.out.println("te same listy: " + (pierwsza.equals(druga) && druga.equals(trzecia)));

    Map<String, List<String>> polka = new LinkedHashMap<>();
    for (BookView b : trzecia) polka.computeIfAbsent(b.author(), x -> new ArrayList<>()).add(b.title());
    System.out.println(polka);

    System.out.println("nr 99: " + queryOne(c, "SELECT * FROM ksiazki WHERE id = ?", row -> book(row), 99));
    try {
        queryOne(c, "SELECT * FROM ksiazki WHERE autor = ?", row -> book(row), 2);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}
// N+1: 7
// z mapą: 3
// JOIN: 1
// te same listy: true
// {Lem=[Solaris, Cyberiada, Eden, Fiasko], Tokarczuk=[Bieguni, Empuzjon]}
// nr 99: Optional.empty
// Miał być jeden wiersz, jest 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Książki bez stron mają 0 stron.** `getInt()` na pustej kolumnie. Użyj `getObject(…, Integer.class)`.\n- **Każda książka autora ma ten sam numer.** Dwie kolumny `id` i brak aliasu.\n- **Błąd „nie ma takiej kolumny” przy pierwszym wierszu.** Literówka albo kolumna, której nie ma w `SELECT`. Przy pustej tabeli ten błąd się nie pokaże.\n- **`No data is available` w H2 (po polsku „Dane nie są dostępne”).** Mapowanie ruszyło przed `next()`.\n- **Brakuje co drugiego wiersza.** Metoda mapująca sama woła `next()`.\n- **Strona działa wolniej z każdą nową książką.** Zapytanie w pętli, czyli N+1.\n- **Autor powtarza się tyle razy, ile ma książek.** Wiersze z `JOIN` nie zostały zebrane w mapie.\n- **Autor bez książek ma na liście jedną pustą.** Po `LEFT JOIN` nie sprawdzono, czy numer książki jest pusty.' },
];
