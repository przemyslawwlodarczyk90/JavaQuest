// 02/13 Enumy
const M = (klasy, main) => (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Czasem zmienna powinna przyjmować tylko jedną z kilku znanych wartości: dzień tygodnia, kierunek świata, status zamówienia. Ta lekcja pokazuje narzędzie Javy zaprojektowane dokładnie do tego: typ wyliczeniowy `enum`.' },
    { naglowek: 'Czym jest enum — i czym NIE jest', tekst: '`enum` to specjalny rodzaj klasy z zamkniętą listą nazwanych obiektów, czyli stałych. Zmienna tego typu wskazuje jedną z nich albo `null`, i nic poza tym: `Direction d = 5;` się nie skompiluje.\n\nEnum nie jest tylko wygodniejszym zestawem liczb `int`. To prawdziwa klasa: może mieć pola, konstruktor (zawsze prywatny, nawet gdy nie napiszesz `private`) i metody, także inne dla każdej stałej.' },
    { naglowek: 'Enum jako menu dnia w restauracji', tekst: 'Restauracja z menu dnia podaje tylko dania z listy. Gość nie zamówi czegoś, czego w karcie nie ma, a kelner nie musi się zastanawiać, czy zamówienie ma sens.\n\nTak działa enum: `Direction dir` może wskazywać `NORTH`, `SOUTH`, `EAST` albo `WEST`, a literówkę wyłapie kompilator. Jedyna rzecz, na którą trzeba uważać, to puste zamówienie, czyli `null`.' },
    { naglowek: 'Każda stała enum ma swoją nazwę i numer porządkowy', tekst: '`Direction.NORTH` to nie liczba, tylko obiekt z wbudowanymi metodami. Każda stała istnieje raz, więc wszystkie zmienne z tą samą wartością wskazują ten sam obiekt:', kod: `enum Direction { NORTH, SOUTH, EAST, WEST }

Direction.NORTH.name()     -> "NORTH"  (nazwa jako tekst)
Direction.NORTH.ordinal()  -> 0        (pozycja na liście, liczona od zera)
Direction.SOUTH.ordinal()  -> 1
Direction.values()         -> [NORTH, SOUTH, EAST, WEST]  (tablica wszystkich stałych)`, grafika: { plik: 'jeden-obiekt', svg: ['pamiec', {
      title: 'Dwie zmienne, jeden obiekt NORTH',
      alt: 'Zmienne dir i start wskazują ten sam obiekt NORTH, a zmienna cel wskazuje osobny obiekt SOUTH.',
      vars: [{ name: 'dir', to: 0, row: 0 }, { name: 'start', to: 0, row: 1 }, { name: 'cel', to: 1, row: 2 }],
      objects: [{ name: 'Direction.NORTH', lines: ['ordinal = 0'], row: 0.5, tone: 'ok' }, { name: 'Direction.SOUTH', lines: ['ordinal = 1'], row: 2, tone: 'net' }],
      note: 'Dlatego dir == start daje true i to jest poprawne porównanie.' }] } },
    { naglowek: 'Najprostszy enum', kod: `enum Direction {
    NORTH, SOUTH, EAST, WEST
}

Direction dir = Direction.NORTH;
System.out.println(dir);            // NORTH
System.out.println(dir.ordinal());  // 0

Direction zTekstu = Direction.valueOf("SOUTH"); // String -> enum
// Direction.valueOf("south") rzuci IllegalArgumentException: liczy się wielkość liter` },
    { naglowek: 'Enum z polami, konstruktorem i metodą', tekst: 'Stałe mogą nosić własne dane. Podajesz je w nawiasie, a konstruktor wykonuje się raz dla każdej stałej. Lista stałych musi być na początku i kończyć się średnikiem.', kod: `enum Planet {
    EARTH("Ziemia", 5.972e24, 6.371e6),
    MARS("Mars", 6.417e23, 3.3895e6);

    private final String polishName;
    private final double massKg;
    private final double radiusM; // w metrach

    Planet(String polishName, double massKg, double radiusM) { // zawsze prywatny
        this.polishName = polishName;
        this.massKg = massKg;
        this.radiusM = radiusM;
    }

    double surfaceGravity() {
        final double G = 6.67430E-11;
        return G * massKg / (radiusM * radiusM); // Ziemia: ok. 9.8, Mars: ok. 3.7
    }
}` },
    { naglowek: 'Co dzieje się przy Planet.EARTH.surfaceGravity()', tekst: '1. Przy pierwszym użyciu klasy `Planet` Java tworzy wszystkie jej stałe po kolei, także `MARS`, choć nikt o nią nie prosił. Konstruktor wykonuje się raz dla każdej.\n2. `Planet.EARTH` wskazuje już istniejący obiekt. Nowego nie zrobisz: `new Planet(...)` to błąd kompilacji.\n3. `surfaceGravity()` używa masy i promienia zapisanych w `EARTH`.\n4. Wynik to ok. 9,8 dla Ziemi i 3,7 dla Marsa. Kod metody jest jeden, dane w każdej stałej inne.' },
    { naglowek: 'switch z enumem jest wyczerpujący (Java 14+)', tekst: 'Wyrażenie `switch`, czyli takie, które zwraca wartość, musi obsłużyć każdą stałą. Jeśli wymienisz wszystkie, nie potrzebujesz `default`. Gdy później dopiszesz stałą do enuma, kompilator pokaże każde wyrażenie, w którym jej brakuje.\n\nUwaga: zwykła instrukcja `switch`, która tylko coś robi i nic nie zwraca, tego nie pilnuje, nawet ze strzałkami. Brakującą stałą po cichu pominie. Kiedy możesz, zwracaj wynik, zamiast wypisywać go w środku.\n\nObie wersje mają jeszcze jedną wspólną cechę: dla `null` rzucają `NullPointerException`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: 'Statusy zamówień (`NEW`, `PAID`, `SHIPPED`, `CANCELLED`), dni tygodnia (`java.time.DayOfWeek`), poziomy logowania, role użytkowników, warianty zachowania (np. sposób dostawy, który sam liczy swoją cenę).\n\nDo zbiorów i map z enumem służą `EnumSet` i `EnumMap`. Działają jak `HashSet` i `HashMap`, ale są lżejsze i trzymają kolejność z deklaracji.' },
    { naglowek: 'Pułapka: zapisywanie ordinal() jako trwałego identyfikatora', tekst: '`ordinal()` to pozycja stałej na liście w kodzie, a nie jej stały numer. Jeśli zapiszesz tę liczbę do bazy, a ktoś później wstawi nową stałą w środku albo zmieni kolejność, stare zapisy zaczną oznaczać coś innego. Żaden błąd się nie pojawi.' },
    { naglowek: 'Zapis ordinal() do bazy danych', tekst: 'Ktoś dopisuje `CONFIRMED` przed `SHIPPED`. Od tej chwili każda zapisana wcześniej dwójka oznacza „potwierdzone” zamiast „wysłane”.', kod: `enum OrderStatus { NEW, PAID, SHIPPED, CANCELLED }

int statusCode = OrderStatus.SHIPPED.ordinal(); // 2, bo SHIPPED jest trzecie na liście
zapiszDoBazy(statusCode); // za rok ta dwójka może znaczyć coś innego`, grafika: { plik: 'ordinal-w-bazie', svg: ['warstwy', {
      title: 'Co znaczy zapisana w bazie dwójka',
      alt: 'Przed zmianą numer 2 oznacza SHIPPED. Po wstawieniu CONFIRMED na trzecią pozycję ten sam numer 2 oznacza CONFIRMED, a SHIPPED ma numer 3.',
      rows: [{ name: 'lista przedtem', desc: 'NEW, PAID, SHIPPED, CANCELLED', tag: '2 = SHIPPED', tone: 'ok' }, { name: 'ktoś wstawia', desc: 'CONFIRMED między PAID i SHIPPED', tag: 'zmiana kodu', tone: 'host' }, { name: 'lista potem', desc: 'NEW, PAID, CONFIRMED, SHIPPED, CANCELLED', tag: '2 = CONFIRMED', tone: 'no' }],
      note: 'W bazie nic się nie zmieniło, zmienił się tylko sens liczby.' }] } },
    { naglowek: 'Naprawa: zapisz name() albo jawny, stabilny kod', tekst: '`name()` nie zależy od kolejności, więc nową stałą możesz dopisać gdziekolwiek. Zaszkodzi mu tylko zmiana nazwy stałej. Jeśli chcesz mieć i na to swobodę, dodaj do enuma pole `code` i zapisuj je.', kod: `enum OrderStatus { NEW, PAID, SHIPPED, CANCELLED }

String statusCode = OrderStatus.SHIPPED.name(); // "SHIPPED", niezależnie od kolejności
zapiszDoBazy(statusCode);

OrderStatus odczytany = OrderStatus.valueOf(statusCode); // z powrotem na enum` },
    { naglowek: 'Kiedy enum, a kiedy stała int/String', tekst: 'Użyj enuma, gdy znasz wszystkie wartości z góry i zmieniają się razem z kodem: dni tygodnia, statusy, kierunki. Pomyłkę wyłapie wtedy kompilator.\n\nZwykłych danych (`String`, tabela w bazie) użyj, gdy lista żyje poza kodem: kategorie dodawane przez administratora, miasta, użytkownicy. Nowa stała w enumie wymaga przebudowania i ponownego wdrożenia aplikacji.' },
    { naglowek: 'Podsumowanie', tekst: 'Enum to zamknięta lista nazwanych obiektów. Wbudowane metody: `name()`, `ordinal()`, `values()`, `valueOf()`. Może mieć pola, prywatny konstruktor i metody, wspólne albo osobne dla każdej stałej. Porównuj przez `==`. Wyrażenie `switch` pilnuje, czy obsłużono wszystkie stałe. Nie zapisuj na stałe `ordinal()`, tylko `name()` albo własny kod. Do zbiorów i map z enumem służą `EnumSet` i `EnumMap`.' },
  ],
  zamiany: [],
  zadania: {
    1: { solution: `enum Day { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY }

public static void main(String[] args) {
    for (Day d : Day.values()) System.out.print(d + " ");
    System.out.println();
    System.out.println(Day.WEDNESDAY.name() + " " + Day.WEDNESDAY.ordinal()); // WEDNESDAY 2, bo liczymy od zera
}` },
    2: { solution: `enum Season { SPRING, SUMMER, AUTUMN, WINTER }

static String describe(Season s) {
    return switch (s) {
        case SPRING -> "Wiosna: jazda na rowerze";
        case SUMMER -> "Lato: pływanie";
        case AUTUMN -> "Jesień: grzybobranie";
        case WINTER -> "Zima: narty";
    }; // bez default, bo są wszystkie cztery
}

public static void main(String[] args) {
    System.out.println(describe(Season.SUMMER));
    System.out.println(describe(Season.WINTER));
}` },
    3: { solution: `enum Direction { NORTH, SOUTH, EAST, WEST }

public static void main(String[] args) {
    Direction d = Direction.valueOf("NORTH");
    System.out.println(d);
    try {
        Direction.valueOf("UP");
    } catch (IllegalArgumentException e) {
        System.out.println("Błąd: " + e.getMessage()); // No enum constant ...Direction.UP
    }
}` },
    4: { solution: `enum Planet {
    MERCURY("Merkury", 0.39), VENUS("Wenus", 0.72), EARTH("Ziemia", 1.0), MARS("Mars", 1.52);

    final String polishName;
    final double distanceFromSunAU;

    Planet(String polishName, double distanceFromSunAU) {
        this.polishName = polishName;
        this.distanceFromSunAU = distanceFromSunAU;
    }
}

public static void main(String[] args) {
    for (Planet p : Planet.values())
        System.out.println(p.polishName + ": " + p.distanceFromSunAU + " AU");
}` },
    5: { solution: `enum Coin {
    PENNY(1), NICKEL(5), DIME(10), QUARTER(25);

    final int cents;
    Coin(int cents) { this.cents = cents; }

    double toDollars() { return cents / 100.0; } // 100.0, bo 25 / 100 w int daje 0
}

public static void main(String[] args) {
    for (Coin c : Coin.values())
        System.out.println(c + ": " + c.cents + " centów = $" + c.toDollars());
}` },
    6: { hint: 'compareTo() dla enumów porównuje pozycje na liście: stała zapisana później jest „większa”.', solution: `enum Priority { LOW, MEDIUM, HIGH, CRITICAL }

public static void main(String[] args) {
    System.out.println(Priority.HIGH.ordinal() > Priority.LOW.ordinal());      // true
    System.out.println(Priority.CRITICAL.compareTo(Priority.LOW) > 0);         // true

    Priority max = Priority.values()[0];
    for (Priority p : Priority.values()) if (p.compareTo(max) > 0) max = p;
    System.out.println("Największy: " + max); // CRITICAL
}` },
    7: { solution: `import java.util.EnumMap;
import java.util.Random;

enum Color { RED, GREEN, BLUE, YELLOW, ORANGE }

public static void main(String[] args) {
    Random rnd = new Random();
    Color[] all = Color.values();
    Color[] chosen = new Color[3];
    for (int i = 0; i < chosen.length; i++) chosen[i] = all[rnd.nextInt(all.length)];

    EnumMap<Color, Integer> counts = new EnumMap<>(Color.class);
    for (Color c : all) counts.put(c, 0);                   // kolory, których nie wylosowano, też pokażemy
    for (Color c : chosen) counts.merge(c, 1, Integer::sum);
    System.out.println(java.util.Arrays.toString(chosen));
    System.out.println(counts); // kolejność jak w deklaracji
}` },
    8: { solution: `enum TrafficLight {
    RED, YELLOW, GREEN;

    TrafficLight next() {
        return switch (this) {
            case RED -> GREEN;
            case GREEN -> YELLOW;
            case YELLOW -> RED;
        };
    }
}

public static void main(String[] args) {
    TrafficLight light = TrafficLight.RED;
    for (int i = 0; i < 6; i++) {
        TrafficLight after = light.next();
        System.out.println(light + " -> " + after);
        light = after;
    }
}` },
    9: { solution: `enum Operation {
    PLUS { double apply(double a, double b) { return a + b; } },
    MINUS { double apply(double a, double b) { return a - b; } },
    TIMES { double apply(double a, double b) { return a * b; } },
    DIVIDE { double apply(double a, double b) { return a / b; } };

    abstract double apply(double a, double b); // po średniku kończącym listę
}

public static void main(String[] args) {
    for (Operation op : Operation.values())
        System.out.println(op + "(10, 3) = " + op.apply(10, 3));
}` },
    10: { hint: 'Java tworzy INSTANCE sama i tylko raz. Drugiego obiektu nie zrobi ani refleksja, ani odczyt z pliku (deserializacja).', solution: `enum AppConfig {
    INSTANCE;

    private final String dbUrl = "jdbc:postgresql://localhost/db";
    private final int maxConn = 10;

    String getConnectionString() { return dbUrl + " (maks. połączeń: " + maxConn + ")"; }
}

public static void main(String[] args) {
    AppConfig c1 = AppConfig.INSTANCE;
    AppConfig c2 = AppConfig.valueOf("INSTANCE");
    System.out.println(c1 == c2); // true
    System.out.println(c1.getConnectionString());
}` },
    11: { solution: `import java.util.EnumSet;

enum Permission { READ, WRITE, EXECUTE, DELETE, ADMIN }

public static void main(String[] args) {
    EnumSet<Permission> adminPermissions = EnumSet.allOf(Permission.class);
    EnumSet<Permission> readOnlyPermissions = EnumSet.of(Permission.READ);

    boolean hasAll = true;
    for (Permission p : Permission.values()) hasAll = hasAll && adminPermissions.contains(p);
    System.out.println("Admin ma wszystko: " + hasAll); // true
    System.out.println("Brakuje do odczytu: " + EnumSet.complementOf(readOnlyPermissions)); // [WRITE, EXECUTE, DELETE, ADMIN]
}` },
    12: { solution: `import java.util.EnumMap;
import java.util.Map;

enum Weekday { MON, TUE, WED, THU, FRI }

public static void main(String[] args) {
    EnumMap<Weekday, String> plan = new EnumMap<>(Weekday.class);
    plan.put(Weekday.FRI, "Historia"); // dodany pierwszy, a wypisze się ostatni
    plan.put(Weekday.MON, "Matematyka");
    plan.put(Weekday.TUE, "Fizyka kwantowa");
    plan.put(Weekday.WED, "WF");
    plan.put(Weekday.THU, "Informatyka");

    Map.Entry<Weekday, String> longest = null;
    for (Map.Entry<Weekday, String> e : plan.entrySet()) {
        System.out.println(e.getKey() + ": " + e.getValue());
        if (longest == null || e.getValue().length() > longest.getValue().length()) longest = e;
    }
    System.out.println("Najdłuższa nazwa: " + longest.getKey() + ", " + longest.getValue());
}` },
    13: { solution: `enum OrderStatus {
    PLACED, PROCESSING, SHIPPED, DELIVERED, CANCELLED;

    boolean canTransitionTo(OrderStatus next) {
        return switch (this) {
            case PLACED -> next == PROCESSING || next == CANCELLED;
            case PROCESSING -> next == SHIPPED || next == CANCELLED;
            case SHIPPED -> next == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}

public static void main(String[] args) {
    OrderStatus status = OrderStatus.PLACED;
    OrderStatus[] attempts = { OrderStatus.DELIVERED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.CANCELLED, OrderStatus.DELIVERED };
    for (OrderStatus next : attempts) {
        if (status.canTransitionTo(next)) {
            System.out.println(status + " -> " + next);
            status = next;
        } else {
            System.out.println("Niedozwolone: " + status + " -> " + next);
        }
    }
}` },
    14: { hint: 'Zamień tekst na wielkie litery przez toUpperCase(Locale.ROOT) i dopiero podaj do valueOf(). Bez Locale.ROOT na komputerze z tureckimi ustawieniami „i” zmieni się w „İ”.', solution: `import java.util.Locale;

enum HttpMethod {
    GET, POST, PUT, DELETE, PATCH;

    static HttpMethod fromString(String s) {
        if (s == null) return null;
        try {
            return valueOf(s.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            return null; // nieznana metoda; można też rzucić własny wyjątek
        }
    }
}

public static void main(String[] args) {
    for (String s : new String[]{ "get", "POST", "Delete", "UNKNOWN" })
        System.out.println(s + " -> " + HttpMethod.fromString(s));
}` },
    15: { solution: `enum Op {
    ADD { double calc(double a, double b) { return a + b; } },
    SUB { double calc(double a, double b) { return a - b; } },
    MUL { double calc(double a, double b) { return a * b; } },
    DIV { double calc(double a, double b) { return a / b; } },
    MOD { double calc(double a, double b) { return a % b; } },
    POW { double calc(double a, double b) { return Math.pow(a, b); } };

    abstract double calc(double a, double b);
}

class Calculator {
    static double eval(double a, Op op, double b) { return op.calc(a, b); }

    static double eval(String expression) { // np. "2 POW 10"
        String[] parts = expression.split(" ");
        return eval(Double.parseDouble(parts[0]), Op.valueOf(parts[1]), Double.parseDouble(parts[2]));
    }
}

public static void main(String[] args) {
    for (String e : new String[]{ "2 POW 10", "100 MOD 7", "15 DIV 4" })
        System.out.println(e + " = " + Calculator.eval(e)); // 1024.0, 2.0, 3.75
}` },
    16: { hint: 'Najpierw ADMIN: zawsze true. Potem MODERATOR: true dla VIEWER i EDITOR. Na końcu zwykłe contains(required).', solution: `import java.util.EnumSet;

enum Role { VIEWER, EDITOR, MODERATOR, ADMIN }

static boolean hasPermission(EnumSet<Role> userRoles, Role required) {
    if (userRoles.contains(Role.ADMIN)) return true;
    if (userRoles.contains(Role.MODERATOR) && (required == Role.VIEWER || required == Role.EDITOR)) return true;
    return userRoles.contains(required);
}

public static void main(String[] args) {
    System.out.println(hasPermission(EnumSet.of(Role.ADMIN), Role.EDITOR));             // true
    System.out.println(hasPermission(EnumSet.of(Role.MODERATOR), Role.VIEWER));         // true
    System.out.println(hasPermission(EnumSet.of(Role.MODERATOR), Role.ADMIN));          // false
    System.out.println(hasPermission(EnumSet.of(Role.VIEWER, Role.EDITOR), Role.MODERATOR)); // false
    System.out.println(hasPermission(EnumSet.noneOf(Role.class), Role.VIEWER));         // false
}` },
    17: { prompt: 'Rozbuduj enum Planet z lekcji o metodę double weightOnPlanet(double earthWeight): zwraca, ile pokazałaby na danej planecie waga łazienkowa, która na Ziemi pokazuje earthWeight kg. Każda planeta ma grawitację w m/s² (Ziemia 9.81), a współczynnik to jej grawitacja podzielona przez ziemską. Oblicz wynik dla 70 kg na każdej planecie.', hint: 'Współczynnik planety to jej grawitacja podzielona przez grawitację Ziemi (EARTH.gravity).', solution: `enum Planet {
    MERCURY(3.70), VENUS(8.87), EARTH(9.81), MARS(3.73);

    final double gravity; // m/s²
    Planet(double gravity) { this.gravity = gravity; }

    double weightOnPlanet(double earthWeight) { return earthWeight * gravity / EARTH.gravity; }
}

public static void main(String[] args) {
    for (Planet p : Planet.values())
        System.out.printf("%s: %.1f kg%n", p, p.weightOnPlanet(70)); // MARS: 26,6
}` },
    18: { solution: `enum Month {
    JANUARY(31), FEBRUARY(28), MARCH(31), APRIL(30), MAY(31), JUNE(30),
    JULY(31), AUGUST(31), SEPTEMBER(30), OCTOBER(31), NOVEMBER(30), DECEMBER(31);

    final int days; // rok zwykły, nieprzestępny
    Month(int days) { this.days = days; }

    Month next() { return values()[(ordinal() + 1) % values().length]; }
    Month previous() { return values()[(ordinal() - 1 + values().length) % values().length]; }

    int totalDaysBefore() {
        int sum = 0;
        for (Month m : values()) {
            if (m == this) break;
            sum += m.days;
        }
        return sum;
    }
}

public static void main(String[] args) {
    System.out.println("15 marca to dzień roku: " + (15 + Month.MARCH.totalDaysBefore())); // 74
    System.out.println(Month.DECEMBER.next() + " " + Month.JANUARY.previous());            // JANUARY DECEMBER
}` },
    19: { hint: 'Zrób klasę lub rekord LogEvent(Severity, String). Przy sortowaniu malejącym zamień argumenty: Integer.compare(b.level, a.level).', solution: `import java.util.ArrayList;
import java.util.List;

enum Severity {
    DEBUG(0), INFO(1), WARN(2), ERROR(3), FATAL(4);
    final int level;
    Severity(int level) { this.level = level; }
}

record LogEvent(Severity severity, String message) { }

public static void main(String[] args) {
    LogEvent[] events = {
        new LogEvent(Severity.INFO, "Start"),
        new LogEvent(Severity.WARN, "Mało pamięci"),
        new LogEvent(Severity.FATAL, "Awaria bazy"),
        new LogEvent(Severity.DEBUG, "Szczegóły"),
        new LogEvent(Severity.ERROR, "Błąd połączenia")
    };

    List<LogEvent> filtered = new ArrayList<>();
    for (LogEvent e : events) if (e.severity().level >= Severity.WARN.level) filtered.add(e);

    filtered.sort((a, b) -> Integer.compare(b.severity().level, a.severity().level));
    for (LogEvent e : filtered) System.out.println(e.severity() + ": " + e.message()); // FATAL, ERROR, WARN
}` },
    20: { hint: 'Enum może implementować interfejsy. Metodę z interfejsu może napisać raz cały enum albo, jak tutaj, każda stała osobno.', solution: `interface Describable { String describe(); }

enum Animal implements Describable {
    DOG { public String describe() { return "Wierny przyjaciel"; } String getSound() { return "Hau"; } },
    CAT { public String describe() { return "Niezależny kot"; } String getSound() { return "Miau"; } },
    BIRD { public String describe() { return "Latający śpiewak"; } String getSound() { return "Ćwir"; } },
    FISH { public String describe() { return "Cichy pływak"; } String getSound() { return "..."; } };

    abstract String getSound();
}

public static void main(String[] args) {
    for (Animal a : Animal.values())
        System.out.println(a + ": " + a.describe() + " (" + a.getSound() + ")");
}` },
    21: { prompt: 'Enum Permission z polem int bit (1, 2, 4, 8, 16...). Symuluj bitowe flagi: combine(Permission...) → int mask. hasPermission(int mask, Permission p) → (mask & p.bit) != 0. Porównaj z EnumSet: kiedy które podejście jest lepsze?', hint: 'Każde uprawnienie to jeden bit liczby. Operator | włącza bit, a & sprawdza, czy jest włączony.', solution: `import java.util.EnumSet;

enum Permission {
    READ(1), WRITE(2), EXECUTE(4), DELETE(8), ADMIN(16);
    final int bit;
    Permission(int bit) { this.bit = bit; }
}

static int combine(Permission... perms) {
    int mask = 0;
    for (Permission p : perms) mask |= p.bit;
    return mask;
}
static boolean hasPermission(int mask, Permission p) { return (mask & p.bit) != 0; }

public static void main(String[] args) {
    int mask = combine(Permission.READ, Permission.DELETE);
    System.out.println(mask + " = " + Integer.toBinaryString(mask)); // 9 = 1001
    System.out.println(hasPermission(mask, Permission.READ));        // true
    System.out.println(hasPermission(mask, Permission.WRITE));       // false

    EnumSet<Permission> set = EnumSet.of(Permission.READ, Permission.DELETE);
    System.out.println(set + " " + set.contains(Permission.WRITE));  // [READ, DELETE] false
    // W kodzie wygrywa EnumSet: czytelny, a kompilator nie wpuści obcej liczby.
    // Maska przydaje się na granicy programu: jedna liczba w pliku, w sieci albo w bazie.
}` },
    22: { prompt: 'Enum SortAlgorithm { BUBBLE, SELECTION, INSERTION, MERGE_SIMPLE } z abstract void sort(int[]). Każda stała implementuje inny algorytm. Metoda statyczna benchmark(int[] arr) mierzy czas każdego algorytmu. Porównaj wyniki dla tablicy 100 elementów.', hint: 'Zmierz System.nanoTime() przed sort() i po nim. Każdemu algorytmowi daj świeżą kopię tablicy, bo inaczej drugi dostanie już posortowaną.', solution: `import java.util.Arrays;
import java.util.Random;

enum SortAlgorithm {
    BUBBLE { void sort(int[] a) {
        for (int i = 0; i < a.length - 1; i++)
            for (int j = 0; j < a.length - 1 - i; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    } },
    SELECTION { void sort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;
            int t = a[i]; a[i] = a[min]; a[min] = t;
        }
    } },
    INSERTION { void sort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int value = a[i], j = i - 1;
            while (j >= 0 && a[j] > value) { a[j + 1] = a[j]; j--; }
            a[j + 1] = value;
        }
    } },
    MERGE_SIMPLE { void sort(int[] a) { // dzielimy na pół, sortujemy połówki, scalamy
        if (a.length < 2) return;
        int[] left = Arrays.copyOfRange(a, 0, a.length / 2), right = Arrays.copyOfRange(a, a.length / 2, a.length);
        sort(left);
        sort(right);
        for (int k = 0, i = 0, j = 0; k < a.length; k++)
            a[k] = j == right.length || (i < left.length && left[i] <= right[j]) ? left[i++] : right[j++];
    } };

    abstract void sort(int[] arr);

    static void benchmark(int[] arr) {
        int[] expected = arr.clone();
        Arrays.sort(expected);
        for (SortAlgorithm algo : values()) {
            int[] copy = arr.clone();
            long start = System.nanoTime();
            algo.sort(copy);
            long time = System.nanoTime() - start;
            System.out.println(algo + ": " + time + " ns, poprawnie: " + Arrays.equals(copy, expected));
        }
    }
}

public static void main(String[] args) {
    int[] data = new Random(1).ints(100, 0, 1000).toArray();
    SortAlgorithm.benchmark(data);
    // Pojedynczy pomiar tylko pokazuje ideę: JVM dopiero się rozgrzewa, więc wyniki będą skakać.
}` },
    23: { hint: 'VendingMachine trzyma stan i liczbę sztuk. Każda metoda najpierw sprawdza, czy w tym stanie w ogóle wolno ją wykonać.', solution: `enum VendingState { IDLE, HAS_MONEY, DISPENSING, OUT_OF_STOCK }

class VendingMachine {
    private VendingState state;
    private int stock;
    VendingMachine(int stock) {
        this.stock = stock;
        this.state = stock > 0 ? VendingState.IDLE : VendingState.OUT_OF_STOCK;
    }

    void insertCoin() { move(VendingState.IDLE, VendingState.HAS_MONEY, "wrzucono monetę"); }
    void selectProduct() { move(VendingState.HAS_MONEY, VendingState.DISPENSING, "wybrano produkt"); }
    void dispense() {
        VendingState after = stock > 1 ? VendingState.IDLE : VendingState.OUT_OF_STOCK;
        if (move(VendingState.DISPENSING, after, "wydano produkt")) stock--;
    }
    private boolean move(VendingState required, VendingState next, String what) {
        if (state != required) {
            System.out.println("Nie teraz (stan " + state + ")");
            return false;
        }
        System.out.println(what + ": " + state + " -> " + next);
        state = next;
        return true;
    }
}

public static void main(String[] args) {
    VendingMachine vm = new VendingMachine(1);
    vm.selectProduct(); // Nie teraz (stan IDLE)
    vm.insertCoin();
    vm.selectProduct();
    vm.dispense();      // DISPENSING -> OUT_OF_STOCK
    vm.insertCoin();    // Nie teraz (stan OUT_OF_STOCK)
}` },
    24: { solution: `import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

enum Command {
    HELP("Wyświetla pomoc"), LIST("Wypisuje elementy"), ADD("Dodaje element"),
    REMOVE("Usuwa element"), QUIT("Kończy program");

    final String description;
    Command(String description) { this.description = description; }

    static Command parse(String input) {
        try { return valueOf(input.toUpperCase(Locale.ROOT)); }
        catch (IllegalArgumentException e) { return null; }
    }
}

class CLI {
    private final List<String> items = new ArrayList<>();

    void process(String userInput) {
        String[] parts = userInput.trim().split(" ", 2); // komenda i reszta
        String argument = parts.length > 1 ? parts[1] : "";
        Command cmd = Command.parse(parts[0]);
        if (cmd == null) { System.out.println("Nieznana komenda: " + parts[0]); return; }
        switch (cmd) {
            case HELP -> { for (Command c : Command.values()) System.out.println(c + ": " + c.description); }
            case LIST -> System.out.println(items);
            case ADD -> { items.add(argument); System.out.println("Dodano: " + argument); }
            case REMOVE -> System.out.println(items.remove(argument) ? "Usunięto: " + argument : "Nie ma: " + argument);
            case QUIT -> System.out.println("Do widzenia!");
        }
    }
}

public static void main(String[] args) {
    CLI cli = new CLI();
    for (String line : new String[]{ "help", "add chleb", "ADD mleko", "remove chleb", "List", "xyz", "quit" })
        cli.process(line);
}` },
    25: { prompt: 'Enum HtmlTag { DIV, SPAN, P, H1, H2, BUTTON } z polem String tag. Wspólna metoda String render(String content) otacza treść znacznikiem. Zbuduj prostą stronę HTML, zagnieżdżając wywołania render(). Wypisz wygenerowany HTML.', solution: `enum HtmlTag {
    DIV("div"), SPAN("span"), P("p"), H1("h1"), H2("h2"), BUTTON("button");

    final String tag;
    HtmlTag(String tag) { this.tag = tag; }

    String render(String content) { return "<" + tag + ">" + content + "</" + tag + ">"; }
}

public static void main(String[] args) {
    String page = HtmlTag.DIV.render(
        HtmlTag.H1.render("Witaj")
        + HtmlTag.P.render("Treść " + HtmlTag.SPAN.render("strony"))
        + HtmlTag.BUTTON.render("OK"));
    System.out.println(page); // <div><h1>Witaj</h1><p>Treść <span>strony</span></p><button>OK</button></div>
}` },
    26: { hint: 'Kolejność: najpierw próg i zniżka na basePrice, dopiero potem podatek. Stawki i progi są tylko przykładowe.', solution: `enum ProductCategory {
    ELECTRONICS(0.23, 1000), CLOTHING(0.23, 200), FOOD(0.05, 100), BOOKS(0.05, 50), SPORTS(0.23, 300);

    final double taxRate, discountThreshold;
    ProductCategory(double taxRate, double discountThreshold) {
        this.taxRate = taxRate;
        this.discountThreshold = discountThreshold;
    }

    double calculateFinalPrice(double basePrice) {
        double price = basePrice > discountThreshold ? basePrice * 0.9 : basePrice;
        return price * (1 + taxRate);
    }
}

public static void main(String[] args) {
    System.out.printf("%.2f%n", ProductCategory.ELECTRONICS.calculateFinalPrice(1500)); // 1660,50
    System.out.printf("%.2f%n", ProductCategory.FOOD.calculateFinalPrice(50));          // 52,50
    System.out.printf("%.2f%n", ProductCategory.BOOKS.calculateFinalPrice(50));         // 52,50, bo 50 nie jest większe od 50
    // Prawdziwe pieniądze licz w BigDecimal: double nie zapisuje dokładnie np. 0.1
}` },
    27: { hint: 'EnumSet jest kolekcją, więc wystarczy new ArrayList<>(userPerms). Kolejność będzie taka jak w deklaracji.', solution: `import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;

enum Feature { DASHBOARD, REPORTS, ADMIN_PANEL, USER_MANAGEMENT, BILLING }

enum Role {
    ADMIN(EnumSet.allOf(Feature.class)),
    MANAGER(EnumSet.of(Feature.DASHBOARD, Feature.REPORTS, Feature.USER_MANAGEMENT)),
    USER(EnumSet.of(Feature.DASHBOARD)),
    GUEST(EnumSet.noneOf(Feature.class));

    final EnumSet<Feature> features;
    Role(EnumSet<Feature> features) { this.features = features; }
}

static List<Feature> getAvailableFeatures(EnumSet<Feature> userPerms) { return new ArrayList<>(userPerms); }

public static void main(String[] args) {
    for (Role r : Role.values())
        System.out.println(r + ": " + getAvailableFeatures(r.features) + ", rozliczenia: " + r.features.contains(Feature.BILLING));
}` },
    28: { hint: 'fromCode przegląda values() i porównuje pole code. Zapisany kod przetrwa nawet zmianę nazwy stałej w programie.', solution: `enum Status {
    ACTIVE("A"), INACTIVE("I"), PENDING("P"), DELETED("D");

    final String code;
    Status(String code) { this.code = code; }

    static Status fromCode(String code) {
        for (Status s : values()) if (s.code.equals(code)) return s;
        throw new IllegalArgumentException("Nieznany kod: " + code);
    }
}

public static void main(String[] args) {
    for (Status s : Status.values()) {
        String saved = s.code;                  // to trafia do bazy albo pliku
        Status loaded = Status.fromCode(saved); // a tak wraca
        System.out.println(saved + " -> " + loaded);
    }
    try {
        Status.fromCode("X");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // Nieznany kod: X
    }
    // Gdy ktoś zmieni nazwę PENDING na WAITING, zapisane "P" dalej zadziała. Zapisane "PENDING" już by nie zadziałało.
}` },
    29: { prompt: 'Interfejs ShapeVisitor z: visitCircle(r), visitRect(w,h), visitTriangle(b,h). Enum Shape { CIRCLE, RECTANGLE, TRIANGLE } z metodą abstract double accept(ShapeVisitor v, double... params). Implementacje: AreaVisitor i PerimeterVisitor (trójkąt przyjmij równoramienny). Odwiedź kształty przez oba wizytory.', hint: 'accept() każdego kształtu woła swoją metodę wizytora. Ramię trójkąta równoramiennego: Math.hypot(b / 2, h).', solution: `interface ShapeVisitor {
    double visitCircle(double r);
    double visitRect(double w, double h);
    double visitTriangle(double b, double h);
}

enum Shape {
    CIRCLE { double accept(ShapeVisitor v, double... p) { return v.visitCircle(p[0]); } },
    RECTANGLE { double accept(ShapeVisitor v, double... p) { return v.visitRect(p[0], p[1]); } },
    TRIANGLE { double accept(ShapeVisitor v, double... p) { return v.visitTriangle(p[0], p[1]); } };

    abstract double accept(ShapeVisitor v, double... params);
}

class AreaVisitor implements ShapeVisitor {
    public double visitCircle(double r) { return Math.PI * r * r; }
    public double visitRect(double w, double h) { return w * h; }
    public double visitTriangle(double b, double h) { return b * h / 2; }
}
class PerimeterVisitor implements ShapeVisitor {
    public double visitCircle(double r) { return 2 * Math.PI * r; }
    public double visitRect(double w, double h) { return 2 * (w + h); }
    public double visitTriangle(double b, double h) { return b + 2 * Math.hypot(b / 2, h); } // równoramienny
}

public static void main(String[] args) {
    for (ShapeVisitor v : new ShapeVisitor[]{ new AreaVisitor(), new PerimeterVisitor() }) {
        System.out.println(v.getClass().getSimpleName());
        System.out.printf("  koło: %.2f%n", Shape.CIRCLE.accept(v, 5));
        System.out.printf("  prostokąt: %.2f%n", Shape.RECTANGLE.accept(v, 4, 6));
        System.out.printf("  trójkąt: %.2f%n", Shape.TRIANGLE.accept(v, 6, 4)); // pole 12, obwód 16
    }
}` },
    30: { prompt: 'Zbuduj konfigurację bazy danych z enuma i Buildera: enum DbType { MYSQL, POSTGRESQL, SQLITE, H2 } z polem int defaultPort (SQLite to plik, więc 0). Klasa DbConfig.Builder przyjmuje DbType i ustawia host, port, credentials. Metoda validate() w Builderze sprawdza, czy konfiguracja jest spójna. Przetestuj konfigurację każdego typu bazy.', hint: 'Port domyślny weź z enuma w konstruktorze Buildera. validate() ma wymagać hosta i portu tylko od baz, które działają przez sieć.', solution: `enum DbType {
    MYSQL(3306), POSTGRESQL(5432), SQLITE(0), H2(9092);
    final int defaultPort;
    DbType(int defaultPort) { this.defaultPort = defaultPort; }
    boolean usesNetwork() { return defaultPort > 0; }
}

class DbConfig {
    private final DbType type;
    private final String host, user, password;
    private final int port;
    private DbConfig(Builder b) { type = b.type; host = b.host; port = b.port; user = b.user; password = b.password; }
    @Override public String toString() { // hasła nie wypisujemy
        return type.usesNetwork() ? type + " " + user + "@" + host + ":" + port : type + " (plik lokalny)";
    }

    static class Builder {
        private final DbType type;
        private String host, user, password;
        private int port;
        Builder(DbType type) { this.type = type; this.port = type.defaultPort; }
        Builder host(String h) { host = h; return this; }
        Builder port(int p) { port = p; return this; }
        Builder credentials(String u, String p) { user = u; password = p; return this; }

        private void validate() {
            if (!type.usesNetwork()) return;
            if (host == null || host.isBlank()) throw new IllegalStateException(type + ": brak hosta");
            if (port < 1 || port > 65535) throw new IllegalStateException(type + ": zły port " + port);
            if (user == null) throw new IllegalStateException(type + ": brak użytkownika");
        }
        DbConfig build() { validate(); return new DbConfig(this); }
    }
}

public static void main(String[] args) {
    System.out.println(new DbConfig.Builder(DbType.POSTGRESQL).host("localhost").credentials("admin", "tajne").build());
    System.out.println(new DbConfig.Builder(DbType.MYSQL).host("db.lan").port(3307).credentials("sklep", "tajne").build());
    System.out.println(new DbConfig.Builder(DbType.H2).host("localhost").credentials("sa", "").build());
    System.out.println(new DbConfig.Builder(DbType.SQLITE).build());
    try {
        new DbConfig.Builder(DbType.MYSQL).credentials("sklep", "tajne").build();
    } catch (IllegalStateException e) {
        System.out.println("Błąd: " + e.getMessage()); // MYSQL: brak hosta
    }
}` },
  },
  quiz: {
    1: Q('D', 'Czym jest enum?', ['Tablicą napisów', 'Rodzajem pętli', 'Zestawem nazwanych liczb int', 'Klasą z gotową listą obiektów'], 'Każda nazwa na liście to osobny obiekt. Numery też są (ordinal), ale to tylko pozycje na liście, a nie wartości.'),
    2: Q('B', 'Do czego enum pasuje najlepiej?', ['Do wieku osoby', 'Do dni tygodnia', 'Do nazwisk klientów', 'Do ceny produktu'], 'Dni jest siedem i nic się tu nie zmieni. Wiek, nazwisko i cena mogą być dowolne, więc nie da się ich wypisać na liście.'),
    3: Q('C', 'Metoda przyjmuje int kierunek i ktoś podał 7. Co zmieni enum Direction?', ['Zamieni 7 na 0', 'Rzuci wyjątek', 'Taki kod się nie skompiluje', 'Nic'], 'incompatible types: int cannot be converted to Direction. Błąd widać podczas pisania, a nie u klienta.'),
    4: Q('B', 'Która metoda oddaje nazwę stałej jako String?', ['ordinal()', 'name()', 'values()', 'text()'], 'Zawsze dokładnie taką, jak w kodzie. toString() domyślnie daje to samo, ale wolno je zmienić, a name() jest final.'),
    5: Q('D', 'enum Kawa { MALA, DUZA }. Ile wynosi Kawa.MALA.ordinal()?', ['1', '2', '"MALA"', '0'], 'Liczenie od zera, jak w tablicy. Stąd values()[0] to MALA.'),
    6: Q('C', 'Co oddaje Day.values()?', ['Liczbę dni', 'Mapę nazw', 'Tablicę wszystkich dni', 'Pierwszy dzień'], 'W kolejności zapisu, więc od razu nadaje się do for-each. Za każdym razem to nowa kopia, zmiana w niej nie psuje enuma.'),
    7: Q('A', 'W pliku masz tekst "SOUTH". Jak zrobić z niego Direction?', ['Direction.valueOf("SOUTH")', '(Direction) "SOUTH"', 'new Direction("SOUTH")', 'Direction.name("SOUTH")'], 'Tekst musi zgadzać się co do litery. Rzutowanie z C się nie uda, bo String to zupełnie inny typ.'),
    8: Q('B', 'Direction.valueOf("UP"), a stałej UP nie ma. Co się stanie?', ['Zwróci null', 'Poleci IllegalArgumentException', 'Zwróci pierwszą stałą', 'Doda UP'], 'Komunikat: No enum constant Direction.UP. Tekst od użytkownika sprawdzaj więc w try-catch.'),
    9: Q('A', 'Co zrobi new Direction() poza enumem?', ['Błąd kompilacji', 'Piąty kierunek', 'Kopię NORTH', 'null'], 'enum classes may not be instantiated. Lista z deklaracji jest pełna i nikt jej nie wydłuży.'),
    10: Q('B', 'Trzy zmienne mają wartość Direction.NORTH. Ile jest obiektów NORTH?', ['Trzy', 'Jeden', 'Żadnego', 'Cztery'], 'Wszystkie strzałki prowadzą w to samo miejsce. Dlatego enumy wolno porównywać przez ==.'),
    11: Q('B', 'switch (pora) sprawdza enum Season. Jak zapisać gałąź dla lata?', ['case "SUMMER" ->', 'case SUMMER ->', 'case 1 ->', 'case Season(SUMMER) ->'], 'Java zna typ zmiennej pora, więc sama nazwa wystarczy. Od Javy 21 przejdzie też Season.SUMMER, w starszych wersjach był to błąd.'),
    12: Q('B', 'Od której Javy switch może na stałe oddawać wartość: int x = switch ...?', ['8', '14', '5', '21'], 'W 12 i 13 był w wersji próbnej. Java 21 dołożyła rozpoznawanie typów w case.'),
    13: Q('A', 'Wyrażenie switch obsługuje wszystkie cztery pory roku. Czy potrzebny jest default?', ['Nie', 'Tak, zawsze', 'Tak, na początku', 'Tylko dla WINTER'], 'I lepiej go nie dopisywać. Bez niego kompilator przypomni o nowej stałej.'),
    14: Q('D', 'Co wypisze:', ['WINTER', '3', 'Błąd kompilacji', 'narty'], 'switch oddaje tu wartość prosto do zmiennej. Pamiętaj o średniku po ostatniej klamrze.', M('enum Pora { LATO, ZIMA }', 'Pora p = Pora.ZIMA;\nString sport = switch (p) {\n    case LATO -> "rower";\n    case ZIMA -> "narty";\n};\nSystem.out.println(sport);')),
    15: Q('D', 'Przy której składni nie potrzebujesz break?', ['case X:', 'case X;', 'case (X)', 'case X ->'], 'Strzałka wykonuje tylko swoją gałąź. Po dwukropku program leci dalej do następnej, dopóki nie trafi na break.'),
    16: Q('A', 'Dla SATURDAY i SUNDAY ma być ta sama odpowiedź. Jak to zapisać?', ['case SATURDAY, SUNDAY ->', 'case SATURDAY && SUNDAY ->', 'case SATURDAY + SUNDAY ->', 'Trzeba powtórzyć kod'], 'Przecinek znaczy tu „albo”. Działa od Javy 14, także ze starym dwukropkiem.'),
    17: Q('A', 'Co wypisze:', ['BC', 'B', 'ABC', 'C'], 'Program wszedł w B i bez break poleciał dalej do C. Strzałki -> tej pułapki nie mają.', M('enum L { A, B, C }', 'switch (L.B) {\n    case A: System.out.print("A");\n    case B: System.out.print("B");\n    case C: System.out.print("C");\n}')),
    18: Q('C', 'Co wypisze:', ['Błąd kompilacji', 'null', 'koniec', 'Wyjątek'], 'Instrukcja switch, która nic nie zwraca, nie musi obsłużyć wszystkiego. Dla C nic nie zrobiła i nikomu o tym nie powiedziała.', M('enum L { A, B, C }', 'switch (L.C) {\n    case A -> System.out.println("a");\n    case B -> System.out.println("b");\n}\nSystem.out.println("koniec");')),
    19: Q('B', 'Do enuma statusów dojdzie kiedyś nowa stała. Który switch o niej przypomni?', ['Z default', 'Wyrażenie bez default', 'Instrukcja bez default', 'Żaden'], 'Kompilator: does not cover all possible input values. default połknąłby nowy status i potraktował go jak „pozostałe”.'),
    20: Q('D', 'Interesuje cię tylko, czy status to CANCELLED. Co napisać?', ['switch z pięcioma gałęziami', 'status.equals("CANCELLED")', 'status.ordinal() == 4', 'if (status == Status.CANCELLED)'], 'Do jednego pytania wystarczy if. B zawsze da false, bo enum to nie String, a C popsuje się po zmianie kolejności.'),
    21: Q('D', 'Konstruktor enuma zapisałeś jako public. Co się stanie?', ['Da się używać new', 'Nic', 'Program się zawiesi', 'Kod się nie skompiluje'], 'modifier public not allowed here. Konstruktor jest prywatny z definicji, słowa private nie trzeba pisać.'),
    22: Q('B', 'Co wypisze:', ['1', '25', 'DUZA', '0'], 'Liczba w nawiasie trafia do konstruktora, a on zapisuje ją w polu. ordinal() dałby 1.', M('enum Kawa {\n    MALA(15), DUZA(25);\n    final int cena;\n    Kawa(int cena) { this.cena = cena; }\n}', 'System.out.println(Kawa.DUZA.cena);')),
    23: Q('A', 'Czy enum Coin może mieć metodę toDollars()?', ['Tak, zwykłą metodę', 'Tylko static', 'Tylko abstrakcyjną', 'Nie'], 'Wewnątrz działa this i pola tej stałej. Coin.DIME.toDollars() liczy na danych monety DIME.'),
    24: Q('B', 'Pole w enumie nie jest final i ktoś robi Kawa.MALA.cena = 99. Co się stanie?', ['Błąd kompilacji', 'Cena zmieni się w całym programie', 'Zmieni się tylko u niego', 'Wyjątek'], 'Obiekt MALA jest jeden, wspólny dla wszystkich. Dlatego pola enuma prawie zawsze pisze się final.'),
    25: Q('D', 'Czy enum może implementować interfejs?', ['Nie', 'Tylko jeden', 'Tylko Comparable', 'Tak, nawet kilka'], 'enum Zwierze implements Opisywalne, Glosne { ... }. Nie może tylko dziedziczyć po klasie.'),
    26: Q('A', 'Dlaczego enum Kolor extends Farba się nie skompiluje?', ['Enum ma już nadklasę java.lang.Enum', 'Farba musi być final', 'Trzeba napisać implements', 'Enum nie jest klasą'], 'Java pozwala na jedną nadklasę i to miejsce jest zajęte. Wspólne cechy kilku enumów opisz interfejsem.'),
    27: Q('B', 'Czy enum można zapisać w środku metody?', ['Nie', 'Tak, od Javy 16', 'Tak, od Javy 5', 'Tylko w main'], 'Doszło to razem z rekordami. Przydaje się na mały zestaw stanów, który ma sens tylko w tej jednej metodzie.'),
    28: Q('D', 'Enum ma pole final double masa. Kiedy dostaje ono wartość?', ['Przy każdym odczycie', 'Gdy ktoś wywoła setter', 'Nigdy, jest zerem', 'Gdy powstaje stała, w konstruktorze'], 'EARTH(5.972e24) woła konstruktor raz. Potem masy już nic nie zmieni.'),
    29: Q('B', 'Status.fromCode("A") ma zwrócić ACTIVE. Jaka to metoda?', ['Abstrakcyjna', 'static, napisana przez ciebie', 'Wbudowana w enum', 'Prywatna'], 'Wołasz ją na typie, bo stałej jeszcze nie masz. W środku przeszukuje values() i porównuje kod.'),
    30: Q('B', 'Co zyskujesz dzięki temu, że konstruktor enuma jest prywatny?', ['Szybszy start', 'Pewność, że innych wartości nie będzie', 'Mniej plików', 'Możliwość dziedziczenia'], 'Kompilator może przez to sprawdzić, czy switch obsłużył wszystko. Nawet refleksja nie dorobi nowej stałej.'),
    31: Q('A', 'Co wypisze:', ['7 10', '7 7', '10 7', 'Błąd kompilacji'], 'Każda stała ma własną wersję metody. Klamry po nazwie działają jak przy klasie anonimowej.', M('enum Op {\n    DODAJ { int licz(int a, int b) { return a + b; } },\n    MNOZ { int licz(int a, int b) { return a * b; } };\n    abstract int licz(int a, int b);\n}', 'System.out.println(Op.DODAJ.licz(5, 2) + " " + Op.MNOZ.licz(5, 2));')),
    32: Q('C', 'Każda stała ma własne licz(). Co zyskujesz wobec jednego dużego switcha?', ['Mniej pamięci', 'Możliwość użycia new', 'Kod stałej jest w jednym miejscu', 'Szybszy zapis do pliku'], 'Nazwa i zachowanie stoją obok siebie. Przy switchach trzeba by szukać każdego miejsca, w którym ktoś ich użył.'),
    33: Q('B', 'Enum ma abstrakcyjną metodę licz(), a stała DZIEL jej nie napisała. Co się stanie?', ['licz() zwróci 0', 'Błąd kompilacji', 'Wyjątek przy wywołaniu', 'DZIEL przejmie kod sąsiada'], 'Nie zapomnisz więc o żadnej stałej. Jeśli większość ma działać tak samo, daj zwykłą metodę i nadpisz ją tylko w wyjątkach.'),
    34: Q('A', 'Gdzie w enumie zapisuje się pola i metody?', ['Po liście stałych i średniku', 'Przed stałymi', 'W osobnym pliku', 'W nawiasie po nazwie'], 'Średnik po ostatniej stałej oddziela listę od reszty. Bez pól i metod można go pominąć.'),
    35: Q('D', 'Po kompilacji widzisz Op.class i Op$1.class. Skąd ten drugi?', ['To kopia', 'Powstał z values()', 'To błąd kompilatora', 'Stała ma własne { } z kodem'], 'Taka stała to po cichu mała podklasa bez nazwy, więc dostaje numer i własny plik.'),
    36: Q('C', 'Czy enum może mieć naraz metodę abstrakcyjną i zwykłą?', ['Nie, albo jedna, albo druga', 'Tylko gdy zwykła jest static', 'Tak', 'Tylko w Javie 21'], 'Zwykła metoda często korzysta z abstrakcyjnej: opis() skleja nazwę stałej z wynikiem licz().'),
    37: Q('C', 'Każda stała enuma ma własny sposób liczenia ceny. Jaki wzorzec to przypomina?', ['Singleton', 'Observer', 'Strategię', 'Adapter'], 'Wybierasz stałą, a z nią sposób działania. Różnica: zestaw sposobów jest zamknięty w enumie.'),
    38: Q('C', 'Stała ma własne { } i w nich pole licznik. Kto je widzi?', ['Wszyscy', 'Inne stałe', 'Tylko kod w tych klamrach', 'Nikt, to błąd'], 'Op.DODAJ.licznik z zewnątrz się nie skompiluje, bo zmienna ma typ Op, a on takiego pola nie zna.'),
    39: Q('D', 'Metoda abstrakcyjna w enumie nie ma słowa public. Co to znaczy?', ['Błąd kompilacji', 'Jest prywatna', 'Jest static', 'Widzi ją tylko ten sam pakiet'], 'Zwykłe reguły dostępu. public trzeba napisać dopiero przy metodach z interfejsu.'),
    40: Q('D', 'Gdzie osobna metoda dla każdej stałej ma największy sens?', ['Dni tygodnia', 'Kolory z nazwą', 'Rozmiary S, M, L', 'Działania: plus, minus, razy'], 'Plus i razy to naprawdę inny kod. Gdy różnią się tylko dane, jak nazwa czy cena, wystarczy pole.'),
    41: Q('C', 'Jak EnumSet pamięta, które stałe zawiera?', ['Listą nazw', 'Drzewem', 'Zapalonymi bitami liczby', 'Mapą'], 'Stała numer 0 to pierwszy bit, numer 1 to drugi. Jeden long mieści więc 64 stałe, a contains() sprawdza jeden bit.'),
    42: Q('D', 'Dlaczego dla enumów lepszy jest EnumSet niż HashSet?', ['Przyjmuje null', 'Pozwala na powtórki', 'Łączy różne enumy', 'Jest lżejszy i trzyma kolejność'], 'HashSet na każdą stałą zakłada osobny węzeł. null i powtórek EnumSet nie przyjmie, tak samo jak innego enuma.'),
    43: Q('D', 'Admin ma mieć wszystkie uprawnienia. Co napisać?', ['EnumSet.of()', 'EnumSet.noneOf(Permission.class)', 'new EnumSet<>()', 'EnumSet.allOf(Permission.class)'], 'Nowe uprawnienie dopisane do enuma trafi tam samo. EnumSet nie ma konstruktora, dlatego C się nie skompiluje.'),
    44: Q('B', 'Po co EnumSet.noneOf(Permission.class), skoro zbiór jest pusty?', ['Kasuje stałe enuma', 'Na start, żeby potem dodawać', 'Zwraca null', 'Blokuje zbiór'], 'Pusty zbiór musi wiedzieć, jaki enum będzie trzymał, stąd Permission.class w nawiasie.'),
    45: Q('D', 'Co wypisze:', ['[PISZ]', '[]', '[CZYTAJ, PISZ, USUN]', '[CZYTAJ, USUN]'], 'complementOf oddaje to, czego w zbiorze nie ma. Tak szybko sprawdzisz, czego komuś brakuje.', 'import java.util.EnumSet;\n\nenum P { CZYTAJ, PISZ, USUN }\n\npublic class Main {\n    public static void main(String[] args) {\n        EnumSet<P> ma = EnumSet.of(P.PISZ);\n        System.out.println(EnumSet.complementOf(ma));\n    }\n}'),
    46: Q('C', 'Jak EnumMap znajduje wartość dla klucza?', ['Liczy hashCode()', 'Przegląda wszystkie wpisy', 'Sięga do tablicy pod numerem stałej', 'Porównuje nazwy'], 'ordinal() podaje miejsce od razu. Tutaj numer nigdzie nie jest zapisywany na stałe, więc jest bezpieczny.'),
    47: Q('C', 'Co wypisze:', ['{ZIMA=2, LATO=1}', 'Za każdym razem inaczej', '{LATO=1, ZIMA=2}', 'Błąd kompilacji'], 'Liczy się kolejność w enumie, a nie kolejność dodawania. HashMap żadnej kolejności nie obiecuje.', 'import java.util.EnumMap;\n\nenum Pora { LATO, ZIMA }\n\npublic class Main {\n    public static void main(String[] args) {\n        EnumMap<Pora, Integer> m = new EnumMap<>(Pora.class);\n        m.put(Pora.ZIMA, 2);\n        m.put(Pora.LATO, 1);\n        System.out.println(m);\n    }\n}'),
    48: Q('D', 'Do EnumSet<Day> chcesz dodać Season.SUMMER. Co się stanie?', ['Zadziała', 'Doda dzień o tym numerze', 'Zostanie pominięte', 'Błąd kompilacji'], 'Season cannot be converted to Day. Numery obu stałych mogą być równe, ale to inne typy.'),
    49: Q('C', 'Jak zrobić pustą EnumMap z dniami jako kluczami?', ['new EnumMap<>()', 'EnumMap.of(Day)', 'new EnumMap<>(Day.class)', 'Day.map()'], 'Mapa od razu szykuje miejsce na wszystkie dni, więc musi znać enum. Zwykła HashMap niczego takiego nie potrzebuje.'),
    50: Q('C', 'Dwa razy dodajesz READ do EnumSet. Ile razy tam jest?', ['Dwa', 'Zero', 'Raz', 'Rzuci wyjątek'], 'To zbiór. Drugie add() zwróci false i nic nie zmieni.'),
    51: Q('D', 'Dlaczego singleton chętnie pisze się jako enum z jedną stałą?', ['Bo można mieć ich wiele', 'Bo jest szybszy od zwykłej klasy', 'Bo nie ma metod', 'Bo Java pilnuje, żeby był jeden'], 'Nawet refleksja usłyszy: Cannot reflectively create enum objects. Przy zwykłej klasie trzeba bronić się samemu.'),
    52: Q('C', 'Co wypisze:', ['ZIELONE', 'CZERWONE', 'ŻÓŁTE', 'null'], 'CZERWONE → ZIELONE → ŻÓŁTE. O kolejności decyduje switch w next(), a nie lista stałych.', M('enum Swiatlo {\n    CZERWONE, ŻÓŁTE, ZIELONE;\n    Swiatlo next() {\n        return switch (this) {\n            case CZERWONE -> ZIELONE;\n            case ZIELONE -> ŻÓŁTE;\n            case ŻÓŁTE -> CZERWONE;\n        };\n    }\n}', 'System.out.println(Swiatlo.CZERWONE.next().next());')),
    53: Q('A', 'Automat z napojami ma stany CZEKA, MA_MONETE, WYDAJE. Co daje enum?', ['Zawsze jest jeden znany stan', 'Automat sam policzy monety', 'Zapisuje stan do pliku', 'Nic'], 'Trzy pola boolean pozwoliłyby na bzdurę: czeka i wydaje naraz. Jedno pole typu enum już nie.'),
    54: Q('B', 'Uprawnienia można trzymać w liczbie: 1, 2, 4, 8 i operator |. Co jest zwykle lepsze w kodzie Javy?', ['Taka liczba', 'EnumSet', 'Tablica boolean', 'String z przecinkami'], 'EnumSet robi w środku to samo, ale wypisze [READ, WRITE] zamiast 3. Liczba przydaje się na granicy, np. w bazie.'),
    55: Q('A', 'Po co enum Status ma pole code, skoro jest name()?', ['Nazwę stałej można wtedy zmienić', 'name() jest wolne', 'name() zwraca liczbę', 'code jest obowiązkowe'], 'W bazie leży "P", a w kodzie PENDING może się stać WAITING. Zapisane "PENDING" przestałoby pasować.'),
    56: Q('D', 'Wizytor liczy pole albo obwód, a enum Shape ma metodę accept(). Co robi stała CIRCLE?', ['Liczy pole sama', 'Sprawdza typ wizytora', 'Zwraca siebie', 'Woła u wizytora visitCircle()'], 'Kształt mówi, czym jest, a wizytor, co z tym zrobić. Nowe obliczenie to nowy wizytor, bez zmian w Shape.'),
    57: Q('A', 'new Builder(DbType.POSTGRESQL) i port sam ma wartość 5432. Skąd?', ['Z pola stałej enuma', 'Z internetu', 'Z ordinal()', 'Z metody main'], 'Konstruktor Buildera przepisał type.defaultPort. Kto chce inny port, nadpisze go przez .port(5433).'),
    58: Q('C', 'Kiedy sposoby działania lepiej zapisać jako osobne klasy, a nie stałe enuma?', ['Gdy są tylko dwa', 'Gdy są krótkie', 'Gdy inni mają dodawać własne', 'Nigdy'], 'Enuma nikt z zewnątrz nie rozszerzy. Interfejs z klasami zostawia drzwi otwarte.'),
    59: Q('A', 'Użytkownik wpisuje "get", a stała to GET. Co zrobić przed valueOf()?', ['toUpperCase(Locale.ROOT)', 'trim() wystarczy', 'ordinal()', 'Nic'], 'valueOf nie wybacza wielkości liter. Locale.ROOT chroni przed tureckim „İ” zamiast „I”.'),
    60: Q('D', 'Program czyta komendę od użytkownika przez valueOf(). Co, gdy wpisze bzdurę?', ['valueOf zwróci null', 'Wybierze najbliższą', 'Nic', 'Trzeba złapać wyjątek'], 'Bez try-catch literówka kończy program. Wygodnie zamknąć to w jednej metodzie parse().'),
    61: Q('C', 'Priority ma LOW, MEDIUM, HIGH. Jak posortuje je Arrays.sort()?', ['Alfabetycznie', 'Losowo', 'LOW, MEDIUM, HIGH', 'Wcale'], 'Enumy mają gotowe compareTo() według kolejności zapisu. Alfabetycznie byłoby HIGH, LOW, MEDIUM.'),
    62: Q('D', 'LOW jest przed HIGH. Jaki wynik da HIGH.compareTo(LOW)?', ['Zero', 'Ujemny', 'true', 'Dodatni'], 'HIGH stoi dalej na liście, więc jest „większe”. W praktyce to różnica pozycji, ale polegaj tylko na znaku.'),
    63: Q('B', 'Chcesz sortować enum według ceny. Czy nadpiszesz compareTo()?', ['Tak, jak w każdej klasie', 'Nie, jest final', 'Tylko w jednej stałej', 'Tak, ale musi być static'], 'Zamiast tego podaj Comparator: Comparator.comparing(k -> k.cena). Możesz mieć ich kilka.'),
    64: Q('A', 'Czy skompiluje się enum Pudelko<T> { MALE, DUZE }?', ['Nie', 'Tak', 'Tylko z T extends Object', 'Tylko z jedną stałą'], 'enums cannot be generic. Stała istnieje jedna na cały program, więc nie mogłaby być naraz z String i z Integer.'),
    65: Q('A', 'Dlaczego Optional<T> nie jest enumem ze stałymi PELNY i PUSTY?', ['Musi trzymać dowolne T', 'Ma za mało stałych', 'Enum nie ma metod', 'Tak chciała tradycja'], 'Pełnych Optionali jest tyle, ile wartości, a stałych enuma zawsze tyle samo. Tu trzeba zwykłych klas.'),
    66: Q('B', 'Czy w enumie można nadpisać equals()?', ['Tak, i warto', 'Nie, jest final', 'Tak, razem z hashCode()', 'Tylko w stałej z { }'], 'Enum sprawdza przez ==, bo każda stała jest jedna. Tę samą decyzję podjęto za ciebie przy hashCode().'),
    67: Q('B', 'Zmienna status może być null. Które porównanie nie wybuchnie?', ['status.equals(Status.ACTIVE)', 'status == Status.ACTIVE', 'status.name() == "ACTIVE"', 'status.compareTo(Status.ACTIVE) == 0'], 'Wszystkie inne wołają metodę na null. Do tego == wychwyci pomyłkę typu już przy kompilacji.'),
    68: Q('A', 'Skąd każdy enum ma metody name() i ordinal()?', ['Z nadklasy java.lang.Enum', 'Z klasy Object', 'Z klasy String', 'Dopisuje je programista'], 'Dziedziczy po niej automatycznie. values() i valueOf(String) dokłada natomiast kompilator, osobno dla każdego enuma.'),
    69: Q('C', 'Czym różni się toString() od name()?', ['toString() zwraca numer', 'name() można zmienić', 'toString() można zmienić', 'Niczym, nigdy'], 'Na ekran toString() z ładnym „W drodze”. Do zapisu name(), bo ono nie zmieni się przy zmianie tekstu.'),
    70: Q('C', 'Co wypisze:', ['WYSLANE WYSLANE', 'w drodze w drodze', 'w drodze WYSLANE', 'Błąd kompilacji'], 'println używa toString(), a name() zostaje takie jak w kodzie. valueOf() też szuka po nazwie, więc valueOf("w drodze") się nie uda.', M('enum Status {\n    WYSLANE;\n    @Override public String toString() { return "w drodze"; }\n}', 'System.out.println(Status.WYSLANE + " " + Status.WYSLANE.name());')),
    71: Q('D', 'W bazie leży ordinal() = 2. Kiedy zacznie znaczyć coś innego?', ['Po restarcie', 'Po zmianie toString()', 'Nigdy', 'Po wstawieniu stałej na początku listy'], 'Wszystkie następne przesuną się o jeden, a baza o tym nie wie. Programowi się to nie wyda podejrzane.'),
    72: Q('A', 'Co najlepiej zapisać w bazie, jeśli nazwy stałych mogą się zmienić?', ['Własne pole code', 'ordinal()', 'hashCode()', 'toString()'], 'Kod wymyślasz ty i zależy tylko od ciebie. hashCode() enuma potrafi być inny w każdym uruchomieniu.'),
    73: Q('A', 'W bazie leży "PENDING". Ktoś zmienia nazwę stałej na WAITING. Co się stanie przy odczycie?', ['valueOf() rzuci wyjątek', 'Odczyta WAITING', 'Zwróci null', 'Baza zmieni się sama'], 'No enum constant Status.PENDING. Lepszy głośny błąd niż ciche przesunięcie numerów, ale dane i tak trzeba poprawić.'),
    74: Q('D', 'Dopisujesz stałą REFUNDED. Które miejsca trzeba sprawdzić?', ['Żadnych', 'Tylko main', 'Metody values()', 'Switche z default i if-y na statusie'], 'Wyrażenia switch bez default zgłosi kompilator. Reszta skompiluje się i po cichu potraktuje nowy status jak inne.'),
    75: Q('D', 'Co wypisze:', ['true true', 'Błąd kompilacji', 'true false', 'false true'], 'equals() przyjmuje każdy obiekt, więc kompilator milczy, a enum nigdy nie równa się napisowi. Porównuj z Status.ACTIVE.', M('enum Status { ACTIVE }', 'Status s = Status.ACTIVE;\nSystem.out.println(s.equals("ACTIVE") + " " + s.name().equals("ACTIVE"));')),
    76: Q('C', 'Kiedy zamiast EnumMap trzeba wziąć HashMap?', ['Gdy kluczy jest mało', 'Gdy wartości to String', 'Gdy klucze to nie enum', 'Gdy ważna jest kolejność'], 'EnumMap działa tylko dla jednego enuma, za to szybciej i po kolei. Do nazwisk czy numerów potrzebujesz HashMap.'),
    77: Q('B', 'next() zwraca values()[ordinal() + 1]. Co się stanie dla DECEMBER?', ['Zwróci JANUARY', 'Poleci ArrayIndexOutOfBoundsException', 'Zwróci null', 'Zwróci DECEMBER'], 'Za grudniem nie ma już nic. (ordinal() + 1) % values().length zawraca z 12 na 0.'),
    78: Q('D', 'Administrator dodaje kategorie w panelu. Czy zrobić z nich enum?', ['Tak, zawsze', 'Tak, z polem code', 'Tak, jeśli jest ich mniej niż 10', 'Nie, trzymać w bazie'], 'Nowa stała wymaga zmiany kodu i wdrożenia. Enum jest dla list, o których decyduje programista.'),
    79: Q('C', 'API dostaje "post", "Post" i "POST". Gdzie to ujednolicić?', ['W każdym if osobno', 'W bazie', 'W jednej metodzie parse() enuma', 'Dodać trzy stałe'], 'Reszta programu zna już tylko HttpMethod.POST. Teksty z zewnątrz zamieniaj na enum od razu przy wejściu.'),
    80: Q('B', 'Czy enum może być kluczem zwykłej HashMap?', ['Nie', 'Tak, działa poprawnie', 'Tylko po nadpisaniu hashCode()', 'Tylko w Javie 21'], 'equals() i hashCode() ma dobre od początku. EnumMap jest po prostu lżejsza i trzyma kolejność.'),
    81: Q('B', 'Enum trzyma domyślny port bazy, a Builder pozwala go zmienić. Co się stanie z enumem po .port(3307)?', ['Zmieni się dla wszystkich', 'Nic, Builder zmienia swoje pole', 'Dostanie nową stałą', 'Rzuci wyjątek'], 'Liczba została skopiowana do Buildera. Następny Builder znów zacznie od wartości z enuma.'),
    82: Q('B', 'Ile obiektów może mieć enum, a ile zwykła klasa?', ['Oba po jednym', 'Enum tyle co stałych, klasa dowolnie', 'Enum dowolnie, klasa jeden', 'Oba dowolnie'], 'To najważniejsza różnica. Klasę Klient tworzysz dla każdego klienta, a dni tygodnia jest zawsze siedem.'),
    83: Q('C', 'Enum Status leży w klasie Order. Jak go użyć w innej klasie?', ['new Order().Status.NEW', 'order.new Status()', 'Order.Status.NEW', 'Nie da się'], 'Enum w klasie jest static sam z siebie, więc obiekt Order nie jest potrzebny.'),
    84: Q('C', 'Co wypisze:', ['false', 'Błąd kompilacji', 'true', 'null'], 'Droga prowadzi przez Enum: Kolor → Enum → Object. Dlatego enum wejdzie wszędzie tam, gdzie wejdzie Object.', M('enum Kolor { BIALY }', 'Object o = Kolor.BIALY;\nSystem.out.println(o instanceof Enum);')),
    85: Q('C', 'PLUS ma własne { } z kodem. Co powie PLUS.getClass() == Op.class?', ['true', 'Błąd kompilacji', 'false', 'null'], 'PLUS to obiekt ukrytej podklasy Op$1. Enum, do którego należy stała, podaje getDeclaringClass().'),
    86: Q('A', 'Rozmiary zapisano L, S, M. Jak posortuje je sort()?', ['L, S, M', 'S, M, L', 'L, M, S', 'Losowo'], 'Java nie wie, co znaczą litery, zna tylko kolejność zapisu. Pisz stałe w takiej kolejności, jaka ma sens.'),
    87: Q('C', 'W kodzie jest if (status == 3). Co daje zamiana na enum?', ['Mniej pamięci', 'Dużo szybsze porównanie', 'Czytelne == SHIPPED', 'Zgodność z bazą'], 'Taka liczba bez opisu to magic number. Za pół roku sam nie będziesz pamiętać, co znaczyła trójka.'),
    88: Q('A', 'Stan sygnalizacji to int, a ktoś wpisał 17. Co da enum?', ['Takiego stanu nie da się wpisać', 'Zamieni 17 na CZERWONE', 'Wypisze ostrzeżenie', 'Nic'], 'Nie trzeba pisać sprawdzeń ani testów na bzdurne liczby. Zostaje najwyżej null.'),
    89: Q('A', 'Milion obiektów ma pole status. Czy każdy przechowuje własną kopię stałej enuma?', ['Nie, tylko strzałkę do wspólnej', 'Tak, całą', 'Tak, jako napis', 'Nie, pole jest puste'], 'Strzałka zajmuje zwykle 4 bajty, tyle co int. Oszczędzanie przez zamianę enuma na liczby nic tu nie da.'),
    90: Q('A', 'Które dane to dobry enum?', ['Role: gość, użytkownik, admin', 'Adresy e-mail', 'Zamówienia', 'Temperatury'], 'Ról jest kilka i kod programu musi znać każdą. Reszta to dane, których z góry nie wypiszesz.'),
    91: Q('D', 'Uzupełnij: Kolor → java.lang.Enum → ?', ['String', 'Class', 'Comparable', 'java.lang.Object'], 'Każda klasa kończy na Object. Comparable to interfejs, który klasa Enum implementuje po drodze.'),
    92: Q('B', 'Czego enum nie może mieć?', ['Pól', 'Parametru typu, jak <T>', 'Metod static', 'Interfejsów'], 'Nie może też mieć nadklasy ani publicznego konstruktora. Reszta działa jak w zwykłej klasie.'),
    93: Q('C', 'Które zapisy w bazie przetrwają i zmianę kolejności, i zmianę nazwy stałej?', ['ordinal()', 'name()', 'własny code', 'żadne'], 'ordinal() psuje zmiana kolejności, name() psuje zmiana nazwy. Kod zmienisz tylko wtedy, gdy sam zechcesz.'),
    94: Q('A', 'Dlaczego == jest dobre dla enumów, a złe dla String?', ['Stała enuma jest tylko jedna', 'Enum to w środku zwykła liczba', 'String nie ma equals()', 'To tylko zwyczaj'], '== sprawdza, czy to ten sam obiekt. Dwa napisy "OK" mogą być osobnymi obiektami, dwie stałe ACTIVE nigdy.'),
    95: Q('B', 'Zmienna pora jest null. Co zrobi switch (pora) z default?', ['Wejdzie w default', 'Rzuci NullPointerException', 'Nic nie zrobi', 'Wejdzie w pierwszy case'], 'default nie obejmuje null. Od Javy 21 można dopisać osobną gałąź case null.'),
    96: Q('B', 'Metoda wyslij(int typ, int priorytet) dostała liczby w złej kolejności. Czemu enumy by pomogły?', ['Same zamieniłyby kolejność', 'Pomyłka się nie skompiluje', 'Rzuciłyby wyjątek', 'Nie pomogłyby'], 'Dwa int wyglądają dla kompilatora tak samo. Dwóch różnych enumów pomylić się nie da.'),
    97: Q('D', 'Order.Status i User.Status mają stałą ACTIVE. Czy to przeszkadza?', ['Tak, nazwa musi być jedna', 'Tak, druga nadpisze pierwszą', 'Tylko w tym samym pliku', 'Nie, to dwie różne stałe'], 'Porównanie ich przez == nawet się nie skompiluje. equals() się skompiluje i zawsze da false.'),
    98: Q('A', 'Na ile sposobów można po starcie programu dodać stałą do enuma?', ['Na żaden', 'Przez new', 'Przez valueOf()', 'Przez EnumSet.add()'], 'valueOf() tylko wyszukuje, a add() wkłada istniejącą stałą do zbioru. Lista zamyka się przy kompilacji.'),
    99: Q('A', 'Enum Dostawa ma KURIER i PACZKOMAT, każda liczy cenę inaczej. Jak wygląda wywołanie?', ['dostawa.cena(waga)', 'if (dostawa == KURIER) ...', 'Dostawa.values()', 'new Kurier().cena(waga)'], 'Kto woła, nie musi wiedzieć, która to dostawa. Właściwy kod wybiera się sam, jak przy każdym polimorfizmie.'),
    100: Q('C', 'Jak rozpoznać, że potrzebny jest enum, a nie zwykła klasa?', ['Dane są liczbami', 'Danych jest dużo', 'Umiesz wypisać wszystkie możliwe obiekty', 'Dane są w bazie'], 'Jeśli lista kończy się na „i tak dalej”, to nie enum. Jeśli da się postawić kropkę, to raczej tak.'),
  },
  grafiki: [
    { plik: 'q-jeden-obiekt', pytania: [10, 24, 67, 89, 94], svg: ['pamiec', { title: 'Wielu wskazuje, obiekt jest jeden',
      alt: 'Pola status trzech zamówień prowadzą do wspólnego obiektu Status.ACTIVE, więc porównanie przez == daje true, a zmiana pola w tym obiekcie jest widoczna wszędzie.',
      vars: [{ name: 'z1.status', to: 0, row: 0 }, { name: 'z2.status', to: 0, row: 1 }, { name: 'z3.status', to: 0, row: 2 }], objects: [{ name: 'Status.ACTIVE', lines: ['ordinal = 0', 'name = "ACTIVE"'], row: 1, tone: 'ok' }], note: '== pyta, czy to ten sam obiekt. Przy enumach dokładnie o to chodzi.' }] },
    { plik: 'q-switch', pytania: [13, 18, 19, 74], svg: ['warstwy', { title: 'Do enuma doszła stała. Kto o niej przypomni?',
      alt: 'Tylko wyrażenie switch bez default zgłasza błąd kompilacji. Wyrażenie z default, zwykła instrukcja switch i if pomijają nową stałą bez ostrzeżenia.',
      rows: [{ name: 'x = switch', desc: 'zwraca wartość, bez default', tag: 'błąd kompilacji', tone: 'ok' }, { name: 'x = switch', desc: 'zwraca wartość, ma default', tag: 'cisza', tone: 'no' }, { name: 'switch', desc: 'tylko coś robi, nic nie zwraca', tag: 'cisza', tone: 'no' }, { name: 'if (s == ...)', desc: 'nowa stała wpada w else', tag: 'cisza', tone: 'no' }], note: 'Błąd kompilacji to tutaj dobra wiadomość.' }] },
    { plik: 'q-fallthrough', pytania: [15, 17], svg: ['przeplyw', { title: 'switch (B) bez break: program leci dalej',
      alt: 'Dla wartości B gałąź A jest pominięta, wykonuje się B, a ponieważ nie ma break, także C.',
      steps: [{ code: 'case A:', lines: ['nie pasuje', 'pominięte'], tone: 'brak' }, { code: 'case B:', lines: ['pasuje', 'wypisuje B'], tone: 'ok' }, { code: 'case C:', lines: ['nikt nie pyta,', 'wypisuje C'], tone: 'no' }], note: 'Przy case B -> program kończy po swojej gałęzi.' }] },
    { plik: 'q-pola', pytania: [22, 28], svg: ['pamiec', { title: 'Każda stała ma własne dane',
      alt: 'Stała MALA to obiekt z ceną 15, a stała DUZA to osobny obiekt z ceną 25.',
      vars: [{ name: 'Kawa.MALA', to: 0, row: 0 }, { name: 'Kawa.DUZA', to: 1, row: 1 }], objects: [{ name: 'Kawa', lines: ['ordinal = 0', 'cena = 15'], row: 0, tone: 'net' }, { name: 'Kawa', lines: ['ordinal = 1', 'cena = 25'], row: 1, tone: 'host' }], note: 'Numer nadaje Java, cenę podajesz ty w nawiasie.' }] },
    { plik: 'q-pole-czy-metoda', pytania: [32, 40, 58], svg: ['warstwy', { title: 'Czym różnią się twoje stałe?',
      alt: 'Gdy stałe różnią się tylko nazwą, wystarczy sam enum, gdy danymi, dodaj pole, gdy kodem, metodę dla każdej stałej, a gdy listę mają rozszerzać inni, użyj interfejsu.',
      rows: [{ name: 'tylko nazwą', desc: 'dni tygodnia', tag: 'goły enum', tone: 'net' }, { name: 'danymi', desc: 'cena, kod, port', tag: 'pole', tone: 'host' }, { name: 'kodem', desc: 'plus, minus, razy', tag: 'metoda w stałej', tone: 'vio' }, { name: 'lista otwarta', desc: 'inni dopisują własne', tag: 'interfejs', tone: 'ok' }], note: 'Zaczynaj od góry i schodź niżej tylko wtedy, gdy trzeba.' }] },
    { plik: 'q-enumset', pytania: [41, 45, 54], svg: ['warstwy', { title: 'EnumSet z READ i DELETE to liczba 1001',
      alt: 'READ zajmuje bit o wartości 1, WRITE 2, EXECUTE 4, a DELETE 8. Zapalone są READ i DELETE, razem 9.',
      rows: [{ name: 'READ', desc: 'bit 0, wartość 1', tag: '1: jest', tone: 'ok' }, { name: 'WRITE', desc: 'bit 1, wartość 2', tag: '0: nie ma', tone: 'brak' }, { name: 'EXECUTE', desc: 'bit 2, wartość 4', tag: '0: nie ma', tone: 'brak' }, { name: 'DELETE', desc: 'bit 3, wartość 8', tag: '1: jest', tone: 'ok' }], note: 'complementOf zamienia tu zera z jedynkami: zostają WRITE i EXECUTE.' }] },
    { plik: 'q-zapis', pytania: [55, 71, 72, 73, 93], svg: ['warstwy', { title: 'Co zapisać w bazie zamiast enuma',
      alt: 'ordinal psuje się po cichu przy zmianie kolejności, name kończy się wyjątkiem po zmianie nazwy stałej, a własny kod przetrwa obie zmiany.',
      rows: [{ name: 'ordinal()', desc: 'zmiana kolejności: inny status, bez błędu', tag: 'odpada', tone: 'no' }, { name: 'name()', desc: 'zmiana nazwy: wyjątek przy odczycie', tag: 'zwykle dobre', tone: 'net' }, { name: 'code', desc: 'zmiany w kodzie nie szkodzą', tag: 'najtrwalsze', tone: 'ok' }], note: 'Cichy błąd jest gorszy od głośnego.' }] },
    { plik: 'q-modulo', pytania: [77], svg: ['przeplyw', { title: 'next() na końcu listy',
      alt: 'Dla grudnia ordinal wynosi 11, plus jeden daje 12, reszta z dzielenia przez 12 daje 0, czyli styczeń.',
      steps: [{ code: 'DECEMBER', lines: ['ordinal()', '11'], tone: 'host' }, { code: '11 + 1', lines: ['12: takiego', 'miejsca nie ma'], tone: 'no' }, { code: '12 % 12', lines: ['reszta', '0'], tone: 'net' }, { code: 'values()[0]', lines: ['znów', 'JANUARY'], tone: 'ok' }], note: 'Dla pozostałych miesięcy % niczego nie zmienia: 3 % 12 to 3.' }] },
    { plik: 'q-swiatla', pytania: [52], svg: ['przeplyw', { title: 'CZERWONE.next().next()',
      alt: 'Od czerwonego pierwsze wywołanie next prowadzi do zielonego, a drugie do żółtego.',
      steps: [{ code: 'CZERWONE', lines: ['start'], tone: 'no' }, { code: 'ZIELONE', lines: ['po pierwszym', 'next()'], tone: 'ok' }, { code: 'ŻÓŁTE', lines: ['po drugim', 'next()'], tone: 'host' }], note: 'Trzecie next() wróciłoby do czerwonego.' }] },
    { plik: 'q-rodzina', pytania: [26, 68, 84, 91], svg: ['warstwy', { title: 'Skąd enum ma swoje metody',
      alt: 'Enum Kolor dziedziczy po klasie Enum, a ta po Object. Od Enum pochodzą name, ordinal i compareTo, od Object getClass, a values i valueOf dodaje kompilator.',
      rows: [{ name: 'Object', desc: 'getClass()', tag: 'nadklasa Enum', tone: 'net' }, { name: 'Enum', desc: 'name(), ordinal(), compareTo()', tag: 'nadklasa Koloru', tone: 'host' }, { name: 'Kolor', desc: 'twoje stałe, pola i metody', tag: 'twój enum', tone: 'ok' }, { name: 'kompilator', desc: 'dokłada values() i valueOf(String)', tag: 'automatycznie', tone: 'vio' }], note: 'Miejsce nadklasy jest już zajęte, dlatego nie ma extends.' }] },
  ],
};
