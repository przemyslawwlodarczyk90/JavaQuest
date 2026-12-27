// 09/18 model domenowy: obiekt pilnuje regul, wartosc a encja, Money, stany, agregat, odtwarzanie z bazy, zdarzenia, specyfikacje
const { A, M, J, tab, Q } = require('./_09_wspolne.cjs');
const BD = ['java.math.BigDecimal'];
const MONEY = `record Money(BigDecimal amount, String currency) {
    Money {
        Objects.requireNonNull(currency, "brak waluty");
        amount = amount.setScale(2, RoundingMode.HALF_UP); // 5 i 5.00 to teraz ta sama kwota
    }

    static Money pln(String amount) {
        return new Money(new BigDecimal(amount), "PLN");
    }

    Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Nie dodam " + other.currency + " do " + currency);
        return new Money(amount.add(other.amount), currency);
    }

    Money times(int count) {
        return new Money(amount.multiply(BigDecimal.valueOf(count)), currency);
    }

    @Override
    public String toString() {
        return amount + " " + currency;
    }
}

`;
const MI = ['java.math.BigDecimal', 'java.math.RoundingMode', 'java.util.Objects'];
const TRY = `static void attempt(String name, Runnable action) {
    try {
        action.run();
        System.out.println(name + ": udało się");
    } catch (RuntimeException e) {
        System.out.println(name + ": " + e.getMessage());
    }
}

`;
const CART = `record Product(int id, String name, int price) {
}

record Item(Product product, int quantity) {
    int value() {
        return product.price() * quantity;
    }
}

static class Cart {
    private final List<Item> items = new ArrayList<>();

    void add(Product product, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Ilość musi być dodatnia: " + quantity);
        items.add(new Item(product, quantity));
    }

    int total() {
        return items.stream().mapToInt(Item::value).sum();
    }

    List<Item> items() {
        return List.copyOf(items); // na zewnątrz tylko kopia
    }
}

`;
const STATUS = `enum Status { NOWE, OPLACONE, WYSLANE, ANULOWANE }

static class Order {
    private Status status = Status.NOWE;

    void pay() {
        move(Status.NOWE, Status.OPLACONE);
    }

    void ship() {
        move(Status.OPLACONE, Status.WYSLANE);
    }

    private void move(Status from, Status to) {
        if (status != from) throw new IllegalStateException("Nie można przejść z " + status + " do " + to);
        status = to;
    }

    Status status() {
        return status;
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Umiesz już zamienić wiersz w obiekt. Teraz pytanie: co ten obiekt ma umieć? Zamówienie z minus trzema kubkami nie powinno w ogóle powstać. W tej lekcji zbudujesz klasy, które same pilnują swoich zasad.' },
    { naglowek: 'Czym jest model domenowy', nowyNaglowek: 'Na czym polega model domenowy', tekst: 'Domena to temat, którym zajmuje się program: sklep, szkoła, przychodnia. Model domenowy to klasy opisujące ten temat jego słowami: zamówienie, pozycja, kwota. Mają dane i zasady, np. „opłaconego zamówienia nie można zmienić”. O tabelach nic nie wiedzą.' },
    { naglowek: 'Model domenowy jako mapa vs terytorium', nowyNaglowek: 'Automat z napojami', tekst: 'Automat ma w środku monety i puszki, ale nie sięgasz tam ręką. Naciskasz przycisk, a on sprawdza, czy zapłacono i czy jest puszka. Gdyby klapa była otwarta, każdy musiałby sam pamiętać o zapłacie. Dobra klasa działa jak zamknięty automat: ma przyciski, a nie otwartą klapę.' },
    { naglowek: 'Jedna klasa domenowa, różne pochodzenie danych', nowyNaglowek: 'Worek na dane i obiekt z zasadami', tekst: 'Ta sama zasada „ilość większa od zera” w dwóch wersjach:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'Kto pilnuje, żeby ilość była dodatnia?', arrow: false,
      alt: 'Przy worku na dane formularz i import sprawdzają zasadę, a panel administratora zapomniał. Przy obiekcie z metodą add sprawdza zawsze sam koszyk.',
      tables: [{ name: 'koszyk z setItems()', cols: ['kto dodaje', 'sprawdza?'], rows: [['formularz', 'tak'], ['import', 'tak'], ['panel admina', 'zapomniał']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }, { name: 'koszyk z add()', cols: ['kto dodaje', 'sprawdza?'], rows: [['formularz', 'koszyk'], ['import', 'koszyk'], ['panel admina', 'koszyk']], tone: 'ok', cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok' } }], note: 'Po prawej nie da się zapomnieć, bo innej drogi nie ma.' }] } },
    { naglowek: 'Budowa modelu domenowego', nowyNaglowek: 'Praktyka: koszyk, który liczy i pilnuje', tekst: 'Lista jest prywatna. Dodać można tylko przez `add()`, a na zewnątrz wychodzi kopia:', kod: `class Cart {
    private final List<Item> items = new ArrayList<>();

    void add(Product product, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Ilość musi być dodatnia: " + quantity);
        items.add(new Item(product, quantity));
    }

    int total() {
        return items.stream().mapToInt(Item::value).sum();
    }

    List<Item> items() {
        return List.copyOf(items);
    }
}` },
    { naglowek: 'Bogaty model: metody biznesowe zamiast worka na dane', nowyNaglowek: 'Praktyka: wartość, którą się wymienia', tekst: 'Kwota nie ma numeru. Dwa razy 5 zł to ta sama kwota. Rekord sam porówna pola, a dodawanie tworzy nową kwotę:', kod: `record Money(BigDecimal amount, String currency) {
    Money {
        amount = amount.setScale(2, RoundingMode.HALF_UP);
    }

    Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Różne waluty");
        return new Money(amount.add(other.amount), currency);
    }
}` },
    { naglowek: 'Dlaczego model domenowy jest niezależny od bazy danych', nowyNaglowek: 'Droga zamówienia', tekst: 'Zamówienie przechodzi przez stany. Każda strzałka to jedna metoda:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Stany zamówienia',
      alt: 'Nowe zamówienie po pay staje się opłacone, po ship wysłane, a po deliver dostarczone.',
      steps: [{ code: 'NOWE', lines: ['można dodawać', 'pozycje'], tone: 'net' }, { code: 'OPLACONE', lines: ['po pay(),', 'lista zamknięta'], tone: 'host' }, { code: 'WYSLANE', lines: ['po ship(),', 'bez anulowania'], tone: 'host' }, { code: 'DOSTARCZONE', lines: ['po deliver(),', 'koniec drogi'], tone: 'ok' }], note: 'ship() na nowym zamówieniu rzuca wyjątek, bo takiej strzałki nie ma.' }] } },
    { naglowek: 'Value object, tożsamość encji i maszyna stanów', nowyNaglowek: 'Encja i wartość', tekst: '- Encja ma numer. Klient nr 7 po zmianie nazwiska to nadal ten sam klient.\n- Wartość nie ma numeru: kwota, adres, e-mail. Zmieniasz ją, wstawiając nową.\n- Encje porównuj po numerze, a wartości po wszystkich polach.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zasady sklepu, banku, wypożyczalni.\n- Klasy z `@Entity` w Hibernate też mogą mieć zasady w środku.\n- Testy: zasady sprawdzasz bez bazy, w milisekundach.\n- Rozmowa z klientem: metody nazywają się tak, jak mówi firma.' },
    { naglowek: 'Pułapka: anemiczny model z rozproszoną walidacją', nowyNaglowek: 'Pułapki', tekst: '- `setStatus()` pozwala ominąć każdą zasadę.\n- `getItems()` oddające prawdziwą listę to otwarta klapa.\n- `equals()` po wszystkich polach encji: po zmianie nazwiska klient ginie w `HashSet`.\n- Zapytanie SQL w klasie zamówienia: nie przetestujesz jej bez bazy.\n- Jedna klasa na wszystko, z czterdziestoma polami.' },
    { naglowek: 'Walidacja rozproszona po stronie wywołującej', nowyNaglowek: 'Źle: zasada u każdego osobno', tekst: 'Wystarczy, że jedno miejsce zapomni o `if`:', kod: `class Order {
    private List<Item> items = new ArrayList<>();
    private String status;

    List<Item> getItems() { return items; }           // prawdziwa lista
    void setStatus(String status) { this.status = status; } // dowolny napis
}

if (quantity > 0) order.getItems().add(item);          // formularz pamięta
order.getItems().add(item);                            // import nie pamięta
order.setStatus("wysłane");                            // a czy było opłacone?` },
    { naglowek: 'Poprawka: walidacja wewnątrz metody addItem', nowyNaglowek: 'Dobrze: zasada w jednym miejscu', tekst: 'Metoda mówi, co się dzieje, i sama sprawdza, czy wolno:', kod: `class Order {
    private final List<Item> items = new ArrayList<>();
    private Status status = Status.NOWE;

    void add(Product product, int quantity) {
        if (status != Status.NOWE) throw new IllegalStateException("Zamówienie jest już " + status);
        if (quantity <= 0) throw new IllegalArgumentException("Ilość: " + quantity);
        items.add(new Item(product, quantity));
    }

    void pay() {
        if (items.isEmpty()) throw new IllegalStateException("Puste zamówienie");
        if (status != Status.NOWE) throw new IllegalStateException("Zamówienie jest już " + status);
        status = Status.OPLACONE;
    }
}` },
    { naglowek: 'Kiedy bogaty model, kiedy value object, kiedy Specification', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Są zasady: klasa z metodami.\n- Sama wartość: rekord z kontrolą w konstruktorze.\n- Kilka znanych stanów: `enum` i metody przejść.\n- Zwykła lista do pokazania: prosty rekord bez zasad.\n- Warunki, które się łączy: `Predicate` z `and` i `or`.' },
    { naglowek: 'Podsumowanie', tekst: 'Klasa z dziedziny trzyma dane razem z zasadami. Zamiast `setStatus` daj `pay()` i `ship()`. Listy oddawaj jako kopie. Encję poznajesz po numerze, a wartość po zawartości. O bazie ta klasa nie wie, więc sprawdzisz ją zwykłym testem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób rekord książki i sprawdź, czy dwie książki z tymi samymi danymi są równe.', hint: 'Rekord porównuje wszystkie pola.', solution: A(`record Book(long id, String title, String author, BigDecimal price) {
}

`, `Book first = new Book(1, "Lalka", "Prus", new BigDecimal("39.90"));
Book same = new Book(1, "Lalka", "Prus", new BigDecimal("39.90"));
System.out.println(first);
System.out.println("equals: " + first.equals(same) + ", ==: " + (first == same)); // true, false
System.out.println("39.9 zamiast 39.90: " + first.equals(new Book(1, "Lalka", "Prus", new BigDecimal("39.9")))); // false`, 'Exception', BD) },
    2: { prompt: 'Zrób klienta, który sam wie, czy należy mu się rabat.', hint: 'Próg jako stała w klasie, nie w miejscu użycia.', solution: A(`static class Customer {
    private static final int DISCOUNT_FROM = 1000;
    private final String name;
    private int spent;

    Customer(String name) {
        this.name = name;
    }

    void bought(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Kwota musi być dodatnia");
        spent += amount;
    }

    boolean hasDiscount() {
        return spent >= DISCOUNT_FROM;
    }
}

`, `Customer anna = new Customer("Anna");
anna.bought(999);
System.out.println(anna.name + " " + anna.hasDiscount()); // false
anna.bought(1);
System.out.println(anna.name + " " + anna.hasDiscount()); // true, dokładnie na granicy`) },
    3: { prompt: 'Dodaj do produktu metodę liczącą wartość zapasu w magazynie.', hint: 'price.multiply(BigDecimal.valueOf(ilość)).', solution: A(`record Product(String name, BigDecimal price, int stock) {
    BigDecimal stockValue() {
        return price.multiply(BigDecimal.valueOf(stock));
    }
}

`, `List<Product> products = List.of(new Product("kubek", new BigDecimal("19.90"), 10), new Product("talerz", new BigDecimal("25.00"), 0));
for (Product product : products) System.out.println(product.name() + ": " + product.stockValue()); // 199.00 i 0.00
System.out.println("razem " + products.stream().map(Product::stockValue).reduce(BigDecimal.ZERO, BigDecimal::add));`, 'Exception', BD) },
    4: { prompt: 'Nie pozwól utworzyć produktu z pustą nazwą albo ceną zero. Sprawdź trzy próby.', hint: 'Konstruktor rekordu bez nawiasów z parametrami.', solution: A(TRY + `record Product(String name, int price) {
    Product {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("Brak nazwy");
        if (price <= 0) throw new IllegalArgumentException("Cena musi być dodatnia: " + price);
        name = name.strip(); // przy okazji porządek
    }
}

`, `attempt("dobry", () -> System.out.println(new Product("  kubek ", 20)));
attempt("bez nazwy", () -> new Product(" ", 20));
attempt("za darmo", () -> new Product("kubek", 0));`) },
    5: { prompt: 'Zbuduj koszyk, do którego nie da się dodać zera ani liczby ujemnej.', hint: 'Sprawdzenie w metodzie add().', solution: A(TRY + CART, `Cart cart = new Cart();
Product mug = new Product(1, "kubek", 20);
attempt("dwa kubki", () -> cart.add(mug, 2));
attempt("zero", () -> cart.add(mug, 0));
attempt("minus trzy", () -> cart.add(mug, -3));
System.out.println(cart.items());`) },
    6: { prompt: 'Policz wartość koszyka. Sprawdź też pusty.', hint: 'Każda pozycja liczy swoją wartość, a koszyk je dodaje.', solution: A(CART, `Cart cart = new Cart();
System.out.println("pusty: " + cart.total()); // 0
cart.add(new Product(1, "kubek", 20), 3);
cart.add(new Product(2, "talerz", 25), 2);
System.out.println("pełny: " + cart.total()); // 110`) },
    7: { prompt: 'Dodaj koszykowi pytanie o darmową dostawę od 200 zł i podpowiedź, ile brakuje.', hint: 'Sprawdź 199, 200 i 201.', solution: A(`record Delivery(int total) { // sama zasada, bez reszty koszyka
    static final int FREE_FROM = 200;

    boolean isFree() {
        return total >= FREE_FROM;
    }

    int missing() {
        return Math.max(0, FREE_FROM - total);
    }
}

`, `for (int total : new int[]{0, 199, 200, 201}) {
    Delivery delivery = new Delivery(total);
    System.out.println(total + ": za darmo " + delivery.isFree() + ", brakuje " + delivery.missing());
}`) },
    8: { prompt: 'Utwórz ten sam produkt trzema drogami: ręcznie, z wiersza CSV i z bazy. Sprawdź, że są równe.', hint: 'Klasa Product nie zna żadnego z tych źródeł.', solution: M("CREATE TABLE produkty (id INT, nazwa VARCHAR(10), cena INT); INSERT INTO produkty VALUES (1, 'kubek', 20);", `Product byHand = new Product(1, "kubek", 20);
String[] parts = "1;kubek;20".split(";");
Product fromCsv = new Product(Integer.parseInt(parts[0]), parts[1], Integer.parseInt(parts[2]));
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM produkty")) {
    row.next();
    Product fromDatabase = new Product(row.getInt("id"), row.getString("nazwa"), row.getInt("cena"));
    System.out.println(byHand.equals(fromCsv) && byHand.equals(fromDatabase)); // true
}`, `record Product(int id, String name, int price) {
}

`) },
    9: { prompt: 'Zrób rezerwację, w której wyjazd musi być po przyjeździe, a liczba nocy liczy się sama.', hint: 'ChronoUnit.DAYS.between.', solution: A(TRY + `record Stay(LocalDate from, LocalDate to) {
    Stay {
        if (!to.isAfter(from)) throw new IllegalArgumentException("Wyjazd musi być po przyjeździe");
    }

    long nights() {
        return ChronoUnit.DAYS.between(from, to); // liczona, więc nigdy się nie rozjedzie z datami
    }
}

`, `System.out.println(new Stay(LocalDate.of(2026, 2, 27), LocalDate.of(2026, 3, 2)).nights()); // 3
attempt("ten sam dzień", () -> new Stay(LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 1)));
attempt("na odwrót", () -> new Stay(LocalDate.of(2026, 5, 3), LocalDate.of(2026, 5, 1)));`, 'Exception', ['java.time.LocalDate', 'java.time.temporal.ChronoUnit']) },
    10: { prompt: 'Porównaj adres jako rekord i jako klasę z setterem, gdy dwóch klientów ma ten sam adres.', hint: 'Zmiana u jednego nie może zmienić drugiego.', solution: A(`record Address(String street, String city) {
    Address withStreet(String other) {
        return new Address(other, city);
    }
}

static class MutableAddress {
    String street;

    MutableAddress(String street) {
        this.street = street;
    }
}

`, `MutableAddress shared = new MutableAddress("Długa 5");
MutableAddress anna = shared, olek = shared;
anna.street = "Krótka 1";
System.out.println("klasa: Olek mieszka przy " + olek.street); // Krótka 1, choć się nie przeprowadził
Address address = new Address("Długa 5", "Lublin");
Address annas = address, oleks = address;
annas = annas.withStreet("Krótka 1"); // nowy obiekt
System.out.println("rekord: Olek mieszka przy " + oleks.street() + ", Anna przy " + annas.street());`) },
    11: { prompt: 'Zbuduj wypożyczenie książki: termin, sprawdzenie spóźnienia i kara za dzień.', hint: 'Dzisiejszą datę podaj z zewnątrz, wtedy łatwo to sprawdzić.', solution: A(`record Loan(String book, String member, LocalDate due) {
    private static final int FINE_PER_DAY = 2;

    static Loan start(String book, String member, LocalDate today) {
        return new Loan(book, member, today.plusDays(30));
    }

    long daysLate(LocalDate today) {
        return Math.max(0, ChronoUnit.DAYS.between(due, today));
    }

    long fine(LocalDate today) {
        return daysLate(today) * FINE_PER_DAY;
    }
}

`, `LocalDate day = LocalDate.of(2026, 3, 1);
Loan loan = Loan.start("Lalka", "Anna", day);
System.out.println("termin " + loan.due());                                   // 2026-03-31
System.out.println("w terminie: " + loan.fine(loan.due()));                   // 0
System.out.println("trzy dni później: " + loan.fine(loan.due().plusDays(3))); // 6`, 'Exception', ['java.time.LocalDate', 'java.time.temporal.ChronoUnit']) },
    12: { prompt: 'Trzymaj cenę w groszach, a pokazuj w złotych. Nie ujawniaj, jak jest zapisana.', hint: 'BigDecimal.valueOf(grosze, 2).', solution: A(`static final class Price {
    private final long grosze; // szczegół, o którym nikt z zewnątrz nie wie

    private Price(long grosze) {
        if (grosze < 0) throw new IllegalArgumentException("Cena nie może być ujemna");
        this.grosze = grosze;
    }

    static Price of(String text) {
        return new Price(new BigDecimal(text).movePointRight(2).longValueExact()); // 1.999 rzuci wyjątek
    }

    Price plus(Price other) {
        return new Price(Math.addExact(grosze, other.grosze));
    }

    BigDecimal amount() {
        return BigDecimal.valueOf(grosze, 2);
    }
}

`, `System.out.println(Price.of("0.10").plus(Price.of("0.20")).amount()); // 0.30, bez błędu jak w double
try {
    Price.of("1.999");
} catch (ArithmeticException e) {
    System.out.println("1.999: części grosza nie ma");
}`, 'Exception', BD) },
    13: { prompt: 'Zrób konto, z którego nie da się wypłacić więcej, niż jest.', hint: 'Najpierw sprawdź, potem zmień.', solution: A(TRY + `static class Account {
    private int balance;

    void deposit(int amount) {
        requirePositive(amount);
        balance += amount;
    }

    void withdraw(int amount) {
        requirePositive(amount); // minus 50 z wypłaty dodałoby pieniądze
        if (amount > balance) throw new IllegalStateException("Masz " + balance + ", chcesz " + amount);
        balance -= amount;
    }

    private static void requirePositive(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Kwota musi być dodatnia: " + amount);
    }
}

`, `Account account = new Account();
account.deposit(100);
attempt("wypłata 100", () -> account.withdraw(100));
attempt("wypłata 1", () -> account.withdraw(1));
attempt("wypłata -50", () -> account.withdraw(-50));
System.out.println("saldo " + account.balance); // 0`) },
    14: { prompt: 'Zrób zamówienie ze stanami. Wysłać wolno tylko opłacone.', hint: 'Jedna prywatna metoda sprawdza stan początkowy.', solution: A(TRY + STATUS, `Order order = new Order();
attempt("wysyłka nowego", order::ship);
attempt("płatność", order::pay);
attempt("druga płatność", order::pay);
attempt("wysyłka", order::ship);
System.out.println(order.status());`) },
    15: { prompt: 'Zrób kwotę z walutą. Dodawanie różnych walut ma się nie udać.', hint: 'Rekord z metodą plus.', solution: A(TRY + MONEY, `System.out.println(Money.pln("19.99").plus(Money.pln("0.01"))); // 20.00 PLN
System.out.println(Money.pln("5").equals(Money.pln("5.00")));   // true dzięki setScale
attempt("złote i euro", () -> Money.pln("5").plus(new Money(BigDecimal.ONE, "EUR")));`, 'Exception', MI) },
    16: { prompt: 'Zrób drużynę i zawodników. Zawodnik ma mieć zawsze poprawną drużynę po obu stronach.', hint: 'Tylko drużyna zmienia oba końce związku.', solution: A(`static class Player {
    final String name;
    final int age;
    private Team team; // ustawia go wyłącznie Team

    Player(String name, int age) {
        this.name = name;
        this.age = age;
    }
}

static class Team {
    final String name;
    private final List<Player> players = new ArrayList<>();

    Team(String name) {
        this.name = name;
    }

    void join(Player player) {
        if (player.team == this) return;
        if (player.team != null) player.team.players.remove(player); // wypisz ze starej
        players.add(player);
        player.team = this;
    }

    OptionalDouble averageAge() {
        return players.stream().mapToInt(p -> p.age).average(); // pusta drużyna nie ma średniej
    }
}

`, `Team red = new Team("czerwoni"), blue = new Team("niebiescy");
Player ola = new Player("Ola", 12);
red.join(ola);
red.join(new Player("Jan", 15));
System.out.println(red.averageAge()); // 13.5
blue.join(ola);
System.out.println(ola.team.name + ", czerwonych " + red.players.size() + ", niebieskich " + blue.players.size()); // niebiescy, 1, 1
System.out.println(new Team("nowi").averageAge());`, 'Exception', ['java.util.OptionalDouble']) },
    17: { prompt: 'Porównuj klientów po numerze. Pokaż, co psuje porównywanie po nazwisku w HashSet.', hint: 'hashCode zmienia się razem z nazwiskiem i element ginie.', solution: A(`static class ByName {
    String name;

    ByName(String name) {
        this.name = name;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof ByName that && name.equals(that.name);
    }

    @Override
    public int hashCode() {
        return name.hashCode();
    }
}

static class ById {
    final int id;
    String name;

    ById(int id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof ById that && id == that.id;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(id);
    }
}

`, `ByName bad = new ByName("Nowak");
Set<ByName> badSet = new HashSet<>(Set.of(bad));
bad.name = "Kowalska"; // ślub
System.out.println("po nazwisku: " + badSet.contains(bad)); // false, choć tam jest
ById good = new ById(7, "Nowak");
Set<ById> goodSet = new HashSet<>(Set.of(good));
good.name = "Kowalska";
System.out.println("po numerze: " + goodSet.contains(good)); // true`, 'Exception', ['java.util.HashSet', 'java.util.Set']) },
    18: { prompt: 'Dodaj koszykowi pytanie o pozycje droższe niż podana kwota i o najdroższą.', hint: 'Najdroższej może nie być, więc Optional.', solution: A(CART.replace('    List<Item> items() {', `    List<Item> above(int limit) {
        return items.stream().filter(item -> item.value() > limit).toList();
    }

    Optional<Item> mostExpensive() {
        return items.stream().max(Comparator.comparingInt(Item::value));
    }

    List<Item> items() {`), `Cart cart = new Cart();
System.out.println(cart.mostExpensive()); // Optional.empty
cart.add(new Product(1, "kubek", 20), 1);
cart.add(new Product(2, "garnek", 120), 1);
cart.add(new Product(3, "talerz", 25), 4);
cart.above(50).forEach(System.out::println);
System.out.println(cart.mostExpensive().orElseThrow().product().name()); // garnek`, 'Exception', ['java.util.Comparator']) },
    19: { prompt: 'Pokaż, że z zewnątrz nie da się zmienić listy pozycji. Porównaj kopię z widokiem.', hint: 'List.copyOf to stan z tej chwili, a unmodifiableList pokazuje późniejsze zmiany.', solution: A('', `List<String> inside = new ArrayList<>(List.of("kubek"));
List<String> copy = List.copyOf(inside);
List<String> view = Collections.unmodifiableList(inside);
for (List<String> outside : List.of(copy, view)) {
    try {
        outside.add("oszustwo");
    } catch (UnsupportedOperationException e) {
        System.out.println("nie wolno dodać");
    }
}
inside.add("talerz");
System.out.println("kopia " + copy + ", widok " + view); // [kubek], [kubek, talerz]`, 'Exception', ['java.util.Collections']) },
    20: { prompt: 'Przyjmij sposób liczenia rabatu z zewnątrz i sprawdź trzy różne.', hint: 'Interfejs z jedną metodą i lambdy. Wynik nie może spaść poniżej zera.', solution: A(`interface Discount {
    int apply(int total);
}

record Order(int total) {
    int toPay(Discount discount) {
        return Math.max(0, discount.apply(total)); // zasada zamówienia, nie rabatu
    }
}

`, `Map<String, Discount> discounts = new LinkedHashMap<>();
discounts.put("brak", total -> total);
discounts.put("10 procent", total -> total - total / 10);
discounts.put("kupon 50 zł", total -> total - 50);
for (int total : new int[]{200, 30}) {
    discounts.forEach((name, discount) -> System.out.println(total + ", " + name + ": " + new Order(total).toPay(discount)));
}`) },
    21: { prompt: 'Zbuduj koszyk z kilkoma zasadami: powtórzony produkt zwiększa ilość, najwyżej 3 różne, zakup od 20 zł.', hint: 'LinkedHashMap produktu na ilość i merge.', solution: A(TRY + `record Product(String name, int price) {
}

static class Cart {
    private final Map<Product, Integer> items = new LinkedHashMap<>();

    void add(Product product, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Ilość: " + quantity);
        if (!items.containsKey(product) && items.size() == 3) throw new IllegalStateException("Najwyżej 3 różne produkty");
        items.merge(product, quantity, Integer::sum);
    }

    int total() {
        return items.entrySet().stream().mapToInt(e -> e.getKey().price() * e.getValue()).sum();
    }

    void checkout() {
        if (total() < 20) throw new IllegalStateException("Zakupy od 20 zł, masz " + total());
    }
}

`, `Cart cart = new Cart();
Product pen = new Product("długopis", 3);
cart.add(pen, 2);
attempt("zakup", cart::checkout);
cart.add(pen, 1);
System.out.println(cart.items.values()); // [3], jedna pozycja
cart.add(new Product("zeszyt", 6), 2);
cart.add(new Product("gumka", 2), 1);
attempt("czwarty produkt", () -> cart.add(new Product("linijka", 4), 1));
attempt("więcej długopisów", () -> cart.add(pen, 1));
attempt("zakup", cart::checkout);
System.out.println(cart.total());`) },
    22: { prompt: 'Użyj Money w całym zamówieniu: ceny pozycji, suma i podział rachunku na trzy osoby bez gubienia grosza.', hint: 'Resztę z dzielenia rozdaj po groszu.', solution: A(MONEY + `static List<Money> split(Money money, int people) {
    long grosze = money.amount().movePointRight(2).longValueExact();
    List<Money> parts = new ArrayList<>();
    for (int i = 0; i < people; i++) {
        long part = grosze / people + (i < grosze % people ? 1 : 0);
        parts.add(new Money(BigDecimal.valueOf(part, 2), money.currency()));
    }
    return parts;
}

`, `Money total = Money.pln("0");
for (Money line : List.of(Money.pln("19.99").times(3), Money.pln("40.03"))) total = total.plus(line); // plus oddaje nową kwotę
System.out.println(total);                 // 100.00 PLN
List<Money> parts = split(total, 3);
System.out.println(parts);                 // 33.34, 33.33, 33.33
System.out.println(parts.stream().reduce(Money.pln("0"), Money::plus)); // znowu 100.00`, 'Exception', MI) },
    23: { prompt: 'Niech zamówienie zapamiętuje, co się wydarzyło. Zdarzenia odbiera się raz.', hint: 'Lista zdarzeń i metoda, która ją oddaje i czyści.', solution: A(`record OrderShipped(int orderId, String when) {
}

static class Order {
    private final int id;
    private boolean shipped;
    private final List<Object> events = new ArrayList<>();

    Order(int id) {
        this.id = id;
    }

    void ship(String when) {
        if (shipped) return; // drugi raz nic nowego się nie stało
        shipped = true;
        events.add(new OrderShipped(id, when)); // nie wysyła maila, tylko mówi, co zaszło
    }

    List<Object> pullEvents() {
        List<Object> result = List.copyOf(events);
        events.clear();
        return result;
    }
}

`, `Order order = new Order(7);
order.ship("2026-03-01");
order.ship("2026-03-02");
for (Object event : order.pullEvents()) System.out.println("mail do klienta: " + event);
System.out.println("zostało " + order.pullEvents().size()); // 0`) },
    24: { prompt: 'Napisz karę za spóźnioną fakturę dwa razy: w osobnej klasie pomocniczej i w fakturze.', hint: 'W pierwszej wersji ktoś policzy karę po swojemu.', solution: A(`static class InvoiceBag { // sam worek
    int amount;
    LocalDate due;
}

static class InvoiceUtils {
    static int penalty(InvoiceBag invoice, LocalDate today) {
        return today.isAfter(invoice.due) ? invoice.amount / 10 : 0;
    }
}

record Invoice(int amount, LocalDate due) {
    Invoice {
        if (amount <= 0) throw new IllegalArgumentException("Kwota: " + amount);
        Objects.requireNonNull(due, "Brak terminu");
    }

    int penalty(LocalDate today) {
        return today.isAfter(due) ? amount / 10 : 0;
    }
}

`, `LocalDate today = LocalDate.of(2026, 3, 2);
InvoiceBag bag = new InvoiceBag();
bag.amount = 500; // o terminie zapomniano
try {
    System.out.println(InvoiceUtils.penalty(bag, today));
} catch (NullPointerException e) {
    System.out.println("worek: błąd dopiero przy liczeniu");
}
try {
    new Invoice(500, null);
} catch (NullPointerException e) {
    System.out.println("faktura: " + e.getMessage() + ", od razu przy tworzeniu");
}
System.out.println(new Invoice(500, today.minusDays(1)).penalty(today)); // 50`, 'Exception', ['java.time.LocalDate', 'java.util.Objects']) },
    25: { prompt: 'Rozdziel tworzenie nowego zamówienia od odtwarzania starego z bazy.', hint: 'Dwie metody statyczne: create i restore. Konstruktor prywatny.', solution: M("CREATE TABLE zamowienia (nr INT, status VARCHAR(10)); INSERT INTO zamowienia VALUES (5, 'WYSLANE');", `Order fresh = Order.create(6);
System.out.println(fresh.id + " " + fresh.status); // zawsze NOWE
try (Statement statement = connection.createStatement(); ResultSet row = statement.executeQuery("SELECT * FROM zamowienia")) {
    row.next();
    Order old = Order.restore(row.getInt("nr"), Status.valueOf(row.getString("status")));
    System.out.println(old.id + " " + old.status); // bez przechodzenia przez pay() i ship()
}`, `enum Status { NOWE, OPLACONE, WYSLANE }

static class Order {
    final int id;
    private final Status status;

    private Order(int id, Status status) {
        this.id = id;
        this.status = status;
    }

    static Order create(int id) {
        return new Order(id, Status.NOWE);
    }

    static Order restore(int id, Status status) { // używa tylko warstwa bazy
        return new Order(id, status);
    }
}

`) },
    26: { prompt: 'Zapisz warunki jako osobne reguły z nazwami i połącz je przez i, lub oraz nie.', hint: 'Predicate ma and, or i negate.', solution: A(`record Order(int id, int total, boolean vip) {
    static Predicate<Order> above(int limit) {
        return order -> order.total() > limit;
    }

    static Predicate<Order> fromVip() {
        return Order::vip;
    }
}

static List<Integer> ids(List<Order> orders, Predicate<Order> rule) {
    return orders.stream().filter(rule).map(Order::id).toList();
}

`, `List<Order> orders = List.of(new Order(1, 600, false), new Order(2, 100, true), new Order(3, 900, true), new Order(4, 50, false));
System.out.println("duże i VIP: " + ids(orders, Order.above(500).and(Order.fromVip())));  // [3]
System.out.println("duże lub VIP: " + ids(orders, Order.above(500).or(Order.fromVip()))); // [1, 2, 3]
System.out.println("nie VIP: " + ids(orders, Order.fromVip().negate()));                  // [1, 4]`, 'Exception', ['java.util.function.Predicate']) },
    27: { prompt: 'Wypisz to samo zamówienie jako krótką linię i jako paragon, bez dokładania napisów do klasy zamówienia.', hint: 'Osobne metody, które czytają zamówienie.', solution: A(CART + `static String line(Cart cart) {
    return cart.items().size() + " poz., razem " + cart.total() + " zł";
}

static String receipt(Cart cart) {
    StringBuilder text = new StringBuilder("PARAGON\\n");
    for (Item item : cart.items()) {
        text.append("%-8s %2d x %3d = %4d%n".formatted(item.product().name(), item.quantity(), item.product().price(), item.value()));
    }
    return text.append("RAZEM ").append(cart.total()).toString();
}

`, `Cart cart = new Cart();
cart.add(new Product(1, "kubek", 20), 2);
cart.add(new Product(2, "garnek", 120), 1);
System.out.println(line(cart));
System.out.println(receipt(cart)); // nowy wygląd nie zmieni zasad koszyka`) },
    28: { prompt: 'Zrób kalendarz lekarza, który nie przyjmie dwóch wizyt naraz. Wizyty stykające się są dozwolone.', hint: 'Nakładają się, gdy każda zaczyna się przed końcem drugiej.', solution: A(TRY + `record Visit(String patient, LocalTime from, LocalTime to) {
    Visit {
        if (!to.isAfter(from)) throw new IllegalArgumentException("Zły czas wizyty");
    }

    boolean overlaps(Visit other) {
        return from.isBefore(other.to) && other.from.isBefore(to);
    }
}

static class Calendar {
    private final List<Visit> visits = new ArrayList<>();

    void book(Visit visit) {
        for (Visit other : visits) {
            if (visit.overlaps(other)) throw new IllegalStateException("Zajęte: " + other.from() + "-" + other.to());
        }
        visits.add(visit);
    }
}

static Visit visit(String patient, String from, String to) {
    return new Visit(patient, LocalTime.parse(from), LocalTime.parse(to));
}

`, `Calendar calendar = new Calendar();
attempt("Anna", () -> calendar.book(visit("Anna", "10:00", "10:30")));
attempt("Olek tuż po", () -> calendar.book(visit("Olek", "10:30", "11:00")));
attempt("Ewa w środku", () -> calendar.book(visit("Ewa", "10:10", "10:20")));
attempt("Jan na zakładkę", () -> calendar.book(visit("Jan", "09:00", "10:01")));`, 'Exception', ['java.time.LocalTime']) },
    29: { prompt: 'Napisz testy zasad bez bazy: dobre przejście, złe przejście i to, że po błędzie stan się nie zmienił.', hint: 'Metoda, która sprawdza, że akcja rzuca podany wyjątek.', solution: A(STATUS + `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "BŁĄD ") + name);
}

static boolean fails(Class<? extends Exception> type, Runnable action) {
    try {
        action.run();
        return false; // brak wyjątku też jest błędem
    } catch (RuntimeException e) {
        return type.isInstance(e);
    }
}

`, `Order order = new Order();
check("nowe zamówienie ma stan NOWE", order.status() == Status.NOWE);
check("nowego nie wyślesz", fails(IllegalStateException.class, order::ship));
check("po błędzie stan bez zmian", order.status() == Status.NOWE);
order.pay();
order.ship();
check("opłacone da się wysłać", order.status() == Status.WYSLANE);
check("wysłanego nie opłacisz", fails(IllegalStateException.class, order::pay));`) },
    30: { prompt: 'Złóż wypożyczalnię rowerów: rower, okres, kwota, wypożyczenie ze stanami i testy zasad.', hint: 'Wypożyczalnia pilnuje, żeby jeden rower nie był u dwóch osób.', solution: A(TRY + `record Bike(int id, int pricePerHour) {
    Bike {
        if (pricePerHour <= 0) throw new IllegalArgumentException("Cena: " + pricePerHour);
    }
}

static class Rental { // encja: ma numer i stany
    final int id;
    final Bike bike;
    private final LocalDateTime start;
    private LocalDateTime end;

    Rental(int id, Bike bike, LocalDateTime start) {
        this.id = id;
        this.bike = bike;
        this.start = start;
    }

    boolean isOpen() {
        return end == null;
    }

    int finish(LocalDateTime when) {
        if (!isOpen()) throw new IllegalStateException("Rower już oddany");
        if (when.isBefore(start)) throw new IllegalArgumentException("Oddanie przed wypożyczeniem");
        end = when;
        long minutes = Duration.between(start, end).toMinutes();
        return (int) Math.max(1, (minutes + 59) / 60) * bike.pricePerHour(); // każda zaczęta godzina
    }
}

static class RentalShop { // jedyne wejście do zmian
    private final Map<Integer, Bike> bikes = new LinkedHashMap<>();
    private final List<Rental> rentals = new ArrayList<>();

    void addBike(Bike bike) {
        if (bikes.putIfAbsent(bike.id(), bike) != null) throw new IllegalArgumentException("Jest już rower " + bike.id());
    }

    Rental rent(int bikeId, LocalDateTime when) {
        Bike bike = bikes.get(bikeId);
        if (bike == null) throw new IllegalArgumentException("Nie ma roweru " + bikeId);
        if (rentals.stream().anyMatch(r -> r.isOpen() && r.bike.id() == bikeId)) throw new IllegalStateException("Rower " + bikeId + " jest zajęty");
        Rental rental = new Rental(rentals.size() + 1, bike, when);
        rentals.add(rental);
        return rental;
    }
}

`, `LocalDateTime ten = LocalDateTime.of(2026, 5, 1, 10, 0);
RentalShop shop = new RentalShop();
shop.addBike(new Bike(1, 15));
attempt("drugi rower nr 1", () -> shop.addBike(new Bike(1, 20)));
Rental rental = shop.rent(1, ten);
attempt("ten sam rower", () -> shop.rent(1, ten));
attempt("rower 9", () -> shop.rent(9, ten));
attempt("cofnięty zegar", () -> rental.finish(ten.minusMinutes(5)));
System.out.println("61 minut: " + rental.finish(ten.plusMinutes(61)) + " zł"); // 30
attempt("drugie oddanie", () -> rental.finish(ten.plusHours(3)));
attempt("znowu wolny", () -> shop.rent(1, ten.plusHours(2)));`, 'Exception', ['java.time.LocalDateTime', 'java.time.Duration']) },
  },
  quiz: {
    1: Q('B', 'Co opisują klasy modelu domenowego?', ['Tabele, indeksy, klucze obce i inne szczegóły bazy danych', 'Pojęcia i zasady z tematu, którym zajmuje się program', 'Wygląd stron i przycisków w przeglądarce', 'Adresy, pod którymi działa serwer'], 'W sklepie to zamówienie i koszyk, w przychodni wizyta. Tabela może wyglądać zupełnie inaczej.'),
    2: Q('D', 'Czym „worek na dane” różni się od obiektu z zasadami?', ['Worek ma więcej pól i zajmuje więcej pamięci', 'Worek działa tylko z bazą danych', 'Obiekt z zasadami nie może mieć pól', 'Worek przyjmie wszystko, zasad pilnują inni'], 'Przy worku każde miejsce musi pamiętać o sprawdzeniu. Wystarczy jedno, które zapomni.'),
    3: Q('A', 'Dlaczego sprawdzenie ilości ma być w metodzie add()?', ['Nie da się go wtedy pominąć', 'Metoda add() działa szybciej niż konstruktor', 'Baza wymaga sprawdzenia w tej metodzie', 'Tylko tam można rzucić wyjątek'], 'Formularz, import i test przechodzą przez te same drzwi. Zmiana zasady to zmiana w jednym miejscu.'),
    4: J('C', 'Co wypisze:', ['true', 'Błąd', 'false', '1'], 'To dwa osobne obiekty, a == porównuje, czy to ten sam. O zawartość pyta equals().', 'record Point(int x, int y) { }\nSystem.out.println(new Point(1, 2) == new Point(1, 2));'),
    5: J('A', 'Co wypisze:', ['true', 'false', 'Błąd', 'null'], 'Rekord sam dostaje equals() po wszystkich polach. Dla wartości to dokładnie to, czego chcesz.', 'record Point(int x, int y) { }\nSystem.out.println(new Point(1, 2).equals(new Point(1, 2)));'),
    6: J('D', 'Co wypisze:', ['true', 'Błąd', 'null', 'false'], 'Zwykła klasa bez własnego equals() porównuje jak ==. Numer się zgadza, ale Java o nim nie wie.', 'class Client {\n    int id;\n    Client(int id) { this.id = id; }\n}\nSystem.out.println(new Client(7).equals(new Client(7)));'),
    7: J('B', 'Co wypisze:', ['[kubek]', '[kubek, oszustwo]', 'Błąd', '[]'], 'Metoda oddała prawdziwą listę, więc każdy może ją zmienić z pominięciem zasad. Oddawaj List.copyOf().', 'class Cart {\n    private final List<String> items = new ArrayList<>(List.of("kubek"));\n    List<String> getItems() { return items; }\n}\nCart cart = new Cart();\ncart.getItems().add("oszustwo");\nSystem.out.println(cart.getItems());'),
    8: J('C', 'Co się stanie?', ['Wypisze [kubek]', 'Wypisze [kubek, oszustwo]', 'UnsupportedOperationException', 'Wypisze []'], 'List.copyOf() daje listę tylko do odczytu. Próba dodania kończy się od razu, a koszyk zostaje cały.', 'class Cart {\n    private final List<String> items = new ArrayList<>(List.of("kubek"));\n    List<String> getItems() { return List.copyOf(items); }\n}\nCart cart = new Cart();\ncart.getItems().add("oszustwo");\nSystem.out.println(cart.getItems());', [], { ocz: 'BLAD UnsupportedOperationException' }),
    9: J('A', 'Co wypisze:', ['[a]', '[a, b]', '[]', 'Błąd'], 'Kopia pamięta stan z chwili utworzenia. Późniejsze zmiany oryginału jej nie dotyczą.', 'List<String> items = new ArrayList<>(List.of("a"));\nList<String> copy = List.copyOf(items);\nitems.add("b");\nSystem.out.println(copy);'),
    10: J('D', 'Co wypisze:', ['[a]', 'Błąd', '[]', '[a, b]'], 'unmodifiableList to widok na tę samą listę. Przez widok nie dodasz, ale zmiany właściciela widać.', 'List<String> items = new ArrayList<>(List.of("a"));\nList<String> view = Collections.unmodifiableList(items);\nitems.add("b");\nSystem.out.println(view);'),
    11: J('B', 'Co wypisze:', ['30', '10', '20', 'Błąd'], 'plus() oddało nową kwotę, ale nikt jej nie zapisał. Trzeba napisać a = a.plus(b).', 'record Money(int amount) {\n    Money plus(Money other) { return new Money(amount + other.amount); }\n}\nMoney a = new Money(10);\na.plus(new Money(20));\nSystem.out.println(a.amount());'),
    12: J('C', 'Co wypisze:', ['true', 'Błąd', 'false', '0'], 'BigDecimal w equals() patrzy też na liczbę miejsc. Dlatego Money ustawia setScale(2) w konstruktorze.', 'record Money(BigDecimal amount) { }\nSystem.out.println(new Money(new BigDecimal("5")).equals(new Money(new BigDecimal("5.00"))));'),
    13: J('A', 'Co się stanie?', ['IllegalArgumentException', 'Powstanie produkt z ceną -5', 'Wypisze 0', 'Kod się nie skompiluje'], 'Konstruktor rekordu sprawdza dane przed utworzeniem. Zły produkt nigdy nie zaistnieje.', 'record Product(int price) {\n    Product {\n        if (price <= 0) throw new IllegalArgumentException("cena");\n    }\n}\nSystem.out.println(new Product(-5).price());', [], { ocz: 'BLAD IllegalArgumentException' }),
    14: J('D', 'Co wypisze:', ['Błąd', '"  Anna "', 'null', 'Anna'], 'W skróconym konstruktorze możesz poprawić parametr. Dopiero potem trafia do pola.', 'record Client(String name) {\n    Client {\n        name = name.strip();\n    }\n}\nSystem.out.println(new Client("  Anna ").name());'),
    15: J('B', 'Co wypisze:', ['true', 'false', 'Błąd', 'null'], 'Kod hash policzono dla „Nowak”, a potem nazwisko się zmieniło. HashSet szuka w złym miejscu. Encję porównuj po numerze.', 'class Client {\n    String name;\n    Client(String name) { this.name = name; }\n    public boolean equals(Object o) { return o instanceof Client c && c.name.equals(name); }\n    public int hashCode() { return name.hashCode(); }\n}\nClient client = new Client("Nowak");\nHashSet<Client> set = new HashSet<>(List.of(client));\nclient.name = "Kowalska";\nSystem.out.println(set.contains(client));'),
    16: J('C', 'Co się stanie?', ['Wypisze WYSLANE', 'Wypisze NOWE', 'IllegalStateException', 'Kod się nie skompiluje'], 'Zamówienie jest nowe, a ship() wymaga opłaconego. Metoda sama broni kolejności.', 'enum Status { NOWE, OPLACONE, WYSLANE }\nclass Order {\n    Status status = Status.NOWE;\n    void ship() {\n        if (status != Status.OPLACONE) throw new IllegalStateException();\n        status = Status.WYSLANE;\n    }\n}\nOrder order = new Order();\norder.ship();\nSystem.out.println(order.status);', [], { ocz: 'BLAD IllegalStateException' }),
    17: J('A', 'Co wypisze:', ['80', '100', '-20', 'Błąd'], 'Brakuje sprawdzenia kwoty. Wypłata minus 30 dodała pieniądze: 100 - 50 + 30 = 80.', 'class Account {\n    int balance = 100;\n    void withdraw(int amount) {\n        if (amount > balance) throw new IllegalStateException();\n        balance -= amount;\n    }\n}\nAccount account = new Account();\naccount.withdraw(50);\naccount.withdraw(-30);\nSystem.out.println(account.balance);'),
    18: J('D', 'Co wypisze:', ['true false', 'false true', 'false false', 'true true'], 'Wizyty 10–11 i 11–12 tylko się stykają, a 10–12 i 11–13 nakładają. Oba wyniki zgadzają się z oczekiwaniem.', 'record Visit(int from, int to) {\n    boolean overlaps(Visit o) { return from < o.to && o.from < to; }\n}\nSystem.out.println(!new Visit(10, 11).overlaps(new Visit(11, 12)));\nSystem.out.println(new Visit(10, 12).overlaps(new Visit(11, 13)));'),
    19: Q('C', 'Kwota 100 zł: encja czy wartość?', ['Encja, bo jest zapisana w bazie razem z datą', 'Encja, bo może mieć walutę', 'Wartość, bo każde 100 zł jest tak samo dobre', 'Ani jedno, ani drugie'], 'Nie pytasz „które 100 zł”. O klienta pytasz: który Jan Nowak, więc klient ma numer.'),
    20: Q('B', 'Klientka zmieniła nazwisko i adres. Czy to ta sama encja?', ['Nie, zmieniły się dane, więc powstaje nowa', 'Tak, bo numer klienta jest ten sam', 'Tak, ale tylko do końca dnia', 'Nie, bo rekord nie ma setterów'], 'Encja trwa mimo zmian. Dlatego porównujesz ją po numerze, a nie po polach.'),
    21: Q('D', 'Dlaczego wartości najlepiej robić niezmienne?', ['Zajmują wtedy mniej miejsca w bazie', 'Java nie pozwala zmieniać rekordów, które są zapisane w bazie', 'Tylko niezmienne da się wypisać na ekranie', 'Ten sam adres u dwóch osób nie zmieni się obu naraz'], 'Zmiana to wstawienie nowego obiektu. Drugi właściciel dalej trzyma stary.'),
    22: Q('A', 'Metoda setStatus(Status s) w zamówieniu. Co jest z nią nie tak?', ['Pozwala przeskoczyć z NOWE prosto do WYSLANE', 'Enum nie może być parametrem', 'Setter zawsze rzuca wyjątek', 'Nie da się jej wywołać w teście'], 'pay() i ship() mówią, co się dzieje, i sprawdzają, czy wolno. Setter przyjmie każdy stan.'),
    23: Q('C', 'Która nazwa metody najlepiej pasuje do modelu?', ['updateData()', 'setFlag2(true)', 'cancel(powod)', 'process()'], 'Mówi językiem firmy: zamówienie się anuluje. Z setFlag2 nikt nic nie wyczyta.'),
    24: Q('B', 'Zamówienie woła w środku SQL. Jaki jest główny kłopot?', ['SQL nie działa wewnątrz klas', 'Zasad nie sprawdzisz bez bazy', 'Rekordy nie mogą używać połączeń', 'Zapytania będą dwa razy wolniejsze'], 'Prosty test „pustego nie opłacisz” wymagałby serwera i danych. Zapis zostaw osobnej klasie.'),
    25: Q('D', 'Test zasady zamówienia bez bazy trwa około milisekundy. Co to daje?', ['Można usunąć wszystkie testy z bazą', 'Baza nie potrzebuje już CHECK', 'Program nie musi być uruchamiany', 'Można sprawdzić setki przypadków przy każdej zmianie'], 'Kilka testów z bazą i tak zostaw, żeby sprawdzić zapis i mapowanie.'),
    26: Q('A', 'Zasada jest w klasie Java. Czy CHECK i NOT NULL w bazie są jeszcze potrzebne?', ['Tak, do bazy piszą też inne programy i ludzie', 'Nie, podwójna kontrola to zawsze błąd', 'Tak, bo Java nie umie sprawdzać liczb', 'Nie, baza przyjmuje dane tylko z jednego programu w Javie'], 'Java daje jasny komunikat, a baza jest ostatnią zaporą. Ręczny UPDATE omija Twoje klasy.'),
    27: Q('C', 'Co to jest agregat?', ['Suma wszystkich kolumn w tabeli', 'Klasa, po której dziedziczą inne', 'Grupa obiektów zmieniana przez jedno główne wejście', 'Lista wszystkich zamówień w sklepie'], 'Zamówienie i jego pozycje to całość. Pozycję zmieniasz przez zamówienie, bo ono pilnuje sumy i stanu.'),
    28: Q('B', 'Ktoś zmienia ilość wprost: item.setQuantity(100). Co omija?', ['Tylko wygląd paragonu', 'Zasady zamówienia, np. limit i stan', 'Klucz główny tabeli', 'Nic, pozycja sama wszystko wie o zamówieniu'], 'Pozycja nie wie, że zamówienie jest opłacone. Daj order.changeQuantity(…), a pozycję zrób niezmienną.'),
    29: Q('D', 'Zamówienie ma mieć pole Customer czy customerId?', ['Zawsze cały Customer z jego zamówieniami', 'Zawsze oba naraz', 'Żadnego, klient jest zbędny', 'Zwykle sam numer, jeśli reszta klienta nie jest potrzebna'], 'Numer trzyma agregaty osobno i nie wczytuje pół bazy. Potrzebne dane, np. adres dostawy, skopiuj.'),
    30: Q('A', 'Cena produktu wzrosła. Co z ceną w starym zamówieniu?', ['Zostaje stara, bo pozycja zapisała cenę zakupu', 'Też rośnie, bo pozycja wskazuje aktualny produkt', 'Staje się nullem do czasu przeliczenia', 'Zależy od godziny zmiany'], 'Klient umówił się na cenę z dnia zakupu. Pozycja musi ją skopiować, a nie czytać z produktu.'),
    31: Q('C', 'Po co zapisywać w pozycji także nazwę produktu z chwili zakupu?', ['Żeby zamówienie zajmowało więcej miejsca', 'Bo nazwy produktu nie można wczytać przez JOIN', 'Faktura musi pokazać to, co klient wtedy kupił', 'Żeby produkt dało się usunąć z koszyka'], 'Produkt może zmienić nazwę albo zniknąć. Dokument z przeszłości ma zostać taki sam.'),
    32: Q('B', 'total: przechowywać w polu czy liczyć z pozycji?', ['Przechowywać i ustawiać setterem', 'Liczyć, wtedy zawsze zgadza się z pozycjami', 'Liczyć tylko w bazie', 'Przechowywać w dwóch osobnych polach dla pewności'], 'Dwie kopie tej samej informacji kiedyś się rozjadą. Zapisuj sumę dopiero, gdy pomiar pokaże potrzebę.'),
    33: Q('D', 'Metoda isLate() woła w środku LocalDate.now(). Jaki jest kłopot w testach?', ['now() rzuca wyjątek w testach', 'Data będzie zawsze podana w innej strefie', 'Testy wymagają bazy', 'Wynik zmieni się sam za kilka dni'], 'Podaj datę jako parametr albo użyj Clock. Test sprawdzi wtedy dowolny dzień.'),
    34: Q('A', 'Koszyk przyjmuje null jako produkt. Kiedy wyjdzie błąd?', ['Dopiero przy liczeniu sumy, daleko od przyczyny', 'Od razu przy dodaniu, zawsze', 'Nigdy, null liczy się jako zero', 'Przy kompilacji programu'], 'Objects.requireNonNull(product) w add() pokaże winnego od razu.'),
    35: Q('C', 'IllegalArgumentException czy IllegalStateException przy opłaceniu wysłanego zamówienia?', ['Argument, bo podano złe zamówienie', 'Żaden z nich, w takiej sytuacji pasuje tylko SQLException', 'State, bo zły jest stan obiektu, a nie parametr', 'Obojętnie, Java ich nie rozróżnia'], 'Argument pasuje do ilości -3. State mówi: teraz nie wolno, choć kiedy indziej by było można.'),
    36: Q('B', 'Metoda najpierw zmienia stan, a potem sprawdza i rzuca wyjątek. Co zostaje?', ['Stan sprzed zmiany, wyjątek go cofa', 'Zepsuty obiekt w połowie zmiany', 'Obiekt znika z pamięci', 'Pusty obiekt z zerami'], 'Java nie cofa zmian w polach. Najpierw sprawdź wszystko, dopiero potem zmieniaj.'),
    37: Q('D', 'Stan zapisany jako String "opłacone". Co może pójść źle?', ['Napisu nie da się zapisać w bazie', 'Napisy porównuje się dłużej niż rok', 'Baza zamieni go na liczbę', 'Literówka "oplacone" przejdzie i zepsuje warunki'], 'Enum ma skończoną listę wartości, a literówkę wykryje kompilator.'),
    38: Q('A', 'Zamówienie ma pola paid, shipped i cancelled typu boolean. Dlaczego to kłopot?', ['Można ustawić shipped i cancelled naraz', 'Boolean nie da się zapisać w bazie', 'Trzy pola to za mało na zamówienie', 'Nie da się ich potem odczytać z bazy'], 'Trzy boolean to osiem kombinacji, a sensowne są cztery. Jeden enum nie pozwala na bzdury.'),
    39: Q('C', 'Pole trackingNumber ma sens tylko po wysłaniu. Jak tego dopilnować?', ['Zostawić null i dopisać komentarz', 'Ustawiać zawsze pusty napis', 'Wymagać go jako parametru ship(numer)', 'Dodać setter dostępny dla każdego'], 'Nie da się wysłać bez numeru ani mieć numeru bez wysłania. Metoda łączy obie rzeczy.'),
    40: Q('B', 'Email jako String w dziesięciu klasach czy rekord Email?', ['String, bo jest krótszy', 'Rekord, bo format sprawdzasz raz przy tworzeniu', 'Rekord, bo szybciej się wysyła', 'String, bo rekordu nie da się zapisać w kolumnie bazy'], 'Mając Email, wiesz, że jest poprawny. Nie pomylisz go też z imieniem przekazanym w złej kolejności.'),
    41: Q('D', 'transfer(int from, int to, int amount). Jaki błąd łatwo tu zrobić?', ['Metoda w Javie nie przyjmie trzech liczb tego samego typu', 'Kwota zamieni się w tekst', 'Baza odrzuci numery kont', 'Zamienić miejscami konto z kwotą i nikt nie zauważy'], 'Typy AccountId i Money sprawiają, że kompilator wykryje zamianę.'),
    42: Q('A', 'Gdzie umieścić przelew między dwoma kontami?', ['W osobnej usłudze, która woła withdraw() i deposit()', 'W pierwszym koncie, bo ono może zmienić pola drugiego', 'W klasie, która rysuje stronę', 'W bazie, bo Java nie zna dwóch kont'], 'Operacja nie należy do jednego konta. Każde konto dalej pilnuje swoich zasad.'),
    43: Q('C', 'Kiedy zwykły worek na dane jest w porządku?', ['Nigdy, każda klasa musi mieć zasady', 'Gdy ma ponad dwadzieścia pól i jest długi', 'Gdy tylko przenosi dane do pokazania', 'Gdy autor nie ma czasu na metody'], 'Wiersz listy na stronie niczego nie pilnuje. Temu służy DTO z następnej lekcji.'),
    44: Q('B', 'Prosta tabela słownikowa: kod i nazwa kraju. Ile modelu potrzebuje?', ['Agregat ze zdarzeniami i stanami', 'Prosty rekord wystarczy', 'Pięć klas i interfejs', 'Żadnego, używaj ResultSet wszędzie'], 'Nie ma tu zasad do pilnowania. Dokładanie warstw bez potrzeby też utrudnia pracę.'),
    45: Q('D', 'Prywatny konstruktor i Order.create(klient). Co zyskujesz?', ['Obiekt nie zajmuje pamięci', 'Nie trzeba pisać testów', 'Zamówienia zapisują się same', 'Każde nowe zamówienie startuje z poprawnym stanem'], 'Nikt nie utworzy zamówienia od razu wysłanego. Nazwa metody mówi też, co się dzieje.'),
    46: Q('A', 'Wczytujesz z bazy stare, wysłane zamówienie. Jak je odtworzyć?', ['Osobną metodą restore() z zapisanym stanem', 'Przez create(), pay() i ship() po kolei', 'Przez refleksję, bo innej drogi do pól nie ma', 'Jako nowe zamówienie i poprawić w bazie'], 'Wołanie pay() mogłoby jeszcze raz wysłać mail albo zapisać dzisiejszą datę.'),
    47: Q('C', 'Zasada się zaostrzyła: ilość najwyżej 10. W bazie są stare zamówienia z 50. Co z odczytem?', ['Odczyt ma rzucać wyjątek', 'Trzeba usunąć stare zamówienia', 'Nowa zasada dotyczy dodawania, stare mają się wczytać', 'Obciąć ilość do 10 przy odczycie'], 'Historia była poprawna według dawnych zasad. Sprawdzaj nowe działania, a nie przeszłość.'),
    48: Q('B', 'Zdarzenie OrderShipped w zamówieniu. Po co?', ['Żeby zamówienie samo wysłało mail do klienta', 'Inni reagują, a zamówienie nic o nich nie wie', 'Żeby stan zapisał się dwa razy', 'Żeby zastąpić transakcję'], 'Mail, magazyn i statystyka słuchają osobno. Nowy odbiorca nie zmienia klasy zamówienia.'),
    49: Q('D', 'Dlaczego nazwa zdarzenia to OrderShipped, a nie ShipOrder?', ['Bo Java wymaga czasu przeszłego w nazwach klas', 'Bo tak jest krócej', 'Bo ShipOrder jest nazwą zastrzeżoną', 'Bo mówi, co już się stało, a nie co zrobić'], 'Faktu nie da się odrzucić. Polecenie można.'),
    50: Q('A', 'Kiedy wysłać mail o wysyłce: przed commit() czy po?', ['Po, bo zapis może się jeszcze nie udać', 'Przed, bo po zapisie połączenie już znika', 'W konstruktorze zamówienia', 'Obojętnie, mail da się cofnąć'], 'Inaczej klient dostanie wiadomość o wysyłce, której nie ma w bazie.'),
    51: Q('C', 'Rabat bywa procentowy, kwotowy albo żaden. Jak go podać zamówieniu?', ['Trzema polami boolean', 'Napisem i długim łańcuchem if w zamówieniu', 'Interfejsem Discount z różnymi wykonaniami', 'Osobną tabelą dla każdego klienta'], 'Nowy rodzaj rabatu to nowa klasa albo lambda, bez ruszania zamówienia.'),
    52: Q('B', 'Kupon na 50 zł przy zakupach za 30 zł. Kto pilnuje, żeby suma nie była ujemna?', ['Klient przy kasie', 'Zamówienie, przez Math.max(0, …)', 'Każdy rabat osobno, jeśli pamięta', 'Drukarka paragonu'], 'To zasada zamówienia, więc powinna działać dla każdego rabatu, także tego dopisanego za rok.'),
    53: Q('D', 'Predicate<Order> z nazwą, np. isLarge(). Co daje?', ['Szybsze zapytania SQL', 'Zapis do bazy bez połączenia', 'Automatyczne testy tej reguły przy każdym zapisie', 'Regułę do łączenia przez and, or i negate'], 'Warunek „duże i od VIP” czyta się jak zdanie. Sam warunek jest zapisany raz.'),
    54: Q('A', 'Predicate filtruje w Javie. Kiedy lepszy jest WHERE?', ['Gdy wierszy jest dużo, bo baza odda tylko pasujące', 'Zawsze, Predicate jest przestarzały', 'Gdy warunek ma słowo „i”', 'Nigdy, bo Java filtruje szybciej niż każda baza'], 'Wczytanie miliona zamówień, żeby zostawić dziesięć, zajmie pamięć i sieć.'),
    55: Q('C', 'Czy paragon powinien być metodą toReceipt() w zamówieniu?', ['Tak, i wersja HTML, PDF oraz mail też', 'Nie, zamówienia nie wolno wypisywać', 'Lepiej osobno, wygląd zmienia się częściej niż zasady', 'Tak, bo tylko klasa zna swoje pola'], 'Zmiana czcionki na paragonie nie powinna dotykać klasy, która liczy pieniądze.'),
    56: Q('B', 'Klasa ma 60 pól: dane klienta, dostawy, płatności i reklamacji. Co zrobić?', ['Dodać komentarze oddzielające grupy', 'Podzielić według tematów na mniejsze', 'Zamienić pola na Map<String, Object>', 'Nic, jedna klasa to jeden plik'], 'Każda grupa zmienia się z innego powodu. Address, Payment i Complaint będą prostsze osobno.'),
    57: Q('D', 'Dwie tabele: orders i order_items. Ile klas w Javie?', ['Dokładnie dwie, bo klas jest zawsze tyle co tabel', 'Jedna, bo jest jeden JOIN', 'Trzy, po jednej na klucz', 'Tyle, ile pojęć: np. Order, Item, Money i Address'], 'Adres może być trzema kolumnami w orders, a w Javie osobnym rekordem.'),
    58: Q('A', 'Zawodnik zna drużynę, a drużyna zawodników. Na co uważać?', ['Obie strony muszą się zmieniać razem', 'Java nie pozwala na takie pola', 'Drużyna nie może mieć wtedy nazwy', 'Zawodnik musi być wtedy rekordem bez pól'], 'Niech tylko Team.join() zmienia obie strony. Często wystarczy związek w jedną stronę.'),
    59: Q('C', 'toString() w Team wypisuje graczy, a w Player drużynę. Co się stanie?', ['Wypisze obie nazwy', 'Java pominie powtórzenia', 'StackOverflowError, bo wołają się bez końca', 'NullPointerException'], 'Jedna strona powinna wypisać tylko nazwę drugiej. Ten sam problem ma zamiana na JSON.'),
    60: Q('B', 'Czy klasa domenowa może mieć adnotację @Entity?', ['Nie, wtedy przestaje się kompilować', 'Tak, wiele firm tak robi, godząc się na związek z JPA', 'Tak, ale taka klasa nie może mieć wtedy żadnych własnych metod', 'Nie, @Entity działa tylko na rekordach'], 'To wygodne i zwykle wystarcza. Osobne klasy robi się, gdy tabela i pojęcia bardzo się różnią.'),
    61: Q('D', 'JPA potrzebuje konstruktora bez parametrów. Jak nie zepsuć modelu?', ['Zrobić wszystkie pola publiczne', 'Usunąć sprawdzanie danych', 'Zrezygnować z klas', 'Zrobić go protected, a dla ludzi zostawić create()'], 'Hibernate go znajdzie, a Twój kod z innych pakietów nie użyje go przypadkiem.'),
    62: Q('A', 'new BigDecimal("10").divide(new BigDecimal("3")). Co się stanie?', ['ArithmeticException, bo wynik się nie kończy', 'Wynik 3.33', 'Wynik 3', 'Wynik 3.3333333333333335'], 'Podaj liczbę miejsc i sposób zaokrąglenia: divide(x, 2, RoundingMode.HALF_UP).'),
    63: Q('C', 'Rachunek 100 zł dzielisz na 3 po 33.33. Co jest nie tak?', ['Kwoty nie da się dzielić', 'Każdy zapłaci za dużo', 'Zginął grosz: 3 × 33.33 to 99.99', 'Nic, tak działa każdy sklep'], 'Resztę trzeba komuś dodać: 33.34, 33.33, 33.33. Suma musi wrócić do 100.'),
    64: Q('B', 'Złote i euro w jednym koszyku. Co ma zrobić plus()?', ['Dodać liczby i zostawić złote', 'Odmówić, dopóki ktoś nie przeliczy kwoty', 'Pobrać aktualny kurs z internetu i przeliczyć', 'Zwrócić null'], '5 zł + 5 € to nie 10. Przeliczanie potrzebuje kursu i daty, więc należy do osobnej klasy.'),
    65: Q('D', 'Czy Money w JSON lub bazie zapisać jako jedną liczbę?', ['Tak, waluta jest zawsze ta sama', 'Tak, jako double, bo zajmuje najmniej miejsca', 'Nie, zapisz obraz z kwotą', 'Lepiej kwota i waluta osobno'], 'Sama liczba 100 nic nie mówi, gdy sklep wejdzie do drugiego kraju. Dwie kolumny kosztują niewiele.'),
    66: Q('A', 'Rekord z polem List<String>. Czy jest naprawdę niezmienny?', ['Nie, dopóki nie zrobisz List.copyOf() w konstruktorze', 'Tak, rekord sam chroni zawartość listy przed każdą zmianą', 'Tak, bo pole jest final', 'Nie, i nie da się tego naprawić'], 'final broni tylko przed podmianą listy. Dodać do niej element może każdy, kto ją trzyma.'),
    67: Q('C', 'Dwie osoby zmieniają to samo zamówienie. Czy zasady w klasie wystarczą?', ['Tak, klasa zablokuje drugą osobę', 'Tak, bo pola są prywatne', 'Nie, każda ma swoją kopię, potrzebna jest wersja w bazie', 'Nie, trzeba usunąć metody'], 'Obie kopie są poprawne z osobna. Zderzenie wykryje UPDATE … WHERE wersja = ?.'),
    68: Q('B', 'Zasada: e-mail klienta ma być unikalny. Czy sprawdzi ją klasa Customer?', ['Tak, w konstruktorze', 'Nie, jeden klient nie zna innych, zrobi to UNIQUE', 'Tak, przez equals()', 'Nie, unikalności nie da się sprawdzić'], 'Klasa widzi tylko siebie. O wszystkich klientach wie baza.'),
    69: Q('D', 'Usługa pobiera zamówienie, sprawdza pięć warunków i ustawia stan. Co poprawić?', ['Dodać szósty warunek', 'Przenieść wszystko do kontrolera', 'Zamienić usługę na rekord', 'Przenieść warunki do zamówienia, a usłudze zostawić kolejność'], 'Usługa: wczytaj, order.pay(), zapisz. Zasady siedzą przy danych, których dotyczą.'),
    70: Q('A', 'Co znaczy „mów, nie pytaj”?', ['order.pay() zamiast sprawdzania stanu z zewnątrz', 'Pisz długie komentarze zamiast zadawać pytania innym', 'Nie używaj metod, które coś zwracają', 'Nie rozmawiaj z klientem'], 'Zamiast pytać obiekt o stan i decydować za niego, każ mu coś zrobić. Decyzja zostaje w środku.'),
    71: Q('C', 'Ekran ma wyszarzyć przycisk „Zapłać”. Skąd wiedzieć, czy wolno?', ['Powtórzyć warunek w JavaScript', 'Zawsze pokazywać przycisk, a błąd wypisać po kliknięciu', 'Zapytać order.canBePaid(), którego używa też pay()', 'Złapać wyjątek przy rysowaniu strony'], 'Warunek jest zapisany raz. Serwer i tak sprawdzi go ponownie przy płatności.'),
    72: Q('B', 'W kodzie jest „zlecenie”, a firma mówi „zamówienie”. Czy to ważne?', ['Nie, nazwy są tylko dla kompilatora', 'Tak, każda rozmowa wymaga tłumaczenia i rodzi pomyłki', 'Tak, bo program działa wolniej', 'Nie, wystarczy dopisać komentarz w jednej z klas programu'], 'Wspólny język skraca drogę od prośby do kodu. Zmień nazwę, IDE zrobi to w minutę.'),
    73: Q('D', '„Klient” dla sprzedaży i „klient” dla księgowości mają inne dane. Co zrobić?', ['Zrobić jedną klasę z polami dla obu', 'Usunąć jeden dział', 'Dziedziczyć księgowość po sprzedaży', 'Mieć dwie klasy, każda w swojej części programu'], 'Łączy je numer klienta. Jedna wspólna klasa rośnie i nikt nie wie, które pola są ważne.'),
    74: Q('A', 'Ile zasad powinien sprawdzać formularz na stronie, a ile model?', ['Formularz dla wygody, model wszystkie', 'Formularz wszystkie, a model już żadnej', 'Po połowie', 'Żadnej, wystarczy baza'], 'Żądanie można wysłać z pominięciem formularza. Ostatnie słowo ma serwer.'),
    75: Q('C', 'validate() trzeba wołać ręcznie po każdej zmianie. Co jest nie tak?', ['Metoda ma złą nazwę', 'Nic, to najlepszy sposób', 'Między zmianą a validate() obiekt bywa zły, a ktoś zapomni', 'validate() nie może zwracać boolean'], 'Lepiej, gdy zły stan nie może powstać: sprawdza konstruktor i każda metoda zmieniająca.'),
    76: Q('B', 'Formularz ma pięć błędów, a konstruktor rzuca przy pierwszym. Jak pokazać wszystkie?', ['Wołać konstruktor pięć razy', 'Sprawdzić dane formularza osobno i zebrać listę', 'Usunąć sprawdzanie z konstruktora', 'Wypisać błąd do logu'], 'Lista błędów jest dla człowieka, a konstruktor jest zaporą. Jedno nie zastępuje drugiego.'),
    77: Q('D', 'Pole numer jest puste, dopóki baza go nie nada. Jak to pokazać w modelu?', ['Wpisać -1 i pamiętać o tym', 'Wpisać zero', 'Nie zapisywać numeru nigdzie', 'Osobny typ NewOrder albo numer nadany wcześniej, np. UUID'], 'Umowne -1 kiedyś trafi do zapytania. UUID znasz jeszcze przed zapisem.'),
    78: Q('A', 'equals() po numerze, a dwa nowe obiekty mają numer 0. Co się stanie w HashSet?', ['Zostanie tylko jeden, bo wyglądają na równe', 'Oba się zapiszą', 'Wyjątek przy próbie dodania drugiego obiektu', 'Numer zmieni się na 1'], 'Dopóki numeru nie ma, dwa obiekty nie są równe. Trzeba to zapisać w equals() albo używać UUID.'),
    79: Q('C', 'Dlaczego dziedziczenie VipOrder extends Order bywa złym pomysłem?', ['Java pozwala tylko na dwie klasy', 'VipOrder nie zapisze się w bazie', 'Zwykłe zamówienie nie może później stać się VIP', 'Klasa pochodna nie widzi metod klasy, po której dziedziczy'], 'Klasy obiektu nie zmienisz w trakcie. Pole z typem rabatu można podmienić.'),
    80: Q('B', 'Płatność to karta, przelew albo gotówka, każda z innymi danymi. Co pasuje?', ['Jedna klasa z polami, z których dwie trzecie to null', 'sealed interface Payment i trzy rekordy', 'Trzy boolean', 'Map<String, String>'], 'Karta ma końcówkę numeru, a przelew tytuł. switch po typie dopilnuje, by obsłużyć każdy rodzaj.'),
    81: Q('D', 'Dopisujesz nowy rodzaj do sealed interface. Co zrobi switch bez default?', ['Pominie nowy rodzaj po cichu', 'Zwróci null', 'Wybierze pierwszy przypadek', 'Nie skompiluje się, dopóki go nie obsłużysz'], 'Kompilator pokaże wszystkie miejsca do poprawy. default by to ukrył.'),
    82: Q('A', 'Pozycja zamówienia: encja czy wartość?', ['Zależy, zwykle wystarczy wartość wewnątrz zamówienia', 'Zawsze encja, bo ma tabelę', 'Zawsze encja, bo ma cenę', 'Nigdy nie jest obiektem'], 'Tabela często ma numer wiersza, ale firma nie pyta o „pozycję nr 8123”. Zmianę zrobisz podmianą.'),
    83: Q('C', 'Zapisujesz zamówienie z pozycjami. Ile transakcji?', ['Po jednej na pozycję', 'Dwie: nagłówek i pozycje', 'Jedna na całe zamówienie', 'Żadnej, wystarczy auto-commit'], 'Agregat to całość, więc zapisuje się cały albo wcale. Pół zamówienia łamie zasady.'),
    84: Q('B', 'Klient ma 50 000 zamówień. Czy Customer powinien mieć ich listę?', ['Tak, wtedy wszystko jest w jednym miejscu', 'Nie, pobieraj je osobno, stronami', 'Tak, ale jako tablicę', 'Nie, usuń stare zamówienia'], 'Zmiana telefonu klienta wczytałaby 50 000 wierszy. Zamówienie zna numer klienta i to wystarczy.'),
    85: Q('D', 'Która klasa zna SQL?', ['Order', 'Money', 'Każda po trochu', 'Osobna, np. OrderRepository'], 'Reszta programu prosi o zamówienie i nie wie, skąd się wzięło. To temat rozdziału o DAO.'),
    86: Q('A', 'Zasada „rabat od 1000 zł” jest wpisana jako 1000 w siedmiu miejscach. Skutek?', ['Przy zmianie progu ktoś poprawi sześć', 'Program działa siedem razy wolniej', 'Kompilator zgłosi powtórzenie tej samej liczby', 'Rabat naliczy się siedem razy'], 'Jedna metoda hasDiscount() i jedna stała. Siódme miejsce znajdzie wtedy kompilator.'),
    87: Q('C', 'Granica „od 200 zł darmowa dostawa”. Które wartości testujesz?', ['100 i 300', 'Tylko 200', '199, 200 i 201', 'Zero i milion, bo to skrajne kwoty'], 'Pomyłka > zamiast >= wychodzi tylko dokładnie na 200.'),
    88: Q('B', 'Rekrutacja: „encja a value object?”', ['Encja jest w bazie, a value object w pamięci', 'Encja ma tożsamość i numer, wartość poznajesz po polach', 'Encja jest rekordem, a wartość klasą abstrakcyjną', 'To dwie nazwy tego samego, zależnie od używanej biblioteki'], 'Dodaj przykłady: klient i kwota. Oba mogą leżeć w bazie, więc to nie jest różnica.'),
    89: Q('D', 'Rekrutacja: „co to anemiczny model?”', ['Model z małą liczbą klas i pakietów', 'Model bez bazy danych', 'Model z błędami kompilacji', 'Klasy z getterami i setterami, a zasady gdzie indziej'], 'Powiedz też, kiedy to wystarcza: w prostym programie, który tylko zapisuje i pokazuje dane.'),
    90: Q('A', 'Klasa ma setter dla każdego pola „bo generator tak zrobił”. Od czego zacząć poprawę?', ['Usuwać settery po jednym, zastępując je nazwanymi działaniami', 'Dodać gettery', 'Napisać całość od nowa w weekend', 'Zmienić nazwy setterów na polskie'], 'Kompilator pokaże, kto używał setStatus. Każde takie miejsce to pytanie: co naprawdę się tu działo?'),
    91: Q('C', 'pay() wywołane dwa razy przez podwójne kliknięcie. Co ma się stać?', ['Klient płaci dwa razy', 'Zamówienie wraca do NOWE', 'Drugie odrzucone lub zignorowane, bez drugiej płatności', 'Program się zamyka'], 'Stan OPLACONE zatrzyma drugie wywołanie. Przy dwóch serwerach potrzebna jest też kontrola w bazie.'),
    92: Q('B', 'Anulowanie: kto oddaje towar do magazynu?', ['Zamówienie samo zmienia tabelę magazynu', 'Usługa albo odbiorca zdarzenia OrderCancelled', 'Klient', 'Konstruktor produktu'], 'Zamówienie wie, że je anulowano, a magazyn wie, co zrobić z towarem.'),
    93: Q('D', 'Model nie zależy od bazy. Co jeszcze nie powinno się w nim znaleźć?', ['Listy, mapy i inne kolekcje z Javy', 'Wyjątki', 'Metody prywatne', 'Klasy żądań HTTP i JSON'], 'Zmiana kształtu odpowiedzi dla aplikacji mobilnej nie może ruszać zasad płatności.'),
    94: Q('A', 'W którą stronę powinny iść zależności?', ['Baza i strona WWW znają model, model nie zna ich', 'Model zna bazę, stronę WWW i wszystkie pliki', 'Każdy zna każdego', 'Nikt nie zna modelu'], 'Bazę wymienisz bez dotykania zasad. Zasady żyją najdłużej, więc niech od niczego nie zależą.'),
    95: Q('C', 'Zasada wymaga danych z innego systemu, np. limitu kredytu. Jak ją dać zamówieniu?', ['Zamówienie samo woła HTTP', 'Pominąć zasadę', 'Usługa pobiera limit i podaje go jako parametr', 'Wpisać limit na stałe'], 'order.pay(limit) da się sprawdzić zwykłym testem, bez drugiego systemu.'),
    96: Q('B', 'Ktoś dodał publiczne pole status „tylko do testu”. Czemu to błąd?', ['Testy w Javie nie widzą pól publicznych', 'Produkcyjny kod też zacznie go używać', 'Pole publiczne nie ma wartości', 'Test będzie wolniejszy'], 'Doprowadź obiekt do stanu metodami: create(), pay(). Test sprawdzi przy okazji prawdziwą drogę.'),
    97: Q('D', 'Jak poznać brakujące pojęcie w modelu?', ['Klasa ma za krótką nazwę', 'Brakuje komentarzy', 'Tabela ma indeks', 'Te same trzy parametry wędrują razem przez wiele metod'], 'from, to i strefa to pewnie Period. Ulica, kod i miasto to Address.'),
    98: Q('A', 'Które sprawdzenie należy do wizyty, a które do kalendarza?', ['Wizyta: koniec po początku. Kalendarz: brak nakładania', 'Wizyta: wszystko. Kalendarz: nic', 'Kalendarz: wszystko. Wizyta: nic', 'Obie zasady należą do bazy'], 'Każdy pilnuje tego, co widzi. Wizyta nie zna innych wizyt.'),
    99: Q('C', 'Kalendarz w pamięci sprawdził, że termin jest wolny. Czemu i tak bywa zajęty podwójnie?', ['Lista visits gubi elementy', 'LocalTime ma małą dokładność', 'Drugi serwer sprawdził to samo w tej samej chwili', 'Wizyta jest rekordem'], 'Oba widziały wolne miejsce. Ostateczną ochronę da ograniczenie w bazie albo blokada.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Każda tabela to jedna klasa z getterami', 'Dane i zasady razem, złego obiektu nie da się utworzyć', 'Zasady najlepiej trzymać w kontrolerze', 'Im więcej setterów, tym lepiej'], 'A baza, strona i JSON korzystają z modelu, zamiast być w środku.'),
  },
  grafiki: [
    { plik: 'q-lista', pytania: [7, 8, 9, 10, 19], svg: ['tabele', { title: 'Co dostaje świat na zewnątrz koszyka?',
      alt: 'Prawdziwa lista pozwala dodawać z pominięciem zasad. Widok i kopia nie pozwalają. Widok pokazuje późniejsze zmiany, kopia nie.',
      tables: [{ name: 'trzy sposoby oddania listy', cols: ['metoda oddaje', 'da się dodać?', 'widać późniejsze zmiany?'], rows: [['items', 'tak, omija zasady', 'tak'], ['unmodifiableList(items)', 'nie', 'tak'], ['List.copyOf(items)', 'nie', 'nie']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok', '1,2': 'host', '2,2': 'net' } }], note: 'Najprostszy bezpieczny wybór to kopia.' }] },
    { plik: 'q-encja', pytania: [15, 20, 88], svg: ['tabele', { title: 'Encja i wartość',
      alt: 'Klient ma numer i po zmianie nazwiska to nadal ten sam klient. Kwota nie ma numeru, inna liczba to inna kwota.',
      tables: [{ name: 'jak rozpoznać', cols: ['pytanie', 'klient nr 7', 'kwota 100 zł'], rows: [['ma numer?', 'tak', 'nie'], ['po zmianie pola', 'ten sam klient', 'inna kwota'], ['equals()', 'po numerze', 'po wszystkich polach'], ['w Javie', 'klasa', 'rekord']], cell: { '1,1': 'net', '1,2': 'host', '2,1': 'net', '2,2': 'host' } }], note: 'Zapytaj: „czy obchodzi mnie, który to egzemplarz?”.' }] },
    { plik: 'q-boolean', pytania: [22, 37, 38], svg: ['tabele', { title: 'Trzy pola boolean pozwalają na bzdury',
      alt: 'Kombinacja wysłane bez opłacenia i wysłane razem z anulowane nie ma sensu, ale pola boolean ją przyjmą. Enum ma tylko cztery wartości.',
      tables: [{ name: 'paid, shipped, cancelled', cols: ['paid', 'shipped', 'cancelled', 'co to znaczy?'], rows: [['nie', 'nie', 'nie', 'NOWE'], ['tak', 'nie', 'nie', 'OPLACONE'], ['tak', 'tak', 'nie', 'WYSLANE'], ['nie', 'nie', 'tak', 'ANULOWANE'], ['nie', 'tak', 'nie', '???'], ['tak', 'tak', 'tak', '???']], cell: { '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'ok', '4,3': 'no', '5,3': 'no' } }], note: 'Enum ma dokładnie cztery wartości i żadnych znaków zapytania.' }] },
    { plik: 'q-grosz', pytania: [62, 63], svg: ['tabele', { title: '100 zł na trzy osoby',
      alt: 'Trzy razy 33,33 daje 99,99 i ginie grosz. Gdy pierwsza osoba płaci 33,34, suma wynosi 100.',
      tables: [{ name: 'dwa sposoby podziału', cols: ['osoba', 'zwykłe dzielenie', 'z rozdaną resztą'], rows: [['Anna', '33,33', '33,34'], ['Olek', '33,33', '33,33'], ['Ewa', '33,33', '33,33'], ['razem', '99,99', '100,00']], cell: { '0,2': 'host', '3,1': 'no', '3,2': 'ok' } }], note: 'Zawsze sprawdź, czy części dają z powrotem całość.' }] },
    { plik: 'q-wizyty', pytania: [18, 98], svg: ['tabele', { title: 'Czy wizyta nakłada się na 10:00–10:30?',
      alt: 'Wizyta od 10:30 tylko się styka i jest dozwolona. Wizyta 10:10 do 10:20 oraz 9:00 do 10:01 nakładają się.',
      tables: [{ name: 'nowa.from < 10:30 oraz 10:00 < nowa.to', cols: ['nowa wizyta', 'zaczyna przed 10:30?', 'kończy po 10:00?', 'wynik'], rows: [['10:30–11:00', 'nie', 'tak', 'wolne'], ['10:10–10:20', 'tak', 'tak', 'zajęte'], ['09:00–10:01', 'tak', 'tak', 'zajęte'], ['09:00–10:00', 'tak', 'nie', 'wolne']], cell: { '0,3': 'ok', '1,3': 'no', '2,3': 'no', '3,3': 'ok' } }], note: 'Zajęte jest tylko wtedy, gdy oba warunki są prawdziwe.' }] },
  ],
};
