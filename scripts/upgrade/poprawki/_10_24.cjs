// 10/24 Filtry opcjonalne: klasa Where, brak i pusty tekst, lista IN, LIKE z % od klienta, daty bez konca dnia, NULL, OR w nawiasach, EXISTS, plan, warunek obowiazkowy
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const BASE = `static class Where { // warunek i jego wartość dodawane razem
    final List<String> parts = new ArrayList<>();
    final List<Object> values = new ArrayList<>();

    Where and(String sql, Object value) { // null = klient nie wybrał tego filtra
        if (value != null) {
            parts.add(sql);
            values.add(value);
        }
        return this;
    }

    Where in(String column, List<?> wanted) {
        if (wanted == null) return this; // brak filtra
        if (wanted.isEmpty()) parts.add("1 = 0"); // pusta lista: nic nie pasuje
        else parts.add(column + " IN (" + String.join(", ", Collections.nCopies(wanted.size(), "?")) + ")");
        values.addAll(wanted);
        return this;
    }

    String sql() {
        return parts.isEmpty() ? "" : " WHERE " + String.join(" AND ", parts);
    }
}

record Filter(String status, LocalDate from, LocalDate to, Integer min, Integer max) {
    static Filter none() {
        return new Filter(null, null, null, null, null);
    }

    Filter withStatus(String value) {
        return new Filter(value, from, to, min, max);
    }

    Filter withDays(LocalDate first, LocalDate last) {
        return new Filter(status, first, last, min, max);
    }

    Filter withAmount(Integer least, Integer most) {
        return new Filter(status, from, to, least, most);
    }

    Where where() { // nazwy kolumn są na stałe, zmienia się tylko liczba warunków
        return new Where().and("status = ?", status)
                .and("dzien >= ?", from).and("dzien <= ?", to)
                .and("kwota >= ?", min).and("kwota <= ?", max);
    }
}

static List<Integer> ids(Connection connection, Where where) {
    return query(connection, "SELECT id FROM zamowienia" + where.sql() + " ORDER BY id", row -> row.getInt(1), where.values.toArray());
}

static List<Integer> search(Connection connection, Filter filter) {
    return ids(connection, filter.where());
}

static Connection open() throws SQLException {
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
    run(connection, "CREATE TABLE zamowienia (id INT PRIMARY KEY, klient VARCHAR(20), status VARCHAR(10), dzien DATE, kwota INT)");
    run(connection, "INSERT INTO zamowienia VALUES (1, 'Ala', 'NOWE', '2026-01-10', 50), (2, 'Olek', 'OPLACONE', '2026-01-20', 120), (3, 'Ala', 'OPLACONE', '2026-02-05', 300), (4, 'Ewa', 'ANULOWANE', '2026-02-15', 80), (5, 'Olek', 'NOWE', '2026-03-01', 450), (6, NULL, 'OPLACONE', '2026-03-10', 200)");
    return connection;
}

`;
const B = QUERY + BASE;
const T = ['java.time.LocalDate', 'java.util.Collections'];
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...(klocki.includes('Where') ? T : []), ...importy]);
const LIKE = `static String literal(String text) { // znaki % i _ od klienta mają być zwykłym tekstem
    return text.replace("!", "!!").replace("%", "!%").replace("_", "!_");
}

`;
const orders = [tab('zamowienia', 'id INT, klient VARCHAR(20), status VARCHAR(10), kwota INT', [[1, 'Ala', 'NOWE', 50], [2, 'Olek', 'OPLACONE', 120], [3, 'Ala', 'OPLACONE', 300], [4, null, 'NOWE', 80]])];
const list = sql => `ResultSet row = connection.createStatement().executeQuery("${sql}");
List<Integer> ids = new ArrayList<>();
while (row.next()) ids.add(row.getInt(1));
System.out.println(ids);`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Formularz wyszukiwania ma status, daty, kwoty i klienta. Człowiek wypełnia dwa pola z sześciu. Zbudujesz zapytanie, które ma tylko potrzebne warunki, i poznasz pułapki dat, list, znaku `%` oraz `NULL`.' },
    { naglowek: 'Dynamiczne filtrowanie: opcjonalne kryteria w WHERE', nowyNaglowek: 'Zmienia się liczba warunków', tekst: 'Sześć pól, z których każde może być puste, daje 64 kombinacje. Nikt nie napisze 64 zapytań. Program składa `WHERE` z gotowych kawałków, takich jak `status = ?`.\n\nTekst kawałków jest zawsze z twojego kodu. Wartości klienta idą osobno, przez `?`.' },
    { naglowek: 'Formularz wyszukiwania jak filtr kawy', nowyNaglowek: 'Jak zamówienie pizzy', tekst: 'Na bloczku kelner zapisuje tylko to, o co prosisz: „bez cebuli”, „duża”. Puste pola nic nie znaczą. Nikt nie przynosi pizzy „z niczym”, bo pole sosu zostało puste. Brak filtra to „wszystko jedno”, a nie „szukaj pustego”.' },
    { naglowek: 'Dwie odrzucone strategie i wybrane podejście', nowyNaglowek: 'Kawałek i wartość w parze', tekst: 'Dodawaj zawsze jedno i drugie naraz. Kolejność sama się wtedy zgadza:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Status = NOWE, kwota od 100, reszta pusta',
      alt: 'Z pięciu pól formularza wypełnione są dwa. Do zapytania trafiają dwa kawałki SQL i dwie wartości w tej samej kolejności.',
      tables: [{ name: 'formularz', cols: ['pole', 'od klienta', 'kawałek SQL', 'wartość'], rows: [['status', 'NOWE', 'status = ?', 'NOWE'], ['data od', '—', '—', '—'], ['kwota od', '100', 'kwota >= ?', '100'], ['kwota do', '—', '—', '—']], cell: { '0,2': 'ok', '0,3': 'net', '2,2': 'ok', '2,3': 'net' } }], note: 'WHERE status = ? AND kwota >= ?   wartości: [NOWE, 100]' }] } },
    { naglowek: 'WHERE 1 = 1 jako punkt startowy', nowyNaglowek: 'Praktyka: mała klasa Where', tekst: 'Zbiera kawałki i wartości. Gdy nie ma żadnego, nie pisze słowa `WHERE`:', kod: `class Where {
    final List<String> parts = new ArrayList<>();
    final List<Object> values = new ArrayList<>();

    Where and(String sql, Object value) {
        if (value != null) { parts.add(sql); values.add(value); }
        return this;
    }

    String sql() {
        return parts.isEmpty() ? "" : " WHERE " + String.join(" AND ", parts);
    }
}` },
    { naglowek: 'Równoległe budowanie SQL i parametrów', nowyNaglowek: 'Praktyka: użycie', tekst: 'Ten sam obiekt służy do listy i do liczenia, więc oba zapytania zawsze się zgadzają:', kod: `Where where = new Where()
        .and("status = ?", filter.status())
        .and("kwota >= ?", filter.min())
        .and("dzien >= ?", filter.from());

query(connection, "SELECT id FROM zamowienia" + where.sql() + " ORDER BY id", mapper, where.values.toArray());
number(connection, "SELECT COUNT(*) FROM zamowienia" + where.sql(), where.values.toArray());` },
    { naglowek: 'Jak zbudować i wykonać dynamiczne zapytanie', nowyNaglowek: 'Praktyka: lista wartości', tekst: 'Dla trzech statusów potrzebne są trzy znaki zapytania:', kod: `if (statuses.isEmpty()) parts.add("1 = 0");       // nic nie zaznaczono: brak wyników
else parts.add("status IN (" + String.join(", ", Collections.nCopies(statuses.size(), "?")) + ")");
values.addAll(statuses);

// PostgreSQL: jeden parametr na całą listę
// WHERE status = ANY(?)     statement.setArray(1, connection.createArrayOf("text", array))` },
    { naglowek: 'setObject() dla parametrów o mieszanych typach', nowyNaglowek: 'Pułapki wartości', tekst: 'Zapytanie działa, ale wynik jest zły:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Niewinne filtry, złe wyniki',
      alt: 'Data do 31 stycznia przy kolumnie z godziną gubi prawie cały ostatni dzień. Znak procent od klienta pasuje do wszystkiego. Różny od pomija NULL. Pusty tekst nic nie znajduje.',
      tables: [{ name: 'filtr', cols: ['kawałek', 'kłopot', 'lepiej'], rows: [["czas <= '2026-01-31'", 'gubi 31 stycznia', "czas < '2026-02-01'"], ["LIKE '%' || ? || '%'", '„%” pasuje do wszystkiego', 'ESCAPE'], ["klient <> 'Ala'", 'gubi wiersze z NULL', 'IS DISTINCT FROM'], ["status = ''", 'nic nie znajdzie', 'puste → brak filtra']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }], note: 'Żaden z tych błędów nie zgłosi wyjątku.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Filtry w sklepie i w panelu: `?status=NOWE&od=2026-01-01`.\n- Spring Data: `Specification` oraz `Example`.\n- Hibernate: Criteria API; Querydsl i jOOQ: warunki jako obiekty w Javie.\n- MyBatis: znaczniki `<if>` i `<where>`.\n- Rekrutacja: „jak zbudujesz wyszukiwarkę z opcjonalnymi polami?”.' },
    { naglowek: 'Pułapka: mylenie dynamicznej struktury z dynamicznymi wartościami', nowyNaglowek: 'Pułapki budowania', tekst: '- `OR` bez nawiasów: `a AND b OR c` znaczy `(a AND b) OR c`.\n- Warunek „tylko moje zamówienia” dodany jako opcjonalny. Gdy przyjdzie `null`, klient zobaczy cudze.\n- `UPDATE` i `DELETE` z opcjonalnym `WHERE`: bez filtrów zmienią całą tabelę.\n- `JOIN` dodany dla filtra powiela wiersze. Użyj `EXISTS`.\n- Nieznany parametr w adresie, np. `?statsu=NOWE`, pominięty po cichu.' },
    { naglowek: 'Wartość filtra wklejona przez konkatenację', nowyNaglowek: 'Źle: wartość w tekście', tekst: 'Warunek jest opcjonalny, więc ktoś skleił także wartość:', kod: `if (status != null) sql += " AND status = '" + status + "'";

// status = x' OR '1'='1      → wszystkie zamówienia wszystkich klientów` },
    { naglowek: 'Poprawka: wartość zawsze przez placeholder ?', nowyNaglowek: 'Dobrze: kawałek stały, wartość osobno', tekst: 'Warunek obowiązkowy nie przechodzi przez sprawdzenie „czy null”:', kod: `Where where = new Where();
where.parts.add("klient_id = ?");
where.values.add(Objects.requireNonNull(loggedIn.id()));   // zawsze, bez wyjątków
where.and("status = ?", status);                            // opcjonalnie` },
    { naglowek: 'Kiedy warto budować WHERE dynamicznie', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Jeden lub dwa warianty: osobne, zwykłe zapytania.\n- Kilka opcjonalnych pól: mała klasa `Where`.\n- Dziesiątki filtrów i złączeń: jOOQ, Querydsl lub `Specification`.\n- Szukanie po słowach w opisach: wyszukiwanie pełnotekstowe, a nie `LIKE`.\n- Sztuczka `(? IS NULL OR status = ?)`: krótka, ale baza może wtedy pominąć indeks.' },
    { naglowek: 'Podsumowanie', tekst: 'Dodawaj kawałek SQL i wartość zawsze razem. Brak filtra to nie pusta wartość. Uważaj na koniec dnia, znak `%`, `NULL` i nawiasy przy `OR`. Warunek bezpieczeństwa nigdy nie jest opcjonalny.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wyszukaj zamówienia ze statusem NOWE, a potem bez żadnego filtra.', hint: 'Filter.none().', solution: X(`try (Connection connection = open()) {
    System.out.println(search(connection, Filter.none().withStatus("NOWE")));
    System.out.println(search(connection, Filter.none())); // wszystkie
}`) },
    2: { prompt: 'Wypisz tekst SQL i wartości dla trzech różnych zestawów filtrów.', hint: 'where.sql() i where.values.', solution: X(`for (Filter filter : List.of(Filter.none(), Filter.none().withStatus("NOWE"), Filter.none().withStatus("NOWE").withAmount(100, null))) {
    Where where = filter.where();
    System.out.println("[" + where.sql() + "] " + where.values);
}`) },
    3: { prompt: 'Szukaj po dacie: od 1 lutego, do 31 stycznia i w samym lutym.', hint: 'Jedna granica może być null.', solution: X(`try (Connection connection = open()) {
    System.out.println("od lutego: " + search(connection, Filter.none().withDays(LocalDate.of(2026, 2, 1), null)));
    System.out.println("do stycznia: " + search(connection, Filter.none().withDays(null, LocalDate.of(2026, 1, 31))));
    System.out.println("luty: " + search(connection, Filter.none().withDays(LocalDate.of(2026, 2, 1), LocalDate.of(2026, 2, 28))));
}`) },
    4: { prompt: 'Połącz status i przedział kwoty.', hint: 'Warunki łączy AND.', solution: X(`try (Connection connection = open()) {
    System.out.println(search(connection, Filter.none().withStatus("OPLACONE").withAmount(150, 250))); // [6]
}`) },
    5: { prompt: 'Sprawdź, że próba wstrzyknięcia w statusie nic nie znajduje.', hint: 'Wartość idzie przez ?.', solution: X(`try (Connection connection = open()) {
    System.out.println("wyników: " + search(connection, Filter.none().withStatus("x' OR '1'='1")).size());
}`) },
    6: { prompt: 'Zamień puste pola formularza na brak filtra.', hint: 'isBlank() → null.', solution: X(`try (Connection connection = open()) {
    for (String raw : new String[]{"", "   ", " NOWE ", null}) {
        String status = raw == null || raw.isBlank() ? null : raw.strip();
        System.out.println("[" + raw + "] → " + search(connection, Filter.none().withStatus(status)).size());
    }
    System.out.println("bez zamiany: " + search(connection, Filter.none().withStatus("")).size()); // 0, szukał pustego statusu
}`) },
    7: { prompt: 'Szukaj po kilku statusach. Sprawdź też brak listy i pustą listę.', hint: 'Metoda in z klasy Where.', solution: X(`try (Connection connection = open()) {
    System.out.println("dwa: " + ids(connection, new Where().in("status", List.of("NOWE", "ANULOWANE"))));
    System.out.println("brak listy: " + ids(connection, new Where().in("status", null)).size());
    System.out.println("pusta lista: " + ids(connection, new Where().in("status", List.of())).size());
}`) },
    8: { prompt: 'Podaj całą listę jednym parametrem.', hint: '= ANY(?) i createArrayOf.', solution: X(`try (Connection connection = open(); PreparedStatement select = connection.prepareStatement("SELECT id FROM zamowienia WHERE id = ANY(?) ORDER BY id")) {
    select.setArray(1, connection.createArrayOf("INTEGER", new Object[]{2, 5, 99}));
    ResultSet row = select.executeQuery();
    while (row.next()) System.out.println("zamówienie " + row.getInt(1)); // tekst SQL jest ten sam dla każdej długości listy
}`) },
    9: { prompt: 'Szukaj klienta po fragmencie nazwy, bez zwracania uwagi na wielkość liter.', hint: 'LOWER po obu stronach.', solution: X(`try (Connection connection = open()) {
    for (String text : List.of("al", "OLE", "x"))
        System.out.println(text + ": " + ids(connection, new Where().and("LOWER(klient) LIKE '%' || LOWER(?) || '%'", text)));
}`) },
    10: { prompt: 'Klient wpisuje „%” albo „_”. Zrób z nich zwykłe znaki.', hint: "ESCAPE '!'.", solution: X(`try (Connection connection = open()) {
    run(connection, "INSERT INTO zamowienia (id, klient) VALUES (7, 'Rabat 50%')");
    System.out.println("bez ochrony: " + ids(connection, new Where().and("klient LIKE '%' || ? || '%'", "%")).size()); // każdy klient
    System.out.println("z ochroną: " + ids(connection, new Where().and("klient LIKE '%' || ? || '%' ESCAPE '!'", literal("%"))));
}`, B + LIKE) },
    11: { prompt: 'Policz wyniki tym samym warunkiem co lista.', hint: 'Jeden obiekt Where, dwa zapytania.', solution: X(`try (Connection connection = open()) {
    Where where = Filter.none().withStatus("OPLACONE").where();
    List<Integer> page = query(connection, "SELECT id FROM zamowienia" + where.sql() + " ORDER BY id LIMIT 2", row -> row.getInt(1), where.values.toArray());
    System.out.println(page + " z " + number(connection, "SELECT COUNT(*) FROM zamowienia" + where.sql(), where.values.toArray()));
}`) },
    12: { prompt: 'Dodaj stronę: LIMIT i OFFSET po wartościach filtrów.', hint: 'Nowa lista: wartości filtrów, rozmiar, przesunięcie.', solution: X(`try (Connection connection = open()) {
    Where where = Filter.none().withAmount(60, null).where();
    for (int page = 1; page <= 3; page++) {
        List<Object> values = new ArrayList<>(where.values); // kopia, żeby nie zepsuć filtra
        values.add(2);
        values.add((page - 1) * 2);
        System.out.println(page + ": " + query(connection, "SELECT id FROM zamowienia" + where.sql() + " ORDER BY id LIMIT ? OFFSET ?", row -> row.getInt(1), values.toArray()));
    }
}`) },
    13: { prompt: 'Pokaż błąd ostatniego dnia: kolumna z godziną i filtr „do 31 stycznia”.', hint: 'Mniejsze niż początek następnego dnia.', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE TABLE wejscia (czas TIMESTAMP)");
    run(connection, "INSERT INTO wejscia VALUES ('2026-01-30 09:00:00'), ('2026-01-31 00:00:00'), ('2026-01-31 15:30:00')");
    LocalDate last = LocalDate.of(2026, 1, 31);
    System.out.println("źle: " + number(connection, "SELECT COUNT(*) FROM wejscia WHERE czas <= ?", last.atStartOfDay()));
    System.out.println("dobrze: " + number(connection, "SELECT COUNT(*) FROM wejscia WHERE czas < ?", last.plusDays(1).atStartOfDay()));
}`) },
    14: { prompt: 'Odrzuć odwrócone zakresy dat i kwot z jasnym zdaniem.', hint: 'Sprawdź tylko wtedy, gdy obie granice są podane.', solution: X(`List<Filter> filters = List.of(Filter.none().withAmount(500, 100), Filter.none().withDays(LocalDate.of(2026, 3, 1), LocalDate.of(2026, 1, 1)), Filter.none().withAmount(500, null));
for (Filter filter : filters) System.out.println(problems(filter));`, B + `static List<String> problems(Filter filter) {
    List<String> found = new ArrayList<>();
    if (filter.min() != null && filter.max() != null && filter.min() > filter.max()) found.add("kwota od jest większa niż kwota do");
    if (filter.from() != null && filter.to() != null && filter.from().isAfter(filter.to())) found.add("data od jest późniejsza niż data do");
    return found;
}

`) },
    15: { prompt: 'Szukaj zamówień bez klienta, z klientem i wszystkich.', hint: 'Boolean ma trzy stany: true, false, null.', solution: X(`try (Connection connection = open()) {
    for (Boolean hasClient : new Boolean[]{true, false, null}) {
        Where where = new Where();
        if (hasClient != null) where.parts.add(hasClient ? "klient IS NOT NULL" : "klient IS NULL"); // bez wartości
        System.out.println(hasClient + ": " + ids(connection, where));
    }
}`) },
    16: { prompt: 'Filtr „inny niż Ala”: pokaż zagubiony wiersz z NULL i napraw.', hint: 'IS DISTINCT FROM.', solution: X(`try (Connection connection = open()) {
    System.out.println("<>: " + ids(connection, new Where().and("klient <> ?", "Ala"))); // brak szóstki
    System.out.println("IS DISTINCT FROM: " + ids(connection, new Where().and("klient IS DISTINCT FROM ?", "Ala")));
}`) },
    17: { prompt: 'Jedno pole wyszukiwania dla klienta i statusu. Połącz je z filtrem kwoty.', hint: 'OR w nawiasach, wartość dwa razy.', solution: X(`try (Connection connection = open()) {
    Where good = new Where().and("kwota >= ?", 100);
    good.parts.add("(klient LIKE ? OR status LIKE ?)");
    good.values.addAll(List.of("Ol%", "NOW%"));
    System.out.println("w nawiasach: " + ids(connection, good));
    Where bad = new Where().and("kwota >= ?", 100);
    bad.parts.add("klient LIKE ? OR status LIKE ?");
    bad.values.addAll(List.of("Ol%", "NOW%"));
    System.out.println("bez nawiasów: " + ids(connection, bad)); // wpadło zamówienie za 50
}`) },
    18: { prompt: 'Szukaj po kilku słowach: każde musi pasować.', hint: 'Jeden warunek LIKE na słowo.', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE TABLE towary (nazwa VARCHAR(40))");
    run(connection, "INSERT INTO towary VALUES ('czerwony kubek duży'), ('kubek niebieski'), ('czerwony talerz')");
    Where where = new Where();
    for (String word : " kubek  czerwony ".strip().split("\\\\s+")) where.and("nazwa LIKE '%' || ? || '%'", word);
    System.out.println(query(connection, "SELECT nazwa FROM towary" + where.sql(), row -> row.getString(1), where.values.toArray()));
}`) },
    19: { prompt: 'Filtr po pozycjach: JOIN powiela zamówienia, EXISTS nie.', hint: 'EXISTS (SELECT 1 …).', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(10))");
    run(connection, "INSERT INTO pozycje VALUES (1, 'kubek'), (1, 'kubek'), (3, 'kubek'), (3, 'lampa')");
    System.out.println("JOIN: " + query(connection, "SELECT z.id FROM zamowienia z JOIN pozycje p ON p.zamowienie = z.id WHERE p.towar = ? ORDER BY z.id", row -> row.getInt(1), "kubek"));
    System.out.println("EXISTS: " + ids(connection, new Where().and("EXISTS (SELECT 1 FROM pozycje p WHERE p.zamowienie = zamowienia.id AND p.towar = ?)", "kubek")));
}`) },
    20: { prompt: 'Dodaj warunek obowiązkowy: klient widzi tylko swoje. Brak klienta ma być błędem.', hint: 'Objects.requireNonNull.', solution: X(`try (Connection connection = open()) {
    System.out.println(ids(connection, mine("Ala").and("status = ?", "NOWE")));
    System.out.println(ids(connection, mine("Ala").and("status = ?", null)));
    try {
        mine(null);
    } catch (NullPointerException e) {
        System.out.println("stop: " + e.getMessage()); // zamiast pokazać wszystko
    }
}`, B + `static Where mine(String loggedIn) {
    return new Where().and("klient = ?", Objects.requireNonNull(loggedIn, "brak zalogowanego klienta"));
}

`, ['java.util.Objects']) },
    21: { prompt: 'Zabezpiecz masowe usuwanie: bez filtra odmów.', hint: 'parts.isEmpty().', solution: X(`try (Connection connection = open()) {
    for (Filter filter : List.of(Filter.none().withStatus("ANULOWANE"), Filter.none())) {
        Where where = filter.where();
        if (where.parts.isEmpty()) {
            System.out.println("odmowa: podaj choć jeden filtr");
            continue;
        }
        System.out.println("usunięto " + run(connection, "DELETE FROM zamowienia" + where.sql(), where.values.toArray()));
    }
    System.out.println("zostało " + number(connection, "SELECT COUNT(*) FROM zamowienia"));
}`) },
    22: { prompt: 'Porównaj plan: warunek dodany dynamicznie i sztuczka (? IS NULL OR status = ?).', hint: 'EXPLAIN i nazwa indeksu.', solution: X(`try (Connection connection = open()) {
    run(connection, "CREATE INDEX i_status ON zamowienia (status)");
    System.out.println("dynamicznie: " + plan(connection, "status = ?", "NOWE"));
    System.out.println("sztuczka: " + plan(connection, "(CAST(? AS VARCHAR) IS NULL OR status = ?)", "NOWE", "NOWE"));
}`, B + `static String plan(Connection connection, String where, Object... values) {
    String text = query(connection, "EXPLAIN SELECT kwota FROM zamowienia WHERE " + where, row -> row.getString(1), values).getFirst();
    return text.contains("I_STATUS: ") ? "szuka w indeksie" : "czyta wszystkie wiersze"; // po dwukropku H2 podaje szukany warunek
}

`) },
    23: { prompt: 'Przeczytaj filtry z mapy parametrów adresu. Zgłoś nieznany parametr i złą datę.', hint: 'Najpierw sprawdź nazwy, potem typy.', solution: X(`for (Map<String, String> query : List.of(Map.of("status", "NOWE", "od", "2026-01-01"), Map.of("statsu", "NOWE"), Map.of("od", "31.01.2026"))) {
    try {
        System.out.println("200 " + read(query));
    } catch (IllegalArgumentException e) {
        System.out.println("400 " + e.getMessage());
    }
}`, B + `static Filter read(Map<String, String> query) {
    for (String name : query.keySet())
        if (!List.of("status", "od", "do").contains(name)) throw new IllegalArgumentException("nieznany filtr: " + name);
    return Filter.none().withStatus(query.get("status")).withDays(day(query.get("od")), day(query.get("do")));
}

static LocalDate day(String text) {
    try {
        return text == null ? null : LocalDate.parse(text);
    } catch (DateTimeParseException e) {
        throw new IllegalArgumentException("data ma mieć postać 2026-01-31");
    }
}

`, ['java.time.format.DateTimeParseException']) },
    24: { prompt: 'Pokaż skutek złej kolejności wartości i sprawdź liczbę znaków zapytania.', hint: 'Kwoty zamienione miejscami.', solution: X(`try (Connection connection = open()) {
    String sql = "SELECT id FROM zamowienia WHERE kwota >= ? AND kwota <= ? ORDER BY id";
    System.out.println("dobrze: " + query(connection, sql, row -> row.getInt(1), 100, 300));
    System.out.println("zamienione: " + query(connection, sql, row -> row.getInt(1), 300, 100)); // [] i żadnego błędu
    Where where = Filter.none().withStatus("NOWE").withAmount(1, 2).where();
    System.out.println("znaków ? " + where.sql().chars().filter(c -> c == '?').count() + ", wartości " + where.values.size());
}`) },
    25: { prompt: 'Policz wyniki dla każdego statusu przy filtrach formularza, jak na liście w sklepie.', hint: 'GROUP BY status, bez samego filtra statusu.', solution: X(`try (Connection connection = open()) {
    Filter filter = Filter.none().withStatus("NOWE").withAmount(100, null);
    Where others = filter.withStatus(null).where(); // inaczej zostałby tylko jeden status
    System.out.println(query(connection, "SELECT status, COUNT(*) FROM zamowienia" + others.sql() + " GROUP BY status ORDER BY status", row -> row.getString(1) + ": " + row.getInt(2), others.values.toArray()));
}`) },
    26: { prompt: 'Wynik wyszukiwania zapisz jako CSV. Zabezpiecz przecinek i cudzysłów.', hint: 'Cudzysłów podwaja się.', solution: X(`try (Connection connection = open()) {
    run(connection, "UPDATE zamowienia SET klient = 'Bar \\"U Oli\\", Łódź' WHERE id = 2");
    Where where = Filter.none().withStatus("OPLACONE").where();
    System.out.println("id,klient,kwota");
    query(connection, "SELECT id, klient, kwota FROM zamowienia" + where.sql() + " ORDER BY id",
            row -> row.getInt(1) + "," + csv(row.getString(2)) + "," + row.getInt(3), where.values.toArray()).forEach(System.out::println);
}`, B + `static String csv(String text) {
    if (text == null) return "";
    return text.matches("(?s).*[,\\"\\\\n].*") ? '"' + text.replace("\\"", "\\"\\"") + '"' : text;
}

`) },
    27: { prompt: 'Zapisz do logu, jakich filtrów użyto, bez wartości prywatnych.', hint: 'Nazwy kawałków zamiast wartości.', solution: X(`Where where = new Where().and("klient = ?", "Ala Nowak").and("kwota >= ?", 100);
System.out.println("szukanie: " + where.parts + ", wartości " + where.values.size()); // bez nazwiska`) },
    28: { prompt: 'Podziel listę 2500 numerów na porcje po 1000 i zbierz wyniki.', hint: 'subList.', solution: X(`try (Connection connection = open()) {
    List<Integer> wanted = IntStream.rangeClosed(1, 2500).boxed().toList(), found = new ArrayList<>();
    int queries = 0;
    for (int start = 0; start < wanted.size(); start += 1000) {
        found.addAll(ids(connection, new Where().in("id", wanted.subList(start, Math.min(start + 1000, wanted.size())))));
        queries++;
    }
    System.out.println("zapytań " + queries + ", znaleziono " + found);
}`, B, ['java.util.stream.IntStream']) },
    29: { prompt: 'Sprawdź wszystkie 32 kombinacje pięciu filtrów. Porównaj SQL z filtrowaniem w Javie.', hint: 'Bity liczby od 0 do 31 włączają filtry.', solution: X(`record Order(int id, String status, LocalDate day, int amount) {
}
try (Connection connection = open()) {
    List<Order> all = query(connection, "SELECT id, status, dzien, kwota FROM zamowienia ORDER BY id",
            row -> new Order(row.getInt(1), row.getString(2), row.getObject(3, LocalDate.class), row.getInt(4)));
    int ok = 0;
    for (int bits = 0; bits < 32; bits++) {
        Filter f = new Filter((bits & 1) != 0 ? "OPLACONE" : null, (bits & 2) != 0 ? LocalDate.of(2026, 1, 20) : null, (bits & 4) != 0 ? LocalDate.of(2026, 3, 1) : null,
                (bits & 8) != 0 ? 80 : null, (bits & 16) != 0 ? 300 : null);
        List<Integer> expected = all.stream().filter(o -> f.status() == null || o.status().equals(f.status()))
                .filter(o -> f.from() == null || !o.day().isBefore(f.from())).filter(o -> f.to() == null || !o.day().isAfter(f.to()))
                .filter(o -> f.min() == null || o.amount() >= f.min()).filter(o -> f.max() == null || o.amount() <= f.max()).map(Order::id).toList();
        if (expected.equals(search(connection, f))) ok++;
    }
    System.out.println("zgodnych " + ok + " z 32");
}`) },
    30: { prompt: 'Złóż wyszukiwarkę dla API: obowiązkowy klient, opcjonalne filtry, lista statusów, sortowanie z listy, strona i liczba wyników.', hint: 'Połącz zadania 7, 11, 12 i 20.', solution: X(`try (Connection connection = open()) {
    System.out.println(find(connection, "Olek", null, null, "kwota", 1));
    System.out.println(find(connection, "Olek", List.of("NOWE"), 100, "kwota", 1));
    System.out.println(find(connection, "Ala", List.of(), null, "dzien", 1));
    try {
        find(connection, "Ala", null, null, "haslo", 1);
    } catch (IllegalArgumentException e) {
        System.out.println("400 " + e.getMessage());
    }
}`, B + `record Result(List<Integer> ids, long total) {
}

static Result find(Connection connection, String loggedIn, List<String> statuses, Integer min, String sort, int page) {
    String order = switch (sort) { // nazwa kolumny z listy, a nie od klienta
        case "kwota" -> "kwota DESC, id";
        case "dzien" -> "dzien, id";
        default -> throw new IllegalArgumentException("sortuj po: kwota, dzien");
    };
    Where where = new Where().and("klient = ?", Objects.requireNonNull(loggedIn)).in("status", statuses).and("kwota >= ?", min);
    long total = number(connection, "SELECT COUNT(*) FROM zamowienia" + where.sql(), where.values.toArray());
    List<Object> values = new ArrayList<>(where.values);
    values.addAll(List.of(10, (page - 1) * 10));
    return new Result(query(connection, "SELECT id FROM zamowienia" + where.sql() + " ORDER BY " + order + " LIMIT ? OFFSET ?", row -> row.getInt(1), values.toArray()), total);
}

`, ['java.util.Objects']) },
  },
  quiz: {
    1: J('B', 'Dwa filtry połączone AND. Co wypisze:', ['[2, 3, 4]', '[3]', '[2, 3]', '[]'], 'Opłacone są 2 i 3, ale tylko trzecie kosztuje co najmniej 200.', list("SELECT id FROM zamowienia WHERE status = 'OPLACONE' AND kwota >= 200 ORDER BY id"), orders),
    2: J('D', 'OR bez nawiasów. Co wypisze:', ['[3]', '[2, 3]', '[]', '[1, 3]'], 'AND wiąże mocniej: (kwota >= 100 AND klient = Ala) OR status = NOWE i klient Ala. Zamówienie 1 za 50 weszło, choć kwota miała być od 100.', list("SELECT id FROM zamowienia WHERE kwota >= 100 AND klient = 'Ala' OR status = 'NOWE' AND klient = 'Ala' ORDER BY id"), orders),
    3: J('A', 'Inny niż Ala. Co wypisze:', ['[2]', '[2, 4]', '[1, 3]', '[4]'], 'Porównanie z NULL nie daje prawdy, więc zamówienie 4 bez klienta wypadło.', list("SELECT id FROM zamowienia WHERE klient <> 'Ala' ORDER BY id"), orders),
    4: J('C', 'IS DISTINCT FROM. Co wypisze:', ['[2]', '[1, 3]', '[2, 4]', '[4]'], 'Ten zapis traktuje NULL jak zwykłą, inną wartość, więc 4 zostaje.', list("SELECT id FROM zamowienia WHERE klient IS DISTINCT FROM 'Ala' ORDER BY id"), orders),
    5: J('B', 'Lista kawałków jest pusta. Co wypisze:', ['WHERE', 'SELECT 1', 'SELECT 1 WHERE', 'null'], 'Bez kawałków nie wolno pisać WHERE, bo zapytanie miałoby błąd składni.', `List<String> parts = new ArrayList<>();
System.out.println("SELECT 1" + (parts.isEmpty() ? "" : " WHERE " + String.join(" AND ", parts)));`),
    6: J('D', 'Znaki zapytania dla trzech wartości. Co wypisze:', ['???', '?, ?, ?, ', '[?, ?, ?]', '?, ?, ?'], 'nCopies tworzy trzy znaki, a join wstawia przecinki tylko między nie.', `System.out.println(String.join(", ", java.util.Collections.nCopies(3, "?")));`),
    7: J('A', 'Klient wpisał znak procent. Co wypisze:', ['3', '0', '1', '4'], 'Wzór to %%%, więc pasuje każdy klient poza NULL. Znak trzeba poprzedzić znakiem ucieczki i dodać ESCAPE.', `PreparedStatement select = connection.prepareStatement("SELECT COUNT(*) FROM zamowienia WHERE klient LIKE '%' || ? || '%'");
select.setString(1, "%");
ResultSet row = select.executeQuery();
row.next();
System.out.println(row.getInt(1));`, orders),
    8: J('C', 'Pusty tekst jako filtr. Co wypisze:', ['4', '1', '0', 'null'], 'Program szuka statusu równego pustemu tekstowi. Puste pole trzeba wcześniej zamienić na brak filtra.', `String status = "";
String sql = "SELECT COUNT(*) FROM zamowienia" + (status != null ? " WHERE status = ?" : "");
PreparedStatement select = connection.prepareStatement(sql);
if (status != null) select.setString(1, status);
ResultSet row = select.executeQuery();
row.next();
System.out.println(row.getInt(1));`, orders),
    9: J('B', 'Kolumna z godziną i „do 31 stycznia”. Co wypisze:', ['3', '1', '2', '0'], 'Sama data oznacza północ. Wejście o 15:30 jest późniejsze, więc wypadło. Użyj: czas < 1 lutego.', `ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM wejscia WHERE czas <= DATE '2026-01-31'");
row.next();
System.out.println(row.getInt(1));`, [tab('wejscia', 'czas TIMESTAMP', [['2026-01-30 09:00:00'], ['2026-01-31 15:30:00'], ['2026-02-01 08:00:00']])]),
    10: J('D', 'NOT IN z NULL na liście. Co wypisze:', ['[2]', '[2, 4]', '[1, 2, 3]', '[]'], 'Warunek zawiera „klient <> NULL”, a to nigdy nie jest prawdą. Usuń NULL z listy albo użyj NOT EXISTS.', list("SELECT id FROM zamowienia WHERE klient NOT IN ('Ala', NULL) ORDER BY id"), orders),
    11: J('A', 'Filtr przez JOIN. Co wypisze:', ['[1, 1, 3]', '[1, 3]', '[1]', '[3, 1]'], 'Zamówienie 1 ma dwie pasujące pozycje, więc pojawia się dwa razy. EXISTS oddałby je raz.', list("SELECT z.id FROM zamowienia z JOIN pozycje p ON p.zamowienie = z.id WHERE p.towar = 'kubek' ORDER BY z.id"), [...orders, tab('pozycje', 'zamowienie INT, towar VARCHAR(10)', [[1, 'kubek'], [1, 'kubek'], [3, 'kubek'], [3, 'lampa']])]),
    12: J('C', 'Dwa znaki zapytania, jedna wartość. Co się stanie?', ['Drugi filtr zostanie pominięty', 'Pusty wynik bez błędu', 'Wyjątek SQLException', 'Druga wartość będzie zerem'], 'Każdy znak zapytania musi dostać wartość. H2 zgłasza kod 90012. Dlatego dodawaj kawałek i wartość razem.', `PreparedStatement select = connection.prepareStatement("SELECT id FROM zamowienia WHERE status = ? AND kwota >= ?");
select.setString(1, "NOWE");
select.executeQuery();`, orders, { ocz: 'BLAD 90012' }),
    13: Q('B', 'Co oznacza null w filtrze status?', ['Szukaj zamówień, w których status jest pusty', 'Klient nie wybrał tego filtra, więc warunku nie ma', 'Szukaj statusu o nazwie „null”', 'Błąd, który trzeba od razu zgłosić klientowi'], 'Szukanie pustych wartości to osobna prośba i potrzebuje osobnego pola, np. „bez klienta”.'),
    14: Q('D', 'Dlaczego kawałek SQL i wartość dodajesz w jednej metodzie?', ['Bo Java wymaga dwóch argumentów w każdej metodzie', 'Bo baza dostaje wtedy mniej danych przez sieć', 'Bo inaczej zapytanie byłoby wolniejsze o połowę', 'Żeby kolejność i liczba zawsze się zgadzały'], 'Najczęstszy błąd to dodany warunek i zapomniana wartość albo odwrotna kolejność.'),
    15: Q('A', 'Do czego służy WHERE 1 = 1?', ['Pozwala dopisywać każdy warunek od „ AND …”', 'Przyspiesza zapytanie, bo baza ma mniej pracy', 'Chroni przed wstrzyknięciem SQL przez klienta', 'Sprawdza, czy baza poprawnie liczy'], 'Wygodne i nieszkodliwe: baza je usuwa przy planowaniu. String.join daje to samo bez sztuczki.'),
    16: Q('C', 'Klient niczego nie zaznaczył na liście statusów i przysłał pustą listę. Co zrobić?', ['Zawsze napisać status IN ()', 'Wstawić do listy słowo null', 'Ustalić znaczenie: brak filtra albo brak wyników', 'Zignorować wszystkie pozostałe filtry'], 'IN () jest błędem składni w PostgreSQL. W formularzu puste pola zwykle znaczą „wszystkie”, ale w kodzie lista po wcześniejszym zapytaniu oznacza „nic”.'),
    17: Q('B', 'Wyszukiwarka „moje zamówienia” dostała null zamiast numeru klienta i pominęła warunek. Co widać?', ['Pustą listę, bo null niczego nie znajdzie', 'Zamówienia wszystkich klientów', 'Komunikat o braku logowania', 'Tylko zamówienia bez klienta'], 'Warunek bezpieczeństwa musi być obowiązkowy. Brak wartości ma przerwać działanie.'),
    18: Q('D', 'Metoda delete(filter) buduje WHERE tak jak wyszukiwarka. Co jest groźne?', ['DELETE nie przyjmuje warunków z AND', 'Usuwanie działa wolniej niż wyszukiwanie', 'Parametry nie działają w DELETE', 'Pusty filtr usunie całą tabelę'], 'Wymagaj co najmniej jednego warunku i pokaż liczbę wierszy, zanim cokolwiek usuniesz.'),
    19: Q('A', 'Data od 1 do 31 stycznia, kolumna ma godzinę. Najlepszy warunek?', ['czas >= 1.01 i czas < 1.02', 'czas BETWEEN 1.01 AND 31.01', 'czas <= 31.01 23:59', "TO_CHAR(czas, 'MM') = '01'"], 'Przedział bez prawego końca łapie każdy ułamek sekundy ostatniego dnia i korzysta z indeksu.'),
    20: Q('C', 'Czemu WHERE DATE(czas) = ? bywa wolne?', ['Bo DATE zaokrągla godziny do pełnych dni', 'Bo parametr musi być tekstem, a nie datą', 'Bo zwykły indeks na czas nie pasuje do funkcji', 'Bo porównanie dat zawsze czyta całą tabelę'], 'Napisz zakres: czas >= ? AND czas < ?. Możesz też zrobić indeks na wyrażeniu.'),
    21: Q('B', "LIKE '%kub%' na 10 mln wierszy. Czemu wolno?", ['Bo LIKE nie działa z indeksem w żadnej postaci', 'Bo nie wiadomo, od czego zaczyna się tekst', 'Bo trzy litery to za mało dla bazy', 'Bo procent wymaga osobnego zapytania'], 'Zwykły indeks jest ułożony od pierwszej litery, jak słownik. W PostgreSQL pomoże pg_trgm albo wyszukiwanie pełnotekstowe.'),
    22: Q('D', "A LIKE 'kub%'?", ['Też zawsze czyta wszystkie wiersze', 'Jest błędem składni bez drugiego procentu', 'Działa tylko dla trzech liter', 'Może skorzystać z indeksu'], 'Początek jest znany. W PostgreSQL przy zwykłym collation potrzebny jest indeks z text_pattern_ops.'),
    23: Q('A', 'Sztuczka: WHERE (? IS NULL OR status = ?). Co jest jej wadą?', ['Baza może pominąć indeks', 'Nie chroni przed wstrzyknięciem SQL', 'Nie działa, gdy filtr jest podany', 'Zwraca każdy wiersz dwa razy'], 'Jeden plan musi pasować do obu przypadków. Dla małej tabeli to nieważne, a tekst SQL jest stały.'),
    24: Q('C', 'PostgreSQL: „could not determine data type of parameter $1” przy ? IS NULL. Co pomoże?', ['Podanie wartości w apostrofach', 'Zwiększenie limitu parametrów', 'Rzutowanie: CAST(? AS text)', 'Zamiana IS NULL na = NULL'], 'Baza nie widzi, z czym porównujesz parametr, więc nie zna typu.'),
    25: Q('B', 'Pięć niezależnych filtrów opcjonalnych. Ile kombinacji zapytań?', ['5, bo każdy filtr to jedno zapytanie', '32', '10, bo każdy może być lub nie', '25, bo pięć razy pięć'], 'Każdy jest albo go nie ma: 2 · 2 · 2 · 2 · 2 = 32.'),
    26: Q('D', 'Jak przetestować wszystkie kombinacje pięciu filtrów?', ['Napisać 32 osobne klasy testów', 'Sprawdzić tylko brak filtrów i wszystkie naraz', 'Nie da się, trzeba zgadywać', 'Pętlą, porównując z filtrowaniem w Javie'], 'Na małych danych prosty filtr w Javie jest wzorcem poprawnej odpowiedzi.'),
    27: Q('A', 'Dwie osobne listy: kawałki i wartości. Ktoś dodał kwotę „do” przed kwotą „od”. Jaki objaw?', ['Pusty albo zły wynik bez błędu', 'Wyjątek o złym typie danych', 'Błąd kompilacji programu', 'Dwa razy dłuższe zapytanie'], 'Oba parametry są liczbami, więc baza niczego nie zauważy. Trzymaj parę w jednym miejscu.'),
    28: Q('C', 'Nieznany parametr w adresie: ?statsu=NOWE. Co lepiej zrobić?', ['Pominąć go i oddać wszystkie zamówienia', 'Zgadnąć, że chodziło o status', 'Oddać 400 z nazwą parametru', 'Zapisać go w bazie jako nowy filtr'], 'Po cichu pominięty filtr oddaje za dużo danych, a klient myśli, że są przefiltrowane.'),
    29: Q('B', 'Filtr po kategorii wymaga JOIN. Kiedy go dodać?', ['Zawsze, żeby zapytanie miało stały kształt', 'Tylko gdy filtr jest podany, albo użyć EXISTS', 'Nigdy, trzeba pobrać kategorie do Javy', 'Dwa razy: do listy i do sortowania'], 'Zbędne złączenie kosztuje i może powielić wiersze.'),
    30: Q('D', 'Naprawiono powtórki po JOIN przez DISTINCT. Czemu to słabe?', ['DISTINCT nie usuwa powtórek po złączeniu', 'DISTINCT działa tylko z jedną kolumną', 'Baza odmówi połączenia DISTINCT z WHERE', 'Baza robi zbędną pracę, a sumy i tak mogą być złe'], 'EXISTS pyta „czy jest choć jedna pozycja” i nie tworzy powtórek.'),
    31: Q('A', 'Spring Data: do czego służy Specification?', ['Do składania warunków z małych kawałków w Javie', 'Do opisu tabel dla nowych programistów', 'Do mierzenia czasu wykonania zapytań', 'Do zmiany nazw kolumn bez migracji'], 'Repozytorium dziedziczy po JpaSpecificationExecutor, a kawałki łączysz przez and i or.'),
    32: Q('C', 'Spring Data: Query by Example. Czego nie umie?', ['Pominąć pól z null', 'Porównać tekstu bez wielkości liter', 'Zakresów, np. kwoty od–do', 'Szukać po dokładnej wartości'], 'Dobre do prostych formularzy „równa się” i „zawiera”. Dla zakresów weź Specification.'),
    33: Q('B', 'findByStatusAndDayAfterAndAmountGreaterThanAndClientContaining… Co jest sygnałem?', ['Nazwa jest dobra, bo wszystko opisuje', 'Czas na Specification, Querydsl albo własne zapytanie', 'Trzeba dodać jeszcze sortowanie do nazwy', 'Baza ma za dużo kolumn'], 'Taka metoda wymaga też wszystkich wartości, a filtry miały być opcjonalne.'),
    34: Q('D', 'MyBatis: znacznik <where> robi coś za ciebie. Co?', ['Sprawdza typy wartości przed wysłaniem', 'Tworzy indeksy dla użytych kolumn', 'Ukrywa zapytanie w logu', 'Dodaje WHERE i usuwa zbędne AND na początku'], 'Wartości nadal podawaj jako #{x}. Zapis ${x} wkleja tekst i otwiera drogę do ataku.'),
    35: Q('A', 'Ile parametrów przyjmie jedno zapytanie w sterowniku PostgreSQL?', ['Do 65 535', 'Bez ograniczeń', 'Dokładnie 100', 'Tyle, ile jest kolumn w tabeli'], 'Przy długich listach użyj = ANY(?) z tablicą albo tabeli tymczasowej.'),
    36: Q('C', 'Lista IN raz ma 3 wartości, raz 57, raz 58. Jaki skutek dla bazy?', ['Baza zapamięta tylko najdłuższą wersję', 'Wyniki będą w innej kolejności', 'Każda długość to inny tekst SQL i nowy plan', 'Krótsze listy przestaną działać'], 'Jeden parametr tablicowy albo dopełnianie listy do 4, 8, 16… ogranicza liczbę wersji.'),
    37: Q('B', 'Filtry i licznik „znaleziono 57”. Jak zapewnić zgodność z listą?', ['Policzyć elementy na bieżącej stronie', 'Użyć tego samego obiektu Where w obu zapytaniach', 'Napisać drugi, uproszczony warunek do licznika', 'Zaokrąglić licznik do pełnych dziesiątek'], 'Dwie ręczne kopie warunku rozjadą się przy pierwszej zmianie.'),
    38: Q('D', 'Filtr „kwota od” ma wartość 0. Kod sprawdza if (min > 0). Co jest źle?', ['Nic, zero nigdy nie jest potrzebne', 'Kwota powinna być tekstem', 'Porównanie zawsze zgłosi wyjątek', 'Zero może być prawdziwym wyborem; brak to null'], 'Użyj Integer i sprawdzaj null. Prosty int nie odróżni „nie podano” od zera.'),
    39: Q('A', 'Pole wyboru „tylko opłacone”. Klient go nie zaznaczył. Co to znaczy?', ['Pokaż wszystkie', 'Pokaż tylko nieopłacone', 'Pokaż pustą listę', 'Pokaż losowe zamówienia'], 'Gdy trzeba też „tylko nieopłacone”, daj trzy możliwości: tak, nie, wszystko jedno.'),
    40: Q('C', 'Boolean (duże B) w filtrze. Po co, skoro jest boolean?', ['Bo zajmuje mniej pamięci w zapytaniu', 'Bo baza nie zna typu boolean', 'Bo może być null, czyli brak wyboru', 'Bo małe boolean nie działa w rekordach'], 'Trzy stany: true, false i brak filtra.'),
    41: Q('B', 'Rekrutacja: „wyszukiwarka z opcjonalnymi polami”. Dobra odpowiedź zaczyna się od:', ['Napisania osobnej metody na każdą kombinację pól', 'Stałych kawałków SQL z parametrami, dodawanych tylko dla podanych pól', 'Wczytania tabeli i filtrowania strumieniem w Javie', 'Sklejenia wartości z formularza z tekstem SQL'], 'Dodaj: warunki obowiązkowe, puste pola, koniec dnia, liczenie i indeksy.'),
    42: Q('D', 'Filtrowanie w Javie po pobraniu wszystkich wierszy. Kiedy jest w porządku?', ['Zawsze, bo Java jest szybsza od bazy', 'Gdy tabela ma ponad milion wierszy', 'Gdy filtr dotyczy klucza głównego', 'Gdy wierszy jest mało i już są w pamięci'], 'Np. lista 16 województw. Dla dużych tabel przesyłasz tysiące niepotrzebnych wierszy.'),
    43: Q('A', 'Klient szuka „kubek” i nie znajduje „Kubek”. Co zrobić?', ['Porównać LOWER po obu stronach albo użyć ILIKE', 'Poprosić klientów o wielkie litery', 'Dodać drugi filtr z wielką literą', 'Zmienić sortowanie na malejące'], 'ILIKE jest w PostgreSQL. Do LOWER(nazwa) przyda się indeks na tym wyrażeniu.'),
    44: Q('C', 'Klient szuka „zolty”, a w bazie jest „żółty”. Co pomoże w PostgreSQL?', ['LOWER po obu stronach', 'Dłuższa kolumna tekstowa', 'Rozszerzenie unaccent po obu stronach', 'IS DISTINCT FROM zamiast ='], 'LOWER nie usuwa polskich znaków. Można też trzymać osobną, uproszczoną kolumnę.'),
    45: Q('B', 'Pole szukania przyjmuje jedną literę, a tabela ma 20 mln wierszy. Co ustalić?', ['Szukanie tylko w nocy, gdy baza odpoczywa', 'Najmniejszą długość tekstu i limit wyników', 'Osobne hasło do wyszukiwarki', 'Większy ekran na wyniki'], 'Jedna litera pasuje prawie do wszystkiego. Często wymaga się trzech znaków.'),
    46: Q('D', 'Wyszukiwarka wysyła zapytanie po każdej literze. Jak odciążyć serwer?', ['Zwiększyć pulę połączeń dziesięć razy', 'Usunąć filtry z formularza', 'Zapamiętać każdą literę w bazie', 'Poczekać chwilę po ostatnim klawiszu'], 'Przeglądarka czeka np. 300 ms (debounce) i anuluje poprzednią prośbę.'),
    47: Q('A', 'Dodano filtr klient_id = ? do istniejącego (a OR b) bez nawiasów: a OR b AND klient_id = ?. Co grozi?', ['Wiersze pasujące do a pokażą się bez sprawdzenia klienta', 'Zapytanie nie zwróci żadnych wierszy', 'Baza odmówi z powodu błędu składni', 'Filtr klienta zadziała podwójnie'], 'AND wiąże mocniej niż OR. Każdy kawałek z OR zamykaj w nawiasie.'),
    48: Q('C', 'Kto powinien pilnować nawiasów wokół OR?', ['Każdy, kto woła metodę wyszukiwania', 'Baza, bo sama zgadnie zamiar', 'Kawałek z OR ma je mieć już w sobie', 'Nikt, bo nawiasy nic nie zmieniają'], 'Możesz też pozwolić klasie Where dodawać nawias do każdego kawałka.'),
    49: Q('B', 'Do logu trafia SQL razem z wartościami filtrów, np. nazwiskiem i numerem PESEL. Co poprawić?', ['Nic, logi czyta tylko zespół', 'Zapisywać nazwy filtrów i liczbę wyników, bez danych osobowych', 'Zapisywać wartości wielkimi literami', 'Wyłączyć wszystkie logi programu'], 'Logi trafiają do wielu miejsc i długo tam leżą.'),
    50: Q('D', 'Filtry są w adresie: ?klient=Nowak&pesel=…. Co jest złe w tym drugim?', ['Adres nie przyjmuje cyfr', 'PESEL jest za długi dla SQL', 'Baza nie szuka po liczbach', 'Adresy zostają w historii i w logach serwerów'], 'Takie wyszukiwanie wyślij w treści żądania POST.'),
    51: Q('A', 'Zapisane wyszukiwanie: klient zachował filtr „ostatnie 7 dni”. Co przechować?', ['Regułę „7 dni”, a datę liczyć przy użyciu', 'Dwie konkretne daty z dnia zapisu', 'Gotowe zapytanie SQL z wartościami', 'Listę znalezionych wtedy zamówień'], 'Konkretne daty po tygodniu pokazywałyby stary okres.'),
    52: Q('C', '„Zamówienia z dzisiaj”. Czyje dzisiaj?', ['Zawsze serwera, bo tam jest baza', 'Zawsze UTC, bo tak jest najprościej', 'Klienta: zamień jego dzień na dwie chwile w czasie', 'Dowolne, różnica to parę godzin'], 'W Warszawie latem północ to 22:00 UTC poprzedniego dnia. Policz początek i koniec dnia w strefie klienta.'),
    53: Q('B', 'Indeks (status, dzien). Który filtr skorzysta z niego najlepiej?', ['Sama data od', 'Status równy i data od', 'Sama kwota od', 'Klient zawiera tekst'], 'Najpierw równość na pierwszej kolumnie, potem zakres na drugiej.'),
    54: Q('D', 'Filtry można łączyć dowolnie. Czy zrobić indeks na każdą kombinację?', ['Tak, baza wybierze najlepszy bez kosztów', 'Tak, ale tylko dla kolumn tekstowych', 'Nie, bo tabela może mieć jeden indeks', 'Nie, tylko dla najczęstszych; resztę zostawić bazie'], 'Każdy indeks spowalnia zapis. Zajrzyj do logów, czego ludzie naprawdę szukają.'),
    55: Q('A', 'status = NOWE pasuje do 95% wierszy. Baza nie używa indeksu na status. Dlaczego?', ['Przeczytanie całej tabeli jest wtedy tańsze', 'Indeks jest uszkodzony i trzeba go usunąć', 'Indeksy nie działają dla tekstów', 'Parametr zablokował użycie indeksu'], 'Skakanie po prawie wszystkich wierszach przez indeks kosztuje więcej niż czytanie po kolei.'),
    56: Q('C', 'To samo zapytanie raz trwa 5 ms, a raz 4 s, zależnie od wartości statusu. Co podejrzewasz?', ['Błąd w sterowniku JDBC', 'Zbyt długą nazwę kolumny', 'Nierówny rozkład danych i jeden wspólny plan', 'Losową kolejność warunków AND'], 'W PostgreSQL po kilku użyciach może powstać plan ogólny. Porównaj plany dla rzadkiej i częstej wartości.'),
    57: Q('B', 'Czy kolejność warunków w WHERE ma znaczenie dla szybkości?', ['Tak, pierwszy warunek zawsze używa indeksu', 'Zwykle nie, baza sama układa plan', 'Tak, najkrótszy musi być pierwszy', 'Nie wolno zmieniać kolejności, bo wynik będzie inny'], 'Ważne są indeksy i statystyki, a nie kolejność zapisania.'),
    58: Q('D', 'Filtr data_od z formularza jest tekstem „31.02.2026”. Kiedy to wykryć?', ['Baza sama zmieni datę na 28 lutego', 'Po pobraniu wszystkich wierszy', 'Dopiero przy zapisie do logu', 'Przy zamianie na LocalDate, zanim powstanie SQL'], 'LocalDate.parse zgłosi wyjątek, a ty oddasz 400 z oczekiwaną postacią daty.'),
    59: Q('A', 'Odwrócony zakres: od 500 do 100. Co jest lepsze niż pusta lista?', ['Komunikat, że „od” jest większe niż „do”', 'Zamiana miejscami bez informacji', 'Pominięcie obu granic po cichu', 'Błąd 500 z tekstem zapytania'], 'Pusta lista sugeruje, że nie ma takich zamówień.'),
    60: Q('C', 'Kwoty w bazie są w groszach, a klient wpisał 49,99. Gdzie zamienić?', ['W tekście SQL, mnożąc kolumnę', 'Nigdzie, różnica jest mała', 'W Javie, przed dodaniem wartości do filtra', 'W przeglądarce, po otrzymaniu listy'], 'Mnożenie kolumny blokuje indeks. Licz przez BigDecimal, a nie double.'),
    61: Q('B', 'WHERE kwota * 100 >= ? a WHERE kwota >= ?. Co zmienia pierwszy zapis?', ['Nic, baza przekształci go zawsze sama', 'Zwykły indeks na kwota nie pomoże', 'Wynik będzie sto razy większy', 'Zapytanie wymaga dwóch parametrów'], 'Rób rachunki na wartości, a kolumnę zostaw samą po jednej stronie.'),
    62: Q('D', 'jOOQ: warunek startowy to DSL.noCondition(). Po co?', ['Wyłącza wszystkie filtry w zapytaniu', 'Usuwa wiersze bez warunków', 'Mierzy czas pustego zapytania', 'Można do niego dodawać .and(…), a sam nic nie dodaje'], 'Pełni rolę 1 = 1, ale nie trafia do SQL.'),
    63: Q('A', 'Criteria API w Hibernate jest rozwlekłe. Co daje w zamian?', ['Składanie warunków bez sklejania tekstu', 'Szybsze wykonanie w bazie', 'Brak potrzeby indeksów', 'Automatyczne tłumaczenie na polski'], 'Z klasami metamodelu literówki w nazwach pól wykryje kompilator.'),
    64: Q('C', '@Query z :status IS NULL OR o.status = :status dla ośmiu pól. Kiedy to wystarczy?', ['Zawsze, bo Spring usuwa zbędne warunki', 'Nigdy, takie zapytanie nie zadziała', 'Gdy tabela jest mała', 'Gdy klient wypełni wszystkie osiem pól'], 'Dla dużej tabeli sprawdź plan. Osiem warunków z OR utrudnia użycie indeksów.'),
    65: Q('B', 'Klasa Where jest wspólnym polem usługi, a prośby przychodzą naraz. Co się stanie?', ['Prośby ustawią się w kolejce', 'Filtry różnych klientów się wymieszają', 'Każda prośba dostanie własną kopię', 'Program zużyje mniej pamięci'], 'Twórz nowy obiekt dla każdej prośby, jako zmienną lokalną.'),
    66: Q('D', 'Metoda search(String, String, LocalDate, LocalDate, Integer, Integer). Co poprawić?', ['Dodać jeszcze sześć parametrów na przyszłość', 'Zmienić wszystkie typy na String', 'Podzielić ją na sześć metod', 'Zrobić rekord Filter z nazwanymi polami'], 'Przy wywołaniu z sześcioma null łatwo pomylić miejsca. Rekord ma nazwy i może sprawdzić zakresy.'),
    67: Q('A', 'Rekord Filter sprawdza zakres dat w konstruktorze. Co zyskujesz?', ['Zły filtr w ogóle nie powstanie', 'Zapytanie zawsze coś znajdzie', 'Nie trzeba parametrów w SQL', 'Daty zapiszą się same w bazie'], 'Każde miejsce, które używa filtra, może założyć, że zakres ma sens.'),
    68: Q('C', 'Wartości filtrów mają typ Object i idą przez setObject. Który typ może sprawić kłopot?', ['LocalDate w nowych sterownikach', 'Integer dla kolumny INT', 'java.util.Date', 'String dla kolumny VARCHAR'], 'Sterownik nie wie, czy to dzień, czy chwila. Używaj java.time.'),
    69: Q('B', 'enum Status podany przez setObject do kolumny tekstowej. Co zrobić, żeby działało wszędzie?', ['Podać ordinal(), bo liczba jest krótsza', 'Podać status.name()', 'Zmienić kolumnę na BLOB', 'Skleić enum z tekstem SQL'], 'Numer z ordinal zmieni znaczenie, gdy ktoś doda nową wartość w środku.'),
    70: Q('D', 'Filtry po polach JSON w PostgreSQL. Co jest bezpieczne?', ['Sklejenie ścieżki i wartości z formularza', 'Wartość z listy, a ścieżka od klienta', 'Zapis całego JSON w adresie', 'Ścieżka z listy w kodzie, a wartość przez parametr'], 'Zasada jest ta sama co dla kolumn. Do szukania przyda się indeks GIN.'),
    71: Q('A', 'Operator ? w PostgreSQL (czy JSON ma klucz) w PreparedStatement. Co się dzieje?', ['Sterownik uzna go za parametr', 'Działa bez żadnych zmian', 'Usuwa klucz z JSON', 'Zamienia JSON na tekst'], 'Napisz ?? albo użyj funkcji jsonb_exists.'),
    72: Q('C', 'Liczniki przy statusach: „NOWE (12), OPŁACONE (40)”. Jaki filtr trzeba pominąć przy ich liczeniu?', ['Wszystkie, żeby liczby były stałe', 'Filtr klienta, bo zajmuje czas', 'Tylko sam filtr statusu', 'Żadnego, licz dokładnie to samo co listę'], 'Gdy wybrany jest status NOWE, pozostałe liczniki pokazywałyby zero.'),
    73: Q('B', 'Zmiana filtra na stronie 5 wyników. Co ze stroną?', ['Zostaje piąta, bo tak wybrał klient', 'Wraca na pierwszą', 'Przechodzi na ostatnią', 'Zależy od liczby kolumn'], 'Nowy wynik może mieć jedną stronę, a piąta byłaby pusta.'),
    74: Q('D', 'Kopiujesz link do przefiltrowanej listy koledze. Co musi być w adresie?', ['Numer twojej sesji i hasło', 'Zapytanie SQL z wartościami', 'Tylko numer strony', 'Wszystkie filtry, sortowanie i strona'], 'Uprawnienia sprawdza serwer, więc kolega zobaczy tylko to, co mu wolno.'),
    75: Q('A', 'Cache wyników wyszukiwania. Co zrobić z filtrami, zanim staną się kluczem?', ['Ujednolicić: spacje, wielkość liter, kolejność listy', 'Zaszyfrować hasłem klienta', 'Usunąć puste wyniki', 'Skrócić do pierwszego filtra'], 'Inaczej „NOWE ” i „NOWE” to dwa wpisy. W kluczu musi też być klient, jeśli wyniki są prywatne.'),
    76: Q('C', 'Klient wpisał w pole nazwy 2 MB tekstu. Co powinno się stać?', ['Baza dostanie cały tekst w LIKE', 'Tekst zostanie zapisany do logu w całości', 'Odmowa: tekst jest za długi', 'Zapytanie podzieli się na części'], 'Ogranicz długość pól wyszukiwania, np. do 100 znaków.'),
    77: Q('B', "Tekst klienta „100%_ok” ma być szukany dosłownie. Które znaki trzeba zabezpieczyć?", ['Tylko spacje i cyfry', '%, _ i sam znak ucieczki', 'Tylko apostrof i średnik', 'Wszystkie litery'], 'Apostrofem zajmuje się parametr. % i _ mają znaczenie w samym LIKE.'),
    78: Q('D', 'Dlaczego najpierw podwajasz znak ucieczki, a dopiero potem poprzedzasz nim %?', ['Bo Java czyta zamiany od końca', 'Bo % jest krótszy od znaku ucieczki', 'Kolejność nie ma żadnego znaczenia', 'Bo inaczej podwoisz też te dopiero co dodane'], '„%” zmieniłoby się w „!%”, a potem w „!!%”, czyli wykrzyknik i znowu dowolny tekst.'),
    79: Q('A', 'Czy LIKE z % od klienta to SQL injection?', ['Nie, ale daje za dużo wyników i obciąża bazę', 'Tak, klient może usunąć tabelę', 'Tak, bo procent kończy zapytanie', 'Nie, i nie ma żadnych skutków'], 'Klient nie zmienia polecenia, lecz wzór. Wzór %a%b%c%d% potrafi zająć procesor.'),
    80: Q('C', 'Filtr „ma zaległą płatność” wymaga sprawdzenia drugiej tabeli. Co jest najczytelniejsze?', ['Pobranie obu tabel i porównanie w pętli', 'Osobne zapytanie dla każdego zamówienia', 'EXISTS z podzapytaniem', 'Kopia tabeli płatności w pamięci'], 'Kawałek EXISTS dodaje się jak każdy inny warunek i nie powiela wierszy.'),
    81: Q('B', 'NOT IN (SELECT klient FROM …), a podzapytanie zwróciło jeden NULL. Wynik?', ['Wszystkie wiersze poza jednym', 'Pusty', 'Tylko wiersze z NULL', 'Błąd składni'], 'Użyj NOT EXISTS. To klasyczna pułapka i częste pytanie na rozmowie.'),
    82: Q('D', 'Wyszukiwarka ma limit czasu 2 s po stronie bazy. Po co?', ['Żeby wyniki były zawsze pełne', 'Żeby klient szybciej pisał', 'Żeby indeksy tworzyły się same', 'Żeby jedno złe zapytanie nie zajęło połączenia na minuty'], 'setQueryTimeout albo statement_timeout. Klient dostaje prośbę o zawężenie filtrów.'),
    83: Q('A', 'Ktoś dopisał filtr miasto, ale zapomniał o nim w COUNT. Jak temu zapobiec?', ['Budować WHERE w jednej metodzie', 'Dopisać komentarz w obu miejscach', 'Usunąć licznik z ekranu', 'Liczyć wiersze co noc'], 'Jedno źródło warunku i nie ma czego zapomnieć.'),
    84: Q('C', 'Wartość domyślna: panel pokazuje „ostatnie 30 dni”, gdy nie podano dat. Co jest ważne?', ['Ukryć to, żeby nie mylić klientów', 'Zmieniać ją losowo dla różnych klientów', 'Pokazać ten filtr na ekranie i w dokumentacji', 'Stosować ją także do eksportu bez informacji'], 'Inaczej ktoś uzna, że starszych zamówień nie ma.'),
    85: Q('B', 'Czemu daty w API podawać jako 2026-01-31?', ['Bo są krótsze od innych zapisów', 'Bo zapis ISO jest jednoznaczny', 'Bo baza nie zna innych dat', 'Bo wyglądają ładniej w adresie'], '03/04/2026 to 3 kwietnia albo 4 marca, zależnie od kraju.'),
    86: Q('D', 'Elasticsearch zamiast LIKE. Kiedy ma sens?', ['Zawsze, gdy tabela ma ponad 100 wierszy', 'Gdy szukasz po kluczu głównym', 'Gdy nie chcesz używać indeksów', 'Gdy liczą się literówki, odmiana słów i trafność'], 'To drugi system i kopia danych, którą trzeba odświeżać. Najpierw sprawdź możliwości PostgreSQL.'),
    87: Q('A', 'Wyszukiwanie pełnotekstowe w PostgreSQL używa typów:', ['tsvector i tsquery', 'varchar i like', 'json i xml', 'text i regexp'], 'Do kolumny tsvector tworzy się indeks GIN. Polska odmiana wymaga dodatkowego słownika.'),
    88: Q('C', 'Test: „filtr status działa”. W danych są tylko zamówienia NOWE. Czemu test jest słaby?', ['Bo powinien używać prawdziwej bazy klientów', 'Bo status musi być liczbą', 'Bo przejdzie także bez warunku w SQL', 'Bo jedno zapytanie to za mało dla bazy'], 'Dodaj wiersze, które filtr ma odrzucić. Test sprawdza też to, czego nie ma w wyniku.'),
    89: Q('B', 'Jaki wiersz testowy najlepiej sprawdza granicę „kwota od 100”?', ['Kwota 5000', 'Kwoty 99 i 100', 'Kwota NULL w każdym wierszu', 'Kwota losowa'], 'Pomyłka > zamiast >= wyjdzie tylko dokładnie na granicy.'),
    90: Q('D', 'BETWEEN 100 AND 300. Czy 300 wchodzi?', ['Nie, prawy koniec zawsze odpada', 'Tylko w PostgreSQL', 'Tylko dla tekstów', 'Tak, oba końce wchodzą'], 'Dlatego BETWEEN jest niewygodny dla dat z godziną.'),
    91: Q('A', 'BETWEEN 300 AND 100. Co zwróci?', ['Nic', 'To samo co 100 AND 300', 'Wszystkie wiersze', 'Błąd składni'], 'To kwota >= 300 AND kwota <= 100. PostgreSQL ma BETWEEN SYMMETRIC, ale lepiej sprawdzić zakres wcześniej.'),
    92: Q('C', 'Kolumna usunieto (miękkie usuwanie). Jak dodać warunek usunieto IS NULL do wyszukiwarki?', ['Jako opcjonalny filtr dla klienta', 'W Javie, po pobraniu strony', 'Jako stały kawałek, zawsze obecny', 'Tylko w liczniku wyników'], 'Zapomniany w jednym miejscu pokaże usunięte dane. Może pomóc widok z tym warunkiem.'),
    93: Q('B', 'Klient może szukać po numerze albo po nazwie w jednym polu. Co zrobić z „123”?', ['Zawsze szukać tylko w nazwie', 'Jeśli to liczba, dodać też warunek na numer', 'Odrzucić, bo nie wiadomo, o co chodzi', 'Porównać numer jako tekst przez LIKE'], '(id = ? OR nazwa LIKE ?). Numer porównany jako liczba skorzysta z klucza głównego.'),
    94: Q('D', 'Narzędzie zgłasza SQL injection w "SELECT …" + where.sql(). Co sprawdzasz?', ['Czy tekst ma mniej niż 200 znaków', 'Czy metoda nazywa się sql', 'Czy jest średnik na końcu', 'Czy każdy kawałek w parts jest stałą z kodu'], 'Niech metoda and przyjmuje tylko stałe. Error Prone ma do tego adnotację @CompileTimeConstant.'),
    95: Q('A', 'Klient API chce filtrów jak „kwota > 100 lub (status = NOWE i …)”. Co mu dać?', ['Mały, opisany zestaw pól i operatorów, zamieniany na warunki', 'Pole na dowolny fragment SQL', 'Konto do bazy z prawem zapisu', 'Cały eksport bazy co godzinę'], 'Istnieją gotowe standardy, np. RSQL i OData. Zacznij od prostych filtrów.'),
    96: Q('C', 'GET czy POST dla wyszukiwania z 40 polami i listą 500 numerów?', ['GET, bo adres nie ma ograniczeń', 'DELETE, bo zawęża wyniki', 'POST na /wyszukiwania', 'PUT na /zamowienia'], 'Długie adresy bywają odrzucane, często już od ok. 8 KB. Dla prostych filtrów GET jest lepszy.'),
    97: Q('B', 'Usunięto z formularza filtr, którego nikt nie używa. Co jeszcze usunąć?', ['Kolumnę w bazie razem z danymi', 'Kod filtra i jego indeks, gdy nic innego z niego nie korzysta', 'Wszystkie pozostałe filtry', 'Tabelę i historię zmian'], 'Zbędny indeks spowalnia każdy zapis. Sprawdź użycie w pg_stat_user_indexes.'),
    98: Q('D', 'Lista kontrolna wyszukiwarki. Co na niej jest?', ['Kolory przycisków i liczba kolumn na ekranie', 'Osobna metoda na każdą kombinację filtrów', 'Sklejanie wartości, ale tylko liczbowych', 'Puste pola, koniec dnia, %, NULL, nawiasy, uprawnienia'], 'Każdy punkt to błąd, który nie zgłasza wyjątku, więc sam się nie ujawni.'),
    99: Q('A', 'Które dwa warunki znaczą to samo dla kolumny bez NULL?', ['a <> 1 i NOT (a = 1)', 'a > 1 i a >= 1', 'a IN (1, 2) i a BETWEEN 1 AND 3', 'a AND b OR c i a AND (b OR c)'], 'Przy NULL oba dadzą „nie wiadomo”, więc wiersz i tak wypadnie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najbezpieczniej napisać osobne zapytanie na każdą kombinację pól', 'Brak filtra i pusty tekst zawsze znaczą to samo dla bazy danych', 'Stałe kawałki SQL, wartości osobno, a warunek bezpieczeństwa zawsze', 'Opcjonalne warunki można sklejać z wartościami, jeśli są krótkie'], 'Reszta to pilnowanie szczegółów: dat, NULL, % i nawiasów.'),
  },
  grafiki: [
    { plik: 'q-or', pytania: [2, 47, 48], svg: ['tabele', { title: 'AND wiąże mocniej niż OR',
      alt: 'Filtr klient równy Ala i status NOWE lub PILNE. Bez nawiasów PILNE zamówienia innych klientów też przechodzą. Z nawiasami nie.',
      tables: [{ name: 'klient = Ala, status NOWE lub PILNE', cols: ['wiersz', 'k AND n OR p', 'k AND (n OR p)'], rows: [['Ala, NOWE', 'tak', 'tak'], ['Ala, PILNE', 'tak', 'tak'], ['Olek, PILNE', 'tak!', 'nie'], ['Olek, NOWE', 'nie', 'nie']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'Kawałek z OR zawsze w nawiasie.' }] },
    { plik: 'q-null', pytania: [3, 4, 10, 81], svg: ['tabele', { title: 'Kogo znajdzie „inny niż Ala”?',
      alt: 'Dla Olka wszystkie zapisy działają. Wiersz z NULL gubi znak różne, a NOT IN z NULL na liście gubi wszystkich.',
      tables: [{ name: 'warunek', cols: ['klient', '<> Ala', 'NOT IN (Ala, NULL)', 'IS DISTINCT FROM Ala'], rows: [['Ala', 'nie', 'nie', 'nie'], ['Olek', 'tak', 'nie!', 'tak'], ['NULL', 'nie!', 'nie!', 'tak']], cell: { '1,2': 'no', '2,1': 'no', '2,2': 'no', '1,3': 'ok', '2,3': 'ok', '1,1': 'ok' } }], note: 'Porównanie z NULL daje „nie wiadomo”, a taki wiersz wypada.' }] },
    { plik: 'q-dzien', pytania: [9, 19, 52, 90], svg: ['tabele', { title: 'Do 31 stycznia, a kolumna ma godzinę',
      alt: 'Warunek mniejsze lub równe 31 stycznia oznacza północ i gubi wejścia w ciągu dnia. Warunek mniejsze niż 1 lutego łapie cały dzień.',
      tables: [{ name: 'wejścia', cols: ['czas', '<= 31.01', '< 1.02'], rows: [['30.01 09:00', 'tak', 'tak'], ['31.01 00:00', 'tak', 'tak'], ['31.01 15:30', 'nie!', 'tak'], ['1.02 00:00', 'nie', 'nie']], cell: { '2,1': 'no', '2,2': 'ok' } }], note: 'Sama data to północ, czyli początek dnia.' }] },
    { plik: 'q-exists', pytania: [11, 29, 30, 80], svg: ['tabele', { title: 'Zamówienia z kubkiem',
      alt: 'Zamówienie 1 ma dwie pozycje z kubkiem. JOIN zwraca je dwa razy, EXISTS raz.',
      tables: [{ name: 'pozycje', cols: ['zamówienie', 'pozycje', 'JOIN odda', 'EXISTS odda'], rows: [['1', 'kubek, kubek', '1, 1', '1'], ['2', 'talerz', '—', '—'], ['3', 'kubek, lampa', '3', '3']], cell: { '0,2': 'no', '0,3': 'ok' } }], note: 'EXISTS pyta: czy jest choć jedna?' }] },
    { plik: 'q-brak', pytania: [8, 13, 16, 38], svg: ['tabele', { title: 'Czego chce klient?',
      alt: 'Brak wartości i puste pole oznaczają brak filtra. Zero jest prawdziwą wartością. Pusta lista z wcześniejszego zapytania oznacza brak wyników.',
      tables: [{ name: 'co przyszło', cols: ['wartość', 'znaczenie', 'kawałek SQL'], rows: [['null', 'nie wybrano', 'brak'], ['"" lub spacje', 'nie wybrano', 'brak'], ['0', 'od zera', 'kwota >= ?'], ['pusta lista z programu', 'nic nie pasuje', '1 = 0']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'ok', '3,2': 'host' } }], note: 'Ustal te znaczenia, zanim zaczniesz budować zapytanie.' }] },
  ],
};
