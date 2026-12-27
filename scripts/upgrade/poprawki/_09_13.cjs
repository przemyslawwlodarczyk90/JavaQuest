// 09/13 wyjatki w JDBC: sqlState, podklasy, tlumaczenie na wlasne wyjatki, ponawianie, paczki, transakcja po bledzie
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const RUN = `static void run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
    }
}

`;
const POM = RUN + `static List<String> texts(Connection connection, String sql) throws SQLException { // pierwsza kolumna jako teksty
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        List<String> result = new ArrayList<>();
        while (rows.next()) result.add(rows.getString(1));
        return result;
    }
}

`;
const FAIL = RUN + `static SQLException failure(Connection connection, String sql) { // wykonuje i oddaje błąd
    try {
        run(connection, sql);
    } catch (SQLException e) {
        return e;
    }
    throw new IllegalStateException("Miało się nie udać: " + sql);
}

`;
const KL_SQL = 'CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(20) NOT NULL, wiek INT, CONSTRAINT uq_email UNIQUE (email), CONSTRAINT ck_wiek CHECK (wiek >= 18));';
const ZAM = 'CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient INT NOT NULL, CONSTRAINT fk_klient FOREIGN KEY (klient) REFERENCES klienci (id));';
const HIER = `static class DataAccessException extends RuntimeException {
    DataAccessException(String message, Throwable cause) {
        super(message, cause);
    }
}

static class DuplicateEmailException extends DataAccessException {
    DuplicateEmailException(String email, Throwable cause) {
        super("E-mail " + email + " jest już zajęty", cause);
    }
}

`;
const RETRY = `interface Work<T> {
    T run() throws SQLException;
}

static boolean canRetry(SQLException e) {
    String state = String.valueOf(e.getSQLState());
    return state.startsWith("40") || state.equals("HYT00"); // przegrany wyścig albo limit czekania na blokadę
}

static <T> T withRetry(int attempts, Work<T> work) throws SQLException {
    for (int attempt = 1; ; attempt++) {
        try {
            return work.run();
        } catch (SQLException e) {
            if (attempt == attempts || !canRetry(e)) throw e;
            long pause = 10L * attempt + ThreadLocalRandom.current().nextInt(10); // losowość rozdziela rywali
            System.out.println("próba " + attempt + ": " + e.getSQLState() + ", ponawiam");
            try {
                Thread.sleep(pause);
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
                throw e;
            }
        }
    }
}

`;
const TLR = ['java.util.concurrent.ThreadLocalRandom'];
const K = tab('klienci', 'id INT PRIMARY KEY, email VARCHAR(10) NOT NULL UNIQUE, wiek INT CHECK (wiek >= 18)', [[1, 'a@x.pl', 30]]);
const stan = sql => `try (Statement statement = connection.createStatement()) {\n    statement.executeUpdate("${sql}");\n} catch (SQLException e) {\n    System.out.println(e.getSQLState());\n}`;
const F5 = ['java.sql.SQLIntegrityConstraintViolationException', 'java.sql.SQLSyntaxErrorException', 'java.sql.SQLDataException'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient zakłada konto, a e-mail jest już zajęty. Baza rzuca `SQLException`. Możesz pokazać „Błąd serwera” albo „Ten e-mail ma już konto”. Ta lekcja uczy, jak rozpoznać, co się stało, i co z tym zrobić.' },
    { naglowek: 'SQLException — wyjątki w JDBC', nowyNaglowek: 'Co niesie SQLException', tekst: '- `getMessage()`: opis dla człowieka, do logu.\n- `getSQLState()`: pięć znaków ze standardu, np. `23505`. Po tym rozpoznajesz błąd w kodzie.\n- `getErrorCode()`: własny numer danej bazy.\n- `getCause()`: co było powodem, np. zerwana sieć.' },
    { naglowek: 'SQLException jak jeden typ koperty z różnymi listami w środku', nowyNaglowek: 'Kontrolka w samochodzie', tekst: 'Na desce świeci się kontrolka i to jest `SQLException`: coś jest nie tak. Mechanik podłącza komputer i czyta kod usterki, a to jest `getSQLState()`. Od kodu zależy, czy dolać paliwa, czy wezwać lawetę.' },
    { naglowek: 'Trzy warstwy informacji o tym samym błędzie', nowyNaglowek: 'Pierwsze dwa znaki mówią, co robić', tekst: 'Te grupy spotkasz najczęściej:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Grupa błędu i Twoja reakcja',
      alt: 'Grupa 23 to złe dane od użytkownika, 40 to przegrany wyścig do ponowienia, 42 to błąd w kodzie, 08 to brak połączenia.',
      tables: [{ name: 'początek getSQLState()', cols: ['kod', 'co się stało', 'co zrobić'], rows: [['22…', 'zła wartość, np. za długi tekst', 'powiedz użytkownikowi'], ['23…', 'złamana reguła tabeli', 'powiedz użytkownikowi'], ['40…', 'przegrany wyścig', 'powtórz transakcję'], ['42…', 'zły SQL', 'popraw program'], ['08…', 'nie ma połączenia', 'spróbuj później, alarm']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'ok', '3,2': 'no', '4,2': 'host' } }], note: 'Trzy dalsze znaki doprecyzowują, np. 23505 to powtórzona wartość.' }] } },
    { naglowek: 'Różnorodne przykłady SQLException', nowyNaglowek: 'Kody, które warto znać', tekst: 'Zajęty e-mail i pusty e-mail to ta sama grupa `23`, ale inny komunikat dla klienta:', kod: `static String explain(SQLException e) {
    return switch (String.valueOf(e.getSQLState())) { // valueOf, bo kod bywa null
        case "23505" -> "Taka wartość już istnieje";
        case "23502" -> "Brakuje wymaganej wartości";
        case "23503", "23506" -> "Powiązany wiersz nie pozwala na tę zmianę";
        case "23513", "23514" -> "Wartość spoza dozwolonego zakresu"; // H2, PostgreSQL
        case "22001" -> "Tekst jest za długi";
        default -> "Nie udało się zapisać";
    };
}` },
    { naglowek: 'Metoda pomocnicza printExceptionInfo i błąd połączenia', nowyNaglowek: 'Praktyka: zajęty e-mail', tekst: 'Warstwa bazy zamienia kod na wyjątek, który rozumie reszta programu:', kod: `void add(Connection connection, String email) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci (email) VALUES (?)")) {
        statement.setString(1, email);
        statement.executeUpdate();
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) {
            throw new DuplicateEmailException(email, e); // e jako przyczyna: log pokaże całość
        }
        throw e; // nie wiem, co to, więc nie udaję, że wiem
    }
}` },
    { naglowek: 'Jak diagnozować złapany SQLException', nowyNaglowek: 'Droga błędu przez program', tekst: 'Każda warstwa robi swoje, a szczegóły bazy nie wychodzą na zewnątrz:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od kodu 23505 do zdania dla klienta',
      alt: 'Baza daje kod 23505, warstwa danych zamienia go na DuplicateEmailException, a warstwa HTTP na odpowiedź 409 i zrozumiałe zdanie.',
      steps: [{ code: 'baza', lines: ['UNIQUE', '23505'], tone: 'no' }, { code: 'dane', lines: ['Duplicate-', 'EmailException'], tone: 'net' }, { code: 'HTTP', lines: ['odpowiedź', '409 Conflict'], tone: 'net' }, { code: 'klient', lines: ['„E-mail ma', 'już konto”'], tone: 'ok' }], note: 'Pełny opis błędu zostaje w logu, klient go nie widzi.' }] } },
    { naglowek: 'Podklasy producenta, BatchUpdateException i getNextException()', nowyNaglowek: 'Podklasy i paczki', tekst: 'H2 i MySQL rzucają podklasy, np. `SQLIntegrityConstraintViolationException`. PostgreSQL tego nie robi: tam zawsze jest `PSQLException`. Dlatego pewniejszy jest kod.\n\nGdy pada `executeBatch()`, dostajesz `BatchUpdateException`. `getUpdateCounts()` mówi, co przeszło, a `getNextException()` prowadzi do właściwego błędu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Rejestracja, zamówienia, każdy formularz.\n- Spring sam zamienia kody na `DuplicateKeyException` i inne.\n- Ponawianie po zakleszczeniu dwóch transakcji.\n- Alarmy: `08…` budzi dyżurnego, `23…` nie.' },
    { naglowek: 'Pułapka: rozpoznawanie błędu po tekście getMessage()', nowyNaglowek: 'Pułapki', tekst: '- Tekst z `getMessage()` zmienia się z wersją i językiem bazy.\n- Całe `23` to nie tylko duplikat: także pusta wartość i zły klucz obcy.\n- `getSQLState()` może być `null`.\n- Pusty `catch` ukrywa awarię.\n- Komunikat bazy pokazany klientowi zdradza nazwy tabel i dane.' },
    { naglowek: 'Rozpoznawanie błędu przez parsowanie tekstu', nowyNaglowek: 'Źle: szukanie słowa w komunikacie', tekst: 'Działa do pierwszej zmiany wersji bazy. Do tego przepada przyczyna:', kod: `catch (SQLException e) {
    if (e.getMessage().contains("email")) {              // literówka w nazwie kolumny też tu wpadnie
        throw new RuntimeException("E-mail zajęty");     // bez e: w logu nie ma śladu po bazie
    }
}                                                        // każdy inny błąd znika bez śladu` },
    { naglowek: 'Poprawka: rozpoznawanie po sqlState', nowyNaglowek: 'Dobrze: kod i przyczyna', tekst: 'Znany kod dostaje własny wyjątek, reszta leci dalej w całości:', kod: `catch (SQLException e) {
    if ("23505".equals(e.getSQLState())) {
        throw new DuplicateEmailException(email, e);
    }
    throw new DataAccessException("Nie udało się dodać klienta", e);
}` },
    { naglowek: 'Katalog: kluczowe metody SQLException', nowyNaglowek: 'Ściąga', tekst: 'Kody dla H2 i PostgreSQL. Różnice są zaznaczone:', kod: `23505  powtórzona wartość (UNIQUE, klucz główny)
23502  brak wartości (NOT NULL)
23506  H2: nie ma wiersza, na który wskazuje klucz obcy
23503  H2: ktoś jeszcze wskazuje na usuwany wiersz
       PostgreSQL: oba przypadki
23513  H2: CHECK           23514  PostgreSQL: CHECK
22001  tekst za długi      22012  dzielenie przez zero
40001  przegrany wyścig    40P01  PostgreSQL: zakleszczenie
42S02  H2: nie ma tabeli   42P01  PostgreSQL: nie ma tabeli
HYT00  H2: za długie czekanie na blokadę
08001  nie udało się połączyć` },
    { naglowek: 'Kiedy sqlState, kiedy errorCode, kiedy własny wyjątek', nowyNaglowek: 'Kiedy co zrobić', tekst: '- Zła wartość od użytkownika: własny wyjątek i jasne zdanie.\n- Przegrany wyścig: `rollback()` i cała transakcja od nowa, kilka razy.\n- Zły SQL: niech poleci. To błąd programu, nie użytkownika.\n- Nie wiesz, co to: opakuj z przyczyną i puść dalej.' },
    { naglowek: 'Podsumowanie', tekst: 'Błąd rozpoznawaj po `getSQLState()`, a nie po tekście. Znany kod zamień na własny wyjątek i podaj oryginał jako przyczynę. Ponawiaj tylko przegrane wyścigi. Klientowi pokaż zwykłe zdanie, a szczegóły zostaw w logu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wykonaj zapytanie z literówką SELEKT i wypisz opis, kod standardowy i kod bazy.', hint: 'getMessage(), getSQLState(), getErrorCode().', solution: M('', `try {
    run(connection, "SELEKT * FROM ksiazki");
} catch (SQLException e) {
    System.out.println("opis:      " + e.getMessage().lines().findFirst().orElse(""));
    System.out.println("sqlState:  " + e.getSQLState());
    System.out.println("errorCode: " + e.getErrorCode()); // numer znany tylko w H2
}`, RUN) },
    2: { prompt: 'Dodaj dwa razy ten sam e-mail i rozpoznaj duplikat po kodzie.', hint: 'Porównuj tak: "23505".equals(kod), bo kod bywa null.', solution: M(KL_SQL, `String insert = "INSERT INTO klienci VALUES (?, 'a@x.pl', 30)";
for (int id = 1; id <= 2; id++) {
    try (PreparedStatement statement = connection.prepareStatement(insert)) {
        statement.setInt(1, id);
        statement.executeUpdate();
        System.out.println("dodany " + id);
    } catch (SQLException e) {
        System.out.println("23505".equals(e.getSQLState()) ? "e-mail zajęty" : "inny błąd");
    }
}`) },
    3: { prompt: 'Pomiń wymaganą kolumnę i sprawdź kod. Czy to ta sama grupa co duplikat?', hint: 'Pierwsze dwa znaki to grupa.', solution: M(KL_SQL, `SQLException e = failure(connection, "INSERT INTO klienci (id) VALUES (1)");
System.out.println(e.getSQLState());                                   // 23502
System.out.println("grupa 23: " + e.getSQLState().startsWith("23"));   // ta sama grupa, inny powód`, FAIL) },
    4: { prompt: 'Odróżnij brak tabeli od braku kolumny.', hint: 'Dwa zapytania i porównanie sqlState.', solution: M(KL_SQL, `System.out.println("tabela:  " + failure(connection, "SELECT * FROM kliencii").getSQLState());   // 42S02
System.out.println("kolumna: " + failure(connection, "SELECT mail FROM klienci").getSQLState()); // 42S22
// w PostgreSQL będzie 42P01 i 42703, wspólny jest początek 42`, FAIL) },
    5: { prompt: 'Połącz się z bazą, do której nie ma sterownika. Wypisz kod i opis.', hint: 'DriverManager nie próbuje wtedy sieci.', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:nieznana://localhost/sklep")) {
    System.out.println("połączono");
} catch (SQLException e) {
    System.out.println(e.getSQLState() + ": " + e.getMessage()); // 08001: No suitable driver found…
    // w pom.xml brakuje sterownika albo jest literówka w adresie
}`) },
    6: { prompt: 'Napisz describe, które z wyjątku robi jedną linię do logu, także gdy kod jest null.', hint: 'String.formatted i pierwsza linia opisu.', solution: A(`static String describe(SQLException e) {
    String message = e.getMessage() == null ? "(bez opisu)" : e.getMessage().lines().findFirst().orElse("");
    return "[sqlState=%s, kod=%d, %s] %s".formatted(e.getSQLState(), e.getErrorCode(), e.getClass().getSimpleName(), message);
}

`, `System.out.println(describe(new SQLException("Zajęty e-mail", "23505", 7)));
System.out.println(describe(new SQLException("Zerwane połączenie"))); // sqlState=null, kod=0
System.out.println(describe(new SQLException()));`) },
    7: { prompt: 'Wywołaj po kolei pięć naruszeń reguł tabeli i wypisz ich kody.', hint: 'UNIQUE, NOT NULL, CHECK, klucz obcy w obie strony.', solution: M(KL_SQL + '\n' + ZAM + "\nINSERT INTO klienci VALUES (1, 'a@x.pl', 30); INSERT INTO zamowienia VALUES (1, 1);", `Map<String, String> cases = new LinkedHashMap<>();
cases.put("powtórzony e-mail", "INSERT INTO klienci VALUES (2, 'a@x.pl', 30)");
cases.put("brak e-maila", "INSERT INTO klienci (id, wiek) VALUES (2, 30)");
cases.put("wiek 15", "INSERT INTO klienci VALUES (2, 'b@x.pl', 15)");
cases.put("zamówienie nikogo", "INSERT INTO zamowienia VALUES (2, 99)");
cases.put("usunięcie klienta z zamówieniem", "DELETE FROM klienci WHERE id = 1");
cases.forEach((name, sql) -> System.out.println(failure(connection, sql).getSQLState() + "  " + name));
// 23505, 23502, 23513, 23506, 23503`, FAIL) },
    8: { prompt: 'Zamień kod na zdanie dla użytkownika. Nieznany kod ma dać ogólne zdanie, a nie błąd.', hint: 'switch na String.valueOf(kod).', solution: A(`static String explain(SQLException e) {
    return switch (String.valueOf(e.getSQLState())) {
        case "23505" -> "Taka wartość już istnieje";
        case "23502" -> "Uzupełnij wymagane pole";
        case "23503", "23506" -> "Powiązane dane nie pozwalają na tę zmianę";
        case "22001" -> "Tekst jest za długi";
        default -> "Nie udało się zapisać, spróbuj później";
    };
}

`, `for (String state : new String[]{"23505", "22001", "99999", null}) {
    System.out.println(state + " -> " + explain(new SQLException("szczegóły tylko do logu", state)));
}`) },
    9: { prompt: 'Sprawdź, jaką klasę wyjątku rzuca H2 i po czym ona dziedziczy.', hint: 'getClass() i getSuperclass() w pętli.', solution: M(KL_SQL, `SQLException e = failure(connection, "INSERT INTO klienci (id) VALUES (1)");
for (Class<?> type = e.getClass(); type != Exception.class; type = type.getSuperclass()) System.out.println(type.getSimpleName());
System.out.println(e instanceof SQLIntegrityConstraintViolationException); // true, ale w PostgreSQL byłoby false`, FAIL, F5) },
    10: { prompt: 'Złap osobno złą regułę, zły SQL i resztę. Pokaż, czemu kolejność catch ma znaczenie.', hint: 'Podklasa musi stać przed SQLException.', solution: M(KL_SQL, `for (String sql : List.of("INSERT INTO klienci (id) VALUES (1)", "SELEKT 1", "INSERT INTO klienci VALUES (1, 'a@x.pl', 'abc')")) {
    try {
        run(connection, sql);
    } catch (SQLIntegrityConstraintViolationException e) {
        System.out.println("reguła tabeli " + e.getSQLState());
    } catch (SQLSyntaxErrorException e) {
        System.out.println("zły SQL " + e.getSQLState());
    } catch (SQLException e) { // na początku nie skompilowałoby się: reszta byłaby nieosiągalna
        System.out.println("inny " + e.getSQLState());
    }
}`, RUN, F5) },
    11: { prompt: 'Zrób enum z rodzajami błędów i metodę, która wybiera rodzaj po grupie.', hint: 'Zostaw UNKNOWN dla null i nieznanych kodów.', solution: A(`enum Problem { BAD_DATA, RETRY, BAD_SQL, NO_CONNECTION, UNKNOWN }

static Problem problemOf(SQLException e) {
    String state = e.getSQLState();
    if (state == null || state.length() < 2) return Problem.UNKNOWN;
    return switch (state.substring(0, 2)) {
        case "22", "23" -> Problem.BAD_DATA;
        case "40" -> Problem.RETRY;
        case "42" -> Problem.BAD_SQL;
        case "08" -> Problem.NO_CONNECTION;
        default -> Problem.UNKNOWN;
    };
}

`, `for (String state : new String[]{"23505", "22001", "40001", "42S02", "08001", "HY000", "", null}) {
    System.out.println(state + " -> " + problemOf(new SQLException("x", state)));
}`) },
    12: { prompt: 'Opakuj błąd bazy we własny wyjątek i sprawdź, że oryginał nie zginął.', hint: 'super(message, cause).', solution: M(KL_SQL, `try {
    try {
        run(connection, "INSERT INTO klienci (id) VALUES (1)");
    } catch (SQLException e) {
        throw new DataAccessException("Nie udało się dodać klienta 1", e);
    }
} catch (DataAccessException e) {
    System.out.println(e.getMessage());
    if (e.getCause() instanceof SQLException cause) System.out.println("przyczyna: " + cause.getSQLState()); // 23502
}`, HIER + RUN) },
    13: { prompt: 'Napisz repozytorium klientów: zajęty e-mail daje DuplicateEmailException, reszta DataAccessException.', hint: 'Najpierw znany kod, potem ogólne opakowanie.', solution: M(KL_SQL, `Customers customers = new Customers(connection);
customers.add(1, "a@x.pl", 30);
for (Object[] row : new Object[][]{{2, "a@x.pl", 30}, {3, "b@x.pl", 12}}) {
    try {
        customers.add((int) row[0], (String) row[1], (int) row[2]);
    } catch (DuplicateEmailException e) {
        System.out.println("409: " + e.getMessage());
    } catch (DataAccessException e) {
        System.out.println("500: " + e.getMessage());
    }
}`, HIER + `record Customers(Connection connection) {
    void add(int id, String email, int age) {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?, ?)")) {
            statement.setInt(1, id);
            statement.setString(2, email);
            statement.setInt(3, age);
            statement.executeUpdate();
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) throw new DuplicateEmailException(email, e);
            throw new DataAccessException("Nie udało się dodać klienta " + id, e);
        }
    }
}

`) },
    14: { prompt: 'Powtórzony może być e-mail albo numer klienta. Rozpoznaj, która reguła została złamana.', hint: 'Nadaj regule nazwę w CREATE TABLE i szukaj jej w komunikacie.', solution: M(KL_SQL + " INSERT INTO klienci VALUES (1, 'a@x.pl', 30);", `for (String sql : List.of("INSERT INTO klienci VALUES (2, 'a@x.pl', 30)", "INSERT INTO klienci VALUES (1, 'b@x.pl', 30)")) {
    SQLException e = failure(connection, sql);
    boolean email = e.getMessage().toUpperCase(Locale.ROOT).contains("UQ_EMAIL"); // nazwę nadałeś sam, więc się nie zmieni
    System.out.println(e.getSQLState() + (email ? " zajęty e-mail" : " zajęty numer"));
}
// PostgreSQL podaje nazwę wprost: PSQLException.getServerErrorMessage().getConstraint()`, FAIL) },
    15: { prompt: 'Sprawdź, czy e-mail jest wolny, a potem i tak obsłuż duplikat. Pokaż wyścig dwóch osób.', hint: 'Obie sprawdzają, zanim któraś doda.', solution: M(KL_SQL, `boolean annaSees = free(connection, "a@x.pl"), olekSees = free(connection, "a@x.pl"); // pytają w tej samej chwili
System.out.println("Anna widzi wolny: " + annaSees + ", Olek widzi wolny: " + olekSees);
run(connection, "INSERT INTO klienci VALUES (1, 'a@x.pl', 30)");
System.out.println("Olek dostaje " + failure(connection, "INSERT INTO klienci VALUES (2, 'a@x.pl', 40)").getSQLState());
// pytanie wcześniej jest tylko dla wygody, pilnuje UNIQUE`, FAIL + `static boolean free(Connection connection, String email) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("SELECT 1 FROM klienci WHERE email = ?")) {
        statement.setString(1, email);
        try (ResultSet rows = statement.executeQuery()) {
            return !rows.next();
        }
    }
}

`) },
    16: { prompt: 'Napisz withRetry: ponawia tylko przegrany wyścig, najwyżej trzy razy, z losową przerwą.', hint: 'Kod 40… i HYT00. Zajęty e-mail ponawiać nie ma sensu.', solution: A(RETRY, `int[] calls = {0};
String result = withRetry(3, () -> {
    if (++calls[0] < 3) throw new SQLException("zakleszczenie", "40001");
    return "zapisane za razem " + calls[0];
});
System.out.println(result);
calls[0] = 0;
try {
    withRetry(3, () -> {
        calls[0]++;
        throw new SQLException("zajęty e-mail", "23505");
    });
} catch (SQLException e) {
    System.out.println("bez ponawiania, prób: " + calls[0]); // 1
}`, 'Exception', TLR) },
    17: { prompt: 'Wywołaj prawdziwe czekanie na zablokowany wiersz. Zwolnij go i ponów.', hint: 'Dwa połączenia, FOR UPDATE i krótki LOCK_TIMEOUT.', solution: A(RETRY + RUN, `String url = "jdbc:h2:mem:blokada;LOCK_TIMEOUT=100";
try (Connection anna = DriverManager.getConnection(url); Connection olek = DriverManager.getConnection(url)) {
    run(anna, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    run(anna, "INSERT INTO konta VALUES (1, 100)");
    anna.setAutoCommit(false);
    run(anna, "UPDATE konta SET saldo = 50 WHERE id = 1"); // trzyma wiersz
    int[] calls = {0};
    withRetry(3, () -> {
        if (++calls[0] == 2) anna.commit(); // przed drugą próbą Anna kończy
        run(olek, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
        return null;
    });
    System.out.println("Olek zapisał za razem " + calls[0]); // 2, po jednym HYT00
}`, 'Exception', TLR) },
    18: { prompt: 'Wyślij paczkę czterech wierszy z jednym duplikatem. Wypisz, co przeszło.', hint: 'BatchUpdateException.getUpdateCounts().', solution: M(KL_SQL, `connection.setAutoCommit(false);
String[] emails = {"a@x.pl", "b@x.pl", "a@x.pl", "c@x.pl"};
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?, 30)")) {
    for (int i = 0; i < emails.length; i++) {
        statement.setInt(1, i + 1);
        statement.setString(2, emails[i]);
        statement.addBatch();
    }
    statement.executeBatch();
    connection.commit();
} catch (BatchUpdateException e) {
    int[] counts = e.getUpdateCounts();
    for (int i = 0; i < counts.length; i++) System.out.println(emails[i] + (counts[i] == Statement.EXECUTE_FAILED ? " odrzucony" : " dodany"));
    System.out.println("powód: " + e.getNextException().getSQLState()); // 23505
    connection.rollback(); // wszystko albo nic
}
// H2 próbuje wszystkich wierszy, PostgreSQL przerywa na pierwszym złym`, '', ['java.sql.BatchUpdateException']) },
    19: { prompt: 'Zbierz wszystkie błędy z paczki, idąc po getNextException().', hint: 'Pętla while, aż będzie null.', solution: M(KL_SQL, `try (Statement statement = connection.createStatement()) {
    statement.addBatch("INSERT INTO klienci VALUES (1, 'a@x.pl', 30)");
    statement.addBatch("INSERT INTO klienci VALUES (2, 'a@x.pl', 30)"); // duplikat
    statement.addBatch("INSERT INTO klienci VALUES (3, 'c@x.pl', 5)");  // za młody
    statement.executeBatch();
} catch (BatchUpdateException e) {
    List<String> states = new ArrayList<>();
    for (SQLException next = e.getNextException(); next != null; next = next.getNextException()) states.add(next.getSQLState());
    System.out.println(states.stream().sorted().toList()); // [23505, 23513]
}`, '', ['java.sql.BatchUpdateException']) },
    20: { prompt: 'Zaimportuj wiersze jeden po drugim. Złe odłóż z powodem, dobre zapisz w jednej transakcji.', hint: 'Savepoint przed każdym wierszem.', solution: M(KL_SQL, `connection.setAutoCommit(false);
Map<String, String> rejected = new LinkedHashMap<>();
int id = 0, added = 0;
for (String email : Arrays.asList("a@x.pl", "b@x.pl", "a@x.pl", null, "bardzo.dlugi.adres@firma.pl")) {
    Savepoint before = connection.setSavepoint();
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?, 30)")) {
        statement.setInt(1, ++id);
        statement.setString(2, email);
        added += statement.executeUpdate();
        connection.releaseSavepoint(before);
    } catch (SQLException e) {
        connection.rollback(before); // w PostgreSQL bez tego dalsze polecenia dostałyby 25P02
        rejected.put("wiersz " + id, e.getSQLState());
    }
}
connection.commit();
System.out.println("dodane " + added + ", odrzucone " + rejected); // 2 i trzy powody`, '', ['java.sql.Savepoint', 'java.util.Arrays']) },
    21: { prompt: 'Drugi krok zamówienia się nie udaje. Cofnij pierwszy i oddaj zrozumiały wyjątek.', hint: 'rollback() przed rzuceniem.', solution: M(KL_SQL + '\n' + ZAM, `connection.setAutoCommit(false);
try {
    try {
        run(connection, "INSERT INTO klienci VALUES (1, 'a@x.pl', 30)");
        run(connection, "INSERT INTO zamowienia VALUES (1, 77)"); // nie ma klienta 77
        connection.commit();
    } catch (SQLException e) {
        connection.rollback();
        throw new DataAccessException("Zamówienie nieprzyjęte", e);
    }
} catch (DataAccessException e) {
    System.out.println(e.getMessage() + ", klientów w bazie: " + texts(connection, "SELECT COUNT(*) FROM klienci")); // [0]
}`, HIER + POM) },
    22: { prompt: 'Wypisz cały łańcuch przyczyn od zdania dla ludzi do kodu bazy.', hint: 'Pętla po getCause().', solution: A(HIER + `static List<String> causes(Throwable error) {
    List<String> chain = new ArrayList<>();
    for (Throwable t = error; t != null && chain.size() < 20; t = t.getCause()) { // limit na wypadek pętli przyczyn
        chain.add(t.getClass().getSimpleName() + (t instanceof SQLException sql ? " " + sql.getSQLState() : ": " + t.getMessage()));
    }
    return chain;
}

`, `SQLException database = new SQLException("duplicate key", "23505");
RuntimeException top = new IllegalStateException("Rejestracja nieudana", new DuplicateEmailException("a@x.pl", database));
causes(top).forEach(System.out::println);`) },
    23: { prompt: 'Znajdź SQLException głęboko w łańcuchu, nie wiedząc, ile razy go opakowano.', hint: 'Zwróć Optional<SQLException>.', solution: A(`static Optional<SQLException> sqlCause(Throwable error) {
    for (Throwable t = error; t != null; t = t.getCause()) {
        if (t instanceof SQLException sql) return Optional.of(sql);
    }
    return Optional.empty();
}

`, `Exception wrapped = new RuntimeException("a", new IllegalStateException("b", new SQLException("c", "40001")));
System.out.println(sqlCause(wrapped).map(SQLException::getSQLState).orElse("brak"));            // 40001
System.out.println(sqlCause(new RuntimeException("inne")).map(SQLException::getSQLState).orElse("brak")); // brak`) },
    24: { prompt: 'Zamień wyjątki na odpowiedzi HTTP. Nieznany błąd nie może zdradzić szczegółów bazy.', hint: '409, 422, 503, 500. Do odpowiedzi 500 dodaj numer z logu.', solution: A(`record Answer(int status, String body) {
}

static Answer answer(SQLException e, String logId) {
    String state = String.valueOf(e.getSQLState());
    if (state.equals("23505")) return new Answer(409, "Taka wartość już istnieje");
    if (state.startsWith("22") || state.startsWith("23")) return new Answer(422, "Popraw dane w formularzu");
    if (state.startsWith("08")) return new Answer(503, "Spróbuj za chwilę");
    System.out.println("LOG " + logId + ": " + e.getMessage()); // tylko u nas
    return new Answer(500, "Coś poszło nie tak, numer sprawy " + logId);
}

`, `for (String state : List.of("23505", "22001", "08001", "42S02")) {
    System.out.println(answer(new SQLException("Table KLIENCI_TAJNE not found", state), "A17"));
}`) },
    25: { prompt: 'Daj zapytaniu limit czasu i rozpoznaj, że to on je przerwał.', hint: 'setQueryTimeout i SQLTimeoutException albo kod 57014.', solution: M('', `try (Statement statement = connection.createStatement()) {
    statement.setQueryTimeout(1); // sekunda
    statement.executeQuery("SELECT SUM(a.x * b.x) FROM SYSTEM_RANGE(1, 1000000) a, SYSTEM_RANGE(1, 1000000) b");
    System.out.println("zdążyło");
} catch (SQLException e) {
    System.out.println("przerwane: " + e.getSQLState() + ", limit czasu: " + (e instanceof SQLTimeoutException)); // 57014
}`, '', ['java.sql.SQLTimeoutException']) },
    26: { prompt: 'Policz błędy według grup i zdecyduj, kiedy budzić dyżurnego.', hint: 'Map z licznikami. Złe dane użytkowników nie są awarią.', solution: A('', `List<String> today = List.of("23505", "23502", "23505", "42S02", "08001", "08001", "08006", "22001");
Map<String, Long> groups = today.stream().collect(Collectors.groupingBy(s -> s.substring(0, 2), TreeMap::new, Collectors.counting()));
System.out.println(groups); // {08=3, 22=1, 23=3, 42=1}
if (groups.getOrDefault("08", 0L) >= 3) System.out.println("ALARM: baza nie odpowiada");
if (groups.containsKey("42")) System.out.println("DO POPRAWY: zły SQL po ostatnim wydaniu");`) },
    27: { prompt: 'Lambda w forEach nie może rzucić SQLException. Opakuj go i odzyskaj na zewnątrz.', hint: 'Własny RuntimeException z SQLException jako przyczyną.', solution: M(KL_SQL, `try {
    List.of("a@x.pl", "b@x.pl", "a@x.pl").forEach(email -> {
        try {
            run(connection, "INSERT INTO klienci VALUES (" + (email.charAt(0) - 'a' + 1) + ", '" + email + "', 30)"); // stałe z kodu, nie od użytkownika
            System.out.println("dodany " + email);
        } catch (SQLException e) {
            throw new DataAccessException("Import przerwany na " + email, e);
        }
    });
} catch (DataAccessException e) {
    System.out.println(e.getMessage() + " (" + ((SQLException) e.getCause()).getSQLState() + ")");
}
// zwykła pętla for byłaby tu prostsza`, HIER + RUN) },
    28: { prompt: 'Sprawdź sprawność połączenia i odróżnij je od zamkniętego.', hint: 'isValid(1) nie rzuca wyjątku, tylko odpowiada.', solution: A(RUN, `Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
System.out.println("sprawne: " + connection.isValid(1)); // true
connection.close();
System.out.println("po close: " + connection.isValid(1)); // false
try {
    run(connection, "SELECT 1");
} catch (SQLException e) {
    System.out.println("użycie zamkniętego: " + e.getSQLState()); // 90007 w H2, to błąd w programie
}`) },
    29: { prompt: 'Napisz test tłumaczenia błędów bez bazy: podstawiasz kod i sprawdzasz typ wyjątku.', hint: 'new SQLException(opis, kod) wystarczy.', solution: A(HIER + `static RuntimeException translate(SQLException e, String email) {
    if ("23505".equals(e.getSQLState())) return new DuplicateEmailException(email, e);
    return new DataAccessException("Błąd bazy", e);
}

static void check(String state, Class<?> expected) {
    SQLException source = new SQLException("x", state);
    RuntimeException result = translate(source, "a@x.pl");
    boolean ok = result.getClass() == expected && result.getCause() == source;
    System.out.println((ok ? "OK   " : "BŁĄD ") + state + " -> " + result.getClass().getSimpleName());
}

`, `check("23505", DuplicateEmailException.class);
check("23502", DataAccessException.class); // ta sama grupa, ale to nie duplikat
check(null, DataAccessException.class);`) },
    30: { prompt: 'Złóż rejestrację: jasne zdania dla klienta, ponawianie wyścigów, log z numerem sprawy, transakcja.', hint: 'Każda część to osobna mała metoda z poprzednich zadań.', solution: M(KL_SQL + '\nCREATE TABLE dziennik (wpis VARCHAR(50));', `connection.setAutoCommit(false);
Registration registration = new Registration(connection);
System.out.println(registration.register(1, "a@x.pl", 30));
System.out.println(registration.register(2, "a@x.pl", 30));
System.out.println(registration.register(3, "c@x.pl", 12));
System.out.println(registration.register(4, null, 30));
System.out.println("klienci " + texts(connection, "SELECT id FROM klienci") + ", dziennik " + texts(connection, "SELECT wpis FROM dziennik")); // tylko udana`, RETRY + POM + `record Registration(Connection connection) {
    String register(int id, String email, int age) {
        try {
            return withRetry(3, () -> {
                try {
                    insert(id, email, age);
                    connection.commit();
                    return "Konto założone";
                } catch (SQLException e) {
                    connection.rollback(); // każda próba zaczyna od czystego stanu
                    throw e;
                }
            });
        } catch (SQLException e) {
            return message(e, id);
        }
    }

    private void insert(int id, String email, int age) throws SQLException {
        try (PreparedStatement log = connection.prepareStatement("INSERT INTO dziennik VALUES (?)");
             PreparedStatement customer = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?, ?)")) {
            log.setString(1, "rejestracja " + id);
            log.executeUpdate();
            customer.setInt(1, id);
            customer.setString(2, email);
            customer.setInt(3, age);
            customer.executeUpdate();
        }
    }

    private String message(SQLException e, int id) {
        return switch (String.valueOf(e.getSQLState())) {
            case "23505" -> "Ten e-mail ma już konto";
            case "23502" -> "Podaj e-mail";
            case "23513", "23514" -> "Musisz mieć skończone 18 lat";
            default -> {
                System.out.println("LOG R" + id + ": " + e.getMessage());
                yield "Coś poszło nie tak, numer sprawy R" + id;
            }
        };
    }
}

`, TLR) },
  },
  quiz: {
    1: Q('B', 'Po czym w kodzie rozpoznać, że e-mail jest już zajęty?', ['Po słowie „email” w getMessage()', 'Po getSQLState() równym 23505', 'Po tym, że wyjątek jest typu SQLException', 'Po getErrorCode() równym zero'], 'Kod pochodzi ze standardu i nie zależy od języka komunikatu. Sam typ SQLException mówi tylko, że coś poszło nie tak.'),
    2: Q('D', 'Do czego służy getMessage()?', ['Do wyboru dalszej drogi w programie', 'Do pokazania klientowi w okienku z błędem', 'Do porównywania różnych baz', 'Do logu, dla człowieka, który szuka przyczyny'], 'Tekst zmienia się z wersją i językiem bazy. Klientowi zdradziłby nazwy tabel, a czasem i dane.'),
    3: Q('A', 'Co oznaczają pierwsze dwa znaki getSQLState()?', ['Grupę błędu, np. 23 to złamana reguła', 'Numer wersji bazy danych', 'Liczbę błędnych wierszy w tabeli', 'Kolumnę, w której znalazła się zła wartość'], 'Trzy dalsze znaki doprecyzowują powód. Po grupie często już wiadomo, co robić.'),
    4: J('C', 'Co wypisze:', ['23502', '42S02', '23505', '22001'], 'E-mail a@x.pl już jest, a kolumna ma UNIQUE. 23502 to brak wartości, a 42S02 brak tabeli.', stan("INSERT INTO klienci VALUES (2, 'a@x.pl', 40)"), [K]),
    5: J('A', 'Co wypisze:', ['23502', '23505', '23513', '22018'], 'E-mail jest wymagany (NOT NULL), a go nie podano. Grupa jest ta sama co przy duplikacie, powód inny.', stan('INSERT INTO klienci (id, wiek) VALUES (2, 40)'), [K]),
    6: J('D', 'Co wypisze w H2:', ['22001', '23505', '23502', '23513'], 'Wiek 12 nie spełnia CHECK (wiek >= 18). PostgreSQL ma na to 23514, dlatego kody sprawdzaj na swojej bazie.', stan("INSERT INTO klienci VALUES (2, 'b@x.pl', 12)"), [K]),
    7: J('B', 'Co wypisze:', ['23513', '22001', '42S22', '23505'], 'Adres nie mieści się w VARCHAR(10). To grupa 22, czyli zła wartość, a nie 23, czyli złamana reguła.', stan("INSERT INTO klienci VALUES (2, 'dlugi.adres@x.pl', 40)"), [K]),
    8: J('C', 'Co wypisze w H2:', ['42S22', '08001', '42S02', '23506'], 'Jest literówka w nazwie tabeli. Brak kolumny ma 42S22. W PostgreSQL to 42P01 i 42703.', stan('DELETE FROM kliencii'), [K]),
    9: J('A', 'Co wypisze:', ['22012', '42000', '23513', '22001'], 'Dzielenie przez zero to zła wartość, więc grupa 22. W Javie byłby ArithmeticException.', 'try (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT 10 / 0")) {\n    rows.next();\n} catch (SQLException e) {\n    System.out.println(e.getSQLState());\n}'),
    10: J('D', 'Co się stanie?', ['Wypisze -1', 'Wypisze 0', 'Wypisze null', 'Wyleci SQLException z kodem 23505'], 'Ten catch łapie tylko błędy grupy 42, a resztę rzuca dalej. Duplikat dotrze więc do wywołującego.', 'try (Statement statement = connection.createStatement()) {\n    statement.executeUpdate("INSERT INTO klienci VALUES (1, \'b@x.pl\', 40)");\n} catch (SQLException e) {\n    if (!e.getSQLState().startsWith("42")) throw e;\n    System.out.println(-1);\n}', [K], { ocz: 'BLAD 23505' }),
    11: J('B', 'Co wypisze:', ['23505', 'null', '00000', 'NullPointerException'], 'Kod trzeba podać w konstruktorze. Zdarza się to też sterownikom, więc porównuj "23505".equals(kod), a nie odwrotnie.', 'SQLException e = new SQLException("Zajęty e-mail");\nSystem.out.println(e.getSQLState());'),
    12: J('C', 'Co wypisze:', ['true', 'null', 'false', 'NullPointerException'], 'Literał stoi po lewej, więc nic nie wybucha. e.getSQLState().equals("23505") rzuciłoby NullPointerException.', 'SQLException e = new SQLException("Zerwane połączenie");\nSystem.out.println("23505".equals(e.getSQLState()));'),
    13: J('A', 'Co wypisze:', ['23505', 'Rejestracja nieudana', 'null', '0'], 'Przyczyna podana w konstruktorze zostaje w wyjątku. Bez drugiego argumentu getCause() dałoby null.', 'SQLException source = new SQLException("dup", "23505");\nRuntimeException e = new RuntimeException("Rejestracja nieudana", source);\nif (e.getCause() instanceof SQLException sql) System.out.println(sql.getSQLState());'),
    14: J('D', 'Co wypisze:', ['pierwszy', 'pierwszy drugi trzeci null', 'trzeci', 'pierwszy drugi'], 'setNextException dokleja następny błąd na końcu łańcucha. Pętla idzie, aż dostanie null.', 'SQLException e = new SQLException("pierwszy");\ne.setNextException(new SQLException("drugi"));\nfor (SQLException x = e; x != null; x = x.getNextException()) {\n    System.out.println(x.getMessage());\n}'),
    15: J('B', 'Ile wierszy będzie w tabeli?', ['1', '2', '3', '0'], 'Auto-commit zatwierdził pierwszy INSERT, zanim drugi się nie udał. Do cofnięcia obu trzeba transakcji.', 'try (Statement statement = connection.createStatement()) {\n    statement.executeUpdate("INSERT INTO klienci VALUES (2, \'b@x.pl\', 40)");\n    statement.executeUpdate("INSERT INTO klienci VALUES (3, \'b@x.pl\', 40)");\n} catch (SQLException e) { }\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM klienci")) {\n    rows.next();\n    System.out.println(rows.getInt(1));\n}', [K]),
    16: J('C', 'Ile wierszy będzie w tabeli?', ['2', '3', '1', '0'], 'rollback() cofnął też pierwszy, udany INSERT. Został tylko wiersz sprzed transakcji.', 'connection.setAutoCommit(false);\ntry (Statement statement = connection.createStatement()) {\n    statement.executeUpdate("INSERT INTO klienci VALUES (2, \'b@x.pl\', 40)");\n    statement.executeUpdate("INSERT INTO klienci VALUES (3, \'b@x.pl\', 40)");\n    connection.commit();\n} catch (SQLException e) {\n    connection.rollback();\n}\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM klienci")) {\n    rows.next();\n    System.out.println(rows.getInt(1));\n}', [K]),
    17: J('A', 'Co wypisze w H2:', ['1 -3 1', '1 1 1', '1 0 1', '1 -3 0'], 'EXECUTE_FAILED to -3. H2 próbuje też następnych wierszy, a PostgreSQL przerywa na pierwszym złym.', 'try (Statement statement = connection.createStatement()) {\n    statement.addBatch("INSERT INTO klienci VALUES (2, \'b@x.pl\', 40)");\n    statement.addBatch("INSERT INTO klienci VALUES (3, \'b@x.pl\', 40)");\n    statement.addBatch("INSERT INTO klienci VALUES (4, \'d@x.pl\', 40)");\n    statement.executeBatch();\n} catch (java.sql.BatchUpdateException e) {\n    for (int count : e.getUpdateCounts()) System.out.println(count);\n}', [K]),
    18: J('D', 'Co wypisze w H2:', ['false', '23505', 'Błąd kompilacji', 'true'], 'H2 rzuca podklasę ze standardu JDBC. Sterownik PostgreSQL rzuca zwykłe PSQLException i byłoby false.', 'try (Statement statement = connection.createStatement()) {\n    statement.executeUpdate("INSERT INTO klienci VALUES (1, \'b@x.pl\', 40)");\n} catch (SQLException e) {\n    System.out.println(e instanceof java.sql.SQLIntegrityConstraintViolationException);\n}', [K]),
    19: J('B', 'Co wypisze:', ['błąd', '0', '-1', 'null'], 'Brak pasujących wierszy to nie błąd. executeUpdate() oddaje 0, więc musisz sprawdzić to sam.', 'try (Statement statement = connection.createStatement()) {\n    System.out.println(statement.executeUpdate("DELETE FROM klienci WHERE id = 99"));\n} catch (SQLException e) {\n    System.out.println("błąd");\n}', [K]),
    20: J('C', 'Co się stanie?', ['Wypisze 08001', 'Wypisze null', 'SQLException, bo nie ma sterownika', 'Program poczeka minutę na sieć'], 'DriverManager nie znalazł nikogo, kto zna taki adres, więc sieci nawet nie próbował. Kod to 08001.', 'Connection other = DriverManager.getConnection("jdbc:nieznana://serwer/sklep");\nSystem.out.println(other.isClosed());', [], { ocz: 'BLAD 08001' }),
    21: Q('B', 'if (state.startsWith("23")) throw new DuplicateEmailException(). Co jest źle?', ['startsWith nie działa na kodach błędów z bazy', 'Pusty e-mail też zostanie nazwany duplikatem', 'Duplikat ma kod zaczynający się od 42', 'Nie wolno rzucać wyjątku w catch'], 'W grupie 23 jest też brak wartości, CHECK i klucz obcy. Do duplikatu porównuj cały kod 23505.'),
    22: Q('D', 'throw new RuntimeException("Błąd bazy") w catch (SQLException e). Czego brakuje?', ['Słowa throws przy metodzie', 'Zamknięcia połączenia', 'Drugiego bloku catch dla samego Exception', 'Przyczyny, czyli e jako drugi argument'], 'W logu zostanie „Błąd bazy” bez kodu i bez miejsca. Oryginał podawaj zawsze.'),
    23: Q('A', 'Który błąd ma sens powtórzyć po chwili?', ['40001, przegrany wyścig transakcji', '23505, zajęty e-mail', '42S02, nie ma tabeli', '22001, tekst za długi dla kolumny'], 'Po chwili rywal skończy i transakcja przejdzie. Pozostałe skończą się tak samo za każdym razem.'),
    24: Q('C', 'Transakcja dostała 40001. Co dokładnie powtórzyć?', ['Tylko ostatnie polecenie', 'Tylko commit()', 'Całą transakcję, po rollback()', 'Nic, baza powtórzy sama'], 'Dane odczytane na początku mogły się zmienić. Powtórka samego końca liczyłaby na starych wartościach.'),
    25: Q('B', 'Po co losowa przerwa przed ponowieniem?', ['Żeby baza zdążyła w tym czasie zrobić pełną kopię danych', 'Żeby rywale nie zderzyli się znowu w tej samej chwili', 'Żeby ominąć limit połączeń', 'Żeby log miał różne godziny'], 'Dwie transakcje, które się zakleszczyły, po równej przerwie ruszyłyby razem. Losowość je rozdziela.'),
    26: Q('D', 'Ile razy ponawiać?', ['Bez końca, aż się uda', 'Zawsze dokładnie raz', 'Tyle razy, ile jest połączeń w puli', 'Kilka razy, potem oddać błąd'], 'Ponawianie bez końca przy awarii dobija bazę i trzyma użytkownika. Trzy próby zwykle wystarczą.'),
    27: Q('A', 'Zwykły INSERT dostał limit czasu sieci i nie wiesz, czy się zapisał. Co grozi przy powtórce?', ['Drugi taki sam wiersz', 'Utrata całej tabeli', 'Zmiana hasła do bazy', 'Nic, INSERT zawsze można powtarzać'], 'Odpowiedź mogła zginąć już po zapisie. Pomaga własny numer operacji z UNIQUE: powtórka dostanie wtedy 23505.'),
    28: Q('C', 'PostgreSQL: po błędzie w transakcji następne polecenie daje 25P02. Dlaczego?', ['Połączenie się zerwało', 'Tabela jest zablokowana przez kogoś innego', 'Transakcja jest zepsuta i czeka na rollback()', 'Skończyło się miejsce na dysku'], 'PostgreSQL po błędzie odrzuca wszystko do końca transakcji. H2 i MySQL pozwalają iść dalej.'),
    29: Q('B', 'Chcesz pominąć zły wiersz i kontynuować tę samą transakcję w PostgreSQL. Co zrobić?', ['Złapać wyjątek w Javie i po prostu iść dalej z importem', 'Ustawić punkt zapisu przed wierszem i wrócić do niego', 'Zwiększyć limit czasu', 'Wyłączyć sprawdzanie kluczy'], 'rollback(savepoint) cofa tylko nieudany krok i naprawia transakcję. Samo złapanie wyjątku nie wystarczy.'),
    30: Q('D', 'Zajęty e-mail w API. Jaka odpowiedź HTTP pasuje?', ['200 OK', '500 Internal Server Error', '404 Not Found', '409 Conflict'], 'Serwer działa dobrze, a dane kłócą się z istniejącymi. 500 oznaczałoby awarię i budziło dyżurnego.'),
    31: Q('A', 'Czemu nie pokazywać klientowi getMessage()?', ['Może zdradzić nazwy tabel, SQL i dane', 'Jest za krótki, żeby coś z niego zrozumieć', 'Zawsze jest po polsku', 'Zmienia stan transakcji'], 'Komunikat o duplikacie potrafi zawierać cudzy adres. Dla atakującego to darmowa mapa bazy.'),
    32: Q('C', 'Co podać klientowi przy nieznanym błędzie?', ['Pełny ślad wyjątku, żeby mógł go nam wysłać', 'Pustą stronę', 'Zwykłe zdanie i numer sprawy z logu', 'Treść zapytania SQL'], 'Po numerze znajdziesz w logu całość. Klient ma co podać pomocy technicznej.'),
    33: Q('B', 'catch (SQLException e) { } z pustym środkiem. Co się stanie po awarii bazy?', ['Program się zatrzyma', 'Program pójdzie dalej, jakby zapis się udał', 'Java wypisze ostrzeżenie', 'Baza powtórzy polecenie, gdy znów wstanie'], 'Klient zobaczy „Zapisano”, a danych nie ma. To jeden z najdroższych błędów, bo nikt o nim nie wie.'),
    34: Q('D', 'catch (SQLException e) { log.error("błąd", e); throw e; } w każdej warstwie. Co jest niedobre?', ['Wyjątek zmieni typ', 'Nie wolno rzucać tego samego wyjątku', 'log.error zamyka połączenie', 'Jeden błąd pojawi się w logu kilka razy'], 'Trudno policzyć, ile było awarii. Albo zapisz w logu, albo rzuć dalej. Loguje ten, kto kończy obsługę.'),
    35: Q('A', 'e.printStackTrace() na serwerze. Czemu nie?', ['Omija log, więc wpis łatwo zgubić', 'Kończy działanie programu', 'Nie pokazuje przyczyn (Caused by)', 'Działa tylko w testach'], 'Trafia na standardowe wyjście, bez poziomu i numeru żądania. Użyj loggera i podaj mu wyjątek jako ostatni argument.'),
    36: Q('C', 'log.error("Nie zapisano: " + e.getMessage()). Czego zabraknie w logu?', ['Godziny wpisu', 'Pełnej treści komunikatu z bazy', 'Miejsca w kodzie i przyczyn', 'Poziomu ważności'], 'Podaj cały wyjątek: log.error("Nie zapisano", e). Sam tekst nie powie, skąd przyszedł błąd.'),
    37: Q('B', 'SQLException to wyjątek sprawdzany. Co z tego wynika?', ['Baza sama go naprawi', 'Trzeba go złapać albo zapisać w throws', 'Nie da się go opakować w inny wyjątek', 'Leci tylko przy kompilacji'], 'Kompilator tego pilnuje. Dlatego często zamienia się go na własny RuntimeException w warstwie danych.'),
    38: Q('D', 'Czemu warstwa z logiką sklepu nie powinna znać SQLException?', ['Bo jest za wolny', 'Bo nie da się go zaimportować', 'Bo metody z logiką w ogóle nie mogą rzucać wyjątków', 'Bo szczegóły bazy rozlałyby się po całym programie'], '„Zajęty e-mail” ma sens w sklepie, „23505” nie. Zmiana bazy dotknie wtedy jednej warstwy.'),
    39: Q('A', 'Własny wyjątek: RuntimeException czy Exception?', ['Zwykle RuntimeException, jak w Springu', 'Zawsze Exception, inaczej nie zadziała', 'Error, bo to poważny problem', 'SQLException, żeby nic nie zmieniać'], 'Większość metod po drodze i tak nic z nim nie zrobi, więc throws byłoby szumem. Łapie go ten, kto umie odpowiedzieć.'),
    40: Q('C', 'Co robi Spring z SQLException w JdbcTemplate?', ['Pomija go i zwraca null', 'Wypisuje na ekran', 'Zamienia na DataAccessException i podklasy', 'Powtarza zapytanie trzy razy, a potem zwraca null'], 'Zajęty e-mail to DuplicateKeyException niezależnie od bazy. Robi więc to samo, co ćwiczysz w tej lekcji.'),
    41: Q('B', 'Kody 40001 i 40P01 w PostgreSQL. Co je łączy?', ['Oba oznaczają zły SQL', 'Oba można powtórzyć od początku transakcji', 'Oba oznaczają brak miejsca', 'Oba oznaczają, że w kolumnie brakuje wymaganej wartości'], 'Pierwszy to przegrany wyścig, drugi zakleszczenie. Baza wybrała Twoją transakcję do przerwania.'),
    42: Q('D', 'Usuwasz klienta, który ma zamówienia. H2 daje 23503. Co zrobić?', ['Wyłączyć na chwilę klucze obce i usunąć go', 'Powtarzać, aż się uda', 'Usunąć tabelę zamówień', 'Powiedzieć, że klient ma zamówienia'], 'Reguła chroni zamówienia przed zostaniem bez właściciela. Zamiast usuwać, możesz oznaczyć klienta jako nieaktywnego.'),
    43: Q('A', '23503 w PostgreSQL. Które sytuacje obejmuje?', ['Brak rodzica przy dodaniu i dzieci przy usuwaniu', 'Tylko powtórzoną wartość w kolumnie z kluczem głównym', 'Tylko zbyt długi tekst', 'Wyłącznie brak tabeli'], 'H2 rozdziela je na 23506 i 23503. Klucze obce rozpoznawaj po nazwie reguły albo po tym, co właśnie robisz.'),
    44: Q('C', 'Tabela ma UNIQUE na e-mailu i na telefonie. 23505. Jak poznać, co się powtórzyło?', ['Po getErrorCode()', 'Po liczbie wierszy zwróconej przez getUpdateCounts()', 'Po nazwie reguły nadanej w CREATE TABLE', 'Nie da się tego sprawdzić'], 'CONSTRAINT uq_email UNIQUE (email) da Ci stałą nazwę. PostgreSQL oddaje ją osobno przez getConstraint().'),
    45: Q('B', 'Najpierw SELECT, czy e-mail jest wolny, potem INSERT. Czy obsługa 23505 jest dalej potrzebna?', ['Nie, SELECT przed zapisem w zupełności wystarczy', 'Tak, ktoś może zdążyć między nimi', 'Tylko w H2', 'Tylko przy dużej tabeli'], 'Dwie osoby mogą zobaczyć „wolny” w tej samej chwili. Pewność daje dopiero UNIQUE i jego błąd.'),
    46: Q('D', 'Rejestracja mówi: „Ten e-mail ma już konto”. Jaki to ma minus?', ['Łamie standard SQL', 'Psuje transakcję innym użytkownikom', 'Zajmuje połączenie', 'Zdradza, kto ma konto w serwisie'], 'W wrażliwych serwisach piszesz „Wysłaliśmy wiadomość”, a szczegóły idą na podany adres. W zwykłym sklepie wygoda często wygrywa.'),
    47: Q('A', 'catch (SQLException e) stoi przed catch (SQLIntegrityConstraintViolationException e). Co powie Java?', ['Błąd kompilacji, drugi blok jest nieosiągalny', 'Nic, sama wybierze dokładniejszy blok z tych dwóch', 'Wykona oba bloki po kolei', 'Rzuci wyjątek przy starcie'], 'Bloki są sprawdzane z góry na dół, a pierwszy łapie wszystko. Podklasy zawsze pisz wcześniej.'),
    48: Q('C', 'Kod łapie SQLIntegrityConstraintViolationException. Na H2 działa, na PostgreSQL nie. Dlaczego?', ['PostgreSQL nie sprawdza UNIQUE przy zwykłym INSERT', 'PostgreSQL nie rzuca wyjątków', 'Jego sterownik rzuca zawsze PSQLException', 'Trzeba dodać średnik w SQL'], 'Kod 23505 jest za to w obu. Testy na H2 nie zastąpią testów na tej bazie, na której działasz.'),
    49: Q('B', 'Kiedy sięgać po getErrorCode()?', ['Zawsze, bo jest liczbą, a liczby porównuje się szybciej', 'Gdy jedna, znana baza daje w nim więcej niż sqlState', 'Gdy sqlState jest za długi', 'Tylko w testach jednostkowych'], 'W Oracle i MySQL numer bywa dokładniejszy, np. 1062 to duplikat w MySQL. Po zmianie bazy ten kod trzeba przepisać.'),
    50: Q('D', 'MySQL: duplikat ma sqlState 23000, a nie 23505. Co z tego wynika?', ['MySQL nie sprawdza duplikatów', 'Kody ze standardu są bezużyteczne i nie warto ich nigdzie sprawdzać', 'Trzeba zmienić tabelę', 'Tłumaczenie kodów zależy od bazy, trzymaj je w jednym miejscu'], '23000 to cała grupa bez szczegółów, więc patrzysz na numer 1062. Jedna klasa z tłumaczeniem upraszcza sprawę.'),
    51: Q('A', 'Co mówi grupa 08?', ['Nie udało się połączyć albo połączenie padło', 'Zła wartość w kolumnie', 'Literówka w SQL', 'Ktoś zmienił hasło administratora tej bazy danych'], 'To awaria, a nie błąd klienta. Pokaż „spróbuj za chwilę” i powiadom dyżurnego.'),
    52: Q('C', '„No suitable driver found”. Od czego zacząć?', ['Od restartu bazy', 'Od nowych indeksów', 'Od sterownika w pom.xml i adresu', 'Od zwiększenia puli'], 'Java nie znalazła biblioteki pasującej do początku adresu jdbc:…. Do samej bazy w ogóle nie dotarła.'),
    53: Q('B', '„Connection refused”. Co to zwykle znaczy?', ['Złe hasło', 'Pod tym adresem i portem nikt nie słucha', 'Za mało praw do tabeli', 'Zapytanie jest za długie dla tej wersji bazy'], 'Baza nie działa albo podałeś zły port. W kontenerze localhost to sam kontener, a nie Twój komputer.'),
    54: Q('D', 'Kod 28P01 albo 28000 przy łączeniu. Co sprawdzić?', ['Długość tekstu w kolumnie', 'Rozmiar puli połączeń', 'Wersję Javy', 'Login i hasło'], 'Grupa 28 to nieudane logowanie. Serwer odpowiedział, więc adres i port są dobre.'),
    55: Q('A', 'Grupa 42 pojawia się od rana po wydaniu nowej wersji. Pierwsze podejrzenie?', ['Migracja bazy nie została uruchomiona', 'Użytkownicy wpisują złe dane', 'Za mało pamięci', 'Zbyt wolna sieć'], 'Program pyta o kolumnę, której jeszcze nie ma. Złe dane dałyby grupę 22 albo 23.'),
    56: Q('C', 'Klient wpisał apostrof w nazwisku i dostał błąd 42…. Co to zdradza?', ['Zbyt krótką kolumnę', 'Brak UNIQUE na kolumnie z nazwiskiem klienta', 'Sklejanie SQL z tekstem od użytkownika', 'Złe kodowanie strony'], 'Apostrof zamknął tekst w SQL. To dziura SQL Injection: użyj PreparedStatement i znaku zapytania.'),
    57: Q('B', 'BatchUpdateException. Co daje getUpdateCounts()?', ['Liczbę prób ponowienia', 'Wynik każdego polecenia z paczki', 'Numery złych kolumn', 'Czas trwania paczki'], 'Wartość -3 (EXECUTE_FAILED) oznacza nieudane. Tablica może być krótsza niż paczka, gdy sterownik przerwał.'),
    58: Q('D', 'W logu tylko „Batch entry 7 was aborted”. Gdzie szukać prawdziwego powodu?', ['W getErrorCode()', 'W pliku konfiguracji', 'W następnej paczce', 'W getNextException()'], 'Zwykły wydruk śladu pokazuje przyczyny (getCause), a nie zawsze następne błędy. Wypisz je w pętli.'),
    59: Q('A', 'getCause() i getNextException(). Czym się różnią?', ['Pierwszy to powód, drugi następny błąd z tej samej operacji', 'Niczym, to jedna metoda dostępna pod dwiema nazwami dla wygody', 'Pierwszy działa tylko w H2', 'Drugi zwraca tekst, a pierwszy liczbę'], 'Zerwana sieć jest przyczyną. Drugi zły wiersz w paczce jest kolejnym błędem obok.'),
    60: Q('C', 'Paczka 1000 wierszy, jeden zły. Najprostszy sposób na „wszystko albo nic”?', ['Auto-commit i brak catch', 'Usunąć zły wiersz ręcznie i wysłać resztę', 'Jedna transakcja i rollback() po wyjątku', 'Tysiąc osobnych połączeń'], 'Bez transakcji nie wiadomo, które wiersze zostały. Po cofnięciu poprawiasz plik i wgrywasz całość.'),
    61: Q('B', 'Import ma pominąć złe wiersze i podać ich numery. Co wybrać?', ['Jedną paczkę bez transakcji', 'Wiersz po wierszu z punktem zapisu', 'Wyłączenie reguł w tabeli', 'Pusty catch wokół całej pętli z importem'], 'Jest wolniej, ale znasz numer i powód każdej porażki. Można też najpierw spróbować paczką, a zejść do wierszy po błędzie.'),
    62: Q('D', 'SQLTimeoutException po setQueryTimeout(5). Co się stało z zapytaniem?', ['Dalej działa w tle bez końca', 'Zwróciło połowę wierszy', 'Zostało zapisane na później', 'Zostało przerwane po limicie'], 'Lepszy błąd po 5 sekundach niż zajęte połączenie na godzinę. Potem poszukaj powodu: indeks albo blokada.'),
    63: Q('A', 'SQLTransientException a SQLNonTransientException. Co mówi pierwsza?', ['Powtórka tego samego może się udać', 'Trzeba poprawić SQL', 'Dane już zapisano', 'Połączenie działa bez zarzutu'], 'Transient znaczy przejściowy. Sterownik PostgreSQL tych klas nie używa, więc i tak sprawdzaj kod.'),
    64: Q('C', 'rollback() w catch też rzucił wyjątek. Który oddać wywołującemu?', ['Ten z rollback(), bo jest nowszy i dokładniejszy', 'Żadnego, lepiej zwrócić null', 'Pierwszy, a drugi dołączyć przez addSuppressed', 'Oba naraz, po przecinku'], 'Pierwszy mówi, od czego się zaczęło. Drugi to zwykle skutek zerwanego połączenia.'),
    65: Q('B', 'return false w catch zamiast wyjątku. Kiedy to źle?', ['Gdy metoda nazywa się krótko', 'Gdy false znaczy też „nie znaleziono”', 'Gdy tabela jest mała', 'Zawsze, Java tego zabrania'], 'Wywołujący pomyli awarię bazy z brakiem klienta. Awaria ma lecieć jako wyjątek.'),
    66: Q('D', 'findById nie znalazł klienta. Czy to SQLException?', ['Tak, z kodem 23502', 'Tak, z kodem 42S02', 'Tak, jeśli tabela jest pusta', 'Nie, zapytanie się udało, tylko nie ma wierszy'], 'next() oddaje false. Zwróć Optional.empty() albo rzuć własny wyjątek „nie ma takiego klienta”.'),
    67: Q('A', 'UPDATE oddał 0 zmienionych wierszy. Kto to zauważy?', ['Tylko Ty, sprawdzając wynik executeUpdate()', 'Baza, rzucając wyjątek', 'Kompilator', 'Pula połączeń'], 'Zero wierszy to dla bazy poprawny wynik. W programie często znaczy, że ktoś usunął albo zmienił ten wiersz.'),
    68: Q('C', 'Czemu łapać SQLException, a nie Exception?', ['Exception nie złapie błędu bazy', 'SQLException jest szybszy', 'Exception złapie też błędy w Twoim kodzie, np. null', 'Exception wymaga bloku finally'], 'NullPointerException udawałby wtedy awarię bazy. Łap tak wąsko, jak umiesz coś zrobić.'),
    69: Q('B', 'Jak przetestować obsługę kodu 40001 bez prawdziwego zakleszczenia?', ['Nie da się', 'Rzucić w teście new SQLException("x", "40001")', 'Wyłączyć serwer w czasie testu', 'Zmienić hasło do bazy'], 'Konstruktor przyjmuje kod. Tłumaczenie i ponawianie sprawdzisz w ułamku sekundy.'),
    70: Q('D', 'Czy takie testy z podstawionym kodem wystarczą?', ['Tak, kody są wszędzie jednakowe', 'Tak, jeśli jest ich ponad sto', 'Nie, trzeba testować na produkcji', 'Nie, sprawdź też prawdziwe błędy na swojej bazie'], 'Musisz wiedzieć, że baza naprawdę odda ten kod. Pomaga Testcontainers, czyli prawdziwa baza w teście.'),
    71: Q('A', 'Do logu trafia całe zapytanie z parametrami. Na co uważać?', ['Na hasła i dane osobowe', 'Na polskie znaki', 'Na zbyt krótkie wpisy', 'Na brak średnika'], 'Log czyta więcej osób niż bazę i leży dłużej. Zapisuj numer klienta, a nie jego PESEL.'),
    72: Q('C', 'Co warto dodać do własnego wyjątku poza przyczyną?', ['Hasło do bazy', 'Cały plik konfiguracji', 'Co robiłeś i dla którego numeru', 'Nazwę komputera programisty'], '„Nie zapisano zamówienia 1204” skraca szukanie. Samo „Błąd bazy” niczego nie zawęża.'),
    73: Q('B', 'Dyżurny dostaje 300 alarmów dziennie o zajętych e-mailach. Co poprawić?', ['Wyłączyć wszystkie alarmy', 'Nie traktować błędów klienta jak awarii', 'Usunąć UNIQUE z tabeli', 'Zatrudnić drugiego dyżurnego'], 'Przy takim szumie prawdziwa awaria zginie. Grupy 22 i 23 zapisuj spokojnie, alarmuj przy 08.'),
    74: Q('D', 'SQLWarning. Co to jest?', ['Wyjątek, który zatrzymuje program', 'Błąd kompilacji SQL', 'Alarm wysyłany pocztą', 'Ostrzeżenie, które trzeba samemu odczytać z getWarnings()'], 'Polecenie się udało, ale baza ma uwagę. Bez wywołania getWarnings() nikt jej nie zobaczy.'),
    75: Q('A', 'Dwie transakcje czekają na siebie nawzajem. Co zrobi baza?', ['Przerwie jedną z nich', 'Zatwierdzi obie', 'Poczeka do rana', 'Wyłączy blokady'], 'Ofiara dostaje błąd z grupy 40 i może spróbować ponownie. Pomaga też stała kolejność zmieniania wierszy.'),
    76: Q('C', 'Ponawianie siedzi wewnątrz metody z @Transactional. Czemu nie działa?', ['Spring zabrania pętli', 'Pętla jest za wolna', 'Powtarza w tej samej, już przerwanej transakcji', 'Wyjątek nie ma kodu'], 'Ponawiaj na zewnątrz, żeby każda próba dostała nową transakcję.'),
    77: Q('B', 'Spring: metoda @Transactional rzuca zwykły Exception. Co domyślnie z danymi?', ['Zostaną cofnięte', 'Zostaną zatwierdzone', 'Zablokują tabelę', 'Trafią do dziennika błędów'], 'Domyślnie cofa RuntimeException i Error. Dla sprawdzanych trzeba rollbackFor, kolejny powód, by własne były RuntimeException.'),
    78: Q('D', 'Co jest złego w catch (SQLException e) { throw new RuntimeException(e.toString()); }?', ['Wszystko jest dobrze', 'toString() rzuca wyjątek', 'RuntimeException trzeba dopisać do throws', 'Zostaje tekst, a ślad i kod przepadają'], 'Potem nikt nie odczyta już getSQLState(). Podaj e, a nie jego opis.'),
    79: Q('A', 'Klasa DuplicateEmailException ma pole email. Po co?', ['Obsługa może go użyć bez czytania tekstu', 'Bez pól wyjątek się nie skompiluje', 'Baza tego wymaga', 'Żeby wyjątek był szybszy'], 'Formularz podświetli właściwe pole. Dane w polach są pewniejsze niż wycinanie ich z komunikatu.'),
    80: Q('C', 'Jak duża powinna być hierarchia własnych wyjątków bazy?', ['Jeden na każdą tabelę', 'Jeden na każdy sqlState', 'Tylko tyle typów, ile różnych reakcji', 'Co najmniej dwadzieścia'], 'Jeśli dwa wyjątki obsługujesz tak samo, wystarczy jeden. Ogólny DataAccessException łapie resztę.'),
    81: Q('B', 'Sprawdzenie danych w Javie przed zapisem. Czy zastępuje reguły w tabeli?', ['Tak, baza jest wtedy niepotrzebna', 'Nie, daje lepszy komunikat, a tabela pilnuje zawsze', 'Tak, jeśli są testy', 'Nie, w Javie nie da się sprawdzać danych'], 'Do tabeli piszą też skrypty i inne programy. Reguła w bazie działa dla wszystkich.'),
    82: Q('D', 'Formularz ma trzy złe pola, a baza zgłosiła jedno. Dlaczego?', ['Pozostałe są dobre', 'Sterownik ukrywa resztę', 'Trzeba włączyć tryb debug', 'Baza przerywa na pierwszej złamanej regule'], 'Sprawdź wszystkie pola w Javie, wtedy pokażesz komplet naraz. Błąd bazy zostaw jako ostatnią zaporę.'),
    83: Q('A', 'W którym miejscu zamieniać SQLException na własny?', ['Przy zapytaniu, w warstwie danych', 'W przeglądarce', 'W metodzie main', 'W każdej metodzie po drodze'], 'Tylko tam wiadomo, co się robiło i na jakiej tabeli. Dalej wędruje już zrozumiały wyjątek.'),
    84: Q('C', 'Data too long dla kolumny VARCHAR(20). Kto powinien to zauważyć pierwszy?', ['Dyżurny w nocy', 'Baza, bo po to jest', 'Formularz, z limitem 20 znaków', 'Pula połączeń'], 'Klient od razu widzi licznik znaków. 22001 zostaje na wypadek, gdy ktoś ominie formularz.'),
    85: Q('B', 'Kolumna numeru jest INT i kończą się liczby. Jaki to rodzaj błędu?', ['Grupa 08, brak połączenia', 'Grupa 22, wartość poza zakresem', 'Grupa 42, zły SQL', 'Grupa 28, złe hasło'], 'Dostaniesz 22003 i każdy zapis padnie. Zmień kolumnę na BIGINT, zanim do tego dojdzie.'),
    86: Q('D', 'connection.commit() rzucił wyjątek sieci. Czy dane są zapisane?', ['Na pewno tak', 'Na pewno nie', 'Tak, jeśli było auto-commit', 'Nie wiadomo, trzeba sprawdzić'], 'Baza mogła zapisać, a zginęła tylko odpowiedź. Zapytaj o swój numer operacji, zanim powtórzysz.'),
    87: Q('A', 'Co to jest klucz idempotencji przy płatności?', ['Własny numer operacji, który blokuje powtórkę', 'Hasło do bramki płatniczej', 'Klucz główny tabeli klientów', 'Kod błędu z banku'], 'Drugi zapis z tym samym numerem dostanie 23505. Wtedy wiesz, że pierwsza próba przeszła, i oddajesz jej wynik.'),
    88: Q('C', 'INSERT … ON CONFLICT DO NOTHING w PostgreSQL. Co z wyjątkiem 23505?', ['Poleci dwa razy', 'Zamieni się w 40001', 'Nie poleci, a wynik to 0 wierszy', 'Trafi do SQLWarning'], 'Wygodne przy imporcie. Sprawdzaj wynik, bo pominięty wiersz nie zostawia innego śladu.'),
    89: Q('B', 'Wątek został przerwany w czasie sleep przed ponowieniem. Co zrobić w catch?', ['Nic, zostawić pusty', 'Przywrócić znacznik interrupt() i zakończyć', 'Uśpić jeszcze raz', 'Wywołać System.exit()'], 'Thread.currentThread().interrupt() przekaże prośbę o zakończenie wyżej. Pusty catch utrudnia zamknięcie programu.'),
    90: Q('D', 'Ponawianie włączone w programie, w sterowniku i w bramce, po 3 razy. Ile prób trafi do bazy?', ['3', '6', '9', 'Nawet 27'], '3 × 3 × 3. Przy awarii takie mnożenie dobija bazę, więc ponawiaj tylko w jednym miejscu.'),
    91: Q('A', 'Rekrutacja: „jak rozpoznasz naruszenie UNIQUE?”', ['Po SQLState 23505, a w Springu po DuplicateKeyException', 'Po słowie duplicate w komunikacie błędu', 'Po tym, że program się zatrzymał', 'Po pustym ResultSet z polecenia INSERT'], 'Dodaj, że w MySQL jest 23000 i numer 1062. To pokazuje, że widziałeś więcej niż jedną bazę.'),
    92: Q('C', 'Rekrutacja: „checked czy unchecked dla błędów bazy?”', ['Checked, bo baza jest ważna', 'Bez różnicy, Java traktuje je tak samo', 'Unchecked, bo mało kto po drodze umie je obsłużyć', 'Error, bo baza to sprzęt'], 'Tak wybrał Spring. Uczciwie dodaj minus: kompilator nie przypomni o obsłudze.'),
    93: Q('B', 'W kodzie jest catch z e.getErrorCode() == 23505 i działa na H2. Co będzie w PostgreSQL?', ['Zadziała tak samo', 'Nie zadziała, tam getErrorCode() daje 0', 'Nie skompiluje się', 'Złapie wszystkie błędy'], 'PostgreSQL podaje tylko tekstowy SQLState. W H2 obie wartości wyglądają podobnie i łatwo je pomylić.'),
    94: Q('D', 'if (state == "23505") czasem nie działa. Dlaczego?', ['Kod jest liczbą', 'Trzeba pisać małymi literami', 'Kod ma sześć znaków', '== porównuje obiekty, a nie treść'], 'Tekst ze sterownika to inny obiekt niż literał. Użyj "23505".equals(state).'),
    95: Q('A', 'Które zdanie dla klienta jest najlepsze przy 23513 na wieku?', ['Musisz mieć skończone 18 lat', 'Check constraint violation CK_WIEK', 'Błąd 23513', 'Coś poszło nie tak'], 'Mówi, co poprawić. Dwa środkowe są dla programisty, a ostatnie nic nie wyjaśnia.'),
    96: Q('C', 'Metoda łapie błąd, zapisuje w logu i zwraca pustą listę. Co zobaczy klient przy awarii?', ['Stronę z błędem 500', 'Prośbę o ponowienie', '„Nie masz zamówień”, choć je ma', 'Stare zamówienia z pamięci'], 'Pusta lista wygląda jak prawdziwa odpowiedź. Przy awarii powiedz wprost, że danych nie da się pobrać.'),
    97: Q('B', 'Po zmianie bazy z H2 na PostgreSQL testy błędów padły. Co zrobić najpierw?', ['Usunąć te testy', 'Sprawdzić prawdziwe kody nowej bazy', 'Wrócić do getMessage()', 'Łapać samo Exception'], 'Np. CHECK to 23513 w H2 i 23514 w PostgreSQL. Popraw jedno miejsce z tłumaczeniem kodów.'),
    98: Q('D', 'Kto powinien zapisać błąd w logu?', ['Każda metoda, przez którą przeszedł', 'Klient w przeglądarce', 'Nikt, wystarczy kod HTTP', 'Ten, kto kończy jego obsługę'], 'Zwykle jedno miejsce na granicy programu. Dzięki temu jeden błąd to jeden wpis.'),
    99: Q('A', 'Który kod obsługi błędu jest najlepszy?', ['Znany kod na własny wyjątek z przyczyną, reszta dalej', 'Pusty catch, żeby program się nie zatrzymał', 'Zwrot null przy każdym błędzie bazy danych', 'Ponawianie wszystkiego, dopóki się nie uda'], 'Niczego nie ukrywa i niczego nie udaje. Wywołujący wie, co się stało, a log ma komplet.'),
    100: Q('C', 'Najkrótsze podsumowanie lekcji to:', ['Czytaj tekst komunikatu i szukaj słów', 'Każdy błąd bazy to awaria serwera', 'Kod mówi co się stało, a Ty wybierasz: powiedz, powtórz, napraw', 'Najlepszy błąd to taki, którego nikt nie widzi'], 'Grupy 22 i 23 powiedz klientowi, 40 powtórz, 42 napraw w kodzie, a przy 08 zawołaj pomoc.'),
  },
  grafiki: [
    { plik: 'q-reguly', pytania: [4, 5, 6, 7], svg: ['tabele', { title: 'Jedna tabela, cztery różne powody',
      alt: 'Cztery nieudane INSERT do tabeli klienci i ich kody: 23505 duplikat, 23502 brak wartości, 23513 zły zakres, 22001 za długi tekst.',
      tables: [{ name: 'email VARCHAR(10) NOT NULL UNIQUE, wiek CHECK (>= 18)', cols: ['email', 'wiek', 'kod w H2', 'powód'], rows: [['a@x.pl', '40', '23505', 'już jest w tabeli'], ['(brak)', '40', '23502', 'wymagana wartość'], ['b@x.pl', '12', '23513', 'poza zakresem'], ['dlugi.adres@x.pl', '40', '22001', '16 znaków, limit 10']], cell: { '0,0': 'no', '1,0': 'no', '2,1': 'no', '3,0': 'no' } }], note: 'W PostgreSQL trzeci wiersz ma kod 23514, reszta jest taka sama.' }] },
    { plik: 'q-ponow', pytania: [23, 24, 41], svg: ['tabele', { title: 'Czy druga próba coś zmieni?',
      alt: 'Zajęty e-mail, zły SQL i za długi tekst dadzą ten sam błąd. Przegrany wyścig i czekanie na blokadę mogą się udać za drugim razem.',
      tables: [{ name: 'ta sama operacja jeszcze raz', cols: ['kod', '1. próba', '2. próba', 'ponawiać?'], rows: [['23505', 'e-mail zajęty', 'nadal zajęty', 'nie'], ['42S02', 'nie ma tabeli', 'nadal nie ma', 'nie'], ['40001', 'rywal był szybszy', 'rywal skończył', 'tak'], ['HYT00', 'wiersz zablokowany', 'już wolny', 'tak']], cell: { '0,3': 'no', '1,3': 'no', '2,3': 'ok', '3,3': 'ok' } }], note: 'Ponawiaj całą transakcję, a nie ostatnie polecenie.' }] },
    { plik: 'q-paczka', pytania: [17, 57, 60], svg: ['tabele', { title: 'Drugi wiersz paczki jest zły',
      alt: 'H2 próbuje wszystkich trzech wierszy i odrzuca tylko drugi. PostgreSQL przerywa na drugim i trzeciego nie próbuje.',
      tables: [{ name: 'executeBatch() z trzema INSERT', cols: ['wiersz', 'H2', 'PostgreSQL w transakcji'], rows: [['1', 'dodany', 'cofnięty'], ['2 (duplikat)', 'odrzucony, -3', 'odrzucony'], ['3', 'dodany', 'nie próbowano']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'ok', '0,2': 'host', '1,2': 'no', '2,2': 'host' } }], note: 'Z transakcją i rollback() wynik jest wszędzie ten sam: nic nie dodano.' }] },
    { plik: 'q-wyscig', pytania: [45], svg: ['tabele', { title: 'Oboje sprawdzili, że e-mail jest wolny',
      alt: 'Anna i Olek pytają o ten sam e-mail i oboje widzą, że jest wolny. Anna dodaje pierwsza, a Olek dostaje błąd 23505.',
      tables: [{ name: 'e-mail biuro@x.pl', cols: ['krok', 'Anna', 'Olek'], rows: [['1', 'SELECT: wolny', ''], ['2', '', 'SELECT: wolny'], ['3', 'INSERT: dodany', ''], ['4', '', 'INSERT: 23505']], cell: { '2,1': 'ok', '3,2': 'no' } }], note: 'Bez UNIQUE w tabeli byłyby dwa konta z jednym adresem.' }] },
    { plik: 'q-lancuch', pytania: [13, 22, 78], svg: ['przeplyw', { title: 'Co widać w logu, gdy podasz przyczynę',
      alt: 'Wyjątek nadrzędny Rejestracja nieudana prowadzi przez getCause do DuplicateEmailException, a potem do SQLException z kodem 23505.',
      steps: [{ code: 'serwis', lines: ['„Rejestracja', 'nieudana”'], tone: 'net' }, { code: 'getCause()', lines: ['Duplicate-', 'EmailException'], tone: 'net' }, { code: 'getCause()', lines: ['SQLException', '23505'], tone: 'ok' }], note: 'Bez przyczyny w konstruktorze zostaje sam pierwszy prostokąt.' }] },
  ],
};
