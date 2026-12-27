// 10/20 Bledy w warstwach: tlumaczenie kodu bazy, nazwa ograniczenia -> pole, odpowiedz i log w jednym miejscu, numer bledu, powtorki i bezpiecznik
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const CON = 'java.util.concurrent.';
const ERR = `static abstract class AppException extends RuntimeException {
    final String code; // stały, dla programu; tekst jest dla człowieka

    AppException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }
}

static class NotFoundException extends AppException {
    NotFoundException(String what) {
        super("NOT_FOUND", "Nie znaleziono: " + what, null);
    }
}

static class ConflictException extends AppException {
    ConflictException(String message, Throwable cause) {
        super("CONFLICT", message, cause);
    }
}

static class InvalidException extends AppException {
    InvalidException(String message, Throwable cause) {
        super("INVALID", message, cause);
    }
}

static class UnavailableException extends AppException { // chwilowe, można spróbować później
    UnavailableException(Throwable cause) {
        super("UNAVAILABLE", "Usługa chwilowo niedostępna", cause);
    }
}

static RuntimeException translate(DataException e) {
    String state = e.getCause() instanceof SQLException cause && cause.getSQLState() != null ? cause.getSQLState() : "";
    if (state.equals("23505")) return new ConflictException("Taka wartość już istnieje", e);
    if (state.startsWith("23") || state.startsWith("22")) return new InvalidException("Baza odrzuciła dane", e);
    if (state.startsWith("08") || state.equals("90067") || state.equals("40001") || state.equals("HYT00")) return new UnavailableException(e);
    return e; // błąd programisty: składnia, brak tabeli
}

interface Action<T> {
    T run();
}

static <T> T translated(Action<T> action) {
    try {
        return action.run();
    } catch (DataException e) {
        throw translate(e);
    }
}

record Client(int id, String email) {
}

record ClientDao(Connection connection) {
    int insert(String email) {
        return translated(() -> insertKey(connection, "INSERT INTO klienci (email, wiek) VALUES (?, 20)", email));
    }

    Optional<Client> find(int id) {
        return translated(() -> query(connection, "SELECT id, email FROM klienci WHERE id = ?", row -> new Client(row.getInt(1), row.getString(2)), id)).stream().findFirst();
    }
}

static Connection open(String name) throws SQLException {
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=100");
    run(connection, "CREATE TABLE IF NOT EXISTS klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(20) NOT NULL, wiek INT, CONSTRAINT uq_email UNIQUE (email), CONSTRAINT ck_wiek CHECK (wiek >= 0))");
    return connection;
}

`;
const HANDLER = `record Response(int status, String code, String text) {
}

static Response handle(Action<?> action) {
    try {
        return new Response(200, "OK", String.valueOf(action.run()));
    } catch (NotFoundException e) {
        return new Response(404, e.code, e.getMessage());
    } catch (InvalidException e) {
        return new Response(400, e.code, e.getMessage());
    } catch (ConflictException e) {
        return new Response(409, e.code, e.getMessage());
    } catch (UnavailableException e) {
        return new Response(503, e.code, e.getMessage());
    } catch (RuntimeException e) { // wszystko, czego nie przewidzieliśmy
        return new Response(500, "ERROR", "Coś poszło nie tak po naszej stronie");
    }
}

`;
const B = QUERY + ERR, H = B + HANDLER;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...importy]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Błąd rodzi się w bazie, a kończy na ekranie klienta. Po drodze trzeba go przetłumaczyć. Klient ma wiedzieć, co zrobić. Programista ma znaleźć przyczynę. Nikt obcy nie ma zobaczyć tekstu zapytania.' },
    { naglowek: 'Problem: SQLException jest checked i „JDBC-owy”', nowyNaglowek: 'Dwa rodzaje złych wiadomości', tekst: '- **Odmowa:** „taki e-mail już istnieje”, „nie ma takiego towaru”. Program działa dobrze, a klient może coś poprawić.\n- **Awaria:** baza nie odpowiada, w zapytaniu jest literówka. Klient nic na to nie poradzi.\n\n`SQLException` wrzuca oba rodzaje do jednego worka. Dlatego DAO zamienia go na własne wyjątki.' },
    { naglowek: 'Dwa różne telefony alarmowe', nowyNaglowek: 'Jak w restauracji', tekst: '„Zupy już nie ma” to odmowa: wybierasz coś innego. „W kuchni jest pożar” to awaria. Kelner w obu przypadkach mówi spokojnie i krótko. Szczegóły o rurze gazowej przekazuje strażakom, a nie gościom.' },
    { naglowek: 'Dwa różne wyjątki płynące przez warstwy', nowyNaglowek: 'Droga błędu', tekst: 'Każda warstwa mówi swoim językiem:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Zajęty e-mail: od bazy do klienta',
      alt: 'Baza zgłasza kod 23505, DAO zamienia go na ConflictException, usługa przepuszcza, a kontroler odpowiada 409 z prostym zdaniem.',
      steps: [{ code: 'baza', lines: ['SQLException', '23505'], tone: 'no' }, { code: 'DAO', lines: ['Conflict-', 'Exception'], tone: 'net' }, { code: 'usługa', lines: ['nie łapie,', 'rollback'], tone: 'net' }, { code: 'kontroler', lines: ['409: ten e-mail', 'jest zajęty'], tone: 'ok' }], note: 'Pełny opis i przyczyna zostają w logu.' }] } },
    { naglowek: 'DAO opakowuje SQLException', nowyNaglowek: 'Praktyka: DAO tłumaczy kod', tekst: 'Patrz na `SQLState`, a nie na tekst. Oryginał zawsze podaj jako przyczynę:', kod: `static RuntimeException translate(SQLException e) {
    String state = Objects.toString(e.getSQLState(), "");
    if (state.equals("23505"))   return new ConflictException("Taka wartość już istnieje", e);
    if (state.startsWith("23"))  return new InvalidException("Baza odrzuciła dane", e);
    if (state.startsWith("08"))  return new UnavailableException(e);   // brak połączenia
    return new DataException("błąd bazy", e);                          // np. literówka w SQL
}` },
    { naglowek: 'Service łapie tylko błąd biznesowy', nowyNaglowek: 'Praktyka: usługa zwykle nie łapie', tekst: 'Usługa sama zgłasza odmowy, a awarie przepuszcza. Łapie tylko wtedy, gdy umie coś z tym zrobić:', kod: `Client find(int id) {
    return dao.find(id)
            .orElseThrow(() -> new NotFoundException("klient " + id));
}   // brak catch: awaria poleci wyżej i cofnie transakcję` },
    { naglowek: 'Kontroler dostaje czytelne wyjątki', nowyNaglowek: 'Praktyka: jedno miejsce na odpowiedzi', tekst: 'W Springu wystarczy jedna klasa dla wszystkich kontrolerów:', kod: `@RestControllerAdvice
class ErrorHandler {
    @ExceptionHandler(NotFoundException.class)
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception e) {
        String id = UUID.randomUUID().toString();
        log.error("błąd {}", id, e);                       // szczegóły tylko tutaj
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Podaj nam numer " + id);
    }
}` },
    { naglowek: 'Niezależne hierarchie i łańcuch przyczyn', nowyNaglowek: 'Co klient, co log', tekst: 'Jeden błąd, dwa opisy. Łączy je numer:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Kto co widzi?',
      alt: 'Klient widzi kod odpowiedzi i proste zdanie. Log zawiera wyjątek i przyczynę. Odmowy nie trafiają do logu jako ERROR.',
      tables: [{ name: 'ten sam błąd', cols: ['sytuacja', 'klient', 'log'], rows: [['brak towaru', '404, zdanie', 'nic albo INFO'], ['zajęty e-mail', '409, które pole', 'nic albo INFO'], ['baza nie działa', '503, spróbuj później', 'ERROR z przyczyną'], ['literówka w SQL', '500, numer błędu', 'ERROR z przyczyną']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'host', '3,1': 'no', '2,2': 'net', '3,2': 'net' } }], note: 'Tekst z bazy nigdy nie trafia do klienta.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring tłumaczy kody sam: `DuplicateKeyException`, `DataIntegrityViolationException`.\n- `ProblemDetail` to standardowy JSON błędu (RFC 9457).\n- Sentry i podobne narzędzia grupują błędy po typie i miejscu.\n- Rekrutacja: „gdzie łapiesz wyjątki i dlaczego tam?”.' },
    { naglowek: 'Pułapka: SQLException wyciekający do Controllera', nowyNaglowek: 'Pułapki', tekst: '- `catch (Exception e) { }`: błąd znika, a program udaje, że się udało.\n- Nowy wyjątek bez przyczyny: w logu nie ma prawdziwego powodu.\n- Log w każdej warstwie: jeden błąd wygląda jak pięć.\n- `e.getMessage()` w odpowiedzi: zdradza tabele i dane.\n- `null` zamiast błędu: awaria pojawi się dalej jako `NullPointerException`.\n- Kod 200 z napisem „błąd”: inne programy uznają to za sukces.' },
    { naglowek: 'SQLException zadeklarowany aż do Controllera', nowyNaglowek: 'Źle: połknięty błąd', tekst: 'Baza nie działa, a klient czyta, że nie ma konta:', kod: `Optional<Client> find(int id) {
    try {
        return queryClient(id);
    } catch (SQLException e) {
        e.printStackTrace();
        return Optional.empty();      // awaria udaje „nie znaleziono”
    }
}` },
    { naglowek: 'Poprawka: opakowanie w DAO, czyste sygnatury wyżej', nowyNaglowek: 'Dobrze: brak to brak, awaria to awaria', tekst: 'Pusty wynik i awaria wyglądają inaczej:', kod: `Optional<Client> find(int id) {
    try {
        return queryClient(id);       // pusty Optional = nie ma takiego klienta
    } catch (SQLException e) {
        throw translate(e);           // awaria leci wyżej, z przyczyną
    }
}` },
    { naglowek: 'Kiedy łapać który typ wyjątku', nowyNaglowek: 'Kiedy łapać', tekst: 'Łap, gdy umiesz zrobić jedną z tych rzeczy:\n\n- przetłumaczyć na język swojej warstwy (DAO),\n- powtórzyć próbę (chwilowa awaria),\n- podać coś w zamian, np. dane z pamięci,\n- odpowiedzieć klientowi (sam brzeg programu).\n\nW innym przypadku nie łap.' },
    { naglowek: 'Podsumowanie', tekst: 'DAO zamienia kod bazy na własny wyjątek z przyczyną. Usługa zgłasza odmowy. Jedno miejsce na brzegu odpowiada klientowi i zapisuje log. Klient dostaje proste zdanie, a programista pełny opis.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Opakuj SQLException we własny wyjątek. Wypisz przyczynę i jej kod.', hint: 'Drugi argument konstruktora to przyczyna.', solution: X(`try {
    try {
        throw new SQLException("symulowany", "08006");
    } catch (SQLException e) {
        throw new DataException("nie udało się wczytać klienta", e);
    }
} catch (DataException e) {
    System.out.println(((SQLException) e.getCause()).getSQLState()); // 08006
}`) },
    2: { prompt: 'Zapisz ten sam e-mail dwa razy. Złap ConflictException zamiast SQLException.', hint: 'Kod 23505.', solution: X(`try (Connection connection = open("z2")) {
    ClientDao dao = new ClientDao(connection);
    dao.insert("anna@x.pl");
    try {
        dao.insert("anna@x.pl");
    } catch (ConflictException e) {
        System.out.println(e.code + ": " + e.getMessage());
    }
}`) },
    3: { prompt: 'Poszukaj klienta, którego nie ma. Usługa ma rzucić NotFoundException.', hint: 'orElseThrow.', solution: X(`try (Connection connection = open("z3")) {
    ClientDao dao = new ClientDao(connection);
    int id = dao.insert("anna@x.pl");
    System.out.println(dao.find(id).orElseThrow().email());
    dao.find(99).orElseThrow(() -> new NotFoundException("klient 99"));
} catch (NotFoundException e) {
    System.out.println(e.getMessage());
}`) },
    4: { prompt: 'Zbierz kody SQLState kilku błędów: brak tabeli, zły SQL, NULL, CHECK, za długi tekst, powtórka.', hint: 'Pętla po zapytaniach.', solution: X(`try (Connection connection = open("z4")) {
    run(connection, "INSERT INTO klienci (email, wiek) VALUES ('a', 1)");
    for (String sql : List.of("SELECT * FROM nie_ma", "SELEC 1", "INSERT INTO klienci (email) VALUES (NULL)", "INSERT INTO klienci (email, wiek) VALUES ('b', -1)",
            "INSERT INTO klienci (email) VALUES ('" + "x".repeat(30) + "')", "INSERT INTO klienci (email) VALUES ('a')")) {
        try {
            connection.createStatement().execute(sql);
        } catch (SQLException e) {
            System.out.println(e.getSQLState() + "  " + sql.substring(0, Math.min(45, sql.length()))); // część kodów jest inna w PostgreSQL
        }
    }
}`) },
    5: { prompt: 'Napisz handle, które zamienia wyjątki na odpowiedzi 200, 404, 409 i 500.', hint: 'Najbardziej ogólny catch na końcu.', solution: X(`try (Connection connection = open("z5")) {
    ClientDao dao = new ClientDao(connection);
    System.out.println(handle(() -> dao.insert("anna@x.pl")));
    System.out.println(handle(() -> dao.insert("anna@x.pl")));
    System.out.println(handle(() -> dao.find(7).orElseThrow(() -> new NotFoundException("klient 7"))));
    System.out.println(handle(() -> number(connection, "SELECT COUNT(*) FROM nie_ma")));
}`, H) },
    6: { prompt: 'Rozpoznaj po nazwie ograniczenia, które pole jest złe.', hint: 'Nazwij ograniczenia w CREATE TABLE.', solution: X(`try (Connection connection = open("z6")) {
    run(connection, "INSERT INTO klienci (email, wiek) VALUES ('a', 1)");
    for (String values : List.of("('a', 1)", "('b', -1)")) {
        try {
            run(connection, "INSERT INTO klienci (email, wiek) VALUES " + values);
        } catch (DataException e) {
            System.out.println(fieldOf(e.getCause().getMessage()));
        }
    }
}`, B + `static String fieldOf(String message) { // PostgreSQL poda nazwę wprost: PSQLException.getServerErrorMessage().getConstraint()
    Map<String, String> fields = Map.of("UQ_EMAIL", "email: już zajęty", "CK_WIEK", "wiek: nie może być ujemny");
    return fields.entrySet().stream().filter(entry -> message.toUpperCase().contains(entry.getKey())).map(Map.Entry::getValue).findFirst().orElse("nieznane ograniczenie");
}

`) },
    7: { prompt: 'Pokaż, że połknięty błąd kłamie: awaria wygląda jak „nie ma klienta”.', hint: 'catch z Optional.empty().', solution: X(`try (Connection connection = open("z7")) {
    int id = new ClientDao(connection).insert("anna@x.pl");
    connection.close(); // awaria
    System.out.println("zła wersja: " + badFind(connection, id)); // Optional.empty, a klient istnieje
    try {
        new ClientDao(connection).find(id);
    } catch (DataException e) {
        System.out.println("dobra wersja: awaria, kod " + ((SQLException) e.getCause()).getSQLState());
    }
}`, B + `static Optional<String> badFind(Connection connection, int id) {
    try {
        return query(connection, "SELECT email FROM klienci WHERE id = ?", row -> row.getString(1), id).stream().findFirst();
    } catch (DataException e) {
        return Optional.empty(); // źle
    }
}

`) },
    8: { prompt: 'Wypisz cały łańcuch przyczyn od najogólniejszej do pierwszej.', hint: 'Pętla po getCause().', solution: X(`try (Connection connection = open("z8")) {
    ClientDao dao = new ClientDao(connection);
    dao.insert("a");
    dao.insert("a");
} catch (AppException e) {
    for (Throwable t = e; t != null; t = t.getCause()) System.out.println(t.getClass().getSimpleName());
}`) },
    9: { prompt: 'Rzuć nowy wyjątek bez przyczyny i z przyczyną. Co zniknęło z logu?', hint: 'Porównaj getCause().', solution: X(`for (boolean good : new boolean[]{false, true}) {
    try {
        try {
            throw new SQLException("Column \\"IMIEE\\" not found", "42S22");
        } catch (SQLException e) {
            throw good ? new DataException("raport", e) : new IllegalStateException("raport się nie udał");
        }
    } catch (RuntimeException e) {
        System.out.println(e.getCause() == null ? "nie wiadomo dlaczego" : "przyczyna: " + e.getCause().getMessage());
    }
}`) },
    10: { prompt: 'Nadaj nieoczekiwanemu błędowi numer. Klient widzi numer, a log numer i przyczynę.', hint: 'UUID. Log udaje lista.', solution: X(`List<String> log = new ArrayList<>();
String text;
try (Connection connection = open("z10")) {
    number(connection, "SELECT COUNT(*) FROM nie_ma");
    text = "ok";
} catch (RuntimeException e) {
    String id = UUID.randomUUID().toString().substring(0, 8);
    log.add("ERROR " + id + " " + e.getCause().getClass().getSimpleName());
    text = "Coś poszło nie tak. Podaj nam numer " + id;
}
String id = text.substring(text.length() - 8);
System.out.println("klient nie widzi nazwy tabeli: " + !text.contains("nie_ma"));
System.out.println("w logu jest ten sam numer: " + log.getFirst().contains(id));`, B, ['java.util.UUID']) },
    11: { prompt: 'Policz wpisy, gdy każda z trzech warstw loguje i rzuca dalej. Popraw na jeden.', hint: 'Log tylko na brzegu.', solution: X(`for (boolean everywhere : new boolean[]{true, false}) {
    List<String> log = new ArrayList<>();
    try {
        layer("usługa", everywhere, log, () -> layer("DAO", everywhere, log, () -> {
            throw new IllegalStateException("awaria");
        }));
    } catch (IllegalStateException e) {
        log.add("brzeg: " + e.getMessage());
    }
    System.out.println(log.size() + " " + log); // 3, potem 1
}`, B + `static Object layer(String name, boolean logs, List<String> log, Action<Object> next) {
    try {
        return next.run();
    } catch (IllegalStateException e) {
        if (logs) log.add(name + ": " + e.getMessage());
        throw e;
    }
}

`) },
    12: { prompt: 'Zbierz wszystkie błędy formularza naraz i zgłoś je jednym wyjątkiem.', hint: 'Mapa pole → opis.', solution: X(`for (String[] form : new String[][]{{"", "-3"}, {"anna@x.pl", "30"}}) {
    try {
        validate(form[0], Integer.parseInt(form[1]));
        System.out.println("dane poprawne");
    } catch (FormException e) {
        System.out.println(e.errors);
    }
}`, B + `static class FormException extends InvalidException {
    final Map<String, String> errors;

    FormException(Map<String, String> errors) {
        super("Popraw pola: " + errors.keySet(), null);
        this.errors = Map.copyOf(errors);
    }

    @Override
    public String toString() {
        return getMessage();
    }
}

static void validate(String email, int age) {
    Map<String, String> errors = new TreeMap<>();
    if (!email.contains("@")) errors.put("email", "podaj adres z @");
    if (age < 0) errors.put("wiek", "nie może być ujemny");
    if (!errors.isEmpty()) throw new FormException(errors);
}

`).replace('System.out.println(e.errors);', 'System.out.println(new TreeMap<>(e.errors));') },
    13: { prompt: 'Powtarzaj tylko chwilowe awarie. Odmowy oddawaj od razu.', hint: 'catch (UnavailableException).', solution: X(`int[] calls = {0};
System.out.println(retry(3, () -> {
    if (++calls[0] < 3) throw new UnavailableException(null);
    return "udało się";
}) + " za " + calls[0] + ". razem");
calls[0] = 0;
try {
    retry(3, () -> {
        calls[0]++;
        throw new ConflictException("zajęty", null);
    });
} catch (ConflictException e) {
    System.out.println("odmowa po " + calls[0] + " próbie"); // 1
}`, B + `static <T> T retry(int limit, Action<T> action) {
    for (int attempt = 1; ; attempt++) {
        try {
            return action.run();
        } catch (UnavailableException e) {
            if (attempt == limit) throw e;
            LockSupport.parkNanos(5_000_000L * attempt);
        }
    }
}

`, [CON + 'locks.LockSupport']) },
    14: { prompt: 'Połącz się z serwerem, którego nie ma. Zamień błąd na UnavailableException.', hint: 'Port 1 na localhost.', solution: X(`try {
    DriverManager.getConnection("jdbc:h2:tcp://localhost:1/baza");
} catch (SQLException e) {
    RuntimeException translated = translate(new DataException("połączenie", e));
    System.out.println(e.getSQLState() + " → " + translated.getClass().getSimpleName()); // w PostgreSQL 08001
}`) },
    15: { prompt: 'Zablokuj wiersz i zmień go drugim połączeniem. Klient ma dostać 503, a nie 500.', hint: 'HYT00 to przekroczony czas czekania.', solution: X(`try (Connection first = open("z15"); Connection second = open("z15")) {
    int id = new ClientDao(first).insert("anna@x.pl");
    first.setAutoCommit(false);
    run(first, "UPDATE klienci SET wiek = 1 WHERE id = ?", id);
    System.out.println(handle(() -> translated(() -> run(second, "UPDATE klienci SET wiek = 2 WHERE id = ?", id))));
    first.rollback();
    System.out.println(handle(() -> translated(() -> run(second, "UPDATE klienci SET wiek = 2 WHERE id = ?", id))));
}`, H) },
    16: { prompt: 'Sprawdź, że odmowa cofa transakcję, choć usługa niczego nie łapie.', hint: 'Wyjątek mija usługę i trafia do inTransaction.', solution: X(`try (Connection connection = open("z16")) {
    ClientDao dao = new ClientDao(connection);
    dao.insert("zajęty");
    try {
        inTransaction(connection, () -> {
            dao.insert("nowy");
            return dao.insert("zajęty");
        });
    } catch (ConflictException e) {
        System.out.println("klientów " + number(connection, "SELECT COUNT(*) FROM klienci")); // 1
    }
}`, B + `static <T> T inTransaction(Connection connection, Action<T> action) throws SQLException {
    connection.setAutoCommit(false);
    try {
        T result = action.run();
        connection.commit();
        return result;
    } catch (RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    17: { prompt: 'Usługa bez danych opcjonalnych: gdy ranking zawiedzie, pokaż stronę bez niego.', hint: 'Łap awarię tylko przy dodatku i zapisz ją w logu.', solution: X(`List<String> log = new ArrayList<>();
System.out.println(page(() -> List.of("kubek", "lampa"), log));
System.out.println(page(() -> {
    throw new UnavailableException(null);
}, log));
System.out.println("w logu: " + log);`, B + `static String page(Action<List<String>> ranking, List<String> log) {
    List<String> top;
    try {
        top = ranking.run();
    } catch (UnavailableException e) {
        log.add("WARN ranking niedostępny"); // nie milczymy
        top = List.of();
    }
    return "strona sklepu, polecane: " + (top.isEmpty() ? "brak" : top);
}

`) },
    18: { prompt: 'Zbuduj bezpiecznik: po 3 awariach z rzędu nie pytaj już bazy.', hint: 'Licznik zerowany po sukcesie.', solution: X(`Breaker breaker = new Breaker(3);
int[] calls = {0};
for (int i = 0; i < 6; i++) {
    try {
        breaker.run(() -> {
            calls[0]++;
            throw new UnavailableException(null);
        });
    } catch (UnavailableException e) {
        // klient za każdym razem dostaje 503
    }
}
System.out.println("prób 6, pytań do bazy " + calls[0]); // 3
breaker.reset(); // w prawdziwym bezpieczniku po kilku sekundach
System.out.println(breaker.run(() -> "znowu działa"));`, B + `static class Breaker {
    private final int limit;
    private int failures;

    Breaker(int limit) {
        this.limit = limit;
    }

    synchronized <T> T run(Action<T> action) {
        if (failures >= limit) throw new UnavailableException(null); // odmowa od razu, bez czekania
        try {
            T result = action.run();
            failures = 0;
            return result;
        } catch (UnavailableException e) { // odmowy, np. zajęty e-mail, się nie liczą
            failures++;
            throw e;
        }
    }

    synchronized void reset() {
        failures = 0;
    }
}

`) },
    19: { prompt: 'Wynik zamiast wyjątku: opisz rejestrację jako Registered albo EmailTaken.', hint: 'sealed interface i switch.', solution: X(`try (Connection connection = open("z19")) {
    ClientDao dao = new ClientDao(connection);
    for (int i = 0; i < 2; i++) System.out.println(switch (register(dao, "anna@x.pl")) {
        case Registered r -> "konto " + r.id();
        case EmailTaken t -> "e-mail " + t.email() + " jest zajęty";
    });
}`, B + `sealed interface Registration permits Registered, EmailTaken {
}

record Registered(int id) implements Registration {
}

record EmailTaken(String email) implements Registration {
}

static Registration register(ClientDao dao, String email) {
    try {
        return new Registered(dao.insert(email));
    } catch (ConflictException e) { // awarie lecą dalej jako wyjątki
        return new EmailTaken(email);
    }
}

`) },
    20: { prompt: 'Pokaż, że return w finally gubi wyjątek.', hint: 'Nigdy nie pisz return w finally.', solution: X(`System.out.println("wynik: " + swallowed()); // wyjątek przepadł bez śladu`, B + `@SuppressWarnings("finally")
static String swallowed() {
    try {
        throw new IllegalStateException("prawdziwy błąd");
    } finally {
        return "wszystko dobrze"; // źle
    }
}

`) },
    21: { prompt: 'Obsłuż przerwanie wątku: przywróć znacznik i zgłoś niedostępność.', hint: 'Thread.currentThread().interrupt().', solution: X(`Thread.currentThread().interrupt();
try {
    waitForServer();
} catch (UnavailableException e) {
    System.out.println(e.getCause().getClass().getSimpleName() + ", znacznik zachowany: " + Thread.interrupted()); // true
}`, B + `static void waitForServer() {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // inaczej nikt się nie dowie o prośbie o zakończenie
        throw new UnavailableException(e);
    }
}

`) },
    22: { prompt: 'Wyślij porcję INSERT, w której dwa wiersze są złe. Ustal, które.', hint: 'BatchUpdateException.getUpdateCounts().', solution: X(`try (Connection connection = open("z22"); PreparedStatement insert = connection.prepareStatement("INSERT INTO klienci (email, wiek) VALUES (?, ?)")) {
    int[] ages = {10, -1, 20, -5, 30};
    for (int i = 0; i < ages.length; i++) {
        insert.setString(1, "k" + i);
        insert.setInt(2, ages[i]);
        insert.addBatch();
    }
    try {
        insert.executeBatch();
    } catch (BatchUpdateException e) {
        List<Integer> bad = new ArrayList<>();
        int[] counts = e.getUpdateCounts(); // H2 idzie dalej po błędzie; PostgreSQL przerywa całą porcję
        for (int i = 0; i < counts.length; i++) if (counts[i] == Statement.EXECUTE_FAILED) bad.add(i);
        System.out.println("złe wiersze " + bad + ", kod " + e.getSQLState());
    }
}`) },
    23: { prompt: 'Ukryj dane osobowe, zanim opis błędu trafi do logu.', hint: 'replaceAll dla adresów e-mail.', solution: X(`String message = "Unique index violation: (email)=(anna.nowak@x.pl) already exists";
System.out.println(message.replaceAll("[\\\\w.+-]+@[\\\\w.-]+", "***@***"));`) },
    24: { prompt: 'Oznacz wyjątki wzorem: chwilowy czy trwały. Zdecyduj o powtórce jedną metodą.', hint: 'Pierwsze dwa znaki SQLState.', solution: X(`for (String state : List.of("08006", "40001", "23505", "42601", "57014", "53300"))
    System.out.println(state + ": " + advice(state));`, B + `static String advice(String state) {
    return switch (state.substring(0, 2)) {
        case "08", "40", "53", "57" -> "chwilowe, można powtórzyć"; // połączenie, konflikt, brak zasobów, przerwane
        case "22", "23" -> "złe dane, powtórka nic nie da";
        case "42" -> "błąd w zapytaniu, popraw kod";
        default -> "nieznane, nie powtarzaj";
    };
}

`) },
    25: { prompt: 'Sprawdź testem, że każdy wyjątek ma swoją odpowiedź, a nieznany daje 500 bez szczegółów.', hint: 'Mapa wyjątek → oczekiwany kod.', solution: X(`Map<RuntimeException, Integer> cases = new LinkedHashMap<>();
cases.put(new NotFoundException("towar 1"), 404);
cases.put(new ConflictException("zajęty", null), 409);
cases.put(new InvalidException("zła cena", null), 400);
cases.put(new UnavailableException(null), 503);
cases.put(new NullPointerException("tajne: haslo=abc"), 500);
cases.forEach((error, expected) -> {
    Response response = handle(() -> {
        throw error;
    });
    boolean ok = response.status() == expected && !response.text().contains("tajne");
    System.out.println((ok ? "OK " : "ŹLE ") + response.status() + " " + error.getClass().getSimpleName());
});`, H) },
    26: { prompt: 'Zamień wyjątek sprawdzany z obcej biblioteki na własny, bez throws w usłudze.', hint: 'IOException → UnavailableException.', solution: X(`try {
    pay(100);
} catch (UnavailableException e) {
    System.out.println(e.getMessage() + ", przyczyna " + e.getCause().getMessage());
}`, B + `static void callBank(int amount) throws IOException {
    throw new IOException("Connection reset");
}

static void pay(int amount) {
    try {
        callBank(amount);
    } catch (IOException e) {
        throw new UnavailableException(e);
    }
}

`, ['java.io.IOException']) },
    27: { prompt: 'Zawsze zamykaj zasób, a błąd zamykania dołącz do głównego.', hint: 'try-with-resources robi to samo.', solution: X(`try (Noisy resource = new Noisy()) {
    throw new IllegalStateException("błąd pracy");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + " + " + e.getSuppressed()[0].getMessage());
}`, B + `static class Noisy implements AutoCloseable {
    @Override
    public void close() {
        throw new UncheckedIOException(new IOException("błąd zamykania"));
    }
}

`, ['java.io.IOException', 'java.io.UncheckedIOException']) },
    28: { prompt: 'Zrób raport z dwudziestu próśb: ile było których odpowiedzi.', hint: 'Mapa kod → liczba.', solution: X(`try (Connection connection = open("z28")) {
    ClientDao dao = new ClientDao(connection);
    Map<Integer, Integer> statuses = new TreeMap<>();
    for (int i = 0; i < 20; i++) {
        int number = i;
        Response response = handle(() -> switch (number % 4) {
            case 0 -> dao.insert("k" + number);
            case 1 -> dao.insert("k0");
            case 2 -> dao.find(1000 + number).orElseThrow(() -> new NotFoundException("klient"));
            default -> dao.insert(null);
        });
        statuses.merge(response.status(), 1, Integer::sum);
    }
    System.out.println(statuses); // {200=5, 400=5, 404=5, 409=5}
}`, H) },
    29: { prompt: 'Przygotuj teksty dla klienta w dwóch językach. Program ma używać tylko kodu.', hint: 'Mapa język → (kod → tekst).', solution: X(`Map<String, Map<String, String>> texts = Map.of(
        "pl", Map.of("NOT_FOUND", "Nie znaleziono", "CONFLICT", "Już istnieje"),
        "en", Map.of("NOT_FOUND", "Not found", "CONFLICT", "Already exists"));
AppException error = new ConflictException("e-mail zajęty", null);
for (String language : List.of("pl", "en", "de")) {
    String text = texts.getOrDefault(language, texts.get("en")).getOrDefault(error.code, "Error");
    System.out.println(language + ": " + text);
}`) },
    30: { prompt: 'Złóż całość: walidacja, tłumaczenie w DAO, transakcja, powtórki, jedna obsługa z numerem błędu i log bez szczegółów dla klienta.', hint: 'Klasa Api z metodą register.', solution: X(`try (Connection connection = open("z30")) {
    List<String> log = new ArrayList<>();
    Api api = new Api(new ClientDao(connection), log);
    for (String email : List.of("anna@x.pl", "anna@x.pl", "bez-malpy")) System.out.println(api.register(email));
    run(connection, "DROP TABLE klienci"); // ktoś zepsuł bazę
    Response broken = api.register("ola@x.pl");
    System.out.println(broken.status() + ", bez szczegółów: " + !broken.text().toUpperCase().contains("KLIENCI"));
    System.out.println("wpisów w logu " + log.size() + ", numer się zgadza: " + broken.text().contains(log.getFirst().split(" ")[1]));
}`, H + `record Api(ClientDao dao, List<String> log) {
    Response register(String email) {
        String[] id = new String[1];
        Response response = handle(() -> {
            if (!email.contains("@")) throw new InvalidException("Podaj adres z @", null);
            try {
                return "konto " + dao.insert(email);
            } catch (DataException e) { // nieprzewidziane: jeden wpis, z numerem
                id[0] = UUID.randomUUID().toString().substring(0, 8);
                log.add("ERROR " + id[0] + " " + e.getCause().getMessage());
                throw e;
            }
        });
        return id[0] == null ? response : new Response(response.status(), response.code(), response.text() + ", numer " + id[0]);
    }
}

`, ['java.util.UUID']) },
  },
  quiz: {
    1: J('B', 'Powtórzony klucz. Co wypisze:', ['42S02', '23505', '0', 'null'], '23505 to naruszenie UNIQUE lub klucza głównego. Ten sam kod daje PostgreSQL.', `Statement s = connection.createStatement();
s.execute("CREATE TABLE k (email VARCHAR(20) UNIQUE)");
s.executeUpdate("INSERT INTO k VALUES ('a')");
try {
    s.executeUpdate("INSERT INTO k VALUES ('a')");
} catch (SQLException e) {
    System.out.println(e.getSQLState());
}`),
    2: J('D', 'Nowy wyjątek bez przyczyny. Co wypisze:', ['brak tabeli', 'raport', 'Błąd kompilacji', 'null'], 'Przyczyny nie podano, więc przepadła. W logu nie będzie wiadomo, co się stało.', `try {
    try {
        throw new SQLException("brak tabeli");
    } catch (SQLException e) {
        throw new IllegalStateException("raport");
    }
} catch (IllegalStateException e) {
    System.out.println(e.getCause());
}`),
    3: J('A', 'Przyczyna podana jako drugi argument. Co wypisze:', ['brak tabeli', 'raport', 'null', 'raport: brak tabeli'], 'getCause() oddaje oryginalny wyjątek, a getMessage() jego opis.', `try {
    try {
        throw new SQLException("brak tabeli");
    } catch (SQLException e) {
        throw new IllegalStateException("raport", e);
    }
} catch (IllegalStateException e) {
    System.out.println(e.getCause().getMessage());
}`),
    4: J('C', 'return w finally. Co wypisze metoda?', ['Wyjątek IllegalStateException', 'null', 'dobrze', 'Błąd kompilacji'], 'return w finally wyrzuca lecący wyjątek. Kompilator może tylko ostrzec, więc sam unikaj takiego zapisu.', `java.util.function.Supplier<String> work = () -> {
    try {
        throw new IllegalStateException("błąd");
    } finally {
        return "dobrze";
    }
};
System.out.println(work.get());`),
    5: J('B', 'Awaria zamieniona na pusty Optional. Co zobaczy klient?', ['awaria bazy', 'nie ma takiego konta', 'null', 'Wyjątek SQLException'], 'Baza nie działała, a program skłamał. Awarię przepuść jako wyjątek.', `Optional<String> found;
try {
    connection.createStatement().executeQuery("SELECT * FROM nie_ma");
    found = Optional.of("konto");
} catch (SQLException e) {
    found = Optional.empty();
}
System.out.println(found.orElse("nie ma takiego konta"));`),
    6: J('D', 'Nie ma wiersza o numerze 99. Co wypisze:', ['wyjątek', '02000', 'true', 'false'], 'SELECT bez wierszy to poprawny wynik. Usługa decyduje, czy brak jest problemem.', `try {
    ResultSet row = connection.createStatement().executeQuery("SELECT id FROM k WHERE id = 99");
    System.out.println(row.next());
} catch (SQLException e) {
    System.out.println("wyjątek");
}`, [tab('k', 'id INT', [[1]])]),
    7: J('A', 'Kolejność catch. Co wypisze:', ['odmowa', 'awaria', 'odmowa i awaria', 'Błąd kompilacji'], 'Działa pierwszy pasujący blok i tylko on. Bardziej szczegółowy typ dawaj wyżej.', `try {
    throw new IllegalArgumentException("zła cena");
} catch (IllegalArgumentException e) {
    System.out.println("odmowa");
} catch (RuntimeException e) {
    System.out.println("awaria");
}`),
    8: J('C', 'Dwa błędy: w pracy i przy zamykaniu. Co wypisze:', ['zamykanie 0', 'zamykanie 1', 'praca 1', 'praca 0'], 'Główny jest błąd z pracy. Błąd zamykania zostaje dołączony i widać go w getSuppressed().', `AutoCloseable resource = () -> {
    throw new IllegalStateException("zamykanie");
};
try (resource) {
    throw new IllegalStateException("praca");
} catch (Exception e) {
    System.out.println(e.getMessage() + " " + e.getSuppressed().length);
}`),
    9: J('B', 'Pierwsze dwa znaki kodu. Co wypisze:', ['23505', '23', '05', 'Błąd'], 'To klasa błędu. 23 oznacza złamane ograniczenie, 08 kłopot z połączeniem, a 42 błąd w zapytaniu.', `SQLException e = new SQLException("test", "23505");
System.out.println(e.getSQLState().substring(0, 2));`),
    10: J('D', 'SQLException bez podanego kodu. Co się stanie?', ['Wypisze pusty tekst', 'Wypisze „brak”', 'Wypisze 0', 'NullPointerException'], 'getSQLState() może oddać null. Pisz "23505".equals(state), a nie state.equals("23505").', `SQLException e = new SQLException("test");
System.out.println(e.getSQLState().isEmpty() ? "brak" : "jest");`, [], { ocz: 'BLAD NullPointerException' }),
    11: J('A', 'Powtórka tylko dla chwilowej awarii. Ile było prób?', ['1', '3', '0', '2'], 'Zajęty e-mail to odmowa. Pętla kończy się od razu, bo druga próba dałaby to samo.', `int attempts = 0;
String state = "23505";
do {
    attempts++;
} while (state.startsWith("08") && attempts < 3);
System.out.println(attempts);`),
    12: J('C', 'Wyjątek w transakcji. Ile wierszy zostanie?', ['1', '2', '0', 'Błąd'], 'catch zrobił rollback i rzucił dalej. Usługa nie musiała niczego łapać.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
try {
    try {
        s.executeUpdate("INSERT INTO t VALUES (1)");
        throw new IllegalStateException("odmowa");
    } catch (RuntimeException e) {
        connection.rollback();
        throw e;
    }
} catch (IllegalStateException e) {
    ResultSet row = s.executeQuery("SELECT COUNT(*) FROM t");
    row.next();
    System.out.println(row.getInt(1));
}`, [tab('t', 'id INT', [])]),
    13: Q('B', 'Co jest odmową, a nie awarią?', ['Baza nie przyjmuje połączeń', 'E-mail jest już zajęty', 'W zapytaniu jest literówka', 'Skończyło się miejsce na dysku'], 'Program działa poprawnie, a klient może wpisać inny adres.'),
    14: Q('D', 'Gdzie najlepiej zamienić SQLException na własny wyjątek?', ['W kontrolerze, tuż przed odpowiedzią klientowi', 'W bazie, za pomocą wyzwalacza', 'W każdej warstwie, za każdym razem na inny', 'W DAO, bo tylko ono zna JDBC'], 'Reszta programu nie musi wtedy importować java.sql.'),
    15: Q('A', 'Po czym rozpoznać rodzaj błędu bazy?', ['Po SQLState', 'Po tekście komunikatu', 'Po długości opisu', 'Po godzinie wystąpienia'], 'Tekst zależy od języka i wersji bazy. Kod jest stały.'),
    16: Q('C', 'Jaki kod HTTP dla zajętego e-maila?', ['200 z napisem „błąd”', '404 Not Found', '409 Conflict', '503 Service Unavailable'], 'Prośba kłóci się z tym, co już jest w bazie. Część zespołów wybiera 422 albo 400; ważne, żeby zawsze tak samo.'),
    17: Q('B', 'Baza chwilowo nie działa. Jaki kod HTTP?', ['400 Bad Request, bo prośba się nie udała', '503 Service Unavailable', '404 Not Found, bo nie ma danych', '201 Created'], '503 mówi: spróbuj później. Możesz dodać nagłówek Retry-After.'),
    18: Q('D', 'Literówka w SQL na produkcji. Co ma zobaczyć klient?', ['Tekst zapytania, żeby mógł je poprawić', 'Nazwę tabeli i numer linii', 'Pełny stos wywołań', 'Krótkie przeprosiny i numer błędu'], 'Szczegóły pomagają atakującemu, a klientowi nie. Numer pozwoli znaleźć wpis w logu.'),
    19: Q('A', 'Po co numer błędu w odpowiedzi?', ['Żeby obsługa znalazła właściwy wpis w logu', 'Żeby klient mógł policzyć swoje błędy', 'Żeby baza powtórzyła zapytanie', 'Żeby przeglądarka zapisała go w historii'], 'Ten sam numer jest w odpowiedzi i w logu. Bez niego szukasz po godzinie.'),
    20: Q('C', 'Każda z trzech warstw loguje błąd i rzuca go dalej. Co jest nie tak?', ['Wyjątek straci po drodze swój typ', 'Program działa trzy razy wolniej', 'Jeden błąd wygląda w logu jak trzy', 'Baza zapisze dane trzy razy'], 'Loguj raz: tam, gdzie wyjątek się kończy.'),
    21: Q('B', 'Zasada „zaloguj albo rzuć dalej”. Dlaczego nie oba?', ['Bo Java na to nie pozwala', 'Bo ktoś wyżej i tak go zaloguje', 'Bo log jest wolniejszy niż wyjątek', 'Bo rzucony wyjątek kasuje log'], 'Wyjątkiem jest granica systemu, np. gdy wyjątek zamieniasz na odpowiedź HTTP.'),
    22: Q('D', 'Co jest najgorsze w pustym catch?', ['Zajmuje dwie linie kodu', 'Spowalnia kompilację, bo blok trzeba przeczytać', 'Zmienia typ wyjątku', 'Program udaje sukces, a śladu nie ma'], 'Jeśli naprawdę można pominąć błąd, napisz w środku, dlaczego.'),
    23: Q('A', 'Kiedy usługa powinna łapać wyjątek z DAO?', ['Gdy umie coś zrobić: powtórzyć, podać zamiennik lub wynik', 'Zawsze, żeby kontroler go nie zobaczył', 'Nigdy, bo tylko DAO może mieć catch', 'Gdy metoda ma więcej niż dziesięć linii'], 'Inaczej niech leci. Po drodze cofnie transakcję.'),
    24: Q('C', 'Dlaczego własny wyjątek zwykle dziedziczy po RuntimeException?', ['Bo jest wtedy szybszy od sprawdzanego', 'Bo tylko taki może mieć przyczynę', 'Bo nie wymusza throws w każdej warstwie', 'Bo baza rozumie tylko takie wyjątki'], 'Działa też w lambdach, a Spring domyślnie cofa po nim transakcję.'),
    25: Q('B', 'Kontroler ma import java.sql.SQLException. O czym to świadczy?', ['Że kontroler jest dobrze przetestowany', 'Że szczegóły bazy wyciekły poza DAO', 'Że projekt używa transakcji', 'Że brakuje sterownika JDBC'], 'Zmiana bazy lub biblioteki dotknie wtedy także kontrolerów.'),
    26: Q('D', 'Spring: DuplicateKeyException. Skąd się bierze?', ['Rzuca go przeglądarka przy złym formularzu', 'To wyjątek z kolekcji Map', 'Powstaje przy dwóch klasach o tej samej nazwie', 'JdbcTemplate tak tłumaczy naruszenie UNIQUE'], 'Należy do rodziny DataAccessException. Nie musisz sprawdzać kodu 23505.'),
    27: Q('A', 'Hibernate w Springu przy UNIQUE zwykle da ci inny typ. Jaki?', ['DataIntegrityViolationException', 'NullPointerException', 'FileNotFoundException', 'ArithmeticException'], 'DuplicateKeyException jest jego podtypem, więc łapanie ogólniejszego obejmie oba.'),
    28: Q('C', 'save() w Spring Data nie rzuca, a wyjątek UNIQUE pojawia się dopiero przy końcu metody. Dlaczego?', ['Baza sprawdza UNIQUE raz na minutę', 'save() działa w osobnym wątku', 'Hibernate wysłał INSERT dopiero przy flush', 'Wyjątek był ukryty przez kontroler'], 'try wokół save() go nie złapie. Użyj saveAndFlush albo łap poza transakcją.'),
    29: Q('B', '@RestControllerAdvice. Do czego służy?', ['Do doradzania, jakich metod użyć', 'Do obsługi wyjątków ze wszystkich kontrolerów w jednym miejscu', 'Do sprawdzania haseł użytkowników przed wejściem do kontrolera', 'Do tworzenia dokumentacji API'], 'Metody z @ExceptionHandler zamieniają typ wyjątku na odpowiedź.'),
    30: Q('D', 'Co to jest ProblemDetail w Springu?', ['Lista zadań dla programisty', 'Raport z testów jednostkowych', 'Wpis w tabeli błędów, który baza dodaje sama', 'Standardowy JSON z opisem błędu (RFC 9457)'], 'Ma pola type, title, status, detail. Możesz dodać własne, np. code albo errorId.'),
    31: Q('A', 'Po co stały kod, np. "EMAIL_TAKEN", oprócz tekstu?', ['Program klienta reaguje na kod, a tekst można zmieniać', 'Kod jest krótszy, więc odpowiedź przychodzi szybciej', 'Tekst nie może być po polsku', 'Kod zastępuje status HTTP'], 'Porównywanie zdań psuje się przy każdej poprawce i tłumaczeniu.'),
    32: Q('C', 'Klient wysłał formularz z trzema błędami. Jak odpowiedzieć?', ['Pierwszym błędem, resztę pokazać po poprawce', 'Samą liczbą „3”', 'Wszystkimi trzema, z nazwami pól', 'Kodem 500 i numerem'], 'Klient poprawi wszystko za jednym razem.'),
    33: Q('B', 'UNIQUE w bazie jest, a formularz i tak sprawdza zajęty e-mail. Czy trzeba łapać 23505?', ['Nie, sprawdzenie przed zapisem wystarczy', 'Tak, ktoś może zająć go między sprawdzeniem a zapisem', 'Nie, bo UNIQUE działa tylko przy odczycie', 'Tak, ale tylko w testach, bo na produkcji nie ma powtórek'], 'Sprawdzenie daje miłą odpowiedź, a ograniczenie w bazie daje pewność.'),
    34: Q('D', 'Jak odróżnić, czy zajęty jest e-mail, czy login?', ['Po tekście w języku bazy', 'Po czasie, jaki zajął INSERT', 'Nie da się tego zrobić', 'Po nazwie złamanego ograniczenia'], 'Nazwij je sam: uq_email, uq_login. W PostgreSQL odczytasz nazwę z PSQLException.'),
    35: Q('A', 'Jakiego błędu NIE powtarzać automatycznie?', ['Złamanego CHECK', 'Zakleszczenia', 'Zerwanego połączenia przed zapisem', 'Przekroczonego czasu czekania na blokadę'], 'Te same złe dane znów zostaną odrzucone.'),
    36: Q('C', 'Zerwane połączenie w trakcie INSERT. Czemu ślepa powtórka jest groźna?', ['Bo baza blokuje adres klienta', 'Bo INSERT działa tylko raz dziennie', 'Bo pierwszy mógł się zapisać', 'Bo Java zgubi parametry'], 'Użyj klucza prośby z UNIQUE. Druga próba nie doda wtedy duplikatu.'),
    37: Q('B', 'Co robi bezpiecznik (circuit breaker)?', ['Wyłącza serwer po pierwszym błędzie', 'Po serii awarii przez chwilę odmawia od razu', 'Zamienia każdy błąd na sukces', 'Zwiększa liczbę połączeń w puli'], 'Klient nie czeka 30 s na coś, co i tak nie działa, a chora usługa ma czas wstać.'),
    38: Q('D', 'Czy zajęty e-mail powinien liczyć się do bezpiecznika?', ['Tak, bo to też wyjątek', 'Tak, ale za połowę', 'Nie, bo bezpiecznik liczy tylko sukcesy', 'Nie, usługa działała prawidłowo'], 'Inaczej kilku klientów z zajętym adresem wyłączy rejestrację dla wszystkich.'),
    39: Q('A', 'Ranking towarów nie działa. Co ze stroną sklepu?', ['Pokazać ją bez rankingu i zapisać ostrzeżenie', 'Zwrócić 500 dla całej strony', 'Pokazać ranking sprzed roku bez słowa', 'Zamknąć sklep do naprawy'], 'Dodatek nie powinien psuć zakupów. Ostrzeżenie w logu przypomni o naprawie.'),
    40: Q('C', 'Płatność się nie udała z powodu awarii. Czy też „pokazać bez niej”?', ['Tak, zawsze ukrywamy awarie', 'Tak, jeśli kwota jest mała', 'Nie, bez płatności zakup nie ma sensu', 'Nie, bo płatności nigdy nie zawodzą'], 'Zamiennik jest dobry tylko dla dodatków. Która część jest konieczna, mówi biznes.'),
    41: Q('B', 'Odpowiedź 200 z treścią {"error": "..."}. Co jest źle?', ['Nic, liczy się treść', 'Programy i monitoring uznają to za sukces', 'JSON nie może mieć pola error', 'Przeglądarka odrzuci taką odpowiedź'], 'Kody 4xx i 5xx są po to, by nie trzeba było czytać treści.'),
    42: Q('D', '4xx a 5xx. Jaka jest różnica?', ['4xx to błędy bazy danych, a 5xx to błędy w kodzie Javy', '4xx są ważniejsze', '5xx może wysłać tylko administrator', '4xx: popraw prośbę; 5xx: problem po stronie serwera'], 'Alarm ustaw na 5xx. Liczba 4xx mówi raczej o klientach i formularzach.'),
    43: Q('A', 'Który poziom logu dla „nie znaleziono towaru 77”?', ['INFO lub DEBUG', 'ERROR z całym stosem', 'FATAL', 'WARN i e-mail do zespołu'], 'To codzienność, np. stary link. ERROR zostaw dla spraw, którymi ktoś musi się zająć.'),
    44: Q('C', 'log.error("błąd: " + e.getMessage()). Czego brakuje?', ['Kropki na końcu', 'Nazwy pliku w tekście', 'Samego wyjątku jako argumentu', 'Drugiego log.error'], 'Pisz log.error("opis", e). Wtedy zobaczysz stos i wszystkie przyczyny.'),
    45: Q('B', 'W opisie wyjątku jest e-mail klienta. Czemu uważać z logiem?', ['Bo adres e-mail spowalnia zapis', 'Bo log to też miejsce na dane osobowe', 'Bo log nie przyjmuje znaku @', 'Bo adres może być za długi'], 'Log widzi wiele osób i leży długo. Zapisuj numer klienta albo ukryj część adresu.'),
    46: Q('D', 'Metoda DAO oddaje null, gdy baza nie działa. Co będzie dalej?', ['Baza powtórzy zapytanie', 'Klient dostanie 503', 'Kompilator wymusi sprawdzenie', 'NullPointerException daleko od przyczyny'], 'W logu zobaczysz skutek, a nie powód. Rzuć wyjątek od razu.'),
    47: Q('A', 'Optional.empty() z DAO powinien znaczyć:', ['Zapytanie się udało, ale wiersza nie ma', 'Baza nie odpowiedziała', 'Zapytanie miało błąd', 'Cokolwiek poszło nie tak'], 'Jedno znaczenie na jeden wynik. Awaria to wyjątek.'),
    48: Q('C', 'Kiedy wynik (sealed interface) jest lepszy od wyjątku?', ['Gdy trzeba szybko zatrzymać program', 'Gdy baza przestała odpowiadać i nie ma sensu czekać', 'Gdy odmowa jest częsta i wołający musi na nią zareagować', 'Gdy metoda nic nie zwraca'], 'Kompilator dopilnuje obsłużenia każdego przypadku. Pamiętaj jednak, że zwrócony wynik nie cofnie transakcji.'),
    49: Q('B', 'Rekrutacja: „gdzie łapiesz wyjątki?”', ['Wszędzie, każda metoda ma mieć try i catch', 'Tam, gdzie umiem zareagować, a resztę na brzegu', 'Nigdzie, bo Java sama je obsłuży', 'Tylko w testach'], 'Podaj przykłady: tłumaczenie w DAO, powtórka, jedna obsługa w @RestControllerAdvice.'),
    50: Q('D', 'catch (Throwable t) w usłudze. Czemu to za szeroko?', ['Throwable nie ma opisu', 'Nie złapie wyjątków z bazy, bo mają własną rodzinę', 'Kompilator tego zabrania', 'Złapie też OutOfMemoryError i błędy programisty'], 'Łap konkretny typ. Throwable ma sens w wąskich miejscach, np. przy rollback z ponownym rzuceniem.'),
    51: Q('A', 'Złapano InterruptedException i nic więcej. Co naprawić?', ['Zawołać Thread.currentThread().interrupt()', 'Dodać drugi Thread.sleep', 'Zamienić na System.exit', 'Złapać go jeszcze raz niżej'], 'Bez tego prośba o zakończenie wątku ginie i program długo się zamyka.'),
    52: Q('C', 'BatchUpdateException: co mówi getUpdateCounts()?', ['Ile sekund trwała cała porcja', 'Ile razy powtórzono porcję', 'Co stało się z poszczególnymi poleceniami', 'Ile kolumn ma tabela'], 'PostgreSQL przerywa całą porcję, inne bazy mogą iść dalej. Sprawdź to u siebie.'),
    53: Q('B', 'W logu jest tylko „Batch entry 0 … was aborted. Call getNextException”. Co zrobić?', ['Uruchomić program jeszcze raz', 'Wypisać też getNextException()', 'Zmniejszyć pamięć programu', 'Usunąć pierwszą pozycję z porcji na stałe'], 'SQLException ma dodatkową listę następnych wyjątków. Często dopiero tam jest prawdziwy powód.'),
    54: Q('D', 'Wyjątek z DAO ma opis „Nie udało się zapisać klienta 7”. Co jeszcze pomoże programiście?', ['Hasło do bazy w opisie', 'Zdjęcie ekranu klienta', 'Drugi wyjątek o tej samej treści', 'Przyczyna, czyli oryginalny SQLException'], 'Opis mówi, co robiliśmy, a przyczyna, czemu się nie udało. Potrzebne są oba.'),
    55: Q('A', 'Stos wywołań ma trzy sekcje „Caused by”. Gdzie zwykle jest prawdziwy powód?', ['W ostatniej', 'W pierwszej linii logu', 'W środkowej', 'W żadnej, trzeba zgadywać'], 'To wyjątek, od którego się zaczęło. Potem szukaj pierwszej linii z twojego pakietu.'),
    56: Q('C', 'Jedna klasa AppException z polem code czy osobna klasa na każdą sytuację?', ['Zawsze jedna, bo klasy zajmują miejsce', 'Zawsze osobna, najlepiej sto', 'Osobne dla tych, na które ktoś reaguje inaczej', 'Żadna, lepiej używać Exception'], 'Cztery albo pięć klas zwykle wystarczy. Resztę różnic opisze kod.'),
    57: Q('B', 'Usługa rzuca ResponseStatusException z kodem 404. Jaka jest wada?', ['404 to zły numer dla braku danych', 'Usługa zaczyna znać HTTP', 'Wyjątek nie cofa transakcji', 'Klient nie dostanie odpowiedzi'], 'Ta sama usługa może być wołana z konsoli albo z kolejki. Na HTTP zamień wyjątek w kontrolerze.'),
    58: Q('D', 'Nieznany wyjątek w obsłudze błędów. Jaka powinna być domyślna odpowiedź?', ['200, żeby nie straszyć', '404, bo czegoś zabrakło', 'Tekst z e.getMessage()', '500, ogólne zdanie i numer'], 'Nieznany opis może zawierać tajne dane. Szczegóły tylko do logu.'),
    59: Q('A', 'Atakujący wpisuje dziwne znaki i widzi „syntax error near …” z bazy. Co mu to daje?', ['Wskazówkę, że da się wstrzyknąć SQL', 'Dostęp do serwera poczty', 'Nic, to zwykły tekst', 'Hasło administratora'], 'Pokazujesz mu budowę zapytania. Użyj PreparedStatement i ogólnych komunikatów.'),
    60: Q('C', 'Logowanie: „nie ma takiego konta” i „złe hasło” jako dwa komunikaty. Czemu lepiej jeden?', ['Bo dwa zajmują więcej miejsca', 'Bo klient nie czyta komunikatów', 'Bo zdradzają, które adresy mają konto', 'Bo baza zwraca tylko jeden'], 'Napisz „zły e-mail lub hasło”. Dokładny powód zostaw w logu, bez hasła.'),
    61: Q('B', 'Wyjątek w wątku uruchomionym przez executor.submit(). Gdzie się pojawi?', ['Zatrzyma cały program', 'Dopiero przy future.get()', 'W kontrolerze jako 500', 'W logu bazy'], 'Jeśli nikt nie woła get(), błąd ginie. Złap go i zaloguj w samym zadaniu.'),
    62: Q('D', 'Zadanie nocne rzuca wyjątek. Kto dostanie odpowiedź 500?', ['Pierwszy klient rano', 'Baza danych', 'Przeglądarka programisty', 'Nikt, dlatego potrzebny jest log i alarm'], 'Tu brzegiem programu jest samo zadanie. Obsługa błędów musi być w nim.'),
    63: Q('A', 'Jeden zły wiersz w imporcie. Dobra reakcja?', ['Zapisać numer i powód, a potem iść dalej', 'Zatrzymać import bez słowa', 'Udać, że wiersza nie było', 'Zamienić złe wartości na zera'], 'Na końcu pokaż raport: ile się udało i które wiersze poprawić.'),
    64: Q('C', 'Ten sam wyjątek leci 5000 razy na minutę. Co poza naprawą warto mieć?', ['Większy plik logu', 'Dłuższy tekst wyjątku', 'Licznik i alarm zamiast czytania logu', 'Drugi catch w tym samym miejscu'], 'Liczba na wykresie pokaże początek problemu. Log powie, na czym polega.'),
    65: Q('B', 'Metoda deklaruje throws Exception. Czemu to mało pomocne?', ['Bo Exception nie jest klasą', 'Bo wołający nie wie, czego się spodziewać', 'Bo metoda nie może wtedy zwracać wyniku', 'Bo throws działa tylko z SQLException'], 'Podaj konkretny typ albo użyj własnego wyjątku niesprawdzanego.'),
    66: Q('D', 'Komu ufać przy wyborze kodu: SQLState czy getErrorCode()?', ['getErrorCode, bo jest liczbą', 'Żadnemu, tylko tekstowi', 'Oba muszą być zawsze równe', 'SQLState, bo jest wspólniejszy dla wielu baz'], 'getErrorCode zależy od producenta. W MySQL bywa jednak potrzebny do dokładnego rozróżnienia.'),
    67: Q('A', 'Test na H2 oczekuje kodu 23513 dla CHECK, a PostgreSQL daje 23514. Jak uniknąć kłopotu?', ['Testować tłumaczenie na tej samej bazie co na produkcji', 'Wyłączyć ograniczenia CHECK w obu bazach na czas testów', 'Sprawdzać tylko długość kodu', 'Używać H2 także na produkcji'], 'Pomaga Testcontainers. Można też patrzeć na klasę 23, wspólną dla obu.'),
    68: Q('C', 'DAO tłumaczy brak tabeli (42P01) na NotFoundException. Co tu jest źle?', ['Nic, tabeli przecież nie znaleziono', 'NotFoundException wymaga numeru', 'Klient zobaczy 404, choć to błąd wdrożenia', 'Kod 42P01 oznacza zajęty klucz'], 'Brak tabeli to awaria. Powinien pójść alarm, np. o niewykonanej migracji.'),
    69: Q('B', 'Po błędzie w PostgreSQL usługa łapie wyjątek i robi następne zapytanie w tej samej transakcji. Co dostanie?', ['Poprawny wynik', 'Błąd 25P02: transakcja jest przerwana', 'Pusty wynik', 'Nową transakcję'], 'Najpierw rollback. Alternatywą jest savepoint przed ryzykownym krokiem.'),
    70: Q('D', 'W @Transactional złapałeś wyjątek z DAO Springa i zwracasz wynik „zajęty”. Co może się stać przy końcu?', ['Nic, wyjątek już nie istnieje', 'Wynik zamieni się w null', 'Metoda uruchomi się ponownie, aż wynik będzie inny', 'UnexpectedRollbackException, jeśli DAO też było @Transactional'], 'Wewnętrzna metoda oznaczyła wspólną transakcję do cofnięcia. Łap poza transakcją.'),
    71: Q('A', 'Walidacja w kontrolerze, usłudze i bazie. Czy to nie za dużo?', ['Każda ma inny cel: wygoda, reguły, ostatnia ochrona', 'Tak, wystarczy tylko kontroler', 'Tak, wystarczy tylko przeglądarka', 'Nie, bo muszą się powtarzać trzy razy co do słowa'], 'Do bazy piszą też skrypty i zadania w tle, które omijają kontroler.'),
    72: Q('C', 'e.printStackTrace() w serwerze. Czym zastąpić?', ['System.out.println("błąd")', 'Pustym blokiem catch', 'log.error("co robiłem", e)', 'e.toString() bez zapisu'], 'Logger doda czas, wątek i poziom, a wpis trafi tam, gdzie zespół go szuka.'),
    73: Q('B', 'Opis wyjątku: „Błąd”. Jak go poprawić?', ['„BŁĄD!!!”', '„Nie udało się zapisać zamówienia 15 klienta 7”', '„Wystąpił nieznany problem”', '„Skontaktuj się z administratorem”'], 'Podaj czynność i numery. To często wystarcza do znalezienia przypadku.'),
    74: Q('D', 'Czy opis z NotFoundException można pokazać klientowi?', ['Nie, nigdy żadnego opisu', 'Tak, a także opis z SQLException, bo jest dokładniejszy', 'Tylko po angielsku', 'Tak, bo sami go napisaliśmy z myślą o kliencie'], 'Pokazuj tylko teksty z własnych odmów. Obcych nie przepuszczaj.'),
    75: Q('A', 'Klient pyta o cudze zamówienie numer 8. Czemu często odpowiada się 404, a nie 403?', ['Żeby nie zdradzać, że zamówienie istnieje', 'Bo 403 nie działa w przeglądarce', 'Bo 404 jest szybsze', 'Bo baza nie zna właściciela'], 'Zapytanie z WHERE id = ? AND klient = ? daje to samo dla braku i cudzego wiersza.'),
    76: Q('C', 'Timeout: metoda czeka 60 s, a klient zrezygnował po 10. Co ustawić?', ['Dłuższy czas po stronie serwera', 'Brak limitu, żeby zawsze się udało', 'Limity krótsze niż cierpliwość klienta', 'Dwa limity po 60 s'], 'Zapytanie, na którego wynik nikt nie czeka, tylko zajmuje połączenie.'),
    77: Q('B', 'Wielokrotny catch: catch (NotFoundException | ConflictException e). Kiedy go użyć?', ['Gdy jeden typ dziedziczy po drugim', 'Gdy reakcja na oba jest taka sama', 'Gdy chcesz złapać oba naraz', 'Gdy żaden nie jest potrzebny'], 'Typów z jednej linii dziedziczenia kompilator w ten sposób nie przyjmie.'),
    78: Q('D', 'Co powie kompilator: catch (Exception e) przed catch (SQLException e)?', ['Nic, kolejność jest dowolna', 'Zamieni je miejscami', 'Wykona oba bloki', 'Że drugi blok jest nieosiągalny'], 'SQLException to też Exception, więc pierwszy blok zabrałby wszystko.'),
    79: Q('A', 'Wyjątek rzucony w bloku catch. Czy złapie go catch niżej w tym samym try?', ['Nie, poleci wyżej', 'Tak, jeśli typ pasuje', 'Tak, zawsze', 'Nie, bo zostanie pominięty'], 'Bloki catch należą do ciała try, a nie do siebie nawzajem. finally i tak się wykona.'),
    80: Q('C', 'Które miejsce jest „brzegiem” programu?', ['Klasa z wyjątkami', 'Każda metoda private, której nikt inny nie wywoła', 'Kontroler, zadanie nocne, odbiorca kolejki, main', 'Tabela w bazie'], 'Tam wyjątek nie ma już dokąd lecieć, więc trzeba go zapisać i odpowiedzieć.'),
    81: Q('B', 'Wiadomość z kolejki zawsze powoduje wyjątek i wraca w kółko. Jak to przerwać?', ['Wyłączyć logowanie', 'Po kilku próbach odłożyć ją do kolejki błędów', 'Przetwarzać ją szybciej', 'Zwiększyć limit prób do miliona'], 'To dead letter queue. Zła wiadomość nie blokuje wtedy dobrych.'),
    82: Q('D', 'Usługa łapie awarię i oddaje stare dane z pamięci. O czym pamiętać?', ['O usunięciu bazy', 'O zmianie kodu na 404', 'O ukryciu tego przed zespołem', 'O zaznaczeniu, że dane mogą być nieaktualne'], 'Nadaje się do listy towarów, ale nie do salda konta.'),
    83: Q('A', 'Dlaczego test powinien sprawdzać także 500?', ['Żeby mieć pewność, że odpowiedź nie zdradza szczegółów', 'Bo bez takiego testu kontroler się nie skompiluje', 'Bo 500 to sukces testu', 'Żeby baza przyzwyczaiła się do błędów'], 'Podstaw usługę, która rzuca wyjątek z „tajnym” tekstem, i szukaj go w odpowiedzi.'),
    84: Q('C', 'assertThrows(RuntimeException.class, …) przechodzi, choć usługa rzuca NullPointerException. Co poprawić?', ['Nic, wyjątek to wyjątek', 'Usunąć test', 'Oczekiwać konkretnego typu i sprawdzić kod', 'Dodać drugi assertThrows'], 'NullPointerException też jest RuntimeException, więc test chwali błąd programisty.'),
    85: Q('B', 'Kod zamienia każdy wyjątek na ConflictException. Co zgubi?', ['Transakcję w bazie', 'Różnicę między odmową a awarią', 'Połączenie z siecią', 'Nazwę klasy usługi'], 'Przy zepsutej bazie klienci zobaczą „e-mail zajęty”, a alarm się nie włączy.'),
    86: Q('D', 'Kod 57014 w PostgreSQL: zapytanie przerwane przez statement_timeout. Do której grupy?', ['Złe dane klienta', 'Brak wiersza', 'Zajęty klucz', 'Awaria chwilowa lub za wolne zapytanie'], 'Jedna powtórka może pomóc, ale gdy to się powtarza, popraw zapytanie albo indeks.'),
    87: Q('A', 'Czy powtarzać próbę w DAO, usłudze i kontrolerze, po 3 razy każda?', ['Nie, zrobi się z tego nawet 27 prób', 'Tak, będzie pewniej', 'Tak, ale tylko dla odczytów', 'Nie, bo powtórki działają tylko raz'], 'Wybierz jedno miejsce. Przy awarii nadmiar prób dobija chorą bazę.'),
    88: Q('C', 'Co znaczy „fail fast”?', ['Program ma często się psuć', 'Każdy błąd kończy program', 'Zgłoś zły stan od razu, blisko przyczyny', 'Szybciej wysyłaj odpowiedzi 500'], 'Np. brak hasła do bazy zgłoś przy starcie, a nie przy pierwszym kliencie.'),
    89: Q('B', 'Własny wyjątek ma pole clientId. Po co, skoro numer jest w opisie?', ['Bo opis nie może mieć cyfr', 'Bo program może go użyć bez wycinania z tekstu', 'Bo pole jest szyfrowane', 'Bo baza czyta pola wyjątków'], 'Przyda się w logach strukturalnych i w odpowiedzi JSON.'),
    90: Q('D', 'Zespół ma 60 klas wyjątków, a kontroler reaguje na 4 sposoby. Co zrobić?', ['Dopisać 56 reakcji', 'Usunąć obsługę błędów', 'Zostawić, bo więcej klas zawsze znaczy lepszy opis', 'Połączyć je w kilka grup, a szczegół zostawić w kodzie'], 'Klasa powinna odpowiadać na pytanie „co mam zrobić?”, a nie „w którym pliku?”.'),
    91: Q('A', 'Metoda usuwa klienta, a wiersza nie było. Wyjątek czy nie?', ['Zależy od umowy; ważne, żeby zawsze tak samo', 'Zawsze 500', 'Zawsze trzeba dodać klienta i usunąć', 'Nigdy nie wolno sprawdzać'], 'DELETE powtórzony przez sieć może po cichu dać 204. Gdy klient klika nieistniejący wiersz, 404 bywa lepsze.'),
    92: Q('C', 'Czy klasa błędu 08 (połączenie) przy starcie programu powinna go zatrzymać?', ['Nigdy, program może działać bez bazy zawsze', 'Tak, a dane trzeba usunąć', 'Zwykle tak, po kilku próbach', 'Nie, bo błąd zniknie sam bez prób'], 'W kontenerach baza może wstać później, stąd próby. Potem lepiej się zatrzymać i zgłosić powód.'),
    93: Q('B', 'Co powinno znaleźć się w testach tłumaczenia błędów?', ['Tylko przypadek bez błędu', 'UNIQUE, zerwane połączenie i nieznany kod', 'Kolory komunikatów', 'Nazwy zmiennych w DAO'], 'Nieznany kod jest ważny: ma dać awarię, a nie przypadkową odmowę.'),
    94: Q('D', 'Usługa rzuca NotFoundException w środku transakcji z samym odczytem. Czy rollback szkodzi?', ['Tak, usunie wczytane dane', 'Tak, bo zapisze błąd w bazie', 'Tak, zablokuje tabelę', 'Nie, nie ma czego cofać'], 'Transakcja po prostu się kończy i połączenie wraca do puli.'),
    95: Q('A', 'Który opis dla klienta jest najlepszy?', ['„Ten e-mail ma już konto. Zaloguj się lub użyj innego.”', '„ERROR: duplicate key value violates uq_email”', '„Operacja zakończona niepowodzeniem (kod 23505)”', '„Nieprawidłowe dane”'], 'Mówi, co się stało i co można zrobić dalej, bez słów z bazy.'),
    96: Q('C', 'Usługa wołana w pętli dla 100 klientów rzuca przy 40. Reszta czeka. Jak to zorganizować?', ['Usunąć 40. klienta', 'Uruchomić pętlę od końca', 'Złapać błąd na klienta, zapisać i iść dalej', 'Połknąć wszystkie błędy bez śladu'], 'Tu jedna próba to jeden brzeg. Na końcu oddaj listę nieudanych.'),
    97: Q('B', 'Dlaczego nie warto sterować zwykłą logiką przez wyjątki, np. pętlą aż do wyjątku?', ['Bo wyjątek działa tylko raz w programie', 'Bo trudniej to czytać, a tworzenie stosu kosztuje', 'Bo kompilator to usuwa', 'Bo baza odrzuca takie programy'], 'Do codziennych sytuacji użyj Optional, boolean albo wyniku.'),
    98: Q('D', 'Lista kontrolna metody DAO. Co na niej jest?', ['Wypisanie błędu na konsolę i return null', 'Dwa bloki finally z return', 'throws Exception w nagłówku, żeby niczego nie pominąć w opisie', 'Tłumaczenie po SQLState, przyczyna i rozróżnienie braku od awarii'], 'Trzy krótkie punkty, a oszczędzają długiego szukania.'),
    99: Q('A', 'Która droga błędu jest prawidłowa?', ['DAO tłumaczy, usługa przepuszcza, brzeg loguje i odpowiada', 'DAO loguje i oddaje null, usługa zgaduje, brzeg milczy', 'DAO odpowiada klientowi, a usługa loguje', 'Każda warstwa łapie, loguje i rzuca nowy wyjątek bez przyczyny'], 'Każda warstwa robi jedną rzecz, więc nic się nie powtarza i nic nie ginie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Dobry program łapie każdy wyjątek od razu tam, gdzie powstał', 'Klient powinien dostać możliwie dokładny opis z bazy', 'Klient dostaje proste zdanie, log pełny opis, a łączy je numer', 'Wyjątki trzeba zamieniać na null, żeby program się nie zatrzymał'], 'Reszta wynika z tego: tłumaczenie w DAO i jedna obsługa na brzegu.'),
  },
  grafiki: [
    { plik: 'q-kody', pytania: [9, 15, 35, 86], svg: ['tabele', { title: 'Pierwsze dwa znaki SQLState',
      alt: 'Klasa 08 i 40 to sprawy chwilowe, które można powtórzyć. 22 i 23 to złe dane. 42 to błąd w zapytaniu.',
      tables: [{ name: 'klasa błędu', cols: ['kod', 'co znaczy', 'co zrobić'], rows: [['08…', 'brak połączenia', 'spróbować później'], ['40…', 'konflikt transakcji', 'powtórzyć całość'], ['22…', 'zła wartość', 'odmowa: 400'], ['23…', 'złamane ograniczenie', 'odmowa: 400 lub 409'], ['42…', 'zły SQL, brak tabeli', 'poprawić kod: 500']], cell: { '0,2': 'host', '1,2': 'host', '2,2': 'ok', '3,2': 'ok', '4,2': 'no' } }], note: 'Czytaj kod, a nie tekst komunikatu.' }] },
    { plik: 'q-brak', pytania: [5, 6, 46, 47], svg: ['tabele', { title: 'Brak wiersza a awaria',
      alt: 'Pusty Optional znaczy, że zapytanie się udało, ale wiersza nie ma. Awaria musi być wyjątkiem. Mieszanie obu okłamuje klienta.',
      tables: [{ name: 'dao.find(7)', cols: ['co się stało', 'dobrze', 'źle'], rows: [['jest wiersz', 'Optional z klientem', 'klient'], ['nie ma wiersza', 'Optional.empty()', 'null'], ['baza nie działa', 'wyjątek', 'null: „nie ma konta”']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '2,2': 'no' } }], note: 'Trzy sytuacje, trzy różne wyniki.' }] },
    { plik: 'q-log', pytania: [20, 21, 44, 54], svg: ['tabele', { title: 'Jeden błąd w logu',
      alt: 'Gdy każda warstwa loguje, jeden błąd daje trzy wpisy. Gdy loguje tylko brzeg i podaje wyjątek, jest jeden wpis z pełną przyczyną.',
      tables: [{ name: 'co zobaczy programista', cols: ['warstwa', 'loguje każda', 'loguje brzeg'], rows: [['DAO', 'ERROR', '—'], ['usługa', 'ERROR', '—'], ['kontroler', 'ERROR', 'ERROR + przyczyna'], ['razem', '3 wpisy', '1 wpis']], cell: { '3,1': 'no', '3,2': 'ok' } }], note: 'Zaloguj albo rzuć dalej, nie oba.' }] },
    { plik: 'q-http', pytania: [16, 17, 41, 42], svg: ['tabele', { title: 'Wyjątek → odpowiedź HTTP',
      alt: 'Złe dane to 400, brak to 404, konflikt to 409, baza niedostępna to 503, a nieznany błąd to 500.',
      tables: [{ name: 'jedna obsługa błędów', cols: ['wyjątek', 'kod', 'klient może'], rows: [['InvalidException', '400', 'poprawić dane'], ['NotFoundException', '404', 'sprawdzić numer'], ['ConflictException', '409', 'wybrać inną wartość'], ['UnavailableException', '503', 'spróbować później'], ['każdy inny', '500', 'podać numer błędu']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'no' } }], note: '4xx: popraw prośbę. 5xx: naprawiamy my.' }] },
    { plik: 'q-bezp', pytania: [37, 38, 87], svg: ['przeplyw', { title: 'Bezpiecznik',
      alt: 'Zamknięty przepuszcza prośby. Po serii awarii otwiera się i odmawia od razu. Po chwili wpuszcza jedną próbę.',
      steps: [{ code: 'zamknięty', lines: ['prośby idą', 'do bazy'], tone: 'ok' }, { code: 'otwarty', lines: ['3 awarie z rzędu:', 'odmowa od razu'], tone: 'no' }, { code: 'próba', lines: ['po chwili jedna', 'prośba na test'], tone: 'host' }], note: 'Udana próba zamyka go z powrotem. Odmów klientowi nie licz.' }] },
  ],
};
