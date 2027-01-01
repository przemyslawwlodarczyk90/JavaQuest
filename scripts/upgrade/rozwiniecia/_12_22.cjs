// 12/22 @NamedQuery: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'To samo zapytanie jest w pięciu klasach. W jednej ktoś zrobił literówkę i klient zobaczy błąd dopiero wieczorem. Nazwane zapytanie piszesz **raz**, a literówkę poznajesz przy starcie aplikacji.\n\nPo tej lekcji będziesz umieć:\n\n- zapisać zapytanie w adnotacji i wywołać je po nazwie,\n- powiedzieć, co start aplikacji sprawdza, a czego nie,\n- uniknąć powtórzonej nazwy i literówki w nazwie,\n- wybrać między `@NamedQuery`, `@Query`, Criteria i zwykłym tekstem.' },
    2: { t: 'Zapytanie HQL z nazwą, zapisane w adnotacji nad encją. W kodzie podajesz tylko nazwę i parametry.\n\nNajwiększy zysk: Hibernate sprawdza je **przy starcie**, a nie przy pierwszym użyciu.\n\nBaza nic o tej nazwie nie wie. Dostaje zwykły SQL, taki sam jak przy zapytaniu wpisanym w metodzie. Nie potrzeba więc żadnej migracji.' },
    3: { t: 'Możesz za każdym razem wpisywać numer z pamięci. Albo raz zapisać go jako **„Mama”**.\n\nZmieni numer? Poprawiasz w jednym miejscu. A telefon od razu powie, że numer ma za mało cyfr.\n\nNie powie jednak, że zapisałeś numer sąsiada. Tak samo Hibernate sprawdzi zapis zapytania, ale nie to, czy pyta ono o właściwe dane.' },
    4: { t: 'Im wcześniej, tym taniej. Literówka znaleziona przy starcie kosztuje minutę. Ta sama literówka w rzadko używanym raporcie czeka, aż trafi na nią klient. Jeszcze wcześniej, bo przy kompilacji, HQL sprawdzi `hibernate-jpamodelgen` z adnotacją `@CheckHQL`:' },
    5: { t: 'Nazwa ma zwykle postać `Encja.coRobi`. Dla Hibernate to zwykły tekst, więc ta umowa jest dla ludzi. Zapytanie wykona się dopiero przy `getResultList()`:' },
    6: { t: 'Adnotację można powtórzyć. Stary zapis `@NamedQueries({…})` nie jest już potrzebny. Nazwane może być też `update`. Wymaga wtedy transakcji i jak każda masowa zmiana omija obiekty wczytane do sesji:' },
    7: { t: '1. Aplikacja startuje i zbiera wszystkie nazwane zapytania.\n2. Hibernate sprawdza składnię, encje, pola i typy.\n3. Jest błąd? Dostajesz listę **wszystkich** złych zapytań i aplikacja się nie uruchamia.\n4. Potem `createNamedQuery` bierze gotowe zapytanie po nazwie.\n\nZapytania są przy tym tylko czytane i porównywane z encjami. Żadne nie trafia do bazy, więc start nie wykryje brakującej kolumny ani pomylonego warunku.' },
    8: { t: '`@NamedNativeQuery` też ma nazwę, ale Hibernate **nie sprawdza** go przy starcie. Nie rozumie twojego SQL, więc tylko go przechowuje. Zła nazwa tabeli wyjdzie dopiero przy użyciu. Potrzebny jest test, który naprawdę wykona zapytanie.\n\nW adnotacji podaj `resultClass`, jeśli wynikiem ma być encja.' },
    9: { t: 'W starszych projektach nad encją bywa kilkanaście `@NamedQuery`.\n\nW Spring Data częściej zobaczysz `@Query` nad metodą repozytorium. Daje to samo sprawdzenie przy starcie, a zapytanie leży obok miejsca, w którym go używasz.\n\nOba sposoby się łączą. Metoda `findByCity` w repozytorium `Customer` użyje zapytania o nazwie `Customer.findByCity`, jeśli takie istnieje.' },
    10: { t: '- Nazwa jest **jedna na całą aplikację**. Dwa razy `findAll` to błąd startu, więc zaczynaj od nazwy encji.\n- Literówka w nazwie przy `createNamedQuery("…")` nadal wyjdzie dopiero w działaniu. Trzymaj nazwy w stałych.\n- Treści nie zmienisz warunkiem `if`. Do filtrów opcjonalnych użyj Criteria.\n- Nazwane zapytanie **nie jest szybsze**. Zwykły HQL też jest zapamiętywany po pierwszym użyciu.\n- Ustawienie `hibernate.query.startup_check=false` niczego nie naprawia. Tylko chowa błąd do pierwszego użycia.' },
    11: { t: 'Trzy filtry opcjonalne to 8 zapytań, cztery to już 16. Każdą poprawkę, np. nowe sortowanie, trzeba potem wpisać we wszystkich:' },
    12: { t: 'Zapytanie, które nigdy się nie zmienia, dostaje nazwę. Wyszukiwarka z filtrami używa Criteria. Oba siedzą w jednym repozytorium, więc reszta programu nie musi wiedzieć, jak powstają:' },
    13: { t: 'Czysty Hibernate i zapytanie używane w kilku miejscach: **@NamedQuery**.\n\nSpring Data: **@Query** nad metodą.\n\nZapytanie użyte raz: zwykły tekst w metodzie repozytorium i test. Test wykryje tę samą literówkę, a przy okazji sprawdzi wynik.\n\nFiltry wybierane przez użytkownika: **Criteria**. Gdy wahasz się między nazwą a tekstem w metodzie, policz miejsca użycia. Jedno to za mało, by szukać treści w innym pliku.' },
    15: { t: '- Nazwa daje jedno miejsce i sprawdzenie przy starcie.\n- Nie daje szybkości ani elastyczności.\n- Start sprawdza zapis HQL, a nie sens zapytania.\n- Natywny SQL z nazwą nadal wymaga testu.\n- Nazwy zaczynaj od encji i trzymaj w stałych.' },
  },
  o: {
    1: { A: 'Nazwa tabeli w zapytaniu', C: 'Zapytanie zapisane w bazie', D: 'Metoda repozytorium z nazwą' },
    2: { A: 'Przy pierwszym użyciu', B: 'Przy kompilacji klasy', C: 'Przy każdym użyciu' },
    4: { A: 'Tylko pierwszy błąd', B: 'Nic, błędy wyjdą przy użyciu', D: 'Ostrzeżenie, a aplikacja ruszy' },
    5: { A: 'Nad polem, którego dotyczy', C: 'Nad metodą, która go używa', D: 'Nad klasą z metodą main' },
    8: { A: 'Tak, bo jest już przetłumaczone', B: 'Tak, bo baza zna jego nazwę', D: 'Tak, ale tylko z parametrami' },
    9: { A: 'Każda encja użyje swojego', C: 'Zadziała ostatnie wczytane', D: 'Hibernate doda nazwę encji' },
    10: { A: 'Błąd na liście złych zapytań', B: 'Hibernate utworzy tabelę', C: 'Ostrzeżenie w logu' },
    13: { A: 'Nie, tylko select', C: 'Tak, wykona się przy starcie', D: 'Tak, ale tylko natywny' },
    16: { A: 'Tak, jednego z parametrami null', B: 'Tak, czterech, po jednym na filtr', D: 'Tak, zbędne warunki pominie Hibernate' },
    17: { A: 'Włączyć startup_check', C: 'Podać klasę wyniku', D: 'Użyć @NamedQueries' },
    18: { A: '@Entity z polem query', B: '@Transactional nad serwisem', C: '@Modifying nad metodą' },
    19: { B: 'Błąd startu: konflikt nazw', C: 'Metoda zbuduje własne zapytanie', D: 'Wykonają się oba' },
    20: { A: 'Od klienta, przy użyciu', B: 'Przy kompilacji', D: 'Przy migracji bazy' },
    21: { A: 'Test każdego zapytania z danymi', C: 'Test z atrapą sesji', D: 'Test wydajności' },
    22: { A: 'Tak, Hibernate je uruchomił', B: 'Tak, typy zostały sprawdzone', C: 'Tak, jeśli baza ma dane' },
    23: { B: 'Tak, gdy są dwa lub więcej', C: 'Tak, przy natywnych', D: 'Nie, usunięto je z JPA' },
    24: { A: 'Tak, w stałej z nazwą', B: 'Tak, parametrem logicznym', D: 'Tak, przez drugą adnotację' },
    25: { A: 'Błąd: null w porównaniu', C: 'Szybsze szukanie po indeksie', D: 'Filtr, który zawsze działa' },
    26: { A: 'Tekst zapytania jest za długi', B: 'Parametrów nie można zapamiętać', C: 'Baza wykona zapytanie dwa razy' },
    27: { B: 'Raz', C: 'Raz na każde pole', D: 'Raz, a więcej tylko w @NamedQueries' },
    28: { A: 'Zostawić, start je sprawdza', B: 'Zamienić je na natywne', D: 'Podzielić encję na dwie' },
    29: { A: 'Tabelę i kolumnę', C: 'Klasę i jej metodę', D: 'Pakiet i encję' },
    30: { A: 'Nie, trzeba czyścić tekst', B: 'Tylko natywne', C: 'Tak, bo nazwa jest tajna' },
    31: { B: 'Nie, adnotacja wymaga jednej linii', C: 'Tylko w @NamedNativeQuery', D: 'Tylko bez parametrów' },
    32: { A: 'Tak, jeśli zwraca String', B: 'Tak, jeśli jest statyczna', D: 'Tak, wywoła ją start aplikacji' },
    33: { A: 'Nic, Hibernate pozna tabelę', C: 'query = "from Customer"', D: 'Listę kolumn encji' },
    34: { A: 'Samo resultClass = Row.class', B: 'Rekord w createNamedQuery wystarczy', C: '@ColumnResult nad rekordem' },
    35: { B: 'Nie, tylko encje', C: 'Tylko przez Object[]', D: 'Tak, ale tylko natywne' },
    36: { A: 'Dodaję kolumnę ctiy do tabeli', B: 'Dodaję @Column nad polem city', D: 'Wyłączam sprawdzanie przy starcie' },
    37: { A: 'Wyłącza zapamiętywanie zapytań', C: 'Sprawdza zapytania w tle', D: 'Pomija złe zapytania przy użyciu' },
    38: { A: 'Zwróci zero wierszy', B: 'Zamieni 5 na tekst', C: 'Wyjątek przy pierwszym użyciu' },
    39: { B: 'Tak, wykonuje każde', C: 'Tak, z limitem 1', D: 'Tak, ale tylko select' },
    40: { A: 'Złej nazwy pola', B: 'Złej nazwy encji', D: 'Brakującego słowa where' },
    41: { A: 'Nazwa wyłączy limit', C: 'Limit trzeba wpisać w adnotacji', D: 'Lista wczyta się leniwie' },
    42: { A: 'W application.properties', B: 'W tabeli w bazie', C: 'W pliku schema.sql' },
    43: { B: 'W żadnej, do restartu bazy', C: 'Tylko w tej, która była pierwsza', D: 'Trzeba poprawić obie' },
    44: { A: 'if w adnotacji', B: 'order by :sort', D: 'Sortowanie w bazie na stałe' },
    45: { A: 'Tak, inaczej nie będzie sprawdzone', C: 'Tak, w Hibernate 6', D: 'Nie, ale musi być w encji' },
    46: { A: 'Nie przyjmuje parametrów', B: 'Nie obsługuje relacji', C: 'Każde zajmuje połączenie' },
    47: { B: 'Na czas każdego zapytania', C: 'Na liczbę połączeń', D: 'Na rozmiar sesji' },
    48: { A: 'Tak, zawsze obok SQL', B: 'Tak, zamiast SQL', D: 'Nie, i nie da się tego włączyć' },
    49: { A: 'Przy createNamedQuery', C: 'Przy starcie aplikacji', D: 'Przy setParameter' },
    50: { A: 'Zwróci listę wierszy', B: 'Zwróci 0', C: 'Zwróci liczbę wierszy' },
    51: { B: 'Nie, to nie jest encja', C: 'Tak, osobno w każdej podklasie', D: 'Tylko natywne' },
    52: { A: 'Baza, bo zapamiętuje plany', B: 'Kompilator, bo sprawdza nazwy', D: 'Użytkownik, bo strona działa szybciej' },
    53: { A: 'Niczym, oba są w bazie', C: 'Procedura jest sprawdzana przy starcie', D: 'Zapytanie nie potrzebuje bazy' },
    54: { A: 'Tak, jako procedurę', B: 'Tak, jako widok', C: 'Tak, ale tylko natywne' },
    55: { B: 'Zapamiętanie treści zapytania', C: 'Wczytanie wyniku przy starcie', D: 'Paczki dla list' },
    56: { A: 'Zabrania zmiany treści', B: 'Blokuje całą tabelę', D: 'Wybiera tryb flush' },
    57: { A: 'Tak, Hibernate ich nie wczyta', C: 'Tak, bo nie mają parametrów', D: 'Nie, start je sprawdzi' },
    58: { A: 'Wymaga @NamedQuery', B: 'Szuka procedury w bazie', C: 'Pobiera wszystko i filtruje' },
    59: { B: 'Przy kompilacji', C: 'Przy pierwszym użyciu', D: 'Nigdy, zwróci pustą listę' },
    60: { A: 'Indeksu na kolumnie', B: 'Walidacji schematu bazy', D: 'Ustawienia startup_check=false' },
    61: { A: 'Nie, wyłączy tylko to zapytanie', C: 'Nie, wyłączy tylko tę encję', D: 'Nie, będzie ostrzeżenie' },
    62: { A: 'Brak parametrów', B: 'Brak sortowania', C: 'delete nie może być nazwane' },
    63: { B: 'Tabel', C: 'Tabel w from, pól w where', D: 'Dowolnie, Hibernate rozpozna' },
    64: { A: 'Sprawdzenie nazwy przy kompilacji', B: 'Mniej kolumn w SQL', D: 'Zamianę wyniku na dowolną klasę' },
    65: { A: 'Tak, zawsze', C: 'Tak, bo test nie sprawdza HQL', D: 'Nie, nazwanych start nie sprawdza' },
    66: { A: 'Pyta bazę o kolumny', B: 'Uruchamia aplikację w tle', C: 'Porównuje je z innymi zapytaniami' },
    67: { B: 'Nie, to zawsze tylko tekst', C: 'Tak, robi to sam kompilator Javy', D: 'Tylko natywny SQL' },
    68: { A: 'Tak, wynik jest gotowy od startu', B: 'Tak, nazwane zwraca strony', D: 'Nie, limitu nie da się dodać' },
    69: { A: 'Nie, tylko setMaxResults', C: 'Tak, ale tylko w nazwanym', D: 'Tylko w natywnym SQL' },
    70: { A: 'Każdy moduł użyje swojego', B: 'Zadziała pierwsze wczytane', C: 'Drugie dostanie inną nazwę' },
    71: { B: 'Nie, adnotacja nie zna stałych', C: 'Tak, także ze zmiennej', D: 'Tylko w natywnym' },
    72: { A: 'Nie, trzeba użyć parametru', B: 'Tylko jako tekst w apostrofach', D: 'Tylko jako numer wartości' },
    73: { A: 'Tabele w bazie', C: 'Inne zapytania tej encji', D: 'Nic, start to wykryje' },
    74: { A: '50, po jednym na próbę', B: '50 z limitem 1', C: 'Tyle, ile jest encji' },
    75: { B: 'Nie, nazwy muszą być w aplikacji', C: 'Tak, nazwy bibliotek są osobne', D: 'Tylko natywne' },
    76: { A: 'Tak, przez removeNamedQuery', B: 'Tak, przez clear()', D: 'Tak, przez zamknięcie sesji' },
    77: { A: 'Pierwsza, bo jest krótsza', C: 'Obie tak samo, to tylko tekst', D: 'Żadna, liczy się treść' },
    78: { A: 'W jednej linii adnotacji', B: 'W getterze encji', C: 'W kilku stałych łączonych plusem' },
    79: { B: 'Przy starcie', C: 'Przy commit', D: 'Nigdy, wynik będzie pusty' },
    80: { A: 'Wszystkie trzeba przepisać', B: 'Wszystkie zadziałają', D: 'Trzeba zmienić ich nazwy' },
    81: { A: 'Szybszy SQL', C: 'Brak potrzeby testów', D: 'Działanie bez encji' },
    82: { A: '@Query z Hibernate', B: '@NamedQuery nad metodą', C: 'Zapytanie w pliku orm.xml' },
    83: { B: 'Tak, start zna wszystkie klasy', C: 'Tak, przez relacje', D: 'Tak, ale tylko natywne' },
    84: { A: 'Klasy wyniku', B: 'Transakcji', D: 'Parametru' },
    85: { A: 'Szybsze wykonanie w bazie', C: 'Mniej podróży do bazy', D: 'Zmienna treść zapytania' },
    86: { A: 'Przy sortowaniu', B: 'Przy złączeniach', C: 'Przy parametrach' },
    87: { B: 'Zawsze @NamedQuery, jest w standardzie', C: '@NamedQuery, bo jest szybsze', D: '@Query, bo nie jest sprawdzane' },
    88: { A: 'Wszystko oprócz nazw', B: 'HQL i natywny SQL, ale nie typy', D: 'Tylko to, czy nazwy są unikalne' },
    89: { A: 'W porządku, jest krótka', C: 'Dodaj klasę wyniku', D: 'Zamień na @NamedNativeQuery' },
    90: { A: 'Dodać stałą i zostawić 12 miejsc', B: 'Skopiować treść do każdego miejsca', C: 'Zamienić je na natywne' },
    91: { B: 'Od migracji bazy', C: 'Od wyłączenia sprawdzania', D: 'Od uprawnień użytkownika bazy' },
    92: { A: 'Zapytania zostały poprawione', B: 'Złe zapytania zostały usunięte', D: 'Sprawdzi je teraz baza' },
    93: { A: 'Tak, wczyta relacje od razu', C: 'Tak, bo wynik jest zapamiętany', D: 'Nie, potrzebne jest EAGER' },
    94: { A: 'Tak, start je sprawdzi', B: 'Tak, ale natywne', C: 'Tak, w osobnej encji' },
    95: { B: 'Zależne od sześciu filtrów', C: 'Użyte raz w teście', D: 'Sortowane po wybranym polu' },
    96: { A: 'Nie, start je odrzuci', B: 'Tylko w natywnym', D: 'Tak, ale tylko w select' },
    97: { A: 'Zostają, bo mają własne nazwy', C: 'Przechodzą do klasy nadrzędnej', D: 'Trzeba je usunąć migracją' },
    100: { A: 'Każde zapytanie powinno mieć nazwę', B: 'Nazwane zapytania zastępują testy', D: 'Nadaj nazwę, a zapytanie przyspieszy' },
  },
  w: {
    1: 'W kodzie używasz nazwy, a treść jest w jednym miejscu. Baza tej nazwy nie zna, bo dostaje zwykły SQL. To różni nazwane zapytanie od procedury.',
    2: 'Zła nazwa pola nie pozwoli aplikacji się uruchomić. Kompilator nie zagląda do tekstu, więc start to pierwsza okazja. Zwykły HQL czeka aż do pierwszego użycia.',
    3: 'Nazwa wskazuje zapytanie, a parametr podajesz tak jak zawsze. Dalej wszystko działa jak przy zwykłym HQL: możesz dodać limit albo pobrać jeden wynik.',
    4: 'Poprawisz je za jednym razem, bez trzech uruchomień. Hibernate zbiera wszystkie błędy i dopiero wtedy przerywa start. Aplikacja z zepsutym zapytaniem nie ruszy.',
    5: 'Najlepiej przy encji, której dotyczy, bo tam ludzie będą go szukać. Adnotacja nad metodą to @Query ze Spring Data, a nie część Hibernate.',
    6: 'Start sprawdza treść zapytań, ale nie nazwy wpisane w kodzie, bo dla niego to zwykłe teksty w metodach. Pomaga stała użyta w adnotacji i w wywołaniu.',
    7: 'Treść jest poprawna, więc start się udał. Brak widać dopiero przy użyciu, bo wtedy podajesz wartości. Hibernate nie wstawi null ani nie pominie warunku.',
    8: 'Do bazy idzie ten sam SQL. Zwykły HQL Hibernate tłumaczy przy pierwszym użyciu i zapamiętuje. Zysk z nazwy to jedno miejsce i sprawdzenie przy starcie.',
    9: 'Nazwy są wspólne dla całej aplikacji, a Hibernate nie dopisuje do nich encji. Pisz Cat.all i Dog.all. Dobrze, że to błąd startu, a nie przypadkowy wybór.',
    10: 'Hibernate nie rozumie twojego SQL, więc go nie sprawdza i nie porównuje z bazą. Udany start nic więc o nim nie mówi. Napisz test, który to zapytanie wykona.',
    11: 'count zwraca Long, a typ się zgadza. getSingleResult daje samą liczbę, a nie listę z jednym elementem. Nazwane zapytanie nie musi zwracać encji.',
    12: 'Hibernate wie, że to zapytanie zwraca Long, i nie zamieni go po cichu. Start nie mógł tego wykryć, bo klasę wyniku podajesz dopiero w kodzie.',
    13: 'Potrzebna jest transakcja, jak przy każdej zmianie. Przy starcie zapytanie jest tylko czytane, więc nic się samo nie zmieni. Tak samo nazwiesz delete.',
    14: 'executeUpdate zwraca liczbę zmienionych wierszy, a warunek pasuje do dwóch osób. Trzecia mieszka gdzie indziej, więc jej wiersz zostaje bez zmian.',
    15: 'Masowe polecenie omija obiekty w sesji. Nazwa niczego tu nie zmienia. W bazie jest już Opole, a obiekt pokaże je dopiero po refresh albo clear i ponownym find.',
    16: 'Treść jest stała, a każdy filtr może być lub nie: 2 · 2 · 2 · 2. Hibernate sam niczego nie pominie. Do opcjonalnych filtrów służy Criteria.',
    17: 'Tej samej stałej użyjesz w adnotacji i w wywołaniu, więc pilnuje tego kompilator. startup_check nie pomoże, bo nie widzi nazw wpisanych w metodach.',
    18: 'Zapytanie jest obok metody i też jest sprawdzane przy starcie. Nie musisz też wymyślać nazwy, bo rolę nazwy gra metoda. @Modifying dodajesz tylko przy zmianach.',
    19: 'Spring szuka zapytania o nazwie Encja.metoda, zanim sam zbuduje własne. Bywa to zaskoczeniem: ktoś zmienia adnotację w encji i zmienia działanie repozytorium.',
    20: 'Wystarczy test, który tylko uruchamia aplikację. Kompilator tego nie zauważy, bo treść to tekst. Bez testu zobaczysz błąd przy wdrożeniu, ale i tak przed klientem.',
    21: 'Wykryje literówki we wszystkich naraz. Nie sprawdzi jednak, czy wynik jest sensowny, więc ważniejsze zapytania dostają też test z danymi. Atrapa nie sprawdzi nic.',
    22: 'Warunek może być poprawny i zarazem bez sensu, np. < zamiast >. Hibernate nie uruchamia zapytań na próbę. Potrzebny jest test z danymi.',
    23: 'Stary zapis działa, ale nic nie dodaje. Powstał, gdy Java nie pozwalała powtórzyć adnotacji. W starszych projektach zobaczysz go często i nie trzeba go usuwać.',
    24: 'Parametrem podasz wartość, ale nie dodasz warunku. Adnotacja powstaje przy kompilacji, zanim użytkownik cokolwiek wybierze. Zmienne zapytania buduj przez Criteria.',
    25: 'Gdy parametr jest null, pierwszy warunek jest prawdziwy i filtr znika. Przy jednym filtrze ujdzie. Przy pięciu baza może wybrać zły plan.',
    26: 'Raz filtr działa, a raz nie, więc baza szykuje plan dobry „na wszystko”, często bez indeksu. Criteria wysyła tylko potrzebne warunki, więc plan jest prostszy.',
    27: 'Od Javy 8 adnotacje można powtarzać. Gdy jest ich dużo, przenieś zapytania do repozytorium. Encja będzie czytelniejsza, bo zostaną w niej pola i reguły.',
    28: 'Klasa domenowa nie musi znać każdego raportu. Dwie encje do jednej tabeli przyniosłyby nowe kłopoty, a natywne zapytania straciłyby sprawdzanie przy starcie.',
    29: 'To umowa. Hibernate traktuje nazwę jak zwykły tekst, więc kropka nic dla niego nie znaczy. Dzięki przedrostkowi nazwy się nie powtórzą i łatwo je znaleźć.',
    30: 'Nie da się dokleić do niego tekstu użytkownika, bo powstało przy kompilacji. Dotyczy to też natywnych. Ukrywanie nazwy nie ma z tym nic wspólnego.',
    31: 'Dłuższe zapytanie staje się wtedy czytelne, bo każdy warunek ma swoją linię. Taki tekst jest stałą, więc adnotacja go przyjmie. Parametry działają bez zmian.',
    32: 'Adnotacje przyjmują tylko stałe znane przy kompilacji, a metoda wykona się dopiero później. Łączenie stałych plusem działa. Zapytanie składane w kodzie zostaw w metodzie.',
    33: 'Bez tego Hibernate nie wie, na co zamienić wiersze, bo nie czyta twojego SQL. Zapytanie musi też zwrócić wszystkie kolumny encji.',
    34: 'Opis mówi, która kolumna trafia do którego pola. Samo resultClass w tej wersji oczekuje encji. Dla HQL jest prościej: rekord podajesz przy wywołaniu.',
    35: 'Typy kolumn muszą pasować do pól, np. count do Long. Klasę wyniku podajesz w kodzie, więc pomyłka wyjdzie przy użyciu, a nie przy starcie.',
    36: 'Komunikat podaje też nazwę zapytania i jego treść, więc od razu wiesz, gdzie szukać. Baza nie ma tu nic do rzeczy: Hibernate porównuje HQL z klasą.',
    37: 'Tracisz największą zaletę nazwanych zapytań. Złe zapytania nie znikną, tylko zgłoszą wyjątek przy użyciu. Zostaw włączone, bo start trwa dłużej o ułamek sekundy.',
    38: 'Hibernate 6 sprawdza też typy, a nie tylko nazwy. W czystym SQL część baz zamieniłaby liczbę na tekst i zwróciła zero wierszy bez ostrzeżenia.',
    39: 'Dlatego nie wykryje np. brakującej kolumny w bazie. Od tego jest validate, które porównuje encje z tabelami. Oba sprawdzenia dobrze się uzupełniają.',
    40: 'Komputer sprawdza zapis, a sens sprawdza dopiero test. Zapytanie o tańsze zamiast droższych jest całkiem poprawne. Nazwy, encje i składnię start wyłapie.',
    41: 'Nazwa nie zmienia zasad działania HQL: jeden klient to kilka wierszy, więc bazie nie można dać limitu. Start tego nie zgłosi, bo limit dodajesz w kodzie.',
    42: 'Spotkasz to w starszych projektach. Plik zastępuje adnotację o tej samej nazwie, więc gdy zmiana w klasie „nie działa”, zajrzyj właśnie tam.',
    43: 'To zaleta i ryzyko zarazem: sprawdź, czy drugie miejsce też tego chce. IDE pokaże użycia stałej z nazwą. Dlatego warto ją mieć zamiast wpisanego tekstu.',
    44: 'order by :sort nie działa, bo parametr to wartość, a nie pole. SelectionQuery ma setOrder, więc jedno zapytanie obsłuży oba miejsca. Przy dwóch kopiach nazwij je jasno.',
    45: 'Dobra nazwa metody często wystarcza, a treść jest od razu pod ręką. Dodaj do niej test, bo start takiego zapytania nie sprawdzi. Nazwa opłaca się przy kilku użyciach.',
    46: 'Czytając repozytorium, musisz skakać do encji, żeby zobaczyć warunki. @Query tego nie ma. Parametry i relacje działają w obu tak samo.',
    47: 'Każde trzeba przeczytać i sprawdzić. Zwykle to niewielki koszt w zamian za wczesne wykrycie błędów. Samych zapytań w działaniu to nie spowalnia.',
    48: 'Trudno więc z logu dojść do adnotacji. Pomaga atrybut comment w wersji Hibernate i use_sql_comments: wtedy przed SQL pojawi się twój komentarz.',
    49: 'Do tego momentu tylko przygotowujesz zapytanie: wybierasz je, podajesz wartości i limit. Przy starcie było sprawdzone, ale nie wykonane.',
    50: 'Hibernate pilnuje, by nie pomylić odczytu ze zmianą. Do select służy createNamedQuery. Dwie osobne metody sprawiają, że z kodu widać, co zmienia dane.',
    51: 'Nazwa i tak jest wspólna dla całej aplikacji, więc zapytanie istnieje raz, a nie w każdej podklasie. W from podaj konkretną encję, a nie klasę wspólną.',
    52: 'Łatwo sprawdzić wszystkie warunki where naraz i zobaczyć, po czym program szuka. Przy zapytaniach rozrzuconych po serwisach zawsze jakieś się pominie.',
    53: 'Zapytanie zmieniasz razem z kodem, a procedurę osobną migracją. Procedurę może też wywołać inny program. Podobieństwo kończy się na tym, że obie mają nazwę.',
    54: 'Baza dostaje zwykły SQL, a nazwę zna tylko Hibernate. Nowa wersja aplikacji przynosi więc nowe zapytania sama. Migracji wymagają tabele, widoki i procedury.',
    55: 'Działa tylko, gdy ta pamięć jest włączona. Treść zapytania Hibernate zapamiętuje i bez tego. Więcej za dwie lekcje, razem z kosztami.',
    56: 'Np. PESSIMISTIC_WRITE przy rezerwacji miejsca. Inni czekają wtedy na twój commit, więc transakcja powinna być krótka. Blokowane są znalezione wiersze, a nie tabela.',
    57: 'Nikt nie sprawdzi ich za was przed uruchomieniem. Za to łatwo je otworzyć w narzędziu bazy. Najgorszy wariant to pliki bez testów.',
    58: 'Przy długich nazwach czytelniejsze jest @Query. Filtruje baza, a nie Java, więc nic zbędnego nie jest przesyłane. Nazwane zapytanie jest tylko możliwością, nie wymogiem.',
    59: 'Spring sprawdza nazwy metod, tworząc repozytorium, i nie znajdzie pola ctiy. Dla kompilatora to dowolna nazwa metody. Wystarczy więc test uruchamiający kontekst.',
    60: 'Taki test trwa kilka sekund i działa przy każdej zmianie. Serwer i tak nie ruszył, więc klienci nie zobaczyli błędu, ale wdrożenie trzeba było cofnąć.',
    61: 'To celowe: lepiej nie ruszyć niż zepsuć się przy kliencie. Przez to jednak zła zmiana blokuje całe wdrożenie. Dlatego uruchamiaj aplikację w teście.',
    62: 'Start przejdzie, bo zapis jest poprawny. Dlatego potrzebny jest przegląd. Jeśli usunięcie wszystkich jest celem, nazwa powinna mówić to wprost, np. Customer.deleteAll.',
    63: 'To zwykły HQL. Tabele są tylko w @NamedNativeQuery. Dzięki temu zmiana nazwy kolumny wymaga poprawki jedynie w @Column.',
    64: 'Zły typ to wyjątek od razu, a nie dopiero przy użyciu listy. Wyniku nie da się zamienić na dowolną klasę: musi pasować do tego, co zwraca zapytanie.',
    65: 'Test sprawdzi przy tym także wynik, czego start nie zrobi. Nazwa pomaga najbardziej tam, gdzie testów brakuje. Najlepiej mieć jedno i drugie dla ważnych zapytań.',
    66: 'Działa to też dla @Query. IDE czyta klasy tak jak ty, więc baza nie jest potrzebna. Nie zastępuje jednak testu, bo sensu warunku nie oceni.',
    67: 'To jeszcze wcześniej niż start aplikacji. Sam kompilator nie zna HQL, robi to dodatek dołączony do budowania. Natywnego SQL też nie sprawdzi.',
    68: 'setMaxResults działa też dla nazwanych. Nazwa nie zmienia liczby wierszy, a wynik nigdy nie jest wczytywany z góry. Do ekranu wystarczy strona po 20 osób.',
    69: 'To dodatek Hibernate. W czystym JPA użyj setMaxResults, bo tam takiego słowa nie ma. Działa w każdym HQL, nie tylko nazwanym. Pamiętaj o order by.',
    70: 'Nazwy muszą być unikalne w całym SessionFactory, a moduły trafiają do jednego. Umówcie się na przedrostek modułu, np. Sales.Customer.active.',
    71: 'Wartość zmiennej jest znana dopiero w działaniu, więc adnotacja jej nie przyjmie. Lepiej jednak użyć parametru albo wartości enuma w HQL, bo jest krócej i bez apostrofów.',
    72: 'Starsze wersje wymagały pełnej nazwy z pakietem. Zapytanie nie zależy od tego, czy w kolumnie jest tekst, czy numer. Literówkę w wartości wykryje już start.',
    73: 'Start tego nie wykryje, bo sprawdza treść zapytań, a nie wywołania. Ze stałą IDE zmieni wszystko za ciebie, a kompilator pokaże pominięte miejsca.',
    74: 'Są tylko sprawdzane. Wykonają się, gdy o nie poprosisz. Dlatego start nie zależy od ilości danych i nie grozi mu przypadkowe delete.',
    75: 'Przedrostek chroni przed powtórzoną nazwą i błędem startu cudzej aplikacji. Nazwy z biblioteki i aplikacji trafiają do jednego zbioru, więc osobne nie są.',
    76: 'Można dodać nowe przez addNamedQuery, ale to rzadki przypadek. clear() dotyczy obiektów w sesji, a nie zapytań. Usunięcie wymaga nowej wersji aplikacji.',
    77: 'Nazwę czyta się częściej niż treść zapytania, a przy wywołaniu widać tylko ją. Po roku nikt nie będzie pamiętał, co znaczyło q7. Długość niczego nie kosztuje.',
    78: 'Sprawdź też, czy nie da się go uprościć albo podzielić na dwa. W bloku tekstowym łatwo je skopiować do narzędzia. Sklejanie stałych gubi spacje.',
    79: 'Hibernate zna typ pola, więc od razu odrzuca zły typ wartości. Przy starcie wartości jeszcze nie ma. Wyjątek wskaże linię, w której ją podano.',
    80: 'Tak samo jak przy zapytaniach bez nazwy: HQL tłumaczy dialekt, a natywny SQL idzie bez zmian. Nazwy zna tylko Hibernate, więc baza nie ma na nie wpływu.',
    81: 'Sprawdzanie przy starcie mają oba, więc decyduje wygoda czytania. SQL jest ten sam. Testy z danymi są potrzebne w obu przypadkach.',
    82: 'Hibernate ma też adnotację @HQL do generowanych repozytoriów, ale @Query należy do Springa. @NamedQuery nad metodą nie zadziała. Test zastąpi sprawdzenie przy starcie.',
    83: 'Test startowy musi wczytać wszystkie encje, bo sprawdzane są tylko zapytania z klas, które dostał. Relacje nie dołączą brakujących. Najlepiej użyj tej samej konfiguracji co aplikacja.',
    84: 'Bez sortowania baza zwraca wiersze w dowolnej kolejności, a ta może się zmienić po nowym indeksie. Start tego nie zgłosi. Dodaj też unikalne pole na końcu.',
    85: 'Nie mów o szybkości: różnica jest pomijalna, bo HQL i tak jest zapamiętywany. Dodaj wadę: treść leży daleko od użycia. To pokaże, że znasz obie strony.',
    86: 'Wtedy podaj Criteria albo Specification. Uzasadnij liczbą: 4 filtry to 16 kombinacji. Parametry, złączenia i stałe sortowanie działają w nazwanych normalnie.',
    87: 'Uzasadnij: treść jest przy metodzie i też sprawdza się przy starcie. Dodaj, że bez Springa nazwane zapytanie nadal ma sens. Szybkość nie jest argumentem.',
    88: 'Dlatego natywne zapytania i warunki sprawdzasz testem z danymi. Dodaj, że nazwa wpisana w createNamedQuery też nie jest sprawdzana, więc trzymasz ją w stałej.',
    89: '„find” łatwo powtórzyć w innej encji, a to zatrzyma start. Nic też nie mówi o tym, czego szuka. Lepsze będzie np. Customer.byCity.',
    90: 'Nazwa i parametr będą wtedy w jednym miejscu. Sama stała usunie literówki, ale 12 razy powtórzony setParameter zostanie. Metoda byCity(city) jest też czytelniejsza.',
    91: 'Każdy wpis ma nazwę zapytania i powód, zwykle starą nazwę pola. Baza nie bierze w tym udziału. Wyłączenie sprawdzania tylko przesunęłoby błąd do klienta.',
    92: 'Przywróć ustawienie i popraw zapytanie. Aplikacja rusza, więc wygląda na zdrową, a raport padnie w najgorszej chwili. Wyłączony alarm to nie ugaszony pożar.',
    93: 'Sposób zapisu nie zmienia planu pobierania: jedno zapytanie po listę i po jednym na element. Dopisz join fetch w treści. EAGER nie pomoże, bo HQL dociągnie dane osobno.',
    94: 'Kod aplikacji to nie miejsce na jednorazowe pytania, bo ktoś będzie je potem utrzymywał. Jeśli pytanie wróci trzeci raz, wtedy pomyśl o raporcie.',
    95: 'Dwa warunki naraz: treść się nie zmienia i jest potrzebna częściej. Wybór filtrów lub sortowania oznacza zmienną treść, a jednorazowe zapytanie nie potrzebuje nazwy.',
    96: 'To zwykły HQL, więc ma te same możliwości. Start sprawdzi zapis, ale nie to, czy baza zna taką funkcję. Dlatego dodaj test na właściwej bazie.',
    97: 'Kto używał ich nazw jako tekstu, dostanie wyjątek przy użyciu. Wyszukaj więc nazwę w całym projekcie. W bazie nie ma czego usuwać, bo o nich nie wiedziała.',
    98: 'Pozostałe trzy zdania to częste mity: natywny SQL nie jest sprawdzany, nazwy są wspólne dla aplikacji, a szybkość jest taka sama jak zwykłego HQL.',
    99: 'Do sensu wyniku potrzebny jest test z danymi. Nazwa zostaje w Hibernate, nazwane może być też update i delete, a treść jest stała od kompilacji.',
    100: 'W Spring Data tę samą rolę gra @Query. Nazwa nie przyspiesza i nie zwalnia z testów, a zapytanie użyte raz dobrze czuje się w metodzie repozytorium.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co wykryje start aplikacji?', t: 'Uruchamiamy fabrykę sesji pięć razy. Za każdym razem encja ma inne nazwane zapytanie. Patrzymy, czy błąd wyjdzie przy starcie, przy użyciu, czy wcale.\n\n1. **Poprawne.** Startuje i działa.\n2. **Literówka w polu (`c.town`).** Aplikacja **nie startuje**. Dobrze: nikt nie zobaczy błędu na stronie.\n3. **Zły sens (`<>` zamiast `=`).** Startuje i działa bez błędu, ale zwraca złe miasta. To wykryje tylko test.\n4. **Natywny SQL z nieistniejącą tabelą.** Startuje. Błąd wychodzi dopiero przy użyciu.\n5. **Literówka w nazwie przy wywołaniu.** Zapytanie jest dobre, ale `createNamedQuery` o nim nie wie. Błąd przy użyciu.\n\nStart jest więc darmowym testem tylko dla punktu 2. Do pozostałych potrzebny jest test, który naprawdę wywoła zapytanie.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity(name = "Good")
@NamedQuery(name = "Good.byCity", query = "select c.name from Good c where c.city = :city")
class Good {
    @Id Integer id;
    String name;
    String city;
}

@Entity(name = "Typo")
@NamedQuery(name = "Typo.byCity", query = "select c.name from Typo c where c.town = :city")
class Typo {
    @Id Integer id;
    String name;
    String city;
}

@Entity(name = "Wrong")
@NamedQuery(name = "Wrong.byCity", query = "select c.name from Wrong c where c.city <> :city")
class Wrong {
    @Id Integer id;
    String name;
    String city;
}

@Entity(name = "Sql")
@NamedNativeQuery(name = "Sql.byCity", query = "select name from no_such_table where city = :city", resultClass = String.class)
class Sql {
    @Id Integer id;
    String name;
    String city;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void check(Class<?> entity, String query) {
    SessionFactory factory;
    try {
        factory = factory(entity);
    } catch (RuntimeException e) {
        System.out.println(query + ": blad STARTU");
        return;
    }
    try (factory) {
        factory.inTransaction(session -> session.createNativeMutationQuery(
                "insert into " + entity.getSimpleName() + " (id, name, city) values (1, 'Ala', 'Opole'), (2, 'Olek', 'Gdynia')").executeUpdate());
        List<String> names = factory.fromSession(session -> session.createNamedQuery(query, String.class).setParameter("city", "Opole").getResultList());
        System.out.println(query + ": start dobry, wynik " + names);
    } catch (RuntimeException e) {
        System.out.println(query + ": start dobry, blad przy UZYCIU");
    }
}

check(Good.class, "Good.byCity");
check(Typo.class, "Typo.byCity");
check(Wrong.class, "Wrong.byCity");
check(Sql.class, "Sql.byCity");
check(Good.class, "Good.byCtiy");
// Wynik:
// Good.byCity: start dobry, wynik [Ala]
// Typo.byCity: blad STARTU
// Wrong.byCity: start dobry, wynik [Olek]
// Sql.byCity: start dobry, blad przy UZYCIU
// Good.byCtiy: start dobry, blad przy UZYCIU`,
    grafika: { plik: 'co-wykryje-start', svg: ['tabele', { title: 'Który błąd wyjdzie przy starcie?', alt: 'Tabela sześciu pomyłek w nazwanych zapytaniach. Start wykrywa literówkę w polu, porównanie liczby z datą i powtórzoną nazwę. Nie wykrywa złego sensu, błędu w natywnym SQL ani literówki w nazwie przy wywołaniu.', note: 'Trzy dolne pomyłki znajdzie tylko test, który wykona zapytanie.', tables: [{ name: 'Nazwane zapytania', cols: ['pomyłka', 'start', 'kiedy wyjdzie'], rows: [['literówka w polu encji', 'wykryje', 'od razu'], ['porównanie liczby z datą', 'wykryje', 'od razu'], ['dwa razy ta sama nazwa', 'wykryje', 'od razu'], ['zły sens warunku', 'nie', 'klient zauważy'], ['błąd w natywnym SQL', 'nie', 'przy użyciu'], ['literówka w wywołaniu', 'nie', 'przy użyciu']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '4,1': 'no', '5,1': 'no', '3,2': 'no', '4,2': 'host', '5,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: repozytorium klientów', t: 'Zapytania mają nazwy w **stałych**, a korzysta z nich tylko repozytorium. Reszta programu widzi zwykłe metody.\n\n1. **Stałe w encji.** Tej samej stałej używa adnotacja i wywołanie. Literówki w nazwie nie przepuści wtedy kompilator.\n2. **Trzy rodzaje.** Lista encji, jedna liczba i masowa zmiana.\n3. **`move` zwraca liczbę wierszy** i na końcu czyści sesję, bo wczytani klienci mają stare miasto.\n4. **Test wszystkich nazw.** Metoda `checkAll` wywołuje każde zapytanie na pustej bazie. To kilka linii, a łapie także błędy w natywnym SQL.\n5. **Jedna poprawka.** Gdy zmienisz sortowanie w adnotacji, zmieni się wszędzie.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
@NamedQuery(name = Customer.BY_CITY, query = "from Customer c where c.city = :city order by c.name, c.id")
@NamedQuery(name = Customer.COUNT, query = "select count(c) from Customer c where c.city = :city")
@NamedQuery(name = Customer.MOVE, query = "update Customer c set c.city = :to where c.city = :from")
@NamedNativeQuery(name = Customer.CITIES, query = "select city from Customer group by city order by count(*) desc, city", resultClass = String.class)
class Customer {
    static final String BY_CITY = "Customer.byCity";
    static final String COUNT = "Customer.count";
    static final String MOVE = "Customer.move";
    static final String CITIES = "Customer.cities";

    @Id @GeneratedValue Integer id;
    String name;
    String city;

    Customer() { }
    Customer(String name, String city) { this.name = name; this.city = city; }
}

record Customers(Session session) {
    List<Customer> byCity(String city) {
        return session.createNamedQuery(Customer.BY_CITY, Customer.class).setParameter("city", city).getResultList();
    }
    long count(String city) {
        return session.createNamedQuery(Customer.COUNT, Long.class).setParameter("city", city).getSingleResult();
    }
    List<String> cities() {
        session.flush();                                        // natywny SQL nie zrobi tego sam
        return session.createNamedQuery(Customer.CITIES, String.class).getResultList();
    }
    int move(String from, String to) {
        int changed = session.createNamedMutationQuery(Customer.MOVE).setParameter("from", from).setParameter("to", to).executeUpdate();
        session.clear();
        return changed;
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void checkAll(SessionFactory factory) {                  // test: kazde zapytanie choc raz
    factory.inTransaction(session -> {
        Customers customers = new Customers(session);
        customers.byCity("x");
        customers.count("x");
        customers.cities();
        customers.move("x", "y");
    });
    System.out.println("zapytania sprawdzone");
}

SessionFactory factory = factory(Customer.class);
checkAll(factory);
factory.inTransaction(session -> {
    for (String line : List.of("Olek Opole", "Ala Opole", "Ewa Gdynia")) session.persist(new Customer(line.split(" ")[0], line.split(" ")[1]));
    Customers customers = new Customers(session);
    System.out.println("Opole: " + customers.byCity("Opole").stream().map(c -> c.name).toList());
    System.out.println("miasta: " + customers.cities());
    System.out.println("przeniesiono: " + customers.move("Opole", "Gdynia"));
    System.out.println("Gdynia: " + customers.count("Gdynia") + ", Opole: " + customers.count("Opole"));
    System.out.println("pierwszy: " + customers.byCity("Gdynia").getFirst().name);
});
factory.close();
// Wynik:
// zapytania sprawdzone
// Opole: [Ala, Olek]
// miasta: [Opole, Gdynia]
// przeniesiono: 2
// Gdynia: 3, Opole: 0
// pierwszy: Ala` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Aplikacja nie startuje, a w logu jest `NamedQueryValidationException`.** Przeczytaj listę. Są tam wszystkie złe zapytania naraz.\n- **„Duplicate named query”.** Dwie encje mają tę samą nazwę zapytania. Zacznij nazwę od encji.\n- **„No query is registered under the name …”.** Literówka w wywołaniu albo encji nie zarejestrowano. Użyj stałej.\n- **Błąd SQL dopiero przy użyciu.** To `@NamedNativeQuery`. Dodaj test.\n- **Zapytanie działa, ale zwraca nie to.** Start nie zna twoich zamiarów. Sprawdź wynik testem.\n- **Po `move` klient ma stare miasto.** Masowa zmiana omija obiekty w sesji. Wywołaj `clear()`.\n- **`TransactionRequiredException`.** Nazwane `update` też potrzebuje transakcji.\n- **Zmiana adnotacji nic nie daje.** Działa stara wersja programu. Zbuduj go i uruchom od nowa.' },
];
