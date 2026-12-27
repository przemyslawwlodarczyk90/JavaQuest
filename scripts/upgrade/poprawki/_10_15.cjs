// 10/15 DataSource: jeden interfejs, wiele zrodel polaczen; podmiana w tescie, dekoratory, kto zamyka pule, transakcja, odczyt z kopii, Spring
const { A, J, Q, QUERY } = require('./_10_wspolne.cjs');
const IMP = ['java.sql.*', 'javax.sql.DataSource'];
const HIK = 'com.zaxxer.hikari.HikariDataSource';
const H2D = 'org.h2.jdbcx.JdbcDataSource';
const CON = 'java.util.concurrent.';
const BASE_IMP = ['java.io.PrintWriter', 'java.util.logging.Logger'];
const H2S = `static DataSource h2(String name) { // gotowa klasa ze sterownika H2, bez puli
    JdbcDataSource source = new JdbcDataSource();
    source.setURL("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    return source;
}

`;
const POOL = `static HikariDataSource pool(String name, int size) {
    HikariDataSource pool = new HikariDataSource();
    pool.setJdbcUrl("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    pool.setMaximumPoolSize(size);
    return pool;
}

`;
const BASE = `static abstract class BaseDataSource implements DataSource { // rzadko używane metody w jednym miejscu
    public Connection getConnection(String user, String password) throws SQLException {
        throw new SQLFeatureNotSupportedException("użyj getConnection()");
    }

    public PrintWriter getLogWriter() {
        return null;
    }

    public void setLogWriter(PrintWriter out) {
    }

    public void setLoginTimeout(int seconds) {
    }

    public int getLoginTimeout() {
        return 0;
    }

    public Logger getParentLogger() throws SQLFeatureNotSupportedException {
        throw new SQLFeatureNotSupportedException();
    }

    public <T> T unwrap(Class<T> type) throws SQLException {
        throw new SQLException("to nie jest opakowanie na " + type.getSimpleName());
    }

    public boolean isWrapperFor(Class<?> type) {
        return false;
    }
}

`;
const COUNTING = `static class CountingDataSource extends BaseDataSource {
    private final DataSource original;
    final AtomicInteger taken = new AtomicInteger();

    CountingDataSource(DataSource original) {
        this.original = original;
    }

    public Connection getConnection() throws SQLException {
        taken.incrementAndGet();
        return original.getConnection();
    }
}

`;
const PD = `record PersonDao(DataSource source) {
    void insert(String name) throws SQLException {
        try (Connection connection = source.getConnection()) {
            run(connection, "INSERT INTO osoby VALUES (?)", name);
        }
    }

    List<String> findAll() throws SQLException {
        try (Connection connection = source.getConnection()) {
            return query(connection, "SELECT imie FROM osoby ORDER BY imie", row -> row.getString(1));
        }
    }
}

static void createTable(DataSource source) throws SQLException {
    try (Connection connection = source.getConnection()) {
        run(connection, "CREATE TABLE IF NOT EXISTS osoby (imie VARCHAR(20))");
    }
}

`;
const X = (klocki, body, importy = []) => A(klocki, body, 'Exception', [...new Set([...IMP, ...importy])]);
const ATOM = CON + 'atomic.AtomicInteger';
const DSJ = name => `var source = new org.h2.jdbcx.JdbcDataSource();
source.setURL("jdbc:h2:mem:${name};DB_CLOSE_DELAY=-1");
`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'DAO nie musi wiedzieć, czy połączenie pochodzi z puli, z testu czy ze zwykłego `DriverManager`. Wystarczy, że zna interfejs `DataSource`. Dzięki temu źródło podmienisz bez zmiany DAO.' },
    { naglowek: 'Czym jest DataSource', tekst: '`javax.sql.DataSource` to interfejs z Javy: „umiem dać połączenie”. Najważniejsza metoda to `getConnection()`.\n\nPula HikariCP, sterowniki baz i Spring używają właśnie jego. To wspólny język dla źródeł połączeń.' },
    { naglowek: 'DataSource jak automat z napojami', nowyNaglowek: 'Jak gniazdko w ścianie', tekst: 'Lampka ma wtyczkę i nie pyta, czy prąd daje elektrownia, czy generator. Liczy się kształt gniazdka. DAO to lampka, `DataSource` to gniazdko, a za nim może stać pula albo baza testowa.' },
    { naglowek: 'DriverManager kontra DataSource', nowyNaglowek: 'Jeden interfejs, różne źródła', tekst: 'DAO widzi tylko lewą kolumnę:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Co może stać za DataSource?',
      alt: 'Za tym samym interfejsem może stać pula HikariCP na serwerze, prosta klasa sterownika w małym programie, baza H2 w teście albo atrapa, która zawsze zgłasza błąd.',
      tables: [{ name: 'new UserDao(DataSource)', cols: ['DAO woła', 'źródło', 'gdzie'], rows: [['getConnection()', 'HikariDataSource', 'serwer'], ['getConnection()', 'JdbcDataSource', 'mały program'], ['getConnection()', 'baza H2 w pamięci', 'test'], ['getConnection()', 'atrapa z wyjątkiem', 'test awarii']], cell: { '0,1': 'ok', '1,1': 'net', '2,1': 'net', '3,1': 'host' } }], note: 'Kod DAO jest w każdym wierszu taki sam.' }] } },
    { naglowek: 'Metoda przyjmująca DataSource jako parametr', nowyNaglowek: 'Praktyka: DAO z DataSource', tekst: 'Typ interfejsu w konstruktorze, zwykłe `try` w metodzie:', kod: `class UserDao {
    private final DataSource source;

    UserDao(DataSource source) {
        this.source = source;
    }

    long count() throws SQLException {
        try (Connection connection = source.getConnection();
             PreparedStatement statement = connection.prepareStatement("SELECT COUNT(*) FROM osoby");
             ResultSet row = statement.executeQuery()) {
            row.next();
            return row.getLong(1);
        }
    }
}` },
    { naglowek: 'Własna, minimalna implementacja DataSource', nowyNaglowek: 'Praktyka: składanie programu', tekst: 'Konkretną klasę zna tylko start programu. On też ją zamyka:', kod: `public static void main(String[] args) throws SQLException {
    try (HikariDataSource pool = new HikariDataSource(config)) {   // tu konkretny typ, bo ma close()
        UserDao users = new UserDao(pool);                         // tu już tylko DataSource
        System.out.println(users.count());
    }
}

// w teście, bez żadnej zmiany w UserDao
JdbcDataSource testSource = new JdbcDataSource();                  // klasa ze sterownika H2
testSource.setURL("jdbc:h2:mem:test;DB_CLOSE_DELAY=-1");
UserDao users = new UserDao(testSource);` },
    { naglowek: 'HikariDataSource jako podstawialna implementacja', nowyNaglowek: 'Opakowanie, które coś dodaje', tekst: 'Możesz owinąć jedno źródło w drugie, np. żeby liczyć wypożyczenia:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'DataSource w DataSource',
      alt: 'DAO prosi o połączenie źródło liczące. Ono dodaje jeden do licznika i pyta prawdziwą pulę, która łączy się z bazą. DAO nie wie o opakowaniu.',
      steps: [{ code: 'UserDao', lines: ['getConnection()'], tone: 'net' }, { code: 'liczące', lines: ['licznik + 1', 'i pyta dalej'], tone: 'host' }, { code: 'pula', lines: ['wydaje', 'połączenie'], tone: 'ok' }, { code: 'baza', lines: ['wykonuje SQL'], tone: 'net' }], note: 'To wzorzec dekorator: ten sam interfejs, dodatkowa praca.' }] } },
    { naglowek: 'Kontrakt interfejsu wymaga wszystkich metod', nowyNaglowek: 'DataSource nie ma close()', tekst: 'Interfejs daje połączenia, ale nie da się przez niego zamknąć puli. To celowe: DAO nie powinno zamykać czegoś, z czego korzystają inni.\n\nPulę zamyka ten, kto ją utworzył: metoda `main` albo Spring.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot tworzy `DataSource` sam na podstawie ustawień.\n- `new JdbcTemplate(dataSource)` i Hibernate przyjmują ten interfejs.\n- Testy: osadzona baza albo Testcontainers.\n- Serwery aplikacji podają `DataSource` pod nazwą, przez JNDI.' },
    { naglowek: 'Pułapka: zależność od konkretnej klasy zamiast interfejsu', nowyNaglowek: 'Pułapki', tekst: '- DAO przyjmuje `HikariDataSource`: test musi tworzyć całą pulę.\n- `DataSource` bez puli na serwerze: ten sam interfejs, a każde wywołanie loguje się od nowa.\n- DAO zamyka pulę i następne wywołanie wszystkich DAO kończy się błędem.\n- Dwa DAO biorą po jednym połączeniu i nie mają wspólnej transakcji.\n- Połączenie zapisane w polu zamiast `DataSource`.\n- `setReadOnly(true)` to w części baz tylko wskazówka.' },
    { naglowek: 'DAO związane z konkretną implementacją puli', nowyNaglowek: 'Źle: DAO zna pulę', tekst: 'Zmiana puli wymaga poprawek w każdym DAO:', kod: `class UserDao {
    private final HikariDataSource pool;

    long count() throws SQLException {
        …
        pool.close();        // DAO wyłączyło bazę całemu programowi
    }
}` },
    { naglowek: 'Poprawka: zależność od interfejsu DataSource', nowyNaglowek: 'Dobrze: DAO zna interfejs', tekst: 'Mniej możliwości to tutaj zaleta:', kod: `class UserDao {
    private final DataSource source;      // nie ma metody close(), więc nikt jej nie wywoła

    UserDao(DataSource source) {
        this.source = Objects.requireNonNull(source);   // brak wyjdzie na starcie
    }
}` },
    { naglowek: 'Kiedy pisać własną implementację DataSource', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Serwer: `HikariDataSource`, podany jako `DataSource`.\n- Mały program lub test: klasa ze sterownika, np. `JdbcDataSource` lub `PGSimpleDataSource`.\n- Liczenie, log, wybór bazy: własne opakowanie.\n- Własna pula: tylko do nauki.\n- Kroki jednej transakcji: podaj DAO gotowe `Connection`.' },
    { naglowek: 'Podsumowanie', tekst: 'DAO przyjmuje `DataSource`, a nie konkretną klasę. Start programu wybiera źródło, składa obiekty i zamyka pulę. Ten sam kod działa potem na serwerze i w teście.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Weź dwa połączenia z DriverManager i dwa z DataSource sterownika H2. Czy to te same obiekty?', hint: 'JdbcDataSource nie ma puli.', solution: X(H2S, `DataSource source = h2("z1");
try (Connection a = DriverManager.getConnection("jdbc:h2:mem:z1"); Connection b = DriverManager.getConnection("jdbc:h2:mem:z1");
     Connection c = source.getConnection(); Connection d = source.getConnection()) {
    System.out.println((a == b) + " " + (c == d)); // false false: DataSource nie musi oznaczać puli
}`, [H2D]) },
    2: { prompt: 'Napisz countRows(DataSource, tabela). Nazwę tabeli sprawdź z listą dozwolonych.', hint: 'Nazwy tabeli nie da się podać jako parametr ?.', solution: X(QUERY + H2S + `static final Set<String> TABLES = Set.of("osoby", "towary");

static long countRows(DataSource source, String table) throws SQLException {
    if (!TABLES.contains(table)) throw new IllegalArgumentException("Nieznana tabela: " + table);
    try (Connection connection = source.getConnection()) {
        return number(connection, "SELECT COUNT(*) FROM " + table);
    }
}

`, `DataSource source = h2("z2");
try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE osoby AS SELECT X AS nr FROM SYSTEM_RANGE(1, 3)");
}
System.out.println(countRows(source, "osoby"));
try {
    countRows(source, "osoby; DROP TABLE osoby");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, [H2D, 'java.util.Set']) },
    3: { prompt: 'Napisz własne, najprostsze DataSource na DriverManager. Rzadkie metody przenieś do klasy bazowej.', hint: 'Klasa bazowa, a w podklasie tylko getConnection().', solution: X(BASE + `static class DriverDataSource extends BaseDataSource {
    private final String url;

    DriverDataSource(String url) {
        this.url = url;
    }

    public Connection getConnection() throws SQLException {
        return DriverManager.getConnection(url);
    }
}

`, `DataSource source = new DriverDataSource("jdbc:h2:mem:z3");
try (Connection connection = source.getConnection()) {
    System.out.println("działa: " + connection.isValid(1));
}
try {
    source.getConnection("sa", "");
} catch (SQLFeatureNotSupportedException e) {
    System.out.println(e.getMessage()); // jasna odmowa zamiast null
}`, BASE_IMP) },
    4: { prompt: 'Przypisz pulę do zmiennej typu DataSource. Których metod już nie widać?', hint: 'Spróbuj wywołać close().', solution: X(POOL, `try (HikariDataSource pool = pool("z4", 2)) {
    DataSource source = pool; // bez rzutowania
    try (Connection connection = source.getConnection()) {
        System.out.println("klasa: " + source.getClass().getSimpleName() + ", połączenie działa: " + connection.isValid(1));
    }
    // source.close() się nie skompiluje: interfejs nie ma tej metody i DAO nie zamknie puli
}`, [HIK]) },
    5: { prompt: 'Uruchom ten sam PersonDao na puli i na zwykłym źródle.', hint: 'Lista dwóch DataSource.', solution: X(QUERY + H2S + POOL + PD, `try (HikariDataSource pool = pool("z5a", 2)) {
    for (DataSource source : List.of(pool, h2("z5b"))) {
        createTable(source);
        PersonDao people = new PersonDao(source);
        people.insert("Olek");
        people.insert("Anna");
        System.out.println(source.getClass().getSimpleName() + ": " + people.findAll());
    }
}`, [HIK, H2D]) },
    6: { prompt: 'Podłącz dwa różne źródła do tej samej bazy. Czy widzą te same dane?', hint: 'Ten sam adres H2.', solution: X(QUERY + H2S + POOL + PD, `try (HikariDataSource pool = pool("z6", 2)) {
    DataSource plain = h2("z6"); // ta sama baza, inna droga
    createTable(pool);
    new PersonDao(pool).insert("Anna");
    System.out.println(new PersonDao(plain).findAll()); // [Anna]: dane są w bazie, a nie w DataSource
}`, [HIK, H2D]) },
    7: { prompt: 'Zaloguj się innym użytkownikiem przez getConnection(login, hasło). Ma mieć tylko prawo odczytu.', hint: 'CREATE USER i GRANT SELECT.', solution: X(QUERY, `JdbcDataSource source = new JdbcDataSource();
source.setURL("jdbc:h2:mem:z7"); // DB_CLOSE_DELAY w adresie może ustawić tylko administrator
try (Connection admin = source.getConnection("sa", "")) { // otwarte do końca, więc baza nie zniknie
    run(admin, "CREATE TABLE osoby (imie VARCHAR(10))");
    run(admin, "CREATE USER raport PASSWORD 'czytam'");
    run(admin, "GRANT SELECT ON osoby TO raport");
    try (Connection reader = source.getConnection("raport", "czytam")) {
        System.out.println("odczyt: " + number(reader, "SELECT COUNT(*) FROM osoby"));
        run(reader, "INSERT INTO osoby VALUES ('Anna')");
    } catch (DataException e) {
        System.out.println("zapis zabroniony");
    }
}`, [H2D]) },
    8: { prompt: 'Przygotuj tabele przy starcie tak, by drugie uruchomienie nie było błędem.', hint: 'CREATE TABLE IF NOT EXISTS.', solution: X(QUERY + H2S + PD, `DataSource source = h2("z8");
for (int start = 1; start <= 2; start++) {
    createTable(source);
    System.out.println("start " + start + " w porządku");
}
// IF NOT EXISTS nie doda nowej kolumny do starej tabeli. Do zmian służą migracje`, [H2D]) },
    9: { prompt: 'Sprawdź w konstruktorze DAO, czy DataSource nie jest null. Pokaż, kiedy wyjdzie błąd.', hint: 'Objects.requireNonNull z opisem.', solution: X(`static class UserDao {
    private final DataSource source;

    UserDao(DataSource source) {
        this.source = Objects.requireNonNull(source, "UserDao potrzebuje DataSource");
    }
}

`, `try {
    new UserDao(null);
} catch (NullPointerException e) {
    System.out.println("przy starcie: " + e.getMessage()); // a nie przy pierwszym kliencie
}`, ['java.util.Objects']) },
    10: { prompt: 'Policz wypożyczenia opakowaniem na DataSource.', hint: 'Dodaj 1 i zapytaj oryginał.', solution: X(QUERY + H2S + BASE + COUNTING + PD, `CountingDataSource source = new CountingDataSource(h2("z10"));
createTable(source);
PersonDao people = new PersonDao(source); // DAO nie wie o liczeniu
people.insert("Anna");
people.findAll();
System.out.println("wypożyczeń " + source.taken.get()); // 3`, [H2D, ATOM, ...BASE_IMP]) },
    11: { prompt: 'Znajdź przez liczenie kłopot: strona pobiera klienta osobno dla każdego zamówienia. Popraw.', hint: 'Jedno zapytanie z JOIN.', solution: X(QUERY + H2S + BASE + COUNTING, `CountingDataSource source = new CountingDataSource(h2("z11"));
try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE klienci (nr INT, imie VARCHAR(10))");
    run(connection, "INSERT INTO klienci VALUES (1, 'Anna'), (2, 'Olek')");
    run(connection, "CREATE TABLE zamowienia (nr INT, klient INT)");
    run(connection, "INSERT INTO zamowienia SELECT X, 1 + MOD(X, 2) FROM SYSTEM_RANGE(1, 20)");
}
source.taken.set(0);
List<Integer> customers;
try (Connection connection = source.getConnection()) {
    customers = query(connection, "SELECT klient FROM zamowienia", row -> row.getInt(1));
}
for (int customer : customers) try (Connection connection = source.getConnection()) {
    query(connection, "SELECT imie FROM klienci WHERE nr = ?", row -> row.getString(1), customer);
}
System.out.println("osobno: " + source.taken.getAndSet(0)); // 21
try (Connection connection = source.getConnection()) {
    int rows = query(connection, "SELECT z.nr, k.imie FROM zamowienia z JOIN klienci k ON k.nr = z.klient", row -> row.getString(2)).size();
    System.out.println("razem: " + source.taken.get() + ", wierszy " + rows); // 1, 20
}`, [H2D, ATOM, ...BASE_IMP]) },
    12: { prompt: 'Zrób opakowanie, które ostrzega, gdy wypożyczenie trwało za długo.', hint: 'System.nanoTime() przed i po.', solution: X(H2S + BASE + `static class SlowWarningDataSource extends BaseDataSource {
    private final DataSource original;
    private final long limitMillis;

    SlowWarningDataSource(DataSource original, long limitMillis) {
        this.original = original;
        this.limitMillis = limitMillis;
    }

    public Connection getConnection() throws SQLException {
        long start = System.nanoTime();
        Connection connection = original.getConnection();
        long millis = (System.nanoTime() - start) / 1_000_000;
        if (millis > limitMillis) System.out.println("wolne wypożyczenie");
        return connection;
    }
}

`, `h2("z12").getConnection().close(); // rozgrzanie
DataSource slow = new BaseDataSource() {
    public Connection getConnection() throws SQLException {
        try {
            Thread.sleep(300);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return h2("z12").getConnection();
    }
};
new SlowWarningDataSource(slow, 200).getConnection().close();        // ostrzeżenie
new SlowWarningDataSource(h2("z12"), 200).getConnection().close();   // cisza
System.out.println("koniec");`, [H2D, ...BASE_IMP]) },
    13: { prompt: 'Zajrzyj pod opakowanie puli: użyj isWrapperFor i unwrap.', hint: 'Najpierw pytaj, potem rozpakowuj.', solution: X(H2S + POOL, `try (HikariDataSource pool = pool("z13", 1)) {
    for (DataSource source : List.of(pool, h2("z13"))) {
        if (source.isWrapperFor(HikariDataSource.class)) System.out.println("pula, najwyżej " + source.unwrap(HikariDataSource.class).getMaximumPoolSize());
        else System.out.println("to nie jest HikariCP");
    }
} // przydatne w narzędziach i pomiarach, a nie w DAO`, [HIK, H2D]) },
    14: { prompt: 'Zrób atrapę, która zawsze rzuca SQLException. Sprawdź nią zachowanie usługi.', hint: 'Bez bazy i bez czekania.', solution: X(BASE + `record HealthService(DataSource source) {
    String status() {
        try (Connection connection = source.getConnection()) {
            return "działa";
        } catch (SQLException e) {
            return "przerwa techniczna"; // szczegóły do logu, nie do klienta
        }
    }
}

`, `DataSource broken = new BaseDataSource() {
    public Connection getConnection() throws SQLException {
        throw new SQLException("baza nie odpowiada", "08001");
    }
};
System.out.println(new HealthService(broken).status());`, BASE_IMP) },
    15: { prompt: 'Wybierz źródło według ustawienia: pula dla serwera, zwykłe dla skryptu. Kto ma zamknąć pulę?', hint: 'DataSource nie ma close(), sprawdź AutoCloseable.', solution: X(H2S + POOL + `static DataSource create(boolean server) {
    return server ? pool("z15", 5) : h2("z15");
}

`, `for (boolean server : new boolean[]{true, false}) {
    DataSource source = create(server);
    try {
        source.getConnection().close();
        System.out.println(source.getClass().getSimpleName());
    } finally {
        if (source instanceof AutoCloseable closeable) { // zamyka ten, kto utworzył
            closeable.close();
            System.out.println("pula zamknięta");
        }
    }
}`, [HIK, H2D]) },
    16: { prompt: 'Sprawdź, czy setReadOnly(true) zatrzyma INSERT w H2. Jak naprawdę zabronić zapisu?', hint: 'W H2 to tylko wskazówka.', solution: X(QUERY + H2S, `DataSource source = h2("z16");
try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE osoby (imie VARCHAR(10))");
    connection.setReadOnly(true);
    try {
        System.out.println("H2 mimo to zapisało: " + run(connection, "INSERT INTO osoby VALUES ('Anna')"));
    } catch (DataException e) {
        System.out.println("zapis zatrzymany");
    }
}
// PostgreSQL odmówi zapisu w takiej transakcji. Pewna ochrona to konto z samym SELECT (zadanie 7)`, [H2D]) },
    17: { prompt: 'Podaj jedną pulę dwóm DAO. Sprawdź, że powstała tylko jedna pula i nic nie zostało zajęte.', hint: 'Stan z getHikariPoolMXBean().', solution: X(QUERY + POOL + PD + `record ProductDao(DataSource source) {
    long count() throws SQLException {
        try (Connection connection = source.getConnection()) {
            return number(connection, "SELECT COUNT(*) FROM towary");
        }
    }
}

`, `try (HikariDataSource pool = pool("z17", 1)) { // jedno połączenie wystarczy dla obu, po kolei
    createTable(pool);
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE towary (nazwa VARCHAR(10))");
    }
    PersonDao people = new PersonDao(pool);
    ProductDao products = new ProductDao(pool);
    people.insert("Anna");
    System.out.println(people.findAll() + ", towarów " + products.count() + ", zajęte " + pool.getHikariPoolMXBean().getActiveConnections());
}`, [HIK]) },
    18: { prompt: 'Zrób źródło, które zawodzi dwa pierwsze razy, i opakowanie ponawiające.', hint: 'Pętla z limitem prób i przerwą.', solution: X(H2S + BASE + `static class RetryingDataSource extends BaseDataSource {
    private final DataSource original;
    private final int attempts;

    RetryingDataSource(DataSource original, int attempts) {
        this.original = original;
        this.attempts = attempts;
    }

    public Connection getConnection() throws SQLException {
        for (int attempt = 1; ; attempt++) {
            try {
                return original.getConnection();
            } catch (SQLException e) {
                boolean temporary = e.getSQLState() != null && e.getSQLState().startsWith("08");
                if (!temporary || attempt == attempts) throw e;
                LockSupport.parkNanos(20_000_000L * attempt); // 20, 40, 60 ms
            }
        }
    }
}

`, `int[] calls = {0};
DataSource flaky = new BaseDataSource() {
    public Connection getConnection() throws SQLException {
        if (++calls[0] <= 2) throw new SQLException("chwilowa awaria", "08006");
        return h2("z18").getConnection();
    }
};
try (Connection connection = new RetryingDataSource(flaky, 4).getConnection()) {
    System.out.println("udało się za " + calls[0] + ". razem");
}
// ponawiamy samo wzięcie połączenia. Ponawianie całej transakcji to osobna, trudniejsza sprawa`, [H2D, CON + 'locks.LockSupport', ...BASE_IMP]) },
    19: { prompt: 'Napisz inTransaction(DataSource, praca). Zatwierdź po sukcesie, cofnij po wyjątku.', hint: 'Jedno połączenie na całą pracę.', solution: X(QUERY + H2S + PD + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T inTransaction(DataSource source, Work<T> work) throws SQLException {
    try (Connection connection = source.getConnection()) {
        connection.setAutoCommit(false);
        try {
            T result = work.run(connection);
            connection.commit();
            return result;
        } catch (SQLException | RuntimeException e) {
            connection.rollback();
            throw e;
        }
    }
}

`, `DataSource source = h2("z19");
createTable(source);
inTransaction(source, connection -> run(connection, "INSERT INTO osoby VALUES ('Anna')"));
try {
    inTransaction(source, connection -> {
        run(connection, "INSERT INTO osoby VALUES ('Olek')");
        throw new IllegalStateException("płatność odrzucona");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", w bazie " + new PersonDao(source).findAll()); // [Anna]
}`, [H2D]) },
    20: { prompt: 'Pokaż, że dwa DAO z DataSource nie mają wspólnej transakcji. Popraw przez podanie Connection.', hint: 'Awaria między dwoma krokami.', solution: X(QUERY + H2S + `static void step(Connection connection, String text) {
    run(connection, "INSERT INTO kroki VALUES (?)", text);
}

static void ownStep(DataSource source, String text) throws SQLException {
    try (Connection connection = source.getConnection()) {
        step(connection, text);
    }
}

`, `DataSource source = h2("z20");
try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE kroki (opis VARCHAR(20) UNIQUE)");
}
ownStep(source, "wypłata"); // od razu zatwierdzona
// tu awaria: wpłata się nie odbyła
try (Connection connection = source.getConnection()) {
    System.out.println("osobno zostało: " + number(connection, "SELECT COUNT(*) FROM kroki")); // 1
    connection.setAutoCommit(false);
    step(connection, "wypłata 2");
    connection.rollback(); // ta sama awaria, ale wspólne połączenie
    System.out.println("razem nadal: " + number(connection, "SELECT COUNT(*) FROM kroki")); // 1
}`, [H2D]) },
    21: { prompt: 'Napisz zestaw sprawdzeń DAO i uruchom go na dwóch źródłach z osobnymi bazami.', hint: 'Metoda check(DataSource).', solution: X(QUERY + H2S + POOL + PD + `static boolean check(DataSource source) throws SQLException {
    createTable(source);
    PersonDao people = new PersonDao(source);
    boolean emptyAtStart = people.findAll().isEmpty();
    people.insert("Olek");
    people.insert("Anna");
    return emptyAtStart && people.findAll().equals(List.of("Anna", "Olek"));
}

`, `try (HikariDataSource pool = pool("z21a", 1)) { // rozmiar 1 ujawni też brak close()
    System.out.println("pula: " + check(pool));
}
System.out.println("zwykłe: " + check(h2("z21b")));`, [HIK, H2D]) },
    22: { prompt: 'Połącz dwa opakowania: log i licznik. Czy kolejność ma znaczenie?', hint: 'Sprawdź, które widzi nieudaną próbę.', solution: X(H2S + BASE + COUNTING + `static class LimitedDataSource extends BaseDataSource {
    private final DataSource original;
    private int left;

    LimitedDataSource(DataSource original, int left) {
        this.original = original;
        this.left = left;
    }

    public Connection getConnection() throws SQLException {
        if (left-- <= 0) throw new SQLException("limit wyczerpany");
        return original.getConnection();
    }
}

`, `CountingDataSource outside = new CountingDataSource(new LimitedDataSource(h2("z22"), 2)); // licznik na zewnątrz
CountingDataSource inside = new CountingDataSource(h2("z22"));
DataSource limited = new LimitedDataSource(inside, 2);                                     // licznik w środku
for (DataSource source : List.of(outside, limited)) for (int i = 0; i < 3; i++) {
    try {
        source.getConnection().close();
    } catch (SQLException e) {
        // trzecia próba odrzucona
    }
}
System.out.println("na zewnątrz " + outside.taken.get() + ", w środku " + inside.taken.get()); // 3 i 2`, [H2D, ATOM, ...BASE_IMP]) },
    23: { prompt: 'Napisz isHealthy(DataSource) z krótkim limitem i bez rzucania wyjątku.', hint: 'isValid(1).', solution: X(H2S + BASE + `static boolean isHealthy(DataSource source) {
    try (Connection connection = source.getConnection()) {
        return connection.isValid(1);
    } catch (SQLException e) {
        return false;
    }
}

`, `DataSource broken = new BaseDataSource() {
    public Connection getConnection() throws SQLException {
        throw new SQLException("brak bazy", "08001");
    }
};
System.out.println(isHealthy(h2("z23")) + " " + isHealthy(broken)); // true false`, [H2D, ...BASE_IMP]) },
    24: { prompt: 'Porównaj czas 300 wypożyczeń z puli i ze zwykłego DataSource.', hint: 'Ten sam pomiar dla obu, po rozgrzaniu.', solution: X(H2S + POOL + `static long measure(DataSource source) throws SQLException {
    long time = 0;
    for (int round = 0; round < 5; round++) {
        long start = System.nanoTime();
        for (int i = 0; i < 300; i++) source.getConnection().close();
        time = System.nanoTime() - start; // liczy się ostatnia runda
    }
    return time;
}

`, `try (HikariDataSource pool = pool("z24", 2)) {
    System.out.println("pula szybsza: " + (measure(pool) < measure(h2("z24"))));
}
// sam interfejs DataSource niczego nie przyspiesza. Robi to pula, która za nim stoi`, [HIK, H2D]) },
    25: { prompt: 'Zrób źródło, które wybiera bazę: odczyt z kopii, zapis do głównej.', hint: 'Dwa pola i dwie jasno nazwane metody.', solution: X(QUERY + H2S + `record Databases(DataSource main, DataSource copy) {
    DataSource forWrite() {
        return main;
    }

    DataSource forReport() { // kopia bywa opóźniona
        return copy;
    }
}

`, `Databases databases = new Databases(h2("glowna"), h2("kopia"));
for (DataSource source : List.of(databases.main(), databases.copy())) try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE zamowienia (nr INT)");
}
try (Connection connection = databases.forWrite().getConnection()) {
    run(connection, "INSERT INTO zamowienia VALUES (1)");
}
try (Connection report = databases.forReport().getConnection(); Connection main = databases.main().getConnection()) {
    System.out.println("raport " + number(report, "SELECT COUNT(*) FROM zamowienia") + ", główna " + number(main, "SELECT COUNT(*) FROM zamowienia")); // 0 i 1: dane jeszcze nie dotarły
}`, [H2D]) },
    26: { prompt: 'Napisz przelew w usłudze, która zna DataSource, i DAO, które zna Connection.', hint: 'UPDATE z warunkiem saldo >= ?.', solution: X(QUERY + H2S + `record AccountDao(Connection connection) {
    boolean take(int account, int amount) {
        return run(connection, "UPDATE konta SET saldo = saldo - ? WHERE nr = ? AND saldo >= ?", amount, account, amount) == 1;
    }

    boolean give(int account, int amount) {
        return run(connection, "UPDATE konta SET saldo = saldo + ? WHERE nr = ?", amount, account) == 1;
    }
}

record TransferService(DataSource source) {
    boolean transfer(int from, int to, int amount) throws SQLException {
        try (Connection connection = source.getConnection()) {
            connection.setAutoCommit(false);
            AccountDao accounts = new AccountDao(connection);
            boolean done = accounts.take(from, amount) && accounts.give(to, amount);
            if (done) connection.commit();
            else connection.rollback();
            return done;
        }
    }
}

`, `DataSource source = h2("z26");
try (Connection connection = source.getConnection()) {
    run(connection, "CREATE TABLE konta (nr INT PRIMARY KEY, saldo INT)");
    run(connection, "INSERT INTO konta VALUES (1, 100), (2, 0)");
}
TransferService transfers = new TransferService(source);
System.out.println(transfers.transfer(1, 2, 30) + " " + transfers.transfer(1, 2, 500) + " " + transfers.transfer(1, 9, 10)); // true false false
try (Connection connection = source.getConnection()) {
    System.out.println(query(connection, "SELECT saldo FROM konta ORDER BY nr", row -> row.getInt(1))); // [70, 30]
}`, [H2D]) },
    27: { prompt: 'Daj każdemu testowi osobną bazę. Sprawdź, że testy sobie nie przeszkadzają.', hint: 'Losowa część nazwy z UUID.', solution: X(QUERY + PD + `static DataSource freshDatabase() {
    JdbcDataSource source = new JdbcDataSource();
    source.setURL("jdbc:h2:mem:test-" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1");
    return source;
}

`, `for (String name : List.of("Anna", "Olek")) {
    DataSource source = freshDatabase();
    createTable(source);
    PersonDao people = new PersonDao(source);
    people.insert(name);
    System.out.println(people.findAll()); // zawsze jedna osoba
}`, [H2D, 'java.util.UUID']) },
    28: { prompt: 'Sprawdź każde źródło tą samą listą warunków: nie null, otwarte, ma autocommit, drugie to inny obiekt.', hint: 'Takie sprawdzenie nazywa się testem kontraktu.', solution: X(H2S + POOL + `static List<String> problems(DataSource source) throws SQLException {
    List<String> problems = new ArrayList<>();
    try (Connection first = source.getConnection(); Connection second = source.getConnection()) {
        if (first == null || first.isClosed()) problems.add("połączenie zamknięte");
        if (first != null && !first.getAutoCommit()) problems.add("autocommit wyłączony");
        if (first == second) problems.add("to samo połączenie dla dwóch użytkowników");
    }
    return problems;
}

`, `try (HikariDataSource pool = pool("z28", 2)) {
    System.out.println("pula: " + problems(pool) + ", zwykłe: " + problems(h2("z28"))); // [] i []
}`, [HIK, H2D]) },
    29: { prompt: 'Zrób bezpiecznik: po 3 awariach z rzędu odmawiaj od razu, a po chwili spróbuj znowu.', hint: 'Licznik awarii i czas otwarcia.', solution: X(H2S + BASE + `static class CircuitBreakerDataSource extends BaseDataSource {
    private final DataSource original;
    private int failures;
    private long openUntil;

    CircuitBreakerDataSource(DataSource original) {
        this.original = original;
    }

    public Connection getConnection() throws SQLException {
        synchronized (this) {
            if (failures >= 3 && System.nanoTime() < openUntil) throw new SQLException("bezpiecznik: nie pytam bazy");
        }
        try {
            Connection connection = original.getConnection(); // poza blokadą, bo może trwać
            synchronized (this) {
                failures = 0;
            }
            return connection;
        } catch (SQLException e) {
            synchronized (this) {
                failures++;
                openUntil = System.nanoTime() + 100_000_000; // 100 ms przerwy
            }
            throw e;
        }
    }
}

`, `boolean[] works = {false};
int[] asked = {0};
DataSource base = new BaseDataSource() {
    public Connection getConnection() throws SQLException {
        asked[0]++;
        if (!works[0]) throw new SQLException("baza nie działa");
        return h2("z29").getConnection();
    }
};
DataSource source = new CircuitBreakerDataSource(base);
for (int i = 0; i < 10; i++) try (Connection connection = source.getConnection()) {
    System.out.println("połączono");
} catch (SQLException e) {
    // awaria albo szybka odmowa
}
System.out.println("10 prób, a bazę zapytano " + asked[0] + " razy"); // 3
works[0] = true;
Thread.sleep(150);
try (Connection connection = source.getConnection()) {
    System.out.println("po przerwie działa: " + connection.isValid(1));
}`, [H2D, ...BASE_IMP]) },
    30: { prompt: 'Złóż sklep, w którym konkretną pulę zna tylko main. Uruchom go na puli i na bazie testowej.', hint: 'Metoda demo(DataSource) z DAO i usługą.', solution: X(QUERY + H2S + POOL + BASE + COUNTING + `record StockDao(Connection connection) {
    boolean take(String product, int quantity) {
        return run(connection, "UPDATE stan SET sztuk = sztuk - ? WHERE towar = ? AND sztuk >= ?", quantity, product, quantity) == 1;
    }
}

record OrderDao(Connection connection) {
    int insert(String customer) {
        return insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customer);
    }
}

record ShopService(DataSource source) {
    String buy(String customer, String product, int quantity) throws SQLException {
        try (Connection connection = source.getConnection()) {
            connection.setAutoCommit(false);
            try {
                String result = new StockDao(connection).take(product, quantity) ? "zamówienie " + new OrderDao(connection).insert(customer) : "brak towaru";
                connection.commit();
                return result;
            } catch (RuntimeException e) {
                connection.rollback();
                throw e;
            }
        }
    }
}

static void demo(DataSource source) throws SQLException {
    try (Connection connection = source.getConnection()) {
        run(connection, "CREATE TABLE stan (towar VARCHAR(10), sztuk INT)");
        run(connection, "CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY, klient VARCHAR(10))");
        run(connection, "INSERT INTO stan VALUES ('kubek', 5)");
    }
    ShopService shop = new ShopService(source);
    System.out.println(shop.buy("Anna", "kubek", 3) + ", " + shop.buy("Olek", "kubek", 3));
}

`, `try (HikariDataSource pool = pool("z30a", 3)) {
    demo(pool);
    System.out.println("zajęte po pracy: " + pool.getHikariPoolMXBean().getActiveConnections());
}
CountingDataSource test = new CountingDataSource(h2("z30b"));
demo(test);
System.out.println("test, wypożyczeń " + test.taken.get()); // 3`, [HIK, H2D, ATOM, ...BASE_IMP]) },
  },
  quiz: {
    1: Q('B', 'Czym jest javax.sql.DataSource?', ['Klasą, która trzyma wiersze pobrane z tabeli', 'Interfejsem obiektu, który daje połączenia z bazą', 'Nazwą puli połączeń w PostgreSQL', 'Plikiem z adresem, loginem i hasłem bazy'], 'Opisuje, co obiekt umie, a nie jak to robi. Za nim może stać pula, sterownik albo atrapa z testu.'),
    2: J('D', 'Pula przypisana do zmiennej typu DataSource. Co wypisze:', ['false', 'null', 'Błąd kompilacji', 'true'], 'HikariDataSource implementuje DataSource, więc pasuje bez rzutowania.', `javax.sql.DataSource source = new com.zaxxer.hikari.HikariDataSource();
System.out.println(source instanceof com.zaxxer.hikari.HikariDataSource);`),
    3: J('A', 'Zwykłe źródło ze sterownika H2, bez puli. Co wypisze:', ['false', 'true', 'null', 'Błąd'], 'JdbcDataSource za każdym razem otwiera nowe połączenie. Sama nazwa DataSource nie oznacza puli.', DSJ('q3') + `Connection first = source.getConnection();
Connection second = source.getConnection();
System.out.println(first == second);`),
    4: J('C', 'Połączenie ze zwykłego źródła po close(). Co wypisze:', ['false', 'null', 'true', 'Błąd'], 'Kod wygląda tak samo jak przy puli, ale tu close() naprawdę kończy połączenie.', DSJ('q4') + `Connection first = source.getConnection();
first.close();
System.out.println(first.isClosed());`),
    5: J('B', 'Dwa źródła z tym samym adresem. Ile wierszy zobaczy drugie?', ['0', '1', 'Błąd: nie ma tabeli', 'null'], 'Dane są w bazie, a nie w obiekcie DataSource. Ten sam adres to ta sama baza.', DSJ('q5') + `var other = new org.h2.jdbcx.JdbcDataSource();
other.setURL("jdbc:h2:mem:q5;DB_CLOSE_DELAY=-1");
source.getConnection().createStatement().execute("CREATE TABLE osoby AS SELECT 1 AS id");
ResultSet row = other.getConnection().createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    6: J('D', 'Czy zwykłe źródło H2 da się zamknąć jak pulę? Co wypisze:', ['true', 'null', 'Błąd kompilacji', 'false'], 'Nie trzyma otwartych połączeń, więc nie ma czego zamykać. HikariDataSource wypisałoby true.', DSJ('q6') + `Object any = source;
System.out.println(any instanceof AutoCloseable);`),
    7: J('A', 'Dwa połączenia z jednego źródła, pierwsze bez commit. Co widzi drugie?', ['0', '1', 'Błąd', 'null'], 'Wspólne źródło nie oznacza wspólnej transakcji. Transakcja należy do połączenia.', DSJ('q7') + `Connection first = source.getConnection();
first.createStatement().execute("CREATE TABLE osoby (id INT)");
first.setAutoCommit(false);
first.createStatement().executeUpdate("INSERT INTO osoby VALUES (1)");
ResultSet row = source.getConnection().createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    8: J('C', 'Zły adres. Kiedy pojawi się błąd? Co wypisze:', ['błąd przy tworzeniu', 'utworzono, połączono', 'utworzono, błąd przy połączeniu', 'Nic'], 'Utworzenie źródła nic nie sprawdza. Dlatego na starcie programu warto wziąć jedno próbne połączenie.', `var source = new org.h2.jdbcx.JdbcDataSource();
source.setURL("jdbc:h2:mem:q8;IFEXISTS=TRUE");
String text = "utworzono, ";
try {
    source.getConnection();
    System.out.println(text + "połączono");
} catch (SQLException e) {
    System.out.println(text + "błąd przy połączeniu");
}`),
    9: J('B', 'setReadOnly(true) w H2, a potem INSERT. Co wypisze:', ['zapis zatrzymany', '1', '0', 'null'], 'H2 traktuje to jako wskazówkę i zapisuje. PostgreSQL odmówi. Pewną ochronę daje konto bez prawa zapisu.', DSJ('q9') + `Connection c = source.getConnection();
c.createStatement().execute("CREATE TABLE osoby (id INT)");
c.setReadOnly(true);
try {
    System.out.println(c.createStatement().executeUpdate("INSERT INTO osoby VALUES (1)"));
} catch (SQLException e) {
    System.out.println("zapis zatrzymany");
}`),
    10: J('D', 'Pytamy pulę, co jest pod spodem. Co wypisze:', ['false', 'null', 'Błąd', 'true'], 'isWrapperFor mówi, czy unwrap się uda. Używaj tego w narzędziach, a nie w DAO.', `javax.sql.DataSource source = new com.zaxxer.hikari.HikariDataSource();
System.out.println(source.isWrapperFor(com.zaxxer.hikari.HikariDataSource.class));`),
    11: J('A', 'DAO zamknęło wspólną pulę. Co zobaczy następne?', ['źródło zamknięte', 'połączono', 'null', '0'], 'Jedno close() wyłączyło bazę całemu programowi. Z typem DataSource ta linia by się nie skompilowała.', `var pool = new com.zaxxer.hikari.HikariDataSource();
pool.setJdbcUrl("jdbc:h2:mem:q11");
pool.getConnection().close();
pool.close();
try {
    pool.getConnection();
    System.out.println("połączono");
} catch (SQLException e) {
    System.out.println("źródło zamknięte");
}`),
    12: Q('C', 'Jaki typ powinien mieć parametr konstruktora UserDao?', ['HikariDataSource, bo używamy HikariCP', 'Connection, zapisane potem w polu na stałe', 'DataSource, bo DAO potrzebuje tylko połączeń', 'String z adresem i drugi z hasłem'], 'Im mniej DAO wie, tym łatwiej je przetestować i zmienić pulę.'),
    13: Q('B', 'Co zyskujesz w teście, gdy DAO przyjmuje DataSource?', ['Test nie musi sprawdzać wyników zapytań', 'Podajesz bazę testową bez zmiany kodu DAO', 'Zapytania SQL działają bez żadnej bazy', 'Test sam tworzy tabele na podstawie klas'], 'Wystarczy new UserDao(testSource). DAO nie zauważy różnicy, a dane produkcji są bezpieczne.'),
    14: Q('D', 'Zamieniasz HikariCP na inną pulę. Co zmienisz, jeśli wszędzie jest DataSource?', ['Każde DAO i każdą usługę', 'Wszystkie zapytania SQL', 'Klasy User, Order i Product', 'Tylko miejsce, w którym tworzysz pulę'], 'To jest sens zależności od interfejsu: jedna zmiana w starcie programu.'),
    15: Q('A', 'Dlaczego brak close() w interfejsie DataSource to zaleta dla DAO?', ['DAO nie zamknie przypadkiem źródła używanego przez innych', 'Połączeń nie trzeba wtedy wcale zamykać, bo zrobi to interfejs', 'Pula sama zamyka się po każdym zapytaniu', 'Dzięki temu DataSource działa szybciej od puli'], 'Połączenia zamykasz jak zawsze. Samo źródło zamyka ten, kto je utworzył.'),
    16: Q('C', 'Kto powinien zamknąć HikariDataSource?', ['Ostatnie DAO, które skończy pracę', 'Garbage collector, gdy zabraknie pamięci', 'Kod startowy, który ją utworzył', 'Baza danych, gdy straci zainteresowanie'], 'W zwykłym programie try z zasobem w main. W Springu zrobi to kontener.'),
    17: Q('B', 'Serwer używa JdbcDataSource ze sterownika. Kod działa, ale wolno. Dlaczego?', ['Interfejs DataSource jest zawsze wolniejszy od klas konkretnych', 'To źródło nie ma puli i loguje się przy każdym wywołaniu', 'Sterownik wykonuje każde zapytanie dwa razy', 'Zwykłe źródło pobiera zawsze całe tabele'], 'Ten sam interfejs, inny koszt. Na serwerze podstaw pulę.'),
    18: Q('D', 'Metoda usługi woła dwa DAO, a każde bierze połączenie z DataSource. Drugie się nie udało. Co z pierwszym zapisem?', ['Cofnie się razem z drugim', 'Czeka na decyzję usługi', 'Zostanie cofnięty przez pulę po minucie', 'Zostanie, bo był w osobnej transakcji'], 'Usługa bierze jedno połączenie i podaje je obu DAO.'),
    19: Q('A', 'Co to jest dekorator DataSource?', ['Klasa z tym samym interfejsem, która coś dodaje i pyta oryginał', 'Adnotacja, która zmienia wygląd wyników', 'Metoda, która sortuje połączenia według wieku', 'Dodatek do bazy, który koloruje zapytania'], 'Np. liczy wypożyczenia albo mierzy czas. DAO nie wie, że dostało opakowanie.'),
    20: Q('C', 'Licznik wypożyczeń pokazał 21 dla jednej strony z 20 zamówieniami. Co to podpowiada?', ['Pula ma za mało połączeń dokładnie o jedno na stronę', 'Licznik zawsze zawyża o dwadzieścia', 'Osobne zapytanie o klienta dla każdego zamówienia', 'Baza dzieli każde zapytanie na części'], 'To problem N+1. Zastąp go jednym zapytaniem z JOIN lub IN.'),
    21: Q('B', 'Spring Boot: skąd bierze się DataSource?', ['Trzeba napisać własną klasę w każdym nowym projekcie', 'Spring tworzy pulę z ustawień spring.datasource.*', 'Tworzy ją baza danych przy instalacji', 'Z pliku pom.xml, z sekcji properties'], 'Potrzebny jest starter JDBC lub JPA i sterownik. Własny bean DataSource zastąpi ten domyślny.'),
    22: Q('D', 'Spring: jak klasa dostaje DataSource?', ['Przez new DataSource() w środku', 'Przez pole static w klasie głównej', 'Przez DriverManager z adresem w kodzie', 'Przez parametr konstruktora'], 'Tak samo jak w tej lekcji, tylko obiekty składa Spring zamiast metody main.'),
    23: Q('A', 'new DataSource() w kodzie. Co powie kompilator?', ['Błąd: to interfejs, potrzebna jest klasa', 'Nic, powstanie puste źródło', 'Ostrzeżenie o braku hasła', 'Utworzy pulę o rozmiarze 10'], 'Utwórz konkretną klasę, np. HikariDataSource, i przypisz ją do zmiennej typu DataSource.'),
    24: Q('C', 'DAO zapisuje w polu connection = source.getConnection() w konstruktorze. Co jest nie tak?', ['Konstruktor nie może używać interfejsów', 'DataSource wyda wtedy zamknięte połączenie', 'Jedno połączenie jest zajęte na zawsze i dzielone przez wątki', 'Nic, to oszczędza wypożyczenia'], 'W polu trzymaj source, a połączenie bierz w metodzie.'),
    25: Q('B', 'Po co unwrap(HikariDataSource.class)?', ['Żeby zamienić zwykłe źródło na pulę bez zmiany ustawień programu', 'Żeby dostać się do metod konkretnej klasy, np. do pomiarów', 'Żeby otworzyć połączenie bez hasła', 'Żeby odczytać spakowany plik jar'], 'Jeśli za interfejsem stoi coś innego, dostaniesz wyjątek. Najpierw sprawdź isWrapperFor.'),
    26: Q('D', 'W DAO widzisz: ((HikariDataSource) source).getMaximumPoolSize(). Co się stanie w teście z JdbcDataSource?', ['Wypisze 10', 'Kompilator zgłosi błąd', 'Rzutowanie zamieni źródło na pulę', 'ClassCastException'], 'Rzutowanie psuje cały zysk z interfejsu. Rozmiar puli to nie sprawa DAO.'),
    27: Q('A', 'Atrapa DataSource, która zawsze rzuca SQLException. Do czego służy?', ['Do sprawdzenia, co robi usługa podczas awarii bazy', 'Do ochrony produkcji przed zapytaniami', 'Do przyspieszenia testów wydajności', 'Do sprawdzania poprawności SQL'], 'Awarię wywołasz od razu i za każdym razem tak samo.'),
    28: Q('C', 'Atrapa getConnection() oddaje null. Czemu to zły pomysł?', ['null zajmuje miejsce w puli', 'Java zabrania null w testach', 'Prawdziwe źródło tak nie robi, więc test sprawdza nieistniejący przypadek', 'null oznacza, że baza działa'], 'Prawdziwe źródło rzuca SQLException. Atrapa ma zachowywać się tak jak ono.'),
    29: Q('B', 'Czy udawać w teście całe Connection, PreparedStatement i ResultSet?', ['Tak, to najpewniejszy test zapytań SQL', 'Raczej nie, prawdziwa baza testowa sprawdzi też SQL', 'Tak, bo wtedy nie trzeba pisać DAO', 'Nie, bo Java nie pozwala udawać interfejsów'], 'Atrapa potwierdzi tylko, że wołasz metody w określonej kolejności. Literówki w SQL nie znajdzie.'),
    30: Q('D', 'H2 w teście, PostgreSQL na serwerze. Jakie jest ryzyko?', ['Żadne, SQL jest wszędzie taki sam', 'H2 usunie dane z PostgreSQL', 'DAO będzie wymagało dwóch klas', 'Część zapytań zadziała w jednej bazie, a w drugiej nie'], 'Ważne zapytania sprawdź na prawdziwym PostgreSQL, np. w kontenerze Testcontainers.'),
    31: Q('A', 'Testcontainers: co daje w testach DAO?', ['Prawdziwą bazę w kontenerze i jej adres dla DataSource', 'Szybszą wersję bazy H2, która działa bez Dockera i Javy', 'Zapis testów w kontenerze zamiast w Gicie', 'Automatyczne pisanie testów'], 'Baza powstaje na czas testów i znika po nich. Potrzebny jest działający Docker.'),
    32: Q('C', 'Która klasa ze sterownika PostgreSQL to zwykłe źródło bez puli?', ['PGConnection', 'PostgresPool', 'PGSimpleDataSource', 'Driver'], 'Przydaje się w testach i skryptach. Na serwerze użyj HikariCP.'),
    33: Q('B', 'Programujesz do interfejsu. Która linia to pokazuje?', ['HikariDataSource source = new HikariDataSource();', 'DataSource source = new HikariDataSource(config);', 'var source = new HikariDataSource(config);', 'Object source = "HikariDataSource";'], 'Dalszy kod widzi tylko metody DataSource. W main konkretny typ bywa jednak potrzebny, żeby zamknąć pulę.'),
    34: Q('D', 'Czy var source = new HikariDataSource(config) daje typ DataSource?', ['Tak, var zawsze wybiera interfejs', 'Tak, jeśli klasa ma tylko jeden interfejs', 'Nie, var daje typ Object', 'Nie, typem jest HikariDataSource'], 'var bierze typ prawej strony. Gdy podasz tę zmienną do konstruktora z DataSource, wszystko zadziała.'),
    35: Q('A', 'Dwa źródła w programie: sklep i archiwum, oba typu DataSource. Jaki grozi błąd?', ['Zamiana kolejności w konstruktorze, której kompilator nie zauważy', 'Java pozwala tylko na jedno DataSource w programie, więc drugie zniknie', 'Oba zaczną używać tej samej bazy', 'Archiwum zablokuje sklep przy starcie'], 'Pomogą osobne małe typy, np. record ArchiveDatabase(DataSource source).'),
    36: Q('C', 'Spring: dwa beany DataSource i jeden parametr DataSource. Co się stanie?', ['Spring połączy je w jedno źródło', 'Spring poda oba w liście', 'Start się nie uda, chyba że wskażesz, o które chodzi', 'Spring wybierze szybsze'], 'Użyj @Primary na głównym albo @Qualifier przy parametrze.'),
    37: Q('B', 'Odczyty kierujesz do kopii bazy. Klient zapisał adres i od razu go nie widzi. Dlaczego?', ['Kopia usuwa nowe adresy', 'Kopia jest trochę opóźniona względem głównej', 'DataSource pamięta stary wynik', 'Transakcja działa tylko w kopii'], 'Tuż po zapisie czytaj z bazy głównej. Do kopii kieruj raporty.'),
    38: Q('D', 'Opakowanie wybiera bazę klienta po ThreadLocal. O czym trzeba pamiętać?', ['O zwiększeniu puli do liczby klientów', 'O zmianie hasła co wątek', 'O tym, że ThreadLocal działa tylko w main', 'O wyczyszczeniu wartości po obsłudze prośby'], 'Wątki są używane ponownie. Zostawiona wartość pokaże dane poprzedniej firmy.'),
    39: Q('A', 'Usługa dostaje DataSource i sama pisze w środku SQL. Co jest nie tak?', ['Usługa przejęła pracę DAO', 'Usługa nie może znać interfejsów', 'DataSource działa tylko w DAO', 'Nic, jeśli SQL jest krótki'], 'Usługa może używać DataSource do transakcji, a zapytania zostaw w DAO.'),
    40: Q('C', 'Co robi inTransaction(source, praca)?', ['Tworzy nową bazę na czas pracy', 'Uruchamia pracę w osobnym wątku i nie czeka na jej wynik', 'Bierze jedno połączenie, a potem robi commit lub rollback', 'Powtarza pracę, aż się uda'], 'Wszystkie kroki dostają to samo połączenie jako parametr.'),
    41: Q('B', 'Lambda w inTransaction woła DAO, które samo bierze połączenie z source. Co z transakcją?', ['DAO dołączy do niej samo', 'DAO działa poza nią, na innym połączeniu', 'Transakcja obejmie całą bazę', 'Pula odmówi drugiego połączenia'], 'Podaj DAO połączenie z lambdy. W Springu dołączanie działa, bo połączenie jest przypięte do wątku.'),
    42: Q('D', '@Transactional w Springu, a DAO woła dataSource.getConnection() ręcznie. Co jest ryzykiem?', ['Spring zamknie całą pulę', 'Adnotacja zgłosi błąd kompilacji', 'Zapytanie wykona się dwa razy', 'Dostaniesz inne połączenie, poza transakcją'], 'Użyj JdbcTemplate albo DataSourceUtils.getConnection(dataSource), które znają połączenie transakcji.'),
    43: Q('A', 'Co przyjmuje konstruktor JdbcTemplate?', ['DataSource', 'Connection i hasło', 'Listę zapytań SQL', 'Nazwę tabeli'], 'JdbcTemplate sam bierze i oddaje połączenia. Obiekt można bezpiecznie dzielić między wątkami.'),
    44: Q('C', 'Czy DataSource jest bezpieczne dla wielu wątków?', ['Nie, każdy wątek musi mieć własną pulę i własne hasło do bazy', 'Tylko w programach bez transakcji', 'Pula tak, ale wzięte z niej Connection już nie do dzielenia', 'Tak, a Connection też można dowolnie dzielić'], 'Wątki wspólnie używają źródła, a każdy bierze własne połączenie.'),
    45: Q('B', 'setLoginTimeout na HikariDataSource. Co polecisz zamiast tego?', ['Thread.sleep przed getConnection()', 'setConnectionTimeout, które jasno określa czekanie w puli', 'Brak limitu, bo pula nie czeka', 'Ustawienie limitu w nazwie tabeli'], 'To właściwe ustawienie HikariCP, w milisekundach. Metoda z interfejsu liczy w sekundach.'),
    46: Q('D', 'Własna klasa DataSource: co zrobić z getParentLogger(), którego nie obsługujesz?', ['Oddać null i nikomu nie mówić', 'Usunąć metodę z klasy', 'Wypisać tekst na ekran', 'Rzucić SQLFeatureNotSupportedException'], 'Interfejs wprost na to pozwala. Usunąć metody nie można, bo klasa się nie skompiluje.'),
    47: Q('A', 'Klasa implements DataSource bez metody isWrapperFor. Co się stanie?', ['Błąd kompilacji: brakuje metody z interfejsu', 'Java dopisze pustą metodę, która zawsze odda false', 'Program ruszy i odda false', 'Klasa stanie się interfejsem'], 'Dlatego wspólną klasę bazową z tymi metodami pisze się raz.'),
    48: Q('C', 'Rekrutacja: „DriverManager czy DataSource, czym się różnią?”', ['DriverManager jest nowszy i szybszy', 'DataSource nie potrzebuje sterownika', 'DriverManager to metoda statyczna, a DataSource to obiekt, który można podać i podmienić', 'Niczym, to dwie nazwy tej samej klasy'], 'Dodaj, że za DataSource zwykle stoi pula, ale interfejs tego nie gwarantuje.'),
    49: Q('B', 'JNDI na serwerze aplikacji. Skąd program ma DataSource?', ['Tworzy je sam, z adresem i hasłem wpisanymi w kodzie klasy', 'Prosi serwer o obiekt zapisany pod nazwą, np. jdbc/sklep', 'Pobiera je z Internetu przy starcie', 'Z pliku .class o tej nazwie'], 'Hasło zna administrator serwera, a nie program. Spotkasz to w starszych systemach, np. na Tomcacie lub WildFly.'),
    50: Q('D', 'Klasa startowa ma 60 linii tworzenia obiektów: pula, DAO, usługi. Czy to źle?', ['Tak, każdy obiekt powinien tworzyć się sam', 'Tak, trzeba przenieść wszystko do pól static', 'Tak, bo main może mieć 10 linii', 'Nie, składanie w jednym miejscu jest w porządku'], 'Widać tam całą budowę programu. Spring robi to samo automatycznie.'),
    51: Q('A', 'Kiedy sprawdzić, że DataSource naprawdę działa?', ['Na starcie, jednym próbnym połączeniem', 'Dopiero po pierwszej skardze klienta', 'Przed każdym zapytaniem, dwa razy', 'Raz w roku podczas przeglądu'], 'Samo utworzenie obiektu często niczego nie sprawdza.'),
    52: Q('C', 'DAO w konstruktorze wykonuje zapytanie „na próbę”. Dlaczego lepiej tego nie robić?', ['Konstruktor nie może mieć wyjątków', 'Zapytanie w konstruktorze jest wolniejsze', 'Nie da się utworzyć DAO bez działającej bazy, nawet w teście', 'Konstruktor wykonuje się dwa razy'], 'Konstruktor ma tylko zapamiętać zależności. Sprawdzenie bazy zrób w starcie programu.'),
    53: Q('B', 'Opakowanie logujące wypisuje hasło z adresu. Gdzie jest błąd?', ['W DataSource, bo w ogóle zna adres i hasło bazy', 'W logowaniu całego adresu bez zasłonięcia', 'W bazie, która podała hasło', 'Nigdzie, log jest prywatny'], 'Wypisuj nazwę puli lub samego serwera.'),
    54: Q('D', 'Licznik wypożyczeń to zwykłe int++, a wątków jest wiele. Co lepiej?', ['long++, bo mieści więcej', 'Licznik w bazie danych', 'Dwa liczniki i średnia', 'AtomicInteger lub LongAdder'], 'int++ to trzy kroki, więc wątki mogą zgubić dodania.'),
    55: Q('A', 'Ponawianie w opakowaniu DataSource. Co bezpiecznie powtarza?', ['Samo wzięcie połączenia', 'Całą transakcję razem z zapisami', 'Wysłanie e-maila do klienta', 'Ostatnie polecenie INSERT, które się nie udało'], 'Połączenie jeszcze nic nie zrobiło, więc powtórka niczego nie zdubluje. Transakcję powtarza usługa.'),
    56: Q('C', 'Bezpiecznik (circuit breaker) przed bazą. Po co?', ['Żeby wyłączyć prąd w serwerowni', 'Żeby szyfrować połączenia', 'Żeby podczas awarii odmawiać od razu, a nie czekać za każdym razem', 'Żeby zapytania wykonywały się podwójnie'], 'Po krótkiej przerwie próbuje znowu. W projektach robi to np. biblioteka Resilience4j.'),
    57: Q('B', 'Opakowanie z synchronized na całym getConnection(). Jaki skutek?', ['Pula rośnie szybciej', 'Wątki biorą połączenia po jednym i czekają w kolejce', 'Połączenia stają się wspólne', 'Zapytania wykonują się od końca'], 'Blokuj tylko odczyt i zmianę licznika. Samo czekanie na bazę zostaw poza blokadą.'),
    58: Q('D', 'Klasa ReportDao potrzebuje konta tylko do odczytu. Jak to zrobić najprościej?', ['Napisać w ReportDao wyraźny komentarz „tutaj nie zapisywać”', 'Zmieniać hasło przed każdym raportem', 'Usunąć metody zapisu z interfejsu JDBC', 'Podać jej DataSource zalogowane na konto z samym SELECT'], 'ReportDao się nie zmienia, a baza sama odmówi zapisu.'),
    59: Q('A', 'Dlaczego Hibernate i narzędzia do migracji też przyjmują DataSource?', ['To standard Javy, więc pasuje każda pula', 'Bo nie umieją wykonać SQL', 'Bo Oracle tego zabrania inaczej', 'Bo DataSource przechowuje klasy encji'], 'Jedna pula może obsługiwać wszystkie te narzędzia.'),
    60: Q('C', 'Flyway i aplikacja mają używać różnych kont bazy. Jak?', ['Nie da się, konto jest jedno na serwer', 'Zmieniać login w połowie transakcji, przed każdą zmianą tabeli', 'Dwa źródła: konto z prawem zmiany tabel i konto do danych', 'Zapisać oba hasła w jednym adresie'], 'Program na co dzień nie potrzebuje prawa do DROP TABLE.'),
    61: Q('B', 'Fabryka z poprzedniej lekcji a DataSource. Czy pisać własny interfejs Connections?', ['Tak, DataSource jest zakazany w małych programach', 'Zwykle nie, standardowy interfejs znają wszystkie narzędzia', 'Tak, bo własny jest zawsze szybszy', 'Nie, bo Java pozwala na jeden interfejs'], 'Własny ma sens tylko wtedy, gdy potrzebujesz czegoś węższego niż DataSource.'),
    62: Q('D', 'Usługa ma w konstruktorze DataSource, ale go nie używa. Co zrobić?', ['Zostawić, może się przyda', 'Zamknąć je w konstruktorze', 'Wypisywać jego nazwę w logu', 'Usunąć parametr'], 'Zbędna zależność myli czytelnika i utrudnia testy.'),
    63: Q('A', 'Pula 1 w teście, a DAO woła w środku metody drugą metodę DAO. Co ujawni test?', ['Drugie wypożyczenie w trakcie pierwszego', 'Zły typ kolumny w tabeli', 'Brak hasła do bazy', 'Literówkę w nazwie klasy'], 'Test zatrzyma się na limicie czekania. Na produkcji taki kłopot wychodzi dopiero w tłoku.'),
    64: Q('C', 'Każdy test ma bazę jdbc:h2:mem:test. Testy działają osobno, a razem nie. Dlaczego?', ['H2 działa tylko raz dziennie', 'Test nie może używać DataSource, jeśli używa go inny test', 'Wspólna nazwa to wspólna baza z danymi poprzedniego testu', 'JUnit zmienia nazwy tabel'], 'Dodaj do nazwy losowy UUID albo czyść tabele przed testem.'),
    65: Q('B', 'Co oznacza „źródło podmienialne”?', ['Takie, które samo zmienia bazę co godzinę', 'Inną klasę podasz bez zmiany kodu, który jej używa', 'Baza, którą można skasować i odtworzyć', 'Hasło, które da się zresetować'], 'Warunek: obie klasy zachowują się zgodnie z umową interfejsu.'),
    66: Q('D', 'Własne DataSource zwraca zawsze to samo Connection. Co psuje?', ['Nic, tak jest najoszczędniej', 'Tylko metodę getLogWriter()', 'Kolejność wierszy w tabeli', 'Po pierwszym close() następne wywołania dostają zamknięte połączenie'], 'Do tego mieszają się transakcje. Interfejs się zgadza, ale zachowanie nie.'),
    67: Q('A', 'Test kontraktu dla DataSource. Co to jest?', ['Te same sprawdzenia uruchomione na każdej implementacji', 'Umowa podpisana z dostawcą bazy, która opisuje limity', 'Test, który sprawdza tylko nazwę klasy', 'Dokument opisujący tabele'], 'Np. połączenie jest otwarte, ma autocommit i nie jest dzielone. Pilnuje, żeby podmiana była bezpieczna.'),
    68: Q('C', 'DAO ma dwa konstruktory: z DataSource i z Connection. Kiedy to bywa przydatne?', ['Gdy baza ma dwa loginy', 'Gdy klasa jest za krótka', 'Gdy raz działa samodzielnie, a raz w cudzej transakcji', 'Nigdy, Java tego zabrania'], 'Zaznacz jasno, kto zamyka połączenie. Prostsze bywa jedno DAO z Connection i usługa z DataSource.'),
    69: Q('B', 'Gdzie w kodzie powinna wystąpić nazwa HikariDataSource?', ['W każdym DAO, żeby było wiadomo, co działa', 'W jednym miejscu, przy składaniu programu', 'W nazwach tabel', 'W klasach z danymi klienta'], 'Wyszukaj ją w projekcie. Wiele wyników to znak zbyt ścisłego związania z pulą.'),
    70: Q('D', 'Konstruktor: this.source = requireNonNull(source). Jaki zysk?', ['Połączenie otworzy się szybciej, bo pole jest już sprawdzone', 'null zamieni się w domyślną pulę', 'Pole będzie mogło się zmieniać', 'Brak wyjdzie przy starcie, a nie przy pierwszym zapytaniu'], 'Błąd wskaże miejsce, w którym źle złożono obiekty.'),
    71: Q('A', 'Skrypt w main: wziąć DataSource czy DriverManager?', ['Oba są w porządku, ale z DataSource łatwiej użyć gotowych DAO', 'DataSource jest zakazane poza serwerem, więc tylko DriverManager', 'DriverManager nie działa w main', 'Trzeba użyć obu jednocześnie'], 'Prosta klasa ze sterownika wystarczy, pula nie jest tu potrzebna.'),
    72: Q('C', 'getConnection("raport", "hasło") na puli HikariCP. Czego się spodziewać?', ['Pula przeloguje istniejące połączenie', 'Pula zmieni konto wszystkim klientom', 'Nowe wersje tego nie obsługują i rzucają wyjątek', 'Hasło zostanie zapisane w bazie'], 'Pula ma jedno konto. Dla drugiego utwórz osobne źródło.'),
    73: Q('B', 'Log: „DataSource HikariPool-1 has been closed” podczas pracy programu. Co się stało?', ['Baza usunęła konto', 'Ktoś zawołał close() na puli za wcześnie', 'Zabrakło miejsca na dysku klienta', 'Zapytanie miało za długi SELECT'], 'Szukaj try (HikariDataSource …) w metodzie albo rzutowania i close() w DAO.'),
    74: Q('D', 'Wątek roboczy działa jeszcze po zamknięciu puli. Jaka kolejność wyłączania jest dobra?', ['Pula, wątki, przyjmowanie próśb', 'Baza, pula, wątki', 'Wszystko naraz', 'Koniec przyjmowania próśb, dokończenie pracy, na końcu pula'], 'Odwrotnie niż przy starcie. Inaczej ostatnie zamówienia skończą się wyjątkiem.'),
    75: Q('A', 'Który opis pasuje do DriverManager?', ['Metoda statyczna, której DAO nie da się łatwo podmienić', 'Interfejs z wieloma implementacjami', 'Pula z limitem 10 połączeń', 'Obiekt tworzony przez Springa przy starcie programu'], 'DAO wołające go bezpośrednio samo decyduje, z jaką bazą się łączy.'),
    76: Q('C', 'Klasa anonimowa new BaseDataSource() { … } w teście. Co robi?', ['Tworzy bazę bez nazwy', 'Ukrywa hasło przed testem', 'Tworzy na miejscu jednorazową implementację', 'Usuwa potrzebę metody getConnection()'], 'Wygodne dla krótkiej atrapy. Lambda nie zadziała, bo DataSource ma więcej metod abstrakcyjnych.'),
    77: Q('B', 'Czy DataSource można zapisać lambdą () -> connection?', ['Tak, każdy interfejs można', 'Nie, ma więcej niż jedną metodę abstrakcyjną', 'Tak, jeśli podasz hasło', 'Nie, bo lambda nie zna SQL'], 'Lambda pasuje tylko do interfejsu z dokładnie jedną metodą abstrakcyjną.'),
    78: Q('D', 'Spring: LazyConnectionDataSourceProxy. Co odkłada na później?', ['Tworzenie tabel', 'Zamknięcie programu', 'Sprawdzenie hasła użytkownika strony do chwili zapisu', 'Wzięcie prawdziwego połączenia do pierwszego zapytania'], 'Pomaga, gdy transakcja zaczyna się wcześnie, a baza jest potrzebna dopiero później albo wcale.'),
    79: Q('A', 'Po dodaniu opakowania pomiary pokazują tylko udane wypożyczenia. Gdzie je przesunąć, żeby liczyć też odrzucone?', ['Na zewnątrz, przed warstwę, która odrzuca', 'Do środka, zaraz przy bazie', 'Do klasy User', 'Kolejność opakowań nigdy nie ma znaczenia'], 'Zewnętrzne opakowanie widzi każdą prośbę. Wewnętrzne tylko te, które przeszły dalej.'),
    80: Q('C', 'Jeden DataSource dla 40 DAO. Czy to wąskie gardło?', ['Tak, każde DAO czeka na poprzednie', 'Tak, dlatego każde DAO powinno dostać własną, osobną pulę', 'Nie, źródło wydaje wiele połączeń; ogranicza rozmiar puli', 'Nie, bo DAO nie używają bazy'], '40 osobnych pul szybko przekroczyłoby limit połączeń bazy.'),
    81: Q('B', 'Ktoś dodał do DataSource w projekcie metodę executeSelect(sql). Jak to ocenisz?', ['Bardzo dobrze, DAO są teraz zbędne', 'Źródło ma dawać połączenia, a SQL należy do DAO', 'Dobrze, jeśli metoda jest static', 'To jedyny sposób na SELECT'], 'Klasa z dwoma zadaniami jest trudniejsza do podmiany.'),
    82: Q('D', 'Co sprawdza komunikat „Failed to determine a suitable driver class” w Spring Boot?', ['Że baza jest za mała', 'Że hasło jest za krótkie', 'Że pula jest pełna', 'Że brakuje adresu bazy lub sterownika'], 'Dodaj spring.datasource.url i zależność ze sterownikiem. Częsta przyczyna to niewłączony profil.'),
    83: Q('A', 'Kod biblioteki dostaje DataSource od programu. Czy ma je zamknąć?', ['Nie, należy do programu', 'Tak, biblioteka zawsze sprząta wszystko', 'Tak, przez rzutowanie na HikariDataSource', 'Nie, ale ma usunąć tabele'], 'Zamyka ten, kto utworzył. Biblioteka oddaje tylko swoje połączenia.'),
    84: Q('C', 'Metoda przyjmuje DataSource, a potrzebuje jednego gotowego połączenia z transakcji. Co poprawić?', ['Dodać drugą pulę', 'Rzutować DataSource na Connection', 'Zmienić parametr na Connection', 'Wziąć połączenie dwa razy'], 'Parametr powinien mówić prawdę: DataSource znaczy „wezmę sobie sama”, a Connection „działam w twojej transakcji”.'),
    85: Q('B', 'Program łączy się z bazą, o której adresie dowiaduje się dopiero w trakcie pracy. Co zrobić ze źródłami?', ['Zmieniać adres istniejącej puli', 'Utworzyć źródło dla danej bazy, zapamiętać i zamknąć, gdy zbędne', 'Tworzyć nową pulę przy każdym zapytaniu i zostawiać ją otwartą', 'Poprosić bazę o zmianę adresu'], 'Pamiętaj o limicie: wiele pul to wiele połączeń.'),
    86: Q('D', 'computeIfAbsent(tenant, t -> newPool(t)) w ConcurrentHashMap. Co gwarantuje?', ['Pulę bez limitu połączeń', 'Usunięcie nieużywanych pul', 'Że pula jest szybsza od zapytań', 'Najwyżej jedną pulę na klienta, nawet przy wielu wątkach'], 'Osobne sprawdzenie i wstawienie mogłoby utworzyć dwie, a jedna by wyciekła.'),
    87: Q('A', 'Najmniejszy krok, by odłączyć stare DAO od HikariCP?', ['Zmienić typ pola i parametru na DataSource', 'Przepisać wszystkie zapytania', 'Usunąć pulę', 'Dodać drugi konstruktor bez parametrów'], 'Jeśli DAO używa tylko getConnection(), kompilator nie zgłosi niczego więcej.'),
    88: Q('C', 'Po tej zmianie kompilator zgłasza błąd przy pool.getMaximumPoolSize(). Co to znaczy?', ['DataSource jest uszkodzone', 'Trzeba cofnąć zmianę', 'DAO używało czegoś, co do niego nie należy', 'Trzeba rzutować na HikariDataSource'], 'Przenieś ten kod do pomiarów lub startu programu.'),
    89: Q('B', 'Czy test DAO powinien używać tej samej puli co produkcja?', ['Tak, z tym samym adresem', 'Może użyć tej samej klasy, ale z bazą testową', 'Tak, bo dane testowe łatwo usunąć', 'Nie, test nie może używać żadnej puli'], 'Pula z rozmiarem 1 ma nawet zaletę: ujawnia wycieki.'),
    90: Q('D', 'Interfejs mówi „getConnection() daje połączenie”. Czego nie obiecuje?', ['Że metoda ma nazwę getConnection', 'Że oddaje Connection lub rzuca wyjątek', 'Że można ją wywołać wiele razy', 'Że będzie szybko'], 'Szybkość zależy od klasy, która za nim stoi. Dlatego wybór źródła jest decyzją przy starcie.'),
    91: Q('A', 'Chcesz zmierzyć czas trzymania połączenia, a nie samego wypożyczenia. Co trzeba opakować?', ['Także Connection, żeby zauważyć close()', 'Tylko getLogWriter()', 'Klasę User', 'Sterownik bazy na dysku'], 'HikariCP mierzy to sam i podaje do Micrometera jako hikaricp.connections.usage.'),
    92: Q('C', 'Biblioteka datasource-proxy lub p6spy. Do czego się przydaje?', ['Zastępuje bazę danych', 'Tworzy DAO z tabel', 'Pokazuje wykonywane zapytania, opakowując DataSource', 'Szyfruje kolumny w tabelach'], 'Nie zmieniasz DAO, tylko źródło. Uważaj na dane osobowe w logu.'),
    93: Q('B', 'Test ma sprawdzić, że lista zamówień robi najwyżej 2 zapytania. Jak?', ['Policzyć średniki w pliku klasy DAO', 'Podać źródło liczące i sprawdzić licznik', 'Zmierzyć czas stoperem', 'Zapytać bazę o liczbę tabel'], 'Taki test złapie powrót problemu N+1. Dokładnie licz polecenia, bo na jednym połączeniu może być ich wiele.'),
    94: Q('D', 'Czy sama zmiana DriverManager na DataSource przyspieszy program?', ['Tak, zawsze dziesięć razy', 'Tak, bo interfejsy są szybsze', 'Nie, program zawsze zwolni', 'Tylko wtedy, gdy za DataSource stoi pula'], 'Zysk z samego interfejsu to łatwa podmiana i testy.'),
    95: Q('A', 'Klasa konfiguracji ma metodę dataSource() z @Bean. Ile pul powstanie w Springu?', ['Jedna, bo bean domyślnie jest jeden', 'Tyle, ile jest DAO', 'Nowa przy każdym zapytaniu', 'Dwie: osobna do odczytu i osobna do zapisu'], 'Spring wywoła metodę raz, zapamięta wynik i zamknie pulę przy wyłączaniu.'),
    96: Q('C', 'Które zależności ma dobre DAO?', ['Pula, adres, hasło i ekran', 'Wszystkie inne DAO', 'DataSource albo Connection, i nic więcej o łączeniu', 'Klasę startową programu'], 'Do tego własny SQL i zamiana wiersza na obiekt.'),
    97: Q('B', 'Opakowanie zapomniało wywołać original.getConnection() i samo otworzyło połączenie. Jaki skutek?', ['Program się nie skompiluje', 'Pula jest omijana, a połączeń przybywa', 'Połączenia będą podwójnie szybkie', 'Nic, wynik jest identyczny'], 'Dekorator ma tylko dodać swoją pracę. Główne zadanie zostawia oryginałowi.'),
    98: Q('D', 'Kiedy zwykła, konkretna klasa w parametrze jest w porządku?', ['Zawsze w DAO, bo klasa jest szybsza od interfejsu', 'Gdy klasa ma krótką nazwę', 'Nigdy, wszystko musi być interfejsem', 'Gdy kod naprawdę używa jej własnych metod, np. zamyka pulę'], 'Interfejs ma pomagać, a nie być celem. Kod startowy słusznie zna HikariDataSource.'),
    99: Q('A', 'Która kolejność składania programu jest poprawna?', ['Ustawienia, źródło, DAO, usługi, przyjmowanie próśb', 'Usługi, DAO, źródło, ustawienia', 'DAO, ustawienia, usługi, źródło', 'Przyjmowanie próśb, a reszta przy pierwszej potrzebie'], 'Każdy krok dostaje gotowe obiekty z poprzedniego.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['DataSource to inna nazwa puli i zawsze przyspiesza program', 'Każde DAO powinno tworzyć i zamykać własne źródło', 'DAO zna interfejs, a klasę źródła wybiera start programu', 'DriverManager trzeba wołać w każdej metodzie DAO'], 'Ta sama zasada działa dla innych zależności, np. zegara albo wysyłki e-maili.'),
  },
  grafiki: [
    { plik: 'q-typ', pytania: [12, 14, 26, 88], svg: ['tabele', { title: 'Co się dzieje, gdy zmieniasz pulę?',
      alt: 'DAO z typem HikariDataSource trzeba poprawić przy każdej zmianie i test wymaga puli. DAO z typem DataSource zostaje bez zmian, a w teście dostaje bazę H2.',
      tables: [{ name: 'typ w konstruktorze DAO', cols: ['pytanie', 'HikariDataSource', 'DataSource'], rows: [['inna pula', 'zmiana w każdym DAO', 'zmiana w main'], ['test na H2', 'trzeba tworzyć pulę', 'dowolne źródło'], ['close() w DAO', 'możliwe, groźne', 'nie skompiluje się']], cell: { '0,1': 'no', '1,1': 'host', '2,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'Mniejsza wiedza DAO to mniej miejsc do poprawy.' }] },
    { plik: 'q-pula', pytania: [3, 17, 94], svg: ['tabele', { title: 'Ten sam interfejs, inny koszt',
      alt: 'Zwykłe źródło loguje się przy każdym getConnection, a close kończy połączenie. Pula loguje się raz, a close oddaje połączenie.',
      tables: [{ name: 'DataSource', cols: ['wywołanie', 'JdbcDataSource', 'HikariDataSource'], rows: [['getConnection()', 'loguje się od nowa', 'daje gotowe'], ['close()', 'rozłącza', 'oddaje do puli'], ['100 zapytań osobno', '100 logowań', 'zwykle kilka']], cell: { '0,1': 'host', '2,1': 'no', '0,2': 'ok', '2,2': 'ok' } }], note: 'O szybkości decyduje klasa, a nie interfejs.' }] },
    { plik: 'q-transakcja', pytania: [7, 18, 41, 84], svg: ['tabele', { title: 'Dwa DAO: DataSource czy Connection?',
      alt: 'Gdy oba DAO dostają DataSource, biorą dwa połączenia i nie mają wspólnej transakcji. Gdy usługa poda im jedno Connection, wszystko da się cofnąć.',
      tables: [{ name: 'usługa zapisuje zamówienie', cols: ['DAO dostaje', 'połączeń', 'błąd w drugim kroku'], rows: [['DataSource', '2', 'pierwszy zapis zostaje'], ['Connection od usługi', '1', 'rollback cofa oba']], cell: { '0,2': 'no', '1,2': 'ok' } }], note: 'Connection w parametrze znaczy: działam w Twojej transakcji.' }] },
    { plik: 'q-koniec', pytania: [11, 16, 73, 74], svg: ['przeplyw', { title: 'Bezpieczne wyłączanie programu',
      alt: 'Najpierw program przestaje przyjmować prośby, potem kończy rozpoczęte prace, a dopiero na końcu zamyka pulę połączeń.',
      steps: [{ code: 'stop', lines: ['nie przyjmuj', 'nowych próśb'], tone: 'host' }, { code: 'dokończ', lines: ['poczekaj na', 'trwające prace'], tone: 'net' }, { code: 'pool.close()', lines: ['dopiero teraz,', 'raz, w main'], tone: 'ok' }], note: 'Pulę zamyka ten, kto ją utworzył.' }] },
    { plik: 'q-warstwy', pytania: [19, 79], svg: ['tabele', { title: 'Trzy prośby, limit 2: co policzy licznik?',
      alt: 'Licznik na zewnątrz ogranicznika widzi trzy prośby, także odrzuconą. Licznik w środku widzi tylko dwie, które przeszły.',
      tables: [{ name: 'kolejność opakowań', cols: ['układ', 'licznik'], rows: [['licznik( limit( pula ) )', '3, razem z odrzuconą'], ['limit( licznik( pula ) )', '2, tylko udane']], cell: { '0,1': 'net', '1,1': 'host' } }], note: 'Zewnętrzne opakowanie widzi prośbę pierwsze.' }] },
  ],
};
