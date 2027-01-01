// 10/26 Testowanie DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'DAO to głównie SQL, a kompilator Javy go nie sprawdza. Literówka w nazwie kolumny wyjdzie dopiero po uruchomieniu. Nauczysz się pisać testy, które wykonują prawdziwe zapytania, nie przeszkadzają sobie i naprawdę łapią błędy.\n\nPo tej lekcji będziesz umieć:\n\n- dać każdemu testowi świeżą bazę,\n- dobrać wiersze, które ujawnią zły warunek,\n- sprawdzić właściwy błąd, a nie jakikolwiek,\n- zdecydować, kiedy wystarczy H2, a kiedy potrzebny jest prawdziwy PostgreSQL.' },
    2: { t: '**Atrapa** (mock) udaje połączenie i odpowiada tym, co jej każesz. Nie wie, że kolumna nazywa się inaczej, więc taki test przejdzie.\n\n**Test integracyjny** wykonuje SQL w prawdziwej, małej bazie. Sprawdza zapytanie, odczyt kolumn i ograniczenia naraz.\n\nNajczęstsze błędy w DAO to literówka w SQL, zamienione kolumny, zły warunek w `WHERE` i `NULL` odczytany jako zero. Żadnego z nich atrapa nie pokaże.' },
    3: { t: 'Możesz obejrzeć klucz i uznać, że wygląda dobrze. Pewność masz dopiero, gdy przekręcisz go w zamku. Dla DAO zamkiem jest baza. Atrapa to zamek z plasteliny: pasuje do niego każdy klucz, także ten źle wycięty.' },
    4: { t: 'Każdy test zaczyna od zera i sam przygotowuje dane. Dzięki temu kolejność testów nie ma znaczenia, a po błędzie wystarczy przeczytać jeden test. Na końcu porównaj cały wynik, a nie tylko to, że coś wróciło:' },
    5: { t: 'Adres bez nazwy daje bazę tylko dla tego połączenia. Znika po zamknięciu. Gdy DAO bierze połączenia z puli, podaj nazwę i `DB_CLOSE_DELAY=-1`, bo inaczej każde zobaczy własną, pustą bazę:' },
    6: { t: '`@BeforeEach` działa przed każdym testem, a `@AfterEach` po każdym, także nieudanym. Zamknięcie w ostatniej linii testu by nie wystarczyło, bo po błędzie nikt do niej nie dojdzie:' },
    7: { t: 'Sprawdź, że błąd wystąpił i że to właściwy błąd. Sam „był wyjątek” zaliczy też literówkę w nazwie tabeli. Kod 23505 to powtórzona wartość, 23502 to brak wymaganej, a 42S02 to nieznana tabela w H2. PostgreSQL ma dla niej inny kod: 42P01:' },
    8: { t: 'Im bliżej prawdziwej bazy, tym więcej błędów widać. H2 w trybie PostgreSQL nadal nie zna `ON CONFLICT … DO UPDATE`, operatora `->>` ani `CONCURRENTLY`:' },
    9: { t: '- Spring: `@JdbcTest` i `@DataJpaTest` uruchamiają tylko warstwę bazy i cofają zmiany po teście.\n- Testcontainers: prawdziwy PostgreSQL w Dockerze na czas testów. Startuje kilka sekund, więc jeden kontener służy wielu klasom.\n- CI: testy przed każdym połączeniem gałęzi.\n- Rekrutacja: „jak przetestujesz repozytorium?” i „co jest złego w mockowaniu bazy?”.' },
    10: { t: '- Wspólna baza: wynik zależy od kolejności testów.\n- Same pasujące wiersze: test przejdzie także bez `WHERE`.\n- `catch (Exception e)` w teście: zaliczy też literówkę w SQL.\n- Oczekiwany numer `id = 1` wpisany na stałe. Ani rollback, ani zwykły `TRUNCATE` nie cofa licznika.\n- Zwykłe porównanie `BigDecimal`: `20` i `20.00` są różne.\n- Czas „teraz” w teście: raz przejdzie, raz nie.\n- Takie same wartości w różnych polach, np. imię „test” i nazwisko „test”: nie widać zamienionych kolumn.' },
    11: { t: 'Usuń `WHERE` z zapytania, a ten test nadal będzie zielony. Zmień `<=` na `<` i też nic nie zauważy, bo 20 jest daleko od granicy:' },
    12: { t: 'Jedna cena pod granicą, jedna równo na niej i jedna nad nią. Wiersze wstawiamy w złej kolejności, żeby sprawdzić też sortowanie. Porównaj cały wynik:' },
    13: { t: '- Metoda z SQL: test z bazą.\n- Obliczenia i reguły bez bazy: zwykły, szybki test jednostkowy.\n- Usługa, która woła DAO: prosta wersja DAO z listą w pamięci.\n- SQL właściwy dla PostgreSQL, np. `ON CONFLICT` i `JSONB`: Testcontainers.\n- Najprostszy `SELECT` po `id`: jeden test zapisu i odczytu wystarczy, plus przypadek „nie ma”.\n- Dwie osoby zmieniają to samo: dwa obiekty odczytane wcześniej i sprawdzenie, że druga dostaje odmowę.' },
    14: { t: 'Każdy test ma własną bazę i własne dane. Dodaj wiersze, które zapytanie ma odrzucić. Sprawdzaj cały wynik i konkretny błąd. Na koniec zepsuj kod: jeśli test nadal jest zielony, nie testuje tego, co myślisz. Przywróć go potem i uruchom wszystko jeszcze raz.' },
  },
  o: {
    13: { D: 'Bo atrapa zawsze zwraca null' },
    16: { B: 'Zbyt krótki limit czasu testu' },
    17: { C: 'Tabele są usuwane', D: 'Test działa drugi raz bez transakcji' },
    18: { B: 'Test cofnął także błąd w kodzie Javy', C: 'Baza testowa nie zna transakcji' },
    19: { C: 'Wszystkie dane testu', D: 'Zmiany z transakcji testu, ale bez nowych' },
    20: { B: 'H2 nie sprawdza kluczy obcych' },
    21: { C: 'Kopiuje dane z produkcji do H2', D: 'Uruchamia testy w wielu kontenerach naraz' },
    22: { A: 'Zamienić bazę na atrapy', B: 'Uruchamiać testy z bazą raz w miesiącu' },
    23: { B: 'Po: inaczej następny test nie wystartuje', D: 'Bez różnicy, bo wynik jest ten sam' },
    24: { D: 'Wczytać kopię struktury sprzed roku' },
    26: { B: 'Tylko w roku przestępnym' },
    27: { C: 'Zmiana kolejności testów', D: 'Test uruchamiany na dwóch bazach' },
    28: { B: 'Że każdy warunek ma swój test', D: 'Że zapytania używają indeksów' },
    29: { C: 'JUnit pozwala na jedno sprawdzenie w teście', D: 'Rollback cofnie tylko ostatni krok' },
    30: { A: 'testInsert1', B: 'testDao' },
    31: { C: 'Od usunięcia testu, który go nie wykrył', D: 'Od restartu bazy i obserwacji' },
    32: { B: 'Dodać wypisywanie wyniku', D: 'Sprawdzić, czy pokrywa wszystkie linie' },
    33: { C: 'Podać jej atrapę Connection', D: 'Przetestować tylko DAO' },
    34: { A: 'Nie da się, to różne klasy', B: 'Porównać liczbę metod' },
    36: { A: 'sleep nie działa w testach, bo JUnit go pomija', D: 'Zatrzyma też zadanie w tle' },
    39: { C: 'Błąd: baza jest już otwarta', D: 'Bazę zapisaną na dysku' },
    40: { D: 'JUnit uruchomi je po kolei' },
    41: { C: 'Baza wczyta go tylko raz', D: 'Rollback nie cofa danych z pliku' },
    42: { A: 'Usunąć z tabeli zbędne kolumny', B: 'Skopiować blok do każdego testu' },
    43: { C: 'Migracje nie działają na kopii', D: 'Zbyt wiele indeksów' },
    44: { A: 'Usunąć @Transactional z testu', B: 'Ustawić ddl-auto=validate', D: 'Dodać @SpringBootTest obok' },
    45: { C: 'Bo odczyt czeka na commit', D: 'Bo test ma wyłączony SQL' },
    46: { C: 'Program się nie skompiluje' },
    47: { D: 'Tak, ale tylko przy INSERT' },
    48: { A: 'Sprawdzić, czy lista ma 1000 pozycji', B: 'Zmierzyć pokrycie kodu' },
    49: { C: 'Bo JUnit nie mierzy czasu', D: 'Bo baza zapamięta wynik na stałe' },
    50: { B: 'Zwiększa limit czasu', C: 'Oznacza go jako @Disabled' },
    51: { C: 'Zmienić dane tak, by nie było remisów', D: 'Uruchomić test dwa razy' },
    53: { A: 'Treść komunikatu', C: 'Że połączenie zostało otwarte', D: 'Że log zawiera błąd' },
    54: { A: 'Nie da się, zamyka je sterownik', C: 'Wywołać ją raz i sprawdzić wynik' },
    56: { A: 'Tylko „test”', D: 'Tylko pusty tekst i null' },
    57: { A: 'Bo pusta lista zostawia otwarte połączenie', C: 'Bo baza zgłasza błąd dla pustej tabeli', D: 'Bo inaczej test nie wejdzie do pokrycia' },
    58: { A: 'Zmienić ją na public', B: 'Skopiować ją do testu', C: 'Zastąpić ją atrapą' },
    59: { B: 'Tylko przed wydaniem', C: 'Tylko na laptopie autora', D: 'Na serwerze produkcyjnym' },
    60: { A: 'Znajdzie słowo FAILED w tekście', B: 'Uruchomi je ponownie' },
    62: { B: 'Sprawdzam ręcznie przed wydaniem', C: 'Wystarcza test usługi z atrapą' },
    63: { B: 'Zmiana na assertNotNull', C: 'Dodanie drugiego wiersza, bez zmiany sprawdzenia', D: 'Wypisanie listy' },
    64: { D: 'Że lista zaczyna się od a i b' },
    65: { A: 'Gdy test ma jeden przypadek', C: 'Gdy testy mają działać równolegle', D: 'Gdy trzeba wczytać tabelę do bazy' },
    66: { A: 'JUnit nie liczy sprawdzeń w pętli', B: 'Pętla cofa transakcję po każdym kroku', C: 'Baza zapamiętuje poprzedni przypadek' },
    67: { B: 'Testów z atrapami', C: 'Wyłączenia NOT NULL w testach', D: 'Osobnej migracji dla testów' },
    68: { A: 'Szybkość, bo klucze obce przyspieszają test', B: 'Możliwość użycia TRUNCATE', D: 'Możliwość rollback' },
    71: { B: 'Nazwę komputera', C: 'Liczbę wierszy w tabeli', D: 'Godzinę startu' },
    72: { B: 'Mutacja', D: 'Kontrakt' },
    73: { A: 'Od zamiany H2 na atrapy', C: 'Od wyłączenia najdłuższych', D: 'Od mocniejszego serwera' },
    74: { A: 'Łączy je w jeden kontekst', B: 'Używa pierwszego dla obu', C: 'Zgłasza błąd konfiguracji' },
    76: { A: 'Większa pula połączeń', B: 'Zamknięcie w ostatniej linii testu', D: 'Rollback na końcu testu' },
    77: { A: 'Drugie @BeforeAll', C: 'Osobna tabela dla każdego testu', D: 'Nic więcej, JUnit czyści dane' },
    78: { C: 'Gdy zmienił też nazwę testu' },
    80: { B: 'Dwa odczyty bez zapisu', D: 'Dwa zapisy z tego samego obiektu, jeden po drugim' },
    81: { A: 'Bo toString pomija pola', C: 'Bo toString nie działa z rekordami', D: 'Bo zależy od kolejności wierszy' },
    82: { B: 'Baza odmówi, bo test nie ma sesji', C: 'Test będzie zawsze zielony' },
    83: { B: 'Napisać ostrzeżenie w komentarzu', C: 'Zawsze robić rollback po TRUNCATE', D: 'Uruchamiać testy tylko w CI' },
    84: { A: 'Bazę', B: 'Klasę DAO', D: 'Połączenie z bazą' },
    85: { A: 'Zero, metoda jest oczywista', C: 'Jeden: jest', D: 'Jeden, z losowym numerem' },
    87: { C: 'Że nie jest null, i nic więcej', D: 'Ustawić je z testu przed zapisem' },
    88: { A: 'Uruchomić go w nocy', B: 'Uruchomić go dwa razy', D: 'Uruchomić go na nowszej Javie' },
    90: { A: 'Nigdy, dane zawsze wstawia SQL', B: 'Zawsze, bo to jedyny sposób', C: 'Tylko przy usuwaniu' },
    91: { C: 'Więcej wierszy z tymi samymi wartościami' },
    92: { A: 'Dokładniejsza instrukcja', B: 'Skrypt na laptopie jednej osoby', D: 'Wspólna baza w biurze' },
    93: { A: 'Testy są szybsze, bo baza już działa', C: 'Baza sama rozdziela osoby', D: 'Znika potrzeba migracji' },
    94: { B: 'Ile trwa', C: 'Czy podnosi pokrycie kodu' },
    95: { D: 'Udana kompilacja' },
    97: { A: 'Zostawić, nie przeszkadzają', C: 'Włączać je tylko w CI', D: 'Zamienić na testy z atrapą' },
    98: { A: 'Pokrycie kodu i czas trwania', B: 'Tylko to, że nie ma wyjątku' },
    99: { C: 'Oba: test z atrapą', D: 'Oba: wspólna baza w biurze' },
  },
  w: {
    1: 'getInt musi oddać liczbę, więc dla NULL oddaje 0. Test z towarem bez ceny pokazałby, że sklep chce go rozdać za darmo. Użyj getObject(1, Integer.class) albo wasNull().',
    2: 'Rollback usuwa wiersz, ale nie cofa licznika numerów, bo inni mogli już wziąć następne. Dlatego w testach nie wpisuj id = 1, tylko weź numer oddany przez insert.',
    3: 'Integer i Long to różne typy, więc equals daje false, choć obie wartości to jeden. COUNT oddaje Long, dlatego w teście napisz 1L. Samo == na zwykłych liczbach dałoby true.',
    4: 'equals porównuje też liczbę miejsc po przecinku, a compareTo samą wartość. DECIMAL(10, 2) odda zawsze 20.00, więc wpisz tak w teście albo użyj isEqualByComparingTo z AssertJ.',
    5: 'Trzy wiersze już były, doszedł czwarty. Test uruchomiony sam mógłby przejść, a z innymi zawodzi. Każdy test powinien mieć własną bazę albo ją wyczyścić.',
    6: 'Bez warunku zmieniły się wszystkie wiersze, także lampa. Test, który sprawdza tylko zmieniany towar, niczego nie zauważy. Sprawdź też, że drugi został bez zmian.',
    7: '23505 to powtórzona wartość w kolumnie UNIQUE. 23502 oznacza NULL, 42S02 brak tabeli, a 22001 za długi tekst. Sprawdzaj kod, a nie samo „był wyjątek”.',
    8: 'TIMESTAMP trzyma domyślnie 6 cyfr po sekundzie, więc H2 zaokrągliło 123456789 do 123457 mikrosekund. Zapisany czas jest inny niż w obiekcie. Utnij go do mikrosekund przed zapisem.',
    9: 'Słowo assert jest domyślnie wyłączone, więc warunek nawet się nie policzy. Taki „test” zawsze przejdzie. W testach używaj metod z JUnit lub AssertJ.',
    10: 'Zawiodła literówka w nazwie tabeli, a test uznał to za sukces, bo łapie wszystko. Sprawdzaj konkretny typ i kod, tu 23505. Wtedy 42S02 zrobi test czerwonym.',
    11: 'Lista pilnuje kolejności, zbiór nie. Użyj listy, gdy zapytanie ma ORDER BY, a zbioru, gdy kolejność nie jest obiecana. Zbiór ukryje jednak powtórzone wiersze.',
    12: 'next() mówi, czy jest wiersz. false oznacza, że towaru już nie ma. Sprawdź też, że pozostałe zostały, bo DELETE bez WHERE dałby tu ten sam wynik.',
    13: 'Atrapa odpowie „kubek” także na SELECT z literówką, bo tekstu zapytania nie rozumie. Test potwierdza tylko to, co sam w nią wpisałeś. Mockito radzi sobie z interfejsami bez kłopotu.',
    14: 'Bez wiersza do odrzucenia wynik z WHERE i bez niego jest taki sam. Literówka w tabeli i zły typ dałyby wyjątek, więc je akurat widać. Dodaj towar za 101.',
    15: 'Pomyłka <= i < wychodzi tylko dokładnie na granicy, czyli przy 100. 99 ma wejść, a 101 nie. Losowe ceny trafią w setkę raz na wiele uruchomień.',
    16: 'Uruchom je w odwrotnej kolejności. Jeśli zawodzi inny test, szukaj wspólnej bazy, pliku lub pola statycznego. Zła wersja Javy psułaby też testy uruchamiane osobno.',
    17: 'Wygodne sprzątanie: następny test widzi bazę jak przed chwilą, a tabele zostają. Uwaga: nie zobaczysz błędów, które wychodzą dopiero przy commit.',
    18: 'Hibernate odkłada zapisy do ostatniej chwili, a przy rollback ta chwila nie nadchodzi, więc UNIQUE nie ma czego sprawdzić. Wywołaj flush() albo sprawdź część przypadków z commit.',
    19: 'Osobna transakcja jest już zatwierdzona, zanim test zacznie cofać swoją. Wiersz zostanie i zaskoczy następny test. Taki test musi posprzątać sam.',
    20: 'Tryb zgodności udaje tylko część składni: u nas odrzucił ON CONFLICT … DO UPDATE i ->>. Blokady i plany też są inne. Klucze obce H2 sprawdza normalnie.',
    21: 'Dostajesz tę samą bazę i wersję co na produkcji, zawsze pustą. Kontener znika po testach. Potrzebny jest Docker, także w CI, a start trwa kilka sekund.',
    22: 'Start płacisz wtedy raz: 4 s zamiast 240. Np. pole statyczne z kontenerem uruchamianym raz. Izolację daje rollback lub TRUNCATE, a nie nowa baza.',
    23: 'Po przerwanym teście sprzątanie na końcu się nie wykona i zepsuje następny. Przy okazji możesz obejrzeć dane po błędzie. TRUNCATE usuwa wiersze, a tabelę zostawia.',
    24: 'Druga, ręczna wersja tabel po miesiącu różni się od prawdziwej, np. nie ma nowego UNIQUE. Sprawdzasz przy tym same migracje, więc literówka wyjdzie przed wdrożeniem.',
    25: 'Wyjątek mógł dotyczyć literówki, NULL albo zamkniętego połączenia, a test i tak byłby zielony. Kod 23505 znaczy dokładnie „powtórzona wartość”. Throwable przyjąłby jeszcze więcej.',
    26: 'Dziś „ostatnie 30 dni” obejmuje dane z testu, a za miesiąc już nie. Podaj zegar z zewnątrz: Clock.fixed w teście, Clock.systemUTC w programie.',
    27: 'Narzędzie PIT robi to samo dla Javy, ale napisów z SQL nie zmienia. Te zepsuj ręcznie: usuń WHERE, zmień <= na <. Gdy test zostaje zielony, brakuje w nim danych.',
    28: 'Pokrycie nie wie, czy ktoś sprawdził wynik ani czy zapytanie ma dobry warunek. Dla niego całe zapytanie to jeden napis w jednej linii. Test bez żadnego sprawdzenia też da 100%.',
    29: 'Pierwszy błąd przerywa test, więc reszta się nie wykona. Lepiej kilka krótkich testów. Nazwa czerwonego od razu mówi, co się popsuło.',
    30: 'Przy czerwonym wyniku w CI widzisz najpierw samą nazwę. „odrzucaPowtorzonyAdres” mówi, jaka obietnica pękła. „testDao” każe otwierać kod i zgadywać.',
    31: 'Czerwony test potwierdza, że rozumiesz przyczynę. Po poprawce pilnuje, by błąd nie wrócił. Gdy zaczniesz od poprawki, nie wiesz, czy trafiła w to, co widział klient.',
    32: 'Test, którego nikt nie widział na czerwono, może nic nie sprawdzać. Dziesięć zielonych uruchomień mówi tylko, że jest stały, a pokrycie, że linie się wykonały.',
    33: 'Reguły usługi sprawdzasz szybko, a SQL osobno, w testach DAO. Usługa nie powinna wiedzieć o Connection, więc atrapa połączenia wiązałaby test z cudzym wnętrzem.',
    34: 'To testy kontraktu: jeden zestaw obietnic, dwie wersje. Interfejs mówi tylko, jakie są metody, a nie że powtórzona nazwa ma dać błąd. Bez tego usługa działa jedynie w testach.',
    35: 'Prawdziwego listu nie chcesz wysyłać, a liczy się samo wywołanie. O nazwach kolumn, UNIQUE i ORDER BY decyduje baza, więc musi być prawdziwa.',
    36: 'Na wolnym serwerze CI dwie sekundy nie wystarczą, a na szybkim są stracone. Czekaj na warunek z limitem czasu, np. biblioteką Awaitility, albo użyj CountDownLatch.',
    37: 'Zwycięzca jest przypadkowy, ale suma nigdy nie może być inna. Sprawdzaj to, co ma być prawdą przy każdej kolejności wątków. Stan -1 oznacza sprzedaż tego, czego nie ma.',
    38: 'Wyścig wychodzi czasem, bo zależy od tego, kto kiedy trafi na procesor. CountDownLatch startuje wątki razem i zwiększa szansę na spotkanie. Pewność daje dopiero blokada w bazie.',
    39: 'Bez nazwy nie ma jak trafić do tej samej bazy, więc każde dostaje własną. Dla kilku połączeń podaj nazwę i DB_CLOSE_DELAY=-1, a nazwę zrób inną w każdym teście.',
    40: 'Nazwa wskazuje tę samą bazę w całym programie, więc jeden test liczy wiersze drugiego. Daj każdej klasie inną nazwę, np. z UUID, albo osobny schemat.',
    41: 'Nikt nie pamięta, który test liczy na wiersz 17. Czytając test, nie widać też, skąd wynik. Niech test sam wstawi 2–3 wiersze, które mają znaczenie.',
    42: 'product().withPrice(99): czytelnik widzi tylko to, co ważne, a resztę wypełnia pomocnik. Nowa kolumna to wtedy zmiana w jednym miejscu, a nie w stu testach.',
    43: 'Kopię może otworzyć każdy, kto ma kod, a prawo wymaga ich ochrony. Do testów szybkości zamaskuj dane albo wygeneruj podobne. Do zwykłych testów wystarczą dwa zmyślone wiersze.',
    44: 'Ten test domyślnie podmienia źródło danych na bazę w pamięci, jeśli ją znajdzie. Z NONE użyje podanego, np. kontenera z @ServiceConnection. W Spring Boot 3.4+ sam rozpoznaje kontenery.',
    45: 'Hibernate pamięta obiekt po numerze i odda ten sam, bez SELECT. Wywołaj flush() i clear() przed odczytem. Dopiero wtedy sprawdzisz mapowanie kolumn.',
    46: 'Równość działa w obie strony, więc wynik testu się nie zmieni, ale szukasz błędu w złym miejscu. AssertJ jest czytelniejsze: assertThat(actual).isEqualTo(expected).',
    47: 'Inny, szybszy SQL z tym samym wynikiem powinien przejść test. Porównanie tekstu psuje się od spacji, a złego warunku nie wykryje, bo zły jest też w teście.',
    48: 'To problem N+1: jedno zapytanie o listę i po jednym na każdy wiersz. Wynik jest poprawny, więc widać go tylko w liczbie zapytań. Pomogą statystyki Hibernate albo datasource-proxy.',
    49: 'Czerwony wynik mówi wtedy o obciążeniu serwera, a nie o kodzie. Pewniejsze jest sprawdzenie planu lub liczby zapytań, a czas mierz osobno.',
    50: 'Najczęściej winne są czas, kolejność, wspólne dane albo sen zamiast czekania. Powtarzanie do skutku uczy zespół lekceważyć czerwony wynik, także prawdziwy.',
    51: 'Test znalazł prawdziwą wadę: kolejność remisów nie jest ustalona, więc na produkcji towar może się powtórzyć na dwóch stronach. Usunięcie remisów z danych tylko ją schowa.',
    52: 'Mała tabela zwykle oddaje wiersze po kolei, więc test długo przechodzi, aż zmieni się plan. Decyzja zależy od tego, czy kolejność jest ważna dla użytkownika metody.',
    53: 'Sam wyjątek nie dowodzi, że pierwsza zmiana została cofnięta. Pieniądze mogły zniknąć z jednego konta i nie dojść na drugie. Odczytaj oba salda nowym zapytaniem.',
    54: 'Gdy połączenie nie wróciło, drugie wywołanie zatrzyma się na limicie czasu: HikariCP zgłasza „Connection is not available”. Pojedyncze wywołanie tego nie pokaże. Ustaw krótki limit.',
    55: 'Metoda ma nic nie znaleźć, bo nikt się tak nie nazywa. Sklejony SQL oddałby wszystkie wiersze. Dodaj też zwykłe nazwisko z apostrofem, np. O\'Neill, bo ono ma działać.',
    56: 'Wychodzi wtedy złe kodowanie i za krótka kolumna. Emoji psuje np. stary utf8 w MySQL, który ma do 3 bajtów na znak. Słowo „test” przejdzie wszędzie.',
    57: 'Obietnica „nigdy null” jest częścią umowy metody, a wywołujący od razu piszą pętlę po wyniku. Po zmianie na null dostaliby NullPointerException, i to tylko wtedy, gdy nic nie ma.',
    58: 'Zmiana wnętrza nie powinna psuć testów, dopóki wynik jest ten sam. Refleksja wiąże test z nazwą metody, a kopia w teście sprawdza samą kopię.',
    59: 'Szybkie najpierw: literówka w Javie zatrzyma sprawdzenie po sekundach. Test uruchamiany tylko przed wydaniem znajdzie błąd, gdy nikt już nie pamięta, która zmiana go dała.',
    60: 'CI patrzy na kod wyjścia, a nie na tekst, i przepuści zepsuty kod. Własny program testowy musi zwrócić kod inny niż 0. Maven i Gradle robią to same.',
    61: 'Im wyżej, tym test wolniejszy i trudniej znaleźć przyczynę. Test przez przeglądarkę powie „nie działa”, a jednostkowy wskaże metodę. Każdy poziom łapie jednak co innego.',
    62: 'Dodaj, że tabele tworzą te same migracje co na produkcji. Mockowany ResultSet sprawdza kolejność wywołań, a nie to, czy zapytanie znajduje właściwe wiersze.',
    63: 'Warunek „coś jest” przejdzie też dla złych wierszy w złej kolejności. assertNotNull jest jeszcze słabsze, bo pusta lista też nie jest null.',
    64: 'Brak elementu, dodatkowy element albo inna kolejność dadzą czerwony wynik. containsExactlyInAnyOrder pominie kolejność, a samo contains pozwoli na nadmiarowe.',
    65: 'Np. 99, 100 i 101 z oczekiwanym wynikiem obok. Każdy wiersz to osobny wynik, więc widać, który przypadek zawiódł. O równoległości decyduje inne ustawienie.',
    66: 'Po pierwszym AssertionError test się kończy i nie wiesz, czy zawodzi jeden przypadek, czy pięć. Jeśli musi zostać pętla, dodaj do komunikatu, który to przypadek.',
    67: 'Wtedy poprawka byłaby w jednym miejscu. Wyłączenie NOT NULL uciszyłoby testy, ale program nadal nie podawałby kolumny i zawiódłby na produkcji.',
    68: 'Na produkcji klucze są włączone, więc test sprawdza inny świat: zapisze pozycję bez zamówienia i będzie zielony. Lepiej niech pomocnik tworzy też nadrzędny wiersz.',
    69: 'Dodawaniem zajęli się autorzy bazy. Twoje jest to, które wiersze trafią do sumy i co wyjdzie, gdy nie ma żadnego. SUM z pustej tabeli daje NULL, a nie zero.',
    70: 'Samo SUM oddałoby NULL, bo nie ma czego dodać, a metoda obiecała liczbę. Pusta tabela to jeden z najważniejszych przypadków testowych, bo tak zaczyna każdy nowy klient.',
    71: 'Z tym samym ziarnem odtworzysz dokładnie te same dane. Bez niego czerwony wynik zniknie przy następnym uruchomieniu i nie będzie czego naprawiać.',
    72: 'Ma być tak prosta, żeby trudno było się w niej pomylić, np. filtr na liście. Gdy różni się od SQL, jedna z wersji jest zła. Atrapa niczego nie liczy, tylko powtarza podaną odpowiedź.',
    73: 'Same zapytania na małych danych trwają milisekundy, a start Springa kilka sekund. Każda inna konfiguracja (@MockitoBean, profil) tworzy nowy kontekst.',
    74: 'Spring zapamiętuje konteksty i używa ich ponownie, ale tylko przy identycznym ustawieniu. Kilka sekund razy liczba zestawów. Używaj wspólnej klasy bazowej.',
    75: 'Na dziesięciu wierszach brak indeksu nic nie znaczy. Nazwy, ograniczenia i mapowanie działają tak samo na małej bazie. Potrzebny jest osobny pomiar na dużych danych i plan.',
    76: 'Ostatnia linia nie wykona się po AssertionError, bo wyjątek od razu opuszcza metodę. Większa pula tylko odsunie chwilę, w której zabraknie połączeń.',
    77: 'Tabele mogą być wspólne, dane nie. Wyczyść je w @BeforeEach albo cofnij transakcję po teście. JUnit nic nie wie o bazie, więc sam niczego nie posprząta.',
    78: 'Test mógł właśnie znaleźć usterkę, a tak dostała ona pieczątkę „ma być”. Najpierw ustal, co ma robić metoda. Gdy zmieniło się wymaganie, zmiana testu jest poprawna.',
    79: 'INNER JOIN zgubi je po cichu, bo nie ma z czym go połączyć. Trzeba LEFT JOIN i obsługi pustych kolumn. Dodaj takie zamówienie do danych testu.',
    80: 'Nie potrzeba wątków: wystarczą dwa obiekty odczytane wcześniej. Druga osoba ma nadal wersję 1, więc jej UPDATE zmieni 0 wierszy. Sprawdź też, że zmiana pierwszej została.',
    81: 'Porównuj wartości: rekordy, listy i liczby. Komunikat powie wtedy, które pole się różni. Rekord ma toString, tyle że nikt nie obiecuje jego wyglądu na zawsze.',
    82: 'Słowa „tylko do odczytu” nikt nie pilnuje, a sprzątanie testów to TRUNCATE. Konto testów nie powinno mieć nawet hasła do produkcji. Ciężki SELECT też ją spowolni.',
    83: 'Komentarz nikogo nie zatrzyma, a w MySQL TRUNCATE nie da się nawet cofnąć. Jeszcze lepiej: baza z kontenera, która żyje tylko podczas testów.',
    84: 'Bazę zostaw prawdziwą, bo to ona jest sprawdzana. Obcy system bywa niedostępny i zmienia dane, a WireMock odda zawsze ten sam JSON, także błąd 500, gdy chcesz go sprawdzić.',
    85: 'Najczęstsze pomyłki to zamienione kolumny i zły wynik dla braku wiersza, np. wyjątek zamiast pustego Optional. Test tylko „jest” nie zauważy tej drugiej.',
    86: 'Po zamianie „test” i „test” wyglądają tak samo, więc wynik się zgadza. Daj każdemu polu inną, rozpoznawalną wartość: przy Jan, Kowalski zamiana od razu rzuca się w oczy.',
    87: 'Baza ma własny zegar i trzyma mikrosekundy, więc dokładna równość zawiedzie. Zegar bazy na innym komputerze może się też trochę różnić, wtedy dodaj mały zapas.',
    88: 'O 23:30 UTC w Warszawie i Tokio jest już następny dzień, a na serwerze w UTC jeszcze nie. Laptop i CI mogą więc dać różne daty. Dwa uruchomienia w tej samej strefie nic nie pokażą.',
    89: 'Układ „przygotuj, wykonaj, sprawdź”. Logika w teście sama potrzebowałaby testu: pomyłka w pętli może sprawić, że nic nie zostanie sprawdzone.',
    90: 'Dwa błędy mogą się znieść: zapis i odczyt zamieniają te same kolumny, a test jest zielony. Zakazu nie ma, ale przy jednym teście na DAO zajrzyj do tabeli wprost.',
    91: 'W naszej próbie DAO oddało imię „Jan”, a w kolumnie imię leżał „Kowalski”. Drugi test przez to samo DAO powtórzy pomyłkę. Raport z tej tabeli pokaże już złe dane.',
    92: './mvnw test plus Docker. Testcontainers sam pobierze bazę, a migracje utworzą tabele. Każdy ręczny krok ktoś kiedyś pominie i straci na tym pół dnia.',
    93: 'Ktoś czyści tabelę, gdy ty właśnie liczysz wiersze, i nikt nie widzi przyczyny. Baza w kontenerze jest dla każdego osobna i taka sama.',
    94: 'Test szczegółów pęka przy każdej przebudowie, choć program działa dobrze: zastąp go testem wyniku. Test zachowania ostrzega cię przed błędem i to on „przeszkadza” słusznie.',
    95: 'Atrapy nie znają zachowania nowego sterownika, a kompilacja sprawdza tylko nazwy metod. Dopiero prawdziwe zapytanie pokaże np. inny typ oddawany przez getObject.',
    96: 'JUnit rozróżnia Failures i Errors. Failure to zły wynik sprawdzenia. Przy Errors test do sprawdzenia często nie doszedł, więc zajrzyj najpierw na przyczynę wyjątku.',
    97: 'Wyłączony test daje złudzenie ochrony: jest w kodzie, a niczego nie pilnuje. Opis z numerem zgłoszenia i datą pozwala do niego wrócić. Bez opisu nikt nie wie, po co był.',
    98: 'Pięć punktów, które łapią większość usterek w SQL: zależność od innych testów, brak WHERE, pomyłkę <= i <, NULL oraz literówkę udającą oczekiwany błąd.',
    99: 'Powtórzoną wartość odrzuca baza, a rabat liczy Java. Używaj bazy tam, gdzie to ona decyduje o wyniku. Atrapa przyjmie dwa takie same adresy bez słowa.',
    100: 'Zepsuj na chwilę zapytanie. Dobry test od razu to pokaże. Pełne pokrycie znaczy tylko, że linie się wykonały, a udawana baza nie sprawdza SQL wcale.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: który test zauważy usterkę', t: 'Psujemy DAO na cztery sposoby i uruchamiamy na nim dwa testy. Dobry test powinien zauważyć każdą usterkę.\n\n1. **Dobre DAO** przechodzi oba testy. Tak musi być, inaczej test sam jest zepsuty.\n2. **Bez `WHERE`.** Słaby test ma jeden wiersz, który i tak pasuje. Nic nie widzi. Mocny ma towar za 101 i od razu się zapala.\n3. **`<` zamiast `<=`.** Zauważy to tylko test z ceną równo na granicy.\n4. **Bez `ORDER BY`.** Wiersze wstawiono od najdroższego, więc zła kolejność wychodzi na jaw.\n5. **Literówka w tabeli.** Tę złapią oba, bo SQL naprawdę się wykonuje. Atrapa nie złapałaby jej wcale.\n\nW drugiej części dwa testy dzielą jedną bazę. Ta sama para raz przechodzi, a raz nie: zależy to od kolejności. Osobna baza dla każdego testu usuwa kłopot.\n\nPsucie kodu, żeby sprawdzić testy, ma nazwę: testy mutacyjne. W Javie robi to narzędzie PIT.', k: String.raw`import java.sql.*;

record ProductDao(Connection c, String sql) {
    void insert(String name, int price) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO towary (nazwa, cena) VALUES (?, ?)")) {
            p.setString(1, name);
            p.setInt(2, price);
            p.executeUpdate();
        }
    }
    List<String> upTo(int price) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            if (sql.contains("?")) p.setInt(1, price);
            try (ResultSet r = p.executeQuery()) {
                List<String> all = new ArrayList<>();
                while (r.next()) all.add(r.getString("nazwa"));
                return all;
            }
        }
    }
}

interface Test { boolean passes(ProductDao dao) throws SQLException; }

static Connection nowaBaza() throws SQLException {
    Connection c = DriverManager.getConnection("jdbc:h2:mem:");            // tylko dla tego połączenia
    try (Statement s = c.createStatement()) { s.execute("CREATE TABLE towary (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20), cena INT)"); }
    return c;
}
static String wynik(Test test, String sql) throws SQLException {
    try (Connection c = nowaBaza()) {
        return test.passes(new ProductDao(c, sql)) ? "zielony" : "CZERWONY";
    } catch (SQLException e) {
        return "CZERWONY";
    }
}

Test slaby = dao -> {
    dao.insert("kubek", 20);
    return !dao.upTo(100).isEmpty();
};
Test mocny = dao -> {
    dao.insert("drogi", 101);
    dao.insert("równy", 100);
    dao.insert("tani", 99);
    return dao.upTo(100).equals(List.of("tani", "równy"));
};

Map<String, String> wersje = new LinkedHashMap<>();
wersje.put("dobre DAO", "SELECT nazwa FROM towary WHERE cena <= ? ORDER BY cena");
wersje.put("bez WHERE", "SELECT nazwa FROM towary ORDER BY cena");
wersje.put("< zamiast <=", "SELECT nazwa FROM towary WHERE cena < ? ORDER BY cena");
wersje.put("bez ORDER BY", "SELECT nazwa FROM towary WHERE cena <= ?");
wersje.put("literówka", "SELECT nazwa FROM towarry WHERE cena <= ? ORDER BY cena");
for (var w : wersje.entrySet()) {
    System.out.println(w.getKey() + ": słaby " + wynik(slaby, w.getValue()) + ", mocny " + wynik(mocny, w.getValue()));
}

String dobry = wersje.get("dobre DAO");
Test dodaje = dao -> { dao.insert("koc", 50); return dao.upTo(100).contains("koc"); };
Test pusta = dao -> dao.upTo(100).isEmpty();
for (boolean odwrotnie : new boolean[] {false, true}) {
    List<Test> kolejnosc = odwrotnie ? List.of(dodaje, pusta) : List.of(pusta, dodaje);
    try (Connection wspolna = nowaBaza()) {
        boolean zielone = true;
        for (Test t : kolejnosc) zielone &= t.passes(new ProductDao(wspolna, dobry));
        System.out.println("wspólna baza, " + (odwrotnie ? "najpierw dodaje" : "najpierw pusta") + ": " + (zielone ? "zielone" : "CZERWONE"));
    }
}
System.out.println("osobne bazy: " + wynik(dodaje, dobry) + ", " + wynik(pusta, dobry));
// dobre DAO: słaby zielony, mocny zielony
// bez WHERE: słaby zielony, mocny CZERWONY
// < zamiast <=: słaby zielony, mocny CZERWONY
// bez ORDER BY: słaby zielony, mocny CZERWONY
// literówka: słaby CZERWONY, mocny CZERWONY
// wspólna baza, najpierw pusta: zielone
// wspólna baza, najpierw dodaje: CZERWONE
// osobne bazy: zielony, zielony`,
    grafika: { plik: 'co-zauwazy', svg: ['tabele', { title: 'Kto zauważy zepsute DAO', alt: 'Tabela czterech usterek w zapytaniu. Atrapa nie zauważa żadnej. Słaby test z jednym wierszem zauważa tylko literówkę w nazwie tabeli. Test z danymi po obu stronach granicy zauważa wszystkie cztery.', note: 'Zepsuj kod na próbę. Jeśli test jest nadal zielony, dodaj mu dane.', tables: [{ name: 'Usterka w SQL i trzy rodzaje testów', cols: ['usterka', 'atrapa', 'jeden wiersz', 'dane po obu stronach'], rows: [['brak WHERE', 'nie widzi', 'nie widzi', 'łapie'], ['< zamiast <=', 'nie widzi', 'nie widzi', 'łapie'], ['brak ORDER BY', 'nie widzi', 'nie widzi', 'łapie'], ['literówka w tabeli', 'nie widzi', 'łapie', 'łapie']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'no', '0,2': 'no', '1,2': 'no', '2,2': 'no', '3,2': 'ok', '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: klasa testów w JUnit', t: 'To prawdziwa klasa testów. Zwykle leży w `src/test/java`, a uruchamia ją Maven albo IDE. Tutaj uruchamiamy ją z `main`, żeby wszystko było w jednym pliku. Potrzebne są biblioteki `junit-jupiter` i `junit-platform-launcher`.\n\n1. **Każdy test dostaje nową bazę** z `@BeforeEach`, a `@AfterEach` ją zamyka, także po nieudanym teście.\n2. **Numer z `insert`.** Nie wpisujemy `1` na stałe, tylko używamy tego, co oddała baza.\n3. **Pusta cena.** `getInt` oddaje dla `NULL` zero. Test od razu to pokazuje: oczekiwał `null`, a dostał `0`.\n4. **Konkretny błąd.** Sprawdzamy kod 23505, a nie sam fakt wyjątku.\n5. **`BigDecimal`.** `compareTo` uznaje 20 i 20.00 za równe, a `equals` nie.\n6. **Poprawka.** Zamieniamy odczyt na `getObject` i ten sam zestaw jest cały zielony.\n\nTaka jest właściwa kolejność przy naprawianiu usterki: najpierw czerwony test, potem poprawka.', k: String.raw`import java.sql.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.launcher.listeners.*;
import org.junit.platform.engine.discovery.DiscoverySelectors;
import static org.junit.jupiter.api.Assertions.*;

record Product(int id, String name, Integer stock, BigDecimal price) { }

static class ProductDao {
    static boolean fixed;                                    // przełącznik: przed i po poprawce
    private final Connection c;
    ProductDao(Connection c) { this.c = c; }

    int insert(String name, Integer stock, BigDecimal price) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO towary (nazwa, sztuk, cena) VALUES (?, ?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            p.setString(1, name);
            p.setObject(2, stock);
            p.setBigDecimal(3, price);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return keys.getInt(1); }
        }
    }
    Optional<Product> find(int id) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT nazwa, sztuk, cena FROM towary WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) {
                if (!r.next()) return Optional.empty();
                Integer stock = fixed ? r.getObject("sztuk", Integer.class) : Integer.valueOf(r.getInt("sztuk"));
                return Optional.of(new Product(id, r.getString("nazwa"), stock, r.getBigDecimal("cena")));
            }
        }
    }
}

@TestMethodOrder(MethodOrderer.MethodName.class)
public static class ProductDaoTest {
    Connection connection;
    ProductDao dao;

    @BeforeEach
    void open() throws SQLException {
        connection = DriverManager.getConnection("jdbc:h2:mem:");
        try (Statement s = connection.createStatement()) {
            s.execute("CREATE TABLE towary (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) UNIQUE, sztuk INT, cena DECIMAL(10, 2))");
        }
        dao = new ProductDao(connection);
    }

    @AfterEach
    void close() throws SQLException { connection.close(); }

    @Test
    void readsWhatItSaved() throws SQLException {
        int id = dao.insert("kubek", 5, new BigDecimal("20"));
        Product found = dao.find(id).orElseThrow();
        assertEquals("kubek", found.name());
        assertEquals(5, found.stock());
        assertEquals(0, new BigDecimal("20").compareTo(found.price()));     // equals dałoby fałsz: 20 i 20.00
    }

    @Test
    void keepsUnknownStockAsNull() throws SQLException {
        int id = dao.insert("lampa", null, BigDecimal.TEN);
        assertNull(dao.find(id).orElseThrow().stock());
    }

    @Test
    void returnsEmptyForUnknownId() throws SQLException {
        int id = dao.insert("koc", 1, BigDecimal.ONE);
        assertEquals(Optional.empty(), dao.find(id + 1));
    }

    @Test
    void rejectsRepeatedName() throws SQLException {
        dao.insert("kubek", 5, BigDecimal.ONE);
        SQLException e = assertThrows(SQLException.class, () -> dao.insert("kubek", 6, BigDecimal.TWO));
        assertEquals("23505", e.getSQLState());
    }
}

static void uruchom(String opis) {
    SummaryGeneratingListener listener = new SummaryGeneratingListener();
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(DiscoverySelectors.selectClass(ProductDaoTest.class)).build(), listener);
    TestExecutionSummary s = listener.getSummary();
    System.out.println(opis + ": zielone " + s.getTestsSucceededCount() + ", czerwone " + s.getTestsFailedCount());
    s.getFailures().forEach(f -> System.out.println("  " + f.getTestIdentifier().getDisplayName() + ": " + f.getException().getMessage()));
}

uruchom("przed poprawką");
ProductDao.fixed = true;
uruchom("po poprawce");
// przed poprawką: zielone 3, czerwone 1
//   keepsUnknownStockAsNull(): expected: <null> but was: <0>
// po poprawce: zielone 4, czerwone 0` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Test przechodzi sam, a w zestawie nie.** Inny test zostawił dane we wspólnej bazie.\n- **Wszystko zielone, a na produkcji błąd w SQL.** Testy używają atrapy, więc zapytania nikt nie wykonał.\n- **„Nie ma tabeli”, choć ją utworzono.** Adres `jdbc:h2:mem:` bez nazwy daje każdemu połączeniu własną bazę.\n- **Ktoś usunął `WHERE`, a testy milczą.** Brakuje wierszy, których zapytanie ma nie pokazać.\n- **„Oczekiwano 20, jest 20.00”.** `BigDecimal` porównano przez `equals`.\n- **Test psuje się raz na miesiąc.** Używa bieżącej daty albo kolejności bez `ORDER BY`.\n- **Zielone na H2, czerwone na serwerze.** Zapytanie używa składni PostgreSQL. Uruchom je w Testcontainers.\n- **Oczekiwano `id` 1, jest 2.** Licznik nie cofa się po `rollback`.' },
];
