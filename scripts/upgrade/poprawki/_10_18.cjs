// 10/18 Wspolne polaczenie wielu DAO: trzy objawy dwoch polaczen, wykrywanie, naprawa sierot, polaczenie przypiete do watku (jak w Springu)
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const CON = 'java.util.concurrent.';
const DB = `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

static class Database {
    final String url;
    final AtomicInteger opened = new AtomicInteger(); // ile razy otwarto połączenie

    Database(String url) {
        this.url = url;
    }

    Connection open() throws SQLException {
        opened.incrementAndGet();
        return DriverManager.getConnection(url);
    }

    <T> T inTransaction(Work<T> work) throws SQLException {
        try (Connection connection = open()) {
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
}

`;
const SHOP = `static int insertOrder(Connection connection, String client) {
    return insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", client);
}

static void insertItem(Connection connection, int orderId, String product) {
    run(connection, "INSERT INTO pozycje VALUES (?, ?)", orderId, product);
}

static void badInsertItem(Database database, int orderId, String product) throws SQLException {
    try (Connection own = database.open()) { // źle: drugie połączenie
        insertItem(own, orderId, product);
    }
}

static Database createShop(String name) throws SQLException {
    Database database = new Database("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=300");
    try (Connection connection = database.open()) {
        run(connection, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20))");
        run(connection, "CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(20))"); // celowo bez klucza obcego
    }
    database.opened.set(0);
    return database;
}

static String state(Database database) throws SQLException {
    try (Connection connection = DriverManager.getConnection(database.url)) {
        return "zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + number(connection, "SELECT COUNT(*) FROM pozycje");
    }
}

static long orphans(Connection connection) {
    return number(connection, "SELECT COUNT(*) FROM pozycje p WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.id = p.zamowienie)");
}

`;
const ATOM = [CON + 'atomic.AtomicInteger'];
const B = QUERY + DB + SHOP;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...ATOM, ...importy]);
const TX = `static class Transactions {
    private final Database database;
    private final ThreadLocal<Connection> current = new ThreadLocal<>(); // każdy wątek ma swoje

    Transactions(Database database) {
        this.database = database;
    }

    Connection connection() {
        Connection connection = current.get();
        if (connection == null) throw new IllegalStateException("brak transakcji");
        return connection;
    }

    void run(Runnable work) throws SQLException {
        if (current.get() != null) { // dołącz do trwającej transakcji
            work.run();
            return;
        }
        database.inTransaction(connection -> {
            current.set(connection);
            try {
                work.run();
            } finally {
                current.remove(); // wątek z puli wróci do innej pracy
            }
            return null;
        });
    }
}

record OrderDao(Transactions transactions) {
    int insert(String client) {
        return insertOrder(transactions.connection(), client);
    }
}

record ItemDao(Transactions transactions) {
    void insert(int orderId, String product) {
        insertItem(transactions.connection(), orderId, product);
    }
}

`;
const two = (name, body, ddl = 'CREATE TABLE t (id INT)') => `Connection first = DriverManager.getConnection("jdbc:h2:mem:${name}");
Connection second = DriverManager.getConnection("jdbc:h2:mem:${name}");
first.createStatement().execute("${ddl}");
${body}`;
const count = (c = 'first') => `ResultSet row = ${c}.createStatement().executeQuery("SELECT COUNT(*) FROM t");
row.next();
System.out.println(row.getInt(1));`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Usługa zrobiła `rollback`, a w bazie i tak został ślad. Winne jest zwykle jedno DAO, które otworzyło własne połączenie. Nauczysz się rozpoznawać ten błąd, naprawiać dane i pilnować, żeby nie wrócił.' },
    { naglowek: 'Najczęstszy błąd początkujących przy transakcjach', nowyNaglowek: 'Transakcja należy do połączenia', tekst: '`commit` i `rollback` działają tylko na połączeniu, na którym je wywołasz. Drugie połączenie to druga, niezależna transakcja, nawet w tej samej metodzie i do tej samej bazy.' },
    { naglowek: 'Dwa niezależne sejfy zamiast jednego', nowyNaglowek: 'Jak dwa koszyki w sklepie', tekst: 'Robicie zakupy razem, ale każde ma własny koszyk. Ty rezygnujesz i odkładasz swoje rzeczy. Druga osoba zdążyła już zapłacić. W domu jest makaron bez sosu.' },
    { naglowek: 'Zła architektura kontra dobra architektura', nowyNaglowek: 'Co zostaje po rollback', tekst: 'Zamówienie i pozycja, a na końcu błąd:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Błąd w ostatnim kroku i rollback',
      alt: 'Przy dwóch połączeniach pozycja została zatwierdzona od razu i zostaje bez zamówienia. Przy jednym połączeniu znikają oba zapisy.',
      tables: [{ name: 'ta sama usługa', cols: ['krok', 'dwa połączenia', 'jedno połączenie'], rows: [['zamówienie', 'nr 1, czeka', 'nr 1, czeka'], ['pozycja', 'nr 2, zatwierdzona', 'nr 1, czeka'], ['rollback na nr 1', 'cofa zamówienie', 'cofa oba'], ['w bazie', 'pozycja bez zamówienia', 'nic']], cell: { '1,1': 'host', '3,1': 'no', '3,2': 'ok' } }], note: 'Rollback nie zgłosił błędu ani razu.' }] } },
    { naglowek: 'Zła wersja: każdy DAO otwiera własne połączenie', nowyNaglowek: 'Praktyka: tak wygląda błąd', tekst: 'Szukaj w DAO słów `getConnection`:', kod: `class ItemDao {
    void insert(int orderId, String product) throws SQLException {
        try (Connection own = source.getConnection()) {   // drugie połączenie
            save(own, orderId, product);                  // zatwierdzone od razu
        }
    }
}` },
    { naglowek: 'Dobra wersja: jedno wspólne Connection przekazywane do DAO', nowyNaglowek: 'Praktyka: połączenie w parametrze', tekst: 'Połączenie otwiera tylko usługa. DAO niczego nie zamyka i nie zatwierdza:', kod: `inTransaction(connection -> {
    int orderId = orders.insert(connection, client);
    items.insert(connection, orderId, product);
    log.insert(connection, "sprzedano " + product);
    return orderId;
});` },
    { naglowek: 'Efekt błędu: rollback „wygląda” na wykonany, ale...', nowyNaglowek: 'Trzy objawy', tekst: 'Ten sam błąd wygląda różnie, zależnie od tabel:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Po czym poznać drugie połączenie?',
      alt: 'Bez klucza obcego zostają sieroty. Z kluczem obcym baza nie widzi rodzica i zgłasza błąd. Przy zmianie tego samego wiersza program czeka na samego siebie.',
      tables: [{ name: 'drugie DAO na własnym połączeniu', cols: ['co robi', 'co widzisz'], rows: [['dopisuje wiersz bez klucza obcego', 'sieroty, żadnego błędu'], ['dopisuje dziecko z kluczem obcym', '„brak rodzica”, choć przed chwilą zapisany'], ['zmienia ten sam wiersz co usługa', 'czekanie i limit czasu blokady'], ['tylko czyta', 'stare dane']], cell: { '0,1': 'no', '1,1': 'host', '2,1': 'host', '3,1': 'host' } }], note: 'Najgorszy jest pierwszy, bo nikt się nie dowie.' }] } },
    { naglowek: 'Jak wykryć ten błąd w praktyce', nowyNaglowek: 'Jak to wykryć', tekst: '- Policz otwarcia połączeń w teście. Jedna operacja to jedno otwarcie.\n- Zapytaj bazę o numer sesji: `SESSION_ID()` w H2, `pg_backend_pid()` w PostgreSQL.\n- Wywołaj błąd w ostatnim kroku i sprawdź wszystkie tabele.\n- Szukaj sierot zapytaniem z `NOT EXISTS`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring przypina połączenie do wątku, więc DAO bierze je bez parametru.\n- `JdbcTemplate` korzysta z tego przypiętego. Ręczne `dataSource.getConnection()` da drugie.\n- Hibernate i `JdbcTemplate` mogą dzielić jedną transakcję.\n- Rekrutacja: „czemu rollback nie cofnął wszystkiego?”.' },
    { naglowek: 'Pułapka: mieszana własność połączeń', nowyNaglowek: 'Pułapki', tekst: '- Poprawione dwa DAO z trzech: błąd jest rzadszy, więc trudniejszy do znalezienia.\n- DAO zamyka cudze połączenie: następne DAO dostaje błąd.\n- Nowy wątek w środku: nie zna połączenia przypiętego do poprzedniego.\n- Jedno połączenie w polu klasy: miesza transakcje różnych klientów.\n- Klucz obcy chroni przed sierotami, ale nie przed samym błędem.' },
    { naglowek: 'Trzy DAO, dwa poprawne, jeden „zapomniany”', nowyNaglowek: 'Źle: jedno zapomniane DAO', tekst: 'Brak `connection` w nawiasie widać dopiero, gdy się go szuka:', kod: `orders.insert(connection, client);
items.insert(connection, orderId, product);
log.insert("sprzedano " + product);        // skąd bierze połączenie?` },
    { naglowek: 'Poprawka: wszystkie DAO konsekwentnie przyjmują Connection', nowyNaglowek: 'Dobrze: DAO nie ma skąd wziąć własnego', tekst: 'Najpewniej jest wtedy, gdy DAO w ogóle nie dostaje źródła połączeń:', kod: `record LogDao() {                          // bez DataSource w środku
    void insert(Connection connection, String text) {
        run(connection, "INSERT INTO dziennik VALUES (?)", text);
    }
}` },
    { naglowek: 'Kiedy dwa połączenia są w porządku', tekst: '- Dziennik prób, który ma przetrwać rollback.\n- Dwie niezależne prośby dwóch klientów.\n- Raport z kopii bazy tylko do odczytu.\n- Praca w tle po zatwierdzeniu.\n\nTo ma być świadoma decyzja, widoczna w nazwie metody, np. `logInOwnTransaction`.' },
    { naglowek: 'Podsumowanie', tekst: 'Jedna operacja to jedno połączenie. Otwiera je i zamyka usługa, a DAO tylko z niego korzysta. Pilnuj tego testem, który psuje ostatni krok i liczy otwarcia.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz pozycję metodą, która otwiera własne połączenie. Sprawdź, czy sama w sobie działa.', hint: 'badInsertItem.', solution: X(`Database database = createShop("z1");
badInsertItem(database, 1, "kubek");
System.out.println(state(database) + ", otwarto " + database.opened.get()); // działa, więc nikt nie widzi problemu`) },
    2: { prompt: 'Zapisz zamówienie i pozycję na jednym połączeniu, z jednym commit.', hint: 'inTransaction.', solution: X(`Database database = createShop("z2");
database.inTransaction(connection -> {
    int orderId = insertOrder(connection, "Anna");
    insertItem(connection, orderId, "kubek");
    return orderId;
});
System.out.println(state(database) + ", otwarto " + database.opened.get()); // 1`) },
    3: { prompt: 'Zapisz bez commit i sprawdź z drugiego połączenia, co widać przed i po zatwierdzeniu.', hint: 'state() otwiera osobne połączenie.', solution: X(`Database database = createShop("z3");
try (Connection connection = database.open()) {
    connection.setAutoCommit(false);
    insertOrder(connection, "Anna");
    System.out.println("przed: " + state(database)); // 0
    connection.commit();
    System.out.println("po: " + state(database)); // 1
}`) },
    4: { prompt: 'Zapytaj bazę o numer sesji na dwóch połączeniach. Czy to ta sama sesja?', hint: 'SELECT SESSION_ID().', solution: X(`Database database = createShop("z4");
try (Connection first = database.open(); Connection second = database.open()) {
    long a = number(first, "SELECT SESSION_ID()"), b = number(second, "SELECT SESSION_ID()");
    System.out.println("ta sama sesja: " + (a == b)); // false
    System.out.println("pierwsze zapytane drugi raz: " + (a == number(first, "SELECT SESSION_ID()"))); // true
}`) },
    5: { prompt: 'Odtwórz błąd: zamówienie w transakcji, pozycja na własnym połączeniu, potem wyjątek.', hint: 'Zostanie sierota.', solution: X(`Database database = createShop("z5");
try {
    database.inTransaction(connection -> {
        int orderId = insertOrder(connection, "Anna");
        badInsertItem(database, orderId, "kubek");
        throw new IllegalStateException("płatność odrzucona");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + "; " + state(database) + ", otwarto " + database.opened.get()); // pozycja bez zamówienia, 2
}`) },
    6: { prompt: 'Popraw zadanie 5 jednym słowem w wywołaniu DAO.', hint: 'Podaj connection zamiast database.', solution: X(`Database database = createShop("z6");
try {
    database.inTransaction(connection -> {
        int orderId = insertOrder(connection, "Anna");
        insertItem(connection, orderId, "kubek");
        throw new IllegalStateException("płatność odrzucona");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + "; " + state(database) + ", otwarto " + database.opened.get()); // 0, 0, 1
}`) },
    7: { prompt: 'Dodaj klucz obcy i powtórz błąd z zadania 5. Co teraz zgłosi baza?', hint: 'Drugie połączenie nie widzi niezatwierdzonego zamówienia.', solution: X(`Database database = createShop("z7");
try (Connection connection = database.open()) {
    run(connection, "ALTER TABLE pozycje ADD FOREIGN KEY (zamowienie) REFERENCES zamowienia (id)");
}
try {
    database.inTransaction(connection -> {
        int orderId = insertOrder(connection, "Anna");
        badInsertItem(database, orderId, "kubek");
        return null;
    });
} catch (DataException e) {
    System.out.println("kod " + ((SQLException) e.getCause()).getSQLState() + "; " + state(database)); // brak sierot
}`) },
    8: { prompt: 'Zmień ten sam wiersz w usłudze i w DAO na własnym połączeniu. Zmierz czekanie.', hint: 'LOCK_TIMEOUT=300.', solution: X(`Database database = createShop("z8");
int orderId = database.inTransaction(connection -> insertOrder(connection, "Anna"));
long start = System.nanoTime();
try {
    database.inTransaction(connection -> {
        run(connection, "UPDATE zamowienia SET klient = 'Ola' WHERE id = ?", orderId);
        try (Connection own = database.open()) { // czeka na blokadę własnej usługi
            return run(own, "UPDATE zamowienia SET klient = 'Ela' WHERE id = ?", orderId);
        }
    });
} catch (DataException e) {
    long time = (System.nanoTime() - start) / 1_000_000;
    System.out.println("kod " + ((SQLException) e.getCause()).getSQLState() + ", czekał co najmniej 250 ms: " + (time >= 250));
}`) },
    9: { prompt: 'Pokaż DAO, które czyta stare dane, bo pyta innym połączeniem.', hint: 'Odczyt w środku transakcji.', solution: X(`Database database = createShop("z9");
database.inTransaction(connection -> {
    insertOrder(connection, "Anna");
    long same = number(connection, "SELECT COUNT(*) FROM zamowienia");
    try (Connection own = database.open()) {
        System.out.println("wspólne widzi " + same + ", własne widzi " + number(own, "SELECT COUNT(*) FROM zamowienia")); // 1, 0
    }
    return null;
});`) },
    10: { prompt: 'Znajdź pozycje bez zamówienia. Wypisz je.', hint: 'LEFT JOIN … WHERE z.id IS NULL.', solution: X(`Database database = createShop("z10");
try (Connection connection = database.open()) {
    int orderId = insertOrder(connection, "Anna");
    insertItem(connection, orderId, "kubek");
    insertItem(connection, 77, "lampa"); // sierota
    System.out.println(query(connection, "SELECT p.towar FROM pozycje p LEFT JOIN zamowienia z ON z.id = p.zamowienie WHERE z.id IS NULL", row -> row.getString(1)));
}`) },
    11: { prompt: 'Trzy DAO, jedno zapomniane. Sprawdź, które zostawia ślad po rollback.', hint: 'Dziennik na własnym połączeniu.', solution: X(`Database database = createShop("z11");
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE dziennik (opis VARCHAR(20))");
}
try {
    database.inTransaction(connection -> {
        int orderId = insertOrder(connection, "Anna");
        insertItem(connection, orderId, "kubek");
        try (Connection own = database.open()) { // zapomniane DAO
            run(own, "INSERT INTO dziennik VALUES ('sprzedano kubek')");
        }
        throw new IllegalStateException("błąd na końcu");
    });
} catch (IllegalStateException e) {
    try (Connection connection = database.open()) {
        System.out.println(state(database) + ", wpisów " + number(connection, "SELECT COUNT(*) FROM dziennik")); // 0, 0, 1: kłamstwo w dzienniku
    }
}`) },
    12: { prompt: 'DAO zamknęło cudze połączenie. Co dostanie następne DAO?', hint: 'close() w try-with-resources.', solution: X(`Database database = createShop("z12");
Connection connection = database.open();
connection.setAutoCommit(false);
try (connection) { // tak zrobiło DAO z cudzym połączeniem
    insertOrder(connection, "Anna");
}
try {
    insertItem(connection, 1, "kubek");
} catch (DataException e) {
    System.out.println("kod " + ((SQLException) e.getCause()).getSQLState() + "; " + state(database)); // 90007, nic nie zapisano
}`) },
    13: { prompt: 'Napisz sprawdzenie w teście: operacja ma otworzyć dokładnie jedno połączenie.', hint: 'Porównaj licznik przed i po.', solution: X(`Database database = createShop("z13");
System.out.println("dobra: " + openings(database, () -> database.inTransaction(connection -> {
    insertItem(connection, insertOrder(connection, "Anna"), "kubek");
    return null;
})));
System.out.println("zła: " + openings(database, () -> database.inTransaction(connection -> {
    badInsertItem(database, insertOrder(connection, "Olek"), "kubek");
    return null;
})));`, B + `interface Operation {
    void run() throws SQLException;
}

static String openings(Database database, Operation operation) throws SQLException {
    int before = database.opened.get();
    operation.run();
    int count = database.opened.get() - before;
    return count + (count == 1 ? " połączenie, dobrze" : " połączenia, BŁĄD");
}

`) },
    14: { prompt: 'Sprawdź, że trzy warstwy metod dostają tę samą sesję bazy.', hint: 'Zbieraj SESSION_ID() do zbioru.', solution: X(`Database database = createShop("z14");
Set<Long> sessions = new HashSet<>();
database.inTransaction(connection -> {
    sessions.add(number(connection, "SELECT SESSION_ID()"));
    return service(connection, sessions);
});
System.out.println("różnych sesji: " + sessions.size()); // 1`, B + `static int service(Connection connection, Set<Long> sessions) {
    sessions.add(number(connection, "SELECT SESSION_ID()"));
    return dao(connection, sessions);
}

static int dao(Connection connection, Set<Long> sessions) {
    sessions.add(number(connection, "SELECT SESSION_ID()"));
    return insertOrder(connection, "Anna");
}

`, ['java.util.Set', 'java.util.HashSet']) },
    15: { prompt: 'Policz sieroty po dziesięciu operacjach, z których co druga kończy się błędem. Porównaj obie wersje.', hint: 'Sierota powstaje przy każdym błędzie złej wersji.', solution: X(`for (boolean good : new boolean[]{false, true}) {
    Database database = createShop("z15" + good);
    for (int i = 0; i < 10; i++) {
        boolean fail = i % 2 == 0;
        try {
            database.inTransaction(connection -> {
                int orderId = insertOrder(connection, "Anna");
                if (good) insertItem(connection, orderId, "kubek");
                else badInsertItem(database, orderId, "kubek");
                if (fail) throw new IllegalStateException("odmowa");
                return null;
            });
        } catch (IllegalStateException e) {
            // odmowa jest tu oczekiwana
        }
    }
    try (Connection connection = database.open()) {
        System.out.println((good ? "dobra" : "zła") + ": sierot " + orphans(connection)); // 5, 0
    }
}`) },
    16: { prompt: 'Napraw dane: przenieś sieroty do osobnej tabeli, zamiast od razu je kasować.', hint: 'INSERT … SELECT i DELETE w jednej transakcji.', solution: X(`Database database = createShop("z16");
int moved = database.inTransaction(connection -> {
    insertItem(connection, insertOrder(connection, "Anna"), "kubek");
    insertItem(connection, 77, "lampa");
    insertItem(connection, 78, "biurko");
    return 0;
});
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE pozycje_sieroty (zamowienie INT, towar VARCHAR(20))");
}
String condition = " WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.id = pozycje.zamowienie)";
moved = database.inTransaction(connection -> {
    int copied = run(connection, "INSERT INTO pozycje_sieroty SELECT zamowienie, towar FROM pozycje" + condition);
    int deleted = run(connection, "DELETE FROM pozycje" + condition);
    if (copied != deleted) throw new IllegalStateException("liczby się nie zgadzają");
    return deleted;
});
System.out.println("przeniesiono " + moved + "; " + state(database));`) },
    17: { prompt: 'Dodaj klucz obcy do tabeli z sierotami. Zobacz odmowę, posprzątaj i dodaj ponownie.', hint: 'Klucz obcy sprawdza też stare wiersze.', solution: X(`Database database = createShop("z17");
String addKey = "ALTER TABLE pozycje ADD CONSTRAINT fk_zamowienie FOREIGN KEY (zamowienie) REFERENCES zamowienia (id)";
try (Connection connection = database.open()) {
    insertItem(connection, 77, "lampa");
    try {
        run(connection, addKey);
    } catch (DataException e) {
        System.out.println("najpierw sprzątanie: " + ((SQLException) e.getCause()).getSQLState());
    }
    run(connection, "DELETE FROM pozycje WHERE zamowienie = 77");
    run(connection, addKey);
    System.out.println("klucz dodany, sierot " + orphans(connection));
}`) },
    18: { prompt: 'Dziennik prób ma zostać po rollback. Nazwij metodę tak, by drugie połączenie było świadome.', hint: 'logInOwnTransaction.', solution: X(`Database database = createShop("z18");
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE dziennik (opis VARCHAR(30))");
}
try {
    database.inTransaction(connection -> {
        logInOwnTransaction(database, "próba zakupu: Anna");
        insertOrder(connection, "Anna");
        throw new IllegalStateException("odmowa");
    });
} catch (IllegalStateException e) {
    try (Connection connection = database.open()) {
        System.out.println(state(database) + ", " + query(connection, "SELECT opis FROM dziennik", row -> row.getString(1)));
    }
}`, B + `static void logInOwnTransaction(Database database, String text) throws SQLException {
    try (Connection own = database.open()) { // celowo osobne: wpis ma zostać
        run(own, "INSERT INTO dziennik VALUES (?)", text);
    }
}

`) },
    19: { prompt: 'Przenieś kod etapami: metoda bez połączenia otwiera je i woła metodę z połączeniem.', hint: 'Dwie metody o tej samej nazwie.', solution: X(`Database database = createShop("z19");
LogDao dao = new LogDao(database);
dao.save(7, "stary kod");
database.inTransaction(connection -> {
    dao.save(connection, 8, "nowy kod");
    return null;
});
System.out.println(state(database)); // pozycji 2`, B + `record LogDao(Database database) {
    @Deprecated // do usunięcia, gdy nikt już nie woła
    void save(int orderId, String text) throws SQLException {
        try (Connection own = database.open()) {
            save(own, orderId, text);
        }
    }

    void save(Connection connection, int orderId, String text) {
        insertItem(connection, orderId, text);
    }
}

`) },
    20: { prompt: 'Przypnij połączenie do wątku, żeby DAO nie potrzebowało parametru. Sprawdź commit i rollback.', hint: 'ThreadLocal<Connection>.', solution: X(`Database database = createShop("z20");
Transactions transactions = new Transactions(database);
OrderDao orders = new OrderDao(transactions);
ItemDao items = new ItemDao(transactions);
transactions.run(() -> items.insert(orders.insert("Anna"), "kubek"));
System.out.println(state(database)); // 1, 1
try {
    transactions.run(() -> {
        items.insert(orders.insert("Olek"), "lampa");
        throw new IllegalStateException("odmowa");
    });
} catch (IllegalStateException e) {
    System.out.println(state(database)); // nadal 1, 1
}`, B + TX) },
    21: { prompt: 'Wywołaj DAO z zadania 20 poza transakcją. Ma od razu powiedzieć, co jest nie tak.', hint: 'Jasny wyjątek zamiast cichego drugiego połączenia.', solution: X(`Database database = createShop("z21");
OrderDao orders = new OrderDao(new Transactions(database));
try {
    orders.insert("Anna");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", otwarto " + database.opened.get()); // brak transakcji, 0
}`, B + TX) },
    22: { prompt: 'Usługa woła drugą usługę, obie zaczynają transakcję. Mają wejść do jednej.', hint: 'run() dołącza, gdy połączenie już jest.', solution: X(`Database database = createShop("z22");
Transactions transactions = new Transactions(database);
OrderDao orders = new OrderDao(transactions);
try {
    transactions.run(() -> {
        orders.insert("Anna");
        try {
            transactions.run(() -> orders.insert("Olek")); // dołącza
        } catch (SQLException e) {
            throw new DataException("wewnętrzna", e);
        }
        throw new IllegalStateException("odmowa");
    });
} catch (IllegalStateException e) {
    System.out.println(state(database) + ", otwarto " + database.opened.get()); // cofnięte oba, 1
}`, B + TX) },
    23: { prompt: 'Uruchom w transakcji nowy wątek, który woła DAO. Co się stanie?', hint: 'ThreadLocal jest osobny dla wątku.', solution: X(`Database database = createShop("z23");
Transactions transactions = new Transactions(database);
OrderDao orders = new OrderDao(transactions);
transactions.run(() -> {
    orders.insert("Anna");
    Thread thread = Thread.ofVirtual().unstarted(() -> {
        try {
            orders.insert("Olek");
        } catch (IllegalStateException e) {
            System.out.println("nowy wątek: " + e.getMessage());
        }
    });
    thread.start();
    try {
        thread.join();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
System.out.println(state(database)); // tylko Anna`, B + TX) },
    24: { prompt: 'Uruchom 20 transakcji w 4 wątkach. Sprawdź, że połączenia się nie mieszają.', hint: 'Co trzecia transakcja kończy się błędem.', solution: X(`Database database = createShop("z24");
Transactions transactions = new Transactions(database);
OrderDao orders = new OrderDao(transactions);
ItemDao items = new ItemDao(transactions);
try (var threads = Executors.newFixedThreadPool(4)) {
    List<Future<?>> results = new ArrayList<>();
    for (int i = 0; i < 20; i++) {
        int number = i;
        results.add(threads.submit(() -> {
            try {
                transactions.run(() -> {
                    items.insert(orders.insert("klient " + number), "kubek");
                    if (number % 3 == 0) throw new IllegalStateException("odmowa");
                });
            } catch (IllegalStateException e) {
                // 7 odmów: 0, 3, 6, 9, 12, 15, 18
            }
            return null;
        }));
    }
    for (Future<?> result : results) result.get();
}
try (Connection connection = database.open()) {
    System.out.println(state(database) + ", sierot " + orphans(connection)); // 13, 13, 0
}`, B + TX, [CON + 'Executors', CON + 'Future']) },
    25: { prompt: 'Zostaw połączenie w ThreadLocal po pracy. Pokaż, co dostanie następne zadanie w tym samym wątku.', hint: 'Pula z jednym wątkiem, brak remove().', solution: X(`Database database = createShop("z25");
ThreadLocal<Connection> current = new ThreadLocal<>();
try (var thread = Executors.newSingleThreadExecutor()) {
    thread.submit(() -> {
        try (Connection connection = database.open()) {
            current.set(connection); // brak remove()
        }
        return null;
    }).get();
    boolean closed = thread.submit(() -> current.get() != null && current.get().isClosed()).get();
    System.out.println("następne zadanie dostało zamknięte połączenie: " + closed); // true
}`, B, [CON + 'Executors']) },
    26: { prompt: 'Zmierz 300 operacji: dwa połączenia na operację i jedno wspólne.', hint: 'Porównaj liczbę otwarć, czas tylko wypisz jako ciekawostkę.', solution: X(`for (boolean good : new boolean[]{false, true}) {
    Database database = createShop("z26" + good);
    long start = System.nanoTime();
    for (int i = 0; i < 300; i++) {
        database.inTransaction(connection -> {
            int orderId = insertOrder(connection, "Anna");
            if (good) insertItem(connection, orderId, "kubek");
            else badInsertItem(database, orderId, "kubek");
            return null;
        });
    }
    System.err.println((System.nanoTime() - start) / 1_000_000 + " ms"); // zależy od komputera
    System.out.println((good ? "wspólne" : "osobne") + ": otwarto " + database.opened.get()); // 600, 300
}`) },
    27: { prompt: 'Zabroń DAO zamykania i zatwierdzania: podaj połączenie w opakowaniu.', hint: 'Proxy, które odrzuca close, commit i rollback.', solution: X(`Database database = createShop("z27");
database.inTransaction(connection -> {
    Connection safe = guarded(connection);
    insertOrder(safe, "Anna"); // zwykła praca przechodzi
    for (String name : List.of("commit", "close")) {
        try {
            if (name.equals("commit")) safe.commit();
            else safe.close();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
    return null;
});
System.out.println(state(database));`, B + `static Connection guarded(Connection real) {
    return (Connection) Proxy.newProxyInstance(Connection.class.getClassLoader(), new Class<?>[]{Connection.class}, (proxy, method, arguments) -> {
        if (List.of("close", "commit", "rollback", "setAutoCommit").contains(method.getName()))
            throw new IllegalStateException(method.getName() + " należy do usługi");
        try {
            return method.invoke(real, arguments);
        } catch (InvocationTargetException e) {
            throw e.getCause(); // prawdziwy SQLException
        }
    });
}

`, ['java.lang.reflect.Proxy', 'java.lang.reflect.InvocationTargetException']) },
    28: { prompt: 'Znajdź w kodzie DAO miejsca, które same otwierają połączenie.', hint: 'Szukaj getConnection( w tekście pliku.', solution: X(`Map<String, String> files = new TreeMap<>(Map.of(
        "OrderDao.java", "void insert(Connection connection) { run(connection, SQL); }",
        "LogDao.java", "void insert() { try (var c = source.getConnection()) { run(c, SQL); } }",
        "ItemDao.java", "void insert(Connection connection) { run(connection, SQL); connection.commit(); }"));
files.forEach((name, code) -> {
    for (String forbidden : List.of("getConnection(", ".commit(", ".rollback(", ".close("))
        if (code.contains(forbidden)) System.out.println(name + ": " + forbidden + ")");
});`, '') },
    29: { prompt: 'Napisz test, który psuje kolejno każdy krok operacji i sprawdza, że baza została pusta.', hint: 'Pętla po numerze psutego kroku.', solution: X(`for (int broken = 1; broken <= 3; broken++) {
    Database database = createShop("z29" + broken);
    int failing = broken;
    try {
        database.inTransaction(connection -> {
            int orderId = insertOrder(connection, "Anna");
            failAt(1, failing);
            insertItem(connection, orderId, "kubek");
            failAt(2, failing);
            insertItem(connection, orderId, "lampa");
            failAt(3, failing);
            return null;
        });
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage() + ": " + (state(database).equals("zamówień 0, pozycji 0") ? "OK" : "ŹLE, " + state(database)));
    }
}`, B + `static void failAt(int step, int failing) {
    if (step == failing) throw new IllegalStateException("awaria po kroku " + step);
}

`) },
    30: { prompt: 'Złóż pakiet testów: sieroty w złej wersji, brak w dobrej, liczba połączeń, wspólna sesja, dołączanie transakcji i naprawa danych.', hint: 'Metoda check(nazwa, warunek).', solution: X(`Database bad = createShop("z30a");
place(bad, false);
try (Connection connection = bad.open()) {
    check("zła wersja zostawia sierotę", orphans(connection) == 1);
    run(connection, "DELETE FROM pozycje WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.id = pozycje.zamowienie)");
    check("naprawa usuwa sieroty", orphans(connection) == 0);
}
Database good = createShop("z30b");
place(good, true);
check("dobra wersja nie zostawia nic", state(good).equals("zamówień 0, pozycji 0"));
check("jedno połączenie na operację", good.opened.get() == 1);
Transactions transactions = new Transactions(good);
Set<Long> sessions = new HashSet<>();
transactions.run(() -> {
    sessions.add(number(transactions.connection(), "SELECT SESSION_ID()"));
    try {
        transactions.run(() -> sessions.add(number(transactions.connection(), "SELECT SESSION_ID()")));
    } catch (SQLException e) {
        throw new DataException("wewnętrzna", e);
    }
});
check("wewnętrzna dołącza do zewnętrznej", sessions.size() == 1);`, B + TX + `static void place(Database database, boolean good) throws SQLException {
    try {
        database.inTransaction(connection -> {
            int orderId = insertOrder(connection, "Anna");
            if (good) insertItem(connection, orderId, "kubek");
            else badInsertItem(database, orderId, "kubek");
            throw new IllegalStateException("odmowa");
        });
    } catch (IllegalStateException e) {
        // o tę odmowę chodzi w teście
    }
}

static void check(String name, boolean ok) {
    System.out.println((ok ? "OK    " : "BŁĄD  ") + name);
}

`, ['java.util.Set', 'java.util.HashSet']) },
  },
  quiz: {
    1: J('B', 'rollback na pierwszym połączeniu, zapis na drugim. Co wypisze:', ['0', '1', '2', 'Błąd'], 'Drugie połączenie miało autocommit, więc jego zapis był zatwierdzony od razu. rollback pierwszego go nie dotyczy.', two('p1', `first.setAutoCommit(false);
second.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
first.rollback();
${count()}`)),
    2: J('A', 'Każde połączenie dopisuje wiersz, a cofamy tylko pierwsze. Co wypisze:', ['1', '0', '2', 'Błąd'], 'Znika tylko zapis pierwszego połączenia. Tak powstaje połowa zamówienia.', two('p2', `first.setAutoCommit(false);
first.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
second.createStatement().executeUpdate("INSERT INTO t VALUES (2)");
first.rollback();
${count()}`)),
    3: J('D', 'Pierwsze zapisało bez commit. Co widzi drugie?', ['1', 'null', 'Błąd', '0'], 'Domyślnie widać tylko zatwierdzone zmiany innych. Dlatego DAO na własnym połączeniu czyta stare dane.', two('p3', `first.setAutoCommit(false);
first.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
${count('second')}`)),
    4: J('C', 'To samo połączenie w dwóch zmiennych. Co wypisze po rollback?', ['1', '2', '0', 'Błąd'], 'Zmienna to tylko nazwa. Obie wskazują jedno połączenie, więc jest to jedna transakcja.', `Connection orders = connection;
Connection items = connection;
connection.setAutoCommit(false);
orders.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
items.createStatement().executeUpdate("INSERT INTO t VALUES (2)");
orders.rollback();
ResultSet row = items.createStatement().executeQuery("SELECT COUNT(*) FROM t");
row.next();
System.out.println(row.getInt(1));`, [tab('t', 'id INT', [])]),
    5: J('B', 'Oba połączenia mają wyłączony autocommit, commit tylko na pierwszym. Co wypisze?', ['0', '1', '2', 'Błąd'], 'Zapis drugiego połączenia nadal czeka i po zamknięciu może przepaść. commit też działa tylko u siebie.', two('p5', `first.setAutoCommit(false);
second.setAutoCommit(false);
first.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
second.createStatement().executeUpdate("INSERT INTO t VALUES (2)");
first.commit();
${count()}`)),
    6: J('A', 'DAO zamknęło cudze połączenie. Co wypisze:', ['true', 'false', 'null', 'Błąd'], 'Zmienne wskazują ten sam obiekt, więc usługa też ma zamknięte połączenie. Następny krok zgłosi błąd.', `Connection inDao = connection;
try (inDao) {
    inDao.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
}
System.out.println(connection.isClosed());`, [tab('t', 'id INT', [])]),
    7: J('D', 'Ile sierot znajdzie zapytanie?', ['0', '2', '3', '1'], 'Zamówienia 9 nie ma. NOT EXISTS zostawia pozycje, dla których nie znaleziono rodzica.', `ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM pozycje p WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.id = p.zamowienie)");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [[1], [2]]), tab('pozycje', 'zamowienie INT', [[1], [1], [9]])]),
    8: J('C', 'ThreadLocal ustawiony w głównym wątku. Co wypisze nowy wątek?', ['nr 1', 'pusty tekst', 'null', 'Błąd'], 'Każdy wątek ma własną wartość. Dlatego transakcja przypięta do wątku nie przechodzi do nowego.', `ThreadLocal<String> current = new ThreadLocal<>();
current.set("nr 1");
Thread thread = new Thread(() -> System.out.println(current.get()));
thread.start();
thread.join();`),
    9: J('B', 'Klucz obcy, a rodzica nie ma. Co się stanie?', ['Zapisze się wiersz z pustym rodzicem', 'Wyjątek SQLException', 'Baza sama utworzy zamówienie numer 9', 'Zapis poczeka na zamówienie'], 'Baza pilnuje klucza obcego. Sierota nie powstanie, a błąd zobaczysz od razu.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE zamowienia (id INT PRIMARY KEY)");
s.execute("CREATE TABLE pozycje (zamowienie INT REFERENCES zamowienia)");
s.executeUpdate("INSERT INTO pozycje VALUES (9)");`, [], { ocz: 'BLAD 23506' }),
    10: J('A', 'Klucz obcy, a kolumna jest pusta (NULL). Ile wierszy zostanie zapisanych?', ['1', '0', 'Błąd klucza obcego', '2'], 'NULL oznacza „brak powiązania” i klucz obcy go przepuszcza. Dodaj NOT NULL, jeśli rodzic jest konieczny.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE zamowienia (id INT PRIMARY KEY)");
s.execute("CREATE TABLE pozycje (zamowienie INT REFERENCES zamowienia)");
System.out.println(s.executeUpdate("INSERT INTO pozycje VALUES (NULL)"));`),
    11: J('D', 'Dwa razy ten sam adres bazy. Czy to to samo połączenie?', ['true, bo adres jest taki sam', 'null', 'Błąd, bo baza jest już zajęta', 'false'], 'getConnection za każdym razem tworzy nowe połączenie i nową sesję. Ten sam adres oznacza tylko tę samą bazę.', `Connection first = DriverManager.getConnection("jdbc:h2:mem:p11");
Connection second = DriverManager.getConnection("jdbc:h2:mem:p11");
System.out.println(first == second);`),
    12: J('C', 'Usługa zmieniła wiersz, a DAO na własnym połączeniu zmienia ten sam. Co wypisze?', ['zmieniono 1', 'zmieniono 0', 'HYT00', 'Program czeka bez końca'], 'Drugie połączenie czeka na blokadę pierwszego, a pierwsze nie skończy, bo czeka na metodę. Ratuje limit czasu.', two('p12;LOCK_TIMEOUT=100', `first.createStatement().executeUpdate("INSERT INTO t VALUES (1)");
first.setAutoCommit(false);
first.createStatement().executeUpdate("UPDATE t SET id = 2");
try {
    System.out.println("zmieniono " + second.createStatement().executeUpdate("UPDATE t SET id = 3"));
} catch (SQLException e) {
    System.out.println(e.getSQLState());
}`)),
    13: Q('B', 'Do czego należy transakcja w JDBC?', ['Do metody w Javie, w której ją zaczęto', 'Do jednego połączenia z bazą', 'Do całej bazy i wszystkich jej klientów', 'Do klasy DAO, która zapisuje jako pierwsza'], 'Dwa DAO w jednej metodzie nic nie znaczą dla bazy. Liczy się, czy użyły tego samego połączenia.'),
    14: Q('D', 'Rollback wykonał się bez błędu, a pozycja została w bazie. Pierwsze podejrzenie?', ['Baza ma uszkodzony dysk i trzeba ją odtworzyć', 'rollback działa z opóźnieniem kilku minut', 'Sterownik JDBC jest w zbyt nowej wersji', 'Jedno DAO użyło innego połączenia'], 'Sprawdź, skąd każde DAO bierze połączenie. Szukaj getConnection w klasach DAO.'),
    15: Q('A', 'Dlaczego takie DAO przechodzi swoje testy?', ['Bo samo działa poprawnie; psuje dopiero wspólną operację', 'Bo testy zawsze pomijają metody zapisujące do bazy', 'Bo w testach rollback cofa wszystkie połączenia naraz', 'Bo baza testowa poprawia błędy programisty'], 'Potrzebny jest test całej usługi z błędem w ostatnim kroku.'),
    16: Q('C', 'Czym jest osierocony wiersz?', ['Wierszem, którego nikt nie czytał od roku', 'Wierszem z samymi pustymi kolumnami', 'Wierszem wskazującym rodzica, którego nie ma', 'Wierszem zablokowanym przez inną transakcję'], 'Np. pozycja zamówienia numer 77, choć takiego zamówienia nie ma w tabeli.'),
    17: Q('B', 'Klucz obcy jest w bazie, a DAO użyło drugiego połączenia. Co zobaczysz w PostgreSQL?', ['Sieroty bez żadnego błędu', 'Błąd „nie ma takiego rodzica”', 'Oba zapisy zatwierdzone razem', 'Drugi zapis poczeka na commit pierwszego i się uda'], 'Drugie połączenie nie widzi niezatwierdzonego zamówienia. To mylący komunikat, bo w debuggerze zapis zamówienia właśnie się udał.'),
    18: Q('D', 'Czy klucz obcy wystarczy, żeby nie myśleć o wspólnym połączeniu?', ['Tak, baza połączy wtedy obie transakcje w jedną', 'Tak, pod warunkiem że tabela ma też indeks', 'Nie, bo klucz obcy działa tylko przy odczycie', 'Nie: wykryje sierotę, ale nie cofnie np. dziennika ani stanu towaru'], 'To dodatkowe zabezpieczenie. Granicę transakcji i tak musi wyznaczyć usługa.'),
    19: Q('A', 'Jak najłatwiej wykryć drugie połączenie w teście?', ['Policzyć otwarcia w podstawionym źródle połączeń', 'Zmierzyć czas testu i porównać z wczorajszym', 'Sprawdzić, czy metoda DAO ma mniej niż dziesięć linii', 'Uruchomić test na szybszym komputerze'], 'Jedna operacja powinna otworzyć jedno połączenie. Dwa oznaczają błąd albo świadomy wyjątek.'),
    20: Q('C', 'Które zapytanie pokaże w PostgreSQL, czy dwa DAO mają tę samą sesję?', ['SELECT version(), bo wersja jest inna dla każdej sesji', 'SELECT now(), bo czas zależy od połączenia', 'SELECT pg_backend_pid()', 'SELECT current_database()'], 'Każde połączenie obsługuje osobny proces, więc numer jest inny. W H2 służy do tego SESSION_ID().'),
    21: Q('B', 'Poprawiono dwa DAO z trzech. Co z błędem?', ['Zniknął, bo większość DAO działa poprawnie', 'Został, tylko trudniej go zauważyć', 'Zmienił się w błąd kompilacji', 'Zostanie wykryty przez bazę przy starcie programu'], 'Wystarczy jedno. Popraw wszystkie i dodaj test, który psuje ostatni krok.'),
    22: Q('D', 'Co najpewniej powstrzyma DAO przed otwarciem własnego połączenia?', ['Komentarz „nie otwierać połączeń” na początku klasy', 'Krótsza nazwa klasy i pakietu', 'Zmiana limitu czasu w puli', 'Brak źródła połączeń w tej klasie'], 'Jeśli DAO dostaje tylko Connection w parametrze, nie ma skąd wziąć innego.'),
    23: Q('A', 'Kto powinien zamknąć wspólne połączenie?', ['Usługa, która je otworzyła', 'Ostatnie DAO, bo ono wie, że to koniec', 'Każde DAO po swoim zapisie, dla pewności', 'Nikt, zamknie je sprzątanie pamięci'], 'Kto otworzył, ten zamyka. DAO nie wie, czy po nim będzie jeszcze ktoś.'),
    24: Q('C', 'DAO w metodzie z parametrem Connection ma try (connection) { … }. Co jest źle?', ['Nic, tak należy sprzątać każdy zasób', 'Brakuje drugiego try dla pewności', 'Zamknie połączenie usłudze', 'Kompilator odrzuci parametr w try'], 'W try dawaj tylko to, co sam otworzyłeś: PreparedStatement i ResultSet.'),
    25: Q('B', 'Spring: jak JdbcTemplate w dwóch DAO trafia do jednej transakcji?', ['Wysyła oba zapytania w jednym tekście SQL', 'Bierze połączenie przypięte do bieżącego wątku', 'Blokuje całą bazę na czas metody', 'Porównuje nazwy metod w obu DAO'], '@Transactional otwiera połączenie i przypina je do wątku. JdbcTemplate najpierw szuka przypiętego.'),
    26: Q('D', 'Spring: DAO woła ręcznie dataSource.getConnection() w metodzie @Transactional. Co dostanie?', ['To samo połączenie, bo Spring podmienia wszystko', 'Błąd kompilacji w klasie DAO', 'null, bo połączenie jest zajęte', 'Drugie połączenie, poza transakcją'], 'Użyj JdbcTemplate, JdbcClient albo DataSourceUtils.getConnection(dataSource).'),
    27: Q('A', 'Po co DataSourceUtils.releaseConnection zamiast close w Springu?', ['Nie zamyka połączenia, którego używa trwająca transakcja', 'Zamyka połączenia wszystkich wątków naraz', 'Zatwierdza zmiany przed zamknięciem', 'Czyści tabele tymczasowe w bazie'], 'Zwykłe close oddałoby połączenie w połowie pracy. JdbcTemplate robi to za ciebie.'),
    28: Q('C', 'Hibernate zapisuje obiekt, a zaraz potem JdbcTemplate czyta tabelę w tej samej transakcji i nic nie widzi. Dlaczego?', ['JdbcTemplate zawsze czyta z kopii zapasowej', 'Hibernate używa osobnej bazy w pamięci', 'Hibernate jeszcze nie wysłał INSERT', 'Tabela jest zablokowana przed odczytem'], 'Hibernate odkłada zapisy. Zawołaj flush() przed zapytaniem JDBC.'),
    29: Q('B', 'Dlaczego ThreadLocal trzeba wyczyścić po pracy?', ['Bo inaczej wątek nie może się już zakończyć', 'Bo wątek z puli przejdzie do innej prośby ze starą wartością', 'Bo ThreadLocal działa tylko przez minutę', 'Bo baza liczy wartości ThreadLocal do limitu'], 'Następny klient dostałby cudze, zwykle zamknięte połączenie. remove() dawaj w finally.'),
    30: Q('D', 'Dwa DAO współdzielą połączenie przypięte do wątku. Co stracisz wobec parametru?', ['Możliwość użycia PreparedStatement', 'Możliwość wycofania zmian po błędzie', 'Bezpieczeństwo przy wielu klientach naraz', 'Widoczność: z nagłówka metody nie wiadomo, że potrzebna jest transakcja'], 'Zyskujesz krótsze metody. Dlatego dobrze, gdy DAO poza transakcją rzuca jasny wyjątek.'),
    31: Q('A', 'DAO wołane poza transakcją: otworzyć po cichu własne połączenie czy rzucić wyjątek?', ['Wyjątek, jeśli zapis zawsze ma być częścią większej operacji', 'Zawsze otworzyć własne, bo klient nie lubi błędów', 'Oddać null i zapisać ostrzeżenie w pamięci programu', 'Poczekać, aż ktoś zacznie transakcję'], 'W Springu daje to Propagation.MANDATORY.'),
    32: Q('C', 'Jedno pole static Connection dla całej aplikacji. Czy to rozwiązuje problem?', ['Tak, wszystkie DAO mają wtedy to samo połączenie', 'Tak, jeśli pole jest też final', 'Nie, prośby różnych klientów trafią do jednej transakcji', 'Nie, bo pole static nie może wskazywać połączenia'], 'rollback Anny cofnie zakup Olka. Wspólne ma być w jednej operacji, a nie w całym programie.'),
    33: Q('B', 'Kiedy dwa połączenia w jednej operacji są w porządku?', ['Gdy pierwsze jest wolne i trzeba je przyspieszyć', 'Gdy dziennik prób ma zostać mimo rollback', 'Gdy tabele mają różne nazwy', 'Gdy DAO są w różnych pakietach'], 'To świadomy wybór. Nazwij metodę tak, żeby było to widać.'),
    34: Q('D', 'Wpis „sprzedano kubek” zapisano osobnym połączeniem, a sprzedaż cofnięto. Co jest źle?', ['Nic, dziennik zawsze powinien zostać', 'Wpis powinien trafić do pliku na dysku klienta', 'Zabrakło wpisu „sprzedano lampę”', 'Dziennik mówi nieprawdę'], 'Osobno zapisuj próby („próba zakupu”), a skutki („sprzedano”) razem ze sprzedażą.'),
    35: Q('A', 'Znaleziono 300 sierot na produkcji. Od czego zacząć?', ['Znaleźć przyczynę i zobaczyć dane, zanim coś usuniesz', 'Od razu DELETE bez warunku, a potem raport', 'Dodać 300 pustych zamówień o tych numerach', 'Zwiększyć pamięć serwera bazy'], 'Bez poprawki kodu sieroty wrócą. Usuwane wiersze najpierw skopiuj do osobnej tabeli.'),
    36: Q('C', 'Skrypt naprawczy kopiuje sieroty i kasuje je z tabeli. Jak go uruchomić?', ['Każde polecenie na innym połączeniu, dla bezpieczeństwa', 'Najpierw DELETE, potem kopia z tego, co zostało', 'Oba kroki w jednej transakcji, z porównaniem liczb', 'Bez próby, od razu na produkcji, żeby było szybciej'], 'Gdy skopiowano 300, a usunięto 301, zrób rollback i sprawdź warunek.'),
    37: Q('B', 'Dodajesz klucz obcy do tabeli z sierotami. Co zrobi baza?', ['Usunie sieroty bez pytania', 'Odmówi, dopóki sieroty są w tabeli', 'Doda klucz i zignoruje stare wiersze', 'Utworzy brakujących rodziców'], 'W PostgreSQL można dodać go z NOT VALID: pilnuje nowych wierszy, a stare sprawdzisz później.'),
    38: Q('D', 'Czemu warto zostawić klucz obcy, choć kod jest już poprawny?', ['Przyspiesza każdy INSERT do tabeli z pozycjami', 'Pozwala pominąć transakcje w usługach', 'Bez niego JDBC nie wykona JOIN', 'Złapie następny błąd od razu, a nie po miesiącu'], 'Do bazy piszą też skrypty i inne programy, które nie znają twojej usługi.'),
    39: Q('A', 'Pula ma 10 połączeń, a operacja bierze dwa. Ile operacji naraz może utknąć na sobie?', ['10: każda trzyma jedno i czeka na drugie', '1, bo pula ustawia operacje po kolei', '20, bo pula sama się podwoi', '0, bo pula wykryje problem i odda połączenie'], 'Po limicie czasu dostaniesz wyjątki, choć baza prawie nic nie robi.'),
    40: Q('C', 'Usługa działa, gdy klika jedna osoba, a przy 10 staje. DAO bierze własne połączenie. Co się dzieje?', ['Baza wyłącza się po dziewiątym kliknięciu', 'Przeglądarki blokują się nawzajem', 'Zabrakło połączeń w puli', 'Kompilator nie zdążył przetworzyć kodu'], 'Ten sam błąd dał inny objaw. Sprawdź w logach limit czekania na połączenie.'),
    41: Q('B', 'Zakleszczenie z samym sobą: czemu baza go nie przerwie od razu?', ['Bo baza nie zna pojęcia blokady', 'Bo widzi tylko jedno czekanie; drugie jest w Javie', 'Bo obie transakcje mają ten sam numer', 'Bo blokady w Javie są szybsze niż w bazie'], 'Baza wykrywa koła tylko między swoimi transakcjami. Ustaw lock_timeout.'),
    42: Q('D', 'Metoda usługi ma orders.insert(connection, …), items.insert(connection, …), log.insert(…). Na co patrzysz w przeglądzie kodu?', ['Na to, czy nazwy metod mają tę samą długość', 'Na kolejność importów na początku pliku', 'Na to, czy log jest napisany po angielsku', 'Na log.insert bez connection'], 'Zapytaj, skąd bierze połączenie i czy tak ma być.'),
    43: Q('A', 'Jak przenieść duży stary kod na wspólne połączenie bez jednej wielkiej zmiany?', ['Dodać metody z Connection, a stare niech je wołają', 'Usunąć wszystkie DAO i napisać program od nowa', 'Zamienić transakcje na synchronized w każdym DAO', 'Poczekać na nową wersję sterownika'], 'Potem przełączaj operacje po jednej. Na końcu usuń stare metody.'),
    44: Q('C', 'Od których operacji zacząć poprawki?', ['Od tych, które mają najkrótszą nazwę', 'Od odczytów, bo jest ich najwięcej', 'Od tych, które zapisują do kilku tabel, zwłaszcza pieniądze', 'Od testów, których nikt nie uruchamia'], 'Tam połowa zapisu najbardziej szkodzi.'),
    45: Q('B', 'Połączenie w parametrze przechodzi przez pięć metod. Czy to problem?', ['Tak, po trzeciej metodzie połączenie się zamyka', 'Nie dla transakcji; może tylko przeszkadzać w czytaniu', 'Tak, każda metoda tworzy jego kopię', 'Nie, bo Java usuwa zbędne parametry'], 'Przekazujesz odwołanie do jednego obiektu. Jeśli przeszkadza, użyj połączenia przypiętego do wątku.'),
    46: Q('D', 'Czy System.identityHashCode(connection) dowodzi, że to to samo połączenie z bazą?', ['Tak, to numer sesji nadany przez bazę', 'Tak, bo hash zależy od adresu bazy', 'Nie, bo zmienia się przy każdym wywołaniu', 'Nie do końca: pula daje opakowania, więc pewniejszy jest numer sesji'], 'Dwa opakowania mogą prowadzić do jednego prawdziwego połączenia. Zapytaj bazę.'),
    47: Q('A', 'Test: psujesz ostatni krok. Co porównujesz?', ['Wszystkie tabele z ich stanem sprzed operacji', 'Tylko tekst wyjątku', 'Czas operacji z czasem poprzedniej', 'Liczbę klas DAO w projekcie'], 'Sprawdź także dziennik, stan towaru i liczniki. Zapomniane DAO zwykle pisze do tabeli pomocniczej.'),
    48: Q('C', 'Dlaczego test psuje nie tylko ostatni, ale każdy krok po kolei?', ['Bo ostatni krok nigdy nie zawodzi', 'Bo baza wymaga trzech prób przed rollback', 'Bo commit mógł zostać schowany w środku', 'Bo inaczej test będzie za krótki'], 'Commit w drugim DAO wyjdzie na jaw tylko wtedy, gdy awaria nastąpi po nim.'),
    49: Q('B', 'Rekrutacja: „czemu rollback nie cofnął wszystkiego?” Najlepsza krótka odpowiedź?', ['Bo rollback cofa tylko polecenia INSERT', 'Bo część zapisów poszła innym połączeniem albo była już zatwierdzona', 'Bo rollback działa tylko w PostgreSQL', 'Bo w Javie nie da się cofnąć zmian w bazie'], 'Dodaj przykłady: getConnection w DAO, zapomniane setAutoCommit(false), nowy wątek, REQUIRES_NEW.'),
    50: Q('D', 'Który objaw NIE pasuje do drugiego połączenia?', ['DAO czyta stare dane w środku operacji', 'Operacja czeka na blokadę własnego wiersza', 'Po rollback zostaje pozycja bez zamówienia', 'Literówka w nazwie kolumny'], 'Literówka da błąd zawsze, także przy jednym połączeniu.'),
    51: Q('A', 'Usługa robi rollback, ale DAO miało autocommit i to samo połączenie. Jak to możliwe, że zapis został?', ['Ktoś zapomniał setAutoCommit(false)', 'Wspólne połączenie nie obsługuje rollback', 'DAO nie może zapisywać na cudzym połączeniu', 'Zapis został w pamięci przeglądarki klienta'], 'Wspólne połączenie to połowa sukcesu. Transakcję trzeba jeszcze zacząć.'),
    52: Q('C', 'Usługa zaczęła transakcję, a DAO wołało setAutoCommit(true) „na wszelki wypadek”. Skutek?', ['Żaden, bo usługa ustawiła false wcześniej', 'DAO dostanie nowe połączenie z puli', 'Wcześniejsze zapisy zostaną zatwierdzone', 'Baza cofnie całą transakcję'], 'Przełączenie zatwierdza trwającą transakcję. DAO nie powinno zmieniać ustawień połączenia.'),
    53: Q('B', 'Dwie usługi, każda z własnym inTransaction. Jedna woła drugą. Co zrobić, by była jedna transakcja?', ['Uruchomić je w dwóch osobnych wątkach', 'Dać drugiej metodę przyjmującą Connection', 'Wywołać commit dwa razy na końcu', 'Zmienić nazwę drugiej usługi'], 'Albo użyć menedżera, który dołącza do trwającej transakcji, jak w Springu.'),
    54: Q('D', 'Wywołanie @Async w środku transakcji. Co z połączeniem?', ['Oba wątki użyją tego samego połączenia', 'Transakcja poczeka na koniec drugiego wątku', 'Spring zgłosi błąd kompilacji', 'Nowy wątek dostanie inne, poza transakcją'], 'Może też nie zobaczyć danych sprzed commit. Uruchamiaj taką pracę po zatwierdzeniu.'),
    55: Q('A', 'parallelStream z zapisami do bazy w metodzie @Transactional. Czemu to zły pomysł?', ['Część zapisów pójdzie z innych wątków, poza transakcją', 'parallelStream działa tylko na liczbach', 'Baza przyjmuje zapisy wyłącznie od wątku głównego', 'Strumień zapisze każdy wiersz dwa razy'], 'Użyj zwykłej pętli albo addBatch na jednym połączeniu.'),
    56: Q('C', 'Czy dwa wątki mogą pisać jednym Connection naraz, żeby być w jednej transakcji?', ['Tak, to zalecany sposób na szybkie zapisy', 'Tak, ale tylko w wątkach wirtualnych', 'Nie, sterownik nie jest do tego przeznaczony i wyniki się mieszają', 'Nie, bo Connection znika w drugim wątku'], 'Zapytania i tak poszłyby jedno po drugim, a commit jednego wątku zatwierdziłby pracę drugiego.'),
    57: Q('B', 'Usługa zapisuje do dwóch różnych baz. Czy jedno połączenie wystarczy?', ['Tak, jeśli obie mają to samo hasło', 'Nie, połączenie prowadzi do jednej bazy', 'Tak, gdy tabele mają różne nazwy', 'Nie, ale rollback obejmie obie'], 'Potrzebny jest inny sposób, np. outbox: zapisz zadanie w pierwszej bazie, a drugą zaktualizuj potem.'),
    58: Q('D', 'Dwa schematy w jednej bazie PostgreSQL. Czy mogą być w jednej transakcji?', ['Nie, każdy schemat to osobny serwer', 'Nie, chyba że mają te same tabele', 'Tak, ale tylko do odczytu', 'Tak, na jednym połączeniu'], 'Schemat to folder na tabele w tej samej bazie. Pisz np. sklep.zamowienia.'),
    59: Q('A', 'DAO dostaje DataSource w konstruktorze i Connection w metodzie. Co jest mylące?', ['Nie wiadomo, którego użyje; zostaw jedno', 'Klasa nie skompiluje się z dwoma typami', 'Baza połączy oba w jedną transakcję', 'Konstruktor nie może przyjmować DataSource'], 'Ktoś kiedyś wybierze to złe. Parametr metody wystarczy.'),
    60: Q('C', 'Opakowanie połączenia rzuca wyjątek przy commit i close w DAO. Po co?', ['Żeby zapisy były szybsze', 'Żeby ukryć przed DAO nazwę bazy', 'Żeby błąd wyszedł od razu w testach', 'Żeby transakcja zatwierdzała się sama'], 'Połączenie należy do usługi. Opakowanie pilnuje tego za ludzi.'),
    61: Q('B', 'W logu są dwa różne numery sesji w jednej operacji. Co to znaczy?', ['Że operacja jest dwa razy szybsza', 'Że użyto dwóch połączeń', 'Że baza zmieniła numer po każdym zapytaniu', 'Że transakcja jest zagnieżdżona przez savepoint'], 'Numer sesji nie zmienia się w trakcie życia połączenia. Znajdź miejsce, które otworzyło drugie.'),
    62: Q('D', 'Która zasada najlepiej opisuje rolę DAO?', ['Otwiera, zapisuje, zatwierdza i zamyka', 'Zapisuje i samo decyduje, czy cofnąć całość', 'Tworzy pulę dla każdej tabeli', 'Wykonuje SQL na połączeniu, które dostało'], 'Dzięki temu to samo DAO działa w małej i w dużej operacji.'),
    63: Q('A', 'Prosty odczyt listy towarów, jedno zapytanie. Czy potrzebne jest wspólne połączenie z usługi?', ['Nie jest konieczne dla spójności, ale jeden styl ułatwia życie', 'Tak, bo SELECT bez transakcji nie działa', 'Nie, bo odczyt nie używa połączenia', 'Tak, inaczej lista będzie pusta'], 'Jeden sposób pracy z DAO oznacza mniej miejsc na pomyłkę.'),
    64: Q('C', 'Raport: suma i lista z dwóch DAO. Na dwóch połączeniach liczby się nie zgadzają. Dlaczego?', ['Suma jest zawsze zaokrąglana przez bazę', 'Lista jest ograniczona do stu wierszy', 'Każde zapytanie widziało inny moment', 'DAO zamieniły się tabelami'], 'Użyj jednego połączenia i izolacji REPEATABLE READ.'),
    65: Q('B', 'Czy jedno połączenie wystarczy, żeby dwa SELECT widziały ten sam stan na READ COMMITTED?', ['Tak, jedno połączenie zawsze widzi jeden moment', 'Nie, potrzebna jest jeszcze wyższa izolacja', 'Tak, jeśli zapytania są krótkie', 'Nie, SELECT nie może iść dwa razy jednym połączeniem'], 'Na domyślnym poziomie każde zapytanie widzi stan ze swojego początku.'),
    66: Q('D', 'DAO użyło własnego połączenia i zawiodło po zapisie zamówienia. Usługa złapała wyjątek i zrobiła commit. Co jest w bazie?', ['Nic, bo wyjątek cofa obie transakcje', 'Sama pozycja, bez zamówienia', 'Oba zapisy, bo commit je połączył', 'Zamówienie bez pozycji'], 'Tym razem brakuje dziecka, a nie rodzica. Takiego braku klucz obcy nie wykryje.'),
    67: Q('A', 'Jak znaleźć zamówienia bez żadnej pozycji?', ['SELECT … FROM zamowienia z WHERE NOT EXISTS (pozycje dla z.id)', 'SELECT … FROM pozycje WHERE towar = 0', 'SELECT COUNT(*) FROM zamowienia, pozycje', 'DELETE FROM pozycje WHERE zamowienie IS NULL'], 'Uruchamiaj takie sprawdzenie co noc i alarmuj, gdy wynik jest większy od zera.'),
    68: Q('C', 'NOT IN (SELECT zamowienie FROM pozycje), a w kolumnie jest NULL. Co zwróci?', ['Wszystkie zamówienia', 'Tylko zamówienia z NULL', 'Nic', 'Błąd składni'], 'Porównanie z NULL nie daje prawdy, więc żaden wiersz nie przejdzie. NOT EXISTS nie ma tej wady.'),
    69: Q('B', 'Nocne sprawdzenie znalazło 5 sierot z dzisiaj. Która informacja najszybciej wskaże winny kod?', ['Rozmiar tabeli w megabajtach', 'Godzina zapisu i numer prośby w logu', 'Liczba wszystkich klientów', 'Wersja przeglądarki administratora'], 'Kolumna z czasem utworzenia i identyfikator prośby w logach pozwalają odtworzyć operację.'),
    70: Q('D', 'Usługa: if (error) connection.rollback(); return; ale DAO dziennika już zatwierdziło wpis. Jak to naprawić najprościej?', ['Dodać drugi rollback na tym samym połączeniu', 'Usunąć dziennik z bazy raz w tygodniu', 'Wywołać DAO dziennika dwa razy', 'Podać DAO dziennika to samo connection'], 'Jeśli wpis ma mówić o skutku, musi żyć i ginąć razem z nim.'),
    71: Q('A', 'Zapomniane DAO wysyła zapis do bazy przed błędem. A jeśli to samo DAO jest ostatnim krokiem?', ['Błąd rzadko wyjdzie, bo po nim nic już nie zawodzi oprócz commit', 'Rollback wtedy cofnie także drugie połączenie', 'Zapis trafi do pierwszej transakcji', 'Baza odmówi ostatniego kroku'], 'Dlatego test musi psuć także to, co jest po ostatnim zapisie.'),
    72: Q('C', 'Test usługi używa atrapy DAO. Czy wykryje drugie połączenie?', ['Tak, atrapa liczy połączenia sama z siebie', 'Tak, bo atrapa zna prawdziwą bazę', 'Nie, atrapa nie otwiera żadnego', 'Nie, bo atrapy działają tylko z odczytem'], 'Potrzebny jest test z prawdziwą bazą, np. H2 albo PostgreSQL w Testcontainers.'),
    73: Q('B', 'Metoda DAO nazywa się saveInNewTransaction. Czemu to dobra nazwa?', ['Bo długie nazwy przyspieszają kompilację', 'Bo ostrzega, że zapis nie cofnie się razem z resztą', 'Bo baza czyta nazwę i tworzy transakcję', 'Bo pozwala pominąć połączenie w całej usłudze'], 'Czytający usługę od razu wie, że to świadoma decyzja.'),
    74: Q('D', 'Propagation.REQUIRES_NEW w Springu. Ile połączeń trzyma wtedy jeden wątek?', ['Jedno, bo Spring używa tego samego', 'Żadnego, dopóki nie ma commit', 'Tyle, ile jest tabel', 'Dwa: zawieszone i nowe'], 'Przy małej puli wiele takich próśb naraz może się zablokować.'),
    75: Q('A', 'Propagation.NESTED a REQUIRES_NEW: czym się różnią?', ['NESTED używa savepoint na tym samym połączeniu', 'NESTED zawsze otwiera trzy połączenia', 'NESTED działa tylko bez bazy danych', 'Niczym, to dwie nazwy tego samego'], 'NESTED można cofnąć osobno, ale przepada razem z zewnętrzną. Z Hibernate zwykle nie jest obsługiwane.'),
    76: Q('C', 'Własny menedżer z ThreadLocal: usługa B dołącza do A. Kto robi commit?', ['Usługa B, bo kończy się pierwsza', 'Obie, każda swoją połowę', 'Tylko A, która zaczęła', 'Pierwsze DAO, które zapisało wiersz'], 'Wewnętrzna metoda nie wie, co będzie dalej. Zatwierdza ten, kto otworzył.'),
    77: Q('B', 'Co stanie się bez current.remove() w finally, gdy praca rzuci wyjątek?', ['Wątek zostanie zatrzymany przez Javę', 'Następna praca w tym wątku dołączy do martwego połączenia', 'Połączenie samo się otworzy ponownie', 'ThreadLocal wyczyści się po sekundzie'], 'Błąd pojawi się u innego klienta, daleko od przyczyny.'),
    78: Q('D', 'Wątki wirtualne i ThreadLocal z połączeniem. Czy to działa?', ['Nie, wątki wirtualne nie mają ThreadLocal', 'Nie, bo dzielą jedno wspólne ThreadLocal', 'Tak, ale tylko przez pierwsze sto wątków', 'Tak, każdy ma własną wartość'], 'Problemem jest raczej liczba połączeń: tysiące wątków będą czekać na pulę.'),
    79: Q('A', 'Co pokazuje liczba 600 otwarć przy 300 operacjach?', ['Średnio dwa połączenia na operację, więc coś otwiera własne', 'Że baza powtórzyła każdą operację', 'Że każda operacja miała dwa zapisy', 'Że licznik działa podwójnie szybko'], 'Dwa zapisy na jednym połączeniu dałyby nadal 300.'),
    80: Q('C', 'Który koszt drugiego połączenia widać nawet wtedy, gdy nic się nie psuje?', ['Większy rozmiar tabeli', 'Mniej kolumn w wyniku', 'Szybsze wyczerpanie puli', 'Dłuższe nazwy w logach'], 'Każda prośba zajmuje dwa miejsca zamiast jednego.'),
    81: Q('B', 'Metoda usługi otwiera połączenie dwa razy, po kolei, z dwoma commit. Co przy awarii pomiędzy?', ['Oba commit zostaną cofnięte', 'Zostanie pierwsza połowa', 'Druga połowa wykona się po restarcie', 'Baza połączy je przy następnym starcie'], 'Kolejność niczego nie zmienia. Liczy się jedna transakcja.'),
    82: Q('D', 'connection.close() na połączeniu z niezatwierdzonymi zmianami. Na co liczyć?', ['Na pewno nastąpi commit', 'Na pewno nastąpi rollback w każdej bazie', 'Zmiany poczekają na następne połączenie', 'Na nic: JDBC tego nie ustala, więc zakończ transakcję sam'], 'Oracle potrafi wtedy zatwierdzić, a PostgreSQL cofa. HikariCP cofa przed oddaniem do puli.'),
    83: Q('A', 'Klasa OrderService tworzy new ItemDao(source). Lepiej przekazać DAO w konstruktorze. Co to daje dla tego tematu?', ['W teście podstawisz źródło, które liczy otwarcia', 'DAO automatycznie dołączy do transakcji', 'Połączenia nie będą już potrzebne', 'Konstruktor zatwierdzi transakcję'], 'Samo wstrzykiwanie nie naprawi drugiego połączenia, ale pozwala je wykryć.'),
    84: Q('C', 'ArchUnit: jaka reguła pilnuje tej lekcji?', ['Klasy DAO mają mieć najwyżej sto linii', 'Usługi mają nazwy po angielsku', 'Klasy DAO nie wołają getConnection ani commit', 'Każda klasa ma dokładnie jeden test'], 'Reguła w testach przypomina o zasadzie każdemu, kto dopisze nowe DAO.'),
    85: Q('B', 'Zapis do dwóch tabel jednym poleceniem CTE w PostgreSQL. Czy potrzebna jest transakcja?', ['Tak, dwie: po jednej na tabelę', 'Nie, jedno polecenie samo jest niepodzielne', 'Tak, inaczej zapisze się tylko pierwsza', 'Nie, bo CTE nie zapisuje niczego'], 'WITH z INSERT … RETURNING wykona się w całości albo wcale. Czytelność bywa jednak gorsza.'),
    86: Q('D', 'Procedura w bazie zapisuje do dziennika, wołana z twojego połączenia. Co po rollback?', ['Wpis zawsze zostanie, bo zapisała go baza', 'Procedura wykona się jeszcze raz', 'Wpis trafi do innej tabeli', 'Wpis zwykle zniknie, bo to ta sama transakcja'], 'Tak samo działają wyzwalacze. Wyjątkiem są np. transakcje autonomiczne w Oracle.'),
    87: Q('A', 'Co wspólnego mają zapomniane DAO i e-mail wysłany w środku transakcji?', ['Oba skutki są poza zasięgiem rollback', 'Oba spowalniają kompilację', 'Oba wymagają klucza obcego', 'Oba zatwierdzają główną transakcję'], 'Pytaj przy każdym kroku: czy rollback na tym połączeniu to cofnie?'),
    88: Q('C', 'Kolega dodał ON DELETE CASCADE, żeby pozbyć się sierot po rollback. Czy to zadziała?', ['Tak, rollback to też DELETE', 'Tak, jeśli dodać go w obu tabelach', 'Nie, rollback nie uruchamia kaskady', 'Nie, bo kaskada kasuje rodziców'], 'Kaskada działa przy poleceniu DELETE. Tu trzeba naprawić połączenie.'),
    89: Q('B', 'Klucz obcy DEFERRABLE INITIALLY DEFERRED. Co zmienia?', ['Wyłącza sprawdzanie na zawsze', 'Sprawdza rodzica dopiero przy commit', 'Łączy dwa połączenia w jedną transakcję', 'Usuwa sieroty co noc'], 'Pozwala zapisać dziecko przed rodzicem w jednej transakcji. Drugiego połączenia nie naprawi.'),
    90: Q('D', 'Usługa A z bazy sklepu i usługa B z bazy magazynu, każda w osobnym programie. Jak zachować spójność?', ['Przesłać Connection przez sieć w JSON', 'Zrobić dwa commit w tej samej sekundzie', 'Dać obu programom to samo hasło', 'Zapisać zdarzenie razem ze zmianą i dostarczyć je potem'], 'Połączenia nie da się przesłać. Pomagają outbox, powtórki i kroki odwrotne.'),
    91: Q('A', 'Widzisz w DAO: if (connection == null) connection = source.getConnection();. Czemu to ryzykowne?', ['Zapomniany parametr po cichu da osobną transakcję', 'Kompilator usunie ten warunek', 'Połączenie nigdy nie jest null', 'DAO nie może używać if'], 'Lepiej od razu rzucić wyjątek. Cichy ratunek ukrywa błąd wołającego.'),
    92: Q('C', 'Który opis poprawnego przebiegu jest właściwy?', ['Każde DAO: otwórz, zapisz, zatwierdź, zamknij', 'Usługa: zatwierdź, otwórz, zapisz', 'Usługa: otwórz, zacznij, wołaj DAO, zakończ, zamknij', 'DAO: zacznij, usługa: zapisz, baza: zamknij'], 'Początek i koniec są w jednym miejscu, a DAO są pośrodku.'),
    93: Q('B', 'Dlaczego błąd z drugim połączeniem bywa niezauważony miesiącami?', ['Bo baza ukrywa go przed administratorem', 'Bo szkodzi tylko przy awarii w środku, i to bez wyjątku', 'Bo objawy są tylko na komputerze programisty', 'Bo logi usuwają się co godzinę'], 'Gdy wszystko się udaje, oba zapisy są w bazie i wygląda to dobrze.'),
    94: Q('D', 'Debugger zatrzymany po zapisie zamówienia. Patrzysz w DBeaver i nie widzisz wiersza. Czy to błąd?', ['Tak, INSERT na pewno się nie wykonał', 'Tak, DBeaver łączy się ze złą bazą', 'Tak, tabela jest uszkodzona', 'Nie, transakcja nie jest jeszcze zatwierdzona'], 'DBeaver to osobne połączenie. Jeśli wiersz widać od razu, to właśnie wtedy transakcji brakuje.'),
    95: Q('A', 'Ten sam test w debuggerze: wiersz pozycji widać w DBeaver przed końcem operacji. Co to mówi?', ['Został zatwierdzony za wcześnie', 'Wszystko działa, jak powinno', 'DBeaver czyta pamięć programu', 'Debugger wykonał commit za ciebie'], 'To szybki sposób na wskazanie DAO z własnym połączeniem.'),
    96: Q('C', 'Czy metoda DAO z parametrem Connection może sama zrobić savepoint?', ['Nie, savepoint wymaga nowego połączenia', 'Nie, bo zamyka on transakcję usługi', 'Tak, jeśli po błędzie cofnie tylko do niego', 'Tak, ale musi potem zrobić commit'], 'Np. przy próbie zapisu, która może zawieść. Reszta transakcji zostaje nietknięta.'),
    97: Q('B', 'Co sprawdzić najpierw po dopisaniu nowego DAO do operacji?', ['Czy ma więcej metod niż inne DAO', 'Czy dostaje to samo połączenie i czy test z awarią przechodzi', 'Czy nazwa tabeli jest krótka', 'Czy zatwierdza swoje zmiany na końcu'], 'Nowy krok to najczęstsza chwila, w której ten błąd wraca.'),
    98: Q('D', 'Usługa zwraca DAO otwarte połączenie „na później”. Co grozi?', ['Nic, połączenia nie mają limitu', 'DAO zapomni, do której bazy pisze', 'Baza zmieni hasło', 'Nikt go nie zamknie i pula się skończy'], 'Połączenie nie powinno przeżyć operacji. Trzymaj je w jednym bloku try.'),
    99: Q('A', 'Która lista zawiera same bezpieczne nawyki?', ['Jedno połączenie na operację, test awarii, klucze obce', 'Połączenie w każdym DAO, commit po każdym zapisie, brak testów', 'Jedno połączenie na program, brak limitów czasu, brak kluczy', 'Osobny wątek na każdy zapis, wspólne pole static, brak logów'], 'Każdy z tych nawyków łapie inną część problemu: przyczynę, regresję i skutek.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Każde DAO powinno mieć własne połączenie, bo wtedy nie przeszkadza innym', 'rollback cofa wszystko, co zrobiła metoda, niezależnie od liczby połączeń', 'Jedna operacja to jedno połączenie, które otwiera i zamyka usługa', 'Klucze obce zastępują transakcje w dobrze zaprojektowanej bazie'], 'Wyjątki od tej zasady mają być świadome i nazwane.'),
  },
  grafiki: [
    { plik: 'q-dwa', pytania: [1, 2, 5, 14], svg: ['przeplyw', { title: 'rollback działa tylko u siebie',
      alt: 'Usługa ma połączenie pierwsze, a DAO otworzyło drugie. Rollback na pierwszym nie dotyka zapisu zatwierdzonego na drugim.',
      steps: [{ code: 'połączenie 1', lines: ['zamówienie,', 'rollback: znika'], tone: 'net' }, { code: 'połączenie 2', lines: ['pozycja,', 'już zatwierdzona'], tone: 'host' }, { code: 'w bazie', lines: ['pozycja bez', 'zamówienia'], tone: 'no' }], note: 'Dla bazy to dwie obce sobie transakcje.' }] },
    { plik: 'q-self', pytania: [12, 39, 41], svg: ['tabele', { title: 'Program czeka na samego siebie',
      alt: 'Połączenie pierwsze blokuje wiersz i czeka na koniec metody. Połączenie drugie, w tej metodzie, czeka na wiersz. Baza widzi tylko jedno czekanie.',
      tables: [{ name: 'jeden wątek, dwa połączenia', cols: ['kto', 'co trzyma', 'na co czeka'], rows: [['połączenie 1 (usługa)', 'wiersz', 'koniec metody DAO (w Javie)'], ['połączenie 2 (DAO)', 'nic', 'wiersz (w bazie)']], cell: { '0,1': 'host', '0,2': 'no', '1,2': 'no' } }], note: 'Baza nie widzi koła. Przerywa je dopiero limit czasu.' }] },
    { plik: 'q-watek', pytania: [8, 25, 26, 54], svg: ['tabele', { title: 'Połączenie przypięte do wątku',
      alt: 'JdbcTemplate w tym samym wątku dostaje połączenie transakcji. Ręczne getConnection i nowy wątek dostają inne, poza transakcją.',
      tables: [{ name: 'metoda z @Transactional', cols: ['kto prosi', 'co dostaje', 'rollback cofnie?'], rows: [['JdbcTemplate, ten sam wątek', 'połączenie transakcji', 'tak'], ['dataSource.getConnection()', 'nowe', 'nie'], ['nowy wątek, @Async', 'nowe', 'nie']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no' } }], note: 'Spring pamięta połączenie w wątku, więc DAO nie potrzebuje parametru.' }] },
    { plik: 'q-sieroty', pytania: [7, 16, 35, 67], svg: ['tabele', { title: 'Dwa rodzaje braków',
      alt: 'Pozycja numer 9 nie ma zamówienia, więc jest sierotą. Zamówienie 2 nie ma żadnej pozycji, a tego klucz obcy nie wykryje.',
      tables: [{ name: 'zamowienia', cols: ['id', 'uwaga'], rows: [['1', 'ma pozycję'], ['2', 'bez pozycji']], cell: { '1,1': 'host' } }, { name: 'pozycje', cols: ['zamowienie', 'uwaga'], rows: [['1', 'w porządku'], ['9', 'nie ma takiego']], cell: { '1,1': 'no' } }], arrow: false, note: 'Obu szukaj przez NOT EXISTS, z dwóch stron.' }] },
    { plik: 'q-kto', pytania: [23, 62, 76, 92], svg: ['tabele', { title: 'Kto co robi z połączeniem?',
      alt: 'Usługa otwiera, zaczyna, zatwierdza lub cofa i zamyka połączenie. DAO tylko wykonuje na nim SQL.',
      tables: [{ name: 'jedna operacja', cols: ['czynność', 'usługa', 'DAO'], rows: [['getConnection', 'tak', 'nie'], ['SQL', 'nie', 'tak'], ['commit, rollback', 'tak', 'nie'], ['close', 'tak', 'nie']], cell: { '0,1': 'ok', '1,2': 'ok', '2,1': 'ok', '3,1': 'ok' } }], note: 'Kto otworzył, ten kończy i zamyka.' }] },
  ],
};
