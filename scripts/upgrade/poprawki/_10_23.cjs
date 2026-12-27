// 10/23 Sortowanie wybierane przez klienta: dlaczego ? nie dziala, enum z kolumna, wiele kluczy, wyciek przez kolejnosc, NULL, polskie litery, statusy, indeksy
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const BASE = `enum SortKey { // klient zna nazwę z lewej, SQL tę z prawej
    NUMER("id"), NAZWA("nazwa"), CENA("cena"), OCENA("ocena");

    final String column;

    SortKey(String column) {
        this.column = column;
    }

    static SortKey parse(String text) {
        for (SortKey key : values()) if (key.name().equalsIgnoreCase(text)) return key;
        throw new IllegalArgumentException("sortuj po: " + List.of(values()));
    }
}

record Order(SortKey key, boolean descending) {
    String sql() {
        return key.column + (descending ? " DESC" : " ASC"); // tylko teksty z tego pliku
    }
}

static List<Order> parse(String text) { // np. "-cena,nazwa"
    if (text == null || text.isBlank()) return List.of();
    List<Order> orders = new ArrayList<>();
    for (String part : text.split(",", -1)) {
        boolean descending = part.startsWith("-");
        SortKey key = SortKey.parse(descending ? part.substring(1) : part);
        if (orders.stream().anyMatch(order -> order.key() == key)) throw new IllegalArgumentException("powtórzone: " + key);
        orders.add(new Order(key, descending));
    }
    if (orders.size() > 3) throw new IllegalArgumentException("najwyżej 3 kolumny");
    return orders;
}

static String orderBy(List<Order> orders) {
    List<String> parts = new ArrayList<>(orders.stream().map(Order::sql).toList());
    if (orders.stream().noneMatch(order -> order.key() == SortKey.NUMER)) parts.add("id ASC"); // rozstrzyga remisy
    return " ORDER BY " + String.join(", ", parts);
}

static List<String> names(Connection connection, String sort) {
    return query(connection, "SELECT nazwa FROM towary" + orderBy(parse(sort)), row -> row.getString(1));
}

static Connection open() throws SQLException {
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
    run(connection, "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, ocena INT, status VARCHAR(10), haslo VARCHAR(10))");
    run(connection, "INSERT INTO towary VALUES (1, 'kubek', 20, 5, 'NOWY', 'zeta'), (2, 'lampa', 90, NULL, 'WYPRZEDAZ', 'alfa'), (3, 'biurko', 400, 4, 'NOWY', 'mars'), (4, 'dzbanek', 20, 3, 'STARY', 'beta')");
    return connection;
}

`;
const B = QUERY + BASE;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...importy]);
const four = [tab('towary', 'id INT, nazwa VARCHAR(20), cena INT', [[1, 'kubek', 20], [2, 'lampa', 90], [3, 'biurko', 400], [4, 'dzbanek', 20]])];
const list = sql => `ResultSet row = connection.createStatement().executeQuery(${sql});
List<Integer> ids = new ArrayList<>();
while (row.next()) ids.add(row.getInt(1));
System.out.println(ids);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient klika nagłówek tabeli i chce listę po cenie. Program musi zmienić `ORDER BY`, a nazwy kolumny nie da się podać przez `?`. Nauczysz się zrobić to bezpiecznie i tak, żeby lista nie skakała.' },
    { naglowek: 'Dynamiczne sortowanie i dlaczego ? tu nie działa', nowyNaglowek: 'Czemu znak zapytania nie działa', tekst: 'Znak `?` zastępuje wartość, na przykład liczbę lub tekst. Nazwa kolumny i słowo `DESC` to części samego polecenia. Baza musi je znać, zanim ułoży plan.\n\nTrzeba więc wstawić je do tekstu SQL. Wolno wstawić tylko taki tekst, który sam napisałeś w kodzie.' },
    { naglowek: 'Biała lista jak menu w restauracji', nowyNaglowek: 'Jak guziki w windzie', tekst: 'Pasażer nie wpisuje dowolnego polecenia dla silnika. Naciska jeden z guzików, a winda wie, co który znaczy. Guzika do kotłowni po prostu nie ma. Lista dozwolonych kolumn to taki panel.' },
    { naglowek: 'Droga parametru sortowania do zapytania SQL', nowyNaglowek: 'Droga od adresu do SQL', tekst: 'Tekst klienta służy tylko do wyboru. Nigdy nie trafia do zapytania:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: '?sort=-cena',
      alt: 'Tekst minus cena z adresu wybiera pozycję z listy dozwolonych. Do SQL trafia tekst zapisany w kodzie, z numerem na końcu.',
      steps: [{ code: '-cena', lines: ['tekst klienta', 'z adresu'], tone: 'host' }, { code: 'enum', lines: ['szuka na liście,', 'nieznane: 400'], tone: 'net' }, { code: 'cena DESC', lines: ['tekst z naszego', 'kodu'], tone: 'ok' }, { code: '…, id', lines: ['rozstrzyga', 'remisy'], tone: 'ok' }], note: 'Klient wybiera guzik, a nie pisze polecenie.' }] } },
    { naglowek: 'Biała lista dozwolonych kolumn i kierunków', nowyNaglowek: 'Praktyka: enum jako lista', tekst: 'Nazwa dla klienta i kolumna w bazie to dwie różne rzeczy:', kod: `enum SortKey {
    NAZWA("t.nazwa"), CENA("t.cena"), KATEGORIA("k.nazwa");

    final String column;
    SortKey(String column) { this.column = column; }

    static SortKey parse(String text) {
        for (SortKey key : values())
            if (key.name().equalsIgnoreCase(text)) return key;
        throw new IllegalArgumentException("sortuj po: " + List.of(values()));
    }
}` },
    { naglowek: 'Metody walidujące kolumnę i kierunek', nowyNaglowek: 'Praktyka: kierunek', tekst: 'Kierunek to `boolean`. Nie ma czego sprawdzać, bo są tylko dwie możliwości:', kod: `record Order(SortKey key, boolean descending) {
    String sql() {
        return key.column + (descending ? " DESC" : " ASC");
    }
}` },
    { naglowek: 'Jak bezpiecznie zbudować dynamiczny ORDER BY', nowyNaglowek: 'Praktyka: całość', tekst: 'Dopisz `id` na końcu. Bez niego remisy zmieniają kolejność:', kod: `String sql = "SELECT id, nazwa, cena FROM towary WHERE cena <= ?"
        + " ORDER BY " + order.sql() + ", id"
        + " LIMIT ?";
query(connection, sql, Product::from, maxPrice, size);   // wartości nadal przez ?` },
    { naglowek: 'Normalizacja przed walidacją, nie po', nowyNaglowek: 'Sortowanie też zdradza', tekst: 'Nawet bez pokazania kolumny jej kolejność mówi coś o danych:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Czego nie wpuszczać na listę?',
      alt: 'Cena i nazwa są w porządku. Hasło, zarobki i marża nie są pokazywane, ale kolejność je zdradzi. Kolumna bez indeksu może być wolna.',
      tables: [{ name: 'sort = …', cols: ['kolumna', 'na liście?', 'dlaczego'], rows: [['cena, nazwa', 'tak', 'klient i tak je widzi'], ['skrot_hasla', 'nie', 'kolejność zdradza początek'], ['marza', 'nie', 'widać, na czym zarabiasz'], ['opis (duża tabela)', 'raczej nie', 'brak indeksu, wolno']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no', '3,1': 'host' } }], note: 'Dozwól tylko to, co i tak widać na ekranie.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- REST: `?sort=-cena,nazwa` albo `?sort=cena,desc`.\n- Spring Data: `Sort.by("cena").descending()`. Nazwy z adresu i tak sprawdź sam.\n- jOOQ i Querydsl: kolumny są polami w Javie, więc literówki łapie kompilator.\n- Rekrutacja: „jak zabezpieczysz ORDER BY z parametru?”.' },
    { naglowek: 'Pułapka: konkatenacja nazwy kolumny bez walidacji', nowyNaglowek: 'Pułapki', tekst: '- `ORDER BY ?`: baza sortuje po stałym tekście, czyli wcale.\n- Zakazywanie słów `DROP` i `;`: zawsze da się je obejść.\n- Zamiana złej kolumny na domyślną po cichu: klient myśli, że lista jest po cenie.\n- `NULL`: PostgreSQL daje je na końcu przy `ASC`, a na początku przy `DESC`.\n- Liczby zapisane jako tekst: `10` jest przed `9`.' },
    { naglowek: 'Konkatenacja surowego parametru sortowania', nowyNaglowek: 'Źle: tekst klienta w SQL', tekst: 'Atakujący nie musi niczego usuwać. Wystarczy, że zadaje pytania i patrzy na kolejność:', kod: `String sql = "SELECT id, nazwa FROM towary ORDER BY " + request.sort();

// sort = CASE WHEN (SELECT haslo FROM konta WHERE id = 1) LIKE 'a%'
//        THEN id ELSE -id END        → kolejność mówi „tak” albo „nie”` },
    { naglowek: 'Poprawka: walidacja względem białej listy przed konkatenacją', nowyNaglowek: 'Dobrze: tekst z kodu', tekst: 'Nieznana nazwa kończy się odpowiedzią 400 i listą możliwości:', kod: `Order order = Order.parse(request.sort());        // enum albo wyjątek
String sql = "SELECT id, nazwa FROM towary ORDER BY " + order.sql() + ", id";` },
    { naglowek: 'Kiedy stosować dynamiczne sortowanie z białą listą', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Jedna stała kolejność: wpisz ją w SQL.\n- Dwie lub trzy możliwości: `switch` z gotowymi fragmentami.\n- Tabela z klikanymi nagłówkami: enum.\n- Dwadzieścia wierszy już w pamięci: sortuj w Javie albo w przeglądarce.\n- Duża tabela: sortuj w bazie i przygotuj indeks dla najczęstszych kolumn.' },
    { naglowek: 'Podsumowanie', tekst: 'Nazwy kolumny nie podasz przez `?`. Klient wybiera z listy, a do SQL trafia tekst z twojego kodu. Na końcu zawsze dodaj `id` i nie pozwalaj sortować po ukrytych danych.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Posortuj towary po cenie, a przy równej cenie po numerze.', hint: 'ORDER BY cena, id.', solution: X(`try (Connection connection = open()) {
    System.out.println(query(connection, "SELECT nazwa FROM towary ORDER BY cena, id", row -> row.getString(1)));
}`) },
    2: { prompt: 'Podaj nazwę kolumny w apostrofach, tak jak zrobiłby to parametr. Czy lista jest posortowana?', hint: "ORDER BY 'cena' to stały tekst.", solution: X(`try (Connection connection = open()) {
    List<Integer> wrong = query(connection, "SELECT cena FROM towary ORDER BY CAST('cena' AS VARCHAR), id", row -> row.getInt(1)); // stała dla każdego wiersza
    List<Integer> right = query(connection, "SELECT cena FROM towary ORDER BY cena, id", row -> row.getInt(1));
    System.out.println("tekst: " + wrong + ", kolumna: " + right); // zostało samo sortowanie po id
}`) },
    3: { prompt: 'Zamień tekst klienta na pozycję z enuma. Sprawdź też złe nazwy.', hint: 'equalsIgnoreCase i wyjątek z listą.', solution: X(`for (String text : List.of("cena", "CENA", "haslo", "cena; DROP TABLE towary")) {
    try {
        System.out.println(text + " → " + SortKey.parse(text).column);
    } catch (IllegalArgumentException e) {
        System.out.println(text + " → 400, " + e.getMessage());
    }
}`) },
    4: { prompt: 'Zrób listę rosnąco i malejąco po cenie.', hint: 'Znak minus oznacza malejąco.', solution: X(`try (Connection connection = open()) {
    System.out.println(names(connection, "cena"));
    System.out.println(names(connection, "-cena"));
}`) },
    5: { prompt: 'Obsłuż kilka kolumn: malejąco po cenie, potem po nazwie.', hint: 'split(",").', solution: X(`System.out.println(orderBy(parse("-cena,nazwa")));
try (Connection connection = open()) {
    System.out.println(names(connection, "-cena,nazwa"));
}`) },
    6: { prompt: 'Sprawdź, że id nie jest dopisywane drugi raz.', hint: 'noneMatch(… NUMER).', solution: X(`for (String sort : List.of("", "cena", "-numer", "cena,numer")) System.out.println("[" + sort + "]" + orderBy(parse(sort)));`) },
    7: { prompt: 'Odrzuć powtórzoną kolumnę, puste miejsce między przecinkami i więcej niż 3 kolumny.', hint: 'split z -1 nie gubi pustych części.', solution: X(`for (String sort : List.of("cena,cena", "cena,,nazwa", "cena,nazwa,ocena,numer", "--cena")) {
    try {
        System.out.println(orderBy(parse(sort)));
    } catch (IllegalArgumentException e) {
        System.out.println(sort + ": " + e.getMessage());
    }
}`) },
    8: { prompt: 'Pokaż na własnej bazie, jak sklejony ORDER BY zdradza ukryte dane.', hint: 'CASE WHEN … THEN id ELSE -id END.', solution: X(`try (Connection connection = open()) {
    for (String letter : List.of("a", "z")) {
        String fromClient = "CASE WHEN (SELECT haslo FROM towary WHERE id = 1) LIKE '" + letter + "%' THEN id ELSE -id END";
        List<Integer> order = query(connection, "SELECT id FROM towary ORDER BY " + fromClient, row -> row.getInt(1)); // tak nie wolno
        System.out.println("zaczyna się na " + letter + "? " + (order.getFirst() == 1 ? "tak" : "nie"));
    }
    try {
        names(connection, "CASE WHEN 1 = 1 THEN id ELSE -id END");
    } catch (IllegalArgumentException e) {
        System.out.println("z listą: " + e.getMessage());
    }
}`) },
    9: { prompt: 'Sprawdź listę złośliwych tekstów. Żaden nie może przejść, a tabela ma zostać.', hint: 'Dla każdego oczekuj wyjątku.', solution: X(`List<String> attacks = List.of("id; DROP TABLE towary", "id--", "haslo", "1", "id/**/DESC", "(SELECT 1)", "\\"id\\"", "ID'", "cena desc", " cena");
int rejected = 0;
try (Connection connection = open()) {
    for (String attack : attacks) {
        try {
            names(connection, attack);
        } catch (IllegalArgumentException e) {
            rejected++;
        }
    }
    System.out.println("odrzucono " + rejected + " z " + attacks.size() + ", wierszy " + number(connection, "SELECT COUNT(*) FROM towary"));
}`) },
    10: { prompt: 'Ustal miejsce pustych ocen: zawsze na końcu, w obu kierunkach.', hint: 'NULLS LAST.', solution: X(`try (Connection connection = open()) {
    for (String direction : List.of("ASC", "DESC"))
        System.out.println(direction + ": " + query(connection, "SELECT COALESCE(CAST(ocena AS VARCHAR), 'brak') FROM towary ORDER BY ocena " + direction + " NULLS LAST, id", row -> row.getString(1)));
}`) },
    11: { prompt: 'Zrób to samo bez NULLS LAST, dla bazy, która go nie zna.', hint: 'CASE WHEN ocena IS NULL THEN 1 ELSE 0 END.', solution: X(`try (Connection connection = open()) {
    System.out.println(query(connection, "SELECT id FROM towary ORDER BY CASE WHEN ocena IS NULL THEN 1 ELSE 0 END, ocena DESC, id", row -> row.getInt(1))); // 2 na końcu
}`) },
    12: { prompt: 'Posortuj statusy w kolejności sklepu: WYPRZEDAZ, NOWY, STARY, a nie alfabetycznie.', hint: 'CASE z numerami.', solution: X(`try (Connection connection = open()) {
    String rank = "CASE status WHEN 'WYPRZEDAZ' THEN 1 WHEN 'NOWY' THEN 2 ELSE 3 END";
    System.out.println(query(connection, "SELECT status || ' ' || nazwa FROM towary ORDER BY " + rank + ", id", row -> row.getString(1)));
}`) },
    13: { prompt: 'Pokaż błąd: numery faktur zapisane jako tekst. Posortuj je dobrze.', hint: 'CAST albo dobry typ kolumny.', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE TABLE faktury (numer VARCHAR(10))");
    run(connection, "INSERT INTO faktury VALUES ('9'), ('10'), ('100'), ('2')");
    System.out.println("tekst: " + query(connection, "SELECT numer FROM faktury ORDER BY numer", row -> row.getString(1)));
    System.out.println("liczba: " + query(connection, "SELECT numer FROM faktury ORDER BY CAST(numer AS INT)", row -> row.getString(1)));
}`) },
    14: { prompt: 'Posortuj polskie słowa zwykłym porównaniem i regułami języka.', hint: 'java.text.Collator.', solution: X(`List<String> words = new ArrayList<>(List.of("zebra", "żaba", "łoś", "lis", "Ala", "ćma", "cis"));
words.sort(null);
System.out.println("po kodach znaków: " + words);
words.sort(Collator.getInstance(Locale.of("pl", "PL")));
System.out.println("po polsku: " + words);`, B, ['java.text.Collator', 'java.util.Locale']) },
    15: { prompt: 'Włącz polskie sortowanie w H2.', hint: 'SET COLLATION przed utworzeniem tabel.', solution: X(`try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    run(connection, "SET COLLATION POLISH"); // PostgreSQL: ORDER BY nazwa COLLATE "pl-x-icu"
    run(connection, "CREATE TABLE slowa (slowo VARCHAR(10))");
    run(connection, "INSERT INTO slowa VALUES ('zebra'), ('żaba'), ('łoś'), ('lis'), ('ćma'), ('cis')");
    System.out.println(query(connection, "SELECT slowo FROM slowa ORDER BY slowo", row -> row.getString(1)));
}`, QUERY) },
    16: { prompt: 'Posortuj po kolumnie z drugiej tabeli i po liczbie zamówień.', hint: 'Lista wskazuje gotowy fragment SQL.', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE TABLE zamowienia (towar INT)");
    run(connection, "INSERT INTO zamowienia VALUES (3), (3), (1)");
    Map<String, String> allowed = Map.of("nazwa", "t.nazwa", "popularne", "COUNT(z.towar) DESC");
    for (String sort : List.of("nazwa", "popularne"))
        System.out.println(sort + ": " + query(connection, "SELECT t.nazwa FROM towary t LEFT JOIN zamowienia z ON z.towar = t.id GROUP BY t.id, t.nazwa ORDER BY " + allowed.get(sort) + ", t.id", row -> row.getString(1)));
}`) },
    17: { prompt: 'Połącz sortowanie, filtr ceny i stronę. Wartości podaj przez ?.', hint: 'Tylko ORDER BY pochodzi z listy.', solution: X(`try (Connection connection = open()) {
    String sql = "SELECT nazwa FROM towary WHERE cena <= ?" + orderBy(parse("-cena,nazwa")) + " LIMIT ? OFFSET ?";
    System.out.println(query(connection, sql, row -> row.getString(1), 100, 2, 0));
    System.out.println(query(connection, sql, row -> row.getString(1), 100, 2, 2));
}`) },
    18: { prompt: 'Zrób klikany nagłówek: pierwszy klik rosnąco, drugi malejąco, trzeci bez sortowania.', hint: 'Zwróć następny tekst sort.', solution: X(`String sort = "";
for (int click = 1; click <= 4; click++) {
    sort = next(sort, "cena");
    System.out.println("klik " + click + ": [" + sort + "]");
}
System.out.println("inny nagłówek: " + next("-cena", "nazwa"));`, B + `static String next(String current, String column) {
    if (current.equals(column)) return "-" + column;
    if (current.equals("-" + column)) return "";
    return column;
}

`) },
    19: { prompt: 'Rozdziel publiczną listę kolumn i listę administratora.', hint: 'EnumSet dla każdej roli.', solution: X(`Set<SortKey> client = EnumSet.of(SortKey.NAZWA, SortKey.CENA), admin = EnumSet.allOf(SortKey.class);
for (Set<SortKey> allowed : List.of(client, admin)) {
    SortKey key = SortKey.parse("ocena");
    System.out.println(allowed.contains(key) ? "sortuję po " + key.column : "400, dozwolone " + allowed);
}`, B, ['java.util.Set', 'java.util.EnumSet']) },
    20: { prompt: 'Sprawdź testem, że każda kolumna z enuma istnieje w tabeli.', hint: 'Uruchom zapytanie dla każdej wartości.', solution: X(`try (Connection connection = open()) {
    for (SortKey key : SortKey.values()) {
        query(connection, "SELECT id FROM towary ORDER BY " + key.column + " LIMIT 1", row -> row.getInt(1)); // literówka da wyjątek
        System.out.println(key + " OK");
    }
}`) },
    21: { prompt: 'Zapisz odrzucone próby w liście dla zespołu, bez sterowania logiem przez klienta.', hint: 'Usuń znaki nowej linii i skróć tekst.', solution: X(`List<String> log = new ArrayList<>();
for (String sort : List.of("cena", "haslo\\nERROR fałszywy wpis", "x".repeat(500))) {
    try {
        parse(sort);
    } catch (IllegalArgumentException e) {
        String safe = sort.replaceAll("\\\\p{Cntrl}", "_");
        log.add("WARN zły sort: " + safe.substring(0, Math.min(30, safe.length())));
    }
}
log.forEach(System.out::println);`) },
    22: { prompt: 'Porównaj plan zapytania z indeksem na cenie i bez niego.', hint: 'EXPLAIN. H2 dopisuje „index sorted”.', solution: X(`try (Connection connection = open()) {
    String explain = "EXPLAIN SELECT id FROM towary ORDER BY cena, id LIMIT 2";
    System.out.println("bez indeksu: " + number0(connection, explain));
    run(connection, "CREATE INDEX i_cena ON towary (cena, id)");
    System.out.println("z indeksem: " + number0(connection, explain));
}`, B + `static String number0(Connection connection, String sql) {
    String plan = query(connection, sql, row -> row.getString(1)).getFirst();
    return plan.contains("index sorted") ? "czyta gotową kolejność" : "sortuje wszystkie wiersze";
}

`.replace(/number0/g, 'plan')).replace(/number0/g, 'plan') },
    23: { prompt: 'Posortuj tę samą listę w Javie tym samym opisem sortowania.', hint: 'Zbuduj Comparator z listy Order.', solution: X(`record Product(int id, String name, int price) {
}
List<Product> products = new ArrayList<>(List.of(new Product(1, "kubek", 20), new Product(2, "lampa", 90), new Product(4, "dzbanek", 20)));
Comparator<Product> comparator = null;
for (Order order : parse("-cena,nazwa")) {
    Comparator<Product> next = switch (order.key()) {
        case CENA -> Comparator.comparingInt(Product::price);
        case NAZWA -> Comparator.comparing(Product::name);
        default -> Comparator.comparingInt(Product::id);
    };
    if (order.descending()) next = next.reversed();
    comparator = comparator == null ? next : comparator.thenComparing(next);
}
products.sort(comparator);
System.out.println(products.stream().map(Product::name).toList()); // [lampa, dzbanek, kubek]`, B, ['java.util.Comparator']) },
    24: { prompt: 'Dodaj nową nazwę w API, zachowując starą: „koszt” zamiast „cena”.', hint: 'Mapa synonimów przed enumem.', solution: X(`Map<String, String> old = Map.of("koszt", "cena");
for (String sort : List.of("cena", "koszt")) {
    String name = old.getOrDefault(sort, sort);
    System.out.println(sort + " → " + SortKey.parse(name).column + (old.containsKey(sort) ? " (stara nazwa, do usunięcia)" : ""));
}`) },
    25: { prompt: 'Pokaż losową kolejność, która nie zmienia się między stronami.', hint: 'Sortuj po haszu z ziarnem.', solution: X(`try (Connection connection = open()) {
    String sql = "SELECT id FROM towary ORDER BY HASH('SHA-256', CAST(id || ? AS VARBINARY)), id"; // PostgreSQL: md5(id || ?)
    List<Integer> first = query(connection, sql.replace("id || ?", "STRINGTOUTF8(id || ?)"), row -> row.getInt(1), "sesja-7");
    List<Integer> again = query(connection, sql.replace("id || ?", "STRINGTOUTF8(id || ?)"), row -> row.getInt(1), "sesja-7");
    System.out.println("za każdym razem ta sama: " + first.equals(again) + ", wierszy " + first.size());
}`) },
    26: { prompt: 'Zbuduj ORDER BY przez switch zwracający całe, gotowe zapytanie.', hint: 'Wtedy w ogóle nic nie sklejasz.', solution: X(`try (Connection connection = open()) {
    for (String sort : List.of("tanie", "nowe")) {
        String sql = switch (sort) {
            case "tanie" -> "SELECT nazwa FROM towary ORDER BY cena, id";
            case "nowe" -> "SELECT nazwa FROM towary ORDER BY id DESC";
            default -> throw new IllegalArgumentException("tanie albo nowe");
        };
        System.out.println(sort + ": " + query(connection, sql, row -> row.getString(1)));
    }
}`) },
    27: { prompt: 'Sprawdź, że lista zakazanych słów przepuszcza atak, a lista dozwolonych nie.', hint: 'Podzapytanie bez słów DROP i średnika.', solution: X(`String attack = "(SELECT haslo FROM towary WHERE id = 1)";
boolean blacklist = List.of("drop", "delete", ";", "--").stream().noneMatch(attack.toLowerCase()::contains);
System.out.println("lista zakazanych przepuszcza: " + blacklist);
try {
    SortKey.parse(attack);
} catch (IllegalArgumentException e) {
    System.out.println("lista dozwolonych odrzuca");
}`) },
    28: { prompt: 'Wyróżnione towary mają być zawsze na górze, niezależnie od wyboru klienta.', hint: 'Stały fragment przed wybranym.', solution: X(`try (Connection connection = open()) {
    String pinned = " ORDER BY CASE WHEN status = 'WYPRZEDAZ' THEN 0 ELSE 1 END, ";
    for (String sort : List.of("cena", "-cena"))
        System.out.println(sort + ": " + query(connection, "SELECT nazwa FROM towary" + orderBy(parse(sort)).replace(" ORDER BY ", pinned), row -> row.getString(1)));
}`) },
    29: { prompt: 'Napisz testy: kierunki, remisy, powtórki, złe nazwy, brak parametru.', hint: 'Metoda check(nazwa, warunek).', solution: X(`try (Connection connection = open()) {
    check("rosnąco i remis po id", names(connection, "cena").equals(List.of("kubek", "dzbanek", "lampa", "biurko")));
    check("malejąco", names(connection, "-cena").getFirst().equals("biurko"));
    check("brak parametru = po id", names(connection, null).equals(List.of("kubek", "lampa", "biurko", "dzbanek")));
    for (String bad : List.of("haslo", "cena,cena", "cena desc")) {
        boolean rejected = false;
        try {
            names(connection, bad);
        } catch (IllegalArgumentException e) {
            rejected = true;
        }
        check("odrzuca " + bad, rejected);
    }
}`, B + `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "ŹLE  ") + name);
}

`) },
    30: { prompt: 'Złóż listę towarów dla API: sort z adresu, filtr, strona, odpowiedź 200 albo 400 i brak powtórek między stronami.', hint: 'Połącz zadania 5, 7 i 17.', solution: X(`try (Connection connection = open()) {
    for (int i = 5; i <= 40; i++) run(connection, "INSERT INTO towary (id, nazwa, cena) VALUES (?, ?, ?)", i, "towar " + i, 10 * (i % 4));
    System.out.println(list(connection, "haslo", 1));
    for (String sort : List.of("cena", "-cena,nazwa", "-numer")) {
        List<Integer> all = new ArrayList<>();
        for (int page = 1; page <= 5; page++) all.addAll(list(connection, sort, page).ids());
        System.out.println(sort + ": wierszy " + all.size() + ", różnych " + all.stream().distinct().count());
    }
}`, B + `record Answer(int status, String text, List<Integer> ids) {
}

static Answer list(Connection connection, String sort, int page) {
    try {
        String sql = "SELECT id FROM towary WHERE cena <= ?" + orderBy(parse(sort)) + " LIMIT 8 OFFSET ?";
        return new Answer(200, "ok", query(connection, sql, row -> row.getInt(1), 500, (page - 1) * 8));
    } catch (IllegalArgumentException e) {
        return new Answer(400, e.getMessage(), List.of());
    }
}

`) },
  },
  quiz: {
    1: J('B', 'Sortowanie po cenie, remis po numerze. Co wypisze:', ['[4, 1, 2, 3]', '[1, 4, 2, 3]', '[1, 2, 3, 4]', '[3, 2, 4, 1]'], 'Towary 1 i 4 kosztują 20. O kolejności między nimi decyduje mniejszy numer.', list('"SELECT id FROM towary ORDER BY cena, id"'), four),
    2: J('D', 'DESC tylko przy cenie. Co wypisze:', ['[3, 2, 4, 1]', '[1, 4, 2, 3]', '[4, 3, 2, 1]', '[3, 2, 1, 4]'], 'DESC dotyczy tylko kolumny, przy której stoi. id jest nadal rosnąco, więc 1 jest przed 4.', list('"SELECT id FROM towary ORDER BY cena DESC, id"'), four),
    3: J('A', 'Sortowanie po stałym tekście i numerze. Co wypisze:', ['[1, 2, 3, 4]', '[1, 4, 2, 3]', '[3, 2, 1, 4]', 'Błąd'], 'Ten sam tekst dla każdego wiersza niczego nie porządkuje. Tak działa nazwa kolumny podana jako parametr.', list(`"SELECT id FROM towary ORDER BY CAST('cena' AS VARCHAR), id"`), four),
    4: J('C', 'Kolumna spoza listy. Co się stanie?', ['Sortowanie po haśle', 'Pusty wynik', 'Wyjątek, zanim powstanie zapytanie', 'Sortowanie po nazwie'], 'Map.get oddaje null dla nieznanej nazwy. Trzeba to sprawdzić i odmówić.', `Map<String, String> allowed = Map.of("cena", "cena", "nazwa", "nazwa");
String column = allowed.get("haslo");
if (column == null) throw new IllegalArgumentException("nieznana kolumna");
System.out.println(column);`, [], { ocz: 'BLAD IllegalArgumentException' }),
    5: J('B', 'Liczby zapisane jako tekst. Co wypisze:', ['[2, 9, 10, 100]', '[10, 100, 2, 9]', '[100, 10, 9, 2]', '[9, 2, 10, 100]'], 'Teksty porównuje się znak po znaku: „1” jest przed „2”. Liczby trzymaj w kolumnie liczbowej.', list('"SELECT numer FROM faktury ORDER BY numer"'), [tab('faktury', 'numer VARCHAR(10)', [['9'], ['10'], ['2'], ['100']])]),
    6: J('D', 'Pusta ocena i NULLS LAST. Co wypisze:', ['[2, 3, 1]', '[2, 1, 3]', '[3, 1, 2]', '[1, 3, 2]'], 'Najwyższa ocena jest pierwsza, a wiersz bez oceny na końcu, niezależnie od kierunku.', list('"SELECT id FROM t ORDER BY ocena DESC NULLS LAST, id"'), [tab('t', 'id INT, ocena INT', [[1, 5], [2, null], [3, 4]])]),
    7: J('A', 'Fragment budowany z boolean. Co wypisze:', ['cena DESC', 'cena ASC', 'cena true', 'cena'], 'Kierunek jako boolean daje tylko dwa możliwe teksty i oba są napisane w kodzie.', `boolean descending = true;
System.out.println("cena" + (descending ? " DESC" : " ASC"));`),
    8: J('C', 'Minus na początku. Co wypisze:', ['-cena true', 'cena false', 'cena true', '-cena false'], 'Minus oznacza malejąco. Trzeba go odciąć, zanim poszukasz nazwy na liście.', `String sort = "-cena";
boolean descending = sort.startsWith("-");
System.out.println((descending ? sort.substring(1) : sort) + " " + descending);`),
    9: J('B', 'Statusy w kolejności z CASE. Co wypisze:', ['[2, 3, 1]', '[3, 1, 2]', '[1, 2, 3]', '[1, 3, 2]'], 'CASE zamienia status na liczbę: PILNE to 1, NOWE to 2, reszta 3.', list(`"SELECT id FROM t ORDER BY CASE status WHEN 'PILNE' THEN 1 WHEN 'NOWE' THEN 2 ELSE 3 END, id"`), [tab('t', 'id INT, status VARCHAR(10)', [[1, 'NOWE'], [2, 'GOTOWE'], [3, 'PILNE']])]),
    10: J('D', 'Sortowanie po kodach znaków. Co wypisze:', ['[ala, Zen, żaba]', '[żaba, ala, Zen]', '[ala, żaba, Zen]', '[Zen, ala, żaba]'], 'Wielkie litery mają mniejsze kody niż małe, a ż jest daleko za z. Dla ludzi użyj reguł języka (Collator lub collation).', `List<String> words = new ArrayList<>(List.of("żaba", "ala", "Zen"));
words.sort(null);
System.out.println(words);`),
    11: J('A', 'Numer kolumny zamiast nazwy. Co wypisze:', ['[1, 4, 2, 3]', '[1, 2, 3, 4]', '[3, 4, 1, 2]', 'Błąd'], '2 oznacza drugą kolumnę z SELECT, czyli cenę. Zmiana kolejności kolumn po cichu zmieni sortowanie, więc lepiej pisać nazwę.', list('"SELECT id, cena FROM towary ORDER BY 2, 1"'), four),
    12: J('C', 'Trzy klucze w Javie. Co wypisze:', ['[b2, a1, a3]', '[a3, a1, b2]', '[a1, a3, b2]', '[a1, b2, a3]'], 'Najpierw litera, a przy tej samej literze liczba. thenComparing działa tylko przy remisie.', `List<String> codes = new ArrayList<>(List.of("b2", "a3", "a1"));
codes.sort(java.util.Comparator.comparing((String code) -> code.charAt(0)).thenComparing(code -> code.charAt(1)));
System.out.println(codes);`),
    13: Q('B', 'Czemu ORDER BY ? z tekstem „cena” nie sortuje po cenie?', ['Bo parametry działają tylko z liczbami', 'Bo parametr jest wartością, a nie nazwą kolumny', 'Bo sterownik zamienia „cena” na wielkie litery i nie znajduje kolumny', 'Bo ORDER BY wymaga dwóch parametrów'], 'Baza dostaje ten sam tekst dla każdego wiersza. Część baz od razu zgłosi błąd.'),
    14: Q('D', 'Jak bezpiecznie wstawić nazwę kolumny do SQL?', ['Usunąć z tekstu spacje i średniki', 'Zamknąć tekst klienta w apostrofach i podwoić te w środku', 'Skrócić tekst klienta do 20 znaków', 'Wybrać ją z listy zapisanej w kodzie'], 'Do zapytania trafia wtedy tekst programisty, a nie klienta.'),
    15: Q('A', 'Dlaczego lista zakazanych słów to słaba ochrona?', ['Atak można zapisać bez tych słów, np. podzapytaniem', 'Sprawdzanie wielu słów trwa dłużej niż samo zapytanie', 'Baza nie rozumie małych liter', 'Klienci nie znają angielskiego'], 'Dozwolonych kolumn jest kilka. Zakazanych tekstów jest nieskończenie wiele.'),
    16: Q('C', 'Co może osiągnąć atak przez ORDER BY, nawet bez DROP?', ['Zmienić kolor strony', 'Wyłączyć przeglądarkę', 'Odczytać ukryte dane, patrząc na kolejność', 'Zmienić hasło do systemu operacyjnego'], 'Warunek w CASE zmienia kolejność, a ta odpowiada „tak” lub „nie”. Pytanie po pytaniu można odgadnąć całą wartość.'),
    17: Q('B', 'Klient prosi o sort=skrot_hasla. Kolumna istnieje, ale nie jest pokazywana. Co zrobić?', ['Posortować, przecież samej kolumny nie widać w odpowiedzi', 'Odmówić, bo kolejność zdradza wartości', 'Posortować, ale malejąco', 'Pokazać kolumnę, żeby było uczciwie'], 'Mając własne konto na liście, można porównywać swój skrót z cudzym.'),
    18: Q('D', 'Nieznana kolumna: odmowa czy ciche sortowanie domyślne?', ['Domyślne, klient nie zauważy', 'Domyślne, ale w odwrotnej kolejności', 'Pusty wynik bez wyjaśnienia', 'Odmowa 400 z listą dozwolonych'], 'Ciche zastąpienie ukrywa literówkę: klient sądzi, że lista jest po cenie.'),
    19: Q('A', 'Brak parametru sort. Co zrobić?', ['Użyć ustalonej, opisanej kolejności domyślnej', 'Odmówić kodem 400', 'Nie dodawać ORDER BY i oddać wiersze tak, jak leżą', 'Wybrać kolejność losową'], 'Brak to nie błąd. Bez ORDER BY kolejność mogłaby się jednak zmieniać.'),
    20: Q('C', 'Czemu enum jest wygodniejszy niż Set<String> z nazwami kolumn?', ['Enum trzyma nazwy w bazie, więc sortowanie działa szybciej niż z Set', 'Set nie może mieć polskich nazw', 'Enum łączy nazwę dla klienta z kolumną i pilnuje go kompilator', 'Set pozwala na powtórki'], 'Nazwa w API może zostać, gdy kolumna w bazie się zmieni.'),
    21: Q('B', 'Kolumna w bazie zmieniła nazwę z cena na cena_brutto. API ma „cena”. Co zmieniasz?', ['Wszystkich klientów API, bo muszą poznać nową nazwę', 'Jedno miejsce: tekst SQL przy pozycji CENA', 'Nic, baza znajdzie sama', 'Nazwę parametru sort'], 'Po to rozdziela się nazwy publiczne i nazwy kolumn.'),
    22: Q('D', 'Po co dopisywać id na końcu każdego sortowania?', ['Żeby lista była krótsza', 'Żeby baza użyła klucza obcego', 'Żeby ukryć prawdziwe sortowanie', 'Żeby remisy miały stałą kolejność'], 'Bez tego przy stronach towar może pojawić się dwa razy albo zniknąć.'),
    23: Q('A', 'PostgreSQL: ORDER BY ocena DESC. Gdzie będą puste oceny?', ['Na początku', 'Na końcu', 'Pominięte', 'W środku'], 'PostgreSQL traktuje NULL jak największą wartość. Dopisz NULLS LAST.'),
    24: Q('C', 'MySQL nie zna NULLS LAST. Co zamiast tego?', ['ORDER BY LAST(ocena)', 'Usunąć wiersze z NULL', 'ORDER BY ocena IS NULL, ocena', 'Zmienić NULL na słowo „brak”'], 'Wyrażenie ocena IS NULL daje 0 lub 1, więc puste trafią na koniec.'),
    25: Q('B', 'Lista polskich nazwisk: Łoś jest na samym końcu, za Zającem. Co jest źle?', ['Dane zostały uszkodzone przy zapisie i trzeba je wczytać od nowa', 'Baza porównuje kody znaków, a nie reguły języka', 'Brakuje DESC', 'Kolumna jest za krótka'], 'Ł powinno być po L. Ustaw polskie collation dla kolumny albo w zapytaniu.'),
    26: Q('D', 'Czemu „plik10” jest przed „plik2”?', ['Bo ma więcej znaków', 'Bo dodano go wcześniej', 'Bo zera się pomija', 'Bo znak „1” jest przed „2”'], 'To porównanie tekstów. Numer trzymaj w osobnej kolumnie albo użyj sortowania naturalnego, np. collation ICU z opcją numeric.'),
    27: Q('A', 'Spring Data: Sort.by(request.getSort()). Czy to bezpieczne przed SQL injection?', ['Dla zwykłych metod sprawdza nazwy pól, ale i tak dozwól tylko wybrane', 'Nie, zawsze można usunąć tabelę', 'Tak, więc bez obaw można pozwolić na sortowanie po wszystkich polach', 'Tak, bo Sort nie działa z bazą'], 'Nieznane pole da wyjątek, ale ukryte, np. passwordHash, zadziała i zdradzi dane.'),
    28: Q('C', 'JpaSort.unsafe(…) w Springu. Co oznacza nazwa?', ['Że sortowanie jest losowe', 'Że metoda zniknie jutro', 'Że tekst trafi do zapytania bez sprawdzenia', 'Że nie działa w wielu wątkach'], 'Używaj tylko ze stałym tekstem z kodu, nigdy z parametrem klienta.'),
    29: Q('B', 'Spring: ?sort=nieistnieje daje błąd 500. Jak to poprawić?', ['Zostawić, klient sam się domyśli', 'Sprawdzić nazwę na liście i oddać 400', 'Złapać i pokazać tekst wyjątku', 'Usunąć parametr sort z adresu przeglądarki'], 'PropertyReferenceException to wina prośby, a nie serwera.'),
    30: Q('D', 'Nazwa kolumny w cudzysłowie: ORDER BY "cena; DROP". Czy samo dodanie cudzysłowów chroni?', ['Tak, zawsze', 'Tak, jeśli tekst jest krótki i nie zawiera średnika ani spacji', 'Nie, bo cudzysłów usuwa tabelę', 'Nie, tekst może sam zawierać cudzysłów i go zamknąć'], 'Trzeba by podwajać cudzysłowy, a i tak klient mógłby wybrać ukrytą kolumnę. Lista jest prostsza.'),
    31: Q('A', 'Sortowanie po cenie trwa 6 s przy 20 mln wierszy. Pierwszy krok?', ['Zobaczyć plan i rozważyć indeks (cena, id)', 'Sortować w przeglądarce', 'Usunąć LIMIT', 'Zmienić typ ceny na tekst'], 'Z indeksem baza bierze pierwsze wiersze z gotowej kolejności.'),
    32: Q('C', 'Dziesięć kolumn do sortowania. Czy zrobić dziesięć indeksów?', ['Tak, indeksy zajmują tylko trochę miejsca i niczego nie spowalniają', 'Nie, tabela może mieć jeden indeks', 'Nie, każdy spowalnia zapis; zacznij od najczęstszych', 'Tak, a dodatkowo dla każdej pary'], 'Sprawdź w logach, po czym ludzie naprawdę sortują. Rzadkie kolumny można usunąć z listy.'),
    33: Q('B', 'Indeks (cena, id). Czy pomoże przy ORDER BY cena DESC, id DESC?', ['Nie, potrzebny jest drugi, odwrotny', 'Tak, baza przeczyta go od końca', 'Tak, ale tylko dla LIMIT 1', 'Nie, indeksy działają tylko z WHERE'], 'Odwrócone są obie kolumny, więc wystarczy iść wstecz. Kłopot jest dopiero przy mieszanych kierunkach.'),
    34: Q('D', 'ORDER BY LOWER(nazwa) i zwykły indeks na nazwa. Co się stanie?', ['Indeks zadziała tak samo, bo baza zna funkcję LOWER i sama ją odwróci', 'Baza zgłosi błąd', 'Indeks zmieni się sam', 'Indeks nie pomoże; potrzebny jest na LOWER(nazwa)'], 'Indeks przechowuje inną wartość, niż ta, po której sortujesz.'),
    35: Q('A', 'Sortowanie w SQL czy w Javie? Lista ma 5 mln wierszy, a pokazujesz 20.', ['W SQL, razem z LIMIT', 'W Javie, bo ma szybszy algorytm', 'W przeglądarce klienta', 'Najpierw w Javie, potem w SQL'], 'Java musiałaby najpierw pobrać wszystkie wiersze.'),
    36: Q('C', 'Cała lista 16 województw jest już w przeglądarce. Klik w nagłówek. Gdzie sortować?', ['Zawsze pytać bazę', 'W osobnym serwisie do sortowania', 'W przeglądarce, bo ma komplet danych', 'Nie da się tego posortować'], 'Gdy masz tylko jedną stronę z wielu, tak nie rób: posortujesz sam fragment.'),
    37: Q('B', 'Po zmianie sortowania klient jest na stronie 7. Co powinno się stać?', ['Zostać na stronie 7', 'Wrócić na stronę 1', 'Przejść na ostatnią', 'Zmienić rozmiar strony'], 'Strona 7 nowej kolejności to zupełnie inne towary.'),
    38: Q('D', 'Kursor keyset powstał dla sort=cena, a klient zmienił na sort=nazwa. Co zrobić?', ['Użyć go mimo wszystko', 'Zamienić cenę na nazwę', 'Pominąć ORDER BY', 'Odrzucić kursor i zacząć od początku'], 'Zapisz sortowanie w kursorze i sprawdzaj, czy pasuje.'),
    39: Q('A', 'Jaki zapis sortowania w adresie jest najwygodniejszy przy wielu kolumnach?', ['sort=-cena,nazwa', 'sort1=cena&dir1=desc&sort2=…', 'sort=ORDER BY cena DESC', 'sort=2,1'], 'Krótki i czytelny. Nigdy nie przyjmuj w adresie kawałka SQL.'),
    40: Q('C', 'Limit liczby kolumn sortowania, np. 3. Po co?', ['SQL pozwala najwyżej na trzy kolumny w jednym ORDER BY', 'Klienci nie umieją liczyć dalej', 'Żeby nikt nie zlecił bardzo kosztownego sortowania', 'Żeby adres był parzysty'], 'Każde wejście od klienta powinno mieć górną granicę.'),
    41: Q('B', 'Sortowanie po nazwie z tabeli kategorii. Co musi być na liście dozwolonych?', ['Samo słowo nazwa', 'Pełna nazwa z tabelą, np. k.nazwa', 'Numer kategorii', 'Całe zapytanie z JOIN od klienta'], 'Gdy obie tabele mają kolumnę nazwa, samo słowo da błąd „ambiguous”.'),
    42: Q('D', 'Sortowanie po wyliczonej wartości, np. cena * (1 - rabat). Jak to zrobić?', ['Nie da się', 'Klient przysyła wzór', 'Zapisać wzór w osobnej tabeli i wczytywać go przy każdej prośbie', 'Wzór w kodzie pod pozycją enuma albo alias z SELECT'], 'Lista może wskazywać dowolny fragment SQL, o ile sam go napisałeś.'),
    43: Q('A', 'SELECT DISTINCT nazwa … ORDER BY cena. PostgreSQL odmawia. Dlaczego?', ['Jedna nazwa może mieć kilka cen, więc nie wiadomo, której użyć', 'DISTINCT i ORDER BY wykluczają się zawsze, niezależnie od kolumn', 'Cena musi być tekstem', 'Brakuje LIMIT'], 'Kolumna sortowania musi być na liście SELECT DISTINCT. Możesz też użyć GROUP BY i MIN(cena).'),
    44: Q('C', 'UNION dwóch zapytań i jedno sortowanie. Gdzie napisać ORDER BY?', ['W pierwszym zapytaniu', 'W obu zapytaniach', 'Na samym końcu, dla całości', 'Nigdzie, UNION sam sortuje'], 'Kolejność z wnętrza podzapytań się nie liczy.'),
    45: Q('B', 'Podzapytanie ma ORDER BY, zewnętrzne nie. Czy wynik będzie posortowany?', ['Tak, zawsze', 'Nie ma takiej gwarancji', 'Tak, ale malejąco', 'Nie, będzie losowy za każdym razem'], 'Często wygląda dobrze, aż baza zmieni plan. ORDER BY musi być na zewnątrz.'),
    46: Q('D', 'Rekrutacja: „jak zabezpieczysz ORDER BY z parametru?”', ['PreparedStatement z ORDER BY ?', 'Zamienię apostrofy na spacje', 'Zaufam frontendowi, bo ma listę rozwijaną z trzema opcjami', 'Lista dozwolonych kolumn w kodzie, a nieznane odrzucę'], 'Dodaj, że ? działa tylko dla wartości i że kolejność może zdradzać dane.'),
    47: Q('A', 'Frontend ma listę rozwijaną z trzema opcjami. Czy serwer musi sprawdzać?', ['Tak, prośbę można wysłać bez frontendu', 'Nie, innych opcji nie ma', 'Nie, przeglądarka to sprawdzi', 'Tak, ale tylko w testach'], 'Każdy parametr z adresu da się zmienić ręcznie.'),
    48: Q('C', 'Komunikat błędu wypisuje dozwolone kolumny. Czy to wyciek?', ['Tak, trzeba milczeć', 'Tak, bo pokazuje hasła', 'Nie, to nazwy publiczne z dokumentacji API', 'Nie, bo nikt nie czyta błędów'], 'Pokazuj nazwy dla klienta, a nie nazwy kolumn ani tekst wyjątku z bazy.'),
    49: Q('B', 'Do logu trafia tekst klienta ze znakiem nowej linii. Co grozi?', ['Log przestanie działać', 'Ktoś dopisze fałszywe wiersze do logu', 'Baza zmieni kolejność', 'Nic, nowa linia jest niewidoczna'], 'To log injection. Zamień znaki sterujące i skróć tekst.'),
    50: Q('D', 'ORDER BY RANDOM() dla „polecanych”. Jaka jest wada przy dużej tabeli?', ['Zwraca zawsze te same wiersze, dopóki nie zmieni się tabela', 'Wymaga hasła', 'Nie działa z LIMIT', 'Losuje liczbę dla każdego wiersza i sortuje wszystkie'], 'Wylosuj wcześniej zestaw i zapisz go na jakiś czas albo użyj TABLESAMPLE.'),
    51: Q('A', 'Test sortowania sprawdza tylko pierwszy wiersz. Czego nie wykryje?', ['Złej kolejności remisów i dalszych wierszy', 'Braku tabeli', 'Literówki w nazwie kolumny', 'Zamkniętego połączenia'], 'Porównuj całą listę i dodaj do danych remisy oraz NULL.'),
    52: Q('C', 'Dane testowe wstawiono już w kolejności ceny. Czemu to zły test?', ['Bo INSERT zajmie za długo', 'Bo cena musi być losowa', 'Bo przejdzie nawet bez ORDER BY', 'Bo baza odrzuci takie dane'], 'Wymieszaj wiersze, żeby brak sortowania wyszedł na jaw.'),
    53: Q('B', 'Po dodaniu nowej pozycji do enuma zapomniano o kolumnie w bazie. Co to wykryje najszybciej?', ['Klient w sobotę', 'Test, który uruchamia zapytanie dla każdej wartości enuma', 'Kompilator Javy, bo sprawdza nazwy kolumn w podłączonej bazie', 'Sprawdzenie długości nazwy'], 'Kompilator nie zna tabel. Krótka pętla po values() wystarczy.'),
    54: Q('D', 'jOOQ: orderBy(TOWARY.CENA.desc()). Jaka jest przewaga?', ['Zapytanie nie idzie do bazy', 'Sortuje wiersze w pamięci programu, więc odciąża bazę danych', 'Nie trzeba indeksów', 'Kolumna to pole w Javie, więc literówka się nie skompiluje'], 'Klasy powstają z prawdziwych tabel. Wybór klienta i tak trzeba przełożyć przez listę.'),
    55: Q('A', 'Kierunek z adresu: dir=desc; DROP TABLE x. Jak go zamienić bezpiecznie?', ['"desc".equalsIgnoreCase(dir) → boolean', 'Dopisać dir do SQL', 'dir.trim() i dopisać', 'dir.substring(0, 20)'], 'Tekst klienta służy tylko do porównania. Nieznaną wartość najlepiej odrzucić.'),
    56: Q('C', 'Czy sprawdzanie przez regex [a-z_]+ wystarczy dla nazwy kolumny?', ['Tak, bo taki wzór nie przepuści spacji, nawiasu ani średnika, a to wystarcza', 'Nie, bo kolumny mają wielkie litery', 'Zatrzyma wstrzyknięcie, ale nie sortowanie po ukrytej kolumnie', 'Tak, jeśli dodać cyfry'], 'skrot_hasla pasuje do wzoru. Potrzebna jest lista konkretnych nazw.'),
    57: Q('B', 'Pobieranie nazw kolumn z information_schema jako listy dozwolonych. Co jest ryzykiem?', ['Zapytanie nie zadziała', 'Nowa tajna kolumna od razu trafi na listę', 'Lista będzie pusta', 'Baza zmieni nazwy kolumn w trakcie zapytania'], 'Zgoda powinna być świadoma: ktoś dopisuje pozycję w kodzie.'),
    58: Q('D', 'Towary „na górze” z reklamy i sortowanie klienta. Jaka kolejność w ORDER BY?', ['Wybór klienta, potem id, a na samym końcu znacznik reklamy', 'Tylko reklama', 'Losowo', 'Najpierw znacznik reklamy, potem wybór klienta, na końcu id'], 'Oznacz reklamę na ekranie, żeby lista po cenie nie wyglądała na zepsutą.'),
    59: Q('A', 'ORDER BY data_dodania, ale wiele wierszy ma tę samą sekundę. Co się dzieje?', ['Kolejność w tej sekundzie jest dowolna', 'Baza wybierze najstarszy', 'Zapytanie zgłosi błąd', 'Wiersze się scalą'], 'Import potrafi dodać tysiące wierszy naraz. Dopisz id.'),
    60: Q('C', 'Zmieniono sortowanie domyślne z id na cenę. Kto może to odczuć?', ['Nikt, dane są te same', 'Tylko baza', 'Klienci API, którzy polegali na kolejności', 'Tylko administrator'], 'Domyślna kolejność jest częścią umowy. Opisz zmianę albo dodaj nową wersję.'),
    61: Q('B', 'Czemu nie trzymać listy dozwolonych kolumn w pliku ustawień?', ['Plik nie pomieści nazw', 'Fragment SQL z pliku omija przegląd kodu i testy', 'Java nie czyta plików', 'Kolumny zmieniają się co godzinę'], 'Ktoś zmieni plik na serwerze i nikt tego nie sprawdzi. Kod przechodzi przez przegląd.'),
    62: Q('D', 'Metoda sortBy(String column) jest publiczna, a sprawdzanie robi kontroler. Co jest słabe?', ['Metoda jest za krótka', 'Kontroler nie może sprawdzać', 'String jest za wolny', 'Ktoś zawoła ją z innego miejsca bez sprawdzenia'], 'Niech przyjmuje enum. Wtedy nie da się podać niczego złego.'),
    63: Q('A', 'StringBuilder kontra String.join przy wielu kolumnach. Co jest praktyczne w join?', ['Nie trzeba pilnować zbędnego przecinka', 'Chroni przed SQL injection', 'Sortuje kolumny', 'Dodaje DESC'], 'Zbierz fragmenty na liście i połącz je na końcu.'),
    64: Q('C', 'Pusta lista sortowania i sklejone „ORDER BY ”. Co zrobi baza?', ['Posortuje po id', 'Zwróci pusty wynik', 'Zgłosi błąd składni', 'Pominie ORDER BY'], 'Stałe id na końcu rozwiązuje też ten kłopot: lista nigdy nie jest pusta.'),
    65: Q('B', 'Cache wyników listy towarów. Co musi być w kluczu?', ['Tylko numer strony', 'Filtr, sortowanie, strona i rozmiar', 'Tylko sortowanie', 'Nazwa serwera'], 'Inaczej ktoś dostanie listę po nazwie, choć prosił o cenę. Zapisuj w kluczu ujednolicone wartości.'),
    66: Q('D', 'sort=cena,nazwa i sort=nazwa,cena. Czy to to samo?', ['Tak, kolumny są te same', 'Tak, baza sama wybierze kolumnę, która lepiej pasuje do indeksu', 'Nie, drugie jest błędne', 'Nie, pierwsza kolumna decyduje, a druga tylko przy remisie'], 'Dlatego przechowuj kolumny na liście, a nie w zbiorze bez kolejności.'),
    67: Q('A', 'Set<Order> zamiast List<Order>. Co można zgubić?', ['Kolejność kluczy', 'Kierunek sortowania', 'Nazwy kolumn', 'Połączenie z bazą'], 'HashSet nie pamięta kolejności dodania.'),
    68: Q('C', 'Klienci sortują po „popularności” liczonej z milionów zamówień. Jak przyspieszyć?', ['Liczyć w przeglądarce', 'Dodać DESC', 'Trzymać gotową liczbę w kolumnie i odświeżać ją', 'Zmienić typ na tekst'], 'Kilkuminutowe opóźnienie zwykle nikomu nie przeszkadza. Kolumnę można też zaindeksować.'),
    69: Q('B', 'Wyniki wyszukiwania: domyślnie po trafności, klient wybiera cenę. Co z trafnością?', ['Nadal pierwsza, a cena druga', 'Przestaje decydować, może rozstrzygać remisy', 'Trzeba usunąć wyszukiwanie', 'Zamienia się w cenę'], 'Klient chce naprawdę listy po cenie. Zadbaj tylko o sensowny próg trafności.'),
    70: Q('D', 'Dwie nazwy w API na tę samą kolumnę: cena i price. Jak to uporządkować?', ['Usunąć starą od razu', 'Zostawić obie na zawsze bez opisu', 'Sortować po obu', 'Przyjmować obie, starą oznaczyć i ogłosić datę usunięcia'], 'W logu policz, kto jeszcze używa starej.'),
    71: Q('A', 'Sort.by("cena") w Spring Data bez id. Co dodać?', ['.and(Sort.by("id"))', '.reverse()', 'Drugie Sort.by("cena")', 'unsafe'], 'Spring nie dopisze rozstrzygnięcia remisów za ciebie.'),
    72: Q('C', 'Gdzie w kodzie powinna być lista kolumn: w kontrolerze czy przy zapytaniu?', ['W obu miejscach, jako dwie niezależne listy, żeby były dokładniejsze', 'W przeglądarce', 'Przy zapytaniu, bo tam są nazwy kolumn; kontroler zna tylko enum', 'W teście'], 'Zmiana SQL i listy jest wtedy w jednym pliku.'),
    73: Q('B', 'sort=CENA, sort=Cena i sort=cena. Jak je potraktować?', ['Tylko pierwszy jest poprawny, bo SQL wymaga wielkich liter', 'Wybrać jedną zasadę i opisać ją; tu wszystkie są równe', 'Każdy jako inną kolumnę', 'Odrzucić wszystkie'], 'equalsIgnoreCase nie osłabia ochrony, bo do SQL i tak idzie tekst z kodu.'),
    74: Q('D', 'Dlaczego polskie „i” i toUpperCase() bez Locale może zawieść na serwerze tureckim?', ['Bo Turcja nie używa SQL', 'Bo zmienia kolejność', 'Bo usuwa kropki z nazw kolumn', 'Bo i zamieni się w İ i nazwa nie będzie na liście'], 'Użyj equalsIgnoreCase albo toUpperCase(Locale.ROOT).'),
    75: Q('A', 'Klient może zapisać ulubione sortowanie w profilu. Co przechować?', ['Nazwę z API, np. "-cena", i sprawdzać ją przy użyciu', 'Gotowy fragment SQL', 'Całe zapytanie', 'Numer kolumny w tabeli'], 'Dane z własnej bazy też mogą być stare albo podrobione. Sprawdzaj je tak samo.'),
    76: Q('C', 'EXPLAIN pokazuje Sort Method: external merge Disk: 800MB. Co to znaczy?', ['Baza zapisała kopię zapasową', 'Indeks jest na dysku', 'Dane do sortowania nie zmieściły się w pamięci', 'Zapytanie użyło sieci'], 'Pomoże indeks, LIMIT albo mniej kolumn. Dopiero potem myśl o work_mem.'),
    77: Q('B', 'LIMIT 20 i sortowanie bez indeksu. Czy baza układa w całości wszystkie wiersze?', ['Tak, układa wszystkie na dysku, a potem wycina pierwsze 20', 'Przegląda wszystkie, ale pamięta tylko 20 najlepszych', 'Nie, czyta pierwsze 20', 'Tak, dwa razy'], 'W PostgreSQL to „top-N heapsort”. Nadal musi przeczytać całą tabelę.'),
    78: Q('D', 'Sortowanie po kolumnie BOOLEAN: aktywny DESC. Co będzie na górze w PostgreSQL?', ['false', 'NULL nigdy się nie pojawi', 'Kolejność alfabetyczna', 'NULL, potem true, potem false'], 'false < true, a NULL liczy się jak największy. Dodaj NOT NULL albo NULLS LAST.'),
    79: Q('A', 'Klucz enuma i @RequestParam SortKey sort w Springu. Co dostaniesz za darmo?', ['Zamianę tekstu na enum i odmowę dla nieznanej wartości', 'Indeks w bazie dla każdej wartości enuma i sprawdzenie nazw kolumn', 'Sortowanie bez ORDER BY', 'Tłumaczenie na polski'], 'Zły tekst daje MethodArgumentTypeMismatchException, czyli 400. Domyślnie liczy się wielkość liter.'),
    80: Q('C', 'Po co osobna lista kolumn dla administratora?', ['Administrator ma szybszą bazę', 'Bo enum mieści tylko trzy wartości', 'Bo może widzieć i sortować po marży, a klient nie', 'Bo administrator nie używa SQL'], 'Prawo do sortowania powinno być takie samo jak prawo do oglądania.'),
    81: Q('B', 'Dwie prośby naraz: jedna sort=cena, druga sort=nazwa. Sortowanie trzymane jest w polu usługi. Co się stanie?', ['Każda dostanie swoje', 'Jedna może dostać kolejność drugiej', 'Baza połączy oba', 'Program się nie skompiluje'], 'Parametry prośby trzymaj w zmiennych lokalnych, nie w polach wspólnego obiektu.'),
    82: Q('D', 'Sklejony ORDER BY działa z kontem bazy, które ma tylko SELECT. Czy to rozwiązuje problem?', ['Tak, nic złego się nie stanie', 'Tak, bo SELECT jest nieszkodliwy', 'Nie, bo SELECT usuwa dane', 'Zmniejsza szkody, ale dane nadal można odczytać'], 'Małe uprawnienia to dodatkowa warstwa, a nie zamiennik listy.'),
    83: Q('A', 'Narzędzie do analizy kodu zgłasza SQL injection przy "ORDER BY " + key.column. Czy to prawdziwy błąd?', ['Nie, gdy column jest stałą z enuma; opisz to przy wyciszeniu', 'Tak, każde sklejanie tekstu w SQL jest atakiem i trzeba je usunąć', 'Nie, narzędzia zawsze się mylą', 'Tak, trzeba usunąć sortowanie'], 'Sprawdź jednak, skąd naprawdę pochodzi tekst, zanim wyciszysz ostrzeżenie.'),
    84: Q('C', 'Kolumna z emoji i wielkimi literami w nazwach towarów. Klienci skarżą się na „dziwną” kolejność. Co zrobisz?', ['Zakażę emoji', 'Posortuję po id', 'Ustawię collation języka i pokażę przykład klientowi', 'Usunę sortowanie po nazwie'], 'Zmiana collation wymaga przebudowy indeksu na tej kolumnie.'),
    85: Q('B', 'Po aktualizacji systemu PostgreSQL ostrzega o „collation version mismatch”. Czemu to ważne?', ['Zmieni się hasło', 'Indeksy tekstowe mogą mieć starą kolejność i dawać złe wyniki', 'Sortowanie zostanie wyłączone, dopóki nie zmienisz wersji sterownika', 'Dane tekstowe znikną'], 'Reguły języka zmieniły się w bibliotece systemu. Przebuduj indeksy (REINDEX) i odśwież wersję.'),
    86: Q('D', 'Ile zapytań testowych potrzeba, by sprawdzić 6 kolumn w obu kierunkach?', ['Jedno', '6', '36', '12, najlepiej w pętli'], 'Pętla po enumie i dwóch kierunkach zajmuje kilka linii i sama obejmie nowe pozycje.'),
    87: Q('A', 'Co jest NIE do zaakceptowania w odpowiedzi 400?', ['Tekst całego zapytania SQL', 'Lista dozwolonych nazw', 'Nazwa złego parametru', 'Link do dokumentacji'], 'Zapytanie pokazuje budowę bazy. Trzymaj je w logu.'),
    88: Q('C', 'Kolumna cena jest typu DECIMAL. Dwa towary: 20 i 20.00. Jak je posortuje baza?', ['20 zawsze pierwsze', '20.00 zawsze pierwsze', 'Jako równe, zadecyduje następna kolumna', 'Zgłosi błąd'], 'Liczy się wartość, a nie zapis. Kolejny powód, by dodać id.'),
    89: Q('B', 'Sortowanie po dacie zapisanej jako tekst „31.12.2026”. Co wyjdzie?', ['Poprawna kolejność', 'Kolejność według dnia, a nie roku', 'Błąd typu', 'Tylko daty z grudnia'], 'Użyj typu DATE. Zapis 2026-12-31 sortuje się dobrze nawet jako tekst.'),
    90: Q('D', 'Lista po cenie malejąco pokazuje na górze towary bez ceny. Najszybsza poprawka?', ['Usunąć te towary', 'Zmienić cenę na zero', 'Sortować rosnąco', 'Dodać NULLS LAST do pozycji CENA'], 'Cena zero byłaby kłamstwem. Zastanów się też, czy cena nie powinna być NOT NULL.'),
    91: Q('A', 'Czy można sortować po kolumnie, której nie ma w SELECT?', ['Tak, w zwykłym zapytaniu bez DISTINCT', 'Nie, nigdy', 'Tylko po id', 'Tylko w widoku'], 'Dlatego kolejność potrafi zdradzić coś, czego odpowiedź nie zawiera.'),
    92: Q('C', 'Sort w GraphQL: orderBy: {cena: DESC}. Jak wygląda ochrona?', ['Nie jest potrzebna', 'Wystarczy HTTPS', 'Typ w schemacie to gotowa lista dozwolonych pól', 'Trzeba zakazać średników'], 'Schemat odrzuci nieznane pole. Nie generuj go jednak automatycznie ze wszystkich kolumn.'),
    93: Q('B', 'Które miejsce w SQL, oprócz ORDER BY, też nie przyjmie ? i wymaga listy?', ['Wartość w WHERE', 'Nazwa tabeli', 'Wartość w INSERT', 'Liczba w LIMIT'], 'Podobnie ASC/DESC, nazwy schematów i słowa kluczowe. LIMIT zwykle przyjmuje parametr.'),
    94: Q('D', 'Trzy gotowe sortowania w sklepie: tanie, nowe, polecane. Najprostszy kod?', ['Własny język zapytań', 'Trzy kopie całego DAO', 'Regex na nazwę kolumny', 'switch zwracający stały tekst dla każdego'], 'Nie buduj ogólnego rozwiązania, jeśli są tylko trzy możliwości.'),
    95: Q('A', 'Nagłówek kolumny jest klikalny. Co powinien pokazywać?', ['Strzałkę kierunku i stan dla czytników ekranu (aria-sort)', 'Fragment SQL, żeby klient wiedział, jak lista została ułożona', 'Liczbę wierszy w bazie', 'Nazwę indeksu'], 'Klient musi wiedzieć, po czym i w którą stronę jest lista.'),
    96: Q('C', 'Sortowanie „najlepiej oceniane” stawia towar z jedną oceną 5 nad towarem z 900 ocenami 4,9. Co poprawić?', ['Usunąć oceny', 'Sortować po nazwie', 'Uwzględnić liczbę ocen we wzorze', 'Dodać DESC drugi raz'], 'Np. średnia ważona. Wzór zapisz w kodzie pod jedną pozycją listy.'),
    97: Q('B', 'W zapytaniu jest WHERE kategoria = ? i ORDER BY cena. Jaki indeks pomoże najbardziej?', ['(cena)', '(kategoria, cena, id)', '(id, kategoria)', '(cena, kategoria)'], 'Równość idzie pierwsza, a potem kolumny sortowania. Baza nie musi już sortować.'),
    98: Q('D', 'Przegląd kodu: co sprawdzić przy każdym "ORDER BY " + coś?', ['Czy tekst jest krótki', 'Czy zmienna ma dobrą nazwę', 'Czy jest spacja na końcu', 'Skąd pochodzi „coś” i czy może to być tekst klienta'], 'Prześledź wartość do źródła. Bezpieczna jest tylko stała z kodu.'),
    99: Q('A', 'Która para jest dobrze dobrana?', ['Wartość ceny: ?; nazwa kolumny: lista w kodzie', 'Wartość ceny: lista; nazwa kolumny: ?', 'Obie: sklejanie tekstu klienta', 'Obie: ?'], 'Parametr dla danych, lista dla nazw i słów kluczowych.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['ORDER BY ? wystarczy, jeśli użyjesz PreparedStatement', 'Sortowanie jest bezpieczne, bo niczego nie zmienia w bazie', 'Klient wybiera z listy, a do SQL trafia tekst z kodu, z id na końcu', 'Najlepiej pozwolić na sortowanie po każdej kolumnie'], 'Lista chroni przed atakiem i wyciekiem, a id przed skakaniem wierszy.'),
  },
  grafiki: [
    { plik: 'q-param', pytania: [3, 13, 93, 99], svg: ['tabele', { title: 'Co można podać przez ?',
      alt: 'Przez znak zapytania można podać wartości w WHERE i LIMIT. Nazwy kolumn, tabel i słowa DESC trzeba wybrać z listy w kodzie.',
      tables: [{ name: 'miejsce w zapytaniu', cols: ['fragment', '?', 'jak bezpiecznie'], rows: [['WHERE cena <= …', 'tak', 'parametr'], ['LIMIT …', 'tak', 'parametr'], ['ORDER BY …', 'nie', 'lista w kodzie'], ['ASC / DESC', 'nie', 'boolean'], ['FROM …', 'nie', 'lista w kodzie']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no', '4,1': 'no' } }], note: 'Wartości przez parametr, nazwy z listy.' }] },
    { plik: 'q-wyciek', pytania: [16, 17, 82, 91], svg: ['tabele', { title: 'Kolejność odpowiada na pytania',
      alt: 'Atakujący podaje warunek w ORDER BY. Gdy jest prawdziwy, lista rośnie, gdy fałszywy, maleje. Tak odgaduje ukrytą wartość.',
      tables: [{ name: 'sklejony ORDER BY', cols: ['pytanie w CASE', 'lista', 'wniosek'], rows: [['hasło zaczyna się na a?', '4, 3, 2, 1', 'nie'], ['… na m?', '4, 3, 2, 1', 'nie'], ['… na z?', '1, 2, 3, 4', 'tak!']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'no' } }], note: 'Niczego nie usunięto, a sekret wyciekł.' }] },
    { plik: 'q-null', pytania: [6, 23, 24, 90], svg: ['tabele', { title: 'Gdzie trafi NULL?',
      alt: 'W PostgreSQL przy ASC puste są na końcu, przy DESC na początku. W H2 i MySQL odwrotnie. NULLS LAST ustala to jednoznacznie.',
      tables: [{ name: 'bez podania miejsca', cols: ['baza', 'ASC', 'DESC'], rows: [['PostgreSQL, Oracle', 'na końcu', 'na początku'], ['H2, MySQL, SQL Server', 'na początku', 'na końcu'], ['z NULLS LAST', 'na końcu', 'na końcu']], cell: { '0,2': 'no', '1,1': 'no', '2,1': 'ok', '2,2': 'ok' } }], note: 'MySQL i SQL Server nie znają NULLS LAST. Użyj CASE.' }] },
    { plik: 'q-tekst', pytania: [5, 10, 25, 26], svg: ['tabele', { title: 'Tekst sortuje się inaczej, niż myślisz',
      alt: 'Liczby jako tekst dają 10, 100, 2, 9. Polskie słowa po kodach znaków dają cis, lis, zebra, ćma, łoś.',
      tables: [{ name: 'rosnąco', cols: ['dane', 'porównanie znaków', 'dla ludzi'], rows: [['numery', '10, 100, 2, 9', '2, 9, 10, 100'], ['słowa', 'cis, lis, zebra, ćma, łoś', 'cis, ćma, lis, łoś, zebra'], ['wielkość liter', 'Zen, ala', 'ala, Zen']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'Liczby w kolumnie liczbowej, a słowa z polskim collation.' }] },
    { plik: 'q-indeks', pytania: [31, 33, 34, 97], svg: ['tabele', { title: 'Czy indeks (cena, id) pomoże?',
      alt: 'Pomoże dla obu kolumn rosnąco i obu malejąco. Dla mieszanych kierunków i dla funkcji na kolumnie nie wystarczy.',
      tables: [{ name: 'ORDER BY', cols: ['sortowanie', 'pomoże?', 'uwaga'], rows: [['cena, id', 'tak', 'czyta od początku'], ['cena DESC, id DESC', 'tak', 'czyta od końca'], ['cena DESC, id', 'częściowo', 'mieszane kierunki'], ['LOWER(nazwa), id', 'nie', 'potrzebny indeks na LOWER']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'host', '3,1': 'no' } }], note: 'Najprościej sortować wszystkie kolumny w tę samą stronę.' }] },
  ],
};
