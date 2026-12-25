// 02/14 Rekordy
const M = (klasy, main, imp) => (imp ? imp + '\n\n' : '') + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klasa, która ma tylko przechowywać dane, wymaga zaskakująco dużo pisania: pola, konstruktor, metody odczytu, `equals()`, `hashCode()`, `toString()`. Ta lekcja pokazuje `record` (od Javy 16), który robi to wszystko w jednej linii.' },
    { naglowek: 'Czym jest record — i czym NIE jest', tekst: '`record` to rodzaj klasy do przechowywania danych, których się nie zmienia. Wypisujesz tylko składniki, a kompilator dokłada pola `private final`, konstruktor, metody odczytu nazwane tak jak pola (`x()`, bez „get”), `equals()`, `hashCode()` i `toString()`.\n\nTo nie jest skrót, który edytor rozwija w zwykły kod, tylko osobny element języka z twardymi zasadami: pola są zawsze `final`, nie można dopisać kolejnych pól obiektu, a rekord nie dziedziczy po innej klasie i nikt nie dziedziczy po nim.' },
    { naglowek: 'Record jako gotowy formularz zamiast pisania od zera', tekst: 'Zamawiając wizytówki z gotowego szablonu, podajesz imię, stanowisko i telefon. Układ i czcionka biorą się z szablonu.\n\nRecord działa podobnie. Podajesz nazwy i typy, `record Point(int x, int y) {}`, a kompilator dokłada resztę według jednego, sprawdzonego wzoru. Gdy coś ma wyglądać inaczej, możesz tę jedną część napisać sam.' },
    { naglowek: 'Jedna linia rekordu = cała klasa "pod spodem"', tekst: 'Deklaracja `record Point(int x, int y) {}` daje mniej więcej tyle, co taka klasa napisana ręcznie:', kod: `record Point(int x, int y) {}

// daje mniej więcej to samo, co:
final class Point {
    private final int x;
    private final int y;
    Point(int x, int y) { this.x = x; this.y = y; }
    public int x() { return x; }
    public int y() { return y; }
    // + equals(), hashCode() i toString() używające x oraz y
}` , grafika: { plik: 'co-dostajesz', svg: ['warstwy', {
      title: 'record Point(int x, int y) {} i co z tego masz',
      alt: 'Jedna linia rekordu daje dwa pola final, konstruktor, metody odczytu x i y, equals z hashCode porównujące wartości oraz czytelny toString.',
      rows: [{ name: 'pola', desc: 'private final int x, y', tag: 'nie do zmiany', tone: 'net' }, { name: 'konstruktor', desc: 'new Point(3, 7)', tag: 'w kolejności', tone: 'host' }, { name: 'odczyt', desc: 'p.x() i p.y(), bez „get”', tag: 'publiczny', tone: 'ok' }, { name: 'porównanie', desc: 'equals() i hashCode() z wartości', tag: 'x oraz y', tone: 'vio' }, { name: 'tekst', desc: 'toString()', tag: 'Point[x=3, y=7]', tone: 'brak' }],
      note: 'Setterów nie ma i nie da się ich dopisać.' }] } },
    { naglowek: 'Najprostszy record', tekst: 'Jedna linia deklaracji i od razu działa wypisywanie oraz porównywanie zawartości.', kod: `record Point(int x, int y) {}

Point p1 = new Point(3, 7);
Point p2 = new Point(3, 7); // inny obiekt, ta sama zawartość

System.out.println(p1);              // Point[x=3, y=7]
System.out.println(p1.x());          // 3: nazwa pola, bez "get"
System.out.println(p1.equals(p2));   // true: porównuje zawartość
System.out.println(p1 == p2);        // false: to dwa obiekty` },
    { naglowek: 'Kompaktowy konstruktor: walidacja przy tworzeniu', tekst: 'Rekord może mieć kompaktowy konstruktor: samą nazwę i klamry, bez nawiasów z parametrami. Wykonuje się przed zapisaniem danych do pól, więc to dobre miejsce na sprawdzenie albo poprawienie wartości.', kod: `record Temperature(double value, String unit) {
    Temperature { // bez (double value, String unit)
        if (unit.equals("C") && value < -273.15) {
            throw new IllegalArgumentException("Temperatura poniżej zera absolutnego: " + value);
        }
        // tutaj kompilator sam dopisuje: this.value = value; this.unit = unit;
    }

    double toFahrenheit() { // rekord może mieć zwykłe metody
        return unit.equals("C") ? value * 9 / 5 + 32 : value;
    }
}` , grafika: { plik: 'kompaktowy', svg: ['przeplyw', {
      title: 'new Email("  ALA@X.PL ") krok po kroku',
      alt: 'Podana wartość trafia do parametru, kompaktowy konstruktor ją przycina i zmniejsza litery, a dopiero potem kompilator zapisuje wynik do pola.',
      steps: [{ code: 'parametr', lines: ['"  ALA@X.PL "'], tone: 'host' }, { code: 'Email { ... }', lines: ['value = value', '.trim()...'], tone: 'net' }, { code: 'this.value', lines: ['zapis', 'automatyczny'], tone: 'vio' }, { code: 'email.value()', lines: ['"ala@x.pl"'], tone: 'ok' }],
      note: 'Wyjątek w drugim kroku oznacza, że obiekt w ogóle nie powstanie.' }] } },
    { naglowek: 'Co dzieje się przy new Temperature(-300, "C")', tekst: '1. Wartości trafiają do parametrów `value` i `unit`.\n2. Rusza treść kompaktowego konstruktora.\n3. Warunek `unit.equals("C") && value < -273.15` jest prawdziwy, bo -300 to mniej niż -273.15.\n4. Leci `IllegalArgumentException` i konstruktor kończy pracę.\n5. Do zapisania pól już nie dochodzi. Nikt nie dostanie obiektu z niemożliwą temperaturą, więc reszta programu nie musi tego sprawdzać.' },
    { naglowek: 'Record może implementować interfejs, ale nie dziedziczyć', tekst: 'Rekord może:\n\n- implementować interfejsy, np. `record CircleShape(double radius) implements Shape`,\n- mieć własne metody, także `static`, np. `Temperature.fromFahrenheit(...)`,\n- mieć pola `static` i być generyczny: `record Box<T>(T value)`.\n\nNie może mieć `extends`, bo dziedziczy już po `java.lang.Record`. Jest też `final`, więc nie zrobisz jego podklasy.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: 'Rekordy pasują do DTO (obiektów, które przenoszą dane między częściami programu), odpowiedzi z REST API, małych wartości jak adres, kwota czy punkt oraz kluczy w mapach. Przydają się też, gdy metoda ma zwrócić dwie rzeczy naraz.\n\nWcześniej takie klasy pisało się ręcznie albo generowało biblioteką Lombok. Uważaj na jedno: automatyczny `toString()` wypisuje wszystkie pola, więc rekord z hasłem trafi z nim do logów.' },
    { naglowek: 'Pułapka: record z mutowalnym polem nie jest "głęboko" niezmienny', tekst: 'Pola rekordu są `final`, ale to chroni tylko strzałkę do obiektu, a nie jego zawartość. Jeśli polem jest lista albo tablica, można zmienić jej środek, choć sam rekord wygląda na niezmienny.' },
    { naglowek: 'Złudna niezmienność rekordu z listą', tekst: 'Rekord i kod na zewnątrz mają strzałkę do tej samej listy, więc każdy może ją zmienić.', kod: `record Team(String name, List<String> members) {}

List<String> lista = new ArrayList<>(List.of("Ala", "Basia"));
Team team = new Team("Zespół A", lista);

lista.add("Czarek");            // zmienia też zespół
team.members().add("Darek");    // to też działa: w zespole są już cztery osoby` },
    { naglowek: 'Naprawa: kompaktowy konstruktor kopiuje do niemodyfikowalnej listy', tekst: '`List.copyOf()` robi kopię, której nie da się zmienić. Rekord nie ma już wspólnej listy z nikim.', kod: `record Team(String name, List<String> members) {
    Team {
        members = List.copyOf(members); // niezmienna kopia; null w liście = wyjątek
    }
}

Team team = new Team("Zespół A", lista);
lista.add("Ewa");                  // zespół tego nie zauważy
// team.members().add("Ewa");      // UnsupportedOperationException` },
    { naglowek: 'Kiedy record, a kiedy zwykła klasa', tekst: 'Rekord wybierz, gdy liczą się same dane: dwa obiekty z tą samą zawartością znaczą to samo. Tak jest z adresem, kwotą, punktem i DTO.\n\nZwykłą klasę wybierz, gdy obiekt ma się zmieniać, gdy potrzebujesz dziedziczenia albo gdy obiekt ma własną tożsamość. Klient pozostaje tym samym klientem po zmianie nazwiska, a rekord z nowym nazwiskiem byłby już dla `equals()` kimś innym. Z tego powodu encje JPA (obiekty zapisywane w bazie) są zwykłymi klasami.' },
    { naglowek: 'Podsumowanie', tekst: 'Rekord to klasa na niezmienne dane. Z jednej linii dostajesz pola `final`, konstruktor, metody odczytu bez „get”, `equals()`, `hashCode()` i `toString()`. Kompaktowy konstruktor sprawdza lub poprawia dane przed zapisaniem do pól. Rekord może implementować interfejsy i mieć metody, ale nie dziedziczy. Listę w polu skopiuj przez `List.copyOf()`, bo `final` nie chroni jej zawartości.' },
  ],
  zamiany: [],
  zadania: {
    1: { solution: `record Point(int x, int y) { }

public static void main(String[] args) {
    Point p1 = new Point(1, 2);
    Point p2 = new Point(3, 4);
    Point p3 = new Point(-5, 6);
    System.out.println(p1); // Point[x=1, y=2]
    System.out.println(p2);
    System.out.println(p3);
    System.out.println("x=" + p1.x() + ", y=" + p1.y());
}` },
    2: { solution: `record Color(int r, int g, int b) { }

public static void main(String[] args) {
    Color c1 = new Color(255, 0, 0);
    Color c2 = new Color(255, 0, 0);
    System.out.println("equals: " + c1.equals(c2));                             // true
    System.out.println("ten sam hashCode: " + (c1.hashCode() == c2.hashCode())); // true
    System.out.println("==: " + (c1 == c2));                                    // false, to dwa obiekty
}` },
    3: { solution: `record Person(String firstName, String lastName, int age) { }

public static void main(String[] args) {
    Person person = new Person("Jan", "Kowalski", 30);
    System.out.println(person.firstName() + " " + person.lastName() + ", " + person.age());
    // person.getFirstName() się nie skompiluje: cannot find symbol
}` },
    4: { hint: 'W kompaktowym konstruktorze przypisz nową wartość parametrowi, bez this. Do pola trafi już poprawiona.', solution: `import java.util.Locale;

record Email(String value) {
    Email {
        value = value.trim().toLowerCase(Locale.ROOT); // bez this.value: pole zapisze kompilator
    }
}

public static void main(String[] args) {
    Email email = new Email("  HELLO@EXAMPLE.COM  ");
    System.out.println(email.value());                                // hello@example.com
    System.out.println(email.equals(new Email("hello@example.com"))); // true
}` },
    5: { solution: `record Age(int value) {
    Age {
        if (value < 0 || value > 150) throw new IllegalArgumentException("Niepoprawny wiek: " + value);
    }
}

public static void main(String[] args) {
    for (int v : new int[]{ 25, -1, 200 }) {
        try {
            System.out.println(new Age(v));
        } catch (IllegalArgumentException e) {
            System.out.println("Błąd: " + e.getMessage());
        }
    }
}` },
    6: { solution: `record Circle(double radius) {
    double area() { return Math.PI * radius * radius; }
    double perimeter() { return 2 * Math.PI * radius; }
}

public static void main(String[] args) {
    Circle c = new Circle(5.0);
    System.out.printf("Pole: %.2f, obwód: %.2f%n", c.area(), c.perimeter()); // 78,54 i 31,42
}` },
    7: { solution: `record Temperature(double celsius) {
    Temperature toColder(double degrees) {
        return new Temperature(celsius - degrees);
    }
}

public static void main(String[] args) {
    Temperature t1 = new Temperature(20.0);
    Temperature t2 = t1.toColder(5.0);
    System.out.println("Pierwsza: " + t1); // dalej 20.0
    System.out.println("Nowa: " + t2);     // 15.0
    // this.celsius = 15 wewnątrz rekordu się nie skompiluje: cannot assign a value to final variable
}` },
    8: { solution: `record Address(String street, String city, String country) { }
record Person(String name, Address address) { }

public static void main(String[] args) {
    Person person = new Person("Ewa Nowak", new Address("Długa 5", "Poznań", "Polska"));
    System.out.println(person); // toString wypisuje też adres w środku
    System.out.println(person.address().city()); // Poznań
}` },
    9: { hint: 'Zacznij od products[0] jako najdroższego i najtańszego, potem poprawiaj w pętli i sumuj price() * stock().', solution: `record Product(String name, double price, int stock) { }

public static void main(String[] args) {
    Product[] products = {
        new Product("Zeszyt", 5.0, 20), new Product("Plecak", 100.0, 1), new Product("Piórnik", 25.0, 2),
        new Product("Długopis", 3.5, 40), new Product("Kalkulator", 45.0, 6)
    };

    Product max = products[0], min = products[0];
    double total = 0;
    for (Product p : products) {
        if (p.price() > max.price()) max = p;
        if (p.price() < min.price()) min = p;
        total += p.price() * p.stock();
    }
    System.out.println("Najdroższy: " + max.name());
    System.out.println("Najtańszy: " + min.name());
    System.out.println("Wartość magazynu: " + total); // 660.0
}` },
    10: { solution: `record Point(double x, double y) {
    static Point origin() { return new Point(0, 0); }

    static double distance(Point a, Point b) { return Math.hypot(a.x - b.x, a.y - b.y); } // sqrt(dx² + dy²)

    double distanceTo(Point other) { return distance(this, other); }
}

public static void main(String[] args) {
    Point p = new Point(3, 4);
    System.out.println("Od początku układu: " + p.distanceTo(Point.origin()));       // 5.0
    System.out.println("Od (0, 8): " + Point.distance(p, new Point(0, 8)));          // 5.0
}` },
    11: { solution: `interface Shape {
    double area();
    String shapeName();
}

record CircleShape(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
    public String shapeName() { return "Koło"; }
}
record RectShape(double w, double h) implements Shape {
    public double area() { return w * h; }
    public String shapeName() { return "Prostokąt"; }
}

public static void main(String[] args) {
    Shape[] shapes = { new CircleShape(3), new RectShape(4, 5) };
    for (Shape s : shapes) System.out.printf("%s: pole %.2f%n", s.shapeName(), s.area());
}` },
    12: { hint: 'Skopiuj tablicę w kompaktowym konstruktorze (clone()). Pamiętaj, że students() też oddaje strzałkę do tablicy, więc i tam zwróć kopię.', solution: `import java.util.Arrays;

record Classroom(String name, String[] students) {
    Classroom { students = students.clone(); }                       // kopia na wejściu

    @Override public String[] students() { return students.clone(); } // i na wyjściu
    int size() { return students.length; }
    boolean hasStudent(String s) { return Arrays.asList(students).contains(s); }
    String roster() { return String.join(", ", students); }
}

public static void main(String[] args) {
    String[] names = { "Ala", "Bob" };
    Classroom room = new Classroom("1A", names);
    names[0] = "ZMIENIONE";
    room.students()[1] = "ZMIENIONE";
    System.out.println(room.roster());                             // Ala, Bob
    System.out.println(room.size() + " " + room.hasStudent("Ala")); // 2 true
}` },
    13: { hint: 'Hasło nie może trafić do odpowiedzi ani na ekran. Automatyczny toString() wypisuje wszystkie pola, więc w UserRequest napisz własny.', solution: `import java.time.LocalDate;

record UserRequest(String username, String email, String password) {
    @Override public String toString() { return "UserRequest[username=" + username + ", email=" + email + ", password=***]"; }
}
record UserResponse(int id, String username, String email, String createdAt) { } // bez hasła

static int nextId = 1;
static UserResponse register(UserRequest request) {
    return new UserResponse(nextId++, request.username(), request.email(), LocalDate.now().toString());
}

public static void main(String[] args) {
    UserRequest request = new UserRequest("jkowalski", "jan@example.com", "sekret123");
    System.out.println("Żądanie: " + request);
    System.out.println("Odpowiedź: " + register(request));
}` },
    14: { solution: `record Version(int major, int minor, int patch) implements Comparable<Version> {
    @Override public int compareTo(Version o) {
        if (major != o.major) return Integer.compare(major, o.major);
        if (minor != o.minor) return Integer.compare(minor, o.minor);
        return Integer.compare(patch, o.patch);
    }
}

public static void main(String[] args) {
    Version[] v = { new Version(2, 1, 0), new Version(1, 10, 3), new Version(2, 0, 9), new Version(1, 9, 0) };
    for (int i = 0; i < v.length - 1; i++)
        for (int j = 0; j < v.length - 1 - i; j++)
            if (v[j].compareTo(v[j + 1]) > 0) { Version t = v[j]; v[j] = v[j + 1]; v[j + 1] = t; }
    for (Version x : v) System.out.println(x.major() + "." + x.minor() + "." + x.patch()); // 1.9.0, 1.10.3, 2.0.9, 2.1.0
}` },
    15: { hint: 'Trzymaj grosze w long, nie złotówki w double: 0.1 + 0.2 w double to 0.30000000000000004. Zgodność waluty sprawdzaj w jednej prywatnej metodzie.', solution: `record Money(long cents, String currency) {
    private void requireSame(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Różne waluty: " + currency + " i " + other.currency);
    }
    Money add(Money other) { requireSame(other); return new Money(cents + other.cents, currency); }
    Money subtract(Money other) { requireSame(other); return new Money(cents - other.cents, currency); }
    Money multiply(int factor) { return new Money(cents * factor, currency); }
    String format() {
        long abs = Math.abs(cents);
        return String.format("%s%d.%02d %s", cents < 0 ? "-" : "", abs / 100, abs % 100, currency); // bez double
    }
}

public static void main(String[] args) {
    Money a = new Money(1250, "PLN"), b = new Money(505, "PLN");
    System.out.println(a.format());             // 12.50 PLN
    System.out.println(a.add(b).format());      // 17.55 PLN
    System.out.println(b.subtract(a).format()); // -7.45 PLN
    System.out.println(new Money(100, "EUR").multiply(3).format()); // 3.00 EUR
    try {
        a.add(new Money(100, "EUR"));
    } catch (IllegalArgumentException e) {
        System.out.println("Błąd: " + e.getMessage());
    }
}` },
    16: { hint: 'Zakresy mają część wspólną, gdy każdy zaczyna się najpóźniej tam, gdzie drugi się kończy. Część wspólna: od większego from do mniejszego to.', solution: `record Range(int from, int to) { // oba końce należą do zakresu
    Range {
        if (from > to) throw new IllegalArgumentException("from musi być <= to");
    }
    int length() { return to - from; }
    boolean contains(int v) { return v >= from && v <= to; }
    boolean overlaps(Range other) { return from <= other.to && other.from <= to; }
}

record Intersection(Range r1, Range r2) {
    Range result() {
        if (!r1.overlaps(r2)) return null;
        return new Range(Math.max(r1.from(), r2.from()), Math.min(r1.to(), r2.to()));
    }
}

public static void main(String[] args) {
    Range r1 = new Range(1, 10), r2 = new Range(5, 15), r3 = new Range(20, 30);
    System.out.println(new Intersection(r1, r2).result()); // Range[from=5, to=10]
    System.out.println(new Intersection(r1, r3).result()); // null
    System.out.println(r1.length() + " " + r1.contains(10)); // 9 true
}` },
    17: { hint: 'Tekst w JSON stoi w cudzysłowie, a cudzysłów i ukośnik w jego środku trzeba poprzedzić znakiem \\. Liczby i true/false zapisuje się bez cudzysłowu.', solution: `interface JsonValue { String toJson(); }

record JsonString(String value) implements JsonValue {
    public String toJson() { return "\\"" + value.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\""; }
}
record JsonNumber(double value) implements JsonValue {
    public String toJson() { return String.valueOf(value); }
}
record JsonBoolean(boolean value) implements JsonValue {
    public String toJson() { return String.valueOf(value); }
}

public static void main(String[] args) {
    JsonValue[] values = { new JsonString("cześć"), new JsonString("on rzekł \\"hej\\""), new JsonNumber(42.5), new JsonBoolean(true) };
    for (JsonValue v : values) System.out.println(v.toJson());
    // Prawdziwy JSON zostaw bibliotece, np. Jackson: jest jeszcze sporo innych znaków do obsłużenia.
}` },
    18: { prompt: 'Zaimplementuj wzorzec Result<T> przez dwa rekordy: record Success<T>(T value) i record Failure<T>(String errorMessage, String errorCode). Interfejs Result<T> z: boolean isSuccess(), T getValueOrNull(), String getError(). Metoda static Result<Integer> divide(int a, int b) → Failure, jeśli b == 0.', hint: 'Oba rekordy implementują Result<T>, dzięki czemu divide() może zwrócić dowolny z nich.', solution: `interface Result<T> {
    boolean isSuccess();
    T getValueOrNull();
    String getError();
}

record Success<T>(T value) implements Result<T> {
    public boolean isSuccess() { return true; }
    public T getValueOrNull() { return value; }
    public String getError() { return null; }
}
record Failure<T>(String errorMessage, String errorCode) implements Result<T> {
    public boolean isSuccess() { return false; }
    public T getValueOrNull() { return null; }
    public String getError() { return errorMessage + " (" + errorCode + ")"; }
}

static Result<Integer> divide(int a, int b) {
    if (b == 0) return new Failure<>("Dzielenie przez zero", "DIV_ZERO");
    return new Success<>(a / b);
}

public static void main(String[] args) {
    for (int b : new int[]{ 2, 0 }) {
        Result<Integer> r = divide(10, b);
        System.out.println(r.isSuccess() ? "Wynik: " + r.getValueOrNull() : "Błąd: " + r.getError());
    }
}` },
    19: { hint: 'case Circle c -> sprawdza typ i od razu daje zmienną c (Java 21). Zapis case Rect(double w, double h) -> wyjmuje od razu składniki.', solution: `record Circle(double r) { }
record Rect(double w, double h) { }
record Triangle(double b, double h) { }

static String describe(Object shape) {
    return switch (shape) {
        case Circle c -> "Koło o promieniu " + c.r();
        case Rect(double w, double h) -> "Prostokąt " + w + " x " + h; // wzorzec rekordu
        case Triangle t -> "Trójkąt o podstawie " + t.b();
        default -> "Nieznany";
    };
}

public static void main(String[] args) {
    System.out.println(describe(new Circle(5)));
    System.out.println(describe(new Rect(3, 4)));
    System.out.println(describe(new Triangle(6, 2)));
    System.out.println(describe("coś innego"));
}` },
    20: { prompt: 'Rekordy mogą implementować interfejsy. Zbuduj hierarchię: Interfejs Event z: String type(), long timestamp(). Rekordy: LoginEvent(String userId, long timestamp), PurchaseEvent(String userId, double amount, long timestamp), LogoutEvent(String userId, long timestamp). Przejdź po Event[] i wypisz zdarzenia polimorficznie.', hint: 'Metodę timestamp() rekord ma już gotową ze składnika. Do napisania zostaje tylko type().', solution: `interface Event {
    String type();
    long timestamp();
}

record LoginEvent(String userId, long timestamp) implements Event {
    public String type() { return "LOGIN"; }
}
record PurchaseEvent(String userId, double amount, long timestamp) implements Event {
    public String type() { return "PURCHASE"; }
}
record LogoutEvent(String userId, long timestamp) implements Event {
    public String type() { return "LOGOUT"; }
}

public static void main(String[] args) {
    Event[] events = { new LoginEvent("u1", 1000), new PurchaseEvent("u1", 49.99, 2000), new LogoutEvent("u1", 3000) };
    for (Event e : events) System.out.println(e.timestamp() + " " + e.type() + " " + e);
}` },
    21: { hint: 'Każdy Node trzyma jedną wartość i resztę listy. Dodanie na początek tworzy jeden nowy węzeł, a stara lista zostaje bez zmian.', solution: `record Node<T>(T head, Node<T> tail) {
    static <T> Node<T> empty() { return null; }
    static <T> Node<T> prepend(T value, Node<T> list) { return new Node<>(value, list); }

    int size() { return 1 + (tail == null ? 0 : tail.size()); }
    boolean contains(T value) { return head.equals(value) || (tail != null && tail.contains(value)); }
    String toList() { return head + (tail == null ? "" : ", " + tail.toList()); }
}

public static void main(String[] args) {
    Node<Integer> list = Node.prepend(2, Node.prepend(3, Node.empty()));
    Node<Integer> longer = Node.prepend(1, list);
    System.out.println("[" + longer.toList() + "], rozmiar " + longer.size()); // [1, 2, 3], rozmiar 3
    System.out.println("[" + list.toList() + "]");                             // [2, 3]: bez zmian
    System.out.println(longer.contains(2) + " " + longer.contains(9));         // true false
}` },
    22: { hint: 'Każda metoda pyta oba poddrzewa i dokłada siebie. null oznacza brak poddrzewa, czyli 0.', solution: `record Tree(int value, Tree left, Tree right) {
    static Tree leaf(int v) { return new Tree(v, null, null); }

    int size() { return 1 + (left == null ? 0 : left.size()) + (right == null ? 0 : right.size()); }
    int sum() { return value + (left == null ? 0 : left.sum()) + (right == null ? 0 : right.sum()); }
    int height() { return 1 + Math.max(left == null ? 0 : left.height(), right == null ? 0 : right.height()); }

    boolean contains(int v) { // działa dla BST: mniejsze po lewej, większe po prawej
        if (v == value) return true;
        Tree side = v < value ? left : right;
        return side != null && side.contains(v);
    }
}

public static void main(String[] args) {
    Tree tree = new Tree(5, new Tree(3, Tree.leaf(1), Tree.leaf(4)), new Tree(8, null, Tree.leaf(9)));
    System.out.println("Rozmiar: " + tree.size());     // 6
    System.out.println("Suma: " + tree.sum());         // 30
    System.out.println("Wysokość: " + tree.height());  // 3
    System.out.println(tree.contains(4) + " " + tree.contains(7)); // true false
}` },
    23: { prompt: 'Użyj sealed interface z rekordami: sealed interface Shape, po którym mogą być tylko rekordy Circle(double r), Square(double s), Triangle(double b, double h). Metoda static double totalArea(Shape[] shapes) ze switch i dopasowaniem typu. Zauważ, że default nie jest potrzebny.', hint: 'sealed interface Shape permits Circle, Square, Triangle { } zamyka listę typów, więc kompilator sam sprawdzi, czy switch obsługuje wszystkie.', solution: `sealed interface Shape permits Circle, Square, Triangle { }
record Circle(double r) implements Shape { }
record Square(double s) implements Shape { }
record Triangle(double b, double h) implements Shape { }

static double totalArea(Shape[] shapes) {
    double total = 0;
    for (Shape shape : shapes) {
        total += switch (shape) { // bez default: nowy kształt da błąd kompilacji, dopóki go tu nie dopiszesz
            case Circle c -> Math.PI * c.r() * c.r();
            case Square s -> s.s() * s.s();
            case Triangle t -> t.b() * t.h() / 2;
        };
    }
    return total;
}

public static void main(String[] args) {
    Shape[] shapes = { new Circle(3), new Square(4), new Triangle(5, 6) };
    System.out.printf("Suma pól: %.2f%n", totalArea(shapes)); // 59,27
}` },
    24: { prompt: 'Zdefiniuj niezmienny graf przez rekordy: record Edge(String from, String to, int weight), record Graph(String[] vertices, Edge[] edges). Metody: Edge[] edgesFrom(String vertex), int degree(String vertex), czyli liczba krawędzi wychodzących. Graph addEdge(Edge e) → nowy Graph z dodaną krawędzią.', hint: 'Arrays.copyOf(edges, edges.length + 1) robi większą kopię. Stary graf zostaje bez zmian.', solution: `import java.util.Arrays;

record Edge(String from, String to, int weight) { }
record Graph(String[] vertices, Edge[] edges) {
    Graph { vertices = vertices.clone(); edges = edges.clone(); } // nikt z zewnątrz nie zmieni grafu

    @Override public String[] vertices() { return vertices.clone(); }
    @Override public Edge[] edges() { return edges.clone(); }

    Edge[] edgesFrom(String vertex) {
        return Arrays.stream(edges).filter(e -> e.from().equals(vertex)).toArray(Edge[]::new);
    }
    int degree(String vertex) { return edgesFrom(vertex).length; }

    Graph addEdge(Edge e) {
        Edge[] more = Arrays.copyOf(edges, edges.length + 1);
        more[edges.length] = e;
        return new Graph(vertices, more);
    }
}

public static void main(String[] args) {
    Graph g = new Graph(new String[]{ "A", "B", "C" }, new Edge[]{ new Edge("A", "B", 5) });
    Graph g2 = g.addEdge(new Edge("A", "C", 3));
    System.out.println("Stary graf, z A: " + g.degree("A")); // 1
    System.out.println("Nowy graf, z A: " + g2.degree("A")); // 2
    for (Edge e : g2.edgesFrom("A")) System.out.println(e);
}` },
    25: { solution: `record SKU(String code) {
    SKU {
        if (!code.matches("[A-Z]{4}-\\\\d{4}")) throw new IllegalArgumentException("Zły format SKU: " + code);
    }
}
record Price(long cents, String currency) {
    Price add(Price other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Różne waluty");
        return new Price(cents + other.cents, currency);
    }
    Price multiply(int factor) { return new Price(cents * factor, currency); }
    @Override public String toString() { return String.format("%d.%02d %s", cents / 100, cents % 100, currency); }
}
record Quantity(int value) {
    Quantity {
        if (value < 0) throw new IllegalArgumentException("Ilość nie może być ujemna");
    }
}
record OrderLine(SKU sku, Price unitPrice, Quantity qty) {
    Price total() { return unitPrice.multiply(qty.value()); }
}

public static void main(String[] args) {
    OrderLine[] order = {
        new OrderLine(new SKU("BOOK-0001"), new Price(1999, "PLN"), new Quantity(3)),
        new OrderLine(new SKU("LAMP-0042"), new Price(5000, "PLN"), new Quantity(1))
    };
    Price sum = new Price(0, "PLN");
    for (OrderLine line : order) {
        System.out.println(line.sku().code() + ": " + line.total());
        sum = sum.add(line.total());
    }
    System.out.println("Razem: " + sum); // 109.97 PLN
    try {
        new SKU("abc-1");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Zły format SKU: abc-1
    }
}` },
    26: { hint: 'Najpierw sklonuj tablicę, dopiero potem przycinaj pola przez trim(). Inaczej zmienisz tablicę komuś, kto ją podał.', solution: `record CsvRow(String[] fields) {
    CsvRow {
        fields = fields.clone();
        for (int i = 0; i < fields.length; i++) fields[i] = fields[i].trim();
    }

    String get(int index) { return fields[index]; }
    int count() { return fields.length; }
    String toJson() { return "[\\"" + String.join("\\",\\"", fields) + "\\"]"; }

    static CsvRow parse(String line) { return new CsvRow(line.split(",", -1)); } // -1 zachowuje puste pola na końcu
}

public static void main(String[] args) {
    String[] lines = { "a, b, c", "1, 2, 3", "x,y ,z", "kot,pies,", "1 ,2 ,3 " };
    for (String line : lines) {
        CsvRow row = CsvRow.parse(line);
        System.out.println(row.count() + " pola: " + row.toJson());
    }
    // Uproszczenie: przecinek lub cudzysłów w środku pola wymaga prawdziwego parsera CSV.
}` },
    27: { prompt: 'Niezmienna maszyna stanów przez rekordy: record State(String name, List<String> allowedEvents), record Transition(State from, String event, State to), record Machine(State current, List<Transition> transitions). Metoda Machine transition(String event) → nowa Machine ze zmienionym stanem, a dla niedozwolonego zdarzenia wyjątek. Symuluj zamawianie kawy.', hint: 'transition() szuka przejścia, którego from jest równe current (equals z rekordu porówna zawartość) i event się zgadza. Zwraca nową Machine.', solution: `import java.util.List;

record State(String name, List<String> allowedEvents) {
    State { allowedEvents = List.copyOf(allowedEvents); }
}
record Transition(State from, String event, State to) { }
record Machine(State current, List<Transition> transitions) {
    Machine { transitions = List.copyOf(transitions); }

    Machine transition(String event) {
        for (Transition t : transitions)
            if (t.from().equals(current) && t.event().equals(event)) return new Machine(t.to(), transitions);
        throw new IllegalStateException(current.name() + " nie zna zdarzenia " + event + ", dozwolone: " + current.allowedEvents());
    }
}

public static void main(String[] args) {
    State idle = new State("CZEKA", List.of("zamów"));
    State brewing = new State("PARZY", List.of("gotowe"));
    State ready = new State("GOTOWA", List.of("odbierz"));

    Machine machine = new Machine(idle, List.of(
        new Transition(idle, "zamów", brewing),
        new Transition(brewing, "gotowe", ready),
        new Transition(ready, "odbierz", idle)));

    for (String event : new String[]{ "zamów", "gotowe", "odbierz" }) {
        Machine next = machine.transition(event);
        System.out.println(machine.current().name() + " --" + event + "--> " + next.current().name());
        machine = next;
    }
    try {
        machine.transition("odbierz");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}` },
    28: { solution: `record LogConfig(String level, String format, boolean colorized) {
    LogConfig withLevel(String newLevel) { return new LogConfig(newLevel, format, colorized); }
}
record DbConfig(String host, int port, String schema, int poolSize) { }
record AppConfig(String name, String version, LogConfig logging, DbConfig database) {
    AppConfig withLogLevel(String level) { return new AppConfig(name, version, logging.withLevel(level), database); }
}

public static void main(String[] args) {
    AppConfig config = new AppConfig("Sklep", "1.0",
        new LogConfig("INFO", "json", true), new DbConfig("localhost", 5432, "public", 10));
    AppConfig debug = config.withLogLevel("DEBUG");
    System.out.println("Pierwsza: " + config.logging()); // dalej INFO
    System.out.println("Nowa: " + debug.logging());
    System.out.println("Wspólna konfiguracja bazy: " + (config.database() == debug.database())); // true, i to bezpieczne
}` },
    29: { prompt: 'Event sourcing przez rekordy: zamiast zapisywać saldo, zapisujemy wszystkie zdarzenia i liczymy je z nich. record Event(long id, String type, long amount, long timestamp), record EventLog(List<Event> events). EventLog append(Event) → nowy EventLog z dodanym zdarzeniem. EventLog filter(String type) → tylko zdarzenia tego typu. long balance() → saldo konta. Symuluj konto bankowe.', hint: 'append() tworzy nową listę ze starych zdarzeń i nowego. Saldo to suma wpłat minus suma wypłat.', solution: `import java.util.ArrayList;
import java.util.List;

record Event(long id, String type, long amount, long timestamp) { }
record EventLog(List<Event> events) {
    EventLog { events = List.copyOf(events); }

    EventLog append(Event e) {
        List<Event> more = new ArrayList<>(events);
        more.add(e);
        return new EventLog(more);
    }
    EventLog filter(String type) {
        return new EventLog(events.stream().filter(e -> e.type().equals(type)).toList());
    }
    long balance() {
        long sum = 0;
        for (Event e : events) sum += e.type().equals("DEPOSIT") ? e.amount() : -e.amount();
        return sum;
    }
}

public static void main(String[] args) {
    EventLog log = new EventLog(List.of())
        .append(new Event(1, "DEPOSIT", 100, 1000))
        .append(new Event(2, "WITHDRAW", 30, 2000));
    EventLog before = log;
    log = log.append(new Event(3, "DEPOSIT", 50, 3000));

    System.out.println("Saldo: " + log.balance() + ", chwilę wcześniej: " + before.balance()); // 120 i 70
    for (Event e : log.filter("DEPOSIT").events()) System.out.println(e);
}` },
    30: { prompt: 'Zaprojektuj bibliotekę z rekordów: record Book(String isbn, String title, String author, int year), record Borrower(String id, String name), record Loan(Book book, Borrower borrower, long borrowedAt, long dueAt), record Library(List<Book> catalog, List<Loan> loans). Metody addBook, borrow i returnBook zwracają nową Library, a overdueLoans(long now) listę przeterminowanych wypożyczeń. Nie pozwól wypożyczyć książki, której nie ma albo którą ktoś już ma.', hint: 'Każda operacja buduje nową listę i zwraca nową Library. Listy zabezpiecz przez List.copyOf w kompaktowym konstruktorze.', solution: `import java.util.ArrayList;
import java.util.List;

record Book(String isbn, String title, String author, int year) { }
record Borrower(String id, String name) { }
record Loan(Book book, Borrower borrower, long borrowedAt, long dueAt) { }
record Library(List<Book> catalog, List<Loan> loans) {
    Library { catalog = List.copyOf(catalog); loans = List.copyOf(loans); }

    private static <T> List<T> plus(List<T> list, T item) {
        List<T> more = new ArrayList<>(list);
        more.add(item);
        return more;
    }
    Library addBook(Book book) { return new Library(plus(catalog, book), loans); }

    Library borrow(Book book, Borrower who, long now, long due) {
        if (!catalog.contains(book)) throw new IllegalArgumentException("Nie mamy: " + book.title());
        for (Loan l : loans) if (l.book().equals(book)) throw new IllegalStateException("Wypożyczona: " + book.title());
        return new Library(catalog, plus(loans, new Loan(book, who, now, due)));
    }
    Library returnBook(Book book) {
        return new Library(catalog, loans.stream().filter(l -> !l.book().equals(book)).toList());
    }
    List<Loan> overdueLoans(long now) { return loans.stream().filter(l -> l.dueAt() < now).toList(); }
}

public static void main(String[] args) {
    Book lalka = new Book("978-1", "Lalka", "Bolesław Prus", 1890);
    Borrower jan = new Borrower("u1", "Jan");

    Library empty = new Library(List.of(), List.of());
    Library stocked = empty.addBook(lalka);
    Library lent = stocked.borrow(lalka, jan, 1000, 2000);

    System.out.println("Po terminie w chwili 3000: " + lent.overdueLoans(3000).size()); // 1
    try {
        lent.borrow(lalka, new Borrower("u2", "Ola"), 1500, 2500);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Wypożyczona: Lalka
    }
    System.out.println("Po zwrocie: " + lent.returnBook(lalka).loans().size()); // 0
    System.out.println("Pierwsza biblioteka dalej pusta: " + empty.catalog().isEmpty()); // true
}` },
  },
  quiz: {
    1: Q('A', 'Od której Javy możesz używać rekordów bez włączania trybu próbnego?', ['16', '8', '11', '21'], 'W 14 i 15 były na próbę. Java 21 dołożyła do nich rozkładanie na części w switch i instanceof.'),
    2: Q('A', 'Do czego służy record?', ['Do trzymania danych, które się nie zmieniają', 'Do zapisu dźwięku', 'Do zapisu w bazie', 'Do pętli po liście'], 'Nazwa myli: chodzi o „zapis” w sensie wiersza danych. Baza ani plik nie mają z tym nic wspólnego.'),
    3: Q('C', 'Czego record Point(int x, int y) {} nie dostanie?', ['Konstruktora', 'Metody x()', 'Metody setX()', 'Metody toString()'], 'Pola są final, więc settera nie da się nawet dopisać. Reszta jest gotowa od razu.'),
    4: Q('B', 'Masz rekord p z polem x. Jak odczytać x w innej klasie?', ['p.getX()', 'p.x()', 'p.x', 'p.get("x")'], 'Pole jest prywatne, więc C się nie skompiluje. Metoda nazywa się dokładnie jak pole, bez „get”.'),
    5: Q('A', 'Czy po utworzeniu rekordu można zmienić jego pole?', ['Nie', 'Tak, przez setter', 'Tak, przez p.x = 5', 'Tylko raz'], 'cannot assign a value to final variable x. Chcesz inną wartość? Zrób nowy rekord.'),
    6: Q('D', 'Co się stanie przy record Punkt(int x) extends Figura { }?', ['Zadziała', 'Zadziała, jeśli Figura jest abstract', 'Wyjątek przy starcie', 'Błąd kompilacji'], 'Rekord ma już nadklasę java.lang.Record. Wspólne cechy opisz interfejsem.'),
    7: Q('C', 'Ile interfejsów może implementować rekord?', ['Żadnego', 'Jeden', 'Ile chcesz', 'Tylko Comparable'], 'Pod tym względem działa jak każda klasa. Zakaz dotyczy tylko extends.'),
    8: Q('B', 'Co wypisze:', ['Point(3, 7)', 'Point[x=3, y=7]', 'Point@1b6d3586', '3 7'], 'Nazwa, nawias kwadratowy, pola z nazwami. C zobaczysz przy zwykłej klasie bez własnego toString().', M('record Point(int x, int y) { }', 'System.out.println(new Point(3, 7));')),
    9: Q('B', 'Co wypisze:', ['false false', 'true false', 'true true', 'false true'], 'equals() patrzy na wartości, a == na to, czy to ten sam obiekt. Tu wartości są równe, ale obiekty dwa.', M('record Punkt(int x, int y) { }', 'Punkt a = new Punkt(1, 2);\nPunkt b = new Punkt(1, 2);\nSystem.out.println(a.equals(b) + " " + (a == b));')),
    10: Q('D', 'Dwa rekordy porównujesz przez ==. Co sprawdzasz?', ['Pierwsze pole', 'Wszystkie pola', 'Nazwę rekordu', 'Czy to ten sam obiekt'], 'To samo co przy zwykłych klasach. Do zawartości służy equals(), i w rekordzie masz je od razu.'),
    11: Q('A', 'record Wiek(int lata) { Wiek { ... } }. Czym jest to Wiek { ... }?', ['Kompaktowym konstruktorem', 'Metodą static', 'Klasą anonimową', 'Blokiem try'], 'Nazwa rekordu i klamry, bez nawiasów. Parametr lata jest w środku dostępny sam z siebie.'),
    12: Q('D', 'Kiedy wartości trafiają do pól, jeśli rekord ma kompaktowy konstruktor?', ['Przed jego kodem', 'W jego trakcie, przez this', 'Przy pierwszym odczycie', 'Same, po jego kodzie'], 'Napisanie this.lata = lata to błąd. Kompilator dopisuje te linie za ostatnią twoją.'),
    13: Q('A', 'Co warto robić w kompaktowym konstruktorze?', ['Sprawdzać i poprawiać dane', 'Zapisywać do bazy', 'Wypisywać menu', 'Uruchamiać wątki'], 'Odrzucić zły wiek, przyciąć spacje, skopiować listę. Tworzenie obiektu nie powinno mieć innych skutków.'),
    14: Q('C', 'Co wypisze:', ['" Ala "', '"ala"', '"Ala"', 'Błąd kompilacji'], 'Zmieniasz parametr, a do pola trafia już przycięty tekst.', M('record Imie(String s) {\n    Imie { s = s.trim(); }\n}', 'System.out.println("\\"" + new Imie(" Ala ").s() + "\\"");')),
    15: Q('D', 'Kompaktowy konstruktor rzuca wyjątek dla new Wiek(-1). Co dostaje wywołujący?', ['Wiek z polem 0', 'null', 'Wiek z polem -1', 'Wyjątek, bez obiektu'], 'Zmienna po lewej stronie = nie dostanie niczego. Zły obiekt nie krąży potem po programie.'),
    16: Q('B', 'Zapisujesz konstruktor z pełną listą: Wiek(int lata) { ... }. O czym trzeba pamiętać?', ['O return', 'O this.lata = lata', 'O słowie record', 'O super()'], 'W tej wersji nic nie dzieje się samo. Bez przypisania: variable lata might not have been initialized.'),
    17: Q('A', 'Który zapis kompaktowego konstruktora się skompiluje?', ['Email { value = value.trim(); }', 'Email() { value = value.trim(); }', 'Email { this.value = value; }', 'record Email { value.trim(); }'], 'Same klamry po nazwie i przypisanie do parametru, a nie do this. W B puste nawiasy oznaczałyby zupełnie inny konstruktor, bez parametrów.'),
    18: Q('A', 'Dodajesz do rekordu Punkt(int x, int y) konstruktor Punkt(int x). Jak go napisać?', ['Punkt(int x) { this(x, 0); }', 'Punkt(int x) { this.x = x; }', 'Punkt(int x) { super(x); }', 'Nie da się'], 'Każda dodatkowa droga musi przejść przez główny konstruktor. Dzięki temu nikt nie ominie sprawdzeń.'),
    19: Q('D', 'Dlaczego lepiej sprawdzać dane w konstruktorze niż w osobnej metodzie validate()?', ['Jest szybciej', 'validate() nie zwróci wyniku', 'Tak wymaga kompilator', 'O validate() można zapomnieć'], 'Konstruktora nie ominie nikt. Kto dostał obiekt Wiek, wie już, że jest poprawny.'),
    20: Q('D', 'W kompaktowym konstruktorze jest samo value.trim(); bez przypisania. Co trafi do pola?', ['null', 'Przycięty tekst', 'Pusty tekst', 'Tekst ze spacjami'], 'trim() nie zmienia napisu, tylko oddaje nowy, a ten został zgubiony. Potrzebne jest value = value.trim().'),
    21: Q('C', 'Czy rekord Kolo(double r) może mieć metodę pole()?', ['Nie, tylko dane', 'Tylko static', 'Tak', 'Tylko z interfejsu'], 'Obliczenia na własnych danych pasują do rekordu bardzo dobrze. kolo.pole() czyta się lepiej niż Geometria.pole(kolo).'),
    22: Q('C', 'Które wywołanie metody static z rekordu jest poprawne?', ['new Punkt.zero()', 'Punkt::new.zero()', 'Punkt.zero()', 'record.zero()'], 'Tak jak Integer.parseInt(). Nazwana metoda mówi więcej niż new Punkt(0, 0).'),
    23: Q('C', 'Co wypisze:', ['15.0 15.0', '20.0 20.0', '20.0 15.0', 'Błąd kompilacji'], 'Metoda zwraca nowy obiekt, a stary zostaje przy swoim. Tak samo działa String.toUpperCase().', M('record Temp(double c) {\n    Temp chlodniej(double o) { return new Temp(c - o); }\n}', 'Temp a = new Temp(20);\nTemp b = a.chlodniej(5);\nSystem.out.println(a.c() + " " + b.c());')),
    24: Q('C', 'Którego pola nie wolno dopisać w klamrach rekordu?', ['static int licznik', 'static final int MAX = 5', 'int licznik', 'private static String s'], 'field declaration must be static. Dane obiektu mają być widoczne w nawiasie, a nie ukryte w środku.'),
    25: Q('A', 'Metoda w rekordzie Kolo(double r) liczy pole. Jak sięgnie po promień?', ['Przez r', 'Tylko przez getR()', 'Przez Kolo.r', 'Przez parametr'], 'W środku pole jest pod ręką. r() też zadziała i ma znaczenie, gdy napisałeś własną wersję tej metody.'),
    26: Q('A', 'Wersje programu (major, minor) mają się sortować. Co powinien zrobić rekord?', ['Implementować Comparable', 'Nadpisać toString()', 'Dziedziczyć po Integer', 'Nic, sortuje się sam'], 'equals() rekord ma gotowe, ale która wersja jest „większa”, musisz powiedzieć sam.'),
    27: Q('D', 'Metoda ma oddać wynik albo opis błędu. Jak pomogą rekordy?', ['Jeden rekord z polem null', 'Rekord z dwoma wynikami', 'Rekord dziedziczący po Exception', 'Rekordy Sukces i Blad z tym samym interfejsem'], 'Kto dostaje wynik, musi najpierw sprawdzić, który to z dwóch. Pole null łatwo przeoczyć, a rekord z C nie powstanie, bo extends jest zabronione.'),
    28: Q('D', 'Czy metoda static w rekordzie Punkt może zrobić new Punkt(0, 0)?', ['Nie, brak this', 'Tylko w main', 'Tylko przez refleksję', 'Tak'], 'Do new nie potrzeba żadnego obiektu. Dokładnie tak działają metody typu Punkt.zero() albo Email.z("...").'),
    29: Q('B', 'record Wezel(int wartosc, Wezel nastepny) { }. Czy rekord może mieć pole własnego typu?', ['Nie, zapętli się', 'Tak', 'Tylko static', 'Tylko jako lista'], 'Pole to strzałka, a nie kopia. Na końcu łańcucha stoi null.'),
    30: Q('B', 'Czy zapis record Para<A, B>(A lewa, B prawa) { } jest poprawny?', ['Nie, rekord nie jest generyczny', 'Tak', 'Tylko dla String', 'Tylko z jedną literą'], 'new Para<>("Ala", 30) przyda się, gdy metoda ma zwrócić dwie rzeczy. Enum takiej możliwości nie ma.'),
    31: Q('C', 'Rekord implementuje interfejs z metodą pole(), ale jej nie ma. Co się stanie?', ['pole() zwróci 0', 'Wyjątek przy wywołaniu', 'Błąd kompilacji', 'Zadziała'], 'Jak w każdej klasie. Wyjątek od reguły: jeśli rekord ma składnik o nazwie pole, metoda jest gotowa sama.'),
    32: Q('B', 'Co wypisze:', ['6.0', '12.0', '0.0', 'Błąd kompilacji'], 'Zmienna ma typ interfejsu, a działa metoda rekordu. To zwykły polimorfizm.', M('interface Figura { double pole(); }\nrecord Prostokat(double a, double b) implements Figura {\n    public double pole() { return a * b; }\n}', 'Figura f = new Prostokat(3, 4);\nSystem.out.println(f.pole());')),
    33: Q('A', 'Logowanie, zakup i wylogowanie mają różne dane. Jak je zapisać?', ['Trzy rekordy i wspólny interfejs', 'Jeden rekord z 10 polami', 'Trzy listy', 'Jeden String'], 'Każde zdarzenie ma tylko to, czego potrzebuje. W jednym dużym rekordzie połowa pól byłaby pusta.'),
    34: Q('D', 'List<Figura>: co można do niej włożyć?', ['Tylko koła', 'Tylko jeden typ naraz', 'Tylko klasy abstrakcyjne', 'Każdy rekord, który jest Figurą'], 'Lista pilnuje interfejsu, a nie konkretnego rekordu.'),
    35: Q('B', 'switch (figura) { case Kolo k -> ... }. Co daje litera k?', ['Kopię koła', 'Gotową zmienną typu Kolo', 'Nazwę klasy', 'Numer gałęzi'], 'Sprawdzenie typu i rzutowanie w jednym. Zaraz za strzałką piszesz k.r(). Działa od Javy 21.'),
    36: Q('B', 'Co wypisze:', ['tekst', 'inne', 'liczba', 'Błąd kompilacji'], 'Double to nie String ani Integer, więc zostaje default. Dla Object jest obowiązkowy.', M('', 'Object o = 2.5;\nString s = switch (o) {\n    case String t -> "tekst";\n    case Integer i -> "liczba";\n    default -> "inne";\n};\nSystem.out.println(s);')),
    37: Q('C', 'Rekord nie jest Comparable. Jak posortować listę osób po wieku?', ['Nie da się', 'lista.sort()', 'lista.sort(Comparator.comparing(Osoba::wiek))', 'lista.sort("wiek")'], 'Osoba::wiek to gotowa metoda odczytu. Dla każdego sortowania możesz podać inną.'),
    38: Q('B', 'Wartość JSON to tekst, liczba albo true/false. Jak to zapisać rekordami?', ['Rekord z trzema polami', 'Osobny rekord na każdy rodzaj', 'Jeden rekord z Object', 'Enum z trzema stałymi'], 'Wspólny interfejs JsonValue pozwala trzymać je razem. Enum wskaże rodzaj, ale nie przechowa dowolnej liczby.'),
    39: Q('B', 'Czy polem rekordu może być interfejs, np. record Ramka(Figura f)?', ['Nie', 'Tak, każdy typ', 'Tylko typy proste', 'Tylko inne rekordy'], 'equals() ramki zapyta wtedy equals() figury. Jeśli figura to zwykła klasa bez equals(), porówna tylko obiekty.'),
    40: Q('A', 'Lista figur, każda sama liczy swoje pole. Co jest potrzebne?', ['Interfejs z pole() i rekordy', 'switch w każdym miejscu', 'Klasa Figura z polem typ', 'Trzy osobne listy'], 'Nowa figura to nowy rekord, a pętla licząca sumę zostaje bez zmian.'),
    41: Q('A', 'W zwykłej klasie też można dać wszędzie final. Co daje rekord?', ['Nie da się o tym zapomnieć', 'final działa szybciej', 'Chroni też listy', 'Nic'], 'Kompilator pilnuje za ciebie. C to częsta pomyłka: zawartości listy final nie chroni ani tu, ani tu.'),
    42: Q('B', 'Co wypisze:', ['Ala', 'Ola', 'null', 'Błąd kompilacji'], 'Rekord trzyma strzałkę do tej samej tablicy. Zmiana z zewnątrz jest widoczna w środku.', M('record Klasa(String[] osoby) { }', 'String[] t = { "Ala" };\nKlasa k = new Klasa(t);\nt[0] = "Ola";\nSystem.out.println(k.osoby()[0]);')),
    43: Q('D', 'Co to jest kopia obronna (defensive copy)?', ['Kopia zapasowa programu', 'Drugi rekord na wszelki wypadek', 'Plik z danymi', 'Własna kopia listy lub tablicy'], 'Po niej każdy ma swoje. Kto podał listę, może ją zmieniać, a rekord tego nie odczuje.'),
    44: Q('A', 'Gdzie skopiować listę podaną do rekordu?', ['W kompaktowym konstruktorze', 'W toString()', 'W metodzie main', 'W equals()'], 'members = List.copyOf(members); i do pola trafia od razu kopia. W main ktoś kiedyś o tym zapomni.'),
    45: Q('B', 'Rekord był kluczem w HashMap, a ktoś zmienił listę w jego polu. Co się stanie przy get()?', ['Znajdzie jak zawsze', 'Może go nie znaleźć', 'Zmieni klucz', 'Usunie wpis'], 'Zmieniła się lista, więc zmienił się hashCode i mapa szuka w innym miejscu. Wpis nadal tam leży, ale jest nieosiągalny.'),
    46: Q('B', 'Które pole też warto skopiować przy tworzeniu rekordu?', ['LocalDate', 'ArrayList', 'Integer', 'String'], 'Pozostałych nie da się zmienić od środka. Stara klasa java.util.Date się zmienia, dlatego dziś wybiera się LocalDate.'),
    47: Q('A', 'Dlaczego pola String nie trzeba kopiować?', ['Napisu nie da się zmienić', 'String jest krótki', 'Java robi to sama', 'Trzeba'], 'Każda metoda, np. toUpperCase(), oddaje nowy napis. Stary zostaje taki, jaki był.'),
    48: Q('B', 'record Osoba(String imie, Adres adres), a Adres to rekord z samych napisów. Czy adres trzeba kopiować?', ['Tak, zawsze', 'Nie', 'Tylko ulicę', 'Tylko w toString()'], 'Nic w środku nie może się zmienić, więc wspólny adres nikomu nie szkodzi.'),
    49: Q('D', 'Jakich pól najlepiej używać w rekordach?', ['Tablic', 'ArrayList', 'StringBuilder', 'Takich, których nie da się zmienić'], 'Liczby, String, daty z java.time, inne rekordy, List.of(). Wtedy kopiowanie w ogóle nie jest potrzebne.'),
    50: Q('B', 'Rekord skopiował tablicę na wejściu. Czy ktoś może ją jeszcze zmienić?', ['Nie', 'Tak, przez k.osoby()[0] = "X"', 'Tylko refleksją', 'Tak, przez k.osoby = null'], 'Metoda odczytu oddaje strzałkę do prawdziwej tablicy. Z List.copyOf() ten problem znika, bo listy nikt nie zmieni.'),
    51: Q('C', 'Co tracisz, zamieniając klasę na rekord?', ['Metody', 'Interfejsy', 'Settery i dziedziczenie', 'Konstruktor'], 'Zyskujesz za to equals(), hashCode() i toString(), których nie trzeba poprawiać po dodaniu pola.'),
    52: Q('C', 'Kiedy lepsza będzie zwykła klasa?', ['Dla współrzędnych', 'Dla adresu', 'Dla konta, którego saldo się zmienia', 'Dla klucza w mapie'], 'Obiekt, który żyje i się zmienia, nie pasuje do rekordu. Pozostałe trzy to gotowe wartości.'),
    53: Q('A', 'Czym rekord różni się od klasy z adnotacją @Data z Lomboka?', ['@Data daje też settery', '@Data nie daje equals()', 'Rekord wymaga biblioteki', 'Niczym'], 'Obiekt z @Data można zmieniać po utworzeniu. Bliżej rekordu jest @Value, też z Lomboka.'),
    54: Q('D', 'API ma zwrócić imię, e-mail i wiek. Co wybrać?', ['Enum', 'Tablicę Object[]', 'Klasę abstrakcyjną', 'Rekord'], 'Trzy gotowe dane i nic więcej. W tablicy nikt by nie wiedział, co leży pod numerem 1.'),
    55: Q('D', 'Twoja klasa musi dziedziczyć po klasie z biblioteki. Czy może być rekordem?', ['Tak', 'Tak, przez implements', 'Tak, jeśli ma jedno pole', 'Nie'], 'Miejsce nadklasy zajmuje java.lang.Record. Możesz za to trzymać rekord jako pole swojej klasy.'),
    56: Q('B', 'Kwota 10 PLN w dwóch obiektach to ta sama kwota. Dlaczego rekord tu pasuje?', ['Bo jest mały', 'Bo porównuje po wartościach', 'Bo liczy pieniądze', 'Bo zaokrągla'], 'Takie obiekty nazywa się value object: liczy się, co zawierają. Klient to inna sprawa, bo dwóch Janów to dwie osoby.'),
    57: Q('B', 'Co wypisze:', ['null', 'skarb', 'Błąd kompilacji', 'Punkt[x=1, y=2]'], 'Szukasz nowym obiektem, ale hashCode() i equals() ma takie same. Zwykła klasa bez nich dałaby null.', M('record Punkt(int x, int y) { }', 'Map<Punkt, String> mapa = new HashMap<>();\nmapa.put(new Punkt(1, 2), "skarb");\nSystem.out.println(mapa.get(new Punkt(1, 2)));', 'import java.util.HashMap;\nimport java.util.Map;')),
    58: Q('B', 'Zespół nie chce dokładać bibliotek. Czym zastąpi klasy danych z Lomboka?', ['Enumem', 'Rekordem', 'Interfejsem', 'Tablicą'], 'Jest w samym języku, więc każdy edytor i narzędzie go rozumie. Potrzebna jest Java 16 lub nowsza.'),
    59: Q('B', 'Jackson zamienia rekord User(String name) na JSON. Jakie pole zobaczysz?', ['getName', 'name', 'record', 'User.name'], 'Nazwa składnika staje się nazwą w JSON. Jackson umie też w drugą stronę: z JSON tworzy rekord przez konstruktor.'),
    60: Q('A', 'Trzeba zmienić jedno pole w rekordzie z dziesięcioma. Co jest niewygodne?', ['Przepisanie pozostałych dziewięciu do new', 'Setter jest prywatny', 'Trzeba zatrzymać program', 'Nic'], 'Zwykle pisze się metodę withWiek(int w), która robi to w jednym miejscu.'),
    61: Q('C', 'record Drzewo(int w, Drzewo lewe, Drzewo prawe). Czym jest lewe?', ['Liczbą', 'Listą', 'Całym mniejszym drzewem albo null', 'Kopią korzenia'], 'Dlatego metody mogą zapytać lewe o to samo, o co pytają całość.'),
    62: Q('B', 'Węzeł drzewa nie ma lewego dziecka. Co stoi w polu lewe?', ['0', 'null', 'Puste drzewo z -1', 'On sam'], 'Zanim zapytasz lewe.suma(), sprawdź, czy nie jest null. Inaczej NullPointerException już przy pierwszym liściu.'),
    63: Q('C', 'Co wypisze:', ['3', '5', '10', '2'], 'Korzeń 5, lewe 3, prawe 2. Każdy węzeł dokłada siebie do sum swoich dzieci.', M('record D(int w, D lewe, D prawe) {\n    int suma() {\n        return w + (lewe == null ? 0 : lewe.suma()) + (prawe == null ? 0 : prawe.suma());\n    }\n}', 'D d = new D(5, new D(3, null, null), new D(2, null, null));\nSystem.out.println(d.suma());')),
    64: Q('C', 'W drzewie mniejsze liczby są po lewej. Szukasz 4, a stoisz na 7. Co dalej?', ['W prawo', 'W obie strony', 'W lewo', 'Koniec, nie ma'], 'Całą prawą stronę pomijasz, bo są tam tylko większe. Stąd szybkość takiego drzewa.'),
    65: Q('C', 'Kiedy cały zagnieżdżony rekord jest naprawdę niezmienny?', ['Zawsze', 'Nigdy', 'Gdy żaden składnik nie da się zmienić', 'Gdy ma jeden poziom'], 'Wystarczy jedna ArrayList gdzieś głęboko i obietnica przestaje działać.'),
    66: Q('A', 'Lista z rekordów: 2 → 3. Dodajesz 1 na początek. Co powstaje?', ['Jeden nowy węzeł, który wskazuje starą listę', 'Kopia całej listy', 'Zmieniona stara lista', 'Lista 2 → 3 → 1'], 'Skoro starej listy nikt nie zmieni, można ją spokojnie współdzielić. Kopiowanie jest zbędne.'),
    67: Q('A', 'Dwa wątki czytają ten sam rekord z samych liczb. Czy potrzebna jest blokada?', ['Nie, nikt go nie zmieni', 'Tak, zawsze', 'Tylko przy odczycie', 'Tylko przy toString()'], 'Kłopoty zaczynają się, gdy ktoś pisze, a ktoś inny czyta. Tu nikt nie pisze.'),
    68: Q('C', 'Graf jest rekordem. Co robi addEdge()?', ['Dopisuje krawędź do siebie', 'Zwraca krawędź', 'Zwraca nowy graf z jedną krawędzią więcej', 'Zwraca true'], 'Trzeba więc napisać g = g.addEdge(e). Samo g.addEdge(e) zgubi wynik.'),
    69: Q('D', 'Każda zmiana kopiuje tablicę z milionem elementów. Co o tym sądzić?', ['Rekordy tego nie robią', 'Kopiowanie jest darmowe', 'Trzeba usunąć final', 'Przy częstych zmianach to za drogo'], 'Zbierz wtedy dane w zwykłej liście i zrób rekord raz, na końcu. Przy małych danych różnicy nie zauważysz.'),
    70: Q('D', 'Konto zapisuje wpłaty i wypłaty zamiast samego salda. Co na tym zyskuje?', ['Mniej danych', 'Krótszy kod', 'Szybszy odczyt salda', 'Całą historię zmian'], 'To event sourcing. Saldo liczysz ze zdarzeń, a że są rekordami, przeszłości nikt nie poprawi.'),
    71: Q('A', 'Co robi case Punkt(int x, int y) -> x + y?', ['Rozkłada punkt na x i y', 'Tworzy nowy punkt', 'Sprawdza, czy x == y', 'Woła konstruktor'], 'Wygląda jak new, a działa odwrotnie: wyjmuje składniki do zmiennych. To record pattern, od Javy 21.'),
    72: Q('C', 'Co wypisze:', ['3', 'Punkt[x=1, y=2]', '1 2', 'Błąd kompilacji'], 'instanceof sprawdził typ i od razu wyjął składniki do a i b. Nazwy wybierasz sam, liczy się kolejność.', M('record Punkt(int x, int y) { }', 'Object o = new Punkt(1, 2);\nif (o instanceof Punkt(int a, int b)) {\n    System.out.println(a + " " + b);\n}')),
    73: Q('D', 'switch obsługuje Kolo i Kwadrat, bez default. Kiedy się skompiluje?', ['Zawsze', 'Nigdy', 'Gdy oba są rekordami', 'Gdy interfejs dopuszcza tylko te dwa'], 'Służy do tego sealed interface Figura permits Kolo, Kwadrat. Przy zwykłym interfejsie ktoś mógłby dopisać trzecią figurę.'),
    74: Q('C', 'Do sealed interface dopisujesz trzeci rekord. Co się stanie ze switchami bez default?', ['Pominą go', 'Rzucą wyjątek', 'Przestaną się kompilować', 'Nic'], 'I o to chodzi: kompilator pokazuje każde miejsce do uzupełnienia.'),
    75: Q('D', '„Wynik to albo sukces z wartością, albo błąd z opisem”. Jak to zapisać w Javie?', ['int z kodem błędu', 'Dwa pola boolean', 'Enum z dwiema stałymi', 'sealed interface i dwa rekordy'], 'Każda możliwość ma własne dane. W innych językach nazywa się to algebraicznym typem danych.'),
    76: Q('D', 'Metoda opisz(Object o) rozpoznaje typ przez switch. Kiedy lepszy jest parametr typu Figura?', ['Nigdy', 'Gdy figur jest dużo', 'Gdy metoda jest static', 'Gdy przyjmujesz tylko figury'], 'Object wpuści także napis i datę, a pomyłka wyjdzie dopiero podczas działania.'),
    77: Q('A', 'record Sukces<T>(T wartosc) implements Wynik<T>. Co znaczy T w new Sukces<>(5)?', ['Integer', 'Object', 'int', 'Nic'], 'Java odgaduje typ z podanej wartości. int nie może być parametrem typu, więc zostaje zapakowany w Integer.'),
    78: Q('D', 'Metoda zwraca Wynik zamiast rzucać wyjątek. Co z tego ma wywołujący?', ['Szybszy kod', 'Mniej klas', 'Pewność sukcesu', 'Widzi w typie, że może się nie udać'], 'O wyjątku RuntimeException dowiesz się z dokumentacji albo w nocy z logów.'),
    79: Q('D', 'Kompaktowy konstruktor przycina napisy w podanej tablicy: fields[i] = fields[i].trim(). Co jest nie tak?', ['trim() nie działa', 'Brakuje return', 'Tablica jest final', 'Zmienia tablicę wywołującego'], 'Ktoś podał swoje dane i zastał je przerobione. Najpierw fields = fields.clone().'),
    80: Q('C', 'Którą rzecz w rekordzie piszesz zwykle sam?', ['hashCode()', 'Metody odczytu', 'Sprawdzanie danych', 'toString()'], 'Kompilator nie wie, że wiek nie może być ujemny. Resztę dostajesz za darmo.'),
    81: Q('D', 'Rekord ma pole haslo, a program robi log.info("Dane: " + user). Co trafi do logu?', ['Same gwiazdki', 'Tylko imię', 'Nic', 'Hasło jawnym tekstem'], 'Automatyczny toString() wypisuje wszystko. Napisz własny albo nie trzymaj hasła w takim rekordzie.'),
    82: Q('A', 'Rekord zapisany w klasie Sklep chce czytać zwykłe pole sklepu. Co się stanie?', ['Kod się nie skompiluje', 'Zadziała', 'Dostanie null', 'Zadziała, jeśli pole jest public'], 'Rekord w klasie jest static sam z siebie i nie zna żadnego sklepu. Podaj mu wartość w nawiasie.'),
    83: Q('B', 'Dni tygodnia i punkty na mapie. Co zapiszesz enumem, a co rekordem?', ['Oba enumem', 'Dni enumem, punkty rekordem', 'Dni rekordem, punkty enumem', 'Oba rekordem'], 'Dni wypiszesz wszystkie, punktów się nie da. Rekordy tworzysz przez new, ile potrzebujesz.'),
    84: Q('C', 'Interfejs ma metodę default opis(). Czy rekord musi ją pisać?', ['Tak', 'Rekord jej nie dostanie', 'Nie, dostaje gotową', 'Tylko jako static'], 'Jeśli chce, może ją nadpisać. Interfejsy z default to jedyny sposób, żeby rekordy dzieliły kod.'),
    85: Q('D', 'Do klasy z ręcznym equals() dochodzi pole. A do rekordu?', ['W obu trzeba poprawić equals()', 'W żadnym', 'Rekord przestanie działać', 'Rekord uwzględni je sam'], 'W klasie łatwo zapomnieć i dwa różne obiekty wychodzą równe. Taki błąd potrafi długo pozostać niezauważony.'),
    86: Q('C', 'Czym zastąpisz: if (o instanceof Kolo) { Kolo k = (Kolo) o; ... }?', ['if (o == Kolo k)', 'if (o.equals(Kolo))', 'if (o instanceof Kolo k)', 'Niczym'], 'Rzutowanie dzieje się samo, od Javy 16. switch z case Kolo k to ta sama sztuczka dla wielu typów.'),
    87: Q('A', 'Wersje 1.9 i 1.10. Dlaczego nie porównywać ich jako napisów?', ['"1.10" wyszłoby mniejsze', 'Napisów nie da się porównać', 'Bo mają kropki', 'Można'], 'Znak „1” stoi przed „9”. Rekord Wersja(int major, int minor) porównuje liczby, więc 10 jest większe.'),
    88: Q('A', 'Przed którym polem w rekordzie musisz napisać final?', ['Przed żadnym', 'Przed każdym', 'Tylko przed listą', 'Tylko przed pierwszym'], 'Wszystkie są final z definicji. Znaczenie jest to samo co zwykle: strzałki nie zmienisz, zawartość listy tak.'),
    89: Q('B', 'Rekord ma 12 składników i new jest nieczytelne. Co może pomóc?', ['Settery', 'Builder, który na końcu zwróci rekord', 'Więcej konstruktorów', 'Pola public'], 'Builder zbiera dane i może się zmieniać, a gotowy rekord już nie. Czasem lepiej podzielić go na dwa mniejsze.'),
    90: Q('C', 'Ile linii ma najprostszy rekord z trzema polami?', ['Około 40', 'Około 10', 'Jedną', 'Trzy'], 'record Osoba(String imie, String email, int wiek) { }. Ta sama klasa z equals() i resztą to jakieś 40 linii.'),
    91: Q('C', 'Która deklaracja rekordu jest poprawna?', ['record Punkt { int x; int y; }', 'class record Punkt(int x)', 'record Punkt(int x, int y) { }', 'record Punkt(x, y) { }'], 'Składniki z typami w nawiasie, a potem klamry, nawet puste.'),
    92: Q('C', 'Które zdanie o rekordzie jest fałszywe?', ['Może mieć metody', 'Może implementować interfejs', 'Można zrobić jego podklasę', 'Może być generyczny'], 'cannot inherit from final. Podklasa mogłaby dołożyć zmienne pole i popsuć equals().'),
    93: Q('A', 'Jak trzymać kwotę w rekordzie Cena?', ['Jako long w groszach', 'Jako double', 'Jako float', 'Jako String'], 'double daje 0.1 + 0.2 = 0.30000000000000004. Drugie dobre wyjście to BigDecimal.'),
    94: Q('A', 'Który typ nie może mieć parametru <T>?', ['enum', 'record', 'interfejs', 'klasa'], 'Stałe enuma są jedne na cały program, więc nie miałyby skąd wziąć różnych T.'),
    95: Q('B', 'Stary kod ma zmienną int record = 5. Czy skompiluje się w Javie 21?', ['Nie', 'Tak', 'Tylko z cudzysłowem', 'Tylko w main'], 'record jest słowem specjalnym tylko tam, gdzie zaczyna się deklaracja typu. Klasy o nazwie record już jednak nie zrobisz.'),
    96: Q('D', 'Po czym poznać, że dane pasują do rekordu?', ['Jest ich dużo', 'Często się zmieniają', 'Są w bazie', 'Równe dane znaczą to samo'], 'Dwa adresy z tą samą ulicą i miastem to jeden adres. Dwa konta z tym samym saldem to dalej dwa konta.'),
    97: Q('C', 'Które zadanie jest dobre dla rekordu?', ['Koszyk, do którego się dokłada', 'Połączenie z bazą', 'Współrzędne x, y, z', 'Licznik kliknięć'], 'Punkt po prostu jest. Pozostałe mają swój stan, który zmienia się w czasie.'),
    98: Q('B', 'Gdzie w rekordzie zapisać @NotNull dla pola imie?', ['Nad equals()', 'W nawiasie, przed String imie', 'Tylko w konstruktorze', 'Nie wolno'], 'record Osoba(@NotNull String imie) { }. Sama adnotacja niczego nie sprawdza, robi to dopiero biblioteka, np. w Springu.'),
    99: Q('D', 'Co wypisze:', ['true', 'Błąd kompilacji', 'null', 'false'], 'Tablice nie mają equals() patrzącego na zawartość, a rekord je o to pyta. Z List.of(1) wyszłoby true.', M('record Dane(int[] t) { }', 'Dane a = new Dane(new int[]{ 1 });\nDane b = new Dane(new int[]{ 1 });\nSystem.out.println(a.equals(b));')),
    100: Q('D', 'Metoda w pętli potrzebuje na chwilę pary: imię i wynik. Jak najkrócej?', ['Dwie osobne listy', 'Object[]', 'Nowy plik z klasą', 'Rekord zapisany w tej metodzie'], 'record Wynik(String imie, int punkty) { } może stać tuż nad pętlą. Reszta programu go nie zobaczy.'),
  },
  grafiki: [
    { plik: 'q-rowne', pytania: [9, 10, 57], svg: ['pamiec', { title: 'Dwa punkty o tej samej zawartości',
      alt: 'Zmienne a i b wskazują dwa osobne obiekty Punkt z takimi samymi wartościami x i y, więc equals daje true, a porównanie przez == false.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 1, row: 1 }], objects: [{ name: 'Punkt', lines: ['x = 1', 'y = 2'], row: 0, tone: 'ok' }, { name: 'Punkt', lines: ['x = 1', 'y = 2'], row: 1, tone: 'ok' }], note: 'equals() porównuje środek pudełek: true. == porównuje strzałki: false.' }] },
    { plik: 'q-kompaktowy', pytania: [12, 14, 15, 20], svg: ['przeplyw', { title: 'Kiedy działa kompaktowy konstruktor',
      alt: 'Najpierw wartości trafiają do parametrów, potem działa twój kod, a na końcu kompilator zapisuje parametry do pól.',
      steps: [{ code: 'new Imie(" Ala ")', lines: ['parametr s', '= " Ala "'], tone: 'host' }, { code: 's = s.trim()', lines: ['twój kod', 'poprawia s'], tone: 'net' }, { code: 'this.s = s', lines: ['dopisuje', 'kompilator'], tone: 'vio' }, { code: 'gotowy', lines: ['s() oddaje', '"Ala"'], tone: 'ok' }], note: 'Samo s.trim(); bez s = nie zmienia parametru.' }] },
    { plik: 'q-konstruktory', pytania: [16, 17, 18], svg: ['warstwy', { title: 'Trzy konstruktory rekordu Punkt(int x, int y)',
      alt: 'Kompaktowy nie ma nawiasów i sam zapisuje pola, pełny wymaga ręcznego przypisania każdego pola, a dodatkowy musi wywołać this z wszystkimi wartościami.',
      rows: [{ name: 'kompaktowy', desc: 'Punkt { ... }', tag: 'pola same', tone: 'ok' }, { name: 'pełny', desc: 'Punkt(int x, int y) { ... }', tag: 'this.x = x', tone: 'net' }, { name: 'dodatkowy', desc: 'Punkt(int x) { ... }', tag: 'this(x, 0)', tone: 'host' }], note: 'Kompaktowy i pełny to ten sam konstruktor, więc wybierasz jeden z nich.' }] },
    { plik: 'q-wspolna-tablica', pytania: [42, 45, 79], svg: ['pamiec', { title: 'Bez kopii: jedna tablica, dwoje właścicieli',
      alt: 'Zmienna t i pole osoby w rekordzie wskazują tę samą tablicę, więc zmiana przez t jest widoczna w rekordzie.',
      vars: [{ name: 'k', to: 0, row: 0 }, { name: 't', to: 1, row: 1 }], objects: [{ name: 'Klasa', lines: ['osoby'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'String[]', lines: ['{ "Ola" }'], col: 1, row: 0.5, tone: 'no' }], note: 'final pilnuje tylko strzałki z rekordu, a nie środka tablicy.' }] },
    { plik: 'q-kopia', pytania: [43, 44, 50], svg: ['pamiec', { title: 'Z kopią: każdy ma swoją tablicę',
      alt: 'Pole osoby w rekordzie wskazuje własną kopię tablicy z wartością Ala, a zmienna t osobną tablicę z wartością Ola.',
      vars: [{ name: 'k', to: 0, row: 0 }, { name: 't', to: 2, row: 1 }], objects: [{ name: 'Klasa', lines: ['osoby'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'String[] (kopia)', lines: ['{ "Ala" }'], col: 1, row: 0, tone: 'ok' }, { name: 'String[]', lines: ['{ "Ola" }'], col: 1, row: 1, tone: 'host' }], note: 'k.osoby() nadal oddaje strzałkę do kopii, więc tam też zwróć clone().' }] },
    { plik: 'q-co-wybrac', pytania: [52, 54, 83, 96, 97], svg: ['warstwy', { title: 'Rekord, enum czy klasa?',
      alt: 'Enum dla listy znanej z góry, rekord dla danych porównywanych po wartości, klasa dla obiektów, które się zmieniają lub mają własną tożsamość.',
      rows: [{ name: 'dni tygodnia', desc: 'umiesz wypisać wszystkie', tag: 'enum', tone: 'vio' }, { name: 'punkt, adres', desc: 'równe dane znaczą to samo', tag: 'record', tone: 'ok' }, { name: 'konto', desc: 'saldo się zmienia, konto to samo', tag: 'klasa', tone: 'host' }], note: 'Pytanie pomocnicze: czy po zmianie danych to nadal ten sam obiekt?' }] },
    { plik: 'q-nowy-obiekt', pytania: [5, 23, 60, 68], svg: ['pamiec', { title: 'chlodniej(5) robi nowy obiekt',
      alt: 'Zmienna a nadal wskazuje rekord z temperaturą 20, a b nowy rekord z temperaturą 15.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 1, row: 1 }], objects: [{ name: 'Temp', lines: ['c = 20.0'], row: 0, tone: 'net' }, { name: 'Temp (nowy)', lines: ['c = 15.0'], row: 1, tone: 'ok' }], note: 'Bez przypisania wyniku do zmiennej nowy obiekt przepada.' }] },
    { plik: 'q-drzewo', pytania: [61, 62, 63], svg: ['pamiec', { title: 'Drzewo z rekordów: 5, a pod nim 3 i 2',
      alt: 'Zmienna d wskazuje węzeł 5. Pole d.lewe prowadzi do węzła 3, a d.prawe do węzła 2. Oba liście mają null w obu polach.',
      vars: [{ name: 'd', to: 0, row: 0 }, { name: 'd.lewe', to: 1, row: 1 }, { name: 'd.prawe', to: 2, row: 2 }], objects: [{ name: 'D', lines: ['w = 5', 'lewe i prawe: poniżej'], row: 0, tone: 'host' }, { name: 'D', lines: ['w = 3', 'null, null'], row: 1, tone: 'ok' }, { name: 'D', lines: ['w = 2', 'null, null'], row: 2, tone: 'ok' }], note: 'suma(): liście oddają 3 i 2, korzeń dokłada 5, razem 10.' }] },
    { plik: 'q-lista', pytania: [29, 66], svg: ['pamiec', { title: 'Nowy węzeł na początku starej listy',
      alt: 'Zmienna nowa wskazuje węzeł 1, którego następnikiem jest węzeł 2 ze starej listy. Zmienna stara dalej wskazuje węzeł 2.',
      vars: [{ name: 'nowa', to: 0, row: 0 }, { name: 'stara', to: 1, row: 1 }], objects: [{ name: 'Wezel', lines: ['wartosc = 1'], col: 0, row: 0, tone: 'ok', to: 1 }, { name: 'Wezel', lines: ['wartosc = 2', 'dalej: 3'], col: 1, row: 0.5, tone: 'net' }], note: 'Obie listy korzystają z tych samych węzłów 2 i 3. Nikt ich nie zmieni.' }] },
    { plik: 'q-rozkladanie', pytania: [35, 71, 72, 86], svg: ['warstwy', { title: 'Od sprawdzenia typu do gotowych zmiennych',
      alt: 'Stary zapis wymaga instanceof i rzutowania, instanceof z nazwą daje gotową zmienną, a wzorzec rekordu od razu wyjmuje składniki.',
      rows: [{ name: 'dawniej', desc: 'o instanceof Punkt, potem (Punkt) o', tag: '3 kroki', tone: 'brak' }, { name: 'Java 16', desc: 'o instanceof Punkt p', tag: 'masz p', tone: 'net' }, { name: 'Java 21', desc: 'o instanceof Punkt(int a, int b)', tag: 'masz a i b', tone: 'ok' }], note: 'Te same zapisy działają po case w switch (Java 21).' }] },
    { plik: 'q-sealed', pytania: [73, 74, 75], svg: ['warstwy', { title: 'Czy switch potrzebuje default?',
      alt: 'Dla Object i zwykłego interfejsu default jest potrzebny, a dla sealed interface z obsłużonymi wszystkimi rekordami nie.',
      rows: [{ name: 'Object', desc: 'może przyjść cokolwiek', tag: 'tak', tone: 'host' }, { name: 'interface', desc: 'ktoś dopisze nowy typ', tag: 'tak', tone: 'host' }, { name: 'sealed interface', desc: 'permits Kolo, Kwadrat i nic więcej', tag: 'nie', tone: 'ok' }], note: 'Zamknięta lista pozwala kompilatorowi sprawdzić, czy jest komplet.' }] },
  ],
};
