// 10/11 ConnectionFactory: jedno miejsce z adresem i haslem, kto otwiera ten zamyka, transakcja na jednym polaczeniu, ponawianie, limit czasu, podmiana w tescie
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const SQLI = ['java.sql.*'];
const CF = `record ConnectionFactory(String url, String user, String password) {
    Connection open() {
        try {
            return DriverManager.getConnection(url, user, password);
        } catch (SQLException e) {
            throw new DataException("Nie połączono z bazą", e); // bez hasła w opisie
        }
    }

    @Override
    public String toString() { // rekord domyślnie wypisałby hasło
        return "ConnectionFactory[" + url + ", " + user + "]";
    }
}

`;
const B = QUERY + CF;
const mk = name => `ConnectionFactory factory = new ConnectionFactory("jdbc:h2:mem:${name};DB_CLOSE_DELAY=-1", "sa", "");\n`;
const mkT = (name, table = 'osoby (imie VARCHAR(20))') => mk(name) + `try (Connection connection = factory.open()) {
    run(connection, "CREATE TABLE ${table}");
}
`;
const PD = `record PersonDao(ConnectionFactory factory) {
    void insert(String name) throws SQLException {
        try (Connection connection = factory.open()) { // otwiera i sam zamyka
            run(connection, "INSERT INTO osoby VALUES (?)", name);
        }
    }

    List<String> findAll() throws SQLException {
        try (Connection connection = factory.open()) {
            return query(connection, "SELECT imie FROM osoby ORDER BY imie", row -> row.getString(1));
        }
    }
}

`;
const X = (klocki, body, importy = []) => A(klocki, body, 'Exception', [...SQLI, ...importy]);
const SUP = 'java.util.function.Supplier';
const CON = 'java.util.concurrent.';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Do tej pory DAO dostawało gotowe połączenie. Ktoś jednak musi je otworzyć: znać adres bazy, login i hasło. Zrobisz klasę, która zajmuje się tylko tym.' },
    { naglowek: 'Problem: URL/login/hasło powielone w każdym DAO', nowyNaglowek: 'Jedno miejsce z adresem', tekst: '`ConnectionFactory` to klasa, która otwiera połączenia. Zna adres bazy, użytkownika i hasło. Reszta programu prosi ją o połączenie i nie zna tych danych.\n\nZmienia się hasło? Poprawiasz jedno miejsce, a nie dwadzieścia DAO.' },
    { naglowek: 'ConnectionFactory jak recepcja hotelowa wydająca klucze', nowyNaglowek: 'Jak recepcja w hotelu', tekst: 'Gość prosi w recepcji o klucz. Nie wie, gdzie leżą klucze ani jaki jest kod do szafki. Po pobycie klucz oddaje. Fabryka to recepcja, DAO to gość, a połączenie to klucz. Nieoddanych kluczy w końcu zabraknie.' },
    { naglowek: 'Przed i po wprowadzeniu fabryki', nowyNaglowek: 'Zmiana adresu bazy', tekst: 'Ta sama zmiana, dwie różne ilości pracy:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Baza ma nowy adres: co trzeba poprawić?',
      alt: 'Bez fabryki trzeba poprawić UserDao, OrderDao i ProductDao, a jedno łatwo pominąć. Z fabryką zmienia się tylko ConnectionFactory.',
      tables: [{ name: 'nowy adres bazy', cols: ['klasa', 'bez fabryki', 'z fabryką'], rows: [['ConnectionFactory', 'nie ma jej', 'nowy adres'], ['UserDao', 'nowy adres', 'bez zmian'], ['OrderDao', 'nowy adres', 'bez zmian'], ['ProductDao', 'zapomniano!', 'bez zmian']], cell: { '0,2': 'net', '3,1': 'no', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }], note: 'Zapomniana klasa pisze dalej do starej bazy.' }] } },
    { naglowek: 'Implementacja ConnectionFactory', nowyNaglowek: 'Praktyka: fabryka', tekst: 'Dane dostaje w konstruktorze, więc w teście podasz inne:', kod: `class ConnectionFactory {
    private final String url;
    private final String user;
    private final String password;

    // konstruktor zapisuje trzy pola

    Connection open() throws SQLException {
        return DriverManager.getConnection(url, user, password);   // za każdym razem nowe
    }
}` },
    { naglowek: 'DAO korzystające z fabryki', nowyNaglowek: 'Praktyka: DAO z fabryką', tekst: 'Metoda otwiera połączenie, więc sama je zamyka:', kod: `class UserDao {
    private final ConnectionFactory factory;

    void insert(String name) throws SQLException {
        try (Connection connection = factory.open();
             PreparedStatement statement = connection.prepareStatement("INSERT INTO osoby VALUES (?)")) {
            statement.setString(1, name);
            statement.executeUpdate();
        }
    }
}` },
    { naglowek: 'Jak fabryka eliminuje powielenie', nowyNaglowek: 'Kto otwiera, ten zamyka', tekst: 'Każde `open()` daje nowe, osobne połączenie. Dwa połączenia to dwie transakcje:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Przelew: jedno połączenie czy dwa?',
      alt: 'Gdy każde DAO otwiera własne połączenie, wypłata zostaje mimo błędu wpłaty. Na wspólnym połączeniu rollback cofa oba kroki.',
      tables: [{ name: 'Anna 100 zł, przelew 30 zł', cols: ['krok', 'każde DAO osobno', 'jedno połączenie'], rows: [['wypłata z konta Anny', 'zatwierdzona', 'czeka na commit'], ['wpłata do Olka', 'błąd', 'błąd'], ['rollback', 'nie ma czego cofnąć', 'cofa wypłatę'], ['Anna ma', '70 zł', '100 zł']], cell: { '3,1': 'no', '3,2': 'ok' } }], note: 'Przy transakcji połączenie otwiera usługa i podaje je obu DAO.' }] } },
    { naglowek: 'Klasa narzędziowa kontra singleton', nowyNaglowek: 'Statyczna czy obiekt', tekst: 'Można napisać `ConnectionFactory.getConnection()` ze stałymi w środku. To krótkie, ale DAO jest wtedy na stałe związane z jedną bazą.\n\nObiekt podany w konstruktorze łatwo podmienić w teście. Dlatego wybieraj obiekt.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Małe programy i narzędzia bez Springa.\n- Testy: ta sama klasa DAO na bazie H2 w pamięci.\n- W większych programach tę rolę ma `DataSource`, zwykle z pulą połączeń. O tym za kilka lekcji.' },
    { naglowek: 'Pułapka: powielona konfiguracja połączenia', nowyNaglowek: 'Pułapki', tekst: '- Adres i hasło skopiowane do każdego DAO.\n- Jedno połączenie w polu `static` dla wszystkich: transakcje różnych osób się mieszają.\n- Brak zamknięcia: po jakimś czasie baza odmawia nowych połączeń.\n- Hasło w kodzie, a kod w repozytorium Git.\n- Hasło w opisie błędu lub w logu.\n- Baza H2 `mem` bez `DB_CLOSE_DELAY=-1` znika po zamknięciu ostatniego połączenia.' },
    { naglowek: 'Każdy DAO ze swoją własną stałą URL', nowyNaglowek: 'Źle: adres w każdej klasie', tekst: 'Drugi adres różni się jedną literą i nikt tego nie widzi:', kod: `class UserDao {
    private static final String URL = "jdbc:postgresql://baza1/sklep";
}

class OrderDao {
    private static final String URL = "jdbc:postgresql://bazal/sklep";   // litera l zamiast cyfry 1
    private static final String PASSWORD = "Kot-1234";                   // hasło trafi do Gita
}` },
    { naglowek: 'Poprawka: obie klasy korzystają z jednej fabryki', nowyNaglowek: 'Dobrze: dane w jednym miejscu', tekst: 'Start programu tworzy jedną fabrykę i podaje ją wszystkim:', kod: `ConnectionFactory factory = new ConnectionFactory(url, user, password);   // wartości z ustawień

UserDao users = new UserDao(factory);
OrderDao orders = new OrderDao(factory);` },
    { naglowek: 'Kiedy prosta fabryka wystarcza, kiedy Supplier', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Pojedyncze, niezależne zapytania: DAO z fabryką.\n- Kilka zapisów razem: usługa otwiera jedno połączenie i podaje je DAO.\n- Serwer z wieloma użytkownikami: `DataSource` z pulą.\n- Test: fabryka z adresem bazy testowej.' },
    { naglowek: 'Podsumowanie', tekst: 'Fabryka trzyma dane dostępu w jednym miejscu i otwiera nowe połączenia. Kto połączenie otworzył, ten je zamyka. Kroki jednej transakcji muszą dostać to samo połączenie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób dwa DAO z własną kopią adresu i literówką w jednym. Pokaż, co z tego wyjdzie.', hint: 'Każde pisze do innej bazy.', solution: X(QUERY + `static final String USERS_URL = "jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1";
static final String REPORT_URL = "jdbc:h2:mem:skelp;DB_CLOSE_DELAY=-1"; // literówka

`, `for (String url : List.of(USERS_URL, REPORT_URL)) {
    try (Connection connection = DriverManager.getConnection(url)) {
        run(connection, "CREATE TABLE IF NOT EXISTS osoby (imie VARCHAR(10))");
        if (url.equals(USERS_URL)) run(connection, "INSERT INTO osoby VALUES ('Anna')");
        System.out.println(url.split(";")[0] + ": osób " + number(connection, "SELECT COUNT(*) FROM osoby"));
    }
} // 1 i 0: raport patrzy na pustą bazę i nikt nie dostał błędu`) },
    2: { prompt: 'Napisz ConnectionFactory z trzema danymi i sprawdź połączenie.', hint: 'SELECT 1 i isValid.', solution: X(B, mk('z2') + `try (Connection connection = factory.open()) {
    System.out.println("działa: " + connection.isValid(2) + ", SELECT 1 = " + number(connection, "SELECT 1"));
}`) },
    3: { prompt: 'Zrób PersonDao, które dostaje fabrykę i nie zna adresu.', hint: 'Fabryka w konstruktorze.', solution: X(B + PD, mkT('z3') + `PersonDao people = new PersonDao(factory);
people.insert("Olek");
people.insert("Anna");
System.out.println(people.findAll()); // [Anna, Olek]`) },
    4: { prompt: 'Napisz wersję statyczną z prywatnym konstruktorem. Zapisz jej wadę.', hint: 'Co zrobisz, gdy test ma użyć innej bazy?', solution: X(`static final class Database {
    private static final String URL = "jdbc:h2:mem:z4;DB_CLOSE_DELAY=-1";

    private Database() { // nikt nie utworzy obiektu
    }

    static Connection open() throws SQLException {
        return DriverManager.getConnection(URL);
    }
}

`, `try (Connection connection = Database.open()) {
    System.out.println("otwarte: " + !connection.isClosed());
}
// wada: każdy, kto woła Database.open(), jest na stałe związany z tą jedną bazą`) },
    5: { prompt: 'Wypisz fabrykę przez println. Zadbaj, żeby nie było widać hasła.', hint: 'Rekord w toString() pokazuje wszystkie pola.', solution: X(B + `record Leaky(String url, String password) {
}

`, `System.out.println(new Leaky("jdbc:h2:mem:x", "Kot-1234"));                         // hasło w logu!
System.out.println(new ConnectionFactory("jdbc:h2:mem:x", "sa", "Kot-1234")); // bez hasła`) },
    6: { prompt: 'Otwórz dwa połączenia. Sprawdź, czy to ten sam obiekt i czy zmiana bez commit jest widoczna w drugim.', hint: 'setAutoCommit(false) w pierwszym.', solution: X(B, mkT('z6') + `try (Connection first = factory.open(); Connection second = factory.open()) {
    first.setAutoCommit(false);
    run(first, "INSERT INTO osoby VALUES ('Anna')");
    System.out.println("ten sam obiekt: " + (first == second) + ", drugie widzi " + number(second, "SELECT COUNT(*) FROM osoby")); // false, 0
    first.commit();
    System.out.println("po commit widzi " + number(second, "SELECT COUNT(*) FROM osoby")); // 1
}`) },
    7: { prompt: 'Zamień w jednym miejscu adres bazy i sprawdź, że oba DAO poszły za zmianą.', hint: 'Ta sama klasa, inna fabryka.', solution: X(B + PD, `for (String name : List.of("stara", "nowa")) {
    ConnectionFactory factory = new ConnectionFactory("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1", "sa", "");
    try (Connection connection = factory.open()) {
        run(connection, "CREATE TABLE osoby (imie VARCHAR(20))");
    }
    PersonDao people = new PersonDao(factory);
    people.insert("z bazy " + name);
    System.out.println(people.findAll());
} // kod PersonDao się nie zmienił`) },
    8: { prompt: 'Sprawdź, że połączenie zamyka się także po błędzie.', hint: 'try z zasobem i zapamiętana zmienna.', solution: X(B, mk('z8') + `Connection[] used = new Connection[1];
try (Connection connection = factory.open()) {
    used[0] = connection;
    run(connection, "INSERT INTO nie_ma VALUES (1)");
} catch (DataException e) {
    System.out.println(e.getMessage() + ", zamknięte: " + used[0].isClosed()); // true
}`) },
    9: { prompt: 'Zobacz, co się dzieje z bazą H2 w pamięci bez DB_CLOSE_DELAY.', hint: 'Ostatnie zamknięte połączenie kasuje bazę.', solution: X(B, `for (String ending : List.of("", ";DB_CLOSE_DELAY=-1")) {
    ConnectionFactory factory = new ConnectionFactory("jdbc:h2:mem:znika" + ending, "sa", "");
    try (Connection connection = factory.open()) {
        run(connection, "CREATE TABLE IF NOT EXISTS osoby (imie VARCHAR(10))");
    }
    try (Connection connection = factory.open()) {
        System.out.println("tabela jest, wierszy " + number(connection, "SELECT COUNT(*) FROM osoby"));
    } catch (DataException e) {
        System.out.println("tabela zniknęła");
    }
}`) },
    10: { prompt: 'Rozróżnij przyczyny nieudanego połączenia: brak sterownika i złe hasło.', hint: 'SQLState: 08001 i 28000.', solution: X(B, `try (Connection keep = DriverManager.getConnection("jdbc:h2:mem:z10", "sa", "dobre")) {
    for (ConnectionFactory factory : List.of(new ConnectionFactory("jdbc:nieznana:x", "sa", ""), new ConnectionFactory("jdbc:h2:mem:z10", "sa", "zle"))) {
        try (Connection connection = factory.open()) {
            System.out.println("połączono");
        } catch (DataException e) {
            String state = ((SQLException) e.getCause()).getSQLState();
            System.out.println(state + ": " + (state.equals("28000") ? "zły login lub hasło" : "zły adres albo brak sterownika"));
        }
    }
}`) },
    11: { prompt: 'Zrób fabrykę z metodą statyczną forTests(nazwa), która buduje adres H2.', hint: 'Statyczna metoda tworząca obiekt.', solution: X(QUERY + CF.replace('    @Override', `    static ConnectionFactory forTests(String name) {
        return new ConnectionFactory("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1", "sa", "");
    }

    @Override`), `ConnectionFactory factory = ConnectionFactory.forTests("koszyk");
System.out.println(factory);
try (Connection connection = factory.open()) {
    System.out.println(connection.getMetaData().getURL());
}`) },
    12: { prompt: 'Zbuduj łańcuch: start, fabryka, DAO, usługa. Usługa nie może widzieć fabryki.', hint: 'Każdy dostaje w konstruktorze tylko to, czego potrzebuje.', solution: X(B + PD + `record PersonService(PersonDao people) { // ani śladu po bazie
    String register(String name) throws SQLException {
        if (name.isBlank()) return "podaj imię";
        people.insert(name.strip());
        return "osób " + people.findAll().size();
    }
}

`, mkT('z12') + `PersonService service = new PersonService(new PersonDao(factory)); // składanie tylko tutaj
for (String name : List.of("Anna", " ", "Olek")) System.out.println(service.register(name));`) },
    13: { prompt: 'Zrób przelew dwoma DAO, z których każde otwiera własne połączenie. Pokaż stratę i popraw.', hint: 'Popraw przez jedno połączenie podane obu krokom.', solution: X(B + `static void change(Connection connection, int account, int amount) {
    if (run(connection, "UPDATE konta SET saldo = saldo + ? WHERE nr = ?", amount, account) == 0) throw new IllegalStateException("nie ma konta " + account);
}

`, mkT('z13', 'konta (nr INT, saldo INT)') + `try (Connection connection = factory.open()) {
    run(connection, "INSERT INTO konta VALUES (1, 100)");
}
try {
    try (Connection connection = factory.open()) { change(connection, 1, -30); }
    try (Connection connection = factory.open()) { change(connection, 9, 30); }
} catch (IllegalStateException e) {
    try (Connection connection = factory.open()) { System.out.println("osobno: " + number(connection, "SELECT saldo FROM konta")); } // 70
}
try (Connection connection = factory.open()) {
    connection.setAutoCommit(false);
    try {
        change(connection, 1, -30);
        change(connection, 9, 30);
        connection.commit();
    } catch (IllegalStateException e) {
        connection.rollback();
    }
    System.out.println("razem: " + number(connection, "SELECT saldo FROM konta")); // nadal 70, a nie 40
}`) },
    14: { prompt: 'Ustaw limit czekania na połączenie. Gdzie się go podaje?', hint: 'DriverManager.setLoginTimeout w sekundach; wiele sterowników ma też własny parametr w adresie.', solution: X('', `System.out.println("domyślnie " + DriverManager.getLoginTimeout()); // 0: decyduje sterownik lub system
DriverManager.setLoginTimeout(5);
System.out.println("teraz " + DriverManager.getLoginTimeout() + " s");
// PostgreSQL: ?loginTimeout=5&socketTimeout=30 w adresie. Bez limitu program może wisieć minutami`) },
    15: { prompt: 'Napisz withConnection(praca), które otwiera, wykonuje i zamyka. Użyj go dla dwóch zapytań.', hint: 'Własny interfejs, który pozwala na SQLException.', solution: X(B + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T withConnection(ConnectionFactory factory, Work<T> work) {
    try (Connection connection = factory.open()) {
        return work.run(connection);
    } catch (SQLException e) {
        throw new DataException("Błąd pracy z bazą", e);
    }
}

`, mkT('z15') + `int added = withConnection(factory, connection -> run(connection, "INSERT INTO osoby VALUES (?)", "Anna"));
long count = withConnection(factory, connection -> number(connection, "SELECT COUNT(*) FROM osoby"));
System.out.println("dodane " + added + ", razem " + count);`) },
    16: { prompt: 'Dodaj inTransaction(praca): commit po sukcesie, rollback po wyjątku.', hint: 'Rozszerz pomysł z zadania 15.', solution: X(B + `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static <T> T inTransaction(ConnectionFactory factory, Work<T> work) throws SQLException {
    try (Connection connection = factory.open()) {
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

`, mkT('z16', 'osoby (imie VARCHAR(5) UNIQUE)') + `inTransaction(factory, connection -> run(connection, "INSERT INTO osoby VALUES ('Anna')"));
try {
    inTransaction(factory, connection -> {
        run(connection, "INSERT INTO osoby VALUES ('Olek')");
        return run(connection, "INSERT INTO osoby VALUES ('Anna')"); // powtórka
    });
} catch (DataException e) {
    System.out.println("cofnięte");
}
try (Connection connection = factory.open()) {
    System.out.println(query(connection, "SELECT imie FROM osoby", row -> row.getString(1))); // [Anna]
}`) },
    17: { prompt: 'Zmierz 200 otwarć i zamknięć oraz 200 zapytań na jednym połączeniu.', hint: 'Rozgrzej program i porównaj ostatnią rundę.', solution: X(B, mk('z17') + `long separate = 0, shared = 0;
for (int round = 0; round < 5; round++) {
    long start = System.nanoTime();
    for (int i = 0; i < 200; i++) try (Connection connection = factory.open()) {
        number(connection, "SELECT 1");
    }
    separate = System.nanoTime() - start;
    start = System.nanoTime();
    try (Connection connection = factory.open()) {
        for (int i = 0; i < 200; i++) number(connection, "SELECT 1");
    }
    shared = System.nanoTime() - start;
}
System.out.println("jedno połączenie szybsze: " + (shared < separate));
// baza w sieci: każde otwarcie to kilka podróży i logowanie, dlatego powstały pule`) },
    18: { prompt: 'Zrób z fabryki singleton. Porównaj z jednym obiektem utworzonym w main.', hint: 'getInstance() zawsze oddaje to samo.', solution: X(`static final class Database {
    private static final Database INSTANCE = new Database("jdbc:h2:mem:z18");
    private final String url;

    private Database(String url) {
        this.url = url;
    }

    static Database getInstance() {
        return INSTANCE;
    }

    Connection open() throws SQLException {
        return DriverManager.getConnection(url);
    }
}

`, `System.out.println("ten sam obiekt: " + (Database.getInstance() == Database.getInstance()));
try (Connection connection = Database.getInstance().open()) {
    System.out.println("działa: " + connection.isValid(1));
}
// jeden obiekt utworzony w main i podany w konstruktorach daje to samo, a test może podać inny`) },
    19: { prompt: 'Zrób interfejs z metodą open i trzy wersje: prawdziwą, liczącą i zawsze zepsutą.', hint: 'Zepsuta przydaje się w teście awarii.', solution: X(QUERY + `interface Connections {
    Connection open() throws SQLException;
}

static class Counting implements Connections {
    private final Connections original;
    int opened;

    Counting(Connections original) {
        this.original = original;
    }

    public Connection open() throws SQLException {
        opened++;
        return original.open();
    }
}

static String ping(Connections connections) {
    try (Connection connection = connections.open()) {
        return "działa " + number(connection, "SELECT 1");
    } catch (SQLException e) {
        return "awaria: " + e.getMessage();
    }
}

`, `Counting counting = new Counting(() -> DriverManager.getConnection("jdbc:h2:mem:z19"));
Connections broken = () -> { throw new SQLException("baza nie odpowiada", "08001"); };
System.out.println(ping(counting) + ", " + ping(counting) + ", otwarć " + counting.opened);
System.out.println(ping(broken));`) },
    20: { prompt: 'Zostaw niezamknięte połączenia i zobacz, ile sesji widzi baza.', hint: 'INFORMATION_SCHEMA.SESSIONS w H2.', solution: X(B, mk('z20') + `List<Connection> forgotten = new ArrayList<>();
for (int i = 0; i < 5; i++) forgotten.add(factory.open()); // brak try z zasobem
try (Connection connection = factory.open()) {
    System.out.println("sesji " + number(connection, "SELECT COUNT(*) FROM INFORMATION_SCHEMA.SESSIONS")); // 6
    for (Connection open : forgotten) open.close();
    System.out.println("po zamknięciu " + number(connection, "SELECT COUNT(*) FROM INFORMATION_SCHEMA.SESSIONS")); // 1
} // PostgreSQL domyślnie pozwala na 100 połączeń, potem odmawia`) },
    21: { prompt: 'Przygotuj bazę tylko przy pierwszym otwarciu. Zadbaj o dwa wątki naraz.', hint: 'synchronized na przygotowaniu.', solution: X(QUERY + `static class PreparedDatabase {
    private final String url;
    private boolean ready;
    int preparations;

    PreparedDatabase(String url) {
        this.url = url;
    }

    Connection open() throws SQLException {
        prepare();
        return DriverManager.getConnection(url);
    }

    private synchronized void prepare() throws SQLException { // jeden wątek naraz
        if (ready) return;
        try (Connection connection = DriverManager.getConnection(url)) {
            QuerySupport.create(connection);
        }
        preparations++;
        ready = true; // dopiero po sukcesie, żeby błąd dało się powtórzyć
    }
}

static class QuerySupport {
    static void create(Connection connection) {
        run(connection, "CREATE TABLE osoby (imie VARCHAR(10))");
    }
}

`, `PreparedDatabase database = new PreparedDatabase("jdbc:h2:mem:z21;DB_CLOSE_DELAY=-1");
try (var pool = Executors.newFixedThreadPool(4)) {
    List<Future<Long>> results = new ArrayList<>();
    for (int i = 0; i < 8; i++) results.add(pool.submit(() -> {
        try (Connection connection = database.open()) {
            return number(connection, "SELECT COUNT(*) FROM osoby");
        }
    }));
    for (Future<Long> result : results) result.get();
}
System.out.println("przygotowań " + database.preparations); // 1`, [CON + 'Executors', CON + 'Future']) },
    22: { prompt: 'Uruchom 3 wątki po 20 zapisów. Każdy zapis niech ma własne połączenie.', hint: 'Fabryka nie ma zmiennego stanu, więc można ją dzielić.', solution: X(B + PD, mkT('z22') + `PersonDao people = new PersonDao(factory);
try (var pool = Executors.newFixedThreadPool(3)) {
    List<Future<?>> tasks = new ArrayList<>();
    for (int thread = 0; thread < 3; thread++) {
        int number = thread;
        tasks.add(pool.submit(() -> {
            for (int i = 0; i < 20; i++) people.insert("w" + number + "-" + i);
            return null;
        }));
    }
    for (Future<?> task : tasks) task.get(); // tu wyszedłby na jaw wyjątek z wątku
}
System.out.println("zapisanych " + people.findAll().size()); // 60`, [CON + 'Executors', CON + 'Future']) },
    23: { prompt: 'Policz otwarcia w kilku wątkach. Czemu zwykłe int++ nie wystarczy?', hint: 'AtomicInteger.', solution: X(QUERY, `AtomicInteger opened = new AtomicInteger();
Callable<Connection> open = () -> {
    opened.incrementAndGet(); // int++ to odczyt, dodanie i zapis: dwa wątki mogą zgubić jedno
    return DriverManager.getConnection("jdbc:h2:mem:z23;DB_CLOSE_DELAY=-1");
};
try (var pool = Executors.newFixedThreadPool(4)) {
    List<Future<?>> tasks = new ArrayList<>();
    for (int i = 0; i < 40; i++) tasks.add(pool.submit(() -> {
        open.call().close();
        return null;
    }));
    for (Future<?> task : tasks) task.get();
}
System.out.println("otwarć " + opened.get()); // 40`, [CON + 'Executors', CON + 'Future', CON + 'Callable', CON + 'atomic.AtomicInteger']) },
    24: { prompt: 'Znajdź w plikach klasy, które nadal mają własny adres bazy.', hint: 'Szukaj tekstu "jdbc:" poza fabryką.', solution: A('', `Map<String, String> files = new TreeMap<>(Map.of(
        "ConnectionFactory", "String url = \\"jdbc:postgresql://baza/sklep\\";",
        "UserDao", "try (Connection c = factory.open())",
        "OldReportDao", "DriverManager.getConnection(\\"jdbc:postgresql://stara/sklep\\")"));
files.forEach((name, code) -> {
    if (code.contains("jdbc:") && !name.equals("ConnectionFactory")) System.out.println("do poprawy: " + name);
});
// w projekcie to samo zrobi wyszukiwanie: jdbc: oraz DriverManager`) },
    25: { prompt: 'Wybieraj bazę po nazwie środowiska. Nieznana nazwa ma zatrzymać program.', hint: 'switch z default, który rzuca wyjątek.', solution: A(`static String urlFor(String environment) {
    return switch (environment) {
        case "test" -> "jdbc:h2:mem:test";
        case "prod" -> "jdbc:postgresql://baza/sklep";
        default -> throw new IllegalArgumentException("Nieznane środowisko: " + environment);
    };
}

`, `for (String environment : List.of("test", "prod", "porod")) {
    try {
        System.out.println(environment + " -> " + urlFor(environment));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // lepiej stanąć, niż po cichu użyć złej bazy
    }
}`) },
    26: { prompt: 'Dodaj ponawianie: trzy próby z rosnącą przerwą. Złego hasła nie ponawiaj.', hint: 'Klasa 08 to kłopot z połączeniem, 28 z logowaniem.', solution: X(`interface Connections {
    Connection open() throws SQLException;
}

static Connection openWithRetry(Connections connections, int attempts) throws SQLException, InterruptedException {
    for (int attempt = 1; ; attempt++) {
        try {
            return connections.open();
        } catch (SQLException e) {
            boolean temporary = e.getSQLState() != null && e.getSQLState().startsWith("08");
            System.out.println("próba " + attempt + ": " + e.getSQLState());
            if (!temporary || attempt == attempts) throw e;
            Thread.sleep(20L << attempt); // 40, 80, 160 ms…
        }
    }
}

`, `int[] calls = {0};
Connections late = () -> {
    if (++calls[0] < 3) throw new SQLException("baza jeszcze startuje", "08001");
    return DriverManager.getConnection("jdbc:h2:mem:z26");
};
try (Connection connection = openWithRetry(late, 5)) {
    System.out.println("połączono za " + calls[0] + ". razem");
}
try {
    openWithRetry(() -> { throw new SQLException("złe hasło", "28000"); }, 5);
} catch (SQLException e) {
    System.out.println("bez ponawiania: " + e.getMessage());
}`) },
    27: { prompt: 'Policz połączenia: rejestracja 10 osób po jednej i jednym połączeniem.', hint: 'Licznik w fabryce.', solution: X(QUERY + `static class CountingFactory {
    int opened;

    Connection open() throws SQLException {
        opened++;
        return DriverManager.getConnection("jdbc:h2:mem:z27;DB_CLOSE_DELAY=-1");
    }
}

`, `CountingFactory factory = new CountingFactory();
try (Connection connection = factory.open()) {
    run(connection, "CREATE TABLE osoby (nr INT)");
}
factory.opened = 0;
for (int i = 0; i < 10; i++) try (Connection connection = factory.open()) {
    run(connection, "INSERT INTO osoby VALUES (?)", i);
}
System.out.println("po jednej: otwarć " + factory.opened); // 10
factory.opened = 0;
try (Connection connection = factory.open()) {
    for (int i = 0; i < 10; i++) run(connection, "INSERT INTO osoby VALUES (?)", i);
}
System.out.println("razem: otwarć " + factory.opened);     // 1`) },
    28: { prompt: 'Zrób DAO działające w dwóch trybach: samo otwiera albo używa podanego połączenia. Uważaj, kto zamyka.', hint: 'Zamyka tylko ten, kto otworzył.', solution: X(B + `static class PersonDao {
    private final ConnectionFactory factory;

    PersonDao(ConnectionFactory factory) {
        this.factory = factory;
    }

    void insert(String name) throws SQLException { // samodzielnie
        try (Connection connection = factory.open()) {
            insert(connection, name);
        }
    }

    void insert(Connection connection, String name) { // w cudzej transakcji: nie zamyka i nie robi commit
        run(connection, "INSERT INTO osoby VALUES (?)", name);
    }
}

`, mkT('z28') + `PersonDao people = new PersonDao(factory);
people.insert("Anna");
try (Connection connection = factory.open()) {
    connection.setAutoCommit(false);
    people.insert(connection, "Olek");
    people.insert(connection, "Ewa");
    connection.rollback();
    System.out.println("nadal otwarte: " + !connection.isClosed() + ", osób " + number(connection, "SELECT COUNT(*) FROM osoby")); // true, 1
}`) },
    29: { prompt: 'Pokaż, czemu jedno wspólne połączenie w polu static jest złe: czyjś rollback cofa cudzą pracę.', hint: 'Dwie osoby, jedno Connection.', solution: X(QUERY, `try (Connection shared = DriverManager.getConnection("jdbc:h2:mem:z29")) {
    run(shared, "CREATE TABLE zamowienia (klient VARCHAR(10))");
    shared.setAutoCommit(false);
    run(shared, "INSERT INTO zamowienia VALUES ('Anna')"); // Anna składa zamówienie
    run(shared, "INSERT INTO zamowienia VALUES ('Olek')"); // Olek w tej samej chwili
    shared.rollback();                                     // Olek rezygnuje
    System.out.println("zamówień " + number(shared, "SELECT COUNT(*) FROM zamowienia")); // 0: przepadło też zamówienie Anny
}`) },
    30: { prompt: 'Złóż program: fabryka z limitem i ukrytym hasłem, dwa DAO, usługa z transakcją i licznik otwarć.', hint: 'Połącz zadania 5, 16, 19 i 28.', solution: X(QUERY + `interface Connections {
    Connection open() throws SQLException;
}

record Database(String url, String user, String password) implements Connections {
    public Connection open() throws SQLException {
        return DriverManager.getConnection(url, user, password);
    }

    @Override
    public String toString() {
        return "Database[" + url + "]";
    }
}

static class Counting implements Connections {
    private final Connections original;
    final AtomicInteger opened = new AtomicInteger();

    Counting(Connections original) {
        this.original = original;
    }

    public Connection open() throws SQLException {
        opened.incrementAndGet();
        return original.open();
    }
}

record OrderDao(Connection connection) {
    int insert(String customer) {
        return insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customer);
    }
}

record StockDao(Connection connection) {
    boolean take(String product, int quantity) {
        return run(connection, "UPDATE stan SET sztuk = sztuk - ? WHERE towar = ? AND sztuk >= ?", quantity, product, quantity) == 1;
    }
}

record ShopService(Connections connections) {
    String buy(String customer, String product, int quantity) throws SQLException {
        try (Connection connection = connections.open()) { // jedno połączenie na całą sprawę
            connection.setAutoCommit(false);
            try {
                int number = new OrderDao(connection).insert(customer);
                if (!new StockDao(connection).take(product, quantity)) {
                    connection.rollback();
                    return "brak towaru";
                }
                connection.commit();
                return "zamówienie " + number;
            } catch (RuntimeException e) {
                connection.rollback();
                throw e;
            }
        }
    }
}

`, `DriverManager.setLoginTimeout(5);
Database database = new Database("jdbc:h2:mem:z30;DB_CLOSE_DELAY=-1", "sa", "");
Counting connections = new Counting(database);
try (Connection connection = connections.open()) {
    run(connection, "CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY, klient VARCHAR(10))");
    run(connection, "CREATE TABLE stan (towar VARCHAR(10), sztuk INT)");
    run(connection, "INSERT INTO stan VALUES ('kubek', 5)");
}
ShopService shop = new ShopService(connections);
System.out.println(shop.buy("Anna", "kubek", 3) + ", " + shop.buy("Olek", "kubek", 3));
try (Connection connection = connections.open()) {
    System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", sztuk " + number(connection, "SELECT sztuk FROM stan")); // 1 i 2
}
System.out.println(database + ", otwarć " + connections.opened.get());`, [CON + 'atomic.AtomicInteger']) },
  },
  quiz: {
    1: Q('B', 'Po co klasa ConnectionFactory?', ['Żeby zapytania SQL działały szybciej', 'Żeby adres i hasło bazy były w jednym miejscu', 'Żeby program nie potrzebował sterownika', 'Żeby tabele tworzyły się same'], 'Reszta programu prosi o połączenie i nie zna szczegółów. Zmiana hasła to jedna poprawka.'),
    2: J('D', 'Dwa razy otwieramy połączenie do tej samej bazy. Co wypisze:', ['true', 'null', 'Błąd', 'false'], 'Każde getConnection() tworzy nowe, osobne połączenie. Dopiero pula potrafi oddać używane wcześniej.', `Connection first = DriverManager.getConnection("jdbc:h2:mem:q2");
Connection second = DriverManager.getConnection("jdbc:h2:mem:q2");
System.out.println(first == second);`),
    3: J('A', 'Tabela powstała, a ostatnie połączenie zamknięto. Jaki będzie skutek?', ['Błąd 42S04: nie ma takiej tabeli', 'Wypisze 0', 'Wypisze 1', 'Wypisze null'], 'Baza H2 mem bez DB_CLOSE_DELAY=-1 znika razem z ostatnim połączeniem. Drugie otwarcie tworzy nową, pustą.', `Connection first = DriverManager.getConnection("jdbc:h2:mem:q3");
first.createStatement().execute("CREATE TABLE osoby (id INT)");
first.close();
Connection second = DriverManager.getConnection("jdbc:h2:mem:q3");
ResultSet row = second.createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`, [], { ocz: 'BLAD 42S04' }),
    4: J('C', 'To samo, ale z DB_CLOSE_DELAY=-1. Co wypisze:', ['Błąd: nie ma tabeli', 'null', '0', '1'], 'Baza żyje teraz do końca programu. Tabela jest, tylko nic do niej nie wpisano.', `Connection first = DriverManager.getConnection("jdbc:h2:mem:q4;DB_CLOSE_DELAY=-1");
first.createStatement().execute("CREATE TABLE osoby (id INT)");
first.close();
Connection second = DriverManager.getConnection("jdbc:h2:mem:q4;DB_CLOSE_DELAY=-1");
ResultSet row = second.createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    5: J('B', 'Literówka w adresie: h3 zamiast h2. Jaki błąd?', ['28000: złe hasło', '08001: nie znaleziono sterownika', '42S02: nie ma tabeli', 'Bez błędu, powstanie pusta baza'], 'Żaden sterownik nie rozpoznał początku adresu, więc zobaczysz „No suitable driver”. Klasa 08 to kłopoty z połączeniem.', `DriverManager.getConnection("jdbc:h3:mem:q5");`, [], { ocz: 'BLAD 08001' }),
    6: J('D', 'Literówka w nazwie bazy, a nie sterownika. Co wypisze:', ['Błąd 08001', 'Błąd 28000', '1', '0'], 'H2 mem utworzyło nową bazę o złej nazwie, bez żadnego ostrzeżenia. Tak kończy się adres skopiowany w kilka miejsc.', `Connection shop = DriverManager.getConnection("jdbc:h2:mem:sklep6");
shop.createStatement().execute("CREATE TABLE osoby AS SELECT 1 AS id");
Connection report = DriverManager.getConnection("jdbc:h2:mem:skelp6");
report.createStatement().execute("CREATE TABLE IF NOT EXISTS osoby (id INT)");
ResultSet row = report.createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    7: J('A', 'Metoda sama zamknęła podane połączenie. Co wypisze:', ['true', 'false', 'null', 'Błąd kompilacji'], 'try zamyka także połączenie, które przyszło z zewnątrz. Usługa nie zrobi już commit. Zamyka tylko ten, kto otworzył.', `Connection fromService = DriverManager.getConnection("jdbc:h2:mem:q7");
try (Connection inDao = fromService) {
    inDao.createStatement().execute("SELECT 1");
}
System.out.println(fromService.isClosed());`),
    8: J('C', 'Dwa połączenia, zmiana bez commit. Co widzi drugie?', ['1', 'Błąd', '0', 'null'], 'Każde połączenie to osobna transakcja. Dlatego kroki jednej sprawy muszą dostać to samo połączenie.', `Connection first = DriverManager.getConnection("jdbc:h2:mem:q8");
Connection second = DriverManager.getConnection("jdbc:h2:mem:q8");
first.createStatement().execute("CREATE TABLE osoby (id INT)");
first.setAutoCommit(false);
first.createStatement().executeUpdate("INSERT INTO osoby VALUES (1)");
ResultSet row = second.createStatement().executeQuery("SELECT COUNT(*) FROM osoby");
row.next();
System.out.println(row.getInt(1));`),
    9: J('B', 'Rekord z hasłem trafia do logu. Co wypisze:', ['Settings[sa, ***]', 'Settings[user=sa, password=Kot]', 'Settings@1b6d3586', 'Settings[user=sa]'], 'Rekord w toString() pokazuje każde pole. Przy danych logowania napisz własne toString() bez hasła.', `record Settings(String user, String password) { }
System.out.println(new Settings("sa", "Kot"));`),
    10: J('D', 'Używamy zamkniętego połączenia. Jaki będzie skutek?', ['Otworzy się samo', 'Wypisze false', 'Wypisze true', 'Wyjątek SQLException'], 'Zamkniętego połączenia nie da się wskrzesić. Poproś fabrykę o nowe.', `Connection connection2 = DriverManager.getConnection("jdbc:h2:mem:q10");
connection2.close();
System.out.println(connection2.createStatement().execute("SELECT 1"));`, [], { ocz: 'BLAD 90007' }),
    11: J('A', 'Co wypisze:', ['true false', 'false true', 'true true', 'false false'], 'isValid sprawdza, czy baza odpowiada. Po close() połączenie nie jest już ważne.', `Connection connection2 = DriverManager.getConnection("jdbc:h2:mem:q11");
boolean before = connection2.isValid(1);
connection2.close();
System.out.println(before + " " + connection2.isValid(1));`),
    12: J('C', 'Wspólne połączenie dwóch osób. Olek cofa swoją zmianę. Ile zamówień zostanie?', ['1', '2', '0', 'Błąd'], 'rollback cofa wszystko od ostatniego commit na tym połączeniu, także zamówienie Anny.', `connection.setAutoCommit(false);
Statement statement = connection.createStatement();
statement.executeUpdate("INSERT INTO zamowienia VALUES ('Anna')");
statement.executeUpdate("INSERT INTO zamowienia VALUES ('Olek')");
connection.rollback();
ResultSet row = statement.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'klient VARCHAR(10)', [])]),
    13: J('B', 'Złe hasło do istniejącej bazy. Jaki kod?', ['08001', '28000', '42000', '23505'], 'Klasa 28 to logowanie. Ponawianie nic tu nie da, trzeba poprawić dane.', `Connection keep = DriverManager.getConnection("jdbc:h2:mem:q13", "sa", "dobre");
DriverManager.getConnection("jdbc:h2:mem:q13", "sa", "zle");`, [], { ocz: 'BLAD 28000' }),
    14: Q('D', 'DAO woła factory.open() w try z zasobem. Kto zamyka połączenie?', ['Fabryka, gdy skończy się program', 'Usługa, która wywołała DAO', 'Baza po pierwszym SELECT', 'Metoda DAO, bo ona je otworzyła'], 'Zasada jest prosta: kto otworzył, ten zamyka. Zamknięcie nastąpi też po wyjątku.'),
    15: Q('A', 'DAO dostało Connection od usługi. Czy powinno je zamknąć?', ['Nie, usługa może go jeszcze potrzebować', 'Tak, zawsze po pierwszym zapytaniu', 'Tak, ale tylko po błędzie', 'Nie, bo Connection zamyka się samo po sekundzie'], 'Po zamknięciu następne DAO dostałoby błąd, a commit byłby niemożliwy.'),
    16: Q('C', 'Przelew: AccountDao.withdraw() i deposit() otwierają własne połączenia. Wpłata się nie udała. Co z wypłatą?', ['Cofnie się sama', 'Poczeka na następną próbę', 'Zostanie w bazie, pieniądze zniknęły', 'Baza przeniesie ją do Olka'], 'To dwie osobne transakcje i pierwsza jest już zatwierdzona. Otwórz jedno połączenie w usłudze.'),
    17: Q('B', 'Co jest złego w polu static Connection dla całego serwera?', ['Pole static nie może trzymać obiektu', 'Wszyscy użytkownicy dzielą jedną transakcję', 'Połączenie static jest zawsze zamknięte', 'Nic, tak jest najszybciej'], 'Zapytania ustawią się w kolejkę, a czyjś rollback cofnie cudzą pracę. Do tego zerwane połączenie zatrzyma cały program.'),
    18: Q('D', 'Hasło do bazy wpisane w ConnectionFactory.java. Co jest nadal złe?', ['Nic, bo hasło jest tylko w jednym miejscu i łatwo je zmienić', 'Klasa będzie działać wolniej', 'Hasło nie może mieć cyfr', 'Trafi do repozytorium, więc zobaczy je każdy z dostępem do kodu'], 'Jedno miejsce to dopiero połowa sprawy. Hasło podawaj z zewnątrz: to temat dwóch następnych lekcji.'),
    19: Q('A', 'Hasło trafiło do Gita miesiąc temu, a wczoraj je usunięto z pliku. Czy jest już bezpiecznie?', ['Nie, zostało w historii, trzeba zmienić hasło', 'Tak, Git kasuje stare wersje', 'Tak, jeśli zrobiono commit', 'Nie, ale wystarczy usunąć cały plik'], 'Każdy może obejrzeć starszą wersję. Uznaj hasło za znane i ustaw nowe w bazie.'),
    20: Q('C', 'Fabryka statyczna ze stałymi czy obiekt podany w konstruktorze DAO. Co daje obiekt?', ['Krótsze zapytania SQL', 'Automatyczne transakcje w każdym DAO', 'W teście podasz fabrykę z inną bazą', 'Brak potrzeby zamykania'], 'Przy wersji statycznej DAO samo wybiera bazę i test nie ma jak tego zmienić.'),
    21: Q('B', 'Ile obiektów ConnectionFactory potrzebuje zwykły program z jedną bazą?', ['Jeden na każde zapytanie', 'Jeden, utworzony przy starcie', 'Jeden na każdą tabelę', 'Żadnego, jeśli jest DAO'], 'Fabryka ma tylko dane dostępu. Wszyscy mogą używać tego samego obiektu.'),
    22: Q('D', 'Czy z jednej fabryki mogą korzystać naraz różne wątki?', ['Nie, każdy wątek potrzebuje własnej', 'Tak, ale tylko dwa', 'Nie, open() działa raz', 'Tak, jeśli jej pola się nie zmieniają'], 'Każde open() tworzy nowe połączenie. Dzielić nie należy samego połączenia.'),
    23: Q('A', 'Czy jedno Connection można dzielić między wątki?', ['Lepiej nie, każdy wątek powinien mieć swoje', 'Tak, po to jest Connection', 'Tak, jeśli wątków jest mniej niż dziesięć', 'Tylko dla poleceń DELETE'], 'Wątki dzieliłyby transakcję i autocommit. Do tego często czekałyby na siebie.'),
    24: Q('C', 'Program działa godzinę, a potem: „too many connections”. Pierwsze podejrzenie?', ['Za długie nazwy tabel', 'Za mało wierszy w bazie', 'Gdzieś nie zamyka się połączeń', 'Zły typ kolumny'], 'Szukaj open() poza try z zasobem. Zwiększenie limitu tylko odsunie awarię.'),
    25: Q('B', 'Dlaczego otwarcie połączenia przez sieć jest kosztowne?', ['Bo baza kopiuje przy tym wszystkie tabele do pamięci', 'Bo to kilka podróży, szyfrowanie i logowanie', 'Bo Java kompiluje sterownik', 'Bo trzeba utworzyć nową bazę'], 'Często trwa to dłużej niż samo zapytanie. Dlatego serwery używają puli gotowych połączeń.'),
    26: Q('D', 'Serwer obsługuje 200 próśb na sekundę i za każdym razem otwiera połączenie. Co polecisz?', ['Jedno wspólne połączenie static', 'Więcej fabryk', 'Krótsze hasło', 'DataSource z pulą połączeń'], 'Pula trzyma otwarte połączenia i wypożycza je na chwilę. Kod DAO prawie się nie zmieni.'),
    27: Q('A', 'Baza startuje 10 sekund dłużej niż program. Co pomoże?', ['Kilka prób z przerwami', 'Zamiana INSERT na SELECT', 'Usunięcie obsługi wyjątków', 'Druga tabela'], 'Np. próby co 1, 2 i 4 sekundy, z jasnym końcem. Potem program ma się zatrzymać z opisem.'),
    28: Q('C', 'Których błędów nie warto ponawiać?', ['08001: baza nie odpowiada', 'Chwilowego braku sieci', '28000: zły login lub hasło', 'Restartu bazy'], 'Dziesiąta próba ze złym hasłem da to samo, a baza może zablokować konto.'),
    29: Q('B', '500 programów ponawia połączenie co sekundę, dokładnie w tej samej chwili. Jak to poprawić?', ['Ponawiać co 10 ms', 'Rosnąca przerwa z losowym dodatkiem', 'Ponawiać bez końca i bez przerw', 'Wyłączyć limity w bazie'], 'Losowy dodatek rozrzuca próby w czasie. Baza po starcie nie dostaje wszystkich naraz.'),
    30: Q('D', 'Serwer bazy nie odpowiada, a program wisi bez końca. Czego zabrakło?', ['Większej tabeli', 'Klucza głównego', 'Słowa static', 'Limitu czasu na połączenie'], 'Np. DriverManager.setLoginTimeout(5) albo parametr w adresie. Lepszy szybki błąd niż cisza.'),
    31: Q('A', 'Limit logowania ustawiony, a program wisi na zapytaniu. Dlaczego?', ['To inny limit: logowanie nie obejmuje zapytań', 'Limit działa tylko w niedzielę', 'Zapytania nie mają limitów', 'Limit trzeba podać w nazwie tabeli'], 'Dla zapytań jest statement.setQueryTimeout(…), a dla ciszy w sieci zwykle parametr sterownika, np. socketTimeout.'),
    32: Q('C', 'Co powinien zawierać opis błędu „nie połączono”?', ['Adres, login i hasło', 'Same gwiazdki', 'Adres bazy i przyczynę, bez hasła', 'Cały plik ustawień'], 'Adres pomaga znaleźć literówkę. Uwaga: czasem hasło siedzi w samym adresie po ?password=.'),
    33: Q('B', 'Adres: jdbc:postgresql://baza/sklep?user=app&password=Kot. Jakie jest ryzyko?', ['PostgreSQL nie przyjmie pytajnika', 'Hasło wycieknie razem z adresem, np. do logu', 'Login musi być liczbą', 'Połączenie będzie tylko do odczytu'], 'Podawaj login i hasło osobnymi parametrami.'),
    34: Q('D', 'Test DAO na H2 w pamięci. Co podasz w konstruktorze?', ['Fabrykę z adresem produkcji', 'null', 'Hasło administratora', 'Fabrykę z adresem jdbc:h2:mem:…'], 'Kod DAO jest ten sam, a dane są testowe. Pamiętaj, że H2 nie jest wierną kopią PostgreSQL.'),
    35: Q('A', 'Dwa testy używają bazy jdbc:h2:mem:test;DB_CLOSE_DELAY=-1. Drugi widzi dane pierwszego. Co zrobić?', ['Dać każdemu testowi inną nazwę bazy albo czyścić tabele', 'Uruchamiać zawsze tylko jeden test na raz, w stałej kolejności', 'Zmienić kolejność testów na stałe', 'Usunąć klucze główne'], 'W jednym programie ta sama nazwa oznacza tę samą bazę.'),
    36: Q('C', 'Sterownik PostgreSQL nie jest dołączony do projektu. Kiedy się dowiesz?', ['Przy kompilacji DAO', 'Nigdy', 'Przy pierwszej próbie połączenia', 'Przy zapisie pliku w edytorze'], 'Kod używa tylko typów z java.sql, więc się skompiluje. Błąd: „No suitable driver”.'),
    37: Q('B', 'Czy trzeba pisać Class.forName("org.postgresql.Driver")?', ['Tak, przed każdym zapytaniem', 'Zwykle nie, nowe sterowniki zgłaszają się same', 'Tak, inaczej nie działa try', 'Nie, bo Java ma PostgreSQL w sobie'], 'Tak było przed JDBC 4. W starym kodzie ta linia nie szkodzi.'),
    38: Q('D', 'Prywatny konstruktor w klasie z samymi metodami statycznymi. Po co?', ['Żeby ukryć hasło', 'Żeby metody były szybsze', 'Żeby można było dziedziczyć', 'Żeby nikt nie tworzył zbędnych obiektów'], 'new Database() nic by nie dało. Dotyczy to tylko wersji statycznej.'),
    39: Q('A', 'Singleton czy jeden obiekt utworzony w main i podany dalej?', ['Drugi: też jest jeden, a test może podać inny', 'Singleton, bo Java go wymaga', 'Oba naraz', 'Żaden, trzeba tworzyć obiekt w każdej metodzie'], 'Singleton jest globalny, więc klasy ukrywają, od czego zależą.'),
    40: Q('C', 'Usługa zapisu zamówienia: gdzie otworzyć połączenie?', ['W każdym DAO osobno, tuż przed zapytaniem', 'W klasie Order', 'Raz w usłudze, a potem podać je DAO', 'W metodzie toString()'], 'Zamówienie, pozycje i stan magazynu mają się udać razem albo wcale.'),
    41: Q('B', 'W trakcie transakcji usługa czeka 10 s na odpowiedź sklepu z płatnościami. Co jest złe?', ['Transakcja zatwierdzi się sama', 'Połączenie i blokady są zajęte przez cały czas', 'Płatność zapisze się dwa razy', 'Nic, połączeń jest nieskończenie wiele'], 'Zrób obce wywołanie poza transakcją. Połączenie otwieraj późno i zamykaj szybko.'),
    42: Q('D', 'withConnection(factory, c -> …). Jaki zysk?', ['Zapytania piszą się same', 'Nie trzeba sterownika', 'Połączenie nigdy się nie zamyka', 'Otwieranie i zamykanie jest napisane raz'], 'W lambdzie zostaje samo zapytanie. Tak działa też JdbcTemplate w Springu.'),
    43: Q('A', 'Lambda z withConnection zapisuje połączenie do pola i używa go później. Co się stanie?', ['Błąd: połączenie jest już zamknięte', 'Wszystko działa, bo pole je chroni', 'Powstanie druga baza', 'Pole zmieni się na null'], 'Połączenie jest ważne tylko w środku lambdy. Oddawaj z niej gotowe dane.'),
    44: Q('C', 'withConnection(factory, c -> c.createStatement().executeQuery(…)) oddaje ResultSet. Co dostanie wywołujący?', ['Pełny wynik, który zostanie w pamięci', 'Listę wierszy', 'Zamknięty wynik, którego nie da się czytać', 'Kopię tabeli'], 'Zamknięcie połączenia zamyka też wyniki. Zamień wiersze na listę jeszcze w lambdzie.'),
    45: Q('B', 'Trzy środowiska: test, przedprodukcja, produkcja. Co różni fabryki?', ['Klasy DAO', 'Dane podane w konstruktorze', 'Zapytania SQL', 'Wersja Javy'], 'Ten sam kod, inne wartości. Skąd je brać, zobaczysz w następnych lekcjach.'),
    46: Q('D', 'switch (environment) ma default zwracający adres produkcji. Co może pójść źle?', ['switch nie działa z tekstem', 'Program nie ruszy', 'Baza testowa zablokuje się i trzeba będzie ją odtworzyć', 'Literówka „tset” uruchomi testy na prawdziwych danych'], 'Dla nieznanej nazwy rzuć wyjątek. Domyślna wartość powinna być bezpieczna.'),
    47: Q('A', 'Program raportów tylko czyta. Jakie konto bazy powinna dostać jego fabryka?', ['Z prawem samego SELECT', 'Konto administratora, żeby zawsze działało', 'To samo co program zapisujący', 'Bez hasła, bo tylko czyta'], 'Błąd albo włamanie w raportach nie zmieni wtedy danych.'),
    48: Q('C', 'connection.setReadOnly(true). Czy to zastępuje konto tylko do odczytu?', ['Tak, w każdej bazie', 'Tak, bo sterownik szyfruje dane', 'Nie, w części baz to tylko wskazówka', 'Nie, bo blokuje też SELECT'], 'Pewne ograniczenie daje prawo nadane w samej bazie.'),
    49: Q('B', 'Fabryka ustawia na nowym połączeniu poziom izolacji i strefę czasową. Czemu akurat tam?', ['Bo inaczej nie da się ich ustawić', 'Bo każde połączenie dostanie te same ustawienia', 'Bo DAO nie może wykonać SELECT', 'Bo to przyspiesza logowanie'], 'Bez tego jedno DAO by pamiętało, a drugie nie.'),
    50: Q('D', 'open() otworzyło połączenie, a ustawianie strefy rzuciło wyjątek. Co z połączeniem?', ['Zamknie je DAO, bo to ono prosiło fabrykę', 'Zamknie się natychmiast samo', 'Trafi do następnego DAO', 'Nikt go nie dostał, więc fabryka musi je zamknąć'], 'try/catch w fabryce: przy błędzie zamknij i rzuć dalej. To rzadki, ale prawdziwy wyciek.'),
    51: Q('A', 'Które klasy mogą używać DriverManager?', ['Tylko fabryka', 'Każde DAO', 'Usługi i kontrolery', 'Wszystkie oprócz fabryki'], 'Wyszukanie „DriverManager” w projekcie powinno dać jeden wynik. To dobry test porządku.'),
    52: Q('C', 'Fabryka a DataSource: co je łączy?', ['Oba przechowują wiersze', 'Oba piszą SQL i zamieniają wiersze na obiekty', 'Oba wydają połączenia i znają dane dostępu', 'Oba wymagają Springa'], 'DataSource to gotowy interfejs z javax.sql. Zamiana własnej fabryki na niego jest prosta.'),
    53: Q('B', 'Kiedy własna fabryka wystarcza?', ['W sklepie z tysiącami klientów naraz', 'W małym narzędziu uruchamianym raz dziennie', 'W każdym programie ze Springiem', 'Nigdy'], 'Kilka połączeń na uruchomienie nie wymaga puli.'),
    54: Q('D', 'DAO w konstruktorze otwiera połączenie i trzyma je w polu. Jaki kłopot?', ['Konstruktor nie może używać baz', 'DAO nie zapisze tekstu', 'Pole z połączeniem musi być static, a to spowalnia DAO', 'Połączenie jest zajęte cały czas i kiedyś się zerwie'], 'Po restarcie bazy takie DAO nie działa do końca życia programu. Bierz połączenie na czas metody.'),
    55: Q('A', 'Baza zerwała bezczynne połączenie po godzinie. Kto to najboleśniej odczuje?', ['DAO, które trzyma jedno połączenie w polu', 'DAO, które otwiera nowe na każdą metodę', 'Klasa User', 'Nikt, połączenia są wieczne'], 'Nowe otwarcie za każdym razem omija ten kłopot. Pula radzi sobie, sprawdzając i wymieniając połączenia.'),
    56: Q('C', 'Zapora sieciowa po cichu zrywa nieużywane połączenia. Jak to widać w programie?', ['Zapytania są szybsze', 'Baza wysyła e-mail i sama otwiera połączenie', 'Pierwsze zapytanie po przerwie wisi lub daje błąd', 'Znikają tabele'], 'Obie strony myślą, że połączenie żyje. Pomaga limit czasu i skracanie życia połączeń w puli.'),
    57: Q('B', 'Rekrutacja: „po co fabryka połączeń, skoro jest DriverManager?”', ['DriverManager nie umie łączyć', 'Trzyma dane i ustawienia w jednym miejscu i daje się podmienić', 'Fabryka zastępuje sterownik, więc nie trzeba pliku jar z bazą', 'Żeby mieć więcej klas'], 'W środku i tak używa DriverManager. Zysk to porządek i łatwe testy.'),
    58: Q('D', 'Test usługi ma sprawdzić awarię bazy. Najprostszy sposób?', ['Wyłączyć prąd', 'Usunąć bazę produkcyjną', 'Poczekać na prawdziwą awarię i ją nagrać', 'Podać fabrykę, która zawsze rzuca SQLException'], 'Wystarczy krótka lambda, gdy fabryka jest interfejsem.'),
    59: Q('A', 'Interfejs Connections ma jedną metodę open(). Czemu nie zwykły Supplier<Connection>?', ['Supplier nie pozwala rzucić SQLException', 'Supplier oddaje tylko tekst', 'Supplier działa raz', 'Nie ma różnicy, to samo'], 'SQLException jest sprawdzany, a Supplier go nie deklaruje. Można też zamienić wyjątek w środku lambdy.'),
    60: Q('C', 'Fabryka zamienia SQLException na własny wyjątek. O czym musi pamiętać?', ['O usunięciu numeru błędu', 'O wypisaniu hasła', 'O przekazaniu przyczyny', 'O ponownym otwarciu'], 'new DataException(opis, e). Bez przyczyny nie dowiesz się, czy zawiodła sieć, czy hasło.'),
    61: Q('B', 'Licznik otwartych połączeń rośnie, a zamkniętych stoi. Co to znaczy?', ['Baza jest pusta', 'Ktoś ich nie zamyka', 'Licznik działa odwrotnie', 'Program tylko czyta'], 'Porównuj oba liczniki. W teście po całej operacji powinny być równe.'),
    62: Q('D', 'int opened++ w fabryce używanej przez 20 wątków. Co z wynikiem?', ['Zawsze będzie dokładny', 'Zawsze będzie zerem', 'Program się nie skompiluje', 'Może być za mały'], 'Dwa wątki odczytają 5 i oba zapiszą 6. Użyj AtomicInteger.'),
    63: Q('A', 'Usługa otworzyła połączenie, a w środku wywołała metodę DAO, która otwiera drugie. Co grozi przy wspólnym wierszu?', ['Drugie może czekać na blokadę pierwszego, czyli na własny program', 'Oba zatwierdzą się razem, dopiero gdy usługa zawoła commit', 'Drugie zobaczy zmiany pierwszego od razu', 'Baza połączy je w jedno'], 'Pierwsze czeka na metodę, a metoda na pierwsze. Skończy się dopiero po limicie czasu.'),
    64: Q('C', 'Jak rozpoznać w sygnaturze, że metoda DAO działa w cudzej transakcji?', ['Ma słowo final', 'Oddaje boolean', 'Dostaje Connection jako parametr', 'Jest dłuższa i ma dopisek Transaction'], 'insert(Connection connection, User user) nie otwiera, nie zamyka i nie robi commit.'),
    65: Q('B', 'autocommit wyłączony na połączeniu, a ktoś zapomniał o commit. Co po close()?', ['Zmiany na pewno się zapiszą, bo close() zawsze robi commit', 'Zależy od bazy, więc zawsze pisz commit lub rollback', 'Połączenie nie da się zamknąć', 'Baza zapyta użytkownika'], 'Dokumentacja JDBC zaleca zakończyć transakcję przed close(), bo wynik zależy od sterownika.'),
    66: Q('D', 'Program konsolowy: jedno polecenie, trzy zapytania. Ile połączeń?', ['Trzy, zawsze po jednym', 'Dziesięć na zapas', 'Zero', 'Wystarczy jedno na całe uruchomienie'], 'Otwórz je w main w try z zasobem i podaj DAO.'),
    67: Q('A', 'Co oznacza „sterownik” w JDBC?', ['Biblioteka, która rozmawia z konkretną bazą', 'Urządzenie w serwerze', 'Osoba, która zarządza bazą', 'Plik z adresem, loginem i hasłem do bazy'], 'Dla PostgreSQL to plik postgresql-….jar. Twój kod używa wspólnych typów z java.sql.'),
    68: Q('C', 'Który fragment adresu jdbc:postgresql://db.firma.pl:5432/sklep to nazwa bazy?', ['postgresql', 'db.firma.pl', 'sklep', '5432'], 'Kolejno: rodzaj bazy, komputer, port i nazwa bazy.'),
    69: Q('B', 'W Dockerze program łączy się z localhost:5432, a baza jest w drugim kontenerze. Co się stanie?', ['Połączy się, bo kontenery mają wspólny adres', 'Odmowa: localhost to ten sam kontener, a nie sąsiad', 'Docker sam zmieni adres', 'Powstanie nowa baza'], 'Użyj nazwy usługi, np. db:5432. Dlatego adres musi przychodzić z ustawień.'),
    70: Q('D', 'Fabryka wypisuje „połączono z …” przy każdym open(). Co po tygodniu?', ['Szybsze połączenia', 'Mniej błędów, bo log pilnuje połączeń w fabryce', 'Log pusty', 'Miliony takich linii, które zasłonią ważne wpisy'], 'Napisz raz przy starcie. Pojedyncze otwarcia tylko w poziomie DEBUG.'),
    71: Q('A', 'Skąd wziąć połączenie w metodzie main do utworzenia tabel?', ['Z tej samej fabryki', 'Z drugiego adresu wpisanego ręcznie', 'Z klasy User', 'Nie trzeba połączenia'], 'Inaczej tabele mogą powstać w innej bazie niż ta, z której czyta program.'),
    72: Q('C', 'Co zwróci fabryka, gdy bazy nie ma?', ['null', 'Puste połączenie', 'Nic: rzuci wyjątek', 'Poprzednie połączenie'], 'null przeszedłby dalej i wybuchł jako NullPointerException w dziwnym miejscu.'),
    73: Q('B', 'Dlaczego nie sprawdzać połączenia przez isValid() po każdym open()?', ['isValid() zamyka połączenie i trzeba otwierać je od nowa', 'Dopiero co się udało, a to dodatkowa podróż do bazy', 'isValid usuwa dane', 'Działa tylko w H2'], 'Sprawdzanie ma sens w puli, gdzie połączenie mogło długo czekać.'),
    74: Q('D', 'Dwie bazy: sklep i archiwum. Jak nie pomylić fabryk?', ['Użyć jednej dla obu', 'Zmieniać adres w trakcie działania', 'Nazwać je f1 i f2 oraz opisać w komentarzu', 'Dwa obiekty o jasnych nazwach albo osobne typy'], 'shopDatabase i archiveDatabase. Osobne typy sprawią, że pomyłkę złapie kompilator.'),
    75: Q('A', 'Transakcja obejmuje obie te bazy. Czy jedno commit wystarczy?', ['Nie, każde połączenie zatwierdza się osobno', 'Tak, commit działa na cały program', 'Tak, jeśli fabryka jest jedna', 'Nie, trzeba commit w pliku'], 'Między dwoma commitami może wystąpić awaria. Projektuj tak, by krok dało się bezpiecznie powtórzyć.'),
    76: Q('C', 'Zmieniasz hasło bazy bez wyłączania programu. Co z już otwartymi połączeniami?', ['Od razu przestają działać, w każdej bazie danych', 'Zmieniają hasło same', 'Zwykle działają dalej, nowe potrzebują nowego hasła', 'Baza je usuwa razem z danymi'], 'Dlatego kłopot może wyjść dopiero po godzinie, przy pierwszym nowym otwarciu.'),
    77: Q('B', 'Jak bezpiecznie wymienić hasło w działającym systemie?', ['Zmienić je w bazie i czekać na zgłoszenia', 'Dodać drugie konto, przełączyć programy i usunąć stare', 'Wyłączyć hasła na jeden dzień', 'Wysłać nowe hasło wszystkim e-mailem'], 'Przez chwilę działają oba konta, więc nikt nie traci dostępu.'),
    78: Q('D', 'W kodzie jest catch (SQLException e) { return open(); }. Co się stanie przy długiej awarii?', ['Program poczeka grzecznie, aż baza znowu zacznie działać', 'Baza wróci szybciej', 'Wyjątek zniknie bez skutków', 'Metoda woła siebie bez końca, aż do StackOverflowError'], 'Ponawiaj w pętli, z licznikiem i przerwą.'),
    79: Q('A', 'Która nazwa metody najjaśniej mówi, że trzeba połączenie zamknąć?', ['openConnection()', 'connection()', 'data()', 'current()'], 'open kojarzy się z close. connection() brzmi jak pole, które zawsze jest pod ręką.'),
    80: Q('C', 'IDE podkreśla factory.open() bez try i pisze „resource leak”. Co to znaczy?', ['Hasło wyciekło do sieci', 'Fabryka jest za duża', 'Połączenie może nie zostać zamknięte', 'Brakuje średnika'], 'Potraktuj to poważnie. Metoda, która celowo oddaje otwarte połączenie, powinna to mieć w nazwie.'),
    81: Q('B', 'Usługa ma 5 metod, a każda powtarza: open, setAutoCommit, commit, rollback. Co zrobić?', ['Zostawić, powtórki są bezpieczniejsze', 'Wspólna metoda inTransaction(praca)', 'Usunąć rollback', 'Przenieść wszystko do main'], 'W jednej kopii łatwo zapomnieć o rollback. Spring robi to samo przez @Transactional.'),
    82: Q('D', 'rollback() też rzucił wyjątek. O co zadbać?', ['O ukrycie obu', 'O zamianę obu wyjątków na wynik true lub false', 'O ponowienie commit', 'O zachowanie pierwotnego wyjątku, np. przez addSuppressed'], 'Pierwszy mówi, co naprawdę się stało. Drugi zwykle tylko, że zerwało się połączenie.'),
    83: Q('A', 'Program ma 10 kopii, każda otwiera do 20 połączeń. Baza pozwala na 100. Co z tego wyniknie?', ['Przy dużym ruchu część otwarć się nie uda', 'Nic, limit dotyczy jednej kopii', 'Baza podniesie limit sama', 'Kopie podzielą się po 10'], '10 razy 20 to 200. Limit licz dla wszystkich kopii razem.'),
    84: Q('C', 'Kto powinien znać nazwę klasy sterownika?', ['Każde DAO', 'Usługa', 'Najwyżej ustawienia lub fabryka', 'Użytkownik strony'], 'Zmiana bazy to wtedy nowy sterownik i adres, a kod usług zostaje.'),
    85: Q('B', 'Fabryka tworzy przy okazji tabele przy każdym open(). Co jest nie tak?', ['Tabel nie wolno tworzyć z Javy, tylko ręcznie w konsoli', 'To inna praca i niepotrzebne zapytanie za każdym razem', 'Baza usunie stare tabele', 'Nic, tak jest wygodniej'], 'Tabele przygotuj raz przy starcie, najlepiej migracjami.'),
    86: Q('D', 'Po czym poznać dobrze zrobione DAO z fabryką?', ['Zna adres i hasło', 'Ma pole static Connection', 'Oddaje otwarte połączenie, żeby było szybciej', 'Każda metoda otwiera i zamyka, a adresu nie zna'], 'Do tego może mieć drugą wersję metody z podanym połączeniem, dla transakcji.'),
    87: Q('A', 'Znajdujesz w projekcie trzy klasy: DbUtil, DbHelper, ConnectionManager. Wszystkie otwierają połączenia. Co dalej?', ['Zostawić jedną i przepiąć na nią resztę', 'Dodać czwartą, lepszą', 'Usunąć wszystkie i pisać adres w DAO', 'Zmienić im tylko nazwy'], 'Rób to po kolei: najpierw stare wołają nową, potem znikają.'),
    88: Q('C', 'Ustawienie DB_CLOSE_DELAY=-1 w adresie PostgreSQL. Co da?', ['Baza nigdy się nie wyłączy', 'Połączenia będą wieczne', 'Nic dobrego, to parametr H2', 'Szybszy start'], 'Parametry adresu zależą od sterownika. Nie kopiuj ich między bazami.'),
    89: Q('B', 'Programista testuje i przez pomyłkę ma w ustawieniach adres produkcji. Co ograniczy szkody?', ['Dłuższy adres i wyraźny komentarz „uważaj” w pliku ustawień', 'Inne hasła i brak dostępu do produkcji z jego komputera', 'Komentarz „uważaj”', 'Szybszy komputer'], 'Nie polegaj na uwadze ludzi. Pomyłka ma skończyć się błędem połączenia.'),
    90: Q('D', 'Sprawdzenie zdrowia programu ma badać bazę. Co wystarczy?', ['Pobranie wszystkich zamówień', 'Zapis nowego klienta', 'Usunięcie starego wiersza', 'Otwarcie połączenia i isValid(1)'], 'Lekko i z krótkim limitem. Ciężkie sprawdzenie co kilka sekund samo obciąża bazę.'),
    91: Q('A', 'try (Connection c = factory.open(); PreparedStatement s = c.prepareStatement(sql)). Co zamknie się pierwsze?', ['s, bo zamykanie idzie od końca', 'c, bo jest pierwsze', 'Oba dokładnie naraz', 'Żadne, trzeba close()'], 'Najpierw polecenie, potem połączenie. To właściwa kolejność.'),
    92: Q('C', 'open() rzuciło wyjątek w nawiasie try. Czy trzeba coś zamykać?', ['Tak, null.close()', 'Tak, fabrykę', 'Nie, połączenie nie powstało', 'Tak, całą bazę'], 'try z zasobem pomija puste zasoby, więc nie dostaniesz też NullPointerException.'),
    93: Q('B', 'Szyfrowanie połączenia z bazą w innej sieci. Gdzie to ustawić?', ['W każdym zapytaniu SQL, dopisując na końcu słowo ENCRYPTED', 'W adresie lub parametrach fabryki, np. sslmode=verify-full', 'W klasie User', 'W nazwie tabeli'], 'verify-full sprawdza też, czy to właściwy serwer. Samo szyfrowanie tego nie gwarantuje.'),
    94: Q('D', 'Zespół chce, by zapytania były widoczne w logu z nazwą programu. Co może zrobić fabryka?', ['Zmienić nazwy tabel', 'Dodać komentarz z nazwą programu do każdej klasy DAO', 'Nic, baza tego nie umie', 'Ustawić nazwę aplikacji przy połączeniu, np. ApplicationName'], 'Administrator zobaczy wtedy, który program trzyma blokadę.'),
    95: Q('A', 'Dlaczego fabryka zwykle nie ma metody close()?', ['Nie trzyma otwartych połączeń, tylko je wydaje', 'close() jest zakazane w klasach z hasłem', 'Zamyka ją baza', 'Bo jest rekordem'], 'Pula trzyma otwarte połączenia, więc ją zamyka się na koniec programu.'),
    96: Q('C', 'Zapytanie trwa 2 ms, a cała metoda z open() 60 ms. Gdzie szukać oszczędności?', ['W samym SELECT, bo to on czyta dane', 'W skracaniu nazw', 'W ponownym użyciu połączeń, czyli puli', 'W większym ekranie'], '58 ms idzie na otwarcie. Szybsze zapytanie prawie nic nie zmieni.'),
    97: Q('B', 'Czy fabrykę można podać też do usługi?', ['Nie, nigdy', 'Tak, gdy usługa prowadzi transakcję', 'Tak, żeby pisała w niej SQL', 'Nie, bo usługa jest static'], 'Usługa otwiera wtedy połączenie, a zapytania nadal robią DAO.'),
    98: Q('D', 'Która wersja jest najlepsza na produkcji serwera WWW?', ['DriverManager w każdej metodzie', 'Jedno otwarte połączenie wspólne dla wszystkich', 'Adres i hasło w DAO', 'Pula jako DataSource podana w konstruktorach'], 'Zasady z tej lekcji zostają: jedno miejsce z danymi i zamykanie po użyciu.'),
    99: Q('A', 'Zamieniasz fabrykę na pulę. Co się zmieni w metodach DAO z try (Connection c = …open())?', ['Prawie nic, close() odda połączenie do puli', 'Trzeba usunąć wszystkie try', 'Trzeba przepisać SQL na wersję dla puli', 'DAO musi liczyć połączenia'], 'Dlatego dobre nawyki z fabryki opłacają się później.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Każde DAO powinno mieć własny adres bazy', 'Jedno połączenie wystarczy na zawsze i dla wszystkich', 'Dane dostępu w jednym miejscu, a kto otworzył, ten zamyka', 'Fabryka zastępuje transakcje'], 'I trzecia zasada: kroki jednej transakcji dostają to samo połączenie.'),
  },
  grafiki: [
    { plik: 'q-kto', pytania: [7, 14, 15, 64], svg: ['tabele', { title: 'Kto zamyka połączenie?',
      alt: 'DAO, które samo otworzyło połączenie, zamyka je. DAO, które dostało połączenie od usługi, zostawia je otwarte, a zamyka usługa.',
      tables: [{ name: 'dwa rodzaje metod', cols: ['metoda', 'kto otworzył', 'kto zamyka i robi commit'], rows: [['insert(user)', 'DAO', 'DAO'], ['insert(connection, user)', 'usługa', 'usługa']], cell: { '0,2': 'ok', '1,2': 'net' } }], note: 'Zamknięte za wcześnie połączenie psuje resztę transakcji.' }] },
    { plik: 'q-static', pytania: [12, 17, 23], svg: ['tabele', { title: 'Jedno połączenie dla dwóch osób',
      alt: 'Anna i Olek dodają zamówienia na wspólnym połączeniu. Rollback Olka usuwa oba. Z osobnymi połączeniami zamówienie Anny zostaje.',
      tables: [{ name: 'kto co robi', cols: ['krok', 'wspólne połączenie', 'osobne połączenia'], rows: [['Anna: INSERT', '1 zamówienie', 'Anna: 1'], ['Olek: INSERT', '2 zamówienia', 'Olek: 1'], ['Olek: rollback', '0 zamówień', 'Olek: 0, Anna: 1']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'Transakcja należy do połączenia, a nie do osoby.' }] },
    { plik: 'q-kody', pytania: [5, 13, 28], svg: ['tabele', { title: 'Nie połączono: próbować jeszcze raz?',
      alt: 'Klasa 08 oznacza sieć lub adres i czasem warto ponowić. 28000 to złe hasło i ponawianie nie pomoże. Brak sterownika też wymaga poprawki.',
      tables: [{ name: 'SQLState', cols: ['kod', 'co się stało', 'ponawiać?'], rows: [['08…', 'baza nie odpowiada', 'tak, z przerwami'], ['08001', 'No suitable driver', 'nie, popraw adres lub plik jar'], ['28000', 'zły login lub hasło', 'nie, popraw dane']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no' } }], note: 'Czytaj też opis: ten sam kod miewa dwie przyczyny.' }] },
    { plik: 'q-h2', pytania: [3, 4, 35], svg: ['tabele', { title: 'Jak długo żyje baza H2 w pamięci?',
      alt: 'Bez DB_CLOSE_DELAY baza znika po zamknięciu ostatniego połączenia. Z wartością minus jeden żyje do końca programu.',
      tables: [{ name: 'jdbc:h2:mem:test', cols: ['krok', 'bez dopisku', ';DB_CLOSE_DELAY=-1'], rows: [['CREATE TABLE osoby', 'jest', 'jest'], ['close() ostatniego', 'baza znika', 'baza zostaje'], ['nowe połączenie', 'pusta baza', 'tabela nadal jest']], cell: { '1,1': 'no', '2,1': 'no', '2,2': 'ok' } }], note: 'Ta sama nazwa w dwóch testach to ta sama baza.' }] },
    { plik: 'q-czas', pytania: [25, 26, 96], svg: ['tabele', { title: 'Na co idzie 60 ms? (przykład)',
      alt: 'Otwarcie połączenia zajmuje 58 ms, a zapytanie 2 ms. Z gotowym połączeniem z puli zostają tylko 2 ms.',
      tables: [{ name: 'jedna metoda DAO', cols: ['etap', 'nowe połączenie', 'z puli'], rows: [['sieć, szyfrowanie, logowanie', '58 ms', 'było wcześniej'], ['zapytanie', '2 ms', '2 ms'], ['razem', '60 ms', 'ok. 2 ms']], cell: { '0,1': 'no', '2,1': 'host', '2,2': 'ok' } }], note: 'Dlatego serwery trzymają pulę otwartych połączeń.' }] },
  ],
};
