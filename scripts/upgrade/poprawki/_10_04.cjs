// 10/04 DAO na JDBC: jeden mapRow, jedna metoda query, jasne wyjatki, zapis wielu wierszy, wspolne polaczenie, watki
const { A, M, J, tab, Q, DB, dao } = require('./_10_wspolne.cjs');
const USQL = 'CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE NOT NULL, imie VARCHAR(30));';
const PSQL = 'CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) NOT NULL, cena DECIMAL(10, 2), opis VARCHAR(50));';
const BD = ['java.math.BigDecimal'];
const QUERY = DB + `interface RowMapper<T> {
    T map(ResultSet row) throws SQLException;
}

static <T> List<T> query(Connection connection, String sql, RowMapper<T> mapper, Object... values) { // jedyna pętla po wynikach
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        try (ResultSet row = statement.executeQuery()) {
            List<T> result = new ArrayList<>();
            while (row.next()) result.add(mapper.map(row));
            return result;
        }
    } catch (SQLException e) {
        throw new DataException("Błąd odczytu, kod " + e.getSQLState(), e);
    }
}

`;
const USER = `record User(int id, String email, String name) {
}

`;
const RAW = USER + `static class UserDao {
    private static final String SELECT = "SELECT id, email, imie FROM uzytkownicy";
    private final Connection connection;

    UserDao(Connection connection) {
        this.connection = connection;
    }

    private User mapRow(ResultSet row) throws SQLException { // jedyne miejsce, które zna kolumny
        return new User(row.getInt("id"), row.getString("email"), row.getString("imie"));
    }

    User save(String email, String name) {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, email);
            statement.setString(2, name);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                keys.next();
                return new User(keys.getInt(1), email, name);
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Nie zapisano użytkownika " + email, e);
        }
    }

    Optional<User> findById(int id) {
        try (PreparedStatement statement = connection.prepareStatement(SELECT + " WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet row = statement.executeQuery()) {
                return row.next() ? Optional.of(mapRow(row)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Nie odczytano użytkownika nr " + id, e);
        }
    }

    List<User> findAll() {
        try (PreparedStatement statement = connection.prepareStatement(SELECT + " ORDER BY id"); ResultSet row = statement.executeQuery()) {
            List<User> users = new ArrayList<>();
            while (row.next()) users.add(mapRow(row));
            return users;
        } catch (SQLException e) {
            throw new IllegalStateException("Nie odczytano listy użytkowników", e);
        }
    }
}

`;
const UD = (extra = '') => QUERY + USER + dao('UserDao', `static final RowMapper<User> MAPPER = row -> new User(row.getInt("id"), row.getString("email"), row.getString("imie"));

User save(String email, String name) {
    return new User(insertKey(connection, "INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", email, name), email, name);
}

List<User> findAll() {
    return query(connection, "SELECT id, email, imie FROM uzytkownicy ORDER BY id", MAPPER);
}` + (extra && '\n\n' + extra));
const PD = (extra = '') => QUERY + `record Product(int id, String name, BigDecimal price) {
}

` + dao('ProductDao', `static final RowMapper<Product> MAPPER = row -> new Product(row.getInt("id"), row.getString("nazwa"), row.getBigDecimal("cena"));

Product save(String name, String price) {
    BigDecimal amount = new BigDecimal(price);
    return new Product(insertKey(connection, "INSERT INTO produkty (nazwa, cena) VALUES (?, ?)", name, amount), name, amount);
}

List<Product> findAll() {
    return query(connection, "SELECT id, nazwa, cena FROM produkty ORDER BY id", MAPPER);
}` + (extra && '\n\n' + extra));
const U = tab('uzytkownicy', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE, imie VARCHAR(10)', [[1, 'a@x.pl', 'Anna'], [2, 'o@x.pl', 'Olek']]);
const PR = tab('produkty', 'nazwa VARCHAR(10), cena INT', [['kubek', 20], ['talerz', null], ['miska', 30]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz umowę `UserDao`. Teraz zajrzysz do klasy, która wykonuje ją na bazie. Zobaczysz, że prawie każda metoda ma ten sam kształt, i nauczysz się nie pisać go w kółko.' },
    { naglowek: 'Konkretna implementacja DAO przez JDBC', nowyNaglowek: 'Z czego składa się DAO na JDBC', tekst: '- zapytanie ze znakami `?`,\n- wartości wstawiane przez `setString`, `setInt`…,\n- `mapRow`: jeden wiersz zamieniony na jeden obiekt,\n- `try (…)`, które zamyka polecenie i wynik,\n- `catch`, które zamienia `SQLException` na jasny wyjątek.' },
    { naglowek: 'Ten sam wzorzec, różne encje — jak formularz urzędowy', nowyNaglowek: 'Jak foremka do ciastek', tekst: 'Foremka jest jedna, a ciasto za każdym razem inne. W DAO foremką jest „przygotuj, wstaw wartości, przejdź po wierszach, zamknij”. Ciastem są zapytanie i sposób zamiany wiersza na obiekt. Zrób foremkę raz.' },
    { naglowek: 'Struktura typowej metody DAO', nowyNaglowek: 'Co robi jedna metoda', tekst: 'Od pytania do obiektu są cztery kroki:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'findById(7) krok po kroku',
      alt: 'Metoda przygotowuje zapytanie ze znakiem zapytania, wstawia 7, czyta wiersz i zamienia go w mapRow na obiekt User.',
      steps: [{ code: 'prepare', lines: ['SELECT … WHERE', 'id = ?'], tone: 'net' }, { code: 'setInt', lines: ['wstaw 7'], tone: 'net' }, { code: 'next()', lines: ['jest wiersz?', 'nie: empty'], tone: 'host' }, { code: 'mapRow', lines: ['wiersz → User'], tone: 'ok' }], note: 'try (…) zamyka wynik i polecenie, także gdy poleci wyjątek.' }] } },
    { naglowek: 'mapRow — zamiana wiersza na obiekt', nowyNaglowek: 'Praktyka: mapRow', tekst: 'Czyta bieżący wiersz i nie woła `next()`. Używają go wszystkie metody:', kod: `private static final String SELECT = "SELECT id, email, imie FROM uzytkownicy";

private User mapRow(ResultSet row) throws SQLException {
    return new User(row.getInt("id"), row.getString("email"), row.getString("imie"));
}
// findById: SELECT + " WHERE id = ?"
// findAll:  SELECT + " ORDER BY id"` },
    { naglowek: 'save() z RETURN_GENERATED_KEYS', nowyNaglowek: 'Praktyka: zapis z numerem', tekst: 'Numer nadaje baza, a metoda oddaje gotowy obiekt:', kod: `User save(String email, String name) {
    String sql = "INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)";
    try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
        statement.setString(1, email);
        statement.setString(2, name);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            keys.next();
            return new User(keys.getInt(1), email, name);
        }
    } catch (SQLException e) {
        throw new DataException("Nie zapisano użytkownika", e);   // e to przyczyna, nie gub jej
    }
}` },
    { naglowek: 'Co dzieje się przy wywołaniu metody DAO', nowyNaglowek: 'Jedna pętla dla wszystkich', tekst: 'Metoda `query(sql, mapper, wartości…)` ma w środku całą powtarzalną część. Nowe zapytanie to wtedy jedna linia.', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Co się powtarza, a co jest inne?',
      alt: 'Przygotowanie, wstawienie wartości, pętla, zamknięcie i zamiana wyjątku są zawsze takie same. Inne są tylko SQL, wartości i mapper.',
      tables: [{ name: 'części metody odczytu', cols: ['część', 'w każdej metodzie', 'gdzie'], rows: [['przygotuj, zamknij', 'tak samo', 'query()'], ['pętla while (next())', 'tak samo', 'query()'], ['catch SQLException', 'tak samo', 'query()'], ['tekst SQL i wartości', 'inaczej', 'argumenty'], ['wiersz → obiekt', 'inaczej', 'mapper']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'host' } }], note: 'To pomysł, na którym działa JdbcTemplate w Springu.' }] } },
    { naglowek: 'Współdzielenie Connection i bezpieczeństwo wątkowe', nowyNaglowek: 'Jedno połączenie, kilka DAO', tekst: '`UserDao` i `OrderDao` mogą dostać to samo połączenie. Wtedy oba zapisy mieszczą się w jednej transakcji. Ale jedno połączenie nie jest dla wielu wątków naraz: każdy wątek bierze własne.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `JdbcTemplate` i `JdbcClient` w Springu: gotowa foremka, piszesz SQL i mapper.\n- jOOQ i MyBatis: inne sposoby na ten sam kłopot.\n- Raporty i importy: często zwykły SQL nawet obok Hibernate.' },
    { naglowek: 'Pułapka: saveAll przerywane przez pierwszy błąd', nowyNaglowek: 'Pułapki', tekst: '- `saveAll` w pętli: przy błędzie część wierszy zostaje. Zdecyduj, czy to ma być wszystko albo nic, czy raport z odrzuconymi.\n- `mapRow` woła `next()`: gubisz co drugi wiersz.\n- `new DataException("błąd")` bez `e`: nikt nie znajdzie powodu.\n- `finally { connection.close(); }` w DAO: zamykasz cudze połączenie.\n- `SELECT *`: nowa kolumna zmienia wynik bez ostrzeżenia.' },
    { naglowek: 'saveAll bez obsługi błędu pojedynczego elementu', nowyNaglowek: 'Źle: połowa listy', tekst: 'Trzeci adres się powtarza. Dwa pierwsze są już zapisane, a reszty nikt nie spróbował:', kod: `void saveAll(List<User> users) {
    for (User user : users) {
        save(user.email(), user.name());   // autocommit: każdy zapis osobno
    }
}` },
    { naglowek: 'Poprawka: obsługa błędu wewnątrz pętli', nowyNaglowek: 'Dobrze: świadoma decyzja', tekst: 'Import z raportem idzie dalej. Zamówienie z pozycjami cofnij w całości:', kod: `// import: pomiń złe, zapisz resztę
for (User user : users) {
    try {
        save(user.email(), user.name());
        saved++;
    } catch (DataException e) {
        rejected.add(user.email());
    }
}

// zamówienie: wszystko albo nic (transakcją steruje usługa)
connection.setAutoCommit(false);
try {
    items.forEach(itemDao::save);
    connection.commit();
} catch (RuntimeException e) {
    connection.rollback();
    throw e;
}` },
    { naglowek: 'Kiedy wydzielić RowMapper, kiedy reuse PreparedStatement', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Jedno DAO, dwa zapytania: zwykłe metody z `mapRow`.\n- Kilka DAO: wspólne `query` i `RowMapper`.\n- Setki wierszy do zapisu: jedno polecenie i `addBatch`.\n- Projekt ze Springiem: `JdbcClient` zamiast własnych metod.' },
    { naglowek: 'Podsumowanie', tekst: 'Każda metoda DAO na JDBC robi to samo: przygotuj, wstaw, czytaj, zamknij. Kolumny zna tylko `mapRow`. Wyjątek dostaje jasny opis i zachowuje przyczynę. Połączenia DAO nie zamyka i nie zatwierdza, bo należy ono do kogoś wyżej.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz UserDao z metodą save, która oddaje użytkownika z numerem nadanym przez bazę.', hint: 'RETURN_GENERATED_KEYS i getGeneratedKeys().', solution: M(USQL, `UserDao users = new UserDao(connection);
System.out.println(users.save("a@x.pl", "Anna"));
System.out.println(users.save("o@x.pl", "Olek")); // id=2`, RAW) },
    2: { prompt: 'Dodaj findById, które korzysta z mapRow. Sprawdź numer, którego nie ma.', hint: 'row.next() ? Optional.of(…) : Optional.empty().', solution: M(USQL, `UserDao users = new UserDao(connection);
int id = users.save("a@x.pl", "Anna").id();
System.out.println(users.findById(id) + " " + users.findById(99));`, RAW) },
    3: { prompt: 'Dodaj findAll z tym samym mapRow. Porównaj pojedynczy odczyt z elementem listy.', hint: 'Rekordy porównują zawartość.', solution: M(USQL, `UserDao users = new UserDao(connection);
User anna = users.save("a@x.pl", "Anna");
users.save("o@x.pl", "Olek");
System.out.println(users.findAll());
System.out.println(users.findAll().getFirst().equals(anna) + " " + users.findById(anna.id()).orElseThrow().equals(anna)); // true true`, RAW) },
    4: { prompt: 'Zrób ProductDao według tego samego wzoru. Cenę trzymaj w BigDecimal.', hint: 'new BigDecimal("19.99"), z cudzysłowem.', solution: M(PSQL, `ProductDao products = new ProductDao(connection);
products.save("kubek", "19.99");
products.save("talerz", "30");
System.out.println(products.findAll()); // baza ma dwa miejsca po przecinku, więc 30.00`, PD(), BD) },
    5: { prompt: 'Sprawdź, że try zamyka polecenie także wtedy, gdy w środku poleci wyjątek.', hint: 'Zachowaj zmienną i zapytaj isClosed().', solution: M('CREATE TABLE produkty (nazwa VARCHAR(5));', `PreparedStatement kept = null;
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?)")) {
    kept = statement;
    statement.setString(1, "za długa nazwa");
    statement.executeUpdate();
} catch (SQLException e) {
    System.out.println("błąd " + e.getSQLState() + ", polecenie zamknięte: " + kept.isClosed()); // 22001, true
}`) },
    6: { prompt: 'Zamień SQLException na własny wyjątek z opisem i przyczyną. Wypisz oba.', hint: 'super(message, cause).', solution: M('', `try {
    findName(connection, 7);
} catch (DataException e) {
    System.out.println("opis: " + e.getMessage());
    System.out.println("przyczyna: kod " + ((SQLException) e.getCause()).getSQLState()); // 42S04: nie ma tabeli
}`, DB + `static String findName(Connection connection, int id) {
    try (PreparedStatement statement = connection.prepareStatement("SELECT imie FROM uzytkownicy WHERE id = ?")) {
        statement.setInt(1, id);
        try (ResultSet row = statement.executeQuery()) {
            return row.next() ? row.getString(1) : null;
        }
    } catch (SQLException e) {
        throw new DataException("Nie odczytano użytkownika nr " + id, e);
    }
}

`) },
    7: { prompt: 'Zrób BookDao z trzema odczytami, które mają wspólną listę kolumn i mapper.', hint: 'Stała SELECT i końcówki zapytań.', solution: M("CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(20), autor VARCHAR(20)); INSERT INTO ksiazki VALUES (1, 'Lalka', 'Prus'), (2, 'Potop', 'Sienkiewicz'), (3, 'Faraon', 'Prus');", `BookDao books = new BookDao(connection);
System.out.println(books.findById(2));
System.out.println(books.findByAuthor("Prus"));
System.out.println(books.findAll().size());`, QUERY + `record Book(int id, String title, String author) {
}

` + dao('BookDao', `static final String SELECT = "SELECT id, tytul, autor FROM ksiazki ";
static final RowMapper<Book> MAPPER = row -> new Book(row.getInt("id"), row.getString("tytul"), row.getString("autor"));

Optional<Book> findById(int id) {
    return query(connection, SELECT + "WHERE id = ?", MAPPER, id).stream().findFirst();
}

List<Book> findByAuthor(String author) {
    return query(connection, SELECT + "WHERE autor = ? ORDER BY tytul", MAPPER, author);
}

List<Book> findAll() {
    return query(connection, SELECT + "ORDER BY id", MAPPER);
}`)) },
    8: { prompt: 'Zapisz pięć produktów i zbierz ich numery. Sprawdź, że są różne, zamiast zakładać 1, 2, 3.', hint: 'Set o rozmiarze 5.', solution: M(PSQL, `ProductDao products = new ProductDao(connection);
List<Integer> ids = new ArrayList<>();
for (int i = 1; i <= 5; i++) ids.add(products.save("towar " + i, "10").id());
System.out.println(ids + ", różnych " + new HashSet<>(ids).size());
System.out.println("zapisane w bazie: " + products.findAll().stream().map(Product::id).toList().equals(ids));`, PD(), [...BD, 'java.util.HashSet']) },
    9: { prompt: 'Dodaj listę posortowaną po adresie. Sortuj w bazie.', hint: 'ORDER BY email, id.', solution: M(USQL, `UserDao users = new UserDao(connection);
for (String email : List.of("z@x.pl", "a@x.pl", "m@x.pl")) users.save(email, "Osoba");
System.out.println(users.findAllByEmailOrder().stream().map(User::email).toList());`, UD(`List<User> findAllByEmailOrder() {
    return query(connection, "SELECT id, email, imie FROM uzytkownicy ORDER BY email", MAPPER);
}`)) },
    10: { prompt: 'Użyj dwóch DAO w jednym programie. Wypisz, co mają wspólne.', hint: 'Te same metody pomocnicze, inne SQL i mapper.', solution: M("CREATE TABLE miasta (nazwa VARCHAR(10)); INSERT INTO miasta VALUES ('Lublin'); CREATE TABLE ceny (kwota INT); INSERT INTO ceny VALUES (20), (30);", `System.out.println(new CityDao(connection).findAll() + " " + new PriceDao(connection).findAll());
// wspólne: połączenie, pętla, zamykanie i wyjątki. Różne: jedno zapytanie i jeden mapper`, QUERY + dao('CityDao', `List<String> findAll() {
    return query(connection, "SELECT nazwa FROM miasta", row -> row.getString("nazwa"));
}`) + dao('PriceDao', `List<Integer> findAll() {
    return query(connection, "SELECT kwota FROM ceny ORDER BY kwota", row -> row.getInt("kwota"));
}`)) },
    11: { prompt: 'Zapisz i odczytaj produkt bez opisu i bez ceny. Pokaż, czym grozi getInt.', hint: 'getObject(kolumna, Integer.class).', solution: M("CREATE TABLE produkty (nazwa VARCHAR(10), cena INT, opis VARCHAR(20)); INSERT INTO produkty VALUES ('kubek', NULL, NULL);", `try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT nazwa, cena, opis FROM produkty")) {
    row.next();
    System.out.println("getInt: " + row.getInt("cena"));                        // 0, jakby był za darmo
    System.out.println("getObject: " + row.getObject("cena", Integer.class));   // null
    System.out.println("opis: " + Optional.ofNullable(row.getString("opis")).orElse("brak opisu"));
}`) },
    12: { prompt: 'Dodaj update, które oddaje, czy użytkownik istniał.', hint: 'executeUpdate() == 1.', solution: M(USQL, `UserDao users = new UserDao(connection);
User anna = users.save("a@x.pl", "Anna");
System.out.println(users.update(new User(anna.id(), "anna@x.pl", "Anna Maria")) + " " + users.update(new User(99, "x@x.pl", "Nikt"))); // true false
System.out.println(users.findAll());`, UD(`boolean update(User user) {
    return run(connection, "UPDATE uzytkownicy SET email = ?, imie = ? WHERE id = ?", user.email(), user.name(), user.id()) == 1;
}`)) },
    13: { prompt: 'Dodaj usuwanie i sprawdź listę przed i po.', hint: 'Drugie usunięcie tego samego numeru ma dać false.', solution: M(USQL, `UserDao users = new UserDao(connection);
for (String name : List.of("Anna", "Olek", "Ewa")) users.save(name.toLowerCase() + "@x.pl", name);
System.out.println(users.findAll().stream().map(User::name).toList());
System.out.println(users.deleteById(2) + " " + users.deleteById(2));
System.out.println(users.findAll().stream().map(User::name).toList());`, UD(`boolean deleteById(int id) {
    return run(connection, "DELETE FROM uzytkownicy WHERE id = ?", id) == 1;
}`)) },
    14: { prompt: 'Znajdź produkt po nazwie. Co zrobisz, gdy pasują dwa?', hint: 'Dwa wyniki to sygnał, że brakuje UNIQUE.', solution: M(PSQL, `ProductDao products = new ProductDao(connection);
products.save("kubek", "20");
System.out.println(products.findByName("kubek").isPresent() + " " + products.findByName("talerz").isPresent());
products.save("kubek", "25");
try {
    products.findByName("kubek");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // lepsze niż cichy wybór pierwszego
}`, PD(`Optional<Product> findByName(String name) {
    List<Product> found = query(connection, "SELECT id, nazwa, cena FROM produkty WHERE nazwa = ?", MAPPER, name);
    if (found.size() > 1) throw new IllegalStateException("Produktów o nazwie " + name + " jest " + found.size());
    return found.stream().findFirst();
}`), BD) },
    15: { prompt: 'Zapisz listę w pętli, gdy trzeci adres się powtarza. Ile wierszy zostanie w bazie?', hint: 'Autocommit zatwierdza każdy zapis osobno.', solution: M(USQL, `UserDao users = new UserDao(connection);
try {
    for (String email : List.of("a@x.pl", "o@x.pl", "a@x.pl", "e@x.pl")) users.save(email, "Osoba");
} catch (DataException e) {
    System.out.println(e.getMessage() + ", w bazie " + users.findAll().size()); // 23505, 2: połowa listy
}`, UD()) },
    16: { prompt: 'Użyj jednego mappera w dwóch klasach: w DAO i w raporcie z JOIN.', hint: 'Kolumny muszą mieć te same nazwy.', solution: M("CREATE TABLE uzytkownicy (id INT, email VARCHAR(20), imie VARCHAR(10)); CREATE TABLE zamowienia (nr INT, klient INT); INSERT INTO uzytkownicy VALUES (1, 'a@x.pl', 'Anna'), (2, 'o@x.pl', 'Olek'); INSERT INTO zamowienia VALUES (10, 2);", `System.out.println(query(connection, "SELECT id, email, imie FROM uzytkownicy WHERE id = ?", UserRows.MAPPER, 1));
System.out.println(query(connection, "SELECT u.id, u.email, u.imie FROM uzytkownicy u JOIN zamowienia z ON z.klient = u.id", UserRows.MAPPER)); // tylko kupujący`, QUERY + USER + `static final class UserRows {
    static final RowMapper<User> MAPPER = row -> new User(row.getInt("id"), row.getString("email"), row.getString("imie"));

    private UserRows() {
    }
}

`) },
    17: { prompt: 'Dodaj do opisu błędu dane, które pomogą go znaleźć. Czego tam nie wpisywać?', hint: 'Numer i nazwa operacji tak, hasła i pełne dane osoby nie.', solution: M(USQL, `new UserDao(connection).save("a@x.pl", "Anna");
try {
    register(connection, 41, "a@x.pl", "Anna");
} catch (DataException e) {
    System.out.println(e.getMessage()); // wiersz 41 da się znaleźć w pliku
}`, UD() + `static void register(Connection connection, int line, String email, String name) {
    try {
        new UserDao(connection).save(email, name);
    } catch (DataException e) {
        throw new DataException("Import, wiersz " + line + ": nie zapisano użytkownika", e.getCause()); // bez adresu i hasła
    }
}

`) },
    18: { prompt: 'Podaj jedno połączenie dwóm DAO i cofnij oba zapisy razem.', hint: 'setAutoCommit(false) i rollback() poza DAO.', solution: M('CREATE TABLE zamowienia (nr INT); CREATE TABLE magazyn (towar VARCHAR(10), sztuk INT CHECK (sztuk >= 0)); INSERT INTO magazyn VALUES (\'kubek\', 1);', `connection.setAutoCommit(false);
try {
    new OrderDao(connection).insert(1);
    new StockDao(connection).take("kubek", 5); // tyle nie ma
    connection.commit();
} catch (DataException e) {
    connection.rollback();
    System.out.println(e.getMessage());
}
System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", sztuk " + number(connection, "SELECT sztuk FROM magazyn")); // 0 i 1`, DB + dao('OrderDao', `void insert(int number) {
    run(connection, "INSERT INTO zamowienia VALUES (?)", number);
}`) + dao('StockDao', `void take(String item, int count) {
    run(connection, "UPDATE magazyn SET sztuk = sztuk - ? WHERE towar = ?", count, item);
}`)) },
    19: { prompt: 'Znajdź trzy najdroższe produkty. Co z produktami bez ceny i z remisem?', hint: 'NULLS LAST i drugi warunek sortowania.', solution: M(PSQL + " INSERT INTO produkty (nazwa, cena) VALUES ('kubek', 20), ('talerz', NULL), ('waza', 90), ('miska', 20), ('garnek', 120);", `System.out.println(new ProductDao(connection).findMostExpensive(3).stream().map(Product::name).toList()); // [garnek, waza, kubek]`, PD(`List<Product> findMostExpensive(int limit) {
    return query(connection, "SELECT id, nazwa, cena FROM produkty ORDER BY cena DESC NULLS LAST, id LIMIT ?", MAPPER, limit);
}`), BD) },
    20: { prompt: 'Zbierz powtarzające się catch w jednej metodzie, która dostaje operację.', hint: 'Interfejs funkcyjny z throws SQLException.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(10));', `int added = attempt("dodanie produktu", () -> connection.createStatement().executeUpdate("INSERT INTO produkty VALUES ('kubek')"));
System.out.println("dodane " + added);
try {
    attempt("odczyt cen", () -> connection.createStatement().executeQuery("SELECT cena FROM produkty"));
} catch (DataException e) {
    System.out.println(e.getMessage()); // 42S22: nie ma takiej kolumny
}`, `static class DataException extends RuntimeException {
    DataException(String message, Throwable cause) {
        super(message, cause);
    }
}

interface SqlAction<T> {
    T run() throws SQLException;
}

static <T> T attempt(String what, SqlAction<T> action) {
    try {
        return action.run();
    } catch (SQLException e) {
        throw new DataException("Nie udało się: " + what + " (" + e.getSQLState() + ")", e);
    }
}

`) },
    21: { prompt: 'Napisz całe CustomerDao: dodaj, znajdź, lista, zmień, usuń. Przejdź przez wszystkie metody.', hint: 'Każda metoda to jedna lub dwie linie, gdy masz query i run.', solution: M('CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(10), miasto VARCHAR(10));', `CustomerDao customers = new CustomerDao(connection);
int anna = customers.insert("Anna", "Lublin");
customers.insert("Olek", "Gdynia");
System.out.println(customers.findById(anna));
System.out.println(customers.update(new Customer(anna, "Anna", "Radom")) + " " + customers.findAll());
System.out.println(customers.deleteById(anna) + " " + customers.findById(anna));`, QUERY + `record Customer(int id, String name, String city) {
}

` + dao('CustomerDao', `static final RowMapper<Customer> MAPPER = row -> new Customer(row.getInt("id"), row.getString("imie"), row.getString("miasto"));

int insert(String name, String city) {
    return insertKey(connection, "INSERT INTO klienci (imie, miasto) VALUES (?, ?)", name, city);
}

Optional<Customer> findById(int id) {
    return query(connection, "SELECT id, imie, miasto FROM klienci WHERE id = ?", MAPPER, id).stream().findFirst();
}

List<Customer> findAll() {
    return query(connection, "SELECT id, imie, miasto FROM klienci ORDER BY id", MAPPER);
}

boolean update(Customer customer) {
    return run(connection, "UPDATE klienci SET imie = ?, miasto = ? WHERE id = ?", customer.name(), customer.city(), customer.id()) == 1;
}

boolean deleteById(int id) {
    return run(connection, "DELETE FROM klienci WHERE id = ?", id) == 1;
}`)) },
    22: { prompt: 'Policz wartość zamówienia razem z pozycjami. Zamówienie bez pozycji ma dać zero.', hint: 'LEFT JOIN, SUM i COALESCE.', solution: M("CREATE TABLE zamowienia (nr INT, klient VARCHAR(10)); CREATE TABLE pozycje (nr INT, cena INT, sztuk INT); INSERT INTO zamowienia VALUES (1, 'Anna'), (2, 'Olek'); INSERT INTO pozycje VALUES (1, 20, 2), (1, 30, 1);", `for (int number : new int[]{1, 2, 9}) System.out.println(findTotal(connection, number)); // 70, 0, empty`, QUERY + `record OrderTotal(int number, String customer, long total) {
}

static Optional<OrderTotal> findTotal(Connection connection, int number) {
    return query(connection, "SELECT z.nr, z.klient, COALESCE(SUM(p.cena * p.sztuk), 0) AS razem FROM zamowienia z LEFT JOIN pozycje p ON p.nr = z.nr WHERE z.nr = ? GROUP BY z.nr, z.klient",
            row -> new OrderTotal(row.getInt("nr"), row.getString("klient"), row.getLong("razem")), number).stream().findFirst();
}

`) },
    23: { prompt: 'Porównaj zapis 2000 wierszy pojedynczo i paczką. Sprawdź, że oba sposoby zapisały wszystko.', hint: 'addBatch, executeBatch i jedna transakcja.', solution: M('CREATE TABLE liczby (n INT);', `long start = System.nanoTime();
for (int i = 0; i < 2_000; i++) run(connection, "INSERT INTO liczby VALUES (?)", i);
long single = System.nanoTime() - start;
start = System.nanoTime();
connection.setAutoCommit(false);
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) {
    for (int i = 0; i < 2_000; i++) {
        statement.setInt(1, i);
        statement.addBatch();
    }
    statement.executeBatch();
}
connection.commit();
long batch = System.nanoTime() - start;
System.out.println("wierszy " + number(connection, "SELECT COUNT(*) FROM liczby") + ", zmierzone " + (single > 0 && batch > 0));
// wypisz sobie oba czasy; przez sieć paczka zyskuje najwięcej, bo oszczędza podróże`, DB) },
    24: { prompt: 'Niech mapper zgłosi zły wiersz z jego numerem, zamiast tworzyć obiekt bez ceny.', hint: 'IllegalStateException z numerem id.', solution: M("CREATE TABLE produkty (id INT, nazwa VARCHAR(10), cena INT); INSERT INTO produkty VALUES (1, 'kubek', 20), (2, 'talerz', NULL);", `try {
    query(connection, "SELECT id, nazwa, cena FROM produkty ORDER BY id", MAPPER);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
System.out.println(query(connection, "SELECT id, nazwa, cena FROM produkty WHERE cena IS NOT NULL", MAPPER)); // albo świadomie pomiń`, QUERY + `record Product(String name, int price) {
}

static final RowMapper<Product> MAPPER = row -> {
    Integer price = row.getObject("cena", Integer.class);
    if (price == null) throw new IllegalStateException("Produkt nr " + row.getInt("id") + " nie ma ceny");
    return new Product(row.getString("nazwa"), price);
};

`) },
    25: { prompt: 'Zrób DAO, które działa na tabeli głównej i archiwum. Nie pozwól podać dowolnej nazwy.', hint: 'enum z nazwami tabel, bo ? nie działa dla nazw.', solution: M("CREATE TABLE zamowienia (nr INT); CREATE TABLE zamowienia_archiwum (nr INT); INSERT INTO zamowienia VALUES (1), (2); INSERT INTO zamowienia_archiwum VALUES (3);", `for (OrderTable table : OrderTable.values()) System.out.println(table + ": " + number(connection, "SELECT COUNT(*) FROM " + table.sqlName));
try {
    OrderTable.valueOf("uzytkownicy; DROP TABLE zamowienia");
} catch (IllegalArgumentException e) {
    System.out.println("spoza listy: odrzucone");
}`, DB + `enum OrderTable {
    CURRENT("zamowienia"), ARCHIVE("zamowienia_archiwum");

    final String sqlName;

    OrderTable(String sqlName) {
        this.sqlName = sqlName;
    }
}

`) },
    26: { prompt: 'Zapisz zamówienie z pozycjami w jednej transakcji. Druga próba ma złą pozycję.', hint: 'Po błędzie policz wiersze w obu tabelach.', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(10)); CREATE TABLE pozycje (nr INT, towar VARCHAR(10) NOT NULL);', `save(connection, "Anna", "kubek", "talerz");
save(connection, "Olek", "miska", null);
System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + number(connection, "SELECT COUNT(*) FROM pozycje")); // 1 i 2`, DB + `static void save(Connection connection, String customer, String... items) throws SQLException {
    connection.setAutoCommit(false);
    try {
        int number = insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customer);
        for (String item : items) run(connection, "INSERT INTO pozycje VALUES (?, ?)", number, item);
        connection.commit();
        System.out.println(customer + ": zapisane");
    } catch (DataException e) {
        connection.rollback();
        System.out.println(customer + ": cofnięte, " + e.getMessage());
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    27: { prompt: 'Napisz ogólne queryOne: brak wiersza to empty, jeden to wynik, dwa to błąd.', hint: 'Po pierwszym wierszu zapytaj jeszcze raz next().', solution: M("CREATE TABLE miasta (kod VARCHAR(2), nazwa VARCHAR(10)); INSERT INTO miasta VALUES ('LU', 'Lublin'), ('GD', 'Gdynia'), ('GD', 'Gdańsk');", `for (String code : List.of("LU", "XX", "GD")) {
    try {
        System.out.println(code + " " + queryOne(connection, "SELECT nazwa FROM miasta WHERE kod = ?", row -> row.getString(1), code));
    } catch (IllegalStateException e) {
        System.out.println(code + " " + e.getMessage());
    }
}`, QUERY + `static <T> Optional<T> queryOne(Connection connection, String sql, RowMapper<T> mapper, Object... values) {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        try (ResultSet row = statement.executeQuery()) {
            if (!row.next()) return Optional.empty();
            T result = mapper.map(row);
            if (row.next()) throw new IllegalStateException("więcej niż jeden wynik");
            return Optional.of(result);
        }
    } catch (SQLException e) {
        throw new DataException("Błąd odczytu, kod " + e.getSQLState(), e);
    }
}

`) },
    28: { prompt: 'Zapisz listę z dwoma złymi wpisami i zrób raport: co zapisano, co odrzucono i czemu.', hint: 'try w środku pętli.', solution: M(USQL, `UserDao users = new UserDao(connection);
int saved = 0;
Map<String, String> rejected = new LinkedHashMap<>();
int line = 0;
for (String email : Arrays.asList("a@x.pl", "a@x.pl", null, "o@x.pl")) {
    line++;
    try {
        users.save(email, "Osoba");
        saved++;
    } catch (DataException e) {
        String code = ((SQLException) e.getCause()).getSQLState();
        rejected.put("wiersz " + line, code.equals("23505") ? "powtórzony adres" : "brak adresu");
    }
}
System.out.println("zapisane " + saved + ", odrzucone " + rejected);`, UD(), ['java.util.Arrays']) },
    29: { prompt: 'Uruchom dwa wątki, każdy z własnym połączeniem, i zapisz razem 100 wierszy.', hint: 'Baza H2 z nazwą i DB_CLOSE_DELAY=-1 jest wspólna dla połączeń.', solution: A(DB + `static final String URL = "jdbc:h2:mem:watki;DB_CLOSE_DELAY=-1";

static void save50(String name) {
    try (Connection connection = DriverManager.getConnection(URL)) { // własne połączenie wątku
        for (int i = 0; i < 50; i++) run(connection, "INSERT INTO wpisy (kto) VALUES (?)", name);
    } catch (SQLException e) {
        throw new DataException("Brak połączenia", e);
    }
}

`, `try (Connection connection = DriverManager.getConnection(URL)) {
    run(connection, "CREATE TABLE wpisy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, kto VARCHAR(10))");
    Thread first = Thread.ofPlatform().start(() -> save50("pierwszy"));
    Thread second = Thread.ofPlatform().start(() -> save50("drugi"));
    first.join();
    second.join();
    System.out.println("wierszy " + number(connection, "SELECT COUNT(*) FROM wpisy") + ", różnych numerów " + number(connection, "SELECT COUNT(DISTINCT id) FROM wpisy")); // 100 i 100
}`, 'Exception', ['java.sql.*']) },
    30: { prompt: 'Złóż mini-sklep: dwa DAO na wspólnym query, zamówienie w transakcji, raport z JOIN i obsługa nieznanego klienta.', hint: 'Połącz zadania 16, 18, 21 i 22.', solution: M('CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT NOT NULL REFERENCES klienci (id), kwota INT CHECK (kwota > 0));', `CustomerDao customers = new CustomerDao(connection);
OrderDao orders = new OrderDao(connection);
int anna = customers.insert("Anna");
customers.insert("Olek");
System.out.println("zapisane: " + saveAll(connection, orders, anna, 120, 80));
System.out.println("zapisane: " + saveAll(connection, orders, anna, 50, -1)); // druga kwota zła, więc cofnięte obie
System.out.println("zapisane: " + saveAll(connection, orders, 99, 50));      // nie ma takiego klienta
System.out.println(orders.totals());`, QUERY + `record Total(String customer, int orders, long amount) {
}

` + dao('CustomerDao', `int insert(String name) {
    return insertKey(connection, "INSERT INTO klienci (imie) VALUES (?)", name);
}`) + dao('OrderDao', `void insert(int customer, int amount) {
    insertKey(connection, "INSERT INTO zamowienia (klient, kwota) VALUES (?, ?)", customer, amount);
}

List<Total> totals() { // także klienci bez zamówień
    return query(connection, "SELECT k.imie, COUNT(z.nr) AS ile, COALESCE(SUM(z.kwota), 0) AS razem FROM klienci k LEFT JOIN zamowienia z ON z.klient = k.id GROUP BY k.id, k.imie ORDER BY k.id",
            row -> new Total(row.getString("imie"), row.getInt("ile"), row.getLong("razem")));
}`) + `static boolean saveAll(Connection connection, OrderDao orders, int customer, int... amounts) throws SQLException {
    connection.setAutoCommit(false);
    try {
        for (int amount : amounts) orders.insert(customer, amount);
        connection.commit();
        return true;
    } catch (DataException e) {
        connection.rollback();
        System.out.println(e.getMessage()); // 23513 to CHECK, 23506 to klucz obcy
        return false;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Co robi mapRow?', ['Przesuwa wynik na kolejny wiersz i zamyka go', 'Zamienia bieżący wiersz na jeden obiekt', 'Zapisuje obiekt jako nowy wiersz w tabeli', 'Rysuje mapę połączeń między tabelami'], 'O przesuwanie dba metoda, która go woła. Dlatego ten sam mapRow pasuje do findById i do findAll.'),
    2: J('C', 'Mapper sam woła next(). Co wypisze:', ['[Anna, Olek]', '[Anna]', '[Olek]', 'Błąd'], 'Pętla stanęła na Annie, a mapper od razu przeskoczył na Olka. Co drugi wiersz znika.', `ResultSet row = connection.createStatement().executeQuery("SELECT imie FROM uzytkownicy ORDER BY id");
List<String> names = new ArrayList<>();
while (row.next()) {
    row.next();                       // niepotrzebne, zrobione w mapperze
    names.add(row.getString("imie"));
}
System.out.println(names);`, [U]),
    3: J('A', 'Co wypisze:', ['0', 'null', '20', 'Błąd'], 'getInt zamienia NULL na zero, więc talerz wygląda na darmowy. Użyj getObject("cena", Integer.class).', `ResultSet row = connection.createStatement().executeQuery("SELECT cena FROM produkty WHERE nazwa = 'talerz'");
row.next();
System.out.println(row.getInt("cena"));`, [PR]),
    4: J('D', 'Co się stanie?', ['Wypisze null', 'Wypisze Anna', 'Wypisze pusty tekst', 'SQLException, bo nikt nie zawołał next()'], 'Na początku wynik stoi przed pierwszym wierszem. Dopiero next() ustawia go na wierszu.', `ResultSet row = connection.createStatement().executeQuery("SELECT imie FROM uzytkownicy WHERE id = 1");
System.out.println(row.getString("imie"));`, [U], { ocz: 'BLAD 02000' }),
    5: J('B', 'Co się stanie?', ['Wypisze Anna', 'SQLException, w wyniku nie ma takiej kolumny', 'Wypisze null', 'Wypisze name'], 'Kolumna nazywa się imie, a name to pole rekordu. Kompilator nie sprawdza nazw wpisanych w cudzysłowie.', `ResultSet row = connection.createStatement().executeQuery("SELECT imie FROM uzytkownicy");
row.next();
System.out.println(row.getString("name"));`, [U], { ocz: 'BLAD 42S22' }),
    6: J('C', 'Zapis w pętli, trzeci adres się powtarza. Ile wierszy zostanie?', ['4', '0', '2', 'Błąd'], 'Autocommit zatwierdził dwa pierwsze zapisy. Trzeci rzucił wyjątek, a czwartego nikt nie spróbował.', `try {
    for (String email : List.of("a", "b", "a", "c")) {
        connection.createStatement().executeUpdate("INSERT INTO adresy VALUES ('" + email + "')");
    }
} catch (SQLException e) { }
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM adresy");
row.next();
System.out.println(row.getInt(1));`, [tab('adresy', 'email VARCHAR(5) UNIQUE', [])]),
    7: J('A', 'Teraz try jest w środku pętli. Ile wierszy zostanie?', ['3', '2', '4', '0'], 'Odpadła tylko powtórka „a”. Zapisały się a, b i c, więc taki układ pasuje do importu z raportem.', `for (String email : List.of("a", "b", "a", "c")) {
    try {
        connection.createStatement().executeUpdate("INSERT INTO adresy VALUES ('" + email + "')");
    } catch (SQLException e) { }
}
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM adresy");
row.next();
System.out.println(row.getInt(1));`, [tab('adresy', 'email VARCHAR(5) UNIQUE', [])]),
    8: J('D', 'Pętla w jednej transakcji i rollback przy błędzie. Ile wierszy zostanie?', ['2', '3', '4', '0'], 'Wszystko albo nic: powtórka cofnęła także „a” i „b”. Tak zapisuj zamówienie z pozycjami.', `connection.setAutoCommit(false);
try {
    for (String email : List.of("a", "b", "a", "c")) {
        connection.createStatement().executeUpdate("INSERT INTO adresy VALUES ('" + email + "')");
    }
    connection.commit();
} catch (SQLException e) {
    connection.rollback();
}
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM adresy");
row.next();
System.out.println(row.getInt(1));`, [tab('adresy', 'email VARCHAR(5) UNIQUE', [])]),
    9: J('B', 'Co wypisze:', ['false', 'true', 'Błąd', 'null'], 'Po wyjściu z try polecenie jest zamknięte. Nie trzeba pisać close() i nie da się o nim zapomnieć.', `PreparedStatement kept;
try (PreparedStatement statement = connection.prepareStatement("SELECT 1")) {
    kept = statement;
}
System.out.println(kept.isClosed());`),
    10: J('C', 'Co wypisze:', ['true', 'Błąd', 'false', 'null'], 'try zamknęło tylko polecenie. Połączenie należy do tego, kto je otworzył, i może obsłużyć następne DAO.', `try (PreparedStatement statement = connection.prepareStatement("SELECT 1")) {
    statement.executeQuery();
}
System.out.println(connection.isClosed());`),
    11: J('A', 'Co wypisze:', ['3', '1', '2', 'Błąd'], 'W tabeli były dwa wiersze, a baza nadała kolejny numer i oddała go przez getGeneratedKeys().', `connection.createStatement().execute("CREATE TABLE koty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(10))");
connection.createStatement().execute("INSERT INTO koty (imie) VALUES ('Mruczek'), ('Filemon')");
PreparedStatement statement = connection.prepareStatement("INSERT INTO koty (imie) VALUES (?)", Statement.RETURN_GENERATED_KEYS);
statement.setString(1, "Bonifacy");
statement.executeUpdate();
ResultSet keys = statement.getGeneratedKeys();
keys.next();
System.out.println(keys.getInt(1));`),
    12: J('D', 'Co się stanie?', ['Wypisze []', 'Wypisze [Anna]', 'Wypisze [null]', 'SQLException, nie podano wartości dla ?'], 'Zapytanie ma znak ?, a nikt nie zawołał setInt. Baza nie zgadnie wartości.', `PreparedStatement statement = connection.prepareStatement("SELECT imie FROM uzytkownicy WHERE id = ?");
ResultSet row = statement.executeQuery();
System.out.println(row.next());`, [U], { ocz: 'BLAD 90012' }),
    13: J('B', 'Co wypisze:', ['23505 null', 'adres zajęty 23505', 'null 23505', 'Błąd'], 'Opis jest dla człowieka, a kod siedzi w przyczynie. Dlatego e podaje się jako drugi argument.', `RuntimeException error = new RuntimeException("adres zajęty", new SQLException("Unique", "23505"));
System.out.println(error.getMessage() + " " + ((SQLException) error.getCause()).getSQLState());`),
    14: J('C', 'Co wypisze:', ['23505', 'Unique', 'null', 'Błąd'], 'Nikt nie podał przyczyny, więc getCause() oddaje null. W logu zostaje „błąd zapisu” i zgadywanka.', `RuntimeException error;
try {
    throw new SQLException("Unique", "23505");
} catch (SQLException e) {
    error = new RuntimeException("błąd zapisu");
}
System.out.println(error.getCause());`),
    15: Q('A', 'Lista kolumn SELECT jest wpisana w pięciu metodach. Jak to uprościć?', ['Stała SELECT i dopisywane końcówki WHERE lub ORDER BY', 'SELECT * w każdej z pięciu metod', 'Jedna metoda, która pobiera wszystko i filtruje w Javie', 'Pięć mapperów, po jednym na metodę'], 'Nowa kolumna to wtedy zmiana w dwóch miejscach: w stałej i w mapperze.'),
    16: Q('D', 'Kto powinien zamknąć Connection podane w konstruktorze DAO?', ['DAO po każdej swojej metodzie', 'DAO, ale tylko po zapisie do bazy', 'Baza, gdy uzna, że to koniec', 'Ten, kto je otworzył'], 'Inaczej drugie DAO w tej samej operacji dostanie zamknięte połączenie.'),
    17: Q('B', 'Dwa wątki używają jednego Connection. Co może się stać?', ['Zapytania wykonają się dwa razy szybciej', 'rollback jednego cofnie zapis drugiego', 'Każdy dostanie automatycznie własną kopię', 'Baza poprosi o drugie hasło'], 'Transakcja należy do połączenia, a nie do wątku. Daj każdemu osobne, zwykle z puli.'),
    18: Q('C', 'Piąte DAO, piąty raz ta sama pętla while (row.next()). Co zrobić?', ['Skopiować ją jeszcze raz, bo jest sprawdzona', 'Zastąpić ją pętlą for od 0 do 100', 'Wspólna metoda query(sql, mapper, wartości)', 'Przenieść pętlę do usługi'], 'Poprawka, np. zamykanie wyniku, trafia wtedy od razu do wszystkich DAO.'),
    19: Q('A', 'Dlaczego RowMapper ma w metodzie throws SQLException?', ['Bo row.getString() może go rzucić', 'Bo każdy interfejs musi coś rzucać', 'Żeby mapper mógł zamknąć połączenie', 'Bo inaczej nie da się zwrócić listy'], 'Wyjątek łapie dopiero query(). Zwykła Function nie pozwala na wyjątki sprawdzane.'),
    20: Q('D', 'mapper: row -> new User(row.getInt(1), row.getString(2)). Co jest kruche?', ['Lambda nie może tworzyć obiektów klasy z tego samego pliku', 'getInt działa tylko z nazwą', 'Rekord nie przyjmuje liczb', 'Zmiana kolejności kolumn w SELECT pomyli pola'], 'Nazwa kolumny lepiej chroni przed pomyłką. Numery zostaw dla zapytań z jedną wartością.'),
    21: Q('B', 'Co wpisać w opisie wyjątku przy nieudanym odczycie zamówienia?', ['Pełne dane klienta razem z hasłem', 'Operację i numer zamówienia', 'Słowo „błąd”, reszta jest w kodzie', 'Całą zawartość tabeli zamówień'], 'Numer pozwala odtworzyć kłopot. Danych osób i haseł w logach nie zapisuj.'),
    22: Q('C', 'save() oddaje void. Czego nie zrobi wywołujący?', ['Nie zapisze drugiego obiektu na tym samym połączeniu', 'Nie złapie wyjątku', 'Nie poda klientowi numeru nowego zamówienia', 'Nie zamknie programu'], 'Oddaj obiekt z numerem. Pytanie SELECT MAX(id) mogłoby dać cudzy numer.'),
    23: Q('A', 'DAO robi connection.commit() po każdym zapisie. Kiedy to zaboli?', ['Gdy dwa zapisy mają się udać razem', 'Gdy tabela ma mniej niż dwie kolumny', 'Gdy zapisujesz tylko raz dziennie', 'Nigdy, commit jest zawsze potrzebny'], 'Po błędzie w drugim zapisie pierwszego nie da się już cofnąć. Zatwierdza ten, kto zna całość.'),
    24: Q('D', 'Nazwa tabeli jako parametr konstruktora DAO: skąd może pochodzić?', ['Z adresu strony wpisanego przez użytkownika', 'Z pola w formularzu, jeśli jest krótkie', 'Skądkolwiek, bo znak ? ją zabezpieczy', 'Ze stałej listy w kodzie, np. z enum'], 'Znak ? działa tylko dla wartości. Nazwa trafia wprost do SQL, więc musi być z zaufanego miejsca.'),
    25: Q('B', '500 wierszy do zapisu. Co jest zwykle najszybsze?', ['500 razy save() z nowym poleceniem', 'Jedno polecenie, addBatch i jedna transakcja', '500 osobnych połączeń otwieranych po kolei', 'Jeden długi tekst SQL z wklejonymi wartościami'], 'Oszczędzasz podróże przez sieć i 499 zatwierdzeń. Wklejanie wartości grozi SQL Injection.'),
    26: Q('C', 'findByName oddaje pierwszy z dwóch produktów o tej samej nazwie. Co lepiej?', ['Oddać zawsze drugi, bo jest nowszy', 'Połączyć oba w jeden obiekt', 'Zgłosić błąd i dodać UNIQUE w tabeli', 'Nic nie robić, oba są poprawne'], 'Cichy wybór ukrywa bałagan w danych. Jeśli powtórki są dozwolone, oddaj listę.'),
    27: Q('A', 'Gdzie najlepiej posortować listę użytkowników po adresie?', ['W zapytaniu: ORDER BY email', 'W mapRow, przy każdym wierszu', 'W przeglądarce, po pobraniu wszystkich stron', 'W konstruktorze rekordu User'], 'Baza może użyć indeksu, a stronicowanie działa poprawnie tylko z sortowaniem w SQL.'),
    28: Q('D', 'ORDER BY cena DESC LIMIT 3, a dwa produkty kosztują tyle samo. Co dopisać?', ['LIMIT 4 na wszelki wypadek', 'DISTINCT przed nazwą kolumny', 'WHERE cena > 0', 'Drugi warunek sortowania, np. id'], 'Bez niego przy remisie raz wygra jeden, a raz drugi produkt.'),
    29: Q('B', 'Produkty bez ceny trafiają na początek listy „najdroższe” w PostgreSQL. Co pomoże?', ['Zmiana typu kolumny na tekst', 'ORDER BY cena DESC NULLS LAST', 'Usunięcie ORDER BY z zapytania', 'getInt zamiast getBigDecimal'], 'Bazy różnie układają NULL, więc napisz wprost, gdzie ma być.'),
    30: Q('C', 'Co jest nie tak: catch (SQLException e) { e.printStackTrace(); return null; }?', ['Nic, błąd jest przecież wypisany', 'printStackTrace zamyka połączenie razem z całą transakcją', 'Wywołujący dostanie null i wysypie się dużo dalej', 'Kompilator nie pozwoli na return'], 'Rzuć wyjątek w miejscu, gdzie znasz powód. Inaczej zobaczysz NullPointerException w innej klasie.'),
    31: Q('A', 'DAO ma pole PreparedStatement tworzone raz w konstruktorze. Jaki jest kłopot?', ['Nikt go nie zamyka i nie działa dla kilku wątków', 'Polecenie wykona się tylko raz, potem trzeba nowego DAO', 'Konstruktor nie może używać połączenia', 'Zapytanie nie może mieć wtedy znaku ?'], 'Twórz je w metodzie w try. Pule i sterowniki zwykle same pamiętają przygotowane polecenia.'),
    32: Q('D', 'Kolumna status to tekst, a w Javie enum. Gdzie zamienić jedno na drugie?', ['W usłudze, przy każdym użyciu', 'Na stronie, tuż przed pokazaniem', 'W zapytaniu, przez CASE', 'W mapRow przy odczycie i w save przy zapisie'], 'Reszta programu widzi tylko enum. Nieznana wartość wyjdzie na jaw od razu przy odczycie.'),
    33: Q('B', 'Do tabeli doszła kolumna telefon NOT NULL bez wartości domyślnej. Co z save()?', ['Zapisze pusty tekst w tej kolumnie', 'Rzuci wyjątek, bo INSERT jej nie podaje', 'Sam dopisze kolumnę do zapytania', 'Zadziała, ale wolniej'], 'Nową kolumnę dodaj najpierw z wartością domyślną albo bez NOT NULL, a potem zmień program.'),
    34: Q('C', 'Zapytanie z SELECT * i mapper po nazwach. Doszła kolumna z dużym plikiem. Co się stanie?', ['Mapper rzuci wyjątek o nieznanej kolumnie w każdym wierszu', 'Nic, * pomija duże kolumny', 'Każdy odczyt przywiezie plik, choć nikt go nie czyta', 'Baza odrzuci zapytanie'], 'Wypisuj potrzebne kolumny. Zapytania nie zmienią się same, gdy ktoś zmieni tabelę.'),
    35: Q('A', 'Jak sprawdzić, że mapRow nie pomylił imienia z miastem?', ['Zapisać obiekt z różnymi wartościami i porównać po odczycie', 'Zapisać obiekt, w którym wszystkie pola mają „x”', 'Sprawdzić tylko, że wynik nie jest null', 'Policzyć wiersze w tabeli'], 'Przy samych „x” pomyłka się nie pokaże. Różne wartości w każdym polu ją złapią.'),
    36: Q('D', 'Usługa łapie DataException i chce znać kod 23505. Co jest lepsze niż zaglądanie do przyczyny?', ['Porównanie treści komunikatu, który przychodzi z używanej bazy', 'Wypisanie wyjątku na ekran', 'Zwrócenie kodu jako liczby z save()', 'Osobny wyjątek, np. DuplicateKeyException, rzucany w DAO'], 'Usługa nie musi wtedy znać java.sql ani numerów. Tak robi też Spring.'),
    37: Q('B', 'Dwa DAO dostały dwa różne połączenia. Zamówienie zapisane, magazyn zgłosił błąd. Co z cofnięciem?', ['rollback na jednym cofnie oba', 'rollback cofnie tylko zapisy ze swojego połączenia', 'Baza cofnie wszystko sama po minucie', 'Oba zapisy zostaną, nic nie da się zrobić'], 'Transakcja żyje na jednym połączeniu. Podaj obu DAO to samo.'),
    38: Q('C', 'Czym jest JdbcTemplate w Springu?', ['Szablonem strony z tabelą', 'Generatorem tabel tworzonych na podstawie klas Javy', 'Gotową wersją metod query i update z tej lekcji', 'Sterownikiem do każdej bazy'], 'Podajesz SQL, mapper i wartości. Otwieranie, pętlę, zamykanie i wyjątki robi biblioteka.'),
    39: Q('A', 'Kiedy własne query() to zły pomysł?', ['Gdy projekt ma już Springa z JdbcClient', 'Gdy masz więcej niż dwa DAO', 'Gdy zapytania mają parametry', 'Gdy chcesz oddawać listy'], 'Gotowe narzędzie jest sprawdzone i zna je nowy kolega. Własne pisz, by zrozumieć, co dzieje się w środku.'),
    40: Q('D', 'query(sql, mapper, values...) dostało więcej wartości, niż jest znaków ?. Kto to wykryje?', ['Kompilator, licząc znaki w tekście', 'Nikt, nadmiar jest pomijany', 'mapper przy pierwszym wierszu', 'Sterownik, rzucając SQLException'], 'Dopiero przy uruchomieniu. Dlatego każda metoda DAO potrzebuje choć jednego testu z bazą.'),
    41: Q('B', 'W pętli for (User u : users) powstaje za każdym razem nowe prepareStatement. Co zmienić przy 10 000 wierszy?', ['Nic, polecenie wolno wykonać tylko raz i trzeba tworzyć nowe', 'Utworzyć je raz przed pętlą i zmieniać tylko wartości', 'Tworzyć dwa na każdy wiersz', 'Zamknąć połączenie po każdym wierszu'], 'Dołóż addBatch(), a zyskasz jeszcze więcej, bo baza dostanie wiersze paczkami.'),
    42: Q('C', 'BigDecimal z getDouble("cena"): new BigDecimal(row.getDouble("cena")). Co może wyjść z 19.99?', ['Dokładnie 19.99, bo kolumna DECIMAL pilnuje dwóch miejsc', 'Zawsze 20', '19.989999999999998…, bo double nie trafia dokładnie', 'Błąd kompilacji'], 'Użyj row.getBigDecimal("cena"). Kwoty nie powinny przechodzić przez double.'),
    43: Q('A', 'Klasa DAO urosła do 900 linii, z czego 600 to raporty. Co zrobić?', ['Wydzielić raporty do osobnej klasy', 'Usunąć komentarze i puste linie', 'Zamienić metody na statyczne', 'Przenieść raporty do mapRow'], 'Raporty i zapisy zmieniają się z innych powodów. Wspólne query() zostaje.'),
    44: Q('D', 'Mapper dla JOIN bierze row.getInt("id"), a id jest w obu tabelach. Co grozi?', ['Nic, baza doda obie liczby', 'Zapytanie oddaje zero wierszy', 'Mapper zostanie pominięty', 'Dostaniesz numer z niewłaściwej tabeli'], 'Nadaj aliasy: k.id AS klient_id, z.id AS zamowienie_id.'),
    45: Q('B', 'Kiedy prywatny mapRow lepiej zamienić na publiczną stałą MAPPER?', ['Gdy ma więcej niż trzy kolumny', 'Gdy potrzebuje go też inna klasa, np. raport', 'Gdy tabela ma klucz główny', 'Zawsze, prywatne metody są wolniejsze'], 'Jeśli korzysta z niego tylko jedno DAO, prywatny jest bezpieczniejszy.'),
    46: Q('C', 'Test DAO sprawdza tylko findAll().size() == 1. Czego nie zauważy?', ['Braku tabeli', 'Złej składni INSERT', 'Zamienionych miejscami pól', 'Braku połączenia'], 'Porównaj cały obiekt. Rekord ma equals, więc to jedna linia.'),
    47: Q('A', 'Metoda DAO w pętli usługi wykonuje się 1000 razy i trwa 5 s. Gdzie szukać?', ['W liczbie zapytań: zrób jedno z IN albo JOIN', 'W długości nazw metod i liczbie klas w pakiecie', 'W liczbie klas w pakiecie', 'W rekordach, bo są wolne'], 'Tysiąc podróży po 5 ms to właśnie 5 sekund. Jedno zapytanie oszczędzi 999 z nich.'),
    48: Q('D', 'finally { connection.setAutoCommit(true); } w metodzie z transakcją. Po co?', ['Żeby zatwierdzić zapis, który został po wystąpieniu błędu', 'Żeby zamknąć połączenie', 'Żeby przyspieszyć następny odczyt', 'Żeby następny użytkownik połączenia zastał je w zwykłym stanie'], 'Najpierw musi być commit() albo rollback(). Samo setAutoCommit(true) w trakcie transakcji ją zatwierdza.'),
    49: Q('B', 'deleteById() rzuca 23503 albo 23506. Co to najczęściej znaczy?', ['Wiersza nie ma w tabeli', 'Inna tabela wskazuje na ten wiersz', 'Numer jest za duży', 'Tabela jest tylko do odczytu'], 'Klucz obcy chroni np. zamówienia klienta. Zdecyduj: usunąć je, odłączyć czy tylko oznaczyć konto.'),
    50: Q('C', 'Które zadanie NIE należy do klasy JdbcUserDao?', ['Zamiana wiersza na User', 'Odczyt nadanego numeru', 'Sprawdzenie, czy hasło ma 8 znaków', 'Wstawienie wartości za znaki ?'], 'To zasada, więc jej miejsce jest w usłudze.'),
    51: Q('A', 'Dlaczego DAO rzuca wyjątek niesprawdzany, a nie SQLException?', ['Warstwy wyżej nie muszą znać java.sql', 'Niesprawdzane wyjątki są szybsze', 'SQLException nie da się złapać', 'Bo tak każe interfejs Connection'], 'Kto potrafi coś zrobić z błędem, ten go złapie. Reszta nie musi pisać throws.'),
    52: Q('D', 'Import 50 000 wierszy w jednej transakcji. Błąd w ostatnim. Co się stanie?', ['Zapisze się 49 999 wierszy', 'Baza pominie zły wiersz i zatwierdzi resztę', 'Nic, transakcje mają limit 1000', 'Po rollback nie zostanie żaden'], 'Przy imporcie lepsze bywają porcje po 1000 i zapisywanie, dokąd doszło.'),
    53: Q('B', 'Metoda otwiera ResultSet, ale nie w try. Test przechodzi. Kiedy wyjdzie kłopot?', ['Przy pierwszym uruchomieniu na produkcji', 'Po wielu wywołaniach, gdy skończą się zasoby', 'Nigdy, Java zamyka wszystko od razu', 'Tylko przy pustej tabeli'], 'Takie błędy pokazują się pod obciążeniem. try-with-resources kosztuje jedną linię.'),
    54: Q('C', 'setObject(1, wartość) w metodzie bind. Kiedy może zawieść?', ['Przy każdej liczbie całkowitej większej od tysiąca', 'Przy polskich znakach', 'Przy typach nieznanych sterownikowi, np. własnym enum', 'Przy pierwszym parametrze'], 'Zamień enum na name() przed przekazaniem. Popularne typy, jak String, Integer czy LocalDate, działają.'),
    55: Q('A', 'Dwa razy ten sam SQL, raz z imieniem „O’Neil”. Co chroni przed błędem składni?', ['Znak ? i setString', 'Podwójny cudzysłów w Javie', 'Zmiana imienia na „ONeil”', 'Wielkie litery w zapytaniu'], 'Wartość jedzie osobno od polecenia. Apostrof jest wtedy zwykłym znakiem.'),
    56: Q('D', 'findByNameContaining("50%"). Co zrobić ze znakiem %?', ['Nic, setString go zabezpieczy', 'Usunąć go z nazwy produktu', 'Zamienić na słowo „procent”', 'Dodać ESCAPE, bo dla LIKE to znak specjalny'], 'setString chroni przed wstrzyknięciem SQL, ale LIKE nadal rozumie % jako „cokolwiek”.'),
    57: Q('B', 'Usługa woła save(), a potem findById(), żeby poznać numer. Co lepiej?', ['Zapisać dwa razy dla pewności', 'Oddać obiekt z numerem od razu z save()', 'Zapytać o ostatni wiersz przez MAX(id)', 'Nadawać numery losowo w usłudze'], 'getGeneratedKeys() oddaje numer bez drugiego zapytania.'),
    58: Q('C', 'Baza sama ustawia datę utworzenia. Czy obiekt oddany z save() ją zna?', ['Tak, bo JDBC po zapisie odczytuje cały wiersz jeszcze raz', 'Tak, bo Java ma ten sam zegar', 'Nie, trzeba ją odczytać lub poprosić o tę kolumnę', 'Nie, i nie da się jej poznać'], 'Możesz zrobić SELECT po numerze, a w części baz podać nazwy kolumn w prepareStatement albo użyć RETURNING.'),
    59: Q('A', 'Dwie metody DAO różnią się tylko WHERE. Co można wydzielić bezpiecznie?', ['Stałą część SELECT i wspólne query()', 'Cały warunek jako tekst od użytkownika', 'Połączenie do pola static', 'Nic, powtórzenia są lepsze'], 'Warunki zostają w kodzie DAO, a wartości idą przez znaki zapytania.'),
    60: Q('D', 'W catch jest: throw new DataException(e.getMessage()). Czego brakuje?', ['Średnika', 'Wypisania na ekran', 'Zamknięcia programu', 'Samego e jako przyczyny'], 'Bez niego znika SQLState i ślad, w której linii powstał błąd.'),
    61: Q('B', 'Czy prywatna metoda DAO może przyjąć Connection zamiast brać je z pola?', ['Nie, Connection musi być zawsze polem', 'Tak, wtedy DAO nie trzyma stanu między wywołaniami', 'Nie, bo parametr zamknie połączenie', 'Tak, ale tylko raz dziennie'], 'Popularny układ: pole DataSource i połączenie brane na czas jednej operacji.'),
    62: Q('C', 'Ta sama instancja DAO z polem Connection jest wspólna dla całej aplikacji WWW. Jaki będzie skutek?', ['Aplikacja zużyje mniej prądu', 'Każda prośba dostanie własne połączenie', 'Prośby wejdą sobie w transakcje', 'Baza wyłączy autocommit'], 'W aplikacji WWW wstrzykuje się DataSource. O puli i DataSource będą osobne lekcje.'),
    63: Q('A', 'Co lepiej zwrócić z update(user)?', ['boolean: czy taki numer istniał', 'Zawsze true', 'Tekst „zaktualizowano”', 'ResultSet ze zmienionym wierszem'], 'Zero zmienionych wierszy to nie wyjątek, więc bez wyniku nikt się o tym nie dowie.'),
    64: Q('D', 'update ustawia wszystkie kolumny, a formularz zmienia tylko telefon. Co grozi?', ['Nic, stare wartości z formularza są takie same jak w tabeli', 'Telefon się nie zapisze', 'Baza odrzuci zmianę', 'Nadpiszesz adres, który ktoś zmienił chwilę wcześniej'], 'Rozwiązania: osobna metoda updatePhone() albo numer wersji w WHERE.'),
    65: Q('B', 'Test DAO działa na H2, a w PostgreSQL leci błąd przy MERGE INTO … KEY (id). Jaki wniosek?', ['PostgreSQL ma błąd, trzeba poczekać na nową wersję', 'DAO trzeba testować na tej samej bazie co w pracy', 'MERGE nie istnieje w żadnej innej bazie', 'Trzeba usunąć zapis z programu'], 'KEY przy MERGE to dodatek H2. W PostgreSQL użyjesz INSERT … ON CONFLICT.'),
    66: Q('C', 'mapRow woła drugie zapytanie o adres użytkownika. Co się stanie przy liście 500 osób?', ['Adresy przyjdą w jednej paczce', 'Lista skróci się do jednej osoby', 'Pójdzie 501 zapytań', 'mapRow wykona się tylko raz'], 'To N+1. Mapper powinien tylko czytać wiersz, a adres dołącz przez JOIN.'),
    67: Q('A', 'Lista 0 wyników: co odda query()?', ['Pustą listę', 'null', 'Listę z jednym null', 'Wyjątek'], 'Pętla nie wykonała się ani razu, więc lista została pusta. Wywołujący nie musi niczego sprawdzać.'),
    68: Q('D', 'Rekrutacja: „jak unikasz powtórzeń w DAO na czystym JDBC?”', ['Kopiuję klasę i zmieniam nazwy', 'Piszę jedno DAO z metodą execute(sql) dla wszystkich tabel w programie', 'Trzymam SQL w bazie', 'Wspólne query z mapperem, a wyjątki zamieniam w jednym miejscu'], 'Dopowiedz, że w Springu to samo robi JdbcTemplate lub JdbcClient.'),
    69: Q('B', 'Rekrutacja: „jak zapiszesz listę i co z błędem w środku?”', ['Zawsze pomijam złe wiersze i nie zapisuję o tym nigdzie', 'Zależy: wszystko albo nic, albo raport z odrzuconymi', 'Zawsze usuwam całą tabelę', 'Zapisuję drugi raz to samo'], 'Zamówienie musi być całe, a import może zgubić zły wiersz, byle go wypisał.'),
    70: Q('C', 'Kod z internetu: String sql = "… WHERE email = \'" + email + "\'". Co odpowiesz?', ['Dobry, bo krótki', 'Zamienić apostrofy na podwójne cudzysłowy w całym zapytaniu', 'Dać ? i setString, bo to otwarte drzwi dla SQL Injection', 'Dodać LIMIT 1 na końcu'], 'Wystarczy wpisać w pole: \' OR 1=1 i warunek przestaje działać.'),
    71: Q('A', 'Liczba w kolumnie BIGINT, a mapper używa getInt. Co się stanie z 9 miliardami?', ['Sterownik zgłosi błąd zakresu', 'Wartość się zmieści', 'Dostaniesz null', 'Kolumna zmieni typ'], 'Tak jest w H2: kod 22003. Użyj getLong i pola typu long.'),
    72: Q('D', 'Data z kolumny DATE. Co wpisać w mapperze?', ['row.getString("data").split("-")', 'new Date(row.getInt("data"))', 'row.getTimestamp("data").toString()', 'row.getObject("data", LocalDate.class)'], 'Dostajesz gotowy LocalDate, a dla pustej wartości null.'),
    73: Q('B', 'save() wywołano dla obiektu z numerem 7. Tabela sama nadaje numery. Co będzie?', ['Zapisze się na pewno pod numerem 7', 'Dostanie nowy numer, jeśli INSERT nie podaje id', 'Usunie stary wiersz 7', 'Nic się nie zapisze'], 'Powstanie kopia. Do zmiany istniejącego służy update().'),
    74: Q('C', 'Metoda w DAO ma w nazwie „And”: saveUserAndSendMail(). O czym to mówi?', ['O dobrej, dokładnej nazwie, która mówi wszystko', 'O tym, że zapis jest szybki', 'O dwóch zadaniach, z których jedno nie jest zapisem', 'O użyciu operatora AND w SQL'], 'Wysyłka należy do usługi, i to po zatwierdzeniu transakcji.'),
    75: Q('A', 'Wspólne query() jest static, a połączenie to parametr. Co jest jego zaletą?', ['Nie trzyma stanu, więc może go używać każde DAO', 'Działa także wtedy, gdy baza danych jest wyłączona', 'Samo zamyka połączenie po zapytaniu', 'Nie może rzucić wyjątku'], 'Połączenie nadal należy do wywołującego. Metoda zamyka tylko swoje polecenie i wynik.'),
    76: Q('D', 'Jak poznać w logu, która metoda DAO zawiodła?', ['Po długości komunikatu i liczbie wierszy w pliku', 'Po godzinie zdarzenia', 'Nie da się bez debugera', 'Po opisie operacji i śladzie stosu z przyczyną'], 'Dlatego opis „Nie odczytano zamówienia nr 58” jest dużo lepszy niż „Błąd SQL”.'),
    77: Q('B', 'Zapytanie trwa 40 sekund i blokuje prośbę użytkownika. Co ustawić w DAO?', ['Większy rozmiar okna konsoli', 'statement.setQueryTimeout(5)', 'Thread.sleep przed zapytaniem', 'connection.setReadOnly(false)'], 'Po limicie dostaniesz wyjątek i możesz oddać połączenie. Potem poszukaj brakującego indeksu.'),
    78: Q('C', 'Czy w DAO może być Thread.sleep i trzy próby przy błędzie?', ['Tak, przy każdym błędzie, bo druga próba zwykle pomaga', 'Tak, najlepiej w mapRow', 'Tylko dla chwilowych błędów, i raczej wyżej niż w DAO', 'Nie, Java zabrania'], 'Powtórzenie 23505 nic nie da. A po zakleszczeniu trzeba powtórzyć całą transakcję, którą zna usługa.'),
    79: Q('A', 'query() wczytuje całą listę do pamięci. Przy eksporcie 5 mln wierszy co lepiej?', ['Oddawać wiersze po jednym do funkcji i ustawić fetchSize', 'Wczytać listę dwa razy po połowie i skleić ją w pliku', 'Wczytać listę dwa razy po połowie', 'Usunąć mapper'], 'Np. forEach(sql, mapper, consumer). Każdy wiersz od razu trafia do pliku.'),
    80: Q('D', 'Metoda count() używa findAll().size(). Co jest nie tak?', ['size() liczy od zera', 'Lista nie ma metody size()', 'Wynik jest za duży, bo lista liczy też nagłówek tabeli', 'Pobiera wszystkie wiersze tylko po to, by je policzyć'], 'SELECT COUNT(*) przesyła jedną liczbę.'),
    81: Q('B', 'Który mapper jest bezpieczny dla ceny, która może być pusta?', ['row -> row.getInt("cena")', 'row -> row.getObject("cena", Integer.class)', 'row -> (int) row.getObject("cena")', 'row -> row.getInt("cena") + 0'], 'Trzeci rzuci NullPointerException przy zamianie null na int.'),
    82: Q('C', 'Kod 23505 przy save(). Który typ odpowiedzi DAO pomoże usłudze najbardziej?', ['Optional.empty() bez wyjaśnienia', 'false, jak przy każdym błędzie', 'DuplicateKeyException z przyczyną', 'Pusty obiekt User'], 'Usługa złapie ten jeden typ i odpowie „adres zajęty”, a inne błędy puści dalej.'),
    83: Q('A', 'Dlaczego stała SELECT powinna być private static final?', ['Jest jedna, niezmienna i nikt spoza DAO jej nie używa', 'Bo Java nie pozwala sklejać tekstu z innych pól klasy', 'Żeby można ją było zmieniać w testach', 'Żeby baza ją zapamiętała'], 'Tekst zapytania to szczegół DAO. Nie wystawiaj go na zewnątrz.'),
    84: Q('D', 'Wstawiasz "Lublin" przez setInt? Kiedy zobaczysz błąd?', ['Przy połączeniu z bazą', 'Przy odczycie wiersza', 'Nigdy, liczba zmieni się w tekst', 'Od razu, kod się nie skompiluje'], 'setInt przyjmuje int. Metoda bind z setObject jest wygodna, ale takich pomyłek już nie wyłapie.'),
    85: Q('B', 'Po save() program pada przed commit(). Czy wiersz będzie w bazie? Autocommit jest wyłączony.', ['Tak, save() już go zapisał', 'Nie, niezatwierdzona transakcja przepadnie', 'Tak, ale bez numeru', 'Zależy od nazwy tabeli'], 'Baza cofa to, czego nikt nie zatwierdził. To zaleta, a nie wada.'),
    86: Q('C', 'saveAll w jednej transakcji i raport odrzuconych: w PostgreSQL po pierwszym błędzie kolejne INSERT też zawodzą. Czemu?', ['Tabela została zablokowana do końca dnia przez pierwszy INSERT', 'Połączenie straciło hasło', 'Transakcja jest w stanie błędu, pomoże savepoint lub osobne commity', 'PostgreSQL pozwala na jeden INSERT'], 'H2 pozwala iść dalej, więc test tam przejdzie. Komunikat w PostgreSQL to „current transaction is aborted”.'),
    87: Q('A', 'Co oznacza wynik executeBatch() [1, 1, 1]?', ['Każde z trzech poleceń zmieniło jeden wiersz', 'Wykonało się tylko pierwsze polecenie', 'Trzy błędy o numerze 1', 'Numery nowych wierszy'], 'Czasem zobaczysz −2: udało się, ale liczba wierszy jest nieznana.'),
    88: Q('D', 'DAO ma zapisać listę ról użytkownika z drugiej tabeli. Gdzie transakcja?', ['Osobna dla każdej roli, żeby błąd był mniejszy', 'Nie jest potrzebna, to tylko role', 'W mapRow', 'Jedna na użytkownika i role, sterowana z zewnątrz'], 'Użytkownik bez ról albo role bez użytkownika to zepsute dane.'),
    89: Q('B', 'Wspólna klasa bazowa BaseDao z query() czy osobny obiekt JdbcHelper w polu?', ['Tylko dziedziczenie, inaczej query nie działa', 'Oba działają, obiekt w polu jest zwykle prostszy w testach', 'Tylko kopiowanie metod do każdego DAO', 'Żadne, query musi być w usłudze'], 'Dziedziczyć można po jednej klasie, a pól może być kilka.'),
    90: Q('C', 'Zapytanie w DAO ma 40 linii. Jak zapisać je czytelnie?', ['Skleić z 40 napisów przez plus', 'Usunąć połowę warunków', 'Blok tekstu z trzema cudzysłowami', 'Wpisać w jednej linii'], 'Można je potem wkleić wprost do konsoli bazy i sprawdzić.'),
    91: Q('A', 'Sklejanie: "SELECT id FROM klienci" + "WHERE id = ?". Co się stanie?', ['Błąd składni, bo brakuje spacji przed WHERE', 'Zadziała, bo Java sama dodaje spację między napisami', 'Zapytanie odda wszystkie wiersze', 'Kompilator doda spację'], 'Baza widzi „klienciWHERE”. Spacja na końcu stałej SELECT rozwiązuje kłopot.'),
    92: Q('D', 'Trzeba zmienić sposób zamiany wyjątków we wszystkich DAO. Ile miejsc zmieniasz przy wspólnym query i run?', ['Wszystkie metody we wszystkich DAO', 'Po jednym w każdym DAO', 'Żadnego', 'Te dwie, trzy wspólne metody'], 'To najlepszy dowód, że foremka się opłaciła.'),
    93: Q('B', 'mapRow rzuca IllegalStateException, bo produkt nr 2 nie ma ceny. Co z całą listą?', ['Reszta listy wróci normalnie, bez produktu nr 2', 'Cały odczyt się przerwie, więc podaj numer w opisie', 'Produkt dostanie cenę 0', 'Baza poprawi wiersz'], 'Głośny błąd z numerem łatwo naprawić. Jeśli takie wiersze są dozwolone, pole musi umieć być puste.'),
    94: Q('C', 'Kiedy mapper trafia do osobnego pliku?', ['Gdy ma dwa pola', 'Zawsze, bo lambda nie może czytać z ResultSet', 'Gdy jest długi albo wspólny dla kilku klas', 'Nigdy, to zabronione'], 'Krótka lambda obok zapytania czyta się najłatwiej.'),
    95: Q('A', 'Lista pracowników: 3 kolumny, 200 000 wierszy, a strona pokazuje 20. Co dodać do metody DAO?', ['Parametry strony: LIMIT i OFFSET', 'Drugi mapper', 'Thread do rysowania', 'SELECT *'], 'Potrzebne jest też stałe sortowanie, inaczej wiersze przeskoczą między stronami.'),
    96: Q('D', 'Zapis działa w teście, ale po restarcie programu danych nie ma. Test wyłącza autocommit. Co sprawdzić?', ['Czy tabela ma polskie znaki', 'Czy mapper czyta po nazwach', 'Czy klucz jest liczbą', 'Czy ktokolwiek woła commit()'], 'Na tym samym połączeniu niezatwierdzone wiersze widać. Inne połączenie ich nie zobaczy.'),
    97: Q('B', 'Po co w teście DAO odczytywać dane innym połączeniem?', ['Bo pierwsze połączenie jest już zużyte po zapisie', 'Żeby sprawdzić, że zapis naprawdę zatwierdzono', 'Bo jest szybsze', 'Żeby dostać inne numery'], 'Własne połączenie widzi też to, czego jeszcze nie zatwierdziło.'),
    98: Q('C', 'Która kolejność kroków w metodzie odczytu jest poprawna?', ['mapRow, prepare, next, setInt', 'next, setInt, mapRow, prepare', 'prepare, setInt, executeQuery, next, mapRow', 'setInt, prepare, mapRow, next'], 'Wartości wstawiasz przed wykonaniem, a wiersz czytasz dopiero po next().'),
    99: Q('A', 'Ile linii powinna mieć zwykła metoda DAO, gdy masz query, run i mapper?', ['Jedną do trzech', 'Co najmniej 30', 'Tyle, ile kolumn w bazie', 'Zero'], 'Zostaje tylko to, co naprawdę inne: zapytanie i wartości.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['DAO powinno zamykać połączenie po każdej metodzie', 'mapRow przechodzi po wszystkich wierszach', 'Wyjątki najlepiej wypisać i zapomnieć', 'Powtarzalną część pisz raz, a kolumny niech zna tylko mapper'], 'Połączenie i commit należą do tego, kto prowadzi całą operację.'),
  },
  grafiki: [
    { plik: 'q-next', pytania: [2, 4], svg: ['tabele', { title: 'Mapper, który sam woła next()',
      alt: 'Pętla staje na Annie, mapper przeskakuje na Olka i tylko Olek trafia na listę. Bez dodatkowego next na liście są oboje.',
      tables: [{ name: 'next() tylko w pętli', cols: ['wiersz', 'na liście'], rows: [['Anna', 'tak'], ['Olek', 'tak']], tone: 'ok', cell: { '0,1': 'ok', '1,1': 'ok' } }, { name: 'next() też w mapperze', cols: ['wiersz', 'na liście'], rows: [['Anna', 'pominięta'], ['Olek', 'tak']], cell: { '0,1': 'no', '1,1': 'ok' } }], arrow: false, note: 'Mapper czyta wiersz, na którym stoi. Przesuwa tylko pętla.' }] },
    { plik: 'q-lista', pytania: [6, 7, 8, 69], svg: ['tabele', { title: 'Zapis listy: a, b, a, c',
      alt: 'try na zewnątrz pętli zostawia dwa wiersze, try w środku trzy, a transakcja z rollback nie zostawia żadnego.',
      tables: [{ name: 'adres musi być unikalny', cols: ['sposób', 'zostaje w bazie', 'pasuje do'], rows: [['try wokół pętli', 'a, b', 'niczego'], ['try w środku pętli', 'a, b, c', 'import z raportem'], ['transakcja, rollback', 'nic', 'zamówienie i pozycje']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok' } }], note: 'Najgorszy jest wynik, którego nikt nie wybrał świadomie.' }] },
    { plik: 'q-przyczyna', pytania: [13, 14, 60, 76], svg: ['tabele', { title: 'Co zostanie w logu?', arrow: false,
      alt: 'Wyjątek z samym opisem zostawia w logu tylko słowa. Wyjątek z przyczyną zachowuje kod 23505 i linię błędu.',
      tables: [{ name: 'new DataException("błąd")', cols: ['pytanie', 'odpowiedź'], rows: [['co się stało?', '„błąd”'], ['kod bazy?', 'nie wiadomo'], ['która linia?', 'nie wiadomo']], cell: { '1,1': 'no', '2,1': 'no' } }, { name: 'new DataException("…", e)', cols: ['pytanie', 'odpowiedź'], rows: [['co się stało?', 'nie zapisano nr 41'], ['kod bazy?', '23505'], ['która linia?', 'ze śladu stosu']], tone: 'ok', cell: { '1,1': 'ok', '2,1': 'ok' } }], note: 'Jedna litera e oszczędza godziny szukania.' }] },
    { plik: 'q-polaczenie', pytania: [17, 37, 62], svg: ['tabele', { title: 'Ile połączeń dla dwóch DAO?',
      alt: 'Dwa DAO na jednym połączeniu cofają się razem. Na dwóch połączeniach cofa się tylko jedno. Dwa wątki na jednym połączeniu psują sobie transakcje.',
      tables: [{ name: 'jedna operacja: zamówienie i magazyn', cols: ['układ', 'po rollback()'], rows: [['jedno połączenie, jeden wątek', 'cofają się oba zapisy'], ['dwa połączenia', 'cofa się tylko jeden'], ['jedno połączenie, dwa wątki', 'cofa też cudzy zapis']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no' } }], note: 'Jedna operacja: jedno połączenie. Drugi wątek: własne.' }] },
    { plik: 'q-zero', pytania: [3, 81], svg: ['tabele', { title: 'Talerz bez ceny',
      alt: 'getInt zamienia pustą cenę na 0, a getObject z Integer oddaje null.',
      tables: [{ name: 'w tabeli: cena = NULL', cols: ['odczyt', 'wynik', 'co pomyśli program'], rows: [['getInt("cena")', '0', 'za darmo'], ['getObject("cena", Integer.class)', 'null', 'nie ma ceny']], cell: { '0,1': 'no', '1,1': 'ok' } }], note: 'Zero i „nie wiadomo” to dwie różne odpowiedzi.' }] },
  ],
};
