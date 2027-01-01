// 12/23 Pamięć pierwszego poziomu: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Prosisz o książkę nr 1 dwa razy, a w logu jest jedno zapytanie. Magia? Nie, sesja **pamięta**. Ta pamięć oszczędza zapytania, ale potrafi też pokazać ci stare dane.\n\nPo tej lekcji będziesz umieć:\n\n- przewidzieć, ile zapytań wyśle dany kod,\n- rozpoznać, kiedy obiekt w sesji jest nieaktualny,\n- zaimportować dużo wierszy bez braku pamięci,\n- napisać test, który naprawdę czyta z bazy.' },
    2: { t: 'Sesja trzyma mapę: **klasa i numer → obiekt**. To pamięć podręczna pierwszego poziomu.\n\nJest zawsze włączona, każda sesja ma swoją i znika ona razem z sesją. Dzięki niej w jednej sesji jeden wiersz to **jeden obiekt**.\n\nTa sama mapa pozwala wykrywać zmiany: przy `flush` Hibernate przegląda zapamiętane obiekty i porównuje je z kopiami. Nie myl jej z pamięcią drugiego poziomu. Tamta jest wspólna dla sesji i trzeba ją włączyć.' },
    3: { t: 'Kelner zapisał zamówienie stolika 5. Gdy znów o nie pytasz, zagląda do **notatnika**, a nie idzie do kuchni.\n\nKończy zmianę i wyrzuca notatnik. Nowy kelner zaczyna od pustych kartek i musi iść do kuchni nawet po to samo.\n\nGdy kucharz zmienił danie w trakcie, notatka jest **stara**, dopóki kelner sam nie sprawdzi.' },
    4: { t: 'Każda sesja ma własny notatnik. Ta sama książka czytana w dwóch sesjach to dwa zapytania i dwa różne obiekty:' },
    5: { t: 'Drugie `find` nie dotyka bazy. Operator `==` daje `true`, bo obie zmienne wskazują ten sam obiekt. Zmiana tytułu przez `first` jest więc od razu widoczna przez `second`:' },
    6: { t: 'Sesja trzyma każdy obiekt do końca. Przy 100 000 wierszy może zabraknąć pamięci. Co 50 sztuk wyślij zmiany i **opróżnij** sesję. Kolejność jest ważna: samo `clear()` zgubiłoby niewysłane książki:' },
    7: { t: '1. `find` najpierw zagląda do pamięci. Jest obiekt? Koniec, bez SQL.\n2. Nie ma? Pyta bazę i zapamiętuje obiekt.\n3. **Zapytanie HQL** zawsze idzie do bazy, bo sesja nie wie, które wiersze pasują.\n4. Ale jeśli wiersz ma już obiekt w sesji, dostajesz **tamten obiekt**, ze starymi polami.\n\nPunkt 4 chroni twoją pracę. Gdyby zapytanie nadpisywało obiekty, skasowałoby zmiany, których jeszcze nie zapisałeś.' },
    8: { t: 'Inny użytkownik zmienił wiersz? Twoja sesja o tym nie wie. Świeże dane dostaniesz przez `refresh(obiekt)`, po `clear()` albo w nowej sesji.\n\nPomoże też zapytanie o samą kolumnę, np. `select b.title`, bo pojedyncze wartości nie przechodzą przez pamięć obiektów.\n\nDlatego sesja powinna żyć **krótko**: jedno żądanie, jedna sesja.' },
    9: { t: 'W Springu sesja trwa zwykle tyle co metoda z `@Transactional`. Dwa wywołania `findById` w jednej transakcji to jedno zapytanie, a w dwóch transakcjach już dwa. W aplikacji webowej sesja bywa jednak otwarta przez całe żądanie, bo Spring Boot domyślnie włącza `spring.jpa.open-in-view`.\n\nTo też powód, dla którego test potrafi „nie zauważyć” błędu zapisu: czyta obiekt z pamięci.' },
    10: { t: '- `clear()` bez `flush()` **gubi** niewysłane zmiany.\n- Brak wiersza nie jest pamiętany: `find` dla złego numeru pyta bazę za każdym razem.\n- Po `clear()` stare obiekty są odłączone. Ich zmiany się nie zapiszą.\n- `==` między sesjami daje `false`, nawet dla tego samego wiersza. Porównuj numery albo użyj `equals` opartego na numerze.\n- Pamięć nie usuwa problemu N+1. Pomaga tylko przy powtórkach tego samego numeru.' },
    11: { t: 'Test sprawdza zapis, ale `find` oddaje ten sam obiekt z sesji. Przejdzie, nawet gdy kolumna w bazie jest pusta:' },
    12: { t: 'Po `clear()` sesja musi zapytać bazę. Dopiero teraz test wykryje złe mapowanie albo brakującą zmianę. W `@DataJpaTest` te same metody ma `TestEntityManager`:' },
    13: { t: '`openStatelessSession()` niczego nie pamięta i niczego nie pilnuje. Dobra do dużych importów i eksportów.\n\nSam wywołujesz `insert`, `update` i `delete`. Nie działają kaskady, a dwa odczyty to dwa obiekty.\n\nDo zwykłej pracy zostań przy `Session`. Jej pamięć pomaga ci bez żadnej konfiguracji.' },
    14: { t: '- Sesja pamięta obiekty według klasy i numeru.\n- `find` może pominąć bazę, a zapytanie nigdy.\n- Znany obiekt nie odświeża się sam: użyj `refresh`, `clear` albo nowej sesji.\n- Przy dużych danych pracuj porcjami: `flush`, potem `clear`.\n- W teście zapisu wyczyść sesję przed odczytem.' },
  },
  o: {
    1: { A: 'Teksty wykonanych zapytań', C: 'Wyniki wszystkich zapytań', D: 'Wiersze według nazwy tabeli' },
    2: { A: 'Adnotacją @Cache nad encją', B: 'Ustawieniem w pliku konfiguracji', C: 'Osobną biblioteką, np. Ehcache' },
    3: { B: 'false', C: 'Wyjątek: obiekt już wczytany', D: 'Zależy od equals w klasie Book' },
    6: { A: 'true', B: 'Wyjątek: zamknięta sesja', C: 'Zależy od equals w klasie Book' },
    12: { A: 'Bo wynik zawiera tylko numery', B: 'Bo tak wysyła mniej SQL', D: 'Bo encje są tylko do odczytu' },
    13: { A: 'Nowy', C: 'null', D: 'Wyjątek: niewysłana zmiana' },
    14: { A: 'clear, potem flush', B: 'Tylko clear', C: 'Tylko flush' },
    15: { B: 'Baza odsyła każdy wiersz z powrotem', C: 'Sterownik trzyma wszystkie połączenia', D: 'Transakcja ma limit wierszy' },
    16: { A: 'Żeby oddać je następnej sesji', B: 'Żeby baza mogła je odczytać', D: 'Żeby móc zrobić rollback obiektów' },
    17: { A: 'Po każdym flush', C: 'Po każdym commit', D: 'Gdy wyłączysz aplikację' },
    18: { A: 'Tak, jest jedna na aplikację', B: 'Tak, jeśli pytają o ten sam numer', C: 'Tak, ale tylko przy odczycie' },
    19: { B: 'true', C: 'null', D: 'Wyjątek: odłączony obiekt' },
    20: { A: 'evict usuwa też wiersz', B: 'detach najpierw zapisuje zmiany', D: 'evict czyści całą sesję' },
    21: { A: 'Sprawdzi, czy wiersz jest w bazie', C: 'Powie, czy obiekt się zmienił', D: 'Wczyta obiekt, jeśli go nie ma' },
    22: { A: 'Zapisze zmianę', B: 'Zgłosi wyjątek o odłączonym obiekcie', C: 'Zapisze ją w następnej sesji' },
    23: { B: 'persist nie działa w testach', C: 'find wymaga commit', D: 'Nic, to dobry test zapisu' },
    24: { A: '@Transactional(readOnly = true)', B: '@DirtiesContext nad testem', D: 'repository.saveAndFlush() wystarczy' },
    25: { A: '2', C: '0', D: '1 i jeden UPDATE' },
    26: { A: '0', B: '1', C: '1, drugi z pamięci Springa' },
    27: { B: 'Tak, inaczej będą dwa SELECT', C: 'Tak, bo find zwróci inny obiekt', D: 'Tak, ale tylko przy LAZY' },
    28: { A: 'Wyśle SELECT po autora', B: 'Zwróci null', D: 'Zgłosi LazyInitializationException' },
    30: { A: '1', B: '2', C: '100' },
    31: { B: 'Obiekt Tom 1', C: 'Pusty obiekt Book', D: 'Wyjątek: obiekt usunięty' },
    32: { A: 'Tak, zawsze', B: 'Tak, ale tylko zmienione obiekty', D: 'Nie, robi to flush' },
    33: { A: 'Będzie coraz szybsza', C: 'Sesja będzie sama odświeżać dane', D: 'Hibernate zamknie ją po commit' },
    34: { A: 'Tak, sesja sama ustawia kolejkę', B: 'Tak, jeśli tylko czytają', C: 'Tak, jeśli czytają różne encje' },
    35: { B: 'Session', C: 'Transaction', D: 'Encja wczytana w sesji' },
    36: { A: 'Zapisze się przy każdym żądaniu', B: 'Zostanie usunięta z bazy', D: 'Zajmie połączenie z bazą' },
    37: { A: 'Sesją bez połączenia z bazą', C: 'Sesją tylko do odczytu', D: 'Sesją wspólną dla wątków' },
    38: { A: 'Do edycji formularza', B: 'Do odczytu relacji LAZY', C: 'Do zapisu z kaskadami' },
    39: { B: 'Zmiana zapisze się przy commit', C: 'Wyjątek: brak update', D: 'Zmiana zapisze się od razu' },
    40: { A: 'Tak, jak zwykła sesja', B: 'Tak, ale dopiero przy commit', D: 'Tak, dla pierwszego poziomu' },
    41: { A: 'from Book i getResultList()', C: 'from Book i readOnly', D: 'find w pętli po numerach' },
    42: { A: 'Tak, tak samo jak encje', B: 'Tak, ale bez kopii pól', C: 'Tak, do najbliższego flush' },
    43: { B: 'Zapytanie SQL', C: 'Miejsce obiektu w sesji', D: 'Połączenie z bazą' },
    44: { A: 'Przez ==', B: 'Przez hashCode z Object', D: 'Przez session.contains' },
    45: { A: 'Bo id bywa zbyt duże na int', C: 'Bo dwie encje mają różne id', D: 'Bo Hibernate zabrania takiego kodu' },
    46: { A: 'Tak, bo null == null', B: 'Tak, jeśli mają te same pola', C: 'Tak, baza zapisze je jako jeden wiersz' },
    47: { B: 'Od razu, przy następnym find', C: 'Po każdym zapytaniu HQL', D: 'Po flush' },
    48: { A: 'Tak, przed odczytem', B: 'Tak, przy commit', D: 'Nie, połączy je z danymi z bazy' },
    49: { A: 'Pola obiektu będą null', C: 'Obiekt zostanie bez zmian', D: 'Hibernate wstawi wiersz ponownie' },
    50: { A: 'Drugi find pokaże cudzą zmianę', B: 'Drugi find zablokuje wiersz', C: 'Drugi find zgłosi konflikt' },
    51: { B: 'Tak, bo obiekt się nie zmienia', C: 'Tak, jeśli użyjesz find', D: 'Tak, w jednej transakcji' },
    52: { A: 'Tak, zapamięta autorów', B: 'Tak, jeśli sesja będzie dłuższa', D: 'Nie, trzeba ją najpierw włączyć' },
    53: { A: '1', C: '3', D: '6' },
    54: { A: 'Sam numer', B: 'Klasa i wszystkie pola', C: 'Tekst zapytania' },
    55: { B: 'Nowe, puste proxy', C: 'Kopię obiektu', D: 'Wyjątek: obiekt już wczytany' },
    56: { A: 'Zawsze obiekt klasy Book', B: 'null, bo proxy jest puste', D: 'Drugi obiekt, obok proxy' },
    57: { A: 'Gdy obiekty są z różnych sesji', C: 'Gdy id jest typu Integer', D: 'Gdy klasa ma pole @Version' },
    58: { A: 'Świeży kurs przy każdym find', B: 'Świeży kurs po każdym flush', C: 'Nowy kurs tylko po commit innej osoby' },
    59: { B: '10', C: '0', D: '9' },
    60: { A: 'Tak, jest tak samo szybkie', B: 'Tak, bo zawsze da świeże dane', D: 'Nie, bo za każdym razem wyśle SQL' },
    61: { A: 'Lista zostanie opróżniona', C: 'Encje na liście odświeżą się', D: 'Lista zgłosi wyjątek przy size()' },
    62: { A: 'Tak, przy najbliższym flush', B: 'Tak, po commit', C: 'Tak, ale tylko zmienione' },
    63: { B: 'Ostatnie 50', C: 'Nic, bo był flush', D: 'Wszystko oprócz ostatnich 50' },
    64: { A: 'Większy rozmiar paczki', B: 'Relacje EAGER', D: 'Jedną sesję dla wszystkich porcji' },
    65: { A: 'Autor zapisze się drugi raz', C: 'Zawsze będzie wyjątek', D: 'Książki dostaną autora null' },
    66: { A: 'new Author() z ustawionym numerem', B: 'Ten sam obiekt sprzed clear()', C: 'merge autora przy każdej książce' },
    67: { B: 'Wszystkie', C: '0, bo były wysłane', D: 'Tyle, ile wynosi batch_size' },
    68: { A: 'Nie, clear() ją opróżni', B: 'Nie, lista trzyma tylko numery', D: 'Tak, ale tylko lista encji' },
    69: { A: 'Wysyła UPDATE dla każdej encji', C: 'Wczytuje każdą encję od nowa', D: 'Blokuje każdy wiersz' },
    70: { A: 'Relacje EAGER', B: 'Częstszy flush', C: 'Większy batch_size' },
    71: { B: 'Tak, jest zapisywana na dysku', C: 'Tak, jeśli był commit', D: 'Tak, w SessionFactory' },
    72: { A: 'Zapamiętuje tylko zapytania', B: 'Działa po stronie bazy', D: 'Zastępuje pamięć sesji' },
    73: { A: 'Drugi poziom, sesja, baza', C: 'Baza, sesja, drugi poziom', D: 'Sesja, baza, drugi poziom' },
    74: { A: 'Tak, jeśli obiekt się nie zmienił', B: 'Tak, bo zna numer', C: 'Tak, ale tylko po flush' },
    75: { B: 'Nic, to najlepszy zapis', C: 'Ten sam warunek w natywnym SQL', D: 'findAll i filtr w Javie' },
    76: { A: '50 razy find', B: 'where id in i enableSessionCheck', D: 'refresh dla każdego numeru' },
    77: { A: 'Nową wartość', C: 'null', D: 'Wyjątek o niezgodnych danych' },
    78: { A: 'Wartość domyślną', B: '0', C: 'Wyjątek o braku wartości' },
    79: { B: 'Tak, każdy wiersz to nowy obiekt', C: 'Tak, ale z tym samym numerem', D: 'Zależy od equals' },
    80: { A: '100', B: '100, ale równych przez equals', D: '0, bo relacja jest LAZY' },
    81: { A: 'Starą wartość z bazy', C: 'Starą, dopóki nie ma flush', D: 'Wyjątek: obiekt zmieniony' },
    82: { A: 'Zmienioną wartość', B: 'null, bo wiersz jest zajęty', C: 'Wyjątek: dwie transakcje' },
    83: { B: 'Tak, liczy się tylko numer', C: 'Tak, po commit pierwszej', D: 'Tak, jeśli lista ma mappedBy' },
    84: { A: 'Konieczne, sesja zna tylko zapytania', B: 'Szybsze, bo omija porównywanie', D: 'Wymagane przy ponad 100 obiektach' },
    85: { A: 'Pamięć wspólna dla aplikacji', C: 'Zapamiętane wyniki zapytań', D: 'Bufor zapisów po stronie bazy' },
    86: { A: 'Tak, pomija SQL', B: 'Nie, zawsze tworzy nowe obiekty', C: 'Tak, gdy warunek dotyczy numeru' },
    87: { B: 'Jedną listą i saveAll', C: 'Każdy wiersz w osobnej sesji', D: 'Jedną sesją z flush na końcu' },
    88: { A: 'Bo baza zamyka długie sesje', B: 'Bo po commit nie działa', D: 'Bo flush działa tylko raz' },
    89: { A: 'W porządku, commit wszystko wyśle', C: 'Zamień persist na merge', D: 'Usuń transakcję' },
    90: { A: 'W porządku, to ten sam klient', B: 'Dodaj refresh przed porównaniem', C: 'Porównaj nazwiska klientów' },
    91: { B: 'Czy test ma @Rollback(false)', C: 'Czy encja ma equals', D: 'Czy test używa H2' },
    92: { A: 'Drugie zapytanie zaraz po pierwszym', B: 'flush przed raportem', D: 'Indeks na kolumnie z ceną' },
    93: { A: 'find', C: 'from Book', D: 'getReference' },
    94: { A: 'Tak, wszystkie sesje mają jedną mapę', B: 'Tak, gdy pytają o ten sam numer', C: 'Tak, po commit' },
    95: { B: 'Hibernate zamknie ją po starcie', C: 'Nie da się w niej otworzyć transakcji', D: 'Nic, będzie szybciej' },
    96: { A: 'Zwiększę batch_size', B: 'Dodam indeks na kluczu', D: 'Zwiększę pulę połączeń' },
    97: { A: 'Czyści ją po każdym zapytaniu', C: 'Wyłącza ją', D: 'Zamienia obiekty na tylko do odczytu' },
    99: { B: 'Sesję można dzielić między wątki', C: 'commit czyści pamięć sesji', D: '== działa też między sesjami' },
    100: { A: 'Im dłuższa sesja, tym mniej zapytań i lepiej', B: 'Pamięć sesji trzeba włączyć przed użyciem', D: 'Sesja sama odświeża obiekty po cudzej zmianie' },
  },
  w: {
    1: 'Dzięki temu dla jednego wiersza istnieje w sesji jeden obiekt. Zapytań i ich wyników sesja nie zapamiętuje, więc to samo HQL pójdzie do bazy drugi raz.',
    2: 'Nie da się jej też wyłączyć w zwykłej sesji, bo na niej opiera się wykrywanie zmian. @Cache i Ehcache dotyczą pamięci drugiego poziomu, a to inny mechanizm.',
    3: 'Drugie find oddało obiekt z pamięci sesji, a nie jego kopię. Operator == porównuje właśnie obiekty, więc equals w klasie nie ma tu znaczenia.',
    4: 'Pierwsze find pyta bazę. Następne dwa znajdują obiekt nr 1 w mapie sesji. Trzy wywołania w kodzie nie oznaczają więc trzech podróży do bazy.',
    5: 'Zapytania nie są zapamiętywane, nawet gdy warunek dotyczy numeru. Hibernate nie zgaduje wyniku, tylko pyta bazę. Pominąć ją potrafi odczyt po numerze, czyli find.',
    6: 'Każda sesja tworzy własny obiekt. == porównuje obiekty, a nie wiersze. Do sprawdzenia, czy to ta sama książka, porównaj numery albo użyj equals.',
    7: 'Obiekty z zapytania też trafiły do pamięci, więc find ma je pod ręką. Gdy wiesz, że będziesz potrzebować wielu wierszy, wczytaj je razem na początku.',
    8: 'Sesja nie zapamiętuje, że czegoś nie ma. Każde find pyta od nowa. Jeśli w pętli często szukasz brakujących numerów, wczytaj istniejące jednym zapytaniem.',
    9: 'Drugie find oddało obiekt z pamięci. O zmianie nikt sesji nie powiedział, a wyjątku też nie ma. Dlatego stare dane tak łatwo przeoczyć.',
    10: 'refresh zawsze pyta bazę i nadpisuje pola obiektu. Uwaga: skasuje też twoje niewysłane zmiany w tym obiekcie, więc użyj go przed edycją.',
    11: 'Baza znalazła wiersz nr 1, ale sesja miała już ten obiekt i oddała go bez zmian. Szukasz „Nowy tytuł”, a dostajesz „Tom 1”. Tak wyglądają stare dane.',
    12: 'Obiekt w sesji ma pierwszeństwo, bo możesz go właśnie edytować. Baza przysłała nowe wartości, ale Hibernate je pominął. Chcesz nowych danych? Wywołaj refresh.',
    13: 'clear zapomniał obiekt razem ze zmianą. Nie było żadnego ostrzeżenia. commit nie miał już czego wysłać, więc transakcja zakończyła się „sukcesem” bez zapisu.',
    14: 'flush wysyła zmiany, a clear zwalnia pamięć. Odwrotnie zgubisz niewysłane obiekty. Samo flush nie wystarczy, bo obiekty nadal zostają w sesji.',
    15: 'Śmieciarka nie może ich usunąć, bo sesja wciąż na nie wskazuje. Do każdego dochodzi jeszcze kopia pól. Pomaga clear() po każdej wysłanej porcji.',
    16: 'Bez tego nie wiedziałaby, co zmieniłeś, a ty nie wywołujesz przecież żadnego update. Ceną jest pamięć i czas porównywania. Rollback pól w obiektach nie cofa.',
    17: 'Commit sam jej nie czyści, jeśli sesja żyje dalej. W Springu tego nie widać, bo sesja zwykle kończy się razem z transakcją albo żądaniem.',
    18: 'Drugie żądanie zapyta bazę, nawet o ten sam numer. Dzięki temu użytkownicy nie widzą swoich niezapisanych zmian. Wspólna może być dopiero pamięć drugiego poziomu.',
    19: 'Sesja już go nie zna, więc nowe find utworzyło drugi obiekt i wysłało drugie zapytanie. Stary obiekt nadal działa w Javie, ale jego zmiany nikogo nie obchodzą.',
    20: 'detach pochodzi z JPA, a evict z Hibernate. Obie zapominają jeden obiekt i nie ruszają wiersza w bazie. Całą sesję czyści dopiero clear().',
    21: 'Nie wysyła SQL. Dla odłączonego obiektu zwraca false, choć wiersz w bazie nadal istnieje. O to, czy sesja ma niewysłane zmiany, pyta isDirty().',
    22: 'Obiekt jest odłączony, więc nikt nie porównuje jego pól. Wyjątku nie ma, dlatego taki błąd wychodzi późno. Pobierz obiekt ponownie albo użyj merge.',
    23: 'Porównujesz obiekt z nim samym, więc test przejdzie nawet przy złym mapowaniu. Dodaj flush i clear, by naprawdę przeczytał bazę.',
    24: 'Potem findById przeczyta prawdziwy wiersz. saveAndFlush tylko wysyła SQL, a obiekt zostaje w pamięci, więc odczyt nadal by jej użył. Potrzebne jest też clear().',
    25: 'To ta sama sesja, więc drugi odczyt idzie z pamięci. UPDATE by się pojawił tylko wtedy, gdybyś coś zmienił. Metody mogą być przy tym w różnych klasach.',
    26: 'Każde wywołanie repozytorium dostaje wtedy własną sesję, a z nią pustą pamięć. Liczy się granica transakcji, a nie to, że wywołania stoją obok siebie.',
    27: 'Drugie find odda ten sam obiekt bez SQL. Przekazuj go, jeśli kod jest czytelniejszy, a nie dla wydajności. Poza wspólną transakcją byłyby już dwa SELECT.',
    28: 'Pamięć sesji pomaga też relacjom: autor nr 1 jest już pod ręką. Dlatego liczba zapytań dla LAZY zależy od tego, co sesja wczytała wcześniej.',
    29: 'Jedno po książki i jedno po autora. Przy drugiej i trzeciej książce autor jest już w pamięci. Test na jednym autorze nie pokaże więc problemu N+1.',
    30: 'Jedno po listę i po jednym na każdego autora. Pamięć pomaga tylko przy powtórkach, a tu ich nie ma. Potrzebne jest join fetch albo @BatchSize.',
    31: 'Sesja wie, że obiekt czeka na usunięcie, więc nie pokazuje go, choć DELETE jeszcze nie wyszedł. Inna sesja nadal widzi ten wiersz aż do commit.',
    32: 'W długiej sesji po commit nadal możesz widzieć stare dane. flush też niczego nie zapomina, tylko wysyła. Najprościej po transakcji zamknąć sesję.',
    33: 'Każdy oglądany klient zostaje w pamięci, a zmiany z innych komputerów są niewidoczne. Otwieraj sesję na jedno zadanie, a nie na całe życie programu.',
    34: 'Sesja nie jest przystosowana do wątków i nie ustawia ich w kolejce. Nawet sam odczyt zmienia jej mapę. Każdy wątek potrzebuje własnej sesji.',
    35: 'Fabryka jest jedna na aplikację, bo jej utworzenie trwa długo. Sesje są tanie, krótkie i osobne. Encji między wątkami też nie dziel, przekaż jej numer.',
    36: 'Przy następnym żądaniu sesji Hibernate już nie ma, więc encja jest odłączona. Trzymaj numer i wczytuj encję od nowa. Kosztuje to jedno szybkie zapytanie.',
    37: 'Każde insert, update i delete wywołujesz sam. Połączenie i transakcja działają normalnie. Zapisywać też wolno, więc nie jest to sesja tylko do odczytu.',
    38: 'Nie rośnie w pamięci, bo niczego nie zapamiętuje. Do zwykłej edycji się nie nadaje: brakuje wykrywania zmian i kaskad, a to one oszczędzają kod.',
    39: 'Nikt nie pilnuje obiektu, więc trzeba samemu wywołać update(obiekt). Nie dostaniesz ostrzeżenia. To najczęstsza niespodzianka po przejściu ze zwykłej sesji.',
    40: 'Zapisz rodzica i dzieci sam, w dobrej kolejności: najpierw rodzica, bo dzieci potrzebują jego numeru. Brak kaskad to część ceny za prostotę.',
    41: 'Rekordy nie trafiają do pamięci sesji, a strumień nie buduje wielkiej listy. Samo readOnly usuwa tylko kopie, więc obiekty nadal by się zbierały.',
    42: 'Sesja pamięta tylko encje, bo tylko ich zmiany musi zapisać. Rekord to zwykły obiekt Javy. Znika, gdy nikt go już nie używa, bez clear().',
    43: 'Hibernate nie zapisze zmian takiego obiektu, więc nie trzyma jego kopii. Sam obiekt nadal jest w sesji, więc przy milionach wierszy i tak potrzebujesz clear.',
    44: 'Numer mówi, że to ten sam wiersz, nawet gdy obiekty są różne. Bez własnego equals Java porównałaby obiekty tak jak ==. contains zna tylko swoją sesję.',
    45: 'Obiekt włożony do HashSet przed zapisem przestałby się znajdować, bo zbiór szuka go w innym miejscu. Dlatego często zwraca się stałą liczbę dla całej klasy.',
    46: 'Dwie nowe książki to dwa przyszłe wiersze, choćby miały te same pola. Dlatego w equals sprawdza się id != null. Inaczej zbiór przyjąłby tylko jedną.',
    47: 'Zwykłe zmiany w bazie nie docierają do otwartej sesji, a HQL odda stary obiekt. Na szczęście następne żądanie ma nową sesję i zobaczy wszystko.',
    48: 'Obiekt będzie wyglądał tak jak wiersz, a twoja zmiana przepadnie bez ostrzeżenia. Najpierw flush, jeśli zmiany mają zostać.',
    49: 'Nie ma skąd wziąć danych, więc Hibernate to zgłasza. find po clear() oddałoby w tej sytuacji null, dlatego jest wygodniejsze, gdy wiersz mógł zniknąć.',
    50: 'Nawet przy READ COMMITTED obiekt w sesji się nie zmieni, bo drugi find nie pyta bazy. To jeszcze nie chroni przed zgubioną zmianą ani niczego nie blokuje.',
    51: 'Wręcz przeciwnie: łatwo zapisać starą wartość, bo nie widzisz cudzej zmiany. @Version sprawdza przy UPDATE, czy wiersz jest wciąż taki, jaki wczytałeś.',
    52: 'To N+1: każdy numer pojawia się pierwszy raz, więc nie ma go jeszcze w mapie. Rozwiązaniem jest join fetch albo @BatchSize. Dłuższa sesja dodałaby stare dane.',
    53: 'Autor i jego trzy książki. Każda encja z wyniku trafia do pamięci, a powtórzony w wierszach autor liczy się raz. Tak rosną sesje po dużych złączeniach.',
    54: 'Dlatego Book nr 1 i Author nr 1 się nie mylą. Pozostałe pola nie biorą udziału w kluczu, więc mogą się zmieniać. Samego numeru zmieniać nie wolno.',
    55: 'Sesja ma już obiekt, więc nie potrzebuje zastępcy. Proxy dostałbyś dopiero w pustej sesji. Dzięki temu nadal jest jeden obiekt na wiersz.',
    56: 'Sesja pilnuje jednego obiektu na numer, a rozdała już proxy. Drugi obiekt złamałby tę zasadę. Dlatego getClass() w equals bywa zdradliwe.',
    57: 'Proxy to podklasa utworzona przez Hibernate, więc getClass() daje inną klasę, choć wiersz jest ten sam. Użyj instanceof albo Hibernate.getClass().',
    58: 'Po pierwszym odczycie find bierze kurs z pamięci, więc cudza zmiana jest niewidoczna. flush tego nie zmieni. Czytaj kurs w krótkich, osobnych transakcjach.',
    59: 'Statystyka liczy obiekty naprawdę wczytane z bazy, a nie wywołania find. Dobrze nadaje się do testu, który pilnuje, by lista nie wczytywała za dużo.',
    60: 'Działa szybko, ale kod sugeruje odczyt z bazy i myli czytelnika. Poza transakcją ten sam kod wyśle już wiele zapytań. Zmienna mówi jasno, co się dzieje.',
    61: 'Lista w Javie zostaje, ale jej encje nie są już pilnowane. Zmiany się nie zapiszą, a niewczytane relacje zgłoszą LazyInitializationException.',
    62: 'Do usuwania wierszy służą remove i delete. clear() dotyczy obiektów w Javie i nie wysyła żadnego SQL. Zagrożone są za to niewysłane zmiany.',
    63: 'flush to nie commit: wiersze są wysłane, ale jeszcze niezatwierdzone. Czasem o to chodzi. Przy ogromnych importach zatwierdzaj porcje osobno.',
    64: 'Połowa danych będzie już zapisana, a rollback jej nie cofnie. Zapisuj np. numer ostatniego przetworzonego wiersza, by nie zacząć od nowa i nie powtórzyć danych.',
    65: 'Autor jest odłączony, ale ma numer, a kolumna author_id niczego więcej nie potrzebuje. Przy cascade PERSIST dostałbyś jednak wyjątek o odłączonej encji.',
    66: 'Bez SELECT i zawsze z bieżącej sesji. merge wysłałby zapytanie po autora w każdej porcji, a pusty obiekt z samym numerem to proszenie się o kłopoty.',
    67: 'Zużycie pamięci przestaje zależeć od wielkości importu. batch_size ustala coś innego: ile poleceń leci do bazy naraz. Dobrze, gdy obie liczby do siebie pasują.',
    68: 'clear() opróżnia mapę w sesji, a nie twoje zmienne. Lista tekstów zajmie pamięć tak samo jak lista encji. Czytaj plik linia po linii.',
    69: 'Trzeba porównać wszystkie pola, nawet gdy nic się nie zmieniło i żaden UPDATE nie wyjdzie. Każde zapytanie w pętli może uruchomić taki flush.',
    70: 'Hibernate nie robi wtedy porównań przy końcu. Rekordy idą dalej, bo w ogóle nie trafiają do sesji. batch_size dotyczy zapisu, więc tu nie pomoże.',
    71: 'To zwykła mapa w pamięci programu i znika razem z sesją, czyli dużo wcześniej niż przy restarcie. Zatwierdzone dane są bezpieczne, bo leżą w bazie.',
    72: 'Dzięki niej druga sesja też może pominąć bazę. Żyje w aplikacji, a nie w bazie, i działa obok pamięci sesji. O niej jest następna lekcja.',
    73: 'Najpierw najbliższe i najszybsze miejsce. Dane znalezione dalej trafiają potem do sesji, więc następne find w tej samej transakcji skończy już na pierwszym kroku.',
    74: 'Hibernate nie analizuje, czy warunek mówi o jednym numerze, więc nie zgaduje wyniku. Do odczytu po numerze używaj find, a oszczędzisz zapytanie.',
    75: 'findById korzysta z pamięci sesji, a zapytanie zawsze idzie do bazy. Własne zapytanie ma sens, gdy dodajesz join fetch albo wybierasz tylko kilka kolumn.',
    76: 'Hibernate zapyta tylko o brakujące, najlepiej jednym zapytaniem. Pętla z find też pominie znane, ale o każdy brakujący zapyta osobno.',
    77: 'Sesja nie czyta wiersza po INSERT, więc nie wie, co zrobił trigger. Wywołaj refresh albo oznacz pole przez @Generated, a Hibernate sam doczyta wartość.',
    78: 'Sesja nie czyta wiersza po INSERT. Do tego Hibernate wysłał jawny null, więc wartość domyślna bazy w ogóle nie zadziałała. Ustaw ją w polu w Javie.',
    79: 'Zmiana przez jeden element listy jest widoczna przez drugi. Wiersz był powtórzony, ale sesja ma dla tego numeru jeden obiekt, więc lista wskazuje go dwa razy.',
    80: 'Wszystkie książki wskazują ten sam obiekt w sesji. Oszczędza to pamięć, a zmiana nazwiska jest od razu widoczna przy każdej książce.',
    81: 'To ten sam obiekt, nawet jeśli zmiana nie dotarła jeszcze do bazy. Metody jednej transakcji widzą więc swoją pracę. Inne transakcje zobaczą ją po commit.',
    82: 'Nowa transakcja ma nową sesję i pustą pamięć, więc pyta bazę. Odczyt zwykle nie czeka na cudzy zapis. Uważaj: zapis tego samego wiersza mógłby się zablokować.',
    83: 'Hibernate może uznać ją za odłączoną i zgłosić wyjątek, zwłaszcza przy kaskadach. getReference daje obiekt z bieżącej sesji i nie wysyła SELECT.',
    84: 'Własna mapa to dodatkowy kod i dodatkowe źródło starych danych. Po clear() trzymałaby też odłączone obiekty. Sesja robi dokładnie to samo, tylko pewniej.',
    85: 'Dodaj, że daje jeden obiekt na wiersz i umożliwia wykrywanie zmian. Pamięć wspólna dla aplikacji to drugi poziom, a wyniki zapytań mają jeszcze osobną pamięć.',
    86: 'To pytanie odróżnia osoby, które naprawdę patrzyły w log. Dodaj skutek: zapytanie może znaleźć wiersz po nowej wartości, a oddać obiekt ze starą.',
    87: 'Dodaj hibernate.jdbc.batch_size i klucz SEQUENCE, by paczki naprawdę działały. saveAll z całą listą trzyma wszystko w pamięci, choć wygląda niewinnie.',
    88: 'Wspomnij też o zajętym połączeniu z bazą. Po commit sesja działa dalej, więc nic cię nie ostrzeże. Dobra zasada to jedno żądanie albo jedno zadanie.',
    89: 'Na danych testowych działa, a w produkcji skończy się OutOfMemoryError. commit wyśle wszystko, ale dopiero gdy obiekty zdążą się zmieścić w pamięci.',
    90: '== da tu false, więc klient nie zobaczy własnego zamówienia. W teście z jedną sesją kod zadziała, dlatego błąd wyjdzie dopiero później. Nazwiska się powtarzają.',
    91: 'Bez tego test czytał własny obiekt z pamięci. Dodaj oba i uruchom ponownie: teraz powinien wreszcie zawieść i pokazać, że kolumna jest pusta.',
    92: 'Drugie zapytanie o encje oddałoby te same stare obiekty, a flush tylko wysyła twoje zmiany. Nowa sesja ma pustą pamięć, więc każda cena przyjdzie z bazy.',
    93: 'Pojedyncze wartości nie przechodzą przez pamięć obiektów. from Book też wyśle SQL, ale odda stary obiekt. Dlatego raporty najlepiej robić na kolumnach i rekordach.',
    94: 'Każda sesja ma osobną mapę, więc nic nie wycieka. Sesja w polu statycznym złamałaby tę zasadę: użytkownicy pracowaliby na tych samych obiektach.',
    95: 'Grożą mieszające się dane, rosnąca pamięć i dziwne wyjątki. Błąd jest losowy, więc na jednym komputerze go nie zobaczysz. Statyczna może być SessionFactory.',
    96: 'Rekordy, porcje albo clear. Tak duża sesja jest wolna przy każdym flush, bo Hibernate porównuje wszystkie obiekty. Paczki przyspieszą wysyłanie, ale nie porównywanie.',
    97: 'Obiekty nadal są zapamiętane, a zmiany czekają na twój flush(). Uwaga: bez niego nawet commit niczego nie wyśle, więc łatwo zgubić pracę.',
    98: 'Pozostałe trzy zdania są fałszywe: braku sesja nie pamięta, HQL zawsze pyta bazę, a clear() zmiany gubi, zamiast je zapisać.',
    99: 'Między sesjami powstają różne obiekty, więc porównuj numery. Sesja należy do jednego wątku, a jej pamięć znika przy clear lub zamknięciu.',
    100: 'A przy dużych danych: porcje, flush i clear. Długa sesja oszczędza zapytania tylko pozornie: płacisz pamięcią i starymi danymi, których nikt nie odświeży.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ile zapytań i jaki tytuł?', t: 'W tabeli jest jedna książka „Java”. Po każdym kroku podajemy liczbę wysłanych zapytań. W połowie ktoś inny zmienia tytuł w bazie.\n\n1. **`find` dwa razy.** Jedno zapytanie, ten sam obiekt.\n2. **HQL o tę samą książkę.** Zapytanie poszło, ale wynik to znów **ten sam** obiekt.\n3. **`find` dla braku, dwa razy.** Dwa zapytania. Braku sesja nie pamięta.\n4. **Ktoś zmienia tytuł na „Java 25”.** Nasz `find` i nawet HQL nadal pokazują „Java”.\n5. **Sama kolumna.** `select b.title` zwraca „Java 25”, bo to zwykły tekst, a nie obiekt z pamięci. W jednej sesji widzisz teraz dwa różne tytuły.\n6. **`refresh`.** Obiekt dostaje nową wartość.\n7. **Nowa sesja.** Inny obiekt, więc `==` daje `false`.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Book {
    @Id Integer id;
    String title;
    Book() { }
    Book(Integer id, String title) { this.id = id; this.title = title; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long queries(SessionFactory factory, Runnable work) {
    factory.getStatistics().clear();
    work.run();
    return factory.getStatistics().getPrepareStatementCount();
}

SessionFactory factory = factory(Book.class);
factory.inTransaction(session -> session.persist(new Book(1, "Java")));

Session session = factory.openSession();
Book[] book = new Book[1];
System.out.println("1. dwa razy find: zapytan " + queries(factory, () -> { book[0] = session.find(Book.class, 1); session.find(Book.class, 1); }));
System.out.println("2. HQL: zapytan " + queries(factory, () -> {
    Book same = session.createSelectionQuery("from Book where id = 1", Book.class).getSingleResult();
    System.out.println("   ten sam obiekt: " + (same == book[0]));
}));
System.out.println("3. dwa razy brak: zapytan " + queries(factory, () -> { session.find(Book.class, 404); session.find(Book.class, 404); }));

factory.inTransaction(other -> other.find(Book.class, 1).title = "Java 25");          // ktos inny
System.out.println("4. find: " + session.find(Book.class, 1).title + ", HQL: " + session.createSelectionQuery("from Book where id = 1", Book.class).getSingleResult().title);
System.out.println("5. kolumna: " + session.createSelectionQuery("select b.title from Book b", String.class).getSingleResult());
session.refresh(book[0]);
System.out.println("6. refresh: " + book[0].title);

try (Session second = factory.openSession()) {
    Book again = second.find(Book.class, 1);
    System.out.println("7. nowa sesja, ==: " + (again == book[0]) + ", numery rowne: " + again.id.equals(book[0].id));
}
session.close();
factory.close();
// Wynik:
// 1. dwa razy find: zapytan 1
//    ten sam obiekt: true
// 2. HQL: zapytan 1
// 3. dwa razy brak: zapytan 2
// 4. find: Java, HQL: Java
// 5. kolumna: Java 25
// 6. refresh: Java 25
// 7. nowa sesja, ==: false, numery rowne: true`,
    grafika: { plik: 'skad-wynik', svg: ['tabele', { title: 'Obiekt już jest w sesji. Skąd przyjdzie wynik?', alt: 'Tabela sześciu sposobów odczytu, gdy obiekt jest już w sesji: find, zapytanie HQL o encję, zapytanie o kolumnę, refresh, find po clear i nowa sesja. Podano, czy idzie SQL i czy wartość jest świeża.', note: 'HQL o encję kosztuje zapytanie, a i tak oddaje stary obiekt.', tables: [{ name: 'Ktoś inny właśnie zmienił ten wiersz', cols: ['odczyt', 'SQL', 'wartość', 'obiekt'], rows: [['find', 'nie', 'stara', 'ten sam'], ['HQL: from Book', 'tak', 'stara', 'ten sam'], ['HQL: select b.title', 'tak', 'świeża', 'sam tekst'], ['refresh(book)', 'tak', 'świeża', 'ten sam'], ['clear() i find', 'tak', 'świeża', 'nowy'], ['nowa sesja', 'tak', 'świeża', 'nowy']], cell: { '0,1': 'ok', '0,2': 'no', '1,1': 'host', '1,2': 'no', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: import z małą pamięcią', t: 'Wczytujemy 2000 wierszy pliku z książkami. Dwie linie są uszkodzone. Robimy to w zwykłej sesji i w sesji bez pamięci.\n\n1. **Porcje po 100.** Po każdej `flush()` i `clear()`. W sesji nigdy nie ma więcej niż 100 obiektów. Dla porównania liczymy to też bez czyszczenia.\n2. **Po `clear()` autor jest odłączony.** Dlatego do każdej książki bierzemy `getReference`. Nie wysyła zapytania, a klucz obcy i tak się zapisze.\n3. **Złe linie** trafiają na osobną listę razem z numerem. Jedna literówka nie powinna zatrzymać całego importu.\n4. **Sprawdzenie** robimy w nowej sesji, pytając bazę, a nie pamięć.\n5. **`StatelessSession`** dostaje te same dane. Nie ma `flush` ani `clear`, bo niczego nie pamięta. Dwa odczyty dają dwa obiekty.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Author {
    @Id Integer id;
    String name;
    Author() { }
    Author(Integer id, String name) { this.id = id; this.name = name; }
}

@Entity
class Book {
    @Id Integer id;
    String title;
    @ManyToOne(fetch = FetchType.LAZY) Author author;
    Book() { }
    Book(Integer id, String title, Author author) { this.id = id; this.title = title; this.author = author; }
}

record Result(int saved, int mostInSession, List<String> rejected) { }

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static Result importBooks(SessionFactory factory, List<String> lines, int portion) {
    List<String> rejected = new ArrayList<>();
    int[] counters = new int[2];                                // zapisane, najwiecej w sesji
    factory.inTransaction(session -> {
        for (int i = 0; i < lines.size(); i++) {
            String[] parts = lines.get(i).split(";");
            if (parts.length != 3 || parts[1].isBlank()) {
                rejected.add("linia " + (i + 1));
                continue;
            }
            Author author = session.getReference(Author.class, Integer.valueOf(parts[2]));
            session.persist(new Book(Integer.valueOf(parts[0]), parts[1], author));
            counters[0]++;
            counters[1] = Math.max(counters[1], session.getStatistics().getEntityCount());
            if (counters[0] % portion == 0) {
                session.flush();
                session.clear();
            }
        }
    });
    return new Result(counters[0], counters[1], rejected);
}

List<String> lines = new ArrayList<>();
for (int i = 1; i <= 2000; i++) lines.add(i % 700 == 0 ? i + ";;1" : i + ";Tom " + i + ";1");

SessionFactory factory = factory(Author.class, Book.class);
factory.inTransaction(session -> session.persist(new Author(1, "Ala")));

Result all = importBooks(factory, lines, Integer.MAX_VALUE);
factory.inTransaction(session -> session.createMutationQuery("delete from Book").executeUpdate());
Result portions = importBooks(factory, lines, 100);
System.out.println("bez czyszczenia: w sesji ponad 1900 obiektow: " + (all.mostInSession() > 1900));
System.out.println("porcje po 100:   w sesji najwyzej okolo 100: " + (portions.mostInSession() <= 101));
System.out.println("zapisane " + portions.saved() + ", odrzucone " + portions.rejected());
factory.inSession(session -> System.out.println("w bazie " + session.createSelectionQuery("select count(b) from Book b where b.author.name = 'Ala'", Long.class).getSingleResult()));

factory.inStatelessTransaction(session -> {
    session.insert(new Book(5000, "Bez pamieci", session.get(Author.class, 1)));
    Book first = session.get(Book.class, 5000), second = session.get(Book.class, 5000);
    first.title = "zmiana bez update";
    System.out.println("stateless, ten sam obiekt: " + (first == second) + ", w bazie: " + session.get(Book.class, 5000).title);
});
factory.close();
// Wynik:
// bez czyszczenia: w sesji ponad 1900 obiektow: true
// porcje po 100:   w sesji najwyzej okolo 100: true
// zapisane 1998, odrzucone [linia 700, linia 1400]
// w bazie 1998
// stateless, ten sam obiekt: false, w bazie: Bez pamieci` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Widzisz starą wartość, choć w bazie jest nowa.** Obiekt był już w sesji. Użyj `refresh`.\n- **`OutOfMemoryError` przy imporcie.** Sesja trzyma wszystko. Pracuj porcjami.\n- **Po imporcie brakuje części wierszy.** Było `clear()` bez `flush()`.\n- **Zmiana po `clear()` się nie zapisuje.** Obiekt jest odłączony. Wczytaj go ponownie.\n- **Test zapisu przechodzi, a program nie działa.** Test czytał z pamięci sesji.\n- **`==` daje `false` dla tej samej książki.** Obiekty są z dwóch sesji. Porównaj numery.\n- **Dwa razy to samo zapytanie przy braku wiersza.** To normalne. Braku sesja nie zapamiętuje.\n- **„A different object with the same identifier value was already associated”.** Zapisujesz drugi obiekt o tym samym numerze. Użyj `merge` albo zmień ten, który już jest.' },
];
