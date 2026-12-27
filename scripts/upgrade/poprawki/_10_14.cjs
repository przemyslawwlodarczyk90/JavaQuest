// 10/14 Pula polaczen (HikariCP): wypozyczenie i zwrot, wyczerpanie, rozmiar z rachunku, wyciek, brudne polaczenie, limity czasu, wiele kopii programu
const { A, J, Q, QUERY } = require('./_10_wspolne.cjs');
const IMP = ['java.sql.*', 'com.zaxxer.hikari.HikariConfig', 'com.zaxxer.hikari.HikariDataSource'];
const CON = 'java.util.concurrent.';
const POOL = `static HikariDataSource pool(String name, int size) {
    HikariConfig config = new HikariConfig();
    config.setJdbcUrl("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    config.setUsername("sa");
    config.setMaximumPoolSize(size);
    config.setConnectionTimeout(500); // ms czekania na wolne połączenie
    return new HikariDataSource(config);
}

`;
const B = QUERY + POOL;
const X = (klocki, body, importy = []) => A(klocki, body, 'Exception', [...IMP, ...importy]);
const PJ = (name, size = 1) => `var pool = new com.zaxxer.hikari.HikariDataSource();
pool.setJdbcUrl("jdbc:h2:mem:${name};DB_CLOSE_DELAY=-1");
pool.setMaximumPoolSize(${size});
`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Otwarcie połączenia z bazą trwa często dłużej niż samo zapytanie. Serwer z wieloma klientami nie może otwierać go za każdym razem. Rozwiązaniem jest pula: zestaw gotowych połączeń do wypożyczania.' },
    { naglowek: 'Problem: tworzenie Connection jest kosztowne', nowyNaglowek: 'Pula połączeń', tekst: 'Pula otwiera kilka połączeń i trzyma je otwarte. Program wypożycza jedno, robi swoje i oddaje. Następny używa tego samego.\n\nW Javie najczęściej spotkasz HikariCP. Spring Boot używa go domyślnie.' },
    { naglowek: 'Pula połączeń jak flota taksówek na postoju', nowyNaglowek: 'Jak wypożyczalnia rowerów', tekst: 'Nie kupujesz roweru na jedną przejażdżkę. Bierzesz wolny ze stojaka i odstawiasz. Gdy stojak jest pusty, czekasz, aż ktoś odda. Gdy ludzie nie oddają rowerów, po godzinie nie ma czym jeździć.' },
    { naglowek: 'Cykl pożyczania i zwracania połączenia', nowyNaglowek: 'Wypożycz, użyj, oddaj', tekst: 'Zwykłe `close()` znaczy tu „oddaj”, a nie „rozłącz”:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Jedno połączenie, wielu użytkowników',
      alt: 'Metoda wypożycza połączenie przez getConnection, wykonuje zapytanie, a close oddaje je do puli, gdzie czeka na następną metodę.',
      steps: [{ code: 'getConnection()', lines: ['weź wolne', 'albo czekaj'], tone: 'net' }, { code: 'zapytanie', lines: ['krótko'], tone: 'ok' }, { code: 'close()', lines: ['wraca do puli,', 'nadal otwarte'], tone: 'net' }, { code: 'następny', lines: ['dostaje', 'to samo'], tone: 'ok' }], note: 'Logowanie do bazy odbyło się tylko raz.' }] } },
    { naglowek: 'Konfiguracja HikariConfig', nowyNaglowek: 'Praktyka: utwórz pulę', tekst: 'Jedną, przy starcie programu:', kod: `HikariConfig config = new HikariConfig();
config.setJdbcUrl(url);
config.setUsername(user);
config.setPassword(password);
config.setMaximumPoolSize(10);          // najwyżej tyle połączeń
config.setConnectionTimeout(3_000);     // po 3 s czekania wyjątek
config.setPoolName("sklep");            // widać w logach

HikariDataSource pool = new HikariDataSource(config);   // zamknij na koniec programu` },
    { naglowek: 'Użycie puli: getConnection() / close() wielokrotnie', nowyNaglowek: 'Praktyka: używaj puli', tekst: 'Kod DAO wygląda tak samo jak z fabryką:', kod: `try (Connection connection = pool.getConnection();
     PreparedStatement statement = connection.prepareStatement("SELECT nazwa FROM towary WHERE nr = ?")) {
    statement.setInt(1, 7);
    …
}   // tu połączenie wraca do puli, także po wyjątku` },
    { naglowek: 'Co się dzieje, gdy pula jest wyczerpana', nowyNaglowek: 'Gdy zabraknie połączeń', tekst: 'Następny czeka w kolejce. Gdy minie `connectionTimeout`, dostaje wyjątek:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Pula ma 2 połączenia, przychodzą 4 prośby',
      alt: 'Dwie pierwsze prośby dostają połączenia. Trzecia czeka i dostaje połączenie oddane przez pierwszą. Czwarta czeka za długo i dostaje wyjątek.',
      tables: [{ name: 'connectionTimeout = 3 s', cols: ['prośba', 'co się dzieje', 'wynik'], rows: [['A', 'dostaje 1. połączenie', 'oddaje po 1 s'], ['B', 'dostaje 2. połączenie', 'nie oddaje wcale'], ['C', 'czeka 1 s', 'dostaje połączenie po A'], ['D', 'czeka 3 s', 'SQLTransientConnectionException']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'ok', '3,2': 'no' } }], note: 'Tu zawinił B, choć wyjątek dostał D.' }] } },
    { naglowek: 'minimumIdle, wykrywanie wycieków i metryki', nowyNaglowek: 'Ile połączeń?', tekst: 'Policz: ile próśb na sekundę razy ile sekund każda trzyma połączenie. 200 próśb po 0,02 s to średnio 4 zajęte połączenia. Dodaj zapas, np. 10.\n\nWięcej nie znaczy szybciej. Baza ma kilka procesorów, więc 200 zapytań naraz tylko sobie przeszkadza.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot: `spring.datasource.hikari.maximum-pool-size`, domyślnie 10.\n- Wykresy: połączenia zajęte, wolne i liczba czekających.\n- Wyjątek „Connection is not available, request timed out”.\n- PgBouncer: pula między wieloma programami a PostgreSQL.' },
    { naglowek: 'Pułapka: DAO trzymające jedno połączenie na stałe', nowyNaglowek: 'Pułapki', tekst: '- Brak `close()`: połączenie nie wraca i pula się kończy.\n- Nowa pula w każdej metodzie. To gorsze niż brak puli.\n- Wolna praca z wypożyczonym połączeniem, np. wysyłanie e-maila.\n- Metoda z połączeniem woła metodę, która bierze drugie. Przy pełnej puli obie czekają na siebie.\n- Ustawienie sesji zostaje dla następnego użytkownika.\n- Pięć kopii programu po 30 połączeń, a baza pozwala na 100.' },
    { naglowek: 'DAO monopolizujące jedno połączenie z puli', nowyNaglowek: 'Źle: połączenie w polu', tekst: 'Każde takie DAO zabiera jedno połączenie na zawsze:', kod: `class UserDao {
    private final Connection connection;

    UserDao(HikariDataSource pool) throws SQLException {
        this.connection = pool.getConnection();   // nigdy nie wróci
    }
}
// 10 takich DAO i pula 10: jedenaste zapytanie czeka i dostaje wyjątek` },
    { naglowek: 'Poprawka: pożyczanie połączenia per wywołanie metody', nowyNaglowek: 'Dobrze: na czas metody', tekst: 'W polu jest pula, a połączenie tylko na chwilę:', kod: `class UserDao {
    private final HikariDataSource pool;

    long count() throws SQLException {
        try (Connection connection = pool.getConnection();
             Statement statement = connection.createStatement();
             ResultSet row = statement.executeQuery("SELECT COUNT(*) FROM osoby")) {
            row.next();
            return row.getLong(1);
        }
    }
}` },
    { naglowek: 'Katalog: kluczowe ustawienia HikariConfig i metody HikariDataSource', nowyNaglowek: 'Najważniejsze ustawienia', tekst: '- `maximumPoolSize`: najwięcej połączeń, domyślnie 10.\n- `connectionTimeout`: ile czekać na wolne, domyślnie 30 s. Zwykle lepiej kilka sekund.\n- `maxLifetime`: po tym czasie połączenie jest wymieniane, domyślnie 30 min.\n- `leakDetectionThreshold`: ostrzega w logu, gdy ktoś trzyma połączenie za długo.\n- `getHikariPoolMXBean()`: liczby zajętych, wolnych i czekających.' },
    { naglowek: 'Kiedy pula naprawdę daje przewagę', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Serwer z wieloma klientami: pula.\n- Program uruchamiany raz dziennie: zwykłe połączenie wystarczy.\n- Funkcja w chmurze, która żyje chwilę: mała pula albo pula po stronie bazy.\n- Wiele kopii programu: podziel limit bazy między kopie.' },
    { naglowek: 'Podsumowanie', tekst: 'Pula trzyma otwarte połączenia, a `close()` oddaje je następnemu. Wypożyczaj na krótko i zawsze w `try`. Gdy pula się kończy, najpierw szukaj, kto nie oddaje, a dopiero potem ją powiększaj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz pulę z limitem 3 połączeń i wypisz jej adres oraz rozmiar.', hint: 'HikariConfig, potem HikariDataSource.', solution: X('', `HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:z1");
config.setUsername("sa");
config.setMaximumPoolSize(3);
try (HikariDataSource pool = new HikariDataSource(config)) {
    System.out.println(pool.getJdbcUrl() + ", najwyżej " + pool.getMaximumPoolSize());
}`) },
    2: { prompt: 'Utwórz tabelę i zapisz wiersz połączeniem z puli.', hint: 'Dwa bloki try: pula i połączenie.', solution: X(B, `try (HikariDataSource pool = pool("z2", 2)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE towary (nazwa VARCHAR(20))");
        System.out.println("zapisane: " + run(connection, "INSERT INTO towary VALUES ('kubek')"));
    } // wraca do puli
} // tu zamyka się cała pula`) },
    3: { prompt: 'Wypożycz i oddaj połączenie 10 razy, za każdym razem zapisując wiersz. Ile sesji widzi baza?', hint: 'INFORMATION_SCHEMA.SESSIONS w H2.', solution: X(B, `try (HikariDataSource pool = pool("z3", 1)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE towary (nr INT)");
    }
    for (int i = 0; i < 10; i++) try (Connection connection = pool.getConnection()) {
        run(connection, "INSERT INTO towary VALUES (?)", i);
    }
    try (Connection connection = pool.getConnection()) {
        System.out.println("wierszy " + number(connection, "SELECT COUNT(*) FROM towary") + ", sesji " + number(connection, "SELECT COUNT(*) FROM INFORMATION_SCHEMA.SESSIONS")); // 10 i 1
    }
}`) },
    4: { prompt: 'Nadaj puli nazwę. Sprawdź domyślny limit połączeń i czas czekania.', hint: 'Wartości odczytaj z uruchomionej puli.', solution: X('', `HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:z4");
config.setPoolName("sklep");
try (HikariDataSource pool = new HikariDataSource(config)) {
    System.out.println(pool.getPoolName() + ": najwyżej " + pool.getMaximumPoolSize() + ", czekanie " + pool.getConnectionTimeout() + " ms, życie " + pool.getMaxLifetime() / 60_000 + " min");
}`) },
    5: { prompt: 'Ustaw za krótki czas czekania i zobacz, co powie Hikari.', hint: 'Najmniej można 250 ms.', solution: X('', `HikariConfig config = new HikariConfig();
try {
    config.setConnectionTimeout(100);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
config.setConnectionTimeout(2_000); // klient sklepu nie będzie czekał domyślnych 30 s
System.out.println(config.getConnectionTimeout() + " ms");`) },
    6: { prompt: 'Udowodnij, że drugi użytkownik dostał to samo prawdziwe połączenie.', hint: 'SELECT SESSION_ID() w H2.', solution: X(B, `try (HikariDataSource pool = pool("z6", 1)) {
    long[] sessions = new long[2];
    Connection[] wrappers = new Connection[2];
    for (int i = 0; i < 2; i++) try (Connection connection = pool.getConnection()) {
        wrappers[i] = connection;
        sessions[i] = number(connection, "SELECT SESSION_ID()");
    }
    System.out.println("ta sama sesja w bazie: " + (sessions[0] == sessions[1])); // true
    System.out.println("ten sam obiekt w Javie: " + (wrappers[0] == wrappers[1])); // false: pula daje nowe opakowanie
}`) },
    7: { prompt: 'Porównaj czas 300 wypożyczeń z puli i 300 otwarć przez DriverManager.', hint: 'Rozgrzej program i patrz na ostatnią rundę.', solution: X(B, `try (HikariDataSource pool = pool("z7", 2)) {
    long pooled = 0, opened = 0;
    for (int round = 0; round < 5; round++) {
        long start = System.nanoTime();
        for (int i = 0; i < 300; i++) pool.getConnection().close();
        pooled = System.nanoTime() - start;
        start = System.nanoTime();
        for (int i = 0; i < 300; i++) DriverManager.getConnection("jdbc:h2:mem:z7", "sa", "").close();
        opened = System.nanoTime() - start;
    }
    System.out.println("pula szybsza: " + (pooled < opened)); // przez sieć różnica jest dużo większa
}`) },
    8: { prompt: 'Zajmij całą pulę i poproś o jeszcze jedno połączenie. Zmierz, ile trwało czekanie.', hint: 'SQLTransientConnectionException.', solution: X(B, `try (HikariDataSource pool = pool("z8", 2); Connection first = pool.getConnection(); Connection second = pool.getConnection()) {
    long start = System.nanoTime();
    try (Connection third = pool.getConnection()) {
        System.out.println("jest wolne");
    } catch (SQLTransientConnectionException e) {
        long waited = (System.nanoTime() - start) / 1_000_000;
        System.out.println("brak wolnych, czekał co najmniej 500 ms: " + (waited >= 490));
    }
}`) },
    9: { prompt: 'Zamknij pulę i spróbuj wziąć połączenie.', hint: 'isClosed() i SQLException.', solution: X(B, `HikariDataSource pool = pool("z9", 1);
pool.getConnection().close();
pool.close();
System.out.println("zamknięta: " + pool.isClosed());
try {
    pool.getConnection();
} catch (SQLException e) {
    System.out.println("nie wyda już połączenia");
}`) },
    10: { prompt: 'Wypisz liczbę zajętych i wolnych połączeń przed wypożyczeniem, w trakcie i po.', hint: 'getHikariPoolMXBean().', solution: X(B, `try (HikariDataSource pool = pool("z10", 1)) {
    var state = pool.getHikariPoolMXBean();
    System.out.println("przed: zajęte " + state.getActiveConnections());
    try (Connection connection = pool.getConnection()) {
        System.out.println("w trakcie: zajęte " + state.getActiveConnections() + ", wolne " + state.getIdleConnections());
    }
    System.out.println("po: zajęte " + state.getActiveConnections() + ", wolne " + state.getIdleConnections());
}`) },
    11: { prompt: 'Napisz DAO z pulą w polu. Każda metoda wypożycza połączenie na chwilę.', hint: 'Po każdej metodzie zajętych powinno być 0.', solution: X(B + `record PersonDao(HikariDataSource pool) {
    void insert(String name) throws SQLException {
        try (Connection connection = pool.getConnection()) {
            run(connection, "INSERT INTO osoby VALUES (?)", name);
        }
    }

    List<String> findAll() throws SQLException {
        try (Connection connection = pool.getConnection()) {
            return query(connection, "SELECT imie FROM osoby ORDER BY imie", row -> row.getString(1));
        }
    }
}

`, `try (HikariDataSource pool = pool("z11", 1)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE osoby (imie VARCHAR(10))");
    }
    PersonDao people = new PersonDao(pool);
    for (String name : List.of("Olek", "Anna", "Ewa")) people.insert(name);
    System.out.println(people.findAll() + ", zajęte " + pool.getHikariPoolMXBean().getActiveConnections());
}`) },
    12: { prompt: 'Zrób wyciek: metoda bez close(). Po ilu wywołaniach pula 3 połączeń się skończy?', hint: 'Połączenie bez try nigdy nie wraca.', solution: X(B, `HikariDataSource pool = pool("z12", 3);
List<Connection> lost = new ArrayList<>();
int calls = 0;
try {
    while (true) {
        lost.add(pool.getConnection()); // zapomniane close()
        calls++;
    }
} catch (SQLTransientConnectionException e) {
    System.out.println("udało się " + calls + " razy, potem wyjątek");
}
for (Connection connection : lost) connection.close();
try (Connection connection = pool.getConnection()) {
    System.out.println("po oddaniu znów działa: " + connection.isValid(1));
}
pool.close();`) },
    13: { prompt: 'Uruchom 10 wątków po 5 zapisów przy puli 3 połączeń.', hint: 'Wątki poczekają na swoją kolej.', solution: X(B, `try (HikariDataSource pool = pool("z13", 3)) {
    pool.setConnectionTimeout(5_000);
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE wpisy (nr INT)");
    }
    try (var threads = Executors.newFixedThreadPool(10)) {
        List<Future<?>> tasks = new ArrayList<>();
        for (int i = 0; i < 10; i++) tasks.add(threads.submit(() -> {
            for (int j = 0; j < 5; j++) try (Connection connection = pool.getConnection()) {
                run(connection, "INSERT INTO wpisy VALUES (?)", j);
            }
            return null;
        }));
        for (Future<?> task : tasks) task.get(); // pokaże wyjątek z wątku
    }
    try (Connection connection = pool.getConnection()) {
        System.out.println("wpisów " + number(connection, "SELECT COUNT(*) FROM wpisy") + ", połączeń najwyżej 3: " + (pool.getHikariPoolMXBean().getTotalConnections() <= 3));
    }
}`, [CON + 'Executors', CON + 'Future']) },
    14: { prompt: 'Policz potrzebną pulę z ruchu: prośby na sekundę i czas trzymania połączenia.', hint: 'Mnożenie, a wynik w górę.', solution: A(`static int needed(int requestsPerSecond, int heldMillis) {
    return (int) Math.ceil(requestsPerSecond * heldMillis / 1000.0);
}

`, `System.out.println("200 na s po 20 ms: " + needed(200, 20));   // 4
System.out.println("200 na s po 500 ms: " + needed(200, 500)); // 100: skróć trzymanie, zamiast powiększać pulę
System.out.println("30 na s po 50 ms: " + needed(30, 50));
// to średnia: na chwilowy tłok dodaj zapas`) },
    15: { prompt: 'Zostaw zmianę bez commit i oddaj połączenie. Co zobaczy następny?', hint: 'Hikari cofa niezakończoną transakcję.', solution: X(B, `try (HikariDataSource pool = pool("z15", 1)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE osoby (imie VARCHAR(10))");
        connection.setAutoCommit(false);
        run(connection, "INSERT INTO osoby VALUES ('Anna')");
    } // brak commit
    try (Connection connection = pool.getConnection()) {
        System.out.println("osób " + number(connection, "SELECT COUNT(*) FROM osoby") + ", autocommit " + connection.getAutoCommit()); // 0 i true
    }
}`) },
    16: { prompt: 'Pokaż, że ustawienie sesji przechodzi na następnego użytkownika połączenia.', hint: 'W H2: SET @klient = \'Anna\'.', solution: X(B, `try (HikariDataSource pool = pool("z16", 1)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "SET @klient = 'Anna'");
    }
    try (Connection connection = pool.getConnection()) { // inna osoba
        System.out.println(query(connection, "SELECT @klient", row -> row.getString(1))); // [Anna]!
        run(connection, "SET @klient = NULL"); // sprzątaj w finally tam, gdzie ustawiasz
    }
}`) },
    17: { prompt: 'Zrób metodę, która trzyma połączenie i woła drugą, biorącą następne. Pokaż kłopot przy puli 1.', hint: 'Popraw, podając połączenie dalej.', solution: X(B + `static long count(HikariDataSource pool) throws SQLException {
    try (Connection connection = pool.getConnection()) {
        return count(connection);
    }
}

static long count(Connection connection) {
    return number(connection, "SELECT 1");
}

`, `try (HikariDataSource pool = pool("z17", 1); Connection outer = pool.getConnection()) {
    try {
        count(pool); // czeka na połączenie, które sami trzymamy
    } catch (SQLTransientConnectionException e) {
        System.out.println("czeka na samego siebie");
    }
    System.out.println("z podanym połączeniem: " + count(outer));
}`) },
    18: { prompt: 'Zmierz, jak długo praca trzyma połączenie, gdy w środku jest wolna czynność. Wynieś ją na zewnątrz.', hint: 'Thread.sleep zamiast wysyłania e-maila.', solution: X(B + `static void sendMail() throws InterruptedException {
    Thread.sleep(100);
}

`, `try (HikariDataSource pool = pool("z18", 1)) {
    long start = System.nanoTime();
    try (Connection connection = pool.getConnection()) {
        number(connection, "SELECT 1");
        sendMail(); // nikt inny nie skorzysta z tego połączenia
    }
    long inside = System.nanoTime() - start;
    start = System.nanoTime();
    try (Connection connection = pool.getConnection()) {
        number(connection, "SELECT 1");
    }
    long outside = System.nanoTime() - start;
    sendMail(); // połączenie już oddane
    System.out.println("trzymane krócej co najmniej 5 razy: " + (inside > 5 * outside));
}`) },
    19: { prompt: 'Zrób transakcję na połączeniu z puli: przelew z rollbackiem po błędzie.', hint: 'setAutoCommit(false), commit, rollback.', solution: X(B, `try (HikariDataSource pool = pool("z19", 1)) {
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE konta (nr INT, saldo INT CHECK (saldo >= 0))");
        run(connection, "INSERT INTO konta VALUES (1, 100), (2, 0)");
    }
    for (int amount : new int[]{30, 500}) try (Connection connection = pool.getConnection()) {
        connection.setAutoCommit(false);
        try {
            run(connection, "UPDATE konta SET saldo = saldo + ? WHERE nr = 2", amount);
            run(connection, "UPDATE konta SET saldo = saldo - ? WHERE nr = 1", amount);
            connection.commit();
        } catch (DataException e) {
            connection.rollback();
            System.out.println(amount + ": za mało pieniędzy");
        }
    }
    try (Connection connection = pool.getConnection()) {
        System.out.println(query(connection, "SELECT saldo FROM konta ORDER BY nr", row -> row.getInt(1))); // [70, 30]
    }
}`) },
    20: { prompt: 'Pokaż raport stanu puli i ostrzeżenie, gdy ktoś czeka w kolejce.', hint: 'getThreadsAwaitingConnection().', solution: X(B + `static String report(HikariDataSource pool) {
    var state = pool.getHikariPoolMXBean();
    return "zajęte " + state.getActiveConnections() + "/" + pool.getMaximumPoolSize() + ", czeka " + state.getThreadsAwaitingConnection()
            + (state.getThreadsAwaitingConnection() > 0 ? " UWAGA" : "");
}

`, `try (HikariDataSource pool = pool("z20", 1); var threads = Executors.newSingleThreadExecutor()) {
    pool.setConnectionTimeout(5_000);
    Future<Boolean> waiting;
    try (Connection busy = pool.getConnection()) {
        waiting = threads.submit(() -> {
            try (Connection connection = pool.getConnection()) {
                return connection.isValid(1);
            }
        });
        while (pool.getHikariPoolMXBean().getThreadsAwaitingConnection() == 0) Thread.sleep(5);
        System.out.println(report(pool));
    }
    waiting.get();
    System.out.println(report(pool));
}`, [CON + 'Executors', CON + 'Future']) },
    21: { prompt: 'Pokaż błąd: nowa pula w każdej metodzie. Policz utworzone pule i popraw.', hint: 'Pula powstaje raz, przy starcie.', solution: X(B + `static int created;

static HikariDataSource counted(String name) {
    created++;
    return pool(name, 2);
}

`, `for (int i = 0; i < 3; i++) try (HikariDataSource pool = counted("z21"); Connection connection = pool.getConnection()) {
    number(connection, "SELECT 1");
}
System.out.println("źle, pul: " + created); // 3, a każda otwierała własne połączenia
created = 0;
try (HikariDataSource pool = counted("z21")) {
    for (int i = 0; i < 3; i++) try (Connection connection = pool.getConnection()) {
        number(connection, "SELECT 1");
    }
}
System.out.println("dobrze, pul: " + created);`) },
    22: { prompt: 'Zerwij prawdziwe połączenie i sprawdź, że pula wyda sprawne.', hint: 'unwrap(Connection.class).close() zamyka je naprawdę.', solution: X(B, `try (HikariDataSource pool = pool("z22", 1)) {
    pool.setConnectionTimeout(3_000);
    long before;
    Connection real;
    try (Connection connection = pool.getConnection()) {
        before = number(connection, "SELECT SESSION_ID()");
        real = connection.unwrap(Connection.class); // prawdziwe połączenie spod opakowania
    }
    real.close(); // jakby sieć zerwała wolne połączenie w puli
    Thread.sleep(600); // krótko używane połączenia Hikari wydaje bez sprawdzania
    try (Connection connection = pool.getConnection()) {
        System.out.println("nowe, sprawne połączenie: " + (number(connection, "SELECT SESSION_ID()") != before));
    }
}`) },
    23: { prompt: 'Uruchom program ze złym adresem bazy. Wymuś błąd na starcie, a nie przy pierwszym kliencie.', hint: 'new HikariDataSource(config) domyślnie sprawdza połączenie.', solution: X('', `HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:z23;IFEXISTS=TRUE"); // takiej bazy nie ma
config.setConnectionTimeout(500);
config.setInitializationFailTimeout(1); // domyślnie też 1: nieudana próba zatrzymuje start
try (HikariDataSource pool = new HikariDataSource(config)) {
    System.out.println("wystartował");
} catch (RuntimeException e) {
    System.out.println("nie startuję: " + e.getClass().getSimpleName());
}`) },
    24: { prompt: 'Zrób dwie pule: do szybkich zapytań klientów i małą do raportów. Zajmij raporty i sprawdź sklep.', hint: 'Wolne raporty nie zabiorą połączeń sklepowi.', solution: X(B, `try (HikariDataSource shop = pool("z24", 3); HikariDataSource reports = pool("z24", 1); Connection longReport = reports.getConnection()) {
    try (Connection connection = shop.getConnection()) {
        System.out.println("sklep działa: " + number(connection, "SELECT 1"));
    }
    try (Connection connection = reports.getConnection()) {
        System.out.println("raport działa");
    } catch (SQLTransientConnectionException e) {
        System.out.println("drugi raport musi poczekać");
    }
}`) },
    25: { prompt: 'Podziel limit bazy na kopie programu i zostaw rezerwę dla administratora.', hint: 'Podczas wdrożenia działa też jedna dodatkowa kopia.', solution: A(`static int perCopy(int databaseLimit, int reserve, int copies) {
    return (databaseLimit - reserve) / (copies + 1); // +1: stara i nowa kopia naraz przy wdrożeniu
}

`, `System.out.println("4 kopie: " + perCopy(100, 10, 4));   // 18
System.out.println("20 kopii: " + perCopy(100, 10, 20)); // 4: czas na pulę po stronie bazy
System.out.println("sprawdzenie: " + (perCopy(100, 10, 4) * 5 + 10 <= 100));`) },
    26: { prompt: 'Napisz własną, prostą pulę na kolejce blokującej. Czego jej brakuje?', hint: 'ArrayBlockingQueue i poll z limitem czasu.', solution: X(QUERY + `static class TinyPool {
    private final BlockingQueue<Connection> free;

    TinyPool(int size, String url) throws SQLException {
        free = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) free.add(DriverManager.getConnection(url));
    }

    Connection take() throws SQLException, InterruptedException {
        Connection connection = free.poll(200, TimeUnit.MILLISECONDS);
        if (connection == null) throw new SQLTransientConnectionException("brak wolnych połączeń");
        return connection;
    }

    void giveBack(Connection connection) {
        free.add(connection);
    }
}

`, `TinyPool pool = new TinyPool(1, "jdbc:h2:mem:z26");
Connection connection = pool.take();
try {
    pool.take();
} catch (SQLTransientConnectionException e) {
    System.out.println(e.getMessage());
}
pool.giveBack(connection);
System.out.println("po oddaniu: " + number(pool.take(), "SELECT 1"));
// brakuje: wymiany zerwanych, cofania transakcji, close() jako oddania, ochrony przed podwójnym oddaniem`, [CON + 'BlockingQueue', CON + 'ArrayBlockingQueue', CON + 'TimeUnit']) },
    27: { prompt: 'Zmierz 40 prac przy puli 1 i 8. Każda praca zajmuje połączenie na 20 ms.', hint: 'Praca śpi, więc procesor nie przeszkadza.', solution: X(B + `static long measure(HikariDataSource pool) throws Exception {
    pool.setConnectionTimeout(10_000);
    try (var threads = Executors.newFixedThreadPool(8)) {
        long start = System.nanoTime();
        List<Future<?>> tasks = new ArrayList<>();
        for (int i = 0; i < 40; i++) tasks.add(threads.submit(() -> {
            try (Connection connection = pool.getConnection()) {
                Thread.sleep(20); // udaje wolne zapytanie
            }
            return null;
        }));
        for (Future<?> task : tasks) task.get();
        return (System.nanoTime() - start) / 1_000_000;
    }
}

`, `try (HikariDataSource small = pool("z27a", 1); HikariDataSource big = pool("z27b", 8)) {
    long one = measure(small), eight = measure(big);
    System.out.println("pula 1 co najmniej 3 razy wolniejsza: " + (one > 3 * eight));
}
// prawdziwe zapytania zużywają procesor i dysk bazy, więc zysk kończy się szybciej`, [CON + 'Executors', CON + 'Future']) },
    28: { prompt: 'Przygotuj pulę z obiektu ustawień i sprawdź zakresy przed jej utworzeniem.', hint: 'Rekord ze sprawdzeniem w konstruktorze.', solution: X(`record PoolSettings(String url, int size, int waitMillis) {
    PoolSettings {
        if (!url.startsWith("jdbc:")) throw new IllegalArgumentException("zły adres");
        if (size < 1 || size > 50) throw new IllegalArgumentException("pula od 1 do 50, a jest " + size);
        if (waitMillis < 250 || waitMillis > 10_000) throw new IllegalArgumentException("czekanie od 250 do 10000 ms");
    }

    HikariDataSource open() {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(url);
        config.setMaximumPoolSize(size);
        config.setConnectionTimeout(waitMillis);
        return new HikariDataSource(config);
    }
}

`, `try (HikariDataSource pool = new PoolSettings("jdbc:h2:mem:z28", 5, 2_000).open()) {
    System.out.println("pula " + pool.getMaximumPoolSize());
}
try {
    new PoolSettings("jdbc:h2:mem:z28", 500, 2_000);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`) },
    29: { prompt: 'Napisz test na wyciek: po każdej operacji liczba zajętych połączeń ma być 0.', hint: 'Jedna z operacji celowo nie oddaje.', solution: X(B + `interface Operation {
    void run(HikariDataSource pool) throws SQLException;
}

`, `Map<String, Operation> operations = new LinkedHashMap<>();
operations.put("lista", pool -> {
    try (Connection connection = pool.getConnection()) {
        number(connection, "SELECT 1");
    }
});
operations.put("raport", pool -> number(pool.getConnection(), "SELECT 1")); // brak try
for (var entry : operations.entrySet()) try (HikariDataSource pool = pool("z29", 2)) {
    entry.getValue().run(pool);
    int active = pool.getHikariPoolMXBean().getActiveConnections();
    System.out.println(entry.getKey() + ": " + (active == 0 ? "oddaje" : "WYCIEK, zajęte " + active));
}`) },
    30: { prompt: 'Złóż sklep: pula z ustawień, DAO z podanym połączeniem, usługa z transakcją, 20 klientów naraz i raport stanu.', hint: 'Połącz zadania 13, 19, 20 i 29.', solution: X(B + `record StockDao(Connection connection) {
    boolean take(String product) {
        return run(connection, "UPDATE stan SET sztuk = sztuk - 1 WHERE towar = ? AND sztuk > 0", product) == 1;
    }
}

record OrderDao(Connection connection) {
    void insert(String customer) {
        run(connection, "INSERT INTO zamowienia VALUES (?)", customer);
    }
}

record ShopService(HikariDataSource pool) {
    boolean buy(String customer) throws SQLException {
        try (Connection connection = pool.getConnection()) { // jedno połączenie na całą transakcję
            connection.setAutoCommit(false);
            try {
                boolean taken = new StockDao(connection).take("kubek");
                if (taken) new OrderDao(connection).insert(customer);
                connection.commit();
                return taken;
            } catch (RuntimeException e) {
                connection.rollback();
                throw e;
            }
        }
    }
}

`, `try (HikariDataSource pool = pool("z30", 4)) {
    pool.setConnectionTimeout(5_000);
    try (Connection connection = pool.getConnection()) {
        run(connection, "CREATE TABLE stan (towar VARCHAR(10) PRIMARY KEY, sztuk INT)");
        run(connection, "CREATE TABLE zamowienia (klient VARCHAR(20))");
        run(connection, "INSERT INTO stan VALUES ('kubek', 7)");
    }
    ShopService shop = new ShopService(pool);
    int bought = 0;
    try (var threads = Executors.newFixedThreadPool(20)) {
        List<Future<Boolean>> results = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            String customer = "klient " + i;
            results.add(threads.submit(() -> shop.buy(customer)));
        }
        for (Future<Boolean> result : results) if (result.get()) bought++;
    }
    try (Connection connection = pool.getConnection()) {
        System.out.println("kupiło " + bought + ", zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", zostało " + number(connection, "SELECT sztuk FROM stan")); // 7, 7, 0
    }
    var state = pool.getHikariPoolMXBean();
    System.out.println("zajęte " + state.getActiveConnections() + ", czeka " + state.getThreadsAwaitingConnection());
}`, [CON + 'Executors', CON + 'Future']) },
  },
  quiz: {
    1: Q('D', 'Po co serwerowi pula połączeń?', ['Żeby baza przechowywała mniej wierszy w tabelach', 'Żeby zapytania SQL pisały się same z nazw metod', 'Żeby nie trzeba było podawać loginu i hasła', 'Żeby używać ponownie otwartych połączeń'], 'Otwarcie to sieć, szyfrowanie i logowanie. Pula robi to raz, a potem tylko wypożycza.'),
    2: J('B', 'Co robi close() na połączeniu z puli? Co wypisze:', ['0', '1', '2', 'Błąd'], 'Połączenie wróciło do puli i czeka na następnego. Prawdziwe rozłączenie robi dopiero pula.', PJ('q2') + `Connection borrowed = pool.getConnection();
borrowed.close();
System.out.println(pool.getHikariPoolMXBean().getIdleConnections());`),
    3: J('A', 'Połączenie jest w użyciu. Co wypisze:', ['1', '0', '10', 'Błąd'], 'getActiveConnections() liczy wypożyczone. Po try z zasobem powinno wrócić do zera.', PJ('q3', 5) + `Connection borrowed = pool.getConnection();
System.out.println(pool.getHikariPoolMXBean().getActiveConnections());`),
    4: J('C', 'Po oddaniu do puli pytamy, czy zamknięte. Co wypisze:', ['false', 'null', 'true', 'Błąd'], 'Dla Ciebie jest zamknięte: opakowania nie wolno już używać. Prawdziwe połączenie w środku żyje dalej.', PJ('q4') + `Connection borrowed = pool.getConnection();
borrowed.close();
System.out.println(borrowed.isClosed());`),
    5: J('D', 'Pula ma jedno połączenie i jest ono zajęte. Co wypisze:', ['mam drugie', 'null', 'Wisi bez końca', 'brak wolnych'], 'Druga prośba czekała 300 ms i dostała SQLTransientConnectionException. Domyślnie czekałaby 30 sekund.', PJ('q5') + `pool.setConnectionTimeout(300);
Connection first = pool.getConnection();
try {
    pool.getConnection();
    System.out.println("mam drugie");
} catch (SQLTransientConnectionException e) {
    System.out.println("brak wolnych");
}`),
    6: J('B', 'Transakcja bez commit, potem close(). Ile wierszy zobaczy następny?', ['1', '0', '2', 'Błąd'], 'HikariCP przy oddaniu cofa niezakończoną transakcję. Nie licz na zapis bez commit.', PJ('q6') + `try (Connection c = pool.getConnection()) {
    c.createStatement().execute("CREATE TABLE osoby (id INT)");
    c.setAutoCommit(false);
    c.createStatement().executeUpdate("INSERT INTO osoby VALUES (1)");
}
ResultSet row = pool.getConnection().createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    7: J('A', 'Poprzedni użytkownik wyłączył autocommit. Co dostanie następny?', ['true', 'false', 'null', 'Błąd'], 'HikariCP przywraca autocommit, izolację i tryb odczytu. Nie zna jednak ustawień zrobionych poleceniem SQL.', PJ('q7') + `Connection first = pool.getConnection();
first.setAutoCommit(false);
first.close();
System.out.println(pool.getConnection().getAutoCommit());`),
    8: J('C', 'Ustawienie zrobione w SQL. Co zobaczy następny użytkownik?', ['null', 'Błąd', 'Anna', 'pusty tekst'], 'To ta sama sesja bazy, więc zmienna została. Tak dane jednego klienta mogą trafić do drugiego. Sprzątaj po sobie.', PJ('q8') + `try (Connection c = pool.getConnection()) {
    c.createStatement().execute("SET @klient = 'Anna'");
}
ResultSet row = pool.getConnection().createStatement().executeQuery("SELECT @klient");
row.next();
System.out.println(row.getString(1));`),
    9: J('D', 'Pula została zamknięta. Co wypisze:', ['połączono', 'null', 'true', 'pula zamknięta'], 'Zamknięta pula nie wyda już nic. close() na puli wołaj raz, na końcu programu.', PJ('q9') + `pool.getConnection().close();
pool.close();
try {
    pool.getConnection();
    System.out.println("połączono");
} catch (SQLException e) {
    System.out.println("pula zamknięta");
}`),
    10: J('B', 'Domyślny limit połączeń. Co wypisze:', ['1', '10', '100', '-1'], 'Bez ustawienia HikariCP pozwala na 10 połączeń. Często to wystarczy.', `var pool = new com.zaxxer.hikari.HikariDataSource();
pool.setJdbcUrl("jdbc:h2:mem:q10");
pool.getConnection().close();
System.out.println(pool.getMaximumPoolSize());`),
    11: J('A', 'close() wywołano dwa razy. Ile wolnych połączeń jest w puli?', ['1', '2', '0', 'Błąd'], 'Drugie close() na tym samym opakowaniu nic nie robi. Połączenie nie trafi do puli podwójnie.', PJ('q11') + `Connection borrowed = pool.getConnection();
borrowed.close();
borrowed.close();
System.out.println(pool.getHikariPoolMXBean().getIdleConnections());`),
    12: J('C', 'Dwa wypożyczenia jedno po drugim z puli o rozmiarze 1. Czy to ta sama sesja bazy?', ['false', 'null', 'true', 'Błąd'], 'Połączenie zostało otwarte raz. Dlatego drugie wypożyczenie jest prawie darmowe.', PJ('q12') + `int[] session = new int[2];
for (int i = 0; i < 2; i++) try (Connection c = pool.getConnection()) {
    ResultSet row = c.createStatement().executeQuery("SELECT SESSION_ID()");
    row.next();
    session[i] = row.getInt(1);
}
System.out.println(session[0] == session[1]);`),
    13: J('D', '200 próśb na sekundę, każda trzyma połączenie 20 ms. Ile jest średnio zajętych?', ['200', '20', '10', '4'], '200 × 0,02 s = 4. Do średniej dodaj zapas na chwile większego ruchu.', `int perSecond = 200, heldMillis = 20;
System.out.println(perSecond * heldMillis / 1000);`),
    14: Q('A', 'Co się dzieje, gdy wszystkie połączenia są zajęte?', ['Następny czeka, a po limicie czasu dostaje wyjątek', 'Pula otwiera dowolnie wiele dodatkowych połączeń', 'Pula zabiera połączenie temu, kto trzyma je najdłużej', 'Baza kasuje najstarsze zapytanie i zwalnia miejsce'], 'Limit czekania to connectionTimeout. Pula nikomu nie odbiera wypożyczonego połączenia.'),
    15: Q('C', 'Wyjątek „Connection is not available, request timed out after 30000ms”. Od czego zacząć?', ['Od powiększenia puli do 500', 'Od zmiany hasła do bazy', 'Od sprawdzenia, kto trzyma połączenia i jak długo', 'Od usunięcia limitu czasu, żeby wszyscy poczekali'], 'Zwykle winny jest brak close(), wolne zapytanie albo praca niezwiązana z bazą w środku transakcji.'),
    16: Q('B', 'Po ustawieniu puli na 200 zamiast 10 zapytania zwolniły. Dlaczego?', ['HikariCP działa tylko do stu połączeń', 'Baza ma kilka procesorów, a 200 zapytań naraz walczy o nie', 'Java dzieli pamięć na 200 równych części', 'Połączenia sprawdzają się nawzajem co milisekundę'], 'Do tego każde połączenie zajmuje pamięć bazy. Krótka kolejka przed bazą bywa szybsza niż tłok w środku.'),
    17: Q('D', 'Która część kodu powinna utworzyć pulę?', ['Każda metoda DAO na swój użytek', 'Konstruktor każdego DAO', 'Klasa z danymi klienta', 'Start programu, jeden raz'], 'Pula w metodzie otwiera i zamyka kilka połączeń dla jednego zapytania. To gorsze niż DriverManager.'),
    18: Q('A', 'DAO w konstruktorze wypożycza połączenie i trzyma je w polu. Co z tego wyniknie?', ['Jedno miejsce w puli jest zajęte na zawsze', 'Zapytania będą szybsze dla wszystkich klientów', 'Pula sama zabierze je po każdej metodzie', 'Połączenie zamieni się w dwa mniejsze'], 'W polu trzymaj pulę, a połączenie wypożyczaj na czas metody.'),
    19: Q('C', 'Metoda z połączeniem i otwartą transakcją wysyła e-mail przez 3 sekundy. Co poprawić?', ['Dodać drugą pulę tylko dla e-maili', 'Wydłużyć connectionTimeout do minuty', 'Zakończyć transakcję, oddać połączenie i dopiero wysłać', 'Wysyłać e-mail w połowie transakcji, przed UPDATE'], 'Przez 3 sekundy połączenie nic nie robi, a inni czekają. Trzyma też blokady wierszy.'),
    20: Q('B', 'Pula 10, 10 wątków. Każdy ma jedno połączenie i prosi o drugie. Co się stanie?', ['Pula powiększy się do 20', 'Wszystkie czekają na siebie aż do limitu czasu', 'Drugie prośby dostaną pierwsze połączenie', 'Pierwsze połączenia zamkną się same'], 'Nikt nie odda, dopóki nie dostanie. Podawaj otwarte połączenie dalej jako parametr.'),
    21: Q('D', 'Po czym poznać wyciek połączeń na wykresie?', ['Zajęte skaczą od 0 do 3 w ciągu dnia', 'Wolnych jest zawsze tyle samo co zajętych', 'Liczba zapytań spada tylko w nocy', 'Zajęte rosną schodkami i nigdy nie spadają'], 'Każdy schodek to jedno nieoddane połączenie. Restart pomaga tylko na chwilę.'),
    22: Q('A', 'leakDetectionThreshold=10000. Co zrobi HikariCP?', ['Wypisze ostrzeżenie z miejscem w kodzie, gdy ktoś trzyma dłużej niż 10 s', 'Zabierze połączenie po 10 sekundach i od razu odda je następnemu klientowi', 'Pozwoli na 10 tysięcy zgubionych połączeń', 'Wyśle do bazy polecenie przerwania zapytania'], 'To tylko wskazówka, ale z wypisanym śladem wywołań. Długi raport też ją wywoła, choć wyciekiem nie jest.'),
    23: Q('C', 'Po co maxLifetime?', ['Określa, jak długo wolno trwać jednemu zapytaniu', 'Ustala, kiedy hasło do bazy przestaje działać', 'Wymienia stare połączenia, zanim zerwie je sieć lub baza', 'Mówi, jak długo klient czeka na wolne połączenie'], 'Ustaw go trochę krócej niż limit zapory lub bazy. Wymiana dotyczy połączeń, których nikt akurat nie używa.'),
    24: Q('B', 'Zapora zrywa bezczynne połączenia po 10 minutach. Jak ustawić maxLifetime?', ['Na godzinę, żeby rzadziej je wymieniać', 'Na mniej niż 10 minut, np. 9', 'Na zero, bo wtedy połączenia są wieczne', 'Na dokładnie 10 minut i ani sekundy mniej'], 'Pomóc może też keepaliveTime, które co pewien czas sprawdza wolne połączenia.'),
    25: Q('D', 'Cztery kopie programu, każda z pulą 30. PostgreSQL ma max_connections=100. Co się stanie przy dużym ruchu?', ['PostgreSQL sam podniesie limit do 120', 'Kopie po równo podzielą się połączeniami', 'Nic, limit bazy dotyczy tylko jednego programu', 'Część prób dostanie „too many clients already”'], '4 × 30 = 120. Policz wszystkie kopie, narzędzia i zapas dla administratora.'),
    26: Q('A', 'Podczas wdrożenia działają na chwilę stara i nowa kopia. Co to znaczy dla puli?', ['Policz limit także dla dodatkowych kopii', 'Nic, nowa kopia przejmie otwarte połączenia', 'Trzeba wyłączyć bazę na czas wdrożenia', 'Pula nowej kopii musi mieć rozmiar zero'], 'Połączenia należą do procesu i nie przechodzą do innego.'),
    27: Q('C', 'Co to jest PgBouncer?', ['Zamiennik HikariCP pisany w Javie', 'Narzędzie do kopii zapasowych PostgreSQL', 'Pula między programami a PostgreSQL, wspólna dla wielu kopii', 'Rozszerzenie, które przyspiesza polecenie SELECT'], 'Przydaje się przy dziesiątkach kopii. W trybie transakcji nie można polegać na ustawieniach sesji.'),
    28: Q('B', 'Raport trwa 2 minuty i co rano zajmuje wszystkie połączenia sklepu. Co pomoże?', ['Większy connectionTimeout dla klientów sklepu', 'Osobna, mała pula dla raportów', 'Uruchamianie raportu w kilku kopiach naraz', 'Usunięcie puli i powrót do DriverManager'], 'Raporty zajmą najwyżej swoje 1–2 połączenia. Jeszcze lepiej czytać je z kopii bazy.'),
    29: Q('D', 'connectionTimeout domyślnie to 30 s. Czemu często ustawia się 2–5 s?', ['Bo baza nie pozwala czekać dłużej', 'Bo krótszy czas powiększa pulę', 'Bo HikariCP zaokrągla do pięciu', 'Bo klient i tak nie będzie tyle czekał, a zajęte wątki się zbierają'], 'Szybki błąd pozwala wyświetlić komunikat i chroni resztę serwera.'),
    30: Q('A', 'connectionTimeout a limit czasu zapytania. Jaka jest różnica?', ['Pierwszy to czekanie na połączenie z puli, drugi na wynik SQL', 'To dwie nazwy tego samego ustawienia', 'Pierwszy dotyczy bazy H2, drugi PostgreSQL', 'Pierwszy ustawia baza, drugi przeglądarka klienta'], 'Zapytanie może trwać godzinę mimo connectionTimeout=3 s. Dla niego jest setQueryTimeout albo ustawienie bazy.'),
    31: Q('C', 'Spring Boot: jak zmienić limit połączeń?', ['@PoolSize(20) nad każdym DAO', 'spring.pool=20 w pliku pom.xml', 'spring.datasource.hikari.maximum-pool-size=20', 'Trzeba napisać własną pulę od zera'], 'HikariCP dochodzi razem ze starterem JDBC lub JPA.'),
    32: Q('B', 'Pula jest pusta, bo program dopiero startuje i baza nie działa. Kiedy lepiej się o tym dowiedzieć?', ['Przy pierwszym zamówieniu klienta', 'Od razu, przez nieudany start', 'Po tygodniu, z raportu', 'Wcale, pula poczeka na bazę w ciszy'], 'new HikariDataSource(config) domyślnie próbuje się połączyć i rzuca wyjątek.'),
    33: Q('D', 'new HikariDataSource() bez konfiguracji, a potem settery. Kiedy powstają połączenia?', ['Od razu przy ustawieniu adresu bazy', 'Przy kompilacji', 'Przy ustawieniu rozmiaru', 'Przy pierwszym getConnection()'], 'Wtedy zły adres wyjdzie dopiero przy pierwszym użyciu. Konstruktor z HikariConfig sprawdza wcześniej.'),
    34: Q('A', 'Gdzie zamknąć pulę?', ['Raz, przy zamykaniu programu', 'Po każdym zapytaniu', 'W metodzie close() każdego DAO', 'Nigdzie, bo zamknie ją następne getConnection()'], 'DAO zamyka tylko wypożyczone połączenie. Spring zamyka pulę sam przy wyłączaniu.'),
    35: Q('C', 'Test sprawdza operację. Jak wykryć w nim wyciek połączenia?', ['Uruchomić test w niedzielę wieczorem', 'Sprawdzić, czy tabela ma klucz główny', 'Po operacji sprawdzić, że zajętych jest 0', 'Zmierzyć, czy trwa krócej niż sekundę'], 'Drugi sposób: pula o rozmiarze 1 i dwa wywołania. Przy wycieku drugie nie dostanie połączenia.'),
    36: Q('B', 'try { c = pool.getConnection(); …; c.close(); } catch …. Co jest źle?', ['Nic, close() jest na końcu i to wystarczy', 'Wyjątek w środku pominie close()', 'close() trzeba wywołać dwa razy', 'getConnection() nie może być w try'], 'Wyciek pojawia się tylko przy błędach, więc trudno go znaleźć. Użyj try z zasobem.'),
    37: Q('D', 'Metoda oddaje ResultSet z połączenia, które właśnie wróciło do puli. Co dostanie wywołujący?', ['Wynik, który sam się odświeża', 'Kopię całej tabeli, którą pula trzyma w pamięci', 'Wynik innego użytkownika puli', 'Zamknięty wynik i wyjątek przy next()'], 'Hikari zamyka polecenia przy oddaniu połączenia. Zamień wiersze na listę przed close().'),
    38: Q('A', 'Pożyczone połączenie zapisano w polu static „na później”. Po close() ktoś go używa. Co się stanie?', ['Wyjątek: połączenie jest zamknięte', 'Zapytanie wykona się na cudzej transakcji', 'Pula otworzy nowe i podmieni pole', 'Nic, pole static przedłuża życie połączenia'], 'Hikari daje każdemu nowe opakowanie, więc stare przestaje działać. To dobra ochrona.'),
    39: Q('C', 'minimumIdle nieustawione. Ile wolnych połączeń HikariCP stara się trzymać?', ['Zero, otwiera je dopiero na żądanie', 'Jedno, na wszelki wypadek', 'Tyle, ile wynosi maximumPoolSize', 'Tyle, ile jest wątków w programie'], 'Pula ma wtedy stały rozmiar. Autorzy to zalecają, bo nagły ruch nie czeka na otwieranie.'),
    40: Q('B', 'Serwer ma 200 wątków, pula 10. Czy to błąd?', ['Tak, liczby muszą być równe', 'Nie, nie każdy wątek używa bazy w tej samej chwili', 'Tak, pula musi być większa od liczby wątków', 'Nie, bo wątki nie potrafią używać puli'], 'Liczy się, jaką część czasu wątek naprawdę trzyma połączenie.'),
    41: Q('D', 'Wątki wirtualne: startujesz 10 000 zadań, a pula ma 10. Co zobaczysz?', ['Pula urośnie do 10 000', 'Baza utworzy 10 000 sesji', 'Zadania zmieszczą się w jednym połączeniu', 'Długą kolejkę i wyjątki po limicie czekania'], 'Wątków jest dowolnie dużo, ale połączeń nadal 10. Ogranicz liczbę zadań naraz, np. semaforem.'),
    42: Q('A', 'Czemu HikariCP nie sprawdza połączenia przed każdym wydaniem?', ['Pomija to, gdy było używane przed chwilą', 'Bo sprawdzanie jest zabronione w JDBC', 'Bo połączenia nigdy się nie zrywają', 'Bo robi to za niego każde DAO'], 'Połączenia używane w ostatniej pół sekundzie wydaje od razu, a starsze sprawdza przez isValid(). To oszczędza podróże do bazy.'),
    43: Q('C', 'Baza została uruchomiona ponownie. Co zrobi pula?', ['Będzie wydawać zerwane połączenia aż do końca programu', 'Zatrzyma program i poczeka na człowieka', 'Wykryje zerwane, usunie je i otworzy nowe', 'Przełączy się na bazę H2 w pamięci'], 'Pojedyncze trwające zapytania dostaną błąd. Kolejne powinny już działać.'),
    44: Q('B', 'Hasło do bazy zmieniono, a program działa dalej. Kiedy zacznie zawodzić?', ['Nigdy, pula pamięta stare hasło w bazie', 'Gdy pula spróbuje otworzyć nowe połączenie', 'Dokładnie po północy', 'Przy pierwszym poleceniu SELECT po zmianie'], 'Otwarte połączenia są już zalogowane. Problem przychodzi po maxLifetime, czasem pół godziny później.'),
    45: Q('D', 'Czy pula przyspiesza wolne SELECT, które trwa 5 sekund?', ['Tak, dzieli je na dziesięć części', 'Tak, bo pamięta poprzednie wyniki', 'Tak, ale tylko przy minimumIdle=0', 'Nie, skraca tylko otwieranie połączenia'], 'Tu potrzebny jest indeks lub lepsze zapytanie. Wolny SELECT dodatkowo zajmuje miejsce w puli.'),
    46: Q('A', 'Skrypt raz na dobę wykonuje jedno zapytanie. Czy potrzebuje puli?', ['Nie, zwykłe połączenie wystarczy', 'Tak, bez puli JDBC nie działa', 'Tak, co najmniej dziesięciu połączeń', 'Nie, ale musi mieć dwie bazy'], 'Pula zyskuje na wielokrotnym użyciu. Tu połączenie powstaje raz.'),
    47: Q('C', 'Co jest zyskiem z tego, że DAO używa close() z try, gdy zmieniasz DriverManager na pulę?', ['Trzeba przepisać wszystkie zapytania', 'Trzeba usunąć wszystkie bloki try', 'Kod metod prawie się nie zmienia', 'Połączenia zaczną działać bez loginu'], 'Zmienia się tylko źródło połączeń. To samo słowo close() znaczy teraz „oddaj”.'),
    48: Q('B', 'Który pomiar najlepiej mówi, że pula jest za mała lub przytkana?', ['Liczba tabel i kolumn w całej bazie danych', 'Liczba wątków czekających na połączenie', 'Rozmiar pliku jar', 'Czas kompilacji programu'], 'Stałe czekanie to sygnał alarmowy. Sprawdź wtedy także czas trzymania połączeń.'),
    49: Q('D', 'Zajętych 10 z 10, a baza prawie nic nie robi. Co to podpowiada?', ['Baza jest za słaba i trzeba jej dodać kolejny procesor', 'Pula działa idealnie i nie trzeba nic zmieniać', 'Hasło wygasło', 'Program trzyma połączenia bezczynnie albo ich nie oddaje'], 'Gdyby winne były wolne zapytania, baza byłaby zajęta. W PostgreSQL zobaczysz stan „idle in transaction”.'),
    50: Q('A', 'Zajętych 10 z 10, a procesor bazy na 100%. Czy powiększyć pulę?', ['Nie, najpierw popraw zapytania, bo baza i tak nie nadąża', 'Tak, do 100, żeby nikt nie czekał', 'Tak, ale tylko w nocy', 'Nie, trzeba zmniejszyć liczbę tabel'], 'Więcej zapytań naraz tylko pogłębi tłok. Szukaj wolnych zapytań i brakujących indeksów.'),
    51: Q('C', 'Otwarta transakcja „idle in transaction” przez godzinę. Komu szkodzi?', ['Nikomu, bo nic nie robi', 'Tylko programiście, który ją otworzył i zapomniał', 'Trzyma blokady i miejsce w puli, a baza nie może posprzątać', 'Tylko bazie testowej'], 'PostgreSQL ma idle_in_transaction_session_timeout, które przerywa takie sesje.'),
    52: Q('B', 'Metoda bierze połączenie, potem liczy raport w Javie przez 4 s. Jak ją przestawić?', ['Liczyć w dwóch wątkach na jednym połączeniu', 'Pobrać dane, oddać połączenie, dopiero liczyć', 'Pobrać połączenie dwa razy, na początku i końcu', 'Wydłużyć limit czekania innym klientom'], 'Połączenie jest potrzebne tylko na czas zapytania.'),
    53: Q('D', 'Co z poleceniami (Statement), gdy połączenie wróci do puli bez ich zamknięcia?', ['Zostają otwarte dla następnego', 'Wykonują się jeszcze raz przy następnym wypożyczeniu', 'Trafiają do osobnej puli poleceń', 'HikariCP je zamknie, ale i tak zamykaj je samodzielnie'], 'W długiej pracy na jednym połączeniu nieoddane polecenia zbierałyby się w pamięci bazy.'),
    54: Q('A', 'Program ma dwie bazy: sklep i archiwum. Ile pul?', ['Dwie, po jednej dla każdej bazy', 'Jedna, pula sama wybierze bazę po nazwie tabeli', 'Tyle, ile jest tabel w obu bazach', 'Żadnej, dwie bazy wykluczają pulę'], 'Pula ma jeden adres. Nazwij je jasno, żeby nie pomylić w logach.'),
    55: Q('C', 'Wielu klientów, każdy z osobną bazą i osobną pulą 10. Klientów jest 80. Jaki kłopot?', ['Nazwy pul będą za długie', 'HikariCP pozwala na 50 pul', '800 możliwych połączeń na jednym serwerze bazy', 'Każdy klient zobaczy dane pozostałych'], 'Zmniejsz pule, zamykaj nieużywane albo dodaj pulę po stronie bazy.'),
    56: Q('B', 'Po co setPoolName("sklep")?', ['Pula połączy się z bazą o tej nazwie', 'W logach i na wykresach widać, której puli dotyczy problem', 'Nazwa zastępuje login', 'Bez nazwy pula ma tylko jedno połączenie'], 'Domyślnie zobaczysz HikariPool-1. Przy dwóch pulach to mało mówi.'),
    57: Q('D', 'Rekrutacja: „jak dobrać rozmiar puli?”', ['Zawsze tyle co wątków serwera', 'Im więcej, tym lepiej, bo wtedy nikt nigdy nie czeka na połączenie', 'Zawsze 10, bo tak jest domyślnie', 'Policzyć ruch razy czas trzymania, zacząć od małej i mierzyć'], 'Dodaj, że limit bazy dzielą wszystkie kopie programu i że wolne zapytania naprawia się osobno.'),
    58: Q('A', 'Próśb jest 50 na sekundę, każda trzyma połączenie 100 ms. Ile średnio zajętych?', ['5', '50', '500', '0,5'], '50 × 0,1 s = 5. Skrócenie do 20 ms dałoby 1 bez zmiany puli.'),
    59: Q('C', 'Prośby trwają 4 razy dłużej, bo baza zwolniła. Co z zajętymi połączeniami?', ['Zostaje tyle samo, bo pula ma stały rozmiar i sama to wyrówna', 'Jest ich 4 razy mniej', 'Potrzeba 4 razy więcej, więc pula szybko się skończy', 'Pula zamyka się sama'], 'Dlatego brak wolnych połączeń bywa tylko objawem wolnej bazy.'),
    60: Q('B', 'Baza stanęła. Każda prośba czeka 30 s na połączenie, a serwer ma 200 wątków. Co dalej?', ['Klienci zobaczą stare strony bez opóźnienia', 'Wątki się skończą i przestaną działać też strony bez bazy', 'Pula przejmie pracę bazy', 'Nic, 30 sekund to krótko'], 'Krótki limit i szybki błąd ratują resztę serwera.'),
    61: Q('D', 'Dlaczego własna pula na liście połączeń to zły pomysł w prawdziwym projekcie?', ['Java zabrania trzymać Connection w liście', 'Lista mieści najwyżej 10 elementów', 'JDBC sprawdza, kto napisał pulę', 'Trudno dobrze obsłużyć zerwane połączenia, wątki i sprzątanie'], 'Do nauki tak, na produkcję weź sprawdzoną bibliotekę.'),
    62: Q('A', 'Czym jest HikariDataSource w kategoriach Javy?', ['Klasą, która implementuje interfejs DataSource', 'Odmianą klasy Connection', 'Tabelą, w której baza trzyma listę połączeń', 'Sterownikiem bazy danych'], 'Sterownik nadal jest potrzebny. Interfejs DataSource poznasz w następnej lekcji.'),
    63: Q('C', 'Po wdrożeniu w logu: „HikariPool-1 - Shutdown initiated” w środku dnia. Co sprawdzić?', ['Czy administrator nie zmienił rozmiaru puli w ustawieniach bazy', 'Czy hasło ma duże litery', 'Czy ktoś nie zamyka puli w kodzie albo program się nie wyłącza', 'Czy tabela ma indeks'], 'Częsty błąd: try (var pool = …) w metodzie albo close() w DAO.'),
    64: Q('B', 'Dwie transakcje na dwóch połączeniach z tej samej puli. Czy widzą swoje niezatwierdzone zmiany?', ['Tak, bo pula jest wspólna', 'Nie, każde połączenie to osobna sesja', 'Tak, jeśli pula ma nazwę', 'Tylko druga widzi pierwszą'], 'Pula niczego nie łączy. Kroki jednej transakcji muszą używać jednego połączenia.'),
    65: Q('D', 'Usługa woła dwa DAO i każde samo bierze połączenie z puli. Czy to jedna transakcja?', ['Tak, pula daje tę samą transakcję', 'Tak, jeśli pula ma rozmiar 1', 'Tak, bo usługa jest jedna', 'Nie, to dwie osobne transakcje'], 'Usługa bierze jedno połączenie i podaje je obu DAO. Spring robi to za Ciebie przez @Transactional.'),
    66: Q('A', 'Pula o rozmiarze 1 w testach. Jaki ma dodatkowy plus?', ['Szybko ujawnia brak close() i podwójne wypożyczenie', 'Testy sprawdzają wtedy wydajność produkcji', 'Baza nie potrzebuje wtedy hasła', 'Można wtedy pominąć sprzątanie danych'], 'Na produkcji taki błąd wyszedłby dopiero przy większym ruchu.'),
    67: Q('C', 'Ustawienie sesji, np. rola użytkownika, zrobione przez SET. Jak nie zostawić go następnemu?', ['Nic nie robić, bo pula czyści wszystko po każdym oddaniu', 'Zmniejszyć pulę do jednego połączenia', 'Cofnąć je w finally albo użyć SET LOCAL w transakcji', 'Ustawić je dwa razy'], 'SET LOCAL w PostgreSQL działa tylko do końca transakcji, więc znika sam.'),
    68: Q('B', 'Pula przywraca sama po oddaniu:', ['każde ustawienie zrobione w SQL', 'autocommit, izolację i tryb tylko do odczytu', 'zawartość tabel sprzed wypożyczenia', 'nic, wszystko zostaje po poprzedniku'], 'Zna tylko to, co ustawiono metodami Connection. O poleceniu SET w SQL nie wie.'),
    69: Q('D', 'Funkcja w chmurze uruchamia 300 krótkich kopii, każda z pulą 10. Co się stanie z bazą?', ['Będzie szybsza, bo ma więcej połączeń', 'Nic, chmura połączy kopie w jedną', 'Połączenia poczekają w chmurze', 'Dostanie tysiące połączeń i zacznie odmawiać'], 'Ustaw 1–2 połączenia na kopię i pulę po stronie bazy, np. RDS Proxy lub PgBouncer.'),
    70: Q('A', 'Czy hasło w HikariConfig można zostawić w kodzie, skoro pula jest wewnętrzna?', ['Nie, zasady są te same: zmienna lub chroniony plik', 'Tak, HikariCP je szyfruje', 'Tak, bo pula nie wypisuje haseł', 'Nie, bo HikariConfig nie przyjmuje haseł'], 'Kod trafia do repozytorium niezależnie od tego, która klasa używa hasła.'),
    71: Q('C', 'idleTimeout ustawiony, a pula nadal trzyma wszystkie połączenia. Czemu?', ['idleTimeout działa tylko w bazie H2', 'Trzeba go podać w dniach, a nie w milisekundach', 'Działa tylko, gdy minimumIdle jest mniejsze niż maksimum', 'Połączenia są zajęte przez HikariCP'], 'Domyślnie minimumIdle równa się maximumPoolSize, więc nie ma czego zamykać.'),
    72: Q('B', 'Program długo stoi bezczynnie, a potem pierwsze zapytanie jest wolne. Co mogło się stać?', ['Baza zapomniała nazwy tabel', 'Połączenia zerwano i trzeba było otworzyć nowe', 'Java zmniejszyła liczbę procesorów', 'HikariCP przeszło w tryb nocny'], 'Pomaga keepaliveTime i maxLifetime krótszy od limitu sieci.'),
    73: Q('D', 'Co lepiej pokazać klientowi, gdy brakuje połączeń?', ['Treść wyjątku razem z adresem bazy', 'Pustą listę produktów', 'Pustą stronę bez wyjaśnienia', 'Krótki komunikat „spróbuj za chwilę” i kod 503'], 'Pusta lista okłamuje klienta, a szczegóły zostaw w logu.'),
    74: Q('A', 'Czy ponawiać próbę po SQLTransientConnectionException z puli?', ['Najwyżej raz, po przerwie; zwykle to znak przeciążenia', 'Tak, w pętli bez żadnej przerwy, aż w końcu któraś próba się uda', 'Tak, ale z dziesięciu wątków naraz', 'Nigdy, ten wyjątek oznacza złe hasło'], 'Prośba już czekała cały connectionTimeout. Ciągłe ponawianie dokłada ruchu.'),
    75: Q('C', 'Zapytania działają szybko, ale DAO bierze 40 razy po jednym połączeniu na stronę. Jak skrócić?', ['Powiększyć pulę do 40', 'Wydłużyć maxLifetime', 'Zastąpić 40 zapytań jednym z JOIN lub IN', 'Dodać Thread.sleep między zapytaniami'], 'Każde zapytanie to podróż do bazy. Pula ich nie łączy.'),
    76: Q('B', 'Kod: Connection c = pool.getConnection(); return new OrderDao(c);. Kto odda połączenie?', ['Pula, gdy DAO skończy ostatnią metodę', 'Nikt, chyba że wywołujący o tym wie', 'OrderDao, bo Java je zamknie', 'Baza po zakończeniu zapytania'], 'Połączenie ukryte w innym obiekcie łatwo zgubić. Niech ta sama metoda bierze i oddaje.'),
    77: Q('D', 'Która metoda HikariCP pozwala wymienić połączenia bez zamykania programu?', ['deleteConnections()', 'System.gc()', 'pool.close(), a potem zwykłe getConnection()', 'softEvictConnections() z HikariPoolMXBean'], 'Wolne zamyka od razu, a zajęte po oddaniu. Przydatne np. po zmianie serwera bazy.'),
    78: Q('A', 'Dlaczego wyjątek dostał klient D, skoro zawiniła metoda B?', ['B trzyma połączenie, a D tylko trafił na pustą pulę', 'D miał za długie nazwisko', 'Pula losuje, który z czekających klientów dostanie wyjątek', 'B i D używają różnych baz'], 'Ślad wyjątku pokazuje ofiarę. Winnego szukaj przez leakDetectionThreshold.'),
    79: Q('C', 'Mała pula i krótkie zapytania a duża pula i długie. Która lepiej służy klientom?', ['Druga, bo ma więcej miejsc dla klientów', 'Obie tak samo', 'Pierwsza: połączenia szybko wracają', 'Żadna, najlepiej bez puli'], 'Jedno połączenie z zapytaniami po 5 ms obsłuży ok. 200 próśb na sekundę.'),
    80: Q('B', 'Ile próśb na sekundę obsłużą 4 połączenia, jeśli każda trzyma je 10 ms?', ['40', 'ok. 400', '4000', '4'], 'Jedno połączenie: 1000 / 10 = 100 na sekundę, razem 400. To górna granica, bez żadnej przerwy.'),
    81: Q('D', 'Czy jedno wypożyczone połączenie można dać dwóm wątkom, żeby oszczędzić pulę?', ['Tak, to najlepsza oszczędność', 'Tak, jeśli oba tylko zapisują do różnych tabel', 'Tak, HikariCP je rozdzieli', 'Nie, wymieszają transakcje i będą czekać na siebie'], 'Każdy wątek bierze własne połączenie.'),
    82: Q('A', 'Strona wykonuje 3 zapytania. Jedno wypożyczenie na wszystkie czy trzy osobne?', ['Jedno, jeśli zapytania są obok siebie i potrzebują wspólnego obrazu danych', 'Zawsze trzy osobne, bo tak nakazuje JDBC i inaczej wyniki się wymieszają', 'Zawsze jedno na cały dzień pracy klienta', 'Trzy naraz, żeby nikt inny ich nie zabrał'], 'Między niezależnymi zapytaniami z długą pracą w Javie lepiej oddać. Koszt wypożyczenia jest mały.'),
    83: Q('C', 'Obsługa strony otwiera transakcję na samym początku i zamyka po wysłaniu odpowiedzi. Jaka jest wada?', ['Odpowiedź będzie za krótka', 'Baza nie pozwala na transakcje w stronach', 'Wolny telefon klienta wydłuża zajęcie połączenia', 'Klient zobaczy kod SQL'], 'Oddaj połączenie, zanim zaczniesz wysyłać dane. Podobny kłopot daje „open session in view” w Hibernate.'),
    84: Q('B', 'Dwie pule: do zapisu w bazie głównej i do odczytu z kopii. O czym pamiętać?', ['Kopia zawsze ma nowsze dane', 'Kopia bywa opóźniona, więc świeży zapis może być niewidoczny', 'Nie wolno mieć dwóch pul w jednym programie, bo mylą transakcje', 'Obie muszą mieć ten sam adres'], 'Po zapisie czytaj własne dane z bazy głównej, a raporty z kopii.'),
    85: Q('D', 'Nie masz pewności, czy połączenia wracają. Najprostsze ćwiczenie na własnym komputerze?', ['Powiększyć pulę i zapomnieć', 'Przeczytać całą dokumentację sterownika bazy', 'Wyłączyć wyjątki w Javie', 'Ustawić pulę na 1 i przejść po całym programie'], 'Każde miejsce, które nie oddaje, zatrzyma program od razu.'),
    86: Q('A', 'Po commit() połączenie jest nadal w try. Kiedy wróci do puli?', ['Po wyjściu z try, a nie po commit', 'Od razu po commit', 'Po następnym SELECT', 'Gdy minie connectionTimeout'], 'commit kończy transakcję, a close oddaje połączenie. To dwie różne sprawy.'),
    87: Q('C', 'Wartość maximumPoolSize wpisana na stałe w kodzie. Co lepiej?', ['Zostawić, bo dobra wartość nigdy się nie zmieni', 'Losować przy każdym starcie', 'Czytać z ustawień, z rozsądną wartością domyślną', 'Zapisać w tabeli klientów'], 'Na serwerze testowym wystarczą 2, a na produkcji inna liczba.'),
    88: Q('B', 'Co mierzyć po zmianie rozmiaru puli?', ['Tylko liczbę wolnych połączeń', 'Czas odpowiedzi, czekanie na połączenie i obciążenie bazy', 'Tylko rozmiar logu', 'Liczbę klas w programie i czas jego kompilacji'], 'Jedna zmiana naraz i podobny ruch. Inaczej nie wiesz, co pomogło.'),
    89: Q('D', 'Pula 10. Dziesięć połączeń zajęły raporty jednego klienta. Jak chronić innych?', ['Usunąć konto klienta', 'Powiększać pulę razem z liczbą raportów', 'Skrócić nazwy raportów', 'Ograniczyć liczbę raportów naraz na klienta'], 'Np. semafor albo kolejka. Jeden klient nie powinien zatrzymać pozostałych.'),
    90: Q('A', 'Czy H2 w pamięci pokaże prawdziwy zysk z puli?', ['Nie w pełni: nie ma sieci, więc otwieranie jest tanie', 'Tak, wynik będzie dokładnie taki sam jak w PostgreSQL', 'Nie, bo pula nie działa z H2', 'Tak, a nawet większy niż przez sieć'], 'Mierz na bazie podobnej do produkcyjnej, razem z siecią i szyfrowaniem.'),
    91: Q('C', 'validationTimeout i isValid(). Do czego służą?', ['Sprawdzają poprawność danych klienta', 'Sprawdzają hasło co sekundę', 'Określają, ile czekać na odpowiedź, czy połączenie żyje', 'Sprawdzają składnię SQL'], 'Dla nowych sterowników nie ustawiaj connectionTestQuery, bo isValid() jest lżejsze.'),
    92: Q('B', 'Połączenie z puli zerwało się w środku transakcji. Co z transakcją?', ['Pula dokończy ją na innym połączeniu', 'Baza ją cofa, a program dostaje wyjątek', 'Połowa zmian zostaje na zawsze', 'Czeka, aż połączenie wróci'], 'Wyjątkiem jest zerwanie podczas commit: wtedy nie wiadomo, czy się udało, i trzeba to sprawdzić.'),
    93: Q('D', 'Jak pula poprawia bezpieczeństwo bazy przed tłokiem?', ['Szyfruje wszystkie zapytania i skraca ich treść', 'Usuwa najwolniejszych klientów', 'Zmienia hasło po każdym użyciu', 'Ogranicza liczbę jednoczesnych zapytań programu'], 'Nadmiar czeka w programie, a baza pracuje w swoim tempie.'),
    94: Q('A', 'Wszystkie DAO dostają pulę w konstruktorze. Ile obiektów puli powstaje?', ['Jeden, wspólny dla wszystkich', 'Po jednym na DAO', 'Po jednym na zapytanie', 'Tyle, ile połączeń'], 'Przekazujesz odwołanie do tego samego obiektu. Jest bezpieczny dla wielu wątków.'),
    95: Q('C', 'W logu leakDetection wskazuje metodę exportAll(), która trwa 5 minut i oddaje połączenie. Co to?', ['Na pewno wyciek, trzeba dopisać close()', 'Błąd HikariCP', 'Długa praca, nie wyciek, ale warto ją wydzielić', 'Dowód, że pula jest za duża'], 'Po oddaniu Hikari dopisze, że połączenie wróciło. Dla eksportu użyj osobnej puli lub mniejszych porcji.'),
    96: Q('B', 'Ktoś proponuje: „zdejmijmy limit puli, wtedy nikt nie poczeka”. Co odpowiesz?', ['Dobry pomysł, bo limit tylko spowalnia program', 'Kolejka przeniesie się do bazy i zatrzyma wszystkich', 'Tak, ale tylko dla zapisów', 'Limit zdejmuje się automatycznie po roku'], 'Baza też ma limit połączeń, pamięć i procesory. Pula jest zaworem.'),
    97: Q('D', 'Która linia jest najważniejsza przy pracy z pulą?', ['pool.setPoolName("sklep")', 'System.out.println(pool.getPoolName())', 'Class.forName("…")', 'try (Connection c = pool.getConnection())'], 'Gwarantuje oddanie połączenia także po wyjątku.'),
    98: Q('A', 'Aplikacja po starcie ma 0 ruchu, a w bazie widać 10 połączeń. Czy to problem?', ['Nie, pula trzyma je gotowe', 'Tak, ktoś włamał się do bazy', 'Tak, każde wykonuje ukryte zapytanie', 'Nie, bo to połączenia z przyszłości'], 'Przy wielu małych programach możesz zmniejszyć pule, żeby nie zajmować limitu bazy.'),
    99: Q('C', 'Która kolejność szukania przyczyny pustej puli jest rozsądna?', ['Powiększ pulę, uruchom ponownie i wróć do innych zadań', 'Wyłącz limit, zmień bazę, dodaj serwer', 'Wyciek, długie transakcje, wolne zapytania, a na końcu rozmiar', 'Zmień hasło, sprawdź kabel, dodaj tabelę'], 'Powiększenie przy wycieku tylko odsuwa awarię o godzinę.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Im większa pula, tym szybsza baza i mniej wyjątków', 'Wypożycz na krótko i zawsze oddaj przez close()', 'Każde DAO powinno mieć własną pulę i własne połączenie', 'Pula zastępuje transakcje i zamykanie poleceń'], 'Jedna pula na bazę, rozsądny rozmiar i pomiar zamiast zgadywania.'),
  },
  grafiki: [
    { plik: 'q-rachunek', pytania: [13, 58, 59, 80], svg: ['tabele', { title: 'Ile połączeń jest średnio zajętych?',
      alt: 'Zajęte połączenia to prośby na sekundę razy czas trzymania. Dla 200 próśb i 20 ms to 4, dla 200 ms to 40, dla 500 ms to 100.',
      tables: [{ name: 'prośby na sekundę × czas trzymania', cols: ['prośby', 'trzymanie', 'zajęte'], rows: [['200 na s', '0,02 s', '4'], ['200 na s', '0,2 s', '40'], ['200 na s', '0,5 s', '100']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'no' } }], note: 'Skróć trzymanie, zanim powiększysz pulę.' }] },
    { plik: 'q-samo', pytania: [20, 65], svg: ['tabele', { title: 'Dwa wątki, pula 2: czekają na siebie',
      alt: 'Każdy wątek trzyma jedno połączenie i prosi o drugie. Pula jest pusta, więc oba czekają do limitu czasu. Podanie otwartego połączenia dalej usuwa kłopot.',
      tables: [{ name: 'kto co ma', cols: ['wątek', 'trzyma', 'prosi o', 'wynik'], rows: [['A', 'połączenie 1', 'jeszcze jedno', 'czeka'], ['B', 'połączenie 2', 'jeszcze jedno', 'czeka']], cell: { '0,3': 'no', '1,3': 'no' } }], note: 'Lepiej: count(connection) zamiast count(pool).' }] },
    { plik: 'q-objawy', pytania: [15, 21, 49, 50], svg: ['tabele', { title: 'Pula pełna. Kto zawinił?',
      alt: 'Zajęte, które nigdy nie spadają, to wyciek. Spokojna baza oznacza bezczynne trzymanie połączeń. Zajęty procesor bazy oznacza wolne zapytania.',
      tables: [{ name: 'co widzisz', cols: ['zajęte', 'procesor bazy', 'przyczyna'], rows: [['rosną, nie spadają', 'spokojny', 'brak close()'], ['10/10, zmienne', 'spokojny', 'praca poza bazą w try'], ['10/10', '100%', 'wolne zapytania']], cell: { '0,2': 'no', '1,2': 'host', '2,2': 'net' } }], note: 'Powiększenie puli nie naprawia żadnej z nich.' }] },
    { plik: 'q-sprzatanie', pytania: [6, 7, 8, 68], svg: ['tabele', { title: 'Co HikariCP sprząta po poprzedniku?',
      alt: 'Hikari cofa transakcję bez commit i przywraca autocommit. Zmiennej ustawionej poleceniem SET nie zna, więc zobaczy ją następny użytkownik.',
      tables: [{ name: 'po close()', cols: ['co zostawił poprzednik', 'co dostanie następny'], rows: [['zmiany bez commit', 'cofnięte'], ['setAutoCommit(false)', 'znów true'], ['SET @klient = \'Anna\'', 'nadal Anna!']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }], note: 'Po poleceniach SET sprzątaj samodzielnie.' }] },
    { plik: 'q-kopie', pytania: [25, 26, 55, 69], svg: ['tabele', { title: 'Limit bazy to suma wszystkich programów',
      alt: 'Cztery kopie po 30 połączeń dają 120, a baza pozwala na 100. Cztery kopie po 18, jedna dodatkowa przy wdrożeniu i 10 rezerwy mieszczą się w limicie.',
      tables: [{ name: 'max_connections = 100', cols: ['układ', 'rachunek', 'wynik'], rows: [['4 kopie po 30', '4 × 30 = 120', 'za dużo'], ['4 kopie po 18', '4 × 18 = 72', 'mieści się'], ['+ 1 przy wdrożeniu', '5 × 18 = 90', 'mieści się'], ['+ rezerwa', '90 + 10 = 100', 'równo limit']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }], note: 'Zostaw kilka miejsc dla administratora.' }] },
  ],
};
