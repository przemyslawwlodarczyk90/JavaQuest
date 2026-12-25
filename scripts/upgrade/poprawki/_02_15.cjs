// 02/15 Wzorce projektowe
const M = (klasy, main, imp) => (imp ? imp + '\n\n' : '') + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const LISTY = 'import java.util.ArrayList;\nimport java.util.List;';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja — kapszton rozdziału', nowyNaglowek: 'O czym jest ta lekcja', tekst: 'Ta lekcja zamyka rozdział o programowaniu obiektowym. Klasy, interfejsy i dziedziczenie składają się tu w cztery nazwane, sprawdzone przepisy na częste problemy: Singleton, Builder, Strategy i Observer. W zadaniach i quizie poznasz też kilka następnych.' },
    { naglowek: 'Czym jest wzorzec projektowy — i czym NIE jest', tekst: 'Wzorzec projektowy to nazwany, sprawdzony sposób na problem, który wraca w wielu programach. Nie jest gotowym kodem do skopiowania ani biblioteką, którą się włącza, tylko ogólnym układem klas. Dopasowujesz go do swojej sytuacji.\n\nDruga korzyść to wspólny słownik. Gdy ktoś mówi „tu jest Strategy”, reszta zespołu z grubsza wie, jak wygląda ten kod, zanim go otworzy.' },
    { naglowek: 'Wzorce jako sprawdzone przepisy kulinarne', tekst: 'Przepis na beszamel to nie sos w słoiku, tylko kolejność czynności: roztop masło, dodaj mąkę, wlewaj mleko partiami. Proporcje dobierasz do liczby gości.\n\nWzorzec działa podobnie. Strategy to przepis na problem „chcę wymieniać sposób działania bez przerabiania reszty”. Układ klas jest zawsze podobny, ale klasy wstawiasz własne.' },
    { naglowek: 'Cztery wzorce, cztery różne problemy', tekst: 'Każdy z czterech wzorców tej lekcji odpowiada na inną potrzebę:', kod: `Singleton -> "potrzebuję dokładnie jednego obiektu"           (np. konfiguracja)
Builder   -> "składam obiekt z wielu ustawień"                (np. zapytanie HTTP)
Strategy  -> "chcę podmieniać sposób działania"               (np. metoda płatności)
Observer  -> "o zmianie ma się dowiedzieć wielu"              (np. stacja pogodowa)`, grafika: { plik: 'cztery-wzorce', svg: ['warstwy', {
      title: 'Jaki masz problem, taki wzorzec',
      alt: 'Jeden wspólny obiekt to Singleton, wiele ustawień to Builder, wymienny sposób działania to Strategy, a powiadamianie wielu odbiorców to Observer.',
      rows: [{ name: 'jeden obiekt', desc: 'wszyscy mają dostać ten sam', tag: 'Singleton', tone: 'net' }, { name: 'dużo ustawień', desc: 'konstruktor z ośmioma parametrami', tag: 'Builder', tone: 'host' }, { name: 'różne sposoby', desc: 'karta, BLIK, przelew', tag: 'Strategy', tone: 'ok' }, { name: 'wielu odbiorców', desc: 'cena się zmieniła, kto ma wiedzieć?', tag: 'Observer', tone: 'vio' }],
      note: 'Zaczynaj od problemu po lewej, a nie od nazwy po prawej.' }] } },
    { naglowek: 'Singleton: jeden obiekt dla całej aplikacji', tekst: 'Prywatny konstruktor blokuje `new` z zewnątrz. Zostaje jedna droga: metoda statyczna, która za każdym razem oddaje ten sam obiekt.\n\nTa wersja jest dobra dla jednego wątku. Gdyby dwa wątki weszły w `if` w tej samej chwili, powstałyby dwa obiekty. Proste i bezpieczne wyjścia to pole `private static final AppDatabase INSTANCE = new AppDatabase();` albo enum z jedną stałą.', kod: `class AppDatabase {
    private static AppDatabase instance;
    private AppDatabase() { System.out.println("[DB] Połączenie nawiązane."); }

    static AppDatabase getInstance() {
        if (instance == null) {
            instance = new AppDatabase(); // tylko przy pierwszym wywołaniu
        }
        return instance;
    }
}

AppDatabase db1 = AppDatabase.getInstance();
AppDatabase db2 = AppDatabase.getInstance();
System.out.println(db1 == db2); // true: to ten sam obiekt` },
    { naglowek: 'Strategy: wymienny algorytm wstrzykiwany w czasie działania', tekst: 'Koszyk nie wie, jak płaci klient. Zna tylko interfejs `PaymentStrategy`. Konkretny sposób podajesz z zewnątrz i możesz go zmienić bez ruszania klasy `ShoppingCart`.', kod: `interface PaymentStrategy {
    void pay(double amount);
}

class ShoppingCart {
    private PaymentStrategy paymentStrategy;

    void setPaymentStrategy(PaymentStrategy strategy) { this.paymentStrategy = strategy; }
    void checkout(double total) { paymentStrategy.pay(total); }
}

ShoppingCart cart = new ShoppingCart();
cart.setPaymentStrategy(new BlikPayment("123456"));
cart.checkout(150.0); // zapłaci BLIK-iem, choć koszyk o BLIK-u nic nie wie`, grafika: { plik: 'strategy', svg: ['pamiec', {
      title: 'Koszyk trzyma jeden wymienny sposób płatności',
      alt: 'Koszyk wskazuje obiekt BlikPayment. Obok czeka CashPayment, na który można przestawić pole paymentStrategy.',
      vars: [{ name: 'cart', to: 0, row: 0 }, { name: 'gotowka', to: 2, row: 1 }], objects: [{ name: 'ShoppingCart', lines: ['paymentStrategy'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'BlikPayment', lines: ['pay(): BLIK'], col: 1, row: 0, tone: 'ok' }, { name: 'CashPayment', lines: ['pay(): gotówka'], col: 1, row: 1, tone: 'host' }],
      note: 'setPaymentStrategy(gotowka) przestawia strzałkę i nic więcej.' }] } },
    { naglowek: 'Co dzieje się przy zmianie strategii płatności', tekst: '1. `cart.setPaymentStrategy(new BlikPayment("123456"))` zapisuje w koszyku strzałkę do nowego obiektu.\n2. Pole ma typ interfejsu `PaymentStrategy`, więc koszyk nie wie, że to BLIK.\n3. `cart.checkout(150.0)` woła `paymentStrategy.pay(150.0)`. Dzięki polimorfizmowi działa metoda obiektu, który tam naprawdę jest.\n4. Po `cart.setPaymentStrategy(new CashPayment())` to samo `checkout(150.0)` uruchomi inny kod. W klasie koszyka nic się nie zmieniło.\n\nUwaga: jeśli nikt nie ustawi strategii, pole ma wartość `null` i `checkout()` rzuci `NullPointerException`. Bezpieczniej przyjąć ją w konstruktorze.' },
    { naglowek: 'Builder i Observer — przypomnienie i rozwinięcie', tekst: 'Builder pomaga, gdy konstruktor z dziesięcioma parametrami jest nieczytelny. Każde ustawienie ma własną metodę z nazwą, kolejność jest dowolna, a `.build()` sprawdza dane i oddaje gotowy obiekt.\n\nObserver pomaga, gdy jeden obiekt się zmienia, a dowiedzieć ma się wielu. `WeatherStation` trzyma listę obserwatorów i przy każdej zmianie temperatury woła u każdego `update()`. Nie wie, czy po drugiej stronie jest telefon, telewizor czy plik. Kto nie chce już powiadomień, wypisuje się z listy.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Singleton: konfiguracja, wspólny logger. W Springu ten sam skutek daje zwykły bean: domyślnie powstaje jeden na całą aplikację i nie trzeba pisać wzorca.\n- Strategy: `Comparator` podawany do sortowania, metody płatności, sposoby naliczania rabatu.\n- Observer: kliknięcia w oknie programu, zdarzenia w Springu, kolejki wiadomości.\n- Builder: `HttpRequest.newBuilder()` z biblioteki standardowej, konfiguracje z wieloma ustawieniami.' },
    { naglowek: 'Pułapka: Singleton jako ukryta, globalna zależność', tekst: 'Do Singletona można sięgnąć z każdego miejsca, więc łatwo zrobić z niego zmienną globalną. Klasa, która woła `AppDatabase.getInstance()` w środku metody, ukrywa, że potrzebuje bazy: nie widać tego w konstruktorze. Trudniej ją też przetestować, bo nie ma jak podać udawanej bazy.' },
    { naglowek: 'Ukryta zależność od Singletona wewnątrz metody', tekst: 'Ktoś patrzy na `new OrderService()` i nie ma pojęcia, że potrzebna jest baza. Test tej klasy zawsze połączy się z prawdziwą.', kod: `class OrderService {
    void placeOrder(String item) {
        AppDatabase db = AppDatabase.getInstance(); // tego z zewnątrz nie widać
        db.saveOrder(item);
    }
}` },
    { naglowek: 'Naprawa: jawne wstrzyknięcie zależności', tekst: 'Klasa mówi w konstruktorze, czego potrzebuje, i zna tylko interfejs. W programie dostaje prawdziwą bazę, a w teście prostą podróbkę. To ten sam pomysł co w Strategy, a robi to za ciebie np. Spring.', kod: `interface OrderStore { void saveOrder(String item); } // AppDatabase go implementuje

class OrderService {
    private final OrderStore store; // widać, czego potrzebuje

    OrderService(OrderStore store) { this.store = store; }

    void placeOrder(String item) { store.saveOrder(item); }
}

new OrderService(AppDatabase.getInstance()); // w programie

List<String> zapisane = new ArrayList<>();
new OrderService(zapisane::add);             // w teście: zwykła lista zamiast bazy` },
    { naglowek: 'Kiedy sięgać po wzorzec, a kiedy nie', tekst: 'Najpierw problem, potem wzorzec. Nie szukaj miejsca na wzorzec, który właśnie poznałeś.\n\n- Singleton: gdy drugi obiekt byłby błędem. Najpierw rozważ jeden obiekt przekazywany przez konstruktor.\n- Strategy: gdy sposobów jest kilka i dochodzą następne. Przy dwóch stałych przypadkach zwykły `if` jest prostszy.\n- Observer: gdy obiekt nie powinien wiedzieć, kto go słucha.\n- Builder: gdy konstruktor ma więcej niż 3-4 parametry, zwłaszcza opcjonalne.\n\nKażdy wzorzec dokłada klasy, które ktoś musi potem przeczytać.' },
    { naglowek: 'Podsumowanie', tekst: 'Wzorzec projektowy to nazwany układ klas na powtarzający się problem. Singleton pilnuje jednego obiektu, ale łatwo robi się z niego ukryta zależność. Builder składa obiekt z wielu ustawień. Strategy pozwala podmienić sposób działania za wspólnym interfejsem. Observer powiadamia wielu odbiorców, których nadawca nie zna. Klasyczna książka tzw. Gang of Four opisuje 23 wzorce, a kilka następnych czeka w zadaniach.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'Prywatny konstruktor, prywatne statyczne pole i statyczna metoda getInstance(), która tworzy obiekt tylko za pierwszym razem.', solution: `class Logger {
    private static Logger instance;
    private Logger() { }

    static Logger getInstance() { // wersja dla jednego wątku
        if (instance == null) instance = new Logger();
        return instance;
    }
    void log(String message) { System.out.println("[LOG] " + message); }
}

public static void main(String[] args) {
    Logger l1 = Logger.getInstance();
    Logger l2 = Logger.getInstance();
    l1.log("Start aplikacji");
    System.out.println("Ten sam obiekt? " + (l1 == l2)); // true
}` },
    2: { solution: `class House {
    private final int rooms, floors;
    private final String color;
    private final boolean hasGarage;

    private House(Builder b) { rooms = b.rooms; floors = b.floors; color = b.color; hasGarage = b.hasGarage; }
    @Override public String toString() {
        return "pokoje: " + rooms + ", piętra: " + floors + ", kolor: " + color + ", garaż: " + (hasGarage ? "tak" : "nie");
    }

    static class Builder {
        private int rooms = 1, floors = 1;
        private String color = "szary";
        private boolean hasGarage;

        Builder rooms(int r) { rooms = r; return this; }
        Builder floors(int f) { floors = f; return this; }
        Builder color(String c) { color = c; return this; }
        Builder hasGarage(boolean g) { hasGarage = g; return this; }
        House build() {
            if (rooms < 1 || floors < 1) throw new IllegalStateException("Dom musi mieć pokój i piętro");
            return new House(this);
        }
    }
}

public static void main(String[] args) {
    System.out.println(new House.Builder().rooms(5).floors(2).color("biały").hasGarage(true).build());
    System.out.println(new House.Builder().build()); // same wartości domyślne
}` },
    3: { hint: 'NumberSorter ma pole typu SortStrategy i w sort() woła jego metodę. Malejąco: posortuj rosnąco i odwróć tablicę.', solution: `import java.util.Arrays;

interface SortStrategy { void sort(int[] arr); }

class AscendingSort implements SortStrategy {
    public void sort(int[] arr) { Arrays.sort(arr); }
}
class DescendingSort implements SortStrategy {
    public void sort(int[] arr) {
        Arrays.sort(arr);
        for (int i = 0, j = arr.length - 1; i < j; i++, j--) { int t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    }
}
class NumberSorter {
    private SortStrategy strategy = new AscendingSort(); // domyślna, żeby pole nie było null
    void setStrategy(SortStrategy s) { strategy = s; }
    void sort(int[] arr) { strategy.sort(arr); }
}

public static void main(String[] args) {
    NumberSorter sorter = new NumberSorter();
    int[] arr = { 5, 3, 8, 1 };
    sorter.sort(arr);
    System.out.println(Arrays.toString(arr)); // [1, 3, 5, 8]
    sorter.setStrategy(new DescendingSort());
    sorter.sort(arr);
    System.out.println(Arrays.toString(arr)); // [8, 5, 3, 1]
}` },
    4: { prompt: 'Interfejs Observer z metodą void update(String message). Klasa Subject z addObserver, removeObserver, notifyObservers. 2 obserwatorów wypisuje wiadomości. Wyślij 3 zdarzenia, a po drugim wypisz jednego obserwatora z listy.', hint: 'Nie nazywaj metody notifyAll(): taką bez parametrów ma już klasa Object i służy do czegoś innego. Obserwatora zapamiętaj w zmiennej, żeby móc go potem usunąć.', solution: `import java.util.ArrayList;
import java.util.List;

interface Observer { void update(String message); }

class Subject {
    private final List<Observer> observers = new ArrayList<>();
    void addObserver(Observer o) { observers.add(o); }
    void removeObserver(Observer o) { observers.remove(o); }
    void notifyObservers(String message) { for (Observer o : observers) o.update(message); }
}

public static void main(String[] args) {
    Subject subject = new Subject();
    Observer first = msg -> System.out.println("Pierwszy: " + msg);
    Observer second = msg -> System.out.println("Drugi: " + msg);
    subject.addObserver(first);
    subject.addObserver(second);

    subject.notifyObservers("zdarzenie 1");
    subject.notifyObservers("zdarzenie 2");
    subject.removeObserver(second);
    subject.notifyObservers("zdarzenie 3"); // dostaje już tylko pierwszy
}` },
    5: { hint: 'AnimalFactory.create() wybiera klasę przez switch. Dla nieznanego typu rzuć wyjątek zamiast zwracać null.', solution: `interface Animal { String sound(); }
class Dog implements Animal { public String sound() { return "Hau"; } }
class Cat implements Animal { public String sound() { return "Miau"; } }
class Bird implements Animal { public String sound() { return "Ćwir"; } }

class AnimalFactory {
    static Animal create(String type) {
        return switch (type) {
            case "dog" -> new Dog();
            case "cat" -> new Cat();
            case "bird" -> new Bird();
            default -> throw new IllegalArgumentException("Nieznany typ: " + type);
        };
    }
}

public static void main(String[] args) {
    for (String type : new String[]{ "dog", "cat", "bird", "fish" }) {
        try {
            System.out.println(type + ": " + AnimalFactory.create(type).sound());
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}` },
    6: { hint: 'Dekorator ma ten sam interfejs i w polu trzyma inny TextFormatter. Woła jego format(), a potem dokłada swoje znaki.', solution: `interface TextFormatter { String format(String text); }

class PlainText implements TextFormatter {
    public String format(String text) { return text; }
}
class BoldDecorator implements TextFormatter {
    private final TextFormatter wrapped;
    BoldDecorator(TextFormatter wrapped) { this.wrapped = wrapped; }
    public String format(String text) { return "**" + wrapped.format(text) + "**"; }
}
class ItalicDecorator implements TextFormatter {
    private final TextFormatter wrapped;
    ItalicDecorator(TextFormatter wrapped) { this.wrapped = wrapped; }
    public String format(String text) { return "_" + wrapped.format(text) + "_"; }
}

public static void main(String[] args) {
    TextFormatter plain = new PlainText();
    System.out.println(plain.format("test"));                                          // test
    System.out.println(new BoldDecorator(plain).format("test"));                       // **test**
    System.out.println(new ItalicDecorator(plain).format("test"));                     // _test_
    System.out.println(new BoldDecorator(new ItalicDecorator(plain)).format("test"));  // **_test_**
}` },
    7: { hint: 'Komenda powinna zapamiętać stan sprzed wykonania. Inaczej undo() po włączeniu już świecącej lampy błędnie by ją zgasiło.', solution: `interface Command { void execute(); void undo(); }

class Light {
    private boolean isOn;
    boolean isOn() { return isOn; }
    void set(boolean on) { isOn = on; }
}
class LightOnCommand implements Command {
    private final Light light;
    private boolean before;
    LightOnCommand(Light light) { this.light = light; }
    public void execute() { before = light.isOn(); light.set(true); }
    public void undo() { light.set(before); }
}
class LightOffCommand implements Command {
    private final Light light;
    private boolean before;
    LightOffCommand(Light light) { this.light = light; }
    public void execute() { before = light.isOn(); light.set(false); }
    public void undo() { light.set(before); }
}
class RemoteControl {
    private Command lastCommand;
    void press(Command c) { c.execute(); lastCommand = c; }
    void undo() {
        if (lastCommand == null) return;
        lastCommand.undo();
        lastCommand = null; // tej samej komendy nie cofamy dwa razy
    }
}

public static void main(String[] args) {
    Light light = new Light();
    RemoteControl remote = new RemoteControl();
    remote.press(new LightOnCommand(light));
    System.out.println("Świeci: " + light.isOn());  // true
    remote.undo();
    System.out.println("Po undo: " + light.isOn()); // false
}` },
    8: { solution: `abstract class Beverage {
    final void makeDrink() { // kolejność ustala klasa bazowa
        boilWater();
        brew();
        pour();
        addCondiments();
    }
    private void boilWater() { System.out.println("Gotuję wodę"); }
    private void pour() { System.out.println("Nalewam do filiżanki"); }
    abstract void brew();
    abstract void addCondiments();
}
class Tea extends Beverage {
    void brew() { System.out.println("Parzę herbatę"); }
    void addCondiments() { System.out.println("Dodaję cytrynę"); }
}
class Coffee extends Beverage {
    void brew() { System.out.println("Parzę kawę"); }
    void addCondiments() { System.out.println("Dodaję mleko i cukier"); }
}

public static void main(String[] args) {
    new Tea().makeDrink();
    System.out.println("---");
    new Coffee().makeDrink();
}` },
    9: { prompt: 'Interfejs Image z metodą void display(). RealImage ładuje plik już w konstruktorze (wypisz „Ładowanie [filename]”). ProxyImage tworzy RealImage dopiero przy pierwszym display(). Przetestuj: stwórz ProxyImage i wywołaj display() dwa razy.', hint: 'ProxyImage zna nazwę pliku, a pole z RealImage zostawia na początku jako null. Uzupełnia je przy pierwszym display().', solution: `interface Image { void display(); }

class RealImage implements Image {
    private final String filename;
    RealImage(String filename) {
        this.filename = filename;
        System.out.println("Ładowanie " + filename); // kosztowna część
    }
    public void display() { System.out.println("Wyświetlanie " + filename); }
}
class ProxyImage implements Image {
    private final String filename;
    private RealImage realImage;
    ProxyImage(String filename) { this.filename = filename; }
    public void display() {
        if (realImage == null) realImage = new RealImage(filename);
        realImage.display();
    }
}

public static void main(String[] args) {
    Image image = new ProxyImage("zdjecie.jpg");
    System.out.println("Obiekt gotowy, plik jeszcze nieruszony");
    image.display(); // ładowanie i wyświetlanie
    image.display(); // samo wyświetlanie
}` },
    10: { prompt: 'Interfejs EuropeanSocket z metodą int getVolts() → 230. Interfejs USASocket z metodą int volts() → 110. Klasa EuroToUSAAdapter implementuje USASocket, a w środku ma EuropeanSocket. Urządzenie przyjmuje tylko USASocket. Podłącz je przez adapter.', hint: 'Adapter ma interfejs, którego oczekuje urządzenie, a w polu trzyma obiekt z drugim interfejsem i tłumaczy wywołania.', solution: `interface EuropeanSocket { int getVolts(); }
interface USASocket { int volts(); }

class WallSocket implements EuropeanSocket {
    public int getVolts() { return 230; }
}
class EuroToUSAAdapter implements USASocket {
    private final EuropeanSocket euro;
    EuroToUSAAdapter(EuropeanSocket euro) { this.euro = euro; }
    public int volts() { return euro.getVolts() * 110 / 230; } // przeliczenie, jak w transformatorze
}
class AmericanShaver { // zna wyłącznie USASocket
    void plugIn(USASocket socket) {
        System.out.println(socket.volts() == 110 ? "Działa na " + socket.volts() + " V" : "Złe napięcie: " + socket.volts());
    }
}

public static void main(String[] args) {
    EuropeanSocket wall = new WallSocket();
    // new AmericanShaver().plugIn(wall); nie skompiluje się: to inny interfejs
    new AmericanShaver().plugIn(new EuroToUSAAdapter(wall)); // Działa na 110 V
}` },
    11: { hint: 'Zapamiętaj części w polach i złóż SQL dopiero w build(). Wtedy kolejność wywołań nie ma znaczenia.', solution: `class QueryBuilder {
    private String columns = "*", table, where, orderBy;
    private Integer limit;

    QueryBuilder select(String... c) { columns = String.join(", ", c); return this; }
    QueryBuilder from(String t) { table = t; return this; }
    QueryBuilder where(String cond) { where = where == null ? cond : where + " AND " + cond; return this; }
    QueryBuilder orderBy(String col) { orderBy = col; return this; }
    QueryBuilder limit(int n) { limit = n; return this; }

    String build() {
        if (table == null) throw new IllegalStateException("Brakuje from()");
        StringBuilder sql = new StringBuilder("SELECT " + columns + " FROM " + table);
        if (where != null) sql.append(" WHERE ").append(where);
        if (orderBy != null) sql.append(" ORDER BY ").append(orderBy);
        if (limit != null) sql.append(" LIMIT ").append(limit);
        return sql.toString();
    }
}

public static void main(String[] args) {
    System.out.println(new QueryBuilder().select("id", "name").from("users").where("age > 18").where("active = true").build());
    System.out.println(new QueryBuilder().limit(10).orderBy("created_at").from("orders").build());
    // Tekstu od użytkownika nigdy nie doklejaj do SQL. Do tego służą parametry (?) w PreparedStatement.
}` },
    12: { hint: 'Checkout zna tylko interfejs. pay() zwraca, czy się udało, więc sprawdź wynik i pokaż go użytkownikowi.', solution: `interface PaymentStrategy {
    boolean pay(double amount);
    String name();
}
class CreditCard implements PaymentStrategy {
    private double limit;
    CreditCard(double limit) { this.limit = limit; }
    public boolean pay(double amount) {
        if (amount > limit) return false;
        limit -= amount;
        return true;
    }
    public String name() { return "Karta"; }
}
class PayPal implements PaymentStrategy {
    public boolean pay(double amount) { return true; }
    public String name() { return "PayPal"; }
}
class Bitcoin implements PaymentStrategy {
    public boolean pay(double amount) { return true; }
    public String name() { return "Bitcoin"; }
}
class BankTransfer implements PaymentStrategy {
    public boolean pay(double amount) { return true; }
    public String name() { return "Przelew"; }
}
class Checkout {
    private final PaymentStrategy strategy;
    Checkout(PaymentStrategy strategy) { this.strategy = strategy; }
    void process(double amount) {
        System.out.println(strategy.name() + ", " + amount + ": " + (strategy.pay(amount) ? "zapłacono" : "odmowa"));
    }
}

public static void main(String[] args) {
    PaymentStrategy[] all = { new CreditCard(500), new CreditCard(100), new PayPal(), new Bitcoin(), new BankTransfer() };
    for (PaymentStrategy s : all) new Checkout(s).process(199.99); // druga karta ma za mały limit
}` },
    13: { hint: 'Zapamiętaj obserwatora w zmiennej, żeby po trzeciej zmianie podać go do removeObserver().', solution: `import java.util.ArrayList;
import java.util.List;

interface StockObserver { void onPriceChange(String ticker, double price); }

class MobileAlert implements StockObserver {
    public void onPriceChange(String t, double p) { System.out.println("  Telefon: " + t + " " + p); }
}
class EmailAlert implements StockObserver {
    public void onPriceChange(String t, double p) { System.out.println("  E-mail: " + t + " " + p); }
}
class DatabaseLogger implements StockObserver {
    private int saved = 0;
    public void onPriceChange(String t, double p) { System.out.println("  Baza: wpis nr " + ++saved); }
}
class StockMarket {
    private final String tickerSymbol;
    private double currentPrice;
    private final List<StockObserver> observers = new ArrayList<>();
    StockMarket(String ticker) { tickerSymbol = ticker; }

    void addObserver(StockObserver o) { observers.add(o); }
    void removeObserver(StockObserver o) { observers.remove(o); }
    void setPrice(double price) {
        if (price == currentPrice) return; // bez zmiany nie ma o czym mówić
        currentPrice = price;
        for (StockObserver o : observers) o.onPriceChange(tickerSymbol, price);
    }
}

public static void main(String[] args) {
    StockMarket market = new StockMarket("JAVA");
    StockObserver email = new EmailAlert();
    market.addObserver(new MobileAlert());
    market.addObserver(email);
    market.addObserver(new DatabaseLogger());

    double[] prices = { 100, 105, 98, 110, 120 };
    for (int i = 0; i < prices.length; i++) {
        System.out.println("Zmiana " + (i + 1));
        market.setPrice(prices[i]);
        if (i == 2) market.removeObserver(email); // od czwartej zmiany bez e-maili
    }
}` },
    14: { hint: 'Wspólna klasa abstrakcyjna trzyma opakowaną kawę, nazwę dodatku i dopłatę. Każdy dodatek podaje tylko swoje wartości. Kwoty licz w groszach.', solution: `interface Coffee {
    String getDescription();
    int getCost(); // w groszach, żeby uniknąć 0.1 + 0.2 z double
}
class Espresso implements Coffee {
    public String getDescription() { return "Espresso"; }
    public int getCost() { return 800; }
}
class Latte implements Coffee {
    public String getDescription() { return "Latte"; }
    public int getCost() { return 1200; }
}
abstract class CoffeeDecorator implements Coffee {
    private final Coffee wrapped;
    private final String name;
    private final int extra;
    CoffeeDecorator(Coffee wrapped, String name, int extra) { this.wrapped = wrapped; this.name = name; this.extra = extra; }
    public String getDescription() { return wrapped.getDescription() + " + " + name; }
    public int getCost() { return wrapped.getCost() + extra; }
}
class Milk extends CoffeeDecorator { Milk(Coffee c) { super(c, "mleko", 50); } }
class Sugar extends CoffeeDecorator { Sugar(Coffee c) { super(c, "cukier", 20); } }
class Vanilla extends CoffeeDecorator { Vanilla(Coffee c) { super(c, "wanilia", 100); } }
class ExtraShot extends CoffeeDecorator { ExtraShot(Coffee c) { super(c, "dodatkowe espresso", 150); } }

public static void main(String[] args) {
    Coffee[] order = { new Sugar(new Milk(new ExtraShot(new Espresso()))), new Vanilla(new Latte()) };
    for (Coffee c : order)
        System.out.println(c.getDescription() + " = " + c.getCost() / 100 + "." + String.format("%02d", c.getCost() % 100)); // 10.20 i 13.00
}` },
    15: { prompt: 'Abstrakcyjna klasa Notification z abstract send(String to, String message). Abstrakcyjna klasa NotificationFactory z metodą fabrykującą abstract Notification createNotification() i zwykłą metodą notifyUser(), która z niej korzysta. Podklasy: EmailNotificationFactory, SMSNotificationFactory, PushNotificationFactory. Każda zwraca swój typ Notification.', hint: 'notifyUser() jest wspólna i nie wie, co powstanie. O klasie decyduje podklasa w createNotification().', solution: `abstract class Notification { abstract void send(String to, String message); }

class EmailNotification extends Notification {
    void send(String to, String message) { System.out.println("E-mail do " + to + ": " + message); }
}
class SMSNotification extends Notification {
    void send(String to, String message) { System.out.println("SMS do " + to + ": " + message); }
}
class PushNotification extends Notification {
    void send(String to, String message) { System.out.println("Push do " + to + ": " + message); }
}

abstract class NotificationFactory {
    abstract Notification createNotification();
    void notifyUser(String to, String message) {
        if (message.isBlank()) throw new IllegalArgumentException("Pusta wiadomość"); // wspólne sprawdzenie
        createNotification().send(to, message);
    }
}
class EmailNotificationFactory extends NotificationFactory {
    Notification createNotification() { return new EmailNotification(); }
}
class SMSNotificationFactory extends NotificationFactory {
    Notification createNotification() { return new SMSNotification(); }
}
class PushNotificationFactory extends NotificationFactory {
    Notification createNotification() { return new PushNotification(); }
}

public static void main(String[] args) {
    NotificationFactory[] factories = { new EmailNotificationFactory(), new SMSNotificationFactory(), new PushNotificationFactory() };
    for (NotificationFactory f : factories) f.notifyUser("Ola", "Paczka czeka");
}` },
    16: { hint: 'Dwa stosy: wykonane i cofnięte. undo() przenosi komendę na drugi, redo() z powrotem. Nowa komenda czyści stos cofniętych.', solution: `import java.util.ArrayDeque;
import java.util.Deque;

interface Command { void execute(); void undo(); }

class TextEditor { final StringBuilder content = new StringBuilder(); }

class TypeCommand implements Command {
    private final TextEditor editor; private final String text;
    TypeCommand(TextEditor editor, String text) { this.editor = editor; this.text = text; }
    public void execute() { editor.content.append(text); }
    public void undo() { editor.content.setLength(editor.content.length() - text.length()); }
}
class DeleteCommand implements Command {
    private final TextEditor editor; private final int count; private String deleted;
    DeleteCommand(TextEditor editor, int count) { this.editor = editor; this.count = count; }
    public void execute() {
        int from = Math.max(0, editor.content.length() - count);
        deleted = editor.content.substring(from);
        editor.content.setLength(from);
    }
    public void undo() { editor.content.append(deleted); }
}
class ReplaceCommand implements Command {
    private final TextEditor editor; private final String from, to; private String before;
    ReplaceCommand(TextEditor editor, String from, String to) { this.editor = editor; this.from = from; this.to = to; }
    public void execute() { before = editor.content.toString(); set(before.replace(from, to)); }
    public void undo() { set(before); }
    private void set(String text) { editor.content.setLength(0); editor.content.append(text); }
}
class CommandHistory {
    private final Deque<Command> done = new ArrayDeque<>(), undone = new ArrayDeque<>();
    void execute(Command c) { c.execute(); done.push(c); undone.clear(); }
    void undo() { if (!done.isEmpty()) { Command c = done.pop(); c.undo(); undone.push(c); } }
    void redo() { if (!undone.isEmpty()) { Command c = undone.pop(); c.execute(); done.push(c); } }
}

public static void main(String[] args) {
    TextEditor editor = new TextEditor();
    CommandHistory history = new CommandHistory();
    history.execute(new TypeCommand(editor, "Hello"));
    history.execute(new TypeCommand(editor, " World"));
    history.execute(new DeleteCommand(editor, 5));
    System.out.println("[" + editor.content + "]"); // [Hello ]
    history.undo();
    System.out.println("[" + editor.content + "]"); // [Hello World]
    history.undo();
    System.out.println("[" + editor.content + "]"); // [Hello]
    history.redo();
    System.out.println("[" + editor.content + "]"); // [Hello World]
    history.execute(new ReplaceCommand(editor, "World", "Java"));
    System.out.println("[" + editor.content + "]"); // [Hello Java]
}` },
    17: { hint: 'Jedna fabryka tworzy cały komplet w jednym stylu. renderUI() dostaje fabrykę i nie wie, który to system.', solution: `interface Button { void render(); }
interface Checkbox { void render(); }
interface TextField { void render(); }

class WindowsButton implements Button { public void render() { System.out.println("Przycisk Windows"); } }
class WindowsCheckbox implements Checkbox { public void render() { System.out.println("Pole wyboru Windows"); } }
class WindowsTextField implements TextField { public void render() { System.out.println("Pole tekstowe Windows"); } }
class MacButton implements Button { public void render() { System.out.println("Przycisk Mac"); } }
class MacCheckbox implements Checkbox { public void render() { System.out.println("Pole wyboru Mac"); } }
class MacTextField implements TextField { public void render() { System.out.println("Pole tekstowe Mac"); } }

interface UIFactory {
    Button createButton();
    Checkbox createCheckbox();
    TextField createTextField();
}
class WindowsFactory implements UIFactory {
    public Button createButton() { return new WindowsButton(); }
    public Checkbox createCheckbox() { return new WindowsCheckbox(); }
    public TextField createTextField() { return new WindowsTextField(); }
}
class MacFactory implements UIFactory {
    public Button createButton() { return new MacButton(); }
    public Checkbox createCheckbox() { return new MacCheckbox(); }
    public TextField createTextField() { return new MacTextField(); }
}

static void renderUI(UIFactory factory) {
    factory.createButton().render();
    factory.createCheckbox().render();
    factory.createTextField().render();
}

public static void main(String[] args) {
    renderUI(new WindowsFactory());
    renderUI(new MacFactory()); // cały komplet w innym stylu, renderUI bez zmian
}` },
    18: { prompt: 'Wzorzec Facade dla kina domowego: Klasy: Projector (on/off), SoundSystem (volume), Lights (dim/bright), Screen (down/up). CinemaFacade z metodami: watchMovie(String title) i endMovie(). watchMovie: przygaś światła, opuść ekran, włącz projektor, podgłośnij. endMovie: to samo w odwrotnej kolejności.', hint: 'Fasada zna kolejność włączania urządzeń. Kto ogląda film, woła jedną metodę.', solution: `class Projector {
    void on() { System.out.println("Projektor włączony"); }
    void off() { System.out.println("Projektor wyłączony"); }
}
class SoundSystem { void volume(int level) { System.out.println("Głośność: " + level); } }
class Lights {
    void dim() { System.out.println("Światła przygaszone"); }
    void bright() { System.out.println("Światła zapalone"); }
}
class Screen {
    void down() { System.out.println("Ekran opuszczony"); }
    void up() { System.out.println("Ekran podniesiony"); }
}

class CinemaFacade {
    private final Projector projector = new Projector();
    private final SoundSystem sound = new SoundSystem();
    private final Lights lights = new Lights();
    private final Screen screen = new Screen();

    void watchMovie(String title) {
        lights.dim();
        screen.down();
        projector.on();
        sound.volume(8);
        System.out.println("Film: " + title);
    }
    void endMovie() {
        sound.volume(0);
        projector.off();
        screen.up();
        lights.bright();
    }
}

public static void main(String[] args) {
    CinemaFacade cinema = new CinemaFacade();
    cinema.watchMovie("Matrix");
    System.out.println("---");
    cinema.endMovie();
}` },
    19: { hint: 'Automat przekazuje każde wywołanie do bieżącego stanu, a stan ustawia w automacie następny.', solution: `interface VendingState {
    void insertCoin(VendingMachine m);
    void pressButton(VendingMachine m);
    void dispense(VendingMachine m);
}

class NoMoneyState implements VendingState {
    public void insertCoin(VendingMachine m) { System.out.println("Moneta przyjęta"); m.setState(new HasMoneyState()); }
    public void pressButton(VendingMachine m) { System.out.println("Najpierw wrzuć monetę"); }
    public void dispense(VendingMachine m) { System.out.println("Nie ma czego wydać"); }
}
class HasMoneyState implements VendingState {
    public void insertCoin(VendingMachine m) { System.out.println("Moneta już jest"); }
    public void pressButton(VendingMachine m) { System.out.println("Wybrano produkt"); m.setState(new DispensingState()); m.dispense(); }
    public void dispense(VendingMachine m) { System.out.println("Najpierw naciśnij przycisk"); }
}
class DispensingState implements VendingState {
    public void insertCoin(VendingMachine m) { System.out.println("Poczekaj na produkt"); }
    public void pressButton(VendingMachine m) { System.out.println("Już wydaję"); }
    public void dispense(VendingMachine m) { System.out.println("Produkt wydany"); m.setState(new NoMoneyState()); }
}

class VendingMachine { // ani jednego if na stanie
    private VendingState state = new NoMoneyState();
    void setState(VendingState s) { state = s; }
    void insertCoin() { state.insertCoin(this); }
    void pressButton() { state.pressButton(this); }
    void dispense() { state.dispense(this); }
}

public static void main(String[] args) {
    VendingMachine machine = new VendingMachine();
    machine.pressButton(); // Najpierw wrzuć monetę
    machine.insertCoin();
    machine.dispense();    // Najpierw naciśnij przycisk
    machine.pressButton(); // Wybrano produkt, Produkt wydany
    machine.pressButton(); // Najpierw wrzuć monetę
}` },
    20: { solution: `interface MyIterator<T> {
    boolean hasNext();
    T next();
}

class NumberCollection {
    private final int[] numbers;
    NumberCollection(int... numbers) { this.numbers = numbers.clone(); }

    private class ArrayIterator implements MyIterator<Integer> {
        private int index = 0;
        public boolean hasNext() { return index < numbers.length; } // widzi tablicę kolekcji
        public Integer next() {
            if (!hasNext()) throw new java.util.NoSuchElementException();
            return numbers[index++];
        }
    }
    MyIterator<Integer> iterator() { return new ArrayIterator(); }
}

public static void main(String[] args) {
    NumberCollection numbers = new NumberCollection(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
    MyIterator<Integer> it = numbers.iterator();
    while (it.hasNext()) System.out.print(it.next() + " ");
    System.out.println();
    // Z interfejsem java.lang.Iterable zadziałałaby też pętla for-each.
}` },
    21: { prompt: 'Wzorzec Composite dla systemu plików: Interfejs FileSystemItem z: String getName(), long getSize(), void display(int indent). Klasa File (liść) i Directory (kontener) z listą FileSystemItem. Zbuduj strukturę folderów i oblicz łączny rozmiar.', hint: 'Folder pyta każde dziecko o getSize() i sumuje. Nie sprawdza, czy to plik, czy podfolder: podfolder sam policzy swoje.', solution: `import java.util.ArrayList;
import java.util.List;

interface FileSystemItem {
    String getName();
    long getSize();
    void display(int indent);
}

record File(String getName, long getSize) implements FileSystemItem {
    public void display(int indent) { System.out.println(" ".repeat(indent) + getName + " (" + getSize + " B)"); }
}
class Directory implements FileSystemItem {
    private final String name;
    private final List<FileSystemItem> children = new ArrayList<>();
    Directory(String name) { this.name = name; }

    Directory add(FileSystemItem item) { children.add(item); return this; }
    public String getName() { return name; }
    public long getSize() {
        long total = 0;
        for (FileSystemItem c : children) total += c.getSize();
        return total;
    }
    public void display(int indent) {
        System.out.println(" ".repeat(indent) + name + "/ (razem " + getSize() + " B)");
        for (FileSystemItem c : children) c.display(indent + 2);
    }
}

public static void main(String[] args) {
    Directory root = new Directory("projekt")
        .add(new File("opis.txt", 100))
        .add(new Directory("src").add(new File("Main.java", 200)).add(new File("Util.java", 50)))
        .add(new Directory("pusty"));
    root.display(0);
    System.out.println("Łącznie: " + root.getSize()); // 350
}` },
    22: { prompt: 'Wzorzec Chain of Responsibility dla żądań HTTP: Abstrakcyjny Handler z next i handle(Request). Ogniwa: AuthHandler (sprawdza token), RateLimitHandler (najwyżej 2 żądania na użytkownika w tym przykładzie), LoggingHandler, RouteHandler. Przetestuj żądanie z tokenem, bez tokenu i przekroczenie limitu.', hint: 'Ogniwo albo kończy sprawę samo, albo woła passOn(request). setNext() zwraca następne ogniwo, więc łańcuch zbudujesz jedną linią.', solution: `import java.util.HashMap;
import java.util.Map;

record Request(String token, String path) { }

abstract class Handler {
    private Handler next;
    Handler setNext(Handler n) { next = n; return n; }
    protected void passOn(Request r) { if (next != null) next.handle(r); }
    abstract void handle(Request r);
}
class LoggingHandler extends Handler {
    void handle(Request r) { System.out.println("Log: " + r.path()); passOn(r); }
}
class AuthHandler extends Handler {
    void handle(Request r) {
        if (r.token() == null) System.out.println("  401 Unauthorized"); // koniec, dalej nie idzie
        else passOn(r);
    }
}
class RateLimitHandler extends Handler {
    private final int max;
    private final Map<String, Integer> counts = new HashMap<>();
    RateLimitHandler(int max) { this.max = max; }
    void handle(Request r) {
        if (counts.merge(r.token(), 1, Integer::sum) > max) System.out.println("  429 Too Many Requests");
        else passOn(r);
        // Prawdziwy limit działa w czasie: licznik trzeba zerować, np. co sekundę.
    }
}
class RouteHandler extends Handler {
    void handle(Request r) { System.out.println("  200 OK, obsłużono " + r.path()); }
}

public static void main(String[] args) {
    Handler chain = new LoggingHandler();
    chain.setNext(new AuthHandler()).setNext(new RateLimitHandler(2)).setNext(new RouteHandler());

    chain.handle(new Request("ola", "/users"));
    chain.handle(new Request(null, "/users"));
    chain.handle(new Request("ola", "/orders"));
    chain.handle(new Request("ola", "/orders")); // trzecie żądanie Oli: 429
}` },
    23: { prompt: 'Wzorzec Visitor dla figur: Interfejs ShapeVisitor z: visitCircle, visitRectangle, visitTriangle. Figury mają metodę double accept(ShapeVisitor v). Wizytory: AreaVisitor, PerimeterVisitor i DrawVisitor (wypisuje opis figury i zwraca 0). Trójkąt ma trzy boki a, b, c.', hint: 'Figura woła swoją metodę wizytora i podaje siebie: v.visitCircle(this). Pole trójkąta z trzech boków policzysz wzorem Herona.', solution: `interface ShapeVisitor {
    double visitCircle(Circle c);
    double visitRectangle(Rectangle r);
    double visitTriangle(Triangle t);
}
interface Shape { double accept(ShapeVisitor v); }

record Circle(double r) implements Shape {
    public double accept(ShapeVisitor v) { return v.visitCircle(this); }
}
record Rectangle(double w, double h) implements Shape {
    public double accept(ShapeVisitor v) { return v.visitRectangle(this); }
}
record Triangle(double a, double b, double c) implements Shape {
    public double accept(ShapeVisitor v) { return v.visitTriangle(this); }
}

class AreaVisitor implements ShapeVisitor {
    public double visitCircle(Circle c) { return Math.PI * c.r() * c.r(); }
    public double visitRectangle(Rectangle r) { return r.w() * r.h(); }
    public double visitTriangle(Triangle t) {
        double p = (t.a() + t.b() + t.c()) / 2; // wzór Herona
        return Math.sqrt(p * (p - t.a()) * (p - t.b()) * (p - t.c()));
    }
}
class PerimeterVisitor implements ShapeVisitor {
    public double visitCircle(Circle c) { return 2 * Math.PI * c.r(); }
    public double visitRectangle(Rectangle r) { return 2 * (r.w() + r.h()); }
    public double visitTriangle(Triangle t) { return t.a() + t.b() + t.c(); }
}
class DrawVisitor implements ShapeVisitor {
    public double visitCircle(Circle c) { System.out.println("Koło o promieniu " + c.r()); return 0; }
    public double visitRectangle(Rectangle r) { System.out.println("Prostokąt " + r.w() + " x " + r.h()); return 0; }
    public double visitTriangle(Triangle t) { System.out.println("Trójkąt " + t.a() + ", " + t.b() + ", " + t.c()); return 0; }
}

public static void main(String[] args) {
    ShapeVisitor draw = new DrawVisitor(), area = new AreaVisitor(), perimeter = new PerimeterVisitor();
    for (Shape s : new Shape[]{ new Circle(5), new Rectangle(4, 6), new Triangle(3, 4, 5) }) {
        s.accept(draw);
        System.out.printf("  pole %.2f, obwód %.2f%n", s.accept(area), s.accept(perimeter)); // trójkąt: 6 i 12
    }
}` },
    24: { hint: 'Użytkownicy znają tylko pokój. Pokój trzyma mapę: nazwa → użytkownik, i przekazuje wiadomość właściwej osobie.', solution: `import java.util.HashMap;
import java.util.Map;

interface ChatMediator {
    void sendMessage(String from, String to, String msg);
    void addUser(User user);
}
class ChatRoom implements ChatMediator {
    private final Map<String, User> users = new HashMap<>();
    public void addUser(User user) { users.put(user.getName(), user); }
    public void sendMessage(String from, String to, String msg) {
        User recipient = users.get(to);
        if (recipient == null) System.out.println("Nie ma w pokoju: " + to);
        else recipient.receive(from + ": " + msg);
    }
}
class User {
    private final String name;
    private final ChatMediator room;
    User(String name, ChatMediator room) { this.name = name; this.room = room; room.addUser(this); }
    String getName() { return name; }
    void sendTo(String to, String msg) { room.sendMessage(name, to, msg); }
    void receive(String msg) { System.out.println("[" + name + "] " + msg); }
}

public static void main(String[] args) {
    ChatRoom room = new ChatRoom();
    User ala = new User("Ala", room), bob = new User("Bob", room), cela = new User("Cela", room), daw = new User("Daw", room);
    ala.sendTo("Bob", "Cześć!");
    bob.sendTo("Cela", "Idziemy na obiad?");
    cela.sendTo("Daw", "Dołączysz?");
    daw.sendTo("Ewa", "Halo?"); // Nie ma w pokoju: Ewa
}` },
    25: { hint: 'Liczba zwraca siebie, a działanie pyta lewą i prawą stronę o wynik i łączy je swoim znakiem.', solution: `interface Expression { int interpret(); }

record NumberExpression(int value) implements Expression {
    public int interpret() { return value; }
}
record AddExpression(Expression left, Expression right) implements Expression {
    public int interpret() { return left.interpret() + right.interpret(); }
}
record SubtractExpression(Expression left, Expression right) implements Expression {
    public int interpret() { return left.interpret() - right.interpret(); }
}
record MultiplyExpression(Expression left, Expression right) implements Expression {
    public int interpret() { return left.interpret() * right.interpret(); }
}

public static void main(String[] args) {
    // (3 + 4) * (10 - 6)
    Expression expr = new MultiplyExpression(
        new AddExpression(new NumberExpression(3), new NumberExpression(4)),
        new SubtractExpression(new NumberExpression(10), new NumberExpression(6)));
    System.out.println(expr.interpret()); // 28
}` },
    26: { prompt: 'Wzorzec Flyweight dla czcionek: rekord FontStyle z (font, size, bold, italic), czyli danymi, które wiele liter ma wspólne. Klasa FontStyleFactory zapamiętuje utworzone style i oddaje istniejący, jeśli taki już jest. Poproś o 1000 stylów i policz, ile powstało różnych obiektów.', hint: 'Kluczem w mapie może być sam rekord, bo ma equals() i hashCode(). Klucz sklejany z napisów bywa zdradliwy: "A1" + 2 i "A" + 12 dają to samo.', solution: `import java.util.HashMap;
import java.util.Map;
import java.util.Random;

record FontStyle(String font, int size, boolean bold, boolean italic) { }

class FontStyleFactory {
    private final Map<FontStyle, FontStyle> cache = new HashMap<>();

    FontStyle get(String font, int size, boolean bold, boolean italic) {
        FontStyle wanted = new FontStyle(font, size, bold, italic);
        FontStyle known = cache.putIfAbsent(wanted, wanted); // zwraca wcześniejszy albo null
        return known != null ? known : wanted;
    }
    int uniqueCount() { return cache.size(); }
}

public static void main(String[] args) {
    FontStyleFactory factory = new FontStyleFactory();
    Random rnd = new Random(1);
    String[] fonts = { "Arial", "Times" };
    FontStyle[] letters = new FontStyle[1000]; // 1000 liter w dokumencie
    for (int i = 0; i < letters.length; i++)
        letters[i] = factory.get(fonts[rnd.nextInt(2)], 12 + rnd.nextInt(3), rnd.nextBoolean(), rnd.nextBoolean());

    System.out.println("Liter: " + letters.length + ", różnych stylów: " + factory.uniqueCount()); // najwyżej 2 * 3 * 2 * 2 = 24
    System.out.println(factory.get("Arial", 12, true, false) == factory.get("Arial", 12, true, false)); // true
}` },
    27: { prompt: 'Wzorzec Memento dla edytora tekstu: Klasa TextEditor z content i historią migawek. Rekord TextMemento (zapisany stan). Metody: save(), restore(TextMemento), undo(). Symuluj: pisanie, save, pisanie, pisanie, undo do ostatniego zapisu.', hint: 'Do migawki zapisz String, a nie sam StringBuilder: ten drugi zmieniałby się dalej razem z edytorem.', solution: `import java.util.ArrayDeque;
import java.util.Deque;

record TextMemento(String content) { }

class TextEditor {
    private final StringBuilder content = new StringBuilder();
    private final Deque<TextMemento> history = new ArrayDeque<>();

    void type(String text) { content.append(text); }
    void save() { history.push(new TextMemento(content.toString())); }
    void restore(TextMemento m) { content.setLength(0); content.append(m.content()); }
    void undo() { if (!history.isEmpty()) restore(history.pop()); }
    String getContent() { return content.toString(); }
}

public static void main(String[] args) {
    TextEditor editor = new TextEditor();
    editor.type("Drogi pamiętniku");
    editor.save();
    editor.type(", dziś");
    editor.type(" nic się nie działo");
    System.out.println("Przed undo: " + editor.getContent());
    editor.undo();
    System.out.println("Po undo: " + editor.getContent()); // Drogi pamiętniku
}` },
    28: { hint: 'Figura ma pole Renderer i zleca mu rysowanie. Nowa figura albo nowy sposób rysowania to jedna klasa, a nie cała seria.', solution: `interface Renderer {
    void renderCircle(double r);
    void renderRect(double w, double h);
}
class VectorRenderer implements Renderer {
    public void renderCircle(double r) { System.out.println("Wektorowo: koło r=" + r); }
    public void renderRect(double w, double h) { System.out.println("Wektorowo: prostokąt " + w + " x " + h); }
}
class RasterRenderer implements Renderer {
    public void renderCircle(double r) { System.out.println("Pikselami: koło r=" + r); }
    public void renderRect(double w, double h) { System.out.println("Pikselami: prostokąt " + w + " x " + h); }
}

abstract class Shape {
    protected final Renderer renderer;
    Shape(Renderer renderer) { this.renderer = renderer; }
    abstract void draw();
}
class Circle extends Shape {
    private final double radius;
    Circle(Renderer renderer, double radius) { super(renderer); this.radius = radius; }
    void draw() { renderer.renderCircle(radius); }
}
class Rectangle extends Shape {
    private final double w, h;
    Rectangle(Renderer renderer, double w, double h) { super(renderer); this.w = w; this.h = h; }
    void draw() { renderer.renderRect(w, h); }
}

public static void main(String[] args) {
    for (Renderer r : new Renderer[]{ new VectorRenderer(), new RasterRenderer() }) {
        new Circle(r, 5).draw();
        new Rectangle(r, 3, 4).draw();
    }
}` },
    29: { hint: 'Podziel role: Builder tworzy zamówienie, Strategy liczy dostawę, Command zmienia status i umie go cofnąć, a Observer słucha zmian.', solution: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

interface DeliveryStrategy { int cost(int weightKg); }          // Strategy
interface OrderObserver { void onStatusChange(String status); } // Observer
interface Command { void execute(); void undo(); }              // Command

class Order {
    private final String product;
    private final int weightKg;
    private final DeliveryStrategy delivery;
    private final List<OrderObserver> observers;
    private String status = "NOWE";

    private Order(Builder b) { product = b.product; weightKg = b.weightKg; delivery = b.delivery; observers = List.copyOf(b.observers); }
    String getStatus() { return status; }
    void setStatus(String s) { status = s; for (OrderObserver o : observers) o.onStatusChange(s); }
    @Override public String toString() { return product + ", dostawa " + delivery.cost(weightKg) + " zł"; }

    static class Builder {                                      // Builder
        private String product;
        private int weightKg = 1;
        private DeliveryStrategy delivery = weight -> 15;
        private final List<OrderObserver> observers = new ArrayList<>();
        Builder product(String p) { product = p; return this; }
        Builder weight(int kg) { weightKg = kg; return this; }
        Builder delivery(DeliveryStrategy d) { delivery = d; return this; }
        Builder observer(OrderObserver o) { observers.add(o); return this; }
        Order build() {
            if (product == null) throw new IllegalStateException("Brak produktu");
            return new Order(this);
        }
    }
}
class ChangeStatus implements Command {
    private final Order order;
    private final String next;
    private String before;
    ChangeStatus(Order order, String next) { this.order = order; this.next = next; }
    public void execute() { before = order.getStatus(); order.setStatus(next); }
    public void undo() { order.setStatus(before); }
}

public static void main(String[] args) {
    Order order = new Order.Builder().product("Laptop").weight(3)
        .delivery(weight -> 20 + 5 * weight) // kurier ekspresowy
        .observer(s -> System.out.println("SMS: " + s))
        .observer(s -> System.out.println("Magazyn: " + s))
        .build();
    System.out.println(order); // Laptop, dostawa 35 zł

    Deque<Command> history = new ArrayDeque<>();
    for (String s : new String[]{ "OPŁACONE", "WYSŁANE" }) {
        Command c = new ChangeStatus(order, s);
        c.execute();
        history.push(c);
    }
    history.pop().undo(); // wysłane przez pomyłkę, więc wraca OPŁACONE
    System.out.println("Status: " + order.getStatus());
}` },
    30: { prompt: 'Zaprojektuj mini-framework webowy z pięciu wzorców. Singleton: ApplicationContext (przechowuje kontrolery). Factory Method: ControllerFactory (tworzy kontroler). Chain of Responsibility: Middleware (logging, auth, cors). Command: HttpRequest (żądanie, które umie się wykonać). Template Method: BaseController (stały przebieg obsługi). Obsłuż GET /users → lista użytkowników, a dla nieznanej ścieżki 404.', hint: 'Zacznij od końca: kontroler, potem kontekst z mapą ścieżka → fabryka, żądanie, a na wierzchu łańcuch middleware.', solution: `import java.util.HashMap;
import java.util.Map;

abstract class BaseController {                       // Template Method
    final String handle(String path) { return "200 " + format(load(path)); }
    abstract String load(String path);
    String format(String data) { return "{\\"data\\": " + data + "}"; }
}
class UsersController extends BaseController {
    String load(String path) { return "[\\"Jan\\", \\"Ala\\"]"; }
}

interface ControllerFactory { BaseController create(); }     // Factory Method
class UsersControllerFactory implements ControllerFactory {
    public BaseController create() { return new UsersController(); }
}

class ApplicationContext {                            // Singleton
    private static final ApplicationContext INSTANCE = new ApplicationContext();
    private final Map<String, ControllerFactory> routes = new HashMap<>();
    private ApplicationContext() { }
    static ApplicationContext getInstance() { return INSTANCE; }
    void register(String route, ControllerFactory f) { routes.put(route, f); }
    ControllerFactory find(String route) { return routes.get(route); }
}

record HttpRequest(String method, String path, String token) {   // Command: żądanie jako obiekt
    String execute() {
        ControllerFactory f = ApplicationContext.getInstance().find(method + " " + path);
        return f == null ? "404 Not Found" : f.create().handle(path);
    }
}

abstract class Middleware {                           // Chain of Responsibility
    private Middleware next;
    Middleware setNext(Middleware n) { next = n; return n; }
    protected String passOn(HttpRequest r) { return next != null ? next.handle(r) : r.execute(); }
    abstract String handle(HttpRequest r);
}
class LoggingMiddleware extends Middleware {
    String handle(HttpRequest r) { System.out.println("Log: " + r.method() + " " + r.path()); return passOn(r); }
}
class AuthMiddleware extends Middleware {
    String handle(HttpRequest r) { return r.token() == null ? "401 Unauthorized" : passOn(r); }
}
class CorsMiddleware extends Middleware {
    String handle(HttpRequest r) { return passOn(r) + "  [Access-Control-Allow-Origin: https://sklep.pl]"; }
}

public static void main(String[] args) {
    ApplicationContext.getInstance().register("GET /users", new UsersControllerFactory());
    Middleware app = new LoggingMiddleware();
    app.setNext(new AuthMiddleware()).setNext(new CorsMiddleware());

    System.out.println(app.handle(new HttpRequest("GET", "/users", "token")));
    System.out.println(app.handle(new HttpRequest("GET", "/users", null)));   // 401
    System.out.println(app.handle(new HttpRequest("GET", "/koty", "token"))); // 404
}` },
  },
  quiz: {
    1: Q('D', 'Czym jest wzorzec projektowy?', ['Gotową biblioteką', 'Kawałkiem kodu do wklejenia', 'Zasadą nazywania klas', 'Sprawdzonym układem klas na znany problem'], 'Klasy piszesz sam, wzorzec mówi tylko, jak je ze sobą połączyć. Dlatego dwa Singletony mogą wyglądać różnie.'),
    2: Q('B', 'Kim są „Gang of Four”?', ['Twórcami Javy', 'Autorami książki o 23 wzorcach', 'Zespołem Springa', 'Autorami UML'], 'Gamma, Helm, Johnson i Vlissides opisali je w 1994 roku. Na rozmowie kwalifikacyjnej możesz usłyszeć skrót GoF.'),
    3: Q('C', 'Na ile grup książka Gang of Four dzieli wzorce?', ['Dwie', 'Cztery', 'Trzy', 'Dwadzieścia trzy'], 'Kreacyjne, strukturalne i behawioralne. 23 to liczba wszystkich wzorców.'),
    4: Q('B', 'Wzorce kreacyjne pomagają przy...', ['rysowaniu okien', 'tworzeniu obiektów', 'wymianie wiadomości', 'zapisie do pliku'], 'Pytanie brzmi: kto i jak robi new. Singleton robi to raz, Builder po kawałku, fabryka za ciebie.'),
    5: Q('A', 'Wzorce strukturalne mówią o tym...', ['jak łączyć obiekty w większe całości', 'jak je tworzyć', 'jak je usuwać', 'w jakiej kolejności działają'], 'Adapter, Decorator, Facade, Composite. Wszystkie coś opakowują albo składają.'),
    6: Q('C', 'Wzorce behawioralne dotyczą tego...', ['ile jest obiektów', 'jak nazwać klasy', 'jak obiekty dzielą się pracą', 'gdzie leżą pliki'], 'Kto kogo woła i kto decyduje. Należą tu Strategy, Observer, Command i State.'),
    7: Q('A', 'Do której grupy należy Singleton?', ['Kreacyjne', 'Strukturalne', 'Behawioralne', 'Żadnej'], 'Pilnuje, ile obiektów powstanie. To, co obiekt robi później, już go nie obchodzi.'),
    8: Q('A', 'Do której grupy należy Observer?', ['Behawioralne', 'Kreacyjne', 'Strukturalne', 'Sieciowe'], 'Opisuje rozmowę: jeden mówi, wielu słucha. Niczego nie tworzy i nie opakowuje.'),
    9: Q('A', 'Do której grupy należy Builder?', ['Kreacyjne', 'Strukturalne', 'Behawioralne', 'Bazodanowe'], 'Nazwa „budowniczy” kusi, by wybrać strukturalne. Chodzi jednak o to, jak obiekt powstaje.'),
    10: Q('D', 'Ktoś na przeglądzie kodu mówi: „zrób tu Strategy”. Co na tym zyskujecie?', ['Szybszy program', 'Mniej klas', 'Brak testów', 'Jedno słowo zamiast długiego tłumaczenia'], 'Wspólny słownik to połowa wartości wzorców. Klas zwykle przybywa, a nie ubywa.'),
    11: Q('C', 'Co obiecuje Singleton?', ['Szybkie tworzenie', 'Brak pól', 'Najwyżej jeden obiekt klasy', 'Jedną metodę'], 'Wszyscy dostają ten sam. Ma to sens, gdy drugi obiekt byłby błędem, np. dwie różne konfiguracje.'),
    12: Q('D', 'Dlaczego konstruktor Singletona jest prywatny?', ['Żeby działał szybciej', 'Bo nie ma parametrów', 'Bo tak każe kompilator', 'Żeby nikt inny nie użył new'], 'Z publicznym konstruktorem każdy zrobiłby sobie drugi obiekt. Klasa zatrzymuje new tylko dla siebie.'),
    13: Q('B', 'Jak się zwykle nazywa metoda, która oddaje Singletona?', ['newInstance()', 'getInstance()', 'build()', 'create()'], 'Jest static, bo obiektu jeszcze nie masz. create() i build() sugerują, że powstaje coś nowego.'),
    14: Q('D', 'Co wypisze:', ['A C', 'B A C', 'A B B C', 'A B C'], 'B pojawia się dopiero przy pierwszym getInstance(), a przy drugim już nie. To leniwe tworzenie (lazy).', M('class Baza {\n    private static Baza jedna;\n    private Baza() { System.out.print("B "); }\n    static Baza getInstance() {\n        if (jedna == null) jedna = new Baza();\n        return jedna;\n    }\n}', 'System.out.print("A ");\nBaza.getInstance();\nBaza.getInstance();\nSystem.out.println("C");')),
    15: Q('A', 'Jak sprawdzić, że dwa wywołania getInstance() dały ten sam obiekt?', ['a == b', 'a.equals("b")', 'a.toString()', 'a instanceof b'], 'Tu naprawdę pytasz o ten sam obiekt, więc == jest na miejscu.'),
    16: Q('C', 'Co ma sens jako jeden obiekt na cały program?', ['Zamówienie klienta', 'Pozycja w koszyku', 'Konfiguracja', 'Punkt na mapie'], 'Ustawienia są wspólne dla wszystkich. Zamówień i punktów potrzebujesz wielu.'),
    17: Q('A', 'Jaki jest najkrótszy bezpieczny Singleton?', ['enum App { INSTANCE; }', 'class App { static int n; }', 'record App() { }', 'interface App { }'], 'Java sama pilnuje jednej stałej, także przy wielu wątkach i refleksji.'),
    18: Q('A', 'Dwa wątki wołają getInstance() pierwszy raz w tej samej chwili. Co może się stać w wersji z samym if?', ['Powstaną dwa obiekty', 'Program się nie skompiluje', 'Drugi dostanie null', 'Nic, if wystarcza'], 'Oba zdążą zobaczyć null, zanim któryś zapisze pole. Pole static final z gotowym obiektem usuwa problem.'),
    19: Q('D', 'Za co krytykuje się Singletona?', ['Zajmuje dużo pamięci', 'Jest wolny', 'Nie może mieć metod', 'Ukrywa, od czego zależy klasa'], 'Wywołanie getInstance() w środku metody nie widać z zewnątrz. W teście trudno podać w to miejsce podróbkę.'),
    20: Q('D', 'Singleton Licznik ma pole n. Jeden kawałek programu zrobił n++. Kto to zobaczy?', ['Tylko on', 'Nikt', 'Tylko ten sam wątek', 'Wszyscy'], 'Obiekt jest wspólny, więc i jego pola. Test, który zmieni taki stan, potrafi zepsuć następny test.'),
    21: Q('A', 'new Pizza(30, true, false, true, null, 2). Co pomoże?', ['Builder', 'Singleton', 'Observer', 'Adapter'], 'Po .rozmiar(30).ser(true) wiadomo, co jest czym. Tu trzeba by zaglądać do konstruktora.'),
    22: Q('C', 'Gdzie zwykle leży klasa Builder dla Pizza?', ['W pakiecie java.util', 'W klasie Main', 'W klasie Pizza, jako static', 'W osobnym projekcie'], 'Stamtąd widzi prywatny konstruktor pizzy. Zapis new Pizza.Builder() od razu mówi, co zbudujesz.'),
    23: Q('D', 'Co oddaje metoda .ser(true) w Builderze?', ['Pizzę', 'true', 'Nic', 'Tego samego Buildera'], 'Kończy się na return this;, więc można postawić następną kropkę.'),
    24: Q('C', 'Która metoda zamienia Buildera w gotowy obiekt?', ['this()', 'finish()', 'build()', 'getInstance()'], 'Bez niej masz tylko zebrane ustawienia. To też ostatnia chwila na sprawdzenie, czy czegoś nie brakuje.'),
    25: Q('A', 'Dlaczego gotowa Pizza ma pola final, a Builder nie?', ['Builder zbiera dane, pizza już się nie zmienia', 'Builder jest static', 'final spowalnia Buildera', 'To przypadek'], 'Zmienność kończy się na build(). Dalej w programie krąży obiekt, którego nikt nie popsuje.'),
    26: Q('B', 'Co wypisze:', ['null 20', 'GET 20', 'GET 0', 'Błąd kompilacji'], 'Metody nikt nie ustawił, więc została wartość domyślna z Buildera.', M('class Zapytanie {\n    final String metoda;\n    final int czas;\n    private Zapytanie(Builder b) { metoda = b.metoda; czas = b.czas; }\n    static class Builder {\n        private String metoda = "GET";\n        private int czas = 5;\n        Builder metoda(String m) { metoda = m; return this; }\n        Builder czas(int c) { czas = c; return this; }\n        Zapytanie build() { return new Zapytanie(this); }\n    }\n}', 'Zapytanie z = new Zapytanie.Builder().czas(20).build();\nSystem.out.println(z.metoda + " " + z.czas);')),
    27: Q('B', 'select(String... kolumny). Jak ją wywołać?', ['Tylko z jednym napisem', 'select("id", "imie", "wiek")', 'Tylko z listą', 'select{"id"}'], 'Trzy kropki przyjmą każdą liczbę napisów, także zero. W środku kolumny to zwykła tablica.'),
    28: Q('A', 'Zrobiłeś pizzę z Buildera b, a potem b.ser(false).build(). Co z pierwszą pizzą?', ['Bez zmian', 'Też straci ser', 'Zniknie', 'Wyjątek'], 'Każde build() robi nowy obiekt i przepisuje do niego wartości. Uwaga na listy: te trzeba skopiować.'),
    29: Q('B', 'Zamiast Buildera ktoś napisał sześć konstruktorów o różnej liczbie parametrów. Co jest nie tak?', ['Nie skompiluje się', 'Trudno zgadnąć, który wybrać', 'Są za krótkie', 'Nic'], 'Nazywa się to telescoping constructor. Przy dwóch parametrach String i tak nie zrobisz osobnych wersji dla każdego.'),
    30: Q('D', 'Pizza bez rozmiaru nie ma sensu. Gdzie to sprawdzić?', ['W toString()', 'W main', 'Nigdzie', 'W build()'], 'Do build() ktoś mógł jeszcze dopisać .rozmiar(). Tam rzucasz wyjątek z informacją, czego brakuje.'),
    31: Q('D', 'Rabat raz jest procentowy, raz kwotowy, a jutro dojdzie trzeci. Co pasuje?', ['Singleton', 'Builder', 'Facade', 'Strategy'], 'Każdy sposób liczenia to osobna klasa z tym samym interfejsem. Sklep woła po prostu rabat.policz(cena).'),
    32: Q('D', 'Jaki typ ma pole ze strategią w koszyku?', ['BlikPayment', 'Object', 'String z nazwą', 'Interfejs, np. PaymentStrategy'], 'Z typem BlikPayment koszyk umiałby tylko BLIK. Interfejs wpuści każdy sposób.'),
    33: Q('B', 'Kiedy koszyk dowiaduje się, jak klient zapłaci?', ['Przy kompilacji', 'W trakcie działania programu', 'Przy instalacji Javy', 'Nigdy'], 'Klient klika przycisk, a program podaje pasujący obiekt przez setter albo konstruktor.'),
    34: Q('C', 'Co wypisze:', ['karta karta', 'blik blik', 'karta blik', 'Błąd kompilacji'], 'Kod zaplac() jest jeden, a robi co innego, bo zmieniła się strategia w polu.', M('interface Platnosc { String nazwa(); }\nclass Koszyk {\n    private Platnosc p;\n    void ustaw(Platnosc p) { this.p = p; }\n    void zaplac() { System.out.print(p.nazwa() + " "); }\n}', 'Koszyk k = new Koszyk();\nk.ustaw(() -> "karta");\nk.zaplac();\nk.ustaw(() -> "blik");\nk.zaplac();')),
    35: Q('D', 'Masz dwa sposoby dostawy i trzeciego nie będzie. Co wystarczy zamiast Strategy?', ['Observer', 'Pięć klas', 'Refleksja', 'Zwykły if'], 'Wzorzec dokłada pliki do czytania. Sięgnij po niego, gdy gałęzi zacznie przybywać.'),
    36: Q('D', 'lista.sort((a, b) -> b - a). Czym jest tu lambda?', ['Singletonem', 'Obserwatorem', 'Fabryką', 'Strategią porównywania'], 'Sortowanie jest jedno, sposób porównania podajesz ty. Strategy z jedną metodą to dziś często zwykła lambda.'),
    37: Q('D', 'Dochodzi płatność Apple Pay. Co zmieniasz przy Strategy?', ['Klasę koszyka', 'Wszystkie płatności', 'Interfejs', 'Dopisujesz jedną nową klasę'], 'Stary kod zostaje nietknięty, więc nie ma jak się zepsuć. To zasada otwarte-zamknięte.'),
    38: Q('C', 'Czy klasa ShoppingCart ma import klasy BlikPayment?', ['Tak, musi', 'Tylko w testach', 'Nie, zna sam interfejs', 'Tak, przez refleksję'], 'Gdyby miała, każda nowa płatność wymagałaby zmiany koszyka. Klasy łączy dopiero kod, który to wszystko uruchamia.'),
    39: Q('A', 'State i Strategy wyglądają podobnie. Co je różni?', ['Stany same się zmieniają, strategię ktoś wybiera', 'Stany nie mają interfejsu', 'Strategia to enum', 'Nic'], 'Automat po wrzuceniu monety sam przechodzi dalej. Koszyk nie zmieni karty na BLIK bez decyzji klienta.'),
    40: Q('C', 'Do której grupy należy Strategy?', ['Kreacyjne', 'Strukturalne', 'Behawioralne', 'Testowe'], 'Mówi, jak obiekt działa, a nie jak powstał ani z czego jest złożony.'),
    41: Q('C', 'Cena się zmieniła, a wiedzieć mają telefon, e-mail i wykres. Co pasuje?', ['Builder', 'Adapter', 'Observer', 'Singleton'], 'Giełda ogłasza zmianę, a kto chce, ten słucha. Nowy odbiorca nie wymaga zmian w giełdzie.'),
    42: Q('A', 'Jak nazywa się obiekt, którego inni słuchają?', ['Subject', 'Listener', 'Observer', 'Client'], 'Listener i Observer to ci, którzy słuchają. Na nadawcę mówi się też Publisher.'),
    43: Q('A', 'Jaką metodę woła nadawca u każdego słuchacza?', ['update()', 'build()', 'getInstance()', 'next()'], 'Nazwa może być inna, np. onPriceChange(). Ważne, że wszyscy słuchacze ją mają, bo jest w interfejsie.'),
    44: Q('B', 'Czego potrzebuje nadawca, żeby obsłużyć wielu słuchaczy?', ['Pola dla każdego z nich', 'Listy i metod dodaj oraz usuń', 'Osobnego wątku', 'Dziedziczenia po słuchaczu'], 'Pola oznaczałyby, że liczba słuchaczy jest wpisana w kod. Lista rośnie i maleje w trakcie działania.'),
    45: Q('B', 'Co wypisze:', ['A1 B1 A2 B2', 'A1 B1 A2', 'A1 A2', 'B1 A2 B2'], 'Przed drugą wiadomością B wypisał się z listy. Pierwszą zdążył jeszcze dostać.', M('interface Widz { void info(int n); }', 'List<Widz> widzowie = new ArrayList<>();\nWidz a = n -> System.out.print("A" + n + " ");\nWidz b = n -> System.out.print("B" + n + " ");\nwidzowie.add(a);\nwidzowie.add(b);\nfor (Widz w : widzowie) w.info(1);\nwidzowie.remove(b);\nfor (Widz w : widzowie) w.info(2);', LISTY)),
    46: Q('C', 'Gdzie w zwykłym programie działa Observer?', ['W pętli for', 'W obliczaniu sumy', 'W reakcji na kliknięcie przycisku', 'W konstruktorze'], 'Przycisk nie wie, co się stanie. Powiadamia tych, którzy podali mu swój kod przez addActionListener().'),
    47: Q('B', 'Telefon wypisuje temperaturę, a plik ją zapisuje. Czy oba mogą słuchać tej samej stacji?', ['Nie, reakcja musi być ta sama', 'Tak, każdy ma własne update()', 'Tylko po kolei co dzień', 'Tylko jeśli dziedziczą po sobie'], 'Stacja mówi „jest 21 stopni”. Co kto z tym zrobi, to już jego sprawa.'),
    48: Q('B', 'Zamiast Observera stacja sama woła telefon.pokaz() i tv.pokaz(). Co przeszkadza?', ['Nie skompiluje się', 'Każdy nowy odbiorca to zmiana w stacji', 'Będzie za szybko', 'Nic'], 'Stacja musi wtedy znać wszystkie urządzenia. Z listą słuchaczy zna tylko jeden interfejs.'),
    49: Q('C', 'stacja.dodaj(t -> System.out.println(t)). Kiedy to zadziała?', ['Zawsze', 'Nigdy', 'Gdy słuchacz ma jedną metodę', 'Gdy stacja jest static'], 'Lambda potrzebuje interfejsu z jedną metodą bez treści. Chcesz się potem wypisać? Zapamiętaj ją w zmiennej.'),
    50: Q('B', 'Okno się zamknęło, ale nadal jest na liście słuchaczy. Co się dzieje?', ['Zniknie samo', 'Zajmuje pamięć i dalej dostaje wiadomości', 'Lista rzuci wyjątek', 'Program się zatrzyma'], 'Lista trzyma do niego strzałkę, więc GC go nie usunie. To częsty wyciek pamięci: przy zamykaniu wypisz się z listy.'),
    51: Q('D', 'Do tekstu chcesz dokładać pogrubienie, kursywę albo oba. Co pasuje?', ['Singleton', 'Observer', 'Memento', 'Decorator'], 'Każdy dodatek to osobne opakowanie. Bez tego potrzebowałbyś klasy na każdą kombinację.'),
    52: Q('C', 'Skąd dekorator ma swój bazowy obiekt?', ['Tworzy go sam', 'Dziedziczy jego pola', 'Dostaje go w konstruktorze', 'Szuka na liście'], 'Woła jego metodę i dokłada swoje. Ma ten sam interfejs, więc z zewnątrz nie widać różnicy.'),
    53: Q('C', 'Co wypisze:', ['10', '12', '13', '3'], 'Cukier pyta mleko (10 + 2), a potem dokłada 1. Każda warstwa zna tylko tę pod sobą.', M('interface Kawa { int cena(); }\nrecord Zwykla() implements Kawa { public int cena() { return 10; } }\nrecord Mleko(Kawa k) implements Kawa { public int cena() { return k.cena() + 2; } }\nrecord Cukier(Kawa k) implements Kawa { public int cena() { return k.cena() + 1; } }', 'Kawa k = new Cukier(new Mleko(new Zwykla()));\nSystem.out.println(k.cena());')),
    54: Q('B', 'Twój kod chce interfejsu A, a biblioteka daje obiekt z interfejsem B. Co pomoże?', ['Singleton', 'Adapter', 'Observer', 'Builder'], 'Jak przejściówka do gniazdka: z jednej strony wtyk A, z drugiej B. Biblioteki nie trzeba zmieniać.'),
    55: Q('D', 'Co implementuje adapter, a co trzyma w polu?', ['Oba implementuje', 'Oba trzyma w polu', 'Implementuje stary, trzyma nowy', 'Implementuje oczekiwany, trzyma obcy'], 'Twój kod widzi znajomy interfejs, a adapter po cichu tłumaczy wywołania na te drugie.'),
    56: Q('C', 'Żeby obejrzeć film, trzeba włączyć pięć urządzeń w dobrej kolejności. Co uprości życie?', ['Observer', 'Flyweight', 'Facade', 'Prototype'], 'Jedna metoda watchMovie() i koniec. Kolejność zapisano w jednym miejscu.'),
    57: Q('B', 'Masz fasadę kina. Czy możesz nadal sam włączyć projektor?', ['Nie, fasada go blokuje', 'Tak', 'Tylko z podklasy', 'Tylko raz'], 'Fasada to wygodny skrót, a nie mur. Kto potrzebuje czegoś nietypowego, sięga głębiej.'),
    58: Q('A', 'Folder zawiera pliki i foldery, a te znowu pliki i foldery. Jaki to wzorzec?', ['Composite', 'Facade', 'Strategy', 'Singleton'], 'Całość i część mają ten sam interfejs. Tak samo zbudowane są menu z podmenu czy strona HTML.'),
    59: Q('B', 'Po co plik i folder mają wspólny interfejs z getSize()?', ['Żeby zajmowały mniej miejsca', 'Żeby nie sprawdzać, co jest czym', 'Bo folder to też plik .txt', 'Żeby je sortować'], 'Pętla pyta każdy element o rozmiar. Bez tego w każdym miejscu byłby if (folder) ... else ....'),
    60: Q('C', 'Co wypisze:', ['5', '3', '8', '0'], 'Folder w środku sam odpowiada: 3. Zewnętrzny dodaje do tego plik 5.', M('interface Element { int rozmiar(); }\nrecord Plik(int rozmiar) implements Element { }\nrecord Folder(List<Element> srodek) implements Element {\n    public int rozmiar() {\n        int suma = 0;\n        for (Element e : srodek) suma += e.rozmiar();\n        return suma;\n    }\n}', 'Element f = new Folder(List.of(new Plik(5), new Folder(List.of(new Plik(3)))));\nSystem.out.println(f.rozmiar());', 'import java.util.List;')),
    61: Q('C', 'Wzorzec Command zamienia operację „usuń 3 znaki” w...', ['metodę static', 'napis', 'obiekt', 'wyjątek'], 'Obiekt można odłożyć na listę, wykonać później albo cofnąć. Zwykłego wywołania metody już nie.'),
    62: Q('C', 'Jakie metody ma zwykle komenda z cofaniem?', ['open() i close()', 'start() i stop()', 'execute() i undo()', 'add() i remove()'], 'Druga ma odwrócić skutek pierwszej. Do tego trzeba po drodze zapamiętać, jak było wcześniej.'),
    63: Q('A', 'Edytor ma cofać wiele kroków, od ostatniego. Gdzie trzymać komendy?', ['Na stosie', 'W zbiorze', 'W jednym polu', 'W tablicy posortowanej'], 'Ostatnia włożona wychodzi pierwsza. Jedno pole wystarczy tylko na jedno cofnięcie.'),
    64: Q('B', 'Herbata i kawa: gotuj, zaparz, nalej, dodaj. Różni się tylko parzenie i dodatki. Co pasuje?', ['Singleton', 'Template Method', 'Adapter', 'Flyweight'], 'Klasa bazowa ma cały przepis, podklasy uzupełniają dwa kroki.'),
    65: Q('A', 'Dlaczego makeDrink() w klasie bazowej jest final?', ['Podklasa nie zmieni kolejności kroków', 'Działa szybciej', 'Nie można jej wywołać', 'Bo jest abstrakcyjna'], 'Kroki nadpisujesz, przepisu nie. Inaczej jakaś podklasa nalałaby wodę przed zagotowaniem.'),
    66: Q('B', 'Każda metoda automatu zaczyna się od switch (stan). Co to uprości?', ['Builder', 'State', 'Singleton', 'Facade'], 'Każdy stan staje się klasą i sam wie, co zrobić z monetą. Nowy stan to nowa klasa.'),
    67: Q('A', 'Co robi automat ze State, gdy wrzucisz monetę?', ['Pyta o to swój bieżący stan', 'Sprawdza wszystkie stany', 'Tworzy nowy automat', 'Rzuca wyjątek'], 'Wykonuje state.insertCoin(this), a stan podmienia siebie na następny. W automacie nie ma ani jednego if.'),
    68: Q('D', 'Chcesz przejść po kolekcji i nie wiedzieć, czy w środku jest tablica, czy węzły. Co pomaga?', ['Command', 'State', 'Builder', 'Iterator'], 'for-each korzysta z niego cały czas. Kolekcja może zmienić budowę, a twoja pętla zostanie.'),
    69: Q('D', 'Jakie dwie metody ma Iterator?', ['get() i set()', 'first() i last()', 'open() i close()', 'hasNext() i next()'], 'Najpierw pytasz, czy coś jeszcze jest, potem bierzesz. next() na końcu rzuca NoSuchElementException.'),
    70: Q('A', 'Iterator jest klasą wewnętrzną bez static. Co mu to daje?', ['Czyta prywatną tablicę kolekcji', 'Jest szybszy', 'Można go sortować', 'Nie zajmuje pamięci'], 'Pamięta kolekcję, z której powstał, i tylko on zna jej budowę. Pozycję trzyma własną.'),
    71: Q('D', 'Klasa bazowa wysyła powiadomienie, a jakie, o tym decyduje podklasa w create(). Jaki to wzorzec?', ['Singleton', 'Decorator', 'Memento', 'Factory Method'], 'Klasa bazowa robi resztę pracy na interfejsie. Nie wie, czy dostała e-mail, czy SMS.'),
    72: Q('C', 'AnimalFactory.create("dog") ze switchem w środku to klasyczny Factory Method?', ['Tak', 'Tak, jeśli jest static', 'Nie, to prosta fabryka', 'Nie, to Builder'], 'W klasycznym wyborze klasy dokonuje podklasa, przez nadpisanie metody. Prosta fabryka jest krótsza i często wystarczy.'),
    73: Q('B', 'Program ma wygląd Windows albo Mac i style nie mogą się pomieszać. Co pasuje?', ['Observer', 'Abstract Factory', 'Iterator', 'Command'], 'Wybierasz jedną fabrykę i cały komplet (przycisk, pole, lista) jest w jednym stylu.'),
    74: Q('C', 'Factory Method a Abstract Factory: ile rodzajów rzeczy tworzą?', ['Oba po jednym', 'Oba wiele', 'Pierwszy jeden, drugi cały komplet', 'Odwrotnie'], 'Po liczbie metod create...() w interfejsie najłatwiej je rozpoznać.'),
    75: Q('C', 'Żądanie ma przejść przez logowanie, limit i sprawdzenie uprawnień. Co pasuje?', ['Flyweight', 'Builder', 'Chain of Responsibility', 'Memento'], 'Każde ogniwo przepuszcza albo zatrzymuje. Tak działają filtry w Spring Security.'),
    76: Q('B', 'Ogniwo sprawdza token i go nie ma. Co robi?', ['Przekazuje dalej', 'Odpowiada 401 i nie przekazuje', 'Usuwa następne ogniwo', 'Czeka'], 'Reszta łańcucha nawet się nie dowie o żądaniu. Zapomniane next.handle() da z kolei odpowiedź pustą.'),
    77: Q('B', 'Figury są gotowe i rzadko dochodzą nowe, a działań na nich przybywa. Co pasuje?', ['State', 'Visitor', 'Singleton', 'Proxy'], 'Nowe działanie to nowa klasa, figury zostają. Gdyby to figur przybywało, Visitor byłby uciążliwy.'),
    78: Q('B', 'Co robi accept(v) w klasie Kolo?', ['Liczy pole', 'Woła v.visitCircle(this)', 'Zapisuje v w polu', 'Zwraca v'], 'Koło mówi tylko „jestem kołem”. Co z tego wynika, wie wizytor.'),
    79: Q('C', 'Co jest wadą Visitora?', ['Nie da się dodać działania', 'Działa tylko z rekordami', 'Nowa figura zmienia wszystkie wizytory', 'Brak interfejsu'], 'Każdy wizytor musi dostać nową metodę. Od Javy 21 to samo często załatwia sealed interface i switch.'),
    80: Q('B', 'Które z tych wzorców nie zajmuje się tworzeniem obiektów?', ['Factory Method', 'Chain of Responsibility', 'Abstract Factory', 'Builder'], 'Łańcuch przekazuje sprawę między obiektami, które już istnieją. To wzorzec behawioralny.'),
    81: Q('A', 'Dziesięć okienek formularza woła się nawzajem i nikt nie wie, kto kogo. Co pomoże?', ['Mediator', 'Singleton', 'Decorator', 'Iterator'], 'Każde rozmawia tylko z pośrednikiem. Zamiast plątaniny połączeń jest gwiazda z jednym środkiem.'),
    82: Q('D', 'Na czacie Ala pisze do Boba. Kogo zna obiekt Ala?', ['Boba', 'Wszystkich użytkowników', 'Nikogo', 'Tylko pokój'], 'Pokój znajdzie Boba po nazwie. Gdy Bob wyjdzie, Ala nie musi o tym wiedzieć.'),
    83: Q('D', 'Wyrażenie (3 + 4) * 2 zapisane jako drzewo obiektów, które same się liczą. Jaki to wzorzec?', ['Command', 'Observer', 'Bridge', 'Interpreter'], 'Spotkasz go w filtrach, prostych językach reguł i wyrażeniach regularnych.'),
    84: Q('D', 'Co wypisze:', ['34', '10', '12', '14'], 'Mnożenie pyta obie strony: 3 + 4 daje 7, liczba 2 daje 2. Nawiasy wynikają z kształtu drzewa.', M('interface W { int licz(); }\nrecord Liczba(int n) implements W { public int licz() { return n; } }\nrecord Plus(W a, W b) implements W { public int licz() { return a.licz() + b.licz(); } }\nrecord Razy(W a, W b) implements W { public int licz() { return a.licz() * b.licz(); } }', 'W w = new Razy(new Plus(new Liczba(3), new Liczba(4)), new Liczba(2));\nSystem.out.println(w.licz());')),
    85: Q('D', 'Dokument ma milion liter, a stylów czcionki jest 20. Jak oszczędzić pamięć?', ['Singleton', 'Builder', 'State', 'Flyweight'], 'Litery wskazują wspólne obiekty stylów. Takie obiekty nie mogą się zmieniać, bo pogrubiłbyś pół dokumentu.'),
    86: Q('A', 'Jak fabryka stylów unika powtórek?', ['Trzyma gotowe w mapie', 'Sortuje je', 'Usuwa stare', 'Liczy je'], 'Jest w mapie? Oddaje go. Nie ma? Tworzy i zapamiętuje. Tak samo Java trzyma napisy z kodu w String Pool.'),
    87: Q('D', 'Gra zapisuje punkt kontrolny i do niego wraca. Jaki to wzorzec?', ['Observer', 'Facade', 'Adapter', 'Memento'], 'Migawka stanu leży z boku, aż będzie potrzebna. Kto ją przechowuje, nie musi zaglądać do środka.'),
    88: Q('A', 'Migawka zapisała strzałkę do StringBuildera zamiast String. Co się stanie po dopisaniu tekstu?', ['Migawka też się zmieni', 'Nic, jest bezpieczna', 'Wyjątek', 'Tekst się nie dopisze'], 'To ten sam obiekt widziany z dwóch miejsc. content.toString() robi prawdziwą kopię.'),
    89: Q('A', 'Figury mnożą się przez sposoby rysowania: 3 razy 4 klasy. Co pomoże?', ['Bridge', 'Singleton', 'Iterator', 'Command'], 'Figura dostaje rysownika w konstruktorze. Zostaje 3 + 4 klas zamiast 12.'),
    90: Q('B', 'Do 3 figur i 4 rysowników dochodzi piąty rysownik. Ile klas dopiszesz przy Bridge?', ['Trzy', 'Jedną', 'Pięć', 'Piętnaście'], 'Bez mostu trzeba by zrobić trzy: po jednej na każdą figurę.'),
    91: Q('C', 'Które przypisanie wzorca do grupy jest poprawne?', ['Builder: behawioralny', 'Strategy: kreacyjny', 'Decorator: strukturalny', 'Observer: strukturalny'], 'Decorator opakowuje obiekt, a więc coś składa. Builder tworzy, Strategy i Observer dzielą pracę.'),
    92: Q('D', 'Czy w jednym programie można użyć kilku wzorców?', ['Nie, wybiera się jeden', 'Tylko z tej samej grupy', 'Najwyżej dwóch', 'Tak, każdy do czego innego'], 'Zamówienie zbuduje Builder, dostawę policzy Strategy, a o wysłaniu powie Observer.'),
    93: Q('A', 'Ustawienia programu wczytane raz i używane wszędzie. Od czego zacząć?', ['Od jednego obiektu przekazywanego w konstruktorach', 'Od getInstance() w każdej metodzie', 'Od kopii w każdej klasie', 'Od Observera'], 'Jeden obiekt nie wymaga wzorca Singleton. Spring robi to tak samo: jeden bean, podany tam, gdzie trzeba.'),
    94: Q('B', 'Klasa ma osiem ustawień, a siedem jest opcjonalnych. Co wybrać?', ['Strategy', 'Builder', 'Adapter', 'Command'], 'Podajesz tylko to, co cię interesuje. Reszta ma wartości domyślne.'),
    95: Q('B', 'Gra ma łatwego, średniego i trudnego przeciwnika, zmienianego w trakcie. Co wybrać?', ['Singleton', 'Strategy', 'Facade', 'Builder'], 'Przeciwnik zostaje ten sam, wymieniasz tylko sposób wybierania ruchu.'),
    96: Q('A', 'Po złożeniu zamówienia mają ruszyć magazyn, faktura i e-mail. Co wybrać?', ['Observer', 'Singleton', 'Composite', 'Prototype'], 'Zamówienie ogłasza zdarzenie i nie zna odbiorców. W Springu służy do tego @EventListener.'),
    97: Q('D', 'new BufferedReader(new FileReader("a.txt")). Jaki to wzorzec?', ['Factory', 'Observer', 'Singleton', 'Decorator'], 'Oba są Readerami, a zewnętrzny dokłada bufor i readLine(). Cały pakiet java.io jest tak zbudowany.'),
    98: Q('A', 'Pozycja menu to albo danie, albo kolejne menu. Co wybrać?', ['Composite', 'Command', 'Bridge', 'State'], 'Drzewo, w którym na pokaz() odpowiada i danie, i całe podmenu.'),
    99: Q('C', 'Cofnij i ponów w edytorze. Które wzorce się nadają?', ['Singleton i Facade', 'Builder i Adapter', 'Command i Memento', 'Iterator i Proxy'], 'Command pamięta, co zrobił, Memento, jak było. Przy dużych dokumentach Command zajmuje mniej pamięci.'),
    100: Q('C', 'Od czego zacząć, gdy piszesz nowy kod?', ['Od wyboru trzech wzorców', 'Od Singletona', 'Od najprostszego rozwiązania', 'Od diagramu 23 wzorców'], 'Wzorzec dołóż, gdy kod zacznie boleć: rośnie switch, przybywa parametrów, klasy znają się za dobrze.'),
  },
  grafiki: [
    { plik: 'q-grupy', pytania: [4, 5, 6, 7, 8, 9, 40, 80, 91], svg: ['warstwy', { title: 'Trzy grupy wzorców i pytanie, na które odpowiadają',
      alt: 'Kreacyjne odpowiadają, jak powstaje obiekt, strukturalne, z czego jest złożony, a behawioralne, kto co robi. Przy każdej grupie podano przykłady.',
      rows: [{ name: 'kreacyjne', desc: 'Singleton, Builder, Factory Method', tag: 'jak powstaje?', tone: 'host' }, { name: 'strukturalne', desc: 'Adapter, Decorator, Facade, Composite', tag: 'z czego?', tone: 'net' }, { name: 'behawioralne', desc: 'Strategy, Observer, Command, State', tag: 'kto co robi?', tone: 'ok' }], note: 'Nie wiesz, gdzie należy wzorzec? Zadaj te trzy pytania.' }] },
    { plik: 'q-singleton', pytania: [11, 14, 15, 20], svg: ['pamiec', { title: 'Trzy wywołania getInstance(), jeden obiekt',
      alt: 'Zmienne a, b i pole statyczne jedna wskazują ten sam obiekt Baza.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 0, row: 1 }, { name: 'Baza.jedna', to: 0, row: 2 }], objects: [{ name: 'Baza', lines: ['utworzona raz'], row: 1, tone: 'ok' }], note: 'Zmiana pola przez a jest od razu widoczna przez b.' }] },
    { plik: 'q-dwa-watki', pytania: [18], svg: ['warstwy', { title: 'Jak dwa wątki tworzą dwa Singletony',
      alt: 'Wątek 1 i wątek 2 sprawdzają warunek, zanim ktokolwiek zapisze pole. Oba widzą null i oba tworzą obiekt.',
      rows: [{ name: 'chwila 1, wątek 1', desc: 'if (instance == null)', tag: 'prawda', tone: 'net' }, { name: 'chwila 2, wątek 2', desc: 'if (instance == null)', tag: 'też prawda', tone: 'host' }, { name: 'chwila 3, wątek 1', desc: 'instance = new ...', tag: 'obiekt nr 1', tone: 'net' }, { name: 'chwila 4, wątek 2', desc: 'instance = new ...', tag: 'obiekt nr 2', tone: 'no' }], note: 'static final INSTANCE = new ... tworzy obiekt raz, zanim ktokolwiek zapyta.' }] },
    { plik: 'q-strategy', pytania: [32, 33, 34, 38], svg: ['pamiec', { title: 'Po k.ustaw(blik) zmienia się jedna strzałka',
      alt: 'Pole p w koszyku wskazuje teraz strategię blik. Strategia karta istnieje obok, ale koszyk już jej nie używa.',
      vars: [{ name: 'k', to: 0, row: 0 }, { name: 'karta', to: 2, row: 1 }], objects: [{ name: 'Koszyk', lines: ['p'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'Platnosc: blik', lines: ['nazwa(): "blik"'], col: 1, row: 0, tone: 'ok' }, { name: 'Platnosc: karta', lines: ['nazwa(): "karta"'], col: 1, row: 1, tone: 'brak' }], note: 'Pole p ma typ interfejsu, dlatego przyjmie obie.' }] },
    { plik: 'q-observer', pytania: [41, 44, 48, 50], svg: ['warstwy', { title: 'Nadawca zna listę, a nie konkretnych odbiorców',
      alt: 'Stacja po zmianie temperatury woła update na każdym elemencie listy: telefon wyświetla, plik zapisuje, a zamknięte okno, którego nikt nie usunął, nadal dostaje wiadomości.',
      rows: [{ name: 'stacja', desc: 'for (Observer o : lista) o.update(21)', tag: 'nadaje', tone: 'net' }, { name: 'telefon', desc: 'wyświetla 21 stopni', tag: 'słucha', tone: 'ok' }, { name: 'plik', desc: 'dopisuje linię', tag: 'słucha', tone: 'ok' }, { name: 'zamknięte okno', desc: 'nikt nie zrobił remove()', tag: 'wciąż na liście', tone: 'no' }], note: 'Nowy odbiorca to jedno add(), bez zmian w stacji.' }] },
    { plik: 'q-dekorator', pytania: [52, 53, 97], svg: ['przeplyw', { title: 'Cukier(Mleko(Zwykla)): cena rośnie od środka',
      alt: 'Zwykła kawa oddaje 10, mleko dokłada 2 i oddaje 12, cukier dokłada 1 i oddaje 13.',
      steps: [{ code: 'Zwykla', lines: ['oddaje', '10'], tone: 'host' }, { code: 'Mleko', lines: ['10 + 2', 'oddaje 12'], tone: 'net' }, { code: 'Cukier', lines: ['12 + 1', 'oddaje 13'], tone: 'ok' }], note: 'Pytasz tylko cukier. On pyta mleko, a mleko zwykłą kawę.' }] },
    { plik: 'q-opakowania', pytania: [51, 54, 55, 56], svg: ['warstwy', { title: 'Trzy opakowania, trzy różne cele',
      alt: 'Adapter zmienia interfejs, Decorator zachowuje interfejs i dokłada działanie, a Facade daje jedną prostą metodę zamiast wielu.',
      rows: [{ name: 'Adapter', desc: 'inny interfejs, to samo działanie', tag: 'tłumaczy', tone: 'net' }, { name: 'Decorator', desc: 'ten sam interfejs, więcej działania', tag: 'dokłada', tone: 'ok' }, { name: 'Facade', desc: 'wiele klas za jedną metodą', tag: 'upraszcza', tone: 'host' }], note: 'Wszystkie trzymają cudzy obiekt w polu. Różni je powód.' }] },
    { plik: 'q-composite', pytania: [58, 59, 60, 98], svg: ['warstwy', { title: 'Zewnętrzny folder pyta każdego tak samo: rozmiar()?', alt: 'Plik odpowiada 5, podfolder sam sumuje swoje pliki i odpowiada 3, więc zewnętrzny folder ma rozmiar 8.', rows: [{ name: 'plik', desc: 'podaje swój rozmiar', tag: '5', tone: 'net' }, { name: 'podfolder', desc: 'sam pyta swoje pliki i sumuje', tag: '3', tone: 'host' }, { name: 'cały folder', desc: 'dodaje odpowiedzi: 5 + 3', tag: '8', tone: 'ok' }], note: 'Nie musi wiedzieć, kto jest plikiem, a kto folderem.' }] },
    { plik: 'q-undo', pytania: [61, 62, 63, 99], svg: ['warstwy', { title: 'Stos wykonanych komend, na górze ostatnia',
      alt: 'Na górze stosu leży komenda usuń 5 znaków, która pamięta tekst World, pod nią wpisz World i wpisz Hello. undo zdejmuje komendę z góry.',
      rows: [{ name: 'usuń 5', desc: 'pamięta usunięte „World”', tag: 'cofana pierwsza', tone: 'no' }, { name: 'wpisz „ World”', desc: 'cofnięcie: skróć o 6 znaków', tag: 'potem ta', tone: 'net' }, { name: 'wpisz „Hello”', desc: 'cofnięcie: skróć o 5 znaków', tag: 'na końcu', tone: 'net' }], note: 'Cofnięte trafiają na drugi stos i stamtąd bierze je redo().' }] },
    { plik: 'q-lancuch', pytania: [75, 76], svg: ['przeplyw', { title: 'Żądanie bez tokenu zatrzymuje się na drugim ogniwie',
      alt: 'Log zapisuje żądanie i przekazuje dalej, ogniwo auth odpowiada 401, a limit i kontroler nic nie dostają.',
      steps: [{ code: 'log', lines: ['zapisuje,', 'przekazuje'], tone: 'ok' }, { code: 'auth', lines: ['brak tokenu:', '401'], tone: 'no' }, { code: 'limit', lines: ['nic nie', 'dostaje'], tone: 'brak' }, { code: 'kontroler', lines: ['nic nie', 'dostaje'], tone: 'brak' }], note: 'Kolejność ogniw ma znaczenie: tu log widzi także odrzucone żądania.' }] },
    { plik: 'q-fabryki', pytania: [71, 72, 73, 74], svg: ['warstwy', { title: 'Trzy rzeczy nazywane fabryką',
      alt: 'Prosta fabryka to metoda ze switchem, Factory Method to metoda nadpisywana w podklasie, a Abstract Factory to interfejs z kilkoma metodami create, który tworzy cały komplet.',
      rows: [{ name: 'prosta fabryka', desc: 'static create("dog") i switch', tag: 'jedna metoda', tone: 'net' }, { name: 'Factory Method', desc: 'abstract create(), wybiera podklasa', tag: 'dziedziczenie', tone: 'host' }, { name: 'Abstract Factory', desc: 'createButton(), createField()...', tag: 'cały komplet', tone: 'vio' }], note: 'Zaczynaj od pierwszej. Dwie pozostałe tylko wtedy, gdy jej brakuje.' }] },
    { plik: 'q-bridge', pytania: [89, 90], svg: ['warstwy', { title: '3 figury i 4 sposoby rysowania', alt: 'Bez mostu każda para figura i rysownik to osobna klasa, razem 12. Z mostem wystarczy 7 klas, a piąty rysownik dokłada tylko jedną.', rows: [{ name: 'bez mostu', desc: 'klasa na każdą parę: 3 razy 4', tag: '12 klas', tone: 'no' }, { name: 'z mostem', desc: 'figury osobno, rysownicy osobno: 3 + 4', tag: '7 klas', tone: 'ok' }, { name: 'piąty rysownik', desc: 'bez mostu 3 nowe klasy, z mostem 1', tag: '8 zamiast 15', tone: 'net' }], note: 'Mnożenie zamienia się w dodawanie.' }] },
  ],
};
