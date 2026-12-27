// 09/09 UPDATE przez JDBC: ile wierszy zmieniono, zgubione zmiany, wersja wiersza, stan magazynu, statusy, kolejka zadan, zakleszczenia
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const POM = `static int update(Connection connection, String sql, Object... values) throws SQLException {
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

static int number(Connection connection, String sql, Object... values) throws SQLException {
    return Integer.parseInt(texts(connection, sql, values).get(0));
}

`;
const PROD = tab('produkty', 'id INT PRIMARY KEY, nazwa VARCHAR(10) UNIQUE, cena INT, sztuk INT CHECK (sztuk >= 0)', [[1, 'mleko', 4, 10], [2, 'ser', 20, 0], [3, 'chleb', 5, null]]);
const ZL = (l, q, o, e, sql, sp) => J(l, q, o, e, `System.out.println(connection.createStatement().executeUpdate(\n    "${sql}"));`, [PROD], sp);
const PO = (l, q, o, e, sql, sel, sp) => J(l, q, o, e, `Statement statement = connection.createStatement();\nstatement.executeUpdate("${sql}");\nResultSet rows = statement.executeQuery("${sel}");\nrows.next();\nSystem.out.println(rows.getString(1));`, [PROD], sp);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Ola zmieniła w panelu telefon klienta, a Marek w tej samej chwili adres. Zapisali oboje, a telefon wrócił do starego. Nikt nie dostał błędu. W tej lekcji nauczysz się zmieniać dane tak, żeby niczyja praca nie znikała, a liczniki i stany się zgadzały.' },
    { naglowek: 'UPDATE w JDBC', nowyNaglowek: 'Zmiana i jej wynik', tekst: '`UPDATE` wysyłasz przez `executeUpdate()`. Dostajesz liczbę wierszy, które pasowały do `WHERE`. Ta liczba to jedyna wiadomość, czy cokolwiek się stało: gdy nie pasuje żaden wiersz, nie ma wyjątku, jest zero.' },
    { naglowek: 'executeUpdate() jako próba znalezienia adresata listu', nowyNaglowek: 'List do sąsiadów', tekst: 'Prosisz dozorcę: „wymień zamek w mieszkaniu 7”. Mówi potem „wymieniłem 1” albo „0, nie ma takiego mieszkania”. A jeśli zapomnisz podać numer, wymieni zamki w całym bloku i zamelduje „wymieniłem 60”. Warto słuchać, co melduje.' },
    { naglowek: 'Dwa możliwe wyniki tego samego UPDATE-u', nowyNaglowek: 'Zero, jeden, za dużo', tekst: 'Każda liczba mówi co innego:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: "UPDATE konta SET email = ? WHERE …",
      alt: 'Zero znaczy, że nie ma takiego wiersza, jeden, że jest dobrze, a 5000 to zapomniany lub zbyt szeroki warunek.',
      tables: [{ name: 'co mówi executeUpdate()', cols: ['wynik', 'co się stało', 'co zrobić'], rows: [['0', 'nikt nie pasował', '404 albo konflikt'], ['1', 'zmieniony jeden wiersz', 'gotowe'], ['5000', 'za szeroki warunek', 'rollback()']], cell: { '0,0': 'host', '1,0': 'ok', '2,0': 'no' } }], note: 'Żaden z tych wyników nie rzuca wyjątku. Musisz spojrzeć na liczbę.' }] } },
    { naglowek: 'UPDATE po ID — rekord istnieje', nowyNaglowek: 'Praktyka: zmień i sprawdź', tekst: 'Metoda sama pilnuje, żeby zmienił się dokładnie jeden wiersz:', kod: `static void changeEmail(Connection connection, int id, String email) throws SQLException {
    String sql = "UPDATE konta SET email = ? WHERE id = ?";
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        statement.setString(1, email);
        statement.setInt(2, id);
        if (statement.executeUpdate() == 0) {
            throw new NoSuchElementException("Nie ma konta " + id);
        }
    }
}` },
    { naglowek: 'UPDATE po ID — rekord NIE istnieje', nowyNaglowek: 'Praktyka: warunek zamiast sprawdzania', tekst: 'Zasadę wpisz do `WHERE`. Baza sprawdzi ją w chwili zmiany:', kod: `-- sprzedaj 3 sztuki, ale tylko gdy tyle jest
UPDATE produkty SET sztuk = sztuk - 3 WHERE id = ? AND sztuk >= 3

-- wyślij tylko opłacone zamówienie
UPDATE zamowienia SET status = 'wyslane' WHERE nr = ? AND status = 'oplacone'

-- link do zmiany hasła działa raz i przez godzinę
UPDATE linki SET uzyty = TRUE WHERE kod = ? AND NOT uzyty AND wazny_do > ?

-- wynik 0 znaczy: warunek nie był spełniony` },
    { naglowek: 'Dlaczego i jak sprawdzać wynik executeUpdate()', nowyNaglowek: 'Jak ginie zmiana', tekst: 'Oboje odczytali ten sam stan i oboje zapisali „swój”:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Licznik stoi na 10. Ala i Olek dodają po 1',
      alt: 'Odczyt i zapis w Javie: oboje czytają 10 i zapisują 11, jedna zmiana ginie. UPDATE licznik = licznik + 1 daje 12.', arrow: false,
      tables: [{ name: 'odczytaj, dodaj, zapisz', cols: ['Ala', 'Olek', 'w bazie'], rows: [['czyta 10', '', '10'], ['', 'czyta 10', '10'], ['zapisuje 11', '', '11'], ['', 'zapisuje 11', '11']], cell: { '3,2': 'no' }, tone: 'no' }, { name: 'SET n = n + 1', cols: ['Ala', 'Olek', 'w bazie'], rows: [['+1', '', '11'], ['', '+1', '12']], cell: { '1,2': 'ok' }, tone: 'ok' }], note: 'Miało być 12. Po lewej zmiana Ali zniknęła bez śladu.' }] } },
    { naglowek: 'Dopasowany wiersz to nie to samo, co zmieniona wartość', nowyNaglowek: 'Praktyka: wersja wiersza', tekst: 'Formularz trzyma numer wersji, którą ktoś widział:', kod: `UPDATE klienci
SET telefon = ?, adres = ?, wersja = wersja + 1
WHERE id = ? AND wersja = ?          -- wersja odczytana razem z formularzem

-- 1: zapisane
-- 0: ktoś zmienił dane w międzyczasie (albo klienta już nie ma),
--    pokaż świeże dane i poproś o ponowne sprawdzenie, HTTP 409` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Edycja profilu, zmiana hasła, zmiana statusu zamówienia.\n- Stan magazynu i saldo konta.\n- `@Version` w JPA: ta sama wersja wiersza, tylko pilnuje jej Hibernate.\n- Zmiana cen dla całej kategorii.' },
    { naglowek: 'Pułapka: schemat „odczytaj-dodaj-zapisz” bez ochrony', nowyNaglowek: 'Pułapki', tekst: '- Brak `WHERE` zmienia całą tabelę.\n- Zero zmienionych wierszy przechodzi bez śladu.\n- `SET x = (SELECT …)` bez trafienia wpisze `NULL`.\n- Wiersz pasował, więc MySQL i inne bazy mogą różnie liczyć „bez zmian”.\n- Dwie transakcje zmieniające te same wiersze w innej kolejności się zakleszczą.' },
    { naglowek: 'Inkrementacja przez odczyt-dodaj-zapisz w Javie', nowyNaglowek: 'Źle: decyzja na starych danych', tekst: 'Między odczytem a zapisem ktoś kupił ostatnią sztukę:', kod: `int stock = readStock(connection, id);          // 1
if (stock >= 1) {                               // „jest!”, tak samo widzi druga osoba
    PreparedStatement statement = connection.prepareStatement(
            "UPDATE produkty SET sztuk = ? WHERE id = ?");
    statement.setInt(1, stock - 1);             // obie zapisują 0
    statement.setInt(2, id);
    statement.executeUpdate();                  // sprzedano 2 z 1
}` },
    { naglowek: 'Poprawka: atomowa inkrementacja w SQL', nowyNaglowek: 'Dobrze: baza sprawdza i liczy sama', tekst: 'Druga osoba poczeka chwilę i dostanie zero:', kod: `String sql = "UPDATE produkty SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?";
try (PreparedStatement statement = connection.prepareStatement(sql)) {
    statement.setInt(1, count);
    statement.setInt(2, id);
    statement.setInt(3, count);
    if (statement.executeUpdate() == 0) throw new IllegalStateException("Za mało sztuk");
}` },
    { naglowek: 'Kiedy walidować wynik, kiedy optymistyczna blokada', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Licznik, saldo, stan: działanie w SQL, `n = n + ?`.\n- Przejście statusu: stary status w `WHERE`.\n- Formularz edytowany przez ludzi: wersja wiersza.\n- Długie obliczenie na kilku wierszach: `SELECT … FOR UPDATE` w krótkiej transakcji.\n- Milion wierszy: porcje i `commit()` po każdej.' },
    { naglowek: 'Podsumowanie', tekst: 'Po każdym `UPDATE` sprawdź liczbę wierszy. Zasady wpisuj do `WHERE`, a liczenie do `SET`, żeby nikt nie zdążył wejść pomiędzy. Tam, gdzie dane poprawia człowiek, dodaj wersję wiersza. Masową zmianę najpierw policz przez `SELECT`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zmień e-mail konta. Gdy konta nie ma, rzuć wyjątek z numerem, zamiast udawać sukces.', hint: 'executeUpdate() == 0.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20)); INSERT INTO konta VALUES (1, 'ala@x.pl');", `for (int id : new int[]{1, 9}) {
    try {
        changeEmail(connection, id, "nowy@x.pl");
        System.out.println(id + ": zmienione");
    } catch (NoSuchElementException e) {
        System.out.println(e.getMessage()); // Nie ma konta 9
    }
}`, POM + `static void changeEmail(Connection connection, int id, String email) throws SQLException {
    if (update(connection, "UPDATE konta SET email = ? WHERE id = ?", email, id) == 0) {
        throw new NoSuchElementException("Nie ma konta " + id);
    }
}

`, ['java.util.NoSuchElementException']) },
    2: { prompt: 'Rozróżnij trzy odpowiedzi: zmieniono, było już tak samo, nie ma takiego konta.', hint: 'Dodaj do WHERE: email IS DISTINCT FROM ?. Przy zerze sprawdź, czy konto istnieje.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, email VARCHAR(20)); INSERT INTO konta VALUES (1, 'ala@x.pl'), (2, NULL);", `System.out.println(change(connection, 1, "ala@x.pl")); // bez zmian
System.out.println(change(connection, 1, "ola@x.pl")); // zmieniono
System.out.println(change(connection, 2, "jan@x.pl")); // zmieniono, IS DISTINCT FROM radzi sobie z NULL
System.out.println(change(connection, 3, "ewa@x.pl")); // nie ma konta`, POM + `static String change(Connection connection, int id, String email) throws SQLException {
    if (update(connection, "UPDATE konta SET email = ? WHERE id = ? AND email IS DISTINCT FROM ?", email, id, email) == 1) return "zmieniono";
    return texts(connection, "SELECT id FROM konta WHERE id = ?", id).isEmpty() ? "nie ma konta " + id : "bez zmian";
}

`) },
    3: { prompt: 'Osiem wątków dodaje po jednym wyświetleniu. Porównaj odczyt i zapis w Javie z liczeniem w SQL.', hint: 'CyclicBarrier po odczycie, żeby wszyscy widzieli tę samą liczbę.', solution: A(POM, `String url = "jdbc:h2:mem:licznik;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url)) {
    connection.createStatement().execute("CREATE TABLE filmy (id INT PRIMARY KEY, w_javie INT, w_sql INT)");
    update(connection, "INSERT INTO filmy VALUES (1, 0, 0)");
    CyclicBarrier together = new CyclicBarrier(8);
    try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 8; i++) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                int seen = number(own, "SELECT w_javie FROM filmy WHERE id = 1");
                together.await(); // wszyscy odczytali 0
                update(own, "UPDATE filmy SET w_javie = ? WHERE id = 1", seen + 1);
                update(own, "UPDATE filmy SET w_sql = w_sql + 1 WHERE id = 1");
            }
            return null;
        });
    }
    System.out.println("w Javie: " + number(connection, "SELECT w_javie FROM filmy") + ", w SQL: " + number(connection, "SELECT w_sql FROM filmy")); // 1, 8
}`) },
    4: { prompt: 'Dwadzieścia osób naraz kupuje po jednej z pięciu sztuk. Sprzedaj dokładnie pięć.', hint: 'WHERE sztuk >= 1 i liczba zmienionych wierszy.', solution: A(POM, `String url = "jdbc:h2:mem:sklep;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url)) {
    connection.createStatement().execute("CREATE TABLE produkty (id INT PRIMARY KEY, sztuk INT CHECK (sztuk >= 0))");
    update(connection, "INSERT INTO produkty VALUES (1, 5)");
    AtomicInteger sold = new AtomicInteger(), refused = new AtomicInteger();
    try (ExecutorService pool = Executors.newFixedThreadPool(20)) {
        for (int i = 0; i < 20; i++) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                boolean bought = update(own, "UPDATE produkty SET sztuk = sztuk - 1 WHERE id = 1 AND sztuk >= 1") == 1;
                (bought ? sold : refused).incrementAndGet();
            }
            return null;
        });
    }
    System.out.println("sprzedano " + sold + ", odmów " + refused + ", zostało " + number(connection, "SELECT sztuk FROM produkty")); // 5, 15, 0
}`) },
    5: { prompt: 'Zrób przelew: zdejmij z jednego konta, dodaj do drugiego. Za mało środków lub brak odbiorcy cofa wszystko.', hint: 'Jedna transakcja. Każdy z dwóch UPDATE ma zmienić jeden wiersz.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY, saldo DECIMAL(10,2)); INSERT INTO konta VALUES (1, 100), (2, 20);', `System.out.println(transfer(connection, 1, 2, "70.50")); // wykonany
System.out.println(transfer(connection, 1, 2, "70.50")); // za mało środków
System.out.println(transfer(connection, 1, 9, "10.00")); // nie ma odbiorcy
System.out.println("salda " + texts(connection, "SELECT saldo FROM konta ORDER BY id") + ", razem " + texts(connection, "SELECT SUM(saldo) FROM konta")); // 29.50, 90.50, 120.00`, POM + `static String transfer(Connection connection, int from, int to, String amount) throws SQLException {
    BigDecimal sum = new BigDecimal(amount);
    if (sum.signum() <= 0) throw new IllegalArgumentException("Kwota musi być większa od zera"); // ujemna odwróciłaby przelew
    connection.setAutoCommit(false);
    try {
        if (update(connection, "UPDATE konta SET saldo = saldo - ? WHERE id = ? AND saldo >= ?", sum, from, sum) == 0) throw new IllegalStateException("za mało środków");
        if (update(connection, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", sum, to) == 0) throw new IllegalStateException("nie ma odbiorcy");
        connection.commit();
        return "wykonany";
    } catch (SQLException | IllegalStateException e) {
        connection.rollback();
        return e.getMessage();
    }
}

`) },
    6: { prompt: 'Pozwól tylko na dobre przejścia statusu: nowe → opłacone → wysłane, a anulować można przed wysyłką.', hint: 'Mapa: nowy status → z jakich wolno. Warunek na stary status w WHERE.', solution: M("CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(10)); INSERT INTO zamowienia VALUES (1, 'nowe'), (2, 'nowe');", `System.out.println(move(connection, 1, "wyslane"));  // nie wolno z: nowe
System.out.println(move(connection, 1, "oplacone")); // ok
System.out.println(move(connection, 1, "wyslane"));  // ok
System.out.println(move(connection, 1, "anulowane")); // nie wolno z: wyslane
System.out.println(move(connection, 2, "anulowane")); // ok
System.out.println(move(connection, 7, "oplacone")); // nie ma zamówienia`, POM + `static final Map<String, List<String>> FROM = Map.of("oplacone", List.of("nowe"), "wyslane", List.of("oplacone"), "anulowane", List.of("nowe", "oplacone"));

static String move(Connection connection, int number, String target) throws SQLException {
    List<String> allowed = FROM.getOrDefault(target, List.of());
    if (allowed.isEmpty()) return "nieznany status " + target;
    List<Object> values = new ArrayList<>(List.of(target, number));
    values.addAll(allowed);
    String marks = String.join(", ", Collections.nCopies(allowed.size(), "?"));
    if (update(connection, "UPDATE zamowienia SET status = ? WHERE nr = ? AND status IN (" + marks + ")", values.toArray()) == 1) return number + ": " + target;
    List<String> now = texts(connection, "SELECT status FROM zamowienia WHERE nr = ?", number);
    return now.isEmpty() ? "nie ma zamówienia " + number : number + ": nie wolno przejść z „" + now.get(0) + "” do „" + target + "”";
}

`) },
    7: { prompt: 'Dwie osoby edytują tego samego klienta. Zapis tej drugiej ma zostać odrzucony, a nie nadpisać pierwszego.', hint: 'Kolumna wersja: w WHERE wersja = ?, w SET wersja = wersja + 1.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY, telefon VARCHAR(15), adres VARCHAR(20), wersja INT); INSERT INTO klienci VALUES (1, '111', 'Polna 1', 1);", `Customer ola = load(connection, 1), marek = load(connection, 1); // oboje otworzyli formularz
System.out.println("Ola: " + save(connection, new Customer(1, "999", ola.address(), ola.version())));        // zapisane
System.out.println("Marek: " + save(connection, new Customer(1, marek.phone(), "Leśna 2", marek.version()))); // konflikt
Customer fresh = load(connection, 1); // Marek widzi nowy telefon i poprawia jeszcze raz
System.out.println("Marek: " + save(connection, new Customer(1, fresh.phone(), "Leśna 2", fresh.version())));
System.out.println(load(connection, 1)); // telefon 999, adres Leśna 2, wersja 3`, POM + `record Customer(int id, String phone, String address, int version) { }

static Customer load(Connection connection, int id) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("SELECT telefon, adres, wersja FROM klienci WHERE id = ?")) {
        statement.setInt(1, id);
        try (ResultSet rows = statement.executeQuery()) {
            rows.next();
            return new Customer(id, rows.getString(1), rows.getString(2), rows.getInt(3));
        }
    }
}

static String save(Connection connection, Customer customer) throws SQLException {
    int changed = update(connection, "UPDATE klienci SET telefon = ?, adres = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?",
            customer.phone(), customer.address(), customer.id(), customer.version());
    return changed == 1 ? "zapisane" : "409, dane zmieniły się w międzyczasie";
}

`) },
    8: { prompt: 'Rabat wylicza Java, więc nie da się go wpisać do SET. Użyj wersji i ponawiaj, aż się uda. Sprawdź czterema wątkami.', hint: 'Pętla: odczytaj z wersją, policz, zapisz z warunkiem na wersję.', solution: A(POM + `static int discount(int price) { // zasada, której nie ma w bazie
    return price > 500 ? price - 100 : price - 10;
}

`, `String url = "jdbc:h2:mem:rabaty;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url)) {
    connection.createStatement().execute("CREATE TABLE produkty (id INT PRIMARY KEY, cena INT, wersja INT)");
    update(connection, "INSERT INTO produkty VALUES (1, 700, 1)");
    AtomicInteger failed = new AtomicInteger();
    try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
        for (int i = 0; i < 4; i++) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                for (int attempt = 1; attempt <= 10; attempt++) {
                    String[] row = texts(own, "SELECT cena || ':' || wersja FROM produkty WHERE id = 1").get(0).split(":");
                    int price = Integer.parseInt(row[0]), version = Integer.parseInt(row[1]);
                    if (update(own, "UPDATE produkty SET cena = ?, wersja = wersja + 1 WHERE id = 1 AND wersja = ?", discount(price), version) == 1) return null;
                }
                failed.incrementAndGet(); // po dziesięciu próbach oddaj błąd, a nie pętlę bez końca
            }
            return null;
        });
    }
    System.out.println("cena " + number(connection, "SELECT cena FROM produkty") + ", wersja " + number(connection, "SELECT wersja FROM produkty") + ", poddało się " + failed); // 700-100-100-10-10 = 480, 5, 0
}`) },
    9: { prompt: 'Podnieś ceny kategorii o 7% i zaokrąglij do groszy. Najpierw pokaż podgląd, potem wykonaj.', hint: 'To samo wyrażenie ROUND(cena * ?, 2) w SELECT i w UPDATE.', solution: M("CREATE TABLE produkty (nazwa VARCHAR(10), dzial VARCHAR(10), cena DECIMAL(8,2)); INSERT INTO produkty VALUES ('mleko', 'nabial', 3.99), ('ser', 'nabial', 21.50), ('chleb', 'pieczywo', 5.20);", `BigDecimal factor = new BigDecimal("1.07"); // nie 1.07 jako double
String where = " WHERE dzial = ?";
texts(connection, "SELECT nazwa || ': ' || cena || ' -> ' || ROUND(cena * CAST(? AS DECIMAL(5,2)), 2) FROM produkty" + where + " ORDER BY nazwa", factor, "nabial").forEach(System.out::println);
int expected = number(connection, "SELECT COUNT(*) FROM produkty" + where, "nabial");
connection.setAutoCommit(false);
int changed = update(connection, "UPDATE produkty SET cena = ROUND(cena * ?, 2)" + where, factor, "nabial");
if (changed == expected) connection.commit(); else connection.rollback();
System.out.println("zmieniono " + changed + ", ceny " + texts(connection, "SELECT cena FROM produkty ORDER BY nazwa")); // [5.20, 4.27, 23.01]`, POM) },
    10: { prompt: 'Napisz bezpiecznik: metoda wykonuje UPDATE, ale cofa go, gdy zmienił więcej wierszy, niż wolno.', hint: 'Transakcja, porównanie z limitem, rollback().', solution: M("CREATE TABLE konta (id INT, aktywne BOOLEAN); INSERT INTO konta SELECT x, TRUE FROM SYSTEM_RANGE(1, 500);", `System.out.println(guarded(connection, 1, "UPDATE konta SET aktywne = FALSE WHERE id = ?", 7));
System.out.println(guarded(connection, 1, "UPDATE konta SET aktywne = FALSE")); // ktoś zapomniał o WHERE
System.out.println("nieaktywnych " + number(connection, "SELECT COUNT(*) FROM konta WHERE NOT aktywne")); // 1`, POM + `static String guarded(Connection connection, int max, String sql, Object... values) throws SQLException {
    connection.setAutoCommit(false);
    try {
        int changed = update(connection, sql, values);
        if (changed > max) {
            connection.rollback();
            return "cofnięte: zmieniłoby " + changed + " wierszy, wolno " + max;
        }
        connection.commit();
        return "zmieniono " + changed;
    } catch (SQLException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    11: { prompt: 'Link do zmiany hasła ma działać tylko raz i tylko przez godzinę. Sprawdź to jednym UPDATE.', hint: 'Warunki uzyty = FALSE i wazny_do > teraz w WHERE. Chwilę podaj z Javy.', solution: M("CREATE TABLE linki (kod VARCHAR(10) PRIMARY KEY, konto INT, wazny_do TIMESTAMP, uzyty BOOLEAN DEFAULT FALSE);\nINSERT INTO linki (kod, konto, wazny_do) VALUES ('abc', 1, TIMESTAMP '2026-05-01 11:00:00'), ('xyz', 2, TIMESTAMP '2026-05-01 11:00:00');", `LocalDateTime ten = LocalDateTime.of(2026, 5, 1, 10, 0);
System.out.println("abc 10:30 " + use(connection, "abc", ten.plusMinutes(30))); // true
System.out.println("abc 10:31 " + use(connection, "abc", ten.plusMinutes(31))); // false, już użyty
System.out.println("xyz 11:00 " + use(connection, "xyz", ten.plusHours(1)));    // false, po czasie
System.out.println("nic 10:30 " + use(connection, "nic", ten.plusMinutes(30))); // false
// Wszystkim odpowiadaj tak samo: „link jest nieważny”. W prawdziwej bazie trzymaj skrót kodu, nie sam kod.`, POM + `static boolean use(Connection connection, String code, LocalDateTime now) throws SQLException {
    return update(connection, "UPDATE linki SET uzyty = TRUE WHERE kod = ? AND NOT uzyty AND wazny_do > ?", code, now) == 1;
}

`) },
    12: { prompt: 'Zablokuj konto na 15 minut po trzech złych hasłach z rzędu. Dobre hasło zeruje licznik.', hint: 'W SET po prawej stronie widać stare wartości, więc próg sprawdzaj dla proby + 1.', solution: M("CREATE TABLE konta (login VARCHAR(10) PRIMARY KEY, proby INT DEFAULT 0, blokada_do TIMESTAMP); INSERT INTO konta (login) VALUES ('ala');", `LocalDateTime now = LocalDateTime.of(2026, 5, 1, 10, 0);
for (int minute = 0; minute < 4; minute++) System.out.println("10:0" + minute + " złe: " + login(connection, false, now.plusMinutes(minute)));
System.out.println("10:10 dobre: " + login(connection, true, now.plusMinutes(10))); // nadal zablokowane do 10:17
System.out.println("10:17 dobre: " + login(connection, true, now.plusMinutes(17))); // zalogowano`, POM + `static String login(Connection connection, boolean good, LocalDateTime now) throws SQLException {
    if (!texts(connection, "SELECT login FROM konta WHERE login = 'ala' AND blokada_do > ?", now).isEmpty()) return "konto zablokowane";
    if (good) {
        update(connection, "UPDATE konta SET proby = 0, blokada_do = NULL WHERE login = 'ala'");
        return "zalogowano";
    }
    update(connection, """
            UPDATE konta SET proby = CASE WHEN proby + 1 >= 3 THEN 0 ELSE proby + 1 END,
                             blokada_do = CASE WHEN proby + 1 >= 3 THEN CAST(? AS TIMESTAMP) END
            WHERE login = 'ala'
            """, now.plusMinutes(15));
    return "złe hasło";
}

`) },
    13: { prompt: 'Przy każdej zmianie ceny zapisz w historii starą i nową wartość oraz osobę. Zmiana bez wpisu nie może przejść.', hint: 'INSERT … SELECT ze starą ceną przed UPDATE, wszystko w transakcji.', solution: M("CREATE TABLE produkty (id INT PRIMARY KEY, cena INT); INSERT INTO produkty VALUES (1, 10);\nCREATE TABLE historia (nr INT GENERATED ALWAYS AS IDENTITY, produkt INT, stara INT, nowa INT, kto VARCHAR(10) NOT NULL);", `for (Object[] change : new Object[][]{{12, "ola"}, {15, null}, {12, "jan"}, {14, "jan"}}) {
    System.out.println(change[0] + " przez " + change[1] + ": " + setPrice(connection, 1, (Integer) change[0], (String) change[1]));
}
texts(connection, "SELECT stara || ' -> ' || nowa || ' ' || kto FROM historia ORDER BY nr").forEach(System.out::println); // dwa wpisy
System.out.println("cena " + number(connection, "SELECT cena FROM produkty")); // 14`, POM + `static String setPrice(Connection connection, int id, int price, String who) throws SQLException {
    connection.setAutoCommit(false);
    try {
        int logged = update(connection, "INSERT INTO historia (produkt, stara, nowa, kto) SELECT id, cena, CAST(? AS INT), CAST(? AS VARCHAR(10)) FROM produkty WHERE id = ? AND cena <> ? FOR UPDATE", price, who, id, price);
        if (logged == 1) update(connection, "UPDATE produkty SET cena = ? WHERE id = ?", price, id);
        connection.commit();
        return logged == 1 ? "zmieniona" : "bez zmian, bez wpisu";
    } catch (SQLException e) {
        connection.rollback();
        return "odrzucona, " + e.getSQLState();
    }
}

`) },
    14: { prompt: 'Dodaj przycisk „Cofnij”: przywróć poprzednią wartość, ale tylko jeśli nikt nie zmienił jej później.', hint: 'UPDATE … SET cena = stara WHERE cena = nowa.', solution: M("CREATE TABLE produkty (id INT PRIMARY KEY, cena INT); INSERT INTO produkty VALUES (1, 10);", `record Change(int id, int before, int after) { }
Change first = new Change(1, 10, 12);
update(connection, "UPDATE produkty SET cena = ? WHERE id = ?", first.after(), first.id());
String undo = "UPDATE produkty SET cena = ? WHERE id = ? AND cena = ?";
System.out.println("cofnięto: " + (update(connection, undo, first.before(), first.id(), first.after()) == 1)); // true, znowu 10
update(connection, "UPDATE produkty SET cena = 12 WHERE id = 1");
update(connection, "UPDATE produkty SET cena = 30 WHERE id = 1"); // ktoś inny
System.out.println("cofnięto: " + (update(connection, undo, first.before(), first.id(), first.after()) == 1)); // false
System.out.println("cena " + number(connection, "SELECT cena FROM produkty")); // 30`, POM) },
    15: { prompt: 'Przeciągnij zadanie na liście z pozycji 5 na 2. Reszta ma się przesunąć bez dziur i powtórek.', hint: 'Jeden UPDATE z CASE. Wiersze między pozycjami przesuń o jeden.', solution: M("CREATE TABLE zadania (nazwa VARCHAR(1), poz INT); INSERT INTO zadania VALUES ('A', 1), ('B', 2), ('C', 3), ('D', 4), ('E', 5), ('F', 6);", `move(connection, 5, 2);
System.out.println(texts(connection, "SELECT nazwa FROM zadania ORDER BY poz")); // [A, E, B, C, D, F]
move(connection, 2, 5);
System.out.println(texts(connection, "SELECT nazwa FROM zadania ORDER BY poz")); // z powrotem [A, B, C, D, E, F]
System.out.println("różnych pozycji " + number(connection, "SELECT COUNT(DISTINCT poz) FROM zadania")); // 6`, POM + `static void move(Connection connection, int from, int to) throws SQLException {
    int step = to < from ? 1 : -1; // w górę listy: inne schodzą niżej
    update(connection, "UPDATE zadania SET poz = CASE WHEN poz = ? THEN CAST(? AS INT) ELSE poz + CAST(? AS INT) END WHERE poz BETWEEN ? AND ?",
            from, to, step, Math.min(from, to), Math.max(from, to));
}

`) },
    16: { prompt: 'Zamień miejscami dyżury dwóch osób jednym poleceniem. Sprawdź, czemu dwa osobne UPDATE nie działają.', hint: 'CASE osoba WHEN … albo podzapytanie. Pierwszy UPDATE zaciera starą wartość.', solution: M("CREATE TABLE dyzury (osoba VARCHAR(5) PRIMARY KEY, dzien VARCHAR(5)); INSERT INTO dyzury VALUES ('Ala', 'pon'), ('Olek', 'czw');", `connection.setAutoCommit(false);
update(connection, "UPDATE dyzury SET dzien = (SELECT dzien FROM dyzury WHERE osoba = 'Olek') WHERE osoba = 'Ala'");
update(connection, "UPDATE dyzury SET dzien = (SELECT dzien FROM dyzury WHERE osoba = 'Ala') WHERE osoba = 'Olek'");
System.out.println("dwa kroki: " + texts(connection, "SELECT osoba || ' ' || dzien FROM dyzury ORDER BY osoba")); // oboje czw
connection.rollback();
int changed = update(connection, "UPDATE dyzury d SET dzien = (SELECT i.dzien FROM dyzury i WHERE i.osoba IN ('Ala', 'Olek') AND i.osoba <> d.osoba) WHERE osoba IN ('Ala', 'Olek')");
if (changed == 2) connection.commit(); else connection.rollback();
System.out.println("jeden krok: " + texts(connection, "SELECT osoba || ' ' || dzien FROM dyzury ORDER BY osoba")); // Ala czw, Olek pon`, POM) },
    17: { prompt: 'Wczytaj cennik od dostawcy i zmień ceny. Produkty, których w cenniku nie ma, mają zostać bez zmian.', hint: 'Samo SET cena = (SELECT …) wpisze NULL. Dodaj WHERE EXISTS albo użyj MERGE.', solution: M("CREATE TABLE produkty (kod VARCHAR(3) PRIMARY KEY, cena INT); INSERT INTO produkty VALUES ('A', 10), ('B', 20), ('C', 30);\nCREATE TABLE cennik (kod VARCHAR(3) PRIMARY KEY, cena INT); INSERT INTO cennik VALUES ('A', 11), ('C', 30), ('Z', 99);", `connection.setAutoCommit(false);
String set = "UPDATE produkty p SET cena = (SELECT c.cena FROM cennik c WHERE c.kod = p.kod)";
System.out.println("bez WHERE: " + update(connection, set) + " " + texts(connection, "SELECT cena FROM produkty ORDER BY kod")); // 3 [11, null, 30]
connection.rollback();
System.out.println("z EXISTS: " + update(connection, set + " WHERE EXISTS (SELECT 1 FROM cennik c WHERE c.kod = p.kod AND c.cena <> p.cena)")
        + " " + texts(connection, "SELECT cena FROM produkty ORDER BY kod")); // 1 [11, 20, 30]
System.out.println("nieznane kody: " + texts(connection, "SELECT kod FROM cennik WHERE kod NOT IN (SELECT kod FROM produkty)")); // [Z]
connection.commit();`, POM) },
    18: { prompt: 'Uzupełnij nową kolumnę w 25 000 wierszy porcjami po 10 000, żeby nie blokować tabeli na długo.', hint: 'Zakres id od–do, commit() po każdej porcji. Warunek IS NULL pozwala wznowić pracę.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY, nazwa VARCHAR(20), szukaj VARCHAR(20));\nINSERT INTO klienci (id, nazwa) SELECT x, 'Klient' || x FROM SYSTEM_RANGE(1, 25000);", `connection.setAutoCommit(false);
int last = number(connection, "SELECT MAX(id) FROM klienci"), size = 10_000;
for (int from = 1; from <= last; from += size) {
    int changed = update(connection, "UPDATE klienci SET szukaj = LOWER(nazwa) WHERE id BETWEEN ? AND ? AND szukaj IS NULL", from, from + size - 1);
    connection.commit(); // blokady puszczone, inni mogą pisać
    System.out.println("od " + from + ": " + changed);
}
System.out.println("zostało " + number(connection, "SELECT COUNT(*) FROM klienci WHERE szukaj IS NULL")); // 0`, POM) },
    19: { prompt: 'Trzech pracowników bierze zadania z jednej kolejki. Żadne zadanie nie może trafić do dwóch osób.', hint: 'Wybierz kandydata, a potem UPDATE … WHERE nr = ? AND kto IS NULL. Zero: szukaj dalej.', solution: A(POM + `static Integer take(Connection connection, String worker) throws SQLException {
    while (true) {
        List<String> next = texts(connection, "SELECT nr FROM zadania WHERE kto IS NULL ORDER BY nr LIMIT 1");
        if (next.isEmpty()) return null; // kolejka pusta
        int number = Integer.parseInt(next.get(0));
        if (update(connection, "UPDATE zadania SET kto = ? WHERE nr = ? AND kto IS NULL", worker, number) == 1) return number;
        // zero: ktoś był szybszy, szukamy następnego
    }
}

`, `String url = "jdbc:h2:mem:kolejka;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url)) {
    connection.createStatement().execute("CREATE TABLE zadania (nr INT PRIMARY KEY, kto VARCHAR(5)); INSERT INTO zadania (nr) SELECT x FROM SYSTEM_RANGE(1, 30)");
    List<Integer> taken = Collections.synchronizedList(new ArrayList<>());
    try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
        for (String worker : List.of("Ala", "Olek", "Ewa")) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                for (Integer number = take(own, worker); number != null; number = take(own, worker)) taken.add(number);
            }
            return null;
        });
    }
    System.out.println("wzięto " + taken.size() + ", różnych " + new HashSet<>(taken).size()); // 30, 30
}
// PostgreSQL ma na to gotowe: SELECT … FOR UPDATE SKIP LOCKED.`) },
    20: { prompt: 'Zarezerwuj miejsce w kinie na 10 minut. Po tym czasie może je wziąć ktoś inny, a opłacone zostaje na zawsze.', hint: 'WHERE NOT oplacone AND (kto IS NULL OR do_kiedy <= teraz).', solution: M("CREATE TABLE miejsca (nr VARCHAR(3) PRIMARY KEY, kto VARCHAR(5), do_kiedy TIMESTAMP, oplacone BOOLEAN DEFAULT FALSE); INSERT INTO miejsca (nr) VALUES ('A1');", `LocalDateTime start = LocalDateTime.of(2026, 5, 1, 18, 0);
System.out.println("18:00 Ala: " + hold(connection, "Ala", start));                   // true
System.out.println("18:05 Olek: " + hold(connection, "Olek", start.plusMinutes(5)));  // false
System.out.println("18:10 Olek: " + hold(connection, "Olek", start.plusMinutes(10))); // true
System.out.println("18:11 Ala płaci: " + pay(connection, "Ala", start.plusMinutes(11)));   // false, już nie jej miejsce
System.out.println("18:12 Olek płaci: " + pay(connection, "Olek", start.plusMinutes(12))); // true
System.out.println("20:00 Ala: " + hold(connection, "Ala", start.plusHours(2)));      // false`, POM + `static boolean hold(Connection connection, String who, LocalDateTime now) throws SQLException {
    return update(connection, "UPDATE miejsca SET kto = ?, do_kiedy = ? WHERE nr = 'A1' AND NOT oplacone AND (kto IS NULL OR do_kiedy <= ?)", who, now.plusMinutes(10), now) == 1;
}

static boolean pay(Connection connection, String who, LocalDateTime now) throws SQLException {
    return update(connection, "UPDATE miejsca SET oplacone = TRUE WHERE nr = 'A1' AND NOT oplacone AND kto = ? AND do_kiedy > ?", who, now) == 1;
}

`) },
    21: { prompt: 'Doprowadź do zakleszczenia dwóch przelewów w przeciwne strony, a potem je usuń stałą kolejnością kont.', hint: 'Każda transakcja blokuje pierwsze konto i czeka na drugie. Zawsze zaczynaj od mniejszego numeru.', solution: A(POM + `static int run(boolean ordered) throws Exception {
    String url = "jdbc:h2:mem:przelewy" + ordered + ";DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=3000";
    try (Connection connection = DriverManager.getConnection(url)) {
        connection.createStatement().execute("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); INSERT INTO konta VALUES (1, 100), (2, 100)");
        CyclicBarrier bothStarted = new CyclicBarrier(2);
        AtomicInteger failed = new AtomicInteger();
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            for (int[] pair : new int[][]{{1, 2}, {2, 1}}) pool.submit(() -> {
                try (Connection own = DriverManager.getConnection(url)) {
                    own.setAutoCommit(false);
                    int from = pair[0], to = pair[1];
                    int first = ordered ? Math.min(from, to) : from, second = first == from ? to : from;
                    if (ordered) bothStarted.await();
                    update(own, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", first == from ? -10 : 10, first);
                    if (!ordered) bothStarted.await(); // każdy trzyma już jedno konto
                    update(own, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", second == from ? -10 : 10, second);
                    own.commit();
                } catch (SQLException e) {
                    failed.incrementAndGet(); // zamknięcie połączenia cofa resztę
                }
                return null;
            });
        }
        System.out.println("suma " + number(connection, "SELECT SUM(saldo) FROM konta")); // zawsze 200
        return failed.get();
    }
}

`, `System.out.println("dowolna kolejność, przerwanych: " + run(false)); // co najmniej 1
System.out.println("od mniejszego numeru, przerwanych: " + run(true)); // 0`) },
    22: { prompt: 'Napraw zapisane sumy zamówień na podstawie pozycji. Zmień tylko te, które się nie zgadzają.', hint: 'COALESCE(SUM(…), 0), bo zamówienie może nie mieć pozycji.', solution: M('CREATE TABLE zamowienia (nr INT PRIMARY KEY, suma INT); INSERT INTO zamowienia VALUES (1, 30), (2, 99), (3, NULL);\nCREATE TABLE pozycje (nr INT, kwota INT); INSERT INTO pozycje VALUES (1, 10), (1, 20), (2, 50);', `String real = "(SELECT COALESCE(SUM(p.kwota), 0) FROM pozycje p WHERE p.nr = z.nr)";
System.out.println("do poprawy: " + texts(connection, "SELECT z.nr FROM zamowienia z WHERE z.suma IS DISTINCT FROM " + real + " ORDER BY z.nr")); // [2, 3]
System.out.println("poprawiono " + update(connection, "UPDATE zamowienia z SET suma = " + real + " WHERE z.suma IS DISTINCT FROM " + real)); // 2
System.out.println("sumy " + texts(connection, "SELECT suma FROM zamowienia ORDER BY nr")); // [30, 50, 0]`, POM) },
    23: { prompt: 'Dodaj punkty i od razu przelicz poziom: od 100 srebrny, od 500 złoty. Pokaż typowy błąd ze starą wartością.', hint: 'Po prawej stronie SET kolumna ma wartość sprzed zmiany.', solution: M("CREATE TABLE gracze (id INT PRIMARY KEY, punkty INT, poziom VARCHAR(10)); INSERT INTO gracze VALUES (1, 90, 'zwykly'), (2, 90, 'zwykly');", `String level = "CASE WHEN %1$s >= 500 THEN 'zloty' WHEN %1$s >= 100 THEN 'srebrny' ELSE 'zwykly' END";
update(connection, "UPDATE gracze SET punkty = punkty + 20, poziom = " + String.format(level, "punkty") + " WHERE id = 1");      // liczy z 90
update(connection, "UPDATE gracze SET punkty = punkty + 20, poziom = " + String.format(level, "punkty + 20") + " WHERE id = 2"); // liczy ze 110
texts(connection, "SELECT id || ': ' || punkty || ' ' || poziom FROM gracze ORDER BY id").forEach(System.out::println); // zwykly, srebrny
// Jeszcze prościej: nie zapisuj poziomu, tylko licz go przy odczycie albo w kolumnie GENERATED.`, POM) },
    24: { prompt: 'Zmień login. Zajęty ma dać komunikat, a zapisanie własnego obecnego loginu ma przejść.', hint: '23505 z bazy. Nie sprawdzaj wcześniej.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, login VARCHAR(10) UNIQUE); INSERT INTO konta VALUES (1, 'ala'), (2, 'olek');", `System.out.println("ala: " + rename(connection, 1, "ala"));   // zapisane, to jej własny
System.out.println("olek: " + rename(connection, 1, "olek")); // zajęty
System.out.println("ala2: " + rename(connection, 1, "ala2"));
System.out.println("ala: " + rename(connection, 2, "ala"));   // zwolniony, więc wolno
// W prawdziwym serwisie zwolniony login warto przetrzymać, żeby nikt się nie podszył.`, POM + `static String rename(Connection connection, int id, String login) throws SQLException {
    try {
        return update(connection, "UPDATE konta SET login = ? WHERE id = ?", login, id) == 1 ? "zapisane" : "nie ma konta";
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) return "zajęty";
        throw e;
    }
}

`) },
    25: { prompt: 'Zapisuj „ostatnio widziano”, ale najwyżej raz na 5 minut. Policz zapisy przy stu kliknięciach.', hint: 'WHERE widziano <= teraz minus 5 minut.', solution: M("CREATE TABLE konta (id INT PRIMARY KEY, widziano TIMESTAMP); INSERT INTO konta VALUES (1, TIMESTAMP '2026-05-01 09:00:00');", `LocalDateTime start = LocalDateTime.of(2026, 5, 1, 10, 0);
int writes = 0;
for (int click = 0; click < 100; click++) {
    LocalDateTime now = start.plusSeconds(click * 10L); // klik co 10 sekund
    writes += update(connection, "UPDATE konta SET widziano = ? WHERE id = 1 AND widziano <= ?", now, now.minusMinutes(5));
}
System.out.println("kliknięć 100, zapisów " + writes);                                  // 4: 10:00, 10:05, 10:10, 10:15
System.out.println("ostatnio " + texts(connection, "SELECT FORMATDATETIME(widziano, 'HH:mm') FROM konta").get(0)); // 10:15`, POM) },
    26: { prompt: 'Wyślij wiele różnych zmian naraz paczką i sprawdź, które wiersze nie istniały.', hint: 'addBatch i executeBatch oddają tablicę wyników w tej samej kolejności.', solution: M('CREATE TABLE produkty (id INT PRIMARY KEY, cena INT); INSERT INTO produkty VALUES (1, 10), (2, 20), (3, 30);', `Map<Integer, Integer> prices = new TreeMap<>(Map.of(1, 11, 3, 33, 8, 88));
connection.setAutoCommit(false);
try (PreparedStatement statement = connection.prepareStatement("UPDATE produkty SET cena = ? WHERE id = ?")) {
    for (var change : prices.entrySet()) {
        statement.setInt(1, change.getValue());
        statement.setInt(2, change.getKey());
        statement.addBatch();
    }
    int[] results = statement.executeBatch();
    List<Integer> ids = new ArrayList<>(prices.keySet()), missing = new ArrayList<>();
    for (int i = 0; i < results.length; i++) if (results[i] == 0) missing.add(ids.get(i));
    System.out.println(Arrays.toString(results) + ", brakuje " + missing); // [1, 1, 0], [8]
}
connection.commit();
System.out.println(texts(connection, "SELECT cena FROM produkty ORDER BY id")); // [11, 20, 33]`, POM) },
    27: { prompt: 'Napisz ponawianie całej transakcji, gdy baza przerwie ją z powodu konfliktu. Inne błędy mają wyjść od razu.', hint: 'SQLState 40001 albo 40P01. Przed ponowieniem rollback() i krótka przerwa.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY, saldo INT); INSERT INTO konta VALUES (1, 100);', `int[] attempts = {0};
retry(connection, 5, () -> {
    attempts[0]++;
    update(connection, "UPDATE konta SET saldo = saldo - 10 WHERE id = 1");
    if (attempts[0] < 3) throw new SQLException("udawane zakleszczenie", "40001");
});
System.out.println("prób " + attempts[0] + ", saldo " + number(connection, "SELECT saldo FROM konta")); // 3, 90: nieudane próby cofnięte
attempts[0] = 0;
try {
    retry(connection, 5, () -> {
        attempts[0]++;
        update(connection, "UPDATE konta SET nie_ma = 1");
    });
} catch (SQLException e) {
    System.out.println("błąd " + e.getSQLState() + " po próbach: " + attempts[0]); // 42S22, 1
}`, POM + `interface Work {
    void run() throws SQLException;
}

static void retry(Connection connection, int max, Work work) throws Exception {
    connection.setAutoCommit(false);
    for (int attempt = 1; ; attempt++) {
        try {
            work.run();
            connection.commit();
            return;
        } catch (SQLException e) {
            connection.rollback();
            boolean conflict = "40001".equals(e.getSQLState()) || "40P01".equals(e.getSQLState()); // 40P01: zakleszczenie w PostgreSQL
            if (!conflict || attempt == max) throw e;
            Thread.sleep(attempt * 10L + ThreadLocalRandom.current().nextInt(10)); // losowo, żeby się znów nie spotkać
        }
    }
}

`, ['java.util.concurrent.ThreadLocalRandom']) },
    28: { prompt: 'Zmień kod działu, na który wskazują pracownicy. Porównaj zwykły klucz obcy i ON UPDATE CASCADE.', hint: 'Zwykły klucz odmówi. Najlepiej, gdy klucz nigdy się nie zmienia.', solution: M("CREATE TABLE dzialy (kod VARCHAR(3) PRIMARY KEY); INSERT INTO dzialy VALUES ('IT');\nCREATE TABLE sztywni (imie VARCHAR(5), dzial VARCHAR(3) REFERENCES dzialy); INSERT INTO sztywni VALUES ('Ala', 'IT');\nCREATE TABLE gietcy (imie VARCHAR(5), dzial VARCHAR(3) REFERENCES dzialy ON UPDATE CASCADE); INSERT INTO gietcy VALUES ('Olek', 'IT');", `try {
    update(connection, "UPDATE dzialy SET kod = 'INF' WHERE kod = 'IT'");
} catch (SQLException e) {
    System.out.println("odmowa " + e.getSQLState()); // 23503, przez pracownicę Alę
}
update(connection, "DELETE FROM sztywni");
System.out.println("zmieniono " + update(connection, "UPDATE dzialy SET kod = 'INF' WHERE kod = 'IT'")
        + ", dział Olka " + texts(connection, "SELECT dzial FROM gietcy")); // 1, [INF]
// Lepiej: numer jako klucz, a kod to zwykła kolumna UNIQUE. Wtedy zmieniasz jeden wiersz.`, POM) },
    29: { prompt: 'Scal dwa konta tej samej osoby: przepnij zamówienia, zsumuj punkty, a stare konto oznacz jako scalone.', hint: 'Trzy UPDATE w jednej transakcji. Drugie wywołanie nie może dodać punktów jeszcze raz.', solution: M('CREATE TABLE konta (id INT PRIMARY KEY, punkty INT, scalone_z INT); INSERT INTO konta (id, punkty) VALUES (1, 100), (2, 40);\nCREATE TABLE zamowienia (nr INT, konto INT REFERENCES konta); INSERT INTO zamowienia VALUES (10, 1), (11, 2), (12, 2);', `System.out.println(merge(connection, 2, 1)); // scalone, zamówień 2
System.out.println(merge(connection, 2, 1)); // już scalone
System.out.println(texts(connection, "SELECT id || ': ' || punkty FROM konta ORDER BY id")); // [1: 140, 2: 0]`, POM + `static String merge(Connection connection, int from, int to) throws SQLException {
    if (from == to) throw new IllegalArgumentException("To jest to samo konto");
    connection.setAutoCommit(false);
    try {
        List<String> points = texts(connection, "SELECT punkty FROM konta WHERE id = ? AND scalone_z IS NULL FOR UPDATE", from);
        if (points.isEmpty()) {
            connection.rollback();
            return "konto " + from + " nie istnieje albo jest już scalone";
        }
        int orders = update(connection, "UPDATE zamowienia SET konto = ? WHERE konto = ?", to, from);
        if (update(connection, "UPDATE konta SET punkty = punkty + ? WHERE id = ? AND scalone_z IS NULL", Integer.valueOf(points.get(0)), to) != 1) throw new SQLException("Nie ma konta " + to);
        update(connection, "UPDATE konta SET punkty = 0, scalone_z = ? WHERE id = ?", to, from);
        connection.commit();
        return "scalone, przepiętych zamówień " + orders;
    } catch (SQLException e) {
        connection.rollback();
        throw e;
    }
}

`) },
    30: { prompt: 'Zbuduj obsługę zamówienia: opłać, wyślij, zwróć. Pilnuj statusu i wersji, zdejmuj i oddawaj towar, pisz historię.', hint: 'Jedna metoda step w transakcji. Najpierw status z wersją, potem magazyn, na końcu historia.', solution: M("CREATE TABLE produkty (id INT PRIMARY KEY, sztuk INT); INSERT INTO produkty VALUES (1, 3);\nCREATE TABLE zamowienia (nr INT PRIMARY KEY, produkt INT, ile INT, status VARCHAR(10), wersja INT); INSERT INTO zamowienia VALUES (1, 1, 2, 'nowe', 1), (2, 1, 2, 'nowe', 1);\nCREATE TABLE historia (nr INT, zmiana VARCHAR(30));", `Orders orders = new Orders(connection);
System.out.println("opłać 1: " + orders.step(1, 1, "nowe", "oplacone", -1));     // ok, zostaje 1 sztuka
System.out.println("opłać 2: " + orders.step(2, 1, "nowe", "oplacone", -1));     // za mało towaru
System.out.println("wyślij 1: " + orders.step(1, 1, "oplacone", "wyslane", 0));  // konflikt, wersja jest już 2
System.out.println("wyślij 1: " + orders.step(1, 2, "oplacone", "wyslane", 0));  // ok
System.out.println("zwróć 1: " + orders.step(1, 3, "wyslane", "zwrocone", 1));   // ok, 2 sztuki wracają
System.out.println("zwróć 1: " + orders.step(1, 3, "wyslane", "zwrocone", 1));   // konflikt, drugi klik nic nie doda
System.out.println("sztuk " + number(connection, "SELECT sztuk FROM produkty") + ", status 2: " + texts(connection, "SELECT status FROM zamowienia WHERE nr = 2")); // 3, [nowe]
System.out.println(texts(connection, "SELECT nr || ' ' || zmiana FROM historia"));`, POM + `record Orders(Connection connection) {
    // stock: -1 zdejmuje towar z magazynu, 1 oddaje, 0 nic nie robi
    String step(int number, int version, String from, String to, int stock) throws SQLException {
        connection.setAutoCommit(false);
        try {
            if (update(connection, "UPDATE zamowienia SET status = ?, wersja = wersja + 1 WHERE nr = ? AND wersja = ? AND status = ?", to, number, version, from) == 0) {
                throw new IllegalStateException("konflikt, odśwież zamówienie");
            }
            if (stock != 0) {
                int count = stock * number(connection, "SELECT ile FROM zamowienia WHERE nr = ?", number);
                if (update(connection, "UPDATE produkty SET sztuk = sztuk + ? WHERE id = (SELECT produkt FROM zamowienia WHERE nr = ?) AND sztuk + ? >= 0", count, number, count) == 0) {
                    throw new IllegalStateException("za mało towaru");
                }
            }
            update(connection, "INSERT INTO historia VALUES (?, ?)", number, from + " -> " + to);
            connection.commit();
            return "ok";
        } catch (SQLException | IllegalStateException e) {
            connection.rollback(); // cofa też zmianę statusu
            return e.getMessage();
        }
    }
}

`) },
  },
  quiz: {
    1: Q('A', 'Co zwraca executeUpdate() po UPDATE?', ['Liczbę wierszy pasujących do WHERE', 'true lub false', 'Nową wartość', 'Listę zmienionych wierszy z tabeli'], 'To jedyny znak, czy polecenie w ogóle coś trafiło.'),
    2: Q('D', 'UPDATE … WHERE id = 99 zwrócił 0. Co to znaczy?', ['Błąd składni', 'Zmieniono wiersz nr 0', 'Baza jest zajęta', 'Nie ma wiersza o numerze 99'], 'Dla bazy to zwykła sytuacja, więc wyjątku nie będzie. Zareagować musi program.'),
    3: Q('C', 'Nie było wyjątku. Czy e-mail na pewno się zmienił?', ['Tak', 'Tak, jeśli to PostgreSQL', 'Nie, trzeba sprawdzić liczbę wierszy', 'Nie, trzeba wysłać polecenie dwa razy'], 'Brak wyjątku znaczy tylko, że polecenie było poprawne.'),
    4: Q('A', 'Program nie patrzy na wynik executeUpdate(). Co zobaczy użytkownik?', ['„Zapisano”, choć nic się nie zmieniło', 'Błąd 500', 'Pustą stronę', 'Prośbę o ponowne zalogowanie się'], 'Taki błąd wychodzi po tygodniach i trudno go odtworzyć.'),
    5: Q('B', 'Jak jednym UPDATE zmienić telefon i adres?', ['SET telefon = ? AND adres = ?', 'SET telefon = ?, adres = ?', 'Nie da się', 'SET (telefon = ?) SET (adres = ?)'], 'Przecinek. AND w tym miejscu tworzy jedno wyrażenie logiczne i psuje dane lub daje błąd.'),
    6: Q('A', "UPDATE produkty SET cena = 5 WHERE dzial = 'nabial'. Ile wierszy zmieni?", ['Wszystkie z tego działu', 'Jeden', 'Pierwszy znaleziony', 'Żadnego, bo trzeba podać numer'], 'Każdy pasujący. Przy zmianie jednego wiersza używaj klucza.'),
    7: Q('B', 'Wiersz ma cenę 5, a Ty ustawiasz 5. Co zwróci H2 i PostgreSQL?', ['0', '1', '-1', 'Wyjątek o braku zmian w wierszu'], 'Liczą wiersze pasujące. Zero dostaniesz, gdy dodasz do WHERE: cena <> 5.'),
    8: Q('D', 'Zmieniasz login na taki, który ma już ktoś inny. Kolumna jest UNIQUE. Co się stanie?', ['Loginy się zamienią', 'Zwróci 0', 'Tamten login zniknie', 'SQLException z kodem 23505'], 'Obsłuż go jak przy INSERT: „ten login jest zajęty”.'),
    9: Q('C', 'Co robi SET cena = cena * 1.10?', ['Ustawia 1.10', 'Dodaje 1.10', 'Podnosi każdą pasującą cenę o 10%', 'Zmienia cenę tylko w wyniku zapytania'], 'Po prawej stronie jest wartość sprzed zmiany, osobna dla każdego wiersza.'),
    10: Q('D', 'Czemu SET n = n + 1 jest lepsze niż odczyt i zapis z Javy?', ['Krótsze', 'Nie wymaga WHERE', 'Działa bez połączenia', 'Nikt nie wejdzie między odczyt a zapis'], 'Baza blokuje wiersz na czas zmiany, więc druga osoba liczy od nowej wartości.'),
    11: ZL('D', 'Co wypisze:', ['0', '1', '2', '3'], 'Bez WHERE zmieniają się wszystkie wiersze.', 'UPDATE produkty SET cena = 9'),
    12: ZL('D', 'Co wypisze:', ['1', 'null', 'Błąd', '0'], 'Nie ma produktu 7, a baza nie uważa tego za błąd.', 'UPDATE produkty SET cena = 9 WHERE id = 7'),
    13: PO('B', 'Co wypisze:', ['4', '6', '2', '42'], 'Prawa strona liczy ze starej ceny: 4 + 2.', 'UPDATE produkty SET cena = cena + 2 WHERE id = 1', 'SELECT cena FROM produkty WHERE id = 1'),
    14: PO('C', 'Chleb nie ma wpisanej liczby sztuk. Co wypisze:', ['5', '0', 'null', 'Błąd'], 'NULL + 5 to dalej NULL. Pomoże COALESCE(sztuk, 0) + 5.', 'UPDATE produkty SET sztuk = sztuk + 5 WHERE id = 3', 'SELECT sztuk FROM produkty WHERE id = 3'),
    15: ZL('D', 'Kolumna sztuk ma CHECK (sztuk >= 0). Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'Zapisze -1', 'SQLException'], 'Ser ma 0 sztuk, więc wyszłoby -1. CHECK to ostatnia obrona.', 'UPDATE produkty SET sztuk = sztuk - 1 WHERE id = 2', { ocz: 'BLAD 23513' }),
    16: ZL('A', 'Co wypisze:', ['0', '1', '-1', 'Błąd'], 'Ser ma 0 sztuk, warunek nie pasuje i nic się nie zmienia. Zero czytasz jako „brak towaru”.', 'UPDATE produkty SET sztuk = sztuk - 1 WHERE id = 2 AND sztuk >= 1'),
    17: ZL('A', 'Chleb ma NULL w kolumnie sztuk. Co wypisze:', ['2', '3', '1', '0'], 'Mleko i ser mają sztuk różne od 5. NULL <> 5 nie jest prawdą, więc chleb odpada.', 'UPDATE produkty SET cena = 1 WHERE sztuk <> 5'),
    18: PO('A', 'Co wypisze:', ['10', '4', 'null', 'Błąd'], 'Obie strony widzą stare wartości, więc kolumny zamieniły się miejscami.', 'UPDATE produkty SET cena = sztuk, sztuk = cena WHERE id = 1', 'SELECT cena FROM produkty WHERE id = 1'),
    19: ZL('A', 'Kolumna nazwa jest UNIQUE. Co się stanie?', ['SQLException', 'Wypisze 1', 'Wypisze 2', 'Oba produkty będą się nazywać ser'], 'Nazwa „ser” jest zajęta przez produkt 2.', "UPDATE produkty SET nazwa = 'ser' WHERE id = 1", { ocz: 'BLAD 23505' }),
    20: PO('B', 'Nie ma produktu 99. Co wypisze:', ['4', 'null', '0', 'Błąd'], 'Podzapytanie nic nie znalazło, więc dało NULL i skasowało cenę mleka.', 'UPDATE produkty SET cena = (SELECT cena FROM produkty WHERE id = 99) WHERE id = 1', 'SELECT cena FROM produkty WHERE id = 1'),
    21: J('B', 'Co wypisze:', ['9', '4', 'null', '13'], 'rollback() przywrócił cenę sprzed zmiany.', 'connection.setAutoCommit(false);\nStatement statement = connection.createStatement();\nstatement.executeUpdate("UPDATE produkty SET cena = 9 WHERE id = 1");\nconnection.rollback();\nResultSet rows = statement.executeQuery("SELECT cena FROM produkty WHERE id = 1");\nrows.next();\nSystem.out.println(rows.getInt(1));', [PROD]),
    22: J('C', 'Parametry są w złej kolejności. Co wypisze:', ['1', '4', '0', 'Błąd'], 'Szuka produktu o numerze 9, a ustawiłby cenę 1. Dwie liczby łatwo pomylić.', 'PreparedStatement statement = connection.prepareStatement(\n    "UPDATE produkty SET cena = ? WHERE id = ?");\nstatement.setInt(1, 1); // numer produktu\nstatement.setInt(2, 9); // nowa cena\nSystem.out.println(statement.executeUpdate());', [PROD]),
    23: PO('A', 'Co wypisze:', ['24', '29', '4', '20'], 'Suma cen liczy tylko mleko 4 i ser 20, bo chleb ma teraz NULL.', 'UPDATE produkty SET cena = NULL WHERE id = 3', 'SELECT SUM(cena) FROM produkty'),
    24: PO('C', 'Ile kosztuje mleko?', ['4', '10', '20', '5'], 'CASE daje 20 tylko produktowi 1, a pozostałym zostawia ich cenę.', 'UPDATE produkty SET cena = CASE WHEN id = 1 THEN 20 ELSE cena END', 'SELECT cena FROM produkty WHERE id = 1'),
    25: Q('C', 'Ola i Marek edytują tego samego klienta. Marek zapisuje drugi. Bez zabezpieczeń:', ['Marek dostanie błąd', 'Oba zapisy się połączą', 'Zmiana Oli zniknie', 'Baza zapyta, którą wersję zostawić'], 'Formularz Marka wysyła też stary telefon, którego Marek nawet nie dotknął.'),
    26: Q('A', 'Jak wersja wiersza chroni przed zgubioną zmianą?', ['Zapis przechodzi tylko dla wersji, którą widziano', 'Blokuje wiersz na czas edycji', 'Zapisuje obie zmiany', 'Kopiuje całą tabelę przed każdym zapisem'], 'Druga osoba dostaje 0 wierszy i komunikat, że dane są już inne.'),
    27: Q('B', 'Zapis z wersją zwrócił 0. Co pokazać?', ['„Zapisano”', 'Świeże dane i prośbę o sprawdzenie', 'Nic', '„Błąd serwera, spróbuj za godzinę”'], 'W API to 409 Conflict albo 412, gdy używasz nagłówka If-Match.'),
    28: Q('C', 'Czemu blokada optymistyczna nazywa się optymistyczna?', ['Jest szybka', 'Nigdy nie zawodzi', 'Zakłada, że konflikt jest rzadki, i sprawdza na końcu', 'Bo baza sama naprawia wszystkie konflikty'], 'Pesymistyczna, czyli FOR UPDATE, blokuje od razu i każe innym czekać.'),
    29: Q('B', 'Formularz jest otwarty 20 minut. Czemu nie trzymać SELECT … FOR UPDATE?', ['Bo jest za wolny', 'Inni czekaliby cały ten czas', 'Nie działa z formularzami', 'Bo blokuje tylko wiersze usunięte'], 'Połączenie z puli też byłoby zajęte. Do ludzi pasuje wersja.'),
    30: Q('C', '@Version w JPA. Co zrobi Hibernate przy konflikcie?', ['Nadpisze dane', 'Połączy zmiany', 'Rzuci OptimisticLockException', 'Poczeka, aż druga osoba skończy'], 'Pod spodem jest WHERE version = ? i sprawdzenie, czy zmieniono jeden wiersz.'),
    31: Q('A', 'Czy datę zmiany można użyć zamiast wersji?', ['Można, ale dwie zmiany w tej samej chwili się zleją', 'Tak, zawsze jest lepsza', 'Nie, daty nie da się porównać', 'Tylko gdy tabela ma mniej niż 100 wierszy'], 'Liczba rośnie o jeden i nie zależy od dokładności zegara.'),
    32: Q('C', 'Ostatnia sztuka i dwie osoby naraz: UPDATE … WHERE sztuk >= 1. Co się stanie?', ['Obie kupią', 'Żadna nie kupi', 'Jedna dostanie 1, druga 0', 'Obie dostaną wyjątek z bazy danych'], 'Druga czeka na pierwszą, a potem baza sprawdza warunek na nowym stanie.'),
    33: Q('C', 'Zamówienie „anulowane” zostało wysłane. Czego zabrakło?', ['Indeksu', 'Klucza głównego', 'Starego statusu w WHERE', 'Osobnej tabeli na zamówienia anulowane'], "WHERE nr = ? AND status = 'oplacone' nie puściłoby anulowanego."),
    34: Q('B', 'Przelew: zdjęto z konta A, a potem padł program. Co uratuje pieniądze?', ['Ponowne uruchomienie', 'Transakcja obejmująca oba UPDATE', 'Większa pula', 'Zapisanie kwoty w pliku tekstowym'], 'Bez commit() baza cofnie pierwszy krok.'),
    35: Q('D', 'Ktoś wpisał przelew na kwotę -100. Co się stanie bez sprawdzenia?', ['Nic', 'Wyjątek', 'Kwota zamieni się na 100', 'Pieniądze popłyną w odwrotną stronę'], 'saldo - (-100) to dodawanie. Kwotę sprawdź, zanim ruszy transakcja.'),
    36: Q('B', 'Przelew zmienił konto nadawcy, a dla odbiorcy zwrócił 0. Co zrobić?', ['commit()', 'rollback()', 'Powtórzyć drugi UPDATE', 'Zostawić i wysłać e-mail do nadawcy'], 'Nie ma takiego odbiorcy, więc pieniądze by zniknęły.'),
    37: Q('D', 'Dwa przelewy: A→B i B→A naraz. Co grozi?', ['Podwójna kwota', 'Ujemne saldo', 'Zły typ', 'Zakleszczenie: każdy czeka na drugiego'], 'Każda transakcja trzyma jeden wiersz i chce drugiego. Baza przerwie jedną z nich.'),
    38: Q('B', 'Jak uniknąć zakleszczeń przy przelewach?', ['Dłuższy limit czasu', 'Zawsze zmieniać konta w tej samej kolejności', 'Więcej połączeń', 'Wyłączyć transakcje dla małych kwot'], 'Np. od mniejszego numeru. Wtedy jedna osoba po prostu poczeka.'),
    39: Q('D', 'Baza przerwała transakcję z kodem 40001. Co zrobić?', ['Zgłosić awarię', 'Zmienić SQL', 'Zignorować', 'Cofnąć i powtórzyć całą transakcję'], 'To zwykły skutek wielu osób naraz. Powtórz kilka razy z krótką przerwą.'),
    40: Q('C', 'Czemu przy ponawianiu powtarza się całą transakcję, a nie ostatni UPDATE?', ['Tak jest krócej', 'Bo tak chce JDBC', 'Wcześniejsze kroki zostały cofnięte', 'Ostatni UPDATE już się wykonał poprawnie'], 'Odczytane wcześniej dane też mogły się zmienić.'),
    41: Q('B', 'Zapomniano WHERE i zmieniono 5000 kont, bez commit(). Co zrobić?', ['Nic się nie da', 'rollback()', 'Drugi UPDATE', 'Wyłączyć serwer i czekać na kopię'], 'Dlatego ręczne zmiany zaczynaj od BEGIN i sprawdzaj liczbę wierszy.'),
    42: Q('B', 'Co zrobić przed UPDATE na prawdziwej bazie?', ['Usunąć indeksy', 'SELECT z tym samym WHERE', 'Zamknąć połączenia', 'Zmienić nazwę tabeli na próbną'], 'Zobaczysz, które wiersze i ile ich trafi.'),
    43: Q('D', 'Dopuszczasz zmianę jednego wiersza, a UPDATE zmienił 300. Jak to złapać w kodzie?', ['Komentarzem', 'Nie da się', 'Większym limitem czasu', 'Porównać wynik i cofnąć transakcję'], 'Limit zmian to tani bezpiecznik dla narzędzi i skryptów.'),
    44: Q('B', 'Masz zmienić milion wierszy w działającym sklepie. Jak?', ['Jednym UPDATE w południe', 'Porcjami z commit()', 'Po jednym wierszu z przeglądarki', 'Usunąć wszystko i dodać jeszcze raz'], 'Jeden wielki UPDATE trzyma blokady i zmusza innych do czekania.'),
    45: Q('B', 'Zmiana porcjami padła w połowie. Co pozwala ją wznowić?', ['Szczęście', 'Warunek, który pomija zrobione', 'Nowa tabela', 'Uruchomienie wszystkiego od początku'], 'Np. WHERE nowa_kolumna IS NULL: zrobione porcje już tego warunku nie spełniają, więc zostaną same brakujące.'),
    46: Q('B', 'Klient bez punktów ma NULL. SET punkty = punkty + 10 nic nie daje. Jak naprawić?', ['punkty = 10', 'COALESCE(punkty, 0) + 10', 'punkty + NULL', 'Wysłać to samo polecenie dwa razy'], 'NULL + 10 to nadal NULL. COALESCE zamienia brak na 0 przed dodaniem. Na stałe pomoże kolumna NOT NULL DEFAULT 0.'),
    47: Q('A', 'SET punkty = punkty + 20, poziom = CASE WHEN punkty >= 100 …. Punktów było 90. Jaki poziom?', ['Jak dla 90', 'Jak dla 110', 'NULL', 'Zależy od liczby wierszy w tabeli'], 'Po prawej widać stare wartości. MySQL jest wyjątkiem i czyta od lewej do prawej.'),
    48: Q('B', 'Zapisywać poziom gracza czy liczyć go z punktów?', ['Zawsze zapisywać', 'Liczyć, dopóki to proste', 'Zapisywać dwa razy', 'Liczyć tylko raz, przy zakładaniu konta'], 'Dwie kolumny, które mają się zgadzać, kiedyś przestaną.'),
    49: Q('D', 'Pracownik bierze zadanie z kolejki. Jak nie wziąć cudzego?', ['Losować', 'Czekać sekundę', 'Czytać od końca', 'UPDATE … WHERE nr = ? AND kto IS NULL'], 'Wynik 1 to Twoje zadanie, 0 to „ktoś był szybszy”.'),
    50: Q('A', 'Co robi FOR UPDATE SKIP LOCKED?', ['Pomija wiersze zablokowane przez innych', 'Usuwa blokady', 'Czeka bez końca', 'Blokuje całą tabelę na wyłączność'], 'Wielu pracowników bierze z kolejki różne zadania bez czekania na siebie.'),
    51: Q('B', 'Link do zmiany hasła ma działać raz. Gdzie to sprawdzić?', ['W przeglądarce', 'W WHERE tego samego UPDATE, który go zużywa', 'W osobnym SELECT przedtem', 'W treści wysłanej wiadomości e-mail'], 'Osobne sprawdzenie zostawia okienko, w którym link zadziała dwa razy.'),
    52: Q('C', 'Rezerwacja miejsca wygasa po 10 minutach. Czy trzeba programu, który je zwalnia?', ['Tak', 'Tak, co sekundę', 'Nie, wystarczy warunek na czas', 'Nie, miejsca zwalnia sterownik JDBC'], 'Kolejna osoba bierze miejsce, gdy do_kiedy już minęło.'),
    53: Q('C', 'Trzy złe hasła blokują konto. Czemu liczyć próby w SQL?', ['Tak jest ładniej', 'Java nie umie liczyć', 'Wiele prób naraz też się policzy', 'Bo hasła są zapisane w bazie danych'], 'Odczyt i zapis z Javy przepuściłby dziesiątki równoczesnych prób.'),
    54: Q('D', 'Kto zmienił cenę i jaka była? Skąd to wiedzieć?', ['Z logu serwera WWW', 'Z tabeli produktów', 'Nie da się', 'Z tabeli historii pisanej razem ze zmianą'], 'Stara i nowa wartość, osoba i chwila, w tej samej transakcji.'),
    55: Q('A', 'Jak bezpiecznie cofnąć czyjąś zmianę z 12 na 10?', ['SET cena = 10 WHERE id = ? AND cena = 12', 'SET cena = 10', 'SET cena = cena - 2', 'Przywrócić całą bazę z wczorajszej kopii'], 'Jeśli ktoś ustawił już 30, cofnięcie nie zniszczy tej zmiany.'),
    56: Q('D', 'Zapisujesz „ostatnio widziano” przy każdym kliknięciu. Jak ulżyć bazie?', ['Większy dysk', 'Osobna baza', 'Indeks na tej kolumnie', 'Zapisywać najwyżej co kilka minut'], 'Warunek na czas w WHERE i prawie wszystkie zapisy znikają.'),
    57: Q('A', 'Bardzo popularny film, tysiące wyświetleń na sekundę i jeden wiersz z licznikiem. Problem?', ['Wszyscy czekają na ten sam wiersz', 'Licznik się przepełni po minucie', 'Żaden', 'Baza zacznie gubić dodawane liczby'], 'Zbieraj w pamięci lub kolejce i dopisuj paczką, np. co kilka sekund.'),
    58: Q('D', 'Ile wierszy zablokuje UPDATE … WHERE opis LIKE \'%x%\' w PostgreSQL?', ['Całą tabelę', 'Żadnego', 'Pierwszy', 'Te, które zmienia, do końca transakcji'], 'Czytać dalej można. Inni piszący te same wiersze poczekają.'),
    59: Q('C', 'UPDATE wykonany, a druga aplikacja widzi stare dane. Dlaczego?', ['Zepsuta baza', 'Zła kolumna', 'Brakuje commit()', 'UPDATE działa dopiero następnego dnia'], 'Albo druga aplikacja trzyma dane w pamięci podręcznej.'),
    60: Q('D', 'WHERE id = NULL w UPDATE. Ile wierszy zmieni?', ['Wszystkie', 'Te bez numeru', 'Jeden', 'Zero'], 'Porównanie z NULL nie jest prawdą. Szczęście, że nie zmieniło wszystkiego.'),
    61: Q('D', 'Ceny +7% i zaokrąglenie do groszy. Jak podać mnożnik?', ['1.07 jako double', '107', 'Tekst "7%"', 'new BigDecimal("1.07")'], 'I ROUND(…, 2) w SQL, żeby wiadomo było, kto zaokrągla.'),
    62: Q('B', 'Podniesiono ceny o 10%, a potem obniżono o 10%. Co z ceną 100?', ['100', '99', '101', '90, bo obniżka liczy się dwa razy'], '110 × 0,9 = 99. Żeby cofnąć zmianę, zapisz stare ceny.'),
    63: Q('A', 'Skrypt z podwyżką uruchomiono dwa razy. Jak temu zapobiec?', ['Zapisać, że zmiana już się odbyła', 'Uruchamiać go nocą', 'Prosić o uwagę', 'Podzielić podwyżkę na dwie mniejsze'], 'Np. ustaw konkretną cenę zamiast mnożyć albo użyj migracji Flyway.'),
    64: Q('B', 'Cennik ma tylko część produktów. SET cena = (SELECT …) bez WHERE zrobi co?', ['Nic', 'Wpisze NULL reszcie', 'Zostawi resztę', 'Usunie produkty spoza cennika dostawcy'], 'Dodaj WHERE EXISTS albo użyj MERGE.'),
    65: Q('D', 'Podzapytanie w SET oddało dwa wiersze. Co będzie?', ['Weźmie pierwszy', 'Weźmie większy', 'Doda je', 'Błąd'], 'Do jednej kolumny pasuje jedna wartość. Sprawdź, czemu są dwa.'),
    66: Q('C', 'Zmieniasz klucz główny, na który wskazują inne tabele. Co zrobi zwykły klucz obcy?', ['Zmieni wszystko', 'Usunie wskazujące', 'Odmówi', 'Wpisze NULL w tabelach wskazujących'], 'Dlatego kluczem jest zwykle numer, który nic nie znaczy i nigdy się nie zmienia.'),
    67: Q('B', 'Formularz „Mój profil” przysłał pole id. Skąd wziąć numer do WHERE?', ['Z formularza', 'Z sesji zalogowanej osoby', 'Z adresu', 'Z ukrytego pola podpisanego "nie zmieniać"'], 'Inaczej każdy zmieni cudzy profil, wpisując inny numer.'),
    68: Q('A', 'Lista zadań z przeciąganiem. Zmiana z pozycji 5 na 2 dotyczy których wierszy?', ['Pozycji od 2 do 5', 'Tylko 5', 'Tylko 2 i 5', 'Wszystkich, bez względu na długość listy'], 'Trzy schodzą o jeden, a jeden wskakuje na górę.'),
    69: Q('A', 'Jak zamienić wartości dwóch wierszy?', ['Jednym UPDATE z CASE lub podzapytaniem', 'Dwoma UPDATE bez zmiennej', 'Nie da się', 'Usunąć oba i dodać w innej kolejności'], 'Pierwszy z dwóch osobnych UPDATE zatarłby wartość potrzebną drugiemu.'),
    70: Q('A', 'Pozycje na liście mają UNIQUE. Co może przeszkodzić przy przesuwaniu o jeden?', ['Baza sprawdza w trakcie i widzi chwilową powtórkę', 'Nic', 'Pozycja nie może być liczbą', 'UNIQUE zabrania każdej zmiany wiersza'], 'Tak bywa w PostgreSQL. Pomaga DEFERRABLE, czyli sprawdzenie na końcu.'),
    71: Q('B', 'Ola zmieniła telefon, Marek adres. Jak pozwolić na obie zmiany bez konfliktu?', ['Nie da się', 'Zapisywać tylko zmienione pola', 'Dłużej blokować', 'Zapisywać zawsze cały formularz od nowa'], 'Każdy UPDATE dotyka wtedy innej kolumny. Hibernate ma do tego @DynamicUpdate.'),
    72: Q('B', 'Kiedy zapis całego obiektu jest groźniejszy niż jednego pola?', ['Nigdy', 'Gdy obiekt odczytano dawno temu', 'Gdy ma mało pól', 'Gdy tabela ma klucz złożony z liczb'], 'Nadpisujesz też to, czego nikt nie chciał zmieniać.'),
    73: Q('D', 'Test metody changeEmail. Który przypadek najczęściej jest pomijany?', ['Konto istnieje', 'Poprawny e-mail', 'Połączenie działa', 'Konto nie istnieje'], 'Sprawdź też, że inne konta zostały nietknięte.'),
    74: Q('A', 'Test zmienia jedno konto w tabeli, która ma tylko jeden wiersz. Czego nie wykryje?', ['Braku WHERE', 'Złego e-maila', 'Literówki w SQL', 'Braku połączenia z bazą danych'], 'Dodaj drugie konto i sprawdź, że się nie zmieniło.'),
    75: Q('D', 'Metoda API do częściowej zmiany zasobu to:', ['GET', 'DELETE', 'HEAD', 'PATCH'], 'PUT oznacza podmianę całości: brakujące pola też coś znaczą.'),
    76: Q('C', 'Czy PUT z tą samą treścią można bezpiecznie powtórzyć?', ['Nie', 'Tylko raz', 'Tak, wynik będzie taki sam', 'Tylko gdy zasobu wcześniej nie było'], 'SET status = ? daje to samo. SET n = n + 1 już nie.'),
    77: Q('A', 'Żądanie „dodaj 10 punktów” ponowiono po zerwaniu sieci. Jak nie dodać dwa razy?', ['Zapisać klucz żądania w tej samej transakcji', 'Nie ponawiać nigdy', 'Dodać 5 i 5', 'Sprawdzać, czy punktów jest już więcej'], 'UNIQUE na kluczu zatrzyma powtórkę razem z dodaniem punktów.'),
    78: Q('C', 'Jak odczytać wiersz po zmianie w PostgreSQL bez drugiego zapytania?', ['getUpdateCount()', 'executeUpdate() zwróci go sam', 'UPDATE … RETURNING *', 'SELECT dopisany po przecinku do UPDATE'], 'Uruchamiasz przez executeQuery() i czytasz jak SELECT.'),
    79: Q('D', 'Kolumna zmieniono_o. Kto ma ją ustawiać?', ['Użytkownik', 'Przeglądarka', 'Nikt', 'Kod zapisu lub wyzwalacz w bazie'], 'DEFAULT działa tylko przy INSERT, przy UPDATE nic nie robi.'),
    80: Q('B', 'UPDATE w pętli po 10 000 produktów trwa minutę. Co najpierw?', ['Szybszy komputer', 'Jeden UPDATE z warunkiem albo paczka', 'Więcej wątków', 'Usunięcie klucza głównego z tabeli'], 'Większość czasu to podróże i osobne zatwierdzenia.'),
    81: Q('C', 'executeBatch() oddał [1, 0, 1]. Co to znaczy?', ['Błąd', 'Dwie zmiany w pierwszym', 'Druga zmiana nie trafiła w żaden wiersz', 'Pierwsza i trzecia czekają na commit'], 'Kolejność wyników jest taka jak kolejność addBatch().'),
    82: Q('C', 'WHERE LOWER(email) = ? jest wolne na dużej tabeli. Co pomoże?', ['ORDER BY', 'LIMIT 1', 'Indeks na LOWER(email)', 'Zamiana UPDATE na DELETE i INSERT'], 'UPDATE najpierw musi znaleźć wiersz, więc indeks działa jak przy SELECT.'),
    83: Q('D', 'Każdy dodatkowy indeks na zmienianej kolumnie sprawia, że UPDATE jest:', ['Szybszy', 'Bez różnicy', 'Niemożliwy', 'Wolniejszy'], 'Trzeba poprawić też wpis w indeksie.'),
    84: Q('C', 'Po co trzymać transakcję krótko?', ['Dla ładnego kodu', 'Bo commit() drożeje z czasem', 'Żeby inni krócej czekali na blokady', 'Bo po minucie transakcja sama znika'], 'Nie wołaj w środku cudzych serwerów i nie czekaj na człowieka.'),
    85: Q('A', 'W transakcji: UPDATE zamówienia, a potem 10 s czekania na płatność przez internet. Co jest źle?', ['Blokada i połączenie zajęte przez 10 s', 'Nic', 'Płatność musi być pierwsza zawsze', 'UPDATE nie działa razem z internetem'], 'Zapisz „czeka na płatność”, zatwierdź i zadzwoń do banku poza transakcją.'),
    86: Q('A', 'Które polecenie zmieni dokładnie jeden wiersz albo żadnego?', ['WHERE id = ?', 'WHERE imie = ?', 'Bez WHERE', "WHERE miasto = ? AND imie LIKE 'A%'"], 'Klucz główny się nie powtarza, więc pasuje najwyżej jeden wiersz. Inne kolumny mogą mieć tę samą wartość wiele razy.'),
    87: Q('C', 'Zero wierszy przy zmianie statusu. Jak odróżnić „nie ma” od „zły status”?', ['Nie da się', 'Po czasie odpowiedzi', 'Dodatkowym SELECT po numerze', 'Po kodzie SQLState w wyjątku z bazy'], 'Płacisz drugim zapytaniem tylko wtedy, gdy coś poszło nie tak.'),
    88: Q('D', 'Wynik większy od jednego przy zmianie po numerze. Co podejrzewasz?', ['Zły sterownik', 'Za dużą cenę', 'Wolną sieć', 'Brak klucza głównego i powtórzone numery'], 'Prawdziwy klucz nie da więcej niż jednego wiersza. Zrób rollback i sprawdź warunek oraz definicję tabeli.'),
    89: Q('C', 'Która metoda jest najwygodniejsza dla wywołującego?', ['void bez sprawdzania', 'Zwraca Connection', 'Rzuca wyjątek, gdy konta nie ma', 'Zwraca kod SQL, który właśnie wykonała'], 'O zwróconej liczbie łatwo zapomnieć, o wyjątku nie.'),
    90: Q('B', 'Rekrutacja: „co to jest lost update?”', ['Usunięty wiersz', 'Zapis, który nadpisał cudzą zmianę', 'UPDATE bez WHERE', 'Zmiana cofnięta przez rollback()'], 'Dwie osoby czytają to samo, a wygrywa ta, która zapisze później.'),
    91: Q('C', 'Rekrutacja: „blokada optymistyczna czy pesymistyczna?”', ['Zawsze pierwsza', 'Zawsze druga', 'Pierwsza przy rzadkich konfliktach, druga przy częstych', 'Obie naraz, bo jedna sama nie działa'], 'Podaj przykład: formularz klienta i ostatnie miejsce w samolocie.'),
    92: Q('D', 'Rekrutacja: „jak bezpiecznie zwiększyć licznik?”', ['SELECT, +1, UPDATE', 'synchronized w Javie', 'MAX(n) + 1', 'UPDATE … SET n = n + 1'], 'synchronized działa w jednym programie, a serwerów bywa kilka.'),
    93: Q('C', 'Które zdanie jest prawdziwe?', ['UPDATE bez trafienia rzuca wyjątek', 'UPDATE zawsze zmienia jeden wiersz', 'UPDATE może nie zmienić nic i nie zgłosić błędu', 'UPDATE działa dopiero po SELECT'], 'Brak pasujących wierszy to dla bazy zwykły wynik 0, a nie błąd. Dlatego liczbę trzeba sprawdzić w if.'),
    94: Q('D', 'Ułóż bezpieczną ręczną zmianę na produkcji.', ['UPDATE, SELECT, commit', 'commit, UPDATE', 'UPDATE bez WHERE, poprawki', 'SELECT, BEGIN, UPDATE, liczba wierszy, commit'], 'Gdy liczba się nie zgadza, zostaje jeszcze rollback.'),
    95: Q('C', 'Co chroni przed ujemnym stanem, nawet gdy ktoś napisze zły UPDATE?', ['Komentarz', 'Test', 'CHECK (sztuk >= 0)', 'Nazwa kolumny "sztuk_nieujemne"'], 'Warunek w tabeli działa dla każdego programu i skryptu.'),
    96: Q('A', 'Dwa serwery Twojej aplikacji i synchronized wokół zmiany salda. Czy to wystarczy?', ['Nie, każdy serwer ma własną blokadę', 'Tak', 'Tak, jeśli metoda jest statyczna', 'Tak, bo serwery łączy ta sama sieć'], 'Wspólna jest dopiero baza, więc ona musi pilnować.'),
    97: Q('B', 'Co jest źle: UPDATE konta SET saldo = 50 WHERE id = 1 (saldo odczytane minutę temu)?', ['Brakuje średnika', 'Nadpisuje wpłaty z ostatniej minuty', 'Zły typ', 'Nic, tak działa każdy program bankowy'], 'Napisz saldo = saldo - ? albo dodaj warunek na wersję.'),
    98: Q('A', 'Zmiana wymaga trudnego liczenia w Javie. Co wybrać?', ['Wersję i ponawianie', 'Zapis bez warunku', 'Dłuższą przerwę', 'Liczenie w przeglądarce użytkownika'], 'Gdy zapis zwróci 0, odczytujesz od nowa i liczysz jeszcze raz.'),
    99: Q('D', 'Trzy osoby po kolei zwiększają n = 5 poleceniem n = n + 1. Ile wyjdzie?', ['6', '7', '5', '8'], 'Każda liczy od wartości zostawionej przez poprzednią.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Zasady w WHERE, liczenie w SET, a potem sprawdź liczbę wierszy', 'Odczytaj, policz, zapisz', 'Brak wyjątku to sukces', 'Zawsze zapisuj cały obiekt od nowa'], 'Dzięki temu nie ma przerwy, w którą ktoś mógłby wejść.'),
  },
  grafiki: [
    { plik: 'q-wersja', pytania: [25, 26, 27, 30], svg: ['tabele', { title: 'Dwie osoby, jeden formularz',
      alt: 'Ola i Marek widzą wersję 1. Ola zapisuje i wersja rośnie do 2. Zapis Marka z wersją 1 zmienia 0 wierszy.',
      tables: [{ name: 'UPDATE … WHERE id = 7 AND wersja = ?', cols: ['kto', 'wysyła wersję', 'w bazie jest', 'zmienione wiersze'], rows: [['Ola', '1', '1', '1, w bazie już 2'], ['Marek', '1', '2', '0, konflikt'], ['Marek ponownie', '2', '2', '1, w bazie już 3']], cell: { '0,3': 'ok', '1,3': 'no', '2,3': 'ok' } }], note: 'Marek najpierw widzi świeże dane, więc telefon Oli zostaje.' }] },
    { plik: 'q-sztuka', pytania: [16, 32, 95], svg: ['tabele', { title: 'Ostatnia sztuka i dwie osoby',
      alt: 'Pierwszy UPDATE z warunkiem sztuk co najmniej 1 zmienia jeden wiersz, drugi czeka, a potem zmienia zero.',
      tables: [{ name: 'SET sztuk = sztuk - 1 WHERE sztuk >= 1', cols: ['krok', 'Ala', 'Olek', 'sztuk'], rows: [['1', 'UPDATE', '', '1'], ['2', '', 'czeka na Alę', '1'], ['3', 'commit, wynik 1', '', '0'], ['4', '', 'wynik 0', '0']], cell: { '2,1': 'ok', '1,2': 'host', '3,2': 'no' } }], note: 'Po czekaniu baza sprawdza warunek jeszcze raz, już dla zera sztuk.' }] },
    { plik: 'q-zakleszczenie', pytania: [37, 38, 39], svg: ['tabele', { title: 'Dwa przelewy w przeciwne strony',
      alt: 'Bez kolejności każdy trzyma jedno konto i czeka na drugie. Od mniejszego numeru drugi przelew czeka na starcie i nic się nie blokuje.', arrow: false,
      tables: [{ name: 'jak popadnie', cols: ['1 → 2', '2 → 1'], rows: [['trzyma konto 1', 'trzyma konto 2'], ['czeka na 2', 'czeka na 1']], cell: { '1,0': 'no', '1,1': 'no' }, tone: 'no' }, { name: 'od mniejszego numeru', cols: ['1 → 2', '2 → 1'], rows: [['trzyma konto 1', 'czeka na 1'], ['trzyma konto 2', 'czeka na 1'], ['commit', 'rusza']], cell: { '2,0': 'ok', '2,1': 'ok' }, tone: 'ok' }], note: 'Po lewej baza przerwie jedną transakcję. Powtórz ją od początku.' }] },
    { plik: 'q-stare', pytania: [13, 18, 47], svg: ['tabele', { title: 'SET cena = sztuk, sztuk = cena',
      alt: 'Przed zmianą cena 4 i sztuk 10. Obie prawe strony czytają stary wiersz, więc po zmianie cena to 10, a sztuk 4.',
      tables: [{ name: 'stary wiersz', cols: ['cena', 'sztuk'], rows: [['4', '10']], cell: { '0,0': 'net', '0,1': 'host' } }, { name: 'nowy wiersz', cols: ['cena', 'sztuk'], rows: [['10', '4']], cell: { '0,0': 'host', '0,1': 'net' } }], note: 'Wszystko po prawej stronie = pochodzi ze starego wiersza. MySQL jest wyjątkiem.' }] },
    { plik: 'q-cennik', pytania: [20, 64], svg: ['tabele', { title: 'Cennik nie zna produktu B',
      alt: 'Bez WHERE produkt B dostaje NULL zamiast 20. Z WHERE EXISTS cena B zostaje 20.',
      tables: [{ name: 'SET cena = (SELECT … FROM cennik)', cols: ['produkt', 'było', 'w cenniku', 'bez WHERE', 'WHERE EXISTS'], rows: [['A', '10', '11', '11', '11'], ['B', '20', 'brak', 'NULL', '20'], ['C', '30', '30', '30', '30']], cell: { '0,3': 'ok', '0,4': 'ok', '1,3': 'no', '1,4': 'ok' } }], note: 'Podzapytanie bez wyniku to NULL, a nie „zostaw jak było”.' }] },
  ],
};
