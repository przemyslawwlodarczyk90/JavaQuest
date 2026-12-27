// 10/02 Warstwy: Controller tlumaczy, Service decyduje, DAO zapisuje; kody odpowiedzi, wyjatki, transakcja w Service, ta sama usluga dla strony i importu
const { A, M, J, tab, Q, DB, dao } = require('./_10_wspolne.cjs');
const USQL = 'CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE, imie VARCHAR(30));';
const UDAO = dao('UserDao', `boolean existsByEmail(String email) {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy WHERE email = ?", email) > 0;
}

int insert(String email, String name) {
    return insertKey(connection, "INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)", email, name);
}

boolean deleteById(int id) {
    return run(connection, "DELETE FROM uzytkownicy WHERE id = ?", id) == 1;
}

long count() {
    return number(connection, "SELECT COUNT(*) FROM uzytkownicy");
}`);
const EX = `static class RuleException extends RuntimeException { // złamana zasada, a nie awaria
    RuleException(String message) {
        super(message);
    }
}

static class TakenException extends RuleException {
    TakenException(String message) {
        super(message);
    }
}

`;
const USRV = `record UserService(UserDao users) { // zasady, bez SQL i bez kodów HTTP
    int register(String email, String name) {
        if (email == null || !email.contains("@")) throw new RuleException("zły adres");
        if (name == null || name.isBlank()) throw new RuleException("podaj imię");
        if (users.existsByEmail(email)) throw new TakenException("adres zajęty");
        return users.insert(email, name.strip());
    }
}

`;
const CTRL = `record UserController(UserService service) { // tłumaczy na odpowiedź
    String post(String email, String name) {
        try {
            return "201 konto nr " + service.register(email, name);
        } catch (TakenException e) {
            return "409 " + e.getMessage();
        } catch (RuleException e) {
            return "400 " + e.getMessage();
        } catch (DataException e) {
            return "500 spróbuj później"; // szczegóły tylko do logu
        }
    }
}

`;
const ALL = DB + EX + UDAO + USRV + CTRL;
const MK = 'UserController controller = new UserController(new UserService(new UserDao(connection)));\n';
const PSQL = 'CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) UNIQUE, cena INT);';
const PALL = DB + EX + dao('ProductDao', `boolean existsByName(String name) {
    return number(connection, "SELECT COUNT(*) FROM produkty WHERE nazwa = ?", name) > 0;
}

int insert(String name, int price) {
    return insertKey(connection, "INSERT INTO produkty (nazwa, cena) VALUES (?, ?)", name, price);
}`) + `record ProductService(ProductDao products) {
    int add(String name, int price) {
        if (name.isBlank()) throw new RuleException("podaj nazwę");
        if (price <= 0) throw new RuleException("cena musi być większa od zera");
        if (products.existsByName(name)) throw new TakenException("taki produkt już jest");
        return products.insert(name, price);
    }
}

`;
const ASQL = "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0)); INSERT INTO konta VALUES (1, 100), (2, 0);";
const U = tab('uzytkownicy', 'id INT PRIMARY KEY, email VARCHAR(20) UNIQUE', [[1, 'a@x.pl'], [2, 'o@x.pl']]);
const K = tab('konta', 'id INT PRIMARY KEY, saldo INT', [[1, 100], [2, 0]]);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz już DAO, czyli jedno miejsce na SQL. Zostają dwa pytania: gdzie trzymać zasady i kto rozmawia z użytkownikiem? Ta lekcja układa program w trzy warstwy.' },
    { naglowek: 'Architektura warstwowa (Layered Architecture)', nowyNaglowek: 'Trzy warstwy, trzy pytania', tekst: '- **Controller**: o co prosi użytkownik i co mu odpowiedzieć?\n- **Service**: czy wolno i w jakiej kolejności?\n- **DAO**: jak to zapisać i odczytać?\n\nKażda warstwa zna tylko tę pod sobą. DAO nie wie, że istnieje Service, a Service nie wie, czy pyta go strona, czy plik.' },
    { naglowek: 'Warstwy jak dział obsługi klienta w firmie', nowyNaglowek: 'Jak w restauracji', tekst: 'Kelner przyjmuje zamówienie i podaje danie. Kucharz decyduje, z czego i jak je zrobić. Magazynier przynosi składniki. Gość nie wchodzi do magazynu, a magazynier nie rozmawia z gośćmi. Gdy zabraknie jajek, kucharz mówi to kelnerowi, a kelner przekazuje to gościowi uprzejmie.' },
    { naglowek: 'Pełny łańcuch warstw', nowyNaglowek: 'Droga prośby', tekst: 'Prośba idzie w dół, a odpowiedź wraca do góry:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Prośba o założenie konta',
      alt: 'Prośba przechodzi od Controllera, który czyta formularz, przez Service, który sprawdza zasady, do DAO, które wykonuje INSERT w bazie.',
      steps: [{ code: 'Controller', lines: ['czyta formularz', 'wybiera kod 201'], tone: 'net' }, { code: 'Service', lines: ['sprawdza zasady', 'pilnuje transakcji'], tone: 'host' }, { code: 'DAO', lines: ['SELECT, INSERT', 'wiersz → obiekt'], tone: 'ok' }, { code: 'baza', lines: ['przechowuje', 'pilnuje UNIQUE'], tone: 'net' }], note: 'Strzałki idą w jedną stronę: nikt nie woła warstwy nad sobą.' }] } },
    { naglowek: 'DAO — zna SQL, nie zna reguł biznesowych', nowyNaglowek: 'Praktyka: dół', tekst: 'DAO zapisze nawet pusty adres, jeśli ktoś o to poprosi:', kod: `record UserDao(Connection connection) {
    boolean existsByEmail(String email) { … SELECT … }
    int insert(String email, String name) { … INSERT … }   // oddaje nadany numer
}` },
    { naglowek: 'Service i Controller — reguły i tłumaczenie na odpowiedź', nowyNaglowek: 'Praktyka: środek i góra', tekst: 'Service rzuca wyjątek z powodem. Controller zamienia go na odpowiedź:', kod: `record UserService(UserDao users) {
    int register(String email, String name) {
        if (!email.contains("@")) throw new RuleException("zły adres");
        if (users.existsByEmail(email)) throw new TakenException("adres zajęty");
        return users.insert(email, name);
    }
}

record UserController(UserService service) {
    String post(String email, String name) {
        try {
            return "201 konto nr " + service.register(email, name);
        } catch (TakenException e) {
            return "409 " + e.getMessage();       // konflikt z tym, co już jest
        } catch (RuleException e) {
            return "400 " + e.getMessage();       // zła prośba
        }
    }
}` },
    { naglowek: 'Jedno żądanie przez trzy warstwy', nowyNaglowek: 'Co odpowiedzieć', tekst: 'Ta sama metoda, cztery różne zakończenia:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Od powodu do odpowiedzi', arrow: false,
      alt: 'Zły adres daje 400, zajęty adres 409, awaria bazy 500, a poprawna prośba 201. Każda warstwa mówi własnym językiem.',
      tables: [{ name: 'rejestracja konta', cols: ['co się stało', 'Service', 'Controller'], rows: [['wszystko dobrze', 'oddaje numer 7', '201'], ['adres bez @', 'RuleException', '400'], ['adres już jest', 'TakenException', '409'], ['baza nie odpowiada', 'DataException z DAO', '500']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'host', '3,2': 'no' } }], note: '4xx: popraw prośbę. 5xx: to nasza awaria.' }] } },
    { naglowek: 'Różne „języki” wyjątków i koszt warstw', nowyNaglowek: 'Wyjątki i koszt', tekst: 'Im wyżej, tym mniej techniki: `SQLException` → `TakenException` → „ten adres jest zajęty”. Sam podział nic nie kosztuje w czasie działania. Wywołanie metody trwa nanosekundy, a pytanie do bazy przez sieć często około milisekundy. Kosztem jest więcej plików.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: `@RestController`, `@Service`, `@Repository`.\n- `@Transactional` stawia się zwykle na metodzie Service.\n- Ta sama usługa obsługuje stronę, aplikację w telefonie i import z pliku.\n- Pakiety: według warstw albo według tematów, np. `konta`, `zamowienia`.' },
    { naglowek: 'Pułapka: DAO wykonujące polecenia bez oceny sensowności', nowyNaglowek: 'Pułapki', tekst: '- Controller woła DAO i omija zasady: puste imię trafia do bazy.\n- Service oddaje kod `409`: import z pliku nie wie, co to znaczy.\n- Zasada tylko w przeglądarce: ktoś wyśle prośbę bez niej.\n- Treść `SQLException` pokazana użytkownikowi zdradza nazwy tabel.\n- `commit()` w DAO: przelew zdejmie pieniądze i ich nie doda.' },
    { naglowek: 'Brak walidacji w Service i niekontrolowany wyjątek w Controllerze', nowyNaglowek: 'Źle: zasady na górze, SQL na wierzchu', tekst: 'Import z pliku nie przejdzie przez ten `if`, a użytkownik zobaczy kod bazy:', kod: `String post(String email, String name) {
    if (!email.contains("@")) return "400 zły adres";   // zasada tylko dla strony
    try {
        return "201 konto nr " + users.insert(email, name);
    } catch (DataException e) {
        return "500 " + e.getCause().getMessage();       // Unique index or primary key violation: PUBLIC.UZYTKOWNICY…
    }
}` },
    { naglowek: 'Poprawka: walidacja w Service, obsługa błędu w Controllerze', nowyNaglowek: 'Dobrze: każdy robi swoje', tekst: 'Zasady ma Service, a Controller tylko tłumaczy:', kod: `String post(String email, String name) {
    try {
        return "201 konto nr " + service.register(email, name);
    } catch (TakenException e) {
        return "409 " + e.getMessage();
    } catch (RuleException e) {
        return "400 " + e.getMessage();
    } catch (DataException e) {
        LOG.error("rejestracja", e);        // pełna przyczyna dla nas
        return "500 spróbuj później";       // spokojne zdanie dla użytkownika
    }
}` },
    { naglowek: 'Kiedy pełne trzy warstwy, kiedy mniej', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Aplikacja z zasadami i zapisem: trzy warstwy.\n- Mały skrypt: jedna metoda, ewentualnie z DAO.\n- Prosty odczyt bez zasad: Controller może czasem wołać DAO, jeśli zespół tak ustali.\n- Nie dodawaj czwartej i piątej warstwy „na zapas”.' },
    { naglowek: 'Podsumowanie', tekst: 'Controller tłumaczy, Service decyduje, DAO zapisuje. Zależności idą tylko w dół. Zasady i transakcje mieszkają w Service, więc działają tak samo dla strony, telefonu i importu. Użytkownik widzi zrozumiały powód, a szczegóły awarii trafiają do logu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób ProductDao i ProductService. Usługa ma odrzucać pustą nazwę i cenę do zera.', hint: 'W usłudze ani słowa SQL.', solution: M(PSQL, `ProductService service = new ProductService(new ProductDao(connection));
System.out.println("nr " + service.add("kubek", 25));
for (Object[] bad : new Object[][]{{" ", 25}, {"talerz", 0}, {"kubek", 30}}) {
    try {
        service.add((String) bad[0], (Integer) bad[1]);
    } catch (RuleException e) {
        System.out.println(e.getMessage());
    }
}`, PALL) },
    2: { prompt: 'Dodaj Controller, który zamienia wynik usługi na odpowiedź z kodem.', hint: 'Podklasę łap przed klasą nadrzędną.', solution: M(PSQL, `ProductController controller = new ProductController(new ProductService(new ProductDao(connection)));
System.out.println(controller.post("kubek", 25)); // 201
System.out.println(controller.post("kubek", 30)); // 409
System.out.println(controller.post("talerz", -1)); // 400`, PALL + `record ProductController(ProductService service) {
    String post(String name, int price) {
        try {
            return "201 produkt nr " + service.add(name, price);
        } catch (TakenException e) {
            return "409 " + e.getMessage();
        } catch (RuleException e) {
            return "400 " + e.getMessage();
        }
    }
}

`) },
    3: { prompt: 'Sprawdź, że DAO przyjmie pustą nazwę, a usługa nie.', hint: 'Ta sama prośba, dwa wejścia.', solution: M(PSQL, `ProductDao products = new ProductDao(connection);
System.out.println("DAO: nr " + products.insert("", 5)); // zapisane, choć bez sensu
try {
    new ProductService(products).add("", 5);
} catch (RuleException e) {
    System.out.println("Service: " + e.getMessage());
}
// pomoże też CHECK (nazwa <> '') w bazie: ostatnia zapora przed takim wierszem`, PALL) },
    4: { prompt: 'Złóż cały łańcuch rejestracji i wyślij cztery prośby.', hint: 'Controller dostaje Service, a Service dostaje DAO.', solution: M(USQL, MK + `System.out.println(controller.post("a@x.pl", "Anna"));
System.out.println(controller.post("a@x.pl", "Adam"));
System.out.println(controller.post("zly", "Ewa"));
System.out.println(controller.post("o@x.pl", " "));`, ALL) },
    5: { prompt: 'Rozdziel metodę, która czyta formularz, sprawdza kwotę i robi INSERT.', hint: 'Trzy krótkie klasy zamiast jednej długiej metody.', solution: M('CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, kwota INT);', `OrderController controller = new OrderController(new OrderService(new OrderDao(connection)));
for (String amount : List.of("120", "-5", "abc")) System.out.println(amount + " -> " + controller.post(amount));`, DB + EX + dao('OrderDao', `int insert(int amount) {
    return insertKey(connection, "INSERT INTO zamowienia (kwota) VALUES (?)", amount);
}`) + `record OrderService(OrderDao orders) {
    int place(int amount) {
        if (amount <= 0) throw new RuleException("kwota musi być większa od zera");
        return orders.insert(amount);
    }
}

record OrderController(OrderService service) {
    String post(String amount) {
        try {
            return "201 zamówienie " + service.place(Integer.parseInt(amount)); // tekst na liczbę: zadanie tej warstwy
        } catch (NumberFormatException e) {
            return "400 kwota ma być liczbą";
        } catch (RuleException e) {
            return "400 " + e.getMessage();
        }
    }
}

`) },
    6: { prompt: 'Otwórz konto: nazwa od 3 znaków, wpłata od zera. Zwróć wszystkie błędy naraz.', hint: 'Lista błędów w wyjątku.', solution: M('CREATE TABLE konta (nazwa VARCHAR(20) UNIQUE, saldo INT);', `AccountService service = new AccountService(new AccountDao(connection));
for (Object[] form : new Object[][]{{"Ola", 0}, {"Al", -5}, {"Ola", 10}}) {
    try {
        service.open((String) form[0], (Integer) form[1]);
        System.out.println(form[0] + ": otwarte");
    } catch (RuleException e) {
        System.out.println(form[0] + ": " + e.getMessage());
    }
}`, DB + EX + dao('AccountDao', `boolean exists(String name) {
    return number(connection, "SELECT COUNT(*) FROM konta WHERE nazwa = ?", name) > 0;
}

void insert(String name, int balance) {
    run(connection, "INSERT INTO konta VALUES (?, ?)", name, balance);
}`) + `record AccountService(AccountDao accounts) {
    void open(String name, int balance) {
        List<String> errors = new ArrayList<>();
        if (name.length() < 3) errors.add("za krótka nazwa");
        if (balance < 0) errors.add("wpłata poniżej zera");
        if (errors.isEmpty() && accounts.exists(name)) errors.add("nazwa zajęta");
        if (!errors.isEmpty()) throw new RuleException(String.join(", ", errors));
        accounts.insert(name, balance);
    }
}

`) },
    7: { prompt: 'Zwróć 404, gdy konta nie ma. DAO oddaje Optional, usługa decyduje, Controller tłumaczy.', hint: 'orElseThrow w usłudze.', solution: M("CREATE TABLE filmy (id INT PRIMARY KEY, tytul VARCHAR(20)); INSERT INTO filmy VALUES (1, 'Rejs');", `MovieController controller = new MovieController(new MovieService(new MovieDao(connection)));
System.out.println(controller.get("1"));  // 200
System.out.println(controller.get("9"));  // 404
System.out.println(controller.get("x"));  // 400`, `static class NotFoundException extends RuntimeException {
    NotFoundException(String message) {
        super(message);
    }
}

record MovieDao(Connection connection) {
    Optional<String> findTitle(int id) {
        try (PreparedStatement statement = connection.prepareStatement("SELECT tytul FROM filmy WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet row = statement.executeQuery()) {
                return row.next() ? Optional.of(row.getString(1)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Błąd odczytu filmu", e);
        }
    }
}

record MovieService(MovieDao movies) {
    String title(int id) {
        return movies.findTitle(id).orElseThrow(() -> new NotFoundException("nie ma filmu " + id));
    }
}

record MovieController(MovieService service) {
    String get(String id) {
        try {
            return "200 " + service.title(Integer.parseInt(id));
        } catch (NumberFormatException e) {
            return "400 numer ma być liczbą";
        } catch (NotFoundException e) {
            return "404 " + e.getMessage();
        }
    }
}

`) },
    8: { prompt: 'Zamknij połączenie i sprawdź, co zobaczy użytkownik, a co trafi do logu.', hint: 'Użytkownik ma nie widzieć kodu SQL.', solution: M(USQL, MK + `connection.close(); // udajemy awarię
System.out.println("użytkownik: " + controller.post("a@x.pl", "Anna"));
try {
    new UserDao(connection).count();
} catch (DataException e) {
    System.out.println("log: " + e.getMessage() + ", przyczyna " + e.getCause().getClass().getSimpleName());
}`, ALL) },
    9: { prompt: 'Użyj tej samej usługi w trzech miejscach: strona, konsola, plik.', hint: 'Różni się tylko sposób pokazania wyniku.', solution: M(USQL, `UserService service = new UserService(new UserDao(connection));
System.out.println("strona: " + new UserController(service).post("a@x.pl", "Anna"));
System.out.println("konsola: utworzono konto " + service.register("o@x.pl", "Olek"));
int line = 0;
for (String row : List.of("e@x.pl;Ewa", "a@x.pl;Anna")) {
    String[] parts = row.split(";");
    line++;
    try {
        service.register(parts[0], parts[1]);
        System.out.println("plik, wiersz " + line + ": dodany");
    } catch (RuleException e) {
        System.out.println("plik, wiersz " + line + ": " + e.getMessage());
    }
}`, ALL) },
    10: { prompt: 'Usuń konto przez trzy warstwy: 204, gdy się udało, 404, gdy konta nie ma.', hint: 'DAO oddaje boolean.', solution: M(USQL + " INSERT INTO uzytkownicy (email, imie) VALUES ('a@x.pl', 'Anna');", `UserDao users = new UserDao(connection);
System.out.println(delete(users, 1) + ", zostało " + users.count()); // 204, 0
System.out.println(delete(users, 1)); // 404`, DB + UDAO + `static boolean remove(UserDao users, int id) { // Service: tu trafi np. zasada „nie usuwaj ostatniego administratora”
    return users.deleteById(id);
}

static String delete(UserDao users, int id) { // Controller
    return remove(users, id) ? "204" : "404 nie ma konta " + id;
}

`) },
    11: { prompt: 'Zapisz zamówienie tylko dla istniejącego klienta. Usługa korzysta z dwóch DAO.', hint: 'Klucz obcy zostaw jako ostatnią zaporę.', solution: M("CREATE TABLE klienci (id INT PRIMARY KEY); INSERT INTO klienci VALUES (1); CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT REFERENCES klienci (id), kwota INT);", `OrderService service = new OrderService(new CustomerDao(connection), new OrderDao(connection));
System.out.println("zamówienie " + service.place(1, 50));
try {
    service.place(9, 50);
} catch (RuleException e) {
    System.out.println(e.getMessage());
}
try {
    new OrderDao(connection).insert(9, 50); // ktoś ominął usługę
} catch (DataException e) {
    System.out.println("baza: " + e.getMessage()); // 23506
}`, DB + EX + dao('CustomerDao', `boolean exists(int id) {
    return number(connection, "SELECT COUNT(*) FROM klienci WHERE id = ?", id) > 0;
}`) + dao('OrderDao', `int insert(int customer, int amount) {
    return insertKey(connection, "INSERT INTO zamowienia (klient, kwota) VALUES (?, ?)", customer, amount);
}`) + `record OrderService(CustomerDao customers, OrderDao orders) {
    int place(int customer, int amount) {
        if (!customers.exists(customer)) throw new RuleException("nie ma klienta " + customer);
        return orders.insert(customer, amount);
    }
}

`) },
    12: { prompt: 'Pokaż, że import omija zasadę zapisaną w Controllerze. Potem przenieś ją do usługi.', hint: 'Dwa wejścia do tych samych danych.', solution: A(`static final List<String> saved = new ArrayList<>();

static String badController(String email) {
    if (!email.contains("@")) return "400";
    saved.add(email);
    return "201";
}

static void badImport(String email) {
    saved.add(email); // autor importu nie znał zasady
}

static boolean service(String email) {
    if (!email.contains("@")) return false;
    saved.add(email);
    return true;
}

`, `System.out.println(badController("zly") + " ze strony");
badImport("zly");
System.out.println("po imporcie w bazie: " + saved); // [zly]
saved.clear();
System.out.println("strona " + service("zly") + ", import " + service("zly") + ", w bazie " + saved); // nic`) },
    13: { prompt: 'Zamiast wyjątków oddaj wynik jako typ: utworzone, zajęte, błędne. Obsłuż go w switch.', hint: 'sealed interface i rekordy.', solution: M(USQL, `UserDao users = new UserDao(connection);
for (String email : List.of("a@x.pl", "a@x.pl", "zly")) {
    System.out.println(switch (register(users, email)) { // kompilator pilnuje wszystkich przypadków
        case Created created -> "201 nr " + created.id();
        case Taken taken -> "409 zajęty " + taken.email();
        case Invalid invalid -> "400 " + invalid.reason();
    });
}`, DB + UDAO + `sealed interface Result permits Created, Taken, Invalid {
}

record Created(int id) implements Result {
}

record Taken(String email) implements Result {
}

record Invalid(String reason) implements Result {
}

static Result register(UserDao users, String email) {
    if (!email.contains("@")) return new Invalid("zły adres");
    if (users.existsByEmail(email)) return new Taken(email);
    return new Created(users.insert(email, "Osoba"));
}

`) },
    14: { prompt: 'Zamień kod 23505 na wyjątek o zajętym indeksie studenta. W której warstwie to zrobisz?', hint: 'DAO zna kody bazy, Service zna znaczenie.', solution: M('CREATE TABLE studenci (indeks VARCHAR(10) UNIQUE);', `StudentService service = new StudentService(new StudentDao(connection));
service.enroll("s1");
try {
    service.enroll("s1");
} catch (TakenException e) {
    System.out.println(e.getMessage() + ", przyczyna zachowana: " + (e.getCause() != null));
}`, `static class DuplicateKeyException extends RuntimeException { // język DAO
    DuplicateKeyException(Throwable cause) {
        super("Powtórzony klucz", cause);
    }
}

static class TakenException extends RuntimeException { // język usługi
    TakenException(String message, Throwable cause) {
        super(message, cause);
    }
}

record StudentDao(Connection connection) {
    void insert(String index) {
        try (PreparedStatement statement = connection.prepareStatement("INSERT INTO studenci VALUES (?)")) {
            statement.setString(1, index);
            statement.executeUpdate();
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) throw new DuplicateKeyException(e);
            throw new IllegalStateException("Błąd zapisu studenta", e);
        }
    }
}

record StudentService(StudentDao students) {
    void enroll(String index) {
        try {
            students.insert(index);
        } catch (DuplicateKeyException e) {
            throw new TakenException("Student " + index + " jest już zapisany", e);
        }
    }
}

`) },
    15: { prompt: 'Napisz tabelę wyjątek na kod odpowiedzi w jednym miejscu, dla wszystkich kontrolerów.', hint: 'Metoda, która dostaje akcję i łapie błędy.', solution: A(EX + `static class NotFoundException extends RuntimeException {
}

static String handle(Supplier<String> action) { // w Springu robi to @RestControllerAdvice
    try {
        return "200 " + action.get();
    } catch (TakenException e) {
        return "409 " + e.getMessage();
    } catch (RuleException e) {
        return "400 " + e.getMessage();
    } catch (NotFoundException e) {
        return "404";
    } catch (RuntimeException e) {
        return "500 spróbuj później";
    }
}

`, `System.out.println(handle(() -> "dobrze"));
System.out.println(handle(() -> { throw new TakenException("adres zajęty"); }));
System.out.println(handle(() -> { throw new RuleException("zły adres"); }));
System.out.println(handle(() -> { throw new NotFoundException(); }));
System.out.println(handle(() -> { throw new IllegalStateException("hasło bazy: tajne"); })); // treść nie wycieka`, 'Exception', ['java.util.function.Supplier']) },
    16: { prompt: 'Opublikuj książkę: znajdź albo utwórz autora, potem dodaj tytuł. Wszystko w jednej metodzie usługi.', hint: 'Dwa DAO, jedna usługa.', solution: M('CREATE TABLE autorzy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20) UNIQUE); CREATE TABLE ksiazki (tytul VARCHAR(20), autor INT REFERENCES autorzy (id));', `BookService service = new BookService(new AuthorDao(connection), new BookDao(connection));
service.publish("Prus", "Lalka");
service.publish("Prus", "Faraon"); // ten sam autor, bez powtórki
System.out.println("autorów " + number(connection, "SELECT COUNT(*) FROM autorzy") + ", książek " + number(connection, "SELECT COUNT(*) FROM ksiazki")); // 1 i 2`, DB + dao('AuthorDao', `int findOrInsert(String name) {
    long found = number(connection, "SELECT COALESCE(MAX(id), 0) FROM autorzy WHERE nazwa = ?", name);
    return found > 0 ? (int) found : insertKey(connection, "INSERT INTO autorzy (nazwa) VALUES (?)", name);
}`) + dao('BookDao', `void insert(String title, int author) {
    run(connection, "INSERT INTO ksiazki VALUES (?, ?)", title, author);
}`) + `record BookService(AuthorDao authors, BookDao books) {
    void publish(String author, String title) {
        if (title.isBlank()) throw new IllegalArgumentException("podaj tytuł");
        books.insert(title, authors.findOrInsert(author));
    }
}

`) },
    17: { prompt: 'Zrób przelew w usłudze: sprawdzenie, dwa zapisy i jedna transakcja.', hint: 'setAutoCommit(false), commit albo rollback w usłudze.', solution: M(ASQL, `System.out.println(transfer(connection, 1, 2, 70) + " " + balances(connection)); // 30 i 70
System.out.println(transfer(connection, 1, 2, 70) + " " + balances(connection)); // bez zmian
System.out.println(transfer(connection, 1, 9, 10) + " " + balances(connection)); // cofnięte`, DB + dao('AccountDao', `boolean take(int id, int amount) {
    return run(connection, "UPDATE konta SET saldo = saldo - ? WHERE id = ? AND saldo >= ?", amount, id, amount) == 1;
}

boolean add(int id, int amount) {
    return run(connection, "UPDATE konta SET saldo = saldo + ? WHERE id = ?", amount, id) == 1;
}`) + `static String balances(Connection connection) {
    return number(connection, "SELECT saldo FROM konta WHERE id = 1") + "/" + number(connection, "SELECT saldo FROM konta WHERE id = 2");
}

static String transfer(Connection connection, int from, int to, int amount) throws SQLException { // Service zna całą operację
    AccountDao accounts = new AccountDao(connection);
    connection.setAutoCommit(false);
    try {
        String problem = !accounts.take(from, amount) ? "brak środków" : !accounts.add(to, amount) ? "nie ma konta " + to : null;
        if (problem != null) {
            connection.rollback();
            return problem;
        }
        connection.commit();
        return "przelane";
    } catch (RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    18: { prompt: 'Policz rabat w osobnej metodzie bez bazy i sprawdź granicę 500 zł.', hint: 'Trzy przypadki: tuż przed, na granicy i tuż za.', solution: A(`static BigDecimal toPay(BigDecimal amount) { // rabat dla kwot powyżej 500
    boolean discount = amount.compareTo(new BigDecimal("500.00")) > 0;
    return (discount ? amount.multiply(new BigDecimal("0.90")) : amount).setScale(2, RoundingMode.HALF_UP);
}

`, `for (String amount : List.of("499.99", "500.00", "500.01", "1000")) System.out.println(amount + " -> " + toPay(new BigDecimal(amount))); // 499.99, 500.00, 450.01, 900.00`, 'Exception', ['java.math.BigDecimal', 'java.math.RoundingMode']) },
    19: { prompt: 'Sprawdź kodem kierunek zależności: usługa nie może mieć pola kontrolera, a DAO pola usługi.', hint: 'getRecordComponents() pokazuje pola rekordu.', solution: A(`record Dao(String table) {
}

record Service(Dao dao) {
}

record Controller(Service service) {
}

`, `List<Class<?>> layers = List.of(Controller.class, Service.class, Dao.class); // od góry
for (int i = 0; i < layers.size(); i++) {
    for (RecordComponent part : layers.get(i).getRecordComponents()) {
        int target = layers.indexOf(part.getType());
        if (target < 0) continue; // zwykłe pole, np. String
        System.out.println(layers.get(i).getSimpleName() + " -> " + part.getType().getSimpleName() + (target > i ? " w dół, dobrze" : " W GÓRĘ, źle"));
    }
}`, 'Exception', ['java.lang.reflect.RecordComponent']) },
    20: { prompt: 'Przetestuj usługę z atrapą DAO na zbiorze, bez bazy.', hint: 'Usługa przyjmuje interfejs. Dokładnie w lekcji 3.', solution: A(`interface Users {
    boolean exists(String email);
    void insert(String email);
}

record FakeUsers(Set<String> saved) implements Users {
    public boolean exists(String email) {
        return saved.contains(email);
    }

    public void insert(String email) {
        saved.add(email);
    }
}

record UserService(Users users) {
    String register(String email) {
        if (!email.contains("@")) return "zły adres";
        if (users.exists(email)) return "zajęty";
        users.insert(email);
        return "dodany";
    }
}

static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "BŁĄD ") + name);
}

`, `FakeUsers users = new FakeUsers(new HashSet<>());
UserService service = new UserService(users);
check("zły adres nie trafia do zapisu", service.register("zly").equals("zły adres") && users.saved().isEmpty());
check("nowy adres jest zapisany", service.register("a@x.pl").equals("dodany") && users.saved().size() == 1);
check("drugi raz zajęty", service.register("a@x.pl").equals("zajęty") && users.saved().size() == 1);`, 'Exception', ['java.util.HashSet', 'java.util.Set']) },
    21: { prompt: 'Wyślij dziesięć próśb i policz odpowiedzi według kodu.', hint: 'Kod to pierwsze trzy znaki.', solution: M(USQL, MK + `Map<String, Integer> codes = new TreeMap<>();
for (int i = 1; i <= 10; i++) {
    String email = i == 4 ? "zly" : "u" + i % 6 + "@x.pl"; // 7, 8 i 9 powtarzają adresy 1, 2 i 3
    codes.merge(controller.post(email, i == 5 ? "" : "Osoba").substring(0, 3), 1, Integer::sum);
}
System.out.println(codes + ", w bazie " + number(connection, "SELECT COUNT(*) FROM uzytkownicy")); // tyle, ile odpowiedzi 201`, ALL) },
    22: { prompt: 'Zapisz całe zamówienie: klient, zamówienie i pozycje. Pusta lista pozycji ma niczego nie zapisać.', hint: 'Najpierw zasady, potem zapisy.', solution: M('CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, imie VARCHAR(10)); CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT); CREATE TABLE pozycje (nr INT, towar VARCHAR(10));', `for (List<String> items : List.of(List.<String>of(), List.of("kubek", "talerz"))) {
    try {
        System.out.println("zamówienie " + place(connection, "Anna", items));
    } catch (RuleException e) {
        System.out.println(e.getMessage());
    }
    System.out.println("klientów " + number(connection, "SELECT COUNT(*) FROM klienci") + ", pozycji " + number(connection, "SELECT COUNT(*) FROM pozycje"));
}`, DB + EX + `static int place(Connection connection, String customer, List<String> items) throws SQLException {
    if (items.isEmpty()) throw new RuleException("zamówienie bez pozycji"); // zanim cokolwiek zapiszesz
    connection.setAutoCommit(false);
    try {
        int customerId = insertKey(connection, "INSERT INTO klienci (imie) VALUES (?)", customer);
        int order = insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", customerId);
        for (String item : items) run(connection, "INSERT INTO pozycje VALUES (?, ?)", order, item);
        connection.commit();
        return order;
    } catch (RuntimeException e) {
        connection.rollback();
        throw e;
    } finally {
        connection.setAutoCommit(true);
    }
}

`) },
    23: { prompt: 'Pokaż, że sprawdzenie w usłudze nie zatrzyma dwóch osób naraz. Zamień błąd bazy na 409.', hint: 'Atrapa exists, która zawsze mówi „wolny”, udaje wyścig.', solution: M('CREATE TABLE uzytkownicy (email VARCHAR(20) UNIQUE);', `System.out.println(post(connection, "a@x.pl"));
System.out.println(post(connection, "a@x.pl")); // exists skłamało, a odpowiedź i tak jest dobra`, DB + `static boolean exists(String email) {
    return false; // druga osoba zapisała adres sekundę później
}

static String post(Connection connection, String email) {
    if (exists(email)) return "409 adres zajęty";
    try {
        run(connection, "INSERT INTO uzytkownicy VALUES (?)", email);
        return "201";
    } catch (DataException e) {
        boolean duplicate = e.getCause() instanceof SQLException cause && "23505".equals(cause.getSQLState());
        return duplicate ? "409 adres zajęty" : "500 spróbuj później";
    }
}

`) },
    24: { prompt: 'Nie pozwól, by wynik usługi trafił na stronę z hasłem. Zrób obiekt odpowiedzi w Controllerze.', hint: 'Osobny rekord bez pola passwordHash.', solution: A(`record User(int id, String email, String passwordHash) {
}

record UserResponse(int id, String email) {
    static UserResponse from(User user) {
        return new UserResponse(user.id(), user.email());
    }
}

`, `User user = new User(1, "a@x.pl", "$2a$10$abc");
String body = UserResponse.from(user).toString();
System.out.println(body);
System.out.println("wyciekło: " + body.contains("$2a$")); // false`) },
    25: { prompt: 'Dodaj do każdej warstwy wpis z jej nazwą. Zobacz, dokąd dochodzi zła prośba, a dokąd dobra.', hint: 'Zła powinna zatrzymać się w usłudze.', solution: A(`static void dao(String email) {
    System.out.println("      [DAO] INSERT");
}

static boolean service(String email) {
    System.out.println("   [Service] sprawdzam adres");
    if (!email.contains("@")) return false;
    dao(email);
    return true;
}

static void controller(String email) {
    System.out.println("[Controller] przyszło: " + email);
    System.out.println("[Controller] odpowiadam " + (service(email) ? 201 : 400));
}

`, `controller("zly");
controller("a@x.pl");`) },
    26: { prompt: 'Zaimportuj dwadzieścia wierszy tą samą usługą. Zrób raport z numerami wierszy, które odpadły.', hint: 'Import łapie błąd dla każdego wiersza osobno.', solution: M(USQL, `UserService service = new UserService(new UserDao(connection));
Map<String, List<Integer>> rejected = new TreeMap<>();
int added = 0;
for (int line = 1; line <= 20; line++) {
    String email = line % 7 == 0 ? "zly" + line : "u" + (line > 15 ? line - 15 : line) + "@x.pl";
    try {
        service.register(email, "Osoba");
        added++;
    } catch (RuleException e) {
        rejected.computeIfAbsent(e.getMessage(), reason -> new ArrayList<>()).add(line);
    }
}
System.out.println("dodane " + added + ", odrzucone " + rejected);`, ALL) },
    27: { prompt: 'Uruchom tę samą usługę na bazie i w pamięci. Porównaj odpowiedzi.', hint: 'Lista próśb jest wspólna.', solution: M('CREATE TABLE produkty (nazwa VARCHAR(20) UNIQUE);', `Set<String> memory = new HashSet<>();
List<String> fromDatabase = scenario(name -> number(connection, "SELECT COUNT(*) FROM produkty WHERE nazwa = ?", name) > 0, name -> run(connection, "INSERT INTO produkty VALUES (?)", name));
List<String> fromMemory = scenario(memory::contains, memory::add);
System.out.println(fromDatabase + " takie same: " + fromDatabase.equals(fromMemory)); // true`, DB + `static List<String> scenario(Predicate<String> exists, Consumer<String> insert) {
    List<String> answers = new ArrayList<>();
    for (String name : List.of("kubek", "", "kubek")) {
        if (name.isBlank()) answers.add("pusta nazwa");
        else if (exists.test(name)) answers.add("już jest");
        else {
            insert.accept(name);
            answers.add("dodany");
        }
    }
    return answers;
}

`, ['java.util.Set', 'java.util.HashSet', 'java.util.function.Predicate', 'java.util.function.Consumer']) },
    28: { prompt: 'Sprawdź, co się stanie, gdy klasę nadrzędną wyjątku złapiesz przed podklasą.', hint: 'Kompilator zgłosi błąd. Pokaż więc wersję z instanceof.', solution: A(EX + `static int badCode(RuntimeException e) {
    if (e instanceof RuleException) return 400; // pasuje też do TakenException
    if (e instanceof TakenException) return 409; // nigdy tu nie dojdzie
    return 500;
}

static int goodCode(RuntimeException e) {
    return switch (e) {
        case TakenException taken -> 409; // najpierw szczegół
        case RuleException rule -> 400;
        default -> 500;
    };
}

`, `RuntimeException taken = new TakenException("adres zajęty");
System.out.println("źle " + badCode(taken) + ", dobrze " + goodCode(taken)); // 400 i 409
System.out.println("zwykła zasada " + goodCode(new RuleException("zły adres")) + ", reszta " + goodCode(new IllegalStateException()));
// w catch i w switch kompilator sam odrzuci złą kolejność`) },
    29: { prompt: 'Zmierz koszt warstw: wywołania przez trzy metody i jeden zapis do bazy.', hint: 'Rozgrzej kod i powtórz pomiar wiele razy.', solution: M('CREATE TABLE liczby (n INT);', `int calls = 2_000_000;
long sum = 0;
for (int i = 0; i < calls; i++) sum += controller(i); // rozgrzewka
long start = System.nanoTime();
for (int i = 0; i < calls; i++) sum += controller(i);
long layers = (System.nanoTime() - start) / calls;
start = System.nanoTime();
for (int i = 0; i < 2_000; i++) run(connection, "INSERT INTO liczby VALUES (?)", i);
long insert = (System.nanoTime() - start) / 2_000;
System.out.println("trzy warstwy: poniżej 1000 ns " + (layers < 1000) + ", zapis dłuższy: " + (insert > layers) + (sum == 0 ? "!" : ""));
// a to baza w pamięci: przez sieć zapis trwa jeszcze dłużej`, DB + `static int controller(int value) {
    return service(value) + 1;
}

static int service(int value) {
    return value < 0 ? 0 : dao(value);
}

static int dao(int value) {
    return value % 7;
}

`) },
    30: { prompt: 'Złóż rejestr klientów: trzy warstwy, dodawanie, lista i usuwanie, dobre kody, wyścig obsłużony i import przez tę samą usługę.', hint: 'Połącz zadania 4, 9, 10 i 23.', solution: M('CREATE TABLE klienci (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(30) UNIQUE, imie VARCHAR(20));', `CustomerService service = new CustomerService(new CustomerDao(connection));
CustomerController controller = new CustomerController(service);
System.out.println(controller.post("a@x.pl", "Anna"));
System.out.println(controller.post("A@x.pl", "Adam")); // ten sam adres inną wielkością liter
System.out.println(controller.post("zly", "Ewa"));
for (String line : List.of("o@x.pl;Olek", "a@x.pl;Anna")) {
    String[] parts = line.split(";");
    try {
        System.out.println("import: nr " + service.add(parts[0], parts[1]));
    } catch (RuleException e) {
        System.out.println("import: pomijam " + parts[0] + ", " + e.getMessage());
    }
}
System.out.println(controller.list());
System.out.println(controller.delete(1) + ", " + controller.delete(1));
System.out.println(controller.list());`, DB + EX + `record CustomerDao(Connection connection) {
    int insert(String email, String name) {
        return insertKey(connection, "INSERT INTO klienci (email, imie) VALUES (?, ?)", email, name);
    }

    boolean delete(int id) {
        return run(connection, "DELETE FROM klienci WHERE id = ?", id) == 1;
    }

    List<String> findNames() {
        try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT imie FROM klienci ORDER BY id")) {
            List<String> names = new ArrayList<>();
            while (row.next()) names.add(row.getString("imie"));
            return names;
        } catch (SQLException e) {
            throw new DataException("Błąd odczytu klientów", e);
        }
    }
}

record CustomerService(CustomerDao customers) {
    int add(String email, String name) {
        String clean = email.strip().toLowerCase(Locale.ROOT); // jeden zapis adresu
        if (!clean.contains("@")) throw new RuleException("zły adres");
        if (name.isBlank()) throw new RuleException("podaj imię");
        try {
            return customers.insert(clean, name.strip());
        } catch (DataException e) { // baza rozstrzyga, więc wyścig nie szkodzi
            if (e.getCause() instanceof SQLException cause && "23505".equals(cause.getSQLState())) throw new TakenException("adres zajęty");
            throw e;
        }
    }

    boolean remove(int id) {
        return customers.delete(id);
    }

    List<String> names() {
        return customers.findNames();
    }
}

record CustomerController(CustomerService service) {
    String post(String email, String name) {
        try {
            return "201 nr " + service.add(email, name);
        } catch (TakenException e) {
            return "409 " + e.getMessage();
        } catch (RuleException e) {
            return "400 " + e.getMessage();
        }
    }

    String delete(int id) {
        return service.remove(id) ? "204" : "404";
    }

    String list() {
        return "200 " + service.names();
    }
}

`, ['java.util.Locale']) },
  },
  quiz: {
    1: Q('C', 'Która warstwa powinna zdecydować, że osoba poniżej 18 lat nie założy konta?', ['Controller, bo pierwszy widzi datę urodzenia', 'DAO, bo ma dostęp do wszystkich kont', 'Service, bo to zasada działania firmy', 'Sterownik JDBC'], 'Zasada ma działać dla strony, telefonu i importu. Wszystkie przechodzą przez Service.'),
    2: Q('A', 'Kto zamienia „adres zajęty” na kod 409?', ['Controller, bo to on zna HTTP', 'DAO, bo to ono wykonało zapytanie', 'Baza danych, bo ma UNIQUE na adresie', 'Service'], 'Import z pliku korzysta z tej samej usługi i nie wie, czym jest 409. Dostaje powód, a pokazuje go po swojemu.'),
    3: Q('D', 'W którą stronę idą zależności?', ['W obie, każda warstwa zna każdą', 'W górę: DAO woła Service, a Service Controller', 'Nie ma zależności, warstwy się nie znają', 'W dół: Controller zna Service, a Service zna DAO'], 'Gdyby DAO znało Service, nie dałoby się użyć go osobno ani przetestować bez reszty.'),
    4: Q('B', 'Import z pliku ma dodać 300 klientów. Co powinien wołać?', ['DAO, bo tak jest szybciej i prościej', 'Tę samą metodę usługi co strona', 'Controller, udając przeglądarkę', 'Zwykły INSERT w swojej klasie'], 'Wtedy obejmą go te same zasady. Inaczej do bazy trafią adresy, których strona nie przyjmie.'),
    5: J('C', 'Co wypisze:', ['400', '500', '409', 'Błąd kompilacji'], 'Pierwszy pasujący catch wygrywa, a podklasa stoi wyżej. Odwrotnej kolejności kompilator by nie przyjął.', `class Rule extends RuntimeException { }
class Taken extends Rule { }
try {
    throw new Taken();
} catch (Taken e) {
    System.out.println(409);
} catch (Rule e) {
    System.out.println(400);
}`),
    6: J('A', 'Co wypisze:', ['400', '409', '500', 'Nic'], 'Taken jest też Rule, więc pierwszy if pasuje i drugi nigdy nie zadziała. Najpierw sprawdzaj szczegół, potem ogół.', `class Rule extends RuntimeException { }
class Taken extends Rule { }
RuntimeException e = new Taken();
int code = 500;
if (e instanceof Rule) code = 400;
else if (e instanceof Taken) code = 409;
System.out.println(code);`),
    7: J('D', 'Usługa odrzuca zły adres przed zapisem. Co wypisze:', ['true', '3', '1', '2'], 'Zasada zatrzymała prośbę, więc do tabeli nic nie doszło i zostały dwa wiersze.', `String email = "zly";
if (email.contains("@")) connection.createStatement().executeUpdate("INSERT INTO uzytkownicy VALUES (3, 'zly')");
ResultSet row = connection.createStatement().executeQuery("SELECT COUNT(*) FROM uzytkownicy");
row.next();
System.out.println(row.getInt(1));`, [U]),
    8: J('B', 'DAO wywołane wprost, z pominięciem usługi. Co wypisze:', ['0', '1', 'Błąd', 'zly'], 'Dla DAO „zly” to zwykły tekst. Tabela też nie ma warunku na adres, więc wiersz się zapisał.', `int added = connection.createStatement().executeUpdate("INSERT INTO uzytkownicy VALUES (3, 'zly')");
System.out.println(added);`, [U]),
    9: J('A', 'Przelew 70 zł na konto, którego nie ma, bez transakcji. Co zostanie na koncie 1?', ['30', '100', '0', 'Błąd'], 'Pierwszy zapis zatwierdził się sam, a drugi zmienił zero wierszy. 70 zł zniknęło, dlatego Service potrzebuje transakcji.', `connection.createStatement().executeUpdate("UPDATE konta SET saldo = saldo - 70 WHERE id = 1");
connection.createStatement().executeUpdate("UPDATE konta SET saldo = saldo + 70 WHERE id = 9");
ResultSet row = connection.createStatement().executeQuery("SELECT saldo FROM konta WHERE id = 1");
row.next();
System.out.println(row.getInt(1));`, [K]),
    10: J('C', 'Ten sam przelew, ale w transakcji i ze sprawdzeniem wyniku. Co wypisze:', ['30', '0', '100', 'Błąd'], 'Zero zmienionych wierszy uruchomiło rollback(). Obie zmiany wróciły do stanu sprzed przelewu.', `connection.setAutoCommit(false);
connection.createStatement().executeUpdate("UPDATE konta SET saldo = saldo - 70 WHERE id = 1");
int added = connection.createStatement().executeUpdate("UPDATE konta SET saldo = saldo + 70 WHERE id = 9");
if (added == 1) connection.commit();
else connection.rollback();
ResultSet row = connection.createStatement().executeQuery("SELECT saldo FROM konta WHERE id = 1");
row.next();
System.out.println(row.getInt(1));`, [K]),
    11: J('D', 'Co wypisze:', ['204', 'Błąd', '0', '404'], 'DELETE zmienił zero wierszy, bo numeru 9 nie ma. DAO mówi „0”, a tłumaczeniem na 404 zajmuje się Controller.', `int removed = connection.createStatement().executeUpdate("DELETE FROM uzytkownicy WHERE id = 9");
System.out.println(removed == 1 ? 204 : 404);`, [U]),
    12: J('B', 'Co wypisze:', ['500', '409', '201', '400'], 'SQLState 23505 oznacza powtórzony klucz. Ta gałąź obsługuje też wyścig, którego exists() nie zauważy.', `int code = 201;
try {
    connection.createStatement().executeUpdate("INSERT INTO uzytkownicy VALUES (3, 'a@x.pl')");
} catch (SQLException e) {
    code = "23505".equals(e.getSQLState()) ? 409 : 500;
}
System.out.println(code);`, [U]),
    13: J('A', 'Literówka w nazwie tabeli. Co wypisze:', ['500', '409', '400', '201'], 'To nie wina użytkownika, więc żadne 4xx. Kod 42S04 (brak tabeli) ma trafić do logu.', `int code = 201;
try {
    connection.createStatement().executeUpdate("INSERT INTO uzytkownik VALUES (3, 'n@x.pl')");
} catch (SQLException e) {
    code = "23505".equals(e.getSQLState()) ? 409 : 500;
}
System.out.println(code);`, [U]),
    14: J('C', 'Co wypisze:', ['Taken', 'null', 'SQLException', 'Błąd'], 'Przyczyna podana w konstruktorze zostaje. Dzięki temu log pokaże i „zajęty”, i prawdziwy błąd bazy.', `RuntimeException e = new RuntimeException("adres zajęty", new SQLException("Unique index", "23505"));
System.out.println(e.getCause().getClass().getSimpleName());`),
    15: J('D', 'Co wypisze:', ['400 za krótkie imię', '400 zły adres', '201', '400 zły adres, za krótkie imię'], 'Usługa zebrała wszystkie błędy, zamiast kończyć na pierwszym. Użytkownik poprawi formularz za jednym razem.', `String email = "zly", name = "A";
List<String> errors = new ArrayList<>();
if (!email.contains("@")) errors.add("zły adres");
if (name.length() < 2) errors.add("za krótkie imię");
System.out.println(errors.isEmpty() ? "201" : "400 " + String.join(", ", errors));`),
    16: J('B', 'Co wypisze:', ['CSD', 'CS', 'C', 'SDC'], 'Usługa odrzuciła prośbę, zanim zawołała DAO, więc litery D nie ma.', `StringBuilder log = new StringBuilder("C");
log.append("S");
boolean valid = "zly".contains("@");
if (valid) log.append("D");
System.out.println(log);`),
    17: Q('C', 'Zasada „imię od 2 znaków” jest tylko w JavaScripcie na stronie. Co jest nie tak?', ['JavaScript nie umie liczyć znaków w polskich imionach', 'Nic, strona nie wyśle krótszego', 'Prośbę można wysłać bez strony i zasada nie zadziała', 'Przeglądarka usunie imię'], 'Sprawdzenie na stronie to wygoda. Prawdziwe musi stać po stronie serwera.'),
    18: Q('A', 'Użytkownik widzi: „Unique index violation: PUBLIC.UZYTKOWNICY(EMAIL)”. Co poprawić?', ['Pokazać „adres zajęty”, a szczegóły zapisać w logu', 'Przetłumaczyć nazwę tabeli na język angielski', 'Usunąć UNIQUE, wtedy komunikat zniknie', 'Nic, to dokładna informacja'], 'Zwykłej osobie to nic nie mówi, a włamywaczowi podaje nazwy tabel i kolumn.'),
    19: Q('D', 'Kto powinien zacząć i zakończyć transakcję przelewu?', ['DAO, przy każdym UPDATE osobno', 'Controller, zanim przeczyta formularz', 'Baza, gdy zauważy dwie zmiany', 'Service, bo zna oba kroki'], 'Tylko on wie, że zdjęcie i dodanie pieniędzy to jedna sprawa.'),
    20: Q('B', 'W Springu widzisz @Transactional. Gdzie najczęściej stoi?', ['Na klasie rekordu z danymi klienta', 'Na metodzie klasy @Service', 'Na polu z hasłem do bazy danych', 'Na tabeli w pliku SQL'], 'Metoda usługi to jedna cała operacja, więc jej granice pasują do granic transakcji.'),
    21: Q('C', 'Service ma parametr HttpServletRequest. Jaki kłopot?', ['Metoda będzie działać dwa razy wolniej', 'Kompilator nie pozwoli zwrócić wyniku', 'Import i test muszą udawać żądanie z sieci', 'Żaden, tak jest krócej'], 'Podaj email i imię jako zwykłe wartości. Czytaniem żądania zajmuje się Controller.'),
    22: Q('A', 'Service rzuca wyjątek. Skąd Controller wie, który kod wybrać?', ['Z klasy wyjątku: TakenException to 409, RuleException to 400', 'Z długości komunikatu w wyjątku', 'Z numeru linii w śladzie stosu', 'Zawsze wybiera 500, bo to wyjątek'], 'Nie porównuj treści komunikatu. Ktoś poprawi przecinek i kod odpowiedzi się zmieni.'),
    23: Q('D', '400 czy 500: formularz bez wymaganego pola?', ['500, bo serwer nie mógł zapisać danych', '500, bo rzucono wyjątek', '200 i komunikat w treści', '400, bo prośbę trzeba poprawić'], '5xx mówi „to nasza awaria, spróbuj później”. Ponowienie tej samej prośby nic tu nie da.'),
    24: Q('B', 'Baza nie odpowiada. Co powinien zobaczyć użytkownik?', ['400 i prośbę o poprawienie danych', '500 lub 503 i spokojne „spróbuj później”', '200 i pustą listę zamówień', 'Pełny ślad stosu, żeby mógł pomóc'], 'Jego dane są w porządku. Pusta lista byłaby gorsza: pomyślałby, że zamówienia zniknęły.'),
    25: Q('C', '404 dla konta 9. Kto pierwszy zauważa, że go nie ma?', ['Controller, bo sprawdza adres strony', 'Przeglądarka, bo zna listę kont', 'DAO, które oddaje Optional.empty()', 'Użytkownik'], 'DAO mówi „nie ma”. Service uznaje to za kłopot, a Controller odpowiada 404. Każdy dokłada swoją część.'),
    26: Q('A', 'Kolejność: format, imię, zajęty adres, zapis. Czemu pytanie do bazy jest dopiero trzecie?', ['Bo jest najdroższe, a błędny formularz nie musi do niego dojść', 'Bo baza przyjmuje pytania dopiero po sprawdzeniu imienia', 'Bo DAO działa tylko w ostatniej kolejności', 'Bo tak każe HTTP'], 'Tanie sprawdzenia najpierw. Przy zalewie złych próśb baza nawet tego nie poczuje.'),
    27: Q('D', 'exists() mówi „wolny”, a INSERT kończy się 23505. Jaki kod odpowiedzi?', ['500, bo to wyjątek z bazy danych', '201, bo sprawdzenie się udało', '400, bo adres jest błędny', '409, bo ktoś zajął adres chwilę wcześniej'], 'Dla użytkownika to ta sama sytuacja co zwykły zajęty adres. Zamień wyjątek na TakenException.'),
    28: Q('B', 'Czym różni się RuleException od DataException?', ['Pierwszy jest szybszy, drugi zajmuje mniej pamięci', 'Pierwszy to złamana zasada, drugi to awaria techniczna', 'Niczym, to dwie nazwy tego samego', 'Pierwszego nie da się złapać'], 'Stąd różne kody i inny poziom w logu. Zwykłe „adres zajęty” nie powinno budzić administratora.'),
    29: Q('C', 'Ile dodatkowego czasu zabiera przejście przez Service?', ['Około sekundy na każde żądanie', 'Tyle samo co zapytanie do bazy', 'Nanosekundy, przy zapytaniu tego nie widać', 'Zależy od liczby klas w projekcie'], 'To zwykłe wywołanie metody. Szukaj oszczędności w zapytaniach, a nie w usuwaniu warstw.'),
    30: Q('A', 'Jaki jest prawdziwy koszt warstw?', ['Więcej plików i nazw do ogarnięcia', 'Dużo wolniejszy program przy każdej prośbie', 'Dodatkowa opłata za bazę danych', 'Brak możliwości użycia transakcji'], 'W małym skrypcie może się nie opłacić. W programie rozwijanym latami zwraca się szybko.'),
    31: Q('D', 'Metoda usługi: getAll() { return dao.getAll(); }. Czy to błąd?', ['Tak, usługa musi mieć w każdej metodzie if', 'Tak, przez to program jest dwa razy wolniejszy', 'Nie, bo usługa nigdy nie ma zasad', 'Nie, ale jeśli są tylko takie, warstwa niczego nie wnosi'], 'Jedna przekazująca metoda jest normalna. Cała klasa takich to znak, że program jest prostszy niż jego budowa.'),
    32: Q('B', 'Prosta lista kategorii, bez zasad. Czy Controller może zawołać DAO?', ['Nie, program się wtedy nie skompiluje', 'Może, jeśli zespół ustali to dla samych odczytów', 'Tak, i dla zapisów też nie ma to znaczenia', 'Nie, bo Controller nie umie wołać metod'], 'Dla zapisów to zła droga, bo omija zasady. Ważne, by wszyscy trzymali się tej samej umowy.'),
    33: Q('C', 'Usługa ma 2500 linii i nazywa się MainService. Co zrobić?', ['Przenieść połowę do DAO, żeby było po równo', 'Dodać czwartą warstwę nad Controllerem', 'Podzielić według tematów: konta, zamówienia, płatności', 'Nic, usługa ma być jedna'], 'Zmiana płatności nie powinna dotykać rejestracji. Mniejsze klasy łatwiej też testować.'),
    34: Q('A', 'OrderService potrzebuje danych klienta. Co jest rozsądne?', ['Zawołać CustomerDao albo CustomerService', 'Skopiować zapytanie o klienta do OrderService', 'Poprosić Controller, żeby zrobił to za niego', 'Zapisać klienta drugi raz'], 'Usługa może korzystać z kilku DAO. Gdy przy kliencie są zasady, lepiej wołać jego usługę.'),
    35: Q('D', 'OrderService woła CustomerService, a ten woła OrderService. Co to oznacza?', ['Dobrą współpracę między usługami', 'Że obie klasy trzeba przenieść do DAO', 'Szybsze działanie dzięki pamięci', 'Krąg: części nie da się zrozumieć ani utworzyć osobno'], 'Wydziel wspólną część do trzeciej klasy. Spring przy takim kręgu w konstruktorach zwykle nie uruchomi programu.'),
    36: Q('B', 'Test zasad usługi. Co podstawić zamiast bazy?', ['Kopię bazy produkcyjnej na własnym laptopie', 'Prostą klasę, która pamięta wiersze w mapie', 'Prawdziwy Controller', 'Nic, usługi się nie testuje'], 'Zasady sprawdzisz w milisekundy. Zapytania sprawdza osobny test DAO.'),
    37: Q('C', 'Co sprawdza test Controllera?', ['Czy zapytanie SQL korzysta z indeksu', 'Czy rabat liczy się poprawnie od 500 zł', 'Czy zajęty adres daje 409, a dobry 201', 'Czy baza ma miejsce na dysku'], 'Rabat należy do testu usługi, a zapytanie do testu DAO. Każda warstwa ma własne pytania.'),
    38: Q('A', 'Usługa zwraca obiekt User z polem passwordHash. Co powinien zrobić Controller?', ['Zamienić go na odpowiedź bez tego pola', 'Wysłać całość, bo skrót to nie hasło', 'Wyczyścić skrót w bazie przed wysłaniem', 'Zaszyfrować odpowiedź'], 'Skrót też jest cenny dla włamywacza. Osobny rekord odpowiedzi nie pozwoli o nim zapomnieć.'),
    39: Q('D', 'Formularz ma datę jako „27.12.2026”. Kto zamienia tekst na LocalDate?', ['DAO, tuż przed zapisem do tabeli', 'Service, bo to zasada firmy', 'Baza, bo umie czytać daty', 'Controller, bo zna format wejścia'], 'Telefon wyśle może inny zapis. Usługa zawsze dostaje gotowy LocalDate.'),
    40: Q('B', 'Data urodzenia z przyszłości. Kto ją odrzuci?', ['Controller, bo to on czyta tekst', 'Service, bo tekst był dobry, a wartość bez sensu', 'DAO', 'Nikt, przyszłość nadejdzie'], 'Format sprawdza wejście, sens sprawdzają zasady. To dwa różne pytania.'),
    41: Q('C', 'W Service widzisz: connection.prepareStatement("SELECT…"). Jaka uwaga w recenzji?', ['„Zapytanie powinno być wielkimi literami”', '„Usługa powinna używać Statement”', '„Przenieś do DAO, wtedy test usługi obejdzie się bez bazy”', '„Dodaj drugi SELECT”'], 'Dobra uwaga mówi, co zmienić i co z tego będzie.'),
    42: Q('A', 'W DAO widzisz: if (user.wiek() < 18) throw…. Co z tym zrobić?', ['Przenieść do Service', 'Zostawić, bo dodatkowe sprawdzenie nie szkodzi', 'Skopiować też do Controllera i na stronę', 'Zamienić na komentarz przy tabeli'], 'Za rok zasada zmieni się na 16 lat i nikt nie będzie jej szukał obok INSERT.'),
    43: Q('D', 'Mail powitalny po rejestracji. Skąd go wysłać?', ['Z DAO, zaraz po wykonaniu INSERT', 'Z przeglądarki użytkownika', 'Z procedury w bazie', 'Z usługi, najlepiej po zatwierdzeniu transakcji'], 'Wysłanego maila nie da się cofnąć przez rollback(). Najpierw commit, potem wiadomość.'),
    44: Q('B', 'Serwer poczty nie działa, a konto już zapisane. Co odpowiedzieć?', ['500, bo rejestracja się nie udała', '201, a mail wysłać ponownie później', '404, bo nie znaleziono poczty', 'Usunąć konto i przeprosić'], 'Konto istnieje. Gdy odpowiesz 500, użytkownik spróbuje drugi raz i dostanie „adres zajęty”.'),
    45: Q('C', 'Pakiety: controller, service, dao. Jaka jest inna popularna droga?', ['Pakiet na każdą literę alfabetu', 'Jeden pakiet na cały program', 'Pakiety według tematów: konta, zamowienia, platnosci', 'Osobny pakiet dla każdej metody'], 'Zmiana w koncie dotyka wtedy jednego katalogu. Warstwy nadal istnieją, tylko wewnątrz tematu.'),
    46: Q('A', 'Jak upewnić się, że nikt nie zawoła DAO z Controllera?', ['Testem budowy programu, np. ArchUnit', 'Hasłem do klasy z zapytaniami', 'Prośbą w komunikacie błędu', 'Usunięciem klasy DAO'], 'Test sprawdza importy przy każdym budowaniu. Umowa zapisana w pliku łatwo idzie w zapomnienie.'),
    47: Q('D', 'Zmieniasz H2 na PostgreSQL. Które warstwy się zmienią?', ['Wszystkie trzy, bo dane są wspólne', 'Tylko Service', 'Tylko Controller i strona', 'Tylko DAO i ustawienia połączenia'], 'Reszta nie wie, jaka baza jest na dole. Koniecznie uruchom testy DAO na nowej bazie.'),
    48: Q('B', 'Oprócz strony ma powstać aplikacja na telefon. Co dopisujesz?', ['Drugą usługę z tymi samymi zasadami', 'Nowe wejście, a Service i DAO zostają', 'Drugą bazę dla telefonów', 'Drugie DAO, bo telefon ma mniejszy ekran'], 'Zasady i zapytania są gotowe. To dobry sprawdzian, czy warstwy podzielono dobrze.'),
    49: Q('C', 'Usługa ma pole int currentUserId. Co się stanie przy stu użytkownikach?', ['Każdy dostanie własną kopię pola', 'Program zwolni do jednego żądania', 'Jedna osoba może zobaczyć dane drugiej', 'Nic, int jest bezpieczny'], 'Usługa jest zwykle jedna dla wszystkich. Dane prośby podawaj jako parametry metody.'),
    50: Q('A', 'Jak nazwać metodę usługi?', ['Tak, jak mówi się o tym w firmie: cancelOrder()', 'Tak, jak w SQL: updateOrdersSetStatus()', 'Tak, jak w HTTP: postOrderRequest200()', 'Dowolnie, bo i tak ma komentarz'], 'cancelOrder() może w środku zrobić trzy zapisy i zwrot pieniędzy. Nazwa mówi o celu.'),
    51: Q('D', 'Klient klika „Kup” dwa razy. Gdzie temu zapobiec?', ['Tylko na stronie, wyłączając przycisk', 'W DAO, przez sleep między zapisami', 'W Controllerze, licząc kliknięcia w polu', 'W Service i bazie, np. unikalnym numerem prośby'], 'Wyłączony przycisk pomaga, ale sieć też potrafi powtórzyć prośbę. UNIQUE na numerze prośby zatrzyma drugą.'),
    52: Q('B', 'Usługa zwraca true lub false zamiast wyjątku. Czego Controller się nie dowie?', ['Czy operacja się udała', 'Dlaczego się nie udała', 'Jakiego typu jest wynik', 'Którą metodę wywołał'], '„Zły adres” i „adres zajęty” dają to samo false. Wyjątek albo typ wyniku niesie powód.'),
    53: Q('C', 'Zamiast wyjątków masz sealed interface Result. Co daje switch bez default?', ['Krótszy czas wykonania przy wielu wynikach', 'Automatyczne kody HTTP dla każdego typu', 'Kompilator przypomni o nowym, nieobsłużonym wyniku', 'Możliwość zwrócenia null'], 'Dodajesz przypadek Blocked i od razu widzisz, gdzie go brakuje.'),
    54: Q('A', 'Wyjątek czy Result dla „adres zajęty”?', ['Oba są dobre, ważne, by projekt trzymał się jednego', 'Tylko wyjątek, bo Result spowalnia bazę', 'Tylko Result, bo wyjątków nie wolno łapać', 'Żaden, trzeba zwrócić null'], 'W Springu częściej spotkasz wyjątki i jedno miejsce, które zamienia je na kody.'),
    55: Q('D', 'Dwadzieścia kontrolerów ma ten sam zestaw catch. Co zrobić?', ['Usunąć catch i liczyć na szczęście', 'Skopiować go też do usług', 'Przenieść go do DAO', 'Jedno wspólne miejsce tłumaczące wyjątki na kody'], 'W Springu to klasa z @RestControllerAdvice. Nowy wyjątek dopisujesz raz.'),
    56: Q('B', 'catch (RuntimeException e) { return "400"; }. Co ukrywa?', ['Nic, każdy wyjątek to wina użytkownika', 'Prawdziwe awarie, np. NullPointerException', 'Zbyt długie komunikaty', 'Tylko błędy kompilacji'], 'Użytkownik będzie poprawiał dobry formularz, a Ty nie dowiesz się o błędzie w kodzie.'),
    57: Q('C', 'Co powinno trafić do logu przy odpowiedzi 500?', ['Tylko słowo „błąd”, żeby nie zaśmiecać', 'Cały formularz razem z hasłem', 'Wyjątek z przyczyną i numerem prośby', 'Nic, użytkownik sam zadzwoni'], 'Numer prośby pokaż też użytkownikowi. Po zgłoszeniu szybko znajdziesz właściwy wpis.'),
    58: Q('A', 'Zasada „nie usuwaj ostatniego administratora”. Co potrzebuje usługa od DAO?', ['Liczby administratorów, a decyzję podejmie sama', 'Metody, która sama odmówi i pokaże okno', 'Listy wszystkich użytkowników z hasłami', 'Hasła administratora'], 'countAdmins() to pytanie o dane. Dwie osoby naraz mogą to obejść, więc pomyśl też o blokadzie wiersza.'),
    59: Q('D', 'Usługa najpierw zapisuje zamówienie, a potem sprawdza, czy lista pozycji jest pusta. Co poprawić?', ['Nic, kolejność nie ma znaczenia', 'Usunąć sprawdzenie, baza sobie poradzi', 'Sprawdzać w Controllerze i w DAO', 'Najpierw zasady, potem zapisy'], 'Błąd wykryty wcześniej niczego nie zostawia. Transakcja jest drugim zabezpieczeniem.'),
    60: Q('B', 'Przycisk „Usuń” jest ukryty dla zwykłych osób. Czy to wystarczy?', ['Tak, czego nie widać, tego nie da się użyć', 'Nie, uprawnienia musi sprawdzić serwer', 'Tak, jeśli strona używa HTTPS', 'Nie, trzeba jeszcze zmienić kolor przycisku'], 'Prośbę o usunięcie można wysłać bez przycisku. To jedna z częstszych dziur w aplikacjach.'),
    61: Q('C', 'Użytkownik prosi o zamówienie 58, które należy do kogoś innego. Kto to sprawdzi?', ['Przeglądarka, bo zna zalogowaną osobę', 'Baza, bo klucz główny jest tajny', 'Service, porównując właściciela z zalogowaną osobą', 'Nikt, numer trzeba zgadnąć'], 'Numery idą po kolei, więc łatwo je zgadnąć. Możesz też szukać od razu WHERE nr = ? AND klient = ?.'),
    62: Q('A', 'Który podział jest najgorszy?', ['Zasada w połowie w Controllerze, a w połowie w DAO', 'Mała usługa z jedną metodą i jednym DAO', 'Controller z trzema krótkimi metodami', 'DAO z pięcioma zapytaniami'], 'Żeby zrozumieć zasadę, trzeba czytać dwa pliki naraz. Zmiana w jednym psuje drugi.'),
    63: Q('D', 'Rekrutacja: „po co Service między Controllerem a DAO?”', ['Żeby było więcej klas do testowania', 'Bo Controller nie umie wołać DAO', 'Żeby zapytania były szybsze', 'Żeby zasady i transakcje były wspólne dla każdego wejścia'], 'Dodaj przykład: ta sama rejestracja ze strony i z pliku.'),
    64: Q('B', 'Rekrutacja: „gdzie postawisz granice transakcji?”', ['W DAO, bo tam jest SQL', 'W usłudze, bo tam widać całą operację', 'W Controllerze, żeby objąć też wysłanie strony', 'Nigdzie, baza robi to sama'], 'Dopowiedz: transakcja ma być krótka, bez wysyłania maili i czekania na cudze serwery.'),
    65: Q('C', 'W środku transakcji usługa woła zewnętrzny system płatności i czeka 20 sekund. Co grozi?', ['Płatność wykona się szybciej niż zapis', 'Baza zamieni kwotę na inną walutę', 'Zablokowane wiersze i zajęte połączenie dla innych', 'Nic, transakcje mogą trwać dowolnie długo'], 'Zapisz stan „czeka na płatność”, zakończ transakcję, zapytaj system, a wynik zapisz w drugiej.'),
    66: Q('A', 'Skrypt, który raz w roku czyści trzy tabele. Ile warstw?', ['Jedna krótka metoda wystarczy', 'Trzy, bo tak trzeba w każdym programie', 'Pięć, bo dane są ważne', 'Dwie, po jednej na każde pół roku'], 'Warstwy pomagają tam, gdzie są zasady i kilka wejść. Tu nie ma ani jednego, ani drugiego.'),
    67: Q('D', 'Service zwraca ResultSet do Controllera. Co się psuje?', ['Nic, bo Controller umie czytać wiersze', 'Tylko nazwy kolumn są mniej czytelne', 'Wynik jest wtedy dwa razy większy', 'Strona zależy od bazy, a wynik bywa już zamknięty'], 'Przez warstwy przechodzą zwykłe obiekty i listy.'),
    68: Q('B', 'Dwie usługi liczą VAT po swojemu i wychodzą różne kwoty. Co zrobić?', ['Wybrać większą kwotę na wszelki wypadek', 'Jedna klasa licząca VAT, używana przez obie', 'Policzyć go trzeci raz w DAO i porównać', 'Zaokrąglić do pełnych złotych'], 'Wspólna, mała klasa bez bazy. Test obejmie wtedy oba miejsca.'),
    69: Q('C', 'Usługa ma wołać DAO w pętli po 500 numerach. Co lepiej?', ['Wołać je z 500 osobnych wątków jednocześnie', 'Przenieść pętlę do Controllera', 'Dodać do DAO metodę na wiele numerów naraz', 'Skrócić nazwy kolumn'], 'Wygodny podział nie powinien mnożyć podróży do bazy. DAO ma odpowiadać potrzebom usługi.'),
    70: Q('A', 'Controller ma 80 linii w jednej metodzie. Co to zwykle znaczy?', ['Są w nim zasady, które należą do usługi', 'Formularz ma zbyt wiele kolorów', 'DAO ma za mało metod prywatnych', 'Baza jest źle ustawiona'], 'Dobry Controller: przeczytaj, zawołaj, odpowiedz. Kilka linii na metodę.'),
    71: Q('D', 'Czy usługa powinna logować „adres zajęty” jako ERROR?', ['Tak, każdy wyjątek to ERROR', 'Tak, inaczej nikt się nie dowie o zajętym adresie', 'Nie, bo usługa nie może używać logów', 'Nie, to zwykła sytuacja, wystarczy INFO albo nic'], 'Gdy ERROR pojawia się co minutę, nikt nie zauważy prawdziwej awarii.'),
    72: Q('B', 'Ten sam błąd jest w logu trzy razy: z DAO, usługi i kontrolera. Co poprawić?', ['Wyłączyć logi we wszystkich warstwach', 'Zapisywać raz, tam gdzie błąd jest obsługiwany', 'Zapisywać go jeszcze czwarty raz w bazie', 'Nic, powtórki pomagają zapamiętać'], 'Złap i zapisz albo podaj dalej. Robienie obu naraz mnoży wpisy.'),
    73: Q('C', 'Hasło z formularza: gdzie policzyć jego skrót?', ['W przeglądarce, a serwer zapisze, co dostał', 'W DAO, tuż przed INSERT', 'W usłudze, zanim trafi do DAO', 'W bazie, przez widok'], 'DAO dostaje gotowy skrót. Skrót z samej przeglądarki sam stałby się hasłem.'),
    74: Q('A', 'Usługa sprawdza uprawnienia, a import nocny nie ma zalogowanej osoby. Co zrobić?', ['Podać wprost, kto działa, np. konto „system”', 'Wyłączyć sprawdzanie dla wszystkich na noc', 'Zalogować import na konto szefa', 'Wołać DAO, żeby ominąć usługę'], 'W historii zmian widać wtedy, że zrobił to import, a nie człowiek.'),
    75: Q('D', 'Po podziale na warstwy test rejestracji trwa 3 ms zamiast 4 s. Dlaczego?', ['Java szybciej uruchamia krótsze klasy', 'Baza zapamiętała poprzednie wyniki testu', 'Test przestał cokolwiek sprawdzać', 'Zasady sprawdzasz z atrapą, bez stawiania bazy'], 'Test z prawdziwą bazą nadal jest potrzebny, ale wystarczy ich kilka.'),
    76: Q('B', 'Kto powinien tworzyć obiekty: DAO, Service i Controller?', ['Każda klasa sama w środku metody', 'Jedno miejsce na starcie programu albo Spring', 'DAO tworzy usługę, a usługa kontroler', 'Baza danych'], 'Klasa dostaje gotową zależność w konstruktorze. W teście podasz tam atrapę.'),
    77: Q('C', 'Usługa robi w środku: new UserDao(connection). Co to utrudnia?', ['Czytanie danych z więcej niż jednej kolumny', 'Zwracanie wyniku', 'Podstawienie atrapy w teście', 'Nazwanie klasy'], 'Przyjmij DAO w konstruktorze. Usługa nie musi wiedzieć, jak powstało.'),
    78: Q('A', 'Lista zamówień: 200 i pusta lista czy 404, gdy klient nic nie kupił?', ['200 i pusta lista, bo pytanie miało sens', '404, bo nie znaleziono żadnego zamówienia', '500, bo baza nic nie oddała', '409, bo to konflikt z zakupami'], '404 pasuje, gdy nie ma samego klienta albo konkretnego zamówienia.'),
    79: Q('D', 'Przy usuwaniu konta trzeba też usunąć adresy i zanonimizować zamówienia. Gdzie to opisać?', ['W Controllerze, po jednym wywołaniu na tabelę', 'W trzech różnych DAO, które wołają się wzajemnie', 'Na stronie, w trzech kolejnych oknach', 'W jednej metodzie usługi, w jednej transakcji'], 'closeAccount(id) woła trzy DAO. Gdy trzeci krok zawiedzie, cofną się wszystkie.'),
    80: Q('B', 'Zasada zmieniła się: rabat od 300 zł. Ile plików zmieniasz w dobrym programie?', ['Trzy, po jednym w każdej warstwie', 'Jeden w usłudze i jego test', 'Wszystkie, które znają słowo „kwota”', 'Żadnego, wystarczy zmienić tabelę'], 'Jeśli trzeba szukać po całym projekcie, zasada jest rozsypana.'),
    81: Q('C', 'Kolega: „DAO sprawdza @, bo i tak ma ten adres”. Jak odpowiesz?', ['„Dobrze, im więcej sprawdzeń, tym lepiej”', '„Sprawdzaj też kolor oczu”', '„To zasada, a jej miejsce jest w usłudze”', '„DAO nie może mieć żadnego if”'], 'if w DAO bywa potrzebny, np. „czy jest wiersz”. Chodzi o to, czego dotyczy pytanie.'),
    82: Q('A', 'Usługa i baza sprawdzają saldo >= 0. Czy to niepotrzebna powtórka?', ['Nie, usługa daje komunikat, a CHECK broni danych', 'Tak, wystarczy samo sprawdzenie w usłudze', 'Tak, wystarczy samo sprawdzenie na stronie', 'Nie, bo inaczej UPDATE nie działa'], 'Ktoś poprawi dane ręcznie albo dwie prośby się wyprzedzą i wtedy zostaje CHECK.'),
    83: Q('D', 'DAO oddaje listę 100 zamówień, a usługa potrzebuje sumy. Co lepsze przy milionie?', ['Zsumować w Controllerze przy pokazywaniu strony', 'Pobrać je w dziesięciu listach', 'Zwiększyć pamięć programu do 64 GB', 'Metoda sumByCustomer() z SUM w zapytaniu'], 'Liczenie w bazie to nie zasada firmy, tylko sposób na dostarczenie danych.'),
    84: Q('B', 'Co oznacza „cienki Controller”?', ['Klasa z jednoliterowymi nazwami', 'Taki, który tylko czyta prośbę, woła usługę i odpowiada', 'Controller bez żadnych metod publicznych', 'Taki, który działa na słabym komputerze'], 'Cały ciężar niosą usługi. Nowe wejście pisze się wtedy w kilka minut.'),
    85: Q('C', 'Potrzebujesz dziennika: kto i kiedy zmienił cenę. Skąd usługa weźmie „kto”?', ['Z pola static ustawionego przy starcie', 'Z ostatniego wiersza w tabeli użytkowników', 'Z parametru podanego przez Controller', 'Z nazwy komputera serwera'], 'Controller zna zalogowaną osobę. Usługa zapisuje cenę i wpis w jednej transakcji.'),
    86: Q('A', 'Usługa zapisuje dane, a potem zwraca numer. Który kod pasuje do utworzenia?', ['201', '404', '302', '500'], '201 znaczy „utworzono”. 200 też się zdarza, ale mówi mniej.'),
    87: Q('D', 'Usunięcie udane, nie ma czego odesłać. Który kod?', ['404, bo wiersza już nie ma', '500, bo treść jest pusta', '409, bo coś zniknęło', '204, udało się i nie ma treści'], '404 zachowaj dla numeru, którego nie było.'),
    88: Q('B', 'Program ma warstwy, ale każda metoda DAO rzuca SQLException aż do Controllera. Co przecieka?', ['Hasło do bazy razem z każdym wierszem danych', 'Wiedza o JDBC do warstw, które nie powinny jej mieć', 'Pamięć, bo wyjątki się nie zwalniają', 'Połączenia, bo wyjątek je kopiuje'], 'Zamień go w DAO na niesprawdzany wyjątek i zachowaj przyczynę.'),
    89: Q('C', 'Dwie metody usługi: transfer() i pay(). pay() woła transfer(). Ile powinno być transakcji?', ['Tyle, ile zapytań w obu metodach', 'Zawsze dwie, po jednej na metodę', 'Jedna, jeśli mają udać się razem', 'Żadnej, bo metody są w jednej klasie'], 'Gdy transfer() sam robi commit(), pay() nie cofnie już przelewu. W Springu wewnętrzna metoda dołącza do trwającej transakcji.'),
    90: Q('A', 'Jak najlepiej zacząć dzielić stary Controller z SQL?', ['Wyjąć najpierw SQL do DAO, potem zasady do usługi', 'Usunąć go i napisać wszystko od nowa', 'Zmienić nazwę klasy na Service', 'Dopisać trzy puste klasy i zostawić resztę'], 'Po każdym kroku program działa i można to sprawdzić.'),
    91: Q('D', 'Metoda usługi ma 9 parametrów. Co pomoże?', ['Podzielić je na dwie usługi po równo', 'Zamienić wszystkie na String', 'Trzymać je w polach usługi', 'Jeden rekord, np. RegisterCommand'], 'Nazwane pola nie pomylą się miejscami, a nowe pole nie zmieni wszystkich wywołań.'),
    92: Q('B', 'Czy usługa może mieć metodę prywatną z rachunkiem bez bazy?', ['Nie, każda metoda musi wołać DAO', 'Tak, a gdy urośnie, warto zrobić z niej osobną klasę', 'Nie, rachunki robi się w SQL', 'Tak, ale tylko gdy jest statyczna i publiczna'], 'Osobna klasa z samym rachunkiem jest najłatwiejsza do sprawdzenia: liczby na wejściu, liczby na wyjściu.'),
    93: Q('C', 'Ile razy zapyta bazę zła prośba bez „@”?', ['Dwa razy', 'Raz', 'Ani razu', 'Tyle, ile ma znaków'], 'Usługa odrzuca ją przed pierwszym wywołaniem DAO.'),
    94: Q('A', 'Czego nie powinno być w usłudze?', ['Kodu 409 i nazw kolumn', 'Instrukcji if i pętli', 'Wywołań dwóch różnych DAO', 'Rzucania wyjątków'], 'Kody należą do Controllera, a kolumny do DAO. Reszta to jej codzienna praca.'),
    95: Q('D', 'Po wdrożeniu zasad w usłudze stare dane nadal ich nie spełniają. Co zrobić?', ['Nic, usługa poprawi je przy czytaniu', 'Skasować wszystkie stare wiersze', 'Wyłączyć nowe zasady', 'Znaleźć je zapytaniem i poprawić osobno'], 'Zasada działa tylko dla nowych zapisów. Po porządkach możesz dodać CHECK.'),
    96: Q('B', 'Czy „warstwa” musi być osobnym programem na osobnym serwerze?', ['Tak, inaczej nie jest warstwą', 'Nie, zwykle to klasy w jednym programie', 'Tak, każda ma własny adres IP', 'Nie, ale musi mieć własną bazę'], 'Podział w kodzie i podział na serwery to różne decyzje. Zacznij od kodu.'),
    97: Q('C', 'Usługa wystawia metodę getConnection(). Co jest nie tak?', ['Połączenie jest za duże, żeby je zwrócić', 'Nic, Controller też potrzebuje bazy', 'Każdy może ominąć zasady i pisać własny SQL', 'Metoda powinna nazywać się connection()'], 'Na zewnątrz wystawiaj czynności, a nie narzędzia.'),
    98: Q('A', 'Który podpis metody pasuje do usługi?', ['int register(String email, String name)', 'ResultSet select(String sql)', 'String toHtml(User user)', 'boolean existsByEmail(String email) z SELECT w środku'], 'Mówi, co robi firma, i przyjmuje zwykłe wartości. Pozostałe pasują do DAO albo widoku.'),
    99: Q('D', 'Kiedy warstwy przeszkadzają?', ['Gdy program ma zasady i dwa wejścia', 'Gdy nad kodem pracuje kilka osób', 'Gdy dane są w bazie', 'Gdy dopisujesz je na zapas w bardzo małym programie'], 'Dziesięć klas dla trzech zapytań trudniej zrozumieć niż jedną. Dodaj podział, gdy pojawi się powód.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Im więcej warstw, tym lepszy program', 'Controller tłumaczy, Service decyduje, DAO zapisuje', 'Service powinien znać kody HTTP i nazwy kolumn', 'Transakcją zajmuje się każde DAO osobno'], 'Zależności idą tylko w dół, a każda prośba o zapis przechodzi przez Service.'),
  },
  grafiki: [
    { plik: 'q-wejscia', pytania: [4, 12, 48, 63], svg: ['tabele', { title: 'Trzy wejścia, jedna usługa', arrow: 'register',
      alt: 'Strona, telefon i import z pliku wołają tę samą metodę register w usłudze, więc obejmują je te same zasady.',
      tables: [{ name: 'wejście', cols: ['kto prosi', 'jak pokaże błąd'], rows: [['strona', 'komunikat przy polu'], ['telefon', 'kod 409'], ['import', 'wiersz w raporcie']] }, { name: 'Service', cols: ['register()'], rows: [['adres ma @'], ['imię podane'], ['adres wolny']], tone: 'ok', cell: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok' } }], note: 'Nowe wejście nie wymaga pisania zasad od nowa.' }] },
    { plik: 'q-przelew', pytania: [9, 10, 19, 64], svg: ['tabele', { title: 'Przelew 70 zł na konto, którego nie ma', arrow: false,
      alt: 'Bez transakcji z konta 1 znika 70 złotych. Z transakcją w usłudze saldo wraca do 100.',
      tables: [{ name: 'bez transakcji', cols: ['krok', 'konto 1'], rows: [['start', '100'], ['zdejmij 70', '30'], ['dodaj: 0 wierszy', '30']], cell: { '2,1': 'no' } }, { name: 'transakcja w Service', cols: ['krok', 'konto 1'], rows: [['start', '100'], ['zdejmij 70', '30'], ['dodaj: 0 → rollback', '100']], tone: 'ok', cell: { '2,1': 'ok' } }], note: 'Tylko usługa wie, że oba kroki to jedna sprawa.' }] },
    { plik: 'q-kody', pytania: [2, 23, 24, 86, 87], svg: ['tabele', { title: 'Który kod kiedy?',
      alt: 'Kody 201 i 204 oznaczają powodzenie, 400, 404 i 409 kłopot z prośbą, a 500 awarię po naszej stronie.',
      tables: [{ name: 'odpowiedzi Controllera', cols: ['kod', 'znaczy', 'przykład'], rows: [['201', 'utworzono', 'nowe konto'], ['204', 'udało się, bez treści', 'usunięte'], ['400', 'popraw prośbę', 'adres bez @'], ['404', 'nie ma takiego', 'konto 9'], ['409', 'konflikt', 'adres zajęty'], ['500', 'nasza awaria', 'baza nie działa']], cell: { '0,0': 'ok', '1,0': 'ok', '2,0': 'host', '3,0': 'host', '4,0': 'host', '5,0': 'no' } }], note: 'Usługa nie zna tych liczb. Podaje tylko powód.' }] },
    { plik: 'q-gdzie', pytania: [1, 39, 40, 42], svg: ['tabele', { title: 'Data urodzenia: kto o co pyta?',
      alt: 'Controller sprawdza format tekstu, Service sprawdza sens daty i wiek, a DAO zapisuje gotową datę do kolumny.',
      tables: [{ name: 'od tekstu do tabeli', cols: ['warstwa', 'pytanie', 'odrzuci'], rows: [['Controller', 'czy to w ogóle data?', '„wczoraj”'], ['Service', 'czy ma sens i 18 lat?', '27.12.2090'], ['DAO', 'jak ją zapisać?', 'nic, zapisuje']], cell: { '0,0': 'net', '1,0': 'host', '2,0': 'ok' } }], note: 'Format, sens i zapis to trzy różne sprawy.' }] },
    { plik: 'q-jezyk', pytania: [14, 18, 28, 88], svg: ['przeplyw', { title: 'Jeden błąd w trzech językach',
      alt: 'Baza zgłasza kod 23505, usługa zamienia go na TakenException, a Controller na odpowiedź 409 z prostym zdaniem.',
      steps: [{ code: 'DAO', lines: ['SQLException', '23505'], tone: 'no' }, { code: 'Service', lines: ['TakenException', 'adres zajęty'], tone: 'host' }, { code: 'Controller', lines: ['409', 'proste zdanie'], tone: 'ok' }], note: 'Przyczyna jedzie razem z wyjątkiem i trafia do logu.' }] },
  ],
};
