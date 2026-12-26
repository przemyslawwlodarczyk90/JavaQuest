// 08/19 Transakcje: wszystko albo nic, COMMIT, ROLLBACK, SAVEPOINT, dwa polaczenia, ponawianie, platnosc raz, dzialania po zatwierdzeniu
const { A, T, wciecie, tab, S, B, Q } = require('./_08_wspolne.cjs');
const KLOCKI = `// każde wywołanie to osobne połączenie z tą samą bazą, jak druga osoba przy innym komputerze
static Connection open() throws SQLException {
    return DriverManager.getConnection("jdbc:h2:mem:bank;LOCK_TIMEOUT=300");
}

static int run(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        statement.execute(sql);
        return statement.getUpdateCount(); // ile wierszy zmieniono
    }
}

static int number(Connection connection, String sql) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery(sql)) {
        rows.next();
        return rows.getInt(1);
    }
}

static String attempt(Connection connection, String sql) {
    try {
        return "zmieniono " + run(connection, sql);
    } catch (SQLException e) {
        return "odrzucone, kod " + e.getSQLState();
    }
}

`;
const X = (start, body, extra = '', dod = []) => A(KLOCKI + extra, `try (Connection db = open()) {\n${start ? `    run(db, ${T(start, 12)});\n` : ''}${wciecie(body, 4)}\n}`, 'Exception', dod);
const konta = `CREATE TABLE konta (id INT PRIMARY KEY, kto VARCHAR(20), saldo INT NOT NULL CHECK (saldo >= 0));
INSERT INTO konta VALUES (1, 'Ala', 100), (2, 'Olek', 50);`;
const suma = '"SELECT SUM(saldo) FROM konta"';
const WPIS = `interface Work<T> {
    T run(Connection connection) throws Exception;
}

static <T> T inTransaction(Connection connection, Work<T> work) throws Exception {
    connection.setAutoCommit(false);
    try {
        T result = work.run(connection);
        connection.commit();
        return result;
    } catch (Exception e) {
        connection.rollback(); // każdy wyjątek, nie tylko z bazy
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`;
const k = tab('konta', 'id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0)', [[1, 100], [2, 50]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Przelew to dwa polecenia: odejmij Ali, dodaj Olkowi. Co się stanie, gdy między nimi zgaśnie prąd? Ala ma mniej, Olek nic nie dostał, a pieniądze zniknęły. Transakcja skleja takie polecenia w całość: albo wykonają się wszystkie, albo żadne.' },
    { naglowek: 'Czym jest transakcja i co gwarantuje ACID', nowyNaglowek: 'Transakcja i cztery obietnice', tekst: 'Transakcja to grupa zmian z jednym wspólnym końcem: `COMMIT` zapisuje, `ROLLBACK` cofa. Baza obiecuje przy tym cztery rzeczy, w skrócie ACID:\n\n- **A**, niepodzielność: wszystko albo nic.\n- **C**, spójność: reguły tabel nie zostaną złamane.\n- **I**, izolacja: inni nie widzą niedokończonej pracy.\n- **D**, trwałość: po `COMMIT` zmiany przetrwają awarię.' },
    { naglowek: 'Transakcja jak zestaw w restauracji szybkiej obsługi', nowyNaglowek: 'Koszyk przy kasie', tekst: 'Wkładasz do koszyka chleb, mleko i ser. Dopóki nie zapłacisz, możesz wszystko odłożyć i nic się nie stało. Po zapłaceniu zakupy są Twoje. Kasa nie sprzeda Ci „pół koszyka”, bo karta odmówiła w połowie. Płatność to `COMMIT`, a odłożenie koszyka to `ROLLBACK`.' },
    { naglowek: 'Cykl życia transakcji', nowyNaglowek: 'Co widzi druga osoba?', tekst: 'Ala robi przelew, a Olek w tym czasie patrzy na jej konto z innego komputera:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Saldo Ali w trakcie przelewu 30 zł',
      alt: 'Przed COMMIT Ala widzi 70, a Olek 100. Po COMMIT oboje widzą 70.',
      tables: [{ name: 'kolejne chwile', cols: ['co się dzieje', 'widzi Ala', 'widzi Olek'], rows: [['początek', '100', '100'], ['UPDATE saldo - 30', '70', '100'], ['COMMIT', '70', '70']], cell: { '1,1': 'host', '1,2': 'net', '2,1': 'ok', '2,2': 'ok' } }], note: 'Swoje zmiany widzisz od razu, inni dopiero po COMMIT.' }] } },
    { naglowek: 'Udany przelew — COMMIT', nowyNaglowek: 'Praktyka: przelew w Javie', tekst: 'Połączenie JDBC zatwierdza domyślnie każde polecenie osobno. Trzeba to wyłączyć:', kod: `connection.setAutoCommit(false);           // od teraz polecenia tworzą jedną transakcję
try {
    int taken = statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
    int given = statement.executeUpdate("UPDATE konta SET saldo = saldo + 30 WHERE id = 2");
    if (taken != 1 || given != 1) throw new IllegalStateException("Nie ma takiego konta");
    connection.commit();
} catch (SQLException | RuntimeException e) {
    connection.rollback();                  // żadne konto się nie zmieniło
    throw e;
} finally {
    connection.setAutoCommit(true);         // połączenie wraca do puli w zwykłym stanie
}` },
    { naglowek: 'ROLLBACK po naruszeniu CHECK oraz częściowe cofnięcie przez SAVEPOINT', nowyNaglowek: 'Praktyka: punkt powrotu', tekst: '`SAVEPOINT` pozwala cofnąć tylko końcówkę, a resztę zatwierdzić:', kod: `BEGIN;
INSERT INTO zamowienia VALUES (1, 'Ala');

SAVEPOINT przed_prezentem;
UPDATE magazyn SET ile = ile - 1 WHERE produkt = 'prezent';   -- CHECK: brak sztuk, błąd
ROLLBACK TO SAVEPOINT przed_prezentem;                        -- cofa tylko prezent

COMMIT;                                                       -- zamówienie zostaje` },
    { naglowek: 'Kolejność działań przy ręcznym sterowaniu transakcją', nowyNaglowek: 'Trzy zakończenia', tekst: 'Transakcja kończy się tylko na jeden z tych sposobów:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Jak może skończyć się transakcja?',
      alt: 'COMMIT zapisuje na stałe. ROLLBACK cofa wszystko. Zerwane połączenie lub awaria też cofa.',
      rows: [{ name: 'COMMIT', desc: 'wszystkie zmiany zostają i widzą je inni', tag: 'zapis', tone: 'ok' }, { name: 'ROLLBACK', desc: 'jakby transakcji nigdy nie było', tag: 'cofnięcie', tone: 'no' }, { name: 'zerwane połączenie', desc: 'baza cofa zmiany sama', tag: 'cofnięcie', tone: 'no' }], note: 'ROLLBACK TO SAVEPOINT nie kończy transakcji, cofa tylko jej część.' }] } },
    { naglowek: 'Widoczność własnych zmian, trwałość po zamknięciu połączenia i periodic commit', nowyNaglowek: 'Praktyka: import po kawałku', tekst: 'Milion wierszy w jednej transakcji długo trzyma blokady. Zatwierdzaj partie i zapisuj postęp razem z danymi:', kod: `connection.setAutoCommit(false);
for (List<Row> part : parts) {
    insertRows(connection, part);
    saveProgress(connection, part.getLast().id());   // w tej samej transakcji
    connection.commit();
}
// Po awarii czytasz ostatni numer i ruszasz od następnego. Nic nie wejdzie dwa razy.` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zamówienie razem z pozycjami i stanem magazynu.\n- `@Transactional` w Springu: `COMMIT` i `ROLLBACK` pisze za Ciebie.\n- Migracje bazy, które mają wejść całe albo wcale.\n- Zgłoszenie „zapłacono, a zamówienia nie ma”.' },
    { naglowek: 'Pułapka: brak transakcji przy operacji wieloetapowej', nowyNaglowek: 'Pułapki', tekst: '- Domyślnie każde polecenie jest osobną transakcją.\n- `UPDATE`, który zmienił zero wierszy, nie jest błędem. Sprawdzaj wynik.\n- `rollback` rób po każdym wyjątku, nie tylko `SQLException`.\n- Nie wysyłaj e-maila przed `COMMIT`.\n- Nie czekaj na inny serwer w środku transakcji.\n- W PostgreSQL po błędzie reszta poleceń też odpada, aż do cofnięcia.' },
    { naglowek: 'Przelew bez transakcji — pieniądze mogą zniknąć', nowyNaglowek: 'Źle: dwa osobne zapisy', tekst: 'Pierwsze polecenie zapisało się na stałe, zanim drugie zawiodło:', kod: `// autocommit włączony, czyli domyślnie
statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");   // zapisane

int balance = Integer.parseInt(text);                                         // wyjątek!

statement.executeUpdate("UPDATE konta SET saldo = saldo + 30 WHERE id = 2");   // nigdy się nie wykona` },
    { naglowek: 'Poprawka: cały przelew w jednej transakcji', nowyNaglowek: 'Dobrze: jedna metoda pilnuje końca', tekst: 'Napisz `COMMIT` i `ROLLBACK` raz, a w środku podawaj samą pracę:', kod: `inTransaction(connection, db -> {
    change(db, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
    change(db, "UPDATE konta SET saldo = saldo + 30 WHERE id = 2");
    return null;
});

@Transactional                                    // w Springu to samo robi adnotacja
public void transfer(int from, int to, int amount) { … }` },
    { naglowek: 'Kiedy jawna transakcja, kiedy wystarczy autocommit', tekst: '- Jedno polecenie: wystarczy tryb domyślny. Samo w sobie jest niepodzielne.\n- Dwie zmiany, które muszą iść razem: transakcja.\n- Odczyt, sprawdzenie i zapis: transakcja i warunek w `UPDATE` albo blokada.\n- Długie liczenie i wysyłanie: poza transakcją.' },
    { naglowek: 'Podsumowanie', tekst: 'Transakcja daje regułę „wszystko albo nic”. Wyłącz autocommit, wykonaj zmiany, sprawdź liczbę wierszy i zakończ przez `COMMIT` albo `ROLLBACK`. Trzymaj transakcję krótką, a skutki poza bazą, jak e-mail, zostaw na później. Co dokładnie widzą równoległe transakcje, pokaże lekcja o poziomach izolacji.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób przelew 30 zł i z drugiego połączenia sprawdź saldo przed zatwierdzeniem oraz po nim.', hint: 'Drugie open() to druga osoba.', solution: X(konta, `try (Connection olek = open()) {
    db.setAutoCommit(false);
    run(db, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
    run(db, "UPDATE konta SET saldo = saldo + 30 WHERE id = 2");
    String sql = "SELECT saldo FROM konta WHERE id = 1";
    System.out.println("przed COMMIT: Ala widzi " + number(db, sql) + ", Olek widzi " + number(olek, sql)); // 70 i 100
    db.commit();
    System.out.println("po COMMIT: Olek widzi " + number(olek, sql)); // 70
}`) },
    2: { prompt: 'Usuń przez pomyłkę wszystkie konta, zauważ to po liczbie zmienionych wierszy i cofnij.', hint: 'DELETE bez WHERE. Sprawdź wynik przed commit().', solution: X(konta, `db.setAutoCommit(false);
int deleted = run(db, "DELETE FROM konta"); // zapomniane WHERE id = 2
System.out.println("usunięto " + deleted + ", zostało " + number(db, "SELECT COUNT(*) FROM konta"));
if (deleted == 1) db.commit();
else db.rollback();
System.out.println("po cofnięciu: " + number(db, "SELECT COUNT(*) FROM konta")); // 2`) },
    3: { prompt: 'Sprawdź, czy rollback() cofnie zmianę w trybie domyślnym.', hint: 'Każde polecenie zatwierdza się samo. Porównaj z wyłączonym autocommit.', solution: X(konta, `for (boolean auto : new boolean[]{true, false}) {
    db.setAutoCommit(auto);
    run(db, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
    if (!auto) db.rollback(); // w trybie automatycznym nie ma już czego cofać, a część sterowników zgłosi wyjątek
    System.out.println("autocommit " + auto + ": saldo " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 90, potem nadal 90
}`) },
    4: { prompt: 'Przerwij przelew wyjątkiem między poleceniami. Porównaj sumę pieniędzy bez transakcji i z transakcją.', hint: 'Suma na wszystkich kontach powinna zostać taka sama.', solution: X(konta, `for (boolean transaction : new boolean[]{false, true}) {
    run(db, "UPDATE konta SET saldo = 100 WHERE id = 1");
    db.setAutoCommit(!transaction);
    try {
        run(db, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
        Integer.parseInt("trzydzieści"); // awaria w połowie
        run(db, "UPDATE konta SET saldo = saldo + 30 WHERE id = 2");
        if (transaction) db.commit();
    } catch (NumberFormatException e) {
        if (transaction) db.rollback();
    }
    db.setAutoCommit(true);
    System.out.println((transaction ? "z transakcją: " : "bez transakcji: ") + number(db, ${suma})); // 120, potem 150
}`) },
    5: { prompt: 'Spróbuj wypłacić za dużo: najpierw dodaj Olkowi, potem odejmij Ali. Cofnij całość po błędzie CHECK.', hint: 'Pierwsze polecenie się udało, więc bez rollback() Olek miałby prezent.', solution: X(konta, `db.setAutoCommit(false);
System.out.println("dodanie: " + attempt(db, "UPDATE konta SET saldo = saldo + 300 WHERE id = 2"));
System.out.println("odjęcie: " + attempt(db, "UPDATE konta SET saldo = saldo - 300 WHERE id = 1")); // 23513
System.out.println("w środku transakcji suma: " + number(db, ${suma})); // 450
db.rollback();
System.out.println("po cofnięciu: " + number(db, ${suma}));             // 150`) },
    6: { prompt: 'Napisz metodę transfer, która sama zaczyna transakcję, kończy ją i przywraca ustawienie połączenia.', hint: 'try, commit, catch z rollback, finally z setAutoCommit.', solution: X(konta, `transfer(db, 1, 2, 30);
System.out.println("Ala: " + number(db, "SELECT saldo FROM konta WHERE id = 1") + ", autocommit " + db.getAutoCommit());
try {
    transfer(db, 1, 2, 500);
} catch (SQLException e) {
    System.out.println("odmowa " + e.getSQLState() + ", Olek: " + number(db, "SELECT saldo FROM konta WHERE id = 2") + ", autocommit " + db.getAutoCommit());
}`, `static void transfer(Connection connection, int from, int to, int amount) throws SQLException {
    if (amount <= 0 || from == to) throw new IllegalArgumentException("Zły przelew");
    boolean previous = connection.getAutoCommit();
    connection.setAutoCommit(false);
    try (PreparedStatement update = connection.prepareStatement("UPDATE konta SET saldo = saldo + ? WHERE id = ?")) {
        for (int[] step : new int[][]{{-amount, from}, {amount, to}}) {
            update.setInt(1, step[0]);
            update.setInt(2, step[1]);
            if (update.executeUpdate() != 1) throw new IllegalStateException("Nie ma konta " + step[1]);
        }
        connection.commit();
    } catch (SQLException | RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(previous);
    }
}

`) },
    7: { prompt: 'Zrób przelew na konto 99, którego nie ma. Pokaż, że baza nie zgłasza błędu, i obsłuż to.', hint: 'executeUpdate zwraca 0.', solution: X(konta, `db.setAutoCommit(false);
int taken = run(db, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
int given = run(db, "UPDATE konta SET saldo = saldo + 30 WHERE id = 99");
System.out.println("odjęto w " + taken + " wierszu, dodano w " + given); // 1 i 0, bez wyjątku
if (taken == 1 && given == 1) {
    db.commit();
    System.out.println("wysłane");
} else {
    db.rollback();
    System.out.println("nie ma takiego odbiorcy, suma nadal " + number(db, ${suma})); // 150
}`) },
    8: { prompt: 'Pokaż trzy litery z ACID trzema małymi próbami: niepodzielność, spójność i izolację.', hint: 'Rollback, CHECK i drugie połączenie.', solution: X(konta, `db.setAutoCommit(false);
run(db, "UPDATE konta SET saldo = 0 WHERE id = 1");
run(db, "DELETE FROM konta WHERE id = 2");
try (Connection other = open()) {
    System.out.println("I: druga osoba widzi sumę " + number(other, ${suma})); // 150
}
db.rollback();
System.out.println("A: po cofnięciu znikają obie zmiany: " + number(db, ${suma})); // 150
System.out.println("C: ujemne saldo " + attempt(db, "UPDATE konta SET saldo = -1 WHERE id = 1")); // 23513
db.rollback();
// D, trwałość, wymaga bazy w pliku i ponownego otwarcia.`) },
    9: { prompt: 'Zapisz zamówienie z opcjonalnym prezentem. Gdy prezentu zabraknie, cofnij tylko prezent.', hint: 'Savepoint savepoint = connection.setSavepoint().', solution: X("CREATE TABLE zamowienia (nr INT, kto VARCHAR(20));\nCREATE TABLE magazyn (produkt VARCHAR(20), ile INT CHECK (ile >= 0));\nINSERT INTO magazyn VALUES ('prezent', 1);", `for (int nr = 1; nr <= 2; nr++) {
    db.setAutoCommit(false);
    run(db, "INSERT INTO zamowienia VALUES (" + nr + ", 'Ala')");
    Savepoint beforeGift = db.setSavepoint();
    try {
        run(db, "UPDATE magazyn SET ile = ile - 1 WHERE produkt = 'prezent'");
        System.out.println("zamówienie " + nr + " z prezentem");
    } catch (SQLException e) {
        db.rollback(beforeGift);
        System.out.println("zamówienie " + nr + " bez prezentu");
    }
    db.commit();
}
System.out.println("zamówień: " + number(db, "SELECT COUNT(*) FROM zamowienia")); // 2`) },
    10: { prompt: 'Zamknij połączenie bez commit() i sprawdź z innego, czy zmiana została.', hint: 'H2 cofa niezatwierdzone zmiany. Nie licz na to w każdym sterowniku.', solution: X(konta, `try (Connection forgetful = open()) {
    forgetful.setAutoCommit(false);
    run(forgetful, "UPDATE konta SET saldo = 0");
    System.out.println("w środku: " + number(forgetful, ${suma})); // 0
} // zamknięte bez commit()
System.out.println("po zamknięciu: " + number(db, ${suma}));       // 150
// Standard JDBC zostawia ten przypadek sterownikowi, a Oracle potrafi zatwierdzić. Zawsze kończ sam.`) },
    11: { prompt: 'Sprawdź, co robi setAutoCommit(true) w środku niedokończonej transakcji.', hint: 'Zajrzyj z drugiego połączenia.', solution: X(konta, `try (Connection other = open()) {
    db.setAutoCommit(false);
    run(db, "UPDATE konta SET saldo = 1 WHERE id = 1");
    System.out.println("przed: " + number(other, "SELECT saldo FROM konta WHERE id = 1")); // 100
    db.setAutoCommit(true); // po cichu zatwierdza!
    System.out.println("po: " + number(other, "SELECT saldo FROM konta WHERE id = 1"));    // 1
}
// Dlatego w finally najpierw musi być rollback() po błędzie, a dopiero potem setAutoCommit(true).`) },
    12: { prompt: 'Utwórz tabelę w środku transakcji i cofnij. Co zostało?', hint: 'W H2, MySQL i Oracle CREATE zatwierdza poprzednie zmiany. W PostgreSQL nie.', solution: X(konta, `db.setAutoCommit(false);
run(db, "UPDATE konta SET saldo = 1 WHERE id = 1");
run(db, "CREATE TABLE notatki (tekst VARCHAR(20))");
db.rollback();
System.out.println("saldo: " + number(db, "SELECT saldo FROM konta WHERE id = 1"));         // 1: zapisane przez CREATE
System.out.println("notatki: " + attempt(db, "INSERT INTO notatki VALUES ('jestem')"));     // tabela też jest
db.rollback();`) },
    13: { prompt: 'Zapisz zamówienie z trzema pozycjami. Gdy jedna jest zła, nie zostaw pustego zamówienia.', hint: 'Nagłówek i pozycje w jednej transakcji.', solution: X('CREATE TABLE zamowienia (nr INT PRIMARY KEY, kto VARCHAR(20));\nCREATE TABLE pozycje (zamowienie INT REFERENCES zamowienia, produkt VARCHAR(20) NOT NULL, ile INT CHECK (ile > 0));', `record Item(String product, int count) { }
List<List<Item>> orders = List.of(
        List.of(new Item("kubek", 2), new Item("szal", 1), new Item("koc", 1)),
        List.of(new Item("kubek", 1), new Item("szal", 0), new Item("koc", 1))); // zero sztuk
db.setAutoCommit(false);
for (int nr = 1; nr <= orders.size(); nr++) {
    try (PreparedStatement insert = db.prepareStatement("INSERT INTO pozycje VALUES (?, ?, ?)")) {
        run(db, "INSERT INTO zamowienia VALUES (" + nr + ", 'Ala')");
        for (Item item : orders.get(nr - 1)) {
            insert.setInt(1, nr);
            insert.setString(2, item.product());
            insert.setInt(3, item.count());
            insert.executeUpdate();
        }
        db.commit();
        System.out.println("zamówienie " + nr + " zapisane");
    } catch (SQLException e) {
        db.rollback();
        System.out.println("zamówienie " + nr + " odrzucone, kod " + e.getSQLState());
    }
}
System.out.println("zamówień " + number(db, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + number(db, "SELECT COUNT(*) FROM pozycje")); // 1 i 3`) },
    14: { prompt: 'Sprawdź trwałość: zapisz do bazy w pliku jedną zmianę z COMMIT i jedną bez, zamknij i otwórz ponownie.', hint: 'jdbc:h2: i ścieżka do pliku w katalogu tymczasowym.', solution: A(KLOCKI, `Path folder = Files.createTempDirectory("bank");
String url = "jdbc:h2:" + folder.resolve("dane").toString().replace('\\\\', '/');
try (Connection first = DriverManager.getConnection(url)) {
    run(first, "CREATE TABLE notatki (tekst VARCHAR(20))");
    first.setAutoCommit(false);
    run(first, "INSERT INTO notatki VALUES ('zatwierdzona')");
    first.commit();
    run(first, "INSERT INTO notatki VALUES ('porzucona')");
    first.rollback();
}
try (Connection second = DriverManager.getConnection(url)) { // baza została zamknięta i czyta z pliku
    System.out.println("po ponownym otwarciu: " + number(second, "SELECT COUNT(*) FROM notatki")); // 1
}
try (var files = Files.list(folder)) {
    for (Path file : files.toList()) Files.delete(file);
}
Files.delete(folder);`) },
    15: { prompt: 'Zmierz 3000 zapisów do bazy w pliku: każdy osobno i wszystkie w jednej transakcji.', hint: 'Każde zatwierdzenie to dodatkowa praca. Na dysku serwera różnica bywa stukrotna.', solution: A(KLOCKI, `Path folder = Files.createTempDirectory("bank");
try (Connection db = DriverManager.getConnection("jdbc:h2:" + folder.resolve("dane").toString().replace('\\\\', '/'))) {
    run(db, "CREATE TABLE t (id INT, tekst VARCHAR(20))");
    for (int round = 0; round < 2; round++) for (boolean auto : new boolean[]{true, false}) {
        db.setAutoCommit(auto);
        long start = System.nanoTime();
        try (PreparedStatement insert = db.prepareStatement("INSERT INTO t VALUES (?, 'wiersz')")) {
            for (int i = 0; i < 3000; i++) {
                insert.setInt(1, i);
                insert.executeUpdate();
            }
        }
        if (!auto) db.commit();
        if (round == 1) System.out.println((auto ? "osobno: " : "razem: ") + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}
try (var files = Files.list(folder)) {
    for (Path file : files.toList()) Files.delete(file);
}
Files.delete(folder);`) },
    16: { prompt: 'Sprzedaj towar bez wcześniejszego SELECT: warunek stanu w UPDATE, wpis o sprzedaży w tej samej transakcji.', hint: 'WHERE ile >= ?. Zero zmienionych wierszy znaczy „za mało”.', solution: X("CREATE TABLE magazyn (produkt VARCHAR(20) PRIMARY KEY, ile INT); INSERT INTO magazyn VALUES ('szal', 5);\nCREATE TABLE sprzedaz (produkt VARCHAR(20), ile INT);", `for (int count : new int[]{3, 3, 2}) {
    db.setAutoCommit(false);
    if (run(db, "UPDATE magazyn SET ile = ile - " + count + " WHERE produkt = 'szal' AND ile >= " + count) == 1) {
        run(db, "INSERT INTO sprzedaz VALUES ('szal', " + count + ")");
        db.commit();
        System.out.println("sprzedano " + count);
    } else {
        db.rollback();
        System.out.println("za mało na " + count);
    }
}
System.out.println("zostało " + number(db, "SELECT ile FROM magazyn") + ", sprzedano " + number(db, "SELECT SUM(ile) FROM sprzedaz")); // 0 i 5`) },
    17: { prompt: 'Napisz wspólną metodę inTransaction, której podajesz samą pracę. Sprawdź sukces i wyjątek.', hint: 'Interfejs z jedną metodą, która może rzucić wyjątek.', solution: X(konta, `int balance = inTransaction(db, connection -> {
    run(connection, "UPDATE konta SET saldo = saldo + 5 WHERE id = 1");
    return number(connection, "SELECT saldo FROM konta WHERE id = 1");
});
System.out.println("nowe saldo: " + balance); // 105
try {
    inTransaction(db, connection -> {
        run(connection, "UPDATE konta SET saldo = 0");
        throw new IllegalStateException("jednak nie");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", suma: " + number(db, ${suma})); // 155
}`, WPIS) },
    18: { prompt: 'Zapisz zamówienie i wiadomość do wysłania w jednej transakcji. Wysyłaj osobno, a wysłane oznacz.', hint: 'Tabela do_wyslania. Ten sposób nazywa się outbox.', solution: X('CREATE TABLE zamowienia (nr INT PRIMARY KEY);\nCREATE TABLE do_wyslania (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(60), wyslane BOOLEAN DEFAULT FALSE);', `for (int nr : new int[]{1, 2, 2}) { // drugie zamówienie 2 to błąd
    try {
        inTransaction(db, connection -> {
            run(connection, "INSERT INTO do_wyslania (tekst) VALUES ('Dziękujemy za zamówienie " + nr + "')");
            return run(connection, "INSERT INTO zamowienia VALUES (" + nr + ")");
        });
    } catch (SQLException e) {
        System.out.println("odrzucone " + nr + ", wiadomość też znikła");
    }
}
Map<Integer, String> waiting = new LinkedHashMap<>();
try (Statement statement = db.createStatement(); ResultSet rows = statement.executeQuery("SELECT id, tekst FROM do_wyslania WHERE NOT wyslane ORDER BY id")) {
    while (rows.next()) waiting.put(rows.getInt("id"), rows.getString("tekst"));
}
for (var message : waiting.entrySet()) {
    System.out.println("wysyłam: " + message.getValue()); // awaria po tej linii wyśle wiadomość drugi raz, ale nigdy zero razy
    run(db, "UPDATE do_wyslania SET wyslane = TRUE WHERE id = " + message.getKey());
}
System.out.println("czeka: " + number(db, "SELECT COUNT(*) FROM do_wyslania WHERE NOT wyslane")); // 0`, WPIS) },
    19: { prompt: 'Dwie osoby zmieniają to samo konto naraz. Sprawdź, co dostanie druga, zanim pierwsza zatwierdzi.', hint: 'Druga czeka na blokadę wiersza. LOCK_TIMEOUT ustawiono na 300 ms.', solution: X(konta, `try (Connection olek = open()) {
    db.setAutoCommit(false);
    run(db, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
    long start = System.nanoTime();
    System.out.println("to samo konto: " + attempt(olek, "UPDATE konta SET saldo = saldo - 20 WHERE id = 1")); // HYT00
    System.out.println("czekał co najmniej 250 ms: " + ((System.nanoTime() - start) / 1_000_000 >= 250));
    System.out.println("inne konto: " + attempt(olek, "UPDATE konta SET saldo = saldo - 20 WHERE id = 2"));  // od razu
    db.commit();
    System.out.println("po COMMIT: " + attempt(olek, "UPDATE konta SET saldo = saldo - 20 WHERE id = 1"));
    System.out.println("saldo Ali: " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 70
}`) },
    20: { prompt: 'Zgub jedną z dwóch wypłat przez odczyt do Javy i zapis gotowej liczby. Potem napraw.', hint: 'Oba połączenia czytają 100. Poprawka: saldo = saldo - ?.', solution: X(konta, `try (Connection olek = open()) {
    String read = "SELECT saldo FROM konta WHERE id = 1";
    int first = number(db, read), second = number(olek, read); // oboje widzą 100
    run(db, "UPDATE konta SET saldo = " + (first - 10) + " WHERE id = 1");
    run(olek, "UPDATE konta SET saldo = " + (second - 20) + " WHERE id = 1");
    System.out.println("gotowa liczba: " + number(db, read)); // 80, a wypłacono razem 30

    run(db, "UPDATE konta SET saldo = 100 WHERE id = 1");
    run(db, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
    run(olek, "UPDATE konta SET saldo = saldo - 20 WHERE id = 1");
    System.out.println("liczy baza: " + number(db, read));     // 70
}`) },
    21: { prompt: 'Zaimportuj 1000 wierszy partiami po 100. Partia ze złym wierszem ma odpaść cała, a reszta wejść.', hint: 'Commit po każdej udanej partii, rollback po złej.', solution: X('CREATE TABLE pomiary (id INT PRIMARY KEY, wartosc INT CHECK (wartosc >= 0));', `db.setAutoCommit(false);
List<Integer> failed = new ArrayList<>();
try (PreparedStatement insert = db.prepareStatement("INSERT INTO pomiary VALUES (?, ?)")) {
    for (int part = 0; part < 10; part++) {
        try {
            for (int i = part * 100; i < (part + 1) * 100; i++) {
                insert.setInt(1, i);
                insert.setInt(2, i == 457 ? -1 : i); // jeden zły pomiar
                insert.executeUpdate();
            }
            db.commit();
        } catch (SQLException e) {
            db.rollback();
            failed.add(part);
        }
    }
}
System.out.println("zapisane: " + number(db, "SELECT COUNT(*) FROM pomiary") + ", do sprawdzenia partie: " + failed); // 900, [4]`) },
    22: { prompt: 'Zaimportuj listę tak, aby odpadły tylko złe wiersze, a dobre weszły jednym COMMIT.', hint: 'Punkt powrotu przed każdym wierszem. Zwalniaj go po sukcesie.', solution: X('CREATE TABLE ceny (produkt VARCHAR(10) PRIMARY KEY, cena INT CHECK (cena > 0));', `List<String[]> rows = List.of(new String[]{"kubek", "25"}, new String[]{"szal", "-5"}, new String[]{"kubek", "30"}, new String[]{"koc", "90"});
db.setAutoCommit(false);
try (PreparedStatement insert = db.prepareStatement("INSERT INTO ceny VALUES (?, ?)")) {
    for (String[] row : rows) {
        Savepoint beforeRow = db.setSavepoint();
        try {
            insert.setString(1, row[0]);
            insert.setInt(2, Integer.parseInt(row[1]));
            insert.executeUpdate();
            db.releaseSavepoint(beforeRow);
        } catch (SQLException e) {
            db.rollback(beforeRow); // w PostgreSQL bez tego odpadłyby też wszystkie następne wiersze
            System.out.println("pominięty " + String.join(" ", row) + ", kod " + e.getSQLState());
        }
    }
}
db.commit();
System.out.println("zapisane: " + number(db, "SELECT COUNT(*) FROM ceny")); // 2`) },
    23: { prompt: 'Zrób przetwarzanie, które po awarii rusza od miejsca przerwania i niczego nie liczy dwa razy.', hint: 'Numer ostatniego elementu zapisuj w tej samej transakcji co wynik.', solution: X('CREATE TABLE postep (ostatni INT); INSERT INTO postep VALUES (0);\nCREATE TABLE wynik (suma INT); INSERT INTO wynik VALUES (0);', `try {
    process(db, 6); // awaria przy elemencie 6
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", zapisany postęp: " + number(db, "SELECT ostatni FROM postep")); // 5
}
process(db, -1);
System.out.println("suma 1..10: " + number(db, "SELECT suma FROM wynik")); // 55`, WPIS + `static void process(Connection connection, int failAt) throws Exception {
    for (int i = number(connection, "SELECT ostatni FROM postep") + 1; i <= 10; i++) {
        int item = i;
        inTransaction(connection, db -> {
            run(db, "UPDATE wynik SET suma = suma + " + item);
            if (item == failAt) throw new IllegalStateException("awaria przy " + item);
            return run(db, "UPDATE postep SET ostatni = " + item);
        });
    }
}

`) },
    24: { prompt: 'Ponów całą transakcję, gdy wiersz jest zajęty. Ogranicz liczbę prób i rozróżniaj rodzaje błędów.', hint: 'HYT00 i 40001 można ponowić. Złamanego CHECK nie ma sensu.', solution: X(konta, `try (Connection slow = open()) {
    slow.setAutoCommit(false);
    run(slow, "UPDATE konta SET saldo = saldo - 1 WHERE id = 1");
    CompletableFuture<Void> release = CompletableFuture.runAsync(() -> {
        try {
            Thread.sleep(700); // ktoś trzyma blokadę dłużej niż 300 ms
            slow.commit();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    });
    System.out.println("udało się w próbie " + retry(db, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1"));
    release.join();
}
System.out.println("saldo: " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 89
try {
    retry(db, "UPDATE konta SET saldo = -5 WHERE id = 1");
} catch (SQLException e) {
    System.out.println("bez ponawiania: " + e.getSQLState()); // 23513
}`, WPIS + `static int retry(Connection connection, String sql) throws Exception {
    for (int attempt = 1; ; attempt++) {
        try {
            inTransaction(connection, db -> run(db, sql)); // od początku, na świeżych danych
            return attempt;
        } catch (SQLException e) {
            boolean busy = List.of("HYT00", "40001").contains(e.getSQLState());
            if (!busy || attempt == 5) throw e;
            Thread.sleep(20L * attempt + new Random().nextInt(20)); // różne przerwy, by nie zderzać się znowu
        }
    }
}

`) },
    25: { prompt: 'Zabezpiecz płatność przed podwójnym kliknięciem: ten sam klucz żądania pobiera pieniądze raz.', hint: 'Klucz UNIQUE zapisany w tej samej transakcji co pobranie.', solution: X(konta + '\nCREATE TABLE platnosci (klucz VARCHAR(20) PRIMARY KEY, kwota INT);', `for (String key : List.of("abc-1", "abc-1", "abc-2")) {
    try {
        inTransaction(db, connection -> {
            run(connection, "INSERT INTO platnosci VALUES ('" + key + "', 30)"); // najpierw klucz
            return run(connection, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
        });
        System.out.println(key + ": pobrano 30");
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        System.out.println(key + ": już zapłacone, zwracam poprzedni wynik");
    }
}
System.out.println("saldo: " + number(db, "SELECT saldo FROM konta WHERE id = 1")); // 40`, WPIS) },
    26: { prompt: 'Zapisuj nieudane próby przelewu tak, aby wpis przetrwał rollback.', hint: 'Wpis w osobnym połączeniu ma własną transakcję.', solution: X(konta + '\nCREATE TABLE proby (opis VARCHAR(60));', `try (Connection log = open()) {
    for (int amount : new int[]{30, 500}) {
        try {
            inTransaction(db, connection -> {
                run(log, "INSERT INTO proby VALUES ('próba " + amount + "')");                   // zostanie zawsze
                run(connection, "INSERT INTO proby VALUES ('wykonano " + amount + "')");        // zniknie po cofnięciu
                return run(connection, "UPDATE konta SET saldo = saldo - " + amount + " WHERE id = 1");
            });
        } catch (SQLException e) {
            System.out.println("odmowa dla " + amount);
        }
    }
}
System.out.println("prób: " + number(db, "SELECT COUNT(*) FROM proby WHERE opis LIKE 'próba%'") + ", wykonanych: "
        + number(db, "SELECT COUNT(*) FROM proby WHERE opis LIKE 'wykonano%'")); // 2 i 1
// W Springu: @Transactional(propagation = Propagation.REQUIRES_NEW) na metodzie zapisującej próbę.`, WPIS) },
    27: { prompt: 'Zbieraj działania „po zatwierdzeniu” i uruchamiaj je dopiero po COMMIT. Po cofnięciu nie rób nic.', hint: 'Lista Runnable, wykonywana za commit().', solution: X(konta, `transfer(db, 30);
transfer(db, 500);`, `static void transfer(Connection connection, int amount) throws SQLException {
    List<Runnable> afterCommit = new ArrayList<>();
    connection.setAutoCommit(false);
    try {
        run(connection, "UPDATE konta SET saldo = saldo + " + amount + " WHERE id = 2");
        afterCommit.add(() -> System.out.println("e-mail do Olka: dostajesz " + amount + " zł"));
        run(connection, "UPDATE konta SET saldo = saldo - " + amount + " WHERE id = 1");
        connection.commit();
        afterCommit.forEach(Runnable::run);
    } catch (SQLException e) {
        connection.rollback();
        System.out.println("przelew " + amount + " cofnięty, e-mail nie wyszedł");
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    28: { prompt: 'Zmierz, jak długo czeka druga osoba, gdy w transakcji pytasz inny serwer, a jak długo, gdy pytasz przed nią.', hint: 'Udawany serwer odpowiada po 200 ms.', solution: X(konta, `for (boolean inside : new boolean[]{true, false}) {
    try (Connection other = open()) {
        CountDownLatch started = new CountDownLatch(1);
        CompletableFuture<Void> transfer = CompletableFuture.runAsync(() -> {
            try {
                if (!inside) Thread.sleep(200); // odpowiedź serwera przed transakcją
                db.setAutoCommit(false);
                run(db, "UPDATE konta SET saldo = saldo - 1 WHERE id = 1");
                started.countDown();
                if (inside) Thread.sleep(200);  // blokada trzymana przez cały czas
                db.commit();
                db.setAutoCommit(true);
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        });
        started.await();
        long start = System.nanoTime();
        run(other, "UPDATE konta SET saldo = saldo - 1 WHERE id = 1");
        System.out.println((inside ? "serwer w środku: " : "serwer przed: ") + "druga osoba czekała " + (System.nanoTime() - start) / 1_000_000 + " ms");
        transfer.join();
    }
}`) },
    29: { prompt: 'Zbuduj mały bank: 500 losowych przelewów, część odrzucona. Sprawdź sumę pieniędzy i zgodność historii z saldami.', hint: 'Saldo = saldo początkowe + wpływy − wypływy.', solution: X("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0)); INSERT INTO konta SELECT x, 1000 FROM SYSTEM_RANGE(1, 5);\nCREATE TABLE historia (skad INT, dokad INT, kwota INT);", `Random random = new Random(7);
int rejected = 0;
for (int i = 0; i < 500; i++) {
    int from = random.nextInt(5) + 1, to = random.nextInt(5) + 1, amount = random.nextInt(600) + 1;
    if (from == to) continue;
    try {
        inTransaction(db, connection -> {
            run(connection, "INSERT INTO historia VALUES (" + from + ", " + to + ", " + amount + ")");
            run(connection, "UPDATE konta SET saldo = saldo + " + amount + " WHERE id = " + to);
            return run(connection, "UPDATE konta SET saldo = saldo - " + amount + " WHERE id = " + from);
        });
    } catch (SQLException e) {
        rejected++;
    }
}
System.out.println("odrzucone: " + rejected + ", w historii: " + number(db, "SELECT COUNT(*) FROM historia"));
System.out.println("suma: " + number(db, ${suma})); // 5000
System.out.println("konta niezgodne z historią: " + number(db, """
        SELECT COUNT(*) FROM konta k WHERE saldo <> 1000
            + (SELECT COALESCE(SUM(kwota), 0) FROM historia WHERE dokad = k.id)
            - (SELECT COALESCE(SUM(kwota), 0) FROM historia WHERE skad = k.id)
        """)); // 0`, WPIS) },
    30: { prompt: 'Zrealizuj zakup: magazyn, jednorazowy kupon, zamówienie i płatność. Odmowa płatności ma oddać kupon i towar.', hint: 'Płatność udaj zapisem z CHECK. Policz stan po każdej próbie.', solution: X("CREATE TABLE magazyn (produkt VARCHAR(20), ile INT CHECK (ile >= 0)); INSERT INTO magazyn VALUES ('szal', 2);\nCREATE TABLE kupony (kod VARCHAR(10), uzyty BOOLEAN); INSERT INTO kupony VALUES ('LATO', FALSE);\nCREATE TABLE portfele (kto VARCHAR(10), saldo INT CHECK (saldo >= 0)); INSERT INTO portfele VALUES ('Ala', 100), ('Olek', 10);\nCREATE TABLE zamowienia (kto VARCHAR(10), kwota INT);", `for (String who : List.of("Olek", "Ala", "Ala")) {
    try {
        int price = inTransaction(db, connection -> buy(connection, who));
        System.out.println(who + ": kupione za " + price);
    } catch (SQLException e) {
        System.out.println(who + ": odmowa, kod " + e.getSQLState());
    }
    System.out.println("  szale " + number(db, "SELECT ile FROM magazyn") + ", wolne kupony " + number(db, "SELECT COUNT(*) FROM kupony WHERE NOT uzyty")
            + ", zamówienia " + number(db, "SELECT COUNT(*) FROM zamowienia"));
}
// Olek: odmowa, kupon wraca. Ala: 40 z kuponem, potem 50 bez niego.`, WPIS + `static int buy(Connection connection, String who) throws SQLException {
    run(connection, "UPDATE magazyn SET ile = ile - 1 WHERE produkt = 'szal'");
    boolean coupon = run(connection, "UPDATE kupony SET uzyty = TRUE WHERE kod = 'LATO' AND NOT uzyty") == 1;
    int price = coupon ? 40 : 50;
    run(connection, "INSERT INTO zamowienia VALUES ('" + who + "', " + price + ")");
    run(connection, "UPDATE portfele SET saldo = saldo - " + price + " WHERE kto = '" + who + "'");
    return price;
}

`) },
  },
  quiz: {
    1: Q('B', 'Czym jest transakcja?', ['Każdym zapytaniem SELECT', 'Grupą zmian, która wchodzi cała albo wcale', 'Kopią zapasową', 'Połączeniem dwóch tabel w jeden wynik'], 'Przelew to dwa UPDATE. Transakcja nie pozwoli, by został zapisany tylko jeden.'),
    2: Q('A', 'Co oznacza A w ACID?', ['Niepodzielność: wszystko albo nic', 'Automatyzację', 'Autoryzację', 'Aktualność danych w każdej kopii bazy'], 'Od słowa „atomicity”. Błąd w połowie cofa też to, co już się udało.'),
    3: Q('B', 'Co oznacza C w ACID?', ['Szyfrowanie', 'Spójność: reguły tabel są zachowane', 'Kopiowanie', 'Kolejność wykonywania poleceń w kodzie'], 'CHECK, klucze i UNIQUE obowiązują po każdej transakcji. Reguł, których nie zapisano, baza nie zna.'),
    4: Q('D', 'Co oznacza I w ACID?', ['Indeksowanie', 'Import', 'Identyfikator', 'Izolację: niedokończonej pracy nie widać'], 'Jak mocno transakcje są oddzielone, ustala poziom izolacji.'),
    5: Q('B', 'Co oznacza D w ACID?', ['Dostępność', 'Trwałość: po COMMIT dane przetrwają awarię', 'Długość transakcji', 'Usuwanie starych danych po zatwierdzeniu'], 'Baza przed potwierdzeniem zapisuje zmiany w dzienniku na dysku.'),
    6: Q('B', 'Co robi setAutoCommit(false)?', ['Cofa zmiany', 'Łączy kolejne polecenia w jedną transakcję', 'Wyłącza zapis', 'Zamyka połączenie po każdym poleceniu'], 'Od tej chwili zmiany czekają na Twoje commit() albo rollback().'),
    7: Q('D', 'Co robi commit()?', ['Otwiera transakcję', 'Zamyka połączenie', 'Cofa ostatnie polecenie', 'Zapisuje zmiany na stałe i pokazuje je innym'], 'Od tej chwili rollback() już ich nie cofnie, a blokady wierszy znikają.'),
    8: Q('A', 'Co robi rollback()?', ['Cofa zmiany od początku transakcji', 'Cofa ostatni COMMIT', 'Usuwa tabelę', 'Cofa tylko ostatnie polecenie UPDATE'], 'Dane wracają do stanu z ostatniego zatwierdzenia.'),
    9: Q('B', 'Po co SAVEPOINT?', ['Żeby zapisać kopię bazy', 'Żeby móc cofnąć tylko część transakcji', 'Żeby przyspieszyć COMMIT', 'Żeby zatwierdzić zmiany przed końcem transakcji'], 'Np. nieudany prezent cofasz, a zamówienie zostaje.'),
    10: Q('B', 'Czy jedna transakcja może zmienić kilka tabel?', ['Nie', 'Tak, w tej samej bazie', 'Tylko dwie', 'Tak, ale każda tabela ma osobny COMMIT'], 'Zamówienie, pozycje i magazyn zapisują się wtedy razem.'),
    11: S('C', 'Co zwróci ostatnie zapytanie?', ['70', '30', '100', 'NULL'], 'ROLLBACK cofnął zmianę, więc saldo wróciło do 100.', 'SELECT saldo FROM konta WHERE id = 1', [k], { przed: 'BEGIN;\nUPDATE konta SET saldo = saldo - 30 WHERE id = 1;\nROLLBACK;' }),
    12: S('A', 'Co zwróci ostatnie zapytanie?', ['70', '100', '130', 'Nic'], 'COMMIT zakończył transakcję. Późniejszy ROLLBACK nie ma już czego cofać.', 'SELECT saldo FROM konta WHERE id = 1', [k], { przed: 'BEGIN;\nUPDATE konta SET saldo = saldo - 30 WHERE id = 1;\nCOMMIT;\nROLLBACK;' }),
    13: S('D', 'Transakcja jeszcze trwa. Co widzi to samo połączenie?', ['100', 'Nic', '30', '70'], 'Własne zmiany widzisz od razu. Inne połączenie zobaczy 100 aż do COMMIT.', 'SELECT saldo FROM konta WHERE id = 1', [k], { przed: 'BEGIN;\nUPDATE konta SET saldo = saldo - 30 WHERE id = 1;' }),
    14: S('C', 'Co zwróci ostatnie zapytanie?', ['100, 50', '70, 0', '70, 50', '100, 0'], 'Cofnięto tylko zmiany po punkcie powrotu, czyli wyzerowanie drugiego konta.', 'SELECT saldo FROM konta ORDER BY id', [k], { przed: 'BEGIN;\nUPDATE konta SET saldo = saldo - 30 WHERE id = 1;\nSAVEPOINT a;\nUPDATE konta SET saldo = 0 WHERE id = 2;\nROLLBACK TO SAVEPOINT a;\nCOMMIT;' }),
    15: B('D', 'Czemu ostatnie polecenie się nie uda?', ['Nie ma konta 1', 'Transakcja nie jest zaczęta', 'Dwa UPDATE wymagają SAVEPOINT', 'Saldo spadłoby poniżej zera'], 'CHECK odrzucił drugi UPDATE. Pierwszy nadal czeka: trzeba zrobić ROLLBACK, inaczej Olek dostanie prezent.', 'CREATE TABLE konta (id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0));\nINSERT INTO konta VALUES (1, 100), (2, 50);\nBEGIN;\nUPDATE konta SET saldo = saldo + 300 WHERE id = 2;\nUPDATE konta SET saldo = saldo - 300 WHERE id = 1'),
    16: S('A', 'Przelew na konto 9, którego nie ma. Ile jest razem na kontach?', ['120', '150', '180', '100'], 'Drugi UPDATE zmienił zero wierszy, a to nie jest błąd. Sprawdzaj wynik executeUpdate().', 'SELECT SUM(saldo) FROM konta', [k], { przed: 'BEGIN;\nUPDATE konta SET saldo = saldo - 30 WHERE id = 1;\nUPDATE konta SET saldo = saldo + 30 WHERE id = 9;\nCOMMIT;' }),
    17: S('B', 'Co zwróci ostatnie zapytanie?', ['3', '2', '0', '1'], 'DELETE też można cofnąć, dopóki nie było COMMIT.', 'SELECT COUNT(*) FROM konta', [k], { przed: 'BEGIN;\nDELETE FROM konta;\nROLLBACK;' }),
    18: S('C', 'Dwa punkty powrotu, cofnięcie do pierwszego. Co zostanie?', ['1, 2', '1, 2, 3', '1', 'Nic'], 'Powrót do punktu a kasuje wszystko po nim, razem z punktem b.', 'SELECT nr FROM t ORDER BY nr', [], { przed: 'CREATE TABLE t (nr INT);\nBEGIN;\nINSERT INTO t VALUES (1);\nSAVEPOINT a;\nINSERT INTO t VALUES (2);\nSAVEPOINT b;\nINSERT INTO t VALUES (3);\nROLLBACK TO SAVEPOINT a;\nCOMMIT;' }),
    19: B('B', 'Czemu ostatnie polecenie się nie uda?', ['Tabela jest pusta', 'Nie ma punktu o nazwie b', 'Punktu nie można cofnąć dwa razy', 'ROLLBACK wymaga wcześniejszego COMMIT'], 'Baza zna tylko punkty ustawione w tej transakcji. Tu istnieje tylko a.', 'CREATE TABLE t (nr INT);\nBEGIN;\nSAVEPOINT a;\nINSERT INTO t VALUES (1);\nROLLBACK TO SAVEPOINT b'),
    20: S('C', 'Tryb domyślny, bez BEGIN. Co zwróci zapytanie?', ['100', 'NULL', '70', '130'], 'UPDATE zatwierdził się sam, więc ROLLBACK nie ma czego cofać.', 'SELECT saldo FROM konta WHERE id = 1', [k], { przed: 'UPDATE konta SET saldo = saldo - 30 WHERE id = 1;\nROLLBACK;' }),
    21: S('B', 'Zakup z warunkiem na stan. Ile zostanie sztuk?', ['-1', '2', '0', '5'], 'Drugi UPDATE nie pasuje, bo zostały 2 sztuki. Zmienia zero wierszy i po tym poznajesz brak towaru.', 'SELECT ile FROM magazyn', [tab('magazyn', 'produkt VARCHAR(10), ile INT', [['szal', 5]])], { przed: 'UPDATE magazyn SET ile = ile - 3 WHERE ile >= 3;\nUPDATE magazyn SET ile = ile - 3 WHERE ile >= 3;' }),
    22: Q('C', 'Co jest domyślne w nowym połączeniu JDBC?', ['Jedna transakcja do zamknięcia', 'Tylko odczyt', 'Każde polecenie zatwierdza się samo', 'Zatwierdzanie co dziesięć poleceń'], 'Dlatego przelew z dwóch poleceń bez ustawień jest niebezpieczny.'),
    23: Q('C', 'Aplikacja padła po pierwszym UPDATE, bez COMMIT. Co zrobi baza?', ['Dokończy przelew', 'Zapisze połowę', 'Cofnie zmianę', 'Zablokuje konto do ręcznej naprawy'], 'Serwer zauważa zerwane połączenie i wycofuje niedokończoną transakcję.'),
    24: Q('D', 'Serwer bazy stracił prąd sekundę po COMMIT. Co z danymi?', ['Przepadły', 'Zostanie połowa', 'Zależy od SELECT', 'Baza odtworzy je z dziennika po starcie'], 'COMMIT czeka, aż opis zmian trafi do dziennika na dysku.'),
    25: Q('C', 'Które działania muszą być w jednej transakcji?', ['Dwa różne raporty', 'Odczyt pogody i zapis logu', 'Zamówienie i jego pozycje', 'Zapis klienta i wysłanie mu e-maila'], 'Zamówienie bez pozycji nie ma sensu. E-maila baza nie umie cofnąć.'),
    26: Q('A', 'Jedno polecenie UPDATE zmienia 1000 wierszy i pada na setnym. Co zostanie?', ['Żadna zmiana', '99 zmian', '100 zmian', '900 niezmienionych i 100 pustych'], 'Pojedyncze polecenie też jest niepodzielne, nawet bez BEGIN.'),
    27: Q('A', 'Gdzie wstawić rollback()?', ['W catch, po każdym wyjątku', 'Po commit()', 'Przed pierwszym poleceniem', 'Tylko tam, gdzie łapiesz błąd składni SQL'], 'Wyjątek z Javy, np. NumberFormatException, też przerywa pracę w połowie.'),
    28: Q('A', 'Po co przywracać setAutoCommit(true) w finally?', ['Połączenie wraca do puli i dostanie je ktoś inny', 'Inaczej COMMIT nie zadziała', 'Żeby cofnąć zmiany', 'Żeby następna transakcja była szybsza'], 'Kolejny użytkownik myślałby, że zapisał dane, a one czekałyby na commit().'),
    29: Q('C', 'setAutoCommit(true) w środku transakcji. Co zrobi?', ['Cofnie zmiany', 'Zgłosi błąd', 'Zatwierdzi je po cichu', 'Zacznie nową transakcję obok starej'], 'Po błędzie najpierw rollback(), dopiero potem przywrócenie trybu.'),
    30: Q('D', 'Połączenie zamknięto bez commit(). Co ze zmianami według JDBC?', ['Zawsze zapisane', 'Zawsze cofnięte', 'Czekają do jutra', 'Zależy od sterownika'], 'H2 i PostgreSQL cofną, Oracle może zatwierdzić. Zawsze kończ jawnie.'),
    31: Q('A', 'CREATE TABLE w środku transakcji w MySQL lub Oracle. Co się stanie?', ['Wcześniejsze zmiany się zatwierdzą', 'Tabela będzie tymczasowa', 'Błąd', 'ROLLBACK usunie tabelę i cofnie zmiany'], 'W PostgreSQL CREATE jest zwykłą częścią transakcji i da się go cofnąć.'),
    32: Q('D', 'PostgreSQL: w transakcji polecenie dało błąd. Co z następnymi?', ['Działają normalnie', 'Wykonają się po COMMIT', 'Poprawią błąd', 'Są odrzucane aż do ROLLBACK'], '„current transaction is aborted”. Pomaga ROLLBACK albo wcześniejszy SAVEPOINT.'),
    33: Q('B', 'PostgreSQL: po błędzie w transakcji wysłano COMMIT. Wynik?', ['Zapis części zmian', 'Cofnięcie całości', 'Ponowienie polecenia', 'Zapis wszystkiego poza błędnym poleceniem'], 'Serwer odpowie słowem ROLLBACK. Łatwo to przeoczyć, gdy wyjątek został połknięty.'),
    34: Q('A', 'Kiedy wysłać e-mail „Dziękujemy za zakup”?', ['Po COMMIT', 'Przed pierwszym INSERT', 'W środku transakcji', 'Tuż przed COMMIT, żeby zdążyć na czas'], 'Po ROLLBACK zakupu nie ma, a wysłanej wiadomości nie cofniesz.'),
    35: Q('A', 'Aplikacja padła między COMMIT a wysłaniem e-maila. Jak nie zgubić wiadomości?', ['Zapisać ją w bazie w tej samej transakcji', 'Wysłać dwa razy', 'Wysłać przed COMMIT', 'Wydłużyć transakcję o wysyłanie'], 'Osobny proces czyta tabelę i wysyła. To wzorzec outbox.'),
    36: Q('D', 'Czemu nie pytać innego serwera w środku transakcji?', ['Java tego zabrania', 'Traci się wynik', 'Baza zapisze odpowiedź', 'Blokady wierszy trwają przez cały czas czekania'], 'Serwer odpowiada 30 sekund, a inni klienci stoją w kolejce do tego samego wiersza.'),
    37: Q('C', 'Ala i Olek zmieniają ten sam wiersz. Ala nie zatwierdziła. Co z Olkiem?', ['Nadpisze zmianę Ali', 'Dostanie zero wierszy', 'Czeka na koniec transakcji Ali', 'Jego zmiana wejdzie zaraz po UPDATE Ali'], 'Wiersz jest zablokowany. Po przekroczeniu czasu baza może zgłosić błąd.'),
    38: Q('D', 'Obie osoby odczytały saldo 100. Jedna zapisuje 90, druga 80. Co jest źle?', ['Nic', 'Saldo będzie ujemne', 'Baza zgłosi błąd', 'Pierwsza wypłata zniknęła'], 'To zgubiona aktualizacja. Pomaga saldo = saldo - 20, blokada albo numer wersji.'),
    39: Q('B', 'Który zapis jest odporny na dwie wypłaty naraz?', ['SET saldo = 80', 'SET saldo = saldo - 20 WHERE saldo >= 20', 'SELECT, a potem SET saldo = ?', 'Dwa razy SELECT i porównanie wyników'], 'Baza czyta i zmienia wiersz jednym ruchem, pod blokadą.'),
    40: Q('C', 'Co robi SELECT … FOR UPDATE?', ['Zmienia wiersze', 'Czyta szybciej', 'Czyta i blokuje wiersze do końca transakcji', 'Pokazuje niezatwierdzone zmiany innych'], 'Inni czekają ze zmianą, więc odczytane saldo pozostanie aktualne do Twojego COMMIT.'),
    41: Q('C', 'FOR UPDATE z włączonym autocommit. Co daje?', ['Blokadę na godzinę', 'Blokadę tabeli', 'Prawie nic, blokada znika zaraz po odczycie', 'Blokadę do zamknięcia całego połączenia'], 'Transakcja kończy się razem z poleceniem. Najpierw wyłącz autocommit.'),
    42: Q('B', 'Ala blokuje konto 1 i chce 2, a Olek blokuje 2 i chce 1. Co zrobi baza?', ['Poczeka bez końca', 'Przerwie jedną z transakcji', 'Wykona obie', 'Zdejmie obie blokady i zapisze zmiany'], 'To zakleszczenie. Ponów przerwaną transakcję, a konta blokuj zawsze w tej samej kolejności.'),
    43: Q('A', 'Które błędy warto ponowić całą transakcją?', ['Zakleszczenie i zajęty wiersz', 'Złamany CHECK', 'Błąd składni', 'Brak tabeli albo literówkę w kolumnie'], 'Tamte są chwilowe. Reszta za drugim razem da ten sam wynik.'),
    44: Q('B', 'Czemu ponawiać całą transakcję, a nie ostatnie polecenie?', ['Bo tak jest krócej', 'Poprzednie zmiany cofnięto, a dane mogły się zmienić', 'Baza pamięta polecenia', 'Bo ostatnie polecenie zawsze jest odczytem'], 'Odczytaj wszystko od nowa i dopiero wtedy licz.'),
    45: Q('B', 'Import miliona wierszy w jednej transakcji. Co grozi?', ['Nic', 'Długie blokady, a błąd na końcu cofa wszystko', 'Utrata indeksów', 'Zapisanie co drugiego wiersza z importu'], 'Partie po kilka tysięcy ułatwiają też wznowienie.'),
    46: Q('D', 'Milion zapisów, każdy z osobnym COMMIT. Co grozi?', ['Długa blokada', 'Brak trwałości', 'Utrata danych', 'Bardzo wolny import'], 'Każde zatwierdzenie czeka na zapis dziennika na dysk.'),
    47: Q('D', 'Import partiami padł w połowie. Skąd wiadomo, gdzie wznowić?', ['Z liczby błędów', 'Z godziny awarii', 'Od początku', 'Z numeru zapisanego w tej samej transakcji co partia'], 'Postęp zapisany osobno mógłby nie zgadzać się z danymi.'),
    48: Q('D', 'Klient kliknął „Zapłać” dwa razy. Co zatrzyma drugie pobranie?', ['Transakcja', 'SAVEPOINT', 'Szybszy serwer', 'Unikalny klucz żądania zapisany z płatnością'], 'Dwie poprawne transakcje i tak pobrałyby pieniądze dwa razy.'),
    49: Q('D', 'Co robi @Transactional w Springu przy udanej metodzie?', ['ROLLBACK', 'Nic', 'SAVEPOINT', 'Zaczyna transakcję i na końcu robi COMMIT'], 'Spring owija metodę obiektem pośrednim, który pisze ten kod za Ciebie.'),
    50: Q('C', 'Metoda z @Transactional rzuciła IOException. Co domyślnie zrobi Spring?', ['ROLLBACK', 'Ponowi metodę', 'COMMIT', 'Zostawi transakcję otwartą na później'], 'Domyślnie cofa tylko po RuntimeException i Error. Ustaw rollbackFor = Exception.class.'),
    51: Q('C', 'Metoda klasy woła swoją inną metodę z @Transactional. Co się dzieje?', ['Dwie transakcje', 'Zawsze błąd', 'Adnotacja nie działa, bo pominięto obiekt pośredni', 'Druga metoda dostaje osobne połączenie z bazą'], 'Przenieś metodę do innej klasy albo oznacz tę wywoływaną z zewnątrz.'),
    52: Q('D', 'Wyjątek w metodzie z @Transactional złapano i zapisano tylko w logu. Co się stanie?', ['Na pewno ROLLBACK', 'Ponowienie', 'Zamknięcie aplikacji', 'Spring go nie zobaczy i zrobi COMMIT'], 'Połowa pracy zostanie zapisana. Rzuć wyjątek dalej.'),
    53: Q('A', 'Co daje propagation = REQUIRES_NEW?', ['Osobną transakcję z własnym COMMIT', 'Punkt powrotu', 'Brak transakcji', 'Dłuższy czas oczekiwania na blokadę'], 'Np. zapis nieudanej próby przetrwa cofnięcie głównej pracy. Potrzebuje drugiego połączenia.'),
    54: Q('A', 'Po co readOnly = true przy odczycie w Springu?', ['To wskazówka, która pozwala pominąć śledzenie zmian', 'Szyfruje dane', 'Zakłada indeksy', 'Blokuje tabele na czas całego odczytu'], 'Hibernate nie porównuje wtedy obiektów, a baza może odrzucić przypadkowy zapis.'),
    55: Q('D', 'Gdzie w aplikacji zwykle zaczyna się transakcja?', ['W kontrolerze', 'W każdej metodzie repozytorium', 'W widoku HTML', 'W metodzie serwisu opisującej całą czynność'], 'Serwis wie, że „złóż zamówienie” to kilka zapisów.'),
    56: Q('D', 'Baza i zewnętrzny system płatności. Czy jedna transakcja obejmie oba?', ['Tak, zawsze', 'Tak, przez SAVEPOINT', 'Tak, z autocommit', 'Zwykle nie, potrzebne są stany i wyrównywanie'], 'Zapisz „oczekuje”, poproś o płatność, zapisz wynik. Po błędzie zrób zwrot.'),
    57: Q('A', 'Co to jest działanie wyrównujące (saga)?', ['Osobny krok, który odwraca skutek wcześniejszego', 'ROLLBACK w dwóch bazach', 'Drugi COMMIT', 'Kopia zapasowa robiona przed każdym zakupem'], 'Np. zwrot pieniędzy, gdy magazyn odmówił. Oba zdarzenia zostają w historii.'),
    58: Q('C', 'Czemu transakcja „idle in transaction” w PostgreSQL to kłopot?', ['Zajmuje jeden port', 'Zmienia dane', 'Trzyma blokady i nie pozwala sprzątać starych wersji', 'Zawsze kończy się zakleszczeniem po minucie'], 'Ktoś zaczął i nie skończył. Ustaw idle_in_transaction_session_timeout.'),
    59: Q('C', 'Pracujesz na produkcji w konsoli. Jak bezpiecznie poprawić jeden wiersz?', ['UPDATE bez WHERE', 'DELETE i INSERT', 'BEGIN, UPDATE, sprawdzenie liczby wierszy, COMMIT', 'UPDATE, a przy pomyłce szybki ROLLBACK'], 'Bez BEGIN zmiana jest od razu na stałe. „UPDATE 58214” zamiast 1 to znak na ROLLBACK.'),
    60: Q('A', 'Zostawiasz otwarte BEGIN z UPDATE w konsoli i idziesz na obiad. Skutek?', ['Inni czekają na zmieniony wiersz', 'Żaden', 'Baza zrobi COMMIT', 'Konsola sama przywróci poprzednie dane'], 'Kolejne żądania zajmują połączenia, aż pula się wyczerpie.'),
    61: Q('C', 'Czy cofnięta transakcja oddaje numer z IDENTITY?', ['Tak', 'Tak, po restarcie', 'Nie, zostaje dziura w numeracji', 'Tak, jeśli była ostatnia w kolejce'], 'Licznik działa poza transakcją, by inni nie musieli czekać. Do numerów faktur użyj osobnej tabeli.'),
    62: Q('C', 'Czy sam SELECT potrzebuje transakcji?', ['Nigdy', 'Zawsze jawnej', 'Czasem, gdy kilka odczytów ma pokazać tę samą chwilę', 'Tak, bo bez niej nie widać zatwierdzonych danych'], 'Np. suma i lista w raporcie. Potrzebny jest też odpowiedni poziom izolacji.'),
    63: Q('A', 'Sprawdzasz w Javie, czy login jest wolny, i robisz INSERT. Czy transakcja wystarczy?', ['Nie, potrzebny jest UNIQUE', 'Tak', 'Tak, z SAVEPOINT', 'Tak, jeśli sprawdzenie jest w tej samej metodzie'], 'Dwie transakcje naraz nie widzą swoich nowych wierszy i obie uznają login za wolny.'),
    64: Q('A', 'Który warunek rezerwuje ostatnie miejsce tylko raz?', ['UPDATE … SET wolne = wolne - 1 WHERE wolne > 0', 'SELECT wolne, potem UPDATE', 'INSERT bez sprawdzenia', 'SELECT wolne w dwóch osobnych transakcjach'], 'Druga osoba zobaczy zero zmienionych wierszy i dostanie „brak miejsc”.'),
    65: Q('C', 'Co to jest „numer wersji” (@Version)?', ['Numer migracji', 'Wersja Javy', 'Kolumna, która wykrywa, że ktoś zmienił wiersz wcześniej', 'Liczba transakcji wykonanych na całej tabeli'], 'UPDATE … WHERE id = ? AND wersja = 3. Zero wierszy: odśwież dane i spróbuj ponownie.'),
    66: Q('A', 'Kiedy lepsza jest wersja, a kiedy FOR UPDATE?', ['Wersja przy rzadkich konfliktach i długiej edycji', 'Wersja zawsze', 'FOR UPDATE przy formularzu otwartym godzinę', 'FOR UPDATE wtedy, gdy nikt inny nie zmienia danych'], 'Blokady nie trzyma się przez czas, w którym człowiek myśli.'),
    67: Q('D', 'Do czego służy dziennik zapisu (WAL)?', ['Do logów aplikacji', 'Do haseł', 'Do historii SELECT', 'Do odtworzenia zatwierdzonych zmian po awarii'], 'Dopisanie na koniec pliku jest szybkie, a właściwe tabele baza zapisze później.'),
    68: Q('D', 'Wyłączono czekanie na dysk przy COMMIT. Co zyskujesz i tracisz?', ['Nic', 'Szybkość bez wad', 'Trwałość, tracąc szybkość', 'Szybkość, ryzykując ostatnie zmiany przy awarii'], 'Dla licznika odsłon może być w porządku, dla przelewów nie.'),
    69: Q('C', 'Jak sprawdzić w teście, że błąd cofa całość?', ['Sprawdzić tylko wyjątek', 'Policzyć wiersze przed testem', 'Wywołać błąd w ostatnim kroku i policzyć wiersze', 'Uruchomić metodę dwa razy z dobrymi danymi'], 'Test z błędem w pierwszym kroku nie wykryje braku transakcji.'),
    70: Q('B', 'Test z @Transactional w Springu. Co dzieje się po nim?', ['COMMIT', 'ROLLBACK, baza zostaje czysta', 'Usunięcie tabel', 'Zapis danych do użycia w następnym teście'], 'Ale nie sprawdzisz tak kodu działającego po COMMIT ani błędów wykrywanych dopiero przy zatwierdzeniu.'),
    71: Q('B', 'Batch: executeBatch() wysłał 100 wierszy przy autocommit. Czy to jedna transakcja?', ['Zawsze', 'Zależy od sterownika, więc wyłącz autocommit', 'Nigdy', 'Tak, bo wszystkie wiersze wysłano jednocześnie'], 'Batch to sposób wysyłania. O wspólnym losie decyduje transakcja.'),
    72: Q('A', 'Co zwalnia blokady wierszy?', ['COMMIT albo ROLLBACK', 'Koniec polecenia UPDATE', 'Zamknięcie ResultSet', 'Kolejny SELECT na tym samym wierszu'], 'Dlatego zmiany gorących wierszy rób pod koniec krótkiej transakcji.'),
    73: Q('B', 'Czy zwykły SELECT w PostgreSQL czeka na czyjś niezatwierdzony UPDATE?', ['Tak, zawsze', 'Nie, widzi poprzednią wersję wiersza', 'Tak, do 30 sekund', 'Nie, widzi nową, jeszcze niezatwierdzoną'], 'Baza trzyma kilka wersji wiersza, więc czytający i piszący sobie nie przeszkadzają.'),
    74: Q('C', 'Zapis w dwóch bazach, po jednym COMMIT w każdej. Co może się zdarzyć?', ['Nic złego', 'Bazy się połączą', 'Pierwszy COMMIT się uda, a drugi nie', 'Drugi COMMIT cofnie automatycznie pierwszy'], 'Zapisz do jednej bazy, a drugą powiadom przez outbox.'),
    75: Q('B', 'Jak zagnieździć transakcję w transakcji w czystym SQL?', ['BEGIN w BEGIN', 'Przez SAVEPOINT', 'Przez dwa COMMIT', 'Przez UNION dwóch poleceń INSERT'], 'Drugie BEGIN w PostgreSQL da tylko ostrzeżenie, a w MySQL zatwierdzi pierwszą transakcję.'),
    76: Q('D', 'Po co RELEASE SAVEPOINT?', ['Zatwierdza zmiany', 'Cofa zmiany', 'Kończy transakcję', 'Usuwa punkt, który nie jest już potrzebny'], 'Zmiany nadal czekają na COMMIT. Przy tysiącach punktów oszczędza to pamięć.'),
    77: Q('C', 'Transakcja zatwierdziła zły przelew. Jak go naprawić?', ['ROLLBACK', 'Usunąć z historii', 'Nową transakcją w drugą stronę', 'Przywrócić SAVEPOINT sprzed COMMIT'], 'Historia pokaże błąd i korektę. Tak działa księgowość.'),
    78: Q('D', 'Czemu komunikat „Zapisano” pokazywać dopiero po commit()?', ['Bo jest ładniejszy', 'Bo commit zwraca tekst', 'Bo baza go wysyła', 'Bo zatwierdzenie też może się nie udać'], 'Połączenie może paść w ostatniej chwili, a część reguł sprawdza się dopiero wtedy.'),
    79: Q('B', 'Commit rzucił wyjątek o zerwanym połączeniu. Co wiadomo?', ['Na pewno zapisano', 'Nie wiadomo, trzeba sprawdzić', 'Na pewno cofnięto', 'Zapisano dokładnie połowę zmian'], 'Odpowiedź mogła zginąć po zapisie. Unikalny klucz żądania pozwala bezpiecznie powtórzyć.'),
    80: Q('B', 'Ograniczenie DEFERRABLE INITIALLY DEFERRED sprawdza się…', ['Przy każdym poleceniu', 'Dopiero przy COMMIT', 'Raz dziennie', 'Tylko przy usuwaniu wierszy z tabeli'], 'Pozwala np. zapisać dwa wiersze, które wskazują na siebie. PostgreSQL to ma, H2 i MySQL nie.'),
    81: Q('D', 'Ile czasu powinna trwać transakcja w aplikacji WWW?', ['Całą sesję klienta', 'Do wylogowania', 'Minutę', 'Możliwie krótko, zwykle milisekundy'], 'Dane przygotuj wcześniej, wejdź, zapisz, wyjdź.'),
    82: Q('A', 'Która kolejność jest najlepsza?', ['Policz, zacznij transakcję, zapisz, COMMIT, wyślij', 'Zacznij, policz, wyślij, zapisz, COMMIT', 'Wyślij, zapisz, COMMIT', 'Zacznij, wyślij, poczekaj na odpowiedź, COMMIT'], 'Blokady trwają krótko, a wiadomość dotyczy tego, co na pewno zapisano.'),
    83: Q('D', 'Metoda sprawdza saldo przez SELECT, a potem robi UPDATE. Obie w transakcji. Czy to bezpieczne w PostgreSQL z ustawieniem domyślnym?', ['Tak', 'Tak, bo A w ACID', 'Tak, przy autocommit', 'Nie, ktoś może zmienić saldo pomiędzy'], 'Dodaj FOR UPDATE albo warunek w UPDATE.'),
    84: Q('A', 'W pętli po 1000 klientów każdy ma własną transakcję. Pada przy setnym. Co zostanie?', ['99 zapisanych klientów', 'Nic', '1000 klientów', 'Setny klient i wszyscy następni po nim'], 'Dobre, gdy klienci są od siebie niezależni. Potrzebujesz tylko listy nieudanych.'),
    85: Q('B', 'Podwyżka dla całego działu ma wejść wszystkim albo nikomu. Jak?', ['Transakcja na osobę', 'Jedna transakcja na dział', 'Bez transakcji', 'SAVEPOINT po każdej osobie i COMMIT na końcu'], 'Granicę transakcji wyznacza reguła firmy, a nie wygoda pętli.'),
    86: Q('D', 'Pula ma 10 połączeń, a każda transakcja czeka 5 sekund na inny serwer. Co się stanie?', ['Nic', 'Pula urośnie sama', 'Baza przyspieszy', 'Jedenasta osoba czeka na wolne połączenie'], 'Wystarczy 10 klientów naraz, by strona „stanęła”, choć baza się nudzi.'),
    87: Q('C', 'Co da SKIP LOCKED w SELECT … FOR UPDATE?', ['Usuwa blokady', 'Czyta brudne dane', 'Pomija wiersze zajęte przez innych', 'Czeka krócej na każdy zablokowany wiersz'], 'Kilka procesów może brać zadania z jednej tabeli i nie wchodzić sobie w drogę.'),
    88: Q('A', 'Czym jest NOWAIT przy FOR UPDATE?', ['Błędem od razu, gdy wiersz jest zajęty', 'Brakiem blokady', 'Czekaniem bez końca', 'Pominięciem zajętych wierszy bez informacji'], 'Możesz od razu powiedzieć: „ktoś właśnie edytuje to zamówienie”.'),
    89: Q('C', 'Suma sald po tysiącu przelewów powinna…', ['Rosnąć', 'Maleć o opłaty bazy', 'Zostać taka sama', 'Zależeć od kolejności przelewów'], 'To dobry test transakcji: puść wiele przelewów naraz i porównaj sumę.'),
    90: Q('B', 'Z logu: „zamówienie 7 zapisane”, a w bazie go nie ma. Co podejrzewasz?', ['Brak indeksu', 'Wpis w logu powstał przed ROLLBACK', 'Zły typ kolumny', 'Zamówienie trafiło do innej kolumny'], 'Log nie cofa się razem z bazą. Pisz „zapisane” po COMMIT.'),
    91: Q('B', 'Rekrutacja: „co to jest ACID?”', ['Format pliku', 'Niepodzielność, spójność, izolacja, trwałość', 'Rodzaj złączenia', 'Cztery polecenia: ADD, COMMIT, INSERT, DELETE'], 'Dodaj przykład przelewu do każdej litery.'),
    92: Q('A', 'Rekrutacja: „czym różni się ROLLBACK od ROLLBACK TO SAVEPOINT?”', ['Pierwszy kończy transakcję, drugi cofa jej część', 'Niczym', 'Drugi działa po COMMIT', 'Pierwszy cofa jedno polecenie, drugi wszystkie'], 'Po powrocie do punktu nadal trzeba zakończyć transakcję.'),
    93: Q('A', 'Rekrutacja: „kiedy @Transactional nie zadziała?”', ['Przy wywołaniu z tej samej klasy', 'Przy dwóch tabelach', 'Przy metodzie publicznej', 'Zawsze, gdy metoda zwraca wynik'], 'Podobnie, gdy wyjątek zostanie połknięty albo obiekt nie jest zarządzany przez Springa.'),
    94: Q('C', 'Które zdanie jest fałszywe?', ['ROLLBACK cofa DELETE', 'COMMIT zwalnia blokady', 'Transakcja chroni przed podwójnym kliknięciem', 'Własne zmiany widać przed COMMIT'], 'Dwa kliknięcia to dwie poprawne transakcje. Potrzebny jest unikalny klucz.'),
    95: Q('D', '„Klient zapłacił, a zamówienia nie ma”. Pierwszy trop?', ['Brak indeksu', 'Zły ORDER BY', 'Za krótka kolumna', 'Płatność i zamówienie zapisano bez wspólnej transakcji'], 'Szukaj wyjątku między tymi zapisami i autocommit.'),
    96: Q('D', '„Strona wisi, a baza prawie nic nie robi”. Czego szukasz?', ['Zbyt wielu indeksów', 'Małego dysku', 'Złego kodowania', 'Długiej transakcji, na którą czekają inni'], 'W PostgreSQL pokaże to pg_stat_activity i funkcja pg_blocking_pids.'),
    97: Q('C', '„Raz na tysiąc przelewów pojawia się błąd 40001”. Co robisz?', ['Wyłączam transakcje', 'Ukrywam błąd', 'Ponawiam całą transakcję kilka razy', 'Ponawiam bez końca samo ostatnie polecenie'], 'To znak konfliktu. Ogranicz liczbę prób i dodaj krótką losową przerwę.'),
    98: Q('B', 'Ułóż bezpieczny przelew.', ['COMMIT, UPDATE, UPDATE', 'Początek, dwa UPDATE, sprawdzenie liczby wierszy, COMMIT', 'UPDATE, COMMIT, UPDATE, COMMIT', 'Początek, UPDATE, e-mail, UPDATE, COMMIT'], 'Po każdym wyjątku ROLLBACK, a powiadomienie dopiero na końcu.'),
    99: Q('B', 'Kod ma commit(), ale nie ma rollback(). Co jest źle?', ['Nic', 'Po błędzie połowa zmian wisi albo zapisze się później', 'commit() nie zadziała', 'Baza zawsze zgłosi błąd przy starcie'], 'Następny kod na tym samym połączeniu może je zatwierdzić razem ze swoimi.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Zmiany, które muszą iść razem, zamknij w krótkiej transakcji', 'Każdy SELECT wymaga COMMIT', 'Transakcje są tylko dla banków', 'Im dłuższa transakcja, tym bezpieczniejsze dane'], 'Do tego sprawdzaj liczbę wierszy i cofaj po każdym wyjątku.'),
  },
  grafiki: [
    { plik: 'q-savepoint', pytania: [9, 14, 92], svg: ['warstwy', { title: 'Co cofa ROLLBACK TO SAVEPOINT a?',
      alt: 'Zmiana przed punktem zostaje, zmiana po punkcie znika, COMMIT zapisuje resztę.',
      rows: [{ name: 'BEGIN', desc: 'początek transakcji', tag: '100 i 50', tone: 'net' }, { name: 'UPDATE konto 1', desc: 'odejmuje 30', tag: 'zostaje', tone: 'ok' }, { name: 'SAVEPOINT a', desc: 'punkt powrotu', tag: '70 i 50', tone: 'vio' }, { name: 'UPDATE konto 2', desc: 'zeruje saldo', tag: 'cofnięte', tone: 'no' }, { name: 'COMMIT', desc: 'zapisuje to, co zostało', tag: '70 i 50', tone: 'ok' }], note: 'Liczby po prawej to salda obu kont.' }] },
    { plik: 'q-zgubiona', pytania: [38, 39, 83], svg: ['tabele', { title: 'Dwie wypłaty z konta, na którym jest 100 zł',
      alt: 'Oboje czytają 100. Ala zapisuje 90, Olek 80. Wypłata Ali znika, bo zostaje 80 zamiast 70.',
      tables: [{ name: 'gotowa liczba z Javy', cols: ['Ala', 'Olek', 'w bazie'], rows: [['czyta 100', '', '100'], ['', 'czyta 100', '100'], ['zapisuje 90', '', '90'], ['', 'zapisuje 80', '80']], cell: { '3,2': 'no' }, tone: 'no' }, { name: 'saldo = saldo - ?', cols: ['kto', 'w bazie'], rows: [['Ala - 10', '90'], ['Olek - 20', '70']], cell: { '1,1': 'ok' }, tone: 'ok' }], note: 'Wypłacono razem 30 zł, więc powinno zostać 70.' }] },
    { plik: 'q-email', pytania: [25, 34, 35, 82], svg: ['przeplyw', { title: 'Zakup i wiadomość do klienta',
      alt: 'Transakcja zapisuje zamówienie i wiadomość do wysłania. Po COMMIT osobny proces wysyła e-mail i oznacza go jako wysłany.',
      steps: [{ code: 'transakcja', lines: ['zamówienie', '+ wiadomość'], tone: 'vio' }, { code: 'COMMIT', lines: ['oba wpisy', 'albo żaden'], tone: 'ok' }, { code: 'wysyłka', lines: ['osobny proces', 'czyta tabelę'], tone: 'host' }, { code: 'oznaczenie', lines: ['wyslane', '= TRUE'], tone: 'net' }], note: 'Awaria po COMMIT nie gubi wiadomości, bo ta czeka w bazie.' }] },
    { plik: 'q-blokada', pytania: [36, 37, 72, 86], svg: ['tabele', { title: 'Olek czeka na wiersz, który zmieniła Ala',
      alt: 'Ala zmienia konto i czeka 5 sekund na inny serwer. Olek stoi przez cały ten czas, aż do COMMIT Ali.',
      tables: [{ name: 'to samo konto', cols: ['sekunda', 'Ala', 'Olek'], rows: [['0', 'UPDATE konta', ''], ['1', 'pyta inny serwer', 'UPDATE konta: czeka'], ['5', 'dostaje odpowiedź', 'nadal czeka'], ['5', 'COMMIT', 'rusza']], cell: { '1,1': 'host', '1,2': 'no', '2,2': 'no', '3,1': 'ok', '3,2': 'ok' } }], note: 'Gdyby Ala zapytała serwer przed UPDATE, Olek czekałby milisekundy.' }] },
    { plik: 'q-kliki', pytania: [48, 79, 94], svg: ['tabele', { title: 'Dwa kliknięcia „Zapłać” z tym samym kluczem',
      alt: 'Pierwsze żądanie zapisuje klucz i pobiera 30 zł. Drugie trafia na zajęty klucz i nic nie pobiera.',
      tables: [{ name: 'żądania', cols: ['klucz', 'INSERT klucza', 'saldo po'], rows: [['abc-1', 'przyjęty', '70'], ['abc-1', 'zajęty, ROLLBACK', '70'], ['abc-2', 'przyjęty', '40']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'ok' } }], note: 'Klucz i pobranie są w jednej transakcji. Zaczynamy od 100 zł.' }] },
  ],
};
