// 12/19 HQL zaawansowany: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Szef pyta: „ile zarobił każdy autor i kto nie napisał nic?”. Da się na to odpowiedzieć jednym zapytaniem. Poznasz też sposób na zmianę tysiąca cen naraz i pułapkę, która potrafi ją po cichu cofnąć.\n\nPo tej lekcji będziesz umieć:\n\n- policzyć raport w bazie i odebrać go jako rekord,\n- wykryć zawyżoną sumę i zgubione wiersze,\n- bezpiecznie zmienić wiele wierszy jednym poleceniem,\n- wybrać między masową zmianą a pętlą po obiektach.' },
    2: { t: '- **Agregacja**: jedna liczba z wielu wierszy, np. suma.\n- **Podzapytanie**: pytanie w pytaniu, np. „droższe niż średnia”.\n- **Projekcja**: tylko potrzebne kolumny, od razu do rekordu.\n- **Masowa zmiana**: jedno `update` lub `delete` na wiele wierszy.\n\nPierwsze trzy tylko czytają. Ostatnia zmienia dane z pominięciem sesji, więc wymaga najwięcej uwagi.' },
    3: { t: 'Podwyżkę dla 1000 osób ogłaszasz jedną kartką na tablicy, a nie tysiącem rozmów. To masowe `update`.\n\nAle ktoś ma w teczce **starą listę płac**. Jeśli dopisze na niej numer telefonu i odda ją do kadr, kadry wpiszą też starą pensję. Tak działa obiekt wczytany przed zmianą.\n\nRozwiązanie też jest proste: po ogłoszeniu wyrzuć stare listy i weź nową. W sesji robi to `clear()`.' },
    4: { t: 'Wiersze tego samego autora trafiają do jednego koszyka, a funkcja liczy zawartość koszyka. Kolumna w `select` musi być w `group by` albo wewnątrz funkcji. Inaczej baza nie wie, który z tytułów autora pokazać:' },
    5: { t: '`left join` zostawia autorów bez książek. `having` sprawdza warunek **po** policzeniu grupy, a `where` przed nim. `count` i `sum` z liczb całkowitych dają `Long`, więc takie typy ma rekord. Liczy się też kolejność pól:' },
    6: { t: 'Najpierw średnia, potem porównanie. `not exists` bezpiecznie znajduje brakujące, bo sprawdza tylko, czy pasujący wiersz istnieje. Podzapytanie, które używa wiersza z zewnątrz, nazywa się **skorelowane**:' },
    7: { t: '1. Hibernate wysyła zaplanowane zmiany (*flush*).\n2. Wysyła **jedno** `UPDATE` na wszystkie wiersze.\n3. Baza zwraca liczbę zmienionych wierszy.\n4. Obiekty w sesji zostają **stare**.\n\n`@PreUpdate` się nie uruchomi, a `@Version` nie wzrośnie. Chyba że napiszesz `update versioned Book …`.\n\nKaskady też nie zadziałają. Masowe `delete` autora z książkami zatrzyma klucz obcy.\n\nTo cena za szybkość: Hibernate nie wczytuje żadnego obiektu, więc nie ma na czym uruchomić tych mechanizmów.' },
    8: { t: 'Zawsze w transakcji. Wynik to liczba wierszy, więc możesz sprawdzić, czy zmieniłeś tyle, ile trzeba. Zero albo 10 000 zamiast 1 to znak, że warunek jest zły. Do `commit` możesz jeszcze wszystko cofnąć:' },
    9: { t: 'Panele z podsumowaniami, rankingi, eksport do Excela, nocne czyszczenie starych wpisów.\n\nTak samo piszesz w Spring Data: `@Query` do odczytu, a do zmian `@Modifying(clearAutomatically = true)`.\n\nMasowe `update` z warunkiem chroni też stan magazynu: `set i.stock = i.stock - 1 where i.id = :id and i.stock > 0`. Wynik 0 oznacza brak towaru.' },
    10: { t: '- Suma z pustego zbioru to `null`, a nie 0. Użyj `coalesce(sum(…), 0)`.\n- Dwa złączenia z listami (książki i nagrody) **mnożą** wiersze i zawyżają sumę.\n- `not in (select …)` nie zwróci nic, gdy w podzapytaniu jest choć jeden `null`.\n- `group by a.name` łączy dwie różne Ale w jedną osobę.\n- Warunek na książce w `where` zamienia `left join` w zwykłe złączenie. Wpisz go po `on`.' },
    11: { t: 'Zmieniasz tylko tytuł, ale `UPDATE` wysyła wszystkie kolumny, także **starą cenę**. Podwyżka tej książki znika bez błędu, a pozostałe książki mają nowe ceny. Dlatego taki błąd trudno zauważyć.\n\nSesja nie wie o masowej zmianie, tak jakby zrobił ją ktoś w `psql`:' },
    13: { t: 'Prosta reguła dla wielu wierszy: jedno polecenie.\n\nReguły w metodach encji, metody zwrotne albo kaskady: wczytuj obiekty porcjami i zmieniaj je w pętli.\n\nMiliony wierszy usuwaj porcjami, w osobnych transakcjach. Jedno wielkie `delete` długo trzyma blokady. Zanim je uruchomisz, policz wiersze przez `select count` z tym samym warunkiem.' },
    15: { t: '- Licz i zmieniaj dane w bazie, a do Javy bierz gotowy wynik.\n- `where` odrzuca wiersze, `having` całe grupy.\n- Uważaj na `null`: psuje `not in`, a suma z niczego to też `null`.\n- Druga lista w złączeniu mnoży wiersze.\n- Po masowej zmianie wywołaj `clear()` i wczytaj obiekty od nowa.' },
  },
  o: {
    1: { A: 'Układa autorów według id', C: 'Zostawia po jednej książce autora', D: 'Dołącza książki do autora' },
    2: { A: 'having działa tylko na liczbach', B: 'where sprawdza grupy, having wiersze', C: 'Niczym, having jest starszą nazwą' },
    8: { A: 'Tekst grupuje się bez indeksu', B: 'Baza grupuje tylko po liczbach', D: 'Autorzy bez książek znikną' },
    10: { A: 'Dodać distinct do select', B: 'Zamienić join na left join', C: 'Podzielić wynik przez dwa' },
    13: { A: 'Podzapytanie wykonane przed głównym', C: 'Podzapytanie, które zwraca jeden wiersz', D: 'Dwa zapytania połączone przez union' },
    14: { A: 'Rekordy nie przyjmują Integer', B: 'Long pozwala na null, a Integer nie', C: 'Każda liczba z HQL to Long' },
    16: { A: 'Tak, inaczej dostaniesz Object[]', B: 'Tak, z pełną nazwą pakietu', D: 'Nie, ale rekord musi być encją' },
    17: { A: 'Hibernate szybciej zapisuje rekordy', C: 'Rekord sam doczyta relacje', D: 'Rekord odświeża się w sesji' },
    18: { A: 'Listę zmienionych encji', B: 'true, gdy coś zmieniono', C: 'Numery zmienionych wierszy' },
    23: { B: 'Na końcu, po zmianie obiektów', C: 'W metodzie @PreUpdate', D: 'Poza transakcją, dla szybkości' },
    24: { A: 'Rośnie w każdym zmienionym wierszu', B: 'Wraca do zera', D: 'Hibernate zgłosi wyjątek' },
    25: { A: 'Tak, dla każdego wiersza', C: 'Tak, ale tylko raz', D: 'Tak, dla obiektów w sesji' },
    26: { A: 'Znikną też książki autora', B: 'Zniknie autor, książki dostaną null', C: 'Nic, polecenie zostanie pominięte' },
    27: { B: 'Zgłosi błąd klucza obcego', C: 'Zostawi wiersze bez właściciela', D: 'Usunie tylko wiersze kolekcji' },
    28: { A: 'Zaokrągli wynik do całości', B: 'Obetnie część po przecinku', D: 'Zmieni typ kolumny w bazie' },
    29: { A: 'Wykona się i zapisze od razu', C: 'Wykona się, ale zmiana przepadnie', D: 'Zwróci 0 bez wyjątku' },
    30: { A: 'Zostają nowe, SQL już poszedł', B: 'Wracają tylko w sesji', C: 'Zostają nowe do następnego flush' },
    32: { A: 'Gdy wierszy jest milion', B: 'Gdy zmieniasz jedną kolumnę', D: 'Gdy encja nie ma relacji' },
    33: { A: 'delete przyjmuje najwyżej 1000 wierszy', C: 'Hibernate wczyta je do pamięci', D: 'Zmienią się numery pozostałych' },
    34: { A: 'Hibernate odmówi bez where', B: 'Zmieni tylko obiekty z sesji', C: 'Zmieni tylko pierwszy wiersz' },
    35: { B: 'Trafi do „droga”', C: 'Nie pojawi się w wyniku', D: 'Dostanie null zamiast nazwy' },
    36: { B: 'Imię i słowo null', D: 'Pusty tekst' },
    37: { A: 'Sortuje wiersze w tabeli', C: 'Najwyższą cenę w każdym wierszu', D: 'Jeden wiersz dla każdej ceny' },
    38: { C: '1, 2, 2' },
    39: { B: 'Liczbę książek z autorem', C: 'Listę autorów bez powtórek', D: 'Liczbę autorów, także bez książek' },
    40: { A: 'Brakuje having', B: 'count musi być przed title', D: 'Nie wolno grupować po relacji' },
    41: { A: 'Zadziała tak jak having', C: 'Sprawdzi każdy wiersz osobno', D: 'Zwróci pustą listę' },
    42: { A: 'having, bo dotyczy ceny', B: 'Bez różnicy, wynik i koszt są te same', C: 'having, bo cena to liczba' },
    43: { B: 'is empty wczytuje listę do Javy', C: 'is empty pomija autorów z null', D: 'is empty działa tylko dla Set' },
    44: { A: 'Błąd: złączenie musi iść przez a.books', B: 'Iloczyn wszystkich autorów i książek', D: 'Złączenie, które wczyta listę books' },
    45: { A: 'Żadna, to tylko styl zapisu', C: 'W on usunie autorów bez książek', D: 'W on działa tylko przy inner join' },
    46: { A: 'Wszystkie, warunek jest pomijany', B: 'Wyjątek o pustej średniej', C: 'Wszystkie, które mają cenę' },
    47: { B: 'Najdroższą książkę', C: 'Książkę bez ceny', D: 'Wszystkie oprócz tej bez ceny' },
    48: { A: 'Dokleja kolumny drugiej tabeli', B: 'Zwraca wiersze wspólne dla obu', D: 'Skleja wyniki i zostawia powtórki' },
    49: { A: 'W Javie, obiekt po obiekcie', C: 'W sesji, przed flush', D: 'W Javie, paczkami' },
    50: { A: 'Tak, dla każdego wiersza', B: 'Tak, raz na polecenie', C: 'Tak, przy kluczu SEQUENCE' },
    51: { B: 'nativeQuery = true', C: '@DynamicUpdate', D: '@Version' },
    52: { A: 'Usuwa wiersze objęte warunkiem', B: 'Czyści pamięć drugiego poziomu', D: 'Cofa zmianę po wyjątku' },
    53: { A: 'Bez tego update nie trafi do bazy', C: 'clear() wymaga pustej sesji', D: 'flush() zatwierdza masową zmianę' },
    54: { A: 'Sumowanie strumieniem w Javie', B: 'Wczytanie encji w trybie readOnly', C: 'Większą pulę połączeń' },
    55: { B: 'W Javie, przez limit() strumienia', C: 'W podzapytaniu, przed grupowaniem', D: 'W having, na liczbie książek' },
    56: { A: 'Nie, grupować wolno po polach', B: 'Tak, ale zwraca same numery', D: 'Tak, ale tylko z join fetch' },
    57: { A: 'Autor bez książek daje taki wiersz', C: 'max z jednej ceny daje null', D: 'Baza dodaje wiersz z podsumowaniem' },
    58: { A: 'find dla każdego tytułu', B: 'where b.title in :titles z join b.author', C: 'EAGER na relacji author' },
    59: { B: 'Tak, wczyta relację do rekordu', C: 'Tak, zmniejszy liczbę wierszy', D: 'Tak, jeśli rekord ma pole z encją' },
    60: { A: 'Po pełnej dacie', B: 'Po samym numerze miesiąca', D: 'Po dniu miesiąca' },
    61: { A: 'count pomija miesiące z zerem', C: 'having usuwa puste grupy', D: 'order by pomija null' },
    62: { A: 'sum zaokrągla każdą cenę', B: 'sum traktuje null jako 0, avg też', C: 'count(b) liczy każdą cenę dwa razy' },
    63: { B: 'update … join fetch b.author', C: 'Pętla po książkach autora', D: 'update Author z polem books.category' },
    64: { A: 'Transakcja została cofnięta', B: 'Zmiana czeka na commit', D: 'Brakuje flush() po poleceniu' },
    65: { A: 'Nie potrzebuje transakcji', C: 'Uruchamia @PreUpdate towaru', D: 'Odświeża obiekt w sesji' },
    66: { A: 'Hibernate zapisze starą wartość', B: 'Wymaga dwóch transakcji', C: 'Java może pomylić znak liczby' },
    67: { B: 'Doklejenie po usunięciu apostrofów', C: 'Parametr wystarczy, zakres sprawdzi baza', D: 'cast na tekst w zapytaniu' },
    68: { A: 'W nazwie encji po from', B: 'W nazwie pola w select', D: 'W kierunku sortowania' },
    69: { A: 'Zamiana ich na pętlę w Javie', C: 'Dodanie limitu do każdego', D: 'Zwiększenie limitu czasu' },
    70: { A: 'Pobrać dane i liczyć w Javie', B: 'Dopisać @Formula do każdej encji', C: 'Przejść w całym projekcie na JDBC' },
    71: { B: 'Author', D: 'Map<String, Object>' },
    72: { A: 'Do zmiany dwóch kolumn naraz', B: 'Do tabel z kluczem złożonym', D: 'Do zapisu dwóch encji razem' },
    73: { A: 'Wyjątek o złym konstruktorze', C: 'Hibernate dopasuje je po nazwach', D: 'Oba pola będą null' },
    74: { A: 'Kompilator porówna nazwy', B: 'Hibernate zgłosi to przy starcie', C: 'Testem, który liczy wiersze' },
    75: { B: 'Jedno, bo podróż do bazy jest jedna', C: 'Jedno z dwoma listami w join', D: 'Jedno na każdy wiersz raportu' },
    76: { A: 'null, bo wiersza już nie ma', B: 'Wyjątek o usuniętym obiekcie', D: 'Obiekt z pustymi polami' },
    77: { A: 'Wiersz powstanie na nowo', C: 'Nic, zmiana zostanie pominięta', D: 'INSERT z nowym numerem' },
    78: { A: 'Oba uruchamiają kaskady encji', B: 'Oba zwiększają @Version', C: 'Oba uruchamiają @PreUpdate' },
    79: { B: 'Nic, wpisy zostają stare', C: 'Poprawia każdy wpis', D: 'Wyłącza pamięć do restartu' },
    80: { A: 'Sprawdzić rozmiar tabeli', B: 'Wywołać delete bez commit na produkcji', D: 'Policzyć obiekty w sesji' },
    81: { A: 'select, from, where, group by, having', C: 'from, select, where, having, group by', D: 'from, having, group by, where, select' },
    82: { A: 'Błąd składni', B: 'To samo co where', C: 'Każdy wiersz jest osobną grupą' },
    83: { B: 'join b i where b.price > 25', C: 'having max(b.price) > 25', D: 'exists książki droższej niż 25' },
    84: { A: 'having min(b.price) > 25', B: 'join b i group by b.id', D: 'not exists książki tańszej niż 25' },
    85: { A: 'where jest dla kolumn, having dla relacji', C: 'having jest szybszą wersją where', D: 'where działa po grupowaniu' },
    86: { A: 'Wysyła UPDATE dla każdego wiersza', B: 'Nie da się go cofnąć', C: 'Nie przyjmuje parametrów' },
    87: { B: 'not in, bo pomija null', C: 'Bez różnicy, wynik jest zawsze ten sam', D: 'not in, bo działa z podzapytaniem' },
    88: { A: 'left join liczy też puste wiersze', B: 'sum zaokrągla przed dodaniem', D: 'JOIN zmienia typ na Double' },
    89: { A: 'Dodaj parallel() do strumienia', C: 'Wczytaj encje w trybie readOnly', D: 'Zamień listę na Set' },
    90: { A: 'Dlaczego nie ma flush() po poleceniu', B: 'Czy encje mają indeks', C: 'Czy polecenie zwraca liczbę' },
    91: { B: 'Od zmiany Integer na BigDecimal', C: 'Od sprawdzenia order by', D: 'Od przeliczenia faktur w Javie' },
    92: { A: '0, bo nie ma żadnej oceny', B: 'Średnią wszystkich produktów', D: 'Najniższą ocenę, czyli 1' },
    93: { A: 'Zawsze przy group by', C: 'Przy podzapytaniach', D: 'Przy trzech i więcej tabelach' },
    94: { A: 'Czas wykonania polecenia', B: 'Czy executeUpdate nie rzuca wyjątku', C: 'Cenę w obiekcie z tej samej sesji' },
    95: { B: 'Użyć max, wybierze jedną', C: 'Dodać distinct po tytule', D: 'Użyć rank() i miejsca 1' },
    96: { A: 'W Javie, filtrem po pobraniu', B: 'W getterze encji', D: 'W having, po policzeniu grup' },
    97: { A: 'Będzie według klucza grupy', C: 'Będzie według nazwy', D: 'Będzie taka jak w tabeli' },
    98: { C: 'having: działa przed group by' },
    100: { A: 'Raporty najlepiej liczyć strumieniem', B: 'Masowe zmiany są zawsze złym wyborem', D: 'Jedno zapytanie z wieloma złączeniami wystarczy' },
  },
  w: {
    1: 'Potem sum i count liczą osobno dla każdej grupy, więc wynik ma jeden wiersz na autora. Kolejności grupowanie nie gwarantuje, do tego służy order by.',
    2: 'where odrzuca wiersze przed grupowaniem, having całe grupy po nim. Dlatego tylko w having użyjesz sum i count. Rodzaj danych, tekst czy liczba, nie ma tu znaczenia.',
    3: 'Suma z niczego to brak wartości, a nie zero. Taki null trafia potem do rachunków i psuje cały wynik albo daje wyjątek w Javie. Użyj coalesce(sum(b.price), 0).',
    4: 'Liczba wierszy jest zawsze znana, a zero to też odpowiedź. Tym count różni się od sum, avg, min i max, które przy pustym zbiorze zwracają null.',
    5: 'Książka bez ceny nie jest liczona: 100 / 3, a nie 100 / 4. Wynik 25 dostałbyś z avg(coalesce(b.price, 0)). Zdecyduj, czy brak ceny znaczy zero, czy „nie wiadomo”.',
    6: 'Autor ma jeden wiersz z pustą książką. count(b) pomija null, a count(*) liczy wiersze. W raporcie z left join zawsze licz konkretną stronę, inaczej każdy ma co najmniej 1.',
    7: 'Zwykłe join usunęło Elę przed grupowaniem, więc żaden koszyk dla niej nie powstał. Potrzebne jest left join. Brak osoby w raporcie łatwo przeoczyć, bo reszta się zgadza.',
    8: 'Dwie Ale dostaną jeden wspólny wynik i nikt nie zobaczy błędu. Grupuj po a.id i dopisz a.name, żeby móc je wypisać. Imię to nie klucz.',
    9: 'Każda książka połączyła się z każdą nagrodą, więc liczy się dwa razy: (50 + 30) · 2. Błędu nie ma, tylko kwota jest zła. Dwie listy w jednym zapytaniu zawsze sprawdzaj.',
    10: 'Np. size(a.prizes) albo osobne zapytanie. Dzielenie przez dwa działa tylko, dopóki nagród jest dokładnie dwie. sum(distinct …) też bywa błędne, gdy ceny się powtarzają.',
    11: 'W podzapytaniu jest null, więc „not in” dla nikogo nie jest pewne: Ela mogłaby być tym nieznanym autorem. Baza woli wtedy nie zwrócić nikogo. Wyjątku nie zobaczysz.',
    12: 'not exists szuka pasującej książki i nie przejmuje się null, więc znajduje Elę. Porównaj z poprzednim pytaniem: dane te same, a wynik inny. Dlatego wybieraj tę formę.',
    13: 'Np. max(x.price) … where x.author = b.author. Nie da się go wykonać osobno, bo potrzebuje wiersza z zewnątrz. Baza może je więc liczyć wiele razy, co bywa wolne.',
    14: 'Typy pól muszą zgadzać się z typami kolumn w select, a wierszy może być więcej, niż mieści Integer. Rekord z Integer jest dozwolony, ale tu skończy się wyjątkiem.',
    15: 'Suma wielu liczb int może się w int nie zmieścić, więc Hibernate wybiera szerszy typ. Średnia to z kolei Double. Dla BigDecimal suma pozostaje BigDecimal.',
    16: 'Starsza forma nadal działa i jest zgodna z JPQL, więc zobaczysz ją w wielu projektach. Rekord nie potrzebuje żadnych adnotacji, ważna jest tylko kolejność i typy pól.',
    17: 'Mniej pamięci i brak przypadkowych zapisów, bo sesja o nim nie wie. Rekord niczego sam nie doczyta, więc nie zaskoczy cię też wyjątkiem o zamkniętej sesji.',
    18: 'Sprawdź ją: 0 albo 10 000 zamiast 1 to sygnał błędu w warunku. Możesz wtedy rzucić wyjątek i cofnąć transakcję. Numerów zmienionych wierszy polecenie nie podaje.',
    19: 'Masowa zmiana poszła prosto do bazy, a obiekt w sesji nic o niej nie wie. Ponowne find też da 50, bo zwróci ten sam obiekt. Pomoże refresh albo clear.',
    20: 'UPDATE tytułu wysłał wszystkie kolumny, także starą cenę, więc podwyżka zniknęła. Kod wygląda na poprawny i nie ma wyjątku. Wywołaj clear() po masowej zmianie.',
    21: 'Nowy obiekt ma już cenę 55, więc UPDATE wysłał właściwą. clear() kazało sesji zapomnieć stary obiekt, a find pobrał świeży wiersz. Jedna linia uratowała podwyżkę.',
    22: 'Przed poleceniem Hibernate wysłał zmianę (100), a potem baza dodała 5. Kolejność z kodu została zachowana. Obiekt w pamięci ma jednak nadal 100.',
    23: 'Wtedy nie ma żadnych starych obiektów, które mogłyby ją nadpisać. Transakcja jest i tak wymagana. Jeśli musisz to zrobić później, dodaj clear() zaraz po poleceniu.',
    24: 'Bez tego ktoś ze starym obiektem nie zauważy twojej zmiany i spokojnie ją nadpisze. Hibernate nie zwiększa wersji sam, bo wysyła dokładnie to, co napisałeś.',
    25: 'Metody zwrotne potrzebują obiektu, a tu są tylko wiersze. Obiekty w sesji też nie biorą udziału. Datę zmiany ustaw w tym samym poleceniu: set b.updatedAt = :now.',
    26: 'HQL nie zna kaskad, bo te działają tylko dla remove(). Klucz obcy uchronił cię przed książkami bez autora. Najpierw usuń książki drugim poleceniem, potem autora.',
    27: 'Hibernate 6 wysyła dodatkowe DELETE dla tabeli elementów. To wyjątek od reguły, bo dzieci będących encjami nie ruszy. Elementy nie istnieją bez właściciela, więc to bezpieczne.',
    28: 'Mnożenie przez 1.1 daje ułamek, a pole przyjmuje tylko całe liczby. Hibernate zauważy to przed wysłaniem SQL. Dodaj cast(… as Integer). Ceny najlepiej trzymać w BigDecimal.',
    29: 'Hibernate pilnuje, żeby takie zmiany dało się cofnąć. To lepiej niż przy zwykłym zapisie bez transakcji, który potrafi przepaść po cichu. Użyj inTransaction.',
    30: 'Rollback cofa także masowe polecenia, bo to zwykły SQL w tej samej transakcji. Wysłanie nie znaczy zatwierdzenia. Dlatego liczbę wierszy sprawdzaj przed commit.',
    31: '1 SELECT i 10 000 UPDATE. Masowo wystarczy jedno. Paczki zmniejszą liczbę podróży, ale baza i tak wykona każde polecenie, a wszystkie obiekty trafią do pamięci.',
    32: 'Np. rabat zależny od historii klienta, liczony w Javie. Masowe polecenie ominęłoby tę regułę. Przy dużej liczbie wierszy przetwarzaj porcjami, z flush() i clear().',
    33: 'Baza musi pamiętać, jak cofnąć wszystkie wiersze, a inni czekają na zwolnienie blokad. Usuwaj porcjami, np. po 10 000 w osobnych transakcjach. Najlepiej w nocy.',
    34: 'Polecenie bez where jest poprawne, więc nikt cię nie ostrzeże. Sprawdź liczbę wierszy przed commit i ćwicz na kopii. Sesja ani jej obiekty nie ograniczają zakresu.',
    35: 'null > 40 nie jest prawdą, więc działa else, choć o cenie nic nie wiadomo. Klient zobaczy „tania” przy książce bez ceny. Dodaj osobny warunek is null jako pierwszy.',
    36: 'Jeden brak psuje cały tekst, tak jak w rachunkach. Otocz pola przez coalesce, np. coalesce(a.city, \'\'). Inne bazy mogą zachować się inaczej, więc to sprawdź.',
    37: 'To funkcja okna: liczy po wierszach, ale ich nie skleja jak group by. Każda książka zostaje w wyniku i dostaje numer. Kolejność samego wyniku ustala osobny order by.',
    38: 'Po remisie jest przerwa, jak na zawodach: dwa złote medale i od razu brąz. dense_rank() dałoby 1, 1, 2, a row_number() 1, 2, 3.',
    39: 'Książki bez autora nie są liczone, bo count pomija null. Bez distinct ten sam autor liczyłby się przy każdej książce. Autorów bez książek to zapytanie nie widzi.',
    40: 'Autor ma kilka tytułów, a grupa daje jeden wiersz, więc baza nie wie, który pokazać. Dopisz title do group by albo użyj np. min(b.title). Grupować po relacji wolno.',
    41: 'where działa, zanim powstaną grupy, więc liczby jeszcze nie ma. Przenieś warunek do having. Baza zgłasza błąd, zamiast zgadywać, co miałeś na myśli.',
    42: 'Dotyczy pojedynczego wiersza, więc baza może odrzucić go wcześniej i użyć indeksu. Mniej wierszy trafi wtedy do grup. having zostaw dla sum i count.',
    43: 'Hibernate zamienia je na podobne podzapytanie i niczego nie wczytuje do Javy. is empty jest krótsze, a not exists pozwala dodać własny warunek, np. o cenie.',
    44: 'HQL pozwala łączyć encje nawet bez relacji między nimi, bo warunek podajesz sam po on. Listy a.books takie złączenie nie wczyta. Bez warunku powstałby iloczyn.',
    45: 'Autor bez książki ma w tym miejscu null, więc warunek w where go odrzuca i left join działa jak zwykłe. Częsty błąd w raportach. Warunek w on zostawia autora z pustą książką.',
    46: 'Porównanie z null nigdy nie jest prawdą, więc nic nie przejdzie. Baza nie pomija warunku i nie zgłasza błędu. Pusty raport warto więc odróżnić od braku cen.',
    47: 'Porównanie z null psuje „all”, bo nie wiadomo, czy nieznana cena nie jest wyższa. Dopisz where x.price is not null albo użyj podzapytania z max, które null pomija.',
    48: 'Oba zapytania muszą mieć tyle samo kolumn o podobnych typach. union all zostawia powtórki i jest szybsze, bo nic nie porównuje. Wspólne wiersze zwraca intersect.',
    49: 'Dobre do archiwizacji: insert do archiwum, potem delete, oba w jednej transakcji. Obiekty w Javie nie powstają, więc pamięć nie rośnie nawet przy milionie wierszy.',
    50: 'Tak jak przy masowym update żadna encja nie powstaje w Javie, więc nie ma na czym wywołać metody. Datę utworzenia podaj w samym poleceniu.',
    51: 'Ta adnotacja mówi, że zapytanie zmienia dane, bo Spring domyślnie oczekuje odczytu. Potrzebna jest też transakcja. nativeQuery dotyczy języka, a nie rodzaju polecenia.',
    52: 'Następne find pobierze świeże dane zamiast obiektu sprzed zmiany. Dotyczy to tylko sesji, wiersze zostają. Dodaj też flushAutomatically, by nie zgubić niewysłanych zmian.',
    53: 'Hibernate wysyła zmiany tylko tabel, których dotyczy polecenie, więc zmieniony klient mógłby przepaść przy update książek. Te dwa ustawienia najlepiej włączać razem.',
    54: 'Np. tabela lub widok zmaterializowany odświeżany co godzinę. Dane będą trochę stare, ale strona otworzy się od razu. Strumień w Javie dołożyłby jeszcze przesyłanie wierszy.',
    55: 'Baza i tak musi policzyć grupy, ale prześle tylko 10 wierszy. Limit przed grupowaniem wziąłby 10 przypadkowych książek, a nie najlepszych autorów.',
    56: 'Dostaniesz autora i liczbę, a autor będzie zarządzany. Dla raportu taniej wybrać tylko a.id i a.name. join fetch nie ma tu nic do rzeczy.',
    57: 'W group by wszystkie null trafiają do jednej grupy, inaczej niż przy porównaniu przez =. Nie chcesz jej? Dodaj where b.author is not null.',
    58: 'Relacja do jednego nie mnoży wierszy, więc wystarczy jedno zapytanie. Zwykłe join tylko połączyłoby tabele i autorzy doczytaliby się po jednym. Słowo fetch robi różnicę.',
    59: 'fetch dotyczy tylko wczytywania relacji encji, a rekord to gotowe wartości. Hibernate zgłosi błąd. Użyj zwykłego join, a potrzebne kolumny wpisz w select.',
    60: 'Sam miesiąc połączy styczeń 2025 ze styczniem 2026, a pełna data da grupę na każdy dzień. Grupuj po year(…) i month(…) i po nich też sortuj.',
    61: 'Grupa powstaje z wierszy, więc bez sprzedaży nie ma czego grupować. Dołącz listę miesięcy przez left join albo uzupełnij braki w Javie. Na wykresie dziura myli bardziej niż zero.',
    62: 'avg(b.price) je pomija. Tu było 200 / 5, a cenę miały 4 książki. sum też pominęła null, tylko dzielnik jest zły. Napisz avg albo count(b.price).',
    63: 'Hibernate zamieni to na odpowiedni SQL dla twojej bazy, zwykle z podzapytaniem. join fetch w update nie istnieje, bo niczego się tu nie wczytuje.',
    64: 'Wiersz mógł zostać usunięty albo parametr jest zły. To nie jest wyjątek, więc musisz sprawdzić liczbę sam. Polecenie wykonuje się od razu i nie czeka na commit.',
    65: 'Baza sprawdza i zmienia w jednym kroku, a drugi klient poczeka na swoją kolej. Wynik 0 oznacza „brak towaru”. Transakcja jest nadal potrzebna, a sesja zostaje ze starą liczbą.',
    66: 'Obie mają 1 sztukę, obie zapiszą 0 i sprzedacie dwie. To zgubiona aktualizacja. Pomaga jedno polecenie albo @Version. Jedna transakcja sama z siebie tego nie naprawi.',
    67: 'Parametr chroni przed wstrzyknięciem, a zakres przed podwyżką o 5000%. Baza nie wie, jaka podwyżka jest rozsądna. Sprawdź też, czy procent nie jest ujemny.',
    68: 'Reszta zapytania musi być znana, by Hibernate mógł je sprawdzić i przetłumaczyć. Nazwę pola do sortowania wybierz z listy dozwolonych, a dopiero potem wstaw do tekstu.',
    69: 'Podzapytanie może wykonywać się dla każdego wiersza: 10 000 wierszy razy pięć. EXPLAIN pokaże, które kosztuje najwięcej. Pętla w Javie zrobiłaby to samo, tylko przez sieć.',
    70: 'Zapytania natywne to temat jednej z następnych lekcji. Tylko to jedno zapytanie przestanie być przenośne. Nie ma powodu, by zmieniać resztę projektu.',
    71: 'Trzeba rzutować i pamiętać kolejność: row[0] to imię, row[1] to liczba. Pomyłkę zobaczysz dopiero w działającym programie. Rekord jest czytelniejszy.',
    72: 'Przydatny, gdy kolumny są wybierane w trakcie działania programu i nie da się przygotować rekordu. W select nadaj im nazwy przez as. Zmieniać danych nim nie można.',
    73: 'Liczy się kolejność, a nie nazwy. Dwa pola String łatwo zamienić miejscami i nikt nie zgłosi błędu. Wyjątek dostaniesz tylko wtedy, gdy nie zgodzą się typy.',
    74: 'Dane testowe „a”, „b” zamiast „x”, „x” od razu pokażą zamianę. Kompilator nie zagląda do HQL, a liczba wierszy będzie dobra. Sprawdzaj konkretne pola.',
    75: 'Są czytelne, a ich liczba nie rośnie z danymi, więc to nie N+1. Jedno wielkie łatwo mnoży wiersze i zawyża sumy. Trzy podróże do bazy to zwykle kilka milisekund.',
    76: 'Sesja o niczym nie wie, a find najpierw zagląda do niej. Wywołaj clear(), a następne find zwróci null. To ta sama „stara lista płac”, tylko przy usuwaniu.',
    77: 'UPDATE obejmie 0 wierszy, a Hibernate uzna to za konflikt z kimś innym. Wiersz nie powstanie na nowo. Tym razem dobrze: dostajesz błąd zamiast cichej pomyłki.',
    78: 'Z punktu widzenia sesji dane zmienił ktoś z zewnątrz. Ani kaskady, ani wersja, ani metody zwrotne nie zadziałają. Wyjątek: przed HQL Hibernate wykona jeszcze flush.',
    79: 'Dla HQL zna encję, więc wie, co mogło się zmienić. Przy natywnym SQL trzeba mu ją wskazać. Zwykła sesja tego udogodnienia nie ma: tam sprzątasz sam przez clear().',
    80: 'Dla pewności zrób to w tej samej transakcji, a potem porównaj z wynikiem executeUpdate. Próba na produkcji zakłada blokady nawet wtedy, gdy ją cofniesz.',
    81: 'Dlatego where nie zna agregacji, a order by już tak. Kolejność pisania jest inna niż kolejność działania, i stąd biorą się pomyłki. Limit działa na samym końcu.',
    82: 'Np. zwróć sumę tylko wtedy, gdy przekracza 1000. Wynik ma wtedy jeden wiersz albo żadnego. where nie umie tego sprawdzić, bo nie zna jeszcze sumy.',
    83: '„Każda droższa” to inaczej „nie istnieje tańsza lub równa”. Pozostałe opcje znaczą „jakaś droższa”. Autor bez książek też spełni ten warunek. Zdecyduj, czy tego chcesz.',
    84: 'exists nie powiela autora, nawet gdy pasują trzy książki, i kończy szukanie na pierwszej. min(b.price) > 25 znaczyłoby, że droga jest każda.',
    85: 'Podaj przykład: autorzy z więcej niż jedną książką droższą niż 20. Cena idzie do where, liczba książek do having. Dodaj, że where może użyć indeksu.',
    86: 'Wspomnij o starym obiekcie, który może nadpisać zmianę, i o clear(). Dodaj zaletę: jedno polecenie zamiast tysięcy. Cofnąć da się je normalnie, przez rollback.',
    87: 'Pokaż przykład z pustą kolumną w podzapytaniu: not in nie zwraca wtedy nikogo. Bez null wynik jest ten sam, więc błąd wychodzi dopiero z czasem. Dlatego lepiej nie ryzykować.',
    88: 'To najczęstszy błąd w raportach finansowych: każda faktura powtarza się tyle razy, ile ma np. wpłat. Policz drugą listę w podzapytaniu. Zaokrąglenia dają grosze, a nie wielokrotność.',
    89: 'Do Javy przyjdzie kilka wierszy zamiast 80 000. Równoległy strumień ani readOnly nie zmniejszą liczby przesłanych danych. Baza ma też indeksy, których Java nie ma.',
    90: 'Bez clear() mogą przy następnym zapisie cofnąć masową zmianę. flush przed poleceniem Hibernate robi sam. Najlepiej przenieś update na początek metody.',
    91: 'Równe dwa razy to ślad powtórzonych wierszy, a nie zaokrągleń. Usuń group by na chwilę i obejrzyj powtórzone wiersze. Szukaj listy, która ma po dwa elementy.',
    92: '0 wyglądałoby jak fatalna ocena, a nie jak brak opinii. null niesie tu ważną informację, więc nie zamieniaj go odruchowo przez coalesce. Suma to co innego: tam 0 pasuje.',
    93: 'HQL w Hibernate 6 zna już funkcje okna, union i lateral, więc zdarza się to rzadziej niż dawniej. Liczba tabel ani podzapytania nie są powodem.',
    94: 'W tej samej sesji zobaczysz stare obiekty. Sprawdź cenę objętą warunkiem i taką, której miał nie ruszyć, oraz wartość na granicy. Brak wyjątku nic nie mówi o danych.',
    95: 'Podzapytanie z max i rank() zwrócą obie. row_number() z id wybierze jedną. Reguła powinna być zapisana wprost, bo inaczej wynik będzie się zmieniał.',
    96: 'Zapytanie jest proste, używa indeksu i łatwo je przetestować ze stałą datą. Filtr w Javie pobrałby całą historię. having jest dla grup, a data dotyczy wiersza.',
    97: 'group by nie gwarantuje kolejności, nawet jeśli wynik wygląda na posortowany. Zmieni się po nowym indeksie albo większej liczbie danych. Raport zawsze kończ przez order by.',
    98: 'Suma daje null, count(b) pomija null, a having działa po grupowaniu. not exists pyta tylko, czy pasujący wiersz jest, więc brak wartości mu nie przeszkadza.',
    99: 'Dlatego po nim wywołaj clear() albo refresh(). Pozostałe zdania są odwrotne: executeUpdate zwraca liczbę, HQL nie zna kaskad, a avg pomija null.',
    100: 'Uważaj na null i na mnożenie wierszy, zwłaszcza przy wielu złączeniach. Masowe polecenia są dobre, jeśli pamiętasz, że sesja o nich nie wie.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć raportów, które kłamią', t: 'Ala ma książki za 50 i 30 oraz trzy nagrody. Olek ma książkę za 10. Ewa nie ma nic. Jest też jedna książka bez autora. Obok każdego złego wyniku stoi dobry.\n\n1. **Suma z dwiema listami.** Każda książka Ali łączy się z każdą z trzech nagród, więc suma jest trzy razy za duża: 240 zamiast 80. Policz nagrody osobno, w podzapytaniu.\n2. **Suma z niczego** to `null`. `coalesce` zamienia go na zero.\n3. **`not in` z `null` w środku.** Książka bez autora sprawia, że odpowiedź jest pusta, choć Ewa nie ma książek. `not exists` działa.\n4. **Warunek w `where` po `left join`.** Ewa i Olek znikają, bo warunek odrzuca ich wiersze. Przeniesiony po `on` zostawia wszystkich.\n5. **`where` i `having`.** Pierwsze wybiera książki droższe niż 20. Drugie wybiera autorów, którzy **razem** mają więcej niż 20.\n\nŻaden z tych błędów nie zgłasza wyjątku. Wykryjesz je tylko na małych danych, dla których znasz wynik z kartki.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Author {
    @Id String name;
    @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>();
    @OneToMany(mappedBy = "author") List<Award> awards = new ArrayList<>();
    Author() { }
    Author(String name) { this.name = name; }
}

@Entity
class Book {
    @Id @GeneratedValue Integer id;
    int price;
    @ManyToOne(fetch = FetchType.LAZY) Author author;
    Book() { }
    Book(Author author, int price) { this.author = author; this.price = price; }
}

@Entity
class Award {
    @Id @GeneratedValue Integer id;
    @ManyToOne(fetch = FetchType.LAZY) Author author;
    Award() { }
    Award(Author author) { this.author = author; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void ask(SessionFactory factory, String title, String hql) {
    factory.inSession(session -> System.out.println(title + ": " + session.createSelectionQuery(hql, Object[].class).getResultList().stream()
            .map(row -> Arrays.stream(row).map(String::valueOf).collect(Collectors.joining(" "))).toList()));
}

SessionFactory factory = factory(Author.class, Book.class, Award.class);
factory.inTransaction(session -> {
    Author ala = new Author("Ala"), olek = new Author("Olek");
    for (Object entity : List.of(ala, olek, new Author("Ewa"), new Book(ala, 50), new Book(ala, 30), new Book(olek, 10), new Book(null, 99),
            new Award(ala), new Award(ala), new Award(ala))) session.persist(entity);
});

ask(factory, "1. dwie listy", "select a.name, sum(b.price), count(w) from Author a join a.books b join a.awards w group by a.name");
ask(factory, "   dobrze", "select a.name, sum(b.price), (select count(w) from Award w where w.author = a) from Author a join a.books b where a.name = 'Ala' group by a.name");
ask(factory, "2. suma", "select sum(b.price), coalesce(sum(b.price), 0) from Book b where b.author.name = 'Ewa'");
ask(factory, "3. not in", "select a.name from Author a where a.name not in (select b.author.name from Book b left join b.author)");
ask(factory, "   not exists", "select a.name from Author a where not exists (select 1 from Book b where b.author = a)");
ask(factory, "4. where", "select a.name, count(b) from Author a left join a.books b where b.price > 20 group by a.name order by a.name");
ask(factory, "   on", "select a.name, count(b) from Author a left join a.books b on b.price > 20 group by a.name order by a.name");
ask(factory, "5. where", "select a.name, sum(b.price) from Author a join a.books b where b.price > 40 group by a.name");
ask(factory, "   having", "select a.name, sum(b.price) from Author a join a.books b group by a.name having sum(b.price) > 40");
factory.close();
// Wynik:
// 1. dwie listy: [Ala 240 6]
//    dobrze: [Ala 80 3]
// 2. suma: [null 0]
// 3. not in: []
//    not exists: [Ewa]
// 4. where: [Ala 2]
//    on: [Ala 2, Ewa 0, Olek 0]
// 5. where: [Ala 50]
//    having: [Ala 80]`,
    grafika: { plik: 'mnozenie-wierszy', svg: ['tabele', { title: 'Skąd się wzięło 240 zamiast 80?', alt: 'Tabela sześciu wierszy po złączeniu dwóch książek Ali z trzema nagrodami. Każda cena powtarza się trzy razy: 50, 50, 50, 30, 30, 30, więc suma wynosi 240 zamiast 80.', note: '2 książki × 3 nagrody = 6 wierszy. Suma cen: 3 × 80 = 240.', tables: [{ name: 'Wiersze po złączeniu obu list', cols: ['autor', 'książka', 'nagroda', 'b.price'], rows: [['Ala', 'Java', 'A', '50'], ['Ala', 'Java', 'B', '50'], ['Ala', 'Java', 'C', '50'], ['Ala', 'SQL', 'A', '30'], ['Ala', 'SQL', 'B', '30'], ['Ala', 'SQL', 'C', '30']], cell: { '0,3': 'ok', '1,3': 'no', '2,3': 'no', '3,3': 'ok', '4,3': 'no', '5,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: ranking, sprzedaż i podwyżka cen', t: 'Sklep z książkami robi trzy rzeczy bez wczytywania całej tabeli.\n\n1. **Ranking** liczy baza. `rank()` daje to samo miejsce przy równych cenach, a następne przeskakuje: 1, 1, 3.\n2. **Sprzedaż sztuki** to jedno `update` z warunkiem `stock > 0`. Wynik 1 znaczy „sprzedane”, a 0 „brak towaru”. Dwóch klientów nie kupi ostatniej sztuki, bo baza wykona polecenia po kolei.\n3. **Podwyżka z bezpiecznikiem.** Najpierw liczymy wiersze tym samym warunkiem. Gdy jest ich więcej, niż zapowiedziano, rzucamy wyjątek i nic się nie zmienia.\n4. **Stary obiekt w sesji.** Książka wczytana przed podwyżką pokazuje starą cenę. `clear()` i ponowne `find` dają nową.\n5. **`versioned`.** Numer wersji rośnie, więc ktoś z otwartym formularzem dowie się, że cena się zmieniła.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Book {
    @Id Integer id;
    String title;
    int price;
    int stock;
    @Version int version;

    Book() { }
    Book(Integer id, String title, int price, int stock) { this.id = id; this.title = title; this.price = price; this.stock = stock; }
}

record Place(Long place, String title, Integer price) { }

class Shop {
    private final SessionFactory factory;
    Shop(SessionFactory factory) { this.factory = factory; }

    List<Place> ranking() {
        return factory.fromSession(session -> session.createSelectionQuery("""
                select rank() over (order by b.price desc), b.title, b.price
                from Book b order by b.price desc, b.title""", Place.class).getResultList());
    }
    boolean sell(int id) {
        return factory.fromTransaction(session -> session
                .createMutationQuery("update Book b set b.stock = b.stock - 1 where b.id = :id and b.stock > 0")
                .setParameter("id", id).executeUpdate()) == 1;
    }
    int raise(int amount, int below, long expectedAtMost) {
        return factory.fromTransaction(session -> {
            long count = session.createSelectionQuery("select count(b) from Book b where b.price < :below", Long.class)
                    .setParameter("below", below).getSingleResult();
            if (count > expectedAtMost) throw new IllegalStateException("warunek pasuje do " + count + " ksiazek");
            return session.createMutationQuery("update versioned Book b set b.price = b.price + :amount where b.price < :below")
                    .setParameter("amount", amount).setParameter("below", below).executeUpdate();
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

SessionFactory factory = factory(Book.class);
factory.inTransaction(session -> {
    session.persist(new Book(1, "Java", 50, 1));
    session.persist(new Book(2, "SQL", 50, 9));
    session.persist(new Book(3, "Git", 30, 9));
});
Shop shop = new Shop(factory);
shop.ranking().forEach(System.out::println);
System.out.println("ostatnia sztuka: " + shop.sell(1) + ", kolejna proba: " + shop.sell(1));

try {
    shop.raise(5, 1000, 2);
} catch (IllegalStateException e) {
    System.out.println("zatrzymane: " + e.getMessage());
}
System.out.println("podwyzka: " + shop.raise(5, 40, 2) + " ksiazka");

factory.inTransaction(session -> {
    Book git = session.find(Book.class, 3);
    session.createMutationQuery("update versioned Book b set b.price = b.price + 5 where b.id = 3").executeUpdate();
    System.out.println("przed clear: " + git.price + ", wersja " + git.version);
    session.clear();
    git = session.find(Book.class, 3);
    System.out.println("po clear: " + git.price + ", wersja " + git.version);
});
factory.close();
// Wynik:
// Place[place=1, title=Java, price=50]
// Place[place=1, title=SQL, price=50]
// Place[place=3, title=Git, price=30]
// ostatnia sztuka: true, kolejna proba: false
// zatrzymane: warunek pasuje do 3 ksiazek
// podwyzka: 1 ksiazka
// przed clear: 35, wersja 1
// po clear: 40, wersja 2` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Suma jest dwa albo trzy razy za duża.** Dwie listy w jednym zapytaniu mnożą wiersze.\n- **`NullPointerException` przy sumie.** Nic nie pasowało, więc `sum` dało `null`. Dodaj `coalesce`.\n- **Autorzy bez książek zniknęli z raportu.** Zwykłe `join` albo warunek na książce w `where`.\n- **`not in` zwraca pustą listę.** W podzapytaniu jest `null`. Użyj `not exists`.\n- **Podwyżka zniknęła z jednego wiersza.** Obiekt wczytany przed masową zmianą został zapisany ze starą ceną.\n- **Błąd typu w rekordzie.** `count` i `sum` dają `Long`, a `avg` daje `Double`.\n- **Kolumna musi być w `GROUP BY`.** Dodaj ją albo zamknij w funkcji, np. `max`.\n- **Masowe `delete` kończy się błędem klucza obcego.** HQL nie zna kaskad. Najpierw usuń dzieci.' },
];
