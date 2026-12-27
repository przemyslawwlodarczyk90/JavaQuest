// 09/15 transakcje w JDBC: granica transakcji, rollback po kazdym wyjatku, punkty zapisu, utracona zmiana, zakleszczenie, izolacja, skrzynka nadawcza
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
const TX = `interface Work<T> {
    T run() throws SQLException;
}

static <T> T inTransaction(Connection connection, Work<T> work) throws SQLException {
    boolean previous = connection.getAutoCommit();
    connection.setAutoCommit(false);
    try {
        T result = work.run();
        connection.commit();
        return result;
    } catch (SQLException | RuntimeException | Error e) { // nie tylko SQLException
        try {
            connection.rollback();
        } catch (SQLException rollbackFailed) {
            e.addSuppressed(rollbackFailed);
        }
        throw e;
    } finally {
        if (!connection.isClosed()) connection.setAutoCommit(previous);
    }
}

`;
const MOVE = `static void transfer(Connection connection, int from, int to, int amount) throws SQLException {
    if (amount <= 0) throw new IllegalArgumentException("Kwota musi być dodatnia");
    if (run(connection, "UPDATE konta SET saldo = saldo - ? WHERE id = ? AND saldo >= ?", amount, from, amount) == 0) {
        throw new IllegalStateException("Brak środków albo konta " + from);
    }
    if (run(connection, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", amount, to) == 0) {
        throw new IllegalStateException("Nie ma konta " + to);
    }
}

`;
const KSQL = 'CREATE TABLE konta (id INT PRIMARY KEY, saldo INT NOT NULL CHECK (saldo >= 0)); INSERT INTO konta VALUES (1, 100), (2, 50);';
const SALDA = 'texts(connection, "SELECT saldo FROM konta ORDER BY id")';
// dwa polaczenia do tej samej bazy
const DWA = (nazwa, body, limit = 2000) => `String url = "jdbc:h2:mem:${nazwa};LOCK_TIMEOUT=${limit}";
try (Connection anna = DriverManager.getConnection(url); Connection olek = DriverManager.getConnection(url)) {
    run(anna, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT NOT NULL, wersja INT DEFAULT 0 NOT NULL)");
    run(anna, "INSERT INTO konta (id, saldo) VALUES (1, 100), (2, 50)");
    anna.setAutoCommit(false);
    olek.setAutoCommit(false);
${body.split('\n').map(l => l ? '    ' + l : l).join('\n')}
}`;
const K = tab('konta', 'id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0)', [[1, 100], [2, 50]]);
const st = body => `connection.setAutoCommit(false);\nStatement statement = connection.createStatement();\n${body}\nResultSet rows = statement.executeQuery("SELECT SUM(saldo) FROM konta");\nrows.next();\nSystem.out.println(rows.getInt(1));`;
const SP = ['java.sql.Savepoint'];
const CO = ['java.util.concurrent.CountDownLatch', 'java.util.concurrent.ExecutorService', 'java.util.concurrent.Executors', 'java.util.concurrent.atomic.AtomicInteger'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Przelew to dwa polecenia: odejmij u Anny, dodaj u Olka. Jeśli program padnie pomiędzy nimi, pieniądze znikną. Transakcja sprawia, że zapisze się wszystko albo nic. Tu zobaczysz, jak pisać ją w Javie, żeby żaden wyjątek jej nie popsuł.' },
    { naglowek: 'Podstawowe API Connection do sterowania transakcją', nowyNaglowek: 'Trzy polecenia', tekst: '- `setAutoCommit(false)`: od teraz zmiany czekają.\n- `commit()`: zapisz wszystko na stałe.\n- `rollback()`: cofnij wszystko od ostatniego `commit()`.\n\nBez pierwszego każde polecenie zapisuje się od razu osobno. Ten tryb nazywa się `auto-commit` i jest domyślny.' },
    { naglowek: 'Transakcja jako wypełnianie przelewu bankowego', nowyNaglowek: 'Koszyk przy kasie', tekst: 'Wkładasz do koszyka chleb, mleko i ser. Dopóki nie zapłacisz, możesz wszystko odłożyć i nic się nie stało. Płacenie to `commit()`, a odłożenie koszyka to `rollback()`. Nikt nie kasuje połowy zakupów, gdy zabraknie Ci pieniędzy.' },
    { naglowek: 'Szkielet transakcji w JDBC', nowyNaglowek: 'Awaria w połowie przelewu', tekst: 'Ten sam błąd po pierwszym kroku, dwa różne skutki:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Przelew 30 zł, błąd po pierwszym kroku',
      alt: 'Z auto-commit po błędzie Anna ma 70 zł, a Olek 50 zł, więc znika 30 zł. W transakcji rollback przywraca 100 i 50.',
      tables: [{ name: 'salda Anny i Olka', cols: ['krok', 'auto-commit', 'transakcja'], rows: [['na początku', '100 i 50', '100 i 50'], ['odejmij Annie 30', '70 i 50, zapisane', '70 i 50, czeka'], ['błąd', '', 'rollback()'], ['na końcu', '70 i 50', '100 i 50'], ['razem', '120 zł', '150 zł']], cell: { '1,1': 'host', '1,2': 'net', '3,1': 'no', '3,2': 'ok', '4,1': 'no', '4,2': 'ok' } }], note: 'W pierwszej kolumnie zniknęło 30 zł.' }] } },
    { naglowek: 'Pełny wzorzec: try/catch/finally wokół transakcji', nowyNaglowek: 'Praktyka: przelew', tekst: 'Warunek na saldo jest w samym `UPDATE`. Zero zmienionych wierszy to też powód, żeby cofnąć:', kod: `connection.setAutoCommit(false);
try {
    int taken = update("UPDATE konta SET saldo = saldo - ? WHERE id = ? AND saldo >= ?", 30, anna, 30);
    if (taken == 0) throw new IllegalStateException("Brak środków");
    int added = update("UPDATE konta SET saldo = saldo + ? WHERE id = ?", 30, olek);
    if (added == 0) throw new IllegalStateException("Nie ma takiego konta");
    connection.commit();
} catch (SQLException | RuntimeException e) { // własny wyjątek też musi cofnąć
    connection.rollback();
    throw e;
} finally {
    connection.setAutoCommit(true);
}` },
    { naglowek: 'Generyczny wzorzec runInTransaction', nowyNaglowek: 'Praktyka: raz napisany szkielet', tekst: 'Resztę kodu interesuje tylko, co zrobić, a nie jak cofać:', kod: `static <T> T inTransaction(DataSource source, Work<T> work) throws SQLException {
    try (Connection connection = source.getConnection()) {
        connection.setAutoCommit(false);
        try {
            T result = work.run(connection);
            connection.commit();
            return result;
        } catch (SQLException | RuntimeException e) {
            connection.rollback();
            throw e;
        }
    }
}

int number = inTransaction(source, connection -> {
    int order = orders.add(connection, cart);     // to samo połączenie
    stock.take(connection, cart);                 // w obu krokach
    return order;
});` },
    { naglowek: 'Co dzieje się krok po kroku', nowyNaglowek: 'Dwie osoby zmieniają to samo', tekst: 'Transakcja nie chroni przed takim błędem, gdy saldo liczysz w Javie:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Zginęła wpłata Anny',
      alt: 'Anna i Olek odczytują 100. Anna zapisuje 150, a Olek 120, licząc od starej wartości. Wpłata Anny ginie.',
      tables: [{ name: 'konto z saldem 100', cols: ['krok', 'Anna wpłaca 50', 'Olek wpłaca 20', 'saldo'], rows: [['1', 'czyta 100', '', '100'], ['2', '', 'czyta 100', '100'], ['3', 'zapisuje 150', '', '150'], ['4', '', 'zapisuje 120', '120']], cell: { '1,2': 'host', '3,2': 'no', '3,3': 'no' } }], note: 'Powinno być 170. Pomaga SET saldo = saldo + 20 w jednym poleceniu.' }] } },
    { naglowek: 'Zamknięcie połączenia z niezakończoną transakcją', nowyNaglowek: 'Trzy sposoby na utraconą zmianę', tekst: '- Licz w bazie: `SET saldo = saldo - 30`.\n- Zablokuj wiersz przy czytaniu: `SELECT … FOR UPDATE`.\n- Dodaj kolumnę `wersja` i zapisuj z warunkiem `WHERE wersja = ?`. Zero wierszy znaczy, że ktoś był szybszy.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zamówienie: nagłówek, pozycje i stan magazynu razem.\n- Import pliku: cały albo wcale.\n- Spring: `@Transactional` robi ten sam szkielet za Ciebie.\n- Testy: każdy kończy się `rollback()`, więc baza zostaje czysta.' },
    { naglowek: 'Pułapka: pominięty finally { setAutoCommit(true) }', nowyNaglowek: 'Pułapki', tekst: '- `catch (SQLException e)` nie cofnie po Twoim `IllegalStateException`.\n- Każda metoda bierze własne połączenie: to są osobne transakcje.\n- Mail wysłany w środku nie cofnie się razem z bazą.\n- `setAutoCommit(true)` w trakcie transakcji ją zatwierdza.\n- Długa transakcja trzyma blokady i zatrzymuje innych.' },
    { naglowek: 'Transakcja bez finally', nowyNaglowek: 'Źle: dwa połączenia', tekst: 'Wygląda jak transakcja, ale `take` pracuje na innym połączeniu i zapisuje od razu:', kod: `void order(Cart cart) throws SQLException {
    try (Connection connection = source.getConnection()) {
        connection.setAutoCommit(false);
        orders.add(connection, cart);
        stock.take(cart);           // w środku source.getConnection(): inna transakcja
        payments.charge(cart);      // wyjątek: zamówienie cofnięte, towar i tak zdjęty ze stanu
        connection.commit();
    }
}` },
    { naglowek: 'Poprawka: finally zawsze przywraca stan', nowyNaglowek: 'Dobrze: jedno połączenie, sieć na zewnątrz', tekst: 'Baza w jednej krótkiej transakcji, a płatność po niej:', kod: `void order(Cart cart) throws SQLException {
    int number = inTransaction(source, connection -> {
        stock.take(connection, cart);
        return orders.add(connection, cart, "CZEKA_NA_PŁATNOŚĆ");
    });
    payments.charge(number, cart);  // odpowiedź zmieni status w drugiej transakcji
}` },
    { naglowek: 'Kiedy jawna transakcja z Javy, kiedy generyczny helper', nowyNaglowek: 'Kiedy transakcja', tekst: '- Kilka zapisów, które mają sens tylko razem: tak.\n- Jeden `UPDATE`: wystarczy auto-commit.\n- Kilka odczytów do jednego raportu: tak, żeby liczby do siebie pasowały.\n- Czekanie na człowieka albo sieć: nigdy w środku.' },
    { naglowek: 'Podsumowanie', tekst: 'Wyłącz auto-commit, zrób wszystkie kroki na jednym połączeniu i zawołaj `commit()`. Po każdym wyjątku wołaj `rollback()`. Szkielet napisz raz. Saldo i stan magazynu zmieniaj jednym poleceniem z warunkiem i sprawdzaj liczbę zmienionych wierszy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób przelew dwoma poleceniami w jednej transakcji i wypisz salda.', hint: 'setAutoCommit(false), dwa UPDATE, commit().', solution: M(KSQL, `connection.setAutoCommit(false);
run(connection, "UPDATE konta SET saldo = saldo - ? WHERE id = ?", 30, 1);
run(connection, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", 30, 2);
connection.commit();
System.out.println(${SALDA}); // [70, 80]`, RUN) },
    2: { prompt: 'Dodaj konto, cofnij transakcję i sprawdź, że go nie ma.', hint: 'rollback() zamiast commit().', solution: M(KSQL, `connection.setAutoCommit(false);
run(connection, "INSERT INTO konta VALUES (3, 999)");
System.out.println("przed rollback: " + ${SALDA}); // własną zmianę już widzisz
connection.rollback();
System.out.println("po rollback:    " + ${SALDA});`, RUN) },
    3: { prompt: 'Pokaż awarię w połowie przelewu: raz z auto-commit, raz w transakcji.', hint: 'Wyjątek rzuć między dwoma UPDATE.', solution: M(KSQL, `for (boolean transaction : new boolean[]{false, true}) {
    run(connection, "UPDATE konta SET saldo = CASE id WHEN 1 THEN 100 ELSE 50 END");
    connection.setAutoCommit(!transaction);
    try {
        run(connection, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
        throw new IllegalStateException("prąd");
    } catch (IllegalStateException e) {
        if (transaction) connection.rollback();
    }
    connection.setAutoCommit(true);
    System.out.println((transaction ? "transakcja:  " : "auto-commit: ") + ${SALDA} + ", razem " + texts(connection, "SELECT SUM(saldo) FROM konta"));
}`, RUN) },
    4: { prompt: 'Przelej więcej, niż jest na koncie. Reguła CHECK ma zatrzymać przelew, a Ty cofnij resztę.', hint: 'Najpierw dodaj drugiej osobie, żeby było co cofać.', solution: M(KSQL, `connection.setAutoCommit(false);
try {
    run(connection, "UPDATE konta SET saldo = saldo + 500 WHERE id = 2"); // to się uda
    run(connection, "UPDATE konta SET saldo = saldo - 500 WHERE id = 1"); // CHECK (saldo >= 0)
    connection.commit();
} catch (SQLException e) {
    connection.rollback();
    System.out.println("odrzucone " + e.getSQLState() + ", salda " + ${SALDA}); // 23513, [100, 50]
}`, RUN) },
    5: { prompt: 'Napisz transfer z warunkiem na saldo w SQL. Sprawdź brak środków i brak konta.', hint: 'Zero zmienionych wierszy zamień na wyjątek.', solution: M(KSQL, `connection.setAutoCommit(false);
for (int[] t : new int[][]{{1, 2, 30}, {1, 2, 5000}, {1, 99, 10}}) {
    try {
        transfer(connection, t[0], t[1], t[2]);
        connection.commit();
        System.out.println("przelano " + t[2]);
    } catch (SQLException | RuntimeException e) {
        connection.rollback();
        System.out.println("cofnięte: " + e.getMessage());
    }
}
System.out.println(${SALDA}); // [70, 80]`, RUN + MOVE) },
    6: { prompt: 'Udowodnij, że catch samego SQLException zostawia zmianę po Twoim wyjątku.', hint: 'Rzuć IllegalStateException i sprawdź, co zrobi następny commit().', solution: M(KSQL, `connection.setAutoCommit(false);
try {
    try {
        run(connection, "UPDATE konta SET saldo = saldo - 30 WHERE id = 1");
        throw new IllegalStateException("limit dzienny");
    } catch (SQLException e) { // za wąsko
        connection.rollback();
    }
} catch (IllegalStateException e) {
    System.out.println("wyjątek poleciał, rollback() nie");
}
run(connection, "INSERT INTO konta VALUES (3, 10)"); // zupełnie inna operacja
connection.commit();                                 // zatwierdza też połowę przelewu
System.out.println(${SALDA}); // [70, 50, 10]`, RUN) },
    7: { prompt: 'Napisz inTransaction, które cofa po każdym wyjątku i przywraca auto-commit.', hint: 'Zapamiętaj stan przed zmianą, przywróć w finally.', solution: M(KSQL, `int added = inTransaction(connection, () -> run(connection, "INSERT INTO konta VALUES (3, 10)"));
System.out.println("dodane " + added + ", auto-commit " + connection.getAutoCommit()); // 1, true
try {
    inTransaction(connection, () -> {
        run(connection, "DELETE FROM konta");
        throw new IllegalStateException("jednak nie");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", kont " + texts(connection, "SELECT COUNT(*) FROM konta")); // [3]
}`, RUN + TX) },
    8: { prompt: 'Sprawdź na dwóch połączeniach, kiedy druga osoba zobaczy Twoją zmianę.', hint: 'Odczyt przed commit() i po nim.', solution: A(RUN, DWA('widok', `run(anna, "UPDATE konta SET saldo = 70 WHERE id = 1");
System.out.println("Anna widzi " + texts(anna, "SELECT saldo FROM konta WHERE id = 1"));             // [70]
System.out.println("Olek przed commit widzi " + texts(olek, "SELECT saldo FROM konta WHERE id = 1")); // [100]
anna.commit();
System.out.println("Olek po commit widzi " + texts(olek, "SELECT saldo FROM konta WHERE id = 1"));    // [70]`)) },
    9: { prompt: 'Pokaż utraconą zmianę: dwie osoby liczą saldo w Javie. Potem napraw to jednym UPDATE.', hint: 'SET saldo = ? kontra SET saldo = saldo + ?.', solution: A(RUN, DWA('utrata', `int annaSees = Integer.parseInt(texts(anna, "SELECT saldo FROM konta WHERE id = 1").get(0));
int olekSees = Integer.parseInt(texts(olek, "SELECT saldo FROM konta WHERE id = 1").get(0));
run(anna, "UPDATE konta SET saldo = ? WHERE id = 1", annaSees + 50);
anna.commit();
run(olek, "UPDATE konta SET saldo = ? WHERE id = 1", olekSees + 20); // liczone od starej wartości
olek.commit();
System.out.println("w Javie: " + texts(olek, "SELECT saldo FROM konta WHERE id = 1") + " zamiast 170");
run(olek, "UPDATE konta SET saldo = 100 WHERE id = 1");
olek.commit();
run(anna, "UPDATE konta SET saldo = saldo + 50 WHERE id = 1");
anna.commit();
run(olek, "UPDATE konta SET saldo = saldo + 20 WHERE id = 1");
olek.commit();
System.out.println("w bazie: " + texts(olek, "SELECT saldo FROM konta WHERE id = 1"));`)) },
    10: { prompt: 'Zablokuj wiersz przez FOR UPDATE i pokaż, że druga osoba musi poczekać.', hint: 'Krótki LOCK_TIMEOUT zamieni czekanie w HYT00.', solution: A(RUN, DWA('forupdate', `texts(anna, "SELECT saldo FROM konta WHERE id = 1 FOR UPDATE"); // „tego wiersza teraz używam”
System.out.println("Olek czyta bez blokady: " + texts(olek, "SELECT saldo FROM konta WHERE id = 1"));
try {
    texts(olek, "SELECT saldo FROM konta WHERE id = 1 FOR UPDATE");
} catch (SQLException e) {
    System.out.println("Olek nie doczekał się: " + e.getSQLState()); // HYT00
    olek.rollback();
}
anna.commit(); // zwalnia wiersz
System.out.println("po commit Anny: " + texts(olek, "SELECT saldo FROM konta WHERE id = 1 FOR UPDATE"));`, 100)) },
    11: { prompt: 'Zrób blokadę optymistyczną: kolumna wersja i zapis tylko wtedy, gdy nikt nie był szybszy.', hint: 'WHERE id = ? AND wersja = ?, a w SET wersja = wersja + 1.', solution: A(RUN + `static boolean save(Connection connection, int balance, int version) throws SQLException {
    boolean saved = run(connection, "UPDATE konta SET saldo = ?, wersja = wersja + 1 WHERE id = 1 AND wersja = ?", balance, version) == 1;
    connection.commit();
    return saved;
}

`, DWA('wersja', `// oboje otworzyli formularz z wersją 0
System.out.println("Anna zapisuje: " + save(anna, 150, 0)); // true
System.out.println("Olek zapisuje: " + save(olek, 120, 0)); // false: ktoś zmienił dane, odśwież stronę
int version = Integer.parseInt(texts(olek, "SELECT wersja FROM konta WHERE id = 1").get(0));
System.out.println("Olek po odświeżeniu: " + save(olek, 170, version) + " " + texts(olek, "SELECT saldo FROM konta WHERE id = 1"));`)) },
    12: { prompt: 'Doprowadź do zakleszczenia dwóch przelewów w przeciwne strony, a potem usuń je stałą kolejnością.', hint: 'Blokuj konta zawsze od mniejszego numeru.', solution: A(RUN + `static void lock(Connection connection, int first, int second, CountDownLatch bothHaveOne) throws Exception {
    texts(connection, "SELECT saldo FROM konta WHERE id = ? FOR UPDATE", first);
    bothHaveOne.countDown();
    bothHaveOne.await(200, TimeUnit.MILLISECONDS); // przy złej kolejności każdy trzyma już jedno konto
    texts(connection, "SELECT saldo FROM konta WHERE id = ? FOR UPDATE", second);
}

static int failures(String url, boolean sorted) throws Exception {
    AtomicInteger failed = new AtomicInteger();
    CountDownLatch latch = new CountDownLatch(2);
    try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
        for (int[] pair : new int[][]{{1, 2}, {2, 1}}) {
            pool.submit(() -> {
                try (Connection connection = DriverManager.getConnection(url)) {
                    connection.setAutoCommit(false);
                    try {
                        if (sorted) lock(connection, Math.min(pair[0], pair[1]), Math.max(pair[0], pair[1]), latch);
                        else lock(connection, pair[0], pair[1], latch);
                        connection.commit();
                    } catch (SQLException e) {
                        failed.incrementAndGet(); // 40001 albo HYT00
                        connection.rollback();
                    }
                }
                return null;
            });
        }
    }
    return failed.get();
}

`, `String url = "jdbc:h2:mem:zakleszczenie;LOCK_TIMEOUT=2000";
try (Connection keep = DriverManager.getConnection(url)) {
    run(keep, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    run(keep, "INSERT INTO konta VALUES (1, 100), (2, 50)");
    System.out.println("dowolna kolejność, ktoś przegrał: " + (failures(url, false) > 0)); // true
    System.out.println("od mniejszego numeru: " + failures(url, true));                    // 0
}`, 'Exception', [...CO, 'java.util.concurrent.TimeUnit']) },
    13: { prompt: 'Użyj punktu zapisu: kupon się nie udał, ale zamówienie ma zostać.', hint: 'setSavepoint() i rollback(savepoint).', solution: M('CREATE TABLE zamowienia (nr INT PRIMARY KEY, rabat INT DEFAULT 0 CHECK (rabat <= 50));', `connection.setAutoCommit(false);
run(connection, "INSERT INTO zamowienia (nr) VALUES (1)");
Savepoint beforeCoupon = connection.setSavepoint("kupon");
try {
    run(connection, "UPDATE zamowienia SET rabat = 90 WHERE nr = 1");
} catch (SQLException e) {
    connection.rollback(beforeCoupon); // cofa tylko kupon
    System.out.println("kupon odrzucony");
}
connection.commit();
System.out.println("zamówienie z rabatem " + texts(connection, "SELECT rabat FROM zamowienia")); // [0]`, RUN, SP) },
    14: { prompt: 'Zapisz nieudany przelew w dzienniku tak, żeby rollback() nie skasował wpisu.', hint: 'Wpis po cofnięciu albo na osobnym połączeniu.', solution: M(KSQL + ' CREATE TABLE dziennik (tekst VARCHAR(60));', `connection.setAutoCommit(false);
try {
    run(connection, "INSERT INTO dziennik VALUES ('próba przelewu 5000')"); // w tej samej transakcji
    transfer(connection, 1, 2, 5000);
    connection.commit();
} catch (IllegalStateException e) {
    connection.rollback(); // zabiera też wpis
    System.out.println("w środku: " + texts(connection, "SELECT tekst FROM dziennik"));
    run(connection, "INSERT INTO dziennik VALUES (?)", "odrzucony: " + e.getMessage());
    connection.commit();   // nowa, krótka transakcja
}
System.out.println("osobno: " + texts(connection, "SELECT tekst FROM dziennik"));`, RUN + MOVE) },
    15: { prompt: 'Pokaż, że metoda biorąca własne połączenie wychodzi poza transakcję.', hint: 'Jedna wersja otwiera nowe, druga dostaje je w parametrze.', solution: A(RUN + `static void takeStockOwn(String url) throws SQLException { // źle: nowe połączenie
    try (Connection own = DriverManager.getConnection(url)) {
        run(own, "UPDATE magazyn SET sztuk = sztuk - 1");
    }
}

static void takeStock(Connection connection) throws SQLException { // dobrze: cudza transakcja
    run(connection, "UPDATE magazyn SET sztuk = sztuk - 1");
}

`, `String url = "jdbc:h2:mem:magazyn";
try (Connection connection = DriverManager.getConnection(url)) {
    run(connection, "CREATE TABLE magazyn (sztuk INT)");
    run(connection, "INSERT INTO magazyn VALUES (10)");
    connection.setAutoCommit(false);
    takeStockOwn(url);
    connection.rollback();
    System.out.println("własne połączenie: " + texts(connection, "SELECT sztuk FROM magazyn")); // [9], nie cofnięte
    takeStock(connection);
    connection.rollback();
    System.out.println("wspólne: " + texts(connection, "SELECT sztuk FROM magazyn"));           // [9], cofnięte
}`) },
    16: { prompt: 'Złóż zamówienie: nagłówek z numerem od bazy, pozycje i stan magazynu. Brak towaru cofa całość.', hint: 'RETURN_GENERATED_KEYS i warunek sztuk >= ?.', solution: M(`CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20));
CREATE TABLE pozycje (nr INT REFERENCES zamowienia (nr), towar VARCHAR(20), sztuk INT);
CREATE TABLE magazyn (towar VARCHAR(20) PRIMARY KEY, sztuk INT);
INSERT INTO magazyn VALUES ('kubek', 5), ('talerz', 1);`, `connection.setAutoCommit(false);
for (Map<String, Integer> cart : List.of(Map.of("kubek", 2), new TreeMap<>(Map.of("kubek", 1, "talerz", 3)))) {
    try {
        int number = order(connection, "Anna", cart);
        connection.commit();
        System.out.println("zamówienie " + number);
    } catch (SQLException | RuntimeException e) {
        connection.rollback();
        System.out.println(e.getMessage());
    }
}
System.out.println("magazyn " + texts(connection, "SELECT sztuk FROM magazyn ORDER BY towar") + ", zamówień " + texts(connection, "SELECT COUNT(*) FROM zamowienia")); // [3, 1], [1]`, RUN + `static int order(Connection connection, String customer, Map<String, Integer> cart) throws SQLException {
    int number;
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
        statement.setString(1, customer);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            keys.next();
            number = keys.getInt(1);
        }
    }
    for (Map.Entry<String, Integer> item : cart.entrySet()) {
        if (run(connection, "UPDATE magazyn SET sztuk = sztuk - ? WHERE towar = ? AND sztuk >= ?", item.getValue(), item.getKey(), item.getValue()) == 0) {
            throw new IllegalStateException("Za mało: " + item.getKey());
        }
        run(connection, "INSERT INTO pozycje VALUES (?, ?, ?)", number, item.getKey(), item.getValue());
    }
    return number;
}

`) },
    17: { prompt: 'Raport czyta sumę i listę. Ktoś w środku dopisuje wiersz. Spraw, by liczby się zgadzały.', hint: 'Poziom TRANSACTION_REPEATABLE_READ albo wyższy, tu użyj SERIALIZABLE.', solution: A(RUN, DWA('raport', `olek.setAutoCommit(true);
for (int level : new int[]{Connection.TRANSACTION_READ_COMMITTED, Connection.TRANSACTION_SERIALIZABLE}) {
    anna.setTransactionIsolation(level);
    String sum = texts(anna, "SELECT SUM(saldo) FROM konta").get(0);
    run(olek, "INSERT INTO konta (id, saldo) VALUES (?, 1000)", 10 + level); // Olek w połowie raportu
    String again = texts(anna, "SELECT SUM(saldo) FROM konta").get(0);
    System.out.println((level == Connection.TRANSACTION_SERIALIZABLE ? "serializable:   " : "read committed: ") + sum + " i " + again);
    anna.commit();
}`)) },
    18: { prompt: 'Wykonaj listę przelewów w dwóch odmianach: każdy osobno i wszystkie razem.', hint: 'Różnica to miejsce commit(): w pętli albo za nią.', solution: M(KSQL, `int[][] transfers = {{1, 2, 10}, {1, 2, 9999}, {2, 1, 20}};
int done = 0;
for (int[] t : transfers) {
    try {
        done += inTransaction(connection, () -> {
            transfer(connection, t[0], t[1], t[2]);
            return 1;
        });
    } catch (IllegalStateException e) {
        System.out.println("pominięty " + t[2]);
    }
}
System.out.println("osobno: wykonane " + done + ", " + ${SALDA}); // 2, [110, 40]
try {
    inTransaction(connection, () -> {
        for (int[] t : transfers) transfer(connection, t[0], t[1], t[2]);
        return null;
    });
} catch (IllegalStateException e) {
    System.out.println("razem: nic, " + ${SALDA});
}`, RUN + MOVE + TX) },
    19: { prompt: 'Ponawiaj całą transakcję po przegranym wyścigu, z limitem prób.', hint: 'Pętla na zewnątrz inTransaction, kod zaczyna się od 40.', solution: M(KSQL, `int[] calls = {0};
retry(connection, 3, () -> {
    transfer(connection, 1, 2, 10); // za każdym razem od nowa
    if (++calls[0] < 3) throw new SQLException("przegrany wyścig", "40001");
    return null;
});
System.out.println("prób " + calls[0] + ", salda " + ${SALDA}); // 3, ale przelew tylko jeden: [90, 60]`, RUN + MOVE + TX + `static <T> T retry(Connection connection, int attempts, Work<T> work) throws SQLException {
    for (int attempt = 1; ; attempt++) {
        try {
            return inTransaction(connection, work);
        } catch (SQLException e) {
            if (attempt == attempts || !String.valueOf(e.getSQLState()).startsWith("40")) throw e;
        }
    }
}

`) },
    20: { prompt: 'Zmierz, ile daje jedna transakcja na 2000 wierszy zamiast 2000 osobnych. Użyj bazy w pliku.', hint: 'Plik w katalogu tymczasowym, posprzątaj po sobie.', solution: A(RUN, `Path folder = Files.createTempDirectory("pomiar");
try (Connection connection = DriverManager.getConnection("jdbc:h2:file:" + folder.resolve("baza"))) {
    run(connection, "CREATE TABLE liczby (n INT)");
    long[] ms = new long[2];
    for (int variant = 0; variant < 2; variant++) {
        connection.setAutoCommit(variant == 0);
        long start = System.nanoTime();
        for (int i = 0; i < 2000; i++) run(connection, "INSERT INTO liczby VALUES (?)", i);
        if (variant == 1) connection.commit();
        ms[variant] = (System.nanoTime() - start) / 1_000_000;
    }
    connection.setAutoCommit(true);
    System.out.println("wierszy " + texts(connection, "SELECT COUNT(*) FROM liczby") + ", zmierzono: " + (ms[0] >= 0 && ms[1] >= 0));
    // wypisz ms[0] i ms[1]: na serwerze z siecią i trwałym zapisem różnica jest dużo większa niż w H2
} finally {
    try (var files = Files.list(folder)) {
        for (Path file : files.toList()) Files.delete(file);
    }
    Files.delete(folder);
}`) },
    21: { prompt: 'Uruchom 100 równoległych przelewów i sprawdź, że suma pieniędzy się nie zmieniła.', hint: 'Każdy wątek ma własne połączenie. Konta blokuj w stałej kolejności.', solution: A(RUN + MOVE, `String url = "jdbc:h2:mem:tlum;LOCK_TIMEOUT=10000";
try (Connection keep = DriverManager.getConnection(url)) {
    run(keep, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0))");
    run(keep, "INSERT INTO konta VALUES (1, 1000), (2, 1000), (3, 1000)");
    AtomicInteger done = new AtomicInteger();
    try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 100; i++) {
            int from = i % 3 + 1, to = (i + 1) % 3 + 1;
            pool.submit(() -> {
                try (Connection connection = DriverManager.getConnection(url)) {
                    connection.setAutoCommit(false);
                    texts(connection, "SELECT id FROM konta WHERE id = ? FOR UPDATE", Math.min(from, to));
                    texts(connection, "SELECT id FROM konta WHERE id = ? FOR UPDATE", Math.max(from, to));
                    transfer(connection, from, to, 7);
                    connection.commit();
                    done.incrementAndGet();
                }
                return null;
            });
        }
    }
    System.out.println("wykonane " + done + ", razem " + texts(keep, "SELECT SUM(saldo) FROM konta")); // 100, [3000]
}`, 'Exception', CO) },
    22: { prompt: 'Zrób skrzynkę nadawczą: mail zapisz w tej samej transakcji, a wyślij dopiero po commit().', hint: 'Tabela do_wyslania i osobna pętla wysyłająca.', solution: M(KSQL + ' CREATE TABLE do_wyslania (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tekst VARCHAR(60), wyslany BOOLEAN DEFAULT FALSE);', `for (int amount : new int[]{30, 5000}) {
    try {
        inTransaction(connection, () -> {
            run(connection, "INSERT INTO do_wyslania (tekst) VALUES (?)", "Przelano " + amount + " zł");
            transfer(connection, 1, 2, amount);
            return null;
        });
    } catch (IllegalStateException e) {
        System.out.println("odrzucone " + amount);
    }
}
for (String id : texts(connection, "SELECT id FROM do_wyslania WHERE wyslany = FALSE ORDER BY id")) {
    System.out.println("MAIL: " + texts(connection, "SELECT tekst FROM do_wyslania WHERE id = ?", Integer.parseInt(id)).get(0));
    run(connection, "UPDATE do_wyslania SET wyslany = TRUE WHERE id = ?", Integer.parseInt(id));
}
// awaria między wysłaniem a UPDATE wyśle mail drugi raz, więc odbiorca powinien znieść powtórkę`, RUN + MOVE + TX) },
    23: { prompt: 'Klient kliknął „Zapłać” dwa razy. Numer operacji ma sprawić, że zapłaci raz.', hint: 'UNIQUE na numerze operacji i 23505 jako „już zrobione”.', solution: M(KSQL + ' CREATE TABLE operacje (numer VARCHAR(20) PRIMARY KEY);', `for (int click = 1; click <= 2; click++) {
    try {
        inTransaction(connection, () -> {
            run(connection, "INSERT INTO operacje VALUES (?)", "zaplata-77"); // najpierw numer
            transfer(connection, 1, 2, 30);
            return null;
        });
        System.out.println("klik " + click + ": zapłacono");
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        System.out.println("klik " + click + ": już zapłacone");
    }
}
System.out.println(${SALDA}); // [70, 80]`, RUN + MOVE + TX) },
    24: { prompt: 'Zagnieźdź inTransaction w inTransaction. Wewnętrzne nie może zatwierdzić za wcześnie.', hint: 'Zatwierdza tylko ten, kto wyłączył auto-commit.', solution: M(KSQL, `try {
    joined(connection, () -> {
        joined(connection, () -> run(connection, "INSERT INTO konta VALUES (3, 10)")); // dołącza do zewnętrznej
        throw new IllegalStateException("błąd po kroku wewnętrznym");
    });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", kont " + texts(connection, "SELECT COUNT(*) FROM konta")); // [2]
}
System.out.println("auto-commit " + connection.getAutoCommit());`, RUN + TX + `static <T> T joined(Connection connection, Work<T> work) throws SQLException {
    if (!connection.getAutoCommit()) return work.run(); // już trwa transakcja, nie jestem jej właścicielem
    return inTransaction(connection, work);
}

`) },
    25: { prompt: 'Trzymaj połączenie w ThreadLocal, żeby repozytoria same trafiły do wspólnej transakcji.', hint: 'Tak w uproszczeniu działa Spring. W finally wołaj remove().', solution: A(RUN + `static final ThreadLocal<Connection> CURRENT = new ThreadLocal<>();

interface Action {
    void run() throws SQLException;
}

static void transactional(String url, Action action) throws SQLException {
    try (Connection connection = DriverManager.getConnection(url)) {
        connection.setAutoCommit(false);
        CURRENT.set(connection);
        try {
            action.run();
            connection.commit();
        } catch (SQLException | RuntimeException e) {
            connection.rollback();
            throw e;
        } finally {
            CURRENT.remove(); // wątek wróci do puli i nie może pamiętać cudzego połączenia
        }
    }
}

static void addAccount(int id) throws SQLException { // repozytorium bez parametru connection
    run(CURRENT.get(), "INSERT INTO konta VALUES (?, 0)", id);
}

`, `String url = "jdbc:h2:mem:watek";
try (Connection keep = DriverManager.getConnection(url)) {
    run(keep, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    transactional(url, () -> addAccount(1));
    try {
        transactional(url, () -> {
            addAccount(2);
            addAccount(1); // powtórka, cofa też 2
        });
    } catch (SQLException e) {
        System.out.println("cofnięte " + e.getSQLState());
    }
    System.out.println(texts(keep, "SELECT id FROM konta") + ", po wszystkim " + CURRENT.get()); // [1], null
}`) },
    26: { prompt: 'Oznacz transakcję raportu jako tylko do odczytu i sprawdź w H2, czy to coś blokuje.', hint: 'setReadOnly(true) to wskazówka, bazy traktują ją różnie.', solution: M(KSQL, `connection.setReadOnly(true); // zanim zacznie się transakcja
connection.setAutoCommit(false);
try {
    System.out.println("zmienione wiersze: " + run(connection, "UPDATE konta SET saldo = 0"));
    System.out.println("H2 pozwala na zapis mimo wskazówki");
} catch (SQLException e) {
    System.out.println("zablokowane: " + e.getSQLState()); // tak odpowie PostgreSQL: 25006
} finally {
    connection.rollback();
}
System.out.println(${SALDA}); // [100, 50]`, RUN) },
    27: { prompt: 'Napisz test repozytorium, który po sobie niczego nie zostawia.', hint: 'Każdy przypadek w transakcji zakończonej rollback().', solution: M(KSQL, `check(connection, "przelew zmienia salda", () -> {
    transfer(connection, 1, 2, 30);
    return ${SALDA}.equals(List.of("70", "80"));
});
check(connection, "brak środków rzuca wyjątek", () -> {
    try {
        transfer(connection, 1, 2, 9999);
        return false;
    } catch (IllegalStateException e) {
        return true;
    }
});
System.out.println("po testach " + ${SALDA}); // [100, 50]`, RUN + MOVE + `interface Test {
    boolean run() throws SQLException;
}

static void check(Connection connection, String name, Test test) throws SQLException {
    connection.setAutoCommit(false);
    try {
        System.out.println((test.run() ? "OK   " : "BŁĄD ") + name);
    } finally {
        connection.rollback(); // czysto dla następnego testu
        connection.setAutoCommit(true);
    }
}

`) },
    28: { prompt: 'Wykryj za długie transakcje: zmierz czas i ostrzeż po przekroczeniu limitu.', hint: 'nanoTime przed i po, w finally.', solution: M(KSQL, `timed(connection, "szybka", 100, () -> run(connection, "UPDATE konta SET saldo = 1 WHERE id = 1"));
timed(connection, "z czekaniem na sieć", 100, () -> {
    run(connection, "UPDATE konta SET saldo = 2 WHERE id = 1");
    try {
        Thread.sleep(150); // udajemy wolny serwis: wiersz stoi zablokowany
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return null;
});`, RUN + TX + `static <T> T timed(Connection connection, String name, long limitMs, Work<T> work) throws SQLException {
    long start = System.nanoTime();
    try {
        return inTransaction(connection, work);
    } finally {
        long ms = (System.nanoTime() - start) / 1_000_000;
        System.out.println(name + (ms > limitMs ? ": UWAGA, ponad " + limitMs + " ms" : ": w porządku"));
    }
}

`) },
    29: { prompt: 'Sprzedaj ostatni bilet dwóm osobom naraz. Tylko jedna ma go dostać.', hint: 'UPDATE … WHERE wolne > 0 i liczba zmienionych wierszy.', solution: A(RUN, `String url = "jdbc:h2:mem:bilety;LOCK_TIMEOUT=5000";
try (Connection keep = DriverManager.getConnection(url)) {
    run(keep, "CREATE TABLE koncert (wolne INT)");
    run(keep, "INSERT INTO koncert VALUES (1)");
    AtomicInteger sold = new AtomicInteger(), refused = new AtomicInteger();
    try (ExecutorService clients = Executors.newFixedThreadPool(5)) {
        for (int i = 0; i < 5; i++) {
            clients.submit(() -> {
                try (Connection connection = DriverManager.getConnection(url)) {
                    int changed = run(connection, "UPDATE koncert SET wolne = wolne - 1 WHERE wolne > 0");
                    (changed == 1 ? sold : refused).incrementAndGet();
                }
                return null;
            });
        }
    }
    System.out.println("sprzedane " + sold + ", odmowy " + refused + ", wolne " + texts(keep, "SELECT wolne FROM koncert")); // 1, 4, [0]
}`, 'Exception', CO) },
    30: { prompt: 'Złóż mały bank: przelew z numerem operacji, dziennikiem, ponawianiem, stałą kolejnością blokad i kontrolą sumy.', hint: 'Połącz zadania 14, 19, 21 i 23.', solution: M(KSQL + ' CREATE TABLE operacje (numer VARCHAR(20) PRIMARY KEY, kwota INT); CREATE TABLE dziennik (tekst VARCHAR(80));', `Bank bank = new Bank(connection);
System.out.println(bank.transfer("op-1", 1, 2, 30));
System.out.println(bank.transfer("op-1", 1, 2, 30));   // drugi klik
System.out.println(bank.transfer("op-2", 2, 1, 5000)); // brak środków
System.out.println(bank.transfer("op-3", 1, 77, 5));   // nie ma konta
System.out.println("salda " + ${SALDA} + ", razem " + texts(connection, "SELECT SUM(saldo) FROM konta") + ", operacji " + texts(connection, "SELECT COUNT(*) FROM operacje"));
texts(connection, "SELECT tekst FROM dziennik").forEach(System.out::println);`, RUN + MOVE + TX + `record Bank(Connection connection) {
    String transfer(String operation, int from, int to, int amount) throws SQLException {
        for (int attempt = 1; ; attempt++) {
            try {
                return inTransaction(connection, () -> {
                    run(connection, "INSERT INTO operacje VALUES (?, ?)", operation, amount);
                    texts(connection, "SELECT id FROM konta WHERE id = ? FOR UPDATE", Math.min(from, to));
                    texts(connection, "SELECT id FROM konta WHERE id = ? FOR UPDATE", Math.max(from, to));
                    Main.transfer(connection, from, to, amount);
                    return operation + ": wykonany";
                });
            } catch (IllegalStateException e) {
                run(connection, "INSERT INTO dziennik VALUES (?)", operation + ": " + e.getMessage()); // już poza cofniętą transakcją
                return operation + ": odrzucony";
            } catch (SQLException e) {
                String state = String.valueOf(e.getSQLState());
                if (state.equals("23505")) return operation + ": był już wykonany";
                if (!state.startsWith("40") || attempt == 3) throw e;
            }
        }
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Co daje transakcja przy przelewie?', ['Szybsze wykonanie obu poleceń w bazie', 'Zapisze się odjęcie i dodanie albo nic', 'Szyfrowanie kwoty i numeru konta', 'Gwarancję, że na koncie są środki'], 'Awaria między krokami nie zostawi połowy przelewu. Środki musisz sprawdzić sam, np. warunkiem w UPDATE.'),
    2: Q('D', 'Co robi setAutoCommit(false)?', ['Blokuje tabelę przed innymi', 'Zatwierdza dotychczasowe zmiany i kończy', 'Wyłącza możliwość użycia commit()', 'Zmiany czekają na commit() albo rollback()'], 'Nowe połączenie ma auto-commit włączony, więc każde polecenie zapisuje się samo.'),
    3: Q('A', 'Co cofa rollback()?', ['Wszystko od ostatniego commit()', 'Tylko ostatnie polecenie', 'Wszystkie zmiany z dzisiejszego dnia', 'Tylko polecenia, które się nie udały'], 'Udane polecenia z tej transakcji też znikają. Tego, co już zatwierdzone, nie da się tak cofnąć.'),
    4: J('C', 'Co wypisze:', ['false', 'null', 'true', '0'], 'Świeże połączenie zatwierdza każde polecenie od razu. Transakcję włączasz sam.', 'System.out.println(connection.getAutoCommit());'),
    5: J('A', 'Co wypisze (na początku jest 150):', ['150', '120', '180', '0'], 'Odjęcie 30 zostało cofnięte. Suma wróciła do stanu sprzed transakcji.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\nconnection.rollback();'), [K]),
    6: J('D', 'Co wypisze (na początku jest 150):', ['150', '0', '180', '120'], 'Własne zmiany widzisz od razu, jeszcze przed commit(). Inne połączenia zobaczą je dopiero po nim.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");'), [K]),
    7: J('B', 'Co wypisze (na początku jest 150):', ['150', '120', '90', '180'], 'commit() zapisał pierwszą zmianę na stałe. rollback() cofnął tylko to, co było po nim.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\nconnection.commit();\nstatement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\nconnection.rollback();'), [K]),
    8: J('C', 'Co wypisze (na początku jest 150):', ['150', '180', '120', 'Błąd'], 'Włączenie auto-commit w trakcie transakcji ją zatwierdza. Późniejszy rollback() nie ma już czego cofać, a H2 go przyjmuje.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\nconnection.setAutoCommit(true);\nconnection.setAutoCommit(false);\nconnection.rollback();'), [K]),
    9: J('A', 'Co wypisze (na początku jest 150):', ['140', '150', '110', '120'], 'rollback(savepoint) cofnął tylko drugą zmianę. Pierwsze odjęcie 10 zostało w transakcji.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 10 WHERE id = 1");\njava.sql.Savepoint point = connection.setSavepoint();\nstatement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\nconnection.rollback(point);'), [K]),
    10: J('D', 'Co się stanie?', ['Wypisze 150', 'Wypisze -50', 'Wypisze 0', 'SQLException z CHECK, a transakcja dalej trwa'], 'Wyjątek sam niczego nie cofa. Musisz jeszcze wywołać rollback(), inaczej wcześniejsze zmiany czekają.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 200 WHERE id = 1");'), [K], { ocz: 'BLAD 23513' }),
    11: J('B', 'Co wypisze:', ['1', '0', '-1', 'Błąd'], 'Warunek saldo >= 500 nie jest spełniony, więc baza nic nie zmieniła. To nie wyjątek, dlatego sprawdzaj wynik.', 'Statement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate("UPDATE konta SET saldo = saldo - 500 WHERE id = 1 AND saldo >= 500"));', [K]),
    12: J('C', 'Co wypisze (na początku jest 150):', ['150', '180', '120', 'Błąd'], 'catch łapie tylko SQLException, a poleciał IllegalStateException. rollback() się nie wykonał i zmiana dalej czeka.', st('try {\n    try {\n        statement.executeUpdate("UPDATE konta SET saldo = saldo - 30 WHERE id = 1");\n        throw new IllegalStateException("limit");\n    } catch (SQLException e) {\n        connection.rollback();\n    }\n} catch (IllegalStateException e) { }'), [K]),
    13: J('A', 'Co wypisze:', ['true false true', 'true true true', 'false false true', 'true false false'], 'Najpierw stan domyślny, potem wyłączony, a na końcu przywrócony z zapamiętanej zmiennej.', 'boolean previous = connection.getAutoCommit();\nSystem.out.println(previous);\nconnection.setAutoCommit(false);\nSystem.out.println(connection.getAutoCommit());\nconnection.setAutoCommit(previous);\nSystem.out.println(connection.getAutoCommit());'),
    14: J('D', 'Co się stanie?', ['Nic, polecenie zostanie pominięte', 'Zmiany zostaną cofnięte dwa razy', 'Połączenie się zamknie', 'SQLException, punktu już nie ma'], 'commit() kończy transakcję razem z jej punktami zapisu. Do starego punktu nie da się wrócić.', 'connection.setAutoCommit(false);\njava.sql.Savepoint point = connection.setSavepoint("a");\nconnection.commit();\nconnection.rollback(point);\nSystem.out.println("ok");', [], { ocz: 'BLAD 90063' }),
    15: J('B', 'Co wypisze:', ['4', '2', '8', '1'], 'TRANSACTION_READ_COMMITTED ma wartość 2. To ustawienie domyślne w H2, PostgreSQL i Oracle.', 'System.out.println(connection.getTransactionIsolation());'),
    16: J('C', 'Co wypisze (na początku jest 150):', ['150', '120', '0', '100'], 'Obie zmiany są w jednej transakcji: Anna -100, Olek -50. Zostało 0 i tak to widzisz.', st('statement.executeUpdate("UPDATE konta SET saldo = saldo - 100 WHERE id = 1");\nstatement.executeUpdate("UPDATE konta SET saldo = saldo - 50 WHERE id = 2");'), [K]),
    17: J('A', 'Co wypisze:', ['1 0', '1 1', '0 0', '0 1'], 'Wiersz był widoczny w transakcji, a po rollback() zniknął. Numer z IDENTITY nie wróciłby jednak do puli.', 'connection.setAutoCommit(false);\nStatement statement = connection.createStatement();\nSystem.out.println(statement.executeUpdate("INSERT INTO konta VALUES (3, 10)"));\nconnection.rollback();\nResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM konta WHERE id = 3");\nrows.next();\nSystem.out.println(rows.getInt(1));', [K]),
    18: Q('D', 'Gdzie w kodzie stoi commit()?', ['Po każdym poleceniu UPDATE', 'W bloku finally, żeby wykonał się zawsze', 'W bloku catch, zaraz po rollback()', 'Na końcu try, po wszystkich krokach'], 'W finally zatwierdziłby też nieudaną połowę. Po każdym UPDATE transakcja nie miałaby sensu.'),
    19: Q('A', 'Które wyjątki mają uruchomić rollback()?', ['Wszystkie, także Twoje RuntimeException', 'Tylko SQLException, bo dotyczą bazy', 'Tylko te z kodem zaczynającym się od 23', 'Żadne, baza cofnie sama'], 'Brak środków to zwykle Twój własny wyjątek. Po nim pierwszy UPDATE też musi zniknąć.'),
    20: Q('C', 'Czemu w finally przywracać auto-commit?', ['Żeby zamknąć połączenie', 'Żeby cofnąć zmiany', 'Bo połączenie może użyć ktoś inny, np. z puli', 'Bo inaczej kod się nie skompiluje'], 'Następna osoba myśli, że zapisuje od razu, a jej zmiany czekają. Dobre pule przywracają to same, własny kod nie zawsze.'),
    21: Q('B', 'Dwie metody mają działać w jednej transakcji. Co musi je łączyć?', ['Ta sama klasa', 'To samo połączenie', 'Ten sam czas wywołania', 'Ta sama nazwa tabeli'], 'Transakcja należy do połączenia. Metoda, która bierze własne z puli, działa osobno i zapisuje od razu.'),
    22: Q('D', 'W środku transakcji wysyłasz mail, a potem jest rollback(). Co z mailem?', ['Też się cofnie', 'Poczeka na następny commit()', 'Trafi do dziennika bazy', 'Zostanie wysłany, bazy to nie obchodzi'], 'Cofanie działa tylko w bazie. Zapisz mail w tabeli i wyślij po commit().'),
    23: Q('A', 'Czym jest skrzynka nadawcza (outbox)?', ['Tabelą z wiadomościami zapisanymi w tej samej transakcji', 'Folderem z mailami na serwerze pocztowym firmy, z którego korzysta sklep', 'Kopią zapasową tabeli zamówień z ostatniej nocy', 'Kolejką połączeń czekających na bazę'], 'Zamówienie i wiadomość zapisują się razem albo wcale. Osobny proces wysyła to, co już zatwierdzone.'),
    24: Q('C', 'Transakcja czeka 5 sekund na odpowiedź banku. Co jest nie tak?', ['Bank zobaczy dane z bazy', 'Transakcja może trwać najwyżej sekundę', 'Przez ten czas trzyma blokady i połączenie', 'Nic, to normalne przy płatnościach'], 'Inni czekają na te same wiersze. Zapisz stan „czeka”, zadzwoń poza transakcją, a wynik zapisz w drugiej.'),
    25: Q('B', 'Odczytujesz saldo do Javy, dodajesz 50 i zapisujesz. Co może pójść źle?', ['Java źle doda liczby', 'Cudza zmiana z międzyczasu zniknie', 'Baza odrzuci zapis bez commit()', 'Kolumna zmieni typ na tekst'], 'Zapisujesz wynik liczony od starej wartości. SET saldo = saldo + 50 liczy od aktualnej.'),
    26: Q('D', 'Czy sama transakcja chroni przed utraconą zmianą na domyślnym poziomie?', ['Tak, transakcje działają po kolei', 'Tak, jeśli jest krótka', 'Tak, bo odczyt blokuje wiersz', 'Nie, dwie mogą odczytać tę samą wartość'], 'READ COMMITTED pozwala na to bez żadnego błędu. Potrzebny jest zapis w jednym UPDATE, FOR UPDATE albo kolumna z wersją.'),
    27: Q('A', 'Co robi SELECT … FOR UPDATE?', ['Czyta wiersz i blokuje go do końca transakcji', 'Czyta wiersz i od razu go zmienia', 'Czyta tylko wiersze, które ktoś zmienił', 'Czyta wiersz z kopii zapasowej'], 'Kto inny chce go zmienić, czeka na Twój commit(). Przy auto-commit blokada znika od razu, więc nic nie daje.'),
    28: Q('C', 'Kolumna wersja i UPDATE … WHERE wersja = 5 oddał 0. Co to znaczy?', ['Kolumna wersja ma zły typ', 'Trzeba powtórzyć to samo polecenie', 'Ktoś zmienił wiersz po Twoim odczycie', 'Wersja 5 jest za stara dla bazy'], 'Pokaż aktualne dane i poproś o ponowną decyzję. Powtórka z tą samą wersją zawsze da 0.'),
    29: Q('B', 'Formularz otwarty przez 10 minut. FOR UPDATE czy kolumna wersja?', ['FOR UPDATE, bo jest pewniejsze', 'Wersja, bo nie trzyma blokady przez 10 minut', 'Żadne, wystarczy auto-commit', 'Oba naraz, na osobnych połączeniach'], 'Blokada na czas kawy użytkownika zatrzymałaby innych. Wersja sprawdza dopiero przy zapisie.'),
    30: Q('D', 'Co to jest zakleszczenie?', ['Zbyt wolne zapytanie bez indeksu', 'Pełna pula połączeń', 'Zerwane połączenie w trakcie commit()', 'Dwie transakcje czekają nawzajem na swoje wiersze'], 'Żadna sama nie ruszy, więc baza przerywa jedną. Ofiara dostaje kod z grupy 40.'),
    31: Q('A', 'Jak uniknąć zakleszczenia przy przelewach A→B i B→A?', ['Blokować konta zawsze od mniejszego numeru', 'Najpierw zawsze blokować nadawcę', 'Dać każdej transakcji więcej czasu', 'Wyłączyć auto-commit w obu'], 'Wtedy oboje zaczynają od tego samego konta i drugi po prostu poczeka.'),
    32: Q('C', 'Baza przerwała transakcję z kodem 40001. Co robi program?', ['Powtarza ostatnie polecenie', 'Pokazuje klientowi kod błędu', 'rollback() i cała transakcja od początku', 'commit(), żeby uratować resztę'], 'Odczytane dane mogły się zmienić, więc trzeba je pobrać ponownie. Ogranicz liczbę prób.'),
    33: Q('B', 'Co się dzieje z niezatwierdzoną transakcją przy close()?', ['Zawsze zostaje zatwierdzona', 'Zależy od bazy, więc zakończ ją sam', 'Czeka na ponowne otwarcie połączenia', 'Przechodzi na inne połączenie'], 'Większość cofa, Oracle zatwierdza. Jawne commit() albo rollback() usuwa wątpliwość.'),
    34: Q('D', 'Zamówienie nieudane, a chcesz mieć o tym wpis. Kiedy go zapisać?', ['Na początku tej samej transakcji', 'Tuż przed rollback()', 'Nigdy, wpisy nie działają z transakcją', 'Po rollback(), w nowej transakcji'], 'Wszystko, co zapisane przed cofnięciem, zniknie razem z zamówieniem. Osobne połączenie też zadziała.'),
    35: Q('A', 'Do czego służy punkt zapisu (savepoint)?', ['Cofa część transakcji, a resztę zostawia', 'Zatwierdza część transakcji na stałe', 'Robi kopię tabeli na dysku', 'Zapamiętuje połączenie na później'], 'Np. nieudany kupon nie psuje całego zamówienia. Na dysk trafi i tak dopiero to, co zatwierdzi commit().'),
    36: Q('C', 'Raport liczy sumę, a potem listę, i liczby się nie zgadzają. Dlaczego?', ['Baza źle dodaje duże liczby', 'Lista ma inną kolejność', 'Ktoś dopisał wiersz między zapytaniami', 'Suma nie obejmuje ostatniego wiersza'], 'Na READ COMMITTED każde zapytanie widzi świeży stan. REPEATABLE READ w PostgreSQL daje jeden obraz dla całego raportu.'),
    37: Q('B', 'Czy SELECT w transakcji potrzebuje commit()?', ['Nie, SELECT nie zaczyna transakcji', 'Tak, trzeba ją zakończyć, choć nic nie zmienił', 'Tak, inaczej nie zobaczysz wyniku', 'Nie, zamknie się po minucie'], 'Otwarta transakcja „idle in transaction” przeszkadza bazie w sprzątaniu. rollback() też jest w porządku.'),
    38: Q('D', '2000 INSERT z auto-commit trwa długo, a w jednej transakcji krótko. Skąd różnica?', ['W transakcji baza pomija część wierszy', 'Auto-commit sprawdza hasło przy każdym', 'Transakcja działa bez indeksów', 'Każdy commit() czeka na trwały zapis na dysk'], '2000 czekań zamieniasz w jedno. Przy milionach wierszy dziel na porcje, np. po kilka tysięcy.'),
    39: Q('A', 'Czy wszystko warto wkładać w jedną ogromną transakcję?', ['Nie, długo trzyma blokady i wszystko przepada po błędzie', 'Tak, im większa, tym szybsza i bezpieczniejsza', 'Tak, pod warunkiem że jest na końcu dnia', 'Nie, bo transakcja mieści najwyżej 1000 wierszy'], 'Łącz to, co naprawdę musi być razem. Resztę dziel na mniejsze części.'),
    40: Q('C', 'Spring: co robi @Transactional nad metodą?', ['Zamyka bazę po metodzie', 'Tworzy nową tabelę na czas metody', 'Zaczyna transakcję, a na końcu robi commit lub rollback', 'Wykonuje metodę w osobnym wątku, żeby nie blokować innych'], 'To ten sam szkielet, który piszesz tu ręcznie. Połączenie jest pamiętane dla bieżącego wątku.'),
    41: Q('B', 'Metoda klasy woła inną metodę tej samej klasy z @Transactional. Co się dzieje?', ['Zawsze powstaje nowa transakcja', 'Adnotacja nie działa, bo wywołanie omija Springa', 'Spring rzuca wyjątek przy starcie', 'Obie metody zostaną cofnięte po pierwszym wyjątku'], 'Spring owija obiekt z zewnątrz, a this.metoda() tej osłonki nie widzi. Przenieś metodę do innej klasy.'),
    42: Q('D', '@Transactional i sprawdzany wyjątek, np. IOException. Co domyślnie?', ['rollback()', 'Metoda zostanie powtórzona', 'Wyjątek zniknie', 'commit()'], 'Domyślnie cofają tylko RuntimeException i Error. Dodaj rollbackFor = Exception.class, jeśli ma być inaczej.'),
    43: Q('A', 'Złapałeś wyjątek wewnątrz metody z @Transactional i tylko zapisałeś go w logu. Co z danymi?', ['Zostaną zatwierdzone, bo metoda skończyła się normalnie', 'Zostaną cofnięte, bo w środku metody poleciał wyjątek', 'Trafią do osobnej tabeli z błędami', 'Transakcja zostanie otwarta do rana'], 'Spring widzi tylko to, co z metody wyleci. Rzuć wyjątek dalej albo świadomie zdecyduj o commit().'),
    44: Q('C', 'Transakcja obejmuje dwie różne bazy. Czy jeden commit() wystarczy?', ['Tak, commit() działa na cały serwer', 'Tak, jeśli obie to PostgreSQL', 'Nie, każde połączenie zatwierdza osobno', 'Nie, bo dwóch baz nie da się użyć w programie'], 'Druga może paść po zatwierdzeniu pierwszej. Zwykle rozwiązuje się to skrzynką nadawczą i powtarzaniem.'),
    45: Q('B', 'Klient kliknął „Zapłać” dwa razy. Co go ochroni?', ['Dwie osobne transakcje, po jednej na każde kliknięcie przycisku', 'Unikalny numer operacji zapisany w tej samej transakcji', 'Dłuższy limit czasu na odpowiedź', 'Komunikat z prośbą o cierpliwość'], 'Drugi zapis tego numeru da 23505 i cały przelew się cofnie. Wyszarzenie przycisku pomaga, ale nie wystarcza.'),
    46: Q('D', 'Ostatni bilet, dwie osoby. Które rozwiązanie jest poprawne?', ['SELECT wolne, a potem UPDATE w Javie', 'Sprawdzenie w przeglądarce przed zakupem', 'Większa pula połączeń', 'UPDATE … WHERE wolne > 0 i sprawdzenie wyniku'], 'Sprawdzenie i zmiana są jednym krokiem. Drugi UPDATE poczeka, zobaczy zero i nic nie zmieni.'),
    47: Q('A', 'Warunek na saldo w Javie, w UPDATE czy w CHECK?', ['UPDATE decyduje, CHECK pilnuje, Java daje miły komunikat', 'Tylko w Javie, bo tam są testy', 'Tylko w przeglądarce, będzie najszybciej', 'Nigdzie, transakcja sama nie pozwoli zejść poniżej zera'], 'Sprawdzenie w Javie może się zestarzeć, zanim zapiszesz. Reguła w tabeli działa dla każdego programu.'),
    48: Q('C', 'rollback() rzucił wyjątek, bo połączenie padło. Co z danymi?', ['Zostały zatwierdzone, bo rollback() się nie wykonał', 'Trzeba je usunąć ręcznie', 'Baza cofnie transakcję, gdy zauważy zerwanie', 'Czekają na nowe połączenie'], 'Niezatwierdzone zmiany nie przeżyją utraty połączenia. Pierwszy wyjątek zachowaj, a ten dołącz do niego.'),
    49: Q('B', 'commit() rzucił błąd sieci. Co wiesz na pewno?', ['Dane zostały zapisane', 'Nic, trzeba sprawdzić, czy operacja jest w bazie', 'Dane zostały cofnięte', 'Połączenie nadal działa'], 'Mogła zginąć tylko odpowiedź. Własny numer operacji pozwala to sprawdzić bez zgadywania.'),
    50: Q('D', 'Test wstawia dane i na końcu robi rollback(). Jaka jest zaleta?', ['Test nie potrzebuje bazy', 'Test sprawdza też commit()', 'Test działa bez tabel', 'Każdy test zaczyna od czystej bazy'], 'Nie trzeba sprzątać. Uważaj: błędy wychodzące dopiero przy commit() w takim teście się nie pokażą.'),
    51: Q('A', 'CREATE TABLE w środku transakcji. Co z cofaniem?', ['PostgreSQL cofnie, H2 i MySQL zatwierdzą po drodze', 'Każda baza cofnie je tak samo', 'Żadna baza nie pozwoli na takie polecenie', 'Tabela zostanie, ale pusta i zablokowana'], 'W H2 i MySQL takie polecenie zatwierdza też wcześniejsze zmiany. Nie mieszaj budowania tabel z danymi.'),
    52: Q('C', 'Po rollback() numer z IDENTITY nie wraca. Następne zamówienie ma numer 12 zamiast 11. Czy to błąd?', ['Tak, trzeba naprawić licznik', 'Tak, brakuje jednego zamówienia', 'Nie, licznik nie cofa się z transakcją', 'Nie, numer 11 pojawi się później'], 'Dzięki temu transakcje nie czekają na siebie po numer. Faktury bez dziur wymagają osobnego rozwiązania.'),
    53: Q('B', 'Dwa wątki używają jednocześnie jednego Connection. Co się stanie z transakcją?', ['Każdy wątek ma swoją', 'commit() jednego zatwierdzi pracę drugiego', 'Połączenie zrobi kopię', 'Drugi wątek dostanie wyjątek od razu'], 'Połączenie ma jedną transakcję naraz. Każdy wątek powinien wziąć własne z puli.'),
    54: Q('D', 'Co oznacza „atomowy” w ACID?', ['Bardzo mały', 'Bardzo szybki', 'Zapisany w dwóch miejscach', 'Niepodzielny: wszystko albo nic'], 'Dokładnie to daje commit() i rollback(). Pozostałe litery to spójność, izolacja i trwałość.'),
    55: Q('A', 'Która litera ACID mówi, że po commit() dane przetrwają brak prądu?', ['D, czyli trwałość', 'A, czyli niepodzielność', 'I, czyli izolacja', 'C, czyli spójność'], 'Baza czeka, aż zapis trafi na dysk, zanim odpowie. Dlatego commit() bywa najwolniejszym krokiem.'),
    56: Q('C', 'Izolacja transakcji. Czego dotyczy?', ['Tego, kto zna hasło i może się zalogować do bazy danych', 'Liczby tabel w transakcji', 'Tego, co widzą nawzajem działające naraz transakcje', 'Oddzielenia bazy od internetu'], 'Na domyślnym poziomie nie widać cudzych niezatwierdzonych zmian. Wyższe poziomy obiecują więcej, ale częściej każą powtarzać.'),
    57: Q('B', 'Ustawiłeś SERIALIZABLE. O czym musisz pamiętać w PostgreSQL?', ['commit() nie jest już potrzebny', 'Transakcja może dostać 40001 i trzeba ją powtórzyć', 'Działa tylko dla jednej tabeli', 'Nie wolno używać SELECT poza transakcją do zapisu'], 'Baza zachowuje się tak, jakby transakcje szły po kolei. Gdy się nie da, jedną przerywa.'),
    58: Q('D', 'Kiedy zmienić poziom izolacji przez setTransactionIsolation()?', ['W środku, po pierwszym UPDATE', 'Po commit(), dla poprzednich zmian', 'W finally', 'Przed pierwszym poleceniem transakcji'], 'W trakcie część baz rzuci błąd albo zignoruje zmianę. Przed oddaniem do puli przywróć poprzedni poziom.'),
    59: Q('A', 'Lista 100 przelewów, jeden zły. Kiedy commit() w pętli, a kiedy za nią?', ['W pętli, gdy złe można pominąć; za nią, gdy całość albo nic', 'Zawsze w pętli, bo tak jest bezpieczniej', 'Zawsze za pętlą, bo tak jest szybciej', 'Bez różnicy, wynik będzie taki sam'], 'To pytanie do biznesu, nie do bazy. Wypłaty zwykle idą osobno, a import cennika w całości.'),
    60: Q('C', 'Wewnętrzna metoda woła commit(), a zewnętrzna robi potem rollback(). Co zostanie?', ['Nic, rollback() cofnie wszystko', 'Tylko zmiany zewnętrznej metody', 'Zmiany zatwierdzone przez wewnętrzną', 'Zależy od kolejności tabel'], 'Zatwierdza tylko ten, kto zaczął transakcję. Metody pomocnicze nie wołają commit() na cudzym połączeniu.'),
    61: Q('B', 'JDBC nie ma transakcji w transakcji. Co ją częściowo zastępuje?', ['Drugi setAutoCommit(false)', 'Punkt zapisu', 'Drugi commit()', 'Nowy PreparedStatement'], 'Cofasz do punktu, a zewnętrzna transakcja trwa. Spring nazywa to NESTED.'),
    62: Q('D', 'Spring: propagacja REQUIRES_NEW. Co robi?', ['Dołącza do istniejącej transakcji', 'Zabrania transakcji', 'Czeka na koniec poprzedniej i dopiero wtedy zaczyna następną', 'Wstrzymuje obecną i otwiera drugą na osobnym połączeniu'], 'Przydaje się do dziennika błędów. Bierze drugie połączenie, więc przy małej puli może ją wyczerpać.'),
    63: Q('A', 'Kto powinien zaczynać transakcję?', ['Warstwa, która zna całą operację, czyli serwis', 'Każda metoda repozytorium dla siebie', 'Kontroler HTTP w momencie wejścia żądania', 'Klasa z danymi, np. Order'], 'Repozytorium nie wie, że zamówienie i magazyn należą do siebie. Serwis to wie.'),
    64: Q('C', 'W transakcji są 3 zapisy i długie liczenie w Javie. Co przenieść?', ['Zapisy do trzech transakcji', 'commit() na początek', 'Liczenie przed transakcję', 'Nic, kolejność nie ma znaczenia'], 'Krótka transakcja krócej trzyma wiersze. Jeśli liczysz z danych w bazie, sprawdź wersję przy zapisie.'),
    65: Q('B', 'Transakcja jest otwarta w metodzie, która zwraca Stream z bazy. Co jest trudne?', ['Stream nie działa z rekordami ani z klasami encji', 'Trzeba ją zamknąć dopiero po odczytaniu strumienia', 'Stream sam robi commit()', 'Nic, metoda zamknie ją od razu'], 'Dane płyną dopiero przy czytaniu. Bezpieczniej przetworzyć je wewnątrz transakcji i oddać wynik.'),
    66: Q('D', 'connection.commit() przy włączonym auto-commit. Co mówi JDBC?', ['Zatwierdzi dwa razy', 'Wyłączy auto-commit', 'Zawsze cicho pominie', 'Może rzucić wyjątek, zależy od sterownika'], 'PostgreSQL rzuca „Cannot commit when autoCommit is enabled”. H2 to przepuszcza, więc błąd wyjdzie dopiero na serwerze.'),
    67: Q('A', 'Nieużywane setAutoCommit(false) zostało na połączeniu z własnej puli. Objaw?', ['Zapisy innych osób znikają bez błędu', 'Każde zapytanie rzuca wyjątek', 'Program działa szybciej', 'Baza odrzuca logowanie'], 'Ich zmiany czekały na commit(), którego nikt nie wywołał. Szuka się tego długo, bo winny kod jest gdzie indziej.'),
    68: Q('C', 'Mail wysłany po commit(), ale program padł między nimi. Co się stało?', ['Zamówienie zostało cofnięte', 'Mail wyśle baza', 'Zamówienie jest, maila nikt nie wyśle', 'Oba zostaną powtórzone'], 'Skrzynka nadawcza to rozwiązuje: wpis już jest w bazie, więc wysyłka ruszy po starcie.'),
    69: Q('B', 'Proces wysyłający ze skrzynki padł po wysłaniu, a przed oznaczeniem. Skutek?', ['Mail przepadnie', 'Mail pójdzie drugi raz', 'Zamówienie się cofnie', 'Nic, baza to zauważy'], 'To „co najmniej raz”. Odbiorca powinien rozpoznać powtórkę po numerze wiadomości.'),
    70: Q('D', 'UPDATE dwóch osób na tym samym wierszu, pierwsza jeszcze nie zatwierdziła. Co robi druga?', ['Nadpisuje zmianę pierwszej', 'Dostaje stary wiersz i zapisuje go', 'Od razu dostaje wyjątek', 'Czeka na koniec pierwszej'], 'Potem warunek WHERE jest sprawdzany na nowych danych. Po limicie czasu dostanie błąd.'),
    71: Q('A', 'Czy zwykły SELECT czeka na wiersz zmieniany przez kogoś innego?', ['Nie, zobaczy ostatnią zatwierdzoną wersję', 'Tak, zawsze do końca tamtej transakcji', 'Tak, chyba że ma LIMIT', 'Nie, zobaczy niezatwierdzoną nową wartość'], 'PostgreSQL, Oracle i H2 trzymają kilka wersji wiersza (MVCC). Czytający nie zatrzymują piszących.'),
    72: Q('C', 'Gdzie w transakcji umieścić UPDATE na najbardziej obleganym wierszu, np. liczniku?', ['Na samym początku', 'W osobnym wątku', 'Jak najbliżej commit()', 'Bez znaczenia'], 'Blokada trwa od UPDATE do commit(). Im później ją weźmiesz, tym krócej inni czekają.'),
    73: Q('B', 'Czemu nie łapać wyjątku, robić rollback() i zwracać false?', ['rollback() wymaga rzucenia wyjątku', 'Wywołujący nie dowie się, co się stało', 'false zatwierdza transakcję', 'Metoda nie może zwracać boolean'], 'Rzuć wyjątek dalej, żeby można było pokazać powód i zapisać go w logu.'),
    74: Q('D', 'transfer(1, 1, 50), czyli przelew na to samo konto. Co sprawdzić?', ['Nic, transakcja to rozwiąże', 'Czy konto ma dwa hasła', 'Czy saldo jest parzyste', 'Czy nadawca i odbiorca są różni'], 'Przy liczeniu w Javie łatwo tak stworzyć pieniądze. Takie przypadki dopisz do testów.'),
    75: Q('A', 'transfer(1, 2, -50). Co się stanie bez sprawdzenia kwoty?', ['Pieniądze popłyną w drugą stronę', 'Baza odrzuci minus', 'Nic się nie zmieni', 'Transakcja się nie zacznie'], 'saldo - (-50) to dodawanie. Atakujący ściągnąłby środki z cudzego konta, więc wymagaj kwoty większej od zera.'),
    76: Q('C', 'Jaki typ kolumny wybrać na pieniądze?', ['DOUBLE, bo mieści ułamki', 'VARCHAR, bo zachowa przecinek', 'DECIMAL(12,2) albo grosze w BIGINT', 'FLOAT, bo zajmuje mało miejsca'], 'DOUBLE nie zapisze dokładnie 0,10. Transakcja nie pomoże, gdy same liczby są niedokładne.'),
    77: Q('B', 'Po awarii Anna ma 70, a Olek 50, choć przelewano 30. Czego zabrakło w kodzie?', ['Indeksu na kolumnie saldo', 'Transakcji obejmującej oba UPDATE', 'Większego limitu czasu', 'Drugiego połączenia dla Olka'], 'Pierwszy UPDATE zapisał się sam. Z wyłączonym auto-commit zniknąłby razem z transakcją.'),
    78: Q('D', 'Jak w teście sprawdzić, że przelew cofa się po awarii w środku?', ['Wyłączyć komputer w trakcie', 'Sprawdzić tylko udany przelew', 'Przeczytać kod jeszcze raz', 'Wskazać konto, którego nie ma, i porównać salda'], 'Pierwszy UPDATE się uda, drugi zmieni 0 wierszy i rzuci wyjątek. Suma sald musi zostać taka sama.'),
    79: Q('A', 'Suma wszystkich sald przed i po teście równoległym. Po co ją porównywać?', ['Zmiana sumy zdradza zgubione albo stworzone pieniądze', 'Suma mówi, ile trwał test', 'Suma pokazuje liczbę zakleszczeń', 'Baza wymaga tego przed commit()'], 'Taki niezmiennik łapie błędy, których nie widać przy jednym wątku.'),
    80: Q('C', 'Transakcja tylko do odczytu, setReadOnly(true). Co daje?', ['Zawsze blokuje zapis w każdej bazie', 'Przyspiesza zapis', 'Podpowiada bazie i chroni w części z nich', 'Zmienia hasło na tylko do odczytu'], 'PostgreSQL odrzuci zapis, H2 tę wskazówkę pomija. Niektóre sterowniki kierują takie zapytania na kopię bazy.'),
    81: Q('B', 'Dlaczego lambda w inTransaction dostaje Connection jako parametr?', ['Bo lambda nie może mieć zmiennych', 'Żeby wszystkie kroki użyły właśnie tego połączenia', 'Żeby mogła je zamknąć', 'Żeby commit() był w lambdzie'], 'Gdyby brała własne, wyszłaby poza transakcję. Zamykanie i zatwierdzanie zostaje w szkielecie.'),
    82: Q('D', 'W lambdzie inTransaction ktoś napisał connection.commit(). Skutek?', ['Żaden, będą dwa takie same', 'Błąd kompilacji', 'Szybszy zapis, bo blokady są zwalniane wcześniej niż bez tego', 'Dalsze kroki mogą się cofnąć, a wcześniejsze już nie'], 'Zniknęło „wszystko albo nic”. Szkielet mógłby podawać połączenie, które na commit() odpowiada wyjątkiem.'),
    83: Q('A', 'Ile powinna trwać typowa transakcja w sklepie?', ['Milisekundy', 'Tyle, ile wypełnianie formularza', 'Cały czas zalogowania', 'Do północy'], 'Dane od użytkownika zbierz wcześniej. Otwórz transakcję dopiero, gdy masz wszystko do zapisu.'),
    84: Q('C', 'Import cennika: kasujesz stary i wczytujesz nowy. Co zobaczą klienci w jednej transakcji?', ['Pusty cennik przez chwilę', 'Pół starego i pół nowego', 'Stary aż do commit(), potem od razu nowy', 'Błąd przy każdym wejściu'], 'DELETE i INSERT razem działają jak podmiana. TRUNCATE zachowuje się inaczej i potrafi zablokować czytających.'),
    85: Q('B', 'Sesja „idle in transaction” w PostgreSQL. Skąd się zwykle bierze?', ['Z za dużej liczby indeksów', 'Z kodu, który zaczął transakcję i nie zakończył', 'Z szybkich zapytań', 'Z wyłączonego serwera'], 'Szukaj drogi bez commit() i rollback(). Bezpiecznikiem jest idle_in_transaction_session_timeout.'),
    86: Q('D', 'Rekrutacja: „co to jest transakcja?”', ['Zapytanie, które coś zmienia', 'Połączenie z bazą na czas logowania', 'Kopia bazy zrobiona tuż przed każdą zmianą danych', 'Grupa zmian zapisywana w całości albo wcale'], 'Dodaj przykład przelewu i wymień ACID. Potem powiedz, gdzie w Javie stoi commit() i rollback().'),
    87: Q('A', 'Rekrutacja: „optymistyczna czy pesymistyczna blokada?”', ['Pierwsza sprawdza wersję przy zapisie, druga blokuje przy odczycie', 'Pierwsza zawsze jest szybsza, druga zawsze bezpieczniejsza', 'Pierwsza działa w Javie, a druga tylko w przeglądarce klienta', 'Obie znaczą to samo, różni je nazwa w bazie'], 'Rzadkie konflikty: wersja. Częste, np. ostatnie bilety: blokada albo jeden UPDATE z warunkiem.'),
    88: Q('C', 'Jak JPA robi blokadę optymistyczną?', ['Przez FOR UPDATE przy każdym odczycie', 'Przez osobną tabelę blokad', 'Przez pole z @Version', 'Przez wyłączenie auto-commit'], 'Zapis ze starą wersją kończy się OptimisticLockException. To samo piszesz tu ręcznie w WHERE.'),
    89: Q('B', 'Dwie tabele w tej samej bazie, jedno połączenie. Czy jedna transakcja je obejmie?', ['Nie, jedna transakcja to jedna tabela', 'Tak, dowolną liczbę tabel', 'Tak, ale najwyżej dwie', 'Tylko gdy łączy je klucz obcy'], 'Zamówienie, pozycje i magazyn zapiszą się razem. Ważne jest połączenie, a nie liczba tabel.'),
    90: Q('D', 'Plik na dysku i wiersz w bazie mają powstać razem. Jak to ułożyć?', ['Baza cofnie też plik', 'Najpierw commit(), potem plik', 'Zapisać plik w tej samej transakcji JDBC', 'Najpierw plik, potem wiersz, a sieroty sprzątać'], 'Zbędny plik nikomu nie szkodzi, a wiersz bez pliku to błąd dla klienta. Dysk nie zna rollback().'),
    91: Q('A', 'W catch jest rollback(), ale brakuje throw e. Co zobaczy klient?', ['„Zamówienie przyjęte”, choć go nie ma', 'Komunikat o błędzie bazy', 'Pustą stronę', 'Prośbę o ponowne logowanie'], 'Metoda skończyła się normalnie, więc wywołujący myśli, że się udało.'),
    92: Q('C', 'Kolejność: 1. commit(), 2. sprawdzenie, czy zmieniono 1 wiersz. Co jest źle?', ['Sprawdzać trzeba w innej metodzie', 'commit() nie zwraca liczby', 'Po commit() nie da się już cofnąć', 'Nic, kolejność jest dobra'], 'Najpierw sprawdź wszystkie warunki, na końcu zatwierdź. Po fakcie zostaje tylko operacja odwrotna.'),
    93: Q('B', 'Przelew został zatwierdzony, a potem okazał się pomyłką. Co robisz?', ['Wywołujesz rollback()', 'Robisz nowy przelew zwrotny', 'Usuwasz wiersz z historii', 'Przywracasz wczorajszą kopię bazy'], 'Historia zostaje i widać oba zdarzenia. Tak działa też korekta faktury.'),
    94: Q('D', 'HikariCP dostaje z powrotem połączenie z niezakończoną transakcją. Co robi?', ['Zatwierdza ją', 'Oddaje następnej osobie bez zmian', 'Wyłącza pulę', 'Cofa ją i przywraca ustawienia'], 'To dobry bezpiecznik, ale zmiany i tak przepadają. Brak commit() pozostaje błędem w kodzie.'),
    95: Q('A', 'Pętla po 50 zamówieniach, każde w osobnej transakcji. Trzydzieste rzuca wyjątek i pętla się kończy. Stan?', ['29 zapisanych, reszta nietknięta', 'Żadne nie jest zapisane', 'Wszystkie oprócz trzydziestego', 'Zapisane jest tylko trzydzieste'], 'Zatwierdzone zostają. Zapamiętuj, co już zrobiono, żeby po poprawce zacząć od właściwego miejsca.'),
    96: Q('C', 'inTransaction łapie „SQLException | RuntimeException”. Czego jeszcze może brakować?', ['InterruptedException z każdej metody', 'NullPointerException', 'Error, np. StackOverflowError', 'IllegalStateException'], 'NullPointerException i IllegalStateException to RuntimeException. Przy Error też warto cofnąć i rzucić dalej.'),
    97: Q('B', 'Odczyt i zapis są w dwóch osobnych transakcjach. Kiedy to jest w porządku?', ['Nigdy', 'Gdy przy zapisie sprawdzasz wersję albo warunek', 'Zawsze, jeśli obie są krótkie', 'Gdy obie robi ten sam wątek'], 'Tak działa każdy formularz w internecie. Między otwarciem a zapisem mija czas i ktoś mógł zmienić dane.'),
    98: Q('D', 'Dlaczego jeden szkielet inTransaction jest lepszy od kopiowania try/catch/finally?', ['Działa szybciej od kopii', 'Nie wymaga połączenia', 'Kompilator go wymaga', 'Raz poprawiony działa dobrze wszędzie'], 'W dwudziestej kopii ktoś w końcu zapomni o rollback(). Testujesz też tylko jedno miejsce.'),
    99: Q('A', 'Który przelew jest napisany poprawnie?', ['Jedno połączenie, UPDATE z warunkiem, sprawdzone wiersze, commit()', 'Dwa połączenia, po jednym na każde konto, i dwa commit()', 'SELECT saldo, liczenie w Javie, UPDATE i commit() w finally', 'Auto-commit i ponawianie, dopóki salda się nie zgodzą'], 'Każdy z pozostałych gubi pieniądze przy awarii albo przy dwóch osobach naraz.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Transakcja naprawi każdy błąd w kodzie', 'commit() najlepiej wołać jak najczęściej', 'Jedno połączenie, wszystkie kroki, commit() na końcu, rollback() po wyjątku', 'Transakcje są potrzebne tylko w bankach'], 'Do tego dochodzi warunek w UPDATE, gdy kilka osób zmienia to samo.'),
  },
  grafiki: [
    { plik: 'q-savepoint', pytania: [9, 35, 61], svg: ['tabele', { title: 'rollback(punkt) cofa tylko to, co po punkcie',
      alt: 'Po odjęciu 10 ustawiono punkt zapisu, potem odjęto 30. Powrót do punktu przywraca sumę 140, a pierwsza zmiana zostaje.',
      tables: [{ name: 'suma sald w transakcji', cols: ['krok', 'suma', 'co zostaje'], rows: [['na początku', '150', ''], ['odejmij 10', '140', 'tak'], ['setSavepoint()', '140', ''], ['odejmij 30', '110', 'cofnięte'], ['rollback(punkt)', '140', 'transakcja trwa dalej']], cell: { '1,2': 'ok', '3,2': 'no', '4,1': 'ok' } }], note: 'Na stałe zapisze to dopiero commit().' }] },
    { plik: 'q-polaczenia', pytania: [21, 53], svg: ['tabele', { title: 'Transakcja należy do połączenia', arrow: false,
      alt: 'Przy jednym połączeniu rollback cofa zamówienie i magazyn. Przy dwóch magazyn zostaje zmieniony, bo drugie połączenie zapisało od razu.',
      tables: [{ name: 'jedno połączenie', cols: ['krok', 'po rollback()'], rows: [['zamówienie', 'cofnięte'], ['magazyn', 'cofnięty']], cell: { '0,1': 'ok', '1,1': 'ok' } }, { name: 'magazyn bierze własne', cols: ['krok', 'po rollback()'], rows: [['zamówienie', 'cofnięte'], ['magazyn', 'zmieniony na stałe']], cell: { '0,1': 'ok', '1,1': 'no' } }], note: 'Podaj połączenie w parametrze zamiast brać nowe.' }] },
    { plik: 'q-wersja', pytania: [28, 29, 88], svg: ['tabele', { title: 'Kolumna wersja wykrywa spóźniony zapis',
      alt: 'Anna i Olek odczytują wersję 5. Anna zapisuje i wersja rośnie do 6. Zapis Olka z warunkiem wersja = 5 zmienia 0 wierszy.',
      tables: [{ name: 'UPDATE … SET wersja = wersja + 1 WHERE wersja = 5', cols: ['krok', 'Anna', 'Olek', 'wersja'], rows: [['1', 'czyta', 'czyta', '5'], ['2', 'zapis: 1 wiersz', '', '6'], ['3', '', 'zapis: 0 wierszy', '6'], ['4', '', 'odświeża i decyduje', '6']], cell: { '1,1': 'ok', '2,2': 'no', '3,2': 'net' } }], note: 'Nikt nie czekał na blokadę, a zmiana Anny nie zginęła.' }] },
    { plik: 'q-zakleszczenie', pytania: [30, 31], svg: ['tabele', { title: 'Dwa przelewy w przeciwne strony',
      alt: 'Przy blokowaniu nadawcy najpierw oba przelewy czekają na siebie. Przy blokowaniu od mniejszego numeru drugi po prostu czeka na swoją kolej.',
      tables: [{ name: 'przelew A: 1→2, przelew B: 2→1', cols: ['krok', 'najpierw nadawca', 'najpierw mniejszy numer'], rows: [['1', 'A trzyma 1', 'A trzyma 1'], ['2', 'B trzyma 2', 'B czeka na 1'], ['3', 'A czeka na 2', 'A bierze 2 i kończy'], ['4', 'B czeka na 1', 'B bierze 1 i 2']], cell: { '2,1': 'no', '3,1': 'no', '1,2': 'host', '2,2': 'ok', '3,2': 'ok' } }], note: 'W środkowej kolumnie baza musi przerwać jeden z przelewów.' }] },
    { plik: 'q-outbox', pytania: [22, 23, 68], svg: ['przeplyw', { title: 'Mail dopiero po zatwierdzeniu',
      alt: 'Zamówienie i wiadomość zapisują się w jednej transakcji. Po commit osobny proces czyta tabelę, wysyła mail i oznacza go jako wysłany.',
      steps: [{ code: 'transakcja', lines: ['zamówienie', '+ wiadomość'], tone: 'net' }, { code: 'commit()', lines: ['oba wiersze', 'są w bazie'], tone: 'ok' }, { code: 'wysyłka', lines: ['czyta', 'niewysłane'], tone: 'net' }, { code: 'mail', lines: ['potem', 'wyslany = tak'], tone: 'ok' }], note: 'Po rollback() nie ma wiersza, więc nie ma też maila.' }] },
  ],
};
