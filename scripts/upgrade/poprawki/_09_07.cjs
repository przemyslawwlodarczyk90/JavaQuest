// 09/07 INSERT przez JDBC: nadany numer, dziury w numeracji, duplikaty i wyscigi, zamowienie z pozycjami, import, podwojne klikniecie
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const SKLEP = "CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20) NOT NULL, status VARCHAR(10) DEFAULT 'nowe' NOT NULL);\nCREATE TABLE pozycje (zamowienie_nr INT NOT NULL REFERENCES zamowienia, produkt VARCHAR(20) NOT NULL, sztuk INT CHECK (sztuk > 0));";
const POMOC = `// wykonuje INSERT i oddaje numer nadany przez bazę
static int insert(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            return keys.next() ? keys.getInt(1) : -1;
        }
    }
}

static Object one(Connection connection, String sql, Object... values) throws SQLException { // jedna wartość
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet rows = statement.executeQuery()) {
            return rows.next() ? rows.getObject(1) : null;
        }
    }
}

`;
const UPD = `static int update(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        return statement.executeUpdate();
    }
}

`;
const TZ = `connection.createStatement().execute("CREATE TABLE z (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(9) UNIQUE, status VARCHAR(9) DEFAULT 'nowe')");\n`;
const KT = tab('konta', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE', [[1, 'ala@x.pl'], [2, 'olek@x.pl']]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient dwa razy kliknął „Zamawiam” i dostał dwie paczki. Program zrobił dokładnie to, co mu kazano: dwa razy dodał wiersz. W tej lekcji nauczysz się dodawać dane tak, żeby numer się zgadzał, a powtórka nie szkodziła.' },
    { naglowek: 'Dodawanie rekordu przez PreparedStatement + executeUpdate()', nowyNaglowek: 'INSERT i numer od bazy', tekst: '`INSERT` wysyłasz przez `executeUpdate()`. Numer nowego wiersza zwykle nadaje baza, dzięki kolumnie `GENERATED … AS IDENTITY`. Żeby go poznać, poproś o klucze: `RETURN_GENERATED_KEYS`, a potem `getGeneratedKeys()`.' },
    { naglowek: 'Wygenerowane ID jako numerek z biletomatu', nowyNaglowek: 'Numerek z biletomatu', tekst: 'W urzędzie maszyna wydaje numerki. Nikt nie dostanie takiego samego, nawet gdy dwie osoby wcisną przycisk naraz. Ktoś weźmie numerek i wyjdzie, więc w kolejce będzie dziura. To nic złego: numerek ma być niepowtarzalny, a nie kolejny.' },
    { naglowek: 'Przepływ: INSERT, odczyt ID, użycie ID w kolejnym INSERT-cie', nowyNaglowek: 'Zamówienie i jego pozycje', tekst: 'Numer zamówienia jest potrzebny, żeby zapisać pozycje:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Jedna transakcja, dwie tabele',
      alt: 'Najpierw zapis zamówienia, potem odczyt numeru 57, zapis pozycji z tym numerem i na końcu commit.',
      steps: [{ code: 'INSERT', lines: ['zamówienie', 'bez numeru'], tone: 'net' }, { code: 'klucz', lines: ['getGeneratedKeys', '= 57'], tone: 'vio' }, { code: 'INSERT × 3', lines: ['pozycje', 'z numerem 57'], tone: 'host' }, { code: 'commit', lines: ['wszystko', 'albo nic'], tone: 'ok' }], note: 'Błąd przy pozycji cofa także zamówienie.' }] } },
    { naglowek: 'Podstawowy INSERT z walidacją liczby wierszy', nowyNaglowek: 'Praktyka: dodaj i poznaj numer', tekst: 'Wymieniaj kolumny po nazwie. Pominięte dostaną wartość domyślną:', kod: `String sql = "INSERT INTO zamowienia (klient) VALUES (?)";
try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
    statement.setString(1, "Ala");
    statement.executeUpdate();
    try (ResultSet keys = statement.getGeneratedKeys()) {
        if (!keys.next()) throw new SQLException("Baza nie oddała numeru");
        return keys.getInt(1);
    }
}` },
    { naglowek: 'Odczyt wygenerowanego klucza i jego użycie dalej', nowyNaglowek: 'Praktyka: zajęty e-mail', tekst: 'Nie sprawdzaj wcześniej, czy e-mail jest wolny. Spróbuj dodać i obsłuż odmowę bazy:', kod: `try {
    insert(connection, "INSERT INTO konta (email) VALUES (?)", email);
    return "Konto gotowe";
} catch (SQLIntegrityConstraintViolationException e) {   // nie każdy sterownik ma tę klasę
    if ("23505".equals(e.getSQLState())) return "Ten e-mail jest już zajęty";
    throw e;                                             // inny warunek, np. brak wartości
}` },
    { naglowek: 'Pełny wzorzec create-and-fetch', nowyNaglowek: 'Najpierw sprawdź, potem dodaj? Nie', tekst: 'Między sprawdzeniem a dodaniem ktoś inny może zdążyć:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Dwie rejestracje z tym samym e-mailem',
      alt: 'Obie osoby widzą, że e-mail jest wolny. Bez UNIQUE powstają dwa konta, z UNIQUE druga dostaje błąd 23505.',
      tables: [{ name: 'sprawdź, potem dodaj', cols: ['krok', 'Ala', 'Olek'], rows: [['1', 'SELECT: wolny', ''], ['2', '', 'SELECT: wolny'], ['3', 'INSERT', ''], ['4', '', 'INSERT, duplikat']], cell: { '2,1': 'ok', '3,2': 'no' }, tone: 'no' }, { name: 'z UNIQUE w tabeli', cols: ['krok', 'Ala', 'Olek'], rows: [['1', 'INSERT', ''], ['2', '', 'błąd 23505']], cell: { '0,1': 'ok', '1,2': 'host' }, tone: 'ok' }], note: 'Tylko baza widzi obie osoby naraz.' }] } },
    { naglowek: 'Sekwencja po DELETE, pusty wynik i getSQLState()', nowyNaglowek: 'Praktyka: podwójne kliknięcie', tekst: 'Przeglądarka wysyła z zamówieniem niepowtarzalny klucz. Powtórka trafia na `UNIQUE`:', kod: `CREATE TABLE zamowienia (
    nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    klient VARCHAR(20) NOT NULL,
    klucz_zadania UUID NOT NULL UNIQUE          -- ten sam przy ponowieniu
);

// 23505 na tym kluczu to nie błąd, tylko „już to zrobiliśmy”:
// odczytaj istniejące zamówienie i oddaj jego numer` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Rejestracja, zamówienie, komentarz, wpis w dzienniku.\n- Import pliku od dostawcy z kilkoma złymi liniami.\n- `@GeneratedValue` w JPA: Hibernate robi pod spodem to samo.\n- Pytanie szefa: „czemu brakuje zamówienia numer 1042?”.' },
    { naglowek: 'Pułapka: brak walidacji wyniku getGeneratedKeys()', nowyNaglowek: 'Pułapki', tekst: '- `SELECT MAX(nr)` po dodaniu może oddać numer kogoś innego.\n- Bez `RETURN_GENERATED_KEYS` lista kluczy jest pusta.\n- Nieudany `INSERT` i `rollback()` też zużywają numer.\n- `NULL` wpisany wprost wygrywa z wartością domyślną.\n- `INSERT` bez listy kolumn psuje się po dodaniu nowej kolumny.' },
    { naglowek: 'Odczyt klucza bez sprawdzenia next()', nowyNaglowek: 'Źle: numer wzięty z MAX', tekst: 'Przy jednej osobie działa. Przy dwóch pozycje trafiają do cudzego zamówienia:', kod: `statement.executeUpdate("INSERT INTO zamowienia (klient) VALUES ('Ala')");

// w tej chwili swoje zamówienie dodaje Olek

ResultSet rows = statement.executeQuery("SELECT MAX(nr) FROM zamowienia");
rows.next();
int number = rows.getInt(1);      // numer Olka
addItem(number, "rower");         // rower Ali jedzie do Olka` },
    { naglowek: 'Poprawka: jawne sprawdzenie i czytelny wyjątek', nowyNaglowek: 'Dobrze: numer z własnego INSERT, całość w transakcji', tekst: 'Sterownik oddaje numer dokładnie tego wiersza:', kod: `connection.setAutoCommit(false);
try {
    int number = insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", "Ala");
    for (Item item : items) {
        insert(connection, "INSERT INTO pozycje (zamowienie_nr, produkt, sztuk) VALUES (?, ?, ?)",
                number, item.product(), item.count());
    }
    connection.commit();
    return number;
} catch (SQLException e) {
    connection.rollback();        // nie zostanie zamówienie bez pozycji
    throw e;
}` },
    { naglowek: 'Kiedy walidować, kiedy sięgnąć po transakcję albo batch', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Jeden wiersz: zwykły `INSERT` i odczyt klucza.\n- Kilka powiązanych tabel: jedna transakcja.\n- Kopia lub migawka danych z innej tabeli: `INSERT … SELECT`.\n- Tysiące wierszy: paczki (`addBatch`).\n- Numer potrzebny, zanim wyślesz dane: UUID nadany w Javie.' },
    { naglowek: 'Podsumowanie', tekst: 'Numer wiersza nadaje baza, a Ty odbierasz go przez `getGeneratedKeys()`. Numery nie muszą być kolejne. O niepowtarzalność dba `UNIQUE`, a nie wcześniejsze sprawdzanie. Powiązane wiersze dodawaj w jednej transakcji, a powtórkę rozpoznawaj po kluczu żądania.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dodaj zamówienie, podając tylko klienta. Odczytaj nadany numer i status, który wpisała sama baza.', hint: 'RETURN_GENERATED_KEYS, a status przez SELECT po numerze.', solution: M(SKLEP, `int number = insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", "Ala");
System.out.println("numer " + number + ", status " + one(connection, "SELECT status FROM zamowienia WHERE nr = ?", number)); // 1, nowe`, POMOC) },
    2: { prompt: 'Zapisz zamówienie z pozycjami w jednej transakcji. Pozycja z liczbą sztuk 0 ma cofnąć całość.', hint: 'Numer z pierwszego INSERT trafia do kolejnych. W catch rollback.', solution: M(SKLEP, `System.out.println("Ala: " + order(connection, "Ala", new LinkedHashMap<>(Map.of("mleko", 2, "ser", 1))));
System.out.println("Olek: " + order(connection, "Olek", Map.of("chleb", 0)));
System.out.println("zamówień " + one(connection, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + one(connection, "SELECT COUNT(*) FROM pozycje")); // 1, 2`, POMOC + `static String order(Connection connection, String customer, Map<String, Integer> items) throws SQLException {
    connection.setAutoCommit(false);
    try {
        int number = insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customer);
        for (var item : items.entrySet()) insert(connection, "INSERT INTO pozycje VALUES (?, ?, ?)", number, item.getKey(), item.getValue());
        connection.commit();
        return "zamówienie " + number;
    } catch (SQLException e) {
        connection.rollback();
        return "odrzucone, kod " + e.getSQLState(); // 23513
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    3: { prompt: 'Dodaj trzy zamówienia jednym poleceniem i połącz każdy nadany numer z właściwym klientem.', hint: 'Kluczy jest tyle, ile wierszy. Poproś o kolumny nr i klient przez new String[]{…}.', solution: M(SKLEP, `try (PreparedStatement statement = connection.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?), (?), (?)", new String[]{"NR", "KLIENT"})) {
    List<String> customers = List.of("Ala", "Olek", "Ewa");
    for (int i = 0; i < 3; i++) statement.setString(i + 1, customers.get(i));
    System.out.println("dodano " + statement.executeUpdate());
    Map<String, Integer> numbers = new LinkedHashMap<>();
    try (ResultSet keys = statement.getGeneratedKeys()) {
        while (keys.next()) numbers.put(keys.getString("klient"), keys.getInt("nr"));
    }
    System.out.println(numbers); // {Ala=1, Olek=2, Ewa=3}
}`) },
    4: { prompt: 'Pokaż, skąd biorą się dziury w numeracji: nieudane dodanie, rollback i usunięcie.', hint: 'Zapisuj nadany numer po każdym kroku.', solution: M(SKLEP, `String sql = "INSERT INTO zamowienia (klient) VALUES (?)";
System.out.println("Ala: " + insert(connection, sql, "Ala")); // 1
try {
    insert(connection, sql, (Object) null);
} catch (SQLException e) {
    System.out.println("nieudane, kod " + e.getSQLState()); // zużyło numer 2
}
System.out.println("Olek: " + insert(connection, sql, "Olek")); // 3
connection.setAutoCommit(false);
insert(connection, sql, "Ewa"); // 4
connection.rollback();
connection.setAutoCommit(true);
int last = insert(connection, sql, "Jan"); // 5
System.out.println("Jan: " + last);
update(connection, "DELETE FROM zamowienia WHERE nr = ?", last);
System.out.println("Iga: " + insert(connection, sql, "Iga")); // 6, a nie znowu 5`, POMOC + UPD) },
    5: { prompt: 'Spróbuj sam nadać numer w kolumnie GENERATED ALWAYS, a potem w BY DEFAULT. Co wybrać do zwykłej tabeli?', hint: 'ALWAYS broni przed ręcznym numerem.', solution: M('CREATE TABLE a (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, x INT);\nCREATE TABLE b (nr INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, x INT);', `for (String table : List.of("a", "b")) {
    try {
        update(connection, "INSERT INTO " + table + " (nr, x) VALUES (1, 10)");
        System.out.println(table + ": własny numer przyjęty");
        System.out.println(table + ": następny " + insert(connection, "INSERT INTO " + table + " (x) VALUES (20)"));
    } catch (SQLException e) {
        System.out.println(table + ": " + e.getSQLState()); // a: 90154, b: 23505, licznik nie wie o ręcznym numerze
    }
}
// Do zwykłej tabeli ALWAYS. BY DEFAULT przydaje się przy przenoszeniu starych danych.`, POMOC + UPD) },
    6: { prompt: 'Przenieś stare zamówienia z ich numerami, a potem ustaw licznik tak, by nowe się z nimi nie zderzyły.', hint: 'ALTER TABLE … ALTER COLUMN nr RESTART WITH największy + 1.', solution: M('CREATE TABLE zamowienia (nr INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, klient VARCHAR(20));', `for (var old : new TreeMap<>(Map.of(17, "Ala", 42, "Olek", 43, "Ewa")).entrySet()) {
    update(connection, "INSERT INTO zamowienia (nr, klient) VALUES (?, ?)", old.getKey(), old.getValue());
}
int next = (Integer) one(connection, "SELECT MAX(nr) FROM zamowienia") + 1; // tu MAX jest w porządku, nikt inny nie pisze
try (Statement statement = connection.createStatement()) {
    statement.execute("ALTER TABLE zamowienia ALTER COLUMN nr RESTART WITH " + next);
}
System.out.println("nowe zamówienie: " + insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", "Jan")); // 44`, POMOC + UPD) },
    7: { prompt: 'Zamień błędy bazy przy dodawaniu konta na komunikaty dla ludzi: zajęty e-mail, brak pola, za długi, wiek poniżej 13.', hint: '23505, 23502, 22001, 23513.', solution: M('CREATE TABLE konta (email VARCHAR(20) NOT NULL UNIQUE, wiek INT CHECK (wiek >= 13));', `Object[][] forms = {{"ala@x.pl", 20}, {"ala@x.pl", 30}, {null, 20}, {"bardzo.dlugi.adres@example.com", 20}, {"ola@x.pl", 9}};
for (Object[] form : forms) System.out.println(form[0] + ", " + form[1] + ": " + register(connection, form));`, UPD + `static String register(Connection connection, Object[] form) throws SQLException {
    try {
        update(connection, "INSERT INTO konta (email, wiek) VALUES (?, ?)", form);
        return "konto gotowe";
    } catch (SQLException e) {
        return switch (e.getSQLState()) {
            case "23505" -> "ten e-mail jest już zajęty";
            case "23502" -> "podaj e-mail";
            case "22001" -> "e-mail może mieć najwyżej 20 znaków";
            case "23513" -> "konto można założyć od 13 lat";
            default -> throw e; // awaria to nie wina użytkownika
        };
    }
}

`) },
    8: { prompt: 'Sprawdź formularz w Javie, zanim cokolwiek wyślesz. Pokaż wszystkie błędy naraz, a nie pierwszy z brzegu.', hint: 'Lista błędów. Bazę i tak zostaw jako ostatnią obronę.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(30) NOT NULL, cena DECIMAL(8,2) NOT NULL CHECK (cena > 0), sztuk INT NOT NULL);', `record Form(String name, String price, String count) { }
for (Form form : List.of(new Form(" rower ", "899.90", "3"), new Form("", "-5", "dwa"))) {
    List<String> errors = new ArrayList<>();
    String name = form.name().strip();
    if (name.isEmpty() || name.length() > 30) errors.add("nazwa: od 1 do 30 znaków");
    BigDecimal price = null;
    Integer count = null;
    try {
        price = new BigDecimal(form.price());
        if (price.signum() <= 0) errors.add("cena: musi być większa od zera");
    } catch (NumberFormatException e) {
        errors.add("cena: to nie jest liczba");
    }
    try {
        count = Integer.valueOf(form.count());
    } catch (NumberFormatException e) {
        errors.add("sztuk: to nie jest liczba całkowita");
    }
    if (errors.isEmpty()) System.out.println("dodano " + update(connection, "INSERT INTO produkty VALUES (?, ?, ?)", name, price, count));
    else System.out.println("popraw: " + errors);
}`, UPD) },
    9: { prompt: 'Zabezpiecz zamówienie przed podwójnym kliknięciem: ten sam klucz żądania ma oddać ten sam numer.', hint: 'Kolumna UUID z UNIQUE. Po 23505 odczytaj istniejące zamówienie.', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20), klucz UUID NOT NULL UNIQUE);', `UUID click = UUID.randomUUID(); // przeglądarka losuje go raz, przy otwarciu formularza
System.out.println("pierwsze kliknięcie: " + order(connection, "Ala", click));
System.out.println("drugie kliknięcie: " + order(connection, "Ala", click));
System.out.println("nowe zamówienie: " + order(connection, "Ala", UUID.randomUUID()));
System.out.println("w bazie: " + one(connection, "SELECT COUNT(*) FROM zamowienia")); // 2`, POMOC + `static int order(Connection connection, String customer, UUID key) throws SQLException {
    try {
        return insert(connection, "INSERT INTO zamowienia (klient, klucz) VALUES (?, ?)", customer, key);
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        return (Integer) one(connection, "SELECT nr FROM zamowienia WHERE klucz = ?", key);
    }
}

`) },
    10: { prompt: 'Osiem wątków naraz rejestruje ten sam e-mail. Porównaj „sprawdź, potem dodaj” bez UNIQUE i samo dodanie z UNIQUE.', hint: 'CyclicBarrier po sprawdzeniu pokaże wyścig za każdym razem.', solution: A(POMOC + UPD, `String url = "jdbc:h2:mem:wyscig;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement()) {
    statement.execute("CREATE TABLE bez (email VARCHAR(20))");
    statement.execute("CREATE TABLE pilnowane (email VARCHAR(20) UNIQUE)");
    CyclicBarrier together = new CyclicBarrier(8);
    AtomicInteger refused = new AtomicInteger();
    try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 8; i++) pool.submit(() -> {
            try (Connection own = DriverManager.getConnection(url)) {
                boolean free = one(own, "SELECT 1 FROM bez WHERE email = ?", "ala@x.pl") == null;
                together.await(); // wszyscy już wiedzą, że „wolne”
                if (free) update(own, "INSERT INTO bez VALUES (?)", "ala@x.pl");
                try {
                    update(own, "INSERT INTO pilnowane VALUES (?)", "ala@x.pl");
                } catch (SQLException e) {
                    refused.incrementAndGet();
                }
            }
            return null;
        });
    }
    System.out.println("sprawdzanie: kont " + one(connection, "SELECT COUNT(*) FROM bez"));      // 8
    System.out.println("UNIQUE: kont " + one(connection, "SELECT COUNT(*) FROM pilnowane") + ", odmów " + refused); // 1, 7
}`) },
    11: { prompt: 'Pokaż, że SELECT MAX(nr) po dodaniu potrafi oddać numer kogoś innego. Porównaj z getGeneratedKeys().', hint: 'Dwa połączenia. Drugie dodaje między INSERT a SELECT.', solution: A(POMOC, `String url = "jdbc:h2:mem:sklep";
try (Connection ala = DriverManager.getConnection(url); Connection olek = DriverManager.getConnection(url)) {
    ala.createStatement().execute("CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20))");
    int mine = insert(ala, "INSERT INTO zamowienia (klient) VALUES (?)", "Ala");
    insert(olek, "INSERT INTO zamowienia (klient) VALUES (?)", "Olek"); // akurat teraz
    System.out.println("z klucza " + mine + " należy do " + one(ala, "SELECT klient FROM zamowienia WHERE nr = ?", mine)); // Ala
    Object max = one(ala, "SELECT MAX(nr) FROM zamowienia");
    System.out.println("z MAX " + max + " należy do " + one(ala, "SELECT klient FROM zamowienia WHERE nr = ?", max)); // Olek
}`) },
    12: { prompt: 'Nadaj identyfikatory w Javie (UUID) i zbuduj zamówienie z pozycjami, zanim cokolwiek trafi do bazy.', hint: 'Znając numer wcześniej, nie musisz czytać kluczy.', solution: M('CREATE TABLE zamowienia (id UUID PRIMARY KEY, klient VARCHAR(20));\nCREATE TABLE pozycje (id UUID PRIMARY KEY, zamowienie_id UUID NOT NULL REFERENCES zamowienia, produkt VARCHAR(20));', `UUID order = UUID.randomUUID();
Map<UUID, String> items = new LinkedHashMap<>();
for (String product : List.of("mleko", "ser")) items.put(UUID.randomUUID(), product);
connection.setAutoCommit(false);
update(connection, "INSERT INTO zamowienia VALUES (?, ?)", order, "Ala");
for (var item : items.entrySet()) update(connection, "INSERT INTO pozycje VALUES (?, ?, ?)", item.getKey(), order, item.getValue());
connection.commit();
System.out.println("pozycji dla tego zamówienia: " + one(connection, "SELECT COUNT(*) FROM pozycje WHERE zamowienie_id = ?", order)); // 2
System.out.println("długość UUID: " + order.toString().length() + " znaków, wersja " + order.version()); // 36, 4
// Losowe UUID rozrzuca wpisy po całym indeksie. Przy dużych tabelach używa się wersji 7, rosnącej z czasem.`, POMOC + UPD) },
    13: { prompt: 'Nadawaj faktury numerami bez dziur: FV/2026/001, 002… Nieudana faktura nie może zużyć numeru.', hint: 'Tabela z licznikiem i UPDATE licznika w tej samej transakcji co INSERT.', solution: M('CREATE TABLE liczniki (rok INT PRIMARY KEY, ostatni INT NOT NULL); INSERT INTO liczniki VALUES (2026, 0);\nCREATE TABLE faktury (numer VARCHAR(20) PRIMARY KEY, kwota DECIMAL(10,2) CHECK (kwota > 0));', `for (String amount : List.of("100.00", "-5.00", "250.00")) {
    connection.setAutoCommit(false);
    try {
        update(connection, "UPDATE liczniki SET ostatni = ostatni + 1 WHERE rok = 2026"); // blokuje wiersz aż do commit()
        String number = String.format("FV/2026/%03d", (Integer) one(connection, "SELECT ostatni FROM liczniki WHERE rok = 2026"));
        update(connection, "INSERT INTO faktury VALUES (?, ?)", number, new BigDecimal(amount));
        connection.commit();
        System.out.println(number + ": " + amount); // 001, potem 002
    } catch (SQLException e) {
        connection.rollback(); // licznik też się cofa
        System.out.println("odrzucona kwota " + amount);
    }
}
// Cena: wszystkie faktury z danego roku ustawiają się w kolejce. Dlatego tylko tam, gdzie wymaga tego prawo.`, POMOC + UPD) },
    14: { prompt: 'Zrób przycisk „Zamów ponownie”: skopiuj pozycje dawnego zamówienia do nowego bez wożenia ich do Javy.', hint: 'INSERT INTO pozycje SELECT ?, produkt, sztuk FROM pozycje WHERE …', solution: M(SKLEP, `int old = insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", "Ala");
update(connection, "INSERT INTO pozycje VALUES (?, 'mleko', 2), (?, 'ser', 1)", old, old);
connection.setAutoCommit(false);
int again = insert(connection, "INSERT INTO zamowienia (klient) SELECT klient FROM zamowienia WHERE nr = ?", old);
int copied = update(connection, "INSERT INTO pozycje (zamowienie_nr, produkt, sztuk) SELECT CAST(? AS INT), produkt, sztuk FROM pozycje WHERE zamowienie_nr = ?", again, old);
connection.commit();
System.out.println("nowe zamówienie " + again + " klienta " + one(connection, "SELECT klient FROM zamowienia WHERE nr = ?", again) + ", pozycji " + copied); // 2, Ala, 2`, POMOC + UPD) },
    15: { prompt: 'Zapisz w pozycji cenę z chwili zakupu. Późniejsza podwyżka nie może zmienić starego zamówienia.', hint: 'INSERT … SELECT cena FROM produkty. Zero dodanych wierszy: nie ma takiego produktu.', solution: M("CREATE TABLE produkty (kod VARCHAR(5) PRIMARY KEY, cena DECIMAL(8,2)); INSERT INTO produkty VALUES ('A1', 10);\nCREATE TABLE pozycje (kod VARCHAR(5), sztuk INT, cena_wtedy DECIMAL(8,2));", `String sql = "INSERT INTO pozycje (kod, sztuk, cena_wtedy) SELECT kod, CAST(? AS INT), cena FROM produkty WHERE kod = ?";
System.out.println("A1: dodano " + update(connection, sql, 3, "A1")); // 1
System.out.println("ZZ: dodano " + update(connection, sql, 1, "ZZ")); // 0, nie ma produktu
update(connection, "UPDATE produkty SET cena = 15 WHERE kod = 'A1'");
System.out.println("do zapłaty: " + one(connection, "SELECT SUM(sztuk * cena_wtedy) FROM pozycje")); // 30, nie 45`, POMOC + UPD) },
    16: { prompt: 'Zapisuj na warsztaty, dopóki są miejsca. Warunek i dodanie mają być jednym poleceniem.', hint: 'INSERT … SELECT … WHERE (SELECT COUNT(*) …) < limit. Przy wielu osobach zablokuj wiersz warsztatu.', solution: M("CREATE TABLE warsztaty (id INT PRIMARY KEY, miejsc INT); INSERT INTO warsztaty VALUES (1, 2);\nCREATE TABLE zapisy (warsztat INT, osoba VARCHAR(20), UNIQUE (warsztat, osoba));", `connection.setAutoCommit(false);
for (String person : List.of("Ala", "Olek", "Ewa")) {
    one(connection, "SELECT miejsc FROM warsztaty WHERE id = ? FOR UPDATE", 1); // następna osoba czeka tutaj
    int added = update(connection, """
            INSERT INTO zapisy (warsztat, osoba)
            SELECT w.id, CAST(? AS VARCHAR(20)) FROM warsztaty w
            WHERE w.id = ? AND (SELECT COUNT(*) FROM zapisy z WHERE z.warsztat = w.id) < w.miejsc
            """, person, 1);
    connection.commit();
    System.out.println(person + ": " + (added == 1 ? "jest na liście" : "brak miejsc")); // Ewa: brak miejsc
}`, POMOC + UPD) },
    17: { prompt: 'Wczytaj plik CSV z produktami. Dobre linie dodaj, a o złych napisz: numer linii i powód.', hint: 'Każda linia w osobnym try. Zbieraj raport.', solution: M('CREATE TABLE produkty (kod VARCHAR(5) PRIMARY KEY, cena DECIMAL(8,2) NOT NULL CHECK (cena >= 0));', `List<String> lines = """
        A1;10.50
        B2;dwa
        A1;7.00

        C3;-1
        D4;3.20;extra
        E5;99
        """.lines().toList();
int added = 0;
for (int number = 1; number <= lines.size(); number++) {
    String line = lines.get(number - 1);
    if (line.isBlank()) continue;
    try {
        String[] parts = line.split(";", -1);
        if (parts.length != 2) throw new IllegalArgumentException("pól: " + parts.length + ", miały być 2");
        added += update(connection, "INSERT INTO produkty VALUES (?, ?)", parts[0], new BigDecimal(parts[1]));
    } catch (NumberFormatException e) {
        System.out.println("linia " + number + ": cena nie jest liczbą");
    } catch (IllegalArgumentException e) {
        System.out.println("linia " + number + ": " + e.getMessage());
    } catch (SQLException e) {
        System.out.println("linia " + number + ": " + ("23505".equals(e.getSQLState()) ? "powtórzony kod" : "baza odrzuciła, " + e.getSQLState()));
    }
}
System.out.println("dodano " + added); // 2`, UPD) },
    18: { prompt: 'Zrób import „wszystko albo nic”, ale tak, by raport pokazał wszystkie złe wiersze, a nie tylko pierwszy.', hint: 'Transakcja, a przed każdym wierszem Savepoint. Na końcu commit albo rollback.', solution: M('CREATE TABLE osoby (id INT PRIMARY KEY, imie VARCHAR(5) NOT NULL);', `Object[][] first = {{1, "Ala"}, {1, "Olek"}, {2, null}, {3, "Aleksandra"}};
Object[][] fixed = {{1, "Ala"}, {2, "Olek"}, {3, "Ola"}};
for (Object[][] file : List.of(first, fixed)) {
    connection.setAutoCommit(false);
    List<String> problems = new ArrayList<>();
    for (Object[] row : file) {
        Savepoint before = connection.setSavepoint();
        try {
            update(connection, "INSERT INTO osoby VALUES (?, ?)", row);
        } catch (SQLException e) {
            connection.rollback(before); // PostgreSQL bez tego odrzuci każdy następny wiersz
            problems.add(Arrays.toString(row) + " " + e.getSQLState());
        }
    }
    if (problems.isEmpty()) connection.commit(); else connection.rollback();
    System.out.println(problems.isEmpty() ? "wczytano " + file.length : "nic nie wczytano, popraw: " + problems);
}
System.out.println("w bazie: " + one(connection, "SELECT COUNT(*) FROM osoby")); // 3`, POMOC + UPD) },
    19: { prompt: 'Ujednolić e-mail przed zapisem: bez spacji i małymi literami. Sprawdź, że „ALA@x.pl ” to to samo konto.', hint: 'Jedna metoda używana przy zapisie i przy szukaniu.', solution: M('CREATE TABLE konta (email VARCHAR(40) PRIMARY KEY);', `for (String typed : List.of("ala@x.pl", " ALA@x.pl ", "Olek@X.PL")) {
    try {
        update(connection, "INSERT INTO konta VALUES (?)", normalize(typed));
        System.out.println("[" + typed + "] konto gotowe");
    } catch (SQLException e) {
        System.out.println("[" + typed + "] już istnieje");
    }
}
System.out.println("znalezione: " + (one(connection, "SELECT email FROM konta WHERE email = ?", normalize("OLEK@x.pl")) != null)); // true`, POMOC + UPD + `static String normalize(String email) {
    return email.strip().toLowerCase(Locale.ROOT); // ROOT: tureckie ustawienia zmieniają literę I
}

`, ['java.util.Locale']) },
    20: { prompt: 'Otaguj artykuł. Tag dodaj tylko wtedy, gdy go jeszcze nie ma, a powiązania nie powtarzaj.', hint: 'Metoda tagId: dodaj, a po 23505 odczytaj numer.', solution: M('CREATE TABLE tagi (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) UNIQUE);\nCREATE TABLE artykul_tag (artykul INT, tag INT REFERENCES tagi, PRIMARY KEY (artykul, tag));', `Map<Integer, List<String>> articles = new TreeMap<>(Map.of(1, List.of("java", "sql", "java"), 2, List.of("sql", "docker")));
for (var article : articles.entrySet()) {
    for (String tag : new LinkedHashSet<>(article.getValue())) { // powtórki usuwa zbiór
        update(connection, "INSERT INTO artykul_tag VALUES (?, ?)", article.getKey(), tagId(connection, tag));
    }
}
System.out.println("tagów " + one(connection, "SELECT COUNT(*) FROM tagi") + ", powiązań " + one(connection, "SELECT COUNT(*) FROM artykul_tag")); // 3, 4
System.out.println("artykułów z sql: " + one(connection, "SELECT COUNT(*) FROM artykul_tag a JOIN tagi t ON t.id = a.tag WHERE t.nazwa = ?", "sql")); // 2`, POMOC + UPD + `static int tagId(Connection connection, String name) throws SQLException {
    Object existing = one(connection, "SELECT id FROM tagi WHERE nazwa = ?", name); // zwykle już jest
    if (existing != null) return (Integer) existing;
    try {
        return insert(connection, "INSERT INTO tagi (nazwa) VALUES (?)", name);
    } catch (SQLException e) {
        if (!"23505".equals(e.getSQLState())) throw e;
        return (Integer) one(connection, "SELECT id FROM tagi WHERE nazwa = ?", name); // ktoś dodał go przed chwilą
    }
}

`) },
    21: { prompt: 'Dodaj całe drzewo kategorii: rodzic musi istnieć przed dziećmi. Dane przychodzą jako ścieżki „książki/powieści/kryminały”.', hint: 'Mapa ścieżka → numer. Klucz obcy wskazuje tę samą tabelę.', solution: M('CREATE TABLE kategorie (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, rodzic INT REFERENCES kategorie, nazwa VARCHAR(20));', `Map<String, Integer> known = new LinkedHashMap<>();
for (String path : List.of("książki/powieści/kryminały", "książki/komiksy", "gry")) {
    Integer parent = null;
    String current = "";
    for (String name : path.split("/")) {
        current += "/" + name;
        Integer id = known.get(current);
        if (id == null) {
            id = insert(connection, "INSERT INTO kategorie (rodzic, nazwa) VALUES (?, ?)", parent, name);
            known.put(current, id);
        }
        parent = id;
    }
}
System.out.println(known);
System.out.println("głównych: " + one(connection, "SELECT COUNT(*) FROM kategorie WHERE rodzic IS NULL")); // 2`, POMOC) },
    22: { prompt: 'Zapisz datę utworzenia na dwa sposoby: z zegara bazy i z zegara aplikacji. Który da się wygodnie sprawdzić w teście?', hint: 'Clock.fixed w Javie. DEFAULT CURRENT_TIMESTAMP w bazie.', solution: M('CREATE TABLE wpisy (id INT PRIMARY KEY, z_bazy TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, z_aplikacji TIMESTAMP WITH TIME ZONE);', `Clock clock = Clock.fixed(Instant.parse("2026-05-01T10:00:00Z"), ZoneOffset.UTC); // w teście czas stoi
try (PreparedStatement statement = connection.prepareStatement("INSERT INTO wpisy (id, z_aplikacji) VALUES (1, ?)")) {
    statement.setObject(1, OffsetDateTime.now(clock));
    statement.executeUpdate();
}
try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT z_bazy, z_aplikacji FROM wpisy")) {
    rows.next();
    System.out.println("z aplikacji: " + rows.getObject("z_aplikacji", OffsetDateTime.class).toInstant()); // dokładnie 10:00
    Duration age = Duration.between(rows.getObject("z_bazy", OffsetDateTime.class).toInstant(), Instant.now());
    System.out.println("z bazy: świeża " + (age.abs().toMinutes() < 1)); // tylko „mniej więcej teraz”
}
// Zegar bazy jest jeden dla wszystkich serwerów aplikacji, zegar aplikacji łatwiej sprawdzić.`, '', ['java.time.Clock', 'java.time.ZoneOffset', 'java.time.OffsetDateTime']) },
    23: { prompt: 'Napisz jedną metodę add(tabela, wartości) dla kilku tabel. Nazwy tabel i kolumn sprawdź z listą.', hint: 'Mapa tabela → dozwolone kolumny. Wartości zawsze przez ?.', solution: M('CREATE TABLE autorzy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(20));\nCREATE TABLE ksiazki (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tytul VARCHAR(40), autor INT REFERENCES autorzy);', `int author = add(connection, "autorzy", Map.of("imie", "Lem"));
int book = add(connection, "ksiazki", Map.of("tytul", "Solaris", "autor", author));
System.out.println("autor " + author + ", książka " + book + ": " + one(connection, "SELECT tytul FROM ksiazki WHERE id = ?", book));
for (String table : List.of("hasla", "autorzy")) {
    try {
        add(connection, table, Map.of("admin", true));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, POMOC + `static final Map<String, Set<String>> ALLOWED = Map.of("autorzy", Set.of("imie"), "ksiazki", Set.of("tytul", "autor"));

static int add(Connection connection, String table, Map<String, ?> values) throws SQLException {
    Set<String> columns = ALLOWED.get(table);
    if (columns == null) throw new IllegalArgumentException("Nieznana tabela " + table);
    if (values.isEmpty() || !columns.containsAll(values.keySet())) throw new IllegalArgumentException("Złe kolumny " + values.keySet() + " dla " + table);
    List<String> names = List.copyOf(values.keySet());
    String marks = String.join(", ", Collections.nCopies(names.size(), "?"));
    return insert(connection, "INSERT INTO " + table + " (" + String.join(", ", names) + ") VALUES (" + marks + ")", names.stream().map(values::get).toArray());
}

`) },
    24: { prompt: 'Dodawaj dowolny rekord Javy: nazwy pól to nazwy kolumn. Tabela ma się nazywać jak rekord.', hint: 'record.getClass().getRecordComponents(). Tak zaczyna się każda biblioteka ORM.', solution: M('CREATE TABLE Osoba (imie VARCHAR(20), wiek INT); CREATE TABLE Rower (marka VARCHAR(20), cena DECIMAL(8,2));', `for (Record row : List.of(new Osoba("Ala", 30), new Osoba("Olek", null), new Rower("Wicher", new BigDecimal("1200.00")))) {
    System.out.println(save(connection, row));
}
System.out.println("osób " + one(connection, "SELECT COUNT(*) FROM Osoba") + ", rower za " + one(connection, "SELECT cena FROM Rower"));`, POMOC + UPD + `record Osoba(String imie, Integer wiek) { }

record Rower(String marka, BigDecimal cena) { }

static String save(Connection connection, Record row) throws Exception {
    List<String> names = new ArrayList<>();
    List<Object> values = new ArrayList<>();
    for (var component : row.getClass().getRecordComponents()) {
        names.add(component.getName()); // nazwy pochodzą z naszego kodu, nie od użytkownika
        values.add(component.getAccessor().invoke(row));
    }
    String sql = "INSERT INTO " + row.getClass().getSimpleName() + " (" + String.join(", ", names) + ") VALUES (" + String.join(", ", Collections.nCopies(names.size(), "?")) + ")";
    return sql + " " + values + " -> " + update(connection, sql, values.toArray());
}

`) },
    25: { prompt: 'Pobieraj numery z sekwencji całymi blokami po 50, żeby nie pytać bazy o każdy. Policz zapytania dla 120 wierszy.', hint: 'CREATE SEQUENCE … INCREMENT BY 50. Jedna wartość to początek bloku.', solution: M('CREATE SEQUENCE numery START WITH 1 INCREMENT BY 50;', `Numbers numbers = new Numbers(connection);
Set<Integer> used = new LinkedHashSet<>();
for (int i = 0; i < 120; i++) used.add(numbers.next());
System.out.println("różnych numerów " + used.size() + ", ostatni " + numbers.last + ", zapytań " + numbers.queries); // 120, 120, 3
Numbers other = new Numbers(connection); // druga aplikacja dostaje własny blok
System.out.println("druga aplikacja zaczyna od " + other.next()); // 151
// Hibernate robi tak samo: allocationSize = 50 w @SequenceGenerator.`, POMOC + `static class Numbers {
    private final Connection connection;
    private int left;
    int last, queries;

    Numbers(Connection connection) {
        this.connection = connection;
    }

    int next() throws SQLException {
        if (left == 0) {
            last = ((Number) one(connection, "SELECT NEXT VALUE FOR numery")).intValue() - 1;
            left = 50;
            queries++;
        }
        left--;
        return ++last;
    }
}

`) },
    26: { prompt: 'Przy każdym nowym koncie dodaj wpis w dzienniku. Konto bez wpisu ani wpis bez konta nie mogą powstać.', hint: 'Dwa INSERT w jednej transakcji. Sprawdź to błędem w drugim.', solution: M('CREATE TABLE konta (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, login VARCHAR(20) UNIQUE);\nCREATE TABLE dziennik (konto INT NOT NULL REFERENCES konta, co VARCHAR(20) NOT NULL, kto VARCHAR(10) NOT NULL);', `for (String[] data : new String[][]{{"ala", "admin"}, {"olek", null}, {"ala", "admin"}}) {
    connection.setAutoCommit(false);
    try {
        int id = insert(connection, "INSERT INTO konta (login) VALUES (?)", data[0]);
        insert(connection, "INSERT INTO dziennik VALUES (?, 'utworzono', ?)", id, data[1]);
        connection.commit();
        System.out.println(data[0] + ": konto " + id);
    } catch (SQLException e) {
        connection.rollback();
        System.out.println(data[0] + ": cofnięte, " + e.getSQLState()); // 23502, 23505
    }
}
System.out.println("kont " + one(connection, "SELECT COUNT(*) FROM konta") + ", wpisów " + one(connection, "SELECT COUNT(*) FROM dziennik")); // 1, 1`, POMOC) },
    27: { prompt: 'Napisz repozytorium, które przyjmuje nowe zamówienie bez numeru, a oddaje pełny obiekt z numerem i statusem z bazy.', hint: 'Dwa rekordy: NewOrder i Order. Poproś o kolumny nr i status.', solution: M(SKLEP, `Orders orders = new Orders(connection);
Order saved = orders.create(new NewOrder("Ala"));
System.out.println(saved); // Order[number=1, customer=Ala, status=nowe]
try {
    orders.create(new NewOrder("  "));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`, `record NewOrder(String customer) {
    NewOrder {
        if (customer == null || customer.isBlank()) throw new IllegalArgumentException("Podaj klienta");
        customer = customer.strip();
    }
}

record Order(int number, String customer, String status) { }

record Orders(Connection connection) {
    Order create(NewOrder order) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?)", new String[]{"NR", "STATUS"})) {
            statement.setString(1, order.customer());
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (!keys.next()) throw new SQLException("Baza nie oddała numeru");
                return new Order(keys.getInt("nr"), order.customer(), keys.getString("status"));
            }
        }
    }
}

`) },
    28: { prompt: 'Zapisz wynik gry tylko wtedy, gdy trafi do najlepszej piątki. Resztę usuń, żeby tabela nie rosła.', hint: 'Dodaj, a potem usuń wszystko poza pięcioma najlepszymi.', solution: M('CREATE TABLE wyniki (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, gracz VARCHAR(10), punkty INT);', `int[] points = {50, 80, 20, 95, 60, 70, 10, 99};
for (int i = 0; i < points.length; i++) {
    connection.setAutoCommit(false);
    int id = insert(connection, "INSERT INTO wyniki (gracz, punkty) VALUES (?, ?)", "gracz" + (i + 1), points[i]);
    update(connection, "DELETE FROM wyniki WHERE id NOT IN (SELECT id FROM wyniki ORDER BY punkty DESC, id FETCH FIRST 5 ROWS ONLY)");
    boolean stayed = one(connection, "SELECT id FROM wyniki WHERE id = ?", id) != null;
    connection.commit();
    System.out.println(points[i] + (stayed ? " wchodzi na listę" : " za mało"));
}
System.out.println(one(connection, "SELECT LISTAGG(punkty, ' ') WITHIN GROUP (ORDER BY punkty DESC) FROM wyniki")); // 99 95 80 70 60`, POMOC + UPD) },
    29: { prompt: 'Trzymaj historię cen: zamiast zmieniać cenę, dodaj nową i zamknij poprzednią. Odczytaj cenę z dowolnego dnia.', hint: 'Kolumny od i do. NULL w „do” oznacza cenę obecną.', solution: M('CREATE TABLE ceny (produkt VARCHAR(10), kwota INT, od DATE, do_dnia DATE);', `setPrice(connection, "rower", 1000, LocalDate.of(2026, 1, 1));
setPrice(connection, "rower", 1200, LocalDate.of(2026, 3, 1));
setPrice(connection, "rower", 900, LocalDate.of(2026, 6, 1));
for (String day : List.of("2025-12-31", "2026-02-28", "2026-03-01", "2026-12-24")) {
    System.out.println(day + ": " + one(connection, "SELECT kwota FROM ceny WHERE produkt = ? AND od <= ? AND (do_dnia IS NULL OR do_dnia > ?)",
            "rower", LocalDate.parse(day), LocalDate.parse(day))); // null, 1000, 1200, 900
}`, POMOC + UPD + `static void setPrice(Connection connection, String product, int price, LocalDate from) throws SQLException {
    connection.setAutoCommit(false);
    update(connection, "UPDATE ceny SET do_dnia = ? WHERE produkt = ? AND do_dnia IS NULL", from, product);
    update(connection, "INSERT INTO ceny VALUES (?, ?, ?, NULL)", product, price, from);
    connection.commit();
}

`) },
    30: { prompt: 'Złóż cały zakup: klient (nowy albo znany), zamówienie, pozycje z ceną z chwili zakupu i zdjęcie towaru z magazynu. Brak towaru cofa wszystko.', hint: 'UPDATE … WHERE sztuk >= ? i sprawdzenie, że zmienił jeden wiersz.', solution: M("CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(30) UNIQUE);\nCREATE TABLE produkty (kod VARCHAR(5) PRIMARY KEY, cena INT, sztuk INT); INSERT INTO produkty VALUES ('A1', 10, 5), ('B2', 30, 1);\nCREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT NOT NULL REFERENCES klienci);\nCREATE TABLE pozycje (nr INT REFERENCES zamowienia, kod VARCHAR(5) REFERENCES produkty, sztuk INT, cena INT);", `System.out.println(buy(connection, "ala@x.pl", new TreeMap<>(Map.of("A1", 2, "B2", 1)))); // 50 zł
System.out.println(buy(connection, "ala@x.pl", new TreeMap<>(Map.of("A1", 1, "B2", 1)))); // B2 się skończyło
System.out.println(buy(connection, "ola@x.pl", new TreeMap<>(Map.of("A1", 3))));           // 30 zł
System.out.println("klientów " + one(connection, "SELECT COUNT(*) FROM klienci") + ", zamówień " + one(connection, "SELECT COUNT(*) FROM zamowienia")
        + ", zostało A1: " + one(connection, "SELECT sztuk FROM produkty WHERE kod = 'A1'")); // 2, 2, 0`, POMOC + UPD + `static String buy(Connection connection, String email, Map<String, Integer> basket) throws SQLException {
    connection.setAutoCommit(false);
    try {
        Object known = one(connection, "SELECT id FROM klienci WHERE email = ?", email);
        int customer = known != null ? (Integer) known : insert(connection, "INSERT INTO klienci (email) VALUES (?)", email);
        int number = insert(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customer);
        for (var item : basket.entrySet()) {
            int taken = update(connection, "UPDATE produkty SET sztuk = sztuk - ? WHERE kod = ? AND sztuk >= ?", item.getValue(), item.getKey(), item.getValue());
            if (taken != 1) throw new IllegalStateException("brakuje " + item.getKey());
            update(connection, "INSERT INTO pozycje SELECT CAST(? AS INT), kod, CAST(? AS INT), cena FROM produkty WHERE kod = ?", number, item.getValue(), item.getKey());
        }
        connection.commit();
        return email + ": zamówienie " + number + " na " + one(connection, "SELECT SUM(sztuk * cena) FROM pozycje WHERE nr = ?", number) + " zł";
    } catch (SQLException | IllegalStateException e) {
        connection.rollback();
        return email + ": nic nie kupiono, " + e.getMessage();
    }
}

`) },
  },
  quiz: {
    1: Q('C', 'Co zwraca executeUpdate() po dodaniu jednego wiersza?', ['Numer wiersza', 'true', '1', 'Dodany wiersz jako obiekt'], 'To liczba dodanych wierszy, a nie nadany numer. O numer prosi się osobno.'),
    2: Q('C', 'Jak zdefiniować numer nadawany przez bazę?', ['INT AUTO', 'INT RANDOM', 'INT GENERATED ALWAYS AS IDENTITY', 'INT DEFAULT MAX(nr) + 1'], 'To zapis ze standardu SQL. MySQL ma AUTO_INCREMENT, a stary PostgreSQL SERIAL.'),
    3: Q('A', 'Co dodać do prepareStatement, żeby odczytać nadany numer?', ['Statement.RETURN_GENERATED_KEYS', 'true', 'ResultSet.KEYS', 'Drugi tekst SQL z zapytaniem SELECT'], 'Bez tego sterownik zwykle oddaje pustą listę kluczy.'),
    4: Q('A', 'Która metoda oddaje nadany numer?', ['getGeneratedKeys()', 'getUpdateCount()', 'executeUpdate()', 'getLastId() z obiektu Connection'], 'Zwraca ResultSet, bo wierszy mogło być kilka.'),
    5: Q('D', 'Czy na wyniku getGeneratedKeys() trzeba wywołać next()?', ['Nie', 'Tylko w PostgreSQL', 'Tylko przy wielu wierszach', 'Tak, jak w każdym ResultSet'], 'Kursor stoi przed pierwszym kluczem. false znaczy, że kluczy nie ma.'),
    6: Q('A', 'Do czego najczęściej potrzebny jest nowy numer?', ['Do zapisania powiązanych wierszy', 'Do sortowania', 'Do hasła', 'Do policzenia wszystkich klientów sklepu'], 'Np. pozycje zamówienia wskazują numer zamówienia.'),
    7: Q('C', 'Usuwasz ostatnie zamówienie, numer 5. Jaki numer dostanie następne?', ['5', '1', '6', 'Pierwszy wolny od początku'], 'Licznik idzie tylko do przodu. Dzięki temu stary numer nigdy nie wskaże nowej rzeczy.'),
    8: Q('C', 'Tabela nie ma żadnej kolumny, którą wypełnia baza. Co odda getGeneratedKeys()?', ['0', 'null', 'Zależy od sterownika, często nic', 'Zawsze wyjątek o braku klucza'], 'Dlatego sprawdzaj next(). Tu i tak znasz numer, bo sam go nadałeś.'),
    9: Q('D', 'Jak wskazać, których kolumn wartości chcesz odczytać?', ['ORDER BY nr', 'getKeys("nr")', 'setObject("nr")', 'prepareStatement(sql, new String[]{"nr"})'], 'Pewniejsze w PostgreSQL, który inaczej oddaje wszystkie kolumny wiersza.'),
    10: Q('C', 'Klient, zamówienie, pozycja: trzy nowe wiersze. Jaka kolejność?', ['Pozycja, zamówienie, klient', 'Dowolna', 'Klient, zamówienie, pozycja', 'Zamówienie, klient, pozycja, potem poprawki'], 'Każdy następny potrzebuje numeru poprzedniego. Całość w jednej transakcji.'),
    11: J('D', 'Co wypisze:', ['1', '0', 'Błąd', '2'], 'Pierwszy wiersz dostał 1, a drugi 2. Numery nadaje baza, po jednym na wiersz.', TZ + 'for (String name : List.of("Ala", "Olek")) {\n    PreparedStatement statement = connection.prepareStatement(\n        "INSERT INTO z (klient) VALUES (?)", Statement.RETURN_GENERATED_KEYS);\n    statement.setString(1, name);\n    statement.executeUpdate();\n    ResultSet keys = statement.getGeneratedKeys();\n    keys.next();\n    if (name.equals("Olek")) System.out.println(keys.getInt(1));\n}'),
    12: J('D', 'Co wypisze:', ['true', '1', 'null', 'false'], 'Zabrakło RETURN_GENERATED_KEYS, więc lista kluczy jest pusta.', TZ + 'PreparedStatement statement = connection.prepareStatement(\n    "INSERT INTO z (klient) VALUES (\'Ala\')");\nstatement.executeUpdate();\nSystem.out.println(statement.getGeneratedKeys().next());'),
    13: J('A', 'Co wypisze:', ['nowe', 'null', 'Błąd, brak statusu', 'puste miejsce'], 'Pominięta kolumna dostaje wartość z DEFAULT.', TZ + 'Statement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO z (klient) VALUES (\'Ala\')");\nResultSet rows = statement.executeQuery("SELECT status FROM z");\nrows.next();\nSystem.out.println(rows.getString(1));'),
    14: J('A', 'Co wypisze:', ['null', 'nowe', 'Błąd', '0'], 'NULL podany wprost to też wartość, więc DEFAULT nie działa. Pomoże NOT NULL w tabeli.', TZ + 'Statement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO z (klient, status) VALUES (\'Ala\', NULL)");\nResultSet rows = statement.executeQuery("SELECT status FROM z");\nrows.next();\nSystem.out.println(rows.getString(1));'),
    15: J('D', 'Co się stanie?', ['Doda wiersz z numerem 50', 'Doda wiersz z numerem 1', 'Doda dwa wiersze', 'SQLException'], 'GENERATED ALWAYS nie przyjmuje własnych numerów. Pozwala na to BY DEFAULT.', TZ + 'System.out.println(connection.createStatement()\n    .executeUpdate("INSERT INTO z (nr, klient) VALUES (50, \'Ala\')"));', [], { ocz: 'BLAD 90154' }),
    16: J('C', 'Kolumna email jest UNIQUE. Co się stanie?', ['Wypisze 1', 'Wypisze 0', 'SQLException, e-mail zajęty', 'Stary wiersz zostanie zastąpiony'], 'UNIQUE pilnuje, by e-mail się nie powtórzył. Kod to 23505.', 'System.out.println(connection.createStatement()\n    .executeUpdate("INSERT INTO konta VALUES (3, \'ala@x.pl\')"));', [KT], { ocz: 'BLAD 23505' }),
    17: J('D', 'Co wypisze:', ['2', '1', 'Błąd', '3'], 'Nieudany INSERT też zużył numer. Dziury w numeracji są normalne.', TZ + 'Statement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO z (klient) VALUES (\'Ala\')");\ntry {\n    statement.executeUpdate("INSERT INTO z (klient) VALUES (\'Ala\')");\n} catch (SQLException e) { }\nstatement.executeUpdate("INSERT INTO z (klient) VALUES (\'Olek\')");\nResultSet rows = statement.executeQuery("SELECT MAX(nr) FROM z");\nrows.next();\nSystem.out.println(rows.getInt(1));'),
    18: J('B', 'Co wypisze:', ['0', '2', '1', 'Błąd, brak VALUES'], 'INSERT … SELECT dodaje tyle wierszy, ile zwróci zapytanie.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE kopia (id INT, email VARCHAR(20))");\nSystem.out.println(statement.executeUpdate(\n    "INSERT INTO kopia SELECT id, email FROM konta"));', [KT]),
    19: J('C', 'Co wypisze:', ['1', 'Błąd 23505', '0', '3'], 'Taki e-mail już jest, więc SELECT nie dał wiersza i nic nie dodano.', 'System.out.println(connection.createStatement().executeUpdate(\n    "INSERT INTO konta SELECT 3, \'ala@x.pl\' "\n    + "WHERE NOT EXISTS (SELECT 1 FROM konta WHERE email = \'ala@x.pl\')"));', [KT]),
    20: J('D', 'Co się stanie?', ['Wypisze 1', 'Brakujące pole będzie puste', 'Wypisze 0', 'SQLException, zła liczba kolumn'], 'Bez listy kolumn trzeba podać wartości dla wszystkich. Pisz INSERT INTO konta (id, email).', 'System.out.println(connection.createStatement()\n    .executeUpdate("INSERT INTO konta VALUES (3)"));', [KT], { ocz: 'BLAD 21S02' }),
    21: J('B', 'Co się stanie?', ['Wypisze 1', 'SQLException, nie ma konta 99', 'Konto 99 powstanie samo', 'Wypisze 0'], 'Klucz obcy wymaga istniejącego konta. H2 podaje tu kod 23506.', 'Statement statement = connection.createStatement();\nstatement.execute("CREATE TABLE wpisy (konto INT REFERENCES konta, tekst VARCHAR(20))");\nSystem.out.println(statement.executeUpdate("INSERT INTO wpisy VALUES (99, \'hej\')"));', [KT], { ocz: 'BLAD 23506' }),
    22: J('D', 'Co wypisze:', ['3', '1', '0', '2'], 'rollback() cofnął trzeci wiersz, a dwa wcześniejsze były już zapisane.', 'connection.setAutoCommit(false);\nStatement statement = connection.createStatement();\nstatement.executeUpdate("INSERT INTO konta VALUES (3, \'ewa@x.pl\')");\nconnection.rollback();\nResultSet rows = statement.executeQuery("SELECT COUNT(*) FROM konta");\nrows.next();\nSystem.out.println(rows.getInt(1));', [KT]),
    23: J('D', 'Trzy wiersze jednym poleceniem. Co wypisze:', ['1', '3', '1 2', '1 2 3'], 'Każdy dodany wiersz ma własny klucz, więc czytasz je w pętli.', TZ + 'PreparedStatement statement = connection.prepareStatement(\n    "INSERT INTO z (klient) VALUES (\'A\'), (\'B\'), (\'C\')", Statement.RETURN_GENERATED_KEYS);\nstatement.executeUpdate();\nResultSet keys = statement.getGeneratedKeys();\nwhile (keys.next()) System.out.println(keys.getInt(1));'),
    24: J('A', 'Co się stanie?', ['SQLException, za długi tekst', 'Zapisze pierwsze 9 znaków', 'Zapisze całość', 'Kolumna sama się powiększy'], 'Kolumna ma VARCHAR(9). Sprawdź długość wcześniej i powiedz o limicie.', TZ + 'System.out.println(connection.createStatement()\n    .executeUpdate("INSERT INTO z (klient) VALUES (\'Aleksandra\')"));', [], { ocz: 'BLAD 22001' }),
    25: Q('D', 'Czemu SELECT MAX(nr) po INSERT to zły sposób na numer?', ['Jest nielegalny', 'Zwraca tekst', 'Usuwa wiersz', 'Ktoś mógł dodać swój wiersz chwilę później'], 'getGeneratedKeys() dotyczy tylko Twojego polecenia.'),
    26: Q('D', 'Brakuje zamówienia numer 1042. Co najpewniej się stało?', ['Włamanie', 'Zepsuty dysk', 'Baza zgubiła dane', 'Nieudane lub cofnięte dodanie zużyło numer'], 'IDENTITY obiecuje różne numery, a nie kolejne.'),
    27: Q('B', 'Faktury muszą mieć numery bez dziur. Co wybrać?', ['IDENTITY', 'Licznik w tabeli, zmieniany w tej samej transakcji', 'UUID', 'MAX(nr) + 1 bez żadnej blokady'], 'rollback() cofa też licznik. Ceną jest kolejka przy wystawianiu.'),
    28: Q('A', 'Klient dwa razy kliknął „Zamawiam”. Co ochroni najlepiej?', ['Klucz żądania z UNIQUE w bazie', 'Szybszy serwer', 'Komunikat „nie klikaj”', 'Wyszarzenie przycisku po stronie przeglądarki'], 'Wyszarzenie pomaga ludziom, ale nie chroni przed ponowieniem przez sieć.'),
    29: Q('A', 'Powtórzone żądanie trafiło na UNIQUE. Co odpowiedzieć?', ['Numer istniejącego zamówienia', 'Błąd 500', 'Nic', 'Prośbę o wpisanie wszystkiego od nowa'], 'Z punktu widzenia klienta wszystko się udało, i to tylko raz.'),
    30: Q('B', '„Sprawdzę, czy e-mail jest wolny, i dodam”. Co jest nie tak?', ['Nic', 'Dwie osoby naraz zobaczą „wolny”', 'SELECT jest za wolny', 'Nie wolno robić SELECT przed INSERT'], 'Sprawdzenie może zostać dla wygody, ale pilnować musi UNIQUE.'),
    31: Q('D', 'Który kod SQLState oznacza powtórzoną wartość?', ['08001', '42S02', '22001', '23505'], 'Rodzina 23 to złamane zasady tabeli, a 23505 dotyczy UNIQUE i klucza głównego.'),
    32: Q('D', 'Kod 23502 przy INSERT. Co powiesz użytkownikowi?', ['„E-mail zajęty”', '„Brak internetu”', '„Tekst jest za długi”', '„Uzupełnij wymagane pole”'], 'Kolumna NOT NULL nie dostała wartości.'),
    33: Q('B', 'Łapiesz każdy SQLException i piszesz „e-mail zajęty”. Czemu to źle?', ['Za długi tekst', 'Awaria bazy też tak się przedstawi', 'Java tego zabrania', 'Bo wyjątku SQL nie da się złapać'], 'Sprawdź kod 23505, a resztę wyrzuć dalej.'),
    34: Q('B', 'Tabela ma dwa warunki UNIQUE. Jak poznać, który zawiódł?', ['Po kodzie błędu', 'Po nazwie ograniczenia w komunikacie', 'Nie da się', 'Po czasie, jaki zajęło dodawanie'], 'Dlatego nadawaj nazwy: CONSTRAINT konta_email_uq UNIQUE (email).'),
    35: Q('D', 'Zamówienie zapisane, a przy drugiej pozycji błąd. Bez transakcji zostaje:', ['Nic', 'Wszystko', 'Tylko druga pozycja', 'Zamówienie z jedną pozycją'], 'Połowa danych jest gorsza niż ich brak, bo wygląda poprawnie.'),
    36: Q('C', 'Pozycja zamówienia: czemu zapisać cenę, skoro jest w produktach?', ['Dla szybkości', 'Bo SQL wymaga', 'Cena produktu się zmieni, a zakup nie', 'Żeby produkt można było usunąć z ceną'], 'To migawka z chwili zakupu. Tak samo robi się z adresem dostawy.'),
    37: Q('D', 'Gdzie najlepiej wyliczyć cenę pozycji?', ['W przeglądarce', 'W polu ukrytym formularza', 'Podać ją od klienta', 'W bazie lub serwerze, z tabeli produktów'], 'Dane z przeglądarki można podmienić i kupić rower za złotówkę.'),
    38: Q('A', 'Kiedy UUID nadany w Javie jest wygodniejszy od IDENTITY?', ['Gdy numer jest potrzebny przed zapisem', 'Gdy liczy się miejsce', 'Gdy ludzie dyktują numer przez telefon', 'Gdy tabela ma tylko kilka wierszy'], 'Budujesz całe powiązane drzewo w pamięci i zapisujesz je naraz.'),
    39: Q('A', 'Jaka jest wada losowego UUID jako klucza?', ['Zajmuje więcej i rozrzuca indeks', 'Powtarza się co kilka dni', 'Nie działa w Javie', 'Nie można go użyć w kluczu obcym'], 'UUID w wersji 7 rośnie z czasem i to łagodzi.'),
    40: Q('A', 'Adres strony /zamowienia/1043. Jaki kłopot z kolejnymi numerami?', ['Widać liczbę zamówień i łatwo zgadywać cudze', 'Za krótki adres', 'Nie działa w przeglądarce', 'Wyszukiwarki nie lubią cyfr w adresie'], 'I tak sprawdzaj uprawnienia. UUID tylko utrudnia zgadywanie.'),
    41: Q('C', 'INSERT INTO t VALUES (…) bez listy kolumn. Kiedy się zepsuje?', ['Nigdy', 'Po restarcie', 'Po dodaniu kolumny do tabeli', 'Gdy w tabeli będzie ponad tysiąc wierszy'], 'Lista kolumn chroni też przed zamianą miejsc.'),
    42: Q('A', 'Skąd lepiej brać datę utworzenia przy kilku serwerach aplikacji?', ['Z bazy, DEFAULT CURRENT_TIMESTAMP', 'Z przeglądarki', 'Z nazwy pliku', 'Z zegara tego serwera, który jest najszybszy'], 'Jeden zegar dla wszystkich. Aplikacja z Clock wygrywa za to w testach.'),
    43: Q('B', 'Tysiąc wierszy z pliku. Co po znalezieniu trzech złych?', ['Zawsze przerwać bez słowa', 'Zdecydować wcześniej i pokazać raport', 'Pominąć po cichu', 'Poprawić je losowymi wartościami'], '„Wszystko albo nic” lub „dobre wchodzą”. Najgorsze jest milczenie.'),
    44: Q('A', 'PostgreSQL: po błędzie INSERT w transakcji następne polecenia też padają. Co pomoże?', ['Savepoint przed każdym wierszem', 'Większa pula', 'Dłuższy limit czasu', 'Wysłanie tego samego polecenia ponownie'], 'Cofasz się do punktu, a dobra część transakcji zostaje.'),
    45: Q('B', 'Import działa godzinę i pada na końcu. Jak uniknąć zaczynania od zera?', ['Szybszy procesor', 'Porcje z commit() i zapis postępu', 'Jedna wielka transakcja', 'Uruchamianie importu tylko w weekendy'], 'Po awarii ruszasz od ostatniej zapisanej porcji.'),
    46: Q('A', 'Który INSERT jest bezpieczny przy ponownym uruchomieniu?', ['MERGE lub ON CONFLICT', 'Zwykły INSERT bez klucza', 'INSERT z losowym numerem', 'INSERT wysłany dwa razy dla pewności'], 'Wynik jest ten sam, ile razy go nie uruchomisz.'),
    47: Q('B', 'Czym jest ON CONFLICT (email) DO NOTHING w PostgreSQL?', ['Usuwa duplikat', 'Pomija wiersz, gdy e-mail już jest', 'Zatrzymuje transakcję', 'Wyłącza warunek UNIQUE na tej kolumnie'], 'executeUpdate() zwróci wtedy 0, więc wiesz, że nic nie dodano.'),
    48: Q('A', 'ON CONFLICT DO NOTHING nic nie dodał. Co z getGeneratedKeys()?', ['Będzie puste', 'Odda stary numer', 'Rzuci wyjątek', 'Odda numer, który by został nadany'], 'Numer istniejącego wiersza odczytaj osobnym SELECT.'),
    49: Q('D', 'Ile kosztuje dodanie wiersza do tabeli z ośmioma indeksami?', ['Tyle co bez nich', 'Nic', 'Mniej, bo indeks przyspiesza', 'Więcej, trzeba dopisać do każdego'], 'Dlatego nie dodawaj indeksów na zapas.'),
    50: Q('B', 'Konto ma mieć status „aktywne”. Gdzie to ustalić?', ['Tylko w komentarzu', 'DEFAULT w bazie lub jedno miejsce w kodzie', 'W każdym INSERT inaczej', 'W przeglądarce, w ukrytym polu formularza'], 'Jedno źródło prawdy, więc nie ma dwóch różnych „domyślnych”.'),
    51: Q('C', 'Klient przysyła JSON z polem "rola": "admin". Co zrobić?', ['Zapisać, skoro przysłał', 'Zapisać małymi literami', 'Przepisywać tylko dozwolone pola', 'Odrzucić, ale tylko gdy rola jest pusta'], 'Rolę nadaje serwer. Osobny typ NewAccount bez tego pola rozwiązuje sprawę.'),
    52: Q('B', 'Czemu rekord NewOrder bez numeru i Order z numerem?', ['Tak wymaga JDBC', 'Typ mówi, czy wiersz jest już w bazie', 'Dla dłuższego kodu', 'Bo rekord nie może mieć pola typu int'], 'Nie trzeba udawać numeru zerem ani nullem.'),
    53: Q('B', 'Encja JPA z @GeneratedValue(IDENTITY). Kiedy pozna numer?', ['Przy new', 'Zaraz po wysłaniu INSERT', 'Po restarcie', 'Dopiero przy następnym SELECT z tabeli'], 'Hibernate czyta go tak jak Ty, przez wygenerowane klucze.'),
    54: Q('C', 'Czemu Hibernate z IDENTITY nie wysyła INSERT paczkami?', ['Bo nie umie', 'Bo to zabronione', 'Potrzebuje numeru od razu po każdym', 'Bo paczki działają tylko dla SELECT'], 'Z sekwencją pobiera numery blokami i paczki działają.'),
    55: Q('C', 'Sekwencja z INCREMENT BY 50. Co daje?', ['Numery co 50 dla ludzi', '50 tabel', 'Jedno pytanie do bazy na 50 numerów', 'Limit pięćdziesięciu wierszy w tabeli'], 'Aplikacja rozdaje numery z bloku sama. Nieużyte przepadają i to jest w porządku.'),
    56: Q('A', 'Tag „java” dodają dwie osoby naraz. Jak zrobić to dobrze?', ['Dodaj, a po 23505 odczytaj istniejący', 'Sprawdź i dodaj bez UNIQUE', 'Dodaj dwa', 'Zablokuj całą tabelę na czas pisania artykułu'], 'Przegrana osoba dostaje numer tego samego tagu.'),
    57: Q('B', 'Relacja wiele do wielu: artykuł i tag. Jaki klucz w tabeli łączącej?', ['Sam tag', 'Para (artykul, tag)', 'Sam artykuł', 'Losowy numer bez żadnego warunku'], 'Para pilnuje, by to samo powiązanie nie powstało dwa razy.'),
    58: Q('B', 'E-maile „Ala@x.pl” i „ala@x.pl”. Jak uniknąć dwóch kont?', ['Prosić o małe litery', 'Zamieniać na małe przed zapisem i szukaniem', 'Dodać drugi UNIQUE', 'Porównywać długość obu adresów e-mail'], 'Jedna metoda normalize() użyta w obu miejscach. W bazie można dodać UNIQUE na LOWER(email).'),
    59: Q('D', 'Hasło przy zakładaniu konta. Co zapisać?', ['Hasło', 'Hasło wspak', 'Zaszyfrowane hasło i klucz obok', 'Wolny skrót z solą, np. bcrypt'], 'Skrótu nie da się odwrócić, nawet gdy baza wycieknie.'),
    60: Q('C', 'Po dodaniu wiersza strona go nie pokazuje. Co sprawdzić?', ['Kolor tła', 'Nazwę klasy', 'commit() i to, czy odczyt nie idzie z opóźnionej kopii', 'Liczbę kolumn w tabeli z zamówieniami'], 'Kopia do odczytu dostaje zmiany chwilę później.'),
    61: Q('D', 'E-mail „dziękujemy za zamówienie” wysłany przed commit(). Co grozi?', ['Nic', 'E-mail będzie krótszy', 'Podwójny wiersz', 'Klient dostanie wiadomość, a zamówienia nie ma'], 'Wysyłaj po zatwierdzeniu, najlepiej z tabeli wiadomości do wysłania.'),
    62: Q('D', 'Gdzie dodać wiersz do dziennika zmian?', ['W osobnym programie raz dziennie', 'Przed transakcją', 'Tylko w pliku log', 'W tej samej transakcji co zmiana'], 'Albo są oba wiersze, albo żaden. Dziennik nie kłamie wtedy nawet po awarii.'),
    63: Q('C', 'Ostatnie wolne miejsce na kurs i dwie osoby. Co jest potrzebne?', ['Szybszy SELECT', 'Większy limit', 'Blokada lub warunek sprawdzany razem z zapisem', 'Wysłanie obu osobom tej samej wiadomości'], 'Np. SELECT … FOR UPDATE na wierszu kursu, potem liczenie i INSERT.'),
    64: Q('A', 'Zapis towaru: co robi WHERE sztuk >= ? w UPDATE?', ['Nie pozwala zejść poniżej zera', 'Przyspiesza zapis', 'Sortuje', 'Dodaje brakujące sztuki do magazynu'], 'Zero zmienionych wierszy znaczy „nie ma tyle”. Cofnij zamówienie.'),
    65: Q('D', 'Sprawdzasz dane w Javie. Czy CHECK w bazie jest jeszcze potrzebny?', ['Nie', 'Tylko w testach', 'Tylko dla dat', 'Tak, zapisują też inne programy i skrypty'], 'Java daje ładny komunikat, a baza pewność.'),
    66: Q('B', 'Formularz ma trzy błędy, a program pokazuje jeden. Dlaczego?', ['Baza jest wolna', 'Baza przerywa na pierwszym', 'Formularz jest za długi', 'Dwa pozostałe błędy naprawiły się same'], 'Dlatego sprawdź wszystko w Javie i zbierz listę.'),
    67: Q('C', 'INSERT zwrócił 0. Kiedy to możliwe?', ['Nigdy', 'Przy powtórzonym kluczu', 'Przy INSERT … SELECT bez pasujących wierszy', 'Gdy tabela ma więcej niż milion wierszy'], 'Zwykły INSERT VALUES albo doda wiersz, albo rzuci wyjątek.'),
    68: Q('C', 'Kopiujesz 100 000 wierszy z tabeli do tabeli w tej samej bazie. Najszybciej?', ['SELECT do listy i pętla INSERT', 'Eksport do CSV', 'INSERT … SELECT', 'Sto tysięcy osobnych transakcji'], 'Dane w ogóle nie opuszczają bazy, więc odpada podróż w obie strony.'),
    69: Q('B', 'Numer w kluczu ma typ INT. Ile wierszy najwyżej?', ['65 tysięcy', 'Około 2,1 miliarda', 'Milion', 'Bez ograniczeń, bo licznik się wydłuży'], 'Dziury też zużywają zakres. Dla dużych tabel wybierz BIGINT i long w Javie.'),
    70: Q('C', 'BIGINT w bazie, a w Javie keys.getInt(1). Co grozi?', ['Nic', 'Wolniejszy odczyt', 'Wyjątek po przekroczeniu zakresu int', 'Numery zaczną się powtarzać od jedynki'], 'Czytaj getLong(). Zwykle wychodzi to dopiero po latach.'),
    71: Q('B', 'Przenosisz stare dane z numerami. O czym pamiętać na końcu?', ['Usunąć klucz główny', 'Ustawić licznik powyżej największego numeru', 'Zmienić nazwy kolumn', 'Dodać wszystkie wiersze drugi raz'], 'RESTART WITH. Inaczej pierwszy nowy INSERT trafi na zajęty numer.'),
    72: Q('A', 'Historia cen: jak zapisać nową?', ['Dodać wiersz i zamknąć stary datą', 'Zmienić cenę w miejscu', 'Usunąć stary', 'Dopisać nową cenę do nazwy produktu'], 'Dalej wiesz, ile kosztował produkt w dniu zakupu.'),
    73: Q('C', 'Test dodaje konto ala@x.pl i pada za drugim uruchomieniem. Dlaczego?', ['Zły SELECT', 'Za wolny komputer', 'Konto zostało z poprzedniego razu', 'Testy nie mogą dodawać danych do bazy'], 'Cofaj transakcję po teście albo zaczynaj od świeżej bazy.'),
    74: Q('A', 'Test sprawdza, że numer zamówienia to 1. Czemu to kruche?', ['Numer zależy od wcześniejszych dodań', 'Bo 1 to za mało', 'Bo numerów nie wolno czytać', 'Bo baza zaczyna zawsze od zera'], 'Porównuj dane wiersza, a numer bierz z odpowiedzi.'),
    75: Q('A', 'Co oddaje dobre API po dodaniu zamówienia?', ['201 i adres nowego zamówienia', '200 i pustą stronę', '500', '404, bo zamówienia wcześniej nie było'], 'Nagłówek Location: /zamowienia/57. Numer masz z getGeneratedKeys().'),
    76: Q('D', 'Co oddać w API, gdy e-mail jest zajęty?', ['500', '200', '301', '409 Conflict'], 'To nie awaria serwera, tylko konflikt z istniejącymi danymi.'),
    77: Q('B', 'Dwa INSERT na dwóch różnych połączeniach. Czy jeden rollback cofnie oba?', ['Tak', 'Nie, każde ma własną transakcję', 'Tak, w tym samym programie', 'Tak, jeśli wysłano je w tej samej sekundzie'], 'Powiązane zapisy rób na jednym połączeniu.'),
    78: Q('B', 'Dodajesz bardzo dużo wierszy pojedynczo i każdy sam się zatwierdza. Co zwalnia najbardziej?', ['Długość SQL', 'Zapis na dysk przy każdym commit', 'Nazwy kolumn', 'Tworzenie obiektów typu String'], 'Jedna transakcja na porcję, np. 1000 wierszy, potrafi przyspieszyć wielokrotnie.'),
    79: Q('A', 'Do czego służy INSERT … RETURNING w PostgreSQL?', ['Oddaje kolumny dodanego wiersza', 'Cofa dodanie', 'Dodaje dwa razy', 'Sprawdza dane bez ich zapisywania'], 'Uruchom przez executeQuery(). Sterownik używa tego też dla kluczy.'),
    80: Q('C', 'Pusty tekst "" w polu telefon. Co lepiej zapisać?', ['""', '"brak"', 'NULL', '"000 000 000", żeby pole nie było puste'], 'Jeden sposób zapisu braku. Przy UNIQUE dwa puste teksty by się zderzyły.'),
    81: Q('A', 'Kolumna telefon ma UNIQUE i dopuszcza NULL. Ile osób może nie mieć telefonu?', ['Dowolnie wiele, w większości baz', 'Jedna', 'Żadna', 'Tyle, ile jest kolumn w tabeli'], 'NULL nie jest równy innemu NULL. SQL Server jest wyjątkiem.'),
    82: Q('C', 'Usunięto klienta, który ma zamówienia. Jak temu zapobiec?', ['Nie da się', 'Komentarzem', 'Kluczem obcym w zamówieniach', 'Nadaniem klientom dłuższych numerów'], 'Baza odmówi usunięcia, dopóki coś na klienta wskazuje.'),
    83: Q('B', 'Metoda add zwraca void. Czego brakuje temu, kto ją woła?', ['Nazwy tabeli', 'Numeru nowego wiersza', 'Hasła', 'Liczby kolumn, jakie są w tabeli'], 'Oddaj numer albo cały zapisany obiekt.'),
    84: Q('D', 'Dodanie wiersza trwa 5 sekund, choć tabela jest mała. Podejrzany?', ['Za krótki SQL', 'Zbyt mała liczba kolumn', 'Kolejność wartości', 'Czekanie na blokadę innej transakcji'], 'Ktoś trzyma otwartą transakcję, np. z tym samym kluczem UNIQUE.'),
    85: Q('C', 'Dwie transakcje dodają ten sam e-mail. Co robi druga, gdy pierwsza jeszcze trwa?', ['Dodaje', 'Od razu dostaje błąd', 'Czeka na koniec pierwszej', 'Usuwa wiersz pierwszej transakcji'], 'Commit pierwszej da jej 23505, a rollback pozwoli dodać.'),
    86: Q('C', 'Jak dodać 10 000 wierszy z Javy w rozsądnym czasie?', ['10 000 połączeń', 'Pętla z autocommit', 'Paczki addBatch w transakcji', 'Jeden wiersz na sekundę, by nie męczyć bazy'], 'Mniej podróży i mniej zapisów na dysk.'),
    87: Q('C', 'Kto odpowiada za usunięcie spacji z imienia?', ['Baza zawsze', 'Sterownik', 'Twój kod przed zapisem', 'PreparedStatement przy ustawianiu wartości'], 'strip() w jednym miejscu, najlepiej w konstruktorze typu z danymi.'),
    88: Q('D', 'Co się stanie z numerami, gdy baza H2 w pamięci zostanie zamknięta?', ['Zostaną', 'Zapiszą się do pliku', 'Przejdą do nowej bazy', 'Znikną razem z danymi i liczenie ruszy od 1'], 'Dlatego testy na świeżej bazie widzą zawsze te same numery.'),
    89: Q('A', 'Rekrutacja: „jak odczytać id po INSERT?”', ['RETURN_GENERATED_KEYS i getGeneratedKeys()', 'SELECT MAX(id)', 'Policzyć wiersze', 'Wysłać INSERT jeszcze raz i porównać'], 'Dodaj, czemu MAX jest groźny przy wielu osobach naraz.'),
    90: Q('B', 'Rekrutacja: „jak zapobiec duplikatom?”', ['SELECT przed INSERT', 'UNIQUE w bazie i obsługa 23505', 'Sprawdzanie w przeglądarce', 'Nocne usuwanie powtórzonych wierszy'], 'Sprawdzenie w kodzie poprawia wygodę, ale nie wygra z wyścigiem.'),
    91: Q('C', 'Rekrutacja: „co to jest idempotentne dodawanie?”', ['Dodawanie bez klucza', 'Dodawanie w pętli', 'Powtórka daje ten sam skutek co jeden raz', 'Dodawanie, które działa tylko dla liczb'], 'Klucz żądania, MERGE albo ON CONFLICT.'),
    92: Q('D', 'Które zdanie jest prawdziwe?', ['Numery IDENTITY nigdy nie mają dziur', 'INSERT zwraca numer wiersza', 'MAX(nr) + 1 jest bezpieczne', 'Cofnięta transakcja też zużywa numer'], 'Licznik działa poza transakcją, żeby nikt na nikogo nie czekał.'),
    93: Q('A', 'Ułóż bezpieczny zapis zamówienia.', ['Zamówienie, numer, pozycje, commit', 'commit, zamówienie, pozycje', 'Pozycje, numer, zamówienie, commit', 'Zamówienie, commit, pozycje, sprawdzenie'], 'Zatwierdzenie jest jedno i na końcu, więc błąd przy pozycji cofnie całość.'),
    94: Q('D', 'Co jest źle: INSERT INTO pozycje (nr, produkt) VALUES (ostatniNumer + 1, …)?', ['Nic', 'Brakuje średnika', 'Zła nazwa tabeli', 'Numer jest zgadnięty, a nie odczytany'], 'Numer nadaje baza. Zgadywanie działa do pierwszej dziury.'),
    95: Q('B', 'Zapisujesz komentarz, w którym ktoś wpisał <script>. Co zrobić przy INSERT?', ['Odrzucić każdy znak <', 'Zapisać przez parametr, zabezpieczyć przy wyświetlaniu', 'Usunąć komentarz', 'Zamienić cały tekst na wielkie litery'], 'W bazie trzymaj to, co wpisano. Encje HTML dodaj na stronie.'),
    96: Q('A', 'Po co nazwa ograniczenia, np. konta_email_uq?', ['Kod i ludzie wiedzą, co zawiodło', 'Dla szybkości', 'Bez niej UNIQUE nie działa', 'Żeby można było wpisać dwa takie same maile'], 'Automatyczna nazwa CONSTRAINT_5A nic nie mówi i bywa inna w każdej bazie.'),
    97: Q('C', 'Zamówienie bez pozycji nie ma sensu. Jak tego dopilnować?', ['CHECK w tabeli zamówień', 'Prośbą w dokumentacji', 'Odmówić w kodzie, zanim zacznie się transakcja', 'Dodać do każdego zamówienia pustą pozycję'], 'Zwykły CHECK widzi tylko jeden wiersz, więc tego nie sprawdzi.'),
    98: Q('B', 'Kiedy MAX(nr) + 1 jest dopuszczalne?', ['Zawsze', 'Przy jednorazowej migracji, gdy nikt inny nie pisze', 'W sklepie internetowym', 'Gdy tabela ma dokładnie jeden indeks'], 'W zwykłej pracy dwie osoby dostałyby ten sam numer.'),
    99: Q('B', 'Kolejność działań przy imporcie pliku?', ['Zapis, sprawdzenie, odczyt', 'Odczyt, sprawdzenie, zapis porcjami, raport', 'Zapis wszystkiego bez sprawdzania', 'Raport, zapis, odczyt i dopiero sprawdzenie'], 'Raport mówi, ile dodano, ile odrzucono i dlaczego.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Numer najlepiej zgadnąć', 'Numer i niepowtarzalność zostaw bazie, całość zapisz w transakcji', 'Najpierw zawsze sprawdź, potem dodaj', 'Każdy INSERT wysyłaj dwa razy dla pewności'], 'Te trzy rzeczy wystarczą, żeby dwie osoby naraz nie zepsuły danych.'),
  },
  grafiki: [
    { plik: 'q-dziury', pytania: [7, 17, 26, 92], svg: ['tabele', { title: 'Skąd dziury w numerach?',
      alt: 'Ala dostaje 1, nieudane dodanie zużywa 2, Olek dostaje 3, cofnięta transakcja zużywa 4, Jan dostaje 5.',
      tables: [{ name: 'licznik bazy', cols: ['co się dzieje', 'numer', 'zostaje w tabeli'], rows: [['Ala', '1', 'tak'], ['błąd: brak imienia', '2', 'nie'], ['Olek', '3', 'tak'], ['Ewa i rollback()', '4', 'nie'], ['Jan', '5', 'tak']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'ok', '3,2': 'no', '4,2': 'ok' } }], note: 'Numery są różne, ale nie muszą być kolejne.' }] },
    { plik: 'q-max', pytania: [25, 89, 98], svg: ['tabele', { title: 'SELECT MAX(nr) po własnym INSERT',
      alt: 'Ala dodaje zamówienie 57, Olek 58, a Ala czyta MAX i dostaje 58, czyli numer Olka.',
      tables: [{ name: 'dwie osoby naraz', cols: ['krok', 'Ala', 'Olek'], rows: [['1', 'INSERT, dostaje 57', ''], ['2', '', 'INSERT, dostaje 58'], ['3', 'SELECT MAX(nr) = 58', ''], ['4', 'pozycje do nr 58', '']], cell: { '0,1': 'ok', '1,2': 'ok', '2,1': 'no', '3,1': 'no' } }], note: 'getGeneratedKeys() oddałoby Ali 57.' }] },
    { plik: 'q-kody', pytania: [16, 21, 31, 32, 33], svg: ['tabele', { title: 'Czemu baza odmówiła?',
      alt: '23505 to powtórzona wartość, 23502 brak wymaganej, 23506 lub 23503 brak wskazywanego wiersza, 23513 złamany CHECK, 22001 za długi tekst.',
      tables: [{ name: 'kody przy INSERT', cols: ['SQLState', 'zasada', 'komunikat dla człowieka'], rows: [['23505', 'UNIQUE', 'to jest już zajęte'], ['23502', 'NOT NULL', 'uzupełnij pole'], ['23503 / 23506', 'klucz obcy', 'nie ma takiej pozycji'], ['23513 / 23514', 'CHECK', 'wartość spoza zakresu'], ['22001', 'długość', 'tekst jest za długi']] }], note: 'Dwa kody w wierszu: H2 i PostgreSQL różnią się tutaj.' }] },
    { plik: 'q-klik', pytania: [28, 29, 91], svg: ['tabele', { title: 'Dwa kliknięcia, jedna paczka',
      alt: 'Pierwsze żądanie z kluczem k7 dodaje zamówienie 57. Drugie z tym samym kluczem trafia na UNIQUE i dostaje ten sam numer 57.',
      tables: [{ name: 'klucz żądania z UNIQUE', cols: ['żądanie', 'klucz', 'INSERT', 'odpowiedź'], rows: [['pierwsze', 'k7…', 'dodany', '57'], ['powtórka', 'k7…', '23505', '57'], ['nowe zakupy', 'm2…', 'dodany', '59']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'ok' } }], note: 'Nieudana próba zużyła numer 58 i nic się nie stało.' }] },
    { plik: 'q-migawka', pytania: [36, 37, 72], svg: ['tabele', { title: 'Cena z chwili zakupu', alt: 'Po podwyżce z 10 na 15 zł stare zamówienie na 3 sztuki liczone z tabeli produktów daje 45, a z zapisanej ceny nadal 30.',
      tables: [{ name: 'zamówienie na 3 sztuki', cols: ['skąd cena', 'w dniu zakupu', 'po podwyżce'], rows: [['z tabeli produktów', '30 zł', '45 zł'], ['zapisana w pozycji', '30 zł', '30 zł']], cell: { '0,2': 'no', '1,2': 'ok' } }], note: 'Produkt zdrożał z 10 do 15 zł. Stary rachunek ma zostać bez zmian.' }] },
  ],
};
