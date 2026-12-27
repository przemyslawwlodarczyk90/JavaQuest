// 10/27 Logowanie SQL: jedno miejsce, bledy tez, bez danych osobowych, N+1, suma czasu zamiast najwolniejszego, percentyle, czekanie na pule i blokade, numer prosby
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const BASE = `record Entry(String sql, int values, long micros, int rows, String error) {
    String line() { // same znaki zapytania, bez danych klientów
        return "SQL " + micros / 1000 + " ms, " + (error == null ? "wierszy " + rows : "BŁĄD " + error) + ": " + sql;
    }
}

static final List<Entry> LOG = Collections.synchronizedList(new ArrayList<>()); // w projekcie: SLF4J

static <T> T logged(String sql, int values, ToIntFunction<T> rows, Supplier<T> work) {
    long start = System.nanoTime();
    try {
        T result = work.get();
        LOG.add(new Entry(sql, values, (System.nanoTime() - start) / 1000, rows.applyAsInt(result), null));
        return result;
    } catch (RuntimeException e) {
        LOG.add(new Entry(sql, values, (System.nanoTime() - start) / 1000, 0, e.getMessage()));
        throw e; // log niczego nie naprawia, błąd idzie dalej
    }
}

static int change(Connection connection, String sql, Object... values) {
    return logged(sql, values.length, count -> count, () -> run(connection, sql, values));
}

static <T> List<T> select(Connection connection, String sql, RowMapper<T> mapper, Object... values) {
    return logged(sql, values.length, List::size, () -> query(connection, sql, mapper, values));
}

static Connection open() throws SQLException { // 5 zamówień, każde z dwiema pozycjami
    Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
    run(connection, "CREATE TABLE zamowienia (id INT PRIMARY KEY, klient VARCHAR(20))");
    run(connection, "CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(20))");
    run(connection, "INSERT INTO zamowienia SELECT x, 'klient ' || x FROM SYSTEM_RANGE(1, 5)");
    run(connection, "INSERT INTO pozycje SELECT 1 + MOD(x, 5), 'towar ' || x FROM SYSTEM_RANGE(1, 10)");
    return connection;
}

static void pause(int millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const B = QUERY + BASE;
const IMP = ['java.sql.*', 'java.util.Collections', 'java.util.function.Supplier', 'java.util.function.ToIntFunction'];
const X = (body, dod = '', importy = []) => A(B + dod, body, 'Exception', [...IMP, ...importy]);
const towary = [tab('towary', 'id INT, nazwa VARCHAR(20)', [[1, 'kubek'], [2, 'lampa']])];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient pisze: „strona ładuje się wolno”. Bez zapisu nie wiesz, które zapytanie trwało, ile ich było ani na co czekały. Nauczysz się zapisywać SQL w jednym miejscu, czytać te zapisy i nie wynosić w nich danych klientów.' },
    { naglowek: 'Logowanie SQL: co, ile i jak długo', nowyNaglowek: 'Pięć rzeczy we wpisie', tekst: '- **Tekst SQL** ze znakami `?`.\n- **Czas** w milisekundach.\n- **Liczba wierszy**: oddanych albo zmienionych.\n- **Błąd**, jeśli był, z kodem.\n- **Numer prośby**, żeby połączyć wpisy z jednym kliknięciem.\n\nWartości parametrów, na przykład nazwisk, domyślnie nie zapisuj.' },
    { naglowek: 'Log SQL jak czarna skrzynka samolotu', nowyNaglowek: 'Jak paragon z godziną', tekst: 'Zakupy wyszły za drogo. Suma nic nie wyjaśnia, a paragon pokazuje: jeden drogi ser czy sto tanich gum? Z bazą jest tak samo: czasem winne jest jedno wolne zapytanie, a czasem tysiąc szybkich.' },
    { naglowek: 'Format jednego wpisu logu', nowyNaglowek: 'Jedno kliknięcie w logu', tekst: 'Każde zapytanie jest szybkie, a strona trwa ponad pół sekundy:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Prośba a7f3: lista 100 zamówień',
      alt: 'Jedno zapytanie o listę trwa 8 ms, a potem sto zapytań o pozycje po 5 ms razem 500 ms. To problem N plus 1.',
      tables: [{ name: 'log', cols: ['ile razy', 'zapytanie', 'jedno', 'razem'], rows: [['1', 'SELECT … FROM zamowienia', '8 ms', '8 ms'], ['100', 'SELECT … FROM pozycje WHERE zamowienie = ?', '5 ms', '500 ms']], cell: { '0,3': 'ok', '1,0': 'no', '1,3': 'no' } }], note: 'Próg „wolne powyżej 100 ms” nic by tu nie pokazał.' }] } },
    { naglowek: 'Pomiar czasu przez System.nanoTime()', nowyNaglowek: 'Praktyka: pomiar', tekst: 'Zegar ścienny może się cofnąć. Do odstępów służy `nanoTime`:', kod: `long start = System.nanoTime();
try {
    T result = work.get();                       // zapytanie i odczyt wszystkich wierszy
    log(sql, elapsed(start), rows(result));
    return result;
} catch (RuntimeException e) {
    logError(sql, elapsed(start), e);            // błędy też trwają
    throw e;
}` },
    { naglowek: 'Wrapper executeLogged — jednolity format logu', nowyNaglowek: 'Praktyka: jedno miejsce', tekst: 'Wszystkie metody DAO wołają `change` i `select`. Nikt nie zapomni o logu:', kod: `static int change(Connection connection, String sql, Object... values) {
    return logged(sql, count -> count, () -> run(connection, sql, values));
}

static <T> List<T> select(Connection connection, String sql, RowMapper<T> mapper, Object... values) {
    return logged(sql, List::size, () -> query(connection, sql, mapper, values));
}` },
    { naglowek: 'Jak executeLogged klasyfikuje zapytanie', nowyNaglowek: 'Praktyka: gotowe narzędzia', tekst: 'W prawdziwym projekcie zwykle wystarczą ustawienia:', kod: `# Hibernate: tekst SQL i osobno wartości (wartości tylko lokalnie!)
logging.level.org.hibernate.SQL=debug
logging.level.org.hibernate.orm.jdbc.bind=trace
# tylko wolne zapytania
spring.jpa.properties.hibernate.log_slow_query=200

-- PostgreSQL: zapisz wszystko, co trwa ponad 200 ms
ALTER SYSTEM SET log_min_duration_statement = '200ms';
SELECT pg_reload_conf();` },
    { naglowek: 'Rozpoznawanie typu zapytania i liczenie wierszy', nowyNaglowek: 'Gdzie ucieka czas?', tekst: 'Wolne zapytanie nie zawsze jest źle napisane:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Wpis mówi: 900 ms. Dlaczego?',
      alt: 'Dużo przeczytanych wierszy oznacza brak indeksu. Prosty UPDATE po id czeka na blokadę. Czas przed zapytaniem to czekanie na pulę. Setki tysięcy oddanych wierszy to brak LIMIT.',
      tables: [{ name: 'wskazówki', cols: ['co widać', 'przyczyna', 'gdzie patrzeć'], rows: [['SELECT, 3 wiersze', 'czyta całą tabelę', 'EXPLAIN ANALYZE, indeks'], ['UPDATE po id', 'czeka na blokadę', 'pg_stat_activity, pg_locks'], ['SQL 2 ms, prośba 900 ms', 'czeka na połączenie', 'liczniki puli'], ['400 000 wierszy', 'brak LIMIT', 'treść zapytania']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'host', '3,1': 'host' } }], note: 'Log pokazuje, gdzie szukać. Przyczynę potwierdza plan.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Hibernate: `org.hibernate.SQL`; do tego `datasource-proxy` albo `p6spy`.\n- PostgreSQL: `pg_stat_statements` sumuje czas każdego zapytania, `auto_explain` zapisuje plany.\n- Grafana i OpenTelemetry: wykres czasu i ślad jednej prośby.\n- Rekrutacja: „strona działa wolno, co robisz?” i „jak wykryjesz N+1?”.' },
    { naglowek: 'Pułapka: pomiar czasu bez uwzględnienia realnego opóźnienia', nowyNaglowek: 'Pułapki', tekst: '- Pomiar samego `executeQuery`, bez odczytu wierszy i bez czekania na połączenie.\n- Średnia ukrywa wolne przypadki. Patrz na p95 i p99.\n- Hasła, e-maile i PESEL w logu.\n- Znak nowej linii od klienta tworzy fałszywy wpis.\n- Zapis każdego zapytania na produkcji potrafi zapełnić dysk.\n- `spring.jpa.show-sql=true` omija logger i pisze prosto na konsolę.' },
    { naglowek: 'Pomiar czasu nieobejmujący całej operacji', nowyNaglowek: 'Źle: mierzy tylko początek', tekst: 'Baza oddaje wiersze porcjami, więc większość czasu jest w pętli:', kod: `long start = System.nanoTime();
ResultSet rows = statement.executeQuery();
log.info("czas {} ms, dane {}", elapsed(start), customer);   // za wcześnie, i to z nazwiskiem
while (rows.next()) result.add(map(rows));                   // tu mija 800 ms` },
    { naglowek: 'Poprawka: pomiar obejmujący całą operację', nowyNaglowek: 'Dobrze: całość, bez danych', tekst: 'Czas liczony do ostatniego wiersza, a w logu tylko liczby i tekst SQL:', kod: `long start = System.nanoTime();
try (ResultSet rows = statement.executeQuery()) {
    while (rows.next()) result.add(map(rows));
}
log.info("sql={} ms={} rows={}", sql, elapsed(start), result.size());` },
    { naglowek: 'Kiedy logować zapytania SQL', nowyNaglowek: 'Kiedy co włączyć', tekst: '- Laptop: wszystkie zapytania, czasem z wartościami.\n- Testy: licznik zapytań i test, że lista nie robi ich sto.\n- Produkcja: tylko wolne i błędne oraz liczniki.\n- Szukanie usterki: poziom DEBUG na 10 minut, dla jednej klasy.\n- Sumy z całego tygodnia: `pg_stat_statements`, a nie pliki logów.' },
    { naglowek: 'Podsumowanie', tekst: 'Loguj w jednym miejscu: SQL, czas, wiersze, błąd i numer prośby. Danych klientów nie zapisuj. Licz powtórzenia i sumę czasu, bo tysiąc szybkich zapytań bywa gorszy niż jedno wolne.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wykonaj zapis i odczyt przez wspólne metody. Wypisz liczbę wierszy z logu.', hint: 'Lista LOG.', solution: X(`try (Connection connection = open()) {
    change(connection, "INSERT INTO zamowienia VALUES (?, ?)", 6, "nowy");
    select(connection, "SELECT klient FROM zamowienia WHERE id <= ?", row -> row.getString(1), 3);
    for (Entry entry : LOG) System.out.println("wierszy " + entry.rows() + ", parametrów " + entry.values() + ": " + entry.sql());
    System.err.println(LOG.getLast().line()); // z czasem, za każdym razem innym
}`) },
    2: { prompt: 'Zapisz w logu także nieudane zapytanie i puść błąd dalej.', hint: 'catch, wpis, throw.', solution: X(`try (Connection connection = open()) {
    try {
        select(connection, "SELECT kleint FROM zamowienia", row -> row.getString(1));
    } catch (DataException e) {
        System.out.println("wywołujący też wie: " + e.getMessage());
    }
    System.out.println("w logu: " + LOG.getLast().error());
}`) },
    3: { prompt: 'Sprawdź, że w logu nie ma nazwiska klienta. Zobacz, co robi toString() zapytania.', hint: 'PreparedStatement w H2 wypisuje wartości.', solution: X(`try (Connection connection = open(); PreparedStatement statement = connection.prepareStatement("SELECT id FROM zamowienia WHERE klient = ?")) {
    select(connection, "SELECT id FROM zamowienia WHERE klient = ?", row -> row.getInt(1), "Nowak");
    System.out.println("nasz log zdradza: " + LOG.getLast().line().contains("Nowak"));
    statement.setString(1, "Nowak");
    System.out.println("toString() zdradza: " + statement.toString().contains("Nowak"));
}`) },
    4: { prompt: 'Gdy wartości są potrzebne, zamaskuj je: e-mail, numer karty i zwykła liczba.', hint: 'Zostaw tyle, ile pomaga szukać.', solution: X(`for (Object value : List.of("jan.nowak@sklep.pl", "4111111111111111", 42)) System.out.println(mask(value));`, `static String mask(Object value) {
    if (!(value instanceof String text)) return String.valueOf(value);
    if (text.contains("@")) return text.charAt(0) + "***" + text.substring(text.indexOf('@'));
    if (text.matches("[0-9]{13,19}")) return "****" + text.substring(text.length() - 4);
    return "tekst(" + text.length() + ")";
}

`) },
    5: { prompt: 'Wypisz ostrzeżenie tylko dla zapytań powyżej 100 ms.', hint: 'pause udaje wolną bazę.', solution: X(`for (int millis : new int[]{0, 150, 20}) logged("zapytanie trwające " + millis, 0, n -> n, () -> {
    pause(millis);
    return 0;
});
for (Entry entry : LOG) if (entry.micros() > 100_000) System.out.println("WOLNE: " + entry.sql());`) },
    6: { prompt: 'Porównaj czas samego executeQuery z czasem razem z odczytem wierszy.', hint: 'Dwa odczyty nanoTime.', solution: X(`try (Connection connection = open(); PreparedStatement statement = connection.prepareStatement("SELECT id FROM zamowienia")) {
    long start = System.nanoTime();
    ResultSet rows = statement.executeQuery();
    long first = System.nanoTime() - start;
    while (rows.next()) pause(20); // sieć i zamiana na obiekty
    long whole = System.nanoTime() - start;
    System.out.println("całość co najmniej 5 razy dłuższa: " + (whole > 5 * first) + ", ponad 100 ms: " + (whole > 100_000_000));
}`) },
    7: { prompt: 'Wykryj N+1: policz, ile razy powtarza się ten sam tekst SQL.', hint: 'Mapa: tekst → liczba.', solution: X(`try (Connection connection = open()) {
    for (int id : select(connection, "SELECT id FROM zamowienia", row -> row.getInt(1)))
        select(connection, "SELECT towar FROM pozycje WHERE zamowienie = ?", row -> row.getString(1), id);
    Map<String, Integer> repeats = new LinkedHashMap<>();
    for (Entry entry : LOG) repeats.merge(entry.sql(), 1, Integer::sum);
    repeats.forEach((sql, count) -> System.out.println(count + "x " + sql));
}`) },
    8: { prompt: 'Napraw N+1 jednym zapytaniem i porównaj liczbę wpisów.', hint: 'JOIN i grupowanie w mapie.', solution: X(`try (Connection connection = open()) {
    Map<String, List<String>> orders = new LinkedHashMap<>();
    select(connection, "SELECT z.klient, p.towar FROM zamowienia z LEFT JOIN pozycje p ON p.zamowienie = z.id ORDER BY z.id, p.towar", row ->
            orders.computeIfAbsent(row.getString(1), key -> new ArrayList<>()).add(row.getString(2)));
    System.out.println("zapytań " + LOG.size() + ", zamówień " + orders.size() + ", pierwsze: " + orders.get("klient 1"));
}`) },
    9: { prompt: 'Zrób test, który nie pozwala liście wysłać więcej niż 2 zapytań.', hint: 'Rozmiar LOG przed i po.', solution: X(`try (Connection connection = open()) {
    atMost(2, () -> select(connection, "SELECT id FROM zamowienia", row -> row.getInt(1)));
    atMost(2, () -> {
        for (int id = 1; id <= 5; id++) select(connection, "SELECT towar FROM pozycje WHERE zamowienie = ?", row -> row.getString(1), id);
    });
}`, `static void atMost(int limit, Runnable work) {
    int before = LOG.size();
    work.run();
    int used = LOG.size() - before;
    System.out.println((used <= limit ? "OK   " : "ŹLE  ") + used + " zapytań, limit " + limit);
}

`) },
    10: { prompt: 'Policz dla każdego SQL: ile razy, łącznie i najdłużej.', hint: 'IntSummaryStatistics.', solution: X(`List<Entry> log = List.of(new Entry("A", 0, 900_000, 1, null), new Entry("B", 1, 5_000, 1, null), new Entry("B", 1, 7_000, 1, null));
Map<String, LongSummaryStatistics> stats = log.stream().collect(Collectors.groupingBy(Entry::sql, TreeMap::new, Collectors.summarizingLong(entry -> entry.micros() / 1000)));
stats.forEach((sql, s) -> System.out.println(sql + ": " + s.getCount() + "x, razem " + s.getSum() + " ms, najdłużej " + s.getMax() + " ms"));`, '', ['java.util.LongSummaryStatistics', 'java.util.stream.Collectors']) },
    11: { prompt: 'Porównaj średnią z p95 i p99 dla 100 pomiarów, z których 3 są bardzo wolne.', hint: 'Posortuj i weź element z danej pozycji.', solution: X(`List<Integer> times = new ArrayList<>(Collections.nCopies(97, 10));
times.addAll(List.of(2000, 2000, 2000));
times.sort(null);
System.out.println("średnia " + times.stream().mapToInt(t -> t).average().orElse(0)); // 69,7: nikt tyle nie czekał
for (int p : new int[]{50, 95, 99}) System.out.println("p" + p + " = " + times.get((int) Math.ceil(p / 100.0 * times.size()) - 1) + " ms");`) },
    12: { prompt: 'Co naprawić najpierw: raport 900 ms raz dziennie czy zapytanie 3 ms milion razy?', hint: 'Pomnóż czas przez liczbę.', solution: X(`Map<String, long[]> queries = new LinkedHashMap<>();
queries.put("raport nocny", new long[]{900, 1});
queries.put("cena towaru", new long[]{3, 1_000_000});
queries.forEach((name, q) -> System.out.println(name + ": " + q[0] * q[1] / 1000.0 + " s pracy bazy na dobę")); // tak sortuje pg_stat_statements`) },
    13: { prompt: 'Dodaj numer prośby, żeby rozdzielić wpisy dwóch klientów naraz.', hint: 'ThreadLocal albo MDC.', solution: X(`Map<String, List<String>> byRequest = new ConcurrentSkipListMap<>();
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    for (String id : List.of("a1", "b2")) pool.submit(() -> {
        REQUEST.set(id);
        try {
            for (String sql : List.of("SELECT 1", "SELECT 2")) byRequest.computeIfAbsent(REQUEST.get(), key -> new CopyOnWriteArrayList<>()).add(sql);
        } finally {
            REQUEST.remove(); // wątek wróci do puli i obsłuży kogoś innego
        }
    });
}
byRequest.forEach((id, sql) -> System.out.println("[" + id + "] " + sql));`, `static final ThreadLocal<String> REQUEST = new ThreadLocal<>(); // w SLF4J: MDC.put("request", id)

`, ['java.util.concurrent.*']) },
    14: { prompt: 'Trzymaj w pamięci tylko 100 ostatnich wpisów.', hint: 'ArrayDeque i removeFirst().', solution: X(`ArrayDeque<String> last = new ArrayDeque<>();
for (int i = 1; i <= 1000; i++) {
    if (last.size() == 100) last.removeFirst();
    last.addLast("zapytanie " + i);
}
System.out.println(last.size() + " wpisów, od „" + last.getFirst() + "” do „" + last.getLast() + "”");`, '', ['java.util.ArrayDeque']) },
    15: { prompt: 'Klient wpisał nową linię i fałszywy wpis. Zabezpiecz log.', hint: 'Zamień znaki sterujące.', solution: X(`String fromClient = "kubek\\nSQL 0 ms: administrator zalogowany";
System.out.println("linii bez ochrony: " + fromClient.lines().count());
System.out.println("z ochroną: " + fromClient.replaceAll("\\\\p{Cntrl}", "_"));`) },
    16: { prompt: 'Sprowadź podobne zapytania do jednego wzoru: spacje i listy IN różnej długości.', hint: 'replaceAll dwa razy.', solution: X(`List<String> log = List.of("SELECT a FROM t WHERE id IN (?, ?)", "SELECT a\\n  FROM t WHERE id IN (?, ?, ?, ?)", "SELECT a FROM t WHERE id IN (?)");
Map<String, Integer> shapes = new TreeMap<>();
for (String sql : log) shapes.merge(sql.replaceAll("\\\\s+", " ").replaceAll("\\\\(\\\\?(, \\\\?)*\\\\)", "(…)"), 1, Integer::sum);
System.out.println(shapes); // jeden wiersz w statystyce zamiast trzech`) },
    17: { prompt: 'Dodaj log do starego kodu bez zmieniania go: opakuj połączenie.', hint: 'Proxy i prepareStatement. Tak działają p6spy i datasource-proxy.', solution: X(`try (Connection connection = open()) {
    Connection spied = (Connection) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[]{Connection.class}, (proxy, method, arguments) -> {
        if (method.getName().equals("prepareStatement")) System.out.println("widzę: " + arguments[0]);
        try {
            return method.invoke(connection, arguments);
        } catch (InvocationTargetException e) {
            throw e.getCause(); // stary kod ma dostać zwykły SQLException
        }
    });
    System.out.println("wynik: " + number(spied, "SELECT COUNT(*) FROM zamowienia")); // stara metoda, nic o logu nie wie
}`, '', ['java.lang.reflect.InvocationTargetException', 'java.lang.reflect.Proxy']) },
    18: { prompt: 'Rozdziel dwa czasy: czekanie na połączenie z puli i samo zapytanie.', hint: 'Pula z jednym połączeniem, które ktoś trzyma 300 ms.', solution: X(`HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:");
config.setMaximumPoolSize(1);
try (HikariDataSource pool = new HikariDataSource(config)) {
    Connection busy = pool.getConnection();
    Thread other = Thread.startVirtualThread(() -> {
        pause(300);
        try {
            busy.close(); // dopiero teraz wraca do puli
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    });
    long start = System.nanoTime();
    try (Connection connection = pool.getConnection()) {
        long waited = (System.nanoTime() - start) / 1_000_000;
        number(connection, "SELECT 1");
        long all = (System.nanoTime() - start) / 1_000_000;
        System.out.println("czekanie ponad 200 ms: " + (waited > 200) + ", samo SQL poniżej 100 ms: " + (all - waited < 100));
    }
    other.join();
}`, '', ['com.zaxxer.hikari.HikariConfig', 'com.zaxxer.hikari.HikariDataSource']) },
    19: { prompt: 'Pokaż prosty UPDATE po id, który trwa długo, bo czeka na blokadę.', hint: 'Druga transakcja trzyma ten sam wiersz.', solution: X(`String url = "jdbc:h2:mem:z19;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=5000";
try (Connection first = DriverManager.getConnection(url); Connection second = DriverManager.getConnection(url)) {
    run(first, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    run(first, "INSERT INTO konta VALUES (1, 100), (2, 100)");
    first.setAutoCommit(false);
    run(first, "UPDATE konta SET saldo = 0 WHERE id = 1"); // i długo myśli
    Thread holder = Thread.startVirtualThread(() -> {
        pause(400);
        try {
            first.commit();
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    });
    for (int id : new int[]{2, 1}) change(second, "UPDATE konta SET saldo = 5 WHERE id = ?", id);
    holder.join();
    for (Entry entry : LOG) System.out.println(entry.sql() + (entry.micros() > 200_000 ? " → długo, choć to jeden wiersz" : " → szybko"));
}`) },
    20: { prompt: 'Ogranicz ilość logów: wszystkie wolne i co setne zwykłe.', hint: 'Licznik modulo 100.', solution: X(`int written = 0, slow = 0;
for (int i = 1; i <= 1000; i++) {
    int millis = i % 250 == 1 ? 500 : 3; // cztery wolne
    if (millis > 100) slow++;
    if (millis > 100 || i % 100 == 0) written++;
}
System.out.println("z 1000 zapisano " + written + ", w tym wolnych " + slow);`) },
    21: { prompt: 'Zapis paczką: jeden wpis w logu z liczbą wierszy, a nie tysiąc wpisów.', hint: 'addBatch wewnątrz logged.', solution: X(`try (Connection connection = open()) {
    String sql = "INSERT INTO pozycje VALUES (?, ?)";
    logged("paczka: " + sql, 2, count -> count, () -> {
        try (PreparedStatement insert = connection.prepareStatement(sql)) {
            for (int i = 0; i < 1000; i++) {
                insert.setInt(1, 1);
                insert.setString(2, "t" + i);
                insert.addBatch();
            }
            return insert.executeBatch().length;
        } catch (SQLException e) {
            throw new DataException("paczka", e);
        }
    });
    System.out.println("wpisów " + LOG.size() + ", wierszy " + LOG.getFirst().rows());
}`) },
    22: { prompt: 'Zapisz podsumowanie transakcji: liczba poleceń, wynik i czy trwała za długo.', hint: 'Rozmiar LOG przed i po.', solution: X(`try (Connection connection = open()) {
    for (int millis : new int[]{0, 250}) {
        int before = LOG.size();
        long start = System.nanoTime();
        connection.setAutoCommit(false);
        change(connection, "UPDATE zamowienia SET klient = ? WHERE id = ?", "x", 1);
        pause(millis); // np. wołanie innego systemu w środku transakcji
        change(connection, "DELETE FROM pozycje WHERE zamowienie = ?", 1);
        connection.commit();
        connection.setAutoCommit(true);
        System.out.println("transakcja: poleceń " + (LOG.size() - before) + ", commit" + ((System.nanoTime() - start) / 1_000_000 > 200 ? ", ZA DŁUGA" : ""));
    }
}`) },
    23: { prompt: 'Wykryj w jednej prośbie to samo zapytanie z tymi samymi wartościami.', hint: 'Klucz: tekst i lista wartości.', solution: X(`record Call(String sql, List<Object> values) {
}
List<Call> request = List.of(new Call("SELECT * FROM klienci WHERE id = ?", List.of(7)), new Call("SELECT * FROM klienci WHERE id = ?", List.of(8)), new Call("SELECT * FROM klienci WHERE id = ?", List.of(7)));
Map<Call, Integer> count = new LinkedHashMap<>();
for (Call call : request) count.merge(call, 1, Integer::sum);
count.forEach((call, times) -> {
    if (times > 1) System.out.println(times + "x to samo, wystarczy raz: " + call.sql()); // wartości zostają w pamięci, nie w logu
});`) },
    24: { prompt: 'Dla wolnego zapytania dopisz do logu plan.', hint: 'EXPLAIN przed tekstem zapytania.', solution: X(`try (Connection connection = open()) {
    String sql = "SELECT towar FROM pozycje WHERE zamowienie = ?";
    for (int i = 0; i < 2; i++) {
        String plan = query(connection, "EXPLAIN " + sql, row -> row.getString(1), 1).getFirst(); // tekst sql jest z kodu
        System.out.println(plan.contains("tableScan") ? "czyta całą tabelę" : "korzysta z indeksu");
        run(connection, "CREATE INDEX IF NOT EXISTS i_pozycje ON pozycje (zamowienie)");
    }
}`) },
    25: { prompt: 'Sprawdź, że przy wyłączonym poziomie nie budujesz tekstu na darmo.', hint: 'logger.fine(() -> …).', solution: X(`Logger logger = Logger.getLogger("sql"); // domyślnie zapisuje od INFO
int[] built = {0};
for (int i = 0; i < 1000; i++) logger.fine(() -> "wpis " + ++built[0]);
System.out.println("zbudowanych tekstów: " + built[0]); // SLF4J: log.debug("{}", x) działa podobnie`, '', ['java.util.logging.Logger']) },
    26: { prompt: 'Zapisz wpis jako jedną linię JSON. Zabezpiecz cudzysłowy.', hint: 'Najpierw ukośnik, potem cudzysłów.', solution: X(`System.out.println(json(new Entry("SELECT \\"id\\"\\n FROM t", 1, 12_000, 3, null)));`, `static String json(Entry entry) { // w projekcie zrobi to biblioteka
    String sql = entry.sql().replaceAll("\\\\s+", " ").replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"");
    return "{\\"ms\\": " + entry.micros() / 1000 + ", \\"rows\\": " + entry.rows() + ", \\"sql\\": \\"" + sql + "\\"}";
}

`) },
    27: { prompt: 'Zgłoś alarm, gdy ponad 5% z ostatnich 100 zapytań jest wolnych.', hint: 'Licz udział, a nie pojedyncze przypadki.', solution: X(`for (int slow : new int[]{1, 5, 9}) {
    List<Integer> window = new ArrayList<>(Collections.nCopies(100 - slow, 10));
    window.addAll(Collections.nCopies(slow, 800));
    long over = window.stream().filter(ms -> ms > 200).count();
    System.out.println(slow + " wolnych: " + (over * 100 > 5 * window.size() ? "ALARM" : "spokój"));
}`) },
    28: { prompt: 'Skróć bardzo długie SQL w logu, ale zostaw znak rozpoznawczy.', hint: 'Początek, długość i skrót tekstu.', solution: X(`String sql = "INSERT INTO t VALUES " + String.join(", ", Collections.nCopies(500, "(?)"));
System.out.println(sql.substring(0, 40) + "… [" + sql.length() + " znaków, #" + Integer.toHexString(sql.hashCode()) + "]"); // ten sam SQL, ten sam znak`) },
    29: { prompt: 'Napisz testy logu: sukces, błąd, zero wierszy i brak danych klienta.', hint: 'Sprawdź ostatni wpis.', solution: X(`try (Connection connection = open()) {
    select(connection, "SELECT id FROM zamowienia", row -> row.getInt(1));
    check("liczy wiersze", LOG.getLast().rows() == 5);
    change(connection, "DELETE FROM zamowienia WHERE klient = ?", "Tajny Klient");
    check("zero wierszy też zapisane", LOG.getLast().rows() == 0);
    check("bez danych klienta", LOG.stream().noneMatch(entry -> entry.line().contains("Tajny")));
    try {
        change(connection, "DELETE FROM nie_ma");
    } catch (DataException e) {
        check("błąd w logu i u wywołującego", LOG.getLast().error().contains("42S02"));
    }
    check("wpisów tyle, ile prób", LOG.size() == 3);
}`, `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "ŹLE  ") + name);
}

`) },
    30: { prompt: 'Złóż raport z jednej prośby: numer, liczba zapytań, powtórzenia, błędy, wolne i najdroższe.', hint: 'Połącz zadania 2, 5, 7 i 13.', solution: X(`try (Connection connection = open()) {
    for (int id : select(connection, "SELECT id FROM zamowienia", row -> row.getInt(1)))
        select(connection, "SELECT towar FROM pozycje WHERE zamowienie = ?", row -> row.getString(1), id);
    logged("SELECT raport", 0, n -> n, () -> {
        pause(150);
        return 1;
    });
    try {
        change(connection, "UPDATE nie_ma SET a = ?", 1);
    } catch (DataException e) {
        // klient dostaje zwykły komunikat, a szczegóły są w raporcie
    }
    report("a7f3");
}`, `static void report(String request) {
    Map<String, Integer> repeats = new LinkedHashMap<>();
    Map<String, Long> cost = new LinkedHashMap<>();
    for (Entry entry : LOG) {
        repeats.merge(entry.sql(), 1, Integer::sum);
        cost.merge(entry.sql(), entry.micros(), Long::sum);
    }
    System.out.println("[" + request + "] zapytań " + LOG.size());
    repeats.forEach((sql, count) -> {
        if (count >= 5) System.out.println("  możliwe N+1: " + count + "x " + sql);
    });
    LOG.stream().filter(entry -> entry.error() != null).forEach(entry -> System.out.println("  błąd: " + entry.error()));
    LOG.stream().filter(entry -> entry.micros() > 100_000).forEach(entry -> System.out.println("  wolne: " + entry.sql()));
    System.out.println("  najdroższe: " + Collections.max(cost.entrySet(), Map.Entry.comparingByValue()).getKey());
}

`) },
  },
  quiz: {
    1: J('B', 'UPDATE dla numeru, którego nie ma. Co trafi do logu jako liczba wierszy?', ['1', '0', 'Wyjątek', '2'], 'Zero to nie błąd dla bazy, ale cenna wskazówka: ktoś zmieniał nieistniejący towar.', `System.out.println(connection.createStatement().executeUpdate("UPDATE towary SET nazwa = 'x' WHERE id = 99"));`, towary),
    2: J('D', 'Rozpoznawanie SELECT po pierwszym słowie. Co wypisze:', ['true', 'WITH', 'Wyjątek', 'false'], 'Zapytanie zaczyna się od WITH, choć tylko czyta. Lepiej, żeby metody select i change same mówiły, czym są.', `String sql = "WITH a AS (SELECT 1) SELECT * FROM a";
System.out.println(sql.startsWith("SELECT"));`),
    3: J('A', '900 mikrosekund zamienione na milisekundy. Co wypisze:', ['0', '0.9', '1', '900'], 'Dzielenie całkowite ucina ułamek. Przy szybkich zapytaniach zapisuj mikrosekundy, bo suma samych zer nic nie powie.', `long nanos = 900_000;
System.out.println(nanos / 1_000_000);`),
    4: J('C', '1000 zapytań po 2 ms i jedno 900 ms. Które zajmuje bazie więcej czasu?', ['wolne', 'po równo', 'częste', '0'], '1000 · 2 = 2000 ms, a to więcej niż 900. Sortuj zapytania po łącznym czasie.', `int often = 1000 * 2, slow = 1 * 900;
System.out.println(often > slow ? "częste" : "wolne");`),
    5: J('B', '99 zapytań po 10 ms i jedno 1010 ms. Ile wynosi średnia?', ['10', '20', '510', '1010'], '(990 + 1010) / 100 = 20. Średnia wygląda dobrze, a ktoś czekał ponad sekundę. Dlatego patrzy się na p99.', `System.out.println((99 * 10 + 1010) / 100);`),
    6: J('D', 'toString() przygotowanego zapytania w H2. Czy zawiera wartość?', ['false', 'null', 'Wyjątek', 'true'], 'Wypisanie obiektu PreparedStatement może wynieść dane klienta do logu. Zapisuj tekst SQL ze znakami zapytania.', `PreparedStatement select = connection.prepareStatement("SELECT id FROM towary WHERE nazwa = ?");
select.setString(1, "tajne");
System.out.println(select.toString().contains("tajne"));`, towary),
    7: J('A', 'Tekst klienta zapisany wprost do logu. Ile linii powstanie?', ['2', '1', '0', '3'], 'Druga linia udaje prawdziwy wpis. Zamień znaki sterujące, zanim cokolwiek zapiszesz.', `String fromClient = "kubek\\nERROR płatność odrzucona";
System.out.println(fromClient.lines().count());`),
    8: J('C', 'Lista i osobne zapytanie dla każdego z trzech zamówień. Ile zapytań?', ['1', '3', '4', '6'], 'Jedno o listę i trzy o pozycje: N + 1. Przy stu zamówieniach będzie ich 101.', `int queries = 1;
for (int order : List.of(10, 11, 12)) queries++;
System.out.println(queries);`),
    9: J('B', 'Maskowanie adresu. Co wypisze:', ['***@sklep.pl', 'j***@sklep.pl', 'jan@***', 'jan@sklep.pl'], 'Zostaje pierwsza litera i domena. To pomaga szukać, a nie zdradza całego adresu.', `System.out.println("jan@sklep.pl".replaceAll("(.).*@", "$1***@"));`),
    10: J('D', 'Literówka w kolumnie. Jaki kod zapisać w logu?', ['23505', '42S02', '08001', '42S22'], '42S22 to nieznana kolumna. Kod łatwo policzyć i wyszukać, a tekst komunikatu zmienia się z językiem.', `try {
    connection.createStatement().executeQuery("SELECT nzawa FROM towary");
} catch (SQLException e) {
    System.out.println(e.getSQLState());
}`, towary),
    11: J('A', 'Ujednolicenie listy IN. Co wypisze:', ['IN (…)', 'IN (?, ?, ?)', 'IN (…, …, …)', 'IN ()'], 'Zapytania z 3 i z 57 wartościami dostają ten sam wzór, więc w statystyce są jednym wierszem.', `System.out.println("IN (?, ?, ?)".replaceAll("\\\\(\\\\?(, \\\\?)*\\\\)", "(…)"));`),
    12: J('C', 'Poziom FINE jest wyłączony. Ile razy zbudowano tekst?', ['1', '2', '0', 'null'], 'Lambda wykona się tylko wtedy, gdy wpis ma być zapisany. Sklejanie tekstu przed wywołaniem działoby się zawsze.', `int[] built = {0};
java.util.logging.Logger logger = java.util.logging.Logger.getLogger("sql");
logger.fine(() -> "wpis " + ++built[0]);
System.out.println(built[0]);`),
    13: Q('B', 'Czemu nie dopisywać logu ręcznie w każdej metodzie DAO?', ['Bo DAO nie może korzystać z loggera i zgłosi wyjątek', 'Bo ktoś zapomni, a wpisy będą miały różną postać', 'Bo baza sama zapisuje wszystko w pliku programu', 'Bo log działa tylko w jednej klasie naraz'], 'Jedna wspólna metoda daje te same pola wszędzie. Łatwo je potem filtrować i liczyć.'),
    14: Q('D', 'Dlaczego nanoTime, a nie currentTimeMillis do pomiaru?', ['Bo nanoTime zna strefę czasową serwera i bazy', 'Bo currentTimeMillis działa tylko w systemie Windows', 'Bo nanoTime zwraca datę z większą dokładnością', 'Bo zegar ścienny może się przestawić w trakcie'], 'Po synchronizacji zegara czas mógłby wyjść ujemny. nanoTime służy tylko do odstępów.'),
    15: Q('A', 'Które dane parametrów wolno domyślnie zapisywać na produkcji?', ['Żadne; najwyżej ich liczbę lub zamaskowane', 'Wszystkie, bo logi czyta tylko zespół', 'Tylko e-maile, bo są jawne', 'Tylko hasła, bo i tak są zaszyfrowane'], 'Logi trafiają do wielu narzędzi i kopii. Dane osobowe w nich też podlegają RODO.'),
    16: Q('C', 'Prośba trwa 900 ms. W logu jest 200 zapytań po 3 ms. Co robisz?', ['Dodajesz indeks do każdej tabeli', 'Zwiększasz próg wolnego zapytania', 'Łączysz je w jedno lub dwa zapytania', 'Kupujesz szybszy dysk do bazy'], 'Każde jest szybkie, kosztuje ich liczba i podróże przez sieć. To N+1.'),
    17: Q('B', 'Najprostszy znak N+1 w logu?', ['Jedno bardzo długie zapytanie z wieloma JOIN i sortowaniem', 'Ten sam tekst SQL powtórzony wiele razy w jednej prośbie', 'Błąd składni zaraz po starcie programu', 'Zapytanie z LIMIT 20 i OFFSET 40'], 'Zmienia się tylko wartość parametru. Grupuj wpisy po tekście i numerze prośby.'),
    18: Q('D', 'UPDATE po kluczu głównym trwa 4 s, choć zwykle 1 ms. Najbardziej prawdopodobne?', ['Brakuje indeksu na kluczu głównym', 'Tabela ma za dużo kolumn tekstowych', 'Sterownik źle liczy milisekundy', 'Czekał na blokadę innej transakcji'], 'Sprawdź pg_stat_activity: wait_event_type = Lock. Winna jest ta druga, długa transakcja.'),
    19: Q('A', 'SQL w logu trwa 2 ms, a cała metoda 3 s. Gdzie szukać?', ['W czekaniu na połączenie z puli lub na inny system', 'W brakującym indeksie na tabeli, bo SQL w logu jest krótki', 'W zbyt krótkim tekście zapytania', 'W kolejności kolumn w SELECT'], 'Mierz osobno pobranie połączenia. HikariCP podaje liczbę oczekujących wątków.'),
    20: Q('C', 'Mierzysz tylko executeQuery(). Czego nie widać?', ['Czasu wysłania zapytania', 'Tekstu zapytania w logu', 'Czasu odczytu wierszy w pętli', 'Błędów składni SQL'], 'Przy odczycie porcjami większość pracy dzieje się w next().'),
    21: Q('B', 'pg_stat_statements: po czym posortować na początku?', ['Po długości tekstu zapytania', 'Po total_exec_time', 'Po nazwie użytkownika bazy', 'Po najniższej liczbie wywołań'], 'Pokazuje, na co baza naprawdę traci czas. Potem spójrz na mean_exec_time i calls.'),
    22: Q('D', 'Co znaczy p95 = 180 ms?', ['95 zapytań trwało dokładnie 180 ms', 'Średnia z najwolniejszych pięciu procent', 'Najdłuższe zapytanie trwało 180 ms', '95% zapytań skończyło się w 180 ms lub szybciej'], 'Pozostałe 5% trwało dłużej, i to o nich piszą klienci.'),
    23: Q('A', 'Próg wolnego zapytania 200 ms. Czego nie złapie?', ['Tysiąca zapytań po 5 ms', 'Zapytania trwającego 300 ms', 'Raportu trwającego minutę', 'Zapytania czekającego sekundę na blokadę'], 'Dlatego obok progu licz zapytania w prośbie i ich łączny czas.'),
    24: Q('C', 'Spring: show-sql=true a logger org.hibernate.SQL. Co wybrać?', ['show-sql, bo działa także po wyłączeniu logów', 'Oba naraz, żeby porównać wpisy', 'Logger, bo można sterować poziomem i formatem', 'Żadne, bo Hibernate nie pokazuje SQL'], 'show-sql pisze prosto na konsolę: bez czasu, poziomu i numeru prośby.'),
    25: Q('B', 'Hibernate loguje „where id=?”. Jak lokalnie zobaczyć wartości?', ['Nie da się, trzeba zgadywać', 'Włączyć TRACE dla org.hibernate.orm.jdbc.bind', 'Zamienić parametry na sklejany tekst', 'Dodać println w encji'], 'Tak jest od Hibernate 6. Na produkcji zostaw to wyłączone, bo zapisze dane klientów.'),
    26: Q('D', 'p6spy lub datasource-proxy. Jak działają?', ['Czytają pliki bazy z dysku', 'Zmieniają tekst zapytań na szybszy', 'Wymagają zmiany każdej metody DAO', 'Opakowują DataSource i podglądają wywołania'], 'Kod programu się nie zmienia. To ten sam wzorzec co własne opakowanie połączenia.'),
    27: Q('A', 'Metoda opakowująca łapie wyjątek, loguje go i zwraca 0. Co jest źle?', ['Wywołujący myśli, że wszystko się udało', 'Logger nie przyjmuje wyjątków', 'Zero jest zbyt krótką odpowiedzią', 'Wyjątek trzeba logować dwa razy'], 'Zapisz i rzuć dalej. Log to obserwator, nie decyduje o wyniku.'),
    28: Q('C', 'Ten sam błąd SQL jest w logu cztery razy, po razie z każdej warstwy. Jak to poprawić?', ['Wyłączyć logowanie błędów w całym programie', 'Zmienić poziom na DEBUG w trzech warstwach', 'Logować raz, na granicy, a niżej tylko dodawać opis', 'Skrócić ślad stosu do jednej linii'], 'Cztery wpisy wyglądają jak cztery awarie. Numer prośby pozwoli znaleźć szczegóły SQL.'),
    29: Q('B', 'Po co numer prośby w każdym wpisie?', ['Żeby policzyć klientów sklepu', 'Żeby zebrać wszystkie wpisy z jednego kliknięcia', 'Żeby posortować zapytania według czasu', 'Żeby ukryć nazwisko klienta'], 'Wpisy wielu klientów mieszają się ze sobą. Podaj ten numer też na stronie błędu.'),
    30: Q('D', 'MDC w SLF4J i pula wątków. O czym pamiętać?', ['MDC działa tylko w jednym wątku programu', 'Numer trzeba zapisać w bazie danych, żeby wątek go znalazł', 'MDC samo czyści się po każdym zapytaniu', 'Usunąć numer w finally, bo wątek obsłuży innego klienta'], 'Inaczej następne wpisy dostaną cudzy numer. Do nowych wątków trzeba go też przekazać.'),
    31: Q('A', 'Log każdego zapytania na produkcji: 5000 na sekundę po 300 bajtów. Ile to na dobę?', ['Około 130 GB', 'Około 130 MB', 'Około 13 GB', 'Około 1,3 GB'], '5000 · 300 B = 1,5 MB/s, a razy 86 400 s to około 130 GB. Zapisuj wolne, błędne i małą próbkę.'),
    32: Q('C', 'Zapis logu trwa, bo dysk jest wolny. Co może pomóc?', ['Dłuższe wpisy, ale rzadziej', 'Zapisywanie logów do tej samej bazy', 'Asynchroniczny appender z ograniczoną kolejką', 'Osobny plik dla każdego zapytania'], 'Ustal, co się dzieje przy pełnej kolejce: zwykle lepiej zgubić DEBUG niż zatrzymać sklep.'),
    33: Q('B', 'Logi SQL zapisywane do tabeli w tej samej bazie. Co jest kłopotem?', ['Tabela nie przyjmie tekstu SQL, bo zawiera on apostrofy i nawiasy', 'Każde zapytanie dokłada zapis, a przy awarii bazy log znika', 'Logi będą posortowane według czasu', 'Nie da się ich usunąć'], 'Właśnie podczas awarii bazy logi są najbardziej potrzebne.'),
    34: Q('D', 'PostgreSQL: który parametr zapisze tylko wolne zapytania?', ['log_statement = all', 'max_connections = 200', 'log_connections = on', 'log_min_duration_statement = 200ms'], 'log_statement=all zapisze wszystko, też z danymi. Zacznij od progu.'),
    35: Q('A', 'Co daje auto_explain w PostgreSQL?', ['Zapisuje do logu plan wolnych zapytań', 'Sam tworzy brakujące indeksy', 'Tłumaczy błędy na polski', 'Wyjaśnia tabele nowym osobom'], 'Plan z chwili zdarzenia bywa inny niż ten, który zobaczysz rano.'),
    36: Q('C', 'EXPLAIN a EXPLAIN ANALYZE. Na co uważać?', ['Oba tylko czytają tekst zapytania', 'EXPLAIN zmienia dane, a ANALYZE nie', 'ANALYZE naprawdę wykonuje zapytanie, także DELETE', 'ANALYZE działa tylko na pustej tabeli'], 'Dla zmian danych użyj transakcji i ROLLBACK.'),
    37: Q('B', 'Program mierzy 300 ms, a baza w swoim logu 2 ms. Skąd różnica?', ['Jeden z zegarów jest zepsuty i trzeba go ustawić', 'Sieć, odczyt wielu wierszy i zamiana na obiekty', 'Baza zawsze zaniża wynik sto razy', 'Program liczy czas w innej strefie'], 'Zmniejsz liczbę wierszy, kolumn i podróży. Indeks tu nie pomoże.'),
    38: Q('D', 'Zapytanie oddaje 400 000 wierszy, a strona pokazuje 20. Która część wpisu to zdradza?', ['Tekst błędu', 'Numer prośby', 'Nazwa wątku', 'Liczba wierszy'], 'Sam czas nie powie dlaczego. Brakuje LIMIT albo filtr jest w Javie.'),
    39: Q('A', 'Na laptopie wszystko trwa 1 ms, na produkcji 2 s. Najczęstszy powód?', ['Mała tabela na laptopie, miliony wierszy na produkcji', 'Produkcja ma nowszą wersję Javy, a ta wolniej łączy się z bazą', 'Laptop nie liczy czasu poprawnie', 'Log na produkcji jest po angielsku'], 'Porównuj plany na danych podobnego rozmiaru.'),
    40: Q('C', 'Wykres pokazuje: czas zapytań rośnie co dzień o trochę. Co podejrzewasz?', ['Zepsuty kabel sieciowy', 'Zmianę czasu na letni', 'Rosnącą tabelę czytaną w całości', 'Zbyt krótkie hasło do bazy'], 'Czas rośnie razem z danymi. Sprawdź plan i indeks, a także sprzątanie starych wierszy.'),
    41: Q('B', 'Czas skoczył nagle o 12:03, zaraz po wdrożeniu. Od czego zacząć?', ['Od restartu bazy i czekania, czy czasy same się poprawią', 'Od porównania listy zapytań przed wdrożeniem i po nim', 'Od dodania indeksów do wszystkich kolumn', 'Od wyłączenia logów'], 'Nowe zapytanie albo nowa liczba powtórzeń zwykle od razu się wyróżnia. Czasem najszybciej wrócić do starej wersji.'),
    42: Q('D', 'Test sprawdza, że lista zamówień wysyła najwyżej 2 zapytania. Co daje?', ['Szybszą bazę na produkcji', 'Pewność, że SQL nie ma literówek', 'Mniejszy plik z logami', 'N+1 nie wróci niezauważone po zmianie kodu'], 'Czas w teście bywa przypadkowy, a liczba zapytań jest zawsze taka sama.'),
    43: Q('A', 'Klient dostał na stronie błędu pełny tekst SQL. Co poprawić?', ['Klientowi pokazać numer prośby, a SQL zostawić w logu', 'Skrócić SQL do 100 znaków, żeby zmieścił się na ekranie', 'Przetłumaczyć SQL na polski', 'Pokazać tylko nazwę tabeli'], 'Tekst zapytania zdradza budowę bazy. Po numerze znajdziesz szczegóły sam.'),
    44: Q('C', 'Czego NIE da się odczytać z logu ze znakami zapytania?', ['Ile trwało zapytanie', 'Które kolumny czyta', 'Dla którego klienta było wolne', 'Ile wierszy oddało'], 'Dopisz bezpieczny identyfikator, np. numer wewnętrzny, zamiast nazwiska.'),
    45: Q('B', 'Zapytanie jest wolne tylko dla jednego klienta. Jak to możliwe?', ['Baza pamięta, kogo nie lubi', 'Ma on sto razy więcej zamówień niż inni', 'Jego nazwisko jest za długie dla indeksu', 'Ma wolniejszą przeglądarkę'], 'Sprawdź plan z jego numerem. Nierówne dane potrafią zmienić plan.'),
    46: Q('D', 'log.debug("dane: " + buildReport()) przy wyłączonym DEBUG. Co się dzieje?', ['Nic, linia jest pomijana w całości', 'Raport zapisze się na poziomie INFO', 'Program zgłosi ostrzeżenie', 'Raport i tak się zbuduje, a potem przepadnie'], 'Java najpierw oblicza argumenty. Użyj log.atDebug().log(() -> …) albo sprawdź isDebugEnabled().'),
    47: Q('A', 'log.info("sql {} czas {}", sql, ms). Czemu lepiej niż sklejanie?', ['Tekst powstaje tylko, gdy wpis ma być zapisany', 'Nawiasy szyfrują wartości', 'Baza wykona zapytanie szybciej', 'Zapis nie zajmie miejsca na dysku'], 'Do tego wzór wiadomości jest stały, więc łatwo grupować wpisy.'),
    48: Q('C', 'Logi w postaci JSON zamiast zwykłych zdań. Po co?', ['Bo są krótsze od tekstu', 'Bo ludzie szybciej je czytają', 'Bo narzędzia mogą filtrować po polach, np. ms > 200', 'Bo nie da się w nich zapisać danych osobowych'], 'Lokalnie wygodniejszy jest tekst, na serwerze JSON.'),
    49: Q('B', 'Kto powinien widzieć logi produkcyjne?', ['Każdy pracownik firmy, bo nie ma tam nazwisk klientów', 'Osoby, które ich potrzebują, a dostęp jest zapisywany', 'Tylko klienci sklepu', 'Nikt, nawet podczas awarii'], 'Nawet bez nazwisk logi mówią dużo o systemie. Ustal też, po ilu dniach je usuwać.'),
    50: Q('D', 'Hasło trafiło do logu. Wystarczy usunąć linię?', ['Tak, i nikt się nie dowie', 'Tak, jeśli log był na poziomie DEBUG', 'Tak, jeśli minęła mniej niż godzina', 'Nie: zmień hasło, usuń kopie i napraw kod'], 'Log mógł już trafić do kopii i innych narzędzi. Uznaj hasło za ujawnione.'),
    51: Q('A', 'Zapis paczką 1000 wierszy. Jak go logować?', ['Jeden wpis: SQL, 1000 wierszy, łączny czas', 'Tysiąc wpisów po jednym wierszu', 'Bez logu, bo to jedna operacja', 'Tylko ostatni wiersz z danymi'], 'Czas jednego wiersza i tak byłby zmyślony, bo wysłano je razem.'),
    52: Q('C', 'Licznik, wykres czy log: czego użyć do alarmu „błędów SQL jest za dużo”?', ['Logu czytanego ręcznie co rano', 'Zrzutu ekranu z konsoli', 'Licznika z limitem w czasie', 'Pliku z ostatnim błędem'], 'Metryki są małe i szybkie. Log służy potem do znalezienia przyczyny.'),
    53: Q('B', 'Czemu nie używać pełnego SQL jako etykiety metryki?', ['Bo etykiety przyjmują tylko cyfry, a SQL zawiera litery i spacje', 'Bo każda wersja tekstu tworzy osobną serię i zjada pamięć', 'Bo metryki są jawne w internecie', 'Bo SQL ma spacje'], 'Użyj krótkiej nazwy, np. „orders.findPage”.'),
    54: Q('D', 'Ślad (trace) w OpenTelemetry. Co pokazuje?', ['Listę wszystkich tabel', 'Historię zmian kodu', 'Tylko błędy przeglądarki', 'Kolejne kroki jednej prośby na osi czasu'], 'Widać przerwy między zapytaniami, sto małych kresek N+1 i wołania innych systemów.'),
    55: Q('A', 'Dodajesz komentarz /* orders.list */ na początku SQL. Do czego się przyda?', ['W logu bazy widać, które miejsce kodu pyta', 'Baza użyje lepszego indeksu, bo zna nazwę', 'Zapytanie nie trafi do logu', 'Komentarz blokuje ataki'], 'Tekst musi być stały i z kodu, a nie od klienta. Hibernate ma do tego ustawienie use_sql_comments.'),
    56: Q('C', 'Numer prośby w komentarzu SQL: /* a7f3 */. Jaki jest skutek uboczny?', ['Baza odrzuci zapytanie, bo komentarz ma cyfry i litery', 'Numer pojawi się na stronie', 'Każdy tekst jest inny, więc baza nie użyje gotowego planu', 'Zapytanie zmieni wynik'], 'Do takiego celu lepszy jest application_name albo ślad.'),
    57: Q('B', 'Wolne jest tylko pierwsze zapytanie po starcie programu. Co to może być?', ['Zawsze błąd w SQL, który baza naprawia przy drugim wywołaniu', 'Tworzenie połączeń, wczytywanie klas i pusta pamięć podręczna', 'Atak na bazę', 'Zły format logu'], 'Rozgrzej program, zanim skierujesz do niego klientów, i nie oceniaj po jednym pomiarze.'),
    58: Q('D', 'Pierwsze uruchomienie zapytania 800 ms, drugie 20 ms. Dlaczego?', ['Drugie zwraca mniej wierszy', 'Baza kłamie za drugim razem', 'Zmienił się tekst zapytania', 'Dane są już w pamięci, a nie na dysku'], 'W EXPLAIN (ANALYZE, BUFFERS) zobaczysz „read” za pierwszym i „hit” za drugim razem.'),
    59: Q('A', 'Ile razy zmierzyć, zanim powiesz „nowy indeks pomógł”?', ['Wiele razy, na takich samych danych, i porównać plany', 'Raz, jeśli różnica jest większa niż dziesięć procent czasu', 'Dwa razy na różnych bazach', 'Wcale, indeks zawsze pomaga'], 'Pojedynczy wynik zależy od pamięci podręcznej i ruchu na serwerze.'),
    60: Q('C', 'Rekrutacja: „strona działa wolno, co robisz?” Dobry początek:', ['Dodaję indeksy do wszystkich kolumn', 'Przepisuję aplikację na nowszy framework', 'Sprawdzam w logu lub śladzie, na co idzie czas', 'Zwiększam pulę połączeń do 500'], 'Najpierw pomiar, potem jedna zmiana, potem pomiar jeszcze raz.'),
    61: Q('B', 'Transakcja trwa 8 s, a jej zapytania razem 40 ms. Co jest w środku?', ['Bardzo wolny COMMIT, bo zapisuje całą tabelę', 'Wołanie innego systemu albo długie obliczenia', 'Za mało kolumn w tabeli', 'Zbyt wiele indeksów'], 'Przez 8 s trzyma połączenie i blokady. Wynieś wołanie poza transakcję.'),
    62: Q('D', 'PostgreSQL: stan „idle in transaction” przez 20 minut. Co to znaczy?', ['Baza czeka na nowy dysk', 'Zapytanie liczy się bardzo dokładnie', 'Połączenie jest wolne i gotowe', 'Program zaczął transakcję i o niej zapomniał'], 'Trzyma blokady i przeszkadza w sprzątaniu. Ustaw idle_in_transaction_session_timeout i znajdź brakujący commit.'),
    63: Q('A', 'Logujesz SQL przed wykonaniem czy po nim?', ['Po: znasz czas, wiersze i błąd', 'Przed: czas można przewidzieć', 'Obojętnie, wpis jest taki sam', 'Nigdy, baza to zrobi'], 'Bardzo długie, wiszące zapytanie zobaczysz za to w pg_stat_activity.'),
    64: Q('C', 'Zapytanie wisi od 10 minut i nie ma go w logu programu. Gdzie je zobaczyć?', ['W historii Git', 'W pliku pom.xml', 'W pg_stat_activity', 'W logu przeglądarki'], 'Wpis w programie powstaje po zakończeniu. Dlatego ustaw też limit czasu zapytania.'),
    65: Q('B', 'Limit czasu przerwał zapytanie po 5 s. Co zapisać?', ['Nic, bo nie ma wyniku', 'SQL, czas i kod błędu, np. 57014', 'Tylko słowo „timeout”', 'Dane klienta, żeby mu podziękować'], '57014 w PostgreSQL to przerwane zapytanie. Kod pozwala policzyć takie przypadki.'),
    66: Q('D', 'Poziom ERROR dla powtórzonego adresu e-mail przy rejestracji. Czemu to za dużo?', ['Bo ERROR jest zakazany w DAO', 'Bo adres jest za długi', 'Bo baza nie zgłasza takich błędów', 'Bo to zwykła pomyłka klienta, a nie awaria'], 'Zbyt wiele fałszywych alarmów sprawia, że nikt nie patrzy na prawdziwe.'),
    67: Q('A', 'Które zdarzenie zasługuje na ERROR i alarm?', ['Brak połączenia z bazą przez minutę', 'Klient wpisał złe hasło', 'Lista wyników jest pusta', 'Zapytanie trwało 210 ms przy progu 200'], 'ERROR znaczy: ktoś powinien to sprawdzić.'),
    68: Q('C', 'Jak sprawdzić, które zapytania nikogo już nie obchodzą?', ['Usuwać je po kolei na produkcji i czekać na telefony', 'Zapytać klientów sklepu', 'Zobaczyć, których nie ma w statystykach od miesięcy', 'Posortować je alfabetycznie'], 'Uważaj na raporty roczne: wykonują się raz w roku.'),
    69: Q('B', 'Ten sam klient, to samo zapytanie i ta sama wartość pięć razy w jednej prośbie. Co poprawić?', ['Dodać indeks, będzie pięć razy szybciej', 'Odczytać raz i przekazać wynik dalej', 'Wysłać je w pięciu wątkach', 'Podnieść próg logowania'], 'Częsty przypadek: każda warstwa sama pobiera zalogowanego klienta.'),
    70: Q('D', 'Test na produkcji: ALTER SYSTEM SET log_statement=all „na chwilę”. Czym grozi?', ['Zatrzyma wszystkie zapisy', 'Usunie poprzednie logi', 'Zmieni wyniki zapytań', 'Zapełni dysk i zapisze dane klientów'], 'Pełny dysk potrafi zatrzymać bazę. Użyj progu czasu lub próbkowania.'),
    71: Q('A', 'Czego brakuje: „2026-12-27 10:00 wolne zapytanie!”?', ['SQL, czasu trwania i numeru prośby', 'Wykrzyknika na początku', 'Nazwiska klienta', 'Wersji przeglądarki'], 'Wpis ma pozwolić zacząć szukać bez pytania kogokolwiek.'),
    72: Q('C', 'Czas serwera programu i bazy różni się o 3 minuty. Co to utrudnia?', ['Wykonywanie zapytań z datą w WHERE', 'Tworzenie indeksów na tabelach', 'Łączenie wpisów z obu logów', 'Zapisywanie transakcji'], 'Włącz synchronizację zegarów i zapisuj czas w UTC.'),
    73: Q('B', 'Ktoś zmienił println w metodzie na log.info. Co jeszcze zyskał?', ['Zapytania są szybsze, bo logger działa w tle', 'Poziomy, czas, klasę i możliwość wyłączenia', 'Automatyczne maskowanie danych', 'Mniejsze zużycie bazy'], 'println zawsze pisze wszystko i nie wiadomo skąd. Maskowanie danych trzeba dopisać samemu.'),
    74: Q('D', 'Zapytanie z 5000 parametrów w IN zapisane w całości w logu. Co lepiej?', ['Usunąć wpis, bo jest za długi', 'Podzielić wpis na 5000 linii', 'Zapisać same wartości bez SQL', 'Skrócić listę i podać liczbę parametrów'], 'Początek, długość i skrót (hash) wystarczą, by rozpoznać zapytanie.'),
    75: Q('A', 'Jak bezpiecznie włączyć dokładne logi na produkcji?', ['Zmienić poziom jednej klasy na krótko, bez restartu', 'Ustawić TRACE dla wszystkiego do poniedziałku', 'Wgrać wersję z laptopa', 'Skopiować bazę na laptop'], 'Spring Boot Actuator ma do tego /actuator/loggers. Zabezpiecz ten adres.'),
    76: Q('C', 'Jaki jest związek logowania SQL z testem N+1?', ['Żaden, bo log jest na serwerze, a test na laptopie', 'Test usuwa logi po sobie', 'To samo opakowanie może liczyć zapytania w teście', 'Log zastępuje testy'], 'Licznik zapytań w teście, wpisy na serwerze: jeden mechanizm, dwa zastosowania.'),
    77: Q('B', 'Własne opakowanie połączenia rzuca InvocationTargetException zamiast SQLException. Co naprawić?', ['Złapać Exception w każdym DAO', 'Rzucić e.getCause()', 'Usunąć obsługę błędów', 'Zmienić sterownik bazy'], 'Refleksja opakowuje wyjątek. Stary kod czeka na SQLException z kodem.'),
    78: Q('D', 'Log pokazuje 0 ms dla wszystkich zapytań. Co najpierw sprawdzić?', ['Czy baza jest za szybka', 'Czy zegar ma baterię', 'Czy klient jest zalogowany', 'Czy pomiar obejmuje wykonanie i jaka jest jednostka'], 'Częste przyczyny: start po zapytaniu albo dzielenie całkowite.'),
    79: Q('A', 'Dwie kopie programu piszą logi na swoich dyskach. Kłopot?', ['Jedna prośba jest rozrzucona po serwerach', 'Baza wykona zapytanie dwa razy', 'Logi będą krótsze o połowę', 'Kopie zobaczą swoje hasła'], 'Zbieraj logi w jednym miejscu, np. Loki lub Elasticsearch.'),
    80: Q('C', 'W kontenerze program pisze logi do pliku w środku. Co się stanie po restarcie?', ['Plik przejdzie do nowego kontenera razem z ustawieniami', 'Docker wyśle go e-mailem', 'Logi znikną razem z kontenerem', 'Plik zapisze się w bazie'], 'W kontenerach pisze się na standardowe wyjście, a platforma zbiera wpisy.'),
    81: Q('B', 'Alarm przychodzi 40 razy dziennie i nikt nic nie robi. Co poprawić?', ['Dodać drugi, głośniejszy alarm', 'Zmienić próg lub warunek, by alarm oznaczał działanie', 'Wyłączyć monitoring', 'Wysyłać go do klientów'], 'Alarm bez działania uczy ignorowania wszystkich alarmów.'),
    82: Q('D', 'Jak dobrać próg wolnego zapytania?', ['Zawsze 1 ms, żeby złapać wszystko', 'Zawsze 10 s, żeby alarm nie przeszkadzał nikomu w pracy', 'Taki jak liczba tabel', 'Od tego, ile może trwać cała strona, i poprawić po tygodniu'], 'Strona ma 500 ms, więc zapytanie na 200 ms to już dużo. Dla nocnych raportów ustaw inny próg.'),
    83: Q('A', 'Po dodaniu indeksu SELECT przyspieszył. Co jeszcze sprawdzić w logu?', ['Czas INSERT i UPDATE na tej tabeli', 'Długość tekstu SELECT', 'Liczbę plików z kodem', 'Kolor wpisów'], 'Każdy indeks trzeba aktualizować przy zapisie.'),
    84: Q('C', 'Zapytanie zniknęło z listy wolnych po usunięciu warunku „tylko moje dane”. Sukces?', ['Tak, liczy się tylko czas', 'Tak, jeśli test szybkości przeszedł', 'Nie, szybka zła odpowiedź jest gorsza', 'Nie, bo log powinien rosnąć'], 'Po każdej optymalizacji uruchom testy wyniku.'),
    85: Q('B', 'Co powinien zawierać wpis o rollback?', ['Same nazwiska klientów, których to dotyczy', 'Powód i liczbę poleceń, które cofnięto', 'Cały plik z kodem', 'Nic, rollback jest normalny'], 'Nagły wzrost liczby rollbacków to często pierwszy znak awarii.'),
    86: Q('D', 'SQL w logu wygląda dobrze, wynik jest zły. Czego użyć dalej?', ['Większego progu czasu, żeby zobaczyć więcej zapytań w logu', 'Restartu programu', 'Innego koloru logów', 'Uruchomienia tego SQL ręcznie na kopii danych'], 'Podaj te same wartości. Uważaj na różnicę między typami, np. tekst a liczba.'),
    87: Q('A', 'Która liczba najlepiej pokaże, że lista robi się coraz gorsza?', ['Liczba zapytań na jedną prośbę', 'Liczba tabel w bazie', 'Długość hasła', 'Liczba wdrożeń'], 'Rośnie po cichu z każdą nową informacją na stronie.'),
    88: Q('C', 'Czemu log ma podawać SQLState, a nie tylko tekst błędu?', ['Bo tekst błędu jest tajny i nie wolno go zapisywać', 'Bo SQLState jest dłuższy', 'Bo kod jest stały, a tekst zależy od języka i wersji', 'Bo program nie umie zapisać tekstu'], 'Zapisz oba: kod do liczenia, tekst dla człowieka.'),
    89: Q('B', 'Kiedy logowanie wartości parametrów jest w porządku?', ['Na produkcji w piątek', 'Lokalnie, na zmyślonych danych', 'Zawsze, jeśli klient się nie dowie', 'W każdym środowisku z hasłem'], 'Kopia produkcji na laptopie to nadal dane prawdziwych ludzi.'),
    90: Q('D', 'Nowa osoba pyta: „skąd wiedzieć, co robi ta strona?”. Najszybsza nauka?', ['Przeczytać cały kod po kolei, od kontrolera do bazy', 'Zapytać bazę o listę tabel', 'Poczekać na awarię', 'Kliknąć stronę lokalnie i przeczytać log SQL'], 'W minutę widać tabele, kolejność i liczbę zapytań.'),
    91: Q('A', 'Zapytanie pojawia się w logu bazy, ale nie w logu programu. Kto mógł je wysłać?', ['Inny program, raport albo człowiek z konsoli', 'Przeglądarka klienta', 'Kompilator Javy, który sprawdza tabele', 'Nikt, to błąd bazy'], 'Nadaj każdemu programowi własne konto i application_name.'),
    92: Q('C', 'Licznik „hikaricp.connections.pending” stale większy od zera. Co znaczy?', ['Baza ma zaległe kopie zapasowe', 'Połączenia są szyfrowane', 'Wątki czekają na wolne połączenie', 'Zapytania są w kolejce do logu'], 'Najpierw skróć transakcje i zapytania. Większa pula często tylko przenosi kłopot do bazy.'),
    93: Q('B', 'W logu: SELECT 1 tysiące razy na minutę. Co to zwykle jest?', ['Atak na sklep', 'Sprawdzanie, czy połączenie żyje', 'N+1 na liście towarów', 'Liczenie klientów'], 'Robi to pula albo kontrola zdrowia programu. Odfiltruj je, żeby nie zasłaniały reszty.'),
    94: Q('D', 'Dlaczego logować też liczbę zmienionych wierszy przy DELETE?', ['Bo baza bez tego nie zatwierdzi usunięcia tylu wierszy', 'Bo baza tego wymaga', 'Bo liczba przyspiesza usuwanie', 'Bo 100 000 zamiast 1 od razu pokaże brak WHERE'], 'Im szybciej to zauważysz, tym łatwiej wrócić do kopii.'),
    95: Q('A', 'Czym log różni się od dziennika zmian (audytu)?', ['Audyt mówi, kto i co zmienił, i nie może zgubić wpisu', 'Audyt jest krótszy, nie ma dat i kasuje się go co tydzień', 'Log jest dla klientów, audyt dla bazy', 'Niczym, to dwie nazwy'], 'Audyt zapisuj w tej samej transakcji co zmianę. Log może pominąć część wpisów.'),
    96: Q('C', 'Która para jest dobrze dobrana?', ['Suma czasu z tygodnia: println; jedna prośba: średnia', 'Alarm: ręczne czytanie; plan: długość SQL', 'Suma czasu z tygodnia: pg_stat_statements; jedna prośba: ślad', 'Dane klientów: log; hasła: komentarz SQL'], 'Statystyki pokazują całość, a ślad jeden przypadek.'),
    97: Q('B', 'Optymalizacja skróciła zapytanie z 40 do 4 ms, a wykonuje się raz na godzinę. Ocena?', ['Ogromny zysk dla klientów', 'Niewielki zysk; najpierw patrz na łączny czas', 'Strata, bo indeks jest zbędny zawsze', 'Nie da się ocenić'], '36 ms na godzinę. Ta sama praca przy częstym zapytaniu dałaby dużo więcej.'),
    98: Q('D', 'Lista kontrolna logowania SQL. Co na niej jest?', ['Pełne dane klienta, hasło do bazy, adres serwera i cały kod metody DAO', 'Tylko data i słowo „zapytanie”', 'Wpis w każdej metodzie, ręcznie i po swojemu', 'Jedno miejsce, czas całości, wiersze, błąd, numer prośby, bez danych'], 'Sześć pól, które wystarczą do większości śledztw.'),
    99: Q('A', 'Co zrobić zaraz po naprawie wolnej strony?', ['Zmierzyć to samo jeszcze raz i zapisać wynik', 'Usunąć logi z tego dnia', 'Podnieść próg, żeby alarm milczał', 'Dodać jeszcze trzy indeksy na zapas'], 'Bez pomiaru nie wiesz, czy pomogła zmiana, czy mniejszy ruch.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najlepszy log zapisuje wszystko, z danymi klientów, bo nigdy nic nie wiadomo', 'Wystarczy średni czas zapytania, bo wolne przypadki są rzadkie i nieważne', 'Zapisuj SQL, czas, wiersze i błąd w jednym miejscu, a dane klientów pomijaj', 'Log włącza się dopiero po awarii, żeby nie zajmował miejsca na dysku'], 'A potem licz: powtórzenia, sumę czasu i p95.'),
  },
  grafiki: [
    { plik: 'q-suma', pytania: [4, 21, 23, 97], svg: ['tabele', { title: 'Najwolniejsze czy najdroższe?',
      alt: 'Raport trwa 900 ms raz dziennie, razem niecała sekunda. Zapytanie o cenę trwa 3 ms milion razy, razem 3000 sekund. Najpierw popraw to drugie.',
      tables: [{ name: 'jedna doba', cols: ['zapytanie', 'jedno', 'ile razy', 'razem'], rows: [['raport', '900 ms', '1', '0,9 s'], ['cena towaru', '3 ms', '1 000 000', '3000 s']], cell: { '0,1': 'no', '0,3': 'ok', '1,1': 'ok', '1,3': 'no' } }], note: 'Razem = czas jednego · liczba wykonań.' }] },
    { plik: 'q-srednia', pytania: [5, 22], svg: ['tabele', { title: '100 zapytań: 97 po 10 ms, 3 po 2000 ms',
      alt: 'Średnia wynosi około 70 ms, choć nikt tyle nie czekał. p50 i p95 to 10 ms, a p99 to 2000 ms i pokazuje problem.',
      tables: [{ name: 'co pokazuje liczba', cols: ['miara', 'wynik', 'co mówi'], rows: [['średnia', '69,7 ms', 'nikt tyle nie czekał'], ['p50', '10 ms', 'typowy klient'], ['p95', '10 ms', 'jeszcze nic nie widać'], ['p99', '2000 ms', 'jest problem']], cell: { '0,1': 'host', '1,1': 'ok', '2,1': 'ok', '3,1': 'no' } }], note: 'Patrz na kilka percentyli, a nie na jedną liczbę.' }] },
    { plik: 'q-czas', pytania: [19, 20, 37, 61], svg: ['przeplyw', { title: 'Na co idzie czas jednej metody?',
      alt: 'Metoda najpierw czeka na połączenie, potem wysyła SQL, potem czyta wiersze i na końcu zamienia je na obiekty. Pomiar samego SQL widzi tylko drugi krok.',
      steps: [{ code: 'pula', lines: ['czeka na', 'połączenie'], tone: 'host' }, { code: 'execute', lines: ['baza liczy', 'lub czeka na blokadę'], tone: 'net' }, { code: 'next()', lines: ['wiersze jadą', 'przez sieć'], tone: 'host' }, { code: 'obiekty', lines: ['zamiana', 'w Javie'], tone: 'host' }], note: 'Mierz całość i osobno czekanie na połączenie.' }] },
    { plik: 'q-dane', pytania: [6, 9, 15, 50], svg: ['tabele', { title: 'Co zostaje w logu?',
      alt: 'Log z wartościami zdradza nazwisko i numer karty. Log ze znakami zapytania nie zdradza nic. Log zamaskowany pomaga szukać i chroni dane.',
      tables: [{ name: 'to samo zapytanie', cols: ['sposób', 'wpis', 'ocena'], rows: [['z wartościami', "mail = 'jan@sklep.pl'", 'wyciek'], ['ze znakami', 'mail = ?', 'domyślnie'], ['z maską', 'mail = j***@sklep.pl', 'gdy trzeba szukać']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok' } }], note: 'Logi mają wiele kopii. Sekretu nie da się z nich cofnąć.' }] },
    { plik: 'q-n1', pytania: [8, 16, 17, 42], svg: ['tabele', { title: 'Lista 100 zamówień z pozycjami',
      alt: 'Zapytanie w pętli daje 101 podróży do bazy. JOIN daje jedną, a drugie zapytanie z listą numerów dwie.',
      tables: [{ name: 'podróże do bazy', cols: ['sposób', 'zapytań', 'przy 2 ms sieci'], rows: [['w pętli (N+1)', '101', 'ponad 200 ms'], ['JOIN', '1', '2 ms + dane'], ['lista, potem IN', '2', '4 ms + dane']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '2,1': 'ok' } }], note: 'W logu szukaj tego samego SQL powtórzonego wiele razy.' }] },
  ],
};
