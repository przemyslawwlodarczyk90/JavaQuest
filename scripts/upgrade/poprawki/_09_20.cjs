// 09/20 mapper: cztery zamiany w jednym miejscu, droga tam i z powrotem, kolejnosc znakow ?, UPDATE, grosze, testy, wspolny interfejs
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const BD = ['java.math.BigDecimal'];
const PSQL = 'CREATE TABLE produkty (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(30) NOT NULL, cena DECIMAL(8, 2) NOT NULL, koszt DECIMAL(8, 2), opis VARCHAR(50));';
const REC = `record Product(long id, String name, BigDecimal price, BigDecimal cost, String description) {
}

record CreateProductRequest(String name, BigDecimal price, String description) {
}

record ProductResponse(long id, String name, BigDecimal price, String description) { // bez kosztu
}

`;
const MAP = REC + `static final class ProductMapper {
    static final String INSERT = "INSERT INTO produkty (nazwa, cena, koszt, opis) VALUES (?, ?, ?, ?)"; // SQL obok kolejności parametrów

    private ProductMapper() {
    }

    static Product fromRow(ResultSet row) throws SQLException {
        return new Product(row.getLong("id"), row.getString("nazwa"), row.getBigDecimal("cena"), row.getBigDecimal("koszt"), row.getString("opis"));
    }

    static void bind(PreparedStatement statement, Product product) throws SQLException {
        statement.setString(1, product.name());
        statement.setBigDecimal(2, product.price());
        statement.setBigDecimal(3, product.cost());
        statement.setString(4, product.description()); // null zapisze się jako NULL
    }

    static Product fromRequest(CreateProductRequest request) {
        return new Product(0, request.name().strip(), request.price(), null, request.description()); // numer nada baza
    }

    static ProductResponse toResponse(Product product) {
        return new ProductResponse(product.id(), product.name(), product.price(), product.description());
    }
}

`;
const DB = `static long insert(Connection connection, Product product) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(ProductMapper.INSERT, Statement.RETURN_GENERATED_KEYS)) {
        ProductMapper.bind(statement, product);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            keys.next();
            return keys.getLong(1);
        }
    }
}

static List<Product> select(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<Product> result = new ArrayList<>();
            while (rows.next()) result.add(ProductMapper.fromRow(rows));
            return result;
        }
    }
}

`;
const bd = x => `new BigDecimal("${x}")`;
const REQ = (n, c, o = 'null') => `new CreateProductRequest("${n}", ${bd(c)}, ${o})`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz wiersz z bazy, obiekt z zasadami, żądanie i odpowiedź. Między nimi trzeba ciągle przepisywać pola. W tej lekcji zbierzesz to przepisywanie w jednej klasie i sprawdzisz testem, że nic po drodze nie ginie.' },
    { naglowek: 'Czym jest Mapper', nowyNaglowek: 'Na czym polega mapper', tekst: 'Mapper to klasa, która zamienia jeden kształt danych na drugi. Nic nie liczy i o niczym nie decyduje. Ma zwykle cztery metody:\n\n- wiersz z bazy na obiekt,\n- obiekt na parametry SQL,\n- żądanie na obiekt,\n- obiekt na odpowiedź.' },
    { naglowek: 'Mapper jako centrum tłumaczeń dla całej ambasady', nowyNaglowek: 'Przejściówki w jednej szufladzie', tekst: 'Jedziesz za granicę i masz przejściówki do gniazdek. Laptop się nie zmienia, gniazdko też nie. Zmienia się tylko mały element pomiędzy. Trzymasz je wszystkie w jednej szufladzie, więc gdy kraj zmieni gniazdka, wiesz, gdzie szukać. Mapper to taka szuflada.' },
    { naglowek: 'Cztery kierunki, jeden Mapper', nowyNaglowek: 'Cztery zamiany', tekst: 'Każda strzałka to jedna krótka metoda:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Co na co zamienia ProductMapper?',
      alt: 'fromRow zamienia wiersz na Product, bind zamienia Product na parametry, fromRequest zamienia żądanie na Product, toResponse zamienia Product na odpowiedź bez kosztu.',
      tables: [{ name: 'cztery metody', cols: ['metoda', 'z czego', 'na co', 'uważaj na'], rows: [['fromRow', 'ResultSet', 'Product', 'puste wartości'], ['bind', 'Product', 'znaki ? w SQL', 'kolejność'], ['fromRequest', 'żądanie', 'Product', 'brak numeru'], ['toResponse', 'Product', 'odpowiedź', 'pola tajne']], cell: { '0,3': 'host', '1,3': 'host', '2,3': 'host', '3,3': 'no' } }], note: 'Product jest pośrodku: zna go każda zamiana, a on nie zna żadnej.' }] } },
    { naglowek: 'Kierunki 1 i 2: ResultSet → Entity, Entity → parametry SQL', nowyNaglowek: 'Praktyka: baza w obie strony', tekst: 'Trzymaj SQL obok metody, która wypełnia jego znaki zapytania. Wtedy widać, czy kolejność się zgadza:', kod: `static final String INSERT = "INSERT INTO produkty (nazwa, cena, koszt) VALUES (?, ?, ?)";

static void bind(PreparedStatement statement, Product product) throws SQLException {
    statement.setString(1, product.name());
    statement.setBigDecimal(2, product.price());
    statement.setBigDecimal(3, product.cost());   // null zapisze się jako NULL
}

static Product fromRow(ResultSet row) throws SQLException {
    return new Product(row.getLong("id"), row.getString("nazwa"),
            row.getBigDecimal("cena"), row.getBigDecimal("koszt"));
}` },
    { naglowek: 'Kierunki 3 i 4: DTO → Entity, Entity → DTO', nowyNaglowek: 'Praktyka: świat zewnętrzny w obie strony', tekst: 'Żądanie nie ma numeru ani kosztu, a odpowiedź nie pokazuje kosztu:', kod: `static Product fromRequest(CreateProductRequest request) {
    return new Product(0, request.name().strip(), request.price(), null);
}

static ProductResponse toResponse(Product product) {
    return new ProductResponse(product.id(), product.name(), product.price());
}

List<ProductResponse> page = products.stream().map(ProductMapper::toResponse).toList();` },
    { naglowek: 'Pełny przepływ przez wszystkie 4 kierunki', nowyNaglowek: 'Droga produktu', tekst: 'Jedno dodanie produktu używa wszystkich czterech metod:', kod: '', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od żądania do odpowiedzi',
      alt: 'fromRequest tworzy produkt, bind wypełnia INSERT, fromRow odczytuje zapisany wiersz z numerem, a toResponse tworzy odpowiedź.',
      steps: [{ code: 'fromRequest', lines: ['żądanie', '→ Product'], tone: 'net' }, { code: 'bind', lines: ['Product', '→ INSERT'], tone: 'host' }, { code: 'fromRow', lines: ['wiersz z numerem', '→ Product'], tone: 'host' }, { code: 'toResponse', lines: ['Product', '→ odpowiedź'], tone: 'ok' }], note: 'Dopiero po zapisie znamy numer i to, co baza uzupełniła sama.' }] } },
    { naglowek: 'Wiele zapytań w mapperze, izolacja reprezentacji, walidacja', nowyNaglowek: 'Test tam i z powrotem', tekst: 'Zapisz obiekt, odczytaj go i porównaj. Jeśli zgubisz pole w jednej z metod, test to pokaże. Każdemu polu daj inną wartość, bo zamienione miejscami dwie jedynki wyglądają tak samo.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `RowMapper` w Springu: droga z bazy.\n- MapStruct: sam pisze kod zamian przy kompilacji.\n- Jackson: zamienia obiekty na JSON i z powrotem.\n- Hibernate: zamienia encje na wiersze według adnotacji.' },
    { naglowek: 'Pułapka: rozproszona logika mapowania', nowyNaglowek: 'Pułapki', tekst: '- `bind` użyty z innym SQL niż ten, dla którego powstał.\n- Nowe pole dopisane w `fromRow`, a zapomniane w `bind`.\n- Mapper, który pyta bazę: przy liście robi się N+1.\n- Rabaty i warunki w mapperze: zasady szukaj w obiekcie.\n- `setInt` dla liczby, która może być pusta: wyjątek zamiast NULL.' },
    { naglowek: 'Rozproszone, powielone mapowanie w wielu metodach', nowyNaglowek: 'Źle: to samo w trzech miejscach', tekst: 'Kolumna `cena` zmienia nazwę i jedno z tych miejsc zostaje stare:', kod: `Product findById(long id) { … new Product(row.getLong("id"), row.getString("nazwa"), row.getBigDecimal("cena")) … }
List<Product> findAll()   { … new Product(row.getLong("id"), row.getString("nazwa"), row.getBigDecimal("cena")) … }
List<Product> search()    { … new Product(row.getLong(1), row.getString(3), row.getBigDecimal(2)) … } // i inna kolejność` },
    { naglowek: 'Poprawka: jedno, scentralizowane miejsce mapowania', nowyNaglowek: 'Dobrze: jedna metoda dla wszystkich', tekst: 'Zapytania się różnią, a zamiana wiersza jest jedna:', kod: `Optional<Product> findById(long id) { return query("… WHERE id = ?", ProductMapper::fromRow, id).stream().findFirst(); }
List<Product> findAll()             { return query("… ORDER BY nazwa", ProductMapper::fromRow); }
List<Product> search(String text)   { return query("… WHERE nazwa LIKE ?", ProductMapper::fromRow, "%" + text + "%"); }` },
    { naglowek: 'Katalog: cztery kierunki mappera jako kontrakt', nowyNaglowek: 'Ściąga', tekst: 'Wspólny interfejs przydaje się dopiero, gdy ktoś go używa dla wielu typów:', kod: `interface TableMapper<T> {
    T fromRow(ResultSet row) throws SQLException;
    void bind(PreparedStatement statement, T item) throws SQLException;
}

setString(i, null)                    zapisze NULL
setBigDecimal(i, null)                zapisze NULL
setInt(i, integer)                    NullPointerException, gdy integer to null
setObject(i, integer, Types.INTEGER)  zapisze liczbę albo NULL` },
    { naglowek: 'Kiedy pełny Mapper, kiedy prosty skrót', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Zapis, odczyt i API: osobna klasa mappera.\n- Sam raport: jedna lambda z wiersza prosto na odpowiedź.\n- Odpowiedź z trzema polami: metoda `from()` w rekordzie wystarczy.\n- Kilkadziesiąt dużych klas: MapStruct.' },
    { naglowek: 'Podsumowanie', tekst: 'Mapper przepisuje dane między kształtami i nic więcej. Trzymaj cztery zamiany w jednym miejscu, a SQL obok kolejności parametrów. Test „zapisz, odczytaj, porównaj” z różnymi wartościami wykryje większość pomyłek.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz zamianę wiersza na produkt i odczytaj nią dwa wiersze.', hint: 'Metoda nie woła next().', solution: M(PSQL + " INSERT INTO produkty (nazwa, cena) VALUES ('kubek', 19.90), ('talerz', 25);", `try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM produkty ORDER BY id")) {
    while (rows.next()) System.out.println(ProductMapper.fromRow(rows));
}`, MAP, BD) },
    2: { prompt: 'Napisz zamianę produktu na parametry INSERT i zapisz nią dwa produkty jednym poleceniem.', hint: 'Ten sam PreparedStatement, dwa razy bind.', solution: M(PSQL, `try (PreparedStatement insert = connection.prepareStatement(ProductMapper.INSERT)) {
    for (Product product : List.of(new Product(0, "kubek", ${bd('19.90')}, ${bd('8')}, "niebieski"), new Product(0, "talerz", ${bd('25')}, null, null))) {
        ProductMapper.bind(insert, product); // ustawia wszystkie znaki, więc nic nie zostaje po poprzednim
        insert.executeUpdate();
    }
}
select(connection, "SELECT * FROM produkty ORDER BY id").forEach(System.out::println);`, MAP + DB, BD) },
    3: { prompt: 'Zamień żądanie na produkt: przytnij nazwę, a numer zostaw do nadania bazie.', hint: 'Zero albo osobny typ dla nowego produktu.', solution: A(MAP, `Product product = ProductMapper.fromRequest(${REQ('  kubek ', '19.90')});
System.out.println(product);
System.out.println("jeszcze bez numeru: " + (product.id() == 0));`, 'Exception', [...BD, 'java.sql.*']) },
    4: { prompt: 'Zamień produkt na odpowiedź i sprawdź, że koszt nie wyszedł.', hint: 'Szukaj charakterystycznej wartości w tekście odpowiedzi.', solution: A(MAP, `Product product = new Product(1, "kubek", ${bd('19.90')}, ${bd('7.77')}, "niebieski");
ProductResponse response = ProductMapper.toResponse(product);
System.out.println(response);
System.out.println("koszt widoczny: " + response.toString().contains("7.77")); // false`, 'Exception', [...BD, 'java.sql.*']) },
    5: { prompt: 'Przejdź całą drogę: żądanie, zapis, odczyt i odpowiedź.', hint: 'Numer weź z getGeneratedKeys().', solution: M(PSQL, `Product fresh = ProductMapper.fromRequest(${REQ('kubek', '19.90', '"niebieski"')});
long id = insert(connection, fresh);
Product saved = select(connection, "SELECT * FROM produkty WHERE id = ?", id).get(0);
System.out.println(ProductMapper.toResponse(saved));`, MAP + DB, BD) },
    6: { prompt: 'Napisz test „zapisz, odczytaj, porównaj” z różnymi wartościami w każdym polu.', hint: 'Porównaj cały rekord, wstawiając nadany numer.', solution: M(PSQL, `Product before = new Product(0, "Żółty kubek", ${bd('19.90')}, ${bd('7.77')}, "opis");
long id = insert(connection, before);
Product after = select(connection, "SELECT * FROM produkty WHERE id = ?", id).get(0);
Product expected = new Product(id, before.name(), before.price(), before.cost(), before.description());
System.out.println(expected.equals(after) ? "OK" : "BŁĄD " + expected + " / " + after);`, MAP + DB, BD) },
    7: { prompt: 'Dodaj datę i sprawdź, że wraca ten sam dzień. Zapisz też brak daty.', hint: 'setObject(i, LocalDate) i getObject(kolumna, LocalDate.class).', solution: M('CREATE TABLE promocje (nr INT, koniec DATE);', `try (PreparedStatement insert = connection.prepareStatement("INSERT INTO promocje VALUES (?, ?)")) {
    LocalDate[] days = {LocalDate.of(2026, 2, 28), null};
    for (int i = 0; i < days.length; i++) {
        insert.setInt(1, i + 1);
        insert.setObject(2, days[i], Types.DATE); // typ przydaje się przy null
        insert.executeUpdate();
    }
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT koniec FROM promocje ORDER BY nr")) {
    while (row.next()) {
        LocalDate day = row.getObject("koniec", LocalDate.class);
        System.out.println(day == null ? "bez końca" : "do " + day);
    }
}`, '', ['java.time.LocalDate', 'java.sql.Types']) },
    8: { prompt: 'Zapisz pustą liczbę. Pokaż, co robi setInt, a co setObject.', hint: 'Integer z null nie zamieni się w int.', solution: M('CREATE TABLE kubki (sztuk INT);', `Integer unknown = null;
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO kubki VALUES (?)")) {
    try {
        insert.setInt(1, unknown);
    } catch (NullPointerException e) {
        System.out.println("setInt: NullPointerException");
    }
    insert.setObject(1, unknown, Types.INTEGER);
    System.out.println("setObject: zapisane " + insert.executeUpdate());
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT sztuk FROM kubki")) {
    row.next();
    System.out.println("w bazie: " + row.getObject("sztuk", Integer.class)); // null
}`, '', ['java.sql.Types']) },
    9: { prompt: 'Zapisz cenę 19.9 i odczytaj. Wyjaśnij, czemu equals mówi „różne”.', hint: 'Kolumna DECIMAL(8, 2) dopisuje zero.', solution: M(PSQL, `BigDecimal before = ${bd('19.9')};
long id = insert(connection, new Product(0, "kubek", before, null, null));
BigDecimal after = select(connection, "SELECT * FROM produkty WHERE id = ?", id).get(0).price();
System.out.println(before + " i " + after);
System.out.println("equals " + before.equals(after) + ", compareTo " + (before.compareTo(after) == 0)); // false, true
System.out.println("po wyrównaniu: " + before.setScale(2).equals(after)); // true, tak ustaw cenę już w fromRequest`, MAP + DB, BD) },
    10: { prompt: 'Zamień listę produktów na listę odpowiedzi. Sprawdź też pustą.', hint: 'stream().map(ProductMapper::toResponse).toList().', solution: M(PSQL, `System.out.println("pusta: " + select(connection, "SELECT * FROM produkty").stream().map(ProductMapper::toResponse).toList()); // []
for (String name : List.of("talerz", "kubek")) insert(connection, new Product(0, name, ${bd('20.00')}, null, null));
List<ProductResponse> page = select(connection, "SELECT * FROM produkty ORDER BY nazwa").stream().map(ProductMapper::toResponse).toList();
page.forEach(System.out::println); // kolejność z ORDER BY zostaje`, MAP + DB, BD) },
    11: { prompt: 'Napisz osobne wypełnianie dla UPDATE. Numer jest tam na końcu.', hint: 'Druga para: stała UPDATE i metoda bindUpdate.', solution: M(PSQL, `long id = insert(connection, new Product(0, "kubek", ${bd('20.00')}, ${bd('8.00')}, "stary"));
Product changed = new Product(id, "kubek XL", ${bd('30.00')}, ${bd('8.00')}, null);
try (PreparedStatement update = connection.prepareStatement(UPDATE)) {
    bindUpdate(update, changed);
    System.out.println("zmienione " + update.executeUpdate());
}
System.out.println(select(connection, "SELECT * FROM produkty").get(0).equals(changed)); // true`, MAP + DB + `static final String UPDATE = "UPDATE produkty SET nazwa = ?, cena = ?, koszt = ?, opis = ? WHERE id = ?";

static void bindUpdate(PreparedStatement statement, Product product) throws SQLException {
    ProductMapper.bind(statement, product); // pierwsze cztery są w tej samej kolejności
    statement.setLong(5, product.id());
}

`, BD) },
    12: { prompt: 'Pokaż, co się stanie, gdy bind dostanie SQL z kolumnami w innej kolejności.', hint: 'Dwa napisy obok siebie zamienią się bez żadnego błędu.', solution: M('CREATE TABLE ludzie (imie VARCHAR(20), nazwisko VARCHAR(20));', `for (String sql : List.of("INSERT INTO ludzie (imie, nazwisko) VALUES (?, ?)", "INSERT INTO ludzie (nazwisko, imie) VALUES (?, ?)")) {
    try (PreparedStatement insert = connection.prepareStatement(sql)) {
        insert.setString(1, "Anna");
        insert.setString(2, "Nowak");
        insert.executeUpdate();
    }
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM ludzie")) {
    while (row.next()) System.out.println("imię " + row.getString("imie") + ", nazwisko " + row.getString("nazwisko"));
} // drugi wiersz: imię Nowak`) },
    13: { prompt: 'Nakładaj zmiany z żądania na istniejący produkt. Pól z null nie ruszaj.', hint: 'Mapper oddaje nowy produkt, a koszt i numer przepisuje ze starego.', solution: A(MAP + `record UpdateProductRequest(String name, BigDecimal price) {
}

static Product merge(Product old, UpdateProductRequest change) {
    return new Product(old.id(), orElse(change.name(), old.name()), orElse(change.price(), old.price()), old.cost(), old.description());
}

static <T> T orElse(T value, T other) {
    return value != null ? value : other;
}

`, `Product old = new Product(1, "kubek", ${bd('20.00')}, ${bd('8.00')}, "opis");
System.out.println(merge(old, new UpdateProductRequest(null, ${bd('15.00')})));
System.out.println(merge(old, new UpdateProductRequest(null, null)).equals(old)); // true`, 'Exception', [...BD, 'java.sql.*']) },
    14: { prompt: 'Użyj jednej zamiany w trzech różnych zapytaniach.', hint: 'Różni się tylko SQL i parametry.', solution: M(PSQL, `for (String name : List.of("kubek", "kubek XL", "talerz")) insert(connection, new Product(0, name, ${bd('20.00')}, null, null));
System.out.println("po numerze: " + select(connection, "SELECT * FROM produkty WHERE id = ?", 1).get(0).name());
System.out.println("szukanie:   " + select(connection, "SELECT * FROM produkty WHERE nazwa LIKE ?", "kubek%").size()); // 2
System.out.println("wszystkie:  " + select(connection, "SELECT * FROM produkty").size());                             // 3`, MAP + DB, BD) },
    15: { prompt: 'Zapisz status jako tekst i odczytaj jako enum. Nieznany ma dać jasny błąd.', hint: 'name() w jedną stronę, valueOf() w drugą.', solution: M("CREATE TABLE zamowienia (nr INT, status VARCHAR(12)); INSERT INTO zamowienia VALUES (2, 'zgubione');", `try (PreparedStatement insert = connection.prepareStatement("INSERT INTO zamowienia VALUES (1, ?)")) {
    insert.setString(1, Status.WYSLANE.name());
    insert.executeUpdate();
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM zamowienia ORDER BY nr")) {
    while (row.next()) {
        try {
            System.out.println(row.getInt("nr") + ": " + status(row));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}`, `enum Status { NOWE, WYSLANE }

static Status status(ResultSet row) throws SQLException {
    String text = row.getString("status");
    try {
        return Status.valueOf(text);
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("Zamówienie " + row.getInt("nr") + ": nieznany status " + text, e);
    }
}

`) },
    16: { prompt: 'Trzymaj cenę w obiekcie w groszach, a w bazie i odpowiedzi w złotych. Zmień tylko mapper.', hint: 'BigDecimal.valueOf(grosze, 2) i movePointRight(2).longValueExact().', solution: M(PSQL, `record Item(long id, String name, long grosze) { // nowa budowa w środku
}
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO produkty (nazwa, cena) VALUES (?, ?)")) {
    Item item = new Item(0, "kubek", 1990);
    insert.setString(1, item.name());
    insert.setBigDecimal(2, BigDecimal.valueOf(item.grosze(), 2));
    insert.executeUpdate();
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM produkty")) {
    row.next();
    Item item = new Item(row.getLong("id"), row.getString("nazwa"), row.getBigDecimal("cena").movePointRight(2).longValueExact());
    System.out.println(item);                                                                             // grosze=1990
    System.out.println(new ProductResponse(item.id(), item.name(), BigDecimal.valueOf(item.grosze(), 2), null)); // price=19.90, jak dawniej
}`, REC, BD) },
    17: { prompt: 'Zamień JOIN prosto na odpowiedź listy, bez składania pełnych obiektów.', hint: 'Do samego odczytu wystarczy jedna lambda lub metoda.', solution: M("CREATE TABLE klienci (id INT, imie VARCHAR(10)); INSERT INTO klienci VALUES (7, 'Anna'), (8, 'Olek'); CREATE TABLE zamowienia (nr INT, klient INT, kwota INT); INSERT INTO zamowienia VALUES (1, 7, 100), (2, 8, 50), (3, 7, 30);", `record OrderRow(int number, String customer, int total) {
    static OrderRow from(ResultSet row) throws SQLException {
        return new OrderRow(row.getInt("nr"), row.getString("klient"), row.getInt("kwota"));
    }
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT z.nr, k.imie AS klient, z.kwota FROM zamowienia z JOIN klienci k ON k.id = z.klient ORDER BY z.kwota DESC")) {
    while (row.next()) System.out.println(OrderRow.from(row));
}`) },
    18: { prompt: 'Zbierz błędy żądania przed zamianą, żeby mapper dostawał tylko dobre dane.', hint: 'Osobna metoda validate, a potem fromRequest.', solution: A(MAP + `static List<String> validate(CreateProductRequest request) {
    List<String> errors = new ArrayList<>();
    if (request.name() == null || request.name().isBlank()) errors.add("podaj nazwę");
    if (request.price() == null || request.price().signum() <= 0) errors.add("cena musi być dodatnia");
    return errors;
}

`, `for (CreateProductRequest request : List.of(new CreateProductRequest(null, ${bd('-1')}, null), ${REQ('kubek', '20.00')})) {
    List<String> errors = validate(request);
    System.out.println(errors.isEmpty() ? ProductMapper.fromRequest(request) : errors); // bez sprawdzenia: NullPointerException przy strip()
}`, 'Exception', [...BD, 'java.sql.*']) },
    19: { prompt: 'Zmień nazwę kolumny w bazie i policz, ile miejsc w kodzie trzeba poprawić.', hint: 'Alias w SELECT może nawet zostawić mapper bez zmian.', solution: M(PSQL, `insert(connection, new Product(0, "kubek", ${bd('20.00')}, null, null));
try (Statement statement = connection.createStatement()) {
    statement.execute("ALTER TABLE produkty ALTER COLUMN cena RENAME TO cena_netto");
}
try {
    select(connection, "SELECT * FROM produkty");
} catch (SQLException e) {
    System.out.println("po zmianie: " + e.getSQLState()); // 42S22, jedno miejsce do poprawy
}
System.out.println(select(connection, "SELECT id, nazwa, cena_netto AS cena, koszt, opis FROM produkty").get(0).price()); // alias ratuje na szybko`, MAP + DB, BD) },
    20: { prompt: 'Zbuduj wspólny interfejs dla tabel i jedną metodę zapisu dla różnych typów.', hint: 'insertSql(), bind() i fromRow().', solution: M('CREATE TABLE miasta (nazwa VARCHAR(20)); CREATE TABLE oceny (przedmiot VARCHAR(20), ocena INT);', `saveAll(connection, new CityMapper(), List.of(new City("Lublin"), new City("Gdynia")));
saveAll(connection, new GradeMapper(), List.of(new Grade("matematyka", 5)));
System.out.println(findAll(connection, new CityMapper()) + " " + findAll(connection, new GradeMapper()));`, `interface TableMapper<T> {
    String table();
    String insertSql();
    void bind(PreparedStatement statement, T item) throws SQLException;
    T fromRow(ResultSet row) throws SQLException;
}

record City(String name) {
}

record Grade(String subject, int value) {
}

static class CityMapper implements TableMapper<City> {
    public String table() { return "miasta"; }
    public String insertSql() { return "INSERT INTO miasta (nazwa) VALUES (?)"; }
    public void bind(PreparedStatement statement, City city) throws SQLException { statement.setString(1, city.name()); }
    public City fromRow(ResultSet row) throws SQLException { return new City(row.getString("nazwa")); }
}

static class GradeMapper implements TableMapper<Grade> {
    public String table() { return "oceny"; }
    public String insertSql() { return "INSERT INTO oceny (przedmiot, ocena) VALUES (?, ?)"; }
    public void bind(PreparedStatement statement, Grade grade) throws SQLException {
        statement.setString(1, grade.subject());
        statement.setInt(2, grade.value());
    }
    public Grade fromRow(ResultSet row) throws SQLException { return new Grade(row.getString("przedmiot"), row.getInt("ocena")); }
}

static <T> void saveAll(Connection connection, TableMapper<T> mapper, List<T> items) throws SQLException {
    try (PreparedStatement insert = connection.prepareStatement(mapper.insertSql())) {
        for (T item : items) {
            mapper.bind(insert, item);
            insert.addBatch();
        }
        insert.executeBatch();
    }
}

static <T> List<T> findAll(Connection connection, TableMapper<T> mapper) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM " + mapper.table())) { // nazwa z kodu, nie od klienta
        List<T> result = new ArrayList<>();
        while (rows.next()) result.add(mapper.fromRow(rows));
        return result;
    }
}

`) },
    21: { prompt: 'Po zapisie oddaj obiekt z nadanym numerem i wartością domyślną z bazy.', hint: 'W H2: SELECT * FROM FINAL TABLE (INSERT …).', solution: M("CREATE TABLE zadania (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(20), stan VARCHAR(10) DEFAULT 'nowe');", `record Task(int id, String text, String state) {
}
try (PreparedStatement insert = connection.prepareStatement("SELECT * FROM FINAL TABLE (INSERT INTO zadania (tekst) VALUES (?))")) {
    insert.setString(1, "kup mleko");
    try (ResultSet row = insert.executeQuery()) {
        row.next();
        System.out.println(new Task(row.getInt("id"), row.getString("tekst"), row.getString("stan"))); // stan=nowe uzupełniła baza
    }
}
// PostgreSQL: INSERT … RETURNING *`) },
    22: { prompt: 'Zapisz 50 żądań paczką: zamień je na produkty i wypełnij parametry mapperem.', hint: 'bind i addBatch w pętli.', solution: M(PSQL, `List<Product> products = IntStream.rangeClosed(1, 50).mapToObj(i -> new CreateProductRequest("P" + i, BigDecimal.valueOf(i), null)).map(ProductMapper::fromRequest).toList();
try (PreparedStatement insert = connection.prepareStatement(ProductMapper.INSERT)) {
    for (Product product : products) {
        ProductMapper.bind(insert, product);
        insert.addBatch();
    }
    System.out.println("zapisane " + insert.executeBatch().length); // 50
}
List<Product> saved = select(connection, "SELECT * FROM produkty ORDER BY id");
System.out.println("pierwszy " + saved.get(0).name() + ", ostatni " + saved.get(49).name());`, MAP + DB, [...BD, 'java.util.stream.IntStream']) },
    23: { prompt: 'Przetestuj każdą z czterech zamian osobno.', hint: 'Dwie z nich nie potrzebują bazy.', solution: M(PSQL, `Product full = new Product(5, "kubek", ${bd('20.00')}, ${bd('7.77')}, "opis");
check("fromRequest", ProductMapper.fromRequest(${REQ(' kubek ', '20.00', '"opis"')}).equals(new Product(0, "kubek", ${bd('20.00')}, null, "opis")));
check("toResponse", ProductMapper.toResponse(full).equals(new ProductResponse(5, "kubek", ${bd('20.00')}, "opis")));
long id = insert(connection, full);
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT nazwa || '|' || cena || '|' || koszt || '|' || opis FROM produkty")) {
    row.next();
    check("bind", row.getString(1).equals("kubek|20.00|7.77|opis")); // sprawdzone bez fromRow
}
check("fromRow", select(connection, "SELECT * FROM produkty").get(0).equals(new Product(id, "kubek", ${bd('20.00')}, ${bd('7.77')}, "opis")));`, MAP + DB + `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "BŁĄD ") + name);
}

`, BD) },
    24: { prompt: 'Pokaż, że test tam i z powrotem przeoczy dwa błędy, które się znoszą.', hint: 'Zamień te same dwie kolumny w zapisie i w odczycie.', solution: M('CREATE TABLE ludzie (imie VARCHAR(20), nazwisko VARCHAR(20));', `record Person(String first, String last) {
}
Person before = new Person("Anna", "Nowak");
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO ludzie (imie, nazwisko) VALUES (?, ?)")) {
    insert.setString(1, before.last()); // pomyłka
    insert.setString(2, before.first());
    insert.executeUpdate();
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM ludzie")) {
    row.next();
    Person after = new Person(row.getString("nazwisko"), row.getString("imie")); // ta sama pomyłka na odwrót
    System.out.println("tam i z powrotem: " + before.equals(after));                         // true, a jednak źle
    System.out.println("sama tabela: " + row.getString("imie").equals("Anna"));               // false
}`) },
    25: { prompt: 'Składaj zamówienie z pozycjami dwoma zapytaniami, a zamianę wierszy zostaw prostą.', hint: 'Zapytania robi klasa od bazy, mapper dostaje gotowe dane.', solution: M("CREATE TABLE zamowienia (nr INT, klient VARCHAR(10)); INSERT INTO zamowienia VALUES (1, 'Anna'), (2, 'Olek'); CREATE TABLE pozycje (nr INT, towar VARCHAR(10)); INSERT INTO pozycje VALUES (1, 'kubek'), (1, 'talerz');", `Map<Integer, List<String>> items = new HashMap<>();
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM pozycje ORDER BY towar")) {
    while (row.next()) items.computeIfAbsent(row.getInt("nr"), key -> new ArrayList<>()).add(row.getString("towar"));
}
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM zamowienia ORDER BY nr")) {
    while (row.next()) System.out.println(order(row, items.getOrDefault(row.getInt("nr"), List.of()))); // dwa zapytania na całą listę
}`, `record Order(int number, String customer, List<String> items) {
}

static Order order(ResultSet row, List<String> items) throws SQLException { // nie pyta bazy
    return new Order(row.getInt("nr"), row.getString("klient"), items);
}

`) },
    26: { prompt: 'Napisz ogólną zamianę rekordu na INSERT: nazwy pól to nazwy kolumn.', hint: 'getRecordComponents() i nazwy zebrane w napis.', solution: M('CREATE TABLE miasta (nazwa VARCHAR(20), ludnosc INT);', `System.out.println(insertRecord(connection, "miasta", new City("Lublin", 330000)) + " wiersz");
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM miasta")) {
    row.next();
    System.out.println(new City(row.getString("nazwa"), row.getInt("ludnosc")));
}`, `record City(String nazwa, int ludnosc) {
}

static int insertRecord(Connection connection, String table, Record value) throws Exception {
    RecordComponent[] parts = value.getClass().getRecordComponents();
    String columns = Arrays.stream(parts).map(RecordComponent::getName).collect(Collectors.joining(", "));
    String sql = "INSERT INTO " + table + " (" + columns + ") VALUES (" + String.join(", ", Collections.nCopies(parts.length, "?")) + ")";
    System.out.println(sql);
    try (PreparedStatement insert = connection.prepareStatement(sql)) {
        for (int i = 0; i < parts.length; i++) insert.setObject(i + 1, parts[i].getAccessor().invoke(value));
        return insert.executeUpdate(); // wygodne, ale literówkę w polu znajdziesz dopiero w działaniu
    }
}

`, ['java.lang.reflect.RecordComponent', 'java.util.Arrays', 'java.util.Collections', 'java.util.stream.Collectors']) },
    27: { prompt: 'Zamień błąd bazy na własny wyjątek w klasie od bazy, a nie w mapperze.', hint: '23505 to zajęta nazwa.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(20) UNIQUE);', `for (int i = 0; i < 2; i++) {
    try {
        save(connection, "kubek");
        System.out.println("zapisany");
    } catch (NameTakenException e) {
        System.out.println(e.getMessage() + ", przyczyna " + ((SQLException) e.getCause()).getSQLState());
    }
}`, `static class NameTakenException extends RuntimeException {
    NameTakenException(String name, Throwable cause) {
        super("Nazwa zajęta: " + name, cause);
    }
}

static void save(Connection connection, String name) throws SQLException {
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO produkty VALUES (?)")) {
        insert.setString(1, name); // to robiłby mapper
        insert.executeUpdate();
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) throw new NameTakenException(name, e);
        throw e;
    }
}

`) },
    28: { prompt: 'Zbuduj usługę, która na zewnątrz zna tylko żądania i odpowiedzi.', hint: 'Product i ResultSet nie pojawiają się w jej publicznych metodach.', solution: M(PSQL, `ProductService service = new ProductService(connection);
System.out.println(service.create(${REQ('kubek', '20.00')}));
System.out.println(service.find(1).isPresent() + " " + service.find(99).isPresent()); // true false
boolean leaks = Arrays.stream(ProductService.class.getDeclaredMethods()).filter(m -> !m.isSynthetic()).anyMatch(m -> m.toGenericString().matches(".*\\\\bProduct\\\\b.*"));
System.out.println("zdradza Product: " + leaks);`, MAP + DB + `static class ProductService {
    private final Connection connection;

    ProductService(Connection connection) {
        this.connection = connection;
    }

    ProductResponse create(CreateProductRequest request) throws SQLException {
        return find(insert(connection, ProductMapper.fromRequest(request))).orElseThrow();
    }

    Optional<ProductResponse> find(long id) throws SQLException {
        return select(connection, "SELECT * FROM produkty WHERE id = ?", id).stream().findFirst().map(ProductMapper::toResponse);
    }
}

`, [...BD, 'java.util.Arrays']) },
    29: { prompt: 'Pilnuj testem, żeby nowe pole produktu nie zostało zapomniane w bazie.', hint: 'Porównaj liczbę pól rekordu z liczbą kolumn tabeli.', solution: M(PSQL, `int fields = Product.class.getRecordComponents().length;
System.out.println("zgodne: " + (fields == columns(connection)));
try (Statement statement = connection.createStatement()) {
    statement.execute("ALTER TABLE produkty ADD COLUMN waga INT");
}
System.out.println("po nowej kolumnie: " + (fields == columns(connection))); // false: ktoś musi zdecydować, co z wagą`, REC + `static int columns(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM produkty WHERE 1 = 0")) {
        return rows.getMetaData().getColumnCount();
    }
}

`, BD) },
    30: { prompt: 'Złóż pełną obsługę produktów: dodanie, odczyt, lista, zmiana i usunięcie, wszystko przez jeden mapper.', hint: 'Połącz zadania 5, 11, 13 i 28.', solution: M(PSQL, `Products products = new Products(connection);
long mug = products.create(${REQ('kubek', '20.00', '"niebieski"')}).id();
products.create(${REQ('talerz', '25.00')});
System.out.println(products.update(mug, new UpdateRequest(null, ${bd('15.00')})).orElseThrow());
System.out.println(products.all().stream().map(ProductResponse::name).toList());
System.out.println("usunięty: " + products.delete(mug) + ", drugi raz: " + products.delete(mug));
System.out.println("zmiana nieistniejącego: " + products.update(mug, new UpdateRequest("x", null)));
System.out.println("zostało " + products.all().size());`, MAP + DB + `record UpdateRequest(String name, BigDecimal price) {
}

static class Products {
    private final Connection connection;

    Products(Connection connection) {
        this.connection = connection;
    }

    ProductResponse create(CreateProductRequest request) throws SQLException {
        return ProductMapper.toResponse(find(insert(connection, ProductMapper.fromRequest(request))).orElseThrow());
    }

    List<ProductResponse> all() throws SQLException {
        return select(connection, "SELECT * FROM produkty ORDER BY nazwa").stream().map(ProductMapper::toResponse).toList();
    }

    Optional<ProductResponse> update(long id, UpdateRequest change) throws SQLException {
        Optional<Product> old = find(id);
        if (old.isEmpty()) return Optional.empty();
        Product p = old.get();
        Product changed = new Product(id, change.name() != null ? change.name() : p.name(), change.price() != null ? change.price() : p.price(), p.cost(), p.description());
        try (PreparedStatement update = connection.prepareStatement("UPDATE produkty SET nazwa = ?, cena = ?, koszt = ?, opis = ? WHERE id = ?")) {
            ProductMapper.bind(update, changed);
            update.setLong(5, id);
            update.executeUpdate();
        }
        return Optional.of(ProductMapper.toResponse(changed));
    }

    boolean delete(long id) throws SQLException {
        try (PreparedStatement delete = connection.prepareStatement("DELETE FROM produkty WHERE id = ?")) {
            delete.setLong(1, id);
            return delete.executeUpdate() == 1;
        }
    }

    private Optional<Product> find(long id) throws SQLException {
        return select(connection, "SELECT * FROM produkty WHERE id = ?", id).stream().findFirst();
    }
}

`, BD) },
  },
  quiz: {
    1: Q('B', 'Co robi mapper?', ['Decyduje, czy klient dostanie rabat i darmową dostawę', 'Przepisuje dane z jednego kształtu na drugi', 'Otwiera połączenie z bazą i pilnuje transakcji', 'Rysuje mapę połączeń między tabelami'], 'Wiersz na obiekt, obiekt na odpowiedź. Decyzje należą do obiektu z zasadami albo do usługi.'),
    2: Q('D', 'Która metoda jest drogą z bazy do programu?', ['bind(statement, product)', 'fromRequest(request)', 'toResponse(product)', 'fromRow(row)'], 'Dostaje bieżący wiersz i oddaje obiekt. bind() idzie w przeciwną stronę.'),
    3: Q('A', 'Do czego służy bind()?', ['Wypełnia znaki ? w SQL wartościami z obiektu', 'Łączy dwie tabele kluczem obcym', 'Zamienia obiekt na JSON dla przeglądarki', 'Zatwierdza transakcję po zapisie'], 'Po niej wystarczy executeUpdate(). Musi znać kolejność znaków zapytania.'),
    4: J('C', 'Co wypisze:', ['Anna', 'Błąd', 'Nowak', 'null'], 'SQL ma najpierw nazwisko, a kod wstawił najpierw imię. Oba są napisami, więc baza nie protestuje.', 'try (PreparedStatement insert = connection.prepareStatement("INSERT INTO ludzie (nazwisko, imie) VALUES (?, ?)")) {\n    insert.setString(1, "Anna");\n    insert.setString(2, "Nowak");\n    insert.executeUpdate();\n}\nResultSet row = connection.createStatement().executeQuery("SELECT imie FROM ludzie");\nrow.next();\nSystem.out.println(row.getString("imie"));', [tab('ludzie', 'imie VARCHAR(10), nazwisko VARCHAR(10)', [])]),
    5: J('A', 'Co wypisze:', ['null', '0', 'Błąd', 'pusty tekst'], 'setString(1, null) zapisuje NULL. Nie potrzeba osobnego setNull().', 'try (PreparedStatement insert = connection.prepareStatement("INSERT INTO opisy VALUES (?)")) {\n    insert.setString(1, null);\n    insert.executeUpdate();\n}\nResultSet row = connection.createStatement().executeQuery("SELECT opis FROM opisy");\nrow.next();\nSystem.out.println(row.getString("opis"));', [tab('opisy', 'opis VARCHAR(10)', [])]),
    6: J('D', 'Co się stanie?', ['Zapisze się NULL', 'Zapisze się 0', 'SQLException z bazy', 'NullPointerException'], 'setInt() chce zwykłego int, a null nie da się w niego zamienić. Użyj setObject(1, sztuk, Types.INTEGER).', 'Integer sztuk = null;\ntry (PreparedStatement insert = connection.prepareStatement("INSERT INTO kubki VALUES (?)")) {\n    insert.setInt(1, sztuk);\n    System.out.println(insert.executeUpdate());\n}', [tab('kubki', 'sztuk INT', [])], { ocz: 'BLAD NullPointerException' }),
    7: J('B', 'Co wypisze:', ['0', 'null', 'Błąd', '1'], 'setObject z typem przyjmie null i zapisze NULL. getObject oddaje go bez zamiany na zero.', 'Integer sztuk = null;\ntry (PreparedStatement insert = connection.prepareStatement("INSERT INTO kubki VALUES (?)")) {\n    insert.setObject(1, sztuk, Types.INTEGER);\n    insert.executeUpdate();\n}\nResultSet row = connection.createStatement().executeQuery("SELECT sztuk FROM kubki");\nrow.next();\nSystem.out.println(row.getObject("sztuk", Integer.class));', [tab('kubki', 'sztuk INT', [])]),
    8: J('C', 'Co się stanie?', ['Zapisze się bez ceny', 'Zapisze się z ceną 0', 'SQLException, brakuje drugiego parametru', 'Wypisze 1'], 'bind() zapomniał o nowym polu. Baza zauważa to od razu, bo drugi znak zapytania jest pusty.', 'try (PreparedStatement insert = connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {\n    insert.setString(1, "kubek");\n    System.out.println(insert.executeUpdate());\n}', [tab('produkty', 'nazwa VARCHAR(10), cena INT', [])], { ocz: 'BLAD 90012' }),
    9: J('A', 'Co wypisze:', ['19.90', '19.9', '20', 'Błąd'], 'Kolumna ma dwa miejsca po przecinku, więc oddaje 19.90. equals() z 19.9 powie, że to co innego.', 'try (PreparedStatement insert = connection.prepareStatement("INSERT INTO ceny VALUES (?)")) {\n    insert.setBigDecimal(1, new BigDecimal("19.9"));\n    insert.executeUpdate();\n}\nResultSet row = connection.createStatement().executeQuery("SELECT cena FROM ceny");\nrow.next();\nSystem.out.println(row.getBigDecimal("cena"));', [tab('ceny', 'cena DECIMAL(8, 2)', [])]),
    10: J('D', 'Co wypisze:', ['19.9', '1990', 'Błąd', '19.90'], 'Druga liczba mówi, ile cyfr jest po przecinku. Zamiana jest dokładna, w przeciwieństwie do dzielenia double.', 'long grosze = 1990;\nSystem.out.println(BigDecimal.valueOf(grosze, 2));'),
    11: J('B', 'Co wypisze:', ['19', '1990', '19.90', 'Błąd'], 'Przecinek przesuwa się o dwa miejsca w prawo. longValueExact() rzuci wyjątek, gdyby zostały części grosza.', 'System.out.println(new BigDecimal("19.90").movePointRight(2).longValueExact());'),
    12: J('C', 'Co się stanie?', ['Wypisze 1999', 'Wypisze 2000', 'ArithmeticException', 'Wypisze 1999.9'], '19.999 zł to 1999,9 grosza. Końcówka „Exact” woli przerwać, niż po cichu ją obciąć.', 'System.out.println(new BigDecimal("19.999").movePointRight(2).longValueExact());', [], { ocz: 'BLAD ArithmeticException' }),
    13: J('A', 'Co wypisze:', ['true', 'false', 'Błąd', 'null'], 'Zapis i odczyt pomyliły się tak samo, więc test tam i z powrotem przechodzi. W tabeli dane są mimo to zamienione.', 'record Person(String first, String last) { }\nPerson before = new Person("Anna", "Nowak");\nString[] row = {before.last(), before.first()};      // zapis: zamienione\nPerson after = new Person(row[1], row[0]);            // odczyt: też\nSystem.out.println(before.equals(after));'),
    14: J('D', 'Co wypisze:', ['false', 'Błąd', '2', 'true'], 'Oba pola mają wartość 1, więc zamiany nie widać. W teście daj każdemu polu inną wartość.', 'record Box(int width, int height) { }\nBox before = new Box(1, 1);\nBox after = new Box(before.height(), before.width());   // pomyłka\nSystem.out.println(before.equals(after));'),
    15: J('B', 'Co wypisze:', ['WYSLANE', '1', '2', 'Błąd'], 'ordinal() liczy od zera, więc WYSLANE to 1. Po dopisaniu stałej w środku numer się przesunie, dlatego zapisuj name().', 'enum Status { NOWE, WYSLANE }\nSystem.out.println(Status.WYSLANE.ordinal());'),
    16: J('C', 'Co się stanie?', ['Wypisze null', 'Wypisze NOWE', 'IllegalArgumentException', 'Wypisze nowe'], 'valueOf() wymaga dokładnej nazwy, także wielkości liter. Mapper powinien dołożyć do błędu numer wiersza.', 'enum Status { NOWE, WYSLANE }\nSystem.out.println(Status.valueOf("nowe"));', [], { ocz: 'BLAD IllegalArgumentException' }),
    17: J('A', 'Co wypisze:', ['[]', 'null', 'Błąd', '[null]'], 'Pusty strumień daje pustą listę. Nie potrzeba osobnego if dla braku produktów.', 'List<Integer> products = List.of();\nSystem.out.println(products.stream().map(p -> "produkt " + p).toList());'),
    18: J('D', 'Co wypisze:', ['0', 'null', 'Błąd', '20'], 'null znaczy „bez zmian”, więc zostaje stara cena. Integer pozwala odróżnić brak od zera.', 'Integer change = null;\nint old = 20;\nint price = change != null ? change : old;\nSystem.out.println(price);'),
    19: Q('B', 'Gdzie trzymać SQL dla bind()?', ['W pliku README, żeby każdy mógł go przeczytać', 'Tuż obok, bo kolejność ? musi się zgadzać', 'W kontrolerze, razem z adresami URL', 'W tabeli konfiguracji w bazie'], 'Dopisujesz kolumnę i od razu widzisz obie rzeczy do poprawy.'),
    20: Q('D', 'Do Product doszło pole waga. Ile miejsc w mapperze trzeba przejrzeć?', ['Żadnego, rekord zrobi to sam za Ciebie', 'Tylko fromRow(), bo stamtąd idą dane', 'Tylko SQL, bo Java sama dopasuje pola', 'Wszystkie cztery zamiany i SQL'], 'W odpowiedzi może go celowo nie być, ale to też decyzja. Konstruktor rekordu przypomni o dwóch miejscach.'),
    21: Q('A', 'fromRow() poprawiono, a o bind() zapomniano. Jaki będzie objaw?', ['Waga zapisuje się jako NULL i po odczycie jej nie ma', 'Program nie uruchomi się z powodu błędu kompilacji', 'Baza usunie kolumnę waga przy starcie programu', 'Odczyt pokaże wagę sprzed tygodnia'], 'Jeśli SQL też nie ma tej kolumny, błędu nie będzie. Wykryje to test „zapisz i odczytaj”.'),
    22: Q('C', 'Mapper w środku toResponse() pyta bazę o nazwę kategorii. Co się stanie przy liście 200 produktów?', ['Nic, mapper działa w pamięci podręcznej', 'Baza odpowie jednym dużym wynikiem', 'Pójdzie 200 dodatkowych zapytań', 'Lista posortuje się po kategorii'], 'To ukryte N+1. Dane przygotuj wcześniej i podaj mapperowi gotowe.'),
    23: Q('B', 'Czy mapper może policzyć rabat?', ['Tak, bo i tak dotyka każdego pola produktu', 'Lepiej nie, to zasada obiektu z dziedziny', 'Tak, jeśli rabat jest mniejszy niż połowa', 'Nie, bo mapper nie zna liczb'], 'Inaczej cena na liście i w koszyku policzy się w dwóch miejscach. Kiedyś wyjdą różne wyniki.'),
    24: Q('D', 'Co mapperowi wolno zmienić w danych?', ['Wszystko, co wydaje mu się błędne', 'Cenę, jeśli jest zbyt wysoka', 'Nic, nawet typu ani nazwy pola', 'Zapis, np. przyciąć spacje albo złote na grosze'], 'Znaczenie zostaje to samo, zmienia się postać. Poprawianie ceny byłoby już decyzją.'),
    25: Q('A', 'Dlaczego fromRow() nie powinno wołać next()?', ['Działa wtedy i dla jednego wiersza, i w pętli', 'Bo next() można wywołać tylko raz w programie', 'Bo next() zamyka połączenie z bazą', 'Bo wtedy trzeba by dodać ORDER BY'], 'Kursor prowadzi ten, kto zadał pytanie. next() w środku zjadałoby co drugi wiersz.'),
    26: Q('C', 'Trzy metody same składają Product z wiersza. Kolumna zmienia nazwę. Co grozi?', ['Kompilator pokaże wszystkie trzy miejsca', 'Baza sama przekieruje starą nazwę', 'Poprawisz dwie, a trzecia padnie u klienta', 'Zapytania połączą się w jedno'], 'Nazwa kolumny to napis, więc kompilator jej nie sprawdza. Jedna metoda to jedno miejsce.'),
    27: Q('B', 'Raport łączy cztery tabele i jest tylko do odczytu. Jaki mapper?', ['Pełny, z czterema zamianami dla każdej tabeli', 'Jedna zamiana wiersza prosto na odpowiedź', 'Żaden, wyślij ResultSet do przeglądarki', 'Cztery osobne mappery i piąty, który je łączy'], 'Nie ma tu zasad do pilnowania. Pełne obiekty byłyby tylko dodatkową pracą.'),
    28: Q('D', 'Metoda statyczna from() w rekordzie odpowiedzi czy osobna klasa mappera?', ['Zawsze osobna klasa, tego wymaga JDBC', 'Zawsze from(), osobne klasy są przestarzałe', 'Żadne z nich, tylko biblioteka', 'Przy prostych polach wystarczy from()'], 'Gdy dochodzi baza, żądania i kilka odpowiedzi, osobna klasa zbiera to w całość.'),
    29: Q('A', 'Dlaczego Product nie powinien mieć metody toResponse()?', ['Obiekt z zasadami zacząłby znać kształt API', 'Rekord nie może zwracać innego rekordu', 'Metoda byłaby zbyt długa dla kompilatora', 'Bo odpowiedź musi powstać w bazie'], 'Zmiana strony wymagałaby wtedy zmiany produktu. Lepiej, gdy odpowiedź zna produkt, a nie odwrotnie.'),
    30: Q('C', 'Żądanie nie ma numeru, a Product go wymaga. Co wpisać w fromRequest()?', ['Losową liczbę, baza ją poprawi', 'Najwyższy numer z tabeli plus jeden', 'Umowne 0 lub null albo osobny typ dla nowego', 'Numer zalogowanego użytkownika'], 'MAX + 1 pomyli się przy dwóch osobach naraz. Osobny NewProduct jest najczystszy, a 0 najprostsze.'),
    31: Q('B', 'Po INSERT chcesz oddać klientowi także datę utworzenia ustawioną przez bazę. Jak?', ['Wpisać datę z zegara przeglądarki', 'Odczytać zapisany wiersz albo użyć RETURNING', 'Pominąć ją, klient może zgadnąć', 'Wstawić wiersz drugi raz'], 'Obiekt sprzed zapisu nie zna wartości domyślnych. RETURNING * oddaje je bez drugiego zapytania.'),
    32: Q('D', 'UPDATE ma te same kolumny co INSERT i jeszcze WHERE id = ?. Co z bind()?', ['Użyć go bez zmian, numer dopisze się sam', 'Napisać program od nowa bez parametrów', 'Zamienić WHERE na ORDER BY', 'Wołać bind(), a potem ustawić ostatni znak'], 'Działa, dopóki początek ma tę samą kolejność. Trzymaj oba SQL obok siebie.'),
    33: Q('A', 'Zmiana z żądania: czego nie wolno zgubić przy tworzeniu nowego Product?', ['Pól, których klient nie widzi, np. kosztu', 'Nazwy zmiennej w kodzie', 'Kolejności wierszy w tabeli', 'Poprzedniego żądania klienta'], 'Gdyby mapper wstawił null, zwykła zmiana nazwy skasowałaby koszt w bazie.'),
    34: Q('C', 'Formularz zmiany zapisuje się przez new Product(id, nazwa, cena, null, null). Skutek?', ['Baza zostawi stare wartości zamiast null', 'Nic, null oznacza „bez zmian” w SQL', 'Koszt i opis znikną z bazy', 'UPDATE zostanie odrzucony przez sterownik'], 'Najpierw odczytaj stary wiersz i nałóż zmiany. Albo zmieniaj w SQL tylko te dwie kolumny.'),
    35: Q('B', 'Który test wykryje najwięcej pomyłek w bind() i fromRow()?', ['Sprawdzenie, że metody się kompilują', 'Zapis, odczyt i porównanie całego obiektu', 'Wypisanie obiektu na ekran i spojrzenie na niego', 'Zmierzenie czasu tysiąca wywołań'], 'Każde pole przejdzie obie drogi. Dołóż jedno sprawdzenie samej tabeli, by złapać błędy, które się znoszą.'),
    36: Q('D', 'Jakie wartości dać w teście mappera?', ['Same zera, bo są najprostsze', 'Wszędzie to samo słowo, żeby łatwo porównać', 'Losowe przy każdym uruchomieniu', 'Inną w każdym polu i osobno wiersz z pustymi'], 'Różne pokażą zamienione kolumny, a puste fałszywe zera.'),
    37: Q('A', 'Które z zamian przetestujesz bez bazy?', ['fromRequest() i toResponse()', 'bind() i fromRow()', 'Wszystkie cztery zamiany', 'Żadnej, mapper zawsze jej potrzebuje'], 'Dostają zwykłe obiekty i oddają zwykłe obiekty. Takie testy trwają milisekundy.'),
    38: Q('C', 'Zmieniasz cenę w obiekcie z BigDecimal na long w groszach. Co powinno się zmienić na zewnątrz?', ['Klienci muszą dostać nową wersję aplikacji', 'Kolumna w bazie musi stać się tekstem', 'Nic, zamianę załatwi mapper', 'Wszystkie ceny trzeba pomnożyć przez 100 ręcznie'], 'Po to jest warstwa pośrednia. Odpowiedź dalej ma price: 19.90.'),
    39: Q('B', 'MapStruct. Kiedy zauważysz zapomniane pole?', ['Dopiero gdy klient zadzwoni ze skargą', 'Przy kompilacji, jako ostrzeżenie lub błąd', 'Nigdy, bo pomija je po cichu i bez śladu', 'Po miesiącu w raporcie'], 'Ustaw unmappedTargetPolicy = ERROR. Bez tego dostaniesz tylko ostrzeżenie, które łatwo przeoczyć.'),
    40: Q('D', 'ModelMapper dopasowuje pola po nazwach w trakcie działania. Jaki jest minus?', ['Nie działa z więcej niż trzema polami', 'Wymaga bazy PostgreSQL', 'Zamienia tylko liczby, a napisy pomija', 'Po zmianie nazwy pole po cichu staje się puste'], 'Kompilator nic nie powie, bo nazw szuka dopiero program. Może też skopiować pole, którego nie chcesz pokazać.'),
    41: Q('A', 'Sklep ma pięć małych tabel. Ręczne zamiany czy biblioteka?', ['Ręczne: krótkie, czytelne i sprawdza je kompilator', 'Biblioteka, bo ręcznych zamian JDBC nie przyjmie', 'Biblioteka, ręczne działają tylko w testach', 'Ani jedno, ani drugie: wystarczy Object[]'], 'Biblioteka zaczyna się opłacać przy dziesiątkach dużych klas.'),
    42: Q('C', 'EntityMapper<E, C, R> z czterema metodami dla każdej klasy. Kiedy przeszkadza?', ['Nigdy, im więcej interfejsów, tym lepiej', 'Gdy klasy mają różne nazwy pól', 'Gdy tabela jest tylko do odczytu i dwie metody są puste', 'Gdy program ma więcej niż jedną tabelę'], 'Metody „nie obsługuję” to znak, że interfejs jest za szeroki. Rób małe: RowMapper osobno, Binder osobno.'),
    43: Q('B', 'Kto powinien używać fromRow()?', ['Kontroler, zaraz po odebraniu żądania', 'Klasa, która wykonuje zapytania', 'Klasa Product w swoim konstruktorze', 'Przeglądarka klienta'], 'Tam ResultSet jest jeszcze otwarty. Dalej idą już gotowe obiekty.'),
    44: Q('D', 'Usługa zwraca ProductResponse zamiast ResultSet. Co zyskuje kontroler?', ['Szybsze połączenie z internetem', 'Możliwość pisania własnych zapytań SQL', 'Dostęp do kosztu zakupu produktu', 'Nie musi nic wiedzieć o bazie'], 'Zmiana bazy albo zapytania nie dotknie kodu obsługującego HTTP.'),
    45: Q('A', 'Gdzie łapać błąd 23505 przy zapisie?', ['W klasie, która wykonuje executeUpdate()', 'W bind(), zaraz po ustawieniu parametru', 'W rekordzie ProductResponse', 'W metodzie fromRequest() mappera'], 'bind() jeszcze niczego nie wysłał, więc błędu bazy tam nie zobaczysz.'),
    46: Q('C', 'Data LocalDate w obiekcie. Jak ją zapisać i odczytać?', ['Przez setString() w dowolnym formacie', 'Przez setInt() z numerem dnia w roku', 'setObject(i, data) i getObject(kolumna, LocalDate.class)', 'Przez setDouble() z ułamkiem dnia'], 'Sterownik zna klasy java.time. Napis zależałby od formatu i łatwo zamienić dzień z miesiącem.'),
    47: Q('B', 'Lista tagów w obiekcie, a w bazie osobna tabela. Co zrobi mapper wiersza?', ['Sklei tagi w jeden napis i schowa w nazwie', 'Dostanie gotową listę od klasy, która ją pobrała', 'Dla każdego wiersza sam zapyta o tagi', 'Pominie je i rzuci wyjątek'], 'Dwa zapytania na całą stronę wystarczą. Mapper tylko składa.'),
    48: Q('D', 'SELECT * i fromRow() po nazwach. Ktoś usunął kolumnę opis. Kiedy wyjdzie błąd?', ['Przy kompilacji programu', 'Przy następnym logowaniu klienta', 'Nigdy, opis będzie zawsze pusty', 'Przy pierwszym odczytanym wierszu'], 'Dostaniesz „nie ma takiej kolumny”. Test z jednym wierszem złapie to przed wdrożeniem.'),
    49: Q('A', 'SELECT id, nazwa i ten sam fromRow(), który czyta też cenę. Co się stanie?', ['Wyjątek, bo w wyniku nie ma kolumny cena', 'Cena będzie równa zero', 'Cena będzie równa null', 'Baza sama dołoży brakującą kolumnę'], 'Zamiana i lista kolumn muszą do siebie pasować. Dla krótkiej listy zrób osobny rekord i osobną zamianę.'),
    50: Q('C', 'Stała COLUMNS = "id, nazwa, cena" użyta w każdym SELECT. Co daje?', ['Szybsze zapytania dzięki krótszym nazwom', 'Zabezpieczenie przed zakleszczeniem', 'Zapytania i fromRow() zawsze proszą o to samo', 'Automatyczne tworzenie indeksów'], 'Dopisujesz kolumnę raz. To bezpieczne sklejanie, bo napis pochodzi z kodu, a nie od klienta.'),
    51: Q('B', 'Klient chce ceny z walutą: „19,90 zł”. Gdzie zrobić taki napis?', ['W kolumnie tabeli, jako VARCHAR z dopisaną walutą', 'Na końcu, przy wyświetlaniu lub w odpowiedzi', 'W obiekcie Product zamiast liczby', 'W znaku zapytania w SQL'], 'Na napisach nie policzysz sumy. Liczbę trzymaj jak najdłużej.'),
    52: Q('D', 'Kod kraju w bazie to „PL”, a na stronie „Polska”. Kto to tłumaczy?', ['Baza, zmieniając wszystkie wiersze', 'Klient, znając listę krajów na pamięć', 'Obiekt Product w konstruktorze', 'Warstwa wyświetlania, zależnie od języka'], 'Ktoś inny zobaczy „Poland”. Kod „PL” jest ten sam dla wszystkich.'),
    53: Q('A', 'Stary system trzyma „T” i „N”, a obiekt ma boolean. Gdzie zamiana?', ['W fromRow() i odwrotnie w bind()', 'W każdym if w całym programie', 'W kontrolerze, przed wysłaniem', 'Nigdzie, boolean przyjmie „T”'], 'Reszta programu nie musi wiedzieć o dziwactwie starej tabeli.'),
    54: Q('C', 'W kolumnie „T/N” trafiło się „?”. Co powinien zrobić mapper?', ['Uznać je za „T”, bo klient chyba chciał', 'Uznać je za „N”, bo to bezpieczne w każdym programie', 'Zgłosić błąd z numerem wiersza', 'Usunąć wiersz z tabeli'], '"T".equals(x) po cichu zrobi z niego false. Lepiej wiedzieć, że dane są zepsute.'),
    55: Q('B', 'Adres to trzy kolumny. Jak ułożyć zamianę?', ['Trzy osobne mappery połączone dziedziczeniem', 'Mała metoda address(row) wołana z fromRow()', 'Jedna kolumna z tekstem po przecinku', 'Osobne połączenie dla każdej kolumny'], 'Tę samą metodę użyjesz dla klienta i dla dostawcy, zmieniając przedrostek kolumn.'),
    56: Q('D', 'bind() ma 25 linii setString z numerami. Wstawiasz kolumnę w środek. Co boli?', ['Baza przyjmuje najwyżej 25 parametrów', 'Kompilator nie zniesie długiej metody', 'Trzeba zmienić nazwy wszystkich kolumn', 'Trzeba przesunąć wszystkie dalsze numery'], 'Dopisuj na końcu albo użyj licznika int i = 1; setString(i++, …). Spring ma też nazwane parametry.'),
    57: Q('A', 'Nazwane parametry, np. :cena w NamedParameterJdbcTemplate. Co rozwiązują?', ['Pomyłki w kolejności znaków zapytania', 'Problem wolnego dysku w serwerze', 'Potrzebę zamykania połączeń', 'Literówki w nazwach kolumn'], 'Wartość trafia do miejsca po nazwie. Zwykły JDBC zna tylko numery.'),
    58: Q('C', 'BeanPropertySqlParameterSource bierze wartości z obiektu po nazwach. Na co uważać?', ['Działa tylko z klasami, które mają jedno pole', 'Usuwa obiekt po zapisie do bazy', 'Zmiana nazwy pola zepsuje SQL dopiero w działaniu', 'Zapisuje wszystkie pola jako tekst'], 'IDE nie zmieni napisu :price w SQL. Test zapisu wykryje to od razu.'),
    59: Q('B', 'Zamiana toResponse(null). Co powinno się stać?', ['Powinna oddać odpowiedź z samymi zerami', 'Najlepiej do niej nie dopuścić, używając Optional.map()', 'Powinna zapisać null w bazie', 'Powinna zamknąć program'], 'find(id).map(Mapper::toResponse) nie zawoła jej dla braku produktu. Kontroler odda wtedy 404.'),
    60: Q('D', 'Sto tysięcy obiektów przechodzi przez toResponse(). Czy to wolne?', ['Tak, zamiana trwa dłużej niż zapytanie SQL', 'Tak, dlatego lepiej wysyłać encje', 'Nie, bo Java pomija puste metody', 'Zwykle nie, to milisekundy wobec bazy i sieci'], 'Prawdziwe pytanie brzmi: po co klientowi sto tysięcy naraz. Zrób strony.'),
    61: Q('A', 'Hibernate ma encje. Czy mapper jest jeszcze potrzebny?', ['Tak, dla żądań i odpowiedzi', 'Nie, encję zawsze wysyła się prosto do klienta', 'Tak, bo Hibernate nie umie czytać tabel', 'Nie, Hibernate sam zgaduje, co ukryć'], 'Odpadają fromRow() i bind(). Granica z klientem zostaje.'),
    62: Q('C', 'Jackson. Która to zamiana?', ['Wiersz z bazy na obiekt w Javie', 'Obiekt na znaki zapytania w SQL', 'Odpowiedź na JSON i JSON na żądanie', 'Plik klasy na program'], 'To jeszcze jeden mapper, na samym brzegu. Dlatego kształt rekordów widać w JSON.'),
    63: Q('B', 'Mapper wymaga dziś pięciu innych klas w konstruktorze. Co to mówi?', ['Jest dobrze zaprojektowany, bo dużo umie', 'Robi za dużo: pewnie pyta bazę i podejmuje decyzje', 'Trzeba mu dodać szóstą dla równowagi', 'Powinien stać się rekordem'], 'Prosta zamiana nie potrzebuje niczego poza danymi. Wynieś pytania do usługi.'),
    64: Q('D', 'Metody mappera statyczne czy obiekt?', ['Zawsze obiekt, statycznych nie da się wywołać', 'Zawsze statyczne, obiekt zajmuje za dużo pamięci', 'Obojętnie, ale nigdy w jednej klasie', 'Statyczne wystarczą, dopóki niczego nie potrzebuje'], 'Gdy zamiana potrzebuje np. adresu serwera zdjęć, zrób obiekt z polem.'),
    65: Q('A', 'Odpowiedź ma mieć pełny adres zdjęcia, a w bazie jest „a7.png”. Skąd mapper weźmie początek adresu?', ['Dostanie go w konstruktorze z ustawień', 'Wpisze na stałe adres z komputera autora', 'Zapyta użytkownika przy każdym żądaniu', 'Zapisze pełny adres w każdym wierszu'], 'Na teście i na produkcji adres jest inny. W bazie trzymaj samą nazwę pliku.'),
    66: Q('C', 'Czy fromRequest() powinno szyfrować albo haszować hasło?', ['Tak, i wysłać mail z hasłem', 'Tak, ale tylko dla administratorów', 'Lepiej usługa: niech poda mapperowi gotowy skrót', 'Nie, hasło zapisuje się wprost'], 'Haszowanie jest celowo wolne i ma ustawienia. Zamiana powinna zostać prosta i szybka.'),
    67: Q('B', 'Żądanie ma błędną cenę -5. Kto ma to zauważyć?', ['Mapper, poprawiając ją na 5', 'Sprawdzenie żądania, a na końcu także Product', 'Odpowiedź, ukrywając cenę', 'Nikt, klient ma zawsze rację'], 'Pierwsze daje ładny komunikat, drugie jest ostatnią zaporą. Mapper nie poprawia danych.'),
    68: Q('D', 'Dwa pola w obiekcie i jedna kolumna w bazie. Czy tak można?', ['Nie, liczba pól i kolumn musi być równa', 'Nie, baza odrzuci taki zapis', 'Tak, ale tylko w tabelach tymczasowych', 'Tak, mapper łączy je przy zapisie i dzieli przy odczycie'], 'Upewnij się tylko, że podział da się odtworzyć. „Anna Maria Nowak” trudno podzielić na pewno.'),
    69: Q('A', 'Zamiana traci dane: godzina 14:30:59 zapisuje się jako 14:30. Co zrobić?', ['Sprawdzić testem i świadomie zdecydować o dokładności', 'Zignorować, sekundy nigdy nikomu nie są potrzebne', 'Zapisywać godzinę dwa razy', 'Zaokrąglać zawsze w górę'], 'Test tam i z powrotem od razu to pokaże. Podobnie nanosekundy bywają ucinane do mikrosekund.'),
    70: Q('C', 'LocalDateTime.now() po zapisie i odczycie bywa „różne”. Dlaczego?', ['Zegar bazy cofa się o godzinę', 'equals() dat porównuje strefy', 'Baza zapisuje mniej cyfr ułamka sekundy', 'Odczyt zawsze podaje bieżący czas'], 'PostgreSQL trzyma mikrosekundy, a Java na wielu systemach ma dokładniejszy zegar. W teście użyj truncatedTo(ChronoUnit.MICROS).'),
    71: Q('B', 'Co powinno być wynikiem fromRow() dla kolumny NULL w polu Integer?', ['Zero, bo tak jest wygodniej liczyć', 'null, czyli „nie wiadomo”', 'Pusty napis', 'Minus jeden, umówiony znak braku'], 'Czytaj przez getObject(…, Integer.class). Zero udawałoby prawdziwą wartość.'),
    72: Q('D', 'Zmiana struktury bazy trafia na serwer przed nowym programem. Jaka zmiana jest bezpieczna?', ['Usunięcie kolumny, której używa stary program', 'Zmiana nazwy kolumny bez uprzedzenia', 'Zamiana kolumny z liczby na tekst', 'Nowa kolumna, która może być pusta'], 'Stary mapper jej nie zna i nic mu nie przeszkadza. Usuwaj dopiero, gdy nikt już nie czyta.'),
    73: Q('A', 'Zmieniasz nazwę kolumny bez przerwy w działaniu. Jaki jest pierwszy krok?', ['Dodać nową kolumnę i zapisywać do obu', 'Od razu usunąć starą kolumnę', 'Zatrzymać klientów na cały dzień', 'Zmienić nazwę i liczyć na szczęście'], 'Potem skopiuj dane, przełącz odczyt, a starą usuń na końcu. Mapper zmieniasz w kilku małych krokach.'),
    74: Q('C', 'Dwie odpowiedzi: krótka i pełna. Ile metod w mapperze?', ['Jedna z parametrem boolean i pustymi polami', 'Żadnej, wystarczy rzutowanie', 'Dwie: toListItem() i toDetails()', 'Cztery, po jednej na każde pole'], 'Nazwa mówi, co dostaniesz. boolean w wywołaniu toResponse(p, true) nic nie mówi.'),
    75: Q('B', 'Administrator widzi koszt, klient nie. Gdzie zdecydować, którą zamianę wywołać?', ['W mapperze, sprawdzając hasło', 'W usłudze lub kontrolerze, który zna uprawnienia', 'W bazie, osobną tabelą dla każdego', 'W przeglądarce, przez JavaScript'], 'Mapper daje dwa kształty. O prawach decyduje ten, kto wie, kto pyta.'),
    76: Q('D', 'Dlaczego nie robić zamiany przez JSON: obiekt → napis → inny obiekt?', ['JSON nie obsługuje polskich znaków', 'Napis nie może mieć więcej niż 100 znaków', 'Bo jest to zabronione w Javie', 'Jest wolniejsza i zgubi pola o innych nazwach bez ostrzeżenia'], 'Kusi, bo to jedna linijka. Kompilator nie sprawdzi w niej niczego.'),
    77: Q('A', 'Co zyskujesz, gdy Product ma prywatny konstruktor i metodę restore()?', ['Mapper odtworzy stary stan bez uruchamiania zasad', 'Baza przyspieszy zapis', 'Nie trzeba już żadnego mappera', 'Produkt sam zapisze się w bazie'], 'Wczytanie wysłanego zamówienia nie może wysłać maila po raz drugi.'),
    78: Q('C', 'Baza ma nieprawidłową starą cenę 0, a konstruktor wymaga dodatniej. Co się stanie przy liście?', ['Zła cena zamieni się w 1', 'Baza sama poprawi wiersz', 'Jeden zły wiersz wywróci całą listę', 'Konstruktor pominie sprawdzenie'], 'Popraw dane w bazie i dodaj CHECK. Do tego czasu komunikat z numerem wiersza bardzo pomaga.'),
    79: Q('B', 'Czym różni się mapper od konwertera Convert.toInt("5")?', ['Konwerter działa tylko z bazą danych', 'Mapper składa cały obiekt, konwerter jedną wartość', 'Mapper wymaga internetu', 'Niczym, to ta sama klasa'], 'Mapper często używa małych konwerterów, np. dla groszy albo „T/N”.'),
    80: Q('D', 'Kolega proponuje jeden AppMapper na wszystkie tabele. Co odpowiesz?', ['Świetnie, będzie jeden plik na 5000 linii', 'Tak, bo JDBC pozwala tylko na jeden mapper w projekcie', 'Nie, każda metoda powinna mieć własną klasę', 'Lepiej po jednym na pojęcie: produkt, klient, zamówienie'], 'Zmiana produktu nie powinna powodować konfliktu z kimś, kto poprawia klienta.'),
    81: Q('A', 'Zapis przez bind() i paczki. Co trzeba dodać w pętli?', ['addBatch() po każdym bind()', 'commit() przed każdym bind()', 'Nowe prepareStatement() w każdym obrocie', 'Osobne połączenie dla każdego obiektu'], 'Mapper nie wie, czy pojedynczo, czy paczką. Dlatego ta sama metoda pasuje do obu.'),
    82: Q('C', 'bind() pomija setBigDecimal, gdy koszt jest null. Co się stanie w paczce?', ['Paczka zostanie pusta', 'Baza wpisze średni koszt', 'Zostanie koszt poprzedniego produktu', 'Koszt zawsze będzie zerem'], 'Parametry zostają do następnej zmiany. Ustawiaj każdy, także pusty.'),
    83: Q('B', 'Log pokazuje „Parameter #5 is not set”. Co sprawdzić?', ['Czy baza ma piątą tabelę', 'Czy bind() ustawia tyle wartości, ile jest znaków ?', 'Czy program ma pięć wątków', 'Czy piąty wiersz jest pusty'], 'Zwykle dopisano kolumnę w SQL, a zapomniano o metodzie. Trzymanie ich obok siebie to utrudnia.'),
    84: Q('D', 'Znaków ? jest cztery, a bind() ustawia piąty. Co się stanie?', ['Piąta wartość trafi do następnego wiersza', 'Baza doda nową kolumnę', 'Nic, nadmiar jest pomijany', 'SQLException, bo takiego numeru nie ma'], 'Sterownik zna liczbę znaków po przygotowaniu polecenia. Dobrze, że mówi o tym głośno.'),
    85: Q('A', 'Odpowiedź ma pole „nowość”: produkt młodszy niż 30 dni. Gdzie to policzyć?', ['W obiekcie: isNew(dziś), a mapper tylko przepisze', 'W mapperze, przez LocalDate.now() w środku', 'W bazie, co noc zmieniając kolumnę', 'W przeglądarce, z zegara klienta'], 'Reguła ma jedno miejsce i łatwo ją sprawdzić dla dowolnej daty.'),
    86: Q('C', 'Mapper woła getName().strip() dla null. Jak lepiej?', ['Otoczyć całą metodę pustym catch', 'Zamienić strip() na trim()', 'Sprawdzić żądanie wcześniej, żeby null tu nie dotarł', 'Zapisać napis „null” do bazy'], 'Klient dostanie wtedy 400 z nazwą pola, a nie 500 z NullPointerException.'),
    87: Q('B', 'Rekrutacja: „po co osobny mapper?”', ['Bo bez niego JDBC nie połączy się z bazą', 'Żeby zmiana tabeli lub API dotykała jednego miejsca', 'Żeby w projekcie było więcej klas', 'Bo wymaga tego każda wersja Javy'], 'Dodaj uczciwie, że w małym programie wystarczy metoda from() w rekordzie.'),
    88: Q('D', 'Rekrutacja: „MapStruct czy ręcznie?”', ['Zawsze MapStruct, ręczny kod to błąd', 'Zawsze ręcznie, biblioteki są wolniejsze', 'MapStruct, bo działa przez refleksję', 'Mało klas ręcznie, dużo podobnych z MapStruct'], 'MapStruct generuje zwykły kod przy kompilacji, więc działa szybko i da się go przeczytać.'),
    89: Q('A', 'Ile razy zapiszesz nazwę kolumny cena w dobrze ułożonym kodzie?', ['Tyle, ile zapytań, ale w jednej klasie', 'W każdej klasie, która zna produkt', 'Raz w bazie i raz na stronie', 'Ani razu, Java zna ją sama'], 'Klasa od bazy z mapperem to jedyne miejsce, które zna tabelę.'),
    90: Q('C', 'Nowy programista pyta, skąd się bierze pole displayName. Gdzie zajrzy?', ['Do dokumentacji sterownika JDBC', 'Do wszystkich klas po kolei', 'Do toResponse() w mapperze', 'Do logów serwera'], 'Jedno znane miejsce skraca poszukiwania do minuty.'),
    91: Q('B', 'Po zmianie mappera testy przechodzą, a lista produktów jest pusta. Co sprawdzić?', ['Kolor tła na stronie', 'Czy ktoś nie połyka wyjątku przy zamianie wiersza', 'Czy baza ma polską nazwę', 'Liczbę metod w klasie'], 'catch, który oddaje pustą listę, zamienia błąd w „nie ma produktów”. Wyjątek ma iść wyżej.'),
    92: Q('D', 'Zamiana Product → Response → Product. Czy dostaniesz ten sam produkt?', ['Tak, zamiany są zawsze odwracalne', 'Tak, jeśli wykonasz je szybko', 'Nie, bo Java zmieni numer', 'Nie, odpowiedź nie ma kosztu, więc go nie odtworzysz'], 'Dlatego przy zmianie danych zaczynasz od wiersza z bazy, a nie od tego, co odesłał klient.'),
    93: Q('A', 'Do czego przydaje się Optional.map(ProductMapper::toResponse)?', ['Zamienia produkt, jeśli jest, a brak zostawia brakiem', 'Tworzy produkt, gdy go nie ma', 'Szuka produktu w bazie jeszcze raz', 'Zamienia Optional na listę'], 'Nie trzeba if (product != null). Kontroler dostaje Optional i oddaje 200 albo 404.'),
    94: Q('C', 'Zdjęcie jako byte[] w Product i w odpowiedzi listy. Co poprawić?', ['Zamienić byte[] na int[]', 'Dodać drugą kopię zdjęcia', 'Nie pobierać go i nie dawać do listy', 'Zmniejszyć liczbę kolumn do jednej'], 'Krótka zamiana potrzebuje też krótkiego SELECT. Samo pominięcie w odpowiedzi nie oszczędzi pracy bazie.'),
    95: Q('B', 'fromRow() zamienia nazwę na wielkie litery „bo tak chciała strona”. Skutek?', ['Baza też zmieni zapisane nazwy na wielkie litery', 'Każde inne miejsce też dostaje zmienione dane', 'Tylko strona się zmieni', 'Nic się nie stanie'], 'Po zapisie zmiany trafią nawet do bazy. Wygląd zostaw na sam koniec drogi.'),
    96: Q('D', 'Dlaczego mapper powinien być nudny?', ['Bo nikt go nie czyta', 'Bo kompilator woli krótkie nazwy', 'Bo ciekawy kod działa wolniej', 'Bo w prostym przepisywaniu nie ma gdzie ukryć błędu'], 'Gdy pojawia się if z zasadą firmy, przenieś go do obiektu.'),
    97: Q('A', 'Które pytanie warto zadać przy każdym nowym polu?', ['Czy ma trafić do bazy, żądania i odpowiedzi', 'Czy jego nazwa ma parzystą liczbę liter', 'Czy da się je zapisać jako obrazek', 'Czy inne tabele mają takie samo'], 'Trzy osobne odpowiedzi. Domyślnie „wszędzie” to prosta droga do wycieku.'),
    98: Q('C', 'Kończysz rozdział o JDBC. Jaka jest kolejność warstw przy odczycie?', ['odpowiedź → baza → obiekt → wiersz', 'obiekt → wiersz → baza → odpowiedź', 'baza → wiersz → obiekt → odpowiedź', 'wiersz → odpowiedź → baza → obiekt'], 'Zapytanie, fromRow(), zasady, toResponse(). Zapis idzie w drugą stronę.'),
    99: Q('B', 'Co powinno się stać, gdy zmienisz bazę z H2 na PostgreSQL?', ['Trzeba napisać od nowa kontrolery i strony', 'Zmiany zostają w klasach, które znają SQL', 'Trzeba zmienić wszystkie rekordy odpowiedzi', 'Program sam przetłumaczy każde zapytanie'], 'Np. MERGE zamienisz na ON CONFLICT. Reszta programu nie wie, że cokolwiek się stało.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Mapper to miejsce na rabaty i zapytania', 'Każda metoda powinna sama czytać kolumny', 'Zamiany najlepiej robić przez JSON', 'Proste zamiany w jednym miejscu, SQL obok, test tam i z powrotem'], 'A w teście różne wartości w każdym polu i jeden wiersz z pustymi.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [4, 19, 56], svg: ['tabele', { title: 'Numer znaku ? wskazuje kolumnę z SQL',
      alt: 'SQL ma kolejność nazwisko, imię, a kod ustawia najpierw imię. Anna trafia do kolumny nazwisko.',
      tables: [{ name: 'INSERT INTO ludzie (nazwisko, imie) VALUES (?, ?)', cols: ['znak', 'kolumna z SQL', 'kod wstawia', 'w bazie'], rows: [['1', 'nazwisko', 'Anna', 'nazwisko = Anna'], ['2', 'imie', 'Nowak', 'imie = Nowak']], cell: { '0,3': 'no', '1,3': 'no' } }], note: 'Oba to napisy, więc nikt nie zgłosi błędu.' }] },
    { plik: 'q-znosza', pytania: [13, 35], svg: ['tabele', { title: 'Dwie pomyłki, które się znoszą',
      alt: 'Zapis zamienia imię z nazwiskiem, odczyt zamienia je z powrotem. Obiekt po odczycie jest dobry, ale tabela ma złe dane.',
      tables: [{ name: 'obiekt → tabela → obiekt', cols: ['krok', 'imię', 'nazwisko'], rows: [['przed zapisem', 'Anna', 'Nowak'], ['w tabeli', 'Nowak', 'Anna'], ['po odczycie', 'Anna', 'Nowak']], cell: { '1,1': 'no', '1,2': 'no', '2,1': 'ok', '2,2': 'ok' } }], note: 'Dołóż jeden test, który patrzy prosto do tabeli.' }] },
    { plik: 'q-gubi', pytania: [33, 34, 92], svg: ['tabele', { title: 'Klient zmienia tylko cenę na 15',
      alt: 'Nowy produkt złożony z samego żądania kasuje koszt i opis. Nałożenie zmian na stary wiersz je zachowuje.',
      tables: [{ name: 'co zapisze UPDATE', cols: ['pole', 'w bazie', 'tylko z żądania', 'stary wiersz + zmiany'], rows: [['nazwa', 'kubek', 'kubek', 'kubek'], ['cena', '20', '15', '15'], ['koszt', '8', 'NULL', '8'], ['opis', 'niebieski', 'NULL', 'niebieski']], cell: { '1,2': 'ok', '1,3': 'ok', '2,2': 'no', '3,2': 'no', '2,3': 'ok', '3,3': 'ok' } }], note: 'Klient nie widzi kosztu, więc nie może go odesłać.' }] },
    { plik: 'q-null', pytania: [5, 6, 7, 71], svg: ['tabele', { title: 'Pusta wartość w obie strony',
      alt: 'setString i setObject zapisują NULL, setInt rzuca NullPointerException. Przy odczycie getInt daje 0, a getObject daje null.',
      tables: [{ name: 'zapis: wartość to null', cols: ['metoda', 'skutek'], rows: [['setString(1, x)', 'NULL w bazie'], ['setObject(1, x, INTEGER)', 'NULL w bazie'], ['setInt(1, x)', 'wyjątek']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }, { name: 'odczyt: w bazie NULL', cols: ['metoda', 'wynik'], rows: [['getString', 'null'], ['getObject', 'null'], ['getInt', '0']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }], arrow: false, note: 'Zapis głośno się przewraca, a odczyt po cichu kłamie.' }] },
    { plik: 'q-zmiana', pytania: [72, 73], svg: ['przeplyw', { title: 'Zmiana nazwy kolumny bez przerwy w działaniu',
      alt: 'Najpierw nowa kolumna, potem zapis do obu i kopiowanie, następnie odczyt z nowej, a na końcu usunięcie starej.',
      steps: [{ code: '1. dodaj', lines: ['nowa kolumna,', 'może być pusta'], tone: 'net' }, { code: '2. pisz do obu', lines: ['i skopiuj', 'stare dane'], tone: 'host' }, { code: '3. czytaj nową', lines: ['nowa wersja', 'mappera'], tone: 'ok' }, { code: '4. usuń starą', lines: ['gdy nikt', 'jej nie czyta'], tone: 'no' }], note: 'Po każdym kroku działa i stara, i nowa wersja programu.' }] },
  ],
};
