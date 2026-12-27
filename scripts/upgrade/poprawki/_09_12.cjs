// 09/12 try-with-resources w JDBC: kolejnosc zamykania, wyjatki tlumione, wycieki z puli, transakcje, wlasne AutoCloseable
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const RUN = `static void run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
    }
}

`;
const POM = RUN + `static List<String> texts(Connection connection, String sql) throws SQLException { // pierwsza kolumna jako teksty
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<String> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getString(1));
        return result;
    }
}

`;
const RES = `record Resource(String name) implements AutoCloseable {
    Resource {
        System.out.println("otwieram " + name);
    }

    @Override
    public void close() {
        System.out.println("zamykam " + name);
    }
}

`;
const KS = tab('ksiazki', 'id INT PRIMARY KEY, tytul VARCHAR(20)', [[1, 'Lalka'], [2, 'Potop']]);
const KSQL = "CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(20)); INSERT INTO ksiazki VALUES (1, 'Lalka'), (2, 'Potop'), (3, 'Quo vadis');";
// lokalny rekord w pytaniach: drukuje swoja nazwe przy zamknieciu
const R = 'record Drzwi(String nazwa) implements AutoCloseable {\n    public void close() { System.out.println("zamyka " + nazwa); }\n}\n';
const Z = 'record Zly(String nazwa) implements AutoCloseable {\n    public void close() { throw new IllegalStateException(nazwa); }\n}\n';
const POOL = `// mała pula: close() na pożyczonym połączeniu oddaje je, zamiast zamykać
static class Pool implements AutoCloseable {
    private final BlockingQueue<Connection> free;
    private final List<Connection> all = new ArrayList<>();

    Pool(String url, int size) throws SQLException {
        free = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) all.add(DriverManager.getConnection(url));
        free.addAll(all);
    }

    Connection borrow() throws SQLException {
        try {
            Connection real = free.poll(200, TimeUnit.MILLISECONDS); // nie czekaj w nieskończoność
            if (real == null) throw new SQLException("Brak wolnych połączeń w puli");
            return wrap(real);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new SQLException("Przerwano czekanie", e);
        }
    }

    private Connection wrap(Connection real) {
        AtomicBoolean returned = new AtomicBoolean();
        return (Connection) Proxy.newProxyInstance(Connection.class.getClassLoader(), new Class<?>[]{Connection.class}, (proxy, method, args) -> {
            if (method.getName().equals("close")) {
                if (returned.compareAndSet(false, true)) giveBack(real); // drugie close() nic nie robi
                return null;
            }
            if (returned.get()) throw new SQLException("Połączenie już oddane");
            try {
                return method.invoke(real, args);
            } catch (InvocationTargetException e) {
                throw e.getCause();
            }
        });
    }

    protected void giveBack(Connection real) throws SQLException {
        if (!real.getAutoCommit()) {
            real.rollback();          // niezatwierdzone zmiany nie mogą przejść na następną osobę
            real.setAutoCommit(true);
        }
        free.add(real);
    }

    int available() {
        return free.size();
    }

    @Override
    public void close() throws SQLException {
        for (Connection connection : all) connection.close();
    }
}

`;
const PI = ['java.lang.reflect.InvocationTargetException', 'java.lang.reflect.Proxy', 'java.util.concurrent.ArrayBlockingQueue', 'java.util.concurrent.BlockingQueue', 'java.util.concurrent.TimeUnit', 'java.util.concurrent.atomic.AtomicBoolean'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Serwis działa cały dzień, a wieczorem staje. W logu: „brak wolnych połączeń”. Winna jest jedna metoda, która po błędzie nie oddaje połączenia. W tej lekcji nauczysz się tak pisać kod, żeby połączenie wracało zawsze, także po wyjątku.' },
    { naglowek: 'Try-with-resources w JDBC', nowyNaglowek: 'Co trzeba zamykać', tekst: '- `Connection`: połączenie z bazą, najcenniejsze, jest ich mało.\n- `PreparedStatement`: przygotowane polecenie.\n- `ResultSet`: wiersze, po których chodzisz.\n\nWszystkie trzy są `AutoCloseable`, więc wpisujesz je w nawias po `try`, a Java zamknie je sama. Nazywa się to `try-with-resources`.' },
    { naglowek: 'Kolejność zamykania jak zdejmowanie warstw ubrania', nowyNaglowek: 'Skarpety i buty', tekst: 'Najpierw zakładasz skarpety, potem buty. Zdejmujesz odwrotnie. Tak samo Java: otwiera połączenie, polecenie i wiersze, a zamyka wiersze, polecenie i połączenie. Robi to także wtedy, gdy w środku coś pójdzie nie tak.' },
    { naglowek: 'Kolejność otwierania i zamykania', nowyNaglowek: 'Co się dzieje po wyjątku', tekst: 'Błąd w środku nie przeskakuje zamykania. Najpierw zamknięcie, potem `catch`:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Wyjątek w trakcie czytania wierszy',
      alt: 'Po wyjątku zamykane są kolejno ResultSet, PreparedStatement i Connection, a dopiero potem działa catch.',
      steps: [{ code: 'wyjątek', lines: ['w pętli', 'while'], tone: 'no' }, { code: 'ResultSet', lines: ['close()', 'pierwszy'], tone: 'net' }, { code: 'Statement', lines: ['close()', 'drugi'], tone: 'net' }, { code: 'Connection', lines: ['close()', 'ostatnie'], tone: 'net' }, { code: 'catch', lines: ['wszystko już', 'zamknięte'], tone: 'ok' }], note: 'Bez wyjątku kolejność zamykania jest taka sama.' }] } },
    { naglowek: 'Trzy zasoby zagnieżdżone naraz', nowyNaglowek: 'Praktyka: zapytanie z parametrem', tekst: 'Parametr trzeba ustawić przed `executeQuery()`, dlatego są dwa bloki:', kod: `static List<String> titles(String url, int fromYear) throws SQLException {
    String sql = "SELECT tytul FROM ksiazki WHERE rok >= ? ORDER BY tytul";
    try (Connection connection = DriverManager.getConnection(url);
         PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setInt(1, fromYear);
        try (ResultSet rows = statement.executeQuery()) {
            List<String> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getString("tytul"));
            return result; // lista, nie ResultSet: ten zaraz będzie zamknięty
        }
    }
}` },
    { naglowek: 'Wzorzec withConnection — hermetyzacja cyklu życia zasobu', nowyNaglowek: 'Praktyka: transakcja w jednym miejscu', tekst: 'Ta metoda otwiera, zatwierdza, cofa i zamyka. Reszta programu podaje tylko, co zrobić:', kod: `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T inTransaction(String url, Work<T> work) throws SQLException {
    try (Connection connection = DriverManager.getConnection(url)) {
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
}` },
    { naglowek: 'Co dokładnie robi Java przy wyjściu z bloku', nowyNaglowek: 'Jak pula zostaje pusta', tekst: 'Serwis zwykle nie otwiera nowych połączeń, tylko pożycza je z puli. `close()` oddaje pożyczone. Kto go nie wywoła, zabiera je na zawsze:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Pula ma 3 połączenia, a jedna metoda ich nie oddaje',
      alt: 'Po każdym błędnym żądaniu wolnych połączeń jest mniej: 2, 1, 0. Czwarte żądanie czeka i kończy się błędem.',
      tables: [{ name: 'ile połączeń zostaje w puli', cols: ['żądanie', 'close() pominięte', 'try-with-resources'], rows: [['1', 'wolne 2', 'wolne 3'], ['2', 'wolne 1', 'wolne 3'], ['3', 'wolne 0', 'wolne 3'], ['4', 'czeka, potem błąd', 'wolne 3']], cell: { '2,1': 'host', '3,1': 'no', '3,2': 'ok' } }], note: 'Błąd widzi czwarta osoba, choć winna jest metoda z pierwszych trzech żądań.' }] } },
    { naglowek: 'Mieszanie wbudowanych zasobów z własnymi klasami AutoCloseable', nowyNaglowek: 'Własne rzeczy do zamykania', tekst: 'Każda klasa z `AutoCloseable` może stać w nawiasie po `try`, np. pomiar czasu:', kod: `record Timer(String name, long start) implements AutoCloseable {
    static Timer start(String name) {
        return new Timer(name, System.nanoTime());
    }

    @Override
    public void close() { // bez „throws Exception”, żeby nie zmuszać do catch
        System.out.println(name + ": " + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}

try (Timer timer = Timer.start("raport"); Connection connection = dataSource.getConnection()) {
    // …
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Każda metoda z JDBC w serwisie.\n- Pule połączeń, np. HikariCP: `close()` znaczy „oddaj”.\n- Pliki, gniazda sieciowe, blokady.\n- Spring `JdbcTemplate`: otwiera i zamyka za Ciebie.' },
    { naglowek: 'Pułapka: ręczne zamykanie w finally jest rozwlekłe i podatne na błędy', nowyNaglowek: 'Pułapki', tekst: '- Metoda zwraca `ResultSet`: wywołujący dostaje już zamknięty.\n- `executeQuery()` wpleciony w pętlę bez zamykania: tysiące otwartych wierszy.\n- Drugie zapytanie na tym samym `Statement` zamyka poprzedni `ResultSet`.\n- `close()` nie zatwierdza. Bez `commit()` zmiany mogą przepaść.\n- Puste `catch` przy zamykaniu ukrywa prawdziwy kłopot.' },
    { naglowek: 'Ręczne zamykanie trzech zasobów w finally', nowyNaglowek: 'Źle: zamykanie na końcu metody', tekst: 'Gdy zapytanie się nie uda, do `close()` nikt nie dojdzie:', kod: `Connection connection = dataSource.getConnection();
PreparedStatement statement = connection.prepareStatement(sql);
ResultSet rows = statement.executeQuery();      // wyjątek: reszta metody pominięta
while (rows.next()) report.add(rows.getString(1));
rows.close();
statement.close();
connection.close();                             // połączenie nigdy nie wróci do puli` },
    { naglowek: 'Poprawka: jeden blok try-with-resources', nowyNaglowek: 'Dobrze: zamyka Java', tekst: 'Krócej i bez drogi, na której połączenie zostaje otwarte:', kod: `try (Connection connection = dataSource.getConnection();
     PreparedStatement statement = connection.prepareStatement(sql);
     ResultSet rows = statement.executeQuery()) {
    while (rows.next()) report.add(rows.getString(1));
}
// gdy nie uda się prepareStatement(), Java zamknie samo połączenie` },
    { naglowek: 'Kiedy try-with-resources, kiedy własny AutoCloseable', nowyNaglowek: 'Kto zamyka', tekst: '- Kto otworzył, ten zamyka.\n- Metoda dostała `Connection` jako parametr: nie zamyka go, zamyka tylko swoje polecenia i wiersze.\n- Metoda sama wzięła połączenie z puli: `try (…)` i oddaje.\n- Pole w klasie z połączeniem: prawie zawsze zły pomysł.' },
    { naglowek: 'Podsumowanie', tekst: 'Połączenie, polecenie i wiersze wpisuj w nawias po `try`. Java zamknie je od końca, także po wyjątku. Z metody oddawaj listę albo obiekt, nie `ResultSet`. Transakcję zatwierdzaj jawnie, bo zamknięcie tego nie robi.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odczytaj tytuły książek. Połączenie, polecenie i wiersze zadeklaruj w jednym try.', hint: 'Trzy zasoby w nawiasie, oddzielone średnikami.', solution: A(RUN, `String url = "jdbc:h2:mem:ksiazki;DB_CLOSE_DELAY=-1";
try (Connection connection = DriverManager.getConnection(url)) {
    run(connection, "${KSQL}");
}
try (Connection connection = DriverManager.getConnection(url);
     PreparedStatement statement = connection.prepareStatement("SELECT id, tytul FROM ksiazki ORDER BY id");
     ResultSet rows = statement.executeQuery()) {
    while (rows.next()) System.out.println(rows.getInt("id") + ": " + rows.getString("tytul"));
}`) },
    2: { prompt: 'Sprawdź po wyjściu z bloku, że wszystkie trzy rzeczy są zamknięte.', hint: 'Zapamiętaj je w zmiennych spoza bloku i wywołaj isClosed().', solution: A('', `Connection savedConnection;
Statement savedStatement;
ResultSet savedRows;
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
     Statement statement = connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT 1")) {
    savedConnection = connection;
    savedStatement = statement;
    savedRows = rows;
    System.out.println("w środku: " + rows.isClosed()); // false
}
System.out.println("po bloku: " + savedRows.isClosed() + " " + savedStatement.isClosed() + " " + savedConnection.isClosed()); // true true true`) },
    3: { prompt: 'Pokaż kolejność otwierania i zamykania trzech rzeczy na własnej klasie.', hint: 'Klasa z AutoCloseable, która wypisuje swoją nazwę.', solution: A(RES, `try (Resource connection = new Resource("połączenie");
     Resource statement = new Resource("polecenie");
     Resource rows = new Resource("wiersze")) {
    System.out.println("praca");
}
// zamykam wiersze, zamykam polecenie, zamykam połączenie`) },
    4: { prompt: 'Zapytaj o książkę po numerze. Parametr ustaw między otwarciem polecenia a otwarciem wierszy.', hint: 'Dwa bloki try, jeden w drugim.', solution: M(KSQL, `System.out.println(title(connection, 2)); // Optional[Potop]
System.out.println(title(connection, 9)); // Optional.empty`, `static Optional<String> title(Connection connection, int id) throws SQLException { // połączenia nie zamyka, bo go nie otworzyła
    try (PreparedStatement statement = connection.prepareStatement("SELECT tytul FROM ksiazki WHERE id = ?")) {
        statement.setInt(1, id);
        try (ResultSet rows = statement.executeQuery()) {
            return rows.next() ? Optional.of(rows.getString(1)) : Optional.empty();
        }
    }
}

`) },
    5: { prompt: 'Rzuć wyjątek w środku bloku i udowodnij, że połączenie i tak zostało zamknięte.', hint: 'W catch wywołaj isClosed() na zapamiętanym połączeniu.', solution: A('', `Connection[] saved = new Connection[1];
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    saved[0] = connection;
    System.out.println(10 / Integer.parseInt("0")); // błąd niezwiązany z bazą
} catch (ArithmeticException e) {
    System.out.println("w catch, zamknięte: " + saved[0].isClosed()); // true
}`) },
    6: { prompt: 'Wyjątek leci z pracy i z close(). Pokaż oba i powiedz, który jest główny.', hint: 'e.getSuppressed().', solution: A(`static class Broken implements AutoCloseable {
    @Override
    public void close() {
        throw new IllegalStateException("nie udało się zamknąć");
    }
}

`, `try (Broken broken = new Broken()) {
    throw new IllegalArgumentException("zła kwota");
} catch (RuntimeException e) {
    System.out.println("główny: " + e.getMessage());              // zła kwota, czyli prawdziwa przyczyna
    for (Throwable t : e.getSuppressed()) System.out.println("dołączony: " + t.getMessage());
}`) },
    7: { prompt: 'Drugi zasób nie daje się otworzyć. Sprawdź, co stanie się z pierwszym i trzecim.', hint: 'Zły SQL w prepareStatement.', solution: A(RES, `try (Resource first = new Resource("pierwszy");
     Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
     PreparedStatement statement = connection.prepareStatement("SELEKT 1"); // tu pada
     Resource last = new Resource("ostatni")) {
    System.out.println("tego nie zobaczysz");
} catch (SQLException e) {
    System.out.println("catch " + e.getSQLState());
}
// otwieram pierwszy, zamykam pierwszy, catch 42001. Ostatniego nikt nie otworzył`) },
    8: { prompt: 'Zasób może być null. Sprawdź, że try-with-resources sobie z tym radzi.', hint: 'Metoda zwraca plik z ustawieniami albo null.', solution: A(`static AutoCloseable optional(boolean present) {
    return present ? () -> System.out.println("zamykam ustawienia") : null;
}

`, `for (boolean present : new boolean[]{true, false}) {
    try (AutoCloseable settings = optional(present)) {
        System.out.println("są ustawienia: " + (settings != null));
    } // dla null Java po prostu pomija close()
}`) },
    9: { prompt: 'Znajdź wyciek: policz otwarte połączenia po dziesięciu wywołaniach złej i dobrej metody.', hint: 'W H2: SELECT COUNT(*) FROM information_schema.sessions.', solution: A(POM + `static void leaky(String url) throws SQLException {
    Connection connection = DriverManager.getConnection(url);
    texts(connection, "SELECT * FROM nie_ma_takiej"); // wyjątek
    connection.close();                               // tu nikt nie dojdzie
}

static void safe(String url) throws SQLException {
    try (Connection connection = DriverManager.getConnection(url)) {
        texts(connection, "SELECT * FROM nie_ma_takiej");
    }
}

interface Task {
    void run(String url) throws SQLException;
}

static int openAfter(Task task) throws SQLException {
    String url = "jdbc:h2:mem:" + UUID.randomUUID();
    try (Connection watcher = DriverManager.getConnection(url)) {
        for (int i = 0; i < 10; i++) {
            try {
                task.run(url);
            } catch (SQLException expected) {
                // błąd zapytania jest częścią pokazu
            }
        }
        int open = Integer.parseInt(texts(watcher, "SELECT COUNT(*) FROM information_schema.sessions").get(0)) - 1; // bez obserwatora
        run(watcher, "SHUTDOWN"); // sprząta też porzucone połączenia
        return open;
    } catch (SQLException e) {
        throw new IllegalStateException(e);
    }
}

`, `System.out.println("zła metoda zostawiła " + openAfter(Main::leaky));  // 10
System.out.println("dobra zostawiła " + openAfter(Main::safe));        // 0`) },
    10: { prompt: 'Napisz withConnection: otwiera, oddaje połączenie podanej lambdzie i zamyka.', hint: 'Interfejs z metodą rzucającą SQLException i typem wyniku T.', solution: A(POM + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T withConnection(Work<T> work) throws SQLException {
    try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
        return work.run(connection);
    }
}

`, `List<String> titles = withConnection(connection -> {
    run(connection, "${KSQL}");
    return texts(connection, "SELECT tytul FROM ksiazki ORDER BY id");
});
System.out.println(titles);
String product = withConnection(connection -> connection.getMetaData().getDatabaseProductName());
System.out.println(product); // H2`) },
    11: { prompt: 'Napisz query z przepisem na jeden wiersz, żeby nikt więcej nie pisał pętli i zamykania.', hint: 'Interfejs RowMapper<T>. Zwróć List<T>.', solution: M(KSQL, `record Book(int id, String title) {
}
List<Book> books = query(connection, "SELECT id, tytul FROM ksiazki WHERE id >= ? ORDER BY id", rows -> new Book(rows.getInt("id"), rows.getString("tytul")), 2);
System.out.println(books);
System.out.println(query(connection, "SELECT COUNT(*) FROM ksiazki", rows -> rows.getInt(1))); // [3]`, `interface RowMapper<T> {
    T map(ResultSet rows) throws SQLException;
}

static <T> List<T> query(Connection connection, String sql, RowMapper<T> mapper, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<T> result = new ArrayList<>();
            while (rows.next()) result.add(mapper.map(rows));
            return result;
        }
    }
}

`) },
    12: { prompt: 'Metoda zwraca ResultSet i wywołujący dostaje błąd. Pokaż to i popraw.', hint: 'Dane przepisz do listy, zanim blok się skończy.', solution: M(KSQL, `try {
    ResultSet rows = wrong(connection);
    rows.next();
} catch (SQLException e) {
    System.out.println("zła: " + e.getSQLState()); // wiersze już zamknięte
}
System.out.println("dobra: " + right(connection));`, `static ResultSet wrong(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        return statement.executeQuery("SELECT tytul FROM ksiazki"); // zamknięcie polecenia zamyka też wiersze
    }
}

static List<String> right(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT tytul FROM ksiazki ORDER BY id")) {
        List<String> titles = new ArrayList<>();
        while (rows.next()) titles.add(rows.getString(1));
        return titles;
    }
}

`) },
    13: { prompt: 'Napisz inTransaction: zatwierdza po sukcesie, cofa po każdym wyjątku i zawsze zamyka.', hint: 'Wewnętrzny try z rollback() w catch, zewnętrzny z zasobem.', solution: A(POM + `interface Work {
    void run(Connection connection) throws SQLException;
}

static void inTransaction(String url, Work work) throws SQLException {
    try (Connection connection = DriverManager.getConnection(url)) {
        connection.setAutoCommit(false);
        try {
            work.run(connection);
            connection.commit();
        } catch (SQLException | RuntimeException e) {
            connection.rollback();
            throw e;
        }
    }
}

`, `String url = "jdbc:h2:mem:transakcje;DB_CLOSE_DELAY=-1";
inTransaction(url, connection -> run(connection, "CREATE TABLE konta (id INT PRIMARY KEY)"));
inTransaction(url, connection -> run(connection, "INSERT INTO konta VALUES (1)"));
try {
    inTransaction(url, connection -> {
        run(connection, "INSERT INTO konta VALUES (2)");
        throw new IllegalStateException("brak środków");
    });
} catch (IllegalStateException e) {
    System.out.println("cofnięte: " + e.getMessage());
}
inTransaction(url, connection -> System.out.println(texts(connection, "SELECT id FROM konta"))); // [1]`) },
    14: { prompt: 'rollback() też może się nie udać. Nie zgub wtedy pierwszego wyjątku.', hint: 'catch wokół rollback() i e.addSuppressed(…).', solution: A(`interface Work {
    void run(Connection connection) throws SQLException;
}

static void inTransaction(Connection connection, Work work) throws SQLException {
    connection.setAutoCommit(false);
    try {
        work.run(connection);
        connection.commit();
    } catch (SQLException | RuntimeException e) {
        try {
            connection.rollback();
        } catch (SQLException rollbackFailed) {
            e.addSuppressed(rollbackFailed); // dołącz, nie zastępuj
        }
        throw e;
    }
}

`, `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    inTransaction(connection, c -> {
        c.close(); // udajemy zerwane połączenie
        throw new IllegalStateException("prawdziwa przyczyna");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", dołączonych: " + e.getSuppressed().length); // prawdziwa przyczyna, 1
}`) },
    15: { prompt: 'Napisz małą pulę: close() na pożyczonym połączeniu oddaje je, a drugie close() nic nie robi.', hint: 'Proxy dla interfejsu Connection przechwytuje close().', solution: A(POOL + POM, `try (Pool pool = new Pool("jdbc:h2:mem:pula", 2)) {
    Connection saved;
    try (Connection connection = pool.borrow()) {
        saved = connection;
        System.out.println("w środku wolne " + pool.available() + ", " + texts(connection, "SELECT 7")); // 1, [7]
    }
    saved.close(); // powtórzone, nie doda połączenia drugi raz
    System.out.println("po bloku wolne " + pool.available()); // 2
    try {
        saved.createStatement();
    } catch (SQLException e) {
        System.out.println(e.getMessage()); // Połączenie już oddane
    }
}`, 'Exception', PI) },
    16: { prompt: 'Opróżnij pulę trzema wyciekami i pokaż, że błąd dostaje dopiero niewinna, czwarta osoba.', hint: 'Pożycz bez close(). Czekanie musi mieć limit.', solution: A(POOL, `try (Pool pool = new Pool("jdbc:h2:mem:wyciek", 3)) {
    for (int request = 1; request <= 3; request++) {
        pool.borrow(); // ktoś zapomniał o try-with-resources
        System.out.println("żądanie " + request + ", wolne " + pool.available());
    }
    try (Connection connection = pool.borrow()) {
        System.out.println("nie dojdzie");
    } catch (SQLException e) {
        System.out.println("żądanie 4: " + e.getMessage());
    }
}`, 'Exception', PI) },
    17: { prompt: 'Zrób wykrywacz wycieków: zapamiętaj, która metoda pożyczyła połączenie, i wypisz nieoddane.', hint: 'StackWalker albo new Throwable().getStackTrace() w chwili pożyczania.', solution: A(`static class Watcher {
    private final Map<Integer, String> open = new TreeMap<>();
    private int next = 1;

    AutoCloseable borrow() {
        int number = next++;
        open.put(number, new Throwable().getStackTrace()[1].getMethodName()); // [1] to wywołujący
        return () -> open.remove(number);
    }
}

static void goodReport(Watcher watcher) throws Exception {
    try (AutoCloseable connection = watcher.borrow()) {
        System.out.println("raport gotowy");
    }
}

static void badExport(Watcher watcher) {
    watcher.borrow(); // nikt nie zamknie
}

`, `Watcher watcher = new Watcher();
goodReport(watcher);
badExport(watcher);
System.out.println("nieoddane: " + watcher.open); // {2=badExport}
// w HikariCP to samo robi leakDetectionThreshold`) },
    18: { prompt: 'Ktoś oddał do puli połączenie w środku transakcji. Dopilnuj, żeby następna osoba nie dostała jego zmian.', hint: 'Przy oddawaniu rollback() i setAutoCommit(true).', solution: A(POOL + POM, `try (Pool pool = new Pool("jdbc:h2:mem:brudne", 1)) {
    try (Connection connection = pool.borrow()) {
        run(connection, "CREATE TABLE konta (id INT PRIMARY KEY)");
    }
    try (Connection connection = pool.borrow()) {
        connection.setAutoCommit(false);
        run(connection, "INSERT INTO konta VALUES (1)"); // bez commit()
    }
    try (Connection connection = pool.borrow()) { // to samo prawdziwe połączenie
        System.out.println("autoCommit " + connection.getAutoCommit() + ", wierszy " + texts(connection, "SELECT COUNT(*) FROM konta")); // true, [0]
    }
}`, 'Exception', PI) },
    19: { prompt: 'Zmierz czas bloku klasą, którą wpisujesz w try. Ma działać też po wyjątku.', hint: 'Zegar zapamiętaj przy tworzeniu, wypisz w close().', solution: A(`record Timer(String name, long start, List<String> log) implements AutoCloseable {
    Timer(String name, List<String> log) {
        this(name, System.nanoTime(), log);
    }

    @Override
    public void close() {
        long ms = (System.nanoTime() - start) / 1_000_000;
        log.add(name + (ms >= 20 ? " co najmniej 20 ms" : " szybko"));
    }
}

`, `List<String> log = new ArrayList<>();
try (Timer timer = new Timer("raport", log)) {
    Thread.sleep(25);
}
try (Timer timer = new Timer("import", log)) {
    throw new IllegalStateException("zły plik");
} catch (IllegalStateException e) {
    log.add("błąd: " + e.getMessage());
}
System.out.println(log); // [raport co najmniej 20 ms, import szybko, błąd: zły plik]`) },
    20: { prompt: 'Na chwilę wyłącz auto-commit i przywróć poprzednie ustawienie, nawet po błędzie.', hint: 'W konstruktorze zapamiętaj stan, w close() go przywróć.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY);', `try (ManualCommit manual = new ManualCommit(connection)) {
    run(connection, "INSERT INTO konta VALUES (1)");
    run(connection, "INSERT INTO konta VALUES (1)"); // powtórka, wyjątek
    manual.commit();
} catch (SQLException e) {
    System.out.println("błąd " + e.getSQLState());
}
System.out.println("autoCommit " + connection.getAutoCommit() + ", wierszy " + texts(connection, "SELECT COUNT(*) FROM konta")); // true, [0]`, POM + `static class ManualCommit implements AutoCloseable {
    private final Connection connection;
    private final boolean previous;
    private boolean done;

    ManualCommit(Connection connection) throws SQLException {
        this.connection = connection;
        previous = connection.getAutoCommit();
        connection.setAutoCommit(false);
    }

    void commit() throws SQLException {
        connection.commit();
        done = true;
    }

    @Override
    public void close() throws SQLException {
        if (!done) connection.rollback(); // setAutoCommit(true) w trakcie transakcji by ją zatwierdziło
        connection.setAutoCommit(previous);
    }
}

`) },
    21: { prompt: 'Oddaj wiersze jako Stream, który przy zamknięciu zamyka polecenie. Przerwij czytanie po dwóch.', hint: 'Stream.onClose(…). Wywołujący też musi użyć try.', solution: M('CREATE TABLE liczby (n INT); INSERT INTO liczby SELECT x FROM SYSTEM_RANGE(1, 1000);', `Statement[] used = new Statement[1];
try (Stream<Integer> numbers = stream(connection, used)) {
    System.out.println(numbers.limit(2).toList()); // [1, 2], reszty nikt nie przeczytał
}
System.out.println("polecenie zamknięte: " + used[0].isClosed()); // true`, `static Stream<Integer> stream(Connection connection, Statement[] used) throws SQLException {
    Statement statement = connection.createStatement();
    used[0] = statement;
    ResultSet rows = statement.executeQuery("SELECT n FROM liczby ORDER BY n");
    Iterator<Integer> iterator = new Iterator<>() {
        private Boolean ready;

        @Override
        public boolean hasNext() {
            try {
                if (ready == null) ready = rows.next(); // pytanie dwa razy nie może pominąć wiersza
                return ready;
            } catch (SQLException e) {
                throw new IllegalStateException(e);
            }
        }

        @Override
        public Integer next() {
            if (!hasNext()) throw new NoSuchElementException();
            ready = null;
            try {
                return rows.getInt(1);
            } catch (SQLException e) {
                throw new IllegalStateException(e);
            }
        }
    };
    return StreamSupport.stream(Spliterators.spliteratorUnknownSize(iterator, Spliterator.ORDERED), false).onClose(() -> {
        try {
            statement.close(); // zamyka też wiersze
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    });
}

`, ['java.util.Iterator', 'java.util.NoSuchElementException', 'java.util.Spliterator', 'java.util.Spliterators', 'java.util.stream.StreamSupport']) },
    22: { prompt: 'Pokaż błąd ręcznego finally: gdy pierwsze close() rzuci wyjątek, drugie się nie wykona.', hint: 'Porównaj z try-with-resources na tych samych klasach.', solution: A(`static class Door implements AutoCloseable {
    final String name;
    final boolean broken;
    boolean closed;

    Door(String name, boolean broken) {
        this.name = name;
        this.broken = broken;
    }

    @Override
    public void close() {
        if (broken) throw new IllegalStateException("zacięte: " + name);
        closed = true;
    }
}

`, `Door connection = new Door("połączenie", false), rows = new Door("wiersze", true);
try {
    try {
        System.out.println("praca");
    } finally {
        rows.close();       // wyjątek
        connection.close(); // pominięte
    }
} catch (IllegalStateException e) {
    System.out.println("finally: połączenie zamknięte " + connection.closed); // false
}
Door connection2 = new Door("połączenie", false);
try (connection2; Door rows2 = new Door("wiersze", true)) {
    System.out.println("praca");
} catch (IllegalStateException e) {
    System.out.println("try-with-resources: połączenie zamknięte " + connection2.closed); // true
}`) },
    23: { prompt: 'Czytaj zamówienia, a dla każdego jego pozycje. Pokaż, czemu potrzebne są dwa polecenia.', hint: 'Drugie executeQuery() na tym samym Statement zamyka pierwsze wiersze.', solution: M(`CREATE TABLE zamowienia (nr INT PRIMARY KEY); INSERT INTO zamowienia VALUES (1), (2);
CREATE TABLE pozycje (zamowienie INT, nazwa VARCHAR(10)); INSERT INTO pozycje VALUES (1, 'mleko'), (1, 'ser'), (2, 'chleb');`, `try (Statement shared = connection.createStatement(); ResultSet orders = shared.executeQuery("SELECT nr FROM zamowienia")) {
    orders.next();
    shared.executeQuery("SELECT nazwa FROM pozycje"); // zamyka orders
    orders.next();
} catch (SQLException e) {
    System.out.println("jedno polecenie: " + e.getSQLState());
}
try (Statement first = connection.createStatement();
     PreparedStatement second = connection.prepareStatement("SELECT nazwa FROM pozycje WHERE zamowienie = ? ORDER BY nazwa");
     ResultSet orders = first.executeQuery("SELECT nr FROM zamowienia ORDER BY nr")) {
    while (orders.next()) {
        second.setInt(1, orders.getInt(1));
        try (ResultSet items = second.executeQuery()) {
            StringJoiner names = new StringJoiner(", ", orders.getInt(1) + ": ", "");
            while (items.next()) names.add(items.getString(1));
            System.out.println(names);
        }
    }
}
// przy wielu zamówieniach lepszy jest jeden JOIN`) },
    24: { prompt: 'Zamknij to samo dwa razy. Napisz własną klasę, dla której to też jest bezpieczne.', hint: 'Flaga closed sprawdzana na początku close().', solution: A(`static class Export implements AutoCloseable {
    private boolean closed;
    int saved;

    @Override
    public void close() {
        if (closed) return; // drugie wywołanie nic nie robi
        closed = true;
        saved++;
    }
}

`, `Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
connection.close();
connection.close(); // JDBC tego wymaga: drugie zamknięcie bez błędu
Export export = new Export();
try (export) {
    export.close(); // wcześniej, ręcznie
}
System.out.println("zapisano razy " + export.saved); // 1`) },
    25: { prompt: 'Dodaj 1000 wierszy jednym poleceniem zamiast otwierać nowe w każdym obrocie pętli.', hint: 'prepareStatement przed pętlą, addBatch w środku.', solution: M('CREATE TABLE liczby (n INT);', `connection.setAutoCommit(false);
int added = 0;
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) { // jedno na całą pętlę
    for (int i = 1; i <= 1000; i++) {
        statement.setInt(1, i);
        statement.addBatch();
        if (i % 250 == 0) added += statement.executeBatch().length;
    }
}
connection.commit();
System.out.println("dodano " + added); // 1000`) },
    26: { prompt: 'Zapisz raport z bazy do pliku. Plik i wiersze mają się zamknąć także po błędzie, a niepełny plik zniknąć.', hint: 'Pisz do pliku .tmp i zmień nazwę po sukcesie.', solution: M(KSQL, `Path target = Files.createTempDirectory("raport").resolve("ksiazki.csv"), partial = target.resolveSibling("ksiazki.csv.tmp");
for (String sql : List.of("SELECT id, 10 / (id - 2) FROM ksiazki ORDER BY id", "SELECT id, tytul FROM ksiazki ORDER BY id")) {
    try {
        try (BufferedWriter writer = Files.newBufferedWriter(partial);
             Statement statement = connection.createStatement();
             ResultSet rows = statement.executeQuery(sql)) {
            while (rows.next()) writer.write(rows.getInt(1) + ";" + rows.getString(2) + "\\n");
        } // plik zamknięty, dopiero teraz zmiana nazwy
        Files.move(partial, target);
        System.out.println("gotowy: " + Files.readAllLines(target));
    } catch (SQLException e) {
        Files.deleteIfExists(partial);
        System.out.println("błąd " + e.getSQLState() + ", plik istnieje: " + Files.exists(target)); // dzielenie przez zero, false
    }
}
Files.delete(target);
Files.delete(target.getParent());`, '', ['java.io.BufferedWriter']) },
    27: { prompt: 'Użyj w try zmiennej utworzonej wcześniej. Sprawdź, kiedy kompilator na to pozwala.', hint: 'Zmienna nie może być później zmieniana (effectively final).', solution: A(RES, `Resource ready = new Resource("gotowy");
try (ready) { // od Javy 9
    System.out.println("praca z " + ready.name());
}
System.out.println("nadal widoczny: " + ready.name() + ", ale już zamknięty");
// ready = null; // odkomentuj: try (ready) przestanie się kompilować`) },
    28: { prompt: 'Zamknij połączenie z niezatwierdzoną zmianą i sprawdź, czy została w bazie.', hint: 'setAutoCommit(false), INSERT, koniec bloku bez commit().', solution: A(POM, `String url = "jdbc:h2:mem:bezcommit;DB_CLOSE_DELAY=-1";
try (Connection connection = DriverManager.getConnection(url)) {
    run(connection, "CREATE TABLE konta (id INT PRIMARY KEY)");
    connection.setAutoCommit(false);
    run(connection, "INSERT INTO konta VALUES (1)");
}
try (Connection connection = DriverManager.getConnection(url)) {
    System.out.println("wierszy " + texts(connection, "SELECT COUNT(*) FROM konta")); // [0]
}
// Oracle w tym miejscu zatwierdza, więc nigdy na to nie licz: pisz commit() albo rollback()`) },
    29: { prompt: 'Napisz test, który pilnuje, że metoda zamyka wszystko, co otworzyła.', hint: 'Proxy dla Connection zapisuje polecenia, a po teście sprawdzasz isClosed().', solution: A(RUN + `static Connection watched(Connection real, List<Statement> opened) {
    return (Connection) Proxy.newProxyInstance(Connection.class.getClassLoader(), new Class<?>[]{Connection.class}, (proxy, method, args) -> {
        Object result = method.invoke(real, args);
        if (result instanceof Statement statement) opened.add(statement);
        return result;
    });
}

static int good(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT 5")) {
        rows.next();
        return rows.getInt(1);
    }
}

static int bad(Connection connection) throws SQLException {
    ResultSet rows = connection.createStatement().executeQuery("SELECT 5"); // polecenia nikt nie trzyma i nikt nie zamknie
    rows.next();
    return rows.getInt(1);
}

`, `try (Connection real = DriverManager.getConnection("jdbc:h2:mem:")) {
    List<Statement> opened = new ArrayList<>();
    good(watched(real, opened));
    System.out.println("good zostawia otwarte: " + !opened.get(0).isClosed()); // false
    opened.clear();
    bad(watched(real, opened));
    System.out.println("bad zostawia otwarte: " + !opened.get(0).isClosed());  // true
}`, 'Exception', ['java.lang.reflect.Proxy']) },
    30: { prompt: 'Złóż katalog książek na puli: dodaj, znajdź, przenieś w transakcji. Po stu żądaniach z błędami pula ma być pełna.', hint: 'Metody pożyczają same, transakcja w jednym miejscu, na końcu available() równe rozmiarowi.', solution: A(POOL + POM + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

record Catalog(Pool pool) {
    <T> T inTransaction(Work<T> work) throws SQLException {
        try (Connection connection = pool.borrow()) {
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

    void add(int id, String title) throws SQLException {
        inTransaction(connection -> {
            try (PreparedStatement statement = connection.prepareStatement("INSERT INTO ksiazki VALUES (?, ?)")) {
                statement.setInt(1, id);
                statement.setString(2, title);
                return statement.executeUpdate();
            }
        });
    }

    int count() throws SQLException {
        return inTransaction(connection -> Integer.parseInt(texts(connection, "SELECT COUNT(*) FROM ksiazki").get(0)));
    }
}

`, `try (Pool pool = new Pool("jdbc:h2:mem:katalog;LOCK_TIMEOUT=5000", 3)) {
    try (Connection connection = pool.borrow()) {
        run(connection, "CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(20) NOT NULL)");
    }
    Catalog catalog = new Catalog(pool);
    AtomicInteger failed = new AtomicInteger();
    try (ExecutorService clients = Executors.newFixedThreadPool(3)) {
        for (int i = 0; i < 100; i++) {
            int number = i;
            clients.submit(() -> {
                try {
                    catalog.add(number, number % 4 == 0 ? null : "Tom " + number); // co czwarta bez tytułu
                } catch (SQLException e) {
                    failed.incrementAndGet();
                }
            });
        }
    }
    System.out.println("błędów " + failed + ", książek " + catalog.count() + ", wolnych połączeń " + pool.available()); // 25, 75, 3
}`, 'Exception', PI) },
  },
  quiz: {
    1: Q('B', 'Które trzy rzeczy z JDBC zamykasz po odczycie danych?', ['String, List i Optional', 'Connection, Statement i ResultSet', 'Tylko Connection, bo reszta to zwykłe teksty', 'DriverManager, Driver i URL'], 'Każda trzyma coś po stronie bazy: połączenie, przygotowane polecenie albo otwarte wiersze. Wszystkie są AutoCloseable.'),
    2: Q('D', 'W jakiej kolejności try-with-resources zamyka zasoby?', ['W kolejności deklaracji', 'Wszystkie w tej samej chwili', 'Od najwolniejszego', 'Odwrotnie do deklaracji'], 'Ostatni otwarty korzysta z wcześniejszych, więc musi zniknąć pierwszy. Jak buty przed skarpetami.'),
    3: Q('A', 'Kiedy try-with-resources zamyka zasoby po wyjątku w środku?', ['Zanim ruszy catch', 'Po wykonaniu catch', 'Dopiero na końcu metody', 'Gdy ruszy odśmiecanie pamięci'], 'W catch tego samego try połączenie jest już zamknięte. Dlatego rollback() wymaga osobnego, wewnętrznego try.'),
    4: J('C', 'Co wypisze:', ['zamyka a zamyka b', 'praca zamyka a zamyka b', 'praca zamyka b zamyka a', 'zamyka b zamyka a praca'], 'Najpierw treść bloku, potem zamykanie od ostatniego zasobu.', R + 'try (Drzwi a = new Drzwi("a"); Drzwi b = new Drzwi("b")) {\n    System.out.println("praca");\n}'),
    5: J('B', 'Co wypisze:', ['błąd zamyka a', 'zamyka a błąd', 'błąd', 'zamyka a'], 'Wyjątek przerywa blok, Java zamyka zasób i dopiero potem przechodzi do catch.', R + 'try (Drzwi a = new Drzwi("a")) {\n    throw new IllegalStateException();\n} catch (IllegalStateException e) {\n    System.out.println("błąd");\n}'),
    6: J('D', 'Co wypisze:', ['zamyka', 'praca', 'close', 'praca close'], 'Praca się udała, więc jedynym wyjątkiem jest ten z close() i to on trafia do catch.', Z + 'try (Zly zasob = new Zly("close")) {\n    System.out.println("praca");\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage());\n}'),
    7: J('A', 'Co wypisze:', ['praca 1', 'close 0', 'close 1', 'praca 0'], 'Główny jest wyjątek z pracy, bo to on jest przyczyną. Ten z close() jest dołączony i widać go w getSuppressed().', Z + 'try (Zly zasob = new Zly("close")) {\n    throw new IllegalStateException("praca");\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage() + " " + e.getSuppressed().length);\n}'),
    8: J('C', 'Co wypisze:', ['false', 'null', 'true', 'Błąd'], 'Blok się skończył, więc polecenie jest zamknięte. O isClosed() wolno pytać także po zamknięciu.', 'Statement saved;\ntry (Statement statement = connection.createStatement()) {\n    saved = statement;\n}\nSystem.out.println(saved.isClosed());'),
    9: J('B', 'Co się stanie?', ['Wypisze true', 'SQLException, wiersze są zamknięte', 'Wypisze false', 'Wypisze null'], 'Zamknięcie polecenia zamyka też jego ResultSet. Z metody zwracaj listę, a nie wiersze.', 'ResultSet rows;\ntry (Statement statement = connection.createStatement()) {\n    rows = statement.executeQuery("SELECT tytul FROM ksiazki");\n}\nSystem.out.println(rows.next());', [KS], { ocz: 'BLAD 90007' }),
    10: J('D', 'Co się stanie?', ['Wypisze Lalka', 'Wypisze Potop', 'Wypisze 2', 'SQLException, pierwszy ResultSet jest zamknięty'], 'Jedno Statement trzyma jeden otwarty wynik. Drugie zapytanie zamknęło pierwszy, więc potrzebne są dwa polecenia.', 'Statement statement = connection.createStatement();\nResultSet first = statement.executeQuery("SELECT tytul FROM ksiazki");\nResultSet second = statement.executeQuery("SELECT COUNT(*) FROM ksiazki");\nfirst.next();\nSystem.out.println(first.getString(1));', [KS], { ocz: 'BLAD 90007' }),
    11: J('A', 'Co wypisze:', ['koniec', 'null', 'zamyka null', 'NullPointerException'], 'Dla zasobu równego null Java pomija close(). To zaplanowane zachowanie, nie szczęśliwy traf.', 'try (Statement statement = null) {\n    System.out.println("koniec");\n}'),
    12: J('C', 'Co wypisze:', ['zamyka a zamyka a', 'praca', 'zamyka a praca zamyka a', 'praca zamyka a'], 'Ręczne close() niczego nie odwołuje: na końcu bloku Java zamknie zasób jeszcze raz. Dlatego close() ma być bezpieczne przy powtórzeniu.', R + 'try (Drzwi a = new Drzwi("a")) {\n    a.close();\n    System.out.println("praca");\n}'),
    13: J('B', 'Co wypisze:', ['zamyka b zamyka a błąd', 'zamyka a błąd', 'błąd', 'zamyka a zamyka b błąd'], 'Drugi zasób nie powstał, więc nie ma czego zamykać. Pierwszy był już otwarty i Java go zamknęła.', R + 'try (Drzwi a = new Drzwi("a");\n     Drzwi b = new Drzwi(List.of("b").get(5))) {\n    System.out.println("praca");\n} catch (IndexOutOfBoundsException e) {\n    System.out.println("błąd");\n}'),
    14: J('D', 'Co wypisze:', ['1', 'zamyka a', '1 zamyka a', 'zamyka a 1'], 'Wartość z return jest już policzona, ale metoda oddaje ją dopiero po zamknięciu zasobu.', R + 'java.util.function.Supplier<Integer> metoda = () -> {\n    try (Drzwi a = new Drzwi("a")) {\n        return 1;\n    }\n};\nSystem.out.println(metoda.get());'),
    15: J('A', 'Co wypisze:', ['zamyka a zamyka a', 'zamyka a', 'zamyka 0 zamyka 1', 'Błąd'], 'Każdy obrót pętli to osobny blok, więc zasób jest otwierany i zamykany dwa razy.', R + 'for (int i = 0; i < 2; i++) {\n    try (Drzwi a = new Drzwi("a")) { }\n}'),
    16: J('C', 'Co wypisze:', ['true', 'Błąd', 'false', 'null'], 'Zamknięcie polecenia nie rusza połączenia. W drugą stronę tak: zamknięte połączenie zamyka swoje polecenia.', 'try (Statement statement = connection.createStatement()) {\n    statement.execute("SELECT 1");\n}\nSystem.out.println(connection.isClosed());'),
    17: J('B', 'Co wypisze:', ['Błąd', 'true', 'false', 'null'], 'Drugie close() jest dozwolone i nic nie robi. Tego wymaga opis JDBC.', 'Statement statement = connection.createStatement();\nstatement.close();\nstatement.close();\nSystem.out.println(statement.isClosed());'),
    18: J('D', 'Co wypisze:', ['a b', 'b', 'a', 'b a'], 'Wyjątek z zamykania b dostaje w dodatku ten z zamykania a, bo b zamyka się pierwsze. Żaden nie ginie.', Z + 'try (Zly a = new Zly("a"); Zly b = new Zly("b")) {\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage() + " " + e.getSuppressed()[0].getMessage());\n}'),
    19: J('A', 'Co wypisze:', ['zamyka a błąd koniec', 'błąd zamyka a koniec', 'koniec zamyka a błąd', 'błąd koniec zamyka a'], 'Najpierw zamknięcie zasobu, potem catch, a finally na samym końcu.', R + 'try (Drzwi a = new Drzwi("a")) {\n    throw new IllegalStateException();\n} catch (IllegalStateException e) {\n    System.out.println("błąd");\n} finally {\n    System.out.println("koniec");\n}'),
    20: J('C', 'Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'SQLException, polecenie jest zamknięte', 'Polecenie otworzy się ponownie'], 'Zamkniętego polecenia nie da się użyć drugi raz. Przygotuj nowe albo trzymaj otwarte przez całą pętlę.', 'PreparedStatement statement = connection.prepareStatement("SELECT 1");\nstatement.close();\nSystem.out.println(statement.executeQuery().next());', [], { ocz: 'BLAD 90007' }),
    21: Q('B', 'Co robi close() na połączeniu z puli, np. HikariCP?', ['Zamyka je na stałe w bazie', 'Oddaje je do puli', 'Zatwierdza transakcję', 'Czeka, aż pula będzie pusta'], 'Dostajesz obiekt, który tylko udaje zwykłe połączenie. Następna osoba użyje tego samego prawdziwego połączenia.'),
    22: Q('D', 'Pula ma 10 połączeń. Metoda po błędzie nie wywołuje close(). Co się stanie po 10 błędach?', ['Pula urośnie do 20', 'Baza sama je odbierze i odda innym po sekundzie', 'Nic, błędy nie zajmują połączeń', 'Każda następna osoba będzie czekać na połączenie'], 'Połączenia są zajęte, choć nikt z nich nie korzysta. Po limicie czekania leci „Connection is not available”.'),
    23: Q('A', 'Serwis staje po kilku godzinach, a restart pomaga. Na co to wskazuje?', ['Coś zabiera połączenia i ich nie oddaje', 'Za krótkie hasło do bazy danych', 'Zbyt wiele indeksów na jednej tabeli', 'Brak klucza głównego w tabeli'], 'Restart otwiera pulę od nowa, więc problem wraca po podobnym czasie. Szukaj getConnection() poza try-with-resources.'),
    24: Q('C', 'Błąd „brak wolnych połączeń” pokazuje metodę raportu. Czy to ona cieknie?', ['Tak, zawsze', 'Tak, bo na jej wierszu powstał ten wyjątek', 'Niekoniecznie, ona tylko nie doczekała się swojego', 'Nie, raporty nie używają bazy'], 'Winny pożyczył wcześniej i nie oddał. Pomoże leakDetectionThreshold w HikariCP: wypisze miejsce pożyczenia.'),
    25: Q('B', 'Czemu nie wystarczy po prostu zwiększyć pulę, gdy brakuje połączeń?', ['Pula nie może mieć więcej niż 10', 'Przy wycieku większa też się skończy, tylko później', 'Większa pula nie przyjmuje poleceń', 'Baza zmieni wtedy hasło'], 'Najpierw znajdź wyciek. Zbyt duża pula dodatkowo obciąża bazę i zwalnia wszystkich.'),
    26: Q('D', 'Połączenie było w transakcji, a blok się skończył bez commit(). Co z danymi?', ['Zawsze zostaną zapisane, bo close() zatwierdza', 'Trafią do logu', 'Zapiszą się po minucie', 'Zależy od bazy, więc zawsze pisz commit() albo rollback()'], 'H2 i PostgreSQL cofną, Oracle zatwierdzi. Pula HikariCP przy oddaniu cofa.'),
    27: Q('A', 'Gdzie wywołać rollback() przy try-with-resources?', ['W catch wewnętrznego try, gdy połączenie jest otwarte', 'W catch tego samego try, które ma połączenie', 'Zaraz po zamknięciu połączenia, za blokiem', 'W konstruktorze klasy'], 'W catch zewnętrznego try połączenie jest już zamknięte, a zmienna nawet niewidoczna.'),
    28: Q('C', 'Czy zmienna z nawiasu try jest widoczna w catch?', ['Tak, zawsze', 'Tak, ale ma wartość null', 'Nie, jej zakres kończy się na bloku', 'Tylko w finally'], 'Żyje tylko w bloku try. Jeśli potrzebujesz jej później, zadeklaruj ją wcześniej i wpisz w nawias samą nazwę.'),
    29: Q('B', 'Metoda dostaje Connection jako parametr. Czy ma je zamknąć?', ['Tak, każda metoda zamyka to, czego używa', 'Nie, zamyka ten, kto otworzył', 'Tylko po błędzie', 'Tak, ale dopiero po commit()'], 'Wywołujący może mieć w toku transakcję i wywołać jeszcze trzy inne metody. Zamknij tylko swoje polecenia i wiersze.'),
    30: Q('D', 'Co metoda powinna oddać zamiast ResultSet?', ['Statement', 'Connection', 'Nazwę tabeli', 'Listę obiektów z danymi'], 'Wiersze żyją tylko, dopóki połączenie jest otwarte. Listę można spokojnie podać dalej.'),
    31: Q('A', 'connection.createStatement().executeQuery(sql) w jednej linii. Co jest nie tak?', ['Polecenia nikt nie zamknie, bo nie ma go w zmiennej', 'Tak nie da się napisać, to się nie skompiluje', 'Wynik będzie pusty', 'SQL wykona się dwa razy'], 'Zamknięcie samych wierszy zostawia otwarte polecenie. W prawdziwym programie rozpisz to na dwa zasoby w try.'),
    32: Q('C', 'W pętli po 10 000 klientów każdy obrót robi prepareStatement() bez close(). Co grozi?', ['Nic, Java zamyka je po każdym obrocie', 'Dane pomieszają się między obrotami', 'Skończą się kursory albo pamięć', 'Pętla zakończy się wcześniej'], 'W Oracle dostaniesz „maximum open cursors exceeded”. Przygotuj polecenie raz przed pętlą i zmieniaj tylko parametry.'),
    33: Q('B', 'Czemu parametr w PreparedStatement wymusza dwa bloki try?', ['Bo JDBC pozwala najwyżej na dwa zasoby naraz', 'Bo trzeba go ustawić, zanim powstanie ResultSet', 'Bo parametr też trzeba zamknąć', 'Bo tak jest szybciej'], 'W nawiasie try są tylko deklaracje zasobów. setInt() musi się zmieścić między poleceniem a executeQuery().'),
    34: Q('D', 'Czy zamknięcie samego Connection wystarczy przy puli?', ['Tak, zawsze i przy każdej puli na świecie', 'Nie, połączenia nie trzeba zamykać', 'Tak, bo pula usuwa tabele', 'Pula zwykle domknie resztę, ale nie licz na to'], 'Dobre pule zamykają polecenia przy oddaniu. Do tego czasu i tak trzymają pamięć, więc zamykaj wszystko od razu.'),
    35: Q('A', 'Jaki warunek musi spełniać klasa, by stanąć w nawiasie try?', ['Implementować AutoCloseable', 'Mieć metodę open()', 'Dziedziczyć po Connection', 'Być rekordem'], 'Wymagana jest tylko metoda close(). Dlatego działają tam pliki, gniazda i Twoje własne klasy.'),
    36: Q('C', 'AutoCloseable czy Closeable? Czym się różnią?', ['Niczym', 'Closeable nie działa w try', 'Closeable rzuca najwyżej IOException', 'AutoCloseable jest tylko dla baz'], 'Closeable jest dla wejścia i wyjścia, a jego drugie close() musi być bez skutku. AutoCloseable jest ogólniejsze.'),
    37: Q('B', 'Własna klasa, close() bez „throws Exception”. Po co?', ['Żeby close() działało szybciej', 'Żeby używający nie musiał łapać Exception', 'Bo inaczej się nie skompiluje', 'Żeby wyjątki znikały'], 'Implementując metodę, możesz obiecać mniej wyjątków niż interfejs. Wtedy try nie wymaga catch.'),
    38: Q('D', 'Od Javy 9 można napisać try (connection) {…} z gotową zmienną. Warunek?', ['Zmienna jest zadeklarowana przez var', 'Zmienna jest polem static', 'Zmienna ma wartość null', 'Zmienna nie jest później zmieniana'], 'Musi być final albo tak używana. Inaczej nie byłoby wiadomo, który obiekt zamknąć.'),
    39: Q('A', 'Stary kod: w finally rows.close(), statement.close(), connection.close(). Co może pójść źle?', ['Pierwsze close() rzuci wyjątek i reszta przepadnie', 'finally nie wykona się, gdy poleci wyjątek', 'Kolejność jest odwrotna niż trzeba', 'Kod nie zadziała w nowszej Javie'], 'Połączenie zostanie wtedy otwarte. try-with-resources zamyka każdy zasób niezależnie od pozostałych.'),
    40: Q('C', 'W finally ktoś zostawił catch (SQLException e) { } przy close(). Czemu to źle?', ['Puste catch się nie kompiluje', 'Wyjątek poleci drugi raz', 'O kłopocie z bazą nikt się nie dowie', 'close() wykona się dwa razy'], 'Pusty catch ukrywa zerwane połączenia. Przy try-with-resources taki wyjątek jest dołączony do głównego.'),
    41: Q('B', 'Wyjątek z pracy i wyjątek z close(). Co było przed try-with-resources?', ['Leciały oba naraz i catch łapał je po kolei', 'Ten z close() w finally zakrywał prawdziwą przyczynę', 'Java wybierała ważniejszy', 'Program się wyłączał'], 'Wyjątek rzucony w finally zastępuje poprzedni. W logu widać było „nie da się zamknąć”, a nie zły SQL.'),
    42: Q('D', 'Gdzie w wydruku błędu zobaczysz wyjątek z close()?', ['Nigdzie', 'W osobnym pliku', 'Przed głównym wyjątkiem', 'Pod głównym, po słowie Suppressed'], 'printStackTrace() wypisuje wyjątki dołączone z wcięciem. „Caused by” to co innego: przyczyna głównego.'),
    43: Q('A', 'Suppressed i Caused by. Jaka jest różnica?', ['Pierwszy zdarzył się obok, drugi był powodem', 'Żadna, to dwie nazwy tego samego', 'Caused by zawsze pochodzi z bazy danych', 'Suppressed oznacza błąd kompilacji'], 'Zły SQL opakowany w Twój wyjątek to Caused by. Błąd zamykania po nim to Suppressed.'),
    44: Q('C', 'Czy odśmiecanie pamięci (GC) zamknie zapomniane połączenie?', ['Tak, od razu', 'Tak, co minutę', 'Nie można na to liczyć', 'Tylko w H2'], 'GC rusza, gdy brakuje pamięci, a nie połączeń. Pula skończy się dużo wcześniej.'),
    45: Q('B', 'Pole „private Connection connection” w klasie serwisu używanej przez wielu ludzi. Problem?', ['Pole zajmuje za dużo pamięci', 'Wszyscy mieszają się w jednej transakcji', 'Pole musi być public', 'Nie da się go zamknąć'], 'commit() jednej osoby zatwierdzi połowę pracy drugiej. Trzymaj w polu DataSource i pożyczaj połączenie w metodzie.'),
    46: Q('D', 'Co trzymać w polu klasy zamiast połączenia?', ['ResultSet', 'PreparedStatement', 'Hasło i login', 'DataSource'], 'To źródło połączeń, bezpieczne dla wielu wątków. Każda metoda bierze z niego własne na krótko.'),
    47: Q('A', 'Metoda A trzyma połączenie z puli i woła metodę B, która bierze drugie. Co grozi przy dużym ruchu?', ['Wszyscy trzymają po jednym i czekają na drugie', 'B dostanie to samo połączenie i je zamknie', 'Nic, pula to rozumie', 'Połączenia się skleją'], 'Pula opustoszała, a nikt nie odda, bo czeka. Przekaż połączenie parametrem albo użyj transakcji Springa.'),
    48: Q('C', 'Kiedy brać połączenie z puli?', ['Na początku programu', 'Przy logowaniu użytkownika', 'Tuż przed zapytaniem', 'Przed wysłaniem maila'], 'Im krócej je trzymasz, tym więcej osób obsłuży ta sama pula. Liczenie i sieć zostaw na zewnątrz.'),
    49: Q('B', 'Wewnątrz try z połączeniem wołasz obcy serwis, który odpowiada 5 s. Co jest źle?', ['Obcy serwis zobaczy hasło', 'Połączenie stoi bezczynnie przez 5 s', 'try nie działa z siecią', 'Zapytanie wykona się ponownie'], 'Przy 10 połączeniach wystarczy 10 takich żądań i serwis stoi. Zadzwoń przed pobraniem połączenia albo po jego oddaniu.'),
    50: Q('D', 'Co robi za Ciebie JdbcTemplate w Springu?', ['Pisze SQL na podstawie nazwy metody', 'Zakłada indeksy tam, gdzie zapytania są wolne', 'Zmienia hasła', 'Otwiera i zamyka połączenie, polecenie i wiersze'], 'Podajesz SQL, parametry i przepis na jeden wiersz. Zapomnieć o close() po prostu nie ma jak.'),
    51: Q('A', 'Spring, @Transactional i zwykłe dataSource.getConnection() w środku metody. Co dostaniesz?', ['Osobne połączenie, poza transakcją', 'Połączenie z tej transakcji', 'null', 'Wyjątek przy starcie'], 'Jego zmiany nie cofną się razem z resztą. Użyj JdbcTemplate albo DataSourceUtils.getConnection().'),
    52: Q('C', 'Ile zasobów zmieści się w jednym try?', ['Jeden', 'Trzy', 'Dowolnie wiele', 'Tyle, ile jest rdzeni'], 'Oddzielasz je średnikami. Gdy robi się ich więcej niż trzy lub cztery, podziel kod na metody.'),
    53: Q('B', 'Czy po ostatnim zasobie w nawiasie musi stać średnik?', ['Tak, inaczej błąd', 'Nie, ale może', 'Nie wolno go postawić', 'Tylko przy jednym zasobie'], 'Oba zapisy są poprawne. Zwykle się go pomija.'),
    54: Q('D', 'Wyjątek poleciał już przy DriverManager.getConnection(). Co zamknie Java?', ['Połączenie', 'Połączenie i polecenie', 'Wszystkie trzy', 'Nic, bo nic nie powstało'], 'Zamykane są tylko zasoby, które udało się otworzyć. Treść bloku w ogóle nie ruszy.'),
    55: Q('A', 'prepareStatement() ma literówkę w SQL. Co z połączeniem otwartym chwilę wcześniej?', ['Java je zamknie', 'Zostanie otwarte', 'Zamknie je baza po godzinie', 'Trzeba je zamknąć w catch'], 'Zasób otwarty wcześniej w tym samym nawiasie jest już chroniony. Ręczny kod często o tym zapomina.'),
    56: Q('C', 'Czym jest „execute around”, czyli metoda withConnection(lambda)?', ['Uruchamianiem SQL w pętli, aż się uda', 'Klasą dziedziczącą po Connection z własnym close()', 'Metodą, która otwiera i zamyka, a pracę dostaje w lambdzie', 'Sposobem na ominięcie commit()'], 'Kto jej używa, nie może zapomnieć o zamknięciu. Tak samo działa TransactionTemplate w Springu.'),
    57: Q('B', 'withConnection(c -> c) oddaje połączenie na zewnątrz. Co dostanie wywołujący?', ['Działające połączenie', 'Zamknięte połączenie', 'null', 'Kopię połączenia'], 'Lambda zwróciła obiekt, ale metoda po niej wszystko zamknęła. Z lambdy zwracaj dane, a nie zasoby.'),
    58: Q('D', 'Zwracasz z metody Stream zbudowany na ResultSet. Kto ma go zamknąć?', ['Nikt, Stream zamyka się sam', 'GC', 'Metoda, zanim go odda', 'Wywołujący, przez try'], 'Operacja końcowa, np. toList(), nie zamyka strumienia. Zamyka go dopiero close(), a ono uruchamia onClose().'),
    59: Q('A', 'Repozytorium Spring Data zwraca Stream<Klient>. Jak go użyć?', ['W try i wewnątrz transakcji', 'Zapisać w polu klasy', 'Po zakończeniu transakcji', 'Bez zamykania, to nie JDBC'], 'Pod spodem jest otwarty ResultSet. Bez try połączenie zostanie zajęte, a poza transakcją dane przestaną płynąć.'),
    60: Q('C', 'Trzeba przeczytać 5 milionów wierszy. Lista czy praca wiersz po wierszu?', ['Lista, bo ResultSet trzeba zamknąć', 'Wszystko jedno', 'Wiersz po wierszu wewnątrz try', 'Pięć milionów połączeń'], 'Lista zajęłaby całą pamięć. Podaj metodzie, co ma zrobić z wierszem, a otwieranie i zamykanie zostaw jej.'),
    61: Q('B', 'Co się stanie z wierszami (ResultSet), gdy wywołasz commit() w trakcie czytania?', ['Zawsze czytasz dalej od tego samego miejsca', 'Zależnie od sterownika mogą się zamknąć', 'Zaczną się od początku', 'Zamienią się w listę'], 'Mówi o tym „holdability”. Bezpieczniej skończyć czytanie albo pisać na osobnym połączeniu.'),
    62: Q('D', 'setAutoCommit(true) w środku transakcji. Co zrobi JDBC?', ['Cofnie zmiany', 'Rzuci wyjątek zawsze', 'Nic', 'Zatwierdzi dotychczasowe zmiany'], 'Dlatego przy sprzątaniu najpierw rollback(), a dopiero potem przywracanie ustawienia.'),
    63: Q('A', 'Oddajesz do puli połączenie z setAutoCommit(false). Co robi HikariCP?', ['Przywraca ustawienia początkowe', 'Zostawia, następna osoba się zdziwi', 'Wyrzuca połączenie', 'Zatwierdza zmiany'], 'Cofa też niezatwierdzone zmiany. Prosta, własna pula tego nie zrobi, jeśli o tym nie pomyślisz.'),
    64: Q('C', 'SET search_path w PostgreSQL na połączeniu z puli. Na co uważać?', ['Pula tego zabrania', 'Zmieni się nazwa bazy', 'Ustawienie zobaczy następna osoba', 'Połączenie się zamknie'], 'Pula zna tylko ustawienia JDBC, a nie własne SET. Użyj SET LOCAL, które kończy się razem z transakcją.'),
    65: Q('B', 'try (Lock lock = new ReentrantLock()) się nie kompiluje. Dlaczego?', ['Lock trzeba zamknąć ręcznie w bazie', 'Lock nie jest AutoCloseable', 'Lock musi być static', 'Brakuje średnika'], 'Nie ma metody close(). Zostaje lock() i unlock() w finally albo mała własna klasa z close().'),
    66: Q('D', 'ExecutorService w try (od Javy 19). Co robi close()?', ['Przerywa zadania natychmiast', 'Nic', 'Usuwa wyniki', 'Czeka na skończenie zadań'], 'Nowych nie przyjmuje, a rozpoczęte i czekające kończy. Zadanie, które nigdy się nie skończy, zatrzyma tu program.'),
    67: Q('A', 'Zapis do pliku i odczyt z bazy w jednym try. Kiedy zmienić nazwę pliku z .tmp na docelową?', ['Po bloku, gdy plik jest zamknięty', 'Na początku bloku', 'W środku pętli', 'W catch'], 'Dopiero close() dopisuje resztę danych z bufora. Po wyjątku zostaje tylko plik .tmp, który łatwo skasować.'),
    68: Q('C', 'BufferedWriter nie został zamknięty, a plik jest pusty. Dlaczego?', ['Zły rozmiar czcionki', 'Baza nie oddała jeszcze wierszy', 'Dane zostały w buforze', 'Plik jest tylko do odczytu'], 'Bufor zapisuje się, gdy się zapełni, przy flush() albo przy close(). try-with-resources załatwia sprawę.'),
    69: Q('B', 'Jak w teście sprawdzić, że metoda oddaje połączenie także po błędzie?', ['Czekać godzinę i sprawdzić, czy serwis żyje', 'Wywołać ją z błędem i sprawdzić liczbę zajętych', 'Przeczytać jej nazwę', 'Uruchomić ją raz bez błędu'], 'W HikariCP pokaże to getActiveConnections(). Prosty sposób: pula o rozmiarze 1 i dwa wywołania z rzędu.'),
    70: Q('D', 'Pula testowa ma rozmiar 1. Co dzięki temu szybko wychodzi?', ['Wolny procesor', 'Literówki w SQL', 'Brak indeksów', 'Wycieki i branie drugiego połączenia'], 'Drugie pobranie od razu zawiśnie. Na serwerze z pulą 10 wyszłoby to dopiero pod obciążeniem.'),
    71: Q('A', 'Co oznacza leakDetectionThreshold=30000 w HikariCP?', ['Ostrzeż, gdy ktoś trzyma połączenie ponad 30 s', 'Zamknij pulę po 30 s', 'Przyjmij najwyżej 30 000 połączeń jednocześnie', 'Zrób kopię co 30 s'], 'W logu zobaczysz stos wywołań z chwili pobrania. Połączenia nie odbierze, to tylko ostrzeżenie.'),
    72: Q('C', 'Połączenie zerwało się w trakcie pracy. Czy close() trzeba wywołać?', ['Nie, już nie działa', 'Tylko w PostgreSQL', 'Tak, żeby pula mogła je wymienić', 'Nie, bo rzuci wyjątek'], 'Dla puli jest dalej pożyczone, dopóki nie wróci. Po oddaniu pula sprawdzi je i otworzy nowe.'),
    73: Q('B', 'connection.isClosed() zwraca false. Czy połączenie na pewno działa?', ['Tak', 'Nie, mówi tylko, czy ktoś wywołał close()', 'Tak, jeśli pula jest pełna', 'Nie, false znaczy „zepsute”'], 'Zerwany kabel nie zmienia tej odpowiedzi. Prawdziwe sprawdzenie robi isValid(2), które pyta bazę.'),
    74: Q('D', 'Czy trzeba zamykać ResultSet, skoro zaraz zamykasz Statement?', ['Nie wolno', 'Tak, inaczej błąd', 'Tylko w MySQL', 'Nie trzeba, ale w try nic nie kosztuje'], 'Polecenie zamknie swoje wiersze. Zasób w nawiasie przydaje się, gdy to samo polecenie wykonujesz wiele razy.'),
    75: Q('A', 'Co robi statement.closeOnCompletion()?', ['Zamyka polecenie, gdy zamkną się jego wiersze', 'Zatwierdza transakcję', 'Zamyka połączenie po commit()', 'Wykonuje polecenie do końca mimo błędów'], 'Przydatne rzadko, np. gdy oddajesz komuś same wiersze. Zwykle prościej wpisać oba w try.'),
    76: Q('C', 'Kod w try rzuca Error, np. brak pamięci. Czy zasoby zostaną zamknięte?', ['Nie, tylko po Exception', 'Tylko połączenia', 'Tak, po każdym rzuconym błędzie', 'Nie, program kończy się od razu'], 'Zamykanie działa dla każdego Throwable. Nie zadziała dopiero przy wyłączeniu procesu, np. kill -9.'),
    77: Q('B', 'Proces został zabity w trakcie transakcji. Co zrobi baza z połączeniem?', ['Zatwierdzi zmiany', 'Zauważy zerwanie i cofnie transakcję', 'Zostawi je na zawsze', 'Uruchomi program ponownie i dokończy'], 'Blokady zostają do chwili wykrycia zerwania. Przy zaniku sieci może to potrwać, stąd limity po stronie bazy.'),
    78: Q('D', 'return w środku try-with-resources. Co z zasobami?', ['Zostają otwarte', 'Zamkną się po wyjściu z programu', 'Kompilator zabroni', 'Zamkną się przed oddaniem wyniku'], 'Każda droga wyjścia z bloku zamyka zasoby: koniec, return, break, continue i wyjątek.'),
    79: Q('A', 'System.exit(0) w środku try. Czy close() się wykona?', ['Nie, program kończy się od razu', 'Tak, zawsze', 'Tylko dla połączeń', 'Tylko gdy jest finally'], 'exit() nie wychodzi z bloku, tylko zatrzymuje całą JVM. finally też się nie wykona.'),
    80: Q('C', 'Otwierasz w pętli zasób, a blok try jest poza pętlą. Co z zasobami z pętli?', ['Zamkną się na końcu try', 'Zamkną się co obrót', 'Nikt ich nie zamknie', 'Pętla zamknie ostatni'], 'Java zamyka tylko to, co stoi w nawiasie. Wstaw osobny try do środka pętli.'),
    81: Q('B', 'Konstruktor klasy Raport otwiera połączenie, a potem rzuca wyjątek. try (Raport r = new Raport()). Co z połączeniem?', ['Zamknie je close() raportu', 'Zostanie otwarte', 'Zamknie je kompilator', 'Nie zdąży się otworzyć'], 'Obiekt nie powstał, więc nie ma na czym wywołać close(). Konstruktor musi posprzątać po sobie w catch.'),
    82: Q('D', 'Dwie klasy trzymają to samo połączenie i obie je zamykają. Co z tego wyniknie?', ['Nic złego nigdy', 'Połączenie otworzy się ponownie', 'Błąd kompilacji', 'Druga może pracować na zamkniętym'], 'Umów się, kto jest właścicielem. Jeden otwiera i zamyka, reszta dostaje połączenie tylko do użycia.'),
    83: Q('A', 'Po co w close() własnej klasy flaga „już zamknięte”?', ['Żeby powtórne wywołanie nic nie zepsuło', 'Żeby close() dało się wywołać spoza klasy', 'Żeby GC działał szybciej', 'Bo wymaga jej kompilator'], 'Bez niej własna pula dodałaby to samo połączenie dwa razy i dwie osoby dostałyby je naraz.'),
    84: Q('C', 'Dwie osoby dostały z puli to samo połączenie. Jaki błąd w puli to tłumaczy?', ['Za mały rozmiar przy dużym ruchu', 'Zbyt długie czekanie na wolne', 'Podwójne close() oddało je dwa razy', 'Brak rollback()'], 'Ich polecenia pomieszają się w jednej transakcji. To jeden z powodów, by używać gotowej, sprawdzonej puli.'),
    85: Q('B', 'IDE podkreśla getConnection() z ostrzeżeniem „resource leak”. Co zrobić?', ['Wyłączyć ostrzeżenie', 'Przenieść je do nawiasu try', 'Dodać komentarz', 'Zmienić nazwę zmiennej'], 'Narzędzie widzi drogę, na której nikt nie zamyka. Podobne ostrzeżenia dają SonarQube i Error Prone.'),
    86: Q('D', 'Co jest najcenniejsze i czego najszybciej zabraknie?', ['Obiektów String', 'Komentarzy', 'Plików .class', 'Połączeń z bazą'], 'Pula ma zwykle kilkanaście połączeń na cały serwer, a PostgreSQL domyślnie przyjmuje ich sto.'),
    87: Q('A', 'Raport: 1. pobierz dane, 2. licz przez minutę, 3. zapisz wynik. Ile razy brać połączenie?', ['Dwa razy, na krok 1 i na krok 3', 'Raz, na wszystkie kroki', 'Co sekundę', 'Wcale'], 'Podczas liczenia połączenie by się nudziło. Jeśli dane mogły się zmienić, sprawdź wersję przy zapisie.'),
    88: Q('C', 'try bez catch i bez finally, tylko z zasobem w nawiasie. Czy to poprawne?', ['Nie, catch jest wymagany', 'Tylko dla plików, przy bazie trzeba catch', 'Tak, wyjątek po prostu leci dalej', 'Tylko w main'], 'Zwykły try potrzebuje catch albo finally. Ten z zasobem nie, bo sam ma co robić na końcu.'),
    89: Q('B', 'Metoda deklaruje throws SQLException. Czy powinna też łapać go w środku?', ['Tak, każdy wyjątek łapie się na miejscu', 'Nie, jeśli nie umie nic z nim zrobić', 'Tak, i zwrócić null', 'Tak, żeby zamknąć połączenie'], 'Zamykanie załatwia nawias try. Złap wyjątek tam, gdzie możesz odpowiedzieć użytkownikowi.'),
    90: Q('D', 'Rekrutacja: „co robi try-with-resources?”', ['Powtarza blok, dopóki się nie uda', 'Przyspiesza zapytania przez trzymanie zasobów', 'Łapie wszystkie wyjątki', 'Zamyka zasoby od końca, także po wyjątku'], 'Dodaj, że wyjątek z close() trafia do getSuppressed(), a zasób musi być AutoCloseable.'),
    91: Q('A', 'Rekrutacja: „pula się skończyła, co sprawdzasz?”', ['Wycieki, długie transakcje i wolne zapytania', 'Wersję przeglądarki u użytkowników', 'Rozmiar plików z logami serwera', 'Czy tabela ma nazwę po polsku'], 'Potem dopiero rozmiar puli. Pomagają: wykrywanie wycieków i lista otwartych sesji w bazie.'),
    92: Q('C', 'Widzisz w PostgreSQL sesję „idle in transaction” od godziny. Co to znaczy?', ['Sesja się wylogowała', 'Trwa kopia zapasowa', 'Ktoś zaczął transakcję i jej nie skończył', 'Zapytanie jest bardzo szybkie'], 'Trzyma blokady i przeszkadza w sprzątaniu tabel. Szukaj ścieżki bez commit(), rollback() i close().'),
    93: Q('B', 'Czemu nazwy zasobu w try nie warto skracać do c, s, r?', ['Kompilator ich nie przyjmie', 'Przy trzech zasobach łatwo je pomylić', 'Krótkie nazwy są wolniejsze', 'JDBC wymaga pełnych'], 'connection, statement i rows czyta się bez zastanawiania. Kod czytasz częściej, niż piszesz.'),
    94: Q('D', 'Nieużywana zmienna w try, np. Timer timer. Czy można ją usunąć?', ['Tak, to martwy kod', 'Tak, IDE ma rację', 'Tylko w testach', 'Nie, bo jej close() robi całą pracę'], 'W nowszej Javie możesz nazwać ją _ i ostrzeżenie zniknie: try (var _ = Timer.start("raport")).'),
    95: Q('A', 'Kiedy zamknąć samą pulę (HikariDataSource)?', ['Przy wyłączaniu programu', 'Po każdym zapytaniu', 'Po każdym użytkowniku', 'Nigdy'], 'Zamknięcie puli zamyka prawdziwe połączenia. Spring robi to sam przy zatrzymaniu aplikacji.'),
    96: Q('C', 'Ktoś pisze try (DataSource source = createPool()) w metodzie obsługi żądania. Co jest źle?', ['DataSource nie można nazwać source', 'Zabraknie catch', 'Tworzy nową pulę przy każdym żądaniu', 'Nic, dzięki temu pula zawsze się zamknie'], 'Pula ma sens, gdy jest jedna na cały program. Otwieranie dziesięciu połączeń dla jednego zapytania trwa dłużej niż ono.'),
    97: Q('B', 'Po dodaniu try-with-resources test dostaje „The object is already closed”. Typowa przyczyna?', ['Za stara Java', 'Wynik jest czytany po bloku', 'Za mała tabela', 'Brak indeksu'], 'Wcześniej działało przez przypadek, bo nikt nie zamykał. Przepisz dane do listy wewnątrz bloku.'),
    98: Q('D', 'Która metoda jest napisana dobrze?', ['Zwraca ResultSet', 'Trzyma Connection w polu static', 'Zamyka połączenie dostane w parametrze', 'Pożycza, czyta do listy i oddaje w try'], 'Wszystko, co otworzyła, zamyka sama, a na zewnątrz wychodzą tylko dane.'),
    99: Q('A', 'Który błąd z zasobami najtrudniej zauważyć w testach?', ['Wyciek tylko na ścieżce z wyjątkiem', 'Literówkę w nazwie zmiennej', 'Brak średnika', 'Złą nazwę tabeli'], 'Zwykły test przechodzi, bo błąd nie wystąpił. Dopisz przypadek z błędem i sprawdź, czy pula jest znów pełna.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['GC zamknie, co trzeba', 'close() zatwierdza zmiany', 'Kto otwiera, ten zamyka, najlepiej przez try', 'Połączenie trzymaj jak najdłużej'], 'Nawias po try pilnuje tego za Ciebie na każdej drodze wyjścia z metody.'),
  },
  grafiki: [
    { plik: 'q-suppressed', pytania: [7, 41, 42], svg: ['tabele', { title: 'Praca pada, a potem pada też close()',
      alt: 'W starym finally wyjątek z close() zakrywa przyczynę. W try-with-resources główny jest zły SQL, a błąd zamykania jest dołączony.',
      tables: [{ name: 'co zobaczysz w logu', cols: ['co się stało', 'finally', 'try-with-resources'], rows: [['1. zły SQL', 'zniknął', 'główny wyjątek'], ['2. błąd close()', 'jedyny widoczny', 'Suppressed, pod głównym']], cell: { '0,1': 'no', '0,2': 'ok', '1,2': 'net' } }], note: 'Prawdziwa przyczyna to zawsze ten pierwszy.' }] },
    { plik: 'q-otwieranie', pytania: [13, 54, 55], svg: ['tabele', { title: 'Co Java zamknie, gdy coś się nie otworzy',
      alt: 'Zamykane są tylko zasoby otwarte przed błędem. Gdy padnie prepareStatement, Java zamyka samo połączenie.',
      tables: [{ name: 'błąd przy otwieraniu', cols: ['gdzie wyjątek', 'Connection', 'Statement', 'ResultSet'], rows: [['getConnection()', 'nie powstało', 'nie powstało', 'nie powstało'], ['prepareStatement()', 'zamknięte', 'nie powstało', 'nie powstało'], ['executeQuery()', 'zamknięte', 'zamknięte', 'nie powstało'], ['w środku bloku', 'zamknięte', 'zamknięte', 'zamknięte']], cell: { '1,1': 'ok', '2,1': 'ok', '2,2': 'ok', '3,1': 'ok', '3,2': 'ok', '3,3': 'ok' } }], note: 'W żadnym wierszu nic nie zostaje otwarte.' }] },
    { plik: 'q-pula', pytania: [22, 23, 24], svg: ['tabele', { title: 'Kto jest winny, a kto dostaje błąd',
      alt: 'Metoda eksport zabiera dwa połączenia i ich nie oddaje. Raport, który oddaje poprawnie, dostaje błąd, bo pula jest pusta.',
      tables: [{ name: 'pula z dwoma połączeniami', cols: ['godzina', 'metoda', 'oddaje?', 'wolne', 'wynik'], rows: [['9:00', 'raport', 'tak', '2', 'dobrze'], ['11:20', 'eksport', 'nie', '1', 'błąd SQL'], ['14:05', 'eksport', 'nie', '0', 'błąd SQL'], ['14:06', 'raport', 'czeka', '0', 'brak połączeń']], cell: { '1,2': 'no', '2,2': 'no', '3,4': 'host' } }], note: 'W logu z 14:06 jest raport, ale naprawić trzeba eksport.' }] },
    { plik: 'q-dwa', pytania: [47, 70], svg: ['tabele', { title: 'Dwa żądania, dwa połączenia i każde chce drugiego',
      alt: 'Żądanie 1 i 2 trzymają po jednym połączeniu i czekają na drugie, więc nikt nie odda. Przekazanie połączenia parametrem to usuwa.',
      tables: [{ name: 'metoda A woła metodę B', cols: ['krok', 'żądanie 1', 'żądanie 2', 'wolne'], rows: [['1', 'A bierze jedno', '', '1'], ['2', '', 'A bierze jedno', '0'], ['3', 'B czeka', 'B czeka', '0'], ['limit czasu', 'błąd', 'błąd', '2']], cell: { '2,1': 'no', '2,2': 'no' } }], note: 'Gdy A przekaże swoje połączenie do B, drugie nie jest potrzebne.' }] },
    { plik: 'q-rollback', pytania: [3, 27, 28], svg: ['tabele', { title: 'Gdzie jeszcze działa rollback()',
      alt: 'W catch wewnętrznego try połączenie jest otwarte i rollback działa. W catch zewnętrznego jest już zamknięte.',
      tables: [{ name: 'try (Connection …) { try { praca } catch … } catch …', cols: ['miejsce', 'połączenie', 'rollback()'], rows: [['catch wewnętrzny', 'otwarte', 'działa'], ['koniec bloku', 'close()', 'już po wszystkim'], ['catch zewnętrzny', 'zamknięte', 'nie ma na czym']], cell: { '0,2': 'ok', '1,1': 'host', '2,2': 'no' } }], note: 'Czytaj z góry na dół, w takiej kolejności idzie wyjątek.' }] },
  ],
};
