// 10/17 Transakcja w usludze: granice, jedna metoda inTransaction, polkniety wyjatek, zgubiona zmiana, wersja, blokada, zakleszczenie i powtorka, niepewny commit, Spring
const { A, J, tab, Q, QUERY } = require('./_10_wspolne.cjs');
const CON = 'java.util.concurrent.';
const DB = `interface Work<T> {
    T run(Connection connection) throws SQLException;
}

record Database(String url) {
    Connection open() throws SQLException {
        return DriverManager.getConnection(url);
    }

    <T> T inTransaction(Work<T> work) throws SQLException {
        try (Connection connection = open()) {
            connection.setAutoCommit(false);
            try {
                T result = work.run(connection);
                connection.commit(); // tylko gdy cała praca się udała
                return result;
            } catch (SQLException | RuntimeException e) {
                connection.rollback();
                throw e; // wołający musi się dowiedzieć
            }
        }
    }
}

`;
const SHOP = `static class OutOfStockException extends RuntimeException {
    OutOfStockException(int productId) {
        super("za mało sztuk towaru " + productId);
    }
}

static int placeOrder(Connection connection, int productId, int quantity) {
    int orderId = insertKey(connection, "INSERT INTO zamowienia (opis) VALUES ('nowe')");
    run(connection, "INSERT INTO pozycje VALUES (?, ?, ?)", orderId, productId, quantity);
    int changed = run(connection, "UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?", quantity, productId, quantity);
    if (changed == 0) throw new OutOfStockException(productId); // wyjątek cofnie też dwa pierwsze kroki
    return orderId;
}

static Database createShop(String name) throws SQLException {
    Database database = new Database("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=300");
    try (Connection connection = database.open()) {
        run(connection, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, opis VARCHAR(20))");
        run(connection, "CREATE TABLE pozycje (zamowienie INT REFERENCES zamowienia, towar INT, sztuk INT)");
        run(connection, "CREATE TABLE towary (id INT PRIMARY KEY, sztuk INT CHECK (sztuk >= 0))");
        run(connection, "INSERT INTO towary VALUES (1, 10), (2, 10)");
    }
    return database;
}

static String state(Database database) throws SQLException {
    try (Connection connection = database.open()) {
        return "zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + number(connection, "SELECT COUNT(*) FROM pozycje")
                + ", sztuk " + number(connection, "SELECT sztuk FROM towary WHERE id = 1");
    }
}

`;
const B = QUERY + DB + SHOP;
const X = (body, klocki = B, importy = []) => A(klocki, body, 'Exception', ['java.sql.*', ...importy]);
const two = (name, extra = '') => `Connection first = DriverManager.getConnection("jdbc:h2:mem:${name}");
Connection second = DriverManager.getConnection("jdbc:h2:mem:${name}");
first.createStatement().execute("CREATE TABLE konta AS SELECT 100 AS saldo");
${extra}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Złożenie zamówienia to kilka zapisów. Mają się udać wszystkie albo żaden. Pilnuje tego usługa: ona zaczyna transakcję, podaje DAO wspólne połączenie i kończy przez `commit` albo `rollback`.' },
    { naglowek: 'Problem: operacja biznesowa to wiele zapytań SQL', nowyNaglowek: 'Granice transakcji', tekst: 'Transakcja zaczyna się przed pierwszym zapisem i kończy po ostatnim. Tylko usługa wie, które zapisy należą do jednego zadania.\n\nDAO nie robi `commit`. Gdyby zrobiło, zatwierdziłoby połowę cudzej pracy.' },
    { naglowek: 'Transakcja wielu DAO jak podpisy na jednym egzemplarzu umowy', nowyNaglowek: 'Jak przeprowadzka', tekst: 'Umowę o starym mieszkaniu kończysz dopiero wtedy, gdy nowe jest pewne. Gdy coś się nie uda, zostajesz tam, gdzie byłeś. Najgorsze jest „pomiędzy”: stare oddane, a nowego nie ma. Transakcja nie pozwala na „pomiędzy”.' },
    { naglowek: 'Jedno Connection dla wszystkich DAO w operacji', nowyNaglowek: 'Udało się albo nie', tekst: 'Zamówienie na 99 sztuk, a w magazynie jest 10:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Trzeci krok się nie udał',
      alt: 'Bez transakcji zamówienie i pozycja zostają w bazie, choć towaru zabrakło. W transakcji rollback cofa oba zapisy i baza wygląda jak przed próbą.',
      tables: [{ name: 'zamówienie na 99 sztuk', cols: ['krok', 'bez transakcji', 'w transakcji'], rows: [['INSERT zamówienie', 'zapisane', 'czeka'], ['INSERT pozycja', 'zapisane', 'czeka'], ['UPDATE stan', 'za mało sztuk', 'za mało sztuk'], ['co zostało', 'zamówienie bez towaru', 'nic, rollback']], cell: { '3,1': 'no', '3,2': 'ok' } }], note: 'Albo wszystkie kroki, albo żaden.' }] } },
    { naglowek: 'placeOrder z prawdziwą transakcją', nowyNaglowek: 'Praktyka: początek i koniec w jednej metodzie', tekst: 'Napisz to raz i używaj wszędzie:', kod: `<T> T inTransaction(Work<T> work) throws SQLException {
    try (Connection connection = source.getConnection()) {
        connection.setAutoCommit(false);
        try {
            T result = work.run(connection);
            connection.commit();             // cała praca się udała
            return result;
        } catch (SQLException | RuntimeException e) {
            connection.rollback();           // cofnij wszystko
            throw e;                         // i powiedz o tym wołającemu
        }
    }
}` },
    { naglowek: 'DAO przyjmujące Connection jako parametr', nowyNaglowek: 'Praktyka: usługa z transakcją', tekst: 'Każde DAO dostaje to samo `connection`:', kod: `int place(int productId, int quantity) throws SQLException {
    return inTransaction(connection -> {
        int orderId = orders.insert(connection);
        items.insert(connection, orderId, productId, quantity);
        if (!products.take(connection, productId, quantity)) {
            throw new OutOfStockException(productId);    // wywoła rollback
        }
        return orderId;
    });
}` },
    { naglowek: 'Co dzieje się przy błędzie w środku transakcji', nowyNaglowek: 'Wyjątek decyduje', tekst: '`inTransaction` rozpoznaje porażkę po wyjątku. Jeśli złapiesz go w środku i nic nie zrobisz, nastąpi `commit`:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Co zrobiono z wyjątkiem w środku?',
      alt: 'Wyjątek przepuszczony wyżej powoduje rollback. Wyjątek złapany i pominięty powoduje commit połowy pracy.',
      tables: [{ name: 'brak towaru w trzecim kroku', cols: ['kod w lambdzie', 'koniec', 'w bazie'], rows: [['throw new OutOfStock…', 'rollback', 'nic'], ['catch (…) { }', 'commit', 'zamówienie bez towaru'], ['return false', 'commit', 'zamówienie bez towaru']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no' } }], note: 'Brak wyjątku znaczy dla transakcji: udało się.' }] } },
    { naglowek: 'Wyjątek jako sygnał reguły biznesowej i niezależność połączeń', nowyNaglowek: 'Dwie osoby naraz', tekst: 'Transakcja nie ustawia ludzi w kolejce. Gdy odczytasz stan, policzysz w Javie i zapiszesz, możesz skasować czyjąś zmianę.\n\nTrzy sposoby: policz w samym `UPDATE`, sprawdź numer wersji albo zablokuj wiersz przez `SELECT … FOR UPDATE`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: `@Transactional` nad metodą usługi robi to, co `inTransaction`.\n- Hibernate: jedna sesja na transakcję.\n- Bazy: kod `40001` prosi o powtórzenie całej transakcji.\n- Rekrutacja: „gdzie umieścisz granicę transakcji i dlaczego?”.' },
    { naglowek: 'Pułapka: DAO tworzące własne połączenie wewnątrz transakcji Service', nowyNaglowek: 'Pułapki', tekst: '- Jedno DAO bierze własne połączenie: jego zapis nie zostanie cofnięty.\n- Złapany i pominięty wyjątek: połowa pracy zatwierdzona.\n- E-mail lub płatność w środku: `rollback` ich nie cofnie.\n- Długa transakcja: trzyma połączenie i blokady.\n- Powtórzenie samego `commit` zamiast całej pracy.\n- Spring domyślnie nie cofa po wyjątku sprawdzanym, np. `IOException`.' },
    { naglowek: 'DAO ignorujący przekazane Connection', nowyNaglowek: 'Źle: pominięty wyjątek', tekst: 'Metoda oddaje „false”, a zamówienie zostaje w bazie:', kod: `inTransaction(connection -> {
    int orderId = orders.insert(connection);
    try {
        takeStock(connection, productId, quantity);
    } catch (OutOfStockException e) {
        return false;                    // brak wyjątku, więc będzie commit
    }
    return true;
});` },
    { naglowek: 'Poprawka: DAO używa WYŁĄCZNIE przekazanego Connection', nowyNaglowek: 'Dobrze: łap poza transakcją', tekst: 'Najpierw rollback, a dopiero potem odpowiedź dla klienta:', kod: `try {
    int orderId = inTransaction(connection -> placeOrder(connection, productId, quantity));
    return new Placed(orderId);
} catch (OutOfStockException e) {         // transakcja jest już cofnięta
    return new Rejected(e.getMessage());
}` },
    { naglowek: 'Kiedy jedna transakcja, kiedy retry, kiedy osobna transakcja', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Kroki, które razem mają sens: jedna transakcja.\n- Sto niezależnych zamówień z pliku: osobna transakcja dla każdego albo porcje.\n- Dziennik prób, który ma zostać: osobna transakcja.\n- Kod `40001` lub zakleszczenie: powtórz całość, najwyżej kilka razy.\n- E-mail i płatność: po zatwierdzeniu.' },
    { naglowek: 'Podsumowanie', tekst: 'Granice transakcji wyznacza usługa. Wszystkie DAO dostają to samo połączenie, a wyjątek oznacza `rollback`. Transakcja ma być krótka i bez obcych serwerów w środku.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Sprawdź, czy nowe połączenie samo zatwierdza każde polecenie. Pokaż różnicę po rollback.', hint: 'getAutoCommit().', solution: X(`Database database = createShop("z1");
try (Connection connection = database.open()) {
    System.out.println("samo zatwierdza: " + connection.getAutoCommit()); // true
    connection.setAutoCommit(false);
    run(connection, "UPDATE towary SET sztuk = 0 WHERE id = 1");
    connection.rollback();
}
System.out.println(state(database)); // sztuk 10`) },
    2: { prompt: 'Zapisz zamówienie i pozycję metodami, które dostają Connection. Zatwierdź raz, na końcu.', hint: 'Numer zamówienia działa już przed commit.', solution: X(`Database database = createShop("z2");
try (Connection connection = database.open()) {
    connection.setAutoCommit(false);
    int orderId = insertKey(connection, "INSERT INTO zamowienia (opis) VALUES ('nowe')");
    run(connection, "INSERT INTO pozycje VALUES (?, 1, 2)", orderId);
    System.out.println("inni widzą: " + state(database)); // jeszcze nic
    connection.commit();
}
System.out.println("po commit: " + state(database));`) },
    3: { prompt: 'Zrób ręcznie: trzy kroki, błąd w trzecim, rollback. Co zostało?', hint: 'CHECK (sztuk >= 0) odrzuci UPDATE.', solution: X(`Database database = createShop("z3");
try (Connection connection = database.open()) {
    connection.setAutoCommit(false);
    try {
        int orderId = insertKey(connection, "INSERT INTO zamowienia (opis) VALUES ('nowe')");
        run(connection, "INSERT INTO pozycje VALUES (?, 1, 99)", orderId);
        run(connection, "UPDATE towary SET sztuk = sztuk - 99 WHERE id = 1");
        connection.commit();
    } catch (DataException e) {
        connection.rollback();
        System.out.println("cofnięte");
    }
}
System.out.println(state(database));`) },
    4: { prompt: 'Złóż zamówienie przez inTransaction i placeOrder.', hint: 'Lambda dostaje połączenie.', solution: X(`Database database = createShop("z4");
int orderId = database.inTransaction(connection -> placeOrder(connection, 1, 3));
System.out.println("zamówienie " + orderId + "; " + state(database)); // sztuk 7`) },
    5: { prompt: 'Zamów 999 sztuk. Sprawdź wszystkie trzy tabele po nieudanej próbie.', hint: 'Złap OutOfStockException poza transakcją.', solution: X(`Database database = createShop("z5");
String before = state(database);
try {
    database.inTransaction(connection -> placeOrder(connection, 1, 999));
} catch (OutOfStockException e) {
    System.out.println(e.getMessage());
}
System.out.println("bez śladu: " + state(database).equals(before)); // true`) },
    6: { prompt: 'Złap wyjątek w środku transakcji i oddaj false. Pokaż szkodę.', hint: 'Brak wyjątku oznacza commit.', solution: X(`Database database = createShop("z6");
boolean placed = database.inTransaction(connection -> {
    try {
        placeOrder(connection, 1, 999);
        return true;
    } catch (OutOfStockException e) {
        return false; // źle: transakcja się nie dowie
    }
});
System.out.println(placed + ", a w bazie: " + state(database)); // false, a zamówienie jest`) },
    7: { prompt: 'Pracujesz na cudzym połączeniu. Po transakcji przywróć jego autocommit, także po błędzie.', hint: 'Zapamiętaj wartość i oddaj ją w finally.', solution: X(`Database database = createShop("z7");
try (Connection connection = database.open()) {
    for (int quantity : new int[]{1, 999}) {
        try {
            inTransaction(connection, quantity);
        } catch (OutOfStockException e) {
            System.out.println("cofnięte");
        }
        System.out.println("autocommit znowu: " + connection.getAutoCommit()); // true
    }
}`, B + `static void inTransaction(Connection connection, int quantity) throws SQLException {
    boolean before = connection.getAutoCommit();
    connection.setAutoCommit(false);
    try {
        placeOrder(connection, 1, quantity);
        connection.commit();
    } catch (RuntimeException e) {
        connection.rollback(); // przed zmianą autocommit, bo ona zatwierdza transakcję
        throw e;
    } finally {
        connection.setAutoCommit(before);
    }
}

`) },
    8: { prompt: 'Zmień autocommit na true w środku transakcji bez commit. Co się stanie ze zmianami?', hint: 'Przełączenie zatwierdza.', solution: X(`Database database = createShop("z8");
try (Connection connection = database.open()) {
    connection.setAutoCommit(false);
    run(connection, "UPDATE towary SET sztuk = 1 WHERE id = 1");
    connection.setAutoCommit(true); // cichy commit
}
System.out.println(state(database)); // sztuk 1`) },
    9: { prompt: 'Złóż dwa zamówienia w jednej transakcji. Drugie się nie udaje. Co z pierwszym?', hint: 'Jedna lambda, dwa wywołania.', solution: X(`Database database = createShop("z9");
try {
    database.inTransaction(connection -> {
        placeOrder(connection, 1, 2);
        return placeOrder(connection, 2, 999);
    });
} catch (OutOfStockException e) {
    System.out.println(e.getMessage() + "; " + state(database)); // cofnięte oba
}`) },
    10: { prompt: 'Przetwórz listę zamówień tak, by jedno złe nie zepsuło dobrych.', hint: 'Osobna transakcja na każde.', solution: X(`Database database = createShop("z10");
int done = 0;
List<String> errors = new ArrayList<>();
for (int quantity : new int[]{2, 999, 3}) {
    try {
        database.inTransaction(connection -> placeOrder(connection, 1, quantity));
        done++;
    } catch (OutOfStockException e) {
        errors.add(quantity + " szt.");
    }
}
System.out.println("udane " + done + ", odrzucone " + errors + "; " + state(database));`) },
    11: { prompt: 'Dodaj czwarty krok, który zawodzi. Sprawdź, że cofnęły się trzy wcześniejsze.', hint: 'INSERT do nieistniejącej tabeli.', solution: X(`Database database = createShop("z11");
try {
    database.inTransaction(connection -> {
        placeOrder(connection, 1, 2);
        return run(connection, "INSERT INTO nie_ma VALUES (1)");
    });
} catch (DataException e) {
    System.out.println("czwarty krok zawiódł; " + state(database)); // zamówień 0, sztuk 10
}`) },
    12: { prompt: 'Sprawdź tanią regułę przed otwarciem transakcji. Policz, ile transakcji powstało.', hint: 'Licznik w miejscu otwierania.', solution: X(`Database database = createShop("z12");
int transactions = 0;
for (int quantity : new int[]{0, -5, 2}) {
    if (quantity < 1) {
        System.out.println(quantity + ": zła ilość"); // połączenie niepotrzebne
        continue;
    }
    transactions++;
    database.inTransaction(connection -> placeOrder(connection, 1, quantity));
}
System.out.println("transakcji " + transactions);`) },
    13: { prompt: 'Zapisz próbę do dziennika tak, by wpis przetrwał rollback zamówienia.', hint: 'Druga, osobna transakcja.', solution: X(`Database database = createShop("z13");
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE dziennik (opis VARCHAR(40))");
}
try {
    database.inTransaction(connection -> {
        run(connection, "INSERT INTO dziennik VALUES ('w środku')"); // zniknie
        return placeOrder(connection, 1, 999);
    });
} catch (OutOfStockException e) {
    database.inTransaction(connection -> run(connection, "INSERT INTO dziennik VALUES ('odmowa: brak towaru')"));
}
try (Connection connection = database.open()) {
    System.out.println(query(connection, "SELECT opis FROM dziennik", row -> row.getString(1)));
}`) },
    14: { prompt: 'Rollback też może zawieść. Zachowaj pierwszy wyjątek i dołącz drugi.', hint: 'addSuppressed.', solution: X(`Database database = createShop("z14");
Connection connection = database.open();
connection.setAutoCommit(false);
try {
    try {
        connection.close(); // zerwane połączenie
        throw new IllegalStateException("prawdziwa przyczyna");
    } catch (IllegalStateException e) {
        try {
            connection.rollback();
        } catch (SQLException rollbackError) {
            e.addSuppressed(rollbackError);
        }
        throw e;
    }
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + ", dołączonych " + e.getSuppressed().length);
}`) },
    15: { prompt: 'Dodaj do zamówienia gratis, który nie jest konieczny. Jego brak nie może cofnąć zamówienia.', hint: 'Savepoint przed krokiem i rollback do niego.', solution: X(`Database database = createShop("z15");
database.inTransaction(connection -> {
    int orderId = placeOrder(connection, 1, 2);
    Savepoint beforeGift = connection.setSavepoint();
    try {
        placeOrder(connection, 2, 999); // gratisu zabrakło
    } catch (OutOfStockException e) {
        connection.rollback(beforeGift); // cofa tylko gratis
        System.out.println("bez gratisu");
    }
    return orderId;
});
System.out.println(state(database)); // zamówień 1, sztuk 8`) },
    16: { prompt: 'Zamawiaj po 3 sztuki, aż zabraknie. Ile zamówień powstało z 10 sztuk?', hint: 'Pętla kończy się wyjątkiem.', solution: X(`Database database = createShop("z16");
try {
    while (true) database.inTransaction(connection -> placeOrder(connection, 1, 3));
} catch (OutOfStockException e) {
    System.out.println(state(database)); // zamówień 3, sztuk 1
}`) },
    17: { prompt: 'Anuluj zamówienie: oddaj sztuki, usuń pozycje i zamówienie w jednej transakcji.', hint: 'Najpierw pozycje, potem zamówienie, bo jest klucz obcy.', solution: X(`Database database = createShop("z17");
int orderId = database.inTransaction(connection -> placeOrder(connection, 1, 4));
System.out.println("po zakupie: " + state(database));
System.out.println(cancel(database, orderId) + "; " + state(database));
System.out.println("drugi raz: " + cancel(database, orderId) + "; " + state(database)); // sztuk nadal 10`, B + `static boolean cancel(Database database, int orderId) throws SQLException {
    return database.inTransaction(connection -> {
        record Item(int product, int quantity) {
        }
        List<Item> items = query(connection, "SELECT towar, sztuk FROM pozycje WHERE zamowienie = ?", row -> new Item(row.getInt(1), row.getInt(2)), orderId);
        run(connection, "DELETE FROM pozycje WHERE zamowienie = ?", orderId);
        if (run(connection, "DELETE FROM zamowienia WHERE id = ?", orderId) == 0) return false; // już nie ma
        for (Item item : items) run(connection, "UPDATE towary SET sztuk = sztuk + ? WHERE id = ?", item.quantity(), item.product());
        return true;
    });
}

`) },
    18: { prompt: 'Wyślij wiadomości dopiero po commit. Po rollback nie wysyłaj nic.', hint: 'Zbieraj je na liście w trakcie transakcji.', solution: X(`Database database = createShop("z18");
for (int quantity : new int[]{2, 999}) {
    List<String> toSend = new ArrayList<>();
    try {
        database.inTransaction(connection -> {
            toSend.add("dziękujemy za " + quantity + " szt.");
            return placeOrder(connection, 1, quantity);
        });
        toSend.forEach(text -> System.out.println("wysłane: " + text)); // transakcja zatwierdzona
    } catch (OutOfStockException e) {
        System.out.println("nic nie wysłano");
    }
}`) },
    19: { prompt: 'Zmierz czas transakcji z wolnym krokiem w środku i na zewnątrz.', hint: 'Thread.sleep udaje obcy serwer.', solution: X(`Database database = createShop("z19");
long inside = measure(database, true), outside = measure(database, false);
System.out.println("w środku trzyma blokady co najmniej 100 ms: " + (inside >= 99));
System.out.println("na zewnątrz krócej: " + (outside < inside));`, B + `static void slowServer() {
    LockSupport.parkNanos(100_000_000);
}

static long measure(Database database, boolean inside) throws SQLException {
    long[] time = new long[1];
    if (!inside) slowServer();
    database.inTransaction(connection -> {
        long start = System.nanoTime();
        placeOrder(connection, 1, 1);
        if (inside) slowServer(); // inni czekają na ten towar
        time[0] = (System.nanoTime() - start) / 1_000_000;
        return null;
    });
    return time[0];
}

`, [CON + 'locks.LockSupport']) },
    20: { prompt: 'Pokaż zgubioną zmianę: dwie transakcje czytają 10, liczą w Javie i zapisują.', hint: 'Oba odczyty przed oboma zapisami.', solution: X(`Database database = createShop("z20");
try (Connection anna = database.open(); Connection olek = database.open()) {
    anna.setAutoCommit(false);
    olek.setAutoCommit(false);
    long seenByAnna = number(anna, "SELECT sztuk FROM towary WHERE id = 1");
    long seenByOlek = number(olek, "SELECT sztuk FROM towary WHERE id = 1");
    run(anna, "UPDATE towary SET sztuk = ? WHERE id = 1", seenByAnna - 3);
    anna.commit();
    run(olek, "UPDATE towary SET sztuk = ? WHERE id = 1", seenByOlek - 2);
    olek.commit();
}
System.out.println("sprzedano 5, a zostało: " + state(database)); // 8 zamiast 5`) },
    21: { prompt: 'Popraw zadanie 20: niech baza sama odejmie.', hint: 'sztuk = sztuk - ?.', solution: X(`Database database = createShop("z21");
try (Connection anna = database.open(); Connection olek = database.open()) {
    anna.setAutoCommit(false);
    olek.setAutoCommit(false);
    run(anna, "UPDATE towary SET sztuk = sztuk - 3 WHERE id = 1 AND sztuk >= 3");
    anna.commit();
    run(olek, "UPDATE towary SET sztuk = sztuk - 2 WHERE id = 1 AND sztuk >= 2"); // liczy od aktualnej wartości
    olek.commit();
}
System.out.println(state(database)); // sztuk 5`) },
    22: { prompt: 'Chroń edycję opisu numerem wersji. Druga osoba ma dostać informację o konflikcie.', hint: 'WHERE id = ? AND wersja = ?.', solution: X(`Database database = createShop("z22");
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE artykuly (id INT, tresc VARCHAR(20), wersja INT)");
    run(connection, "INSERT INTO artykuly VALUES (1, 'stara', 1)");
}
// Anna i Olek otworzyli formularz z wersją 1
for (String author : List.of("Anna", "Olek")) {
    int changed = database.inTransaction(connection -> run(connection, "UPDATE artykuly SET tresc = ?, wersja = wersja + 1 WHERE id = 1 AND wersja = 1", "tekst " + author));
    System.out.println(author + ": " + (changed == 1 ? "zapisano" : "ktoś zmienił artykuł, odśwież stronę"));
}`) },
    23: { prompt: 'Uruchom 8 wątków po jednym zamówieniu na 2 sztuki. Sprawdź, że nie sprzedano za dużo.', hint: 'Każdy wątek ma własną transakcję.', solution: X(`Database database = createShop("z23");
int sold = 0;
try (var threads = Executors.newFixedThreadPool(8)) {
    List<Future<Boolean>> results = new ArrayList<>();
    for (int i = 0; i < 8; i++) results.add(threads.submit(() -> {
        try {
            database.inTransaction(connection -> placeOrder(connection, 1, 2));
            return true;
        } catch (OutOfStockException e) {
            return false;
        }
    }));
    for (Future<Boolean> result : results) if (result.get()) sold++;
}
System.out.println("udanych " + sold + "; " + state(database)); // 5 i sztuk 0`, B, [CON + 'Executors', CON + 'Future']) },
    24: { prompt: 'Zablokuj wiersz przez FOR UPDATE i zobacz, co dostanie druga transakcja.', hint: 'LOCK_TIMEOUT=300 w adresie.', solution: X(`Database database = createShop("z24");
try (Connection anna = database.open(); Connection olek = database.open()) {
    anna.setAutoCommit(false);
    olek.setAutoCommit(false);
    number(anna, "SELECT sztuk FROM towary WHERE id = 1 FOR UPDATE");
    try {
        number(olek, "SELECT sztuk FROM towary WHERE id = 1 FOR UPDATE");
    } catch (DataException e) {
        System.out.println("Olek czekał i nie dostał wiersza: " + ((SQLException) e.getCause()).getSQLState());
        olek.rollback();
    }
    anna.commit(); // blokada puszczona
    System.out.println("teraz Olek widzi " + number(olek, "SELECT sztuk FROM towary WHERE id = 1 FOR UPDATE"));
    olek.commit();
}`) },
    25: { prompt: 'Wywołaj zakleszczenie: dwa przelewy blokują te same wiersze w odwrotnej kolejności.', hint: 'CountDownLatch, żeby oba miały już pierwszy wiersz.', solution: X(`createShop("z25");
Database database = new Database("jdbc:h2:mem:z25;LOCK_TIMEOUT=5000");
CountDownLatch bothHaveFirst = new CountDownLatch(2);
try (var threads = Executors.newFixedThreadPool(2)) {
    List<Future<String>> results = new ArrayList<>();
    for (int[] order : new int[][]{{1, 2}, {2, 1}}) results.add(threads.submit(() -> {
        try {
            return database.inTransaction(connection -> {
                run(connection, "UPDATE towary SET sztuk = sztuk - 1 WHERE id = ?", order[0]);
                bothHaveFirst.countDown();
                try {
                    bothHaveFirst.await();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                run(connection, "UPDATE towary SET sztuk = sztuk + 1 WHERE id = ?", order[1]);
                return "zatwierdzony";
            });
        } catch (DataException e) {
            return "cofnięty, kod " + ((SQLException) e.getCause()).getSQLState();
        }
    }));
    List<String> texts = new ArrayList<>(List.of(results.get(0).get(), results.get(1).get()));
    texts.sort(null);
    System.out.println(texts); // jeden cofnięty z kodem 40001, drugi zatwierdzony
}
// lekarstwo: zawsze blokuj wiersze w tej samej kolejności, np. od mniejszego numeru`, B, [CON + 'Executors', CON + 'Future', CON + 'CountDownLatch']) },
    26: { prompt: 'Napisz powtarzanie całej transakcji tylko dla kodu 40001.', hint: 'Szukaj SQLException w przyczynach.', solution: X(`Database database = createShop("z26");
int[] attempts = {0};
int orderId = withRetry(3, () -> database.inTransaction(connection -> {
    int id = placeOrder(connection, 1, 2);
    if (++attempts[0] < 3) throw new DataException("konflikt", new SQLException("symulowany", "40001"));
    return id;
}));
System.out.println("udało się za " + attempts[0] + ". razem; " + state(database)); // tylko jedno zamówienie, sztuk 8
try {
    withRetry(3, () -> database.inTransaction(connection -> placeOrder(connection, 1, 999)));
} catch (OutOfStockException e) {
    System.out.println("bez powtórek: " + e.getMessage());
}`, B + `interface Action<T> {
    T run() throws SQLException;
}

static <T> T withRetry(int limit, Action<T> action) throws SQLException {
    for (int attempt = 1; ; attempt++) {
        try {
            return action.run(); // za każdym razem nowa transakcja i nowe odczyty
        } catch (DataException e) {
            boolean conflict = e.getCause() instanceof SQLException cause && "40001".equals(cause.getSQLState());
            if (!conflict || attempt == limit) throw e;
            LockSupport.parkNanos(ThreadLocalRandom.current().nextLong(10_000_000L * attempt)); // losowa przerwa
        }
    }
}

`, [CON + 'locks.LockSupport', CON + 'ThreadLocalRandom']) },
    27: { prompt: 'Sieć zerwała się podczas commit i nie wiesz, czy się udał. Powtórz bezpiecznie.', hint: 'Klucz prośby z UNIQUE.', solution: X(`Database database = createShop("z27");
try (Connection connection = database.open()) {
    run(connection, "ALTER TABLE zamowienia ADD COLUMN klucz VARCHAR(20) UNIQUE");
}
for (int attempt = 1; attempt <= 2; attempt++) { // pierwsza próba się zapisała, ale odpowiedź zginęła
    long id = database.inTransaction(connection -> {
        List<Integer> existing = query(connection, "SELECT id FROM zamowienia WHERE klucz = ?", row -> row.getInt(1), "abc");
        if (!existing.isEmpty()) return existing.getFirst();
        int orderId = placeOrder(connection, 1, 2);
        run(connection, "UPDATE zamowienia SET klucz = ? WHERE id = ?", "abc", orderId);
        return orderId;
    });
    System.out.println("próba " + attempt + ": zamówienie " + id);
}
System.out.println(state(database)); // jedno zamówienie, sztuk 8`) },
    28: { prompt: 'Zrób raport z dwóch zapytań, które mają widzieć ten sam stan, choć ktoś w międzyczasie dopisuje.', hint: 'TRANSACTION_REPEATABLE_READ.', solution: X(`Database database = createShop("z28");
for (int level : new int[]{Connection.TRANSACTION_READ_COMMITTED, Connection.TRANSACTION_REPEATABLE_READ}) {
    try (Connection report = database.open()) {
        report.setTransactionIsolation(level);
        report.setAutoCommit(false);
        long before = number(report, "SELECT COUNT(*) FROM zamowienia");
        database.inTransaction(connection -> placeOrder(connection, 1, 1)); // ktoś inny
        long after = number(report, "SELECT COUNT(*) FROM zamowienia");
        report.rollback(); // sam odczyt, nie ma czego zatwierdzać
        System.out.println((level == Connection.TRANSACTION_READ_COMMITTED ? "READ COMMITTED" : "REPEATABLE READ") + ": zgodne " + (before == after));
    }
}`) },
    29: { prompt: 'Zamów kilka towarów naraz. Bierz je w stałej kolejności numerów.', hint: 'TreeMap porządkuje klucze.', solution: X(`Database database = createShop("z29");
System.out.println(placeCart(database, Map.of(2, 1, 1, 4)) + "; " + state(database));
System.out.println(placeCart(database, Map.of(1, 1, 2, 500)) + "; " + state(database)); // bez zmian`, B + `static String placeCart(Database database, Map<Integer, Integer> cart) throws SQLException {
    try {
        return "zamówienie " + database.inTransaction(connection -> {
            int orderId = insertKey(connection, "INSERT INTO zamowienia (opis) VALUES ('koszyk')");
            for (var line : new TreeMap<>(cart).entrySet()) { // stała kolejność zmniejsza ryzyko zakleszczeń
                run(connection, "INSERT INTO pozycje VALUES (?, ?, ?)", orderId, line.getKey(), line.getValue());
                if (run(connection, "UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?", line.getValue(), line.getKey(), line.getValue()) == 0)
                    throw new OutOfStockException(line.getKey());
            }
            return orderId;
        });
    } catch (OutOfStockException e) {
        return "odmowa: " + e.getMessage();
    }
}

`) },
    30: { prompt: 'Złóż usługę: reguły przed transakcją, zamówienie, dziennik prób, wiadomość po commit, 12 klientów naraz i kontrola końcowa.', hint: 'Połącz zadania 12, 13, 18 i 23.', solution: X(`Database database = createShop("z30");
try (Connection connection = database.open()) {
    run(connection, "CREATE TABLE dziennik (opis VARCHAR(60))");
}
Queue<String> mails = new ConcurrentLinkedQueue<>();
OrderService service = new OrderService(database, mails::add);
try (var threads = Executors.newFixedThreadPool(6)) {
    List<Future<Boolean>> results = new ArrayList<>();
    for (int i = 0; i < 12; i++) {
        int quantity = i % 4; // 0, 1, 2, 3
        results.add(threads.submit(() -> service.place(1, quantity)));
    }
    for (Future<Boolean> result : results) result.get();
}
try (Connection connection = database.open()) {
    long orders = number(connection, "SELECT COUNT(*) FROM zamowienia");
    long sold = number(connection, "SELECT COALESCE(SUM(sztuk), 0) FROM pozycje"), left = number(connection, "SELECT sztuk FROM towary WHERE id = 1");
    long rejected = number(connection, "SELECT COUNT(*) FROM dziennik");
    System.out.println("sprzedane + zostało = 10: " + (sold + left == 10));
    System.out.println("wiadomości tyle co zamówień: " + (mails.size() == orders) + ", razem prób z bazą 9: " + (orders + rejected == 9));
}`, B + `record OrderService(Database database, Consumer<String> notifier) {
    boolean place(int productId, int quantity) throws SQLException {
        if (quantity < 1) return false; // bez bazy
        int orderId;
        try {
            orderId = database.inTransaction(connection -> placeOrder(connection, productId, quantity));
        } catch (OutOfStockException e) {
            database.inTransaction(connection -> run(connection, "INSERT INTO dziennik VALUES (?)", e.getMessage())); // osobna transakcja
            return false;
        }
        notifier.accept("zamówienie " + orderId); // dopiero po commit
        return true;
    }
}

`, ['java.util.Queue', 'java.util.function.Consumer', CON + 'ConcurrentLinkedQueue', CON + 'Executors', CON + 'Future']) },
  },
  quiz: {
    1: Q('B', 'Która warstwa powinna wyznaczać początek i koniec transakcji?', ['DAO, bo to ono wykonuje polecenia SQL i zna wszystkie tabele', 'Usługa, bo wie, które kroki należą do jednego zadania', 'Kontroler, bo pierwszy dostaje prośbę klienta', 'Baza, bo sama rozpoznaje koniec zadania'], 'Commit w DAO zatwierdziłby połowę zamówienia, zanim inne DAO skończą.'),
    2: J('C', 'Dwa zapisy, potem rollback. Co wypisze:', ['2', '1', '0', 'Błąd'], 'Oba były w jednej transakcji, więc oba zniknęły.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
s.executeUpdate("INSERT INTO zamowienia VALUES (2)");
connection.rollback();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    3: J('A', 'Zapomniano o setAutoCommit(false). Co wypisze po rollback?', ['1', '0', 'Błąd kompilacji', 'null'], 'Zapis zatwierdził się od razu, więc nie było czego cofać. H2 pomija taki rollback po cichu, a PostgreSQL zgłosi wyjątek.', `Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
connection.rollback();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    4: J('D', 'W środku transakcji ktoś włączył autocommit, a potem zrobił rollback. Co wypisze:', ['0', 'null', 'Błąd', '1'], 'Zmiana autocommit w trakcie transakcji zatwierdza ją. Najpierw commit lub rollback, dopiero potem przywróć ustawienie.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
connection.setAutoCommit(true);
connection.rollback();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    5: J('B', 'Wyjątek złapany w środku, potem commit. Ile zamówień zostanie?', ['0', '1', '2', 'Błąd'], 'Pierwszy zapis się udał i został zatwierdzony. Transakcja nie wie o pominiętym wyjątku. PostgreSQL po błędzie i tak odmówi dalszej pracy i cofnie całość.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
try {
    s.executeUpdate("INSERT INTO nie_ma VALUES (1)");
} catch (SQLException e) {
    // nic
}
connection.commit();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    6: J('C', 'Oboje odczytali 100, potem Anna zapisała 70, a Olek 80. Jakie jest saldo?', ['50', '70', '80', '100'], 'Olek liczył od starej wartości i nadpisał zmianę Anny. To zgubiona zmiana (lost update).', two('q6', `ResultSet a = first.createStatement().executeQuery("SELECT saldo FROM konta");
a.next();
ResultSet b = second.createStatement().executeQuery("SELECT saldo FROM konta");
b.next();
int anna = a.getInt(1) - 30, olek = b.getInt(1) - 20;
first.createStatement().executeUpdate("UPDATE konta SET saldo = " + anna);
second.createStatement().executeUpdate("UPDATE konta SET saldo = " + olek);
ResultSet row = first.createStatement().executeQuery("SELECT saldo FROM konta");
row.next();
System.out.println(row.getInt(1));`)),
    7: J('A', 'To samo, ale odejmuje baza. Jakie jest saldo?', ['50', '70', '80', '100'], 'saldo = saldo - 20 liczy od aktualnej wartości. Zmiana Anny zostaje.', two('q7', `first.createStatement().executeUpdate("UPDATE konta SET saldo = saldo - 30");
second.createStatement().executeUpdate("UPDATE konta SET saldo = saldo - 20");
ResultSet row = first.createStatement().executeQuery("SELECT saldo FROM konta");
row.next();
System.out.println(row.getInt(1));`)),
    8: J('D', 'Zapis z numerem wersji. Drugi zapis też ma wersję 1. Co wypisze:', ['1 1', '0 1', '0 0', '1 0'], 'Pierwszy zmienił wersję na 2, więc drugi nic nie znalazł. Zero oznacza konflikt, o którym trzeba powiedzieć.', `Statement s = connection.createStatement();
String sql = "UPDATE artykuly SET wersja = wersja + 1 WHERE id = 1 AND wersja = 1";
System.out.println(s.executeUpdate(sql) + " " + s.executeUpdate(sql));`, [tab('artykuly', 'id INT, wersja INT', [[1, 1]])]),
    9: J('B', 'Savepoint po pierwszym zapisie. Ile wierszy zostanie po commit?', ['0', '1', '2', 'Błąd'], 'rollback(savepoint) cofa tylko to, co było po nim. Pierwszy wiersz zostaje i zatwierdza go commit.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
Savepoint point = connection.setSavepoint();
s.executeUpdate("INSERT INTO zamowienia VALUES (2)");
connection.rollback(point);
connection.commit();
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    10: J('C', 'Dziennik zapisano innym połączeniem, a główną transakcję cofnięto. Ile wpisów w dzienniku?', ['0', '2', '1', 'Błąd'], 'Osobne połączenie to osobna transakcja. Dla dziennika prób o to właśnie chodzi.', `Connection main = DriverManager.getConnection("jdbc:h2:mem:q10");
Connection log = DriverManager.getConnection("jdbc:h2:mem:q10");
main.createStatement().execute("CREATE TABLE dziennik (opis VARCHAR(20))");
main.setAutoCommit(false);
log.createStatement().executeUpdate("INSERT INTO dziennik VALUES ('próba')");
main.rollback();
ResultSet row = log.createStatement().executeQuery("SELECT COUNT(*) FROM dziennik");
row.next();
System.out.println(row.getInt(1));`),
    11: J('A', 'Numer zamówienia po rollback. Jaki numer dostanie następne?', ['2', '1', '0', 'Błąd'], 'Licznik numerów nie cofa się razem z transakcją. Dziury w numerach są normalne, więc nie używaj ich jako numerów faktur.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia (opis) VALUES ('a')");
connection.rollback();
s.executeUpdate("INSERT INTO zamowienia (opis) VALUES ('b')");
ResultSet row = s.executeQuery("SELECT id FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT GENERATED ALWAYS AS IDENTITY, opis VARCHAR(10)', [])]),
    12: J('D', 'Własna zmiana przed commit. Co widzi to samo połączenie?', ['0', 'null', 'Błąd', '1'], 'Własne zmiany widać od razu, także przed zatwierdzeniem. Inni zobaczą je dopiero po commit.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));
connection.rollback();`, [tab('zamowienia', 'id INT', [])]),
    13: Q('B', 'Jedno z trzech DAO otworzyło własne połączenie. Po rollback w usłudze:', ['cofną się wszystkie trzy zapisy, bo metoda jest jedna', 'zapis tego jednego DAO zostanie w bazie', 'baza zatrzyma się do ręcznej naprawy', 'pozostałe dwa zostaną mimo wszystko zatwierdzone'], 'Usługa cofa tylko swoje połączenie. O tym błędzie jest cała następna lekcja.'),
    14: Q('D', 'Po co jedna metoda inTransaction zamiast setAutoCommit, commit i rollback w każdej metodzie?', ['Żeby transakcje były szybsze', 'Żeby baza ustawiała transakcje w jednej kolejce, jedna po drugiej', 'Żeby nie trzeba było obsługiwać wyjątków', 'Żeby nikt nie zapomniał o rollback w jednej z kopii'], 'Trudny kod jest napisany i sprawdzony raz. Reszta podaje tylko, co ma się wykonać.'),
    15: Q('A', 'Lambda w transakcji oddała false z powodu braku towaru. Co zrobi inTransaction?', ['Zatwierdzi to, co już zapisano', 'Cofnie, bo false oznacza błąd', 'Powtórzy lambdę jeszcze raz', 'Rzuci wyjątek z tekstem false'], 'O cofnięciu decyduje wyjątek. Rzuć własny, np. OutOfStockException, i złap go na zewnątrz.'),
    16: Q('C', 'Gdzie złapać OutOfStockException, żeby oddać klientowi odmowę?', ['W DAO, zaraz przy UPDATE, i od razu oddać tam false', 'W lambdzie, przed commit', 'Poza inTransaction, gdy rollback już się wykonał', 'Nigdzie, program ma się zatrzymać'], 'Wtedy baza jest czysta, a odpowiedź zgodna z prawdą.'),
    17: Q('B', 'Wysłanie e-maila w środku transakcji. Co zrobi rollback?', ['Cofnie też e-mail', 'Cofnie zapis, a e-mail już poszedł', 'Wyśle przeprosiny', 'Nie zadziała, dopóki klient nie odczyta e-maila'], 'Rollback działa tylko w bazie. Skutki na zewnątrz rób po commit.'),
    18: Q('D', 'Usługa płatności odpowiada 5 sekund, a wołasz ją w transakcji. Kto na tym traci?', ['Nikt, bo transakcja jest wtedy uśpiona i niczego nie blokuje', 'Tylko klient, który płaci', 'Tylko serwer płatności', 'Inni klienci: czekają na zablokowany towar i wolne połączenie'], 'Zapisz stan „czeka na płatność”, zatwierdź i dopiero wołaj obcy serwer.'),
    19: Q('A', 'Baza zgłosiła 40001. Co powtórzyć?', ['Całą transakcję od pierwszego odczytu', 'Samo commit', 'Tylko ostatni UPDATE', 'Nic, bo ten kod oznacza złe hasło do bazy'], 'Dane mogły się zmienić, więc stare odczyty są nieważne. Ustal limit prób i losową przerwę.'),
    20: Q('C', 'Których błędów nie warto powtarzać?', ['Zakleszczenia', 'Konfliktu transakcji 40001', 'Naruszenia UNIQUE i braku towaru', 'Chwilowego zerwania połączenia przed pierwszym zapisem'], 'Ta sama prośba da ten sam wynik. Powiedz klientowi, co poprawić.'),
    21: Q('B', 'Skąd bierze się zakleszczenie dwóch przelewów?', ['Z braku pieniędzy na obu kontach', 'Każdy trzyma wiersz, na który czeka drugi', 'Z dwóch commit wykonanych w jednej sekundzie', 'Ze zbyt krótkich nazw tabel'], 'Baza wykrywa koło i cofa jedną z transakcji. Ta druga może wtedy dokończyć.'),
    22: Q('D', 'Jak zmniejszyć ryzyko zakleszczeń przy przelewach?', ['Zwiększyć pulę połączeń', 'Wyłączyć transakcje', 'Robić przelewy tylko nocą', 'Blokować konta zawsze od mniejszego numeru'], 'Gdy wszyscy idą tą samą drogą, koło nie powstanie. Obsługę 40001 i tak zostaw.'),
    23: Q('A', 'Edycja artykułu trwa 20 minut. Jak chronić przed nadpisaniem cudzej zmiany?', ['Numerem wersji sprawdzanym przy zapisie', 'Transakcją otwartą przez 20 minut', 'Blokadą całej tabeli na czas edycji', 'Prośbą, by pisać szybciej'], 'Otwarta transakcja trzymałaby połączenie i blokadę, a ktoś może pójść na obiad.'),
    24: Q('C', 'Kiedy lepszy jest SELECT … FOR UPDATE niż numer wersji?', ['Gdy ktoś edytuje formularz przez godzinę', 'Gdy tabela jest tylko do odczytu', 'Gdy konflikty są częste, a praca trwa ułamek sekundy', 'Zawsze, bo blokady są za darmo'], 'Przy częstych konfliktach wersja powodowałaby wiele powtórek. Blokada ustawia chętnych w kolejce.'),
    25: Q('B', 'Spring: metoda @Transactional rzuca IOException. Co się stanie domyślnie?', ['Rollback, jak przy każdym wyjątku', 'Commit, bo to wyjątek sprawdzany', 'Metoda wykona się jeszcze raz', 'Program się zatrzyma'], 'Domyślnie cofają RuntimeException i Error. Dodaj rollbackFor = Exception.class albo użyj wyjątku niesprawdzanego.'),
    26: Q('D', 'Spring: metoda bez adnotacji woła this.save() z @Transactional w tej samej klasie. Co z transakcją?', ['Powstanie jak zwykle, bo liczy się sama adnotacja przy metodzie', 'Powstaną dwie', 'Spring zgłosi błąd przy starcie', 'Nie powstanie, bo wywołanie omija pośrednika Springa'], 'Adnotację obsługuje obiekt stojący przed usługą. this. go omija. Oznacz metodę zewnętrzną albo wydziel klasę.'),
    27: Q('A', '@Transactional na metodzie private. Co z tego będzie?', ['Zwykle nic: pośrednik jej nie widzi', 'Metoda dostanie transakcję, której inni nie zobaczą', 'Podwójna ochrona danych', 'Szybszy commit'], 'Umieść adnotację na publicznej metodzie usługi, wołanej z innej klasy.'),
    28: Q('C', 'Usługa A w transakcji woła usługę B, obie mają @Transactional. Ile transakcji domyślnie?', ['Dwie niezależne', 'Żadnej', 'Jedna wspólna', 'Tyle, ile jest zapytań'], 'Domyślne REQUIRED dołącza do istniejącej. Błąd w B cofnie też A.'),
    29: Q('B', 'Dziennik prób ma zostać mimo rollback. Jakie ustawienie w Springu?', ['readOnly = true', 'Propagation.REQUIRES_NEW', 'timeout = 0', 'rollbackFor = Error.class'], 'Tworzy osobną transakcję na drugim połączeniu. Pamiętaj o wielkości puli.'),
    30: Q('D', 'Spring: w środku złapałeś wyjątek z usługi B i poszedłeś dalej. Na końcu widzisz UnexpectedRollbackException. Dlaczego?', ['Baza zgubiła połączenie', 'Metoda trwała za długo i baza zerwała transakcję po limicie czasu', 'Zabrakło pamięci', 'B oznaczyła wspólną transakcję do cofnięcia'], 'Złapanie nie usuwa oznaczenia. Jeśli B ma być niezależna, daj jej osobną transakcję.'),
    31: Q('A', 'Import 10 000 zamówień z pliku w jednej transakcji. Ostatnie jest złe. Co się stanie?', ['Cofną się wszystkie i praca przepadnie', 'Zapisze się 9999, a złe zostanie pominięte', 'Baza pominie złe', 'Zapisze się połowa'], 'Niezależne zamówienia zatwierdzaj osobno lub w porcjach, a błędne odkładaj na listę.'),
    32: Q('C', 'Porcje po 500 wierszy. Program padł w połowie. Co musi umieć?', ['Zaczynać zawsze od początku pliku, bez sprawdzania', 'Usunąć całą tabelę', 'Wiedzieć, które porcje już zapisano', 'Zgadnąć po dacie pliku'], 'Zapisuj postęp w tej samej transakcji co porcję albo używaj klucza, który odrzuci powtórki.'),
    33: Q('B', 'commit() rzucił wyjątek sieci. Czy dane są zapisane?', ['Na pewno nie', 'Nie wiadomo, trzeba sprawdzić', 'Na pewno tak', 'Zapisały się w połowie'], 'Baza mogła zatwierdzić, a zginęła tylko odpowiedź. Klucz prośby z UNIQUE pozwala bezpiecznie powtórzyć.'),
    34: Q('D', 'Która para kroków powinna być w jednej transakcji?', ['Zapis zamówienia i wysłanie e-maila', 'Dwa zamówienia dwóch różnych klientów sklepu', 'Logowanie i zmiana koloru strony', 'Pobranie z jednego konta i wpłata na drugie'], 'Pieniądze nie mogą zniknąć po drodze. Pozostałe pary są od siebie niezależne lub wychodzą poza bazę.'),
    35: Q('A', 'Transakcja obejmuje też wczytanie dużego pliku z dysku. Co poprawić?', ['Wczytać plik wcześniej, a w transakcji tylko zapisać', 'Wczytać plik dwa razy', 'Zwiększyć limit czasu transakcji do godziny, żeby zdążyła', 'Podzielić plik na znaki'], 'W transakcji zostaw to, co dotyczy bazy.'),
    36: Q('C', 'Same SELECT w raporcie. Czy transakcja coś daje?', ['Nie, SELECT nie działa w transakcji', 'Tak, przyspiesza każde zapytanie', 'Tak, przy REPEATABLE READ wszystkie widzą ten sam stan', 'Nie, bo przy samym odczycie nie ma czego cofnąć ani zatwierdzić'], 'Inaczej lista i suma pod nią mogą się nie zgadzać, bo ktoś dopisał wiersz pomiędzy.'),
    37: Q('B', 'READ COMMITTED: dwa razy ten sam SELECT w jednej transakcji. Czy wynik będzie taki sam?', ['Tak, zawsze', 'Niekoniecznie, ktoś mógł zatwierdzić zmianę pomiędzy', 'Nie, drugi jest zawsze pusty', 'Tak, bo pierwszy SELECT blokuje całą tabelę do końca transakcji'], 'To domyślny poziom w PostgreSQL. Każde zapytanie widzi stan ze swojego początku.'),
    38: Q('D', 'Dlaczego rollback trzeba wołać przed setAutoCommit(true)?', ['Bo po setAutoCommit(true) połączenie jest już zamknięte', 'Bo setAutoCommit usuwa tabelę', 'Bo rollback działa tylko raz dziennie', 'Bo przełączenie zatwierdzi niedokończone zmiany'], 'Tak mówi dokumentacja JDBC. W finally jest wtedy już po commit albo rollback.'),
    39: Q('A', 'rollback() w bloku catch też rzucił wyjątek. Który pokazać?', ['Pierwszy, a drugi dołączyć przez addSuppressed', 'Tylko drugi, bo jest nowszy', 'Żaden', 'Ten z dłuższym opisem'], 'Drugi zwykle mówi tylko „połączenie zamknięte”. Prawdziwa przyczyna jest w pierwszym.'),
    40: Q('C', 'Po rollback rzucasz wyjątek dalej. Co by było bez throw e?', ['Transakcja wykona się ponownie', 'Zmiany wrócą', 'Wołający uzna, że wszystko się udało', 'Kompilator sam dopisze throw'], 'Klient zobaczy „dziękujemy za zakup”, a zamówienia nie ma.'),
    41: Q('B', 'Sprawdzenie „ilość większa od zera”. Przed transakcją czy w środku?', ['W środku, bo wszystkie reguły mają być w transakcji', 'Przed, bo nie potrzebuje bazy', 'Po commit', 'W obu miejscach po trzy razy'], 'Zła prośba nie zajmie wtedy połączenia.'),
    42: Q('D', 'Sprawdzenie stanu magazynu zrobiono przed transakcją. Czy wystarczy?', ['Tak, stan nie zmienia się tak szybko', 'Tak, jeśli sklep jest mały', 'Tak, bo SELECT rezerwuje towar dla tego klienta do końca zakupu', 'Nie, ktoś może kupić pomiędzy; warunek musi być w UPDATE'], 'Wcześniejsze sprawdzenie służy tylko do szybkiej, miłej odpowiedzi.'),
    43: Q('A', 'Jak rozpoznać w kodzie DAO działające w cudzej transakcji?', ['Dostaje Connection i nie woła commit ani close', 'Ma w nazwie słowo Tx i samo zamyka połączenie po zapisie', 'Oddaje zawsze true', 'Tworzy własną pulę'], 'Kto otworzył i zaczął, ten kończy i zamyka.'),
    44: Q('C', 'DAO ma w środku connection.commit(). Co się stanie w większej transakcji usługi?', ['Nic, drugi commit jest pomijany', 'Baza odmówi commit z DAO', 'Wcześniejsze kroki zostaną zatwierdzone za wcześnie', 'Usługa automatycznie poczeka'], 'Późniejszy rollback cofnie już tylko to, co było po tym commit.'),
    45: Q('B', 'CREATE TABLE w środku transakcji. Dlaczego trzeba uważać?', ['Bo tworzy tabelę dwa razy', 'Bo w części baz, np. MySQL, zatwierdza transakcję', 'Bo działa tylko nocą', 'Bo blokuje klawiaturę'], 'H2 i Oracle też zatwierdzają przy takich poleceniach. PostgreSQL potrafi je cofnąć.'),
    46: Q('D', 'Co oznacza SQLState 25P02 w PostgreSQL: „current transaction is aborted”?', ['Hasło wygasło', 'Tabela jest pusta', 'Baza ma za dużo otwartych połączeń i odrzuca następne polecenia', 'Wcześniejsze polecenie zawiodło i trzeba zrobić rollback'], 'PostgreSQL po błędzie odrzuca kolejne polecenia w tej transakcji. Szukaj pierwszego błędu, a nie tego.'),
    47: Q('A', 'Chcesz w PostgreSQL złapać 23505 i pracować dalej w tej samej transakcji. Co jest potrzebne?', ['Savepoint przed ryzykownym poleceniem', 'Drugi commit', 'Thread.sleep', 'Większa tabela'], 'Po rollback do savepoint transakcja znów działa. Prostsze bywa INSERT … ON CONFLICT DO NOTHING.'),
    48: Q('C', 'Rekrutacja: „gdzie postawisz @Transactional?”', ['Na każdej klasie projektu, żeby niczego nie pominąć przez przypadek', 'Na encjach i rekordach', 'Na publicznej metodzie usługi, która wykonuje całe zadanie', 'Na metodzie main'], 'Dodaj: krótko, bez wywołań sieciowych w środku, z uwagą na wyjątki sprawdzane i self-invocation.'),
    49: Q('B', 'Czy transakcja sama zapobiega zgubionej zmianie (odczyt, liczenie w Javie, zapis)?', ['Tak, po to jest', 'Nie, na READ COMMITTED nadal się zdarza', 'Tak, jeśli zapis jest krótki', 'Nie, bo transakcje dotyczą tylko DELETE'], 'Potrzebny jest UPDATE liczący w bazie, wersja, blokada albo wyższa izolacja z powtórką.'),
    50: Q('D', 'Najprostsza ochrona licznika odwiedzin przed zgubioną zmianą?', ['Numer wersji i trzy powtórki', 'Blokada całej tabeli na czas każdej odsłony', 'Odczyt dwa razy dla pewności', 'UPDATE … SET licznik = licznik + 1'], 'Jedno polecenie bez odczytu w Javie. Baza ustawi równoczesne zmiany po kolei.'),
    51: Q('A', 'Dwie transakcje robią UPDATE tego samego wiersza. Co z drugą?', ['Czeka, aż pierwsza się skończy', 'Od razu nadpisuje pierwszą', 'Dostaje pustą odpowiedź', 'Zmienia inny wiersz'], 'Dlatego długa pierwsza transakcja zatrzymuje innych. Po limicie czasu druga dostanie wyjątek.'),
    52: Q('C', 'Blokada wiersza: kiedy znika?', ['Po zakończeniu polecenia UPDATE', 'Po minucie', 'Po commit lub rollback', 'Po zamknięciu przeglądarki'], 'Dlatego gorące wiersze, np. stan popularnego towaru, zmieniaj na końcu transakcji.'),
    53: Q('B', 'Metoda usługi: zapis zamówienia, a potem 200 wierszy raportu w tej samej transakcji. Lepiej?', ['Zostawić, jedna transakcja jest zawsze najlepsza', 'Zatwierdzić zamówienie, raport policzyć osobno', 'Najpierw raport, potem brak commit', 'Zrobić 200 savepointów'], 'Błąd raportu cofnąłby zakup, a towar byłby dłużej zablokowany.'),
    54: Q('D', 'Test usługi: jak sprawdzić, że rollback naprawdę działa?', ['Sprawdzić, że w kodzie metody jest wywołanie rollback w bloku catch', 'Zmierzyć czas metody', 'Zobaczyć, czy log jest pusty', 'Wywołać błąd w ostatnim kroku i porównać stan wszystkich tabel'], 'Stan czytaj osobnym połączeniem, żeby widzieć tylko zatwierdzone dane.'),
    55: Q('A', 'Test sprawdza stan tym samym połączeniem przed commit. Dlaczego może oszukać?', ['Widzi własne niezatwierdzone zmiany', 'Połączenie zwraca losowe dane', 'SELECT zatwierdza transakcję', 'Test nie może używać transakcji'], 'Usługa mogła zapomnieć o commit, a test i tak przejdzie.'),
    56: Q('C', 'Test w Springu z @Transactional cofa się na końcu. Czego może nie wykryć?', ['Literówki w nazwie klasy', 'Braku pliku testu', 'Błędów, które wychodzą dopiero przy commit', 'Złej wersji Javy'], 'Np. ograniczeń sprawdzanych na końcu transakcji albo zdarzeń po commit.'),
    57: Q('B', 'Po co transakcji limit czasu?', ['Żeby pracowała szybciej, gdy zbliża się koniec czasu', 'Żeby zawieszona praca nie trzymała blokad bez końca', 'Żeby baza zapisała ją dwa razy', 'Żeby klient widział zegar'], 'W Springu @Transactional(timeout = 5), w bazie np. lock_timeout i statement_timeout.'),
    58: Q('D', 'Usługa zapisuje w bazie i w pliku na dysku. Co z „wszystko albo nic”?', ['Rollback usunie też plik, jeśli powstał w transakcji', 'Plik należy do transakcji JDBC', 'System operacyjny zadba o oba', 'Trzeba samodzielnie posprzątać plik po błędzie'], 'Zapisz plik najpierw pod nazwą tymczasową, a po commit zmień nazwę. Osierocone pliki usuwaj okresowo.'),
    59: Q('A', 'Dwie bazy, jedna operacja. Najprostszy bezpieczny sposób?', ['Zapis w pierwszej razem z zadaniem do wykonania, a druga aktualizowana potem', 'Dwa commit jeden zaraz po drugim, najpierw w ważniejszej bazie', 'Jedno połączenie do obu baz', 'Rollback obu po commit'], 'To wzorzec outbox. Między dwoma commit może paść program i dane się rozjadą.'),
    60: Q('C', 'Saga: co robi, gdy trzeci krok w innym systemie się nie uda?', ['Cofa obie bazy do kopii zapasowej z poprzedniego dnia', 'Wyłącza wszystkie systemy', 'Wykonuje kroki odwrotne, np. zwraca pieniądze', 'Czeka, aż ktoś zadzwoni'], 'Zatwierdzonych zmian nie da się cofnąć przez rollback, więc naprawia się je nową operacją.'),
    61: Q('B', 'Anulowanie: DELETE zamówienia przed DELETE pozycji, w tabelach z kluczem obcym. Co się stanie?', ['Pozycje znikną same w każdej bazie', 'Błąd klucza obcego, jeśli nie ma ON DELETE CASCADE', 'Zamówienie zostanie ukryte', 'Baza zmieni kolejność poleceń'], 'Usuwaj najpierw dzieci. W transakcji taki błąd cofnie też wcześniejsze kroki.'),
    62: Q('D', 'Anulowanie wykonano dwa razy i stan magazynu urósł podwójnie. Jak zapobiec?', ['Wykonywać anulowanie tylko rano, gdy jest mały ruch', 'Dodać Thread.sleep', 'Usunąć przycisk po tygodniu', 'Oddać sztuki tylko, gdy zmiana statusu objęła 1 wiersz'], 'UPDATE … WHERE id = ? AND status = \'NOWE\' uda się tylko raz.'),
    63: Q('A', 'Dlaczego numery zamówień mają dziury?', ['Cofnięte transakcje zużywają numery', 'Baza kasuje co dziesiąte zamówienie', 'Java pomija liczby pierwsze', 'Klienci wybierają numery'], 'Licznik nie czeka na inne transakcje, więc jest szybki. Faktury bez dziur wymagają osobnego licznika w tabeli.'),
    64: Q('C', 'Praca w transakcji uruchamia nowy wątek, który zapisuje do bazy. Co z tym zapisem?', ['Dołączy do transakcji', 'Wykona się pierwszy', 'Będzie poza nią, na innym połączeniu', 'Java na to nie pozwoli'], 'W Springu połączenie jest przypięte do wątku. Dzielenie jednego połączenia między wątki też jest złym pomysłem.'),
    65: Q('B', 'CompletableFuture w środku @Transactional. Usługa kończy się przed nim. Co grozi?', ['Transakcja poczeka na wątek', 'Wątek może nie zobaczyć jeszcze niezatwierdzonych danych', 'Dane zapiszą się podwójnie', 'Nic, wątki dzielą transakcję'], 'Uruchom pracę w tle dopiero po commit, np. przez @TransactionalEventListener.'),
    66: Q('D', 'Kod: commit() przed ostatnim zapisem, „żeby było szybciej”. Co jest źle?', ['commit można wołać tylko raz dziennie', 'Ostatni zapis w ogóle nie zadziała, bo połączenie jest po commit', 'Zysk jest za mały', 'Ostatni krok może się nie udać i zostanie połowa zadania'], 'Commit dawaj dopiero po wszystkich krokach.'),
    67: Q('A', 'Co oddaje inTransaction(connection -> placeOrder(…))?', ['Wynik lambdy, gdy commit się udał', 'Zawsze true', 'Otwarte połączenie', 'Liczbę zapytań'], 'Jeśli commit zawiedzie, dostaniesz wyjątek, a nie numer zamówienia, którego nie ma.'),
    68: Q('C', 'Lambda oddaje strumień wierszy czytany leniwie. Co zobaczy wołający?', ['Wszystkie wiersze', 'Wiersze w innej kolejności', 'Błąd, bo połączenie jest już zamknięte', 'Pierwszy wiersz'], 'Zbierz wyniki do listy, zanim lambda się skończy.'),
    69: Q('B', 'Pula 10 i metoda REQUIRES_NEW w środku transakcji. Ile połączeń zajmuje jedna prośba?', ['Pół', 'Dwa', 'Dziesięć', 'Zero'], 'Zewnętrzna transakcja czeka z otwartym połączeniem. Przy 10 prośbach naraz mogą wszystkie utknąć.'),
    70: Q('D', 'if (stock < quantity) return; w środku transakcji po zapisie zamówienia. Co zostanie w bazie?', ['Nic, return cofa', 'Sam stan magazynu', 'Pozycje bez zamówienia', 'Zapisane wcześniej zamówienie'], 'return to zwykły koniec, więc nastąpi commit. Sprawdź przed zapisem albo rzuć wyjątek.'),
    71: Q('A', 'Dobra kolejność kroków w transakcji zamówienia dla popularnego towaru?', ['Zapis zamówienia i pozycji, a stan towaru na końcu', 'Najpierw stan towaru, potem długie przygotowanie pozycji', 'Commit, a potem stan towaru', 'Kolejność nie ma wpływu na innych'], 'Wiersz popularnego towaru jest wtedy zablokowany najkrócej. Ceną jest później wykryty brak sztuk.'),
    72: Q('C', 'Powtórka transakcji dodała dwa wpisy na listę w pamięci programu. Dlaczego?', ['Baza zwróciła listę dwa razy', 'Lista ma limit', 'rollback nie cofa zmian w obiektach Javy', 'Lista była pusta'], 'Zmienne ustawiaj w środku od nowa przy każdej próbie albo dopiero po sukcesie.'),
    73: Q('B', 'Ile razy powtarzać transakcję po 40001?', ['Bez końca, w końcu się uda', 'Kilka razy, z losową przerwą, a potem błąd', 'Tysiąc razy bez przerwy', 'Dokładnie zero'], 'Losowa przerwa sprawia, że dwie transakcje nie zderzą się znowu w tej samej chwili.'),
    74: Q('D', 'SERIALIZABLE w PostgreSQL dla całego sklepu. Na co się przygotować?', ['Na brak możliwości zapisu', 'Na usunięcie indeksów', 'Na to, że wszystkie zapytania pójdą w jednej kolejce i nigdy nie zawiodą', 'Na częstsze błędy 40001 i konieczność powtórek'], 'To najmocniejsza ochrona, ale program musi umieć powtarzać.'),
    75: Q('A', 'Usługa ma metodę z trzema zapisami bez transakcji. Jak znaleźć takie miejsca?', ['Szukać metod z kilkoma wywołaniami zapisu i bez inTransaction', 'Policzyć tabele w bazie i porównać z liczbą klas DAO', 'Uruchomić program i czekać', 'Sprawdzić wielkość plików'], 'W testach dodaj awarię między krokami i sprawdź, co zostało.'),
    76: Q('C', 'Jeden INSERT w usłudze. Czy potrzebna jest osobna transakcja?', ['Tak, bez niej INSERT nie działa', 'Tak, zawsze dwie', 'Nie, pojedyncze polecenie samo jest całością', 'Nie, INSERT nie używa transakcji'], 'Autocommit robi z niego małą transakcję. Zmieni się to, gdy dodasz drugi krok.'),
    77: Q('B', 'Zapis 1000 wierszy z autocommit i w jednej transakcji. Co zwykle jest szybsze?', ['Z autocommit, bo nie trzeba czekać na commit', 'W jednej transakcji, bo zapis na dysk potwierdza się raz', 'Tyle samo', 'Zależy od koloru konsoli'], 'Każdy commit czeka na dysk. Dodaj też wsadowe wykonywanie (addBatch).'),
    78: Q('D', 'Wyjątek Error, np. OutOfMemoryError, w lambdzie, a catch łapie tylko SQLException i RuntimeException. Co z połączeniem z puli?', ['Zostanie zatwierdzone', 'Pula się wyłączy', 'Zapis powtórzy się sam na innym połączeniu, gdy pamięć się zwolni', 'close() je odda, a HikariCP cofnie niezakończoną transakcję'], 'Przy zwykłym połączeniu wynik zależy od sterownika. Pewniej dopisać Error do catch.'),
    79: Q('A', 'Zamówienie i punkty lojalnościowe. Brak punktów nie powinien blokować zakupu. Co wybrać?', ['Punkty w osobnym kroku po commit, z możliwością powtórki', 'Wszystko w jednej transakcji i odmowa zakupu', 'Punkty przed zamówieniem, bez sprawdzania', 'Usunąć program lojalnościowy'], 'Zapytaj sklep, które kroki są konieczne. To decyzja biznesowa, a nie techniczna.'),
    80: Q('C', 'Która informacja w logu najlepiej pomoże przy konflikcie transakcji?', ['Pełna lista klientów', 'Hasło do bazy', 'Nazwa operacji, kod błędu i numer próby', 'Kolor ekranu'], 'Rosnąca liczba powtórek pokaże gorące miejsce, zanim klienci zaczną narzekać.'),
    81: Q('B', 'Klient widzi „błąd”, a zamówienie jest w bazie. Jak to możliwe?', ['Baza zapisuje losowo', 'Po commit zawiódł dalszy krok, np. e-mail', 'Klient źle przeczytał', 'rollback zapisuje dane'], 'Błędy po commit obsłuż osobno i nie mów, że zakup się nie udał.'),
    82: Q('D', 'synchronized na metodzie placeOrder zamiast warunku w UPDATE. Czemu to za mało?', ['synchronized jest zakazane razem z JDBC i zgłosi błąd', 'Metoda będzie działać dwa razy', 'Baza zignoruje zapisy', 'Druga kopia programu nie zna tej blokady'], 'Wspólnym miejscem dla wszystkich kopii jest baza, więc tam sprawdzaj warunek.'),
    83: Q('A', 'Transakcja tylko czyta. commit czy rollback na końcu?', ['Oba są w porządku, ważne, żeby ją zakończyć', 'Tylko commit, inaczej dane znikną', 'Żadne, zostawić otwartą', 'Najpierw commit, potem rollback'], 'Otwarta transakcja, nawet z samym SELECT, przeszkadza PostgreSQL w sprzątaniu.'),
    84: Q('C', '@Transactional(readOnly = true). Co daje?', ['Szyfruje wynik', 'Pozwala na zapis bez commit', 'Podpowiedź dla bazy i Hibernate, że nie będzie zapisu', 'Usuwa blokady innych'], 'PostgreSQL odrzuci wtedy zapis, a Hibernate nie szuka zmian. W innych bazach bywa to tylko wskazówką.'),
    85: Q('B', 'Usługa trzyma pole private Connection current. Dwie prośby naraz. Co się stanie?', ['Każda dostanie własne pole', 'Obie trafią do jednej transakcji', 'Druga poczeka grzecznie', 'Pole zniknie'], 'Połączenie ma żyć w metodzie, jako zmienna lokalna lub parametr lambdy.'),
    86: Q('D', 'Która zmiana skróci transakcję najbardziej?', ['Krótsze nazwy zmiennych', 'Usunięcie komentarzy i spacji z zapytań SQL', 'Zmiana List na Set', 'Wyniesienie wywołania obcego serwera'], 'Zapytania trwają milisekundy, a obcy serwer sekundy.'),
    87: Q('A', 'Pomiar: transakcje trwają zwykle 5 ms, a czasem 8 s. Czego szukać?', ['Czekania na blokadę lub obcy serwer', 'Za krótkich nazw kolumn', 'Braku komentarzy', 'Zbyt wielu testów'], 'Sprawdź, co dzieje się w tych rzadkich przypadkach. Średnia to ukryje.'),
    88: Q('C', 'inTransaction zagnieżdżone w inTransaction z własnym połączeniem. Co się dzieje?', ['Tworzą jedną transakcję', 'Druga czeka na zakończenie programu', 'To dwie niezależne transakcje', 'Pierwsza zostaje cofnięta'], 'Wewnętrzna zatwierdzi się, nawet gdy zewnętrzna się cofnie. Podawaj połączenie dalej.'),
    89: Q('B', 'Obie zagnieżdżone transakcje zmieniają ten sam wiersz. Co grozi?', ['Podwójny zapis bez skutków', 'Wewnętrzna czeka na zewnętrzną, a ta na nią', 'Szybszy commit', 'Usunięcie wiersza'], 'Baza nie widzi koła, bo jedna strona czeka w Javie. Uratuje tylko limit czasu.'),
    90: Q('D', 'Usługa po commit czyta zamówienie z kopii bazy i nie znajduje go. Co się stało?', ['commit się cofnął', 'Zamówienie jest tajne', 'SELECT jest zepsuty', 'Kopia jeszcze go nie dostała'], 'Oddaj dane, które już masz w pamięci, albo czytaj z bazy głównej.'),
    91: Q('A', 'Zapis z numerem wersji oddał 0 wierszy. Co zrobić w usłudze?', ['Powiedzieć o konflikcie i pokazać aktualne dane', 'Zapisać jeszcze raz, tym razem bez warunku na wersję', 'Uznać, że się udało', 'Usunąć wiersz'], 'Zapis bez warunku skasowałby pracę drugiej osoby.'),
    92: Q('C', 'Czemu OutOfStockException dziedziczy po RuntimeException?', ['Bo ma krótszą nazwę', 'Bo sprawdzany wyjątek jest wolniejszy i zajmuje więcej pamięci', 'Żeby przejść przez lambdy i DAO bez throws w każdej metodzie', 'Bo baza zna tylko RuntimeException'], 'Do tego Spring domyślnie cofa transakcję właśnie po takich wyjątkach.'),
    93: Q('B', 'Czy wyjątek w środku transakcji zawsze oznacza awarię?', ['Tak, trzeba dzwonić do administratora', 'Nie, może to być zwykła odmowa, np. brak towaru', 'Tak, bo program się zatrzyma', 'Nie, bo wyjątki są pomijane'], 'Odmowę złap na zewnątrz i oddaj jako wynik. Awarię zapisz w logu.'),
    94: Q('D', 'Lista kontrolna przed commit w usłudze. Co na niej jest?', ['Kolor przycisku', 'Liczba klas w pakiecie', 'Czy metoda ma mniej niż dwadzieścia linii i poprawne nazwy zmiennych', 'Czy udały się wszystkie kroki i czy zmieniono oczekiwaną liczbę wierszy'], 'UPDATE, który zmienił 0 wierszy, nie rzuca wyjątku. Sprawdzaj wynik.'),
    95: Q('A', 'UPDATE salda zmienił 0 wierszy, bo numer konta był zły. Kod robi commit. Skutek?', ['Pobrano pieniądze, a nikt ich nie dostał', 'Baza sama zgłosi błąd', 'Pieniądze wrócą po minucie', 'Powstanie nowe konto'], 'Zero wierszy to dla bazy poprawny wynik. Usługa musi go sprawdzić i rzucić wyjątek.'),
    96: Q('C', 'Zamówienie jest „w trakcie” od tygodnia, bo program padł. Kto to naprawi?', ['rollback sprzed tygodnia', 'Baza, automatycznie, gdy wykryje stary wiersz w tabeli', 'Zadanie, które szuka starych stanów pośrednich', 'Nikt, takie dane są w porządku'], 'Jeśli praca nie mieści się w jednej transakcji, potrzebuje stanów i sprzątania.'),
    97: Q('B', 'Który opis izolacji jest prawdziwy?', ['Im wyższa, tym mniej ochrony, za to wszystkie transakcje są szybsze', 'Im wyższa, tym więcej ochrony, ale częstsze czekanie lub powtórki', 'Izolacja szyfruje dane', 'Izolacja dotyczy tylko odczytu plików'], 'Zostaw domyślną i podnoś ją tylko tam, gdzie masz konkretny powód.'),
    98: Q('D', 'Po czym poznać dobrze postawioną granicę transakcji?', ['Obejmuje cały dzień pracy sklepu', 'Obejmuje dokładnie jedno polecenie, zawsze', 'Jest w każdym DAO', 'Po awarii w dowolnym miejscu dane nadal mają sens'], 'To dobry test myślowy: wyobraź sobie wyłączenie prądu po każdej linii.'),
    99: Q('A', 'Która kolejność jest poprawna?', ['Reguły, początek, zapisy, commit, wiadomości', 'Początek, wiadomości, zapisy, reguły, commit', 'Commit, początek, zapisy', 'Zapisy, reguły, początek, commit'], 'Przed transakcją to, co tanie. Po niej to, czego nie da się cofnąć.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Każde DAO robi własny commit po każdym zapisie', 'Transakcja cofa też e-maile i płatności, jeśli jest dobrze napisana', 'Usługa wyznacza granice, DAO dzielą połączenie, a wyjątek cofa całość', 'Im dłuższa transakcja, tym bezpieczniejsze dane'], 'Do tego krótko i ze sprawdzeniem liczby zmienionych wierszy.'),
  },
  grafiki: [
    { plik: 'q-lost', pytania: [6, 7, 49], svg: ['tabele', { title: 'Zgubiona zmiana: saldo 100, −30 i −20',
      alt: 'Anna i Olek czytają 100. Anna zapisuje 70, Olek 80, więc jej zmiana znika. Gdy odejmuje baza, wynik to 50.',
      tables: [{ name: 'dwie transakcje', cols: ['krok', 'liczy Java', 'liczy baza'], rows: [['oboje czytają', '100 i 100', 'bez odczytu'], ['Anna zapisuje', '70', 'saldo − 30 = 70'], ['Olek zapisuje', '80', 'saldo − 20 = 50'], ['wynik', '80, zginęło 30', '50']], cell: { '3,1': 'no', '3,2': 'ok' } }], note: 'Sam commit przed tym nie chroni.' }] },
    { plik: 'q-dead', pytania: [21, 22], svg: ['tabele', { title: 'Zakleszczenie dwóch przelewów',
      alt: 'Przelew A trzyma konto 1 i czeka na 2. Przelew B trzyma konto 2 i czeka na 1. Baza cofa jeden z nich z kodem 40001.',
      tables: [{ name: 'kto na co czeka', cols: ['krok', 'przelew A: 1 → 2', 'przelew B: 2 → 1'], rows: [['1', 'blokuje konto 1', 'blokuje konto 2'], ['2', 'czeka na konto 2', 'czeka na konto 1'], ['3', 'dokańcza', 'cofnięty, 40001']], cell: { '1,1': 'host', '1,2': 'host', '2,1': 'ok', '2,2': 'no' } }], note: 'Blokuj zawsze od mniejszego numeru, a koło nie powstanie.' }] },
    { plik: 'q-zewn', pytania: [17, 18, 81, 99], svg: ['przeplyw', { title: 'Co w transakcji, a co poza nią?',
      alt: 'Przed transakcją tanie sprawdzenia. W transakcji tylko zapisy i commit. Po niej e-mail i obce serwery, których rollback nie cofnie.',
      steps: [{ code: 'przed', lines: ['reguły bez bazy,', 'czytanie pliku'], tone: 'net' }, { code: 'transakcja', lines: ['zapisy, commit,', 'milisekundy'], tone: 'ok' }, { code: 'po', lines: ['e-mail,', 'obcy serwer'], tone: 'host' }], note: 'Rollback nie sięga poza bazę.' }] },
    { plik: 'q-spring', pytania: [25, 26, 28, 29], svg: ['tabele', { title: '@Transactional: cztery zaskoczenia',
      alt: 'Wyjątek sprawdzany kończy się commit. Wywołanie this omija transakcję. Domyślnie druga usługa dołącza do pierwszej. REQUIRES_NEW tworzy osobną.',
      tables: [{ name: 'Spring', cols: ['sytuacja', 'co się stanie'], rows: [['throw new IOException()', 'commit!'], ['this.save() w tej samej klasie', 'brak transakcji'], ['usługa A woła usługę B', 'jedna wspólna'], ['B ma REQUIRES_NEW', 'osobna, drugie połączenie']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'ok', '3,1': 'host' } }], note: 'Ustawienia domyślne, bez rollbackFor.' }] },
    { plik: 'q-wybor', pytania: [23, 24, 50, 91], svg: ['tabele', { title: 'Dwie osoby zmieniają to samo: co wybrać?',
      alt: 'Dla licznika wystarczy UPDATE liczący w bazie. Dla długiej edycji numer wersji. Dla krótkiej pracy z częstymi konfliktami blokada FOR UPDATE.',
      tables: [{ name: 'sposób', cols: ['sytuacja', 'sposób', 'co dostaje druga osoba'], rows: [['licznik, stan towaru', 'x = x − 1 w UPDATE', 'dobry wynik'], ['długa edycja tekstu', 'numer wersji', 'informację o konflikcie'], ['krótko, częste konflikty', 'FOR UPDATE', 'chwilę czeka']], cell: { '0,1': 'ok', '1,1': 'net', '2,1': 'host' } }], note: 'Zaczynaj od pierwszego, jeśli pasuje.' }] },
  ],
};
