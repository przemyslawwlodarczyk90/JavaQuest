// 02/06 Polimorfizm
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
const Me = (metody, main) => 'public class Main {\n' + metody.split('\n').map(x => '    ' + x).join('\n') + '\n\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
module.exports = {
  teoria: [
    { naglowek: 'Jedna tablica, różne rzeczywiste typy, różne zachowanie', kod: `Shape[] shapes = { new Circle(5), new Rectangle(4,6), new Triangle(3,8) };

shapes[0].area()  ->  Circle.area()     -> Math.PI * r * r
shapes[1].area()  ->  Rectangle.area()  -> width * height
shapes[2].area()  ->  Triangle.area()   -> 0.5 * base * height

(typ zmiennej: Shape, ALE wywołana metoda zależy od RZECZYWISTEGO typu obiektu)` },
    { naglowek: 'Co dzieje się przy shape.area(), gdy shape wskazuje na Circle', grafika: { plik: 'dwa-etapy', svg: ['przeplyw', {
      title: 'shape.area() w dwóch etapach',
      alt: 'Kompilator sprawdza, czy Shape ma metodę area, a JVM w czasie działania wybiera wersję z klasy obiektu.',
      steps: [{ code: 'Shape', lines: ['kompilator:', 'czy jest area()?'], tone: 'host' }, { code: 'Circle', lines: ['JVM: jaki to', 'obiekt?'], tone: 'net' }, { code: 'Circle.area()', lines: ['wykonuje się', 'ta wersja'], tone: 'ok' }],
      note: 'Typ zmiennej mówi, co wolno wywołać. Obiekt mówi, co się stanie.' }] } },
    { naglowek: 'Polimorfizm statyczny: przeciążanie (overloading)', grafika: { plik: 'dwa-rodzaje', svg: ['warstwy', {
      title: 'Przesłanianie i przeciążanie',
      alt: 'Przesłanianie wybiera metodę w czasie działania według obiektu, a przeciążanie przy kompilacji według typów argumentów.',
      rows: [{ name: 'przesłanianie', desc: 'te same parametry, inna klasa, wybiera obiekt', tag: 'działanie', tone: 'net' }, { name: 'przeciążanie', desc: 'inne parametry, wybiera typ argumentu', tag: 'kompilacja', tone: 'host' }],
      note: 'Po angielsku: overriding i overloading.' }] } },
  ],
  zamianyKod: [['nie "generyczna" wersje', 'a nie jakąś ogólną wersję'], ['za kazdym razem WLASCIWA wersja', 'za każdym razem WŁAŚCIWA wersja']],
  zamiany: [
    ['W Lesson05 zbudowałeś hierarchię klas', 'W lekcji o dziedziczeniu powstała hierarchia klas'],
    ['1. JVM sprawdza DEKLAROWANY typ', '1. Kompilator sprawdza DEKLAROWANY typ'],
    ['kompilator może zgłosić błąd niejednoznaczności albo wybrać zaskakującą wersję', 'kompilator zgłosi błąd, bo null pasuje do obu; przy `process(Object)` i `process(String)` wybrałby po cichu String'],
    ['"Samochod"', '"Samochód"'], ['"Ciezarowka"', '"Ciężarówka"'], ['Cos poszlo zle', 'Coś poszło źle'], [' obsluzyl: ', ' obsłużył: '],
    ['Stwórz interfejs Serializable z metodą', 'Stwórz interfejs TextSerializable z metodą'], ['implementują Serializable. Utwórz tablicę Serializable[], serialize wszystkie', 'implementują TextSerializable. Utwórz tablicę TextSerializable[], wywołaj serialize() na wszystkich'], ['tablica Serializable[] łączy', 'tablica TextSerializable[] łączy'],
    ['Stwórz interfejs Comparable z metodą int compareTo(Object other). Klasa Student implementuje Comparable (porównuje po GPA). Napisz metodę bubbleSort(Comparable[])', 'Klasa Student implementuje wbudowany interfejs Comparable<Student> (porównuje po średniej GPA). Napisz metodę bubbleSort(Student[])'],
    ['wszystkie extend Shape', 'wszystkie dziedziczą po Shape'], ['obsługuje, wpp deleguje do next', 'obsługuje, w przeciwnym razie oddaje do next'], ['zdyspatchuj zdarzenia', 'roześlij zdarzenia'],
    ['(String > Integer > Number > Object dla odpowiednich argumentów), null jest niejednoznaczny bez rzutowania', '(Integer przed Number, a Number przed Object). null pasuje i do String, i do Integer, więc wymaga rzutowania'],
    ['zwraca największy (losowy przykład)', 'zwraca najcięższy owoc'], ['W pętli 1_000_000 iteracji zmierz czas wywołania', 'W pętli 50_000_000 iteracji zmierz czas wywołania'],
    ['Zmierz System.nanoTime() przed i po pętli dla obu wariantów wywołania, porównaj różnicę.', 'Zmierz System.nanoTime() przed i po pętli. Powtórz pomiar kilka razy i użyj wyniku pętli, bo pierwszy przebieg to rozgrzewka, a nieużyty wynik JIT może wyrzucić razem z pętlą.'],
  ],
  zadania: {
    3: { solution: `class Shape { double area() { return 0.0; } }
class Circle extends Shape { double r; Circle(double r) { this.r = r; } @Override double area() { return Math.PI * r * r; } }
class Rectangle extends Shape { double w, h; Rectangle(double w, double h) { this.w = w; this.h = h; } @Override double area() { return w * h; } }

public static void main(String[] args) {
    Shape s = new Circle(4);
    System.out.println(s.area()); // 50.26548245743669
    s = new Rectangle(4, 5);
    System.out.println(s.area()); // 20.0, ta sama linia, inny obiekt
}` },
    7: { solution: `interface Drawable { void draw(); }
class Circle implements Drawable { public void draw() { System.out.println("Rysuję koło"); } }
class Square implements Drawable { public void draw() { System.out.println("Rysuję kwadrat"); } }
class Triangle implements Drawable { public void draw() { System.out.println("Rysuję trójkąt"); } }

public static void main(String[] args) {
    Drawable[] shapes = { new Circle(), new Square(), new Triangle() };
    for (Drawable d : shapes) d.draw();
}` },
    8: { solution: `interface TextSerializable { String serialize(); }
class User implements TextSerializable { String name; User(String n) { name = n; } public String serialize() { return "User{" + name + "}"; } }
class Product implements TextSerializable { String title; Product(String t) { title = t; } public String serialize() { return "Product{" + title + "}"; } }
class Order implements TextSerializable { int number; Order(int n) { number = n; } public String serialize() { return "Order{" + number + "}"; } }

public static void main(String[] args) {
    TextSerializable[] items = { new User("Ala"), new Product("Książka"), new Order(17) };
    for (TextSerializable s : items) System.out.println(s.serialize());
}` },
    11: { solution: `abstract class Shape { abstract double area(); abstract double perimeter(); }
class Circle extends Shape { double r; Circle(double r) { this.r = r; } double area() { return Math.PI * r * r; } double perimeter() { return 2 * Math.PI * r; } }
class Rectangle extends Shape { double w, h; Rectangle(double w, double h) { this.w = w; this.h = h; } double area() { return w * h; } double perimeter() { return 2 * (w + h); } }
class Square extends Shape { double a; Square(double a) { this.a = a; } double area() { return a * a; } double perimeter() { return 4 * a; } }
class RightTriangle extends Shape { double a, b; RightTriangle(double a, double b) { this.a = a; this.b = b; } double area() { return a * b / 2; } double perimeter() { return a + b + Math.hypot(a, b); } }
class Hexagon extends Shape { double a; Hexagon(double a) { this.a = a; } double area() { return 3 * Math.sqrt(3) / 2 * a * a; } double perimeter() { return 6 * a; } }

static void printStats(Shape[] shapes) {
    double total = 0; Shape largest = shapes[0], smallest = shapes[0];
    for (Shape s : shapes) {
        System.out.printf("%s: pole %.2f, obwód %.2f%n", s.getClass().getSimpleName(), s.area(), s.perimeter());
        total += s.area();
        if (s.area() > largest.area()) largest = s;
        if (s.area() < smallest.area()) smallest = s;
    }
    System.out.printf("Razem: %.2f, największa: %s, najmniejsza: %s%n", total, largest.getClass().getSimpleName(), smallest.getClass().getSimpleName());
}

public static void main(String[] args) {
    printStats(new Shape[]{ new Circle(3), new Rectangle(4, 5), new Square(3), new RightTriangle(3, 4), new Hexagon(2) });
}` },
    12: { solution: `class Student implements Comparable<Student> {
    String name; double gpa;
    Student(String name, double gpa) { this.name = name; this.gpa = gpa; }
    @Override public int compareTo(Student other) { return Double.compare(gpa, other.gpa); }
}

static void bubbleSort(Student[] arr) {
    for (int i = 0; i < arr.length; i++)
        for (int j = 0; j < arr.length - 1 - i; j++)
            if (arr[j].compareTo(arr[j + 1]) > 0) { Student t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t; }
}

public static void main(String[] args) {
    Student[] students = { new Student("Ala", 3.5), new Student("Bartek", 2.8), new Student("Celina", 4.0), new Student("Darek", 3.1), new Student("Ewa", 4.8) };
    bubbleSort(students);
    for (Student s : students) System.out.println(s.name + " " + s.gpa); // od 2.8 do 4.8
}` },
    13: { solution: `interface Command { void execute(); void undo(); }
class AddCommand implements Command { public void execute() { System.out.println("Add wykonane"); } public void undo() { System.out.println("Add cofnięte"); } }
class DeleteCommand implements Command { public void execute() { System.out.println("Delete wykonane"); } public void undo() { System.out.println("Delete cofnięte"); } }
class UpdateCommand implements Command { public void execute() { System.out.println("Update wykonane"); } public void undo() { System.out.println("Update cofnięte"); } }

public static void main(String[] args) {
    Command[] history = { new AddCommand(), new UpdateCommand(), new DeleteCommand() };
    for (Command c : history) c.execute();
    for (int i = history.length - 1; i >= 0; i--) history[i].undo(); // od ostatniej
}` },
    14: { solution: `interface TaxStrategy { double calculate(double income); }
class FlatTax implements TaxStrategy { public double calculate(double income) { return income * 0.19; } }
class ProgressiveTax implements TaxStrategy {
    public double calculate(double income) {
        if (income <= 120000) return income * 0.12;
        return 120000 * 0.12 + (income - 120000) * 0.32;
    }
}
class NoTax implements TaxStrategy { public double calculate(double income) { return 0; } }
class Taxpayer { TaxStrategy strategy; Taxpayer(TaxStrategy s) { strategy = s; } double netIncome(double gross) { return gross - strategy.calculate(gross); } }

public static void main(String[] args) {
    System.out.println(new Taxpayer(new FlatTax()).netIncome(50000));         // 40500.0
    System.out.println(new Taxpayer(new ProgressiveTax()).netIncome(150000)); // 126000.0
    System.out.println(new Taxpayer(new NoTax()).netIncome(30000));           // 30000.0
}` },
    15: { solution: `interface Visitor { void visit(Circle c); void visit(Rectangle r); void visit(Triangle t); }
interface Shape { void accept(Visitor v); }
class Circle implements Shape { double r; Circle(double r) { this.r = r; } public void accept(Visitor v) { v.visit(this); } }
class Rectangle implements Shape { double w, h; Rectangle(double w, double h) { this.w = w; this.h = h; } public void accept(Visitor v) { v.visit(this); } }
class Triangle implements Shape { double a, b, c; Triangle(double a, double b, double c) { this.a = a; this.b = b; this.c = c; } public void accept(Visitor v) { v.visit(this); } }

class AreaVisitor implements Visitor {
    public void visit(Circle c) { System.out.printf("Pole koła: %.2f%n", Math.PI * c.r * c.r); }
    public void visit(Rectangle r) { System.out.printf("Pole prostokąta: %.2f%n", r.w * r.h); }
    public void visit(Triangle t) {
        double p = (t.a + t.b + t.c) / 2; // wzór Herona
        System.out.printf("Pole trójkąta: %.2f%n", Math.sqrt(p * (p - t.a) * (p - t.b) * (p - t.c)));
    }
}
class PerimeterVisitor implements Visitor {
    public void visit(Circle c) { System.out.printf("Obwód koła: %.2f%n", 2 * Math.PI * c.r); }
    public void visit(Rectangle r) { System.out.printf("Obwód prostokąta: %.2f%n", 2 * (r.w + r.h)); }
    public void visit(Triangle t) { System.out.printf("Obwód trójkąta: %.2f%n", t.a + t.b + t.c); }
}

public static void main(String[] args) {
    Shape[] shapes = { new Circle(3), new Rectangle(4, 5), new Triangle(3, 4, 5) };
    Visitor[] visitors = { new AreaVisitor(), new PerimeterVisitor() };
    for (Visitor v : visitors)
        for (Shape s : shapes) s.accept(v);
}` },
    16: { solution: `interface Task { void run(); int priority(); String name(); }
class DatabaseTask implements Task { public void run() { System.out.println("Zapis do bazy"); } public int priority() { return 10; } public String name() { return "DB"; } }
class EmailTask implements Task { public void run() { System.out.println("Wysyłka maili"); } public int priority() { return 5; } public String name() { return "Email"; } }
class LogTask implements Task { public void run() { System.out.println("Porządki w logach"); } public int priority() { return 1; } public String name() { return "Log"; } }
class BackupTask implements Task { public void run() { System.out.println("Kopia zapasowa"); } public int priority() { return 8; } public String name() { return "Backup"; } }

public static void main(String[] args) {
    Task[] tasks = { new EmailTask(), new LogTask(), new DatabaseTask(), new BackupTask() };
    java.util.Arrays.sort(tasks, (a, b) -> Integer.compare(b.priority(), a.priority())); // malejąco
    for (Task t : tasks) { System.out.print(t.name() + " (" + t.priority() + "): "); t.run(); }
}` },
    17: { solution: `class Content { }
class TextContent extends Content { String text; TextContent(String t) { text = t; } int words() { return text.split(" ").length; } }
class ImageContent extends Content { String url; ImageContent(String u) { url = u; } void show() { System.out.println("Obraz: " + url); } }
class VideoContent extends Content { String url; int seconds; VideoContent(String u, int s) { url = u; seconds = s; } void play() { System.out.println("Film: " + url + ", " + seconds + " s"); } }

public static void main(String[] args) {
    Content[] items = { new TextContent("Ala ma kota"), new ImageContent("img.png"), new VideoContent("kurs.mp4", 90) };
    for (Content c : items) {
        if (c instanceof TextContent tc) System.out.println("Tekst, słów: " + tc.words());
        else if (c instanceof ImageContent ic) ic.show();
        else if (c instanceof VideoContent vc) vc.play();
    }
}` },
    18: { solution: `interface Validator { boolean validate(String input); }
class NotNullValidator implements Validator { public boolean validate(String input) { return input != null; } }
class LengthValidator implements Validator {
    int min, max;
    LengthValidator(int min, int max) { this.min = min; this.max = max; }
    public boolean validate(String input) { return input != null && input.length() >= min && input.length() <= max; }
}
class RegexValidator implements Validator {
    String pattern;
    RegexValidator(String pattern) { this.pattern = pattern; }
    public boolean validate(String input) { return input != null && input.matches(pattern); }
}

public static void main(String[] args) {
    Validator[] validators = { new NotNullValidator(), new LengthValidator(3, 10), new RegexValidator("[a-z]+") };
    for (String input : new String[]{ "test", "Test1", null }) {
        for (Validator v : validators)
            System.out.println(input + " " + v.getClass().getSimpleName() + ": " + v.validate(input));
    }
}` },
    19: { solution: `interface EventHandler { void handle(String event); }
class ClickHandler implements EventHandler { public void handle(String event) { if (event.startsWith("click")) System.out.println("Klik: " + event); } }
class KeyHandler implements EventHandler { public void handle(String event) { if (event.startsWith("key")) System.out.println("Klawisz: " + event); } }
class MouseMoveHandler implements EventHandler { public void handle(String event) { if (event.startsWith("move")) System.out.println("Ruch myszy: " + event); } }
class EventDispatcher {
    EventHandler[] handlers = new EventHandler[10];
    int count = 0;
    void register(EventHandler h) { handlers[count++] = h; }
    void dispatch(String event) { for (int i = 0; i < count; i++) handlers[i].handle(event); }
}

public static void main(String[] args) {
    EventDispatcher d = new EventDispatcher();
    d.register(new ClickHandler());
    d.register(new KeyHandler());
    d.register(new MouseMoveHandler());
    d.dispatch("click:ok");
    d.dispatch("key:Enter");
    d.dispatch("move:10,20");
}` },
    20: { solution: `interface Quackable { String quack(); }
class RealDuck implements Quackable { public String quack() { return "Kwa kwa!"; } }
class RubberDuck implements Quackable { public String quack() { return "Piip piip"; } }
class DuckCall implements Quackable { public String quack() { return "Kwaaak (wabik)"; } }
class PersonDuck implements Quackable { public String quack() { return "Mówię: kwa"; } }

public static void main(String[] args) {
    Quackable[] ducks = { new RealDuck(), new RubberDuck(), new DuckCall(), new PersonDuck() };
    for (Quackable d : ducks) System.out.println(d.quack());
}` },
    22: { solution: `interface Builder<T> { T build(); Builder<T> set(String key, String value); }
class User { String name, email; public String toString() { return "User{" + name + ", " + email + "}"; } }
class Product { String title, price; public String toString() { return "Product{" + title + ", " + price + "}"; } }

class UserBuilder implements Builder<User> {
    private final User user = new User();
    public UserBuilder set(String key, String value) {
        switch (key) {
            case "name" -> user.name = value;
            case "email" -> user.email = value;
            default -> throw new IllegalArgumentException("Nieznane pole: " + key);
        }
        return this;
    }
    public User build() { return user; }
}
class ProductBuilder implements Builder<Product> {
    private final Product product = new Product();
    public ProductBuilder set(String key, String value) {
        switch (key) {
            case "title" -> product.title = value;
            case "price" -> product.price = value;
            default -> throw new IllegalArgumentException("Nieznane pole: " + key);
        }
        return this;
    }
    public Product build() { return product; }
}

public static void main(String[] args) {
    Builder<?>[] builders = {
        new UserBuilder().set("name", "Ala").set("email", "ala@example.com"),
        new ProductBuilder().set("title", "Książka").set("price", "39.90")
    };
    for (Builder<?> b : builders) System.out.println(b.build());
}` },
    23: { solution: `interface TextProcessor { String process(String text); }
class PlainText implements TextProcessor { public String process(String text) { return text; } }
abstract class Decorator implements TextProcessor {
    protected final TextProcessor wrapped;
    Decorator(TextProcessor wrapped) { this.wrapped = wrapped; }
}
class UpperCaseDecorator extends Decorator {
    UpperCaseDecorator(TextProcessor w) { super(w); }
    public String process(String text) { return wrapped.process(text).toUpperCase(); }
}
class TrimDecorator extends Decorator {
    TrimDecorator(TextProcessor w) { super(w); }
    public String process(String text) { return wrapped.process(text).trim(); }
}
class StarWrapDecorator extends Decorator {
    StarWrapDecorator(TextProcessor w) { super(w); }
    public String process(String text) { return "*** " + wrapped.process(text) + " ***"; }
}

public static void main(String[] args) {
    TextProcessor tp = new StarWrapDecorator(new UpperCaseDecorator(new TrimDecorator(new PlainText())));
    System.out.println(tp.process("  hello  ")); // *** HELLO ***
}` },
    24: { prompt: 'Stwórz prostą maszynę stanów: Interfejs State z metodami: void enter(), void exit(), State next(String action). Klasy: IdleState, RunningState, PausedState, StoppedState. StateMachine przechowuje currentState i wywołuje przejścia. Symuluj: start → pause → resume → stop.', hint: 'next(action) zwraca kolejny stan albo this, gdy akcja nie pasuje. StateMachine woła wtedy exit() na starym i enter() na nowym stanie.', solution: `interface State {
    default void enter() { System.out.println("Wchodzę w " + getClass().getSimpleName()); }
    default void exit() { System.out.println("Wychodzę z " + getClass().getSimpleName()); }
    State next(String action);
}
class IdleState implements State { public State next(String action) { return action.equals("start") ? new RunningState() : this; } }
class RunningState implements State {
    public State next(String action) {
        return switch (action) {
            case "pause" -> new PausedState();
            case "stop" -> new StoppedState();
            default -> this;
        };
    }
}
class PausedState implements State { public State next(String action) { return action.equals("resume") ? new RunningState() : this; } }
class StoppedState implements State { public State next(String action) { return this; } }

class StateMachine {
    private State current = new IdleState();
    void fire(String action) {
        State next = current.next(action);
        if (next == current) { System.out.println("Pomijam: " + action); return; }
        current.exit();
        current = next;
        current.enter();
    }
}

public static void main(String[] args) {
    StateMachine m = new StateMachine();
    for (String action : new String[]{ "start", "pause", "resume", "stop", "start" }) m.fire(action);
    // ostatni start jest pominięty, bo StoppedState nie ma dalszych przejść
}` },
    27: { solution: `class Dispatch {
    void m(Object o) { System.out.println("Object"); }
    void m(String s) { System.out.println("String"); }
    void m(Number n) { System.out.println("Number"); }
    void m(Integer i) { System.out.println("Integer"); }
}

public static void main(String[] args) {
    Dispatch d = new Dispatch();
    d.m(new Object());   // Object
    d.m("hi");           // String
    d.m(5);              // Integer: int nie ma swojej wersji, więc działa autoboxing
    d.m(5.0);            // Number: Double jest liczbą, a wersji m(Double) nie ma
    Number n = 5;
    d.m(n);              // Number: liczy się typ zmiennej, a nie to, że w środku jest Integer
    d.m((String) null);  // String
    // d.m(null);        // błąd kompilacji: pasuje i do String, i do Integer
}` },
    28: { solution: `abstract class Fruit {
    int grams;
    Fruit(int grams) { this.grams = grams; }
    public String toString() { return getClass().getSimpleName() + " " + grams + " g"; }
}
class Apple extends Fruit { Apple(int g) { super(g); } }
class Banana extends Fruit { Banana(int g) { super(g); } }
class Mango extends Fruit { Mango(int g) { super(g); } }

static Fruit pickBest(Fruit[] fruits) {
    Fruit best = fruits[0];
    for (Fruit f : fruits) if (f.grams > best.grams) best = f;
    return best;
}

public static void main(String[] args) {
    Apple[] apples = { new Apple(150), new Apple(210) };
    System.out.println(pickBest(apples)); // Apple 210 g
    System.out.println(pickBest(new Fruit[]{ new Banana(120), new Mango(300) })); // Mango 300 g

    Fruit[] fruits = apples; // wolno, ale w pamięci to nadal Apple[]
    try {
        fruits[0] = new Banana(120);
    } catch (ArrayStoreException e) {
        System.out.println("ArrayStoreException: " + e.getMessage());
    }
    // Jak uniknąć: używaj List<Fruit>. Przypisanie List<Apple> do List<Fruit> się nie skompiluje.
}` },
    29: { solution: `abstract class Game {
    abstract void initialize(); abstract void startPlay(); abstract void endPlay();
    final void play() { initialize(); startPlay(); endPlay(); }
}
class Chess extends Game {
    void initialize() { System.out.println("Ustawianie szachownicy"); }
    void startPlay() { System.out.println("Gra w szachy"); }
    void endPlay() { System.out.println("Szach mat"); }
}
class Football extends Game {
    void initialize() { System.out.println("Drużyny wychodzą na boisko"); }
    void startPlay() { System.out.println("Gra w piłkę"); }
    void endPlay() { System.out.println("Ostatni gwizdek"); }
}
class Cricket extends Game {
    void initialize() { System.out.println("Losowanie, kto odbija"); }
    void startPlay() { System.out.println("Gra w krykieta"); }
    void endPlay() { System.out.println("Podliczanie runów"); }
}

public static void main(String[] args) {
    Game[] games = { new Chess(), new Football(), new Cricket() };
    for (Game g : games) g.play();
}` },
    30: { solution: `interface Calc { int compute(int n); }
class DirectCalc implements Calc { public int compute(int n) { return n * n; } }

static long direct(DirectCalc c, int n) { long sum = 0; for (int i = 0; i < n; i++) sum += c.compute(i); return sum; }
static long polymorphic(Calc c, int n) { long sum = 0; for (int i = 0; i < n; i++) sum += c.compute(i); return sum; }

public static void main(String[] args) {
    DirectCalc directCalc = new DirectCalc();
    Calc polymorphicCalc = new DirectCalc();
    int n = 50_000_000;
    for (int round = 1; round <= 5; round++) {
        long t0 = System.nanoTime();
        long a = direct(directCalc, n);
        long t1 = System.nanoTime();
        long b = polymorphic(polymorphicCalc, n);
        long t2 = System.nanoTime();
        System.out.println("Runda " + round + ": wprost " + (t1 - t0) / 1_000_000 + " ms, przez interfejs "
            + (t2 - t1) / 1_000_000 + " ms, wyniki równe: " + (a == b));
    }
    // Pierwsza runda to rozgrzewka, porównuj następne. Czasy są zbliżone: JIT widzi, że w tym miejscu
    // pojawia się zawsze DirectCalc, i woła metodę bezpośrednio. Na zajętym komputerze wyniki skaczą, więc do poważnych pomiarów służy JMH.
}` },
  },
  quiz: {
    1: { q: 'Co znaczy słowo polimorfizm?', A: 'Jedna klasa', B: 'Wiele klas', C: 'Wiele form', D: 'Szybka zmiana', w: 'Z greki. W Javie: jedno wywołanie, np. a.speak(), a za nim różne zachowania.' },
    2: { q: 'Która para to dwa rodzaje polimorfizmu w Javie?', A: 'static i final', B: 'Przesłanianie i przeciążanie', C: 'extends i implements', D: 'public i private', w: 'Przy przesłanianiu wybiera obiekt w czasie działania. Przy przeciążaniu kompilator, patrząc na argumenty.' },
    3: { q: 'Kiedy zapada decyzja, która przesłonięta metoda się wykona?', A: 'W czasie działania programu', B: 'Przy kompilacji', C: 'Przy pisaniu kodu', D: 'Przy wczytaniu klasy', w: 'Kompilator nie może tego wiedzieć: pod zmienną Animal może być pies albo kot, zależnie np. od tego, co wpisał użytkownik.' },
    4: { q: 'Kiedy zapada decyzja, która przeciążona metoda się wykona?', A: 'W czasie działania', B: 'Przy kompilacji', C: 'Przy pierwszym wywołaniu', D: 'Za każdym razem inaczej', w: 'Typy argumentów widać już w kodzie. Dlatego nic, co stanie się później, tego wyboru nie zmieni.' },
    5: { q: 'Co wypisze:', kod: M('class Animal { String speak() { return "..."; } }\nclass Dog extends Animal { @Override String speak() { return "Hau"; } }\nclass Cat extends Animal { @Override String speak() { return "Miau"; } }', 'Animal[] t = { new Dog(), new Animal(), new Cat() };\nfor (Animal a : t) System.out.print(a.speak() + " ");'), A: 'Hau ... Miau', B: '... ... ...', C: 'Hau Hau Hau', D: 'Hau Miau ...', w: 'Każda komórka odpowiada po swojemu. W środku stoi zwykły Animal, więc jego odpowiedź to kropki.' },
    6: { q: 'Która para metod to przesłanianie?', A: 'print(int) i print(String) w jednej klasie', B: 'speak() w Animal i speak() w Dog extends Animal', C: 'speak() w Dog i bark() w Dog', D: 'dwa konstruktory klasy Dog', w: 'Ta sama nazwa i parametry, a klasa inna. A to przeciążanie, tak samo jak D.' },
    7: { q: 'Czym muszą się różnić przeciążone metody?', A: 'Parametrami', B: 'Typem wyniku', C: 'Nazwą', D: 'Modyfikatorem dostępu', w: 'Liczbą, typami albo ich kolejnością. Wynik może być inny, ale sama różnica w wyniku nie wystarczy.' },
    8: { q: 'Printer ma print(String), print(int) i print(double). Co wybierze print(5)?', A: 'print(String)', B: 'print(double)', C: 'Błąd: pasuje kilka', D: 'print(int)', w: 'Zapis 5 to int, więc trafia bez żadnej zamiany. print(5.0) poszłoby do double, a print("5") do String.' },
    9: { q: 'Do programu z figurami dochodzi trójkąt. Dlaczego pętla sumująca pola się nie zmienia?', A: 'Bo pętla zna wszystkie figury świata', B: 'Bo trójkąt ma mało boków', C: 'Bo tablica sama się powiększa', D: 'Bo woła tylko area() z typu Shape', w: 'Trójkąt przynosi własną wersję metody. Kod, który o nim nie wie, i tak ją wywoła.' },
    10: { q: 'W jednej klasie są print(String) i print(String, double). Czy to poprawne?', A: 'Nie, nazwa się powtarza', B: 'Tak, ale zadziała tylko pierwsza', C: 'Tak, różnią się liczbą parametrów', D: 'Tylko gdy obie są static', w: 'Kompilator liczy argumenty i już wie, o którą chodzi. System.out.println() ma aż dziesięć wersji.' },
    11: { q: 'Co sprawdza x instanceof Dog?', A: 'Czy obiekt jest psem lub czymś, co po psie dziedziczy', B: 'Czy zmienna x ma typ Dog', C: 'Czy x ma takie same pola jak pies', D: 'Czy klasa Dog istnieje', w: 'Pytanie dotyczy obiektu, nie zmiennej. Wynik to true albo false.' },
    12: { q: 'Co daje zapis if (x instanceof Dog d)?', A: 'Tworzy nowego psa', B: 'Kopiuje x', C: 'Sprawdza typ i daje zmienną d', D: 'Zmienia typ zmiennej x', w: 'd wskazuje ten sam obiekt co x, ale zna metody psa. Osobna linia z rzutowaniem nie jest potrzebna.' },
    13: { q: 'Jak ten sam warunek zapisywano przed Javą 16?', A: 'instanceof, a w środku Dog d = (Dog) x;', B: 'if (x == Dog)', C: 'Dog d = x;', D: 'x.toDog()', w: 'Typ trzeba było wpisać trzy razy i łatwo było o pomyłkę. W starszym kodzie wciąż często to zobaczysz.' },
    14: { q: 'Co wypisze:', kod: M('class Dog { }', 'Dog d = null;\nSystem.out.println(d instanceof Dog);'), A: 'true', B: 'null', C: 'false', D: 'NullPointerException', w: 'null nie jest żadnym obiektem, więc nie jest też psem. Dzięki temu instanceof przy okazji chroni przed null.' },
    15: { q: 'Obiekt to new Cat(), a Cat extends Animal. Ile z warunków jest prawdziwych: instanceof Cat, Animal, Object?', A: 'Żaden', B: 'Jeden', C: 'Dwa', D: 'Trzy', w: 'Kot jest kotem, zwierzęciem i obiektem. Dlatego w łańcuchu if-ów najpierw sprawdzaj typy szczegółowe, bo ogólny złapie wszystko.' },
    16: { q: 'Dlaczego przed (Dog) a warto użyć instanceof?', A: 'Bo rzutowanie jest wolne', B: 'Bo inaczej kod się nie skompiluje', C: 'Bo rzutowanie kasuje obiekt', D: 'Bo pod a może być kot i poleci wyjątek', w: 'ClassCastException. Kompilator tego nie wykryje, bo z typu zmiennej Animal nie wynika, że to nie pies.' },
    17: { q: 'Object o = "Hello"; Dlaczego o.toUpperCase() się nie kompiluje?', A: 'Bo klasa Object nie ma takiej metody', B: 'Bo napis jest stały', C: 'Bo o jest null', D: 'Bo toUpperCase() jest static', w: 'Kompilator widzi typ zmiennej, a nie zawartość. if (o instanceof String s) da dostęp do metod napisu.' },
    18: { q: 'Czy zadziała if (o instanceof String s && s.length() > 5)?', A: 'Nie, s istnieje dopiero w klamrach', B: 'Nie, && nie działa z instanceof', C: 'Tak, po && wiadomo już, że to napis', D: 'Tak, ale dla liczby poleci wyjątek', w: 'Przy && prawa strona działa tylko po prawdzie z lewej. Z || by się nie skompilowało: tam s mogłoby nie istnieć.' },
    19: { q: 'Czy instanceof działa z interfejsem?', A: 'Nie, tylko z klasą', B: 'Tak: "abc" instanceof Comparable to true', C: 'Tylko gdy ma jedną metodę', D: 'Tak, ale zawsze daje false', w: 'String implementuje Comparable, więc nim jest. Pytanie brzmi: czy obiekt można tak potraktować?' },
    20: { q: 'Klasa Content nie ma wspólnej metody, a każda podklasa ma inną. Jak obsłużyć tablicę Content[]?', A: 'Rzutować wszystko na TextContent', B: 'Sprawdzać typ przez instanceof lub switch', C: 'Nie da się', D: 'Zamienić obiekty na String', w: 'To rozwiązanie awaryjne. Jeśli możesz zmienić klasy, dodaj im wspólną metodę, np. show(), i sprawdzanie zniknie.' },
    21: { q: 'Taxpayer ma pole TaxStrategy. Co można zmienić bez ruszania klasy Taxpayer?', A: 'Nazwę jej metody', B: 'Liczbę jej pól', C: 'Sposób liczenia podatku', D: 'Nic', w: 'Podajesz inny obiekt i podatnik liczy inaczej, nawet w trakcie działania programu. To wzorzec Strategy.' },
    22: { q: 'Wchodzi nowy podatek LuxuryTax. Co trzeba napisać?', A: 'Klasę implements TaxStrategy', B: 'Nowy if w Taxpayer', C: 'Klasę extends Taxpayer', D: 'Nową wersję FlatTax', w: 'Stary, sprawdzony kod zostaje nietknięty, więc nie ma jak go zepsuć.' },
    23: { q: 'Historia to Command[], a każda komenda ma execute() i undo(). Jak działa Ctrl+Z?', A: 'Woła execute() jeszcze raz', B: 'Woła undo() ostatniej komendy', C: 'Sprawdza typ komendy i cofa ręcznie', D: 'Usuwa tablicę', w: 'Edytor nie musi wiedzieć, co cofa. Każda komenda sama pamięta, jak odkręcić swoją zmianę.' },
    24: { q: 'Masz trzy figury z accept(Visitor). Jak dodać liczenie obwodu bez ich zmiany?', A: 'Nie da się', B: 'Dopisać metodę do każdej figury', C: 'Napisać klasę PerimeterVisitor', D: 'Dodać if w main', w: 'Nowa operacja to nowa klasa. Haczyk: nowa figura wymaga za to poprawki we wszystkich visitorach.' },
    25: { q: 'Dlaczego dekorator może owinąć inny dekorator?', A: 'Bo jest static', B: 'Bo kopiuje jego kod', C: 'Bo dziedziczy po PlainText', D: 'Bo oba są typu TextProcessor', w: 'Przyjmuje dowolny TextProcessor i sam nim jest. Tak samo owija się strumienie: new BufferedReader(new FileReader(f)).' },
    26: { q: 'Łańcuch: Low (do 10), Mid (do 50), High (reszta). Kto obsłuży 25?', A: 'Low', B: 'Mid', C: 'High', D: 'Wszyscy po kolei', w: 'Low widzi, że to za dużo, i podaje dalej. Kto wysłał żądanie, nie musi znać progów.' },
    27: { q: 'Program dostał CachingProxy zamiast RealImageLoader. Co musi zmienić?', A: 'Wywołanie load()', B: 'Typ zmiennej na CachingProxy', C: 'Nic', D: 'Sam sprawdzać pamięć podręczną', w: 'Zmienna ma typ ImageLoader, a oba nim są. Program zauważy tylko, że drugi raz idzie szybciej.' },
    28: { q: 'Zamiast switch po nazwie stanu każdy stan jest klasą. Co to daje?', A: 'Wszystko o jednym stanie jest w jednym miejscu', B: 'Mniej plików', C: 'Program nie może się zatrzymać', D: 'Stany działają równolegle', w: 'Przy switchach ten sam spis stanów powtarza się w każdej metodzie. Dla dwóch stanów switch jest jednak prostszy.' },
    29: { q: 'Dlaczego Arrays.sort() posortuje i napisy, i twoje obiekty Student?', A: 'Bo prosi je tylko o compareTo()', B: 'Bo zamienia wszystko na napisy', C: 'Bo zna klasę Student', D: 'Bo porównuje adresy', w: 'Kto implementuje Comparable, tego da się posortować. Student bez Comparable skończy się wyjątkiem ClassCastException.' },
    30: { q: 'Metoda contest(Quackable[] ducks) przyjmuje też gumową kaczkę. Dlaczego?', A: 'Bo ma słowo Duck w nazwie', B: 'Bo dziedziczy po RealDuck', C: 'Bo klasa RubberDuck implementuje Quackable', D: 'Bo metoda jest static', w: 'Liczy się zapisany typ, a nie nazwa klasy ani podobieństwo. Zawody pytają tylko o quack().' },
    31: { q: 'Klasa Handler ma pole Handler next. Co to za związek?', A: 'Dziedziczenie', B: 'Przeciążanie', C: 'Kopiowanie', D: 'Kompozycja', w: 'Handler ma następnika, a nie jest nim. Powstaje z tego łańcuszek obiektów, jak w liście.' },
    32: { q: 'UserBuilder implements Builder<User>. Co zwróci build() bez rzutowania?', A: 'Object', B: 'Builder', C: 'User', D: 'T', w: 'W miejsce T wchodzi User, więc kompilator zna dokładny typ wyniku. Bez <T> byłby Object i ręczne rzutowanie.' },
    33: { q: 'Program woła metodę interfejsu i nie zna klas, które stoją za nim. Jaka jest cena takiego kodu?', A: 'Nie da się go testować', B: 'Musi mieć dokładnie dwie klasy', C: 'Nie wolno używać pól', D: 'Trudniej znaleźć, który kod się naprawdę wykona', w: 'IDE pomaga: polecenie „Go to Implementation” pokazuje wszystkie wersje. Dlatego nie dodawaj interfejsu tam, gdzie klasa jest i będzie jedna.' },
    34: { q: 'Klasa Robot ma metodę quack(), ale nie ma implements Quackable. Czy Quackable q = new Robot(); zadziała?', A: 'Nie, kod się nie skompiluje', B: 'Tak, liczy się nazwa metody', C: 'Tak, ale quack() zwróci null', D: 'Nie, wyjątek przy wywołaniu', w: 'W Pythonie wystarczy, że metoda jest. Java wymaga deklaracji i dzięki temu sprawdza ją przed uruchomieniem.' },
    35: { q: 'Są m(Object) i m(String). Którą wybierze m("tekst")?', A: 'm(Object), bo pasuje do wszystkiego', B: 'Obie', C: 'Błąd: nie wiadomo', D: 'm(String), bo jest dokładniejsza', w: 'Pasują obie, wygrywa najbardziej szczegółowa. m(Object) dostanie to, na co nie ma lepszej wersji.' },
    36: { q: 'Są m(String) i m(Integer). Co się stanie przy m(null)?', A: 'Wygra m(String)', B: 'Kod się nie skompiluje', C: 'Wygra m(Integer)', D: 'NullPointerException', w: 'Oba pasują tak samo dobrze: reference to m is ambiguous. Gdyby zamiast Integer był Object, wygrałby String, bo jest szczegółowszy.' },
    37: { q: 'Co wypisze:', kod: Me('static void m(double d) { System.out.println(d); }', 'm(5);'), A: '5', B: 'Błąd kompilacji', C: '5.0', D: '0', w: 'Nie ma wersji dla int, ale int mieści się w double, więc Java zamienia go sama. W drugą stronę, 5.0 do m(int), już nie.' },
    38: { q: 'Co wypisze:', kod: Me('static void m(long x) { System.out.println("long"); }\nstatic void m(Integer x) { System.out.println("Integer"); }', 'm(5);'), A: 'long', B: 'Integer', C: 'Błąd kompilacji', D: 'long Integer', w: 'Java najpierw próbuje poszerzyć typ prosty, a dopiero potem pakuje go w obiekt. Mało kto to zgadnie, więc takich par lepiej nie tworzyć.' },
    39: { q: 'W klasie są int get() i String get(). Czy to poprawne?', A: 'Tak, to przeciążanie', B: 'Tak, wybierze typ zmiennej', C: 'Tylko w podklasie', D: 'Nie, kod się nie skompiluje', w: 'Przy samym wywołaniu get(); nie byłoby jak wybrać. Komunikat: method get() is already defined.' },
    40: { q: 'Czy process(int, String) i process(String, int) mogą być w jednej klasie?', A: 'Tak, kolejność typów ma znaczenie', B: 'Nie, typy są te same', C: 'Tylko z różnymi nazwami parametrów', D: 'Nie, bo mają dwa parametry', w: 'Kompilator nie ma wątpliwości, człowiek owszem. Nazwy parametrów nic tu nie zmieniają.' },
    41: { q: 'Są m(String a, String b) i m(String... args). Co wybierze m("x", "y")?', A: 'm(String...)', B: 'm(String, String)', C: 'Błąd kompilacji', D: 'Obie', w: 'Wersja z kropkami jest brana na końcu, gdy nic innego nie pasuje. Przy trzech napisach zostałaby tylko ona.' },
    42: { q: 'Co wypisze:', kod: M('class Animal { }\nclass Dog extends Animal { }\nclass Weterynarz {\n    String lecz(Animal a) { return "zwierzę"; }\n    String lecz(Dog d) { return "pies"; }\n}', 'Animal a = new Dog();\nSystem.out.println(new Weterynarz().lecz(a));'), A: 'pies', B: 'Błąd kompilacji', C: 'zwierzę', D: 'pies zwierzę', w: 'Przeciążenie wybiera kompilator, a on widzi zmienną typu Animal. To najczęstsza pułapka na rozmowach o pracę.' },
    43: { q: 'Object o = "tekst"; Są m(Object) i m(String). Co wybierze m(o)?', A: 'm(String)', B: 'm(Object)', C: 'Obie po kolei', D: 'Błąd kompilacji', w: 'Zmienna jest typu Object i to rozstrzyga. m((String) o) wybrałoby drugą wersję.' },
    44: { q: 'Base ma process(int), a Derived dodaje process(String). Co umie obiekt Derived?', A: 'Tylko process(String)', B: 'Tylko process(int)', C: 'Nic, metody się wykluczają', D: 'Obie wersje', w: 'Jedna jest odziedziczona, druga własna. Razem to zwykłe przeciążanie, tylko rozłożone na dwie klasy.' },
    45: { q: 'Czy metody static można przeciążać?', A: 'Tak, np. Math.max(int, int) i Math.max(double, double)', B: 'Nie', C: 'Tylko w klasie final', D: 'Najwyżej dwa razy', w: 'Przeciążanie rozstrzyga kompilator po argumentach, obiekt nie jest potrzebny. Nie można za to metod static przesłaniać.' },
    46: { q: 'Base ma trzy wersje process(). Derived przesłania jedną. Co z dwiema pozostałymi?', A: 'Znikają', B: 'Trzeba je skopiować', C: 'Stają się prywatne', D: 'Działają jak w Base', w: 'Każda lista parametrów to osobna metoda. Zmiana jednej nie dotyka innych.' },
    47: { q: 'List<Integer> list = [10, 20, 30]. Co usunie list.remove(1)?', A: 'Element o indeksie 1, czyli 20', B: 'Liczbę 1, której nie ma', C: 'Pierwszy element', D: 'Kod się nie skompiluje', w: 'Są remove(int indeks) i remove(Object o), a 1 to int. Wartość usuniesz przez list.remove(Integer.valueOf(20)). Tak wyglądają skutki zbyt podobnych przeciążeń.' },
    48: { q: 'Kompilator wybrał inną przeciążoną wersję, niż myślał autor. Czy ostrzeże?', A: 'Tak, zawsze', B: 'Nie, dla niego wszystko jest jasne', C: 'Tak, przy uruchomieniu', D: 'Nie, bo wykona obie', w: 'Błąd zgłasza tylko wtedy, gdy sam nie umie wybrać. Pomaga IDE: najedź na wywołanie i zobacz, którą metodę wskazuje.' },
    49: { q: 'Które wywołanie na zmiennej p wybiera wersję po obiekcie?', A: 'Metody static', B: 'Metody prywatnej', C: 'Zwykłej metody', D: 'Odczyt pola', w: 'Pozostałe trzy rozstrzyga kompilator. Metod prywatnych podklasa w ogóle nie widzi, więc nie może ich przesłonić.' },
    50: { q: 'Co wypisze:', kod: M('class Fruit { }\nclass Apple extends Fruit { }\nclass Banana extends Fruit { }', 'Fruit[] f = new Apple[2];\ntry {\n    f[0] = new Banana();\n    System.out.println("ok");\n} catch (ArrayStoreException e) {\n    System.out.println("wyjątek");\n}'), A: 'ok', B: 'wyjątek', C: 'null', D: 'Błąd kompilacji', w: 'Tablica pamięta, że powstała dla jabłek, i pilnuje tego przy każdym wpisie. Kompilator widzi tylko Fruit[], więc nie protestuje.' },
    51: { q: 'Dlaczego List<Fruit> f = new ArrayList<Apple>(); się nie kompiluje?', A: 'Bo jabłko nie jest owocem', B: 'Bo lista musi mieć rozmiar', C: 'Bo ArrayList nie jest listą', D: 'Bo można by do niej dodać banana', w: 'Tablice wpuszczają ten błąd i rzucają wyjątek później. Kolekcje zatrzymują go od razu. Do samego czytania użyj List<? extends Fruit>.' },
    52: { q: 'Metodę interfejsu wywołano miliony razy, zawsze na tej samej klasie. Co zrobi JIT?', A: 'Nic', B: 'Zacznie wołać ją wprost, jakby interfejsu nie było', C: 'Zapamięta wyniki', D: 'Usunie interfejs z programu', w: 'Często wklei nawet jej kod w miejsce wywołania. Gdy pojawi się druga klasa, JVM wycofa się i skompiluje to miejsce ponownie.' },
    53: { q: 'Czy warto unikać interfejsów, by program był szybszy?', A: 'Zwykle nie, różnicy nie widać', B: 'Tak, zawsze', C: 'Tak, przy ponad trzech klasach', D: 'Nie, bo interfejsy przyspieszają kod', w: 'Pojedyncze zapytanie do bazy kosztuje tyle co miliony takich wywołań. Najpierw zmierz, potem poprawiaj.' },
    54: { q: 'Obiekt to new C(), a drabinka A, B, C ma w każdej klasie metodę opis(). Zmienna jest typu B. Która wersja zadziała?', A: 'Z klasy B', B: 'Z klasy C', C: 'Z klasy A', D: 'B, a potem C', w: 'Zmień typ zmiennej na A albo C, a wynik będzie taki sam. Liczy się to, co powstało przez new.' },
    55: { q: 'Dlaczego compareTo() zwraca int, a nie boolean?', A: 'Bo liczba jest szybsza', B: 'Bo tak działa equals()', C: 'Bo zwraca różnicę w procentach', D: 'Bo odpowiedzi są trzy: mniejszy, równy, większy', w: 'Ujemna, zero, dodatnia. Liczy się tylko znak, więc nie zakładaj, że będzie to akurat -1 albo 1.' },
    56: { q: 'Która metoda jest lepsza i dlaczego?', A: 'sumCircles(Circle[]), bo jest dokładna', B: 'sum(Object[]), bo przyjmie wszystko', C: 'sum(Shape[]), bo przyjmie każdą figurę i ma area()', D: 'Wszystkie tak samo dobre', w: 'Typ parametru ma być tak ogólny, jak się da, ale z potrzebnymi metodami. Object nie ma area(), więc trzeba by zgadywać typy.' },
    57: { q: 'Calc ma jedną metodę int compute(int n). Co można do niego przypisać?', A: 'Calc c = n -> n * n;', B: 'Calc c = 5;', C: 'Calc c = new Calc();', D: 'Calc c = "n * n";', w: 'Lambda to krótki zapis klasy, która implementuje interfejs z jedną metodą. Wywołanie c.compute(4) wygląda potem tak samo.' },
    58: { q: 'Metoda ma tę samą nazwę co w nadklasie, ale inny typ parametru. Co wyszło?', A: 'Przesłonięcie', B: 'Przeciążenie', C: 'Błąd kompilacji', D: 'Ukrycie', w: 'Jeśli miało to być przesłonięcie, masz cichy błąd: stara wersja nadal działa. @Override od razu to pokaże.' },
    59: { q: 'Ostatni handler w łańcuchu ma next = null i nie umie obsłużyć żądania. Co zrobi next.handle(request)?', A: 'Nic', B: 'Wróci na początek łańcucha', C: 'Rzuci NullPointerException', D: 'Zwróci false', w: 'Metody nie da się wywołać na niczym. Na końcu łańcucha postaw kogoś, kto przyjmie wszystko albo zgłosi jasny błąd.' },
    60: { q: 'Dlaczego HighHandler nie sprawdza żadnego warunku?', A: 'Przez niedopatrzenie', B: 'Bo stoi na końcu i bierze to, co zostało', C: 'Bo jest wywoływany pierwszy', D: 'Bo obsługuje tylko liczby ujemne', w: 'Działa jak else po kilku if-ach albo default w switch.' },
    61: { q: 'Quackable ma jedną metodę String quack(). Jak najkrócej zrobić jednorazową kaczkę?', A: 'Quackable q = () -> "Kwa!";', B: 'Quackable q = "Kwa!";', C: 'Quackable q = quack("Kwa!");', D: 'Quackable q = new Quackable();', w: 'Puste nawiasy, bo metoda nie ma parametrów. Klasę z nazwą pisz, gdy kaczka ma pola albo pojawia się w wielu miejscach.' },
    62: { q: 'Zasada otwarte-zamknięte (Open-Closed) mówi, by nową funkcję dodawać:', A: 'przepisując stare klasy', B: 'nową klasą, bez zmiany działającego kodu', C: 'tylko w metodzie main', D: 'kopiując cały program', w: 'Wspólny typ to właśnie takie gniazdko na nowe klasy. Nie da się przewidzieć wszystkiego, więc stosuj to tam, gdzie zmiany naprawdę się zdarzają.' },
    63: { q: 'Są m(Object), m(Number) i m(Integer). Co wybierze m(5.0)?', A: 'm(Integer)', B: 'm(Object)', C: 'm(Number)', D: 'Błąd kompilacji', w: '5.0 zapakuje się w Double. Double jest liczbą, ale nie jest Integerem. Number jest bliżej niż Object.' },
    64: { q: 'Co wypisze:', kod: M('class Rodzic {\n    void test(Object o) { System.out.println("Rodzic"); }\n}\nclass Dziecko extends Rodzic {\n    void test(String s) { System.out.println("Dziecko"); }\n}', 'Rodzic r = new Dziecko();\nr.test("a");'), A: 'Dziecko', B: 'Rodzic', C: 'Rodzic Dziecko', D: 'Błąd kompilacji', w: 'Parametry są różne, więc to nie przesłonięcie. Kompilator szuka w klasie Rodzic i znajduje tylko test(Object), którego nikt nie przesłonił.' },
    65: { q: 'Jak przewidzieć, co zrobi x.metoda(y)?', A: 'Patrzeć tylko na obiekt', B: 'Najpierw typy zmiennych wskażą zapis metody, potem obiekt x jej wersję', C: 'Patrzeć tylko na typ zmiennej x', D: 'Trzeba uruchomić program', w: 'Dwa kroki: kompilator wybiera nazwę z parametrami, a JVM klasę, z której weźmie kod. Typ obiektu y nie liczy się wcale.' },
    66: { q: 'Zadania sortuje (a, b) -> b.priority() - a.priority(). Co w tym zapisie jest ryzykowne?', A: 'Przy skrajnych liczbach odejmowanie się przepełni', B: 'Lambda nie zna typu zadań', C: 'priority() trzeba rzutować', D: 'Posortuje rosnąco', w: 'Integer.compare(b.priority(), a.priority()) działa zawsze. Przy priorytetach od 1 do 10 nic się nie stanie, ale nawyk warto mieć dobry.' },
    67: { q: 'Jedno zdarzenie trafia do wszystkich zarejestrowanych obiektów. Jak nazywa się ten wzorzec?', A: 'Singleton', B: 'Decorator', C: 'Proxy', D: 'Observer', w: 'Po polsku obserwator. Nadawca nie wie, kto słucha ani ilu ich jest. Tak działają przyciski w oknach i zdarzenia w Springu.' },
    68: { q: 'RealDuck i RubberDuck nie mają wspólnej nadklasy poza Object. Czy mogą być w tablicy Quackable[]?', A: 'Nie', B: 'Tylko po rzutowaniu', C: 'Tak, łączy je interfejs', D: 'Tak, ale quack() nie zadziała', w: 'Interfejs nie pyta o pochodzenie, tylko o umiejętność. Żywa kaczka może dziedziczyć po Animal, a gumowa po Toy.' },
    69: { q: 'Metoda szuka największej figury przez s.area() > largest.area(). Co wypisze largest.getClass(), gdy wygra koło?', A: 'class Shape', B: 'class Object', C: 'null', D: 'class Circle', w: 'Zmienna largest ma typ Shape, ale obiekt wie, kim jest. Do wypisania samej nazwy użyj getSimpleName().' },
    70: { q: 'Dlaczego lepsze jest implements Comparable<Student> niż samo Comparable?', A: 'compareTo() dostaje od razu Studenta', B: 'Sortuje szybciej', C: 'Nie trzeba pisać compareTo()', D: 'Pozwala porównać studenta z psem', w: 'Bez <Student> parametr to Object i trzeba rzutować. Kompilator nie zatrzyma też porównania z czymś zupełnie innym.' },
    71: { q: 'Metoda play() jest final i woła startPlay(). Czy podklasa ma wpływ na to, co zrobi play()?', A: 'Nie, bo jest final', B: 'Tak, jeśli usunie final', C: 'Tak, przesłaniając startPlay()', D: 'Nie, bo play() jest w nadklasie', w: 'final zamyka tylko samą play(). Wywołanie startPlay() w środku i tak trafia do klasy obiektu.' },
    72: { q: 'Co wypisze:', kod: M('class Gra {\n    private String nazwa() { return "gra"; }\n    void start() { System.out.println(nazwa()); }\n}\nclass Szachy extends Gra {\n    String nazwa() { return "szachy"; }\n}', 'new Szachy().start();'), A: 'szachy', B: 'null', C: 'gra', D: 'Błąd kompilacji', w: 'Metoda prywatna nie bierze udziału w przesłanianiu, więc start() woła swoją. Usuń private, a wyjdzie „szachy”.' },
    73: { q: 'Każdy dekorator pyta o wynik obiekt w środku. Co musi stać na samym dnie?', A: 'Kolejny dekorator', B: 'null', C: 'Zwykły obiekt, np. PlainText', D: 'Metoda static', w: 'Ktoś musi wreszcie dać odpowiedź bez pytania następnego. Jak warunek końca w rekurencji.' },
    74: { q: 'Metoda showGallery(ImageLoader loader) działa. Co się zmieni, gdy podasz jej CachingProxy?', A: 'Powtórzone obrazki przyjdą z pamięci', B: 'Metoda się nie skompiluje', C: 'Trzeba dopisać if', D: 'Obrazki się nie wczytają', w: 'Sama metoda nic o tym nie wie. Ulepszenie wchodzi z zewnątrz, w miejscu, gdzie obiekt jest tworzony.' },
    75: { q: 'Klasy Dog i Robot mają metodę move(), ale żadnego wspólnego typu. Czy jedna pętla je obsłuży?', A: 'Tak, nazwa wystarczy', B: 'Nie, trzeba im wspólnej nadklasy albo interfejsu', C: 'Tak, w tablicy Object[] wprost', D: 'Tak, jeśli move() jest public', w: 'W Object[] metody move() nie widać. Interfejs Movable dopisany do obu klas rozwiąże sprawę.' },
    76: { q: 'Dlaczego pole next ma typ Handler, a nie MidHandler?', A: 'Żeby następny mógł być każdy', B: 'Bo MidHandler jest abstrakcyjny', C: 'Bo tak jest krócej', D: 'Bo pola nie mogą mieć typu podklasy', w: 'Łańcuch układasz wtedy dowolnie, także z klas, które dopiero powstaną. Mogą się w nim nawet powtarzać.' },
    77: { q: 'Pętla woła v.validate(input) na każdym walidatorze. Skąd wie, który to?', A: 'Z instanceof', B: 'Z kolejności w tablicy', C: 'Z nazwy klasy', D: 'Nie wie', w: 'I nie potrzebuje. Interesuje ją tylko odpowiedź tak lub nie.' },
    78: { q: 'Dochodzi walidator adresu e-mail. Gdzie jedyna zmiana w starym kodzie?', A: 'W pętli', B: 'W miejscu, gdzie powstaje tablica', C: 'W interfejsie Validator', D: 'W każdym innym walidatorze', w: 'Ktoś musi przecież utworzyć nowy obiekt. W Springu i to bywa zbędne: List<Validator> zbiera wszystkie sama.' },
    79: { q: 'W tablicy EventHandler[] jest obsługa kliknięć i klawiszy. Kiedy to źle zadziała?', A: 'Zawsze, typy muszą być równe', B: 'Gdy handlerów jest więcej niż dwa', C: 'Gdy klasy leżą w różnych pakietach', D: 'Gdy handler nie sprawdzi, czy zdarzenie jest dla niego', w: 'Każdy dostaje wszystko, więc obsługa klawiszy zareagowałaby na mysz. Rozwiązaniem jest warunek w środku albo osobna lista na każdy rodzaj.' },
    80: { q: 'Zmienna jest typu Shape. Czego przez nią nie zrobisz?', A: 'Nie wywołasz area()', B: 'Nie odczytasz promienia koła', C: 'Nie przypiszesz prostokąta', D: 'Nie podasz jej do metody', w: 'Promień ma tylko Circle, a Shape o nim nie wie. To cena ogólności: widać tylko to, co wspólne.' },
    81: { q: 'Są m(Object) i m(String). Co wybierze m((Object) "tekst")?', A: 'm(String)', B: 'Błąd kompilacji', C: 'm(Object)', D: 'Wyjątek w działaniu', w: 'Rzutowanie zmienia to, co widzi kompilator. Obiekt pozostaje napisem, ale przy przeciążaniu nikt go o to nie pyta.' },
    82: { q: 'Po co podwójne nawiasy w ((Movie) item).play()?', A: 'Dla ozdoby', B: 'Żeby film odtworzył się dwa razy', C: 'Bez nich rzutowany byłby wynik play()', D: 'Żeby obejść wyjątek', w: 'Kropka działa przed rzutowaniem. (Movie) item.play() znaczy: wywołaj play() na item i dopiero wynik zamień na Movie.' },
    83: { q: 'Który zapis pola łatwiej podmienić w teście?', A: 'private MySqlDatabase db = new MySqlDatabase();', B: 'private static MySqlDatabase db;', C: 'private Database db; z obiektem z konstruktora', D: 'private final MySqlDatabase db = connect();', w: 'Database to interfejs, więc test poda wersję w pamięci. Pozostałe są przywiązane do prawdziwej bazy MySQL.' },
    84: { q: 'Co wypisze:', kod: M('interface Shape { }\nrecord Circle(int r) implements Shape { }\nrecord Square(int a) implements Shape { }', 'Shape s = new Square(3);\nString t = switch (s) {\n    case Circle c -> "koło " + c.r();\n    case Square q -> "kwadrat " + q.a();\n    default -> "inne";\n};\nSystem.out.println(t);'), A: 'koło 3', B: 'kwadrat 3', C: 'inne', D: 'Błąd kompilacji', w: 'Od Javy 21 switch umie sprawdzać typy. Dopisz sealed do interfejsu, a default będzie zbędny i kompilator dopilnuje, by żadnej figury nie zabrakło.' },
    85: { q: 'Czym List<T> różni się od polimorfizmu z tej lekcji?', A: 'Niczym', B: 'Działa tylko dla liczb', C: 'Wymaga wspólnej nadklasy', D: 'Ten sam kod działa dla każdego T tak samo', w: 'Lista napisów i lista psów robią dokładnie to samo. Przy przesłanianiu jest odwrotnie: każda klasa robi coś innego.' },
    86: { q: 'Klasa Money ma pole i chcesz pisać a + b na dwóch obiektach. Czy się da?', A: 'Tak, przesłaniając +', B: 'Tak, przez implements Addable', C: 'Tak, w klasie final', D: 'Nie, trzeba napisać a.add(b)', w: 'Java nie pozwala nadawać operatorom nowych znaczeń. Jedyny wyjątek jest wbudowany: + skleja napisy.' },
    87: { q: 'Klasa ma osiem metod send(...) z różnymi parametrami. Co zwykle pomaga?', A: 'Dodanie dziewiątej', B: 'Zamiana wszystkich na Object', C: 'Dopisanie static', D: 'Różne nazwy, np. sendEmail() i sendSms()', w: 'Nazwa mówi czytelnikowi więcej niż typ parametru. Przeciążaj, gdy metody robią dokładnie to samo.' },
    88: { q: 'Którym zapisem dowodzisz, że chcesz przesłonić, a nie przeciążyć?', A: '@Override', B: 'final', C: 'static', D: 'super', w: 'Kompilator sprawdzi za ciebie, czy taka metoda jest wyżej. Przeciążanie własnej adnotacji nie ma.' },
    89: { q: 'Jest tylko print(Double d). Które wywołanie się nie skompiluje?', A: 'print(3.14)', B: 'print(Double.valueOf(3))', C: 'print(null)', D: 'print(5)', w: 'int zapakuje się w Integer, a nie w Double. Java nie zrobi dwóch zamian naraz: najpierw na double, potem w obiekt. Napisz print(5.0).' },
    90: { q: 'Kiedy interfejs jest zbędny?', A: 'Gdy klas jest kilka', B: 'Gdy test potrzebuje atrapy', C: 'Gdy klasa jest jedna i nic nie zapowiada następnej', D: 'Gdy zachowania są różne', w: 'Każdy dodatkowy typ to coś do przeczytania. Wydzielenie interfejsu później to jedno polecenie w IDE.' },
    91: { q: 'W kodzie jest if (s instanceof Circle c) ... else if (s instanceof Rectangle r) ... i każda gałąź liczy pole. Jak to uprościć?', A: 'Dodać komentarz', B: 'Wywołać s.area()', C: 'Zamienić if na while', D: 'Użyć getClass()', w: 'Każda figura zna swój wzór. Długi łańcuch instanceof to zwykle znak, że brakuje wspólnej metody.' },
    92: { q: 'Task ma pole String type i if-y po "email", "database". Co się stanie przy literówce "emial"?', A: 'Kod się nie skompiluje', B: 'Java poprawi nazwę', C: 'Żaden if nie zadziała i zadanie przepadnie', D: 'Wykona się pierwsze z brzegu', w: 'Napisu kompilator nie sprawdzi. Literówka w nazwie klasy, new EmialTask(), nie przeszłaby kompilacji.' },
    93: { q: 'Co wypisze:', kod: M('interface Shape { int area(); }\nrecord Square(int a) implements Shape { public int area() { return a * a; } }\nrecord Rect(int a, int b) implements Shape { public int area() { return a * b; } }', 'Shape s = new Square(3);\nint suma = s.area();\ns = new Rect(2, 5);\nsuma += s.area();\nSystem.out.println(suma);'), A: '18', B: '9', C: 'Błąd kompilacji', D: '19', w: '9 + 10. Ta sama zmienna wskazuje raz kwadrat, raz prostokąt. Zmienić można obiekt, ale typu zmiennej już nie.' },
    94: { q: 'Interfejs Worker ma work(), eat() i sleep(). Klasa Robot nie je i nie śpi. Co zrobić?', A: 'Podzielić go na mniejsze interfejsy', B: 'Rzucać wyjątek w eat()', C: 'Dodać do robota żołądek', D: 'Zostawić puste metody', w: 'Robot weźmie samo Workable, a człowiek oba. Puste metody i wyjątki to znak, że interfejs obiecuje za dużo.' },
    95: { q: 'Do interfejsu Visitor dodano visit(Hexagon h). Co z klasą AreaVisitor?', A: 'Nic, metoda jest opcjonalna', B: 'Przestanie się kompilować, aż ją dopisze', C: 'Rzuci wyjątek przy kole', D: 'Pominie sześciokąty', w: 'To akurat zaleta: kompilator pokaże wszystkie miejsca do uzupełnienia. Metoda default uciszyłaby to przypomnienie.' },
    96: { q: 'Podklasa pasuje typem, ale w load() zawsze rzuca UnsupportedOperationException. Czy można ją podstawić?', A: 'Skompiluje się, ale program się wywróci', B: 'Nie skompiluje się', C: 'Tak, bez skutków', D: 'Tak, Java złapie wyjątek', w: 'Kompilator sprawdza zapis metod, a nie to, czy robią, co obiecują. O to musi zadbać autor klasy.' },
    97: { q: 'Metoda zwraca List<String>, a w środku tworzy ArrayList. Dlaczego nie zwraca typu ArrayList?', A: 'Bo ArrayList nie można zwracać', B: 'Bo List jest szybsza', C: 'Bo List jest niezmienna', D: 'Żeby móc później zmienić rodzaj listy', w: 'Np. na List.of(...). Kto przypisał wynik do ArrayList<String>, tego kod przestałby się wtedy kompilować.' },
    98: { q: 'Klasa Hexagon extends Shape nie ma area(), a w Shape ta metoda zwraca 0.0. Co pokaże suma pól?', A: 'Błąd kompilacji', B: 'Wyjątek', C: 'Poprawną sumę', D: 'Sumę bez sześciokąta', w: 'Zadziałała odziedziczona wersja i nikt nic nie zauważył. Gdyby area() była abstract, kompilator kazałby ją napisać.' },
    99: { q: 'Podklasa nie przesłania toString(), a jej nadklasa tak. Czyja wersja zadziała?', A: 'Z klasy Object', B: 'Żadna, będzie null', C: 'Trzeba napisać super.toString()', D: 'Z nadklasy', w: 'JVM szuka od klasy obiektu w górę i bierze pierwszą znalezioną. Object jest dopiero na samym końcu tej drogi.' },
    100: { q: 'Co w tym kodzie jest polimorfizmem?', kod: 'for (Shape s : shapes) {\n    total += s.area();\n}', A: 'Wywołanie s.area()', B: 'Pętla for', C: 'Zmienna total', D: 'Operator +=', w: 'Jedno wywołanie, a w każdym obrocie może wykonać inny kod. Reszta działa zawsze tak samo.' },
  },
  grafiki: [
    { plik: 'q-obiekt', pytania: [3, 5, 54, 69, 93], svg: ['pamiec', {
      title: 'Zmienna typu Animal, różne obiekty',
      alt: 'Trzy zmienne typu Animal wskazują psa, zwykłe zwierzę i kota, a każdy obiekt ma własną wersję speak.',
      vars: [{ name: 't[0]', to: 0, row: 0 }, { name: 't[1]', to: 1, row: 1 }, { name: 't[2]', to: 2, row: 2 }],
      objects: [{ name: 'Dog', lines: ['speak(): Hau'], tone: 'net', row: 0 }, { name: 'Animal', lines: ['speak(): ...'], tone: 'host', row: 1 }, { name: 'Cat', lines: ['speak(): Miau'], tone: 'ok', row: 2 }],
      note: 'Odpowiada obiekt, a nie zmienna.' }] },
    { plik: 'q-kolejnosc', pytania: [37, 38, 41, 63], svg: ['warstwy', {
      title: 'Jak kompilator szuka wersji dla m(5)',
      alt: 'Najpierw dokładny typ, potem szerszy typ prosty, potem pakowanie w obiekt, a na końcu wersja z kropkami.',
      rows: [{ name: '1. m(int)', desc: 'typ zgadza się dokładnie', tag: 'najlepiej', tone: 'ok' }, { name: '2. m(long)', desc: 'szerszy typ prosty, także double', tag: 'poszerzenie', tone: 'net' }, { name: '3. m(Integer)', desc: 'pakowanie w obiekt, także Number i Object', tag: 'boxing', tone: 'host' }, { name: '4. m(int...)', desc: 'dowolna liczba argumentów', tag: 'varargs', tone: 'brak' }],
      note: 'Bierze pierwszy poziom, na którym coś pasuje.' }] },
    { plik: 'q-lancuch', pytania: [26, 59, 60, 76], svg: ['przeplyw', {
      title: 'Żądanie 75 w łańcuchu',
      alt: 'Low i Mid podają żądanie 75 dalej, a obsługuje je High.',
      steps: [{ code: 'Low', lines: ['do 10', 'podaje dalej'], tone: 'brak' }, { code: 'Mid', lines: ['do 50', 'podaje dalej'], tone: 'brak' }, { code: 'High', lines: ['bez warunku', 'obsługuje'], tone: 'ok' }],
      note: 'Żądanie 25 zatrzymałoby się na Mid.' }] },
    { plik: 'q-dekorator', pytania: [25, 73], svg: ['osCzasu', {
      title: 'Gwiazdki, wielkie litery, tekst',
      alt: 'Pytanie schodzi przez dekoratory do PlainText, a wynik wraca i każdy dekorator go zmienia.',
      actors: ['Star', 'Upper', 'Plain'],
      steps: [{ who: 0, text: 'pyta', tone: 'brak' }, { who: 1, text: 'pyta', tone: 'brak' }, { who: 2, text: 'hej', tone: 'ok' }, { who: 1, text: 'HEJ', tone: 'net' }, { who: 0, text: '* HEJ *', tone: 'host' }],
      note: 'Bez Plain na dnie nie byłoby komu odpowiedzieć.' }] },
    { plik: 'q-dwa-kroki', pytania: [42, 43, 64, 65, 81], svg: ['warstwy', {
      title: 'Animal a = new Dog();',
      alt: 'W zapisie a.speak() decyduje obiekt, a w zapisie lecz(a) decyduje typ zmiennej a.',
      rows: [{ name: 'a.speak()', desc: 'a stoi przed kropką, decyduje obiekt', tag: 'wersja Dog', tone: 'ok' }, { name: 'lecz(a)', desc: 'a jest argumentem, decyduje typ zmiennej', tag: 'lecz(Animal)', tone: 'host' }],
      note: 'Obiekt ma głos tylko wtedy, gdy stoi przed kropką.' }] },
    { plik: 'q-tablica', pytania: [50, 51], svg: ['warstwy', {
      title: 'Banan w skrzynce na jabłka',
      alt: 'Tablica zatrzymuje banana dopiero w czasie działania, a lista już przy kompilacji.',
      rows: [{ name: 'Fruit[] = Apple[]', desc: 'kompiluje się, wpis banana rzuca wyjątek', tag: 'późno', tone: 'no' }, { name: 'List<Fruit>', desc: 'List<Apple> nie da się do niej przypisać', tag: 'od razu', tone: 'ok' }],
      note: 'Im wcześniej błąd wyjdzie, tym taniej go naprawić.' }] },
  ],
};
