// 12/12 @OneToMany i @ManyToOne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Autor ma wiele książek, dział ma wielu pracowników, zamówienie ma wiele pozycji. To najczęstsza relacja w bazach. Zobacz, jak ją zapisać i jak nie wczytać przy okazji połowy bazy.\n\nPo tej lekcji będziesz umieć:\n\n- wskazać stronę, która zapisuje połączenie,\n- dodawać i usuwać elementy tak, by pamięć zgadzała się z bazą,\n- zauważyć i naprawić problem N+1,\n- zdecydować, czy lista w ogóle jest potrzebna.' },
    2: { t: '- `@ManyToOne` w `Book`: **wiele** książek, **jeden** autor. Tu jest klucz obcy `author_id`.\n- `@OneToMany(mappedBy = "author")` w `Author`: lista książek. Nie ma kolumny, tylko pokazuje te same dane z drugiej strony.\n\nNazwę czytaj od klasy, w której stoisz: w `Book` jest „wiele do jednego”, w `Author` „jeden do wielu”.\n\nO zapisie połączenia decyduje strona z kluczem, czyli `book.author`. Zmiana samej listy nie zapisze `author_id`.' },
    3: { t: 'Na każdej okładce jest nazwisko autora. Autor nie nosi przy sobie spisu książek. Gdy chcesz taki spis, idziesz do biblioteki i szukasz po nazwisku.\n\nBaza robi to samo: szuka wierszy `book` z danym `author_id`. Dopisanie książki do prywatnej listy autora nie zmieni nazwiska na okładce.' },
    4: { t: 'Klucz obcy leży zawsze po stronie „wiele”, bo w jednej komórce mieści się jeden numer. PostgreSQL nie dodaje na tej kolumnie indeksu, więc utwórz go samodzielnie:' },
    5: { t: 'Często wystarczy samo `@ManyToOne`. Książki autora znajdziesz zapytaniem, do którego możesz dodać sortowanie i limit. Od tej wersji warto zaczynać.\n\nDo samego dodania książki nie musisz nawet wczytywać autora. Wystarczy `book.author = session.getReference(Author.class, id)`, bo klucz obcy potrzebuje tylko numeru:' },
    6: { t: 'Lista przydaje się, gdy książki naprawdę są **częścią** autora. Zmieniaj ją tylko przez metody, które pilnują obu stron. `new ArrayList<>()` pozwala dodać książkę także zupełnie nowemu autorowi:' },
    7: { t: '1. `find(Author.class, 1)` pobiera **tylko autora**. Lista jest leniwa.\n2. `author.books.size()` wysyła drugie zapytanie, po książki.\n3. `addBook` nie musi wczytywać listy. Przy commit pójdzie jeden `INSERT`.\n4. `removeBook` wczyta listę, a `orphanRemoval` wyśle `DELETE`.\n\nLista użyta pierwszy raz po zamknięciu sesji zgłosi `LazyInitializationException`. Raz wczytana zostaje w pamięci i nie dowie się o wierszach, które ktoś dodał później.' },
    8: { t: '- `CascadeType.REMOVE`: usuwasz autora, więc znikają też jego książki.\n- `orphanRemoval = true`: wyjmujesz książkę z listy, więc znika jej wiersz.\n\nObu używaj tylko dla części, które bez całości nie mają sensu, np. pozycji zamówienia. Pracownik nie powinien zniknąć razem z działem.\n\nPolecenie HQL `delete from Author` nie zna kaskad. Jeśli autor ma książki, klucz obcy je odrzuci.' },
    9: { t: 'Zamówienie i pozycje, klient i zamówienia, wpis i komentarze.\n\nPrzy dużych listach, np. milion zamówień sklepu, pole z listą to kłopot: nie da się go wczytać po kawałku. Wtedy zostaw samo `@ManyToOne` i pytaj o strony wyników.\n\nPodobnie z liczeniem: `select count(b)` zwróci jedną liczbę, a `books.size()` wczyta wszystkie książki tylko po to, żeby je policzyć.' },
    10: { t: '- Czytanie `author.books` w pętli po autorach: jedno zapytanie **na każdego autora** (N+1). Pomaga `left join fetch`.\n- `author.books = new ArrayList<>()` przy `orphanRemoval`: wyjątek. Użyj `clear()`.\n- Usuwanie z listy w pętli `for`: może **pominąć** element albo zgłosić wyjątek. Idź po kopii: `List.copyOf(books)`.\n- `@OneToMany` bez `mappedBy`: powstanie dodatkowa, trzecia tabela.\n- `join fetch` bez `left`: autorzy bez książek znikną z wyniku.' },
    11: { t: 'Książka zapisze się przez kaskadę, ale `author_id` będzie `NULL`. Po ponownym odczycie nie ma jej na liście. Test w tej samej sesji tego nie wykryje, bo zobaczy listę z pamięci:' },
    12: { t: 'Jedna linia i `author_id` jest zawsze zapisany. Kto woła `addBook`, nie musi wiedzieć, gdzie leży klucz obcy.\n\nPrzy usuwaniu działa ta sama zasada: `ala.removeBook(book)` zamiast `session.remove(book)`. Inaczej książka zostałaby na wczytanej liście, a kaskada chciałaby ją zapisać z powrotem:' },
    13: { t: 'Domyślnie `@OneToMany` jest `LAZY`, a `@ManyToOne` jest **`EAGER`**.\n\nUstaw `LAZY` w obu miejscach. Potrzebne dane pobierz w zapytaniu przez `join fetch`. Zapytanie umie wczytywanie dodać, ale nie umie wyłączyć `EAGER` z encji.\n\nNie łącz `join fetch` listy z `setMaxResults`: Hibernate pobierze **wszystkie** wiersze i przytnie je dopiero w pamięci. Najpierw pobierz numery z jednej strony wyników, a potem listy dla tych numerów.' },
    14: { t: '- Klucz obcy ma strona „wiele” i to ją trzeba ustawić.\n- Listę zmieniaj tylko przez `addBook` i `removeBook`.\n- Kaskady i `orphanRemoval` tylko dla prawdziwych części.\n- Wszędzie `LAZY`, a dane pobieraj świadomie w zapytaniu.\n- Lista jest wygodą, którą dodajesz dopiero wtedy, gdy jest potrzebna.' },
  },
  o: {
    1: { D: 'W osobnej tabeli z parami numerów' },
    2: { C: '@ManyToMany' },
    3: { B: 'Kolumna klucza nazywa się author', C: 'Lista jest sortowana po autorze', D: 'Author jest właścicielem relacji' },
    7: { B: 'Hibernate nie śledzi zwykłego add', C: 'Zapis wysyła o jedno polecenie mniej', D: 'Bez niej kaskada nie zadziała' },
    8: { B: 'Zależy od liczby elementów', D: 'Żaden, zawsze trzeba użyć join fetch' },
    9: { C: 'Zależy od tego, czy jest @JoinColumn', D: 'Żaden, trzeba go podać' },
    10: { C: 'Hibernate otworzy sesję i wczyta listę' },
    14: { A: 'Pobierze dokładnie 10 wierszy', C: 'Pobierze po 10 książek na autora' },
    15: { B: 'join fetch i setMaxResults(10)', C: 'EAGER przy liście i limit' },
    18: { A: 'Tak, porządkuje to bazę', B: 'Tak, bo inaczej działu nie da się usunąć', C: 'Tak, ale razem z orphanRemoval' },
    19: { D: 'Książki zostaną bez autora' },
    22: { A: 'Pustą listę, bez błędu', B: 'UnsupportedOperationException', C: 'NullPointerException' },
    24: { D: 'Zostanie bez autora' },
    25: { A: 'Kolumna book_id w author', C: 'Kolumna author_id w book, jak zwykle', D: 'Kolumna z listą numerów książek' },
    26: { A: 'Żaden, SQL jest taki sam', B: 'Dodatkowy SELECT autora', C: 'Dodatkowa tabela z parami numerów' },
    27: { D: 'find autora, a potem addBook' },
    28: { B: 'Tak, żeby sprawdzić powtórki', D: 'Nie, ale książka zapisze się bez autora' },
    33: { C: 'select b from Book b i długość wyniku', D: 'EAGER na liście' },
    34: { C: 'right join' },
    35: { D: 'Druga lista zostanie pusta' },
    36: { A: 'Tak, zbiory nie mają tego ograniczenia', B: 'Tak, bo baza zwróci mniej wierszy', D: 'Nie, wyjątek wróci przy większych danych' },
    37: { A: 'Tworzy indeks na kolumnie title', D: 'Usuwa powtórzone tytuły' },
    38: { A: 'Nic, List pamięta kolejność w bazie', B: 'Sortowanie po numerze id', C: 'LinkedList zamiast ArrayList' },
    39: { B: 'Bez tego Hibernate nie wczyta książek', C: 'Tak wymaga JPA', D: 'Lista jest wtedy leniwa' },
    40: { D: 'Klasę wybraną przez new w encji' },
    41: { A: 'Lista zawsze będzie pusta', C: 'JSON zawiera same numery książek', D: 'Odpowiedź pominie autora' },
    42: { B: 'books.size()', C: 'books.getFirst().title' },
    43: { B: 'Tak, jak każdy klucz', C: 'Tak, ale tylko przy ON DELETE CASCADE', D: 'Nie, i nie jest tam potrzebny' },
    44: { B: 'Hibernate utworzy pusty dział', D: 'Zapisze się, a wyjątek będzie przy odczycie' },
    45: { C: 'Pracownicy dostaną department_id = NULL' },
    47: { B: 'find każdego i zmiana pola', C: 'Usunięcie i ponowne dodanie', D: 'merge listy pracowników nowego działu' },
    48: { D: 'Hibernate wstawi zastępcę autora' },
    49: { A: 'JPA pozwala na kaskadę tylko przy listach', C: 'Zapis książki utworzy kopię autora', D: 'Autor straci listę książek' },
    50: { A: 'Lista EAGER', B: 'Lista LAZY i size()', C: 'Lista LAZY z @BatchSize' },
    51: { D: 'Najpierw @ManyToMany, potem uproszczenie' },
    53: { A: 'Wywołać ala.books.size() ponownie', C: 'Wywołać session.flush()', D: 'Zrobić find(Author.class, 1)' },
    54: { A: 'Liczbę książek w pamięci', B: 'Kolejność książek na liście', C: 'Podwójny zapis książki' },
    55: { C: 'Druga osoba zawsze dostanie wyjątek', D: 'Obie książki trafią do jednego wiersza' },
    56: { A: 'Nic, transakcja pilnuje limitu', B: 'Baza odrzuci drugi zapis', D: 'Obie osoby zostaną odrzucone' },
    57: { A: 'Tabela musi mieć liczbę mnogą', C: 'Encja nie ma pozycji', D: 'Brakuje klucza obcego' },
    58: { A: 'Żeby uniknąć złączenia', B: 'Bo Hibernate nie czyta pól produktu', C: 'Żeby podwyżka zmieniła stare zamówienia' },
    60: { D: 'Hibernate wczyta książki i usunie je wcześniej' },
    61: { A: 'Niczym, Hibernate zamienia jedno na drugie', C: 'Pierwsze działa tylko przy orphanRemoval', D: 'Drugie działa też w psql' },
    62: { A: 'Nic, tak jest najdokładniej', B: 'Hibernate zapisze książkę dwa razy', C: 'Baza odrzuci dwie książki autora' },
    63: { B: 'Nigdy, id się nie zmienia', C: 'Gdy zmieni się tytuł', D: 'Gdy zbiór przekroczy 16 elementów' },
    64: { A: 'Ogranicza listę do 10 książek', B: 'Zapisuje książki po 10', D: 'Dzieli wynik na strony po 10' },
    67: { B: 'from Book z autorem EAGER', C: 'from Author i pętla po books', D: 'from Book i find autora w pętli' },
    68: { A: 'join b.author a', B: 'join fetch b.author', D: 'where b.author.id > 0' },
    70: { A: '@OneToOne Comment answer', B: '@ElementCollection List<Comment>', C: 'Osobna encja dla każdego poziomu' },
    71: { B: 'Hibernate wczytuje najwyżej pięć poziomów', C: 'Relacja do tej samej klasy jest EAGER', D: 'LAZY działa tylko na pierwszym poziomie' },
    72: { A: 'Lista wczyta się bez zapytania', B: 'Hibernate przestanie ją śledzić', D: 'Książek nie da się usunąć z bazy' },
    73: { A: 'O nadaniu jej nowego id', C: 'O wywołaniu persist jeszcze raz', D: 'O zamianie listy na Set' },
    74: { C: '@OneToMany z kopią książki dla każdego autora' },
    75: { B: 'Kaskada z pozycji na zamówienie', C: 'optional = true', D: 'mappedBy w pozycji' },
    76: { A: 'Kaskada działa w złą stronę', B: 'Lista jest EAGER', D: 'Brakuje indeksu na author_id' },
    77: { A: 'Nic, klucz będzie znany od razu', C: 'Książka zapisze się dwa razy', D: 'Autor zapisze się po książkach' },
    78: { A: 'Książka usunie się bez problemu', B: 'Usunie się też autor', C: 'Lista sama się skróci' },
    79: { C: 'Ustawię orphanRemoval na zamówieniach', D: 'Usunę klucz obcy z bazy' },
    80: { D: 'Raz na każdą książkę' },
    81: { A: 'author.books i subList(0, 3)', C: 'left join fetch i setMaxResults(3)', D: '@OrderBy na liście i pętla do trzech' },
    82: { A: 'Żaden, lista jest LAZY', B: 'Nowa kolumna w tabeli author', C: 'Dodatkowe zapytanie przy każdym find' },
    83: { B: 'addBook dla wszystkich i jeden flush', C: 'Osobna transakcja na każdą książkę', D: 'merge autora z pełną listą' },
    84: { A: 'Tak, trzeba podać obie nazwy', B: 'Tak, wtedy obie strony zapisują klucz', D: 'Tak, jeśli nazwy kolumn są różne' },
    85: { C: 'Oboje, bo relacja jest dwukierunkowa', D: 'Ten, kto ma kaskadę' },
    86: { A: 'Listą, która ma o jeden element za dużo', B: 'Brakiem indeksu na kluczu obcym', C: 'Dwiema transakcjami czekającymi na siebie' },
    87: { B: 'To dwie nazwy tego samego', C: 'Drugie reaguje też na wyjęcie z listy', D: 'Pierwsze tylko zeruje klucz obcy' },
    88: { A: 'Bo EAGER nie działa z HQL', B: 'Bo LAZY nie wymaga sesji', D: 'Bo LAZY nie tworzy kolumny w tabeli' },
    89: { A: 'Dobrze, kaskada zapisze resztę', C: 'Dodaj merge po add', D: 'Zmień listę na Set' },
    90: { A: 'Niczego, lista i tak jest potrzebna', B: 'Wyjątku po zamknięciu sesji', C: 'Braku kaskady przy zapisie' },
    91: { B: 'Dodam distinct', C: 'Wrócę do pętli z LAZY', D: 'Dodam setMaxResults' },
    92: { B: '3, bo dochodzi sam autor' },
    93: { A: 'Tak, inaczej autor się powtórzy', C: 'Tak, bez niego join fetch zgłosi błąd', D: 'Tylko przy LAZY' },
    94: { A: 'Nic, IDE zmieni wszystko', B: 'Tylko @Table w Book', C: 'Tylko pole w klasie Author' },
    95: { B: 'Test używa bazy H2', C: 'W teście lista jest EAGER', D: 'Aplikacja ma za mało połączeń' },
    96: { D: 'Po jednej na książkę' },
    97: { A: 'Jedna lista z dwoma mappedBy', C: 'To zabronione, trzeba jednego pola', D: 'Obie listy mają to samo mappedBy' },
    98: { A: 'Zmierzyć czas dla jednego autora', B: 'Sprawdzić, że nie ma wyjątku', C: 'Porównać liczbę wierszy w wyniku' },
    100: { A: 'Każda encja „jeden” powinna mieć listę', D: 'Relację zapisuje strona, którą podasz do persist' },
  },
  w: {
    1: 'W jednej komórce mieści się jeden numer, więc każda książka pamięta swojego autora. Autor musiałby trzymać wiele numerów, na co kolumna nie pozwala. Osobna tabela jest potrzebna dopiero przy wielu autorach.',
    2: 'Czytaj od strony klasy, w której stoisz: wiele książek (Many) do jednego autora (One). @OneToMany stoi po drugiej stronie, przy liście. Pomylenie ich zgłosi błąd, bo typ pola się nie zgadza.',
    3: 'Lista to druga strona tej samej relacji i nie dostaje własnej kolumny. author to nazwa pola w Javie, a nie tabeli czy kolumny. Zmiana samej listy niczego więc nie zapisze.',
    4: 'Sesja jest otwarta, więc Hibernate wczytał listę przy wywołaniu size(). Poszły dwa zapytania: po autora i po książki. Po zamknięciu sesji ten sam kod rzuciłby wyjątek.',
    5: 'Kaskada zapisała książkę, ale book.author jest null, więc author_id też. Wiersz istnieje, tylko do nikogo nie należy, i przy odczycie listy Ali go nie widać. Błędu nie ma, dlatego łatwo to przeoczyć.',
    6: 'addBook ustawia obie strony: pole author zapisze klucz, a lista uruchomi kaskadę. Gdyby zabrakło pierwszego, książka byłaby bez autora, a bez drugiego Hibernate w ogóle by jej nie zapisał.',
    7: 'Zapomniane book.author = this daje książkę bez autora i żadnego błędu. Metoda sprawia, że pomylić się nie da. To zwykły kod Javy: liczby poleceń SQL nie zmienia.',
    8: 'Lista przyjdzie dopiero, gdy jej użyjesz, bo może mieć tysiące elementów. Reguła JPA: relacje kończące się na „Many” są LAZY, a na „One” EAGER. Długości listy nikt wcześniej nie zna.',
    9: 'Hibernate zakłada, że jeden obiekt to niewiele, ale przy liście książek robi się z tego N+1. Dlatego warto pisać fetch = FetchType.LAZY i pobierać autora tylko wtedy, gdy jest potrzebny.',
    10: 'Lista była tylko obietnicą, a zamknięta sesja nie może jej spełnić. Hibernate nie zwraca zera, bo byłoby to nieprawdą. Pobierz listę przez left join fetch, zanim sesja się zamknie.',
    11: 'Jedno po autorów i po jednym na listę każdego z nich, także pustą: 1 + 3. Dla 500 autorów byłoby 501. To właśnie problem N+1, niewidoczny przy małych danych testowych.',
    12: 'Książki przyszły razem z autorami, więc size() nie pyta ponownie. left sprawia, że autor bez książek zostaje w wyniku. Liczba zapytań nie zależy już od liczby autorów.',
    13: 'Samo join fetch działa jak zwykłe złączenie: zostawia tylko autorów, którzy mają choć jedną książkę. Ela znika bez błędu. Użyj left join fetch, a jej lista będzie pusta.',
    14: 'Jeden autor to kilka wierszy, więc limit na wierszach uciąłby czyjąś listę. Hibernate czyta całość i tnie sam, a w logu daje ostrzeżenie HHH90003004. Przy dużej tabeli zabraknie pamięci.',
    15: 'Dwa małe zapytania zamiast całej tabeli w pamięci. Pierwsze nie dotyka listy, więc limit działa w bazie. Drugie dostaje gotowe numery i nie potrzebuje limitu. Sortowanie powtórz w obu.',
    16: 'Książka wyjęta z listy została usunięta z tabeli, bo orphanRemoval uważa ją za niepotrzebną część. Bez niego wiersz by został z pustym author_id. Zostały dwie książki z trzech.',
    17: 'CascadeType.ALL obejmuje REMOVE, więc zniknęły obie książki Ali. Książka Olka nie należy do niej i została. Bez kaskady klucz obcy odrzuciłby usunięcie autorki.',
    18: 'Pracownicy istnieją niezależnie od działu, można ich przenieść do innego. Kaskada usuwania pasuje do części, np. pozycji zamówienia. Zanim usuniesz dział, przepisz ludzi gdzie indziej.',
    19: 'Hibernate śledzi swoją listę i przy orphanRemoval musi wiedzieć, co z niej zniknęło. Podmieniona lista mu to uniemożliwia, więc zgłasza HibernateException. Użyj clear() i addAll na tej samej liście.',
    20: 'clear() opróżnia tę samą listę, więc orphanRemoval widzi, co zniknęło, i usuwa obie książki Ali. Zostaje książka Olka. Uważaj z tą metodą: jedna linia usuwa wiersze z bazy.',
    21: 'Po usunięciu pierwszej lista się skróciła i pętla uznała, że to koniec, więc jedna książka została. Wyjątku nie ma, co jest gorsze niż błąd. Idź po kopii: List.copyOf(ala.books).',
    22: 'Pętla zauważa, że lista zmieniła się w trakcie, i przerywa pracę. Przy dwóch elementach błąd może się nie pojawić, a element po cichu zostaje. Oba przypadki naprawia pętla po kopii listy.',
    23: 'Do przeniesienia wystarczy zmienić stronę z kluczem obcym: pójdzie jeden UPDATE. Listy w bazie nie istnieją, więc nie ma czego poprawiać. Jeśli jednak są wczytane, w pamięci zostaną stare.',
    24: 'Wyjęcie oznaczyło książkę do usunięcia, a dodanie u Olka każe ją zapisać. Hibernate nie zgaduje, co jest ważniejsze. Zmień samo book.author albo zrezygnuj z orphanRemoval.',
    25: 'Hibernate nie wie, że klucz mógłby leżeć w book, więc łączy tabele trzecią. Tabela author_book to zbędne INSERT i złączenia. Dodaj @ManyToOne w Book i mappedBy przy liście.',
    26: 'Książka nie zna autora, więc Hibernate zapisuje ją bez klucza, a potem dopisuje go drugim poleceniem. Przy 1000 książek to 1000 zbędnych UPDATE. @ManyToOne w Book rozwiązuje sprawę.',
    27: 'Pójdzie sam INSERT, bo do klucza obcego wystarczy numer. Każde find dołożyłoby SELECT, a lista książek jeszcze więcej. Jeśli autora nie ma, błąd zgłosi klucz obcy.',
    28: 'List pozwala na powtórki, więc Hibernate zapamiętuje dopisany element i czeka. Przy Set jest inaczej: trzeba sprawdzić powtórki, więc zbiór zostanie wczytany. Ma to znaczenie przy tysiącach elementów.',
    29: 'join bez fetch łączy tabele, a select wybiera tylko tytuł, więc encje w ogóle nie są wczytywane. fetch jest potrzebne tylko wtedy, gdy chcesz wypełnić listę w encji.',
    30: 'books to lista, więc nie ma pola title, a Hibernate nie wie, o którą książkę pytasz. Napisz join a.books b i warunek na b.title. Przy relacji do jednego kropka działa.',
    31: 'is empty wybiera autorów, którzy nie mają żadnej książki, a taka jest tylko Ela. Baza sprawdza to podzapytaniem, więc listy nie są wczytywane. Odwrotnie działa is not empty.',
    32: 'Tylko Ala ma więcej niż jedną książkę. Baza policzyła to w podzapytaniu, więc do Javy trafiło jedno imię. size() w HQL nie wczytuje listy, w przeciwieństwie do books.size() w Javie.',
    33: 'Baza zwróci jedną liczbę zamiast 50 000 wierszy. books.size() wygląda niewinnie, ale utworzy tyle samo obiektów w pamięci. Indeks na author_id dodatkowo przyspieszy liczenie.',
    34: 'left join zostawia autora bez książek z pustym miejscem po prawej, a count(b) da wtedy zero. count(*) dałoby jeden, bo policzyłoby pusty wiersz. Zwykłe join takich autorów pomija.',
    35: 'Połączenie dwóch list dałoby każdy wiersz z każdym i Hibernate nie wiedziałby, co jest prawdziwą powtórką. Dlatego odmawia. Pobierz je dwoma zapytaniami w tej samej sesji.',
    36: '10 książek i 20 nagród to 200 wierszy dla jednego autora, a Set tylko usuwa powtórki po ich odebraniu. Dwa zapytania dadzą 30 wierszy. Zniknął wyjątek, a nie jego przyczyna.',
    37: 'Sortuje baza, w chwili wczytywania listy. Nowy element dodany w pamięci trafi na koniec, dopóki nie wczytasz listy ponownie. Indeksu ta adnotacja nie tworzy.',
    38: 'Bez ORDER BY baza może zwrócić wiersze w dowolnej kolejności, a typ listy w Javie tego nie zmieni. Kolejność trzeba więc gdzieś zapisać. Pomoże @OrderColumn albo własne pole position.',
    39: 'Bez tego books.add na nowym obiekcie zgłosi NullPointerException. Przy odczycie z bazy Hibernate i tak wstawi swoją listę. Pusta lista jest też wygodniejsza niż sprawdzanie null.',
    40: 'Dlatego Hibernate wie o zmianach na liście i może wczytać ją później. Z tego samego powodu pole deklaruj jako List, a nie ArrayList, bo inaczej przypisanie się nie uda.',
    41: 'Biblioteka JSON idzie za każdym polem: albo krąży bez końca, albo trafia na niewczytaną listę. Zamiast encji zwróć rekord, w którym jest imię i lista tytułów. Sam wybierzesz, co widać.',
    42: 'Lista w toString wysyła zapytanie, a razem z Book tworzy pętlę. Nawet books.size() wczytuje wszystko. Zwykłe pole jest zawsze gotowe, także po zamknięciu sesji.',
    43: 'Indeks dostaje sam klucz główny i kolumny z UNIQUE. Bez indeksu szukanie pracowników działu i usuwanie działu czytają całą tabelę. Najlepiej dodać go w tej samej migracji co klucz.',
    44: 'optional = false dodało NOT NULL do kolumny department_id, więc baza odrzuca wiersz bez działu i transakcja się cofa. Pustego działu nikt nie utworzy. Do tego służy zapisanie reguły w mapowaniu.',
    45: 'Klucz obcy chroni przed pracownikiem wskazującym na nieistniejący dział. Hibernate niczego sam nie zeruje. Najpierw przenieś pracowników, a potem usuń pusty dział.',
    46: 'W dziale 1 są Ala i Olek. Warunek na numerze działu używa kolumny department_id, bez złączenia i bez wczytywania pracowników. Tak licz zawsze, gdy potrzebujesz samej liczby.',
    47: 'Jedno polecenie dla tysięcy wierszy zamiast tysięcy UPDATE. Pamiętaj, że obiekty w sesji o nim nie wiedzą, więc wykonaj je na początku albo wywołaj potem clear.',
    48: 'Klucz obcy potrzebuje numeru autora, a nowy obiekt go nie ma. Zapisz autora wcześniej. Kaskady z książki na autora raczej nie dodawaj, bo ALL obejmuje też usuwanie.',
    49: 'Kaskada ma iść od całości do części. Autor może mieć inne książki, więc usunięcie jednej nie może go skasować. W najlepszym razie zatrzymałby cię klucz obcy, w najgorszym zniknęłoby więcej danych.',
    50: 'Listy nie da się wczytać częściowo. Jedno size() pobrałoby milion wierszy, a @BatchSize dotyczy liczby list, nie ich długości. Zapytanie o zamówienia sklepu pozwala dodać sortowanie i limit.',
    51: 'Jest najprostsza i najtańsza: jest klucz, nie ma czego synchronizować. Listę dodasz bez zmiany bazy, gdy zobaczysz, że jest potrzebna. Usunięcie zbędnej listy z dużego programu jest trudniejsze.',
    52: 'Wiersz jest w bazie, ale lista w pamięci o nim nie wie, bo wczytano ją wcześniej. Hibernate nie dopisze go za ciebie. Dlatego używaj addBook, które zmienia obie strony.',
    53: 'refresh pobiera stan z bazy, w tym nową listę. find oddałoby ten sam obiekt z pamięci, a size() starą liczbę. Lepiej jednak od razu ustawić obie strony i nie potrzebować odświeżania.',
    54: 'Test widzi listę z pamięci, a w niej książka jest, więc wynik się zgadza. Wiersz w bazie zostaje jednak bez autora. Wynik czytaj zawsze w nowej sesji.',
    55: 'To dwa różne wiersze w tabeli book, więc nikt nikomu nic nie nadpisuje. Gdyby autor trzymał listę w jednej kolumnie, druga zmiana skasowałaby pierwszą. To zaleta klucza po stronie „wiele”.',
    56: 'Obie transakcje zobaczą 9 osób i obie uznają, że jest miejsce. READ COMMITTED temu nie zapobiega. Zablokuj wiersz działu przed liczeniem albo trzymaj licznik z regułą CHECK.',
    57: 'Baza czyta order jako początek ORDER BY i zgłasza błąd składni. Nazwij encję Purchase albo użyj @Table(name = "orders"). Podobne kłopoty sprawiają user i group.',
    58: 'Faktura musi pokazywać cenę z dnia zakupu, a cennik żyje dalej. Bez kopii każda podwyżka zmieniałaby stare sumy. Powtórzenie jest tu celowe, bo to dwie różne informacje.',
    59: 'Najpierw wczyta pozycje, potem usunie każdą osobno, a na końcu zamówienie: 500 + 1. JDBC może wysłać je paczkami, ale to nadal osobne polecenia. Dla dużych zbiorów użyj delete w HQL.',
    60: 'Polecenia HQL idą wprost do bazy i nie używają kaskad ani encji. Zostałyby książki bez autora, więc klucz obcy protestuje. Usuń najpierw książki, a potem autora.',
    61: 'Baza usunie dzieci jednym poleceniem, także przy ręcznym DELETE, ale @PreRemove i pamięć podręczna o tym nie wiedzą. Hibernate wczytuje i usuwa po kolei: wolniej, za to z pełną wiedzą.',
    62: 'Książka porównuje autora, autor swoje książki, i tak w kółko, a po drodze lista wysyła zapytania. Porównuj prosty, unikalny klucz, np. ISBN. Relacji w equals po prostu nie używaj.',
    63: 'Element trafił do przegródki dla id = null, a po zapisie jego skrót jest inny, więc contains szuka gdzie indziej. Użyj stałego klucza, np. ISBN, albo stałego hashCode.',
    64: '20 autorów to 1 + 2 zapytania zamiast 21, bo Hibernate pyta o listy dziesięciu naraz. Nie trzeba zmieniać HQL. Każda lista nadal wczytuje się w całości.',
    65: 'HQL pobiera książki, a potem Hibernate dotrzymuje obietnicy EAGER i dobiera autorów osobno: 1 + 100. LAZY usuwa zbędne pytania, a join fetch pobiera autorów, gdy są potrzebni.',
    66: 'Każdego autora sesja wczytuje raz i trzyma w pamięci: 1 + 5. Dlatego na danych testowych z kilkoma autorami problem wydaje się mały. Na prawdziwych danych liczba rośnie z liczbą autorów.',
    67: 'Jedno zapytanie i dwie kolumny, do rekordu. Pozostałe sposoby tworzą całe encje i wysyłają po jednym zapytaniu na autora lub książkę. Dla ekranu tylko do czytania encje są zbędne.',
    68: 'Zwykłe join, także z fetch, ukryłoby książki bez autora, a nikt nie dostałby błędu. left join zostawia je z pustym autorem. Dlatego przy relacji opcjonalnej zawsze myśl o left.',
    69: '@Column jest dla zwykłych pól, a @JoinColumn dla relacji, bo opisuje kolumnę klucza. mappedBy podaje nazwę pola Javy po drugiej stronie, a @Table nazwę całej tabeli.',
    70: 'Klucz obcy prowadzi do tej samej tabeli, a poziomów może być dowolnie wiele. Główny komentarz ma parent równe null, więc relacja musi być opcjonalna. @OneToOne pozwoliłoby na jedną odpowiedź.',
    71: 'Pytasz o dzieci każdego węzła osobno, więc 300 kategorii to około 300 zapytań. Pobierz wszystkie kategorie naraz i ułóż drzewo w pamięci albo użyj WITH RECURSIVE.',
    72: 'Nikt z zewnątrz nie doda książki bez ustawienia autora, bo add na takiej liście zgłosi wyjątek. Hibernate nadal śledzi pole books w środku. Liczba zapytań się nie zmienia.',
    73: 'Inaczej w pamięci będzie na dwóch listach, choć w bazie ma jednego autora. Uwaga na orphanRemoval: wyjęcie z listy oznacza wtedy usunięcie, więc takiej książki nie przeniesiesz tą drogą.',
    74: 'Kilku autorów i wiele książek to relacja w obie strony, więc potrzebna jest tabela pośrednia. Kopie książki rozjechałyby się przy pierwszej poprawce. To temat następnej lekcji.',
    75: 'Skoro nie ma settera, nikt nie przepnie pozycji przez pomyłkę, a bez zamówienia nie da się jej utworzyć. Możesz też dodać @JoinColumn(updatable = false), wtedy Hibernate pominie taką zmianę.',
    76: 'Lista jest tu właścicielem relacji, więc Hibernate najpierw odpina wiersz, a potem go usuwa. mappedBy przenosi odpowiedzialność do książki i zostaje sam DELETE.',
    77: 'Klucz miał być dopisany dopiero drugim poleceniem, a baza sprawdza NOT NULL już przy pierwszym. Dodaj @ManyToOne w Book, wtedy numer autora będzie w samym INSERT.',
    78: 'Mówisz „usuń”, a kaskada z listy mówi „zapisz”, więc Hibernate zgłasza sprzeczność zamiast wybierać. Użyj author.removeBook(book): obie strony będą się zgadzać.',
    79: 'Prawo każe przechowywać faktury przez lata, a dane osobowe usunąć, gdy nie są potrzebne. Kaskada skasowałaby dokumenty. Zamówienie może wskazywać na konto bez imienia i adresu.',
    80: 'Po pierwszym razie lista jest już w pamięci i kolejne wywołania jej używają. Działa to do końca sesji albo do clear. Skutek uboczny: nie zobaczysz książek dodanych później przez innych.',
    81: 'Pytaj o Book z warunkiem na autora. Nie ma tu join fetch listy, więc limit działa w bazie i przychodzą trzy wiersze. subList skróciłby listę dopiero po wczytaniu całości.',
    82: 'Trzeba pilnować obu stron, a ktoś wreszcie wywoła size() na tysiącach wierszy. Tabela i zwykły odczyt się nie zmieniają. Zapytanie po stronie @ManyToOne daje te same dane i pozwala dodać limit.',
    83: 'Co 50 wierszy flush i clear, żeby sesja nie rosła. Po clear ustaw autora przez getReference, bo stary obiekt jest już odłączony. Lista z 10 000 obiektów niepotrzebnie zajęłaby pamięć.',
    84: 'mappedBy mówi „kluczem zajmuje się druga strona”, a @JoinColumn „zajmuję się nim ja”. Te dwa zapisy się wykluczają i Hibernate zgłosi błąd przy starcie. Klucz opisz w Book.',
    85: 'Dodaj skutek: zmiana samej listy nie zapisze author_id. „Właściciel” to pojęcie techniczne: oznacza stronę z kolumną, a nie ważniejszą osobę. Kaskada nie ma tu nic do rzeczy.',
    86: 'Podaj przykład z author.books w pętli i rozwiązanie left join fetch. Dodaj, jak go wykrywasz: licznikiem zapytań w teście lub logiem. Nazwa „1+N” byłaby nawet czytelniejsza.',
    87: 'CascadeType.REMOVE działa dopiero, gdy usuwasz całość. Podaj przykład: pozycja wyjęta z zamówienia ma zniknąć, ale pracownik wyjęty z działu już nie. Klucz zerują tylko relacje bez tych ustawień.',
    88: 'Decyzję o pobraniu autora podejmujesz wtedy w konkretnym zapytaniu, przez join fetch. Odwrotnie się nie da: EAGER nie wyłączysz. Kolumna z kluczem istnieje w obu wypadkach.',
    89: 'Samo add nie ustawi book.author, więc książka zapisze się bez autora. Kaskada tego nie naprawi. Sprawdź przy okazji, czy test czyta wynik w nowej sesji, bo inaczej błąd przejdzie.',
    90: 'EAGER z encji nie da się wyłączyć w pojedynczym zapytaniu, więc zapłaci za nie każdy ekran z autorem. Zaproponuj LAZY i join fetch tam, gdzie książki naprawdę są pokazywane.',
    91: 'Zwykłe join zostawia tylko pary autor–książka, a Ela nie ma żadnej. left join zachowa ją z pustą listą. distinct usuwa powtórki, ale brakujących osób nie przywróci.',
    92: 'Baza zwraca dla Ali dwa wiersze, ale Hibernate 6 sam składa je w jednego autora z dwiema książkami. W wersji 5 trzeba było dopisać distinct. Liczba wierszy w SQL jest nadal większa.',
    93: 'Hibernate 6 usuwa powtórki sam, w pamięci. distinct nie szkodzi wynikowi, ale każe bazie zrobić dodatkową pracę, zwykle sortowanie. Przy przejściu z wersji 5 możesz go usunąć.',
    94: 'Kolumna nazwie się writer_id, chyba że podasz @JoinColumn(name = "author_id"). mappedBy i HQL to zwykły tekst, więc IDE może go nie poprawić. Błędne mappedBy zatrzyma program przy starcie.',
    95: '@Transactional na teście trzyma sesję aż do sprawdzenia wyniku, więc leniwa lista zawsze się doczyta. W aplikacji transakcja kończy się w serwisie. Sprawdź wynik poza transakcją.',
    96: 'Lista to tylko pole w Javie, a dane są w tabeli book. Dodanie jej do istniejącej klasy nie wymaga więc migracji. Kolumnę tworzy dopiero @ManyToOne po drugiej stronie.',
    97: 'Np. written z mappedBy = "author" i reviewed z mappedBy = "reviewer". W tabeli book są dwa osobne klucze obce, więc każda lista musi wiedzieć, o który pytać.',
    98: 'getPrepareStatementCount() ma być takie samo dla 2 i dla 20 autorów. Czas zależy od komputera, a wynik z N+1 jest poprawny, tylko drogi. Dlatego brak błędów niczego nie dowodzi.',
    99: 'Zapamiętaj tę różnicę, bo kosztuje najwięcej zapytań. Pozostałe zdania to najczęstsze pomyłki: klucz jest w tabeli „wiele”, sama lista nie zapisuje autora, a orphanRemoval usuwa zamiast przenosić.',
    100: 'Te dwie zasady chronią przed zgubionym autorem i setkami zapytań. EAGER nie leczy N+1, tylko przenosi go do każdego ekranu. Listę dodawaj tam, gdzie są prawdziwe części całości.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kiedy idzie zapytanie i kto zapisuje klucz', t: 'Mamy trzech autorów po dwie książki. Po każdym kroku wypisujemy, ile zapytań poszło do bazy.\n\n1. **Sam autor.** Jedno zapytanie. Książek jeszcze nie ma w pamięci.\n2. **`books.size()`.** Drugie zapytanie. Lista wczytała się w całości, choć chcieliśmy tylko liczby.\n3. **`select count`.** Jedno zapytanie i żadnej książki w pamięci.\n4. **Pętla po autorach.** Jedno zapytanie po autorów i trzy po książki. To problem N+1.\n5. **`left join fetch`.** Znów jedno.\n6. **Dodanie tylko do listy.** Książka jest w bazie, ale nie ma autora. Nowa sesja nie widzi jej na liście.\n\nLiczby nie zależą od szybkości komputera. Dlatego w testach sprawdza się liczbę zapytań, a nie czas.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Author {
    @Id Integer id;
    @OneToMany(mappedBy = "author", cascade = CascadeType.ALL) List<Book> books = new ArrayList<>();

    Author() { }
    Author(Integer id) { this.id = id; }
}

@Entity
class Book {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    @ManyToOne(fetch = FetchType.LAZY) Author author;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long queries(SessionFactory factory, java.util.function.Consumer<org.hibernate.Session> work) {
    factory.getStatistics().clear();
    factory.inSession(work);
    return factory.getStatistics().getPrepareStatementCount();
}

SessionFactory factory = factory(Author.class, Book.class);
factory.inTransaction(session -> {
    for (int i = 1; i <= 3; i++) {
        Author author = new Author(i);
        for (int j = 0; j < 2; j++) {
            Book book = new Book();
            book.author = author;
            author.books.add(book);
        }
        session.persist(author);
    }
});

System.out.println("1. find: " + queries(factory, s -> s.find(Author.class, 1)));
System.out.println("2. find i size: " + queries(factory, s -> s.find(Author.class, 1).books.size()));
System.out.println("3. select count: " + queries(factory, s -> s.createSelectionQuery("select count(b) from Book b where b.author.id = 1", Long.class).getSingleResult()));
System.out.println("4. petla: " + queries(factory, s -> {
    for (Author author : s.createSelectionQuery("from Author", Author.class).getResultList()) author.books.size();
}));
System.out.println("5. join fetch: " + queries(factory, s -> {
    for (Author author : s.createSelectionQuery("from Author a left join fetch a.books", Author.class).getResultList()) author.books.size();
}));

factory.inTransaction(session -> session.find(Author.class, 1).books.add(new Book()));          // tylko lista
factory.inSession(session -> System.out.println("6. ksiazek razem: " + session.createSelectionQuery("select count(*) from Book", Long.class).getSingleResult()
        + ", u autora 1: " + session.find(Author.class, 1).books.size()));
factory.close();
// Wynik:
// 1. find: 1
// 2. find i size: 2
// 3. select count: 1
// 4. petla: 4
// 5. join fetch: 1
// 6. ksiazek razem: 7, u autora 1: 2`,
    grafika: { plik: 'czynnosc-zapytania', svg: ['tabele', { title: 'Co robisz z listą i ile to kosztuje?', alt: 'Tabela sześciu czynności na relacji autor i książki z liczbą zapytań: znalezienie autora 1, policzenie przez size 2, policzenie przez count 1, pętla po trzech autorach 4, join fetch 1, dodanie książki przez addBook 2 polecenia.', note: 'Czerwony wiersz rośnie razem z liczbą autorów. Pozostałe stoją w miejscu.', tables: [{ name: 'Trzech autorów po dwie książki', cols: ['czynność', 'zapytań', 'co trafia do pamięci'], rows: [['find(Author)', '1', 'autor'], ['books.size()', '2', 'autor i wszystkie książki'], ['select count(b)', '1', 'jedna liczba'], ['pętla po autorach', '1 + 3', 'wszystko, po kawałku'], ['left join fetch', '1', 'wszystko naraz'], ['addBook i commit', '1 + INSERT', 'autor i nowa książka']], cell: { '0,1': 'ok', '1,1': 'host', '2,1': 'ok', '3,1': 'no', '4,1': 'ok', '5,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienie z pozycjami', t: 'Zamówienie jest całością, a pozycje jego częściami. Wszystko, co dzieje się z pozycjami, przechodzi przez metody zamówienia.\n\n1. **`add`** ustawia obie strony i zwraca `this`, więc wywołania można łączyć.\n2. **Jedno `persist`.** Pozycje zapisują się razem z zamówieniem.\n3. **`removeCheaperThan`** chodzi po **kopii** listy. Usuwanie z listy w trakcie jej przeglądania kończy się wyjątkiem albo pominięciem elementu.\n4. **Wyjęta pozycja znika z bazy** dzięki `orphanRemoval`.\n5. **`items()` zwraca listę tylko do odczytu.** Nikt z zewnątrz nie doda pozycji z pominięciem `add`.\n6. **`@OrderBy`** ustala kolejność przy odczycie. Bez niego baza może oddać wiersze w dowolnej.\n7. **Usunięcie zamówienia** zabiera wszystkie pozycje.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
@Table(name = "orders")
class Order {
    @Id Integer id;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("price desc")
    private List<Item> items = new ArrayList<>();

    Order() { }
    Order(Integer id) { this.id = id; }

    Order add(String name, int price) {
        Item item = new Item(name, price);
        items.add(item);
        item.order = this;                                      // to zapisze order_id
        return this;
    }
    void removeCheaperThan(int limit) {
        for (Item item : List.copyOf(items)) {
            if (item.price < limit) {
                items.remove(item);
                item.order = null;
            }
        }
    }
    List<Item> items() { return Collections.unmodifiableList(items); }
    int total() { return items.stream().mapToInt(item -> item.price).sum(); }
}

@Entity
class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    String name;
    int price;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Order order;

    Item() { }
    Item(String name, int price) { this.name = name; this.price = price; }
    @Override public String toString() { return name + " " + price; }      // bez order: nie ma petli
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void show(SessionFactory factory, String title) {
    factory.inSession(session -> {
        Order order = session.find(Order.class, 1);
        System.out.println(title + (order == null ? "brak" : order.items() + " = " + order.total()) + ", wierszy "
                + session.createSelectionQuery("select count(*) from Item", Long.class).getSingleResult());
    });
}

SessionFactory factory = factory(Order.class, Item.class);
factory.inTransaction(session -> session.persist(new Order(1).add("lyzka", 5).add("kubek", 20).add("widelec", 6)));
show(factory, "nowe: ");

factory.inTransaction(session -> {
    Order order = session.find(Order.class, 1);
    order.removeCheaperThan(10);
    order.add("dzbanek", 60);
});
show(factory, "po zmianie: ");

factory.inSession(session -> {
    try {
        session.find(Order.class, 1).items().add(new Item("obok", 1));
    } catch (UnsupportedOperationException e) {
        System.out.println("pozycje dodasz tylko przez add");
    }
});
factory.inTransaction(session -> session.remove(session.find(Order.class, 1)));
show(factory, "usuniete: ");
factory.close();
// Wynik:
// nowe: [kubek 20, widelec 6, lyzka 5] = 31, wierszy 3
// po zmianie: [dzbanek 60, kubek 20] = 80, wierszy 2
// pozycje dodasz tylko przez add
// usuniete: brak, wierszy 0` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Książka jest w bazie, ale bez autora.** Dodano ją tylko do listy. Ustaw `book.author`.\n- **Powstała tabela `author_book`.** Przy `@OneToMany` brakuje `mappedBy`.\n- **`LazyInitializationException`.** Lista czytana po zamknięciu sesji. Pobierz ją przez `join fetch`.\n- **W logu jest sto takich samych zapytań.** Lista czytana w pętli po rodzicach.\n- **`ConcurrentModificationException`.** Usuwasz z listy, po której właśnie idziesz.\n- **Autorzy bez książek zniknęli z ekranu.** Jest `join fetch` bez `left`.\n- **Usunięta książka wraca.** Została na wczytanej liście i kaskada zapisała ją z powrotem.\n- **Usuwanie autora trwa bardzo długo w PostgreSQL.** Brakuje indeksu na `author_id`.' },
];
