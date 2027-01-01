// 12/21 Natywny SQL: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Czasem HQL nie wystarcza: baza ma świetną funkcję, której on nie zna, albo ktoś daje ci gotowe zapytanie SQL. Hibernate pozwala wysłać je **bez zmian** i nadal odebrać obiekty lub rekordy.\n\nPo tej lekcji będziesz umieć:\n\n- wysłać własny SQL i odebrać encje, rekordy albo jedną liczbę,\n- zadbać, by zapytanie widziało najnowsze zmiany,\n- bezpiecznie podać wartości od użytkownika,\n- ocenić, czy natywny SQL jest w ogóle potrzebny.' },
    2: { t: 'To zwykły SQL wysłany przez `createNativeQuery`. Piszesz nazwy **tabel i kolumn**, a nie klas i pól.\n\nNadal masz parametry, transakcję i zamianę wierszy na obiekty. To więcej niż w czystym JDBC. Tracisz sprawdzanie zapytania przez Hibernate i łatwą zmianę bazy. Gdy zmienisz nazwę kolumny, każde takie zapytanie poprawisz ręcznie.' },
    3: { t: 'HQL to rozmowa przez tłumacza: mówisz jednym językiem, a on dopasuje się do każdej bazy.\n\nNatywny SQL to rozmowa **wprost**. Powiesz wszystko, także miejscowym slangiem. Ale w innym kraju, czyli w innej bazie, mogą cię nie zrozumieć.\n\nTłumacz robi coś jeszcze: poprawia błędy, zanim odezwiesz się do rozmówcy. Bez niego pomyłkę usłyszy od razu baza.' },
    4: { t: 'Tekst HQL Hibernate rozumie i sprawdza. Natywny SQL tylko przekazuje. Nie wie więc, jakich tabel dotyczy, i nie dopisze do niego żadnych warunków, np. pomijania wierszy z `@SoftDelete`:' },
    5: { t: 'Zapytanie musi zwrócić **wszystkie** kolumny encji. Dostajesz zwykłe, pilnowane obiekty: zmiana pola zapisze się przy `commit`, a relacje `LAZY` doczytają się przy użyciu. Do dwóch kolumn użyj rekordu:' },
    6: { t: 'Podaj klasę rekordu. Kolumny trafią do pól **po kolei**, więc pilnuj kolejności. Przy różnych typach pomyłka da wyjątek, ale dwa teksty zamienią się miejscami po cichu. Wypisuj też kolumny zamiast `select *`, bo ich liczba musi pasować do rekordu:' },
    7: { t: '1. Hibernate zamienia `:min` na `?`. Reszty tekstu nie rusza.\n2. Baza sprawdza i wykonuje zapytanie.\n3. Hibernate zamienia wiersze na podany typ.\n4. Jeśli typem jest encja, a obiekt o tym numerze już jest w sesji, dostajesz **tamten obiekt**, ze starymi wartościami.\n\nBrakuje tu kroku, który zna HQL: sprawdzenia nazw przed wysłaniem. Dlatego każde natywne zapytanie potrzebuje testu.' },
    8: { t: 'Od Hibernate 6 HQL zna `rank() over`, `union`, `limit` i proste `with`. Starsze poradniki mówią inaczej, bo Hibernate 5 tego nie umiał. Zanim przejdziesz na SQL, sprawdź jeszcze `function(…)`. Reszta zapytania nadal używa wtedy klas i pól:' },
    9: { t: 'Raporty od analityka, `insert … on conflict` w PostgreSQL, wyszukiwanie pełnotekstowe, praca na JSON-ie w bazie.\n\nW Spring Data piszesz `@Query(value = "…", nativeQuery = true)`. Do stronicowania dodaj `countQuery`, a do zmian `@Modifying`.\n\nDługie zapytania trzymaj w bloku tekstowym albo w pliku `.sql`. Łatwo je wtedy skopiować do narzędzia bazy i sprawdzić planem `explain`.' },
    10: { t: '- Zapytanie może nie widzieć zmian, których Hibernate jeszcze nie wysłał. Wywołaj `flush()`.\n- Po natywnym `update` obiekty w sesji są stare. Wywołaj `clear()`. Kolumna `@Version` też nie wzrośnie sama.\n- `select *` z dwóch tabel ma dwie kolumny `id` i kończy się błędem.\n- `not in (:lista)` z pustą listą nie zwróci **nic**. W HQL zwróci wszystko.\n- Literówkę zobaczysz dopiero po uruchomieniu.' },
    11: { t: 'Natywny SQL sam nie chroni przed wstrzyknięciem. Tekst `x\' or \'1\'=\'1` pokaże wszystkie produkty. To luka bezpieczeństwa, a nie kwestia stylu:' },
    12: { t: 'Parametr chroni przed wstrzyknięciem, a `flush()` pokazuje bazie najnowsze zmiany. W Springu sesja zwykle zrobi `flush` sama, ale jawne wywołanie działa wszędzie:' },
    13: { t: 'Zwykłe filtrowanie, sortowanie, grupowanie: **HQL**.\n\nFunkcja jednej bazy, rekurencja po drzewie, gotowy raport: **natywny SQL**, najlepiej do rekordu. Dodaj test na **takiej samej bazie** jak w produkcji.\n\nSzybkość to rzadko dobry powód. HQL też staje się SQL-em, a ten sam SQL działa tak samo szybko. Najpierw zmierz obecne zapytanie i obejrzyj jego plan. Często wystarczy indeks albo `join fetch`.' },
    15: { t: '- Natywny SQL daje całą moc bazy, ale to ty pilnujesz nazw i świeżości danych.\n- Wartości podawaj parametrami.\n- Przed odczytem `flush()`, po masowej zmianie `clear()`.\n- Encja potrzebuje wszystkich kolumn, rekord tylko wybranych.\n- Zaczynaj od HQL i przechodź na SQL, gdy masz konkretny powód.' },
  },
  o: {
    1: { A: 'Zamienia HQL na SQL bazy', C: 'Sprawdza SQL przed wysłaniem', D: 'Wysyła SQL poza transakcją' },
    2: { A: 'Klas i pól', B: 'Klas i kolumn', C: 'Tabel i pól' },
    4: { A: 'Pozostałe pola będą null', B: 'Pusta lista bez wyjątku', D: 'Hibernate doczyta resztę osobno' },
    6: { A: 'Przy kompilacji', B: 'Przy starcie aplikacji', C: 'Przy tworzeniu zapytania' },
    7: { B: 'Przez podwojenie apostrofów', C: 'Przez usunięcie spacji i średników', D: 'Przez doklejenie w cudzysłowie' },
    10: { A: 'Encje z dwoma polami', B: 'Mapy: nazwa na wartość', C: 'Rekordy z nazwami kolumn' },
    13: { A: 'clear() przed zapytaniem', C: 'detach() zmienionego obiektu', D: 'Zapytanie w nowej sesji' },
    16: { A: 'Nie, bo Hibernate nie zna zapytania', B: 'Tak, ale tylko do odczytu', D: 'Nie, dopóki nie wywołasz merge' },
    17: { A: 'Tak, tak samo jak encja', C: 'Tak, do końca transakcji', D: 'Nie, ale można go dodać przez persist' },
    21: { A: 'Hibernate dopasuje je po nazwach', C: 'Oba pola będą null', D: 'Cena trafi do nazwy jako tekst' },
    22: { A: 'Zwraca encje zamiast rekordów', B: 'Wysyła mniej kolumn', C: 'Sprawdza SQL przy starcie' },
    23: { B: 'createNativeQuery(sql).getResultList()', C: 'createMutationQuery(sql).executeUpdate()', D: 'createNativeQuery(sql).setReadOnly(false)' },
    24: { A: 'Wykona się i zapisze od razu', B: 'Wykona się, ale zmiana przepadnie', D: 'Zwróci 0 zmienionych wierszy' },
    25: { A: 'Tak, w każdym zmienionym wierszu', C: 'Tak, przy najbliższym flush', D: 'Tak, jeśli encja jest w sesji' },
    26: { A: 'Wszystkie HQL ze złączeniami', B: 'Zapytania Criteria', C: 'Te, które mają parametry' },
    27: { B: 'Nie, potrzebny jest natywny SQL', C: 'Tak, ale tylko przez Criteria', D: 'Tak, ale liczy to w Javie' },
    28: { A: 'Liczenia w Javie po pobraniu', B: 'Dopisania @Formula do encji', D: 'Zwykłego JDBC w doWork' },
    29: { A: 'Do odczytu po numerze', C: 'Do sortowania po nazwie', D: 'Do count z warunkiem' },
    30: { A: 'Tak, bo omija sesję', B: 'Tak, bo nie ma tłumaczenia', C: 'Tak, bo baza zna go wcześniej' },
    31: { B: 'H2 nie wykonuje natywnych zapytań', C: 'W teście zabrakło commit', D: 'PostgreSQL wymaga nazw klas' },
    32: { A: '@NativeQuery(true) na encji', B: '@Query("sql: …")', D: '@Modifying(nativeQuery = true)' },
    33: { A: 'Nazwę tabeli', C: 'Typ wyniku', D: 'Rozmiar puli połączeń' },
    34: { A: 'Nic, zmieniasz tylko @Column', B: 'Nic, Hibernate zmieni teksty przy starcie', C: 'Jedną zmianę w ustawieniach' },
    35: { B: 'Będzie null', C: 'Wczyta się od razu, w tym zapytaniu', D: 'Zgłosi wyjątek o braku danych' },
    36: { A: 'select * i getter kategorii', B: 'find dla każdego wiersza', D: 'Dwa zapytania i łączenie w Javie' },
    37: { A: 'Nic, działa tylko dla HQL', C: 'Obcina gotową listę w Javie', D: 'Dopisuje zawsze słowo limit' },
    38: { A: 'Nic, zadziała mniejszy limit', B: 'Nic, zadziała limit z tekstu', C: 'Hibernate usunie limit z tekstu' },
    39: { B: 'PostgreSQL zabrania go w parametrach', C: 'Działa tylko dla liczb całkowitych', D: 'Hibernate zamienia je na cast' },
    40: { A: 'Tak, parametr może być nazwą', B: 'Tak, jeśli jest tekstem', D: 'Nie, trzeba dokleić ją w cudzysłowie' },
    41: { A: 'LocalDate' },
    42: { A: 'Wyjątek o złym typie', B: 'null', C: 'Zwróci Long mimo podanego typu' },
    43: { B: 'Para dwóch encji w jednym wierszu', C: 'Rekord tworzony z nazw kolumn', D: 'Tablica bez nazw kolumn' },
    44: { A: 'Tuple nie obsługuje złączeń', B: 'Brakuje kolumny z kluczem', D: 'Tuple wymaga tych samych typów' },
    45: { A: 'Baza szybciej go czyta', C: 'Chroni przed wstrzyknięciem', D: 'Hibernate wymaga go od wersji 6' },
    46: { A: 'Wykonanie zapytania kilka razy', B: 'Osobne zapytanie dla poziomu', C: 'Ponowienie zapytania po błędzie' },
    47: { B: 'Pominie powtórzone wiersze', C: 'Zgłosi błąd klucza obcego', D: 'Zatrzyma się po dwóch poziomach' },
    48: { A: 'update … returning', B: 'insert … select', D: 'select … for update i insert' },
    49: { A: 'Wysyła o jedno zapytanie więcej', C: 'find zgłasza wyjątek zamiast null', D: 'persist wymaga nowej sesji' },
    50: { A: 'Do uruchomienia kodu w tle', B: 'Do pracy poza transakcją', C: 'Do zapisu encji paczkami' },
    51: { B: 'Tak, zawsze po pracy', C: 'Tak, ale dopiero po commit', D: 'Tylko gdy wystąpi wyjątek' },
    52: { A: 'Produkty też znikną', B: 'Produkty dostaną null', D: 'Zadziała kaskada z encji' },
    53: { A: 'Tylko aktywne wiersze', C: 'Tylko „usunięte” wiersze', D: 'Wyjątek o brakującym warunku' },
    54: { A: 'Hibernate też dopisze warunek', B: 'Filtruje select, ale nie update', C: 'Zadziała filtr z sesji' },
    55: { B: 'Nic, wpisy odświeżą się same', C: 'Wywołam clear() na sesji', D: 'Wywołam flush() po update' },
    56: { A: 'Przepiszę je na Criteria', B: 'Podzielę je na wiele prostych', D: 'Rozbiję je na encje i pętle' },
    57: { A: 'W adnotacji nad encją', C: 'W tabeli w bazie', D: 'Sklejone w metodzie z kawałków' },
    58: { A: 'Nie, encja musi mieć tabelę', B: 'Tylko przez natywne zapytania', C: 'Tak, ale tylko z ddl-auto=create' },
    59: { B: 'Opis kolumn w wyniku', C: 'Wynik i liczbę wierszy', D: 'Błędy składni zapytania' },
    60: { A: 'Wersję sterownika w testach', B: 'Rozmiar puli połączeń', D: 'Wielkość liter w nazwach kolumn' },
    61: { A: 'getResultList() i pętla', C: 'Większą pamięć i getResultList()', D: 'Encje w trybie readOnly' },
    62: { A: 'Weźmie dwie pierwsze kolumny', B: 'Dopasuje kolumny po nazwach', C: 'Pominie zbędne kolumny' },
    63: { B: 'Nie, trzeba ją wypisać', C: 'Tak, ale nowe pole będzie null', D: 'Nie, dopóki nie zmienisz SQL' },
    64: { A: 'PostgreSQL sam dodaje podkreślenia', B: 'Spring tworzy dwie kolumny', D: 'Java 25 zmienia nazwy pól' },
    65: { A: 'Dokleić warunek razem z wartością', C: 'Zawsze podać parametr null', D: 'Wysłać dwa zapytania' },
    66: { A: 'Wszystkie, warunek znika', B: 'Te bez ceny', C: 'Wyjątek o pustym parametrze' },
    67: { B: 'Nie, ma własne połączenie', C: 'Tak, ale tylko odczyty', D: 'Nie, zatwierdza się od razu' },
    68: { A: 'Zostanie policzony zawsze', B: 'Zostanie policzony dwa razy', D: 'Zapytanie zgłosi wyjątek' },
    69: { A: 'Spring czyta dane z sesji', C: 'Spring zatwierdza każdą zmianę', D: 'Spring zamienia SQL na HQL' },
    70: { A: 'createMutationQuery', B: 'createNamedQuery', C: 'createSelectionQuery' },
    71: { B: 'Brak transakcji w procedurach', C: 'Brak parametrów wejściowych', D: 'Wolniejsze działanie bazy' },
    72: { A: 'Ręcznie, na każdym serwerze', B: 'Przez ddl-auto=update', D: 'W dokumencie z poleceniami' },
    73: { A: 'Mniej wierszy z bazy', C: 'Sesja pilnuje rekordu', D: 'Kolejność kolumn jest dowolna' },
    74: { A: 'Dobre, będzie szybciej', B: 'Dobre, baza dostaje gotowe polecenie', C: 'Dobre, encje nie będą pilnowane' },
    75: { B: 'Baza zapamiętuje dzięki niemu plan', C: 'Hibernate użyje go jako nazwy', D: 'Chroni zapytanie przed zmianą' },
    76: { A: 'Tak, ma mniej warstw', B: 'Tak, przy dużych tabelach', D: 'Tak, jeśli nie ma parametrów' },
    77: { A: 'Nigdy nie ma znaczenia', C: 'Nazwy zawsze muszą być małe', D: 'Decyduje nazwa klasy w Javie' },
    78: { A: 'Zadziała, baza zna kolumny', B: 'Baza posortuje wynik', C: 'Zwróci null w tej kolumnie' },
    79: { B: 'Nie, natywny SQL go omija', C: 'Tylko przy zapisie', D: 'Tylko z @SqlResultSetMapping' },
    80: { A: 'Zadziała tak samo jak w encji', B: 'Hibernate zgłosi wyjątek', D: 'Pole będzie null' },
    81: { A: 'select * i dwie klasy w tablicy', C: 'Tuple.class i rzutowanie', D: 'Dwa osobne zapytania' },
    82: { A: 'Częścią standardu SQL', B: 'Parametrem z listą kolumn', C: 'Zapisem JSON w PostgreSQL' },
    83: { B: 'Obiekt wczytany przed update', C: 'Że nie było wyjątku', D: 'Obiekt pobrany przez find w tej sesji' },
    84: { A: 'Brak średnika w tekście', B: 'Zły typ wyniku', D: 'Brak indeksu na kolumnie' },
    85: { A: 'Zawsze, bo jest szybszy', C: 'Gdy zapytanie ma złączenie', D: 'Gdy chcę uniknąć encji' },
    86: { A: 'Tak, Hibernate czyści tekst', B: 'Tak, od wersji 6', C: 'Nie, chroni tylko HQL' },
    87: { B: 'Obiekty odświeżą się przy flush', C: 'Sesja zostanie wyczyszczona', D: 'Nic, sesja wykryje zmianę' },
    88: { A: 'Na encję z @Immutable', B: 'Na Object[]', D: 'Na mapę z nazwami kolumn' },
    89: { A: 'Dodaj trim() do nazwy', C: 'Zamień apostrofy na cudzysłów', D: 'Dodaj setMaxResults' },
    90: { A: 'Czy raport ma order by', B: 'Czy jest clear() przed raportem', C: 'Czy find ma blokadę' },
    91: { B: 'Zostawię, są takie same', C: 'Przeniosę je do adnotacji', D: 'Zamienię je na trzy krótsze' },
    92: { A: 'Nie, Hibernate jej nie zna', B: 'Nie, można tylko po kluczu', D: 'Tak, ale po dodaniu pola' },
    93: { A: 'HQL z nazwą kolumny', C: 'refresh() na encji', D: 'session.find z grafem' },
    94: { A: 'Test z atrapą sesji', B: 'Test na H2 w trybie zgodności', C: 'Porównanie tekstu SQL' },
    95: { B: 'W każdym zapytaniu osobno', C: 'W nazwie kolumny', D: 'W bloku tekstowym z SQL' },
    96: { A: 'Nie, czas ustala tylko baza', B: 'Tak, przez setMaxResults', D: 'Tak, ale tylko dla update' },
    97: { A: 'Więcej połączeń w puli', C: 'Usunięcie indeksów', D: 'Raporty w trybie readOnly' },
    98: { C: 'select id do encji: reszta to null' },
    100: { A: 'Zaczynaj od SQL, HQL to dodatek', B: 'Unikaj natywnego SQL zawsze', D: 'Natywny SQL sam chroni przed atakiem' },
  },
  w: {
    1: 'Hibernate zamienia tylko parametry na ?. Reszta tekstu idzie bez zmian i bez sprawdzania. Transakcja jest ta sama, co przy innych poleceniach sesji.',
    2: 'Pole shelfCode to w bazie np. kolumna shelf_code. Baza nie zna twoich klas, a Hibernate tym razem niczego nie tłumaczy. Prawdziwe nazwy sprawdź w bazie albo w logu.',
    3: 'Long.class mówi, że wynik to jedna liczba, więc nie dostajesz listy ani tablicy. Encja nie jest tu potrzebna. Tak samo odbierzesz tekst przez String.class.',
    4: 'Encja potrzebuje wszystkich swoich kolumn, bo inaczej przy zapisie wpisałaby null w brakujące. Hibernate woli więc wyjątek. Do dwóch kolumn użyj rekordu.',
    5: 'W SQL liczy się nazwa kolumny, a nie pola w Javie. Wyjątek przychodzi z bazy, dopiero przy wykonaniu. W HQL byłoby odwrotnie: tam piszesz właśnie shelfCode.',
    6: 'Samo createNativeQuery tekstu nie sprawdza, inaczej niż HQL. Dlatego każde natywne zapytanie potrzebuje testu, który naprawdę je uruchomi, najlepiej na tej samej bazie.',
    7: 'Baza traktuje parametr jako zwykłą wartość, a nie kawałek polecenia. Ręczne czyszczenie tekstu zawsze coś przeoczy, a przy okazji zepsuje nazwy z apostrofem.',
    8: 'Doklejony tekst zmienił warunek w „zawsze prawda”. Hibernate nie widzi w tym nic złego, bo dostał poprawny SQL. Tą samą drogą da się odczytać też inne tabele.',
    9: 'Baza szuka produktu o dokładnie takiej dziwnej nazwie. Nie ma go. Ten sam tekst w poprzednim pytaniu pokazał wszystko, a różni je tylko sposób podania.',
    10: 'Trzeba pamiętać kolejność i rzutować: row[0], row[1]. Nazw kolumn w tablicy nie ma. Podaj klasę rekordu, a kompilator pomoże ci z typami.',
    11: 'Hibernate nie wie, o jaką tabelę pytasz, więc nie wysłał zmiany i baza ma nadal 5. W Springu zwykle wyśle. Ten sam kod może więc działać różnie w dwóch projektach.',
    12: 'Hibernate wie, że chodzi o produkty, więc najpierw wysłał ich zmiany. Zmiany innych encji zostawił na później. To dokładniejsze niż flush(), który wysyła wszystko.',
    13: 'clear() i detach() właśnie by te zmiany zgubiły, a nowa sesja ich nie zna. flush() wysyła SQL w tej samej transakcji, więc zapytanie je widzi, a rollback nadal działa.',
    14: 'Natywny update zmienił bazę, ale nie obiekt w sesji, bo Hibernate nie wie, czego dotyczył. Wywołaj refresh albo clear. To samo dzieje się przy masowym update w HQL.',
    15: 'Obiekt nr 1 był już w sesji, więc Hibernate oddał jego, ze starą ceną. Baza zwróciła 50, tylko wartość została pominięta. Przed ponownym odczytem wywołaj clear().',
    16: 'Nie ma znaczenia, czy przyszła z find, HQL czy SQL. Hibernate zna jej klasę i numer, więc zapamiętuje stan i porównuje go przy flush. Uważaj na zmiany „na chwilę”.',
    17: 'Do raportów to zaleta: mniej pamięci i brak przypadkowych zapisów. Rekord nie jest encją, więc persist go nie przyjmie. Do edycji wczytaj encję po numerze.',
    18: 'Obie tabele mają kolumnę id i Hibernate nie wie, która należy do produktu. Napisz select p.*. Dobrze, że jest wyjątek, bo zły numer byłby gorszy.',
    19: 'Kolumny pochodzą już tylko z Product, a zwykły join pominął chleb, bo nie ma kategorii. Gdy ma zostać na liście, użyj left join. Tu działają zwykłe reguły SQL.',
    20: 'Powstało not in (null), a tego nie spełnia żaden wiersz. HQL zwróciłby 3, bo umie obsłużyć pustą listę. Sprawdź listę w Javie, zanim wyślesz zapytanie.',
    21: 'Kolumny trafiają do rekordu po kolei, a nazwy nie mają znaczenia. Tu różne typy cię uratowały. Gdyby były równe, dane zamieniłyby się po cichu.',
    22: 'Kolejność w select przestaje mieć znaczenie, więc nie grozi cicha zamiana dwóch tekstów. Za to pisania jest więcej. Składni SQL ten opis nie sprawdza.',
    23: 'getResultList() dla update skończy się wyjątkiem, a createMutationQuery oczekuje HQL. Wynik to liczba zmienionych wierszy, więc od razu sprawdzisz, czy warunek był dobry.',
    24: 'Hibernate zgłasza TransactionRequiredException, tak samo jak przy HQL. Dzięki temu zmianę zawsze da się cofnąć. Użyj inTransaction albo @Transactional.',
    25: 'Dodaj version = version + 1, by inni wykryli zmianę. Inaczej ktoś ze starym obiektem zapisze go bez konfliktu i skasuje twoją poprawkę.',
    26: 'HQL i Criteria dopasują się same, bo SQL tworzy dialekt. W natywnym mogą się różnić funkcje, typy i składnia. Parametry nie sprawiają tu kłopotu.',
    27: 'Starsze poradniki mówią inaczej, bo Hibernate 5 tego nie umiał. Ranking liczy baza, a nie Java. Zanim przejdziesz na SQL, sprawdź więc dokumentację swojej wersji.',
    28: 'Reszta zapytania nadal używa klas i pól, a Hibernate sprawdza nazwy. Z bazą wiąże cię tylko ta jedna funkcja. Pobieranie wszystkiego do Javy byłoby najwolniejsze.',
    29: 'Pozostałe trzy rzeczy HQL robi krócej i bezpieczniej. Drzewo o nieznanej głębokości to inna sprawa: with recursive przejdzie je jednym zapytaniem, zamiast po jednym na poziom.',
    30: 'Taki sam SQL wykona się tak samo szybko, a tłumaczenie HQL trwa chwilę i jest zapamiętywane. Zysk daje dopiero lepsze zapytanie albo funkcja, której HQL nie ma.',
    31: 'H2 tylko udaje część zachowań innych baz. Testuj na tej samej bazie, np. w kontenerze Testcontainers. Przy samym HQL ten problem zdarza się dużo rzadziej.',
    32: 'Bez nativeQuery Spring potraktuje tekst jak JPQL i zgłosi błąd o nieznanej encji. Dla zmian dodaj jeszcze @Modifying jako osobną adnotację nad metodą.',
    33: 'Spring musi policzyć wszystkie wiersze, a przy złożonym SQL sam może zgadnąć źle, np. przy group by. Drugie, prostsze zapytanie często jest też szybsze.',
    34: 'HQL używa pól encji, więc zmiana @Column wystarczy. Teksty SQL trzeba wyszukać, a pominięte wyjdą dopiero w działającym programie. Dlatego trzymaj je w jednym miejscu.',
    35: 'Encja jest pełnoprawna, więc relacje działają jak zawsze. W pętli da to problem N+1, tak samo jak przy HQL. Do listy lepiej złącz tabele i odbierz rekord.',
    36: 'Jedno zapytanie i dokładnie te dane, których potrzebujesz. Getter kategorii doczytałby ją osobno dla każdej różnej. left zostawia też produkty bez kategorii.',
    37: 'W logu widać fetch next ? rows only. Nie musisz pamiętać składni każdej bazy, bo zna ją dialekt. Limit działa w bazie, więc nadmiarowe wiersze nie są przesyłane.',
    38: 'Hibernate nie czyta twojego tekstu, więc nie wie, że limit już tam jest. Wybierz jeden sposób, najlepiej setMaxResults, bo pasuje do każdej bazy.',
    39: 'W Hibernate 6 „::” działa, ale w starszych wersjach bywało brane za parametr. Najbezpieczniejszy zapis to cast(price as varchar), zrozumiały też dla innych baz.',
    40: 'order by ? sortuje po stałej wartości, czyli wcale, a H2 zgłosi nawet błąd. Doklejenie, nawet w cudzysłowie, otwiera drogę do ataku. Sprawdź nazwę na liście.',
    41: 'To dawny typ z JDBC, niewygodny w nowym kodzie. Podaj LocalDate.class albo pole LocalDate w rekordzie, a Hibernate zamieni wartość. W encji robi to zawsze sam.',
    42: 'Hibernate zamieni liczbę na podany typ. Long jest bezpieczniejszy dla bardzo dużych tabel, bo Integer kończy się na około dwóch miliardach.',
    43: 'Np. row.get("name"). Nie potrzebujesz własnego rekordu, więc przydaje się, gdy kolumny są znane dopiero w trakcie. Przy stałym zestawie rekord jest czytelniejszy.',
    44: 'Obie nazywają się name, więc jedna przykryje drugą i odczytasz złą wartość. Nadaj nazwy: p.name as product, c.name as category. Złączenia same w sobie nie przeszkadzają.',
    45: 'Łatwo też skopiować je do narzędzia bazy i sprawdzić. Znika problem brakujących spacji na końcu linii. Przed wstrzyknięciem nadal chronią tylko parametry.',
    46: 'Np. kategoria, jej podkategorie i kolejne poziomy, bez względu na głębokość. Bez tego trzeba wysłać osobne zapytanie na każdy poziom albo wczytać całą tabelę.',
    47: 'Baza chodzi w kółko: A, B, A, B… Klucz obcy na to pozwala, bo oba wiersze istnieją. Dodaj licznik poziomu i warunek, np. level < 20.',
    48: 'Baza robi to w jednym kroku, więc dwie osoby naraz nie wywołają błędu. Wymaga ograniczenia UNIQUE na podanej kolumnie. Inne bazy mają do tego np. merge.',
    49: 'Druga dostanie błąd unikalności, choć kod wygląda poprawnie. Między odczytem a zapisem mija chwila i to ona szkodzi. Polecenie bazy łączy oba kroki w jeden.',
    50: 'Dostajesz Connection, z którego sesja właśnie korzysta. Przydaje się dla bibliotek, które znają tylko JDBC. Nie zamykaj go sam i pamiętaj wcześniej o flush().',
    51: 'Zamknięte połączenie zepsułoby resztę transakcji, bo sesja nadal go używa. Zamykaj tylko własne Statement i ResultSet, najlepiej przez try-with-resources.',
    52: 'Kaskady Hibernate nie działają dla poleceń SQL, bo wykonuje je sama baza. Jeśli klucz ma ON DELETE CASCADE, wynik byłby inny. Najpierw usuń albo przenieś produkty.',
    53: 'Hibernate nie dopisuje warunków do twojego SQL, bo go nie czyta. Zrób to sam, inaczej klient zobaczy skasowane produkty. Tego błędu nie widać, gdy w testach nic nie usunięto.',
    54: 'Zapomniany warunek pokaże dane innej firmy. To poważny wyciek, a zapytanie nie zgłosi żadnego błędu. Dodaj test z danymi dwóch firm przy każdym natywnym zapytaniu.',
    55: 'Bez tego Hibernate dla pewności czyści pamięć wszystkich encji, bo nie wie, co zmienił SQL. clear() i flush() dotyczą tylko sesji, a nie pamięci wspólnej.',
    56: 'Działające, sprawdzone zapytanie nie musi stawać się HQL. Przepisywanie to ryzyko nowego błędu bez zysku. Test pilnuje, by zmiana tabel go nie zepsuła.',
    57: 'Ważne, by dało się je łatwo znaleźć i uruchomić osobno. Plik .sql ma też kolorowanie składni. Tekst sklejany z kawałków trudno skopiować do narzędzia bazy.',
    58: 'Skomplikowany SQL zostaje w bazie, a ty piszesz proste HQL. @Immutable mówi, że Hibernate ma niczego nie zapisywać. Sam widok utwórz w migracji.',
    59: 'Pierwszy krok, gdy zapytanie jest wolne. Pokaże, czy baza czyta całą tabelę i w jakiej kolejności łączy dane. Samego zapytania zwykły explain nie wykonuje.',
    60: 'Na 10 wierszach wszystko jest szybkie, a baza wybiera inny plan niż przy milionie. Pula połączeń nie przyspieszy jednego zapytania. Najczęściej brakuje indeksu.',
    61: 'getResultStream z fetchSize nie trzyma wszystkiego w pamięci. Zamknij strumień, bo zajmuje połączenie. Większa pamięć tylko odsunie awarię do następnego roku.',
    62: 'Wymień kolumny. select * zmienia też wynik, gdy ktoś doda kolumnę, więc działające dziś zapytanie może paść jutro. Przy encji gwiazdka jest za to wygodna.',
    63: 'Gdybyś wypisał kolumny ręcznie, trzeba by dopisać nową, a do tego czasu byłby wyjątek o braku kolumny. Przy rekordzie jest odwrotnie: tam gwiazdka szkodzi.',
    64: 'Spring zamienia createdAt na created_at, a sam Hibernate zostawia nazwę pola. Sprawdź prawdziwą nazwę w bazie, zanim napiszesz SQL, albo podaj ją w @Column.',
    65: 'Doklejasz tylko własny, stały tekst. Nigdy tekst użytkownika. Parametr null nie wyłączy warunku, tylko sprawi, że nie znajdzie się żaden wiersz.',
    66: 'Porównanie z null nigdy nie jest prawdą, więc nie przejdą nawet wiersze bez ceny. Użyj is null albo pomiń warunek. To samo zachowanie ma HQL.',
    67: 'Rollback cofnie oba, bo korzystają z jednego połączenia. Pamiętaj tylko o flush przed SQL, inaczej natywne polecenie wykona się przed zapisem obiektu.',
    68: 'INSERT jeszcze nie wyszedł, a Hibernate nie wie, że zapytanie dotyczy produktów. Przy IDENTITY wychodzi od razu, więc wynik byłby inny. Jawne flush() usuwa niepewność.',
    69: 'Standard JPA każe pokazać zapytaniom najnowsze zmiany, więc na wszelki wypadek wysyłane są wszystkie. Nie polegaj na tym przy zmienionym FlushMode. Jawne flush() jest pewne.',
    70: 'Podajesz nazwę procedury i jej parametry. Funkcję, która zwraca wartość, wywołasz też zwykłym select. Wcześniej wywołaj flush(), bo procedura czyta tylko bazę.',
    71: 'Bywa uzasadnione przy ogromnych danych, bo nic nie jedzie przez sieć. Trudniej jednak o testy i przegląd kodu. To decyzja całego zespołu, a nie jednej osoby.',
    72: 'Dzięki temu test, serwer i komputer kolegi mają to samo, a historia zmian jest w repozytorium. ddl-auto zajmuje się tabelami encji, a nie funkcjami.',
    73: 'row.price() mówi więcej niż (Integer) row[1]. Kompilator wychwyci zły typ przy użyciu. Kolejność kolumn w select nadal musi się zgadzać.',
    74: 'Tracisz sprawdzanie nazw i automatyczny flush, a nic nie zyskujesz. SQL wyjdzie prawie identyczny. Encje też będą pilnowane, tak samo jak z HQL.',
    75: 'Administrator od razu wie, która część aplikacji je wysłała. Na wynik i plan komentarz nie wpływa. Nie wklejaj do niego danych użytkownika.',
    76: 'Często wystarcza indeks albo join fetch. Bez pomiaru zapłacisz za trudniejszy kod i nie dowiesz się, czy było warto. Duża tabela to powód do EXPLAIN.',
    77: 'W PostgreSQL "Product" w cudzysłowie to inna nazwa niż product. Bez cudzysłowu baza sama zmienia litery, każda po swojemu. Najprościej używać małych liter i podkreśleń.',
    78: 'Baza spodziewa się po nim słowa by, a widzi from. Weź nazwę w cudzysłów albo, lepiej, nazwij kolumnę inaczej, np. order_number. Będzie mniej niespodzianek.',
    79: 'Hibernate zamienia kolumny na pola tak samo jak zawsze, bo zna mapowanie encji. Od ciebie dostaje tylko wiersze. Inaczej jest z rekordem, o którym mówi następne pytanie.',
    80: 'Np. „A” zamiast enuma ACTIVE. Rekord nie wie nic o encji ani o jej konwerterach. Zamień wartość w konstruktorze rekordu albo wybierz encję.',
    81: 'Klamry każą Hibernate nadać kolumnom różne nazwy, więc dwa id się nie pomylą. Dostaniesz tablicę z dwiema encjami w wierszu. Zwykłe select * zgłosiłoby wyjątek.',
    82: 'Dzięki temu dwie kolumny id się nie pomylą. To jeden z niewielu fragmentów natywnego SQL, które Hibernate jednak czyta. W narzędziu bazy takie zapytanie nie zadziała.',
    83: 'Obiekt sprzed update pokaże starą wartość, nawet gdy wszystko działa, a find odda ten sam obiekt z sesji. Sprawdź też wiersz, którego warunek nie miał ruszyć.',
    84: 'Narzędzie widzi tylko zatwierdzone dane i wpisałeś w nim wartość ręcznie. Włącz też log parametrów, by zobaczyć, co trafiło pod ?. Brak indeksu spowalnia, ale nie gubi wierszy.',
    85: 'Dodaj koszt: związanie z bazą, brak sprawdzania i potrzeba testu. Przykłady: rekurencja, on conflict, wyszukiwanie pełnotekstowe. Encji unikniesz też w HQL, przez rekord.',
    86: 'To samo dotyczy HQL i czystego JDBC. Żaden z nich nie czyści tekstu za ciebie. Dodaj, że nazw kolumn nie podasz parametrem, więc potrzebna jest lista dozwolonych.',
    87: 'Wspomnij też, że stary obiekt może nadpisać zmianę przy flush, bo UPDATE wysyła wszystkie kolumny. Sesja nie wykryje tego sama: porównuje obiekt tylko z własną kopią.',
    88: 'Raport to nie dane do edycji, więc nie potrzebuje encji ani jej kopii w pamięci. Rekord ma nazwy i typy, czego nie dają Object[] ani mapa.',
    89: 'To luka bezpieczeństwa, a nie kwestia stylu. Limit czy trim() niczego nie zmienią. Pokaż przykład: x\' or \'1\'=\'1 zwraca całą tabelę.',
    90: 'Bez niego raport może pokazać starą cenę. clear() byłoby jeszcze gorsze, bo zgubiłoby zmianę. W Springu kod zwykle zadziała, ale nie warto na tym polegać.',
    91: 'Zmiana kolumny to wtedy jedna poprawka, a test też wystarczy jeden. Trzy kopie z czasem zaczną się różnić i nikt nie będzie wiedział, która jest dobra.',
    92: 'To zaleta SQL: możesz użyć wszystkiego, co jest w tabeli. Hibernate dostaje już gotową kolejność. Ważne tylko, by w select były wszystkie kolumny encji.',
    93: 'HQL zna tylko pola encji, a natywny SQL całą tabelę. Encji nie musisz zmieniać. Jeśli kolumna jest potrzebna częściej, dodaj jednak pole, nawet tylko do odczytu.',
    94: 'Atrapa nie sprawdzi ani składni, ani wyniku, a H2 nie zna wszystkich funkcji PostgreSQL. Porównanie tekstu powie tylko, że ktoś go zmienił.',
    95: 'Zmiana stawki to wtedy jedno miejsce, a nie szukanie po tekstach SQL. Test może też podać inną wartość. Jeśli stawki zależą od daty, trzymaj je w tabeli.',
    96: 'Raport, który utknął, nie zajmie wtedy połączenia na godzinę, a użytkownik dostanie wyjątek. setMaxResults ogranicza wiersze, a nie czas. Limit warto ustawić też w bazie.',
    97: 'Zapytania raportowe nie spowalniają wtedy klientów. Kopia bywa o chwilę spóźniona, ale w raporcie to zwykle nie przeszkadza. Więcej połączeń tylko dołożyłoby pracy bazie.',
    98: 'Natywny SQL używa tabel, nie zmienia sesji i wymaga wszystkich kolumn encji. Kolejność w rekordzie jest ważna, bo nazw nikt nie porównuje.',
    99: 'Dlatego przypadkowa zmiana takiego obiektu trafi do bazy. Kompilator do SQL nie zagląda, HQL od wersji 6 zna funkcje okna, a parametry działają w obu językach.',
    100: 'A wtedy: parametry, flush, rekord i test na prawdziwej bazie. Natywny SQL nie jest zakazany, tylko kosztuje więcej pilnowania. Ochrony przed atakiem sam nie daje.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kto widzi najnowszą cenę?', t: 'Zmieniamy cenę kawy z 10 na 99 i w tej samej transakcji pytamy bazę na kilka sposobów.\n\n1. **Natywny SQL od razu po zmianie.** Widzi 10. Hibernate nie wie, jakiej tabeli dotyczy tekst, więc nie wysłał zmiany.\n2. **HQL.** Widzi 99, bo przed zapytaniem był `flush`.\n3. **`addSynchronizedEntityClass`.** Mówisz, której encji dotyczy SQL, i natywne zapytanie też widzi 50.\n4. **Natywny `update`.** W bazie jest 7, a obiekt w sesji nadal ma 50. Po `clear()` jest 7.\n5. **Pusta lista w `not in`.** Natywny SQL nie zwraca nic, HQL zwraca wszystko. Ten sam warunek, dwa różne wyniki.\n6. **Dwa teksty w złej kolejności.** Rekord dostaje kolumny po kolei. Nazwa i kategoria zamieniły się miejscami i nikt nie zgłosił błędu.\n\nW Springu punkt 1 zwykle działa, bo sesja JPA sama robi `flush`. Jawne `flush()` działa w obu światach.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Product {
    @Id Integer id;
    String name;
    String category;
    int price;

    Product() { }
    Product(Integer id, String name, String category, int price) { this.id = id; this.name = name; this.category = category; this.price = price; }
}

record Label(String name, String category) { }

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static final String SQL = "select price from Product where id = 1";

SessionFactory factory = factory(Product.class);
factory.inTransaction(session -> session.persist(new Product(1, "kawa", "napoje", 10)));

factory.inTransaction(session -> {
    Product coffee = session.find(Product.class, 1);
    coffee.price = 99;
    System.out.println("1. SQL: " + session.createNativeQuery(SQL, Integer.class).getSingleResult());
    System.out.println("2. HQL: " + session.createSelectionQuery("select price from Product where id = 1", Integer.class).getSingleResult());
    coffee.price = 50;
    System.out.println("3. SQL z podana encja: " + session.createNativeQuery(SQL, Integer.class).addSynchronizedEntityClass(Product.class).getSingleResult());
});

factory.inTransaction(session -> {
    Product coffee = session.find(Product.class, 1);
    session.createNativeMutationQuery("update Product set price = 7 where id = 1").executeUpdate();
    int before = session.find(Product.class, 1).price;
    session.clear();
    System.out.println("4. obiekt: " + before + ", po clear: " + session.find(Product.class, 1).price);
});

factory.inSession(session -> {
    int sql = session.createNativeQuery("select id from Product where id not in (:ids)", Integer.class).setParameterList("ids", List.of()).getResultList().size();
    int hql = session.createSelectionQuery("select id from Product where id not in (:ids)", Integer.class).setParameterList("ids", List.of()).getResultList().size();
    System.out.println("5. pusta lista: SQL " + sql + ", HQL " + hql);
    System.out.println("6. dobrze: " + session.createNativeQuery("select name, category from Product", Label.class).getSingleResult());
    System.out.println("   zle:    " + session.createNativeQuery("select category, name from Product", Label.class).getSingleResult());
});
factory.close();
// Wynik:
// 1. SQL: 10
// 2. HQL: 99
// 3. SQL z podana encja: 50
// 4. obiekt: 50, po clear: 7
// 5. pusta lista: SQL 0, HQL 1
// 6. dobrze: Label[name=kawa, category=napoje]
//    zle:    Label[name=napoje, category=kawa]`,
    grafika: { plik: 'kto-pilnuje', svg: ['tabele', { title: 'O co dba Hibernate, a o co ty?', alt: 'Porównanie HQL i natywnego SQL w sześciu sprawach: sprawdzenie nazw, wysłanie zmian przed zapytaniem, zmiana bazy, warunki dopisywane przez Hibernate, funkcje jednej bazy i ochrona przez parametry.', note: 'Czerwone pola to twoja praca: test, flush i przegląd przy zmianie bazy.', tables: [{ name: 'HQL i natywny SQL', cols: ['sprawa', 'HQL', 'natywny SQL'], rows: [['sprawdzenie nazw', 'Hibernate', 'dopiero baza'], ['flush przed odczytem', 'sam', 'wywołaj lub podaj encję'], ['zmiana bazy danych', 'zwykle nic', 'popraw zapytania'], ['@SoftDelete', 'dopisze warunek', 'dopisz ręcznie'], ['funkcje jednej bazy', 'część, function()', 'wszystkie'], ['parametry', 'chronią', 'chronią']], cell: { '0,1': 'ok', '0,2': 'no', '1,1': 'ok', '1,2': 'no', '2,1': 'ok', '2,2': 'no', '3,1': 'ok', '3,2': 'no', '4,1': 'host', '4,2': 'ok', '5,1': 'ok', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: drzewo kategorii', t: 'Kategorie tworzą drzewo: „Kuchnia” ma „Naczynia”, a te mają „Kubki”. Chcemy policzyć produkty w całej gałęzi. SQL umie to jednym zapytaniem z rekurencją.\n\n1. **`with recursive`.** Pierwsza część bierze korzeń gałęzi. Druga dokłada dzieci tych, które już są. Powtarza się, aż nie będzie nowych.\n2. **Kolumna `depth`** rośnie o jeden z każdym poziomem. Służy do wcięcia na ekranie.\n3. **Numer gałęzi jest parametrem**, tak samo jak w HQL.\n4. **Wynik trafia do rekordu.** Kolumny są wypisane w tej samej kolejności co pola.\n5. **`flush()`** na początku metody. Dzięki temu widać też produkt dodany chwilę wcześniej w tej samej transakcji.\n6. **Nieistniejąca gałąź** daje pustą listę, a nie wyjątek.\n\nBez rekurencji trzeba by pytać bazę osobno o każdy poziom albo wczytać całe drzewo do Javy.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Category {
    @Id Integer id;
    String name;
    @ManyToOne(fetch = FetchType.LAZY) Category parent;

    Category() { }
    Category(Integer id, String name, Category parent) { this.id = id; this.name = name; this.parent = parent; }
}

@Entity
class Product {
    @Id @GeneratedValue Integer id;
    String name;
    @ManyToOne(fetch = FetchType.LAZY) Category category;

    Product() { }
    Product(String name, Category category) { this.name = name; this.category = category; }
}

record Branch(Integer depth, String name, Long products) { }

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static List<Branch> branch(Session session, int rootId) {
    session.flush();
    return session.createNativeQuery("""
            with recursive tree(id, name, depth, path) as (
                select id, name, 0, cast(name as varchar(200)) from Category where id = :root
                union all
                select c.id, c.name, t.depth + 1, cast(t.path || '/' || c.name as varchar(200))
                from Category c join tree t on c.parent_id = t.id
            )
            select t.depth, t.name, count(p.id)
            from tree t left join Product p on p.category_id = t.id
            group by t.depth, t.name, t.path
            order by t.path""", Branch.class)
            .setParameter("root", rootId).getResultList();
}

SessionFactory factory = factory(Category.class, Product.class);
factory.inTransaction(session -> {
    Category kitchen = new Category(1, "Kuchnia", null), dishes = new Category(2, "Naczynia", kitchen);
    Category cups = new Category(3, "Kubki", dishes), garden = new Category(4, "Ogrod", null);
    for (Object entity : List.of(kitchen, dishes, cups, garden, new Product("kubek bialy", cups), new Product("kubek duzy", cups),
            new Product("talerz", dishes), new Product("lopata", garden))) session.persist(entity);
});

factory.inTransaction(session -> {
    session.persist(new Product("czajnik", session.find(Category.class, 1)));      // jeszcze niewyslany
    List<Branch> rows = branch(session, 1);
    for (Branch row : rows) System.out.println("  ".repeat(row.depth()) + "- " + row.name() + ": " + row.products());
    System.out.println("razem w galezi: " + rows.stream().mapToLong(Branch::products).sum());
    System.out.println("od Naczyn: " + branch(session, 2).size() + " kategorie, galaz 99: " + branch(session, 99));
});
factory.close();
// Wynik:
// - Kuchnia: 1
//   - Naczynia: 1
//     - Kubki: 2
// razem w galezi: 4
// od Naczyn: 2 kategorie, galaz 99: []` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Zapytanie nie widzi świeżej zmiany.** Brakuje `flush()` albo `addSynchronizedEntityClass`.\n- **Po natywnym `update` obiekt ma starą wartość.** Wywołaj `clear()` lub `refresh`.\n- **„Unable to find column position by name”.** Do encji potrzebne są wszystkie kolumny. Przy dwóch weź rekord.\n- **Błąd o powtórzonej kolumnie `id`.** `select *` z dwóch tabel. Wypisz kolumny.\n- **W rekordzie teksty są zamienione.** Kolumny idą po kolei, a nie po nazwach.\n- **Działa na H2, a w PostgreSQL błąd składni.** To funkcja jednej bazy. Testuj na tej samej co produkcja.\n- **Pojawiły się wiersze oznaczone jako usunięte.** Natywny SQL nie zna `@SoftDelete`.\n- **Dwukropek w SQL zgłasza brak parametru.** `::int` z PostgreSQL zapisz jako `cast(… as int)`.' },
];
