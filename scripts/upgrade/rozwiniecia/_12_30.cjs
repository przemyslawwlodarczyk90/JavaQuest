// 12/30 Dobre praktyki i mini-projekt: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Znasz już wszystkie części. Teraz złożysz z nich **bibliotekę**: autorzy, książki i wypożyczenia.\n\nPo tej lekcji będziesz umieć:\n\n- stosować pięć nawyków, które chronią przed większością kłopotów,\n- rozpoznać problem po objawie,\n- przyspieszać aplikację we właściwej kolejności,\n- wybrać między encją, rekordem a czystym SQL.' },
    2: { t: '1. Relacje **LAZY**, a potrzebne dane przez `join fetch`.\n2. Do wyświetlania **rekordy**, a nie encje.\n3. **Krótkie** transakcje.\n4. `@Version` tam, gdzie zmienia więcej osób.\n5. Zaglądaj do **SQL**, który powstaje.\n\nTo nie są zasady dla ozdoby. Każda chroni przed znaną awarią: setką zapytań, wyjątkiem poza sesją, brakiem połączeń, zgubioną zmianą i wolnym ekranem. Gdy wiesz, przed czym chroni nawyk, wiesz też, kiedy można go pominąć.' },
    3: { t: 'Znasz już sprzęgło, hamulec i lusterka. Teraz ruszasz w miasto i używasz ich **naraz**.\n\nLog SQL jest jak deska rozdzielcza: patrz na nią, zanim silnik zacznie dymić. Kierowca nie musi umieć zbudować silnika, ale musi rozumieć kontrolki.' },
    4: { t: 'Trzy tabele. Autor ma książki, a wypożyczenie wskazuje książkę. Relacje od strony „wiele” (`Book.author`, `Loan.book`) trzymają klucze obce i są leniwe:' },
    5: { t: 'Lista na stronie potrzebuje dwóch napisów, a nie całych encji. Jedno zapytanie i żadnych leniwych niespodzianek. Rekordów sesja nie śledzi, więc zajmują też mniej pamięci. Gdy użytkownik chce coś zmienić, wczytaj encję. Dla długich list dodaj stałą kolejność i limit, np. 20 wierszy na stronę:' },
    6: { t: 'Wczytaj, sprawdź, zmień. Resztę zrobi commit. Książka i wypożyczenie zmieniają się w **jednej** transakcji, więc nie da się zająć książki bez śladu, kto ją ma. Dwie osoby naraz rozdzieli `@Version` w klasie `Book`: druga dostanie wyjątek i komunikat, że książkę już ktoś wziął. E-mail z potwierdzeniem wyślij dopiero po commit:' },
    7: { t: '- Dużo podobnych SELECT: **N+1**.\n- Zmiana zniknęła bez błędu: obiekt był **odłączony** albo nie było transakcji.\n- `LazyInitializationException`: relacja czytana **po** zamknięciu sesji.\n- Czyjaś zmiana zginęła: brak **@Version**.\n- `NonUniqueObjectException` lub duplikaty: ręczne żonglowanie odłączonymi obiektami.\n\nNajgroźniejsze są objawy bez wyjątku. Zgubioną zmianę zauważy dopiero klient, dlatego sprawdzaj w teście, co naprawdę jest w bazie.' },
    8: { t: '1. Policz zapytania i usuń N+1.\n2. Pobieraj tylko potrzebne kolumny i strony.\n3. Dodaj indeksy, także na kluczach obcych.\n4. Przy masowym zapisie włącz porcje: `hibernate.jdbc.batch_size=50`. Działają z **sekwencją**, a przy `IDENTITY` Hibernate nie łączy INSERT.\n5. Pamięć drugiego poziomu na końcu, dla danych rzadko zmienianych.\n\nZmieniaj **jedną** rzecz naraz i mierz przed i po. Inaczej nie wiesz, co pomogło.' },
    9: { t: 'Możesz mieć **oba** w jednym projekcie:\n\n- Zapis i zmiana obiektów: Hibernate.\n- Duży raport: natywny SQL albo `JdbcClient`.\n- Zmiana tysięcy wierszy naraz: jedno `update`.\n- Mały skrypt: sam JDBC.\n\nPrzed czystym SQL wywołaj `flush`, a po masowym `update` zrób `clear`. Inaczej sesja i baza będą widzieć co innego. Żaden sposób nie jest zawsze lepszy: liczy się, czy zmieniasz obiekty, czy tylko liczysz.' },
    10: { t: '- `EAGER` na liście psuje **każde** zapytanie o autora, nie tylko to jedno.\n- W HQL `EAGER` nie daje JOIN, tylko dodatkowe SELECT.\n- Raport liczony w środku transakcji zajmuje połączenie z bazą.\n- Rekord z danymi jest bezpieczny po zamknięciu sesji, a encja z leniwą listą nie.\n- Test z jednym wierszem nie wykryje N+1.' },
    11: { t: 'Lista zawsze ładowana, brak wersji i wolna praca w transakcji. Osobno każdy wygląda niewinnie, a razem zatrzymają aplikację. Przy puli 10 połączeń wystarczy 10 takich raportów naraz:' },
    12: { t: 'Transakcja trwa milisekundy, a wolna praca odbywa się już bez niej. `left join fetch` pobiera książki od razu, więc po zamknięciu sesji lista nadal działa. Samo `join` pominęłoby autorów bez książek:' },
    13: { t: '1. Włącz log SQL i **policz** zapytania.\n2. Sprawdź, czy jest transakcja i czy obiekt jest w sesji.\n3. Przeczytaj **ostatnią** przyczynę wyjątku, a nie pierwszą.\n4. Zrób mały test z dwoma wierszami danych.\n5. Dopiero potem zmieniaj ustawienia.\n\nUstawienie znalezione w sieci często usuwa objaw, a problem przenosi w inne miejsce. Tak działa np. `EAGER` dodany z powodu leniwego wyjątku.' },
    14: { t: '- Hibernate pisze SQL za ciebie, ale to ty za niego odpowiadasz.\n- Encje są do zmian, rekordy do pokazywania.\n- Transakcja krótka, wolna praca poza nią.\n- Najpierw pomiar, potem poprawka.\n- Trzymaj się pięciu nawyków i zaglądaj do logu.\n\nNastępny krok to Spring Data JPA: te same encje, a mniej kodu wokół nich.' },
  },
  o: {
    1: { A: 'Rozmiar puli połączeń', C: 'Czy encje mają @Version', D: 'Pamięć drugiego poziomu' },
    2: { A: 'Zakleszczenie', B: 'Zgubiona zmiana', C: 'Porcja 50 poleceń JDBC' },
    5: { A: 'Wysyła mniej zapytań', C: 'Usuwa powtórzonych autorów', D: 'Wczytuje książki dopiero przy użyciu' },
    9: { A: 'Zmienić listę na EAGER', C: 'Złapać wyjątek i zwrócić pustą listę', D: 'Trzymać sesję otwartą do końca żądania' },
    10: { A: 'Encje Book z leniwym autorem', B: 'Encje Author z EAGER', C: 'Encje Book z join fetch' },
    11: { B: 'Zmienię pole rekordu i zapiszę go', C: 'Usunę książkę i dodam nową', D: 'Zmienię encję poza sesją' },
    12: { A: 'Tylko pamięć aplikacji', B: 'Nic, bo nie ma wtedy zapytań', D: 'Cała tabela książek' },
    13: { A: 'Na początku transakcji', C: 'W transakcji, przed commit', D: 'W @PrePersist wypożyczenia' },
    14: { A: '0, wystarczy flush', B: '2, po jednej na tabelę', C: '3, ze sprawdzeniem książki' },
    15: { B: 'EAGER na książce', C: '@Cacheable', D: 'Sprawdzenie available w Javie' },
    16: { A: 'select available, a potem update', B: 'update … where id = 1', D: 'insert into Loan, a potem sprawdzenie' },
    18: { A: 'Tylko ekran z listą książek', B: 'Tylko zapytania z join fetch', C: 'Tylko odczyt książek' },
    19: { B: 'Tak, zawsze', C: 'Tak, jeśli lista to Set', D: 'Nie, bo HQL ignoruje EAGER' },
    20: { A: 'LAZY', B: 'LAZY, ale tylko dla list', D: 'Zależny od bazy' },
    21: { A: '50 to za mała porcja', C: 'IDENTITY blokuje całą tabelę', D: 'Porcje działają tylko dla UPDATE' },
    22: { A: 'Połączeń z bazą', B: 'Numerów z sekwencji', C: 'Miejsca w puli wątków' },
    23: { B: 'Najpierw clear, potem flush', C: 'Obojętna', D: 'Wystarczy samo clear' },
    24: { A: 'Pętla po encjach w jednej transakcji', B: 'Pętla po encjach z porcjami', D: 'Rekordy i merge każdego z nich' },
    25: { A: 'Trzeba ponowić commit', C: 'Encje w sesji zapiszą się drugi raz', D: 'Trzeba przebudować indeksy' },
    26: { A: 'Encji i sumowania w pętli', B: 'Encji z relacjami EAGER', C: 'join fetch wszystkich 5 list' },
    27: { B: 'Nie, pobiorą się o połączenie', C: 'Tak, ale w osobnych bazach', D: 'Tak, ale tylko do odczytu' },
    28: { A: 'Hibernate z encją i relacjami', B: 'Hibernate z Envers', D: 'Spring Data JPA' },
    29: { A: 'update', C: 'create', D: 'create-drop' },
    30: { A: 'Zmiana danych w bazie', B: 'Zamiana LAZY na EAGER', C: 'Brak pól odziedziczonych w JSON' },
    31: { B: 'author.books.size()', C: 'join fetch i size()', D: 'EAGER i size()' },
    32: { A: 'Listę obciętą w Javie', B: '@BatchSize(size = 20)', D: 'Pamięć drugiego poziomu' },
    33: { A: 'Doda limit do SQL', C: 'Zwróci 10 książek, a nie autorów', D: 'Zgłosi błąd składni HQL' },
    34: { A: 'Wyśle dwa zapytania', B: 'Wczyta tylko pierwszą listę', C: 'Połączy listy bez powtórzeń' },
    35: { B: 'author_id wskazuje autora', C: 'Książka się nie zapisze nigdy', D: 'Powstanie tabela łącząca' },
    36: { A: 'Dodać EAGER do listy', B: 'Usunąć mappedBy', D: 'Zapisywać autora dwa razy' },
    37: { A: 'Usunięcie książki skasuje wypożyczenia', C: 'Wypożyczenie się nie usunie', D: 'Książka straci autora' },
    38: { A: 'Kompilację zapytań HQL', B: 'Typ kolumny w bazie', C: 'Zapis nowej wartości' },
    39: { B: 'UPDATE nie wymaga transakcji', C: 'DELETE omija klucze obce', D: 'Zwalnia się miejsce w tabeli' },
    40: { A: 'Wykrywanie zmian przez Hibernate', B: 'Odczyt encji przez find', D: 'Kolejność wierszy w zapytaniu' },
    41: { A: 'Nie tworzy konstruktora bez argumentów', C: 'Gettery wczytują całą tabelę', D: 'Settery omijają wykrywanie zmian' },
    42: { A: 'Wymaga go @Version', B: 'Wywołuje go persist', C: 'Ustawia wartości domyślne kolumn' },
    43: { B: 'Encje będą odłączone', C: 'Każda fabryka tworzy nową bazę', D: 'Nic, fabryka jest tania' },
    44: { A: 'Sesja zamknie się po pierwszym żądaniu', B: 'Wątki ustawią się w kolejce', D: 'Każdy wątek dostanie kopię danych' },
    45: { A: 'clear i ta sama sesja', C: 'flush i ta sama sesja', D: 'refresh wszystkich obiektów' },
    46: { A: 'Nad każdą metodą repozytorium', B: 'Nad kontrolerem', C: 'Nad encją' },
    47: { B: 'Powstanie druga transakcja', C: 'Transakcja będzie tylko do odczytu', D: 'Spring zgłosi wyjątek przy starcie' },
    48: { A: 'Zgubione zmiany', B: 'Brak indeksów', D: 'Błędy w migracjach' },
    49: { A: 'Sprawdzający wynik przy kilku wierszach', C: 'Liczący zapytania przy jednym autorze', D: 'Ze sztucznym repozytorium' },
    50: { A: 'Zapis i odczyt z bazy', B: 'Czy SQL jest poprawny', C: 'Czy kolumny mają dobre typy' },
    51: { B: 'Tylko szybkość', C: 'Tylko nazwy tabel', D: 'Nic, Hibernate wyrównuje różnice' },
    52: { A: 'Od razu, dla wszystkich encji', B: 'Dla dostępności książek', D: 'Dla wypożyczeń, bo jest ich dużo' },
    53: { A: '@Version', C: 'Statistics', D: 'Pole updatedAt' },
    54: { A: 'W bazie, przez not null', B: 'W encji, przed INSERT', C: 'W serwisie, po zapisie' },
    55: { B: 'Zakleszczenie', C: 'Dwa razy ta sama książka', D: 'Nic, transakcje to wykluczają' },
    56: { A: 'Tak, druga transakcja się cofnie', B: 'Tak, jeśli książka ma też @NotNull', D: 'Nie, bo @Version działa przy odczycie' },
    57: { A: 'Od pierwszej linii', C: 'Od linii z nazwą Springa', D: 'Od najdłuższej linii' },
    58: { A: 'Tabela Loan jest pusta', B: 'Sesja jest zamknięta', C: 'Tabela Loan jest zablokowana' },
    59: { B: 'Otworzyć transakcję', C: 'Dodać @Version', D: 'Wczytać leniwą relację' },
    60: { A: 'Zapytanie bez transakcji', B: 'Brak połączenia z bazą', D: 'Obiekt usunięty z bazy' },
    61: { A: '@BatchSize', C: 'join fetch', D: 'Pamięć sesji' },
    62: { A: 'Tak, razem z kluczem obcym', B: 'Tak, dla relacji LAZY', C: 'Nie, ale robi to PostgreSQL' },
    63: { B: 'Przez + w apostrofach', C: 'String.format', D: 'Po usunięciu apostrofów' },
    64: { A: 'Osobne zapytanie na każdy zestaw', B: 'Filtrowanie całej listy w Javie', D: 'Natywny SQL z doklejanym tekstem' },
    65: { A: 'Tak, bez merge nie ma UPDATE', C: 'Tak, jeśli encja ma @Version', D: 'Nie, wystarczy persist' },
    66: { A: 'Tak, book jest już w sesji', B: 'Tak, po flush', C: 'Tak, jeśli to ta sama transakcja' },
    67: { B: 'Tylko zmienione są sprawdzane', C: 'Osobny SELECT na każdą encję', D: 'Nic, sprawdza to baza' },
    68: { A: 'Blokuje wiersze przed zmianą', B: 'Włącza pamięć drugiego poziomu', D: 'Zamienia LAZY na join fetch' },
    69: { A: 'IDENTITY', C: 'Największy numer + 1', D: 'ISBN książki' },
    70: { A: 'Tekst nie może być kluczem', B: 'Hibernate wymaga liczby', C: 'Nie da się dodać indeksu' },
    71: { B: '21', C: '11', D: '2' },
    72: { A: '5', B: '100', D: '500' },
    73: { A: 'Około 0,05 s', C: 'Około 5 s', D: 'Około 1 ms' },
    74: { A: 'Nowe pola w encji', B: 'Nowe testy', C: 'Poprawki nazw klas' },
    75: { B: 'Reguły w repozytorium, zapytania w serwisie', C: 'Oba w serwisie', D: 'Zapytania w encji, reguły w kontrolerze' },
    76: { A: 'Nie, encja ma tylko gettery i settery', B: 'Nie, Hibernate nadpisze metodę', D: 'Tak, ale z @Transactional' },
    77: { A: 'Spring Data zastępuje Hibernate', C: 'Hibernate używa Spring Data', D: 'To dwie nazwy tego samego' },
    78: { A: 'Ty, w osobnym pliku', B: 'Baza, na podstawie nazwy', C: 'Kompilator, przy budowaniu' },
    79: { B: 'Od wszystkich tabel naraz', C: 'Od nowej bazy z ddl-auto=create', D: 'Od zamiany SQL na HQL w starym kodzie' },
    80: { A: 'update', B: 'create', D: 'create-only' },
    81: { A: 'Same testy jednostkowe', C: 'Czy show_sql jest włączone', D: 'Czy wszystkie relacje są EAGER' },
    82: { A: 'Usunę je w następnym commicie', B: 'Zakoduję je w Base64', C: 'Zmienię repozytorium na prywatne' },
    83: { B: 'Tak, log SQL nic nie kosztuje', C: 'Tak, razem z parametrami', D: 'Nie, bo zmienia treść zapytań' },
    84: { A: 'Z czasu trwania testu', B: 'Z liczby zwróconych encji', D: 'Z liczby metod repozytorium' },
    85: { A: 'O jeden wiersz za dużo w wyniku', C: 'N transakcji i 1 połączenie', D: 'Powtórzone wiersze po JOIN' },
    86: { A: 'EAGER, bo nie ma wyjątków', B: 'EAGER dla list, LAZY dla @ManyToOne', C: 'LAZY i sesja otwarta do końca żądania' },
    87: { B: 'Nowa, zapisana, zmieniona, wysłana', C: 'LAZY, EAGER, odłączona', D: 'Otwarta, zablokowana, zamknięta' },
    88: { A: 'Nie pozwala pisać SQL', B: 'Nie obsługuje relacji', D: 'Działa tylko z PostgreSQL' },
    89: { A: 'Dobrze, wyjątek zniknie', C: 'Dodaj też @BatchSize', D: 'Włącz open-in-view' },
    90: { A: 'W porządku, find używa pamięci sesji', B: 'Wykonaj pętlę w kilku wątkach', C: 'Dodaj join fetch do find' },
    91: { B: 'W porządku, rollback zrobi się sam', C: 'Dodaj finally z commit', D: 'Łap RuntimeException zamiast Exception' },
    92: { A: 'Brak indeksu', B: 'Problem N+1', D: 'Zbyt krótką kolumnę' },
    93: { A: 'Tak, bo działają tylko razem', C: 'Tak, w każdej dużej aplikacji', D: 'Nie, wystarczą EAGER i merge' },
    94: { A: 'Własne adnotacje na wszystko', B: 'Jedna wspólna klasa bazowa', C: 'Wszystkie zapytania w jednej klasie' },
    95: { B: 'Zgubiona zmiana: EAGER', C: 'Wolny import: IDENTITY', D: 'Leniwy wyjątek: @Version' },
    96: { A: 'Zawsze, gdy zapytanie ma JOIN', B: 'Gdy chcesz zmienić jedną encję', D: 'Gdy wynik ma trafić do rekordu' },
    97: { A: 'Znasz wszystkie adnotacje', C: 'Nie musisz zaglądać do SQL', D: 'Każda relacja ma kaskadę' },
    98: { A: 'rekord: śledzony przez sesję', B: 'encja odłączona: zapisuje się sama', C: 'SessionFactory: nowa na każde żądanie' },
    99: { B: 'EAGER usuwa N+1 w HQL', C: 'clear zapisuje zmiany', D: '@Version przyspiesza odczyt' },
    100: { A: 'Hibernate pisze SQL, więc nie musisz go znać', B: 'Ustaw EAGER i włącz pamięć, a będzie szybko', D: 'Unikaj czystego SQL, bo psuje pracę Hibernate' },
  },
  w: {
    1: 'Log SQL pokaże N+1, brak limitu i zapytania, których się nie spodziewasz. Większa pula albo pamięć tylko ukryją przyczynę na jakiś czas.',
    2: 'Każdy autor dociąga swoją listę osobnym zapytaniem. Przy 5 autorach nikt tego nie zauważy, a przy 5000 strona przestanie działać.',
    3: 'Jedno o autorów i po jednym na listę każdego z nich: 1 + 2. Dopiero size() wymusza wczytanie listy, bo relacja jest leniwa.',
    4: 'Autorzy i książki wracają razem, w jednym SELECT z JOIN. Pętla niczego już nie dociąga. Relacja pozostaje LAZY, więc inne ekrany nic nie tracą.',
    5: 'Zwykły join pominąłby autora z pustą listą. To cichy błąd: nowy autor po prostu nie pojawi się na ekranie i nikt nie zobaczy wyjątku.',
    6: 'Obiekt jest odłączony. Nikt nie śledzi jego zmian i nie ma żadnego błędu. Zmieniaj w transakcji albo użyj merge.',
    7: 'Hibernate porównuje obiekt ze stanem z odczytu i sam wysyła UPDATE. Dlatego nie potrzebujesz ani update, ani merge, dopóki obiekt jest w sesji.',
    8: 'Lista nie została wczytana, a nie ma już połączenia. To LazyInitializationException. Hibernate woli wyjątek niż udawanie, że autor nie ma książek.',
    9: 'EAGER usunie objaw, ale spowolni każde inne pytanie o autora. Pusta lista z catch skłamie, a długo otwarta sesja ukryje N+1.',
    10: 'Mniej danych, jedno zapytanie i nic leniwego w środku. Encje z join fetch też zadziałają, ale wczytasz wszystkie kolumny i sesja będzie je śledzić.',
    11: 'Encje są do zmian, rekordy do pokazywania. Rekordu sesja nie zna, a encja zmieniona poza sesją nie zapisze się sama.',
    12: 'Przy puli 10 połączeń wystarczy 10 takich żądań, by zatrzymać aplikację. Połączenie jest zajęte do commit, nawet gdy nic nim nie płynie.',
    13: 'Rollback nie cofnie wysłanej wiadomości. Czytelnik dostałby potwierdzenie wypożyczenia, którego nie ma. Po commit masz pewność, że zapis się udał.',
    14: 'Obie zmiany muszą się udać razem. Inaczej książka zniknie z półki bez wypożyczenia. flush wysyła SQL, ale to transakcja daje „wszystko albo nic”.',
    15: 'Druga transakcja trafi na inną wersję i dostanie wyjątek. Samo sprawdzenie w Javie nie wystarczy, bo obie osoby zdążą przeczytać „wolna”.',
    16: 'Zwróci 1 dla pierwszej osoby i 0 dla drugiej. Sprawdzenie i zmiana są w jednym kroku. Osobny select zostawia między nimi lukę.',
    17: 'Książka nie jest już dostępna, więc warunek nie pasuje do żadnego wiersza. Zero to nie błąd, tylko odpowiedź „ktoś był szybszy”. Trzeba ją sprawdzić.',
    18: 'Także tam, gdzie potrzebujesz samego nazwiska. Tego ustawienia nie da się wyłączyć w jednym zapytaniu, a LAZY można w każdym rozszerzyć.',
    19: 'EAGER mówi „wczytaj od razu”, a nie „jednym zapytaniem”. W HQL dostaniesz N+1. Złączenie zobaczysz przy find, i stąd bierze się ta pomyłka.',
    20: 'Dlatego zawsze dopisuj fetch = FetchType.LAZY. Listy są leniwe domyślnie, więc łatwo założyć, że pojedyncza relacja też.',
    21: 'Numer trzeba poznać od razu po każdym INSERT. Zmień na sekwencję: Hibernate pobierze numery z góry i wyśle wiersze paczkami.',
    22: 'Sesja trzyma każdy obiekt i jego kopię do porównań. Co porcję wywołaj flush i clear. Połączenie jest przez cały czas tylko jedno.',
    23: 'clear przed flush wyrzuci zmiany, których jeszcze nie wysłano. Nie będzie wyjątku, tylko brakujące wiersze w bazie. flush wysyła, clear zapomina.',
    24: 'Baza zrobi to sama, bez przesyłania danych do Javy. Porcje przyspieszą pętlę, ale nadal wczytasz i odeślesz sto tysięcy obiektów.',
    25: 'Polecenie poszło prosto do bazy i ominęło sesję. Zrób clear albo wykonaj je na początku transakcji, zanim cokolwiek wczytasz.',
    26: 'Baza jest od liczenia. Hibernate nie zabrania pisania SQL. Złączenie 5 list naraz pomnożyłoby wiersze i zafałszowało sumy.',
    27: 'Do zmian encje, do raportów SQL. Przed SQL pamiętaj o flush, bo czyste zapytanie nie zobaczy zmian, które czekają jeszcze w sesji.',
    28: 'Nie ma obiektów do śledzenia ani relacji, więc Hibernate tylko doda pracy przy starcie. Narzędzie dobieraj do zadania, a nie z przyzwyczajenia.',
    29: 'Tabele zmieniają migracje, np. Flyway. create skasowałoby dane, a update nie usuwa kolumn i nie zostawia historii zmian.',
    30: 'Autor ma książki, a książka autora, więc zapis się zapętla. Do tego wychodzą pola, których nikt nie miał zobaczyć. Rekord ma tylko to, co chcesz pokazać.',
    31: 'books.size() wczytałoby tysiąc obiektów tylko po to, by je policzyć. Zapytanie z count zwraca jedną liczbę, a pracę wykona baza.',
    32: 'Bez stałej kolejności strony mogą się powtarzać lub gubić wiersze. Obcięcie w Javie nie pomoże, bo 50 000 wierszy i tak przejdzie przez sieć.',
    33: 'Wiersze po JOIN to książki, więc limit w SQL uciąłby listę w połowie. Pobierz najpierw numery 10 autorów, a potem ich z książkami.',
    34: 'Pobierz listy dwoma zapytaniami. Set usunie wyjątek, ale zostawi mnożenie wierszy: 10 książek i 10 nagród to 100 wierszy na autora.',
    35: 'Klucz obcy zapisuje strona właścicielska, czyli pole author. Lista z mappedBy to tylko widok z drugiej strony. Gdy kolumna ma not null, dostaniesz wyjątek.',
    36: 'Jedno miejsce pilnuje relacji i nikt o niej nie zapomni. Bez mappedBy powstałaby osobna tabela łącząca, a to inny problem.',
    37: 'Kaskadę daj od rodzica do dziecka, a nie odwrotnie. Zwrot książki skasowałby ją z katalogu albo skończył się błędem klucza, jeśli ma inne wypożyczenia.',
    38: 'Numery się przesuną: dawne 1 oznacza nagle coś innego. Nie ma żadnego błędu, tylko fałszywe dane. Zapisuj nazwę: EnumType.STRING.',
    39: 'Raport z zeszłego roku nadal pokaże tytuł. Zwykły DELETE zatrzyma klucz obcy. Pamiętaj, by na listach pomijać książki oznaczone jako usunięte.',
    40: 'Zmienia się hashCode i zbiór szuka obiektu w złym miejscu. contains zwróci false, choć obiekt tam leży. Oprzyj equals na stałej wartości.',
    41: 'Zwykły log może wywołać zapytania albo pętlę autor → książka → autor. Użyj samych getterów, a equals napisz świadomie.',
    42: 'Najpierw powstaje pusty obiekt, potem trafiają do niego dane z wiersza. Może być protected, żeby nikt nie użył go przypadkiem.',
    43: 'Sesja jest tania i krótka, fabryka droga i jedna na aplikację. Przy starcie czyta wszystkie encje, a z nią powstaje też pula połączeń.',
    44: 'Sesja nie jest bezpieczna dla wielu wątków. Jeden wątek zatwierdzi wtedy niedokończone zmiany drugiego. Daj każdemu żądaniu własną sesję.',
    45: 'Po błędzie stan sesji może nie zgadzać się z bazą. clear usuwa obiekty, ale dokumentacja Hibernate i tak każe zamknąć taką sesję.',
    46: 'Wszystkie trzy kroki da się wtedy cofnąć razem. Przy adnotacji tylko na repozytorium każde wywołanie zatwierdza się osobno, a błąd zostawi pół pracy.',
    47: 'Wywołanie nie przechodzi przez pośrednika Springa. Nie ma ostrzeżenia, po prostu brakuje transakcji. Przenieś metodę do innej klasy.',
    48: 'Sesja żyje do końca żądania, więc leniwe pola po cichu pytają bazę. Ustaw false, a wyjątki pokażą, gdzie brakuje join fetch.',
    49: 'Przy jednym autorze jest tylko 1 + 1 i nikt nie zauważy problemu. Sam wynik też jest poprawny, bo N+1 psuje szybkość, a nie dane.',
    50: 'find odda ten sam obiekt z pamięci, bez SELECT. Przed odczytem zrób flush i clear. Inaczej test przejdzie nawet przy złej kolumnie.',
    51: 'Hibernate wyrównuje część różnic, ale nie wszystkie. Testcontainers uruchomi w testach prawdziwy PostgreSQL, więc błąd wyjdzie przed wdrożeniem.',
    52: 'Kategorie czyta się często, a zmienia rzadko. Dostępność zmienia się ciągle, więc pamięć podawałaby stare dane albo stale się czyściła.',
    53: '@Version to tylko licznik, bez dat i nazwisk. updatedAt zna ostatnią zmianę, więc wtorkowa mogła już zniknąć pod późniejszą.',
    54: 'Człowiek dostanie od razu jasny komunikat przy polu. Baza jest ostatnią bramką: potrzebna, ale jej błąd trudno zamienić na dobrą podpowiedź.',
    55: 'Oba policzą 1 i oba dodadzą, bo nie widzą swoich niezatwierdzonych zmian. Zablokuj wiersz czytelnika, żeby drugie żądanie poczekało.',
    56: 'Konflikt powstaje na jednym wierszu. Tutaj wspólny jest dopiero czytelnik, więc to jego trzeba zablokować albo podnieść jego wersję.',
    57: 'Tam jest prawdziwy powód, np. naruszony klucz obcy. Linie wyżej to kolejne opakowania, które mówią tylko, że „coś poszło nie tak”.',
    58: 'Brakuje @Entity albo rejestracji klasy. Czasem to import z niewłaściwego pakietu: javax zamiast jakarta. Pusta tabela nie jest błędem.',
    59: 'Wypożyczenie wskazuje książkę, której nie ma w bazie, więc nie ma numeru do klucza obcego. Pomaga persist książki albo kaskada.',
    60: 'Pobierz dane wcześniej albo użyj rekordu. Słowo proxy oznacza obiekt zastępczy, który miał dopiero sięgnąć do bazy, gdy go dotkniesz.',
    61: 'Bez niego baza czyta całą tabelę. Hibernate nie przyspieszy takiego zapytania. join fetch i @BatchSize zmniejszają liczbę zapytań, a nie ich czas.',
    62: 'PostgreSQL też tego nie robi: indeks tworzy tylko dla klucza głównego i unique. Dopisz go w migracji, bo po tej kolumnie łączysz tabele.',
    63: 'Doklejanie tekstu pozwala na wstrzyknięcie własnego warunku. Usuwanie apostrofów zepsuje tytuły, a ochrona i tak będzie dziurawa.',
    64: 'Dodajesz tylko te warunki, które użytkownik podał. Osobnych zapytań byłoby 2 × 2 × 2 × 2 × 2 = 32, a doklejany tekst otwiera drogę do ataku.',
    65: 'merge jest dla obiektów odłączonych. Tutaj niczego nie psuje, ale sugeruje, że bez niego zmiana by zginęła, i myli następną osobę.',
    66: 'Pracuj na wyniku: Book managed = session.merge(book). Obiekt przekazany do merge nadal jest odłączony, nawet w tej samej transakcji.',
    67: 'Hibernate nie wie, co zmieniłeś, dopóki nie porówna pól. Do samego odczytu użyj rekordów albo trybu tylko do odczytu.',
    68: 'Mniej pracy i pamięci. Zmiany obiektów nie zostaną wtedy zapisane, i to bez wyjątku, więc nie dawaj tego nad metodą, która zapisuje.',
    69: 'Pozwala na porcje INSERT i rzadko pyta o numery. „Największy + 1” zawiedzie, gdy dwie osoby zapiszą coś w tej samej chwili.',
    70: 'Klucz ma być stały, bo wskazują go inne tabele. Tytuł i ISBN to zwykłe pola, a ISBN może dostać dodatkowo unique.',
    71: '1 o autorów i 20 / 10 = 2 o książki. Razem 3 zamiast 21. Zmieniasz tylko adnotację, a kod z pętlą zostaje taki sam.',
    72: '100 × 0,2 s = 20. Skrócenie transakcji do 50 ms zmniejszy to do 5. Skracanie transakcji bywa więc lepsze niż powiększanie puli.',
    73: '501 × 1 ms = 501 ms. Każde jest szybkie, więc log wolnych zapytań nic nie pokaże, a użytkownik i tak czeka pół sekundy.',
    74: 'Inaczej nie wiesz, co pomogło, a co zaszkodziło. Zdarza się, że jedna zmiana przyspiesza, a druga zjada cały zysk.',
    75: 'Regułę „książka musi być wolna” łatwo wtedy znaleźć i przetestować bez bazy. Repozytorium odpowiada tylko na pytanie „skąd wziąć dane”.',
    76: 'Reguła jest przy danych i nikt jej nie ominie, zmieniając samo pole. Hibernate nie rusza takich metod, a transakcję otwiera serwis.',
    77: 'Dlatego N+1, LAZY i @Version działają tam tak samo. Spring Data ukrywa kod wokół sesji, ale nie zmienia zasad, których się tu uczysz.',
    78: 'Spring zamienia nazwę na zapytanie przy starcie, więc literówka zatrzyma aplikację. Nadal warto sprawdzić w logu, co z tego wyszło.',
    79: 'Oba sposoby mogą przez jakiś czas działać obok siebie. Mała zmiana łatwo się cofa, a na niej nauczysz się pułapek całej bazy.',
    80: 'validate tylko porówna encje z tabelami i zgłosi różnice. update zmieniłby schemat bez pytania, a create usunęłoby istniejące tabele.',
    81: 'Dodaj też limity czasu i próbę odtworzenia danych z kopii. Kopia, której nikt nie odtworzył, to tylko nadzieja, że dane są bezpieczne.',
    82: 'W historii Git stare hasło zostaje, dlatego musi przestać działać. Base64 odczyta każdy, a prywatne repozytorium też ma wielu czytelników.',
    83: 'Miliony linii spowolnią aplikację i ukryją ważne wpisy. Wartości parametrów to do tego często dane osobowe. Włączaj na chwilę, gdy szukasz problemu.',
    84: 'Włącz generate_statistics i czytaj getPrepareStatementCount(). Wywołaj clear() przed sprawdzanym kodem, żeby nie policzyć przygotowania danych.',
    85: 'Dodaj lekarstwa: join fetch, @BatchSize albo rekordy. Powiedz też, jak to wykrywasz: licznikiem zapytań w teście, a nie na oko.',
    86: 'Powiedz też, że @ManyToOne jest domyślnie EAGER. Dobrze zabrzmi powód: LAZY można rozszerzyć w zapytaniu, a EAGER nie da się wyłączyć.',
    87: 'Tylko zmiany obiektu zarządzanego zapisują się same. Dodaj przykład: po zamknięciu sesji encja jest odłączona, a merge zwraca śledzoną kopię.',
    88: 'Dodaj, jak temu zapobiegasz: log, test liczby zapytań i rekordy. Pytający sprawdza, czy umiesz ocenić narzędzie, a nie tylko je chwalić.',
    89: 'EAGER przenosi problem na wszystkie inne miejsca. open-in-view zrobi coś podobnego: wyjątku nie będzie, ale zapytania pójdą po cichu.',
    90: '300 podróży do bazy zamienia się w jedną. Pamięć sesji pomaga tylko przy powtórzonym numerze, a tu każdy jest inny.',
    91: 'Zapisz błąd w logu i przekaż go dalej. Połknięty wyjątek sprawi, że ekran pokaże „OK”, choć niczego nie zapisano.',
    92: 'Druga możliwość to brak transakcji. Oba przypadki nie dają wyjątku. Brak indeksu i N+1 spowolniłyby ekran, ale zmiana by została.',
    93: 'Większość aplikacji żyje z encji, relacji, HQL, transakcji i @Version. Każda dodatkowa funkcja to coś, co ktoś musi potem rozumieć i utrzymać.',
    94: 'Czytelny kod łatwiej poprawić niż sprytny. Test pokaże od razu, czy zmiana czegoś nie zepsuła, a wspólna klasa na wszystko tylko powiąże obce sobie części.',
    95: 'Zgubionej zmianie pomaga @Version, importowi sekwencja, a leniwemu wyjątkowi pobranie danych w zapytaniu. Najpierw objaw, potem przyczyna.',
    96: 'Np. funkcji specyficznych dla PostgreSQL. Testuj je wtedy na tej samej bazie. JOIN i rekordy HQL obsługuje bez problemu.',
    97: 'Zgaduj, a potem sprawdzaj. Pomyłki uczą najwięcej. Adnotację zawsze znajdziesz w dokumentacji, a przewidywania trzeba nabrać samemu.',
    98: 'Rekordów nikt nie śledzi, odłączona encja nie zapisze się sama, a fabryka jest jedna na całą aplikację, bo jej budowa trwa długo.',
    99: 'Za to zmiana poza sesją przepada po cichu. EAGER w HQL właśnie tworzy N+1, a clear wyrzuca zmiany, których nie wysłano.',
    100: 'Wygoda i wiedza idą razem: Hibernate oszczędza pisania, a ty pilnujesz wyniku. Gratulacje! Masz komplet podstaw do pracy ze Spring Data JPA.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden ekran, cztery wersje', t: 'Ekran pokazuje 20 wypożyczeń: czytelnik, tytuł i autor. Dla każdej wersji podajemy liczbę zapytań i liczbę obiektów trzymanych w sesji.\n\n1. **Pętla po encjach.** 41 zapytań: jedno po listę, 20 po książki i 20 po autorów.\n2. **`join fetch`.** Jedno zapytanie, ale w sesji jest 60 obiektów. Dobre, gdy coś zmieniasz.\n3. **Rekord.** Jedno zapytanie i zero obiektów. Dobre do wyświetlania.\n4. **Krótka transakcja.** Ustawiamy pulę na **jedno** połączenie. Gdy wolna praca jest w transakcji, drugi klient dostaje błąd. Gdy jest po niej, oboje dostają odpowiedź.\n\nW prawdziwej aplikacji pula ma np. 10 połączeń, więc błąd pojawi się dopiero przy większym ruchu. Przyczyna jest ta sama.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.HibernateException;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Author {
    @Id Integer id;
    private String name;
    Author() { }
    Author(Integer id, String name) { this.id = id; this.name = name; }
    String name() { return name; }
}

@Entity
class Book {
    @Id Integer id;
    private String title;
    @ManyToOne(fetch = FetchType.LAZY) private Author author;
    Book() { }
    Book(Integer id, String title, Author author) { this.id = id; this.title = title; this.author = author; }
    String title() { return title; }
    Author author() { return author; }
}

@Entity
class Loan {
    @Id Integer id;
    String reader;
    @ManyToOne(fetch = FetchType.LAZY) Book book;
    Loan() { }
    Loan(Integer id, String reader, Book book) { this.id = id; this.reader = reader; this.book = book; }
}

record LoanRow(String reader, String title, String author) { }

static SessionFactory factory(int poolSize) {
    return new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:library;DB_CLOSE_DELAY=-1")
            .setProperty("hibernate.connection.pool_size", String.valueOf(poolSize))
            .setProperty("hibernate.hbm2ddl.auto", "update")
            .setProperty("hibernate.generate_statistics", "true")
            .addAnnotatedClass(Author.class).addAnnotatedClass(Book.class).addAnnotatedClass(Loan.class).buildSessionFactory();
}
static void measure(SessionFactory factory, String title, java.util.function.Function<Session, List<LoanRow>> screen) {
    factory.getStatistics().clear();
    factory.inSession(session -> {
        int rows = screen.apply(session).size();
        System.out.println(title + ": wierszy " + rows + ", zapytan " + factory.getStatistics().getPrepareStatementCount() + ", obiektow " + session.getStatistics().getEntityCount());
    });
}
static LoanRow row(Loan loan) { return new LoanRow(loan.reader, loan.book.title(), loan.book.author().name()); }
static String otherClient(SessionFactory factory) {
    try {
        return "dostal " + factory.fromTransaction(session -> session.createSelectionQuery("select count(*) from Loan", Long.class).getSingleResult());
    } catch (HibernateException e) {
        return "brak wolnego polaczenia";
    }
}

SessionFactory factory = factory(5);
factory.inTransaction(session -> {
    for (int i = 1; i <= 20; i++) {
        Author author = new Author(i, "Autor " + i);
        Book book = new Book(i, "Tytul " + i, author);
        session.persist(author);
        session.persist(book);
        session.persist(new Loan(i, "Czytelnik " + i, book));
    }
});
measure(factory, "1. petla", s -> s.createSelectionQuery("from Loan", Loan.class).getResultList().stream().map(l -> row(l)).toList());
measure(factory, "2. join fetch", s -> s.createSelectionQuery("from Loan l join fetch l.book b join fetch b.author", Loan.class).getResultList().stream().map(l -> row(l)).toList());
measure(factory, "3. rekord", s -> s.createSelectionQuery("select l.reader, b.title, a.name from Loan l join l.book b join b.author a", LoanRow.class).getResultList());
factory.close();

SessionFactory small = factory(1);                              // jedno polaczenie
small.inTransaction(session -> {
    session.createSelectionQuery("from Loan", Loan.class).getResultList();
    System.out.println("4. raport w transakcji, drugi klient: " + otherClient(small));
});
List<LoanRow> rows = small.fromTransaction(session -> session.createSelectionQuery("select l.reader, l.book.title, l.book.author.name from Loan l", LoanRow.class).getResultList());
System.out.println("   raport po transakcji (" + rows.size() + "), drugi klient: " + otherClient(small));
small.close();
// Wynik:
// 1. petla: wierszy 20, zapytan 41, obiektow 60
// 2. join fetch: wierszy 20, zapytan 1, obiektow 60
// 3. rekord: wierszy 20, zapytan 1, obiektow 0
// 4. raport w transakcji, drugi klient: brak wolnego polaczenia
//    raport po transakcji (20), drugi klient: dostal 20`,
    grafika: { plik: 'nawyki', svg: ['tabele', { title: 'Pięć nawyków i to, przed czym chronią', alt: 'Tabela pięciu nawyków: relacje leniwe, rekordy na ekran, krótkie transakcje, Version i czytanie logu SQL. Przy każdym podano awarię, której zapobiega, i lekcję, w której był omawiany.', note: 'Gdy coś się psuje, znajdź objaw w środkowej kolumnie.', tables: [{ name: 'Nawyki', cols: ['nawyk', 'chroni przed', 'lekcja'], rows: [['LAZY i join fetch', 'setką zapytań', '15'], ['rekordy na ekran', 'wyjątkiem poza sesją', '15, 19'], ['krótkie transakcje', 'brakiem połączeń', '8'], ['@Version', 'zgubioną zmianą', '25'], ['log SQL', 'wolnym ekranem', '17, 20']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'no', '4,1': 'no', '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'ok', '4,0': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: działająca biblioteka', t: 'To cały rozdział w jednym programie. Każdy fragment znasz z wcześniejszej lekcji.\n\n1. **Encje.** Relacje są leniwe, a `Book` ma `@Version`. Książka sama pilnuje reguły „nie wypożyczaj zajętej” w metodzie `take`.\n2. **Wypożyczenie** zmienia książkę i dodaje wiersz w jednej transakcji.\n3. **Zwrot** szuka otwartego wypożyczenia. Brak to czytelny wyjątek, a nie `NullPointerException`.\n4. **Spóźnieni** to rekordy. Datę podajemy z zewnątrz, więc program daje ten sam wynik każdego dnia.\n5. **Dwie osoby, jedna książka.** Osiem wątków próbuje wziąć ją naraz. Udaje się dokładnie jednej. Reszta dostaje odmowę: część z reguły, a część z `@Version`.\n6. **Ranking** liczy baza. `left join` zostawia autorów, których nikt nie czyta.\n7. **Kontrola na końcu.** Liczba zajętych książek musi równać się liczbie otwartych wypożyczeń.\n\nDodaj do niego rezerwacje: nową encję, metodę `reserve` i regułę, że zarezerwowaną książkę może wziąć tylko rezerwujący. To dobre ćwiczenie na cały rozdział.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Author {
    @Id @GeneratedValue Integer id;
    String name;
    Author() { }
    Author(String name) { this.name = name; }
}

@Entity
class Book {
    @Id @GeneratedValue Integer id;
    String title;
    private boolean available = true;
    @Version int version;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Author author;

    Book() { }
    Book(String title, Author author) { this.title = title; this.author = author; }
    void take() {
        if (!available) throw new IllegalStateException("zajeta: " + title);
        available = false;
    }
    void giveBack() { available = true; }
}

@Entity
class Loan {
    @Id @GeneratedValue Integer id;
    String reader;
    LocalDate due;
    LocalDate returned;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Book book;

    Loan() { }
    Loan(String reader, Book book, LocalDate due) { this.reader = reader; this.book = book; this.due = due; }
}

record LateRow(String reader, String title, LocalDate due) { }

record AuthorRow(String author, Long loans) { }

class Library {
    private final SessionFactory factory;
    Library(SessionFactory factory) { this.factory = factory; }

    int addBook(String title, Author author) {
        return factory.fromTransaction(session -> {
            Book book = new Book(title, author);
            session.persist(book);
            return book.id;
        });
    }
    boolean lend(int bookId, String reader, LocalDate today) {
        try {
            factory.inTransaction(session -> {
                Book book = session.find(Book.class, bookId);
                book.take();
                session.persist(new Loan(reader, book, today.plusDays(14)));
            });
            return true;
        } catch (IllegalStateException | OptimisticLockException e) {
            return false;                                       // zajeta albo ktos byl szybszy
        }
    }
    void giveBack(int bookId, LocalDate today) {
        factory.inTransaction(session -> {
            Loan loan = session.createSelectionQuery("from Loan l join fetch l.book b where b.id = :id and l.returned is null", Loan.class)
                    .setParameter("id", bookId).getSingleResultOrNull();
            if (loan == null) throw new IllegalArgumentException("ta ksiazka nie jest wypozyczona");
            loan.returned = today;
            loan.book.giveBack();
        });
    }
    List<LateRow> late(LocalDate today) {
        return factory.fromSession(session -> session.createSelectionQuery("""
                select l.reader, b.title, l.due from Loan l join l.book b
                where l.returned is null and l.due < :today order by l.due, l.id""", LateRow.class)
                .setParameter("today", today).getResultList());
    }
    List<AuthorRow> ranking() {
        return factory.fromSession(session -> session.createSelectionQuery("""
                select a.name, count(l) from Author a left join Book b on b.author = a left join Loan l on l.book = b
                group by a.id, a.name order by count(l) desc, a.name""", AuthorRow.class).getResultList());
    }
    boolean consistent() {
        return factory.fromSession(session -> session.createSelectionQuery("select count(*) from Book where available = false", Long.class).getSingleResult()
                .equals(session.createSelectionQuery("select count(*) from Loan where returned is null", Long.class).getSingleResult()));
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Author.class, Book.class, Loan.class);
Author lem = new Author("Lem"), prus = new Author("Prus"), nobody = new Author("Nieznany");
factory.inTransaction(session -> { session.persist(lem); session.persist(prus); session.persist(nobody); });
Library library = new Library(factory);
LocalDate day = LocalDate.of(2027, 1, 4);
int solaris = library.addBook("Solaris", lem), lalka = library.addBook("Lalka", prus);

System.out.println("Ala bierze Solaris: " + library.lend(solaris, "Ala", day));
System.out.println("Olek bierze Solaris: " + library.lend(solaris, "Olek", day));
System.out.println("spoznieni 18 stycznia: " + library.late(day.plusDays(14)));
System.out.println("spoznieni 19 stycznia: " + library.late(day.plusDays(15)));
library.giveBack(solaris, day.plusDays(15));
try {
    library.giveBack(solaris, day.plusDays(16));
} catch (IllegalArgumentException e) {
    System.out.println("drugi zwrot: " + e.getMessage());
}
System.out.println("Olek po zwrocie: " + library.lend(solaris, "Olek", day.plusDays(16)));

int lucky = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    List<Callable<Boolean>> readers = new ArrayList<>();
    for (int i = 0; i < 8; i++) {
        String reader = "czytelnik" + i;
        readers.add(() -> library.lend(lalka, reader, day));
    }
    for (Future<Boolean> answer : pool.invokeAll(readers)) if (answer.get()) lucky++;
}
System.out.println("osmiu chetnych na Lalke, udalo sie: " + lucky);
System.out.println("ranking: " + library.ranking());
System.out.println("dane spojne: " + library.consistent());
factory.close();
// Wynik:
// Ala bierze Solaris: true
// Olek bierze Solaris: false
// spoznieni 18 stycznia: []
// spoznieni 19 stycznia: [LateRow[reader=Ala, title=Solaris, due=2027-01-18]]
// drugi zwrot: ta ksiazka nie jest wypozyczona
// Olek po zwrocie: true
// osmiu chetnych na Lalke, udalo sie: 1
// ranking: [AuthorRow[author=Lem, loans=2], AuthorRow[author=Prus, loans=1], AuthorRow[author=Nieznany, loans=0]]
// dane spojne: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Ekran zwalnia razem z liczbą wierszy.** N+1. Policz zapytania dla 2 i dla 20 wierszy.\n- **`LazyInitializationException`.** Encja wyszła poza sesję bez potrzebnych danych. Oddaj rekord.\n- **„Connection pool … no connection is currently available”.** Transakcje trwają za długo albo ktoś nie zamyka sesji.\n- **Książkę mają dwie osoby.** Brakuje `@Version` albo sprawdzenie i zapis są w dwóch transakcjach.\n- **Test przechodzi, a na produkcji jest źle.** Test ma jeden wiersz, jeden wątek albo czyta z pamięci sesji.\n- **Wynik testu zależy od dnia.** Kod sam bierze dzisiejszą datę. Podawaj ją z zewnątrz.\n- **Zmiana jednej klasy psuje ekran w innym miejscu.** Encja trafia prosto do JSON. Wstaw rekord pomiędzy.\n- **Nie wiesz, od czego zacząć.** Od logu SQL i najmniejszego testu, który pokazuje kłopot.' },
];
