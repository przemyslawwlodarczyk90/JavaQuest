// 02/09 Modyfikatory dostepu
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'Cztery poziomy, cztery zasięgi widoczności', kod: `private      : tylko ta sama klasa
(brak)       : + cały ten sam pakiet
protected    : + podklasy (NAWET z innych pakietów)
public       : + dowolne miejsce w całym programie

zasięg rośnie: private < (brak) < protected < public`, grafika: { plik: 'zasiegi', svg: ['warstwy', {
      title: 'Każdy poziom widzi to, co poprzedni, i coś jeszcze',
      alt: 'private widać tylko w klasie, bez modyfikatora także w pakiecie, protected dodatkowo w podklasach z innych pakietów, a public wszędzie.',
      rows: [{ name: 'private', desc: 'ta sama klasa', tag: 'najwęziej', tone: 'no' }, { name: '(brak słowa)', desc: 'ta sama klasa i jej pakiet', tag: 'pakiet', tone: 'host' }, { name: 'protected', desc: 'klasa, pakiet i podklasy z innych pakietów', tag: '+ podklasy', tone: 'net' }, { name: 'public', desc: 'cały program', tag: 'wszędzie', tone: 'ok' }],
      note: 'Zaczynaj od góry i schodź tylko wtedy, gdy naprawdę trzeba.' }] } },
    { naglowek: 'Pułapka: package-private NIE dziedziczy się przez inny pakiet', tekst: 'To częsty błąd w rozumowaniu: „skoro podklasa dziedziczy pola nadklasy, to dziedziczy też te package-private”. Prawda tylko wtedy, gdy podklasa jest w TYM SAMYM pakiecie co nadklasa. Jeśli podklasa jest w INNYM pakiecie, pola/metody package-private nadklasy są dla niej całkowicie niewidoczne — mimo dziedziczenia.\n\nDruga pułapka dotyczy `protected`. Podklasa z innego pakietu widzi takie pole w SOBIE (`name`, `this.name`, `super.name`) i w obiektach swojego typu, ale nie przez zmienną typu nadklasy: `Parent p = ...; p.name` w klasie `Child` z innego pakietu się nie skompiluje.', grafika: { plik: 'inny-pakiet', svg: ['warstwy', {
      title: 'Child extends Parent, ale leży w innym pakiecie',
      alt: 'Podklasa z innego pakietu widzi odziedziczone pole protected i public, a pola private i bez modyfikatora nie widzi. Pola protected nie odczyta też przez zmienną typu Parent.',
      rows: [{ name: 'name (public)', desc: 'widoczne', tag: 'tak', tone: 'ok' }, { name: 'name (protected)', desc: 'widoczne jako własne: name, super.name', tag: 'tak', tone: 'ok' }, { name: 'p.name (protected)', desc: 'przez zmienną Parent p już nie', tag: 'nie', tone: 'no' }, { name: 'name (brak słowa)', desc: 'inny pakiet, więc niewidoczne', tag: 'nie', tone: 'no' }, { name: 'name (private)', desc: 'tylko w klasie Parent', tag: 'nie', tone: 'no' }],
      note: 'W tym samym pakiecie zniknęłyby wszystkie „nie” oprócz private.' }] } },
    { naglowek: 'Brak modyfikatora zamiast jawnego private', tekst: 'Pole balance jest dostępne dla KAŻDEJ klasy w tym samym pakiecie — brak modyfikatora to NIE to samo co private.' },
  ],
  zamiany: [
    ['Od Lesson02 (enkapsulacja) używasz słowa', 'Od lekcji o enkapsulacji używasz słowa'],
    ['Metody pomocnicze wewnątrz klasy niemal zawsze są `private`.', 'Metody pomocnicze w klasie prawie zawsze są `private`.\n\nUwaga przy ćwiczeniach: jeśli zapiszesz wszystkie klasy WEWNĄTRZ `Main`, metoda `main` zobaczy nawet ich pola `private`, bo klasy zagnieżdżone i otaczająca mają do siebie pełny dostęp. Żeby zobaczyć błąd kompilacji, zapisz ćwiczoną klasę obok `Main`, a nie w środku.'],
  ],
  zadania: {
    2: { solution: `class Calculator {
    public int add(int a, int b) { validate(a); validate(b); return a + b; }
    public int subtract(int a, int b) { validate(a); validate(b); return a - b; }
    private void validate(int n) { if (n == 0) throw new IllegalArgumentException("Zero!"); }
}

public static void main(String[] args) {
    Calculator c = new Calculator();
    System.out.println(c.add(2, 3));      // 5
    System.out.println(c.subtract(7, 3)); // 4
    // c.validate(5); // błąd kompilacji: validate(int) has private access in Calculator
}` },
    3: { prompt: 'Stwórz klasę Animal z protected polem int energy. Podklasa Dog zmienia energy bezpośrednio w metodzie run(). Sprawdź w main, czy pole jest dostępne przez obiekt Animal, i wyjaśnij w komentarzu, co by się zmieniło, gdyby main leżał w innym pakiecie.', hint: 'protected obejmuje też CAŁY pakiet. Dlatego main z tego samego pakietu widzi energy, choć nie jest podklasą.', solution: `class Animal { protected int energy = 100; }
class Dog extends Animal { void run() { energy -= 10; } }

public static void main(String[] args) {
    Dog d = new Dog();
    d.run();
    System.out.println(d.energy); // 90
    Animal a = new Animal();
    a.energy = 50; // kompiluje się, bo main jest w tym samym pakiecie
    System.out.println(a.energy); // 50
    // Gdyby main leżał w innym pakiecie, obie linie z .energy dałyby błąd: energy has protected access in Animal.
    // Metoda run() w Dog działałaby nadal, nawet gdyby Dog też był w innym pakiecie niż Animal.
}` },
    4: { solution: `class InternalHelper {
    void help() { System.out.println("Pomoc wewnętrzna"); }
}

public static void main(String[] args) {
    new InternalHelper().help(); // działa: main jest w TYM SAMYM pakiecie
    // Z innego pakietu nie dałoby się nawet zaimportować klasy InternalHelper:
    // InternalHelper is not public in ...; cannot be accessed from outside package
}` },
    5: { solution: `class Employee {
    private String name, ssn;
    private double salary;
    Employee(String name, double salary, String ssn) { this.name = name; this.salary = salary; this.ssn = ssn; }
    public String getName() { return name; }
    public double getSalary() { return salary; }
    public boolean verifySSN(String input) { return ssn.equals(input); } // equals, bo == porównałby adresy napisów
}

public static void main(String[] args) {
    Employee e = new Employee("Jan", 5000, "12345");
    System.out.println(e.getName() + " " + e.getSalary());
    System.out.println(e.verifySSN("12345") + " " + e.verifySSN("999")); // true false
}` },
    7: { solution: `class Singleton {
    private static final Singleton INSTANCE = new Singleton();
    private Singleton() { System.out.println("Powstaje jedyny obiekt"); }
    public static Singleton getInstance() { return INSTANCE; }
}

public static void main(String[] args) {
    Singleton a = Singleton.getInstance();
    Singleton b = Singleton.getInstance();
    System.out.println(a == b); // true, a napis z konstruktora pojawił się raz
    // new Singleton(); // błąd kompilacji: Singleton() has private access in Singleton
}` },
    8: { solution: `class Game { protected void loadLevel() { System.out.println("Ładowanie poziomu"); } }
class RPG extends Game { public void startGame() { loadLevel(); System.out.println("Gra rozpoczęta"); } }

public static void main(String[] args) {
    new RPG().startGame();
}` },
    10: { solution: `class Message {
    private final String content, sender;
    private final long timestamp;
    Message(String content, String sender, long timestamp) {
        if (timestamp < 0) throw new IllegalArgumentException("Ujemny czas: " + timestamp);
        this.content = content; this.sender = sender; this.timestamp = timestamp;
    }
    public String getContent() { return content; }
    public String getSender() { return sender; }
    public long getTimestamp() { return timestamp; }
}

public static void main(String[] args) {
    Message m = new Message("Cześć", "Ala", System.currentTimeMillis());
    System.out.println(m.getContent() + " od " + m.getSender());
    // Dlaczego lepiej: przy polach public każdy mógłby po fakcie zmienić nadawcę albo wpisać czas -5.
    // Tutaj dane sprawdza konstruktor, a potem nikt ich już nie zmieni.
}` },
    12: { solution: `class Vehicle {
    protected int batteryLevel = 40;
    private String vin = "VIN123";
    void showVehicle() { System.out.println("Vehicle widzi: batteryLevel=" + batteryLevel + ", vin=" + vin); }
}
class Car extends Vehicle {
    void showCar() { System.out.println("Car widzi: batteryLevel=" + batteryLevel); } // vin: błąd kompilacji
}
class ElectricCar extends Car {
    void charge() { batteryLevel = 100; }
    void showElectric() { System.out.println("ElectricCar widzi: batteryLevel=" + batteryLevel); }
}

public static void main(String[] args) {
    ElectricCar ec = new ElectricCar();
    ec.showVehicle(); // vin istnieje w tym obiekcie, ale odczyta je tylko kod klasy Vehicle
    ec.showCar();
    ec.charge();
    ec.showElectric(); // 100
}` },
    13: { solution: `class Matrix {
    private final int[][] data;
    Matrix(int[][] data) { this.data = data; }
    int rows() { return data.length; }              // bez modyfikatora: dla klas z tego pakietu
    int cols() { return data[0].length; }
    int at(int r, int c) { return data[r][c]; }
    public String toString() { return java.util.Arrays.deepToString(data); }
}
class MatrixHelper {
    static Matrix multiply(Matrix a, Matrix b) {
        if (a.cols() != b.rows()) throw new IllegalArgumentException("Niezgodne rozmiary");
        int[][] out = new int[a.rows()][b.cols()];
        for (int r = 0; r < a.rows(); r++)
            for (int c = 0; c < b.cols(); c++)
                for (int k = 0; k < a.cols(); k++) out[r][c] += a.at(r, k) * b.at(k, c);
        return new Matrix(out);
    }
}

public static void main(String[] args) {
    Matrix a = new Matrix(new int[][]{ { 1, 2 }, { 3, 4 } });
    Matrix b = new Matrix(new int[][]{ { 5, 6 }, { 7, 8 } });
    System.out.println(MatrixHelper.multiply(a, b)); // [[19, 22], [43, 50]]
}` },
    15: { solution: `class Stack<T> {
    private final java.util.List<T> items = new java.util.ArrayList<>();
    public void push(T item) { items.add(item); }
    public T pop() { requireNotEmpty(); return items.remove(items.size() - 1); }
    public T peek() { requireNotEmpty(); return items.get(items.size() - 1); }
    public boolean isEmpty() { return items.isEmpty(); }
    public int size() { return items.size(); }
    private void requireNotEmpty() { if (isEmpty()) throw new java.util.NoSuchElementException("Stos jest pusty"); }
}

public static void main(String[] args) {
    Stack<Integer> s = new Stack<>();
    s.push(1); s.push(2);
    System.out.println(s.peek() + " " + s.pop() + " " + s.size()); // 2 2 1
}` },
    16: { solution: `abstract class AbstractConnection {
    private final String url;
    protected AbstractConnection(String url) { this.url = url; System.out.println("Przygotowuję " + url); }
    public String getUrl() { return url; }
}
class MySQLConnection extends AbstractConnection { MySQLConnection() { super("mysql://localhost:3306"); } }
class PostgreSQLConnection extends AbstractConnection { PostgreSQLConnection() { super("postgresql://localhost:5432"); } }

public static void main(String[] args) {
    AbstractConnection[] all = { new MySQLConnection(), new PostgreSQLConnection() };
    for (AbstractConnection c : all) System.out.println(c.getClass().getSimpleName() + " -> " + c.getUrl());
    // new AbstractConnection("x"); // błąd kompilacji już przez abstract; protected mówi dodatkowo, dla kogo jest konstruktor
}` },
    17: { hint: 'Kolumny „inny pakiet” nie da się pokazać w jednym pliku. Zapisz ją w komentarzu albo załóż dwa pakiety, np. a i b.', solution: `//               ta klasa | ten pakiet | podklasa w innym pakiecie | reszta programu
// private       |   tak   |    nie     |            nie            |      nie
// (brak)        |   tak   |    tak     |            nie            |      nie
// protected     |   tak   |    tak     |            tak            |      nie
// public        |   tak   |    tak     |            tak            |      tak
class VisibilityDemo {
    private int a = 1;
    int b = 2;
    protected int c = 3;
    public int d = 4;
    void fromSameClass() { System.out.println("ta klasa: " + a + " " + b + " " + c + " " + d); }
}
class SubDemo extends VisibilityDemo {
    void fromSubclass() { System.out.println("podklasa, ten sam pakiet: " + b + " " + c + " " + d); } // a: błąd
}
class Neighbour {
    void fromPackage(VisibilityDemo v) { System.out.println("sąsiad z pakietu: " + v.b + " " + v.c + " " + v.d); } // v.a: błąd
}

public static void main(String[] args) {
    new VisibilityDemo().fromSameClass();
    new SubDemo().fromSubclass();
    new Neighbour().fromPackage(new VisibilityDemo());
    // W innym pakiecie: podklasa zobaczyłaby c i d, a zwykła klasa tylko d.
}` },
    18: { solution: `// Trzy klasy jednego pakietu. SimpleDate zapisz jako public class w pliku SimpleDate.java.
class SimpleDate {
    private final int day, month, year;
    public SimpleDate(String iso) {
        int[] parts = DateParser.parse(iso);
        year = parts[0]; month = parts[1]; day = parts[2];
    }
    public String format() { return DateFormatter.toDisplay(day, month, year); }
}
class DateParser { // bez public: użytkownik biblioteki jej nie zobaczy
    static int[] parse(String iso) {
        String[] parts = iso.split("-");
        return new int[]{ Integer.parseInt(parts[0]), Integer.parseInt(parts[1]), Integer.parseInt(parts[2]) };
    }
}
class DateFormatter {
    static String toDisplay(int d, int m, int y) { return String.format("%02d.%02d.%d", d, m, y); }
}

public static void main(String[] args) {
    System.out.println(new SimpleDate("2024-03-15").format()); // 15.03.2024
}` },
    19: { hint: 'Do prywatnego konstruktora dosięgną tylko klasy zapisane WEWNĄTRZ Result, więc nikt z zewnątrz nie dopisze trzeciego wariantu.', solution: `abstract class Result {
    private Result() { } // dziedziczyć mogą tylko klasy z wnętrza Result

    public abstract boolean isSuccess();
    public String getValue() { throw new IllegalStateException("To jest porażka"); }
    public String getError() { throw new IllegalStateException("To jest sukces"); }

    public static Result success(String value) { return new Success(value); }
    public static Result failure(String error) { return new Failure(error); }

    private static class Success extends Result {
        private final String value;
        Success(String value) { this.value = value; }
        public boolean isSuccess() { return true; }
        public String getValue() { return value; }
    }
    private static class Failure extends Result {
        private final String error;
        Failure(String error) { this.error = error; }
        public boolean isSuccess() { return false; }
        public String getError() { return error; }
    }
}

public static void main(String[] args) {
    Result[] results = { Result.success("42"), Result.failure("Brak pliku") };
    for (Result r : results) System.out.println(r.isSuccess() ? "OK: " + r.getValue() : "Błąd: " + r.getError());
    // Od Javy 17 to samo zapiszesz wprost: sealed interface Result permits Success, Failure
}` },
    20: { solution: `class Pizza {
    private final String size, crust, cheese;
    private final String[] extraToppings;
    private Pizza(Builder b) {
        size = b.size; crust = b.crust; cheese = b.cheese; // pola prywatne Buildera też są tu widoczne
        extraToppings = b.toppings.toArray(new String[0]);
    }
    @Override public String toString() {
        return "Pizza " + size + ", ciasto " + crust + ", ser " + cheese + ", dodatki " + java.util.Arrays.toString(extraToppings);
    }
    public static class Builder {
        private String size = "M", crust = "cienkie", cheese = "mozzarella";
        private final java.util.List<String> toppings = new java.util.ArrayList<>();
        public Builder size(String s) { size = s; return this; }
        public Builder crust(String c) { crust = c; return this; }
        public Builder cheese(String c) { cheese = c; return this; }
        public Builder topping(String t) { toppings.add(t); return this; }
        public Pizza build() { return new Pizza(this); }
    }
}

public static void main(String[] args) {
    Pizza p = new Pizza.Builder().size("L").crust("grube").topping("pieczarki").topping("oliwki").build();
    System.out.println(p); // Pizza L, ciasto grube, ser mozzarella, dodatki [pieczarki, oliwki]
}` },
    21: { solution: `class SecureData {
    private final String data = "tajne";
    private final java.util.List<String> log = new java.util.ArrayList<>();
    public String getData(String requester) {
        log.add(java.time.LocalTime.now().withNano(0) + " " + requester + " odczytuje dane");
        return data;
    }
    public java.util.List<String> getLog() { return java.util.List.copyOf(log); } // kopia: nikt nie skasuje wpisów
}

public static void main(String[] args) {
    SecureData sd = new SecureData();
    for (String who : new String[]{ "wątek-1", "wątek-2", "wątek-3" }) sd.getData(who);
    for (String entry : sd.getLog()) System.out.println(entry);
    System.out.println("Wpisów: " + sd.getLog().size()); // 3
}` },
    22: { solution: `// Jeden pakiet. AuthService i AuthServiceImpl są public i mają własne pliki, dwie klasy pomocnicze nie mają modyfikatora.
interface AuthService { boolean login(String user, String pass); void logout(); boolean isLoggedIn(); }
class UserCredentials {
    final String user, pass;
    UserCredentials(String user, String pass) { this.user = user; this.pass = pass; }
}
class TokenManager {
    private String token;
    void issue(String user) { token = user + "-" + java.util.UUID.randomUUID(); }
    void revoke() { token = null; }
    boolean isActive() { return token != null; }
}
class AuthServiceImpl implements AuthService {
    private final UserCredentials known = new UserCredentials("ala", "haslo123"); // w prawdziwym systemie: skrót hasła w bazie
    private final TokenManager tokens = new TokenManager();
    public boolean login(String user, String pass) {
        boolean ok = known.user.equals(user) && known.pass.equals(pass);
        if (ok) tokens.issue(user);
        return ok;
    }
    public void logout() { tokens.revoke(); }
    public boolean isLoggedIn() { return tokens.isActive(); }
}

public static void main(String[] args) {
    AuthService auth = new AuthServiceImpl();
    System.out.println(auth.login("ala", "zle") + " " + auth.isLoggedIn());      // false false
    System.out.println(auth.login("ala", "haslo123") + " " + auth.isLoggedIn()); // true true
    auth.logout();
    System.out.println(auth.isLoggedIn()); // false
}` },
    23: { hint: 'Child.test() to NOWA metoda, bo prywatnej Parent.test() podklasa nie widzi. Wywołaj test() z metody w klasie Parent i zobacz, którą wersję wybierze.', solution: `class Parent {
    private void test() { System.out.println("parent"); }
    void callTest() { test(); }
}
class Child extends Parent {
    void test() { System.out.println("child"); } // z @Override kod by się nie skompilował
}

public static void main(String[] args) {
    Parent p = new Child();
    p.callTest();         // parent: prywatnej metody nikt nie przesłoni
    new Child().test();   // child: to druga, niezależna metoda
    // p.test();          // z klasy spoza Parent błąd kompilacji: test() has private access in Parent
}` },
    24: { prompt: 'Pokaż, że reflection może ominąć private (edukacyjnie): Klasa Secret z private String value = "sekret". Użyj java.lang.reflect.Field: field.setAccessible(true); field.get(obj). Wypisz wartość private pola przez reflection. W komentarzu wyjaśnij, dlaczego to jest niebezpieczne i co przed tym chroni (moduły Javy).', solution: `class Secret { private String value = "sekret"; }

public static void main(String[] args) throws Exception {
    Secret s = new Secret();
    java.lang.reflect.Field field = Secret.class.getDeclaredField("value");
    field.setAccessible(true);
    System.out.println(field.get(s)); // sekret
    field.set(s, "podmienione");
    System.out.println(field.get(s)); // podmienione

    // Niebezpieczne, bo omija wszystkie sprawdzenia w klasie, a zmiana nazwy pola psuje kod dopiero po uruchomieniu.
    // Chronią moduły: pakietu, którego moduł nie otwiera (opens), refleksja z zewnątrz nie ruszy. Tak chroni się sam JDK:
    try {
        String.class.getDeclaredField("value").setAccessible(true);
    } catch (java.lang.reflect.InaccessibleObjectException e) {
        System.out.println("JDK odmawia: " + e.getClass().getSimpleName());
    }
    // Security Manager, dawna odpowiedź na to pytanie, został w JDK 24 wyłączony na stałe.
}` },
    25: { solution: `class Node { int value; Node next; Node(int value) { this.value = value; } }
class LinkedList {
    private Node head;
    public void add(int v) {
        Node n = new Node(v);
        if (head == null) { head = n; return; }
        Node cur = head;
        while (cur.next != null) cur = cur.next; // wprost po polu, bez gettera
        cur.next = n;
    }
    public boolean remove(int v) {
        if (head == null) return false;
        if (head.value == v) { head = head.next; return true; }
        for (Node cur = head; cur.next != null; cur = cur.next)
            if (cur.next.value == v) { cur.next = cur.next.next; return true; }
        return false;
    }
    public int[] toArray() {
        int size = 0;
        for (Node cur = head; cur != null; cur = cur.next) size++;
        int[] out = new int[size];
        int i = 0;
        for (Node cur = head; cur != null; cur = cur.next) out[i++] = cur.value;
        return out;
    }
}

public static void main(String[] args) {
    LinkedList list = new LinkedList();
    list.add(1); list.add(2); list.add(3);
    System.out.println(list.remove(2) + " " + list.remove(9)); // true false
    System.out.println(java.util.Arrays.toString(list.toArray())); // [1, 3]
}` },
    26: { solution: `final class ImmutableUser { // final: nikt nie dopisze podklasy, która by się zmieniała
    private final String username;
    private final String email;
    private final int age;
    ImmutableUser(String username, String email, int age) { this.username = username; this.email = email; this.age = age; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public int getAge() { return age; }
    public ImmutableUser withEmail(String newEmail) { return new ImmutableUser(username, newEmail, age); }
}

public static void main(String[] args) {
    ImmutableUser u1 = new ImmutableUser("ala", "ala@old.pl", 25);
    ImmutableUser u2 = u1.withEmail("ala@new.pl");
    System.out.println(u1.getEmail() + " -> " + u2.getEmail()); // ala@old.pl -> ala@new.pl
    System.out.println(u1 == u2); // false
    // u1.email = "x"; // błąd kompilacji: pole jest private, a do tego final
}` },
    27: { prompt: 'Wzorzec Decorator z modyfikatorami dostępu: public interface TextService (process(String)), abstract class AbstractDecorator implements TextService (bez modyfikatora, z konstruktorem protected), klasy TrimDecorator i UpperDecorator extends AbstractDecorator. Konstruktory dekoratorów są package-private, a z zewnątrz tworzy się je przez public class TextServices z metodami static trim(...) i upper(...).', hint: 'Klasa na najwyższym poziomie nie może być protected, ale jej konstruktor już tak. Metody static w TextServices są jedyną drogą dla kodu spoza pakietu.', solution: `interface TextService { String process(String text); } // public, własny plik
abstract class AbstractDecorator implements TextService {
    protected final TextService wrapped;
    protected AbstractDecorator(TextService wrapped) { this.wrapped = wrapped; }
}
class TrimDecorator extends AbstractDecorator {
    TrimDecorator(TextService w) { super(w); }
    public String process(String text) { return wrapped.process(text).trim(); }
}
class UpperDecorator extends AbstractDecorator {
    UpperDecorator(TextService w) { super(w); }
    public String process(String text) { return wrapped.process(text).toUpperCase(); }
}
class TextServices { // public, własny plik: jedyne wejście z zewnątrz
    private TextServices() { }
    public static TextService plain() { return text -> text; }
    public static TextService trim(TextService s) { return new TrimDecorator(s); }
    public static TextService upper(TextService s) { return new UpperDecorator(s); }
}

public static void main(String[] args) {
    TextService s = TextServices.upper(TextServices.trim(TextServices.plain()));
    System.out.println("[" + s.process("  hi  ") + "]"); // [HI]
}` },
    28: { solution: `// SecurityContext, SecurityFactory i SecureService są public (własne pliki), JwtSecurityContext nie ma modyfikatora.
interface SecurityContext { String getRole(); boolean hasPermission(String permission); }
class JwtSecurityContext implements SecurityContext {
    private final String role;
    JwtSecurityContext(String role) { this.role = role; }
    public String getRole() { return role; }
    public boolean hasPermission(String permission) {
        return switch (role) {
            case "ADMIN" -> true;
            case "USER" -> permission.equals("READ");
            default -> false;
        };
    }
}
class SecurityFactory { public static SecurityContext create(String role) { return new JwtSecurityContext(role); } }
class SecureService {
    public String deleteUser(SecurityContext ctx) {
        if (!ctx.hasPermission("DELETE")) return ctx.getRole() + ": odmowa";
        return ctx.getRole() + ": usunięto";
    }
}

public static void main(String[] args) {
    SecureService service = new SecureService();
    for (String role : new String[]{ "ADMIN", "USER" }) System.out.println(service.deleteUser(SecurityFactory.create(role)));
    // ADMIN: usunięto, USER: odmowa. O dostępie decyduje sprawdzenie w kodzie, a nie słowo private.
}` },
    29: { solution: `class StatsOuter {
    private final double[] data;
    private StatsOuter(double[] data) { this.data = data.clone(); } // kopia: późniejsze zmiany tablicy nas nie dotyczą
    private double calcAverage() { double sum = 0; for (double d : data) sum += d; return sum / data.length; }
    private double calcMax() { double max = data[0]; for (double d : data) max = Math.max(max, d); return max; }
    private double calcDeviation() {
        double avg = calcAverage(), sum = 0;
        for (double d : data) sum += (d - avg) * (d - avg);
        return Math.sqrt(sum / data.length);
    }
    public static class Module { // jedyne, co widać z zewnątrz
        private final StatsOuter outer;
        public Module(double... data) { outer = new StatsOuter(data); }
        public double average() { return outer.calcAverage(); }
        public double max() { return outer.calcMax(); }
        public double deviation() { return outer.calcDeviation(); }
    }
}

public static void main(String[] args) {
    StatsOuter.Module stats = new StatsOuter.Module(2, 4, 4, 4, 5, 5, 7, 9);
    System.out.println(stats.average() + " " + stats.max() + " " + stats.deviation()); // 5.0 9.0 2.0
}` },
    30: { prompt: 'Pokaż zasady SOLID przez dobór modyfikatorów: S - klasa ma jedno zadanie. O - otwarta na rozszerzenie (protected/abstract), zamknięta na zmianę (final/private). L - podklasa nie zawęża widoczności i dotrzymuje umowy nadklasy. I - małe interfejsy zamiast jednego dużego. D - zależności przez interfejsy, nie klasy. Zaimplementuj mały system powiadomień, który pokazuje wszystkie 5 zasad.', solution: `interface Notifier { void notify(String msg); }           // I: dwa małe interfejsy
interface Archive { java.util.List<String> history(); }  //    zamiast jednego dużego

abstract class AbstractNotifier implements Notifier {
    public final void notify(String msg) { deliver(format(msg)); } // O: szkielet zamknięty (final)...
    protected String format(String msg) { return msg; }             //    ...a kroki otwarte dla podklas
    protected abstract void deliver(String text);
}
class EmailNotifier extends AbstractNotifier implements Archive {   // S: zajmuje się tylko e-mailem
    private final java.util.List<String> sent = new java.util.ArrayList<>();
    @Override protected String format(String msg) { return "Dzień dobry! " + msg; } // L: nadal protected, węziej nie wolno
    @Override protected void deliver(String text) { sent.add(text); System.out.println("E-mail: " + text); }
    public java.util.List<String> history() { return java.util.List.copyOf(sent); }
}
class SmsNotifier extends AbstractNotifier {                        // nie musi udawać, że ma archiwum
    @Override protected void deliver(String text) { System.out.println("SMS: " + text); }
}
class NotificationService {                                         // D: zna interfejs, nie klasy
    private final Notifier[] notifiers;
    NotificationService(Notifier... notifiers) { this.notifiers = notifiers.clone(); }
    public void send(String msg) { for (Notifier n : notifiers) n.notify(msg); }
}

public static void main(String[] args) {
    EmailNotifier email = new EmailNotifier();
    new NotificationService(email, new SmsNotifier()).send("Paczka w drodze");
    System.out.println("W archiwum: " + email.history().size()); // 1
}` },
  },
  quiz: {
    1: Q('D', 'Ile poziomów dostępu ma Java?', ['Dwa', 'Trzy', 'Pięć', 'Cztery'], 'Słowa są trzy: private, protected i public. Czwarty poziom to brak słowa, dlatego łatwo go przeoczyć.'),
    2: Q('D', 'Przy którym zapisie pole zobaczy najmniej osób?', ['public int x;', 'protected int x;', 'int x;', 'private int x;'], 'Tylko kod tej jednej klasy. C wygląda niewinnie, a otwiera pole na cały pakiet.'),
    3: Q('A', 'Przy którym zapisie metodę wywoła każda klasa w programie?', ['public void f()', 'protected void f()', 'void f()', 'private void f()'], 'Sama klasa też musi być public, inaczej obcy pakiet w ogóle do metody nie dojdzie.'),
    4: Q('C', 'Pole zapisano jako int wiek; bez żadnego słowa. Kto je widzi?', ['Tylko ta klasa', 'Cały program', 'Klasy z tego samego pakietu', 'Klasa i jej podklasy, gdziekolwiek są'], 'Ten poziom nazywa się package-private. Słowo default istnieje, ale w switch i interfejsach, przed polem go nie napiszesz.'),
    5: Q('C', 'Klasa Osoba ma private int wiek. Czy metoda jestStarszaOd(Osoba inna) może odczytać inna.wiek?', ['Nie, to cudzy obiekt', 'Tylko przez getter', 'Tak, bo to ta sama klasa', 'Tylko gdy metoda jest static'], 'private pilnuje klasy, a nie obiektu. Dzięki temu equals() i compareTo() mogą zaglądać do drugiego obiektu.'),
    6: Q('C', 'Co wypisze:', ['0', '-50', '100', 'Błąd kompilacji'], 'Metoda wplac() jest w tej samej klasie, więc zmienia prywatne saldo. Ujemną wpłatę odrzuciła, a pominąć jej się nie da.', M('class Portfel {\n    private int saldo;\n    void wplac(int ile) { if (ile > 0) saldo += ile; }\n    int getSaldo() { return saldo; }\n}', 'Portfel p = new Portfel();\np.wplac(100);\np.wplac(-50);\nSystem.out.println(p.getSaldo());')),
    7: Q('A', 'Metoda void pomoc() nie ma modyfikatora. Czy wywoła ją klasa z innego pakietu?', ['Nie', 'Tak', 'Tak, po imporcie', 'Tak, jeśli jest podklasą'], 'Import skraca tylko nazwę, praw nie daje. Bycie podklasą też nie pomoże: do tego służy protected.'),
    8: Q('A', 'Klasy Silnik i Auto są w jednym pakiecie. Silnik ma metodę void start(). Czy Auto ją wywoła?', ['Tak', 'Nie, brakuje public', 'Tylko przez dziedziczenie', 'Tylko gdy są w jednym pliku'], 'Ten sam pakiet wystarczy, pliki mogą być różne. Reszta programu o start() się nie dowie.'),
    9: Q('A', 'Czym protected różni się od braku modyfikatora?', ['Widzą go też podklasy z innych pakietów', 'Nie widzi go własny pakiet', 'Widzą go tylko podklasy', 'Niczym'], 'protected to pakiet plus podklasy. Wiele osób pamięta same podklasy i dziwi się, że sąsiad z pakietu też może zmienić pole.'),
    10: Q('A', 'Która kolejność idzie od najwęższego dostępu?', ['private, brak, protected, public', 'private, protected, brak, public', 'protected, private, brak, public', 'brak, private, protected, public'], 'Zwykle mylą się dwa środkowe. Słowo protected brzmi groźnie, a wpuszcza więcej osób niż brak słowa.'),
    11: Q('C', 'Klasa Sklep ma public static final String WERSJA. Jak odczytać ją z innej klasy?', ['WERSJA', 'new WERSJA()', 'Sklep.WERSJA', 'Sklep.getWERSJA()'], 'public mówi, że wolno, a static, że wystarczy nazwa klasy. Stała może być publiczna, bo nikt jej nie zmieni.'),
    12: Q('D', 'Metoda public zamow() woła private sprawdzAdres(). Czy to poprawne?', ['Nie, publiczna nie widzi prywatnej', 'Tak, ale sprawdzAdres() stanie się publiczna', 'Tylko gdy obie są static', 'Tak, to częsty układ'], 'Na zewnątrz jeden przycisk, w środku kilka trybików. Kto woła zamow(), nie musi o nich wiedzieć.'),
    13: Q('C', 'Klasa Sejf ma private String kod. Co powie kompilator na sejf.kod w innej klasie?', ['Nic, zadziała', 'Zwróci null', 'kod has private access in Sejf', 'Zgłosi to dopiero po uruchomieniu'], 'Ten komunikat wskazuje klasę, więc od razu wiesz, gdzie szukać metody dostępu.'),
    14: Q('D', 'Pole jest protected. Sąsiednia klasa z tego samego pakietu nie jest podklasą. Czy je zobaczy?', ['Nie, musi dziedziczyć', 'Tylko odczyta', 'Tylko przez super', 'Tak'], 'W obrębie pakietu protected i brak słowa działają tak samo. Jeśli chcesz to zablokować, zostaje private.'),
    15: Q('C', 'Od jakiego modyfikatora zacząć przy nowym polu?', ['public', 'protected', 'private', 'brak'], 'Poszerzyć możesz zawsze i nikomu to nie zaszkodzi. Wyjątkiem są stałe static final, które bywają publiczne.'),
    16: Q('B', 'Parent jest w pakiecie a, Child extends Parent w pakiecie b. Pole imie jest protected. Czy metoda w Child może napisać imie = "Ola";?', ['Nie, inny pakiet', 'Tak', 'Tylko przez getter', 'Tylko gdy Child jest public'], 'Po to jest protected. Child zmienia pole we własnym obiekcie, więc pakiet nie przeszkadza.'),
    17: Q('C', 'Jak wyżej, ale pole imie nie ma modyfikatora. Czy Child z innego pakietu je zobaczy?', ['Tak, dziedziczy je', 'Tak, przez super.imie', 'Nie', 'Tylko odczyta'], 'Pole jest w obiekcie, ale kod Child nie ma do niego prawa. extends nie zastępuje modyfikatora.'),
    18: Q('B', 'Pole nie ma modyfikatora, a Parent i Child są w jednym pakiecie. Czy Child je zobaczy?', ['Nie, trzeba protected', 'Tak, bo to ten sam pakiet', 'Tylko przez getter', 'Tylko w konstruktorze'], 'Kłopot zaczyna się, gdy ktoś przeniesie Child do innego pakietu: ten sam kod nagle przestaje się kompilować.'),
    19: Q('B', 'W nadklasie jest protected void hej(). Co wolno podklasie przy przesłanianiu?', ['private void hej()', 'public void hej()', 'void hej()', 'Tylko dokładnie protected'], 'Wolno zostawić albo poszerzyć. A i C zabierałyby dostęp komuś, kto go miał.'),
    20: Q('D', 'Nadklasa ma protected void hej(). Co zrobi super.hej() w podklasie?', ['Kod się nie skompiluje', 'Zmieni hej() na public', 'Wywoła wersję z podklasy', 'Wywoła wersję z nadklasy'], 'Działa także z innego pakietu. Przydaje się, gdy chcesz coś dodać do starego zachowania, a nie je zastąpić.'),
    21: Q('C', 'Konstruktor nadklasy jest protected. Kto wywoła go przez super(...)?', ['Nikt', 'Tylko klasy z tego pakietu', 'Każda podklasa', 'Tylko metoda main'], 'Także z obcego pakietu. Zwykłe new z obcego pakietu już nie przejdzie, nawet w podklasie.'),
    22: Q('B', 'Biblioteka ma klasę Gra, po której dziedziczą obcy autorzy. Metodę wczytajPoziom() mają wołać tylko oni. Jaki modyfikator?', ['private', 'protected', 'public', 'brak'], 'Przy private i braku słowa nie dosięgliby jej, bo są w innym pakiecie. public pokazałoby ją także zwykłym użytkownikom biblioteki.'),
    23: Q('D', 'Pole imie jest protected w klasie z pakietu a. Kod main z pakietu b ma obiekt podklasy: Child c. Czy c.imie zadziała?', ['Tak, bo c jest podklasą', 'Tak, bo pole jest odziedziczone', 'Tylko odczyt', 'Nie, main nie jest podklasą'], 'Liczy się, kto pyta, a nie o kogo. Metoda w Child pole zobaczy, main z obcego pakietu nie.'),
    24: Q('D', 'Vehicle ma protected bateria i private vin. Co widzi kod w ElectricCar extends Car extends Vehicle?', ['Oba pola', 'Tylko vin', 'Żadnego', 'Tylko bateria'], 'protected przechodzi przez wszystkie piętra, a private zatrzymuje się na klasie, w której stoi.'),
    25: Q('D', 'vin jest private w Vehicle. Czy obiekt klasy Car ma w pamięci to pole?', ['Nie, private nie przechodzi', 'Tylko gdy Car ma getter', 'Tak, i kod Car może je zmienić', 'Tak, ale kod Car go nie widzi'], 'Dlatego getVin() z klasy Vehicle działa też dla samochodu. Zabrakło prawa do wglądu, a nie danych.'),
    26: Q('C', 'Wszyscy mają odczytać punkty, a zmieniać tylko klasa. Co wybrać?', ['public int punkty', 'private int punkty i publiczny setter', 'private int punkty i publiczny getter', 'protected int punkty'], 'Getter daje wgląd, brak settera zamyka zapis. Przy protected zmieniać mogłyby też podklasy i cały pakiet.'),
    27: Q('C', 'Podklasa przesłania protected hej() i znów pisze protected. Czy to poprawne?', ['Nie, musi być public', 'Nie, musi być private', 'Tak', 'Tak, ale tylko w tym samym pakiecie'], 'Zakaz dotyczy zawężania. Zostawienie tego samego poziomu to najczęstszy wybór.'),
    28: Q('D', 'Interfejs ma void drukuj(). Jaki modyfikator musi mieć ta metoda w klasie?', ['Dowolny', 'protected', 'Żaden', 'public'], 'W interfejsie public jest dopisane po cichu. Bez niego w klasie dostęp byłby węższy, a tego nie wolno.'),
    29: Q('D', 'Dlaczego protected bywa trudniejsze niż pozostałe modyfikatory?', ['Bo działa tylko z interfejsami', 'Bo zmienia się po kompilacji', 'Bo wymaga adnotacji', 'Bo łączy dwie reguły: pakiet i dziedziczenie'], 'Do tego z obcego pakietu podklasa sięga tylko do siebie i swoich potomków, a nie do dowolnego obiektu nadklasy.'),
    30: Q('D', 'Klasa stoi samodzielnie w pliku, nie w innej klasie. Jaki może mieć dostęp?', ['Każdy z czterech', 'private albo public', 'protected albo public', 'public albo brak słowa'], 'Nie ma klasy, która by ją otaczała, więc private i protected nic by nie znaczyły.'),
    31: Q('A', 'Co powie kompilator na private class Kot { } zapisane na najwyższym poziomie pliku?', ['modifier private not allowed here', 'Nic, klasa będzie ukryta', 'Kot has private access', 'Nic, słowo zostanie pominięte'], 'Prywatnie dla kogo? Nie ma nikogo na zewnątrz. Jeśli klasa ma być schowana, zostaw ją bez słowa albo wstaw do innej klasy.'),
    32: Q('A', 'Ile klas public na najwyższym poziomie może mieć jeden plik .java?', ['Najwyżej jedną', 'Dokładnie dwie', 'Dowolnie wiele', 'Żadnej'], 'Może też nie mieć żadnej. Klas bez modyfikatora wolno dopisać, ile chcesz, choć zwykle wygodniej trzymać je osobno.'),
    33: Q('C', 'Plik nazywa się Portfel.java, a w środku jest public class Wallet. Co się stanie?', ['Zadziała', 'Plik zmieni nazwę', 'Kod się nie skompiluje', 'Poleci wyjątek po uruchomieniu'], 'Klasa publiczna musi mieć nazwę pliku, także co do wielkości liter. Komunikat: class Wallet is public, should be declared in a file named Wallet.java.'),
    34: Q('B', 'W pliku Sklep.java jest public class Sklep i zwykła class Koszyk. Czy to poprawne?', ['Nie, jedna klasa na plik', 'Tak', 'Tylko gdy Koszyk też jest public', 'Tylko gdy Koszyk jest pusty'], 'Kompilator zrobi z tego dwa pliki: Sklep.class i Koszyk.class. Koszyk zobaczy tylko ten pakiet.'),
    35: Q('B', 'Klasa Builder jest zapisana wewnątrz klasy Pizza. Jakie modyfikatory może mieć?', ['Tylko public', 'Wszystkie cztery poziomy', 'Tylko private', 'Żadnych'], 'W środku klasy jest jak pole albo metoda, więc rządzą nią te same reguły.'),
    36: Q('D', 'Obce pakiety mają pisać new Pizza.Builder(). Co musi być public?', ['Tylko Pizza', 'Tylko Builder', 'Tylko metoda build()', 'Pizza, Builder i jego konstruktor'], 'To łańcuch drzwi i każde muszą być otwarte. Konstruktor, którego nie napiszesz, dostaje dostęp taki jak klasa, więc przy public class Builder jest publiczny.'),
    37: Q('D', 'W klasie Result jest private static class Success. Kto napisze new Result.Success()?', ['Każdy', 'Każdy z pakietu', 'Tylko podklasy Result', 'Tylko kod wewnątrz Result'], 'Na zewnątrz dostaje się ją przez metodę, np. Result.success("ok"), w zmiennej typu Result.'),
    38: Q('A', 'Publiczna metoda zwraca typ Node, który nie ma modyfikatora. Co z tym zrobi obcy pakiet?', ['Dostanie obiekt, ale nie zapisze typu Node', 'Wszystko, metoda jest public', 'Nic, metoda będzie niewidoczna', 'Zmieni Node na public'], 'Node n = lista.pierwszy(); się nie skompiluje. Zwracaj typ publiczny, najlepiej interfejs.'),
    39: Q('A', 'Jeden plik ma klasę Sklep (public), Koszyk i Rabat (bez słowa). Ile plików .class powstanie?', ['Trzy', 'Jeden', 'Dwa', 'Zależy od metody main'], 'Każda klasa dostaje własny plik. Po kompilacji nie widać już, że były zapisane razem.'),
    40: Q('A', 'Dlaczego DateParser w bibliotece dat nie jest public?', ['Żeby móc go zmienić bez psucia cudzego kodu', 'Żeby działał szybciej', 'Bo ma metody static', 'Bo klasa pomocnicza nie może być public'], 'Skoro nikt z zewnątrz go nie używa, możesz go jutro usunąć. Publicznej klasy tak łatwo się nie pozbędziesz.'),
    41: Q('A', 'Czy interfejs na najwyższym poziomie może nie mieć słowa public?', ['Tak, widzi go wtedy tylko pakiet', 'Nie, interfejs jest zawsze public', 'Tak, ale nie można go implementować', 'Nie, musi być protected'], 'Same metody w środku nadal są publiczne. To dwie osobne sprawy: dostęp do typu i do jego metod.'),
    42: Q('C', 'Gdzie słowo private jest dozwolone?', ['Przed zmienną w metodzie', 'Przed parametrem metody', 'Przed polem klasy', 'Przed klasą na najwyższym poziomie'], 'private dotyczy tego, co leży bezpośrednio w klasie: pól, metod, konstruktorów i klas w środku.'),
    43: Q('B', 'Klasa jest public, a jej konstruktor private. Czy to poprawne?', ['Nie, muszą być takie same', 'Tak', 'Tak, ale klasa będzie bezużyteczna', 'Nie, konstruktor jest zawsze public'], 'Klasy można używać, tylko nie wolno samemu tworzyć obiektów. Tak jest z Math: same metody static.'),
    44: Q('B', 'Pizza ma prywatny konstruktor. Skąd obca klasa weźmie obiekt Pizza?', ['Z new Pizza()', 'Z metody static albo Buildera w klasie Pizza', 'Znikąd', 'Z podklasy w innym pliku'], 'Kod wewnątrz Pizza widzi swój konstruktor i oddaje gotowy obiekt. Po drodze może sprawdzić dane.'),
    45: Q('D', 'Która strategia daje najmniej kłopotów?', ['Wszystko public, potem się zawęzi', 'Wszystko protected', 'Bez słów, będzie krócej', 'Najpierw private, szerzej dopiero z powodu'], 'Zawężenie psuje cudzy kod, poszerzenie nie. Pytanie „kto tego naprawdę potrzebuje?” zwykle kończy się na private.'),
    46: Q('C', 'Co zyskujesz, gdy pole wiek jest private, a zmienia je setWiek()?', ['Pole zajmuje mniej pamięci', 'Nie trzeba konstruktora', 'Jedno miejsce, które odrzuci -5', 'Pole staje się final'], 'Przy polu publicznym sprawdzenie trzeba by powtórzyć w każdym miejscu programu i wystarczy raz zapomnieć.'),
    47: Q('C', 'Wiadomość ma public long czas. Kto może wpisać czas = -1?', ['Tylko klasa Wiadomosc', 'Nikt, long jest dodatni', 'Każdy kod, który ma ten obiekt', 'Tylko podklasy'], 'A gdy tak się stanie, trudno znaleźć winnego. Przy setterze wystarczy jeden punkt zatrzymania w debuggerze.'),
    48: Q('C', 'Jak sprawić, by obiekt po utworzeniu się nie zmieniał?', ['Pola public final i settery', 'Pola private i settery', 'Pola private final i same gettery', 'Pola static'], 'Wartości wchodzą raz, przez konstruktor. Uwaga na pola z listą: jej zawartość final nie chroni.'),
    49: Q('C', 'Co wypisze:', ['b b', 'b a', 'a b', 'Błąd kompilacji'], 'zEmailem() nie zmienia starego obiektu, tylko tworzy drugi. Tak samo działa String: toUpperCase() oddaje nowy napis.', M('final class User {\n    private final String email;\n    User(String e) { email = e; }\n    String getEmail() { return email; }\n    User zEmailem(String e) { return new User(e); }\n}', 'User u1 = new User("a");\nUser u2 = u1.zEmailem("b");\nSystem.out.println(u1.getEmail() + " " + u2.getEmail());')),
    50: Q('D', 'process() woła po kolei trim(), normalize() i encode(). Dlaczego te trzy są private?', ['Bo zwracają String', 'Bo są krótkie', 'Bo publiczna może być tylko jedna', 'Bo ktoś mógłby wywołać je osobno, w złej kolejności'], 'Na zewnątrz zostaje jedno działanie, które zawsze przechodzi całość. Trzy trybiki możesz potem dowolnie przerobić.'),
    51: Q('A', 'Jak mają się do siebie enkapsulacja i modyfikatory dostępu?', ['To cel i narzędzie', 'To dwie nazwy tego samego', 'Wykluczają się', 'Nie mają związku'], 'Cel: klasa sama pilnuje swoich danych. Samo dopisanie private i settera do każdego pola bez sprawdzania celu nie spełnia.'),
    52: Q('A', 'Stos ma push(), pop() i prywatną listę. Zamieniasz listę na tablicę. Co z kodem, który używa stosu?', ['Działa dalej bez zmian', 'Trzeba go poprawić', 'Trzeba dodać import', 'Poleci wyjątek'], 'Nikt o liście nie wiedział. Gdyby była public, ktoś na pewno wołałby items.get(0) z pominięciem stosu.'),
    53: Q('A', 'Klasa ma 12 metod publicznych. Czy to za dużo?', ['Zależy, czy każda jest potrzebna z zewnątrz', 'Tak, limit to 10', 'Nie, im więcej, tym lepiej', 'Tak, publiczna powinna być jedna'], 'Liczba nie rozstrzyga: String ma ich kilkadziesiąt. Pytaj o każdą: czy obiecuję ją innym na lata?'),
    54: Q('B', 'StatsOuter ma prywatne obliczenia, a w środku public static class Module z metodą average(). Dlaczego Module może wołać prywatne metody StatsOuter?', ['Bo jest public', 'Bo leży wewnątrz tej klasy', 'Bo jest static', 'Bo dziedziczy po StatsOuter'], 'Klasa w środku i klasa na zewnątrz widzą nawzajem swoje private. Świat zewnętrzny widzi tylko Module.'),
    55: Q('B', 'Czy private ochroni pole przed refleksją?', ['Tak, zawsze', 'Nie, setAccessible(true) może je otworzyć', 'Tak, jeśli jest też final', 'Nie, ale tylko dla typu int'], 'Korzystają z tego np. Jackson i Hibernate. private to umowa między programistami, a nie sejf na hasła.'),
    56: Q('B', 'Czym grozi czytanie cudzych pól private przez refleksję?', ['Wolniejszą kompilacją', 'Kod padnie po zmianie nazwy pola, a kompilator nie ostrzeże', 'Usunięciem klasy', 'Niczym'], 'Nazwa pola jest tam zwykłym napisem w cudzysłowie. Zapisując, omijasz też wszystkie sprawdzenia z settera.'),
    57: Q('B', 'Co dziś naprawdę blokuje refleksję w cudzych klasach?', ['Słowo sealed', 'Moduł, który nie otwiera pakietu (opens)', 'Słowo final przy klasie', 'Security Manager'], 'Dlatego nie dostaniesz się do wnętrza String: poleci InaccessibleObjectException. Security Manager od JDK 24 już nie działa.'),
    58: Q('D', 'Kto pilnuje słowa private?', ['Tylko kompilator', 'Tylko edytor', 'Nikt, to komentarz', 'Kompilator i JVM'], 'Refleksja bez setAccessible(true) kończy się wyjątkiem IllegalAccessException, a wtedy kompilatora dawno już nie ma.'),
    59: Q('B', 'W programie ma być jeden obiekt Ustawienia. Jaki konstruktor?', ['public', 'private', 'protected', 'bez modyfikatora'], 'Przy każdym innym ktoś mógłby napisać new Ustawienia(). Jedyny obiekt oddaje metoda static, to wzorzec Singleton.'),
    60: Q('D', 'Co mówi czytelnikowi konstruktor protected w klasie abstrakcyjnej?', ['Klasy nie wolno używać', 'Obiekt utworzysz tylko raz', 'Konstruktor jest nieskończony', 'Jest tu dla podklas, przez super()'], 'public działałoby podobnie, bo new i tak blokuje abstract. protected mówi jednak wprost, dla kogo to jest.'),
    61: Q('A', 'Result ma prywatny konstruktor, a w środku klasy Success i Failure. Kto dopisze trzeci wariant?', ['Tylko autor klasy Result', 'Każdy przez extends Result', 'Każdy z tego pakietu', 'Nikt, nawet autor'], 'Obca podklasa nie wywoła super(). Od Javy 17 zapiszesz to wprost słowem sealed i dostaniesz dodatkowo pełny switch bez default.'),
    62: Q('B', 'AuthService i AuthServiceImpl są public, TokenManager nie ma modyfikatora. Co widzi obcy pakiet?', ['Wszystkie trzy', 'AuthService i AuthServiceImpl', 'Tylko AuthService', 'Tylko TokenManager'], 'TokenManager pracuje w środku i nikt nie może się od niego uzależnić. AuthServiceImpl też dałoby się schować, gdyby obiekt oddawała fabryka.'),
    63: Q('A', 'Jak bez modułów ukryć klasę pomocniczą przed użytkownikami biblioteki?', ['Dać ją do tego samego pakietu bez public', 'Nazwać ją Internal', 'Dodać komentarz', 'Oznaczyć jako final'], 'Sama nazwa nikogo nie zatrzyma. Moduły idą dalej: potrafią ukryć cały pakiet, nawet z klasami public.'),
    64: Q('A', 'LinkedList zmienia wprost pole node.next, które nie jest private. Czy to błąd projektu?', ['Raczej nie, Node to jej wewnętrzna część', 'Tak, zawsze', 'Tak, kod się nie skompiluje', 'Nie, bo pola private spowalniają'], 'Obie klasy żyją razem i nikt inny Node nie dotyka. Jeszcze czyściej: private static class Node wewnątrz listy, tak robi JDK.'),
    65: Q('D', 'Chcesz, by z obcego pakietu dało się dziedziczyć po klasie, ale nie zrobić new. Klasa nie jest abstract. Jaki konstruktor?', ['public', 'private', 'bez modyfikatora', 'protected'], 'private i brak słowa zablokowałyby też super(). W twoim własnym pakiecie new nadal zadziała, bo protected go obejmuje.'),
    66: Q('A', 'SecurityFactory.create() zwraca interfejs, a klasa JwtSecurityContext jest ukryta. Co zmienisz, przechodząc na OAuth?', ['Tylko wnętrze pakietu', 'Każde miejsce, które woła create()', 'Interfejs', 'Wszystkie importy'], 'Nikt na zewnątrz nie mógł zapisać nazwy Jwt..., więc nie ma czego poprawiać. Ukryta klasa plus fabryka to częsta para.'),
    67: Q('C', 'Dlaczego podklasa nie może zmienić public void drukuj() na private?', ['Bo private jest wolniejsze', 'Bo zabrakłoby pamięci', 'Bo Parent p = new Child(); p.drukuj() musi działać', 'Może, to dozwolone'], 'Kompilator widzi typ Parent i zgadza się na wywołanie. Obiekt nie może nagle odmówić, na tym polega zasada Liskov.'),
    68: Q('C', 'Klasa ma 20 metod public, a każdy klient używa trzech. Co poprawi sytuację?', ['Zmiana wszystkich na protected', 'Dodanie 20 getterów', 'Kilka małych interfejsów', 'Połączenie z inną klasą'], 'Każdy dostaje typ z tym, czego potrzebuje, i reszty nie widzi. Sama klasa może zostać, jaka jest.'),
    69: Q('A', 'send() w nadklasie jest public final, a format() protected. Co może podklasa?', ['Zmienić format(), ale nie send()', 'Zmienić obie', 'Zmienić send(), ale nie format()', 'Nic'], 'Podklasa dostaje wybrane miejsca do zmiany, a całość zostaje pewna. To otwarte-zamknięte w dwóch słowach.'),
    70: Q('C', 'Serwis dostaje Notifier w konstruktorze i już go nie zmienia. Jak zapisać pole?', ['public Notifier notifier', 'static Notifier notifier', 'private final Notifier notifier', 'protected EmailNotifier notifier'], 'private: to sprawa serwisu. final: nikt go nie podmieni ani nie zapomni ustawić. Interfejs: może to być e-mail albo SMS.'),
    71: Q('C', 'Czy dobre modyfikatory wystarczą, by kod był zgodny z SOLID?', ['Tak', 'Tak, jeśli wszystko jest private', 'Nie, ale pomagają pilnować granic', 'Nie, nie mają związku'], 'Klasa z samymi polami private może robić dziesięć rzeczy naraz. Podział zadań musisz wymyślić sam.'),
    72: Q('B', 'Metoda usunKonto() jest private. Czy to chroni sklep internetowy przed włamywaczem?', ['Tak, nikt jej nie wywoła', 'Nie, trzeba sprawdzać uprawnienia użytkownika', 'Tak, jeśli jest też final', 'Nie, chyba że jest static'], 'Włamywacz wysyła żądania, a nie pisze kodu w twoim projekcie. Publiczny kontroler i tak dojdzie do tej metody.'),
    73: Q('B', 'Zespół pisze wszędzie public. Co zacznie boleć najpierw?', ['Czas kompilacji', 'Każda zmiana w środku klasy psuje coś daleko', 'Brak pamięci', 'Zbyt mało klas'], 'Kto może sięgnąć do szczegółu, ten kiedyś sięgnie. Potem nikt nie wie, co wolno bezpiecznie zmienić.'),
    74: Q('C', 'Klasa ma cztery pola: public, protected, bez słowa i private. Ile widzi main z innej klasy tego samego pakietu?', ['Jedno', 'Dwa', 'Trzy', 'Cztery'], 'Odpada tylko private. Uwaga: gdy klasę zapiszesz wewnątrz Main, zobaczysz wszystkie cztery, bo to wtedy wspólne wnętrze.'),
    75: Q('D', 'Te same cztery pola. Ile widzi main z innego pakietu, który nie dziedziczy?', ['Cztery', 'Trzy', 'Dwa', 'Jedno'], 'Zostaje public. Gdyby pytała podklasa, w sobie widziałaby dwa: public i protected.'),
    76: Q('B', 'Metoda public woła w tej samej klasie metodę bez modyfikatora. Wywołuje ją obcy pakiet. Czy zadziała?', ['Nie, obcy nie ma prawa do drugiej', 'Tak', 'Tylko gdy obie są static', 'Nie, poleci wyjątek'], 'Prawo sprawdza się w miejscu, w którym stoi wywołanie. Drugą metodę woła klasa, a nie obcy.'),
    77: Q('B', 'W interfejsie jest boolean login(String u); bez modyfikatora. Jaki to dostęp?', ['Tylko pakiet', 'public', 'protected', 'private'], 'W klasie brak słowa znaczy pakiet, a w interfejsie public. Ten sam zapis, dwa znaczenia.'),
    78: Q('B', 'Chcesz zapisywać w dzienniku każdy odczyt danych. Pole jest public. Co dalej?', ['Wystarczy dopisać log do klasy', 'Trzeba ukryć pole i dać getter z logiem', 'Nie da się tego zrobić', 'Dodać final'], 'Odczyt pola nie uruchamia żadnego kodu, więc nie ma gdzie wstawić zapisu. Metoda daje takie miejsce.'),
    79: Q('A', 'Który setter coś daje w porównaniu z polem public?', ['if (s < 0) throw ...; saldo = s;', 'saldo = s;', 'saldo = saldo;', 'return saldo;'], 'B tylko przepisuje wartość, choć zostawia miejsce na przyszłe sprawdzenie. C to popularna literówka, po której nic się nie zmienia.'),
    80: Q('C', 'Klasa ma verifySSN(String s) zamiast getSSN(). Co zyskujesz?', ['Krótszy kod', 'Szybsze porównanie', 'Numer nigdy nie opuszcza obiektu', 'Numer staje się final'], 'Odpowiedź to tylko tak albo nie. Numer nie trafi przez to przypadkiem do logu ani na ekran.'),
    81: Q('D', 'Czy obiekt w polu private żyje krócej niż w polu public?', ['Tak, do końca metody', 'Tak, o połowę', 'Nie, żyje wiecznie', 'Nie, dostęp nie ma z tym związku'], 'Pamięć zwalnia się, gdy do obiektu nie prowadzi żadna droga. Modyfikator mówi tylko, komu wolno tą drogą pójść.'),
    82: Q('D', 'Czy zmiana public na private przyspieszy program?', ['Tak, wyraźnie', 'Nie, spowolni', 'Tak, ale tylko pola', 'Nie zauważysz różnicy'], 'JIT i tak wkleja proste gettery w miejsce wywołania. Modyfikator wybieraj dla czytelności, a nie dla szybkości.'),
    83: Q('B', 'Lista ma prywatną klasę Node. Co powinna zwrócić publiczna metoda pierwszy()?', ['Node', 'Wartość z węzła', 'Tablicę Node[]', 'null'], 'Kto dostałby węzeł, mógłby przestawić next i zepsuć listę. Wartość wystarcza do użytku i niczego nie zdradza.'),
    84: Q('B', 'Dlaczego autorzy JDK tak ostrożnie dodają metody public?', ['Bo jest limit', 'Bo potem trudno je usunąć', 'Bo wolniej działają', 'Bo wymagają testów, a private nie'], 'Czyjś program zacznie z nich korzystać. Klasa Date ma przestarzałe metody z 1996 roku i nadal są.'),
    85: Q('A', 'W wersji 2.0 biblioteki zmieniasz public pomoc() na private. Co z programami użytkowników?', ['Te, które jej używały, przestaną się kompilować', 'Nic', 'Dostaną ostrzeżenie', 'Same przejdą na inną metodę'], 'Łagodniej: najpierw @Deprecated i podpowiedź, co wybrać zamiast, a usunięcie kilka wersji później.'),
    86: Q('D', 'Która zmiana nikomu nie zepsuje kodu?', ['public na protected', 'protected na private', 'public na brak słowa', 'private na public'], 'Dodajesz prawo, więc wszystko, co działało, działa dalej. Odwrotnie zawsze komuś coś zabierasz.'),
    87: Q('B', 'RPG extends Game, a Game ma protected wczytaj(). Jak ją wywołać w metodzie klasy RPG?', ['Game.wczytaj()', 'wczytaj()', 'new Game().wczytaj()', 'Nie da się'], 'Odziedziczona metoda jest jak własna. super.wczytaj() pisz dopiero, gdy RPG ma swoją wersję, a chcesz starej.'),
    88: Q('A', 'Klasa ma public szukaj(String s) i private szukaj(String s, int od). Czy to poprawne?', ['Tak, to dwie różne metody', 'Nie, muszą mieć ten sam dostęp', 'Nie, nazwa się powtarza', 'Tak, ale obie będą public'], 'Częsty układ przy rekurencji: publiczna wersja jest prosta, a prywatna ma dodatkowy licznik.'),
    89: Q('B', 'Zmieniasz algorytm w prywatnej metodzie. Kiedy to jednak zepsuje kod użytkowników?', ['Zawsze', 'Gdy publiczna metoda zacznie dawać inne wyniki', 'Nigdy', 'Gdy metoda będzie dłuższa'], 'Obietnicą jest nie tylko nazwa i parametry, ale też zachowanie. Dlatego testuj metody publiczne.'),
    90: Q('C', 'Jaki dostęp ma zmienna int i zadeklarowana w metodzie?', ['private', 'Pakiet', 'Żaden, widać ją tylko w jej bloku', 'public'], 'Zapis private int i w metodzie się nie skompiluje: illegal start of expression. Innym metodom przekażesz ją parametrem.'),
    91: Q('A', 'Co wolno napisać przed parametrem metody?', ['final', 'private', 'public', 'protected'], 'Parametr widać tylko w tej metodzie, więc dostęp nie ma sensu. final oznacza, że w środku go nie zmienisz.'),
    92: Q('D', 'Przed czym nie postawisz modyfikatora dostępu?', ['Przed konstruktorem', 'Przed klasą w klasie', 'Przed metodą static', 'Przed zmienną w pętli'], 'Modyfikator mają rzeczy, które ktoś mógłby zobaczyć z innej klasy. Zmienna z pętli znika razem z nią.'),
    93: Q('A', 'Recenzujesz klasę Konto z polem public double saldo. Jaka uwaga jest najważniejsza?', ['Każdy może wpisać dowolne saldo', 'Pole powinno mieć krótszą nazwę', 'Brakuje komentarza', 'Pole powinno być static'], 'Mała klasa, która tylko niesie dane, zniosłaby to łatwiej, a najlepiej zrobić z niej record. Konto ma jednak reguły do pilnowania.'),
    94: Q('C', 'Co mówi static, a co private w zapisie private static int licznik?', ['Oba mówią o widoczności', 'Oba mówią, ile jest kopii', 'static: jedna kopia, private: widzi ją ta klasa', 'static: widzi ją każdy, private: jedna kopia'], 'To dwa niezależne przełączniki, można je łączyć dowolnie. Taki licznik dobrze zlicza utworzone obiekty.'),
    95: Q('B', 'Pole jest public final int[] wyniki. Czy ktoś z zewnątrz zmieni wynik?', ['Nie, final to blokuje', 'Tak: k.wyniki[0] = 0', 'Tak: k.wyniki = null', 'Nie, tablice są niezmienne'], 'final trzyma strzałkę na jednej tablicy, ale nie jej zawartość. O tym, kto w ogóle sięgnie do pola, decyduje modyfikator dostępu.'),
    96: Q('A', 'Co wypisze:', ['A B', 'B B', 'A A', 'Błąd kompilacji'], 'W obiekcie są dwa pola o tej samej nazwie. Metoda z Baza widzi swoje, metoda z Nowa swoje. Kod działa, ale myli, więc nie powtarzaj nazw.', M('class Baza {\n    private String x = "A";\n    String zBazy() { return x; }\n}\nclass Nowa extends Baza {\n    private String x = "B";\n    String zNowej() { return x; }\n}', 'Nowa n = new Nowa();\nSystem.out.println(n.zBazy() + " " + n.zNowej());')),
    97: Q('C', 'Co wypisze:', ['5', 'Błąd kompilacji', '1', 'null'], 'Getter oddał tę samą tablicę, a nie kopię, więc private nie pomogło. Zwróć oceny.clone(), a dla listy List.copyOf(...).', M('class Uczen {\n    private int[] oceny = { 5, 4 };\n    int[] getOceny() { return oceny; }\n}', 'Uczen u = new Uczen();\nu.getOceny()[0] = 1;\nSystem.out.println(u.getOceny()[0]);')),
    98: Q('D', 'Co wypisze:', ['dziecko', 'Błąd kompilacji', 'rodzic dziecko', 'rodzic'], 'Prywatnej metody nie da się przesłonić, bo podklasa jej nie widzi. pokaz() woła więc wersję z własnej klasy. Zmień private na protected, a wypisze „dziecko”.', M('class Rodzic {\n    private String kto() { return "rodzic"; }\n    void pokaz() { System.out.println(kto()); }\n}\nclass Dziecko extends Rodzic {\n    String kto() { return "dziecko"; }\n}', 'Rodzic r = new Dziecko();\nr.pokaz();')),
    99: Q('B', 'Piszesz dwudziestolinijkowy program na próbę. Czy modyfikatory mają znaczenie?', ['Tak, bez nich się nie skompiluje', 'Niewielkie, ale private przy polach kosztuje jedno słowo', 'Tak, bez nich będzie wolniejszy', 'Nie, w małych programach są ignorowane'], 'Zasady działają tak samo w każdym programie. Zysk rośnie, gdy klasę czyta ktoś poza tobą, choćby ty za pół roku.'),
    100: Q('D', 'Pole ma być widoczne dla klas z pakietu, ale nie dla podklas z innych pakietów. Co wybrać?', ['private', 'protected', 'public', 'brak modyfikatora'], 'protected wpuściłoby też te podklasy. Warto wtedy dopisać krótki komentarz, bo brak słowa wygląda jak zapomnienie.'),
  },
  grafiki: [
    { plik: 'q-kto-widzi', pytania: [14, 74, 75, 100], svg: ['warstwy', { title: 'Kto pyta i ile z czterech pól zobaczy',
      alt: 'Kod tej samej klasy widzi cztery pola, sąsiad z pakietu trzy, podklasa z innego pakietu dwa, a zwykła klasa z innego pakietu jedno.',
      rows: [{ name: 'ta sama klasa', desc: 'public, protected, bez słowa, private', tag: '4', tone: 'ok' }, { name: 'sąsiad z pakietu', desc: 'public, protected, bez słowa', tag: '3', tone: 'net' }, { name: 'podklasa, inny pakiet', desc: 'public, protected (we własnym obiekcie)', tag: '2', tone: 'host' }, { name: 'obca, inny pakiet', desc: 'public', tag: '1', tone: 'no' }], note: 'Liczy się miejsce, w którym stoi kod, a nie typ obiektu.' }] },
    { plik: 'q-przeslanianie', pytania: [19, 27, 67], svg: ['skala', { title: 'Przesłaniasz protected hej(): w którą stronę wolno',
      alt: 'Metodę protected wolno przesłonić jako protected albo public. private i brak modyfikatora dają błąd kompilacji.',
      parts: [{ label: 'private', sub: 'błąd', tone: 'no' }, { label: '(brak)', sub: 'błąd', tone: 'no' }, { label: 'protected', sub: 'wolno, bez zmian', tone: 'ok' }, { label: 'public', sub: 'wolno, szerzej', tone: 'ok' }], marks: [{ part: 2, at: 0.5, label: 'tak jest w nadklasie', tone: 'net' }], note: 'Szerzej wolno, węziej nigdy: nadklasa coś już obiecała.' }] },
    { plik: 'q-prywatna', pytania: [98], svg: ['warstwy', { title: 'r.pokaz(): prywatnej metody nikt nie przesłoni',
      alt: 'Metoda pokaz z klasy Rodzic woła prywatną kto z tej samej klasy, więc wersja z klasy Dziecko nie bierze udziału.',
      rows: [{ name: 'Rodzic.pokaz()', desc: 'jedyna wersja; woła kto()', tag: 'działa', tone: 'net' }, { name: 'Rodzic.kto()', desc: 'private, więc bez szukania w podklasie', tag: 'działa', tone: 'ok' }, { name: 'Dziecko.kto()', desc: 'osobna metoda, tylko nazwa ta sama', tag: 'nikt nie woła', tone: 'no' }], note: 'Wypisze „rodzic”. @Override w klasie Dziecko od razu zgłosiłby błąd.' }] },
    { plik: 'q-wyciek', pytania: [95, 97], svg: ['pamiec', { title: 'Getter oddał strzałkę do tej samej tablicy',
      alt: 'Zmienna z zewnątrz i prywatne pole oceny w obiekcie Uczen wskazują tę samą tablicę, więc zmiana z zewnątrz trafia do obiektu.',
      vars: [{ name: 'u', to: 0, row: 0 }, { name: 'z gettera', to: 1, row: 1 }], objects: [{ name: 'Uczen', lines: ['private oceny'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'int[]', lines: ['{ 1, 4 }'], col: 1, row: 0.5, tone: 'no' }], note: 'private chroni pole, a nie tablicę, na którą ono wskazuje. Oddawaj kopię.' }] },
    { plik: 'q-kopia', pytania: [49], svg: ['pamiec', { title: 'u1.zEmailem("b") tworzy drugi obiekt',
      alt: 'Zmienna u1 nadal wskazuje obiekt z adresem a, a u2 wskazuje nowy obiekt z adresem b.',
      vars: [{ name: 'u1', to: 0 }, { name: 'u2', to: 1 }], objects: [{ name: 'User', lines: ['email = "a"'], row: 0, tone: 'net' }, { name: 'User (nowy)', lines: ['email = "b"'], row: 1, tone: 'ok' }], note: 'Pierwszy obiekt się nie zmienił, bo jego pole jest final.' }] },
    { plik: 'q-setter', pytania: [6, 46, 78, 79], svg: ['przeplyw', { title: 'Każda zmiana przechodzi przez jedne drzwi',
      alt: 'Kod z zewnątrz woła metodę wplac, ta sprawdza kwotę i dopiero potem zmienia prywatne pole saldo.',
      steps: [{ code: 'p.wplac(-50)', lines: ['kod z', 'zewnątrz'], tone: 'host' }, { code: 'ile > 0 ?', lines: ['sprawdzenie', 'w metodzie'], tone: 'net' }, { code: 'odrzucone', lines: ['saldo zostaje', 'bez zmian'], tone: 'ok' }], note: 'Przy polu public środkowego kroku nie ma gdzie wstawić.' }] },
    { plik: 'q-fabryka', pytania: [44, 59], svg: ['warstwy', { title: 'Prywatny konstruktor: droga prowadzi przez klasę',
      alt: 'Kod z zewnątrz nie może użyć new, ale metoda statyczna i Builder są wewnątrz klasy, więc wywołują prywatny konstruktor i oddają obiekt.',
      rows: [{ name: 'new Pizza()', desc: 'z innej klasy: konstruktora nie widać', tag: 'błąd', tone: 'no' }, { name: 'metoda static', desc: 'jest w klasie Pizza, więc woła konstruktor', tag: 'obiekt', tone: 'ok' }, { name: 'Pizza.Builder', desc: 'też jest w środku, więc też może', tag: 'obiekt', tone: 'ok' }], note: 'Klasa sama decyduje, kiedy i ile obiektów powstanie.' }] },
  ],
};
