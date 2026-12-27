// 10/19 Unit of Work: klasa z transakcja (wyjatki, po commit, tylko odczyt, zagniezdzenie) i wlasciwy wzorzec: sledzenie zmian obiektow jak w Hibernate
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const CON = 'java.util.concurrent.';
const UOW = `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

interface VoidWork {
    void run(Connection connection) throws SQLException;
}

static class UnitOfWork {
    final String url;

    UnitOfWork(String url) {
        this.url = url;
    }

    <T> T execute(Work<T> work) {
        try (Connection connection = DriverManager.getConnection(url)) {
            connection.setAutoCommit(false);
            try {
                T result = work.run(connection);
                connection.commit();
                return result;
            } catch (Throwable error) { // także Error, np. z asercji
                try {
                    connection.rollback();
                } catch (SQLException rollbackError) {
                    error.addSuppressed(rollbackError); // pierwsza przyczyna zostaje najważniejsza
                }
                throw error;
            }
        } catch (SQLException e) {
            throw new DataException("transakcja", e); // wyjątki z regułami przechodzą bez opakowania
        }
    }

    void run(VoidWork work) { // inna nazwa, żeby kompilator nie musiał zgadywać
        execute(connection -> {
            work.run(connection);
            return null;
        });
    }
}

static UnitOfWork createShop(String name) {
    UnitOfWork unit = new UnitOfWork("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    unit.run(connection -> {
        Main.run(connection, "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, sztuk INT, wersja INT DEFAULT 1)");
        Main.run(connection, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, towar INT REFERENCES towary, sztuk INT)");
        Main.run(connection, "INSERT INTO towary (id, nazwa, cena, sztuk) VALUES (1, 'kubek', 20, 10), (2, 'lampa', 90, 5)");
    });
    return unit;
}

static int placeOrder(Connection connection, int productId, int quantity) {
    if (Main.run(connection, "UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?", quantity, productId, quantity) == 0)
        throw new IllegalStateException("za mało sztuk");
    return insertKey(connection, "INSERT INTO zamowienia (towar, sztuk) VALUES (?, ?)", productId, quantity);
}

static String state(UnitOfWork unit) {
    return unit.execute(connection -> "zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", kubków " + number(connection, "SELECT sztuk FROM towary WHERE id = 1"));
}

`;
const SESSION = `static class Product {
    final int id;
    String name;
    int price;

    Product(int id, String name, int price) {
        this.id = id;
        this.name = name;
        this.price = price;
    }

    String snapshot() {
        return name + "|" + price;
    }
}

static class Session {
    private final Connection connection;
    private final Map<Integer, Product> known = new LinkedHashMap<>();   // jeden obiekt na wiersz
    private final Map<Integer, String> loaded = new HashMap<>();         // jak wyglądał po wczytaniu
    private final Set<Integer> removed = new LinkedHashSet<>();
    int queries, statements;

    Session(Connection connection) {
        this.connection = connection;
    }

    Product find(int id) {
        if (known.containsKey(id)) return known.get(id); // bez pytania bazy
        queries++;
        List<Product> rows = query(connection, "SELECT id, nazwa, cena FROM towary WHERE id = ?", row -> new Product(row.getInt(1), row.getString(2), row.getInt(3)), id);
        if (rows.isEmpty()) return null;
        Product product = rows.getFirst();
        known.put(id, product);
        loaded.put(id, product.snapshot());
        return product;
    }

    void add(Product product) {
        known.put(product.id, product); // nie ma go w loaded, więc jest nowy
    }

    void remove(Product product) {
        known.remove(product.id);
        if (loaded.remove(product.id) != null) removed.add(product.id);
    }

    void flush() { // wysyła tylko to, co się zmieniło
        for (Product product : known.values()) {
            String before = loaded.get(product.id);
            if (before == null) execute("INSERT INTO towary (id, nazwa, cena, sztuk) VALUES (?, ?, ?, 0)", product.id, product.name, product.price);
            else if (!before.equals(product.snapshot())) execute("UPDATE towary SET nazwa = ?, cena = ? WHERE id = ?", product.name, product.price, product.id);
            loaded.put(product.id, product.snapshot());
        }
        for (int id : removed) execute("DELETE FROM towary WHERE id = ?", id);
        removed.clear();
    }

    private void execute(String sql, Object... values) {
        statements++;
        Main.run(connection, sql, values);
    }
}

`;
const ST = ['java.util.HashMap', 'java.util.Set', 'java.util.LinkedHashSet'];
const B = QUERY + UOW;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...importy]);
const S_ = (body, extra = '', importy = []) => X(body, B + SESSION + extra, [...ST, ...importy]);
const UNIT = `interface Work<T> {
    T run(List<String> log);
}
record Unit(List<String> log) {
    <T> T execute(Work<T> work) {
        try {
            T result = work.run(log);
            log.add("commit");
            return result;
        } catch (RuntimeException e) {
            log.add("rollback");
            throw e;
        }
    }
}
Unit unit = new Unit(new ArrayList<>());
`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Unit of Work to „jednostka pracy”: wszystko, co ma się udać razem. Zbudujesz klasę, która pilnuje transakcji za ciebie. Potem dodasz jej pamięć o zmienionych obiektach. Tak działa Hibernate.' },
    { naglowek: 'Czym jest Unit of Work', nowyNaglowek: 'Dwa znaczenia tej nazwy', tekst: '1. **Prostsze:** klasa, która otwiera transakcję, wykonuje twój kod i kończy przez `commit` albo `rollback`.\n2. **Pełny wzorzec:** pamięta też, które obiekty wczytano, zmieniono, dodano i usunięto. Na końcu sama wysyła potrzebne polecenia SQL.\n\nW projektach z JDBC spotkasz pierwsze, w Hibernate drugie.' },
    { naglowek: 'Unit of Work jak pralka automatyczna', nowyNaglowek: 'Jak lista zakupów', tekst: 'Nie biegniesz do sklepu po każdą rzecz osobno. Dopisujesz na kartkę, coś skreślasz, coś poprawiasz. Do sklepu idziesz raz, z gotową listą. Unit of Work prowadzi taką listę zmian dla bazy.' },
    { naglowek: 'Boilerplate wydzielony z każdej metody Service', nowyNaglowek: 'Kto o czym pamięta', tekst: 'Usługa mówi, co zrobić. Reszta jest w jednej klasie:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Jedna jednostka pracy',
      alt: 'Unit of Work otwiera transakcję, wykonuje kod usługi, a na końcu zatwierdza albo cofa. Dopiero po zatwierdzeniu idą wiadomości.',
      steps: [{ code: 'początek', lines: ['połączenie,', 'autocommit off'], tone: 'net' }, { code: 'twój kod', lines: ['DAO, reguły,', 'zmiany'], tone: 'ok' }, { code: 'koniec', lines: ['commit albo', 'rollback'], tone: 'net' }, { code: 'po commit', lines: ['e-mail,', 'powiadomienie'], tone: 'host' }], note: 'Usługa pisze tylko zielony krok.' }] } },
    { naglowek: 'Funkcyjny interfejs SqlWork<T>', nowyNaglowek: 'Praktyka: praca jako lambda', tekst: 'Typ `T` to wynik pracy: numer, lista, rekord. Lambda może rzucić `SQLException`:', kod: `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

int orderId = unit.execute(connection -> orders.insert(connection, order));
String name = unit.execute(connection -> products.nameOf(connection, 7));` },
    { naglowek: 'Generyczna klasa UnitOfWork', nowyNaglowek: 'Praktyka: klasa z transakcją', tekst: 'Wyjątek z regułą, np. „za mało sztuk”, przechodzi bez opakowania. Usługa może go złapać po nazwie:', kod: `<T> T execute(Work<T> work) {
    try (Connection connection = source.getConnection()) {
        connection.setAutoCommit(false);
        try {
            T result = work.run(connection);
            connection.commit();
            return result;
        } catch (Throwable error) {
            try { connection.rollback(); }
            catch (SQLException e) { error.addSuppressed(e); }
            throw error;
        }
    } catch (SQLException e) {
        throw new DataException("transakcja", e);
    }
}` },
    { naglowek: 'Service korzystający z UnitOfWork', nowyNaglowek: 'Pamięć o obiektach', tekst: 'Pełny Unit of Work zapamiętuje wygląd obiektu po wczytaniu. Na końcu porównuje i wysyła tylko różnice:', kod: `Product mug = session.find(1);      // SELECT
mug.price = 25;                     // zwykła zmiana w Javie
mug.price = 27;
session.find(1);                    // ten sam obiekt, bez SELECT
session.flush();                    // jeden UPDATE z ceną 27` },
    { naglowek: 'Ta sama semantyka, tylko wydzielona', nowyNaglowek: 'Co wyśle do bazy', tekst: 'Wysłanie listy zmian nazywa się `flush`. To jeszcze nie `commit`:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Co zrobi flush?',
      alt: 'Obiekt wczytany i niezmieniony nie wywoła polecenia. Zmieniony da UPDATE, nowy INSERT, a usunięty DELETE.',
      tables: [{ name: 'stan obiektu', cols: ['co zrobiono w Javie', 'polecenie'], rows: [['tylko wczytany', 'żadne'], ['wczytany i zmieniony trzy razy', 'jeden UPDATE'], ['dodany', 'INSERT'], ['dodany i od razu usunięty', 'żadne'], ['wczytany i usunięty', 'DELETE']], cell: { '0,1': 'ok', '1,1': 'net', '2,1': 'net', '3,1': 'ok', '4,1': 'host' } }], note: 'Po flush nadal można zrobić rollback.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: `TransactionTemplate.execute(…)` to pierwsze znaczenie, gotowe.\n- Hibernate: `EntityManager` to drugie. Zmieniasz pole, a `UPDATE` pojawia się sam.\n- .NET: `DbContext` i `SaveChanges()`.\n- Rekrutacja: „co to jest dirty checking?”.' },
    { naglowek: 'Pułapka: efekty uboczne spoza bazy danych w lambdzie', nowyNaglowek: 'Pułapki', tekst: '- E-mail w lambdzie: nie cofnie się i pójdzie drugi raz przy powtórce.\n- Dwa `execute` po kolei to dwie transakcje.\n- `execute` w środku `execute` bierze drugie połączenie.\n- Opakowanie każdego wyjątku w `RuntimeException`: usługa nie odróżni odmowy od awarii.\n- `rollback` nie cofa pól w obiektach Javy. Wyrzuć je i wczytaj od nowa.\n- Jedna sesja na cały program: rośnie i miesza klientów.' },
    { naglowek: 'Wysyłka e-maila wewnątrz transakcyjnej lambdy', nowyNaglowek: 'Źle: skutek w środku', tekst: 'Zapis się nie uda, a klient już ma potwierdzenie:', kod: `unit.execute(connection -> {
    mail.send(client, "Dziękujemy za zakup");      // już poszło
    return orders.insert(connection, order);       // tu wyjątek i rollback
});` },
    { naglowek: 'Poprawka: efekt uboczny PO potwierdzonym commit', nowyNaglowek: 'Dobrze: skutek po commit', tekst: 'Najprościej za wywołaniem. Gdy skutków jest wiele, zbieraj je w środku i uruchom po zatwierdzeniu:', kod: `int orderId = unit.execute(connection -> orders.insert(connection, order));
mail.send(client, "Zamówienie " + orderId);        // commit już był` },
    { naglowek: 'Katalog: SqlWork<T> i UnitOfWork', nowyNaglowek: 'Ściąga', kod: `execute(work)         praca z wynikiem, wyjątek = rollback
run(work)             praca bez wyniku
afterCommit(action)   wykonaj dopiero po zatwierdzeniu
find(id)              ten sam wiersz = ten sam obiekt
flush()               wyślij zebrane zmiany, bez zatwierdzania
commit()              zatwierdź w bazie`, tekst: 'Nazwy z tej lekcji:' },
    { naglowek: 'Kiedy warto wydzielić Unit of Work', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Dwie operacje z transakcją lub więcej: wydziel klasę z `execute`.\n- Projekt ze Springiem: użyj `@Transactional` lub `TransactionTemplate`, nie pisz własnej.\n- Wiele powiązanych obiektów do zmiany: Hibernate zamiast własnego śledzenia.\n- Zmiana tysięcy wierszy: jeden `UPDATE`, bez wczytywania obiektów.' },
    { naglowek: 'Podsumowanie', tekst: 'Unit of Work zbiera zmiany, które mają sens razem, i zatwierdza je raz. Prosta wersja pilnuje transakcji. Pełna pamięta obiekty i sama układa `INSERT`, `UPDATE` i `DELETE`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Policz towary przez execute. Wynik ma typ Long.', hint: 'Lambda oddaje wynik zapytania.', solution: X(`UnitOfWork unit = createShop("z1");
long count = unit.execute(connection -> number(connection, "SELECT COUNT(*) FROM towary"));
System.out.println("towarów " + count); // 2`) },
    2: { prompt: 'Złóż zamówienie przez execute i odbierz jego numer.', hint: 'placeOrder oddaje int.', solution: X(`UnitOfWork unit = createShop("z2");
int orderId = unit.execute(connection -> placeOrder(connection, 1, 3));
System.out.println("zamówienie " + orderId + "; " + state(unit)); // kubków 7`) },
    3: { prompt: 'Rzuć wyjątek po udanym zapisie. Sprawdź, że nic nie zostało.', hint: 'Wyjątek w lambdzie to rollback.', solution: X(`UnitOfWork unit = createShop("z3");
try {
    unit.run(connection -> {
        placeOrder(connection, 1, 3);
        throw new IllegalStateException("płatność odrzucona");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + "; " + state(unit)); // zamówień 0, kubków 10
}`) },
    4: { prompt: 'Jedną metodą execute pobierz raz tekst, raz listę, a raz rekord.', hint: 'Kompilator sam ustali T.', solution: X(`UnitOfWork unit = createShop("z4");
String name = unit.execute(connection -> query(connection, "SELECT nazwa FROM towary WHERE id = 2", row -> row.getString(1)).getFirst());
List<Integer> prices = unit.execute(connection -> query(connection, "SELECT cena FROM towary ORDER BY cena", row -> row.getInt(1)));
Stock stock = unit.execute(connection -> new Stock(1, (int) number(connection, "SELECT sztuk FROM towary WHERE id = 1")));
System.out.println(name + " " + prices + " " + stock);`, B + `record Stock(int productId, int quantity) {
}

`) },
    5: { prompt: 'Dodaj metodę run dla pracy bez wyniku, żeby nie pisać return null.', hint: 'Osobny interfejs z void.', solution: X(`UnitOfWork unit = createShop("z5");
unit.run(connection -> {
    Main.run(connection, "UPDATE towary SET cena = cena + 5");
    Main.run(connection, "DELETE FROM towary WHERE cena > 90");
});
System.out.println(unit.<List<String>>execute(connection -> query(connection, "SELECT nazwa || ' ' || cena FROM towary", row -> row.getString(1)))); // [kubek 25]`) },
    6: { prompt: 'Odróżnij odmowę od awarii bazy po typie wyjątku.', hint: 'Reguła przechodzi bez zmian, SQLException jest opakowany.', solution: X(`UnitOfWork unit = createShop("z6");
VoidWork refusal = connection -> placeOrder(connection, 1, 999);
VoidWork failure = connection -> connection.createStatement().execute("SELECT * FROM nie_ma");
for (VoidWork work : List.of(refusal, failure)) {
    try {
        unit.run(work);
    } catch (IllegalStateException e) {
        System.out.println("odmowa: " + e.getMessage());
    } catch (DataException e) {
        System.out.println("awaria, przyczyna: " + e.getCause().getClass().getSimpleName());
    }
}`) },
    7: { prompt: 'Spraw, by rollback też zawiódł. Pierwszy wyjątek ma zostać najważniejszy.', hint: 'Zamknij połączenie w lambdzie.', solution: X(`UnitOfWork unit = createShop("z7");
try {
    unit.run(connection -> {
        connection.close();
        throw new IllegalStateException("prawdziwa przyczyna");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", dołączonych " + e.getSuppressed().length); // 1
}`) },
    8: { prompt: 'Sprawdź, że AssertionError też cofa zmiany.', hint: 'catch (Throwable).', solution: X(`UnitOfWork unit = createShop("z8");
try {
    unit.run(connection -> {
        placeOrder(connection, 1, 3);
        throw new AssertionError("test nie przeszedł");
    });
} catch (AssertionError e) {
    System.out.println(state(unit)); // zamówień 0, kubków 10
}`) },
    9: { prompt: 'Zrób dwa execute po kolei, drugie z błędem. Co zostało z pierwszego?', hint: 'To dwie transakcje.', solution: X(`UnitOfWork unit = createShop("z9");
unit.run(connection -> placeOrder(connection, 1, 2));
try {
    unit.run(connection -> placeOrder(connection, 1, 999));
} catch (IllegalStateException e) {
    System.out.println("pierwsza została: " + state(unit)); // zamówień 1, kubków 8
}`) },
    10: { prompt: 'Użyj jednego Unit of Work w trzech usługach.', hint: 'Podaj go w konstruktorze.', solution: X(`UnitOfWork unit = createShop("z10");
int orderId = new OrderService(unit).place(1, 4);
new StockService(unit).restock(1, 10);
System.out.println("zamówienie " + orderId + ", raport: " + new ReportService(unit).orders() + "; " + state(unit)); // kubków 16`, B + `record OrderService(UnitOfWork unit) {
    int place(int productId, int quantity) {
        return unit.execute(connection -> placeOrder(connection, productId, quantity));
    }
}

record StockService(UnitOfWork unit) {
    void restock(int productId, int quantity) {
        unit.run(connection -> Main.run(connection, "UPDATE towary SET sztuk = sztuk + ? WHERE id = ?", quantity, productId));
    }
}

record ReportService(UnitOfWork unit) {
    long orders() {
        return unit.execute(connection -> number(connection, "SELECT COUNT(*) FROM zamowienia"));
    }
}

`) },
    11: { prompt: 'Zbieraj w trakcie pracy czynności, które mają się wykonać po commit.', hint: 'Lista Runnable uruchomiona po execute.', solution: X(`UnitOfWork unit = createShop("z11");
for (int quantity : new int[]{2, 999}) {
    try {
        withAfterCommit(unit, (connection, afterCommit) -> {
            afterCommit.add(() -> System.out.println("e-mail: kupiono " + quantity));
            placeOrder(connection, 1, quantity);
        });
    } catch (IllegalStateException e) {
        System.out.println("bez e-maila: " + e.getMessage());
    }
}`, B + `interface HookedWork {
    void run(Connection connection, List<Runnable> afterCommit) throws SQLException;
}

static void withAfterCommit(UnitOfWork unit, HookedWork work) {
    List<Runnable> afterCommit = new ArrayList<>();
    unit.run(connection -> work.run(connection, afterCommit));
    afterCommit.forEach(Runnable::run); // tu docieramy tylko po zatwierdzeniu
}

`) },
    12: { prompt: 'Jedna czynność po commit zawodzi. Pozostałe mają się wykonać, a zamówienie zostać.', hint: 'try wokół każdej czynności.', solution: X(`UnitOfWork unit = createShop("z12");
List<Runnable> afterCommit = new ArrayList<>();
unit.run(connection -> {
    placeOrder(connection, 1, 2);
    afterCommit.add(() -> {
        throw new IllegalStateException("serwer poczty nie odpowiada");
    });
    afterCommit.add(() -> System.out.println("powiadomienie wysłane"));
});
for (Runnable action : afterCommit) {
    try {
        action.run();
    } catch (RuntimeException e) {
        System.out.println("do ponowienia: " + e.getMessage()); // dla klienta to nadal udany zakup
    }
}
System.out.println(state(unit)); // zamówień 1`) },
    13: { prompt: 'Dodaj metodę read tylko do odczytu. Przypadkowy zapis ma nie zostać.', hint: 'Zakończ ją zawsze przez rollback. H2 traktuje setReadOnly jako wskazówkę.', solution: X(`UnitOfWork unit = createShop("z13");
long changed = read(unit, connection -> (long) Main.run(connection, "DELETE FROM towary WHERE id = 2")); // H2 na to pozwoli
System.out.println("usunięto " + changed + ", a w bazie nadal " + read(unit, connection -> number(connection, "SELECT COUNT(*) FROM towary"))); // 1, 2`, B + `static <T> T read(UnitOfWork unit, Work<T> work) {
    try (Connection connection = DriverManager.getConnection(unit.url)) {
        connection.setReadOnly(true); // PostgreSQL odrzuci zapis, H2 nie
        connection.setAutoCommit(false);
        try {
            return work.run(connection);
        } finally {
            connection.rollback(); // nic tu nie ma prawa zostać
        }
    } catch (SQLException e) {
        throw new DataException("odczyt", e);
    }
}

`) },
    14: { prompt: 'Nazwij każdą jednostkę pracy i zapisz jej czas oraz wynik, także po błędzie.', hint: 'finally i zmienna z wynikiem.', solution: X(`UnitOfWork unit = createShop("z14");
named(unit, "zakup", connection -> placeOrder(connection, 1, 2));
try {
    named(unit, "za duży zakup", connection -> placeOrder(connection, 1, 999));
} catch (IllegalStateException e) {
    // wynik jest już w logu
}`, B + `static <T> T named(UnitOfWork unit, String name, Work<T> work) {
    long start = System.nanoTime();
    String result = "cofnięto";
    try {
        T value = unit.execute(work);
        result = "zatwierdzono";
        return value;
    } finally {
        long time = (System.nanoTime() - start) / 1_000_000;
        System.out.println(name + ": " + result + (time > 1000 ? ", WOLNO" : ", czas w normie"));
    }
}

`) },
    15: { prompt: 'Wykryj execute w środku execute i od razu to zgłoś.', hint: 'ThreadLocal<Boolean>.', solution: X(`UnitOfWork unit = createShop("z15");
try {
    guarded(unit, outer -> guarded(unit, inner -> placeOrder(inner, 1, 1)));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // zamiast cichego drugiego połączenia
}
System.out.println("potem działa: " + guarded(unit, connection -> placeOrder(connection, 1, 1)));`, B + `static final ThreadLocal<Boolean> ACTIVE = new ThreadLocal<>();

static <T> T guarded(UnitOfWork unit, Work<T> work) {
    if (ACTIVE.get() != null) throw new IllegalStateException("praca już trwa, przekaż jej połączenie");
    ACTIVE.set(true);
    try {
        return unit.execute(work);
    } finally {
        ACTIVE.remove();
    }
}

`) },
    16: { prompt: 'Zrób krok nieobowiązkowy: jego błąd cofa tylko jego zmiany.', hint: 'Savepoint.', solution: X(`UnitOfWork unit = createShop("z16");
unit.run(connection -> {
    placeOrder(connection, 1, 2);
    boolean gift = optional(connection, inner -> placeOrder(inner, 2, 999));
    System.out.println("gratis: " + gift);
});
System.out.println(state(unit)); // zamówień 1`, B + `static boolean optional(Connection connection, VoidWork work) throws SQLException {
    Savepoint before = connection.setSavepoint();
    try {
        work.run(connection);
        connection.releaseSavepoint(before);
        return true;
    } catch (RuntimeException e) {
        connection.rollback(before);
        return false;
    }
}

`) },
    17: { prompt: 'Opakuj Unit of Work w powtarzanie po konflikcie. Policz, ile razy ruszyła lambda.', hint: 'Powtarzaj tylko kod 40001.', solution: X(`UnitOfWork unit = createShop("z17");
int[] calls = {0};
int orderId = retry(unit, 3, connection -> {
    int id = placeOrder(connection, 1, 2);
    if (++calls[0] == 1) throw new SQLException("symulowany konflikt", "40001");
    return id;
});
System.out.println("lambda ruszyła " + calls[0] + " razy; " + state(unit)); // 2, ale jedno zamówienie`, B + `static <T> T retry(UnitOfWork unit, int limit, Work<T> work) {
    for (int attempt = 1; ; attempt++) {
        try {
            return unit.execute(work); // nowe połączenie i nowa transakcja
        } catch (DataException e) {
            if (attempt == limit || !(e.getCause() instanceof SQLException cause) || !"40001".equals(cause.getSQLState())) throw e;
        }
    }
}

`) },
    18: { prompt: 'Zaimportuj 1000 towarów porcjami po 100, każda w osobnej jednostce. Jedna porcja ma błąd.', hint: 'Podwójny numer w jednej porcji.', solution: X(`UnitOfWork unit = createShop("z18");
List<Integer> ids = new ArrayList<>();
for (int i = 0; i < 1000; i++) ids.add(100 + i);
ids.set(450, 100); // powtórzony numer
List<Integer> failed = new ArrayList<>();
for (int start = 0; start < ids.size(); start += 100) {
    List<Integer> part = ids.subList(start, start + 100);
    try {
        unit.run(connection -> {
            try (PreparedStatement insert = connection.prepareStatement("INSERT INTO towary (id, nazwa, cena, sztuk) VALUES (?, 'import', 1, 1)")) {
                for (int id : part) {
                    insert.setInt(1, id);
                    insert.addBatch();
                }
                insert.executeBatch();
            }
        });
    } catch (DataException e) {
        failed.add(start / 100);
    }
}
System.out.println("złe porcje " + failed + ", zapisano " + unit.<Long>execute(connection -> number(connection, "SELECT COUNT(*) FROM towary WHERE nazwa = 'import'"))); // [4], 900`) },
    19: { prompt: 'Przetestuj usługę bez bazy: podstaw Unit of Work, który tylko notuje.', hint: 'Wydziel interfejs z metodą execute.', solution: X(`List<String> log = new ArrayList<>();
Transactions fake = new Transactions() {
    public <T> T execute(Work<T> work) {
        log.add("początek");
        try {
            T result = work.run(null); // ta usługa nie używa tu połączenia
            log.add("commit");
            return result;
        } catch (SQLException e) {
            throw new DataException("atrapa", e);
        } catch (RuntimeException e) {
            log.add("rollback");
            throw e;
        }
    }
};
System.out.println(new PriceService(fake).check(20));
try {
    new PriceService(fake).check(-1);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
System.out.println(log);`, B + `interface Transactions {
    <T> T execute(Work<T> work);
}

record PriceService(Transactions transactions) {
    String check(int price) {
        return transactions.execute(connection -> {
            if (price < 0) throw new IllegalArgumentException("ujemna cena");
            return "cena poprawna";
        });
    }
}

`) },
    20: { prompt: 'Uruchom 40 zamówień po 1 sztuce w 4 wątkach na jednym obiekcie UnitOfWork. Mamy 10 kubków.', hint: 'Klasa nie ma pól ze stanem, więc można ją dzielić.', solution: X(`UnitOfWork unit = createShop("z20");
AtomicInteger refused = new AtomicInteger();
try (var threads = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 40; i++) threads.submit(() -> {
        try {
            unit.run(connection -> placeOrder(connection, 1, 1));
        } catch (IllegalStateException e) {
            refused.incrementAndGet();
        }
    });
}
System.out.println(state(unit) + ", odmów " + refused); // 10, 0, 30`, B, [CON + 'Executors', CON + 'atomic.AtomicInteger']) },
    21: { prompt: 'Wczytaj ten sam towar dwa razy przez Session. Sprawdź, czy to jeden obiekt i ile było zapytań.', hint: 'Mapa numer → obiekt (identity map).', solution: S_(`UnitOfWork unit = createShop("z21");
unit.run(connection -> {
    Session session = new Session(connection);
    Product first = session.find(1), second = session.find(1);
    System.out.println("ten sam obiekt: " + (first == second) + ", zapytań " + session.queries); // true, 1
});`) },
    22: { prompt: 'Zmień cenę trzy razy i zrób flush. Ile UPDATE wysłano? Ile, gdy nic nie zmienisz?', hint: 'Porównanie z wyglądem po wczytaniu.', solution: S_(`UnitOfWork unit = createShop("z22");
unit.run(connection -> {
    Session session = new Session(connection);
    Product mug = session.find(1);
    session.find(2); // tylko wczytany
    for (int price : new int[]{25, 26, 27}) mug.price = price;
    session.flush();
    System.out.println("poleceń " + session.statements + ", cena w bazie " + number(connection, "SELECT cena FROM towary WHERE id = 1")); // 1, 27
    session.flush();
    System.out.println("po drugim flush nadal " + session.statements); // 1
});`) },
    23: { prompt: 'Dodaj towar, usuń inny, a trzeci dodaj i od razu usuń. Ile poleceń pójdzie?', hint: 'Dodany i usunięty znika z listy.', solution: S_(`UnitOfWork unit = createShop("z23");
unit.run(connection -> {
    Session session = new Session(connection);
    session.add(new Product(3, "biurko", 400));
    session.remove(session.find(2));
    Product mistake = new Product(4, "pomyłka", 1);
    session.add(mistake);
    session.remove(mistake);
    session.flush();
    System.out.println("poleceń " + session.statements + ", towary " + query(connection, "SELECT nazwa FROM towary ORDER BY id", row -> row.getString(1))); // 2
});`) },
    24: { prompt: 'Zapytaj bazę o sumę cen przed flush i po nim. Dlaczego wyniki się różnią?', hint: 'Zmiana jest na razie tylko w Javie.', solution: S_(`UnitOfWork unit = createShop("z24");
unit.run(connection -> {
    Session session = new Session(connection);
    session.find(1).price = 1000;
    System.out.println("przed flush: " + number(connection, "SELECT SUM(cena) FROM towary")); // 110
    session.flush();
    System.out.println("po flush: " + number(connection, "SELECT SUM(cena) FROM towary")); // 1090
});`) },
    25: { prompt: 'Zrób flush, a potem rollback. Porównaj cenę w bazie i w obiekcie.', hint: 'rollback nie zna obiektów Javy.', solution: S_(`UnitOfWork unit = createShop("z25");
Product[] kept = new Product[1];
try {
    unit.run(connection -> {
        Session session = new Session(connection);
        kept[0] = session.find(1);
        kept[0].price = 99;
        session.flush();
        throw new IllegalStateException("odmowa");
    });
} catch (IllegalStateException e) {
    long inDatabase = unit.execute(connection -> number(connection, "SELECT cena FROM towary WHERE id = 1"));
    System.out.println("w bazie " + inDatabase + ", w obiekcie " + kept[0].price); // 20, 99: obiekt do wyrzucenia
}`) },
    26: { prompt: 'Zapisz w sesji zamówienie i nowy towar, którego ono dotyczy. Ustal dobrą kolejność INSERT.', hint: 'Najpierw rodzic, bo jest klucz obcy.', solution: X(`UnitOfWork unit = createShop("z26");
unit.run(connection -> {
    List<Change> changes = new ArrayList<>();
    changes.add(new Change(2, "INSERT INTO zamowienia (towar, sztuk) VALUES (?, 1)", 7)); // dopisane jako pierwsze
    changes.add(new Change(1, "INSERT INTO towary (id, nazwa, cena, sztuk) VALUES (?, 'biurko', 400, 3)", 7));
    changes.sort(Comparator.comparingInt(Change::order)); // rodzice przed dziećmi
    for (Change change : changes) Main.run(connection, change.sql(), change.value());
});
System.out.println(state(unit)); // zamówień 1`, B + `record Change(int order, String sql, int value) {
}

`, ['java.util.Comparator']) },
    27: { prompt: 'Dwie sesje zmieniają ten sam towar. Druga ma wykryć konflikt numerem wersji.', hint: 'UPDATE … WHERE wersja = ? i sprawdzenie wyniku.', solution: X(`UnitOfWork unit = createShop("z27");
Versioned anna = load(unit), olek = load(unit); // oboje widzą wersję 1
save(unit, new Versioned(anna.id(), 25, anna.version()));
try {
    save(unit, new Versioned(olek.id(), 30, olek.version()));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", w bazie " + load(unit));
}`, B + `record Versioned(int id, int price, int version) {
}

static Versioned load(UnitOfWork unit) {
    return unit.execute(connection -> query(connection, "SELECT id, cena, wersja FROM towary WHERE id = 1", row -> new Versioned(row.getInt(1), row.getInt(2), row.getInt(3))).getFirst());
}

static void save(UnitOfWork unit, Versioned product) {
    unit.run(connection -> {
        int changed = Main.run(connection, "UPDATE towary SET cena = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?", product.price(), product.id(), product.version());
        if (changed == 0) throw new IllegalStateException("ktoś zmienił towar wcześniej");
    });
}

`) },
    28: { prompt: 'Podnieś cenę 2000 towarów: przez obiekty w sesji i jednym UPDATE. Porównaj liczbę poleceń.', hint: 'Sesja wyśle osobny UPDATE na obiekt.', solution: S_(`UnitOfWork unit = createShop("z28");
unit.run(connection -> Main.run(connection, "INSERT INTO towary (id, nazwa, cena, sztuk) SELECT x + 100, 'towar', 10, 1 FROM SYSTEM_RANGE(1, 2000)"));
unit.run(connection -> {
    Session session = new Session(connection);
    for (int id = 101; id <= 2100; id++) session.find(id).price++;
    session.flush();
    System.out.println("sesja: poleceń " + (session.queries + session.statements)); // 4000
});
int changed = unit.execute(connection -> Main.run(connection, "UPDATE towary SET cena = cena + 1 WHERE id > 100"));
System.out.println("jeden UPDATE zmienił " + changed + ", cena " + unit.<Long>execute(connection -> number(connection, "SELECT cena FROM towary WHERE id = 101"))); // 2000, 12`) },
    29: { prompt: 'Psuj po kolei każde polecenie SQL w jednostce pracy. Baza ma być zawsze nietknięta.', hint: 'Licznik poleceń, który przy wybranym numerze rzuca wyjątek.', solution: X(`for (int broken = 1; broken <= 3; broken++) {
    UnitOfWork unit = createShop("z29" + broken);
    String before = state(unit);
    int[] left = {broken};
    try {
        unit.run(connection -> {
            for (String sql : List.of("UPDATE towary SET sztuk = sztuk - 1 WHERE id = 1", "INSERT INTO zamowienia (towar, sztuk) VALUES (1, 1)", "UPDATE towary SET cena = 1")) {
                Main.run(connection, sql);
                if (--left[0] == 0) throw new IllegalStateException("awaria");
            }
        });
    } catch (IllegalStateException e) {
        System.out.println("po poleceniu " + broken + ": " + (state(unit).equals(before) ? "nietknięta" : "ZMIENIONA"));
    }
}`) },
    30: { prompt: 'Połącz wszystko: nazwana jednostka, sesja ze śledzeniem, czynności po commit i dziennik odmów w osobnej transakcji.', hint: 'Jedna klasa Shop z metodą perform.', solution: S_(`UnitOfWork unit = createShop("z30");
unit.run(connection -> Main.run(connection, "CREATE TABLE dziennik (opis VARCHAR(60))"));
perform(unit, "podwyżka", (session, after) -> {
    Product mug = session.find(1);
    mug.price += 5;
    after.add(() -> System.out.println("powiadomienie: kubek kosztuje " + mug.price));
});
perform(unit, "zła cena", (session, after) -> {
    session.find(1).price = -1;
    after.add(() -> System.out.println("tego nie zobaczysz"));
    throw new IllegalArgumentException("ujemna cena");
});
System.out.println(unit.<List<String>>execute(connection -> query(connection, "SELECT opis FROM dziennik", row -> row.getString(1)))
        + ", cena " + unit.<Long>execute(connection -> number(connection, "SELECT cena FROM towary WHERE id = 1"))); // 25`, `interface SessionWork {
    void run(Session session, List<Runnable> afterCommit);
}

static void perform(UnitOfWork unit, String name, SessionWork work) {
    List<Runnable> afterCommit = new ArrayList<>();
    try {
        unit.run(connection -> {
            Session session = new Session(connection);
            work.run(session, afterCommit);
            session.flush(); // przed commit, w tej samej transakcji
        });
    } catch (IllegalArgumentException e) {
        unit.run(connection -> Main.run(connection, "INSERT INTO dziennik VALUES (?)", name + ": " + e.getMessage()));
        return;
    }
    afterCommit.forEach(Runnable::run);
}

`) },
  },
  quiz: {
    1: J('B', 'Prosty Unit of Work z logiem. Co wypisze:', ['[commit, zapis]', '[zapis, commit]', '[zapis, rollback]', '[zapis]'], 'Najpierw rusza lambda, a commit jest dopiero po jej udanym końcu.', UNIT + `unit.execute(log -> log.add("zapis"));
System.out.println(unit.log());`),
    2: J('D', 'Lambda rzuca wyjątek po zapisie. Co wypisze:', ['[zapis, commit]', '[rollback, zapis]', '[zapis]', '[zapis, rollback]'], 'Wyjątek omija commit i trafia do catch. Potem leci dalej do wołającego.', UNIT + `try {
    unit.execute(log -> {
        log.add("zapis");
        throw new IllegalStateException("odmowa");
    });
} catch (IllegalStateException e) {
    System.out.println(unit.log());
}`),
    3: J('A', 'Dwa execute po kolei. Co wypisze:', ['[a, commit, b, commit]', '[a, b, commit]', '[a, b, commit, commit]', '[commit, a, commit, b]'], 'Każde wywołanie to osobna jednostka. Wspólną dostaniesz, gdy oba kroki będą w jednej lambdzie.', UNIT + `unit.execute(log -> log.add("a"));
unit.execute(log -> log.add("b"));
System.out.println(unit.log());`),
    4: J('C', 'Wynik lambdy ma różny typ. Co wypisze:', ['Błąd kompilacji', '77', '7 kubek', 'kubek 7'], 'Kompilator ustala T osobno dla każdego wywołania: raz Integer, raz String.', UNIT + `Integer number = unit.execute(log -> 7);
String name = unit.execute(log -> "kubek");
System.out.println(number + " " + name);`),
    5: J('B', 'Mapa zapamiętanych obiektów. Ile razy zapytano bazę?', ['3', '2', '1', '0'], 'Towar 1 wczytano raz, a drugi raz wzięto z mapy. Towar 2 wymagał osobnego zapytania.', `int[] queries = {0};
Map<Integer, String> known = new TreeMap<>();
for (int id : new int[]{1, 1, 2}) {
    known.computeIfAbsent(id, key -> {
        queries[0]++;
        return "towar " + key;
    });
}
System.out.println(queries[0]);`),
    6: J('D', 'Porównanie ze stanem po wczytaniu. Co wypisze:', ['UPDATE', 'INSERT', 'null', 'nic do zrobienia'], 'Cena wróciła do początkowej, więc nie ma różnicy. Liczy się stan na końcu, a nie liczba zmian po drodze.', `int loaded = 20;
int price = loaded;
price = 25;
price = 20;
System.out.println(price == loaded ? "nic do zrobienia" : "UPDATE");`),
    7: J('A', 'Zmiana tylko w obiekcie, przed wysłaniem do bazy. Co wypisze:', ['99 20', '99 99', '20 20', '20 99'], 'Baza nic nie wie o zmianie w pamięci. Dopiero UPDATE ją wyśle.', `int[] price = {20};
price[0] = 99;
ResultSet row = connection.createStatement().executeQuery("SELECT cena FROM towary");
row.next();
System.out.println(price[0] + " " + row.getInt(1));`, [tab('towary', 'cena INT', [[20]])]),
    8: J('C', 'UPDATE wysłany, potem rollback. Co wypisze (baza, obiekt)?', ['99 99', '20 20', '20 99', '99 20'], 'rollback cofa bazę, ale nie pola w Javie. Taki obiekt trzeba wyrzucić i wczytać od nowa.', `connection.setAutoCommit(false);
int[] price = {99};
connection.createStatement().executeUpdate("UPDATE towary SET cena = 99");
connection.rollback();
ResultSet row = connection.createStatement().executeQuery("SELECT cena FROM towary");
row.next();
System.out.println(row.getInt(1) + " " + price[0]);`, [tab('towary', 'cena INT', [[20]])]),
    9: J('B', 'Czynności po commit zebrane na liście. Co wypisze:', ['e-mail, potem commit', 'commit, potem e-mail', 'tylko commit', 'tylko e-mail'], 'Dodanie Runnable do listy niczego jeszcze nie uruchamia. Robi to dopiero pętla na końcu.', `List<Runnable> after = new ArrayList<>();
List<String> log = new ArrayList<>();
after.add(() -> log.add("e-mail"));
log.add("commit");
after.forEach(Runnable::run);
System.out.println(String.join(", potem ", log));`),
    10: J('D', 'Wyjątek z reguły opakowano w RuntimeException. Co wypisze:', ['odmowa', 'null', 'Błąd kompilacji', 'awaria'], 'Po opakowaniu to już RuntimeException, więc pierwszy catch nie pasuje. Dlatego wyjątków z regułami lepiej nie opakowywać.', `try {
    try {
        throw new IllegalStateException("brak towaru");
    } catch (Exception e) {
        throw new RuntimeException(e);
    }
} catch (IllegalStateException e) {
    System.out.println("odmowa");
} catch (RuntimeException e) {
    System.out.println("awaria");
}`),
    11: J('A', 'Savepoint wokół nieobowiązkowego kroku. Ile wierszy zostanie?', ['1', '0', '2', 'Błąd'], 'Cofnięto tylko drugi zapis. Pierwszy należy do reszty jednostki pracy i został zatwierdzony.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO t VALUES (1)");
Savepoint before = connection.setSavepoint();
try {
    s.executeUpdate("INSERT INTO t VALUES (2)");
    throw new IllegalStateException("gratis niedostępny");
} catch (IllegalStateException e) {
    connection.rollback(before);
}
connection.commit();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM t");
row.next();
System.out.println(row.getInt(1));`, [tab('t', 'id INT', [])]),
    12: J('C', 'Dziecko zapisane przed rodzicem. Co się stanie?', ['Zapiszą się oba', 'Baza zmieni kolejność sama', 'Wyjątek przy pierwszym INSERT', 'Wyjątek dopiero przy commit'], 'Zwykły klucz obcy sprawdza się od razu. Dlatego Unit of Work układa polecenia: najpierw rodzice.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE towary (id INT PRIMARY KEY)");
s.execute("CREATE TABLE zamowienia (towar INT REFERENCES towary)");
connection.setAutoCommit(false);
s.executeUpdate("INSERT INTO zamowienia VALUES (7)");
s.executeUpdate("INSERT INTO towary VALUES (7)");
connection.commit();`, [], { ocz: 'BLAD 23506' }),
    13: Q('B', 'Co oznacza „jednostka pracy”?', ['Jedno polecenie SQL wysłane do bazy', 'Zmiany, które mają się udać wszystkie albo żadna', 'Jeden dzień pracy programu między restartami', 'Jedna klasa DAO razem z jej tabelą'], 'Np. zamówienie, jego pozycje i stan magazynu. Granicę wyznacza sens zadania, a nie liczba poleceń.'),
    14: Q('D', 'Co dodaje pełny Unit of Work do zwykłej metody inTransaction?', ['Szyfrowanie danych wysyłanych do bazy', 'Automatyczne tworzenie tabel przy starcie', 'Drugą transakcję na wypadek awarii pierwszej', 'Pamięć o wczytanych i zmienionych obiektach'], 'Dzięki niej sam ustala, jakie INSERT, UPDATE i DELETE wysłać.'),
    15: Q('A', 'Co to jest identity map?', ['Mapa: numer wiersza → jeden obiekt w pamięci', 'Tabela z danymi osobowymi klientów', 'Lista wszystkich połączeń w puli', 'Rysunek pokazujący powiązania między tabelami'], 'W jednej sesji ten sam wiersz to zawsze ten sam obiekt. Nie powstaną dwie sprzeczne wersje.'),
    16: Q('C', 'Co to jest dirty checking?', ['Szukanie błędów w danych wpisanych przez klienta', 'Usuwanie starych wierszy z tabeli co noc', 'Porównanie obiektu z tym, jak wyglądał po wczytaniu', 'Sprawdzanie, czy tabela ma klucz główny'], 'Różnica oznacza UPDATE. Bez różnicy nic nie zostanie wysłane.'),
    17: Q('B', 'Czym różni się flush od commit?', ['Niczym, to dwie nazwy tej samej czynności', 'flush wysyła SQL, a commit zatwierdza transakcję', 'flush zatwierdza, a commit tylko sprawdza składnię', 'flush czyści tabelę, a commit ją odtwarza'], 'Po flush nadal możesz zrobić rollback, a inni nie widzą jeszcze zmian.'),
    18: Q('D', 'Hibernate: zmieniasz pole wczytanej encji w @Transactional i nie wołasz save. Co się stanie?', ['Nic, bo bez save nie ma zapisu', 'Wyjątek, że zapomniano o save', 'Zmiana trafi do bazy przy następnym starcie', 'Przy commit pójdzie UPDATE'], 'Encja jest zarządzana, więc dirty checking znajdzie różnicę. To częste zaskoczenie, gdy zmieniasz pole „tylko do wyświetlenia”.'),
    19: Q('A', 'Kiedy zmiana encji w Hibernate NIE trafi do bazy?', ['Gdy encja jest odłączona, np. po końcu transakcji', 'Gdy pole ma typ String', 'Gdy tabela ma więcej niż dziesięć kolumn', 'Gdy metoda zmieniająca pole jest publiczna'], 'Odłączonego obiektu nikt już nie śledzi. Trzeba go wczytać w nowej transakcji i zmienić albo użyć merge.'),
    20: Q('C', 'Hibernate: wczytujesz 100 000 encji w jednej transakcji. Co jest problemem?', ['Hibernate pozwala wczytać najwyżej tysiąc', 'Tabela będzie zablokowana dla odczytu', 'Sesja trzyma je wszystkie, więc rośnie pamięć i czas flush', 'Encje zaczną się powtarzać od początku'], 'Pracuj porcjami: flush i clear co kilkaset sztuk. Dla prostych zmian użyj jednego UPDATE.'),
    21: Q('B', 'Dlaczego jedna sesja na cały program to zły pomysł?', ['Bo sesja działa tylko przez godzinę', 'Bo zbiera obiekty wszystkich klientów i pokazuje stare dane', 'Bo baza dopuszcza jedną sesję dziennie', 'Bo wtedy nie można używać rekordów'], 'Sesja ma żyć tyle, co jedna prośba lub transakcja. Nie jest też przeznaczona dla wielu wątków.'),
    22: Q('D', 'Czy klasa UnitOfWork z samym adresem bazy w polu może być wspólna dla wielu wątków?', ['Nie, każda klasa z polem jest niebezpieczna', 'Nie, bo execute może działać tylko raz', 'Tak, ale tylko dla odczytów', 'Tak, połączenie powstaje osobno w każdym execute'], 'Nie ma w niej stanu, który się zmienia. Pole Connection zepsułoby to od razu.'),
    23: Q('A', 'Dlaczego Work ma w nagłówku throws SQLException, a nie używamy Function?', ['Function nie pozwala rzucić wyjątku sprawdzanego', 'Function działa tylko na liczbach', 'Function nie może zwrócić wyniku', 'Baza wymaga własnego interfejsu'], 'Z Function każda lambda musiałaby mieć własny try i catch.'),
    24: Q('C', 'Praca bez wyniku: czemu metoda run zamiast drugiej execute(VoidWork)?', ['Bo dwie metody nie mogą być w jednej klasie', 'Bo run jest szybsza od execute', 'Bo przy tych samych nazwach kompilator bywa niepewny, którą lambdę masz na myśli', 'Bo void nie działa w interfejsach'], 'Dla lambdy x -> foo(x) pasują oba interfejsy i czasem dostaniesz „ambiguous”.'),
    25: Q('B', 'Łapiesz w execute tylko SQLException. Lambda rzuca IllegalStateException. Co się stanie z transakcją?', ['Zostanie zatwierdzona przez zamknięcie w każdej bazie', 'Nie będzie jawnego rollback; o wyniku zdecyduje zamknięcie połączenia', 'Lambda wykona się ponownie', 'Wyjątek zamieni się w SQLException'], 'Każda baza i pula może zrobić co innego. Cofaj po każdym wyjątku.'),
    26: Q('D', 'execute opakowuje wszystko w RuntimeException("Transakcja wycofana"). Co traci usługa?', ['Możliwość wykonania rollback', 'Połączenie z bazą na stałe', 'Numer wersji sterownika', 'Możliwość łatwego złapania konkretnej odmowy'], 'Musiałaby zaglądać do getCause(). Przepuszczaj własne wyjątki bez zmian.'),
    27: Q('A', 'SQLException z lambdy opakowano bez podania przyczyny. Skutek?', ['W logu nie ma kodu błędu ani miejsca', 'Transakcja zostanie zatwierdzona', 'Program wykona rollback dwa razy', 'Kompilator zgłosi ostrzeżenie o SQL'], 'Zawsze podawaj wyjątek jako drugi argument: new DataException("…", e).'),
    28: Q('C', 'Czynność po commit rzuciła wyjątek. Co powiedzieć klientowi?', ['„Zakup się nie udał, spróbuj ponownie”', 'Nic nie pokazywać i cofnąć commit', 'Że zakup się udał, a e-mail dojdzie później', 'Że baza danych jest uszkodzona'], 'Zamówienie jest zatwierdzone. Komunikat o błędzie skłoniłby do drugiego zakupu.'),
    29: Q('B', 'Lista czynności po commit jest tylko w pamięci. Program padł zaraz po commit. Co z e-mailem?', ['Baza wyśle go sama po restarcie', 'Przepadnie, chyba że zadanie zapisano też w bazie', 'Wyśle się dwa razy', 'Trafi do dziennika transakcji'], 'Ważne wiadomości zapisuj w tabeli zadań w tej samej transakcji. To wzorzec outbox.'),
    30: Q('D', 'Spring: odpowiednik czynności po commit?', ['@PostConstruct na metodzie usługi', '@Scheduled co sekundę', '@Transactional(readOnly = true)', '@TransactionalEventListener'], 'Domyślnie uruchamia się w fazie AFTER_COMMIT, więc po rollback w ogóle nie ruszy.'),
    31: Q('A', 'Spring: co odpowiada własnej metodzie execute(work)?', ['TransactionTemplate.execute(status -> …)', 'ApplicationContext.getBean(…)', 'ResponseEntity.ok(…)', 'Environment.getProperty(…)'], 'Przydaje się, gdy transakcja ma objąć tylko część metody.'),
    32: Q('C', 'Kiedy TransactionTemplate jest wygodniejszy niż @Transactional?', ['Gdy metoda ma więcej niż trzy parametry', 'Gdy projekt nie używa bazy danych', 'Gdy przed i po transakcji jest wolna praca, np. obcy serwer', 'Gdy klasa ma długą nazwę'], 'Granica jest widoczna w kodzie, a nie na całej metodzie. Nie ma też kłopotu z wywołaniem przez this.'),
    33: Q('B', 'execute w lambdzie innego execute, tym samym obiektem. Co dostaniesz w wersji z lekcji?', ['Jedną wspólną transakcję', 'Dwie transakcje na dwóch połączeniach', 'Błąd kompilacji w środkowej lambdzie', 'Savepoint na pierwszym połączeniu'], 'Klasa zawsze otwiera nowe. Przekaż connection dalej albo wykrywaj zagnieżdżenie i zgłaszaj błąd.'),
    34: Q('D', 'Jakie są trzy rozsądne reakcje na zagnieżdżone execute?', ['Commit, rollback i restart programu', 'Usunąć, ukryć albo przemilczeć', 'Czekać minutę, godzinę lub dzień', 'Dołączyć, zrobić savepoint albo zgłosić błąd'], 'Najgorsza jest czwarta, cicha: druga transakcja, o której nikt nie wie.'),
    35: Q('A', 'Dlaczego Unit of Work może wysłać mniej poleceń niż ręczny kod?', ['Trzy zmiany jednego obiektu łączy w jeden UPDATE', 'Pomija polecenia, które są za długie', 'Wysyła tylko co drugie polecenie', 'Zamienia UPDATE na SELECT'], 'Obiekt dodany i od razu usunięty w ogóle nie trafi do bazy.'),
    36: Q('C', 'Kiedy Unit of Work ze śledzeniem wysyła WIĘCEJ poleceń?', ['Gdy zmieniasz jeden obiekt trzy razy', 'Gdy tylko czytasz jeden obiekt', 'Gdy podnosisz cenę tysiąca towarów po kolei w Javie', 'Gdy tabela ma klucz główny'], 'To tysiąc odczytów i tysiąc UPDATE. Jedno polecenie UPDATE towary SET cena = … załatwi to od razu.'),
    37: Q('B', 'Po masowym UPDATE w SQL obiekty w sesji mają stare ceny. Co zrobić?', ['Nic, same się odświeżą po sekundzie', 'Wyczyścić sesję i wczytać je ponownie', 'Wykonać UPDATE drugi raz', 'Zmienić nazwę kolumny w tabeli'], 'Sesja nie wie o poleceniu, które ją ominęło. W Spring Data służy do tego clearAutomatically = true.'),
    38: Q('D', 'W jakiej kolejności wysłać zmiany przy kluczach obcych?', ['Alfabetycznie według nazw tabel', 'Zawsze w kolejności, w jakiej je dopisano', 'Najpierw wszystkie DELETE rodziców', 'INSERT: rodzic przed dzieckiem; DELETE: odwrotnie'], 'Inaczej baza odrzuci polecenie, choć na końcu wszystko by się zgadzało.'),
    39: Q('A', 'Hibernate wysłał INSERT przed DELETE i dostał błąd UNIQUE, choć usuwasz starą wartość wcześniej w kodzie. Jak to naprawić?', ['Zawołać flush() po usunięciu', 'Usunąć ograniczenie UNIQUE na stałe', 'Zmienić kolejność kolumn w tabeli', 'Wywołać commit dwa razy'], 'Hibernate ma własną kolejność: INSERT, UPDATE, a DELETE na końcu. flush wymusza wysłanie wcześniej.'),
    40: Q('C', 'Co stanie się z identity map po zakończeniu transakcji w typowej sesji?', ['Zostanie zapisana do tabeli systemowej', 'Przejdzie do następnego klienta', 'Znika razem z sesją', 'Zamieni się w widok w bazie'], 'Następna prośba zaczyna z czystą sesją i świeżymi danymi.'),
    41: Q('B', 'Czy identity map to to samo co pamięć podręczna (cache) dla całej aplikacji?', ['Tak, wszyscy klienci widzą tę samą mapę', 'Nie, dotyczy jednej sesji', 'Tak, bo oba używają mapy', 'Nie, bo identity map działa tylko na dysku'], 'Wspólny cache wymaga zasad odświeżania. Mapa sesji żyje krótko i nie ma tego kłopotu.'),
    42: Q('D', 'Dwa razy find(1), a w międzyczasie ktoś inny zmienił wiersz. Co odda drugie find w tej samej sesji?', ['Nowy obiekt z nową wartością', 'Wyjątek o konflikcie', 'null, bo wiersz jest nieaktualny', 'Ten sam obiekt ze starą wartością'], 'Sesja nie pyta bazy ponownie. Hibernate ma do tego refresh().'),
    43: Q('A', 'Jak Unit of Work wykryje, że ktoś zmienił wiersz między odczytem a zapisem?', ['UPDATE z numerem wersji zmieni 0 wierszy', 'Porówna godziny na dwóch komputerach', 'Baza zawsze sama zgłosi wyjątek', 'Policzy wiersze w całej tabeli'], 'W Hibernate wystarczy pole z @Version. Konflikt zgłasza OptimisticLockException.'),
    44: Q('C', 'Czemu rekord Javy słabo pasuje do śledzenia zmian?', ['Bo rekord nie może mieć pola int', 'Bo rekord nie działa z bazą danych', 'Bo pól rekordu nie da się zmienić', 'Bo rekord nie ma metody equals'], 'Zmiana oznacza nowy obiekt. Do prostych DAO rekordy są świetne, a encje Hibernate to zwykłe klasy.'),
    45: Q('B', 'Kiedy NIE pisać własnego Unit of Work?', ['Gdy projekt ma więcej niż jedną tabelę', 'Gdy masz już Springa, który to robi', 'Gdy używasz PreparedStatement', 'Gdy zespół ma więcej niż dwie osoby'], 'Gotowe rozwiązanie obsługuje zagnieżdżenia, limity czasu i zdarzenia po commit.'),
    46: Q('D', 'Rekrutacja: „czym jest Unit of Work?” Najlepsza krótka odpowiedź?', ['Metoda, która zwraca zawsze Connection', 'Wzorzec, w którym każda tabela ma własną klasę', 'Narzędzie do mierzenia czasu zapytań', 'Obiekt, który zbiera zmiany z jednej operacji i zapisuje je razem'], 'Dodaj przykład: EntityManager w Hibernate, z identity map i dirty checking.'),
    47: Q('A', 'Który element Springa i Hibernate jest Unit of Work?', ['EntityManager (persistence context)', 'RestController', 'application.properties', 'ObjectMapper'], 'Pamięta encje, wykrywa zmiany i wysyła je przy flush.'),
    48: Q('C', 'Repozytorium a Unit of Work: kto co robi?', ['Repozytorium zatwierdza, a Unit of Work szuka', 'To dwie nazwy jednej klasy', 'Repozytorium szuka i dodaje obiekty, Unit of Work zapisuje całość', 'Unit of Work jest dla odczytu, a repozytorium dla zapisu'], 'Dlatego repozytorium nie woła commit. Kilka repozytoriów pracuje w jednej jednostce.'),
    49: Q('B', 'Lambda w execute zmienia zmienną licznik z zewnątrz, a potem transakcja się powtarza. Co z licznikiem?', ['Zostanie cofnięty razem z transakcją', 'Zwiększy się dwa razy', 'Kompilator go wyzeruje', 'Baza zapisze poprawną wartość'], 'Transakcja nie obejmuje zmiennych Javy. Niech lambda oddaje wynik zamiast zmieniać coś obok.'),
    50: Q('D', 'Jaka lambda dobrze nadaje się do powtarzania?', ['Taka, która wysyła e-mail na początku', 'Taka, która dopisuje do wspólnej listy', 'Taka, która zapamiętuje połączenie w polu', 'Taka, która zmienia tylko bazę i oddaje wynik'], 'Wtedy rollback cofa wszystkie jej skutki i druga próba zaczyna od zera.'),
    51: Q('A', 'Lambda oddaje ResultSet z execute. Co dostanie wołający?', ['Zamknięty wynik i wyjątek przy odczycie', 'Wszystkie wiersze gotowe do użycia', 'Kopię tabeli w pamięci', 'Wynik, który odświeża się sam'], 'Połączenie zamyka się zaraz po commit. Zamień wiersze na listę w środku lambdy.'),
    52: Q('C', 'Hibernate: LazyInitializationException. Skąd się bierze?', ['Z za wolnego połączenia z bazą', 'Z braku klucza głównego w tabeli', 'Z sięgnięcia po niewczytane powiązanie po zamknięciu sesji', 'Z użycia rekordu w metodzie main'], 'Pobierz potrzebne dane w transakcji, np. przez JOIN FETCH albo zapytanie wprost do DTO.'),
    53: Q('B', 'Czemu lepiej oddawać z usługi DTO niż encję Hibernate?', ['Bo encja nie może mieć więcej niż pięciu pól', 'Bo encja może dociągać dane i przypadkiem zapisać zmianę', 'Bo JSON nie obsługuje klas z adnotacjami', 'Bo DTO jest zapisywane szybciej przez bazę'], 'DTO to zwykłe, skończone dane. Widać też od razu, co wychodzi na zewnątrz.'),
    54: Q('D', 'Metoda read w Unit of Work kończy się rollback. Dlaczego to rozsądne?', ['Bo rollback jest dziesięć razy szybszy', 'Bo SELECT bez rollback blokuje bazę na zawsze', 'Bo commit po SELECT zgłasza wyjątek', 'Bo przypadkowy zapis w odczycie nie zostanie'], 'Dodatkowo ustaw setReadOnly(true). PostgreSQL odrzuci wtedy zapis od razu.'),
    55: Q('A', 'setReadOnly(true) w JDBC. Czy to gwarancja?', ['Nie, dla części baz to tylko wskazówka', 'Tak, sterownik zawsze odrzuci zapis', 'Tak, ale tylko dla DELETE', 'Nie, bo ta metoda nie istnieje w Connection'], 'H2 przepuści zapis, PostgreSQL odrzuci. Mocniejsza ochrona to osobne konto tylko z prawem SELECT.'),
    56: Q('C', 'Co warto zapisać w logu o każdej jednostce pracy?', ['Wszystkie parametry razem z hasłami', 'Pełną zawartość zmienionych tabel', 'Nazwę, czas i wynik: zatwierdzona czy cofnięta', 'Tylko datę uruchomienia programu'], 'Nazwa, np. „złożenie zamówienia”, mówi więcej niż sam numer transakcji.'),
    57: Q('B', 'Usługa ma dostać UnitOfWork czy DataSource?', ['Oba, żeby mogła wybrać w trakcie', 'UnitOfWork, bo wtedy nie obejdzie transakcji', 'DataSource, bo ma krótszą nazwę', 'Żadnego, powinna tworzyć je sama w metodzie'], 'Im mniej sposobów na zrobienie tego samego, tym mniej pomyłek.'),
    58: Q('D', 'Test usługi z atrapą Unit of Work. Co sprawdzi, a czego nie?', ['Sprawdzi SQL, ale nie sprawdzi reguł', 'Sprawdzi wszystko łącznie z blokadami bazy', 'Nie sprawdzi niczego, bo atrapa nie działa', 'Sprawdzi reguły i kolejność, a nie sprawdzi SQL ani rollback w bazie'], 'Dołóż kilka testów z prawdziwą bazą dla najważniejszych operacji.'),
    59: Q('A', 'Porcja 100 wierszy w jednym execute, jeden wiersz zły. Co z pozostałymi 99?', ['Przepadną razem z nim', 'Zapiszą się bez złego', 'Zapisze się dokładnie połowa', 'Trafią do następnej porcji'], 'Możesz potem powtórzyć porcję po jednym wierszu, żeby znaleźć winny.'),
    60: Q('C', 'Większa porcja oznacza szybszy import. Czemu nie dać wszystkiego naraz?', ['Bo baza przyjmuje najwyżej 100 wierszy dziennie', 'Bo commit działa tylko dla małych liczb', 'Bo jeden błąd cofnie całość, a blokady potrwają długo', 'Bo Java nie ma pętli na tyle wierszy'], 'Zwykle dobrze sprawdza się od kilkuset do kilku tysięcy. Zmierz na swoich danych.'),
    61: Q('B', 'Sesja z lekcji porównuje obiekt przez tekst „nazwa|cena”. Kiedy to zawiedzie?', ['Gdy cena jest większa od stu', 'Gdy ktoś doda pole i zapomni o nim w tym tekście', 'Gdy obiekt wczytano dwa razy', 'Gdy tabela ma mniej niż trzy wiersze'], 'Zmiana nowego pola nie zostanie zauważona. Hibernate porównuje wszystkie kolumny z opisu encji.'),
    62: Q('D', 'Setter encji zawołany tylko po to, by ładnie sformatować nazwę do wyświetlenia. Co się stanie w @Transactional?', ['Nic, bo to metoda do wyświetlania', 'Encja zostanie usunięta', 'Hibernate zapyta, czy zapisać', 'Sformatowana nazwa zapisze się w bazie'], 'Zmieniaj kopię albo DTO. Śledzenie nie zna twoich zamiarów.'),
    63: Q('A', '@Transactional(readOnly = true) z Hibernate. Co się zmienia w śledzeniu?', ['Zmiany nie są automatycznie wysyłane przy końcu', 'Encje stają się rekordami', 'Każde pole dostaje osobną transakcję', 'Identity map jest zapisywana na dysk'], 'Mniej pracy przy dużych odczytach i ochrona przed przypadkowym UPDATE.'),
    64: Q('C', 'Hibernate wysyła UPDATE ze wszystkimi kolumnami, choć zmieniono jedną. Czemu tak robi?', ['Bo SQL nie pozwala zmienić jednej kolumny', 'Bo nie wie, która się zmieniła', 'Bo jedno stałe polecenie łatwiej użyć ponownie i wysłać wsadowo', 'Bo tak wymaga każda baza danych'], 'Adnotacja @DynamicUpdate ogranicza je do zmienionych. Warto przy bardzo szerokich tabelach.'),
    65: Q('B', 'Po co batch przy flush wielu obiektów?', ['Żeby baza zapisała je w losowej kolejności', 'Żeby nie czekać na odpowiedź po każdym poleceniu', 'Żeby każdy obiekt miał własną transakcję', 'Żeby zmniejszyć liczbę kolumn'], 'Mniej podróży przez sieć. W Hibernate włącza to hibernate.jdbc.batch_size.'),
    66: Q('D', 'Hibernate, PostgreSQL i GenerationType.IDENTITY. Czemu wsadowy INSERT nie działa?', ['Bo PostgreSQL nie zna addBatch', 'Bo IDENTITY działa tylko z jednym wierszem w tabeli', 'Bo flush jest wtedy wyłączony', 'Bo Hibernate musi od razu poznać numer każdego wiersza'], 'Użyj SEQUENCE z allocationSize: numery są znane wcześniej, więc INSERT mogą iść razem.'),
    67: Q('A', 'Co dzieje się z numerem nowego obiektu w pełnym Unit of Work?', ['Po INSERT zostaje wpisany do obiektu', 'Zawsze trzeba go wymyślić ręcznie', 'Jest równy numerowi połączenia', 'Zostaje null aż do restartu'], 'Dzięki temu dzieci mogą dostać numer rodzica w kolejnych poleceniach.'),
    68: Q('C', 'Czy śledzenie obiektów zastępuje transakcję w bazie?', ['Tak, lista zmian w pamięci wystarcza', 'Tak, ale tylko w wersji z identity map', 'Nie, zebrane polecenia nadal muszą iść w jednej transakcji', 'Nie, bo śledzenie działa tylko przy odczycie'], 'Awaria w połowie flush bez transakcji zostawiłaby połowę zmian.'),
    69: Q('B', 'Ile jednostek pracy ma jedna prośba HTTP?', ['Zawsze tyle, ile jest tabel w bazie', 'Najczęściej jedną, czasem dodatkową na dziennik', 'Zawsze dokładnie dziesięć', 'Żadnej, bo HTTP nie zna transakcji'], 'Jeśli potrzebujesz pięciu, sprawdź, co się stanie po awarii między nimi.'),
    70: Q('D', 'open-in-view w Spring Boot trzyma sesję Hibernate do końca odpowiedzi. Jaki jest koszt?', ['Strona nie może zawierać obrazków', 'Encje przestają mieć numery', 'Transakcja zatwierdza się dwa razy', 'Połączenie bywa zajęte dłużej, a zapytania lecą z widoku'], 'Wielu wyłącza to przez spring.jpa.open-in-view=false i pobiera dane w usłudze.'),
    71: Q('A', 'Usługa po cichu wywołuje execute w pętli dla 500 towarów. Na co zwrócić uwagę?', ['To 500 transakcji; awaria zostawi część zmian', 'Pętla wykona się tylko raz', 'Wszystkie zmiany będą w jednej transakcji', 'execute nie działa w pętli for'], 'Może tak ma być. Jeśli zmiany mają sens tylko razem, pętla powinna być w środku lambdy.'),
    72: Q('C', 'Jak najprościej udowodnić, że execute naprawdę cofa zmiany?', ['Przeczytać nazwę metody w dokumentacji', 'Sprawdzić, że nie zwraca null', 'Rzucić wyjątek po zapisie i policzyć wiersze nowym połączeniem', 'Uruchomić ją dwa razy z tym samym wynikiem'], 'Policz też po awarii w każdym kolejnym kroku, nie tylko w ostatnim.'),
    73: Q('B', 'Wydzielono UnitOfWork, ale trzy stare metody nadal mają ręczne commit. Co z tym zrobić?', ['Zostawić, stary kod nigdy się nie psuje', 'Przenieść je po kolei, z testem dla każdej', 'Usunąć UnitOfWork, żeby było jednolicie', 'Dodać do nich drugi commit'], 'Dwa sposoby w jednym projekcie to okazja do pomyłki przy każdej zmianie.'),
    74: Q('D', 'Zbyt sprytny Unit of Work: 12 parametrów w execute. Jak to uprościć?', ['Dodać trzynasty z opisem pozostałych', 'Zamienić parametry na zmienne static', 'Skopiować klasę dla każdej usługi', 'Jeden obiekt ustawień z wartościami domyślnymi'], 'Większość wywołań poda wtedy tylko pracę. Spring robi tak w TransactionDefinition.'),
    75: Q('A', 'Lambda ma 80 linii. Co poprawić?', ['Wydzielić nazwane metody, a w lambdzie zostawić kolejność kroków', 'Podzielić ją na 80 osobnych execute', 'Usunąć puste linie i wcięcia', 'Przenieść ją do pliku tekstowego'], 'Granica transakcji i lista kroków powinny mieścić się na ekranie.'),
    76: Q('C', 'execute(connection -> { … }) bez return, a metoda chce Work<T>. Co powie kompilator?', ['Nic, wynikiem będzie null', 'Że brakuje średnika', 'Że lambda nie zwraca wartości', 'Że połączenie jest zamknięte'], 'Dodaj return albo użyj wersji bez wyniku, tu run(…).'),
    77: Q('B', 'Integer count = unit.execute(c -> null); a potem int x = count;. Co się stanie?', ['x będzie równe 0', 'NullPointerException', 'Błąd kompilacji', 'x będzie równe -1'], 'Rozpakowanie null do int rzuca wyjątek. Dla „może nie być” oddawaj Optional.'),
    78: Q('D', 'Co powinno być pierwszą linią po commit() w execute?', ['Drugi commit dla pewności', 'rollback, żeby posprzątać', 'System.exit(0)', 'return result'], 'Po commit nie rób w tym bloku nic, co może rzucić wyjątek. Wołający pomyślałby, że praca się nie udała.'),
    79: Q('A', 'Czynności po commit uruchamiasz jeszcze w bloku try z rollback w catch. Co się stanie, gdy zawiodą?', ['Ruszy rollback, choć dane są już zatwierdzone', 'Dane zostaną skutecznie cofnięte', 'Czynności powtórzą się same', 'Połączenie zatwierdzi je drugi raz'], 'rollback nic już nie cofnie, a klient dostanie błąd. Uruchamiaj je poza tym blokiem.'),
    80: Q('C', 'Unit of Work i dwie różne bazy. Co gwarantuje zwykła wersja?', ['Zatwierdzenie obu albo żadnej', 'Że druga baza poczeka na pierwszą', 'Tylko spójność w jednej bazie', 'Kopię danych między bazami'], 'Dla dwóch użyj outbox albo kroków odwrotnych. XA istnieje, ale jest rzadko wybierane.'),
    81: Q('B', 'Dodałeś obiekt do sesji i zapomniałeś o flush. Jest commit. Co w bazie?', ['Obiekt, bo commit wysyła wszystko', 'Nic nowego, bo INSERT nie został wysłany', 'Pusty wiersz bez wartości', 'Błąd, że sesja nie jest pusta'], 'We własnej sesji flush musi być przed commit. Hibernate robi to sam.'),
    82: Q('D', 'Hibernate AUTO flush: kiedy wysyła zmiany oprócz commit?', ['Co minutę, według zegara', 'Po każdym wywołaniu gettera', 'Gdy obiekt ma więcej niż pięć zmian', 'Przed zapytaniem, na którego wynik mogą wpłynąć'], 'Dzięki temu zapytanie widzi twoje zmiany. Nie dotyczy to jednak zwykłego JDBC obok.'),
    83: Q('A', 'W logu widać UPDATE przed SELECT, choć w kodzie jest tylko zmiana pola i wyszukiwanie. Co się stało?', ['Automatyczny flush przed zapytaniem', 'Ktoś inny używa tej samej sesji', 'Baza zamieniła polecenia miejscami', 'Log zapisuje się od końca'], 'To normalne. Dziwne byłoby wyszukiwanie, które nie widzi twojej zmiany.'),
    84: Q('C', 'Który opis obiektu odłączonego (detached) jest dobry?', ['Usunięty z bazy, ale jest w sesji', 'Nowy, jeszcze bez numeru', 'Ma numer, ale żadna sesja go nie śledzi', 'Zablokowany przez inną transakcję'], 'Tak wygląda encja po powrocie z usługi. Zmiany w niej nie zapiszą się same.'),
    85: Q('B', 'Formularz odsyła cały obiekt, a merge zapisuje go w całości. Co grozi?', ['merge zawsze zgłosi błąd', 'Puste lub podrobione pola nadpiszą dane w bazie', 'Obiekt zapisze się w dwóch tabelach', 'Formularz zostanie wysłany ponownie'], 'Wczytaj encję i zmień tylko dozwolone pola. Dodaj wersję, by wykryć konflikt.'),
    86: Q('D', 'Dlaczego UnitOfWork przyjmuje pracę jako lambdę, zamiast dawać metody begin i end?', ['Bo Java nie pozwala na metodę begin', 'Bo lambdy działają szybciej niż metody', 'Bo end może być wołane tylko raz', 'Bo nikt nie zapomni zakończyć transakcji'], 'Przy begin i end wystarczy jeden return w środku, żeby pominąć zakończenie.'),
    87: Q('A', 'Jak nazywa się pomysł „ja daję pracę, a klasa robi wszystko dookoła”?', ['Execute around', 'Lazy loading', 'Singleton', 'Garbage collection'], 'Podobnie działa synchronized albo szablony w Springu: JdbcTemplate i TransactionTemplate.'),
    88: Q('C', 'Usługa testowa rzuca wyjątek, a test chce sprawdzić stan bazy po nim. Gdzie odczytać stan?', ['W tej samej lambdzie, przed wyjątkiem', 'W czynności po commit', 'W osobnym execute, już po złapaniu wyjątku', 'W konstruktorze usługi'], 'Dopiero wtedy rollback się wykonał, a nowa transakcja widzi zatwierdzony stan.'),
    89: Q('B', 'Dwie usługi kończą się różnie: jedna odmową, druga awarią bazy. Która powinna trafić do alarmu?', ['Obie tak samo, bo obie rzuciły wyjątek', 'Awaria bazy; odmowa to zwykły wynik', 'Odmowa, bo klient nic nie kupił', 'Żadna, bo był rollback'], 'Alarm przy każdej odmowie szybko nauczy zespół ignorować alarmy.'),
    90: Q('D', 'Unit of Work zmienia ustawienie połączenia z puli (izolacja). O czym pamiętać?', ['Pula usuwa takie połączenie na zawsze', 'Izolacji nie da się zmienić w Javie', 'Zmiana dotyczy całej bazy', 'Przywrócić je po pracy, jeśli pula tego nie robi'], 'HikariCP przywraca izolację, autocommit i readOnly. Poleceń SET w SQL już nie.'),
    91: Q('A', 'Co jest najmniejszym użytecznym Unit of Work dla małego projektu z JDBC?', ['Jedna klasa z metodą execute', 'Własny Hibernate z dwudziestoma klasami', 'Osobny serwer transakcji', 'Skrypt uruchamiany ręcznie po pracy'], 'Śledzenie obiektów dodawaj dopiero wtedy, gdy naprawdę go potrzebujesz.'),
    92: Q('C', 'Kiedy zwykłe DAO z UPDATE jest lepsze od śledzenia obiektów?', ['Gdy obiektów jest dużo i mają wiele powiązań', 'Gdy nie wiadomo, co się zmieniło', 'Gdy dokładnie wiesz, które kolumny zmieniasz', 'Gdy tabela nie ma nazwy'], 'UPDATE … SET cena = ? jest krótsze, czytelne i nie wymaga odczytu.'),
    93: Q('B', 'Usunąłeś obiekt z listy w Javie. Czy własna sesja z lekcji wyśle DELETE?', ['Tak, śledzi każdą listę w programie', 'Nie, trzeba zawołać remove na sesji', 'Tak, gdy lista będzie pusta', 'Nie, bo DELETE wymaga osobnej bazy'], 'W Hibernate dla kolekcji dzieci służy do tego orphanRemoval = true.'),
    94: Q('D', 'Co daje kaskada PERSIST w Hibernate?', ['Usuwa dzieci razem z rodzicem', 'Zapisuje obiekt do dwóch baz', 'Blokuje rodzica na czas zapisu', 'Zapis rodzica zapisuje też jego nowe dzieci'], 'Unit of Work sam doda je do listy zmian. Z kaskadą REMOVE uważaj, bo kasuje cały łańcuch.'),
    95: Q('A', 'Unit of Work ma limit czasu 5 s. Co powinno się stać po jego przekroczeniu?', ['Wyjątek i rollback', 'Commit tego, co zdążyło się zapisać', 'Druga równoległa próba', 'Zmiana limitu na 10 s'], 'Lepiej szybko odmówić niż trzymać blokady i połączenie, gdy inni czekają.'),
    96: Q('C', 'Dlaczego warto mieć JEDNO miejsce z commit w całym projekcie?', ['Bo Java liczy wystąpienia słowa commit', 'Bo baza przyjmuje commit tylko z jednej klasy', 'Bo poprawka lub pomiar w tym miejscu działa wszędzie', 'Bo wtedy nie trzeba testować rollback'], 'Limit czasu, log i czynności po commit dodasz raz.'),
    97: Q('B', 'Kolejność w operacji: zmiana obiektu, flush, błąd, rollback. Co widzieli inni klienci?', ['Zmianę między flush a rollback', 'Nic, przy READ COMMITTED i wyżej', 'Tylko połowę zmiany', 'Błąd blokady przy każdym odczycie'], 'flush wysyła dane do bazy, ale bez commit nikt inny ich nie zobaczy.'),
    98: Q('D', 'Który objaw wskazuje na zbyt długo żyjącą sesję?', ['Krótkie nazwy tabel w logu', 'Dobre dane zaraz po starcie programu', 'Brak błędów przy zapisie', 'Rosnąca pamięć i nieaktualne dane'], 'Skróć ją do jednej transakcji, a w długich zadaniach czyść co porcję.'),
    99: Q('A', 'Która para jest dobrze dobrana?', ['Raport miesięczny: SQL i DTO; edycja zamówienia: obiekty i śledzenie', 'Raport miesięczny: tysiące encji; edycja: masowy UPDATE', 'Raport: transakcja z zapisem; edycja: brak transakcji', 'Raport: e-mail w lambdzie; edycja: wspólna sesja programu'], 'Do odczytu wielu danych nie potrzebujesz śledzenia. Przy edycji oszczędza ono ręcznej pracy.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Unit of Work to każda klasa, która ma metodę commit i rollback', 'Unit of Work sprawia, że e-maile też da się cofnąć', 'Unit of Work zbiera zmiany jednej operacji i zatwierdza je razem', 'Unit of Work działa tylko w Hibernate i nie da się go napisać samemu'], 'Prosta wersja to jedna metoda execute. Pełna śledzi też obiekty.'),
  },
  grafiki: [
    { plik: 'q-mapa', pytania: [5, 15, 40, 42], svg: ['tabele', { title: 'Identity map: jeden wiersz, jeden obiekt',
      alt: 'Pierwsze find pyta bazę i zapamiętuje obiekt. Drugie find oddaje ten sam obiekt bez zapytania, nawet gdy ktoś zmienił wiersz.',
      tables: [{ name: 'jedna sesja', cols: ['wywołanie', 'zapytanie do bazy', 'wynik'], rows: [['find(1)', 'SELECT', 'obiekt A'], ['find(1)', 'brak', 'ten sam A'], ['find(2)', 'SELECT', 'obiekt B'], ['nowa sesja, find(1)', 'SELECT', 'świeży obiekt']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'net', '3,1': 'net' } }], note: 'Mapa żyje tyle, co sesja.' }] },
    { plik: 'q-flush', pytania: [7, 17, 81, 97], svg: ['tabele', { title: 'Zmiana pola, flush, commit',
      alt: 'Po zmianie pola wie o niej tylko Java. Po flush widzi ją własna transakcja. Po commit widzą ją wszyscy.',
      tables: [{ name: 'cena 20 → 25', cols: ['po kroku', 'obiekt', 'moja transakcja', 'inni klienci'], rows: [['product.price = 25', '25', '20', '20'], ['flush()', '25', '25', '20'], ['commit()', '25', '25', '25']], cell: { '0,1': 'ok', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok', '2,3': 'ok' } }], note: 'Do commit wszystko można cofnąć.' }] },
    { plik: 'q-po', pytania: [9, 28, 29, 79], svg: ['przeplyw', { title: 'Gdzie wysłać e-mail?',
      alt: 'W lambdzie e-mail pójdzie nawet przy rollback. Po commit pójdzie tylko po udanym zapisie, ale przepadnie przy awarii. Zadanie w tabeli przetrwa awarię.',
      steps: [{ code: 'w lambdzie', lines: ['poszedł mimo', 'rollback'], tone: 'no' }, { code: 'po commit', lines: ['przepadnie,', 'gdy program padnie'], tone: 'host' }, { code: 'tabela zadań', lines: ['przetrwa awarię,', 'można ponowić'], tone: 'ok' }], note: 'Od najgorszego do najpewniejszego.' }] },
    { plik: 'q-gniazdo', pytania: [11, 33, 34, 71], svg: ['tabele', { title: 'execute w środku execute',
      alt: 'Nowe połączenie to osobna transakcja. Dołączenie daje jedną. Savepoint pozwala cofnąć tylko wewnętrzną część.',
      tables: [{ name: 'co się stanie, gdy zewnętrzna się cofnie?', cols: ['sposób', 'połączeń', 'wewnętrzna praca'], rows: [['nowe połączenie', '2', 'zostaje w bazie'], ['dołączenie', '1', 'też cofnięta'], ['savepoint', '1', 'też cofnięta'], ['zgłoszenie błędu', '1', 'w ogóle nie rusza']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok', '3,2': 'net' } }], note: 'Savepoint pozwala dodatkowo cofnąć samą wewnętrzną część.' }] },
    { plik: 'q-hib', pytania: [18, 19, 62, 84], svg: ['tabele', { title: 'Hibernate: czy zmiana pola się zapisze?',
      alt: 'Zarządzana encja w transakcji zapisze się sama. Nowy obiekt wymaga persist. Odłączony nie zapisze się bez merge.',
      tables: [{ name: 'stan encji', cols: ['stan', 'skąd się wziął', 'zmiana pola'], rows: [['nowa', 'new Product()', 'nie, potrzebne persist'], ['zarządzana', 'find w transakcji', 'tak, sama'], ['odłączona', 'po końcu sesji', 'nie, potrzebne merge'], ['usunięta', 'remove', 'pójdzie DELETE']], cell: { '0,2': 'host', '1,2': 'ok', '2,2': 'no', '3,2': 'host' } }], note: 'Nie zmieniaj encji „tylko do wyświetlenia”.' }] },
  ],
};
