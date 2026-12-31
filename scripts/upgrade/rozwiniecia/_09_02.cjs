// 09/02 Sterownik JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program działał u Ciebie, a na serwerze wita Cię napisem „No suitable driver found”. Nie zmieniła się ani linia kodu. Po tej lekcji od razu powiesz, czego brakuje: biblioteki, czy poprawnego adresu. Zobaczysz też, jak Java sama znajduje właściwy sterownik.\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić, jak `DriverManager` wybiera sterownik,\n- dobrać zależność i początek adresu do bazy,\n- odróżnić brak biblioteki od złego hasła i martwego serwera,\n- sprawdzić, jaka wersja naprawdę działa na serwerze.' },
    2: { t: 'Sterownik (ang. driver) to plik jar od twórców bazy. Wie, jak połączyć się z serwerem, jak wysłać mu SQL i jak odczytać odpowiedź. Twój kod widzi tylko interfejsy `Connection` i `Statement`, a sterownik dostarcza klasy, które naprawdę pracują.\n\nSterownika nie ma w JDK, bo baz jest wiele i każda ma własne tempo wydań. Dostajesz go jak każdą inną bibliotekę: przez zależność w `pom.xml` lub `build.gradle`.' },
    3: { t: 'Listonosz staje w biurze z kopertą i pyta po kolei: „to do ciebie?”. Pierwsza osoba, która rozpozna adres, bierze list. Gdy nikt się nie zgłosi, list wraca. Listonoszem jest `DriverManager`, a osobami w biurze są sterowniki.\n\nLiczy się tylko początek adresu na kopercie. Nikt nie sprawdza, czy pod tym adresem ktoś jeszcze mieszka.' },
    4: { t: 'Pytanie do każdego sterownika brzmi: czy znasz ten adres? Cudzy adres to zwykłe „nie”, czyli `null`, a pytanie idzie dalej. Dopiero gdy nikt się nie zgłosi, pojawia się wyjątek z kodem 08001:' },
    5: { t: 'Pierwszy krok, gdy sterownik „nie działa”. Do tego nie trzeba żadnego serwera, bo pytamy tylko o biblioteki w programie. Gdy właściwego nie ma na liście, winna jest zależność. Gdy jest, winny jest adres:' },
    6: { t: 'Jedna linia przy starcie aplikacji oszczędza później godzinę zgadywania. Pokazuje to, co naprawdę się załadowało, a nie to, co ktoś wpisał w konfiguracji. Adresu z hasłem tu nie wypisuj:' },
    7: { t: 'W pliku jar sterownika leży mały plik tekstowy `META-INF/services/java.sql.Driver` z nazwą klasy. Java czyta go sama i dopisuje sterownik do listy. Dlatego `Class.forName("org.h2.Driver")` ze starych poradników możesz zwykle usunąć:' },
    8: { t: 'Opcje sterownika podasz w adresie albo osobno, w `Properties`. Hasło lepiej podać osobno, bo adres łatwo trafia do logów. Nazwy opcji należą do sterownika, a nie do JDBC, więc te z PostgreSQL nie zadziałają w MySQL.\n\nUważaj na literówki. H2 odrzuci nieznaną opcję w adresie, ale tę samą podaną przez `Properties` pominie po cichu:' },
    9: { t: '- Pierwsze uruchomienie projektu na nowym komputerze.\n- Zmiana bazy z H2 na PostgreSQL.\n- Podbicie wersji serwera, z którą stary sterownik sobie nie radzi.\n- Narzędzia, które podglądają zapytania, np. P6Spy albo Testcontainers.\n- Rekrutacja: „jak działa DriverManager?” i „czy `Class.forName` jest jeszcze potrzebne?”.' },
    10: { t: '- Brak sterownika nie przeszkadza w kompilacji. Wychodzi dopiero przy łączeniu.\n- Literówka w początku adresu daje ten sam błąd co brak biblioteki. Wielkie litery też: `jdbc:H2:` nie zadziała.\n- `scope test` przy sterowniku: testy działają, aplikacja nie.\n- Dwie wersje sterownika naraz dają dziwne błędy.\n- „Connection refused” oznacza, że sterownik jest. Winny jest serwer, port albo sieć.\n- Bez limitu łączenia program może czekać na milczący serwer bardzo długo.' },
    11: { t: 'Trzy różne kłopoty i trzy różne naprawy, a kod mówi tylko „nie działa”. Ktoś zacznie zmieniać hasło, choć brakuje biblioteki. Wyjątek z całą odpowiedzią przepadł w tym bloku:' },
    12: { t: 'Dodaj bibliotekę i odróżniaj przyczyny po `getSQLState()`. Kod 08001 jest wspólny dla kilku sytuacji, więc zajrzyj wtedy do komunikatu. „No suitable driver” to biblioteka lub początek adresu, a „refused” to serwer lub port:' },
    13: { t: 'Najczęściej wystarczy pierwsza linia, reszta służy do szukania przyczyn. Początek adresu i artefakt muszą dotyczyć tej samej bazy:' },
    14: { t: '- Prawie nigdy: dodanie zależności wystarczy.\n- Stary serwer aplikacji z własnym ładowaniem klas: czasem `Class.forName`.\n- Podglądanie zapytań: gotowe narzędzie, które udaje sterownik.\n- Test awarii bazy: sterownik na niby, który rzuca wyjątek. Usuń go w `finally`, bo lista jest wspólna dla całego programu.\n- Zatrzymanie aplikacji na serwerze Tomcat: wyrejestrowanie, które zwykle robi pula.' },
    15: { t: 'Sterownik to biblioteka dla jednej bazy. `DriverManager` pyta sterowniki po kolei i oddaje adres pierwszemu, który go rozpozna. Brak sterownika i literówka w adresie dają ten sam błąd 08001, więc sprawdź obie rzeczy. Reszta błędów mówi już o serwerze, haśle albo sieci.\n\nPrzyczyny szukaj w tej samej kolejności, w jakiej powstaje połączenie: adres, sterownik, serwer, logowanie. Zatrzymasz się dokładnie tam, gdzie zatrzymał się program.' },
  },
  o: {
    1: { A: 'Programem do przeglądania tabel', D: 'Interfejsem z pakietu java.sql' },
    2: { A: 'Oracle' },
    3: { C: 'DataSource' },
    5: { A: 'Garbage collector', B: 'Kompilator, przy budowaniu projektu' },
    6: { B: 'Tworzyło pustą bazę' },
    9: { D: 'org.springframework:spring-postgresql' },
    10: { D: 'com.oracle:mysql-connector' },
    17: { B: 'SQLException, brak sterownika' },
    18: { A: 'Zarejestruje H2 ponownie', D: 'Połączy się, bo klasa jest już w pamięci' },
    22: { D: 'Nie rozpoznał adresu' },
    23: { A: 'Nic, sterownik nie ruszył' },
    24: { A: 'Aplikacja ruszy, ale wolniej', C: 'Testy przejdą dopiero na serwerze' },
    25: { D: 'import' },
    27: { D: 'Protokół szyfrowania' },
    29: { D: 'Po znaku #' },
    32: { A: 'DriverManager.setLogWriter(null)', D: 'Porównać adresy połączeń' },
    33: { A: 'Z serwera bazy', D: 'Zawsze najnowszą z internetu' },
    35: { A: 'Od razu rzuci ten wyjątek' },
    36: { A: 'Bo wtedy sterownik sam się wyrejestruje', B: 'Bo wyjątek zamknąłby program', C: 'Bo adres może być pusty' },
    38: { A: 'Czas życia połączenia', B: 'Limit czasu zapytania' },
    39: { A: 'Hasło wygaśnie w trakcie', C: 'Baza przyjmie połączenie dwa razy' },
    40: { B: 'Do zapisu wyników zapytań', C: 'Do logowania zmian w tabelach' },
    41: { A: 'Zmienia SQL na szybszy', C: 'Tworzy brakujące indeksy', D: 'Łączy wiele zapytań w jedno' },
    42: { A: 'SQLException, bo adres nie ma serwera', C: 'Połączy się z PostgreSQL na porcie 17', D: 'Powstanie baza w pliku test' },
    43: { A: 'Bo klasy sterownika są abstrakcyjne', B: 'Bo SQL jest zwykłym tekstem', C: 'Bo DriverManager kopiuje połączenia' },
    45: { C: 'Otworzyć plik pom.xml' },
    48: { C: 'Nazwy metod JDBC' },
    49: { B: 'Zapytania będą wolniejsze', D: 'Nie można użyć puli połączeń' },
    50: { A: 'Zwykłe rzutowanie', C: 'connection.getMetaData()' },
    52: { A: 'Zła nazwa tabeli', B: 'Za mała pula', C: 'Złe hasło' },
    53: { D: 'Sterownik nie obsługuje znaku $' },
    54: { C: 'W zmiennej programu' },
    55: { A: 'Adres będzie za długi', B: 'Zapytania będą wolniejsze', C: 'Nic nie grozi, sterownik sprawdza adres' },
    56: { A: 'Zostawić na zapas', B: 'Wyrejestrować przy starcie', C: 'Zmienić jego scope na provided' },
    57: { A: 'Z testów jednostkowych', B: 'Z metadanych połączenia', D: 'Z wyjątku przy łączeniu' },
    58: { A: 'Baza nie zamknęła transakcji', B: 'Dwie aplikacje używają jednego portu' },
    59: { B: 'Dodać drugi sterownik', C: 'Wyłączyć limit czasu łączenia', D: 'Zamienić kolejność plików jar' },
    61: { A: 'Tego wymaga standard JDBC', B: 'Żeby hasło zdążyło się odświeżyć', C: 'Żeby log był krótszy' },
    62: { A: 'Uprawnienia do tabel', B: 'Zgodność wersji sterownika', C: 'Liczbę wolnych połączeń' },
    63: { D: 'Zgodny z JDBC 4.0' },
    64: { D: 'Czy wersja pasuje do serwera' },
    65: { A: 'getDatabaseProductName()', B: 'isValid(2)' },
    66: { A: 'Zły port', B: 'Inna wersja serwera' },
    67: { B: 'Sterownik ruszy, ale bez opcji z adresu', D: 'Program się nie skompiluje' },
    69: { D: 'Przy wczytaniu klasy sterownika' },
    71: { D: 'Tak, wysłał nazwę wielkimi literami' },
    72: { A: 'Login i hasło', D: 'Lista opcji sterownika' },
    74: { D: 'Sterownik działa tylko bez puli' },
    75: { C: 'W JDK na serwerze', D: 'W katalogu domowym serwera' },
    76: { A: 'Podać złe zapytanie SQL', B: 'Usunąć zależność na czas testu', C: 'Ustawić setLoginTimeout(0)' },
    77: { A: 'Nic, każdy ma własną listę', B: 'Dostaną null zamiast połączenia', C: 'ServiceLoader przywróci go sam' },
    78: { A: 'Adres razem z hasłem', B: 'Listę wszystkich klas sterownika', C: 'Nic, start ma być szybki' },
    79: { A: 'ssl=false', C: 'sslmode=disable i dłuższe hasło', D: 'Zmiana portu na 443' },
    83: { A: 'Brak rejestracji sterownika', B: 'Brak indeksu', C: 'Zbyt krótki limit łączenia' },
    84: { B: 'Bo licencja JDK tego zabrania', C: 'Bo sterownik jest większy niż JDK' },
    85: { B: 'API, interfejs dla programistów', C: 'DAO, dostęp do danych' },
    86: { D: 'IDE dopisze go do pom.xml' },
    87: { A: 'Sprawdzić wersję serwera bazy', C: 'Odczytać ją z adresu połączenia', D: 'SELECT version()' },
    89: { B: 'Przy każdej zmianie hasła' },
    90: { A: 'Wysłanie loginu i hasła', B: 'Sprawdzenie nazwy bazy' },
    91: { A: 'Trzyma otwarte połączenia', C: 'Wybiera najnowszy sterownik' },
    93: { B: 'Zawsze DriverManager, jest prostszy', C: 'To dwie nazwy tego samego' },
    95: { C: 'Złe hasło lub brak uprawnień' },
    96: { C: 'Podnieść limit czasu zapytania', D: 'Sprawdzić uprawnienia do tabeli' },
    99: { A: 'Ta sama wersja IDE', B: 'Nazwa użytkownika w systemie', D: 'Ten sam system operacyjny' },
    100: { A: 'Zarejestruj sterownik, a adres znajdzie się sam', B: 'DriverManager przechowuje gotowe połączenia', C: 'Sterownik sprawdza zapytania przed uruchomieniem' },
  },
  w: {
    1: 'Dostarczają ją twórcy bazy, bo tylko oni znają szczegóły rozmowy z serwerem. Kod programu zna tylko interfejsy z java.sql, a sterownik wypełnia je działającymi klasami.',
    2: 'H2 działa w pamięci programu, więc nie potrzebuje osobnego serwera: sterownik i cała baza są w tym samym pliku. Pozostałe mają mały sterownik, ale osobny, duży serwer.',
    3: 'Pyta sterowniki po kolei, czy rozpoznają adres. Connection powstaje dopiero później, jako wynik tego wyboru. DataSource w środku często i tak korzysta z tej listy.',
    4: 'Wcześniej trzeba było ładować klasę przez Class.forName(). Poradniki sprzed tej zmiany krążą do dziś, stąd ta linia w wielu projektach.',
    5: 'Czyta plik META-INF/services/java.sql.Driver, w którym jest nazwa klasy. Przeglądanie wszystkich klas trwałoby zbyt długo, a kompilator o sterowniku nic nie wie.',
    6: 'Przy ładowaniu klasy wykonuje się jej blok static, a ten dopisuje sterownik do listy. Z bazą nic się wtedy nie łączy. Dziś w zwykłej aplikacji można tę linię usunąć.',
    7: 'Patrzy na początek adresu, np. jdbc:h2:. Nie łączy się z serwerem, więc dla nieistniejącej bazy też odda true. isValid() sprawdza już gotowe połączenie.',
    8: '„No suitable driver found”, kod 08001. Brakuje biblioteki albo w adresie jest literówka. Null oddaje pojedynczy sterownik, a DriverManager robi z tego wyjątek.',
    9: 'Pierwsza część to grupa twórców, druga to nazwa biblioteki. Pakiet java.sql należy do JDK, więc nie ma go w żadnej zależności. W Spring Boot wersję zwykle podaje sam Boot.',
    10: 'Dawniej nazywał się mysql:mysql-connector-java. W starych poradnikach spotkasz tę nazwę, a pod nią stare wersje, które nie dostają już poprawek.',
    11: 'Driver to interfejs, a konkretną klasę dostarcza biblioteka H2 i to jej nazwę oddaje getClass(). JdbcConnection to klasa połączenia, a tego jeszcze nie ma.',
    12: 'H2 rozpoznaje tylko adresy zaczynające się od jdbc:h2:. Istnienia bazy nie sprawdza, więc ./brak też pasuje. Do otwarcia pliku dochodzi dopiero w connect().',
    13: 'H2 mówi „nie mój adres”, a innego sterownika nie ma. Adres jest zwykłym tekstem, więc kompilator nic nie zauważy. Do serwera program nawet nie próbował się odezwać.',
    14: 'Sterownik porównuje początek adresu znak po znaku. Ma być jdbc:h2:, małymi literami. Komunikat jest ten sam co przy braku biblioteki, dlatego łatwo szukać nie tam.',
    15: 'Sterownik zapytany wprost zwraca null: „to nie mój adres”. Wyjątek dopiero robi z tego DriverManager, gdy zapyta wszystkich i nikt się nie zgłosi.',
    16: 'Klasa ładuje się tylko raz, a sterownik już był na liście dzięki ServiceLoader. Druga prośba o tę samą klasę oddaje gotową i jej blok static nie rusza ponownie.',
    17: 'Nie ma takiej klasy w projekcie, więc Java nie ma czego wczytać. To jeszcze nie jest łączenie z bazą, dlatego nie ma SQLException. Kompilator nic nie zgłosi, bo nazwa to tekst.',
    18: 'Biblioteka nadal jest w projekcie, ale nikt nie odpowiada już na adresy jdbc:h2:. Liczy się lista, a nie sama obecność klasy. finally przywraca porządek dla innych testów.',
    19: 'Login można podać w Properties pod kluczem user. H2 zapisuje go wielkimi literami, tak jak nazwy tabel. SA to zwyczajowy administrator, ale tu podano inny login.',
    20: 'H2 odrzuca nieznane opcje w adresie kodem 90113, ale te same podane przez Properties pomija po cichu. Wtedy program działa z ustawieniem domyślnym i nikt o tym nie wie.',
    21: 'Do serwera program jeszcze nawet nie próbował się odezwać, więc hasło, tabela i zasilanie serwera nie mają znaczenia. Wypisz DriverManager.drivers() i porównaj z adresem.',
    22: 'Komputer docelowy odpowiedział, że nikt nie słucha na tym porcie. Szukaj w serwerze, porcie i nazwie komputera. Brak sterownika miałby inny komunikat: „No suitable driver”.',
    23: 'Serwer odebrał login i go sprawdził, więc cała droga do niego działa. Zostaje login, hasło lub uprawnienia. O tabelach nic jeszcze nie wiadomo.',
    24: 'Scope test dodaje bibliotekę tylko do testów, a w gotowej aplikacji jej nie będzie. Zielone testy usypiają czujność. Właściwy jest runtime.',
    25: 'Kod używa java.sql, więc przy kompilacji sterownik nie jest potrzebny, a w działaniu tak. provided oznacza, że ktoś inny go dostarczy, a import służy do list wersji.',
    26: 'Np. leży w katalogu lib serwera Tomcat. Do aplikacji go wtedy nie pakujesz, bo byłby dwa razy. W zwykłej aplikacji Spring Boot nikt go nie dostarczy i zabraknie go przy starcie.',
    27: 'Po tym początku każdy sterownik poznaje, czy to do niego. Reszta adresu ma już format tej konkretnej bazy: serwer, port, nazwa, opcje.',
    28: '3306 to MySQL, 9092 serwer H2, a 8080 zwykle aplikacje WWW. Gdy portu nie podasz, sterownik użyje domyślnego.',
    29: 'jdbc:h2:mem:sklep;LOCK_TIMEOUT=3000. PostgreSQL i MySQL używają ? oraz &, jak adresy stron. Dlatego kopiowanie opcji między bazami psuje adres.',
    30: 'Opcje należą do sterownika, a nie do JDBC. Np. limit łączenia ma w PostgreSQL sekundy, a w MySQL milisekundy. Sprawdź dokumentację właściwego sterownika.',
    31: 'Stary sterownik może nie znać nowego sposobu logowania lub typów. W drugą stronę jest łatwiej: nowy sterownik zwykle obsługuje też starsze serwery.',
    32: 'Pokaże, która biblioteka przyciągnęła każdą z nich. Zostaw jedną. Inaczej klasy z obu wersji mogą się pomieszać i dostaniesz błąd o brakującej metodzie.',
    33: 'To zarządzanie zależnościami w rodzicu projektu: te wersje przetestowano razem. Możesz ją świadomie zmienić, np. gdy wyszła poprawka bezpieczeństwa.',
    34: 'Kolejność zależy od tego, kto zapisał się wcześniej. Gdy zwróci połączenie, reszta nie jest już pytana. Zdarza się to przy narzędziach, które udają sterownik.',
    35: 'W naszej próbie pierwszy rzucił wyjątek, a drugi się połączył i program nic nie zauważył. Gdy nikt inny się nie połączy, zobaczysz ten pierwszy błąd.',
    36: 'Wyjątek znaczyłby, że adres jest mój, ale łączenie się nie udało. Przy pięciu sterownikach cztery odmowy to normalna praca, a nie cztery awarie.',
    37: 'Lista jest przygotowana na równoczesne użycie, a każde wywołanie oddaje nowe połączenie. Samo Connection lepiej trzymać w jednym wątku, bo należy do niego transakcja.',
    38: 'O ile sterownik to obsługuje. Pewniejsza bywa jego własna opcja, np. connectTimeout lub loginTimeout. Limit zapytania ustawia się osobno, przez setQueryTimeout().',
    39: 'Serwer, który przyjął połączenie i milczy, nie daje żadnego błędu. Po chwili wszystkie wątki czekają i strona przestaje odpowiadać. Z limitem 2 s dostaliśmy wyjątek po 2 s.',
    40: 'Widać, które sterowniki pytano i co odpowiedziały. W gotowej aplikacji go nie włączaj, bo w logu może się znaleźć adres. Zapytań SQL zwykle tu nie zobaczysz.',
    41: 'Zmieniasz adres na jdbc:p6spy:… i widzisz SQL razem z czasem. Samo zapytanie przechodzi bez zmian do prawdziwego sterownika. Kod programu zostaje ten sam.',
    42: 'To też sterownik pośredni: poznaje początek jdbc:tc:, startuje bazę w wersji 17 i oddaje połączenie prawdziwego sterownika. Trzy ukośniki znaczą „serwer dobierz sam”.',
    43: 'Dostaje obiekt, który jest Connection, i nie wie, kto stoi za nim. Pośrednik zapisuje czas i przekazuje wywołanie dalej. To wzorzec dekoratora.',
    44: 'Każda baza ma własną klasę, która implementuje ten sam interfejs. Pierwszy mówi, jakie są metody, a drugi zawiera kod, który je wykonuje.',
    45: 'Do tego nie trzeba działającego serwera. pom.xml mówi, co miało być, a lista, co naprawdę jest. Różnicę robi zły scope albo źle zbudowany plik jar.',
    46: 'SQL przechodzi przez niego prawie bez zmian. Błąd zgłosi dopiero baza, a sterownik zamieni jej odpowiedź na SQLException. Wysyłanie i zamiana typów to jego praca.',
    47: 'Jedna wersja sterownika obsługuje wiele wersji serwera. Zakres podaje dokumentacja. Program nie wymaga kompilacji, bo zna tylko interfejsy.',
    48: 'Metody JDBC są takie same dla obu baz. Do tego sprawdź zapytania używające funkcji tylko z MySQL, bo sterownik ich nie przetłumaczy.',
    49: 'Czasem warto, np. dla JSONB. Trzymaj to w jednym miejscu, żeby zmiana bazy dotknęła jednej klasy. Import wymaga też sterownika przy kompilacji, więc runtime nie wystarczy.',
    50: 'Zwykłe rzutowanie zawiedzie, gdy połączenie pochodzi z puli, bo jest owinięte w jej klasę. unwrap schodzi przez opakowania do prawdziwego obiektu.',
    51: 'spring.datasource.url wystarczy, o ile sterownik jest w projekcie: początek adresu mówi, którego użyć. Ręczny wpis tylko dokłada miejsce na literówkę.',
    52: 'Bez adresu Spring nie wie, do jakiej bazy szukać sterownika. Często wczytał się inny profil i plik z ustawieniami został pominięty. Do hasła jeszcze nie doszło.',
    53: 'Ustaw zmienną środowiskową tam, gdzie działa aplikacja. Klamry miał zastąpić Spring przed łączeniem. Sterownik dostał napis, który nie zaczyna się od jdbc:.',
    54: 'Podawaj je osobno. Adres łatwo trafia do logów i zgłoszeń błędów, a te czyta wiele osób. W pamięci programu hasło musi być, bo inaczej nie da się zalogować.',
    55: 'W H2 opcja INIT w adresie wykona dowolny SQL, a przez niego także kod. Przyjmuj tylko nazwę z gotowej listy, a adres składaj sam. Sterownik wierzy temu, co dostał.',
    56: 'Każda zbędna biblioteka to dłuższy start i kolejne aktualizacje bezpieczeństwa. Dziurawy sterownik szkodzi nawet wtedy, gdy go nie używasz. Wrócić może jedną linią w pom.xml.',
    57: 'Sterownik to kod jak każdy inny, więc aktualizuj go regularnie. Skaner porównuje twoje wersje z listą znanych luk. Testy i wyjątki o lukach nic nie mówią.',
    58: 'Lista należy do całego serwera, a sterownik do zatrzymanej aplikacji, więc jej klas nie da się usunąć z pamięci. Po wielu wdrożeniach pamięci zabraknie. Porządna pula sprząta przy zamykaniu.',
    59: 'Baza potrzebuje kilku sekund, a potem już działa. W Compose pomaga też healthcheck i depends_on z warunkiem service_healthy. Limit prób jest ważny: zły adres nigdy nie zadziała.',
    60: 'Wynik będzie ten sam, a po wielu próbach konto może zostać zablokowane. Sieć, start i przeciążenie mijają same. Rozróżnisz je po kodzie: 28P01 to złe hasło w PostgreSQL.',
    61: '100 ms, 200 ms, 400 ms. Przy stałej, krótkiej przerwie sto kopii aplikacji zasypie wstający serwer prośbami. Dodaj trochę losowości, żeby nie pytały wszystkie naraz.',
    62: 'Liczba oznacza limit czekania w sekundach. Sterownik wysyła małe pytanie i czeka na odpowiedź. O uprawnieniach dowiesz się dopiero z prawdziwego zapytania.',
    63: 'Wystarczy plik jar, na każdym systemie. Starsze typy wymagały programu bazy zainstalowanego obok. Dzisiejsze sterowniki dużych baz są właśnie typu 4.',
    64: 'PostgreSQL zwraca false, a mimo to jest świetnym wyborem: jego twórcy po prostu nie przeszli pełnego zestawu testów. H2 zwraca true. O szybkości to nic nie mówi.',
    65: 'DatabaseMetaData ma wiele takich metod. Przydają się w kodzie dla różnych baz, np. w bibliotekach. Nazwa bazy nie wystarczy, bo możliwości zmieniają się z wersją.',
    66: 'IDE podaje programowi wszystkie zależności, a zwykły jar ich nie zawiera. Spring Boot pakuje je razem z aplikacją. Zły port dałby „refused”, a nie „No suitable driver”.',
    67: 'Klasa jest w pliku, ale nikt nie wie, że to sterownik. Wtyczka do sklejania musi łączyć te pliki. W Maven Shade robi to ServicesResourceTransformer.',
    68: 'Zmiana bazy wymagałaby zmian w Javie i nowej kompilacji. Wystarczy adres w ustawieniach. Potrzebny byłby też inny scope, bo runtime nie pokaże tej klasy kompilatorowi.',
    69: 'Samo sprawdzenie adresu i rejestracja działają bez serwera. Dlatego brak bazy wychodzi dopiero w tym miejscu, a nie przy starcie programu.',
    70: 'Gdy żaden nie pasuje, rzuca SQLException z kodem 08001. Połączenia nie otwiera, więc nadaje się do szybkiego sprawdzenia, czy adres i biblioteka pasują do siebie.',
    71: 'Wszystko po drodze działa, bo komunikat napisał sam serwer. Szukaj w nazwie, schemacie albo migracjach. Częsta przyczyna: połączenie z inną bazą, niż myślisz.',
    72: 'Np. org.h2.Driver. Dzięki temu Java wie, co załadować, bez przeglądania całego jara. To zwykły tekst: otworzysz go, bo jar jest plikiem zip.',
    73: 'Każdy odpowiada tylko na swój początek adresu, więc sobie nie przeszkadzają. Częsty układ: H2 do prób lokalnych, PostgreSQL na serwerze.',
    74: 'HikariCP używa sterownika pod spodem i oddaje ci połączenia na chwilę. Bez puli każde otwarcie to nowe logowanie, a bez sterownika pula nie miałaby czego przechowywać.',
    75: 'Każda aplikacja ładuje własne klasy, więc wersje się nie pogryzą. We wspólnym lib może być tylko jedna i obie muszą jej używać.',
    76: 'Rejestrujesz go na czas testu pod własnym adresem i usuwasz po teście. Złe zapytanie sprawdza co innego: baza wtedy działa i odpowiada. Awaria to brak odpowiedzi.',
    77: 'Lista jest wspólna dla całego programu, a ServiceLoader czyta pliki tylko raz. Przywracaj w finally. Objaw myli: pada test, który niczego złego nie zrobił.',
    78: 'Przy zgłoszeniu błędu od razu wiadomo, z czym rozmawia aplikacja. To jedna linia i kilka milisekund. Hasło w logu zostałoby w każdej jego kopii.',
    79: 'Samo require szyfruje, ale nie sprawdza, czy po drugiej stronie jest właściwy serwer. Ktoś w środku mógłby się pod niego podszyć. verify-full porównuje certyfikat i nazwę.',
    80: 'Baza wysyła bajty we własnym zapisie, a sterownik wie, jak je odczytać. Dlatego rows.getInt() działa tak samo dla każdej bazy. DriverManager kończy pracę na połączeniu.',
    81: 'Początek adresu i biblioteka muszą dotyczyć tej samej bazy. W innej parze sterownik jest, ale odpowie „nie mój adres” i dostaniesz „No suitable driver”.',
    82: 'To część standardu JDBC, więc wygląda tak samo dla każdej bazy. Opcje, szybkość i obsługiwane wersje każdy sterownik ma własne.',
    83: 'Każde zapytanie to podróż tam i z powrotem. Brak indeksu wydłużyłby czas w bazie, a ten wynosi 1 ms. Pomaga mniej zapytań albo bliższy serwer.',
    84: 'JDK daje interfejsy, a każdy producent swoją implementację. Gdyby sterowniki były w JDK, poprawka do jednej bazy czekałaby na nowe wydanie Javy.',
    85: 'API wołasz ty, a SPI wypełnia dostawca. Tak samo działają inne części Javy, np. dostawcy kryptografii. Znajduje ich ServiceLoader.',
    86: 'Zależność wpisuj do pom.xml lub build.gradle, wtedy każdy ma to samo. Ustawienie w IDE zostaje na jednym komputerze i nie trafia do repozytorium.',
    87: 'Podaje to, co naprawdę zostało załadowane, a nie to, co miało być. SELECT version() powie o serwerze, a nie o sterowniku. To dwie różne liczby.',
    88: 'Sklejony SQL wyśle bez pytania, bo nie wie, która część przyszła od klienta. Bezpieczny jest PreparedStatement ze znakami zapytania: wartości idą wtedy osobno.',
    89: 'Zwykłe sterowniki mają taki plik i zapisują się na listę same. Własny, np. do testu awarii, trzeba zgłosić ręcznie i po teście usunąć.',
    90: 'Dopiero potem sterownik otwiera połączenie i loguje się. Dlatego przy „No suitable driver” hasło nie ma znaczenia: nikt go jeszcze nie wysłał.',
    91: 'Dodaj, że sterowniki rejestrują się same dzięki ServiceLoader, a wygrywa pierwszy, który się połączy. Gotowe połączenia trzyma pula, a nie DriverManager.',
    92: 'Klasę wczyta ServiceLoader na podstawie pliku w jarze. Wyjątkiem bywają stare serwery z nietypowym ładowaniem klas. Kompilacji ta linia nigdy nie dotyczyła.',
    93: 'DriverManager za każdym razem otwiera nowe połączenie, a to kosztuje. W programie, który łączy się raz, nie ma to znaczenia. DataSource działa z każdą bazą.',
    94: 'Kod zna tylko java.sql, więc skompiluje się także bez sterownika. Braku dowiesz się przy getConnection(). Pozostałe trzy zdania to skrót całej lekcji.',
    95: 'Wypisz listę sterowników i adres bez hasła. Zwykle od razu widać winnego. Złe hasło i brak uprawnień mają inne komunikaty, bo wtedy sterownik już pracuje.',
    96: 'Potem zależność, a na końcu dostępność serwera: PostgreSQL używa 08001 także przy braku odpowiedzi. Hasło ma inny kod, 28P01, więc jego zmiana nic nie da.',
    97: 'Idziesz tą samą drogą co połączenie, więc zatrzymasz się w miejscu awarii. Zaczynanie od hasła lub tabeli sprawdza etap, do którego program mógł w ogóle nie dojść.',
    98: 'Kolejno: jdbc, baza, serwer, port, nazwa bazy. Trzeci adres jest podstępny: sterownik uzna całe „5432:baza:sklep” za nazwę bazy i połączy się z twoim komputerem.',
    99: 'Dlatego projekty mają opis uruchomienia albo plik docker-compose.yml. System i IDE mogą być inne: Java i sterownik typu 4 działają wszędzie tak samo.',
    100: 'A gdy coś nie działa, kod błędu powie, na którym etapie. Gotowe połączenia trzyma pula, a zapytania sprawdza dopiero baza, więc od sterownika tego nie oczekuj.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: własny sterownik na niby', t: 'Żeby zobaczyć, jak `DriverManager` pyta, zapisujemy na listę dwa własne sterowniki. Nie łączą się z niczym, tylko wypisują, że ktoś zapytał.\n\n1. **Adres `jdbc:kot:`**: listonosz pyta „psa”, dostaje `null` i idzie do „kota”. Kot rozpoznaje adres i oddaje połączenie.\n2. **Kolejność** jest taka jak kolejność zapisania na listę.\n3. **Adres `jdbc:ryba:`**: odmawiają wszyscy. Na końcu wyjątek z kodem 08001. Nikt nie próbował niczego łączyć, zawiodło samo szukanie.\n4. **`getDriver()`** pyta tylko „kto zna ten adres?” i niczego nie otwiera.\n5. **Sprzątanie.** Lista jest jedna dla całego programu, więc na końcu wypisujemy z niej oba sterowniki.\n\nPrawdziwy sterownik robi to samo, tylko zamiast napisu otwiera połączenie z serwerem.', k: String.raw`import java.lang.reflect.*;
import java.sql.*;

class NaNiby implements Driver {
    private final String nazwa;
    NaNiby(String nazwa) { this.nazwa = nazwa; }

    @Override public boolean acceptsURL(String url) { return url.startsWith("jdbc:" + nazwa + ":"); }

    @Override public Connection connect(String url, Properties info) {
        boolean moj = acceptsURL(url);
        System.out.println("  pytam: " + nazwa + ", odpowiedź: " + (moj ? "to do mnie" : "null"));
        if (!moj) return null;                                   // umowa: cudzy adres to null, nie wyjątek
        return (Connection) Proxy.newProxyInstance(NaNiby.class.getClassLoader(), new Class<?>[]{Connection.class},
                (obiekt, metoda, argumenty) -> metoda.getName().equals("getCatalog") ? "baza " + nazwa : null);
    }

    @Override public DriverPropertyInfo[] getPropertyInfo(String url, Properties info) { return new DriverPropertyInfo[0]; }
    @Override public int getMajorVersion() { return 1; }
    @Override public int getMinorVersion() { return 0; }
    @Override public boolean jdbcCompliant() { return false; }
    @Override public java.util.logging.Logger getParentLogger() { return null; }
    @Override public String toString() { return nazwa; }
}

Collections.list(DriverManager.getDrivers()).forEach(d -> {       // na czas próby zostają tylko nasze
    try { DriverManager.deregisterDriver(d); } catch (SQLException e) { throw new IllegalStateException(e); }
});
Driver pies = new NaNiby("pies"), kot = new NaNiby("kot");
DriverManager.registerDriver(pies);
DriverManager.registerDriver(kot);
for (String adres : List.of("jdbc:kot:mruczek", "jdbc:ryba:nemo")) {
    System.out.println(adres);
    try (Connection connection = DriverManager.getConnection(adres)) {
        System.out.println("  połączono: " + connection.getCatalog());
    } catch (SQLException e) {
        System.out.println("  " + e.getSQLState() + ", " + e.getMessage());
    }
}
System.out.println("getDriver: " + DriverManager.getDriver("jdbc:pies:azor"));
DriverManager.deregisterDriver(pies);
DriverManager.deregisterDriver(kot);
// jdbc:kot:mruczek
//   pytam: pies, odpowiedź: null
//   pytam: kot, odpowiedź: to do mnie
//   połączono: baza kot
// jdbc:ryba:nemo
//   pytam: pies, odpowiedź: null
//   pytam: kot, odpowiedź: null
//   08001, No suitable driver found for jdbc:ryba:nemo
// getDriver: pies`,
    grafika: { plik: 't-gdzie-stanelo', svg: ['tabele', { title: 'Na którym kroku stanęło?', alt: 'Tabela pięciu kroków łączenia. Brak sterownika i literówka w początku adresu dają No suitable driver. Zła nazwa serwera daje UnknownHostException. Zły port daje Connection refused. Złe hasło daje kod 28P01. Zła nazwa bazy daje kod 3D000.', note: 'Komunikat wskazuje krok. Wszystko przed nim już działa.', tables: [{ name: 'Droga do PostgreSQL', cols: ['krok', 'co zobaczysz', 'co sprawdzić'], rows: [['1. szukanie sterownika', 'No suitable driver', 'zależność, początek adresu'], ['2. nazwa serwera', 'UnknownHostException', 'nazwa, DNS, VPN'], ['3. port', 'Connection refused', 'czy serwer działa'], ['4. logowanie', '28P01', 'login i hasło'], ['5. wybór bazy', '3D000', 'koniec adresu']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'host', '4,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: lekarz od połączeń', t: 'Program dostaje adres, login i hasło, a oddaje jedno zdanie: co jest nie tak i kto ma to naprawić. Taki mały test warto mieć w każdym projekcie. Uruchamiasz go na serwerze, zanim zaczniesz zmieniać ustawienia.\n\n1. **Najpierw sterownik.** `getDriver()` odróżnia brak biblioteki od milczącego serwera. Oba dałyby ten sam kod 08001.\n2. **Potem połączenie.** Dopiero tu coś jedzie przez sieć. Limit czasu sprawia, że odpowiedź przyjdzie w kilka sekund.\n3. **Przyczyna w środku.** Przy PostgreSQL odmowę portu poznasz po `getCause()`.\n4. **Hasła nie wypisujemy**, a z adresu usuwamy wszystko po `?` i `;`, bo ktoś mógł je tam wpisać.\n5. **Pięć przypadków** sprawdzamy bez żadnego serwera: port jest zamknięty, bo sami go przed chwilą zwolniliśmy.', k: String.raw`import java.net.*;
import java.sql.*;

static String zbadaj(String adres, String login, String haslo) {
    try {
        DriverManager.getDriver(adres);
    } catch (SQLException e) {
        return "nie znam takiego adresu: sprawdź zależność i początek adresu";
    }
    try (Connection connection = DriverManager.getConnection(adres, login, haslo)) {
        return "działa: " + connection.getMetaData().getDatabaseProductName();
    } catch (SQLException e) {
        for (Throwable t = e; t != null; t = t.getCause()) {
            if (t instanceof ConnectException) return "sterownik jest, ale nikt nie słucha: sprawdź serwer i port";
        }
        return switch (String.valueOf(e.getSQLState())) {
            case "28000", "28P01" -> "serwer odpowiada: zły login lub hasło";
            case "3D000", "90146" -> "logowanie działa: nie ma takiej bazy";
            default -> "inny kłopot, kod " + e.getSQLState();
        };
    }
}

static String bezSekretow(String adres) {
    return adres.replaceAll("[?;].*", "").replaceAll(":\\d{4,5}/", ":PORT/");
}

int zamknietyPort;
try (ServerSocket s = new ServerSocket(0)) { zamknietyPort = s.getLocalPort(); }

try (Connection otwarta = DriverManager.getConnection("jdbc:h2:mem:sklep", "sa", "tajne")) {
    String[][] proby = {
            {"jdbc:h2:mem:sklep", "sa", "tajne"},
            {"jdbc:h2:mem:sklep", "sa", "zgaduję"},
            {"jdbc:h2:mem:sklepik;IFEXISTS=TRUE", "sa", ""},
            {"jdbc:postgres://localhost:5432/sklep", "sa", ""},
            {"jdbc:postgresql://localhost:" + zamknietyPort + "/sklep?connectTimeout=5", "sa", ""}};
    for (String[] p : proby) System.out.println(bezSekretow(p[0]) + "\n  " + zbadaj(p[0], p[1], p[2]));
}
// jdbc:h2:mem:sklep
//   działa: H2
// jdbc:h2:mem:sklep
//   serwer odpowiada: zły login lub hasło
// jdbc:h2:mem:sklepik
//   logowanie działa: nie ma takiej bazy
// jdbc:postgres://localhost:PORT/sklep
//   nie znam takiego adresu: sprawdź zależność i początek adresu
// jdbc:postgresql://localhost:PORT/sklep
//   sterownik jest, ale nikt nie słucha: sprawdź serwer i port` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Działa w IntelliJ, nie działa po zbudowaniu.** Sterownik ma `scope test` albo nie trafił do pliku jar.\n- **Działa w testach, nie na serwerze.** W testach jest H2, a na serwerze brakuje sterownika PostgreSQL.\n- **`ClassNotFoundException: com.mysql.jdbc.Driver`.** To stara nazwa klasy. Usuń ją z ustawień.\n- **`Unsupported or unrecognized SSL message`.** Klient chce szyfrowania, a serwer go nie ma, albo to zły port.\n- **`The authentication type 10 is not supported`.** Sterownik PostgreSQL jest za stary dla tego serwera.\n- **Aplikacja czeka przy starcie i milczy.** Zapora połyka pakiety. Ustaw limit łączenia.\n- **`UnsupportedClassVersionError`.** Sterownik wymaga nowszej Javy.' },
];
