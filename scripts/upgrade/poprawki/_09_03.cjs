// 09/03 Connection: zycie polaczenia, stan sesji, isClosed a isValid, pula, limit czekania, sprzatanie przy oddawaniu, wycieki
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const BQ = ['java.util.concurrent.ArrayBlockingQueue', 'java.util.concurrent.BlockingQueue', 'java.sql.SQLTransientConnectionException'];
const LICZ = `static int run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
        return statement.getUpdateCount();
    }
}

static Object one(Connection connection, String sql) throws SQLException { // jedna wartość
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        return rows.next() ? rows.getObject(1) : null;
    }
}

`;
const PULA = `// najprostsza pula: kolejka gotowych połączeń
static class SmallPool implements AutoCloseable {
    private final BlockingQueue<Connection> free;
    private final int size;

    SmallPool(String url, int size) throws SQLException {
        this.size = size;
        free = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) free.add(DriverManager.getConnection(url));
    }

    Connection borrow(long waitMs) throws SQLException, InterruptedException {
        Connection connection = free.poll(waitMs, TimeUnit.MILLISECONDS);
        if (connection == null) throw new SQLTransientConnectionException("Brak wolnego połączenia przez " + waitMs + " ms");
        return connection;
    }

    void giveBack(Connection connection) {
        free.add(connection);
    }

    int busy() {
        return size - free.size();
    }

    @Override
    public void close() throws SQLException {
        for (Connection connection : free) connection.close();
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep działa rano świetnie, a w południe strona wisi. Baza się nudzi, procesor też. Okazuje się, że wszystkie połączenia są zajęte i nikt ich nie oddaje. W tej lekcji poznasz życie połączenia od otwarcia do zamknięcia i dowiesz się, czemu duże aplikacje je wypożyczają.' },
    { naglowek: 'Czym jest Connection', nowyNaglowek: 'Rozmowa z bazą', tekst: 'Obiekt `Connection` to jedna otwarta rozmowa z bazą. Po drugiej stronie serwer pamięta ją jako sesję: kto się zalogował, jaki schemat wybrał i czy trwa transakcja. Dwie rozmowy nic o sobie nie wiedzą, nawet gdy prowadzi je ten sam program.' },
    { naglowek: 'Connection jako otwarta linia telefoniczna', nowyNaglowek: 'Rowery miejskie', tekst: 'Nie kupujesz roweru na każdą przejażdżkę. Bierzesz go ze stacji, jedziesz i odstawiasz. Rowerów jest kilkanaście, a mieszkańców tysiące, bo każdy jedzie krótko. Gdy ktoś zabierze rower do domu, inni czekają na pustej stacji. Taką stacją dla połączeń jest pula.' },
    { naglowek: 'Budowa URL-a połączenia (na przykładzie H2)', nowyNaglowek: 'Co kosztuje otwarcie?', tekst: 'Zanim wyślesz pierwsze zapytanie, program i serwer muszą się przywitać:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Nowe połączenie z serwerem w sieci',
      alt: 'Połączenie sieciowe, szyfrowanie, logowanie i przygotowanie sesji zajmują razem kilkadziesiąt milisekund, a samo zapytanie jedną.',
      steps: [{ code: 'sieć', lines: ['połączenie', 'z serwerem'], tone: 'net' }, { code: 'szyfr', lines: ['uzgodnienie', 'TLS'], tone: 'net' }, { code: 'logowanie', lines: ['sprawdzenie', 'hasła'], tone: 'vio' }, { code: 'sesja', lines: ['pamięć na', 'serwerze'], tone: 'host' }, { code: 'SELECT', lines: ['dopiero', 'teraz'], tone: 'ok' }], note: 'Cztery pierwsze kroki to często 20–50 ms, a samo zapytanie 1 ms.' }] } },
    { naglowek: 'Nawiązanie połączenia z loginem i hasłem', nowyNaglowek: 'Praktyka: pula w aplikacji', tekst: 'Spring Boot sam tworzy pulę HikariCP. Podajesz tylko ustawienia:', kod: `spring.datasource.url=jdbc:postgresql://baza:5432/sklep
spring.datasource.username=\${DB_USER}
spring.datasource.password=\${DB_PASSWORD}
spring.datasource.hikari.maximum-pool-size=10        # najwyżej tyle naraz
spring.datasource.hikari.connection-timeout=3000     # po 3 s czekania błąd, a nie cisza
spring.datasource.hikari.leak-detection-threshold=20000   # ostrzeż, gdy ktoś trzyma 20 s

try (Connection connection = dataSource.getConnection()) {   // wypożycza
    …
}                                                            // close() oddaje do puli` },
    { naglowek: 'Diagnostyka aktywnego połączenia', nowyNaglowek: 'Praktyka: zapytaj połączenie', tekst: 'Te metody mówią, w jakim stanie jest Twoja rozmowa:', kod: `connection.isValid(2)                    // czy baza odpowiada? czeka najwyżej 2 s
connection.isClosed()                    // czy to JA zamknąłem? nie pyta bazy
connection.getAutoCommit()               // true: każde polecenie zapisuje się od razu
connection.getSchema()                   // PUBLIC
connection.getTransactionIsolation()     // 2 = READ COMMITTED
connection.getMetaData().getUserName()   // na kogo jestem zalogowany` },
    { naglowek: 'Cykl życia połączenia', nowyNaglowek: 'Własne zamknięcie i zamknięcie puli', tekst: 'Ta sama metoda `close()` znaczy co innego, zależnie od tego, skąd masz połączenie:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co robi connection.close()?',
      alt: 'Połączenie z DriverManagera naprawdę się kończy. Połączenie z puli wraca na półkę i czeka na następną osobę.',
      rows: [{ name: 'z DriverManagera', desc: 'kończy rozmowę, serwer zwalnia sesję', tag: 'koniec', tone: 'no' }, { name: 'z puli', desc: 'cofa niezatwierdzone zmiany i odkłada na półkę', tag: 'gotowe znowu', tone: 'ok' }, { name: 'brak close()', desc: 'połączenie zajęte, choć nikt go nie używa', tag: 'wyciek', tone: 'host' }], note: 'Kod wygląda tak samo: try (Connection connection = …).' }] } },
    { naglowek: 'Koszt połączenia i niezależność ustawień per-connection', nowyNaglowek: 'Praktyka: ustawienia należą do sesji', tekst: 'Zmiana dotyczy tylko tej jednej rozmowy. W puli może ją odziedziczyć następna osoba:', kod: `connection.setAutoCommit(false);
connection.setSchema("RAPORTY");
statement.execute("SET TIME ZONE 'UTC'");
statement.execute("CREATE LOCAL TEMPORARY TABLE robocza (id INT)");   // widzi ją tylko ta sesja

try {
    …
} finally {
    connection.setSchema("PUBLIC");      // posprzątaj po sobie
    connection.setAutoCommit(true);
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Strona, która „wisi” przy pełnej puli.\n- Błąd „Connection is not available, request timed out after 30000ms”.\n- Limit połączeń w chmurze: mała baza przyjmuje ich kilkadziesiąt.\n- Przerwana sieć w nocy i pierwszy klient rano z błędem.' },
    { naglowek: 'Pułapka: użycie połączenia po jego zamknięciu', nowyNaglowek: 'Pułapki', tekst: '- Po `close()` nie wolno używać połączenia ani niczego, co z niego powstało.\n- `isClosed()` nie wykryje, że serwer padł.\n- Jedno połączenie dla wielu wątków miesza transakcje.\n- Rozmowa z innym serwerem w środku trzyma połączenie bez potrzeby.\n- Większa pula rzadko pomaga. Często tylko przenosi kolejkę do bazy.' },
    { naglowek: 'Użycie połączenia po zamknięciu bloku try', nowyNaglowek: 'Źle: wynik ucieka z bloku', tekst: 'Metoda oddaje wynik, którego nie da się już przeczytać:', kod: `ResultSet orders(DataSource dataSource) throws SQLException {
    try (Connection connection = dataSource.getConnection();
         Statement statement = connection.createStatement()) {
        return statement.executeQuery("SELECT nr FROM zamowienia");
    }
}

orders(dataSource).next();   // SQLException: połączenie jest zamknięte` },
    { naglowek: 'Poprawka: cała praca z połączeniem wewnątrz bloku try', nowyNaglowek: 'Dobrze: oddaj gotowe dane', tekst: 'Przepisz wiersze, zanim blok się skończy. Połączenie wraca do puli po kilku milisekundach:', kod: `List<Integer> orders(DataSource dataSource) throws SQLException {
    List<Integer> result = new ArrayList<>();
    try (Connection connection = dataSource.getConnection();
         Statement statement = connection.createStatement();
         ResultSet rows = statement.executeQuery("SELECT nr FROM zamowienia")) {
        while (rows.next()) result.add(rows.getInt("nr"));
    }
    return result;
}` },
    { naglowek: 'Katalog: kluczowe metody Connection', nowyNaglowek: 'Ściąga', tekst: 'Metody, których używa się najczęściej:', kod: `createStatement()   prepareStatement(sql)     // polecenia
setAutoCommit(false)   commit()   rollback()  // transakcja
setTransactionIsolation(…)                    // przed pierwszym zapytaniem
isValid(2)                                    // czy żyje
setSchema("RAPORTY")                          // gdzie szukać tabel
getMetaData()                                 // baza, sterownik, tabele
close()                                       // zawsze, przez try

--  ile połączeń?  zacznij od około 10 na aplikację
--  baza musi przyjąć: kopie aplikacji × wielkość puli + narzędzia` },
    { naglowek: 'Kiedy jedno połączenie, kiedy pula połączeń', tekst: '- Skrypt, import, ćwiczenie: jedno połączenie z `DriverManager`.\n- Strona i serwis: zawsze pula.\n- Długi raport: osobna, mała pula, żeby nie zabierał miejsca klientom.\n- Tysiące krótkich zadań w chmurze: dodatkowy pośrednik, np. PgBouncer.' },
    { naglowek: 'Podsumowanie', tekst: 'Połączenie jest drogie w otwarciu, ma własny stan i służy jednej osobie naraz. W aplikacji wypożyczasz je z puli na krótko i oddajesz przez `close()`. Gdy strona wisi, sprawdź, kto trzyma połączenia i co robi w tym czasie. Zwykle pomaga krótsza praca, a nie większa pula.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz stan nowego połączenia: użytkownik, schemat, autocommit, poziom izolacji i czy tylko do odczytu.', hint: 'Metody get… i is… z Connection.', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:", "ala", "x")) {
    System.out.println("użytkownik: " + connection.getMetaData().getUserName()); // ALA
    System.out.println("schemat: " + connection.getSchema());                    // PUBLIC
    System.out.println("autocommit: " + connection.getAutoCommit());             // true
    System.out.println("izolacja: " + connection.getTransactionIsolation());     // 2, READ COMMITTED
    System.out.println("tylko odczyt: " + connection.isReadOnly());              // false
}`) },
    2: { prompt: 'Prześledź życie połączenia: otwarte, zamknięte, zamknięte drugi raz i użyte po zamknięciu.', hint: 'Drugie close() jest dozwolone i nic nie robi.', solution: A('', `Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
Statement statement = connection.createStatement();
System.out.println("zamknięte? " + connection.isClosed()); // false
connection.close();
connection.close(); // nie szkodzi
System.out.println("zamknięte? " + connection.isClosed() + ", żyje? " + connection.isValid(1)); // true, false
try {
    statement.executeQuery("SELECT 1");
} catch (SQLException e) {
    System.out.println("stare polecenie też nie działa: " + e.getSQLState()); // 90007
}`) },
    3: { prompt: 'Wyłącz bazę „za plecami” otwartego połączenia. Które metody to zauważą?', hint: 'SHUTDOWN z drugiego połączenia. Porównaj isValid() i zwykłe zapytanie.', solution: A(LICZ, `Connection mine = DriverManager.getConnection("jdbc:h2:mem:sklep"), admin = DriverManager.getConnection("jdbc:h2:mem:sklep");
System.out.println("przed: isValid " + mine.isValid(1));
admin.createStatement().execute("SHUTDOWN");
System.out.println("po: isValid " + mine.isValid(1)); // false, pyta bazę
try {
    one(mine, "SELECT 1");
} catch (SQLException e) {
    System.out.println("zapytanie: " + e.getSQLState() + ", trzeba otworzyć nowe połączenie");
}
// Standard mówi, że isClosed() nie służy do sprawdzania, czy serwer żyje.`) },
    4: { prompt: 'Sprawdź, co jest prywatne dla połączenia: tabela tymczasowa, zmienna sesji, zwykła tabela.', hint: 'CREATE LOCAL TEMPORARY TABLE i SET @zmienna.', solution: A(LICZ, `try (Connection first = DriverManager.getConnection("jdbc:h2:mem:sklep"); Connection second = DriverManager.getConnection("jdbc:h2:mem:sklep")) {
    run(first, "CREATE TABLE wspolna (a INT)");
    run(first, "CREATE LOCAL TEMPORARY TABLE robocza (a INT)");
    run(first, "SET @kto = 'Ala'");
    for (String table : List.of("wspolna", "robocza")) {
        try {
            System.out.println(table + ": drugie połączenie widzi, wierszy " + one(second, "SELECT COUNT(*) FROM " + table));
        } catch (SQLException e) {
            System.out.println(table + ": drugie połączenie nie widzi");
        }
    }
    System.out.println("zmienna: " + one(first, "SELECT @kto") + " i " + one(second, "SELECT @kto")); // Ala i null
}`) },
    5: { prompt: 'Trzymaj dwie tabele o tej samej nazwie w dwóch schematach i przełączaj się między nimi.', hint: 'connection.setSchema("RAPORTY"). Nazwę podaj wielkimi literami.', solution: M('CREATE TABLE dane (opis VARCHAR(20)); INSERT INTO dane VALUES (\'sklep\');\nCREATE SCHEMA raporty; CREATE TABLE raporty.dane (opis VARCHAR(20)); INSERT INTO raporty.dane VALUES (\'raport\');', `System.out.println(connection.getSchema() + ": " + one(connection, "SELECT opis FROM dane")); // PUBLIC: sklep
connection.setSchema("RAPORTY");
System.out.println(connection.getSchema() + ": " + one(connection, "SELECT opis FROM dane")); // RAPORTY: raport
try {
    connection.setSchema("raporty"); // nazwa bez cudzysłowu została zapisana wielkimi literami
} catch (SQLException e) {
    System.out.println("małe litery: " + e.getSQLState());
}`, LICZ) },
    6: { prompt: 'Pokaż, że autocommit należy do połączenia: jedno zapisuje od razu, drugie czeka na commit().', hint: 'Trzecie połączenie liczy wiersze.', solution: A(LICZ, `String url = "jdbc:h2:mem:sklep";
try (Connection quick = DriverManager.getConnection(url); Connection careful = DriverManager.getConnection(url); Connection reader = DriverManager.getConnection(url)) {
    run(quick, "CREATE TABLE t (kto VARCHAR(20))");
    careful.setAutoCommit(false);
    run(quick, "INSERT INTO t VALUES ('od razu')");
    run(careful, "INSERT INTO t VALUES ('czeka')");
    System.out.println("widać: " + one(reader, "SELECT COUNT(*) FROM t")); // 1
    careful.commit();
    System.out.println("po commit(): " + one(reader, "SELECT COUNT(*) FROM t")); // 2
    System.out.println("autocommit: " + quick.getAutoCommit() + " i " + careful.getAutoCommit()); // true i false
}`) },
    7: { prompt: 'Zmierz 300 krótkich zapytań: z nowym połączeniem za każdym razem i z pulą trzech.', hint: 'Do bazy w sieci różnica byłaby dużo większa.', solution: A(LICZ + PULA, `String url = "jdbc:h2:mem:pomiar;DB_CLOSE_DELAY=-1";
try (SmallPool pool = new SmallPool(url, 3)) {
    for (int round = 0; round < 3; round++) {
        long start = System.nanoTime();
        for (int i = 0; i < 300; i++) {
            try (Connection connection = DriverManager.getConnection(url)) {
                one(connection, "SELECT 1");
            }
        }
        long fresh = (System.nanoTime() - start) / 1000;
        start = System.nanoTime();
        for (int i = 0; i < 300; i++) {
            Connection connection = pool.borrow(100);
            one(connection, "SELECT 1");
            pool.giveBack(connection);
        }
        if (round == 2) System.out.println("nowe: " + fresh + " µs, z puli: " + (System.nanoTime() - start) / 1000 + " µs");
    }
}`, 'Exception', BQ) },
    8: { prompt: 'Napisz metodę withConnection(praca), która sama otwiera i zamyka połączenie. Reszta kodu podaje tylko pracę.', hint: 'Interfejs funkcyjny z throws SQLException.', solution: A(LICZ + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T withConnection(String url, Work<T> work) throws SQLException {
    try (Connection connection = DriverManager.getConnection(url)) {
        return work.run(connection);
    }
}

`, `String url = "jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1";
withConnection(url, connection -> run(connection, "CREATE TABLE zakupy AS SELECT x AS cena FROM SYSTEM_RANGE(1, 4)"));
Connection[] escaped = new Connection[1];
Object total = withConnection(url, connection -> {
    escaped[0] = connection;
    return one(connection, "SELECT SUM(cena) FROM zakupy");
});
System.out.println("suma " + total + ", połączenie zamknięte: " + escaped[0].isClosed()); // 10, true`) },
    9: { prompt: 'Zbuduj najprostszą pulę dwóch połączeń. Wypożycz, oddaj i sprawdź, że wraca ten sam obiekt.', hint: 'BlockingQueue: poll wypożycza, add oddaje.', solution: A(LICZ + PULA, `try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 2)) {
    Connection first = pool.borrow(100), second = pool.borrow(100);
    System.out.println("zajęte: " + pool.busy()); // 2
    pool.giveBack(first);
    System.out.println("po oddaniu: " + pool.busy()); // 1
    System.out.println("ten sam obiekt: " + (pool.borrow(100) == first)); // true
    pool.giveBack(first);
    pool.giveBack(second);
}`, 'Exception', BQ) },
    10: { prompt: 'Zrób pulę, w której zwykłe close() oddaje połączenie zamiast je zamykać.', hint: 'Oddawaj pośrednika (Proxy), który przechwytuje close().', solution: A(LICZ + PULA + `static Connection lend(SmallPool pool, long waitMs) throws Exception {
    Connection real = pool.borrow(waitMs);
    boolean[] returned = {false};
    return (Connection) Proxy.newProxyInstance(Connection.class.getClassLoader(), new Class<?>[]{Connection.class}, (proxy, method, args) -> {
        if (method.getName().equals("close")) {
            if (!returned[0]) pool.giveBack(real); // drugi raz nie oddajemy
            returned[0] = true;
            return null;
        }
        if (method.getName().equals("isClosed")) return returned[0];
        if (returned[0]) throw new SQLException("Połączenie zostało już oddane", "08003");
        try {
            return method.invoke(real, args);
        } catch (InvocationTargetException e) {
            throw e.getCause();
        }
    });
}

`, `try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 1)) {
    Connection kept;
    for (int i = 1; i <= 3; i++) {
        try (Connection connection = lend(pool, 100)) { // jeden rower wystarcza na trzy przejażdżki
            System.out.println("użycie " + i + ", sesja nr " + one(connection, "SELECT SESSION_ID()"));
        }
    }
    try (Connection connection = lend(pool, 100)) {
        kept = connection;
    }
    try {
        kept.createStatement();
    } catch (SQLException e) {
        System.out.println(e.getMessage());
    }
}`, 'Exception', [...BQ, 'java.lang.reflect.InvocationTargetException', 'java.lang.reflect.Proxy']) },
    11: { prompt: 'Wyczerp pulę i sprawdź, co dostanie kolejna osoba: od razu, po oddaniu i po przekroczeniu czasu.', hint: 'Połączenie odda inny wątek po 100 ms.', solution: A(PULA, `try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 1)) {
    Connection only = pool.borrow(10);
    try {
        pool.borrow(200);
    } catch (SQLException e) {
        System.out.println(e.getMessage());
    }
    CompletableFuture<Void> later = CompletableFuture.runAsync(() -> pool.giveBack(only), CompletableFuture.delayedExecutor(100, TimeUnit.MILLISECONDS));
    long start = System.nanoTime();
    Connection mine = pool.borrow(2000);
    System.out.println("doczekane, krócej niż limit: " + ((System.nanoTime() - start) / 1_000_000 < 1500));
    later.join();
    pool.giveBack(mine);
}`, 'Exception', BQ) },
    12: { prompt: 'Użyj gotowej puli z biblioteki H2: ustaw dwa połączenia i sekundę czekania, a trzecie weź w tej samej chwili.', hint: 'JdbcConnectionPool.create(url, user, password) to DataSource.', solution: A('', `JdbcConnectionPool pool = JdbcConnectionPool.create("jdbc:h2:mem:sklep", "sa", "");
pool.setMaxConnections(2);
pool.setLoginTimeout(1);
try (Connection first = pool.getConnection(); Connection second = pool.getConnection()) {
    System.out.println("zajęte: " + pool.getActiveConnections()); // 2
    try (Connection third = pool.getConnection()) {
        System.out.println("trzecie działa");
    } catch (SQLException e) {
        System.out.println("trzecie: odmowa po sekundzie, kod " + e.getSQLState()); // 08001
    }
}
System.out.println("po try: " + pool.getActiveConnections()); // 0
pool.dispose();`, 'Exception', ['org.h2.jdbcx.JdbcConnectionPool']) },
    13: { prompt: 'Sprawdź, co zostaje na połączeniu oddanym do puli H2: transakcja, autocommit i zmienna sesji.', hint: 'Pula cofa zmiany, ale nie zna wszystkich ustawień.', solution: A(LICZ, `JdbcConnectionPool pool = JdbcConnectionPool.create("jdbc:h2:mem:sklep", "sa", "");
pool.setMaxConnections(1); // następna osoba dostanie to samo
try (Connection ala = pool.getConnection()) {
    run(ala, "CREATE TABLE t (a INT)");
    ala.setAutoCommit(false);
    run(ala, "INSERT INTO t VALUES (1)"); // bez commit()
    run(ala, "SET @klient = 'Ala'");
}
try (Connection olek = pool.getConnection()) {
    System.out.println("autocommit: " + olek.getAutoCommit());                  // true, przywrócony
    System.out.println("wierszy: " + one(olek, "SELECT COUNT(*) FROM t"));      // 0, cofnięte
    System.out.println("zmienna: " + one(olek, "SELECT @klient"));              // Ala, przeciekła!
}
pool.dispose();
// Zmienne sesji, strefę czasową i schemat ustawiaj na nowo albo czyść sam.`, 'Exception', ['org.h2.jdbcx.JdbcConnectionPool']) },
    14: { prompt: 'Napisz sprzątanie przed oddaniem: cofnij transakcję, przywróć autocommit, schemat i poziom izolacji.', hint: 'Kolejność ma znaczenie: najpierw rollback.', solution: A(LICZ + `static void clean(Connection connection) throws SQLException {
    if (!connection.getAutoCommit()) {
        connection.rollback();
        connection.setAutoCommit(true); // bez rollback() zatwierdziłoby cudze resztki
    }
    connection.setSchema("PUBLIC");
    connection.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
}

`, `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    run(connection, "CREATE TABLE t (a INT)");
    run(connection, "CREATE SCHEMA inny");
    connection.setAutoCommit(false);
    connection.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE);
    connection.setSchema("INNY");
    run(connection, "INSERT INTO PUBLIC.t VALUES (1)");
    clean(connection);
    System.out.println(connection.getAutoCommit() + " " + connection.getSchema() + " " + connection.getTransactionIsolation()
            + ", wierszy " + one(connection, "SELECT COUNT(*) FROM t")); // true PUBLIC 2, wierszy 0
}`) },
    15: { prompt: 'Obsłuż 200 zadań z ośmiu wątków trzema połączeniami. Policz, ile sesji naprawdę otwarto.', hint: 'Każde zadanie zapisuje SESSION_ID() do tabeli.', solution: A(LICZ + PULA, `try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep;LOCK_TIMEOUT=10000", 3)) {
    Connection setup = pool.borrow(100);
    run(setup, "CREATE TABLE praca (sesja INT)");
    pool.giveBack(setup);
    try (ExecutorService workers = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 200; i++) workers.submit(() -> {
            Connection connection = pool.borrow(5000);
            try {
                return run(connection, "INSERT INTO praca VALUES (SESSION_ID())");
            } finally {
                pool.giveBack(connection); // także po wyjątku
            }
        });
    }
    Connection check = pool.borrow(100);
    System.out.println("zadań: " + one(check, "SELECT COUNT(*) FROM praca") + ", sesji najwyżej 3: " + (((Long) one(check, "SELECT COUNT(DISTINCT sesja) FROM praca")) <= 3));
    pool.giveBack(check);
}`, 'Exception', BQ) },
    16: { prompt: 'Dwie osoby dostały przez pomyłkę to samo połączenie. Pokaż, jak rollback jednej kasuje pracę drugiej.', hint: 'Transakcja należy do połączenia, a nie do osoby.', solution: M('CREATE TABLE zamowienia (kto VARCHAR(20));', `connection.setAutoCommit(false);
run(connection, "INSERT INTO zamowienia VALUES ('Ala')");  // praca Ali
run(connection, "INSERT INTO zamowienia VALUES ('Olek')"); // praca Olka na tym samym połączeniu
connection.rollback();                                     // Olek się rozmyślił
connection.commit();                                       // Ala zatwierdza i widzi „zapisane”
System.out.println("w bazie: " + one(connection, "SELECT COUNT(*) FROM zamowienia")); // 0, zamówienie Ali też znikło`, LICZ) },
    17: { prompt: 'Zmierz, ile trwa 6 zadań na 2 połączeniach, gdy zadanie pyta inny serwer z połączeniem w ręku i bez niego.', hint: 'Udawany serwer odpowiada po 100 ms.', solution: A(LICZ + PULA, `for (boolean holding : new boolean[]{true, false}) {
    try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 2)) {
        long start = System.nanoTime();
        try (ExecutorService workers = Executors.newFixedThreadPool(6)) {
            for (int i = 0; i < 6; i++) workers.submit(() -> {
                if (!holding) Thread.sleep(100); // najpierw odpowiedź serwera
                Connection connection = pool.borrow(5000);
                try {
                    if (holding) Thread.sleep(100); // połączenie czeka razem z nami
                    return one(connection, "SELECT 1");
                } finally {
                    pool.giveBack(connection);
                }
            });
        }
        System.out.println((holding ? "z połączeniem w ręku: " : "bez trzymania: ") + (System.nanoTime() - start) / 1_000_000 + " ms"); // około 300 i 100
    }
}`, 'Exception', BQ) },
    18: { prompt: 'Przed wypożyczeniem sprawdzaj, czy połączenie żyje. Martwe zamień na nowe.', hint: 'isValid(1). Śmierć udasz przez zamknięcie połączenia.', solution: A(LICZ + `static class CheckedPool {
    private final BlockingQueue<Connection> free = new ArrayBlockingQueue<>(2);
    private final String url;
    int replaced;

    CheckedPool(String url) throws SQLException {
        this.url = url;
        for (int i = 0; i < 2; i++) free.add(DriverManager.getConnection(url));
    }

    Connection borrow() throws Exception {
        Connection connection = free.take();
        if (connection.isValid(1)) return connection;
        replaced++;
        try {
            return DriverManager.getConnection(url);
        } catch (SQLException e) {
            free.add(connection); // miejsce w puli nie może zginąć
            throw e;
        }
    }

    void giveBack(Connection connection) {
        free.add(connection);
    }
}

`, `CheckedPool pool = new CheckedPool("jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1");
Connection first = pool.borrow();
first.close(); // jakby sieć zerwała je w nocy
pool.giveBack(first);
for (int i = 0; i < 4; i++) {
    Connection connection = pool.borrow();
    one(connection, "SELECT 1"); // żadnego błędu
    pool.giveBack(connection);
}
System.out.println("wymienione: " + pool.replaced); // 1`, 'Exception', BQ.slice(0, 2)) },
    19: { prompt: 'Znajdź wyciek: zapamiętuj, w której metodzie wypożyczono połączenie, i wypisz te, których nikt nie oddał.', hint: 'StackWalker albo new Throwable().getStackTrace().', solution: A(LICZ + PULA + `static final Map<Connection, String> OWNERS = new LinkedHashMap<>();

static Connection take(SmallPool pool) throws Exception {
    Connection connection = pool.borrow(100);
    OWNERS.put(connection, new Throwable().getStackTrace()[1].getMethodName()); // kto wywołał take()
    return connection;
}

static void release(SmallPool pool, Connection connection) {
    OWNERS.remove(connection);
    pool.giveBack(connection);
}

static void showCart(SmallPool pool) throws Exception {
    Connection connection = take(pool);
    try {
        one(connection, "SELECT 1");
    } finally {
        release(pool, connection);
    }
}

static void printInvoice(SmallPool pool) throws Exception {
    Connection connection = take(pool);
    one(connection, "SELECT 1"); // zapomniane oddanie
}

`, `try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 3)) {
    showCart(pool);
    printInvoice(pool);
    showCart(pool);
    System.out.println("zajęte: " + pool.busy() + ", winne metody: " + OWNERS.values()); // 1, [printInvoice]
}
// HikariCP robi to samo po ustawieniu leakDetectionThreshold.`, 'Exception', BQ) },
    20: { prompt: 'Wymieniaj połączenia, które są za stare, nawet gdy działają. Zegar podaj z zewnątrz, by dało się to sprawdzić.', hint: 'Rekord z połączeniem i chwilą otwarcia. Granica: 30 minut.', solution: A(`record Aged(Connection connection, Instant opened) {
    boolean tooOld(Instant now, Duration limit) {
        return Duration.between(opened, now).compareTo(limit) >= 0;
    }
}

static Aged refresh(Aged current, Instant now) throws SQLException {
    if (!current.tooOld(now, Duration.ofMinutes(30))) return current;
    current.connection().close();
    return new Aged(DriverManager.getConnection("jdbc:h2:mem:sklep"), now);
}

`, `Instant start = Instant.parse("2026-05-01T08:00:00Z");
Aged current = new Aged(DriverManager.getConnection("jdbc:h2:mem:sklep"), start);
for (int minutes : new int[]{10, 29, 30, 45, 61}) {
    Aged next = refresh(current, start.plus(Duration.ofMinutes(minutes)));
    System.out.println("po " + minutes + " min: " + (next == current ? "to samo" : "nowe")); // nowe po 30 i 61
    current = next;
}
current.connection().close();
// Po co? Zapora lub serwer zrywają długie połączenia. Lepiej wymienić je samemu, np. co 29 minut.`) },
    21: { prompt: 'Zrób osobne konto tylko do odczytu dla raportów. Sprawdź, że zapis jest odrzucany.', hint: 'CREATE USER i GRANT SELECT. To pewniejsze niż setReadOnly(true).', solution: A(LICZ, `String url = "jdbc:h2:mem:sklep";
try (Connection owner = DriverManager.getConnection(url, "szef", "x")) {
    run(owner, "CREATE TABLE zamowienia AS SELECT x AS nr FROM SYSTEM_RANGE(1, 3)");
    run(owner, "CREATE USER raport PASSWORD 'r'");
    run(owner, "GRANT SELECT ON zamowienia TO raport");
    try (Connection reports = DriverManager.getConnection(url, "raport", "r")) {
        System.out.println("odczyt: " + one(reports, "SELECT COUNT(*) FROM zamowienia")); // 3
        run(reports, "DELETE FROM zamowienia");
    } catch (SQLException e) {
        System.out.println("zapis: odmowa " + e.getSQLState()); // 90096
    }
}`) },
    22: { prompt: 'Sprawdź, czy setReadOnly(true) naprawdę blokuje zapis w H2.', hint: 'Standard nazywa to wskazówką dla sterownika.', solution: M('CREATE TABLE t (a INT);', `connection.setReadOnly(true);
System.out.println("isReadOnly: " + connection.isReadOnly()); // false, H2 zignorował prośbę
System.out.println("zapis przeszedł, wierszy: " + run(connection, "INSERT INTO t VALUES (1)"));
// PostgreSQL potraktuje to poważnie i odrzuci zapis w takiej transakcji.
// Do ochrony danych używaj uprawnień, a nie samej wskazówki.`, LICZ) },
    23: { prompt: 'Rozdziel ruch: zapisy do bazy głównej, odczyty do kopii. Wybór ma być w jednym miejscu.', hint: 'Dwa adresy i metoda connection(boolean readOnly).', solution: A(LICZ + `record Databases(String main, String copy) {
    Connection connection(boolean readOnly) throws SQLException {
        return DriverManager.getConnection(readOnly ? copy : main);
    }
}

`, `Databases databases = new Databases("jdbc:h2:mem:glowna;DB_CLOSE_DELAY=-1", "jdbc:h2:mem:kopia;DB_CLOSE_DELAY=-1");
for (boolean copy : new boolean[]{false, true}) {
    try (Connection connection = databases.connection(copy)) {
        run(connection, "CREATE TABLE zamowienia (nr INT)");
    }
}
try (Connection write = databases.connection(false); Connection read = databases.connection(true)) {
    run(write, "INSERT INTO zamowienia VALUES (1)");
    System.out.println("główna: " + one(write, "SELECT COUNT(*) FROM zamowienia") + ", kopia: " + one(read, "SELECT COUNT(*) FROM zamowienia")); // 1 i 0
}
// Kopia dostaje zmiany z opóźnieniem. Odczyt tuż po własnym zapisie kieruj do bazy głównej.`) },
    24: { prompt: 'Przygotuj bazę testową samym adresem: tabela i dane mają powstać przy połączeniu.', hint: 'H2: INIT= w adresie, polecenia rozdziela \\\\;.', solution: A(LICZ, `String url = "jdbc:h2:mem:test;INIT=CREATE TABLE IF NOT EXISTS miasta (nazwa VARCHAR(20))\\\\;MERGE INTO miasta KEY (nazwa) VALUES ('Opole')";
try (Connection first = DriverManager.getConnection(url); Connection second = DriverManager.getConnection(url)) {
    System.out.println("miast: " + one(second, "SELECT COUNT(*) FROM miasta")); // 1, choć INIT wykonał się dwa razy
}`) },
    25: { prompt: 'Doprowadź do zakleszczenia puli: dwa zadania mają po jednym połączeniu i każde prosi o drugie.', hint: 'Pula 2, spotkanie przez CyclicBarrier. Naprawa: przekaż to samo połączenie dalej.', solution: A(LICZ + PULA + `static void saveOrder(SmallPool pool, CyclicBarrier together, boolean passOn) throws Exception {
    Connection connection = pool.borrow(300);
    try {
        together.await();
        if (passOn) {
            one(connection, "SELECT 'historia'"); // ta sama rozmowa
        } else {
            Connection second = pool.borrow(300); // obie trzymają po jednym i czekają
            try {
                one(second, "SELECT 'historia'");
            } finally {
                pool.giveBack(second);
            }
        }
    } finally {
        pool.giveBack(connection);
    }
}

`, `for (boolean passOn : new boolean[]{false, true}) {
    AtomicInteger failed = new AtomicInteger();
    try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", 2)) {
        CyclicBarrier together = new CyclicBarrier(2);
        try (ExecutorService workers = Executors.newFixedThreadPool(2)) {
            for (int i = 0; i < 2; i++) workers.submit(() -> {
                try {
                    saveOrder(pool, together, passOn);
                } catch (SQLException e) {
                    failed.incrementAndGet();
                }
                return null;
            });
        }
    }
    System.out.println(passOn ? "jedno połączenie na zadanie, nieudanych: " + failed : "drugie połączenie w środku, ktoś nie dostał: " + (failed.get() > 0));
}`, 'Exception', BQ) },
    26: { prompt: 'Dobierz wielkość puli pomiarem: 40 zadań po 20 ms na 1, 2, 4 i 8 połączeniach.', hint: 'Baza na niby obsługuje naraz tylko 4 zadania (Semaphore).', solution: A(PULA, `Semaphore processors = new Semaphore(4); // tyle zadań baza liczy równocześnie
for (int size : new int[]{1, 2, 4, 8}) {
    try (SmallPool pool = new SmallPool("jdbc:h2:mem:sklep", size)) {
        long start = System.nanoTime();
        try (ExecutorService workers = Executors.newFixedThreadPool(16)) {
            for (int i = 0; i < 40; i++) workers.submit(() -> {
                Connection connection = pool.borrow(10_000);
                try {
                    processors.acquire();
                    Thread.sleep(20);
                    processors.release();
                } finally {
                    pool.giveBack(connection);
                }
                return null;
            });
        }
        System.out.println("pula " + size + ": " + (System.nanoTime() - start) / 1_000_000 + " ms"); // powyżej 4 już nie przyspiesza
    }
}`, 'Exception', [...BQ, 'java.util.concurrent.Semaphore']) },
    27: { prompt: 'Policz, czy baza przyjmie wszystkie połączenia: kopie aplikacji, wielkość puli, narzędzia i zapas na wdrożenie.', hint: 'Podczas wdrożenia przez chwilę działają stare i nowe kopie naraz.', solution: A('', `int limit = 100, reserved = 10; // zostaw miejsce dla administratora i narzędzi
for (int[] plan : new int[][]{{3, 10}, {5, 10}, {8, 10}}) {
    int copies = plan[0], pool = plan[1];
    int normal = copies * pool, during = 2 * copies * pool; // stare i nowe kopie
    int best = (limit - reserved) / (2 * copies);
    System.out.println(copies + " kopii po " + pool + ": zwykle " + normal + ", przy wdrożeniu " + during
            + (during > limit - reserved ? ", za dużo, ustaw pulę " + best : ", mieści się"));
}`) },
    28: { prompt: 'Zmień poziom izolacji tylko na czas raportu i przywróć go, nawet gdy raport się wywróci.', hint: 'Zapamiętaj poprzedni poziom przed try.', solution: M('CREATE TABLE sprzedaz AS SELECT x AS kwota FROM SYSTEM_RANGE(1, 4);', `for (String sql : List.of("SELECT SUM(kwota) FROM sprzedaz", "SELECT SUM(kwotaa) FROM sprzedaz")) {
    int previous = connection.getTransactionIsolation();
    connection.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);
    connection.setAutoCommit(false);
    try {
        System.out.println("raport: " + one(connection, sql) + " na poziomie " + connection.getTransactionIsolation());
        connection.commit();
    } catch (SQLException e) {
        connection.rollback();
        System.out.println("raport się nie udał: " + e.getSQLState());
    } finally {
        connection.setAutoCommit(true);
        connection.setTransactionIsolation(previous);
    }
    System.out.println("po raporcie poziom " + connection.getTransactionIsolation()); // 2
}`, LICZ) },
    29: { prompt: 'Zbuduj wskaźnik stanu puli: zajęte, wolne, czekający i słowny opis sytuacji.', hint: 'Liczbę czekających zwiększ przed poll i zmniejsz po.', solution: A(`static class WatchedPool {
    private final BlockingQueue<String> free = new ArrayBlockingQueue<>(3); // napisy zamiast połączeń, liczy się kolejka
    final AtomicInteger waiting = new AtomicInteger();

    WatchedPool() {
        free.addAll(List.of("p1", "p2", "p3"));
    }

    String borrow() throws InterruptedException {
        waiting.incrementAndGet();
        try {
            return free.take();
        } finally {
            waiting.decrementAndGet();
        }
    }

    String report() {
        int busy = 3 - free.size();
        String state = waiting.get() > 0 ? "kolejka, ktoś trzyma połączenia za długo" : busy == 3 ? "pełna, ale nikt nie czeka" : "w porządku";
        return "zajęte " + busy + ", wolne " + free.size() + ", czeka " + waiting + ": " + state;
    }
}

`, `WatchedPool pool = new WatchedPool();
System.out.println(pool.report());
List<String> taken = List.of(pool.borrow(), pool.borrow(), pool.borrow());
System.out.println(pool.report());
CompletableFuture<Void> late = CompletableFuture.runAsync(() -> {
    try {
        pool.free.add(pool.borrow());
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
while (pool.waiting.get() == 0) Thread.sleep(5);
System.out.println(pool.report());
pool.free.addAll(taken);
late.join();
System.out.println(pool.report());`, 'Exception', BQ.slice(0, 2)) },
    30: { prompt: 'Złóż własną małą pulę do użytku: limit, czas czekania, sprawdzanie, sprzątanie i close() przez try.', hint: 'Metoda with(praca) nie pozwoli zapomnieć o oddaniu.', solution: A(LICZ + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static class Pool implements AutoCloseable {
    private final BlockingQueue<Connection> free;
    private final String url;

    Pool(String url, int size) throws SQLException {
        this.url = url;
        free = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) free.add(DriverManager.getConnection(url));
    }

    <T> T with(Work<T> work) throws SQLException, InterruptedException {
        Connection connection = free.poll(2, TimeUnit.SECONDS);
        if (connection == null) throw new SQLTransientConnectionException("Pula pełna od 2 sekund");
        try {
            if (!connection.isValid(1)) connection = DriverManager.getConnection(url);
            connection.setAutoCommit(false);
            T result = work.run(connection);
            connection.commit();
            return result;
        } catch (SQLException | RuntimeException e) {
            if (connection.isValid(1)) connection.rollback();
            throw e;
        } finally {
            if (connection.isValid(1)) connection.setAutoCommit(true);
            free.add(connection);
        }
    }

    @Override
    public void close() throws SQLException {
        for (Connection connection : free) connection.close();
    }
}

`, `try (Pool pool = new Pool("jdbc:h2:mem:sklep;LOCK_TIMEOUT=10000", 3)) {
    pool.with(connection -> run(connection, "CREATE TABLE konta (saldo INT CHECK (saldo >= 0)); INSERT INTO konta VALUES (100)"));
    try (ExecutorService workers = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 50; i++) workers.submit(() -> pool.with(connection -> run(connection, "UPDATE konta SET saldo = saldo + 1")));
    }
    try {
        pool.with(connection -> {
            run(connection, "UPDATE konta SET saldo = saldo + 1000");
            return run(connection, "UPDATE konta SET saldo = -1"); // CHECK odrzuci, całość cofnięta
        });
    } catch (SQLException e) {
        System.out.println("cofnięte, kod " + e.getSQLState());
    }
    System.out.println("saldo: " + pool.with(connection -> one(connection, "SELECT saldo FROM konta")) + ", wolne: " + pool.free.size()); // 150, 3
}`, 'Exception', BQ) },
  },
  quiz: {
    1: Q('C', 'Czym jest Connection?', ['Tabelą w pamięci', 'Wynikiem zapytania', 'Jedną otwartą rozmową z bazą', 'Plikiem, w którym baza trzyma dane'], 'Serwer pamięta tę rozmowę jako sesję, z loginem, schematem i transakcją.'),
    2: Q('D', 'Która metoda otwiera połączenie bez puli?', ['new Connection()', 'Connection.open()', 'Statement.connect()', 'DriverManager.getConnection()'], 'Connection to interfejs, więc nie da się go utworzyć przez new. Obiekt daje sterownik.'),
    3: Q('D', 'Z czego składa się adres JDBC?', ['Z loginu i hasła', 'Z nazwy tabeli i kolumny', 'Z wersji Javy', 'Z jdbc, rodzaju bazy i miejsca, gdzie jej szukać'], 'Np. jdbc:postgresql://serwer:5432/sklep albo jdbc:h2:mem:sklep.'),
    4: Q('C', 'Co znaczy mem w jdbc:h2:mem:sklep?', ['Pamięć podręczna na dysku', 'Nazwę tabeli', 'Baza żyje w pamięci programu', 'Baza zapamięta hasło na następny raz'], 'Dane nie trafiają na dysk i znikają razem z bazą.'),
    5: Q('A', 'Po co DB_CLOSE_DELAY=-1?', ['Żeby baza w pamięci przeżyła zamknięcie ostatniego połączenia', 'Żeby zamykała się szybciej', 'Żeby zapytania miały limit', 'Żeby połączenie zamknęło się samo po sekundzie'], 'Przydaje się, gdy każda metoda otwiera własne połączenie.'),
    6: Q('D', 'Czy baza H2 w pamięci wymaga loginu i hasła?', ['Tak, zawsze', 'Tak, sa i hasła admin', 'Tylko w testach', 'Nie, wystarczy sam adres'], 'Prawdziwa baza na serwerze zawsze powinna wymagać. Tu dane żyją tylko w Twoim programie.'),
    7: Q('B', 'Czemu otwarcie połączenia przez sieć jest drogie?', ['Pobiera całą bazę', 'Trzeba się połączyć, uzgodnić szyfrowanie i zalogować', 'Java kompiluje sterownik', 'Serwer musi najpierw posortować wszystkie tabele'], 'To kilka podróży tam i z powrotem, zanim wyślesz pierwsze zapytanie.'),
    8: Q('D', 'Czemu strona nie otwiera nowego połączenia na każde kliknięcie?', ['Bo SQL na to nie pozwala', 'Bo Java ma limit jednego', 'Bo kliknięcia by się pomieszały', 'Bo to wolne, a baza przyjmuje ograniczoną liczbę'], 'Przy dużym ruchu szybko skończyłyby się miejsca na serwerze.'),
    9: Q('D', 'Co rozwiązuje problem drogich połączeń?', ['Większy ekran', 'Więcej tabel', 'Częstsze restarty', 'Pula połączeń'], 'Trzyma kilka otwartych i wypożycza je na chwilę. W Spring Boot robi to HikariCP.'),
    10: Q('D', 'O czym mówi isClosed()?', ['Czy serwer działa', 'Czy tabela jest zamknięta', 'Czy skończyła się transakcja', 'Czy na tym obiekcie wywołano close()'], 'Zwykle nie pyta bazy. Do sprawdzania życia służy isValid().'),
    11: J('C', 'Co wypisze:', ['false false', 'true true', 'true false', 'Błąd przy drugim close()'], 'Połączenie jest zamknięte, więc nie jest już sprawne. Drugie close() nic nie robi i nie rzuca wyjątku.', 'connection.close();\nconnection.close();\nSystem.out.println(connection.isClosed() + " " + connection.isValid(1));'),
    12: J('D', 'Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'Otworzy się nowe połączenie', 'SQLException, połączenie zamknięte'], 'Polecenie żyje tylko razem z połączeniem, z którego powstało.', 'Statement statement = connection.createStatement();\nconnection.close();\nResultSet rows = statement.executeQuery("SELECT 1");\nrows.next();\nSystem.out.println(rows.getInt(1));', [], { ocz: 'BLAD 90007' }),
    13: J('A', 'Nowe połączenie. Co wypisze:', ['true', 'false', 'null', '0'], 'Domyślnie każde polecenie zatwierdza się samo.', 'System.out.println(connection.getAutoCommit());'),
    14: J('A', 'Dwa połączenia z tą samą bazą. Co wypisze:', ['false true', 'false false', 'true true', 'true false'], 'Ustawienie należy do jednego połączenia. Drugie zostaje przy domyślnym.', 'Connection a = DriverManager.getConnection("jdbc:h2:mem:x");\nConnection b = DriverManager.getConnection("jdbc:h2:mem:x");\na.setAutoCommit(false);\nSystem.out.println(a.getAutoCommit() + " " + b.getAutoCommit());'),
    15: J('B', 'Co się stanie?', ['Wypisze 0', 'SQLException, nie ma takiej tabeli', 'Wypisze null', 'Tabela skopiuje się do drugiego połączenia'], 'Tabelę tymczasową widzi tylko sesja, która ją utworzyła.', 'Connection a = DriverManager.getConnection("jdbc:h2:mem:y");\nConnection b = DriverManager.getConnection("jdbc:h2:mem:y");\na.createStatement().execute("CREATE TABLE zwykla (a INT)");\na.createStatement().execute("CREATE LOCAL TEMPORARY TABLE robocza (a INT)");\nResultSet rows = b.createStatement().executeQuery("SELECT COUNT(*) FROM robocza");\nrows.next();\nSystem.out.println(rows.getInt(1));', [], { ocz: 'BLAD 42S02' }),
    16: J('C', 'Bez commit(). Co wypisze:', ['1', 'Błąd', '0', 'null'], 'Zamknięcie w H2 cofnęło niezatwierdzony wiersz. Nie licz na to w każdej bazie, kończ transakcję sam.', 'Connection b = DriverManager.getConnection("jdbc:h2:mem:z");\nb.createStatement().execute("CREATE TABLE t (a INT)");\nConnection a = DriverManager.getConnection("jdbc:h2:mem:z");\na.setAutoCommit(false);\na.createStatement().executeUpdate("INSERT INTO t VALUES (1)");\na.close();\nResultSet rows = b.createStatement().executeQuery("SELECT COUNT(*) FROM t");\nrows.next();\nSystem.out.println(rows.getInt(1));'),
    17: J('A', 'Pula ma jedno połączenie. Co wypisze:', ['0', '1', '-1', 'Błąd'], 'close() oddało połączenie do puli, więc żadne nie jest zajęte.', 'var pool = org.h2.jdbcx.JdbcConnectionPool.create("jdbc:h2:mem:p", "sa", "");\npool.setMaxConnections(1);\ntry (Connection first = pool.getConnection()) {\n    first.isValid(1);\n}\nSystem.out.println(pool.getActiveConnections());\npool.dispose();'),
    18: J('A', 'Pula ma jedno połączenie i sekundę czekania. Co się stanie?', ['SQLException po sekundzie', 'Powstanie drugie połączenie', 'Obie zmienne dostaną to samo', 'Program będzie czekał bez końca'], 'Pierwsze nie zostało oddane, więc drugie nie ma skąd się wziąć.', 'var pool = org.h2.jdbcx.JdbcConnectionPool.create("jdbc:h2:mem:p2", "sa", "");\npool.setMaxConnections(1);\npool.setLoginTimeout(1);\nConnection first = pool.getConnection();\nConnection second = pool.getConnection();\nSystem.out.println(second.isValid(1));', [], { ocz: 'BLAD 08001' }),
    19: J('C', 'Pula H2 z jednym połączeniem. Co wypisze:', ['null', 'Błąd', 'Ala', 'puste miejsce'], 'To ta sama sesja na serwerze, więc zmienna przeciekła do następnej osoby.', 'var pool = org.h2.jdbcx.JdbcConnectionPool.create("jdbc:h2:mem:p3", "sa", "");\npool.setMaxConnections(1);\ntry (Connection first = pool.getConnection()) {\n    first.createStatement().execute("SET @kto = \'Ala\'");\n}\ntry (Connection second = pool.getConnection()) {\n    ResultSet rows = second.createStatement().executeQuery("SELECT @kto");\n    rows.next();\n    System.out.println(rows.getString(1));\n}'),
    20: J('D', 'Co wypisze:', ['PUBLIC', 'null', 'raporty', 'RAPORTY'], 'setSchema() zmienia miejsce, w którym baza szuka tabel. H2 zapisuje nazwy bez cudzysłowu wielkimi literami.', 'connection.createStatement().execute("CREATE SCHEMA raporty");\nconnection.setSchema("RAPORTY");\nSystem.out.println(connection.getSchema());'),
    21: J('A', 'Co się stanie?', ['SQLException, nie ma takiej tabeli', 'Wypisze 3', 'Wypisze 0', 'Wypisze null'], 'Baza szuka teraz w schemacie biuro, a tabela leży w PUBLIC. Pomoże PUBLIC.zakupy.', 'connection.createStatement().execute("CREATE SCHEMA biuro");\nconnection.setSchema("BIURO");\nResultSet rows = connection.createStatement().executeQuery("SELECT COUNT(*) FROM zakupy");\nrows.next();\nSystem.out.println(rows.getInt(1));', [tab('zakupy', 'id INT', [[1], [2], [3]])], { ocz: 'BLAD 42S02' }),
    22: J('B', 'Jedno połączenie i dwie osoby. Co wypisze:', ['2', '0', '1', 'Błąd'], 'Transakcja jest wspólna dla całego połączenia, więc rollback() cofnął wiersze obu osób.', 'connection.createStatement().execute("CREATE TABLE t (kto VARCHAR(10))");\nconnection.setAutoCommit(false);\nconnection.createStatement().executeUpdate("INSERT INTO t VALUES (\'Ala\')");\nconnection.createStatement().executeUpdate("INSERT INTO t VALUES (\'Olek\')");\nconnection.rollback();\nResultSet rows = connection.createStatement().executeQuery("SELECT COUNT(*) FROM t");\nrows.next();\nSystem.out.println(rows.getInt(1));'),
    23: J('C', 'Co się stanie?', ['Wypisze 1', 'Wypisze false', 'SQLException przy next()', 'Wynik przeczyta się z pamięci'], 'Wynik potrzebuje otwartego połączenia. Przepisz dane do listy, zanim je zamkniesz.', 'ResultSet rows = connection.createStatement().executeQuery("SELECT 1");\nconnection.close();\nSystem.out.println(rows.next());', [], { ocz: 'BLAD 90007' }),
    24: Q('D', 'Co robi close() na połączeniu z puli?', ['Zamyka serwer', 'Usuwa dane', 'Zatwierdza transakcję', 'Oddaje je, żeby ktoś inny mógł je wziąć'], 'Kod wygląda tak samo jak bez puli. Zmienia się tylko to, co dzieje się w środku.'),
    25: Q('B', 'Kod wziął połączenie z puli i nigdy go nie oddał. Co po czasie?', ['Pula sama je zabierze', 'Pula się wyczerpie i wszyscy czekają', 'Baza doda miejsce', 'Połączenie zmieni się w połączenie do odczytu'], 'Najpierw nic nie widać. Problem wychodzi, gdy wycieknie ostatnie wolne.'),
    26: Q('A', '„Connection is not available, request timed out after 30000ms”. Co to znaczy?', ['Przez 30 s nie zwolniło się żadne połączenie', 'Zły adres', 'Złe hasło', 'Zapytanie liczyło się dłużej niż 30 sekund'], 'Szukaj wycieku, długich transakcji albo wolnych zapytań, które trzymają pulę.'),
    27: Q('A', 'Strona wisi, pula pełna, a baza się nudzi. Najczęstszy powód?', ['Kod trzyma połączenia i czeka na coś innego', 'Za mało indeksów', 'Za duże tabele', 'Zbyt szybki procesor na serwerze bazy'], 'Np. pyta inny serwis w środku transakcji. Zapytaj go przed wzięciem połączenia.'),
    28: Q('D', 'Pula ma 10 połączeń. Ile osób może korzystać ze strony?', ['10', '20', '100', 'Setki, bo każda zajmuje połączenie na chwilę'], 'Przy 10 ms na żądanie dziesięć połączeń obsłuży około tysiąca żądań na sekundę.'),
    29: Q('C', 'Czy pula 200 będzie szybsza niż 10?', ['Tak, 20 razy', 'Tak, dwa razy', 'Zwykle nie, baza i tak liczy naraz tylko kilka zadań', 'Tak, bo każde zapytanie dostanie własny procesor'], 'Nadmiar walczy o procesor i dysk. Zacznij od małej puli i mierz.'),
    30: Q('B', '6 kopii aplikacji, każda z pulą 20, limit bazy 100. Co się stanie?', ['Nic', 'Część połączeń zostanie odrzucona', 'Baza zwiększy limit', 'Kopie podzielą się po równo bez błędów'], '6 × 20 to 120. Policz też wdrożenie, gdy przez chwilę działają stare i nowe kopie.'),
    31: Q('C', 'Ile czasu trzymać połączenie z puli?', ['Przez całą sesję klienta', 'Do końca dnia', 'Tylko na czas pracy z bazą', 'Do chwili, aż pula o nie poprosi'], 'Weź tuż przed zapytaniem i oddaj zaraz po przeczytaniu wierszy.'),
    32: Q('B', 'Czemu nie trzymać Connection w polu static?', ['Nie skompiluje się', 'Wszyscy mieszaliby na nim swoje transakcje', 'Zajmie dysk', 'Pole static nie może przechowywać obiektów'], 'Do tego jedno zerwanie sieci psuje całą aplikację aż do restartu.'),
    33: Q('B', 'Co może być wspólne dla całej aplikacji?', ['Connection', 'DataSource', 'ResultSet', 'Statement z ostatnim zapytaniem'], 'Rozdaje połączenia i jest przygotowane na wiele wątków.'),
    34: Q('C', 'Czym różni się isValid(2) od isClosed()?', ['Niczym', 'isValid jest szybsze', 'isValid pyta bazę, isClosed zagląda tylko do obiektu', 'isClosed działa wyłącznie z połączeniami z puli'], 'Po awarii sieci isClosed() może dalej mówić false.'),
    35: Q('A', 'Co oznacza 2 w isValid(2)?', ['Limit czekania w sekundach', 'Liczbę prób', 'Numer sesji', 'Dwa zapytania wysłane jedno po drugim'], 'Zero oznacza brak limitu, więc lepiej podać małą liczbę.'),
    36: Q('C', 'Pierwsze żądanie rano kończy się błędem, następne działają. Co podejrzewasz?', ['Zły SELECT', 'Brak tabeli', 'W nocy zerwano bezczynne połączenia', 'Rano serwer bazy ma inną strefę czasową'], 'Ustaw w puli czas życia krótszy niż limit zapory, np. max-lifetime.'),
    37: Q('C', 'Po co HikariCP wymienia działające połączenia co około 30 minut?', ['Żeby zmienić hasło', 'Dla porządku w logu', 'Zanim zerwie je serwer lub zapora', 'Żeby posortować je według liczby zapytań'], 'Wymiana odbywa się w tle, więc nikt nie trafi na martwe połączenie.'),
    38: Q('A', 'Co wykrywa leak-detection-threshold?', ['Połączenia trzymane zbyt długo', 'Wyciek danych osobowych', 'Brak indeksu', 'Zapytania, które zwracają za dużo wierszy'], 'W logu zobaczysz miejsce w kodzie, które wzięło połączenie.'),
    39: Q('D', 'Wątek wziął połączenie i potrzebuje drugiego z tej samej puli. Co grozi?', ['Nic', 'Szybszy zapis', 'Utrata tabeli', 'Wszyscy trzymają po jednym i czekają na drugie'], 'Przekaż to samo połączenie dalej albo użyj jednej transakcji.'),
    40: Q('D', 'W Springu REQUIRES_NEW w środku transakcji. Co z połączeniami?', ['Użyje tego samego', 'Zamknie pierwsze', 'Nie potrzebuje żadnego', 'Weźmie drugie, a pierwsze nadal trzyma'], 'Przy małej puli i dużym ruchu to droga do zakleszczenia puli.'),
    41: Q('A', 'Kto powinien zamknąć połączenie?', ['Ten, kto je otworzył lub wypożyczył', 'Zawsze baza', 'Użytkownik', 'Metoda, która użyła go jako ostatnia'], 'Metoda, która dostała Connection w parametrze, go nie zamyka.'),
    42: Q('B', 'Metoda save(Connection connection, …) robi w środku connection.close(). Co jest źle?', ['Nic', 'Zamyka cudze połączenie w trakcie transakcji', 'Za długa nazwa', 'close() trzeba by wywołać dwa razy'], 'Następny krok tej samej transakcji dostanie wyjątek.'),
    43: Q('A', 'Po co przekazywać to samo Connection do kilku metod?', ['Żeby działały w jednej transakcji', 'Żeby było szybciej pisać', 'Żeby każda miała własną sesję', 'Żeby każda metoda zatwierdzała osobno'], 'Transakcja jest przypisana do połączenia.'),
    44: Q('B', 'Czym jest sesja po stronie serwera?', ['Plikiem cookie', 'Pamięcią i ustawieniami jednego połączenia', 'Kopią tabel', 'Listą wszystkich zalogowanych klientów sklepu'], 'W PostgreSQL to osobny proces, więc tysiąc połączeń sporo kosztuje.'),
    45: Q('D', 'Które ustawienie dotyczy tylko jednego połączenia?', ['Nazwa tabeli', 'Klucz główny', 'Uprawnienia użytkownika', 'Strefa czasowa sesji'], 'Tabele i uprawnienia są wspólne, a ustawienia sesji prywatne.'),
    46: Q('A', 'Ustawiono strefę czasową na połączeniu z puli i go oddano. Co grozi?', ['Następna osoba dostanie cudzą strefę', 'Pula się zamknie', 'Baza zmieni zegar', 'Wszystkie daty w tabelach zostaną przeliczone'], 'Przywróć ustawienie albo podaj je w konfiguracji całej puli.'),
    47: Q('D', 'Co robi connection.setReadOnly(true)?', ['Zawsze blokuje zapis', 'Zmienia prawa użytkownika', 'Ukrywa tabele', 'Daje sterownikowi wskazówkę, że będą tylko odczyty'], 'PostgreSQL odrzuci zapis, a H2 zignoruje prośbę. Pewną ochronę dają uprawnienia.'),
    48: Q('A', 'Jak pewnie uniemożliwić raportom zmianę danych?', ['Osobny użytkownik z samym SELECT', 'Komentarz w kodzie', 'setReadOnly(true)', 'Prośba w dokumentacji i przegląd kodu'], 'Baza odmówi niezależnie od błędów w programie.'),
    49: Q('A', 'Czy metoda ma łączyć się jako administrator bazy?', ['Nie, wystarczy konto z potrzebnymi prawami', 'Tak, będzie prościej', 'Tak, dla szybkości', 'Tak, ale tylko w godzinach nocnych'], 'Gdy ktoś przejmie aplikację, zrobi tylko to, na co pozwala jej konto.'),
    50: Q('A', 'Skąd aplikacja powinna brać hasło do bazy?', ['Ze zmiennej lub sejfu haseł', 'Z kodu', 'Z adresu w logu', 'Z pliku README w repozytorium'], 'Hasło w kodzie widzi każdy, kto ma dostęp do repozytorium i jego historii.'),
    51: Q('D', 'Zmieniono hasło w bazie, a aplikacja działa. Czemu i do kiedy?', ['Hasło się nie zmieniło', 'Na zawsze', 'Do pierwszego SELECT', 'Otwarte połączenia zostają, nowe się nie zalogują'], 'Kłopot wyjdzie, gdy pula zacznie wymieniać połączenia. Zmień hasło w obu miejscach.'),
    52: Q('D', 'Ustawiasz connection-timeout w HikariCP. Czego dotyczy?', ['Czasu SELECT', 'Długości transakcji', 'Czasu sesji klienta', 'Czekania na wolne połączenie z puli'], 'Czas zapytania ogranicza osobne ustawienie, np. setQueryTimeout.'),
    53: Q('C', 'Czemu lepiej czekać na połączenie 3 sekundy niż 30?', ['Baza tego wymaga', '30 nie działa', 'Klient szybko dostanie odpowiedź, a kolejka nie urośnie', 'Bo po trzech sekundach pula dodaje połączenie'], 'Długie czekanie zajmuje wątki i potrafi zatrzymać całą aplikację.'),
    54: Q('D', 'Ile zapytań naraz obsłuży jedno Connection?', ['Tyle, ile ma wątków', 'Dziesięć', 'Bez ograniczeń', 'Jedno po drugim'], 'To jedna rozmowa. Równoległość daje kilka połączeń.'),
    55: Q('C', 'Dwa wątki używają naraz jednego Connection. Co się może stać?', ['Będzie dwa razy szybciej', 'Nic', 'Pomieszają się transakcje i wyniki', 'Sterownik otworzy po cichu drugie połączenie'], 'Każdy wątek bierze własne połączenie z puli.'),
    56: Q('B', 'Która praca nie powinna trzymać połączenia?', ['INSERT zamówienia', 'Wysyłanie e-maila', 'SELECT klienta', 'UPDATE stanu magazynu'], 'Serwer poczty odpowiada setki milisekund. Zrób to po oddaniu połączenia.'),
    57: Q('B', 'Raport trwa 10 minut i zajmuje pulę strony. Co zrobić?', ['Zwiększyć pulę do 500', 'Dać raportom osobną, małą pulę', 'Zabronić raportów', 'Dzielić każdy raport na tysiąc połączeń'], 'Długie zadania nie zabiorą wtedy miejsca krótkim.'),
    58: Q('D', 'Pula minimalna 10 i maksymalna 10. Co to daje?', ['Brak połączeń', 'Wolniejszy start zapytań', 'Połączenia tylko nocą', 'Stałą liczbę gotowych połączeń'], 'HikariCP zaleca stały rozmiar: nie płacisz za otwieranie w godzinie szczytu.'),
    59: Q('C', 'Czym jest PgBouncer?', ['Kopią zapasową', 'Rodzajem indeksu', 'Pośrednikiem, który dzieli kilka połączeń na wiele aplikacji', 'Graficznym programem do pisania zapytań SQL'], 'Przydaje się, gdy małych aplikacji są dziesiątki, a baza ma niski limit.'),
    60: Q('B', 'Funkcja w chmurze startuje 500 razy naraz i każda się łączy. Co ucierpi?', ['Kod Javy', 'Limit połączeń bazy', 'Kolejność kolumn', 'Nazwy tabel, bo muszą być unikalne'], 'Potrzebny jest pośrednik, np. RDS Proxy albo PgBouncer.'),
    61: Q('B', 'Co sprawdzisz, gdy pula jest pełna?', ['Rozmiar okna', 'Kto i jak długo trzyma połączenia', 'Kolory wykresu', 'Czy nazwa puli ma polskie znaki'], 'W PostgreSQL pg_stat_activity pokaże też sesje „idle in transaction”.'),
    62: Q('D', '„idle in transaction” przy 8 z 10 połączeń. Co to znaczy?', ['Baza jest wyłączona', 'Wszystko w porządku', 'Trwa kopia', 'Kod zaczął transakcje i nic nie robi'], 'Czeka na inny serwis albo zapomniał o commit().'),
    63: Q('C', 'Jak ograniczyć szkody po zapomnianej transakcji?', ['Restart co godzinę', 'Usunąć transakcje', 'idle_in_transaction_session_timeout', 'Ustawić pulę na jedno połączenie'], 'PostgreSQL sam przerwie taką sesję. Ale przyczynę i tak popraw w kodzie.'),
    64: Q('C', 'Aplikacja się zamyka. Co z pulą?', ['Nic', 'Skasować ręcznie na serwerze', 'Zamknąć ją, Spring robi to sam', 'Zostawić otwartą dla następnej wersji'], 'Inaczej serwer jeszcze przez chwilę trzyma stare sesje i miejsca.'),
    65: Q('D', 'Co robi connection.unwrap(PGConnection.class)?', ['Zamyka połączenie', 'Rozpakowuje archiwum', 'Kopiuje sesję', 'Sięga po obiekt sterownika pod opakowaniem puli'], 'Potrzebne rzadko, np. do szybkiego wczytywania przez COPY.'),
    66: Q('B', 'Co oznacza getTransactionIsolation() równe 2 w JDBC?', ['Dwie transakcje', 'READ COMMITTED', 'Dwa połączenia', 'Dwie sekundy czekania na blokadę'], 'To stała TRANSACTION_READ_COMMITTED, domyślna w większości baz.'),
    67: Q('A', 'Zmieniasz poziom izolacji na połączeniu z puli. Co potem?', ['Przywróć poprzedni w finally', 'Nic', 'Zamknij pulę', 'Ustaw ten sam poziom we wszystkich tabelach'], 'Dobre pule przywrócą go same, ale własny kod niech nie zostawia śladów.'),
    68: Q('C', 'Co powie getMetaData().getURL() na połączeniu z puli?', ['Nic', 'Adres puli', 'Adres bazy', 'Adres strony, z której przyszło żądanie'], 'Przydaje się, gdy podejrzewasz, że aplikacja rozmawia z inną bazą, niż myślisz.'),
    69: Q('C', 'Test zostawia otwarte połączenie do bazy w pamięci. Skutek?', ['Test nie przejdzie', 'Baza trafi na dysk', 'Baza żyje dalej, razem ze starymi danymi', 'Następny test nie będzie mógł się połączyć'], 'Ostatnie połączenie trzyma bazę przy życiu. Zamykaj je po każdym teście.'),
    70: Q('B', 'Jak dać każdemu testowi świeżą bazę H2?', ['Wspólna nazwa', 'Losowa nazwa w adresie', 'DROP DATABASE w main', 'Jedno połączenie w polu static'], 'Np. jdbc:h2:mem: i UUID. Testy mogą wtedy działać równolegle.'),
    71: Q('D', 'Co oznacza try (Connection c = pool.getConnection()) po wyjątku w środku?', ['Połączenie wycieknie', 'Pula się zamknie', 'Wyjątek zniknie', 'Połączenie i tak wróci do puli'], 'Blok try wywołuje close() zawsze, a dopiero potem wyjątek leci dalej.'),
    72: Q('D', 'Pula oddaje połączenie z trwającą transakcją poprzednika. Co robi porządna pula?', ['Zatwierdza ją', 'Zostawia', 'Pyta użytkownika', 'Cofa ją przy oddaniu'], 'HikariCP robi rollback, gdy autocommit był wyłączony i są niezatwierdzone zmiany.'),
    73: Q('A', 'Pobierasz połączenie w pętli po 1000 elementów. Jak lepiej?', ['Jedno przed pętlą', 'Tysiąc naraz', 'Nowe w każdej linii', 'Co drugie połączenie zostawiać otwarte'], 'O ile pętla jest krótka i nie czeka na nic poza bazą.'),
    74: Q('B', 'Na jakiej liczbie kopii i jakiej puli zmieści się limit 100, z zapasem na wdrożenie?', ['10 kopii po 10', '4 kopie po 10', '5 kopii po 20', '20 kopii po 5, bo pule są małe'], 'Przy wdrożeniu działa przez chwilę 8 kopii, czyli 80 połączeń. Reszta zostaje dla narzędzi.'),
    75: Q('A', 'Czego nie znajdziesz w DataSource?', ['Metody next()', 'Metody getConnection()', 'Puli w środku', 'Ustawień z adresem i loginem'], 'next() ma ResultSet. DataSource tylko rozdaje połączenia.'),
    76: Q('B', 'Czemu aplikacja prosi o DataSource, a nie o adres?', ['Bo jest krócej', 'Kod nie musi wiedzieć, skąd biorą się połączenia', 'Bo adres jest tajny dla Javy', 'Bo DataSource sam pisze zapytania SQL'], 'W teście podasz inne źródło, a na serwerze pulę.'),
    77: Q('B', 'Zapytanie trwa 5 ms, a żądanie trzyma połączenie 500 ms. Co sprawdzisz?', ['Indeksy', 'Co kod robi między pobraniem a oddaniem', 'Wersję sterownika', 'Czy tabela ma więcej niż dziesięć kolumn'], 'Często to pętla zapytań, liczenie w Javie albo wywołanie innego serwisu.'),
    78: Q('D', 'Spring Boot: spring.jpa.open-in-view=true. Co z połączeniem?', ['Nie jest potrzebne', 'Zamyka się przed zapytaniem', 'Zmienia bazę', 'Może być trzymane aż do wysłania odpowiedzi'], 'Przy wolnych klientach pula się kończy. W API zwykle ustawia się false.'),
    79: Q('C', 'Co jest tańsze dla bazy w sieci?', ['10 połączeń po jednym zapytaniu', 'Nowe połączenie na każdy wiersz', '1 połączenie i 10 zapytań', '10 połączeń otwartych i nigdy nieużytych'], 'Za powitanie, szyfrowanie i logowanie płacisz tylko raz.'),
    80: Q('C', 'Serwer bazy zrestartowano. Co stanie się z połączeniami w puli?', ['Odżyją same', 'Zamienią się w nowe tabele', 'Są martwe, pula musi je wymienić', 'Będą działać, ale tylko do odczytu'], 'Kilka pierwszych żądań może się nie udać. Pomaga sprawdzanie przed wypożyczeniem.'),
    81: Q('A', 'Jakie zapytanie najtaniej sprawdza, czy baza żyje?', ['SELECT 1', 'SELECT * FROM zamowienia', 'SELECT COUNT(*) z największej tabeli', 'UPDATE wszystkich wierszy na te same wartości'], 'isValid() robi podobną rzecz za Ciebie.'),
    82: Q('A', 'Aplikacja ma pokazać stan zdrowia. Co sprawdzić dla bazy?', ['Czy da się wziąć połączenie i zadać proste pytanie', 'Liczbę tabel', 'Datę instalacji', 'Czy w puli nie ma ani jednego połączenia'], 'Tak działa wskaźnik db w Spring Boot Actuator.'),
    83: Q('A', 'Które metryki puli warto oglądać?', ['Zajęte, wolne i czekające', 'Kolor i rozmiar', 'Liczbę kolumn', 'Długość adresu JDBC i nazwę sterownika'], 'Czekający większe od zera przez dłuższy czas to sygnał alarmowy.'),
    84: Q('B', 'Zajęte 10, wolne 0, czeka 0. Czy to awaria?', ['Tak', 'Jeszcze nie, ale nie ma zapasu', 'Tak, wyciek na pewno', 'Nie, dziesięć zajętych to zawsze ideał'], 'Patrz, jak długo trwa ten stan i czy pojawia się kolejka.'),
    85: Q('B', 'Kto pierwszy powinien mieć limit czasu?', ['Tylko baza', 'Każdy etap: czekanie na pulę, łączenie, zapytanie', 'Tylko przeglądarka', 'Nikt, bo limity powodują błędy'], 'Bez limitu jedno zawieszenie zatrzymuje kolejne części systemu.'),
    86: Q('B', 'Jak uniknąć wycieku w metodzie z trzema miejscami return?', ['close() przed każdym return', 'try z połączeniem w nawiasie', 'Jeden komentarz', 'Wywołać close() w metodzie, która jest wyżej'], 'Przed return łatwo o czymś zapomnieć, a wyjątek i tak ominie close().'),
    87: Q('B', 'Do czego służy setNetworkTimeout()?', ['Do liczenia zapytań', 'Do ograniczenia czekania na odpowiedź serwera', 'Do zmiany portu', 'Do ustawienia godziny zamknięcia puli'], 'Chroni przed zerwaną siecią, gdy odpowiedź nigdy nie przyjdzie.'),
    88: Q('C', 'Czy commit() działa przy włączonym autocommit?', ['Tak, zatwierdza podwójnie', 'Zamyka połączenie', 'Nie ma czego zatwierdzać, a część sterowników zgłosi błąd', 'Cofa ostatnie polecenie zapisane automatycznie'], 'H2 milczy, a PostgreSQL rzuca wyjątek. Najpierw setAutoCommit(false).'),
    89: Q('C', 'Zagnieżdżasz dwie metody i każda bierze własne połączenie. Co z transakcją?', ['Jest wspólna', 'Znika', 'Są dwie niezależne', 'Druga dziedziczy zmiany z pierwszej'], 'Cofnięcie jednej nie cofnie drugiej. Przekaż to samo połączenie.'),
    90: Q('B', 'Skąd Spring wie, że dwa repozytoria mają użyć jednego połączenia?', ['Z nazwy klasy', 'Przypina je do wątku na czas transakcji', 'Z adresu', 'Pula daje zawsze to samo połączenie'], 'Dlatego w nowym wątku transakcja już nie działa.'),
    91: Q('C', 'Rekrutacja: „po co pula połączeń?”', ['Żeby mieć kopię danych', 'Żeby nie pisać SQL', 'Otwieranie jest drogie, a liczba połączeń ograniczona', 'Żeby każdy użytkownik miał własne połączenie'], 'Dodaj, że close() oddaje połączenie, i wspomnij o limicie czekania.'),
    92: Q('A', 'Rekrutacja: „jak dobrać wielkość puli?”', ['Zacząć od małej, około 10, i mierzyć', 'Tyle, ilu użytkowników', 'Jak największą', 'Zawsze tyle, ile pozwala serwer bazy'], 'Policz też wszystkie kopie aplikacji i limit bazy.'),
    93: Q('B', 'Rekrutacja: „czy Connection jest bezpieczne dla wielu wątków?”', ['Tak, zawsze', 'Traktuj je jako rzecz jednego wątku naraz', 'Tak, w puli', 'Tak, jeśli wątki tylko czytają dane'], 'Sterownik może się bronić, ale transakcja i tak będzie wspólna.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['isClosed() wykrywa awarię serwera', 'Drugie close() nie szkodzi', 'Sesja ma własne ustawienia', 'Pula oddaje używane połączenia'], 'Do tego służy isValid(). isClosed() zna tylko Twoje własne zamknięcie.'),
    95: Q('B', 'Po wdrożeniu co godzinę trzeba restartować aplikację. Pierwszy trop?', ['Brak klucza głównego', 'Wyciek połączeń', 'Za krótkie hasło', 'Zbyt mała liczba tabel w bazie'], 'Restart opróżnia pulę, więc pomaga na chwilę. Włącz wykrywanie wycieków.'),
    96: Q('C', 'Pula 10, każde żądanie trzyma połączenie 200 ms. Ile żądań na sekundę?', ['10', '2000', '50', '200, bo tyle milisekund'], 'Jedno połączenie obsłuży 5 na sekundę, a dziesięć razem 50. Skróć trzymanie do 20 ms, a będzie 500.'),
    97: Q('D', 'Zapytanie wykonuje się w bazie 2 ms, a klient czeka 3 s. Gdzie szukać?', ['W indeksach', 'W sterowniku', 'W nazwach kolumn', 'W kolejce do puli'], 'Porównaj czas oczekiwania na połączenie z czasem zapytania.'),
    98: Q('A', 'Ułóż bezpieczną pracę z pulą.', ['Weź, zapytaj, przepisz dane, oddaj', 'Weź, oddaj, zapytaj', 'Weź, zapytaj, wyślij e-mail, oddaj', 'Zapytaj, weź, przepisz dane, oddaj'], 'Wszystko poza bazą zostaw przed pobraniem albo po oddaniu.'),
    99: Q('C', 'Nowa osoba w zespole chce zwiększyć pulę z 10 do 100, bo „strona wolno działa”. Co proponujesz?', ['Zgodę', '1000', 'Najpierw zmierzyć, kto i jak długo trzyma połączenia', 'Zmniejszyć liczbę tabel, a pulę zostawić'], 'Często winna jest jedna metoda, a większa pula tylko opóźni awarię.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Jedno połączenie wystarczy każdej stronie', 'Połączeń nie trzeba zamykać', 'Im większa pula, tym lepiej', 'Pożycz połączenie na krótko i zawsze je oddaj'], 'Reszta, czyli wymiana, sprawdzanie i kolejka, to praca puli.'),
  },
  grafiki: [
    { plik: 'q-stany', pytania: [10, 11, 34], svg: ['tabele', { title: 'Co mówią isClosed() i isValid()?',
      alt: 'Po otwarciu isClosed false i isValid true. Po awarii serwera isClosed nadal false, a isValid false. Po close isClosed true i isValid false.',
      tables: [{ name: 'to samo połączenie', cols: ['sytuacja', 'isClosed()', 'isValid(2)'], rows: [['otwarte, serwer działa', 'false', 'true'], ['serwer padł', 'zwykle false', 'false'], ['po close()', 'true', 'false']], cell: { '0,2': 'ok', '1,1': 'no', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok' } }], note: 'W środkowym wierszu isClosed() wprowadza w błąd.' }] },
    { plik: 'q-trzymanie', pytania: [27, 56, 77], svg: ['udzialy', { title: 'Na co idzie czas z połączeniem w ręku? Jedno wolne żądanie',
      alt: 'Zapytanie do bazy to 2 procent czasu, liczenie w Javie 8 procent, a czekanie na inny serwis 90 procent.',
      rows: [['czekanie na inny serwis', 90], ['liczenie w Javie', 8], ['zapytanie do bazy', 2]], note: 'Przykład. Połączenie potrzebne jest tylko przez 2% czasu.' }] },
    { plik: 'q-limit', pytania: [30, 74, 92], svg: ['tabele', { title: 'Czy zmieścimy się w limicie 100 połączeń?',
      alt: 'Cztery kopie po 10 to 40, przy wdrożeniu 80. Pięć kopii po 20 to 100, przy wdrożeniu 200.',
      tables: [{ name: 'kopie × pula', cols: ['kopie', 'pula', 'na co dzień', 'przy wdrożeniu'], rows: [['4', '10', '40', '80'], ['5', '20', '100', '200'], ['6', '20', '120', '240']], cell: { '0,2': 'ok', '0,3': 'ok', '1,2': 'host', '1,3': 'no', '2,2': 'no', '2,3': 'no' } }], note: 'Przy wdrożeniu przez chwilę działają stare i nowe kopie naraz.' }] },
    { plik: 'q-dwa', pytania: [39, 40, 89], svg: ['tabele', { title: 'Pula ma dwa połączenia, a każde zadanie chce dwóch',
      alt: 'Zadanie A ma pierwsze połączenie, B drugie, oba czekają na kolejne. Gdy użyją tego, które mają, oba kończą.',
      tables: [{ name: 'drugie z puli', cols: ['zadanie', 'ma', 'czeka na'], rows: [['A', 'p1', 'wolne'], ['B', 'p2', 'wolne']], cell: { '0,2': 'no', '1,2': 'no' }, tone: 'no' }, { name: 'to samo dalej', cols: ['zadanie', 'ma', 'wynik'], rows: [['A', 'p1', 'gotowe'], ['B', 'p2', 'gotowe']], cell: { '0,2': 'ok', '1,2': 'ok' }, tone: 'ok' }], arrow: 'popraw', note: 'Po lewej nikt nie odda swojego, dopóki nie dostanie drugiego.' }] },
    { plik: 'q-wyciek', pytania: [25, 38, 95], svg: ['tabele', { title: 'Wyciek: jedna metoda zapomina oddać połączenie',
      alt: 'Po starcie wolnych jest 10. Każde użycie wadliwej metody zabiera jedno na stałe, aż wolnych jest zero i wszyscy czekają.',
      tables: [{ name: 'pula 10', cols: ['wydrukowanych faktur', 'wolne', 'strona'], rows: [['0', '10', 'działa'], ['7', '3', 'działa'], ['9', '1', 'zwalnia'], ['10', '0', 'wisi']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'host', '3,2': 'no', '3,1': 'no' } }], note: 'Restart przywraca 10 wolnych i licznik rusza od nowa.' }] },
  ],
};
