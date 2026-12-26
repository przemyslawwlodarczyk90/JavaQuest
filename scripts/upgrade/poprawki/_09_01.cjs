// 09/01 Wprowadzenie do JDBC: polaczenie, polecenie, wynik, zamkniecie; pelna mala aplikacja z baza
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const zakupy = "CREATE TABLE zakupy (id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT); INSERT INTO zakupy VALUES (1, 'mleko', 4), (2, 'chleb', 6), (3, 'ser', 12);";
const z = tab('zakupy', 'id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT', [[1, 'mleko', 4], [2, 'chleb', 6], [3, 'ser', 12]]);
const LICZ = `static int number(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        return rows.getInt(1);
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już SQL i Javę, ale to dwa osobne światy. Aplikacja z listą zakupów trzyma dane w obiektach i gubi je po zamknięciu. Baza dane pamięta, ale nie zna przycisków ani reguł. W tej lekcji połączysz jedno z drugim i napiszesz pierwszy program, który zapisuje i czyta dane z bazy.' },
    { naglowek: 'Czym jest JDBC', nowyNaglowek: 'Wspólny język do rozmowy z bazą', tekst: 'JDBC to część Javy: zestaw interfejsów z pakietu `java.sql`. Mówią, jak się połączyć, wysłać SQL i odebrać wynik. Dzięki nim ten sam kod Javy może rozmawiać z H2, PostgreSQL i MySQL. Szczegóły konkretnej bazy zna sterownik, czyli dołączona biblioteka.' },
    { naglowek: 'Driver jako tłumacz na konferencji', nowyNaglowek: 'Gniazdko i wtyczka', tekst: 'Każde gniazdko w domu ma ten sam kształt, więc lampa nie pyta, skąd płynie prąd. JDBC jest takim gniazdkiem dla baz. Gdy jedziesz za granicę, nie wymieniasz lampy, tylko dokładasz przejściówkę. Tą przejściówką jest sterownik.' },
    { naglowek: 'Schemat: aplikacja, JDBC API, driver, baza', nowyNaglowek: 'Droga zapytania', tekst: 'Twój kod zna tylko interfejsy. Resztę robi sterownik:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Co się dzieje po executeQuery()?',
      alt: 'Program wywołuje metodę z JDBC, sterownik zamienia ją na wiadomość dla bazy, baza wykonuje SQL, a wynik wraca jako ResultSet.',
      steps: [{ code: 'Twój kod', lines: ['executeQuery', '(SELECT …)'], tone: 'net' }, { code: 'JDBC', lines: ['interfejsy', 'z java.sql'], tone: 'vio' }, { code: 'sterownik', lines: ['mówi językiem', 'tej bazy'], tone: 'host' }, { code: 'baza', lines: ['wykonuje SQL,', 'oddaje wiersze'], tone: 'ok' }], note: 'Zmiana bazy to inny sterownik i adres. Kod Javy zostaje.' }] } },
    { naglowek: 'Pierwszy, kompletny przykład end-to-end', nowyNaglowek: 'Praktyka: pierwszy program', tekst: 'Baza H2 działa w pamięci programu, więc nic nie trzeba instalować:', kod: `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
     Statement statement = connection.createStatement()) {

    statement.execute("CREATE TABLE zakupy (id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT)");
    statement.executeUpdate("INSERT INTO zakupy VALUES (1, 'mleko', 4), (2, 'chleb', 6)");

    try (ResultSet rows = statement.executeQuery("SELECT nazwa, cena FROM zakupy ORDER BY cena")) {
        while (rows.next()) {
            System.out.println(rows.getString("nazwa") + ": " + rows.getInt("cena") + " zł");
        }
    }
}
// mleko: 4 zł
// chleb: 6 zł` },
    { naglowek: 'DatabaseMetaData — informacje o aktywnym połączeniu', nowyNaglowek: 'Praktyka: co dodać do projektu?', tekst: 'Interfejsy są w Javie, a sterownik dodajesz jako zależność:', kod: `<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <version>2.3.232</version>
    <scope>runtime</scope>          <!-- kod nie używa klas H2, tylko java.sql -->
</dependency>

DatabaseMetaData info = connection.getMetaData();
System.out.println(info.getDatabaseProductName() + " " + info.getDatabaseProductVersion());   // z czym rozmawiam?` },
    { naglowek: 'Typowy przepływ pracy z JDBC', nowyNaglowek: 'Cztery obiekty', tekst: 'Każdy powstaje z poprzedniego i każdy trzeba zamknąć:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Kto kogo tworzy?',
      alt: 'DriverManager daje Connection, Connection tworzy Statement, Statement zwraca ResultSet.',
      rows: [{ name: 'DriverManager', desc: 'szuka sterownika pasującego do adresu', tag: 'getConnection', tone: 'net' }, { name: 'Connection', desc: 'otwarte połączenie z bazą', tag: 'createStatement', tone: 'vio' }, { name: 'Statement', desc: 'wysyła polecenia SQL', tag: 'executeQuery', tone: 'host' }, { name: 'ResultSet', desc: 'wiersze wyniku, czytane po jednym', tag: 'next', tone: 'ok' }], note: 'Po prawej metoda, której użyjesz. Zamykanie idzie od dołu do góry.' }] } },
    { naglowek: 'SQLException, DB_CLOSE_DELAY=-1 i współdzielona baza w pamięci', nowyNaglowek: 'Praktyka: gdy coś pójdzie źle', tekst: 'Prawie każda metoda JDBC może rzucić `SQLException`. Zapisz kod błędu, a człowiekowi pokaż prosty komunikat:', kod: `try (Connection connection = DriverManager.getConnection(url)) {
    …
} catch (SQLException e) {
    log.error("Baza, kod {}", e.getSQLState(), e);          // dla Ciebie
    System.out.println("Nie udało się zapisać. Spróbuj za chwilę.");   // dla użytkownika
}

"jdbc:h2:mem:"                               // prywatna baza jednego połączenia
"jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1"        // wspólna, żyje do końca programu
"jdbc:h2:./dane/sklep"                       // plik na dysku, zostaje na jutro` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pod Spring Data, Hibernate i jOOQ zawsze pracuje JDBC.\n- Komunikaty błędów tych bibliotek prowadzą do `SQLException`.\n- Małe narzędzia: import pliku, raport, poprawka danych.\n- Testy, które muszą zajrzeć prosto do tabeli.' },
    { naglowek: 'Pułapka: niezamknięte zasoby JDBC', nowyNaglowek: 'Pułapki', tekst: '- Niezamknięte połączenie zajmuje miejsce w bazie. Po pewnym czasie nikt nowy nie wejdzie.\n- `ResultSet` stoi na początku przed pierwszym wierszem. Bez `next()` będzie błąd.\n- Kolumny liczy się od 1, a nie od 0.\n- Baza `jdbc:h2:mem:` znika razem z połączeniem.\n- Tekstu od użytkownika nie wklejaj do SQL. Użyj `PreparedStatement`.' },
    { naglowek: 'Ręczne zamykanie zasobów bez try-with-resources', nowyNaglowek: 'Źle: zamykanie na końcu', tekst: 'Gdy zapytanie rzuci wyjątek, trzy ostatnie linie się nie wykonają:', kod: `Connection connection = DriverManager.getConnection(url);
Statement statement = connection.createStatement();
ResultSet rows = statement.executeQuery("SELECT * FROM zakupyy");   // literówka, wyjątek

rows.close();
statement.close();
connection.close();      // połączenie zostaje otwarte` },
    { naglowek: 'Poprawka: try-with-resources', nowyNaglowek: 'Dobrze: zamyka Java', tekst: 'Wszystko z nawiasu zostanie zamknięte, także po wyjątku i po `return`:', kod: `try (Connection connection = DriverManager.getConnection(url);
     Statement statement = connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy")) {

    while (rows.next()) System.out.println(rows.getString("nazwa"));
}   // zamknięte: rows, statement, connection` },
    { naglowek: 'Kiedy surowe JDBC, kiedy warstwa wyżej', tekst: '- Czyste JDBC: nauka, małe narzędzie, pełna kontrola nad SQL.\n- `JdbcClient` ze Springa: Twój SQL, mniej powtarzanego kodu.\n- Hibernate: wiele encji, zapisywanie obiektów i ich powiązań.\n- W dużej aplikacji często żyją obok siebie.' },
    { naglowek: 'Podsumowanie', tekst: 'Praca z JDBC to zawsze te same kroki: połącz się, wyślij SQL, przejdź po wierszach, zamknij. `executeQuery` służy do czytania, a `executeUpdate` do zmian. Pilnuj `next()`, zamykania i kodów błędów. W kolejnych lekcjach zajrzysz do każdego z tych obiektów osobno.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Połącz się z bazą w pamięci i zapytaj ją o wynik 2 + 2.', hint: 'SELECT 2 + 2, potem next() i getInt(1).', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:");
     Statement statement = connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT 2 + 2")) {
    rows.next();                          // przejdź na pierwszy wiersz
    System.out.println(rows.getInt(1));   // 4, pierwsza kolumna ma numer 1
}`) },
    2: { prompt: 'Utwórz tabelę z ulubionymi filmami, dodaj trzy i wypisz je alfabetycznie.', hint: 'execute, executeUpdate, executeQuery.', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:"); Statement statement = connection.createStatement()) {
    statement.execute("CREATE TABLE filmy (tytul VARCHAR(60), rok INT)");
    int added = statement.executeUpdate("INSERT INTO filmy VALUES ('Shrek', 2001), ('Kosmos', 2014), ('Rejs', 1970)");
    System.out.println("dodano: " + added); // 3
    try (ResultSet rows = statement.executeQuery("SELECT tytul, rok FROM filmy ORDER BY tytul")) {
        while (rows.next()) System.out.println(rows.getString("tytul") + " (" + rows.getInt("rok") + ")");
    }
}`) },
    3: { prompt: 'Wypisz zakupy jak paragon: nazwa, cena i suma na końcu.', hint: 'Sumuj w pętli. Wyrównaj kolumny przez printf.', solution: M(zakupy, `int total = 0;
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa, cena FROM zakupy ORDER BY id")) {
    while (rows.next()) {
        System.out.printf("%-10s %4d zł%n", rows.getString("nazwa"), rows.getInt("cena"));
        total += rows.getInt("cena");
    }
}
System.out.printf("%-10s %4d zł%n", "RAZEM", total); // 22`) },
    4: { prompt: 'Wypisz „lista jest pusta”, gdy zapytanie nie zwróci żadnego wiersza.', hint: 'Pierwsze next() mówi, czy w ogóle coś jest.', solution: M(zakupy, `for (int limit : new int[]{10, 100}) {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy WHERE cena > " + limit)) {
        if (!rows.next()) {
            System.out.println("droższe niż " + limit + ": lista jest pusta");
        } else {
            do { // pierwszy wiersz już mamy
                System.out.println("droższe niż " + limit + ": " + rows.getString("nazwa"));
            } while (rows.next());
        }
    }
}`) },
    5: { prompt: 'Zapisz do bazy listę imion z Javy i odczytaj ją w kolejności długości.', hint: 'PreparedStatement ze znakiem zapytania i setString w pętli.', solution: M('CREATE TABLE osoby (imie VARCHAR(30));', `List<String> names = List.of("Magdalena", "Ala", "Olek");
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO osoby VALUES (?)")) {
    for (String name : names) {
        insert.setString(1, name);
        insert.executeUpdate();
    }
}
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT imie FROM osoby ORDER BY LENGTH(imie)")) {
    while (rows.next()) System.out.println(rows.getString("imie")); // Ala, Olek, Magdalena
}`) },
    6: { prompt: 'Zapomnij o next() i zobacz błąd. Zrób też odczyt za ostatnim wierszem.', hint: 'Wypisz getSQLState(). W H2 to 02000, czyli brak danych.', solution: M(zakupy, `try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy")) {
    try {
        rows.getString("nazwa"); // kursor stoi przed pierwszym wierszem
    } catch (SQLException e) {
        System.out.println("przed pierwszym: kod " + e.getSQLState());
    }
    int count = 0;
    while (rows.next()) count++;
    try {
        rows.getString("nazwa");
    } catch (SQLException e) {
        System.out.println("po " + count + " wierszach: kod " + e.getSQLState());
    }
}`) },
    7: { prompt: 'Sprawdź, co zostaje w bazie po zamknięciu połączenia: baza prywatna, nazwana i nazwana z DB_CLOSE_DELAY=-1.', hint: 'Dwa kolejne połączenia z tym samym adresem.', solution: A('', `for (String url : List.of("jdbc:h2:mem:", "jdbc:h2:mem:proba", "jdbc:h2:mem:proba2;DB_CLOSE_DELAY=-1")) {
    try (Connection first = DriverManager.getConnection(url); Statement statement = first.createStatement()) {
        statement.execute("CREATE TABLE notatki (tekst VARCHAR(20))");
    }
    try (Connection second = DriverManager.getConnection(url); Statement statement = second.createStatement()) {
        statement.executeQuery("SELECT * FROM notatki").close();
        System.out.println(url + ": tabela jest");
    } catch (SQLException e) {
        System.out.println(url + ": tabela zniknęła");
    }
}`) },
    8: { prompt: 'Sprawdź, co zwracają execute, executeUpdate i executeQuery dla różnych poleceń.', hint: 'execute zwraca true, gdy pierwszym wynikiem są wiersze.', solution: M(zakupy, `try (Statement statement = connection.createStatement()) {
    System.out.println("execute CREATE: " + statement.execute("CREATE TABLE t (a INT)"));               // false
    System.out.println("execute SELECT: " + statement.execute("SELECT * FROM zakupy"));                 // true
    System.out.println("executeUpdate UPDATE: " + statement.executeUpdate("UPDATE zakupy SET cena = cena + 1 WHERE cena < 10")); // 2
    System.out.println("executeUpdate CREATE: " + statement.executeUpdate("CREATE TABLE t2 (a INT)")); // 0
    try {
        statement.executeQuery("DELETE FROM zakupy");
    } catch (SQLException e) {
        System.out.println("executeQuery DELETE: odmowa " + e.getSQLState());
    }
}`) },
    9: { prompt: 'Sprawdź, że try zamyka wszystko także po wyjątku.', hint: 'Zapamiętaj obiekty w zmiennych sprzed try i wywołaj isClosed().', solution: A('', `Connection[] connections = new Connection[1];
Statement[] statements = new Statement[1];
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:"); Statement statement = connection.createStatement()) {
    connections[0] = connection;
    statements[0] = statement;
    statement.executeQuery("SELECT * FROM brak");
} catch (SQLException e) {
    System.out.println("wyjątek " + e.getSQLState());
}
System.out.println("zamknięte: " + statements[0].isClosed() + " " + connections[0].isClosed()); // true true`) },
    10: { prompt: 'Napisz metodę isAlive(adres), która mówi, czy z bazą można rozmawiać, i nigdy nie rzuca wyjątku.', hint: 'connection.isValid(2) czeka najwyżej dwie sekundy.', solution: A(`static boolean isAlive(String url) {
    try (Connection connection = DriverManager.getConnection(url)) {
        return connection.isValid(2);
    } catch (SQLException e) {
        System.out.println("  powód: " + e.getSQLState());
        return false;
    }
}

`, `System.out.println("w pamięci: " + isAlive("jdbc:h2:mem:"));
System.out.println("nieistniejący plik: " + isAlive("jdbc:h2:./nie-ma-takiej-bazy;IFEXISTS=TRUE"));
System.out.println("nieznana baza: " + isAlive("jdbc:kaktus:test"));`) },
    11: { prompt: 'Napisz metodę number(sql) dla zapytań, które zwracają jedną liczbę. Policz nią wiersze, sumę i najwyższą cenę.', hint: 'next() i getInt(1).', solution: M(zakupy, `System.out.println("ile: " + number(connection, "SELECT COUNT(*) FROM zakupy"));       // 3
System.out.println("razem: " + number(connection, "SELECT SUM(cena) FROM zakupy"));    // 22
System.out.println("najdroższe: " + number(connection, "SELECT MAX(cena) FROM zakupy")); // 12`, LICZ) },
    12: { prompt: 'Policz sumę cen w pustej tabeli. Odróżnij „zero” od „brak danych”.', hint: 'getInt zwraca 0 dla NULL. Zapytaj wasNull() albo użyj getObject.', solution: M('CREATE TABLE zakupy (cena INT);', `try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT SUM(cena), COUNT(*) FROM zakupy")) {
    rows.next();
    System.out.println("getInt: " + rows.getInt(1) + ", to naprawdę NULL: " + rows.wasNull()); // 0, true
    Integer sum = rows.getObject(1, Integer.class);
    System.out.println(sum == null ? "nie ma jeszcze zakupów" : "suma " + sum);
    System.out.println("wierszy: " + rows.getInt(2)); // COUNT daje prawdziwe zero
}`) },
    13: { prompt: 'Otwórz dwa połączenia z tą samą bazą. Dodaj wiersz pierwszym i odczytaj drugim.', hint: 'Nazwa w adresie: jdbc:h2:mem:wspolna.', solution: A(LICZ, `String url = "jdbc:h2:mem:wspolna";
try (Connection kasa = DriverManager.getConnection(url); Connection biuro = DriverManager.getConnection(url)) {
    try (Statement statement = kasa.createStatement()) {
        statement.execute("CREATE TABLE sprzedaz (kwota INT)");
        statement.executeUpdate("INSERT INTO sprzedaz VALUES (30)");
    }
    System.out.println("biuro widzi: " + number(biuro, "SELECT SUM(kwota) FROM sprzedaz")); // 30
}`) },
    14: { prompt: 'Zapisz dane w pliku, zamknij program na niby i odczytaj je ponownie.', hint: 'jdbc:h2: i ścieżka. Użyj katalogu tymczasowego i posprzątaj.', solution: A(LICZ, `Path folder = Files.createTempDirectory("zakupy");
String url = "jdbc:h2:" + folder.resolve("dane").toString().replace('\\\\', '/');
for (int day = 1; day <= 3; day++) { // każdy obrót to osobne „uruchomienie”
    try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement()) {
        statement.execute("CREATE TABLE IF NOT EXISTS wizyty (dzien INT)");
        statement.executeUpdate("INSERT INTO wizyty VALUES (" + day + ")");
        System.out.println("uruchomienie " + day + ", zapisanych wizyt: " + number(connection, "SELECT COUNT(*) FROM wizyty")); // 1, 2, 3
    }
}
try (var files = Files.list(folder)) {
    for (Path file : files.toList()) Files.delete(file);
}
Files.delete(folder);`) },
    15: { prompt: 'Napisz metodę show(sql), która wypisze wynik dowolnego zapytania z nagłówkami kolumn.', hint: 'rows.getMetaData() zna liczbę i nazwy kolumn.', solution: M(zakupy, `show(connection, "SELECT * FROM zakupy ORDER BY id");
show(connection, "SELECT COUNT(*) AS ile, AVG(cena) AS srednio FROM zakupy");`, `static void show(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        ResultSetMetaData info = rows.getMetaData();
        StringJoiner head = new StringJoiner(" | ");
        for (int i = 1; i <= info.getColumnCount(); i++) head.add(info.getColumnLabel(i).toLowerCase());
        System.out.println(head);
        while (rows.next()) {
            StringJoiner line = new StringJoiner(" | ");
            for (int i = 1; i <= info.getColumnCount(); i++) line.add(String.valueOf(rows.getObject(i)));
            System.out.println(line);
        }
    }
}

`) },
    16: { prompt: 'Zmierz 200 zapytań: każde na nowym połączeniu i wszystkie na jednym.', hint: 'Najpierw rozgrzewka. W prawdziwej sieci różnica jest dużo większa.', solution: A(LICZ, `String url = "jdbc:h2:mem:pomiar;DB_CLOSE_DELAY=-1";
for (int round = 0; round < 3; round++) {
    long start = System.nanoTime();
    for (int i = 0; i < 200; i++) {
        try (Connection connection = DriverManager.getConnection(url)) {
            number(connection, "SELECT 1");
        }
    }
    long many = System.nanoTime() - start;
    start = System.nanoTime();
    try (Connection connection = DriverManager.getConnection(url)) {
        for (int i = 0; i < 200; i++) number(connection, "SELECT 1");
    }
    long one = System.nanoTime() - start;
    if (round == 2) System.out.println("nowe połączenia: " + many / 1000 + " µs, jedno: " + one / 1000 + " µs");
}`) },
    17: { prompt: 'Wywołaj cztery różne błędy i pokaż przy każdym kod oraz prosty komunikat dla człowieka.', hint: 'Kody H2: 42S02 brak tabeli, 42001 składnia, 23505 powtórka, 22001 za długi tekst.', solution: M("CREATE TABLE kody (kod VARCHAR(3) PRIMARY KEY); INSERT INTO kody VALUES ('abc');", `Map<String, String> messages = Map.of("42S02", "Nie ma takiej tabeli.", "42001", "Błąd w zapytaniu.", "23505", "Taki kod już istnieje.", "22001", "Kod może mieć 3 znaki.");
for (String sql : List.of("INSERT INTO brak VALUES (1)", "INSERT INTO kody (kod) VALUE 'x'", "INSERT INTO kody VALUES ('abc')", "INSERT INTO kody VALUES ('abcd')")) {
    try (Statement statement = connection.createStatement()) {
        statement.executeUpdate(sql);
    } catch (SQLException e) {
        System.out.println(e.getSQLState() + ": " + messages.getOrDefault(e.getSQLState(), "Coś poszło nie tak."));
    }
}`) },
    18: { prompt: 'Zapytaj użytkownika o nazwisko „O’Neil”. Sprawdź sklejony SQL i zapytanie z parametrem.', hint: 'Prosty apostrof w tekście kończy napis w SQL.', solution: M("CREATE TABLE osoby (nazwisko VARCHAR(30)); INSERT INTO osoby VALUES ('O''Neil'), ('Kot');", `String typed = "O'Neil";
try (Statement statement = connection.createStatement()) {
    statement.executeQuery("SELECT * FROM osoby WHERE nazwisko = '" + typed + "'").close();
} catch (SQLException e) {
    System.out.println("sklejone: błąd " + e.getSQLState());
}
try (PreparedStatement query = connection.prepareStatement("SELECT COUNT(*) FROM osoby WHERE nazwisko = ?")) {
    query.setString(1, typed);
    try (ResultSet rows = query.executeQuery()) {
        rows.next();
        System.out.println("z parametrem: znaleziono " + rows.getInt(1)); // 1
    }
}`) },
    19: { prompt: 'Połącz się z trzema złymi adresami i ustal, co jest nie tak z każdym.', hint: '08001: nikt nie zna tego adresu. 28000: złe hasło.', solution: A('', `try (Connection owner = DriverManager.getConnection("jdbc:h2:mem:sejf", "szef", "tajne")) {
    for (String[] data : new String[][]{{"jdbc:h3:mem:x", "", ""}, {"h2:mem:x", "", ""}, {"jdbc:h2:mem:sejf", "szef", "zgaduje"}, {"jdbc:h2:mem:sejf", "szef", "tajne"}}) {
        try (Connection connection = DriverManager.getConnection(data[0], data[1], data[2])) {
            System.out.println(data[0] + ": połączono");
        } catch (SQLException e) {
            System.out.println(data[0] + ": " + e.getSQLState() + ("08001".equals(e.getSQLState()) ? ", sprawdź adres i sterownik" : ", sprawdź login i hasło"));
        }
    }
}`) },
    20: { prompt: 'Napisz metodę reset, która przed każdą próbą przywraca te same dane testowe.', hint: 'DROP TABLE IF EXISTS, CREATE, INSERT w jednym tekście.', solution: M('', `for (String sql : List.of("DELETE FROM zakupy", "UPDATE zakupy SET cena = 0", "INSERT INTO zakupy VALUES (9, 'cukier', 5)")) {
    reset(connection);
    try (Statement statement = connection.createStatement()) {
        statement.executeUpdate(sql);
    }
    System.out.println(sql + " -> wierszy " + number(connection, "SELECT COUNT(*) FROM zakupy")); // 0, 2, 3
}`, LICZ + `static void reset(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute("""
                DROP TABLE IF EXISTS zakupy;
                CREATE TABLE zakupy (id INT PRIMARY KEY, nazwa VARCHAR(40), cena INT);
                INSERT INTO zakupy VALUES (1, 'mleko', 4), (2, 'chleb', 6);
                """); // kilka poleceń naraz przyjmuje H2, inne bazy niekoniecznie
    }
}

`) },
    21: { prompt: 'Wypisz wizytówkę połączenia: baza, sterownik, wersja JDBC, użytkownik i lista tabel.', hint: 'getMetaData(), a tabele przez getTables(null, "PUBLIC", "%", …).', solution: M(zakupy, `DatabaseMetaData info = connection.getMetaData();
System.out.println("baza: " + info.getDatabaseProductName());
System.out.println("sterownik: " + info.getDriverName());
System.out.println("JDBC: " + info.getJDBCMajorVersion() + "." + info.getJDBCMinorVersion());
System.out.println("użytkownik: [" + info.getUserName() + "]");
try (ResultSet tables = info.getTables(null, "PUBLIC", "%", new String[]{"TABLE", "BASE TABLE"})) {
    while (tables.next()) System.out.println("tabela: " + tables.getString("TABLE_NAME")); // ZAKUPY
}`) },
    22: { prompt: 'Napisz klasę Notes z metodami add, all i remove. Reszta programu nie może widzieć SQL.', hint: 'Klasa dostaje Connection w konstruktorze.', solution: M('CREATE TABLE notatki (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(100));', `Notes notes = new Notes(connection);
notes.add("kupić mleko");
notes.add("zadzwonić do Oli");
System.out.println(notes.all());        // {1=kupić mleko, 2=zadzwonić do Oli}
System.out.println(notes.remove(1) + " " + notes.remove(99)); // true false
System.out.println(notes.all());`, `static class Notes {
    private final Connection connection;

    Notes(Connection connection) {
        this.connection = connection;
    }

    void add(String text) throws SQLException {
        try (PreparedStatement insert = connection.prepareStatement("INSERT INTO notatki (tekst) VALUES (?)")) {
            insert.setString(1, text);
            insert.executeUpdate();
        }
    }

    Map<Integer, String> all() throws SQLException {
        Map<Integer, String> result = new LinkedHashMap<>();
        try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, tekst FROM notatki ORDER BY id")) {
            while (rows.next()) result.put(rows.getInt("id"), rows.getString("tekst"));
        }
        return result;
    }

    boolean remove(int id) throws SQLException {
        try (PreparedStatement delete = connection.prepareStatement("DELETE FROM notatki WHERE id = ?")) {
            delete.setInt(1, id);
            return delete.executeUpdate() == 1;
        }
    }
}

`) },
    23: { prompt: 'Zamień wiersze na rekordy Javy i znajdź najdroższy zakup strumieniem. Porównaj z zapytaniem do bazy.', hint: 'Lista rekordów Item, potem Comparator.', solution: M(zakupy, `List<Item> items = new ArrayList<>();
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa, cena FROM zakupy")) {
    while (rows.next()) items.add(new Item(rows.getString("nazwa"), rows.getInt("cena")));
}
System.out.println(items.stream().max(Comparator.comparingInt(Item::price)).orElseThrow()); // Item[name=ser, price=12]
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY cena DESC LIMIT 1")) {
    System.out.println(rows.next() ? rows.getString(1) : "brak"); // ser, a przez połączenie przeszedł jeden wiersz
}`, 'record Item(String name, int price) { }\n\n') },
    24: { prompt: 'Zmierz sumę 100 000 cen: policzoną w Javie z pobranych wierszy i policzoną przez bazę.', hint: 'SELECT cena kontra SELECT SUM(cena).', solution: M('CREATE TABLE ceny AS SELECT MOD(x, 100) AS cena FROM SYSTEM_RANGE(1, 100000);\nSET OPTIMIZE_REUSE_RESULTS 0;', `for (int round = 0; round < 3; round++) {
    long start = System.nanoTime();
    long total = 0;
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT cena FROM ceny")) {
        while (rows.next()) total += rows.getInt(1);
    }
    long inJava = System.nanoTime() - start;
    start = System.nanoTime();
    int fromDatabase = number(connection, "SELECT SUM(cena) FROM ceny");
    long inDatabase = System.nanoTime() - start;
    if (round == 2) System.out.println((total == fromDatabase) + ", Java " + inJava / 1000 + " µs, baza " + inDatabase / 1000 + " µs");
}
// Tu baza żyje w tym samym programie, więc zysku może nie być widać.
// Przez sieć doszłoby przesłanie 100 000 wierszy zamiast jednej liczby.`, LICZ) },
    25: { prompt: 'Wyeksportuj wynik zapytania do CSV. Teksty ze średnikiem lub cudzysłowem ujmij w cudzysłów.', hint: 'Cudzysłów w środku podwój. NULL zapisz jako puste pole.', solution: M(`CREATE TABLE produkty (nazwa VARCHAR(40), cena INT); INSERT INTO produkty VALUES ('ser "bryndza"', 12), ('chleb; żytni', 6), ('sól', NULL);`, `StringBuilder csv = new StringBuilder("nazwa;cena\\n");
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT nazwa, cena FROM produkty ORDER BY nazwa")) {
    while (rows.next()) csv.append(field(rows.getString(1))).append(';').append(field(rows.getString(2))).append('\\n');
}
System.out.print(csv);`, `static String field(String value) {
    if (value == null) return "";
    return value.matches("(?s).*[;\\"\\n].*") ? '"' + value.replace("\\"", "\\"\\"") + '"' : value;
}

`) },
    26: { prompt: 'Zostaw 1000 niezamkniętych połączeń z serwerem na niby, który przyjmuje najwyżej 5. Pokaż, kiedy aplikacja staje.', hint: 'Semaphore udaje limit bazy. Porównaj z wersją z try.', solution: A(`static class SmallServer {
    private final Semaphore places = new Semaphore(5); // PostgreSQL ma domyślnie 100

    AutoCloseable connect() {
        if (!places.tryAcquire()) throw new IllegalStateException("za dużo połączeń");
        return places::release;
    }
}

`, `for (boolean close : new boolean[]{false, true}) {
    SmallServer server = new SmallServer();
    int served = 0;
    try {
        for (int i = 0; i < 1000; i++) {
            AutoCloseable connection = server.connect();
            served++;
            if (close) connection.close(); // to robi za Ciebie try (…)
        }
    } catch (IllegalStateException e) {
        System.out.print(e.getMessage() + ", ");
    }
    System.out.println((close ? "z zamykaniem: " : "bez zamykania: ") + "obsłużono " + served); // 5, potem 1000
}`, 'Exception', ['java.util.concurrent.Semaphore']) },
    27: { prompt: 'Zrób podwyżkę cen o złotówkę i wypisz, ile wierszy zmieniono, oraz listę przed i po.', hint: 'executeUpdate zwraca liczbę zmienionych wierszy.', solution: M(zakupy, `System.out.println("przed: " + prices(connection)); // [4, 6, 12]
try (Statement statement = connection.createStatement()) {
    System.out.println("zmieniono: " + statement.executeUpdate("UPDATE zakupy SET cena = cena + 1 WHERE cena < 10")); // 2
    System.out.println("zmieniono: " + statement.executeUpdate("UPDATE zakupy SET cena = 0 WHERE cena > 500"));      // 0, to nie błąd
}
System.out.println("po: " + prices(connection)); // [5, 7, 12]`, `static List<Integer> prices(Connection connection) throws SQLException {
    List<Integer> result = new ArrayList<>();
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT cena FROM zakupy ORDER BY id")) {
        while (rows.next()) result.add(rows.getInt("cena"));
    }
    return result;
}

`) },
    28: { prompt: 'Przepisz tabelę z jednej bazy do drugiej. Sprawdź liczbę wierszy i sumę po obu stronach.', hint: 'Dwa połączenia: czytasz z pierwszego, zapisujesz do drugiego.', solution: A(LICZ, `try (Connection source = DriverManager.getConnection("jdbc:h2:mem:stara"); Connection target = DriverManager.getConnection("jdbc:h2:mem:nowa")) {
    try (Statement statement = source.createStatement()) {
        statement.execute("CREATE TABLE ceny AS SELECT x AS id, MOD(x, 7) AS cena FROM SYSTEM_RANGE(1, 500)");
    }
    try (Statement statement = target.createStatement()) {
        statement.execute("CREATE TABLE ceny (id INT PRIMARY KEY, cena INT)");
    }
    try (Statement read = source.createStatement(); ResultSet rows = read.executeQuery("SELECT id, cena FROM ceny");
         PreparedStatement insert = target.prepareStatement("INSERT INTO ceny VALUES (?, ?)")) {
        while (rows.next()) {
            insert.setInt(1, rows.getInt("id"));
            insert.setInt(2, rows.getInt("cena"));
            insert.executeUpdate();
        }
    }
    for (String sql : List.of("SELECT COUNT(*) FROM ceny", "SELECT SUM(cena) FROM ceny")) {
        System.out.println(sql + ": " + number(source, sql) + " i " + number(target, sql));
    }
}`) },
    29: { prompt: 'Zbuduj listę zadań sterowaną tekstem: „dodaj …”, „zrobione 1”, „lista”. Nieznane polecenie ma dać podpowiedź.', hint: 'Podziel tekst po pierwszej spacji i użyj switch.', solution: M('CREATE TABLE zadania (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(60), zrobione BOOLEAN DEFAULT FALSE);', `for (String line : List.of("dodaj umyć rower", "dodaj kupić chleb", "zrobione 1", "zrobione 7", "lista", "tańcz")) {
    System.out.println("> " + line);
    String[] parts = line.split(" ", 2);
    switch (parts[0]) {
        case "dodaj" -> {
            try (PreparedStatement insert = connection.prepareStatement("INSERT INTO zadania (tekst) VALUES (?)")) {
                insert.setString(1, parts[1]);
                insert.executeUpdate();
            }
        }
        case "zrobione" -> {
            try (PreparedStatement update = connection.prepareStatement("UPDATE zadania SET zrobione = TRUE WHERE id = ?")) {
                update.setInt(1, Integer.parseInt(parts[1]));
                if (update.executeUpdate() == 0) System.out.println("nie ma zadania " + parts[1]);
            }
        }
        case "lista" -> {
            try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT * FROM zadania ORDER BY id")) {
                while (rows.next()) System.out.println((rows.getBoolean("zrobione") ? "[x] " : "[ ] ") + rows.getInt("id") + ". " + rows.getString("tekst"));
            }
        }
        default -> System.out.println("polecenia: dodaj, zrobione, lista");
    }
}`) },
    30: { prompt: 'Napisz program do wydatków: zapis z datą, podsumowanie kategorii, największy wydatek i obsługa złych danych.', hint: 'Kwoty w DECIMAL i BigDecimal, daty przez setObject(LocalDate).', solution: M('CREATE TABLE wydatki (dzien DATE NOT NULL, kategoria VARCHAR(20) NOT NULL, kwota DECIMAL(8, 2) CHECK (kwota > 0));', `for (String line : List.of("2026-05-01;jedzenie;54.20", "2026-05-02;bilety;12.50", "2026-05-02;jedzenie;8.80", "2026-05-03;bilety;-4", "wczoraj;inne;10")) {
    String[] parts = line.split(";");
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO wydatki VALUES (?, ?, ?)")) {
        insert.setObject(1, LocalDate.parse(parts[0]));
        insert.setString(2, parts[1]);
        insert.setBigDecimal(3, new BigDecimal(parts[2]));
        insert.executeUpdate();
    } catch (SQLException | java.time.DateTimeException e) {
        System.out.println("pominięte: " + line);
    }
}
try (Statement statement = connection.createStatement()) {
    try (ResultSet rows = statement.executeQuery("SELECT kategoria, SUM(kwota) AS razem FROM wydatki GROUP BY kategoria ORDER BY razem DESC")) {
        while (rows.next()) System.out.println(rows.getString("kategoria") + ": " + rows.getBigDecimal("razem") + " zł");
    }
    try (ResultSet rows = statement.executeQuery("SELECT dzien, kwota FROM wydatki ORDER BY kwota DESC LIMIT 1")) {
        if (rows.next()) System.out.println("największy: " + rows.getBigDecimal("kwota") + " zł, " + rows.getObject("dzien", LocalDate.class));
    }
}`) },
  },
  quiz: {
    1: Q('B', 'Czym jest JDBC?', ['Rodzajem bazy danych', 'Zestawem interfejsów Javy do rozmowy z bazami', 'Językiem zapytań', 'Programem do rysowania tabel i relacji'], 'Ten sam kod działa z różnymi bazami, a szczegóły zna sterownik.'),
    2: Q('A', 'W którym pakiecie są Connection, Statement i ResultSet?', ['java.sql', 'java.database', 'java.util', 'com.h2database.jdbc'], 'To część Javy. Obok jest javax.sql, a w nim DataSource.'),
    3: Q('A', 'Czym jest Connection?', ['Otwartym połączeniem z bazą', 'Jednym wierszem wyniku', 'Plikiem z hasłem', 'Kopią całej bazy trzymaną w pamięci programu'], 'Z niego tworzysz polecenia i przez niego sterujesz transakcją.'),
    4: Q('B', 'Co robi sterownik JDBC?', ['Rysuje wyniki', 'Zamienia wywołania JDBC na język danej bazy', 'Przyspiesza Javę', 'Tworzy za Ciebie tabele i zapytania SQL'], 'Każda baza ma swój: osobny dla H2, PostgreSQL i MySQL.'),
    5: J('B', 'Co wypisze:', ['true', 'false', '0', '1'], 'execute() zwraca true tylko wtedy, gdy wynikiem są wiersze. CREATE TABLE ich nie daje, a false nie oznacza błędu.', 'try (Statement statement = connection.createStatement()) {\n    System.out.println(statement.execute("CREATE TABLE t (a INT)"));\n}'),
    6: J('C', 'Co wypisze:', ['3', 'true', '2', '0'], 'executeUpdate() zwraca liczbę zmienionych wierszy. Tańsze niż 10 są dwa zakupy.', 'try (Statement statement = connection.createStatement()) {\n    System.out.println(statement.executeUpdate("UPDATE zakupy SET cena = 1 WHERE cena < 10"));\n}', [z]),
    7: Q('D', 'Którą metodą wykonasz SELECT?', ['executeUpdate()', 'select()', 'commit()', 'executeQuery()'], 'Zwraca ResultSet, czyli wiersze do przejścia w pętli.'),
    8: Q('D', 'Czym jest ResultSet?', ['Liczbą zmienionych wierszy', 'Tabelą zapisaną na dysku', 'Listą połączeń', 'Wynikiem zapytania, czytanym wiersz po wierszu'], 'Zwykle nie jest listą w pamięci. Wiersze mogą dochodzić z bazy porcjami.'),
    9: J('B', 'Co się stanie?', ['Wypisze mleko', 'SQLException, brak danych', 'Wypisze null', 'Wypisze ostatni wiersz, czyli ser'], 'Kursor stoi przed pierwszym wierszem. Najpierw trzeba wywołać next().', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY id");\nSystem.out.println(rows.getString(1));', [z], { ocz: 'BLAD 02000' }),
    10: Q('C', 'Co daje DB_CLOSE_DELAY=-1 w adresie H2?', ['Szybsze zapytania', 'Zapis na dysku', 'Baza w pamięci nie znika po zamknięciu połączenia', 'Połączenie zamyka się po jednej sekundzie'], 'Żyje do końca programu. Bez tego znika razem z ostatnim połączeniem.'),
    11: J('D', 'Co wypisze:', ['mleko', 'chleb', '12', 'ser'], 'Najwyższa cena jest pierwsza, a if (rows.next()) przechodzi na ten wiersz.', 'try (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY cena DESC")) {\n    if (rows.next()) System.out.println(rows.getString("nazwa"));\n}', [z]),
    12: J('A', 'Co wypisze:', ['22', '3', '12', '4 6 12'], 'Pętla przechodzi po trzech wierszach i dodaje 4 + 6 + 12.', 'int total = 0;\ntry (Statement statement = connection.createStatement();\n     ResultSet rows = statement.executeQuery("SELECT cena FROM zakupy")) {\n    while (rows.next()) total += rows.getInt("cena");\n}\nSystem.out.println(total);', [z]),
    13: J('B', 'Co się stanie?', ['Pusty wynik', 'SQLException, nie ma takiej tabeli', 'Tabela powstanie sama', 'Błąd już przy kompilacji programu'], 'SQL jest dla Javy zwykłym tekstem, więc literówkę wykryje dopiero baza.', 'Statement statement = connection.createStatement();\nstatement.executeQuery("SELECT * FROM zakupyy");', [z], { ocz: 'BLAD 42S02' }),
    14: J('C', 'Co się stanie?', ['Wypisze 3', 'Wypisze 0', 'SQLException, błąd składni', 'Baza sama poprawi FRO na FROM'], 'Kompilator nie sprawdza treści SQL. Dlatego zapytania uruchamia się w testach.', 'Statement statement = connection.createStatement();\nstatement.executeQuery("SELECT COUNT(*) FRO zakupy WHERE cena > 1");', [z], { ocz: 'BLAD 42000' }),
    15: Q('A', 'Jaka jest typowa kolejność?', ['Połączenie, polecenie, wynik, zamknięcie', 'Wynik, polecenie, połączenie', 'Zamknięcie, połączenie, wynik', 'Polecenie, połączenie, zamknięcie, wynik'], 'Każdy obiekt powstaje z poprzedniego: Connection, Statement, ResultSet.'),
    16: J('C', 'Co wypisze:', ['3 3', '0 2', '3 2', 'Błąd przy drugim zapytaniu'], 'Jeden Statement może wykonać wiele poleceń po kolei. Poprzedni ResultSet zostaje wtedy zamknięty.', 'try (Statement statement = connection.createStatement()) {\n    for (int limit : new int[]{0, 5}) {\n        ResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM zakupy WHERE cena > " + limit);\n        rows.next();\n        System.out.println(rows.getInt(1));\n    }\n}', [z]),
    17: Q('C', 'Kiedy zamiast Statement użyć PreparedStatement?', ['Tylko przy SELECT', 'Nigdy', 'Gdy w SQL jest wartość z zewnątrz', 'Tylko przy tworzeniu nowych tabel w bazie'], 'Wartość leci osobno, w miejsce znaku zapytania. Nie zepsuje SQL i nie doda własnych poleceń.'),
    18: Q('D', 'Co robi rows.next()?', ['Zwraca następną kolumnę', 'Wykonuje zapytanie jeszcze raz', 'Zamyka wynik', 'Przechodzi do następnego wiersza i mówi, czy istnieje'], 'Dlatego stoi w warunku while. Po ostatnim wierszu zwraca false.'),
    19: Q('B', 'Po co otwierać połączenie w try ( … )?', ['Żeby działało szybciej', 'Żeby zamknęło się także po wyjątku', 'Żeby nie pisać SQL', 'Żeby ukryć wyjątki rzucane przez bazę danych'], 'Zamknięcie na końcu metody nie wykona się, gdy wcześniej poleci wyjątek.'),
    20: J('D', 'Co wypisze:', ['PostgreSQL', 'JDBC', 'jdbc:h2:mem:', 'H2'], 'getMetaData() opowiada o bazie i sterowniku. Przydaje się w logu przy starcie aplikacji.', 'System.out.println(connection.getMetaData().getDatabaseProductName());'),
    21: Q('B', 'Czym różni się execute() od executeUpdate()?', ['Niczym', 'execute() mówi, czy są wiersze, a executeUpdate() ile zmieniono', 'execute() działa bez SQL', 'executeUpdate() uruchamia polecenie dwa razy'], 'Do zmian wygodniejsze jest executeUpdate(). execute() przydaje się, gdy nie znasz rodzaju polecenia.'),
    22: Q('A', 'Dwa połączenia z jdbc:h2:mem:sklep w jednym programie. Co zobaczą?', ['Te same dane', 'Dwie puste bazy', 'Błąd', 'Każde swoją kopię, łączoną przy zamknięciu'], 'Nazwa wskazuje wspólną bazę. Bez nazwy, jdbc:h2:mem:, każde połączenie ma własną.'),
    23: Q('C', 'Jaki wyjątek zgłasza JDBC?', ['IOException', 'DatabaseError', 'SQLException', 'NullPointerException'], 'Trzeba go obsłużyć lub dopisać throws. Ma getSQLState() z kodem błędu.'),
    24: Q('C', 'Kto ma metodę getConnection(adres)?', ['ResultSet', 'Statement', 'DriverManager', 'Connection, bo tworzy samo siebie'], 'W aplikacjach z serwerem częściej używa się DataSource z pulą połączeń.'),
    25: Q('C', 'Zmieniasz H2 na PostgreSQL. Co zostaje bez zmian?', ['Adres', 'Sterownik', 'Kod używający java.sql', 'Każde zapytanie SQL, także nietypowe'], 'SQL może wymagać poprawek, bo bazy różnią się funkcjami i typami.'),
    26: Q('D', 'Co zrobić z połączeniem po pracy?', ['Ustawić na null', 'Nic, zniknie samo', 'Wywołać System.gc()', 'Zamknąć, najlepiej przez try ( … )'], 'Serwer bazy przyjmuje ograniczoną liczbę połączeń. Zapomniane blokują miejsce innym.'),
    27: J('B', 'Co wypisze:', ['mleko', 'chleb', 'ser', 'Błąd, bo nie ma pętli'], 'Dwa wywołania next() przeszły na drugi wiersz.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY id");\nrows.next();\nrows.next();\nSystem.out.println(rows.getString("nazwa"));', [z]),
    28: J('C', 'Co wypisze:', ['mleko 4', 'nazwa cena', '4 mleko', 'Błąd, kolumny liczy się od 0'], 'Numer oznacza miejsce w SELECT, licząc od 1, a nie miejsce w tabeli.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT cena, nazwa FROM zakupy WHERE id = 1");\nrows.next();\nSystem.out.println(rows.getInt(1) + " " + rows.getString(2));', [z]),
    29: J('B', 'Co się stanie?', ['Wypisze mleko', 'SQLException, zły numer kolumny', 'Wypisze null', 'Wypisze 1, czyli numer wiersza'], 'Kolumny w JDBC numeruje się od 1. Bezpieczniej podać nazwę.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY id");\nrows.next();\nSystem.out.println(rows.getString(0));', [z], { ocz: 'BLAD 90008' }),
    30: J('D', 'Co wypisze:', ['null', '1', 'Błąd', '0'], 'SUM w pustym zbiorze to NULL, a getInt() zamienia go na 0. Prawdę powie wasNull().', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT SUM(cena) FROM zakupy WHERE cena > 100");\nrows.next();\nSystem.out.println(rows.getInt(1));', [z]),
    31: J('D', 'Co wypisze:', ['true', 'Błąd', '3', 'false'], 'Zapytanie się udało, tylko nie znalazło wierszy. Pusty wynik to nie wyjątek.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT * FROM zakupy WHERE nazwa = \'cukier\'");\nSystem.out.println(rows.next());', [z]),
    32: J('C', 'Co wypisze:', ['3', '-1', '0', 'Błąd, bo nie ma cukru'], 'Żaden wiersz nie pasował. Baza nie uważa tego za błąd, więc sprawdzaj wynik.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate("DELETE FROM zakupy WHERE nazwa = \'cukier\'"));', [z]),
    33: J('B', 'Co wypisze:', ['false', 'true', 'mleko', 'Błąd przy zamykaniu'], 'Blok try zamknął połączenie przy wyjściu, więc isClosed() zwraca true.', 'Connection copy;\ntry (Connection other = DriverManager.getConnection("jdbc:h2:mem:")) {\n    copy = other;\n}\nSystem.out.println(copy.isClosed());'),
    34: J('A', 'Co się stanie?', ['SQLException, połączenie zamknięte', 'Wypisze 3', 'Połączy się ponownie', 'Wypisze 0, bo dane zniknęły z pamięci'], 'Po close() obiekt istnieje, ale nie rozmawia już z bazą. Trzeba otworzyć nowe połączenie.', 'connection.close();\nStatement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate("DELETE FROM zakupy"));', [z], { ocz: 'BLAD 90007' }),
    35: J('B', 'Co wypisze:', ['1', '3', '0', 'Błąd, wolno dodać tylko jeden wiersz'], 'Jeden INSERT może dodać kilka wierszy. executeUpdate() zwraca ich liczbę.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE t (a INT)");\nSystem.out.println(statement.executeUpdate("INSERT INTO t VALUES (1), (2), (3)"));'),
    36: J('D', 'Co się stanie?', ['Wiersz zostanie zastąpiony', 'Powstaną dwa mleka', 'Wypisze 0', 'SQLException, taki klucz już jest'], 'Kod 23505 to powtórzona wartość klucza. Dane zostają bez zmian.', 'Statement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO zakupy VALUES (1, \'masło\', 8)");', [z], { ocz: 'BLAD 23505' }),
    37: J('A', 'Co wypisze:', ['nazwa: null', 'Błąd', 'nazwa: ', 'nazwa: 0'], 'getString() dla pustego pola zwraca null, a Java dokleja go jako słowo null.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT CAST(NULL AS VARCHAR) AS nazwa");\nrows.next();\nSystem.out.println("nazwa: " + rows.getString("nazwa"));'),
    38: J('D', 'Co się stanie?', ['Wypisze null', 'Wypisze 4', 'Wypisze 0', 'SQLException, nie ma takiej kolumny'], 'Wynik ma tylko kolumnę nazwa. Tabela ma też cenę, ale zapytanie jej nie pobrało.', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT nazwa FROM zakupy");\nrows.next();\nSystem.out.println(rows.getInt("cena"));', [z], { ocz: 'BLAD 42S22' }),
    39: J('D', 'Co wypisze:', ['SUM(cena)', '3', '4', '22'], 'Alias z AS staje się nazwą kolumny w wyniku. Czytelniej niż getInt(1).', 'Statement statement = connection.createStatement();\nResultSet rows = statement.executeQuery("SELECT SUM(cena) AS razem FROM zakupy");\nrows.next();\nSystem.out.println(rows.getInt("razem"));', [z]),
    40: Q('B', 'Czemu kod nie importuje klas z org.h2?', ['Są tajne', 'Wystarczą interfejsy z java.sql', 'Kompilator ich nie widzi', 'Bo H2 dodaje swoje klasy do pakietu java.util'], 'Dzięki temu wymiana bazy nie rusza kodu. Sterownik wystarczy mieć w czasie działania.'),
    41: Q('A', 'Brak sterownika w projekcie. Kiedy wyjdzie na jaw?', ['Dopiero przy łączeniu z bazą', 'Przy kompilacji', 'Przy pisaniu SELECT', 'Nigdy, bo Java ma sterowniki do każdej bazy'], '„No suitable driver found”. Sprawdź zależność i początek adresu.'),
    42: Q('D', 'Co znaczy scope runtime przy sterowniku?', ['Tylko do testów', 'Tylko do kompilacji', 'Pobierz przy każdym starcie', 'Potrzebny w czasie działania, nie przy kompilacji'], 'Chroni też przed przypadkowym użyciem klas konkretnej bazy w kodzie.'),
    43: Q('B', 'Co znaczy „jdbc:h2:mem:sklep”?', ['Hasło do bazy', 'JDBC, baza H2, w pamięci, o nazwie sklep', 'Plik sklep na dysku', 'Tabela sklep w bazie o nazwie mem'], 'Po tym początku DriverManager poznaje, którego sterownika użyć.'),
    44: Q('C', 'Aplikacja ma pamiętać dane po restarcie. Który adres H2?', ['jdbc:h2:mem:', 'jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1', 'jdbc:h2:./dane/sklep', 'jdbc:h2:mem:./dane/sklep'], 'Bez mem baza trafia do pliku. Wszystko z mem znika razem z programem.'),
    45: Q('A', 'Do czego świetnie nadaje się H2 w pamięci?', ['Do nauki i szybkich prób', 'Do sklepu z milionem klientów', 'Do kopii zapasowych', 'Do przechowywania zdjęć użytkowników'], 'Testy ważnej aplikacji lepiej puszczać na tej samej bazie co na produkcji.'),
    46: Q('A', 'Testy przechodzą na H2, a na PostgreSQL zapytanie nie działa. Czemu?', ['Bazy różnią się składnią i typami', 'JDBC działa tylko z H2', 'PostgreSQL nie zna SELECT', 'Sterownik zmienia treść zapytań w losowy sposób'], 'Pomaga Testcontainers: prawdziwy PostgreSQL uruchamiany na czas testu.'),
    47: Q('B', 'Program wypisuje pustą listę, choć w bazie są dane. Co sprawdzisz najpierw?', ['Wersję Javy', 'Adres: czy to ta sama baza', 'Rozmiar okna', 'Liczbę kolumn w każdej z tabel'], 'Literówka w nazwie tworzy w H2 nową, pustą bazę bez żadnego błędu.'),
    48: Q('D', 'Metoda ma throws SQLException. Kto pokaże komunikat użytkownikowi?', ['Baza', 'Sterownik', 'Kompilator', 'Warstwa wyżej, np. kontroler'], 'Tam wiadomo, co człowiek próbował zrobić. Technikalia zapisz w logu.'),
    49: Q('A', 'Co jest złe w catch (SQLException e) { }?', ['Błąd znika bez śladu', 'Nie skompiluje się', 'Zamyka bazę', 'Powtarza zapytanie w nieskończoność'], 'Program działa dalej, jakby zapis się udał. Zaloguj błąd albo rzuć go dalej.'),
    50: Q('D', 'Co pokazać klientowi po błędzie bazy?', ['Treść SQL', 'Hasło do bazy', 'Cały stos wyjątku', 'Krótką informację i co może zrobić'], 'Treść SQL i nazwy tabel pomagają też atakującym.'),
    51: Q('A', 'Gdzie trzymać hasło do bazy?', ['W zmiennej środowiskowej lub sejfie haseł', 'W kodzie', 'W komentarzu', 'W nazwie bazy, żeby łatwo je znaleźć'], 'Kod trafia do repozytorium, a hasło zostaje w jego historii na zawsze.'),
    52: Q('C', 'Sklep otwiera nowe połączenie na każde kliknięcie. Co jest nie tak?', ['Nic', 'Złamana składnia', 'Łączenie jest kosztowne, lepsza jest pula', 'Kliknięcia trafią do różnych tabel w bazie'], 'Pula trzyma kilka gotowych połączeń i wypożycza je na chwilę.'),
    53: Q('A', 'Zbierasz nazwy do listy w Javie. Kiedy możesz zamknąć połączenie?', ['Po przepisaniu wierszy do listy', 'Przed pętlą', 'Zaraz po executeQuery()', 'Dopiero przy zamknięciu programu'], 'ResultSet potrzebuje otwartego połączenia, a gotowa lista już nie.'),
    54: Q('A', 'Metoda zwraca ResultSet z zamkniętego już połączenia. Co dostanie wywołujący?', ['Wyjątek przy next()', 'Pusty wynik', 'Kopię danych', 'Wszystkie wiersze, ale bez nazw kolumn'], 'Zwracaj listę obiektów, a nie otwarty wynik.'),
    55: Q('D', 'Ile wyników (ResultSet) może mieć naraz otwartych jeden Statement?', ['Dziesięć', 'Bez ograniczeń', 'Dwa', 'Jeden'], 'Nowe zapytanie zamyka poprzedni. W pętli w pętli użyj dwóch poleceń albo JOIN.'),
    56: Q('C', 'Jak najlepiej policzyć wiersze?', ['Pobrać wszystkie i liczyć w pętli', 'rows.size()', 'SELECT COUNT(*)', 'Sprawdzić największy numer id w tabeli'], 'Baza prześle jedną liczbę zamiast całej tabeli.'),
    57: Q('D', 'Czy ResultSet ma metodę size()?', ['Tak', 'Tak, po next()', 'Tylko w H2', 'Nie'], 'Zwykły wynik jest czytany w przód, a liczba wierszy może być jeszcze nieznana.'),
    58: Q('C', 'Program ma 500 zakupów i liczy sumę w Javie. Co jest prostsze?', ['Dwie pętle', 'Zapis do pliku', 'SELECT SUM(cena)', '500 osobnych zapytań po jednej cenie'], 'Niech baza liczy to, co umie policzyć. Java dostaje gotowy wynik.'),
    59: Q('C', 'Zapytanie w pętli po 1000 klientów. Jaki to problem?', ['Zły typ', 'Brak klucza', '1000 osobnych podróży do bazy', 'Baza przyjmuje najwyżej sto zapytań dziennie'], 'Nazywa się to N+1. Zwykle wystarczy jedno zapytanie z JOIN.'),
    60: Q('D', 'Co pracuje pod Hibernate i Spring Data JPA?', ['Pliki CSV', 'Osobny serwer', 'REST', 'JDBC'], 'Dlatego w ich błędach na dole stoi SQLException z kodem bazy.'),
    61: Q('A', 'Kiedy czyste JDBC jest dobrym wyborem?', ['Mały import lub proste narzędzie', 'Zawsze', 'Nigdy', 'Gdy nie wolno używać języka SQL'], 'Zero dodatkowych bibliotek i pełna kontrola, ale więcej pisania.'),
    62: Q('B', 'Co daje JdbcClient ze Springa?', ['Własną bazę', 'Ten sam SQL przy mniejszej ilości kodu', 'Zapytania bez SQL', 'Automatyczne tworzenie wszystkich tabel'], 'Sam zamyka zasoby i zamienia SQLException na czytelniejsze wyjątki.'),
    63: Q('B', 'Czemu nie pisać SELECT * w programie?', ['Nie działa w JDBC', 'Zmiana tabeli może zepsuć kod i przesyła za dużo', 'Jest zabronione', 'Gwiazdka zwraca tylko pierwszą kolumnę'], 'Wymień kolumny. Od razu widać, z czego korzysta program.'),
    64: Q('A', 'rows.getInt("cena") czy rows.getInt(2)?', ['Nazwa jest odporna na zmianę kolejności', 'Numer jest zawsze lepszy', 'Oba czytają co innego', 'Nazwa działa tylko w bazie H2'], 'Po dopisaniu kolumny na początku SELECT numer 2 oznaczałby co innego.'),
    65: Q('D', 'Czy wielkość liter w getString("Nazwa") ma znaczenie?', ['Tak, zawsze', 'Tylko w H2', 'Tylko dla polskich liter', 'Nie, JDBC ją pomija'], 'getString("NAZWA") i getString("nazwa") znajdą tę samą kolumnę.'),
    66: Q('D', 'Domyślny tryb połączenia: kiedy zapisuje się UPDATE?', ['Przy zamknięciu programu', 'Po commit()', 'Po następnym SELECT', 'Od razu po wykonaniu'], 'To autocommit. Gdy kilka zmian ma iść razem, wyłącz go i użyj transakcji.'),
    67: Q('C', 'Zapis kwoty 19,99. Jaki typ w Javie?', ['double', 'float', 'BigDecimal', 'String z przecinkiem'], 'W bazie DECIMAL, a w JDBC setBigDecimal i getBigDecimal. double gubi grosze.'),
    68: Q('A', 'Zapis daty urodzin. Jak podać ją do bazy?', ['setObject(1, LocalDate.of(…))', 'Jako dowolny tekst', 'Trzema liczbami', 'setInt(1, rok * 365 + dzień)'], 'Nowe sterowniki rozumieją java.time bez zamiany na java.sql.Date.'),
    69: Q('B', 'Tekst użytkownika sklejono z SQL. Jakie ryzyko?', ['Wolniejszy ekran', 'Ktoś dopisze własny kawałek SQL', 'Zły kolor tekstu', 'Baza zapisze tekst wielkimi literami'], 'To SQL Injection. Parametr w PreparedStatement zamyka tę drogę.'),
    70: Q('A', 'Co zobaczy kompilator w tekście "SELEC * FROM t"?', ['Zwykły napis, bez błędu', 'Błąd składni', 'Ostrzeżenie', 'Poprawi literówkę podczas kompilacji'], 'Dlatego zapytania sprawdza się testem, który naprawdę łączy się z bazą.'),
    71: Q('B', 'Kto zamyka się pierwszy w try (Connection c…; Statement s…; ResultSet r…)?', ['c', 'r', 's', 'Wszystkie w tej samej chwili'], 'Odwrotnie niż otwieranie: wynik, polecenie, połączenie.'),
    72: Q('C', 'W try (…) brakuje ResultSet, jest tylko Statement. Co z wynikiem?', ['Wycieknie na zawsze', 'Zgłosi błąd', 'Zamknie się razem ze Statement', 'Pozostanie otwarty do końca programu'], 'Zamykanie Statement zamyka jego wynik. Jawne zamknięcie jest jednak czytelniejsze.'),
    73: Q('D', 'Czy jedno Connection może obsługiwać wiele wątków naraz?', ['Tak, to zalecane', 'Tak, do 100', 'Tylko w PostgreSQL', 'Lepiej nie, każdy wątek bierze swoje'], 'Transakcja i wyniki by się pomieszały. Od rozdzielania jest pula.'),
    74: Q('A', 'Test zapisał dane i psuje następny test. Co zrobić?', ['Przed każdym przywracać ten sam stan', 'Zmienić kolejność', 'Usunąć drugi test', 'Uruchamiać testy tylko raz dziennie'], 'Np. świeża baza w pamięci albo ROLLBACK po teście.'),
    75: Q('C', 'Co oznacza getSQLState()?', ['Nazwę tabeli', 'Czas zapytania', 'Pięcioznakowy kod błędu', 'Liczbę wierszy, których nie udało się zapisać'], 'Np. 23505 to powtórka klucza. Kod jest pewniejszy niż treść komunikatu.'),
    76: Q('C', 'Czemu nie sprawdzać błędu po treści getMessage()?', ['Jest zawsze pusta', 'Jest za krótka', 'Zależy od wersji i języka', 'Bo można ją przeczytać tylko jeden raz'], 'H2 na polskim komputerze mówi po polsku. Kod zostaje ten sam.'),
    77: Q('C', 'Program zawisł na getConnection(). Pierwszy podejrzany?', ['Zły SELECT', 'Brak ORDER BY', 'Serwer lub sieć nie odpowiada', 'Za dużo kolumn w pierwszej z tabel'], 'Ustaw limit czasu łączenia, żeby po kilku sekundach dostać błąd zamiast ciszy.'),
    78: Q('C', '„Connection refused” przy łączeniu z PostgreSQL. Co to znaczy?', ['Złe hasło', 'Brak tabeli', 'Pod tym adresem i portem nikt nie słucha', 'Baza jest pełna i nie przyjmuje danych'], 'Sprawdź, czy serwer działa, i port, zwykle 5432. Złe hasło daje inny błąd.'),
    79: Q('C', 'Co powinien zawierać log przy błędzie bazy?', ['Hasło', 'Tylko słowo „błąd”', 'Kod, wyjątek i co robił program', 'Wszystkie dane klienta razem z adresem'], 'Bez haseł i danych osobowych, ale z numerem zamówienia lub żądania.'),
    80: Q('C', 'Co lepiej zwracać z metody czytającej zakupy?', ['ResultSet', 'Connection', 'List<Item>', 'Tekst sklejony przecinkami'], 'Reszta programu pracuje na zwykłych obiektach i nie zna bazy.'),
    81: Q('A', 'Gdzie w aplikacji trzymać kod JDBC?', ['W osobnej klasie, np. ItemRepository', 'W przycisku', 'W main', 'W każdej klasie, która potrzebuje danych'], 'Zmiana tabeli dotknie wtedy jednego miejsca.'),
    82: Q('D', 'Co zwróci findById, gdy zakupu nie ma?', ['Pusty ResultSet', 'Zakup z id 0', 'Losowy zakup', 'Optional.empty()'], 'Wywołujący od razu widzi, że wyniku może nie być, i musi to obsłużyć.'),
    83: Q('A', 'Dwie aplikacje naraz: jedna na H2 w pamięci, druga też. Czy widzą te same dane?', ['Nie, każda ma swoją pamięć', 'Tak', 'Tak, gdy nazwa jest ta sama', 'Tak, jeśli działają na jednym komputerze'], 'Do wspólnych danych potrzebny jest serwer bazy albo plik z odpowiednim trybem.'),
    84: Q('B', 'Kiedy powstaje tabela w programie z tej lekcji?', ['Przy kompilacji', 'Przy każdym uruchomieniu, bo baza jest w pamięci', 'Raz na zawsze', 'Przy pierwszym SELECT na tej tabeli'], 'W prawdziwej aplikacji tabele tworzy Flyway lub Liquibase.'),
    85: Q('B', 'Program na bazie w pliku robi CREATE TABLE przy każdym starcie. Drugi start?', ['Działa', 'Błąd, tabela już istnieje', 'Dane się podwoją', 'Tabela zostanie wyczyszczona i utworzona'], 'Na próbę pomaga IF NOT EXISTS, a na stałe migracje.'),
    86: Q('B', 'Jak sprawdzić, że połączenie jeszcze żyje?', ['connection.toString()', 'connection.isValid(2)', 'connection.size()', 'Porównać je operatorem == z nowym'], 'Liczba to limit czekania w sekundach. isClosed() mówi tylko, czy sam je zamknąłeś.'),
    87: Q('D', 'Pętla while (rows.next()) nie wykonała się ani razu. Co to znaczy?', ['Błąd SQL', 'Zamknięte połączenie', 'Zła nazwa kolumny', 'Wynik był pusty'], 'Każdy z pozostałych problemów dałby wyjątek.'),
    88: Q('A', 'Czemu println(rows) nie wypisze tabeli?', ['ResultSet to kursor, a nie lista', 'Brakuje średnika', 'Wynik jest pusty', 'println obsługuje tylko liczby i teksty'], 'Zobaczysz nazwę klasy sterownika. Wiersze trzeba przejść samemu.'),
    89: Q('D', 'Która część programu zna adres i hasło?', ['Każda klasa', 'ResultSet', 'Klasa Item', 'Jedno miejsce z ustawieniami'], 'Zmiana serwera to wtedy jedna linia w konfiguracji.'),
    90: Q('A', 'Co to jest DataSource?', ['Fabryka połączeń, zwykle z pulą', 'Wynik zapytania', 'Tabela', 'Plik z przykładowymi danymi do testów'], 'Zastępuje DriverManager w aplikacjach serwerowych. Spring Boot tworzy ją z ustawień.'),
    91: Q('D', 'Rekrutacja: „co to jest JDBC?”', ['Baza danych Oracle', 'Biblioteka do JSON', 'Zamiennik SQL', 'Standard Javy do pracy z bazami, z osobnym sterownikiem dla każdej'], 'Dodaj cztery kroki: połączenie, polecenie, wynik, zamknięcie.'),
    92: Q('A', 'Rekrutacja: „executeQuery a executeUpdate?”', ['Pierwsze zwraca wiersze, drugie liczbę zmienionych', 'Niczym', 'Drugie jest szybszym SELECT', 'Pierwsze zmienia dane, a drugie je czyta'], 'SELECT i zmiany danych, czyli INSERT, UPDATE, DELETE.'),
    93: Q('B', 'Rekrutacja: „czemu try-with-resources?”', ['Bo jest krótsze', 'Bo zamyka zasoby także po wyjątku', 'Bo łapie SQLException', 'Bo bez niego kod się nie skompiluje'], 'Wspomnij o wycieku połączeń: aplikacja działa, a po godzinie staje.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['ResultSet zaczyna przed pierwszym wierszem', 'Kolumny liczy się od 1', 'Pusty wynik SELECT to SQLException', 'Sterownik zależy od bazy'], 'Pusty wynik jest zwykłą odpowiedzią: next() zwraca false.'),
    95: Q('B', 'Program działa godzinę, potem „too many connections”. Co podejrzewasz?', ['Za dużą tabelę', 'Połączenia, których nikt nie zamyka', 'Zły typ kolumny', 'Zbyt długie nazwy kolumn w zapytaniach'], 'Szukaj getConnection() poza blokiem try ( … ).'),
    96: Q('C', 'Kolega zwraca z metody Connection, „żeby było łatwiej”. Co odpowiesz?', ['Świetnie', 'Dodaj jeszcze hasło', 'Kto je wtedy zamknie?', 'Zwróć lepiej trzy połączenia na zapas'], 'Kto otwiera, ten zamyka. Na zewnątrz oddaj gotowe dane.'),
    97: Q('B', 'Ułóż program czytający dane.', ['next, getConnection, executeQuery', 'getConnection, createStatement, executeQuery, next, getString', 'executeQuery, createStatement, getConnection', 'createStatement, getConnection, getString, next'], 'Każdy krok potrzebuje obiektu z poprzedniego.'),
    98: Q('B', 'Od czego zacząć, gdy zapytanie z Javy nie działa?', ['Od zmiany sterownika', 'Od uruchomienia tego samego SQL w konsoli bazy', 'Od nowej tabeli', 'Od przepisania programu na inną bibliotekę'], 'Od razu wiesz, czy winny jest SQL, czy kod Javy.'),
    99: Q('A', 'Które zdanie najlepiej opisuje sterownik?', ['Biblioteka, która zna język konkretnej bazy', 'Program na serwerze bazy', 'Część kompilatora', 'Klasa, którą piszesz sam dla każdej tabeli'], 'Dodajesz ją do projektu, a kod nadal używa java.sql.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Baza w pamięci wystarczy na produkcję', 'JDBC zastępuje SQL', 'Każda klasa powinna mieć własne połączenie', 'Połącz się, wyślij SQL, przeczytaj wiersze i zamknij'], 'Te same kroki wykonuje za Ciebie każda większa biblioteka.'),
  },
  grafiki: [
    { plik: 'q-kursor', pytania: [9, 18, 27, 87], svg: ['tabele', { title: 'Gdzie stoi kursor?',
      alt: 'Po executeQuery kursor stoi przed pierwszym wierszem. Każde next przesuwa go o jeden, a po ostatnim zwraca false.',
      tables: [{ name: 'kolejne wywołania', cols: ['wywołanie', 'zwraca', 'getString("nazwa")'], rows: [['executeQuery()', '', 'błąd, brak wiersza'], ['next()', 'true', 'mleko'], ['next()', 'true', 'chleb'], ['next()', 'true', 'ser'], ['next()', 'false', 'błąd, brak wiersza']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'no', '4,1': 'host' } }], note: 'Dlatego next() stoi w warunku while albo if.' }] },
    { plik: 'q-metody', pytania: [5, 6, 21, 92], svg: ['warstwy', { title: 'Trzy metody i to, co zwracają',
      alt: 'executeQuery zwraca wiersze, executeUpdate liczbę zmienionych wierszy, execute wartość true lub false.',
      rows: [{ name: 'executeQuery', desc: 'SELECT', tag: 'ResultSet', tone: 'ok' }, { name: 'executeUpdate', desc: 'INSERT, UPDATE, DELETE', tag: 'ile wierszy', tone: 'host' }, { name: 'execute', desc: 'dowolne polecenie, np. CREATE TABLE', tag: 'true / false', tone: 'vio' }], note: 'false z execute() znaczy „nie ma wierszy”, a nie „nie udało się”.' }] },
    { plik: 'q-wyciek', pytania: [19, 26, 95], svg: ['tabele', { title: 'Połączenia zajęte w bazie, limit 100',
      alt: 'Bez zamykania liczba połączeń rośnie do 100 i nowe są odrzucane. Z try utrzymuje się na poziomie 3.',
      tables: [{ name: 'po starcie aplikacji', cols: ['chwila', 'bez close()', 'z try ( … )'], rows: [['1 minuta', '4', '3'], ['20 minut', '58', '2'], ['40 minut', '100, odmowa', '3']], cell: { '1,1': 'host', '2,1': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'Liczby są przykładowe. Restart pomaga tylko na chwilę.' }] },
    { plik: 'q-adres', pytania: [10, 43, 44], svg: ['warstwy', { title: 'Trzy adresy H2',
      alt: 'Baza bez nazwy należy do jednego połączenia, nazwana z opóźnieniem żyje do końca programu, w pliku zostaje na dysku.',
      rows: [{ name: 'jdbc:h2:mem:', desc: 'tylko dla tego jednego połączenia', tag: 'do close()', tone: 'no' }, { name: 'mem:x + DELAY', desc: 'wspólna baza, DB_CLOSE_DELAY=-1', tag: 'do końca JVM', tone: 'host' }, { name: 'jdbc:h2:./x', desc: 'plik na dysku', tag: 'na stałe', tone: 'ok' }], note: 'Po prawej: jak długo żyją dane.' }] },
    { plik: 'q-liczenie', pytania: [56, 58, 59], svg: ['tabele', { title: 'Suma 100 000 cen: co jedzie przez sieć?',
      alt: 'Pętla po wierszach przesyła 100 tysięcy wierszy, zapytanie w pętli robi 100 tysięcy podróży, SUM przesyła jeden wiersz.',
      tables: [{ name: 'trzy sposoby', cols: ['sposób', 'zapytań', 'wierszy'], rows: [['zapytanie o każdą cenę', '100 000', '100 000'], ['SELECT cena i pętla', '1', '100 000'], ['SELECT SUM(cena)', '1', '1']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'host', '2,1': 'ok', '2,2': 'ok' } }], note: 'Najtańszy jest ten, w którym liczy baza.' }] },
  ],
};
