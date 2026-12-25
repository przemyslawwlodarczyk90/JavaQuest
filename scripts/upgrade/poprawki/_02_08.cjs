// 02/08 Interfejsy
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'Jedna klasa, wiele kontraktów naraz', grafika: { plik: 'trzy-role', svg: ['warstwy', {
      title: 'Jeden telefon, trzy typy zmiennych',
      alt: 'Ten sam obiekt SmartPhone można trzymać w zmiennej każdego z trzech interfejsów, a typ zmiennej decyduje, którą metodę widać.',
      rows: [{ name: 'Connectable c = tel;', desc: 'widać tylko connect()', tag: 'łączność', tone: 'net' }, { name: 'Chargeable l = tel;', desc: 'widać tylko charge()', tag: 'ładowanie', tone: 'host' }, { name: 'MediaPlayer m = tel;', desc: 'widać tylko play()', tag: 'muzyka', tone: 'vio' }, { name: 'SmartPhone s = tel;', desc: 'widać wszystkie trzy metody', tag: 'całość', tone: 'ok' }],
      note: 'Obiekt jest jeden. Typ zmiennej wybiera, od której strony na niego patrzysz.' }] } },
    { naglowek: 'Co dzieje się przy consoleLogger.logError("Błąd")', grafika: { plik: 'default', svg: ['przeplyw', {
      title: 'logError(): gotowa metoda z interfejsu woła metodę z klasy',
      alt: 'Wywołanie logError trafia do metody default w interfejsie Logger, ta woła log, a wersja log pochodzi z klasy ConsoleLogger.',
      steps: [{ code: 'logError("Błąd")', lines: ['ConsoleLogger', 'jej nie pisze'] }, { code: 'Logger', lines: ['metoda default', 'dokłada [ERROR]'], tone: 'net' }, { code: 'log(..)', lines: ['w interfejsie', 'bez treści'], tone: 'host' }, { code: 'ConsoleLogger', lines: ['jego log()', 'wypisuje całość'], tone: 'ok' }],
      note: 'Klasa napisała jedną metodę, a dostała dwie.' }] } },
    { naglowek: 'Konflikt dwóch domyślnych implementacji', kod: `interface A {
    default void greet() { System.out.println("Cześć z A"); }
}

interface B {
    default void greet() { System.out.println("Cześć z B"); }
}

class Multi implements A, B { // BŁĄD KOMPILACJI - konflikt greet()
}` },
    { naglowek: 'Naprawa: jawne przesłonięcie z wyborem/połączeniem', kod: `class Multi implements A, B {
    @Override
    public void greet() {
        A.super.greet(); // jawny wybór: wersja z A
        B.super.greet(); // opcjonalnie: wywołaj TEŻ wersję z B
    }
}` },
  ],
  zamiany: [
    ['Lesson07 pokazał klasę abstrakcyjną', 'Poprzednia lekcja pokazała klasę abstrakcyjną'],
    ['kontrakt CAŁKOWICIE bez stanu, który jedna klasa może spełniać w wielu egzemplarzach naraz', 'kontrakt CAŁKOWICIE bez stanu. Jedna klasa może spełniać wiele takich kontraktów naraz'],
    ['a metody (poza `default`/`static`) nie mają żadnej implementacji', 'a metody nie mają treści, z wyjątkiem `default`, `static` (od Javy 8) i `private` (od Javy 9)'],
    ['pojedyncze dziedziczenie klas (Lesson07)', 'pojedyncze dziedziczenie klas'],
    ['co w klasach (Lesson06)', 'co w klasach (lekcja o polimorfizmie)'],
    ['Użyj klasy abstrakcyjnej (Lesson07)', 'Użyj klasy abstrakcyjnej'],
    [', rozwijany w `_14_advancedjava`', ', do którego kurs wróci przy lambdach i strumieniach'],
    ['dla default methods, znany z wielodziedziczenia w innych językach.', 'dla metod default, znany z wielodziedziczenia w innych językach. Dwie reguły rozstrzygają sprawę bez twojej pomocy: metoda odziedziczona z KLASY wygrywa z metodą default, a interfejs, który rozszerza drugi, wygrywa z tym drugim.'],
    ['Flyable (fly()), Swimmable (swim()), Runnable (run())', 'Flyable (fly()), Swimmable (swim()), Runner (run())'], ['Cheetah implements Runnable.', 'Cheetah implements Runner.'],
    ['Stwórz interfejs Comparable z metodą int compareTo(Object other). Klasa Temperature implementuje Comparable.', 'Klasa Temperature implementuje wbudowany interfejs Comparable<Temperature>.'],
    ['Interfejsy: Command (execute(), undo()), UndoableCommand extends Command. @FunctionalInterface SimpleCommand extends Command (bez undo).', 'Interfejsy: Command (execute()), UndoableCommand extends Command (dodaje undo()). @FunctionalInterface SimpleCommand extends Command (bez undo, można ją zapisać lambdą).'],
    ['sortuje by priority (jeśli PriorityPlugin), uruchamia', 'sortuje według priorytetu (zwykły Plugin ma priorytet 0), od najwyższego, i uruchamia'],
    ['odsubskrybuj 1', 'wypisz jednego i zmień wartość jeszcze raz'],
  ],
  zadania: {
    1: { solution: `interface Printable { void print(); }
class Document implements Printable { String content; Document(String c) { content = c; } public void print() { System.out.println("Dokument: " + content); } }
class Photo implements Printable { String filename; Photo(String f) { filename = f; } public void print() { System.out.println("Zdjęcie: " + filename); } }

public static void main(String[] args) {
    Printable[] items = { new Document("Umowa"), new Photo("wakacje.jpg") };
    for (Printable p : items) p.print();
}` },
    2: { solution: `interface Flyable { void fly(); }
interface Swimmable { void swim(); }
interface Runner { void run(); } // nie Runnable, bo taki interfejs jest już w java.lang
class Duck implements Flyable, Swimmable { public void fly() { System.out.println("Kaczka lata"); } public void swim() { System.out.println("Kaczka pływa"); } }
class Fish implements Swimmable { public void swim() { System.out.println("Ryba pływa"); } }
class Cheetah implements Runner { public void run() { System.out.println("Gepard biegnie"); } }

public static void main(String[] args) {
    Duck d = new Duck();
    d.fly();
    Swimmable[] swimmers = { d, new Fish() };
    for (Swimmable s : swimmers) s.swim();
    new Cheetah().run();
}` },
    3: { solution: `interface Greetable { String greet(String name); }
class FormalGreeting implements Greetable { public String greet(String name) { return "Dzień dobry, " + name; } }
class CasualGreeting implements Greetable { public String greet(String name) { return "Hej " + name + "!"; } }
class EnglishGreeting implements Greetable { public String greet(String name) { return "Hello " + name; } }

public static void main(String[] args) {
    Greetable g = new FormalGreeting();
    System.out.println(g.greet("Ala"));
    g = new CasualGreeting();
    System.out.println(g.greet("Ala"));
    g = new EnglishGreeting();
    System.out.println(g.greet("Ala"));
}` },
    4: { solution: `interface MathConstants { double PI = 3.14159265; double E = 2.71828; int MAX_INT = 2147483647; }
class Calculator implements MathConstants {
    double circleArea(double r) { return PI * r * r; }
    double exp(double x) { return Math.pow(E, x); }
}

public static void main(String[] args) {
    System.out.println(new Calculator().circleArea(5)); // 78.53981625
    System.out.println(new Calculator().exp(1));        // 2.71828
    System.out.println(MathConstants.MAX_INT);
    // To ćwiczenie. W prawdziwym kodzie stałe trzymaj w klasie final (jak Math.PI): interfejs ma mówić, co obiekt potrafi.
}` },
    5: { solution: `class Temperature implements Comparable<Temperature> {
    double value;
    Temperature(double v) { value = v; }
    @Override public int compareTo(Temperature other) { return Double.compare(value, other.value); }
}

public static void main(String[] args) {
    Temperature[] temps = { new Temperature(20), new Temperature(35), new Temperature(15), new Temperature(-4), new Temperature(28.5) };
    Temperature max = temps[0];
    for (Temperature t : temps) if (t.compareTo(max) > 0) max = t;
    System.out.println(max.value); // 35.0
}` },
    6: { solution: `interface Logger {
    void log(String msg);
    default void logError(String msg) { log("[ERROR] " + msg); }
    default void logInfo(String msg) { log("[INFO] " + msg); }
}
class ConsoleLogger implements Logger { public void log(String msg) { System.out.println(msg); } }
class SilentLogger implements Logger { public void log(String msg) { } }

public static void main(String[] args) {
    Logger[] logs = { new ConsoleLogger(), new SilentLogger() };
    for (Logger l : logs) { l.logError("Błąd połączenia"); l.logInfo("Start"); } // wypisuje tylko ConsoleLogger
}` },
    8: { solution: `@FunctionalInterface
interface Operation { int apply(int a, int b); }

public static void main(String[] args) {
    Operation add = (a, b) -> a + b;
    Operation subtract = (a, b) -> a - b;
    Operation multiply = (a, b) -> a * b;
    Operation divide = (a, b) -> a / b;
    Operation[] all = { add, subtract, multiply, divide };
    for (Operation op : all) System.out.print(op.apply(10, 3) + " "); // 13 7 30 3 (dzielenie całkowite)
    System.out.println();
}` },
    9: { solution: `interface Shape { double area(); double perimeter(); String color(); }
class GreenCircle implements Shape {
    double r;
    GreenCircle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
    public double perimeter() { return 2 * Math.PI * r; }
    public String color() { return "zielony"; }
}
class BlueRectangle implements Shape {
    double w, h;
    BlueRectangle(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
    public double perimeter() { return 2 * (w + h); }
    public String color() { return "niebieski"; }
}
class RedTriangle implements Shape { // prostokątny: base i height to przyprostokątne
    double base, height;
    RedTriangle(double base, double height) { this.base = base; this.height = height; }
    public double area() { return base * height / 2; }
    public double perimeter() { return base + height + Math.hypot(base, height); }
    public String color() { return "czerwony"; }
}

public static void main(String[] args) {
    Shape[] shapes = { new GreenCircle(4), new BlueRectangle(3, 5), new RedTriangle(3, 4) };
    for (Shape s : shapes) System.out.printf("%s: pole %.2f, obwód %.2f%n", s.color(), s.area(), s.perimeter());
}` },
    12: { solution: `interface A { default String greet() { return "Cześć od A"; } }
interface B { default String greet() { return "Cześć od B"; } }
class AB implements A, B {
    @Override public String greet() { return A.super.greet() + " i " + B.super.greet(); }
}

public static void main(String[] args) {
    System.out.println(new AB().greet()); // Cześć od A i Cześć od B
}` },
    13: { solution: `@FunctionalInterface
interface SortStrategy { void sort(int[] arr); }
class Sorter {
    private final SortStrategy strategy;
    Sorter(SortStrategy strategy) { this.strategy = strategy; }
    void run(int[] arr) { strategy.sort(arr); }
}

static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

public static void main(String[] args) {
    SortStrategy bubbleSort = arr -> {
        for (int i = 0; i < arr.length; i++)
            for (int j = 0; j < arr.length - 1 - i; j++)
                if (arr[j] > arr[j + 1]) swap(arr, j, j + 1);
    };
    SortStrategy selectionSort = arr -> {
        for (int i = 0; i < arr.length; i++) {
            int min = i;
            for (int j = i + 1; j < arr.length; j++) if (arr[j] < arr[min]) min = j;
            swap(arr, i, min);
        }
    };
    SortStrategy reverseSort = arr -> { for (int i = 0; i < arr.length / 2; i++) swap(arr, i, arr.length - 1 - i); };

    for (SortStrategy s : new SortStrategy[]{ bubbleSort, selectionSort, reverseSort }) {
        int[] data = { 5, 2, 8, 1, 9 };
        new Sorter(s).run(data);
        System.out.println(java.util.Arrays.toString(data)); // dwa razy posortowane, potem odwrócone [9, 1, 8, 2, 5]
    }
}` },
    14: { hint: 'filter() działa na tablicy dowolnego typu T. Nowej tablicy T[] nie utworzysz przez new, ale możesz skopiować starą: Arrays.copyOf(arr, count).', solution: `@FunctionalInterface
interface Predicate<T> { boolean test(T value); }

static <T> T[] filter(T[] arr, Predicate<T> pred) {
    T[] result = java.util.Arrays.copyOf(arr, arr.length); // kopia ma ten sam typ elementów
    int count = 0;
    for (T t : arr) if (pred.test(t)) result[count++] = t;
    return java.util.Arrays.copyOf(result, count);
}
static Predicate<String> isLongerThan(int n) { return s -> s.length() > n; }

public static void main(String[] args) {
    Predicate<Integer> isPositive = n -> n > 0;
    Predicate<Integer> isEven = n -> n % 2 == 0;
    Predicate<String> startsWithUpper = s -> !s.isEmpty() && Character.isUpperCase(s.charAt(0));

    Integer[] nums = { 1, -2, 3, -4, 6 };
    String[] words = { "Ala", "ma", "kota", "Burek" };
    System.out.println(java.util.Arrays.toString(filter(nums, isPositive)));       // [1, 3, 6]
    System.out.println(java.util.Arrays.toString(filter(nums, isEven)));           // [-2, -4, 6]
    System.out.println(java.util.Arrays.toString(filter(words, isLongerThan(3)))); // [kota, Burek]
    System.out.println(java.util.Arrays.toString(filter(words, startsWithUpper))); // [Ala, Burek]
}` },
    15: { solution: `interface PaymentMethod { boolean charge(double amount); String getProvider(); }
interface Refundable { boolean refund(double amount); }
class CreditCard implements PaymentMethod, Refundable {
    public boolean charge(double amount) { System.out.println("Karta: pobrano " + amount); return true; }
    public String getProvider() { return "Visa"; }
    public boolean refund(double amount) { System.out.println("Karta: zwrócono " + amount); return true; }
}
class PayPal implements PaymentMethod, Refundable {
    public boolean charge(double amount) { System.out.println("PayPal: pobrano " + amount); return true; }
    public String getProvider() { return "PayPal"; }
    public boolean refund(double amount) { System.out.println("PayPal: zwrócono " + amount); return true; }
}
class BankTransfer implements PaymentMethod {
    public boolean charge(double amount) { System.out.println("Przelew: " + amount); return true; }
    public String getProvider() { return "Bank"; }
}
class Cryptocurrency implements PaymentMethod {
    public boolean charge(double amount) { System.out.println("Krypto: " + amount); return true; }
    public String getProvider() { return "Bitcoin"; }
}

public static void main(String[] args) {
    PaymentMethod[] methods = { new CreditCard(), new PayPal(), new BankTransfer(), new Cryptocurrency() };
    for (PaymentMethod m : methods) {
        m.charge(100);
        if (m instanceof Refundable r) r.refund(50);
        else System.out.println(m.getProvider() + " nie obsługuje zwrotów");
    }
}` },
    17: { solution: `@FunctionalInterface
interface EventListener<T> { void onEvent(T event); }
record LoginEvent(String userId) { }
record LogoutEvent(String userId) { }
record PurchaseEvent(double amount) { }
class EventBus {
    private final java.util.Map<Class<?>, java.util.List<EventListener<Object>>> listeners = new java.util.HashMap<>();
    <T> void subscribe(Class<T> type, EventListener<T> listener) {
        // type.cast() zamienia Object na T, więc nie potrzeba niepewnego rzutowania
        listeners.computeIfAbsent(type, k -> new java.util.ArrayList<>()).add(event -> listener.onEvent(type.cast(event)));
    }
    <T> void emit(T event) {
        for (EventListener<Object> l : listeners.getOrDefault(event.getClass(), java.util.List.of())) l.onEvent(event);
    }
}

public static void main(String[] args) {
    EventBus bus = new EventBus();
    bus.subscribe(LoginEvent.class, e -> System.out.println("Zalogowano: " + e.userId()));
    bus.subscribe(LoginEvent.class, e -> System.out.println("Drugi słuchacz: " + e.userId()));
    bus.subscribe(LogoutEvent.class, e -> System.out.println("Wylogowano: " + e.userId()));
    bus.subscribe(PurchaseEvent.class, e -> System.out.println("Zakup za " + e.amount()));
    bus.emit(new LoginEvent("ala"));
    bus.emit(new PurchaseEvent(99.5));
    bus.emit(new LogoutEvent("ala"));
}` },
    18: { solution: `@FunctionalInterface
interface Transformer<T, R> { R transform(T input); }
class Pipeline<T> { // trzyma aktualną wartość, a then() zwraca pipeline z nową
    private final T value;
    Pipeline(T value) { this.value = value; }
    <R> Pipeline<R> then(Transformer<T, R> step) { return new Pipeline<>(step.transform(value)); }
    T result() { return value; }
}

public static void main(String[] args) {
    for (String s : new String[]{ "hello", "Java" }) {
        String label = new Pipeline<>(s)
            .then(String::length)                          // Pipeline<Integer>
            .then(n -> n % 2 == 0)                         // Pipeline<Boolean>
            .then(even -> even ? "parzyste" : "nieparzyste") // Pipeline<String>
            .result();
        System.out.println(s + ": " + label); // hello: nieparzyste, Java: parzyste
    }
}` },
    19: { hint: 'Wszystkie wersje to ten sam interfejs Service, do którego z czasem dopisano metody. OldService zna tylko process().', solution: `interface Service {
    String process(String input);                                   // v1
    default String validate(String input) { return "valid"; }       // dopisane w v2
    default String cache(String input) { return process(input); }   // dopisane w v3
}
class OldService implements Service { // napisana dla v1 i od tamtej pory nieruszana
    public String process(String input) { return "przetworzone: " + input; }
}

public static void main(String[] args) {
    Service old = new OldService();
    System.out.println(old.process("dane"));
    System.out.println(old.validate("dane")); // valid
    System.out.println(old.cache("dane"));    // przetworzone: dane
    // Gdyby validate() i cache() nie były default, OldService przestałaby się kompilować.
    // Tak w Javie 8 dodano List.sort() i Collection.stream(), nie psując istniejących kolekcji.
}` },
    20: { solution: `@FunctionalInterface
interface Condition {
    boolean evaluate(int n);
    default Condition and(Condition other) { return n -> this.evaluate(n) && other.evaluate(n); }
    default Condition or(Condition other) { return n -> this.evaluate(n) || other.evaluate(n); }
    default Condition negate() { return n -> !this.evaluate(n); }
}

public static void main(String[] args) {
    Condition positive = n -> n > 0;
    Condition even = n -> n % 2 == 0;
    Condition divisibleBy3 = n -> n % 3 == 0;
    Condition isPositiveEvenOrDivisibleBy3 = positive.and(even).or(divisibleBy3);
    for (int n : new int[]{ 4, -3, 5, -4 }) System.out.println(n + ": " + isPositiveEvenOrDivisibleBy3.evaluate(n));
    // 4: true, -3: true, 5: false, -4: false
    System.out.println(even.negate().evaluate(5)); // true
}` },
    21: { solution: `interface Command { void execute(); }
interface UndoableCommand extends Command { void undo(); }
@FunctionalInterface
interface SimpleCommand extends Command { } // jedyna metoda abstrakcyjna to execute()
class AppendCommand implements UndoableCommand {
    private final StringBuilder doc; private final String text;
    AppendCommand(StringBuilder doc, String text) { this.doc = doc; this.text = text; }
    public void execute() { doc.append(text); }
    public void undo() { doc.setLength(doc.length() - text.length()); }
}
class ReverseCommand implements UndoableCommand {
    private final StringBuilder doc;
    ReverseCommand(StringBuilder doc) { this.doc = doc; }
    public void execute() { doc.reverse(); }
    public void undo() { doc.reverse(); }
}
class ClearCommand implements UndoableCommand {
    private final StringBuilder doc; private String before;
    ClearCommand(StringBuilder doc) { this.doc = doc; }
    public void execute() { before = doc.toString(); doc.setLength(0); }
    public void undo() { doc.append(before); }
}
class CommandProcessor {
    private final java.util.List<UndoableCommand> history = new java.util.ArrayList<>();
    void run(Command c) {
        c.execute();
        if (c instanceof UndoableCommand u) history.add(u); // pozostałych nie ma jak cofnąć
    }
    void undo() { if (!history.isEmpty()) history.remove(history.size() - 1).undo(); }
}

public static void main(String[] args) {
    StringBuilder doc = new StringBuilder();
    CommandProcessor p = new CommandProcessor();
    SimpleCommand show = () -> System.out.println("[" + doc + "]");
    SimpleCommand beep = () -> System.out.println("Bip!");
    p.run(new AppendCommand(doc, "kot"));
    p.run(new ReverseCommand(doc)); p.run(show); // [tok]
    p.run(new ClearCommand(doc));   p.run(show); // []
    p.run(beep);
    p.undo(); p.run(show); // [tok]
    p.undo(); p.run(show); // [kot]
}` },
    22: { solution: `interface Coffee { String getDescription(); double getCost(); }
class Espresso implements Coffee { public String getDescription() { return "Espresso"; } public double getCost() { return 8.0; } }
class Latte implements Coffee { public String getDescription() { return "Latte"; } public double getCost() { return 12.0; } }
abstract class CoffeeDecorator implements Coffee {
    private final Coffee wrapped; private final String extra; private final double price;
    CoffeeDecorator(Coffee wrapped, String extra, double price) { this.wrapped = wrapped; this.extra = extra; this.price = price; }
    public String getDescription() { return wrapped.getDescription() + " + " + extra; }
    public double getCost() { return wrapped.getCost() + price; }
}
class MilkDecorator extends CoffeeDecorator { MilkDecorator(Coffee c) { super(c, "mleko", 2.0); } }
class SugarDecorator extends CoffeeDecorator { SugarDecorator(Coffee c) { super(c, "cukier", 0.5); } }
class VanillaDecorator extends CoffeeDecorator { VanillaDecorator(Coffee c) { super(c, "wanilia", 3.0); } }

public static void main(String[] args) {
    Coffee coffee = new VanillaDecorator(new SugarDecorator(new MilkDecorator(new Espresso())));
    System.out.println(coffee.getDescription() + ": " + coffee.getCost()); // Espresso + mleko + cukier + wanilia: 13.5
    Coffee second = new MilkDecorator(new Latte());
    System.out.println(second.getDescription() + ": " + second.getCost()); // Latte + mleko: 14.0
}` },
    23: { solution: `@FunctionalInterface
interface Observer<T> { void update(T value); }
class Observable<T> {
    private final java.util.List<Observer<T>> observers = new java.util.ArrayList<>();
    private T value;
    void subscribe(Observer<T> o) { observers.add(o); }
    void unsubscribe(Observer<T> o) { observers.remove(o); }
    void setValue(T value) { this.value = value; for (Observer<T> o : observers) o.update(value); }
}

public static void main(String[] args) {
    Observable<Integer> counter = new Observable<>();
    Observer<Integer> screen = v -> System.out.println("Ekran: " + v); // zmienna, żeby dało się później wypisać
    counter.subscribe(screen);
    counter.subscribe(v -> System.out.println("Log: " + v));
    counter.subscribe(v -> { if (v > 2) System.out.println("Alarm: " + v); });
    for (int i = 1; i <= 3; i++) counter.setValue(i);
    counter.unsubscribe(screen); // ta sama zmienna; druga, identycznie napisana lambda byłaby innym obiektem
    counter.setValue(4);         // tylko Log i Alarm
}` },
    24: { solution: `interface Buildable<T> { T build(); }
interface FluentBuilder<T, SELF extends FluentBuilder<T, SELF>> extends Buildable<T> { SELF with(String key, String value); }
class JsonBuilder implements FluentBuilder<String, JsonBuilder> {
    private final java.util.List<String> parts = new java.util.ArrayList<>();
    public JsonBuilder with(String key, String value) { parts.add("\\"" + key + "\\":\\"" + value + "\\""); return this; }
    public String build() { return "{" + String.join(",", parts) + "}"; } // join nie zostawia przecinka na końcu
}
class XmlBuilder implements FluentBuilder<String, XmlBuilder> {
    private final StringBuilder sb = new StringBuilder();
    public XmlBuilder with(String key, String value) { sb.append("<" + key + ">" + value + "</" + key + ">"); return this; }
    public String build() { return "<root>" + sb + "</root>"; }
}

static <B extends FluentBuilder<String, B>> String person(B builder) { // jedno API dla obu formatów
    return builder.with("name", "Ala").with("city", "Kraków").build();
}

public static void main(String[] args) {
    System.out.println(person(new JsonBuilder())); // {"name":"Ala","city":"Kraków"}
    System.out.println(person(new XmlBuilder()));  // <root><name>Ala</name><city>Kraków</city></root>
    // Uproszczenie: znaki specjalne, np. cudzysłów w wartości, trzeba by zamienić. W pracy użyj gotowej biblioteki, np. Jackson.
}` },
    25: { solution: `interface Repository<T, ID> {
    void save(T entity);
    T findById(ID id);
    void delete(ID id);
    T[] findAll();
    default void saveAll(T[] entities) { for (T e : entities) save(e); }
}
record User(int id, String name) { }
class InMemoryUserRepository implements Repository<User, Integer> {
    private User[] users = new User[0];
    public void save(User u) {
        delete(u.id()); // zapis istniejącego id zastępuje starą wersję
        users = java.util.Arrays.copyOf(users, users.length + 1);
        users[users.length - 1] = u;
    }
    public User findById(Integer id) { for (User u : users) if (u.id() == id) return u; return null; }
    public void delete(Integer id) { users = java.util.Arrays.stream(users).filter(u -> u.id() != id).toArray(User[]::new); }
    public User[] findAll() { return users.clone(); }
}

public static void main(String[] args) {
    Repository<User, Integer> repo = new InMemoryUserRepository();
    repo.saveAll(new User[]{ new User(1, "Ala"), new User(2, "Bartek") });
    repo.save(new User(2, "Bartosz"));
    System.out.println(repo.findById(2).name()); // Bartosz
    repo.delete(1);
    System.out.println(repo.findAll().length); // 1
}` },
    26: { solution: `interface Specification<T> {
    boolean isSatisfiedBy(T item);
    default Specification<T> and(Specification<T> other) { return item -> this.isSatisfiedBy(item) && other.isSatisfiedBy(item); }
    default Specification<T> or(Specification<T> other) { return item -> this.isSatisfiedBy(item) || other.isSatisfiedBy(item); }
    default Specification<T> not() { return item -> !this.isSatisfiedBy(item); }
}
record Product(String name, double price, String category, boolean available) { }

static void show(String title, Product[] products, Specification<Product> spec) {
    System.out.print(title + ": ");
    for (Product p : products) if (spec.isSatisfiedBy(p)) System.out.print(p.name() + " ");
    System.out.println();
}

public static void main(String[] args) {
    Product[] products = {
        new Product("Powieść", 35, "książki", true), new Product("Atlas", 120, "książki", true),
        new Product("Klocki", 80, "zabawki", false), new Product("Miś", 45, "zabawki", true)
    };
    Specification<Product> cheap = p -> p.price() < 50;
    Specification<Product> book = p -> p.category().equals("książki");
    Specification<Product> available = Product::available;
    show("Tanie i dostępne", products, cheap.and(available));     // Powieść Miś
    show("Książki albo tanie", products, book.or(cheap));         // Powieść Atlas Miś
    show("Niedostępne", products, available.not());               // Klocki
    show("Dostępne poza książkami", products, available.and(book.not())); // Miś
}` },
    27: { solution: `interface Plugin { String getName(); void init(); void execute(String input); void shutdown(); }
interface PriorityPlugin extends Plugin { int getPriority(); }
class SimplePlugin implements Plugin {
    private final String name;
    SimplePlugin(String name) { this.name = name; }
    public String getName() { return name; }
    public void init() { System.out.println(name + ": start"); }
    public void execute(String input) { System.out.println(name + ": " + input); }
    public void shutdown() { System.out.println(name + ": koniec"); }
}
class ImportantPlugin extends SimplePlugin implements PriorityPlugin {
    private final int priority;
    ImportantPlugin(String name, int priority) { super(name); this.priority = priority; }
    public int getPriority() { return priority; }
}
class PluginManager {
    private Plugin[] plugins = new Plugin[0];
    void register(Plugin p) {
        p.init();
        plugins = java.util.Arrays.copyOf(plugins, plugins.length + 1);
        plugins[plugins.length - 1] = p;
    }
    void unregister(String name) {
        for (Plugin p : plugins) if (p.getName().equals(name)) p.shutdown();
        plugins = java.util.Arrays.stream(plugins).filter(p -> !p.getName().equals(name)).toArray(Plugin[]::new);
    }
    void runAll(String input) {
        Plugin[] order = plugins.clone();
        java.util.Arrays.sort(order, (a, b) -> Integer.compare(priority(b), priority(a))); // od najwyższego
        for (Plugin p : order) p.execute(input);
    }
    private static int priority(Plugin p) { return p instanceof PriorityPlugin pp ? pp.getPriority() : 0; }
}

public static void main(String[] args) {
    PluginManager m = new PluginManager();
    m.register(new SimplePlugin("Statystyki"));
    m.register(new ImportantPlugin("Log", 5));
    m.register(new ImportantPlugin("Bezpieczeństwo", 10));
    m.runAll("test");  // Bezpieczeństwo, Log, Statystyki
    m.unregister("Log");
    m.runAll("test 2"); // Bezpieczeństwo, Statystyki
}` },
    28: { solution: `interface Transformer<T, R> { R transform(T input); }
interface Predicate<T> { boolean test(T value); }
interface Maybe<T> {
    boolean isPresent();
    T get();
    <R> Maybe<R> map(Transformer<T, R> fn);
    Maybe<T> filter(Predicate<T> pred);
    static <T> Maybe<T> of(T value) { return value == null ? new Nothing<>() : new Just<>(value); }
}
class Just<T> implements Maybe<T> {
    private final T value;
    Just(T value) { this.value = value; }
    public boolean isPresent() { return true; }
    public T get() { return value; }
    public <R> Maybe<R> map(Transformer<T, R> fn) { return Maybe.of(fn.transform(value)); }
    public Maybe<T> filter(Predicate<T> pred) { return pred.test(value) ? this : new Nothing<>(); }
    @Override public String toString() { return "Just(" + value + ")"; }
}
class Nothing<T> implements Maybe<T> {
    public boolean isPresent() { return false; }
    public T get() { throw new java.util.NoSuchElementException("Brak wartości"); }
    public <R> Maybe<R> map(Transformer<T, R> fn) { return new Nothing<>(); } // nie ma czego zamieniać
    public Maybe<T> filter(Predicate<T> pred) { return this; }
    @Override public String toString() { return "Nothing"; }
}

public static void main(String[] args) {
    System.out.println(Maybe.of("hello").filter(s -> s.length() > 3).map(String::toUpperCase)); // Just(HELLO)
    System.out.println(Maybe.of("hi").filter(s -> s.length() > 3).map(String::toUpperCase));    // Nothing
    Maybe<String> empty = Maybe.of(null);
    System.out.println(empty.map(String::length)); // Nothing, bez NullPointerException
    // Gotowa wersja w JDK to java.util.Optional.
}` },
    29: { solution: `interface Workable { void work(); }
interface Feedable { void eat(); void sleep(); }
interface Rechargeable { void charge(); }
class HumanWorker implements Workable, Feedable {
    public void work() { System.out.println("Człowiek pracuje"); }
    public void eat() { System.out.println("Człowiek je"); }
    public void sleep() { System.out.println("Człowiek śpi"); }
}
class RobotWorker implements Workable, Rechargeable {
    public void work() { System.out.println("Robot pracuje"); }
    public void charge() { System.out.println("Robot się ładuje"); }
}

public static void main(String[] args) {
    // Przy jednym dużym Worker robot musiałby mieć eat() i sleep(): puste albo rzucające wyjątek.
    // Kto by je wywołał, dowiedziałby się o tym dopiero w działającym programie. Po podziale nie pozwoli na to kompilator.
    HumanWorker human = new HumanWorker();
    RobotWorker robot = new RobotWorker();
    for (Workable w : new Workable[]{ human, robot }) w.work();
    human.eat();
    human.sleep();
    robot.charge();
}` },
    30: { solution: `interface MessageSender { void send(String to, String msg); }
interface NotificationChannel { void notify(String msg); }
class EmailSender implements MessageSender { public void send(String to, String msg) { System.out.println("E-mail do " + to + ": " + msg); } }
class SmsSender implements MessageSender { public void send(String to, String msg) { System.out.println("SMS do " + to + ": " + msg); } }
class PushSender implements MessageSender { public void send(String to, String msg) { System.out.println("Push do " + to + ": " + msg); } }
class NotificationService implements NotificationChannel { // zna tylko MessageSender, żadnej konkretnej klasy
    private final String recipient;
    private final MessageSender[] senders;
    NotificationService(String recipient, MessageSender... senders) { this.recipient = recipient; this.senders = senders; }
    public void notify(String msg) { for (MessageSender s : senders) s.send(recipient, msg); }
}

public static void main(String[] args) {
    NotificationChannel channel = new NotificationService("ala", new EmailSender(), new SmsSender());
    channel.notify("Witaj!");
    // nowy kanał: jedna nowa klasa i jedno słowo tutaj, a NotificationService bez zmian
    new NotificationService("ala", new EmailSender(), new SmsSender(), new PushSender()).notify("Paczka w drodze");
}` },
  },
  quiz: {
    1: Q('C', 'Co mówi interfejs o klasie, która go implementuje?', ['Jakie ma pola', 'Jak działają jej metody', 'Jakie metody na pewno ma', 'Ile obiektów powstanie'], 'To obietnica: „umiem to zrobić”. O sposobie nie mówi nic, więc dwie klasy mogą dotrzymać jej zupełnie inaczej.'),
    2: Q('A', 'class Pies ___ Glosny. Glosny to interfejs. Jakie słowo wstawisz?', ['implements', 'extends', 'interface', 'import'], 'Klasa implementuje interfejs, a rozszerza (extends) klasę. Interfejs po interfejsie to jednak extends, bo oba są tego samego rodzaju.'),
    3: Q('B', 'Ile interfejsów może implementować jedna klasa?', ['Jeden', 'Dowolnie wiele', 'Najwyżej dwa', 'Tyle, ile ma pól'], 'Piszesz je po przecinku. Ograniczenie do jednej sztuki dotyczy tylko nadklasy.'),
    4: Q('B', 'W interfejsie jest wiersz void print(); Co dopisuje do niego kompilator?', ['private final', 'public abstract', 'protected static', 'Nic'], 'Dlatego nie trzeba tego pisać. Uwaga na skutek: w klasie to public musisz już wpisać ręcznie.'),
    5: Q('C', 'interface Gra { int MAX = 3; }. Co się stanie przy Gra.MAX = 5;?', ['MAX będzie 5', 'Poleci wyjątek', 'Kod się nie skompiluje', 'Zmieni się tylko w jednej klasie'], 'Pole w interfejsie jest zawsze public static final, choć tych słów nie widać. To stała, więc nowej wartości nie przyjmie.'),
    6: Q('C', 'Czy interfejs może być typem zmiennej?', ['Nie, tylko klasa', 'Tak, ale zmienna będzie null', 'Tak, wskaże obiekt klasy, która go implementuje', 'Tylko w metodzie static'], 'Printable p = new Document("Umowa"); Zmienna widzi wtedy same metody z Printable, a działa kod z Document.'),
    7: Q('B', 'Co wypisze:', ['Drukuje', 'Drukuje umowę', 'null', 'Błąd kompilacji'], 'Interfejs nie ma treści, więc cały napis pochodzi z obiektu. Rzutowanie nie jest potrzebne, bo każda Umowa jest Drukowalna.', M('interface Drukowalne { void drukuj(); }\nclass Umowa implements Drukowalne {\n    public void drukuj() { System.out.println("Drukuje umowę"); }\n}', 'Drukowalne d = new Umowa();\nd.drukuj();')),
    8: Q('D', 'Który zapis jest poprawny, gdy A, B i C to interfejsy?', ['interface A implements B', 'interface A extends B extends C', 'interface A implements B, C', 'interface A extends B, C'], 'Interfejs może rozszerzać kilka innych naraz, bo tylko zbiera obietnice. implements jest dla klas, które je spełniają.'),
    9: Q('A', 'Czy interfejs może mieć konstruktor?', ['Nie', 'Tak, pusty', 'Tak, od Javy 8', 'Tak, prywatny'], 'Konstruktor ustawia pola nowego obiektu, a interfejs takich pól nie ma. Klasa abstrakcyjna je ma, więc ma też konstruktor.'),
    10: Q('A', 'Printable to interfejs. Co z new Printable();?', ['Kod się nie skompiluje', 'Powstanie pusty obiekt', 'Wynikiem będzie null', 'Poleci wyjątek'], 'Taki obiekt nie wiedziałby, jak drukować. Z klamrami, new Printable() { ... }, to już co innego: tam od razu piszesz brakującą metodę.'),
    11: Q('C', 'Klasa implementuje trzy interfejsy, każdy z jedną inną metodą bez treści. Ile metod musi napisać?', ['Jedną', 'Żadnej', 'Trzy', 'Tyle, ile zechce'], 'Zobowiązania się sumują. Może też zostawić część i być abstract, ale wtedy nie da się tworzyć jej obiektów.'),
    12: Q('B', 'Telefon dzwoni, ładuje się i gra muzykę. Dlaczego trzy interfejsy, a nie trzy nadklasy?', ['Bo interfejs jest szybszy', 'Bo nadklasa może być tylko jedna', 'Bo nadklasa nie może mieć metod', 'Bo telefon nie ma pól'], 'Każda umiejętność jest osobna: ładuje się też szczoteczka, a gra też radio. Interfejsów dołożysz tyle, ile trzeba.'),
    13: Q('D', 'Interfejsy A i B mają po void start(); bez treści. Co musi napisać klasa implements A, B?', ['Dwie metody start()', 'Nic, metody się znoszą', 'Kod się nie skompiluje', 'Jedną metodę start()'], 'Jedna metoda dotrzymuje obu obietnic. Kłopot byłby dopiero wtedy, gdyby typy wyników się kłóciły, np. void i int.'),
    14: Q('A', 'interface SmartDevice extends Connectable, Chargeable { } jest pusty. Co musi umieć klasa implements SmartDevice?', ['connect() i charge()', 'Nic, interfejs jest pusty', 'Tylko connect()', 'To, co sama wybierze'], 'Puste klamry znaczą tylko „nic nowego nie dodaję”. Obietnice z obu rodziców przechodzą dalej.'),
    15: Q('B', 'Duck i Fish implementują Swimmable. Czy Duck jest spokrewniona z Fish?', ['Tak, Duck dziedziczy po Fish', 'Nie, łączy je tylko umiejętność', 'Tak, mają wspólne pola', 'Tak, Fish jest nadklasą'], 'Można je dać do jednej tablicy Swimmable[], ale Fish f = new Duck(); się nie skompiluje.'),
    16: Q('D', 'Czy implements A, B różni się od implements B, A?', ['Tak, pierwszy jest ważniejszy', 'Tak, przy metodach default wygrywa pierwszy', 'Tak, drugi nadpisuje pierwszy', 'Nie, kolejność nic nie zmienia'], 'Nawet przy dwóch takich samych metodach default Java nie patrzy na kolejność, tylko żąda, byś zdecydował sam.'),
    17: Q('A', 'Connectable c = new SmartPhone(); SmartPhone ma też play(). Czy c.play() zadziała?', ['Nie, kod się nie skompiluje', 'Tak, bo obiekt to umie', 'Tak, ale nic nie zrobi', 'Nie, poleci wyjątek'], 'Kompilator patrzy na typ zmiennej, a Connectable nie zna play(). Obiekt nic nie stracił: przez zmienną typu MediaPlayer zagra normalnie.'),
    18: Q('D', 'Interfejs Maszyna ma drukuj(), skanuj() i faksuj(). Zwykła drukarka umie tylko drukować. Co jest nie tak?', ['Drukarka jest zła', 'Interfejs powinien być klasą final', 'Brakuje czwartej metody', 'Interfejs jest za duży'], 'Drukarka musiałaby udawać, że faksuje. Trzy małe interfejsy pozwolą każdej maszynie obiecać tylko to, co umie.'),
    19: Q('B', 'Interfejs ma void print(); a klasa pisze void print() { } bez public. Co się stanie?', ['Zadziała', 'Kod się nie skompiluje', 'Metoda będzie prywatna', 'Poleci wyjątek'], 'Metoda z interfejsu jest publiczna, a brak słowa oznacza tylko pakiet. Komunikat: attempting to assign weaker access privileges; was public.'),
    20: Q('D', 'Document i Faktura nie mają nic wspólnego w kodzie. Jaki wspólny typ i tak mają?', ['Żaden', 'Class', 'String', 'Object'], 'Każda klasa po nim dziedziczy, nawet gdy nic nie napiszesz. Dlatego przez zmienną typu interfejsu też można wołać toString().'),
    21: Q('B', 'Od której wersji Javy interfejs może mieć metody default?', ['Od 5', 'Od 8', 'Od 11', 'Od 17'], 'Razem z lambdami, w 2014 roku. Dzięki temu istniejące kolekcje dostały np. forEach().'),
    22: Q('B', 'Czym metoda default różni się od zwykłej metody interfejsu?', ['Jest prywatna', 'Ma treść, więc klasa nie musi jej pisać', 'Nie można jej przesłonić', 'Działa tylko bez obiektu'], 'Klasa bierze gotową wersję albo pisze swoją. Opis z D pasuje do metody static.'),
    23: Q('D', 'Interfejs implementuje 100 obcych klas. Chcesz dodać mu metodę i niczego nie zepsuć. Jak?', ['Dodać metodę bez treści', 'Dodać konstruktor', 'Nie da się', 'Dodać metodę default'], 'Metoda bez treści zepsułaby kompilację wszystkich stu. Właśnie dla takich zmian w bibliotekach default powstało.'),
    24: Q('C', 'Co wypisze:', ['Pożar', 'Błąd kompilacji', '! Pożar', '!'], 'Klasa Konsola napisała tylko log(), a alarm() dostała z interfejsu. alarm() dokleja wykrzyknik i woła log() z obiektu.', M('interface Dziennik {\n    void log(String s);\n    default void alarm(String s) { log("! " + s); }\n}\nclass Konsola implements Dziennik {\n    public void log(String s) { System.out.println(s); }\n}', 'new Konsola().alarm("Pożar");')),
    25: Q('B', 'Klasie nie pasuje gotowa metoda default. Co może zrobić?', ['Usunąć ją z interfejsu', 'Napisać własną wersję', 'Nic, musi ją przyjąć', 'Oznaczyć ją jako private'], 'Przesłania się ją jak metodę z nadklasy: public i najlepiej @Override. Pozostałe klasy dalej używają wersji domyślnej.'),
    26: Q('D', 'A i B mają default greet() z różną treścią. class AB implements A, B { } jest pusta. Co się stanie?', ['Wygra A, bo jest pierwszy', 'Wykonają się obie', 'Poleci wyjątek', 'Kod się nie skompiluje'], 'Java nie zgaduje. Komunikat zawiera słowa inherits unrelated defaults, a naprawa to własna metoda greet() w klasie AB.'),
    27: Q('B', 'Klasa AB implements A, B pisze własne greet(). Jak wywołać w nim wersję z A?', ['A.greet()', 'A.super.greet()', 'super.A.greet()', 'super.greet()'], 'Samo super to nadklasa, więc trzeba wskazać interfejs po nazwie. A.greet() działałoby tylko dla metody static.'),
    28: Q('D', 'Metoda default woła log(), która w interfejsie nie ma treści. Dlaczego to bezpieczne?', ['Bo log() zwróci null', 'Bo kompilator dopisze treść', 'Bo wywołanie zostanie pominięte', 'Bo każdy obiekt ma już swoją log()'], 'Żeby metoda default zadziałała, musi istnieć obiekt. A obiekt powstaje tylko z klasy, która ma wszystkie metody.'),
    29: Q('A', 'Interfejs może mieć metody z treścią. Czego nadal nie może mieć?', ['Zmiennych pól obiektu', 'Metod static', 'Metod prywatnych', 'Stałych'], 'Nie zapamięta więc imienia ani salda. Gdy wspólny kod potrzebuje takich danych, wybierz klasę abstrakcyjną.'),
    30: Q('D', 'Interfejs ma same metody default. Czy klasa musi coś napisać?', ['Tak, wszystkie od nowa', 'Tak, choć jedną', 'Nie, ale musi być abstract', 'Nie, może mieć puste klamry'], 'Dostaje wszystko gotowe i przesłania tylko to, co chce. Przydaje się to przy interfejsach z wieloma opcjonalnymi zdarzeniami.'),
    31: Q('D', 'User implementuje trzy małe interfejsy z metodami default: daty, usuwanie, historię zmian. Co to daje?', ['Trzy obiekty w jednym', 'Trzy nadklasy', 'Szybszy zapis do bazy', 'Klasa składa się z gotowych klocków'], 'Produkt może wziąć dwa klocki, a zamówienie jeden. Taki klocek nazywa się czasem mixinem.'),
    32: Q('A', 'Interfejs Teksty ma metodę static String przytnij(String s). Jak ją wywołać?', ['Teksty.przytnij(s)', 'new Teksty().przytnij(s)', 's.przytnij()', 'Teksty.super.przytnij(s)'], 'Nazwa interfejsu, kropka, metoda, tak jak Math.max(...). Obiektu interfejsu przecież nie utworzysz.'),
    33: Q('A', 'Klasa Kot implementuje interfejs z metodą static pomoc(). Czy Kot.pomoc() zadziała?', ['Nie, kod się nie skompiluje', 'Tak, jak przy nadklasie', 'Tak, ale tylko w main', 'Nie, poleci wyjątek'], 'Metod static z interfejsu klasa nie dziedziczy. Z nadklasy owszem, i to jest różnica, którą lubią pytania egzaminacyjne.'),
    34: Q('C', 'Do czego zwykle służy metoda static w interfejsie?', ['Do zapamiętania danych', 'Do przesłonięcia w klasach', 'Do tworzenia gotowych obiektów tego typu', 'Do uruchomienia programu'], 'List.of(1, 2, 3) to właśnie taka metoda. Nie musisz wiedzieć, jaka klasa kryje się pod wynikiem.'),
    35: Q('A', 'Co wypisze:', ['false true', 'true true', 'false false', 'Błąd kompilacji'], 'minDlugosc(3) zwraca obiekt, który pamięta liczbę 3. Napis „ab” ma dwa znaki, a „abc” trzy.', M('interface Regula {\n    boolean sprawdz(String s);\n    static Regula minDlugosc(int n) { return s -> s.length() >= n; }\n}', 'Regula r = Regula.minDlugosc(3);\nSystem.out.println(r.sprawdz("ab") + " " + r.sprawdz("abc"));')),
    36: Q('A', 'Interfejs ma static int limit(). Klasa dodaje własne static int limit(). Co to jest?', ['Dwie niezależne metody', 'Przesłonięcie', 'Błąd kompilacji', 'Przeciążenie'], 'Wywołanie z nazwą zawsze mówi, o którą chodzi. @Override przy takiej metodzie nie przejdzie, bo nie ma czego przesłaniać.'),
    37: Q('C', 'Dlaczego metoda static w interfejsie nie może po prostu zawołać log()?', ['Bo log() jest prywatna', 'Bo static nie może nic wołać', 'Bo nie wiadomo, na którym obiekcie', 'Bo log() zwraca void'], 'Bez obiektu nie ma this. Wystarczy go dostać jako parametr: static void start(Logger l) { l.log("start"); } jest poprawne.'),
    38: Q('D', 'Co daje List<String> po names.sort(Comparator.reverseOrder())?', ['Kolejność losową', 'Kolejność od A do Z', 'Nową listę, stara bez zmian', 'Kolejność od Z do A'], 'reverseOrder() to metoda static, która oddaje gotowy sposób porównywania. sort() zmienia tę samą listę, niczego nie kopiuje.'),
    39: Q('A', 'Ile metod static może mieć interfejs?', ['Dowolnie wiele', 'Jedną', 'Żadnej', 'Tyle, ile metod default'], 'Comparator ma ich kilka, m.in. comparing() i naturalOrder(). Do limitu jednej metody w interfejsie funkcyjnym się nie liczą.'),
    40: Q('B', 'Dwie metody default powtarzają ten sam kod. Jak go wydzielić, nie pokazując klasom?', ['Dodać pole', 'Dodać metodę private w interfejsie', 'Dodać metodę bez treści', 'Dodać konstruktor'], 'Wolno od Javy 9. Zwykła kolejna metoda default też by zadziałała, ale każdy mógłby ją wywołać i przesłonić.'),
    41: Q('A', 'Chcesz, by klasa mogła zmienić gotową metodę z interfejsu. Jakiego słowa użyjesz?', ['default', 'static', 'private', 'final'], 'Tylko default przechodzi do klasy i da się przesłonić. static zostaje przy interfejsie, a final przy jego metodach jest zabronione.'),
    42: Q('C', 'Ile metod bez treści ma interfejs funkcyjny?', ['Zero', 'Dwie', 'Dokładnie jedną', 'Dowolnie wiele'], 'Dzięki temu lambda wie, którą metodę zastępuje. Metod default i static może być obok ile chcesz.'),
    43: Q('B', 'Po co pisać @FunctionalInterface, skoro bez niej lambda też działa?', ['Żeby program był szybszy', 'Żeby kompilator pilnował jednej metody', 'Żeby interfejs miał konstruktor', 'Żeby nie dało się go implementować klasą'], 'Gdy ktoś dopisze drugą metodę bez treści, błąd pojawi się przy interfejsie, a nie w dziesiątkach lambd.'),
    44: Q('C', 'Interfejs ma jedną metodę bez treści i pięć default. Czy przyjmie lambdę?', ['Nie, ma za dużo metod', 'Tak, ale lambda musi podać sześć treści', 'Tak', 'Tylko po usunięciu adnotacji'], 'Lambda daje treść tej jednej, a pozostałe już ją mają. Taki jest np. Predicate z and(), or() i negate().'),
    45: Q('A', 'Calculator ma int calculate(int a, int b). Co oznacza Calculator c = (a, b) -> a + b;?', ['Obiekt, którego calculate() dodaje', 'Wynik dodawania', 'Napis „a + b”', 'Wywołanie calculate()'], 'Przy przypisaniu nic się jeszcze nie liczy. Dopiero c.calculate(2, 3) wykona kod po strzałce i da 5.'),
    46: Q('D', 'W lambdzie (a, b) -> a + b nie ma typów. Skąd kompilator je zna?', ['Zgaduje po nazwach', 'Zawsze przyjmuje Object', 'Sprawdza przy uruchomieniu', 'Z metody interfejsu po lewej stronie'], 'Tam zapisano int a, int b. Dlatego var c = (a, b) -> a + b; się nie skompiluje: nie ma skąd wziąć typów.'),
    47: Q('D', 'Który z tych typów z JDK przyjmie lambdę?', ['String', 'ArrayList', 'List', 'Runnable'], 'Runnable to interfejs z jedną metodą run(). List też jest interfejsem, ale metod bez treści ma wiele.'),
    48: Q('C', 'Metoda filtruj(int[] t, Warunek w) dostaje lambdę n -> n > 10. Co właściwie jej podajesz?', ['Liczbę 10', 'Gotowy wynik true', 'Pytanie, które zada każdej liczbie', 'Nową tablicę'], 'filtruj() woła w.test(n) w pętli. Inne pytanie to inna lambda, a sama metoda się nie zmienia.'),
    49: Q('A', 'Comparator ma compare(), a obok reversed(), thenComparing() i inne. Dlaczego przyjmuje lambdę?', ['Bo bez treści jest tylko compare()', 'Bo lambda zastępuje wszystkie', 'Bo jest klasą', 'Bo ma wyjątek w kompilatorze'], 'Reszta to default i static. W dokumentacji zobaczysz jeszcze equals(), ale ona pochodzi z Object, więc się nie liczy.'),
    50: Q('D', 'Która linia przekazuje zachowanie, a nie dane?', ['drukuj("Ala");', 'licz(5, 7);', 'zapisz(plik);', 'przycisk.poKliknieciu(() -> zapisz());'], 'Przycisk zapamięta kod i uruchomi go, gdy ktoś kliknie. Bez nawiasów i strzałki zapisz() wykonałoby się od razu.'),
    51: Q('C', 'Interfejs ma dwie metody bez treści. Co z lambdą przypisaną do takiej zmiennej?', ['Zastąpi pierwszą', 'Zastąpi obie', 'Kod się nie skompiluje', 'Poleci wyjątek'], 'Nie wiadomo, której dotyczy. Zostaje zwykła klasa albo klasa anonimowa, gdzie każdą metodę piszesz z nazwy.'),
    52: Q('B', 'Co wypisze:', ['true true', 'true false', 'false false', 'Błąd kompilacji'], '4 jest dodatnia i parzysta. Dla -4 pierwsza część daje false, więc całe „i” też. and() to metoda default, która z dwóch warunków robi trzeci.', M('interface Warunek {\n    boolean test(int n);\n    default Warunek and(Warunek inny) { return n -> test(n) && inny.test(n); }\n}', 'Warunek dodatnia = n -> n > 0;\nWarunek parzysta = n -> n % 2 == 0;\nWarunek obie = dodatnia.and(parzysta);\nSystem.out.println(obie.test(4) + " " + obie.test(-4));')),
    53: Q('C', 'Co zastąpiła lambda () -> zapisz() w starszym kodzie?', ['Pętlę for', 'Metodę main', 'new Runnable() { public void run() { zapisz(); } }', 'Konstruktor klasy Runnable'], 'Z pięciu linii ważna była jedna. Długi zapis nadal działa i spotkasz go w starszych projektach.'),
    54: Q('D', 'Co najmocniej przemawia za interfejsem?', ['Wspólne pole saldo', 'Potrzebny konstruktor', 'Metody protected', 'Umiejętność klas, które nie są spokrewnione'], 'A, B i C to cechy klasy abstrakcyjnej. Zapisać do pliku można i psa, i fakturę, dlatego Serializable to interfejs.'),
    55: Q('C', 'Pracownicy mają imię, pensję i wspólny kod podwyżki, różnią się tylko premią. Co wybrać?', ['Interfejs', 'Interfejs z pięcioma metodami default', 'Klasę abstrakcyjną', 'Zmienne static'], 'Metoda default nie zmieni pensji, bo pola nie widzi. Klasa abstrakcyjna trzyma pola i kod, a premia() zostaje bez treści.'),
    56: Q('A', 'Czy class Pies extends Zwierze implements Glosny, Szybki jest poprawne?', ['Tak', 'Nie, trzeba wybrać jedno', 'Nie, implements musi być pierwsze', 'Tak, ale z jednym interfejsem'], 'Czym jest i co umie, w jednym wierszu. Przy odwrotnej kolejności, implements przed extends, kompilator zaprotestuje.'),
    57: Q('B', 'Ile może mieć klasa: bezpośrednich nadklas / interfejsów?', ['wiele / jeden', 'jedna / wiele', 'jedna / jeden', 'wiele / wiele'], 'Dwie nadklasy mogłyby mieć to samo pole z różną wartością. Interfejsy pól obiektu nie mają, więc tego kłopotu nie ma.'),
    58: Q('A', 'Pole double saldo w klasie abstrakcyjnej i double STAWKA = 0.05 w interfejsie. Czym się różnią?', ['saldo ma każdy obiekt, STAWKA jest jedna i stała', 'Niczym', 'STAWKA ma każdy obiekt, saldo jest jedno', 'saldo nie może się zmieniać'], 'Tysiąc kont to tysiąc sald i jedna stawka. Jeśli stawka ma się kiedyś zmieniać, nie zapisuj jej w interfejsie.'),
    59: Q('B', 'Nadklasa i interfejs mają metodę opis() z treścią. Klasa sama jej nie pisze. Co wypisze program:', ['interfejs', 'nadklasa', 'Błąd kompilacji', 'nadklasa interfejs'], 'Klasa zawsze wygrywa z metodą default. Konflikt, który trzeba rozstrzygnąć ręcznie, powstaje tylko między dwoma interfejsami.', M('class Baza { public String opis() { return "nadklasa"; } }\ninterface Opisowe { default String opis() { return "interfejs"; } }\nclass Produkt extends Baza implements Opisowe { }', 'System.out.println(new Produkt().opis());')),
    60: Q('D', 'B extends A, oba mają default hej(). Klasa implements A, B nie pisze hej(). Co się stanie?', ['Błąd kompilacji', 'Zadziała wersja z A', 'Zadziałają obie', 'Zadziała wersja z B'], 'B zna A i świadomie poprawił jego metodę, więc jest dokładniejszy. Błąd byłby, gdyby A i B nie miały ze sobą związku.'),
    61: Q('D', 'Która nazwa brzmi jak interfejs, a nie jak klasa?', ['Samochod', 'Faktura', 'Uczen', 'Drukowalne'], 'Interfejs często nazywa umiejętność: Comparable, Closeable. Nie jest to jednak reguła, bo List i Map to też interfejsy.'),
    62: Q('C', 'Interfejs ma metody default, static i private. Która z klas mimo to musi być klasą abstrakcyjną?', ['Z metodą pomocniczą', 'Z gotową metodą powitania', 'Z licznikiem wywołań w każdym obiekcie', 'Ze stałą MAX'], 'Licznik się zmienia i każdy obiekt ma swój, więc potrzebne jest pole. Resztę interfejs już dziś potrafi.'),
    63: Q('D', 'AbstractList implementuje List i zostawia ci dwie metody. Po co taka klasa pośrodku?', ['Bo interfejs bez niej nie działa', 'Żeby spowolnić listę', 'Żeby List nie był potrzebny', 'Żebyś nie pisał sam kilkudziesięciu metod'], 'Interfejs mówi, czym jest lista, a szkielet daje większość pracy gotową. Kto woli, może implementować List od zera.'),
    64: Q('A', 'Dlaczego zwykle piszemy List<String> l = new ArrayList<>(); a nie ArrayList<String> l?', ['Żeby łatwo zmienić klasę listy', 'Bo ArrayList nie może być typem', 'Bo lista będzie szybsza', 'Bo inaczej brakuje metod'], 'Reszta programu zna wtedy tylko List, więc zmieniasz jedno słowo po new. Najwięcej daje to w parametrach metod.'),
    65: Q('C', 'Printable p = new Photo(); Co się stanie przy Document d = (Document) p;?', ['Zdjęcie zamieni się w dokument', 'Kod się nie skompiluje', 'Poleci ClassCastException', 'd będzie null'], 'Kompilator wierzy, bo pod Printable mógł być Document. Prawda wychodzi dopiero w działaniu, więc najpierw sprawdź: if (p instanceof Document d).'),
    66: Q('C', 'Impl implements C, C extends B, B extends A (interfejsy). Które instanceof da true dla new Impl()?', ['Tylko C', 'C i B', 'A, B i C', 'Żadne'], 'Kto spełnia C, musi spełniać też B i A. Tak samo ArrayList to List, a więc i Collection, i Iterable.'),
    67: Q('A', 'Co z tej listy jest interfejsem: List, ArrayList, String, Math?', ['List', 'ArrayList', 'String', 'Math'], 'List mówi, co lista umie, a ArrayList i LinkedList to dwa wykonania. Pętla for-each też działa przez interfejs: Iterable.'),
    68: Q('B', 'Co wypisze:', ['8.0', '12.0', '10.0', '2.0'], 'Kawa 8, pierwsze mleko dodaje 2, drugie jeszcze 2. Mleko przyjmuje dowolny Napoj i samo nim jest, więc można je nałożyć dwa razy.', M('interface Napoj { double cena(); }\nclass Kawa implements Napoj { public double cena() { return 8.0; } }\nclass Mleko implements Napoj {\n    Napoj w;\n    Mleko(Napoj w) { this.w = w; }\n    public double cena() { return w.cena() + 2.0; }\n}', 'Napoj n = new Mleko(new Mleko(new Kawa()));\nSystem.out.println(n.cena());')),
    69: Q('B', 'Licznik ma powiadamiać ekran, plik i alarm. Co powinien o nich wiedzieć?', ['Nazwy ich klas', 'Tylko to, że mają metodę update()', 'Ich pola', 'Kolejność, w jakiej powstały'], 'Trzyma listę Observer i woła update() na każdym. Czwarty odbiorca dopisuje się sam, a licznik się nie zmienia.'),
    70: Q('C', 'Command ma execute(), a UndoableCommand extends Command dodaje undo(). Po co dwa interfejsy?', ['Bo jeden może mieć tylko jedną metodę', 'Żeby było więcej plików', 'Bo nie każdej komendy da się cofnąć', 'Bo undo() musi być static'], 'Wysłanego e-maila nie odeślesz. Z jednym interfejsem taka komenda musiałaby mieć undo(), które kłamie.'),
    71: Q('A', 'Kod sklepu używa interfejsu Repository. Czego użyjesz w testach zamiast bazy danych?', ['Klasy, która trzyma dane w pamięci', 'Pustej zmiennej null', 'Tej samej bazy co klienci', 'Interfejsu bez klasy'], 'Wystarczy, że implementuje Repository. Testy są wtedy szybkie i nie psują prawdziwych danych.'),
    72: Q('C', 'Masz reguły tani, dostepny i ksiazka z metodami and(), or(), not(). Jak zapisać „dostępne, ale nie książki”?', ['dostepny.or(ksiazka)', 'ksiazka.not().or(dostepny)', 'dostepny.and(ksiazka.not())', 'dostepny.not().and(ksiazka)'], 'Czyta się to jak zdanie. Wariant z or() wpuściłby też niedostępne zabawki.'),
    73: Q('B', 'Wtyczkę napisał ktoś obcy, rok po tobie. Dlaczego twój program ją uruchomi?', ['Bo zna jej nazwę', 'Bo implementuje interfejs Plugin', 'Bo ma ten sam rozmiar', 'Bo kompilator ją poprawi'], 'Umówiliście się na metody i to wystarczy. Tak działają wtyczki do IDE i sterowniki JDBC do baz danych.'),
    74: Q('A', 'Metoda znajdz(id) zwraca Optional<User> zamiast User. Co to mówi wołającemu?', ['Użytkownika może nie być', 'Użytkowników jest wielu', 'Użytkownik jest tylko do odczytu', 'Metoda jest wolna'], 'Przy zwykłym User łatwo zapomnieć o null. Optional przypomina o tym typem, a w ćwiczeniu budujesz jego prostszą wersję, Maybe.'),
    75: Q('D', 'Just i Nothing implementują Maybe. Co powinno zwrócić isPresent()?', ['W obu true', 'W obu false', 'W Just false, w Nothing true', 'W Just true, w Nothing false'], 'Just ma wartość w środku, Nothing nie ma nic. Żadna nie potrzebuje if-a, bo odpowiedź wynika z samej klasy.'),
    76: Q('A', 'Robot implementuje Worker z metodą eat(), choć nie je. Co zwykle ląduje w takiej metodzie?', ['Pusta treść albo wyjątek', 'Ładowanie baterii', 'Nic, metodę można pominąć', 'Wywołanie work()'], 'Kompilator jest zadowolony, a błąd czeka na kogoś, kto zawoła eat(). To znak, że interfejs trzeba podzielić (zasada ISP).'),
    77: Q('C', 'Dzielisz Worker(work, eat, sleep, charge). Jaki podział pasuje do ludzi i robotów?', ['Jeden interfejs na każdą klasę', 'Dwa po dwie losowe metody', 'work / eat i sleep / charge', 'Zostawić jeden, dodać default'], 'Dziel według tego, kto czego potrzebuje. eat i sleep zostają razem, bo zawsze dotyczą tych samych.'),
    78: Q('C', 'Która klasa zależy od interfejsu, a nie od konkretnej klasy?', ['Ta z polem EmailSender e = new EmailSender()', 'Ta, która dziedziczy po EmailSender', 'Ta, która dostaje MessageSender w konstruktorze', 'Ta z polem static EmailSender'], 'Nie wie, kto wyśle wiadomość, więc SMS też zadziała. To zasada DIP, na której opiera się Spring.'),
    79: Q('D', 'ISP i DIP to dwie zasady o interfejsach. Która para opisów pasuje?', ['ISP: dziedzicz dużo, DIP: dziedzicz mało', 'ISP: pisz szybko, DIP: pisz krótko', 'ISP: jeden duży, DIP: żaden', 'ISP: rób małe, DIP: polegaj na nich, nie na klasach'], 'Jedna mówi, jak interfejs zbudować, druga, jak go używać. Obie należą do piątki SOLID.'),
    80: Q('B', 'Dekorator, obserwator, repozytorium, wtyczka. Co jest w nich wspólne?', ['Metoda main', 'Kod zna interfejs, a klasy można wymieniać', 'Dziedziczenie po Object[]', 'Brak metod'], 'Różnią się celem: dokładanie funkcji, powiadamianie, dane, rozszerzenia. Zapamiętaj cel, bo on podpowie, kiedy którego użyć.'),
    81: Q('D', 'Interfejs ma i zawsze będzie miał jedną klasę: UserService i UserServiceImpl. Co o nim sądzić?', ['Jest obowiązkowy', 'Przyspiesza program', 'Zastępuje testy', 'Zwykle jest zbędny'], 'Dokłada plik i skok przy czytaniu, a nic nie wymienia. Gdy pojawi się druga wersja, IDE wydzieli interfejs za ciebie.'),
    82: Q('B', 'A ma methodA(), B extends A ma methodB(), C extends B ma methodC(). Ile metod pisze klasa implements C?', ['Jedną', 'Trzy', 'Dwie', 'Zero'], 'C zebrał obietnice z całego łańcucha. W klasie widać tylko „implements C”, więc resztę pokaże IDE albo komunikat kompilatora.'),
    83: Q('C', 'Studentów sortujesz raz po ocenie, raz po nazwisku. Czego użyjesz?', ['Dwóch metod compareTo()', 'Dwóch klas Student', 'Dwóch obiektów Comparator', 'Jednego Comparable'], 'Comparable to jedna, naturalna kolejność zapisana w klasie. Każdy dodatkowy sposób podajesz z zewnątrz: list.sort(Comparator.comparing(...)).'),
    84: Q('C', 'Czy interfejs można zapisać w środku klasy?', ['Nie, musi mieć własny plik', 'Tak, ale nie da się go implementować', 'Tak, na zewnątrz ma nazwę Klasa.Interfejs', 'Tylko w metodzie main'], 'Robi się tak, gdy pasuje tylko do tej klasy. Jest wtedy z automatu static, więc obiekt klasy zewnętrznej nie jest potrzebny.'),
    85: Q('B', 'Kolo i Kwadrat implementują Shape. Jakie pola muszą mieć wspólne?', ['Pole nazwa', 'Żadnych', 'Wszystkie', 'Pole promień'], 'Interfejs wymaga metod, a nie danych. Koło pamięta promień, kwadrat bok, a area() i tak zadziała na obu.'),
    86: Q('C', 'Która para zdań jest prawdziwa?', ['Interfejs ma konstruktor, klasa abstrakcyjna nie', 'Oba przyjmują lambdę', 'Interfejsów może być wiele, klasa abstrakcyjna ma pola obiektu', 'Klas abstrakcyjnych może być wiele, interfejs ma pola obiektu'], 'Jeśli masz zapamiętać tylko jedną różnicę, to właśnie tę. Lambdę przyjmie wyłącznie interfejs, i to z jedną metodą bez treści.'),
    87: Q('A', 'Książka z 2010 roku mówi: „interfejs nie może mieć metod z treścią”. Czy to nadal prawda?', ['Nie, od Javy 8 może', 'Tak', 'Nie, mógł od zawsze', 'Tak, chyba że jest pusty'], 'Doszły default i static, a w Javie 9 private. Przy starszych materiałach warto patrzeć na datę.'),
    88: Q('B', 'Jak zapisać klasę z trzema interfejsami?', ['implements A implements B implements C', 'implements A, B, C', 'implements A & B & C', 'extends A, B, C'], 'Jedno słowo i przecinki. Znak & też istnieje, ale w typach generycznych: <T extends A & B>.'),
    89: Q('D', 'A ma void hej(); bez treści, B ma default void hej(). Czy pusta klasa implements A, B się skompiluje?', ['Tak, weźmie wersję z B', 'Tak, weźmie wersję z A', 'Tak, ale hej() nic nie zrobi', 'Nie, musi napisać hej()'], 'B nie wie o A, więc jego gotowa wersja nie musi pasować do obietnicy z A. W środku możesz jednak napisać samo B.super.hej().'),
    90: Q('A', 'Co wypisze:', ['pies: hau', 'pies: null', 'hau', 'Błąd kompilacji'], 'Imię przyszło z klasy abstrakcyjnej, głos() to obietnica z interfejsu, a dotrzymuje jej Pies. Zmienna może mieć typ każdego z tych trzech.', M('interface Glosne { String glos(); }\nabstract class Zwierze implements Glosne {\n    String gatunek;\n    Zwierze(String g) { gatunek = g; }\n    void przedstaw() { System.out.println(gatunek + ": " + glos()); }\n}\nclass Pies extends Zwierze {\n    Pies() { super("pies"); }\n    public String glos() { return "hau"; }\n}', 'Zwierze z = new Pies();\nz.przedstaw();')),
    91: Q('C', 'Potrzebujesz jednorazowego sposobu porównania dwóch napisów. Co napiszesz?', ['Klasę abstrakcyjną', 'Nowy interfejs i dwie klasy', 'Lambdę', 'Klasę z konstruktorem'], 'Interfejs Comparator już jest, brakuje jednej metody na jeden raz. Klasę z nazwą napisz, gdy ten sam sposób wróci w kilku miejscach.'),
    92: Q('C', 'Metoda void render(Drawable d). Co można jej przekazać?', ['Tylko new Drawable()', 'Tylko obiekt klasy Drawable', 'Obiekt każdej klasy, która implementuje Drawable', 'Dowolny obiekt'], 'Także takiej, która powstanie za rok. Dowolny obiekt przyjęłaby metoda z parametrem Object, ale ona nie znałaby draw().'),
    93: Q('D', 'Metoda Shape utworz() robi return new Kolo(5);. Co widzi wołający?', ['Klasę Kolo i jej promień', 'Błąd: zły typ', 'null', 'Tylko metody z Shape'], 'Jutro możesz zwrócić Kwadrat i nikt nie musi poprawiać kodu. Dlatego List.of() też obiecuje tylko List.'),
    94: Q('B', 'interface Repository<T>. Czego wymaga się tu od T?', ['Musi implementować Comparable', 'Niczego, może być każdą klasą', 'Musi mieć pole id', 'Musi być interfejsem'], 'Wymaganie trzeba by dopisać: <T extends Entity>. Wtedy w środku można by wołać metody z Entity. Typ prosty, jak int, w miejsce T nie wejdzie nigdy.'),
    95: Q('D', 'Czym jest Entry w zapisie Map.Entry?', ['Metodą mapy', 'Polem mapy', 'Pakietem', 'Interfejsem zapisanym wewnątrz Map'], 'To jedna para klucz i wartość. Trzymanie jej w Map pokazuje, do czego należy, i nie zajmuje ogólnej nazwy Entry.'),
    96: Q('B', 'Co wypisze:', ['Błąd kompilacji', 'Cześć', 'Powitanie', 'null'], 'Klamry po new Powitanie() to treść klasy bez nazwy. Tu wystarczyłaby lambda, ale przy dwóch metodach zostałby tylko ten zapis.', M('interface Powitanie { void hej(); }', 'Powitanie p = new Powitanie() {\n    public void hej() { System.out.println("Cześć"); }\n};\np.hej();')),
    97: Q('A', 'Interfejs ma <T> i jedną metodę T build(). Czy Buildable<String> b = () -> "gotowe"; jest poprawne?', ['Tak', 'Nie, T wyklucza lambdę', 'Nie, brakuje typu przed strzałką', 'Tak, ale zwróci Object'], 'Liczy się jedna metoda bez treści. T zostało ustalone na String, więc b.build() od razu daje napis. W JDK to samo robi Supplier<T>.'),
    98: Q('D', 'Shape nie ma metody srednica(), a klasa Kolo ją ma. Shape s = new Kolo(5); Jak ją wywołać?', ['s.srednica()', 'Shape.srednica()', 'Nie da się, metoda znikła', 'if (s instanceof Kolo k) k.srednica()'], 'Klasa może mieć więcej, niż obiecała, ale przez zmienną typu Shape tego nie widać. Najprościej zostawić zmienną typu Kolo.'),
    99: Q('A', 'Produkt implementuje Shape i Comparable<Produkt>. Czy jeden obiekt trafi i do rysuj(Shape s), i do sortowania?', ['Tak, każda metoda widzi w nim co innego', 'Nie, trzeba dwóch kopii', 'Nie, trzeba wybrać jeden interfejs', 'Tak, ale po rzutowaniu na Object'], 'Tak samo ta sama osoba bywa klientem w sklepie i pasażerem w autobusie. Obiekt się nie zmienia, zmienia się rola.'),
    100: Q('B', 'Zwykły kod: List<String> l = List.of("b", "a"); for (String s : l) { ... }. Ile interfejsów tu pracuje?', ['Żaden', 'Co najmniej dwa: List i Iterable', 'Tylko Runnable', 'Tyle, ile elementów'], 'List to typ zmiennej i miejsce metody of(), a Iterable pozwala pętli przejść po elementach. Interfejsów używasz więc od dawna, nawet bez pisania własnych.'),
  },
  grafiki: [
    { plik: 'q-dekorator', pytania: [68], svg: ['przeplyw', { title: 'cena(): każda warstwa pyta tę w środku i dodaje swoje',
      alt: 'Zewnętrzne mleko pyta wewnętrzne mleko, a ono kawę. Kawa zwraca 8, pierwsze mleko 10, a drugie 12.',
      steps: [{ code: 'Kawa', lines: ['ma cenę', '8.0'], tone: 'host' }, { code: 'Mleko (w środku)', lines: ['8.0 + 2.0', '= 10.0'], tone: 'net' }, { code: 'Mleko (z zewnątrz)', lines: ['10.0 + 2.0', '= 12.0'], tone: 'ok' }], note: 'Pytanie idzie z zewnątrz do środka, a wynik wraca ze środka na zewnątrz.' }] },
    { plik: 'q-konflikt', pytania: [26, 59, 60, 89], svg: ['warstwy', { title: 'Dwie wersje tej samej metody: która wygra?',
      alt: 'Metoda z nadklasy wygrywa z default, dokładniejszy interfejs wygrywa z ogólniejszym, a przy dwóch niezależnych interfejsach klasa musi zdecydować sama.',
      rows: [{ name: 'nadklasa i default', desc: 'nadklasa ma pierwszeństwo', tag: 'nadklasa', tone: 'ok' }, { name: 'B extends A', desc: 'B jest dokładniejszy, bo zna A', tag: 'B', tone: 'ok' }, { name: 'A i B osobno', desc: 'dwa razy default albo default i metoda bez treści', tag: 'błąd', tone: 'no' }], note: 'Przy błędzie napisz metodę w klasie, np. z A.super.greet() w środku.' }] },
    { plik: 'q-rodzaje', pytania: [22, 33, 40, 41], svg: ['warstwy', { title: 'Cztery rodzaje metod w interfejsie',
      alt: 'Metodę bez treści klasa musi napisać, default może zmienić, static wywołuje się przez nazwę interfejsu, a private widać tylko wewnątrz interfejsu.',
      rows: [{ name: 'void log(String s);', desc: 'bez treści: klasa musi ją napisać', tag: 'od zawsze', tone: 'host' }, { name: 'default', desc: 'z treścią: klasa ją dostaje i może zmienić', tag: 'Java 8', tone: 'ok' }, { name: 'static', desc: 'z treścią: wołasz przez nazwę interfejsu', tag: 'Java 8', tone: 'net' }, { name: 'private', desc: 'pomocnicza: widzi ją tylko sam interfejs', tag: 'Java 9', tone: 'vio' }], note: 'Do limitu „jednej metody” dla lambdy liczy się tylko pierwszy rodzaj.' }] },
    { plik: 'q-lambda', pytania: [45, 46], svg: ['rozbior', { title: 'Calculator c = (a, b) -> a + b;',
      alt: 'Interfejs po lewej podaje typy, nawias to parametry metody calculate, a kod po strzałce to jej wynik.',
      parts: [{ code: 'Calculator', name: 'interfejs', desc: 'stąd typy: int, int', tone: 'net' }, { code: '(a, b)', name: 'parametry', desc: 'metody calculate()', tone: 'host' }, { code: '->', name: 'strzałka', desc: 'oddziela treść' }, { code: 'a + b', name: 'treść', desc: 'to, co metoda zwróci', tone: 'ok' }], note: 'Kod po strzałce wykona się dopiero przy c.calculate(2, 3).' }] },
    { plik: 'q-lancuch', pytania: [14, 66, 82], svg: ['warstwy', { title: 'Interfejsy w łańcuchu: obietnice się sumują',
      alt: 'A wymaga jednej metody, B rozszerza A i wymaga dwóch, C rozszerza B i wymaga trzech, więc klasa Impl musi napisać trzy metody.',
      rows: [{ name: 'interface A', desc: 'methodA()', tag: 'razem 1', tone: 'net' }, { name: 'interface B extends A', desc: 'dodaje methodB()', tag: 'razem 2', tone: 'net' }, { name: 'interface C extends B', desc: 'dodaje methodC()', tag: 'razem 3', tone: 'net' }, { name: 'Impl implements C', desc: 'pisze wszystkie trzy i jest typu A, B oraz C', tag: '3 metody', tone: 'ok' }], note: 'instanceof z każdym z tych trzech interfejsów daje true.' }] },
    { plik: 'q-obserwator', pytania: [69], svg: ['przeplyw', { title: 'setValue(5): licznik zna tylko interfejs Observer',
      alt: 'Zmiana wartości licznika powoduje przejście po liście obserwatorów i wywołanie update na każdym: ekranie, pliku i alarmie.',
      steps: [{ code: 'setValue(5)', lines: ['licznik ma', 'nową wartość'], tone: 'host' }, { code: 'List<Observer>', lines: ['pętla woła', 'update(5)'], tone: 'net' }, { code: 'update(5)', lines: ['ekran, plik i alarm:', 'każdy robi swoje'], tone: 'ok' }], note: 'Nowy odbiorca to nowy wpis na liście, a nie zmiana w liczniku.' }] },
    { plik: 'q-dip', pytania: [71, 78], svg: ['warstwy', { title: 'Sklep zna interfejs, klasy stoją pod nim',
      alt: 'Kod sklepu używa interfejsu Repository, a pod nim można podstawić klasę z bazą danych albo klasę trzymającą dane w pamięci.',
      rows: [{ name: 'Sklep', desc: 'woła save() i findById()', tag: 'używa', tone: 'host' }, { name: 'Repository', desc: 'interfejs: same obietnice', tag: 'umowa', tone: 'net' }, { name: 'SqlRepository', desc: 'dane w bazie', tag: 'na co dzień', tone: 'ok' }, { name: 'InMemoryRepository', desc: 'dane w pamięci programu', tag: 'w testach', tone: 'ok' }], note: 'Wymiana dolnej klasy nie dotyka sklepu.' }] },
  ],
};
