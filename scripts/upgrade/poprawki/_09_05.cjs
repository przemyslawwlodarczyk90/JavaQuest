// 09/05 PreparedStatement: znaki zapytania, typy i NULL, listy IN, LIKE, filtry opcjonalne, nazwane parametry, ponowne uzycie, log zapytan
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const LUDZIE = "CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), dzial VARCHAR(20), pensja DECIMAL(10,2), urodziny DATE);\nINSERT INTO pracownicy VALUES (1, 'Ala', 'IT', 9000, DATE '1995-03-02'), (2, 'Olek', 'IT', 7000, DATE '1990-11-20'), (3, 'Ewa', 'HR', 6500, NULL), (4, 'Jan', NULL, 5000, DATE '1988-01-15'), (5, 'Zoe', 'HR', 8000, DATE '1999-07-30');";
const PYT = `// jedno zapytanie z parametrami, wynik jako lista tekstów
static List<String> query(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            List<String> result = new ArrayList<>();
            while (rows.next()) result.add(rows.getString(1));
            return result;
        }
    }
}

`;
const L = tab('ludzie', 'id INT, imie VARCHAR(20), wiek INT', [[1, 'Ala', 30], [2, 'Olek', 25], [3, 'Ewa', null]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klientka Anna O\'Connor nie może założyć konta. Każda próba kończy się błędem, choć formularz jest w porządku. Winny jest apostrof w sklejanym zapytaniu. `PreparedStatement` usuwa ten kłopot, a przy okazji zamyka drogę włamywaczom i przyspiesza powtarzane zapytania.' },
    { naglowek: 'Czym jest PreparedStatement', nowyNaglowek: 'Zapytanie z pustymi miejscami', tekst: 'Najpierw wysyłasz szkielet zapytania ze znakami `?`. Baza rozumie go i zapamiętuje. Potem podajesz same wartości: `setInt(1, 7)`, `setString(2, "Ala")`. Pierwszy znak zapytania ma numer 1.' },
    { naglowek: 'PreparedStatement jako formularz z osobnymi polami', nowyNaglowek: 'Formularz w urzędzie', tekst: 'Druk ma gotową treść i puste pola. Cokolwiek wpiszesz w pole „nazwisko”, urząd potraktuje jako nazwisko, nawet jeśli napiszesz tam „skreśl punkt 5”. Treści druku nie da się zmienić od środka. Drugi raz bierzesz ten sam druk i wpisujesz inne dane.' },
    { naglowek: 'Statement kontra PreparedStatement', nowyNaglowek: 'Polecenie i dane jadą osobno', tekst: 'Baza najpierw ustala, co ma zrobić, a dopiero potem poznaje wartości:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga zapytania z parametrem',
      alt: 'Program wysyła szkielet, baza układa plan, program wysyła wartość z apostrofem, a baza szuka jej jako zwykłego tekstu.',
      steps: [{ code: 'szkielet', lines: ['WHERE', 'imie = ?'], tone: 'net' }, { code: 'plan', lines: ['baza już wie,', 'co zrobi'], tone: 'vio' }, { code: 'wartość', lines: ["O'Connor", 'albo cokolwiek'], tone: 'host' }, { code: 'wynik', lines: ['szuka takiego', 'tekstu'], tone: 'ok' }], note: 'Gdy przychodzi wartość, polecenia nie da się już zmienić.' }] } },
    { naglowek: 'Podstawowe użycie: INSERT z parametrami', nowyNaglowek: 'Praktyka: wyszukiwarka z filtrami', tekst: 'Pola formularza bywają puste. Dokładaj warunki i wartości razem:', kod: `List<String> conditions = new ArrayList<>();
List<Object> values = new ArrayList<>();
if (city != null)     { conditions.add("miasto = ?"); values.add(city); }
if (maxPrice != null) { conditions.add("cena <= ?");  values.add(maxPrice); }

String sql = "SELECT id, tytul FROM oferty"
        + (conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions));
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    for (int i = 0; i < values.size(); i++) statement.setObject(i + 1, values.get(i));
    …
}` },
    { naglowek: 'Settery dla różnych typów i konwersje java.time', nowyNaglowek: 'Praktyka: daty, brak wartości i lista', tekst: 'Nowe typy z `java.time` podajesz wprost, bez przeliczania:', kod: `statement.setObject(1, LocalDate.of(2026, 5, 1));     // DATE
statement.setObject(2, LocalDateTime.now());           // TIMESTAMP
statement.setObject(3, UUID.randomUUID());             // UUID
statement.setBigDecimal(4, new BigDecimal("19.99"));   // pieniądze

statement.setObject(5, employee.birthDate(), Types.DATE);   // także gdy null
// setInt(5, integer) z null rzuci NullPointerException

// lista: tyle znaków zapytania, ile elementów
String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
String sql = "SELECT * FROM oferty WHERE id IN (" + marks + ")";` },
    { naglowek: 'Cykl użycia PreparedStatement', nowyNaglowek: 'Jedno zapytanie, wiele wartości', tekst: 'Przygotowanie robisz raz, a potem tylko podmieniasz dane:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Tysiąc razy INSERT: co robi baza?',
      alt: 'Sklejany tekst jest analizowany tysiąc razy, a zapytanie z parametrem raz. Wykonań w obu przypadkach jest tysiąc.',
      tables: [{ name: 'praca bazy', cols: ['sposób', 'czyta SQL', 'układa plan', 'wykonuje'], rows: [['sklejany tekst', '1000 ×', '1000 ×', '1000 ×'], ['prepareStatement w pętli', '1000 ×', 'różnie', '1000 ×'], ['jeden przed pętlą', '1 ×', '1 ×', '1000 ×']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'host', '1,2': 'host', '2,1': 'ok', '2,2': 'ok' } }], note: 'Dlatego prepareStatement stoi przed pętlą, a set… w środku.' }] } },
    { naglowek: 'NULL, niezgodność typów i dynamiczna liczba parametrów', nowyNaglowek: 'Gdzie znak ? nie działa', tekst: 'Znak zapytania zastępuje wartość, a nie kawałek polecenia:', kod: `SELECT * FROM ?                     // nie: nazwa tabeli
ORDER BY ?                          // nie: nazwa kolumny
WHERE tytul LIKE '%?%'              // nie: to zwykły znak w tekście
WHERE id IN (?)   z tekstem "1,2"   // nie: to jedna wartość

WHERE tytul LIKE ?                  // tak: setString(1, "%" + text + "%")
WHERE dzial = ?   z wartością null  // nic nie znajdzie, napisz IS NULL` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Każde logowanie, wyszukiwarka i formularz.\n- Hibernate, Spring Data i MyBatis: pod spodem wysyłają właśnie takie zapytania.\n- Log aplikacji, w którym widać `where id=?` bez wartości.\n- Przegląd kodu: sklejony SQL z danymi to pierwsza rzecz do poprawy.' },
    { naglowek: 'Pułapka: niezgodna liczba lub kolejność parametrów', nowyNaglowek: 'Pułapki', tekst: '- Numeracja od 1. `setInt(0, …)` to wyjątek.\n- Zamiana dwóch parametrów tego samego typu nie daje błędu, tylko zły wynik.\n- Wartości zostają po wykonaniu. Pominięty `set…` użyje starej.\n- `executeQuery(sql)` z tekstem na `PreparedStatement` rzuca wyjątek.\n- Pusta lista w `IN ()` to błąd składni w wielu bazach.' },
    { naglowek: 'Rozjazd placeholderów i bindowanych wartości', nowyNaglowek: 'Źle: parametry zamienione miejscami', tekst: 'Oba są liczbami, więc baza nie zaprotestuje:', kod: `// UPDATE konta SET saldo = ? WHERE id = ?
statement.setInt(1, accountId);     // 7
statement.setInt(2, newBalance);    // 500
statement.executeUpdate();          // ustawia saldo 7 na koncie nr 500` },
    { naglowek: 'Poprawka: indeks parametru zależny od tej samej logiki', nowyNaglowek: 'Dobrze: kolejność jak w SQL i sprawdzona liczba', tekst: 'Ustawiaj wartości w tej samej kolejności, w jakiej stoją w zapytaniu, i sprawdź wynik:', kod: `int index = 1;
statement.setBigDecimal(index++, newBalance);   // saldo = ?
statement.setInt(index++, accountId);           // id = ?
if (statement.executeUpdate() != 1) throw new NoSuchElementException("Nie ma konta " + accountId);

// Spring: nazwy zamiast numerów
jdbcClient.sql("UPDATE konta SET saldo = :saldo WHERE id = :id")
        .param("saldo", newBalance)
        .param("id", accountId)
        .update();` },
    { naglowek: 'Katalog: kluczowe metody PreparedStatement', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze metody i odpowiadające im typy:', kod: `setInt  setLong  setString  setBoolean  setBigDecimal
setObject(i, value)              // LocalDate, UUID, Integer, także null
setNull(i, Types.INTEGER)        // brak wartości z podanym typem
setArray(i, connection.createArrayOf("INTEGER", ids))   // WHERE id = ANY(?)
executeQuery()   executeUpdate()   // bez tekstu w nawiasie!
clearParameters()                // zapomnij stare wartości

--  LIKE       "%" + text + "%" w Javie, w SQL sam znak ?
--  IN         tyle ?, ile elementów
--  ORDER BY   lista dozwolonych kolumn, bez ?` },
    { naglowek: 'Kiedy PreparedStatement, kiedy budować dynamiczny SQL', tekst: '- Jest jakakolwiek wartość: `PreparedStatement`.\n- Zmienia się liczba warunków: tekst składasz ze stałych kawałków, a wartości i tak idą przez `?`.\n- Zmienia się nazwa kolumny lub tabeli: wybór z listy w kodzie.\n- Dużo takich zapytań: weź JdbcClient ze Springa, jOOQ albo JPA.' },
    { naglowek: 'Podsumowanie', tekst: '`PreparedStatement` rozdziela polecenie od danych. Dane nie mogą zmienić polecenia, apostrof przestaje być kłopotem, a powtarzane zapytanie działa szybciej. Pamiętaj o numeracji od 1, o `setObject` dla wartości, które mogą być puste, i o tym, że nazwy tabel i kolumn wybierasz z listy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapisz klientkę O\'Connor i tekst wyglądający jak atak. Odczytaj je z powrotem i porównaj.', hint: 'Dwa znaki zapytania. Żadnego poprawiania tekstu.', solution: M('CREATE TABLE klienci (id INT, nazwisko VARCHAR(60));', `List<String> names = List.of("O'Connor", "x'); DROP TABLE klienci; --", "Żółć");
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?)")) {
    for (int i = 0; i < names.size(); i++) {
        insert.setInt(1, i + 1);
        insert.setString(2, names.get(i));
        insert.executeUpdate();
    }
}
List<String> saved = query(connection, "SELECT nazwisko FROM klienci ORDER BY id");
System.out.println(saved);
System.out.println("bez zmian: " + saved.equals(names)); // true`, PYT) },
    2: { prompt: 'Popełnij cztery typowe błędy: brak wartości, numer 0, numer za duży, ? w apostrofach. Wypisz kody.', hint: 'Każdy błąd w osobnym zapytaniu i osobnym try.', solution: M(LUDZIE, `interface Mistake { void run() throws SQLException; }
Map<String, Mistake> mistakes = new LinkedHashMap<>();
mistakes.put("brak wartości", () -> connection.prepareStatement("SELECT * FROM pracownicy WHERE id = ?").executeQuery());
mistakes.put("numer 0", () -> connection.prepareStatement("SELECT * FROM pracownicy WHERE id = ?").setInt(0, 1));
mistakes.put("numer 2 z jednego", () -> connection.prepareStatement("SELECT * FROM pracownicy WHERE id = ?").setInt(2, 1));
mistakes.put("? w apostrofach", () -> connection.prepareStatement("SELECT * FROM pracownicy WHERE imie = '?'").setString(1, "Ala"));
for (var entry : mistakes.entrySet()) {
    try {
        entry.getValue().run();
        System.out.println(entry.getKey() + ": bez błędu");
    } catch (SQLException e) {
        System.out.println(entry.getKey() + ": " + e.getSQLState()); // 90012, potem trzy razy 90008
    }
}`) },
    3: { prompt: 'Zamień miejscami dwa parametry liczbowe w UPDATE. Wykryj pomyłkę po liczbie zmienionych wierszy.', hint: 'Saldo i numer konta. Baza nie zgłosi błędu.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); INSERT INTO konta VALUES (7, 100);', `System.out.println("zamienione: zmieniono " + setBalance(connection, 7, 500, true));  // 0, nie ma konta 500
System.out.println("poprawnie: zmieniono " + setBalance(connection, 7, 500, false)); // 1
System.out.println("saldo: " + query(connection, "SELECT saldo FROM konta WHERE id = ?", 7)); // [500]
// Gdyby konto 500 istniało, liczba byłaby 1 i nikt by nic nie zauważył. Przed tym chroni test.`, PYT + `static int setBalance(Connection connection, int id, int balance, boolean swapped) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("UPDATE konta SET saldo = ? WHERE id = ?")) {
        statement.setInt(1, swapped ? id : balance);
        statement.setInt(2, swapped ? balance : id);
        return statement.executeUpdate();
    }
}

`) },
    4: { prompt: 'Zapisz i odczytaj daty bez strat: urodziny, godzinę spotkania i chwilę zdarzenia.', hint: 'setObject i getObject(kolumna, LocalDate.class). Dla chwili TIMESTAMP WITH TIME ZONE.', solution: M('CREATE TABLE wpisy (dzien DATE, spotkanie TIMESTAMP, chwila TIMESTAMP WITH TIME ZONE);', `LocalDate day = LocalDate.of(1995, 3, 2);
LocalDateTime meeting = LocalDateTime.of(2026, 5, 1, 12, 30);
OffsetDateTime moment = OffsetDateTime.parse("2026-05-01T12:30:00+02:00");
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO wpisy VALUES (?, ?, ?)")) {
    insert.setObject(1, day);
    insert.setObject(2, meeting);
    insert.setObject(3, moment);
    insert.executeUpdate();
}
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM wpisy")) {
    rows.next();
    System.out.println(rows.getObject(1, LocalDate.class).equals(day) + " " + rows.getObject(2, LocalDateTime.class).equals(meeting)
            + " " + rows.getObject(3, OffsetDateTime.class).isEqual(moment)); // true true true
}`, '', ['java.time.OffsetDateTime']) },
    5: { prompt: 'Zapisz pracownika, którego działu i urodzin nie znamy. Pokaż, co zrobi setInt z pustym Integer.', hint: 'setObject z null albo setNull(numer, Types.DATE).', solution: M(LUDZIE, `Integer unknown = null;
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO pracownicy VALUES (?, ?, ?, ?, ?)")) {
    insert.setInt(1, 6);
    insert.setString(2, "Iga");
    insert.setString(3, null);                // tekst może być null
    insert.setBigDecimal(4, new BigDecimal("6000"));
    insert.setNull(5, Types.DATE);            // brak z podanym typem
    System.out.println("dodano " + insert.executeUpdate());
    try {
        insert.setInt(1, unknown); // Java próbuje zrobić int z niczego
    } catch (NullPointerException e) {
        System.out.println("setInt(null): NullPointerException jeszcze przed bazą");
    }
}
System.out.println("bez działu: " + query(connection, "SELECT imie FROM pracownicy WHERE dzial IS NULL ORDER BY id")); // [Jan, Iga]`, PYT, ['java.sql.Types']) },
    6: { prompt: 'Znajdź pracowników działu podanego jako parametr, także gdy działu brak. Czemu = ? nie wystarcza?', hint: 'IS NOT DISTINCT FROM ? traktuje brak jak zwykłą wartość.', solution: M(LUDZIE, `for (String department : Arrays.asList("HR", null)) {
    System.out.println(department + ": zwykłe = " + query(connection, "SELECT imie FROM pracownicy WHERE dzial = ? ORDER BY id", department)
            + ", IS NOT DISTINCT FROM " + query(connection, "SELECT imie FROM pracownicy WHERE dzial IS NOT DISTINCT FROM ? ORDER BY id", department));
}
// Dla null: [] i [Jan]. W MySQL ten sam sens ma operator <=>.`, PYT) },
    7: { prompt: 'Pobierz pracowników o numerach z listy dowolnej długości. Pusta lista ma dać pusty wynik bez pytania bazy.', hint: 'Collections.nCopies(n, "?") połączone przecinkami.', solution: M(LUDZIE, `for (List<Integer> ids : List.of(List.of(1, 3, 5), List.of(2), List.<Integer>of())) System.out.println(ids + " -> " + byIds(connection, ids));`, PYT + `static List<String> byIds(Connection connection, List<Integer> ids) throws SQLException {
    if (ids.isEmpty()) return List.of(); // IN () to błąd składni w wielu bazach
    String marks = String.join(", ", Collections.nCopies(ids.size(), "?"));
    return query(connection, "SELECT imie FROM pracownicy WHERE id IN (" + marks + ") ORDER BY id", ids.toArray());
}

`) },
    8: { prompt: 'Zrób to samo jednym znakiem zapytania i tablicą. Co na tym zyskuje baza?', hint: 'WHERE id = ANY(?) i connection.createArrayOf("INTEGER", …).', solution: M(LUDZIE, `String sql = "SELECT imie FROM pracownicy WHERE id = ANY(?) ORDER BY id";
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    for (Integer[] ids : new Integer[][]{{1, 3, 5}, {2}, {}}) { // ten sam tekst SQL dla każdej długości
        statement.setArray(1, connection.createArrayOf("INTEGER", ids));
        List<String> names = new ArrayList<>();
        try (ResultSet rows = statement.executeQuery()) {
            while (rows.next()) names.add(rows.getString(1));
        }
        System.out.println(Arrays.toString(ids) + " -> " + names);
    }
}
// Jeden tekst to jeden plan w pamięci bazy. Tak samo działa to w PostgreSQL.`) },
    9: { prompt: 'Szukaj po fragmencie imienia. Znak % wpisany przez użytkownika ma być zwykłym znakiem.', hint: 'Poprzedź %, _ i \\ ukośnikiem i dodaj ESCAPE.', solution: M("CREATE TABLE promocje (nazwa VARCHAR(40)); INSERT INTO promocje VALUES ('50% taniej'), ('500 zł bonusu'), ('kod_a'), ('koda');", `for (String text : List.of("50%", "kod_", "bonus")) {
    System.out.println(text + ": naiwnie " + query(connection, "SELECT nazwa FROM promocje WHERE nazwa LIKE ? ORDER BY nazwa", "%" + text + "%")
            + ", poprawnie " + query(connection, "SELECT nazwa FROM promocje WHERE nazwa LIKE ? ESCAPE '\\\\' ORDER BY nazwa", "%" + escape(text) + "%"));
}`, PYT + `static String escape(String text) {
    return text.replace("\\\\", "\\\\\\\\").replace("%", "\\\\%").replace("_", "\\\\_");
}

`) },
    10: { prompt: 'Zbuduj wyszukiwarkę z trzema nieobowiązkowymi polami: imię, dział, minimalna pensja.', hint: 'Dwie listy rosną razem: warunki i wartości.', solution: M(LUDZIE, `System.out.println(search(connection, null, null, null));              // wszyscy
System.out.println(search(connection, null, "IT", new BigDecimal("8000"))); // [Ala]
System.out.println(search(connection, "e", null, null));               // [Olek, Zoe]`, PYT + `static List<String> search(Connection connection, String name, String department, BigDecimal minimum) throws SQLException {
    List<String> conditions = new ArrayList<>();
    List<Object> values = new ArrayList<>();
    if (name != null) {
        conditions.add("imie LIKE ?");
        values.add("%" + name + "%");
    }
    if (department != null) {
        conditions.add("dzial = ?");
        values.add(department);
    }
    if (minimum != null) {
        conditions.add("pensja >= ?");
        values.add(minimum);
    }
    String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);
    return query(connection, "SELECT imie FROM pracownicy" + where + " ORDER BY id", values.toArray());
}

`) },
    11: { prompt: 'Zmień tylko te pola pracownika, które ktoś przysłał. Pola spoza listy odrzuć.', hint: 'Mapa pole → wartość. Nazwy sprawdź z dozwolonym zbiorem.', solution: M(LUDZIE, `System.out.println("zmieniono " + patch(connection, 1, Map.of("pensja", new BigDecimal("9500"), "dzial", "Zarząd")));
System.out.println(query(connection, "SELECT imie || ' ' || dzial || ' ' || pensja FROM pracownicy WHERE id = ?", 1));
for (Map<String, Object> wrong : List.<Map<String, Object>>of(Map.of(), Map.of("id = 1 OR 1", 1))) {
    try {
        patch(connection, 1, wrong);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, PYT + `static int patch(Connection connection, int id, Map<String, Object> changes) throws SQLException {
    Set<String> allowed = Set.of("imie", "dzial", "pensja");
    if (changes.isEmpty()) throw new IllegalArgumentException("Nie ma czego zmieniać");
    if (!allowed.containsAll(changes.keySet())) throw new IllegalArgumentException("Niedozwolone pole: " + changes.keySet());
    List<String> columns = List.copyOf(changes.keySet()); // jedna kolejność dla SQL i wartości
    String sql = "UPDATE pracownicy SET " + columns.stream().map(column -> column + " = ?").collect(Collectors.joining(", ")) + " WHERE id = ?";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        int index = 1;
        for (String column : columns) statement.setObject(index++, changes.get(column));
        statement.setInt(index, id);
        return statement.executeUpdate();
    }
}

`) },
    12: { prompt: 'Zapisz enum i UUID. Sprawdź, co zrobi setObject z samym enumem.', hint: 'Enum zapisuj jako name(). UUID H2 i PostgreSQL znają wprost.', solution: M('CREATE TABLE zadania (nr UUID PRIMARY KEY, stan VARCHAR(20));', `UUID number = UUID.fromString("7b0c2a58-3f0e-4c1d-9a55-0a1b2c3d4e5f");
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO zadania VALUES (?, ?)")) {
    insert.setObject(1, number);
    insert.setString(2, State.W_TOKU.name());
    insert.executeUpdate();
}
try (PreparedStatement select = connection.prepareStatement("SELECT nr, stan FROM zadania WHERE nr = ?")) {
    select.setObject(1, number);
    try (ResultSet rows = select.executeQuery()) {
        rows.next();
        System.out.println(rows.getObject("nr", UUID.class).equals(number) + " " + State.valueOf(rows.getString("stan"))); // true W_TOKU
    }
}
try {
    query(connection, "SELECT nr FROM zadania WHERE stan = ?", State.W_TOKU);
} catch (SQLException e) {
    System.out.println("sam enum: " + e.getSQLState()); // sterownik nie wie, jak go zapisać
}`, PYT + `enum State { NOWE, W_TOKU, GOTOWE }

`) },
    13: { prompt: 'Wstaw 5000 wierszy trzema sposobami: sklejanie, prepareStatement w pętli, prepareStatement przed pętlą.', hint: 'Zmierz trzecią rundę, gdy Java jest już rozgrzana.', solution: M('CREATE TABLE t (a INT, b VARCHAR(20));', `for (int round = 0; round < 3; round++) {
    long[] times = new long[3];
    for (int way = 0; way < 3; way++) {
        long start = System.nanoTime();
        try (Statement plain = connection.createStatement(); PreparedStatement once = connection.prepareStatement("INSERT INTO t VALUES (?, ?)")) {
            for (int i = 0; i < 5000; i++) {
                if (way == 0) plain.executeUpdate("INSERT INTO t VALUES (" + i + ", 'tekst" + i + "')");
                else if (way == 1) {
                    try (PreparedStatement each = connection.prepareStatement("INSERT INTO t VALUES (?, ?)")) {
                        insert(each, i);
                    }
                } else insert(once, i);
            }
        }
        times[way] = (System.nanoTime() - start) / 1000;
    }
    if (round == 2) System.out.printf("sklejanie %d µs, w pętli %d µs, przed pętlą %d µs%n", times[0], times[1], times[2]);
}
// H2 działa w tym samym programie i sama pamięta zapytania, więc różnice są małe. Przez sieć widać je wyraźnie.`, `static void insert(PreparedStatement statement, int i) throws SQLException {
    statement.setInt(1, i);
    statement.setString(2, "tekst" + i);
    statement.executeUpdate();
}

`) },
    14: { prompt: 'Pokaż pułapkę: wartości zostają po wykonaniu. Drugi wiersz bez setString przejmie cudze dane.', hint: 'clearParameters() zamienia cichy błąd w wyjątek.', solution: M('CREATE TABLE adresy (id INT, miasto VARCHAR(20));', `try (PreparedStatement insert = connection.prepareStatement("INSERT INTO adresy VALUES (?, ?)")) {
    insert.setInt(1, 1);
    insert.setString(2, "Opole");
    insert.executeUpdate();
    insert.setInt(1, 2); // zapomniane miasto
    insert.executeUpdate();
    System.out.println("wiersz 2 ma: " + query(connection, "SELECT miasto FROM adresy WHERE id = 2")); // [Opole], po cichu
    insert.clearParameters();
    insert.setInt(1, 3);
    insert.executeUpdate();
} catch (SQLException e) {
    System.out.println("po clearParameters(): " + e.getSQLState()); // 90012
}`, PYT) },
    15: { prompt: 'Napisz metodę bind, która ustawi dowolną listę wartości i sprawdzi, czy zgadza się ich liczba.', hint: 'getParameterMetaData().getParameterCount().', solution: M(LUDZIE, `String sql = "SELECT COUNT(*) FROM pracownicy WHERE pensja BETWEEN ? AND ?";
for (List<Object> values : List.<List<Object>>of(List.of(6000, 8500), List.of(6000))) {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        bind(statement, values);
        try (ResultSet rows = statement.executeQuery()) {
            rows.next();
            System.out.println("wynik " + rows.getInt(1)); // 3
        }
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Zapytanie ma 2 miejsca, a wartości jest 1
    }
}`, `static void bind(PreparedStatement statement, List<Object> values) throws SQLException {
    int places = statement.getParameterMetaData().getParameterCount();
    if (places != values.size()) throw new IllegalArgumentException("Zapytanie ma " + places + " miejsca, a wartości jest " + values.size());
    for (int i = 0; i < places; i++) statement.setObject(i + 1, values.get(i));
}

`) },
    16: { prompt: 'Dodaj nazwane parametry: „:dzial” zamiast znaku zapytania. Brak wartości ma dać czytelny błąd.', hint: 'Wyrażenie regularne zamienia nazwy na ? i zapamiętuje kolejność.', solution: M(LUDZIE, `String sql = "SELECT imie FROM pracownicy WHERE dzial = :dzial AND pensja > :min OR pensja > 2 * :min ORDER BY id";
System.out.println(named(connection, sql, Map.of("dzial", "IT", "min", 4400))); // [Ala, Olek]
try {
    named(connection, sql, Map.of("dzial", "IT"));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // Brakuje parametru :min
}
// Gotowe rozwiązania: JdbcClient i NamedParameterJdbcTemplate ze Springa.`, PYT + `static List<String> named(Connection connection, String sql, Map<String, Object> values) throws SQLException {
    List<Object> ordered = new ArrayList<>();
    Matcher matcher = Pattern.compile(":([a-z]+)").matcher(sql); // uproszczenie: nie omija tekstów w apostrofach
    StringBuilder text = new StringBuilder();
    while (matcher.find()) {
        if (!values.containsKey(matcher.group(1))) throw new IllegalArgumentException("Brakuje parametru " + matcher.group());
        ordered.add(values.get(matcher.group(1)));
        matcher.appendReplacement(text, "?");
    }
    matcher.appendTail(text);
    return query(connection, text.toString(), ordered.toArray());
}

`) },
    17: { prompt: 'Zapisuj do logu zapytanie razem z wartościami, ale ukryj hasło i skróć długie teksty.', hint: 'Do logu podawaj numer i wartość, nigdy gotowego SQL do skopiowania.', solution: M('CREATE TABLE konta (login VARCHAR(20), skrot_hasla VARCHAR(100), opis VARCHAR(500));', `String sql = "INSERT INTO konta (login, skrot_hasla, opis) VALUES (?, ?, ?)";
Object[] values = {"ala", "$2a$10$abcdef", "bardzo długi opis ".repeat(10)};
long start = System.nanoTime();
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
    int changed = statement.executeUpdate();
    System.out.println(describe(sql, values, Set.of(2)) + ", wierszy " + changed + ", szybciej niż 1 s: " + (System.nanoTime() - start < 1_000_000_000));
}`, `static String describe(String sql, Object[] values, Set<Integer> secret) {
    List<String> shown = new ArrayList<>();
    for (int i = 0; i < values.length; i++) {
        String text = String.valueOf(values[i]);
        shown.add((i + 1) + "=" + (secret.contains(i + 1) ? "***" : text.length() > 20 ? text.substring(0, 20) + "…" : text));
    }
    return sql + " " + shown;
}

`) },
    18: { prompt: 'Zrób stronicowanie: strona i rozmiar z adresu. Nie pozwól poprosić o milion wierszy ani o stronę -1.', hint: 'LIMIT ? OFFSET ? działają z parametrami. Zakresu pilnują Math.min i Math.max.', solution: M('CREATE TABLE oferty AS SELECT x AS id FROM SYSTEM_RANGE(1, 45);', `for (int[] request : new int[][]{{1, 10}, {5, 10}, {-1, 1_000_000}}) {
    List<String> page = page(connection, request[0], request[1]);
    System.out.println("strona " + request[0] + " po " + request[1] + ": " + page.size() + " ofert od " + page.get(0)); // 10 od 1, 5 od 41, 20 od 1
}`, PYT + `static List<String> page(Connection connection, int number, int size) throws SQLException {
    int limit = Math.min(Math.max(size, 1), 20);
    int offset = (Math.max(number, 1) - 1) * limit;
    return query(connection, "SELECT id FROM oferty ORDER BY id LIMIT ? OFFSET ?", limit, offset);
}

`) },
    19: { prompt: 'Zapisz mały obrazek (bajty) i odczytaj go. Porównaj sumę kontrolną.', hint: 'setBytes i getBytes. Kolumna VARBINARY albo BLOB.', solution: M('CREATE TABLE zdjecia (nazwa VARCHAR(20) PRIMARY KEY, dane VARBINARY(100000));', `byte[] picture = new byte[50_000];
new Random(7).nextBytes(picture);
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO zdjecia VALUES (?, ?)")) {
    insert.setString(1, "kot.png");
    insert.setBytes(2, picture);
    insert.executeUpdate();
}
try (PreparedStatement select = connection.prepareStatement("SELECT dane FROM zdjecia WHERE nazwa = ?")) {
    select.setString(1, "kot.png");
    try (ResultSet rows = select.executeQuery()) {
        rows.next();
        byte[] back = rows.getBytes(1);
        System.out.println(back.length + " bajtów, te same: " + (checksum(back) == checksum(picture))); // 50000, true
    }
}
// Duże pliki trzymaj na dysku lub w magazynie plików, a w bazie tylko ich adres.`, `static long checksum(byte[] data) {
    CRC32 crc = new CRC32();
    crc.update(data);
    return crc.getValue();
}

`, ['java.util.zip.CRC32']) },
    20: { prompt: 'Szukaj par wartości: imię i dział muszą pasować razem, dla kilku par naraz.', hint: 'WHERE (imie, dzial) IN ((?, ?), (?, ?)).', solution: M(LUDZIE, `record Pair(String name, String department) { }
List<Pair> pairs = List.of(new Pair("Ala", "IT"), new Pair("Ewa", "IT"), new Pair("Zoe", "HR"));
String marks = String.join(", ", Collections.nCopies(pairs.size(), "(?, ?)"));
Object[] values = pairs.stream().flatMap(pair -> Stream.of(pair.name(), pair.department())).toArray();
System.out.println("razem: " + query(connection, "SELECT imie FROM pracownicy WHERE (imie, dzial) IN (" + marks + ") ORDER BY id", values)); // [Ala, Zoe]
System.out.println("osobno: " + query(connection, "SELECT imie FROM pracownicy WHERE imie IN ('Ala', 'Ewa', 'Zoe') AND dzial IN ('IT', 'HR') ORDER BY id")); // także Ewa z HR`, PYT) },
    21: { prompt: 'Sprawdź przy starcie aplikacji, czy wszystkie zapytania pasują do bazy, bez ich wykonywania.', hint: 'prepareStatement w H2 sprawdza tabele i kolumny od razu.', solution: M(LUDZIE, `Map<String, String> queries = new LinkedHashMap<>();
queries.put("znajdź", "SELECT imie FROM pracownicy WHERE id = ?");
queries.put("usuń", "DELETE FROM pracownicy WHERE id = ?");
queries.put("awans", "UPDATE pracownicy SET stanowisko = ? WHERE id = ?");
for (var entry : queries.entrySet()) {
    try (PreparedStatement statement = connection.prepareStatement(entry.getValue())) {
        System.out.println(entry.getKey() + ": w porządku, parametrów " + statement.getParameterMetaData().getParameterCount());
    } catch (SQLException e) {
        System.out.println(entry.getKey() + ": nie pasuje do bazy, " + e.getSQLState()); // 42S22
    }
}
System.out.println("nic nie usunięto: " + query(connection, "SELECT COUNT(*) FROM pracownicy")); // [5]
// Inne sterowniki czasem sprawdzają dopiero przy wykonaniu, wtedy pomoże getMetaData().`, PYT) },
    22: { prompt: 'Zapisz ceny z trzema miejscami po przecinku do kolumny DECIMAL(10,2). Wykryj zgubione grosze przed zapisem.', hint: 'setScale(2, RoundingMode.UNNECESSARY) rzuca wyjątek.', solution: M('CREATE TABLE ceny (kwota DECIMAL(10,2));', `for (String text : List.of("1.20", "1.239")) {
    BigDecimal price = new BigDecimal(text);
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO ceny VALUES (?)")) {
        insert.setBigDecimal(1, price);
        insert.executeUpdate(); // baza zaokrągli po cichu
    }
    try {
        price.setScale(2, RoundingMode.UNNECESSARY);
        System.out.println(text + ": mieści się");
    } catch (ArithmeticException e) {
        System.out.println(text + ": baza zapisałaby inną kwotę");
    }
}
System.out.println("w bazie: " + query(connection, "SELECT kwota FROM ceny ORDER BY kwota")); // [1.20, 1.24]`, PYT) },
    23: { prompt: 'Zrób logowanie: hasło trzymaj jako skrót z solą, a login podawaj przez parametr. Spróbuj też ataku.', hint: 'PBKDF2 z JDK. Ten sam komunikat dla złego loginu i hasła.', solution: M('CREATE TABLE konta (login VARCHAR(40) PRIMARY KEY, sol VARBINARY(16), skrot VARBINARY(32));', `byte[] salt = new byte[16];
new SecureRandom().nextBytes(salt);
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO konta VALUES (?, ?, ?)")) {
    insert.setString(1, "ala");
    insert.setBytes(2, salt);
    insert.setBytes(3, hash("kwiatek7", salt));
    insert.executeUpdate();
}
for (String[] attempt : new String[][]{{"ala", "kwiatek7"}, {"ala", "zle"}, {"ala' --", "cokolwiek"}, {"nikt", "x"}}) {
    System.out.println(attempt[0] + ": " + (login(connection, attempt[0], attempt[1]) ? "witaj" : "zły login lub hasło"));
}`, `static byte[] hash(String password, byte[] salt) throws Exception {
    PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 100_000, 256);
    return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
}

static boolean login(Connection connection, String login, String password) throws Exception {
    try (PreparedStatement select = connection.prepareStatement("SELECT sol, skrot FROM konta WHERE login = ?")) {
        select.setString(1, login);
        try (ResultSet rows = select.executeQuery()) {
            if (!rows.next()) {
                hash(password, new byte[16]); // podobny czas odpowiedzi, gdy loginu nie ma
                return false;
            }
            return MessageDigest.isEqual(rows.getBytes("skrot"), hash(password, rows.getBytes("sol")));
        }
    }
}

`, ['java.security.MessageDigest', 'java.security.SecureRandom', 'javax.crypto.SecretKeyFactory', 'javax.crypto.spec.PBEKeySpec']) },
    24: { prompt: 'Zapisz „dodaj albo zmień”: nowy produkt wstaw, a istniejącemu podnieś ilość. Całość jednym zapytaniem.', hint: 'MERGE INTO … USING (VALUES (?, ?)). W PostgreSQL ON CONFLICT DO UPDATE.', solution: M("CREATE TABLE magazyn (kod VARCHAR(10) PRIMARY KEY, ile INT); INSERT INTO magazyn VALUES ('A1', 5);", `String sql = """
        MERGE INTO magazyn m
        USING (VALUES (CAST(? AS VARCHAR(10)), CAST(? AS INT))) nowe (kod, ile) ON m.kod = nowe.kod
        WHEN MATCHED THEN UPDATE SET ile = m.ile + nowe.ile
        WHEN NOT MATCHED THEN INSERT VALUES (nowe.kod, nowe.ile)
        """;
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    for (Object[] delivery : new Object[][]{{"A1", 3}, {"B2", 7}, {"B2", 1}}) {
        statement.setString(1, (String) delivery[0]);
        statement.setInt(2, (Integer) delivery[1]);
        statement.executeUpdate();
    }
}
System.out.println(query(connection, "SELECT kod || '=' || ile FROM magazyn ORDER BY kod")); // [A1=8, B2=8]`, PYT) },
    25: { prompt: 'Trzymaj przygotowane zapytania w małej pamięci podręcznej: ten sam tekst ma dać ten sam obiekt, a najstarszy wypada.', hint: 'LinkedHashMap z removeEldestEntry. Wyrzucany obiekt zamknij.', solution: M(LUDZIE, `try (Cache cache = new Cache(connection, 2)) {
    PreparedStatement first = cache.get("SELECT imie FROM pracownicy WHERE id = ?");
    cache.get("SELECT COUNT(*) FROM pracownicy");
    System.out.println("drugi raz ten sam: " + (cache.get("SELECT imie FROM pracownicy WHERE id = ?") == first)); // true
    PreparedStatement count = cache.get("SELECT COUNT(*) FROM pracownicy");
    cache.get("SELECT MAX(pensja) FROM pracownicy"); // trzeci tekst wypycha najdawniej używany
    System.out.println("zamknięte: pierwszy " + first.isClosed() + ", drugi " + count.isClosed() + ", przygotowań " + cache.prepared); // true, false, 3
}
// Sterowniki PostgreSQL i MySQL mają taką pamięć w sobie, trzeba ją tylko włączyć lub dobrać rozmiar.`, `static class Cache implements AutoCloseable {
    private final Connection connection;
    private final Map<String, PreparedStatement> statements;
    int prepared;

    Cache(Connection connection, int size) {
        this.connection = connection;
        statements = new LinkedHashMap<>(16, 0.75f, true) { // kolejność według ostatniego użycia
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, PreparedStatement> eldest) {
                if (size() <= size) return false;
                try {
                    eldest.getValue().close();
                } catch (SQLException e) {
                    throw new IllegalStateException(e);
                }
                return true;
            }
        };
    }

    PreparedStatement get(String sql) throws SQLException {
        PreparedStatement statement = statements.get(sql);
        if (statement == null) {
            statement = connection.prepareStatement(sql);
            prepared++;
            statements.put(sql, statement);
        }
        return statement;
    }

    @Override
    public void close() throws SQLException {
        for (PreparedStatement statement : statements.values()) statement.close();
    }
}

`) },
    26: { prompt: 'Lista ma 10 000 numerów, a baza przyjmuje ograniczoną liczbę parametrów. Podziel ją na porcje po 1000.', hint: 'subList w pętli. Ostatnią porcję, inną długością, obsłuż tak samo.', solution: M('CREATE TABLE oferty (id INT PRIMARY KEY) AS SELECT x * 2 FROM SYSTEM_RANGE(1, 8000);', `List<Integer> wanted = IntStream.rangeClosed(1, 10_500).boxed().toList();
int found = 0, queries = 0;
for (int from = 0; from < wanted.size(); from += 1000) {
    List<Integer> part = wanted.subList(from, Math.min(from + 1000, wanted.size()));
    String marks = String.join(", ", Collections.nCopies(part.size(), "?"));
    found += query(connection, "SELECT id FROM oferty WHERE id IN (" + marks + ")", part.toArray()).size();
    queries++;
}
System.out.println("zapytań " + queries + ", znalezionych " + found); // 11, 5250
// PostgreSQL przyjmie najwyżej 65 535 parametrów w jednym zapytaniu, SQL Server 2100.`, PYT) },
    27: { prompt: 'Napisz klasę EmployeeRepository: dodaj, znajdź po numerze, zmień pensję, usuń. Metody mają mówić, czy się udało.', hint: 'Optional dla szukania, boolean dla zmian.', solution: M('CREATE TABLE pracownicy (id INT PRIMARY KEY, imie VARCHAR(20), pensja DECIMAL(10,2));', `EmployeeRepository repository = new EmployeeRepository(connection);
repository.add(new Employee(1, "Ala", new BigDecimal("9000.00")));
System.out.println(repository.find(1));
System.out.println("zmiana: " + repository.changeSalary(1, new BigDecimal("9500.00")) + ", obcy numer: " + repository.changeSalary(9, BigDecimal.ONE)); // true, false
System.out.println(repository.find(1).orElseThrow().salary() + ", usunięto: " + repository.remove(1) + ", teraz: " + repository.find(1)); // Optional.empty`, `record Employee(int id, String name, BigDecimal salary) { }

record EmployeeRepository(Connection connection) {
    void add(Employee employee) throws SQLException {
        update("INSERT INTO pracownicy VALUES (?, ?, ?)", employee.id(), employee.name(), employee.salary());
    }

    Optional<Employee> find(int id) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("SELECT id, imie, pensja FROM pracownicy WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet rows = statement.executeQuery()) {
                return rows.next() ? Optional.of(new Employee(rows.getInt("id"), rows.getString("imie"), rows.getBigDecimal("pensja"))) : Optional.empty();
            }
        }
    }

    boolean changeSalary(int id, BigDecimal salary) throws SQLException {
        return update("UPDATE pracownicy SET pensja = ? WHERE id = ?", salary, id) == 1;
    }

    boolean remove(int id) throws SQLException {
        return update("DELETE FROM pracownicy WHERE id = ?", id) == 1;
    }

    private int update(String sql, Object... values) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
            return statement.executeUpdate();
        }
    }
}

`) },
    28: { prompt: 'Sprawdź, co się dzieje przy złym typie: tekst „2” dla kolumny INT, tekst „dwa” i imię za długie.', hint: '22018 to nieudana zamiana, 22001 za długi tekst.', solution: M(LUDZIE, `System.out.println("\\"2\\" jako numer: " + query(connection, "SELECT imie FROM pracownicy WHERE id = ?", "2")); // H2 zamieni na liczbę
for (String[] data : new String[][]{{"SELECT imie FROM pracownicy WHERE id = ?", "dwa"}, {"SELECT imie FROM pracownicy WHERE urodziny > ?", "31.12.1990"}}) {
    try {
        query(connection, data[0], data[1]);
    } catch (SQLException e) {
        System.out.println(data[1] + ": " + e.getSQLState());
    }
}
try (PreparedStatement update = connection.prepareStatement("UPDATE pracownicy SET imie = ? WHERE id = 1")) {
    update.setString(1, "Aleksandra Anna Maria");
    update.executeUpdate();
} catch (SQLException e) {
    System.out.println("za długie: " + e.getSQLState()); // 22001
}
// PostgreSQL odrzuci już setString dla kolumny INT. Używaj metody zgodnej z typem.`, PYT) },
    29: { prompt: 'Zrób z wyszukiwarki API: parametry przychodzą jako teksty z adresu. Złe wartości odrzuć przed zapytaniem.', hint: 'Zamień tekst na liczbę lub datę w Javie i zbierz błędy do listy.', solution: M(LUDZIE, `for (Map<String, String> request : List.of(Map.of("min", "6000", "od", "1990-01-01"), Map.of("min", "duzo", "od", "1990-13-01"), Map.<String, String>of())) {
    System.out.println(new TreeMap<>(request) + " -> " + handle(connection, request));
}`, PYT + `static String handle(Connection connection, Map<String, String> request) throws SQLException {
    List<String> errors = new ArrayList<>(), conditions = new ArrayList<>(List.of("1 = 1"));
    List<Object> values = new ArrayList<>();
    if (request.containsKey("min")) try {
        values.add(new BigDecimal(request.get("min")));
        conditions.add("pensja >= ?");
    } catch (NumberFormatException e) {
        errors.add("min musi być liczbą");
    }
    if (request.containsKey("od")) try {
        values.add(LocalDate.parse(request.get("od")));
        conditions.add("urodziny >= ?");
    } catch (DateTimeParseException e) {
        errors.add("od musi być datą RRRR-MM-DD");
    }
    if (!errors.isEmpty()) return "400 " + errors;
    return "200 " + query(connection, "SELECT imie FROM pracownicy WHERE " + String.join(" AND ", conditions) + " ORDER BY id", values.toArray());
}

`, ['java.time.format.DateTimeParseException']) },
    30: { prompt: 'Zbuduj mały pomocnik SQL: metody query i update z parametrami, zamiana wiersza na obiekt, mierzenie czasu i czytelne błędy z treścią zapytania.', hint: 'Interfejs RowReader<T>. Tak działa JdbcTemplate.', solution: M(LUDZIE, `Sql sql = new Sql(connection);
System.out.println(sql.query("SELECT imie, pensja FROM pracownicy WHERE dzial = ? ORDER BY pensja DESC", rows -> new Employee(rows.getString(1), rows.getBigDecimal(2)), "HR"));
System.out.println("podwyżka dla " + sql.update("UPDATE pracownicy SET pensja = pensja * ? WHERE dzial = ?", new BigDecimal("1.10"), "HR")); // 2
System.out.println("najwyższa: " + sql.query("SELECT MAX(pensja) FROM pracownicy", rows -> rows.getBigDecimal(1)).get(0));
try {
    sql.update("DELETE FROM pracownicyy WHERE id = ?", 1);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
System.out.println("zapytań: " + sql.count);`, `record Employee(String name, BigDecimal salary) { }

interface RowReader<T> {
    T read(ResultSet rows) throws SQLException;
}

interface Action<T> {
    T run(PreparedStatement statement) throws SQLException;
}

static class Sql {
    private final Connection connection;
    int count;

    Sql(Connection connection) {
        this.connection = connection;
    }

    <T> List<T> query(String sql, RowReader<T> reader, Object... values) {
        return run(sql, values, statement -> {
            try (ResultSet rows = statement.executeQuery()) {
                List<T> result = new ArrayList<>();
                while (rows.next()) result.add(reader.read(rows));
                return result;
            }
        });
    }

    int update(String sql, Object... values) {
        return run(sql, values, PreparedStatement::executeUpdate);
    }

    private <T> T run(String sql, Object[] values, Action<T> action) {
        long start = System.nanoTime();
        count++;
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
            T result = action.run(statement);
            long ms = (System.nanoTime() - start) / 1_000_000;
            if (ms > 200) System.out.println("wolne zapytanie, " + ms + " ms: " + sql);
            return result;
        } catch (SQLException e) {
            throw new IllegalStateException("Błąd " + e.getSQLState() + " w: " + sql, e);
        }
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Jak powstaje PreparedStatement?', ['new PreparedStatement(sql)', 'connection.prepareStatement(sql)', 'statement.prepare()', 'DriverManager.prepareStatement(sql, dane)'], 'Tekst SQL podajesz od razu, przy tworzeniu. Potem dokładasz same wartości.'),
    2: Q('D', 'Jakim znakiem zaznacza się miejsce na wartość?', ['%', '#', '$1', '?'], 'Nazwy z dwukropkiem, np. :id, dodają dopiero biblioteki, takie jak Spring.'),
    3: Q('D', 'Jaki numer ma pierwszy znak zapytania?', ['0', '-1', 'Dowolny', '1'], 'JDBC liczy od 1, także kolumny wyniku. To inaczej niż w tablicach.'),
    4: Q('D', 'Czemu PreparedStatement chroni przed SQL Injection?', ['Szyfruje dane', 'Usuwa apostrofy', 'Sprawdza hasło', 'Baza dostaje polecenie i dane osobno'], 'Gdy przychodzi wartość, treść polecenia jest już ustalona.'),
    5: Q('B', "setString(1, \"x' OR '1'='1\"). Co zrobi baza?", ['Zwróci wszystkie wiersze', 'Poszuka dokładnie takiego tekstu', 'Zgłosi błąd składni', 'Usunie apostrofy i poszuka samego x'], 'Nikt nie ma takiego imienia, więc wynik będzie pusty.'),
    6: Q('B', 'Kolumna DATE i LocalDate. Jak zamienić po staremu?', ['LocalDate.toDate()', 'java.sql.Date.valueOf(localDate)', 'new Date(localDate)', 'Date.parse(localDate.toString())'], 'Dziś prościej: setObject(1, localDate). Obsługują to nowe sterowniki.'),
    7: Q('A', 'Kolumna TIMESTAMP i LocalDateTime. Jak zamienić po staremu?', ['Timestamp.valueOf(dateTime)', 'dateTime.toTimestamp()', 'new Timestamp()', 'Date.valueOf(dateTime.toLocalDate())'], 'Ostatnia odpowiedź zgubiłaby godzinę. Nowszy sposób to setObject(1, dateTime).'),
    8: Q('D', 'Która metoda pozwala podać typ z java.sql.Types?', ['setType()', 'setString()', 'setInt()', 'setObject(numer, wartość, typ)'], 'Przydaje się, gdy wartość może być null, a baza chce znać typ.'),
    9: Q('C', 'Jak zapisać brak wartości w kolumnie DATE?', ['setString(1, "null")', 'setInt(1, 0)', 'setNull(1, Types.DATE)', 'Pominąć ten parametr i wykonać zapytanie'], 'Działa też setObject(1, null). Tekst "null" to zwykły napis.'),
    10: Q('C', 'Co robi clearParameters()?', ['Usuwa wiersze', 'Zamyka zapytanie', 'Zapomina ustawione wartości', 'Usuwa znaki zapytania z tekstu SQL'], 'Dzięki temu zapomniany set… skończy się wyjątkiem, a nie starymi danymi.'),
    11: J('A', 'Co wypisze:', ['Olek', 'Ala', 'null', 'Błąd'], 'Pod pierwszy znak zapytania trafiła dwójka.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT imie FROM ludzie WHERE id = ?");\nstatement.setInt(1, 2);\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getString(1));', [L]),
    12: J('C', 'Co się stanie?', ['Wypisze Ala', 'Wypisze null', 'SQLException przy setInt', 'Wypisze Olek, bo liczy od zera'], 'Numeracja zaczyna się od 1, więc numeru 0 nie ma.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT imie FROM ludzie WHERE id = ?");\nstatement.setInt(0, 1);\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getString(1));', [L], { ocz: 'BLAD 90008' }),
    13: J('C', 'Co się stanie?', ['Wypisze true', 'Wypisze false', 'SQLException, brak wartości', 'Baza przyjmie za drugi parametr zero'], 'Każdy znak zapytania musi dostać wartość przed wykonaniem.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT * FROM ludzie WHERE id = ? AND wiek > ?");\nstatement.setInt(1, 1);\nSystem.out.println(statement.executeQuery().next());', [L], { ocz: 'BLAD 90012' }),
    14: J('B', 'Co się stanie?', ['Wypisze true', 'SQLException przy setString', 'Wypisze false', 'Znajdzie osobę o imieniu ?'], 'W apostrofach ? jest zwykłym znakiem, więc zapytanie nie ma żadnego miejsca na wartość.', "PreparedStatement statement = connection.prepareStatement(\n    \"SELECT * FROM ludzie WHERE imie = '?'\");\nstatement.setString(1, \"Ala\");\nSystem.out.println(statement.executeQuery().next());", [L], { ocz: 'BLAD 90008' }),
    15: J('C', 'Ewa ma wiek NULL. Co wypisze:', ['1', '3', '0', 'Błąd'], 'Porównanie z NULL nigdy nie jest prawdą, także przez parametr. Potrzebne jest IS NULL.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT COUNT(*) FROM ludzie WHERE wiek = ?");\nstatement.setObject(1, null);\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getInt(1));', [L]),
    16: J('A', 'Co się stanie?', ['NullPointerException', 'Zapisze NULL', 'Zapisze 0', 'SQLException z bazy danych'], 'setInt przyjmuje int, a Java nie zrobi liczby z null. Użyj setObject.', 'Integer age = null;\nPreparedStatement statement = connection.prepareStatement(\n    "UPDATE ludzie SET wiek = ? WHERE id = 1");\nstatement.setInt(1, age);\nSystem.out.println(statement.executeUpdate());', [L], { ocz: 'BLAD NullPointerException' }),
    17: J('C', 'Co wypisze:', ['Ala Olek', 'Ala null', 'Ala Ala', 'Błąd, brak wartości'], 'Wartości zostają po wykonaniu, więc drugi raz poszło to samo pytanie.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT imie FROM ludzie WHERE id = ?");\nstatement.setInt(1, 1);\nfor (int i = 0; i < 2; i++) {\n    ResultSet rows = statement.executeQuery();\n    rows.next();\n    System.out.println(rows.getString(1));\n}', [L]),
    18: J('B', 'Co się stanie?', ['Wypisze 2', 'SQLException', 'Wypisze 1', 'Wypisze oba wyniki po kolei'], 'PreparedStatement ma już swój tekst. Wywołuj executeQuery() z pustym nawiasem.', 'PreparedStatement statement = connection.prepareStatement("SELECT 1");\nResultSet rows = statement.executeQuery("SELECT 2");\nrows.next();\nSystem.out.println(rows.getInt(1));', [], { ocz: 'BLAD 90130' }),
    19: J('A', 'Co wypisze:', ['2', '0', '1', '3'], 'Procenty dokleja Java, a w SQL stoi sam znak ?. Małe „l” mają Ala i Olek.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT COUNT(*) FROM ludzie WHERE imie LIKE ?");\nstatement.setString(1, "%l%");\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getInt(1));', [L]),
    20: J('D', 'Co się stanie?', ['Wypisze 2', 'Wypisze 0', 'Wypisze 3', 'SQLException, zła wartość'], 'Jeden znak zapytania to jedna wartość. Tekstu "1,2" nie da się zamienić na liczbę.', 'PreparedStatement statement = connection.prepareStatement(\n    "SELECT COUNT(*) FROM ludzie WHERE id IN (?)");\nstatement.setString(1, "1,2");\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getInt(1));', [L], { ocz: 'BLAD 22018' }),
    21: J('C', 'Co wypisze:', ['?', '(?)', '?, ?, ?', '1, 2, 3'], 'Tyle znaków zapytania, ile elementów na liście. Wstawiasz je do IN (…).', 'List<Integer> ids = List.of(1, 2, 3);\nSystem.out.println(String.join(", ", Collections.nCopies(ids.size(), "?")));'),
    22: J('A', 'Co się stanie?', ['SQLException już przy prepareStatement', 'Wypisze 3', 'Wypisze 0', 'Znak ? zostanie zamieniony na nazwę'], 'Bez nazwy tabeli baza nie zrozumie polecenia. Znak ? zastępuje tylko wartości.', 'PreparedStatement statement = connection.prepareStatement("SELECT COUNT(*) FROM ?");\nstatement.setString(1, "ludzie");\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getInt(1));', [L], { ocz: 'BLAD 42001' }),
    23: J('D', 'Ktoś zamienił parametry miejscami. Co wypisze:', ['1', 'Błąd', '-1', '0'], 'Szukano osoby numer 40, a takiej nie ma. Baza nie wie, że to pomyłka.', 'PreparedStatement statement = connection.prepareStatement(\n    "UPDATE ludzie SET wiek = ? WHERE id = ?");\nstatement.setInt(1, 1);   // miał być wiek 40\nstatement.setInt(2, 40);  // miał być numer 1\nSystem.out.println(statement.executeUpdate());', [L]),
    24: J('A', 'Co wypisze:', ["O'Connor", "O''Connor", 'OConnor', 'Błąd składni'], 'Apostrof przechodzi bez zmian, bo nie jest częścią polecenia.', 'connection.createStatement().execute("CREATE TABLE k (nazwisko VARCHAR(20))");\nPreparedStatement insert = connection.prepareStatement("INSERT INTO k VALUES (?)");\ninsert.setString(1, "O\'Connor");\ninsert.executeUpdate();\nResultSet rows = connection.createStatement().executeQuery("SELECT nazwisko FROM k");\nrows.next();\nSystem.out.println(rows.getString(1));'),
    25: J('C', 'Kolumna DECIMAL(10,2). Co wypisze:', ['1.239', '1.23', '1.24', 'Błąd, za dużo cyfr'], 'H2 zaokrągla po cichu. Zaokrąglaj sam, przed zapisem.', 'connection.createStatement().execute("CREATE TABLE c (kwota DECIMAL(10,2))");\nPreparedStatement insert = connection.prepareStatement("INSERT INTO c VALUES (?)");\ninsert.setBigDecimal(1, new BigDecimal("1.239"));\ninsert.executeUpdate();\nResultSet rows = connection.createStatement().executeQuery("SELECT kwota FROM c");\nrows.next();\nSystem.out.println(rows.getBigDecimal(1));'),
    26: J('A', 'Co wypisze:', ['2026-05-01', '01.05.2026', '2026-05-01T00:00', 'Błąd, zły typ'], 'Nowe sterowniki znają LocalDate w obie strony.', 'PreparedStatement statement = connection.prepareStatement("SELECT CAST(? AS DATE)");\nstatement.setObject(1, LocalDate.of(2026, 5, 1));\nResultSet rows = statement.executeQuery();\nrows.next();\nSystem.out.println(rows.getObject(1, LocalDate.class));'),
    27: Q('A', 'W pętli wstawiasz 1000 wierszy. Gdzie wywołać prepareStatement?', ['Raz, przed pętlą', 'W każdym obrocie', 'Po pętli', 'W każdym obrocie na nowym połączeniu'], 'W pętli zmieniasz tylko wartości, więc baza analizuje tekst jeden raz.'),
    28: Q('B', 'Sortowanie po kolumnie wybranej przez użytkownika. Jak?', ['ORDER BY ?', 'Wybór z listy dozwolonych nazw', 'setString(1, "cena DESC")', 'Dwa znaki zapytania: kolumna i kierunek'], 'Nazwa kolumny to część polecenia, a nie wartość.'),
    29: Q('B', "Jak poprawić WHERE tytul LIKE '%?%'?", ['LIKE "%?%"', 'LIKE ? i setString(1, "%" + text + "%")', 'LIKE %?%', 'LIKE ? i osobny parametr na każdy procent'], 'Znak zapytania musi stać sam, bez apostrofów.'),
    30: Q('D', 'Użytkownik szuka „50%”. Co zrobi zwykłe LIKE?', ['Błąd', 'Nic nie znajdzie', 'Znajdzie tylko 50%', 'Znajdzie też 500 i 50 zł'], 'Procent znaczy „dowolny ciąg”. Poprzedź go ukośnikiem i dodaj ESCAPE.'),
    31: Q('D', 'Lista do IN bywa pusta. Co zrobić?', ['Wysłać IN ()', 'Wstawić IN (0)', 'Wysłać IN (null)', 'Oddać pusty wynik bez pytania bazy'], 'IN () to w wielu bazach błąd składni, a wynik i tak znasz z góry.'),
    32: Q('B', 'Lista ma 100 000 numerów. Co lepsze niż tyle znaków zapytania?', ['Dłuższy tekst SQL', 'Porcje, tablica albo tabela tymczasowa', 'Sto tysięcy zapytań', 'Większy limit czasu dla zapytania'], 'Bazy mają limit parametrów, np. PostgreSQL 65 535.'),
    33: Q('B', 'Kwoty pieniędzy. Która metoda?', ['setFloat', 'setBigDecimal', 'setDouble', 'setString z przecinkiem i symbolem zł'], 'Double nie zapisze dokładnie 0,1, więc grosze zaczną się rozjeżdżać.'),
    34: Q('D', 'Enum Status zapisujesz do kolumny VARCHAR. Najlepiej:', ['setInt(1, status.ordinal())', 'setObject(1, status)', 'setString(1, "Status")', 'setString(1, status.name())'], 'ordinal() zmieni znaczenie, gdy ktoś dopisze nową wartość w środku.'),
    35: Q('D', 'Czy PreparedStatement przyspiesza jedno pojedyncze zapytanie?', ['Dziesięć razy', 'Zawsze dwa razy', 'Tak, bo pomija dysk', 'Zwykle nie, zysk jest przy powtórkach'], 'Używasz go i tak, bo chodzi o bezpieczeństwo i poprawność.'),
    36: Q('D', 'Co widać w logu Hibernate: where e.id=?', ['Błąd', 'Brak wartości w kodzie', 'Atak', 'Zapytanie z parametrem, bez wartości'], 'Wartości włącza osobne ustawienie. Uważaj na dane osobowe w logach.'),
    37: Q('B', 'Czy tekst z danymi w PreparedStatement może być sklejony?', ['Tak, to już bezpieczne', 'Nie, wtedy ochrona znika', 'Tak, jeśli są tam znaki ?', 'Tak, bo prepareStatement usuwa ataki'], 'prepareStatement("… WHERE id = " + id) jest tak samo groźne jak Statement.'),
    38: Q('D', 'Jak numerować parametry, gdy zapytanie często się zmienia?', ['Na stałe: 1, 2, 3', 'Od końca', 'Losowo', 'Przez index++, w kolejności z SQL'], 'Dopisanie warunku w środku nie wymaga wtedy przenumerowania wszystkiego.'),
    39: Q('D', 'Co daje JdbcClient ze Springa zamiast ?', ['Własną bazę', 'Szybszy SQL', 'Brak SQL', 'Nazwane parametry, np. :email'], 'Nie pomylisz kolejności, a jedną wartość możesz użyć kilka razy.'),
    40: Q('A', 'Ta sama wartość stoi w zapytaniu dwa razy: a = ? OR b = ?. Co w zwykłym JDBC?', ['Ustawić ją dwa razy', 'Raz wystarczy', 'Nie da się', 'Ustawić pod numerem 0, dla wszystkich'], 'Każdy znak zapytania to osobne miejsce z własnym numerem.'),
    41: Q('C', 'Czego nie zastąpisz znakiem zapytania?', ['Daty', 'Liczby w LIMIT', 'Słowa ASC lub DESC', 'Tekstu, którego szukasz'], 'To część polecenia. Wybierz w Javie jedną z dwóch stałych.'),
    42: Q('C', 'Czy LIMIT ? OFFSET ? zadziała?', ['Nigdy', 'Tylko w MySQL', 'Tak, w popularnych bazach', 'Tak, ale tylko z parametrem typu String'], 'To zwykłe liczby. Ogranicz je w Javie, by nikt nie poprosił o milion wierszy.'),
    43: Q('D', 'Warunki wyszukiwania są opcjonalne. Dobry sposób?', ['Osobna metoda dla każdej kombinacji', 'Sklejanie wartości', 'Pobranie całej tabeli', 'Lista warunków i lista wartości, rosną razem'], 'Kolejność wartości zawsze zgadza się wtedy z kolejnością znaków zapytania.'),
    44: Q('B', 'Zapytanie ma „WHERE (? IS NULL OR dzial = ?)”. Jaka jest wada?', ['Nie działa', 'Baza może wybrać gorszy plan', 'Zwraca zawsze wszystko', 'Trzeba znać wartości przy kompilacji'], 'Wygodne przy małych tabelach. Przy dużych lepiej dokładać warunki w Javie.'),
    45: Q('D', 'Pole „bez działu” i parametr null. Jaki warunek zadziała dla obu przypadków?', ['dzial = ?', 'dzial LIKE ?', 'dzial <> ?', 'dzial IS NOT DISTINCT FROM ?'], 'Ten zapis traktuje dwa braki jako równe. W MySQL służy do tego <=>.'),
    46: Q('A', 'Kto zamyka PreparedStatement?', ['Ty, najlepiej przez try', 'Nikt', 'Baza po minucie', 'Zamyka się po pierwszym wykonaniu'], 'Niezamknięte zapytania zajmują pamięć po stronie serwera.'),
    47: Q('D', 'Czy jeden PreparedStatement może być używany przez dwa wątki naraz?', ['Tak', 'Tak, w PostgreSQL', 'Tak, gdy jest static', 'Nie, pomieszają się wartości'], 'Wątek A ustawi parametr, a wykona go wątek B.'),
    48: Q('D', 'Co jest nie tak: "WHERE id = ?" i setString(1, "7") w PostgreSQL?', ['Nic', 'Numer parametru', 'Brak średnika', 'Baza nie porówna liczby z tekstem'], 'Użyj setInt. H2 zamieni tekst po cichu, więc test przejdzie, a produkcja nie.'),
    49: Q('A', 'Jak sprawdzić liczbę miejsc na wartości?', ['getParameterMetaData().getParameterCount()', 'sql.length()', 'getUpdateCount()', 'Policzyć przecinki w całym tekście'], 'Przydatne w pomocniczych metodach, które ustawiają listę wartości.'),
    50: Q('A', 'Zapytanie nic nie znajduje, a dane są. Co sprawdzisz najpierw?', ['Wartości i ich kolejność', 'Wersję Javy', 'Rozmiar bazy', 'Kolor składni w edytorze kodu'], 'Wypisz numer i wartość każdego parametru. Często winna jest spacja albo wielka litera.'),
    51: Q('B', 'Nazwa „ Ala ” ze spacjami trafia do parametru. Co się stanie?', ['Spacje znikną', 'Baza szuka razem ze spacjami', 'Błąd', 'Znajdzie Alę, bo spacje się nie liczą'], 'Parametr niczego nie poprawia. Użyj strip() przed zapisem i szukaniem.'),
    52: Q('C', 'Co loguje dobre narzędzie do SQL?', ['Hasła', 'Tylko liczbę zapytań', 'Zapytanie, wartości bez tajemnic i czas', 'Całą zawartość tabel po każdej zmianie'], 'Pola takie jak hasło, token i PESEL zastąp gwiazdkami.'),
    53: Q('D', 'Czemu nie budować w logu „gotowego SQL” z wartościami?', ['Bo jest za długi', 'Bo nie da się', 'Bo log tego zabrania', 'Ktoś go skopiuje i uruchomi, a wartość może być złośliwa'], 'Lepiej: zapytanie i osobno lista wartości.'),
    54: Q('C', 'Zapis dużego pliku do kolumny BLOB. Która metoda nie wczyta go całego do pamięci?', ['setBytes', 'setString', 'setBinaryStream', 'setObject z całą tablicą bajtów'], 'Sterownik czyta ze strumienia po kawałku, o ile to obsługuje.'),
    55: Q('C', 'Co robi baza z tekstem zapytania, które już zna?', ['Odrzuca', 'Czyta od nowa zawsze', 'Może użyć gotowego planu', 'Zapisuje wynik i nigdy go nie odświeża'], 'Tekst musi być ten sam, a tak jest właśnie dzięki znakom zapytania.'),
    56: Q('B', 'Dziesięć tysięcy różnych tekstów SQL na godzinę. Jaki skutek dla bazy?', ['Żaden', 'Pamięć na plany zapełnia się śmieciami', 'Tabele rosną', 'Indeksy przestają być potrzebne'], 'Ze znakiem ? byłby to jeden tekst i jeden plan.'),
    57: Q('D', 'IN z listą o różnej długości daje wiele tekstów SQL. Co ogranicza ich liczbę?', ['Dłuższy limit czasu', 'Brak indeksu', 'Zmiana nazw kolumn', 'id = ANY(?) z tablicą'], 'Tekst jest wtedy zawsze ten sam. Działa np. w PostgreSQL i H2.'),
    58: Q('C', 'Kiedy PostgreSQL przygotowuje zapytanie na serwerze na stałe?', ['Od razu', 'Nigdy', 'Domyślnie po kilku użyciach tego samego obiektu', 'Dopiero po ponownym uruchomieniu serwera'], 'Decyduje ustawienie prepareThreshold, domyślnie 5.'),
    59: Q('C', 'Czy parametry ukrywają dane przed osobą podsłuchującą sieć?', ['Tak', 'Tak, bo są osobno', 'Nie, od tego jest szyfrowanie połączenia', 'Tak, jeśli wartość ma ponad 8 znaków'], 'Włącz TLS do bazy, np. sslmode=verify-full.'),
    60: Q('D', 'Formularz podaje wiek „abc”. Kiedy to wykryć?', ['W bazie', 'Nigdy', 'Przy odczycie', 'W Javie, zanim powstanie zapytanie'], 'Użytkownik dostanie jasny komunikat, a nie błąd serwera.'),
    61: Q('A', 'Czy parametry sprawdzają sens danych, np. wiek -5?', ['Nie, to robi Twój kod i CHECK w bazie', 'Tak', 'Tylko w H2', 'Tak, gdy użyjesz setInt zamiast setObject'], 'PreparedStatement pilnuje tylko, żeby dane zostały danymi.'),
    62: Q('B', 'Zmieniasz tylko przysłane pola (PATCH). Skąd nazwy kolumn w SET?', ['Prosto z żądania', 'Z listy dozwolonych w kodzie', 'Z parametru ?', 'Z nagłówka przeglądarki klienta'], 'Inaczej ktoś zmieni kolumnę rola albo saldo.'),
    63: Q('C', 'Co lepiej przekazać do metody zapisującej pracownika?', ['Dziesięć tekstów', 'Gotowy SQL', 'Obiekt, np. rekord Employee', 'Tablicę Object[] w ustalonej kolejności'], 'Kompilator dopilnuje typów, a kolejność parametrów jest w jednym miejscu.'),
    64: Q('B', 'Dwa parametry typu int są zamienione. Kto to wykryje?', ['Kompilator', 'Test z różnymi wartościami', 'Baza', 'Sterownik podczas ustawiania wartości'], 'W teście nie używaj tej samej liczby dla obu pól, bo pomyłka się schowa.'),
    65: Q('A', 'Co oznacza INSERT INTO t VALUES (?, ?, ?) po dodaniu kolumny do tabeli?', ['Przestanie działać', 'Nowa kolumna dostanie zero', 'Nic się nie zmieni', 'Baza dopisze czwarty znak zapytania'], 'Wymieniaj kolumny: INSERT INTO t (a, b, c). Wtedy nowa kolumna nie przeszkadza.'),
    66: Q('B', 'Czy PreparedStatement zadziała dla CREATE TABLE?', ['Nie', 'Tak, ale bez parametrów w nazwach', 'Tak, i ? w nazwie kolumny', 'Tak, a typy kolumn podasz przez setObject'], 'Zwykle nie ma to sensu. Tabele tworzą narzędzia do migracji.'),
    67: Q('D', 'Co zwraca execute() w PreparedStatement dla SELECT?', ['Liczbę wierszy', 'ResultSet', 'null', 'true'], 'Tak samo jak w zwykłym Statement. Wynik odbierzesz przez getResultSet().'),
    68: Q('C', 'Potrzebujesz numeru nadanego przez bazę. Co dodać?', ['SELECT MAX(id)', 'Trzeci znak ?', 'Statement.RETURN_GENERATED_KEYS w prepareStatement', 'Drugie połączenie, które go odczyta'], 'MAX(id) może oddać numer kogoś innego, kto zapisał w tej samej chwili.'),
    69: Q('D', 'Zapytanie tylko czyta stały raport bez wartości. Statement czy Prepared?', ['Tylko Statement', 'Żadne', 'Musi być Prepared', 'Oba są w porządku'], 'Wielu programistów i tak zawsze wybiera PreparedStatement, żeby się nie zastanawiać.'),
    70: Q('C', 'Kod: prepareStatement("… WHERE miasto = \'" + city + "\'"). Ocena?', ['Bezpieczny', 'Bezpieczny, gdy city jest krótkie', 'Groźny, brak parametru', 'Groźny tylko wtedy, gdy city ma cyfry'], 'Nazwa klasy nie wystarcza. Liczy się znak zapytania zamiast sklejania.'),
    71: Q('A', 'Jakiej metody użyć do odczytu daty nowym sposobem?', ['rows.getObject("dzien", LocalDate.class)', 'rows.getLocalDate("dzien")', 'LocalDate.from(rows)', 'rows.getString("dzien") i ręczne cięcie tekstu'], 'Dla pustej kolumny dostaniesz null, bez dodatkowego sprawdzania.'),
    72: Q('C', 'Chwila zdarzenia, ta sama na całym świecie. Jaki typ kolumny?', ['DATE', 'VARCHAR', 'TIMESTAMP WITH TIME ZONE', 'INT z numerem dnia w bieżącym roku'], 'W Javie podaj OffsetDateTime. Sam TIMESTAMP nie wie, jaka to strefa.'),
    73: Q('A', 'Czemu setObject(1, instant) bywa odrzucane?', ['Standard JDBC nie wymaga obsługi Instant', 'Instant jest za długi', 'Bo to klasa testowa', 'Bo Instant nie da się zapisać w żadnej bazie'], 'Zamień na OffsetDateTime w UTC. H2 przyjmie Instant, PostgreSQL nie.'),
    74: Q('D', 'Pole tekstowe jest puste: "". Czy to NULL?', ['Tak', 'Zawsze', 'Tylko w H2', 'Nie, choć Oracle traktuje je jak NULL'], 'Ustal regułę: puste pola formularza zamieniaj na null, zanim je zapiszesz.'),
    75: Q('B', 'Ile zapytań wyśle ten sam PreparedStatement po trzech executeUpdate()?', ['1', '3', '0', '4, bo dochodzi przygotowanie wyniku'], 'Każde wykonanie to podróż do bazy. Kilka naraz wyśle dopiero addBatch().'),
    76: Q('C', 'Test w H2 przechodzi, a w PostgreSQL błąd typów. Wniosek?', ['PostgreSQL jest zepsuty', 'Usunąć test', 'Testować na tej samej bazie co produkcja', 'Zamienić wszystkie kolumny na VARCHAR'], 'Testcontainers uruchomi prawdziwego PostgreSQL w Dockerze na czas testu.'),
    77: Q('A', 'Co oznacza błąd 22001 przy zapisie?', ['Tekst dłuższy niż kolumna', 'Brak tabeli', 'Złe hasło', 'Powtórzony klucz główny w tabeli'], 'Sprawdź długość wcześniej i powiedz użytkownikowi, ile znaków wolno.'),
    78: Q('B', 'Co oznacza 22018 w H2?', ['Brak wiersza', 'Nie da się zamienić tekstu na typ kolumny', 'Zerwane połączenie', 'Za dużo parametrów w zapytaniu'], 'Np. setString(1, "abc") dla kolumny INT.'),
    79: Q('B', 'Które zapytanie pozwoli bazie użyć indeksu na kolumnie nazwisko?', ['LIKE "%ski"', "LIKE ? z wartością Kow%", 'UPPER(nazwisko) = ?', 'LIKE ? z wartością %owal%, bo jest krótka'], 'Indeks działa jak książka telefoniczna: musisz znać początek. Czasem trzeba go do LIKE przygotować.'),
    80: Q('C', 'Czemu nie trzymać PreparedStatement w polu klasy serwisu?', ['Zajmie ekran', 'Nie skompiluje się', 'Jest związany z jednym połączeniem', 'Bo traci wartości po każdej godzinie'], 'Połączenie wraca do puli, a zapytanie razem z nim się kończy.'),
    81: Q('C', 'W polu klasy warto trzymać:', ['ResultSet', 'Connection', 'Tekst SQL jako stałą', 'PreparedStatement z ustawionymi danymi'], 'private static final String FIND = "SELECT … WHERE id = ?".'),
    82: Q('B', 'Jak wykonać dwa zapytania: INSERT zamówienia i pozycji?', ['Jeden tekst z ;', 'Dwa PreparedStatement w jednej transakcji', 'Dwa połączenia', 'Jeden PreparedStatement z podmienianym tekstem'], 'Oba na tym samym połączeniu, a commit() dopiero po drugim.'),
    83: Q('A', 'Wartość domyślna z bazy ma zostać użyta. Co zrobić?', ['Pominąć kolumnę w INSERT', 'setNull', 'setString "DEFAULT"', 'Ustawić pusty tekst w tym miejscu'], 'NULL zapisałby brak, a "DEFAULT" zwykły napis.'),
    84: Q('C', 'Wzorzec try dla SELECT z parametrami?', ['Jeden try na wszystko', 'Bez try', 'try z zapytaniem, w środku set…, potem try z wynikiem', 'Najpierw try z wynikiem, w nim przygotowanie'], 'Wartości trzeba ustawić między przygotowaniem a wykonaniem.'),
    85: Q('A', 'Co robi setFetchSize w PreparedStatement?', ['To samo co w Statement: porcje wierszy', 'Ustala liczbę parametrów', 'Skraca tekst', 'Ogranicza długość wartości tekstowych'], 'PreparedStatement rozszerza Statement, więc ma wszystkie jego limity.'),
    86: Q('B', 'Przegląd kodu: „usunąłem ryzyko, bo filtruję słowo DROP”. Odpowiedź?', ['Dobrze', 'To da się obejść, użyj parametrów', 'Dodaj SELECT do listy', 'Filtruj też słowo DELETE i będzie dobrze'], 'Lista zakazanych słów zawsze jest dziurawa i blokuje uczciwe teksty.'),
    87: Q('A', 'Jak podać tablicę numerów w PostgreSQL?', ['connection.createArrayOf("integer", ids)', 'setString z przecinkami', 'setInt w pętli z tym samym numerem', 'setObject z tekstem w nawiasach kwadratowych'], 'Potem setArray(1, array) i WHERE id = ANY(?).'),
    88: Q('B', 'Zapytanie z 12 parametrami trudno się czyta. Co pomoże najbardziej?', ['Krótsze nazwy kolumn', 'Nazwane parametry', 'Dłuższe linie', 'Zapisanie numerów na kartce obok monitora'], 'Np. JdbcClient, jOOQ albo repozytorium JPA.'),
    89: Q('A', 'Czy JPA i Hibernate też używają PreparedStatement?', ['Tak, dla zwykłych zapytań', 'Nie', 'Tylko w testach', 'Nie, bo wysyłają do bazy obiekty Javy'], 'Ale sklejony JPQL też jest groźny. Tam również używaj :parametrów.'),
    90: Q('A', 'Rekrutacja: „czym różni się Statement od PreparedStatement?”', ['Osobne dane, bezpieczeństwo, ponowne użycie planu', 'Nazwą', 'Prepared działa bez bazy', 'Statement jest do odczytu, Prepared do zapisu'], 'Powiedz też, gdzie znak ? nie działa: nazwy tabel i kolumn.'),
    91: Q('C', 'Rekrutacja: „czy PreparedStatement zawsze chroni przed atakiem?”', ['Tak, zawsze', 'Nie, nigdy', 'Tak, o ile nic nie sklejasz', 'Tak, ale tylko przy zapytaniach SELECT'], 'Dodaj przykład z ORDER BY i listą dozwolonych kolumn.'),
    92: Q('B', 'Rekrutacja: „jak zrobić IN z listą?”', ['Jeden ? i tekst z przecinkami', 'Tyle ?, ile elementów, albo tablica z ANY', 'Nie da się', 'Skleić numery, bo są bezpieczne'], 'Wspomnij o pustej liście i o limicie liczby parametrów.'),
    93: Q('B', 'Które zdanie jest prawdziwe?', ['Znak ? może zastąpić nazwę tabeli', 'Wartości zostają do następnego ustawienia', 'Numeracja zaczyna się od 0', 'executeQuery(sql) działa tu z tekstem w nawiasie'], 'Dlatego w pętli ustawiaj wszystkie parametry, także puste.'),
    94: Q('A', 'Które zapytanie jest bezpieczne?', ['"… WHERE login = ?" z setString', '"… WHERE login = \'" + login + "\'"', 'String.format("… = \'%s\'", login)', '"… WHERE login = \'" + login.trim() + "\'"'], 'format() to też sklejanie, tylko ładniej zapisane.'),
    95: Q('D', 'Klient ma na nazwisko „Null”. Co zrobi setString(1, "Null")?', ['Zapisze brak wartości', 'Rzuci wyjątek', 'Usunie wiersz', 'Zapisze zwykły tekst Null'], 'Przy sklejaniu bez apostrofów wyszedłby brak wartości. Takie błędy naprawdę się zdarzały.'),
    96: Q('C', 'W pętli raz ustawiasz miasto, a raz nie (if). Co grozi?', ['Wyjątek za każdym razem', 'Nic', 'Zostanie miasto z poprzedniego obrotu', 'Baza wpisze w to miejsce wartość NULL'], 'Dodaj else z setNull albo wołaj setObject zawsze.'),
    97: Q('A', 'Co wysłać do bazy dla „pracownicy, których imię zaczyna się od A”?', ['LIKE ? i wartość "A%"', 'LIKE "?%"', '= ? i wartość "A%"', 'LIKE ? i wartość "A", bo to początek'], 'Bez procentu LIKE szuka imienia równego A.'),
    98: Q('B', 'Ułóż kolejność pracy.', ['set…, prepareStatement, execute', 'prepareStatement, set…, execute, close', 'execute, set…, close', 'prepareStatement, execute, set…, odczyt'], 'W pętli powtarzasz tylko dwa środkowe kroki.'),
    99: Q('D', 'Stary projekt ma 300 sklejanych zapytań. Od czego zacząć?', ['Od najkrótszych', 'Od usunięcia bazy', 'Od nazw klas', 'Od tych, do których trafiają dane z zewnątrz'], 'Logowanie, wyszukiwarki, adresy URL. Pomoże skaner, np. SonarQube lub SpotBugs z FindSecBugs.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Polecenie osobno, dane osobno', 'Zawsze usuwaj apostrofy', 'Statement jest szybszy, więc lepszy', 'Znak ? zastąpi dowolny kawałek SQL'], 'Z tej jednej zasady biorą się i bezpieczeństwo, i wygoda, i szybkość.'),
  },
  grafiki: [
    { plik: 'q-gdzie', pytania: [22, 28, 41, 42], svg: ['tabele', { title: 'Gdzie wolno postawić znak zapytania?',
      alt: 'Wartość w WHERE, VALUES i LIMIT tak. Nazwa tabeli, kolumny oraz słowo DESC nie.',
      tables: [{ name: 'miejsce w SQL', cols: ['fragment', '? działa', 'co zrobić'], rows: [['WHERE wiek > ?', 'tak', 'setInt'], ['VALUES (?, ?)', 'tak', 'setString, setObject'], ['LIMIT ?', 'tak', 'setInt po sprawdzeniu'], ['FROM ?', 'nie', 'nazwa z listy w kodzie'], ['ORDER BY ?', 'nie', 'kolumna z listy w kodzie']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '4,1': 'no' } }], note: 'Znak ? zastępuje wartość, a nie słowo z polecenia.' }] },
    { plik: 'q-zostaja', pytania: [17, 93, 96], svg: ['tabele', { title: 'Wartości zostają po wykonaniu',
      alt: 'Obrót pierwszy zapisuje 1 i Opole. W drugim ustawiono tylko numer, więc zapisało się 2 i stare Opole zamiast braku.',
      tables: [{ name: 'INSERT … VALUES (?, ?)', cols: ['obrót', 'ustawiono', 'zapisało się'], rows: [['1', '1, Opole', '1, Opole'], ['2', '2, (pominięte)', '2, Opole'], ['3', '3, null', '3, NULL']], cell: { '0,2': 'ok', '1,1': 'host', '1,2': 'no', '2,2': 'ok' } }], note: 'Ustawiaj każdy parametr w każdym obrocie, także pusty.' }] },
    { plik: 'q-lista', pytania: [20, 21, 31, 57, 92], svg: ['tabele', { title: 'Lista numerów 1, 2, 3 w WHERE',
      alt: 'IN z jednym znakiem i tekstem z przecinkami nie działa. IN z trzema znakami działa. ANY z tablicą działa i ma stały tekst.',
      tables: [{ name: 'trzy próby', cols: ['SQL', 'wartości', 'wynik'], rows: [['id IN (?)', '"1,2,3"', 'błąd'], ['id IN (?, ?, ?)', '1 i 2 i 3', 'działa'], ['id = ANY(?)', 'tablica', 'działa, stały tekst']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok' } }], note: 'Pustą listę obsłuż w Javie, zanim powstanie zapytanie.' }] },
    { plik: 'q-null', pytania: [9, 15, 16, 45], svg: ['tabele', { title: 'Wartości może nie być. Co wtedy?',
      alt: 'setInt z pustym Integer rzuca NullPointerException, setObject i setNull zapisują NULL, a warunek równa się null nic nie znajduje.',
      tables: [{ name: 'Integer age = null', cols: ['kod', 'skutek'], rows: [['setInt(1, age)', 'NullPointerException'], ['setObject(1, age)', 'zapisze NULL'], ['setNull(1, Types.INTEGER)', 'zapisze NULL'], ['WHERE wiek = ?  z null', 'nic nie znajdzie'], ['WHERE wiek IS NULL', 'znajdzie braki']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'ok' } }], note: 'Zapis braku i szukanie braku to dwie różne sprawy.' }] },
    { plik: 'q-filtry', pytania: [38, 43, 44], svg: ['tabele', { title: 'Warunki i wartości rosną razem',
      alt: 'Puste imię pomijamy. Dział dokłada warunek i wartość numer 1, a minimalna pensja warunek i wartość numer 2.',
      tables: [{ name: 'formularz', cols: ['pole', 'wpisano', 'warunek', 'wartość'], rows: [['imię', '', '', ''], ['dział', 'IT', 'dzial = ?', '1: IT'], ['pensja od', '8000', 'pensja >= ?', '2: 8000']], cell: { '1,2': 'net', '1,3': 'net', '2,2': 'host', '2,3': 'host' }, mark: { 0: 'brak' } }], note: 'WHERE dzial = ? AND pensja >= ?  Kolejność zawsze się zgadza.' }] },
  ],
};
