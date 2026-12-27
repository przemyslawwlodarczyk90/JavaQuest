// 09/17 wiersz na obiekt: RowMapper, NULL, daty, enum, aliasy w JOIN, grupowanie rodzic-dzieci, N+1, stronicowanie, refleksja dla rekordow
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const QUERY = `interface RowMapper<T> {
    T map(ResultSet row) throws SQLException; // dostaje jeden, bieżący wiersz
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

`;
const BOOK = `record Book(int id, String title, BigDecimal price, Integer pages) { // pages może nie być znane
}

static Book book(ResultSet row) throws SQLException {
    return new Book(row.getInt("id"), row.getString("tytul"), row.getBigDecimal("cena"), row.getObject("strony", Integer.class));
}

`;
const KSQL = `CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(30) NOT NULL, cena DECIMAL(8, 2) NOT NULL, strony INT);
INSERT INTO ksiazki VALUES (1, 'Lalka', 39.90, 680), (2, 'Potop', 59.00, NULL), (3, 'Wesele', 19.50, 240);`;
const ASQL = `CREATE TABLE autorzy (id INT PRIMARY KEY, nazwa VARCHAR(20)); INSERT INTO autorzy VALUES (1, 'Prus'), (2, 'Sienkiewicz'), (3, 'Nowy');
CREATE TABLE ksiazki (id INT PRIMARY KEY, autor INT REFERENCES autorzy (id), tytul VARCHAR(20));
INSERT INTO ksiazki VALUES (10, 1, 'Lalka'), (11, 1, 'Faraon'), (12, 2, 'Potop');`;
const K = tab('ksiazki', 'id INT PRIMARY KEY, tytul VARCHAR(20), strony INT', [[1, 'Lalka', 680], [2, 'Potop', null]]);
const AU = tab('autorzy', 'id INT, nazwa VARCHAR(20)', [[7, 'Prus']]);
const rd = (sql, body) => `Statement statement = connection.createStatement();\nResultSet row = statement.executeQuery("${sql}");\n${body}`;
const BD = ['java.math.BigDecimal'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Baza oddaje wiersze i kolumny. Reszta programu chce obiektów: książki z tytułem i ceną. Ktoś musi jedno zamienić w drugie. W tej lekcji zrobisz to raz, w jednym miejscu, i nie dasz się oszukać pustym wartościom.' },
    { naglowek: 'Od wiersza w bazie do obiektu Java', nowyNaglowek: 'Na czym polega mapowanie', tekst: '- Kolumna staje się polem.\n- Typ z bazy staje się typem Javy.\n- Jeden wiersz staje się jednym obiektem.\n\nTa zamiana nazywa się mapowaniem. Piszesz ją jako metodę, która dostaje bieżący wiersz i oddaje gotowy obiekt.' },
    { naglowek: 'Mapowanie jako tłumacz na granicy', nowyNaglowek: 'Rozpakowanie kartonu', tekst: 'Przychodzi karton z częściami krzesła i kartką „noga, noga, siedzisko”. Jedna osoba składa krzesło i stawia je w pokoju. Domownicy siadają i nie zaglądają do kartonu. Karton to `ResultSet`, składający to metoda mapująca, a krzesło to Twój obiekt.' },
    { naglowek: 'Tabela typów — najczęstsze odpowiedniki SQL → Java', nowyNaglowek: 'Jeden wiersz, jeden obiekt', tekst: 'Zwróć uwagę na pustą liczbę stron:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Kolumny stają się polami',
      alt: 'Wiersz książki Potop zamienia się w obiekt Book. Pusta kolumna strony staje się null, a nie zerem.',
      tables: [{ name: 'wiersz w tabeli ksiazki', cols: ['kolumna', 'typ', 'wartość'], rows: [['id', 'INT', '2'], ['tytul', 'VARCHAR', 'Potop'], ['cena', 'DECIMAL', '59.00'], ['strony', 'INT', 'NULL']], cell: { '3,2': 'host' } }, { name: 'obiekt Book', cols: ['pole', 'wartość'], rows: [['int id', '2'], ['String title', '"Potop"'], ['BigDecimal price', '59.00'], ['Integer pages', 'null']], tone: 'ok', cell: { '3,1': 'ok' } }], note: 'getInt("strony") oddałoby 0 i nikt by się nie dowiedział, że brakuje danych.' }] } },
    { naglowek: 'mapRow() — wydzielona metoda mapująca', nowyNaglowek: 'Praktyka: metoda dla jednego wiersza', tekst: 'Nie woła `next()` i nie ma pętli. Tylko czyta to, na czym stoi:', kod: `record Book(int id, String title, BigDecimal price, Integer pages) {
}

static Book book(ResultSet row) throws SQLException {
    return new Book(
            row.getInt("id"),
            row.getString("tytul"),
            row.getBigDecimal("cena"),
            row.getObject("strony", Integer.class)); // NULL staje się null
}` },
    { naglowek: 'Ta sama metoda mapRow dla jednego i wielu wierszy', nowyNaglowek: 'Praktyka: jedna pętla na cały program', tekst: 'Zapytanie i sposób składania podajesz z zewnątrz, więc pętlę piszesz raz:', kod: `interface RowMapper<T> {
    T map(ResultSet row) throws SQLException;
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

List<Book> cheap = query(connection, "SELECT * FROM ksiazki WHERE cena < ?", Books::book, 40);
List<String> titles = query(connection, "SELECT tytul FROM ksiazki", row -> row.getString(1));` },
    { naglowek: 'Generyczna metoda queryList z ResultSetMapper<T>', nowyNaglowek: 'Autor i jego książki', tekst: 'Po `JOIN` autor powtarza się w każdym wierszu. Trzeba go złożyć raz:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Trzy wiersze, dwóch autorów',
      alt: 'Wynik JOIN ma trzy wiersze, bo Prus ma dwie książki. Po złożeniu są dwa obiekty: Prus z listą dwóch książek i Sienkiewicz z jedną.',
      tables: [{ name: 'wynik JOIN', cols: ['autor', 'książka'], rows: [['Prus', 'Lalka'], ['Prus', 'Faraon'], ['Sienkiewicz', 'Potop']], cell: { '0,0': 'net', '1,0': 'net', '2,0': 'host' } }, { name: 'obiekty', cols: ['autor', 'lista książek'], rows: [['Prus', '[Lalka, Faraon]'], ['Sienkiewicz', '[Potop]']], tone: 'ok', cell: { '0,0': 'net', '1,0': 'host' } }], note: 'Pomaga mapa: numer autora prowadzi do jego obiektu.' }] } },
    { naglowek: 'JOIN, agregaty i literówki w nazwach kolumn', nowyNaglowek: 'Aliasy przy złączeniach', tekst: 'Obie tabele mają kolumnę `id`. `getInt("id")` odda pierwszą z nich, bez żadnego ostrzeżenia. Nadaj nazwy: `SELECT a.id AS autor_id, k.id AS ksiazka_id`. To samo zrób dla obliczeń: `COUNT(*) AS ile`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Każda klasa, która czyta z bazy przez JDBC.\n- Spring: `RowMapper` i `jdbcTemplate.query(…)`.\n- Hibernate robi to za Ciebie, ale według tych samych zasad.\n- Pliki CSV: wiersz też staje się obiektem.' },
    { naglowek: 'Pułapka: ślepe zaufanie do schematu w mapRow', nowyNaglowek: 'Pułapki', tekst: '- `getInt()` dla pustej wartości daje 0, a `getBoolean()` daje `false`.\n- `wasNull()` pytaj zaraz po odczycie tej kolumny.\n- Zapytanie w środku mapowania: 100 książek to 101 zapytań.\n- `SELECT *` z numerami kolumn psuje się po dodaniu kolumny.\n- `double` dla pieniędzy gubi grosze.' },
    { naglowek: 'mapRow bez walidacji teoretycznie NOT NULL kolumny', nowyNaglowek: 'Źle: zapytanie na każdy wiersz', tekst: 'Działa dla trzech książek, a przy tysiącu strona ładuje się minutę:', kod: `for (Book book : books) {                              // 1 zapytanie po książki
    Author author = findAuthor(connection, book.authorId()); // i jedno na każdą książkę
    int pages = author.pages();                        // null w bazie: tu już jest 0
    page.add(book.title() + ", " + author.name());
}` },
    { naglowek: 'Poprawka: jawna walidacja w mapRow', nowyNaglowek: 'Dobrze: jedno zapytanie z aliasami', tekst: 'Baza łączy tabele, a Ty składasz gotowy wiersz:', kod: `record BookView(String title, String author, Integer pages) {
}

List<BookView> page = query(connection, """
        SELECT k.tytul AS tytul, a.nazwa AS autor, k.strony AS strony
        FROM ksiazki k
        JOIN autorzy a ON a.id = k.autor
        ORDER BY k.tytul
        LIMIT 20""",
        row -> new BookView(row.getString("tytul"), row.getString("autor"), row.getObject("strony", Integer.class)));` },
    { naglowek: 'Kiedy jedna generyczna metoda, kiedy warianty mapRow', nowyNaglowek: 'Który typ wybrać', tekst: '- Pieniądze: `BigDecimal`.\n- Data: `getObject(…, LocalDate.class)`.\n- Chwila z godziną: `LocalDateTime`, a ze strefą `OffsetDateTime`.\n- Liczba, której może nie być: `Integer` przez `getObject`.\n- Lista na stronie: osobny, mniejszy obiekt zamiast całego.' },
    { naglowek: 'Podsumowanie', tekst: 'Jedna metoda zamienia jeden wiersz w jeden obiekt. Pętlę pisz raz i podawaj jej sposób składania. Pustą liczbę czytaj przez `getObject`. Przy `JOIN` nadawaj aliasy, a powtarzającego się rodzica zbieraj w mapie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz metodę, która zamienia bieżący wiersz w książkę, i użyj jej dla jednego wiersza.', hint: 'next() wołasz na zewnątrz, nie w metodzie.', solution: M(KSQL, `try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM ksiazki WHERE id = 1")) {
    if (rows.next()) System.out.println(book(rows));
}`, BOOK, BD) },
    2: { prompt: 'Użyj tej samej metody dla całej listy.', hint: 'while (rows.next()) result.add(book(rows)).', solution: M(KSQL, `List<Book> books = new ArrayList<>();
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM ksiazki ORDER BY id")) {
    while (rows.next()) books.add(book(rows));
}
books.forEach(System.out::println);`, BOOK, BD) },
    3: { prompt: 'Odczytaj po jednej wartości każdego popularnego typu i wypisz klasę w Javie.', hint: 'Daty czytaj przez getObject z klasą.', solution: M(`CREATE TABLE probka (liczba INT, duza BIGINT, kwota DECIMAL(8, 2), tekst VARCHAR(10), tak BOOLEAN, dzien DATE, chwila TIMESTAMP);
INSERT INTO probka VALUES (7, 9000000000, 12.50, 'abc', TRUE, DATE '2026-03-01', TIMESTAMP '2026-03-01 14:30:00');`, `try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM probka")) {
    row.next();
    Object[] values = {row.getInt("liczba"), row.getLong("duza"), row.getBigDecimal("kwota"), row.getString("tekst"), row.getBoolean("tak"),
            row.getObject("dzien", LocalDate.class), row.getObject("chwila", LocalDateTime.class)};
    for (Object value : values) System.out.println(value.getClass().getSimpleName() + " " + value);
}`, '', ['java.time.LocalDate', 'java.time.LocalDateTime']) },
    4: { prompt: 'Pokaż trzy sposoby odczytu pustej liczby: getInt, wasNull i getObject.', hint: 'Tylko pierwszy kłamie.', solution: M(KSQL, `try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT strony FROM ksiazki WHERE id = 2")) {
    row.next();
    int plain = row.getInt("strony");
    boolean missing = row.wasNull(); // pyta o ostatni odczyt
    System.out.println("getInt: " + plain);                                         // 0
    System.out.println("wasNull: " + missing);                                      // true
    System.out.println("getObject: " + row.getObject("strony", Integer.class));     // null
}`) },
    5: { prompt: 'Napisz ogólne query z lambdą i użyj go dla książek, tytułów i liczby wierszy.', hint: 'Interfejs RowMapper<T> z metodą rzucającą SQLException.', solution: M(KSQL, `List<Book> cheap = query(connection, "SELECT * FROM ksiazki WHERE cena < ? ORDER BY id", Main::book, 50);
List<String> titles = query(connection, "SELECT tytul FROM ksiazki ORDER BY tytul", row -> row.getString(1));
int count = query(connection, "SELECT COUNT(*) FROM ksiazki", row -> row.getInt(1)).get(0);
System.out.println(cheap.size() + " " + titles + " " + count);`, QUERY + BOOK, BD) },
    6: { prompt: 'Dodaj queryOne: brak wiersza to Optional.empty(), a więcej niż jeden to błąd w programie.', hint: 'Skorzystaj z query i sprawdź rozmiar.', solution: M(KSQL, `System.out.println(queryOne(connection, "SELECT tytul FROM ksiazki WHERE id = ?", row -> row.getString(1), 3));
System.out.println(queryOne(connection, "SELECT tytul FROM ksiazki WHERE id = ?", row -> row.getString(1), 99));
try {
    queryOne(connection, "SELECT tytul FROM ksiazki", row -> row.getString(1));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, QUERY + `static <T> Optional<T> queryOne(Connection connection, String sql, RowMapper<T> mapper, Object... values) throws SQLException {
    List<T> found = query(connection, sql, mapper, values);
    if (found.size() > 1) throw new IllegalStateException("Miał być jeden wiersz, jest " + found.size());
    return found.stream().findFirst();
}

`) },
    7: { prompt: 'Zrób osobny, mniejszy obiekt dla listy, a pełny dla strony książki.', hint: 'Dwa rekordy i dwa zapytania z różnymi kolumnami.', solution: M(KSQL, `record BookRow(int id, String title) { // lista nie potrzebuje reszty
}
List<BookRow> list = query(connection, "SELECT id, tytul FROM ksiazki ORDER BY tytul", row -> new BookRow(row.getInt("id"), row.getString("tytul")));
System.out.println(list);
System.out.println(query(connection, "SELECT * FROM ksiazki WHERE id = ?", Main::book, list.get(0).id()).get(0));`, QUERY + BOOK, BD) },
    8: { prompt: 'Połącz książki z autorami. Pokaż, co odda getInt("id") bez aliasów, a potem to popraw.', hint: 'AS ksiazka_id, AS autor_id.', solution: M(ASQL, `System.out.println("bez aliasów: " + query(connection, "SELECT a.*, k.* FROM ksiazki k JOIN autorzy a ON a.id = k.autor ORDER BY k.id", row -> row.getInt("id"))); // numery autorów
record View(int bookId, String title, String author) {
}
query(connection, "SELECT k.id AS ksiazka_id, k.tytul, a.nazwa AS autor FROM ksiazki k JOIN autorzy a ON a.id = k.autor ORDER BY k.id",
        row -> new View(row.getInt("ksiazka_id"), row.getString("tytul"), row.getString("autor"))).forEach(System.out::println);`, QUERY) },
    9: { prompt: 'Zmapuj wynik obliczeń: liczbę książek i średnią cenę. Sprawdź też pustą tabelę.', hint: 'AVG z niczego to NULL, a COUNT to 0.', solution: M(KSQL, `record Stats(long count, BigDecimal average) {
}
String sql = "SELECT COUNT(*) AS ile, CAST(AVG(cena) AS DECIMAL(8, 2)) AS srednia FROM ksiazki WHERE cena > ?";
System.out.println(query(connection, sql, row -> new Stats(row.getLong("ile"), row.getBigDecimal("srednia")), 0));
System.out.println(query(connection, sql, row -> new Stats(row.getLong("ile"), row.getBigDecimal("srednia")), 1000)); // 0 i null`, QUERY, BD) },
    10: { prompt: 'Zrób literówkę w nazwie kolumny i sprawdź, kiedy wyjdzie na jaw.', hint: 'Pusta tabela ukryje błąd, bo mapowanie się nie uruchomi.', solution: M(KSQL, `for (int id : new int[]{99, 1}) { // najpierw zapytanie bez wyników
    try {
        System.out.println(query(connection, "SELECT * FROM ksiazki WHERE id = ?", row -> row.getString("tytuł"), id));
    } catch (SQLException e) {
        System.out.println("dla id " + id + ": " + e.getSQLState()); // 42S22, dopiero gdy jest wiersz
    }
}
// w teście zawsze miej co najmniej jeden wiersz`, QUERY) },
    11: { prompt: 'Zmapuj kolumnę ze statusem na enum. Nieznana wartość ma dać jasny błąd z numerem wiersza.', hint: 'valueOf w try i własny komunikat.', solution: M("CREATE TABLE zamowienia (nr INT, status VARCHAR(10)); INSERT INTO zamowienia VALUES (1, 'NOWE'), (2, 'ZGUBIONE');", `for (int number : new int[]{1, 2}) {
    try {
        System.out.println(query(connection, "SELECT * FROM zamowienia WHERE nr = ?", row -> status(row.getString("status"), row.getInt("nr")), number));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`, QUERY + `enum Status { NOWE, WYSLANE }

static Status status(String text, int number) {
    try {
        return Status.valueOf(text);
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("Zamówienie " + number + ": nieznany status " + text, e);
    }
}

`) },
    12: { prompt: 'Złóż adres z trzech kolumn w osobny obiekt wewnątrz klienta. Pusty adres ma być null.', hint: 'Sprawdź kolumnę, która jest zawsze wypełniona, gdy adres istnieje.', solution: M("CREATE TABLE klienci (id INT, imie VARCHAR(20), ulica VARCHAR(20), miasto VARCHAR(20)); INSERT INTO klienci VALUES (1, 'Anna', 'Długa 5', 'Lublin'), (2, 'Olek', NULL, NULL);", `record Address(String street, String city) {
}
record Customer(int id, String name, Address address) {
}
query(connection, "SELECT * FROM klienci ORDER BY id", row -> {
    String city = row.getString("miasto");
    Address address = city == null ? null : new Address(row.getString("ulica"), city);
    return new Customer(row.getInt("id"), row.getString("imie"), address);
}).forEach(System.out::println);`, QUERY) },
    13: { prompt: 'Złóż autorów z listami książek z jednego JOIN. Autor bez książek też ma się pojawić.', hint: 'LEFT JOIN, LinkedHashMap i computeIfAbsent.', solution: M(ASQL, `record Author(int id, String name, List<String> books) {
}
Map<Integer, Author> authors = new LinkedHashMap<>();
String sql = "SELECT a.id AS autor_id, a.nazwa, k.tytul FROM autorzy a LEFT JOIN ksiazki k ON k.autor = a.id ORDER BY a.id, k.id";
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery(sql)) {
    while (row.next()) {
        int id = row.getInt("autor_id");
        String name = row.getString("nazwa"), title = row.getString("tytul");
        Author author = authors.computeIfAbsent(id, key -> new Author(key, name, new ArrayList<>()));
        if (title != null) author.books().add(title); // LEFT JOIN daje NULL, gdy książek nie ma
    }
}
authors.values().forEach(System.out::println);`) },
    14: { prompt: 'Policz zapytania: najpierw po jednym dla każdego autora, potem jednym z IN.', hint: 'Licznik w metodzie query. To problem N+1.', solution: M(ASQL, `List<Integer> ids = query(connection, "SELECT id FROM autorzy ORDER BY id", row -> row.getInt(1));
for (int id : ids) query(connection, "SELECT tytul FROM ksiazki WHERE autor = ?", row -> row.getString(1), id);
System.out.println("po jednym: " + queries); // 1 + 3
queries = 0;
query(connection, "SELECT id FROM autorzy", row -> row.getInt(1));
Map<Integer, List<String>> byAuthor = new TreeMap<>();
String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
query(connection, "SELECT autor, tytul FROM ksiazki WHERE autor IN (" + marks + ") ORDER BY id", row -> byAuthor.computeIfAbsent(row.getInt("autor"), key -> new ArrayList<>()).add(row.getString("tytul")), ids.toArray());
System.out.println("z IN: " + queries + " " + byAuthor); // 2, niezależnie od liczby autorów`, 'static int queries;\n\n' + QUERY.replace('throws SQLException {\n    try (PreparedStatement', 'throws SQLException {\n    queries++;\n    try (PreparedStatement'), ['java.util.Collections']) },
    15: { prompt: 'Sprawdź dane przy składaniu: brak wartości w wymaganej kolumnie ma wskazać kolumnę i wiersz.', hint: 'Metoda required(row, kolumna).', solution: M("CREATE TABLE klienci (id INT, email VARCHAR(20)); INSERT INTO klienci VALUES (1, 'a@x.pl'), (2, NULL);", `for (int id : new int[]{1, 2}) {
    try {
        System.out.println(query(connection, "SELECT * FROM klienci WHERE id = ?", row -> required(row, "email"), id));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // od razu wiadomo, gdzie szukać
    }
}`, QUERY + `static String required(ResultSet row, String column) throws SQLException {
    String value = row.getString(column);
    if (value == null) throw new IllegalStateException("Pusta kolumna " + column + " w wierszu id=" + row.getInt("id"));
    return value;
}

`) },
    16: { prompt: 'Zamień dowolny wynik na listę map: nazwa kolumny i wartość. Przyda się do podglądu.', hint: 'getMetaData().getColumnLabel(i), liczone od 1.', solution: M(KSQL, `query(connection, "SELECT id, tytul AS nazwa, cena * 2 AS podwojna FROM ksiazki WHERE id < 3 ORDER BY id", Main::asMap).forEach(System.out::println);`, QUERY + `static Map<String, Object> asMap(ResultSet row) throws SQLException {
    ResultSetMetaData meta = row.getMetaData();
    Map<String, Object> result = new LinkedHashMap<>();
    for (int i = 1; i <= meta.getColumnCount(); i++) result.put(meta.getColumnLabel(i).toLowerCase(Locale.ROOT), row.getObject(i)); // Label zna aliasy
    return result;
}

`, ['java.sql.ResultSetMetaData']) },
    17: { prompt: 'Stronicuj listę książek: strona, rozmiar i informacja, czy jest następna.', hint: 'Pobierz o jeden wiersz więcej, niż pokazujesz.', solution: M('CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(20)); INSERT INTO ksiazki SELECT x, \'Tom \' || x FROM SYSTEM_RANGE(1, 7);', `for (int number = 0; number < 3; number++) System.out.println(page(connection, number, 3));`, QUERY + `record Page(List<String> titles, boolean hasNext) {
}

static Page page(Connection connection, int number, int size) throws SQLException {
    List<String> rows = query(connection, "SELECT tytul FROM ksiazki ORDER BY id LIMIT ? OFFSET ?", row -> row.getString(1), size + 1, number * size);
    boolean hasNext = rows.size() > size;
    return new Page(hasNext ? List.copyOf(rows.subList(0, size)) : rows, hasNext);
}

`) },
    18: { prompt: 'Pokaż, że numery kolumn psują się po zmianie zapytania, a nazwy nie.', hint: 'Dwa zapytania z inną kolejnością kolumn.', solution: M(KSQL, `for (String columns : List.of("id, tytul, cena", "id, cena, tytul")) { // ktoś przestawił kolumny
    String sql = "SELECT " + columns + " FROM ksiazki WHERE id = 1";
    System.out.println("numer 2: " + query(connection, sql, row -> row.getString(2)) + ", nazwa: " + query(connection, sql, row -> row.getString("tytul")));
}`, QUERY) },
    19: { prompt: 'Napisz przepis na dowolny rekord: nazwy pól rekordu mają odpowiadać aliasom kolumn.', hint: 'getRecordComponents() i konstruktor z refleksji.', solution: M(KSQL, `query(connection, "SELECT id, tytul AS title, strony AS pages FROM ksiazki ORDER BY id", recordMapper(ShortBook.class)).forEach(System.out::println);`, QUERY + `record ShortBook(int id, String title, Integer pages) {
}

static <T extends Record> RowMapper<T> recordMapper(Class<T> type) {
    RecordComponent[] parts = type.getRecordComponents();
    Class<?>[] types = Arrays.stream(parts).map(RecordComponent::getType).toArray(Class<?>[]::new);
    return row -> {
        Object[] values = new Object[parts.length];
        for (int i = 0; i < parts.length; i++) {
            values[i] = row.getObject(parts[i].getName());
            if (values[i] == null && types[i].isPrimitive()) throw new IllegalStateException("Pusta wartość dla " + parts[i].getName());
        }
        try {
            return type.getDeclaredConstructor(types).newInstance(values);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException("Nie umiem złożyć " + type.getSimpleName(), e);
        }
    };
}

`, ['java.lang.reflect.RecordComponent', 'java.util.Arrays']) },
    20: { prompt: 'Przetwarzaj milionowy wynik bez listy: podaj, co zrobić z każdym obiektem.', hint: 'Zamiast List<T> przyjmij Consumer<T>.', solution: M('CREATE TABLE sprzedaz (kwota INT); INSERT INTO sprzedaz SELECT x FROM SYSTEM_RANGE(1, 100000);', `long[] sum = {0};
int rows = forEach(connection, "SELECT kwota FROM sprzedaz", row -> row.getInt(1), amount -> sum[0] += amount);
System.out.println(rows + " wierszy, suma " + sum[0]); // w pamięci był zawsze jeden wiersz`, QUERY + `static <T> int forEach(Connection connection, String sql, RowMapper<T> mapper, Consumer<T> action) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.setFetchSize(500); // w PostgreSQL działa tylko w transakcji
        try (ResultSet rows = statement.executeQuery(sql)) {
            int count = 0;
            while (rows.next()) {
                action.accept(mapper.map(rows));
                count++;
            }
            return count;
        }
    }
}

`, ['java.util.function.Consumer']) },
    21: { prompt: 'Policz sumę cen raz przez double, raz przez BigDecimal.', hint: 'Dziesięć razy 0,10.', solution: M('CREATE TABLE ceny (cena DECIMAL(8, 2)); INSERT INTO ceny SELECT 0.10 FROM SYSTEM_RANGE(1, 10);', `double wrong = 0;
for (double price : query(connection, "SELECT cena FROM ceny", row -> row.getDouble(1))) wrong += price;
BigDecimal right = query(connection, "SELECT cena FROM ceny", row -> row.getBigDecimal(1)).stream().reduce(BigDecimal.ZERO, BigDecimal::add);
System.out.println(wrong + " a " + right); // 0.9999999999999999 a 1.00`, QUERY, BD) },
    22: { prompt: 'Zapisz i odczytaj chwilę ze strefą. Pokaż, że to ten sam moment, choć inny zapis.', hint: 'TIMESTAMP WITH TIME ZONE i OffsetDateTime.', solution: M('CREATE TABLE spotkania (kiedy TIMESTAMP WITH TIME ZONE);', `OffsetDateTime warsaw = OffsetDateTime.parse("2026-07-01T14:00:00+02:00");
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO spotkania VALUES (?)")) {
    statement.setObject(1, warsaw);
    statement.executeUpdate();
}
OffsetDateTime read = query(connection, "SELECT kiedy FROM spotkania", row -> row.getObject(1, OffsetDateTime.class)).get(0);
System.out.println("ta sama chwila: " + read.toInstant().equals(warsaw.toInstant()));
System.out.println("w Londynie: " + read.atZoneSameInstant(ZoneId.of("Europe/London")).toLocalTime()); // 13:00
// PostgreSQL oddaje zawsze zapis w UTC (+00:00), dlatego porównuj chwile, a nie teksty`, QUERY, ['java.time.OffsetDateTime', 'java.time.ZoneId']) },
    23: { prompt: 'Zapamiętuj przeczytane książki w mapie, a po zmianie usuwaj je z pamięci.', hint: 'Pokaż też, co się stanie, gdy zapomnisz usunąć.', solution: M(KSQL, `Cache cache = new Cache(connection);
System.out.println(cache.title(1) + ", " + cache.title(1) + ", zapytań " + cache.queries); // jedno
query(connection, "SELECT id FROM FINAL TABLE (UPDATE ksiazki SET tytul = 'Lalka 2' WHERE id = 1)", row -> row.getInt(1));
System.out.println("po zmianie z boku: " + cache.title(1)); // stara wartość
cache.forget(1);
System.out.println("po forget: " + cache.title(1));`, QUERY + `static class Cache {
    private final Map<Integer, String> titles = new HashMap<>();
    private final Connection connection;
    int queries;

    Cache(Connection connection) {
        this.connection = connection;
    }

    String title(int id) throws SQLException {
        if (!titles.containsKey(id)) {
            queries++;
            titles.put(id, query(connection, "SELECT tytul FROM ksiazki WHERE id = ?", row -> row.getString(1), id).get(0));
        }
        return titles.get(id);
    }

    void forget(int id) {
        titles.remove(id);
    }
}

`) },
    24: { prompt: 'Napisz przepis z przedrostkiem kolumn i użyj go dla autora i książki w jednym wierszu.', hint: 'author(row, "a_"), book(row, "k_").', solution: M(ASQL, `query(connection, """
        SELECT a.id AS a_id, a.nazwa AS a_nazwa, k.id AS k_id, k.tytul AS k_nazwa
        FROM ksiazki k JOIN autorzy a ON a.id = k.autor
        ORDER BY k.id""", row -> item(row, "k_") + " napisał " + item(row, "a_")).forEach(System.out::println);`, QUERY + `record Item(int id, String name) {
}

static Item item(ResultSet row, String prefix) throws SQLException {
    return new Item(row.getInt(prefix + "id"), row.getString(prefix + "nazwa"));
}

`) },
    25: { prompt: 'Napisz test mapowania: znany wiersz z pustą wartością i polskimi znakami.', hint: 'Porównaj cały rekord przez equals.', solution: M(KSQL + " INSERT INTO ksiazki VALUES (4, 'Żółty kot', 0.50, NULL);", `Book expected = new Book(4, "Żółty kot", new BigDecimal("0.50"), null);
Book actual = query(connection, "SELECT * FROM ksiazki WHERE id = 4", Main::book).get(0);
System.out.println(expected.equals(actual) ? "OK" : "BŁĄD: " + actual);
System.out.println("0.5 i 0.50 równe: " + new BigDecimal("0.5").equals(actual.price())); // false, BigDecimal patrzy na liczbę miejsc
System.out.println("compareTo: " + new BigDecimal("0.5").compareTo(actual.price()));     // 0`, QUERY + BOOK, BD) },
    26: { prompt: 'Pokaż błąd: getBoolean dla pustej wartości mówi „nie zgadza się na maile”. Rozróżnij trzy stany.', hint: 'Boolean z null, a do wyświetlania osobne zdanie.', solution: M("CREATE TABLE zgody (imie VARCHAR(10), maile BOOLEAN); INSERT INTO zgody VALUES ('Anna', TRUE), ('Olek', FALSE), ('Ewa', NULL);", `query(connection, "SELECT * FROM zgody", row -> {
    Boolean consent = row.getObject("maile", Boolean.class);
    String text = consent == null ? "nie pytaliśmy" : consent ? "tak" : "nie";
    return row.getString("imie") + ": getBoolean " + row.getBoolean("maile") + ", naprawdę " + text;
}).forEach(System.out::println);`, QUERY) },
    27: { prompt: 'Zmapuj książkę z listą tagów w osobnej tabeli dwoma zapytaniami, bez powtarzania książek.', hint: 'Najpierw książki, potem wszystkie tagi z IN, na końcu połączenie w Javie.', solution: M(KSQL + " CREATE TABLE tagi (ksiazka INT, tag VARCHAR(10)); INSERT INTO tagi VALUES (1, 'klasyka'), (1, 'lektura'), (3, 'dramat');", `record Tagged(int id, String title, List<String> tags) {
}
Map<Integer, List<String>> tags = new HashMap<>();
query(connection, "SELECT * FROM tagi WHERE ksiazka IN (?, ?, ?) ORDER BY tag", row -> tags.computeIfAbsent(row.getInt("ksiazka"), key -> new ArrayList<>()).add(row.getString("tag")), 1, 2, 3);
query(connection, "SELECT id, tytul FROM ksiazki ORDER BY id", row -> new Tagged(row.getInt("id"), row.getString("tytul"), tags.getOrDefault(row.getInt("id"), List.of()))).forEach(System.out::println);`, QUERY) },
    28: { prompt: 'Opakuj query tak, by błąd mapowania mówił, które zapytanie i który wiersz zawiódł.', hint: 'Licznik wierszy i własny wyjątek z przyczyną.', solution: M("CREATE TABLE dane (wartosc VARCHAR(10)); INSERT INTO dane VALUES ('1'), ('2'), ('trzy');", `try {
    explained(connection, "SELECT wartosc FROM dane", row -> Integer.parseInt(row.getString(1)));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + " <- " + e.getCause().getMessage());
}`, QUERY + `static <T> List<T> explained(Connection connection, String sql, RowMapper<T> mapper) throws SQLException {
    int[] number = {0};
    return query(connection, sql, row -> {
        number[0]++;
        try {
            return mapper.map(row);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Wiersz " + number[0] + " zapytania [" + sql + "]", e);
        }
    });
}

`) },
    29: { prompt: 'Złóż raport działów: suma i liczba osób, posortowane w bazie, wypisane w Javie.', hint: 'GROUP BY z aliasami i jeden mały rekord.', solution: M("CREATE TABLE pracownicy (dzial VARCHAR(10), pensja DECIMAL(8, 2)); INSERT INTO pracownicy VALUES ('IT', 9000), ('IT', 11000), ('Biuro', 6000), ('Biuro', 6500), ('Magazyn', 5500);", `record Row(String department, int people, BigDecimal total) {
    BigDecimal average() {
        return total.divide(BigDecimal.valueOf(people), 2, RoundingMode.HALF_UP); // bez zaokrąglenia 1/3 rzuci wyjątek
    }
}
query(connection, "SELECT dzial, COUNT(*) AS osoby, SUM(pensja) AS razem FROM pracownicy GROUP BY dzial ORDER BY razem DESC",
        row -> new Row(row.getString("dzial"), row.getInt("osoby"), row.getBigDecimal("razem")))
        .forEach(r -> System.out.println(r.department() + ": " + r.people() + " os., razem " + r.total() + ", średnio " + r.average()));`, QUERY, [...BD, 'java.math.RoundingMode']) },
    30: { prompt: 'Złóż małe repozytorium: findById, findAll ze stroną, autorzy z książkami bez N+1 i test z pustymi wartościami.', hint: 'Połącz zadania 6, 13, 17 i 25.', solution: M(ASQL + " INSERT INTO ksiazki VALUES (13, NULL, 'Anonim');", `Library library = new Library(connection);
System.out.println(library.findBook(12) + " " + library.findBook(99));
System.out.println(library.books(0, 2) + " " + library.books(1, 2));
library.authors().forEach(System.out::println);
System.out.println("zapytań " + library.queries); // 5, bez względu na liczbę autorów
System.out.println(library.findBook(13).orElseThrow().authorId() == null ? "OK pusty autor" : "BŁĄD");`, QUERY + `record BookRow(int id, String title, Integer authorId) {
}

record Author(String name, List<String> titles) {
}

static class Library {
    private final Connection connection;
    int queries;

    Library(Connection connection) {
        this.connection = connection;
    }

    private static BookRow book(ResultSet row) throws SQLException {
        return new BookRow(row.getInt("id"), row.getString("tytul"), row.getObject("autor", Integer.class));
    }

    private <T> List<T> run(String sql, RowMapper<T> mapper, Object... values) throws SQLException {
        queries++;
        return query(connection, sql, mapper, values);
    }

    Optional<BookRow> findBook(int id) throws SQLException {
        return run("SELECT id, tytul, autor FROM ksiazki WHERE id = ?", Library::book, id).stream().findFirst();
    }

    List<BookRow> books(int page, int size) throws SQLException {
        return run("SELECT id, tytul, autor FROM ksiazki ORDER BY id LIMIT ? OFFSET ?", Library::book, size, page * size);
    }

    Collection<Author> authors() throws SQLException {
        Map<Integer, Author> result = new LinkedHashMap<>();
        run("SELECT a.id AS autor_id, a.nazwa, k.tytul FROM autorzy a LEFT JOIN ksiazki k ON k.autor = a.id ORDER BY a.id, k.id", row -> {
            Author author = result.get(row.getInt("autor_id"));
            if (author == null) result.put(row.getInt("autor_id"), author = new Author(row.getString("nazwa"), new ArrayList<>()));
            if (row.getString("tytul") != null) author.titles().add(row.getString("tytul"));
            return author;
        });
        return result.values();
    }
}

`, ['java.util.Collection']) },
  },
  quiz: {
    1: Q('B', 'Na czym polega mapowanie wiersza?', ['Na zapisaniu obiektu do bazy poleceniem INSERT', 'Na zamianie jednego wiersza w jeden obiekt', 'Na narysowaniu relacji między tabelami', 'Na posortowaniu wyników w Javie'], 'Kolumny stają się polami, a typy SQL typami Javy. Reszta programu nie musi już znać ResultSet.'),
    2: Q('D', 'Metoda book(ResultSet row) składa książkę. Kto woła next()?', ['Metoda book(), na samym początku', 'Metoda book(), ale dopiero na końcu', 'Nikt, pierwszy wiersz jest gotowy od razu', 'Kod na zewnątrz, który prowadzi pętlę'], 'Dzięki temu ta sama metoda działa dla jednego wiersza i dla stu. next() w środku pomijałoby co drugi.'),
    3: Q('A', 'Dlaczego składanie obiektu wydzielić do osobnej metody?', ['Nowa kolumna to zmiana w jednym miejscu', 'Baza szybciej odpowiada na zapytanie', 'Bez tego ResultSet się nie zamknie', 'Bo JDBC przyjmuje tylko metody statyczne'], 'findById, findAll i wyszukiwarka użyją tej samej metody. Kopie prędzej czy później zaczną się różnić.'),
    4: J('C', 'Co wypisze:', ['null', 'Błąd', '0', '680'], 'int nie może być pusty, więc getInt() dla NULL oddaje 0. Tak rodzą się książki o zerowej liczbie stron.', rd('SELECT strony FROM ksiazki WHERE id = 2', 'row.next();\nSystem.out.println(row.getInt("strony"));'), [K]),
    5: J('A', 'Co wypisze:', ['null', '0', 'Błąd', '-1'], 'getObject z klasą Integer umie oddać brak wartości. Pole w obiekcie też musi być Integer, nie int.', rd('SELECT strony FROM ksiazki WHERE id = 2', 'row.next();\nSystem.out.println(row.getObject("strony", Integer.class));'), [K]),
    6: J('D', 'Co wypisze:', ['true', '0', 'null', 'false'], 'wasNull() pyta o ostatni odczyt, a ostatni był tytuł. Pytaj zaraz po kolumnie, której dotyczy.', rd('SELECT * FROM ksiazki WHERE id = 2', 'row.next();\nint pages = row.getInt("strony");\nString title = row.getString("tytul");\nSystem.out.println(row.wasNull());'), [K]),
    7: J('B', 'Co się stanie?', ['Wypisze null', 'SQLException, nie ma takiej kolumny', 'Wypisze pusty tekst', 'Wypisze Lalka'], 'Kolumna nazywa się tytul. Błąd wychodzi dopiero przy odczycie wiersza, więc test z pustą tabelą go nie znajdzie.', rd('SELECT * FROM ksiazki WHERE id = 1', 'row.next();\nSystem.out.println(row.getString("nazwa"));'), [K], { ocz: 'BLAD 42S22' }),
    8: J('C', 'Co się stanie?', ['Wypisze Lalka', 'Wypisze null', 'SQLException, nie stoisz na wierszu', 'Wypisze 1'], 'Kursor zaczyna przed pierwszym wierszem. Najpierw next(), potem odczyt.', rd('SELECT * FROM ksiazki WHERE id = 1', 'System.out.println(row.getString("tytul"));'), [K], { ocz: 'BLAD 02000' }),
    9: J('A', 'Co wypisze:', ['7', '1', 'Błąd', 'null'], 'Obie tabele mają kolumnę id, a getInt("id") bierze pierwszą z lewej, czyli autora. Nadaj aliasy.', rd('SELECT a.id, k.id FROM autorzy a CROSS JOIN ksiazki k WHERE k.id = 1', 'row.next();\nSystem.out.println(row.getInt("id"));'), [K, AU]),
    10: J('D', 'Co wypisze:', ['7', 'Błąd', '71', '1'], 'Alias rozróżnia dwie kolumny id. Teraz nie ma wątpliwości, o którą chodzi.', rd('SELECT a.id AS autor_id, k.id AS ksiazka_id FROM autorzy a CROSS JOIN ksiazki k WHERE k.id = 1', 'row.next();\nSystem.out.println(row.getInt("ksiazka_id"));'), [K, AU]),
    11: J('B', 'Co wypisze:', ['0', '2', '1', '680'], 'COUNT(*) liczy wiersze, a alias „ile” staje się nazwą kolumny. Obliczenia mapuje się tak samo jak zwykłe kolumny.', rd('SELECT COUNT(*) AS ile FROM ksiazki', 'row.next();\nSystem.out.println(row.getInt("ile"));'), [K]),
    12: J('C', 'Co wypisze:', ['2', '680', '1', '0'], 'COUNT(strony) pomija puste wartości, więc liczy tylko Lalkę. COUNT(*) dałoby 2.', rd('SELECT COUNT(strony) AS ile FROM ksiazki', 'row.next();\nSystem.out.println(row.getInt("ile"));'), [K]),
    13: J('A', 'Co wypisze:', ['null', '0', 'Błąd', 'false'], 'Suma z zera wierszy to NULL, a nie zero. COALESCE(SUM(…), 0) w SQL da zero.', rd('SELECT SUM(strony) AS suma FROM ksiazki WHERE id > 100', 'row.next();\nSystem.out.println(row.getBigDecimal("suma"));'), [K]),
    14: J('D', 'Co wypisze:', ['Błąd', 'TYTUL', 'tytul', 'Lalka'], 'Wielkość liter w nazwie kolumny nie ma dla JDBC znaczenia. Liczy się sama nazwa albo alias.', rd('SELECT tytul FROM ksiazki WHERE id = 1', 'row.next();\nSystem.out.println(row.getString("TyTuL"));'), [K]),
    15: J('B', 'Co wypisze:', ['2', '1', '0', 'Błąd'], 'Ktoś zawołał next() w warunku i drugi raz w środku. Drugi wiersz został pominięty, a po nim już nic nie było.', rd('SELECT * FROM ksiazki ORDER BY id', 'int count = 0;\nwhile (row.next()) {\n    row.next();\n    count++;\n}\nSystem.out.println(count);'), [K]),
    16: J('C', 'Co wypisze:', ['1.00', '1.0', '0.9999999999999999', 'Błąd'], 'double nie zapisze dokładnie 0,1 i błąd się zbiera. Dla pieniędzy czytaj getBigDecimal().', 'double sum = 0;\nfor (int i = 0; i < 10; i++) sum += 0.1;\nSystem.out.println(sum);'),
    17: J('A', 'Co wypisze:', ['2026-03-01', '01.03.2026', '2026-03-01 00:00:00.0', 'Błąd'], 'LocalDate to sama data, bez godziny i strefy. getObject z klasą omija stare java.sql.Date.', rd("SELECT DATE '2026-03-01' AS dzien", 'row.next();\nSystem.out.println(row.getObject("dzien", java.time.LocalDate.class));')),
    18: J('D', 'Co się stanie?', ['Wypisze 0', 'Wypisze Lalka', 'Wypisze null', 'SQLException, tekstu nie da się zamienić'], '„Lalka” to nie liczba. Sterownik spróbuje zamiany tylko wtedy, gdy tekst wygląda jak liczba.', rd('SELECT tytul FROM ksiazki WHERE id = 1', 'row.next();\nSystem.out.println(row.getInt("tytul"));'), [K], { ocz: 'BLAD 22018' }),
    19: J('B', 'Co wypisze:', ['true', 'false', 'null', 'Błąd'], 'getBoolean() dla NULL daje false. „Nie wiemy” zamieniło się w „nie”, a to nie to samo.', rd('SELECT CAST(NULL AS BOOLEAN) AS zgoda', 'row.next();\nSystem.out.println(row.getBoolean("zgoda"));')),
    20: Q('C', 'Pole pages w rekordzie ma typ int, a kolumna bywa pusta. Co zmienić?', ['Kolumnę na VARCHAR, żeby przyjęła każdą wartość', 'Nic, int przyjmie null', 'Typ pola na Integer i odczyt przez getObject', 'Nazwę pola na pagesOrZero'], 'Wtedy widać, że danych nie ma, a średnia nie będzie liczona z fałszywych zer.'),
    21: Q('B', 'Strona pokazuje 100 książek i dla każdej pyta o autora. Ile jest zapytań?', ['1', '101', '100', '200'], 'Jedno po listę i sto po autorów. To problem N+1: jeden JOIN albo jedno zapytanie z IN go usuwa.'),
    22: Q('D', 'Czemu N+1 często nie widać na komputerze programisty?', ['Testy wyłączają JOIN', 'Baza H2 sama łączy takie zapytania w jedno', 'IDE ukrywa wolne zapytania', 'Jest mało danych, a baza jest obok'], 'Trzy autorów po 0,1 ms nikt nie poczuje. Tysiąc po 2 ms to dwie sekundy czekania.'),
    23: Q('A', 'Autor z trzema książkami po JOIN. Ile wierszy i ile obiektów Author?', ['3 wiersze, 1 obiekt', '1 wiersz, 3 obiekty', '3 wiersze, 3 obiekty', '1 wiersz, 1 obiekt'], 'Autor powtarza się w każdym wierszu. Mapa numer → autor pilnuje, żeby powstał raz.'),
    24: Q('C', 'Składasz autorów z książkami w mapie. Czemu LinkedHashMap?', ['HashMap nie przyjmuje liczb jako kluczy', 'Jest potrzebna do JOIN', 'Zachowuje kolejność z ORDER BY', 'Sama usuwa powtórzone książki'], 'HashMap wymieszałaby autorów i sortowanie w bazie poszłoby na marne.'),
    25: Q('B', 'LEFT JOIN: autor bez książek ma w wyniku tytuł NULL. Co zrobić?', ['Dodać null do listy książek', 'Nie dodawać nic, lista zostaje pusta', 'Pominąć całego autora', 'Rzucić wyjątek, bo autor musi mieć książki'], 'Lista z jednym null popsuje potem size() i wyświetlanie. Sprawdź klucz książki, zanim ją dodasz.'),
    26: Q('D', 'getString(2) czy getString("tytul")?', ['Numer, bo nazwy kolumn bywają długie i nieczytelne', 'Obojętnie, wynik zawsze jest ten sam', 'Numer, bo nazwy nie działają z JOIN', 'Nazwa, bo przeżyje zmianę kolejności kolumn'], 'Numery kuszą krótszym zapisem. Po wstawieniu nowej kolumny czytałyby co innego, często bez błędu.'),
    27: Q('A', 'Kiedy numer kolumny jest w porządku?', ['Gdy zapytanie ma jedną kolumnę, np. COUNT(*)', 'Gdy tabela ma dużo kolumn', 'Gdy używasz SELECT *', 'Gdy kolumny w tabeli mogą się zmienić w przyszłości'], 'Przy jednej wartości nie ma czego pomylić. Przy kilku wygrywa nazwa.'),
    28: Q('C', 'Czemu unikać SELECT * w programie?', ['Nie działa z PreparedStatement i z parametrami zapytania', 'Zawsze zwraca wiersze w złej kolejności', 'Pobiera zbędne kolumny i zmienia się z tabelą', 'Nie pozwala na WHERE'], 'Ktoś doda kolumnę ze zdjęciem i lista zacznie ciągnąć megabajty. Wymień to, czego potrzebujesz.'),
    29: Q('B', 'Lista książek pokazuje tytuł i cenę, a tabela ma 30 kolumn. Co mapować?', ['Pełny obiekt Book ze wszystkimi trzydziestoma polami', 'Mały rekord z tym, co widać na liście', 'Map<String, Object>', 'Sam ResultSet'], 'Mniej danych jedzie po sieci i widać, czego strona potrzebuje. Pełny obiekt zostaw na stronę szczegółów.'),
    30: Q('D', 'Do czego przydaje się Map<String, Object> zamiast rekordu?', ['Do każdej tabeli, bo jest ogólna i nie wymaga klas', 'Do pieniędzy', 'Do sprawdzania typów przy kompilacji', 'Do podglądu dowolnego zapytania w narzędziu'], 'W zwykłym kodzie literówka w kluczu wyjdzie dopiero w działaniu. Rekord sprawdzi kompilator.'),
    31: Q('A', 'findById nie znalazło wiersza. Co oddać?', ['Optional.empty()', 'Obiekt z samymi zerami', 'Pusty ResultSet', 'SQLException z kodem 23505'], 'Brak wiersza to normalna odpowiedź. Obiekt z zerami udawałby prawdziwą książkę.'),
    32: Q('C', 'queryOne dostało dwa wiersze. Co jest najrozsądniejsze?', ['Oddać pierwszy wiersz i nic nikomu nie mówić', 'Oddać ostatni', 'Rzucić wyjątek, bo założenie było błędne', 'Połączyć oba w jeden'], 'Miał być jeden, a są dwa, więc brakuje UNIQUE albo warunku. Cicha zgoda ukryje błąd na lata.'),
    33: Q('B', 'Co robi RowMapper<T> w Springu?', ['Zapisuje obiekt do tabeli', 'Opisuje, jak z wiersza zrobić T', 'Tworzy tabelę na podstawie klasy', 'Łączy dwie bazy'], 'To ten sam pomysł, który piszesz w tej lekcji. Pętlę i zamykanie bierze na siebie JdbcTemplate.'),
    34: Q('D', 'DataClassRowMapper w Springu. Na czym polega?', ['Wymaga pisania własnej pętli po wierszach', 'Działa tylko z H2', 'Zamienia rekord w tabelę', 'Dopasowuje kolumny do pól po nazwach'], 'first_name trafi do firstName. Wygodne, ale przy zmianie nazwy pola dowiesz się dopiero w działaniu.'),
    35: Q('A', 'Pole w bazie to VARCHAR ze statusem, a w Javie enum. Na co uważać?', ['Na wartość, której enum nie zna', 'Na to, że enum nie działa z bazą', 'Na długość nazwy klasy', 'Na kolejność stałych przy valueOf()'], 'valueOf() rzuci IllegalArgumentException. Dodaj numer wiersza do komunikatu, a w tabeli CHECK.'),
    36: Q('C', 'Zapis enuma jako numer (ordinal) czy nazwa?', ['Numer, bo zajmuje mniej miejsca i szybciej się porównuje', 'Obojętnie', 'Nazwa, bo dopisanie stałej nie przesunie numerów', 'Numer, bo jest czytelniejszy w SQL'], 'Wstawienie nowej stałej w środek zmieniłoby znaczenie wszystkich starych wierszy.'),
    37: Q('B', 'Który typ dla kolumny z ceną?', ['double', 'BigDecimal', 'float', 'String'], 'Liczby binarne nie zapiszą dokładnie 0,10. Różnica jednego grosza potrafi zatrzymać księgowość.'),
    38: Q('D', 'new BigDecimal("0.5").equals(new BigDecimal("0.50")). Co zwróci?', ['true', 'Wyjątek', 'null', 'false, bo różni się liczba miejsc'], 'Baza oddaje tyle miejsc, ile ma kolumna. Do porównania wartości użyj compareTo() == 0.'),
    39: Q('A', 'Który typ dla „data urodzenia”?', ['LocalDate', 'LocalDateTime', 'Instant', 'java.util.Date'], 'Nie ma godziny ani strefy. Zapis z godziną potrafi przesunąć urodziny o jeden dzień.'),
    40: Q('C', 'Który typ dla „kiedy klient złożył zamówienie”, gdy sklep działa w kilku krajach?', ['LocalDate', 'String z datą', 'OffsetDateTime albo Instant', 'LocalTime'], 'To konkretna chwila na świecie. Strefę wybierasz dopiero przy wyświetlaniu.'),
    41: Q('B', 'Kolumna NOT NULL w tabeli. Czy mapowanie musi sprawdzać null?', ['Tak, zawsze i dla każdej kolumny, bo reguły bywają łamane', 'Zwykle nie, ale LEFT JOIN i tak może dać NULL', 'Nie, NULL nigdy nie wróci', 'Tak, bo getString rzuca wyjątek dla NULL'], 'Reguła dotyczy tabeli, nie wyniku zapytania. Brak pasującego wiersza po prawej stronie daje same NULL.'),
    42: Q('D', 'Adres to trzy kolumny w tabeli klientów. Jak go zmapować?', ['Jako trzy osobne listy', 'Jako jeden sklejony tekst', 'Jako osobną tabelę w Javie', 'Jako rekord Address wewnątrz Customer'], 'Trzy wartości, które mają sens razem, dostają własną nazwę. Gdy są puste, całe pole ustaw na null.'),
    43: Q('A', 'Strona ma pokazać 20 z 100 000 książek. Gdzie wybrać dwudziestkę?', ['W bazie: ORDER BY, LIMIT i OFFSET', 'W Javie: pobrać wszystkie i użyć subList()', 'W przeglądarce', 'W mapowaniu, przez licznik'], 'Pobranie wszystkich zajmie pamięć i sieć tylko po to, by wyrzucić prawie całość.'),
    44: Q('C', 'LIMIT bez ORDER BY. Co może pójść źle?', ['LIMIT nie zadziała', 'Zapytanie odda wszystkie wiersze', 'Ta sama książka pojawi się na dwóch stronach', 'Baza doda własny ORDER BY id i zmieni kolejność stron'], 'Bez sortowania kolejność nie jest obiecana. Dodaj też unikalną kolumnę na końcu, np. ORDER BY tytul, id.'),
    45: Q('B', 'OFFSET 90000 działa wolno. Dlaczego?', ['LIMIT jest za mały', 'Baza musi przejść i pominąć 90 000 wierszy', 'OFFSET wyłącza pulę połączeń', 'Wiersze jadą do Javy i dopiero tam są usuwane z listy'], 'Szybciej jest pamiętać ostatni numer: WHERE id > ? ORDER BY id LIMIT 20.'),
    46: Q('D', 'Jak bez COUNT(*) sprawdzić, czy jest następna strona?', ['Nie da się', 'Zapytać o ostatni numer w tabeli', 'Sprawdzić, czy bieżąca strona jest całkowicie zapełniona', 'Pobrać o jeden wiersz więcej niż rozmiar strony'], 'Przyszło 21 zamiast 20, więc jest co pokazać dalej. Sama pełna strona może być ostatnią.'),
    47: Q('A', 'Milion wierszy do pliku. Lista czy wiersz po wierszu?', ['Wiersz po wierszu, z podaną akcją', 'Lista, bo jest prostsza i szybsza w działaniu', 'Lista List<List<Book>>', 'Milion zapytań po jednym'], 'W pamięci masz wtedy jeden obiekt naraz. Pamiętaj o setFetchSize(), a w PostgreSQL także o transakcji.'),
    48: Q('C', 'PostgreSQL ignoruje setFetchSize(500). Czego brakuje?', ['Indeksu', 'Rekordu w Javie', 'Wyłączonego auto-commit', 'Klucza głównego'], 'Porcje działają tylko w transakcji. Bez niej sterownik wczytuje cały wynik do pamięci.'),
    49: Q('B', 'Czy metoda mapująca powinna wołać bazę po dodatkowe dane?', ['Tak, wtedy obiekt jest pełny', 'Nie, ukryte zapytanie wykona się dla każdego wiersza', 'Tak, ale tylko przez Statement', 'Nie, bo ResultSet na to nie pozwala'], 'Dane dołącz w JOIN albo pobierz osobno raz dla wszystkich.'),
    50: Q('D', 'Lambda w RowMapper rzuca SQLException. Czemu Function<ResultSet, T> nie wystarczy?', ['Function nie przyjmuje parametrów', 'Function zwraca zawsze String', 'Function działa tylko w strumieniach, a nie w zwykłej pętli', 'Function nie pozwala rzucić sprawdzanego wyjątku'], 'Dlatego piszesz własny interfejs z throws SQLException. To jedna linijka.'),
    51: Q('A', 'Rekord czy klasa z setterami dla wiersza z bazy?', ['Rekord, bo wszystko dostaje w konstruktorze', 'Klasa, bo rekord nie może mieć żadnych metod', 'Rekord, bo sam pisze SQL', 'Klasa, bo rekord nie przyjmie null'], 'Nie da się zapomnieć o żadnym polu. Hibernate potrzebuje klas, ale do odczytu też przyjmie rekordy.'),
    52: Q('C', 'Rekord ma dwa pola String obok siebie: imie i nazwisko. Jaki błąd łatwo popełnić?', ['Rekord się nie skompiluje', 'Oba pola będą null', 'Zamienić je miejscami w konstruktorze', 'Baza połączy je w jedno'], 'Kompilator widzi dwa napisy i nie protestuje. Wykryje to test z różnymi wartościami.'),
    53: Q('B', 'Jaki test mapowania jest najlepszy?', ['Pusta tabela', 'Wiersz z różnymi wartościami i drugi z pustymi', 'Tysiąc takich samych wierszy, żeby sprawdzić wydajność', 'Sprawdzenie samej liczby wierszy'], 'Różne wartości wykryją zamienione kolumny, a puste wykryją fałszywe zera.'),
    54: Q('D', 'Wszystkie wartości w teście to 1 i "a". Czego taki test nie wykryje?', ['Literówki w nazwie kolumny', 'Braku tabeli', 'Złego SQL', 'Zamienionych miejscami kolumn'], 'Zamiana id z numerem autora też da 1. Każdej kolumnie daj inną wartość.'),
    55: Q('A', 'Pamiętasz książki w Map, żeby nie pytać bazy. Główne ryzyko?', ['Po zmianie w bazie pokażesz stare dane', 'Mapa zmieni typ kolumny', 'Baza zablokuje odczyt tej tabeli innym programom', 'Mapa zatwierdzi transakcję'], 'Trzeba ją czyścić po zmianie albo po czasie. Mapa bez limitu zje też całą pamięć.'),
    56: Q('C', 'Do czego służy getColumnLabel() zamiast getColumnName()?', ['Zwraca typ kolumny', 'Zwraca opis z dokumentacji', 'Uwzględnia alias nadany przez AS', 'Zwraca numer kolumny'], 'Przy „tytul AS nazwa” Label da nazwa, a Name może dać tytul. W mapowaniu liczy się alias.'),
    57: Q('B', 'Kolumna w bazie to first_name, a pole w Javie firstName. Co z tym zrobić?', ['Zmienić nazwę w bazie na firstName', 'Nic, metoda mapująca łączy jedno z drugim', 'Nazwać pole first_name', 'Użyć numeru kolumny'], 'Każda strona trzyma się swojego zwyczaju. Miejscem spotkania jest właśnie mapowanie.'),
    58: Q('D', 'W SQL: imie || \' \' || nazwisko AS pelne. Czy to dobre miejsce na łączenie?', ['Nie, SQL nie umie łączyć tekstów', 'Tak, zawsze najlepsze', 'Nie, bo alias nie może być polskim słowem', 'Dla raportu tak, ale w obiekcie zwykle trzymaj dwa pola'], 'Z dwóch pól zrobisz pełną nazwę, a z pełnej nie odtworzysz pewnie dwóch. NULL w jednym psuje też cały wynik.'),
    59: Q('A', 'Zapytanie zwraca kolumnę COUNT(*) bez aliasu. Jak ją odczytać pewnie?', ['Dodać AS ile albo czytać getLong(1)', 'getLong("count")', 'getLong("COUNT")', 'getLong(0)'], 'Każda baza nazwie taką kolumnę po swojemu. Kolumny numeruje się od 1, więc 0 da błąd.'),
    60: Q('C', 'Książka ma 2 tagi i 3 opinie, a Ty łączysz obie tabele naraz. Ile będzie wierszy?', ['2', '5', '6', '3'], 'Każdy tag spotka się z każdą opinią. Lepiej zrobić dwa osobne zapytania z IN.'),
    61: Q('B', 'Po takim podwójnym JOIN suma ocen wychodzi dwa razy za duża. Przyczyna?', ['SUM zaokrągla każdą ocenę w górę do pełnej liczby', 'Każda opinia pojawiła się raz na każdy tag', 'Oceny są tekstem', 'Brakuje commit()'], 'Policz sumę w osobnym zapytaniu albo w podzapytaniu przed złączeniem.'),
    62: Q('D', 'Która metoda powinna widzieć ResultSet?', ['Kontroler HTTP', 'Klasa Book', 'Cały serwis', 'Tylko warstwa, która czyta z bazy'], 'Dalej idą obiekty. ResultSet i tak przestanie działać po zamknięciu połączenia.'),
    63: Q('A', 'Klasa Book ma konstruktor Book(ResultSet row). Czemu to kiepski pomysł?', ['Zwykła klasa zaczyna zależeć od bazy', 'Konstruktor nie może rzucać wyjątku', 'ResultSet nie da się przekazać', 'Rekord nie może mieć konstruktora'], 'W teście potrzebowałbyś bazy, żeby zrobić jedną książkę. Trzymaj mapowanie obok SQL.'),
    64: Q('C', 'Kolumna tak/nie w starej bazie to CHAR(1) z T i N. Gdzie zamienić na boolean?', ['Na stronie HTML', 'W każdym miejscu użycia', 'W metodzie mapującej', 'Nigdzie, zostawić tekst'], '"T".equals(row.getString("aktywny")) raz i koniec. Reszta programu widzi czysty boolean.'),
    65: Q('B', 'getInt() na kolumnie BIGINT z wartością 9 000 000 000. Co się stanie w H2?', ['Wynik będzie ujemny', 'Wyjątek, liczba się nie mieści', 'Wynik zostanie obcięty do 2147483647', 'Wynik będzie poprawny'], 'int kończy się na około 2,1 miliarda. Czytaj getLong() i trzymaj numery w long.'),
    66: Q('D', 'Pole tags to jeden VARCHAR „java,sql,web”. Jaki jest kłopot?', ['Nie da się go odczytać', 'getString() odda tylko pierwszy tag', 'Nie działa z rekordem', 'Trudno szukać i liczyć w SQL, lepsza osobna tabela'], 'split(",") w Javie zadziała, ale zapytanie „książki z tagiem sql” będzie wolne i zawodne.'),
    67: Q('A', 'Kolumna JSON w PostgreSQL. Jak ją zmapować?', ['getString() i biblioteka, np. Jackson', 'getInt()', 'Nie da się jej czytać z Javy', 'Przez getBoolean()'], 'Mapowanie zamienia tekst w obiekt. Sprawdź, co zrobić z polami, których Twoja klasa nie zna.'),
    68: Q('C', 'Zdjęcie jest w kolumnie BLOB, a lista książek działa wolno. Co zrobić najpierw?', ['Zmniejszyć liczbę książek w tabeli', 'Zamienić BLOB na VARCHAR', 'Nie pobierać tej kolumny na liście', 'Dodać indeks na zdjęciu'], 'Zdjęcie dociągniesz osobnym żądaniem. Często lepiej trzymać plik poza bazą, a w tabeli adres.'),
    69: Q('B', 'Test przechodzi na H2, a na PostgreSQL getInt("ID_KLIENTA") nie znajduje kolumny. Co sprawdzić?', ['Wielkość liter w getInt(), bo decyduje', 'Prawdziwą nazwę lub alias w zapytaniu', 'Liczbę wierszy', 'Rozmiar puli'], 'Wielkość liter w getInt() nie ma znaczenia. Zwykle różni się nazwa automatyczna albo zapytanie.'),
    70: Q('D', 'Co daje generyczne <T> w query()?', ['Szybsze zapytania', 'Automatyczne tworzenie tabel', 'Możliwość pominięcia SQL', 'Jedną metodę dla książek, autorów i liczb'], 'Typ wyniku zależy od przepisu, który podasz. Rzutowanie nie jest potrzebne.'),
    71: Q('A', 'List<T> z query() dla pustego wyniku. Co dostaniesz?', ['Pustą listę', 'null', 'Listę z jednym null', 'Wyjątek'], 'Pętla nie wykonała się ani razu. Wywołujący może spokojnie zawołać size() albo forEach().'),
    72: Q('C', 'Mapowanie po nazwie przeszukuje kolumny. Czy to spowalnia program?', ['Tak, zawsze dwukrotnie, bo każda nazwa to osobne zapytanie', 'Tak, dlatego nazw się nie używa', 'Niezauważalnie, bo czas idzie na bazę i sieć', 'Nie, nazwy są szybsze od numerów'], 'Sterowniki zapamiętują numery kolumn. Przy milionach wierszy zmierz, zanim zmienisz.'),
    73: Q('B', 'Czytanie kolumn w innej kolejności niż w SELECT. Czy wolno?', ['Nie, JDBC tego zabrania', 'Zwykle tak, ale najbezpieczniej od lewej i raz', 'Tylko w PostgreSQL', 'Tylko dla liczb'], 'Dokumentacja radzi czytać od lewej do prawej dla największej zgodności. Popularne sterowniki nie robią problemu.'),
    74: Q('D', 'Obiekt ma pole „wiek”, a w bazie jest data urodzenia. Co mapować?', ['Wiek policzony raz i zapisany w bazie', 'Rok bieżący', 'Tekst „lat: 30”', 'Datę urodzenia, a wiek liczyć metodą'], 'Wiek zmienia się bez zmiany wiersza. Period.between(urodziny, dziś) da zawsze aktualny.'),
    75: Q('A', 'Lista w obiekcie Author jest ArrayList dodawaną w pętli. Co oddać na zewnątrz?', ['Kopię tylko do odczytu, List.copyOf()', 'Tę samą listę, tak jest szybciej', 'null, gdy jest pusta', 'Tablicę String[]'], 'Nikt przypadkiem nie dopisze książki autorowi w pamięci. Rób to po złożeniu wszystkich wierszy.'),
    76: Q('C', 'Zapytanie z JOIN posortowane po autorze. Czy da się składać bez mapy?', ['Nie, mapa jest konieczna przy każdym złączeniu dwóch tabel', 'Tak, ale tylko dla jednego autora', 'Tak, nowy obiekt zaczynasz, gdy zmieni się numer autora', 'Tak, przez wasNull()'], 'Działa to nawet dla milionów wierszy, bo trzymasz jednego autora. Bez ORDER BY autor powstałby kilka razy.'),
    77: Q('B', 'LIMIT 10 na JOIN autorów z książkami. Co dostaniesz?', ['Zawsze 10 autorów', '10 wierszy, czyli może tylko 2 autorów', '10 książek każdego autora', 'Błąd SQL'], 'Limit liczy wiersze, a nie obiekty. Najpierw wybierz 10 autorów, potem dociągnij ich książki.'),
    78: Q('D', 'Mapowanie rzuca wyjątek w 5000. wierszu. Co pomoże go znaleźć?', ['Ponowne uruchomienie', 'Większa pamięć', 'Usunięcie danych', 'Numer wiersza albo klucz w komunikacie'], '„For input string: trzy” bez miejsca to godzina szukania. Klucz wiersza skraca ją do minuty.'),
    79: Q('A', 'Jeden zły wiersz psuje całą listę na stronie. Czy pominąć go?', ['Można, ale z wpisem w logu i licznikiem', 'Tak, po cichu', 'Nigdy, strona ma nie działać', 'Tak, i usunąć go z bazy'], 'Ukryty brak to też błąd. Dla faktur zatrzymaj wszystko, dla listy nowości pomiń i zgłoś.'),
    80: Q('C', 'Kolumna dodana do tabeli wczoraj nie ma jeszcze pola w Javie. Co z programem?', ['Przestanie działać', 'Obiekt dostanie dodatkowe pole', 'Zadziała, gdy kolumny są wymienione po nazwie', 'Baza odrzuci SELECT'], 'Dlatego najpierw dodaje się kolumnę, a potem nową wersję programu. Usuwanie idzie w odwrotnej kolejności.'),
    81: Q('B', 'Hibernate mapuje sam. Po co znać to, co tu robisz?', ['Hibernate nie działa bez JDBC w Twoim kodzie', 'Żeby rozumieć N+1, NULL i wolne zapytania', 'Żeby pisać adnotacje szybciej', 'Nie ma to żadnego zastosowania'], 'Pod spodem jest ten sam ResultSet. Raporty i tak często pisze się zwykłym SQL.'),
    82: Q('D', 'SELECT new pl.sklep.BookRow(b.id, b.title) FROM Book b w JPA. Co to robi?', ['Dodaje wiersz do tabeli', 'Tworzy nową tabelę', 'Kopiuje encję', 'Mapuje wynik od razu na mały rekord'], 'Pobiera tylko dwie kolumny. To odpowiednik osobnego obiektu dla listy.'),
    83: Q('A', 'Obiekt ma 25 pól i konstruktor z 25 argumentami. Co podpowiada to o projekcie?', ['Warto wydzielić mniejsze części, np. Address', 'Trzeba przejść na setObject()', 'Trzeba zmniejszyć tabelę do 5 kolumn', 'Tak ma być, im więcej, tym lepiej'], 'Grupy pól, które zawsze idą razem, zasługują na własny rekord. Mapowanie też się skróci.'),
    84: Q('C', 'ResultSet zwrócony z metody z try-with-resources. Co zobaczy wywołujący?', ['Pierwszy wiersz', 'Pustą listę', 'Wyjątek, bo wynik jest zamknięty', 'Dane, ale tylko raz'], 'Mapuj w środku bloku i oddaj listę. Dane przetrwają wtedy zamknięcie połączenia.'),
    85: Q('B', 'Kwota jest w bazie w groszach (BIGINT). Co zrobić w mapowaniu?', ['Podzielić przez 100 jako double', 'BigDecimal.valueOf(grosze, 2) albo zostawić grosze w long', 'Zapisać jako tekst z przecinkiem', 'Zaokrąglić do złotych'], 'valueOf(1999, 2) to dokładnie 19.99. Jedna zasada w całym programie chroni przed pomyłką sto razy.'),
    86: Q('D', 'getString() dla kolumny DECIMAL. Czy zadziała?', ['Nie, rzuci wyjątek', 'Tak, ale odda zawsze null', 'Tylko w MySQL', 'Tak, ale liczyć lepiej na BigDecimal'], 'Prawie wszystko da się odczytać jako tekst. Do obliczeń trzeba by go i tak zamienić z powrotem.'),
    87: Q('A', 'Dwa zapytania: książki i ich tagi. Między nimi ktoś usunął książkę. Co grozi?', ['Tagi bez książki albo książka bez tagów', 'Zakleszczenie', 'Podwójne tagi', 'Nic, oba zapytania są zawsze połączone w jedno'], 'Dla strony to zwykle nieważne. Gdy dane muszą pasować, zrób oba w jednej transakcji z wyższą izolacją.'),
    88: Q('C', 'Rekrutacja: „co to jest problem N+1?”', ['Tabela z jedną kolumną za dużo', 'Błąd o jeden w pętli', 'Jedno zapytanie po listę i po jednym na każdy element', 'Brak indeksu na kluczu głównym'], 'Od razu dodaj lekarstwo: JOIN, IN albo JOIN FETCH w JPA. I powiedz, jak je wykryć: licznik zapytań w logu.'),
    89: Q('B', 'Rekrutacja: „getInt i NULL?”', ['Rzuca NullPointerException przy odczycie', 'Oddaje 0, brak sprawdzisz przez wasNull() albo getObject()', 'Oddaje -1, żeby odróżnić brak', 'Oddaje null jako Integer'], 'Krótko podaj skutek: średnia liczona z fałszywych zer.'),
    90: Q('D', 'Metoda mapująca ma 60 linii z warunkami i liczeniem rabatów. Co przenieść?', ['Mapowanie do kontrolera', 'Wszystko do SQL', 'Nic, długość nie szkodzi', 'Rabaty do logiki, tu zostaw samą zamianę'], 'Regułę rabatu chcesz testować bez bazy. Mapowanie powinno być nudne.'),
    91: Q('A', 'Data w bazie to TIMESTAMP bez strefy, zapisana czasem warszawskim. Co odczytać?', ['LocalDateTime i samemu dodać strefę', 'Instant, bo zna strefę', 'LocalDate', 'long z godziną'], 'Kolumna nie wie, jaka to strefa. Nowe tabele rób z TIMESTAMP WITH TIME ZONE.'),
    92: Q('C', 'java.sql.Date i java.sql.Timestamp. Czy używać ich w nowych klasach?', ['Tak, są wymagane przez JDBC', 'Tak, bo są dokładniejsze', 'Nie, użyj java.time przez getObject()', 'Nie, użyj String'], 'Stare klasy mylą datę ze strefą serwera. java.time mówi dokładnie, co przechowuje.'),
    93: Q('B', 'Jak wykryć N+1 w teście?', ['Zmierzyć czas na laptopie', 'Policzyć zapytania i porównać z oczekiwaną liczbą', 'Sprawdzić liczbę klas', 'Uruchomić test dwa razy'], 'Liczba zapytań nie może rosnąć z liczbą wierszy. Test z 3 i z 10 książkami powinien dać tyle samo.'),
    94: Q('D', 'Zapytanie z IN i listą 50 000 numerów. Co lepiej?', ['Tak zostawić, IN nie ma limitu', 'Zrobić 50 000 zapytań', 'Skleić numery w jeden tekst', 'Podzielić na porcje albo użyć JOIN'], 'Bazy mają limity parametrów. Jeśli numery i tak pochodzą z bazy, połącz tabele od razu.'),
    95: Q('A', 'Dwa miejsca czytają książki: jedno z autorem, drugie bez. Jeden mapper z „jeśli kolumna istnieje”?', ['Lepiej dwa rekordy i dwa krótkie przepisy', 'Tak, warunek zawsze wystarczy', 'Tak, a brakujące pola ustawić na zero', 'Lepiej jeden rekord z 40 polami'], 'Obiekt z polami, które czasem są puste, zmusza każdego do zgadywania.'),
    96: Q('C', 'Kolejność ORDER BY w bazie, a potem .collect(toSet()) w Javie. Co z kolejnością?', ['Zostaje', 'Odwraca się', 'Przepada, zwykły Set jej nie pamięta', 'Baza sortuje ponownie'], 'Zostaw listę albo użyj LinkedHashSet.'),
    97: Q('B', 'Obiekt z bazy zmieniony w Javie: book.withPrice(50). Czy baza o tym wie?', ['Tak, obiekt jest połączony z wierszem', 'Nie, trzeba wykonać UPDATE', 'Tak, po commit()', 'Nie, i nie da się tego zapisać'], 'W czystym JDBC obiekt to zwykła kopia. Automatyczny zapis zmian robi dopiero Hibernate.'),
    98: Q('D', 'Który przepis jest napisany najlepiej?', ['row -> { row.next(); return new Book(row.getInt(1)); }', 'row -> new Book(row.getInt("id"), findAuthor(row.getInt("autor")))', 'row -> null', 'row -> new Book(row.getInt("id"), row.getString("tytul"))'], 'Nie przesuwa kursora, nie pyta bazy i czyta po nazwach.'),
    99: Q('A', 'Co sprawdzić, gdy raport pokazuje średnio 453 strony zamiast 680?', ['Czy puste wartości nie są liczone jako zero', 'Czy baza ma dość pamięci', 'Czy tytuły mają polskie znaki', 'Czy lista jest posortowana'], '(680 + 680 + 0) / 3 to 453. AVG w SQL pomija NULL, a Twoja pętla z getInt() nie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najlepiej wszędzie przekazywać ResultSet', 'Każda tabela potrzebuje własnej pętli while', 'Jeden przepis na wiersz, uczciwy null, aliasy i brak zapytań w pętli', 'NULL to to samo co zero'], 'Do tego jedna wspólna metoda query, która prowadzi pętlę i zamyka zasoby.'),
  },
  grafiki: [
    { plik: 'q-null', pytania: [4, 5, 20, 99], svg: ['tabele', { title: 'Średnia liczba stron: 680, 680 i brak danych',
      alt: 'getInt zamienia NULL na 0 i średnia wychodzi 453. getObject zostawia null, więc średnia z dwóch książek to 680.',
      tables: [{ name: 'co trafia do obiektu', cols: ['w bazie', 'getInt()', 'getObject(…, Integer.class)'], rows: [['680', '680', '680'], ['680', '680', '680'], ['NULL', '0', 'null, pomijamy'], ['średnia', '453', '680']], cell: { '2,1': 'no', '2,2': 'ok', '3,1': 'no', '3,2': 'ok' } }], note: 'Zero to prawdziwa liczba. Brak danych to coś innego.' }] },
    { plik: 'q-alias', pytania: [9, 10, 56], svg: ['tabele', { title: 'Dwie kolumny o nazwie id', arrow: false,
      alt: 'Bez aliasów getInt id zwraca numer autora 7. Z aliasami ksiazka_id zwraca 1.',
      tables: [{ name: 'SELECT a.id, k.id', cols: ['id', 'id'], rows: [['7', '1']], cell: { '0,0': 'no' } }, { name: 'SELECT a.id AS autor_id, k.id AS ksiazka_id', cols: ['autor_id', 'ksiazka_id'], rows: [['7', '1']], cell: { '0,1': 'ok' } }], note: 'Po lewej getInt("id") odda 7, czyli autora, bez żadnego błędu.' }] },
    { plik: 'q-n1', pytania: [21, 22, 88, 93], svg: ['tabele', { title: 'Czas strony, gdy jedno zapytanie trwa 2 ms',
      alt: 'Dla 1000 książek zapytanie w pętli to 1001 zapytań i około 2 sekund. JOIN to zawsze jedno zapytanie.',
      tables: [{ name: 'lista książek z autorami', cols: ['książek', 'pętla: zapytań', 'pętla: czas', 'JOIN: zapytań'], rows: [['3', '4', '8 ms', '1'], ['100', '101', '0,2 s', '1'], ['1000', '1001', '2 s', '1']], cell: { '1,2': 'host', '2,2': 'no', '0,3': 'ok', '1,3': 'ok', '2,3': 'ok' } }], note: 'Przy trzech książkach nikt nie zauważy różnicy.' }] },
    { plik: 'q-limit', pytania: [23, 77], svg: ['tabele', { title: 'LIMIT 3 liczy wiersze, a nie autorów',
      alt: 'Po JOIN trzy pierwsze wiersze to wszystkie książki Prusa. Sienkiewicz nie zmieścił się w limicie.',
      tables: [{ name: 'autorzy JOIN książki ORDER BY autor', cols: ['wiersz', 'autor', 'książka', 'w wyniku?'], rows: [['1', 'Prus', 'Lalka', 'tak'], ['2', 'Prus', 'Faraon', 'tak'], ['3', 'Prus', 'Placówka', 'tak'], ['4', 'Sienkiewicz', 'Potop', 'ucięty']], cell: { '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'no' } }], note: 'Najpierw wybierz autorów, potem dociągnij ich książki.' }] },
    { plik: 'q-mnozenie', pytania: [60, 61], svg: ['tabele', { title: 'Dwie listy w jednym JOIN mnożą się',
      alt: 'Książka z dwoma tagami i trzema opiniami daje sześć wierszy, więc suma ocen 12 wychodzi 24.',
      tables: [{ name: 'książka × tagi × opinie', cols: ['tag', 'ocena 5', 'ocena 4', 'ocena 3', 'suma'], rows: [['klasyka', 'wiersz 1', 'wiersz 2', 'wiersz 3', '12'], ['lektura', 'wiersz 4', 'wiersz 5', 'wiersz 6', '12'], ['razem', '', '', '6 wierszy', '24']], cell: { '2,3': 'no', '2,4': 'no' } }], note: 'Prawdziwa suma to 12. Zrób osobne zapytanie dla każdej listy.' }] },
  ],
};
