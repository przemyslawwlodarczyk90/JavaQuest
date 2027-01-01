// 12/15 LAZY, EAGER i N+1: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Strona działa dobrze na twoim komputerze, a w pracy ładuje się 12 sekund. W logu jest tysiąc prawie takich samych zapytań. Zobacz, skąd się biorą i jak zrobić z nich jedno.\n\nPo tej lekcji będziesz umieć:\n\n- powiedzieć, kiedy relacja zostanie wczytana,\n- znaleźć problem N+1 w logu i wykryć go testem,\n- wybrać między `join fetch`, paczkami i rekordem,\n- naprawić `LazyInitializationException` bez psucia innych ekranów.' },
    2: { t: '- `LAZY`: druga strona relacji przyjdzie **dopiero, gdy jej użyjesz**.\n- `EAGER`: przyjdzie **zawsze i od razu**, także gdy jest zbędna.\n\nTo ustawienie w encji mówi tylko, *kiedy* wczytać dane. O *liczbie* zapytań decyduje twoje zapytanie.\n\nPrzy `LAZY` Hibernate wstawia do pola **zastępcę**: obiekt, który zna numer i umie doczytać resztę. Potrzebuje do tego otwartej sesji.' },
    3: { t: 'Masz listę: chleb, mleko, jajka. Możesz iść do sklepu **trzy razy**, po jednej rzeczy. Możesz też iść raz i kupić wszystko.\n\nProgram, który pyta bazę osobno o każdego klienta, biega do sklepu sto razy. Każda droga kosztuje, nawet po jedno jajko.\n\nTysiąc zapytań po 1 ms pracy bazy i 2 ms drogi przez sieć to trzy sekundy czekania. Najwięcej zabiera sama droga.' },
    4: { t: 'Zasada: relacje **do jednego** są `EAGER`, a **do wielu** `LAZY`:\n\n- `@ManyToOne` i `@OneToOne`: `EAGER`\n- `@OneToMany` i `@ManyToMany`: `LAZY`\n\nPierwsze dwie ustawiaj samemu na `LAZY`. To ważne, bo zapytanie umie wczytywanie **dodać**, ale nie umie wyłączyć `EAGER` zapisanego w encji.' },
    5: { t: 'Od tej pory to zapytanie decyduje, co wczytać. Encja opisuje tylko, jak tabele są połączone:' },
    6: { t: 'Jedno zapytanie po listę i **po jednym na każdy element**. Dla 100 klientów to 101 zapytań. Kod wygląda niewinnie, bo `size()` nie przypomina rozmowy z bazą. To samo zrobi strumień, metoda `toString` albo biblioteka JSON:' },
    7: { t: '1. Włącz `hibernate.show_sql` i otwórz stronę.\n2. Szukaj **powtarzającego się** zapytania z `where … = ?`.\n3. Policz zapytania dla 2 i dla 20 elementów. Liczba powinna być **taka sama**.\n4. Popraw zapytanie i zmierz jeszcze raz.\n\nDo testów użyj `statistics.getPrepareStatementCount()`. Czas zależy od komputera, a liczba zapytań nie. Dane testowe muszą się przy tym różnić: sto zamówień jednego klienta to tylko jedno dodatkowe zapytanie.' },
    8: { t: '`left` zostawia klientów bez zakupów. Samo `join fetch` usunęłoby ich z wyniku. W Hibernate 6 nie trzeba już pisać `distinct`, bo każdy klient pojawia się raz.\n\nZwykłe `join`, bez `fetch`, tylko łączy tabele do warunku. Lista nadal jest wtedy leniwa:' },
    9: { t: '- **Strony wyników**: `join fetch` listy z limitem pobiera wszystko do pamięci. Użyj paczek.\n- **Dwie listy**: wiersze się mnożą. Pobierz drugą osobnym zapytaniem.\n- **Sam ekran do czytania**: pobierz rekord z potrzebnymi kolumnami.\n- **Różne potrzeby tej samej metody**: graf encji (`EntityGraph`), czyli lista relacji podana obok zapytania.\n\nPaczki dla całego programu włącza jedna linia: `hibernate.default_batch_fetch_size=25`. Zapomniane 101 zapytań zmieni się wtedy w 5.' },
    10: { t: '- `EAGER` **nie leczy** N+1. Zapytanie HQL i tak pobierze każdą listę osobno.\n- `join fetch c.purchases p where p.product = …` daje **obciętą** listę zakupów. Nie zapisuj takiego obiektu.\n- `SUBSELECT` nie zna limitu: dla strony 10 klientów pobierze zakupy **wszystkich**.\n- `LazyInitializationException` to znak, że brakuje danych w zapytaniu, a nie że trzeba `EAGER`.\n- `find` w pętli po numerach to też N+1, tylko napisane ręcznie.' },
    11: { t: 'Zapytań jest tyle samo, a teraz płaci za nie **każde** miejsce w programie. Tak zwykle kończy się szybkie naprawianie wyjątku na jednym ekranie. Lista klientów w menu, która pokazuje tylko imiona, też zacznie pobierać wszystkie zakupy, a zwykłe HQL nie umie tego wyłączyć:' },
    12: { t: 'Każdy ekran prosi o to, czego potrzebuje. Tutaj wystarczą dwie kolumny, więc nie ma encji, leniwych pól ani N+1. Encje wczytuj wtedy, gdy chcesz je zmienić i zapisać:' },
    13: { t: 'Spring Boot domyślnie trzyma sesję otwartą aż do wysłania odpowiedzi (`spring.jpa.open-in-view=true`). `LAZY` działa wtedy wszędzie, ale zapytania idą **po cichu**, nawet podczas tworzenia JSON.\n\nWyłącz to na początku projektu. Brakujące dane zobaczysz od razu jako wyjątek. W starej aplikacji rób to stopniowo, ekran po ekranie, i z testami.\n\n`@Transactional` nie leczy N+1. Trzyma tylko sesję otwartą, więc wszystkie 101 zapytań pójdzie w jednej transakcji.' },
    14: { t: '- W encjach `LAZY`, a dane dobiera zapytanie danego ekranu.\n- Liczba zapytań nie może rosnąć razem z listą.\n- Jeden obiekt z listą: `left join fetch`. Strona wyników: paczki. Sam odczyt: rekord.\n- Celem nie jest jedno zapytanie za wszelką cenę, tylko mała i stała ich liczba.\n- Zmierz przed poprawką i po niej.' },
  },
  o: {
    1: { A: 'Dane przyjdą w osobnym wątku', C: 'Dane przyjdą dopiero przy commit', D: 'Dane trzeba zawsze pobrać osobnym HQL' },
    2: { A: 'Dane przyjdą zawsze jednym zapytaniem', B: 'Dane zostaną w pamięci po zamknięciu programu', C: 'Dane przyjdą przy pierwszym użyciu' },
    7: { B: 'Zapytanie zwraca o jeden wiersz za dużo', C: 'Lista rośnie o jeden przy każdym odczycie', D: 'N tabel i jedno złączenie' },
    8: { D: '100, po jednym na klienta' },
    11: { D: 'Hibernate otworzy nową sesję i wypisze 2' },
    12: { A: 'Ustawić EAGER w encji', B: 'Złapać wyjątek i pokazać pustą listę', D: 'Trzymać jedną sesję przez cały czas działania' },
    15: { B: 'W chwili utworzenia', C: 'Przy commit', D: 'Dopiero po Hibernate.initialize' },
    16: { A: 'Pobierze dokładnie 20 klientów', B: 'Pobierze 20 wierszy i utnie listy', D: 'Pobierze po 20 zakupów na klienta' },
    17: { A: 'EAGER na liście i limit', C: 'distinct i limit', D: 'FetchMode.SUBSELECT i limit' },
    18: { A: 'Tak, każde złączenie wyłącza limit', B: 'Tak, jeśli klient ma wiele zakupów', C: 'Nie, bo Hibernate pomija wtedy limit' },
    20: { B: 'fetch = FetchType.BATCH', D: 'hibernate.jdbc.batch_size=25' },
    21: { C: 'Łączy tabele jednym JOIN', D: 'Pobiera listy paczkami po 25' },
    22: { A: 'Pobierze zakupy tych 10', B: 'Zgłosi błąd o limicie', C: 'Pobierze zakupy paczkami po 10' },
    24: { A: 'Hibernate usunie resztę przy commit', B: 'Nie można jej posortować', D: 'Sesja zgłosi wyjątek przy zamknięciu' },
    25: { C: 'join fetch i filtr w Javie', D: 'EAGER i warunek na zakupach' },
    26: { C: '5' },
    27: { B: 'Encja z relacją EAGER', C: 'Encja z join fetch', D: 'Encja i paczki po 25' },
    28: { A: 'Po jednym bardzo długim zapytaniu', B: 'Po ostrzeżeniu z numerem HHH', D: 'Po zapytaniu z wieloma JOIN' },
    29: { A: 'Bo show_sql pomija powtórzenia', C: 'Bo H2 zamienia LAZY na EAGER', D: 'Bo pierwsze uruchomienie jest szybsze' },
    30: { A: 'Około 1 sekundy', B: 'Około 2 sekund', C: 'Około 3 milisekund' },
    31: { B: 'Strona otwiera się bez wyjątku', C: 'Czas odpowiedzi jest poniżej sekundy', D: 'Wynik zawiera wszystkich klientów' },
    32: { A: 'Z czasu działania testu', B: 'Z liczby wierszy w wyniku', D: 'Z liczby wywołań find w kodzie' },
    33: { A: 'Pokazuje SQL w przeglądarce', C: 'Tworzy widok w bazie', D: 'Zamienia relacje na EAGER' },
    34: { A: 'Wyłącza wypisywanie SQL', B: 'Zamienia wyjątki na puste listy', C: 'Zapamiętuje odpowiedzi między żądaniami' },
    35: { B: 'Niczego, Hibernate dobierze dane sam', C: 'Wolniejszego działania wszystkich stron', D: 'Błędów przy starcie w każdej encji' },
    36: { A: 'Wczytuje leniwe pola w tle', B: 'Zgłasza błąd przy każdym LAZY', D: 'Zamienia leniwe relacje na złączenia' },
    37: { A: 'Tworzy pustą listę', C: 'Ustawia listę na EAGER do końca programu', D: 'Sprawdza, czy lista jest wczytana' },
    38: { A: 'Rysuje powiązania między tabelami', B: 'Ustala kolejność zapisu encji', C: 'Zapisuje wynik zapytania w pamięci podręcznej' },
    40: { A: 'Oba filtrują elementy listy', B: 'Oba zmieniają ustawienie w encji', D: 'Oba działają tylko w Spring Boot' },
    41: { C: 'Tak, przez zwykłe join' },
    42: { B: 'Przy persist', C: 'Przy usuwaniu po numerze' },
    44: { A: 'Testy używają innej wersji JPA', B: 'Baza testowa łączy zapytania', D: 'Testy włączają join fetch' },
    45: { A: 'Baza, wysyłając wynik', C: 'Przeglądarka, czytając odpowiedź', D: 'Nikt, JSON zawiera tylko pola proste' },
    46: { A: 'Nic, log nie czyta relacji', B: 'Wypisze pustą listę', C: 'Wypisze sam numer klienta' },
    47: { B: 'Dodam samo @Basic(fetch = LAZY)', C: 'Dodam indeks na kolumnie z treścią', D: 'Pobiorę encje paczkami po 25' },
    48: { A: 'Nie, LAZY zawsze jest szybkie', B: 'Tak, ale tylko bez transakcji', D: 'Nie, listy wczytują się po 10 elementów' },
    49: { D: 'Hibernate.isInitialized(customer.purchases)' },
    50: { B: 'Obiekt tylko z adresami', C: 'Wyjątek o powtórzonym obiekcie' },
    51: { B: 'Wczytuje listę przed klientem', C: 'Pozwala bezpiecznie dodać limit', D: 'Usuwa powtórzonych klientów' },
    53: { A: 'Niczym, fetch jest domyślne', C: 'join pomija puste, fetch je zostawia', D: 'fetch wysyła osobne zapytanie' },
    55: { B: 'findAll i filtr w Javie', D: 'Osobna sesja dla każdej relacji' },
    56: { A: 'Dokładnie jedno', B: 'Tyle, ile elementów mają listy', D: 'Bez znaczenia, liczy się tylko czas' },
    57: { A: 'Tak, każde kolejne to błąd', C: 'Tak, złączenie jest zawsze szybsze', D: 'Nie, wiele małych jest zawsze szybsze' },
    58: { A: 'Tak, zapytanie zwróci za dużo', B: 'Tak, paczka musi być pełna', C: 'Nie, pobrane zostanie 18 dodatkowych klientów' },
    59: { B: 'Zastępują indeksy na kluczach obcych', C: 'Pozwalają używać EAGER bez kosztu', D: 'Zamieniają każdą listę na jeden JOIN' },
    60: { D: 'Na customer_id w tabeli customer' },
    61: { A: 'EAGER dla pozostałych relacji', C: 'Większa pula połączeń', D: 'Kolejny join fetch' },
    62: { A: 'Dobry kod, find używa pamięci', B: 'EAGER zapisany w Javie', C: 'Paczka, Hibernate połączy zapytania' },
    63: { B: '@Transactional nad serwisem', C: 'fetch = EAGER w encji', D: 'findAllById zamiast findAll' },
    64: { A: 'Tak, łączy zapytania w jedno', B: 'Tak, jeśli jest readOnly', D: 'Tak, bo włącza paczki' },
    65: { A: 'Tak, usuwa zapytania na stałe', C: 'Tak, jest prostsza niż join fetch', D: 'Tak, bo nie wymaga zmian w kodzie' },
    66: { A: 'Hibernate wymaga osobnych nazw', B: 'Jedna metoda może mieć jeden graf', C: 'Każda korzysta z innej transakcji' },
    67: { B: 'Nic, LAZY obejmuje też zwykłe pola', C: 'Tylko miejsce na dysku bazy', D: 'Połączenia z puli' },
    68: { A: 'Zawsze, rekord nie zna relacji', B: 'Przy raportach z sumami', D: 'Gdy ekran pokazuje dwie kolumny' },
    69: { D: '1, ale tylko za pierwszym razem' },
    70: { A: 'Wczytać klientów paczką wcześniej', B: 'Użyć EAGER i mapy', C: 'Posortować zakupy po customer.name' },
    72: { A: 'EAGER na obu relacjach', B: 'Hibernate.initialize w obu pętlach', D: '@Transactional(readOnly = true)' },
    73: { C: 'EAGER na jednej z nich', D: 'Dodać distinct' },
    74: { A: 'Brakuje indeksu na kluczu obcym', B: 'Relacja jest EAGER', C: 'Zapytanie zwróciło powtórzone encje' },
    75: { B: 'Włączyć default_batch_fetch_size', C: 'Zabronić list w encjach', D: 'Wyłączyć open-in-view' },
    76: { A: 'Encja, raz dla całego programu', B: 'Baza, na podstawie statystyk', D: 'Biblioteka JSON, na podstawie getterów' },
    77: { A: 'Encje z EAGER na zakupach', C: 'findAll() i paczki list', D: 'Jeden join fetch bez limitu' },
    78: { A: 'Tylko na ekranie z nowym polem', B: 'Nigdzie, dopóki pole jest nieużywane', C: 'Tylko przy zapisie encji' },
    79: { B: 'Nie da się, trzeba czytać kod', C: 'Przez EXPLAIN każdego zapytania', D: 'Trybem validate przy starcie' },
    80: { A: 'Tak, jedno zapytanie mniej', B: 'Tak, lista przyjdzie bez kolumn klienta', D: 'Tak, dane przyjdą z pamięci' },
    82: { A: 'Także, nadal trzeba distinct', B: 'Zgłasza wyjątek przy powtórkach', C: 'Zależy od typu listy: List lub Set' },
    84: { A: 'Zadziała, sesja jest wspólna', B: 'Lista będzie pusta', D: 'Hibernate otworzy sesję w nowym wątku' },
    85: { A: 'Lista dłuższa o jeden, poprawić limit', C: 'Brak indeksu, dodać go na kluczu', D: 'Za dużo danych, włączyć pamięć podręczną' },
    86: { A: 'Jest wycofane w JPA', B: 'Nie działa z find', C: 'Wymaga otwartej sesji przy odczycie pola' },
    87: { D: 'Bez różnicy, SQL jest taki sam' },
    88: { A: 'Widok w bazie udający encję', B: 'Tryb pokazywania SQL na stronie', D: 'Osobna sesja dla każdego zapytania' },
    89: { A: 'Zaakceptować, wyjątek zniknął', C: 'Dodać @Transactional do kontrolera', D: 'Włączyć enable_lazy_load_no_trans' },
    90: { A: 'Czy lista jest posortowana', B: 'Czy size() może zwrócić null', C: 'Dlaczego nie użyto zwykłej pętli' },
    91: { B: 'Pomiar był za krótki, by coś mówić', C: 'join fetch nie zadziałał', D: 'Trzeba wrócić do poprzedniej wersji' },
    92: { A: 'Nic, jeden pomiar wystarczy', B: 'Mierzyć trzeba bez statystyk', D: 'Czas trzeba mierzyć tylko w bazie' },
    93: { A: 'Kopia encji sprzed zmian', C: 'Druga sesja na wypadek błędu', D: 'Zapasowe połączenie z puli' },
    94: { A: 'Rekord nie może mieć relacji w polu', B: 'Rekord nie ma equals', C: 'Rekord nie może być wynikiem zapytania' },
    95: { B: 'EAGER i pomijanie pola w Javie', C: 'Druga encja do tej samej tabeli', D: 'Hibernate.initialize w każdym miejscu' },
    96: { D: '25' },
    97: { A: 'Baza czyta wtedy mniej wierszy', C: 'in omija sprawdzanie indeksu', D: 'Hibernate nie tworzy wtedy encji' },
    98: { A: 'EAGER, pomiar, powrót do LAZY', B: 'Pamięć podręczna, log, poprawka', C: 'Poprawka, wdrożenie, pomiar u klientów' },
    100: { A: 'EAGER jest najszybsze, gdy lista jest mała', B: 'Jedno zapytanie jest zawsze najlepsze', D: 'N+1 leczy się większą pulą połączeń' },
  },
  w: {
    1: 'Dopóki nie dotkniesz listy, baza nie dostanie zapytania o jej zawartość. Osobnego wątku nie ma: pierwsze użycie po prostu czeka na odpowiedź. Musi się to stać, gdy sesja jest otwarta.',
    2: 'Także wtedy, gdy ten fragment programu ich nie potrzebuje. Słowo „od razu” nie znaczy „jednym zapytaniem”: find użyje złączenia, ale lista z HQL wyśle osobne pytania.',
    3: 'Zapamiętaj: do jednego od razu, do wielu na żądanie. JPA zakłada, że jeden obiekt nic nie kosztuje, a przy liście stu zakupów to już sto klientów. Dlatego LAZY wpisuj tu ręcznie.',
    4: 'Jedno po klientów i po jednym na zakupy każdego z nich, nawet gdy ich nie ma: 1 + 3. Hibernate nie wie z góry, że lista jest pusta. Przy 1000 klientów byłoby 1001.',
    5: 'left join fetch pobrało klientów razem z zakupami, więc size() liczy elementy w pamięci. Dla 3 i dla 300 klientów to nadal jedno zapytanie. Zwykłe join bez fetch nic by tu nie dało.',
    6: 'Lista jest LAZY, więc bez użycia nie kosztuje nic. Samo name przyszło z klientem. Przy EAGER ten sam program wysłałby cztery zapytania, choć nikt o zakupy nie prosił.',
    7: '100 klientów to 101 zapytań, a 1000 klientów to 1001. Łatwiej byłoby zapamiętać „1+N”, bo najpierw idzie to jedno. Każde z osobna jest szybkie, dlatego problem tak trudno zauważyć.',
    8: 'HQL pobiera klientów, a potem Hibernate dociąga każdą listę osobno, bo encja tego wymaga. EAGER zmienia tylko chwilę, a nie liczbę zapytań. Złączenie trzeba wpisać do HQL.',
    9: 'Jedno po sklepy i po jednym na każde z dwóch miast. EAGER zadziałał bez twojej prośby. Trzeci sklep nic nie dołożył, bo sesja pamięta już jego miasto.',
    10: 'join fetch pobrał miasta w tym samym zapytaniu, więc EAGER nie ma już czego dociągać. Porównaj z poprzednim pytaniem. Przy LAZY i takim HQL wynik też byłby 1.',
    11: 'Lista nie była wczytana, a sesja jest już zamknięta, więc nie ma skąd wziąć danych. Hibernate woli wyjątek niż zero, które byłoby nieprawdą. Sam też nowej sesji nie otworzy.',
    12: 'Wyjątek mówi: „ten ekran potrzebuje danych, o które nikt nie poprosił”. Popraw więc jego zapytanie. EAGER obciąży wszystkie inne miejsca, a pusta lista okłamie użytkownika.',
    13: 'Pole ma zastępcę, który zna tylko numer klienta z kolumny customer_id. Hibernate.isInitialized sprawdza to bez wysyłania zapytania. Wczytanie zacznie się przy pierwszej metodzie, która potrzebuje danych.',
    14: 'Wywołanie getName() na zastępcy wczytało klientkę z bazy, bo sesja jest otwarta. Poszło drugie zapytanie. Bezpośredni odczyt pola customer.name dałby null, dlatego używaj metod.',
    15: 'Numer zna z klucza obcego, resztę musi pobrać. Jeśli getId() nie jest publiczne, zapytanie pójdzie nawet po sam numer. Samo utworzenie zastępcy bazy nie dotyka.',
    16: 'Jeden klient to kilka wierszy, więc limit w bazie uciąłby komuś zakupy. W logu pojawi się ostrzeżenie HHH90003004. Przy dużej tabeli może zabraknąć pamięci.',
    17: 'Wystarczą dwa zapytania: o klientów i o zakupy tych dwudziestu. Limit działa w bazie, bo pierwsze nie dotyka listy. SUBSELECT odpada: drugie zapytanie zapomina o limicie.',
    18: 'Relacja do jednego nie mnoży wierszy: dwadzieścia zakupów to nadal dwadzieścia wierszy, więc limit działa w bazie. Groźne jest tylko dołączanie list. To częste nieporozumienie.',
    19: 'Jedno po klientów i cztery paczki po 25 list. Zamiast stu pytań o jednego klienta idą cztery z warunkiem in. Większa paczka zmniejszy liczbę, ale zysk szybko maleje.',
    20: 'Jedna linia łagodzi wszystkie zapomniane N+1. Nie pomyl jej z hibernate.jdbc.batch_size, które dotyczy zapisu. Najważniejsze zapytania i tak warto poprawić osobno.',
    21: 'Razem są dwa zapytania, niezależnie od liczby klientów. Drugie zawiera w środku to pierwsze, żeby wiedzieć, o czyje listy pytać. Dobre, gdy naprawdę potrzebujesz list wszystkich.',
    22: 'Drugie zapytanie powtarza pierwsze, ale bez limitu, więc przyjdą zakupy miliona osób. Błędu nie będzie, tylko pamięć się skończy. Do stron używaj paczek.',
    23: 'Warunek obciął wiersze, więc lista w obiekcie nie pokazuje całej prawdy: herbata została w bazie. Wyjątku nie ma. Do samego filtrowania użyj osobnego złączenia lub exists.',
    24: 'Policzy złą sumę, a w połączeniu z merge i orphanRemoval może nawet coś skasować. Sam odczyt niczego w bazie nie usunie. Obiekt zostaje w sesji, więc trafi też do innego kodu.',
    25: 'Podzapytanie wybiera klientów, a złączenie przynosi wszystkie ich zakupy. Warunek na dołączonej liście zostawiłby samą herbatę. Te dwa zadania trzeba rozdzielić.',
    26: 'Każdy zakup łączy się z każdym adresem: 10 razy 5. Dwa zapytania dałyby razem 15 wierszy. Przy setkach elementów różnica robi się ogromna, choć wynik w Javie wygląda tak samo.',
    27: 'Nie ma encji, więc nie ma też leniwych pól ani N+1, a sieć nie przesyła zbędnych kolumn. Encje i złączenia zostaw na ekrany, które coś zmieniają.',
    28: 'Na przykład sto razy: select … from Purchase where customer_id = ?. Długie zapytanie z wieloma złączeniami bywa zupełnie w porządku. Powtórzenia widać, gdy przewiniesz log.',
    29: 'Trzy klienty to cztery szybkie zapytania na tym samym komputerze. W pracy jest ich tysiąc, każde przez sieć. Dlatego w teście licz zapytania, zamiast ufać wrażeniu.',
    30: 'Każde zapytanie to osobna podróż do bazy i z powrotem: 1000 × (1 + 2) ms. Dwie trzecie tego czasu zabiera sieć, więc szybsza baza prawie nie pomoże. Pomoże mniej podróży.',
    31: 'Czas zależy od komputera, a liczba zapytań nie. Jeśli rośnie z liczbą elementów, to N+1. Strona z tym błędem otwiera się normalnie i pokazuje dobry wynik, więc inne testy go nie widzą.',
    32: 'Włącz hibernate.generate_statistics i czytaj getPrepareStatementCount(). Wyczyść licznik tuż przed sprawdzanym kodem. Liczenie find w kodzie nie pokaże leniwych pól.',
    33: 'To ustawienie domyślne w Spring Boot, a przy starcie zobaczysz o nim ostrzeżenie. Dzięki temu leniwe pola działają też w kontrolerze. Ceną są zapytania, o których nikt nie wie.',
    34: 'Nikt nie dostaje wyjątku, a strona robi się coraz wolniejsza. Połączenie jest też dłużej zajęte. Zapytania widać w logu, tylko nikt ich tam nie szuka.',
    35: 'Każdy wyjątek pokazuje miejsce, w którym zapytanie nie pobrało wszystkiego. Rób to stopniowo i z testami. W nowym projekcie wyłącz od razu, wtedy kosztuje to kilka minut.',
    36: 'Każde pole otwiera wtedy osobne połączenie, poza transakcją, i N+1 wraca bez śladu. Wyjątek znika, a problem rośnie. Lepiej tego nie włączać i dobrać dane w zapytaniu.',
    37: 'Przydatne dla jednego obiektu, który za chwilę opuści sesję. W pętli to nadal N+1, bo każde wywołanie wysyła zapytanie. Do samego sprawdzenia służy isInitialized.',
    38: 'W Spring Data piszesz @EntityGraph nad metodą repozytorium. Nazwa „graf” znaczy tu listę relacji do wczytania, a nie rysunek. Encja zostaje LAZY, więc inne miejsca nie płacą.',
    39: 'find pobrał klientkę razem z zakupami, bo tak kazał graf, więc po zamknięciu sesji lista jest gotowa. W encji nadal jest LAZY. Bez grafu wynik byłby false.',
    40: 'Oba działają tylko w tym jednym zapytaniu i nie zmieniają encji. Graf jest wygodny, gdy to samo zapytanie ma mieć różne zestawy danych. Filtrować listy nie potrafi żaden z nich.',
    41: 'LAZY w encji da się rozszerzyć zapytaniem, a EAGER zostaje z tobą na stałe. Zwykłe join nic tu nie zmienia, bo encja nadal wymaga wczytania. Wyjściem jest pobranie rekordu.',
    42: 'find złączy tabele sam, a lista wyśle osobne zapytanie dla każdej różnej wartości. Dlatego kod z find działa świetnie, a ekran z listą się dusi. Persist nic nie dociąga.',
    43: 'Miasto wczyta się raz, bo sesja pamięta już wczytane obiekty: 1 + 1. Gdy każdy sklep będzie w innym mieście, zrobi się 101. Liczą się różne wartości, a nie liczba sklepów.',
    44: 'Sto zamówień jednego klienta to jedno dodatkowe zapytanie, a stu klientów to sto. Przygotuj więc dane, w których każdy wiersz wskazuje na coś innego.',
    45: 'Jackson czyta wszystkie gettery, także do leniwych list, i każdy wysyła zapytanie. W twoim kodzie nie ma pętli po zakupach, więc trudno znaleźć winnego. Zwracaj rekordy.',
    46: 'Zwykły wpis do logu uruchomi wczytanie listy, a po zamknięciu sesji zgłosi wyjątek. Błąd zależy wtedy od poziomu logowania. Pomijaj relacje w toString.',
    47: 'Sam @Basic(LAZY) bez zmiany klas przy budowaniu niczego nie zmienia, a paczki dotyczą relacji. Rekord pobiera dwie krótkie kolumny zamiast megabajtów na każdy tytuł.',
    48: 'size() wczyta wszystkie obiekty jednym, ale ogromnym zapytaniem. LAZY mówi, kiedy wczytać, a nie ile. Użyj count albo stron z limitem.',
    49: 'Baza skończy na pierwszym znalezionym wierszu i zwróci samą odpowiedź. isEmpty() i size() wczytają całą listę. isInitialized mówi o pamięci, a nie o tym, czy zakupy istnieją.',
    50: 'Sesja ma jeden obiekt dla jednego wiersza, a zapytania go uzupełniają. Dlatego dwa zapytania po jednej liście dają to samo co jedno wielkie, tylko bez mnożenia wierszy.',
    51: 'Samo join fetch usunęłoby Elę z listy, bo nie ma ona pary po drugiej stronie. left zostawia ją z pustą listą. Na limit i powtórki to słowo nie wpływa.',
    52: 'Zwykłe join zostawia tylko klientów, którzy coś kupili, więc Ela wypada bez żadnego błędu. Zauważysz to dopiero, gdy ktoś zapyta, gdzie jest. Przy liście zawsze myśl o left.',
    53: 'Po zwykłym join lista zakupów nadal jest leniwa i pętla znów wyśle zapytania. Służy on do warunków i kolumn w select. fetch dopisuje do wyniku kolumny drugiej tabeli.',
    54: 'Złączenie posłużyło tylko do warunku, więc lista czeka na pierwsze użycie. To często dobrze: gdy ją wczytasz, będzie pełna. Do wczytania od razu potrzebne jest słowo fetch.',
    55: 'Jeden klient i jedna lista to idealny przypadek dla join fetch: jedno zapytanie i kilka wierszy. EAGER dałby tu to samo, ale zapłaciłyby za to wszystkie inne ekrany.',
    56: 'Jedno na klienta i po jednym na listę, a czasem mniej. Jedno wielkie zapytanie pomnożyłoby wiersze. Zła jest dopiero liczba, która rośnie z danymi.',
    57: 'Jedno zapytanie z iloczynem wierszy bywa wolniejsze od trzech prostych. Setki małych też są złe, bo każde to podróż przez sieć. Szukasz stałej, małej liczby.',
    58: 'Stały kształt zapytania pozwala bazie użyć gotowego planu. Miejsca bez numeru Hibernate wypełnia tak, by nie zmieniły wyniku. W logu wygląda to dziwnie, ale jest zamierzone.',
    59: 'Zapomniane 101 zapytań zmieni się w 5, także w miejscach, o których nikt nie wie. Indeksy nadal są potrzebne, a złączenia nie powstają. To siatka bezpieczeństwa, nie wymówka.',
    60: 'Zarówno pętla, paczki, jak i złączenie szukają po tym kluczu obcym. Indeks na id klienta już istnieje, bo to klucz główny. PostgreSQL klucza obcego sam nie indeksuje.',
    61: 'Może brakować indeksu albo zapytanie zwraca za dużo wierszy. Plan pokaże, na co baza traci czas. Większa pula nie przyspieszy jednego zapytania, a EAGER dołoży następne.',
    62: 'Każde find to osobne zapytanie, bo Hibernate nie wie, że za chwilę poprosisz o następny numer. Użyj where c.id in :ids albo byMultipleIds. Pamięć pomaga tylko przy powtórzonych numerach.',
    63: 'Repozytorium dostaje osobną metodę dla tego ekranu, a findAll zostaje lekkie. @Transactional usunie wyjątek, ale N+1 zostanie. EAGER obciążyłby każde użycie encji.',
    64: 'Zapytania mogą iść w jednej transakcji, ale nadal będzie ich 101. Adnotacja usuwa tylko LazyInitializationException, więc wygląda, jakby pomogła. Liczbę zmienia dopiero zapytanie.',
    65: 'Po restarcie pamięć jest pusta i problem wraca, a do tego trzeba pilnować świeżości danych. Zwykle wystarczy join fetch lub paczki. Pamięć podręczną dodawaj do dobrych zapytań.',
    66: 'Lista potrzebuje dwóch kolumn, szczegóły wszystkich relacji, a strona limitu. Jedna uniwersalna metoda pobiera za dużo albo za mało. Trzy krótkie metody łatwiej też sprawdzić testem.',
    67: 'Hibernate zachowuje też kopię każdego obiektu, by wykrywać zmiany, więc pamięć liczy się podwójnie. LAZY dotyczy relacji, a nie zwykłych pól. Do listy pobierz rekord z kilkoma polami.',
    68: 'Encja jest śledzona, więc commit sam zapisze zmiany. Rekord to tylko dane do pokazania: lżejszy i bez leniwych pól. Prosta zasada: do czytania rekord, do zmiany encja.',
    69: 'Numer jest już w kolumnie customer_id, więc zastępca go zna. Uwaga: getId() bez słowa public wyśle zapytanie, a samo pole id będzie puste. Każda inna metoda też wczyta klienta.',
    70: 'Warunek i select na samym id nie wymagają tabeli customer, bo numer leży w zakupie. Sortowanie po imieniu już by jej potrzebowało. Najlepiej od razu grupować w bazie.',
    71: '1 po klientów, 100 po zakupy i 500 po sklepy. Częsta pomyłka to 101, czyli pominięcie trzeciego poziomu. Zagnieżdżone N+1 mnoży się, dlatego rośnie tak gwałtownie.',
    72: 'Lista zakupów i jeden sklep na zakup: wiersze się nie mnożą, więc oba złączenia są bezpieczne. initialize w pętli wysyła tyle samo zapytań, a readOnly liczby nie zmienia.',
    73: 'Pierwsze pobiera jedną listę, drugie drugą, a sesja uzupełnia te same obiekty. Set uciszy wyjątek, ale baza nadal zwróci iloczyn wierszy. distinct tego iloczynu też nie zmniejszy.',
    74: 'To ostrzeżenie o join fetch listy razem z limitem. Wynik jest poprawny, więc łatwo je zlekceważyć, aż tabela urośnie. Zamień złączenie na paczki.',
    75: 'Zamiast ostrzeżenia dostaniesz wyjątek już w teście, zanim kod trafi do użytkowników. Pełna nazwa to hibernate.query.fail_on_pagination_over_collection_fetch. Paczki takiego kodu nie wykryją.',
    76: 'Dlatego w encjach zostaje LAZY, a każdy ekran sam prosi o potrzebne relacje. Encja nie wie, kto jej używa. Gdy decyduje JSON, liczba zapytań zależy od nazw metod.',
    77: 'Milion obiektów naraz nie zmieści się w pamięci, niezależnie od liczby zapytań. Baza policzy sumy na miejscu i odda gotowy wynik. Jeśli potrzebujesz encji, czytaj po kawałku.',
    78: 'Hibernate dociąga nową relację przy każdym odczycie encji, także tam, gdzie nikt o niej nie słyszał. Dlatego w przeglądzie kodu szukaj @ManyToOne bez LAZY.',
    79: 'Wystarczy przejść po polach encji i sprawdzić relation.fetch(). Taki test pisze się raz, a pilnuje każdej nowej klasy. validate porównuje tylko tabele i kolumny.',
    80: 'Wtedy left join fetch jest lepsze, ale różnica to jedno zapytanie, nie sto. LAZY oszczędza, gdy lista nie jest potrzebna. Nie warto więc poprawiać każdego miejsca z dwoma zapytaniami.',
    81: 'Baza policzy sumy i zwróci po jednym wierszu na klienta. Pętla wczytałaby wszystkie zakupy tylko po to, by je dodać. Mapa w Javie to jedno zapytanie, ale nadal wszystkie wiersze.',
    82: 'Hibernate 6 sam składa wiersze jednego klienta, więc stare select distinct w HQL nie jest już potrzebne. Typ listy nie ma znaczenia. Liczba wierszy przesłanych z bazy się nie zmieniła.',
    83: 'Listy są już w pamięci, więc druga pętla nic nie wysyła. Nowa sesja zacznie jednak od początku. Uważaj przy pomiarach: druga próba w tej samej sesji zawsze wygląda świetnie.',
    84: 'Sesja należy do jednego wątku i zwykle zdąży się zamknąć, zanim zadanie w tle ruszy. Przekaż numer albo rekord i otwórz sesję w nowym wątku. Błąd bywa losowy, więc trudno go złapać.',
    85: 'Dodaj, jak je znajdujesz: log SQL i liczba zapytań w teście. Podaj liczby: 100 klientów, 101 zapytań. Wspomnij, że przy stronach wyników wybierasz paczki.',
    86: 'Wspomnij, że EAGER nie da się wyłączyć w pojedynczym HQL. LAZY daje się za to rozszerzyć tam, gdzie trzeba. Otwartej sesji wymaga właśnie LAZY, a nie EAGER: to jego jedyna wada.',
    87: 'Powodem jest limit, który nie współpracuje z join fetch listy. SQL jest inny: jedno złączenie albo dwa zapytania. Dodaj, że dla samego odczytu często wystarczy rekord.',
    88: 'Podaj wadę: ciche zapytania i dłużej zajęte połączenie. Dodaj, że w Spring Boot jest włączone domyślnie i że w nowym projekcie wyłączasz je na początku.',
    89: 'Wyjątek dotyczył jednego ekranu, a zmiana obciąży wszystkie. @Transactional nad kontrolerem i enable_lazy_load_no_trans tylko ukryją brak danych. Popraw zapytanie, które ich nie pobrało.',
    90: 'Strumień też może wywołać N+1, tak samo jak pętla. Decyduje sposób pobrania listy: z join fetch ten kod jest w porządku. Jeśli potrzebna jest tylko liczba, lepszy będzie count w zapytaniu.',
    91: 'Poprawka zadziałała, bo zapytań jest mniej, ale to nie one zabierały czas. Zmierz dalej: może wolne jest samo zapytanie albo tworzenie odpowiedzi. Bez pomiaru zgadywałbyś.',
    92: 'Java dopiero się rozgrzewa, a baza nie ma danych w pamięci. Powtórz pomiar kilka razy i porównuj też liczbę zapytań, która nie zależy od rozgrzania.',
    93: 'Zna numer, a resztę pobiera przy pierwszym użyciu. Dlatego klasa encji nie powinna być final: zastępca po niej dziedziczy. Z tego samego powodu getClass() daje inny wynik niż oczekujesz.',
    94: 'Zastępca musi dziedziczyć po klasie encji i powstać bez danych, a rekord nie pozwala na jedno ani drugie. Rekordy świetnie nadają się za to na wynik zapytania i jako @Embeddable.',
    95: 'To samo zapytanie dostaje różne grafy, więc warunki i sortowanie zapisujesz raz. EAGER wczytywałby dane zawsze. Dwie encje do jednej tabeli szybko zaczęłyby się różnić.',
    96: 'Jedno po stronę klientów i jedno po zakupy całej dwudziestki, bo mieści się ona w jednej paczce. Przy 60 klientach byłyby cztery. Rozmiar paczki dobierz do rozmiaru strony.',
    97: 'Praca bazy jest podobna, bo i tak szuka 25 numerów w indeksie, ale znika czas oczekiwania. Encje powstają tak samo. To ten sam zysk co jedne zakupy zamiast wielu.',
    98: 'Bez liczby przed i po nie wiesz, czy pomogło, a czasem poprawiasz nie to miejsce. Pamięć podręczna i EAGER na początku tylko zamażą obraz. Pomiar u klientów to zbyt późno.',
    99: 'HQL pobiera listę, a potem Hibernate i tak dociąga resztę osobno. Pozostałe zdania zaprzeczają temu, co pokazały programy: LAZY w pętli wysyła wiele zapytań, a SUBSELECT gubi limit.',
    100: 'Liczba zapytań nie powinna rosnąć razem z listą. Jedno wielkie bywa gorsze niż trzy małe, a pula połączeń nie skróci drogi do bazy. Najpierw policz, potem poprawiaj.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć sposobów na ten sam ekran', t: 'Ekran pokazuje klientów i liczbę ich zakupów. Mierzymy zapytania dla 2 i dla 20 klientów. Dobry sposób daje w obu kolumnach tę samą liczbę.\n\n1. **Pętla z `LAZY`.** 3 i 21. Liczba rośnie razem z listą, więc to N+1.\n2. **Pętla z `EAGER`.** Tak samo. Zmieniło się tylko to, że teraz płaci każde zapytanie o klienta, także takie, które zakupów nie potrzebuje.\n3. **`left join fetch`.** Zawsze jedno.\n4. **Paczki (`@BatchSize`).** 2 i 2. Jedno zapytanie po klientów i jedno po zakupy całej paczki. Przy 100 klientach i paczce 25 byłoby ich 5.\n5. **Rekord z `count`.** Zawsze jedno i najmniej danych. Zakupów nie ma w pamięci wcale.\n\nZapisz taki pomiar jako test. Gdy za pół roku ktoś doda pole do encji, test powie, że zapytań przybyło.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.BatchSize;
import org.hibernate.cfg.Configuration;

@MappedSuperclass
abstract class Base {
    @Id Integer id;
    abstract List<?> purchases();
}

@Entity
class LazyCustomer extends Base {
    @OneToMany(fetch = FetchType.LAZY) @JoinColumn(name = "lazy_id") List<Purchase> purchases = new ArrayList<>();
    List<?> purchases() { return purchases; }
}

@Entity
class EagerCustomer extends Base {
    @OneToMany(fetch = FetchType.EAGER) @JoinColumn(name = "eager_id") List<Purchase> purchases = new ArrayList<>();
    List<?> purchases() { return purchases; }
}

@Entity
class BatchCustomer extends Base {
    @OneToMany @JoinColumn(name = "batch_id") @BatchSize(size = 25) List<Purchase> purchases = new ArrayList<>();
    List<?> purchases() { return purchases; }
}

@Entity
class Purchase {
    @Id @GeneratedValue Integer id;
}

record Row(Integer id, Long purchases) { }

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long loop(Session session, String hql, int limit) {
    for (Base customer : session.createSelectionQuery(hql + " where c.id <= " + limit, Base.class).getResultList()) customer.purchases().size();
    return session.getSessionFactory().getStatistics().getPrepareStatementCount();
}
static long rows(Session session, int limit) {
    session.createSelectionQuery("select c.id, count(p) from LazyCustomer c left join c.purchases p where c.id <= " + limit + " group by c.id", Row.class).getResultList();
    return session.getSessionFactory().getStatistics().getPrepareStatementCount();
}
static void measure(SessionFactory factory, String title, BiFunction<Session, Integer, Long> screen) {
    long[] result = new long[2];
    for (int i = 0; i < 2; i++) {
        int limit = i == 0 ? 2 : 20;
        factory.getStatistics().clear();
        result[i] = factory.fromSession(session -> screen.apply(session, limit));
    }
    System.out.println(title + ": " + result[0] + " i " + result[1] + (result[0] == result[1] ? "" : "   <- rosnie"));
}

SessionFactory factory = factory(LazyCustomer.class, EagerCustomer.class, BatchCustomer.class, Purchase.class);
factory.inTransaction(session -> {
    for (int i = 1; i <= 20; i++) {
        LazyCustomer lazy = new LazyCustomer(); EagerCustomer eager = new EagerCustomer(); BatchCustomer batch = new BatchCustomer();
        for (Base customer : List.of(lazy, eager, batch)) customer.id = i;
        for (List<Purchase> list : List.of(lazy.purchases, eager.purchases, batch.purchases)) {
            Purchase purchase = new Purchase();
            session.persist(purchase);
            list.add(purchase);
        }
        session.persist(lazy); session.persist(eager); session.persist(batch);
    }
});

measure(factory, "1. LAZY w petli", (s, limit) -> loop(s, "from LazyCustomer c", limit));
measure(factory, "2. EAGER w petli", (s, limit) -> loop(s, "from EagerCustomer c", limit));
measure(factory, "3. left join fetch", (s, limit) -> loop(s, "from LazyCustomer c left join fetch c.purchases", limit));
measure(factory, "4. @BatchSize", (s, limit) -> loop(s, "from BatchCustomer c", limit));
measure(factory, "5. rekord", (s, limit) -> rows(s, limit));
factory.close();
// Wynik:
// 1. LAZY w petli: 3 i 21   <- rosnie
// 2. EAGER w petli: 3 i 21   <- rosnie
// 3. left join fetch: 1 i 1
// 4. @BatchSize: 2 i 2
// 5. rekord: 1 i 1`,
    grafika: { plik: 'co-wybrac', svg: ['tabele', { title: 'Który sposób do którego ekranu?', alt: 'Tabela pięciu sposobów wczytania listy: pętla, join fetch, paczki, rekord i graf encji. Kolumny pokazują liczbę zapytań dla 100 klientów, działanie ze stronami wyników i przeznaczenie.', note: 'Najpierw zapytaj, czy ekran w ogóle potrzebuje encji.', tables: [{ name: '100 klientów z zakupami', cols: ['sposób', 'zapytań', 'strony wyników', 'kiedy'], rows: [['pętla z LAZY', '101', 'działa', 'nigdy dla listy'], ['left join fetch', '1', 'wszystko w pamięci', 'jedna lista, edycja'], ['paczki po 25', '5', 'działa', 'strony, kilka list'], ['rekord', '1', 'działa', 'sam odczyt'], ['EntityGraph', '1', 'jak join fetch', 'różne potrzeby metody']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok', '0,2': 'ok', '1,2': 'no', '2,2': 'ok', '3,2': 'ok', '4,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: strona klientów z zakupami', t: 'Ekran pokazuje po dwóch klientów na stronie, razem z listą ich zakupów. Samo `join fetch` z limitem pobrałoby całą tabelę, więc robimy to w dwóch krokach.\n\n1. **Numery jednej strony.** Zwykłe zapytanie z limitem. Zwraca dwie liczby.\n2. **Klienci o tych numerach** z `left join fetch`. Limitu już nie ma, więc Hibernate niczego nie przycina w pamięci.\n3. **Ta sama kolejność.** `order by` musi być w obu zapytaniach. Warunek `in` nie zachowuje kolejności.\n4. **Praca po zamknięciu sesji.** Lista jest już wczytana, więc można ją pokazać. Zakupy zwykłego `find` zgłosiłyby `LazyInitializationException`.\n5. **Strażnik.** `atMost` rzuca wyjątek, gdy ekran wysłał więcej zapytań, niż wolno. Używaj go w testach każdego ekranu z listą.', k: String.raw`import jakarta.persistence.*;
import java.util.function.Function;
import org.hibernate.LazyInitializationException;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Customer {
    @Id Integer id;
    String name;
    @OneToMany(mappedBy = "customer", cascade = CascadeType.PERSIST) @OrderBy("id") List<Purchase> purchases = new ArrayList<>();

    Customer() { }
    Customer(Integer id, String name, String... products) {
        this.id = id;
        this.name = name;
        for (String product : products) purchases.add(new Purchase(this, product));
    }
}

@Entity
class Purchase {
    @Id @GeneratedValue Integer id;
    String product;
    @ManyToOne(fetch = FetchType.LAZY) Customer customer;

    Purchase() { }
    Purchase(Customer customer, String product) { this.customer = customer; this.product = product; }
    @Override public String toString() { return product; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static List<Customer> page(Session session, int number, int size) {
    List<Integer> ids = session.createSelectionQuery("select id from Customer order by name, id", Integer.class)
            .setFirstResult(number * size).setMaxResults(size).getResultList();
    return session.createSelectionQuery("from Customer c left join fetch c.purchases where c.id in :ids order by c.name, c.id", Customer.class)
            .setParameter("ids", ids).getResultList();
}
static <T> T atMost(SessionFactory factory, int limit, Function<Session, T> screen) {
    factory.getStatistics().clear();
    T result = factory.fromSession(screen::apply);
    long used = factory.getStatistics().getPrepareStatementCount();
    if (used > limit) throw new AssertionError("zapytan " + used + ", wolno " + limit);
    return result;
}

SessionFactory factory = factory(Customer.class, Purchase.class);
factory.inTransaction(session -> {
    session.persist(new Customer(1, "Zofia", "kubek"));
    session.persist(new Customer(2, "Ala", "talerz", "lyzka"));
    session.persist(new Customer(3, "Olek"));
});

for (int number = 0; number < 2; number++) {
    int current = number;
    List<Customer> customers = atMost(factory, 2, session -> page(session, current, 2));
    for (Customer customer : customers) System.out.println("strona " + (number + 1) + ": " + customer.name + " " + customer.purchases);
}

Customer alone = factory.fromSession(session -> session.find(Customer.class, 2));
try {
    alone.purchases.size();
} catch (LazyInitializationException e) {
    System.out.println("bez join fetch: " + e.getClass().getSimpleName());
}
try {
    atMost(factory, 2, session -> {
        for (Customer customer : session.createSelectionQuery("from Customer", Customer.class).getResultList()) customer.purchases.size();
        return null;
    });
} catch (AssertionError e) {
    System.out.println("straznik: " + e.getMessage());
}
factory.close();
// Wynik:
// strona 1: Ala [talerz, lyzka]
// strona 1: Olek []
// strona 2: Zofia [kubek]
// bez join fetch: LazyInitializationException
// straznik: zapytan 4, wolno 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W logu powtarza się to samo zapytanie z innym numerem.** To N+1.\n- **Szybko u ciebie, wolno na produkcji.** U ciebie jest 5 wierszy i baza na tym samym komputerze.\n- **`LazyInitializationException`.** Zapytanie nie pobrało relacji, a sesja jest zamknięta.\n- **Zmiana na `EAGER` nie pomogła.** HQL i tak pobiera każdą listę osobno.\n- **„firstResult/maxResults specified with collection fetch; applying in memory”.** Limit razem z `join fetch` listy.\n- **„cannot simultaneously fetch multiple bags”.** Dwie listy w jednym `join fetch`. Pobierz drugą osobno.\n- **Klienci bez zakupów zniknęli.** Brakuje `left`.\n- **Zakupy klienta są niepełne.** Warunek `where` dotyczy listy pobranej przez `fetch`.' },
];
