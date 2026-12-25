// 02/07 Klasy abstrakcyjne
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'Wspólny szkielet, różne szczegóły w podklasach', kod: `abstract class Vehicle          (pola: name, weightKg; metoda konkretna: displayInfo())
   |          abstract: startEngine(), getType(), calculateToll()
   |
   +-- VehicleCar         startEngine() -> "silnik benzynowy", calculateToll() -> 10.0
   +-- VehicleMotorcycle  startEngine() -> "silnik motocyklowy", calculateToll() -> 5.0
   +-- VehicleTruck       startEngine() -> "silnik diesla", calculateToll() -> zależna od wagi` },
    { naglowek: 'Co dzieje się przy car.displayInfo(), gdy car to VehicleCar', grafika: { plik: 'display-info', svg: ['przeplyw', {
      title: 'car.displayInfo(): z nadklasy do podklasy i z powrotem',
      alt: 'Metoda displayInfo z klasy Vehicle woła getType, JVM wybiera wersję z VehicleCar, a wynik wraca do displayInfo i trafia na ekran.',
      steps: [{ code: 'displayInfo()', lines: ['kod z Vehicle,', 'napisany raz'], tone: 'net' }, { code: 'getType()', lines: ['w Vehicle', 'nie ma treści'], tone: 'host' }, { code: 'VehicleCar', lines: ['jego getType()', 'zwraca "Samochód"'], tone: 'ok' }, { code: 'wydruk', lines: ['Typ: Samochód,', 'waga: 1500 kg'] }],
      note: 'Nadklasa woła metodę, której sama nie umie wykonać. Obiekt umie.' }] } },
    { naglowek: 'Wzorzec Template Method', grafika: { plik: 'szablon', svg: ['przeplyw', {
      title: 'export() jest final: kolejność kroków zna tylko nadklasa',
      alt: 'Metoda export wykonuje po kolei openFile, writeHeader, writeRow, writeFooter i closeFile. Trzy środkowe kroki dostarcza podklasa.',
      steps: [{ code: 'openFile', lines: ['gotowe', 'w nadklasie'], tone: 'net' }, { code: 'writeHeader', lines: ['pisze', 'podklasa'], tone: 'ok' }, { code: 'writeRow', lines: ['pisze', 'podklasa'], tone: 'ok' }, { code: 'writeFooter', lines: ['pisze', 'podklasa'], tone: 'ok' }, { code: 'closeFile', lines: ['gotowe', 'w nadklasie'], tone: 'net' }],
      note: 'Podklasa wypełnia kroki, ale nie zmieni ich kolejności.' }] } },
    { naglowek: 'Brakująca implementacja jednej z metod abstrakcyjnych', kod: `class VehicleBoat extends Vehicle {
    VehicleBoat(String name, int weightKg) { super(name, weightKg); }

    @Override
    void startEngine() { System.out.println("Silnik łodzi startuje"); }

    @Override
    String getType() { return "Łódź"; }

    // BRAK implementacji calculateToll()! - BŁĄD KOMPILACJI
}` },
    { naglowek: 'Naprawa: zaimplementuj brakującą metodę', kod: `class VehicleBoat extends Vehicle {
    VehicleBoat(String name, int weightKg) { super(name, weightKg); }

    @Override
    void startEngine() { System.out.println("Silnik łodzi startuje"); }

    @Override
    String getType() { return "Łódź"; }

    @Override
    double calculateToll() { return 0.0; } // łodzie nie płacą opłaty drogowej
}` },
    { naglowek: 'Kiedy abstract class, a kiedy interface', grafika: { plik: 'klasa-interfejs', svg: ['warstwy', {
      title: 'Co może mieć klasa abstrakcyjna, a co interfejs',
      alt: 'Klasa abstrakcyjna ma pola obiektu i konstruktor, ale można dziedziczyć tylko po jednej. Interfejs nie ma pól obiektu, za to można implementować ich wiele.',
      rows: [{ name: 'Klasa abstrakcyjna', desc: 'pola obiektu, konstruktor, metody z treścią i bez', tag: 'tylko jedna', tone: 'net' }, { name: 'Interfejs', desc: 'metody bez treści, default, static, private; stałe', tag: 'dowolnie wiele', tone: 'ok' }],
      note: 'Potrzebne wspólne pola? Klasa abstrakcyjna. Sama umiejętność? Interfejs.' }] } },
  ],
  zamiany: [
    ['W Lesson06 zobaczyłeś', 'W lekcji o polimorfizmie było widać'],
    ['to NIE to samo co interfejs (Lesson08), mimo że obie „nie da się ich utworzyć wprost”', 'to NIE to samo co interfejs (następna lekcja), mimo że obiektu żadnego z nich nie da się utworzyć wprost'],
    ['Wybierz interfejs (Lesson08)', 'Wybierz interfejs (następna lekcja)'],
    ['W Androidzie: `Activity` jest efektywnie szkieletem cyklu życia ekranu, który wypełniasz własnym kodem.', 'W aplikacjach webowych: `HttpServlet` jest abstrakcyjna, a ty przesłaniasz w niej np. `doGet()`.'],
    ['z polem boolean playing i polami title', 'z polami boolean playing i String title'],
    ['Triangle(base, height, side), Rhombus', 'Triangle(base, height, side) (trójkąt równoramienny), Rhombus'],
    ['LRUCache (usuwa najstarszy gdy pełny) i TTLCache (usuwa po 3 get\'ach)', 'LRUCache (gdy pełny, usuwa najdawniej używany) i TTLCache (w uproszczeniu: usuwa wpis po 3 odczytach)'],
    ['→ jeśli !isValid() rzuć IllegalArgumentException', '→ rzuca IllegalArgumentException, gdy isValid() zwróci false'],
  ],
  zadania: {
    3: { solution: `abstract class Base { }
class ConcreteBase extends Base { }

public static void main(String[] args) {
    // Base b = new Base(); // błąd kompilacji: Base is abstract; cannot be instantiated
    Base b = new ConcreteBase(); // wolno: powstaje obiekt zwykłej podklasy
    System.out.println("Działa przez podklasę: " + b.getClass().getSimpleName()); // ConcreteBase
}` },
    4: { solution: `abstract class Vehicle {
    void start() { System.out.println("Silnik włączony"); }
    void stop() { System.out.println("Silnik wyłączony"); }
    abstract String fuelType();
}
class GasCar extends Vehicle { String fuelType() { return "benzyna"; } }
class ElectricCar extends Vehicle { String fuelType() { return "elektryczność"; } }
class HydrogenCar extends Vehicle { String fuelType() { return "wodór"; } }

public static void main(String[] args) {
    Vehicle[] cars = { new GasCar(), new ElectricCar(), new HydrogenCar() };
    for (Vehicle v : cars) {
        System.out.println("Paliwo: " + v.fuelType());
        v.start();
        v.stop();
    }
}` },
    6: { solution: `abstract class Figure { abstract double area(); abstract double perimeter(); }
class Triangle extends Figure { // równoramienny: podstawa i dwa równe boki
    double base, height, side;
    Triangle(double base, double height, double side) { this.base = base; this.height = height; this.side = side; }
    double area() { return base * height / 2; }
    double perimeter() { return base + 2 * side; }
}
class Rhombus extends Figure {
    double diagonal1, diagonal2, side;
    Rhombus(double d1, double d2, double side) { diagonal1 = d1; diagonal2 = d2; this.side = side; }
    double area() { return diagonal1 * diagonal2 / 2; }
    double perimeter() { return 4 * side; }
}

public static void main(String[] args) {
    Figure[] figures = { new Triangle(6, 4, 5), new Rhombus(6, 8, 5) };
    for (Figure f : figures) System.out.println(f.area() + " " + f.perimeter());
    // 12.0 16.0
    // 24.0 20.0
}` },
    8: { solution: `abstract class Converter { abstract double convert(double value); }
class CelsiusToFahrenheit extends Converter { double convert(double c) { return c * 9 / 5 + 32; } }
class KgToPounds extends Converter { double convert(double kg) { return kg * 2.20462; } }
class KmToMiles extends Converter { double convert(double km) { return km * 0.621371; } }

public static void main(String[] args) {
    Converter[] converters = { new CelsiusToFahrenheit(), new KgToPounds(), new KmToMiles() };
    for (Converter c : converters) System.out.printf("%s: 20 -> %.2f%n", c.getClass().getSimpleName(), c.convert(20));
    // 68, 44.09 i 12.43
}` },
    9: { solution: `abstract class MediaPlayer {
    boolean playing;
    String title;
    MediaPlayer(String title) { this.title = title; }
    void play() { playing = true; System.out.println("Odtwarzam: " + title + " (" + getFormat() + ")"); }
    void stop() { playing = false; System.out.println("Zatrzymano: " + title); }
    abstract String getFormat();
}
class Mp3Player extends MediaPlayer { Mp3Player(String t) { super(t); } String getFormat() { return "MP3"; } }
class StreamingPlayer extends MediaPlayer { StreamingPlayer(String t) { super(t); } String getFormat() { return "strumień"; } }
class VinylPlayer extends MediaPlayer { VinylPlayer(String t) { super(t); } String getFormat() { return "winyl"; } }

public static void main(String[] args) {
    MediaPlayer[] players = { new Mp3Player("Piosenka"), new StreamingPlayer("Podcast"), new VinylPlayer("Płyta") };
    for (MediaPlayer p : players) { p.play(); p.stop(); }
}` },
    10: { solution: `abstract class Logger {
    void info(String msg) { write("[INFO] " + msg); }
    void error(String msg) { write("[ERROR] " + msg); }
    abstract void write(String formattedMsg);
}
class ConsoleLogger extends Logger { void write(String msg) { System.out.println(msg); } }
class FileLogger extends Logger {
    String path;
    FileLogger(String path) { this.path = path; }
    void write(String msg) { System.out.println("(do pliku " + path + ") " + msg); }
}

public static void main(String[] args) {
    Logger[] logs = { new ConsoleLogger(), new FileLogger("app.log") };
    for (Logger log : logs) { log.info("Start"); log.error("Błąd"); }
}` },
    11: { solution: `abstract class Report {
    final void generate() { fetchData(); processData(); format(); output(); }
    abstract void fetchData(); abstract void processData(); abstract void format(); abstract void output();
}
class SalesReport extends Report {
    int[] sales; int total; String text;
    void fetchData() { sales = new int[]{ 100, 250, 50 }; }
    void processData() { for (int s : sales) total += s; }
    void format() { text = "Sprzedaż razem: " + total + " zł"; }
    void output() { System.out.println(text); }
}
class AuditReport extends Report {
    String[] logins; int failed; String text;
    void fetchData() { logins = new String[]{ "ok", "błąd", "błąd" }; }
    void processData() { for (String l : logins) if (l.equals("błąd")) failed++; }
    void format() { text = "Nieudane logowania: " + failed; }
    void output() { System.out.println("[AUDYT] " + text); }
}

public static void main(String[] args) {
    Report[] reports = { new SalesReport(), new AuditReport() };
    for (Report r : reports) r.generate();
}` },
    12: { solution: `abstract class Game {
    final void run() { setup(); loop(); teardown(); }
    abstract void setup();
    abstract void loop();
    void teardown() { System.out.println("Gra zakończona"); }
}
class SnakeGame extends Game {
    void setup() { System.out.println("Snake: plansza gotowa"); }
    void loop() { System.out.println("Snake: wąż rośnie"); }
}
class TetrisGame extends Game {
    void setup() { System.out.println("Tetris: pusta studnia"); }
    void loop() { System.out.println("Tetris: klocki spadają"); }
    @Override void teardown() { System.out.println("Tetris: zapis wyniku"); super.teardown(); } // tylko gdy trzeba
}

public static void main(String[] args) {
    Game[] games = { new SnakeGame(), new TetrisGame() };
    for (Game g : games) g.run();
}` },
    13: { solution: `class Document { String name; Document(String n) { name = n; } void open() { System.out.println("Otwieranie: " + name); } }
abstract class DocumentFactory {
    abstract Document createDocument(String name);
    void openDocument(String name) { createDocument(name).open(); }
}
class PdfFactory extends DocumentFactory { Document createDocument(String name) { return new Document(name + ".pdf"); } }
class WordFactory extends DocumentFactory { Document createDocument(String name) { return new Document(name + ".docx"); } }

public static void main(String[] args) {
    DocumentFactory[] factories = { new PdfFactory(), new WordFactory() };
    for (DocumentFactory f : factories) f.openDocument("raport"); // raport.pdf, raport.docx
}` },
    14: { solution: `abstract class SortStrategy {
    abstract void sort(int[] arr);
    abstract String name();
    void sortAndPrint(int[] arr) { sort(arr); System.out.println(name() + ": " + java.util.Arrays.toString(arr)); }
}
class BubbleSort extends SortStrategy {
    void sort(int[] arr) {
        for (int i = 0; i < arr.length; i++)
            for (int j = 0; j < arr.length - 1 - i; j++)
                if (arr[j] > arr[j + 1]) { int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t; }
    }
    String name() { return "BubbleSort"; }
}
class SelectionSort extends SortStrategy {
    void sort(int[] arr) {
        for (int i = 0; i < arr.length; i++) {
            int min = i;
            for (int j = i + 1; j < arr.length; j++) if (arr[j] < arr[min]) min = j;
            int t = arr[i]; arr[i] = arr[min]; arr[min] = t;
        }
    }
    String name() { return "SelectionSort"; }
}
class InsertionSort extends SortStrategy {
    void sort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int x = arr[i], j = i - 1;
            while (j >= 0 && arr[j] > x) { arr[j + 1] = arr[j]; j--; }
            arr[j + 1] = x;
        }
    }
    String name() { return "InsertionSort"; }
}

public static void main(String[] args) {
    int[] data = { 5, 2, 8, 1, 9 };
    SortStrategy[] all = { new BubbleSort(), new SelectionSort(), new InsertionSort() };
    for (SortStrategy s : all) s.sortAndPrint(data.clone()); // kopia: inaczej drugi algorytm dostałby już posortowane dane
}` },
    15: { solution: `abstract class Validator<T> {
    abstract boolean isValid(T value);
    void validate(T value) { if (!isValid(value)) throw new IllegalArgumentException("Niepoprawna wartość: " + value); }
}
class PositiveNumberValidator extends Validator<Integer> { boolean isValid(Integer v) { return v != null && v > 0; } }
class NonEmptyStringValidator extends Validator<String> { boolean isValid(String s) { return s != null && !s.isBlank(); } }
class EmailValidator extends Validator<String> { boolean isValid(String s) { return s != null && s.matches("[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+"); } }

static <T> void check(Validator<T> v, T value) {
    try {
        v.validate(value);
        System.out.println("OK: " + value);
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}

public static void main(String[] args) {
    check(new PositiveNumberValidator(), 5);
    check(new PositiveNumberValidator(), -1);
    check(new NonEmptyStringValidator(), "Ala");
    check(new NonEmptyStringValidator(), "  ");
    check(new EmailValidator(), "ala@example.com");
    check(new EmailValidator(), "ala.example.com");
}` },
    16: { hint: 'print() (konkretna) woła abstrakcyjną generate(). Wspólne liczenie „od pierwszej liczby co step” może trafić do metody pomocniczej w nadklasie.', solution: `abstract class NumberRange {
    int start, end, step;
    NumberRange(int start, int end, int step) { this.start = start; this.end = end; this.step = step; }
    abstract int[] generate();
    void print() { System.out.println(getClass().getSimpleName() + ": " + java.util.Arrays.toString(generate())); }
    protected int[] from(int first) { // od first co step, aż do end
        return java.util.stream.IntStream.iterate(first, n -> n <= end, n -> n + step).toArray();
    }
}
class EvenNumbers extends NumberRange {
    EvenNumbers(int s, int e) { super(s, e, 2); }
    int[] generate() { return from(start % 2 == 0 ? start : start + 1); }
}
class OddNumbers extends NumberRange {
    OddNumbers(int s, int e) { super(s, e, 2); }
    int[] generate() { return from(start % 2 == 0 ? start + 1 : start); }
}
class Multiples extends NumberRange {
    Multiples(int s, int e, int of) { super(s, e, of); }
    int[] generate() { return from(Math.ceilDiv(start, step) * step); }
}

public static void main(String[] args) {
    NumberRange[] ranges = { new EvenNumbers(0, 20), new OddNumbers(0, 20), new Multiples(0, 20, 5) };
    for (NumberRange r : ranges) r.print();
}` },
    17: { solution: `abstract class DatabaseConnection {
    abstract void connect();
    abstract void disconnect();
    abstract boolean ping();
    void executeQuery(String sql) {
        connect();
        try {
            if (!ping()) throw new IllegalStateException("Baza nie odpowiada");
            System.out.println("SQL: " + sql);
        } finally {
            disconnect(); // także po błędzie
        }
    }
}
class MySQLConnection extends DatabaseConnection {
    boolean open;
    void connect() { open = true; System.out.println("Łączenie z MySQL, port 3306"); }
    void disconnect() { open = false; System.out.println("Rozłączanie z MySQL"); }
    boolean ping() { return open; }
}
class PostgreSQLConnection extends DatabaseConnection {
    boolean open;
    void connect() { open = true; System.out.println("Łączenie z PostgreSQL, port 5432"); }
    void disconnect() { open = false; System.out.println("Rozłączanie z PostgreSQL"); }
    boolean ping() { return open; }
}
class SQLiteConnection extends DatabaseConnection {
    void connect() { System.out.println("Otwieranie pliku app.db"); }
    void disconnect() { System.out.println("Zamykanie pliku app.db"); }
    boolean ping() { return true; } // zwykły plik, nie ma serwera
}

public static void main(String[] args) {
    DatabaseConnection[] all = { new MySQLConnection(), new PostgreSQLConnection(), new SQLiteConnection() };
    for (DatabaseConnection db : all) db.executeQuery("SELECT * FROM users");
}` },
    18: { solution: `abstract class UIWidget {
    String id;
    boolean visible = true;
    UIWidget(String id) { this.id = id; }
    void show() { visible = true; }
    void hide() { visible = false; }
    boolean isVisible() { return visible; }
    abstract void render();
    abstract String getType();
}
class Button extends UIWidget { Button(String id) { super(id); } void render() { System.out.println("[ " + id + " ]"); } String getType() { return "Button"; } }
class TextField extends UIWidget { TextField(String id) { super(id); } void render() { System.out.println(id + ": ________"); } String getType() { return "TextField"; } }
class CheckBox extends UIWidget { CheckBox(String id) { super(id); } void render() { System.out.println("[x] " + id); } String getType() { return "CheckBox"; } }
class Dropdown extends UIWidget { Dropdown(String id) { super(id); } void render() { System.out.println(id + " [v]"); } String getType() { return "Dropdown"; } }

public static void main(String[] args) {
    UIWidget[] widgets = { new Button("Zapisz"), new TextField("Imię"), new CheckBox("Zgoda"), new Dropdown("Kraj") };
    widgets[2].hide();
    for (UIWidget w : widgets) {
        if (w.isVisible()) w.render();
        else System.out.println(w.getType() + " jest ukryty");
    }
}` },
    19: { solution: `abstract class Animal {
    String name;
    Animal(String name) { this.name = name; }
    abstract String sound();
    void breathe() { System.out.println(name + " oddycha"); }
}
abstract class Pet extends Animal { // sound() nadal bez treści, więc Pet też musi być abstract
    String ownerName;
    Pet(String name, String ownerName) { super(name); this.ownerName = ownerName; }
    abstract void greetOwner();
    void introduce() { System.out.println("Jestem " + name + " należący do " + ownerName); }
}
class Dog extends Pet {
    Dog(String n, String o) { super(n, o); }
    String sound() { return "Hau"; }
    void greetOwner() { System.out.println(name + " macha ogonem"); }
}
class Cat extends Pet {
    Cat(String n, String o) { super(n, o); }
    String sound() { return "Miau"; }
    void greetOwner() { System.out.println(name + " udaje, że nie widzi"); }
}

public static void main(String[] args) {
    Pet[] pets = { new Dog("Rex", "Ala"), new Cat("Mruczek", "Olek") };
    for (Pet p : pets) { p.introduce(); p.breathe(); System.out.println(p.sound()); p.greetOwner(); }
}` },
    20: { solution: `abstract class PipelineStep {
    private PipelineStep next;
    abstract String process(String input);
    PipelineStep then(PipelineStep next) { this.next = next; return next; } // zwraca następny krok, więc łańcuch rośnie
    String execute(String input) {
        String result = process(input);
        return next != null ? next.execute(result) : result;
    }
}
class TrimStep extends PipelineStep { String process(String s) { return s.trim(); } }
class UpperCaseStep extends PipelineStep { String process(String s) { return s.toUpperCase(); } }
class ReplaceSpacesStep extends PipelineStep {
    String with;
    ReplaceSpacesStep(String with) { this.with = with; }
    String process(String s) { return s.replace(" ", with); }
}
class AddPrefixStep extends PipelineStep {
    String prefix;
    AddPrefixStep(String prefix) { this.prefix = prefix; }
    String process(String s) { return prefix + s; }
}

public static void main(String[] args) {
    PipelineStep first = new TrimStep();
    first.then(new UpperCaseStep()).then(new ReplaceSpacesStep("_")).then(new AddPrefixStep("ID:"));
    System.out.println(first.execute(" hello world ")); // ID:HELLO_WORLD
}` },
    21: { solution: `abstract class Command {
    private boolean executed;
    protected final StringBuilder doc;
    Command(StringBuilder doc) { this.doc = doc; }
    abstract void execute();
    abstract void undo();
    boolean wasExecuted() { return executed; }
    void setExecuted(boolean value) { executed = value; }
}
class AddTextCommand extends Command {
    String text;
    AddTextCommand(StringBuilder doc, String text) { super(doc); this.text = text; }
    void execute() { doc.append(text); }
    void undo() { doc.setLength(doc.length() - text.length()); }
}
class DeleteTextCommand extends Command { // usuwa count znaków z końca
    int count; String deleted;
    DeleteTextCommand(StringBuilder doc, int count) { super(doc); this.count = count; }
    void execute() { deleted = doc.substring(doc.length() - count); doc.setLength(doc.length() - count); }
    void undo() { doc.append(deleted); }
}
class FormatTextCommand extends Command { // zamienia tekst na wielkie litery
    String before;
    FormatTextCommand(StringBuilder doc) { super(doc); }
    void execute() { before = doc.toString(); doc.setLength(0); doc.append(before.toUpperCase()); }
    void undo() { doc.setLength(0); doc.append(before); }
}
class CommandHistory {
    private final Command[] history = new Command[10];
    private int size;
    void run(Command c) { c.execute(); c.setExecuted(true); history[size++] = c; }
    void undoLast() {
        if (size == 0) return;
        Command c = history[--size];
        history[size] = null;
        c.undo();
        c.setExecuted(false);
    }
}

public static void main(String[] args) {
    StringBuilder doc = new StringBuilder();
    CommandHistory h = new CommandHistory();
    h.run(new AddTextCommand(doc, "Ala ma kota"));
    h.run(new DeleteTextCommand(doc, 5));
    Command format = new FormatTextCommand(doc);
    h.run(format);
    System.out.println(doc); // ALA MA
    h.undoLast();
    System.out.println(doc + ", format wykonany: " + format.wasExecuted()); // Ala ma, format wykonany: false
    h.undoLast();
    System.out.println(doc); // Ala ma kota
}` },
    22: { solution: `abstract class Repository<T> {
    abstract void save(T item);
    abstract T findById(int id);
    abstract void delete(int id);
    void saveAndLog(T item) { save(item); System.out.println("Saved: " + item); }
}
record User(int id, String name) { }
record Product(int id, String title) { }
class UserRepository extends Repository<User> {
    private final User[] users = new User[100]; // id jest indeksem
    void save(User u) { users[u.id()] = u; }
    User findById(int id) { return users[id]; }
    void delete(int id) { users[id] = null; }
}
class ProductRepository extends Repository<Product> {
    private final Product[] products = new Product[100];
    void save(Product p) { products[p.id()] = p; }
    Product findById(int id) { return products[id]; }
    void delete(int id) { products[id] = null; }
}

public static void main(String[] args) {
    UserRepository users = new UserRepository();
    users.saveAndLog(new User(1, "Jan Kowalski"));
    System.out.println(users.findById(1).name()); // Jan Kowalski
    users.delete(1);
    System.out.println(users.findById(1)); // null
    new ProductRepository().saveAndLog(new Product(7, "Książka"));
}` },
    23: { solution: `abstract class EventListener {
    abstract void onEvent(String eventType, Object data);
    abstract String[] getListenedTypes();
    boolean listensTo(String type) {
        for (String t : getListenedTypes()) if (t.equals(type)) return true;
        return false;
    }
}
class ClickListener extends EventListener {
    void onEvent(String type, Object data) { System.out.println("Kliknięto: " + data); }
    String[] getListenedTypes() { return new String[]{ "click" }; }
}
class KeyListener extends EventListener {
    void onEvent(String type, Object data) { System.out.println("Klawisz (" + type + "): " + data); }
    String[] getListenedTypes() { return new String[]{ "keydown", "keyup" }; }
}
class EventBus {
    private final java.util.List<EventListener> listeners = new java.util.ArrayList<>();
    void subscribe(EventListener l) { listeners.add(l); }
    void emit(String type, Object data) {
        for (EventListener l : listeners) if (l.listensTo(type)) l.onEvent(type, data);
    }
}

public static void main(String[] args) {
    EventBus bus = new EventBus();
    bus.subscribe(new ClickListener());
    bus.subscribe(new KeyListener());
    bus.emit("click", "przycisk1");
    bus.emit("keydown", "Enter");
    bus.emit("scroll", 120); // nikt nie nasłuchuje, więc nic się nie dzieje
}` },
    24: { hint: 'self() zwraca this jako T, dzięki czemu where() i limit() z klasy bazowej oddają typ KONKRETNEJ podklasy i łańcuch wywołań się nie urywa.', solution: `abstract class QueryBuilder<T extends QueryBuilder<T>> {
    protected String conditions = "";
    protected String limit = "";
    abstract T self();
    abstract String build();
    T where(String condition) {
        conditions += (conditions.isEmpty() ? " WHERE " : " AND ") + condition;
        return self();
    }
    T limit(int n) { limit = " LIMIT " + n; return self(); }
}
class SelectBuilder extends QueryBuilder<SelectBuilder> {
    private String columns = "*", table;
    SelectBuilder self() { return this; }
    SelectBuilder select(String columns) { this.columns = columns; return this; }
    SelectBuilder from(String table) { this.table = table; return this; }
    String build() { return "SELECT " + columns + " FROM " + table + conditions + limit; }
}
class DeleteBuilder extends QueryBuilder<DeleteBuilder> {
    private String table;
    DeleteBuilder self() { return this; }
    DeleteBuilder from(String table) { this.table = table; return this; }
    String build() { return "DELETE FROM " + table + conditions + limit; }
}

public static void main(String[] args) {
    // po where() nadal można wołać from(), bo where() zwraca SelectBuilder, a nie QueryBuilder
    System.out.println(new SelectBuilder().select("name").where("age > 18").from("users").where("active = true").limit(10).build());
    System.out.println(new DeleteBuilder().from("logs").where("id = 1").build());
    // To ćwiczenie z typów. Danych od użytkownika nigdy tak nie doklejaj: grozi to SQL injection, służy do tego PreparedStatement.
}` },
    25: { prompt: 'Abstrakcyjna klasa CompressionAlgorithm z: abstract byte[] compress(String data), abstract String decompress(byte[] data), concrete double compressionRatio(String data) → liczba bajtów oryginału podzielona przez liczbę bajtów po kompresji. Podklasy: NoCompression, RunLengthEncoding (uproszczone), ReverseObfuscation. Porównaj ratio dla tekstu "aaaaabbbbbccccc".', solution: `abstract class CompressionAlgorithm {
    abstract byte[] compress(String data);
    abstract String decompress(byte[] data);
    double compressionRatio(String data) {
        return (double) data.getBytes(java.nio.charset.StandardCharsets.UTF_8).length / compress(data).length;
    }
    protected static byte[] bytes(String s) { return s.getBytes(java.nio.charset.StandardCharsets.UTF_8); }
    protected static String text(byte[] b) { return new String(b, java.nio.charset.StandardCharsets.UTF_8); }
}
class NoCompression extends CompressionAlgorithm {
    byte[] compress(String data) { return bytes(data); }
    String decompress(byte[] data) { return text(data); }
}
class RunLengthEncoding extends CompressionAlgorithm { // aaaaa -> a5; uproszczenie: tekst wejściowy bez cyfr
    byte[] compress(String data) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < data.length(); ) {
            int j = i;
            while (j < data.length() && data.charAt(j) == data.charAt(i)) j++;
            out.append(data.charAt(i)).append(j - i);
            i = j;
        }
        return bytes(out.toString());
    }
    String decompress(byte[] data) {
        String s = text(data);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); ) {
            char c = s.charAt(i++);
            int count = 0;
            while (i < s.length() && Character.isDigit(s.charAt(i))) count = count * 10 + (s.charAt(i++) - '0');
            out.append(String.valueOf(c).repeat(count));
        }
        return out.toString();
    }
}
class ReverseObfuscation extends CompressionAlgorithm {
    byte[] compress(String data) { return bytes(new StringBuilder(data).reverse().toString()); }
    String decompress(byte[] data) { return new StringBuilder(text(data)).reverse().toString(); }
}

public static void main(String[] args) {
    String s = "aaaaabbbbbccccc";
    CompressionAlgorithm[] all = { new NoCompression(), new RunLengthEncoding(), new ReverseObfuscation() };
    for (CompressionAlgorithm a : all)
        System.out.println(a.getClass().getSimpleName() + ": " + a.compressionRatio(s) + ", odtworzone: " + a.decompress(a.compress(s)).equals(s));
    // 1.0, 2.5 (a5b5c5 to 6 bajtów zamiast 15) i 1.0
}` },
    26: { solution: `abstract class Component {
    String name;
    Component(String name) { this.name = name; }
    abstract int getSize();
    abstract void display(int depth);
}
class File extends Component {
    int size;
    File(String name, int size) { super(name); this.size = size; }
    int getSize() { return size; }
    void display(int depth) { System.out.println("  ".repeat(depth) + name + " (" + size + ")"); }
}
class Directory extends Component {
    Component[] children;
    Directory(String name, Component... children) { super(name); this.children = children; }
    int getSize() { int total = 0; for (Component c : children) total += c.getSize(); return total; }
    void display(int depth) {
        System.out.println("  ".repeat(depth) + name + "/ (" + getSize() + ")");
        for (Component c : children) c.display(depth + 1);
    }
}

public static void main(String[] args) {
    Directory photos = new Directory("zdjęcia", new File("kot.jpg", 300), new File("pies.jpg", 200));
    Directory root = new Directory("dom", new File("notatki.txt", 100), photos);
    root.display(0);
    System.out.println("Razem: " + root.getSize()); // 600
}` },
    27: { hint: 'getOrCompute() (konkretna) woła abstrakcyjną get() i zwraca wartość domyślną, gdy klucza nie ma. LRU: trzymaj wpisy od najdawniej do ostatnio używanego i przy odczycie przesuwaj na koniec.', solution: `abstract class Cache<K, V> {
    protected final Object[] keys, values;
    protected int size;
    Cache(int capacity) { keys = new Object[capacity]; values = new Object[capacity]; }
    abstract void put(K key, V value);
    abstract V get(K key);
    abstract void evict(K key);
    abstract int size();
    V getOrCompute(K key, V defaultValue) { V v = get(key); return v != null ? v : defaultValue; }

    protected int indexOf(Object key) { for (int i = 0; i < size; i++) if (keys[i].equals(key)) return i; return -1; }
    protected void removeAt(int i) { // pozostałe wpisy przesuwają się w lewo
        for (int j = i; j < size - 1; j++) { keys[j] = keys[j + 1]; values[j] = values[j + 1]; }
        size--;
        keys[size] = null; values[size] = null;
    }
}
class LRUCache<K, V> extends Cache<K, V> { // [0] = najdawniej używany, koniec = ostatnio używany
    LRUCache(int capacity) { super(capacity); }
    void put(K key, V value) {
        evict(key);
        if (size == keys.length) removeAt(0);
        keys[size] = key; values[size++] = value;
    }
    @SuppressWarnings("unchecked")
    V get(K key) {
        int i = indexOf(key);
        if (i < 0) return null;
        V v = (V) values[i];
        removeAt(i);
        keys[size] = key; values[size++] = v; // na koniec, bo właśnie użyty
        return v;
    }
    void evict(K key) { int i = indexOf(key); if (i >= 0) removeAt(i); }
    int size() { return size; }
}
class TTLCache<K, V> extends Cache<K, V> { // po trzecim odczycie wpis znika
    private final int[] reads;
    TTLCache(int capacity) { super(capacity); reads = new int[capacity]; }
    void put(K key, V value) {
        evict(key);
        if (size == keys.length) evictAt(0);
        reads[size] = 0; keys[size] = key; values[size++] = value;
    }
    @SuppressWarnings("unchecked")
    V get(K key) {
        int i = indexOf(key);
        if (i < 0) return null;
        V v = (V) values[i];
        if (++reads[i] == 3) evictAt(i);
        return v;
    }
    void evict(K key) { int i = indexOf(key); if (i >= 0) evictAt(i); }
    private void evictAt(int i) { for (int j = i; j < size - 1; j++) reads[j] = reads[j + 1]; removeAt(i); }
    int size() { return size; }
}

public static void main(String[] args) {
    Cache<String, Integer> lru = new LRUCache<>(2);
    lru.put("a", 1); lru.put("b", 2);
    lru.get("a");      // teraz najdawniej używany jest b
    lru.put("c", 3);   // więc wypada b
    System.out.println(lru.getOrCompute("a", -1) + " " + lru.getOrCompute("b", -1) + " " + lru.size()); // 1 -1 2

    Cache<String, Integer> ttl = new TTLCache<>(2);
    ttl.put("x", 9);
    for (int i = 0; i < 4; i++) System.out.print(ttl.getOrCompute("x", -1) + " "); // 9 9 9 -1
    System.out.println();
}` },
    28: { solution: `abstract class NetworkProtocol {
    final void communicate(String message) {
        handshake();
        send(message);
        System.out.println("Odpowiedź: " + receive());
        close();
    }
    abstract void handshake(); abstract void send(String msg); abstract String receive(); abstract void close();
}
class HttpProtocol extends NetworkProtocol {
    void handshake() { System.out.println("HTTP: połączenie TCP"); }
    void send(String msg) { System.out.println("HTTP: żądanie " + msg); }
    String receive() { return "200 OK"; }
    void close() { System.out.println("HTTP: koniec"); }
}
class WebSocketProtocol extends NetworkProtocol {
    void handshake() { System.out.println("WebSocket: żądanie Upgrade, odpowiedź 101"); }
    void send(String msg) { System.out.println("WebSocket: ramka tekstowa " + msg); }
    String receive() { return "ramka tekstowa"; }
    void close() { System.out.println("WebSocket: ramka Close"); }
}
class GrpcProtocol extends NetworkProtocol {
    void handshake() { System.out.println("gRPC: połączenie HTTP/2"); }
    void send(String msg) { System.out.println("gRPC: wiadomość Protobuf " + msg); }
    String receive() { return "status OK"; }
    void close() { System.out.println("gRPC: zamknięcie kanału"); }
}

public static void main(String[] args) {
    NetworkProtocol[] all = { new HttpProtocol(), new WebSocketProtocol(), new GrpcProtocol() };
    for (NetworkProtocol p : all) p.communicate("cześć");
}` },
    29: { solution: `abstract class TreeNode {
    int value;
    TreeNode(int value) { this.value = value; }
    abstract int count();
    abstract int sum();
    abstract int depth();
    abstract void print(int indent);
}
class Leaf extends TreeNode {
    Leaf(int v) { super(v); }
    int count() { return 1; }
    int sum() { return value; }
    int depth() { return 1; }
    void print(int indent) { System.out.println(" ".repeat(indent) + value); }
}
class Branch extends TreeNode {
    TreeNode left, right;
    Branch(int v, TreeNode l, TreeNode r) { super(v); left = l; right = r; }
    int count() { return 1 + left.count() + right.count(); }
    int sum() { return value + left.sum() + right.sum(); }
    int depth() { return 1 + Math.max(left.depth(), right.depth()); }
    void print(int indent) {
        System.out.println(" ".repeat(indent) + value);
        left.print(indent + 2);
        right.print(indent + 2);
    }
}

public static void main(String[] args) {
    TreeNode tree = new Branch(1, new Branch(2, new Leaf(4), new Leaf(5)), new Leaf(3));
    tree.print(0);
    System.out.println(tree.count() + " " + tree.sum() + " " + tree.depth()); // 5 15 3
}` },
    30: { prompt: 'Zaprojektuj uproszczoną maszynę Turinga: abstract class TuringMachine z: abstract char[] getAlphabet(), abstract void transition(char symbol), concrete void run(char[] tape). run() stawia głowicę na pierwszym znaku i powtarza transition() dla znaku pod głowicą, aż maszyna się zatrzyma; transition() może zmienić znak i przesunąć głowicę. Podklasy: BinaryIncrementer (dodaje 1 do liczby binarnej), PalindromeChecker. Przetestuj każdą maszynę.', hint: 'Taśma, pozycja głowicy i flaga halted są wspólne, więc trzymaj je w nadklasie. Dodawanie: idź do końca, wracaj zamieniając 1 na 0, a pierwsze 0 zamień na 1.', solution: `abstract class TuringMachine {
    static final char BLANK = '_';
    protected char[] tape;
    protected int head;
    protected boolean halted;
    abstract char[] getAlphabet();
    abstract void transition(char symbol); // jeden krok maszyny
    void run(char[] input) {
        for (char c : input)
            if (new String(getAlphabet()).indexOf(c) < 0) throw new IllegalArgumentException("Nieznany symbol: " + c);
        tape = new char[input.length + 2]; // po jednym pustym polu z każdej strony
        java.util.Arrays.fill(tape, BLANK);
        System.arraycopy(input, 0, tape, 1, input.length);
        head = 1;
        halted = false;
        while (!halted) transition(tape[head]);
    }
    String result() { return new String(tape).replace("_", ""); }
}
class BinaryIncrementer extends TuringMachine {
    private boolean adding;
    char[] getAlphabet() { return new char[]{ '0', '1' }; }
    void transition(char symbol) {
        if (!adding) {                      // etap 1: jedź do końca liczby
            if (symbol == BLANK) { adding = true; head--; } else head++;
        } else if (symbol == '1') {         // etap 2: 1 + 1 = 0 i przeniesienie w lewo
            tape[head--] = '0';
        } else {                            // 0 albo puste pole: wpisz 1 i koniec
            tape[head] = '1';
            adding = false;
            halted = true;
        }
    }
}
class PalindromeChecker extends TuringMachine {
    private String state = "START";
    private char remembered;
    boolean accepted;
    char[] getAlphabet() { return new char[]{ '0', '1' }; }
    void transition(char symbol) {
        switch (state) {
            case "START" -> { // zapamiętaj i skasuj pierwszy znak
                if (symbol == BLANK) finish(true);
                else { remembered = symbol; tape[head++] = BLANK; state = "RIGHT"; }
            }
            case "RIGHT" -> { if (symbol == BLANK) { head--; state = "CHECK"; } else head++; }
            case "CHECK" -> { // ostatni znak musi być taki sam
                if (symbol == BLANK) finish(true);
                else if (symbol != remembered) finish(false);
                else { tape[head--] = BLANK; state = "LEFT"; }
            }
            case "LEFT" -> { if (symbol == BLANK) { head++; state = "START"; } else head--; }
        }
    }
    private void finish(boolean result) { accepted = result; halted = true; state = "START"; }
}

public static void main(String[] args) {
    BinaryIncrementer inc = new BinaryIncrementer();
    for (String s : new String[]{ "1011", "111", "0" }) {
        inc.run(s.toCharArray());
        System.out.println(s + " + 1 = " + inc.result()); // 1100, 1000, 1
    }
    PalindromeChecker pc = new PalindromeChecker();
    for (String s : new String[]{ "1001", "10101", "1101" }) {
        pc.run(s.toCharArray());
        System.out.println(s + ": " + pc.accepted); // true, true, false
    }
}` },
  },
  quiz: {
    1: Q('B', 'abstract class Shape { }. Co się stanie przy new Shape()?', ['Powstanie pusty obiekt', 'Kod się nie skompiluje', 'Poleci wyjątek', 'Wynikiem będzie null'], 'Komunikat: Shape is abstract; cannot be instantiated. Kompilator widzi słowo abstract przy klasie, więc nie czeka z tym na uruchomienie.'),
    2: Q('B', 'Który zapis to metoda abstrakcyjna?', ['double area() { }', 'abstract double area();', 'abstract double area() { }', 'double area();'], 'Słowo abstract i średnik zamiast klamr. Puste klamry w A to już treść, która nic nie robi, a przy słowie abstract klamer być nie może.'),
    3: Q('B', 'Dog dziedziczy po Animal, ale nie pisze metody abstrakcyjnej sound(). Kiedy to się skompiluje?', ['Zawsze', 'Gdy Dog też będzie abstract', 'Gdy nikt nie woła sound()', 'Gdy sound() zwraca void'], 'Zwykła klasa musi umieć wszystko, co obiecała. Klasa abstract może zostawić dług swoim podklasom, bo sama obiektów nie tworzy.'),
    4: Q('D', 'Jakie metody może mieć klasa abstrakcyjna?', ['Tylko abstrakcyjne', 'Tylko z treścią', 'Abstrakcyjne i jedną z treścią', 'Jedne i drugie, w dowolnej liczbie'], 'Na tym polega jej wartość: to, co wspólne, jest gotowe, a to, co się różni, czeka na podklasę.'),
    5: Q('C', 'Czy w klasie abstrakcyjnej można mieć zwykłe pole, np. String name?', ['Nie', 'Tylko static', 'Tak, jak w każdej klasie', 'Tylko final'], 'Każdy obiekt podklasy dostanie własne name. Tego interfejs nie potrafi: tam pola są wyłącznie stałymi.'),
    6: Q('B', 'Obiektu klasy abstrakcyjnej nie da się utworzyć. Po co jej konstruktor?', ['Nie może go mieć', 'Woła go podklasa przez super(...)', 'Woła go kompilator', 'Tylko dla porządku'], 'Obiekt podklasy zawiera też pola nadklasy i ktoś musi je ustawić. Ten konstruktor działa więc przy każdym new Dog(...).'),
    7: Q('D', 'Po ilu klasach abstrakcyjnych może bezpośrednio dziedziczyć jedna klasa?', ['Po dowolnej liczbie', 'Po dwóch', 'Po żadnej', 'Po jednej'], 'extends przyjmuje jedną klasę, abstrakcyjną czy nie. Gdy potrzebujesz kilku typów naraz, sięgnij po interfejsy.'),
    8: Q('B', 'Co wypisze:', ['Pojazd', 'Typ: Ciężarówka', 'Typ: null', 'Błąd kompilacji'], 'Treść opis() pochodzi z Pojazd, ale typ() wybiera obiekt, a to Ciezarowka. Kompilator się zgadza, bo wie, że każda zwykła podklasa typ() dostarczy.', M('abstract class Pojazd {\n    abstract String typ();\n    void opis() { System.out.println("Typ: " + typ()); }\n}\nclass Ciezarowka extends Pojazd {\n    String typ() { return "Ciężarówka"; }\n}', 'Pojazd p = new Ciezarowka();\np.opis();')),
    9: Q('C', 'Klasa jest abstract, ale nie ma ani jednej metody abstrakcyjnej. Czy to poprawne?', ['Nie, musi mieć choć jedną', 'Tak, ale wtedy wolno użyć new', 'Tak, i nadal nie wolno użyć new', 'Nie, chyba że jest pusta'], 'Czasem chodzi tylko o to, by nikt nie tworzył obiektów wprost. Tak zrobiono HttpServlet: przesłaniasz w nim doGet() albo doPost(), zależnie od potrzeb.'),
    10: Q('B', 'Co by poszło źle, gdyby Java pozwalała na new Shape() z abstrakcyjną area()?', ['Zabrakłoby pamięci', 'Wywołanie area() nie miałoby czego wykonać', 'Dwa obiekty miałyby ten sam adres', 'Nic, to tylko umowa'], 'Taki obiekt byłby formularzem z pustym polem. Zakaz daje pewność, że każdy istniejący obiekt umie wszystkie swoje metody.'),
    11: Q('C', 'MediaPlayer ma play(), stop() i getFormat(). Która z nich powinna być abstrakcyjna?', ['play()', 'stop()', 'getFormat()', 'Wszystkie trzy'], 'Start i stop wyglądają tak samo w każdym odtwarzaczu, a format każdy ma inny. Wspólne pisz w nadklasie, różne zostaw podklasom.'),
    12: Q('B', 'Klasa abstrakcyjna ma zwykłą metodę stop() z treścią. Czy podklasa może ją przesłonić?', ['Nie, tylko metody abstrakcyjne', 'Tak, ale nie musi', 'Tak, i musi', 'Tylko gdy stop() jest static'], 'Obowiązek dotyczy metod bez treści. Zwykłą metodę podklasa bierze taką, jaka jest, albo pisze własną, chyba że blokuje to final.'),
    13: Q('D', 'Logger ma gotowe info() i error(), a abstrakcyjne tylko write(). Chcesz zmienić [INFO] na [INFORMACJA]. Ile klas poprawisz?', ['Wszystkie podklasy', 'Każdą, która woła info()', 'Żadnej, nie da się', 'Jedną: Logger'], 'Wygląd komunikatu zapisano raz, a podklasy decydują tylko, dokąd on trafi. Przy kopiach w każdej podklasie łatwo byłoby którąś pominąć.'),
    14: Q('A', 'Metoda pobierz() z klasy abstrakcyjnej ma słowo abstract i klamry { }. Co powie kompilator?', ['abstract methods cannot have a body', 'Nic, treść zostanie pominięta', 'missing return statement', 'Nic, klamry są obowiązkowe'], 'Albo obietnica, albo treść. Jeśli chcesz dać wersję domyślną, usuń słowo abstract: podklasa będzie mogła ją zmienić, ale nie będzie musiała.'),
    15: Q('B', 'Czy zwykła metoda w klasie abstrakcyjnej może być private?', ['Nie, podklasy muszą ją widzieć', 'Tak, jako pomocnicza wewnątrz klasy', 'Tylko gdy jest też abstract', 'Tylko gdy jest static'], 'Pomaga innym metodom tej samej klasy. Zakaz dotyczy tylko pary private i abstract: podklasa nie napisałaby metody, której nie widzi.'),
    16: Q('B', 'Dlaczego communicate(), która woła cztery kroki po kolei, jest final?', ['Żeby działała szybciej', 'Żeby podklasa nie zmieniła kolejności', 'Bo wymaga tego klasa abstrakcyjna', 'Żeby nie dało się jej wywołać'], 'Podklasa pisze same kroki, a całość zostaje nietykalna. Bez final mogłaby np. wysłać dane przed powitaniem.'),
    17: Q('C', 'Co wypisze:', ['Cześć,', 'Błąd kompilacji', 'Cześć, Ola!', 'null'], 'Metoda publiczna woła prywatną z tej samej klasy, a prywatna woła abstrakcyjną. Dopiero ta ostatnia trafia do podklasy.', M('abstract class Powitanie {\n    abstract String imie();\n    private String zbuduj() { return "Cześć, " + imie() + "!"; }\n    void pokaz() { System.out.println(zbuduj()); }\n}\nclass DlaOli extends Powitanie {\n    String imie() { return "Ola"; }\n}', 'new DlaOli().pokaz();')),
    18: Q('C', 'Repository<T> ma abstrakcyjną save(T item). Co musi napisać UserRepository extends Repository<User>?', ['save(T item)', 'save(Object item)', 'save(User item)', 'Nic, T wystarczy'], 'Podklasa podała, czym jest T, więc w jej metodach w to miejsce wchodzi User. Próba zapisania produktu nie przejdzie kompilacji.'),
    19: Q('D', 'UIWidget ma abstrakcyjną render(). Są cztery zwykłe podklasy wprost pod nią. Ile razy trzeba napisać render()?', ['Raz, w UIWidget', 'Ani razu', 'Zależy od liczby obiektów', 'Cztery razy, po jednej w każdej'], 'Metody abstrakcyjnej nie ma skąd odziedziczyć gotowej. Gdyby dwie podklasy miały mieć tę samą wersję, wstaw nad nie wspólną klasę.'),
    20: Q('B', 'Dziesięć klas ma tę samą metodę formatuj() i to samo pole separator. Co zrobić?', ['Zostawić, kopie są szybsze', 'Przenieść pole i metodę do wspólnej nadklasy', 'Zmienić wszystko na static', 'Połączyć dziesięć klas w jedną'], 'Poprawka błędu będzie wtedy w jednym miejscu. Interfejs z metodą default pomógłby tylko przy samej metodzie, bo pola obiektu mieć nie może.'),
    21: Q('A', 'Czy class Kaczka extends Ptak, Plywak skompiluje się, gdy obie nadklasy są abstrakcyjne?', ['Nie', 'Tak', 'Tak, jeśli nie mają pól', 'Tak, jeśli Kaczka też jest abstract'], 'Po extends stoi jedna klasa i abstract tego nie zmienia. Jeśli Plywak to tylko umiejętność, zrób z niego interfejs.'),
    22: Q('A', 'Ile interfejsów może implementować jedna klasa?', ['Dowolnie wiele', 'Jeden', 'Dwa', 'Tyle, ile ma metod'], 'Wymieniasz je po przecinku: implements Latajacy, Plywajacy. String też ma ich kilka, m.in. Comparable i CharSequence.'),
    23: Q('C', 'W interfejsie zapisano int MAX = 10; Czym jest MAX?', ['Polem każdego obiektu', 'Zmienną prywatną', 'Stałą: public static final', 'Błędem, interfejs nie ma pól'], 'Trzy słowa dopisuje kompilator. Próba MAX = 20 się nie skompiluje, więc licznika ani imienia tak nie przechowasz.'),
    24: Q('C', 'Wszystkie konta mają saldo i tę samą metodę wplac(), a odsetki liczą różnie. Co wybrać na wspólny typ?', ['Interfejs', 'Trzy osobne klasy', 'Klasę abstrakcyjną', 'Klasę final'], 'Rozstrzyga saldo, czyli wspólne pole obiektu. odsetki() zostaje abstrakcyjna, a wplac() piszesz raz.'),
    25: Q('A', 'Kaczka, samolot i dron potrafią latać, a poza tym nic ich nie łączy. Co wybrać?', ['Interfejs Latajacy', 'Klasę abstrakcyjną Latajacy', 'Klasę Kaczka jako nadklasę', 'Nic, nie da się ich połączyć'], 'Wspólna jest umiejętność, a nie budowa. Każda z tych klas może wtedy mieć własną nadklasę, bo interfejs nie zajmuje jedynego miejsca po extends.'),
    26: Q('B', 'Czy zapis abstract class A extends B implements C, D jest poprawny?', ['Nie, trzeba wybrać jedno', 'Tak', 'Tak, ale z jednym interfejsem', 'Nie, abstract wyklucza implements'], 'Zasady są te same co w zwykłej klasie: jedna nadklasa, wiele interfejsów. Kolejność też jest stała, najpierw extends.'),
    27: Q('B', 'Klasa abstrakcyjna implementuje interfejs z trzema metodami, a pisze jedną. Co z resztą?', ['Błąd kompilacji', 'Musi je napisać zwykła podklasa', 'Dostaną pustą treść', 'Znikają z interfejsu'], 'Dług przechodzi w dół, aż do pierwszej zwykłej klasy. Tam kompilator sprawdzi, czy niczego nie brakuje.'),
    28: Q('A', 'Od której wersji Javy interfejs może mieć prywatne metody z treścią?', ['Od 9', 'Od 5', 'Od 1.0', 'Nie może ich mieć'], 'Dodano je, gdy metody default z Javy 8 zaczęły powtarzać ten sam kod. Klasy abstrakcyjne miały metody prywatne od początku.'),
    29: Q('D', 'Pole balance w klasie abstrakcyjnej jest protected. Kto może go użyć wprost?', ['Tylko klasa abstrakcyjna', 'Każda klasa w programie', 'Tylko podklasy, nikt więcej', 'Podklasy i klasy z tego samego pakietu'], 'Ten pakiet łatwo przeoczyć. Jeśli podklasa mogłaby zepsuć saldo, lepiej zrobić pole private i dać jej metodę, która pilnuje reguł.'),
    30: Q('D', 'Co łączy klasę abstrakcyjną i interfejs?', ['Oba mają konstruktor', 'Oba mogą mieć pola obiektu', 'Po obu dziedziczy się tylko raz', 'Oba mogą być typem zmiennej dla różnych klas'], 'Pętla po Shape[] działa tak samo, czy Shape jest klasą abstrakcyjną, czy interfejsem. Różnice zaczynają się przy polach i liczbie nadtypów.'),
    31: Q('A', 'Co wypisze:', ['50 100', '150 150', '100 100', '150 0'], 'Każde konto ma własne saldo, choć pole zapisano raz, w nadklasie. Wypłata z a nie rusza b.', M('abstract class Konto {\n    protected int saldo = 100;\n    void wyplac(int ile) { saldo -= ile; }\n}\nclass Osobiste extends Konto { }', 'Konto a = new Osobiste();\nKonto b = new Osobiste();\na.wyplac(50);\nSystem.out.println(a.saldo + " " + b.saldo);')),
    32: Q('D', 'Piszesz własną listę tylko do odczytu przez extends AbstractList<String>. Ile metod musisz napisać?', ['Wszystkie z interfejsu List', 'Żadnej', 'Tylko size()', 'Dwie: get(int) i size()'], 'Resztę, np. contains() i przechodzenie pętlą, AbstractList zbudował na tych dwóch. To tzw. szkielet implementacji: interfejs, a pod nim prawie gotowa klasa.'),
    33: Q('C', 'Interfejsy mają od Javy 8 metody default z treścią. Do czego klasa abstrakcyjna nadal jest potrzebna?', ['Do niczego', 'Do metod bez treści', 'Do wspólnych pól i konstruktora', 'Do dziedziczenia po wielu typach'], 'Metoda default może korzystać tylko z innych metod, nie ma gdzie zapamiętać danych obiektu.'),
    34: Q('B', 'Które zdanie najlepiej pasuje do klasy abstrakcyjnej, a nie do interfejsu?', ['„Pies potrafi pływać”', '„Pies jest zwierzęciem i jak każde ma imię”', '„Psa da się porównać z psem”', '„Psa da się zapisać do pliku”'], '„Jest czymś” i wspólna cecha to klasa. „Potrafi” i „da się” to umiejętności, stąd nazwy interfejsów Comparable i Serializable.'),
    35: Q('A', 'Nadklasa ma final export(), która woła kolejno abstrakcyjne kroki. Jak się nazywa ten wzorzec?', ['Template Method', 'Singleton', 'Observer', 'Builder'], 'Czyli metoda szablonowa. Szablon jest jeden, w nadklasie, a każda podklasa wypełnia go po swojemu.'),
    36: Q('C', 'Autor zapomniał o final przy metodzie szablonowej. Co się stanie?', ['Kod się nie skompiluje', 'Kroki przestaną działać', 'Podklasa będzie mogła podmienić cały szablon', 'Nic, final dodaje się samo'], 'Wszystko będzie działać do dnia, gdy ktoś napisze własne export() i pominie zamknięcie pliku. final to zabezpieczenie, nie wymóg języka.'),
    37: Q('B', 'Co wypisze:', ['[1;2;]', '1;2;', '[1,2,]', 'Błąd kompilacji'], 'Kolejność ustala eksport(), a same znaki dają podklasy. Csv zostawia początek i koniec puste, więc nawiasów nie ma.', M('abstract class Eksport {\n    final void eksport(int[] t) {\n        System.out.print(poczatek());\n        for (int x : t) System.out.print(x + znak());\n        System.out.println(koniec());\n    }\n    String poczatek() { return ""; }\n    String koniec() { return ""; }\n    abstract String znak();\n}\nclass Csv extends Eksport { String znak() { return ";"; } }\nclass Json extends Eksport {\n    String znak() { return ","; }\n    String poczatek() { return "["; }\n    String koniec() { return "]"; }\n}', 'Eksport e = new Csv();\ne.eksport(new int[]{ 1, 2 });')),
    38: Q('A', 'closeFile() w szablonie ma gotową treść i nie jest final. Jak się nazywa taki krok?', ['Zaczep (hook): można go zmienić', 'Krok obowiązkowy', 'Konstruktor', 'Metoda statyczna'], 'Domyślna wersja zwykle wystarcza, a kto potrzebuje, przesłania. Częsty jest też zaczep z pustą treścią, np. „przed zapisem”.'),
    39: Q('B', 'Game ma abstrakcyjne setup() i loop() oraz teardown() z treścią. Co musi napisać SnakeGame?', ['Wszystkie trzy', 'setup() i loop()', 'Tylko teardown()', 'Nic'], 'Klamry przy teardown() znaczą, że wersja domyślna już jest. Snake dostaje ją w spadku.'),
    40: Q('B', 'Przed czym chroni metoda szablonowa kogoś, kto woła tylko export()?', ['Przed wolnym dyskiem', 'Przed pominięciem lub pomyleniem kroków', 'Przed błędem w writeRow()', 'Przed zbyt dużym plikiem'], 'Woła jedną metodę i nie musi pamiętać o zamknięciu pliku. Błędu w samym kroku szablon oczywiście nie naprawi.'),
    41: Q('C', 'GrpcProtocol nie ma metody handshake(), która w nadklasie jest abstrakcyjna. Kiedy się o tym dowiesz?', ['Przy pierwszym połączeniu', 'Nigdy, krok zostanie pominięty', 'Przy kompilacji', 'Po wczytaniu klasy'], 'Komunikat: GrpcProtocol is not abstract and does not override abstract method handshake(). Podaje nawet, czego brakuje, więc szukaj końca zdania.'),
    42: Q('D', '„Nie dzwoń do nas, my zadzwonimy”. Jak ta zasada wygląda w metodzie szablonowej?', ['Podklasa woła export() z każdego kroku', 'Nikt nikogo nie woła', 'main woła kroki po kolei', 'Nadklasa sama woła kroki podklasy'], 'Podklasa tylko dostarcza metody i czeka. Tak samo działa Spring: piszesz kontroler, a kiedy go uruchomić, decyduje framework.'),
    43: Q('A', 'Szablon ma cztery kroki i wszystkie są abstrakcyjne. Co to znaczy dla podklasy?', ['Musi napisać cztery metody', 'Może wybrać, które napisze', 'Nie może mieć własnych pól', 'Musi napisać też szablon'], 'Nie ma tu zaczepów, czyli kroków z wersją domyślną. Jeśli jakiś krok w większości podklas wychodzi pusty, lepiej dać mu pustą treść w nadklasie.'),
    44: Q('D', 'Które zadanie pasuje do metody szablonowej?', ['Znaleźć największą liczbę w tablicy', 'Przechować imię i wiek', 'Zapewnić jeden obiekt w programie', 'Wczytać plik, sprawdzić, zapisać: zawsze tak samo, ale różne formaty'], 'Szukaj zdania „kolejność ta sama, szczegóły inne”. B to zwykła klasa z polami, a C to Singleton.'),
    45: Q('B', 'Folder ma w środku pliki i inne foldery. Jak liczy swój rozmiar?', ['Zna rozmiar z góry', 'Woła getSize() na każdym elemencie i sumuje', 'Liczy tylko pliki, foldery pomija', 'Pyta nadklasę Component'], 'Plik poda swoją liczbę, a folder zrobi to samo piętro niżej. Nikt nie sprawdza typu. To wzorzec Composite.'),
    46: Q('A', 'Co wypisze:', ['6', '1', '5', '123'], 'Gałąź dodaje swoją wartość do wyników z obu stron: 1 + 2 + 3. Liść nie ma dzieci, więc oddaje samą wartość i na nim liczenie się kończy.', M('abstract class Wezel {\n    int v;\n    Wezel(int v) { this.v = v; }\n    abstract int suma();\n}\nclass Lisc extends Wezel {\n    Lisc(int v) { super(v); }\n    int suma() { return v; }\n}\nclass Galaz extends Wezel {\n    Wezel lewy, prawy;\n    Galaz(int v, Wezel l, Wezel p) { super(v); lewy = l; prawy = p; }\n    int suma() { return v + lewy.suma() + prawy.suma(); }\n}', 'Wezel w = new Galaz(1, new Lisc(2), new Lisc(3));\nSystem.out.println(w.suma());')),
    47: Q('A', 'LRUCache i TTLCache dziedziczą po Cache. Dlaczego evict() jest abstrakcyjna?', ['Bo każdy inaczej wybiera, co wyrzucić', 'Bo usuwanie jest wolne', 'Bo obie klasy robią to tak samo', 'Bo nie wolno usuwać z tablicy'], 'LRU wyrzuca to, czego najdłużej nikt nie używał, a TTL to, co się przeterminowało. Wspólnej treści nie da się tu napisać.'),
    48: Q('C', 'where() w klasie bazowej zwraca QueryBuilder. Dlaczego select.where("id=1").from("users") się nie kompiluje?', ['Bo where() zwraca null', 'Bo from() jest prywatna', 'Bo QueryBuilder nie ma metody from()', 'Bo nie wolno łączyć wywołań kropką'], 'Obiekt to nadal SelectBuilder, ale kompilator widzi typ wyniku. Stąd sztuczka z T self(): metoda bazowa zwraca wtedy typ podklasy.'),
    49: Q('C', 'NoCompression oddaje dane bez zmian. Czy może dziedziczyć po CompressionAlgorithm?', ['Nie, musi coś zmniejszyć', 'Nie, kompilator to wykryje', 'Tak, bo ma wymagane metody', 'Tak, ale nie wolno jej użyć'], 'Kompilator sprawdza nazwy i typy, a nie sens. Tego, co metoda ma naprawdę robić, pilnują dokumentacja i testy.'),
    50: Q('C', 'Command jest klasą abstrakcyjną z polem executed, a nie interfejsem. Co zyskują komendy?', ['Szybsze execute()', 'Brak obowiązku pisania undo()', 'Gotowe pamiętanie, czy były wykonane', 'Możliwość dziedziczenia po dwóch klasach'], 'Pole i metoda wasExecuted() są napisane raz. W interfejsie każda komenda musiałaby mieć własne pole.'),
    51: Q('D', 'listensTo(type) szuka typu na liście z abstrakcyjnej getListenedTypes(). Dlaczego sama nie jest abstrakcyjna?', ['Przez pomyłkę', 'Bo zwraca boolean', 'Bo jest prywatna', 'Bo szukanie wygląda wszędzie tak samo'], 'Różni się tylko lista. Zasada: niech abstrakcyjne będzie jak najmniej, a reszta niech z tego korzysta.'),
    52: Q('A', 'Wspólna run() przesuwa się po taśmie i woła transition(). Dwie maszyny robią zupełnie co innego. Gdzie jest ta różnica?', ['W transition() każdej podklasy', 'W run()', 'W nazwie klasy', 'W kolejności obiektów w tablicy'], 'Silnik jest jeden, a reguły są wymienne. Tak samo ten sam odtwarzacz gra różne płyty.'),
    53: Q('C', 'Kod zamówień używa zmiennej typu Repository<User>. Dane z tablicy przenosisz do bazy. Co zmienisz w kodzie zamówień?', ['Każde wywołanie save()', 'Wszystkie metody findById()', 'Nic, podasz tylko inny obiekt', 'Trzeba napisać go od nowa'], 'Zna on obietnicę, a nie sposób przechowywania. W testach możesz mu podać wersję z tablicą i nie potrzebujesz bazy.'),
    54: Q('D', 'Po czym poznać, że metoda powinna być abstrakcyjna?', ['Jest długa', 'Zwraca void', 'Jest często wołana', 'Każda podklasa musi ją mieć, ale inną'], 'Oba warunki są ważne. Jeśli treść jest wspólna, napisz ją w nadklasie, a jeśli potrzebuje jej jedna podklasa, niech zostanie tylko tam.'),
    55: Q('D', 'Person ma tylko konstruktor Person(String name). Student nie woła super(...). Co się stanie?', ['name będzie null', 'Java wymyśli imię', 'Poleci wyjątek przy new Student()', 'Kod się nie skompiluje'], 'Kompilator dopisuje samo super(), a takiego konstruktora w Person nie ma. To, że Person jest abstrakcyjna, niczego tu nie zmienia.'),
    56: Q('C', 'Czy metoda może być naraz private i abstract?', ['Tak, zwykły przypadek', 'Tak, w klasie z jedną podklasą', 'Nie, bo podklasa jej nie widzi', 'Nie, chyba że zwraca void'], 'abstract mówi „napisz mnie”, a private „nie zaglądaj”. Komunikat: illegal combination of modifiers: abstract and private.'),
    57: Q('A', 'Czy metoda może być naraz static i abstract?', ['Nie, bo static nie wybiera wersji po obiekcie', 'Tak, wywołasz ją przez nazwę klasy', 'Tak, jeśli zwraca void', 'Nie, bo static musi być private'], 'Metodę static woła się bez obiektu, np. Shape.area(). Nie byłoby wtedy wiadomo, do której podklasy pójść po treść.'),
    58: Q('A', 'Czy metoda może być naraz final i abstract?', ['Nie, jedno zabrania tego, czego drugie żąda', 'Tak, gdy klasa jest final', 'Tak, to wzorzec Template Method', 'Tak, ale nie da się jej wywołać'], 'final: nikt mnie nie zmieni. abstract: ktoś musi mnie napisać. W Template Method final jest szablon, a abstrakcyjne są kroki, to różne metody.'),
    59: Q('B', 'Klasa abstrakcyjna ma tylko prywatny konstruktor. Kto może po niej dziedziczyć?', ['Każdy', 'Klasy zapisane w jej wnętrzu', 'Klasy z tego samego pakietu', 'Nikt, to błąd kompilacji'], 'Tylko one dosięgną super(). Tak robiono zamkniętą listę podtypów, zanim Java 17 dała słowo sealed.'),
    60: Q('C', 'describe() w Shape używa getClass().getSimpleName(). Co wypisze dla new Square(4)?', ['Shape', 'Object', 'Square', 'class Square'], 'getClass() pyta obiekt, a nie klasę, w której stoi kod. Nowa figura od razu przedstawi się właściwie. Napis „class Square” dałoby samo getClass().'),
    61: Q('A', 'Czy klasa abstrakcyjna może mieć public static void main(String[] args) i dać się uruchomić?', ['Tak, static nie potrzebuje obiektu', 'Nie, kod się nie skompiluje', 'Tak, ale JVM utworzy jej obiekt', 'Nie, poleci wyjątek przy starcie'], 'JVM woła wtedy metodę klasy, bez new. Rzadko się to przydaje, ale pokazuje, że abstract blokuje tylko tworzenie obiektów.'),
    62: Q('D', 'Co z interfejsu, a co ze zwykłej klasy ma klasa abstrakcyjna?', ['Z obu nic', 'Z interfejsu pola, z klasy brak konstruktora', 'Z interfejsu wielokrotność, z klasy nazwę', 'Z interfejsu metody bez treści, z klasy pola i konstruktor'], 'Stąd określenie, że stoi pośrodku. Z klasy ma też ograniczenie: dziedziczy się po jednej.'),
    63: Q('B', 'Vehicle ma 3 metody abstrakcyjne i 3 zwykłe podklasy wprost pod sobą. Ile metod powstanie w podklasach?', ['3', '9', '6', '1'], '3 metody × 3 klasy. Czwarta podklasa to 3 metody więcej, a czwarta metoda abstrakcyjna to poprawka w każdej istniejącej podklasie.'),
    64: Q('C', 'Biblioteka ma klasę abstrakcyjną, po której dziedziczą obcy. Dodajesz do niej nową metodę abstrakcyjną. Co się stanie?', ['Nic, stare klasy ją pominą', 'Stare klasy dostaną pustą wersję', 'Stare klasy przestaną się kompilować', 'Zniknie konstruktor'], 'Każdej zabraknie tej metody. Bezpieczniej dodać zwykłą metodę z rozsądną treścią, którą można przesłonić.'),
    65: Q('B', 'Pole playing jest w abstrakcyjnej klasie MediaPlayer. Masz dwa obiekty Mp3Player. Ile jest pól playing?', ['Jedno wspólne', 'Dwa, po jednym w obiekcie', 'Trzy, bo jeszcze w klasie', 'Żadnego, klasa jest abstrakcyjna'], 'Klasa to tylko opis, a pole powstaje razem z obiektem. Jedno wspólne byłoby przy static i wtedy stop() uciszałoby oba odtwarzacze.'),
    66: Q('A', 'Co wypisze:', ['null', 'Rex', 'Błąd kompilacji', 'NullPointerException'], 'Konstruktor nadklasy działa pierwszy i woła opis() z podklasy, a tam imie nie jest jeszcze ustawione. Dlatego w konstruktorze nie wołaj metod, które podklasa pisze.', M('abstract class Zwierze {\n    Zwierze() { System.out.println(opis()); }\n    abstract String opis();\n}\nclass Pies extends Zwierze {\n    String imie;\n    Pies(String imie) { this.imie = imie; }\n    String opis() { return imie; }\n}', 'new Pies("Rex");')),
    67: Q('A', 'Figure ma abstrakcyjne area() i perimeter(). Gdzie zapiszesz wzór na pole rombu?', ['W klasie Rhombus', 'W klasie Figure', 'W metodzie main', 'W obu klasach naraz'], 'Figure mówi, że pole da się policzyć, a jak, to sprawa figury. Wzory w nadklasie oznaczałyby poprawkę przy każdym nowym kształcie.'),
    68: Q('C', 'CelsiusToFahrenheit i KgToPounds mają wspólną nadklasę Converter z samą abstrakcyjną convert(double). Co byłoby tu lżejsze?', ['Klasa final', 'Dwie klasy bez wspólnego typu', 'Interfejs', 'Jedna klasa z if-ami'], 'Nadklasa nie ma pól ani gotowych metod, więc zajmuje miejsce po extends za nic. Interfejs z jedną metodą można też zapisać lambdą: c -> c * 9 / 5 + 32.'),
    69: Q('C', 'Każdy Student i Employee ma imię, a kierunek studiów ma tylko Student. Gdzie dać pola?', ['Oba w Person', 'Oba w podklasach', 'name w Person, major w Student', 'major w Person, name w Student'], 'W nadklasie trzymaj tylko to, co pasuje do wszystkich. Inaczej pracownik miałby puste pole major i ktoś by go kiedyś użył.'),
    70: Q('B', 'A i B są abstrakcyjne, C jest zwykła: C extends B, B extends A. Kto musi napisać metodę abstrakcyjną z A?', ['Koniecznie B', 'B albo C', 'I B, i C', 'Tylko A'], 'Ważne, by w C niczego nie brakowało. Jeśli B poda treść, C dostaje ją w spadku.'),
    71: Q('D', 'openDocument() woła abstrakcyjną createDocument(), a podklasa decyduje, jaki obiekt powstanie. Co to za wzorzec?', ['Singleton', 'Observer', 'Composite', 'Factory Method'], 'Czyli metoda wytwórcza: miejsce z new oddano podklasie. To jakby Template Method, w której zmienny krok tworzy obiekt.'),
    72: Q('D', 'Która metoda abstrakcyjna jest zapisana poprawnie?', ['abstract save(String s);', 'abstract void save(String s) { }', 'void abstract save(String s);', 'abstract boolean save(String s) throws IOException;'], 'Ma wszystko oprócz treści: typ wyniku, parametry, nawet throws. W A brakuje typu, w B są klamry, a w C słowa stoją w złej kolejności.'),
    73: Q('C', 'EvenNumbers i OddNumbers mają identyczną print() z Arrays.toString(generate()). Co z tym zrobić?', ['Zostawić', 'Zrobić print() abstrakcyjną', 'Przenieść print() do nadklasy', 'Usunąć generate()'], 'Różnią się tylko liczby z generate(). Ta zostaje abstrakcyjna, a wypisywanie wystarczy raz.'),
    74: Q('D', 'Shape ma abstrakcyjną area() i gotową describe(). Co musi mieć nowa klasa Hexagon?', ['Obie metody', 'Tylko describe()', 'Zmianę w Shape', 'Tylko area()'], 'describe() działa od razu, bo sama woła area(). Im więcej gotowego w nadklasie, tym mniej pracy przy nowej figurze.'),
    75: Q('D', 'Klasa abstrakcyjna ma 15 metod abstrakcyjnych. Czy to problem?', ['Tak, limit to 10', 'Tak, kod się nie skompiluje', 'Nie, im więcej, tym lepiej', 'Kompilator się zgodzi, ale podklasy będą uciążliwe'], 'Każda podklasa musi napisać wszystkie 15. Zwykle znaczy to, że klasa robi za dużo i warto ją podzielić.'),
    76: Q('B', 'Czy klasa, która dziedziczy po abstrakcyjnej, może sama być abstrakcyjna?', ['Nie, musi zamknąć listę metod', 'Tak, na dowolnie wielu piętrach', 'Tak, ale najwyżej raz', 'Tylko gdy nie dodaje metod'], 'Tak jest w Javie: AbstractList dziedziczy po AbstractCollection. Obiekty tworzysz dopiero ze zwykłej klasy, np. ArrayList.'),
    77: Q('D', 'Plik wypisuje swoją nazwę, a folder nazwę i całą zawartość. Jak zapisać display()?', ['Jedną wersją w Component z instanceof', 'Tylko w pliku', 'Jako metodę static', 'Osobno w pliku i w folderze'], 'Folder woła display() na dzieciach i nie pyta, czym są. Wersja z instanceof wymagałaby poprawki przy każdym nowym rodzaju elementu.'),
    78: Q('B', 'Podklasa z innego pakietu ma czytać name z nadklasy, a niespokrewnione klasy z tego pakietu nie. Jaki modyfikator?', ['private', 'protected', 'public', 'żaden'], 'private zamknęłoby drogę podklasie, a public otworzyło wszystkim. Bez modyfikatora pole widać tylko w pakiecie nadklasy.'),
    79: Q('D', 'EmailValidator extends Validator<String>, PositiveNumberValidator extends Validator<Integer>. Czy to poprawne?', ['Nie, T musi być jedno w programie', 'Nie, Integer nie jest typem dla T', 'Tak, ale trzeba rzutować', 'Tak, każda klasa podaje własne T'], 'Jeden sprawdza wtedy napisy, drugi liczby i kompilator nie da ich pomylić. Dla liczb wpisujesz Integer, bo int w miejsce T nie wejdzie.'),
    80: Q('A', 'Shape ma być nadklasą dla kodu z innych pakietów. Co musi być public, a co najmniej protected?', ['Klasa public, konstruktor i metody abstrakcyjne choć protected', 'Klasa protected, reszta dowolnie', 'Wystarczy klasa public', 'Wszystko musi być private'], 'Metoda abstrakcyjna bez modyfikatora jest z zewnątrz niewidoczna, więc obca klasa nie miałaby jak jej napisać. Kod się wtedy nie skompiluje.'),
    81: Q('A', 'Co klasa abstrakcyjna dodaje do zwykłego dziedziczenia?', ['Kompilator pilnuje, że podklasa napisze metodę', 'Pozwala przesłaniać metody', 'Pozwala wołać super(...)', 'Pozwala mieć zmienną typu nadklasy'], 'B, C i D działały już przy zwykłej nadklasie. Tam zapomniana metoda area() po cichu zwracała 0.0, tu kod się nie skompiluje.'),
    82: Q('B', 'Game g = wybierz(); g.run(); Co musi wiedzieć ten kod o wybranej grze?', ['Jej dokładną klasę', 'Tylko to, że jest typu Game', 'Listę jej kroków', 'Nazwę pliku'], 'run() jest w Game, a kroki dobierze sam obiekt. Metoda wybierz() może jutro zwrócić grę, której dziś nie ma.'),
    83: Q('D', 'Dodajesz ChessGame extends Game. Co trzeba zmienić w klasie Game?', ['Dopisać if do run()', 'Dodać ChessGame do listy podklas', 'Usunąć final z run()', 'Nic'], 'Nadklasa nie wie, kto po niej dziedziczy. Listę podklas trzeba prowadzić dopiero przy klasach sealed z permits.'),
    84: Q('A', 'Dwie klasy mają podobną metodę, ale zmieniają się z różnych powodów. Czy robić im wspólną nadklasę?', ['Raczej nie, podobieństwo bywa przypadkowe', 'Tak, każda powtórka jest zła', 'Tak, bo będzie szybciej', 'Nie, bo nadklasa wymaga trzech podklas'], 'Po roku nadklasa byłaby pełna wyjątków dla jednej i drugiej. Pomaga pytanie: czy to naprawdę ten sam rodzaj rzeczy?'),
    85: Q('D', 'Nadklasa ma private int licznik. Jak podklasa może go odczytać?', ['Wprost: licznik', 'Przez super.licznik', 'Nie ma sposobu', 'Metodą z nadklasy, np. getLicznik()'], 'Pole istnieje w obiekcie podklasy, tylko jej kod go nie widzi. Metoda pozwala czytać, a zmianę zostawia nadklasie.'),
    86: Q('D', 'sortAndPrint() woła sort() i name(). Dodajesz QuickSort. Co z sortAndPrint()?', ['Trzeba dopisać case', 'Trzeba ją przesłonić', 'Przestanie działać', 'Zostaje bez zmian'], 'Zna tylko dwie obietnice, a QuickSort je spełnia. Dlatego gotowa metoda powinna opierać się na metodach abstrakcyjnych, a nie na nazwach klas.'),
    87: Q('C', 'W programie są studenci i pracownicy, a „samej osoby” nigdy nie ma. Jak zapisać Person?', ['Jako zwykłą klasę', 'Jako klasę final', 'Jako klasę abstrakcyjną', 'Jako metodę'], 'Wtedy nikt przez pomyłkę nie utworzy osoby bez roli. Gdyby zwykła osoba też miała sens, np. gość, klasa powinna być zwykła.'),
    88: Q('A', 'UserRepository trzyma dane w tablicy, ProductRepository w liście. Czy mogą mieć wspólną nadklasę Repository<T>?', ['Tak, sposób przechowywania to ich sprawa', 'Nie, muszą trzymać dane tak samo', 'Tak, ale tylko z tablicą w nadklasie', 'Nie, lista i tablica się wykluczają'], 'Nadklasa wymaga save(), findById() i delete(), a o tablicy nic nie mówi. Dlatego takiego pola lepiej do niej nie wkładać.'),
    89: Q('A', 'Co wypisze:', ['brak', 'null', 'NullPointerException', 'Błąd kompilacji'], 'pobierz() z podklasy zwraca null, a gotowa metoda z nadklasy zamienia to na wartość domyślną. Każda podklasa dostaje to zabezpieczenie za darmo.', M('abstract class Schowek {\n    abstract String pobierz(String klucz);\n    String pobierzLub(String klucz, String domyslna) {\n        String v = pobierz(klucz);\n        return v != null ? v : domyslna;\n    }\n}\nclass PustySchowek extends Schowek {\n    String pobierz(String klucz) { return null; }\n}', 'System.out.println(new PustySchowek().pobierzLub("a", "brak"));')),
    90: Q('C', 'Historia ma pomieścić komendy Add, Delete i Format. Jaki typ tablicy?', ['AddTextCommand[]', 'String[]', 'Command[]', 'Trzy osobne tablice'], 'new Command[10] jest poprawne, choć Command jest abstrakcyjna: powstaje tablica z miejscami na referencje, a nie komendy.'),
    91: Q('A', 'Jedna metoda bez treści, żadnych pól. Klasa abstrakcyjna czy interfejs?', ['Interfejs, bo nie zajmuje miejsca po extends', 'Klasa abstrakcyjna, bo jest szybsza', 'Klasa abstrakcyjna, bo interfejs wymaga pól', 'Interfejs, bo metoda musi być prywatna'], 'Oba by zadziałały. Interfejs zostawia jednak klasie wolną rękę przy wyborze nadklasy i pozwala użyć lambdy.'),
    92: Q('D', 'Ten sam kod wklejono do pięciu klas i znaleziono w nim błąd. Co grozi?', ['Nic, każda kopia działa osobno', 'Kompilator wykryje różnice', 'Klasy zaczną po sobie dziedziczyć', 'Ktoś poprawi cztery miejsca, a piątego nie'], 'Kompilator nie wie, że to kopie. Wspólna metoda w nadklasie ma jedno miejsce do poprawki.'),
    93: Q('D', 'W klasie abstrakcyjnej wszystkie metody są abstrakcyjne i nie ma pól. Co warto rozważyć?', ['Dodanie losowej metody', 'Zmianę na klasę final', 'Nic, tak ma być zawsze', 'Zamianę na interfejs'], 'Nie daje podklasom nic gotowego, a zabiera im jedyne extends. Reguły „pół na pół” nie ma, liczy się to, co naprawdę jest wspólne.'),
    94: Q('A', 'Które wiersze trzeba zmienić, by przejść z MySQL na PostgreSQL: 1) DatabaseConnection db = new MySQLConnection(); 2) db.executeQuery(sql);', ['Tylko 1', 'Tylko 2', 'Oba', 'Żadnego'], 'Klasę wymienia tylko miejsce z new. Dlatego warto mieć je jedno w programie. Sam tekst zapytania czasem też wymaga poprawki, bo bazy różnią się dialektem.'),
    95: Q('C', 'Nadklasa ma abstract void zapisz(); bez throws. Czy podklasa może napisać void zapisz() throws IOException?', ['Tak, zawsze', 'Tak, bo metoda jest abstrakcyjna', 'Nie, kod się nie skompiluje', 'Tak, ale wyjątek zniknie'], 'Kto woła przez nadklasę, nie wie o wyjątku i nie mógłby się przygotować. Jeśli kroki mogą zawieść, dopisz throws już przy metodzie abstrakcyjnej.'),
    96: Q('A', 'Gotowa validate() rzuca wyjątek, gdy isValid() zwróci false. Co pisze nowy walidator?', ['Samo sprawdzenie w isValid()', 'Sprawdzenie i rzucanie wyjątku', 'Samo rzucanie wyjątku', 'Nic'], 'Wszystkie walidatory zgłaszają błąd tak samo, z tym samym typem wyjątku. Komunikat też poprawisz w jednym miejscu.'),
    97: Q('D', 'Dlaczego przy metodzie abstrakcyjnej nazwa i komentarz są wyjątkowo ważne?', ['Bo trafiają do pliku .class', 'Bo krótsze działają szybciej', 'Bo kompilator czyta komentarze', 'Bo treść napisze ktoś inny i ma tylko opis'], 'Nie ma kodu, z którego można by zgadnąć zamiar. calculateToll() mówi sporo, ale czy w złotych i czy wolno zwrócić liczbę ujemną, dopisz w Javadocu.'),
    98: Q('C', 'Gałąź drzewa ma pola left i right. Jaki typ pozwoli budować drzewo dowolnej głębokości?', ['Leaf', 'int', 'TreeNode', 'String'], 'Pod TreeNode zmieści się i liść, i kolejna gałąź. Przy typie Leaf drzewo skończyłoby się na drugim piętrze.'),
    99: Q('C', 'Co wypisze:', ['Błąd kompilacji', 'null', 'jednorazowy', 'Shape'], 'Klamry po new Shape() tworzą od razu podklasę bez nazwy, więc abstrakcyjnej klasy nikt tu nie tworzy. Przydaje się w testach i na jeden raz.', M('abstract class Shape {\n    abstract String opis();\n}', 'Shape s = new Shape() {\n    String opis() { return "jednorazowy"; }\n};\nSystem.out.println(s.opis());')),
    100: Q('B', 'Komunikat: Pies is not abstract and does not override abstract method sound() in Animal. Co zrobić?', ['Usunąć new Pies()', 'Napisać sound() w klasie Pies', 'Dodać import Animal', 'Zmienić nazwę klasy Pies'], 'Gdy metoda niby jest, porównaj literówki i parametry: Sound() albo sound(int) to inne metody. @Override wskaże taką pomyłkę. Drugi komunikat, cannot be instantiated, dotyczy new na klasie abstrakcyjnej.'),
  },
  grafiki: [
    { plik: 'q-konstruktory', pytania: [6, 55], svg: ['przeplyw', { title: 'new Student("Ala", "Fizyka"): konstruktor nadklasy też działa',
      alt: 'Wywołanie new Student uruchamia konstruktor Student, ten przez super woła konstruktor abstrakcyjnej klasy Person, a potem ustawia własne pole.',
      steps: [{ code: 'new Student(..)', lines: ['powstaje jeden', 'obiekt'] }, { code: 'super(name)', lines: ['najpierw część', 'z Person'], tone: 'net' }, { code: 'name = "Ala"', lines: ['ustawia', 'konstruktor Person'], tone: 'net' }, { code: 'major = "Fizyka"', lines: ['ustawia', 'konstruktor Student'], tone: 'ok' }], note: 'Osobnego obiektu Person nie ma. Jest Student, który ma pola z Person.' }] },
    { plik: 'q-opis', pytania: [8], svg: ['przeplyw', { title: 'p.opis(): kto dostarcza który kawałek',
      alt: 'Metoda opis pochodzi z klasy Pojazd, woła typ, a wersja typ pochodzi z klasy Ciezarowka, bo taki jest obiekt.',
      steps: [{ code: 'p.opis()', lines: ['zmienna typu', 'Pojazd'] }, { code: 'Pojazd.opis()', lines: ['wypisuje "Typ: "', 'i woła typ()'], tone: 'net' }, { code: 'Ciezarowka.typ()', lines: ['zwraca', '"Ciężarówka"'], tone: 'ok' }], note: 'Zmienna mówi, co wolno wywołać. Obiekt mówi, która treść zadziała.' }] },
    { plik: 'q-dlug', pytania: [27, 70, 76], svg: ['warstwy', { title: 'Metoda bez treści to dług, który przechodzi w dół',
      alt: 'Klasa abstrakcyjna A ma dwie metody bez treści, abstrakcyjna B pisze jedną z nich, a zwykła klasa C musi napisać drugą.',
      rows: [{ name: 'abstract class A', desc: 'zapisz() i wczytaj() bez treści', tag: 'brakuje 2', tone: 'host' }, { name: 'abstract class B', desc: 'pisze zapisz(), wczytaj() zostawia', tag: 'brakuje 1', tone: 'host' }, { name: 'class C', desc: 'pisze wczytaj(), zapisz() ma po B', tag: 'brakuje 0', tone: 'ok' }], note: 'Pierwsza zwykła klasa musi mieć zero braków, inaczej się nie skompiluje.' }] },
    { plik: 'q-gra', pytania: [16, 36, 39], svg: ['przeplyw', { title: 'run() w klasie Game: co obowiązkowe, a co do wyboru',
      alt: 'Metoda run jest final i woła setup, loop i teardown. Dwie pierwsze musi napisać podklasa, a trzecia ma wersję domyślną.',
      steps: [{ code: 'final run()', lines: ['ustala kolejność,', 'nie do zmiany'], tone: 'net' }, { code: 'setup()', lines: ['abstract:', 'trzeba napisać'], tone: 'no' }, { code: 'loop()', lines: ['abstract:', 'trzeba napisać'], tone: 'no' }, { code: 'teardown()', lines: ['ma treść:', 'można zmienić'], tone: 'ok' }], note: 'abstract = musisz, zwykła metoda = możesz, final = nie wolno.' }] },
    { plik: 'q-drzewo', pytania: [46], svg: ['przeplyw', { title: 'suma() na drzewie: liście odpowiadają od razu',
      alt: 'Gałąź o wartości 1 pyta lewy liść, który zwraca 2, i prawy liść, który zwraca 3, a potem dodaje wszystko i zwraca 6.',
      steps: [{ code: 'Galaz.suma()', lines: ['ma v = 1', 'i dwoje dzieci'], tone: 'net' }, { code: 'lewy.suma()', lines: ['Lisc:', 'zwraca 2'], tone: 'ok' }, { code: 'prawy.suma()', lines: ['Lisc:', 'zwraca 3'], tone: 'ok' }, { code: '1 + 2 + 3', lines: ['wynik gałęzi:', '6'], tone: 'net' }], note: 'Zamiast liścia mogłaby tam stać kolejna gałąź i kod by się nie zmienił.' }] },
    { plik: 'q-sprzecznosci', pytania: [56, 57, 58], svg: ['warstwy', { title: 'abstract znaczy: podklasa ma mnie napisać',
      alt: 'Trzy słowa kłócą się z abstract: private ukrywa metodę przed podklasą, static nie wybiera wersji po obiekcie, a final zabrania jej pisania.',
      rows: [{ name: 'private abstract', desc: 'podklasa nie widzi metody, więc jej nie napisze', tag: 'błąd', tone: 'no' }, { name: 'static abstract', desc: 'bez obiektu nie wiadomo, którą wersję wziąć', tag: 'błąd', tone: 'no' }, { name: 'final abstract', desc: 'nikomu nie wolno jej napisać', tag: 'błąd', tone: 'no' }, { name: 'protected abstract', desc: 'widoczna dla podklas i czeka na treść', tag: 'dobrze', tone: 'ok' }], note: 'Komunikat: illegal combination of modifiers.' }] },
    { plik: 'q-za-wczesnie', pytania: [66], svg: ['przeplyw', { title: 'new Pies("Rex"): opis() działa za wcześnie',
      alt: 'Konstruktor Zwierze woła opis z klasy Pies, gdy pole imie ma jeszcze wartość null. Imię zostaje ustawione dopiero potem.',
      steps: [{ code: 'imie = null', lines: ['nowy obiekt,', 'pole puste'] }, { code: 'Zwierze()', lines: ['działa pierwszy,', 'woła opis()'], tone: 'net' }, { code: 'Pies.opis()', lines: ['zwraca imie,', 'czyli null'], tone: 'no' }, { code: 'imie = "Rex"', lines: ['za późno,', 'już wypisano'], tone: 'ok' }], note: 'Konstruktor nie powinien wołać metod, które można przesłonić.' }] },
    { plik: 'q-dwa-konta', pytania: [31, 65], svg: ['pamiec', { title: 'Pole zapisane raz w nadklasie, a w pamięci dwa razy',
      alt: 'Zmienne a i b wskazują dwa obiekty Osobiste. Każdy ma własne saldo: pierwszy 50, drugi 100.',
      vars: [{ name: 'a', to: 0 }, { name: 'b', to: 1 }], objects: [{ name: 'Osobiste', lines: ['saldo = 50'], row: 0, tone: 'net' }, { name: 'Osobiste', lines: ['saldo = 100'], row: 1, tone: 'host' }], note: 'a.wyplac(50) zmienia tylko pierwszy obiekt.' }] },
  ],
};
