// 09/04 Statement: trzy metody execute, liczba zmienionych wierszy, jeden wynik naraz, limity, skrypty SQL, bezpieczne nazwy, konsola
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const KSIAZKI = "CREATE TABLE ksiazki (id INT PRIMARY KEY, tytul VARCHAR(40), cena INT, dostepna BOOLEAN);\nINSERT INTO ksiazki VALUES (1, 'Lalka', 30, TRUE), (2, 'Solaris', 45, TRUE), (3, 'Wesele', 20, FALSE), (4, 'Potop', 60, TRUE), (5, 'Kordian', 25, FALSE);";
const ONE = `static Object one(Statement statement, String sql) throws SQLException { // jedna wartość
    try (ResultSet rows = statement.executeQuery(sql)) {
        return rows.next() ? rows.getObject(1) : null;
    }
}

`;
const PODZIAL = `// dzieli skrypt na polecenia; średnik w tekście i komentarz go nie zmylą
static List<String> split(String script) {
    List<String> commands = new ArrayList<>();
    StringBuilder current = new StringBuilder();
    boolean text = false;
    for (int i = 0; i < script.length(); i++) {
        char c = script.charAt(i);
        if (!text && script.startsWith("--", i)) {
            while (i < script.length() && script.charAt(i) != '\\n') i++;
            current.append('\\n');
            continue;
        }
        if (c == '\\'') text = !text;
        if (c == ';' && !text) {
            if (!current.toString().isBlank()) commands.add(current.toString().strip());
            current.setLength(0);
        } else {
            current.append(c);
        }
    }
    if (!current.toString().isBlank()) commands.add(current.toString().strip());
    return commands;
}

`;
const KS = tab('ksiazki', 'id INT, tytul VARCHAR(20), cena INT', [[1, 'Lalka', 30], [2, 'Solaris', 45], [3, 'Wesele', 20]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program napisał „zmieniono cenę”, a cena jest stara. Polecenie poszło do bazy, żadnego błędu nie było, tylko nikt nie sprawdził, ile wierszy zmieniło. W tej lekcji poznasz `Statement`: trzy sposoby wysyłania SQL i to, co z każdego wraca.' },
    { naglowek: 'Czym jest Statement', nowyNaglowek: 'Obiekt, który wysyła SQL', tekst: 'Połączenie to rozmowa, a `Statement` to jej uczestnik, który mówi do bazy. Dostaje gotowy tekst SQL, wysyła go i odbiera odpowiedź. Odpowiedzią są wiersze albo liczba zmienionych wierszy.' },
    { naglowek: 'Statement jak zamówienie wykrzyczane od zera za każdym razem', nowyNaglowek: 'Kartka do kuchni', tekst: 'Piszesz całe zamówienie na kartce i podajesz do kuchni. Kuchnia czyta słowo w słowo to, co widzi. Gdy ktoś dopisze coś na Twojej kartce, też to przygotuje. Dlatego na kartce ma być tylko to, co napisał Twój program, a dane od ludzi podaje się osobno.' },
    { naglowek: 'Trzy metody wykonawcze i ich wyniki', nowyNaglowek: 'Trzy metody, trzy odpowiedzi', tekst: 'Wybierasz metodę według tego, czego się spodziewasz:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Które execute?',
      alt: 'SELECT to executeQuery i zwraca wiersze. INSERT, UPDATE i DELETE to executeUpdate i zwracają liczbę wierszy. Nieznane polecenie to execute, które mówi, czy są wiersze.',
      tables: [{ name: 'metody Statement', cols: ['wysyłasz', 'metoda', 'dostajesz'], rows: [['SELECT', 'executeQuery', 'ResultSet'], ['INSERT, UPDATE, DELETE', 'executeUpdate', 'liczbę wierszy'], ['CREATE, DROP', 'executeUpdate', '0'], ['nie wiadomo co', 'execute', 'true, gdy są wiersze']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'host', '3,2': 'vio' } }], note: 'Zła metoda dla polecenia kończy się wyjątkiem.' }] } },
    { naglowek: 'execute() — metoda uniwersalna', nowyNaglowek: 'Praktyka: sprawdzaj liczbę wierszy', tekst: 'Zero zmienionych wierszy to nie błąd dla bazy, ale często błąd dla Ciebie:', kod: `int changed = statement.executeUpdate("UPDATE ksiazki SET cena = 35 WHERE id = 999");

if (changed == 0) {
    throw new NoSuchElementException("Nie ma książki 999");
}
if (changed > 1) {
    throw new IllegalStateException("Miał się zmienić jeden wiersz, a zmieniło się " + changed);
}` },
    { naglowek: 'executeUpdate() i executeQuery()', nowyNaglowek: 'Praktyka: raport bez danych od użytkownika', tekst: 'Zwykły `Statement` pasuje do stałych zapytań. Dłuższe zapisuj w bloku tekstowym:', kod: `String sql = """
        SELECT kategoria, COUNT(*) AS ile, AVG(cena) AS srednia
        FROM ksiazki
        WHERE dostepna
        GROUP BY kategoria
        ORDER BY ile DESC
        """;
try (Statement statement = connection.createStatement();
     ResultSet rows = statement.executeQuery(sql)) {
    while (rows.next()) {
        System.out.println(rows.getString("kategoria") + ": " + rows.getInt("ile"));
    }
}` },
    { naglowek: 'Jak rozpoznać wynik po execute()', nowyNaglowek: 'Jeden Statement, jeden otwarty wynik', tekst: 'Nowe polecenie na tym samym obiekcie zamyka poprzedni wynik:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Dwa wyniki naraz: ile obiektów Statement?',
      alt: 'Na jednym Statement drugi SELECT zamyka pierwszy wynik. Na dwóch osobnych oba wyniki są otwarte.',
      tables: [{ name: 'jeden Statement', cols: ['krok', 'wynik A', 'wynik B'], rows: [['SELECT A', 'otwarty', ''], ['SELECT B', 'zamknięty', 'otwarty']], cell: { '0,1': 'ok', '1,1': 'no', '1,2': 'ok' }, tone: 'no' }, { name: 'dwa Statement', cols: ['krok', 'wynik A', 'wynik B'], rows: [['SELECT A', 'otwarty', ''], ['SELECT B', 'otwarty', 'otwarty']], cell: { '0,1': 'ok', '1,1': 'ok', '1,2': 'ok' }, tone: 'ok' }], note: 'Także UPDATE na tym samym Statement zamyka czytany wynik.' }] } },
    { naglowek: 'Jeden ResultSet na raz i brak wyjątku przy pustym UPDATE', nowyNaglowek: 'Praktyka: bezpieczniki', tekst: 'Dwie linie chronią aplikację przed zapytaniem, które trwa wieczność albo zwraca miliony wierszy:', kod: `statement.setQueryTimeout(5);     // po 5 sekundach SQLTimeoutException
statement.setMaxRows(1000);       // resztę wierszy odrzuć
statement.setFetchSize(500);      // PostgreSQL: pobieraj po 500, przy wyłączonym autocommit

statement.cancel();               // wywołane z innego wątku przerywa zapytanie` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Skrypty tworzące tabele i narzędzia do migracji, np. Flyway.\n- Raporty o stałej treści.\n- Konsola SQL w IntelliJ albo DBeaver: wpisujesz cokolwiek, więc działa tam `execute`.\n- Stare programy, które sklejają zapytania. Tam szukaj błędów bezpieczeństwa.' },
    { naglowek: 'Pułapka: SQL Injection przez konkatenację Stringów', nowyNaglowek: 'Pułapki', tekst: '- Sklejanie SQL z danymi od ludzi otwiera bazę dla włamywacza.\n- Nazwisko O\'Neil psuje sklejone zapytanie nawet bez złych zamiarów.\n- `UPDATE` bez `WHERE` zmieni wszystko i zwróci liczbę wszystkich wierszy.\n- Brak spacji na końcu sklejanej linii: `FROM ksiazkiWHERE`.\n- `false` z `execute()` znaczy „nie ma wierszy”, a nie „nie udało się”.' },
    { naglowek: 'Konkatenacja niezaufanej wartości w SQL', nowyNaglowek: 'Źle: dane wklejone w SQL', tekst: 'Tekst z formularza staje się częścią polecenia:', kod: `String title = form.get("tytul");      // ktoś wpisał:  ' OR 1=1 --
statement.executeUpdate("DELETE FROM ksiazki WHERE tytul = '" + title + "'");

// do bazy poszło:
// DELETE FROM ksiazki WHERE tytul = '' OR 1=1 --'      usuwa wszystko` },
    { naglowek: 'Poprawka: PreparedStatement zamiast konkatenacji', nowyNaglowek: 'Dobrze: znak zapytania zamiast danych', tekst: 'Polecenie i dane jadą osobno, więc dane nigdy nie staną się poleceniem:', kod: `try (PreparedStatement statement = connection.prepareStatement(
        "DELETE FROM ksiazki WHERE tytul = ?")) {
    statement.setString(1, title);     // cokolwiek ktoś wpisze, to tylko tytuł
    int deleted = statement.executeUpdate();
}` },
    { naglowek: 'Katalog: kluczowe metody Statement', nowyNaglowek: 'Ściąga', tekst: 'Metody i to, co oddają:', kod: `executeQuery(sql)         // ResultSet, nigdy null
executeUpdate(sql)        // int: ile wierszy, dla CREATE i DROP 0
executeLargeUpdate(sql)   // long, gdy wierszy są miliardy
execute(sql)              // true: weź getResultSet(), false: getUpdateCount()

setQueryTimeout(5)   setMaxRows(1000)   setFetchSize(500)   cancel()
getGeneratedKeys()        // po executeUpdate(sql, Statement.RETURN_GENERATED_KEYS)
enquoteLiteral("O'Neil")  // 'O''Neil', do generowania skryptów

--  dane od użytkownika      PreparedStatement
--  nazwa tabeli lub kolumny lista dozwolonych nazw, znak ? tu nie działa` },
    { naglowek: 'Kiedy Statement, kiedy PreparedStatement', tekst: '- `Statement`: stały tekst, tworzenie tabel, narzędzia dla administratora.\n- `PreparedStatement`: zawsze, gdy w zapytaniu jest jakaś wartość.\n- To samo zapytanie wiele razy: też `PreparedStatement`, bo baza nie analizuje tekstu od nowa.\n- Masz wątpliwość? Wybierz `PreparedStatement`.' },
    { naglowek: 'Podsumowanie', tekst: '`Statement` wysyła gotowy tekst SQL. `executeQuery` oddaje wiersze, `executeUpdate` ich liczbę, a `execute` mówi, co przyszło. Zawsze sprawdzaj liczbę zmienionych wierszy. Jeden `Statement` trzyma jeden otwarty wynik. Dane od ludzi nigdy nie trafiają do sklejanego tekstu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz tabelę książek, dodaj dwie, podnieś cenę jednej i policz wszystkie. Przy każdym poleceniu wypisz, co zwróciła metoda.', hint: 'CREATE daje 0, INSERT i UPDATE liczbę wierszy.', solution: M('', `try (Statement statement = connection.createStatement()) {
    System.out.println("CREATE: " + statement.executeUpdate("CREATE TABLE ksiazki (tytul VARCHAR(40), cena INT)")); // 0
    System.out.println("INSERT: " + statement.executeUpdate("INSERT INTO ksiazki VALUES ('Lalka', 30), ('Solaris', 45)")); // 2
    System.out.println("UPDATE: " + statement.executeUpdate("UPDATE ksiazki SET cena = cena + 5 WHERE tytul = 'Lalka'")); // 1
    try (ResultSet rows = statement.executeQuery("SELECT COUNT(*), SUM(cena) FROM ksiazki")) {
        rows.next();
        System.out.println("SELECT: książek " + rows.getInt(1) + ", razem " + rows.getInt(2) + " zł"); // 2, 80 zł
    }
}`) },
    2: { prompt: 'Użyj złej metody do SELECT i do UPDATE. Sprawdź kody błędów i czy dane się zmieniły.', hint: 'executeUpdate dla SELECT i executeQuery dla UPDATE.', solution: M(KSIAZKI, `try (Statement statement = connection.createStatement()) {
    try {
        statement.executeUpdate("SELECT * FROM ksiazki");
    } catch (SQLException e) {
        System.out.println("SELECT przez executeUpdate: " + e.getSQLState()); // 90001
    }
    try {
        statement.executeQuery("UPDATE ksiazki SET cena = 0");
    } catch (SQLException e) {
        System.out.println("UPDATE przez executeQuery: " + e.getSQLState()); // 90002
    }
    System.out.println("suma cen: " + one(statement, "SELECT SUM(cena) FROM ksiazki")); // 180, H2 nic nie zmieniła
    // W innych bazach zmiana potrafi się wykonać, a wyjątek przychodzi dopiero potem.
}`, ONE) },
    3: { prompt: 'Napisz metodę, która wykona dowolne polecenie i opisze wynik słowami.', hint: 'execute(), potem getResultSet() albo getUpdateCount().', solution: M(KSIAZKI, `try (Statement statement = connection.createStatement()) {
    for (String sql : List.of("SELECT tytul FROM ksiazki WHERE cena > 40", "UPDATE ksiazki SET cena = 21 WHERE id = 3", "DELETE FROM ksiazki WHERE id = 99", "CREATE TABLE notatki (tresc VARCHAR(50))")) {
        System.out.println(describe(statement, sql));
    }
}`, `static String describe(Statement statement, String sql) throws SQLException {
    if (statement.execute(sql)) {
        try (ResultSet rows = statement.getResultSet()) {
            int count = 0;
            while (rows.next()) count++;
            return "wiersze: " + count;
        }
    }
    return "zmieniono: " + statement.getUpdateCount();
}

`) },
    4: { prompt: 'Zmień cenę książki po numerze. Rozróżnij: zmieniono, nie ma takiej, zmieniło się za dużo.', hint: 'Liczba z executeUpdate(). Przy „za dużo” cofnij transakcję.', solution: M(KSIAZKI, `connection.setAutoCommit(false);
System.out.println(change(connection, "UPDATE ksiazki SET cena = 33 WHERE id = 1"));
System.out.println(change(connection, "UPDATE ksiazki SET cena = 33 WHERE id = 99"));
System.out.println(change(connection, "UPDATE ksiazki SET cena = 33")); // zapomniany WHERE
try (Statement statement = connection.createStatement()) {
    System.out.println("książek po 33 zł: " + one(statement, "SELECT COUNT(*) FROM ksiazki WHERE cena = 33")); // 1
}`, ONE + `static String change(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        int changed = statement.executeUpdate(sql);
        if (changed == 1) {
            connection.commit();
            return "zmieniono";
        }
        connection.rollback();
        return changed == 0 ? "nie ma takiej książki" : "stop, zmieniłoby się " + changed + " wierszy, cofam";
    }
}

`) },
    5: { prompt: 'Czytaj książki i przy każdej zadaj drugie zapytanie. Zobacz, czemu jeden Statement nie wystarcza.', hint: 'Drugie zapytanie zamyka pierwszy wynik.', solution: M(KSIAZKI, `try (Statement first = connection.createStatement(); Statement second = connection.createStatement()) {
    for (Statement inner : List.of(first, second)) {
        int read = 0;
        try (ResultSet books = first.executeQuery("SELECT id, cena FROM ksiazki ORDER BY id")) {
            while (books.next()) {
                read++;
                one(inner, "SELECT COUNT(*) FROM ksiazki WHERE cena > " + books.getInt("cena"));
            }
            System.out.println("dwa obiekty: przeczytano " + read); // 5
        } catch (SQLException e) {
            System.out.println("jeden obiekt: przerwane po " + read + ", kod " + e.getSQLState()); // 1, 90007
        }
    }
}
// Najlepiej w ogóle nie pytać w pętli. Tu wystarczy jedno zapytanie z podzapytaniem.`, ONE) },
    6: { prompt: 'Podnieś o 10% ceny dostępnych książek: najpierw pętlą, potem jednym poleceniem. Policz polecenia.', hint: 'Baza umie liczyć na wszystkich wierszach naraz.', solution: M(KSIAZKI, `connection.setAutoCommit(false);
try (Statement statement = connection.createStatement()) {
    List<int[]> books = new ArrayList<>();
    try (ResultSet rows = statement.executeQuery("SELECT id, cena FROM ksiazki WHERE dostepna")) {
        while (rows.next()) books.add(new int[]{rows.getInt(1), rows.getInt(2)});
    }
    int commands = 1;
    for (int[] book : books) {
        statement.executeUpdate("UPDATE ksiazki SET cena = " + Math.round(book[1] * 1.1) + " WHERE id = " + book[0]);
        commands++;
    }
    System.out.println("pętla: poleceń " + commands + ", suma " + one(statement, "SELECT SUM(cena) FROM ksiazki")); // 4, 194
    connection.rollback();
    int changed = statement.executeUpdate("UPDATE ksiazki SET cena = ROUND(cena * 1.1) WHERE dostepna");
    System.out.println("jedno polecenie: wierszy " + changed + ", suma " + one(statement, "SELECT SUM(cena) FROM ksiazki"));
    connection.commit();
}`, ONE) },
    7: { prompt: 'Zrób podgląd tabeli: najwyżej trzy wiersze i informacja, że jest ich więcej.', hint: 'setMaxRows(4): czwarty wiersz mówi tylko „jest coś dalej”.', solution: M(KSIAZKI, `preview(connection, "SELECT tytul FROM ksiazki ORDER BY id");              // trzy i …
preview(connection, "SELECT tytul FROM ksiazki WHERE cena > 40 ORDER BY id"); // dwa`, `static void preview(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.setMaxRows(4);
        try (ResultSet rows = statement.executeQuery(sql)) {
            List<String> titles = new ArrayList<>();
            while (rows.next()) titles.add(rows.getString(1));
            boolean more = titles.size() > 3;
            System.out.println(String.join(", ", titles.subList(0, Math.min(3, titles.size()))) + (more ? ", …" : ""));
        }
    }
}

`) },
    8: { prompt: 'Ogranicz czas zapytania do sekundy. Rozpoznaj przekroczenie i sprawdź, że połączenie nadal działa.', hint: 'setQueryTimeout(1) i SQLTimeoutException.', solution: M('', `try (Statement statement = connection.createStatement()) {
    statement.setQueryTimeout(1);
    try {
        one(statement, "SELECT COUNT(*) FROM SYSTEM_RANGE(1, 100000) a, SYSTEM_RANGE(1, 100000) b WHERE MOD(a.x * b.x, 7) = 3"); // 10 miliardów par
    } catch (SQLTimeoutException e) {
        System.out.println("przerwane, kod " + e.getSQLState()); // 57014
    }
    System.out.println("następne zapytanie: " + one(statement, "SELECT 2 + 2")); // 4
}`, ONE, ['java.sql.SQLTimeoutException']) },
    9: { prompt: 'Zrób przycisk „Przerwij”: długie zapytanie działa w jednym wątku, a drugi je zatrzymuje.', hint: 'cancel() wolno wywołać z innego wątku.', solution: M('', `try (Statement statement = connection.createStatement()) {
    CompletableFuture<String> work = CompletableFuture.supplyAsync(() -> {
        try {
            return "wynik " + one(statement, "SELECT COUNT(*) FROM SYSTEM_RANGE(1, 100000) a, SYSTEM_RANGE(1, 100000) b WHERE MOD(a.x * b.x, 7) = 3");
        } catch (SQLException e) {
            return "przerwane, kod " + e.getSQLState();
        }
    });
    while (!work.isDone()) { // przycisk wciśnięty za wcześnie niczego nie przerwie, więc ponawiamy
        Thread.sleep(200);
        statement.cancel();
    }
    System.out.println(work.join()); // przerwane, kod 57014
}`, ONE) },
    10: { prompt: 'Wykonaj skrypt z kilkoma poleceniami. Średnik wewnątrz tekstu nie może go rozciąć.', hint: 'Idź znak po znaku i pamiętaj, czy jesteś między apostrofami.', solution: M('', `String script = """
        CREATE TABLE notatki (tresc VARCHAR(50)); -- tabela; na próbę
        INSERT INTO notatki VALUES ('mleko; chleb');
        INSERT INTO notatki VALUES ('to nie -- komentarz');
        """;
System.out.println("zwykłe split: " + script.split(";").length + " kawałków"); // za dużo
List<String> commands = split(script);
System.out.println("poleceń: " + commands.size()); // 3
try (Statement statement = connection.createStatement()) {
    for (String command : commands) statement.execute(command);
    System.out.println("notatek: " + one(statement, "SELECT COUNT(*) FROM notatki")); // 2
}`, ONE + PODZIAL) },
    11: { prompt: 'Uruchom skrypt z błędem w środku. Podaj numer i treść złego polecenia, a wcześniejsze zmiany cofnij.', hint: 'Wyłącz autocommit. W H2 CREATE TABLE zatwierdza samo, więc tabela już ma istnieć.', solution: M(KSIAZKI, `connection.setAutoCommit(false);
List<String> commands = List.of("DELETE FROM ksiazki WHERE id = 1", "UPDATE ksiazki SET cena = 10 WHERE id = 2", "UPDATE ksiazki SET cenna = 10 WHERE id = 3", "DELETE FROM ksiazki");
try (Statement statement = connection.createStatement()) {
    int number = 0;
    try {
        for (String command : commands) {
            number++;
            statement.execute(command);
        }
        connection.commit();
    } catch (SQLException e) {
        connection.rollback();
        System.out.println("polecenie " + number + " z " + commands.size() + ": " + commands.get(number - 1) + ", kod " + e.getSQLState()); // 3, 42S22
    }
    System.out.println("książek nadal: " + one(statement, "SELECT COUNT(*) FROM ksiazki")); // 5
}`, ONE) },
    12: { prompt: 'Wyślij kilka poleceń w jednym tekście. Sprawdź zwróconą liczbę i to, co zostaje po błędzie w drugim.', hint: 'H2 na to pozwala, inne sterowniki niekoniecznie.', solution: M('CREATE TABLE t (a INT);', `try (Statement statement = connection.createStatement()) {
    int reported = statement.executeUpdate("INSERT INTO t VALUES (1); INSERT INTO t VALUES (2), (3)");
    System.out.println("zwrócono " + reported + ", naprawdę " + one(statement, "SELECT COUNT(*) FROM t")); // 1 i 3
    try {
        statement.executeUpdate("INSERT INTO t VALUES (4); INSERT INTO brak VALUES (5)");
    } catch (SQLException e) {
        System.out.println("błąd " + e.getSQLState() + ", wierszy " + one(statement, "SELECT COUNT(*) FROM t")); // 42S02, 4
    }
}
// Liczba dotyczy pierwszego polecenia, a po błędzie zostaje połowa pracy. Wysyłaj po jednym.`, ONE) },
    13: { prompt: 'Zapisz nazwisko O\'Neil: sklejeniem, ze zdwojonym apostrofem i przez znak zapytania.', hint: 'Sklejone zapytanie ma o jeden apostrof za dużo.', solution: M('CREATE TABLE klienci (nazwisko VARCHAR(40));', `String name = "O'Neil";
try (Statement statement = connection.createStatement()) {
    try {
        statement.executeUpdate("INSERT INTO klienci VALUES ('" + name + "')");
    } catch (SQLException e) {
        System.out.println("sklejone: błąd składni " + e.getSQLState());
    }
    System.out.println(statement.enquoteLiteral(name)); // 'O''Neil'
    statement.executeUpdate("INSERT INTO klienci VALUES (" + statement.enquoteLiteral(name) + ")");
}
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (?)")) { // właściwy sposób
    statement.setString(1, name);
    statement.executeUpdate();
}
try (Statement statement = connection.createStatement()) {
    System.out.println("zapisane: " + one(statement, "SELECT COUNT(*) FROM klienci WHERE nazwisko = 'O''Neil'")); // 2
}`, ONE) },
    14: { prompt: 'Użytkownik wybiera, po czym sortować. Znak zapytania tu nie działa, więc zrób listę dozwolonych kolumn.', hint: 'Mapa: nazwa z adresu strony → fragment SQL napisany przez Ciebie.', solution: M(KSIAZKI, `for (String sort : List.of("cena", "tytul", "id; DROP TABLE ksiazki")) System.out.println(sort + " -> " + titles(connection, sort));`, `static final Map<String, String> SORTS = Map.of("cena", "cena DESC, id", "tytul", "tytul, id");

static List<String> titles(Connection connection, String sort) throws SQLException {
    String order = SORTS.getOrDefault(sort, "id"); // do SQL trafia tylko nasz tekst
    List<String> result = new ArrayList<>();
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT tytul FROM ksiazki ORDER BY " + order)) {
        while (rows.next()) result.add(rows.getString(1));
    }
    return result;
}

`) },
    15: { prompt: 'Policz wiersze tabeli o nazwie podanej z zewnątrz. Najpierw sprawdź, czy taka tabela istnieje.', hint: 'Listę nazw daje getMetaData().getTables(…). Nazwę ujmij przez enquoteIdentifier.', solution: M(KSIAZKI + '\nCREATE TABLE "Moje Notatki" (a INT);', `for (String name : List.of("KSIAZKI", "Moje Notatki", "ksiazki; DROP TABLE ksiazki")) System.out.println(name + ": " + count(connection, name));`, ONE + `static String count(Connection connection, String table) throws SQLException {
    Set<String> known = new TreeSet<>();
    try (ResultSet tables = connection.getMetaData().getTables(null, "PUBLIC", null, new String[]{"BASE TABLE", "TABLE"})) {
        while (tables.next()) known.add(tables.getString("TABLE_NAME"));
    }
    if (!known.contains(table)) return "nie ma takiej tabeli";
    try (Statement statement = connection.createStatement()) {
        return one(statement, "SELECT COUNT(*) FROM " + statement.enquoteIdentifier(table, true)) + " wierszy"; // "Moje Notatki"
    }
}

`) },
    16: { prompt: 'Wstaw 2000 wierszy pojedynczo i jednym poleceniem z wieloma wierszami. Porównaj czas.', hint: 'INSERT INTO t VALUES (1), (2), (3)… Tekst zbuduje Collectors.joining.', solution: M('CREATE TABLE t (a INT);', `try (Statement statement = connection.createStatement()) {
    for (int round = 0; round < 3; round++) {
        statement.executeUpdate("DELETE FROM t");
        long start = System.nanoTime();
        for (int i = 0; i < 2000; i++) statement.executeUpdate("INSERT INTO t VALUES (" + i + ")");
        long single = (System.nanoTime() - start) / 1000;
        statement.executeUpdate("DELETE FROM t");
        String values = IntStream.range(0, 2000).mapToObj(i -> "(" + i + ")").collect(Collectors.joining(", "));
        start = System.nanoTime();
        int added = statement.executeUpdate("INSERT INTO t VALUES " + values);
        if (round == 2) System.out.println("po jednym: " + single + " µs, razem " + added + " wierszy: " + (System.nanoTime() - start) / 1000 + " µs");
    }
}
// Przez sieć różnica rośnie, bo każde polecenie to osobna podróż.`) },
    17: { prompt: 'Przenieś niedostępne książki do archiwum bez wczytywania ich do Javy. Sprawdź, że obie liczby się zgadzają.', hint: 'INSERT … SELECT, potem DELETE z tym samym warunkiem, w jednej transakcji.', solution: M(KSIAZKI + '\nCREATE TABLE archiwum AS SELECT * FROM ksiazki WHERE FALSE;', `connection.setAutoCommit(false);
try (Statement statement = connection.createStatement()) {
    int copied = statement.executeUpdate("INSERT INTO archiwum SELECT * FROM ksiazki WHERE NOT dostepna");
    int deleted = statement.executeUpdate("DELETE FROM ksiazki WHERE NOT dostepna");
    if (copied == deleted) connection.commit(); else connection.rollback();
    System.out.println("skopiowano " + copied + ", usunięto " + deleted + ", zostało " + one(statement, "SELECT COUNT(*) FROM ksiazki")); // 2, 2, 3
}`, ONE) },
    18: { prompt: 'Wygeneruj 10 000 zamówień do testów jednym poleceniem. Daty i kwoty mają być różne, ale zawsze takie same po ponownym uruchomieniu.', hint: 'SYSTEM_RANGE daje liczby, a MOD zamienia je w dane. RAND() dałby co innego za każdym razem.', solution: M('CREATE TABLE zamowienia (nr INT, dzien DATE, kwota INT);', `try (Statement statement = connection.createStatement()) {
    int added = statement.executeUpdate("""
            INSERT INTO zamowienia
            SELECT x, DATEADD('DAY', MOD(x, 365), DATE '2026-01-01'), 10 + MOD(x * 37, 490)
            FROM SYSTEM_RANGE(1, 10000)
            """);
    System.out.println("dodano " + added);
    try (ResultSet rows = statement.executeQuery("SELECT MIN(dzien), MAX(dzien), MIN(kwota), MAX(kwota) FROM zamowienia")) {
        rows.next();
        System.out.println(rows.getDate(1) + " do " + rows.getDate(2) + ", kwoty " + rows.getInt(3) + "–" + rows.getInt(4));
    }
}`) },
    19: { prompt: 'Dodaj zamówienie i dwie jego pozycje. Numer zamówienia nadaje baza, więc go odczytaj.', hint: 'executeUpdate(sql, Statement.RETURN_GENERATED_KEYS), potem getGeneratedKeys().', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY (START WITH 500) PRIMARY KEY, klient VARCHAR(20));\nCREATE TABLE pozycje (zamowienie_nr INT REFERENCES zamowienia, produkt VARCHAR(20));', `try (Statement statement = connection.createStatement()) {
    statement.executeUpdate("INSERT INTO zamowienia (klient) VALUES ('Ala')", Statement.RETURN_GENERATED_KEYS);
    int number;
    try (ResultSet keys = statement.getGeneratedKeys()) {
        keys.next();
        number = keys.getInt(1);
    }
    int items = statement.executeUpdate("INSERT INTO pozycje VALUES (" + number + ", 'mleko'), (" + number + ", 'chleb')"); // liczba z bazy, nie od człowieka
    System.out.println("zamówienie " + number + ", pozycji " + items); // 500, 2
}`) },
    20: { prompt: 'Zwróć z metody sam ResultSet tak, by jego zamknięcie zamknęło też Statement.', hint: 'statement.closeOnCompletion().', solution: M(KSIAZKI, `Statement statement = connection.createStatement();
statement.closeOnCompletion();
try (ResultSet rows = statement.executeQuery("SELECT tytul FROM ksiazki WHERE id = 1")) {
    rows.next();
    System.out.println(rows.getString(1) + ", polecenie zamknięte: " + statement.isClosed()); // false
}
System.out.println("po zamknięciu wyniku: " + statement.isClosed()); // true
// Mimo to bezpieczniej oddawać listę obiektów, a nie otwarty wynik.`) },
    21: { prompt: 'Popraw zapytanie sklejone z trzech linii, które kończy się wyjątkiem. Zapisz je też blokiem tekstowym.', hint: 'Wypisz gotowy tekst i spójrz na miejsca łączenia.', solution: M(KSIAZKI, `String broken = "SELECT tytul FROM ksiazki" + "WHERE cena > 40" + "ORDER BY cena";
String good = """
        SELECT tytul
        FROM ksiazki
        WHERE cena > 40
        ORDER BY cena
        """;
try (Statement statement = connection.createStatement()) {
    for (String sql : List.of(broken, good)) {
        try {
            System.out.println("pierwszy tytuł: " + one(statement, sql)); // Solaris
        } catch (SQLException e) {
            System.out.println(e.getSQLState() + " w: " + sql); // widać „ksiazkiWHERE”
        }
    }
}`, ONE) },
    22: { prompt: 'Sprawdź planem zapytania, czy baza użyje indeksu: przed jego dodaniem i po.', hint: 'EXPLAIN to zapytanie, więc executeQuery. Szukaj słów tableScan i nazwy indeksu.', solution: M('CREATE TABLE zamowienia AS SELECT x AS nr, MOD(x, 1000) AS klient FROM SYSTEM_RANGE(1, 20000);', `String sql = "EXPLAIN SELECT nr FROM zamowienia WHERE klient = 7";
try (Statement statement = connection.createStatement()) {
    System.out.println("przed: " + (one(statement, sql).toString().contains("tableScan") ? "czyta całą tabelę" : "używa indeksu"));
    statement.executeUpdate("CREATE INDEX zamowienia_klient ON zamowienia (klient)");
    System.out.println("po: " + (one(statement, sql).toString().contains("ZAMOWIENIA_KLIENT") ? "używa indeksu" : "czyta całą tabelę"));
}`, ONE) },
    23: { prompt: 'Napisz ostrożne usuwanie: podaj, ilu wierszy się spodziewasz. Inna liczba cofa całość.', hint: 'Transakcja wokół DELETE i porównanie liczby.', solution: M(KSIAZKI, `connection.setAutoCommit(false);
for (String condition : List.of("cena < 25", "cena < 250")) { // druga ma o zero za dużo
    try {
        System.out.println("usunięto " + deleteExactly(connection, condition, 1));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}
try (Statement statement = connection.createStatement()) {
    System.out.println("zostało: " + one(statement, "SELECT COUNT(*) FROM ksiazki")); // 4
}`, ONE + `static int deleteExactly(Connection connection, String condition, int expected) throws SQLException {
    try (Statement statement = connection.createStatement()) { // warunek pisze programista, nie użytkownik strony
        int deleted = statement.executeUpdate("DELETE FROM ksiazki WHERE " + condition);
        if (deleted != expected) {
            connection.rollback();
            throw new IllegalStateException("Miało zniknąć " + expected + ", a zniknęłoby " + deleted + ". Cofnięte.");
        }
        connection.commit();
        return deleted;
    }
}

`) },
    24: { prompt: 'Przygotuj bazę tak, by program można było uruchomić wiele razy: tabela i dane startowe bez błędów i powtórek.', hint: 'CREATE TABLE IF NOT EXISTS i MERGE.', solution: M('', `for (int start = 1; start <= 3; start++) {
    prepare(connection);
    try (Statement statement = connection.createStatement()) {
        System.out.println("uruchomienie " + start + ": kategorii " + one(statement, "SELECT COUNT(*) FROM kategorie")); // zawsze 2
    }
}`, ONE + `static void prepare(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute("CREATE TABLE IF NOT EXISTS kategorie (id INT PRIMARY KEY, nazwa VARCHAR(20))");
        statement.executeUpdate("MERGE INTO kategorie KEY (id) VALUES (1, 'powieść'), (2, 'dramat')");
    }
}
// W PostgreSQL to samo robi INSERT … ON CONFLICT DO NOTHING.

`) },
    25: { prompt: 'Odśwież tabelę z podsumowaniem tak, by czytający nigdy nie zobaczyli jej pustej.', hint: 'DELETE i INSERT w jednej transakcji. Sprawdź drugim połączeniem.', solution: A(ONE, `String url = "jdbc:h2:mem:sklep";
try (Connection writer = DriverManager.getConnection(url); Connection reader = DriverManager.getConnection(url);
     Statement write = writer.createStatement(); Statement read = reader.createStatement()) {
    write.execute("CREATE TABLE sprzedaz AS SELECT x AS nr, MOD(x, 3) AS dzial, 10 AS kwota FROM SYSTEM_RANGE(1, 9)");
    write.execute("CREATE TABLE podsumowanie AS SELECT dzial, SUM(kwota) AS suma FROM sprzedaz GROUP BY dzial");
    write.executeUpdate("INSERT INTO sprzedaz VALUES (10, 1, 500)");
    writer.setAutoCommit(false);
    write.executeUpdate("DELETE FROM podsumowanie");
    System.out.println("w trakcie widać działów: " + one(read, "SELECT COUNT(*) FROM podsumowanie")); // 3, stare dane
    write.executeUpdate("INSERT INTO podsumowanie SELECT dzial, SUM(kwota) FROM sprzedaz GROUP BY dzial");
    writer.commit();
    System.out.println("po odświeżeniu dział 1: " + one(read, "SELECT suma FROM podsumowanie WHERE dzial = 1")); // 530
}
// TRUNCATE w wielu bazach zatwierdza od razu, dlatego tu jest DELETE.`) },
    26: { prompt: 'Konsola ma pozwalać tylko na SELECT. Pokaż, że sprawdzenie początku tekstu nie wystarcza, i zrób to porządnie.', hint: 'Osobny użytkownik bazy z samym prawem SELECT.', solution: A(ONE, `String url = "jdbc:h2:mem:sklep";
String sneaky = "SELECT 1; DELETE FROM ksiazki";
try (Connection owner = DriverManager.getConnection(url, "szef", "x"); Statement admin = owner.createStatement()) {
    admin.execute("CREATE TABLE ksiazki AS SELECT x AS id FROM SYSTEM_RANGE(1, 5)");
    admin.execute("CREATE USER podglad PASSWORD 'p'");
    admin.execute("GRANT SELECT ON ksiazki TO podglad");
    if (sneaky.startsWith("SELECT")) { // „bezpieczne”
        admin.executeQuery(sneaky).close();
        System.out.println("po sprawdzeniu tekstu zostało: " + one(admin, "SELECT COUNT(*) FROM ksiazki")); // 0
    }
    admin.executeUpdate("INSERT INTO ksiazki SELECT x FROM SYSTEM_RANGE(1, 5)");
    try (Connection viewer = DriverManager.getConnection(url, "podglad", "p"); Statement statement = viewer.createStatement()) {
        System.out.println("odczyt działa: " + one(statement, "SELECT COUNT(*) FROM ksiazki")); // 5
        statement.executeQuery(sneaky);
    } catch (SQLException e) {
        System.out.println("usuwanie: odmowa " + e.getSQLState() + ", zostało " + one(admin, "SELECT COUNT(*) FROM ksiazki")); // 90096, 5
    }
}`) },
    27: { prompt: 'Przejdź przez 10 000 wierszy porcjami po 1000, nie trzymając wszystkich w pamięci. Zapamiętuj ostatni numer.', hint: 'WHERE nr > ostatni ORDER BY nr LIMIT 1000. Nie używaj OFFSET.', solution: M('CREATE TABLE zamowienia (nr INT PRIMARY KEY, kwota INT) AS SELECT x * 3, 10 FROM SYSTEM_RANGE(1, 10000);', `try (Statement statement = connection.createStatement()) {
    int last = 0, portions = 0, read;
    long sum = 0;
    do {
        read = 0;
        try (ResultSet rows = statement.executeQuery("SELECT nr, kwota FROM zamowienia WHERE nr > " + last + " ORDER BY nr LIMIT 1000")) {
            while (rows.next()) {
                last = rows.getInt("nr");
                sum += rows.getInt("kwota");
                read++;
            }
        }
        if (read > 0) portions++;
    } while (read == 1000);
    System.out.println("porcji " + portions + ", suma " + sum + ", ostatni nr " + last); // 10, 100000, 30000
}
// Po awarii wystarczy zacząć od zapisanego ostatniego numeru.`) },
    28: { prompt: 'Zrzuć tabelę do skryptu INSERT i odtwórz ją w drugiej bazie. Zadbaj o apostrofy i brak wartości.', hint: 'enquoteLiteral dla tekstu, słowo NULL dla braku.', solution: A(ONE + `static List<String> dump(Connection connection) throws SQLException {
    List<String> script = new ArrayList<>(List.of("CREATE TABLE klienci (id INT, nazwisko VARCHAR(40), miasto VARCHAR(40))"));
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, nazwisko, miasto FROM klienci ORDER BY id")) {
        while (rows.next()) {
            String city = rows.getString("miasto");
            script.add("INSERT INTO klienci VALUES (" + rows.getInt("id") + ", " + statement.enquoteLiteral(rows.getString("nazwisko")) + ", " + (city == null ? "NULL" : statement.enquoteLiteral(city)) + ")");
        }
    }
    return script;
}

`, `try (Connection from = DriverManager.getConnection("jdbc:h2:mem:"); Connection to = DriverManager.getConnection("jdbc:h2:mem:");
     Statement source = from.createStatement(); Statement target = to.createStatement()) {
    source.execute("CREATE TABLE klienci (id INT, nazwisko VARCHAR(40), miasto VARCHAR(40))");
    source.executeUpdate("INSERT INTO klienci VALUES (1, 'O''Neil', 'Łódź'), (2, 'Nowak', NULL)");
    for (String command : dump(from)) {
        System.out.println(command + ";");
        target.execute(command);
    }
    System.out.println("wierszy w kopii: " + one(target, "SELECT COUNT(*) FROM klienci") + ", bez miasta: " + one(target, "SELECT COUNT(*) FROM klienci WHERE miasto IS NULL")); // 2, 1
}
// Do prawdziwych kopii służą gotowe narzędzia, np. pg_dump.`) },
    29: { prompt: 'Zrób raport o bazie: każda tabela i liczba wierszy, od największej. Nazwy pobierz z samej bazy.', hint: 'INFORMATION_SCHEMA.TABLES. Najpierw zbierz nazwy do listy, potem licz.', solution: M(KSIAZKI + '\nCREATE TABLE zamowienia AS SELECT x AS nr FROM SYSTEM_RANGE(1, 120);\nCREATE TABLE "Pusta Tabela" (a INT);', `try (Statement statement = connection.createStatement()) {
    List<String> tables = new ArrayList<>();
    try (ResultSet rows = statement.executeQuery("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'PUBLIC'")) {
        while (rows.next()) tables.add(rows.getString(1));
    }
    Map<String, Long> sizes = new HashMap<>();
    for (String table : tables) sizes.put(table, (Long) one(statement, "SELECT COUNT(*) FROM " + statement.enquoteIdentifier(table, true)));
    sizes.entrySet().stream().sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .forEach(entry -> System.out.printf("%-14s %5d%n", entry.getKey(), entry.getValue()));
}`, ONE) },
    30: { prompt: 'Zbuduj małą konsolę SQL: kilka poleceń w jednym tekście, tabelka dla SELECT, liczba dla zmian, limit wierszy i czasu, błąd nie kończy pracy.', hint: 'Złóż podział skryptu, execute() i getMetaData() wyniku.', solution: M('', `runAll(connection, """
        CREATE TABLE zakupy (nazwa VARCHAR(20), cena INT);
        INSERT INTO zakupy VALUES ('mleko', 4), ('chleb; żytni', 6), ('ser', 12);
        SELECT nazwa, cena FROM zakupy ORDER BY cena;
        SELECT * FROM zakupyy; -- literówka
        DELETE FROM zakupy WHERE cena > 5;
        SELECT COUNT(*) AS zostalo FROM zakupy;
        """);`, PODZIAL + `static void runAll(Connection connection, String script) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.setMaxRows(100);
        statement.setQueryTimeout(5);
        for (String sql : split(script)) {
            System.out.println("> " + sql.lines().findFirst().orElse(""));
            try {
                if (statement.execute(sql)) print(statement.getResultSet());
                else System.out.println("  zmienionych wierszy: " + statement.getUpdateCount());
            } catch (SQLException e) {
                System.out.println("  błąd " + e.getSQLState());
            }
        }
    }
}

static void print(ResultSet rows) throws SQLException {
    int columns = rows.getMetaData().getColumnCount();
    List<List<String>> table = new ArrayList<>();
    List<String> header = new ArrayList<>();
    for (int i = 1; i <= columns; i++) header.add(rows.getMetaData().getColumnLabel(i));
    table.add(header);
    while (rows.next()) {
        List<String> line = new ArrayList<>();
        for (int i = 1; i <= columns; i++) line.add(String.valueOf(rows.getString(i)));
        table.add(line);
    }
    for (List<String> line : table) {
        StringBuilder text = new StringBuilder("  ");
        for (int i = 0; i < columns; i++) {
            int column = i;
            int width = table.stream().mapToInt(row -> row.get(column).length()).max().orElse(0);
            text.append(String.format("%-" + (width + 2) + "s", line.get(i)));
        }
        System.out.println(text.toString().stripTrailing());
    }
}

`) },
  },
  quiz: {
    1: Q('C', 'Skąd bierze się obiekt Statement?', ['new Statement()', 'DriverManager.statement()', 'connection.createStatement()', 'Tworzy się sam po otwarciu połączenia'], 'Statement należy do konkretnego połączenia i razem z nim się kończy.'),
    2: Q('C', 'Której metody użyjesz do SELECT?', ['executeUpdate', 'cancel', 'executeQuery', 'getUpdateCount, bo liczy wiersze'], 'Zwraca ResultSet, po którym idziesz przez next().'),
    3: Q('C', 'Co zwraca executeUpdate() dla UPDATE?', ['true albo false', 'Zmienione wiersze', 'Liczbę zmienionych wierszy', 'Liczbę wszystkich wierszy w tabeli'], 'Zero znaczy, że warunek WHERE nie trafił w żaden wiersz.'),
    4: Q('C', 'Co zwraca execute() dla SELECT?', ['Wiersze', 'Liczbę wierszy', 'true', 'false, gdy tabela ma mało wierszy'], 'true znaczy „jest wynik z wierszami”. Odbierzesz go przez getResultSet().'),
    5: Q('D', 'Co zwraca execute() dla udanego INSERT?', ['true', 'null', 'Liczbę wierszy', 'false'], 'false mówi tylko, że nie ma wierszy do czytania. Nieudane polecenie rzuciłoby wyjątek.'),
    6: Q('B', 'Czy zwykły Statement ma miejsca na dane, czyli znaki zapytania?', ['Tak', 'Nie, to robi PreparedStatement', 'Tak, ale tylko dla liczb', 'Tak, jeśli wyłączysz autocommit'], 'Statement dostaje gotowy tekst i nie wie, co w nim jest danymi.'),
    7: Q('D', 'Co grozi, gdy skleisz SQL z tekstem od użytkownika?', ['Wolniejszy start', 'Zła strefa czasowa', 'Za długa nazwa', 'Ktoś dopisze własne polecenie'], 'To SQL Injection. Wpisany tekst staje się częścią zapytania.'),
    8: Q('D', 'Co chroni przed wstrzyknięciem SQL?', ['setMaxRows()', 'Dłuższe hasło', 'execute()', 'PreparedStatement z parametrami'], 'Dane jadą osobno, więc baza nigdy nie potraktuje ich jak polecenia.'),
    9: Q('A', 'Czytasz wynik A i na tym samym Statement wysyłasz nowy SELECT. Co z A?', ['Zostaje zamknięty', 'Nic', 'Dostaje nowe wiersze', 'Oba wyniki łączą się w jeden'], 'Jeden Statement trzyma jeden otwarty wynik. Do dwóch weź dwa obiekty.'),
    10: Q('C', 'Co zwraca getUpdateCount() po SELECT?', ['0', 'Liczbę wierszy', '-1', 'Liczbę kolumn w wyniku zapytania'], '-1 znaczy „tu nie ma liczby zmian, bo są wiersze”.'),
    11: J('C', 'Co wypisze:', ['true', '3', '2', '0'], 'Warunek pasuje do książek za 30 i 45. Liczą się trafione wiersze, a nie cała tabela.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate(\n    "UPDATE ksiazki SET cena = cena - 5 WHERE cena >= 30"));', [KS]),
    12: J('A', 'Co wypisze:', ['0', '1', 'Błąd, nie ma książki 99', '-1'], 'Dla bazy to poprawne polecenie, które nic nie zmieniło. Sprawdź tę liczbę w kodzie.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate(\n    "UPDATE ksiazki SET cena = 1 WHERE id = 99"));', [KS]),
    13: J('D', 'Co wypisze:', ['true true', 'true false', 'false false', 'false true'], 'INSERT nie daje wierszy, a SELECT tak, nawet gdy wynik jest pusty.', 'Statement statement = connection.createStatement();\nboolean a = statement.execute("INSERT INTO ksiazki VALUES (4, \'Potop\', 60)");\nboolean b = statement.execute("SELECT * FROM ksiazki WHERE id = 99");\nSystem.out.println(a + " " + b);', [KS]),
    14: J('B', 'Co się stanie?', ['Wypisze 3', 'SQLException przy drugim next()', 'Wypisze 1', 'Zapytania wykonają się na zmianę'], 'Drugi SELECT zamknął pierwszy wynik. Potrzebne są dwa obiekty Statement.', 'Statement statement = connection.createStatement();\nResultSet a = statement.executeQuery("SELECT id FROM ksiazki ORDER BY id");\na.next();\nResultSet b = statement.executeQuery("SELECT 1");\na.next();\nSystem.out.println(a.getInt(1));', [KS], { ocz: 'BLAD 90007' }),
    15: J('D', 'Co wypisze:', ['3', '0', '2', '1'], 'setMaxRows(1) odcina resztę po cichu, bez błędu.', 'Statement statement = connection.createStatement();\nstatement.setMaxRows(1);\nResultSet rows = statement.executeQuery("SELECT * FROM ksiazki");\nint count = 0;\nwhile (rows.next()) count++;\nSystem.out.println(count);', [KS]),
    16: J('B', 'Co się stanie?', ['Ceny się zmienią, wypisze 3', 'SQLException', 'Wypisze pusty wynik', 'Wypisze null'], 'executeQuery() jest dla poleceń, które zwracają wiersze. Dla UPDATE weź executeUpdate().', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("UPDATE ksiazki SET cena = 0");\nSystem.out.println(rows.next());', [KS], { ocz: 'BLAD 90002' }),
    17: J('D', 'Co wypisze:', ['1', 'true', 'Błąd', '0'], 'Utworzenie tabeli nie zmienia żadnych wierszy.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate("CREATE TABLE notatki (a INT)"));'),
    18: J('A', 'Co się stanie?', ['SQLException, błąd składni', 'Zapisze O\'Neil', 'Zapisze samo O', 'Zapisze O\'\'Neil z dwoma apostrofami'], 'Apostrof w nazwisku zakończył tekst za wcześnie. PreparedStatement nie ma tego kłopotu.', 'String name = "O\'Neil";\nStatement statement = connection.createStatement();\nstatement.execute("CREATE TABLE klienci (nazwisko VARCHAR(20))");\nstatement.executeUpdate("INSERT INTO klienci VALUES (\'" + name + "\')");\nSystem.out.println("zapisane");', [], { ocz: 'BLAD 42000' }),
    19: J('A', 'Ktoś wpisał w formularzu:  x\' OR 1=1 --   Co wypisze:', ['3', '0', '1', 'Błąd składni'], 'Warunek 1=1 jest zawsze prawdziwy, a -- ukrywa resztę. Zniknęły wszystkie wiersze.', 'String title = "x\' OR 1=1 --";\nStatement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate(\n    "DELETE FROM ksiazki WHERE tytul = \'" + title + "\'"));', [KS]),
    20: J('A', 'Co wypisze:', ['0', '3', 'Błąd składni', '1'], 'Nie ma książki o takim dziwnym tytule. Wpisany tekst pozostał tylko tekstem.', 'String title = "x\' OR 1=1 --";\nPreparedStatement statement = connection.prepareStatement(\n    "DELETE FROM ksiazki WHERE tytul = ?");\nstatement.setString(1, title);\nSystem.out.println(statement.executeUpdate());', [KS]),
    21: J('C', 'Co się stanie?', ['Wypisze 30', 'Wypisze 45', 'SQLException', 'Wypisze ceny ze wszystkich wierszy'], 'Brakuje spacji, więc baza szuka tabeli „ksiazkiWHERE”. Wypisz gotowy tekst albo użyj bloku tekstowego.', 'String sql = "SELECT cena FROM ksiazki" + "WHERE id = 1";\nResultSet rows = connection.createStatement().executeQuery(sql);\nrows.next();\nSystem.out.println(rows.getInt(1));', [KS], { ocz: 'BLAD 42S02' }),
    22: J('B', 'Co wypisze:', ['false', 'true', 'null', 'Błąd'], 'UPDATE na tym samym Statement też zamyka czytany wynik.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT id FROM ksiazki");\nstatement.executeUpdate("UPDATE ksiazki SET cena = 0");\nSystem.out.println(rows.isClosed());', [KS]),
    23: J('C', 'Co wypisze:', ['1', '2', '3', 'Błąd przy drugim zapytaniu'], 'Każdy Statement ma własny wynik, więc 1 + 2 to 3.', 'Statement x = connection.createStatement();\nStatement y = connection.createStatement();\nResultSet a = x.executeQuery("SELECT 1");\nResultSet b = y.executeQuery("SELECT 2");\na.next();\nb.next();\nSystem.out.println(a.getInt(1) + b.getInt(1));'),
    24: J('B', 'Co wypisze:', ['3', '2', '1', '0'], 'Dwa wiersze trafiły do nowej tabeli prosto w bazie, bez podróży do Javy.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE tanie (id INT, tytul VARCHAR(20), cena INT)");\nSystem.out.println(statement.executeUpdate(\n    "INSERT INTO tanie SELECT * FROM ksiazki WHERE cena < 40"));', [KS]),
    25: J('D', 'Co wypisze:', ['0', '1', 'null', '100'], 'Numer nadała baza, a getGeneratedKeys() go oddaje.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE z (nr INT GENERATED ALWAYS AS IDENTITY (START WITH 100), k VARCHAR(9))");\nstatement.executeUpdate("INSERT INTO z (k) VALUES (\'Ala\')", Statement.RETURN_GENERATED_KEYS);\nResultSet keys = statement.getGeneratedKeys();\nkeys.next();\nSystem.out.println(keys.getInt(1));'),
    26: J('B', 'Co wypisze:', ["O'Neil", "'O''Neil'", "'O'Neil'", 'O\\\'Neil'], 'Dodaje apostrofy wokół i podwaja ten w środku. Przydaje się przy tworzeniu skryptów SQL.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.enquoteLiteral("O\'Neil"));'),
    27: Q('D', 'execute() zwróciło false. Co z tego wynika?', ['Polecenie się nie udało', 'Tabela jest pusta', 'Trzeba powtórzyć', 'Nie ma wierszy do odczytania'], 'Błąd zawsze przychodzi jako wyjątek, a nie jako false.'),
    28: Q('B', 'UPDATE miał zmienić jeden wiersz, a zwrócił 5000. Co zrobić?', ['Nic, udało się', 'Cofnąć transakcję i sprawdzić WHERE', 'Wysłać jeszcze raz', 'Zmniejszyć tabelę do jednego wiersza'], 'Dlatego przy ważnych zmianach porównuj liczbę przed commit().'),
    29: Q('B', 'Kiedy zwykły Statement jest w porządku?', ['Przy logowaniu', 'Przy stałym tekście bez danych z zewnątrz', 'Przy wyszukiwarce', 'Zawsze, gdy użytkownik jest zalogowany'], 'Np. tworzenie tabel albo raport o niezmiennej treści.'),
    30: Q('C', 'Co jest w ResultSet, gdy SELECT nic nie znalazł?', ['null', 'Wyjątek', 'Pusty wynik, next() da false', 'Jeden wiersz z samymi zerami'], 'executeQuery() nigdy nie zwraca null, więc sprawdzasz tylko next().'),
    31: Q('D', 'Co robi setQueryTimeout(5)?', ['Czeka 5 sekund przed startem', 'Powtarza 5 razy', 'Ogranicza wynik do 5 wierszy', 'Przerywa zapytanie po 5 sekundach'], 'Dostaniesz SQLTimeoutException. Połączenie zwykle działa dalej.'),
    32: Q('B', 'Ile wynosi limit czasu zapytania, gdy go nie ustawisz?', ['30 sekund', 'Nie ma limitu', '1 sekunda', 'Tyle, ile limit czekania na połączenie'], 'Zero oznacza brak limitu, więc złe zapytanie może trwać godzinami.'),
    33: Q('A', 'Jak przerwać długie zapytanie przyciskiem „Przerwij”?', ['statement.cancel() z innego wątku', 'System.exit(0)', 'rows.next()', 'Wysłać drugie, szybsze zapytanie'], 'Wątek z zapytaniem jest zajęty czekaniem, więc sam tego nie zrobi.'),
    34: Q('D', 'Czym różni się setMaxRows(100) od LIMIT 100?', ['Niczym', 'LIMIT działa tylko w Javie', 'setMaxRows sortuje', 'O LIMIT baza wie, planując zapytanie'], 'Z LIMIT może skończyć szybciej. setMaxRows to bezpiecznik po stronie programu.'),
    35: Q('A', 'Do czego służy setFetchSize(500)?', ['Do pobierania wierszy porcjami', 'Do limitu wyniku', 'Do rozmiaru tabeli', 'Do liczby kolumn w jednym wierszu'], 'Wszystkie wiersze i tak dostaniesz, ale nie wszystkie naraz w pamięci.'),
    36: Q('A', 'PostgreSQL ignoruje setFetchSize i wczytuje wszystko. Czego brakuje?', ['setAutoCommit(false)', 'Indeksu', 'LIMIT', 'Większej ilości pamięci na serwerze'], 'Pobieranie porcjami działa tam tylko wewnątrz transakcji.'),
    37: Q('C', 'Która metoda pasuje do CREATE TABLE?', ['executeQuery', 'getResultSet', 'executeUpdate lub execute', 'Żadna, tabele tworzy się poza Javą'], 'executeQuery() rzuci wyjątek, bo nie przyjdą żadne wiersze.'),
    38: Q('C', 'Nazwa kolumny do sortowania przychodzi z adresu strony. Jak bezpiecznie?', ['Wkleić do SQL', 'ORDER BY ?', 'Wybrać z listy dozwolonych nazw', 'Usunąć z niej wszystkie spacje i wkleić'], 'Znak zapytania zastępuje tylko wartości, nie nazwy.'),
    39: Q('C', 'Co stanie się z ORDER BY ?, gdy podstawisz tekst "cena"?', ['Posortuje po cenie', 'Błąd kompilacji', 'Nie posortuje po kolumnie cena', 'Zmieni nazwę kolumny na cena'], 'Baza widzi stały napis, taki sam dla każdego wiersza. Część baz zgłosi błąd.'),
    40: Q('D', 'Czemu usuwanie apostrofów z danych to słaba ochrona?', ['Jest za wolne', 'Java nie umie', 'Zmienia kolor tekstu', 'Psuje nazwiska i nie chroni pól z liczbą'], 'W WHERE id = 5 OR 1=1 nie ma żadnego apostrofu.'),
    41: Q('B', 'Ten sam SELECT różni się tylko numerem i idzie milion razy. Co lepsze?', ['Statement', 'PreparedStatement', 'execute()', 'Milion osobnych obiektów Connection'], 'Baza może raz przygotować plan i używać go dla kolejnych numerów.'),
    42: Q('A', 'Czy jeden Statement może wykonać kilka poleceń po kolei?', ['Tak, dowolnie wiele', 'Nie, tylko jedno', 'Tak, ale tylko SELECT', 'Tak, po ponownym otwarciu połączenia'], 'Kończysz jeden wynik i wysyłasz następne polecenie.'),
    43: Q('D', 'Kto zamknie Statement, gdy zamkniesz Connection?', ['Nikt', 'Garbage collector', 'Użytkownik', 'Sterownik, razem z połączeniem'], 'Przy puli bywa różnie, więc i tak używaj try dla każdego obiektu.'),
    44: Q('C', 'Pętla tworzy Statement 10 000 razy i nie zamyka. Co grozi?', ['Nic', 'Szybsza praca', 'Zabraknie pamięci lub kursorów w bazie', 'Tabela zostanie zablokowana do odczytu'], 'Utwórz jeden przed pętlą albo zamykaj przez try.'),
    45: Q('B', 'UPDATE ustawił cenę 30 tam, gdzie już było 30. Czy wiersz się liczy?', ['Nigdy', 'Zwykle tak, liczą się trafione', 'Tak, ale jako dwa', 'Zależy od liczby kolumn w tabeli'], 'JDBC mówi o wierszach pasujących do WHERE. Sam serwer MySQL liczy inaczej, sterownik to wyrównuje.'),
    46: Q('D', 'Kiedy przyda się executeLargeUpdate()?', ['Przy długim SQL', 'Przy dużych liczbach w kolumnie', 'Przy CREATE TABLE', 'Gdy zmienisz ponad 2 miliardy wierszy'], 'Zwraca long. Zwykłe int by się przekręciło.'),
    47: Q('D', 'Chcesz wykonać plik ze stoma poleceniami. Czego użyć w projekcie?', ['split(";")', 'Stu metod', 'Ręcznego kopiowania', 'Narzędzia do migracji, np. Flyway'], 'Zna średniki w tekstach i pamięta, co już wykonano.'),
    48: Q('B', 'Czemu sql.split(";") bywa złe?', ['Jest za wolne', 'Średnik może być w tekście lub komentarzu', 'Usuwa spacje', 'Metoda split działa tylko dla cyfr'], "INSERT … VALUES ('mleko; chleb') zostałby rozcięty na pół."),
    49: Q('C', 'Czemu nie wysyłać kilku poleceń w jednym tekście?', ['SQL tego zabrania', 'Zajmuje dysk', 'Nie każdy sterownik pozwala, a wynik jest niejasny', 'Bo wykonają się w losowej kolejności'], 'Po błędzie w środku nie wiadomo, co się zapisało. Wysyłaj po jednym, w transakcji.'),
    50: Q('C', 'MySQL ma opcję allowMultiQueries, domyślnie wyłączoną. Czemu to dobrze?', ['Szybciej się łączy', 'Oszczędza miejsce', 'Utrudnia dopisanie drugiego polecenia przy ataku', 'Zmniejsza liczbę tabel w bazie'], 'Nie zastępuje to parametrów. Atak może zmienić też jedno zapytanie.'),
    51: Q('B', 'Pętla: SELECT listy, a potem osobny SELECT dla każdego z 500 wierszy. Jak poprawić?', ['Większa pula', 'Jedno zapytanie z JOIN lub GROUP BY', 'setMaxRows(1)', 'Uruchomić pętlę w pięciuset wątkach'], 'To problem N+1: 501 podróży do bazy zamiast jednej.'),
    52: Q('C', 'Podnosisz ceny o 10% w całej tabeli. Najlepiej?', ['Wczytać, policzyć i zapisać po jednym', 'Usunąć i wstawić od nowa', 'Jeden UPDATE z cena * 1.1', 'Osobne połączenie dla każdego wiersza'], 'Baza policzy to na miejscu, bez wożenia danych.'),
    53: Q('D', 'Co jest szybsze przy 1000 wierszy przez sieć?', ['1000 × INSERT', '1000 połączeń', '1000 × execute()', 'Jeden INSERT z wieloma wierszami'], 'Płacisz za jedną podróż. Jeszcze wygodniejszy bywa zapis paczkami.'),
    54: Q('C', 'INSERT z milionem wierszy w jednym tekście. Czemu to zły pomysł?', ['Nie da się zapisać w Javie', 'Za krótki', 'Zajmie ogromną pamięć lub przekroczy limit bazy', 'Baza wstawi tylko pierwszy tysiąc wierszy'], 'Dziel na porcje, np. po 1000, albo użyj wczytywania z pliku.'),
    55: Q('A', 'Do czego przydaje się EXPLAIN wysłany przez executeQuery?', ['Pokazuje plan zapytania', 'Tłumaczy SQL na polski', 'Naprawia błąd', 'Uruchamia zapytanie bez zapisywania logów'], 'Zobaczysz, czy baza użyje indeksu, czy przeczyta całą tabelę.'),
    56: Q('B', 'Polecenie poszło, ale druga aplikacja nie widzi zmian. Co sprawdzasz najpierw?', ['Nazwę klasy', 'commit() i to, czy to ta sama baza', 'Wersję IDE', 'Czy tabela ma parzystą liczbę kolumn'], 'Przy wyłączonym autocommit zmiany czekają na zatwierdzenie.'),
    57: Q('D', 'Co zrobi DELETE FROM ksiazki bez WHERE?', ['Błąd', 'Usunie pierwszy wiersz', 'Zapyta o zgodę', 'Usunie wszystkie wiersze'], 'Baza nie zapyta. Transakcja i sprawdzenie liczby dają szansę na cofnięcie.'),
    58: Q('A', 'Jak ćwiczyć niebezpieczny UPDATE?', ['Najpierw SELECT z tym samym WHERE', 'Od razu na produkcji', 'Bez WHERE', 'Dwa razy szybko jeden po drugim'], 'Zobaczysz dokładnie te wiersze, które się zmienią.'),
    59: Q('A', 'Co robi closeOnCompletion()?', ['Zamyka Statement po zamknięciu wyniku', 'Zamyka bazę', 'Kończy transakcję', 'Zamyka połączenie po pierwszym SELECT'], 'Rzadko potrzebne. Zwykle prostszy jest blok try.'),
    60: Q('C', 'Która kolejność zamykania jest naturalna?', ['Connection, Statement, ResultSet', 'Dowolna, byle szybko', 'ResultSet, Statement, Connection', 'Statement, Connection, ResultSet'], 'Od wewnątrz na zewnątrz. try zrobi to za Ciebie.'),
    61: Q('B', 'Konsola ma pozwalać tylko na odczyt. Pewne rozwiązanie?', ['Sprawdzić, czy tekst zaczyna się od SELECT', 'Użytkownik bazy z samym prawem SELECT', 'Zamienić DELETE na puste', 'Zabronić średników i wielkich liter'], 'Tekst da się oszukać na wiele sposobów. Uprawnień w bazie nie.'),
    62: Q('D', 'Czy SELECT może coś zmienić w bazie?', ['Nigdy', 'Tylko w H2', 'Tak, każdą tabelę', 'Tak, np. gdy wywoła funkcję, która zapisuje'], 'Także SELECT … FOR UPDATE zakłada blokady. Dlatego liczą się uprawnienia.'),
    63: Q('A', 'Co lepiej zapisać w logu przy błędzie zapytania?', ['Kod błędu i treść bez danych osobowych', 'Hasło do bazy', 'Tylko „błąd”', 'Całą zawartość tabeli, której dotyczyło'], 'Kod powie, co się stało, a treść gdzie.'),
    64: Q('A', 'Zapytanie z dziesięciu linii. Jak zapisać je w Javie?', ['Blok tekstowy """', 'Dziesięć zmiennych', 'Jedna linia na 400 znaków', 'Tablica znaków zamieniana na tekst'], 'Czyta się jak SQL i nie zgubisz spacji przy łączeniu.'),
    65: Q('D', 'Czy średnik na końcu SQL w Javie jest potrzebny?', ['Tak, zawsze', 'Tylko przy SELECT', 'Tylko w transakcji', 'Nie, a niektóre bazy go odrzucą'], 'Oracle zgłosi błąd. Średnik rozdziela polecenia w konsoli i skryptach.'),
    66: Q('D', 'Statement z wartością: "WHERE id = " + id, gdzie id to int. Czy to groźne?', ['Tak, zawsze', 'Tak, bo int bywa ujemny', 'Nie, a nawet szybsze', 'Atak się nie uda, ale parametry i tak są lepsze'], 'W int nie zmieści się SQL. Ktoś może jednak kiedyś zmienić typ na String.'),
    67: Q('B', 'Które polecenie zwróci 0, choć zrobiło dużo?', ['DELETE stu wierszy', 'DROP TABLE', 'UPDATE wszystkich', 'INSERT z trzema wierszami naraz'], 'Zmiany budowy bazy nie są liczone w wierszach.'),
    68: Q('D', 'Metoda zwraca void i woła executeUpdate(). Co warto poprawić?', ['Dodać sleep', 'Zmienić na executeQuery', 'Nic', 'Oddać lub sprawdzić liczbę wierszy'], 'Kto woła metodę, powinien wiedzieć, czy coś się zmieniło.'),
    69: Q('C', 'Usuwasz konto i dostajesz 0. Co powiedzieć użytkownikowi strony?', ['„Usunięto”', 'Pokazać kod SQL', '„Nie znaleziono takiego konta”', 'Nic, tylko odświeżyć całą stronę'], 'Zero wierszy znaczy, że nie było czego usunąć. W API to zwykle odpowiedź 404.'),
    70: Q('A', 'Dwie osoby naraz ustawiają status zamówienia warunkiem WHERE status = \'nowe\'. Co dostaną?', ['Jedna 1, druga 0', 'Obie 1', 'Obie błąd', 'Obie 0, bo zapisy się znoszą'], 'Druga czeka na pierwszą i nie trafia już w warunek. Liczba wierszy mówi, kto wygrał.'),
    71: Q('B', 'Co oznacza „too many connections” w pętli ze Statement?', ['Za dużo zapytań', 'Każdy obrót otwiera nowe połączenie', 'Za długi SQL', 'Zbyt wiele kolumn w wyniku zapytania'], 'Połączenie otwórz raz, przed pętlą, i używaj go w każdym obrocie.'),
    72: Q('B', 'Jak nazwać kolumnę COUNT(*), by odczytać ją po nazwie?', ['Nie da się', 'COUNT(*) AS ile', 'rows.getInt("COUNT")', 'Trzeba zmienić nazwę w definicji tabeli'], 'Potem rows.getInt("ile"). Można też czytać po numerze: getInt(1).'),
    73: Q('D', 'Po co ORDER BY w zapytaniu testu?', ['Dla szybkości', 'Tak wymaga JDBC', 'Żeby było więcej wierszy', 'Bez niego kolejność nie jest gwarantowana'], 'Test raz przejdzie, a raz nie, choć kod jest ten sam.'),
    74: Q('D', 'Czemu lepiej wypisać kolumny niż SELECT * w kodzie?', ['Bo * jest zabronione', 'Bo jest krócej', 'Bo * sortuje', 'Nowa kolumna nie zmieni wyniku ani nie zwolni programu'], 'Czytający od razu widzi, czego używasz.'),
    75: Q('C', 'Program ma używać nazwy tabeli z pliku ustawień. Co zrobić?', ['Znak ?', 'Wkleić bez sprawdzania', 'Sprawdzić z listą i użyć enquoteIdentifier', 'Zaszyfrować nazwę przed wysłaniem do bazy'], 'Nazwa nie jest wartością, więc parametr tu nie działa.'),
    76: Q('B', 'enquoteIdentifier("moja tabela", true) zwróci:', ['moja tabela', '"moja tabela"', "'moja tabela'", '[moja tabela] w nawiasach kwadratowych'], 'Cudzysłów obejmuje nazwy, a apostrof teksty. Sposób zapisu może zależeć od bazy.'),
    77: Q('A', 'Jaka jest różnica między \' a " w standardowym SQL?', ['Apostrof: tekst, cudzysłów: nazwa', 'Żadna', 'Odwrotnie', 'Cudzysłów oznacza zawsze liczbę'], 'WHERE miasto = "Opole" szuka kolumny o nazwie Opole.'),
    78: Q('B', 'Log pokazuje 300 razy to samo zapytanie na jedno wejście na stronę. Co to?', ['Dobry cache', 'Zapytanie w pętli', 'Atak', 'Zwykłe zachowanie każdej bazy danych'], 'Policz zapytania na żądanie. Zwykle wystarczy jedno albo dwa.'),
    79: Q('A', 'Co najtrudniej zauważyć w kodzie ze sklejanym SQL?', ['Brak spacji i apostrofu', 'Nazwę klasy', 'Liczbę metod', 'To, że plik ma rozszerzenie java'], 'Dlatego przy błędzie składni najpierw wypisz gotowy tekst.'),
    80: Q('C', 'Warunki wyszukiwania są opcjonalne. Jak zbudować bezpieczny SQL?', ['Wkleić wartości', 'Jedno zapytanie na każdą możliwość', 'Dokładać stałe kawałki ze znakiem ? i listę wartości', 'Pobrać wszystko i filtrować w przeglądarce'], 'Tekst zależy od tego, które pola są wypełnione, ale nigdy od ich treści.'),
    81: Q('B', 'Zapytanie działa w konsoli, a w Javie błąd składni. Pierwszy krok?', ['Przeinstalować bazę', 'Wypisać tekst, który naprawdę wysyłasz', 'Zmienić sterownik', 'Zamienić wszystkie litery na wielkie'], 'Zwykle brakuje spacji, apostrofu albo wartość jest pusta.'),
    82: Q('B', 'Co zwróci INSERT … SELECT, gdy SELECT nic nie znajdzie?', ['Wyjątek', '0', '-1', 'null, bo nie było żadnych wierszy'], 'Nic nie wstawiono i to jest poprawny wynik.'),
    83: Q('A', 'Jak skasować wszystkie wiersze najszybciej?', ['TRUNCATE TABLE', 'DELETE w pętli po id', 'UPDATE na NULL', 'SELECT z opcją usuwania po odczycie'], 'Uwaga: w wielu bazach nie da się go cofnąć i nie uruchamia wyzwalaczy.'),
    84: Q('B', 'Czemu Statement nazywa się też „dynamicznym” SQL?', ['Bo jest szybki', 'Tekst może być za każdym razem inny', 'Bo zmienia tabele', 'Bo działa tylko, gdy baza jest włączona'], 'Baza musi go za każdym razem zrozumieć od nowa.'),
    85: Q('D', 'Ile razy baza analizuje tekst przy 100 różnych sklejonych SELECT?', ['0', '1', '10', '100'], 'Każdy tekst jest dla niej nowy. Jeden tekst z parametrem analizuje zwykle raz.'),
    86: Q('A', 'Raport trwa 40 s i blokuje stronę. Co ustawisz najpierw?', ['Limit czasu i osobne konto lub pulę', 'Więcej wątków', 'setMaxRows(0)', 'Automatyczne ponawianie co sekundę'], 'Potem popraw samo zapytanie, np. dodaj indeks.'),
    87: Q('A', 'SQLTimeoutException. Czy ponowić od razu?', ['Raczej nie, zapytanie jest za ciężkie', 'Tak, sto razy', 'Tak, bez limitu', 'Tak, w kilku wątkach równocześnie'], 'Ponawianie dołoży pracy przeciążonej bazie.'),
    88: Q('A', 'Które dane można wstawić do sklejanego SQL?', ['Stałe napisane przez Ciebie w kodzie', 'Login z formularza', 'Nagłówek z przeglądarki', 'Nazwę pliku przesłanego przez użytkownika'], 'Wszystko, co przychodzi z zewnątrz, podawaj przez parametry.'),
    89: Q('A', 'Dane pochodzą z własnej bazy. Czy można je sklejać?', ['Nie, mógł je wpisać użytkownik', 'Tak, są bezpieczne', 'Tak, jeśli są krótkie', 'Tak, bo baza sprawdziła je przy zapisie'], 'Złośliwy tekst zapisany wczoraj zadziała dziś. To atak drugiego stopnia.'),
    90: Q('D', 'Która metoda powie, czy obiekt Statement jest zamknięty?', ['hasNext()', 'getUpdateCount()', 'isValid()', 'isClosed()'], 'isValid() ma Connection, a nie Statement.'),
    91: Q('C', 'Jak w teście sprawdzić, że metoda usuwa jeden wiersz?', ['Popatrzeć na ekran', 'Zmierzyć czas', 'Sprawdzić zwróconą liczbę i COUNT(*) po niej', 'Uruchomić ją na produkcji i porównać kopie'], 'Liczba mówi, ile usunięto, a COUNT(*), czy reszta została.'),
    92: Q('A', 'Rekrutacja: „executeQuery, executeUpdate, execute?”', ['Wiersze, liczba zmian, dowolne polecenie', 'To synonimy', 'Szybka, wolna, średnia', 'Dla H2, dla MySQL i dla PostgreSQL'], 'Dodaj, że execute() zwraca true, gdy są wiersze.'),
    93: Q('C', 'Rekrutacja: „Statement czy PreparedStatement?”', ['Statement jest nowszy', 'To to samo', 'Dla wartości zawsze PreparedStatement', 'Statement, gdy zależy nam na bezpieczeństwie'], 'Bezpieczeństwo, brak kłopotów z apostrofami i ponowne użycie planu.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['UPDATE bez trafień rzuca wyjątek', 'executeQuery nie zwraca null', 'execute przyjmie każde polecenie', 'Statement trzyma jeden otwarty wynik'], 'Dostaniesz 0. To, czy to błąd, decyduje Twój program.'),
    95: Q('C', 'Kolega pisze: replace("\'", "") i skleja. Co powiesz na przeglądzie kodu?', ['Dobrze', 'Dodaj toLowerCase()', 'Użyj parametrów, to prostsze i pewne', 'Usuń jeszcze średniki i będzie dobrze'], 'Własne czyszczenie zawsze coś pominie i psuje prawdziwe dane.'),
    96: Q('A', 'Skrypt zmian ma działać także przy drugim uruchomieniu. Co pomoże?', ['IF NOT EXISTS i MERGE', 'Usunięcie bazy', 'Komentarz „nie uruchamiać”', 'Zmiana nazwy tabeli przy każdym starcie'], 'Takie polecenia dają ten sam stan, ile razy ich nie wyślesz.'),
    97: Q('D', 'Program napisał „zmieniono”, a dane są stare. Najczęstsza przyczyna?', ['Zepsuty dysk', 'Zła czcionka', 'Baza kłamie', 'Nikt nie sprawdził, że zmieniło się 0 wierszy'], 'Drugi podejrzany to brak commit() przy wyłączonym autocommit.'),
    98: Q('B', 'Ułóż bezpieczną zmianę ważnych danych.', ['UPDATE, commit, sprawdzenie', 'SELECT, UPDATE, sprawdzenie liczby, commit', 'commit, UPDATE, SELECT', 'UPDATE, zamknięcie programu, SELECT'], 'Dopóki nie ma commit(), możesz się wycofać.'),
    99: Q('B', 'Co jest najlepszym zwyczajem przy każdym executeUpdate()?', ['Powtórzyć dla pewności', 'Sprawdzić zwróconą liczbę', 'Ignorować wynik', 'Od razu usunąć obiekt Connection'], 'Jeden warunek if wyłapuje literówki, brak wiersza i zapomniany WHERE.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['execute() zwraca liczbę wierszy', 'Statement sam chroni przed atakiem', 'Dobierz metodę, sprawdź wynik, nie sklejaj danych', 'Każde zapytanie wymaga nowego połączenia'], 'Te trzy nawyki usuwają większość kłopotów ze zwykłym SQL w Javie.'),
  },
  grafiki: [
    { plik: 'q-execute', pytania: [4, 5, 27], svg: ['tabele', { title: 'Co powiedziało execute()?',
      alt: 'SELECT, nawet pusty, daje true i getUpdateCount minus jeden. UPDATE daje false i liczbę wierszy. CREATE false i zero. Literówka rzuca wyjątek.',
      tables: [{ name: 'wynik execute(sql)', cols: ['polecenie', 'execute()', 'getUpdateCount()'], rows: [['SELECT z wierszami', 'true', '-1'], ['SELECT bez wierszy', 'true', '-1'], ['UPDATE dwóch wierszy', 'false', '2'], ['CREATE TABLE', 'false', '0'], ['literówka w SQL', 'wyjątek', '']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'host', '3,1': 'host', '4,1': 'no' } }], note: 'true i false mówią o wierszach. O niepowodzeniu mówi wyjątek.' }] },
    { plik: 'q-sklejanie', pytania: [7, 19, 40], svg: ['rozbior', { title: "WHERE tytul = '…' po wpisaniu cudzego tekstu", alt: "Wpisany tekst x' OR 1=1 -- kończy napis, dodaje warunek zawsze prawdziwy i ukrywa resztę zapytania.",
      parts: [{ code: "'x'", name: 'koniec tekstu', desc: 'apostrof z formularza', tone: 'host' }, { code: 'OR 1=1', name: 'nowy warunek', desc: 'zawsze prawdziwy', tone: 'no' }, { code: "--'", name: 'komentarz', desc: 'ukrywa resztę', tone: 'brak' }], note: 'Dane stały się poleceniem. DELETE usunie wszystkie wiersze.' }] },
    { plik: 'q-podroze', pytania: [51, 52, 53], svg: ['tabele', { title: 'Ile podróży do bazy? Sieć: 2 ms w dwie strony',
      alt: '500 wierszy: SELECT i 500 zapytań to 501 podróży i około sekundy, jedno zapytanie z JOIN to jedna podróż i 2 ms.',
      tables: [{ name: '500 wierszy', cols: ['sposób', 'podróże', 'sama sieć'], rows: [['lista + SELECT w pętli', '501', '1002 ms'], ['500 × UPDATE', '500', '1000 ms'], ['jedno zapytanie z JOIN', '1', '2 ms'], ['jeden UPDATE', '1', '2 ms']], cell: { '0,2': 'no', '1,2': 'no', '2,2': 'ok', '3,2': 'ok' } }], note: 'Baza policzy to samo, tylko bez czekania na sieć.' }] },
    { plik: 'q-wyscig', pytania: [12, 69, 70], svg: ['tabele', { title: "UPDATE … SET status = 'wydane' WHERE nr = 7 AND status = 'nowe'",
      alt: 'Osoba A dostaje 1, bo zmieniła status. Osoba B dostaje 0, bo zamówienie nie jest już nowe.',
      tables: [{ name: 'dwie osoby klikają naraz', cols: ['kto', 'status przed', 'zwrócona liczba', 'co zrobić'], rows: [['A', 'nowe', '1', 'wydać paczkę'], ['B', 'wydane', '0', 'napisać: już wydana']], cell: { '0,2': 'ok', '1,2': 'host' } }], note: 'Bez sprawdzenia liczby paczka wyszłaby dwa razy.' }] },
    { plik: 'q-bezpieczniki', pytania: [31, 33, 34, 35], svg: ['warstwy', { title: 'Cztery bezpieczniki zapytania', alt: 'setQueryTimeout ogranicza czas, setMaxRows liczbę wierszy, setFetchSize porcję, cancel przerywa na żądanie.',
      rows: [{ name: 'setQueryTimeout', desc: 'przerywa po podanej liczbie sekund', tag: 'czas', tone: 'host' }, { name: 'setMaxRows', desc: 'odrzuca wiersze ponad limit, bez błędu', tag: 'liczba', tone: 'vio' }, { name: 'setFetchSize', desc: 'wozi wiersze porcjami, oddaje wszystkie', tag: 'pamięć', tone: 'net' }, { name: 'cancel', desc: 'przerywa teraz, z innego wątku', tag: 'przycisk', tone: 'no' }], note: 'Domyślnie nie ma limitu czasu ani liczby wierszy.' }] },
  ],
};
