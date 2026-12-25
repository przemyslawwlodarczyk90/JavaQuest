// 02/10 Slowo kluczowe final
const M = (klasy, main) => (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'Trzy poziomy zastosowania final', grafika: { plik: 'trzy-poziomy', svg: ['warstwy', {
      title: 'Jedno słowo, trzy różne zakazy',
      alt: 'final przy zmiennej zakazuje drugiego przypisania, przy metodzie zakazuje przesłaniania, a przy klasie zakazuje dziedziczenia.',
      rows: [{ name: 'final int x', desc: 'drugie przypisanie: x = 6', tag: 'zakaz', tone: 'net' }, { name: 'final void f()', desc: 'nowa wersja f() w podklasie', tag: 'zakaz', tone: 'host' }, { name: 'final class K', desc: 'class M extends K', tag: 'zakaz', tone: 'vio' }],
      note: 'Każdy z nich pilnuje kompilator, więc błąd widać, zanim program ruszy.' }] } },
    { naglowek: 'Prawdziwie niezmienna klasa dzięki final polom', tekst: 'Połączenie `private final` na wszystkich polach, bez żadnego settera, daje obiekt, którego stanu nie da się zmienić po utworzeniu. Tutaj pola to zwykłe liczby, więc to wystarcza. Gdy pole wskazuje tablicę albo listę, potrzeba jeszcze kopii (zobacz pułapkę niżej).\n\n`final` przy klasie zamyka ostatnią furtkę: nikt nie dopisze podklasy, która udaje punkt, a zmienia się po cichu.', kod: `final class ImmutablePoint {
    private final int x;
    private final int y;

    ImmutablePoint(int x, int y) {
        this.x = x;
        this.y = y;
    }

    int getX() { return x; }
    int getY() { return y; }
    // BRAK setterów - stan nie da się zmienić PO utworzeniu
}` },
    { naglowek: 'Blank final — puste final inicjalizowane w konstruktorze', tekst: 'Pole final nie musi dostać wartości od razu przy deklaracji. Może zostać puste (blank final) i dostać ją w konstruktorze. Jeśli klasa ma kilka konstruktorów (jak `Config` z dwoma wariantami), każdy musi doprowadzić do przypisania: albo sam wpisuje wartość, albo woła inny konstruktor przez `this(...)`, który to robi.\n\nKompilator pilnuje obu stron. Gdy wartości zabraknie, zgłosi `variable port might not have been initialized`, a gdy przypiszesz ją dwa razy, `variable port might already have been assigned`.' },
    { naglowek: 'Pułapka: final na tablicy/liście NIE oznacza pełnej niezmienności', grafika: { plik: 'final-referencja', svg: ['pamiec', {
      title: 'final int[] numbers: zamrożona jest strzałka',
      alt: 'Zmienna numbers z final wskazuje na stałe tę samą tablicę, ale element tablicy zmienił się z 1 na 999.',
      vars: [{ name: 'numbers', to: 0, row: 0 }], objects: [{ name: 'int[]', lines: ['{ 999, 2, 3 }'], row: 0, tone: 'net' }, { name: 'nowa tablica', lines: ['numbers tu nie przejdzie'], row: 1, tone: 'no' }],
      note: 'numbers[0] = 999 zmienia pudełko. numbers = ... próbuje przestawić strzałkę.' }] } },
    { naglowek: 'Kiedy używać final na poszczególnych poziomach', tekst: '**Pole:** przy stałych i wszędzie tam, gdzie wartość ma zostać na całe życie obiektu. Mniej rzeczy może się zmienić, więc mniej trzeba sprawdzać, a w programie z wieloma wątkami to duża ulga.\n\n**Metoda:** gdy jej przebieg musi być taki sam w każdej podklasie, np. sprawdzanie hasła. Nadużywana zabiera podklasom możliwość dostosowania się.\n\n**Klasa:** gdy typ ma być zamknięty, jak `String`. Nie dodawaj tego odruchowo, bo odbierasz innym możliwość rozszerzenia. Nie rób tego też dla szybkości: JVM sama przyspiesza zwykłe metody.' },
  ],
  zamiany: [],
  zadania: {
    3: { solution: `class Invoice {
    final int id; final double amount;
    Invoice(int id, double amount) { this.id = id; this.amount = amount; }
}

public static void main(String[] args) {
    Invoice[] invoices = { new Invoice(1, 100.0), new Invoice(2, 250.5), new Invoice(3, 75.25) };
    for (Invoice inv : invoices) System.out.println(inv.id + ": " + inv.amount);
    // invoices[0].amount = 999; // błąd kompilacji: cannot assign a value to final variable amount
}` },
    4: { solution: `class BaseAuth { final boolean authenticate(String pwd) { return pwd != null && pwd.length() >= 8; } }
class StrongAuth extends BaseAuth {
    boolean hasDigit(String pwd) { return pwd.chars().anyMatch(Character::isDigit); } // nowa metoda: wolno
    // @Override boolean authenticate(String pwd) { return true; }
    // błąd kompilacji: authenticate(String) in StrongAuth cannot override ... overridden method is final
}

public static void main(String[] args) {
    StrongAuth auth = new StrongAuth();
    System.out.println(auth.authenticate("haslo1234") + " " + auth.authenticate("abc")); // true false
    System.out.println(auth.hasDigit("haslo1234")); // true
}` },
    5: { solution: `final class Money {
    private final long cents;      // samo final przy klasie nie wystarczy: pola też muszą być final
    private final String currency;
    Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    Money add(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Różne waluty");
        return new Money(cents + other.cents, currency);
    }
    @Override public String toString() { return cents / 100 + "," + String.format("%02d", cents % 100) + " " + currency; }
}
// class SuperMoney extends Money { } // błąd kompilacji: cannot inherit from final Money

public static void main(String[] args) {
    Money m1 = new Money(1050, "PLN"), m2 = new Money(500, "PLN");
    System.out.println(m1.add(m2)); // 15,50 PLN
    System.out.println(m1);         // 10,50 PLN: stary obiekt bez zmian
}` },
    6: { hint: 'prefix nigdy nie dostaje drugiej wartości, więc jest effectively final. Zmiana w dowolnym miejscu metody, także po lambdzie, to psuje.', solution: `public static void main(String[] args) {
    String prefix = ">> ";
    Runnable r = () -> System.out.println(prefix + "start");
    r.run();
    // prefix = "coś innego";
    // Po odkomentowaniu błąd pojawi się w linii z LAMBDĄ, a nie tutaj:
    // local variables referenced from a lambda expression must be final or effectively final
}` },
    7: { hint: 'Każdy konstruktor musi doprowadzić do przypisania obu pól. Krótszy może wywołać dłuższy przez this(host, 80).', solution: `class Config {
    final String host; final int port;
    Config(String host) { this(host, 80); } // wartości wpisze drugi konstruktor
    Config(String host, int port) { this.host = host; this.port = port; }
}

public static void main(String[] args) {
    Config c1 = new Config("localhost");
    Config c2 = new Config("example.com", 443);
    System.out.println(c1.host + ":" + c1.port + " " + c2.host + ":" + c2.port);
}` },
    9: { solution: `public static void main(String[] args) {
    Class<?>[] classes = { String.class, Integer.class, Double.class, Boolean.class, java.math.BigDecimal.class };
    for (Class<?> c : classes)
        System.out.println(c.getSimpleName() + ": " + java.lang.reflect.Modifier.isFinal(c.getModifiers()));
    // Cztery pierwsze: true. BigDecimal: false, więc ktoś może dopisać podklasę, która się zmienia.
    // class MyString extends String { } // błąd kompilacji: cannot inherit from final String
}` },
    11: { solution: `final class Point3D {
    final double x, y, z;
    Point3D(double x, double y, double z) { this.x = x; this.y = y; this.z = z; }
    Point3D translate(double dx, double dy, double dz) { return new Point3D(x + dx, y + dy, z + dz); }
    Point3D scale(double f) { return new Point3D(x * f, y * f, z * f); }
    double distance(Point3D o) { return Math.sqrt(Math.pow(x - o.x, 2) + Math.pow(y - o.y, 2) + Math.pow(z - o.z, 2)); }
    @Override public String toString() { return "(" + x + ", " + y + ", " + z + ")"; }
}

public static void main(String[] args) {
    Point3D start = new Point3D(1, 1, 1);
    Point3D end = start.translate(2, 2, 2).scale(2);
    System.out.println(start + " -> " + end); // (1.0, 1.0, 1.0) -> (6.0, 6.0, 6.0)
    System.out.println(new Point3D(0, 0, 0).distance(new Point3D(2, 3, 6))); // 7.0
}` },
    12: { solution: `abstract class DataProcessor {
    final void run() { validate(); parse(); process(); output(); }
    final void validate() { System.out.println("Walidacja"); }
    final void parse() { System.out.println("Parsowanie"); }
    abstract void process();
    abstract void output();
}
class XmlProcessor extends DataProcessor {
    void process() { System.out.println("Przetwarzanie XML"); }
    void output() { System.out.println("Wyjście XML"); }
}
class CsvProcessor extends DataProcessor {
    void process() { System.out.println("Przetwarzanie CSV"); }
    void output() { System.out.println("Wyjście CSV"); }
}

public static void main(String[] args) {
    DataProcessor[] all = { new XmlProcessor(), new CsvProcessor() };
    for (DataProcessor p : all) p.run(); // kolejność kroków zawsze ta sama
}` },
    13: { solution: `public static void main(String[] args) {
    String s = "hello";
    s.toUpperCase();       // wynik przepadł
    System.out.println(s); // hello
    String upper = s.toUpperCase();
    System.out.println(upper);                      // HELLO
    System.out.println(s == upper);                 // false: dwa obiekty
    System.out.println(s.equals(upper));            // false: inne litery, bo equals rozróżnia wielkość
    System.out.println(s.equalsIgnoreCase(upper));  // true
}` },
    14: { hint: 'final pilnuje strzałki arr, a nie zawartości tablicy. Pełną ochronę da klasa, która kopiuje tablicę na wejściu i na wyjściu.', solution: `class Scores {
    private final int[] values;
    Scores(int[] values) { this.values = values.clone(); }  // kopia na wejściu
    int[] getValues() { return values.clone(); }            // kopia na wyjściu
}

public static void main(String[] args) {
    final int[] arr = { 1, 2, 3 };
    arr[0] = 99; // wolno: zmienia się zawartość
    // arr = new int[]{4, 5, 6}; // błąd kompilacji: cannot assign a value to final variable arr
    System.out.println(java.util.Arrays.toString(arr)); // [99, 2, 3]

    Scores scores = new Scores(arr);
    arr[1] = -1;                 // zmieniamy oryginał
    scores.getValues()[2] = -1;  // zmieniamy oddaną kopię
    System.out.println(java.util.Arrays.toString(scores.getValues())); // [99, 2, 3]
}` },
    15: { solution: `class Parent {
    void display() { System.out.println("Parent"); }
    final void run() { display(); }
}
class Child extends Parent { @Override void display() { System.out.println("Child"); } }

public static void main(String[] args) {
    new Child().run(); // Child
    // final blokuje tylko nową wersję run(). Wywołane w środku display() nie jest final,
    // więc Java jak zwykle wybiera wersję według obiektu.
}` },
    16: { solution: `final class ClassVersion {
    private final int major, minor;
    ClassVersion(int major, int minor) { this.major = major; this.minor = minor; }
    @Override public boolean equals(Object o) { return o instanceof ClassVersion c && c.major == major && c.minor == minor; }
    @Override public int hashCode() { return java.util.Objects.hash(major, minor); } // zawsze w parze z equals
    @Override public String toString() { return "ClassVersion[major=" + major + ", minor=" + minor + "]"; }
}
record RecordVersion(int major, int minor) { } // to samo w jednej linii

public static void main(String[] args) {
    ClassVersion c1 = new ClassVersion(1, 0), c2 = new ClassVersion(1, 0);
    RecordVersion r1 = new RecordVersion(1, 0), r2 = new RecordVersion(1, 0);
    System.out.println(c1 + " " + r1);
    System.out.println(c1.equals(c2) + " " + r1.equals(r2)); // true true
    System.out.println((c1.hashCode() == c2.hashCode()) + " " + (r1.hashCode() == r2.hashCode())); // true true
}` },
    17: { hint: 'Samo isAtMax() z final nie wystarczy. Jeśli increment() da się przesłonić albo current zmienić wprost, podklasa ominie limit.', solution: `class SafeCounter {
    private final int maxValue;
    private int current; // private: podklasa nie wpisze tu 1000
    SafeCounter(int maxValue) { this.maxValue = maxValue; }
    final void increment() { if (current < maxValue) current++; }
    final boolean isAtMax() { return current == maxValue; }
    final int remaining() { return maxValue - current; }
}
class ExtendedCounter extends SafeCounter {
    ExtendedCounter(int max) { super(max); }
    void incrementBy(int n) { for (int i = 0; i < n; i++) increment(); } // nowa metoda, stary limit
}

public static void main(String[] args) {
    ExtendedCounter c = new ExtendedCounter(3);
    c.increment();
    System.out.println(c.isAtMax() + ", zostało " + c.remaining()); // false, zostało 2
    c.incrementBy(10);
    System.out.println(c.isAtMax() + ", zostało " + c.remaining()); // true, zostało 0
}` },
    20: { solution: `class Transaction {
    private static long counter = 0; // wspólny dla wszystkich, zmienia się
    final long id; final double amount; final String type; final long timestamp; // własne, na zawsze
    Transaction(double amount, String type) {
        if (!type.equals("CREDIT") && !type.equals("DEBIT")) throw new IllegalArgumentException("Zły typ: " + type);
        this.id = ++counter;
        this.amount = amount;
        this.type = type;
        this.timestamp = System.currentTimeMillis();
    }
    boolean isCredit() { return type.equals("CREDIT"); }
}

public static void main(String[] args) {
    double balance = 0;
    for (int i = 1; i <= 5; i++) {
        Transaction t = new Transaction(100 * i, i % 2 == 1 ? "CREDIT" : "DEBIT");
        balance += t.isCredit() ? t.amount : -t.amount;
        System.out.println(t.id + ": " + t.type + " " + t.amount);
    }
    System.out.println("Razem: " + balance); // 100 - 200 + 300 - 400 + 500 = 300.0
}` },
    21: { solution: `final class ImmutableGraph {
    private final int[][] adjacencyMatrix;
    private final int nodeCount;
    ImmutableGraph(int[][] matrix) { nodeCount = matrix.length; adjacencyMatrix = copy(matrix); }
    private static int[][] copy(int[][] m) { // samo m.clone() skopiowałoby tylko tablicę wierszy
        int[][] out = new int[m.length][];
        for (int i = 0; i < m.length; i++) out[i] = m[i].clone();
        return out;
    }
    ImmutableGraph addEdge(int from, int to) {
        int[][] next = copy(adjacencyMatrix);
        next[from][to] = 1;
        return new ImmutableGraph(next);
    }
    boolean hasPath(int from, int to) { // BFS: najpierw sąsiedzi, potem sąsiedzi sąsiadów
        boolean[] seen = new boolean[nodeCount];
        java.util.Queue<Integer> queue = new java.util.ArrayDeque<>();
        queue.add(from);
        seen[from] = true;
        while (!queue.isEmpty()) {
            int node = queue.remove();
            if (node == to) return true;
            for (int next = 0; next < nodeCount; next++)
                if (adjacencyMatrix[node][next] == 1 && !seen[next]) { seen[next] = true; queue.add(next); }
        }
        return false;
    }
}

public static void main(String[] args) {
    ImmutableGraph g = new ImmutableGraph(new int[3][3]);
    ImmutableGraph g2 = g.addEdge(0, 1).addEdge(1, 2);
    System.out.println(g.hasPath(0, 2) + " " + g2.hasPath(0, 2)); // false true
    System.out.println(g2.hasPath(2, 0)); // false: krawędzie mają kierunek
}` },
    22: { solution: `abstract class Animal { abstract String makeSound(); }
abstract class Pet extends Animal {
    final void greet() { System.out.println("Cześć, mówię: " + makeSound()); }
}
final class Cat extends Pet { String makeSound() { return "Miau"; } }
final class Dog extends Pet { String makeSound() { return "Hau"; } }
// class Kitten extends Cat { } // błąd kompilacji: cannot inherit from final Cat

public static void main(String[] args) {
    Pet[] pets = { new Cat(), new Dog() };
    for (Pet p : pets) p.greet(); // jedno powitanie, dwa różne głosy
}` },
    23: { solution: `final class FlightTicket {
    final String flightNumber, from, to, seat;
    final long departureTime;
    final double price;
    private FlightTicket(Builder b) {
        flightNumber = b.flightNumber; from = b.from; to = b.to; seat = b.seat;
        departureTime = b.departureTime; price = b.price;
    }
    @Override public String toString() { return flightNumber + " " + from + "-" + to + ", miejsce " + seat + ", " + price + " zł"; }

    static class Builder { // ten obiekt wolno zmieniać, dopóki nie padnie build()
        private String flightNumber, from, to, seat = "dowolne";
        private long departureTime;
        private double price;
        Builder flightNumber(String v) { flightNumber = v; return this; }
        Builder from(String v) { from = v; return this; }
        Builder to(String v) { to = v; return this; }
        Builder seat(String v) { seat = v; return this; }
        Builder departureTime(long v) { departureTime = v; return this; }
        Builder price(double v) { price = v; return this; }
        FlightTicket build() {
            if (flightNumber == null || from == null || to == null) throw new IllegalStateException("Brak numeru lub trasy");
            return new FlightTicket(this);
        }
    }
}

public static void main(String[] args) {
    FlightTicket t = new FlightTicket.Builder().flightNumber("LO123").from("WAW").to("KRK")
            .departureTime(1_800_000_000_000L).price(299.99).seat("12A").build();
    System.out.println(t); // LO123 WAW-KRK, miejsce 12A, 299.99 zł
    // t.price = 1; // błąd kompilacji: cannot assign a value to final variable price
}` },
    24: { hint: 'Zmierz oba warianty kilka razy i patrz na ostatnie rundy. Wynik obliczeń gdzieś zużyj, bo inaczej JIT może usunąć całą pętlę.', solution: `interface MathOp { int square(int n); int cube(int n); }
class FastMath implements MathOp {
    public final int square(int n) { return n * n; }
    public final int cube(int n) { return n * n * n; }
}
class SlowMath implements MathOp {
    public int square(int n) { return n * n; }
    public int cube(int n) { return n * n * n; }
}
static long sink; // tu trafia wynik, żeby JIT nie wyrzucił pętli jako niepotrzebnej

static long measure(MathOp op) {
    long start = System.nanoTime(), sum = 0;
    for (int i = 0; i < 10_000_000; i++) sum += op.square(i) + op.cube(i);
    sink += sum;
    return (System.nanoTime() - start) / 1000;
}

public static void main(String[] args) {
    MathOp fast = new FastMath(), slow = new SlowMath();
    for (int round = 1; round <= 5; round++)
        System.out.println("runda " + round + ": final " + measure(fast) + " µs, zwykła " + measure(slow) + " µs");
    // Różnice zwykle giną w szumie, a runda 1 bywa inna, bo kod dopiero się rozgrzewa.
    // JIT widzi, że metody nikt nie przesłonił, i wkleja ją w miejsce wywołania także bez słowa final.
    // Do poważnych pomiarów służy JMH, taka pętla daje tylko przybliżenie.
}` },
    25: { prompt: 'Zasymuluj sealed class bez Javy 17: abstract class Result z prywatnym konstruktorem, a w środku static final class Success extends Result i static final class Failure extends Result oraz metody static Result success(value) i static Result failure(String error). Przetestuj oba wyniki i rozpoznaj je po typie. W komentarzu wyjaśnij, dlaczego samo Result nie może być final.', hint: 'final przy Result zablokowałby także twoje klasy Success i Failure. Obcych zatrzymuje prywatny konstruktor, a final stawiasz przy dwóch klasach w środku.', solution: `abstract class Result { // nie final: cannot inherit from final Result dotyczyłoby też klas w środku
    private Result() { } // z zewnątrz nikt nie wywoła super()

    static final class Success extends Result { final String value; private Success(String value) { this.value = value; } }
    static final class Failure extends Result { final String error; private Failure(String error) { this.error = error; } }

    static Result success(String value) { return new Success(value); }
    static Result failure(String error) { return new Failure(error); }
}

static String describe(Result r) {
    if (r instanceof Result.Success s) return "Sukces: " + s.value;
    if (r instanceof Result.Failure f) return "Błąd: " + f.error;
    throw new AssertionError("Trzeciego wariantu nie ma");
    // Przy sealed (Java 17) i switch (Java 21) kompilator sam sprawdzi, że obsłużono wszystkie warianty.
}

public static void main(String[] args) {
    System.out.println(describe(Result.success("42")));
    System.out.println(describe(Result.failure("Brak pliku")));
}` },
    26: { prompt: 'Abstrakcyjna klasa NetworkRequest z final metodą String send(): authenticate() → buildPayload() → transmit(payload) → parseResponse(). Metody authenticate i transmit są final (security-critical). buildPayload i parseResponse są abstract. Podklasy: JsonRequest i XmlRequest.', solution: `abstract class NetworkRequest {
    final String send() {
        authenticate();
        String raw = transmit(buildPayload());
        return parseResponse(raw);
    }
    final void authenticate() { System.out.println("Uwierzytelnianie"); }
    final String transmit(String payload) { System.out.println("Wysyłanie: " + payload); return "200 OK"; }
    abstract String buildPayload();
    abstract String parseResponse(String raw);
}
class JsonRequest extends NetworkRequest {
    String buildPayload() { return "{\\"id\\": 1}"; }
    String parseResponse(String raw) { return "JSON, " + raw; }
}
class XmlRequest extends NetworkRequest {
    String buildPayload() { return "<id>1</id>"; }
    String parseResponse(String raw) { return "XML, " + raw; }
}

public static void main(String[] args) {
    NetworkRequest[] requests = { new JsonRequest(), new XmlRequest() };
    for (NetworkRequest r : requests) System.out.println(r.send()); // logowania nie pominie żadna podklasa
}` },
    27: { solution: `final class Email {
    private final String value;
    Email(String value) {
        if (!value.matches("[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+")) throw new IllegalArgumentException("Zły e-mail: " + value);
        this.value = value;
    }
    @Override public boolean equals(Object o) { return o instanceof Email e && e.value.equals(value); }
    @Override public int hashCode() { return value.hashCode(); }
    @Override public String toString() { return value; }
}
final class PhoneNumber {
    private final String digits;
    PhoneNumber(String text) {
        digits = text.replaceAll("[ -]", ""); // zostają same cyfry
        if (!digits.matches("\\\\d{9}")) throw new IllegalArgumentException("Zły numer: " + text);
    }
    @Override public boolean equals(Object o) { return o instanceof PhoneNumber p && p.digits.equals(digits); }
    @Override public int hashCode() { return digits.hashCode(); }
    @Override public String toString() { return digits; }
}
final class Contact {
    final String name; final Email email; final PhoneNumber phone;
    Contact(String name, Email email, PhoneNumber phone) { this.name = name; this.email = email; this.phone = phone; }
}

public static void main(String[] args) {
    Contact c = new Contact("Ala", new Email("ala@x.pl"), new PhoneNumber("600 100 200"));
    System.out.println(c.name + " " + c.email + " " + c.phone); // Ala ala@x.pl 600100200
    System.out.println(c.phone.equals(new PhoneNumber("600-100-200"))); // true: liczy się wartość
    try { new Email("ala"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
}` },
    28: { solution: `class BadCounter {
    private int count = 0;
    void increment() { count++; }
    void add(int n) { count += n; }
    int getCount() { return count; }
}
class BadSafeCounter extends BadCounter {
    @Override void increment() { add(100); } // nazwa mówi „o jeden”, a robi co innego
}
class GoodCounter {
    private int count = 0;
    final void increment() { count++; } // tej umowy podklasa nie zmieni
    int getCount() { return count; }
}
class GoodSubCounter extends GoodCounter {
    void incrementTwice() { increment(); increment(); } // rozszerzać nadal wolno
}

public static void main(String[] args) {
    BadCounter bad = new BadSafeCounter();
    bad.increment();
    System.out.println(bad.getCount()); // 100, a miało być 1
    GoodSubCounter good = new GoodSubCounter();
    good.incrementTwice();
    System.out.println(good.getCount()); // 2
}` },
    29: { hint: 'Lambda dostaje kopię wartości z chwili, w której powstała. Dlatego użycie samego i, które się zmienia, w ogóle się nie skompiluje.', solution: `public static void main(String[] args) {
    Runnable[] runnables = new Runnable[5];
    for (int i = 0; i < 5; i++) {
        final int idx = i; // nowa zmienna w każdym obrocie; bez słowa final też działa
        runnables[i] = () -> System.out.println("Index: " + idx);
        // runnables[i] = () -> System.out.println(i);
        // błąd kompilacji: local variables referenced from a lambda expression must be final or effectively final
    }
    for (Runnable r : runnables) r.run(); // Index: 0 ... Index: 4
    // Lambdy uruchamiamy po pętli, gdy zmiennych idx już nie ma. Każda nosi własną kopię liczby.
    // Gdyby i mogło się zmieniać, kopia rozjechałaby się z oryginałem, więc Java tego zabrania.
}` },
    30: { solution: `final class GameConfig {
    final String mapName; final int width, height;
    private final int[] spawnPoints;
    private final String[] allowedItems;
    private GameConfig(Builder b) {
        mapName = b.mapName; width = b.width; height = b.height;
        spawnPoints = b.spawnPoints.clone();
        allowedItems = b.allowedItems.clone();
    }
    int[] getSpawnPoints() { return spawnPoints.clone(); }
    String[] getAllowedItems() { return allowedItems.clone(); }
    GameConfig withMapName(String newMap) {
        return new Builder().mapName(newMap).size(width, height).spawnPoints(spawnPoints).allowedItems(allowedItems).build();
    }
    @Override public String toString() {
        return mapName + " " + width + "x" + height + " " + java.util.Arrays.toString(spawnPoints) + " " + java.util.Arrays.toString(allowedItems);
    }

    static class Builder {
        private String mapName; private int width = 100, height = 100;
        private int[] spawnPoints = {}; private String[] allowedItems = {};
        Builder mapName(String v) { mapName = v; return this; }
        Builder size(int w, int h) { width = w; height = h; return this; }
        Builder spawnPoints(int... v) { spawnPoints = v; return this; }
        Builder allowedItems(String... v) { allowedItems = v; return this; }
        GameConfig build() {
            if (mapName == null || mapName.isBlank()) throw new IllegalStateException("Brak nazwy mapy");
            if (width <= 0 || height <= 0) throw new IllegalStateException("Zły rozmiar mapy");
            return new GameConfig(this);
        }
    }
}

public static void main(String[] args) {
    int[] spawns = { 1, 2, 3 };
    GameConfig desert = new GameConfig.Builder().mapName("Pustynia").size(200, 150).spawnPoints(spawns).allowedItems("łuk", "tarcza").build();
    GameConfig forest = desert.withMapName("Las");
    spawns[0] = 999; // oryginalna tablica się zmienia, konfiguracje nie
    System.out.println(desert); // Pustynia 200x150 [1, 2, 3] [łuk, tarcza]
    System.out.println(forest); // Las 200x150 [1, 2, 3] [łuk, tarcza]
}` },
  },
  quiz: {
    1: Q('C', 'Przed czym można postawić final?', ['Tylko przed zmienną', 'Przed zmienną i klasą', 'Przed zmienną, metodą i klasą', 'Przed każdym słowem w kodzie'], 'Zakaz jest za każdym razem inny: drugiego przypisania, przesłaniania albo dziedziczenia. Zmienna to także pole i parametr.'),
    2: Q('B', 'Co robi final przed zmienną?', ['Usuwa ją po użyciu', 'Pozwala przypisać wartość tylko raz', 'Ukrywa ją przed innymi klasami', 'Dzieli ją między obiekty'], 'Za ukrywanie odpowiada private, a za wspólną kopię static. final pilnuje jednego: żadnego drugiego znaku =.'),
    3: Q('C', 'Co robi final przed metodą?', ['Pozwala wywołać ją raz', 'Zabrania jej zwracać wartość', 'Zabrania podklasom ją przesłonić', 'Ukrywa ją przed podklasami'], 'Podklasa metodę widzi i woła, ile chce. Nie może tylko napisać własnej wersji.'),
    4: Q('C', 'Co robi final przed klasą?', ['Zabrania tworzyć obiekty', 'Zamienia pola na stałe', 'Zabrania po niej dziedziczyć', 'Usuwa jej konstruktor'], 'Obiekty tworzysz normalnie przez new. Pola też zostają zwykłe, dopóki przy każdym z nich nie dopiszesz final.'),
    5: Q('B', 'Która grupa to same klasy final z JDK?', ['ArrayList, HashMap', 'String, Integer, Math', 'Object, Random', 'Exception, Thread'], 'Po klasach z pozostałych grup wolno dziedziczyć, a po Object dziedziczy wszystko. Własny wyjątek piszesz właśnie przez extends Exception.'),
    6: Q('B', 'Jest final class Money. Co powie kompilator na class SuperMoney extends Money { }?', ['Nic, zadziała', 'cannot inherit from final Money', 'Ostrzeże, ale skompiluje', 'Błąd dopiero po uruchomieniu'], 'Jeśli chcesz coś dołożyć do Money, zrób klasę, która ma Money w polu. To kompozycja i final jej nie przeszkadza.'),
    7: Q('B', 'final int MAX = 100; a niżej MAX = 200;. Co się stanie?', ['MAX będzie równe 200', 'Kod się nie skompiluje', 'MAX zostanie 100 bez komunikatu', 'Poleci wyjątek'], 'Komunikat: cannot assign a value to final variable MAX. Java nie ignoruje takiej linii po cichu, tylko odmawia zbudowania programu.'),
    8: Q('D', 'Jak nazywa się stałe static final?', ['maxRetries', 'MaxRetries', 'max-retries', 'MAX_RETRIES'], 'To umowa, kompilator jej nie sprawdza. Dzięki niej od razu widać, że wartość się nie zmieni. Myślnik w C to odejmowanie, więc taka nazwa odpada.'),
    9: Q('D', 'Pole static final nie dostało wartości w deklaracji. Gdzie jeszcze może ją dostać?', ['W dowolnej metodzie', 'W konstruktorze', 'Nigdzie', 'W bloku static { }'], 'Konstruktor nie pasuje, bo działa przy każdym new, a pole jest jedno i dostaje wartość raz, przy wczytaniu klasy.'),
    10: Q('B', 'Pole jest private final int x. Co daje każde z tych słów?', ['Oba to samo, wystarczy jedno', 'private: nikt obcy nie zajrzy, final: nikt nie zmieni', 'private: nikt nie zmieni, final: nikt nie zajrzy', 'Razem tworzą stałą wspólną dla klasy'], 'Samo private pozwala klasie zmieniać x do woli. Samo final pozwala każdemu z pakietu je odczytać. Wspólną stałą robi dopiero static.'),
    11: Q('C', 'Co wypisze:', ['Błąd kompilacji', 'null:80', 'localhost:80', 'localhost:0'], 'Krótszy konstruktor sam niczego nie przypisuje, ale przez this(host, 80) woła dłuższy, a on ustawia oba pola. Kompilator to rozumie.', M('class Config {\n    final String host;\n    final int port;\n    Config(String host) { this(host, 80); }\n    Config(String host, int port) { this.host = host; this.port = port; }\n}', 'Config c = new Config("localhost");\nSystem.out.println(c.host + ":" + c.port);')),
    12: Q('B', 'Klasa ma final int port i dwa konstruktory. Jeden ustawia port, drugi nie robi nic. Co dalej?', ['Drugi da port równy 0', 'Kod się nie skompiluje', 'Drugi zostanie pominięty', 'Zadziała, dopóki nie użyjesz drugiego'], 'Zwykłe pole dostałoby 0. Przy final kompilator żąda wartości na każdej drodze: variable port might not have been initialized.'),
    13: Q('D', 'Co daje final przy parametrze: void f(final String s)?', ['Wywołujący musi podać stałą', 'Napis jest kopiowany', 'Metody nie da się przesłonić', 'W metodzie nie przypiszesz s na nowo'], 'Wywołujący nie zauważy różnicy. To zabezpieczenie dla autora metody, a wiele zespołów go nie pisze, bo zajmuje miejsce.'),
    14: Q('A', 'Czy pole final może zostać bez wartości?', ['Nie, kompilator tego pilnuje', 'Tak, będzie null', 'Tak, będzie 0', 'Tak, jeśli jest private'], 'Domyślne 0 i null dotyczą zwykłych pól. Przy final „zapomniałem” wychodzi od razu, a nie jako NullPointerException po tygodniu.'),
    15: Q('D', 'Co to jest blank final?', ['Pole z pustym napisem', 'Stała równa zero', 'Klasa bez metod', 'Pole final bez wartości w deklaracji'], 'Puste jest tylko miejsce w deklaracji. Dzięki temu każdy obiekt może dostać w konstruktorze inną wartość, np. własne id.'),
    16: Q('D', 'Dlaczego authenticate() warto oznaczyć jako final?', ['Będzie szyfrować hasło', 'Zadziała tylko raz', 'Nikt jej nie wywoła bez zgody', 'Podklasa nie podmieni jej na return true'], 'Kto dostaje obiekt BaseAuth, może wierzyć, że hasło naprawdę jest sprawdzane. Samego hasła final nie chroni.'),
    17: Q('C', 'login() jest final, a podklasa pisze @Override boolean login(). Co się stanie?', ['Zadziała wersja z podklasy', 'Zadziała wersja z nadklasy', 'Błąd: overridden method is final', 'Zadziała po usunięciu @Override'], 'Usunięcie @Override nic nie zmieni, bo adnotacja tylko sprawdza, a nie włącza przesłanianie. Pomoże inna nazwa metody.'),
    18: Q('A', 'BaseAuth ma final login(). Co nadal wolno klasie SecureAuth extends BaseAuth?', ['Dodać metody i przesłonić inne', 'Tylko wołać login()', 'Nic, dziedziczenie jest zablokowane', 'Przesłonić login() jako public'], 'Zakaz dotyczy jednej metody, a nie całej klasy. Dopiero final class zamknęłoby dziedziczenie.'),
    19: Q('B', 'Dlaczego String jest final?', ['Żeby zajmował mniej pamięci', 'Żeby nikt nie dopisał wersji, która się zmienia', 'Bo final daje niezmienność', 'Bo ma dużo metod'], 'Sprawdzasz ścieżkę pliku, a chwilę później ten sam obiekt ma inną treść? Z podklasą byłoby to możliwe. C kusi, ale o niezmienności decydują metody i pola.'),
    20: Q('A', 'Zwykła klasa ma jedną metodę final. Czy to poprawne?', ['Tak', 'Nie, cała klasa musi być final', 'Nie, final muszą być wszystkie metody', 'Tylko w klasie abstrakcyjnej'], 'To najczęstszy układ: szkielet jest stały, a wybrane kroki podklasa zmienia. Tak działa wzorzec Template Method.'),
    21: Q('B', 'Dlaczego nie da się napisać abstract final void f();?', ['Bo brakuje public', 'Bo jedno każe przesłonić, a drugie zabrania', 'Bo kolejność słów jest zła', 'Da się'], 'Kompilator: illegal combination of modifiers: abstract and final. Tak samo gryzą się abstract i private.'),
    22: Q('B', 'Czy final class może mieć metodę abstract?', ['Tak, jedną', 'Nie, nikt by jej nie dopisał', 'Tak, jeśli ma też zwykłe', 'Tak, w Javie 17'], 'Treść metody abstract dopisuje podklasa, a tu podklas nie będzie. Nie da się też utworzyć obiektu z dziurą w środku.'),
    23: Q('C', 'Czy konstruktor może być final?', ['Tak, wtedy jest jeden', 'Tak, wtedy pola są stałe', 'Nie', 'Tylko prywatny'], 'Konstruktora się nie dziedziczy, więc nie ma czego zabraniać. Kompilator odpowie: modifier final not allowed here.'),
    24: Q('D', 'Czy final przy metodzie wyraźnie przyspieszy program?', ['Tak, dwa razy', 'Tak, ale tylko metody static', 'Nie, spowolni go', 'Zwykle nie, JIT radzi sobie i bez niego'], 'JVM wie, że metody nikt nie przesłonił, i wkleja jej kod w miejsce wywołania. Rada o final dla szybkości pochodzi z lat 90.'),
    25: Q('D', 'Które klasy opakowujące (Integer, Double, Boolean, Character...) są final?', ['Tylko Integer', 'Tylko liczbowe', 'Żadna', 'Wszystkie'], 'Są też niezmienne. Pułapka: BigDecimal i BigInteger do nich nie należą i final nie są.'),
    26: Q('A', 'Klasa jest final. Czy zadziała new na tej klasie?', ['Tak', 'Nie, trzeba metody static', 'Tylko raz', 'Tylko w tym samym pakiecie'], 'Tworzenie obiektów blokuje abstract, a nie final. Klasy final używasz codziennie, choćby StringBuilder.'),
    27: Q('A', 'Dlaczego klasa nie może być naraz abstract i final?', ['Nie byłoby ani obiektów, ani podklas', 'Miałaby za dużo modyfikatorów', 'Może, to częsty zapis', 'Kolidują tylko w Javie 8'], 'abstract mówi „użyj przez podklasę”, final mówi „podklas nie będzie”. Zostałyby metody static, a do tego wystarczy prywatny konstruktor, jak w Math.'),
    28: Q('C', 'AbstractConnection jest abstract, a MySQLConnection extends AbstractConnection jest final. Czy to ma sens?', ['Nie, final dziedziczy się w dół', 'Nie, obie muszą być takie same', 'Tak, hierarchia kończy się na MySQL', 'Tak, ale nie utworzysz obiektu'], 'Góra jest do rozszerzania, dół jest gotowy. final mówi o klasach poniżej, a nie o tym, po kim sama dziedziczy.'),
    29: Q('C', 'Klasa B przesłania metodę z A i oznacza swoją wersję jako final. Co z klasą C extends B?', ['Może ją przesłonić jak zwykle', 'Nie może dziedziczyć po B', 'Musi używać wersji z B', 'Wraca do wersji z A'], 'final działa od miejsca, w którym stoi. Inna klasa, która dziedziczy wprost po A, nadal może napisać własną wersję.'),
    30: Q('A', 'Co łączy final przy metodzie i przy klasie, a różni od final przy zmiennej?', ['Ograniczają podklasy, a nie wartości', 'Działają po uruchomieniu', 'Wymagają static', 'Nic, to samo znaczenie'], 'Metoda i klasa: nikt nie zmieni zachowania. Zmienna: nikt nie wpisze drugiej wartości. Dlatego final class z polami bez final nadal może się zmieniać.'),
    31: Q('A', 'Klasa jest final. Czy przy jej metodach trzeba jeszcze pisać final?', ['Nie, i tak nikt ich nie przesłoni', 'Tak, przy każdej', 'Tak, przy publicznych', 'Nie wolno, to błąd'], 'Dopisane słowo się skompiluje, ale nic nie doda. Nie ma podklas, więc nie ma przed kim bronić.'),
    32: Q('A', 'Od której Javy lambda może użyć zmiennej bez napisanego final?', ['Java 8', 'Java 5', 'Java 11', 'Java 17'], 'Lambdy i pojęcie effectively final pojawiły się razem. Wcześniej klasa anonimowa żądała wpisanego słowa final, dlatego jest go tyle w starym kodzie.'),
    33: Q('A', 'Kiedy zmienna jest effectively final?', ['Gdy po pierwszym przypisaniu nikt jej nie zmienia', 'Gdy jest static', 'Gdy ma wielkie litery', 'Gdy jest typu String'], 'Test w głowie: dopisz final i sprawdź, czy kod nadal się kompiluje. Jeśli tak, zmienna spełnia warunek.'),
    34: Q('C', 'Skąd kompilator wie, że zmienna bez słowa final nadaje się do lambdy?', ['Z komentarza', 'Z nazwy', 'Szuka w metodzie drugiego przypisania', 'Sprawdza to w czasie działania'], 'Przegląda całą metodę, także linie pod lambdą. Znajdzie choć jedno x = ... albo x++ i odmówi.'),
    35: Q('D', 'String prefix = ">> "; i dalej nikt go nie zmienia. Czy () -> System.out.println(prefix) się skompiluje?', ['Nie, brakuje final', 'Nie, String jest obiektem', 'Tylko gdy prefix jest polem', 'Tak'], 'Zmienna jest effectively final. Dopisane final nic nie zmieni, ale też nie zaszkodzi.'),
    36: Q('B', 'Po lambdzie, która używa prefix, dopisujesz prefix = "inny";. Co się stanie?', ['Lambda wypisze nowy tekst', 'Kod się nie skompiluje', 'Lambda wypisze stary tekst', 'Poleci wyjątek'], 'Zaskakuje miejsce błędu: kompilator podkreśla linię z lambdą, a nie nowe przypisanie. Szukaj wtedy, gdzie zmienna dostaje drugą wartość.'),
    37: Q('B', 'Dlaczego lambda nie może użyć zmiennej lokalnej, która się zmienia?', ['Bo lambdy są powolne', 'Bo trzyma kopię, która by się zestarzała', 'Bo nie widzi zmiennych', 'Bo zmienna musi być polem static'], 'Lambda może ruszyć dużo później, nawet w innym wątku. Dwie rozjeżdżające się wartości pod jedną nazwą to gotowy błąd, więc Java go zabrania.'),
    38: Q('D', 'for (int i = 0; i < 5; i++) r[i] = () -> System.out.println(i); Dlaczego to się nie skompiluje?', ['Bo i zaczyna się od 0', 'Bo tablica nie przyjmie lambdy', 'Bo i nie jest static', 'Bo i++ zmienia i'], 'Licznik jest jedną zmienną dla całej pętli i dostaje kolejne wartości. Nie jest więc effectively final.'),
    39: Q('B', 'Co wypisze:', ['333', '012', '222', 'Błąd kompilacji'], 'W każdym obrocie powstaje nowa zmienna idx, więc każda lambda nosi własną liczbę. Odpowiedź 333 dałby stary JavaScript z var.', M('', 'Runnable[] r = new Runnable[3];\nfor (int i = 0; i < 3; i++) {\n    int idx = i;\n    r[i] = () -> System.out.print(idx);\n}\nfor (Runnable x : r) x.run();')),
    40: Q('C', 'for (String s : lista) akcje.add(() -> System.out.println(s)); Czy to się skompiluje?', ['Nie, s zmienia się jak i', 'Nie, trzeba final String s', 'Tak, w każdym obrocie jest nowe s', 'Tak, ale wypisze tylko ostatni'], 'W for-each nie ma s++. Zmienna powstaje od nowa przy każdym elemencie, więc kopia idx nie jest potrzebna.'),
    41: Q('C', 'Metoda void pokaz(String tekst) tworzy lambdę, która używa tekst. Czy wolno?', ['Nie, parametr to nie zmienna', 'Tylko z final przy parametrze', 'Tak, jeśli metoda go nie zmienia', 'Tak, zawsze'], 'Parametr działa tu jak zmienna lokalna. Wystarczy na początku tekst = tekst.trim();, by lambda przestała się kompilować. Zapisz wtedy wynik w nowej zmiennej.'),
    42: Q('B', 'Co wypisze:', ['Błąd kompilacji', '3', '0', '1'], 'suma to pole, a nie zmienna lokalna, więc zakaz jej nie dotyczy. Lambda trafia do prawdziwego pola, a nie do kopii.', M('class Licznik {\n    int suma = 0;\n    void licz() {\n        Runnable r = () -> suma++;\n        r.run();\n        r.run();\n        r.run();\n    }\n}', 'Licznik l = new Licznik();\nl.licz();\nSystem.out.println(l.suma);')),
    43: Q('C', 'Dlaczego lambda może zmieniać pole, a zmiennej lokalnej nie?', ['Pola są szybsze', 'Pola są zawsze final', 'Pole żyje w obiekcie, a zmienna znika z metodą', 'Zmienne lokalne są prywatne'], 'Do obiektu lambda ma strzałkę i sięga po aktualną wartość. Po zmiennej lokalnej zostaje jej tylko kopia.'),
    44: Q('B', 'Czy klasa anonimowa też wymaga zmiennych effectively final?', ['Nie, tylko lambda', 'Tak, z tego samego powodu', 'Tak, ale tylko dla liczb', 'Nie, od Javy 8 już nie'], 'Ona też kopiuje wartość do siebie. Java 8 zdjęła tylko obowiązek pisania słowa final, sama reguła została.'),
    45: Q('B', 'Co wygodnego dało effectively final?', ['Szybsze pętle', 'Mniej pisania final przy zmiennych do lambd', 'Zmienne, które same stają się stałe', 'Możliwość zmiany zmiennych w lambdzie'], 'Bezpieczeństwo zostało to samo, ubyło powtarzanego słowa. D to częste marzenie. Do liczenia w lambdzie użyj pola albo wyniku strumienia.'),
    46: Q('B', 'Co wypisze:', ['1', '99', 'Błąd kompilacji', '0'], 'final trzyma strzałkę na jednej tablicy, a zawartość wolno zmieniać. Zapis tab = nowaTablica by się nie skompilował.', M('', 'final int[] tab = { 1, 2, 3 };\ntab[0] = 99;\nSystem.out.println(tab[0]);')),
    47: Q('B', 'final int[] tab = {1, 2, 3}; a niżej tab = new int[]{1, 2, 3};. Co się stanie?', ['Zadziała, bo zawartość jest ta sama', 'Kod się nie skompiluje', 'Zadziała, bo długość jest ta sama', 'tab będzie null'], 'Kompilator nie porównuje zawartości. Widzi drugi znak = przy zmiennej final i to wystarcza.'),
    48: Q('C', 'Co wypisze:', ['Błąd kompilacji', '1', '2', 'UnsupportedOperationException'], 'add() zmienia listę, a nie zmienną. Wyjątek z D poleciałby dla List.of("a"), bo tam sama lista odmawia zmian.', M('import java.util.ArrayList;\nimport java.util.List;', 'final List<String> lista = new ArrayList<>();\nlista.add("a");\nlista.add("b");\nSystem.out.println(lista.size());')),
    49: Q('D', 'Która linia daje listę, której naprawdę nie zmienisz?', ['final List<Integer> l = new ArrayList<>();', 'private List<Integer> l = new ArrayList<>();', 'static List<Integer> l = new ArrayList<>();', 'List<Integer> l = List.of(1, 2, 3);'], 'Liczy się rodzaj listy, a nie słowa przed zmienną. Gdy masz już zwykłą listę, zrób z niej kopię przez List.copyOf(l).'),
    50: Q('C', 'Co to jest kopia obronna (defensive copy)?', ['Kopia zapasowa pliku', 'Drugi obiekt na wypadek błędu', 'Własna kopia danych zamiast cudzej tablicy', 'Kopia metody w podklasie'], 'this.tab = tab.clone(); i autor oryginału nie ma już drogi do twojego obiektu. Drugą kopię oddaj w getterze.'),
    51: Q('D', 'addEdge() w ImmutableGraph kopiuje macierz, choć pole jest final. Po co?', ['Żeby działało szybciej', 'Bo final tego wymaga', 'Żeby macierz była większa', 'Inaczej stary graf też dostałby krawędź'], 'Oba grafy wskazywałyby tę samą macierz. Uwaga: przy int[][] trzeba skopiować też każdy wiersz, samo clone() tego nie zrobi.'),
    52: Q('D', 'final StringBuilder sb = new StringBuilder("a"); Co wolno?', ['sb = new StringBuilder();', 'sb = null;', 'Nic', 'sb.append("b");'], 'append() zmienia wnętrze obiektu, a strzałka zostaje na miejscu. A i B próbują ją przestawić.'),
    53: Q('D', 'Co wypisze:', ['ALA', 'Błąd kompilacji', 'null', 'ala'], 'toUpperCase() zwraca nowy napis, a tu nikt go nie zapisał. Przy String nie trzeba się martwić o zawartość, bo żadna metoda jej nie zmienia.', M('', 'final String imie = "ala";\nimie.toUpperCase();\nSystem.out.println(imie);')),
    54: Q('D', 'Punkt p jest niezmienny i ma metodę przesun(dx). Jak zapisać przesunięcie?', ['p.przesun(5);', 'p.x += 5;', 'p.setX(5);', 'Punkt p2 = p.przesun(5);'], 'Metoda oddaje nowy punkt, więc trzeba go złapać. Zapis A się skompiluje, ale wynik przepadnie i nic nie zauważysz.'),
    55: Q('D', 'Co jeszcze jest potrzebne, gdy pole final wskazuje listę, a obiekt ma być niezmienny?', ['Nic, final wystarczy', 'Słowo static', 'Dłuższa nazwa', 'Lista bez zmian albo kopia'], 'final zamyka pole, a List.copyOf(...) zamyka zawartość. Potrzebujesz obu.'),
    56: Q('C', 'Co wypisze:', ['Parent', 'Błąd kompilacji', 'Child', 'Parent Child'], 'final blokuje nową wersję run(), ale nie to, co run() woła w środku. pokaz() jest zwykłą metodą, więc decyduje typ obiektu.', M('class Parent {\n    void pokaz() { System.out.println("Parent"); }\n    final void run() { pokaz(); }\n}\nclass Child extends Parent {\n    @Override void pokaz() { System.out.println("Child"); }\n}', 'new Child().run();')),
    57: Q('A', 'Dlaczego Singleton często zapisuje się jako enum z jedną wartością?', ['Sama JVM pilnuje, by obiekt był jeden', 'Bo enum działa szybciej', 'Bo enum nie ma metod', 'Bo można go rozszerzyć'], 'Nawet refleksja i odczyt z pliku nie zrobią drugiego. W klasie z prywatnym konstruktorem musisz zadbać o to osobno.'),
    58: Q('A', 'enum Baza { INSTANCE }. Czy napiszesz Baza.INSTANCE = null;?', ['Nie, to stała public static final', 'Tak, to zwykłe pole', 'Tak, ale tylko w tym enumie', 'Tak, przed pierwszym użyciem'], 'Kompilator zamienia każdą wartość enuma na takie pole. Dlatego enumy można bezpiecznie porównywać przez ==.'),
    59: Q('C', 'W interfejsie jest int OK = 200;. Co kompilator dopisze?', ['private', 'static', 'public static final', 'Nic'], 'Zmienić tej wartości się nie da, a odczytasz ją przez HttpStatus.OK. Do zestawu kodów i tak lepiej pasuje enum.'),
    60: Q('C', 'Dlaczego pole w interfejsie zawsze jest stałą?', ['Bo interfejsy są stare', 'Bo pola są tam zabronione', 'Bo interfejs nie trzyma stanu obiektu', 'Bo tak działa private'], 'Interfejs opisuje, co klasa umie. Zmienne dane należą do klasy, która go implementuje.'),
    61: Q('C', 'SafeCounter ma final int max i final boolean isAtMax(). Czy podklasa ominie limit?', ['Nie, final to wyklucza', 'Nie, pole max jest stałe', 'Tak, jeśli przesłoni increment()', 'Tak, zmieniając max'], 'Limit zapisany w stałym polu nic nie da, gdy metoda, która go sprawdza, jest otwarta. Zabezpiecz też increment() i ukryj licznik.'),
    62: Q('A', 'Co wypisze:', ['1 2', '1 1', '2 2', 'Błąd kompilacji'], 'Wspólny licznik rośnie, a każde id dostaje jego wartość raz, w konstruktorze. Gdyby id było static, oba obiekty pokazałyby 2.', M('class Bilet {\n    private static int licznik = 0;\n    final int id;\n    Bilet() { id = ++licznik; }\n}', 'Bilet a = new Bilet();\nBilet b = new Bilet();\nSystem.out.println(a.id + " " + b.id);')),
    63: Q('C', 'Czy w <T> void f(final T x) słowo final działa inaczej niż przy int?', ['Tak, zamraża typ T', 'Tak, blokuje metody x', 'Nie, tak samo', 'Kod się nie skompiluje'], 'Zakaz to nadal tylko x = coś innego. Jeśli x jest listą, możesz do niej dodawać.'),
    64: Q('A', 'Result ma prywatny konstruktor, a w środku klasę Success, do której każdy ma dostęp. Po co jej final?', ['Żeby nikt nie zrobił Success2 extends Success', 'Żeby dało się ją utworzyć', 'Żeby mogła dziedziczyć po Result', 'Żeby była static'], 'Prywatny konstruktor pilnuje tylko klasy Result. Bez final obca klasa mogłaby wejść piętro niżej. Samo Result final być nie może, bo zablokowałoby Success.'),
    65: Q('B', 'Klasa jest final, ale jej pole int wiek nie jest. Co z tego wynika?', ['Obiekt jest niezmienny', 'Wiek można zmieniać, dziedziczyć nie', 'Kod się nie skompiluje', 'Pole samo staje się final'], 'final przy klasie nie spływa na pola. To trzy osobne przełączniki i każdy ustawiasz sam.'),
    66: Q('A', 'Dlaczego niezmienny obiekt jest wygodny w programie z wieloma wątkami?', ['Nikt go nie zmieni, więc nie trzeba blokad', 'Każdy wątek dostaje kopię', 'Wątki czekają na siebie', 'Jest w pamięci tylko raz'], 'Kłopoty biorą się stąd, że jeden wątek czyta, gdy drugi pisze. Tu nikt nie pisze.'),
    67: Q('D', 'final List<String> l = new ArrayList<>(); Czy wiele wątków może bezpiecznie dodawać do l?', ['Tak, final to gwarantuje', 'Tak, jeśli l jest private', 'Tak, do stu elementów', 'Nie, ArrayList nadal się zmienia'], 'final zapewnia tylko, że wszyscy widzą tę samą listę. Do wspólnych zmian weź np. CopyOnWriteArrayList albo blokadę.'),
    68: Q('D', 'Masz pola private final z typami int i String. Czego brakuje do obiektu niezmiennego?', ['Metody static', 'Interfejsu', 'Setterów', 'Tylko final przy klasie'], 'Liczby i napisy same się nie zmienią, więc kopie są zbędne. Zamknięta klasa wyklucza podklasę, która dołoży coś zmiennego.'),
    69: Q('C', 'Biblioteka zmieniła static final int MAX = 100 na 200. Podmieniasz sam plik jar, bez kompilacji swojego kodu. Jaką wartość zobaczysz?', ['200', '0', '100', 'Błąd przy starcie'], 'Kompilator wpisał liczbę 100 wprost do twojej klasy. Tak dzieje się przy liczbach i napisach znanych z góry, pomaga ponowna kompilacja.'),
    70: Q('A', 'Która zmienna jest stałą znaną już przy kompilacji?', ['final int A = 5 * 2;', 'final int B = new Random().nextInt();', 'final String C = System.getenv("X");', 'int D = 10;'], 'Każda z final dostaje wartość raz, ale tylko 5 * 2 kompilator policzy sam. Taką stałą wolno wpisać np. po case w switch.'),
    71: Q('B', 'W bloku try jest final int x = 5;. Czy catch zobaczy x?', ['Tak, bo x jest stałe', 'Nie', 'Tak, ale jako 0', 'Tylko w finally'], 'Zmienna żyje do klamry, w której powstała, z final czy bez. Potrzebujesz jej niżej? Zadeklaruj ją przed try.'),
    72: Q('B', 'try (var in = new FileReader("a.txt")) { in = null; } Co się stanie?', ['Plik zostanie zamknięty', 'Kod się nie skompiluje', 'Plik zostanie otwarty na zawsze', 'NullPointerException'], 'Zmienna z nagłówka try jest final, choć tego nie piszesz. Inaczej Java nie wiedziałaby, co zamknąć na końcu.'),
    73: Q('A', 'Dlaczego Email, który sprawdza format w konstruktorze, warto zrobić niezmiennym?', ['Raz sprawdzony adres zostaje poprawny', 'Będzie krótszy', 'Wyśle się szybciej', 'Nie trzeba equals()'], 'Każdy, kto dostaje obiekt Email, może mu wierzyć i nie sprawdza go drugi raz. equals() nadal musisz napisać albo użyć record.'),
    74: Q('A', 'Dwa obiekty Email mają ten sam adres. Co powinno zwrócić equals()?', ['true, liczy się treść', 'false, to dwa obiekty', 'Zależy od final', 'Wyjątek'], 'Tak jak dwa banknoty 10 zł. Bez własnego equals() dostaniesz false, bo Object porównuje adresy. Dopisz też hashCode().'),
    75: Q('B', 'Co daje record Punkt(int x, int y) { }?', ['Klasę z setterami', 'Pola private final, konstruktor, equals i toString', 'Pola static final', 'Interfejs z dwiema metodami'], 'Dostajesz też hashCode() i metody x() oraz y(). Jeśli polem jest lista, record jej nie skopiuje, to nadal twoje zadanie.'),
    76: Q('A', 'Masz stary kod z prywatnym konstruktorem Result i klasami w środku. Co zastąpi to w Javie 17?', ['sealed z listą permits', 'final class Result', 'static class Result', 'Nic, to jedyny sposób'], 'Cel jest ten sam: skończona lista wariantów. Zysk z sealed: switch po wariantach (od Javy 21) nie potrzebuje default.'),
    77: Q('A', 'sealed class Ksztalt permits Kolo, Kwadrat. Co trzeba dopisać przy class Kolo extends Ksztalt?', ['final, sealed albo non-sealed', 'Nic', 'abstract', 'private'], 'Każda klasa z listy musi powiedzieć, co dalej: koniec, kolejna lista albo otwarte dla wszystkich. Najczęściej pasuje final.'),
    78: Q('A', 'Zmierzyłeś 10 mln wywołań metody final i zwykłej. Pierwsza runda różni się od następnych. Dlaczego?', ['JIT dopiero rozgrzewa kod', 'final działa od drugiej rundy', 'Procesor się zmęczył', 'Pamięć została zwolniona'], 'Na początku JVM czyta kod po kolei, a dopiero często używany tłumaczy na szybki kod maszynowy. Porównuj późne rundy.'),
    79: Q('B', 'Jaki jest dobry powód, by dać final metodzie?', ['Będzie szybsza', 'Jej zmiana w podklasie zepsułaby obietnicę klasy', 'Tak wygląda porządniej', 'Jest krótka'], 'final to informacja dla ludzi: „tego kroku nie ruszaj”. Zysk na szybkości jest zwykle niezauważalny.'),
    80: Q('D', 'Klasa GameConfig jest final i niezmienna. Czy może mieć metodę withMapName()?', ['Nie, nic nie wolno zmienić', 'Tylko jako private', 'Nie, final blokuje metody', 'Tak, odda nową konfigurację'], 'Stara zostaje bez zmian, więc nikomu nie zepsujesz ustawień w trakcie gry. Podobnie działa LocalDate.withYear().'),
    81: Q('D', 'Co wypisze:', ['1', 'Błąd kompilacji', '0', '999'], 'Konstruktor zapisał cudzą tablicę, a jej właściciel ją później zmienił. Pomoże this.punkty = punkty.clone();.', M('class Mapa {\n    private final int[] punkty;\n    Mapa(int[] punkty) { this.punkty = punkty; }\n    int pierwszy() { return punkty[0]; }\n}', 'int[] t = { 1, 2 };\nMapa m = new Mapa(t);\nt[0] = 999;\nSystem.out.println(m.pierwszy());')),
    82: Q('D', 'Które słowo kontroluje, kto dziedziczy, a nie kto widzi?', ['private', 'public', 'protected', 'final'], 'Trzy pierwsze to modyfikatory dostępu. Klasa public final jest widoczna dla wszystkich, a rozszerzyć nie może jej nikt.'),
    83: Q('B', 'Co wypisze:', ['konstruktor 0', 'konstruktor 7', 'Błąd kompilacji', '7 konstruktor'], 'Blok { } w klasie rusza przed treścią konstruktora, więc x ma już wartość. Zwykle prościej przypisać pole wprost albo w konstruktorze.', M('class A {\n    final int x;\n    { x = 7; }\n    A() { System.out.println("konstruktor " + x); }\n}', 'new A();')),
    84: Q('B', 'Co wypisze:', ['start', 'start!', 'Błąd kompilacji', '!'], 'static dodaje wspólną kopię, a final stałą strzałkę. Obiekt pod nią zmienia się jak każdy inny, więc nazwa wielkimi literami potrafi zmylić.', M('class Dziennik {\n    static final StringBuilder LOG = new StringBuilder("start");\n}', 'Dziennik.LOG.append("!");\nSystem.out.println(Dziennik.LOG);')),
    85: Q('D', 'Podklasa psuje klasę, przesłaniając jedną metodę. Reszta klasy ma być nadal do rozszerzania. Co wybrać?', ['final przy polu', 'final przy klasie', 'private przy klasie', 'final przy tej metodzie'], 'Bierz najmniejszy zakaz, który rozwiązuje problem. final przy klasie też by pomógł, ale odciąłby wszystkie podklasy.'),
    86: Q('C', 'Klasa ma static final int LIMIT = 5 i final int id. Ile kopii każdego powstanie przy trzech obiektach?', ['Po jednej', 'Po trzy', 'LIMIT: jedna, id: trzy', 'LIMIT: trzy, id: jedna'], 'O liczbie kopii decyduje static, nie final. Wartość wspólna dla wszystkich idzie do static, własna dla obiektu nie.'),
    87: Q('C', 'Pole amount jest final. Co z metodą void setAmount(double a) { this.amount = a; }?', ['Zadziała raz', 'Zostanie zignorowana', 'Nie skompiluje się', 'Zmieni kopię pola'], 'Przypisać pole final wolno tylko podczas tworzenia obiektu. Kompilator sam pilnuje, żeby setter się nie wkradł.'),
    88: Q('D', 'Czy w interfejsie napiszesz default final void f() { }?', ['Tak, zablokuje przesłanianie', 'Tak, od Javy 9', 'Tak, razem ze static', 'Nie, final jest tam zabronione'], 'Metoda default ma być do zmiany w klasie. Jeśli przebieg ma być nienaruszalny, użyj klasy abstrakcyjnej z metodą final.'),
    89: Q('B', 'Czy final class może implementować interfejs?', ['Nie, interfejs wymaga podklas', 'Tak, ile chce', 'Tak, jeden', 'Tylko pusty'], 'Zakaz dotyczy klas poniżej, a interfejs jest powyżej. String jest final i implementuje m.in. Comparable i CharSequence.'),
    90: Q('D', 'final class Wersja implements Comparable<Wersja>. Gdzie musi być treść compareTo()?', ['W podklasie', 'W interfejsie', 'Nigdzie', 'W klasie Wersja'], 'Podklasy nie będzie, więc nie ma na kogo zepchnąć roboty. Zwykłą klasę dałoby się zostawić jako abstract, tej nie.'),
    91: Q('A', 'Czy klasa final musi mieć pola final?', ['Nie, StringBuilder ich nie potrzebuje', 'Tak, wszystkie', 'Tak, przynajmniej jedno', 'Tak, jeśli są private'], 'StringBuilder jest final, a zmienia się przy każdym append(). Klasa final nie znaczy więc „niezmienna”.'),
    92: Q('C', 'Co zmienia final w private final void pomoc()?', ['Ukrywa metodę', 'Przyspiesza ją', 'Nic, i tak nikt jej nie przesłoni', 'Zabrania ją wołać'], 'Podklasa prywatnej metody nie widzi. Jeśli napisze własną o tej nazwie, będzie to osobna metoda, i final też tego nie zabroni.'),
    93: Q('C', 'Przy której metodzie słowo final coś naprawdę zmienia?', ['private w zwykłej klasie', 'public w klasie final', 'public w zwykłej klasie', 'private w klasie final'], 'Tylko tę metodę podklasa mogłaby przesłonić. W pozostałych przypadkach nie ma podklasy albo podklasa metody nie widzi.'),
    94: Q('A', 'Ktoś pisze final przy metodach private. Co z tym zrobić?', ['Można usunąć, ale nic nie psuje', 'Usunąć natychmiast, to błąd', 'Zostawić, bo chroni metodę', 'Zmienić na abstract'], 'To zbędne słowo, które każe czytelnikowi szukać powodu. IDE zwykle samo podpowiada, że można je skreślić.'),
    95: Q('D', 'final int x = 5 oraz final int[] t = {5}. Co można jeszcze zmienić?', ['x', 'Oba', 'Żadne', 't[0]'], 'W x leży sama liczba, więc zamrożona jest cała wartość. W t leży strzałka, a liczby są za nią, w tablicy.'),
    96: Q('A', 'Co wypisze:', ['false', 'true', 'Błąd kompilacji', '1'], 'Każde new robi osobny obiekt, a == pyta, czy to ten sam. final nie skleja jednakowych obiektów. Treść porówna equals(), np. z record.', M('final class Punkt {\n    final int x;\n    Punkt(int x) { this.x = x; }\n}', 'System.out.println(new Punkt(1) == new Punkt(1));')),
    97: Q('A', 'Pole to final Adres adres, a Adres ma setMiasto(). Czy miasto można zmienić?', ['Tak', 'Nie, pole jest final', 'Nie, Adres jest obiektem', 'Tylko w konstruktorze'], 'osoba.adres.setMiasto("Kraków") działa, nie wolno tylko podstawić innego adresu. Niezmienna Osoba potrzebuje niezmiennego Adresu.'),
    98: Q('C', 'W Kotlinie klasa bez dodatkowego słowa jest zamknięta na dziedziczenie. Jak jest w Javie?', ['Tak samo', 'Klasa jest zawsze zamknięta', 'Odwrotnie: otwarta, dopóki nie dasz final', 'Zależy od pakietu'], 'W Kotlinie otwierasz klasę słowem open. JavaScript ma const, które podobnie jak final w Javie zamraża samą zmienną, a nie obiekt.'),
    99: Q('D', 'W pętli while jest final String linia = in.readLine();. Dlaczego drugi obrót nie daje błędu?', ['Bo while pomija final', 'Bo readLine() zwraca to samo', 'Bo błąd pojawi się później', 'Bo w każdym obrocie to nowa zmienna'], 'Zmienna znika na klamrze zamykającej i powstaje od nowa. Gdy zadeklarujesz ją przed pętlą, drugie przypisanie już nie przejdzie.'),
    100: Q('A', 'Od czego zacząć, dodając final do istniejącego kodu?', ['Od pól, które nigdy się nie zmieniają', 'Od wszystkich klas', 'Od wszystkich metod', 'Od parametrów w testach'], 'Zysk duży, ryzyko żadne: jeśli się skompiluje, obietnica była prawdziwa. Zamknięcie klasy albo metody może zepsuć czyjąś podklasę.'),
  },
  grafiki: [
    { plik: 'q-strzalka', pytania: [46, 47, 48, 52, 95], svg: ['warstwy', { title: 'final int[] tab: co przejdzie, a co nie',
      alt: 'Zmiana elementu tablicy i odczyt są dozwolone, a przypisanie nowej tablicy lub null do zmiennej final daje błąd kompilacji.',
      rows: [{ name: 'tab[0] = 99', desc: 'zmiana w środku tablicy', tag: 'wolno', tone: 'ok' }, { name: 'lista.add("b")', desc: 'zmiana w środku listy', tag: 'wolno', tone: 'ok' }, { name: 'tab = inna', desc: 'zmienna miałaby wskazać co innego', tag: 'błąd', tone: 'no' }, { name: 'tab = null', desc: 'to też jest przypisanie', tag: 'błąd', tone: 'no' }], note: 'Szukaj znaku = zaraz po nazwie zmiennej. Tylko tego pilnuje final.' }] },
    { plik: 'q-obca-tablica', pytania: [50, 81], svg: ['pamiec', { title: 'Bez clone(): jedna tablica, dwóch właścicieli',
      alt: 'Zmienna t i pole punkty w obiekcie Mapa wskazują tę samą tablicę, dlatego zmiana przez t jest widoczna w obiekcie.',
      vars: [{ name: 'm', to: 0, row: 0 }, { name: 't', to: 1, row: 1 }], objects: [{ name: 'Mapa', lines: ['final punkty'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'int[]', lines: ['{ 999, 2 }'], col: 1, row: 0.5, tone: 'no' }], note: 'punkty.clone() dałoby obiektowi własną tablicę z liczbą 1.' }] },
    { plik: 'q-petla', pytania: [38, 39, 40, 99], svg: ['warstwy', { title: 'Która zmienna z pętli nadaje się do lambdy',
      alt: 'Licznik i jest jedną zmienną zmienianą w pętli, więc się nie nadaje. Zmienna z wnętrza pętli i zmienna for-each powstają od nowa w każdym obrocie, więc się nadają.',
      rows: [{ name: 'int i (licznik)', desc: 'jedna zmienna, i++ ją zmienia', tag: 'błąd', tone: 'no' }, { name: 'int idx = i', desc: 'nowa w każdym obrocie', tag: 'działa', tone: 'ok' }, { name: 'for (String s : l)', desc: 'nowa przy każdym elemencie', tag: 'działa', tone: 'ok' }], note: 'Lambda zapamiętuje liczbę, więc zmienna nie może się potem zmieniać.' }] },
    { plik: 'q-lambda-kopia', pytania: [36, 37, 42, 43], svg: ['warstwy', { title: 'Skąd lambda bierze wartość',
      alt: 'Zmienną lokalną lambda kopiuje, więc nie wolno jej zmieniać. Do pola obiektu sięga przez strzałkę, więc widzi aktualną wartość i może ją zmienić.',
      rows: [{ name: 'zmienna lokalna', desc: 'kopia z chwili utworzenia lambdy', tag: 'bez zmian', tone: 'host' }, { name: 'parametr metody', desc: 'też kopia, te same zasady', tag: 'bez zmian', tone: 'host' }, { name: 'pole obiektu', desc: 'strzałka do obiektu, wartość aktualna', tag: 'można zmieniać', tone: 'ok' }], note: 'Metoda może się już skończyć, a lambda nadal działa.' }] },
    { plik: 'q-run', pytania: [18, 56], svg: ['przeplyw', { title: 'new Child().run(): final nie wyłącza polimorfizmu',
      alt: 'Metoda run z klasy Parent jest final i działa bez zmian, ale wywołane w niej pokaz wybiera wersję z klasy Child.',
      steps: [{ code: 'run()', lines: ['na obiekcie', 'Child'], tone: 'host' }, { code: 'Parent.run()', lines: ['final: jedyna', 'wersja'], tone: 'net' }, { code: 'pokaz()', lines: ['nie final: decyduje', 'typ obiektu'], tone: 'net' }, { code: 'Child.pokaz()', lines: ['wypisuje', 'Child'], tone: 'ok' }], note: 'Szkielet jest stały, a krok w środku podklasa może zmienić.' }] },
    { plik: 'q-konstruktory', pytania: [11, 12, 14], svg: ['warstwy', { title: 'final int port: każda droga musi dać wartość',
      alt: 'Konstruktor, który przypisuje port, oraz konstruktor, który woła this z portem, są poprawne. Konstruktor, który nic nie robi, nie skompiluje się.',
      rows: [{ name: 'this.port = port', desc: 'wpisuje wartość sam', tag: 'dobrze', tone: 'ok' }, { name: 'this(host, 80)', desc: 'wartość wpisze drugi konstruktor', tag: 'dobrze', tone: 'ok' }, { name: '{ }', desc: 'port bez wartości', tag: 'błąd', tone: 'no' }], note: 'Zwykłe pole dostałoby po cichu 0. Pole final nie.' }] },
    { plik: 'q-static-final', pytania: [62, 86], svg: ['pamiec', { title: 'static final jest jedno, final jest w każdym obiekcie',
      alt: 'Klasa ma jeden wspólny LIMIT, a każdy z dwóch obiektów ma własne pole id z inną wartością.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 1, row: 1 }, { name: 'klasa', to: 2, row: 2 }], objects: [{ name: 'obiekt', lines: ['final id = 1'], row: 0, tone: 'net' }, { name: 'obiekt', lines: ['final id = 2'], row: 1, tone: 'net' }, { name: 'wspólne', lines: ['static final LIMIT = 5'], row: 2, tone: 'ok' }], note: 'O liczbie kopii decyduje static, o jednym przypisaniu final.' }] },
    { plik: 'q-hierarchia', pytania: [28, 29, 77], svg: ['warstwy', { title: 'final działa od swojego miejsca w dół',
      alt: 'Klasa abstrakcyjna na górze jest otwarta, klasa final pod nią dziedziczy normalnie, ale kolejnej podklasy już mieć nie może.',
      rows: [{ name: 'AbstractConnection', desc: 'abstract: czeka na podklasy', tag: 'otwarta', tone: 'net' }, { name: 'MySQLConnection', desc: 'final: dziedziczy, ale na niej koniec', tag: 'ostatnia', tone: 'ok' }, { name: 'MySQL2', desc: 'extends MySQLConnection', tag: 'błąd', tone: 'no' }], note: 'Rodzeństwo, np. PostgreSQLConnection, może powstać bez przeszkód.' }] },
  ],
};
