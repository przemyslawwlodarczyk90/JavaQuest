// 02/11 Klasa Object
const M = (klasy, main) => (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'W lekcji o dziedziczeniu padło mimochodem, że każda klasa niejawnie dziedziczy z `Object`. Ta lekcja pokazuje, co dokładnie z tego wynika: jakie metody dostaje „za darmo” każdy obiekt, co robią domyślnie i kiedy warto je nadpisać.' },
    { naglowek: '== (referencja) kontra equals() (zawartość, po nadpisaniu)', kod: `PersonObj a = new PersonObj("Jan", "Kowalski", 30);
PersonObj b = new PersonObj("Jan", "Kowalski", 30); // INNY obiekt, TA SAMA zawartość
PersonObj c = a;                                    // TA SAMA referencja co "a"

a == b          -> false  (dwa różne obiekty w pamięci)
a.equals(b)     -> true   (nadpisane equals porównuje zawartość)
a == c          -> true   (to dosłownie ten sam obiekt)`, grafika: { plik: 'tozsamosc', svg: ['pamiec', {
      title: 'Trzy zmienne, dwa obiekty',
      alt: 'Zmienne a i c wskazują ten sam obiekt, a zmienna b wskazuje drugi obiekt o tej samej zawartości.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'c', to: 0, row: 1 }, { name: 'b', to: 1, row: 2 }], objects: [{ name: 'PersonObj', lines: ['Jan Kowalski, 30'], row: 0.5, tone: 'net' }, { name: 'PersonObj (drugi)', lines: ['Jan Kowalski, 30'], row: 2, tone: 'ok' }],
      note: '== porównuje strzałki, equals() zagląda do pudełek.' }] } },
    { naglowek: 'Najprostsze nadpisanie toString()', kod: `class Punkt {
    int x, y;
    Punkt(int x, int y) { this.x = x; this.y = y; }

    @Override
    public String toString() {
        return "Punkt(" + x + ", " + y + ")";
    }
}

Punkt p = new Punkt(3, 7);
System.out.println(p); // Punkt(3, 7) - dzięki nadpisanemu toString()` },
    { naglowek: 'Pełne, poprawne equals() + hashCode()', kod: `class PersonObj {
    private String firstName;
    private String lastName;

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        PersonObj other = (PersonObj) obj;
        return Objects.equals(firstName, other.firstName)
            && Objects.equals(lastName, other.lastName);
    }

    @Override
    public int hashCode() {
        return Objects.hash(firstName, lastName); // te same pola co w equals()
    }
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: 'Kolekcje haszujące (`HashMap`, `HashSet`) wymagają poprawnego equals()/hashCode(), żeby działały zgodnie z intuicją: `set.contains(obiekt)` sprawdza obecność właśnie przez te dwie metody. IDE wygeneruje poprawną wersję za ciebie. Rekordy (`record`, osobna lekcja w tym rozdziale) dostają equals/hashCode/toString całkowicie za darmo, bez pisania ani linii kodu.' },
    { naglowek: 'Pułapka: nadpisanie equals() bez hashCode()', tekst: 'Jeśli nadpiszesz `equals()`, ale zapomnisz o `hashCode()`, klasa łamie kontrakt: dwa „równe” (według equals) obiekty dostaną zwykle różne hashCode. Dziedziczą bowiem wersję z Object, która każdemu obiektowi nadaje własną liczbę i nie patrzy na jego pola. Efekt: `HashSet`/`HashMap` szukają w złym miejscu i „nie widzą” obiektu, choć equals() mówi co innego.\n\nCzęsto mówi się, że ta liczba to adres w pamięci. To skrót myślowy: HotSpot, najpopularniejsza JVM, losuje ją i zapamiętuje przy obiekcie, bo adres może się zmienić podczas sprzątania pamięci.', grafika: { plik: 'zly-kubelek', svg: ['przeplyw', {
      title: 'contains(b): bez hashCode() Java szuka nie tam, gdzie trzeba',
      alt: 'HashSet liczy hashCode szukanego obiektu, trafia do innego kubełka niż ten z zapisanym obiektem i zwraca false, nie wywołując equals.',
      steps: [{ code: 'b.hashCode()', lines: ['inna liczba', 'niż przy a'], tone: 'host' }, { code: 'kubełek 7', lines: ['a leży', 'w kubełku 3'], tone: 'no' }, { code: 'equals()', lines: ['nikt go nawet', 'nie zapyta'], tone: 'brak' }, { code: 'false', lines: ['choć a.equals(b)', 'to true'], tone: 'no' }],
      note: 'Numery kubełków są przykładowe. Ważne, że zwykle są różne.' }] } },
    { naglowek: 'equals() nadpisane, hashCode() zapomniane', tekst: 'Mimo że a.equals(b) zwraca true, HashSet.contains(b) zwróci false. hashCode() obu obiektów jest różne, bo pochodzi z Object i nie zależy od pola id.', kod: `class Zle {
    String id;
    Zle(String id) { this.id = id; }

    @Override
    public boolean equals(Object o) {
        return o instanceof Zle z && id.equals(z.id);
    }
    // BRAK nadpisania hashCode()!
}

Set<Zle> set = new HashSet<>();
set.add(new Zle("A"));
System.out.println(set.contains(new Zle("A"))); // false, mimo że equals() dałoby true` },
    { naglowek: 'Naprawa: hashCode() spójne z equals()', kod: `class Dobrze {
    String id;
    Dobrze(String id) { this.id = id; }

    @Override
    public boolean equals(Object o) {
        return o instanceof Dobrze d && id.equals(d.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id); // to samo pole, którego używa equals()
    }
}

Set<Dobrze> set = new HashSet<>();
set.add(new Dobrze("A"));
System.out.println(set.contains(new Dobrze("A"))); // true - poprawnie` },
    { naglowek: 'Katalog metod klasy Object — dziedziczy je KAŻDA klasa w Javie', tekst: '`toString()` - domyślnie zwraca mało czytelny tekst w postaci `NazwaKlasy@hashCodeSzesnastkowo`. Nadpisz, żeby dawał sensowny opis obiektu, np. do logów i debugowania.\n\n`equals(Object)` - domyślnie porównuje referencje (jak `==`). Nadpisz, gdy dwa obiekty o tej samej zawartości mają być uznane za równe.\n\n`hashCode()` - zwraca liczbowy skrót obiektu, używany przez `HashMap`/`HashSet`. Musi pasować do `equals()` (patrz pułapka wyżej), inaczej kolekcje haszujące gubią obiekty.\n\n`getClass()` - zwraca obiekt `Class<?>` opisujący rzeczywistą klasę obiektu w czasie działania. Nie da się go nadpisać (jest `final`).\n\n`clone()` - metoda `protected`, tworzy płytką kopię obiektu. Wymaga interfejsu `Cloneable`, inaczej rzuca `CloneNotSupportedException`. Dziś rzadko używana, częściej pisze się konstruktor kopiujący.\n\n`finalize()` - przestarzała od Javy 9, a od Javy 18 przeznaczona do usunięcia. Dawniej wołał ją Garbage Collector przed usunięciem obiektu. Nie używaj, zamiast niej sięgnij po `AutoCloseable` i `try-with-resources`.\n\n`wait()` / `wait(long)` / `wait(long, int)` - wstrzymuje bieżący wątek, dopóki inny nie wywoła `notify()`/`notifyAll()` na tym samym obiekcie albo nie minie limit czasu. Działa tylko wewnątrz bloku `synchronized` na tym obiekcie, inaczej poleci `IllegalMonitorStateException`.\n\n`notify()` / `notifyAll()` - budzi jeden albo wszystkie wątki czekające na tym obiekcie, też tylko w bloku `synchronized`. W codziennym kodzie zamiast tych metod używa się wygodniejszych narzędzi z pakietu `java.util.concurrent`.', kod: `Object o = new Object();
System.out.println(o.toString());   // np. java.lang.Object@1b6d3586 - domyślna, mało czytelna postać
System.out.println(o.getClass());   // class java.lang.Object - rzeczywista klasa w czasie wykonania

String a = "tekst";
String b = "tekst";
System.out.println(a.getClass() == b.getClass()); // true - oba obiekty są klasy String

class Punkt implements Cloneable {
    int x, y;
    Punkt(int x, int y) { this.x = x; this.y = y; }

    @Override
    protected Object clone() throws CloneNotSupportedException {
        return super.clone(); // płytka kopia - kopiuje wartości pól
    }
}

// wait()/notify() działają wyłącznie wewnątrz bloku synchronized:
// synchronized (obiekt) {
//     obiekt.wait();       // wstrzymuje wątek, aż ktoś wywoła notify()/notifyAll()
// }
// synchronized (obiekt) {
//     obiekt.notifyAll();  // budzi wszystkie wątki czekające na tym obiekcie
// }` },
  ],
  zamiany: [],
  zadania: {
    2: { solution: `class Book {
    String title, author; int year;
    Book(String t, String a, int y) { title = t; author = a; year = y; }
    @Override public String toString() { return "Book{title='" + title + "', author='" + author + "', year=" + year + "}"; }
}

public static void main(String[] args) {
    Book b = new Book("Lalka", "Prus", 1890);
    System.out.println(b);
    System.out.println("Książka: " + b); // sklejanie z napisem też woła toString()
}` },
    4: { solution: `class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Point p = (Point) obj;
        return x == p.x && y == p.y;
    }
    @Override public int hashCode() { return java.util.Objects.hash(x, y); } // o tym jest następne zadanie
}

public static void main(String[] args) {
    Point p1 = new Point(3, 4), p2 = new Point(3, 4);
    System.out.println(p1.equals(p2));      // true: te same liczby
    System.out.println(p1.equals(p1));      // true: ten sam obiekt
    System.out.println(p1.equals(null));    // false, a nie wyjątek
    System.out.println(p1.equals("tekst")); // false: inny typ
}` },
    6: { hint: 'getClass() zwraca rzeczywisty typ w czasie działania. Dla tablic nazwa wygląda dziwnie: "[D" to tablica double.', solution: `class MyObj { }

public static void main(String[] args) {
    Object[] items = { "hello", 42, new double[]{ 1.0 }, new MyObj() };
    for (Object o : items) {
        System.out.println(o.getClass().getName() + " / " + o.getClass().getSimpleName());
        System.out.println("  String? " + (o instanceof String) + " " + (o.getClass() == String.class));
    }
    // Przy String oba testy zawsze się zgadzają, bo to klasa final: nie ma podklas, które mogłyby je poróżnić.
}` },
    7: { solution: `import java.util.Objects;

public static void main(String[] args) {
    String[][] pairs = { { null, null }, { null, "hello" }, { "hello", null }, { "hello", "hello" }, { "a", "b" } };
    for (String[] p : pairs) {
        String direct;
        try { direct = String.valueOf(p[0].equals(p[1])); }
        catch (NullPointerException e) { direct = "NullPointerException"; }
        System.out.println(p[0] + " i " + p[1] + ": Objects.equals " + Objects.equals(p[0], p[1]) + ", zwykłe equals " + direct);
    }
}` },
    8: { hint: 'Objects.hash() liczy podobnie, ale zaczyna od 1 zamiast od 0, więc wynik jest inny. Oba sposoby są poprawne.', solution: `import java.util.Objects;
class Person {
    String firstName, lastName; int age;
    Person(String f, String l, int a) { firstName = f; lastName = l; age = a; }
    @Override public boolean equals(Object o) {
        return o instanceof Person p && firstName.equals(p.firstName) && lastName.equals(p.lastName) && age == p.age;
    }
    @Override public int hashCode() { return Objects.hash(firstName, lastName, age); }
    int manualHashCode() { return 31 * (31 * firstName.hashCode() + lastName.hashCode()) + age; }
}

public static void main(String[] args) {
    Person p = new Person("Jan", "Kowalski", 30);
    System.out.println("Objects.hash: " + p.hashCode());
    System.out.println("ręcznie:      " + p.manualHashCode());
    System.out.println("różnica:      " + (p.hashCode() - p.manualHashCode())); // 29791 = 31 * 31 * 31, czyli ta początkowa jedynka
    // Liczby nie muszą być takie same. Ważne, by w jednej klasie zawsze liczyć tym samym sposobem.
}` },
    9: { solution: `import java.util.Objects;
class Product {
    final String name; final double price;
    Product(String name, double price) {
        this.name = Objects.requireNonNull(name, "nazwa nie może być null"); // sprawdza i od razu oddaje wartość
        if (price <= 0) throw new IllegalArgumentException("cena musi być dodatnia");
        this.price = price;
    }
}

public static void main(String[] args) {
    System.out.println(new Product("Książka", 39.9).name);
    try { new Product(null, 10); } catch (NullPointerException e) { System.out.println("Złapano: " + e.getMessage()); }
    try { new Product("Długopis", 0); } catch (IllegalArgumentException e) { System.out.println("Złapano: " + e.getMessage()); }
}` },
    10: { solution: `import java.util.Objects;

public static void main(String[] args) {
    String name = null;
    Integer age = null;
    System.out.println(Objects.toString(name, "Nieznany"));  // Nieznany
    System.out.println(Objects.toString("Ala", "Nieznany")); // Ala
    System.out.println(Objects.toString(age, "brak wieku")); // brak wieku
    System.out.println(Objects.toString(30, "brak wieku"));  // 30
    System.out.println(Objects.toString(name));              // null (jako napis, bez wyjątku)
}` },
    11: { solution: `import java.util.Objects;
class Rectangle {
    final int width, height;
    Rectangle(int w, int h) { width = w; height = h; }
    @Override public boolean equals(Object obj) { return obj instanceof Rectangle r && width == r.width && height == r.height; }
    @Override public int hashCode() { return Objects.hash(width, height); }
}

public static void main(String[] args) {
    Rectangle x = new Rectangle(2, 3), y = new Rectangle(2, 3), z = new Rectangle(2, 3), other = new Rectangle(9, 9);
    System.out.println("Zwrotność:      " + x.equals(x));
    System.out.println("Symetryczność:  " + (x.equals(y) == y.equals(x)) + " " + (x.equals(other) == other.equals(x)));
    System.out.println("Przechodniość:  " + (x.equals(y) && y.equals(z) && x.equals(z)));
    boolean same = true;
    for (int i = 0; i < 1000; i++) same &= x.equals(y);
    System.out.println("Spójność:       " + same);
    System.out.println("Null daje false: " + !x.equals(null));
    // To sprawdzenie na przykładach, a nie dowód dla wszystkich obiektów. Dowodem jest tu prosty kod: same porównania liczb.
}` },
    12: { solution: `import java.util.*;
class Student {
    final int id; final String name; final int grade;
    Student(int id, String name, int grade) { this.id = id; this.name = name; this.grade = grade; }
    @Override public boolean equals(Object obj) { return obj instanceof Student s && id == s.id; }
    @Override public int hashCode() { return Objects.hash(id); } // to samo pole co w equals
}
class BrokenStudent {
    final int id; final String name;
    BrokenStudent(int id, String name) { this.id = id; this.name = name; }
    @Override public boolean equals(Object obj) { return obj instanceof BrokenStudent s && id == s.id; }
    @Override public int hashCode() { return Objects.hash(id, name); } // błąd: name nie bierze udziału w equals
}

public static void main(String[] args) {
    Set<Student> good = new HashSet<>();
    good.add(new Student(1, "Ala", 5));
    System.out.println(good.contains(new Student(1, "Ala Nowak", 4))); // true

    BrokenStudent a = new BrokenStudent(1, "Ala"), b = new BrokenStudent(1, "Ala Nowak");
    Set<BrokenStudent> bad = new HashSet<>();
    bad.add(a);
    System.out.println(a.equals(b) + ", a w zbiorze: " + bad.contains(b)); // true, a w zbiorze: false
    bad.add(b);
    System.out.println("Rozmiar: " + bad.size()); // 2, choć według equals to jeden student
}` },
    13: { hint: 'instanceof daje true dla własnej klasy i wszystkich nadklas, a false dla null. Sprawdzenie Poodle kontra String wymaga zmiennej typu Object.', solution: `class Animal { }
class Dog extends Animal { }
class Poodle extends Dog { }

public static void main(String[] args) {
    Object p = new Poodle();
    System.out.println((p instanceof Poodle) + " " + (p instanceof Dog) + " " + (p instanceof Animal) + " " + (p instanceof Object)); // 4 razy true
    System.out.println(p instanceof String); // false
    // Przy zmiennej typu Poodle ta linia by się nie skompilowała: incompatible types, bo pudel nigdy nie będzie napisem.
    Animal none = null;
    System.out.println(none instanceof Animal); // false: null nie jest żadnym obiektem
}` },
    14: { solution: `public static void main(String[] args) {
    Object[] data = { 42, "hello", 3.14, new int[]{ 1, 2 }, true };
    for (Object o : data) {
        if (o instanceof Integer i) System.out.println(i * 2);
        else if (o instanceof String s) System.out.println(s.toUpperCase());
        else if (o instanceof Double d) System.out.println(d / 2);
        else if (o instanceof int[] arr) System.out.println("tablica o długości " + arr.length);
        else if (o instanceof Boolean b) System.out.println(!b);
        else System.out.println("nieznany typ: " + o);
    }
}` },
    15: { solution: `import java.util.Arrays;
import java.util.Objects;
class Order {
    final int id; final String[] items;
    Order(int id, String[] items) { this.id = id; this.items = items.clone(); }
    @Override public boolean equals(Object obj) { return obj instanceof Order o && id == o.id && Arrays.equals(items, o.items); }
    @Override public int hashCode() { return Objects.hash(id, Arrays.hashCode(items)); } // samo items dałoby hash tablicy, a nie zawartości
}

public static void main(String[] args) {
    Order o1 = new Order(1, new String[]{ "a", "b" });
    Order o2 = new Order(1, new String[]{ "a", "b" });
    System.out.println(o1.equals(o2));                  // true
    System.out.println(o1.hashCode() == o2.hashCode()); // true
    System.out.println(o1.items.equals(o2.items));      // false: tablice porównują się jak ==
}` },
    16: { hint: 'hashCode() bywa ujemny, a reszta z dzielenia też wtedy jest ujemna. Math.floorMod(hash, 10) zawsze da liczbę od 0 do 9.', solution: `class TinyTable {
    private final String[] keys = new String[10];
    private final int[] buckets = new int[10];
    private int bucketOf(String key) { return Math.floorMod(key.hashCode(), 10); }
    void put(String key, int value) {
        int b = bucketOf(key);
        String note = keys[b] != null && !keys[b].equals(key) ? " (kolizja: wypiera " + keys[b] + ")" : "";
        System.out.println(key + " -> kubełek " + b + note);
        keys[b] = key;
        buckets[b] = value;
    }
    Integer get(String key) {
        int b = bucketOf(key);
        return key.equals(keys[b]) ? buckets[b] : null; // equals rozstrzyga, czy to na pewno ten klucz
    }
}

public static void main(String[] args) {
    TinyTable t = new TinyTable();
    t.put("a", 1); t.put("b", 2); t.put("c", 3); t.put("Aa", 4); t.put("BB", 5); // "Aa" i "BB" mają ten sam hashCode: 2112
    System.out.println(t.get("a") + " " + t.get("Aa") + " " + t.get("BB")); // 1 null 5
    // Prawdziwa HashMap nie wyrzuca starego wpisu, tylko trzyma w kubełku kilka par. Zrobisz to w zadaniu 22.
}` },
    17: { hint: 'getClass() jest symetryczne, ale punkt kolorowy nigdy nie jest równy zwykłemu. instanceof w obu klasach daje różne odpowiedzi zależnie od kolejności.', solution: `class Point { // wersja z instanceof
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) { return o instanceof Point p && x == p.x && y == p.y; }
    @Override public int hashCode() { return java.util.Objects.hash(x, y); }
}
class ColorPoint extends Point {
    final String color;
    ColorPoint(int x, int y, String c) { super(x, y); color = c; }
    @Override public boolean equals(Object o) { return o instanceof ColorPoint c && super.equals(o) && color.equals(c.color); }
    @Override public int hashCode() { return java.util.Objects.hash(x, y, color); }
}
class StrictPoint { // wersja z getClass
    final int x, y;
    StrictPoint(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        StrictPoint p = (StrictPoint) o;
        return x == p.x && y == p.y;
    }
    @Override public int hashCode() { return java.util.Objects.hash(x, y); }
}
class StrictColorPoint extends StrictPoint {
    final String color;
    StrictColorPoint(int x, int y, String c) { super(x, y); color = c; }
    @Override public boolean equals(Object o) { return super.equals(o) && color.equals(((StrictColorPoint) o).color); }
    @Override public int hashCode() { return java.util.Objects.hash(x, y, color); }
}

public static void main(String[] args) {
    Point p = new Point(1, 2);
    ColorPoint cp = new ColorPoint(1, 2, "red");
    System.out.println("instanceof: " + p.equals(cp) + " " + cp.equals(p)); // true false: symetria złamana

    StrictPoint sp = new StrictPoint(1, 2);
    StrictColorPoint scp = new StrictColorPoint(1, 2, "red");
    System.out.println("getClass:   " + sp.equals(scp) + " " + scp.equals(sp)); // false false: symetrycznie
    // Cena: punkt i kolorowy punkt nigdy nie są równe. Często najlepiej w ogóle nie dziedziczyć,
    // tylko dać klasie ColorPoint pole typu Point.
}` },
    18: { hint: 'Objects.compare(a, b, comparator) zwraca 0, gdy a i b to ten sam obiekt albo oba są null. W pozostałych przypadkach pyta comparator, także gdy tylko jedno z nich jest null.', solution: `import java.util.Arrays;
import java.util.Comparator;
import java.util.Objects;
class Employee {
    final String name; final double salary;
    Employee(String n, double s) { name = n; salary = s; }
    @Override public String toString() { return name + " " + salary; }
}

public static void main(String[] args) {
    System.out.println(Objects.compare("Ala", "Bartek", Comparator.naturalOrder()) < 0); // true: Ala wcześniej
    System.out.println(Objects.compare(null, null, Comparator.<String>naturalOrder()));  // 0, bez wyjątku

    Comparator<Employee> bySalary = Comparator.comparingDouble(e -> e.salary);
    Comparator<Employee> byName = Comparator.comparing(e -> e.name);
    Employee[] staff = { new Employee("Celina", 5000), new Employee("Ala", 7000), new Employee("Bartek", 4000) };
    Arrays.sort(staff, (a, b) -> Objects.compare(a, b, bySalary));
    System.out.println(Arrays.toString(staff)); // [Bartek 4000.0, Celina 5000.0, Ala 7000.0]
    Arrays.sort(staff, (a, b) -> Objects.compare(a, b, byName));
    System.out.println(Arrays.toString(staff)); // [Ala 7000.0, Bartek 4000.0, Celina 5000.0]
}` },
    19: { solution: `class CaseInsensitiveString { // wersja z błędem
    final String value;
    CaseInsensitiveString(String v) { value = v; }
    @Override public boolean equals(Object obj) {
        if (obj instanceof CaseInsensitiveString c) return value.equalsIgnoreCase(c.value);
        if (obj instanceof String s) return value.equalsIgnoreCase(s); // tu tkwi problem
        return false;
    }
    @Override public int hashCode() { return value.toLowerCase().hashCode(); }
}
class FixedString { // naprawa: porównujemy się tylko z własnym typem
    final String value;
    FixedString(String v) { value = v; }
    @Override public boolean equals(Object obj) { return obj instanceof FixedString f && value.equalsIgnoreCase(f.value); }
    @Override public int hashCode() { return value.toLowerCase().hashCode(); }
}

public static void main(String[] args) {
    CaseInsensitiveString cis = new CaseInsensitiveString("HELLO");
    System.out.println(cis.equals("hello") + " " + "hello".equals(cis)); // true false: String nas nie zna

    FixedString f = new FixedString("HELLO");
    System.out.println(f.equals("hello") + " " + "hello".equals(f)); // false false: zgodnie
    System.out.println(f.equals(new FixedString("hello")));          // true
}` },
    20: { solution: `class Matrix implements Cloneable {
    int[][] data; // nie final, bo clone() musi podmienić tablicę w kopii
    Matrix(int[][] d) { data = d; }
    @Override public Matrix clone() {
        try {
            Matrix copy = (Matrix) super.clone(); // płytko: obie macierze dzielą teraz tablicę
            copy.data = new int[data.length][];
            for (int i = 0; i < data.length; i++) copy.data[i] = data[i].clone(); // dopiero to rozdziela wiersze
            return copy;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e); // nie zdarzy się, bo klasa ma Cloneable
        }
    }
}

public static void main(String[] args) {
    Matrix m1 = new Matrix(new int[][]{ { 1, 2 }, { 3, 4 } });
    Matrix m2 = m1.clone();
    m2.data[0][0] = 99;
    System.out.println(m1.data[0][0] + " i " + m2.data[0][0]); // 1 i 99
    // Kłopoty z clone(): kopia powstaje bez konstruktora, domyślnie jest płytka, trzeba obsłużyć wyjątek,
    // a skopiowanych pól nie można oznaczyć jako final. Prościej: new Matrix(inna) z kopiowaniem w konstruktorze.
}` },
    21: { hint: 'Tablica kubełków to tablica list. Numer kubełka: Math.floorMod(hashCode, 16). Element dodajesz tylko wtedy, gdy lista go jeszcze nie ma.', solution: `import java.util.*;
class SimpleHashSet {
    private final List<List<String>> buckets = new ArrayList<>();
    private int size;
    SimpleHashSet() { for (int i = 0; i < 16; i++) buckets.add(new ArrayList<>()); }
    private List<String> bucketOf(String s) { return buckets.get(Math.floorMod(s.hashCode(), buckets.size())); }
    boolean add(String s) {
        List<String> bucket = bucketOf(s);
        if (bucket.contains(s)) return false; // w środku działa equals()
        bucket.add(s);
        size++;
        return true;
    }
    boolean contains(String s) { return bucketOf(s).contains(s); }
    int size() { return size; }
}

public static void main(String[] args) {
    SimpleHashSet set = new SimpleHashSet();
    for (int i = 0; i < 100; i++) set.add("item" + (i % 30)); // 100 prób, 30 różnych napisów
    System.out.println(set.contains("item5") + " " + set.contains("item50")); // true false
    System.out.println("Unikalnych: " + set.size()); // 30
}` },
    22: { solution: `class SimpleHashMap {
    private static class Entry { // ogniwo listy w kubełku
        final String key; int value; final Entry next;
        Entry(String key, int value, Entry next) { this.key = key; this.value = value; this.next = next; }
    }
    private final Entry[] buckets = new Entry[16];
    private int bucketOf(String key) { return Math.floorMod(key.hashCode(), buckets.length); }
    private Entry find(String key) {
        for (Entry e = buckets[bucketOf(key)]; e != null; e = e.next) if (e.key.equals(key)) return e;
        return null;
    }
    void put(String key, int value) {
        Entry e = find(key);
        if (e != null) { e.value = value; return; } // ten sam klucz: podmiana, a nie drugi wpis
        int b = bucketOf(key);
        buckets[b] = new Entry(key, value, buckets[b]);
    }
    Integer get(String key) { Entry e = find(key); return e == null ? null : e.value; }
    boolean containsKey(String key) { return find(key) != null; }
}

public static void main(String[] args) {
    SimpleHashMap map = new SimpleHashMap();
    for (int i = 1; i <= 8; i++) map.put("klucz" + i, i * 10);
    map.put("Aa", 1); map.put("BB", 2); // ten sam hashCode, więc ten sam kubełek
    map.put("klucz3", 333);             // nadpisanie
    System.out.println(map.get("klucz3") + " " + map.get("Aa") + " " + map.get("BB")); // 333 1 2
    System.out.println(map.get("brak") + " " + map.containsKey("klucz8")); // null true
}` },
    23: { solution: `import java.math.BigDecimal;
class BigDecimalLike {
    private final String digits;
    BigDecimalLike(String d) { digits = d; }
    private String normalize() { return new BigDecimal(digits).stripTrailingZeros().toPlainString(); }
    @Override public boolean equals(Object obj) { return obj instanceof BigDecimalLike b && normalize().equals(b.normalize()); }
    @Override public int hashCode() { return normalize().hashCode(); } // liczony z tej samej postaci co equals
}

public static void main(String[] args) {
    BigDecimalLike a = new BigDecimalLike("1.0"), b = new BigDecimalLike("1.00");
    System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode())); // true true
    System.out.println(new BigDecimal("1.0").equals(new BigDecimal("1.00"))); // false: prawdziwy BigDecimal liczy też zera
}` },
    24: { solution: `class Visitor {
    void visit(Object obj) {
        if (obj == null) System.out.println("null");
        else if (obj instanceof String s) System.out.println("String o długości " + s.length());
        else if (obj instanceof Integer i) System.out.println("Integer, " + (i % 2 == 0 ? "parzysty" : "nieparzysty"));
        else if (obj instanceof int[] arr) System.out.println("tablica, elementów: " + arr.length);
        else if (obj instanceof Boolean b) System.out.println("boolean: " + (b ? "tak" : "nie"));
        else System.out.println("inna klasa: " + obj.getClass().getSimpleName());
    }
}

public static void main(String[] args) {
    Visitor v = new Visitor();
    Object[] items = { "hello", 42, new int[]{ 1, 2 }, true, new StringBuilder("x"), null };
    for (Object o : items) v.visit(o);
}` },
    25: { hint: 'Suma hashCode() elementów spełnia kontrakt, ale ["a","b"] i ["b","a"] zawsze dadzą kolizję. Arrays.hashCode() uwzględnia kolejność.', solution: `import java.util.Arrays;
class ImmutableList {
    private final String[] items;
    ImmutableList(String... items) { this.items = items.clone(); }
    @Override public boolean equals(Object obj) { return obj instanceof ImmutableList l && Arrays.equals(items, l.items); }
    @Override public int hashCode() {
        int sum = 0;
        for (String s : items) sum += s.hashCode();
        return sum;
    }
    int betterHashCode() { return Arrays.hashCode(items); }
}

public static void main(String[] args) {
    ImmutableList ab = new ImmutableList("a", "b"), ab2 = new ImmutableList("a", "b"), ba = new ImmutableList("b", "a");
    System.out.println(ab.equals(ab2) + " " + (ab.hashCode() == ab2.hashCode())); // true true: kontrakt spełniony
    System.out.println(ab.equals(ba) + " " + (ab.hashCode() == ba.hashCode()));   // false true: dozwolona kolizja
    System.out.println(ab.betterHashCode() == ba.betterHashCode());               // false: kolizji już nie ma
}` },
    26: { hint: 'Proxy pyta target o wszystko. Sprawdź też drugą stronę: original.equals(proxy) i zastanów się, czy kontrakt jest spełniony.', solution: `class LoggingProxy {
    private final Object target;
    LoggingProxy(Object target) { this.target = target; }
    @Override public String toString() { System.out.println("[log] toString"); return target.toString(); }
    @Override public boolean equals(Object obj) {
        System.out.println("[log] equals");
        return obj instanceof LoggingProxy p ? target.equals(p.target) : target.equals(obj);
    }
    @Override public int hashCode() { return target.hashCode(); }
}

public static void main(String[] args) {
    String original = "dane";
    LoggingProxy proxy = new LoggingProxy(original);
    System.out.println(proxy);                  // dane
    System.out.println(proxy.equals(original)); // true
    System.out.println(original.equals(proxy)); // false: String nie wie nic o proxy
    // Takie „przezroczyste” equals łamie symetrię. W praktyce proxy implementuje wspólny interfejs,
    // a porównuje się obiekty wyjęte ze środka.
}` },
    28: { solution: `import java.util.*;
class Version implements Comparable<Version> {
    final int major, minor, patch;
    Version(int major, int minor, int patch) { this.major = major; this.minor = minor; this.patch = patch; }
    @Override public int compareTo(Version o) {
        if (major != o.major) return Integer.compare(major, o.major);
        if (minor != o.minor) return Integer.compare(minor, o.minor);
        return Integer.compare(patch, o.patch);
    }
    @Override public boolean equals(Object o) { return o instanceof Version v && compareTo(v) == 0; } // jedna definicja równości
    @Override public int hashCode() { return Objects.hash(major, minor, patch); }
    @Override public String toString() { return major + "." + minor + "." + patch; }
}

public static void main(String[] args) {
    Version[] versions = { new Version(1, 2, 0), new Version(2, 0, 0), new Version(1, 10, 5), new Version(1, 9, 5) };
    Arrays.sort(versions);
    System.out.println(Arrays.toString(versions)); // [1.2.0, 1.9.5, 1.10.5, 2.0.0], a jako napisy 1.10.5 byłoby pierwsze
    System.out.println("Najnowsza: " + versions[versions.length - 1]);
    System.out.println(new Version(1, 2, 0).equals(versions[0])); // true
}` },
    29: { solution: `import java.lang.ref.WeakReference;

public static void main(String[] args) {
    String strong = new String("trzymany"); // zwykła, silna referencja
    WeakReference<String> held = new WeakReference<>(strong);
    WeakReference<String> loose = new WeakReference<>(new String("dane")); // nikt inny go nie trzyma
    System.out.println("Przed GC: " + held.get() + ", " + loose.get());
    System.gc(); // tylko prośba, JVM nie musi jej spełnić
    System.out.println("Po prośbie o GC: " + held.get() + ", " + loose.get()); // drugi zwykle jest już null
    System.out.println(strong.length()); // dopóki używamy strong, pierwszy obiekt musi przetrwać
    // Kiedy używać: gdy chcesz coś pamiętać tylko tak długo, jak długo używa tego ktoś inny,
    // np. listę słuchaczy albo dodatkowe dane o obiekcie (WeakHashMap). Zawsze sprawdzaj, czy get() nie dał null.
}` },
    30: { solution: `class Pt {
    final int v;
    Pt(int v) { this.v = v; }
    boolean plain(Object o) { return o instanceof Pt p && v == p.v; }                                  // a) bez this == o
    boolean shortcut(Object o) { return this == o || (o instanceof Pt p && v == p.v); }                // b) ze skrótem
    boolean strict(Object o) { return o != null && getClass() == o.getClass() && v == ((Pt) o).v; }    // c) null + getClass
}
static int sink; // zużywamy wyniki, żeby JIT nie usunął pętli

static String measure(java.util.function.BiPredicate<Pt, Object> eq, Pt a, Object b) {
    long start = System.nanoTime();
    int hits = 0;
    for (int i = 0; i < 10_000_000; i++) if (eq.test(a, b)) hits++;
    sink += hits;
    return (System.nanoTime() - start) / 1_000_000 + " ms";
}

public static void main(String[] args) {
    Pt a = new Pt(5), same = new Pt(5), other = new Pt(6);
    for (int round = 1; round <= 3; round++) {
        System.out.println("Runda " + round);
        System.out.println("  instanceof:  równe " + measure(Pt::plain, a, same) + ", różne " + measure(Pt::plain, a, other));
        System.out.println("  this == obj: równe " + measure(Pt::shortcut, a, same) + ", różne " + measure(Pt::shortcut, a, other));
        System.out.println("  getClass:    równe " + measure(Pt::strict, a, same) + ", różne " + measure(Pt::strict, a, other));
    }
    // Różnice są małe i zmieniają się między uruchomieniami. Wybieraj wersję poprawną i czytelną.
    // Skrót this == obj opłaca się dopiero przy drogim porównaniu, np. długich list. O getClass czy instanceof decyduje dziedziczenie.
}` },
  },
  quiz: {
    1: Q('B', 'Piszesz class Kot { }. Po jakiej klasie dziedziczy Kot?', ['Po żadnej', 'Object', 'Class', 'Main'], 'Kompilator sam dopisuje extends Object. Dlatego kot.toString() działa, choć w klasie nic nie ma.'),
    2: Q('B', 'Czy extends Object trzeba pisać samemu?', ['Tak, inaczej nie będzie metod', 'Nie, dopisuje to kompilator', 'Tylko w klasie public', 'Tylko gdy nadpisujesz toString()'], 'Wolno napisać, ale nikt tego nie robi. Gdy klasa ma extends Pies, do Object prowadzi droga przez Pies.'),
    3: Q('B', 'Które metody ma każdy obiekt w Javie?', ['size(), get(), add()', 'equals(), hashCode(), toString()', 'length(), charAt()', 'run(), start()'], 'Przychodzą z Object, razem z getClass(). Metody z A mają listy, a te z C napisy.'),
    4: Q('D', 'Której metody z Object nie da się nadpisać?', ['toString()', 'equals()', 'hashCode()', 'getClass()'], 'getClass() jest final, żeby obiekt nie mógł kłamać, jakiej jest klasy. Trzy pozostałe wręcz czekają na nadpisanie.'),
    5: Q('B', 'Zmienna jest typu Runnable, czyli interfejsu. Czy zadziała r.toString()?', ['Nie, interfejs jej nie ma', 'Tak, bo za interfejsem stoi obiekt', 'Tylko po rzutowaniu', 'Zawsze zwróci null'], 'Interfejs nie dziedziczy po Object. Każdy obiekt, który go implementuje, już tak, więc Java pozwala na te metody.'),
    6: Q('A', 'Co wypisze:', ['true', 'false', 'Błąd kompilacji', 'int[]'], 'Tablica też jest obiektem, więc zmieści się w zmiennej Object. Nie dotyczy to samego int, który musi być najpierw opakowany w Integer.', M('', 'int[] t = { 1, 2 };\nObject o = t;\nSystem.out.println(o instanceof Object);')),
    7: Q('B', 'Po czym dziedziczy każdy enum?', ['Po niczym', 'Po klasie Enum, a ta po Object', 'Po String', 'Po interfejsie Enum'], 'Dlatego enum nie może mieć własnego extends: miejsce na nadklasę jest już zajęte. Interfejsy implementować może.'),
    8: Q('C', 'Ile klas w Javie nie ma żadnej nadklasy?', ['Każda bez extends', 'Tylko abstrakcyjne', 'Jedna: Object', 'Żadna'], 'Idąc w górę od dowolnej klasy, zawsze dojdziesz do Object i tam droga się kończy.'),
    9: Q('D', 'Metoda ma parametr Object o. Co można jej przekazać?', ['Tylko new Object()', 'Tylko napisy', 'Tylko własne klasy', 'Dowolny obiekt'], 'Tak działa println(). Liczbę też przyjmie, bo Java sama opakuje 5 w Integer.'),
    10: Q('D', 'Czy new Object() się skompiluje?', ['Nie, Object jest abstrakcyjna', 'Nie, brakuje argumentów', 'Tak, ale zwróci null', 'Tak'], 'Object jest zwykłą klasą. Taki pusty obiekt bywa używany jako kłódka: synchronized (lock).'),
    11: Q('C', 'Klasa Auto nie ma toString(). Co pokaże println(new Auto())?', ['Pusty tekst', 'null', 'Coś w rodzaju Auto@1b6d3586', 'Wszystkie pola'], 'To nazwa klasy, małpa i hashCode zapisany szesnastkowo. Taki napis w logu zwykle znaczy, że ktoś zapomniał o toString().'),
    12: Q('C', 'Kiedy toString() wywoła się samo?', ['Przy każdym new', 'Przy a == b', 'Przy "Auto: " + auto', 'Nigdy'], 'Sklejanie z napisem potrzebuje tekstu, więc Java o niego prosi. To samo robi println().'),
    13: Q('D', 'Zmienna auto nie jest null. Czym różni się println(auto) od println(auto.toString())?', ['Pierwsze wypisze adres', 'Drugie jest błędem', 'Pierwsze pominie pola', 'Niczym'], 'Różnica pojawia się przy null: pierwsze wypisze „null”, a drugie rzuci NullPointerException.'),
    14: Q('D', 'Po co toString() w klasie, której nigdy nie wypisujesz?', ['Bez niej kod się nie skompiluje', 'Przyspiesza equals()', 'Chroni pola', 'Zobaczysz ją w debuggerze i w logach'], 'O drugiej w nocy „Zamowienie{id=7, status=NOWE}” powie więcej niż Zamowienie@5e2de80c.'),
    15: Q('D', 'Klasa User ma pole haslo. Co z nim zrobić w toString()?', ['Dodać, muszą być wszystkie pola', 'Dodać tylko pierwszą literę', 'Usunąć je z klasy', 'Pominąć'], 'Napis z toString() trafia do logów, a logi czyta wiele osób. Java nie wymaga, by było w nim cokolwiek konkretnego.'),
    16: Q('C', 'W klasie jest String toString() bez słowa public. Co się stanie?', ['Zadziała w tym pakiecie', 'Java użyje wersji z Object', 'Kod się nie skompiluje', 'Zadziała wszędzie'], 'W Object ta metoda jest public, a przy przesłanianiu nie wolno zwężać dostępu. Podobnie jest z equals() i hashCode().'),
    17: Q('B', 'Klasa Book ma dobre toString(). Co pokaże println(tablicaKsiazek)?', ['Wszystkie książki', 'Coś w rodzaju [LBook;@1b6d3586', 'Pierwszą książkę', 'Liczbę książek'], 'Drukuje się tablica, a ona ma toString() z Object. Użyj Arrays.toString(tablica). Lista zrobiłaby to sama.'),
    18: Q('D', 'Który wynik toString() najbardziej pomoże w logu?', ['Lalka', '1890', 'obiekt klasy Book', 'Book{title=Lalka, year=1890}'], 'Widać i typ, i dane. Sama „Lalka” mogłaby być tytułem, nazwiskiem albo zabawką.'),
    19: Q('B', 'Co wypisze:', ['Kot@1b6d3586', 'Mruczek!', 'Błąd kompilacji', 'null!'], 'append() też prosi obiekt o tekst, więc bierze wersję z klasy Kot.', M('class Kot {\n    @Override public String toString() { return "Mruczek"; }\n}', 'StringBuilder sb = new StringBuilder();\nsb.append(new Kot()).append("!");\nSystem.out.println(sb);')),
    20: Q('D', 'IDE wygenerowało toString(). Dodajesz nowe pole. Co dalej?', ['Samo się dopisze', 'Kod przestanie się kompilować', 'Pole będzie null', 'Trzeba dopisać je do metody'], 'Generator robi zwykły kod i o nim zapomina. To samo dotyczy equals() i hashCode(), a tam brak pola boli bardziej. Record takiego kłopotu nie ma.'),
    21: Q('C', 'Klasa nie ma własnego equals(). Kiedy a.equals(b) zwróci true?', ['Gdy pola są takie same', 'Gdy klasy są takie same', 'Gdy a i b to ten sam obiekt', 'Nigdy'], 'Wersja z Object robi dokładnie to co ==. Skąd miałaby wiedzieć, które pola są ważne?'),
    22: Q('B', 'Co musi zwrócić x.equals(x)?', ['false', 'true', 'Zależy od pól', 'Wyjątek'], 'To zwrotność. Bez niej lista nie znalazłaby obiektu, który przed chwilą dostała.'),
    23: Q('B', 'a.equals(b) daje true. Co musi dać b.equals(a)?', ['Cokolwiek', 'true', 'false', 'Tylko brak wyjątku'], 'To symetria. Psuje się zwykle wtedy, gdy klasa próbuje być równa obiektom cudzego typu, np. String.'),
    24: Q('C', 'a równa się b, b równa się c. Co z a i c?', ['Mogą się różnić', 'Muszą być tym samym obiektem', 'Muszą być równe', 'Trzeba porównać hashCode'], 'To przechodniość. Złamie ją np. equals() „z tolerancją”: 1.0 i 1.1 blisko, 1.1 i 1.2 blisko, ale 1.0 i 1.2 już nie.'),
    25: Q('D', 'Która wersja equals() łamie spójność?', ['Porównuje id', 'Porównuje trzy pola', 'Zaczyna od this == obj', 'Pyta serwer o aktualny adres'], 'Dla niezmienionych obiektów wynik ma być zawsze ten sam. Klasa URL z JDK pyta o adres w sieci i dlatego lepiej nie wkładać jej do HashSet, użyj URI.'),
    26: Q('B', 'Co powinno zwrócić x.equals(null)?', ['null', 'false', 'true', 'NullPointerException'], 'Żaden istniejący obiekt nie jest równy „niczemu”. Wyjątek dostaniesz dopiero w drugą stronę, gdy to x jest null.'),
    27: Q('D', 'equals() zaczyna się od if (this == obj) return true;. Po co?', ['Kontrakt tego wymaga', 'Chroni przed null', 'Sprawdza typ', 'Oszczędza porównywania pól'], 'To skrót: obiekt na pewno jest równy sobie. Bez tej linii wynik byłby taki sam, tylko czasem później.'),
    28: Q('C', 'W equals() brakuje sprawdzenia null, jest tylko obj.getClass() != getClass(). Co da p.equals(null)?', ['false', 'true', 'NullPointerException', 'Błąd kompilacji'], 'obj.getClass() pyta o klasę „niczego”. Zapis obj instanceof Point p rozwiązuje to sam, bo dla null daje false.'),
    29: Q('A', 'Dlaczego parametr w equals() jest typu Object?', ['Bo taka jest metoda w klasie Object', 'Bo tak jest szybciej', 'Bo pola są typu Object', 'Bo inaczej nie da się zwrócić boolean'], 'Żeby przesłonić metodę, trzeba powtórzyć jej parametry. Inny typ oznacza zupełnie nową metodę.'),
    30: Q('A', 'Co wypisze:', ['false', 'true', 'Błąd kompilacji', '1'], 'equals(Id inny) to druga metoda o tej samej nazwie, a zbiór woła equals(Object). Dopisz @Override, a kompilator od razu pokaże pomyłkę.', M('import java.util.HashSet;\nimport java.util.Set;\nclass Id {\n    int nr;\n    Id(int nr) { this.nr = nr; }\n    public boolean equals(Id inny) { return nr == inny.nr; }\n    @Override public int hashCode() { return nr; }\n}', 'Set<Id> zbior = new HashSet<>();\nzbior.add(new Id(7));\nSystem.out.println(zbior.contains(new Id(7)));')),
    31: Q('D', 'a.equals(b) daje true. Co wiadomo o hashCode()?', ['Nic', 'Muszą być różne', 'Muszą być dodatnie', 'Muszą być takie same'], 'HashSet najpierw patrzy na liczbę. Gdyby równe obiekty miały różne, szukałby jednego w miejscu drugiego.'),
    32: Q('D', 'Co wypisze:', ['false false', 'true true', 'false true', 'true false'], 'Ten sam hashCode, a napisy różne. To kolizja, rzecz zupełnie dozwolona, bo liczb int jest mniej niż możliwych napisów.', M('', 'String a = "Aa";\nString b = "BB";\nSystem.out.println((a.hashCode() == b.hashCode()) + " " + a.equals(b));')),
    33: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'Błąd kompilacji'], 'equals() mówi „równe”, ale każdy obiekt ma inny hashCode z Object. Zbiór szuka więc w innym miejscu i nie pyta equals().', M('import java.util.HashSet;\nimport java.util.Set;\nclass Kod {\n    String v;\n    Kod(String v) { this.v = v; }\n    @Override public boolean equals(Object o) { return o instanceof Kod k && v.equals(k.v); }\n}', 'Kod a = new Kod("X");\nKod b = new Kod("X");\nSet<Kod> zbior = new HashSet<>();\nzbior.add(a);\nSystem.out.println(a.equals(b) + " " + zbior.contains(b));')),
    34: Q('A', 'Jak HashSet szuka elementu wśród miliona?', ['hashCode() wskazuje kubełek, equals() sprawdza w nim', 'equals() z każdym po kolei', 'Sortuje i dzieli na pół', 'Porównuje przez =='], 'Jak w szatni: numer prowadzi do wieszaka, a dopiero tam patrzysz, czy to twoja kurtka.'),
    35: Q('C', 'Co robi Objects.hash(imie, wiek)?', ['Szyfruje dane', 'Porównuje dwie wartości', 'Liczy jedną liczbę z obu wartości', 'Zwraca napis'], 'Radzi sobie też z null. Do haseł się nie nadaje: to szybki skrót dla kolekcji, a nie zabezpieczenie.'),
    36: Q('A', 'Czy Kot i Faktura mogą mieć ten sam hashCode?', ['Tak, to zwykłe liczby', 'Nie, klasa jest w nim zapisana', 'Nie, JVM tego pilnuje', 'Tylko w jednym pakiecie'], 'Integer o wartości 5 ma hashCode 5 i twoja klasa też może zwrócić 5. Pomyłki nie będzie, bo equals() i tak je odróżni.'),
    37: Q('A', 'equals() porównuje imie i nazwisko. Z czego liczyć hashCode()?', ['Z imie i nazwisko', 'Ze wszystkich pól klasy', 'Z samej nazwy klasy', 'Z liczby losowej'], 'Zasada na pamięć: te same pola w obu metodach. Samo imie też spełni kontrakt, tylko częściej będą kolizje.'),
    38: Q('D', 'Student porównuje w equals() tylko id. Ktoś liczy hashCode() z id i name. Co z tego wyniknie?', ['Nic, więcej pól to lepiej', 'Tylko wolniejsze działanie', 'Kod się nie skompiluje', 'Równi studenci mogą zniknąć w HashSet'], 'Ten sam id i inne name: equals() mówi true, a liczby są różne. To złamany kontrakt. W hashCode() mogą być tylko pola z equals().'),
    39: Q('C', 'Klasa ma hashCode(), które zawsze zwraca 1. Czy to łamie kontrakt?', ['Tak, wartości muszą być różne', 'Tak, 1 jest zabronione', 'Nie, ale HashSet zwolni', 'Nie, i wszystko działa jak zwykle'], 'Równe obiekty mają równe liczby, więc wyniki będą dobre. Wszystko trafi jednak do jednego kubełka i zniknie cały zysk z haszowania.'),
    40: Q('B', 'Dlaczego błąd „equals bez hashCode” łatwo przeoczyć?', ['Bo psuje kompilację', 'Bo kod się kompiluje, a a.equals(b) działa', 'Bo dotyczy tylko starych wersji', 'Bo usuwa dane'], 'Kłopot wychodzi dopiero przy HashSet albo HashMap. Kompilator może najwyżej ostrzec, a IDE podkreśla to od razu.'),
    41: Q('B', 'Co daje obiekt.getClass()?', ['Nazwę zmiennej', 'Opis klasy, z której powstał obiekt', 'Kopię obiektu', 'Listę pól jako tekst'], 'To obiekt typu Class. Zapytasz go o nazwę, metody i nadklasę.'),
    42: Q('A', 'Co wypisze:', ['Pies', 'Zwierze', 'Object', 'Błąd kompilacji'], 'getClass() patrzy na obiekt, a nie na typ zmiennej. Obiekt powstał z new Pies().', M('class Zwierze { }\nclass Pies extends Zwierze { }', 'Zwierze z = new Pies();\nSystem.out.println(z.getClass().getSimpleName());')),
    43: Q('C', 'Klasa Kot leży w pakiecie app.model. Co da getClass().getName()?', ['Kot', 'model.Kot', 'app.model.Kot', 'Kot.class'], 'Samo „Kot” daje getSimpleName(). Pełna nazwa przydaje się, gdy w dwóch pakietach są klasy o tej samej nazwie.'),
    44: Q('A', 'Obiekt jest klasy Pies extends Zwierze. Które sprawdzenie da false?', ['o.getClass() == Zwierze.class', 'o instanceof Zwierze', 'o instanceof Pies', 'o instanceof Object'], 'instanceof pyta „czy jest też Zwierzęciem?”, a getClass() „czy jest dokładnie tą klasą?”.'),
    45: Q('D', 'Point porównuje w equals() przez getClass(). Czy Point(1,2) będzie równy obiektowi klasy ColorPoint extends Point o tych samych x i y?', ['Tak, pola są takie same', 'Tak, ale tylko w jedną stronę', 'Poleci wyjątek', 'Nie, w żadną stronę'], 'Klasy są różne, więc odpowiedź zawsze brzmi false. Przy instanceof w obu klasach wynik zależałby od tego, kto pyta.'),
    46: Q('A', 'a i b to dwa różne obiekty klasy Pies. Co da a.getClass() == b.getClass()?', ['true', 'false', 'Zależy od pól', 'Błąd kompilacji'], 'Opis klasy jest w programie jeden i oba obiekty wskazują na niego. Dlatego klasy wolno porównywać przez ==.'),
    47: Q('A', 'Masz różne obiekty i dla każdego typu inne działanie. Co jest zwykle najwygodniejsze?', ['if (o instanceof Pies p) ...', 'Porównywanie getClass().getName() z napisem', 'Porównywanie hashCode()', 'Porównywanie toString()'], 'Od razu dostajesz zmienną p dobrego typu. Napis z nazwą klasy łatwo zepsuć literówką albo zmianą nazwy.'),
    48: Q('A', 'Object o = null; Co zrobi o.getClass()?', ['Rzuci NullPointerException', 'Zwróci null', 'Zwróci Object', 'Kod się nie skompiluje'], 'Nie ma obiektu, więc nie ma kogo zapytać o klasę. instanceof w tej samej sytuacji spokojnie da false.'),
    49: Q('C', 'Co da int.class == Integer.class?', ['true', 'true po opakowaniu', 'false, to dwa różne typy', 'Błąd kompilacji'], 'Zamiana int na Integer dotyczy wartości, a nie opisów typów. Przy refleksji to ważne: metody f(int) nie znajdziesz, pytając o f(Integer).'),
    50: Q('B', 'Metoda ma przyjąć każde zwierzę, także z klas, które dopiero powstaną. Jak sprawdzić typ?', ['getClass() == Zwierze.class', 'instanceof Zwierze', 'getSimpleName().equals("Zwierze")', 'hashCode()'], 'Nowa podklasa pasuje od razu, bez zmian w kodzie. A i C odrzuciłyby nawet Psa.'),
    51: Q('A', 'Skąd zaimportować klasę Objects?', ['java.util', 'java.lang', 'java.object', 'Import nie jest potrzebny'], 'Object jest w java.lang i importu nie wymaga. Objects, z „s” na końcu, to osobna klasa z metodami pomocniczymi.'),
    52: Q('B', 'a może być null. Co jest bezpieczne?', ['a.equals(b)', 'Objects.equals(a, b)', 'a.toString().equals(b)', 'a.hashCode() == b.hashCode()'], 'Dwa razy null to true, jedno null to false. Pozostałe zapisy wołają metodę na „niczym”.'),
    53: Q('C', 'Co zrobi Objects.requireNonNull(imie, "brak imienia"), gdy imie jest null?', ['Zwróci pusty napis', 'Zwróci "brak imienia"', 'Rzuci NullPointerException z tym tekstem', 'Wypisze tekst i pójdzie dalej'], 'Lepiej wybuchnąć w konstruktorze z jasnym komunikatem niż godzinę później w zupełnie innym miejscu.'),
    54: Q('D', 'this.imie = Objects.requireNonNull(imie); Co trafi do pola, gdy imie to "Ala"?', ['true', 'null', 'Pusty napis', '"Ala"'], 'Metoda oddaje to, co dostała. Sprawdzenie i przypisanie mieszczą się więc w jednej linii.'),
    55: Q('B', 'Imię bywa null. Czym różni się Objects.hash(imie) od imie.hashCode()?', ['Niczym', 'Pierwsze zniesie null', 'Drugie zniesie null', 'Pierwsze zwraca napis'], 'Dla null hash liczy się jako 0. Uwaga: dla „Ala” te dwa zapisy dają różne liczby, więc nie mieszaj ich w jednej klasie.'),
    56: Q('C', 'Co wypisze:', ['NullPointerException', '0', '4', '2'], 'Objects.toString(null) daje zwykły czteroliterowy napis „null”. Wyjątku nie ma, ale do okna programu lepiej podać własny tekst jako drugi argument.', M('import java.util.Objects;', 'Object o = null;\nString s = Objects.toString(o);\nSystem.out.println(s.length());')),
    57: Q('C', 'Co powie kompilator na new Objects()?', ['Nic, zadziała', 'Objects jest abstrakcyjna', 'Konstruktor jest prywatny', 'Brakuje importu'], 'Wszystkie metody są static, więc obiekt byłby bezużyteczny. Tak samo zbudowane są Math i Arrays.'),
    58: Q('D', 'Co zwróci Objects.compare(null, null, komparator)?', ['null', 'Wyjątek', '-1', '0'], 'Gdy oba argumenty to to samo, komparator nie jest pytany. Gdy null jest tylko jeden, zapyta go i zwykły komparator rzuci wyjątek.'),
    59: Q('C', 'Która klasa jest zbudowana tak jak Objects: same metody static?', ['String', 'ArrayList', 'Math', 'Object'], 'Wołasz ją przez nazwę: Math.max(1, 2), Objects.equals(a, b). Object to coś zupełnie innego, jego metody woła się na obiekcie.'),
    60: Q('B', 'Pola imie i miasto mogą być null. Jak je porównać w equals()?', ['imie == p.imie', 'Objects.equals(imie, p.imie)', 'imie.equals(p.imie)', 'imie.hashCode() == p.imie.hashCode()'], 'A pyta o ten sam obiekt i czasem przypadkiem zadziała. C rzuci wyjątek przy null, a D pomyli kolizję z równością.'),
    61: Q('A', 'Co tracisz, wybierając getClass() zamiast instanceof w equals()?', ['Obiekt podklasy nigdy nie będzie równy', 'Symetrię', 'Ochronę przed null', 'Możliwość użycia HashSet'], 'Zyskujesz za to symetrię bez zastanawiania się. Kłopot bywa z Hibernate, które podstawia własne podklasy twoich encji.'),
    62: Q('B', 'Point porównuje przez instanceof Point, a ColorPoint extends Point dodatkowo sprawdza kolor. Co się psuje?', ['Kompilacja', 'point.equals(cp) da true, a cp.equals(point) false', 'hashCode() rzuci wyjątek', 'Nic'], 'Złamana symetria. Pomaga getClass(), klasa final albo ColorPoint, który ma Point w polu zamiast po nim dziedziczyć.'),
    63: Q('D', 'Wszystkie pola są final i niezmienne. Co to daje w equals()?', ['Nie trzeba go pisać', 'Działa jak ==', 'Nie trzeba hashCode()', 'Wynik nigdy się nie zmieni'], 'Dwa obiekty równe dziś będą równe jutro. Przy zwykłych polach ktoś mógłby po drodze zmienić jeden z nich.'),
    64: Q('C', 'Co wypisze:', ['true true', 'false false', 'false true', 'true false'], 'Tablica ma equals() z Object, więc pyta o ten sam obiekt. Zawartość porównuje Arrays.equals(), a tablice w tablicy Arrays.deepEquals().', M('import java.util.Arrays;', 'int[] a = { 1, 2 };\nint[] b = { 1, 2 };\nSystem.out.println(a.equals(b) + " " + Arrays.equals(a, b));')),
    65: Q('A', 'Klasa ma pole String[] tagi i porównuje je przez Arrays.equals(). Co dać do hashCode()?', ['Arrays.hashCode(tagi)', 'tagi.hashCode()', 'Objects.hash(id, tagi)', 'tagi.length() + 1'], 'B i C wezmą liczbę samej tablicy, więc dwie jednakowe dadzą różne wyniki. C wygląda niewinnie i jest częstą pomyłką.'),
    66: Q('B', 'Do HashSet<Integer> dodajesz dwa razy liczbę 1000. Dlaczego zostaje jedna?', ['Bo Integer to typ prosty', 'Bo Integer ma equals() i hashCode() liczone z wartości', 'Bo to zawsze ten sam obiekt', 'Bo zbiór porównuje przez =='], 'Klasy z JDK stosują te same zasady, których uczysz się dla swoich. Obiekty są tu dwa, ale równe, więc C i D odpadają.'),
    67: Q('C', 'String a = "kot"; String b = czytajZKlawiatury();. Użytkownik wpisał kot. Co da a == b?', ['Zawsze true', 'Błąd kompilacji', 'Zwykle false', 'Wyjątek'], 'Literały w kodzie są wspólne, więc testy z == przechodzą. Napis z klawiatury to nowy obiekt. Zawsze używaj equals().'),
    68: Q('C', 'Klasa ma pole int[] dane i używa zwykłego super.clone(). Zmieniasz dane[0] w kopii. Co z oryginałem?', ['Bez zmian', 'Pole będzie null', 'Też się zmieni', 'Poleci wyjątek'], 'clone() kopiuje strzałkę, a nie tablicę. To płytka kopia. Dopisz kopia.dane = dane.clone();.'),
    69: Q('D', 'Czym dziś najprościej zastąpić clone()?', ['Przypisaniem b = a', 'Metodą equals()', 'Słowem static', 'Konstruktorem new Punkt(inny)'], 'Taki konstruktor sam decyduje, co skopiować, i nie rzuca CloneNotSupportedException. A nie robi żadnej kopii, tylko drugą strzałkę.'),
    70: Q('A', 'Które pole wymaga w equals() innego porównania niż zwykłe equals()?', ['int[] punkty', 'String imie', 'Integer wiek', 'List<String> tagi'], 'Lista porównuje swoje elementy sama. Tablica tego nie robi, dlatego w klasach z danymi lista jest wygodniejsza.'),
    71: Q('A', 'Co wypisze:', ['2', '1', '0', 'Błąd kompilacji'], 'Student nie ma equals() ani hashCode(), więc zbiór widzi dwa różne obiekty. Zamień class na record i będzie jeden.', M('import java.util.HashSet;\nimport java.util.Set;\nclass Student {\n    int id;\n    Student(int id) { this.id = id; }\n}', 'Set<Student> s = new HashSet<>();\ns.add(new Student(1));\ns.add(new Student(1));\nSystem.out.println(s.size());')),
    72: Q('D', 'Co wypisze:', ['true', 'Błąd kompilacji', '0', 'false'], 'Obiekt leży w miejscu wyliczonym dla nr = 1, a po zmianie zbiór szuka go tam, gdzie prowadzi 2. Element jest w środku, ale nie da się go znaleźć.', M('import java.util.HashSet;\nimport java.util.Set;\nclass Karta {\n    int nr;\n    Karta(int nr) { this.nr = nr; }\n    @Override public boolean equals(Object o) { return o instanceof Karta k && nr == k.nr; }\n    @Override public int hashCode() { return nr; }\n}', 'Karta k = new Karta(1);\nSet<Karta> zbior = new HashSet<>();\nzbior.add(k);\nk.nr = 2;\nSystem.out.println(zbior.contains(k));')),
    73: Q('B', 'Osoba jest kluczem w HashMap. Które pole wolno potem bezpiecznie zmienić?', ['Każde', 'To, którego nie używa equals() ani hashCode()', 'Tylko private', 'Tylko typu int'], 'Mapa pamięta liczbę z chwili dodania. Pole spoza tych metod na nią nie wpływa, więc klucz się nie zgubi.'),
    74: Q('B', 'Jaki typ najlepiej sprawdzi się jako klucz w HashMap?', ['Zwykła klasa z setterami', 'record z polami String i int', 'Tablica int[]', 'StringBuilder'], 'Ma gotowe equals() i hashCode(), a pól nie da się zmienić. Tablica i StringBuilder porównują się jak ==, więc nowym takim samym kluczem nic nie znajdziesz.'),
    75: Q('A', 'Co decyduje w TreeSet, że element już jest?', ['compareTo() zwraca 0', 'equals() zwraca true', 'hashCode() jest równy', '== daje true'], 'TreeSet utrzymuje kolejność i pyta tylko „mniejszy, większy czy tyle samo”. Zamiast compareTo() może użyć podanego komparatora.'),
    76: Q('B', 'Klasa ma equals(), ale nie ma hashCode(). Która metoda i tak zadziała dobrze?', ['hashSet.contains(x)', 'arrayList.contains(x)', 'hashMap.get(x)', 'Żadna'], 'Lista idzie po kolei i każdego pyta przez equals(). hashCode() jej nie interesuje. To dlatego błąd bywa odkrywany tak późno.'),
    77: Q('D', 'Zamieniasz ArrayList na HashSet i nagle contains() daje false. Co sprawdzisz najpierw?', ['Rozmiar pamięci', 'Kolejność dodawania', 'Wersję Javy', 'Czy klasa elementu ma hashCode()'], 'Lista radziła sobie bez niego. Drugi podejrzany to pole zmienione już po dodaniu do zbioru.'),
    78: Q('A', 'compareTo() klasy Osoba porównuje tylko nazwisko. Co się stanie z dwiema Nowak w TreeSet<Osoba>?', ['Zostanie jedna', 'Zostaną obie', 'Poleci wyjątek', 'Zostaną obie, ale bez kolejności'], 'Wynik 0 znaczy dla TreeSet „już taki mam”. Dodaj imię jako drugie kryterium, a najlepiej coś, co jest unikalne.'),
    79: Q('D', 'Co wypisze:', ['1 1', '2 2', '1 2', '2 1'], 'BigDecimal w equals() liczy też zera po przecinku, a w compareTo() tylko wartość. HashSet pyta pierwszej metody, TreeSet drugiej.', M('import java.math.BigDecimal;\nimport java.util.*;', 'List<BigDecimal> ceny = List.of(new BigDecimal("1.0"), new BigDecimal("1.00"));\nSystem.out.println(new HashSet<>(ceny).size() + " " + new TreeSet<>(ceny).size());')),
    80: Q('B', 'Która para pasuje do siebie?', ['TreeMap i hashCode()', 'HashMap i equals() z hashCode()', 'ArrayList i compareTo()', 'HashSet i compareTo()'], 'Hash w nazwie to podpowiedź: potrzebne są obie metody. Drzewa pytają o kolejność, a listy samo equals().'),
    81: Q('B', 'Dwa egzemplarze tej samej książki. Jak opisze je Java?', ['== true, equals() true', '== false, equals() może być true', '== true, equals() false', '== false i equals() zawsze false'], '== pyta „czy to ten sam egzemplarz?”, equals() „czy to taka sama książka?”. Odpowiedź na drugie pytanie piszesz sam.'),
    82: Q('C', 'Co wypisze:', ['false', 'Błąd kompilacji', 'true', '127'], 'Java trzyma gotowe obiekty Integer od -128 do 127 i rozdaje te same. To przypadek, na którym nie wolno polegać.', M('', 'Integer a = 127;\nInteger b = 127;\nSystem.out.println(a == b);')),
    83: Q('C', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], '1000 jest poza zapasem gotowych obiektów (do 127), więc powstają dwa. equals() porównuje wartości i działa zawsze.', M('', 'Integer a = 1000;\nInteger b = 1000;\nSystem.out.println((a == b) + " " + a.equals(b));')),
    84: Q('C', 'Test porównuje dwa Integer przez == dla liczby 5 i przechodzi. Co w tym złego?', ['Nic', 'Liczba jest za mała dla testu', 'Dla 500 ten sam kod zwykle da false', 'Test powinien używać Long'], 'Numery zamówień rosną i po kilku miesiącach program zaczyna „losowo” się mylić. Użyj equals() albo typu int.'),
    85: Q('D', 'Long a = 200L; Long b = 200L; Co zwykle da a == b?', ['true', 'Błąd kompilacji', '200', 'false'], 'Long też ma gotowe obiekty tylko od -128 do 127. Typowa pułapka przy porównywaniu identyfikatorów z bazy.'),
    86: Q('C', 'Dlaczego "kot" == "kot" daje true?', ['== porównuje litery', 'String jest typem prostym', 'Oba literały to jeden wspólny obiekt', 'Kompilator zamienia == na equals()'], 'Java zapisuje jednakowe literały raz, w puli napisów. Może to robić bezpiecznie, bo napis się nie zmienia.'),
    87: Q('D', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'new zawsze robi nowy obiekt, nawet gdy taki napis już jest w puli. W zwykłym kodzie new String("...") nie jest potrzebne.', M('', 'String a = "kot";\nString b = new String("kot");\nSystem.out.println((a == b) + " " + a.equals(b));')),
    88: Q('D', 'Kiedy == przy obiektach jest dobrym wyborem?', ['Przy napisach', 'Przy Integer', 'Przy datach', 'Przy enumach i sprawdzaniu null'], 'Każda wartość enuma istnieje raz, a null to null. W pozostałych przypadkach pytasz o wartość, czyli o equals().'),
    89: Q('A', 'Obiekt wskazuje już tylko WeakReference. Co może się z nim stać?', ['Garbage Collector go usunie, a get() da null', 'Zostanie na zawsze', 'Zmieni się w kopię', 'Program zgłosi błąd'], 'Słaba referencja nie trzyma obiektu przy życiu. Kiedy zniknie, nie wiadomo, więc wynik get() zawsze sprawdzaj.'),
    90: Q('C', 'Który obiekt jest na pewno nowy, a nie wzięty z zapasu?', ['Integer a = 5;', 'String s = "x";', 'new String("x")', 'Boolean b = true;'], 'Słowo new daje gwarancję nowego obiektu. Pozostałe zapisy pozwalają Javie oddać już istniejący.'),
    91: Q('C', 'Dlaczego HashSet potrafi przechować obiekt klasy, o której nic nie wie?', ['Bo czyta jej kod', 'Bo zamienia ją na napis', 'Bo każdy obiekt ma equals() i hashCode()', 'Bo wymaga interfejsu'], 'Wspólny przodek daje wspólny zestaw pytań. Od ciebie zależy, czy odpowiedzi będą sensowne.'),
    92: Q('B', 'Która klasa potrzebuje własnego equals()?', ['Okno programu', 'Kwota z walutą', 'Połączenie z bazą', 'Klasa z samym main'], 'Dwa razy 10 zł to ta sama kwota. Dwa okna albo dwa połączenia są różne, nawet gdy wyglądają tak samo.'),
    93: Q('D', 'Co wypisze:', ['false 2', 'true 2', 'false 1', 'true 1'], 'Record dostaje equals(), hashCode() i toString() z podanych pól. Zbiór rozpoznaje więc powtórkę.', M('import java.util.HashSet;\nimport java.util.Set;\nrecord Punkt(int x, int y) { }', 'Punkt a = new Punkt(1, 2);\nPunkt b = new Punkt(1, 2);\nSet<Punkt> s = new HashSet<>();\ns.add(a);\ns.add(b);\nSystem.out.println(a.equals(b) + " " + s.size());')),
    94: Q('A', 'Record ma pole int[] oceny. Czego nie załatwi za ciebie?', ['Porównania zawartości tablicy', 'Konstruktora', 'toString()', 'Pól final'], 'Porówna tablice jak ==. Zamień pole na List<Integer> albo napisz equals() i hashCode() ręcznie. Dlatego warto wiedzieć, co generator robi w środku.'),
    95: Q('C', 'Która metoda jest głównie dla ludzi, a nie dla kolekcji?', ['equals()', 'hashCode()', 'toString()', 'compareTo()'], 'Dlatego nie buduj logiki na jej tekście: ktoś poprawi format do logów i program się zepsuje.'),
    96: Q('A', 'Encja z bazy ma id nadawane dopiero przy zapisie. Na co uważać przy hashCode() z id?', ['Zapis zmieni id i zgubi obiekt w HashSet', 'id nie może być w equals()', 'hashCode() zapisze się w bazie', 'Nie ma na co uważać'], 'To pułapka zmienionego klucza w praktyce. Najprościej wkładać encje do zbiorów dopiero po zapisie.'),
    97: Q('A', 'W jakiej kolejności sprawdza typowe equals()?', ['this == obj, null i typ, pola', 'pola, typ, null', 'typ, pola, null', 'hashCode, pola, typ'], 'Najpierw rzeczy tanie i chroniące przed wyjątkiem. Pola można czytać dopiero wtedy, gdy wiadomo, że to właściwy typ.'),
    98: Q('B', 'Co wypisze:', ['true', 'false', 'Błąd kompilacji', '0'], 'Kolejność ma znaczenie, bo po każdym polu wynik jest mnożony przez 31. W jednej klasie pola są zawsze w tej samej kolejności, więc to nie przeszkadza.', M('import java.util.Objects;', 'System.out.println(Objects.hash(1, 2) == Objects.hash(2, 1));')),
    99: Q('A', 'Klasa jest tylko paczką danych: imię, wiek, miasto. Co napisać, żeby miała dobre equals()?', ['record Osoba(String imie, int wiek, String miasto) { }', 'class Osoba implements Equals', 'class Osoba extends Objects', 'static class Osoba'], 'Jedna linia zamiast trzydziestu. Zwykłą klasę wybierz, gdy pola mają się zmieniać.'),
    100: Q('A', 'Recenzujesz equals(), które porównuje e-mail bez wielkości liter, i hashCode() z email.hashCode(). Co zgłosisz?', ['Równe e-maile mogą mieć różny hashCode', 'Nic, pole jest to samo', 'E-mail nie może być w equals()', 'Brakuje compareTo()'], 'ALA@x.pl i ala@x.pl są równe, a dają różne liczby. To samo pole nie wystarczy, liczy się też sposób: hashCode() z email.toLowerCase().'),
  },
  grafiki: [
    { plik: 'q-szukanie', pytania: [31, 34, 39, 91], svg: ['przeplyw', { title: 'zbior.contains(x): dwa pytania zamiast miliona',
      alt: 'HashSet liczy hashCode szukanego obiektu, wybiera kubełek i dopiero w nim porównuje elementy przez equals.',
      steps: [{ code: 'x.hashCode()', lines: ['jedna', 'liczba'], tone: 'host' }, { code: 'kubełek', lines: ['wskazany', 'przez liczbę'], tone: 'net' }, { code: 'equals()', lines: ['tylko z tymi,', 'które tu leżą'], tone: 'net' }, { code: 'true / false', lines: ['reszty nikt', 'nie sprawdza'], tone: 'ok' }], note: 'Jak szatnia: numer prowadzi do wieszaka, a kurtkę poznajesz na miejscu.' }] },
    { plik: 'q-kontrakt', pytania: [32, 36, 37, 38, 100], svg: ['warstwy', { title: 'equals() i hashCode(): które pary są dozwolone',
      alt: 'Równe obiekty z równym hashCode są poprawne, różne obiekty z równym hashCode to dozwolona kolizja, a równe obiekty z różnym hashCode łamią kontrakt.',
      rows: [{ name: 'równe', desc: 'ten sam hashCode', tag: 'dobrze', tone: 'ok' }, { name: 'różne', desc: 'różny hashCode', tag: 'dobrze', tone: 'ok' }, { name: 'różne', desc: 'ten sam hashCode, np. "Aa" i "BB"', tag: 'kolizja, wolno', tone: 'host' }, { name: 'równe', desc: 'różny hashCode', tag: 'błąd', tone: 'no' }], note: 'Tylko ostatni wiersz psuje HashSet i HashMap.' }] },
    { plik: 'q-przeciazenie', pytania: [29, 30], svg: ['warstwy', { title: 'Dwie metody equals() w jednej klasie',
      alt: 'Metoda equals z parametrem Object pochodzi z klasy Object i woła ją HashSet. Metoda equals z parametrem Id jest osobna i zbiór jej nie używa.',
      rows: [{ name: 'equals(Object)', desc: 'z klasy Object, działa jak ==', tag: 'woła ją HashSet', tone: 'no' }, { name: 'equals(Id)', desc: 'twoja, porównuje nr', tag: 'pomijana', tone: 'host' }], note: 'Z @Override przy tej drugiej kompilator od razu zgłosi błąd.' }] },
    { plik: 'q-typ', pytania: [44, 45, 50, 61], svg: ['warstwy', { title: 'Obiekt klasy Pies extends Zwierze: dwa sposoby pytania o typ',
      alt: 'instanceof Zwierze i instanceof Pies dają dla psa true, natomiast porównanie getClass z Zwierze.class daje false.',
      rows: [{ name: 'instanceof Zwierze', desc: 'czy jest też zwierzęciem?', tag: 'true', tone: 'ok' }, { name: 'instanceof Pies', desc: 'czy jest psem?', tag: 'true', tone: 'ok' }, { name: 'getClass() == Pies', desc: 'czy to dokładnie Pies?', tag: 'true', tone: 'ok' }, { name: 'getClass() == Zwierze', desc: 'czy to dokładnie Zwierze?', tag: 'false', tone: 'no' }], note: 'instanceof wpuszcza podklasy, getClass() ich nie wpuszcza.' }] },
    { plik: 'q-symetria', pytania: [23, 62], svg: ['warstwy', { title: 'instanceof w obu klasach: odpowiedź zależy od pytającego',
      alt: 'Zwykły punkt uznaje kolorowy za równy, bo nie patrzy na kolor, a kolorowy punkt odrzuca zwykły, bo ten nie ma koloru.',
      rows: [{ name: 'point.equals(cp)', desc: 'jest punktem, x i y pasują', tag: 'true', tone: 'ok' }, { name: 'cp.equals(point)', desc: 'nie jest ColorPoint', tag: 'false', tone: 'no' }], note: 'Dwie różne odpowiedzi na to samo pytanie to złamana symetria.' }] },
    { plik: 'q-integer', pytania: [82, 83, 84, 85], svg: ['pamiec', { title: 'Integer: małe liczby są wspólne, duże osobne',
      alt: 'Dwie zmienne z wartością 127 wskazują jeden gotowy obiekt, a dwie zmienne z wartością 1000 wskazują dwa różne obiekty.',
      vars: [{ name: '127 (a)', to: 0, row: 0 }, { name: '127 (b)', to: 0, row: 1 }, { name: '1000 (c)', to: 1, row: 2 }, { name: '1000 (d)', to: 2, row: 3 }], objects: [{ name: 'Integer z zapasu', lines: ['127'], row: 0.5, tone: 'ok' }, { name: 'Integer', lines: ['1000'], row: 2, tone: 'net' }, { name: 'Integer', lines: ['1000'], row: 3, tone: 'net' }], note: 'a == b to true, c == d to false. equals() daje true w obu parach.' }] },
    { plik: 'q-napisy', pytania: [67, 86, 87, 90], svg: ['pamiec', { title: 'Literał z puli i napis zrobiony przez new',
      alt: 'Dwa literały kot wskazują jeden obiekt w puli napisów, a new String tworzy osobny obiekt o tej samej treści.',
      vars: [{ name: '"kot"', to: 0, row: 0 }, { name: '"kot"', to: 0, row: 1 }, { name: 'new String', to: 1, row: 2 }], objects: [{ name: 'pula napisów', lines: ['"kot"'], row: 0.5, tone: 'ok' }, { name: 'String poza pulą', lines: ['"kot"'], row: 2, tone: 'net' }], note: 'Litery są te same, obiekty dwa. Dlatego napisy porównuj przez equals().' }] },
    { plik: 'q-zgubiony', pytania: [72, 73, 77, 96], svg: ['przeplyw', { title: 'k.nr = 2 po dodaniu: obiekt jest, ale nie do znalezienia',
      alt: 'Karta trafiła do kubełka dla numeru 1, potem jej numer zmieniono na 2, więc contains szuka w kubełku 2 i zwraca false.',
      steps: [{ code: 'add(k)', lines: ['nr = 1, więc', 'kubełek 1'], tone: 'net' }, { code: 'k.nr = 2', lines: ['zbiór o tym', 'nie wie'], tone: 'host' }, { code: 'contains(k)', lines: ['szuka', 'w kubełku 2'], tone: 'no' }, { code: 'false', lines: ['k nadal leży', 'w kubełku 1'], tone: 'no' }], note: 'Klucze i elementy zbiorów powinny być niezmienne.' }] },
    { plik: 'q-kolekcje', pytania: [75, 76, 78, 79, 80], svg: ['warstwy', { title: 'Kogo pyta kolekcja, gdy szuka elementu',
      alt: 'ArrayList używa equals, HashSet i HashMap używają hashCode i equals, a TreeSet i TreeMap używają compareTo lub komparatora.',
      rows: [{ name: 'ArrayList', desc: 'po kolei każdego', tag: 'equals()', tone: 'host' }, { name: 'HashSet, HashMap', desc: 'hashCode() wskazuje kubełek, potem equals()', tag: 'obie metody', tone: 'net' }, { name: 'TreeSet, TreeMap', desc: 'mniejszy, większy czy tyle samo', tag: 'compareTo()', tone: 'vio' }], note: 'Jedna klasa może więc zachować się inaczej w różnych kolekcjach.' }] },
    { plik: 'q-tablica', pytania: [64, 65, 70, 94], svg: ['warstwy', { title: 'Dwie tablice {1, 2}: które porównanie zagląda do środka',
      alt: 'Operator == i metoda equals tablicy porównują tylko referencje, a Arrays.equals i equals listy porównują elementy.',
      rows: [{ name: 'a == b', desc: 'czy to ta sama tablica?', tag: 'false', tone: 'no' }, { name: 'a.equals(b)', desc: 'to samo pytanie, metoda z Object', tag: 'false', tone: 'no' }, { name: 'Arrays.equals(a, b)', desc: 'element po elemencie', tag: 'true', tone: 'ok' }, { name: 'lista.equals(lista2)', desc: 'lista porównuje elementy sama', tag: 'true', tone: 'ok' }], note: 'Tak samo działa para tablica.hashCode() i Arrays.hashCode(tablica).' }] },
  ],
};
