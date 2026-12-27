// 09/16 paczki (batch): podroze do bazy, porcje, zly wiersz, wznawianie importu, MERGE, klucze, tabela posrednia
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const RUN = `static int run(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        return statement.executeUpdate();
    }
}

static List<String> texts(Connection connection, String sql, Object... values) throws SQLException { // pierwsza kolumna jako teksty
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
const PROD = `record Product(String code, int price) {
}

static void insertAll(Connection connection, List<Product> products) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
        for (Product product : products) {
            statement.setString(1, product.code());
            statement.setInt(2, product.price());
            statement.addBatch();
        }
        statement.executeBatch();
    }
}

static List<List<Product>> portions(List<Product> all, int size) {
    List<List<Product>> result = new ArrayList<>();
    for (int from = 0; from < all.size(); from += size) result.add(all.subList(from, Math.min(from + size, all.size())));
    return result;
}

`;
const PSQL = 'CREATE TABLE produkty (kod VARCHAR(10) PRIMARY KEY, cena INT CHECK (cena > 0));';
const ILE = 'texts(connection, "SELECT COUNT(*) FROM produkty")';
const SAMPLE = `static List<Product> sample(int count) {
    return IntStream.rangeClosed(1, count).mapToObj(i -> new Product("P" + i, i)).toList();
}

`;
const BUE = ['java.sql.BatchUpdateException'];
const T1 = tab('liczby', 'n INT PRIMARY KEY', []);
const T2 = tab('konta', 'id INT PRIMARY KEY, saldo INT', [[1, 100], [2, 50]]);
const ps = (sql, body) => `try (PreparedStatement statement = connection.prepareStatement("${sql}")) {\n${body.split('\n').map(l => '    ' + l).join('\n')}\n}`;
const INS = 'INSERT INTO liczby VALUES (?)';
const COUNT = 'ResultSet rows = connection.createStatement().executeQuery("SELECT COUNT(*) FROM liczby");\nrows.next();\nSystem.out.println(rows.getInt(1));';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz plik z 50 000 produktów. Wysyłane po jednym trafiają do bazy przez kilka minut. Wysłane paczkami trafią tam w kilka sekund. W tej lekcji nauczysz się pakować polecenia i radzić sobie z wierszem, który jest zły.' },
    { naglowek: 'Czym jest przetwarzanie wsadowe (batch)', nowyNaglowek: 'Co jest naprawdę wolne', tekst: 'Baza dodaje wiersz bardzo szybko. Wolna jest droga: Java wysyła polecenie, czeka na odpowiedź i dopiero wysyła następne. Przy 1 ms drogi 50 000 wierszy to 50 sekund samego czekania. Paczka, czyli `batch`, wysyła wiele poleceń naraz i czeka rzadko.' },
    { naglowek: 'Batch jako wysyłka paczek listowych', nowyNaglowek: 'Zakupy na schodach', tekst: 'Mieszkasz na czwartym piętrze i masz 20 słoików w samochodzie. Możesz wejść 20 razy z jednym słoikiem albo raz z pełną skrzynką. Słoiki są te same, tylko schodów mniej. Skrzynki z 500 słoikami już nie uniesiesz, dlatego dzielisz na porcje.' },
    { naglowek: 'Pojedyncze wywołania kontra jedna paczka', nowyNaglowek: 'Ile razy czekasz', tekst: 'Przykład dla sieci, w której droga tam i z powrotem trwa 1 ms:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Czekanie na sieć przy 50 000 wierszy',
      alt: 'Po jednym wierszu jest 50 000 podróży i 50 sekund czekania. Paczki po 1000 to 50 podróży i 0,05 sekundy.',
      tables: [{ name: 'droga tam i z powrotem: 1 ms', cols: ['sposób', 'podróże', 'samo czekanie'], rows: [['po jednym', '50 000', '50 s'], ['paczki po 100', '500', '0,5 s'], ['paczki po 1000', '50', '0,05 s'], ['paczki po 5000', '10', '0,01 s']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }], note: 'Między 1000 a 5000 zysk jest już mały, a rośnie zużycie pamięci.' }] } },
    { naglowek: 'Wariant z batchem', nowyNaglowek: 'Praktyka: paczka w transakcji', tekst: '`addBatch()` tylko odkłada wartości. Do bazy jadą przy `executeBatch()`:', kod: `connection.setAutoCommit(false);
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
    for (Product product : products) {
        statement.setString(1, product.code());
        statement.setInt(2, product.price());
        statement.addBatch();                    // odłóż do skrzynki
    }
    int[] results = statement.executeBatch();    // zanieś; jedna liczba na każde polecenie
}
connection.commit();` },
    { naglowek: 'clearBatch() i Statement.addBatch(sql)', nowyNaglowek: 'Praktyka: porcje i ostatnia niepełna', tekst: 'Wysyłaj co 1000, a po pętli resztę. O tej reszcie najłatwiej zapomnieć:', kod: `int waiting = 0;
for (String line : (Iterable<String>) lines::iterator) {
    Product product = parse(line);
    statement.setString(1, product.code());
    statement.setInt(2, product.price());
    statement.addBatch();
    if (++waiting == 1000) {
        statement.executeBatch();   // opróżnia skrzynkę
        connection.commit();
        waiting = 0;
    }
}
if (waiting > 0) {                  // np. ostatnie 300 wierszy
    statement.executeBatch();
    connection.commit();
}` },
    { naglowek: 'Cykl życia paczki', nowyNaglowek: 'Droga jednego pliku', tekst: 'Dobry import odkłada złe wiersze na bok i pamięta, gdzie skończył:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Import pliku krok po kroku',
      alt: 'Wiersz z pliku jest sprawdzany w Javie, trafia do porcji, porcja jedzie do bazy i jest zatwierdzana razem z numerem ostatniego wiersza.',
      steps: [{ code: 'plik', lines: ['wiersz', 'po wierszu'], tone: 'net' }, { code: 'sprawdź', lines: ['zły idzie', 'na listę'], tone: 'host' }, { code: 'addBatch()', lines: ['porcja', '1000 sztuk'], tone: 'net' }, { code: 'executeBatch()', lines: ['jedna', 'podróż'], tone: 'net' }, { code: 'commit()', lines: ['porcja', 'i jej numer'], tone: 'ok' }], note: 'Po awarii zaczynasz od następnej porcji, a nie od zera.' }] } },
    { naglowek: 'BatchUpdateException i generowane klucze po batchu', nowyNaglowek: 'Gdy jeden wiersz jest zły', tekst: '`executeBatch()` rzuca `BatchUpdateException`. Co się stało z resztą, zależy od bazy: H2 próbuje dalej, PostgreSQL przerywa. Dlatego zawsze używaj transakcji i `rollback()`. Potem możesz wysłać tę porcję po jednym wierszu i znaleźć winnego.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Import cennika, wyciągu z banku, listy uczniów.\n- Nocne przeliczanie i archiwizacja.\n- Spring: `jdbcTemplate.batchUpdate(…)`.\n- Hibernate: ustawienie `hibernate.jdbc.batch_size`.\n- Naprawdę duże pliki: `COPY` w PostgreSQL.' },
    { naglowek: 'Pułapka: jedna ogromna paczka bez podziału na porcje', nowyNaglowek: 'Pułapki', tekst: '- Milion `addBatch()` przed jednym `executeBatch()`: brakuje pamięci.\n- Zapomniana ostatnia porcja: ginie końcówka pliku.\n- Włączony auto-commit: każdy wiersz zatwierdzany osobno.\n- `prepareStatement` w środku pętli: paczka zawsze ma jeden wiersz.\n- Wartość z poprzedniego wiersza zostaje, gdy zapomnisz `setNull`.' },
    { naglowek: 'Import 100 000 wierszy jedną, ogromną paczką', nowyNaglowek: 'Źle: wszystko naraz', tekst: 'Cały plik w pamięci, a błąd na końcu kasuje godzinę pracy:', kod: `List<String> lines = Files.readAllLines(file);       // cały plik w pamięci
for (String line : lines) {
    PreparedStatement statement = connection.prepareStatement(sql); // nowe w każdym obrocie
    bind(statement, parse(line));
    statement.addBatch();
    statement.executeBatch();                        // „paczka” z jednym wierszem
}
connection.commit();                                 // dopiero tu, po całości` },
    { naglowek: 'Poprawka: import w porcjach z osobną transakcją każdej', nowyNaglowek: 'Dobrze: porcje z pamięcią postępu', tekst: 'Numer ostatniego wiersza zapisuje się w tej samej transakcji co porcja:', kod: `try (Stream<String> lines = Files.lines(file)) {      // czyta po kawałku
    // jedno prepareStatement przed pętlą, a dla każdej porcji:
    statement.executeBatch();
    saveProgress(connection, fileName, lastLine);    // UPDATE importy SET wiersz = ?
    connection.commit();                             // oba albo żadne
}
// start: long done = loadProgress(connection, fileName); lines.skip(done)` },
    { naglowek: 'Katalog: kluczowe metody batcha', nowyNaglowek: 'Ściąga', tekst: 'Metody i liczby, które możesz zobaczyć:', kod: `statement.addBatch()        odłóż bieżące parametry
statement.executeBatch()    wyślij, opróżnij, oddaj int[]
statement.clearBatch()      wyrzuć odłożone bez wysyłania
statement.addBatch(sql)     tylko zwykły Statement: różne polecenia

wynik >= 0   tyle wierszy zmieniło polecenie
wynik -2     SUCCESS_NO_INFO: udało się, liczby brak
wynik -3     EXECUTE_FAILED: to polecenie się nie udało

PostgreSQL:  reWriteBatchedInserts=true w adresie bazy
MySQL:       rewriteBatchedStatements=true` },
    { naglowek: 'Kiedy batch, kiedy chunking', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Kilka wierszy: zwykłe `executeUpdate()`.\n- Setki i więcej: paczki po 500–1000.\n- Zmiana wielu wierszy tą samą regułą: jeden `UPDATE … WHERE`, bez pętli.\n- Miliony z pliku: `COPY` albo tabela pośrednia.\n- Złe wiersze możliwe: porcje i lista odrzuconych.' },
    { naglowek: 'Podsumowanie', tekst: 'Paczka oszczędza podróże do bazy. Przygotuj polecenie raz, odkładaj przez `addBatch()` i wysyłaj co około 1000 wierszy w transakcji. Pamiętaj o ostatniej niepełnej porcji. Zapisuj postęp razem z danymi, a złe wiersze odkładaj z powodem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dodaj pięć produktów jedną paczką i wypisz wynik każdego polecenia.', hint: 'addBatch() w pętli, executeBatch() po niej.', solution: M(PSQL, `try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
    for (int i = 1; i <= 5; i++) {
        statement.setString(1, "P" + i);
        statement.setInt(2, i * 10);
        statement.addBatch();
    }
    System.out.println(Arrays.toString(statement.executeBatch())); // [1, 1, 1, 1, 1]
}`, '', ['java.util.Arrays']) },
    2: { prompt: 'Sprawdź, że addBatch() niczego jeszcze nie zapisuje.', hint: 'Policz wiersze przed i po executeBatch().', solution: M(PSQL, `try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES ('A', 5)")) {
    statement.addBatch();
    System.out.println("po addBatch: " + ${ILE});     // [0]
    statement.executeBatch();
    System.out.println("po executeBatch: " + ${ILE}); // [1]
}`, RUN) },
    3: { prompt: 'Odłóż trzy wiersze, wyrzuć je przez clearBatch() i wyślij pustą paczkę.', hint: 'Pusta paczka oddaje pustą tablicę.', solution: M(PSQL, `try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?, 5)")) {
    for (String code : List.of("A", "B", "C")) {
        statement.setString(1, code);
        statement.addBatch();
    }
    statement.clearBatch();
    System.out.println("wysłane: " + statement.executeBatch().length + ", w tabeli " + ${ILE}); // 0, [0]
}`, RUN) },
    4: { prompt: 'Wyślij 2350 wierszy porcjami po 1000 i wypisz wielkość każdej porcji.', hint: 'Po pętli zostanie 350.', solution: M(PSQL, `connection.setAutoCommit(false);
List<Integer> sizes = new ArrayList<>();
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
    int waiting = 0;
    for (Product product : sample(2350)) {
        statement.setString(1, product.code());
        statement.setInt(2, product.price());
        statement.addBatch();
        if (++waiting == 1000) {
            sizes.add(statement.executeBatch().length);
            waiting = 0;
        }
    }
    if (waiting > 0) sizes.add(statement.executeBatch().length); // ostatnia, niepełna
}
connection.commit();
System.out.println(sizes + ", w tabeli " + ${ILE}); // [1000, 1000, 350], [2350]`, RUN + PROD + SAMPLE, ['java.util.stream.IntStream']) },
    5: { prompt: 'Napisz metodę, która dzieli listę na porcje. Sprawdź listę pustą i niepodzielną.', hint: 'subList(od, min(od + rozmiar, koniec)).', solution: A(`static <T> List<List<T>> portions(List<T> all, int size) {
    if (size < 1) throw new IllegalArgumentException("Rozmiar porcji musi być dodatni"); // inaczej pętla bez końca
    List<List<T>> result = new ArrayList<>();
    for (int from = 0; from < all.size(); from += size) result.add(all.subList(from, Math.min(from + size, all.size())));
    return result;
}

`, `System.out.println(portions(List.of(1, 2, 3, 4, 5), 2)); // [[1, 2], [3, 4], [5]]
System.out.println(portions(List.of(1, 2), 10));         // [[1, 2]]
System.out.println(portions(List.of(), 3));              // []`) },
    6: { prompt: 'Zmień saldo czterech kont jedną paczką. Znajdź w wyniku numer, którego nie ma.', hint: 'Wynik 0 to brak wiersza, a nie wyjątek.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); INSERT INTO konta VALUES (1, 10), (2, 20), (3, 30);', `int[] ids = {1, 2, 77, 3};
try (PreparedStatement statement = connection.prepareStatement("UPDATE konta SET saldo = saldo + 5 WHERE id = ?")) {
    for (int id : ids) {
        statement.setInt(1, id);
        statement.addBatch();
    }
    int[] results = statement.executeBatch();
    for (int i = 0; i < ids.length; i++) if (results[i] == 0) System.out.println("nie ma konta " + ids[i]);
}
System.out.println(texts(connection, "SELECT saldo FROM konta ORDER BY id"));`, RUN) },
    7: { prompt: 'Wyślij w jednej paczce różne polecenia przez zwykły Statement.', hint: 'statement.addBatch("…"), tylko stałe napisy z kodu.', solution: M(PSQL, `connection.setAutoCommit(false);
try (Statement statement = connection.createStatement()) {
    statement.addBatch("INSERT INTO produkty VALUES ('A', 5), ('B', 7)");
    statement.addBatch("UPDATE produkty SET cena = cena * 2");
    statement.addBatch("DELETE FROM produkty WHERE kod = 'A'");
    System.out.println(Arrays.toString(statement.executeBatch())); // [2, 2, 1]
}
connection.commit();
System.out.println(texts(connection, "SELECT kod || ' ' || cena FROM produkty")); // [B 14]`, RUN, ['java.util.Arrays']) },
    8: { prompt: 'Policz podróże: ile razy woła bazę wersja po jednym, a ile wersja z paczkami po 100.', hint: 'Owiń PreparedStatement przez Proxy i licz execute….', solution: M(PSQL, `int[] trips = {0};
try (PreparedStatement real = connection.prepareStatement("INSERT INTO produkty VALUES (?, 5)")) {
    PreparedStatement counted = (PreparedStatement) Proxy.newProxyInstance(PreparedStatement.class.getClassLoader(), new Class<?>[]{PreparedStatement.class}, (proxy, method, values) -> {
        if (method.getName().startsWith("execute")) trips[0]++;
        return method.invoke(real, values);
    });
    for (int i = 0; i < 500; i++) {
        counted.setString(1, "A" + i);
        counted.executeUpdate();
    }
    System.out.println("po jednym: " + trips[0]); // 500
    trips[0] = 0;
    for (int i = 1; i <= 500; i++) {
        counted.setString(1, "B" + i);
        counted.addBatch();
        if (i % 100 == 0) counted.executeBatch();
    }
    System.out.println("paczkami: " + trips[0]);  // 5
}`, '', ['java.lang.reflect.Proxy']) },
    9: { prompt: 'Udaj sieć z opóźnieniem 2 ms na podróż i porównaj oba sposoby dla 200 wierszy.', hint: 'Thread.sleep(2) przed każdym wysłaniem.', solution: M('CREATE TABLE liczby (n INT);', `long[] ms = new long[2];
for (int variant = 0; variant < 2; variant++) {
    long start = System.nanoTime();
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) {
        for (int i = 1; i <= 200; i++) {
            statement.setInt(1, i);
            statement.addBatch();
            if (variant == 0 || i % 100 == 0) { // porcja 1 albo 100
                Thread.sleep(2); // droga do bazy
                statement.executeBatch();
            }
        }
    }
    ms[variant] = (System.nanoTime() - start) / 1_000_000;
}
System.out.println("paczki co najmniej 5 razy szybsze: " + (ms[0] >= 5 * ms[1])); // true
// H2 w pamięci nie ma sieci, dlatego bez udawania różnica byłaby mała`) },
    10: { prompt: 'W porcji jest duplikat. Cofnij ją i sprawdź, że wcześniejsza porcja została.', hint: 'commit() po każdej porcji, rollback() po błędzie.', solution: M(PSQL, `connection.setAutoCommit(false);
List<Product> all = List.of(new Product("A", 1), new Product("B", 2), new Product("C", 3), new Product("A", 4), new Product("D", 5), new Product("E", 6));
for (List<Product> portion : portions(all, 2)) {
    try {
        insertAll(connection, portion);
        connection.commit();
        System.out.println("zapisana " + portion);
    } catch (BatchUpdateException e) {
        connection.rollback();
        System.out.println("cofnięta " + portion);
    }
}
System.out.println(texts(connection, "SELECT kod FROM produkty ORDER BY kod")); // [A, B, D, E], przepadło też dobre C`, RUN + PROD, BUE) },
    11: { prompt: 'Nie trać dobrych wierszy: nieudaną porcję wyślij jeszcze raz po jednym i zapisz powody.', hint: 'Druga próba z auto-commit albo punktami zapisu.', solution: M(PSQL, `connection.setAutoCommit(false);
List<Product> all = List.of(new Product("A", 1), new Product("B", 2), new Product("C", 3), new Product("A", 4), new Product("D", -5), new Product("E", 6));
Map<String, String> rejected = new LinkedHashMap<>();
for (List<Product> portion : portions(all, 3)) {
    try {
        insertAll(connection, portion);
        connection.commit();
    } catch (BatchUpdateException e) {
        connection.rollback();
        for (Product product : portion) { // wolno, ale tylko dla tej porcji
            try {
                insertAll(connection, List.of(product));
                connection.commit();
            } catch (BatchUpdateException one) {
                connection.rollback();
                rejected.put(product.toString(), one.getSQLState());
            }
        }
    }
}
System.out.println("zapisane " + ${ILE} + ", odrzucone " + rejected); // [4] i dwa powody`, RUN + PROD, BUE) },
    12: { prompt: 'Odczytaj getUpdateCounts() po błędzie i wypisz, co stało się z każdym wierszem w H2.', hint: 'EXECUTE_FAILED to -3. Bez transakcji udane wiersze zostają.', solution: M(PSQL, `List<Product> products = List.of(new Product("A", 1), new Product("A", 2), new Product("B", -1), new Product("C", 3));
try {
    insertAll(connection, products);
} catch (BatchUpdateException e) {
    int[] counts = e.getUpdateCounts();
    for (int i = 0; i < counts.length; i++) System.out.println(products.get(i).code() + (counts[i] == Statement.EXECUTE_FAILED ? " odrzucony" : " zapisany"));
    for (SQLException next = e.getNextException(); next != null; next = next.getNextException()) System.out.println("powód " + next.getSQLState());
}
System.out.println(texts(connection, "SELECT kod FROM produkty ORDER BY kod")); // [A, C], bo był auto-commit`, RUN + PROD, BUE) },
    13: { prompt: 'Sprawdzaj wiersze pliku w Javie, zanim trafią do paczki. Złe wypisz z numerem.', hint: 'Porcja nie może się cofać przez literówkę w cenie.', solution: M(PSQL, `List<String> file = List.of("P1;10", "P2;abc", ";5", "P3;-1", "P4;40");
List<Product> good = new ArrayList<>();
for (int line = 1; line <= file.size(); line++) {
    try {
        good.add(parse(file.get(line - 1)));
    } catch (IllegalArgumentException e) { // NumberFormatException też tu wpada
        System.out.println("wiersz " + line + ": " + e.getMessage());
    }
}
insertAll(connection, good);
System.out.println("zapisane " + ${ILE});`, RUN + PROD + `static Product parse(String line) {
    String[] parts = line.split(";", -1);
    if (parts.length != 2 || parts[0].isBlank()) throw new IllegalArgumentException("brak kodu");
    int price = Integer.parseInt(parts[1]);
    if (price <= 0) throw new IllegalArgumentException("cena " + price);
    return new Product(parts[0], price);
}

`) },
    14: { prompt: 'Czytaj duży plik po kawałku i trzymaj w pamięci tylko jedną porcję.', hint: 'Files.lines w try i iterator().', solution: M('CREATE TABLE liczby (n INT);', `Path file = Files.createTempFile("liczby", ".txt");
Files.write(file, IntStream.rangeClosed(1, 5500).mapToObj(String::valueOf).toList());
connection.setAutoCommit(false);
int waiting = 0, sent = 0;
try (Stream<String> lines = Files.lines(file); PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) {
    for (Iterator<String> it = lines.iterator(); it.hasNext(); ) {
        statement.setInt(1, Integer.parseInt(it.next()));
        statement.addBatch();
        if (++waiting == 1000 || !it.hasNext()) { // drugi warunek załatwia ostatnią porcję
            statement.executeBatch();
            connection.commit();
            sent++;
            waiting = 0;
        }
    }
} finally {
    Files.delete(file);
}
System.out.println("porcji " + sent + ", suma " + texts(connection, "SELECT SUM(n) FROM liczby")); // 6, [15127750]`, RUN, ['java.util.Iterator', 'java.util.stream.IntStream']) },
    15: { prompt: 'Zapisuj postęp razem z porcją. Przerwij import w połowie i wznów bez powtórek.', hint: 'Tabela importy z numerem ostatniego wiersza, w tej samej transakcji.', solution: M('CREATE TABLE liczby (n INT PRIMARY KEY); CREATE TABLE importy (plik VARCHAR(20) PRIMARY KEY, wiersz INT); INSERT INTO importy VALUES (\'dane.txt\', 0);', `List<Integer> file = IntStream.rangeClosed(1, 1000).boxed().toList();
connection.setAutoCommit(false);
try {
    importFrom(connection, file, 650); // awaria przy wierszu 650
} catch (IllegalStateException e) {
    connection.rollback();
    System.out.println(e.getMessage() + ", zapisane do " + texts(connection, "SELECT wiersz FROM importy")); // [600]
}
importFrom(connection, file, -1);
System.out.println("na koniec " + texts(connection, "SELECT COUNT(*) FROM liczby")); // [1000]`, RUN + `static void importFrom(Connection connection, List<Integer> file, int crashAt) throws SQLException {
    int done = Integer.parseInt(texts(connection, "SELECT wiersz FROM importy WHERE plik = 'dane.txt'").get(0));
    for (int from = done; from < file.size(); from += 200) {
        int to = Math.min(from + 200, file.size());
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) {
            for (int n : file.subList(from, to)) {
                if (n == crashAt) throw new IllegalStateException("awaria");
                statement.setInt(1, n);
                statement.addBatch();
            }
            statement.executeBatch();
        }
        run(connection, "UPDATE importy SET wiersz = ? WHERE plik = 'dane.txt'", to);
        connection.commit(); // dane i postęp razem
    }
}

`, ['java.util.stream.IntStream']) },
    16: { prompt: 'Wczytaj cennik drugi raz: istniejące produkty mają zmienić cenę, nowe się dodać.', hint: 'W H2: MERGE INTO produkty KEY (kod) VALUES (?, ?).', solution: M(PSQL, `for (List<Product> file : List.of(List.of(new Product("A", 10), new Product("B", 20)), List.of(new Product("B", 25), new Product("C", 30)))) {
    try (PreparedStatement statement = connection.prepareStatement("MERGE INTO produkty KEY (kod) VALUES (?, ?)")) {
        for (Product product : file) {
            statement.setString(1, product.code());
            statement.setInt(2, product.price());
            statement.addBatch();
        }
        statement.executeBatch();
    }
    System.out.println(texts(connection, "SELECT kod || '=' || cena FROM produkty ORDER BY kod"));
}
// PostgreSQL: INSERT … ON CONFLICT (kod) DO UPDATE SET cena = EXCLUDED.cena`, RUN + PROD) },
    17: { prompt: 'Odbierz numery nadane przez bazę po paczce i połącz je z wierszami.', hint: 'RETURN_GENERATED_KEYS. Kolejność kluczy to kolejność addBatch().', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20));', `List<String> customers = List.of("Anna", "Olek", "Ewa");
Map<String, Integer> numbers = new LinkedHashMap<>();
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
    for (String customer : customers) {
        statement.setString(1, customer);
        statement.addBatch();
    }
    statement.executeBatch();
    try (ResultSet keys = statement.getGeneratedKeys()) {
        for (String customer : customers) {
            keys.next();
            numbers.put(customer, keys.getInt(1));
        }
    }
}
System.out.println(numbers); // {Anna=1, Olek=2, Ewa=3}
// działa w H2, PostgreSQL i MySQL, ale nie każda baza oddaje klucze po paczce`) },
    18: { prompt: 'Zapisz zamówienia i ich pozycje: najpierw paczka nagłówków, potem paczka pozycji.', hint: 'Numery z pierwszej paczki wstaw do drugiej.', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20)); CREATE TABLE pozycje (nr INT REFERENCES zamowienia (nr), towar VARCHAR(20));', `record Order(String customer, List<String> items) {
}
List<Order> orders = List.of(new Order("Anna", List.of("kubek", "talerz")), new Order("Olek", List.of("miska")));
connection.setAutoCommit(false);
try (PreparedStatement header = connection.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?)", Statement.RETURN_GENERATED_KEYS);
     PreparedStatement item = connection.prepareStatement("INSERT INTO pozycje VALUES (?, ?)")) {
    for (Order order : orders) {
        header.setString(1, order.customer());
        header.addBatch();
    }
    header.executeBatch();
    try (ResultSet keys = header.getGeneratedKeys()) {
        for (Order order : orders) {
            keys.next();
            item.setInt(1, keys.getInt(1)); // ten sam numer dla wszystkich pozycji
            for (String name : order.items()) {
                item.setString(2, name);
                item.addBatch();
            }
        }
    }
    System.out.println("pozycji " + item.executeBatch().length); // 3, w dwóch podróżach zamiast pięciu
}
connection.commit();
System.out.println(texts(connection, "SELECT klient || ': ' || towar FROM zamowienia JOIN pozycje USING (nr) ORDER BY zamowienia.nr, towar"));`, RUN) },
    19: { prompt: 'Pokaż błąd z zapomnianym parametrem: wartość z poprzedniego wiersza trafia do następnego.', hint: 'Parametry zostają po addBatch(). Pomaga setObject(…, null) albo clearParameters().', solution: M('CREATE TABLE klienci (imie VARCHAR(20), telefon VARCHAR(20));', `String[][] people = {{"Anna", "111"}, {"Olek", null}};
for (boolean correct : new boolean[]{false, true}) {
    run(connection, "DELETE FROM klienci");
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO klienci VALUES (?, ?)")) {
        for (String[] person : people) {
            statement.setString(1, person[0]);
            if (correct || person[1] != null) statement.setString(2, person[1]); // null też trzeba ustawić
            statement.addBatch();
        }
        statement.executeBatch();
    }
    System.out.println((correct ? "dobrze: " : "źle:    ") + texts(connection, "SELECT imie || ' ' || COALESCE(telefon, 'brak') FROM klienci ORDER BY imie"));
}`, RUN) },
    20: { prompt: 'Podnieś ceny 10 procent wszystkim produktom. Porównaj paczkę z jednym UPDATE.', hint: 'Ta sama reguła dla wszystkich nie potrzebuje pętli.', solution: M(PSQL, `insertAll(connection, sample(1000));
int commands = 0;
try (PreparedStatement statement = connection.prepareStatement("UPDATE produkty SET cena = cena * 11 / 10 WHERE kod = ?")) {
    for (Product product : sample(1000)) {
        statement.setString(1, product.code());
        statement.addBatch();
        commands++;
    }
    statement.executeBatch();
}
System.out.println("paczka: poleceń " + commands);
System.out.println("jeden UPDATE: wierszy " + run(connection, "UPDATE produkty SET cena = cena * 11 / 10")); // 1000 jednym poleceniem`, RUN + PROD + SAMPLE, ['java.util.stream.IntStream']) },
    21: { prompt: 'Załaduj plik do tabeli pośredniej, a potem jednym SQL dodaj nowe i popraw istniejące.', hint: 'UPDATE z podzapytaniem i INSERT … SELECT z NOT EXISTS.', solution: M(PSQL + " INSERT INTO produkty VALUES ('A', 10), ('B', 20); CREATE TABLE plik (kod VARCHAR(10), cena INT);", `connection.setAutoCommit(false);
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO plik VALUES (?, ?)")) { // bez reguł, więc nic nie odpadnie
    for (Product product : List.of(new Product("B", 25), new Product("C", 30), new Product("D", -1))) {
        statement.setString(1, product.code());
        statement.setInt(2, product.price());
        statement.addBatch();
    }
    statement.executeBatch();
}
System.out.println("złe:       " + texts(connection, "SELECT kod FROM plik WHERE cena <= 0"));
run(connection, "DELETE FROM plik WHERE cena <= 0");
System.out.println("poprawione " + run(connection, "UPDATE produkty p SET cena = (SELECT cena FROM plik WHERE kod = p.kod) WHERE kod IN (SELECT kod FROM plik)"));
System.out.println("dodane     " + run(connection, "INSERT INTO produkty SELECT kod, cena FROM plik f WHERE NOT EXISTS (SELECT 1 FROM produkty WHERE kod = f.kod)"));
connection.commit();
System.out.println(texts(connection, "SELECT kod || '=' || cena FROM produkty ORDER BY kod"));`, RUN + PROD) },
    22: { prompt: 'Złóż jeden INSERT z wieloma wierszami VALUES i porównaj go z paczką.', hint: 'Znaki zapytania dopasuj do liczby wierszy.', solution: M(PSQL, `List<Product> products = sample(4);
String marks = String.join(", ", Collections.nCopies(products.size(), "(?, ?)"));
System.out.println("INSERT INTO produkty VALUES " + marks);
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO produkty VALUES " + marks)) {
    int position = 1;
    for (Product product : products) {
        statement.setString(position++, product.code());
        statement.setInt(position++, product.price());
    }
    System.out.println("jedno polecenie, wierszy " + statement.executeUpdate()); // 4
}
// PostgreSQL przyjmuje najwyżej 65535 parametrów, więc tu też potrzebne są porcje`, PROD + SAMPLE, ['java.util.Collections', 'java.util.stream.IntStream']) },
    23: { prompt: 'Usuń stare wpisy porcjami, żeby nie blokować tabeli na długo.', hint: 'DELETE … WHERE id IN (SELECT … LIMIT ?) w pętli.', solution: M('CREATE TABLE logi (id INT PRIMARY KEY, stary BOOLEAN); INSERT INTO logi SELECT x, x <= 2500 FROM SYSTEM_RANGE(1, 3000);', `connection.setAutoCommit(false);
int removed, portions = 0;
do {
    removed = run(connection, "DELETE FROM logi WHERE id IN (SELECT id FROM logi WHERE stary ORDER BY id LIMIT ?)", 1000);
    connection.commit(); // blokady trwają krótko
    if (removed > 0) portions++;
} while (removed > 0);
System.out.println("porcji " + portions + ", zostało " + texts(connection, "SELECT COUNT(*) FROM logi")); // 3, [500]`, RUN) },
    24: { prompt: 'Zrób klasę BatchWriter: przyjmuje wiersze, sama wysyła porcje, a close() wysyła resztę.', hint: 'AutoCloseable. Nie wysyłaj reszty po błędzie.', solution: M('CREATE TABLE liczby (n INT);', `try (BatchWriter writer = new BatchWriter(connection, 400)) {
    for (int i = 0; i < 1000; i++) writer.add(i);
    writer.finish();
    System.out.println("porcji " + writer.portions); // 3
}
System.out.println("w tabeli " + texts(connection, "SELECT COUNT(*) FROM liczby"));`, RUN + `static class BatchWriter implements AutoCloseable {
    private final PreparedStatement statement;
    private final int size;
    private int waiting;
    int portions;

    BatchWriter(Connection connection, int size) throws SQLException {
        statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)");
        this.size = size;
    }

    void add(int number) throws SQLException {
        statement.setInt(1, number);
        statement.addBatch();
        if (++waiting == size) finish();
    }

    void finish() throws SQLException { // jawnie, bo close() nie wie, czy wcześniej był błąd
        if (waiting == 0) return;
        statement.executeBatch();
        waiting = 0;
        portions++;
    }

    @Override
    public void close() throws SQLException {
        statement.close();
    }
}

`) },
    25: { prompt: 'Napisz ogólne batch: SQL, lista obiektów i lambda ustawiająca parametry.', hint: 'Interfejs Binder<T> z metodą bind(statement, item).', solution: M(PSQL, `int saved = batch(connection, "INSERT INTO produkty VALUES (?, ?)", sample(7), 3, (statement, product) -> {
    statement.setString(1, product.code());
    statement.setInt(2, product.price());
});
System.out.println("zapisane " + saved); // 7
int removed = batch(connection, "DELETE FROM produkty WHERE kod = ?", List.of("P1", "P2", "nie ma"), 3, (statement, code) -> statement.setString(1, code));
System.out.println("usunięte " + removed + ", zostało " + ${ILE}); // 2, [5]`, RUN + PROD + SAMPLE + `interface Binder<T> {
    void bind(PreparedStatement statement, T item) throws SQLException;
}

static <T> int batch(Connection connection, String sql, List<T> items, int size, Binder<T> binder) throws SQLException {
    int changed = 0;
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < items.size(); i++) {
            binder.bind(statement, items.get(i));
            statement.addBatch();
            if ((i + 1) % size == 0 || i + 1 == items.size()) {
                for (int count : statement.executeBatch()) changed += Math.max(count, 0); // -2 to „udało się, liczby brak”
            }
        }
    }
    return changed;
}

`, ['java.util.stream.IntStream']) },
    26: { prompt: 'Wykryj w paczce UPDATE z kolumną wersja, których wierszy nie udało się zmienić.', hint: 'Zero w wyniku znaczy: ktoś był szybszy.', solution: M('CREATE TABLE produkty (kod VARCHAR(10) PRIMARY KEY, cena INT, wersja INT); INSERT INTO produkty VALUES (\'A\', 10, 0), (\'B\', 20, 3), (\'C\', 30, 0);', `connection.setAutoCommit(false);
List<String> codes = List.of("A", "B", "C"), conflicts = new ArrayList<>();
try (PreparedStatement statement = connection.prepareStatement("UPDATE produkty SET cena = cena + 1, wersja = wersja + 1 WHERE kod = ? AND wersja = 0")) {
    for (String code : codes) {
        statement.setString(1, code);
        statement.addBatch();
    }
    int[] results = statement.executeBatch();
    for (int i = 0; i < results.length; i++) if (results[i] == 0) conflicts.add(codes.get(i));
}
connection.commit();
System.out.println("do ponownego obejrzenia: " + conflicts + ", ceny " + texts(connection, "SELECT cena FROM produkty ORDER BY kod")); // [B], [11, 20, 31]`, RUN) },
    27: { prompt: 'Usuń z listy powtórki, zanim trafią do bazy. Zostaw ostatnią cenę każdego produktu.', hint: 'LinkedHashMap po kodzie. Baza nie zna powtórek wewnątrz pliku.', solution: M(PSQL, `List<Product> file = List.of(new Product("A", 1), new Product("B", 2), new Product("A", 3));
Map<String, Product> unique = new LinkedHashMap<>();
for (Product product : file) {
    Product previous = unique.put(product.code(), product);
    if (previous != null) System.out.println("powtórka " + previous.code() + ": " + previous.price() + " -> " + product.price());
}
insertAll(connection, List.copyOf(unique.values()));
System.out.println(texts(connection, "SELECT kod || '=' || cena FROM produkty ORDER BY kod")); // [A=3, B=2]`, RUN + PROD) },
    28: { prompt: 'Zmierz różne rozmiary porcji przy udawanej sieci i wybierz najmniejszy wystarczająco dobry.', hint: 'Porcje 1, 10, 100, 500. Podróż 1 ms.', solution: M('CREATE TABLE liczby (n INT);', `Map<Integer, Long> times = new TreeMap<>();
for (int size : new int[]{1, 10, 100, 500}) {
    long start = System.nanoTime();
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO liczby VALUES (?)")) {
        for (int i = 1; i <= 500; i++) {
            statement.setInt(1, i);
            statement.addBatch();
            if (i % size == 0) {
                Thread.sleep(1);
                statement.executeBatch();
            }
        }
    }
    times.put(size, (System.nanoTime() - start) / 1_000_000);
}
System.out.println("rozmiary " + times.keySet());
System.out.println("skok 1 -> 10 większy niż 100 -> 500: " + (times.get(1) - times.get(10) > times.get(100) - times.get(500))); // true
// wypisz times: kolejne powiększanie daje coraz mniej`) },
    29: { prompt: 'Napisz test importu: pusty plik, dokładnie jedna porcja, porcja i jeden, zły wiersz.', hint: 'Najwięcej błędów siedzi na granicach porcji.', solution: M(PSQL, `connection.setAutoCommit(false);
for (int count : new int[]{0, 1, 3, 4, 6, 7}) {
    for (List<Product> portion : portions(sample(count), 3)) insertAll(connection, portion);
    boolean ok = ${ILE}.equals(List.of(String.valueOf(count)));
    System.out.println((ok ? "OK   " : "BŁĄD ") + count + " wierszy");
    connection.rollback(); // czysto dla następnego przypadku
}
try {
    insertAll(connection, List.of(new Product("X", 1), new Product("X", 2)));
    System.out.println("BŁĄD duplikat przeszedł");
} catch (BatchUpdateException e) {
    connection.rollback();
    System.out.println(${ILE}.equals(List.of("0")) ? "OK   duplikat cofa porcję" : "BŁĄD coś zostało");
}`, RUN + PROD + SAMPLE, [...BUE, 'java.util.stream.IntStream']) },
    30: { prompt: 'Złóż import cennika: sprawdzanie w Javie, porcje, wiersz po wierszu po błędzie, postęp i raport.', hint: 'Połącz zadania 11, 13, 15 i 16.', solution: M(PSQL + ' CREATE TABLE importy (plik VARCHAR(20) PRIMARY KEY, wiersz INT);', `connection.setAutoCommit(false);
List<String> file = List.of("A;10", "B;x", "C;30", "ZA-DLUGI-KOD;5", "D;40", "A;15", "E;50");
Import first = new Import(connection, "cennik.csv", 3);
first.run(file);
System.out.println("zapisane " + first.saved + ", odrzucone " + first.rejected);
System.out.println(texts(connection, "SELECT kod || '=' || cena FROM produkty ORDER BY kod")); // A ma nowszą cenę
Import again = new Import(connection, "cennik.csv", 3);
again.run(file);
System.out.println("drugi raz: zapisane " + again.saved); // 0, plik już wczytany`, RUN + PROD + `static class Import {
    final Connection connection;
    final String name;
    final int size;
    final Map<Integer, String> rejected = new TreeMap<>();
    int saved;

    Import(Connection connection, String name, int size) {
        this.connection = connection;
        this.name = name;
        this.size = size;
    }

    void run(List<String> lines) throws SQLException {
        List<String> progress = texts(connection, "SELECT wiersz FROM importy WHERE plik = ?", name);
        int done = progress.isEmpty() ? 0 : Integer.parseInt(progress.get(0));
        for (int from = done; from < lines.size(); from += size) {
            int to = Math.min(from + size, lines.size());
            Map<Integer, Product> good = new LinkedHashMap<>();
            for (int i = from; i < to; i++) {
                String[] parts = lines.get(i).split(";");
                try {
                    good.put(i + 1, new Product(parts[0], Integer.parseInt(parts[1])));
                } catch (RuntimeException e) {
                    rejected.put(i + 1, "zły zapis");
                }
            }
            try {
                merge(good.values());
                finish(to);
                saved += good.size();
            } catch (SQLException e) {
                connection.rollback();
                oneByOne(good);
                finish(to);
            }
        }
    }

    private void oneByOne(Map<Integer, Product> portion) throws SQLException {
        for (Map.Entry<Integer, Product> entry : portion.entrySet()) {
            Savepoint before = connection.setSavepoint();
            try {
                merge(List.of(entry.getValue()));
                saved++;
            } catch (SQLException e) {
                connection.rollback(before);
                rejected.put(entry.getKey(), e.getSQLState());
            }
        }
    }

    private void merge(Collection<Product> products) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("MERGE INTO produkty KEY (kod) VALUES (?, ?)")) {
            for (Product product : products) {
                statement.setString(1, product.code());
                statement.setInt(2, product.price());
                statement.addBatch();
            }
            statement.executeBatch();
        }
    }

    private void finish(int line) throws SQLException {
        Main.run(connection, "MERGE INTO importy KEY (plik) VALUES (?, ?)", name, line);
        connection.commit();
    }
}

`, ['java.sql.Savepoint', 'java.util.Collection']) },
  },
  quiz: {
    1: Q('B', 'Co najbardziej przyspiesza paczka?', ['Zapis wiersza na dysk przez bazę', 'Czekanie na odpowiedź po każdym poleceniu', 'Sprawdzanie reguł tabeli', 'Kompilację programu w Javie'], 'Podróży do bazy jest mniej, więc mniej czekasz. Samo dodanie wiersza trwa tyle samo.'),
    2: Q('D', 'Co robi addBatch()?', ['Wysyła wiersz do bazy', 'Zatwierdza porcję', 'Zakłada nową tabelę', 'Odkłada bieżące parametry na później'], 'Do bazy pojadą dopiero przy executeBatch(). Bez niego w tabeli nic się nie pojawi.'),
    3: Q('A', 'Co oddaje executeBatch()?', ['Tablicę: ile wierszy zmieniło każde polecenie', 'Jedną liczbę: sumę wszystkich zmienionych wierszy', 'ResultSet z dodanymi wierszami', 'true, jeśli cała paczka się udała'], 'Kolejność jest taka jak przy addBatch(). Wynik 0 przy UPDATE znaczy, że takiego wiersza nie było.'),
    4: J('C', 'Co wypisze:', ['3', '1', '0', 'Błąd'], 'Nikt nie zawołał executeBatch(). Trzy wiersze zostały odłożone i przepadły razem z zamkniętym poleceniem.', ps(INS, 'for (int i = 1; i <= 3; i++) {\n    statement.setInt(1, i);\n    statement.addBatch();\n}') + '\n' + COUNT, [T1]),
    5: J('A', 'Co wypisze:', ['3', '1', '0', 'Błąd'], 'Każde addBatch() to osobne polecenie, więc w tabeli są trzy wiersze.', ps(INS, 'for (int i = 1; i <= 3; i++) {\n    statement.setInt(1, i);\n    statement.addBatch();\n}\nstatement.executeBatch();') + '\n' + COUNT, [T1]),
    6: J('D', 'Co wypisze:', ['5', '6', '0', '4'], 'Porcje po 2 wysłały się przy 2 i 4. Piąty wiersz czekał na szósty i nikt go nie wysłał: brakuje executeBatch() po pętli.', ps(INS, 'for (int i = 1; i <= 5; i++) {\n    statement.setInt(1, i);\n    statement.addBatch();\n    if (i % 2 == 0) statement.executeBatch();\n}') + '\n' + COUNT, [T1]),
    7: J('B', 'Co wypisze:', ['2 1', '2 0', '0 0', 'Błąd'], 'executeBatch() opróżnia paczkę. Drugie wywołanie nie ma już czego wysyłać i oddaje pustą tablicę.', ps(INS, 'statement.setInt(1, 1);\nstatement.addBatch();\nstatement.setInt(1, 2);\nstatement.addBatch();\nSystem.out.println(statement.executeBatch().length);\nSystem.out.println(statement.executeBatch().length);'), [T1]),
    8: J('C', 'Co wypisze:', ['1', 'Błąd', '0', '2'], 'clearBatch() wyrzucił odłożone wiersze bez wysyłania.', ps(INS, 'statement.setInt(1, 1);\nstatement.addBatch();\nstatement.clearBatch();\nSystem.out.println(statement.executeBatch().length);'), [T1]),
    9: J('A', 'Co wypisze:', ['1 0 1', '1 1 1', '1 1', 'Błąd'], 'Konta 9 nie ma, więc drugie polecenie zmieniło 0 wierszy. To nie wyjątek, trzeba to sprawdzić samemu.', ps('UPDATE konta SET saldo = 0 WHERE id = ?', 'for (int id : new int[]{1, 9, 2}) {\n    statement.setInt(1, id);\n    statement.addBatch();\n}\nfor (int count : statement.executeBatch()) System.out.println(count);'), [T2]),
    10: J('D', 'Co się stanie?', ['Wypisze 2', 'Wypisze 1', 'Wypisze 0', 'BatchUpdateException z kodem 23505'], 'Dwa razy ten sam klucz główny. W H2 wyjątek z paczki ma kod pierwszego błędu.', ps(INS, 'statement.setInt(1, 7);\nstatement.addBatch();\nstatement.addBatch();\nSystem.out.println(statement.executeBatch().length);'), [T1], { ocz: 'BLAD 23505' }),
    11: J('B', 'Ile wierszy zostanie w H2 (auto-commit)?', ['3', '2', '0', '1'], 'H2 próbuje wszystkich i odrzuca tylko powtórkę. PostgreSQL zachowa się inaczej, dlatego używaj transakcji.', 'try (PreparedStatement statement = connection.prepareStatement("' + INS + '")) {\n    for (int n : new int[]{1, 1, 2}) {\n        statement.setInt(1, n);\n        statement.addBatch();\n    }\n    statement.executeBatch();\n} catch (java.sql.BatchUpdateException e) { }\n' + COUNT, [T1]),
    12: J('C', 'Ile wierszy zostanie?', ['3', '2', '0', '1'], 'rollback() cofnął całą porcję, także udane wiersze. Wynik jest taki sam w każdej bazie.', 'connection.setAutoCommit(false);\ntry (PreparedStatement statement = connection.prepareStatement("' + INS + '")) {\n    for (int n : new int[]{1, 1, 2}) {\n        statement.setInt(1, n);\n        statement.addBatch();\n    }\n    statement.executeBatch();\n    connection.commit();\n} catch (java.sql.BatchUpdateException e) {\n    connection.rollback();\n}\n' + COUNT, [T1]),
    13: J('A', 'Co wypisze w H2:', ['-3', '0', '-2', '1'], 'EXECUTE_FAILED ma wartość -3. Wartość -2 znaczy „udało się, ale nie wiem, ile wierszy”.', 'try (PreparedStatement statement = connection.prepareStatement("' + INS + '")) {\n    for (int n : new int[]{1, 1}) {\n        statement.setInt(1, n);\n        statement.addBatch();\n    }\n    statement.executeBatch();\n} catch (java.sql.BatchUpdateException e) {\n    System.out.println(e.getUpdateCounts()[1]);\n}', [T1]),
    14: J('D', 'Co wypisze:', ['111 null', 'null null', '111', '111 111'], 'Parametr zostaje po addBatch(). Pominięte setString() dało Olkowi telefon Anny, więc null też trzeba ustawić.', ps('INSERT INTO klienci VALUES (?, ?)', 'statement.setString(1, "Anna");\nstatement.setString(2, "111");\nstatement.addBatch();\nstatement.setString(1, "Olek");\nstatement.addBatch();\nstatement.executeBatch();') + '\nResultSet rows = connection.createStatement().executeQuery("SELECT telefon FROM klienci ORDER BY imie");\nwhile (rows.next()) System.out.println(rows.getString(1));', [tab('klienci', 'imie VARCHAR(10), telefon VARCHAR(10)', [])]),
    15: J('B', 'Co wypisze:', ['1 1', '2 1', '3', 'Błąd'], 'Pierwsze polecenie dodało dwa wiersze, drugie usunęło jeden. Zwykły Statement może mieć w paczce różne polecenia.', 'try (Statement statement = connection.createStatement()) {\n    statement.addBatch("INSERT INTO liczby VALUES (1), (2)");\n    statement.addBatch("DELETE FROM liczby WHERE n = 1");\n    for (int count : statement.executeBatch()) System.out.println(count);\n}', [T1]),
    16: J('C', 'Co się stanie?', ['Wypisze 0', 'Wypisze 1', 'SQLException, SELECT nie pasuje do paczki', 'Wypisze null'], 'Paczka jest dla poleceń, które zmieniają dane. Do wielu odczytów użyj IN albo JOIN.', 'try (Statement statement = connection.createStatement()) {\n    statement.addBatch("SELECT * FROM liczby");\n    System.out.println(statement.executeBatch().length);\n}', [T1], { ocz: 'BLAD 90001' }),
    17: J('A', 'Co wypisze:', ['[[1, 2], [3]]', '[[1], [2, 3]]', '[[1, 2, 3]]', 'Błąd'], 'Math.min pilnuje końca listy. Bez niego ostatnia porcja wyszłaby poza zakres.', 'List<Integer> all = List.of(1, 2, 3);\nList<List<Integer>> portions = new ArrayList<>();\nfor (int from = 0; from < all.size(); from += 2) {\n    portions.add(all.subList(from, Math.min(from + 2, all.size())));\n}\nSystem.out.println(portions);'),
    18: J('D', 'Co się stanie?', ['Wypisze 1', 'W tabeli pojawi się wiersz z null zamiast liczby', 'Wypisze 0', 'SQLException, parametr nie jest ustawiony'], 'addBatch() odkłada komplet wartości. Bez setInt() nie ma czego odłożyć.', ps(INS, 'statement.addBatch();\nSystem.out.println(statement.executeBatch().length);'), [T1], { ocz: 'BLAD 90012' }),
    19: Q('B', 'Gdzie powinno stać prepareStatement() przy imporcie?', ['W środku pętli, dla każdego wiersza', 'Przed pętlą, jeden raz', 'Po pętli, tuż przed executeBatch()', 'W bloku finally'], 'W środku pętli każde polecenie jest nowe i ma w paczce tylko jeden wiersz. Zysk znika.'),
    20: Q('D', 'Dlaczego nie zebrać miliona wierszy w jednej paczce?', ['Baza przyjmuje najwyżej tysiąc poleceń dziennie', 'addBatch() działa tylko 1000 razy', 'Wyniki przyjdą w złej kolejności', 'Wszystkie wartości czekają w pamięci programu'], 'Porcja po 500–1000 daje prawie cały zysk. Większe porcje pomagają już niewiele.'),
    21: Q('A', 'Jaki rozmiar porcji wybrać na początek?', ['Około 500–1000, a potem zmierzyć', 'Zawsze 1, bo jest najbezpieczniej', 'Tyle, ile jest wierszy w pliku', 'Dokładnie 7'], 'Najlepsza wartość zależy od sieci i wielkości wiersza. Skok między 1 a 100 jest największy.'),
    22: Q('C', 'Paczki, ale auto-commit jest włączony. Co tracisz?', ['Paczka w ogóle nie zadziała, executeBatch() rzuci wyjątek', 'Wyniki executeBatch() będą puste', 'Porcja może zapisać się częściowo, zwykle też wolniej', 'Nic, to zalecane ustawienie'], 'Zależnie od bazy każdy wiersz może być zatwierdzany osobno. Wyłącz auto-commit i wołaj commit() po porcji.'),
    23: Q('B', 'W porcji 1000 wierszy jeden jest zły. Najrozsądniejsze postępowanie?', ['Pominąć całą porcję bez śladu', 'Cofnąć porcję i wysłać ją po jednym, zapisując powód', 'Powtarzać tę samą porcję bez zmian, dopóki baza jej nie przyjmie', 'Usunąć regułę z tabeli'], 'Wolna droga dotyczy tylko tej porcji. 999 dobrych wierszy zostaje, a zły trafia na listę do poprawy.'),
    24: Q('D', 'PostgreSQL: trzeci wiersz paczki jest zły. Co z czwartym?', ['Zostanie dodany', 'Zostanie dodany po ponowieniu', 'Trafi do osobnej tabeli', 'Nie zostanie wykonany, baza przerwała'], 'W H2 i MySQL (domyślnie) reszta może się wykonać. Nie opieraj programu na tej różnicy, tylko na transakcji.'),
    25: Q('A', 'Import padł w połowie. Co pozwala wznowić go od właściwego miejsca?', ['Numer ostatniego wiersza zapisany razem z porcją', 'Większy limit pamięci programu', 'Wpis w logu serwera z dokładną godziną awarii', 'Ponowne uruchomienie serwera bazy'], 'Postęp i dane muszą być w jednej transakcji. Inaczej po awarii mogą się rozjechać o jedną porcję.'),
    26: Q('C', 'Postęp zapisujesz dopiero po commit() porcji, osobno. Co może się stać?', ['Porcja zniknie', 'Nic, tak jest najlepiej', 'Po awarii ta porcja wczyta się drugi raz', 'Postęp zapisze się dwa razy'], 'Awaria między nimi zostawi dane bez informacji o postępie. Jedna transakcja usuwa ten problem.'),
    27: Q('B', 'Trzeba podnieść wszystkie ceny o 10%. Jak najlepiej?', ['Paczka z UPDATE dla każdego produktu', 'Jeden UPDATE produkty SET cena = cena * 1.1', 'Pobrać listę do Javy, przeliczyć i zapisać od nowa', 'Usunąć tabelę i wczytać plik'], 'Reguła jest ta sama dla wszystkich, więc baza zrobi to jednym poleceniem. Paczka jest dla różnych wartości.'),
    28: Q('D', 'Ten sam cennik przychodzi co noc. Jak nie dostać duplikatów?', ['Usunąć klucz główny z tabeli', 'Złapać wyjątek i zakończyć import', 'Zmieniać kody produktów każdej nocy', 'Użyć MERGE albo ON CONFLICT DO UPDATE'], 'Istniejące wiersze się zmienią, nowe dodadzą. Import można wtedy bezpiecznie powtórzyć.'),
    29: Q('A', 'reWriteBatchedInserts=true w adresie PostgreSQL. Co robi?', ['Łączy wiele INSERT w jedno polecenie z wieloma VALUES', 'Zapisuje pliki paczek na dysku', 'Powtarza nieudane polecenia, dopóki cała paczka się nie uda', 'Zamienia INSERT na UPDATE'], 'Często daje kilkukrotne przyspieszenie. Wyniki mogą wtedy wynosić -2, czyli „udało się, liczby brak”.'),
    30: Q('C', 'Wynik -2 (SUCCESS_NO_INFO) w tablicy. Jak go traktować?', ['Jako błąd', 'Jako dwa wiersze usunięte przez to jedno polecenie', 'Jako udane polecenie bez znanej liczby wierszy', 'Jako polecenie do powtórzenia'], 'Zwykłe sumowanie tablicy da wtedy bzdurę. Do liczenia użyj własnego licznika albo zapytania.'),
    31: Q('B', 'Najszybszy sposób wczytania 20 milionów wierszy do PostgreSQL?', ['20 milionów executeUpdate()', 'Polecenie COPY', 'Paczki po 2 wiersze', 'Zapytanie SELECT'], 'COPY czyta cały strumień danych jednym poleceniem. Z Javy uruchamia go CopyManager ze sterownika.'),
    32: Q('D', 'COPY nie wybacza: jeden zły wiersz i całość przepada. Jak to obejść?', ['Poprawić 20 milionów wierszy ręcznie', 'Wyłączyć bazę na czas importu, żeby nie sprawdzała reguł', 'Podzielić plik po jednym wierszu', 'Wczytać do tabeli pośredniej bez reguł i sprawdzić SQL-em'], 'Kolumny tekstowe przyjmą wszystko. Potem jednym zapytaniem znajdziesz złe wiersze, a dobre przeniesiesz.'),
    33: Q('A', 'Po co tabela pośrednia (staging)?', ['Dane sprawdzasz w bazie, zanim trafią do właściwej tabeli', 'Trzyma kopię haseł użytkowników', 'Zastępuje indeksy w głównej tabeli przy wyszukiwaniu po kodzie', 'Przechowuje wyniki SELECT dla przeglądarki'], 'Klienci widzą do końca stare dane. Podmiana to dwa krótkie polecenia w jednej transakcji.'),
    34: Q('C', 'Files.readAllLines() dla pliku 5 GB. Co się stanie?', ['Plik wczyta się w porcjach', 'Baza dostanie go w całości', 'Zabraknie pamięci', 'Java pominie końcówkę'], 'Files.lines() czyta po kawałku. Zamknij go w try, bo trzyma otwarty plik.'),
    35: Q('B', 'Dwa razy ten sam kod w jednym pliku. Kto to zauważy?', ['Files.lines()', 'UNIQUE w bazie albo Twoja mapa w Javie', 'addBatch()', 'Nikt, to dozwolone'], 'Wcześniejsze sprawdzenie w Javie pozwala wybrać, który wiersz wygrywa. Sam błąd z bazy cofnąłby porcję.'),
    36: Q('D', 'Jak odebrać numery nadane przez bazę po paczce?', ['Przez SELECT MAX(id) zaraz po wysłaniu paczki', 'Z tablicy executeBatch()', 'Przez getUpdateCounts()', 'RETURN_GENERATED_KEYS i getGeneratedKeys()'], 'Dostaniesz tyle wierszy, ile poleceń, w kolejności dodania. MAX(id) pomyli się, gdy ktoś dodaje równocześnie.'),
    37: Q('A', 'Zamówienie i jego pozycje w paczkach. W jakiej kolejności?', ['Najpierw nagłówki, potem pozycje z ich numerami', 'Najpierw pozycje, potem nagłówki', 'Wszystko w jednej paczce, na przemian ze sobą', 'Każda pozycja osobno, bez paczki'], 'Pozycja musi wskazać istniejące zamówienie. Dwie paczki zastępują dziesiątki podróży.'),
    38: Q('C', 'H2 w pamięci pokazuje mały zysk z paczki. Czy na serwerze będzie tak samo?', ['Tak, paczka działa wszędzie jednakowo', 'Nie, na serwerze będzie wolniej niż po jednym', 'Nie, tam dochodzi sieć i zysk jest duży', 'Tak, jeśli serwer ma dużo pamięci'], 'H2 działa w tym samym programie, więc podróży prawie nie ma. Mierz na bazie za siecią.'),
    39: Q('B', 'W pętli wołasz SELECT dla każdego z 1000 numerów. Czy addBatch() pomoże?', ['Tak, paczka działa też dla SELECT', 'Nie, użyj IN, JOIN albo = ANY(?)', 'Tak, ale tylko w H2', 'Nie, trzeba kupić szybszy serwer'], 'executeBatch() nie oddaje wierszy. Jedno zapytanie po całą listę zastąpi tysiąc podróży.'),
    40: Q('D', 'Hibernate i hibernate.jdbc.batch_size=50. Co jeszcze potrafi wyłączyć paczki przy INSERT?', ['Zbyt krótka nazwa encji', 'Użycie rekordów jako DTO', 'Brak metody toString()', 'Numery z IDENTITY'], 'Hibernate musi znać numer zaraz po dodaniu, więc wysyła po jednym. Z sekwencją paczki działają.'),
    41: Q('A', 'Hibernate zapisuje 100 000 obiektów i zwalnia. O czym zapomniano?', ['O flush() i clear() co porcję', 'O nowym indeksie na każdej kolumnie', 'O zamianie klas na interfejsy', 'O osobnym połączeniu dla każdego obiektu'], 'Sesja pamięta każdy zapisany obiekt i ciągle go sprawdza. Po porcji trzeba ją opróżnić.'),
    42: Q('C', 'Jak zrobić to samo w Springu?', ['jdbcTemplate.query() w pętli', '@Batch nad klasą', 'jdbcTemplate.batchUpdate(sql, lista, rozmiar, setter)', 'jdbcTemplate.execute() z zawartością całego pliku naraz'], 'Podajesz listę, rozmiar porcji i sposób ustawiania parametrów. O ostatniej porcji pamięta Spring.'),
    43: Q('B', 'batchUpdate w Springu dostał listę 5000 i rozmiar 1000. Ile zatwierdzeń zrobi bez transakcji?', ['Zawsze dokładnie jedno na całość', 'Osobno dla kawałków, więc awaria zostawi część', 'Pięć tysięcy, zawsze po jednym na każdy wiersz listy', 'Żadnego, dane przepadną'], 'Dodaj @Transactional, jeśli lista ma się zapisać w całości albo wcale.'),
    44: Q('D', 'Jedna transakcja na cały import miliona wierszy. Jaki jest minus?', ['Baza nie przyjmie tylu wierszy w jednej transakcji', 'Nie da się użyć paczek', 'Wiersze zmienią kolejność', 'Długie blokady i wszystko od nowa po błędzie'], 'Zaletą jest „wszystko albo nic”. Tabela pośrednia i krótka podmiana na końcu dają jedno i drugie.'),
    45: Q('A', 'Kiedy cały plik MUSI być w jednej transakcji?', ['Gdy połowa danych jest gorsza niż żadne', 'Gdy plik ma więcej niż 1000 wierszy', 'Gdy tabela ma klucz główny', 'Gdy importuje go administrator'], 'Np. lista przelewów z jednego dokumentu. Cennik zwykle może wejść porcjami.'),
    46: Q('C', 'Wiersz odrzucony przy imporcie. Co zapisać?', ['Tylko liczbę odrzuconych', 'Nic, żeby nie zaśmiecać', 'Numer wiersza, jego treść i powód', 'Datę importu'], '„Odrzucono 12” nikomu nie pomoże. Z numerem i powodem ktoś poprawi plik w kilka minut.'),
    47: Q('B', 'Usuwasz 10 milionów starych wpisów. Jednym DELETE czy porcjami?', ['Jednym, bo jedno polecenie zawsze trwa krócej', 'Porcjami z commit(), żeby krótko blokować', 'Porcjami, ale bez commit()', 'Wcale, trzeba usunąć bazę'], 'Jedna wielka transakcja długo trzyma blokady i rozdyma dziennik. Porcja po kilka tysięcy przeszkadza mniej.'),
    48: Q('D', 'Pętla usuwania porcjami. Kiedy ją zakończyć?', ['Po dziesięciu obrotach', 'Gdy DELETE rzuci wyjątek', 'Gdy tabela będzie pusta', 'Gdy DELETE odda 0 wierszy'], 'Zero znaczy, że nic już nie pasuje do warunku. Dodaj limit obrotów, jeśli ktoś ciągle dopisuje nowe.'),
    49: Q('A', 'PreparedStatement.addBatch(String sql). Co się stanie?', ['Wyjątek, ta wersja jest dla zwykłego Statement', 'Doda polecenie do paczki', 'Zmieni przygotowane polecenie', 'Wykona je od razu'], 'Przygotowane polecenie ma już swój SQL. Zmieniają się tylko parametry, więc wołasz addBatch() bez argumentu.'),
    50: Q('C', 'Statement.addBatch("INSERT … \'" + nazwa + "\'"). Co jest źle?', ['Za długie polecenie', 'Statement nie ma paczek', 'Sklejanie, czyli SQL Injection', 'Brakuje średnika'], 'Do wartości służy PreparedStatement z ?. Paczki zwykłego Statement zostaw na stałe napisy z kodu.'),
    51: Q('B', 'Czy polecenia w paczce wykonują się po kolei?', ['Nie, w losowej kolejności', 'Tak, w kolejności dodania', 'Nie, wszystkie w tej samej chwili', 'Tak, ale od końca'], 'Możesz więc najpierw dodać, a potem zmienić ten sam wiersz. Wyniki są w tej samej kolejności.'),
    52: Q('D', 'Dwa wątki dodają do jednego PreparedStatement przez addBatch(). Co grozi?', ['Dwa razy szybszy import', 'Nic, to bezpieczne', 'Baza sama otworzy drugie połączenie dla wątku', 'Wartości z różnych wierszy się pomieszają'], 'Między setString() a addBatch() wejdzie drugi wątek. Każdy powinien mieć własne połączenie i polecenie.'),
    53: Q('A', 'Import w czterech wątkach, każdy na swojej części pliku. Na co uważać?', ['Na postęp i błędy każdej części osobno', 'Na to, że paczki przestaną działać', 'Na kolejność kolumn w tabeli', 'Na to, że plik trzeba cztery razy skopiować'], 'Cztery połączenia to cztery transakcje. Nie da się cofnąć całości jednym rollback().'),
    54: Q('C', 'Import trwa za długo mimo paczek. Co często pomaga przy pustej tabeli?', ['Więcej kolumn', 'Krótsze nazwy zmiennych', 'Założenie indeksów dopiero po wczytaniu', 'Wyłączenie transakcji i reguł na cały dzień'], 'Każdy indeks trzeba poprawiać przy każdym wierszu. Zbudowanie go raz na końcu jest tańsze.'),
    55: Q('B', 'Plik ma kolumnę z ceną „12,50”. Co zrobić przed addBatch()?', ['Wysłać tekst, baza sobie poradzi', 'Zamienić na BigDecimal i sprawdzić', 'Zaokrąglić do pełnych złotych', 'Pominąć każdy wiersz z przecinkiem'], 'Błąd wykryty w Javie dotyczy jednego wiersza. Wykryty w bazie cofnie całą porcję.'),
    56: Q('D', 'if (i % 1000 == 0) executeBatch(), a i zaczyna się od 0. Jaki jest skutek?', ['Brakuje pierwszego wiersza', 'Pętla nigdy się nie kończy', 'Porcje mają po 999 wierszy', 'Pierwsza porcja ma jeden wiersz'], 'Dla i = 0 warunek jest prawdziwy. To nie psuje danych, ale lepiej liczyć odłożone wiersze osobno.'),
    57: Q('A', 'Które testy importu najczęściej znajdują błąd?', ['0 wierszy, równo porcja i porcja plus jeden', 'Jeden bardzo duży plik', 'Plik z ładnymi nazwami', 'Ten sam plik dziesięć razy z rzędu'], 'Błędy siedzą na granicach. Zapomniana ostatnia porcja wychodzi właśnie przy „plus jeden”.'),
    58: Q('C', 'Klucze obce spowalniają import. Czy je wyłączyć?', ['Tak, na stałe', 'Tak, i nie tracić potem czasu na sprawdzanie danych w tabelach', 'Tylko świadomie, na chwilę, ze sprawdzeniem na końcu', 'Nie da się ich wyłączyć w żadnej bazie'], 'Bez nich wejdą pozycje bez zamówień. Zwykle wystarczy dobra kolejność tabel i tabela pośrednia.'),
    59: Q('B', 'commit() po każdym wierszu w paczkowym imporcie. Efekt?', ['Import jest bezpieczniejszy i szybszy', 'Paczki tracą sens, bo czekasz co wiersz', 'Dane zapiszą się dwa razy', 'Baza połączy commity w jeden'], 'Każdy commit() to osobna podróż i trwały zapis na dysk. Zatwierdzaj po porcji.'),
    60: Q('D', 'Importujesz do tabeli, z której czytają klienci. Co zobaczą w trakcie, przy commit() co porcję?', ['Nic, tabela znika', 'Stare dane do końca', 'Błąd przy każdym zapytaniu', 'Część nowych danych'], 'Jeśli to przeszkadza, wczytaj do tabeli pośredniej i podmień wszystko jedną transakcją.'),
    61: Q('A', 'Java wysyła paczkę, a baza długo nie odpowiada. Jak ograniczyć czekanie?', ['setQueryTimeout() i mniejsze porcje', 'Większa paczka', 'Zamknięcie programu co minutę', 'Wyłączenie logów'], 'Często winna jest blokada innej transakcji. Mniejsza porcja szybciej się kończy i łatwiej ją powtórzyć.'),
    62: Q('C', 'Porcja dostała 40001 (przegrany wyścig). Co robisz?', ['Pomijasz ją', 'Wysyłasz tylko ostatni wiersz', 'rollback() i ta sama porcja jeszcze raz', 'Zaczynasz cały plik od samego początku jeszcze raz'], 'Porcja jest małą transakcją, więc powtórka jest tania. Po wykonaniu paczka jest pusta, dodaj wiersze ponownie.'),
    63: Q('B', 'Po nieudanym executeBatch() wołasz je jeszcze raz bez addBatch(). Co się wyśle?', ['Te same wiersze', 'Nic albo wynik zależny od sterownika', 'Tylko zły wiersz', 'Wszystko oprócz złego wiersza'], 'Nie licz na zachowaną paczkę. Trzymaj porcję w liście i zbuduj ją od nowa.'),
    64: Q('D', 'Paczka DELETE dla 500 numerów. Co jest prostsze?', ['500 osobnych połączeń', 'Pętla z executeUpdate()', 'Usunięcie tabeli', 'Jedno DELETE … WHERE id IN (…)'], 'Jedno polecenie i jeden wynik. Bardzo długie listy podziel albo wstaw do tabeli tymczasowej.'),
    65: Q('A', 'Jeden INSERT z 1000 grup VALUES (?, ?). O czym pamiętać?', ['O limicie parametrów w bazie', 'O średniku po każdej grupie', 'O tym, że działa tylko w H2', 'O osobnym commit() dla każdej grupy'], 'PostgreSQL przyjmuje do 65535 parametrów. Przy 20 kolumnach to niewiele ponad 3000 wierszy.'),
    66: Q('C', 'Czemu log typu „dodano wiersz 17” w pętli importu szkodzi?', ['Log cofa transakcję', 'Log nie działa z paczkami', 'Milion wpisów trwa dłużej niż sam zapis', 'Log zmienia kolejność wierszy'], 'Loguj co porcję: numer, liczbę wierszy i czas. Szczegóły zostaw dla odrzuconych.'),
    67: Q('B', 'Użytkownik wgrywa plik przez stronę. Import trwa 3 minuty. Jak to zrobić?', ['Kazać czekać na odpowiedź HTTP i nie zamykać okna', 'Przyjąć plik, liczyć w tle i pokazywać postęp', 'Zmniejszyć stronę', 'Przyjąć tylko pierwsze 100 wierszy'], 'Połączenie z przeglądarką może się zerwać po minucie. Postęp i tak masz w tabeli importy.'),
    68: Q('D', 'Ten sam plik wgrały dwie osoby naraz. Co ich zatrzyma?', ['Rozmiar porcji', 'Kolejność wierszy', 'Drugie wywołanie addBatch(), które zauważy te same wiersze', 'UNIQUE na nazwie lub skrócie pliku w tabeli importy'], 'Druga osoba dostanie 23505 na samym początku. Skrót SHA-256 wykryje też plik o zmienionej nazwie.'),
    69: Q('A', 'Bez paczki: 10 000 wierszy, droga 2 ms. Ile trwa samo czekanie?', ['20 sekund', '2 sekundy', '200 sekund', '5 sekund'], '10 000 × 2 ms = 20 000 ms. Paczki po 1000 zmniejszą to do 10 × 2 ms, czyli 20 ms.'),
    70: Q('C', '4300 wierszy, porcje po 1000. Ile razy zawołasz executeBatch()?', ['4', '43', '5', '1000'], 'Cztery pełne porcje i jedna z 300 wierszami. O tej piątej najłatwiej zapomnieć.'),
    71: Q('B', 'Ile jest porcji dla n wierszy i rozmiaru s, bez liczb po przecinku?', ['n / s', '(n + s - 1) / s', 'n % s', 'n * s'], 'Dla 4300 i 1000: 5299 / 1000 = 5. Samo n / s dałoby 4 i zgubiło resztę.'),
    72: Q('D', 'Pierwszy import trwa minutę, a dziesiąty godzinę. Co sprawdzić?', ['Nazwę pliku', 'Rozmiar okna konsoli', 'Kolejność importów w pakiecie Java i nazwy klas', 'Indeks na kolumnie, po której szuka MERGE'], 'Bez indeksu baza przegląda całą, coraz większą tabelę przy każdym wierszu.'),
    73: Q('A', 'Co to jest import idempotentny?', ['Taki, który można bezpiecznie powtórzyć', 'Taki, który nigdy nie rzuca wyjątku', 'Taki, który działa bez bazy', 'Taki, który kasuje plik po sobie'], 'Drugie uruchomienie daje ten sam stan. Pomaga MERGE i zapisany postęp.'),
    74: Q('C', 'Import przez MERGE. Produkt zniknął z pliku. Co z nim w tabeli?', ['MERGE go usunie', 'Dostanie cenę zero', 'Zostanie bez zmian', 'Zablokuje import'], 'MERGE tylko dodaje i zmienia. Wycofane produkty oznacz osobno, np. tych, których nie było w ostatnim imporcie.'),
    75: Q('B', 'Plik okazał się prawie pusty przez błąd dostawcy. Co chroni przed skasowaniem cennika?', ['Większa porcja', 'Kontrola: przerwij, gdy wierszy jest dużo mniej niż zwykle', 'Szybszy serwer', 'Wyłączony auto-commit'], 'Prosty próg, np. połowa zwykłej liczby, ratuje przed katastrofą. Porównaj liczby przed podmianą.'),
    76: Q('D', 'Pierwszy wiersz pliku to nagłówek „kod;cena”. Co zrobić?', ['Wstawić go, baza odrzuci', 'Usunąć ręcznie z każdego pliku', 'Nic, nazwa ma nieważne znaki', 'Pominąć go i sprawdzić, czy kolumny są te, co trzeba'], 'Nagłówek jest cenny: gdy dostawca zamieni kolumny, zauważysz to, zanim cena trafi do kodu.'),
    77: Q('A', 'Polskie znaki po imporcie wyglądają jak „Å‚Ã³dÅº”. Gdzie szukać?', ['W kodowaniu użytym przy czytaniu pliku', 'W rozmiarze porcji', 'W kolejności addBatch()', 'W braku commit()'], 'Plik był w UTF-8, a przeczytano go jako inne kodowanie. Podaj je jawnie w Files.lines(plik, charset).'),
    78: Q('C', 'Split(";") i nazwa produktu „Śruba; M8”. Co się stanie?', ['Nic, średnik w nazwie jest pomijany', 'Java rzuci wyjątek przy split', 'Kolumny się przesuną', 'Baza sama to naprawi'], 'CSV pozwala na cudzysłowy i średniki w środku. Użyj gotowej biblioteki, np. Apache Commons CSV.'),
    79: Q('B', 'Czy executeBatch() zatwierdza transakcję?', ['Tak, zawsze', 'Nie, przy wyłączonym auto-commit trzeba commit()', 'Tak, po 1000 poleceń', 'Nie, robi to clearBatch()'], 'Bez commit() cały import zniknie po zamknięciu połączenia, przynajmniej w większości baz.'),
    80: Q('D', 'Polecenie w paczce zmieniło więcej niż 2 miliardy wierszy. Co wtedy?', ['int[] sam się powiększy', 'Baza zatrzyma się w połowie', 'Wynik będzie w getMessage()', 'Użyj executeLargeBatch(), które oddaje long[]'], 'int kończy się na 2 147 483 647. W praktyce spotkasz to rzadko, ale metoda istnieje.'),
    81: Q('A', 'Zewnętrzny serwis przyjmuje do 100 rekordów w żądaniu. Co ma wspólnego z paczkami?', ['Ten sam pomysł: mniej podróży, porcje i reszta na końcu', 'Nic, paczki są tylko w bazach', 'Tylko nazwę metody', 'Serwis musi używać JDBC'], 'Ta sama metoda dzieląca listę przyda się i tu. Podobnie trzeba obsłużyć częściowe błędy.'),
    82: Q('C', 'Kolejka zapisów: zbieramy wiersze i wysyłamy co 1000 albo co sekundę. Po co druga zasada?', ['Żeby baza odpoczęła', 'Żeby paczki były równe', 'Żeby przy małym ruchu dane nie czekały długo', 'Żeby ominąć transakcję'], 'Bez niej 999 wierszy mogłoby czekać do rana. Przy wyłączaniu programu wyślij też resztę.'),
    83: Q('B', 'Program trzyma w pamięci 800 niewysłanych wierszy i pada. Co z nimi?', ['Baza je odtworzy', 'Przepadają, trzeba umieć je pobrać ponownie', 'Zapiszą się przy starcie', 'Zostaną w pliku programu'], 'Dlatego postęp zapisuj dopiero razem z danymi. Plik albo kolejka powinny dać się odczytać jeszcze raz.'),
    84: Q('D', 'W paczce 1000 UPDATE dwa procesy zmieniają te same konta w innej kolejności. Co grozi?', ['Podwójne saldo', 'Pusta tablica wyników', 'Zmiana typu kolumny', 'Zakleszczenie'], 'Posortuj wiersze po numerze przed dodaniem do paczki. Wtedy jeden proces po prostu poczeka.'),
    85: Q('A', 'executeBatch() zwraca [1, 0, 1] dla UPDATE z warunkiem na wersję. Co to znaczy?', ['Drugi wiersz ktoś zmienił wcześniej albo go nie ma', 'Drugie polecenie rzuciło wyjątek', 'Drugi wiersz zmienił się dwa razy', 'Cała paczka zostanie cofnięta'], 'Zero nie jest błędem dla bazy. Musisz sam zdecydować, co z tym wierszem.'),
    86: Q('C', 'Ile czasu zajmie import? Skąd to wiedzieć przed nocą?', ['Zgadnąć po rozmiarze pliku', 'Zapytać bazę przez getMetaData()', 'Zmierzyć na próbce na podobnym serwerze', 'Pomnożyć liczbę kolumn przez 10'], 'Próbka 10 000 wierszy na laptopie z H2 powie mało. Liczy się sieć, indeksy i wielkość tabeli.'),
    87: Q('B', 'Rekrutacja: „jak wstawić 100 000 wierszy z Javy?”', ['Pętla z executeUpdate() i włączonym auto-commit', 'Paczki po około 1000, jedna transakcja na porcję, a w PostgreSQL COPY', 'Jeden wątek na każdy wiersz', 'Jeden napis SQL sklejony ze wszystkich wartości'], 'Wspomnij o złych wierszach i wznawianiu. To odróżnia kogoś, kto naprawdę robił importy.'),
    88: Q('D', 'Rekrutacja: „czemu paczka jest szybsza?”', ['Bo pomija reguły tabeli', 'Bo Java kompiluje ją do SQL', 'Bo zapisuje tylko w pamięci', 'Bo jest mniej podróży i mniej zatwierdzeń'], 'Podaj liczby: 10 000 wierszy i 2 ms drogi to 20 sekund czekania.'),
    89: Q('A', 'Import zatrzymuje się na wierszu z 300 znakami w nazwie. Kolumna ma 100. Co zrobić?', ['Odrzucić wiersz z powodem i iść dalej', 'Po cichu obciąć nazwę', 'Powiększyć każdą kolumnę do miliona', 'Przerwać i skasować wszystko'], 'Obcięcie bez śladu psuje dane tak, że nikt nie zauważy. Długość sprawdź w Javie przed paczką.'),
    90: Q('C', 'Czy mała tabela 20 wierszy potrzebuje paczek?', ['Tak, zawsze', 'Tak, ale po 2 wiersze', 'Zwykle nie, prosty kod wystarczy', 'Nie, bo paczka wymaga 1000 wierszy'], '20 podróży po 1 ms to 20 ms. Paczka ma sens, gdy wierszy są setki albo operacja jest częsta.'),
    91: Q('B', 'Zapomniałeś o setInt(2, …) w pętli, ale przed pętlą był ustawiony. Co trafi do bazy?', ['null w każdym wierszu', 'Ta sama wartość w każdym wierszu', 'Losowe liczby', 'Nic, będzie wyjątek'], 'Parametry zostają do zmiany albo clearParameters(). Czasem to wygodne, np. ten sam numer zamówienia.'),
    92: Q('D', 'Co powinien zawierać raport po imporcie?', ['Samo „OK”', 'Pełną kopię pliku', 'Hasło do bazy', 'Liczbę wczytanych, odrzuconych z powodami i czas'], 'Suma wczytanych i odrzuconych musi dać liczbę wierszy w pliku. To najprostsza kontrola, że nic nie zginęło.'),
    93: Q('A', 'Plik ma 1000 wierszy, wczytano 940, odrzucono 40. Co to mówi?', ['20 wierszy zginęło, w kodzie jest błąd', 'Wszystko się zgadza', 'Baza zaokrągliła wyniki', 'Trzeba powiększyć porcję'], '940 + 40 = 980. Podejrzana jest ostatnia porcja albo puste linie pominięte bez wpisu.'),
    94: Q('C', 'Czemu nie łapać wyjątku w pętli i nie iść dalej bez rollback() w PostgreSQL?', ['Pętla się zatrzyma', 'Wyjątek poleci ponownie po commit()', 'Transakcja jest już zepsuta i odrzuci dalsze polecenia', 'Paczka zmieni kolejność'], 'Dostaniesz 25P02 przy każdym następnym. Cofnij porcję albo wróć do punktu zapisu.'),
    95: Q('B', 'Jaki poziom porcji ma mieć własną transakcję przy pliku z zamówieniami?', ['Każdy wiersz pliku osobno', 'Tak, by jedno zamówienie nie zostało rozcięte na dwie', 'Zawsze równo 1000 wierszy', 'Każda kolumna osobno'], 'Nagłówek w jednej porcji, a pozycje w drugiej to po awarii pół zamówienia. Dziel na granicy zamówień.'),
    96: Q('D', 'Aplikacja działa na trzech serwerach i każdy o 2:00 zaczyna import. Co zrobić?', ['Nic, będzie trzy razy szybciej', 'Dać każdemu inną godzinę i liczyć na szczęście', 'Wyłączyć paczki', 'Blokada w bazie, żeby ruszył tylko jeden'], 'Wystarczy wiersz w tabeli importy z UNIQUE. Gotowe rozwiązanie dla Springa to ShedLock.'),
    97: Q('A', 'Po co close() dla PreparedStatement z niewysłaną paczką nie wysyła reszty samo?', ['Bo nie wie, czy wcześniej nie było błędu', 'Bo paczka jest za mała', 'Bo to robi commit()', 'Bo połączenie jest już zamknięte'], 'Po wyjątku nie chcesz zapisać reszty. Dlatego ostatnie executeBatch() piszesz jawnie.'),
    98: Q('C', 'Który kod jest poprawny?', ['prepareStatement w pętli, executeBatch po każdym wierszu', 'addBatch dla całego pliku, executeBatch na końcu miliona', 'Jedno polecenie, porcje po 1000 i executeBatch dla reszty', 'addBatch w pętli i samo commit() na końcu'], 'W ostatnim nic się nie zapisze: commit() nie wysyła odłożonej paczki.'),
    99: Q('B', 'Co sprawdzić po imporcie w bazie?', ['Kolor wykresu', 'Liczbę wierszy i kilka sum kontrolnych', 'Tylko, czy program się skończył', 'Rozmiar pliku z programem'], 'Np. suma kwot z pliku i z tabeli musi być równa. Sama liczba wierszy nie wykryje przesuniętych kolumn.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Im większa paczka, tym lepiej', 'Paczka zastępuje transakcję', 'Paczki są tylko dla baz w chmurze', 'Mniej podróży, rozsądne porcje, reszta na końcu, postęp w transakcji'], 'A gdy reguła jest jedna dla wszystkich wierszy, wystarczy jeden UPDATE bez paczki.'),
  },
  grafiki: [
    { plik: 'q-reszta', pytania: [6, 56, 70], svg: ['tabele', { title: '2350 wierszy w porcjach po 1000',
      alt: 'Dwie pełne porcje wysyłają się w pętli. Ostatnie 350 wierszy czeka i trzeba je wysłać po pętli.',
      tables: [{ name: 'kiedy porcja jedzie do bazy', cols: ['wiersze', 'ile', 'kto ją wysyła'], rows: [['1–1000', '1000', 'if w pętli'], ['1001–2000', '1000', 'if w pętli'], ['2001–2350', '350', 'executeBatch() po pętli']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no' } }], note: 'Bez ostatniego kroku 350 wierszy przepadnie bez żadnego błędu.' }] },
    { plik: 'q-parametr', pytania: [14, 91], svg: ['tabele', { title: 'Parametr zostaje na następny wiersz',
      alt: 'Dla Olka nie ustawiono telefonu, więc addBatch odłożył telefon Anny.',
      tables: [{ name: 'INSERT INTO klienci VALUES (?, ?)', cols: ['wywołanie', 'parametr 1', 'parametr 2'], rows: [['setString(1), setString(2)', 'Anna', '111'], ['addBatch()', 'Anna', '111'], ['setString(1)', 'Olek', '111'], ['addBatch()', 'Olek', '111']], cell: { '1,2': 'ok', '2,2': 'host', '3,2': 'no' } }], note: 'Dla pustej wartości też zawołaj: setString(2, null).' }] },
    { plik: 'q-zly', pytania: [11, 12, 23, 24], svg: ['tabele', { title: 'Porcja 1, 1, 2 i powtórzony klucz',
      alt: 'Bez transakcji H2 zapisuje 1 i 2. Z transakcją i rollback nie zostaje nic. Druga próba po jednym zapisuje dobre i wskazuje zły.',
      tables: [{ name: 'co zostaje w tabeli', cols: ['wiersz', 'H2, auto-commit', 'rollback()', 'potem po jednym'], rows: [['1', 'zapisany', 'cofnięty', 'zapisany'], ['1 (powtórka)', 'odrzucony', 'cofnięty', 'na liście z powodem'], ['2', 'zapisany', 'cofnięty', 'zapisany']], cell: { '0,3': 'ok', '1,1': 'no', '1,3': 'host', '2,3': 'ok' } }], note: 'Ostatnia kolumna nic nie gubi i mówi, co poprawić.' }] },
    { plik: 'q-postep', pytania: [25, 26, 83], svg: ['tabele', { title: 'Awaria w trzeciej porcji',
      alt: 'Dwie porcje zostały zatwierdzone razem z postępem 2000. Trzecia zniknęła, więc wznowienie zaczyna od wiersza 2001.',
      tables: [{ name: 'dane i postęp w jednej transakcji', cols: ['porcja', 'dane', 'importy.wiersz'], rows: [['1–1000', 'zapisane', '1000'], ['1001–2000', 'zapisane', '2000'], ['2001–3000', 'awaria, cofnięte', '2000'], ['po starcie', 'od wiersza 2001', '3000']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'net' } }], note: 'Dane i numer nigdy się nie rozjadą.' }] },
    { plik: 'q-posrednia', pytania: [32, 33, 60], svg: ['przeplyw', { title: 'Import przez tabelę pośrednią',
      alt: 'Plik trafia szybko do tabeli bez reguł, SQL znajduje złe wiersze, a dobre przechodzą do właściwej tabeli w jednej krótkiej transakcji.',
      steps: [{ code: 'plik', lines: ['paczki', 'albo COPY'], tone: 'net' }, { code: 'pośrednia', lines: ['bez reguł,', 'przyjmie wszystko'], tone: 'host' }, { code: 'sprawdzenie', lines: ['SELECT', 'złe wiersze'], tone: 'net' }, { code: 'produkty', lines: ['MERGE w jednej', 'transakcji'], tone: 'ok' }], note: 'Do ostatniego kroku klienci widzą stary cennik.' }] },
  ],
};
