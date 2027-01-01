// 10/18 Wspólne połączenie dla DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Usługa zrobiła `rollback`, a w bazie i tak został ślad. Winne jest zwykle jedno DAO, które otworzyło własne połączenie. Nauczysz się rozpoznawać ten błąd, naprawiać dane i pilnować, żeby nie wrócił.\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić, czego `rollback` nie cofnie,\n- znaleźć DAO z własnym połączeniem w kodzie i w teście,\n- przebudować DAO tak, żeby błąd był niemożliwy,\n- powiedzieć, kiedy dwa połączenia są w porządku.' },
    2: { t: '`commit` i `rollback` działają tylko na połączeniu, na którym je wywołasz. Drugie połączenie to druga, niezależna transakcja, nawet w tej samej metodzie i do tej samej bazy.\n\nNowe połączenie ma domyślnie włączony autocommit. Jego zapis jest więc zatwierdzony od razu, zanim wiadomo, czy reszta operacji się uda.\n\nNajgorsze jest to, że nic się nie psuje na oczach. `rollback` kończy się bez błędu, tylko cofa mniej, niż myślisz.' },
    3: { t: 'Robicie zakupy razem, ale każde ma własny koszyk. Ty rezygnujesz i odkładasz swoje rzeczy. Druga osoba zdążyła już zapłacić. W domu jest makaron bez sosu.\n\nJeden wspólny koszyk rozwiązuje sprawę: albo płacicie za wszystko, albo za nic.' },
    4: { t: 'Zamówienie i pozycja, a na końcu błąd. Przy wspólnym połączeniu znika jedno i drugie. Przy osobnych znika tylko zamówienie, a pozycja wskazuje numer, którego nie ma. Program przy tym nie zgłosi nic więcej niż pierwotny błąd, więc o sierocie dowiesz się z raportu albo od klienta:' },
    5: { t: 'Szukaj w DAO słów `getConnection`. Ta metoda sama działa poprawnie i przechodzi swoje testy. Szkodzi dopiero wtedy, gdy jest jednym z kroków większej operacji. Tak samo groźny jest „ratunek” w stylu `if (connection == null) connection = source.getConnection();`, bo zapomniany parametr po cichu da osobną transakcję:' },
    6: { t: 'Połączenie otwiera tylko usługa. DAO niczego nie zamyka i nie zatwierdza, zamyka tylko własne `PreparedStatement` i `ResultSet`. Każde wywołanie ma `connection` w nawiasie, więc brak rzuca się w oczy. Trzy zapisy mają teraz jeden los: albo zostają wszystkie, albo żaden:' },
    7: { t: 'Ten sam błąd wygląda różnie, zależnie od tabel. Bez klucza obcego zostaje sierota. Z kluczem obcym dostajesz mylący błąd „nie ma rodzica”, bo drugie połączenie nie widzi niezatwierdzonego zamówienia. Gdy oba zmieniają ten sam wiersz, operacja czeka sama na siebie aż do limitu czasu. Baza nie wykryje tu zakleszczenia, bo druga połowa czekania jest w Javie:' },
    8: { t: '- Policz otwarcia połączeń w teście. Jedna operacja to jedno otwarcie.\n- Zapytaj bazę o numer sesji: `SESSION_ID()` w H2, `pg_backend_pid()` w PostgreSQL.\n- Wywołaj błąd po każdym kroku i sprawdź wszystkie tabele, także dziennik i stan towaru.\n- Szukaj sierot zapytaniem z `NOT EXISTS`. `NOT IN` z pustą wartością w kolumnie nie znajdzie nic.\n- Zatrzymaj debugger w środku operacji i zajrzyj do bazy innym programem. Wiersz, który już widać, zatwierdzono za wcześnie.' },
    9: { t: '- Spring przypina połączenie do wątku, więc DAO bierze je bez parametru.\n- `JdbcTemplate` korzysta z tego przypiętego. Ręczne `dataSource.getConnection()` da drugie.\n- Hibernate i `JdbcTemplate` mogą dzielić jedną transakcję, ale Hibernate odkłada zapisy do `flush()`.\n- Rekrutacja: „czemu rollback nie cofnął wszystkiego?”.' },
    10: { t: '- Poprawione dwa DAO z trzech: błąd jest rzadszy, więc trudniejszy do znalezienia.\n- DAO zamyka cudze połączenie: następne DAO dostaje błąd.\n- DAO woła `setAutoCommit(true)`: wcześniejsze zapisy usługi są zatwierdzone.\n- Nowy wątek w środku: nie zna połączenia przypiętego do poprzedniego.\n- Jedno połączenie w polu klasy: miesza transakcje różnych klientów.\n- Klucz obcy chroni przed sierotami, ale nie przed samym błędem.' },
    11: { t: 'Brak `connection` w nawiasie widać dopiero, gdy się go szuka. Skutek: sprzedaż cofnięto, a dziennik dalej twierdzi, że kubek sprzedano. Takie DAO zostaje zwykle po przebudowie, gdy ktoś poprawił dwa z trzech i uznał sprawę za zamkniętą:' },
    12: { t: 'Najpewniej jest wtedy, gdy DAO w ogóle nie dostaje źródła połączeń. Nikt nie musi wtedy pamiętać o zasadzie, bo pomyłki nie da się napisać. Stary kod przenoś stopniowo: dodaj metodę z `Connection`, a dawna niech otwiera połączenie i ją woła:' },
    13: { t: '- Dziennik prób, który ma przetrwać rollback.\n- Dwie niezależne prośby dwóch klientów.\n- Raport z kopii bazy tylko do odczytu.\n- Praca w tle po zatwierdzeniu.\n\nTo ma być świadoma decyzja, widoczna w nazwie metody, np. `logInOwnTransaction`. Pamiętaj o puli: taka operacja zajmuje dwa połączenia naraz.' },
    14: { t: 'Jedna operacja to jedno połączenie. Otwiera je i zamyka usługa, a DAO tylko z niego korzysta. Pilnuj tego testem, który psuje kolejne kroki i liczy otwarcia. Klucze obce zostaw jako drugie zabezpieczenie.' },
  },
  o: {
    14: { A: 'Sterownik wysłał polecenia w innej kolejności', C: 'Klucz obcy wyłączył rollback dla tej tabeli' },
    15: { D: 'Bo baza testowa sama łączy oba połączenia' },
    16: { A: 'Wierszem zapisanym bez commit' },
    18: { B: 'Tak, pod warunkiem że tabela ma też indeks' },
    19: { C: 'Sprawdzić, czy metoda DAO rzuca wyjątek', D: 'Porównać adresy baz w obu klasach' },
    22: { B: 'Klasa DAO oznaczona jako final', C: 'Krótszy limit czasu w puli' },
    24: { B: 'Brakuje commit przed końcem try' },
    27: { C: 'Zatwierdza zmiany przed oddaniem połączenia', D: 'Zamyka też polecenia innych DAO' },
    28: { A: 'JdbcTemplate zawsze czyta z kopii bazy', B: 'Hibernate trzyma dane na innym połączeniu na stałe' },
    29: { C: 'Bo ThreadLocal działa tylko w wątku main', D: 'Bo baza liczy je do limitu połączeń' },
    30: { B: 'Możliwość wycofania zmian po błędzie', A: 'Możliwość użycia PreparedStatement' },
    31: { D: 'Oddać pusty wynik, jakby nie było danych' },
    33: { A: 'Gdy pierwsze jest wolne i trzeba je przyspieszyć', C: 'Gdy zapisy idą do dwóch różnych tabel', D: 'Gdy DAO są w różnych pakietach' },
    34: { B: 'Wpis powinien powstać przed sprzedażą', C: 'Zabrakło klucza obcego do tabeli towarów' },
    35: { B: 'Od razu DELETE, a potem szukać przyczyny', D: 'Zwiększyć limit czasu transakcji' },
    36: { D: 'Od razu na produkcji, bo kopia i tak istnieje' },
    38: { C: 'Bez niego baza nie wykona JOIN' },
    40: { A: 'Baza odrzuca dziesiąte połączenie jako powtórzone', B: 'Przeglądarki blokują się nawzajem', D: 'Metoda usługi może działać tylko raz naraz' },
    41: { A: 'Bo limit czasu jest domyślnie wyłączony w Javie', D: 'Bo blokady wierszy nie są sprawdzane przy UPDATE' },
    42: { A: 'Na to, że insert wołane jest trzy razy', B: 'Na brak commit po każdym insert', C: 'Na to, czy log jest wołany jako pierwszy' },
    43: { B: 'Usunąć wszystkie DAO i napisać je od nowa', D: 'Dodać commit na końcu każdej starej metody' },
    44: { A: 'Od tych, które wykonują się najszybciej', D: 'Od tych, które mają najwięcej testów' },
    45: { D: 'Nie, bo połączenie i tak otworzy się od nowa' },
    47: { D: 'Liczbę wywołań każdego DAO' },
    48: { A: 'Bo ostatni krok nigdy nie zawodzi', D: 'Bo rollback cofa tylko jeden krok naraz' },
    52: { A: 'Żaden, bo usługa ustawiła false wcześniej' },
    54: { C: 'Spring przeniesie połączenie do nowego wątku' },
    55: { B: 'Strumień zamknie połączenie po pierwszym elemencie', C: 'Baza przyjmuje zapisy tylko od wątku głównego' },
    57: { A: 'Tak, jeśli obie są na tym samym serwerze i mają to samo hasło' },
    58: { A: 'Nie, każdy schemat to osobne połączenie' },
    60: { A: 'Żeby DAO nie mogło wykonać SELECT', B: 'Żeby ukryć przed DAO nazwę bazy' },
    61: { A: 'Że użyto dwóch poleceń' },
    63: { C: 'Nie, bo odczyt nie używa połączenia' },
    64: { D: 'Drugie DAO czytało z pamięci podręcznej sterownika' },
    69: { A: 'Liczba wszystkich wierszy w tabeli', C: 'Nazwa indeksu na kluczu obcym', D: 'Wersja sterownika JDBC' },
    70: { B: 'Usuwać wpisy z dziennika po każdym rollback', C: 'Wywołać DAO dziennika jako ostatnie' },
    72: { D: 'Nie, bo atrapy działają tylko z odczytem' },
    73: { A: 'Bo Spring po nazwie dobiera transakcję', C: 'Bo mówi, że metoda jest szybsza od zwykłej' },
    74: { C: 'Tyle, ile metod DAO woła usługa' },
    75: { B: 'NESTED zawsze zatwierdza się pierwsza', C: 'NESTED działa tylko dla odczytów' },
    76: { D: 'Pierwsze DAO, które coś zapisało' },
    77: { A: 'Wątek zostanie usunięty z puli', C: 'Połączenie samo otworzy się ponownie', D: 'ThreadLocal wyczyści się przy sprzątaniu pamięci' },
    78: { C: 'Tak, ale wartość przechodzi do każdego nowego wątku' },
    79: { B: 'Że baza powtórzyła każdą operację', D: 'Że połowa operacji skończyła się rollback' },
    80: { A: 'Większy rozmiar tabeli', B: 'Dłuższy czas kompilacji', D: 'Więcej wierszy w wyniku SELECT' },
    83: { C: 'Połączenia będą zamykać się same', D: 'Konstruktor rozpocznie transakcję' },
    84: { A: 'Klasy DAO mają mieć najwyżej sto linii', B: 'Usługi nie mogą wołać innych usług', D: 'Każde DAO ma mieć własny test' },
    87: { B: 'Oba zawsze rzucają wyjątek', C: 'Oba wymagają klucza obcego' },
    88: { D: 'Nie, bo kaskada kasuje rodziców' },
    90: { A: 'Wysłać Connection drugiemu programowi', C: 'Dać obu programom to samo konto bazy' },
    91: { B: 'Kompilator usunie ten warunek', D: 'source.getConnection() też odda null' },
    93: { A: 'Bo baza ukrywa sieroty w wynikach SELECT', C: 'Bo błąd występuje tylko w H2', D: 'Bo rollback zapisuje ostrzeżenie tylko w bazie' },
    95: { D: 'Debugger zatwierdza zmiany przy zatrzymaniu' },
    97: { A: 'Czy ma własny test bez bazy', C: 'Czy nazwa tabeli zgadza się z nazwą klasy' },
    98: { A: 'Nic, bo pula odbierze je po minucie', B: 'Usługa nie będzie mogła otworzyć następnego', C: 'Połączenie przejdzie na inną bazę' },
    99: { D: 'Osobny wątek na każdy zapis, wspólne pole static, brak testów' },
  },
  w: {
    1: 'Drugie połączenie miało autocommit, więc jego zapis był zatwierdzony od razu. rollback pierwszego go nie dotyczy, bo działa tylko u siebie. Ta sama baza nie oznacza tej samej transakcji.',
    2: 'Znika tylko wiersz 1, zapisany na cofanym połączeniu. Wiersz 2 zatwierdził się sam, zanim doszło do rollback. Dokładnie tak powstaje połowa zamówienia, i to bez żadnego wyjątku.',
    3: 'Domyślnie widać tylko zatwierdzone zmiany innych, a pierwsze jeszcze nie zrobiło commit. Dlatego DAO na własnym połączeniu czyta stare dane, choć usługa przed chwilą je zmieniła.',
    4: 'Zmienna to tylko nazwa. Obie wskazują jedno połączenie, więc jest to jedna transakcja i cofa się całość. Liczy się obiekt, a nie liczba zmiennych ani DAO.',
    5: 'commit też działa tylko u siebie, więc widać wiersz 1. Zapis drugiego połączenia nadal czeka i po zamknięciu może przepaść. Tu ginie druga połowa pracy, a nie pierwsza.',
    6: 'Zmienne wskazują ten sam obiekt, więc usługa też ma zamknięte połączenie. try zamyka to, co dostało, i nie pyta, kto to otworzył. Następny krok zgłosi błąd 90007.',
    7: 'Zamówienia 9 nie ma, a 1 jest i ma dwie pozycje. NOT EXISTS zostawia pozycje, dla których nie znaleziono rodzica. Zamówienie 2 bez pozycji to inny kłopot i to zapytanie go nie pokaże.',
    8: 'Każdy wątek ma własną wartość, a w nowym nikt jej nie ustawił, więc jest null. Dlatego transakcja przypięta do wątku nie przechodzi do nowego. DAO w tle dostanie inne połączenie.',
    9: 'Baza pilnuje klucza obcego i odrzuca wiersz z rodzicem, którego nie ma. Sierota nie powstanie, a błąd zobaczysz od razu, a nie po miesiącu. Rodzica baza sama nie utworzy.',
    10: 'NULL oznacza „brak powiązania” i klucz obcy go przepuszcza, bo nie ma czego sprawdzać. To cicha dziura w ochronie. Dodaj NOT NULL, jeśli rodzic jest konieczny.',
    11: 'getConnection za każdym razem tworzy nowe połączenie i nową sesję. Ten sam adres oznacza tylko tę samą bazę. Stąd bierze się złudzenie, że dwa DAO „łączą się z tym samym”.',
    12: 'Drugie połączenie czeka na blokadę pierwszego, a pierwsze nie skończy, bo czeka na metodę. Baza widzi tylko jedno czekanie. Ratuje limit czasu: HYT00 to właśnie jego przekroczenie.',
    13: 'Dwa DAO w jednej metodzie nic nie znaczą dla bazy, bo ona nie widzi kodu w Javie. Liczy się, czy użyły tego samego połączenia. To zdanie tłumaczy prawie każdy błąd z tej lekcji.',
    14: 'rollback cofa bez wyjątku tylko to, co było na jego połączeniu. Skoro pozycja została, zapisano ją gdzie indziej albo zatwierdzono wcześniej. Szukaj getConnection w klasach DAO.',
    15: 'Test pojedynczego DAO sprawdza jeden zapis, a ten się udaje. Kłopot powstaje dopiero między krokami. Potrzebny jest test całej usługi z błędem w ostatnim kroku.',
    16: 'Np. pozycja zamówienia numer 77, choć takiego zamówienia nie ma w tabeli. Raport z JOIN ją pominie, a suma z samej tabeli pozycji policzy. Stąd biorą się dwie różne kwoty.',
    17: 'Drugie połączenie nie widzi niezatwierdzonego zamówienia, więc dla niego rodzica nie ma. W naszej próbie H2 dał 23506 od razu. To mylące, bo w debuggerze zapis zamówienia właśnie się udał.',
    18: 'To dodatkowe zabezpieczenie: złapie dziecko bez rodzica. Dziennik czy stan towaru nie mają takiego powiązania, więc zostaną. Granicę transakcji i tak musi wyznaczyć usługa.',
    19: 'Jedna operacja powinna otworzyć jedno połączenie. Dwa oznaczają błąd albo świadomy wyjątek. Liczba jest zawsze taka sama, więc test nie zależy od szybkości komputera.',
    20: 'Każde połączenie obsługuje osobny proces, więc dwa różne numery dowodzą dwóch połączeń. W H2 służy do tego SESSION_ID(). Wersja i nazwa bazy są wspólne dla wszystkich sesji.',
    21: 'Wystarczy jedno, żeby po rollback coś zostało. Objaw jest teraz rzadszy i mniejszy, np. sam wpis w dzienniku. Popraw wszystkie i dodaj test, który psuje ostatni krok.',
    22: 'Jeśli DAO dostaje tylko Connection w parametrze, nie ma skąd wziąć innego i błędu nie da się napisać. Komentarz działa, dopóki ktoś go czyta. final dotyczy dziedziczenia, a nie połączeń.',
    23: 'Kto otworzył, ten zamyka. DAO nie wie, czy po nim będzie jeszcze ktoś, więc jego close psuje następny krok. Garbage collector może przyjść za godzinę, a pula skończy się wcześniej.',
    24: 'try z zasobem zamyka wszystko, co wymienisz w nawiasie, także cudze. Następne DAO dostanie „obiekt jest zamknięty”. W try dawaj tylko to, co sam otworzyłeś: PreparedStatement i ResultSet.',
    25: '@Transactional otwiera połączenie i przypina je do wątku, a JdbcTemplate najpierw szuka przypiętego. Dlatego oba DAO dostają to samo bez parametru. W innym wątku to nie zadziała.',
    26: 'Źródło nic nie wie o transakcji i wydaje następne wolne połączenie, z włączonym autocommit. Użyj JdbcTemplate, JdbcClient albo DataSourceUtils.getConnection(dataSource).',
    27: 'Sprawdza, czy połączenie należy do transakcji, i wtedy je zostawia. Zwykłe close oddałoby je do puli w połowie pracy. JdbcTemplate robi to za ciebie.',
    28: 'Hibernate odkłada zapisy, by wysłać je razem, najpóźniej przed commit. Połączenie jest wspólne, ale INSERT jeszcze nie poszedł. Zawołaj flush() przed zapytaniem JDBC.',
    29: 'Wątki z puli są używane ponownie i pamiętają swoją wartość: w naszej próbie drugie zadanie odczytało „Anna” po pierwszym. Następny klient dostałby cudze połączenie. remove() dawaj w finally.',
    30: 'Metoda insert(product) wygląda, jakby działała zawsze, a poza transakcją zrobi osobny zapis. Zyskujesz krótsze metody. Dlatego dobrze, gdy DAO poza transakcją rzuca jasny wyjątek.',
    31: 'Ciche otwarcie własnego połączenia to dokładnie błąd z tej lekcji, tylko ukryty. Wyjątek wskaże miejsce wywołania już w teście. W Springu daje to Propagation.MANDATORY.',
    32: 'rollback Anny cofnie zakup Olka, bo oboje są w jednej transakcji. Do tego jedno zerwane połączenie zatrzyma cały program. Wspólne ma być w jednej operacji, a nie w całym programie.',
    33: 'Wpis o próbie ma sens także wtedy, gdy zakup się nie udał, więc musi zatwierdzić się osobno. To świadomy wybór. Nazwij metodę tak, żeby było to widać. Dwie tabele nie są powodem.',
    34: 'Sprzedaży nie ma, a dziennik twierdzi, że była. Osobno zapisuj próby („próba zakupu”), a skutki („sprzedano”) razem ze sprzedażą, żeby znikały z nią.',
    35: 'Bez poprawki kodu sieroty wrócą, a po usunięciu stracisz ślady, z których widać godzinę i operację. Usuwane wiersze najpierw skopiuj do osobnej tabeli. Sztuczni rodzice tylko ukryją problem.',
    36: 'Kopia i usunięcie to jedna operacja, więc obowiązuje ta sama zasada. Gdy skopiowano 300, a usunięto 301, zrób rollback i sprawdź warunek. DELETE na początku nie zostawi czego kopiować.',
    37: 'Baza nie doda reguły, której dane już nie spełniają: w naszej próbie był to błąd 23506. W PostgreSQL można dodać klucz z NOT VALID: pilnuje nowych wierszy, a stare sprawdzisz później.',
    38: 'Do bazy piszą też skrypty i inne programy, które nie znają twojej usługi. Klucz odrzuci zły wiersz w chwili zapisu, gdy łatwo znaleźć winnego. Sam INSERT lekko zwalnia, a nie przyspiesza.',
    39: 'Pierwsze dziesięć połączeń rozchodzi się po jednym, a drugiego nikt już nie dostanie. Po limicie czasu dostaniesz wyjątki, choć baza prawie nic nie robi. Większa pula tylko przesunie granicę.',
    40: 'Każda operacja potrzebuje dwóch połączeń, więc przy dziesięciu osobach pula 10 się zatyka. Ten sam błąd dał inny objaw. Sprawdź w logach limit czekania na połączenie.',
    41: 'Baza wykrywa koła tylko między swoimi transakcjami, a tu pierwsza nic od niej nie chce: czeka w Javie na powrót metody. Ustaw lock_timeout, żeby czekanie miało koniec.',
    42: 'Dwa kroki mają połączenie, a trzeci nie, więc skądś musi je wziąć. Zapytaj, skąd i czy tak ma być. Brak commit przy każdym kroku jest akurat poprawny.',
    43: 'Stare metody otwierają połączenie i wołają nowe, więc nic się nie psuje. Potem przełączaj operacje po jednej, każdą z testem awarii. Na końcu usuń stare metody.',
    44: 'Tam połowa zapisu najbardziej szkodzi i najtrudniej ją odkręcić. Pojedynczy odczyt nie zostawi śladu w bazie. Potem idź w dół listy, bo zasada ma obowiązywać wszędzie.',
    45: 'Przekazujesz odwołanie do jednego obiektu, więc transakcja jest ta sama na każdym poziomie. Kopia nie powstaje. Jeśli parametr przeszkadza, użyj połączenia przypiętego do wątku.',
    46: 'Dwa opakowania mogą prowadzić do jednego prawdziwego połączenia, więc różne liczby nic nie znaczą. Do tego ta liczba nie musi być niepowtarzalna. Zapytaj bazę o numer sesji.',
    47: 'Zapomniane DAO zwykle pisze do tabeli pomocniczej, więc sprawdź także dziennik, stan towaru i liczniki. Tekst wyjątku będzie dobry nawet wtedy, gdy w bazie została połowa pracy.',
    48: 'Commit w drugim DAO wyjdzie na jaw tylko wtedy, gdy awaria nastąpi po nim i ktoś porówna tabele. Różne miejsca awarii odsłaniają różne błędy, a test w pętli kosztuje kilka linii.',
    49: 'Pokazujesz, że rozumiesz granicę transakcji. Dodaj przykłady: getConnection w DAO, zapomniane setAutoCommit(false), nowy wątek, REQUIRES_NEW. rollback cofa też UPDATE i DELETE, i to w każdej bazie.',
    50: 'Literówka da błąd zawsze, także przy jednym połączeniu. Stare dane, czekanie na samego siebie i pozycja bez zamówienia to trzy twarze jednej przyczyny: dwóch transakcji.',
    51: 'Wspólne połączenie to połowa sukcesu. Transakcję trzeba jeszcze zacząć, bo bez tego każdy zapis zatwierdza się sam i nie ma czego cofać. Dlatego oba kroki trzymaj w inTransaction.',
    52: 'Przełączenie zatwierdza trwającą transakcję, więc późniejszy rollback nic już nie cofnie; tak też wyszło w naszej próbie. DAO nie powinno zmieniać ustawień cudzego połączenia.',
    53: 'Druga pracuje wtedy na połączeniu pierwszej i nie zatwierdza sama. Dwa commit na końcu to nadal dwie transakcje. Możesz też użyć menedżera, który dołącza do trwającej, jak w Springu.',
    54: 'Połączenie jest przypięte do wątku, więc nowy go nie zna. Może też nie zobaczyć danych sprzed commit i raz zadziała, a raz nie. Uruchamiaj taką pracę po zatwierdzeniu.',
    55: 'Strumień dzieli pracę między wątki, a tylko jeden z nich ma przypiętą transakcję. Po błędzie część wierszy zostanie. Użyj zwykłej pętli albo addBatch na jednym połączeniu.',
    56: 'Zapytania i tak poszłyby jedno po drugim, więc nic nie zyskasz. commit jednego wątku zatwierdziłby pracę drugiego w połowie, a wyniki mogłyby się zamknąć nawzajem.',
    57: 'Połączenie to rozmowa z jedną bazą, więc rollback drugiej nie obejmie. Potrzebny jest inny sposób, np. outbox: zapisz zadanie w pierwszej bazie, a drugą zaktualizuj potem.',
    58: 'Schemat to folder na tabele w tej samej bazie, więc transakcja obejmuje oba. Pisz np. sklep.zamowienia. Inaczej jest z dwiema bazami na jednym serwerze: te wymagają osobnych połączeń.',
    59: 'Obie drogi się skompilują, a tylko jedna jest w transakcji. Ktoś kiedyś wybierze tę złą. Parametr metody wystarczy, a wtedy źródło w konstruktorze jest zbędne.',
    60: 'Połączenie należy do usługi, a opakowanie pilnuje tego za ludzi: kto w DAO zawoła close, zobaczy wyjątek ze swoją linią. SELECT i INSERT działają normalnie.',
    61: 'Numer sesji nie zmienia się w trakcie życia połączenia, więc dwa numery to dwa połączenia. Savepoint i kolejne polecenia zostają w jednej sesji. Znajdź miejsce, które otworzyło drugie.',
    62: 'Dzięki temu to samo DAO działa w małej i w dużej operacji. Gdyby samo zatwierdzało, decydowałoby o pracy, której nie zna. Początek i koniec zostają w usłudze.',
    63: 'Jedno zapytanie nie ma z czym się rozjechać, a baza i tak wykona je w małej transakcji. Jeden sposób pracy z DAO oznacza jednak mniej miejsc na pomyłkę.',
    64: 'Między zapytaniami ktoś dopisał wiersz, więc suma jest z jednej chwili, a lista z drugiej. Oba są poprawne, tylko osobno. Użyj jednego połączenia i izolacji REPEATABLE READ.',
    65: 'Na domyślnym poziomie każde zapytanie widzi stan ze swojego początku, nawet w jednej transakcji. Wspólne połączenie jest potrzebne, ale nie wystarczy. Ustaw REPEATABLE READ.',
    66: 'Zapis zamówienia był na połączeniu usługi i commit go zatwierdził, a pozycja nie powstała wcale. Tym razem brakuje dziecka, a nie rodzica. Takiego braku klucz obcy nie wykryje.',
    67: 'NOT EXISTS zostawia zamówienia, dla których nie znaleziono żadnej pozycji. COUNT z dwóch tabel policzy wszystkie pary. Uruchamiaj takie sprawdzenie co noc i alarmuj przy wyniku większym od zera.',
    68: 'Porównanie z NULL daje „nie wiadomo”, więc żaden wiersz nie przejdzie i wygląda to na brak błędów. W naszej próbie NOT IN dało 0, a NOT EXISTS znalazło brak. Używaj tego drugiego.',
    69: 'Czas i identyfikator prośby prowadzą do jednej operacji w logach, a tam widać, co zawiodło. Rozmiar tabeli nic o przyczynie nie mówi. Dlatego kolumna z czasem utworzenia tak się przydaje.',
    70: 'Jeśli wpis ma mówić o skutku, musi żyć i ginąć razem z nim. Drugi rollback na tym samym połączeniu nic nie zmieni. Zmiana kolejności tylko zmniejszy liczbę przypadków.',
    71: 'Po ostatnim kroku zawieść może już tylko commit albo zerwane połączenie, a to zdarza się rzadko. Błąd czeka więc miesiącami. Test musi psuć także to, co jest po ostatnim zapisie.',
    72: 'Atrapa zapisuje wywołania w pamięci i nie wie nic o połączeniach. Test będzie zielony mimo błędu. Potrzebna jest prawdziwa baza, np. H2 albo PostgreSQL w Testcontainers.',
    73: 'Czytający usługę od razu wie, że to świadoma decyzja, i nie „naprawi” jej przy okazji. Ani baza, ani Spring nazwy nie czytają: to informacja dla ludzi.',
    74: 'Pierwsza transakcja nie może oddać połączenia, bo nie jest skończona, więc czeka z nim. Nowa bierze drugie. Przy małej puli wiele takich próśb naraz może się zablokować.',
    75: 'NESTED można cofnąć osobno, ale przepada razem z zewnętrzną, bo to nadal jedna transakcja. REQUIRES_NEW zatwierdza się naprawdę niezależnie. Z Hibernate NESTED zwykle nie jest obsługiwane.',
    76: 'Wewnętrzna metoda nie wie, co będzie dalej, więc jej commit zatwierdziłby połowę pracy A. Zatwierdza ten, kto otworzył. Menedżer musi zapamiętać, czy zaczął, czy tylko dołączył.',
    77: 'Wartość zostaje w wątku, a menedżer uzna, że transakcja trwa, i poda zamknięte połączenie. Błąd pojawi się u innego klienta, daleko od przyczyny. Dlatego remove() stoi w finally.',
    78: 'W naszej próbie nowy wątek wirtualny zobaczył null, a jego wartość nie zmieniła głównego. Problemem jest raczej liczba połączeń: tysiące wątków będą czekać na pulę.',
    79: 'Dwa zapisy na jednym połączeniu dałyby nadal 300, bo licznik liczy otwarcia, a nie polecenia. Rollback też nie otwiera nowego. Znajdź operację, w której licznik skacze o dwa.',
    80: 'Każda prośba zajmuje dwa miejsca zamiast jednego, więc pula 10 wystarcza na pięć próśb. Widać to przy ruchu, choć dane są poprawne. Rozmiar tabel się nie zmienia.',
    81: 'Pierwszy commit już zapisał swoją część i nic jej nie cofnie, a druga nie zaczęła pracy. Dwa razy po kolei to też dwie transakcje. Połącz kroki w jednej.',
    82: 'Oracle potrafi wtedy zatwierdzić, a PostgreSQL i H2 cofają. HikariCP cofa przed oddaniem do puli. Kod, który na tym polega, zmieni zachowanie przy zmianie bazy.',
    83: 'Z new w środku test nie ma jak zajrzeć do źródła. Samo wstrzykiwanie nie naprawi drugiego połączenia, ale pozwala je policzyć. Transakcji też nie zacznie za ciebie.',
    84: 'Reguła działa jak zwykły test i przypomina o zasadzie każdemu, kto dopisze nowe DAO. Długość klasy nic nie mówi o połączeniach. Świadome wyjątki dopisz do reguły z nazwy.',
    85: 'WITH z INSERT … RETURNING wykona się w całości albo wcale, bo dla bazy to jedno polecenie. Autocommit wystarczy. Czytelność bywa jednak gorsza niż przy dwóch prostych zapisach.',
    86: 'Procedura działa w sesji, która ją wywołała, więc jej zapisy należą do tej samej transakcji. Tak samo działają wyzwalacze. Wyjątkiem są np. transakcje autonomiczne w Oracle.',
    87: 'Pytaj przy każdym kroku: czy rollback na tym połączeniu to cofnie? E-mail jest poza bazą, a zapis na drugim połączeniu poza transakcją. Oba zostaną, choć operacji nie było.',
    88: 'Kaskada działa przy poleceniu DELETE. rollback niczego nie kasuje, tylko sprawia, że zapisu nigdy nie było. Poza tym z kluczem obcym sierota w ogóle nie powstanie. Trzeba naprawić połączenie.',
    89: 'Pozwala zapisać dziecko przed rodzicem w jednej transakcji, byle na końcu wszystko się zgadzało. Drugiego połączenia nie naprawi, bo ono zatwierdza osobno i wtedy jest sprawdzane.',
    90: 'Połączenia nie da się przesłać, bo to żywa rozmowa jednego programu z bazą. Pomagają outbox, powtórki i kroki odwrotne. Między dwoma commit zawsze może zabraknąć prądu.',
    91: 'Ktoś zapomni parametru, a kod zadziała, tylko poza transakcją. Lepiej od razu rzucić wyjątek, np. przez requireNonNull. Cichy ratunek ukrywa błąd wołającego aż do pierwszej awarii.',
    92: 'Początek i koniec są w jednym miejscu, a DAO są pośrodku. Dzięki temu łatwo sprawdzić, czy każda droga kończy się commit albo rollback. Pierwszy opis to cztery osobne transakcje.',
    93: 'Gdy wszystko się udaje, oba zapisy są w bazie i wygląda to dobrze. Awaria w środku zdarza się rzadko i nie zostawia wyjątku o połączeniu. Dlatego awarię trzeba wywołać w teście.',
    94: 'DBeaver to osobne połączenie, więc widzi tylko zatwierdzone dane. INSERT się wykonał i czeka na commit. Jeśli wiersz widać od razu, to właśnie wtedy transakcji brakuje.',
    95: 'Inne połączenie widzi tylko zatwierdzone dane, więc ktoś zrobił commit przed końcem. To szybki sposób na wskazanie DAO z własnym połączeniem, bez pisania testu.',
    96: 'Savepoint żyje na tym samym połączeniu i nie kończy transakcji usługi. Przydaje się przy próbie zapisu, która może zawieść: w naszej próbie pierwszy wiersz został. commit zostaw usłudze.',
    97: 'Nowy krok to najczęstsza chwila, w której ten błąd wraca, bo reszta operacji działa i nikt jej nie sprawdza. Zatwierdzanie na końcu DAO byłoby właśnie błędem.',
    98: 'Każde takie wywołanie zabiera jedno miejsce w puli i nikt nie czuje się za nie odpowiedzialny. Połączenie nie powinno przeżyć operacji. Trzymaj je w jednym bloku try.',
    99: 'Każdy z tych nawyków łapie inną część problemu: przyczynę, powrót błędu i skutek w danych. Jedno połączenie na program miesza za to klientów, a w każdym DAO rozbija transakcję.',
    100: 'Wyjątki od tej zasady mają być świadome i nazwane. rollback cofa tylko swoje połączenie, a klucze obce wykryją sierotę, ale nie cofną dziennika ani stanu towaru.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden błąd i trzy różne objawy', t: 'Usługa zapisuje zamówienie, potem DAO zapisuje pozycję, a na końcu coś się psuje i usługa robi `rollback`. Za każdym razem winne jest to samo: DAO wzięło własne połączenie. Objaw zależy jednak od tabel.\n\n1. **Bez klucza obcego.** Pozycja zatwierdziła się od razu i została. Zamówienia już nie ma. To sierota.\n2. **Z kluczem obcym.** Drugie połączenie nie widzi niezatwierdzonego zamówienia. Baza mówi „nie ma takiego rodzica”, choć linijkę wyżej go zapisaliśmy.\n3. **Ten sam wiersz.** Usługa zmieniła stan towaru i trzyma blokadę. DAO na drugim połączeniu chce zmienić ten sam wiersz, więc czeka. Usługa z kolei czeka na DAO. Po limicie przychodzi wyjątek z kodem `HYT00`.\n4. **Wspólne połączenie.** Ten sam numer sesji, a po `rollback` czysto.\n\nNumer sesji to najprostszy dowód. Dwa różne numery w jednej operacji oznaczają dwie transakcje.', k: String.raw`import java.sql.*;

static final String URL = "jdbc:h2:mem:dwa;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=200";

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}
static int number(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) { r.next(); return r.getInt(1); }
}

interface Krok { void run(Connection c) throws SQLException; }

static void operacja(String nazwa, boolean wspolne, Krok pierwszy, Krok drugi) throws SQLException {
    String opis;
    try (Connection main = DriverManager.getConnection(URL)) {
        main.setAutoCommit(false);
        try {
            pierwszy.run(main);
            if (wspolne) {
                drugi.run(main);
                opis = "ta sama sesja";
            } else {
                try (Connection own = DriverManager.getConnection(URL)) {      // tak robi złe DAO
                    opis = number(main, "SELECT SESSION_ID()") == number(own, "SELECT SESSION_ID()") ? "ta sama sesja" : "dwie sesje";
                    drugi.run(own);
                }
            }
            throw new IllegalStateException("coś się zepsuło na końcu");
        } catch (SQLException e) {
            main.rollback();
            opis = "kod " + e.getSQLState();
        } catch (IllegalStateException e) {
            main.rollback();
            opis = "zwykły błąd";
        }
    }
    try (Connection c = DriverManager.getConnection(URL)) {
        System.out.println(nazwa + ": " + opis + ", zamówienia " + number(c, "SELECT COUNT(*) FROM zamowienia")
                + ", pozycje " + number(c, "SELECT (SELECT COUNT(*) FROM pozycje) + (SELECT COUNT(*) FROM pozycje_fk)")
                + ", stan " + number(c, "SELECT sztuk FROM towary"));
        run(c, "DELETE FROM pozycje");
    }
}

try (Connection c = DriverManager.getConnection(URL)) {
    run(c, "CREATE TABLE zamowienia (id INT PRIMARY KEY)");
    run(c, "CREATE TABLE pozycje (zamowienie INT)");
    run(c, "CREATE TABLE pozycje_fk (zamowienie INT REFERENCES zamowienia(id))");
    run(c, "CREATE TABLE towary (sztuk INT)");
    run(c, "INSERT INTO towary VALUES (10)");
}
Krok zamowienie = c -> run(c, "INSERT INTO zamowienia VALUES (1)");
Krok pozycja = c -> run(c, "INSERT INTO pozycje VALUES (1)");
Krok pozycjaFk = c -> run(c, "INSERT INTO pozycje_fk VALUES (1)");
Krok stan = c -> run(c, "UPDATE towary SET sztuk = sztuk - 1");

operacja("1. bez klucza", false, zamowienie, pozycja);
operacja("2. z kluczem", false, zamowienie, pozycjaFk);
operacja("3. ten sam wiersz", false, stan, stan);
operacja("4. wspólne, z kluczem", true, zamowienie, pozycjaFk);
operacja("5. wspólne, ten sam wiersz", true, stan, stan);
// 1. bez klucza: zwykły błąd, zamówienia 0, pozycje 1, stan 10
// 2. z kluczem: kod 23506, zamówienia 0, pozycje 0, stan 10
// 3. ten sam wiersz: kod HYT00, zamówienia 0, pozycje 0, stan 10
// 4. wspólne, z kluczem: zwykły błąd, zamówienia 0, pozycje 0, stan 10
// 5. wspólne, ten sam wiersz: zwykły błąd, zamówienia 0, pozycje 0, stan 10`,
    grafika: { plik: 'psuj-po-kroku', svg: ['tabele', { title: 'Co zostaje, gdy awaria przyjdzie po danym kroku', alt: 'Tabela czterech kroków operacji. Przy dzienniku z własnym połączeniem awaria po zamówieniu i po pozycji nie zostawia śladu, ale po dzienniku i po zmianie stanu zostaje wpis w dzienniku. Przy wspólnym połączeniu nie zostaje nic po żadnym kroku.', note: 'Test, który psuje tylko pierwszy krok, tego błędu nie znajdzie.', tables: [{ name: 'Dziennik ma własne połączenie albo wspólne', cols: ['awaria po kroku', 'własne', 'wspólne'], rows: [['1. zamówienie', 'czysto', 'czysto'], ['2. pozycja', 'czysto', 'czysto'], ['3. dziennik', 'zostaje wpis', 'czysto'], ['4. stan towaru', 'zostaje wpis', 'czysto']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: test, który psuje każdy krok', t: 'Ktoś poprawił dwa DAO z trzech. Dziennik nadal otwiera własne połączenie. Napiszemy test, który to wykryje, a potem posprzątamy dane.\n\n1. **`CountingSource` liczy otwarcia.** Jedna operacja powinna otworzyć jedno połączenie. Tu otwiera dwa.\n2. **Awaria po każdym kroku.** Operacja dostaje numer kroku, po którym ma się zepsuć. Potem test liczy wiersze we wszystkich tabelach.\n3. **Błąd widać dopiero od kroku 3.** Awarie po dwóch pierwszych krokach niczego nie pokazują.\n4. **Szukanie sierot.** Stara tabela ma zamówienie bez numeru. Z tego powodu `NOT IN` nie znajduje nic: porównanie z `NULL` nie daje ani prawdy, ani fałszu. `NOT EXISTS` znajduje obie sieroty.\n5. **Naprawa.** Najpierw raport, potem usunięcie, a na końcu klucz obcy. Od tej chwili baza sama pilnuje porządku.\n\nTaki test zostaw w projekcie. Złapie ten sam błąd za rok, gdy ktoś dopisze czwarte DAO.', k: String.raw`import java.sql.*;

static class CountingSource {
    private final String url;
    int opened;
    CountingSource(String url) { this.url = url; }
    Connection get() throws SQLException { opened++; return DriverManager.getConnection(url); }
}

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}
static List<Integer> numbers(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        List<Integer> all = new ArrayList<>();
        while (r.next()) all.add(r.getInt(1));
        return all;
    }
}

interface LogDao { void insert(Connection c, String text) throws SQLException; }

static class SaleService {
    private final CountingSource source;
    private final LogDao log;
    int breakAfter;                                          // 0 = bez awarii
    SaleService(CountingSource source, LogDao log) { this.source = source; this.log = log; }

    private void step(int n) { if (n == breakAfter) throw new IllegalStateException("awaria po kroku " + n); }

    void sell(int orderId) throws SQLException {
        try (Connection c = source.get()) {
            c.setAutoCommit(false);
            try {
                run(c, "INSERT INTO zamowienia VALUES (?)", orderId);                 step(1);
                run(c, "INSERT INTO pozycje VALUES (?, 'kubek')", orderId);           step(2);
                log.insert(c, "sprzedano " + orderId);                                step(3);
                run(c, "UPDATE towary SET sztuk = sztuk - 1");                        step(4);
                c.commit();
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            }
        }
    }
}

static void sprawdz(String nazwa, SaleService service, CountingSource source) throws SQLException {
    source.opened = 0;
    service.breakAfter = 0;
    service.sell(1);
    System.out.println(nazwa + ": otwarć na operację " + source.opened);
    for (int step = 1; step <= 4; step++) {
        service.breakAfter = step;
        List<Integer> before = stan(source);
        try { service.sell(100 + step); } catch (IllegalStateException e) { /* tego chcieliśmy */ }
        List<Integer> after = stan(source);
        System.out.println("  awaria po kroku " + step + ": " + (before.equals(after) ? "czysto" : "ŚLAD, było " + before + ", jest " + after));
    }
    try (Connection c = source.get()) { run(c, "DELETE FROM zamowienia"); run(c, "DELETE FROM pozycje"); run(c, "DELETE FROM dziennik"); }
}
static List<Integer> stan(CountingSource source) throws SQLException {
    try (Connection c = source.get()) {
        return numbers(c, "SELECT COUNT(*) FROM zamowienia UNION ALL SELECT COUNT(*) FROM pozycje UNION ALL SELECT COUNT(*) FROM dziennik UNION ALL SELECT sztuk FROM towary");
    }
}

CountingSource source = new CountingSource("jdbc:h2:mem:test18;DB_CLOSE_DELAY=-1");
try (Connection c = source.get()) {
    run(c, "CREATE TABLE zamowienia (id INT)");              // stara tabela, bez klucza głównego
    run(c, "CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(20))");
    run(c, "CREATE TABLE dziennik (opis VARCHAR(40))");
    run(c, "CREATE TABLE towary (sztuk INT)");
    run(c, "INSERT INTO towary VALUES (10)");
}
LogDao zly = (c, text) -> {
    try (Connection own = source.get()) { run(own, "INSERT INTO dziennik VALUES (?)", text); }
};
LogDao dobry = (c, text) -> run(c, "INSERT INTO dziennik VALUES (?)", text);
sprawdz("dziennik osobno", new SaleService(source, zly), source);
sprawdz("dziennik wspólnie", new SaleService(source, dobry), source);

try (Connection c = source.get()) {
    run(c, "INSERT INTO zamowienia VALUES (1), (NULL)");
    run(c, "INSERT INTO pozycje VALUES (1, 'kubek'), (7, 'lampa'), (8, 'koc')");
    String brak = " WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.id = pozycje.zamowienie)";
    System.out.println("NOT IN: " + numbers(c, "SELECT zamowienie FROM pozycje WHERE zamowienie NOT IN (SELECT id FROM zamowienia)"));
    System.out.println("NOT EXISTS: " + numbers(c, "SELECT zamowienie FROM pozycje" + brak + " ORDER BY 1"));
    c.setAutoCommit(false);
    int removed = run(c, "DELETE FROM pozycje" + brak) + run(c, "DELETE FROM zamowienia WHERE id IS NULL");
    c.commit();
    run(c, "ALTER TABLE zamowienia ALTER COLUMN id SET NOT NULL");
    run(c, "ALTER TABLE zamowienia ADD PRIMARY KEY (id)");
    run(c, "ALTER TABLE pozycje ADD FOREIGN KEY (zamowienie) REFERENCES zamowienia(id)");
    try {
        run(c, "INSERT INTO pozycje VALUES (9, 'koc')");
    } catch (SQLException e) {
        System.out.println("usunięto " + removed + ", nowa sierota: kod " + e.getSQLState());
    }
}
// dziennik osobno: otwarć na operację 2
//   awaria po kroku 1: czysto
//   awaria po kroku 2: czysto
//   awaria po kroku 3: ŚLAD, było [1, 1, 1, 9], jest [1, 1, 2, 9]
//   awaria po kroku 4: ŚLAD, było [1, 1, 2, 9], jest [1, 1, 3, 9]
// dziennik wspólnie: otwarć na operację 1
//   awaria po kroku 1: czysto
//   awaria po kroku 2: czysto
//   awaria po kroku 3: czysto
//   awaria po kroku 4: czysto
// NOT IN: []
// NOT EXISTS: [7, 8]
// usunięto 3, nowa sierota: kod 23506` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Pozycje bez zamówienia.** DAO pozycji zapisało je na własnym połączeniu, a tabela nie ma klucza obcego.\n- **„Nie ma rodzica”, choć linijkę wyżej go zapisano.** Drugie połączenie nie widzi niezatwierdzonych danych.\n- **Operacja stoi równo tyle, ile wynosi limit blokady.** Dwa połączenia tej samej operacji zmieniają jeden wiersz.\n- **Kłopot pojawia się tylko przy dużym ruchu.** Każda operacja bierze dwa połączenia i pula się kończy.\n- **„Połączenie jest zamknięte” w drugim kroku.** Pierwsze DAO zamknęło cudze połączenie.\n- **Zapytanie o sieroty nie zwraca nic, a sieroty są.** `NOT IN` trafiło na `NULL`. Użyj `NOT EXISTS`.\n- **W Springu rollback działa wszędzie poza jednym DAO.** Ono woła `dataSource.getConnection()` ręcznie.' },
];
