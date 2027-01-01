// 10/11 Fabryka połączeń: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Do tej pory DAO dostawało gotowe połączenie. Ktoś jednak musi je otworzyć: znać adres bazy, login i hasło. Zrobisz klasę, która zajmuje się tylko tym.\n\nPo tej lekcji będziesz umieć:\n\n- trzymać dane dostępu w jednym miejscu,\n- powiedzieć, kto ma zamknąć połączenie,\n- podać kilku DAO to samo połączenie w jednej transakcji,\n- podmienić bazę w teście bez zmiany kodu DAO.' },
    2: { t: '`ConnectionFactory` to klasa, która otwiera połączenia. Zna adres bazy, użytkownika i hasło. Reszta programu prosi ją o połączenie i nie zna tych danych.\n\nZmienia się hasło? Poprawiasz jedno miejsce, a nie dwadzieścia DAO. W tym samym miejscu ustawisz limit czasu, strefę czasową i szyfrowanie, więc każde połączenie dostanie to samo.' },
    3: { t: 'Gość prosi w recepcji o klucz. Nie wie, gdzie leżą klucze ani jaki jest kod do szafki. Po pobycie klucz oddaje. Fabryka to recepcja, DAO to gość, a połączenie to klucz. Nieoddanych kluczy w końcu zabraknie.\n\nGdy hotel zmieni kod do szafki, dowiaduje się o tym tylko recepcja. Żaden gość nic nie zauważy.' },
    4: { t: 'Ta sama zmiana, dwie różne ilości pracy. Przy kopiach adresu najgorsze jest jedno pominięte miejsce: program działa, ale część danych czyta ze starej bazy, a część z nowej:' },
    5: { t: 'Dane dostaje w konstruktorze, więc w teście podasz inne. Fabryka sama nie trzyma żadnego połączenia, tylko je wydaje. Jej pola się nie zmieniają, więc jeden obiekt może obsłużyć cały program i wiele wątków:' },
    6: { t: 'Metoda otwiera połączenie, więc sama je zamyka. Zrobi to także po wyjątku, bo pilnuje tego `try` z zasobami. Zamykanie idzie od końca: najpierw polecenie, potem połączenie:' },
    7: { t: 'Każde `open()` daje nowe, osobne połączenie. Dwa połączenia to dwie transakcje: jedno nie widzi niezatwierdzonych zmian drugiego, a `rollback()` cofa tylko własne. Mogą też na siebie czekać, nawet w tym samym programie:' },
    8: { t: 'Można napisać `ConnectionFactory.getConnection()` ze stałymi w środku. To krótkie, ale DAO jest wtedy na stałe związane z jedną bazą.\n\nObiekt podany w konstruktorze łatwo podmienić w teście. Dlatego wybieraj obiekt. Wystarczy jeden, utworzony przy starcie i podany wszystkim. Singleton z `getInstance()` też jest jeden, ale klasy sięgają po niego po cichu i test nie ma jak podać innego.' },
    9: { t: '- Małe programy i narzędzia bez Springa.\n- Testy: ta sama klasa DAO na bazie H2 w pamięci.\n- Start w Dockerze: kilka prób połączenia z rosnącą przerwą, bo baza wstaje wolniej niż program.\n- W większych programach tę rolę ma `DataSource`, zwykle z pulą połączeń. O tym za kilka lekcji.' },
    10: { t: '- Adres i hasło skopiowane do każdego DAO.\n- Jedno połączenie w polu `static` dla wszystkich: transakcje różnych osób się mieszają.\n- Brak zamknięcia: po jakimś czasie baza odmawia nowych połączeń.\n- Hasło w kodzie, a kod w repozytorium Git.\n- Hasło w adresie po `?password=`: błąd „No suitable driver” wypisuje cały adres, razem z hasłem.\n- Ponawianie prób przy złym haśle: wynik będzie ten sam, a konto może się zablokować.\n- Baza H2 `mem` bez `DB_CLOSE_DELAY=-1` znika po zamknięciu ostatniego połączenia.' },
    11: { t: 'Drugi adres różni się jedną literą i nikt tego nie widzi. Kompilator sprawdza tylko, że to tekst, więc pomyłka wyjdzie dopiero przy pierwszym zamówieniu:' },
    12: { t: 'Start programu tworzy jedną fabrykę i podaje ją wszystkim. Z konstruktorów od razu widać, kto korzysta z bazy. Słowo `DriverManager` powinno pojawiać się w całym projekcie tylko raz, w fabryce:' },
    13: { t: '- Pojedyncze, niezależne zapytania: DAO z fabryką.\n- Kilka zapisów razem: usługa otwiera jedno połączenie i podaje je DAO.\n- Serwer z wieloma użytkownikami: `DataSource` z pulą.\n- Test: fabryka z adresem bazy testowej.\n- Test awarii: fabryka, która zawsze rzuca `SQLException`.' },
    14: { t: 'Fabryka trzyma dane dostępu w jednym miejscu i otwiera nowe połączenia. Kto połączenie otworzył, ten je zamyka. Kroki jednej transakcji muszą dostać to samo połączenie. Hasło nadal nie może leżeć w kodzie: skąd je wziąć, pokażą dwie następne lekcje.' },
  },
  o: {
    1: { C: 'Żeby program nie potrzebował sterownika bazy' },
    16: { D: 'Baza sama ponowi wpłatę przy następnym połączeniu' },
    17: { A: 'Pole static nie może trzymać obiektu Connection' },
    18: { B: 'Stała jest wczytywana przy każdym zapytaniu', C: 'Fabryka nie może mieć pól prywatnych' },
    21: { D: 'Po jednym na każdy wątek' },
    22: { B: 'Tak, ale open() trzeba oznaczyć synchronized', C: 'Nie, bo open() odda im to samo połączenie' },
    23: { D: 'Tak, o ile autocommit jest wyłączony' },
    24: { A: 'Za dużo tabel w jednej bazie', B: 'Za długie zapytania SELECT', D: 'Za mało fabryk w programie' },
    26: { C: 'Osobną fabrykę dla każdego DAO' },
    27: { B: 'Zamiana kolejności INSERT i SELECT', C: 'Pominięcie wyjątku i praca bez bazy', D: 'Dłuższy setQueryTimeout' },
    29: { D: 'Zwiększyć w bazie limit połączeń do 500' },
    30: { A: 'Indeksu na dużej tabeli', B: 'Wywołania isValid() po otwarciu', C: 'Zamknięcia poprzedniego połączenia' },
    31: { B: 'Limit działa tylko przy pierwszym połączeniu', C: 'Zapytania w JDBC nie mają limitów', D: 'Limit trzeba podać w SQL, po słowie LIMIT' },
    32: { B: 'Tylko kod błędu, bez adresu', D: 'Pełną treść pliku z ustawieniami' },
    33: { A: 'PostgreSQL nie przyjmuje parametrów w adresie', C: 'Login w adresie musi być zapisany wielką literą' },
    34: { B: 'null, bo H2 nie potrzebuje adresu', C: 'Fabrykę z hasłem administratora' },
    35: { D: 'Usunąć DB_CLOSE_DELAY z obu adresów i trzymać jedno połączenie' },
    36: { B: 'Przy starcie maszyny wirtualnej', D: 'Przy tworzeniu obiektu fabryki' },
    38: { A: 'Żeby ukryć hasło przed innymi klasami', B: 'Żeby metody statyczne widziały pola' },
    39: { B: 'Singleton, bo tylko on daje jeden obiekt', C: 'Singleton w teście, a zwykły obiekt na produkcji', D: 'Żaden, fabrykę trzeba tworzyć w każdej metodzie' },
    40: { B: 'W klasie Order, przed zapisem', D: 'W mapperze, przy pierwszym wierszu' },
    41: { D: 'Nic, bo baza w tym czasie nic nie robi' },
    42: { A: 'Zapytania same dostają parametry', B: 'Sterownik nie jest potrzebny', C: 'Połączenie zostaje otwarte dla następnych' },
    43: { B: 'Zadziała, bo pole utrzyma połączenie otwarte', C: 'Fabryka otworzy je ponownie', D: 'Pole samo zmieni się na null' },
    44: { A: 'Pełny wynik, bo wiersze są już w pamięci', B: 'Pierwszy wiersz i nic więcej', D: 'Nowy wynik z osobnym połączeniem' },
    46: { A: 'switch nie działa z tekstem', B: 'Program nie ruszy, gdy nazwa jest nieznana', C: 'Testy dostaną pustą bazę produkcji' },
    47: { D: 'Bez hasła, bo nie zmienia danych' },
    48: { B: 'Tak, bo sterownik odrzuci każdy INSERT' },
    49: { C: 'Bo DAO nie ma dostępu do metod Connection' },
    50: { C: 'Trafi do następnego wywołania open()' },
    51: { D: 'Fabryka i klasy testów DAO' },
    52: { A: 'Oba przechowują wynik ostatniego zapytania', D: 'Oba działają tylko w Springu' },
    53: { D: 'W serwerze, jeśli ma tylko jedną tabelę' },
    54: { A: 'Konstruktor nie może rzucić SQLException', B: 'DAO nie użyje wtedy PreparedStatement' },
    55: { C: 'Fabryka, bo musi otworzyć je ponownie', D: 'Nikt, sterownik zawsze połączy się sam' },
    56: { A: 'Zapytania po przerwie oddają stare wyniki', D: 'Zmiany po przerwie zapisują się bez commit' },
    57: { A: 'DriverManager łączy się tylko z H2', D: 'DriverManager nie przyjmuje loginu i hasła' },
    58: { A: 'Wyłączyć sieć na komputerze z testami', B: 'Usunąć tabelę przed testem', C: 'Podać null zamiast fabryki' },
    59: { B: 'Supplier oddaje tylko typy proste', C: 'Supplier można wywołać tylko raz', D: 'Supplier sam zamyka to, co oddał' },
    60: { A: 'O usunięciu kodu błędu z opisu', B: 'O dopisaniu loginu i hasła', D: 'O ponownym otwarciu połączenia' },
    61: { A: 'Baza odrzuca połączenia', C: 'Pula oddaje te same połączenia', D: 'Program wykonuje same odczyty' },
    62: { A: 'Zawsze będzie dokładny, bo ++ to jedna operacja', B: 'Może być za duży', C: 'Program się nie skompiluje' },
    64: { D: 'Rzuca SQLException' },
    65: { D: 'Zmiany zapisze następne połączenie' },
    66: { B: 'Dziesięć, żeby zawsze było wolne', C: 'Dwa: jedno do odczytu, drugie do zapisu' },
    67: { B: 'Usługa w systemie, która uruchamia bazę', C: 'Klasa z adresem i loginem' },
    69: { C: 'Docker przekieruje port do sąsiada' },
    70: { A: 'Wolniejsze zapytania, bo baza też to zapisuje', C: 'Pusty log, bo wpisy się powtarzają' },
    71: { C: 'Z DAO, przez metodę getConnection()', D: 'Nie trzeba, tabele powstaną przy INSERT' },
    72: { B: 'Połączenie, dla którego isClosed() daje true', D: 'Ostatnie działające połączenie' },
    73: { C: 'isValid() cofa otwartą transakcję' },
    74: { A: 'Użyć jednej i dopisywać nazwę bazy w SQL', B: 'Zmieniać adres w fabryce przed zapytaniem' },
    75: { D: 'Nie, trzeba użyć setReadOnly na drugiej' },
    76: { B: 'Same logują się ponownie nowym hasłem', D: 'Zostają, ale tylko do odczytu' },
    77: { C: 'Wyłączyć hasła na czas zmiany', D: 'Zmienić hasło w kodzie i w bazie dokładnie o tej samej godzinie' },
    78: { B: 'Po trzech próbach wyjątek i tak wyjdzie', C: 'Metoda odda null i program pójdzie dalej' },
    80: { A: 'Hasło jest zapisane w zmiennej', B: 'Fabryka zajmuje za dużo pamięci', D: 'Metoda nie obsługuje SQLException' },
    81: { A: 'Zostawić, powtórki są czytelniejsze', C: 'Wyłączyć autocommit na stałe w fabryce', D: 'Przenieść commit do każdego DAO' },
    82: { A: 'O ukrycie obu, bo zmian i tak nie ma', C: 'O wykonanie commit zamiast rollback' },
    83: { C: 'Baza sama podniesie limit do 200' },
    84: { D: 'Klasy domenowe, np. User' },
    85: { C: 'CREATE TABLE usunie istniejące wiersze' },
    86: { B: 'Ma jedno pole static Connection dla wszystkich metod' },
    87: { B: 'Dodać czwartą i zostawić stare dla starego kodu', C: 'Usunąć wszystkie i pisać adres w DAO' },
    88: { A: 'Baza nie wyłączy się po rozłączeniu', B: 'Połączenia przestaną wygasać', D: 'Sterownik zamieni to na socketTimeout' },
    89: { A: 'Dłuższy adres, trudny do pomylenia', C: 'Komentarz „uważaj” przy adresie produkcji', D: 'setReadOnly(true) w kodzie fabryki' },
    90: { B: 'Zapis i usunięcie próbnego klienta', C: 'COUNT(*) na największej tabeli' },
    91: { D: 'Żadne, dopóki nie wywołasz close()' },
    92: { A: 'Tak, trzeba wywołać close() w finally', B: 'Tak, fabrykę', D: 'Tak, polecenie z drugiego zasobu' },
    93: { C: 'W klasie DAO, przy każdym prepareStatement', D: 'W kolumnach, przez typ VARBINARY' },
    94: { A: 'Dopisać nazwę programu do nazw tabel', C: 'Nic, baza nie rozróżnia połączeń' },
    95: { B: 'close() można dodać tylko w klasie z interfejsem', C: 'Zamyka ją baza po ostatnim połączeniu', D: 'Zamyka ją pierwsze DAO, które skończy pracę' },
    96: { B: 'W skróceniu nazw kolumn', D: 'W usunięciu try z zasobami' },
    97: { A: 'Nie, usługa nie może mieć w polu fabryki', C: 'Tak, żeby mogła pisać własne zapytania', D: 'Nie, bo powstaną wtedy dwie bazy' },
    98: { C: 'Nowa fabryka przy każdej prośbie' },
  },
  w: {
    1: 'Reszta programu prosi o połączenie i nie zna szczegółów, więc zmiana hasła to jedna poprawka zamiast dwudziestu. Fabryka nie przyspiesza zapytań, a sterownika nadal potrzebuje, bo sama z niego korzysta.',
    2: 'Każde getConnection() tworzy nowe, osobne połączenie, a == pyta, czy to ten sam obiekt. Adres jest ten sam, więc oba widzą tę samą bazę, ale mają osobne transakcje. Dopiero pula potrafi oddać używane wcześniej.',
    3: 'Baza H2 mem bez DB_CLOSE_DELAY=-1 znika razem z ostatnim połączeniem, a z nią tabela. Drugie otwarcie tworzy nową, pustą bazę o tej samej nazwie. Kod 42S04 to właśnie brak tabeli w pustej bazie.',
    4: 'DB_CLOSE_DELAY=-1 każe bazie żyć do końca programu, więc tabela przetrwała zamknięcie połączenia. Nic do niej nie wpisano, dlatego COUNT(*) daje 0. COUNT bez wierszy nigdy nie oddaje null.',
    5: 'DriverManager pyta kolejne sterowniki, czy znają początek adresu. Żaden nie zna h3, więc zobaczysz „No suitable driver”. Do sprawdzania hasła i tabel nawet nie doszło. Klasa 08 to kłopoty z połączeniem.',
    6: 'H2 mem utworzyło nową bazę o złej nazwie, bez żadnego ostrzeżenia, a IF NOT EXISTS dorobiło w niej pustą tabelę. Raport pokaże zero i wygląda to na brak danych. Tak kończy się adres skopiowany w kilka miejsc.',
    7: 'try zamyka każdy zasób z nawiasu, także taki, który przyszedł z zewnątrz, a obie zmienne wskazują na jedno połączenie. Usługa nie zrobi już commit. Zamyka tylko ten, kto otworzył.',
    8: 'Każde połączenie to osobna transakcja, a niezatwierdzone zmiany widzi tylko to, które je zrobiło. Dlatego kroki jednej sprawy muszą dostać to samo połączenie. Inaczej drugi krok nie zobaczy pierwszego.',
    9: 'Rekord w toString() pokazuje każde pole z nazwą, a log i opis wyjątku właśnie jego używają. Java nie wie, że jedno z pól jest tajne. Przy danych logowania napisz własne toString() bez hasła.',
    10: 'Zamkniętego połączenia nie da się wskrzesić: H2 zgłasza, że obiekt jest zamknięty. Poproś fabrykę o nowe. Dlatego nie trzymaj połączenia w polu na zapas, bo ktoś może je zamknąć wcześniej.',
    11: 'isValid(1) pyta bazę, czy odpowiada, i czeka najwyżej sekundę. Po close() połączenie nie jest już ważne, więc wynik to false, a nie wyjątek. Samo isClosed() nie zauważy zerwanej sieci.',
    12: 'rollback cofa wszystko od ostatniego commit na tym połączeniu, także zamówienie Anny. Baza nie wie, że wiersze pochodzą od dwóch osób. Dlatego każda prośba na serwerze potrzebuje własnego połączenia.',
    13: 'Klasa 28 to logowanie, a 08 brak połączenia. Baza odpowiedziała, tylko nie wpuściła. Ponawianie nic tu nie da, trzeba poprawić dane, a zbyt wiele prób może zablokować konto.',
    14: 'Zasada jest prosta: kto otworzył, ten zamyka. Połączenie jest w nawiasie try, więc zamknięcie nastąpi też po wyjątku. Fabryka oddała je i już go nie pamięta, a baza zamknie dopiero zerwane.',
    15: 'Usługa ma jeszcze inne kroki i na końcu commit. Po zamknięciu następne DAO dostałoby błąd, a zmiany mogłyby przepaść. Zamykasz to, co sam otwierasz: polecenie i wynik.',
    16: 'To dwie osobne transakcje i pierwsza jest już zatwierdzona, więc rollback drugiej jej nie dotyczy. Otwórz jedno połączenie w usłudze i podaj je obu metodom. Baza sama niczego nie ponawia.',
    17: 'Zapytania ustawią się w kolejkę, a czyjś rollback cofnie cudzą pracę. Do tego jedno zerwane połączenie zatrzyma cały program. Oszczędność na otwieraniu daje bezpiecznie dopiero pula.',
    18: 'Jedno miejsce ułatwia zmianę, ale to dopiero połowa sprawy. Kod widzi cały zespół, a historia Gita pamięta go na zawsze. Hasło podawaj z zewnątrz: to temat dwóch następnych lekcji.',
    19: 'Każdy może obejrzeć starszą wersję, a kopie repozytorium są na wielu komputerach. Usunięcie całego pliku też nie kasuje historii. Uznaj hasło za znane i ustaw nowe w bazie.',
    20: 'Konstruktor przyjmie każdą fabrykę, więc test podaje H2, a produkcja PostgreSQL. Przy wersji statycznej DAO samo wybiera bazę i test nie ma jak tego zmienić. Zamykać trzeba w obu przypadkach.',
    21: 'Fabryka ma tylko dane dostępu i nic nie trzyma otwartego, więc wszyscy mogą używać tego samego obiektu. Nowe jest każde połączenie, a nie fabryka. Dwie bazy to dwa obiekty.',
    22: 'Wątki tylko czytają niezmienne pola, a każde open() tworzy nowe połączenie, więc nie ma o co się bić. synchronized niepotrzebnie ustawiłoby je w kolejce. Dzielić nie należy samego połączenia.',
    23: 'Wątki dzieliłyby transakcję i autocommit, więc commit jednego zatwierdzi pół pracy drugiego. Często też czekałyby na siebie. Osobne połączenie dla każdego kosztuje mniej niż szukanie takiego błędu.',
    24: 'Liczba rośnie powoli z każdą prośbą, więc awaria przychodzi po czasie. Szukaj open() poza try z zasobem. Zwiększenie limitu tylko odsunie awarię o kilka godzin.',
    25: 'Trzeba nawiązać połączenie sieciowe, uzgodnić szyfrowanie i sprawdzić hasło, a każdy krok to podróż tam i z powrotem. Często trwa to dłużej niż samo zapytanie. Dlatego serwery używają puli.',
    26: 'Pula trzyma otwarte połączenia i wypożycza je na chwilę, więc koszt otwarcia płacisz raz. Kod DAO prawie się nie zmieni. Jedno wspólne połączenie zmieszałoby transakcje wszystkich użytkowników.',
    27: 'Baza za chwilę odpowie, więc wystarczy poczekać: np. próby co 1, 2 i 4 sekundy. Potrzebny jest jasny koniec i opis, inaczej program czekałby wiecznie na literówkę w adresie.',
    28: 'Dziesiąta próba ze złym hasłem da to samo, a baza może zablokować konto. Ponawiaj tylko to, co samo mija: brak sieci i restart. Kod 28000 zgłoś od razu, z jasnym opisem.',
    29: 'Losowy dodatek rozrzuca próby w czasie, a rosnąca przerwa zmniejsza ich liczbę. Bez tego baza po starcie dostaje wszystkie 500 naraz i znów pada. Większy limit połączeń tego uderzenia nie złagodzi.',
    30: 'Bez limitu program czeka tak długo, jak pozwoli system, czasem kilka minut. Pomaga DriverManager.setLoginTimeout(5) albo parametr w adresie. Lepszy szybki błąd niż cisza.',
    31: 'Logowanie dawno się udało, więc jego limit już nie działa. Dla zapytań jest statement.setQueryTimeout(…), a dla ciszy w sieci zwykle parametr sterownika, np. socketTimeout. Ustaw wszystkie trzy.',
    32: 'Adres pomaga znaleźć literówkę, a przyczyna mówi, czy zawiodła sieć, czy logowanie. Hasło w logu zobaczy za dużo osób. Uwaga: czasem siedzi w samym adresie po ?password=.',
    33: 'Adres trafia do logów i opisów błędów. Sprawdziliśmy: bez sterownika Java pisze „No suitable driver found for…” i podaje cały adres, razem z hasłem. Podawaj login i hasło osobnymi parametrami.',
    34: 'Kod DAO jest ten sam, a dane testowe znikną po teście. Właśnie po to adres przychodzi z zewnątrz. Pamiętaj, że H2 nie jest wierną kopią PostgreSQL, np. inaczej zachowuje się po błędzie w transakcji.',
    35: 'W jednym programie ta sama nazwa oznacza tę samą bazę, a DB_CLOSE_DELAY=-1 zostawia ją po pierwszym teście. Stała kolejność tylko ukryje zależność. Nową nazwę da np. UUID.',
    36: 'Kod używa tylko typów z java.sql, więc się skompiluje, a fabryka tylko zapisze tekst. Sterownika szuka dopiero open(). Zobaczysz „No suitable driver”, więc sprawdź połączenie zaraz przy starcie.',
    37: 'Od JDBC 4 sterownik zgłasza się sam, gdy jego plik jar jest w projekcie. W starym kodzie ta linia nie szkodzi. Java nie ma w sobie sterownika PostgreSQL, więc jar i tak jest potrzebny.',
    38: 'new Database() nic by nie dało, bo wszystko jest statyczne, więc konstruktor private zamyka tę drogę. Hasła to nie ukrywa, robi to private na polu. Wersja z obiektem potrzebuje zwykłego konstruktora.',
    39: 'Jeden obiekt z main też jest jeden, a konstruktor pokazuje, kto go używa. Singleton jest globalny, więc klasy ukrywają, od czego zależą, i test nie ma jak podać innej bazy.',
    40: 'Zamówienie, pozycje i stan magazynu mają się udać razem albo wcale, a transakcja należy do jednego połączenia. Tylko usługa zna całą listę kroków. DAO dostają połączenie jako parametr.',
    41: 'Inni czekają na zablokowane wiersze i na wolne połączenie, choć baza nic nie liczy. Zrób obce wywołanie poza transakcją. Połączenie otwieraj późno i zamykaj szybko.',
    42: 'Metoda otwiera, woła lambdę i zamyka, więc nikt o tym nie zapomni, a w lambdzie zostaje samo zapytanie. Tak działa też JdbcTemplate w Springu. Sterownik i parametry nadal są potrzebne.',
    43: 'withConnection zamyka połączenie zaraz po lambdzie, a pole trzyma tylko ten sam, już zamknięty obiekt. Połączenie jest ważne wyłącznie w środku. Oddawaj z lambdy gotowe dane.',
    44: 'Wynik czyta wiersze przez połączenie, więc razem z nim traci ważność. W naszej próbie next() po close() dało błąd 90007. Zamień wiersze na listę jeszcze w lambdzie.',
    45: 'Kod i zapytania są te same, zmieniają się adres, login i hasło. Dzięki temu na produkcję trafia dokładnie to, co przeszło testy. Skąd brać te wartości, zobaczysz w następnych lekcjach.',
    46: 'Nieznana nazwa wpada w default, więc jedna literówka kieruje testy na prawdziwych klientów. Dla nieznanej nazwy rzuć wyjątek. Gdy musisz mieć wartość domyślną, niech będzie bezpieczna.',
    47: 'Program dostaje tylko to, czego potrzebuje, więc błąd albo włamanie w raportach nie zmieni danych. Konto administratora działałoby zawsze, także przy przypadkowym DROP TABLE.',
    48: 'H2 w naszej próbie przyjęło setReadOnly(true), a potem i tak wykonało INSERT. PostgreSQL traktuje to poważniej, ale program może ustawienie zmienić. Pewne ograniczenie daje prawo nadane w bazie.',
    49: 'Wszystkie połączenia przechodzą przez fabrykę, więc żadne nie zostanie pominięte. Gdyby robiło to każde DAO, jedno by pamiętało, a drugie nie, i godziny różniłyby się między tabelami.',
    50: 'Wyjątek wyszedł z fabryki, zanim oddała połączenie, więc nikt inny nie ma do niego dostępu. Zrób try/catch w fabryce: przy błędzie zamknij i rzuć dalej. To rzadki, ale prawdziwy wyciek.',
    51: 'Wyszukanie „DriverManager” w projekcie powinno dać jeden wynik i to dobry test porządku. Każde dodatkowe miejsce to osobny adres do pilnowania. Testy też mogą dostać fabrykę, tylko z innymi danymi.',
    52: 'DataSource to gotowy interfejs z javax.sql z metodą getConnection(), więc zamiana własnej fabryki jest prosta. Wyniku zapytań żadne nie trzyma. Spring go używa, ale nie jest do niego potrzebny.',
    53: 'Kilka otwarć na uruchomienie to ułamek sekundy, więc pula nic by nie dała. O wyborze decyduje liczba próśb, a nie liczba tabel. Serwer otwiera połączenia tysiące razy i tam pula się opłaca.',
    54: 'Połączenie jest zajęte cały czas, choć używane przez chwilę, a po restarcie bazy takie DAO nie działa do końca życia programu. Bierz połączenie na czas metody i od razu oddawaj.',
    55: 'Trzyma w polu coś, co już nie działa, i żadne następne zapytanie się nie uda. Nowe otwarcie za każdym razem omija ten kłopot. Pula radzi sobie, sprawdzając i wymieniając połączenia.',
    56: 'Obie strony myślą, że połączenie żyje, a pakiety giną po drodze. Program czeka na odpowiedź, która nie przyjdzie. Pomaga limit czasu i skracanie życia połączeń w puli.',
    57: 'W środku fabryka i tak używa DriverManager. Zysk to jedno miejsce na adres, limity i ustawienia oraz możliwość podania innej bazy w teście. Sterownik nadal musi być w projekcie.',
    58: 'Wystarczy krótka lambda, gdy fabryka jest interfejsem, a test jest szybki i zawsze taki sam. null dałby NullPointerException, czyli inny błąd niż przy prawdziwej awarii.',
    59: 'SQLException jest sprawdzany, a Supplier go nie deklaruje, więc kompilator odmówi: „unreported exception SQLException”. Własny interfejs może go zapisać w metodzie. Można też zamienić wyjątek w środku lambdy.',
    60: 'new DataException(opis, e) zachowuje oryginał z kodem błędu i śladem. Bez niego nie dowiesz się, czy zawiodła sieć, czy hasło, a decyzja o ponowieniu zależy właśnie od tego.',
    61: 'Każde otwarcie powinno mieć swoje zamknięcie, więc rosnąca różnica to wyciek. Porównuj oba liczniki. W teście po całej operacji powinny być równe.',
    62: '++ to odczyt, dodanie i zapis, więc dwa wątki odczytają 5 i oba zapiszą 6. W naszej próbie z 200 000 zwiększeń zostało około 91 000. AtomicInteger policzył wszystkie.',
    63: 'Pierwsze trzyma blokadę do końca metody, a metoda czeka na drugie, które czeka na blokadę. Baza nie widzi w tym zakleszczenia. W H2 skończyło się po 2 sekundach błędem HYT00.',
    64: 'insert(Connection connection, User user) nie otwiera, nie zamyka i nie robi commit, bo to należy do tego, kto podał połączenie. Metoda bez tego parametru bierze własne i ma osobną transakcję.',
    65: 'H2 w naszej próbie porzuciło zmianę, a inny sterownik może ją zatwierdzić. Dokumentacja JDBC zaleca zakończyć transakcję przed close(). Pisz więc zawsze commit() albo rollback().',
    66: 'Zapytania idą po kolei, więc jedno połączenie wystarczy i koszt otwarcia płacisz raz. Otwórz je w main w try z zasobem i podaj DAO. Zapas miałby sens dopiero przy wielu wątkach.',
    67: 'Sterownik zamienia wywołania z java.sql na język danej bazy. Dla PostgreSQL to plik postgresql-….jar. Twój kod używa wspólnych typów, więc zmiana bazy nie wymaga nowych klas DAO.',
    68: 'Kolejno: rodzaj bazy, komputer, port i nazwa bazy po ostatnim ukośniku. Na jednym serwerze może być wiele baz, więc pomyłka w tym miejscu połączy Cię poprawnie, ale nie z tą.',
    69: 'Każdy kontener ma własny localhost, więc program szuka bazy u siebie. Użyj nazwy usługi, np. db:5432, bo Docker zamienia ją na adres sąsiada. Dlatego adres musi przychodzić z ustawień.',
    70: 'Serwer otwiera połączenia tysiące razy na godzinę, więc ważny błąd utonie w powtórkach. Napisz raz przy starcie, z jaką bazą pracuje program. Pojedyncze otwarcia tylko w poziomie DEBUG.',
    71: 'Inaczej tabele mogą powstać w innej bazie niż ta, z której czyta program, a błąd „nie ma tabeli” będzie wyglądał na zagadkę. Jedna fabryka to jeden adres. INSERT sam tabeli nie utworzy.',
    72: 'Wyjątek od razu mówi, co się stało i gdzie. null przeszedłby dalej i wybuchł jako NullPointerException w dziwnym miejscu. Poprzedniego połączenia fabryka nie pamięta.',
    73: 'Logowanie właśnie przeszło, więc baza na pewno odpowiada, a sprawdzenie tylko wydłuża każdą metodę. Ma to sens w puli, gdzie połączenie mogło długo czekać i po cichu się zerwać.',
    74: 'shopDatabase i archiveDatabase czyta się bez zaglądania do ustawień. Osobne typy sprawią, że pomyłkę złapie kompilator. Zmienianie adresu w trakcie zaskoczy inne wątki.',
    75: 'commit należy do połączenia, a między dwoma commitami może wystąpić awaria i jedna baza zostanie bez zmian. Projektuj tak, by krok dało się bezpiecznie powtórzyć.',
    76: 'Hasło sprawdzane jest przy logowaniu, a nie przy każdym zapytaniu. W naszej próbie z H2 stare połączenie działało dalej, a nowe dostało 28000. Kłopot może więc wyjść dopiero po godzinie.',
    77: 'Przez chwilę działają oba konta, więc każdy program można przełączyć w swoim czasie i nikt nie traci dostępu. Jednoczesna zmiana wszędzie nigdy nie trafi w tę samą sekundę.',
    78: 'Każda nieudana próba wywołuje następną, a poprzednia wciąż czeka na stosie. W naszej próbie skończyło się StackOverflowError. Do tego baza dostaje próby bez przerw. Ponawiaj w pętli, z licznikiem.',
    79: 'open kojarzy się z close, więc czytający od razu szuka try. connection() brzmi jak pole, które zawsze jest pod ręką, a current() jak coś wspólnego. Nazwa zapobiega wyciekom lepiej niż komentarz.',
    80: 'IDE nie widzi, gdzie zamykasz to, co otwierasz. Potraktuj to poważnie i dodaj try z zasobem. Metoda, która celowo oddaje otwarte połączenie, powinna to mieć w nazwie.',
    81: 'Jedna metoda otwiera, woła podaną pracę, zatwierdza lub cofa, więc nie ma kopii, w której zabrakło rollback. Spring robi to samo przez @Transactional. commit w DAO rozbiłby transakcję.',
    82: 'Pierwszy mówi, co naprawdę się stało, a drugi zwykle tylko, że zerwało się połączenie. Bez ostrożności drugi zastąpi pierwszy. addSuppressed zachowuje oba w jednym śladzie.',
    83: '10 razy 20 to 200, a baza przyjmie 100. Limit w bazie jest wspólny dla wszystkich, a kopie o sobie nie wiedzą i nic nie podzielą. Kilka miejsc zostaw dla administratora.',
    84: 'Zmiana bazy to wtedy nowy sterownik i adres, a kod usług zostaje. Zwykle nazwy klasy nie trzeba podawać wcale, bo wystarczy adres. Gdy pojawia się w DAO, szczegół bazy wyciekł za daleko.',
    85: 'Otwieranie i przygotowanie tabel to dwa różne zadania. Nawet z IF NOT EXISTS to dodatkowa podróż przy każdej metodzie, a konto programu musi mieć prawo zmiany tabel. Zrób to raz, najlepiej migracjami.',
    86: 'Adres zna fabryka, a połączenie żyje tylko w jednej metodzie, więc nic nie wycieka. Do tego DAO może mieć drugą wersję metody z podanym połączeniem, dla transakcji prowadzonej przez usługę.',
    87: 'Trzy klasy to trzy miejsca na adres i trzy zachowania po błędzie. Rób to po kolei: najpierw stare wołają nową, potem znikają. Czwarta obok trzech tylko powiększy bałagan.',
    88: 'Parametry adresu zależą od sterownika, więc nie kopiuj ich między bazami. PostgreSQL i tak żyje niezależnie od połączeń. Nieznany parametr bywa pominięty po cichu albo zgłoszony jako błąd.',
    89: 'Nie polegaj na uwadze ludzi. Pomyłka ma skończyć się błędem połączenia: inne hasło nie wpuści, a zapora nie przepuści. Komentarz i setReadOnly(true) nie zatrzymają zapisu.',
    90: 'Sprawdza drogę do bazy i logowanie, a prawie nic nie kosztuje. Dodaj krótki limit czasu. Ciężkie sprawdzenie co kilka sekund samo obciąża bazę, a zapis próbny zostawia śmieci.',
    91: 'Zasoby zamykają się w odwrotnej kolejności niż powstały: najpierw polecenie, potem połączenie. Tak jest bezpiecznie, bo polecenie potrzebuje połączenia. Dzieje się to samo, także po wyjątku.',
    92: 'Wyjątek przerwał otwieranie, więc nie ma obiektu do zamknięcia, a drugi zasób nawet nie powstał. try z zasobem pomija też puste zasoby, więc nie dostaniesz NullPointerException.',
    93: 'Szyfrowanie ustala się przy łączeniu, zanim pójdzie pierwsze zapytanie. verify-full sprawdza też, czy to właściwy serwer. Samo szyfrowanie tego nie gwarantuje: można rozmawiać bezpiecznie z oszustem.',
    94: 'Baza pamięta nazwę podaną przy połączeniu i pokazuje ją na liście sesji. Administrator zobaczy wtedy, który program trzyma blokadę. Bez tego wszystkie wyglądają tak samo.',
    95: 'Oddane połączenia zamyka ten, kto o nie prosił, a sama fabryka ma tylko trzy teksty. Pula jest inna: trzyma otwarte połączenia, więc ją zamyka się na koniec programu.',
    96: '58 z 60 ms idzie na otwarcie, więc nawet dwa razy szybsze zapytanie da 1 ms. Pula odda gotowe połączenie. Zawsze najpierw zmierz, gdzie ucieka czas, a potem poprawiaj.',
    97: 'Usługa otwiera wtedy połączenie i decyduje o commit, a zapytania nadal robią DAO. Baza jest ta sama, bo fabryka jest ta sama. SQL w usłudze byłby krokiem wstecz.',
    98: 'Pula oszczędza czas na otwieraniu i pilnuje limitu, a konstruktor pozwala podać inną w teście. Zasady z tej lekcji zostają: jedno miejsce z danymi i zamykanie po użyciu.',
    99: 'W puli close() nie zrywa połączenia, tylko je oddaje, więc ten sam kod działa dalej. Usunięcie try sprawiłoby, że pula szybko się opróżni. Dlatego dobre nawyki z fabryki opłacają się później.',
    100: 'Jedno miejsce chroni przed pomyłką w adresie, a jasny właściciel przed wyciekiem. I trzecia zasada: kroki jednej transakcji dostają to samo połączenie. Fabryka transakcji nie zastępuje, tylko daje do nich połączenie.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ile masz połączeń', t: 'Fabryka za każdym razem daje nowe połączenie. Zobacz, co z tego wynika. Ostatnie pytania zadajemy samej bazie, bo H2 potrafi pokazać listę otwartych sesji.\n\n1. **Dwa połączenia się nie widzą.** Pierwsze odjęło 30 zł i jeszcze nie zatwierdziło. Drugie nadal czyta 100.\n2. **Czekanie na siebie.** Drugie chce zmienić ten sam wiersz. Czeka, aż minie limit, i dostaje błąd. To ten sam program i ten sam wątek, a mimo to sam siebie zablokował.\n3. **`rollback()`** cofa tylko zmiany swojego połączenia.\n4. **Wyciek.** Dziesięć razy otwieramy i nie zamykamy. Sesje zostają w bazie. Prawdziwa baza ma limit, np. PostgreSQL domyślnie 100, i po jego przekroczeniu odmawia wszystkim.\n5. **`try` z zasobami.** Kolejne dziesięć otwarć nie zostawia po sobie nic.', k: String.raw`import java.sql.*;

record ConnectionFactory(String url) {
    Connection open() throws SQLException { return DriverManager.getConnection(url); }
}

static int saldo(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT saldo FROM konto")) {
        r.next();
        return r.getInt(1);
    }
}

static void odejmij(Connection c) throws SQLException {
    try (Statement s = c.createStatement()) { s.executeUpdate("UPDATE konto SET saldo = saldo - 30"); }
}

static int sesje(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM INFORMATION_SCHEMA.SESSIONS")) {
        r.next();
        return r.getInt(1);
    }
}

ConnectionFactory factory = new ConnectionFactory("jdbc:h2:mem:fabryka;LOCK_TIMEOUT=200");
try (Connection pierwsze = factory.open(); Connection drugie = factory.open()) {
    try (Statement s = pierwsze.createStatement()) {
        s.execute("CREATE TABLE konto (saldo INT)");
        s.execute("INSERT INTO konto VALUES (100)");
    }
    pierwsze.setAutoCommit(false);
    odejmij(pierwsze);
    System.out.println("pierwsze widzi " + saldo(pierwsze) + ", drugie widzi " + saldo(drugie));
    try {
        odejmij(drugie);
    } catch (SQLException e) {
        System.out.println("drugie czekało i dostało błąd " + e.getSQLState());
    }
    pierwsze.rollback();
    System.out.println("po rollback: " + saldo(pierwsze));
    pierwsze.setAutoCommit(true);

    List<Connection> zapomniane = new ArrayList<>();
    for (int i = 0; i < 10; i++) zapomniane.add(factory.open());      // nikt nie zamyka
    System.out.println("sesje po wycieku: " + sesje(pierwsze));
    for (Connection c : zapomniane) c.close();

    for (int i = 0; i < 10; i++) {
        try (Connection c = factory.open()) { saldo(c); }
    }
    System.out.println("sesje po try: " + sesje(pierwsze));
}
// pierwsze widzi 70, drugie widzi 100
// drugie czekało i dostało błąd HYT00
// po rollback: 100
// sesje po wycieku: 12
// sesje po try: 2`,
    grafika: { plik: 'kto-zamyka', svg: ['tabele', { title: 'Kto otwiera, kto zamyka', alt: 'Tabela czterech sytuacji. DAO z fabryką samo otwiera i zamyka. Przy transakcji otwiera i zamyka usługa, a DAO dostaje gotowe połączenie i go nie zamyka. W teście robi to test.', note: 'DAO dostało połączenie jako parametr? Nie zamyka go i nie woła commit().', tables: [{ name: 'Odpowiedzialność za połączenie', cols: ['sytuacja', 'otwiera', 'zamyka', 'commit'], rows: [['jedno zapytanie', 'DAO', 'DAO', 'sam, autocommit'], ['dwa zapisy razem', 'usługa', 'usługa', 'usługa'], ['DAO w transakcji', 'nie otwiera', 'nie zamyka', 'nie woła'], ['test DAO', 'test', 'test', 'rollback w teście']], cell: { '0,1': 'net', '0,2': 'net', '1,1': 'ok', '1,2': 'ok', '1,3': 'ok', '2,1': 'no', '2,2': 'no', '2,3': 'no', '3,1': 'host', '3,2': 'host', '3,3': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: fabryka, która poczeka na bazę', t: 'Program startuje szybciej niż baza, więc pierwsze próby się nie udają. Potem robimy przelew i sprawdzamy, jak DAO zachowa się przy awarii.\n\n1. **Interfejs `Connections`** ma jedną metodę `open()`. Dzięki temu źródło połączeń można podać jako lambdę.\n2. **`withRetry`** opakowuje inne źródło. Ponawia tylko błędy połączenia, czyli kody zaczynające się od `08`. Złe hasło ma inny kod, więc kończy od razu. Przerwa rośnie dwukrotnie.\n3. **DAO ma dwie wersje metody.** `add(connection, …)` pracuje na cudzym połączeniu i go nie zamyka. `balance(…)` samo otwiera i zamyka.\n4. **Przelew** otwiera jedno połączenie i podaje je dwa razy. Nieudany przelew nie zmienia niczego.\n5. **Test awarii** nie potrzebuje wyłączania bazy. Wystarczy źródło, które zawsze rzuca wyjątek.\n\nUdawana baza odmawia dwa razy, a trzeci raz przyjmuje. W prawdziwym programie wyglądałoby to tak samo.', k: String.raw`import java.sql.*;

interface Connections { Connection open() throws SQLException; }

record ConnectionFactory(String url, String user, String password) implements Connections {
    public Connection open() throws SQLException { return DriverManager.getConnection(url, user, password); }
    @Override public String toString() { return "ConnectionFactory[" + url + ", " + user + "]"; }    // bez hasła
}

static Connections withRetry(Connections source, int attempts) {
    return () -> {
        long pause = 50;
        for (int i = 1; ; i++) {
            try {
                return source.open();
            } catch (SQLException e) {
                boolean temporary = e.getSQLState() != null && e.getSQLState().startsWith("08");
                if (!temporary || i == attempts) throw e;
                System.out.println("próba " + i + " nieudana, czekam " + pause + " ms");
                try {
                    Thread.sleep(pause);
                } catch (InterruptedException x) {
                    Thread.currentThread().interrupt();
                    throw e;
                }
                pause *= 2;
            }
        }
    };
}

record AccountDao(Connections connections) {
    int balance(int id) throws SQLException {                          // swoje połączenie
        try (Connection c = connections.open(); PreparedStatement p = c.prepareStatement("SELECT saldo FROM konta WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) {
                if (!r.next()) throw new NoSuchElementException("Nie ma konta " + id);
                return r.getInt(1);
            }
        }
    }
    boolean add(Connection c, int id, int amount) throws SQLException { // cudze połączenie
        try (PreparedStatement p = c.prepareStatement("UPDATE konta SET saldo = saldo + ? WHERE id = ?")) {
            p.setInt(1, amount);
            p.setInt(2, id);
            return p.executeUpdate() == 1;
        }
    }
}

record TransferService(Connections connections, AccountDao accounts) {
    boolean transfer(int from, int to, int amount) throws SQLException {
        try (Connection c = connections.open()) {
            c.setAutoCommit(false);
            try {
                boolean ok = accounts.add(c, from, -amount) && accounts.add(c, to, amount);
                if (ok) c.commit(); else c.rollback();
                return ok;
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            }
        }
    }
}

ConnectionFactory factory = new ConnectionFactory("jdbc:h2:mem:bank;DB_CLOSE_DELAY=-1", "sa", "tajne");
System.out.println(factory);
int[] odmowy = {2};                                          // baza jeszcze wstaje
Connections wstaje = () -> {
    if (odmowy[0]-- > 0) throw new SQLException("odmowa połączenia", "08001");
    return factory.open();
};
Connections connections = withRetry(wstaje, 5);
try (Connection c = connections.open(); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    s.execute("INSERT INTO konta VALUES (1, 100), (2, 0)");
}
AccountDao accounts = new AccountDao(connections);
TransferService service = new TransferService(connections, accounts);
System.out.println("przelew: " + service.transfer(1, 2, 30) + ", salda " + accounts.balance(1) + " i " + accounts.balance(2));
System.out.println("na konto 9: " + service.transfer(1, 9, 30) + ", salda " + accounts.balance(1) + " i " + accounts.balance(2));

try {
    withRetry(new ConnectionFactory("jdbc:h2:mem:bank", "sa", "zle"), 5).open();
} catch (SQLException e) {
    System.out.println("złe hasło: błąd " + e.getSQLState() + ", bez ponawiania");
}
AccountDao zepsute = new AccountDao(() -> { throw new SQLException("brak sieci", "08006"); });
try {
    zepsute.balance(1);
} catch (SQLException e) {
    System.out.println("test awarii: " + e.getMessage());
}
// ConnectionFactory[jdbc:h2:mem:bank;DB_CLOSE_DELAY=-1, sa]
// próba 1 nieudana, czekam 50 ms
// próba 2 nieudana, czekam 100 ms
// przelew: true, salda 70 i 30
// na konto 9: false, salda 70 i 30
// złe hasło: błąd 28000, bez ponawiania
// test awarii: brak sieci` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Po kilku godzinach baza odmawia połączeń.** Gdzieś brakuje zamknięcia.\n- **Program czeka sam na siebie, aż minie limit.** Dwa połączenia zmieniają ten sam wiersz.\n- **Nowy wiersz „nie istnieje” w następnym kroku.** Drugie DAO otworzyło własne połączenie, a pierwsze jeszcze nie zatwierdziło.\n- **Drugie DAO dostaje zamknięte połączenie.** Pierwsze zamknęło to, które tylko dostało.\n- **Część danych trafia do innej bazy.** Adres jest skopiowany w kilku klasach.\n- **Tabela H2 znika między krokami testu.** Zamknięto ostatnie połączenie do bazy `mem`. Dodaj `DB_CLOSE_DELAY=-1`.\n- **Hasło jest w logu.** Domyślne `toString()` rekordu pokazuje wszystkie pola albo hasło jest częścią adresu.' },
];
