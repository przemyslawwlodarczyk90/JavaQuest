// 09/19 DTO: osobny ksztalt danych na wejsciu i wyjsciu, wyciek pol, brak a null, bledy formularza, wersje odpowiedzi
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const BD = ['java.math.BigDecimal'];
const PROD = `record Product(long id, String name, int price, int cost, String note) { // cost i note są tylko dla sklepu
}

record ProductResponse(long id, String name, int price) {
    static ProductResponse from(Product product) {
        return new ProductResponse(product.id(), product.name(), product.price());
    }
}

`;
const USER = `record CreateUserRequest(String email, String name, String password) {
    @Override
    public String toString() { // hasło nie trafi do logu
        return "CreateUserRequest[email=" + email + ", name=" + name + ", password=***]";
    }
}

record User(long id, String email, String name, String passwordHash) {
}

record UserResponse(long id, String email, String displayName) {
    static UserResponse from(User user) {
        return new UserResponse(user.id(), user.email(), user.name());
    }
}

`;
const HASH = `static String hash(String password, byte[] salt) throws GeneralSecurityException { // powolny skrót, odporny na zgadywanie
    PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 210_000, 256);
    byte[] key = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA512").generateSecret(spec).getEncoded();
    return HexFormat.of().formatHex(salt) + ":" + HexFormat.of().formatHex(key);
}

static byte[] newSalt() {
    byte[] salt = new byte[16];
    new SecureRandom().nextBytes(salt);
    return salt;
}

`;
const HI = ['java.security.GeneralSecurityException', 'java.security.SecureRandom', 'java.util.HexFormat', 'javax.crypto.SecretKeyFactory', 'javax.crypto.spec.PBEKeySpec'];
const JSON_ = `static String json(Record value) throws ReflectiveOperationException { // mała zabawka, w pracy użyj Jacksona
    List<String> parts = new ArrayList<>();
    for (RecordComponent part : value.getClass().getRecordComponents()) {
        part.getAccessor().setAccessible(true);
        Object field = part.getAccessor().invoke(value);
        parts.add("\\"" + part.getName() + "\\":" + (field instanceof String ? "\\"" + field + "\\"" : field));
    }
    return "{" + String.join(",", parts) + "}";
}

`;
const JI = ['java.lang.reflect.RecordComponent'];
const VALID = `record CreateProductRequest(String name, Integer price) {
}

static Map<String, String> validate(CreateProductRequest request) {
    Map<String, String> errors = new LinkedHashMap<>();
    if (request.name() == null || request.name().isBlank()) errors.put("name", "Podaj nazwę");
    else if (request.name().length() > 50) errors.put("name", "Najwyżej 50 znaków");
    if (request.price() == null) errors.put("price", "Podaj cenę");
    else if (request.price() <= 0) errors.put("price", "Cena musi być większa od zera");
    return errors;
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient prosi o swój profil, a dostaje w odpowiedzi także skrót hasła. Tak kończy się wysyłanie obiektu z bazy prosto w świat. W tej lekcji zrobisz osobne, małe obiekty na to, co przychodzi, i na to, co wychodzi.' },
    { naglowek: 'Czym jest DTO (Data Transfer Object)', nowyNaglowek: 'Na czym polega DTO', tekst: 'DTO to prosty obiekt do przewiezienia danych. Ma pola i nic nie decyduje.\n\n- Żądanie: to, co przysłał klient, np. `CreateUserRequest`.\n- Odpowiedź: to, co wolno mu zobaczyć, np. `UserResponse`.\n\nW Javie najlepiej zapisać je jako `record`.' },
    { naglowek: 'DTO jako koperta przystosowana do konkretnej przesyłki', nowyNaglowek: 'Karta na drzwiach gabinetu', tekst: 'Lekarz ma w szafie pełną kartotekę pacjenta. Na drzwiach wisi tylko kartka: „10:30, pokój 4”. Nikt nie wynosi na korytarz całej kartoteki z zaklejonymi fragmentami. Pisze się nową, krótką kartkę. Kartka to DTO, a kartoteka to obiekt z bazy.' },
    { naglowek: 'Przepływ: request, encja, response', nowyNaglowek: 'Trzy obiekty, trzy zestawy pól', tekst: 'Porównaj, które pole gdzie występuje:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Co jest w którym obiekcie?',
      alt: 'Hasło jest tylko w żądaniu, skrót hasła tylko w obiekcie User, a w odpowiedzi nie ma ani jednego, ani drugiego.',
      tables: [{ name: 'rejestracja użytkownika', cols: ['pole', 'CreateUserRequest', 'User', 'UserResponse'], rows: [['id', '–', '7', '7'], ['email', 'a@x.pl', 'a@x.pl', 'a@x.pl'], ['password', 'Kot123!', '–', '–'], ['passwordHash', '–', '9f3c…', '–']], cell: { '2,1': 'host', '3,2': 'host', '2,3': 'ok', '3,3': 'ok' } }], note: 'Czego nie ma w klasie odpowiedzi, tego nie da się przez pomyłkę wysłać.' }] } },
    { naglowek: 'Pełny przepływ: request → entity → response', nowyNaglowek: 'Praktyka: od żądania do odpowiedzi', tekst: 'Każdy krok zamienia jeden obiekt w następny:', kod: `record CreateUserRequest(String email, String name, String password) { }
record User(long id, String email, String name, String passwordHash) { }
record UserResponse(long id, String email, String displayName) { }

UserResponse register(CreateUserRequest request) {
    User user = users.save(request.email(), request.name(), hash(request.password()));
    return new UserResponse(user.id(), user.email(), user.name()); // bez skrótu hasła
}` },
    { naglowek: 'Niemutowalne DTO i wiele wariantów dla jednej encji', nowyNaglowek: 'Praktyka: wszystkie błędy naraz', tekst: 'Człowiek chce poprawić formularz za jednym razem. Zbierz błędy do mapy pole → komunikat:', kod: `static Map<String, String> validate(CreateProductRequest request) {
    Map<String, String> errors = new LinkedHashMap<>();
    if (request.name() == null || request.name().isBlank()) errors.put("name", "Podaj nazwę");
    if (request.price() == null) errors.put("price", "Podaj cenę");
    else if (request.price() <= 0) errors.put("price", "Cena musi być większa od zera");
    return errors; // pusta mapa: wszystko w porządku
}` },
    { naglowek: 'Jak DTO wpisuje się w cały przepływ żądania', nowyNaglowek: 'Droga jednego żądania', tekst: 'Na brzegach są DTO, a w środku obiekty z zasadami:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Dodanie produktu',
      alt: 'JSON zamienia się w żądanie, żądanie jest sprawdzane, powstaje produkt, zapisuje się w bazie, a na zewnątrz wraca odpowiedź bez pól wewnętrznych.',
      steps: [{ code: 'JSON', lines: ['od klienta'], tone: 'net' }, { code: 'Request', lines: ['sprawdź pola', '400 przy błędzie'], tone: 'host' }, { code: 'Product', lines: ['zasady', 'i zapis do bazy'], tone: 'net' }, { code: 'Response', lines: ['tylko pola', 'dla klienta'], tone: 'ok' }], note: 'Zmiana tabeli nie zmienia odpowiedzi, dopóki sam jej nie zmienisz.' }] } },
    { naglowek: 'Partial update i łączenie wielu encji w jednym DTO', nowyNaglowek: 'Zmiana tylko jednego pola', tekst: 'Klient przysyła samą nową cenę. Umowa: `null` znaczy „nie ruszaj”. Kłopot zaczyna się, gdy ktoś chce opis skasować. Wtedy potrzebujesz trzech stanów: brak pola, pole z `null` i pole z wartością.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kontrolery Spring: `@RequestBody` i to, co zwraca metoda.\n- Klient cudzego API: ich JSON w Twoim małym rekordzie.\n- Wiadomości w kolejce.\n- Lista na stronie złożona z kilku tabel.' },
    { naglowek: 'Pułapka: zwracanie surowej encji z API', nowyNaglowek: 'Pułapki', tekst: '- Nowe pole w obiekcie z bazy samo pojawi się w API.\n- Pole `role` w żądaniu: ktoś wpisze sobie `ADMIN`.\n- Hasło w `toString()` rekordu trafia do logów.\n- Zmiana nazwy pola w odpowiedzi psuje czyjąś aplikację.\n- Kopiowanie wszystkich pól „automatem” kopiuje też tajne.' },
    { naglowek: 'Zwrócenie encji domenowej wprost z endpointu', nowyNaglowek: 'Źle: obiekt z bazy prosto do klienta', tekst: 'Dziś działa, a jutro ktoś doda pole i ono też wyjdzie:', kod: `@GetMapping("/users/{id}")
User get(@PathVariable long id) {
    return users.findById(id);     // w JSON jest też passwordHash
}

@PostMapping("/users")
User create(@RequestBody User user) { // klient może przysłać "role": "ADMIN"
    return users.save(user);
}` },
    { naglowek: 'Poprawka: mapowanie na dedykowane DTO wyjściowe', nowyNaglowek: 'Dobrze: osobne wejście i wyjście', tekst: 'Klient wysyła i widzi tylko to, co jest w tych dwóch rekordach:', kod: `record CreateUserRequest(String email, String name, String password) { } // nie ma role ani id
record UserResponse(long id, String email, String displayName) { }       // nie ma skrótu hasła

@PostMapping("/users")
UserResponse create(@Valid @RequestBody CreateUserRequest request) {
    User user = service.register(request);   // rolę ustala serwer
    return UserResponse.from(user);
}` },
    { naglowek: 'Kiedy osobne DTO, kiedy jeden wariant wystarczy', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Dane przychodzą lub wychodzą na zewnątrz: osobne DTO.\n- Lista i szczegóły: dwie odpowiedzi, krótka i pełna.\n- Klient i administrator: dwie odpowiedzi.\n- Mały program bez API: DTO może być zbędne.\n- Te same pola w trzech miejscach „na wszelki wypadek”: przesada.' },
    { naglowek: 'Podsumowanie', tekst: 'DTO przewozi dane i niczego nie decyduje. Żądanie ma tylko to, co klient może ustawić, a odpowiedź tylko to, co może zobaczyć. Błędy formularza zbieraj wszystkie naraz. Nie wypuszczaj na zewnątrz obiektu z bazy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób żądanie dodania produktu jako rekord i wypisz jego pola.', hint: 'Klient nie podaje numeru, nada go baza.', solution: A(`record CreateProductRequest(String name, BigDecimal price, String note) { // nie ma id
}

`, `CreateProductRequest request = new CreateProductRequest("kubek", new BigDecimal("19.90"), "z hurtowni A");
System.out.println(request);
System.out.println(request.name() + " za " + request.price());`, 'Exception', BD) },
    2: { prompt: 'Zrób odpowiedź bez uwag wewnętrznych i utwórz ją z produktu.', hint: 'Metoda statyczna from(product).', solution: A(PROD, `Product product = new Product(1, "kubek", 20, 8, "dostawca spóźnia się");
System.out.println(ProductResponse.from(product)); // bez kosztu i uwag`) },
    3: { prompt: 'Zamień listę produktów na listę odpowiedzi.', hint: 'stream().map(ProductResponse::from).toList().', solution: A(PROD, `List<Product> products = List.of(new Product(1, "kubek", 20, 8, ""), new Product(2, "talerz", 25, 11, ""));
List<ProductResponse> responses = products.stream().map(ProductResponse::from).toList();
responses.forEach(System.out::println);`) },
    4: { prompt: 'Pokaż wyciek: zamień na JSON obiekt z bazy, a potem odpowiedź.', hint: 'Prosta metoda json(Record) z refleksją.', solution: A(PROD + JSON_, `Product product = new Product(1, "kubek", 20, 8, "marża 60%");
System.out.println("źle:    " + json(product)); // klient widzi koszt i marżę
System.out.println("dobrze: " + json(ProductResponse.from(product)));`, 'Exception', JI) },
    5: { prompt: 'Przyjmij hasło w żądaniu, a w obiekcie zapisz tylko jego skrót z solą.', hint: 'PBKDF2WithHmacSHA512 jest w JDK. Zwykłe SHA-256 jest za szybkie.', solution: A(USER + HASH, `CreateUserRequest request = new CreateUserRequest("a@x.pl", "Anna", "Kot123!");
User user = new User(7, request.email(), request.name(), hash(request.password(), newSalt()));
System.out.println("skrót zawiera hasło: " + user.passwordHash().contains("Kot123!")); // false
byte[] salt = HexFormat.of().parseHex(user.passwordHash().split(":")[0]);
System.out.println("dobre hasło: " + user.passwordHash().equals(hash("Kot123!", salt))); // true
System.out.println("złe hasło:   " + user.passwordHash().equals(hash("kot123!", salt))); // false
// w Springu gotowe: BCryptPasswordEncoder; do porównań w pracy MessageDigest.isEqual`, 'Exception', HI) },
    6: { prompt: 'Sprawdź żądanie i zatrzymaj się na pierwszym błędzie. Zobacz, czemu to męczy użytkownika.', hint: 'Dwa błędy, a widać jeden.', solution: A(`record CreateProductRequest(String name, int price) {
}

static void validate(CreateProductRequest request) {
    if (request.name().isBlank()) throw new IllegalArgumentException("Podaj nazwę");
    if (request.price() <= 0) throw new IllegalArgumentException("Cena musi być dodatnia");
}

`, `for (CreateProductRequest attempt : List.of(new CreateProductRequest("", 0), new CreateProductRequest("kubek", 0), new CreateProductRequest("kubek", 20))) {
    try {
        validate(attempt);
        System.out.println("przyjęte");
    } catch (IllegalArgumentException e) {
        System.out.println("popraw i wyślij jeszcze raz: " + e.getMessage());
    }
} // trzy wysłania zamiast dwóch`) },
    7: { prompt: 'Wypisz po kolei żądanie, obiekt i odpowiedź dla jednej rejestracji.', hint: 'Zwróć uwagę, gdzie znika hasło i gdzie pojawia się numer.', solution: A(USER, `CreateUserRequest request = new CreateUserRequest("a@x.pl", "Anna", "Kot123!");
User user = new User(7, request.email(), request.name(), "9f3c...");
UserResponse response = UserResponse.from(user);
System.out.println("1. " + request);
System.out.println("2. " + user);
System.out.println("3. " + response);`) },
    8: { prompt: 'Zrób krótką odpowiedź dla listy i pełną dla szczegółów. Porównaj ich długość.', hint: 'Lista 100 produktów nie potrzebuje opisów.', solution: A(`record Product(int id, String name, int price, String description) {
}

record ProductListItem(int id, String name) {
}

record ProductDetails(int id, String name, int price, String description) {
}

`, `Product product = new Product(1, "kubek", 20, "Kubek z kamionki. ".repeat(50));
int list = new ProductListItem(product.id(), product.name()).toString().length();
int details = new ProductDetails(product.id(), product.name(), product.price(), product.description()).toString().length();
System.out.println("lista 100 sztuk: ok. " + list * 100 / 1000 + " tys. znaków zamiast " + details * 100 / 1000 + " tys."); // 3 zamiast 95`) },
    9: { prompt: 'Zrób dwie odpowiedzi dla tego samego produktu: dla klienta i dla administratora.', hint: 'Dwa rekordy, a nie jeden z pustymi polami.', solution: A(`record Product(int id, String name, int price, int cost) {
}

record CustomerProduct(int id, String name, int price) {
}

record AdminProduct(int id, String name, int price, int cost, int margin) {
}

static Record view(Product p, boolean admin) {
    return admin ? new AdminProduct(p.id(), p.name(), p.price(), p.cost(), p.price() - p.cost()) : new CustomerProduct(p.id(), p.name(), p.price());
}

`, `Product product = new Product(1, "kubek", 20, 8);
System.out.println(view(product, false));
System.out.println(view(product, true)); // z marżą 12`) },
    10: { prompt: 'Sprawdź, że rekordu nie da się zmienić, i zrób metodę oddającą zmienioną kopię.', hint: 'withPrice(nowa) tworzy nowy rekord.', solution: A(`record ProductResponse(int id, String name, int price) {
    ProductResponse withPrice(int other) {
        return new ProductResponse(id, name, other);
    }
}

`, `ProductResponse first = new ProductResponse(1, "kubek", 20);
ProductResponse cheaper = first.withPrice(15);
System.out.println(first + " i " + cheaper);
System.out.println("metody set: " + Arrays.stream(ProductResponse.class.getDeclaredMethods()).filter(m -> m.getName().startsWith("set")).count()); // 0`, 'Exception', ['java.util.Arrays']) },
    11: { prompt: 'Zrób całą drogę z bazą: żądanie, INSERT, odczyt i odpowiedź.', hint: 'Numer weź z getGeneratedKeys().', solution: M('CREATE TABLE produkty (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nazwa VARCHAR(20), cena INT, koszt INT DEFAULT 5);', `record Request(String name, int price) {
}
record Response(int id, String name, int price) {
}
Request request = new Request("kubek", 20);
int id;
try (PreparedStatement insert = connection.prepareStatement("INSERT INTO produkty (nazwa, cena) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
    insert.setString(1, request.name());
    insert.setInt(2, request.price());
    insert.executeUpdate();
    try (ResultSet keys = insert.getGeneratedKeys()) {
        keys.next();
        id = keys.getInt(1);
    }
}
try (PreparedStatement select = connection.prepareStatement("SELECT id, nazwa, cena FROM produkty WHERE id = ?")) { // koszt zostaje w bazie
    select.setInt(1, id);
    try (ResultSet row = select.executeQuery()) {
        row.next();
        System.out.println(new Response(row.getInt("id"), row.getString("nazwa"), row.getInt("cena")));
    }
}`) },
    12: { prompt: 'Pokaż atak przez jedną wspólną klasę: klient sam ustawia sobie rolę. Napraw to osobnym żądaniem.', hint: 'Pole, którego nie ma w żądaniu, nie ma jak wejść.', solution: A(`static class User { // jedna klasa do wszystkiego
    public String name;
    public String role = "USER";
}

record CreateUserRequest(String name) {
}

static void fill(Object target, Map<String, String> json) throws ReflectiveOperationException { // tak działa automat do JSON
    for (Map.Entry<String, String> entry : json.entrySet()) target.getClass().getField(entry.getKey()).set(target, entry.getValue());
}

`, `Map<String, String> json = Map.of("name", "Spryciarz", "role", "ADMIN");
User hacked = new User();
fill(hacked, json);
System.out.println("źle: " + hacked.name + " ma rolę " + hacked.role); // ADMIN
CreateUserRequest request = new CreateUserRequest(json.get("name"));
User safe = new User();
safe.name = request.name(); // rolę ustala serwer
System.out.println("dobrze: " + safe.name + " ma rolę " + safe.role);`) },
    13: { prompt: 'Zmień tylko te pola, które klient przysłał. null znaczy „bez zmian”.', hint: 'pole != null ? pole : stare.', solution: A(`record Product(int id, String name, int price) {
    Product apply(UpdateProductRequest change) {
        return new Product(id, change.name() != null ? change.name() : name, change.price() != null ? change.price() : price);
    }
}

record UpdateProductRequest(String name, Integer price) { // Integer, bo int nie umie być pusty
}

`, `Product product = new Product(1, "kubek", 20);
System.out.println(product.apply(new UpdateProductRequest(null, 15)));      // sama cena
System.out.println(product.apply(new UpdateProductRequest("kubek XL", null))); // sama nazwa
System.out.println(product.apply(new UpdateProductRequest(null, null)).equals(product)); // true`) },
    14: { prompt: 'Złóż w jednej odpowiedzi zamówienie i nazwę klienta, a klientów pobierz raz do mapy.', hint: 'Mapa numer klienta na nazwę.', solution: A(`record Order(int id, int customerId, int total) {
}

record Customer(int id, String name) {
}

record OrderSummary(int id, String customer, int total) {
}

`, `List<Order> orders = List.of(new Order(1, 7, 100), new Order(2, 8, 50), new Order(3, 7, 30));
Map<Integer, String> names = List.of(new Customer(7, "Anna"), new Customer(8, "Olek")).stream().collect(Collectors.toMap(Customer::id, Customer::name));
orders.stream().map(o -> new OrderSummary(o.id(), names.getOrDefault(o.customerId(), "usunięty klient"), o.total())).forEach(System.out::println);`, 'Exception', ['java.util.stream.Collectors']) },
    15: { prompt: 'Zbierz zamiany w jednej klasie pomocniczej i sprawdź obie strony.', hint: 'toProduct(request, id) i toResponse(product).', solution: A(`record CreateProductRequest(String name, int price) {
}

` + PROD + `static final class ProductMapper {
    private ProductMapper() {
    }

    static Product toProduct(CreateProductRequest request, long id, int cost) {
        return new Product(id, request.name().strip(), request.price(), cost, "");
    }

    static ProductResponse toResponse(Product product) {
        return ProductResponse.from(product);
    }
}

`, `Product product = ProductMapper.toProduct(new CreateProductRequest(" kubek ", 20), 1, 8);
System.out.println(product);
System.out.println(ProductMapper.toResponse(product));`) },
    16: { prompt: 'Zbierz wszystkie błędy formularza naraz, z nazwą pola.', hint: 'LinkedHashMap pole na komunikat.', solution: A(VALID, `for (CreateProductRequest request : List.of(new CreateProductRequest(" ", -5), new CreateProductRequest("x".repeat(51), null), new CreateProductRequest("kubek", 20))) {
    System.out.println(validate(request)); // pusta mapa: można zapisywać
}`) },
    17: { prompt: 'Przyjmij dwa sposoby rejestracji: hasłem albo kontem Google. Każdy ma inne pola.', hint: 'sealed interface i switch po typie.', solution: A(`sealed interface RegisterRequest {
}

record ByPassword(String email, String password) implements RegisterRequest {
}

record ByGoogle(String email, String token) implements RegisterRequest {
}

static String handle(RegisterRequest request) {
    return switch (request) { // bez default: nowy sposób wymusi poprawkę
        case ByPassword p -> p.email() + ": liczę skrót hasła";
        case ByGoogle g -> g.email() + ": sprawdzam token w Google";
    };
}

`, `System.out.println(handle(new ByPassword("a@x.pl", "Kot123!")));
System.out.println(handle(new ByGoogle("o@x.pl", "eyJ...")));`) },
    18: { prompt: 'W odpowiedzi nazwij pole inaczej niż w obiekcie. Zmień potem nazwę w obiekcie bez zmiany JSON.', hint: 'Tłumaczenie jest w jednej metodzie.', solution: A(`record UserOld(int id, String firstName) {
}

record UserNew(int id, String givenName) { // zmieniona nazwa w środku programu
}

record UserResponse(int id, String name) {
}

` + JSON_, `UserOld before = new UserOld(1, "Anna");
UserNew after = new UserNew(1, "Anna");
String first = json(new UserResponse(before.id(), before.firstName()));
String second = json(new UserResponse(after.id(), after.givenName()));
System.out.println(first + " bez zmian: " + first.equals(second)); // true`, 'Exception', JI) },
    19: { prompt: 'Zbuduj odpowiedź z zagnieżdżoną listą pozycji i policzoną sumą.', hint: 'Pozycja ma własny mały rekord.', solution: A(`record Item(String name, int quantity, int price, int cost) {
}

record ItemResponse(String name, int quantity, int value) {
}

record OrderResponse(int id, List<ItemResponse> items, int total) {
    static OrderResponse from(int id, List<Item> items) {
        List<ItemResponse> rows = items.stream().map(i -> new ItemResponse(i.name(), i.quantity(), i.quantity() * i.price())).toList();
        return new OrderResponse(id, rows, rows.stream().mapToInt(ItemResponse::value).sum());
    }
}

`, `System.out.println(OrderResponse.from(5, List.of(new Item("kubek", 2, 20, 8), new Item("talerz", 1, 25, 11)))); // total=65`) },
    20: { prompt: 'Przyjmij plik ze zdjęciem i zapisz w obiekcie tylko jego nazwę. Odrzuć za duży i zły rodzaj.', hint: 'PNG zaczyna się bajtami 89 50 4E 47. Rozszerzeniu nie ufaj.', solution: A(`record UploadRequest(long userId, String fileName, byte[] data) {
}

record Avatar(long userId, String storedAs) {
}

static Avatar accept(UploadRequest request) {
    byte[] data = request.data();
    if (data.length > 1_000_000) throw new IllegalArgumentException("Plik większy niż 1 MB");
    boolean png = data.length > 4 && (data[0] & 0xFF) == 0x89 && data[1] == 'P' && data[2] == 'N' && data[3] == 'G';
    if (!png) throw new IllegalArgumentException("To nie jest PNG");
    return new Avatar(request.userId(), UUID.randomUUID() + ".png"); // nazwa od klienta bywa groźna: ../../plik
}

`, `byte[] png = {(byte) 0x89, 'P', 'N', 'G', 1, 2};
System.out.println("przyjęty, własna nazwa: " + accept(new UploadRequest(7, "../../evil.png", png)).storedAs().endsWith(".png"));
for (byte[] bad : List.of("<script>".getBytes(), new byte[1_000_001])) {
    try {
        accept(new UploadRequest(7, "ja.png", bad));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, 'Exception', ['java.util.UUID']) },
    21: { prompt: 'Zrób warstwę, która przyjmuje i oddaje tylko DTO, a zamówienia trzyma w środku.', hint: 'Order nie pojawia się w żadnej publicznej metodzie.', solution: A(`record CreateOrderRequest(String customer, int total) {
}

record OrderResponse(int id, String customer, int total, String status) {
}

static class OrderService {
    private record Order(int id, String customer, int total, boolean paid) { // prywatny szczegół
    }

    private final Map<Integer, Order> orders = new LinkedHashMap<>();

    OrderResponse create(CreateOrderRequest request) {
        Order order = new Order(orders.size() + 1, request.customer(), request.total(), false);
        orders.put(order.id(), order);
        return response(order);
    }

    Optional<OrderResponse> pay(int id) {
        orders.computeIfPresent(id, (key, o) -> new Order(o.id(), o.customer(), o.total(), true));
        return Optional.ofNullable(orders.get(id)).map(OrderService::response);
    }

    private static OrderResponse response(Order o) {
        return new OrderResponse(o.id(), o.customer(), o.total(), o.paid() ? "opłacone" : "czeka na wpłatę");
    }
}

`, `OrderService service = new OrderService();
System.out.println(service.create(new CreateOrderRequest("Anna", 100)));
System.out.println(service.pay(1).orElseThrow());
System.out.println(service.pay(99)); // Optional.empty`) },
    22: { prompt: 'Utrzymaj dwie wersje odpowiedzi: stara aplikacja nie może się zepsuć po dodaniu avatara.', hint: 'V1 i V2 z tego samego obiektu.', solution: A(`record User(int id, String firstName, String lastName, String avatar) {
}

record UserV1(int id, String name) {
}

record UserV2(int id, String firstName, String lastName, String avatar) {
}

static Record get(User user, String path) {
    return path.startsWith("/v1/") ? new UserV1(user.id(), user.firstName() + " " + user.lastName()) : new UserV2(user.id(), user.firstName(), user.lastName(), user.avatar());
}

`, `User user = new User(7, "Anna", "Nowak", "a7.png");
System.out.println(get(user, "/v1/users/7")); // kształt sprzed zmian
System.out.println(get(user, "/v2/users/7"));`) },
    23: { prompt: 'Ukryj część adresu e-mail. Obsłuż krótkie nazwy i napis bez małpy.', hint: 'Zostaw pierwszą literę i domenę.', solution: A(`static String mask(String email) {
    int at = email.indexOf('@');
    if (at < 1) return "***"; // lepiej ukryć wszystko niż pokazać za dużo
    return email.charAt(0) + "***" + email.substring(at);
}

`, `for (String email : List.of("anna.nowak@x.pl", "a@x.pl", "bez malpy", "@x.pl")) System.out.println(email + " -> " + mask(email));`) },
    24: { prompt: 'Napisz test, który pilnuje, żeby w odpowiedzi nigdy nie pojawiło się pole wrażliwe.', hint: 'Sprawdź nazwy pól rekordu i sam tekst odpowiedzi.', solution: A(USER + `record LeakyResponse(long id, String debug) { // ktoś wkleił user.toString()
}

static boolean safe(Record response, String secret) {
    boolean names = Arrays.stream(response.getClass().getRecordComponents()).map(c -> c.getName().toLowerCase(Locale.ROOT)).noneMatch(n -> n.contains("password") || n.contains("hash"));
    return names && !response.toString().contains(secret); // same nazwy nie wystarczą
}

`, `User user = new User(7, "a@x.pl", "Anna", "TAJNY-SKROT");
System.out.println("UserResponse: " + safe(UserResponse.from(user), "TAJNY-SKROT"));                       // true
System.out.println("LeakyResponse: " + safe(new LeakyResponse(user.id(), user.toString()), "TAJNY-SKROT")); // false`, 'Exception', ['java.util.Arrays']) },
    25: { prompt: 'Przyjmij listę użytkowników. Dobrych zapisz, a przy złych podaj numer i powód.', hint: 'Jeden zły element nie może zatrzymać reszty.', solution: A(`record NewUser(String email) {
}

record Failure(int index, String reason) {
}

record BulkResponse(List<String> created, List<Failure> failures) {
}

static BulkResponse create(List<NewUser> requests) {
    List<String> created = new ArrayList<>();
    List<Failure> failures = new ArrayList<>();
    for (int i = 0; i < requests.size(); i++) {
        String email = requests.get(i).email();
        if (email == null || !email.contains("@")) failures.add(new Failure(i, "zły adres"));
        else if (created.contains(email)) failures.add(new Failure(i, "powtórzony adres"));
        else created.add(email);
    }
    return new BulkResponse(List.copyOf(created), List.copyOf(failures));
}

`, `BulkResponse response = create(List.of(new NewUser("a@x.pl"), new NewUser("zle"), new NewUser("a@x.pl"), new NewUser("o@x.pl")));
System.out.println(response.created());
response.failures().forEach(System.out::println);`) },
    26: { prompt: 'Zadbaj, żeby lista w odpowiedzi nie zmieniła się po utworzeniu.', hint: 'List.copyOf() w skróconym konstruktorze.', solution: A(`record Loose(List<String> items) {
}

record Tight(List<String> items) {
    Tight {
        items = List.copyOf(items); // rzuci też wyjątek dla null na liście
    }
}

`, `List<String> items = new ArrayList<>(List.of("kubek"));
Loose loose = new Loose(items);
Tight tight = new Tight(items);
items.add("dopisane później");
System.out.println(loose); // zmienił się
System.out.println(tight); // [kubek]`) },
    27: { prompt: 'Oddaj albo utworzony produkt z kodem 201, albo listę błędów z kodem 400.', hint: 'Jeden rekord Reply z kodem i treścią.', solution: A(VALID + `record ProductResponse(int id, String name, int price) {
}

record ErrorResponse(Map<String, String> errors) {
}

record Reply(int status, Record body) {
}

static Reply create(CreateProductRequest request) {
    Map<String, String> errors = validate(request);
    if (!errors.isEmpty()) return new Reply(400, new ErrorResponse(errors));
    return new Reply(201, new ProductResponse(1, request.name(), request.price()));
}

`, `System.out.println(create(new CreateProductRequest("kubek", 20)));
System.out.println(create(new CreateProductRequest("", null)));`) },
    28: { prompt: 'Dodaj pole do obiektu z bazy i sprawdź testem, że odpowiedź się nie zmieniła.', hint: 'Porównaj listę nazw pól z zapisaną umową.', solution: A(`record User(int id, String name, int loyaltyPoints) { // nowe pole
}

record UserResponse(int id, String name) {
}

static List<String> fields(Class<? extends Record> type) {
    return Arrays.stream(type.getRecordComponents()).map(RecordComponent::getName).toList();
}

`, `List<String> contract = List.of("id", "name"); // to obiecaliśmy klientom
System.out.println("User: " + fields(User.class));
System.out.println("odpowiedź zgodna z umową: " + fields(UserResponse.class).equals(contract)); // true`, 'Exception', ['java.util.Arrays', ...JI]) },
    29: { prompt: 'Odróżnij „nie przysłano pola” od „przysłano null, czyli skasuj”.', hint: 'Mapa: containsKey kontra get.', solution: A(`record Product(String name, String description) {
}

static Product apply(Product product, Map<String, String> json) {
    String description = product.description();
    if (json.containsKey("description")) description = json.get("description"); // także null
    return new Product(json.getOrDefault("name", product.name()), description);
}

`, `Product product = new Product("kubek", "ładny");
Map<String, String> erase = new HashMap<>();
erase.put("description", null); // {"description": null}
System.out.println("{}            -> " + apply(product, Map.of()));
System.out.println("{opis: null}  -> " + apply(product, erase));
System.out.println("{opis: nowy}  -> " + apply(product, Map.of("description", "nowy")));`) },
    30: { prompt: 'Złóż rejestrację z bazą: sprawdzenie formularza, skrót hasła, zajęty adres i profil bez tajnych pól.', hint: 'Połącz zadania 5, 11, 16 i 27.', solution: M('CREATE TABLE uzytkownicy (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email VARCHAR(50) UNIQUE, imie VARCHAR(30), skrot VARCHAR(200), rola VARCHAR(10) DEFAULT \'USER\');', `System.out.println(register(connection, new CreateUserRequest("zly", "", "123")));
System.out.println(register(connection, new CreateUserRequest("a@x.pl", "Anna", "Kot12345")));
System.out.println(register(connection, new CreateUserRequest("a@x.pl", "Inna", "Pies12345")));
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM uzytkownicy")) {
    row.next();
    System.out.println("w bazie hasło jawne: " + row.getString("skrot").contains("Kot12345") + ", rola " + row.getString("rola"));
}`, USER + HASH + `record ErrorResponse(Map<String, String> errors) {
}

record Reply(int status, Record body) {
}

static Map<String, String> validate(CreateUserRequest request) {
    Map<String, String> errors = new LinkedHashMap<>();
    if (!request.email().contains("@")) errors.put("email", "zły adres");
    if (request.name().isBlank()) errors.put("name", "podaj imię");
    if (request.password().length() < 8) errors.put("password", "co najmniej 8 znaków");
    return errors;
}

static Reply register(Connection connection, CreateUserRequest request) throws SQLException, GeneralSecurityException {
    Map<String, String> errors = validate(request);
    if (!errors.isEmpty()) return new Reply(400, new ErrorResponse(errors));
    try (PreparedStatement insert = connection.prepareStatement("INSERT INTO uzytkownicy (email, imie, skrot) VALUES (?, ?, ?)", Statement.RETURN_GENERATED_KEYS)) {
        String hash = hash(request.password(), newSalt());
        insert.setString(1, request.email());
        insert.setString(2, request.name());
        insert.setString(3, hash);
        insert.executeUpdate();
        try (ResultSet keys = insert.getGeneratedKeys()) {
            keys.next();
            return new Reply(201, UserResponse.from(new User(keys.getInt(1), request.email(), request.name(), hash)));
        }
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) return new Reply(409, new ErrorResponse(Map.of("email", "adres jest zajęty")));
        throw e;
    }
}

`, HI) },
  },
  quiz: {
    1: Q('B', 'Do czego służy DTO?', ['Do pilnowania zasad zamówienia i płatności', 'Do przewiezienia danych między częściami programu', 'Do łączenia się z bazą danych i pisania SQL', 'Do rysowania formularza na stronie'], 'To prosty zestaw pól skrojony pod jedno zadanie. Zasady siedzą w obiekcie z dziedziny.'),
    2: Q('D', 'Czego nie powinno być w CreateUserRequest?', ['Adresu e-mail', 'Imienia', 'Hasła', 'Roli ADMIN albo USER'], 'Każde pole żądania może wypełnić klient. Rolę ustala serwer, więc nie ma dla niej miejsca.'),
    3: Q('A', 'Hasło jest w żądaniu, a w odpowiedzi go nie ma. Dlaczego nie „wyczyścić” go po prostu w jednym obiekcie?', ['Czyszczenie łatwo pominąć, brak pola działa zawsze', 'Java nie pozwala ustawić na null pola w zwykłej klasie', 'Czyszczenie usuwa hasło także z bazy', 'Bo null nie zapisze się w JSON'], 'Nowa metoda, nowy programista i ktoś zapomni o jednej linijce. Czego nie ma w klasie, tego nie wyślesz.'),
    4: J('C', 'Co wypisze:', ['UserResponse[id=7]', 'Błąd', 'User[id=7, hash=tajne]', 'User[id=7]'], 'Rekord wypisuje wszystkie pola, także skrót hasła. Tak samo zrobi automat do JSON.', 'record User(int id, String hash) { }\nSystem.out.println(new User(7, "tajne"));'),
    5: J('A', 'Co wypisze:', ['UserResponse[id=7]', 'UserResponse[id=7, hash=tajne]', 'Błąd', 'User[id=7]'], 'Odpowiedź ma jedno pole, więc skrót nie ma jak się w niej znaleźć.', 'record User(int id, String hash) { }\nrecord UserResponse(int id) { }\nUser user = new User(7, "tajne");\nSystem.out.println(new UserResponse(user.id()));'),
    6: J('D', 'Co wypisze:', ['15', '0', 'Błąd', '20'], 'null w żądaniu znaczy „nie zmieniaj”, więc zostaje stara cena.', 'record Update(Integer price) { }\nint old = 20;\nUpdate update = new Update(null);\nSystem.out.println(update.price() != null ? update.price() : old);'),
    7: J('B', 'Co się stanie?', ['Wypisze 0', 'NullPointerException', 'Wypisze null', 'Wypisze 20'], 'Integer z null nie zamieni się w int. Pole, którego może nie być, czytaj po sprawdzeniu.', 'record Update(Integer price) { }\nint price = new Update(null).price();\nSystem.out.println(price);', [], { ocz: 'BLAD NullPointerException' }),
    8: J('C', 'Co wypisze:', ['[a]', 'Błąd', '[a, b]', '[]'], 'Rekord trzyma tę samą listę, a nie jej kopię. Dodaj List.copyOf() w konstruktorze.', 'record Order(List<String> items) { }\nList<String> items = new ArrayList<>(List.of("a"));\nOrder order = new Order(items);\nitems.add("b");\nSystem.out.println(order.items());'),
    9: J('A', 'Co wypisze:', ['[a]', '[a, b]', 'Błąd', '[]'], 'Skrócony konstruktor podmienił listę na kopię. Późniejsze zmiany już jej nie ruszą.', 'record Order(List<String> items) {\n    Order { items = List.copyOf(items); }\n}\nList<String> items = new ArrayList<>(List.of("a"));\nOrder order = new Order(items);\nitems.add("b");\nSystem.out.println(order.items());'),
    10: J('D', 'Co się stanie?', ['Wypisze [null]', 'Wypisze []', 'Wypisze null', 'NullPointerException'], 'List.copyOf() nie przyjmuje pustych elementów. Dla danych od klienta sprawdź to wcześniej i oddaj zrozumiały błąd.', 'List<String> items = new ArrayList<>();\nitems.add(null);\nSystem.out.println(List.copyOf(items));', [], { ocz: 'BLAD NullPointerException' }),
    11: J('B', 'Co wypisze:', ['1', '2', '0', 'Błąd'], 'Oba warunki sprawdzamy niezależnie, więc widać dwa błędy naraz. Użytkownik poprawi wszystko za jednym razem.', 'String name = " ";\nint price = 0;\nList<String> errors = new ArrayList<>();\nif (name.isBlank()) errors.add("nazwa");\nif (price <= 0) errors.add("cena");\nSystem.out.println(errors.size());'),
    12: J('C', 'Co wypisze:', ['a***', '***', 'a***@x.pl', 'Błąd'], 'Zostaje pierwsza litera i domena. Właściciel rozpozna swój adres, a obcy go nie pozna.', 'String email = "anna@x.pl";\nSystem.out.println(email.charAt(0) + "***" + email.substring(email.indexOf(\'@\')));'),
    13: J('A', 'Co wypisze:', ['true null', 'false null', 'true ładny', 'Błąd'], 'Klucz jest, tylko wartość to null. Tak odróżnisz „skasuj opis” od „opisu nie przysłano”.', 'Map<String, String> json = new HashMap<>();\njson.put("opis", null);\nSystem.out.println(json.containsKey("opis"));\nSystem.out.println(json.get("opis"));'),
    14: J('D', 'Co wypisze:', ['Response[total=50]', 'Błąd', '2', 'Response[total=65]'], '2 × 20 + 1 × 25 = 65. Suma w odpowiedzi jest gotowa, więc klient nie musi jej liczyć.', 'record Item(int quantity, int price) { }\nrecord Response(int total) { }\nList<Item> items = List.of(new Item(2, 20), new Item(1, 25));\nSystem.out.println(new Response(items.stream().mapToInt(i -> i.quantity() * i.price()).sum()));'),
    15: J('B', 'Co wypisze:', ['Login[haslo=kot]', 'Login[haslo=***]', '***', 'Błąd'], 'Własne toString() chroni logi. Bez niego rekord wypisałby hasło.', 'record Login(String haslo) {\n    public String toString() { return "Login[haslo=***]"; }\n}\nSystem.out.println(new Login("kot"));'),
    16: J('C', 'Co wypisze:', ['20', 'Błąd', '20 15', '15 15'], 'Rekordu się nie zmienia. withPrice() oddało nowy, a stary został z ceną 20.', 'record P(int price) {\n    P withPrice(int other) { return new P(other); }\n}\nP first = new P(20);\nP second = first.withPrice(15);\nSystem.out.println(first.price());\nSystem.out.println(second.price());'),
    17: J('A', 'Które kolumny trafią do odpowiedzi?', ['kubek', 'kubek 8', '8', 'Błąd'], 'Zapytanie i odpowiedź proszą tylko o nazwę. Koszt nie opuszcza bazy.', 'record Response(String name) { }\nResultSet row = connection.createStatement().executeQuery("SELECT nazwa FROM produkty");\nrow.next();\nSystem.out.println(new Response(row.getString("nazwa")).name());', [tab('produkty', 'nazwa VARCHAR(10), koszt INT', [['kubek', 8]])]),
    18: J('D', 'Co wypisze:', ['409', '500', '201', '201 409'], 'Drugi zapis zderza się z UNIQUE i dostaje kod 23505. Klient powinien zobaczyć 409 z jasnym zdaniem, a nie 500.', 'for (int i = 0; i < 2; i++) {\n    try {\n        connection.createStatement().executeUpdate("INSERT INTO konta VALUES (\'a@x.pl\')");\n        System.out.println(201);\n    } catch (SQLException e) {\n        System.out.println(e.getSQLState().equals("23505") ? 409 : 500);\n    }\n}', [tab('konta', 'email VARCHAR(20) UNIQUE', [])]),
    19: Q('B', 'Do klasy User doszło pole peselHash. API oddaje User wprost. Co się stanie?', ['Nic, nowe pola są domyślnie ukryte', 'Pole samo pojawi się w odpowiedzi dla każdego', 'API przestanie się kompilować, dopóki nie usuniesz pola', 'Klient dostanie błąd 400'], 'Nikt nie podjął decyzji o pokazaniu, a dane wyszły. Z UserResponse trzeba by je dopisać świadomie.'),
    20: Q('D', 'Klient przysłał {"name":"Jan","role":"ADMIN"}, a API przyjmuje całą klasę User. Co grozi?', ['Odpowiedź będzie dłuższa', 'Imię zostanie pominięte', 'Baza odrzuci słowo ADMIN i cały zapis się cofnie', 'Klient nada sobie prawa administratora'], 'To atak zwany mass assignment. Osobne żądanie bez pola role zamyka tę drogę.'),
    21: Q('A', 'Żądanie ma pole id. Czemu to podejrzane przy tworzeniu?', ['Numer nadaje serwer, klient mógłby nadpisać cudzy wiersz', 'Pole id nie zmieści się w JSON', 'Rekord w Javie nie może mieć pola o nazwie id, bo to słowo zastrzeżone', 'Baza nie przyjmuje liczb od klienta'], 'save() z istniejącym id bywa zmianą starego wiersza. Przy zmianie numer bierz z adresu URL.'),
    22: Q('C', 'Skrót hasła jest „nieczytelny”. Czy można go pokazać w API?', ['Tak, skrótu nie da się użyć', 'Tak, ale tylko zalogowanym użytkownikom', 'Nie, można go łamać w domu miliardami prób', 'Tak, jeśli ma więcej niż 20 znaków'], 'Słabe hasło odpowiadające skrótowi znajdzie się szybko. Skrót nie ma po co opuszczać serwera.'),
    23: Q('B', 'Czym haszować hasła?', ['SHA-256, bo jest szybki', 'bcrypt, Argon2 albo PBKDF2, bo są celowo wolne', 'Base64, bo da się odwrócić', 'MD5 z długim hasłem'], 'Dla jednego logowania 100 ms nie przeszkadza. Złodziejowi miliard prób zajmie lata.'),
    24: Q('D', 'log.info("Żądanie: {}", request) dla rejestracji. Co sprawdzić?', ['Czy log ma kolor', 'Czy żądanie ma numer', 'Czy log jest po polsku', 'Czy toString() nie wypisuje hasła'], 'Logi czyta wiele osób i systemów. Rekord domyślnie wypisze wszystko.'),
    25: Q('A', 'Dlaczego DTO wygodnie zapisać jako record?', ['Ma konstruktor, equals() i brak setterów w jednej linijce', 'Tylko rekordy da się zamienić na JSON', 'Rekord sam sprawdza, czy przysłane dane są poprawne i pełne', 'Rekord szybciej łączy się z bazą'], 'Dane po przyjęciu nie powinny się zmieniać. Sprawdzanie musisz dopisać sam albo adnotacjami.'),
    26: Q('C', 'Czy DTO może mieć metodę?', ['Nie, wtedy przestaje działać', 'Tak, najlepiej z zapytaniem SQL, które zapisze te dane', 'Tak, prostą, np. from(user) albo ukrywającą hasło', 'Tak, ale musi zwracać void'], 'Nie dawaj mu decyzji, np. czy należy się rabat. To zadanie obiektu z dziedziny.'),
    27: Q('B', 'Lista 100 produktów trwa długo, bo każdy ma opis i zdjęcie. Co zrobić?', ['Zmniejszyć liczbę produktów w sklepie', 'Osobna, krótka odpowiedź dla listy', 'Wysyłać całość dwa razy', 'Zamienić opisy na wielkie litery'], 'Lista pokazuje nazwę i cenę. Resztę dociągniesz po kliknięciu.'),
    28: Q('D', 'Klient i administrator widzą inne pola. Jeden rekord z null czy dwa?', ['Jeden, null to przecież brak danych', 'Jeden, a JavaScript ukryje resztę', 'Żaden, wyślij Map', 'Dwa, wtedy typ mówi, kto co zobaczy'], 'Przy jednym łatwo zapomnieć o wyzerowaniu kosztu. Ukrywanie w przeglądarce niczego nie ukrywa.'),
    29: Q('A', 'Koszt zakupu ukryto w CSS przez display: none. Czy to bezpieczne?', ['Nie, dane i tak przyszły i widać je w narzędziach', 'Tak, użytkownik ich nie zobaczy', 'Tak, jeśli strona działa przez szyfrowane HTTPS', 'Nie, ale tylko w starych przeglądarkach'], 'Cokolwiek wysłałeś, klient ma. Decyzja zapada na serwerze.'),
    30: Q('C', 'Zmieniłeś w odpowiedzi firstName na name. Kto to odczuje?', ['Nikt, nazwy są tylko dla Javy', 'Baza danych', 'Każda aplikacja, która czyta firstName', 'Tylko testy jednostkowe'], 'Odpowiedź to umowa. Dodaj nowe pole, zostaw stare na jakiś czas i zapowiedz zmianę.'),
    31: Q('B', 'Która zmiana odpowiedzi jest zwykle bezpieczna?', ['Usunięcie pola, którego nikt nie lubi', 'Dodanie nowego pola', 'Zmiana liczby na tekst', 'Zmiana nazwy pola'], 'Porządny klient pomija pola, których nie zna. Pozostałe zmiany psują jego kod.'),
    32: Q('D', 'Kiedy zrobić /v2?', ['Przy każdej poprawce literówki', 'Raz w roku, w styczniu', 'Gdy do odpowiedzi dochodzi choćby jedno nowe, opcjonalne pole', 'Gdy kształt musi zmienić się tak, że stary klient padnie'], 'Dwie wersje trzeba utrzymywać. Oba kształty zrób z tego samego obiektu w środku.'),
    33: Q('A', 'Obiekt w środku ma firstName, odpowiedź ma name. Gdzie to połączyć?', ['W jednej metodzie zamieniającej', 'W każdym kontrolerze osobno', 'W bazie, zmieniając kolumnę', 'W przeglądarce'], 'Zmienisz nazwę w środku i poprawisz jedną linijkę. Klient niczego nie zauważy.'),
    34: Q('C', 'PATCH z {"price": 15}. Co z nazwą produktu?', ['Zostaje usunięta', 'Staje się pustym napisem', 'Zostaje bez zmian', 'Serwer musi zgadnąć'], 'PATCH zmienia tylko to, co przysłano. PUT zastępuje całość.'),
    35: Q('B', 'Umowa „null = nie zmieniaj”. Czego wtedy nie da się zrobić?', ['Zmienić dwóch pól naraz w jednym żądaniu do serwera', 'Skasować opisu, czyli ustawić go na null', 'Zmienić ceny na większą', 'Wysłać pustego żądania'], 'Rozwiązania: osobne pole clearDescription, pusty napis albo sprawdzanie, czy klucz był w JSON.'),
    36: Q('D', 'Pole price typu int w żądaniu, klient go nie przysłał. Co zobaczysz?', ['Zawsze błąd', 'null', '-1', 'Zwykle 0, tak samo jak przy cenie zero'], 'Nie odróżnisz braku od zera. Użyj Integer i sprawdź null.'),
    37: Q('A', 'Dlaczego zbierać wszystkie błędy, a nie pierwszy?', ['Użytkownik poprawi formularz za jednym razem', 'Serwer działa szybciej', 'HTTP wymaga podania co najmniej dwóch błędów', 'Wyjątków nie wolno używać w Javie'], 'Pięć błędów pokazanych po kolei to pięć wysłań i zniechęcony klient.'),
    38: Q('C', 'W jakiej postaci oddać błędy, żeby strona pokazała je przy polach?', ['Jeden długi napis ze wszystkimi błędami po kolei', 'Kod 500 bez treści', 'Pole i komunikat, np. {"price":"Podaj cenę"}', 'Obrazek z błędem'], 'Strona znajdzie pole po nazwie. Z jednego napisu musiałaby zgadywać.'),
    39: Q('B', 'Jaki kod HTTP dla źle wypełnionego formularza?', ['200, z opisem błędu', '400 (niektóre API: 422)', '500', '404'], '500 mówi „nasza wina”, a tu poprawić musi klient. 200 oszukałoby programy, które patrzą na kod.'),
    40: Q('D', 'Jaki kod, gdy e-mail jest już zajęty?', ['200', '404', '301', '409'], 'Dane mają dobry kształt, ale kłócą się ze stanem serwera. To właśnie Conflict.'),
    41: Q('A', '„Ten adres już istnieje” przy rejestracji. Jaki to może mieć minus?', ['Obcy sprawdzi, kto ma u nas konto', 'Komunikat jest za krótki', 'Baza nie zapisze takiego komunikatu', 'Nie ma żadnego'], 'W sklepie to zwykle akceptowane. W serwisie medycznym lepiej napisać „sprawdź pocztę” w obu przypadkach.'),
    42: Q('C', '@Valid i @NotBlank w Springu. Co robią?', ['Zapisują poprawne dane prosto do bazy danych', 'Tworzą odpowiedź', 'Sprawdzają pola żądania przed Twoją metodą', 'Szyfrują hasło'], 'Przy błędzie klient dostaje 400, a metoda się nie wykona. Bez @Valid adnotacje na polach są zwykle tylko ozdobą.'),
    43: Q('B', '@NotBlank sprawdza nazwę. Kto sprawdzi, że klient ma dość pieniędzy?', ['Też @NotBlank', 'Obiekt z dziedziny lub usługa', 'Przeglądarka', 'Rekord odpowiedzi'], 'Kształt danych sprawdzasz na wejściu. Zasady firmy potrzebują stanu konta, więc siedzą w środku.'),
    44: Q('D', 'Odpowiedź łączy zamówienie i nazwę klienta. Czy DTO może mieć pola z dwóch tabel?', ['Nie, jedna tabela to jedno DTO', 'Tak, ale najwyżej z trzema polami', 'Nie, trzeba wysłać dwie osobne odpowiedzi jedna po drugiej', 'Tak, kształt zależy od tego, co widać na ekranie'], 'Jedno zapytanie z JOIN i jeden płaski rekord. Klient nie musi pytać drugi raz.'),
    45: Q('A', 'Budujesz odpowiedź dla 200 zamówień i dla każdego pytasz o klienta. Co poprawić?', ['Pobrać klientów raz, przez JOIN albo IN', 'Wysłać zamówienia bez klientów, tylko z numerami', 'Zrobić 200 wątków', 'Zapisać odpowiedź jako PDF'], 'To znowu N+1. Mapa numer → nazwa wystarczy na całą listę.'),
    46: Q('C', 'Wysyłasz listę 50 użytkowników, jeden jest zły. Co oddać?', ['Samo słowo „błąd”, bez zapisywania kogokolwiek', 'Nic, przerwać połączenie', 'Utworzonych oraz numery złych z powodami', '201 i przemilczeć jednego'], 'Klient poprawi jeden wpis zamiast wysyłać pięćdziesiąt. Można też umówić się na „wszystko albo nic”.'),
    47: Q('B', 'Dlaczego przy błędzie w liście podać numer pozycji?', ['Bo JSON wymaga numeru przy każdym elemencie na liście', 'Bo zły wpis może nie mieć innego znaku rozpoznawczego', 'Żeby posortować listę', 'Żeby policzyć opłatę'], '„Zły adres” na liście pięciuset osób nic nie mówi. „Pozycja 37: zły adres” już tak.'),
    48: Q('D', 'Pusta lista zamówień. Co wysłać?', ['null', '404', 'Napis „brak”', '[] z kodem 200'], 'Pytanie było poprawne, tylko wynik jest pusty. Strona przejdzie pętlą i nic nie pokaże.'),
    49: Q('A', 'Data w odpowiedzi. Który zapis jest najlepszy?', ['2026-03-01T14:30:00Z', '1.3.26', 'pierwszego marca', '01/03/2026'], 'ISO 8601 rozumie każdy język. 01/03 to w USA trzeci stycznia.'),
    50: Q('C', 'Kwota w JSON jako liczba 0.1 + 0.2. Na co uważać?', ['JSON nie zna liczb z kropką', 'Kwota zmieni walutę', 'JavaScript policzy 0.30000000000000004', 'Na nic, liczby z kropką działają wszędzie tak samo'], 'Licz na serwerze i wysyłaj gotowe sumy, grosze jako liczbę całkowitą albo kwotę jako tekst.'),
    51: Q('B', 'Numer 9007199254740993 wysłany jako liczba. Co może zrobić JavaScript?', ['Zamienić go na datę', 'Zmienić ostatnią cyfrę', 'Odmówić wyświetlenia', 'Nic, przyjmie dokładnie'], 'Liczby powyżej 2^53 tracą dokładność. Bardzo duże numery wysyłaj jako tekst.'),
    52: Q('D', 'Enum w odpowiedzi: "PAID" czy 1?', ['1, bo krócej', 'Obojętnie', '1, bo bezpieczniej', '"PAID", bo czyta się bez tabelki'], 'Numery przesuną się po dopisaniu nowej stałej w środku. Nazwy zostaną.'),
    53: Q('A', 'Dodajesz status REFUNDED. Co może się stać u klienta API?', ['Jego kod może nie znać nowej wartości i paść', 'Nic, enum jest tylko w Javie', 'Baza usunie stary status, żeby zrobić miejsce', 'Odpowiedź będzie pusta'], 'Zapowiedz zmianę. A jako klient zawsze miej gałąź „nieznany status”.'),
    54: Q('C', 'Czytasz cudze API z 80 polami, potrzebujesz trzech. Ile pól ma Twój rekord?', ['80, żeby był komplet', '40', 'Trzy, resztę pomiń', 'Zero'], 'Mniej pól to mniej rzeczy, które mogą się zepsuć. W Jacksonie włącz pomijanie nieznanych.'),
    55: Q('B', 'Cudze API zmieniło nazwę pola. Ile miejsc poprawiasz, gdy masz osobny rekord na ich JSON?', ['Wszystkie w programie', 'Rekord i jego zamianę na Twój obiekt', 'Bazę danych', 'Żadnego, zrobi się samo'], 'Reszta programu zna tylko Twój własny obiekt. Obcy kształt zostaje na granicy.'),
    56: Q('D', 'Automat do kopiowania pól po nazwach (np. BeanUtils). Jakie jest ryzyko?', ['Kopiuje tylko liczby, a napisy zostawia puste', 'Wymaga bazy', 'Nie działa w Springu', 'Skopiuje też nowe, tajne pole o tej samej nazwie'], 'Cicha zgodność nazw potrafi też zgubić pole po zmianie. MapStruct ostrzega przy kompilacji.'),
    57: Q('A', 'MapStruct. Co robi?', ['Pisze kod zamiany przy kompilacji', 'Tworzy tabele w bazie', 'Wysyła żądania HTTP', 'Szyfruje DTO'], 'Kod widać i działa szybko, a brakujące pola zgłasza kompilator. Dla kilku klas wystarczy zwykła metoda.'),
    58: Q('C', 'DTO ma te same pola co obiekt z bazy. Czy jest zbędne?', ['Tak, zawsze można je usunąć', 'Tak, jeśli wspólnych pól jest mniej niż dziesięć', 'Nie na granicy API: jutro jedno z nich się zmieni', 'Nie, bo Java wymaga dwóch klas'], 'Dziś są takie same, a po dodaniu pola się rozejdą. W małym programie bez API możesz go nie robić.'),
    59: Q('B', 'Pięć warstw i pięć prawie takich samych klas dla produktu. Co z tym?', ['Im więcej warstw i klas, tym bezpieczniejszy program', 'Za dużo, zostaw klasy na prawdziwych granicach', 'Dodać szóstą dla równowagi', 'Zamienić wszystkie na Object'], 'Każde pole dopisujesz wtedy pięć razy. Zwykle wystarczą: żądanie, obiekt i odpowiedź.'),
    60: Q('D', 'Czy to samo DTO użyć do tworzenia i do zmiany produktu?', ['Tak, zawsze to te same pola', 'Tak, różnica jest tylko w adresie URL i metodzie HTTP', 'Nie, zmiana nie potrzebuje DTO', 'Lepiej dwa, bo przy zmianie pola bywają opcjonalne'], 'Przy tworzeniu nazwa jest wymagana, a przy zmianie może jej nie być. Wspólna klasa rozmywa zasady.'),
    61: Q('A', 'Hibernate i zwracanie encji z API: co to jest LazyInitializationException?', ['JSON sięga po listę, gdy połączenie jest już zamknięte', 'Encja ma za dużo pól, żeby zmieścić się w jednym JSON', 'Baza zasnęła', 'Brakuje konstruktora w rekordzie'], 'DTO składasz, póki sesja działa, więc potem nic nie trzeba dociągać.'),
    62: Q('C', 'Autor ma książki, a książka autora. Zamiana encji na JSON się nie kończy. Dlaczego?', ['JSON nie obsługuje list', 'Książek jest za dużo', 'Obiekty wskazują na siebie w kółko', 'Brakuje klucza obcego'], 'DTO z samym tytułem i nazwiskiem przerywa koło.'),
    63: Q('B', 'Jak testem złapać wyciek pola?', ['Obejrzeć kod raz w roku', 'Zamienić odpowiedź na JSON i sprawdzić dokładną listę pól', 'Sprawdzić, że każda odpowiedź ma kod 200 i nie jest pusta', 'Policzyć klasy'], 'Test z listą pól padnie, gdy ktoś coś doda. Zmusi go do świadomej decyzji.'),
    64: Q('D', 'Odpowiedź ma pole debug = user.toString(). Czemu test nazw pól tego nie złapie?', ['Bo debug to słowo zastrzeżone', 'Bo toString() jest puste', 'Bo test sprawdza tylko polskie nazwy pól w rekordach', 'Bo nazwa jest niewinna, a tajne dane są w wartości'], 'Sprawdź też treść: wstaw rozpoznawalny skrót i szukaj go w całej odpowiedzi.'),
    65: Q('A', 'Klient przysłał nazwę "  kubek ". Gdzie ją przyciąć?', ['Raz na wejściu, przed zapisem', 'Przy każdym wyświetleniu', 'Nigdzie, spacje są ważne', 'W bazie, ręcznie raz w tygodniu'], 'Inaczej „kubek” i „kubek ” będą dwoma produktami, a UNIQUE tego nie zauważy.'),
    66: Q('C', 'Żądanie ma listę items z milionem pozycji. Co dopisać?', ['Nic, dobry serwer poradzi sobie z tym', 'Drugą listę', 'Limit rozmiaru sprawdzany przed pracą', 'Sortowanie'], 'Jedno takie żądanie potrafi zająć całą pamięć. Ogranicz też wielkość całej treści żądania.'),
    67: Q('B', 'Klient wysyła sumę zamówienia razem z pozycjami. Czy jej zaufać?', ['Tak, policzył ją JavaScript', 'Nie, policz sam z cen w bazie', 'Tak, jeśli jest dodatnia', 'Nie, weź średnią z obu'], 'Każdy może wysłać total: 1. Ceny i sumy ustala serwer.'),
    68: Q('D', 'userId w treści żądania „pokaż moje zamówienia”. Co jest nie tak?', ['Pole ma złą nazwę', 'Liczba może być za duża na zwykły int', 'GET nie ma nagłówków', 'Ktoś wpisze cudzy numer i zobaczy cudze dane'], 'Kim jest klient, wiesz z sesji lub tokenu. Treści żądania w tej sprawie nie ufaj.'),
    69: Q('A', 'Zdjęcie w żądaniu jako tekst Base64. Jaki jest koszt?', ['Około jedna trzecia więcej danych', 'Żaden', 'Dziesięć razy więcej', 'Zdjęcie straci kolory'], 'Trzy bajty zamieniają się w cztery znaki. Dla plików lepsze jest multipart albo wysyłka prosto do magazynu plików.'),
    70: Q('C', 'Klient przysłał plik „../../app.jar”. Pod jaką nazwą zapisać?', ['Dokładnie taką', 'Taką samą, ale małymi literami', 'Własną, np. UUID z ustalonym rozszerzeniem', 'Bez nazwy'], 'Nazwa z kropkami może wyjść poza katalog i nadpisać program. Starą pokaż najwyżej jako opis.'),
    71: Q('B', 'Plik nazywa się kot.png. Czy to na pewno PNG?', ['Tak, rozszerzenie to gwarantuje', 'Nie, sprawdź pierwsze bajty i rozmiar', 'Tak, przeglądarka to sprawdziła', 'Nie, PNG nie istnieje'], 'Nazwę i typ podaje klient, więc może skłamać. PNG zaczyna się bajtami 89 50 4E 47.'),
    72: Q('D', 'Odpowiedź z listą: sama tablica [ … ] czy obiekt {"items": […]}?', ['Tablica, bo krótsza', 'Tablica, bo JSON nie zna obiektów', 'Obojętnie, oba zapisy da się potem tak samo rozszerzyć', 'Obiekt, bo dopiszesz hasNext bez psucia klientów'], 'Do tablicy nie da się dodać informacji o stronach. Obiekt zostawia miejsce na przyszłość.'),
    73: Q('A', 'Do czego przydaje się pole z linkiem albo typem błędu, np. "code":"EMAIL_TAKEN"?', ['Program reaguje na kod, a nie na treść zdania', 'Skraca odpowiedź', 'Ukrywa błąd przed użytkownikiem', 'Zastępuje kod HTTP'], 'Komunikat możesz poprawić lub przetłumaczyć. Kod zostaje ten sam.'),
    74: Q('C', 'W odpowiedzi 500 jest pełny ślad stosu i SQL. Co z tym?', ['Dobrze, klient pomoże naprawić', 'Dobrze, jeśli opis błędu jest napisany po angielsku', 'Usuń, daj numer zdarzenia, a szczegóły do logu', 'Skróć do dziesięciu linii'], 'Ślad zdradza biblioteki, tabele i ścieżki. Po numerze znajdziesz go w logu.'),
    75: Q('B', 'Kolejka wiadomości: czy wysłać w niej całą encję?', ['Tak, odbiorca sam wybierze, czego potrzebuje', 'Nie, mały komunikat z ustalonym kształtem', 'Tak, w postaci toString()', 'Nie, wysłać połączenie do bazy'], 'Odbiorcy mogą być innymi programami. Zmiana klasy w środku nie powinna ich psuć.'),
    76: Q('D', 'Nadawca i odbiorca wdrażają nowe wersje o różnej porze. Co musi wytrzymać DTO?', ['Tylko polskie znaki', 'Zmianę hasła', 'Brak prądu', 'Brakujące i nadmiarowe pola'], 'Przez chwilę działają obie wersje. Nowe pola niech będą opcjonalne.'),
    77: Q('A', 'Record z polem Optional<String> phone w żądaniu. Czy to dobry pomysł?', ['Zwykle nie, wystarczy String, który może być null', 'Tak, rekordy wymagają Optional przy każdym możliwym braku', 'Tak, wtedy JSON jest krótszy', 'Nie, Optional nie istnieje w Javie'], 'Optional jest pomyślany jako wynik metody. W polach komplikuje JSON i nadal samo może być null.'),
    78: Q('C', 'Odpowiedź ma null w polu phone. Jak rozumie to klient?', ['Błąd serwera', 'Telefon to „null”', 'Umówcie się: brak numeru. Najlepiej zapisać to w opisie API', 'Trzeba pytać jeszcze raz'], 'Pominięcie pola i null bywają różnie rozumiane. Wybierz jedno i trzymaj się go wszędzie.'),
    79: Q('B', 'Opis API (OpenAPI) z czego się bierze?', ['Z zapytań SQL', 'Z klas żądań i odpowiedzi', 'Z logów', 'Z nazwy projektu'], 'Osobne DTO dają czysty opis. Encja wpisałaby tam też pola wewnętrzne.'),
    80: Q('D', 'Test kontraktu porównuje pola odpowiedzi z zapisaną listą. Padł po Twojej zmianie. Co robisz?', ['Usuwasz test', 'Zmieniasz listę bez zastanowienia', 'Uruchamiasz go drugi raz', 'Sprawdzasz, czy klienci zniosą tę zmianę'], 'Test spełnił zadanie: zatrzymał Cię na chwilę. Dopiero potem popraw kod albo listę.'),
    81: Q('A', 'Pole wyliczane „marża” w odpowiedzi administratora. Gdzie je policzyć?', ['Przy tworzeniu odpowiedzi albo w obiekcie z dziedziny', 'W przeglądarce, z przysłanego tam kosztu zakupu', 'W tabeli, ręcznie', 'W żądaniu klienta'], 'Odpowiedź może mieć pole, którego nie ma w żadnej tabeli.'),
    82: Q('C', 'Czy DTO powinno trafić do metody zapisującej w bazie?', ['Tak, bo wtedy oszczędza się jedną klasę w całym programie', 'Tak, bo ma id', 'Zwykle nie, zapis przyjmuje obiekt z dziedziny', 'Nie, baza przyjmuje tylko JSON'], 'Inaczej kształt strony decyduje o tabelach. W prostym programie bywa to świadomym skrótem.'),
    83: Q('B', 'Wspólna klasa bazowa BaseDto z id, createdAt i version dla wszystkich. Kłopot?', ['Klasy bazowe bardzo spowalniają program przy każdej odpowiedzi', 'Każda odpowiedź pokaże pola, których nie potrzebuje', 'JSON nie obsłuży dziedziczenia', 'Nie ma żadnego'], 'DTO ma być skrojone pod jedno zadanie. Trzy powtórzone pola są tańsze niż przypadkowy wyciek.'),
    84: Q('D', 'Sześć ekranów prosi o ten sam UserResponse, ale każdy o jedno pole więcej. Co zrobić?', ['Dodać wszystkie potrzebne pola do jednego', 'Usunąć ekrany', 'Wysyłać encję', 'Rozdzielić według potrzeb i praw dostępu'], 'Jeden rosnący rekord wróci do punktu wyjścia: wszyscy widzą wszystko.'),
    85: Q('A', 'Klient prosi o eksport danych konta (RODO). Co dołączysz?', ['Jego dane, bez skrótu hasła i uwag o innych osobach', 'Całą tabelę użytkowników, żeby niczego nie pominąć', 'Samo imię', 'Kod źródłowy'], 'Osobny rekord ExportResponse jasno pokazuje, co wychodzi. Zakres ustal z osobą od ochrony danych.'),
    86: Q('C', 'Rejestracja: hasło „kot”. Kto ma sprawdzić długość: DTO, encja czy baza?', ['Baza, bo ma VARCHAR', 'Encja, po skrócie', 'Sprawdzenie żądania, bo później jest już tylko skrót', 'Nikt'], 'Skrót każdego hasła ma tę samą długość. Po haszowaniu nie dowiesz się, że było krótkie.'),
    87: Q('B', 'Dlaczego sprawdzać też maksymalną długość hasła, np. 72 bajty dla bcrypt?', ['Bo długie hasła są słabe', 'Bo dalsze znaki są pomijane albo odrzucane', 'Bo JSON tnie tekst', 'Bo klient nie zapamięta dłuższego hasła'], 'Milion znaków obciążyłby też serwer. Podaj limit wprost w komunikacie.'),
    88: Q('D', 'Rekrutacja: „po co DTO, skoro mamy encję?”', ['Bo tak robią wszyscy', 'Żeby było więcej klas', 'Bo encja nie ma getterów', 'Żeby oddzielić umowę z klientem od budowy bazy'], 'Dodaj dwa przykłady: wyciek skrótu hasła i pole role w żądaniu.'),
    89: Q('A', 'Rekrutacja: „kiedy DTO jest przesadą?”', ['W małym programie bez zewnętrznego odbiorcy', 'Gdy API jest publiczne', 'Gdy encja ma hasło i dane osobowe klientów', 'Nigdy nie jest'], 'Warstwa ma rozwiązywać kłopot. Przy pierwszym API i tak ją dodasz.'),
    90: Q('C', 'Metoda register(String, String, String) czy register(CreateUserRequest)?', ['Trzy napisy, bo krócej', 'Trzy napisy, bo rekord nie ma nazw', 'Rekord, bo trudniej zamienić e-mail z imieniem', 'Obojętnie, kompilator sprawdzi oba'], 'Przy trzech String kompilator nie zauważy zamiany. Rekord nazywa pola i łatwo dodać czwarte.'),
    91: Q('B', 'Odpowiedź po utworzeniu: co warto oddać?', ['Pustą treść i kod 200', '201 z utworzonym obiektem i jego adresem', 'Całą listę wszystkich obiektów', 'Zapytanie SQL'], 'Klient od razu zna numer i to, co serwer uzupełnił, np. datę.'),
    92: Q('D', 'Pole createdAt w żądaniu. Czy je przyjąć?', ['Tak, klient wie najlepiej', 'Tak, ale jako tekst', 'Nie, daty są niedozwolone', 'Nie, czas zapisu ustala serwer'], 'Klient mógłby cofnąć datę zamówienia, żeby złapać starą promocję.'),
    93: Q('A', 'Masz żądanie z 12 polami, a 4 z nich to adres. Jak to ułożyć?', ['Osobny rekord AddressRequest w środku', 'Dwanaście osobnych parametrów', 'Jeden napis ze średnikami', 'Tablica Object[]'], 'JSON też dostanie zagnieżdżone "address": {…}, a sprawdzanie adresu użyjesz ponownie.'),
    94: Q('C', 'Dlaczego sprawdzenie formularza w przeglądarce nie wystarczy?', ['Przeglądarka nie zna liczb', 'JavaScript jest za wolny na sprawdzanie długich napisów', 'Żądanie można wysłać programem curl, bez formularza', 'Bo formularz nie ma pól'], 'W przeglądarce sprawdzasz dla wygody. Na serwerze dla bezpieczeństwa.'),
    95: Q('B', 'DTO trafiło do pamięci podręcznej. Czemu lepiej ono niż encja?', ['DTO nigdy się nie starzeje i nie trzeba go usuwać', 'Jest niezmienne i nie ciągnie połączenia ani list', 'Encji nie da się trzymać w mapie', 'DTO samo się odświeża'], 'O usuwaniu starych wpisów nadal musisz pamiętać.'),
    96: Q('D', 'Pole „płeć” w żądaniu sklepu z kubkami. Co zapytać najpierw?', ['Jaki typ w bazie', 'Czy jest w JSON', 'Czy zmieści się na stronie', 'Czy w ogóle jest potrzebne'], 'Danych, których nie zbierasz, nie da się wykraść. Wymaga tego też RODO.'),
    97: Q('A', 'Dwa błędy w jednym polu: puste i za krótkie. Ile komunikatów pokazać?', ['Jeden, najważniejszy: „podaj nazwę”', 'Oba, zawsze', 'Żadnego', 'Losowy'], 'else if wybiera pierwszy sensowny. „Za krótkie” przy pustym polu tylko przeszkadza.'),
    98: Q('C', 'Który zestaw jest najlepszy dla zmiany hasła?', ['userId, nowe hasło', 'Cała klasa User', 'Obecne hasło i nowe hasło', 'Samo „zmień”'], 'Obecne hasło chroni, gdy ktoś siądzie do otwartego komputera. Kim jest klient, wiesz z sesji.'),
    99: Q('B', 'Kontroler zwraca Map<String, Object>. Co tracisz wobec rekordu?', ['Szybkość bazy, bo Map wymaga dodatkowego zapytania SQL', 'Sprawdzanie nazw i typów przez kompilator oraz opis API', 'Możliwość zwrócenia liczby', 'Nic'], 'Literówka "naem" wyjdzie dopiero u klienta. Rekord też jest krótki.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Jedna klasa wystarczy do bazy, formularza i API, jeśli ma dużo pól', 'DTO pilnuje zasad firmy', 'Tajne pola najlepiej ukrywać w CSS', 'Osobne kształty na wejście i wyjście, tylko z potrzebnymi polami'], 'Czego klient nie może ustawić ani zobaczyć, tego nie ma w klasie.'),
  },
  grafiki: [
    { plik: 'q-rola', pytania: [2, 20, 21], svg: ['tabele', { title: 'Klient przysyła: name = Jan, role = ADMIN',
      alt: 'Gdy API przyjmuje klasę User, rola z żądania trafia do bazy. Gdy przyjmuje CreateUserRequest bez roli, zostaje USER.',
      tables: [{ name: 'co zapisze serwer', cols: ['pole', 'API przyjmuje User', 'API przyjmuje Request'], rows: [['name', 'Jan', 'Jan'], ['role', 'ADMIN', 'USER, ustala serwer']], cell: { '1,1': 'no', '1,2': 'ok' } }], note: 'W CreateUserRequest nie ma pola role, więc nie ma czego wypełnić.' }] },
    { plik: 'q-null', pytania: [13, 34, 35, 36], svg: ['tabele', { title: 'Trzy różne żądania zmiany opisu',
      alt: 'Brak pola oznacza bez zmian, null oznacza skasuj, wartość oznacza zmień. Zwykły rekord nie odróżnia dwóch pierwszych.',
      tables: [{ name: 'opis przed zmianą: „ładny”', cols: ['klient przysłał', 'chce', 'zwykły rekord widzi', 'mapa widzi'], rows: [['{ }', 'bez zmian', 'null', 'nie ma klucza'], ['{"opis": null}', 'skasować', 'null', 'klucz z null'], ['{"opis": "nowy"}', 'zmienić', '"nowy"', '"nowy"']], cell: { '0,2': 'no', '1,2': 'no', '0,3': 'ok', '1,3': 'ok' } }], note: 'Dwa czerwone pola wyglądają tak samo, a znaczą co innego.' }] },
    { plik: 'q-wersja', pytania: [30, 31, 32], svg: ['tabele', { title: 'Czy stara aplikacja klienta przeżyje zmianę?',
      alt: 'Dodanie pola jest bezpieczne. Usunięcie pola, zmiana nazwy i zmiana typu psują starego klienta.',
      tables: [{ name: 'aplikacja czyta id i firstName', cols: ['zmiana w odpowiedzi', 'co widzi stary klient', 'wynik'], rows: [['dochodzi avatar', 'pomija nieznane pole', 'działa'], ['firstName znika', 'puste imię', 'zepsuta'], ['firstName to teraz name', 'puste imię', 'zepsuta'], ['id: 7 to teraz "u-7"', 'tekst zamiast liczby', 'zepsuta']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no', '3,2': 'no' } }], note: 'Nazwę zmieniaj w dwóch krokach: dodaj nową, a starą usuń po czasie.' }] },
    { plik: 'q-kody', pytania: [18, 39, 40], svg: ['tabele', { title: 'Jaki kod dostanie klient?',
      alt: 'Dobre dane dają 201, zły formularz 400, zajęty adres 409, awaria serwera 500.',
      tables: [{ name: 'rejestracja', cols: ['co się stało', 'kod', 'kto ma coś zrobić'], rows: [['konto założone', '201', 'nikt'], ['brak hasła', '400', 'klient poprawia pola'], ['adres zajęty', '409', 'klient podaje inny'], ['baza nie działa', '500', 'my']], cell: { '0,1': 'ok', '1,1': 'host', '2,1': 'host', '3,1': 'no' } }], note: '4xx: popraw żądanie. 5xx: to nasz kłopot.' }] },
    { plik: 'q-lista', pytania: [8, 9], svg: ['tabele', { title: 'Lista w rekordzie: ta sama czy kopia?', arrow: false,
      alt: 'Rekord bez kopii widzi element b dodany później. Rekord z List.copyOf nadal ma tylko a.',
      tables: [{ name: 'record Order(List items)', cols: ['krok', 'order.items()'], rows: [['utworzenie', '[a]'], ['items.add("b")', '[a, b]']], cell: { '1,1': 'no' } }, { name: 'z List.copyOf(items)', cols: ['krok', 'order.items()'], rows: [['utworzenie', '[a]'], ['items.add("b")', '[a]']], tone: 'ok', cell: { '1,1': 'ok' } }], note: 'Rekord chroni pole, ale nie zawartość listy.' }] },
  ],
};
