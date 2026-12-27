// 10/01 DAO: caly SQL w jednej klasie, zasady poza nia, nazwy metod, wyscig sprawdz-zapisz, atrapa do testow, wspolna transakcja
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const USQL = 'CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE, imie VARCHAR(30));';
const UDAO = `record User(int id, String email, String name) {
}

static class UserDao {
    private final Connection connection;

    UserDao(Connection connection) {
        this.connection = connection;
    }

    boolean existsByEmail(String email) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?")) {
            statement.setString(1, email);
            try (ResultSet row = statement.executeQuery()) {
                return row.next();
            }
        }
    }

    int insert(String email, String name) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, email);
            statement.setString(2, name);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        }
    }

    Optional<User> findById(int id) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("SELECT id, email, imie FROM uzytkownicy WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet row = statement.executeQuery()) {
                return row.next() ? Optional.of(new User(row.getInt("id"), row.getString("email"), row.getString("imie"))) : Optional.empty();
            }
        }
    }

    long count() throws SQLException {
        try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT COUNT(*) FROM uzytkownicy")) {
            row.next();
            return row.getLong(1);
        }
    }
}

`;
const REG = `static String register(UserDao users, String email, String name) throws SQLException { // zasady, ani jednej linijki SQL
    if (!email.contains("@")) return "zły adres";
    if (name.isBlank()) return "podaj imię";
    if (users.existsByEmail(email)) return "adres zajęty";
    return "konto nr " + users.insert(email, name);
}

`;
const RUN = `static int run(Connection connection, String sql, Object... values) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        return statement.executeUpdate();
    }
}

static long number(Connection connection, String sql, Object... values) throws SQLException { // jedna liczba z pierwszej kolumny
    try (PreparedStatement statement = connection.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
        try (ResultSet row = statement.executeQuery()) {
            row.next();
            return row.getLong(1);
        }
    }
}

`;
const dao = (name, body) => `record ${name}(Connection connection) { // rekord trzyma połączenie, metody trzymają SQL
${body.split('\n').map(l => l ? '    ' + l : l).join('\n')}
}

`;
const U = tab('uzytkownicy', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE', [[1, 'a@x.pl'], [2, 'o@x.pl']]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Umiesz już rozmawiać z bazą. Teraz pytanie, gdzie ten kod ma mieszkać. Gdy SQL siedzi w każdej klasie, zmiana jednej kolumny oznacza szukanie po całym programie. W tej lekcji zbierzesz go w jednym miejscu.' },
    { naglowek: 'Czym jest DAO', nowyNaglowek: 'Na czym polega DAO', tekst: 'DAO (Data Access Object) to klasa, która jako jedyna rozmawia z tabelą. Reszta programu woła jej metody: `findById(7)`, `insert(email, imie)`.\n\n- DAO wie, jak zapisać i odczytać.\n- Nie wie, czy wolno i dlaczego. O tym decyduje kod, który ją woła.' },
    { naglowek: 'DAO jako recepcjonista biblioteki', nowyNaglowek: 'Magazynier i sprzedawca', tekst: 'Magazynier wie, na której półce leżą kubki. Przynosi je i odkłada. Sprzedawca decyduje, komu sprzedać i z jakim rabatem. Sprzedawca nie biega między półkami, a magazynier nie ustala cen. DAO to magazynier. Możesz przestawić wszystkie półki i sprzedawca niczego nie zauważy.' },
    { naglowek: 'Dwie warstwy, dwie odpowiedzialności', nowyNaglowek: 'Kto co wie', tekst: 'Te same zadania podzielone na dwie klasy:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Rejestracja: kto za co odpowiada?', arrow: false,
      alt: 'Zasady sprawdzają adres, imię i decydują o komunikacie. DAO wykonuje SELECT i INSERT oraz zamienia wiersz na obiekt.',
      tables: [{ name: 'register(): zasady', cols: ['pytanie'], rows: [['czy adres ma @?'], ['czy adres jest wolny?'], ['co odpowiedzieć?']], cell: { '0,0': 'net', '1,0': 'net', '2,0': 'net' } }, { name: 'UserDao: baza', cols: ['metoda', 'co robi'], rows: [['existsByEmail', 'SELECT 1 … WHERE email = ?'], ['insert', 'INSERT i nadany numer'], ['findById', 'wiersz → User']], tone: 'ok' }], note: 'Po lewej nie ma SQL, a po prawej nie ma zasad.' }] } },
    { naglowek: 'Proste metody DAO', nowyNaglowek: 'Praktyka: klasa z SQL', tekst: 'Metody nazywają się tak, żeby czytać je bez zaglądania do środka:', kod: `class UserDao {
    private final Connection connection;

    UserDao(Connection connection) { this.connection = connection; }

    boolean existsByEmail(String email) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?")) {
            statement.setString(1, email);
            try (ResultSet row = statement.executeQuery()) {
                return row.next();
            }
        }
    }

    int insert(String email, String name) throws SQLException { … }        // oddaje numer
    Optional<User> findById(int id) throws SQLException { … }              // może nie być
}` },
    { naglowek: 'Logika biznesowa korzystająca z DAO', nowyNaglowek: 'Praktyka: zasady bez SQL', tekst: 'Ten kod czyta się jak instrukcję dla człowieka:', kod: `String register(String email, String name) throws SQLException {
    if (!email.contains("@")) return "zły adres";      // tu baza niepotrzebna
    if (users.existsByEmail(email)) return "adres zajęty";
    return "konto nr " + users.insert(email, name);
}` },
    { naglowek: 'Jak przebiega rejestracja krok po kroku', nowyNaglowek: 'Droga jednej rejestracji', tekst: 'Najtańsze sprawdzenie idzie pierwsze, a baza na końcu:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od formularza do tabeli',
      alt: 'Najpierw sprawdzenie adresu bez bazy, potem pytanie DAO czy adres jest zajęty, następnie zapis, a na końcu UNIQUE w tabeli jako ostatnia zapora.',
      steps: [{ code: 'zasady', lines: ['adres ma @?', 'bez bazy'], tone: 'net' }, { code: 'existsByEmail', lines: ['czy zajęty?', 'SELECT'], tone: 'host' }, { code: 'insert', lines: ['zapis', 'INSERT'], tone: 'host' }, { code: 'UNIQUE', lines: ['ostatnia', 'zapora'], tone: 'ok' }], note: 'Dwie osoby naraz przejdą drugi krok, ale tylko jedna czwarty.' }] } },
    { naglowek: 'Propagacja wyjątków i więcej niż jedno zapytanie w metodzie', nowyNaglowek: 'Co zrobić z błędem', tekst: 'DAO nie wypisuje komunikatów i nie połyka wyjątków. Oddaje błąd wyżej, najlepiej z jasną nazwą, np. `EmailTakenException`. Jedna metoda może wykonać dwa zapytania, jeśli razem robią jedną rzecz: zapis i odczyt numeru.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Ta sama klasa służy stronie, importowi z pliku i nocnemu zadaniu.\n- Spring: klasy z `@Repository`.\n- Spring Data: piszesz sam interfejs, resztę tworzy biblioteka.\n- Testy: prawdziwe DAO zastępuje prosta wersja na mapie.' },
    { naglowek: 'Pułapka: logika biznesowa wymieszana z SQL', nowyNaglowek: 'Pułapki', tekst: '- Metoda DAO oddaje `ResultSet`: wycieka baza, a zasoby zostają otwarte.\n- `catch` w DAO, który oddaje pustą listę: awaria wygląda jak brak danych.\n- Rabat policzony w SQL i drugi raz w Javie.\n- „Sprawdź, potem zapisz” bez `UNIQUE`: dwa konta na jeden adres.\n- `commit()` w środku DAO: nie połączysz dwóch zapisów.' },
    { naglowek: 'Logika biznesowa i SQL w jednej metodzie', nowyNaglowek: 'Źle: wszystko w jednej metodzie', tekst: 'Żeby sprawdzić, czy „@” działa, potrzebujesz bazy:', kod: `void register(Connection connection, String email, String name) throws SQLException {
    if (!email.contains("@")) { System.out.println("Zły adres"); return; }
    PreparedStatement check = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?");
    check.setString(1, email);
    if (check.executeQuery().next()) { System.out.println("Zajęty"); return; }
    PreparedStatement insert = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)");
    insert.setString(1, email);
    insert.setString(2, name);
    insert.executeUpdate();   // a import z pliku skopiuje to samo
}` },
    { naglowek: 'Poprawka: SQL wydzielony do prostego DAO', nowyNaglowek: 'Dobrze: dwie klasy', tekst: 'Każda ma jeden powód do zmiany:', kod: `class Registration {
    private final UserDao users;

    Registration(UserDao users) { this.users = users; }

    String register(String email, String name) throws SQLException {
        if (!email.contains("@")) return "zły adres";
        if (users.existsByEmail(email)) return "adres zajęty";
        return "konto nr " + users.insert(email, name);
    }
}
// zmiana tabeli: tylko UserDao. Zmiana zasad: tylko Registration.` },
    { naglowek: 'Kiedy wydzielać DAO', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Program z zasadami i bazą: osobne DAO.\n- Skrypt na raz, trzy zapytania: wystarczy jedna metoda.\n- Jedno DAO na jedno pojęcie, a nie na cały program.\n- Raport z pięciu tabel: osobna klasa do raportów.' },
    { naglowek: 'Podsumowanie', tekst: 'DAO zna SQL, reszta zna metody. Oddaje obiekty, listy, liczby albo `Optional`, nigdy `ResultSet`. Zasady i komunikaty zostają na zewnątrz. Unikalności pilnuje baza, bo samo sprawdzenie przed zapisem można wyprzedzić.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób klasę z dwiema metodami: dodaj produkt i policz produkty. Poza nią nie może być SQL.', hint: 'Połączenie podaj w konstruktorze.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(20));', `ProductDao products = new ProductDao(connection);
System.out.println(products.count()); // 0
products.insert("kubek");
products.insert("talerz");
System.out.println(products.count()); // 2`, RUN + dao('ProductDao', `void insert(String name) throws SQLException {
    run(connection, "INSERT INTO produkty VALUES (?)", name);
}

long count() throws SQLException {
    return number(connection, "SELECT COUNT(*) FROM produkty");
}`)) },
    2: { prompt: 'Niech insert odda numer nadany przez bazę.', hint: 'RETURN_GENERATED_KEYS w środku DAO.', solution: M(USQL, `UserDao users = new UserDao(connection);
System.out.println(users.insert("a@x.pl", "Anna") + " " + users.insert("o@x.pl", "Olek")); // 1 2`, UDAO) },
    3: { prompt: 'Dodaj sprawdzenie, czy adres już jest. Sprawdź oba wyniki.', hint: 'SELECT 1 i row.next().', solution: M(USQL, `UserDao users = new UserDao(connection);
users.insert("a@x.pl", "Anna");
System.out.println(users.existsByEmail("a@x.pl") + " " + users.existsByEmail("nikt@x.pl")); // true false`, UDAO) },
    4: { prompt: 'Napisz rejestrację w jednej metodzie z SQL i zasadami. Policz, ile rzeczy robi naraz.', hint: 'To wersja „przed”, żeby poczuć kłopot.', solution: M(USQL, `register(connection, "zly", "Anna");
register(connection, "a@x.pl", "Anna");
register(connection, "a@x.pl", "Inna");
// sprawdza, pyta, zapisuje i wypisuje: cztery powody do zmiany w jednym miejscu`, `static void register(Connection connection, String email, String name) throws SQLException {
    if (!email.contains("@")) {
        System.out.println("zły adres");
        return;
    }
    try (PreparedStatement check = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?")) {
        check.setString(1, email);
        try (ResultSet row = check.executeQuery()) {
            if (row.next()) {
                System.out.println("adres zajęty");
                return;
            }
        }
    }
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)")) {
        insert.setString(1, email);
        insert.setString(2, name);
        insert.executeUpdate();
        System.out.println("zapisane");
    }
}

`) },
    5: { prompt: 'Rozdziel poprzednie zadanie: SQL do DAO, zasady do osobnej metody.', hint: 'Metoda z zasadami oddaje tekst, a wypisuje go ktoś inny.', solution: M(USQL, `UserDao users = new UserDao(connection);
for (String[] form : new String[][]{{"zly", "Anna"}, {"a@x.pl", " "}, {"a@x.pl", "Anna"}, {"a@x.pl", "Inna"}}) {
    System.out.println(register(users, form[0], form[1]));
}`, UDAO + REG) },
    6: { prompt: 'Oddaj użytkownika po numerze jako Optional. Sprawdź numer, którego nie ma.', hint: 'Brak wiersza to nie błąd.', solution: M(USQL, `UserDao users = new UserDao(connection);
int id = users.insert("a@x.pl", "Anna");
System.out.println(users.findById(id));
System.out.println(users.findById(99).map(User::name).orElse("nie ma takiego konta"));`, UDAO) },
    7: { prompt: 'Zrób metodę, która zlicza pracowników działu, i taką, która oddaje liczby dla wszystkich działów.', hint: 'Druga to GROUP BY i mapa.', solution: M("CREATE TABLE pracownicy (imie VARCHAR(10), dzial VARCHAR(10)); INSERT INTO pracownicy VALUES ('Anna', 'IT'), ('Olek', 'IT'), ('Ewa', 'Biuro');", `EmployeeDao employees = new EmployeeDao(connection);
System.out.println(employees.countByDepartment("IT") + " " + employees.countByDepartment("Magazyn")); // 2 0
System.out.println(employees.countPerDepartment()); // jedno zapytanie na wszystkie działy`, RUN + dao('EmployeeDao', `long countByDepartment(String department) throws SQLException {
    return number(connection, "SELECT COUNT(*) FROM pracownicy WHERE dzial = ?", department);
}

Map<String, Long> countPerDepartment() throws SQLException {
    Map<String, Long> result = new TreeMap<>();
    try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT dzial, COUNT(*) AS ile FROM pracownicy GROUP BY dzial")) {
        while (row.next()) result.put(row.getString("dzial"), row.getLong("ile"));
    }
    return result;
}`)) },
    8: { prompt: 'Sprawdź kod pocztowy bez żadnej bazy. Przetestuj sześć przypadków.', hint: 'Zasada bez SQL to zwykła metoda i szybki test.', solution: A(`static boolean isPostalCode(String code) {
    return code != null && code.matches("\\\\d{2}-\\\\d{3}");
}

`, `Map<String, Boolean> cases = new LinkedHashMap<>();
cases.put("20-001", true);
cases.put("20001", false);
cases.put("2-0001", false);
cases.put("20-00a", false);
cases.put("20-0011", false);
cases.put("", false);
cases.forEach((code, expected) -> System.out.println((isPostalCode(code) == expected ? "OK   " : "BŁĄD ") + "'" + code + "'"));`) },
    9: { prompt: 'Wczytaj pięć adresów, z których dwa się powtarzają. Policz dodane i pominięte.', hint: 'Ten sam existsByEmail i insert, inna pętla.', solution: M(USQL, `UserDao users = new UserDao(connection);
int added = 0, skipped = 0;
for (String email : List.of("a@x.pl", "o@x.pl", "a@x.pl", "e@x.pl", "o@x.pl")) {
    if (users.existsByEmail(email)) {
        skipped++;
    } else {
        users.insert(email, "z pliku");
        added++;
    }
}
System.out.println("dodane " + added + ", pominięte " + skipped + ", w bazie " + users.count()); // 3, 2, 3`, UDAO) },
    10: { prompt: 'Użyj jednego DAO w dwóch miejscach: w formularzu i w imporcie z pliku.', hint: 'Zasady też są wspólne, inne są tylko wejście i komunikaty.', solution: M(USQL, `UserDao users = new UserDao(connection);
System.out.println("formularz: " + register(users, "a@x.pl", "Anna"));
int line = 0;
for (String row : List.of("o@x.pl;Olek", "a@x.pl;Anna", "zly;Ewa")) { // plik
    String[] parts = row.split(";");
    System.out.println("wiersz " + ++line + ": " + register(users, parts[0], parts[1]));
}`, UDAO + REG) },
    11: { prompt: 'Zapisz autora i jego książkę przez dwa osobne DAO.', hint: 'Numer z pierwszego zapisu podaj do drugiego.', solution: M('CREATE TABLE autorzy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20)); CREATE TABLE ksiazki (tytul VARCHAR(20), autor INT REFERENCES autorzy (id));', `AuthorDao authors = new AuthorDao(connection);
BookDao books = new BookDao(connection);
int prus = authors.insert("Prus");
books.insert("Lalka", prus);
books.insert("Faraon", prus);
System.out.println("książek Prusa: " + books.countByAuthor(prus)); // 2`, RUN + dao('AuthorDao', `int insert(String name) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement("INSERT INTO autorzy (nazwa) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
        statement.setString(1, name);
        statement.executeUpdate();
        try (ResultSet keys = statement.getGeneratedKeys()) {
            keys.next();
            return keys.getInt(1);
        }
    }
}`) + dao('BookDao', `void insert(String title, int author) throws SQLException {
    run(connection, "INSERT INTO ksiazki VALUES (?, ?)", title, author);
}

long countByAuthor(int author) throws SQLException {
    return number(connection, "SELECT COUNT(*) FROM ksiazki WHERE autor = ?", author);
}`)) },
    12: { prompt: 'Pozwól wypożyczyć najwyżej trzy książki. DAO ma tylko liczyć, a limit ma być poza nim.', hint: 'Zmiana limitu nie może dotykać SQL.', solution: M('CREATE TABLE wypozyczenia (osoba INT, tytul VARCHAR(20));', `LoanDao loans = new LoanDao(connection);
for (String title : List.of("Lalka", "Potop", "Wesele", "Faraon")) {
    if (canBorrow(loans.countByPerson(7))) {
        loans.insert(7, title);
        System.out.println(title + ": wypożyczona");
    } else {
        System.out.println(title + ": masz już 3 książki");
    }
}`, RUN + `static boolean canBorrow(long borrowed) { // zasada: zwykła liczba, więc test bez bazy
    return borrowed < 3;
}

` + dao('LoanDao', `void insert(int person, String title) throws SQLException {
    run(connection, "INSERT INTO wypozyczenia VALUES (?, ?)", person, title);
}

long countByPerson(int person) throws SQLException {
    return number(connection, "SELECT COUNT(*) FROM wypozyczenia WHERE osoba = ?", person);
}`)) },
    13: { prompt: 'Zmień nazwę kolumny i policz pliki do poprawy: tylko DAO.', hint: 'Metoda register zostaje bez zmian.', solution: M('CREATE TABLE uzytkownicy (email VARCHAR(20) UNIQUE);', `System.out.println(register(new OldDao(connection), "a@x.pl"));
try (Statement statement = connection.createStatement()) {
    statement.execute("ALTER TABLE uzytkownicy ALTER COLUMN email RENAME TO adres");
}
System.out.println(register(new NewDao(connection), "a@x.pl")); // ta sama metoda z zasadami`, RUN + `interface Users {
    boolean exists(String email) throws SQLException;
    void insert(String email) throws SQLException;
}

static String register(Users users, String email) throws SQLException {
    if (users.exists(email)) return "adres zajęty";
    users.insert(email);
    return "zapisane";
}

record OldDao(Connection connection) implements Users {
    public boolean exists(String email) throws SQLException { return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE email = ?", email) > 0; }
    public void insert(String email) throws SQLException { run(connection, "INSERT INTO uzytkownicy (email) VALUES (?)", email); }
}

record NewDao(Connection connection) implements Users {
    public boolean exists(String email) throws SQLException { return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE adres = ?", email) > 0; }
    public void insert(String email) throws SQLException { run(connection, "INSERT INTO uzytkownicy (adres) VALUES (?)", email); }
}

`) },
    14: { prompt: 'Zmień stan zamówienia i oddaj, czy się udało. Numer, którego nie ma, ma dać false.', hint: 'executeUpdate() == 1.', solution: M("CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(10)); INSERT INTO zamowienia VALUES (1, 'nowe');", `OrderDao orders = new OrderDao(connection);
System.out.println(orders.updateStatus(1, "wysłane")); // true
System.out.println(orders.updateStatus(9, "wysłane")); // false, wywołujący decyduje, co z tym zrobić`, RUN + dao('OrderDao', `boolean updateStatus(int number, String status) throws SQLException {
    return run(connection, "UPDATE zamowienia SET status = ? WHERE nr = ?", status, number) == 1;
}`)) },
    15: { prompt: 'Wydziel sprawdzanie adresu do osobnej klasy i przetestuj ją bez bazy na sześciu adresach.', hint: 'Prosta zasada: jedna małpa, coś przed nią i kropka po niej.', solution: A(`static final class EmailRule {
    private EmailRule() {
    }

    static boolean isValid(String email) { // prosta; pewność daje dopiero wiadomość z linkiem
        int at = email.indexOf('@');
        return at > 0 && at == email.lastIndexOf('@') && email.indexOf('.', at) > at + 1 && !email.endsWith(".");
    }
}

`, `for (String email : List.of("a@x.pl", "bez-malpy", "@x.pl", "a@xpl", "a@b@x.pl", "a@x.")) System.out.println(email + " " + EmailRule.isValid(email)); // tylko pierwszy true`) },
    16: { prompt: 'Policz rabat 10 procent od 500 zł poza DAO, a do bazy zapisz gotową kwotę.', hint: 'Sprawdź 499, 500 i 501.', solution: M('CREATE TABLE zamowienia (kwota INT, do_zaplaty INT);', `OrderDao orders = new OrderDao(connection);
for (int amount : new int[]{499, 500, 501}) {
    int toPay = toPay(amount);
    orders.insert(amount, toPay);
    System.out.println(amount + " -> " + toPay);
}
System.out.println("razem " + orders.sumToPay());`, RUN + `static int toPay(int amount) {
    return amount >= 500 ? amount - amount / 10 : amount;
}

` + dao('OrderDao', `void insert(int amount, int toPay) throws SQLException {
    run(connection, "INSERT INTO zamowienia VALUES (?, ?)", amount, toPay);
}

long sumToPay() throws SQLException {
    return number(connection, "SELECT COALESCE(SUM(do_zaplaty), 0) FROM zamowienia"); // pusta tabela: 0, nie NULL
}`)) },
    17: { prompt: 'Pokaż wyścig: dwie osoby sprawdzają ten sam adres, obie widzą „wolny”. Co robi UNIQUE?', hint: 'Najpierw dwa sprawdzenia, potem dwa zapisy.', solution: M(USQL, `UserDao users = new UserDao(connection);
boolean first = users.existsByEmail("a@x.pl"), second = users.existsByEmail("a@x.pl");
System.out.println("oba wolne: " + (!first && !second)); // true
users.insert("a@x.pl", "Anna");
try {
    users.insert("a@x.pl", "Adam");
} catch (SQLException e) {
    System.out.println("drugi zapis: " + e.getSQLState() + ", kont " + users.count()); // 23505, 1
}`, UDAO) },
    18: { prompt: 'Zamień kod 23505 na własny wyjątek w DAO i obsłuż go w rejestracji.', hint: 'Reszta programu nie powinna znać kodów SQL.', solution: M('CREATE TABLE uzytkownicy (email VARCHAR(20) UNIQUE);', `UserDao users = new UserDao(connection);
for (int i = 0; i < 2; i++) {
    try {
        users.insert("a@x.pl");
        System.out.println("konto założone");
    } catch (EmailTakenException e) {
        System.out.println(e.getMessage() + ", zaloguj się");
    }
}`, RUN + `static class EmailTakenException extends RuntimeException {
    EmailTakenException(String email, Throwable cause) {
        super("Adres " + email + " ma już konto", cause);
    }
}

` + dao('UserDao', `void insert(String email) throws SQLException {
    try {
        run(connection, "INSERT INTO uzytkownicy VALUES (?)", email);
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) throw new EmailTakenException(email, e);
        throw e; // innych błędów nie udajemy
    }
}`)) },
    19: { prompt: 'Pokaż, czemu połykanie błędu w DAO jest groźne: lista „pusta”, bo tabeli nie ma.', hint: 'Dwie wersje findAll.', solution: M('', `System.out.println("zła wersja: " + new BadDao(connection).findAll()); // [], jakby nie było klientów
try {
    new GoodDao(connection).findAll();
} catch (SQLException e) {
    System.out.println("dobra wersja: błąd " + e.getSQLState()); // 42S04 w H2, brak tabeli
}`, `static List<String> read(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT imie FROM klienci")) {
        List<String> result = new ArrayList<>();
        while (row.next()) result.add(row.getString(1));
        return result;
    }
}

record BadDao(Connection connection) {
    List<String> findAll() {
        try {
            return read(connection);
        } catch (SQLException e) {
            return List.of(); // awaria udaje brak danych
        }
    }
}

record GoodDao(Connection connection) {
    List<String> findAll() throws SQLException {
        return read(connection);
    }
}

`) },
    20: { prompt: 'Sprawdź rejestrację bez bazy: zastąp DAO prostą wersją na zbiorze.', hint: 'Wspólny interfejs. Dokładnie poznasz go w lekcji 3.', solution: A(`interface Users {
    boolean exists(String email);
    void insert(String email);
}

static class FakeUsers implements Users {
    final Set<String> saved = new TreeSet<>();

    public boolean exists(String email) {
        return saved.contains(email);
    }

    public void insert(String email) {
        if (!saved.add(email)) throw new IllegalStateException("powtórka"); // tak jak UNIQUE
    }
}

static String register(Users users, String email) {
    if (!email.contains("@")) return "zły adres";
    if (users.exists(email)) return "adres zajęty";
    users.insert(email);
    return "zapisane";
}

`, `FakeUsers users = new FakeUsers();
System.out.println(register(users, "zly") + ", zapisanych " + users.saved.size()); // nic nie trafiło do „bazy”
System.out.println(register(users, "a@x.pl"));
System.out.println(register(users, "a@x.pl") + ", zapisanych " + users.saved.size());`, 'Exception', ['java.util.Set', 'java.util.TreeSet']) },
    21: { prompt: 'Zbierz wszystkie błędy formularza, a bazę pytaj dopiero, gdy formularz jest dobry.', hint: 'Policz wywołania DAO.', solution: M(USQL, `UserDao users = new UserDao(connection);
for (String[] form : new String[][]{{"zly", "A"}, {"a@x.pl", "Anna"}, {"a@x.pl", "Adam"}}) {
    List<String> errors = new ArrayList<>();
    if (!form[0].contains("@")) errors.add("zły adres");
    if (form[1].length() < 2) errors.add("za krótkie imię");
    if (errors.isEmpty() && users.existsByEmail(form[0])) errors.add("adres zajęty");
    System.out.println(errors.isEmpty() ? "konto nr " + users.insert(form[0], form[1]) : errors);
}`, UDAO) },
    22: { prompt: 'Zmień licznik bezpiecznie. Porównaj „odczytaj, dodaj, zapisz” z jednym UPDATE przy dwóch kupujących.', hint: 'UPDATE … SET sztuk = sztuk - 1 WHERE sztuk > 0.', solution: M("CREATE TABLE magazyn (towar VARCHAR(10) PRIMARY KEY, sztuk INT); INSERT INTO magazyn VALUES ('kubek', 1);", `StockDao stock = new StockDao(connection);
long seenByAnna = stock.read("kubek"), seenByOlek = stock.read("kubek");
System.out.println("oboje widzą " + seenByAnna + " i " + seenByOlek); // 1 i 1: oboje „kupią” ostatni kubek
System.out.println("jeden UPDATE: Anna " + stock.takeOne("kubek") + ", Olek " + stock.takeOne("kubek") + ", zostało " + stock.read("kubek")); // true, false, 0`, RUN + dao('StockDao', `long read(String item) throws SQLException {
    return number(connection, "SELECT sztuk FROM magazyn WHERE towar = ?", item);
}

boolean takeOne(String item) throws SQLException { // sprawdzenie i zmiana w jednym poleceniu
    return run(connection, "UPDATE magazyn SET sztuk = sztuk - 1 WHERE towar = ? AND sztuk > 0", item) == 1;
}`)) },
    23: { prompt: 'Zapisz zamówienie i pozycje przez dwa DAO w jednej transakcji. Sprawdź cofnięcie.', hint: 'Oba DAO dostają to samo połączenie, a commit robi ten, kto je woła.', solution: M('CREATE TABLE zamowienia (nr INT PRIMARY KEY); CREATE TABLE pozycje (nr INT, towar VARCHAR(10) NOT NULL);', `connection.setAutoCommit(false);
place(connection, 1, "kubek", "talerz");
place(connection, 2, "miska", null); // druga pozycja się nie zapisze
System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia") + ", pozycji " + number(connection, "SELECT COUNT(*) FROM pozycje")); // 1 i 2`, RUN + dao('OrderDao', `void insert(int number) throws SQLException {
    run(connection, "INSERT INTO zamowienia VALUES (?)", number); // żadnego commit()
}`) + dao('ItemDao', `void insert(int number, String name) throws SQLException {
    run(connection, "INSERT INTO pozycje VALUES (?, ?)", number, name);
}`) + `static void place(Connection connection, int number, String... names) throws SQLException {
    try {
        new OrderDao(connection).insert(number);
        for (String name : names) new ItemDao(connection).insert(number, name);
        connection.commit();
        System.out.println("zamówienie " + number + " zapisane");
    } catch (SQLException e) {
        connection.rollback();
        System.out.println("zamówienie " + number + " cofnięte, " + e.getSQLState());
    }
}

`) },
    24: { prompt: 'Zarejestruj dziesięć osób, część z błędami, i zrób raport: ile z jakim wynikiem.', hint: 'Mapa wynik na liczbę i merge.', solution: M(USQL, `UserDao users = new UserDao(connection);
Map<String, Integer> report = new TreeMap<>();
for (int i = 1; i <= 10; i++) {
    String email = i % 5 == 0 ? "zly" + i : "u" + i % 4 + "@x.pl"; // celowe powtórki
    String result = register(users, email, "Osoba");
    report.merge(result.startsWith("konto") ? "założone" : result, 1, Integer::sum);
}
System.out.println(report + ", w bazie " + users.count()); // liczba założonych musi się zgadzać`, UDAO + REG) },
    25: { prompt: 'Pokaż, co się stanie, gdy DAO odda ResultSet zamiast listy.', hint: 'try-with-resources zamyka go przed powrotem.', solution: M(USQL + " INSERT INTO uzytkownicy (email, imie) VALUES ('a@x.pl', 'Anna');", `try {
    leak(connection).next();
} catch (SQLException e) {
    System.out.println("ResultSet zamknięty: " + e.getSQLState());
}
System.out.println(names(connection)); // lista żyje dalej bez bazy`, `static ResultSet leak(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement()) {
        return statement.executeQuery("SELECT imie FROM uzytkownicy");
    }
}

static List<String> names(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT imie FROM uzytkownicy")) {
        List<String> result = new ArrayList<>();
        while (row.next()) result.add(row.getString("imie"));
        return result;
    }
}

`) },
    26: { prompt: 'Zrób trzy małe zasady dla hasła i połącz je. Każdą sprawdź osobno.', hint: 'Lista nazwanych Predicate<String>.', solution: A('', `Map<String, Predicate<String>> rules = new LinkedHashMap<>();
rules.put("co najmniej 8 znaków", p -> p.length() >= 8);
rules.put("cyfra", p -> p.chars().anyMatch(Character::isDigit));
rules.put("wielka litera", p -> p.chars().anyMatch(Character::isUpperCase));
for (String password : List.of("kot", "kotkotkot1", "Kotkotkot1")) {
    List<String> missing = rules.entrySet().stream().filter(rule -> !rule.getValue().test(password)).map(Map.Entry::getKey).toList();
    System.out.println(password.length() + " znaków: " + (missing.isEmpty() ? "dobre" : "brakuje: " + missing));
}
// długość daje najwięcej; sprawdzaj też, czy hasło nie jest na liście wykradzionych`, 'Exception', ['java.util.function.Predicate']) },
    27: { prompt: 'Policz sprzedaż w DAO, a w Javie zdecyduj o premii. Sprawdź też pusty miesiąc.', hint: 'COALESCE(SUM(…), 0).', solution: M("CREATE TABLE sprzedaz (miesiac INT, kwota INT); INSERT INTO sprzedaz VALUES (1, 600), (1, 500), (2, 300);", `SalesDao sales = new SalesDao(connection);
for (int month = 1; month <= 3; month++) {
    long sum = sales.sumByMonth(month);
    System.out.println("miesiąc " + month + ": " + sum + ", premia " + bonus(sum));
}`, RUN + `static long bonus(long sales) {
    return sales > 1000 ? sales / 10 : 0;
}

` + dao('SalesDao', `long sumByMonth(int month) throws SQLException {
    return number(connection, "SELECT COALESCE(SUM(kwota), 0) FROM sprzedaz WHERE miesiac = ?", month);
}`)) },
    28: { prompt: 'Porównaj dwa sprawdzenia istnienia: COUNT i EXISTS. Obejrzyj plan drugiego.', hint: 'EXISTS może skończyć po pierwszym trafieniu.', solution: M('CREATE TABLE uzytkownicy (miasto VARCHAR(10)); INSERT INTO uzytkownicy SELECT CASE WHEN MOD(x, 2) = 0 THEN \'Lublin\' ELSE \'Gdynia\' END FROM SYSTEM_RANGE(1, 10000);', `System.out.println("COUNT: " + (number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE miasto = ?", "Lublin") > 0));
System.out.println("LIMIT 1: " + (number(connection, "SELECT COUNT(*) FROM (SELECT 1 FROM uzytkownicy WHERE miasto = ? LIMIT 1)", "Lublin") > 0));
try (Statement statement = connection.createStatement()) {
    for (String sql : List.of("SELECT COUNT(*) FROM uzytkownicy WHERE miasto = 'Lublin'", "SELECT 1 FROM uzytkownicy WHERE miasto = 'Lublin' LIMIT 1")) {
        try (ResultSet row = statement.executeQuery("EXPLAIN ANALYZE " + sql)) {
            row.next();
            String plan = row.getString(1);
            System.out.println(plan.substring(plan.indexOf("scanCount"), plan.indexOf("*/", plan.indexOf("scanCount"))).strip()); // ile wierszy przeczytała
        }
    }
}`, RUN) },
    29: { prompt: 'Sprawdź testem, że poza klasami DAO nikt nie używa SQL.', hint: 'Przejrzyj źródła i poszukaj słów SELECT, INSERT, UPDATE, DELETE.', solution: A(`static List<String> violations(Map<String, String> sources) {
    Pattern sql = Pattern.compile("\\"\\\\s*(SELECT|INSERT|UPDATE|DELETE)\\\\b", Pattern.CASE_INSENSITIVE); // napis zaczynający się od polecenia
    return sources.entrySet().stream().filter(file -> !file.getKey().endsWith("Dao.java") && sql.matcher(file.getValue()).find()).map(Map.Entry::getKey).sorted().toList();
}

`, `Map<String, String> sources = Map.of(
        "UserDao.java", "prepareStatement(\\"SELECT 1 FROM uzytkownicy\\")",
        "Registration.java", "if (users.exists(email)) return \\"adres zajęty\\";",
        "Report.java", "executeQuery(\\"select * from uzytkownicy\\")");
System.out.println("SQL poza DAO: " + violations(sources)); // [Report.java]
// w prawdziwym projekcie czytaj pliki przez Files.walk albo użyj biblioteki ArchUnit`, 'Exception', ['java.util.regex.Pattern']) },
    30: { prompt: 'Złóż konta: DAO z zapisem, szukaniem i zmianą, zasady poza nim, wyścig obsłużony i test zasad bez bazy.', hint: 'Połącz zadania 5, 6, 18 i 20.', solution: M(USQL.replace(';', '') + '; ALTER TABLE uzytkownicy ADD COLUMN aktywny BOOLEAN DEFAULT TRUE;', `System.out.println("sama zasada: " + problems("zly", "A")); // bez bazy
Accounts accounts = new Accounts(new UserDao(connection));
System.out.println(accounts.register("a@x.pl", "Anna"));
System.out.println(accounts.register("a@x.pl", "Adam"));
System.out.println(accounts.block(1) + ", " + accounts.block(1) + ", " + accounts.block(9));`, `static class EmailTakenException extends RuntimeException {
}

record UserDao(Connection connection) { // tylko SQL
    int insert(String email, String name) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, email);
            statement.setString(2, name);
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) throw new EmailTakenException();
            throw e;
        }
    }

    Optional<Boolean> findActive(int id) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("SELECT aktywny FROM uzytkownicy WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet row = statement.executeQuery()) {
                return row.next() ? Optional.of(row.getBoolean(1)) : Optional.empty();
            }
        }
    }

    void setActive(int id, boolean active) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("UPDATE uzytkownicy SET aktywny = ? WHERE id = ?")) {
            statement.setBoolean(1, active);
            statement.setInt(2, id);
            statement.executeUpdate();
        }
    }
}

static List<String> problems(String email, String name) {
    List<String> result = new ArrayList<>();
    if (!email.contains("@")) result.add("zły adres");
    if (name.length() < 2) result.add("za krótkie imię");
    return result;
}

record Accounts(UserDao users) { // tylko zasady
    String register(String email, String name) throws SQLException {
        List<String> problems = problems(email, name);
        if (!problems.isEmpty()) return problems.toString();
        try {
            return "konto nr " + users.insert(email, name);
        } catch (EmailTakenException e) { // działa także przy dwóch osobach naraz
            return "adres zajęty";
        }
    }

    String block(int id) throws SQLException {
        Optional<Boolean> active = users.findActive(id);
        if (active.isEmpty()) return "nie ma konta " + id;
        if (!active.get()) return "już zablokowane";
        users.setActive(id, false);
        return "zablokowane";
    }
}

`) },
  },
  quiz: {
    1: Q('B', 'Za co odpowiada DAO?', ['Za decyzję, czy klient dostanie rabat i kiedy', 'Za zapis i odczyt danych, czyli za cały SQL', 'Za wygląd formularza i teksty na przyciskach', 'Za wysyłanie maili po rejestracji'], 'Reszta programu woła metody i nie widzi zapytań. Zasady trzyma kod, który z DAO korzysta.'),
    2: Q('D', 'Który fragment nie pasuje do UserDao?', ['SELECT 1 FROM uzytkownicy WHERE email = ?', 'Zamiana wiersza na obiekt User', 'Odczyt numeru nadanego przez bazę', 'if (wiek < 18) return "za młody"'], 'To zasada firmy. Gdy granica się zmieni, nikt nie powinien ruszać kodu z SQL.'),
    3: Q('A', 'Kolumna email zmienia nazwę na adres. Ile klas poprawiasz przy dobrym DAO?', ['Jedną, tę z zapytaniami', 'Każdą, która zna użytkownika', 'Żadnej, Java zmieni nazwę sama', 'Tyle, ile jest formularzy na stronie'], 'Nazwy kolumn występują tylko tam. Metoda existsByEmail zostaje bez zmian.'),
    4: J('C', 'Co wypisze:', ['false', '1', 'true', 'a@x.pl'], 'Znalazł się wiersz, więc next() oddaje true. Samego adresu nie trzeba nawet czytać.', 'PreparedStatement statement = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?");\nstatement.setString(1, "a@x.pl");\nSystem.out.println(statement.executeQuery().next());', [U]),
    5: J('A', 'Co wypisze:', ['false', 'true', 'Błąd', 'null'], 'Baza porównuje dokładnie: „A@X.PL” to inny napis. Ustal jeden zapis, np. małe litery, przed szukaniem i przed zapisem.', 'PreparedStatement statement = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?");\nstatement.setString(1, "A@X.PL");\nSystem.out.println(statement.executeQuery().next());', [U]),
    6: J('D', 'Co się stanie?', ['Wypisze 3', 'Wypisze 0', 'Wiersz zostanie nadpisany', 'SQLException z kodem 23505'], 'UNIQUE nie przyjmie drugiego takiego adresu. DAO powinno zamienić ten kod na wyjątek z jasną nazwą.', 'int added = connection.createStatement().executeUpdate("INSERT INTO uzytkownicy VALUES (3, \'a@x.pl\')");\nSystem.out.println(added);', [U], { ocz: 'BLAD 23505' }),
    7: J('B', 'Co wypisze:', ['true', 'false', 'Błąd', '0'], 'Nie ma numeru 9, więc zmieniło się zero wierszy. boolean mówi o tym wywołującemu bez wyjątku.', 'int changed = connection.createStatement().executeUpdate("UPDATE uzytkownicy SET email = \'n@x.pl\' WHERE id = 9");\nSystem.out.println(changed == 1);', [U]),
    8: J('C', 'Co wypisze:', ['[a@x.pl, o@x.pl]', 'Błąd', '[]', 'null'], 'Tabela ma literówkę, ale catch oddał pustą listę. Awaria wygląda jak brak użytkowników.', 'List<String> emails = new ArrayList<>();\ntry {\n    ResultSet row = connection.createStatement().executeQuery("SELECT email FROM uzytkownik");\n    while (row.next()) emails.add(row.getString(1));\n} catch (SQLException e) {\n    emails = List.of();\n}\nSystem.out.println(emails);', [U]),
    9: J('A', 'Co wypisze:', ['Optional.empty', 'null', 'Błąd', 'Optional[null]'], 'Brak wiersza to zwykła odpowiedź. Optional przypomina wywołującemu, że musi coś z tym zrobić.', 'PreparedStatement statement = connection.prepareStatement("SELECT email FROM uzytkownicy WHERE id = ?");\nstatement.setInt(1, 9);\nResultSet row = statement.executeQuery();\nSystem.out.println(row.next() ? Optional.of(row.getString(1)) : Optional.empty());', [U]),
    10: J('D', 'Co wypisze:', ['null', 'Błąd', '1', '0'], 'COALESCE zamienia brak sumy na zero. Bez niego SUM z pustej tabeli oddałby NULL.', 'ResultSet row = connection.createStatement().executeQuery("SELECT COALESCE(SUM(kwota), 0) FROM sprzedaz");\nrow.next();\nSystem.out.println(row.getInt(1));', [tab('sprzedaz', 'kwota INT', [])]),
    11: J('B', 'Co wypisze:', ['true true', 'true false', 'false false', 'Błąd'], 'Pierwszy UPDATE wziął ostatnią sztukę. Drugi nie znalazł wiersza ze sztuk > 0, więc nikt nie sprzeda kubka, którego nie ma.', 'for (int i = 0; i < 2; i++) {\n    int changed = connection.createStatement().executeUpdate("UPDATE magazyn SET sztuk = sztuk - 1 WHERE towar = \'kubek\' AND sztuk > 0");\n    System.out.println(changed == 1);\n}', [tab('magazyn', 'towar VARCHAR(10), sztuk INT', [['kubek', 1]])]),
    12: J('C', 'Co wypisze:', ['2', '1', '0', 'Błąd'], 'Oba zapisy były w jednej transakcji i rollback() cofnął oba. Gdyby DAO samo robiło commit(), pierwszy by został.', 'connection.setAutoCommit(false);\nconnection.createStatement().executeUpdate("INSERT INTO zamowienia VALUES (1)");\nconnection.createStatement().executeUpdate("INSERT INTO zamowienia VALUES (2)");\nconnection.rollback();\nResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM zamowienia");\nrow.next();\nSystem.out.println(row.getInt(1));', [tab('zamowienia', 'nr INT', [])]),
    13: J('A', 'Co wypisze:', ['1', '2', '0', 'Błąd'], 'commit() po pierwszym zapisie zamknął mu drogę powrotną. Dlatego DAO nie powinno samo zatwierdzać.', 'connection.setAutoCommit(false);\nconnection.createStatement().executeUpdate("INSERT INTO zamowienia VALUES (1)");\nconnection.commit();   // zrobiło to DAO\nconnection.createStatement().executeUpdate("INSERT INTO zamowienia VALUES (2)");\nconnection.rollback();\nResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM zamowienia");\nrow.next();\nSystem.out.println(row.getInt(1));', [tab('zamowienia', 'nr INT', [])]),
    14: J('D', 'Co się stanie?', ['Wypisze true', 'Wypisze false', 'Wypisze null', 'SQLException, wynik jest już zamknięty'], 'Zamknięcie polecenia zamyka jego wyniki. DAO powinno oddać listę albo obiekt, a nie ResultSet.', 'ResultSet row;\ntry (Statement statement = connection.createStatement()) {\n    row = statement.executeQuery("SELECT * FROM uzytkownicy");\n}\nSystem.out.println(row.next());', [U], { ocz: 'BLAD 90007' }),
    15: J('B', 'Co wypisze:', ['adres zajęty', 'zły adres', 'zapisane', 'Błąd'], 'Pierwszy warunek kończy metodę, zanim ktokolwiek zapyta bazę. Najtańsze sprawdzenie stawiaj na początku.', 'String email = "zly";\nString result;\nif (!email.contains("@")) result = "zły adres";\nelse if (email.startsWith("zly")) result = "adres zajęty";\nelse result = "zapisane";\nSystem.out.println(result);'),
    16: Q('C', 'Zasada „imię ma co najmniej 2 znaki” siedzi w metodzie z SQL. Czego wymaga jej test?', ['Tylko dwóch napisów i porównania wyniku', 'Przeglądarki i konta administratora', 'Działającej bazy z tabelą', 'Wyłączenia sprawdzania w bazie'], 'Osobna metoda z zasadą przyjmuje zwykły tekst. Test trwa wtedy milisekundę.'),
    17: Q('B', 'existsByEmail() oddało false, a insert() i tak dostał 23505. Jak to możliwe?', ['Baza pomyliła kolumny w tabeli użytkowników', 'Ktoś inny zapisał ten adres w międzyczasie', 'Metoda exists sprawdza tylko pierwszy wiersz', 'JDBC zapisało wiersz dwa razy'], 'Między pytaniem a zapisem jest luka. Zamyka ją dopiero UNIQUE.'),
    18: Q('D', 'UNIQUE jest w bazie. Po co jeszcze existsByEmail() przed zapisem?', ['Bez niego UNIQUE nie działa', 'Żeby baza zapamiętała adres i szybciej wykonała INSERT', 'Bo SQL wymaga dwóch kroków', 'Dla miłego komunikatu, zanim użytkownik wypełni resztę'], 'To wygoda, a nie ochrona. Kod 23505 trzeba obsłużyć tak czy inaczej.'),
    19: Q('A', 'Program ma tylko sprawdzenie exists, bez UNIQUE. Co zobaczysz po roku?', ['Kilka par kont z tym samym adresem', 'Nic, sprawdzenie w Javie zawsze wystarcza', 'Tabelę, do której nie da się pisać', 'Błąd kompilacji w klasie DAO'], 'Podwójne kliknięcie albo dwa serwery w tej samej chwili i gotowe.'),
    20: Q('C', 'Kto powinien wypisać „Ten adres jest zajęty”?', ['DAO, bo jako pierwsze poznaje wynik zapytania', 'Baza, w treści błędu', 'Kod obsługujący użytkownika', 'Sterownik JDBC'], 'Import z pliku zapisze to do raportu, a strona pokaże przy polu. DAO nie wie, kto pyta.'),
    21: Q('B', 'System.out.println w DAO. Co to psuje?', ['Połączenie z bazą, bo konsola zajmuje je do końca programu', 'Nic nie widać na stronie, a testów nie da się sprawdzić', 'Kolejność wierszy w tabeli', 'Transakcję, bo wypisanie ją kończy'], 'Zwróć wartość albo rzuć wyjątek. Do śledzenia służy logger.'),
    22: Q('D', 'Która nazwa metody mówi najwięcej?', ['get(String s)', 'doQuery1(String s)', 'process(String s)', 'findByEmail(String email)'], 'Wiadomo, co wraca i po czym szukasz, bez otwierania klasy.'),
    23: Q('A', 'find…() i get…(). Jaka bywa umowa między nimi?', ['find oddaje Optional, get rzuca wyjątek, gdy nie ma', 'find szuka w bazie, a get bierze obiekt tylko z pamięci', 'find jest dla liczb, get dla napisów', 'find kasuje wiersz po odczycie'], 'To zwyczaj, a nie reguła Javy. Ważne, żeby w całym projekcie był ten sam.'),
    24: Q('C', 'Co powinna oddać metoda delete(id)?', ['Cały usunięty wiersz w postaci otwartego ResultSet', 'Napis „OK” albo „nie OK”', 'boolean albo liczbę usuniętych wierszy', 'Nic, i tak nie ma co sprawdzać'], 'Zero mówi: tego numeru nie było. Wywołujący zdecyduje, czy to kłopot.'),
    25: Q('B', 'Jedna klasa AppDao ma 120 metod dla 30 tabel. Co z tym zrobić?', ['Nic, wszystko jest w jednym miejscu', 'Podzielić: UserDao, OrderDao, ProductDao', 'Zmienić nazwy na krótsze i usunąć komentarze', 'Zrobić 120 klas, po jednej na metodę'], 'Zmiana zamówień nie powinna dotykać pliku z użytkownikami.'),
    26: Q('D', 'Pozycje zamówienia mają osobną tabelę. Czy muszą mieć osobne DAO?', ['Tak, bo każda tabela w bazie musi mieć własną klasę DAO', 'Tak, bo tak wymaga JDBC', 'Nie, pozycji nie zapisuje się w bazie', 'Nie muszą, OrderDao może zapisać zamówienie w całości'], 'Pozycja nie żyje bez zamówienia. Myśl o pojęciach, nie o tabelach.'),
    27: Q('A', 'Raport łączy pięć tabel. Do którego DAO go włożyć?', ['Do osobnej klasy, np. SalesReportDao', 'Do UserDao, bo jest pierwsze alfabetycznie', 'Do każdego po kawałku', 'Do strony, która go pokazuje'], 'Raporty zmieniają się z innych powodów niż zapis zamówień.'),
    28: Q('C', 'DAO dostaje Connection z zewnątrz, a nie otwiera własnego. Co to daje?', ['Zapytania są krótsze, bo połączenie pamięta tabele', 'Połączenie nigdy się nie zamknie', 'Dwa DAO mogą działać w jednej transakcji', 'Nie trzeba już haseł'], 'Zamówienie i magazyn zmieniają się razem albo wcale. Na osobnych połączeniach by się nie dało.'),
    29: Q('B', 'Kto powinien zawołać commit()?', ['Każda metoda DAO na końcu', 'Kod, który zna całą operację', 'Baza po godzinie bezczynności', 'Konstruktor DAO'], 'Tylko on wie, że do kompletu brakuje jeszcze zapisu w magazynie.'),
    30: Q('D', 'DAO trzyma jedno Connection w polu, a strona ma stu użytkowników. Co grozi?', ['Nic, połączenie samo się rozmnoży', 'Zapytania ustawią się w kolejce alfabetycznej', 'Baza da każdemu nowe hasło', 'Transakcje różnych osób się wymieszają'], 'W prawdziwym programie DAO dostaje DataSource i bierze połączenie na czas operacji. To późniejsza lekcja.'),
    31: Q('A', 'SQLException wychodzi z DAO aż do strony. Jaki jest minus?', ['Każda warstwa musi znać klasy java.sql', 'Wyjątek zgubi swój komunikat', 'Baza zamknie się po drugim błędzie', 'Nie da się go złapać'], 'Zamień go w DAO na własny wyjątek i zachowaj przyczynę.'),
    32: Q('C', 'throw new DataException("Błąd zapisu") bez przyczyny. Czego zabraknie w logu?', ['Godziny zdarzenia', 'Nazwy programu', 'Kodu SQL i prawdziwego powodu', 'Numeru wersji Javy'], 'Dodaj e jako drugi argument. Szukanie awarii trwa wtedy minutę zamiast godziny.'),
    33: Q('B', 'Czy DAO może wykonać dwa zapytania w jednej metodzie?', ['Nie, jedna metoda to jedno zapytanie', 'Tak, gdy razem robią jedną rzecz', 'Tak, ale tylko gdy oba są typu SELECT', 'Nie, baza przyjmie tylko pierwsze'], 'Np. zapis zamówienia i jego pozycji. Obie części niech będą w tej samej transakcji.'),
    34: Q('D', 'Rabat „10% od 500 zł” jest w SQL raportu i w Javie koszyka. Co się stanie po zmianie progu?', ['Baza sama przeliczy stare raporty według nowego progu', 'Kompilator wskaże różnicę', 'Raport przestanie działać', 'Ktoś poprawi jedno i liczby się rozjadą'], 'Policz raz i zapisz wynik w kolumnie. Raport tylko go zsumuje.'),
    35: Q('A', 'Czy każdy warunek w SQL to zasada w złym miejscu?', ['Nie, WHERE dzial = ? to po prostu wybór danych', 'Tak, dlatego każde WHERE trzeba zamienić na filter() w Javie', 'Tak, poza warunkiem na klucz', 'Nie, ale tylko w SELECT z jedną kolumną'], 'Baza filtruje milion wierszy szybciej. Kłopotem jest zasada firmy ukryta w zapytaniu, np. próg rabatu.'),
    36: Q('C', 'Pobierasz wszystkich 200 000 klientów, a w Javie zostawiasz tych z Lublina. Co poprawić?', ['Zwiększyć pamięć programu, żeby lista się zmieściła', 'Podzielić listę na dwie', 'Dodać metodę findByCity(miasto) z WHERE', 'Zapisać listę do pliku'], 'Po sieci jedzie wtedy tylko to, co potrzebne. Indeks na mieście jeszcze pomoże.'),
    37: Q('B', 'Czym zastąpić DAO w teście zasad?', ['Kopią bazy produkcyjnej z prawdziwymi klientami', 'Prostą wersją na mapie lub zbiorze', 'Pustym plikiem tekstowym', 'Drugim takim samym DAO'], 'Test sprawdza zasady, więc wystarczy, że „baza” pamięta, co jej dano.'),
    38: Q('D', 'Atrapa na zbiorze przeszła testy. Czego nie sprawdziła?', ['Czy zasada o małpie działa', 'Czy komunikat dla zajętego adresu jest poprawny', 'Czy zapis się w ogóle odbył', 'Czy SQL w prawdziwym DAO jest poprawny'], 'Dlatego DAO ma własny, mały test z prawdziwą bazą.'),
    39: Q('A', 'Jaki test pasuje do samego DAO?', ['Z prawdziwą bazą: zapisz, odczytaj, porównaj', 'Bez bazy, z udawanym ResultSet i gotowymi wierszami', 'Taki, który sprawdza kolory na stronie', 'Żaden, SQL nie wymaga testów'], 'Udawany ResultSet nie zauważy literówki w nazwie kolumny.'),
    40: Q('C', 'Ta sama rejestracja działa na stronie i w imporcie. Co jest wspólne?', ['Tylko nazwa programu', 'Komunikaty i kolory', 'DAO i zasady, inne jest wejście', 'Nic, trzeba skopiować kod'], 'Strona pokazuje błąd przy polu, a import wpisuje go do raportu. Środek jest ten sam.'),
    41: Q('B', 'Skrypt na jeden raz: wczytaj plik i dodaj 50 wierszy. Czy robić DAO?', ['Tak, zawsze z interfejsem, atrapą i kompletem testów', 'Nie musisz, jedna krótka metoda wystarczy', 'Tak, i do tego osobną bazę', 'Nie, bo DAO nie umie dodawać'], 'Podział opłaca się tam, gdzie kod będzie żył i się zmieniał.'),
    42: Q('D', 'DAO z metodą execute(String sql). Co jest nie tak?', ['Jest za krótkie', 'Nie da się jej wywołać dwa razy na tym samym połączeniu z bazą', 'Działa tylko z SELECT', 'SQL wraca do reszty programu, a z nim ryzyko wstrzyknięcia'], 'Metody mają nazywać potrzeby programu, a nie przepuszczać dowolne zapytania.'),
    43: Q('A', 'findAll() dla tabeli z 5 milionami wierszy. Co zrobić?', ['Dać metodę ze stroną albo z warunkiem', 'Zostawić, bo baza i tak odda wiersze bardzo szybko', 'Wywołać ją dwa razy po połowie', 'Usunąć stare wiersze'], 'Lista pięciu milionów obiektów zajmie całą pamięć. Taką metodę lepiej w ogóle usunąć.'),
    44: Q('C', 'DAO ustawia pole status na „nowe” przy INSERT. Czy to zasada?', ['Nie, status nie jest daną', 'Tak, i dlatego kolumny status nie powinno być w tabeli', 'Raczej tak, stan początkowy niech poda zamówienie', 'Nie, bo DAO może wpisywać dowolne wartości'], 'Inaczej import starych, wysłanych zamówień zapisze je jako nowe.'),
    45: Q('B', 'Data utworzenia: wpisać w Javie czy DEFAULT CURRENT_TIMESTAMP w bazie?', ['Tylko w bazie, bo Java nie zna strefy czasowej serwera', 'Oba sposoby są dobre, trzymaj się jednego', 'Nigdzie, data nie jest potrzebna', 'Raz tak, raz tak, dla równowagi'], 'W Javie łatwiej ją podmienić w teście. W bazie obejmie też ręczne wpisy.'),
    46: Q('D', 'Wywołujący przekazuje do DAO surowe hasło. Co powinno trafić do bazy?', ['Samo hasło, bo DAO nie zna zasad bezpieczeństwa', 'Hasło odwrócone od końca', 'Hasło i jego długość', 'Gotowy skrót policzony wcześniej, poza DAO'], 'DAO zapisuje, co dostanie. Dlatego nazwij parametr passwordHash, żeby nikt się nie pomylił.'),
    47: Q('A', 'insert(String, String, String) z trzema napisami. Jaki błąd grozi?', ['Zamiana imienia z adresem miejscami', 'Za długie zapytanie', 'Brak miejsca w bazie', 'Podwójny zapis'], 'Przekaż jeden obiekt, np. insert(newUser). Kompilator pomoże przy zmianach.'),
    48: Q('C', 'Czy DAO powinno znać klasy HTTP, np. HttpServletRequest?', ['Tak, bo z żądania najłatwiej odczytać parametry', 'Tak, ale tylko do odczytu', 'Nie, wtedy nie użyjesz go w imporcie', 'Nie, bo HTTP jest za wolne'], 'DAO dostaje zwykłe wartości. Skąd przyszły, to nie jego sprawa.'),
    49: Q('B', 'Metoda DAO ma parametr boolean: find(true). Co poprawić?', ['Nic, true jest zawsze jasne', 'Dwie metody: findActive() i findAll()', 'Zamienić boolean na int', 'Dodać drugi boolean dla wyjaśnienia'], 'Przy wywołaniu find(true) nikt nie zgadnie, co znaczy true.'),
    50: Q('D', 'Dwa miejsca potrzebują niemal tego samego zapytania, jedno sortuje po dacie. Co robić?', ['Skopiować całe DAO', 'Sortować zawsze w przeglądarce', 'Dać sortowanie jako wolny tekst od klienta', 'Wspólna metoda prywatna i dwie publiczne'], 'Część SELECT zostaje jedna. Tekst sortowania od klienta to droga do SQL Injection.'),
    51: Q('A', 'Metoda DAO oddaje null, gdy nic nie ma. Czym to grozi?', ['Ktoś zapomni sprawdzić i dostanie NullPointerException', 'Baza zapisze null w tabeli przy następnym zapisie obiektu', 'Połączenie zostanie otwarte', 'Metoda będzie działać wolniej'], 'Optional dla jednego obiektu, pusta lista dla wielu.'),
    52: Q('C', 'Czy metoda listująca powinna oddawać Optional<List<User>>?', ['Tak, to najpełniejsza informacja', 'Tak, gdy użytkowników jest mało', 'Nie, pusta lista już mówi „nic nie ma”', 'Nie, bo Optional nie przyjmuje list'], 'Dwa sposoby na „nic” zmuszają do dwóch sprawdzeń.'),
    53: Q('B', 'Przenosisz program z H2 na PostgreSQL. Gdzie spodziewasz się zmian?', ['W zasadach rejestracji, bo zależą od rodzaju bazy', 'W klasach DAO i w ustawieniach połączenia', 'W tekstach na stronie', 'Wszędzie po trochu'], 'Np. MERGE i FINAL TABLE mają tam inne odpowiedniki. Reszta nie zna bazy.'),
    54: Q('D', 'Dane mają przyjść z cudzego API zamiast z bazy. Co z kodem zasad?', ['Trzeba go przepisać, bo API nie zwraca wierszy tabeli', 'Trzeba dodać do niego HTTP', 'Trzeba usunąć testy', 'Zostaje, wymieniasz klasę dostarczającą dane'], 'Woła findById() i nie wie, co jest w środku. Pamiętaj tylko o nowych błędach, np. braku sieci.'),
    55: Q('A', 'W pętli po 300 zamówieniach wołasz users.findById(). Co jest nie tak?', ['300 zapytań zamiast jednego z IN lub JOIN', 'findById działa tylko raz', 'Pętla zamknie połączenie', 'Nic, małe metody DAO są po to, żeby wołać je w pętli'], 'Dodaj metodę findByIds(lista). Wygodne małe metody łatwo prowadzą do N+1.'),
    56: Q('C', 'Kiedy cache wewnątrz DAO jest zdradliwy?', ['Gdy tabela ma klucz główny i kilka dodatkowych indeksów', 'Gdy zapytanie jest krótkie', 'Gdy ktoś zmieni dane z boku i nikt nie wyczyści pamięci', 'Gdy metoda oddaje Optional'], 'Drugi serwer albo ręczny UPDATE i pokazujesz stare dane. Dodawaj go świadomie, z czasem ważności.'),
    57: Q('B', 'count() > 0 czy exists() do sprawdzenia, czy są zamówienia?', ['count(), bo oddaje więcej informacji', 'exists(), bo baza może skończyć po pierwszym', 'Obojętnie przy każdej wielkości tabeli', 'Żadne, trzeba pobrać listę'], 'Przy milionie pasujących wierszy różnica jest duża. Przy pytaniu po kluczu żadna.'),
    58: Q('D', 'takeOne() robi UPDATE z warunkiem sztuk > 0. To zasada w SQL. Czy to źle?', ['Tak, warunek trzeba przenieść do Javy i sprawdzić wcześniej', 'Tak, usuń warunek', 'Nie, bo magazyn nie ma zasad', 'Nie, tylko tak sprawdzenie i zmiana są jednym krokiem'], 'Ochrona przed wyścigiem jest ważniejsza niż czysty podział. Decyzję „brak towaru” podejmie wywołujący.'),
    59: Q('A', 'Dwie osoby zmieniają opis tego samego produktu. Które DAO nie zgubi zmiany?', ['UPDATE … WHERE id = ? AND wersja = ?', 'UPDATE … WHERE id = ?', 'DELETE i INSERT', 'SELECT tuż przed zapisem'], 'Drugi zapis trafi na inną wersję i zmieni 0 wierszy. DAO odda false, a program poprosi o odświeżenie.'),
    60: Q('C', 'Test zasad trwa 20 sekund, bo stawia bazę. Co zrobić?', ['Uruchamiać go raz w miesiącu', 'Zostawić jeden test, a resztę zasad sprawdzać ręcznie', 'Oddzielić zasady i testować je bez bazy', 'Kupić szybszy dysk'], 'Kilka testów z bazą zostaje dla DAO. Zasady sprawdzisz setkami przypadków w sekundę.'),
    61: Q('B', 'Kto zamyka PreparedStatement utworzony w DAO?', ['Ten, kto wywołał metodę DAO', 'DAO, przez try-with-resources', 'Baza po godzinie', 'Nikt, sprząta kompilator'], 'Kto otworzył, ten zamyka. Połączenia z zewnątrz DAO nie zamyka, bo go nie otwierało.'),
    62: Q('D', 'DAO dostało Connection w konstruktorze i zamyka je po pierwszej metodzie. Skutek?', ['Program oszczędza pamięć', 'Transakcja się zatwierdzi', 'Nic, otworzy się nowe', 'Drugie wywołanie rzuci wyjątek'], 'Połączenie zamyka jego właściciel. Reszta operacji mogła go jeszcze potrzebować.'),
    63: Q('A', 'Pole tableName w DAO przychodzi z formularza. Co grozi?', ['SQL Injection, bo nazwy tabeli nie da się dać przez ?', 'Zbyt długa nazwa klasy', 'Brak polskich znaków', 'Nic, to tylko nazwa'], 'Nazwy tabel i kolumn mają pochodzić z kodu albo ze stałej listy.'),
    64: Q('C', 'Spring: adnotacja @Repository na klasie DAO. Co dodaje oprócz rejestracji?', ['Tworzy brakujące tabele na podstawie pól tej klasy', 'Pisze za Ciebie zapytania', 'Tłumaczy wyjątki bazy na wspólne klasy Springa', 'Szyfruje dane'], 'Dostaniesz np. DuplicateKeyException zamiast kodu 23505.'),
    65: Q('B', 'Spring Data: interfejs z metodą findByEmail(String email). Kto pisze SQL?', ['Baza przy starcie', 'Biblioteka, na podstawie nazwy metody', 'Kompilator Javy', 'Administrator serwera'], 'Literówka w nazwie wyjdzie przy starcie programu. Znajomość SQL przyda się, gdy zapytanie będzie wolne.'),
    66: Q('D', 'Rekrutacja: „po co DAO?”', ['Żeby program miał więcej warstw', 'Bo JDBC tego wymaga', 'Żeby baza działała szybciej, bo DAO pamięta wyniki poprzednich zapytań', 'Żeby SQL był w jednym miejscu, a zasady dało się testować bez bazy'], 'Dodaj przykład: zmiana kolumny dotyka jednej klasy.'),
    67: Q('A', 'Rekrutacja: „sprawdzam exists i potem zapisuję. Co może pójść źle?”', ['Wyścig dwóch osób, dlatego trzeba też UNIQUE', 'Nic, to wzorcowe rozwiązanie', 'Za dużo pamięci', 'Baza nie zna słowa exists'], 'Powiedz też, co robisz z kodem 23505: zamieniam go na „adres zajęty”.'),
    68: Q('C', 'Jak DAO powinno potraktować błąd, którego nie zna?', ['Zignorować', 'Wypisać na ekran i oddać null', 'Oddać go wyżej razem z przyczyną', 'Powtórzyć zapytanie sto razy'], 'Zamieniaj tylko te kody, które rozumiesz. Reszta niech dotrze do logu cała.'),
    69: Q('B', 'Nowa zasada: konto tylko dla osób z listy zaproszeń w tabeli. Kto co robi?', ['DAO samo odmawia zapisu i wysyła mail do administratora', 'DAO sprawdza listę, a decyzję podejmuje rejestracja', 'Rejestracja pisze własny SELECT', 'Baza wysyła zaproszenie'], 'invitations.existsByEmail(email) to pytanie o dane. „Nie wpuszczam” to decyzja.'),
    70: Q('D', 'W DAO jest metoda isAdult(User u). Gdzie jej miejsce?', ['Dobrze jest, użytkownik jest z bazy', 'W tabeli, jako kolumna', 'W sterowniku', 'W klasie User albo w zasadach'], 'Nie dotyka bazy, więc nie ma powodu, żeby mieszkała obok SQL.'),
    71: Q('A', 'Zapis trwa 5 razy dłużej od czasu, gdy metoda DAO robi SELECT po każdym INSERT. Co sprawdzić?', ['Czy ktoś w ogóle używa odczytanego obiektu', 'Czy tabela ma nazwę po polsku', 'Czy klasa ma konstruktor', 'Czy numer jest parzysty'], 'Numer i tak masz z getGeneratedKeys(). Pełny odczyt rób, gdy naprawdę jest potrzebny.'),
    72: Q('C', 'Metoda insertIfAbsent(email) w jednym poleceniu. Co zyskujesz?', ['Zapytanie nie wymaga tabeli', 'Adres zapisze się dwa razy dla pewności', 'Nie ma luki między sprawdzeniem a zapisem', 'Nie potrzebujesz już połączenia'], 'W PostgreSQL: INSERT … ON CONFLICT DO NOTHING. Wynik 0 znaczy, że adres już był.'),
    73: Q('B', 'Usługa woła 6 metod DAO, każda otwiera własne połączenie. Dwa kłopoty to:', ['Za krótkie nazwy i za dużo klas', 'Brak wspólnej transakcji i więcej czekania', 'Brak kolorów i brak dźwięku', 'Podwójne klucze i puste tabele'], 'Weź jedno połączenie na całą operację i podaj je wszystkim.'),
    74: Q('D', 'Pole static Connection w DAO. Dlaczego to zły pomysł?', ['Pole static nie może przechowywać obiektów sterownika', 'Połączenie będzie szyfrowane', 'Baza odrzuca pola statyczne', 'Wszyscy dzielą jedno połączenie i jedną transakcję'], 'rollback() jednej osoby cofnie zapis drugiej. A po zerwaniu nikt go nie otworzy na nowo.'),
    75: Q('A', 'DAO dla ustawień programu trzyma dane w pliku, a nie w bazie. Czy to nadal DAO?', ['Tak, ukrywa sposób przechowywania danych', 'Nie, DAO wymaga SQL', 'Tak, ale tylko dla plików XML', 'Nie, pliki czyta się bez klas'], 'Wywołujący prosi o ustawienie i nie wie, skąd się wzięło.'),
    76: Q('C', 'Klient zgłasza: „zmieniłem adres, a nic się nie stało”. Co mogło zawinić w DAO?', ['Zbyt długa nazwa metody', 'Brak komentarza', 'Nikt nie sprawdził, że UPDATE zmienił 0 wierszy', 'Użycie Optional'], 'Oddawaj boolean i reaguj na false. Cisza to najgorszy rodzaj błędu.'),
    77: Q('B', 'Dlaczego lepiej, gdy zasada przyjmuje liczbę, np. canBorrow(borrowed), a nie DAO?', ['Liczbę da się przekazać szybciej niż obiekt z połączeniem', 'Test podaje 2, 3 albo 4 i nie potrzebuje żadnej atrapy', 'DAO nie da się przekazać do metody', 'Metoda będzie statyczna, a to wymagane'], 'Najpierw zbierz dane, potem zdecyduj. Decyzja staje się zwykłym rachunkiem.'),
    78: Q('D', 'W recenzji kodu widzisz SELECT w klasie strony. Jaka uwaga jest pomocna?', ['„Źle.”', '„SQL jest brzydki.”', '„Usuń stronę.”', '„Przenieś do OrderDao, wtedy użyje tego też eksport”'], 'Powiedz, dokąd i po co. Autor od razu wie, co zrobić.'),
    79: Q('A', 'Stary program ma SQL w 40 klasach. Od czego zacząć porządki?', ['Od jednej tabeli, przy okazji najbliższej zmiany', 'Od przepisania całego programu w jeden weekend', 'Od usunięcia testów', 'Od zmiany bazy danych'], 'Małe kroki da się sprawdzić i cofnąć. Po każdym program działa.'),
    80: Q('C', 'Jak poznać, że DAO wie za dużo?', ['Ma prywatne pole', 'Używa PreparedStatement', 'Są w nim słowa: rabat, premia, wyślij mail', 'Oddaje listę'], 'Każde takie słowo to zasada albo inne zadanie. Przenieś je wyżej.'),
    81: Q('B', 'A jak poznać, że kod zasad wie za dużo o bazie?', ['Ma instrukcję if', 'Importuje java.sql.ResultSet', 'Zwraca napis', 'Woła metodę innej klasy'], 'Importy szybko zdradzają pomieszanie. Można to nawet sprawdzać testem.'),
    82: Q('D', 'updateStatus(int id, String status) przyjmie „wyslaneee”. Jak temu zapobiec?', ['Dłuższą kolumną w bazie', 'Komentarzem przy metodzie', 'Drugim parametrem', 'Typem enum Status i CHECK w tabeli'], 'Kompilator nie przepuści literówki, a CHECK obroni przed ręcznym wpisem.'),
    83: Q('A', 'Wynik findAll() ktoś posortował u siebie przez sort(). Jak uchronić się przed zmianą cudzej listy?', ['Oddawać nową listę przy każdym wywołaniu', 'Zabronić sortowania w umowie z klientem', 'Trzymać jedną wspólną listę w polu', 'Oddawać ResultSet'], 'Bez wspólnego pola nikt nikomu nie przeszkodzi. List.copyOf() dodatkowo zablokuje zmiany.'),
    84: Q('C', 'Metoda findByEmail zwraca czasem dwa wiersze. Co to mówi?', ['Baza jest za szybka', 'Trzeba brać zawsze drugi', 'W tabeli brakuje UNIQUE na adresie', 'JDBC powtarza wyniki'], 'Posprzątaj duplikaty i dodaj ograniczenie. LIMIT 1 tylko ukryje kłopot.'),
    85: Q('B', 'Kolejność: małpa w adresie, długość imienia, zajęty adres. Czemu baza na końcu?', ['Bo baza nie lubi krótkich imion', 'Bo jest najdroższa, a poprzednie mogą ją oszczędzić', 'Bo inaczej nie da się napisać if', 'Bo wymaga tego UNIQUE'], 'Zły formularz nie zajmie wtedy połączenia.'),
    86: Q('D', 'DAO zwraca encję z polem password_hash do listy użytkowników. Co lepiej?', ['Usunąć skrót z bazy', 'Zostawić, strona go nie pokaże', 'Zamienić skrót na null w tabeli', 'Metodę, która pobiera tylko id i imię'], 'Czego nie pobierzesz, tego nie wypuścisz przez pomyłkę.'),
    87: Q('A', 'Po co testować DAO na pustej tabeli?', ['Żeby zobaczyć, co robią SUM, MAX i findById bez danych', 'Żeby test był krótszy', 'Bo pełna tabela jest za duża', 'Żeby sprawdzić hasło do bazy'], 'SUM oddaje NULL, a nie zero. Pierwszego dnia działania programu to normalny stan.'),
    88: Q('C', 'Program ma i DAO, i procedury w bazie z zasadami. Na co uważać?', ['Procedury kasują DAO', 'Nie wolno mieć obu', 'Ta sama zasada nie może mieszkać w dwóch miejscach', 'Procedury działają tylko w nocy'], 'Umówcie się, gdzie są zasady. Inaczej zmiana w jednym miejscu nie wystarczy.'),
    89: Q('B', 'lastInsertId pobierasz przez SELECT MAX(id). Co jest nie tak?', ['MAX nie działa na liczbach', 'Inna osoba mogła dodać wiersz chwilę później', 'MAX oddaje najmniejszy numer', 'Nic, to zalecany sposób'], 'Dostaniesz cudzy numer. getGeneratedKeys() mówi o Twoim zapisie.'),
    90: Q('D', 'Co jest najlepszym dowodem, że podział się udał?', ['Każda klasa ma dokładnie 100 linii', 'Nikt nie używa słowa class', 'W projekcie jest folder dao', 'Zmiana tabeli nie zmienia plików z zasadami'], 'Zajrzyj do historii zmian. Powinny iść osobno.'),
    91: Q('A', 'Zapis logu zdarzeń w tym samym DAO i tej samej transakcji co zamówienie. Kiedy to dobre?', ['Gdy wpis ma istnieć dokładnie wtedy, gdy zamówienie', 'Nigdy, logi muszą być w pliku', 'Gdy zamówień jest mniej niż dziesięć', 'Zawsze, także dla prób nieudanych'], 'Po rollback() zniknie też wpis. Nieudane próby loguj osobno.'),
    92: Q('C', 'Kontroler woła DAO wprost, bo „tu nie ma zasad”. Czy to błąd?', ['Tak, program się nie skompiluje', 'Tak, w każdym projekcie i zawsze', 'Dla prostego odczytu bywa w porządku, ustalcie to w zespole', 'Nie, kontroler powinien też pisać SQL'], 'Kłopot zaczyna się, gdy pojawi się pierwsza zasada i trafi do kontrolera.'),
    93: Q('B', 'Ile zapytań wykona register() dla poprawnego, nowego adresu?', ['Zero', 'Dwa: sprawdzenie i zapis', 'Jedno na każdą literę adresu', 'Cztery, bo tyle jest warunków'], 'SELECT i INSERT. Wersja, która łapie 23505, poradzi sobie jednym.'),
    94: Q('D', 'Masz 1000 adresów z pliku. exists + insert dla każdego to 2000 podróży. Jak szybciej?', ['Wysłać plik mailem do administratora', 'Zrobić 1000 wątków', 'Wyłączyć UNIQUE i nie sprawdzać', 'Metoda insertAll() z paczką, która pomija istniejące'], 'DAO może mieć osobną metodę dla dużych ilości. Zasady formatu nadal sprawdzasz wcześniej.'),
    95: Q('A', 'Czy metoda DAO powinna przyjmować Optional jako parametr?', ['Nie, lepiej dwie metody albo osobny obiekt z filtrami', 'Tak, wtedy zapytanie jest krótsze', 'Tak, JDBC zamienia go na NULL', 'Nie, bo Optional jest tylko dla liczb'], 'findAll() i findByCity(miasto) czytają się lepiej niż find(Optional.empty()).'),
    96: Q('C', 'Kolega mówi: „DAO to niepotrzebna klasa, bo tylko przekazuje wywołanie”. Kiedy ma rację?', ['Zawsze', 'Gdy DAO zawiera SQL', 'Gdy obok jest już biblioteka robiąca to samo', 'Nigdy'], 'Np. własne DAO, które tylko woła Spring Data, nic nie wnosi. Klasa z SQL wnosi dużo.'),
    97: Q('B', 'Zamiast usuwać konto, ustawiasz usuniete = true. Gdzie dopisać warunek?', ['Na każdej stronie osobno', 'W każdym odczycie w DAO, najlepiej wspólną częścią zapytania', 'W kolorze wiersza', 'Nigdzie, użytkownik sam zauważy'], 'Jedno zapomniane zapytanie pokaże usunięte konto. Pomoże też widok w bazie.'),
    98: Q('D', 'Która metoda jest najlepszym przykładem DAO?', ['String registerAndSendMail(form)', 'boolean isAllowed(int age)', 'void printUsers()', 'Optional<User> findByEmail(String email)'], 'Pyta o dane i oddaje obiekt albo jego brak. Nic nie decyduje i niczego nie wypisuje.'),
    99: Q('A', 'Dane trafiły do bazy, ale z błędem w imieniu. Która warstwa to przepuściła?', ['Zasady sprawdzające formularz', 'Sterownik JDBC', 'System operacyjny', 'Klucz główny'], 'DAO zapisuje to, co dostanie. CHECK w bazie złapie najprostsze przypadki.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['SQL najlepiej pisać tam, gdzie jest potrzebny', 'DAO decyduje o zasadach firmy', 'DAO zna SQL, reszta zna metody, a unikalności pilnuje baza', 'Każda tabela wymaga dziesięciu klas'], 'I jeszcze: commit należy do tego, kto zna całą operację.'),
  },
  grafiki: [
    { plik: 'q-wyscig', pytania: [17, 18, 19, 67], svg: ['tabele', { title: 'Dwie rejestracje tego samego adresu',
      alt: 'Anna i Adam sprawdzają adres i oboje widzą wolny. Anna zapisuje. Zapis Adama odrzuca UNIQUE z kodem 23505.',
      tables: [{ name: 'adres: a@x.pl', cols: ['chwila', 'Anna', 'Adam', 'w tabeli'], rows: [['1', 'exists: wolny', '', '0 kont'], ['2', '', 'exists: wolny', '0 kont'], ['3', 'insert: zapisane', '', '1 konto'], ['4', '', 'insert: 23505', '1 konto']], cell: { '0,1': 'host', '1,2': 'host', '2,1': 'ok', '3,2': 'no' } }], note: 'Bez UNIQUE w chwili 4 powstałoby drugie konto.' }] },
    { plik: 'q-commit', pytania: [12, 13, 28, 29], svg: ['tabele', { title: 'Zamówienie zapisane, magazyn zgłasza błąd', arrow: false,
      alt: 'Gdy każde DAO samo robi commit, zamówienie zostaje bez zmiany magazynu. Gdy commit robi wywołujący, cofają się oba zapisy.',
      tables: [{ name: 'commit() w każdym DAO', cols: ['krok', 'zostaje'], rows: [['zamówienie', 'tak'], ['magazyn: błąd', 'nie']], cell: { '0,1': 'no', '1,1': 'no' } }, { name: 'commit() na końcu operacji', cols: ['krok', 'zostaje'], rows: [['zamówienie', 'cofnięte'], ['magazyn: błąd', 'cofnięte']], tone: 'ok', cell: { '0,1': 'ok', '1,1': 'ok' } }], note: 'Po lewej jest zamówienie na towar, którego nikt nie zdjął z półki.' }] },
    { plik: 'q-zostalo', pytania: [11, 58], svg: ['tabele', { title: 'Ostatni kubek i dwoje kupujących',
      alt: 'Odczytaj i zapisz pozwala sprzedać kubek dwa razy. UPDATE z warunkiem sztuk większe od zera udaje się tylko pierwszej osobie.',
      tables: [{ name: 'na półce: 1 sztuka', cols: ['sposób', 'Anna', 'Olek', 'sprzedano'], rows: [['SELECT, potem UPDATE', 'widzi 1, kupuje', 'widzi 1, kupuje', '2 z 1'], ['UPDATE … AND sztuk > 0', 'zmieniono 1', 'zmieniono 0', '1 z 1']], cell: { '0,3': 'no', '1,1': 'ok', '1,2': 'host', '1,3': 'ok' } }], note: 'Sprawdzenie i zmiana muszą być jednym poleceniem.' }] },
    { plik: 'q-cisza', pytania: [8, 32, 68], svg: ['tabele', { title: 'Tabeli nie ma. Co zobaczy użytkownik?',
      alt: 'Gdy DAO połyka błąd i oddaje pustą listę, strona pisze brak klientów. Gdy oddaje błąd wyżej, strona pokazuje awarię, a w logu jest kod.',
      tables: [{ name: 'dwa sposoby na SQLException', cols: ['DAO robi', 'strona pokazuje', 'w logu'], rows: [['catch → pusta lista', '„brak klientów”', 'nic'], ['oddaje błąd wyżej', '„spróbuj później”', 'kod i zapytanie']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'ok', '1,2': 'ok' } }], note: 'Awaria, która udaje brak danych, potrafi trwać tygodniami.' }] },
    { plik: 'q-dwa', pytania: [16, 38, 39, 60], svg: ['tabele', { title: 'Co czym sprawdzać?',
      alt: 'Zasady testuje się bez bazy z atrapą, w milisekundach. DAO testuje się z prawdziwą bazą, bo tylko ona wykryje błąd w SQL.',
      tables: [{ name: 'dwa rodzaje testów', cols: ['testujesz', 'z czym', 'wykryje literówkę w SQL?', 'wykryje złą zasadę?'], rows: [['zasady', 'atrapa na zbiorze', 'nie', 'tak'], ['DAO', 'prawdziwa baza', 'tak', 'nie']], cell: { '0,2': 'host', '0,3': 'ok', '1,2': 'ok', '1,3': 'host' } }], note: 'Potrzebujesz obu: wielu szybkich i kilku z bazą.' }] },
  ],
};
