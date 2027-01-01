// 10/15 DataSource: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'DAO nie musi wiedzieć, czy połączenie pochodzi z puli, z testu czy ze zwykłego `DriverManager`. Wystarczy, że zna interfejs `DataSource`. Dzięki temu źródło podmienisz bez zmiany DAO.\n\nPo tej lekcji będziesz umieć:\n\n- napisać DAO, które działa z każdym źródłem,\n- złożyć program i zamknąć pulę we właściwym miejscu,\n- dodać licznik albo log bez ruszania DAO,\n- wyjaśnić, czego interfejs nie obiecuje.' },
    2: { t: '`javax.sql.DataSource` to interfejs z Javy: „umiem dać połączenie”. Najważniejsza metoda to `getConnection()`. Skąd połączenie się bierze, to sprawa klasy, która za nim stoi.\n\n`DriverManager.getConnection(url)` jest metodą statyczną: DAO samo decyduje, z czym się łączy, i nie da się tego podmienić. `DataSource` to obiekt, więc można go podać z zewnątrz.\n\nPula HikariCP, sterowniki baz i Spring używają właśnie jego. To wspólny język dla źródeł połączeń.' },
    3: { t: 'Lampka ma wtyczkę i nie pyta, czy prąd daje elektrownia, czy generator. Liczy się kształt gniazdka. DAO to lampka, `DataSource` to gniazdko, a za nim może stać pula albo baza testowa.\n\nGniazdko nie mówi jednak, jak mocny jest generator. Tak samo interfejs nie obiecuje, że połączenie dostaniesz szybko.' },
    4: { t: 'DAO widzi tylko lewą kolumnę. Kod wygląda wszędzie tak samo, ale `close()` znaczy co innego: przy puli oddaje połączenie, a przy zwykłym źródle naprawdę je kończy. DAO nie musi o tym wiedzieć, byle zawsze zamykało:' },
    5: { t: 'Typ interfejsu w konstruktorze, zwykłe `try` w metodzie. Konstruktor tylko zapamiętuje źródło i niczego nie sprawdza w bazie, więc obiekt utworzysz także w teście. Połączenie bierze dopiero metoda i oddaje je na końcu `try`, dlatego jedno DAO może obsługiwać wiele wątków:' },
    6: { t: 'Konkretną klasę zna tylko start programu. On też ją zamyka, bo kto utworzył, ten sprząta, także po wyjątku w środku. Zauważ, że `UserDao` jest w obu miejscach dokładnie tą samą klasą:' },
    7: { t: 'Możesz owinąć jedno źródło w drugie, np. żeby liczyć wypożyczenia. Taka klasa ma ten sam interfejs, dodaje swoją pracę i pyta oryginał. To wzorzec dekorator. DAO nie zauważy różnicy, a licznik pokaże np. 21 wypożyczeń dla jednej strony, czyli problem N+1. Kolejność warstw ma znaczenie: zewnętrzna widzi każdą prośbę, a wewnętrzna tylko te, które przeszły dalej:' },
    8: { t: 'Interfejs daje połączenia, ale nie da się przez niego zamknąć puli. To celowe: DAO nie powinno zamykać czegoś, z czego korzystają inni.\n\nPulę zamyka ten, kto ją utworzył: metoda `main` albo Spring. Przy wyłączaniu kolejność jest odwrotna niż przy starcie: najpierw koniec przyjmowania próśb, potem dokończenie pracy, a na końcu pula.' },
    9: { t: '- Spring Boot tworzy `DataSource` sam na podstawie ustawień.\n- `new JdbcTemplate(dataSource)` i Hibernate przyjmują ten interfejs.\n- Testy: osadzona baza, Testcontainers albo atrapa, która zawsze rzuca `SQLException`.\n- datasource-proxy i p6spy: log zapytań dodany przez opakowanie.\n- Serwery aplikacji podają `DataSource` pod nazwą, przez JNDI.' },
    10: { t: '- DAO przyjmuje `HikariDataSource`: test musi tworzyć całą pulę.\n- Rzutowanie `(HikariDataSource) source` w DAO: w teście `ClassCastException`.\n- `DataSource` bez puli na serwerze: ten sam interfejs, a każde wywołanie loguje się od nowa.\n- DAO zamyka pulę i następne wywołanie wszystkich DAO kończy się błędem.\n- Dwa DAO biorą po jednym połączeniu i nie mają wspólnej transakcji.\n- Połączenie zapisane w polu zamiast `DataSource`.\n- `setReadOnly(true)` to w części baz tylko wskazówka.' },
    11: { t: 'Zmiana puli wymaga poprawek w każdym DAO. Gorsze jest to, że konkretna klasa ma `close()`, więc ktoś kiedyś je zawoła. Wyjątek „has been closed” dostanie wtedy zupełnie inne DAO, a szukanie winnego potrwa:' },
    12: { t: 'Mniej możliwości to tutaj zaleta. `source.close()` w ogóle się nie skompiluje, bo interfejs nie ma takiej metody. Pomyłkę łapie kompilator, a nie klient. `requireNonNull` pokazuje brak źródła od razu przy składaniu programu, a nie przy pierwszym zapytaniu:' },
    13: { t: '- Serwer: `HikariDataSource`, podany jako `DataSource`.\n- Mały program lub test: klasa ze sterownika, np. `JdbcDataSource` lub `PGSimpleDataSource`.\n- Liczenie, log, wybór bazy: własne opakowanie.\n- Raporty: osobne źródło z kontem, które ma tylko `SELECT`.\n- Własna pula: tylko do nauki.\n- Dwie bazy w programie: dwa źródła i osobne małe typy, żeby nikt ich nie zamienił miejscami.\n- Kroki jednej transakcji: podaj DAO gotowe `Connection`.' },
    14: { t: 'DAO przyjmuje `DataSource`, a nie konkretną klasę. Start programu wybiera źródło, składa obiekty i zamyka pulę. Ten sam kod działa potem na serwerze i w teście. Sam interfejs niczego nie przyspiesza: zysk z szybkości daje dopiero pula, która za nim stoi.' },
  },
  o: {
    9: { D: 'null' },
    16: { D: 'Baza danych, gdy długo nie ma zapytań' },
    19: { B: 'Adnotacja, która zamienia klasę w pulę', C: 'Klasa, która dziedziczy po Connection', D: 'Ustawienie puli dopisane w pliku properties' },
    21: { D: 'Trzeba ją podać w pliku pom.xml razem ze sterownikiem' },
    25: { D: 'Żeby zamknąć połączenie wypożyczone przez inny wątek' },
    27: { B: 'Do blokowania zapisów na produkcji' },
    28: { A: 'null zajmie miejsce w puli', B: 'Kompilator nie pozwoli oddać null z tej metody', D: 'null oznacza, że baza działa, ale jest pusta' },
    31: { B: 'Szybszą wersję H2, która działa bez Dockera', C: 'Kopię danych z produkcji na czas testów', D: 'Atrapy klas Connection i ResultSet' },
    38: { B: 'O osobnym haśle dla każdego wątku' },
    43: { B: 'Connection, które trzyma do końca programu' },
    45: { A: 'Thread.sleep przed getConnection()', D: 'Statement.setQueryTimeout na każdym zapytaniu' },
    48: { D: 'Niczym, DataSource to nowsza nazwa tej samej klasy' },
    49: { C: 'Szuka sterownika w classpath i łączy się bez hasła', D: 'Czyta je ze zmiennej środowiskowej JNDI' },
    50: { C: 'Tak, pula powinna powstawać w pierwszym DAO' },
    51: { C: 'Przed każdym zapytaniem, osobnym SELECT 1', D: 'Nigdy, bo sprawdza to konstruktor źródła' },
    56: { A: 'Żeby zamknąć pulę po pierwszym błędzie', B: 'Żeby szyfrować połączenia podczas awarii', D: 'Żeby wysłać zapytanie do dwóch baz naraz' },
    57: { D: 'Każdy wątek dostaje to samo połączenie' },
    58: { C: 'Wywołać setReadOnly(true) raz, w starcie programu' },
    59: { B: 'Bo sterownik nie działa bez DataSource', C: 'Bo DriverManager został usunięty z Javy', D: 'Bo DataSource przechowuje klasy encji' },
    60: { D: 'Podać oba loginy w jednym adresie, po przecinku' },
    61: { A: 'Tak, bo DataSource wymaga puli', D: 'Nie, bo sterownik przyjmuje tylko DataSource' },
    62: { B: 'Zamknąć je w konstruktorze, żeby nie zajmowało puli' },
    64: { A: 'H2 pozwala na jedno połączenie w całym programie', D: 'JUnit uruchamia testy w losowej strefie czasowej' },
    65: { A: 'Takie, które samo przełącza się na drugą bazę', D: 'Takie, któremu można zmienić adres w trakcie pracy' },
    66: { B: 'Tylko odczyt, zapis działa dalej', C: 'Kolejność wierszy w wynikach' },
    67: { B: 'Sprawdzenie, czy baza trzyma się limitów z umowy', D: 'Porównanie tabel testowych z produkcyjnymi' },
    68: { A: 'Gdy baza ma dwa loginy', B: 'Gdy DAO obsługuje dwie tabele' },
    69: { C: 'W każdej usłudze, która ma transakcje', D: 'W klasach testów DAO' },
    72: { D: 'Pula otworzy dodatkowe połączenie ponad limit' },
    73: { A: 'Baza odrzuciła hasło', C: 'Minął connectionTimeout', D: 'Zapytanie trwało za długo' },
    76: { A: 'Tworzy nową bazę w pamięci', B: 'Zmienia klasę BaseDataSource we wszystkich testach' },
    77: { C: 'Tak, jeśli lambda rzuca SQLException', D: 'Nie, bo lambda nie może oddać Connection' },
    78: { A: 'Zatwierdzenie transakcji', B: 'Zamknięcie puli', C: 'Sprawdzenie, czy zapytanie jest poprawne' },
    79: { C: 'Do DAO, po wykonaniu zapytania' },
    80: { D: 'Nie, bo DAO używają bazy tylko przy starcie' },
    82: { A: 'Że baza odrzuciła hasło', B: 'Że sterownik jest za stary dla tej bazy' },
    83: { D: 'Nie, ale musi wywołać na końcu softEvictConnections()' },
    85: { D: 'Trzymać w jednej puli połączenia do wielu baz' },
    86: { A: 'Pulę, która nigdy się nie zamknie', C: 'Kolejność tworzenia pul według nazw' },
    89: { D: 'Nie, pula działa tylko na serwerze' },
    90: { A: 'Że oddaje obiekt typu Connection' },
    91: { B: 'Tylko getLoginTimeout()', C: 'Klasę DAO', D: 'PreparedStatement, żeby zauważyć zapytanie' },
    92: { A: 'Zastępuje sterownik bazy', D: 'Zapisuje wyniki zapytań, żeby nie pytać drugi raz' },
    93: { D: 'Sprawdzić rozmiar puli po teście' },
    94: { A: 'Tak, bo DriverManager wykonuje zapytania dwa razy' },
    96: { A: 'Pula, adres i hasło bazy', B: 'Wszystkie inne DAO, żeby mogło je wołać' },
    98: { B: 'Gdy klasa ma tylko jeden konstruktor' },
  },
  w: {
    1: 'Opisuje, co obiekt umie, a nie jak to robi. Za nim może stać pula, sterownik albo atrapa z testu. Adres i hasło zna konkretna klasa, a wierszy z tabel nie trzyma żadna z nich.',
    2: 'HikariDataSource implementuje DataSource, więc pasuje bez rzutowania. Zmienna ma typ interfejsu, ale obiekt w środku nadal jest pulą, dlatego instanceof daje true. Pusta pula nie łączy się od razu z bazą.',
    3: 'JdbcDataSource za każdym razem otwiera nowe połączenie, więc to dwa różne obiekty. Sama nazwa DataSource nie oznacza puli. Na serwerze taki wybór kosztuje logowanie przy każdej prośbie.',
    4: 'Kod wygląda tak samo jak przy puli i isClosed() też daje true, ale tu close() naprawdę kończy sesję w bazie. Dlatego DAO może być jedno, a znaczenie close() wybiera klasa źródła.',
    5: 'Dane są w bazie, a nie w obiekcie DataSource, więc drugie źródło widzi tę samą tabelę. Liczy się adres, a ten jest wspólny. Z tego samego powodu testy z jedną nazwą bazy przeszkadzają sobie nawzajem.',
    6: 'To źródło nie trzyma otwartych połączeń, więc nie ma czego zamykać. HikariDataSource wypisałoby true, bo pula musi zwolnić swoje. Sam interfejs DataSource o zamykaniu nic nie mówi.',
    7: 'Transakcja należy do połączenia, a nie do źródła, więc drugie nie widzi niezatwierdzonego wiersza. To najczęstsze złudzenie przy dwóch DAO: „mają to samo DataSource, więc są razem”.',
    8: 'Utworzenie źródła tylko zapamiętuje adres i nic nie sprawdza. IFEXISTS=TRUE zabrania H2 tworzyć nową bazę, więc błąd wychodzi przy getConnection(). Na starcie weź jedno próbne połączenie.',
    9: 'H2 traktuje to jako wskazówkę i zapisuje wiersz. PostgreSQL odmówi. Skoro wynik zależy od bazy, nie opieraj na tym ochrony: pewną daje konto bez prawa zapisu.',
    10: 'Pod spodem naprawdę jest Hikari, więc odpowiedź brzmi true, a unwrap się uda. Dla źródła H2 byłoby false. Używaj tego w narzędziach i pomiarach, a nie w DAO, bo wiąże kod z jedną klasą.',
    11: 'Jedno close() wyłączyło bazę całemu programowi, a wyjątek dostaje niewinne DAO. W logu zobaczysz „HikariDataSource … has been closed”. Z typem DataSource ta linia by się nie skompilowała.',
    12: 'Im mniej DAO wie, tym łatwiej je przetestować i zmienić pulę. Connection w polu zajęłoby jedno miejsce na stałe, a adres z hasłem kazałby DAO łączyć się samemu.',
    13: 'Wystarczy new UserDao(testSource), a DAO nie zauważy różnicy. SQL nadal wykonuje prawdziwa baza, tylko testowa, więc dane produkcji są bezpieczne. Tabele test musi utworzyć sam.',
    14: 'DAO wołają tylko getConnection(), a tę metodę ma każda pula. To jest sens zależności od interfejsu: jedna zmiana w starcie programu. Zapytania SQL zależą od bazy, a nie od puli.',
    15: 'Kompilator nie pozwoli zawołać czegoś, czego interfejs nie ma. Połączenia zamykasz jak zawsze, bo to inna rzecz. Samo źródło zamyka ten, kto je utworzył.',
    16: 'Tylko on wie, kiedy nikt już nie potrzebuje bazy. DAO widzi jedynie swoją pracę, a na garbage collector nie można liczyć. W zwykłym programie try z zasobem w main, w Springu zrobi to kontener.',
    17: 'Każde getConnection() to tu sieć, logowanie i zamknięcie, czego po samym typie nie widać. Ten sam interfejs, inny koszt. Na serwerze podstaw pulę, a DAO zostaw bez zmian.',
    18: 'Pierwsze DAO zatwierdziło swoje zmiany od razu, na własnym połączeniu, więc nikt już ich nie cofnie. Zostaje np. zamówienie bez pozycji. Usługa bierze jedno połączenie i podaje je obu DAO.',
    19: 'Np. liczy wypożyczenia albo mierzy czas, a połączenie bierze od oryginału. DAO nie wie, że dostało opakowanie. Opakowania można nakładać na siebie jak warstwy.',
    20: '1 zapytanie o listę i 20 o klientów, po jednym na zamówienie: to problem N+1. Przy 200 zamówieniach będzie ich 201. Zastąp je jednym zapytaniem z JOIN lub IN, a pulę zostaw.',
    21: 'Potrzebny jest starter JDBC lub JPA i sterownik, resztę Spring robi sam. Własny bean DataSource zastąpi ten domyślny. W pom.xml jest tylko zależność, a nie adres bazy.',
    22: 'Spring sam znajdzie bean tego typu i poda go do konstruktora. Klasa wygląda tak samo jak w tej lekcji, więc w teście utworzysz ją zwykłym new. new DataSource() nie przejdzie, bo to interfejs.',
    23: 'Interfejs mówi tylko, jakie są metody, i nie ma ich treści. javac napisze „DataSource is abstract; cannot be instantiated”. Utwórz klasę, np. HikariDataSource, i przypisz ją do zmiennej typu DataSource.',
    24: 'Połączenie wzięte w konstruktorze wróci dopiero, gdy ktoś je zamknie, a nikt tego nie robi. Dwa wątki wejdą też w jedną transakcję. W polu trzymaj source, a połączenie bierz w metodzie.',
    25: 'Przydaje się, gdy narzędzie potrzebuje np. HikariPoolMXBean. Jeśli za interfejsem stoi coś innego, dostaniesz wyjątek, więc najpierw sprawdź isWrapperFor. unwrap niczego nie zamienia.',
    26: 'Kompilator przepuści rzutowanie, bo w tym miejscu mogłaby stać pula, a błąd wyjdzie w trakcie testu. Rzutowanie psuje cały zysk z interfejsu. Rozmiar puli to nie sprawa DAO.',
    27: 'Awarię wywołasz od razu i za każdym razem tak samo, bez wyłączania bazy. Sprawdzisz, czy usługa pokazuje rozsądny komunikat i nie gubi przyczyny. Poprawności SQL atrapa nie zbada, bo go nie wykonuje.',
    28: 'Prawdziwe źródło rzuca SQLException, a kod dostanie tu NullPointerException, którego na produkcji nie zobaczysz. Test przejdzie lub nie z niewłaściwego powodu. Atrapa ma zachowywać się tak jak oryginał.',
    29: 'Atrapa potwierdzi tylko, że wołasz metody w określonej kolejności. Literówki w SQL ani złego typu kolumny nie znajdzie, a to najczęstsze błędy w DAO. Atrapy zostaw dla usług.',
    30: 'Bazy różnią się składnią, typami i kodami błędów. Np. ON CONFLICT działa w PostgreSQL, a w H2 nie. Ważne zapytania sprawdź na prawdziwym PostgreSQL, np. w kontenerze Testcontainers.',
    31: 'Baza powstaje na czas testów i znika po nich, a Ty dostajesz jej adres. DAO zostaje bez zmian, zmienia się tylko źródło. Potrzebny jest działający Docker, a start trwa kilka sekund.',
    32: 'Nazwa „Simple” mówi, że to źródło bez puli: każde wywołanie otwiera nowe połączenie. Przydaje się w testach i skryptach. Na serwerze użyj HikariCP z tym samym sterownikiem.',
    33: 'Z lewej strony stoi interfejs, więc dalszy kod widzi tylko jego metody. Przy var typem byłaby konkretna klasa. W main konkretny typ bywa jednak potrzebny, żeby zamknąć pulę.',
    34: 'var bierze typ prawej strony i nie szuka interfejsów. Gdy podasz tę zmienną do konstruktora z DataSource, wszystko zadziała, bo klasa go implementuje. W starcie programu to wygodne: masz też close().',
    35: 'Oba parametry mają ten sam typ, więc new Report(shop, archive) i odwrotnie są dla kompilatora równie dobre. Błąd zobaczysz dopiero w danych. Pomogą osobne małe typy, np. record ArchiveDatabase(DataSource source).',
    36: 'Spring nie zgaduje, bo pomyłka oznaczałaby zapis w złej bazie. Dostaniesz błąd o dwóch pasujących beanach. Użyj @Primary na głównym albo @Qualifier przy parametrze.',
    37: 'Zmiana trafia do bazy głównej, a do kopii dociera chwilę później. Klient widzi stary adres i zapisuje jeszcze raz. Tuż po zapisie czytaj z bazy głównej, a do kopii kieruj raporty.',
    38: 'Wątki są używane ponownie, więc zostawiona wartość pokaże dane poprzedniej firmy. To wyciek danych, a nie zwykły błąd. Czyść w finally przez remove(), bo wyjątek też się zdarza.',
    39: 'Reguły i SQL w jednym miejscu trudniej testować i zmieniać, nawet gdy zapytanie jest krótkie. Usługa może używać DataSource do otwarcia transakcji, a zapytania zostaw w DAO.',
    40: 'Wszystkie kroki dostają to samo połączenie jako parametr, więc są jedną transakcją. Sukces kończy commit, wyjątek rollback. Dzięki temu ten schemat piszesz raz, a nie w każdej usłudze.',
    41: 'DAO dostaje z puli inne połączenie i zatwierdza zmiany samo, więc rollback ich nie obejmie. Podaj mu połączenie z lambdy. W Springu dołączanie działa, bo połączenie jest przypięte do wątku.',
    42: 'Ręczne getConnection() idzie prosto do puli i omija to, które Spring przypiął do wątku. Zapis zostanie więc nawet po rollbacku. Użyj JdbcTemplate albo DataSourceUtils.getConnection(dataSource).',
    43: 'JdbcTemplate sam bierze i oddaje połączenia, więc potrzebuje źródła, a nie jednego Connection. Dzięki temu jeden obiekt można bezpiecznie dzielić między wątkami.',
    44: 'Pula jest napisana tak, by wiele wątków prosiło ją naraz. Connection ma jedną transakcję, więc dwa wątki zatwierdzałyby sobie nawzajem pół pracy. Wspólne źródło, osobne połączenia.',
    45: 'To właściwe ustawienie HikariCP, w milisekundach, i dotyczy czekania w puli. Metoda z interfejsu liczy w sekundach, więc łatwo pomylić się tysiąc razy. setQueryTimeout ogranicza już samo zapytanie.',
    46: 'Interfejs wprost na to pozwala, a wołający dostaje jasną odpowiedź „nie obsługuję”. null ujawniłby się dopiero później jako NullPointerException. Usunąć metody nie można, bo klasa się nie skompiluje.',
    47: 'Klasa obiecała cały interfejs, a brakuje jednej metody bez domyślnej treści. Java niczego nie dopisze. Dlatego wspólną klasę bazową z tymi rzadkimi metodami pisze się raz, a potem tylko getConnection().',
    48: 'Obiekt można podać w konstruktorze i zastąpić w teście, a wywołanie statyczne jest wpisane w kod. Dodaj, że za DataSource zwykle stoi pula, ale interfejs tego nie gwarantuje. Sterownik potrzebny jest w obu.',
    49: 'Hasło zna administrator serwera, a nie program, i każdy serwer ma pod tą nazwą swoją bazę. Spotkasz to w starszych systemach, np. na Tomcacie lub WildFly. JNDI to spis nazw, a nie zmienna środowiskowa.',
    50: 'Widać tam całą budowę programu: co od czego zależy. Pola static ukryłyby to i utrudniły testy. Spring robi to samo automatycznie, na podstawie konstruktorów.',
    51: 'Zły adres albo hasło zatrzyma wtedy wdrożenie, a nie pierwszego klienta. Samo utworzenie obiektu często niczego nie sprawdza. SELECT 1 przed każdym zapytaniem to dodatkowa podróż bez zysku.',
    52: 'Konstruktor ma tylko zapamiętać zależności. Z zapytaniem w środku nawet test z atrapą musi mieć bazę i tabelę, a błąd wygląda jak kłopot z tworzeniem obiektu. Sprawdzenie bazy zrób w starcie programu.',
    53: 'Hasło bywa częścią adresu, np. ?password=…, więc razem z nim trafia do logu i jego kopii. Wypisuj nazwę puli lub samego serwera. Log czyta zwykle więcej osób, niż ma dostęp do bazy.',
    54: 'int++ to odczyt, dodanie i zapis, więc dwa wątki mogą zapisać tę samą liczbę i jedno dodanie ginie. AtomicInteger robi to w jednym kroku. long ma ten sam błąd, tylko większy zakres.',
    55: 'Połączenie jeszcze nic nie zrobiło, więc powtórka niczego nie zdubluje. INSERT mógł się zapisać, a zginęła tylko odpowiedź, i druga próba doda drugi wiersz. Transakcję powtarza usługa, która zna całość.',
    56: 'Bez niego każda prośba czeka pełny limit, choć wiadomo, że baza nie działa. Bezpiecznik odmawia od razu, a po krótkiej przerwie próbuje znowu. W projektach robi to np. biblioteka Resilience4j.',
    57: 'Blokada trwa też przez czekanie na bazę: pięć prób po 100 ms zajęło w naszej próbie ponad 500 ms. Cały zysk z puli znika. Blokuj tylko odczyt i zmianę licznika albo użyj AtomicInteger.',
    58: 'ReportDao się nie zmienia, a baza sama odmówi zapisu, nawet przy pomyłce lub ataku. Komentarza nikt nie pilnuje, a setReadOnly to w części baz tylko wskazówka.',
    59: 'Narzędzie nie musi znać żadnej konkretnej puli, wystarczy getConnection(). Dlatego jedna pula może obsługiwać je wszystkie. DriverManager nadal istnieje, tylko trudno go podmienić.',
    60: 'Migracje zmieniają tabele przy starcie, a program potem już tylko czyta i zapisuje. Gdy ktoś przejmie konto aplikacji, nie skasuje nim tabel. Każde źródło ma jedno konto, więc potrzebne są dwa.',
    61: 'Standardowy przyjmie Hikari, Spring, Hibernate i narzędzia do migracji, a własny tylko Twój kod. Puli wcale nie wymaga. Własny ma sens, gdy potrzebujesz czegoś węższego, np. do lambdy w teście.',
    62: 'Zbędna zależność myli czytelnika: wygląda, jakby usługa rozmawiała z bazą. Test musi ją też podać bez powodu. Zamknięcie w konstruktorze wyłączyłoby bazę wszystkim innym.',
    63: 'Przy jednym połączeniu druga metoda nie ma czego dostać, bo pierwsza swojego jeszcze nie oddała. Test zatrzyma się na limicie czekania. Na produkcji taki kłopot wychodzi dopiero w tłoku.',
    64: 'Z DB_CLOSE_DELAY=-1 baza żyje do końca programu, więc drugi test trafia na tabele i dane pierwszego. W naszej próbie było to „Tabela już istnieje”. Dodaj do nazwy losowy UUID albo czyść tabele.',
    65: 'Zmienia się jedna linia w starcie programu, a DAO zostają. Warunek: obie klasy zachowują się zgodnie z umową interfejsu, a nie tylko mają te same metody. Adresu w trakcie pracy się nie rusza.',
    66: 'DAO słusznie zamyka połączenie po pracy, a źródło dalej oddaje to samo, już zamknięte. Do tego mieszają się transakcje. Interfejs się zgadza, ale zachowanie nie, i kompilator tego nie zauważy.',
    67: 'Np. połączenie jest otwarte, ma autocommit i nie jest dzielone. Kompilator sprawdza tylko nazwy metod, a ten test zachowanie. Dzięki temu podmiana jest naprawdę bezpieczna.',
    68: 'Pierwszy bierze i zamyka połączenie sam, drugi używa cudzego i nie wolno mu go zamknąć. Zaznacz to jasno w kodzie. Prostsze bywa jedno DAO z Connection i usługa z DataSource.',
    69: 'Wyszukaj ją w projekcie: jeden wynik znaczy, że zmiana puli to jedna poprawka. Wiele wyników to znak zbyt ścisłego związania. Usługi do transakcji też potrzebują tylko DataSource.',
    70: 'Bez tej linii null leżałby w polu, a NullPointerException wyszedłby przy pierwszym kliencie, daleko od przyczyny. Tu ślad wskaże miejsce, w którym źle złożono obiekty.',
    71: 'DAO chcą DataSource, więc z nim użyjesz ich bez przeróbek. Prosta klasa ze sterownika wystarczy, pula nie jest tu potrzebna. Przy jednym zapytaniu bez DAO DriverManager też nie jest błędem.',
    72: 'Pula ma jedno konto dla wszystkich połączeń, więc nie może wydać połączenia innego użytkownika. Rzuca SQLFeatureNotSupportedException, co sprawdziliśmy. Dla drugiego konta utwórz osobne źródło.',
    73: 'Pula sama się nie zamyka, więc zrobił to kod. Szukaj try (HikariDataSource …) w metodzie albo rzutowania i close() w DAO. Zły login lub limit czasu dałyby zupełnie inne komunikaty.',
    74: 'Zamykasz to, z czego nikt już nie korzysta, więc idziesz odwrotnie niż przy starcie. Gdy pula zniknie pierwsza, ostatnie zamówienia skończą się wyjątkiem „has been closed”.',
    75: 'DAO wołające go bezpośrednio samo decyduje, z jaką bazą się łączy, więc test trafi tam, gdzie produkcja. Puli też nie ma: każde wywołanie to nowe połączenie. Pozostałe opisy pasują do DataSource.',
    76: 'Piszesz tylko getConnection(), a resztę metod daje klasa bazowa. Wygodne dla krótkiej atrapy, której nikt więcej nie użyje. Lambda nie zadziała, bo DataSource ma więcej metod abstrakcyjnych.',
    77: 'Lambda pasuje tylko do interfejsu z dokładnie jedną metodą abstrakcyjną. javac napisze „DataSource is not a functional interface”. Do krótkich testów użyj klasy anonimowej albo własnego małego interfejsu.',
    78: 'Program dostaje zastępnik, a pula jest nietknięta, dopóki nie padnie pierwsze zapytanie. Pomaga, gdy transakcja zaczyna się wcześnie, a baza jest potrzebna dopiero później albo wcale.',
    79: 'Zewnętrzne opakowanie widzi każdą prośbę, a wewnętrzne tylko te, które przeszły dalej. Gdy bezpiecznik odmawia przed licznikiem, wykres podczas awarii wygląda spokojnie. Kolejność warstw ma znaczenie.',
    80: 'Źródło to jeden obiekt, ale wydaje wiele połączeń naraz, więc DAO nie stoją w kolejce za sobą. Ogranicza dopiero rozmiar puli. 40 osobnych pul szybko przekroczyłoby limit bazy.',
    81: 'Klasa z dwoma zadaniami jest trudniejsza do podmiany: każda atrapa musiałaby umieć też wykonywać SQL. Do skracania kodu zapytań są osobne klasy, np. JdbcTemplate, które dostają źródło.',
    82: 'Spring po adresie wybiera sterownik, a bez adresu nie ma z czego zgadnąć. Dodaj spring.datasource.url i zależność ze sterownikiem. Częsta przyczyna to niewłączony profil, w którym jest adres.',
    83: 'Zamyka ten, kto utworzył, a program może używać źródła jeszcze gdzie indziej. Biblioteka oddaje tylko swoje połączenia. Rzutowanie po to, by zamknąć, wyłączyłoby bazę wszystkim.',
    84: 'Parametr powinien mówić prawdę: DataSource znaczy „wezmę sobie sama”, a Connection „działam w twojej transakcji”. Z DataSource metoda dostałaby inne połączenie i rollback by jej nie objął.',
    85: 'Pula ma jeden adres i po starcie Hikari nie pozwala go zmienić, więc każda baza potrzebuje własnej. Zapamiętanie chroni przed tworzeniem nowej co zapytanie. Pamiętaj o limicie: wiele pul to wiele połączeń.',
    86: 'Sprawdzenie i wstawienie są jednym krokiem. W naszej próbie z 20 wątkami osobne containsKey i put utworzyły 20 obiektów, a computeIfAbsent jeden. Nadmiarowe pule trzymałyby połączenia, których nikt nie zamknie.',
    87: 'Jeśli DAO używa tylko getConnection(), kompilator nie zgłosi niczego więcej, a program działa jak przedtem. Mała, bezpieczna zmiana. Wołający też nic nie poprawia, bo pula nadal pasuje.',
    88: 'Kompilator wskazał miejsce, w którym DAO zajmowało się pulą. To pomoc, a nie przeszkoda. Rzutowanie uciszy błąd, ale przeniesie go do testu. Przenieś ten kod do pomiarów lub startu programu.',
    89: 'Klasa puli może być ta sama, a adres musi być inny, bo test tworzy i usuwa dane. Rozmiar 1 ma nawet zaletę: ujawnia nieoddane połączenia. Do prostych testów wystarczy też źródło bez puli.',
    90: 'Umowa mówi, co dostaniesz, a nie jak szybko: pula odda od razu, a zwykłe źródło zaloguje się od nowa. Szybkość zależy od klasy, dlatego jej wybór jest ważną decyzją przy starcie.',
    91: 'Wypożyczenie widać w getConnection(), ale koniec dopiero w close() na połączeniu, więc i je trzeba owinąć. HikariCP mierzy to sam i podaje do Micrometera jako hikaricp.connections.usage.',
    92: 'Opakowanie daje połączenie, które zapisuje każde polecenie i czas, a potem woła oryginał. Nie zmieniasz DAO, tylko źródło. Uważaj na parametry w logu, bo są w nich dane osobowe.',
    93: 'Dane testowe z 20 zamówieniami i limit 2 od razu pokażą powrót problemu N+1. Stoper zależy od komputera. Dokładnie licz polecenia, a nie połączenia, bo na jednym może być ich wiele.',
    94: 'Interfejs nic nie wykonuje, więc sam nie przyspiesza ani nie zwalnia. Z JdbcDataSource każde wywołanie dalej loguje się od nowa. Zysk z samego interfejsu to łatwa podmiana i testy.',
    95: 'Spring wywoła metodę raz, zapamięta wynik i poda go każdemu, kto prosi. Zamknie też pulę przy wyłączaniu, bo zauważy metodę close(). Druga pula powstanie dopiero z drugiej metody z @Bean.',
    96: 'Do tego własny SQL i zamiana wiersza na obiekt. Adres i hasło to sprawa startu programu, a DAO wołające inne DAO ukrywa przed usługą, co naprawdę się dzieje i w jakiej transakcji.',
    97: 'Skompiluje się i da poprawne wyniki, więc nikt nie zauważy, aż baza odmówi kolejnych połączeń. Dekorator ma tylko dodać swoją pracę, a główne zadanie zostawia oryginałowi.',
    98: 'Interfejs ma pomagać, a nie być celem. Kod startowy musi ustawić pulę i ją zamknąć, więc słusznie zna HikariDataSource. DAO tych metod nie potrzebuje, dlatego dostaje DataSource.',
    99: 'Każdy krok dostaje gotowe obiekty z poprzedniego: źródło potrzebuje ustawień, DAO źródła, a usługi DAO. Prośby przyjmujesz na końcu, gdy wszystko działa. Przy wyłączaniu kolejność się odwraca.',
    100: 'Dzięki temu pulę zmienisz w jednym miejscu, a w teście podasz inną bazę. Ta sama zasada działa dla innych zależności, np. zegara albo wysyłki e-maili. Samego DataSource nie myl z pulą.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedno DAO i cztery źródła', t: 'Klasa `UserDao` nie zmienia się ani o literę. Podajemy jej kolejno cztery różne źródła.\n\n1. **Własne źródło na `DriverManager`.** `DataSource` to zwykły interfejs, więc można go napisać. Trzeba dostarczyć wszystkie metody. Rzadko używane rzucają `SQLFeatureNotSupportedException`, na co interfejs pozwala.\n2. **Klasa ze sterownika H2.** Robi to samo, tylko jest gotowa.\n3. **Pula.** DAO widzi ten sam wynik. Różnicę pokazuje numer sesji: pula dwa razy daje to samo połączenie, a zwykłe źródła za każdym razem nowe.\n4. **Źródło, które zawsze zawodzi.** Tak sprawdzisz obsługę awarii bez wyłączania bazy.\n\nInterfejs obiecuje więc tylko „dam połączenie albo wyjątek”. Nie mówi, czy będzie nowe i jak szybko przyjdzie.', k: String.raw`import java.sql.*;
import javax.sql.DataSource;
import com.zaxxer.hikari.*;
import org.h2.jdbcx.JdbcDataSource;

static abstract class SimpleSource implements DataSource {             // wspólna reszta metod
    public Connection getConnection(String user, String password) throws SQLException { throw new SQLFeatureNotSupportedException(); }
    public PrintWriter getLogWriter() { return null; }
    public void setLogWriter(PrintWriter out) { }
    public void setLoginTimeout(int seconds) { }
    public int getLoginTimeout() { return 0; }
    public java.util.logging.Logger getParentLogger() throws SQLFeatureNotSupportedException { throw new SQLFeatureNotSupportedException(); }
    public <T> T unwrap(Class<T> type) throws SQLException { throw new SQLFeatureNotSupportedException(); }
    public boolean isWrapperFor(Class<?> type) { return false; }
}

static class DriverManagerSource extends SimpleSource {
    private final String url;
    DriverManagerSource(String url) { this.url = url; }
    public Connection getConnection() throws SQLException { return DriverManager.getConnection(url); }
}

static class FailingSource extends SimpleSource {
    public Connection getConnection() throws SQLException { throw new SQLException("brak połączenia", "08001"); }
}

record UserDao(DataSource source) {
    long count() throws SQLException { return number("SELECT COUNT(*) FROM osoby"); }
    long session() throws SQLException { return number("SELECT SESSION_ID()"); }
    private long number(String sql) throws SQLException {
        try (Connection c = source.getConnection(); PreparedStatement p = c.prepareStatement(sql); ResultSet r = p.executeQuery()) {
            r.next();
            return r.getLong(1);
        }
    }
}

static void sprawdz(String nazwa, DataSource source) {
    UserDao dao = new UserDao(source);
    try {
        System.out.println(nazwa + ": osób " + dao.count() + ", dwa razy to samo połączenie: " + (dao.session() == dao.session()));
    } catch (SQLException e) {
        System.out.println(nazwa + ": " + e.getMessage());
    }
}

String url = "jdbc:h2:mem:zrodla;DB_CLOSE_DELAY=-1";
try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE osoby (imie VARCHAR(20))");
    s.execute("INSERT INTO osoby VALUES ('Anna'), ('Olek')");
}
sprawdz("DriverManager", new DriverManagerSource(url));
JdbcDataSource h2 = new JdbcDataSource();
h2.setURL(url);
sprawdz("sterownik H2", h2);
HikariConfig config = new HikariConfig();
config.setJdbcUrl(url);
config.setMaximumPoolSize(1);
try (HikariDataSource pool = new HikariDataSource(config)) {
    sprawdz("pula", pool);
}
sprawdz("awaria", new FailingSource());
// DriverManager: osób 2, dwa razy to samo połączenie: false
// sterownik H2: osób 2, dwa razy to samo połączenie: false
// pula: osób 2, dwa razy to samo połączenie: true
// awaria: brak połączenia`,
    grafika: { plik: 'zrodla', svg: ['tabele', { title: 'Które źródło do czego', alt: 'Tabela pięciu źródeł połączeń. Pula na serwer: close oddaje połączenie. Klasa ze sterownika do małych programów i testów: close rozłącza. Licznik i bezpiecznik opakowują inne źródło. Źródło, które zawsze zawodzi, służy do testów awarii.', note: 'DAO przyjmuje każde z nich, bo zna tylko interfejs DataSource.', tables: [{ name: 'Źródła połączeń', cols: ['źródło', 'do czego', 'close() połączenia'], rows: [['HikariDataSource', 'serwer', 'oddaje do puli'], ['JdbcDataSource (H2)', 'test, mały program', 'rozłącza'], ['licznik, log', 'owija inne źródło', 'jak w środku'], ['bezpiecznik', 'owija inne źródło', 'jak w środku'], ['zawsze wyjątek', 'test awarii', 'nie ma czego zamknąć']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'net', '3,2': 'net', '4,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: licznik, bezpiecznik i ogólne repozytorium', t: 'Składamy źródło z warstw. DAO na końcu nie wie o żadnej z nich.\n\n1. **Wspólna klasa `Wrapper`** przekazuje wszystko do środka. Konkretne opakowanie zmienia jedną metodę.\n2. **`CountingSource`** liczy wypożyczenia. Dwie książki z autorami kosztują trzy wypożyczenia zamiast jednego, czyli to N+1.\n3. **`BreakerSource`** to bezpiecznik. Po trzech nieudanych próbach z rzędu przestaje pytać bazę i od razu odmawia. Klient nie czeka, a baza ma czas wstać. Gdy `reset()` go włączy, próbuje znowu.\n4. **Kolejność warstw.** Licznik jest w środku, pod bezpiecznikiem. Widzi więc tylko próby, które naprawdę poszły do bazy: trzy z pięciu.\n5. **`SimpleRepository<T>`** dostaje źródło i sposób zamiany wiersza. Jedna klasa obsługuje książki i autorów.\n\nW prawdziwym programie bezpiecznik włącza się sam po czasie. Gotowy ma np. biblioteka Resilience4j.', k: String.raw`import java.sql.*;
import javax.sql.DataSource;
import org.h2.jdbcx.JdbcDataSource;

static class Wrapper implements DataSource {
    protected final DataSource inner;
    Wrapper(DataSource inner) { this.inner = Objects.requireNonNull(inner); }
    public Connection getConnection() throws SQLException { return inner.getConnection(); }
    public Connection getConnection(String user, String password) throws SQLException { return inner.getConnection(user, password); }
    public PrintWriter getLogWriter() throws SQLException { return inner.getLogWriter(); }
    public void setLogWriter(PrintWriter out) throws SQLException { inner.setLogWriter(out); }
    public void setLoginTimeout(int seconds) throws SQLException { inner.setLoginTimeout(seconds); }
    public int getLoginTimeout() throws SQLException { return inner.getLoginTimeout(); }
    public java.util.logging.Logger getParentLogger() throws SQLFeatureNotSupportedException { return inner.getParentLogger(); }
    public <T> T unwrap(Class<T> type) throws SQLException { return type.isInstance(inner) ? type.cast(inner) : inner.unwrap(type); }
    public boolean isWrapperFor(Class<?> type) throws SQLException { return type.isInstance(inner) || inner.isWrapperFor(type); }
}

static class CountingSource extends Wrapper {
    final AtomicInteger count = new AtomicInteger();
    CountingSource(DataSource inner) { super(inner); }
    @Override public Connection getConnection() throws SQLException {
        count.incrementAndGet();
        return super.getConnection();
    }
}

static class BreakerSource extends Wrapper {
    private final int limit;
    private int failures;
    BreakerSource(DataSource inner, int limit) { super(inner); this.limit = limit; }
    @Override public synchronized Connection getConnection() throws SQLException {
        if (failures >= limit) throw new SQLException("bezpiecznik: nie pytam bazy", "08000");
        try {
            Connection c = super.getConnection();
            failures = 0;
            return c;
        } catch (SQLException e) {
            failures++;
            throw e;
        }
    }
    synchronized void reset() { failures = 0; }
}

static class SwitchSource extends Wrapper {                  // udaje bazę, którą można wyłączyć
    boolean on = true;
    SwitchSource(DataSource inner) { super(inner); }
    @Override public Connection getConnection() throws SQLException {
        if (!on) throw new SQLException("baza nie odpowiada", "08001");
        return super.getConnection();
    }
}

interface RowMapper<T> { T map(ResultSet r) throws SQLException; }

record SimpleRepository<T>(DataSource source, RowMapper<T> mapper) {
    List<T> find(String sql, Object... values) throws SQLException {
        try (Connection c = source.getConnection(); PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            try (ResultSet r = p.executeQuery()) {
                List<T> result = new ArrayList<>();
                while (r.next()) result.add(mapper.map(r));
                return result;
            }
        }
    }
}

record Book(String title, int authorId) { }

JdbcDataSource h2 = new JdbcDataSource();
h2.setURL("jdbc:h2:mem:warstwy;DB_CLOSE_DELAY=-1");
try (Connection c = h2.getConnection(); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE autorzy (id INT, nazwa VARCHAR(20))");
    s.execute("CREATE TABLE ksiazki (tytul VARCHAR(20), autor INT)");
    s.execute("INSERT INTO autorzy VALUES (1, 'Lem'), (2, 'Tokarczuk')");
    s.execute("INSERT INTO ksiazki VALUES ('Solaris', 1), ('Bieguni', 2)");
}
SwitchSource baza = new SwitchSource(h2);
CountingSource licznik = new CountingSource(baza);
BreakerSource source = new BreakerSource(licznik, 3);        // bezpiecznik na zewnątrz

SimpleRepository<Book> books = new SimpleRepository<>(source, r -> new Book(r.getString("tytul"), r.getInt("autor")));
SimpleRepository<String> names = new SimpleRepository<>(source, r -> r.getString("nazwa"));
for (Book b : books.find("SELECT * FROM ksiazki ORDER BY tytul")) {
    System.out.println(b.title() + ": " + names.find("SELECT nazwa FROM autorzy WHERE id = ?", b.authorId()).getFirst());
}
System.out.println("wypożyczeń: " + licznik.count.getAndSet(0));

baza.on = false;
for (int i = 1; i <= 5; i++) {
    try {
        names.find("SELECT nazwa FROM autorzy");
    } catch (SQLException e) {
        System.out.println("próba " + i + ": " + e.getMessage());
    }
}
System.out.println("do bazy dotarły: " + licznik.count.get());
baza.on = true;
source.reset();
System.out.println("po włączeniu: " + names.find("SELECT nazwa FROM autorzy ORDER BY id"));
// Bieguni: Tokarczuk
// Solaris: Lem
// wypożyczeń: 3
// próba 1: baza nie odpowiada
// próba 2: baza nie odpowiada
// próba 3: baza nie odpowiada
// próba 4: bezpiecznik: nie pytam bazy
// próba 5: bezpiecznik: nie pytam bazy
// do bazy dotarły: 3
// po włączeniu: [Lem, Tokarczuk]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„HikariDataSource … has been closed”.** Jakaś klasa zamknęła wspólną pulę. Daj jej typ `DataSource`, wtedy nie będzie mogła.\n- **`ClassCastException` tylko w teście.** DAO rzutuje źródło na konkretną klasę.\n- **Serwer jest wolny, choć zapytania są szybkie.** Źródło bez puli loguje się za każdym razem od nowa.\n- **Drugi zapis nie cofa się razem z pierwszym.** Każde DAO wzięło własne połączenie.\n- **Tabela znika w teście.** Baza H2 `mem` żyje tak długo, jak połączenie. Dodaj `DB_CLOSE_DELAY=-1`.\n- **Licznik pokazuje mniej niż powinien.** Stoi pod warstwą, która część próśb zatrzymuje.\n- **Raport czyta ze złej bazy.** Dwa źródła mają ten sam typ i ktoś je zamienił.' },
];
