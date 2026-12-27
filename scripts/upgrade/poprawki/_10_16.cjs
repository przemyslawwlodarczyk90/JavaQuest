// 10/16 Warstwa Service: reguly i kolejnosc krokow, sprawdzenie przed zapisem i w samym zapisie, wynik zamiast println, zegar, uprawnienia, testy bez bazy, praca po zatwierdzeniu
const { A, J, tab, M, Q, QUERY } = require('./_10_wspolne.cjs');
const SHOP = `record Product(int id, String name, int price, int stock) { // cena w groszach
}

record UserDao(Connection connection) {
    Optional<String> findName(int id) {
        return query(connection, "SELECT imie FROM klienci WHERE id = ?", row -> row.getString(1), id).stream().findFirst();
    }
}

record ProductDao(Connection connection) {
    Optional<Product> find(int id) {
        return query(connection, "SELECT id, nazwa, cena, sztuk FROM towary WHERE id = ?",
                row -> new Product(row.getInt(1), row.getString(2), row.getInt(3), row.getInt(4)), id).stream().findFirst();
    }

    boolean take(int id, int quantity) { // warunek w samym UPDATE
        return run(connection, "UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?", quantity, id, quantity) == 1;
    }
}

record OrderDao(Connection connection) {
    int insert(int userId) {
        return insertKey(connection, "INSERT INTO zamowienia (klient) VALUES (?)", userId);
    }

    void insertItem(int orderId, int productId, int quantity, int price) {
        run(connection, "INSERT INTO pozycje VALUES (?, ?, ?, ?)", orderId, productId, quantity, price);
    }

    long count() {
        return number(connection, "SELECT COUNT(*) FROM zamowienia");
    }
}

static void createShop(Connection connection) {
    run(connection, "CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    run(connection, "CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, sztuk INT)");
    run(connection, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT)");
    run(connection, "CREATE TABLE pozycje (zamowienie INT, towar INT, sztuk INT, cena INT)");
    run(connection, "INSERT INTO klienci VALUES (1, 'Anna'), (2, 'Olek')");
    run(connection, "INSERT INTO towary VALUES (1, 'kubek', 2500, 5), (2, 'miska', 4000, 1)");
}

`;
const RESULT = `sealed interface Result {
}

record Placed(int orderId, int total) implements Result {
}

record Rejected(String reason) implements Result {
}

`;
const SERVICE = `record OrderService(UserDao users, ProductDao products, OrderDao orders) {
    Result place(int userId, int productId, int quantity) {
        if (quantity < 1 || quantity > 20) return new Rejected("ilość od 1 do 20");      // bez bazy, więc pierwsze
        if (users.findName(userId).isEmpty()) return new Rejected("nieznany klient");
        Optional<Product> product = products.find(productId);
        if (product.isEmpty()) return new Rejected("nieznany towar");
        if (!products.take(productId, quantity)) return new Rejected("za mało sztuk");   // sprawdza i zabiera naraz
        int orderId = orders.insert(userId);
        orders.insertItem(orderId, productId, quantity, product.get().price());
        return new Placed(orderId, quantity * product.get().price());
    }
}

`;
const B = QUERY + SHOP;
const F = B + RESULT + SERVICE;
const START = `createShop(connection);
`;
const NEW = `OrderService service = new OrderService(new UserDao(connection), new ProductDao(connection), new OrderDao(connection));
`;
const S_ = (body, klocki = F, dod = []) => M('', body, klocki, dod);
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz DAO dla klientów, towarów i zamówień. Kto pilnuje, żeby złożenie zamówienia sprawdziło klienta, zabrało towar i zapisało pozycje we właściwej kolejności? Robi to usługa, czyli warstwa Service.' },
    { naglowek: 'Czym jest warstwa Service', tekst: 'Usługa to klasa, która wykonuje całe zadanie użytkownika: „złóż zamówienie”, „anuluj”, „przelej”. Zna reguły sklepu i kolejność kroków.\n\nNie pisze SQL, bo to praca DAO. Nie wypisuje komunikatów na ekran, bo to praca części, która rozmawia z użytkownikiem.' },
    { naglowek: 'Service jak dyrygent orkiestry', nowyNaglowek: 'Jak kierownik kuchni', tekst: 'Kierownik wie, co i w jakiej kolejności ma powstać. Sam nie sieka i nie zmywa, tylko prosi właściwe osoby. Gdy zabraknie składnika, decyduje, co dalej. Kucharze to DAO, a kierownik to usługa.' },
    { naglowek: 'Service orkiestrujący cztery niezależne DAO', nowyNaglowek: 'Kto za co odpowiada', tekst: 'Każda warstwa ma jedno zadanie:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga jednego zamówienia',
      alt: 'Kontroler odbiera prośbę i woła usługę. Usługa sprawdza reguły i prosi DAO o zapis. DAO wykonuje SQL w bazie.',
      steps: [{ code: 'kontroler', lines: ['czyta prośbę,', 'pokazuje wynik'], tone: 'net' }, { code: 'OrderService', lines: ['reguły i', 'kolejność kroków'], tone: 'ok' }, { code: 'DAO', lines: ['SQL i zamiana', 'na obiekty'], tone: 'net' }, { code: 'baza', lines: ['dane'], tone: 'host' }], note: 'Strzałki idą w jedną stronę: DAO nie zna usługi.' }] } },
    { naglowek: 'placeOrder — walidacja PRZED orkiestracją', nowyNaglowek: 'Praktyka: najpierw sprawdź', tekst: 'Od najtańszych sprawdzeń do zapisu:', kod: `Result place(int userId, int productId, int quantity) {
    if (quantity < 1 || quantity > 20) return new Rejected("ilość od 1 do 20");   // bez bazy
    if (users.findName(userId).isEmpty()) return new Rejected("nieznany klient");

    Optional<Product> product = products.find(productId);
    if (product.isEmpty()) return new Rejected("nieznany towar");
    …
}` },
    { naglowek: 'Orkiestracja: kolejne wywołania DAO', nowyNaglowek: 'Praktyka: potem zapisz', tekst: 'Zapis ma warunek w sobie, bo stan mógł się zmienić:', kod: `    if (!products.take(productId, quantity)) return new Rejected("za mało sztuk");
    int orderId = orders.insert(userId);
    orders.insertItem(orderId, productId, quantity, product.get().price());   // cena z dnia zakupu
    return new Placed(orderId, quantity * product.get().price());

// ProductDao.take
// UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?` },
    { naglowek: 'Pełny przepływ placeOrder', nowyNaglowek: 'Sprawdź i zabierz naraz', tekst: 'Samo sprawdzenie `if (stock >= quantity)` nie wystarczy, gdy kupują dwie osoby:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Została 1 miska, kupują dwie osoby',
      alt: 'Przy osobnym sprawdzeniu Anna i Olek widzą jedną sztukę i oboje kupują, więc stan spada do minus jeden. Z warunkiem w UPDATE drugi UPDATE zmienia zero wierszy.',
      tables: [{ name: 'sztuk = 1', cols: ['krok', 'SELECT, potem UPDATE', 'UPDATE … AND sztuk >= 1'], rows: [['Anna sprawdza', '1, wystarczy', 'zmienione: 1'], ['Olek sprawdza', '1, wystarczy', 'zmienione: 0'], ['oboje zapisują', 'sztuk = -1', 'Olek: „za mało sztuk”']], cell: { '2,1': 'no', '0,2': 'ok', '1,2': 'host', '2,2': 'ok' } }], note: 'O wyniku decyduje liczba zmienionych wierszy.' }] } },
    { naglowek: 'Service wywołujący inny Service i niezależność od cyklu życia Connection', nowyNaglowek: 'Wynik zamiast println', tekst: 'Usługa oddaje wynik, a nie tekst na ekranie. Ten sam kod obsłuży stronę WWW, aplikację w telefonie i test.\n\nOdmowę, której się spodziewasz („za mało sztuk”), oddaj jako wynik. Awarię, np. brak bazy, zostaw wyjątkowi.\n\nKroki zamówienia muszą się udać razem. O transakcji w usłudze jest następna lekcja.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: klasa z `@Service`, wołana przez `@RestController`.\n- Typowe nazwy: `OrderService`, `PaymentService`.\n- Zadania nocne i kolejki wołają tę samą usługę co strona.\n- Testy reguł bez bazy, z podstawionymi DAO.' },
    { naglowek: 'Pułapka: DAO znający inny DAO', nowyNaglowek: 'Pułapki', tekst: '- Reguły w kontrolerze: aplikacja mobilna ich nie sprawdzi.\n- SQL w usłudze albo reguły sklepu w DAO.\n- Usługa, która tylko woła jedną metodę DAO. Sama nic nie wnosi.\n- Jedna klasa `ShopService` na 3000 linii.\n- Cena z prośby klienta zamiast z bazy.\n- E-mail wysłany, zanim zapis się udał.\n- `LocalDate.now()` w środku: reguły nie da się sprawdzić dla innego dnia.' },
    { naglowek: 'DAO orkiestrujący inne DAO', nowyNaglowek: 'Źle: DAO rządzi sklepem', tekst: 'Reguły schowane w DAO trudno znaleźć i sprawdzić:', kod: `class OrderDao {
    private final ProductDao products;           // DAO zna inne DAO

    void insert(int userId, int productId, int quantity) {
        if (quantity > 20) System.out.println("za dużo");      // reguła i ekran w DAO
        products.take(productId, quantity);                    // ukryta zmiana stanu
        …
    }
}` },
    { naglowek: 'Poprawka: orkiestracja przeniesiona do Service', nowyNaglowek: 'Dobrze: usługa rządzi, DAO wykonuje', tekst: 'Każde DAO zajmuje się swoją tabelą, a kolejność widać w jednym miejscu:', kod: `class OrderService {
    private final UserDao users;
    private final ProductDao products;
    private final OrderDao orders;

    Result place(int userId, int productId, int quantity) {
        // 1. reguły  2. zabranie towaru  3. zamówienie  4. pozycja
    }
}` },
    { naglowek: 'Kiedy warstwa Service jest potrzebna', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Reguła o jednym obiekcie, np. „ilość większa od zera”: konstruktor klasy.\n- Kilka kroków lub kilka tabel: usługa.\n- Zwykły odczyt listy bez reguł: kontroler może zapytać DAO, jeśli zespół tak ustali.\n- Reguła o danych, która ma obowiązywać zawsze: dodatkowo ograniczenie w bazie.' },
    { naglowek: 'Podsumowanie', tekst: 'Usługa wykonuje całe zadanie: sprawdza reguły, woła DAO we właściwej kolejności i oddaje wynik. SQL zostaje w DAO, a ekran w kontrolerze.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Użyj UserDao: znajdź klienta 1 i klienta 9. Dla braku wypisz „nie ma”.', hint: 'Optional.orElse.', solution: S_(START + `UserDao users = new UserDao(connection);
System.out.println(users.findName(1).orElse("nie ma") + ", " + users.findName(9).orElse("nie ma"));`, B) },
    2: { prompt: 'Zrób usługę z jedną regułą: czy wystarczy sztuk. Nie pisz w niej SQL.', hint: 'map i orElse(false).', solution: S_(START + `StockService stock = new StockService(new ProductDao(connection));
System.out.println(stock.available(1, 5) + " " + stock.available(1, 6) + " " + stock.available(9, 1)); // true false false`, B + `record StockService(ProductDao products) {
    boolean available(int productId, int quantity) {
        return products.find(productId).map(product -> product.stock() >= quantity).orElse(false);
    }
}

`) },
    3: { prompt: 'Połącz dane z dwóch DAO w jeden opis zakupu.', hint: 'Najpierw sprawdź oba wyniki.', solution: S_(START + `PurchaseService purchases = new PurchaseService(new UserDao(connection), new ProductDao(connection));
System.out.println(purchases.describe(1, 2));
System.out.println(purchases.describe(1, 9));`, B + `record PurchaseService(UserDao users, ProductDao products) {
    String describe(int userId, int productId) {
        Optional<String> name = users.findName(userId);
        Optional<Product> product = products.find(productId);
        if (name.isEmpty() || product.isEmpty()) return "brak danych";
        return name.get() + " ogląda: " + product.get().name();
    }
}

`) },
    4: { prompt: 'Złóż zamówienie pełną usługą. Pokaż wynik i stan magazynu.', hint: 'Wynik to Placed albo Rejected.', solution: S_(START + NEW + `System.out.println(service.place(1, 1, 2)); // Placed[orderId=1, total=5000]
System.out.println("zostało " + new ProductDao(connection).find(1).orElseThrow().stock()); // 3`) },
    5: { prompt: 'Sprawdź wszystkie odmowy: ilość, klient, towar i brak sztuk. Ile zamówień powstało?', hint: 'Cztery wywołania i orders.count().', solution: S_(START + NEW + `for (int[] order : new int[][]{{1, 1, 0}, {9, 1, 1}, {1, 9, 1}, {1, 2, 5}}) System.out.println(service.place(order[0], order[1], order[2]));
System.out.println("zamówień " + new OrderDao(connection).count()); // 0`) },
    6: { prompt: 'Zapisz zamówienie z dwiema pozycjami. Numer zamówienia weź z bazy.', hint: 'insert oddaje klucz.', solution: S_(START + `OrderDao orders = new OrderDao(connection);
int id = orders.insert(1);
orders.insertItem(id, 1, 2, 2500);
orders.insertItem(id, 2, 1, 4000);
System.out.println("zamówienie " + id + ", razem " + number(connection, "SELECT SUM(sztuk * cena) FROM pozycje WHERE zamowienie = ?", id) + " gr"); // 9000`, B) },
    7: { prompt: 'Obsłuż wynik usługi w kodzie wołającym przez switch. Zamień go na kod odpowiedzi HTTP.', hint: 'sealed interface: kompilator pilnuje wszystkich przypadków.', solution: S_(START + NEW + `for (int quantity : new int[]{1, 50}) {
    String answer = switch (service.place(1, 1, quantity)) {
        case Placed placed -> "201, zamówienie " + placed.orderId();
        case Rejected rejected -> "409, " + rejected.reason();
    };
    System.out.println(answer);
}`) },
    8: { prompt: 'Zbierz wszystkie problemy zamówienia naraz, a nie tylko pierwszy.', hint: 'Lista tekstów.', solution: S_(START + `ValidationService validation = new ValidationService(new UserDao(connection), new ProductDao(connection));
System.out.println(validation.problems(9, 9, 0));
System.out.println(validation.problems(1, 1, 2)); // []`, B + `record ValidationService(UserDao users, ProductDao products) {
    List<String> problems(int userId, int productId, int quantity) {
        List<String> problems = new ArrayList<>();
        if (quantity < 1) problems.add("ilość musi być dodatnia");
        if (users.findName(userId).isEmpty()) problems.add("nieznany klient");
        if (products.find(productId).isEmpty()) problems.add("nieznany towar");
        return problems;
    }
}

`) },
    9: { prompt: 'Zmień regułę „najwięcej 20 sztuk” na 5 bez zmiany DAO.', hint: 'Limit w konstruktorze usługi.', solution: A(`record QuantityRule(int max) {
    boolean allows(int quantity) {
        return quantity >= 1 && quantity <= max;
    }
}

`, `for (int max : new int[]{20, 5}) System.out.println("limit " + max + ": 6 sztuk " + (new QuantityRule(max).allows(6) ? "tak" : "nie"));
// regułę zmienia sklep, a zapytania SQL zostają takie same`) },
    10: { prompt: 'Pokaż błąd „sprawdź, a potem zmień”: dwie osoby kupują ostatnią miskę. Popraw warunkiem w UPDATE.', hint: 'Oba sprawdzenia zrób przed oboma zapisami.', solution: S_(START + `ProductDao products = new ProductDao(connection);
boolean anna = products.find(2).orElseThrow().stock() >= 1;
boolean olek = products.find(2).orElseThrow().stock() >= 1; // zanim Anna zapisała
if (anna) run(connection, "UPDATE towary SET sztuk = sztuk - 1 WHERE id = 2");
if (olek) run(connection, "UPDATE towary SET sztuk = sztuk - 1 WHERE id = 2");
System.out.println("źle, sztuk " + products.find(2).orElseThrow().stock()); // -1
run(connection, "UPDATE towary SET sztuk = 1 WHERE id = 2");
System.out.println(products.take(2, 1) + " " + products.take(2, 1) + ", sztuk " + products.find(2).orElseThrow().stock()); // true false, 0`, B) },
    11: { prompt: 'Policz rabat procentowy w groszach. Zaokrąglij na korzyść klienta.', hint: 'Dzielenie int obcina, więc odejmij zaokrąglony w górę rabat.', solution: A(`static int afterDiscount(int total, int percent) {
    if (percent < 0 || percent > 100) throw new IllegalArgumentException("procent od 0 do 100");
    int discount = Math.ceilDiv(total * percent, 100); // zaokrąglenie w górę
    return total - discount;
}

`, `System.out.println(afterDiscount(5000, 10) + " " + afterDiscount(999, 10) + " " + afterDiscount(999, 0)); // 4500 899 999`) },
    12: { prompt: 'Nie ufaj cenie z prośby klienta: policz sumę z ceny w bazie.', hint: 'Cena z DAO, z prośby tylko numer i ilość.', solution: S_(START + `record Request(int productId, int quantity, int price) {
}
Request request = new Request(1, 2, 1); // klient wpisał cenę 1 grosz
int trusted = new ProductDao(connection).find(request.productId()).orElseThrow().price() * request.quantity();
System.out.println("z prośby " + request.price() * request.quantity() + ", z bazy " + trusted); // 2 i 5000`, B) },
    13: { prompt: 'Zapisz kroki zamówienia do listy zamiast na ekran. Sprawdź ich kolejność.', hint: 'Consumer<String> w konstruktorze.', solution: A(`record StepService(Consumer<String> log) {
    void place(int quantity) {
        log.accept("sprawdź ilość");
        if (quantity < 1) return;
        log.accept("zabierz towar");
        log.accept("zapisz zamówienie");
    }
}

`, `List<String> steps = new ArrayList<>();
new StepService(steps::add).place(0);
System.out.println(steps); // [sprawdź ilość]
steps.clear();
new StepService(steps::add).place(2);
System.out.println(steps);`, 'Exception', ['java.util.function.Consumer']) },
    14: { prompt: 'Użyj jednego ProductDao w dwóch usługach: sprzedaży i raporcie.', hint: 'DAO nie wie, kto go używa.', solution: S_(START + `ProductDao products = new ProductDao(connection);
SaleService sales = new SaleService(products);
ReportService reports = new ReportService(products);
System.out.println("sprzedane: " + sales.sell(1, 3));
System.out.println(reports.line(1)); // kubek: 2`, B + `record SaleService(ProductDao products) {
    boolean sell(int id, int quantity) {
        return products.take(id, quantity);
    }
}

record ReportService(ProductDao products) {
    String line(int id) {
        return products.find(id).map(product -> product.name() + ": " + product.stock()).orElse("brak");
    }
}

`) },
    15: { prompt: 'Policz zapytania dla złej ilości. Sprawdzenie bez bazy powinno być pierwsze.', hint: 'Podstaw DAO z licznikiem.', solution: A(`interface Users {
    boolean exists(int id);
}

record OrderService(Users users) {
    String place(int userId, int quantity) {
        if (quantity < 1) return "zła ilość"; // za darmo
        if (!users.exists(userId)) return "nieznany klient"; // podróż do bazy
        return "przyjęte";
    }
}

`, `int[] asked = {0};
OrderService service = new OrderService(id -> {
    asked[0]++;
    return id == 1;
});
System.out.println(service.place(1, 0) + ", zapytań " + asked[0]); // 0
System.out.println(service.place(1, 2) + ", zapytań " + asked[0]); // 1`) },
    16: { prompt: 'Przetestuj usługę bez bazy: podstaw DAO oparte na mapie.', hint: 'Interfejs i mała klasa z HashMap.', solution: A(`interface Products {
    boolean take(int id, int quantity);
}

record SaleService(Products products) {
    String sell(int id, int quantity) {
        if (quantity < 1) return "zła ilość";
        return products.take(id, quantity) ? "sprzedane" : "za mało sztuk";
    }
}

static class InMemoryProducts implements Products {
    final Map<Integer, Integer> stock = new TreeMap<>();

    public boolean take(int id, int quantity) {
        if (stock.getOrDefault(id, 0) < quantity) return false;
        stock.merge(id, -quantity, Integer::sum);
        return true;
    }
}

`, `InMemoryProducts products = new InMemoryProducts();
products.stock.put(1, 5);
SaleService service = new SaleService(products);
System.out.println(service.sell(1, 3) + ", " + service.sell(1, 3) + ", " + service.sell(1, 0) + ", zostało " + products.stock.get(1));
// sprawdza reguły, ale nie SQL: DAO potrzebuje osobnych testów na bazie`) },
    17: { prompt: 'Napisz anulowanie: tylko własne zamówienie i tylko raz.', hint: 'Status i właściciel w warunku UPDATE.', solution: M(`CREATE TABLE zamowienia (id INT PRIMARY KEY, klient INT, status VARCHAR(10));
INSERT INTO zamowienia VALUES (1, 1, 'NOWE'), (2, 2, 'NOWE');`, `CancelService service = new CancelService(connection);
System.out.println(service.cancel(1, 1) + " " + service.cancel(1, 1) + " " + service.cancel(1, 2)); // true false false`, QUERY + `record CancelService(Connection connection) { // w projekcie ten UPDATE byłby w OrderDao
    boolean cancel(int userId, int orderId) {
        return run(connection, "UPDATE zamowienia SET status = 'ANULOWANE' WHERE id = ? AND klient = ? AND status = 'NOWE'", orderId, userId) == 1;
    }
}

`) },
    18: { prompt: 'Zapisz dozwolone zmiany statusu zamówienia w enum i odrzuć niedozwolone.', hint: 'Metoda canBecome.', solution: A(`enum Status {
    NOWE, OPLACONE, WYSLANE, ANULOWANE;

    boolean canBecome(Status next) {
        return switch (this) {
            case NOWE -> next == OPLACONE || next == ANULOWANE;
            case OPLACONE -> next == WYSLANE || next == ANULOWANE;
            case WYSLANE, ANULOWANE -> false; // koniec drogi
        };
    }
}

`, `System.out.println(Status.NOWE.canBecome(Status.OPLACONE) + " " + Status.WYSLANE.canBecome(Status.ANULOWANE) + " " + Status.NOWE.canBecome(Status.WYSLANE)); // true false false`) },
    19: { prompt: 'Podaj usłudze zegar i sprawdź regułę „promocja do końca czerwca” dla dwóch dni.', hint: 'Clock.fixed w teście.', solution: A(`record PromoService(Clock clock) {
    boolean active() {
        return !LocalDate.now(clock).isAfter(LocalDate.of(2027, 6, 30)); // 30 czerwca jeszcze działa
    }
}

`, `for (String day : List.of("2027-06-30T10:00:00Z", "2027-07-01T10:00:00Z")) {
    Clock clock = Clock.fixed(Instant.parse(day), ZoneId.of("Europe/Warsaw"));
    System.out.println(day.substring(0, 10) + ": " + new PromoService(clock).active());
}
// na serwerze: new PromoService(Clock.system(ZoneId.of("Europe/Warsaw")))`, 'Exception', ['java.time.Clock', 'java.time.Instant', 'java.time.LocalDate', 'java.time.ZoneId']) },
    20: { prompt: 'Uruchom sześć zamówień i policz przyjęte oraz odrzucone z podziałem na powody.', hint: 'Map.merge.', solution: S_(START + NEW + `Map<String, Integer> summary = new TreeMap<>();
for (int[] order : new int[][]{{1, 1, 2}, {1, 1, 0}, {2, 1, 3}, {2, 1, 1}, {9, 1, 1}, {1, 2, 1}}) {
    String key = switch (service.place(order[0], order[1], order[2])) {
        case Placed placed -> "przyjęte";
        case Rejected rejected -> rejected.reason();
    };
    summary.merge(key, 1, Integer::sum);
}
System.out.println(summary);`) },
    21: { prompt: 'Zamów koszyk z kilkoma towarami. Przy braku jednego nie zapisuj niczego.', hint: 'Transakcja: rollback przy pierwszym braku.', solution: S_(START + `CartService carts = new CartService(connection, new ProductDao(connection), new OrderDao(connection));
Map<Integer, Integer> cart = new TreeMap<>(Map.of(1, 2, 2, 3)); // misek jest tylko 1
System.out.println(carts.buy(1, cart) + ", kubków " + new ProductDao(connection).find(1).orElseThrow().stock()); // nadal 5
cart.put(2, 1);
System.out.println(carts.buy(1, cart) + ", kubków " + new ProductDao(connection).find(1).orElseThrow().stock()); // 3`, B + `record CartService(Connection connection, ProductDao products, OrderDao orders) {
    String buy(int userId, Map<Integer, Integer> cart) throws SQLException {
        connection.setAutoCommit(false);
        try {
            int orderId = orders.insert(userId);
            for (var entry : cart.entrySet()) {
                if (!products.take(entry.getKey(), entry.getValue())) {
                    connection.rollback(); // oddaje też kubki
                    return "brak towaru " + entry.getKey();
                }
                orders.insertItem(orderId, entry.getKey(), entry.getValue(), products.find(entry.getKey()).orElseThrow().price());
            }
            connection.commit();
            return "kupione";
        } catch (RuntimeException e) {
            connection.rollback();
            throw e;
        } finally {
            connection.setAutoCommit(true);
        }
    }
}

`) },
    22: { prompt: 'Wyślij powiadomienie dopiero po udanym zapisie. Błąd wysyłki nie może zepsuć zamówienia.', hint: 'Osobna usługa i try/catch tylko wokół wysyłki.', solution: A(`interface Notifier {
    void send(String text);
}

record OrderService(List<String> database, Notifier notifier) {
    String place(String customer) {
        database.add(customer); // zapis, w prawdziwym programie także commit
        try {
            notifier.send("Dziękujemy, " + customer);
        } catch (RuntimeException e) {
            return "przyjęte, e-mail później"; // zamówienie istnieje, więc nie zgłaszaj porażki
        }
        return "przyjęte";
    }
}

`, `List<String> database = new ArrayList<>();
System.out.println(new OrderService(database, text -> System.out.println("mail: " + text)).place("Anna"));
System.out.println(new OrderService(database, text -> { throw new IllegalStateException("poczta nie działa"); }).place("Olek"));
System.out.println("w bazie " + database);`) },
    23: { prompt: 'Sprawdź kodem, że DAO nie zna innych DAO ani usług.', hint: 'Refleksja: typy pól rekordu.', solution: A(`record Connection() {
}

record UserDao(Connection connection) {
}

record BadOrderDao(Connection connection, UserDao users) {
}

`, `for (Class<?> dao : List.of(UserDao.class, BadOrderDao.class)) {
    for (var field : dao.getDeclaredFields()) {
        String type = field.getType().getSimpleName();
        if (type.endsWith("Dao") || type.endsWith("Service")) System.out.println(dao.getSimpleName() + " nie powinno znać " + type);
    }
}
// w dużym projekcie takie reguły sprawdza biblioteka ArchUnit`) },
    24: { prompt: 'Dodaj uprawnienia: klient widzi tylko swoje zamówienie, a obsługa każde.', hint: 'Dla cudzego odpowiedz tak, jakby go nie było.', solution: M(`CREATE TABLE zamowienia (id INT PRIMARY KEY, klient INT, opis VARCHAR(20));
INSERT INTO zamowienia VALUES (1, 1, 'kubek'), (2, 2, 'miska');`, `OrderQueryService service = new OrderQueryService(connection);
System.out.println(service.find(new Person(1, false), 1) + " " + service.find(new Person(1, false), 2) + " " + service.find(new Person(7, true), 2));`, QUERY + `record Person(int id, boolean staff) {
}

record OrderQueryService(Connection connection) {
    Optional<String> find(Person person, int orderId) {
        record Order(int customer, String text) {
        }
        return query(connection, "SELECT klient, opis FROM zamowienia WHERE id = ?", row -> new Order(row.getInt(1), row.getString(2)), orderId).stream()
                .filter(order -> person.staff() || order.customer() == person.id()) // sprawdzenie w usłudze, więc działa dla każdej strony
                .map(Order::text).findFirst();
    }
}

`) },
    25: { prompt: 'Zabezpiecz się przed podwójnym kliknięciem: ta sama prośba ma dać to samo zamówienie.', hint: 'Klucz prośby z UNIQUE w tabeli.', solution: M(`CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient INT, klucz VARCHAR(40) UNIQUE);`, `OnceService service = new OnceService(connection);
System.out.println(service.place(1, "abc") + " " + service.place(1, "abc") + " " + service.place(1, "xyz"));
System.out.println("zamówień " + number(connection, "SELECT COUNT(*) FROM zamowienia")); // 2`, QUERY + `record OnceService(Connection connection) {
    int place(int userId, String requestKey) {
        try {
            return insertKey(connection, "INSERT INTO zamowienia (klient, klucz) VALUES (?, ?)", userId, requestKey);
        } catch (DataException e) {
            if (!(e.getCause() instanceof SQLException cause) || !"23505".equals(cause.getSQLState())) throw e;
            return (int) number(connection, "SELECT id FROM zamowienia WHERE klucz = ?", requestKey); // już było
        }
    }
}

`) },
    26: { prompt: 'Zamień regułę rabatu na podmienianą: brak, procent i „trzeci gratis”.', hint: 'Interfejs z jedną metodą i lambdy.', solution: A(`interface Discount {
    int total(int price, int quantity);
}

`, `Map<String, Discount> discounts = new LinkedHashMap<>();
discounts.put("brak", (price, quantity) -> price * quantity);
discounts.put("10%", (price, quantity) -> price * quantity * 90 / 100);
discounts.put("trzeci gratis", (price, quantity) -> price * (quantity - quantity / 3));
discounts.forEach((name, discount) -> System.out.println(name + ": " + discount.total(2500, 4))); // 10000, 9000, 7500`) },
    27: { prompt: 'Oddaj na zewnątrz tylko potrzebne dane: bez hasła i kosztu zakupu.', hint: 'Osobny rekord dla widoku.', solution: A(`record User(int id, String name, String passwordHash) {
}

record UserView(int id, String name) {
    static UserView of(User user) {
        return new UserView(user.id(), user.name());
    }
}

record UserService(Map<Integer, User> users) {
    Optional<UserView> find(int id) {
        return Optional.ofNullable(users.get(id)).map(UserView::of);
    }
}

`, `UserService service = new UserService(Map.of(1, new User(1, "Anna", "$2a$10$abc")));
System.out.println(service.find(1).orElseThrow()); // UserView[id=1, name=Anna]`) },
    28: { prompt: 'Zapisuj każdą próbę zamówienia do dziennika, także odrzuconą. Uważaj na rollback.', hint: 'Dziennik zapisz po cofnięciu transakcji.', solution: S_(START + `run(connection, "CREATE TABLE dziennik (opis VARCHAR(40))");
ProductDao products = new ProductDao(connection);
for (int quantity : new int[]{2, 50}) {
    connection.setAutoCommit(false);
    boolean taken = products.take(1, quantity);
    if (taken) connection.commit();
    else connection.rollback();
    connection.setAutoCommit(true); // dziennik poza tamtą transakcją
    run(connection, "INSERT INTO dziennik VALUES (?)", quantity + " szt.: " + (taken ? "przyjęte" : "odrzucone"));
}
System.out.println(query(connection, "SELECT opis FROM dziennik", row -> row.getString(1)));`, B) },
    29: { prompt: 'Utwórz dwie usługi na dwóch bazach. Pokaż, że sama usługa nie zna adresu.', hint: 'Różne DAO w konstruktorach.', solution: S_(START + `OrderService first = new OrderService(new UserDao(connection), new ProductDao(connection), new OrderDao(connection));
try (Connection other = DriverManager.getConnection("jdbc:h2:mem:")) {
    createShop(other);
    OrderService second = new OrderService(new UserDao(other), new ProductDao(other), new OrderDao(other));
    first.place(1, 1, 1);
    first.place(2, 1, 1);
    second.place(1, 1, 1);
    System.out.println(new OrderDao(connection).count() + " i " + new OrderDao(other).count()); // 2 i 1
}`) },
    30: { prompt: 'Złóż sklep: reguły, rabat, transakcja, wynik jako typ, powiadomienie po zapisie i podsumowanie.', hint: 'Połącz zadania 4, 7, 11, 21 i 22.', solution: S_(START + `List<String> mails = new ArrayList<>();
ShopService shop = new ShopService(connection, new UserDao(connection), new ProductDao(connection), new OrderDao(connection), mails::add);
for (int[] order : new int[][]{{1, 1, 4}, {2, 1, 4}, {2, 2, 1}, {9, 1, 1}}) {
    System.out.println(switch (shop.place(order[0], order[1], order[2])) {
        case Placed placed -> "zamówienie " + placed.orderId() + " za " + placed.total() + " gr";
        case Rejected rejected -> "odmowa: " + rejected.reason();
    });
}
System.out.println("zamówień " + new OrderDao(connection).count() + ", wiadomości " + mails); // 2`, B + RESULT + `record ShopService(Connection connection, UserDao users, ProductDao products, OrderDao orders, Consumer<String> notifier) {
    Result place(int userId, int productId, int quantity) throws SQLException {
        if (quantity < 1 || quantity > 20) return new Rejected("ilość od 1 do 20");
        Optional<String> customer = users.findName(userId);
        if (customer.isEmpty()) return new Rejected("nieznany klient");
        Optional<Product> product = products.find(productId);
        if (product.isEmpty()) return new Rejected("nieznany towar");
        Result result = save(userId, product.get(), quantity);
        if (result instanceof Placed placed) notifier.accept(customer.get() + ": przyjęto " + placed.orderId()); // po commit
        return result;
    }

    private Result save(int userId, Product product, int quantity) throws SQLException {
        connection.setAutoCommit(false);
        try {
            if (!products.take(product.id(), quantity)) {
                connection.rollback();
                return new Rejected("za mało sztuk");
            }
            int total = quantity * product.price();
            if (quantity >= 3) total -= Math.ceilDiv(total * 10, 100); // 10% od trzech sztuk
            int orderId = orders.insert(userId);
            orders.insertItem(orderId, product.id(), quantity, product.price());
            connection.commit();
            return new Placed(orderId, total);
        } catch (RuntimeException e) {
            connection.rollback();
            throw e;
        } finally {
            connection.setAutoCommit(true);
        }
    }
}

`, ['java.util.function.Consumer']) },
  },
  quiz: {
    1: Q('C', 'Za co odpowiada warstwa Service?', ['Za wykonywanie SQL i zamianę wierszy na obiekty', 'Za kolory, przyciski i układ strony', 'Za całe zadanie: reguły i kolejność kroków', 'Za otwieranie portu i czytanie nagłówków HTTP'], 'SQL należy do DAO, a rozmowa z użytkownikiem do kontrolera. Usługa łączy jedno z drugim.'),
    2: J('A', 'UPDATE z warunkiem na stan. Ile wierszy zmieni, gdy zamówiono za dużo?', ['0', '1', '2', 'Błąd'], 'Warunek sztuk >= 7 nie pasuje, więc nic się nie zmieni. Usługa rozpozna odmowę po zerze.', `System.out.println(connection.createStatement().executeUpdate("UPDATE towary SET sztuk = sztuk - 7 WHERE id = 1 AND sztuk >= 7"));`, [tab('towary', 'id INT, sztuk INT', [[1, 5]])]),
    3: J('D', 'Oboje sprawdzili stan przed zapisem. Co wypisze:', ['1', '0', 'Błąd', '-1'], 'Oba sprawdzenia widziały 1 sztukę. Warunek musi być w samym UPDATE, a CHECK (sztuk >= 0) dodatkowo ochroni tabelę.', `Statement s = connection.createStatement();
ResultSet a = s.executeQuery("SELECT sztuk FROM towary");
a.next();
boolean anna = a.getInt(1) >= 1, olek = a.getInt(1) >= 1;
if (anna) s.executeUpdate("UPDATE towary SET sztuk = sztuk - 1");
if (olek) s.executeUpdate("UPDATE towary SET sztuk = sztuk - 1");
ResultSet b = s.executeQuery("SELECT sztuk FROM towary");
b.next();
System.out.println(b.getInt(1));`, [tab('towary', 'id INT, sztuk INT', [[1, 1]])]),
    4: J('B', 'Usługa najpierw zapisała zamówienie, a potem odmówiła. Ile zamówień zostało?', ['0', '1', 'Błąd', 'null'], 'Bez transakcji zapis zostaje, choć klient dostał odmowę. Sprawdzaj przed zapisem albo cofnij całość.', `Statement s = connection.createStatement();
s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
int taken = s.executeUpdate("UPDATE towary SET sztuk = sztuk - 9 WHERE sztuk >= 9");
if (taken == 0) System.out.print("");
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('towary', 'sztuk INT', [[5]]), tab('zamowienia', 'id INT', [])]),
    5: J('C', 'Reguła „mniej niż 20” zamiast „najwyżej 20”. Co wypisze dla 20 sztuk?', ['przyjęte', 'null', 'odmowa', 'Błąd'], 'Granice to najczęstsze miejsce pomyłek. Testuj 19, 20 i 21.', `java.util.function.IntPredicate allowed = quantity -> quantity >= 1 && quantity < 20;
System.out.println(allowed.test(20) ? "przyjęte" : "odmowa");`),
    6: J('A', 'Cena w int groszach, 10% rabatu od 999. Co wypisze:', ['900', '899', '899.1', '99'], 'Dzielenie całkowite 9990 / 100 daje 99, czyli rabat zaokrąglono w dół. Regułę zaokrąglania ustal ze sklepem.', `int total = 999;
int discount = total * 10 / 100;
System.out.println(total - discount);`),
    7: J('D', 'Optional bez sprawdzenia. Co się stanie dla nieznanego klienta?', ['Wypisze null', 'Wypisze pusty tekst', 'Wypisze brak', 'NoSuchElementException'], 'get() na pustym Optional rzuca wyjątek. Usługa powinna sprawdzić brak i oddać jasną odmowę.', `Optional<String> name = Map.of(1, "Anna").entrySet().stream().filter(e -> e.getKey() == 9).map(Map.Entry::getValue).findFirst();
System.out.println(name.get());`, [], { ocz: 'BLAD NoSuchElementException' }),
    8: J('B', 'Dwa możliwe wyniki usługi. Co wypisze:', ['przyjęte 7', 'odmowa: brak sztuk', 'Rejected', 'Błąd kompilacji'], 'switch wybiera gałąź według typu obiektu. Gdy interfejs jest sealed, default nie jest potrzebny, a kompilator pilnuje wszystkich przypadków.', `interface Result { }
record Placed(int id) implements Result { }
record Rejected(String reason) implements Result { }
Result result = new Rejected("brak sztuk");
System.out.println(switch (result) {
    case Placed p -> "przyjęte " + p.id();
    case Rejected r -> "odmowa: " + r.reason();
    default -> "nieznany wynik";
});`),
    9: J('C', 'Warunek z właścicielem. Olek (2) anuluje zamówienie Anny. Co wypisze:', ['1', 'Błąd', '0', 'null'], 'Właściciel w WHERE chroni przed cudzą zmianą. Zero wierszy traktuj jak „nie ma takiego zamówienia”.', `PreparedStatement s = connection.prepareStatement("UPDATE zamowienia SET status = 'ANULOWANE' WHERE id = ? AND klient = ?");
s.setInt(1, 10);
s.setInt(2, 2);
System.out.println(s.executeUpdate());`, [tab('zamowienia', 'id INT, klient INT, status VARCHAR(10)', [[10, 1, 'NOWE']])]),
    10: J('A', 'Podwójne kliknięcie: dwa razy ten sam klucz prośby. Jaki kod błędu?', ['23505', '23503', '42000', 'Bez błędu, powstaną dwa'], 'UNIQUE zatrzymał drugi zapis. Usługa może wtedy oddać już istniejące zamówienie.', `PreparedStatement s = connection.prepareStatement("INSERT INTO zamowienia VALUES (?)");
s.setString(1, "abc");
s.executeUpdate();
s.executeUpdate();`, [tab('zamowienia', 'klucz VARCHAR(10) UNIQUE', [])], { ocz: 'BLAD 23505' }),
    11: J('D', 'Zamówienie i pozycja w transakcji, po błędzie rollback. Ile zamówień zostało?', ['1', '2', 'null', '0'], 'rollback cofnął także udany pierwszy zapis. Dlatego kroki jednego zadania powinny być w jednej transakcji.', `connection.setAutoCommit(false);
Statement s = connection.createStatement();
try {
    s.executeUpdate("INSERT INTO zamowienia VALUES (1)");
    s.executeUpdate("INSERT INTO nie_ma VALUES (1)");
    connection.commit();
} catch (SQLException e) {
    connection.rollback();
}
ResultSet row = s.executeQuery("SELECT COUNT(*) FROM zamowienia");
row.next();
System.out.println(row.getInt(1));`, [tab('zamowienia', 'id INT', [])]),
    12: Q('B', 'Reguła „najwyżej 20 sztuk” jest w kontrolerze strony. Powstaje aplikacja mobilna. Co się stanie?', ['Reguła zadziała, bo baza ją zna', 'Aplikacja jej nie sprawdzi, chyba że ktoś skopiuje regułę', 'Telefon sam ograniczy ilość do 20', 'Kontroler strony przejmie prośby z telefonu'], 'Reguły sklepu trzymaj w usłudze, której używają wszystkie wejścia.'),
    13: Q('D', 'OrderDao woła ProductDao.take(). Co jest nie tak?', ['DAO nie mogą mieć pól', 'ProductDao wykona wtedy SQL dwa razy', 'Nic, DAO powinny współpracować', 'Zapis zamówienia po cichu zmienia inną tabelę'], 'Kolejność kroków powinna być widoczna w usłudze. Kto woła insert(), nie spodziewa się zmiany magazynu.'),
    14: Q('A', 'Usługa wypisuje „Zamówienie przyjęte” przez System.out. Co lepiej?', ['Oddać wynik, a treść i język wybierze kod wołający', 'Wypisać to samo także w DAO', 'Wypisywać po angielsku i po polsku', 'Zapisać komunikat w polu static'], 'Ten sam wynik strona zamieni na HTML, a API na JSON.'),
    15: Q('C', 'Klient zamówił 50 sztuk, a jest 5. Wyjątek czy zwykły wynik?', ['Zawsze null, bo jest najkrótszy', 'Wyjątek z całym SQL w treści', 'Przewidziana odmowa, więc wynik; wyjątek zostaw awariom', 'Zakończenie programu przez System.exit'], 'Własny wyjątek też bywa w porządku. Ważne, żeby kod wołający umiał odróżnić odmowę od awarii.'),
    16: Q('B', 'W jakiej kolejności sprawdzać?', ['Najpierw zapis, a potem reguły', 'Najpierw to, co nie wymaga bazy, potem zapytania, na końcu zapis', 'Najpierw najwolniejsze zapytanie, żeby mieć je za sobą', 'Losowo, bo wynik jest zawsze ten sam'], 'Zła ilość odpada wtedy bez jednej podróży do bazy.'),
    17: Q('D', 'Usługa sprawdziła, że e-mail jest wolny. Czy INSERT może mimo to się nie udać?', ['Nie, sprawdzenie rezerwuje e-mail', 'Nie, jeśli oba kroki są w jednej metodzie', 'Tak, ale tylko w bazie H2', 'Tak, ktoś mógł zapisać go chwilę wcześniej'], 'Potrzebne jest UNIQUE w tabeli i obsługa błędu 23505. Wcześniejsze sprawdzenie daje tylko ładniejszy komunikat.'),
    18: Q('A', 'Prośba z przeglądarki zawiera cenę towaru. Co z nią zrobić?', ['Zignorować i wziąć cenę z bazy', 'Zapisać, bo klient ją widział', 'Porównać z ceną u konkurencji', 'Przyjąć, jeśli jest dodatnia'], 'Klient może wysłać dowolną liczbę. Możesz tylko porównać i uprzedzić, że cena się zmieniła.'),
    19: Q('C', 'Czemu w pozycji zamówienia zapisujemy cenę, skoro jest w tabeli towarów?', ['Żeby zająć więcej miejsca', 'Bo baza nie umie połączyć zamówienia z towarem', 'Bo cena towaru się zmieni, a stare zamówienie nie może', 'Żeby klient mógł ją poprawić'], 'To historia: ile klient naprawdę zapłacił.'),
    20: Q('B', 'Usługa woła LocalDate.now() w regule promocji. Jak ułatwić test?', ['Zmieniać datę w komputerze przed testem', 'Podać Clock w konstruktorze', 'Uruchamiać test tylko w czerwcu', 'Usunąć regułę z testów'], 'W teście użyjesz Clock.fixed z dowolnym dniem, a na serwerze zwykłego zegara.'),
    21: Q('D', 'E-mail wysłano w środku transakcji, a potem commit się nie udał. Co dostał klient?', ['Nic, e-mail cofnie się razem z transakcją', 'Dwa e-maile z przeprosinami', 'E-mail trafi do bazy', 'Potwierdzenie zamówienia, którego nie ma'], 'Wysyłki nie da się cofnąć. Rób ją po commit albo przez tabelę wiadomości do wysłania (outbox).'),
    22: Q('A', 'Zamówienie zapisane, a wysyłka e-maila rzuciła wyjątek. Co powinien zobaczyć klient?', ['Że zamówienie przyjęto', 'Że zamówienie się nie udało', 'Treść wyjątku z serwera poczty', 'Pustą stronę'], 'Gdy zgłosisz porażkę, klient zamówi drugi raz. E-mail wyślij ponownie później.'),
    23: Q('C', 'UserService.findAll() robi tylko return userDao.findAll(). Czy ta metoda jest potrzebna?', ['Tak, bez niej Java się nie skompiluje', 'Nie, trzeba usunąć DAO', 'Zależy od umowy w zespole; sama nic nie wnosi', 'Tak, bo przyspiesza zapytanie'], 'Jedni wolą zawsze iść przez usługę, inni pozwalają na prosty odczyt z DAO. Ważne, żeby robić to jednakowo.'),
    24: Q('B', 'ShopService ma 3000 linii i 25 zależności. Od czego zacząć?', ['Od zmiany nazwy na taką, która lepiej oddaje jej rozmiar', 'Od podziału według zadań: zamówienia, płatności, zwroty', 'Od podziału na pliki po 100 linii, alfabetycznie', 'Od przeniesienia wszystkiego do DAO'], 'Dziel według powodu zmian. Każda część potrzebuje wtedy tylko kilku DAO.'),
    25: Q('D', 'Jak nazwać metodę usługi, która składa zamówienie?', ['insertIntoOrders', 'doProcess', 'handle2', 'placeOrder'], 'Nazwa mówi językiem sklepu, a nie bazy. insertIntoOrders pasuje najwyżej do DAO.'),
    26: Q('A', 'Usługa A woła usługę B, a B woła A. Jaki jest kłopot?', ['Koło zależności: trudno je utworzyć, zrozumieć i testować', 'Żaden, tak działa Java', 'Program będzie dwa razy szybszy', 'Baza nie pozwoli na dwie usługi'], 'Wydziel wspólną część do trzeciej klasy albo połącz obie, jeśli robią jedno.'),
    27: Q('C', 'Gdzie sprawdzić, że klient może zobaczyć dane zamówienie?', ['W przeglądarce, ukrywając przycisk', 'W nazwie pliku strony', 'W usłudze lub zapytaniu, z użyciem zalogowanej osoby', 'W tabeli kolorów'], 'Ukryty przycisk niczego nie chroni: numer w adresie można zmienić ręcznie.'),
    28: Q('B', 'Klient pyta o cudze zamówienie. Jaka odpowiedź jest najlepsza?', ['Dane, ale bez nazwiska', 'Taka sama jak dla nieistniejącego', 'Imię właściciela i prośba o zgodę', 'Wyjątek z numerem wiersza'], '„To nie Twoje” zdradza, że takie zamówienie istnieje. W HTTP zwykle oddaje się 404.'),
    29: Q('D', 'Skąd usługa ma wiedzieć, kto jest zalogowany?', ['Z pola userId w treści prośby', 'Z ostatniego wiersza w tabeli', 'Z nazwy komputera klienta', 'Z sesji lub tokenu, podane przez kontroler jako parametr'], 'Pole z treści prośby każdy może zmienić na cudzy numer.'),
    30: Q('A', 'Test reguł usługi bez bazy. Jak to zrobić?', ['Podstawić DAO działające na mapie w pamięci', 'Usunąć z usługi wszystkie DAO', 'Podać adres bazy produkcyjnej', 'Wyłączyć internet na czas testu'], 'DAO musi mieć interfejs albo być łatwe do zastąpienia. SQL sprawdzisz osobnym testem DAO.'),
    31: Q('C', 'Usługa tworzy w środku new ProductDao(connection). Co to utrudnia?', ['Kompilację, bo DAO musi powstać wcześniej', 'Pisanie zapytań SQL', 'Podstawienie innego DAO w teście', 'Czytanie wyników z bazy'], 'Podaj DAO w konstruktorze. Widać wtedy też, czego usługa potrzebuje.'),
    32: Q('B', 'Test sprawdza tylko, że usługa zawołała dao.insert(). Czego nie wykryje?', ['Braku wywołania insert()', 'Błędnego SQL i złego wyniku usługi', 'Zawołania insert() dwa razy', 'Literówki w nazwie metody testu'], 'Lepiej sprawdzić skutek: zamówienie istnieje, a stan się zmniejszył.'),
    33: Q('D', 'Która reguła pasuje do konstruktora klasy, a nie do usługi?', ['Klient nie może mieć dwóch otwartych zamówień', 'Towar musi być na stanie', 'E-mail nie może być zajęty', 'Ilość w pozycji jest większa od zera'], 'Dotyczy jednego obiektu i nie potrzebuje bazy. Pozostałe wymagają zapytania.'),
    34: Q('A', 'Reguła „saldo nie może być ujemne”. Gdzie ją zapisać?', ['W usłudze i jako CHECK w tabeli', 'Tylko w komentarzu w kodzie', 'Tylko w przeglądarce', 'W nazwie kolumny'], 'Usługa daje jasny komunikat, a CHECK chroni przed błędem w innym miejscu programu.'),
    35: Q('C', 'Co powinna oddać usługa zamiast obiektu User z hasłem?', ['Tekst z nazwą klasy', 'Cały wiersz tabeli jako mapę', 'Osobny rekord tylko z potrzebnymi polami', 'Połączenie z bazą, żeby kontroler sam odczytał'], 'Nowe pole w tabeli nie wycieknie wtedy samo do odpowiedzi.'),
    36: Q('B', 'Usługa oddaje ResultSet. Co jest złego?', ['ResultSet mieści tylko 10 wierszy', 'Wołający musi znać JDBC i pilnować otwartego połączenia', 'Java nie pozwala oddawać ResultSet', 'ResultSet jest zawsze pusty'], 'Oddaj listę obiektów. Szczegóły bazy kończą się w DAO.'),
    37: Q('D', 'Zadanie nocne anuluje stare zamówienia. Co powinno wołać?', ['Kontroler strony przez HTTP', 'Bezpośrednio DELETE na wszystkich tabelach', 'Metodę main drugiego programu', 'Tę samą usługę, której używa strona'], 'Dzięki temu reguły i dziennik działają tak samo.'),
    38: Q('A', 'Usługa ma metodę z ośmioma parametrami typu int. Jakie jest ryzyko?', ['Łatwo zamienić dwa miejscami, a kompilator milczy', 'Java pozwala tylko na siedem', 'Metoda będzie działać wolno', 'Baza odrzuci liczby'], 'Użyj rekordu PlaceOrder(userId, productId, quantity) albo osobnych typów dla numerów.'),
    39: Q('C', 'Ile zapytań wykona pętla: dla 30 pozycji products.find(id)?', ['1', '2', '30', '900'], 'Każde find() to osobna podróż. Pobierz wszystkie towary jednym zapytaniem z IN.'),
    40: Q('B', 'Koszyk ma 3 towary, a trzeciego brakuje. Pierwsze dwa już zabrano ze stanu. Co dalej?', ['Zostawić i wysłać dwa bez pytania', 'Cofnąć całą transakcję', 'Dopisać trzeci na minus', 'Usunąć towar z oferty'], 'Kroki muszą się udać razem. Częściową wysyłkę można dodać, ale jako świadomą regułę sklepu.'),
    41: Q('D', 'Dwa koszyki biorą te same towary w odwrotnej kolejności. Co grozi?', ['Ujemna cena', 'Zmiana kolejności zamówień', 'Podwójne naliczenie rabatu', 'Zakleszczenie: każdy czeka na wiersz drugiego'], 'Bierz towary zawsze w tej samej kolejności, np. po numerze. TreeMap w zadaniu 21 robi to samo.'),
    42: Q('A', 'Klient kliknął „Kupuję” dwa razy. Jak uniknąć dwóch zamówień?', ['Klucz prośby i UNIQUE w tabeli', 'Prośba, żeby klikał wolniej', 'Thread.sleep na początku metody', 'Usuwanie duplikatów raz w miesiącu'], 'Wyłączony przycisk pomaga, ale nie wystarczy: sieć też potrafi wysłać prośbę ponownie.'),
    43: Q('C', 'Metoda usługi oddaje boolean, a powody odmowy są cztery. Co poprawić?', ['Oddawać int od 1 do 4 bez opisu', 'Wypisywać powód w konsoli', 'Oddać typ, który niesie powód', 'Rzucać RuntimeException bez treści'], 'Np. sealed interface z Placed i Rejected(reason) albo enum z powodami.'),
    44: Q('B', 'Zaleta sealed interface dla wyniku?', ['Wynik jest zaszyfrowany', 'switch bez default nie skompiluje się, gdy zabraknie przypadku', 'Wynik może mieć tylko jeden typ', 'Obiekty zajmują mniej pamięci w bazie'], 'Gdy dodasz nowy wynik, kompilator wskaże miejsca do poprawy.'),
    45: Q('D', 'Wyjątek SQLException wychodzi z usługi do kontrolera. Co lepiej?', ['Oddać go klientowi w całości, razem z kodem i treścią zapytania', 'Złapać i nic nie robić', 'Zamienić na null', 'DAO zamienia go na własny wyjątek, a usługa na znaną odmowę, jeśli umie'], 'Kontroler nie powinien znać kodu 23505. „E-mail zajęty” już tak.'),
    46: Q('A', 'catch (Exception e) { return false; } w usłudze. Co ukryje?', ['Awarię bazy, która będzie wyglądać jak zwykła odmowa', 'Nic, to dobra praktyka', 'Tylko literówki w nazwach zmiennych', 'Wyłącznie brak pamięci'], 'Łap to, co umiesz obsłużyć. Resztę przepuść wyżej.'),
    47: Q('C', 'Rekrutacja: „czym różni się Service od DAO?”', ['Service jest interfejsem, a DAO klasą', 'DAO działa tylko w Springu', 'Service zna reguły i kroki zadania, a DAO zapisuje i czyta dane', 'Niczym, to dwie nazwy tej samej warstwy'], 'Dobry przykład: „składanie zamówienia” to usługa, „wstaw wiersz do orders” to DAO.'),
    48: Q('B', 'Co robi @Service w Springu?', ['Otwiera transakcję przy każdej metodzie', 'Mówi Springowi, żeby utworzył obiekt tej klasy i podawał go innym', 'Zamienia klasę na usługę systemu Windows', 'Zapisuje wyniki metod w pamięci'], 'Transakcję dodaje dopiero @Transactional. Samo @Service działa jak @Component z czytelniejszą nazwą.'),
    49: Q('D', 'Usługa w Springu ma pole private int lastUserId. Co może się stać?', ['Nic, każdy klient ma własną usługę', 'Spring wyczyści pole po metodzie', 'Kompilator zgłosi błąd', 'Klienci zobaczą nawzajem swoje dane'], 'Jeden obiekt usługi obsługuje wszystkie prośby naraz. Dane prośby trzymaj w parametrach i zmiennych metody.'),
    50: Q('A', 'Które pole usługi jest bezpieczne przy wielu wątkach?', ['private final OrderDao orders', 'private String currentUser', 'private int counter', 'private List<Order> cart'], 'Nie zmienia się i samo nie trzyma danych klienta. Pozostałe mieszają różne prośby.'),
    51: Q('C', 'Kiedy usługa może nazywać rzeczy językiem HTTP, np. oddać kod 409?', ['Zawsze, bo tak jest krócej', 'Gdy ma więcej niż 100 linii', 'Lepiej nie: kod HTTP wybiera kontroler', 'Tylko w nocy'], 'Zadanie nocne albo kolejka nie mają kodów HTTP, a używają tej samej usługi.'),
    52: Q('B', 'Zmiana progu darmowej dostawy ze 150 na 200 zł. Ile miejsc powinna dotknąć?', ['Każdą stronę, DAO i tabelę', 'Jedno: regułę w usłudze lub ustawieniach', 'Wszystkie testy bazy', 'Klasę Connection'], 'Jeśli liczba 150 jest w pięciu plikach, prędzej czy później któryś zostanie stary.'),
    53: Q('D', 'if (order.getStatus().equals("OPLACONE")) w wielu miejscach. Co lepiej?', ['Zapisać status jako liczbę 2', 'Porównywać przez ==', 'Dodać więcej ifów, po jednym na status', 'Enum i metoda canBecome w jednym miejscu'], 'Literówka w tekście nie da błędu kompilacji, a w enum już tak.'),
    54: Q('A', 'UPDATE … SET status = \'WYSLANE\' WHERE id = ? AND status = \'OPLACONE\'. Po co drugi warunek?', ['Żeby nie wysłać zamówienia anulowanego chwilę wcześniej', 'Żeby zapytanie było dłuższe', 'Bo WHERE wymaga dwóch warunków', 'Żeby znaleźć wszystkie opłacone zamówienia klienta'], 'To sprawdzenie i zmiana w jednym kroku. Zero wierszy oznacza, że ktoś był pierwszy.'),
    55: Q('C', 'Usługa liczy sumę w double. Co lepiej?', ['float, bo zajmuje mniej', 'String i dodawanie tekstów', 'BigDecimal albo grosze w int lub long', 'double, ale zaokrąglać na ekranie'], '0,1 + 0,2 w double to 0,30000000000000004. Przy pieniądzach takie różnice się zbierają.'),
    56: Q('B', 'Rabat 10%, a potem kod na 10 zł. Czy kolejność ma znaczenie?', ['Nie, dodawanie jest przemienne', 'Tak, 100 zł da 80 zł albo 81 zł', 'Tylko dla kwot poniżej złotówki', 'Nie, jeśli oba rabaty są w usłudze'], '100 × 0,9 − 10 = 80, a (100 − 10) × 0,9 = 81. Kolejność ustala sklep, a test jej pilnuje.'),
    57: Q('D', 'Usługa po udanym zapisie woła magazyn innej firmy przez sieć, w środku transakcji. Co jest źle?', ['Firma zobaczy całą tabelę zamówień', 'Transakcja zapisze się dwa razy', 'Nie wolno łączyć się z siecią z Javy', 'Połączenie i blokady czekają na cudzy serwer'], 'Zapisz zamówienie i zadanie „powiadom magazyn”, a wysyłkę zrób osobno.'),
    58: Q('A', 'Wzorzec outbox. Na czym polega?', ['Wiadomość do wysłania zapisujesz w tej samej transakcji, a wysyłasz potem', 'Wiadomości wysyłasz od razu i kasujesz zamówienie', 'Baza sama wysyła e-maile po każdym COMMIT, bez udziału programu w Javie', 'Każda usługa ma osobną skrzynkę e-mail'], 'Albo jest i zamówienie, i wiadomość, albo nie ma nic. Wiadomość może wyjść dwa razy, więc odbiorca musi to znieść.'),
    59: Q('C', 'Gdzie zacząć i zakończyć transakcję dla placeOrder?', ['W każdym DAO osobno', 'W konstruktorze usługi', 'Wokół całej metody usługi', 'W przeglądarce klienta'], 'Usługa wie, które kroki należą do siebie. To temat następnej lekcji.'),
    60: Q('B', 'Usługa przyjmuje Optional<Integer> discount jako parametr. Jak to uprościć?', ['Podawać null i sprawdzać w DAO', 'Dać dwie metody albo int z zerem jako „brak”', 'Podawać tekst "brak"', 'Zostawić, Optional jest najlepszy dla parametrów'], 'Optional dobrze opisuje wynik. W parametrach zmusza każdego wołającego do opakowywania.'),
    61: Q('D', 'Jak sprawdzić, że usługa nie zapisuje nic przy złej ilości?', ['Obejrzeć kod i uwierzyć', 'Zmierzyć czas metody', 'Zapytać innego programistę', 'Policzyć zamówienia przed i po wywołaniu'], 'Test ma sprawdzać skutek w danych, a nie tylko treść odmowy.'),
    62: Q('A', 'Które przypadki testu reguły „od 1 do 20” są najcenniejsze?', ['0, 1, 20 i 21', '5, 6, 7 i 8', '10 i jeszcze raz 10', 'Tylko 1000000'], 'Pomyłki siedzą na granicach: < zamiast <=. Wartości ze środka sprawdzają prawie to samo.'),
    63: Q('C', 'Usługa ma metodę isAdult(LocalDate birthDate). Czego jeszcze potrzebuje?', ['Hasła użytkownika', 'Połączenia z bazą', 'Dzisiejszej daty, najlepiej z zegara', 'Kodu kraju telefonu'], 'Bez niej metoda sama weźmie now() i nie sprawdzisz dnia 18. urodzin.'),
    64: Q('B', 'Klasa OrderServiceImpl i interfejs OrderService, jedna implementacja na zawsze. Czy interfejs jest konieczny?', ['Tak, Spring inaczej nie działa', 'Nie, dodaj go, gdy pojawi się powód', 'Tak, bez interfejsu nie ma transakcji', 'Nie, interfejsy są przestarzałe'], 'Drugi plik do każdej klasy to koszt. Powodem może być druga implementacja lub granica między modułami.'),
    65: Q('D', 'Usługa zwraca List z DAO, a kontroler dopisuje do niej element. Jak się chronić?', ['Zwracać null zamiast listy', 'Zabronić list w kontrolerze', 'Zmienić nazwę metody', 'Oddać List.copyOf(…)'], 'Szczególnie ważne, gdy usługa trzyma tę listę w pamięci na później.'),
    66: Q('A', 'Skąd wiadomo, że reguła trafiła do DAO przez pomyłkę?', ['W DAO widać if o rabatach, limitach lub statusach sklepu', 'DAO ma w środku PreparedStatement i kilka zapytań SELECT', 'DAO zamienia wiersz na obiekt', 'DAO oddaje Optional'], 'Warunek w WHERE bywa potrzebny, ale decyzję, jaki limit obowiązuje, podejmuje usługa.'),
    67: Q('C', 'take(id, quantity) ma sztuk >= ? w SQL. Czy to reguła sklepu w DAO?', ['Tak, trzeba przenieść SQL do usługi', 'Tak, warunek usuń i sprawdzaj w Javie', 'Nie w złym sensie: to bezpieczna zmiana, a decyzję o odmowie podejmuje usługa', 'Nie, bo DAO nie może mieć WHERE'], 'Sprawdzenie w Javie nie ochroni przed drugą osobą, więc warunek musi być w bazie.'),
    68: Q('B', 'Metoda place() ma 150 linii. Jak ją skrócić z zyskiem?', ['Usunąć puste linie i komentarze', 'Wydzielić kroki: check, save, notify', 'Zapisać wszystko w jednej linii', 'Przenieść połowę do klasy Product2'], 'Główna metoda ma się czytać jak lista kroków zadania.'),
    69: Q('D', 'Usługa płatności bywa niedostępna. Co powinno zrobić zamówienie?', ['Udawać, że zapłacono', 'Czekać bez końca, aż usługa płatności znowu odpowie', 'Zniknąć bez śladu', 'Zostać w stanie „czeka na płatność” z możliwością powtórki'], 'Jasny stan pośredni pozwala wrócić do zadania po awarii.'),
    70: Q('A', 'Powtarzasz wywołanie płatności po przekroczeniu czasu. O co zadbać?', ['O ten sam klucz prośby, żeby nie pobrać pieniędzy dwa razy', 'O nową kwotę przy każdej próbie', 'O usunięcie zamówienia przed powtórką', 'O krótszy numer zamówienia'], 'Brak odpowiedzi nie oznacza braku płatności: pierwsza próba mogła się udać.'),
    71: Q('C', 'Co jest zależnością usługi?', ['Każda zmienna lokalna w metodzie, także licznik pętli', 'Każdy klient sklepu', 'Obiekt, bez którego nie wykona zadania, np. DAO lub zegar', 'Każdy wiersz w tabeli'], 'Zależności podajesz w konstruktorze, a dane zadania w parametrach metody.'),
    72: Q('B', 'Usługa potrzebuje 14 zależności. Co to najczęściej znaczy?', ['Że jest bardzo dobrze zaprojektowana', 'Że robi zbyt wiele różnych rzeczy', 'Że brakuje jej jeszcze sześciu', 'Że trzeba użyć pól static'], 'Konstruktor pokazuje to wprost i jest to dobry sygnał do podziału.'),
    73: Q('D', 'Kontroler woła trzy metody usługi po kolei, żeby złożyć zamówienie. Jaka jest wada?', ['Kontroler może wołać tylko jedną metodę dziennie', 'Usługa nie może mieć trzech metod', 'Zapytania wykonają się w złym języku', 'Kolejność i całość pilnuje kontroler, więc łatwo o połowę zamówienia'], 'Jedno zadanie użytkownika to jedna metoda usługi.'),
    74: Q('A', 'Po co usłudze własny typ PlaceOrder zamiast obiektu z biblioteki HTTP?', ['Żeby dało się ją wołać z testu, kolejki i zadania nocnego', 'Żeby prośba była krótsza i szybciej szła przez sieć', 'Żeby HTTP działało szybciej', 'Żeby nie trzeba było sprawdzać danych'], 'Kontroler przepisuje dane z prośby. Usługa nie wie, że istnieje HTTP.'),
    75: Q('C', 'Czy usługa powinna znać HttpServletRequest?', ['Tak, bo ma w nim hasło', 'Tak, w każdej metodzie', 'Nie, dostaje zwykłe wartości', 'Nie, bo ta klasa nie istnieje'], 'Inaczej test musi udawać całą prośbę HTTP.'),
    76: Q('B', 'Klient usunięty, a jego zamówienia mają zostać. Gdzie ta decyzja?', ['W kolorze przycisku „usuń”', 'W usłudze, a klucz obcy w bazie jej pilnuje', 'W losowym DAO', 'Nigdzie, bo baza sama to zgadnie po nazwach'], 'Częste rozwiązanie: konto oznacz jako nieaktywne i usuń dane osobowe, a zamówienia zostaw.'),
    77: Q('D', 'Dziennik zdarzeń zapisano w tej samej transakcji, którą cofnięto. Co z wpisem?', ['Zostanie, bo dziennik jest ważny', 'Zostanie tylko w H2', 'Zapisze się dwa razy', 'Zniknie razem z resztą'], 'Wpis o nieudanej próbie zrób po rollback, w osobnej transakcji.'),
    78: Q('A', 'Raport sprzedaży z pięciu tabel. Usługa ma wołać pięć DAO i łączyć w Javie?', ['Raczej jedno zapytanie w ReportDao', 'Tak, zawsze jedna tabela na zapytanie', 'Tak, baza nie umie sumować', 'Nie, raport robi przeglądarka'], 'Baza łączy i sumuje szybciej. DAO nie musi odpowiadać dokładnie jednej tabeli.'),
    79: Q('C', 'Kod sprawdza: if (user.isAdmin()) w dziesięciu metodach. Co lepiej?', ['Usunąć sprawdzenia, bo się powtarzają', 'Sprawdzać tylko w przeglądarce, przy przycisku', 'Jedna nazwana reguła, np. canRefund(user, order)', 'Dodać jedenaste miejsce'], 'Gdy zwroty dostanie też kierownik, zmienisz jedną metodę.'),
    80: Q('B', 'Usługa po sukcesie oddaje void. Co utrudnia kontrolerowi?', ['Kompilację', 'Pokazanie numeru nowego zamówienia', 'Połączenie z bazą', 'Zamknięcie okna'], 'Oddaj to, co powstało, np. numer i sumę. Kontroler nie musi wtedy pytać drugi raz.'),
    81: Q('D', 'placeOrder oddaje numer -1 dla odmowy. Co jest nie tak?', ['-1 zajmuje więcej miejsca niż 1', 'Java nie pozwala oddać -1', 'Numer powinien być tekstem', 'Wołający może zapomnieć i zapisać -1 jako prawdziwy numer'], 'Typ wyniku powinien wymuszać obsługę odmowy.'),
    82: Q('A', 'Usługa działa w konsoli, a potem w Springu. Co trzeba w niej zmienić, jeśli jest dobrze napisana?', ['Zwykle tylko dodać @Service', 'Przepisać reguły od nowa', 'Zamienić DAO na kontroler', 'Usunąć konstruktor'], 'Konstruktor z zależnościami Spring wypełni sam.'),
    83: Q('C', 'Zamówienie ma mieć najwyżej 5 otwartych na klienta. SELECT COUNT, potem INSERT. Co przy dwóch prośbach naraz?', ['Baza zawsze odrzuci drugą prośbę', 'Obie zostaną odrzucone', 'Obie mogą zobaczyć 4 i powstanie 6', 'COUNT poczeka na INSERT sam z siebie'], 'Zablokuj wiersz klienta przez SELECT … FOR UPDATE albo trzymaj licznik zmieniany warunkowym UPDATE.'),
    84: Q('B', 'Kiedy reguła może zostać tylko w usłudze, bez ograniczenia w bazie?', ['Nigdy, każda musi być w bazie', 'Gdy często się zmienia i nie psuje spójności danych, np. rabat świąteczny', 'Zawsze, baza ma być pusta', 'Gdy dotyczy pieniędzy'], 'To, co musi być prawdą zawsze (unikalność, stan ≥ 0), dodaj też w bazie.'),
    85: Q('D', 'Nowa osoba w zespole pyta: „co dokładnie dzieje się przy zakupie?”. Gdzie zajrzy?', ['Do wszystkich DAO po kolei', 'Do logów z zeszłego roku', 'Do pliku pom.xml', 'Do jednej metody usługi'], 'Czytelna lista kroków to jedna z głównych korzyści tej warstwy.'),
    86: Q('A', 'Usługa liczy coś ciężkiego w Javie między dwoma zapisami w transakcji. Co poprawić?', ['Policzyć przed transakcją', 'Policzyć dwa razy', 'Wydłużyć limit transakcji do godziny', 'Przenieść liczenie do konstruktora'], 'Transakcja powinna trwać krótko. Uważaj tylko, czy dane do liczenia nie zdążą się zmienić.'),
    87: Q('C', 'Czy usługa może rzucić IllegalArgumentException dla ilości -5?', ['Nie, wyjątki są zakazane w usługach', 'Tak, i musi zakończyć program', 'Tak, gdy to błąd programisty; dla danych od klienta lepszy opisany wynik', 'Nie, w takiej sytuacji zawsze trzeba oddać null i zapisać log'], 'Zadaj pytanie: czy klient może to spowodować zwykłym formularzem?'),
    88: Q('B', 'Dwie usługi mają tę samą metodę liczenia dostawy. Co zrobić?', ['Skopiować też do trzeciej', 'Wydzielić DeliveryPrice i używać jej w obu', 'Przenieść ją do Connection', 'Zostawić, powtórki są bezpieczniejsze'], 'Mała klasa bez bazy jest też najłatwiejsza do testowania.'),
    89: Q('D', 'Usługa oddaje „Błąd 23505”. Komu to pomoże?', ['Klientowi sklepu', 'Tłumaczowi strony', 'Księgowej', 'Najwyżej programiście w logu'], 'Na zewnątrz oddaj „e-mail jest już zajęty”, a kod zapisz w logu.'),
    90: Q('A', 'Zadanie: „przyjmij zwrot”. Które kroki należą do usługi?', ['Sprawdź termin, zmień status, dodaj sztuki, zapisz zwrot pieniędzy', 'Tylko UPDATE jednej kolumny, a resztą zajmie się baza danych', 'Wyświetl formularz i kolory', 'Otwórz przeglądarkę klienta'], 'Cały ciąg kroków to jedna metoda i jedna transakcja. Sam przelew wyślij po zatwierdzeniu.'),
    91: Q('C', 'Co jest dobrym rozmiarem jednej metody publicznej w usłudze?', ['Jeden SELECT', 'Cała aplikacja', 'Jedno zadanie użytkownika', 'Dokładnie 20 linii'], 'Pomaga pytanie: jak nazwie to klient sklepu? „Złóż zamówienie”, „anuluj”, „zmień adres”.'),
    92: Q('B', 'Usługa ma pole Connection utworzone przy starcie serwera. Co się stanie z wieloma klientami?', ['Każdy dostanie własną kopię', 'Będą dzielić jedną transakcję', 'Połączeń automatycznie przybędzie', 'Nic, usługa jest bezstanowa'], 'Na serwerze usługa powinna mieć DataSource lub DAO, które biorą połączenie na czas zadania.'),
    93: Q('D', 'W zadaniach tej lekcji DAO dostają gotowe Connection. Po co?', ['Żeby pokazać, że pula jest zbędna', 'Bo DAO nie umie używać DataSource', 'Żeby było więcej parametrów', 'Żeby wszystkie kroki działały na jednym połączeniu'], 'Dzięki temu usługa może później objąć je jedną transakcją.'),
    94: Q('A', 'Zmieniasz bazę z PostgreSQL na inną. Co powinno zostać bez zmian?', ['Usługi i reguły', 'DAO i cały SQL', 'Adres bazy', 'Sterownik'], 'Jeśli trzeba zmieniać usługi, to znaczy, że przeciekł do nich SQL lub kody błędów bazy.'),
    95: Q('C', 'Usługa sprawdza regułę, ale skrypt administratora pisze prosto do bazy. Jak chronić dane?', ['Prosić administratora o ostrożność', 'Ukryć nazwę tabeli', 'Dodać ograniczenia w bazie', 'Sprawdzać dane raz w roku'], 'Usługa pilnuje tylko tych, którzy przez nią przechodzą.'),
    96: Q('B', 'Co sprawdzić najpierw: czy klient istnieje, czy ilość jest dodatnia?', ['Klienta, bo jest ważniejszy', 'Ilość, bo nie wymaga zapytania', 'Obojętnie, oba trwają tyle samo', 'Żadnego, baza to zrobi'], 'Tanie sprawdzenie odsiewa złe prośby bez obciążania bazy.'),
    97: Q('D', 'Usługa ma metodę test() wołaną tylko z testów. Czy to dobrze?', ['Tak, każda usługa powinna ją mieć', 'Tak, bo testy są wtedy krótsze i działają szybciej', 'Nie, bo nazwa jest za krótka', 'Nie, testuj zwykłe metody, a sprawdzenia trzymaj w testach'], 'Kod tylko dla testów na produkcji to zbędne ryzyko.'),
    98: Q('A', 'Dodajesz powiadomienie SMS. Jak nie rozdmuchać OrderService?', ['Osobna klasa Notifier podana w konstruktorze', 'Kod SMS wklejony do place()', 'SMS wysyłany z OrderDao', 'Druga kopia OrderService z SMS-em'], 'Usługa mówi „powiadom”, a nie wie, czy to SMS, czy e-mail.'),
    99: Q('C', 'Która kolejność jest poprawna przy zamówieniu?', ['E-mail, zapis, sprawdzenie', 'Zapis, e-mail, reguły, stan', 'Reguły, zabranie towaru, zamówienie z pozycjami, commit, e-mail', 'Commit, reguły, zapis'], 'To, czego nie da się cofnąć, zostaje na sam koniec.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Usługa to DAO z większą liczbą zapytań SQL i komunikatów', 'Usługa zna reguły i kroki, DAO zna SQL, a kontroler rozmawia z użytkownikiem', 'Kontroler powinien wołać wszystkie DAO po kolei', 'Reguły najlepiej trzymać w przeglądarce klienta'], 'Dzięki temu regułę zmieniasz w jednym miejscu, a testujesz ją bez strony i często bez bazy.'),
  },
  grafiki: [
    { plik: 'q-kto', pytania: [1, 13, 47, 66], svg: ['tabele', { title: 'Gdzie wpisać ten kod?',
      alt: 'Odczyt numeru z adresu należy do kontrolera, limit dwudziestu sztuk do usługi, SELECT do DAO, a UNIQUE do bazy.',
      tables: [{ name: 'fragment programu', cols: ['kod', 'warstwa'], rows: [['numer z adresu, kod 409', 'kontroler'], ['najwyżej 20 sztuk, kolejność kroków', 'usługa'], ['SELECT, zamiana wiersza na obiekt', 'DAO'], ['UNIQUE, CHECK, klucz obcy', 'baza']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'net', '3,1': 'host' } }], note: 'Zapytaj: kto powinien o tym wiedzieć?' }] },
    { plik: 'q-kolejnosc', pytania: [16, 21, 96, 99], svg: ['przeplyw', { title: 'Od taniego do nieodwracalnego',
      alt: 'Najpierw sprawdzenia bez bazy, potem zapytania, potem zapis i commit, a na końcu e-mail, którego nie da się cofnąć.',
      steps: [{ code: 'bez bazy', lines: ['ilość od 1', 'do 20'], tone: 'ok' }, { code: 'zapytania', lines: ['klient, towar'], tone: 'net' }, { code: 'zapis', lines: ['stan, zamówienie,', 'commit'], tone: 'net' }, { code: 'e-mail', lines: ['nie da się', 'go cofnąć'], tone: 'host' }], note: 'Błąd na wcześniejszym kroku nic nie kosztuje.' }] },
    { plik: 'q-dwarazy', pytania: [10, 42, 70], svg: ['tabele', { title: 'Podwójne kliknięcie',
      alt: 'Bez klucza prośby powstają dwa zamówienia. Z kluczem i UNIQUE druga próba dostaje numer pierwszego zamówienia.',
      tables: [{ name: 'prośba z kluczem abc', cols: ['próba', 'bez klucza', 'klucz + UNIQUE'], rows: [['pierwsza', 'zamówienie 1', 'zamówienie 1'], ['druga', 'zamówienie 2!', '23505, więc oddaj 1']], cell: { '1,1': 'no', '0,2': 'ok', '1,2': 'ok' } }], note: 'Klucz tworzy przeglądarka przed pierwszym wysłaniem.' }] },
    { plik: 'q-pole', pytania: [49, 50, 92], svg: ['tabele', { title: 'Jedna usługa, dwoje klientów naraz',
      alt: 'Pole currentUser zostaje nadpisane przez Olka i Anna widzi jego zamówienia. Parametr metody jest osobny dla każdej prośby.',
      tables: [{ name: 'OrderService istnieje raz', cols: ['chwila', 'pole currentUser', 'parametr userId'], rows: [['Anna zaczyna', 'Anna', 'Anna'], ['Olek zaczyna', 'Olek', 'Olek, osobno'], ['Anna czyta listę', 'zamówienia Olka!', 'zamówienia Anny']], cell: { '1,1': 'host', '2,1': 'no', '2,2': 'ok' } }], note: 'W polach trzymaj tylko zależności.' }] },
    { plik: 'q-rabat', pytania: [6, 56], svg: ['tabele', { title: '100 zł, rabat 10% i kod na 10 zł',
      alt: 'Najpierw procent, potem kod daje 80 złotych. Najpierw kod, potem procent daje 81 złotych.',
      tables: [{ name: 'kolejność', cols: ['najpierw', 'potem', 'do zapłaty'], rows: [['−10% → 90 zł', '−10 zł', '80 zł'], ['−10 zł → 90 zł', '−10% (9 zł)', '81 zł']], cell: { '0,2': 'ok', '1,2': 'host' } }], note: 'Kolejność ustala sklep, a test jej pilnuje.' }] },
  ],
};
