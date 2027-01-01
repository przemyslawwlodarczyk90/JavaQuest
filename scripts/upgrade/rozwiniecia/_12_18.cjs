// 12/18 HQL: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: '`find` znajduje jeden wiersz po numerze. A co, gdy potrzebujesz „napojów tańszych niż 15 zł, od najtańszego”? Od tego jest **HQL**.\n\nPo tej lekcji będziesz umieć:\n\n- napisać zapytanie z warunkiem, sortowaniem i parametrem,\n- wybrać metodę, która dobrze obsłuży brak wyniku,\n- podzielić wyniki na strony bez powtórek,\n- przewidzieć, kiedy `null` albo ukryte złączenie usunie wiersze.' },
    2: { t: 'Język podobny do SQL, ale mówi o **klasach i polach**, a nie o tabelach i kolumnach.\n\nJPQL to jego wersja ze standardu JPA. Składnia jest prawie taka sama, a HQL umie więcej. Pozwala np. pominąć `select p`, czego standard nie przewiduje.\n\nTo nadal zwykły tekst. Kompilator Javy nie zauważy literówki w nazwie pola, więc każde zapytanie warto uruchomić w teście.' },
    3: { t: 'Zamawiasz w restauracji: „kawę z mlekiem”. Kelner zapisuje dla kuchni swoim skrótem.\n\nTy mówisz `product.shop.city`, a Hibernate zapisuje to dla bazy jako `JOIN` i nazwy kolumn. Kolumna zmieni nazwę? Twoje zamówienie brzmi tak samo.\n\nWarto jednak czasem zajrzeć do kuchni. Krótkie zamówienie może oznaczać dużo pracy, a pokaże to dopiero SQL w logu.' },
    4: { t: 'W HQL wielkość liter w nazwach klas i pól **ma znaczenie**. Słowa `from`, `where` możesz pisać dowolnie. Kropka przez relację, np. `p.shop.city`, zamienia się w `JOIN`:' },
    5: { t: 'Wartość podaj przez `:nazwa`. Nigdy nie doklejaj jej do tekstu zapytania. Baza dostaje wtedy osobno polecenie i osobno wartość, więc wpisany tekst nie może stać się kodem:' },
    6: { t: 'Prawie tak samo jak w SQL. `ilike` nie patrzy na wielkość liter. Znak `%` zastępuje dowolny tekst, także pusty. Przy datach z godziną zamiast `between` użyj `>=` i `<`, żeby nie zgubić ostatniego dnia:' },
    7: { t: '1. Hibernate sprawdza składnię oraz nazwy klas i pól.\n2. Tłumaczy zapytanie na SQL dla twojej bazy.\n3. W razie potrzeby wysyła wcześniejsze zmiany (*flush*).\n4. Wysyła zapytanie z parametrami.\n5. Z wierszy tworzy obiekty **zarządzane**. Ich zmiany się zapiszą.\n\nJeśli obiekt jest już w sesji, dostaniesz właśnie jego, ze starymi wartościami. Zapytanie nie odświeża wczytanych obiektów.' },
    8: { t: '- `getResultList()`: lista, czasem pusta. Nigdy `null`.\n- `getSingleResult()`: dokładnie jeden. Zero lub dwa to wyjątek.\n- `getSingleResultOrNull()`: jeden albo `null`. Dwa to nadal wyjątek.\n\nChcesz pierwszy z wielu? Dodaj `order by` i `setMaxResults(1)`. Gdy wynik miał być unikalny, a są dwa, nie ukrywaj tego limitem. Popraw dane i dodaj `UNIQUE`.' },
    9: { t: '`setFirstResult(20)` pomija 20 wierszy, a `setMaxResults(10)` bierze 10 następnych. To strona numer 3.\n\nZawsze dodaj `order by` z **unikalnym** polem na końcu, np. `p.price, p.id`. Bez tego ten sam produkt może trafić na dwie strony.\n\nDalekie strony są wolne, bo baza i tak przechodzi wszystkie pominięte wiersze. Szybciej jest zapytać od ostatniego numeru: `where p.id > :last order by p.id`.' },
    10: { t: '- `p.category <> \'napoje\'` pomija produkty **bez kategorii**.\n- `order by p.shop.city` wyrzuca z listy produkty bez sklepu. Napisz `left join p.shop s`.\n- `p.category = :c` z wartością `null` nie znajdzie niczego.\n- `p.id not in :ids` z pustą listą zwróci **wszystko**. W poleceniu `delete` to katastrofa.\n- Rekord na wynik musi mieć `Integer`, a nie `int`.\n- Nazwy kolumny do sortowania nie da się podać parametrem.' },
    11: { t: 'Ktoś wpisze `x\' or \'1\'=\'1` i dostanie **wszystkie** produkty. To wstrzyknięcie, tak samo jak w SQL. Hibernate nie odróżni tekstu od polecenia, skoro dostał je sklejone w jeden napis:' },
    12: { t: 'Wpisany tekst jest tylko wartością. Brak produktu to zwykły `null`, a nie awaria. Gdy pasują dwa produkty, nadal dostaniesz wyjątek.\n\nNazwy pola do sortowania parametrem nie podasz. Sprawdź ją na liście dozwolonych pól:' },
    13: { t: 'Znasz numer: `find`. Obiekt, który już jest w sesji, dostaniesz bez pytania bazy.\n\nSzukasz po czymkolwiek innym: HQL. Zawsze wysyła zapytanie.\n\nFiltruj w `where`, a nie strumieniem w Javie. Inaczej pobierzesz całą tabelę, by zostawić kilka wierszy. Baza ma do tego indeksy, a Java nie.' },
    15: { t: '- Pytasz o klasy i pola, a wartości podajesz parametrami.\n- `null` nie jest równy niczemu, więc używaj `is null`.\n- Metodę wybierz według tego, ile wyników może przyjść.\n- Kropka przez relację to `JOIN`, który usuwa wiersze.\n- Strony potrzebują `order by` z unikalnym polem.\n- Przy nowym zapytaniu zajrzyj do logu SQL.' },
  },
  o: {
    1: { A: 'O tabele i ich kolumny', C: 'O obiekty zapisane w sesji', D: 'O pakiety i klasy Javy' },
    2: { C: 'from produkty as Product' },
    4: { A: 'Wypisze 4, bo HQL nie patrzy na litery', B: 'Wypisze 0, bo nie zna tej nazwy', D: 'Hibernate zapyta o tabelę product' },
    8: { B: 'Dodać distinct do zapytania', D: 'Użyć not in zamiast <>' },
    14: { A: 'getSingleResult() bez limitu', B: 'getResultList() i get(0)', C: 'getSingleResultOrNull() bez limitu' },
    15: { B: 'Hibernate usuwa z niej apostrofy', C: 'Hibernate szyfruje ją przed wysłaniem', D: 'Baza skraca ją do długości kolumny' },
    18: { A: 'Hibernate wstawi 0', B: 'Hibernate wstawi null', C: 'Warunek zostanie pominięty' },
    19: { C: 'Dokleić ją w apostrofach', D: 'Usunąć z niej średniki i spacje' },
    20: { A: 'Zmienia kolejność pól w encji', B: 'Sortuje pobraną listę w Javie', D: 'Tworzy indeks na podanym polu' },
    22: { A: 'order by p.shop.city nulls last', B: 'join p.shop s order by s.city', C: 'select distinct p i order by p.shop.city' },
    24: { A: 'Tak, jak każda kropka przez relację', B: 'Tak, ale left join', D: 'Tak, jeśli relacja jest LAZY' },
    25: { A: 'Sam limit i pominięcie wierszy', C: 'distinct i limit', D: 'order by po dowolnym polu' },
    26: { B: 'first 30, max 10', C: 'first 10, max 30' },
    28: { A: 'Ostatnie strony mają więcej wierszy', B: 'Hibernate pobiera też wcześniejsze strony', D: 'Limit nie działa powyżej 1000 stron' },
    29: { C: 'setMaxResults(0) i getResultList()', D: 'getSingleResult() bez count' },
    31: { B: 'Listę produktów z dwoma polami', C: 'Jeden tekst z nazwą i ceną', D: 'Mapę: nazwa na cenę' },
    32: { A: 'Zadziała, Java zamieni typ', B: 'Zadziała, brak ceny da 0', D: 'Pominie wiersze bez ceny' },
    33: { A: 'Tak, jak każda encja', C: 'Tak, do końca sesji', D: 'Tak, ale tylko do odczytu' },
    35: { B: 'HQL, bo pomija sesję i jest szybsze', C: 'HQL, bo find wczytuje relacje', D: 'Bez różnicy, SQL jest ten sam' },
    37: { A: 'between pomija obie granice', C: 'between porównuje daty jak teksty', D: 'between pomija godziny' },
    38: { A: 'Nazwy z „ka” w środku', B: 'Nazwy kończące się na „ka”', C: 'Nazwy z „ka” i jednym znakiem' },
    40: { A: 'Dwa znaki % to dwa zapytania', B: 'like pobiera całe obiekty', D: 'like zawsze sortuje wynik' },
    41: { A: 'Produkty z procentem w nazwie', C: 'Żadnego produktu', D: 'Wyjątek o złym wzorcu' },
    43: { B: 'Zwróci pustą listę', C: 'Zgłosi wyjątek o pustej liście', D: 'Zwróci tylko wiersze z null' },
    44: { A: 'Nic, bo lista jest pusta', B: 'Wyjątek o pustym parametrze', D: 'Znikną tylko zaznaczone produkty' },
    45: { A: 'Lista podzielona na wiele „or”', C: 'Osobne zapytanie na numer', D: 'Wczytanie całej tabeli i filtr' },
    46: { A: 'Przy kompilacji klasy', B: 'Gdy zapytanie zwróci wiersz', C: 'Nigdy, pole da null' },
    47: { B: 'Kompilacją z ostrzeżeniami', C: 'Uruchomieniem hbm2ddl w trybie validate', D: 'Sprawdzeniem planu przez EXPLAIN' },
    48: { A: 'Zmieni ceny po commit', B: 'Zwróci pustą listę', D: 'Zwróci liczbę zmienionych wierszy' },
    49: { A: 'Listę zmienionych encji', C: 'true, gdy coś się zmieniło', D: 'Numery zmienionych wierszy' },
    50: { A: 'JPQL działa tylko w Springu', B: 'HQL to standard, JPQL dodaje funkcje', C: 'HQL działa z Hibernate, JPQL tylko z SQL' },
    51: { B: 'SQL wybranej bazy', C: 'Wyrażenie Springa (SpEL)', D: 'Criteria API' },
    52: { A: 'Tak, to ta sama składnia', B: 'Tak, ale tylko bez where', D: 'Nie, i HQL też już tego zabrania' },
    53: { A: 'Hibernate zaokrągla wyniki', C: 'Baza liczy tylko na int', D: 'Liczby wpisane w HQL są obcinane' },
    54: { A: 'null, bo jedna cena to null', B: 'Średnią z brakiem liczonym jako 0', C: 'Wyjątek o pustej wartości' },
    55: { B: 'Zmienia cenę w bazie na 0', C: 'Pomija wiersze bez ceny', D: 'Daje null, gdy cena to 0' },
    56: { A: 'Usunąć apostrof z szukanej nazwy', B: 'Poprzedzić go ukośnikiem w Javie', D: 'Zamienić go na znak %' },
    57: { A: 'Alfabetyczna według nazwy', C: 'Według id, bo to klucz główny', D: 'Taka, w jakiej je dodano' },
    58: { A: 'Zawsze na koniec', B: 'Zawsze na początek', C: 'Nie pojawią się w wyniku' },
    59: { B: 'Tak, w tym samym zapytaniu', C: 'Tak, drugim zapytaniem od razu', D: 'Nie, i później też się nie da' },
    60: { A: 'Zbyt długi tekst SQL', B: 'Brak order by', D: 'Blokada wierszy na czas odczytu' },
    61: { A: 'O wywołaniu flush po każdym elemencie', C: 'O sortowaniu po kluczu głównym', D: 'O pobraniu count przed startem' },
    62: { A: 'Filtr nie działa na encjach', B: 'Filtr odłącza obiekty od sesji', C: 'Filtr zmienia kolejność wierszy' },
    64: { A: 'Od przepisania zapytania na JDBC', B: 'Od zmiany relacji na EAGER', D: 'Od zwiększenia puli połączeń' },
    65: { A: 'p.status = \'NOWY\' doklejone do tekstu', C: 'p.status = 0, czyli numer wartości', D: 'p.status.name() = :status' },
    66: { A: 'Hibernate zamieni słowo na 10', B: 'Zwróci pustą listę', C: 'Porówna cenę jako tekst' },
    67: { B: 'Tekst z formularza bez zmian', C: 'Tekst w apostrofach', D: 'Liczbę dni od 1970 roku' },
    68: { A: '0', D: '2, jeśli relacja jest LAZY' },
    69: { A: 'Niczym, join domyślnie jest lewy', C: 'Wczytuje też sklepy do encji', D: 'Powtarza produkty z jednym sklepem' },
    70: { A: 'Osobne HQL na każdą kombinację', B: 'Doklejanie wartości z formularza', C: 'Pobranie całości i filtr w Javie' },
    71: { B: 'Zgłosi błąd, parametr jest użyty dwa razy', C: 'Jest zawsze najszybsze', D: 'Pominie produkty bez kategorii' },
    72: { A: '1, count jest w tym samym', B: 'Tyle, ile wierszy na stronie', D: '3' },
    73: { A: 'Nie da się, count jest konieczny', C: 'Sprawdzić, czy strona jest pusta', D: 'Porównać numer strony z limitem' },
    74: { A: 'Nic, strony są zapamiętane', B: 'Wyjątek o zmianie danych', C: 'Zobaczysz mniej wierszy na stronie' },
    76: { A: 'Nową, HQL zawsze odświeża', B: 'null do czasu refresh', D: 'Nową, ale tylko poza transakcją' },
    77: { A: 'To nazwa tabeli w bazie', C: 'To nazwa pola z kluczem', D: 'To nazwa zmiennej z Javy' },
    78: { A: 'Hibernate ma własną encję Order', B: 'Nazwy encji muszą być w liczbie mnogiej', C: 'Java zabrania takiej nazwy klasy' },
    79: { B: 'Nie, tylko funkcji z JPQL', C: 'Tak, ale tylko w select', D: 'Tylko po zmianie na SQL' },
    80: { A: 'Hibernate szybciej je tłumaczy', B: 'Chroni przed wstrzyknięciem', D: 'Pozwala wstawiać zmienne bez parametrów' },
    81: { A: 'Nic, Hibernate doda spację', C: 'Brakuje średnika na końcu', D: 'Brakuje aliasu przed price' },
    82: { A: 'Filtr w Javie po findAll()', B: 'Zapytanie SQL z nazwami kolumn', C: 'Procedura zapisana w bazie' },
    83: { B: 'Gdy nie pasuje żaden', C: 'Gdy produkt nie ma ceny', D: 'Nigdy, od tego jest Optional' },
    84: { A: 'Dodasz setMaxResults(1)', B: 'Złapiesz wyjątek i zwrócisz null', D: 'Zamienisz metodę na getSingleResultOrNull' },
    85: { A: 'Omija bazę i czyta z sesji', C: 'Nie pozwala na złączenia', D: 'Działa tylko z jedną bazą' },
    86: { A: 'Tak, bo to nie jest SQL', B: 'Nie, nawet z parametrami', C: 'Tak, Hibernate czyści teksty' },
    87: { B: 'Druga zwraca pierwszy z wielu', C: 'Pierwsza zwraca null, druga wyjątek', D: 'Niczym, druga to nowsza nazwa' },
    88: { A: 'Pobiorę wszystko i podzielę w Javie', B: 'Sam limit, bez sortowania', D: 'distinct i limit na złączeniu' },
    89: { A: 'Brakuje select na początku', C: 'Trzeba użyć ilike', D: 'Trzeba dodać setMaxResults(1)' },
    90: { A: 'Domyślny limit wyników', B: 'Powtórzone nazwy miast', C: 'Brak order by w raporcie' },
    91: { B: 'distinct', C: 'coalesce w where', D: 'drugi warunek po id' },
    92: { A: 'Tak, w całym zapytaniu', B: 'Tak, ale tylko w order by', D: 'Tak, gdy różni się od nazwy pola' },
    93: { A: 'Nic nie psuje, liczy się kolumna', C: 'Psuje tylko zapytania SQL', D: 'Psuje nazwy parametrów' },
    94: { B: 'getSingleResult() w bloku try', C: 'count po całej tabeli' },
    95: { B: 'Tak, HQL zwraca kopie', C: 'Tak, przez merge', D: 'Nie, ale trzeba wywołać refresh' },
    96: { A: 'Zakupy trzeba posortować', B: 'left usunie klientów bez zakupów', D: 'Limit dotyczy liczby zakupów' },
    97: { A: 'Z wyniku toString() zapytania', C: 'Z adnotacji na encji', D: 'Tylko z logu bazy danych' },
    98: { C: 'select name, price from Product limit' },
    100: { A: 'HQL zwalnia ze znajomości SQL', B: 'HQL służy tylko do odczytu', D: 'Filtry najlepiej pisać strumieniem' },
  },
  w: {
    1: 'Hibernate sam zamienia je na nazwy tabel i kolumn. Dzięki temu zmiana kolumny nie psuje zapytań. Odpowiedź i tak przychodzi z bazy, a nie z obiektów w sesji.',
    2: 'HQL używa nazwy encji, a nazwa tabeli pojawi się dopiero w SQL. Kto przyzwyczaił się do SQL, pisze z rozpędu „produkty” i dostaje wyjątek o nieznanej encji.',
    3: 'Kawa i herbata. Porównanie dotyczy pola category i tylko dokładnie takiego tekstu, więc „Napoje” z wielkiej litery by nie pasowało. Produkt bez kategorii też odpada.',
    4: 'W nazwach klas i pól wielkość liter ma znaczenie, tak jak w Javie. Hibernate nie zgaduje i nie szuka tabeli o tej nazwie. Wyjątek dostaniesz jeszcze przed wysłaniem SQL.',
    5: 'Słowa języka tak, a nazwy z Javy nie. FROM Product zadziała, from PRODUCT już nie. To odwrotnie niż w SQL, gdzie w nazwach tabel wielkość liter zwykle nie przeszkadza.',
    6: 'Porównanie przez = z null nigdy nie jest prawdą, nawet gdy po obu stronach jest null. Użyj is null. Wyjątku nie ma, więc pusty wynik łatwo wziąć za brak danych.',
    7: 'Został tylko słodycz. Produkt bez kategorii nie przeszedł, bo null to „nie wiadomo”, a where przepuszcza tylko pewne „tak”. Większość osób spodziewa się tu dwóch wierszy.',
    8: 'Trzeba wprost powiedzieć, co zrobić z brakiem. Samo != znaczy to samo co <>, a not in też odrzuca null. distinct usuwa tylko powtórzenia.',
    9: 'To nadal porównanie category = null, a Hibernate nie zamieni go na is null. Gdy filtr jest pusty, dodaj inny warunek albo pomiń go całkiem.',
    10: 'getSingleResult wymaga dokładnie jednego wiersza. Brak produktu to zwykła sytuacja, więc wyjątek jest tu niewygodny. Użyj getSingleResultOrNull albo listy.',
    11: 'Ta metoda zwraca null zamiast rzucać wyjątek, więc brak obsłużysz zwykłym if. Pamiętaj o sprawdzeniu, bo inaczej błąd wyjdzie dopiero przy użyciu obiektu.',
    12: 'OrNull chroni tylko przed brakiem wyniku, nie przed nadmiarem. Hibernate nie wybierze pierwszego, bo nie wie, który jest właściwy. Chcesz pierwszy? Dodaj order by i limit 1.',
    13: 'Możesz od razu iść w pętlę, bez sprawdzania null. Pusta lista to poprawna odpowiedź, a nie błąd. Dlatego warunek if (list != null) po zapytaniu jest zbędny.',
    14: 'Bez order by „pierwszy” jest przypadkowy, a bez limitu dwa wiersze dadzą wyjątek. get(0) zadziała, ale wczyta wszystkie i wywróci się na pustej liście.',
    15: 'Baza dostaje gotowe zapytanie ze znakiem ? i osobno wartość, więc apostrof jest zwykłym znakiem. Nikt niczego nie usuwa ani nie szyfruje, dlatego McD\'s też da się wyszukać.',
    16: 'Doklejony tekst zmienił warunek na zawsze prawdziwy, bo apostrof zakończył wartość wcześniej. Tak wyciekają całe tabele. Wyjątku nie ma, więc atak łatwo przeoczyć.',
    17: 'Hibernate szuka produktu o dokładnie takiej dziwnej nazwie, a takiego nie ma. Ten sam tekst, jedna zmiana w kodzie i atak nic nie daje. Porównaj z poprzednim pytaniem.',
    18: 'Komunikat: No argument for named parameter \':max\'. To dobrze, bo pominięty warunek pokazałby za dużo danych. Dla filtrów opcjonalnych dodawaj warunek i parametr razem.',
    19: 'Parametr to wartość, a nie nazwa kolumny, więc order by :column nie posortuje po polu. Doklejenie otwiera drogę do ataku. Lista dozwolonych nazw rozwiązuje oba problemy.',
    20: 'Dla nieznanego pola rzuci wyjątek, zamiast wykonać dziwne zapytanie. Sortuje baza, więc działa też ze stronami. Mimo to udostępniaj użytkownikom tylko wybrane pola.',
    21: 'Kropka przez relację to zwykły JOIN, który usuwa wiersze bez sklepu. Nawet w order by! Sortowanie nie powinno zmieniać liczby wierszy, dlatego ten błąd tak zaskakuje.',
    22: 'left join zostawia produkty bez sklepu, z pustym miastem. Samo nulls last nie pomoże, bo tych wierszy już nie ma. Kolejność pustych możesz potem ustalić przez nulls last.',
    23: 'Ukryty JOIN usunął herbatę, zanim sprawdzono „or p.price < 15”. Patrząc na warunek, spodziewasz się trzech wierszy. Z left join p.shop s herbata by została.',
    24: 'Hibernate zna numer bez zaglądania do tabeli shop, więc produkty bez sklepu nie znikają przez złączenie. Każde inne pole sklepu, np. city, już wymaga JOIN.',
    25: 'Bez stałej kolejności wiersze mogą się powtarzać albo znikać między stronami. Samo sortowanie po cenie nie wystarczy, bo wiele produktów ma tę samą. Dodaj p.id na końcu.',
    26: 'Pomijasz dwie pełne strony: 2 · 10 = 20. Typowa pomyłka to 30, czyli od razu strona czwarta. Wzór: (numer strony − 1) · rozmiar, gdy liczysz od 1.',
    27: 'Pierwszy wiersz to kawa, więc zostaje pominięta, a potem bierzemy dwa następne. setFirstResult liczy od zera: wartość 1 znaczy „pomiń jeden”, a nie „zacznij od pierwszego”.',
    28: 'Przesyła mało, ale wcześniej liczy setki tysięcy pominiętych wierszy. Lepiej zapytać: where p.id > :last order by p.id. Indeks od razu wskaże wtedy właściwe miejsce.',
    29: 'Baza policzy wiersze bez przesyłania ich do Javy. size() dałoby dobrą liczbę, ale dopiero po wczytaniu wszystkich obiektów. Przy milionie wierszy zabraknie pamięci.',
    30: 'Wierszy może być więcej niż mieści int. Dlatego klasa wyniku to Long.class, a rekord ma pole Long. Wpisanie Integer kończy się wyjątkiem o złym typie.',
    31: 'Kolejność w tablicy jest taka jak w select, więc łatwo pomylić indeksy. Wygodniej podać rekord: pola mają wtedy nazwy i typy. Encji nie dostaniesz, bo pytasz o wartości.',
    32: 'Hibernate szuka konstruktora z Integer, bo tak zapisane jest pole encji, a int to inny typ. Wpisz Integer. Obejmuje też przypadek, gdy ceny nie ma.',
    33: 'Nie ma kopii ani wykrywania zmian, dlatego jest tani i można go bezpiecznie oddać na zewnątrz. Rekordu nie da się zmienić, więc zapisu nikt po nim nie oczekuje.',
    34: 'Encje z HQL są zarządzane, tak samo jak te z find, więc commit wysłał UPDATE. Nie trzeba nic zapisywać. Uważaj, gdy zmieniasz takie obiekty tylko na potrzeby ekranu.',
    35: 'HQL wyśle zapytanie nawet wtedy, gdy obiekt jest już w pamięci. find najpierw zajrzy do sesji. Kod też jest krótszy, a brak wiersza to po prostu null.',
    36: 'Obie granice należą do przedziału: ciastko za 5 i herbata za 10. Produkt bez ceny odpada, bo null nie spełnia żadnego porównania. Kto pomija granice, odpowie zero.',
    37: 'Zdarzenie z 31 marca o 14:00 jest już po północy, więc raport je zgubi. Bezpieczniej: createdAt >= :from and createdAt < :nextDay. Dla samych dat between jest w porządku.',
    38: 'Znak % zastępuje dowolny tekst, także pusty, więc samo „ka” też pasuje. Do szukania w środku służy \'%ka%\'. Pojedynczy dowolny znak to podkreślenie.',
    39: 'like w H2 i PostgreSQL rozróżnia wielkość liter, więc „KA” to nie „ka”. Użyj ilike. W MySQL wynik bywa inny, dlatego takie zapytanie sprawdź na docelowej bazie.',
    40: 'Indeks jest ułożony od pierwszej litery, jak słownik. Bez niej trzeba przejrzeć wszystko. Wzorzec \'kaw%\' może skorzystać z indeksu, a do szukania w środku są inne rodzaje.',
    41: 'Powstaje wzorzec %%%, który pasuje do każdej nazwy. To nie wstrzyknięcie, bo parametr działa, ale zaskoczenie. Pomaga escape, czyli oznaczenie % jako zwykłego znaku.',
    42: 'Żaden numer nie należy do pustej listy, więc wynik jest pusty. Hibernate 6 wysyła warunek, który nigdy nie jest prawdziwy. Lepiej sprawdzić listę wcześniej i nie pytać wcale.',
    43: 'Nikogo nie wykluczasz, więc warunek spełnia każdy numer. Logicznie to poprawne, ale rzadko o to chodzi. Sprawdź listę wcześniej, zwłaszcza przy delete!',
    44: 'Ten sam mechanizm, dużo gorszy skutek: nikt nie jest na liście „zostaw”, więc znika każdy. Dodaj warunek przed poleceniem i sprawdź liczbę z executeUpdate przed commit.',
    45: 'Bazy mają limit liczby parametrów, a plan takiego zapytania jest kosztowny. Osobne zapytania to z kolei N+1. Często numery i tak pochodzą z bazy, wtedy wystarczy podzapytanie.',
    46: 'HQL to tekst, więc kompilator nie zagląda do środka. Wyjątek pojawi się także przy pustej tabeli. Zapytania nazwane Hibernate sprawdzi już przy starcie.',
    47: 'Samo createSelectionQuery sprawdza już nazwy klas i pól, więc test nie potrzebuje danych. Tryb validate porównuje tylko encje z tabelami, a o zapytaniach nic nie wie.',
    48: 'Do zmian służy createMutationQuery i executeUpdate(). Dwie metody chronią przed pomyłką: odczyt nigdy nie zmieni danych. Starsze createQuery przyjmowało oba rodzaje.',
    49: 'Zero znaczy, że warunek niczego nie znalazł. Warto to sprawdzić, bo wyjątku nie będzie. Podejrzanie duża liczba to z kolei sygnał, by zrobić rollback.',
    50: 'Każde zapytanie JPQL jest też poprawnym HQL, ale nie odwrotnie. Trzymaj się JPQL, gdy kod ma działać z inną biblioteką JPA. Baza nie ma tu znaczenia.',
    51: 'Product to klasa, a nie tabela, więc zapytanie tłumaczy Hibernate. Zwykły SQL wymaga nativeQuery = true. Wszystko, czego uczysz się tutaj, przyda się więc w Springu.',
    52: 'Hibernate przyjmie obie wersje. „select p from Product p” zadziała wszędzie, także w innych bibliotekach JPA. Skrót jest wygodny w ćwiczeniach i prostych zapytaniach.',
    53: 'Tak jak w Javie: dwie liczby całkowite dają całkowity wynik, a reszta znika. Nie jest to zaokrąglenie. Napisz 7 / 2.0 albo zamień typ przez cast.',
    54: 'Funkcje agregujące pomijają null, więc dzielą przez liczbę podanych cen. Gdy brak ma znaczyć zero, napisz avg(coalesce(p.price, 0)). To dwa różne pytania.',
    55: 'Zwraca pierwszą wartość, która nie jest null. Danych w bazie nie zmienia, dotyczy tylko wyniku. Przydaje się w sumach i tam, gdzie ekran nie może pokazać pustki.',
    56: 'Parametr nie wymaga żadnych sztuczek, bo wartość nie jest częścią zapytania. W samym HQL trzeba by napisać dwa apostrofy. Usunięcie znaku zmieniłoby szukaną nazwę.',
    57: 'Baza może je oddać tak, jak jej wygodnie, i zmienić kolejność po dodaniu indeksu lub danych. Dodaj drugi warunek: order by p.price, p.id. Bez tego strony się mieszają.',
    58: 'H2 daje je na początek, a PostgreSQL na koniec. Test przejdzie, a na serwerze lista będzie wyglądać inaczej. Napisz nulls first lub nulls last, wtedy zawsze wiadomo.',
    59: 'Jeśli lista ich potrzebuje, dodaj left join fetch p.shop. Bez tego każdy inny sklep to osobne zapytanie, czyli N+1. Samo użycie p.shop w where też go nie wczyta.',
    60: 'Każda encja zajmuje miejsce dwa razy: jako obiekt i jako zapamiętany stan. Użyj stron, rekordów albo getResultStream z małym setFetchSize. Zwykły odczyt innych nie blokuje.',
    61: 'Otwarty strumień trzyma kursor i połączenie z bazą, a po kilku takich pula się skończy. Użyj try (Stream<…> s = …). Przetwarzaj go też przed końcem transakcji.',
    62: 'Wynik jest dobry, więc przy 20 wierszach nikt nie zauważy problemu. Przy milionie zabraknie pamięci. Warunek w where przesyła tylko potrzebne dane i może użyć indeksu.',
    63: 'Baza znajdzie kategorię i od razu ma ceny po kolei, więc nie sortuje. Sam indeks na price nie zawęża kategorii. Kolejność kolumn jest ważna: najpierw to, co w równości.',
    64: 'Hibernate wysyła zwykły SQL, więc badasz go tak samo. Plan pokaże brak indeksu albo zbędne złączenie. Przepisanie na JDBC da ten sam SQL i ten sam czas.',
    65: 'Hibernate sam zamieni enum na to, co jest w kolumnie: tekst albo numer. Zapytanie nie zależy wtedy od sposobu zapisu. Wpisane na sztywno 0 przestanie pasować po zmianie enuma.',
    66: 'Hibernate zna typ pola i sprawdza wartość, zanim zapyta bazę. Błąd widać od razu, zamiast pustej listy bez wyjaśnienia. Zamień tekst na liczbę przy odczycie formularza.',
    67: 'Zamiana w jednym miejscu od razu wykryje błędną datę, np. 31 lutego. Pole ma typ LocalDate, więc tekst skończyłby się wyjątkiem o złym typie parametru.',
    68: 'Hibernate użyje jednego złączenia dla tej samej ścieżki, nawet gdy występuje w where i order by. Nadal jest to jednak zwykły JOIN, więc produkty bez sklepu wypadną.',
    69: 'Działa to tak samo jak w SQL: left join zostawia je z pustym sklepem. Do wczytania sklepów potrzebne jest jeszcze słowo fetch. Produkt ma jeden sklep, więc powtórek nie będzie.',
    70: 'Sklejać wolno stałe kawałki HQL, nigdy wartości. Przy pięciu filtrach kombinacji jest już 32, więc osobne zapytania odpadają. Pomaga też Criteria API.',
    71: 'Jedno zapytanie dla wszystkich przypadków utrudnia bazie wybór indeksu, bo raz filtr działa, a raz nie. Przy małej tabeli to wygodny skrót. Przy dużej dodawaj warunki w kodzie.',
    72: 'Jedno po wiersze, drugie po count, bo limit w pierwszym ucina wynik. Przy ogromnych tabelach czasem rezygnuje się z liczby i pokazuje tylko „następna strona”.',
    73: 'Dla 10 wyników pobierz 11. Jedenasty mówi tylko, że jest coś dalej, i nie pokazujesz go. Pusta strona powiedziałaby to za późno, już po kliknięciu.',
    74: 'Wiersze się przesuwają, a ty nadal pomijasz tyle samo. Przy usunięciu któryś z kolei przeoczysz. „where id > :last” jest na to odporne, bo liczy od konkretnego wiersza.',
    75: 'Obiekty będą te same, ale zapytanie idzie za każdym razem. Hibernate nie wie, czy ktoś nie dodał wiersza. Bez pytania bazy działa tylko find po numerze.',
    76: 'Sesja nie nadpisuje wczytanego obiektu, żeby nie zgubić twoich zmian. Zapytanie poszło, tylko cena z wyniku została pominięta. Użyj refresh albo nowej sesji.',
    77: 'Potrzebna zwłaszcza przy złączeniach i podzapytaniach, gdzie kilka klas ma pole name. Wybierasz ją sam i ważna jest tylko w tym zapytaniu. Ze zmiennymi Javy nie ma związku.',
    78: 'W SQL jest order by, więc baza gubi się przy tabeli o nazwie order. @Table(name = "orders") załatwia sprawę. W HQL nadal piszesz from Order, bo liczy się nazwa klasy.',
    79: 'Zapytanie przestaje być przenośne, więc rób to świadomie i zostaw test. Wiele popularnych funkcji HQL ma już u siebie i sam tłumaczy je dla danej bazy.',
    80: 'Bez sklejania i brakujących spacji na końcu linii. Szybkości nie zmienia, bo dla programu to zwykły String. Przed wstrzyknięciem chronią tylko parametry.',
    81: 'Częsty błąd przy sklejaniu: z „p” i „where” powstaje jedno słowo. Komunikat mówi o dziwnym aliasie i nie od razu wskazuje przyczynę. Blok tekstowy usuwa problem.',
    82: 'Spring czyta nazwę metody i układa z niej zapytanie z parametrami. Literówkę w nazwie pola wykryje przy starcie. Przy trzech i więcej warunkach czytelniej napisać @Query.',
    83: 'Optional obsługuje brak, a nie nadmiar. Przy dwóch wierszach Spring nie zgadnie, który jest właściwy. Gdy może być kilka, zwróć listę albo pole ogranicz przez UNIQUE.',
    84: 'Limit ukryłby problem i pokazywał przypadkowy produkt. Wyjątek zrobił dobrą robotę: wskazał błędne dane. Najpierw usuń powtórki, bo ograniczenia inaczej nie da się dodać.',
    85: 'Dodaj, że SQL powstaje z niego dla konkretnej bazy, więc to samo zapytanie działa w kilku. Wspomnij o kropce przez relację, która zamienia się w złączenie.',
    86: 'Sklejony HQL jest tak samo dziurawy jak sklejony SQL: x\' or \'1\'=\'1 zadziała w obu. Dodaj, że nazwy kolumn sprawdzasz na liście dozwolonych, bo nie mogą być parametrem.',
    87: 'Obie zgłoszą wyjątek, gdy wyników jest więcej. Dodaj, co wybierasz: pierwszą, gdy brak byłby błędem, drugą przy wyszukiwaniu po danych od użytkownika.',
    88: 'Wspomnij o problemie z join fetch listy i limitem. Dodaj, że duże numery stron są wolne, i dlatego dla list przewijanych w dół wybierasz zapytanie od ostatniego klucza.',
    89: 'To najważniejsza uwaga w całym przeglądzie, bo każdy może odczytać dane wszystkich użytkowników. Limit ani ilike tego nie naprawią. Zamień na :email i setParameter.',
    90: '300 produktów nie ma sklepu, a kropka przez relację je usunęła. Potrzebne jest left join. Zawsze porównuj liczbę wierszy raportu z count całej tabeli.',
    91: 'Kolejność będzie taka sama w każdej bazie. Drugi warunek po id porządkuje równe ceny, ale nie decyduje, gdzie trafi brak. Różnicę wykryjesz testem na prawdziwym PostgreSQL.',
    92: 'Zmiana nazwy kolumny wymaga poprawki tylko w adnotacji, a wszystkie zapytania działają dalej. Zapytania SQL z createNativeQuery musisz już poprawić ręcznie.',
    93: 'IDE zwykle zmieni też HQL, ale sprawdź to testem, bo dla kompilatora zapytanie to tekst. Tabela się nie zmieni, o ile nazwa kolumny jest podana w @Column.',
    94: 'Baza skończy po pierwszym trafieniu. Pozostałe sposoby wczytują obiekty albo liczą wszystko, choć potrzebujesz tylko tak lub nie. Wyjątek nie powinien też zastępować if.',
    95: 'Wystarczy zmienić pole w transakcji, a commit wyśle UPDATE. Sesja pilnuje obiektów z zapytania tak samo jak tych z find. refresh cofnąłby twoją zmianę.',
    96: 'Jeden klient to kilka wierszy, więc Hibernate pobiera wszystko i przycina w Javie. Pokazała to lekcja o N+1. Do stron używaj paczek, a limit zostaw na samych klientach.',
    97: 'Zaglądaj tam przy każdym nowym zapytaniu z kropką przez relację. Od razu zobaczysz ukryty JOIN i zbędne kolumny. Skopiowany SQL możesz potem sprawdzić przez EXPLAIN.',
    98: 'Gwiazdka i nazwy tabel należą do SQL. Limit w HQL wymaga liczby, zwykle ustawia go setMaxResults. Poprawne zapytanie używa nazwy klasy i pola z Javy.',
    99: 'Kropka przez relację to zwykły JOIN, także przy sortowaniu. Pozostałe trzy zdania to częste nieporozumienia: null nie równa się null, lista bywa pusta, a parametr to wartość.',
    100: 'SQL nadal warto znać: to jego zobaczysz w logu i w EXPLAIN. HQL umie też zmieniać dane, a filtrowanie zostaw bazie, bo ona ma indeksy.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: gdzie znikają wiersze?', t: 'W sklepie są cztery produkty. Torba **nie ma kategorii**, a herbata i torba **nie mają sklepu**. Każde zapytanie wygląda rozsądnie, a część gubi wiersze.\n\n1. **`category <> ...`.** Torba znika. Porównanie z `null` nie daje ani prawdy, ani fałszu, więc wiersz nie przechodzi.\n2. **Dopisek `or category is null`.** Torba wraca.\n3. **`order by p.shop.city`.** Kropka robi zwykłe złączenie. Zostają tylko produkty ze sklepem, choć chcieliśmy jedynie posortować.\n4. **`left join`.** Są wszystkie cztery.\n5. **Parametr równy `null`.** `category = :c` nie znajduje niczego, nawet torby.\n6. **Pusta lista w `not in`.** Wracają wszystkie. W poleceniu `delete` oznaczałoby to pustą tabelę.\n7. **Doklejony tekst.** Wpis `x\' or \'1\'=\'1` zwraca cały sklep. Jako parametr nie znajduje nic, bo takiego produktu nie ma.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Shop {
    @Id Integer id;
    String city;
    Shop() { }
    Shop(Integer id, String city) { this.id = id; this.city = city; }
}

@Entity
class Product {
    @Id Integer id;
    String name;
    String category;
    @ManyToOne(fetch = FetchType.LAZY) Shop shop;

    Product() { }
    Product(Integer id, String name, String category, Shop shop) { this.id = id; this.name = name; this.category = category; this.shop = shop; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void show(SessionFactory factory, String title, String hql, Object... parameter) {
    factory.inSession(session -> {
        var query = session.createSelectionQuery(hql, Product.class);
        if (parameter.length == 2) query.setParameter((String) parameter[0], parameter[1]);
        System.out.println(title + ": " + query.getResultList().stream().map(product -> product.name).toList());
    });
}

SessionFactory factory = factory(Shop.class, Product.class);
factory.inTransaction(session -> {
    Shop krakow = new Shop(1, "Krakow"), gdynia = new Shop(2, "Gdynia");
    session.persist(krakow);
    session.persist(gdynia);
    session.persist(new Product(1, "kawa", "napoje", krakow));
    session.persist(new Product(2, "herbata", "napoje", null));
    session.persist(new Product(3, "chleb", "pieczywo", gdynia));
    session.persist(new Product(4, "torba", null, null));
});

show(factory, "1. <> napoje", "from Product p where p.category <> 'napoje' order by p.id");
show(factory, "2. z is null", "from Product p where p.category <> 'napoje' or p.category is null order by p.id");
show(factory, "3. order by p.shop.city", "from Product p order by p.shop.city");
show(factory, "4. left join", "from Product p left join p.shop s order by s.city nulls last, p.id");
show(factory, "5. = null", "from Product p where p.category = :c", "c", (Object) null);
show(factory, "6. not in ()", "from Product p where p.id not in :ids order by p.id", "ids", List.of());

String input = "x' or '1'='1";
show(factory, "7. doklejone", "from Product p where p.name = '" + input + "' order by p.id");
show(factory, "   parametr", "from Product p where p.name = :name", "name", input);
factory.close();
// Wynik:
// 1. <> napoje: [chleb]
// 2. z is null: [chleb, torba]
// 3. order by p.shop.city: [chleb, kawa]
// 4. left join: [chleb, kawa, herbata, torba]
// 5. = null: []
// 6. not in (): [kawa, herbata, chleb, torba]
// 7. doklejone: [kawa, herbata, chleb, torba]
//    parametr: []`,
    grafika: { plik: 'null-warunki', svg: ['tabele', { title: 'Czy produkt przejdzie przez warunek?', alt: 'Tabela pięciu warunków sprawdzanych dla trzech wartości kategorii: napoje, pieczywo i null. Dla null przechodzą tylko warunki is null oraz połączenie warunku z or is null.', note: 'Wiersz przechodzi tylko wtedy, gdy warunek jest prawdziwy. „Nie wiadomo” go odrzuca.', tables: [{ name: 'Kategoria produktu', cols: ['warunek', 'napoje', 'pieczywo', 'null'], rows: [["= 'napoje'", 'tak', 'nie', 'nie wiadomo'], ["<> 'napoje'", 'nie', 'tak', 'nie wiadomo'], ['is null', 'nie', 'nie', 'tak'], ["<> 'napoje' or is null", 'nie', 'tak', 'tak'], ["not in ('napoje')", 'nie', 'tak', 'nie wiadomo']], cell: { '0,1': 'ok', '0,3': 'no', '1,2': 'ok', '1,3': 'no', '2,3': 'ok', '3,2': 'ok', '3,3': 'ok', '4,2': 'ok', '4,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wyszukiwarka produktów', t: 'Formularz ma trzy pola: tekst, cenę maksymalną i sortowanie. Każde może być puste. Zapytanie składamy z kawałków, ale **wartości zawsze idą parametrami**.\n\n1. **Warunek dopisujemy tylko wtedy, gdy pole jest wypełnione.** Obok zapisujemy wartość do mapy.\n2. **Sortowanie** wybieramy z enuma. Użytkownik podaje nazwę stałej, a tekst zapytania piszemy my. Nieznana nazwa to wyjątek.\n3. **Na końcu zawsze `p.id`.** Kawa i sok kosztują tyle samo. Bez numeru mogłyby się zamienić miejscami między stronami.\n4. **Liczba wszystkich wyników** to `getResultCount()` na tym samym zapytaniu. Dzięki temu wiesz, ile jest stron.\n5. **Rekord na wynik** ma tylko dwa pola, więc nie wczytujemy całych encji.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Product {
    @Id Integer id;
    String name;
    Integer price;

    Product() { }
    Product(Integer id, String name, Integer price) { this.id = id; this.name = name; this.price = price; }
}

enum Sort {
    NAME("p.name"), CHEAPEST("p.price"), DEAREST("p.price desc");
    final String hql;
    Sort(String hql) { this.hql = hql; }
}

record Filter(String text, Integer maxPrice, String sort) { }

record Row(String name, Integer price) { }

record Page(List<Row> rows, long total) { }

class ProductSearch {
    static final int SIZE = 2;
    private final SessionFactory factory;
    ProductSearch(SessionFactory factory) { this.factory = factory; }

    Page find(Filter filter, int page) {
        List<String> conditions = new ArrayList<>();
        Map<String, Object> values = new HashMap<>();
        if (filter.text() != null && !filter.text().isBlank()) {
            conditions.add("p.name ilike :text");
            values.put("text", "%" + filter.text().strip() + "%");
        }
        if (filter.maxPrice() != null) {
            conditions.add("p.price <= :max");
            values.put("max", filter.maxPrice());
        }
        String where = conditions.isEmpty() ? "" : " where " + String.join(" and ", conditions);
        Sort sort = filter.sort() == null ? Sort.NAME : Sort.valueOf(filter.sort());
        String hql = "select p.name, p.price from Product p" + where + " order by " + sort.hql + ", p.id";

        return factory.fromSession(session -> {
            var query = session.createSelectionQuery(hql, Row.class);
            values.forEach(query::setParameter);
            long total = query.getResultCount();
            return new Page(query.setFirstResult((page - 1) * SIZE).setMaxResults(SIZE).getResultList(), total);
        });
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Product.class);
factory.inTransaction(session -> {
    session.persist(new Product(1, "Kawa", 12));
    session.persist(new Product(2, "Sok", 12));
    session.persist(new Product(3, "Kawa mrozona", 15));
    session.persist(new Product(4, "Herbata", 8));
});
ProductSearch search = new ProductSearch(factory);

System.out.println("kaw:       " + search.find(new Filter(" kaw ", null, null), 1));
System.out.println("strona 1:  " + search.find(new Filter(null, 12, "DEAREST"), 1));
System.out.println("strona 2:  " + search.find(new Filter("", 12, "DEAREST"), 2));
System.out.println("atak:      " + search.find(new Filter("' or 1=1 --", null, null), 1));
try {
    search.find(new Filter(null, null, "price; drop table Product"), 1);
} catch (IllegalArgumentException e) {
    System.out.println("sortowanie spoza listy odrzucone");
}
factory.close();
// Wynik:
// kaw:       Page[rows=[Row[name=Kawa, price=12], Row[name=Kawa mrozona, price=15]], total=2]
// strona 1:  Page[rows=[Row[name=Kawa, price=12], Row[name=Sok, price=12]], total=3]
// strona 2:  Page[rows=[Row[name=Herbata, price=8]], total=3]
// atak:      Page[rows=[], total=0]
// sortowanie spoza listy odrzucone` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„Could not resolve root entity”.** Zła nazwa klasy. Liczy się wielkość liter, a klasa musi być zarejestrowana.\n- **„Could not resolve attribute”.** Podano nazwę kolumny zamiast pola albo jest literówka.\n- **`NoResultException`.** `getSingleResult()` nic nie znalazło. Użyj `getSingleResultOrNull()`.\n- **`NonUniqueResultException`.** Wynik miał być jeden, a są dwa. Sprawdź dane i `UNIQUE`.\n- **Brakuje wierszy z pustym polem.** Porównanie z `null` ich nie przepuszcza. Dodaj `is null`.\n- **Po dodaniu sortowania jest mniej wyników.** Kropka przez relację. Napisz `left join`.\n- **Ten sam produkt na dwóch stronach.** W `order by` brakuje unikalnego pola.\n- **Zapytanie zwraca stare wartości.** Obiekt był już w sesji. Użyj `refresh` albo `clear`.' },
];
