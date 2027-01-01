// 10/10 DAO a Repository: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Jedni piszą `UserDao`, inni `UserRepository`. Oba czytają i zapisują dane. Poznasz różnicę: jedno mówi językiem tabel, a drugie językiem sprawy, którą załatwia program.\n\nPo tej lekcji będziesz umieć:\n\n- nazwać metodę tak, by nie zdradzała kolumn,\n- zdecydować, ile repozytoriów potrzebuje program,\n- zauważyć warstwę, która nic nie wnosi,\n- odpowiedzieć na częste pytanie z rozmowy o pracę.' },
    2: { t: '- **DAO** zna tabelę: `findById`, `insert`, `updateStatus`. Zwykle jedno na tabelę. Odpowiada na pytanie „jak dostać się do danych?”.\n- **Repository** udaje kolekcję obiektów: `findActiveUsers`, `save(order)`. Zwykle jedno na całość, np. zamówienie razem z pozycjami. Odpowiada na pytanie „czego potrzebuje program?”.\n\nGranica jest umowna. W wielu firmach obu nazw używa się zamiennie, więc patrz na metody, a nie na końcówkę nazwy klasy.' },
    3: { t: 'Możesz powiedzieć: „regał 4, półka 2, karton 17”. Trzeba znać magazyn. Możesz też poprosić magazyniera: „daj zamówienie pani Anny”. On sam wie, z których półek je zebrać. Pierwsze to DAO, drugie Repository.\n\nGdy magazyn zostanie przestawiony, numery regałów przestają się zgadzać, a prośba do magazyniera brzmi tak samo. Tak działa zmiana kolumn w tabeli: DAO i jego wywołania trzeba poprawić, a prośba do Repository zostaje bez zmian.' },
    4: { t: 'Ta sama tabela, inne pytania. Po lewej trzeba wiedzieć, jakie są kolumny, po prawej wystarczy wiedzieć, czego się szuka. Zapytanie SQL pod spodem może być identyczne, więc różnicę widać dopiero w kodzie, który woła te metody:' },
    5: { t: 'Metody odpowiadają poleceniom na jednej tabeli. Nazwy są przewidywalne, a kto zna tabelę, od razu wie, co zrobi każda z nich. `int` w wyniku to liczba zmienionych wierszy, więc 0 znaczy, że takiego użytkownika nie ma:' },
    6: { t: 'Nazwy zrozumie osoba, która nigdy nie widziała bazy. Metoda `save` zapisuje całe zamówienie, więc nikt z zewnątrz nie musi pamiętać o kolejności tabel ani o usunięciu starych pozycji. Metoda `findOrdersReadyToShip` ukrywa regułę: gdy firma zmieni zdanie, co znaczy „gotowe”, poprawisz jedno zapytanie:' },
    7: { t: 'Jedno nie wyklucza drugiego. Repository składa całość, a DAO obsługują tabele. Oba dostają to samo połączenie, więc zapis zamówienia i pozycji mieści się w jednej transakcji. Granice tej transakcji wyznacza usługa:' },
    8: { t: 'Spring Data ma `JpaRepository` i sam pisze zapytania z nazw metod: `findByActiveTrue()`. Nazwa typu mówi „Repository”, ale taka metoda brzmi jak DAO. Gdy warunków jest dużo, użyj `@Query` i krótkiej nazwy mówiącej, po co to jest.\n\nSama nazwa niczego nie przyspiesza. Baza nie widzi nazw Twoich klas, dostaje tylko SQL. O czasie decydują zapytania i indeksy.' },
    9: { t: '- Spring: prawie zawsze `…Repository`.\n- Starsze programy z JDBC: zwykle `…Dao`.\n- Projekty z DDD: jedno Repository na agregat, czyli całość zapisywaną razem.\n- Testy usług: wersja z mapą zamiast bazy, za tym samym interfejsem.\n- Rozmowa o pracę: „czym różni się DAO od Repository?”.' },
    10: { t: '- `updateColumn("aktywny", true, 7)` w Repository: wołający znów musi znać tabelę.\n- `ItemRepository` obok `OrderRepository`: ktoś zmieni pozycję z pominięciem reguł zamówienia.\n- Reguła „kto jest aktywny” powtórzona w pięciu miejscach.\n- Trzy warstwy, z których każda tylko woła następną.\n- Zamówienie bez pozycji oddane jako pełny `Order`: późniejszy `save` może skasować pozycje.\n- Wysyłanie wiadomości w Repository. To praca usługi.\n- `commit` w środku Repository: usługa nie dołoży już nic do tej transakcji.' },
    11: { t: 'Kto woła tę metodę, musi znać nazwę kolumny. Literówkę wykryje dopiero baza, bo dla kompilatora to zwykły tekst. Nazwy kolumny nie da się też podać przez `?`, więc trafia wprost do SQL i otwiera drogę do SQL Injection:' },
    12: { t: 'Jutro blokada może zmieniać trzy kolumny: stan, datę i osobę, która ją założyła. Wołający tego nie zauważy, bo prosi o blokadę, a nie o zmianę kolumny. Błędną nazwę metody wykryje już kompilator:' },
    13: { t: '- Prosty program na kilku tabelach: DAO wystarczy.\n- Obiekt z kilku tabel zapisywany razem: Repository.\n- Raporty i zestawienia: osobna klasa z zapytaniami, bez udawania kolekcji.\n- Panel do przeglądania tabel: DAO, bo odbiorca naprawdę pyta o tabelę.\n- Warstwa tylko przekazuje wywołania dalej: usuń ją.\n- W zespole jest już zwyczaj: trzymaj się go.' },
    14: { t: 'DAO patrzy od strony tabeli, a Repository od strony sprawy. Oba chowają SQL i żadne nie jest szybsze. Repository warto dodać, gdy kilka tabel tworzy jedną całość z regułami. Najważniejsze są jasne nazwy, reguła zapisana w jednym miejscu i jeden zwyczaj w całym programie.' },
  },
  o: {
    1: { B: 'DAO jest szybsze, bo pomija transakcje' },
    4: { D: 'Błąd: powtórzony klucz' },
    5: { D: 'UnsupportedOperationException' },
    15: { A: 'updateStatusColumn(int id, int value)', D: 'setStatus2(int id)' },
    17: { A: 'Zwraca void, a powinna oddać cały obiekt', C: 'Każda kolumna potrzebuje osobnej transakcji' },
    18: { B: 'Usunąć średniki i apostrofy z nazwy', D: 'Przyjmować nazwę tylko małymi literami' },
    20: { D: 'Żadne, bo zapisem zajmuje się usługa' },
    21: { B: 'Baza odrzuci zmianę, bo pozycja ma klucz obcy', C: 'Zamówienie dostanie nowy numer' },
    22: { B: 'Klasa, która dziedziczy po kilku innych', D: 'Kilka tabel połączonych przez JOIN w raporcie' },
    23: { D: 'Nie, bo klient jest w innej bazie' },
    24: { D: 'Nie, bo powstaną dwie osobne transakcje' },
    25: { A: 'Dodać interfejs do każdej z obu klas', B: 'Skopiować SQL do obu klas', C: 'Zostawić, bo każda aplikacja potrzebuje obu' },
    26: { B: 'SQL w kodzie formularzy, bo jest ich mało', D: 'Osobną usługę sieciową do zapytań' },
    27: { A: 'InvoiceDao, bo to jedna tabela', C: 'InvoiceDaoRepository, żeby pasowało do obu', D: 'InvoiceData' },
    28: { D: 'Nie, a nawet go spowolni przez dodatkową klasę' },
    29: { B: 'Sterownik JDBC przy pierwszym połączeniu' },
    30: { B: 'Językiem HTTP, bo Spring to serwer' },
    31: { A: 'Zostawić, bo dokładna nazwa nie szkodzi', C: 'Skrócić do findAll i filtrować w usłudze' },
    32: { C: 'Przy pierwszym wywołaniu metody', D: 'Podczas kompilacji' },
    33: { B: 'Zawsze UPDATE, a przy 0 wierszy wyjątek', C: 'Zawsze DELETE i INSERT' },
    35: { C: 'Zmieni się wiersz, ale dopiero po zamknięciu programu' },
    36: { C: 'Tak, ale tylko przed commit', D: 'Nie, bo e-mail powinna wysłać baza' },
    37: { B: 'W mapperze wiersza, przy odczycie stanu', C: 'W nazwie metody: cancelIfNotShipped' },
    38: { B: 'Repository nie może wykonać dwóch UPDATE', D: 'commit w Repository nic nie zatwierdza' },
    39: { D: 'W mapperze zamówienia' },
    40: { C: 'Tak, suma rozdzieli się na zamówienia', D: 'Nie, bo rekordów nie da się zapisać' },
    41: { A: 'Szybsze zapytania, bo interfejs jest lżejszy' },
    42: { A: 'Baza porównuje adresy bez małpy', D: 'Test zapisał dane w złej kolejności' },
    43: { C: 'W osobnym projekcie razem z testami', D: 'W pakiecie z klasami stron' },
    44: { B: 'OrderRepositoryInterface', C: 'IOrderRepository', D: 'OrderRepository2' },
    45: { A: 'Obowiązkowa, bo kolekcja musi ją mieć', B: 'Bezpieczna, bo Repository czyta dane porcjami' },
    46: { D: 'Klasa pomocnicza, tak zwane utils' },
    47: { D: 'Repository to nazwa, którą wolno używać tylko w Springu' },
    48: { B: 'Dodać stałą READY = 3 i zostawić findByStatus', D: 'Zmienić 3 na tekst "3"' },
    49: { A: 'int z komentarzem przy polu', B: 'String z cyfrą', C: 'boolean isThree' },
    50: { D: 'Muszą sprawdzić stan magazynu przed wywołaniem' },
    51: { A: 'Nazwy tabeli, z której czyta', C: 'Słowa select na początku', D: 'Typu wyniku' },
    52: { B: 'Dodać DISTINCT do obu zapytań', C: 'Wyczyścić pamięć podręczną i uznać większą liczbę', D: 'Dodać ORDER BY na stronie' },
    53: { B: 'Nigdy, bo stała nie może zawierać SQL', C: 'Tylko w SELECT, nigdy w UPDATE' },
    54: { A: 'Usunąć starą i czekać na zgłoszenia', D: 'Zmienić zapytanie w starej, a nazwę zostawić' },
    55: { A: 'Nic, bo UPDATE nie zgłosił błędu', C: 'Utworzyć użytkownika i od razu go zablokować', D: 'Powtórzyć UPDATE bez warunku' },
    56: { B: 'Baza zgłasza mu każdą zmianę wiersza', D: 'Sprawdza, które settery mają adnotację' },
    57: { B: 'Jeden, a drugi wynik będzie null', C: 'Dwa, ale o tym samym hashCode' },
    58: { B: 'Tak, inaczej nie da się użyć transakcji', D: 'Nie, bo interfejs nie może rzucać SQLException' },
    59: { D: 'Na metody z SELECT i metody z JOIN' },
    60: { B: 'Repository, po jednym na każdą kolumnę', C: 'Agregat obejmujący wszystkie tabele', D: 'Usługa z regułami dla każdej tabeli' },
    61: { A: 'Zawsze pierwsza, bo druga łamie wzorzec', B: 'Zawsze druga, bo obiekt mógł się zmienić', C: 'Druga nie działa w transakcji' },
    62: { D: 'Pominąć transakcję, bo to jedna metoda' },
    63: { C: 'Kontroler przy każdej prośbie', D: 'Klasa User w konstruktorze' },
    64: { B: 'ResultSet mieści tylko 1000 wierszy', D: 'ResultSet nie może wyjść z interfejsu' },
    65: { B: 'Tak, bo COUNT wolno użyć tylko w DAO', C: 'Nie, i najlepiej trzymać oba zapytania osobno' },
    66: { A: 'Filtr w Javie jest szybszy od WHERE', B: 'Tak powinno być, bo reguły należą do usługi' },
    67: { C: 'W kontrolerze, bo on zna użytkownika', D: 'W obu, każde z własnym progiem' },
    68: { D: 'Zapisać ją w nazwie metody: findVip2' },
    69: { A: 'LocalDate nie da się porównać w teście', C: 'Baza ma inną strefę czasową niż test' },
    70: { D: 'Warunek na NULL w dacie' },
    71: { C: 'Tak, bo plik nie ma transakcji', D: 'Nie, ale plik musi mieć układ tabeli' },
    72: { B: 'Tak, bo Repository zawsze używa Hibernate', C: 'Tak, jeśli metody nie rzucają SQLException', D: 'Nie, chroni przed tym indeks' },
    73: { A: 'Oba nie mogą mieć klas o tej samej nazwie', B: 'Każdy zobaczy tylko swoje wiersze', C: 'Baza przyjmie połączenia tylko od jednego' },
    74: { A: 'Nic, pozycje dojdą przy pierwszym użyciu', B: 'Zamówienie straci numer przy odczycie', D: 'JOIN w następnym zapytaniu zwróci błąd' },
    75: { C: 'Gdy zapis obejmuje kilka tabel naraz', D: 'Nigdy, Repository zawsze je zastępuje' },
    77: { A: 'Nie, exists to słowo SQL i nie wolno go używać', B: 'Nie, bo kolekcja nie umie odpowiedzieć tak lub nie', C: 'Tylko gdy oddaje Optional' },
    78: { A: 'Tak, bo Spring przyjmuje tylko nazwy spraw', D: 'Nie, bo nazwa metody nie ma znaczenia' },
    79: { C: 'Tak, ale tylko numery zamówień w tekście', D: 'Nie, usługa ma sama napisać SQL' },
    80: { B: 'W projekcie jest ponad dziesięć tabel', C: 'DAO ma mniej niż 100 linii', D: 'Spring nie działa z klasami DAO' },
    81: { A: 'Do szybkich zapytań z pominięciem repozytorium', B: 'Do sprawdzania, czy baza działa', C: 'Do zamykania ResultSet z repozytorium' },
    82: { A: 'Dodanie wątku na każde zamówienie', B: 'Typ parametru na Set', D: 'commit po każdym zamówieniu' },
    84: { B: 'Utrzymanie małej liczby klas', D: 'Odczyt obiektu po numerze' },
    85: { B: 'W klasie User, jako pole static', C: 'W mapperze wiersza' },
    86: { A: 'Jest spóźniona, bo data już się zgadza', D: 'Nie pojawi się, dopóki ktoś jej nie zwróci' },
    87: { A: 'Osobne połączenie dla każdego czytelnika', C: 'Metoda borrow oznaczona jako private' },
    88: { B: 'Mieszać oba w jednej nazwie: findAktywnych', D: 'Zostawić, bo kompilator przyjmuje polskie litery' },
    89: { B: 'SQL blisko miejsca, w którym jest używany', C: 'Jedna klasa Sql ze wszystkimi zapytaniami programu' },
    90: { A: 'Nic, dopóki metoda jest oznaczona komentarzem', B: 'Repository przestanie działać z pulą', D: 'Transakcje zaczną zatwierdzać się same' },
    91: { A: 'Bo interfejs przyjmuje tylko takie nazwy', D: 'Bo find jest szybsze niż get' },
    92: { D: 'find szuka w pamięci, a get w bazie' },
    93: { A: 'Dodam parametr String where i usunę średniki', B: 'Dodam parametr z całym zapytaniem', C: 'Oddam połączenie, wtedy zrobisz to sam' },
    94: { D: 'Interfejsy repozytoriów i ich nazwy' },
    95: { D: 'Nie, bo każde zapytanie potrzebuje własnej klasy' },
    96: { B: 'Że dane są zawsze najpierw w pamięci', D: 'Że każda metoda ma własną transakcję' },
    97: { A: 'Tak, oba trzymają obiekty domeny', C: 'Nie, bo Git nie ma metody save' },
    98: { A: 'Od zmiany bazy na szybszą', B: 'Od zmiany nazw wszystkich klas na Repository', D: 'Od połączenia tych trzech klas w jedną' },
    99: { A: 'Repository zawsze obejmuje więcej niż jedną tabelę', C: 'DAO oddaje tylko mapy i listy tekstów' },
    100: { D: 'O wyborze decyduje rodzaj bazy danych' },
  },
  w: {
    1: 'Oba chowają SQL i pod spodem bywa on identyczny. Różni się to, co musi wiedzieć wywołujący: przy DAO tabelę i kolumny, przy Repository tylko sprawę, np. „aktywni użytkownicy”. O szybkości nazwa nie decyduje.',
    2: 'WHERE aktywny zostawia wiersze z TRUE, czyli Annę i Ewę. Wywołujący nie musi wiedzieć, że jest taka kolumna. Gdy reguła się zmieni, poprawisz jedno zapytanie, a nie wszystkie miejsca, które o to pytają.',
    3: 'Wiersz z id 2 istnieje, ale Olek ma już FALSE, więc warunek AND aktywny go nie wpuszcza. To nie błąd, tylko 0 zmienionych wierszy. Metoda może z tego zrobić false, czyli „nic się nie zmieniło”.',
    4: 'Mapa trzyma jedną wartość na klucz, więc drugi zapis zastąpił pierwszy i nie zgłosił błędu. Tak samo działa save w bazie, gdy wiersz już jest: poprawia go, zamiast dodawać drugi.',
    5: 'result i users to dwie nazwy tej samej listy, więc wywołujący dopisał się wprost do repozytorium, z pominięciem save. Oddawaj List.copyOf(users), wtedy add rzuci wyjątek, a oryginał zostanie cały.',
    6: 'substring(4) odcina pierwsze cztery znaki, czyli „Jdbc”. Tak często wygląda podział: interfejs bez technologii w nazwie i klasa z nią. Po nazwie od razu widać, która wersja używa bazy.',
    7: 'Po odcięciu findBy zostaje CityAndActive, a słowo And dzieli to na dwa warunki. Podobnie Spring Data buduje WHERE city = ? AND active = ?. Dlatego nazwa metody musi się zgadzać z nazwami pól.',
    8: 'Aktywnych jest dwoje, ale jeden z nich jest usunięty, więc druga klasa widzi 1. Każda z liczb jest „dobra” według własnej reguły. Zapisz ją w jednym miejscu, inaczej panel i strona pokażą co innego.',
    9: 'UPDATE szuka zamówienia 1 ze stanem „opłacone”, a ono jest nowe, więc zmienia 0 wierszy. Warunek w bazie działa, nawet gdy ktoś zapomni sprawdzić stan w Javie. Wynik 0 zamień na czytelny komunikat.',
    10: '42S22 to nieznana kolumna. Dla kompilatora to zwykły tekst, więc błąd wychodzi dopiero po uruchomieniu, a czasem dopiero u klienta. Przy metodzie block(1) literówkę w nazwie zobaczysz od razu.',
    11: 'GROUP BY daje po jednej grupie na klienta, a HAVING zostawia te z co najmniej dwoma wierszami. Nazwa findVipCustomers() może ukryć tę regułę przed resztą programu, więc próg zmienisz w jednym miejscu.',
    12: 'Filtr zostawia tylko wartości true, a ma ją sama Anna, więc count() daje 1. Wersja z pamięcią musi mieć tę samą regułę co wersja z SQL, inaczej testy sprawdzą co innego niż prawdziwy program.',
    13: 'Każdy odczyt tworzy nowy obiekt, a == porównuje, czy to ten sam, więc daje false. Rekord ma equals po polach i mówi true. Kolekcja w pamięci oddałaby ten sam obiekt i tu udawanie się kończy.',
    14: 'DELETE usunął kubek, a INSERT dodał miskę, więc w bazie jest dokładnie nowa wersja listy. Tak działa save całości. Dlatego zapisywany obiekt musi być pełny, a oba polecenia w jednej transakcji.',
    15: 'Nazwa mówi, co dzieje się z zamówieniem, a numer stanu i kolumna zostają w środku. Pozostałe zmuszają do znajomości tabeli. Jutro wysłanie może też zapisać datę i nikt nie zmieni wywołań.',
    16: 'Mówi wprost: zmień kolumnę z ceną w tym wierszu. Pozostałe opisują zdarzenia i sprawy, a za każdą może stać kilka tabel. Nie jest to wada: w panelu z cennikiem taka metoda jest na miejscu.',
    17: 'Wywołujący znów myśli o tabeli, choć Repository miało ją ukryć, a literówka wyjdzie dopiero w bazie. Nazwa kolumny doklejona do SQL to też ryzyko SQL Injection. Lepsze są block() i changeEmail().',
    18: 'Znak ? zastępuje wartości, a nie nazwy, więc nazwa musi trafić do tekstu SQL. Lista dozwolonych nazw nie przepuści niczego innego. Wycinanie znaków zawsze pominie jakiś przypadek.',
    19: 'Wywołujący pytali o aktywnych i nadal ich dostają, więc zmienia się tylko warunek w środku. Metodę findByActiveTrue() trzeba by przemianować, bo jej nazwa zaczęłaby kłamać.',
    20: 'Pozycja nie żyje bez zamówienia i razem z nim się zmienia, więc liczy się całość, a nie liczba tabel. W DDD taką całość nazywa się agregatem. Klient żyje osobno i ma własne repozytorium.',
    21: 'Zamówienie wie, że jest już wysłane, albo że ma limit pozycji, a ItemRepository tego nie sprawdzi. Baza też nie zaprotestuje, bo wiersz jest poprawny. Zmieniaj pozycje przez zamówienie.',
    22: 'Np. zamówienie z pozycjami: wczytujesz je, sprawdzasz i zapisujesz razem. Zmiany idą przez jeden główny obiekt, który pilnuje reguł. Funkcje SUM i COUNT nazywa się agregującymi, ale to inne znaczenie słowa.',
    23: 'Klient żyje bez tego zamówienia i zmienia się osobno, np. poprawia adres. Wciąganie wszystkiego, co jest powiązane, dałoby jeden wielki obiekt i pół bazy przy każdym odczycie. Numer wystarczy.',
    24: 'Oba DAO dostają to samo połączenie, więc transakcja jest jedna. Repository decyduje o kolejności i składa obiekt, a DAO znają swoje tabele. Usługa widzi tylko findByNumber i save.',
    25: 'Warstwa ma sens, gdy coś ukrywa lub składa. Tu każda nowa metoda wymaga dopisania w dwóch miejscach, a czytający skacze między plikami. Drugą warstwę dodasz, gdy pojawi się prawdziwy powód.',
    26: 'SQL jest w jednym miejscu i to daje prawie cały zysk, a nazwa jest mniej ważna. Trzy warstwy na dwie tabele to więcej kodu niż pracy. SQL w formularzach szybko się powtórzy.',
    27: 'Jeden zwyczaj ułatwia szukanie: kto zna jedną klasę, zgadnie nazwę następnej. Zmianę zwyczaju ustala się z zespołem i robi w całości. Pojedynczy wyjątek tylko każe pytać, czym się różni.',
    28: 'Baza nie zna nazw Twoich klas i zobaczy ten sam SQL. Pamięć podręczna też nie bierze się z nazwy, trzeba ją dopisać. Gdy program jest wolny, oglądaj log SQL i plan zapytania.',
    29: 'Spring przy starcie buduje klasę, która spełnia Twój interfejs. Zapytania bierze z nazw metod albo z @Query. Dlatego w kodzie nie znajdziesz implementacji, a błąd w nazwie zatrzymuje start.',
    30: 'Nazwa składa się z pola active i wartości true, więc zmiana pola wymusi zmianę nazwy. Słowo Repository w typie tego nie zmienia. Możesz dodać metodę default o lepszej nazwie, która ją woła.',
    31: 'Nazwa próbuje być zapytaniem, więc nikt jej nie przeczyta. Lepiej: findNewActiveUsersInCity(…) z @Query, a warunki zostają w zapytaniu. Filtrowanie w usłudze wymagałoby pobrania całej tabeli.',
    32: 'Spring czyta nazwy metod przy starcie i nie znajdzie pola emial w klasie, więc przerwie uruchomienie. Kompilator tego nie wie, bo nazwa metody jest poprawna. To i tak lepsze niż błąd u klienta.',
    33: 'Pusty numer lub wersja znaczy zwykle nowy obiekt, więc INSERT, a w innym razie Hibernate scala zmiany z istniejącym wierszem. Przy numerach nadawanych samemu trzeba uważać, bo nowy obiekt wygląda jak stary.',
    34: 'Kolekcja nie zna połączeń, można w niej tylko szukać, dodawać i usuwać. Połączenie to szczegół, który ma zostać w środku. Gdy wyjdzie na zewnątrz, SQL szybko pojawi się w usługach.',
    35: 'W prostym JDBC obiekt nie jest związany z wierszem, więc zmiana zostaje w pamięci programu. Tu udawanie kolekcji się kończy. Hibernate potrafi sam zapisać zmianę, ale tylko w otwartej transakcji.',
    36: 'Kolejność kroków zna usługa. Poza tym zapis mógłby się jeszcze cofnąć, a wiadomość już poszła i nie da się jej odwołać. Wysyłaj po zatwierdzeniu transakcji, z usługi.',
    37: 'Reguła w kodzie daje dobry komunikat, a warunek na stan w UPDATE chroni przed dwiema prośbami naraz. Ukryty przycisk nikogo nie zatrzyma, bo prośbę można wysłać ręcznie.',
    38: 'commit kończy transakcję w środku metody, więc historia przelewu zapisana później będzie już osobno. Po błędzie zostaną zmienione salda bez śladu, skąd się wzięły. Granicę zostaw usłudze.',
    39: 'Raport niczego nie zapisuje i nie jest elementem kolekcji, a jego zapytania zmieniają się z innych powodów niż zamówienia. Osobna klasa nie rozdmucha repozytorium i może oddawać własne małe rekordy.',
    40: 'Liczba zamówień i suma powstały z wielu wierszy, więc nie ma jednego, do którego dałoby się je zapisać. Typy tylko do odczytu trzymaj osobno i nazwij jasno, np. CustomerSummary.',
    41: 'Usługa zna tylko metody interfejsu i nie wie, czy pod spodem jest SQL, plik czy pamięć. Test podaje wersję z mapą i działa bez bazy, w ułamku sekundy. Szybkości zapytań to nie zmienia.',
    42: 'UNIQUE istnieje tylko w bazie, więc mapa przyjęła dwa takie same adresy. Atrapa musi trzymać tę samą umowę co prawdziwa klasa. Najlepiej uruchom ten sam zestaw testów na obu wersjach.',
    43: 'Logika mówi, czego potrzebuje, a część od bazy się dostosowuje, więc zależność biegnie do środka. To zasada odwrócenia zależności. Dzięki niej logika kompiluje się bez sterownika.',
    44: 'Nazwa mówi, czym ta klasa różni się od innych wersji, np. od InMemoryOrderRepository. Końcówka Impl też jest spotykana, ale mówi mniej. Litera I na początku oznaczałaby interfejs.',
    45: 'Milion obiektów naraz może zabrać całą pamięć, a Repository samo niczego nie dzieli. Udawanie kolekcji nie znaczy, że wszystko się w niej zmieści. Daj strony albo konkretne pytania.',
    46: 'Wiadomość to praca usługi, updateColumn to panel, a pytania o klientów zostają. Taka klasa zmienia się z wielu powodów naraz. Rozdzielaj ją po kolei, zaczynając od tego, co nie dotyczy danych.',
    47: 'Pokazujesz, że znasz różnicę i wiesz, jak wygląda praktyka. Dodaj przykład: insertItem kontra save(order). „To to samo” pomija punkt widzenia, a DAO wcale nie jest zakazane.',
    48: 'Wspólne słowa zmniejszają liczbę nieporozumień: w zgłoszeniu i w kodzie szukasz tego samego. Stała READY pomaga, ale nazwa metody nadal mówi o kolumnie. W DDD nazywa się to wspólnym językiem.',
    49: 'PAID mówi więcej niż 3, a kompilator nie przyjmie nieznanego stanu. Zamianę kodu na nazwę zrób w jednym miejscu, w mapperze. Komentarz przy int nie zatrzyma wartości 17.',
    50: 'Pytali o gotowe do wysyłki i nadal je dostają, tylko reguła w środku jest dokładniejsza. To zysk z nazwy opisującej sprawę. Przy findPaid() każdy musiałby dopisać własny filtr.',
    51: 'Tydzień, rok czy przed zmianą cennika? Każdy zrozumie inaczej i ktoś skasuje za dużo. findOrdersOlderThan(Period age) albo findOrdersToArchive() nie zostawia pytań.',
    52: 'Różne liczby przy tej samej nazwie to zwykle różne warunki: pewnie jedna pomija usuniętych albo niepotwierdzonych. Ustal z odbiorcą jedną definicję i użyj jej w obu miejscach.',
    53: 'Stałej z kodu nikt z zewnątrz nie zmieni, a wartości idą osobno przez ?, więc nie ma czego wstrzyknąć. Unikasz też dwóch kopii warunku. Alternatywą jest widok w bazie, np. aktywni_uzytkownicy.',
    54: 'Stara metoda woła nową, więc SQL jest jeden, a @Deprecated pokazuje ostrzeżenie i nową nazwę. W jednym projekcie IDE zmieni nazwę wszędzie naraz. Ten sposób przydaje się w bibliotece dla innych.',
    55: 'UPDATE zmieni 0 wierszy i nie zgłosi błędu, więc administrator byłby pewien, że blokada działa. Sprawdź wynik i wybierz jeden sposób zgłaszania dla całego programu.',
    56: 'Hibernate pamięta wartości z odczytu i przed zatwierdzeniem porównuje je z obecnymi, a potem wysyła UPDATE. Setter sam niczego nie wykonuje. Poza transakcją obiekt jest odłączony i nikt go nie śledzi.',
    57: 'Sesja pamięta, co już wczytała, i za drugim razem oddaje to samo bez pytania bazy. W prostym JDBC każdy odczyt tworzy nowy obiekt. Dlatego w Hibernate możesz nie zauważyć zmiany zrobionej z boku.',
    58: 'Interfejs opłaca się, gdy ma dwie wersje, np. z bazą i z pamięcią do testów. Z jedyną klasą, która nigdy się nie zmieni, to tylko dodatkowy plik. Można go dodać później, gdy będzie potrzebny.',
    59: 'Magazyn nie potrzebuje historii klienta, a konto listy paczek. Każdy odbiorca dostaje wtedy mały interfejs, który łatwiej też podrobić w testach. Podział alfabetyczny rozrzuci powiązane metody.',
    60: 'Odbiorca naprawdę pyta o tabelę i kolumny, więc udawanie języka sprawy byłoby sztuczne. Zadbaj za to o prawa dostępu i listę dozwolonych nazw tabel, bo nie da się ich podać przez ?.',
    61: 'Druga oszczędza jeden odczyt, pierwsza pasuje, gdy obiekt już masz. Ważniejsze, czy w ogóle wolno usuwać. Zamówienie częściej się anuluje: cancel(number) zostawia historię.',
    62: 'Intencja daje miejsce na przyszłe zmiany: dziś zmienia stan, jutro doda powód i datę, a wywołania zostaną. updateStatus obiecuje tylko jedną kolumnę, więc każdy dodatek wymagałby nowej metody.',
    63: 'Usługa dostaje gotowe repozytorium w konstruktorze i nie wie, która to wersja. Gdyby tworzyła je sama, test nie miałby jak podać wersji z pamięcią. W małym programie wystarczy metoda main.',
    64: 'Sprawa zamienia się znów w tabelę: nazwy kolumn, SQLException i zamykanie wychodzą na zewnątrz. Samo się nic nie zamknie, więc połączenia będą wyciekać. Oddaj obiekty albo rekordy.',
    65: 'Dwie nazwy dla dwóch odbiorców to nic złego. Kłopotem są dwie kopie SQL, bo z czasem się rozjadą, tak jak dwie definicje „aktywnego”. Niech numberOfCustomers() po prostu woła count().',
    66: 'Nazwa obiecuje aktywnych, a wynik wymaga jeszcze poprawki. Następna usługa zapomni o tym filtrze i pokaże zablokowanych. Dołącz go do zapytania, wtedy metoda znów mówi prawdę.',
    67: 'Szukanie wśród tysięcy klientów w Javie wymagałoby pobrania wszystkich, więc tam reguła musi być w SQL. Sprawdzenie jednego wczytanego klienta wygodnie zrobić w Javie. Gdy potrzebujesz obu, pilnuj ich testem.',
    68: 'Nazwa metody zostaje, a wartość przychodzi z ustawień przez znak ?, więc zmiana nie wymaga nowej wersji programu. Liczba wpisana w pięciu zapytaniach kiedyś zmieni się tylko w czterech.',
    69: 'Dziś test przejdzie, a za miesiąc te same dane będą już przeterminowane. Podaj datę w parametrze albo wstrzyknij Clock. Wtedy wynik jest taki sam dziś i za rok.',
    70: 'Warunek „kończy się najpóźniej za 7 dni” spełnia też data sprzed roku. Potrzebne są obie granice: od dzisiaj i do dnia za tydzień. W teście miej więc także abonament dawno wygasły.',
    71: 'O to właśnie chodzi: usługa prosi o użytkowników i nie musi wiedzieć, gdzie leżą. Szczegół można dać w nazwie klasy, np. FileUserRepository. Interfejs zostaje bez zmian.',
    72: 'Repository ze sklejanym SQL jest tak samo dziurawe jak każdy inny kod. Wartości podawaj przez ?, a nazwy kolumn porównuj z listą. Daje tyle, że SQL jest w jednym miejscu i łatwiej go sprawdzić.',
    73: 'Tabela staje się wtedy umową między programami, o której nikt nie wie, a kompilator nie ostrzeże. Lepiej, gdy zna ją jeden serwis, a reszta pyta jego API.',
    74: 'save zapisuje całość, więc pusta lista znaczy „usuń pozycje”. Typ Order obiecuje pełne zamówienie i nikt nie zauważy braku. Do list zrób osobny typ, np. OrderListItem, którego nie da się zapisać.',
    75: 'Prosty formularz to jeden wiersz i jedna tabela, więc nie ma czego składać. Nie buduj wokół niego całego świata pojęć. Gdy przybędzie reguł i tabel, wtedy przejdź na Repository.',
    76: 'Test widzi tylko wywołanie metody na atrapie, a prawdziwy SQL w ogóle się nie wykonał. Literówki w kolumnie nie wykryje. Zapytania sprawdza osobny test klasy z JDBC, na prawdziwej bazie.',
    77: 'Pytanie „czy adres jest zajęty” rozumie każdy, a boolean to naturalna odpowiedź. Możesz też nazwać metodę isEmailTaken. Pamiętaj, że przed powtórką i tak chroni tylko UNIQUE w bazie.',
    78: 'Miasto i stan to też pojęcia ze sprawy, więc nazwa niczego nie zdradza. Kłopot zaczyna się przy kodach i flagach technicznych, np. findByFlg2. Zmieniaj nazwy, które każą zgadywać.',
    79: 'Dwa repozytoria, dwa jasne pytania, a klient nie ciągnie za sobą lat historii. Dla długiej listy klientów na stronie zrób jedno zapytanie do odczytu, inaczej wyjdzie N+1.',
    80: 'Wtedy ktoś musi pilnować, by wszystkie tabele zmieniały się razem, i to jest praca dla Repository. Sama liczba tabel czy linii nie wystarczy. Dodawaj warstwę, gdy rozwiązuje konkretny kłopot.',
    81: 'Tylko usługa wie, które kroki tworzą jedną operację, więc to ona zatwierdza lub cofa. SQL zostaje w repozytorium. W Springu zastąpi to @Transactional i usługa nie zobaczy połączenia.',
    82: 'Tysiąc osobnych zatwierdzeń i podróży zamienia się w kilka paczek i jedno. Umowa metody się nie zmieniła, więc wywołujący nic nie zauważy. To właśnie zysk z ukrycia SQL w jednym miejscu.',
    83: 'Obiekt sam potrafi się zapisać, wczytać i usunąć, więc osobnej klasy nie ma. Bywa to wygodne w małych programach. Trudniej jednak sprawdzić regułę zamówienia bez bazy.',
    84: 'Obiekt zna naraz swoje reguły i SQL, więc zmiana jednego dotyka drugiego, a test reguły potrzebuje połączenia. Prosty zapis jednego wiersza jest za to krótszy i to jego zaleta.',
    85: 'Taka klasa spełnia ten sam interfejs, sprawdza pamięć, a dopiero potem woła właściwą. To dekorator, więc usługa nie widzi różnicy. Pamiętaj o czyszczeniu po save i block.',
    86: 'Znak < albo <= to decyzja biblioteki, a nie programisty. SQL zrobi, co napiszesz, i nie podpowie, która wersja jest dobra. Test z datą dokładnie na granicy zatrzyma późniejszą pomyłkę.',
    87: 'Sprawdzenie i zmiana są w jednym poleceniu, więc drugi UPDATE zmieni 0 wierszy i borrow odda false. SELECT przed UPDATE zostawia przerwę, w której obie osoby widzą wolną książkę.',
    88: 'Spójność jest ważniejsza niż wybór: szukając findActive, nikt nie wpisze „znajdz”. Dwie wersje każdej metody podwoją kod. Słów sprawy bez dobrego tłumaczenia, np. PESEL, nie tłumacz na siłę.',
    89: 'Dobra budowa programu pozwala zgadnąć, gdzie coś leży, bez pytania i bez instrukcji. Jedna klasa na wszystko urośnie do tysięcy linii, a SQL rozrzucony po klasach znajdzie tylko wyszukiwarka.',
    90: 'Droga na skróty zawsze znajdzie chętnych, a potem zapytania są w dziesięciu miejscach i zmiana kolumny boli. Komentarz nikogo nie zatrzyma. Brakuje metody? Dodaj ją do Repository.',
    91: 'Gdy raz jest find, raz get, a raz load, trzeba za każdym razem zaglądać do środka. Stałe początki pozwalają zgadnąć nazwę. Java ich nie wymaga, a Spring Data rozpoznaje kilka różnych.',
    92: 'find oddaje zwykle Optional, a get od razu obiekt albo wyjątek. To zwyczaj, a nie reguła języka, więc w obcym kodzie sprawdź to w opisie metody. Ustalcie go w zespole i zapiszcie.',
    93: 'Warunek w tekście otwiera drogę do SQL Injection i rozsypuje znajomość tabel po programie. Usuwanie średników tego nie naprawi. Zapytaj, po co są te dane, a zwykle wyjdzie jedna jasna metoda.',
    94: 'Usługi i klasy domenowe nie znają bazy, więc nie mają powodu się zmieniać. Jeśli zmiana wychodzi poza te klasy, szczegóły bazy gdzieś wyciekły, np. kod błędu H2 sprawdzany w usłudze.',
    95: 'Magazyn dostaje WarehouseOrders, a konto klienta CustomerOrders i każdy widzi tylko swoje metody. Pod spodem może to być jeden obiekt. Java pozwala spełniać dowolnie wiele interfejsów.',
    96: 'Repository to rola: miejsce, w którym prosisz o obiekty. Może czytać z PostgreSQL, z pliku albo z mapy. O szczegółach mówi dopiero nazwa klasy, np. JdbcOrderRepository.',
    97: 'Słowo znaczy „skład” i pasuje do obu, ale Git trzyma historię plików, a wzorzec obiekty programu. W rozmowie doprecyzuj: „repozytorium kodu” albo „klasa Repository”.',
    98: 'Rób to po jednym zapytaniu i po każdym kroku uruchamiaj testy, wtedy łatwo znaleźć pomyłkę. Sama zmiana nazw niczego nie porządkuje, a inna baza tylko doda nowych kłopotów.',
    99: 'Wzorzec mówi o roli klasy, a nie o narzędziu w środku. Repository może obejmować jedną tabelę, a DAO oddawać pełne obiekty. Projekt nie musi mieć obu, wystarczy jeden jasny zwyczaj.',
    100: 'Pod spodem jest ten sam SQL i ta sama szybkość, a zmienia się język, którym mówią metody. Wybierz to, co ułatwia czytanie, i trzymaj się tego w całym programie. Oba mogą też współpracować.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedna zmiana firmy, dwa style', t: 'Firma mówiła: „aktywny to ten, kto nie jest zablokowany”. Dziś zmienia zdanie: „aktywny to niezablokowany i zalogowany w ostatnich 30 dniach”. Pytają o to trzy miejsca: newsletter, raport i panel.\n\n1. **Styl tabeli.** Każde miejsce woła `findByBlocked(false)`. Regułę zna wywołujący. Poprawiono dwa miejsca, a o panelu zapomniano. Trzy ekrany podają teraz różne liczby.\n2. **Styl sprawy.** Wszyscy wołają `findActive()`. Poprawka jest w jednej metodzie i wszędzie wychodzi to samo.\n3. **Nazwa kolumny jako tekst.** `updateColumn("zablokwany", …)` się kompiluje. Literówkę znajdzie dopiero baza, a nazwa z zewnątrz może zawierać cudzy SQL.\n\nSzybkość jest w obu stylach taka sama. Chodzi o to, ile miejsc trzeba pamiętać.', k: String.raw`import java.sql.*;

record User(String name, boolean blocked, int daysSinceLogin) { }

record UserDao(Connection c) {                               // mówi językiem tabeli
    List<User> findByBlocked(boolean blocked) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT * FROM osoby WHERE zablokowany = ?")) {
            p.setBoolean(1, blocked);
            return read(p);
        }
    }
    static List<User> read(PreparedStatement p) throws SQLException {
        try (ResultSet r = p.executeQuery()) {
            List<User> users = new ArrayList<>();
            while (r.next()) users.add(new User(r.getString("imie"), r.getBoolean("zablokowany"), r.getInt("dni")));
            return users;
        }
    }
    void updateColumn(String column, Object value, String name) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("UPDATE osoby SET " + column + " = ? WHERE imie = ?")) {
            p.setObject(1, value);
            p.setString(2, name);
            p.executeUpdate();
        }
    }
}

record UserRepository(Connection c) {                        // mówi językiem sprawy
    List<User> findActive() throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT * FROM osoby WHERE NOT zablokowany AND dni <= 30")) {
            return UserDao.read(p);
        }
    }
    void block(String name) throws SQLException {
        new UserDao(c).updateColumn("zablokowany", true, name);       // nazwa kolumny tylko tutaj
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:style"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE osoby (imie VARCHAR(20) PRIMARY KEY, zablokowany BOOLEAN, dni INT)");
    s.execute("INSERT INTO osoby VALUES ('Anna', FALSE, 2), ('Olek', FALSE, 90), ('Ewa', TRUE, 1), ('Jan', FALSE, 10)");
    UserDao dao = new UserDao(c);
    UserRepository repository = new UserRepository(c);

    long newsletter = dao.findByBlocked(false).stream().filter(u -> u.daysSinceLogin() <= 30).count();
    long raport = dao.findByBlocked(false).stream().filter(u -> u.daysSinceLogin() <= 30).count();
    long panel = dao.findByBlocked(false).size();                     // tu zapomniano o zmianie
    System.out.println("styl tabeli: " + newsletter + ", " + raport + ", " + panel);

    int ile = repository.findActive().size();
    System.out.println("styl sprawy: " + ile + ", " + ile + ", " + ile);

    try {
        dao.updateColumn("zablokwany", true, "Jan");
    } catch (SQLException e) {
        System.out.println("literówka: błąd " + e.getSQLState());
    }
    repository.block("Jan");
    System.out.println("po block: " + repository.findActive().stream().map(User::name).toList());
}
// styl tabeli: 2, 2, 3
// styl sprawy: 2, 2, 2
// literówka: błąd 42S22
// po block: [Anna]`,
    grafika: { plik: 'pytania', svg: ['tabele', { title: 'To samo w dwóch językach', alt: 'Tabela pięciu czynności zapisanych jako metoda DAO i metoda Repository. DAO wymienia kolumny i tabele, a Repository nazywa sprawę, na przykład block zamiast updateActive.', note: 'Jeśli nazwę metody zrozumie osoba z działu obsługi klienta, to styl Repository.', tables: [{ name: 'Nazwa metody', cols: ['czego chcesz', 'DAO', 'Repository'], rows: [['zablokować osobę', 'updateActive(7, false)', 'block(7)'], ['aktywne osoby', 'findByActive(true)', 'findActiveUsers()'], ['zapisać zamówienie', 'insert i insertItems', 'save(order)'], ['paczki na dziś', 'findByStatusAndPaid(…)', 'findOrdersReadyToShip()'], ['dane do raportu', 'selectSumByDay()', 'salesPerDay()']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '3,1': 'net', '4,1': 'net', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: repozytorium na dwóch DAO', t: 'Zamówienie z pozycjami leży w dwóch tabelach. Reszta programu widzi jedną kolekcję zamówień.\n\n1. **`OrderDao` i `ItemDao`** znają po jednej tabeli. Nikt poza repozytorium ich nie używa.\n2. **`save`** zapisuje całość. Nowe zamówienie dodaje, a istniejące zmienia i podmienia jego pozycje. Wywołujący nie musi wiedzieć, który to przypadek.\n3. **`findReadyToShip`** ukrywa regułę: opłacone i ma przynajmniej jedną pozycję.\n4. **`MemoryOrderRepository`** to ta sama umowa na mapie. Jest bardzo krótka, bo mapa już jest kolekcją. Właśnie to znaczy, że Repository „udaje kolekcję”.\n5. **`scenariusz`** przechodzi na obu wersjach i daje ten sam wynik.\n6. **`commit` jest na zewnątrz.** Repozytorium nie kończy transakcji, więc usługa może dołożyć do niej coś jeszcze.\n\nMetoda `salesSummary` oddaje podsumowanie, a nie zamówienia. Gdy takich metod przybywa, przenieś je do osobnej klasy z raportami.', k: String.raw`import java.sql.*;

record Item(String product, int price) { }
record Order(int number, boolean paid, List<Item> items) { }
record Sales(int orders, int total) { }

interface OrderRepository {
    Optional<Order> findByNumber(int number);
    List<Order> findReadyToShip();
    void save(Order order);
    Sales salesSummary();
}

static class DataException extends RuntimeException { DataException(Throwable c) { super(c); } }
interface Mapper<T> { T map(ResultSet r) throws SQLException; }

record Db(Connection c) {
    int run(String sql, Object... values) {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            return p.executeUpdate();
        } catch (SQLException e) { throw new DataException(e); }
    }
    <T> List<T> query(String sql, Mapper<T> mapper, Object... values) {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            try (ResultSet r = p.executeQuery()) {
                List<T> result = new ArrayList<>();
                while (r.next()) result.add(mapper.map(r));
                return result;
            }
        } catch (SQLException e) { throw new DataException(e); }
    }
}

record OrderDao(Db db) {
    List<Boolean> selectPaid(int number) { return db.query("SELECT oplacone FROM zamowienia WHERE nr = ?", r -> r.getBoolean(1), number); }
    int update(int number, boolean paid) { return db.run("UPDATE zamowienia SET oplacone = ? WHERE nr = ?", paid, number); }
    void insert(int number, boolean paid) { db.run("INSERT INTO zamowienia VALUES (?, ?)", number, paid); }
}
record ItemDao(Db db) {
    List<Item> selectByOrder(int number) {
        return db.query("SELECT towar, cena FROM pozycje WHERE nr = ? ORDER BY id", r -> new Item(r.getString(1), r.getInt(2)), number);
    }
    void deleteByOrder(int number) { db.run("DELETE FROM pozycje WHERE nr = ?", number); }
    void insert(int number, Item item) { db.run("INSERT INTO pozycje (nr, towar, cena) VALUES (?, ?, ?)", number, item.product(), item.price()); }
}

record JdbcOrderRepository(Db db, OrderDao orders, ItemDao items) implements OrderRepository {
    public Optional<Order> findByNumber(int number) {
        return orders.selectPaid(number).stream().findFirst().map(paid -> new Order(number, paid, items.selectByOrder(number)));
    }
    public List<Order> findReadyToShip() {
        return db.query("SELECT nr FROM zamowienia z WHERE oplacone AND EXISTS (SELECT 1 FROM pozycje p WHERE p.nr = z.nr) ORDER BY nr",
                r -> r.getInt(1)).stream().map(n -> findByNumber(n).orElseThrow()).toList();
    }
    public void save(Order order) {
        if (orders.update(order.number(), order.paid()) == 0) orders.insert(order.number(), order.paid());
        items.deleteByOrder(order.number());
        for (Item item : order.items()) items.insert(order.number(), item);
    }
    public Sales salesSummary() {
        return db.query("SELECT COUNT(DISTINCT z.nr), COALESCE(SUM(p.cena), 0) FROM zamowienia z JOIN pozycje p ON p.nr = z.nr WHERE z.oplacone",
                r -> new Sales(r.getInt(1), r.getInt(2))).getFirst();
    }
}

static class MemoryOrderRepository implements OrderRepository {
    private final Map<Integer, Order> rows = new TreeMap<>();
    public Optional<Order> findByNumber(int number) { return Optional.ofNullable(rows.get(number)); }
    public List<Order> findReadyToShip() { return rows.values().stream().filter(o -> o.paid() && !o.items().isEmpty()).toList(); }
    public void save(Order order) { rows.put(order.number(), order); }
    public Sales salesSummary() {
        List<Order> ready = findReadyToShip();
        return new Sales(ready.size(), ready.stream().flatMap(o -> o.items().stream()).mapToInt(Item::price).sum());
    }
}

static String scenariusz(OrderRepository orders) {
    orders.save(new Order(1, false, List.of(new Item("kubek", 20), new Item("talerz", 30))));
    orders.save(new Order(2, true, List.of()));
    int przed = orders.findReadyToShip().size();
    Order first = orders.findByNumber(1).orElseThrow();
    orders.save(new Order(1, true, List.of(first.items().get(0), new Item("lampa", 100))));
    return "gotowe " + przed + " -> " + orders.findReadyToShip() + ", " + orders.salesSummary() + ", nr 9: " + orders.findByNumber(9);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:repo"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, oplacone BOOLEAN NOT NULL)");
    s.execute("CREATE TABLE pozycje (id INT AUTO_INCREMENT PRIMARY KEY, nr INT NOT NULL REFERENCES zamowienia, towar VARCHAR(20), cena INT)");
    Db db = new Db(c);
    c.setAutoCommit(false);
    String baza = scenariusz(new JdbcOrderRepository(db, new OrderDao(db), new ItemDao(db)));
    c.commit();                                              // koniec transakcji należy do usługi
    String pamiec = scenariusz(new MemoryOrderRepository());
    System.out.println(baza);
    System.out.println("pamięć mówi to samo: " + baza.equals(pamiec));
}
// gotowe 0 -> [Order[number=1, paid=true, items=[Item[product=kubek, price=20], Item[product=lampa, price=100]]]], Sales[orders=1, total=120], nr 9: Optional.empty
// pamięć mówi to samo: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Dwa ekrany podają inną liczbę aktywnych.** Reguła jest powtórzona poza repozytorium.\n- **Po zapisaniu zamówienia zniknęły pozycje.** Zapisano obiekt wczytany bez pozycji.\n- **Zmiana nazwy kolumny psuje usługi.** Metody repozytorium przyjmują albo oddają nazwy kolumn.\n- **Suma zamówienia nie zgadza się z pozycjami.** Ktoś zmienia pozycje osobnym repozytorium, z pominięciem zamówienia.\n- **Każda metoda w klasie ma jedną linię i woła następną klasę.** Ta warstwa nic nie wnosi.\n- **Nie da się cofnąć dwóch zapisów razem.** `commit()` jest w środku repozytorium.\n- **Klasa ma 60 metod `findBy…`.** Raporty i zestawienia przenieś do osobnej klasy.' },
];
