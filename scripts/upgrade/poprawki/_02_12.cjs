// 02/12 Klasy wewnetrzne
const M = (klasy, main) => (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'Czym są klasy wewnętrzne — i czym się różnią', tekst: 'Klasa wewnętrzna to klasa zdefiniowana wewnątrz innej klasy (zewnętrznej). Java ma cztery rodzaje:\n\n- **niestatyczna klasa wewnętrzna**: powiązana z konkretnym obiektem klasy zewnętrznej, widzi jego pola, nawet `private`,\n- **statyczna klasa zagnieżdżona**: niezależna od żadnego obiektu,\n- **klasa lokalna**: zapisana wewnątrz metody,\n- **klasa anonimowa**: bez nazwy, użyta raz, w miejscu definicji.\n\nTo nie jest tylko kwestia porządku w plikach. Żeby utworzyć obiekt niestatycznej klasy wewnętrznej, musisz mieć obiekt klasy zewnętrznej, a nowy obiekt go zapamiętuje, jeśli z niego korzysta.' },
    { naglowek: 'Pokój w domu kontra wolnostojący garaż', tekst: 'Niestatyczna klasa wewnętrzna jest jak pokój w domu: nie może istnieć bez konkretnego, już zbudowanego domu, i ma dostęp do wszystkiego w środku, łącznie z zamkniętymi szafkami (polami prywatnymi).\n\nStatyczna klasa zagnieżdżona jest jak garaż na tej samej działce. Należy do posesji, ale stoi osobno i można go zbudować bez wchodzenia do domu. Sam z siebie nie wie, co jest w domu. Jeśli jednak ktoś poda mu konkretny dom (obiekt), wolno mu zajrzeć także do zamkniętych szafek, bo to nadal ta sama posesja.' },
    { naglowek: 'Cztery rodzaje klas wewnętrznych — kiedy potrzebna instancja Outer', kod: `inner class (niestatyczna) : outer.new Inner(...)         - dostęp do wszystkiego w Outer
static nested class       : new Outer.StaticNested(...)   - brak dostępu do pól obiektu Outer
local class               : class X {} wewnątrz metody    - widoczna tylko w tej metodzie
anonymous class           : new Interfejs() { ... }       - bez nazwy, użyta raz, w miejscu definicji`, grafika: { plik: 'cztery-rodzaje', svg: ['warstwy', {
      title: 'Cztery rodzaje: gdzie je zapisujesz',
      alt: 'Klasa wewnętrzna i statyczna zagnieżdżona leżą w klasie, lokalna w metodzie, a anonimowa w wyrażeniu. Tylko niestatyczna wymaga obiektu klasy zewnętrznej przy tworzeniu.',
      rows: [{ name: 'wewnętrzna', desc: 'w klasie, wymaga obiektu Outer', tag: 'outer.new I()', tone: 'host' }, { name: 'static', desc: 'w klasie, samodzielna', tag: 'new Outer.N()', tone: 'ok' }, { name: 'lokalna', desc: 'w metodzie, widać ją do końca bloku', tag: 'new L()', tone: 'net' }, { name: 'anonimowa', desc: 'w wyrażeniu, bez nazwy', tag: 'new I() { }', tone: 'vio' }],
      note: 'Nie wiesz, co wybrać? Zacznij od static.' }] } },
    { naglowek: 'Niestatyczna klasa wewnętrzna z dostępem do Outer', kod: `class Outer {
    private String outerData;
    Outer(String outerData) { this.outerData = outerData; }

    class Inner {
        void accessOuter() {
            System.out.println("Outer (z Inner): " + outerData); // dostęp do PRIVATE pola Outer
        }
    }
}

Outer outer = new Outer("dane zewnętrzne");
Outer.Inner inner = outer.new Inner(); // składnia: obiekt.new Inner()
inner.accessOuter();` },
    { naglowek: 'Co dzieje się przy outer.new Inner()', grafika: { plik: 'ukryta-referencja', svg: ['pamiec', {
      title: 'Każdy Inner pamięta swój Outer',
      alt: 'Dwa obiekty Inner wskazują każdy na inny obiekt Outer, z którego powstały.',
      vars: [{ name: 'innerA', to: 0, row: 0 }, { name: 'innerB', to: 1, row: 1 }], objects: [{ name: 'Inner', lines: ['Outer.this'], col: 0, row: 0, tone: 'net', to: 2 }, { name: 'Inner', lines: ['Outer.this'], col: 0, row: 1, tone: 'net', to: 3 }, { name: 'Outer', lines: ['outerData = "A"'], col: 1, row: 0, tone: 'ok' }, { name: 'Outer', lines: ['outerData = "B"'], col: 1, row: 1, tone: 'ok' }],
      note: 'Strzałki po prawej dopisuje kompilator, w kodzie ich nie widać.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: 'Klasy anonimowe (i ich krótszy następca, lambda) służą do implementacji `Comparator`, `Runnable` czy reakcji na zdarzenia. Statyczne klasy zagnieżdżone to Builder oraz węzły w kolekcjach, np. `HashMap.Node` w bibliotece standardowej. `Map.Entry` też jest zagnieżdżony, ale to interfejs: interfejsy, enumy i rekordy w klasie są `static` same z siebie. Niestatyczne klasy wewnętrzne są rzadsze, bywają np. iteratorem ściśle powiązanym z kolekcją, po której chodzi (tak ma `ArrayList`).' },
    { naglowek: 'Pułapka: niestatyczna klasa wewnętrzna a wycieki pamięci', tekst: 'Obiekt niestatycznej klasy wewnętrznej, który korzysta z Outer, trzyma do niego ukrytą referencję. Jeśli żyje długo (np. leży w statycznej liście), garbage collector nie może usunąć także całego obiektu Outer, choć nikt inny go już nie potrzebuje.\n\nNowsze wersje kompilatora (od JDK 18) pomijają tę referencję, gdy klasa wewnętrzna w ogóle nie używa Outer. Nie warto jednak na tym polegać: wystarczy dopisać jedną linię, która odczyta pole Outer, i referencja wraca. Słowo `static` mówi wprost, że powiązania nie ma, i kompilator tego pilnuje.' },
    { naglowek: 'Długo żyjący obiekt Inner blokuje Outer przed GC', tekst: 'CacheEntry korzysta z jednego krótkiego pola `nazwa`, ale trzyma przy życiu cały obiekt Outer razem z 10 MB danych.', kod: `class Outer {
    String nazwa = "raport";
    byte[] duzeDane = new byte[10_000_000]; // dużo pamięci

    class CacheEntry { // NIESTATYCZNA i używa Outer, więc trzyma ukrytą referencję
        String klucz;
        CacheEntry(String klucz) { this.klucz = klucz; }
        String opis() { return nazwa + "/" + klucz; }
    }
}

static List<Outer.CacheEntry> cache = new ArrayList<>();
cache.add(new Outer().new CacheEntry("A")); // cały Outer (10 MB) NIE MOŻE być zwolniony!` },
    { naglowek: 'Naprawa: static nested class, jeśli nie potrzebujesz dostępu do Outer', tekst: 'Statyczna klasa zagnieżdżona nie ma ukrytej referencji. To, czego naprawdę potrzebuje, dostaje w konstruktorze, a Outer może zostać zwolniony niezależnie.', kod: `class Outer {
    String nazwa = "raport";
    byte[] duzeDane = new byte[10_000_000];

    static class CacheEntry { // STATYCZNA - brak ukrytej referencji do Outer
        String opis;
        CacheEntry(String nazwa, String klucz) { this.opis = nazwa + "/" + klucz; }
    }
}

static List<Outer.CacheEntry> cache = new ArrayList<>();
Outer outer = new Outer();
cache.add(new Outer.CacheEntry(outer.nazwa, "A")); // zapamiętany tylko krótki napis` },
    { naglowek: 'Podsumowanie', tekst: 'Cztery rodzaje klas wewnętrznych: niestatyczna (potrzebuje obiektu Outer, ma dostęp do wszystkiego), statyczna zagnieżdżona (niezależna, najczęściej używana, np. Builder), lokalna (wewnątrz metody), anonimowa (bez nazwy, jednorazowa). Niestatyczna klasa wewnętrzna, która korzysta z Outer, trzyma do niego ukrytą referencję i może blokować garbage collector. Gdy nie potrzebujesz pól obiektu zewnętrznego, wybierz klasę statyczną.' },
  ],
  zamiany: [],
  zadania: {
    1: { solution: `class Outer {
    static class Inner {
        void greet() { System.out.println("Cześć od Inner"); }
    }
}

public static void main(String[] args) {
    Outer.Inner inner = new Outer.Inner(); // bez new Outer()
    inner.greet();
}` },
    2: { hint: 'Turbo widzi prywatne pole horsepower bezpośrednio. Kod spoza klasy Engine już nie, więc do wypisania dodaj getter.', solution: `class Engine {
    private int horsepower = 200;
    int getHorsepower() { return horsepower; }

    class Turbo {
        void boost() { horsepower += 50; } // prywatne pole silnika, z którego powstało to turbo
    }
}

public static void main(String[] args) {
    Engine engine = new Engine();
    Engine.Turbo turbo = engine.new Turbo();
    turbo.boost();
    System.out.println(engine.getHorsepower()); // 250
}` },
    3: { solution: `interface Greeter { String greet(String name); }

public static void main(String[] args) {
    Greeter g = new Greeter() {
        @Override public String greet(String name) { return "Dzień dobry, " + name + "!"; }
    };
    System.out.println(g.greet("Panie Kowalski"));
}` },
    4: { solution: `public static void main(String[] args) {
    class Counter { // istnieje tylko w metodzie main
        private int count = 0;
        void increment() { count++; }
        int getCount() { return count; }
    }

    Counter c = new Counter();
    for (int i = 0; i < 5; i++) c.increment();
    System.out.println(c.getCount()); // 5
}` },
    5: { solution: `class BankVault {
    private String secretCode = "X1Y2Z3";

    class Auditor {
        void audit() { System.out.println("Kod: " + secretCode); }
    }
}

public static void main(String[] args) {
    BankVault vault = new BankVault();
    BankVault.Auditor auditor = vault.new Auditor();
    auditor.audit();
}` },
    6: { solution: `class Pizza {
    private final String size, crust;
    private Pizza(Builder b) { size = b.size; crust = b.crust; }
    @Override public String toString() { return "Pizza{" + size + ", " + crust + "}"; }

    static class Builder {
        private String size = "średnia", crust = "cienkie";
        Builder size(String s) { size = s; return this; }
        Builder crust(String c) { crust = c; return this; }
        Pizza build() { return new Pizza(this); } // Builder jest w środku, więc widzi prywatny konstruktor
    }
}

public static void main(String[] args) {
    System.out.println(new Pizza.Builder().size("duża").crust("grube").build()); // Pizza{duża, grube}
    System.out.println(new Pizza.Builder().build());                              // Pizza{średnia, cienkie}
}` },
    7: { solution: `public static void main(String[] args) {
    Runnable[] tasks = {
        new Runnable() { @Override public void run() { System.out.println("Parzę kawę"); } },
        new Runnable() { @Override public void run() { System.out.println("Piszę kod"); } },
        new Runnable() { @Override public void run() { System.out.println("Uruchamiam testy"); } }
    };
    for (Runnable r : tasks) r.run();
}` },
    8: { solution: `static String processText(String input, int times) {
    class Repeater {
        String repeat() {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < times; i++) sb.append(input); // parametry metody, nikt ich nie zmienia
            return sb.toString();
        }
    }
    return new Repeater().repeat();
}

public static void main(String[] args) {
    System.out.println(processText("ab", 3)); // ababab
}` },
    9: { solution: `class OrderSystem {
    static class Order {
        final int id; final String item; final double price;
        Order(int id, String item, double price) { this.id = id; this.item = item; this.price = price; }
    }

    private Order[] orders = new Order[2];
    private int count = 0;

    void addOrder(Order o) {
        if (count == orders.length) orders = java.util.Arrays.copyOf(orders, count * 2); // tablica rośnie, gdy brakuje miejsca
        orders[count++] = o;
    }
    double totalRevenue() {
        double sum = 0;
        for (int i = 0; i < count; i++) sum += orders[i].price;
        return sum;
    }
}

public static void main(String[] args) {
    OrderSystem sys = new OrderSystem();
    sys.addOrder(new OrderSystem.Order(1, "Kubek", 10.0));
    sys.addOrder(new OrderSystem.Order(2, "Książka", 20.0));
    sys.addOrder(new OrderSystem.Order(3, "Lampka", 15.0));
    sys.addOrder(new OrderSystem.Order(4, "Długopis", 5.0));
    System.out.println(sys.totalRevenue()); // 50.0
}` },
    10: { hint: 'compare(a, b) zwraca liczbę ujemną, gdy a ma stać przed b. Przy kolejności malejącej zamień argumenty: Double.compare(b.gpa, a.gpa).', solution: `import java.util.Comparator;

class Student {
    final String name; final double gpa;
    Student(String name, double gpa) { this.name = name; this.gpa = gpa; }
}

public static void main(String[] args) {
    Student[] students = { new Student("Ala", 4.5), new Student("Bob", 3.8), new Student("Cela", 5.0) };

    Comparator<Student> byGpaDesc = new Comparator<>() {
        @Override public int compare(Student a, Student b) { return Double.compare(b.gpa, a.gpa); }
    };

    for (int i = 0; i < students.length - 1; i++)
        for (int j = 0; j < students.length - 1 - i; j++)
            if (byGpaDesc.compare(students[j], students[j + 1]) > 0) {
                Student tmp = students[j]; students[j] = students[j + 1]; students[j + 1] = tmp;
            }
    for (Student s : students) System.out.println(s.name + ": " + s.gpa); // Cela, Ala, Bob
}` },
    11: { solution: `class Person {
    private final String name, email, phone;
    private final int age;
    private final boolean active;
    private Person(Builder b) { name = b.name; email = b.email; phone = b.phone; age = b.age; active = b.active; }
    @Override public String toString() { return name + ", " + email + ", wiek " + age + ", tel. " + phone + ", aktywny: " + active; }

    static class Builder {
        private String name, email, phone = "brak";
        private int age;
        private boolean active = true;
        Builder name(String n) { name = n; return this; }
        Builder email(String e) { email = e; return this; }
        Builder age(int a) { age = a; return this; }
        Builder phone(String p) { phone = p; return this; }
        Builder active(boolean a) { active = a; return this; }

        private void validate() {
            if (name == null || email == null) throw new IllegalStateException("name i email są wymagane");
        }
        Person build() { validate(); return new Person(this); }
    }
}

public static void main(String[] args) {
    System.out.println(new Person.Builder().name("Jan").email("jan@x.pl").age(30).build());
    try {
        new Person.Builder().age(20).build();
    } catch (IllegalStateException e) {
        System.out.println("Błąd: " + e.getMessage());
    }
}` },
    12: { solution: `class NumberList {
    private final int[] numbers = { 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 };

    class Iterator {
        private int index = 0; // każdy iterator ma własną pozycję
        boolean hasNext() { return index < numbers.length; }
        int next() {
            if (!hasNext()) throw new java.util.NoSuchElementException();
            return numbers[index++];
        }
    }
}

public static void main(String[] args) {
    NumberList list = new NumberList();
    NumberList.Iterator it = list.new Iterator();
    while (it.hasNext()) System.out.print(it.next() + " ");
    System.out.println();
    System.out.println("Drugi iterator zaczyna od początku: " + list.new Iterator().next()); // 1
}` },
    13: { solution: `interface SortStrategy { void sort(int[] arr); }

class Sorter {
    int[] execute(SortStrategy s, int[] arr) {
        int[] copy = arr.clone(); // oryginał zostaje, więc każda strategia dostaje te same dane
        s.sort(copy);
        return copy;
    }
}

public static void main(String[] args) {
    SortStrategy bubble = new SortStrategy() {
        @Override public void sort(int[] a) {
            for (int i = 0; i < a.length - 1; i++)
                for (int j = 0; j < a.length - 1 - i; j++)
                    if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
        }
    };
    SortStrategy selection = new SortStrategy() {
        @Override public void sort(int[] a) {
            for (int i = 0; i < a.length - 1; i++) {
                int min = i;
                for (int j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;
                int t = a[i]; a[i] = a[min]; a[min] = t;
            }
        }
    };
    SortStrategy insertion = new SortStrategy() {
        @Override public void sort(int[] a) {
            for (int i = 1; i < a.length; i++) {
                int value = a[i], j = i - 1;
                while (j >= 0 && a[j] > value) { a[j + 1] = a[j]; j--; }
                a[j + 1] = value;
            }
        }
    };

    Sorter sorter = new Sorter();
    int[] data = { 5, 2, 8, 1, 9 };
    for (SortStrategy s : new SortStrategy[]{ bubble, selection, insertion })
        System.out.println(java.util.Arrays.toString(sorter.execute(s, data))); // 3 razy [1, 2, 5, 8, 9]
}` },
    14: { solution: `class Planet {
    enum Atmosphere { NONE, THIN, THICK } // enum w klasie jest static sam z siebie

    final String name; final double distanceAU; final Atmosphere atmosphere;
    Planet(String name, double distanceAU, Atmosphere atmosphere) {
        this.name = name; this.distanceAU = distanceAU; this.atmosphere = atmosphere;
    }
}

public static void main(String[] args) {
    Planet[] planets = {
        new Planet("Merkury", 0.39, Planet.Atmosphere.NONE),
        new Planet("Wenus", 0.72, Planet.Atmosphere.THICK),
        new Planet("Mars", 1.52, Planet.Atmosphere.THIN)
    };
    for (Planet p : planets) System.out.println(p.name + " (" + p.distanceAU + " AU): " + p.atmosphere);
}` },
    15: { solution: `interface Observer { void update(String event); }

class EventSource {
    private Observer[] observers = new Observer[0];
    void addObserver(Observer o) {
        observers = java.util.Arrays.copyOf(observers, observers.length + 1);
        observers[observers.length - 1] = o;
    }
    void emit(String event) { for (Observer o : observers) o.update(event); }
}

public static void main(String[] args) {
    EventSource source = new EventSource();
    source.addObserver(new Observer() { @Override public void update(String e) { System.out.println("Ekran: " + e); } });
    source.addObserver(new Observer() { @Override public void update(String e) { System.out.println("Dziennik: " + e); } });
    source.addObserver(new Observer() {
        private int count = 0; // klasa anonimowa może pamiętać własne dane
        @Override public void update(String e) { System.out.println("Licznik: " + ++count); }
    });
    source.emit("start");
    source.emit("stop");
}` },
    16: { solution: `class Outer {
    private String secret = "sekret Outer";
    String name() { return "Outer"; }

    class Middle {
        private String secret = "sekret Middle";
        String name() { return "Middle"; }

        class Inner {
            String name() { return "Inner"; }
            void showAll() {
                System.out.println(Outer.this.name() + " " + Middle.this.name() + " " + name());
                System.out.println(Outer.this.secret + ", " + secret); // samo secret to najbliższe, czyli z Middle
            }
        }
    }
}

public static void main(String[] args) {
    Outer o = new Outer();
    Outer.Middle m = o.new Middle();
    Outer.Middle.Inner in = m.new Inner();
    in.showAll();
}` },
    17: { solution: `class LinkedList {
    private static class Node {
        int value; Node next;
        Node(int value) { this.value = value; }
    }
    private Node head;
    private int size = 0;

    void add(int v) {
        Node n = new Node(v);
        size++;
        if (head == null) { head = n; return; }
        Node cur = head;
        while (cur.next != null) cur = cur.next;
        cur.next = n;
    }
    boolean remove(int v) {
        if (head == null) return false;
        if (head.value == v) { head = head.next; size--; return true; }
        for (Node cur = head; cur.next != null; cur = cur.next)
            if (cur.next.value == v) { cur.next = cur.next.next; size--; return true; }
        return false;
    }
    boolean contains(int v) {
        for (Node cur = head; cur != null; cur = cur.next) if (cur.value == v) return true;
        return false;
    }
    int size() { return size; }
    int[] toArray() {
        int[] out = new int[size];
        int i = 0;
        for (Node cur = head; cur != null; cur = cur.next) out[i++] = cur.value;
        return out;
    }
}

public static void main(String[] args) {
    LinkedList list = new LinkedList();
    for (int i = 1; i <= 5; i++) list.add(i);
    list.remove(3);
    System.out.println(java.util.Arrays.toString(list.toArray())); // [1, 2, 4, 5]
    System.out.println("Rozmiar: " + list.size() + ", zawiera 3? " + list.contains(3)); // 4, false
}` },
    18: { solution: `@FunctionalInterface
interface EventHandler { void handle(String event); }

static void registerHandlers(EventHandler[] handlers, String[] events) {
    if (handlers.length != events.length) throw new IllegalArgumentException("Różna liczba handlerów i zdarzeń");
    for (int i = 0; i < handlers.length; i++) handlers[i].handle(events[i]);
}

public static void main(String[] args) {
    EventHandler[] handlers = {
        new EventHandler() { @Override public void handle(String e) { System.out.println("Witamy: " + e); } },
        new EventHandler() { @Override public void handle(String e) { System.out.println("Licznik kliknięć: " + e); } },
        new EventHandler() { @Override public void handle(String e) { System.out.println("Do widzenia: " + e); } }
    };
    registerHandlers(handlers, new String[]{ "login", "click", "logout" });
    // Interfejs ma jedną metodę, więc pierwszy wpis można skrócić do: e -> System.out.println("Witamy: " + e)
}` },
    19: { solution: `static int[] generateFibonacci(int count) {
    class FibGenerator {
        private int a = 0, b = 1;
        int next() {
            int result = a, sum = a + b;
            a = b;
            b = sum;
            return result;
        }
    }
    FibGenerator gen = new FibGenerator();
    int[] result = new int[count];
    for (int i = 0; i < count; i++) result[i] = gen.next();
    return result;
}

public static void main(String[] args) {
    System.out.println(java.util.Arrays.toString(generateFibonacci(10))); // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
}` },
    20: { solution: `import java.util.ArrayList;
import java.util.List;

class BinaryTree {
    private static class TreeNode {
        final int value; TreeNode left, right;
        TreeNode(int value) { this.value = value; }
    }
    private TreeNode root;

    void insert(int v) { root = insertRec(root, v); }
    private TreeNode insertRec(TreeNode node, int v) {
        if (node == null) return new TreeNode(v);
        if (v < node.value) node.left = insertRec(node.left, v);
        else if (v > node.value) node.right = insertRec(node.right, v); // powtórki pomijamy
        return node;
    }
    boolean contains(int v) {
        TreeNode node = root;
        while (node != null && node.value != v) node = v < node.value ? node.left : node.right;
        return node != null;
    }
    int[] inOrder() {
        List<Integer> list = new ArrayList<>();
        inOrderRec(root, list);
        return list.stream().mapToInt(i -> i).toArray();
    }
    private void inOrderRec(TreeNode node, List<Integer> list) {
        if (node == null) return;
        inOrderRec(node.left, list);   // najpierw mniejsze
        list.add(node.value);          // potem sam węzeł
        inOrderRec(node.right, list);  // na końcu większe
    }
}

public static void main(String[] args) {
    BinaryTree tree = new BinaryTree();
    for (int v : new int[]{ 5, 3, 7, 1, 4 }) tree.insert(v);
    System.out.println(java.util.Arrays.toString(tree.inOrder())); // [1, 3, 4, 5, 7]
    System.out.println(tree.contains(4) + " " + tree.contains(6)); // true false
}` },
    21: { solution: `interface Counter { void increment(); void decrement(); int get(); }

static Counter makeCounter(int start) {
    int[] count = { start }; // strzałka się nie zmienia, zawartość tak
    return new Counter() {
        @Override public void increment() { count[0]++; }
        @Override public void decrement() { count[0]--; }
        @Override public int get() { return count[0]; }
    };
    // Czytelniej: dać klasie anonimowej własne pole, private int count = start;
}

public static void main(String[] args) {
    Counter c1 = makeCounter(0), c2 = makeCounter(100);
    c1.increment(); c1.increment();
    c2.decrement();
    System.out.println("c1: " + c1.get() + ", c2: " + c2.get()); // c1: 2, c2: 99
}` },
    22: { prompt: 'Zaimplementuj własny, uproszczony Optional przez klasy zagnieżdżone: abstrakcyjna klasa Maybe<T> z private static nested class: Just<T>(value) i Nothing<T>. Metody statyczne: Maybe.of(T value), Maybe.empty(). Metody instancyjne: boolean isPresent(), T get(), Maybe<R> map(Transformer<T,R>).', solution: `interface Transformer<T, R> { R transform(T value); }

abstract class Maybe<T> {
    private Maybe() { } // warianty tylko z wnętrza tej klasy
    static <T> Maybe<T> of(T value) { return value == null ? new Nothing<>() : new Just<>(value); }
    static <T> Maybe<T> empty() { return new Nothing<>(); }

    abstract boolean isPresent();
    abstract T get();
    abstract <R> Maybe<R> map(Transformer<T, R> t);

    private static class Just<T> extends Maybe<T> {
        private final T value;
        Just(T value) { this.value = value; }
        @Override boolean isPresent() { return true; }
        @Override T get() { return value; }
        @Override <R> Maybe<R> map(Transformer<T, R> t) { return Maybe.of(t.transform(value)); }
    }
    private static class Nothing<T> extends Maybe<T> {
        @Override boolean isPresent() { return false; }
        @Override T get() { throw new java.util.NoSuchElementException("Brak wartości"); }
        @Override <R> Maybe<R> map(Transformer<T, R> t) { return Maybe.empty(); } // nic nie ma, więc nic nie liczymy
    }
}

public static void main(String[] args) {
    Maybe<Integer> doubled = Maybe.of(5).map(v -> v * 2);
    System.out.println(doubled.isPresent() + " " + doubled.get()); // true 10
    Maybe<Integer> nothing = Maybe.<Integer>empty().map(v -> v * 2);
    System.out.println(nothing.isPresent()); // false, a mnożenie się nie wykonało
}` },
    23: { prompt: 'Stwórz klasę Service z metodą execute(String task), która wypisuje, że liczy, i zwraca wynik. Wewnętrzna klasa CachedProxy przechowuje wyniki w Map<String, String>. CachedProxy.execute: jeśli wynik już jest, wypisuje „cache hit”, a jeśli nie, wywołuje Service.execute i zapamiętuje. Przetestuj z powtarzającymi się zadaniami.', solution: `import java.util.HashMap;
import java.util.Map;

class Service {
    String execute(String task) {
        System.out.println("Liczę: " + task);
        return "wynik-" + task;
    }

    class CachedProxy {
        private final Map<String, String> cache = new HashMap<>();
        String execute(String task) {
            String known = cache.get(task);
            if (known != null) { System.out.println("Cache hit: " + task); return known; }
            String result = Service.this.execute(task); // samo execute(task) wołałoby w kółko tę metodę
            cache.put(task, result);
            return result;
        }
    }
}

public static void main(String[] args) {
    Service.CachedProxy proxy = new Service().new CachedProxy();
    for (String task : new String[]{ "A", "B", "A" }) System.out.println(proxy.execute(task));
}` },
    24: { prompt: 'Stwórz klasę abstrakcyjną DataStructure z protected abstract static nested class Comparator. Klasy SortedList i MaxHeap rozszerzają DataStructure, a każda ma swoją statyczną nested klasę Impl extends Comparator. SortedList zwraca elementy od najmniejszego, MaxHeap od największego. Porównaj użycie obu struktur danych.', solution: `import java.util.ArrayList;
import java.util.List;

abstract class DataStructure {
    protected abstract static class Comparator { abstract int compare(int a, int b); }
    protected final List<Integer> items = new ArrayList<>();
    abstract void add(int v);
    abstract int takeFirst();
}
class SortedList extends DataStructure {
    static class Impl extends Comparator { int compare(int a, int b) { return Integer.compare(a, b); } }
    private final Comparator order = new Impl();
    void add(int v) { // wstawiamy od razu we właściwe miejsce
        int i = 0;
        while (i < items.size() && order.compare(items.get(i), v) <= 0) i++;
        items.add(i, v);
    }
    int takeFirst() { return items.remove(0); }
}
class MaxHeap extends DataStructure {
    static class Impl extends Comparator { int compare(int a, int b) { return Integer.compare(b, a); } }
    private final Comparator order = new Impl();
    private void swap(int i, int j) { int t = items.get(i); items.set(i, items.get(j)); items.set(j, t); }
    void add(int v) { // element wędruje w górę, dopóki jest większy od rodzica
        items.add(v);
        for (int i = items.size() - 1; i > 0 && order.compare(items.get(i), items.get((i - 1) / 2)) < 0; i = (i - 1) / 2) swap(i, (i - 1) / 2);
    }
    int takeFirst() { // na szczyt trafia ostatni i opada na swoje miejsce
        int top = items.get(0), last = items.remove(items.size() - 1);
        if (items.isEmpty()) return top;
        items.set(0, last);
        for (int i = 0; ; ) {
            int best = i;
            for (int child = 2 * i + 1; child <= 2 * i + 2 && child < items.size(); child++)
                if (order.compare(items.get(child), items.get(best)) < 0) best = child;
            if (best == i) return top;
            swap(i, best);
            i = best;
        }
    }
}

public static void main(String[] args) {
    for (DataStructure d : new DataStructure[]{ new SortedList(), new MaxHeap() }) {
        for (int v : new int[]{ 5, 1, 9, 3 }) d.add(v);
        System.out.print(d.getClass().getSimpleName() + ":");
        for (int i = 0; i < 4; i++) System.out.print(" " + d.takeFirst());
        System.out.println();
    }
    // SortedList: 1 3 5 9, MaxHeap: 9 5 3 1
}` },
    25: { solution: `interface LightState {
    void enter();
    void exit();
    LightState next();
}

class TrafficLight {
    private static class RedState implements LightState {
        public void enter() { System.out.println("Czerwone: stój"); }
        public void exit() { System.out.println("  gaśnie czerwone"); }
        public LightState next() { return new GreenState(); }
    }
    private static class GreenState implements LightState {
        public void enter() { System.out.println("Zielone: jedź"); }
        public void exit() { System.out.println("  gaśnie zielone"); }
        public LightState next() { return new YellowState(); }
    }
    private static class YellowState implements LightState {
        public void enter() { System.out.println("Żółte: zwolnij"); }
        public void exit() { System.out.println("  gaśnie żółte"); }
        public LightState next() { return new RedState(); }
    }

    private LightState current = new RedState();
    TrafficLight() { current.enter(); }
    void cycle() {
        current.exit();
        current = current.next();
        current.enter();
    }
}

public static void main(String[] args) {
    TrafficLight light = new TrafficLight();
    for (int i = 0; i < 6; i++) light.cycle(); // dwa pełne obiegi, kończymy na czerwonym
}` },
    26: { prompt: 'Stwórz klasę Range(int from, int to, int step) implementującą Iterable<Integer>. Wewnętrzna klasa RangeIterator implements Iterator<Integer> z hasNext() i next(). Koniec zakresu (to) nie należy do wyniku. Przetestuj w pętli for-each oraz ręcznie, przez hasNext() i next().', hint: 'RangeIterator (inner class) widzi from, to i step obiektu Range, a sam pamięta tylko bieżącą liczbę. for-each działa z każdą klasą, która implementuje Iterable.', solution: `import java.util.Iterator;
import java.util.NoSuchElementException;

class Range implements Iterable<Integer> {
    private final int from, to, step;
    Range(int from, int to, int step) {
        if (step <= 0) throw new IllegalArgumentException("Krok musi być dodatni");
        this.from = from; this.to = to; this.step = step;
    }

    private class RangeIterator implements Iterator<Integer> {
        private int current = from;
        @Override public boolean hasNext() { return current < to; }
        @Override public Integer next() {
            if (!hasNext()) throw new NoSuchElementException();
            int value = current;
            current += step;
            return value;
        }
    }
    @Override public Iterator<Integer> iterator() { return new RangeIterator(); }
}

public static void main(String[] args) {
    Range range = new Range(0, 20, 3);
    for (int n : range) System.out.print(n + " "); // 0 3 6 9 12 15 18
    System.out.println();
    Iterator<Integer> it = range.iterator(); // to samo, co for-each robi po cichu
    while (it.hasNext()) System.out.print(it.next() + " ");
    System.out.println();
}` },
    27: { prompt: 'System poleceń z klasami wewnętrznymi: klasa TextEditor z private StringBuilder content. Abstrakcyjna klasa wewnętrzna Command z execute() i undo(). Klasy wewnętrzne: InsertCommand (dopisuje tekst), DeleteCommand (usuwa ostatnie n znaków), ReplaceCommand (podmienia wszystkie wystąpienia). CommandHistory przechowuje historię, a undoLast() cofa ostatnią komendę.', hint: 'Każda komenda musi zapamiętać tyle, by umieć się cofnąć: dopisany tekst, usunięte znaki albo całą treść sprzed zmiany.', solution: `import java.util.ArrayDeque;
import java.util.Deque;

class TextEditor {
    private final StringBuilder content = new StringBuilder();
    private final CommandHistory history = new CommandHistory();

    abstract class Command { abstract void execute(); abstract void undo(); }

    class InsertCommand extends Command {
        private final String text;
        InsertCommand(String text) { this.text = text; }
        void execute() { content.append(text); }
        void undo() { content.setLength(content.length() - text.length()); }
    }
    class DeleteCommand extends Command {
        private final int count;
        private String removed;
        DeleteCommand(int count) { this.count = count; }
        void execute() {
            int from = Math.max(0, content.length() - count);
            removed = content.substring(from);
            content.setLength(from);
        }
        void undo() { content.append(removed); }
    }
    class ReplaceCommand extends Command {
        private final String what, with;
        private String before;
        ReplaceCommand(String what, String with) { this.what = what; this.with = with; }
        void execute() { before = content.toString(); content.setLength(0); content.append(before.replace(what, with)); }
        void undo() { content.setLength(0); content.append(before); }
    }
    static class CommandHistory { // nie potrzebuje edytora, więc static
        private final Deque<Command> done = new ArrayDeque<>();
        void run(Command c) { c.execute(); done.push(c); }
        void undoLast() { if (!done.isEmpty()) done.pop().undo(); }
    }

    void insert(String text) { history.run(new InsertCommand(text)); }
    void delete(int count) { history.run(new DeleteCommand(count)); }
    void replace(String what, String with) { history.run(new ReplaceCommand(what, with)); }
    void undoLast() { history.undoLast(); }
    @Override public String toString() { return "[" + content + "]"; }
}

public static void main(String[] args) {
    TextEditor editor = new TextEditor();
    editor.insert("Ala ma kota");
    editor.replace("kota", "psa");
    editor.delete(3);
    System.out.println(editor); // [Ala ma ]
    editor.undoLast(); System.out.println(editor); // [Ala ma psa]
    editor.undoLast(); System.out.println(editor); // [Ala ma kota]
    editor.undoLast(); System.out.println(editor); // []
    editor.undoLast(); // pusta historia: nic się nie dzieje
}` },
    28: { prompt: 'Klasa Graph z private static nested class Edge(to, weight) i Vertex(name, lista krawędzi, najlepsza znana odległość). Graph przechowuje wierzchołki w mapie według nazwy. Metody: addVertex(String), addEdge(String from, String to, int weight). Metoda shortestPath(String from, String to) – uproszczony Dijkstra. Brak drogi zgłoś jako -1.', hint: 'Powtarzaj: wybierz nieodwiedzony wierzchołek o najmniejszej odległości, oznacz go i sprawdź, czy przez niego nie jest bliżej do sąsiadów.', solution: `import java.util.*;

class Graph {
    private static class Edge {
        final Vertex to; final int weight;
        Edge(Vertex to, int weight) { this.to = to; this.weight = weight; }
    }
    private static class Vertex {
        final String name; final List<Edge> edges = new ArrayList<>();
        int distance; boolean visited;
        Vertex(String name) { this.name = name; }
    }
    private final Map<String, Vertex> vertices = new LinkedHashMap<>();

    void addVertex(String name) { vertices.putIfAbsent(name, new Vertex(name)); }
    void addEdge(String from, String to, int weight) {
        if (weight < 0) throw new IllegalArgumentException("Dijkstra wymaga wag nieujemnych");
        find(from).edges.add(new Edge(find(to), weight));
    }
    private Vertex find(String name) {
        Vertex v = vertices.get(name);
        if (v == null) throw new NoSuchElementException("Nie ma wierzchołka " + name);
        return v;
    }
    int shortestPath(String from, String to) {
        Vertex target = find(to);
        for (Vertex v : vertices.values()) { v.distance = Integer.MAX_VALUE; v.visited = false; }
        find(from).distance = 0;
        while (true) {
            Vertex best = null;
            for (Vertex v : vertices.values())
                if (!v.visited && v.distance != Integer.MAX_VALUE && (best == null || v.distance < best.distance)) best = v;
            if (best == null) return -1;                   // dalej nie da się dojść
            if (best == target) return best.distance;
            best.visited = true;
            for (Edge e : best.edges) e.to.distance = Math.min(e.to.distance, best.distance + e.weight);
        }
    }
}

public static void main(String[] args) {
    Graph g = new Graph();
    for (String v : new String[]{ "A", "B", "C", "D" }) g.addVertex(v);
    g.addEdge("A", "B", 4);
    g.addEdge("B", "C", 3);
    g.addEdge("A", "C", 10);
    System.out.println(g.shortestPath("A", "C")); // 7: przez B taniej niż wprost
    System.out.println(g.shortestPath("A", "D")); // -1
}` },
    29: { solution: `interface Function { int apply(int n); }

class Memoize {
    static class Cache {
        private int[] keys = new int[4], values = new int[4];
        private int size = 0;
        Integer get(int key) {
            for (int i = 0; i < size; i++) if (keys[i] == key) return values[i];
            return null;
        }
        void put(int key, int value) {
            if (size == keys.length) {
                keys = java.util.Arrays.copyOf(keys, size * 2);
                values = java.util.Arrays.copyOf(values, size * 2);
            }
            keys[size] = key;
            values[size++] = value;
        }
    }

    static Function memoize(Function fn) {
        Cache cache = new Cache(); // osobna pamięć dla każdej opakowanej funkcji
        return new Function() {
            @Override public int apply(int n) {
                Integer known = cache.get(n);
                if (known != null) return known;
                int result = fn.apply(n);
                cache.put(n, result);
                return result;
            }
        };
    }
}

public static void main(String[] args) {
    int[] calls = { 0 }; // licznik udaje „wolną” pracę
    Function slowSquare = new Function() {
        @Override public int apply(int n) { calls[0]++; return n * n; }
    };
    Function fast = Memoize.memoize(slowSquare);
    for (int round = 0; round < 3; round++)
        for (int n = 1; n <= 10; n++) fast.apply(n);
    System.out.println(fast.apply(5) + ", policzono naprawdę: " + calls[0]); // 25, policzono naprawdę: 10
}` },
    30: { prompt: 'Zbuduj mały język (DSL) do tworzenia HTML przez klasy zagnieżdżone: klasa Html ze static nested Head, Body, Div, P i Span, które dziedziczą po wspólnej abstrakcyjnej Element. Każda ma metody content(String) i build() → String, a build() sam domyka znacznik. Zbuduj stronę: new Html().head("Tytuł").body().div().p("Paragraf 1").p("Paragraf 2").build(), a osobno Span.', hint: 'Element pamięta nazwę znacznika i zawartość. Html trzyma Head, Body i bieżący Div, a w build() składa je od środka na zewnątrz.', solution: `class Html {
    abstract static class Element {
        private final String tag;
        private final StringBuilder inner = new StringBuilder();
        Element(String tag) { this.tag = tag; }
        Element content(String html) { inner.append(html); return this; }
        String build() { return "<" + tag + ">" + inner + "</" + tag + ">"; } // zamknięcia nie da się zapomnieć
    }
    static class Head extends Element { Head() { super("head"); } }
    static class Body extends Element { Body() { super("body"); } }
    static class Div extends Element { Div() { super("div"); } }
    static class P extends Element { P() { super("p"); } }
    static class Span extends Element { Span() { super("span"); } }

    private final Head head = new Head();
    private Body body;
    private Div div;

    Html head(String title) { head.content("<title>" + title + "</title>"); return this; }
    Html body() { body = new Body(); return this; }
    Html div() { closeDiv(); div = new Div(); return this; }
    Html p(String text) { (div != null ? div : body).content(new P().content(text).build()); return this; }
    private void closeDiv() { if (div != null) { body.content(div.build()); div = null; } }
    String build() {
        if (body == null) body();
        closeDiv();
        return "<html>" + head.build() + body.build() + "</html>";
    }
}

public static void main(String[] args) {
    System.out.println(new Html().head("Tytuł").body().div().p("Paragraf 1").p("Paragraf 2").build());
    // <html><head><title>Tytuł</title></head><body><div><p>Paragraf 1</p><p>Paragraf 2</p></div></body></html>
    System.out.println(new Html.Span().content("ważne").build()); // <span>ważne</span>
    // Tekst od użytkownika trzeba by najpierw zabezpieczyć (np. < zamienić na &lt;), inaczej wstrzyknie własny HTML.
}` },
  },
  quiz: {
    1: Q('D', 'Ile rodzajów klas zapisywanych wewnątrz innych ma Java?', ['Jeden', 'Dwa', 'Trzy', 'Cztery'], 'Wewnętrzna, statyczna zagnieżdżona, lokalna i anonimowa. Ściśle biorąc, dokumentacja Javy nazywa „wewnętrznymi” tylko te bez static.'),
    2: Q('D', 'Który rodzaj klasy pracuje na polach konkretnego obiektu klasy zewnętrznej?', ['Statyczna zagnieżdżona', 'Każda klasa z pakietu', 'Enum w klasie', 'Niestatyczna wewnętrzna'], 'Tworzysz ją przez outer.new Inner() i od tej chwili jest związana właśnie z tym outer.'),
    3: Q('A', 'Której klasy użyjesz bez tworzenia obiektu Outer?', ['Statycznej zagnieżdżonej', 'Niestatycznej wewnętrznej', 'Żadnej', 'Każdej'], 'Zapis new Outer.Nested() wygląda, jakby Outer był potrzebny, ale to tylko część nazwy.'),
    4: Q('C', 'Gdzie zapisuje się klasę lokalną?', ['W osobnym pliku', 'W klasie, obok pól', 'W środku metody', 'W pakiecie java.lang'], 'Może leżeć też w konstruktorze albo w bloku if. Znika z widoku na klamrze, która zamyka ten blok.'),
    5: Q('D', 'Po czym poznać klasę anonimową?', ['Po słowie anonymous', 'Po braku metod', 'Po słowie private', 'Po new Typ() { ... } z klamrami'], 'Klamry za nawiasem zmieniają wszystko: to już nie samo tworzenie obiektu, ale też definicja nowej klasy.'),
    6: Q('B', 'Jakim rodzajem klasy jest zwykle Builder?', ['Anonimową', 'Statyczną zagnieżdżoną', 'Lokalną', 'Niestatyczną wewnętrzną'], 'Builder działa, zanim powstanie gotowy obiekt. Nie ma więc jeszcze z czym być związany.'),
    7: Q('B', 'Co dziś zwykle zastępuje klasę anonimową z jedną metodą?', ['Enum', 'Lambda', 'Record', 'Pakiet'], 'Pięć linii zmienia się w () -> System.out.println("Hej"). Warunek: interfejs z jedną metodą bez treści.'),
    8: Q('B', 'Co wypisze:', ['1 1', '1 2', '0 0', 'Błąd kompilacji'], 'Klasa anonimowa może mieć pole i pamięta je między wywołaniami. Lambda tego nie potrafi.', M('interface Numerek {\n    int nastepny();\n}', 'Numerek n = new Numerek() {\n    int ostatni = 0;\n    public int nastepny() { return ++ostatni; }\n};\nSystem.out.println(n.nastepny() + " " + n.nastepny());')),
    9: Q('D', 'Klasa Licznik jest zapisana w metodzie a(). Czy metoda b() może napisać new Licznik()?', ['Tak', 'Tak, po imporcie', 'Tak, jeśli b() jest static', 'Nie'], 'Nazwa działa tylko w a(), jak zmienna lokalna. Kompilator powie: cannot find symbol.'),
    10: Q('C', 'Do czego ma dostęp klasa wewnętrzna w swojej klasie zewnętrznej?', ['Tylko do pól public', 'Tylko do metod', 'Do wszystkiego, także private', 'Do niczego bez getterów'], 'Działa to też w drugą stronę: Outer widzi prywatne pola Inner. Musi mieć tylko jego obiekt.'),
    11: Q('C', 'Masz obiekt outer. Jak zrobić z niego Inner (bez static)?', ['new Outer.Inner()', 'outer.Inner()', 'outer.new Inner()', 'Inner.new(outer)'], 'Dziwny zapis, ale ma sens: obiekt przed kropką mówi, z kim nowy Inner będzie związany. A pasuje do klasy static.'),
    12: Q('A', 'Czego potrzebujesz, żeby utworzyć niestatyczny Inner?', ['Obiektu Outer', 'Słowa static', 'Interfejsu', 'Osobnego pliku'], 'Nie masz go pod ręką? Zadziała też new Outer().new Inner(). Wewnątrz zwykłej metody Outer wystarczy new Inner().'),
    13: Q('D', 'Co wypisze:', ['Błąd kompilacji', 'null', '0', '1234'], 'Kontroler leży w klasie Sejf, więc jej pola private są dla niego zwykłymi polami.', M('class Sejf {\n    private String kod = "1234";\n    class Kontroler {\n        String czytaj() { return kod; }\n    }\n}', 'Sejf s = new Sejf();\nSejf.Kontroler k = s.new Kontroler();\nSystem.out.println(k.czytaj());')),
    14: Q('C', 'Inner nie jest static. Co zrobi new Outer.Inner() w innej klasie?', ['Utworzy też Outer', 'Zwróci null', 'Nie skompiluje się', 'Rzuci wyjątek'], 'Komunikat jest długi, ale mówi wprost: an enclosing instance that contains Outer.Inner is required. Java nie zgaduje, do którego Outer ma podłączyć obiekt.'),
    15: Q('D', 'Która para pasuje do niestatycznej klasy wewnętrznej?', ['Pizza i jej Builder', 'Lista i jej węzeł', 'Mapa i para klucz-wartość', 'Lista i chodzący po niej iterator'], 'Iterator bez przerwy czyta dane swojej listy. Pozostałe przykłady obywają się bez obiektu zewnętrznego, więc są static.'),
    16: Q('B', 'Co wypisze:', ['dom dom', 'pokój dom', 'pokój pokój', 'dom pokój'], 'Samo nazwa to najbliższe pole, czyli z Pokoj. Do pola domu prowadzi Dom.this.', M('class Dom {\n    String nazwa = "dom";\n    class Pokoj {\n        String nazwa = "pokój";\n        String opis() { return nazwa + " " + Dom.this.nazwa; }\n    }\n}', 'Dom d = new Dom();\nSystem.out.println(d.new Pokoj().opis());')),
    17: Q('C', 'Czy niestatyczna klasa wewnętrzna może mieć pole static int licznik?', ['Nie, nigdy', 'Tylko jako private', 'Tak, od Javy 16', 'Tak, od zawsze'], 'Wcześniej wolno było tylko stałe static final. W starych książkach i pytaniach z rozmów kwalifikacyjnych nadal spotkasz odpowiedź „nie”.'),
    18: Q('A', 'Skąd Inner wie, czyje pola ma czytać?', ['Pamięta swój obiekt Outer', 'Szuka ostatnio utworzonego', 'Pola są kopiowane do Inner', 'Czyta je przez refleksję'], 'Kompilator dopisuje ukryte pole ze strzałką do Outer. Nowsze wersje pomijają je, gdy Inner z Outer wcale nie korzysta.'),
    19: Q('B', 'Co wypisze:', ['10 10', '15 0', '15 15', '5 5'], 'Turbo powstało z silnika a, więc zmienia tylko jego. Silnik b o niczym nie wie.', M('class Silnik {\n    private int moc = 0;\n    int getMoc() { return moc; }\n    class Turbo {\n        void wlacz() { moc += 15; }\n    }\n}', 'Silnik a = new Silnik();\nSilnik b = new Silnik();\nSilnik.Turbo t = a.new Turbo();\nt.wlacz();\nSystem.out.println(a.getMoc() + " " + b.getMoc());')),
    20: Q('A', 'Metoda main (static) leży w klasie Outer i pisze new Inner(). Inner nie jest static. Skąd błąd?', ['W main nie ma żadnego this', 'Inner jest prywatna', 'main nie może tworzyć obiektów', 'Brakuje importu'], 'To częsta pierwsza przygoda z tym tematem. Zwykle wystarczy dopisać static przy klasie Inner.'),
    21: Q('B', 'Klasa Nested jest static i pisze imie, gdzie imie to zwykłe pole Outer. Co się stanie?', ['Przeczyta pole ostatniego obiektu', 'Kod się nie skompiluje', 'Dostanie null', 'Zadziała, jeśli pole jest public'], 'Pytanie brzmi: imię którego obiektu? Podaj go: outer.imie zadziała, nawet gdy pole jest private.'),
    22: Q('D', 'Nested jest static. Jak utworzyć obiekt w innej klasie?', ['outer.new Nested()', 'Nested.new()', 'new Outer().Nested()', 'new Outer.Nested()'], 'A kończy się błędem: qualified new of static class. Klasa static nie chce obiektu Outer, nawet w prezencie.'),
    23: Q('A', 'Czym w działaniu różni się statyczna klasa zagnieżdżona od zwykłej?', ['Nazwą i dostępem do private w Outer', 'Jest szybsza', 'Ma tylko metody static', 'Nie można tworzyć jej obiektów'], 'Słowo static mówi tu „bez powiązania z obiektem Outer”. Obiektów możesz zrobić, ile chcesz.'),
    24: Q('D', 'W którym zapisie widać statyczną klasę zagnieżdżoną?', ['new ArrayList<>()', 'dom.new Pokoj()', 'Math.max(1, 2)', 'new Pizza.Builder()'], 'Kropka w nazwie typu i zwykłe new z przodu. W B przed new stoi obiekt, więc klasa nie jest static.'),
    25: Q('B', 'Dlaczego metoda name() w Builderze kończy się return this;?', ['Żeby zakończyć budowanie', 'Żeby dało się dopisać kolejne .age(30)', 'Żeby zwrócić gotowy obiekt', 'Bo wymaga tego kompilator'], 'Następna kropka działa na tym, co oddała poprzednia metoda. Bez this każde ustawienie trzeba by pisać w osobnej linii.'),
    26: Q('C', 'Dlaczego Node w liście powinien być static?', ['Bo jest tylko jeden', 'Bo nie zmienia wartości', 'Bo nie korzysta z obiektu listy', 'Bo inaczej nie miałby pola next'], 'Przy milionie węzłów każda zbędna strzałka do listy to dodatkowa pamięć. static gwarantuje, że jej nie będzie.'),
    27: Q('D', 'Czy statyczna klasa zagnieżdżona może mieć zwykłe pola, bez static?', ['Nie, wszystkie muszą być static', 'Tylko final', 'Tylko jedno', 'Tak, jak każda klasa'], 'static przy klasie nie spływa na jej zawartość. Każdy Builder ma własne imię i wiek.'),
    28: Q('B', 'Nested jest static i dostaje w metodzie parametr Outer o. Czy przeczyta o.haslo, jeśli pole jest private?', ['Nie, jest static', 'Tak, bo leży w tej samej klasie', 'Tylko przez getter', 'Tylko w konstruktorze'], 'Brak własnego obiektu to jedno, a prawo dostępu to drugie. Gdy ktoś poda obiekt, private nie przeszkadza.'),
    29: Q('D', 'Wpis w pamięci podręcznej jest klasą wewnętrzną i czyta nazwę z obiektu z 10 MB danych. Czym to grozi?', ['Błędem kompilacji', 'Zmianą danych', 'Niczym', 'Zajętą pamięcią'], 'Wpis pamięta cały obiekt, nie samą nazwę. Zrób klasę static i podaj jej nazwę w konstruktorze.'),
    30: Q('A', 'HashMap trzyma pary klucz-wartość. Czym jest w niej klasa Node?', ['Statyczną klasą zagnieżdżoną', 'Klasą lokalną', 'Klasą anonimową', 'Osobnym plikiem w java.util'], 'Para nie musi znać swojej mapy, a poza mapą nikomu nie jest potrzebna. Stąd i static, i schowanie w środku.'),
    31: Q('D', 'Których zmiennych metody może użyć zapisana w niej klasa lokalna?', ['Wszystkich', 'Tylko static', 'Tylko parametrów', 'Tych, które nie zmieniają wartości'], 'Ta sama zasada co w lambdach: final albo effectively final. Pola klasy zewnętrznej można zmieniać do woli.'),
    32: Q('B', 'Która zmienna jest effectively final?', ['int a = 1; a++;', 'int b = 1; i nic więcej', 'int c; c = 1; c = 2;', 'for (int i = 0; ...; i++)'], 'Jedno przypisanie i koniec. Słowa final pisać nie trzeba, kompilator sam to sprawdzi.'),
    33: Q('C', 'Metoda się skończyła, a obiekt klasy lokalnej nadal używa jej zmiennej x. Skąd bierze wartość?', ['Metoda czeka na niego', 'x staje się polem Outer', 'Ma własną kopię', 'Dostaje 0'], 'Kopia powstaje razem z obiektem. Gdyby x mogło się potem zmienić, obie wartości by się rozjechały, dlatego Java tego zabrania.'),
    34: Q('B', 'Klasa lokalna czyta zmienną n, a pod nią ktoś dopisał n++. Co się stanie?', ['Klasa zobaczy nową wartość', 'Kod się nie skompiluje', 'Klasa zobaczy starą wartość', 'n++ zostanie pominięte'], 'Komunikat: local variables referenced from an inner class must be final or effectively final. Szukaj miejsca, w którym zmienna dostaje drugą wartość.'),
    35: Q('B', 'Co można dopisać przed klasą lokalną?', ['private', 'final', 'public', 'static'], 'Dostęp nie ma sensu, bo poza metodą i tak nikt jej nie widzi. Dozwolone są tylko final i abstract.'),
    36: Q('B', 'W metodzie najpierw jest new Pomocnik(), a niżej class Pomocnik { }. Co się stanie?', ['Zadziała', 'Kod się nie skompiluje', 'Zwróci null', 'Zadziała tylko w main'], 'Klasa lokalna działa jak zmienna lokalna: najpierw zapis, potem użycie. Przy klasach w klasie kolejność jest dowolna.'),
    37: Q('D', 'Metoda ma parametr int ile, którego nie zmienia. Czy klasa lokalna może go użyć?', ['Nie, to nie zmienna lokalna', 'Tylko po dopisaniu final', 'Tylko jeśli jest typu String', 'Tak'], 'Parametr traktuje się tu jak zmienną lokalną. Wystarczy jednak ile--, żeby przestało się kompilować.'),
    38: Q('D', 'Co wypisze:', ['2 2', '1 1', 'Błąd kompilacji', '2 1'], 'Klasa lokalna ma nazwę, więc można zrobić z niej kilka obiektów. Każdy ma własne pole.', M('', 'class Licznik {\n    int n = 0;\n    void plus() { n++; }\n}\nLicznik a = new Licznik();\nLicznik b = new Licznik();\na.plus();\na.plus();\nb.plus();\nSystem.out.println(a.n + " " + b.n);')),
    39: Q('C', 'Metoda ma zwrócić obiekt klasy lokalnej. Jaki typ wpisać jako zwracany?', ['Nazwę klasy lokalnej', 'void', 'Interfejs, który ta klasa implementuje', 'class'], 'Nazwa z wnętrza metody nie jest znana w jej nagłówku. Klasa lokalna może implementować interfejsy i dziedziczyć jak każda inna.'),
    40: Q('B', 'Potrzebujesz w jednej metodzie dwóch obiektów tej samej małej klasy. Co wybrać?', ['Klasę anonimową', 'Klasę lokalną albo record w metodzie', 'Dwie lambdy', 'Osobny pakiet'], 'Klasę anonimową trzeba by zapisać dwa razy, bo nie ma nazwy. record w metodzie działa od Javy 16 i często jest najkrótszy.'),
    41: Q('D', 'Interfejs Powitanie ma jedną metodę. Który zapis tworzy klasę anonimową?', ['new Powitanie()', 'class Powitanie { }', 'Powitanie.new() { }', 'new Powitanie() { public void hej() { } };'], 'Sam interfejs nie ma treści, więc A się nie skompiluje. Klamry dopisują brakujące metody. Pamiętaj o średniku na końcu.'),
    42: Q('B', 'Co wypisze:', ['Dzień dobry', 'Hej', 'Dzień dobry Hej', 'Błąd kompilacji'], 'Klasa anonimowa może też dziedziczyć po zwykłej klasie i coś w niej zmienić. Nie uda się to tylko z klasą final.', M('class Powitanie {\n    String tekst() { return "Dzień dobry"; }\n}', 'Powitanie p = new Powitanie() {\n    @Override String tekst() { return "Hej"; }\n};\nSystem.out.println(p.tekst());')),
    43: Q('B', 'Ile interfejsów może implementować klasa anonimowa?', ['Żadnego', 'Jeden', 'Dwa', 'Dowolnie wiele'], 'Po new jest miejsce na jedną nazwę: interfejsu albo klasy. Potrzebujesz dwóch? Napisz klasę lokalną z implements A, B.'),
    44: Q('C', 'Dlaczego klasa anonimowa nie ma własnego konstruktora?', ['Bo zawsze jest static', 'Bo nie ma pól', 'Bo klasa nie ma nazwy', 'Bo działa tylko raz'], 'Konstruktor nazywa się tak jak klasa. Gdy trzeba coś przygotować na starcie, użyj pola z wartością albo bloku { }. Argumenty w nawiasie trafiają do konstruktora nadklasy.'),
    45: Q('D', 'Kiedy lambda nie wystarczy i trzeba klasy anonimowej?', ['Gdy metoda ma parametr', 'Gdy metoda zwraca wynik', 'Gdy kod ma dwie linie', 'Gdy interfejs ma dwie metody do napisania'], 'Lambda to treść jednej metody. Klasa anonimowa przydaje się też wtedy, gdy potrzebne jest własne pole albo dziedziczenie po klasie abstrakcyjnej.'),
    46: Q('C', 'Klasa anonimowa chce zwiększyć zmienną lokalną: suma++. Co się stanie?', ['Zadziała', 'Zwiększy tylko kopię', 'Kod się nie skompiluje', 'Poleci wyjątek'], 'Czytać wolno, zmieniać nie. Najprościej dać klasie anonimowej własne pole suma i odczytać je metodą.'),
    47: Q('A', 'Co wypisze:', ['5 1', '1 1', '5 5', 'Błąd kompilacji'], 'Klasa anonimowa ma własny zakres nazw, więc jej n przysłania zewnętrzne. W lambdzie druga zmienna n byłaby błędem.', M('interface Pokaz {\n    int daj();\n}', 'int n = 1;\nPokaz p = new Pokaz() {\n    int n = 5;\n    public int daj() { return n; }\n};\nSystem.out.println(p.daj() + " " + n);')),
    48: Q('A', 'W starym kodzie często zobaczysz new Comparator<Osoba>() { ... }. Do czego służy?', ['Podaje sposób porównywania przy sortowaniu', 'Tworzy listę osób', 'Uruchamia wątek', 'Porównuje przez =='], 'Przed Javą 8 tylko tak dało się przekazać kawałek kodu. Dziś napiszesz Comparator.comparing(o -> o.wiek).'),
    49: Q('C', 'Co wypisze:', ['AAA', 'Błąd kompilacji', 'ABC', 'CBA'], 'To trzy różne klasy, ale każda jest Runnable, więc mieszczą się w jednej tablicy.', M('', 'Runnable[] r = {\n    new Runnable() { public void run() { System.out.print("A"); } },\n    new Runnable() { public void run() { System.out.print("B"); } },\n    new Runnable() { public void run() { System.out.print("C"); } }\n};\nfor (Runnable x : r) x.run();')),
    50: Q('B', 'Po kompilacji widzisz plik Sklep$1.class. Co to jest?', ['Kopia zapasowa', 'Klasa anonimowa z klasy Sklep', 'Uszkodzony plik', 'Druga wersja klasy Sklep'], 'Bez nazwy dostaje numer. Klasa Builder w Sklep dałaby Sklep$Builder.class. Nie usuwaj ich, bo program przestanie działać.'),
    51: Q('C', 'Co ułatwia Builder?', ['Dziedziczenie', 'Zapis do pliku', 'Tworzenie obiektu z wieloma ustawieniami', 'Porównywanie obiektów'], 'new Osoba("Jan", null, null, 30, true) nic nie mówi. .name("Jan").age(30) czyta się samo.'),
    52: Q('D', 'Dlaczego Person z Builderem ma prywatny konstruktor?', ['Bo Builder nie widzi publicznego', 'Bo pól jest za dużo', 'Bo jest szybszy', 'Żeby każdy obiekt przeszedł przez build()'], 'W build() są sprawdzenia. Publiczny konstruktor byłby boczną furtką. Builder leży w środku, więc prywatny mu nie przeszkadza.'),
    53: Q('A', 'Co zwraca build() w Person.Builder?', ['Gotowy obiekt Person', 'this', 'Kolejnego Buildera', 'Nic'], 'To ostatnie ogniwo łańcucha. Zapomnisz o nim, a w zmiennej Person nie zmieści się Builder i kod się nie skompiluje.'),
    54: Q('B', 'Gdzie sprawdzić, czy podano imię i e-mail?', ['W toString()', 'Na początku build()', 'W metodzie name()', 'W klasie Main'], 'Dopiero w build() wiadomo, że nikt już nic nie dopisze. Metoda name() sprawdzi najwyżej samo imię, i to tylko wtedy, gdy ktoś ją wywoła.'),
    55: Q('D', 'Brakuje wymaganego pola. Co powinno zrobić build()?', ['Zwrócić null', 'Wypisać ostrzeżenie i iść dalej', 'Wpisać pusty tekst', 'Rzucić wyjątek z nazwą pola'], 'Błąd wychodzi od razu tam, gdzie powstał. null wróciłby później jako NullPointerException w innym pliku.'),
    56: Q('C', 'Co wypisze:', ['null 30', 'Jan 0', 'Jan 30', 'Błąd kompilacji'], 'Kolejność metod nie ma znaczenia, bo każda wpisuje swoje pole. Konstruktor pilnuje kolejności, Builder nie musi.', M('class Osoba {\n    private final String imie;\n    private final int wiek;\n    private Osoba(Builder b) { imie = b.imie; wiek = b.wiek; }\n    static class Builder {\n        private String imie;\n        private int wiek;\n        Builder imie(String i) { imie = i; return this; }\n        Builder wiek(int w) { wiek = w; return this; }\n        Osoba build() { return new Osoba(this); }\n    }\n    public String toString() { return imie + " " + wiek; }\n}', 'System.out.println(new Osoba.Builder().wiek(30).imie("Jan").build());')),
    57: Q('A', 'new Rezerwacja(2, 3, 5, true, false). Jaki kłopot rozwiązuje tu Builder?', ['Nie wiadomo, co znaczą liczby', 'Za mało pamięci', 'Brak metody main', 'Zbyt krótka nazwa'], 'Zamiana 2 i 3 miejscami też się skompiluje i nikt tego nie zauważy. Przy .osoby(2).noce(3) pomyłkę widać gołym okiem.'),
    58: Q('D', 'Co by się stało, gdyby Builder nie był static?', ['Nic', 'Byłby szybszy', 'Nie miałby pól', 'Wymagałby gotowej Pizzy'], 'Trzeba by pisać jakasPizza.new Builder(). Słowo static przerywa to błędne koło.'),
    59: Q('A', 'Czym różni się Builder wiek(int w) { ...; return this; } od void setWiek(int w)?', ['Można po nim dopisać kolejną kropkę', 'Nie zmienia pola', 'Tworzy nowy obiekt', 'Działa tylko raz'], 'Obie wpisują wartość. Różni je tylko to, co oddają: ten sam Builder albo nic.'),
    60: Q('A', 'Ktoś woła .wiek(-5). Gdzie najszybciej to złapać?', ['W samej metodzie wiek()', 'W toString()', 'W getterze', 'Nie da się'], 'Błąd wskaże dokładnie tę linię. Reguły, które łączą kilka pól, i tak zostaw w build().'),
    61: Q('B', 'Co wypisze:', ['0', '2', 'Błąd kompilacji', '1'], 'Zmienna licznik wskazuje cały czas tę samą tablicę, więc jest effectively final. Zmienia się liczba w środku. Sztuczka działa, ale pole czyta się łatwiej.', M('', 'int[] licznik = { 0 };\nRunnable r = new Runnable() {\n    public void run() { licznik[0]++; }\n};\nr.run();\nr.run();\nSystem.out.println(licznik[0]);')),
    62: Q('B', 'Co znaczy, że obiekt jest domknięciem (closure)?', ['Nie można go zmienić', 'Pamięta wartości z miejsca utworzenia', 'Zamyka pliki', 'Jest klasą final'], 'Metoda dawno się skończyła, a obiekt nadal zna jej parametry. W Javie są to kopie, w JavaScripcie żywe zmienne.'),
    63: Q('C', 'Co wypisze:', ['3 3', '1 2', '2 1', '0 0'], 'Każde wywołanie nowy() tworzy osobny obiekt z własnym polem. Liczniki sobie nie przeszkadzają.', 'interface Licznik {\n    int plus();\n}\n\npublic class Main {\n    static Licznik nowy() {\n        return new Licznik() {\n            private int n = 0;\n            public int plus() { return ++n; }\n        };\n    }\n    public static void main(String[] args) {\n        Licznik a = nowy();\n        Licznik b = nowy();\n        a.plus();\n        System.out.println(a.plus() + " " + b.plus());\n    }\n}'),
    64: Q('A', 'Który fragment się nie skompiluje?', ['int x = 1; x = 2; new Runnable() { public void run() { print(x); } };', 'int x = 1; new Runnable() { public void run() { print(x); } };', 'final int x = 1; new Runnable() { public void run() { print(x); } };', 'new Runnable() { public void run() { int x = 1; x = 2; } };'], 'W A zmienna z metody dostała dwie wartości. W D też dostaje dwie, ale należy do run(), więc nikt jej nie kopiuje.'),
    65: Q('B', 'Klasa anonimowa w metodzie klasy Okno pisze this.zamknij(). Kogo woła?', ['Okno', 'Siebie', 'Metodę main', 'Nadklasę okna'], 'this to zawsze najbliższy obiekt. Okno jest pod Okno.this. W lambdzie jest odwrotnie: tam this oznacza Okno.'),
    66: Q('A', 'Co wypisze:', ['Hej Ola', 'Hej null', 'Błąd kompilacji', 'Hej imie'], 'Metoda powitanie() już się skończyła, ale obiekt zabrał kopię imienia.', 'public class Main {\n    static Runnable powitanie(String imie) {\n        class Witacz implements Runnable {\n            public void run() { System.out.println("Hej " + imie); }\n        }\n        return new Witacz();\n    }\n    public static void main(String[] args) {\n        Runnable r = powitanie("Ola");\n        r.run();\n    }\n}'),
    67: Q('B', 'Klasa anonimowa czyta listę z metody. Po jej utworzeniu metoda robi lista.add("x"). Co zobaczy obiekt?', ['Starą listę bez "x"', 'Listę z "x"', 'Błąd kompilacji', 'null'], 'Skopiowana została strzałka, a prowadzi ona do tej samej listy. Zakaz zmian dotyczy samej zmiennej, a nie zawartości.'),
    68: Q('A', 'Co w metodzie execute() klasy CachedProxy znaczy Service.this.execute(x)?', ['Wywołaj metodę otaczającego Service', 'Wywołaj siebie jeszcze raz', 'Utwórz nowy Service', 'Wywołaj metodę static'], 'Obie metody nazywają się tak samo. Samo execute(x) wołałoby siebie w kółko, aż do StackOverflowError.'),
    69: Q('D', 'Ile zmiennych z metody może używać klasa anonimowa?', ['Jednej', 'Dwóch', 'Żadnej', 'Dowolnie wielu'], 'Dla każdej powstaje ukryte pole z kopią. Jeśli uzbiera się ich dużo, zwykła klasa z konstruktorem będzie czytelniejsza.'),
    70: Q('B', 'Słuchacz zdarzeń używa ogromnej listy z metody i zostaje w programie na zawsze. Co z listą?', ['Zniknie z końcem metody', 'Zostanie w pamięci', 'Zostanie skrócona', 'Zniknie po godzinie'], 'Dopóki ktoś trzyma strzałkę, GC listy nie ruszy. Wyrejestruj słuchacza albo wyciągnij z listy tylko to, co potrzebne.'),
    71: Q('C', 'Node w liście jest private static. Co daje samo private?', ['Oszczędza pamięć', 'Pozwala używać next', 'Użytkownik listy nie zależy od węzłów', 'Przyspiesza dodawanie'], 'Możesz potem zamienić węzły na tablicę i nikt tego nie zauważy. Za brak powiązania z listą odpowiada static.'),
    72: Q('A', 'W drzewie po lewej są mniejsze, po prawej większe. Dlaczego kolejność lewo, węzeł, prawo daje posortowane liczby?', ['Najpierw idzie wszystko mniejsze od węzła', 'Bo drzewo sortuje się na końcu', 'Bo liczby dodano po kolei', 'To przypadek'], 'Ta sama zasada działa w każdym węźle aż do liści. Dla 5, 3, 7 wyjdzie 3, 5, 7.'),
    73: Q('D', 'Co powinna pamiętać krawędź w grafie z odległościami?', ['Wszystkie wierzchołki', 'Najkrótszą drogę', 'Liczbę krawędzi', 'Dokąd prowadzi i ile kosztuje'], 'Reszta należy do grafu. Taka mała klasa bez dostępu do grafu to dobry kandydat na private static.'),
    74: Q('B', 'Twoja klasa Range ma działać w pętli for-each. Czego potrzebuje?', ['Metody size()', 'Interfejsu Iterable', 'Pola static', 'Dziedziczenia po ArrayList'], 'for-each prosi o iterator() i woła hasNext() oraz next(). Własny interfejs o takich samych metodach nie wystarczy.'),
    75: Q('A', 'Zakres od 0 do 10 co 3, bez końca. Jakie liczby odda iterator z hasNext() równym current < to?', ['0 3 6 9', '0 3 6 9 12', '3 6 9', '0 3 6'], 'Po 9 current wynosi 12, a 12 < 10 to fałsz. current należy do iteratora, a to odczytuje on z obiektu Range.'),
    76: Q('C', 'Stany świateł (czerwone, zielone, żółte) to klasy private static w TrafficLight. Dlaczego static?', ['Bo jest ich trzy', 'Bo nie zmieniają się', 'Bo nie używają jej pól', 'Bo interfejs tego wymaga'], 'Stan wie tylko, co pokazać i kto następny. Gdyby liczył coś w sygnalizatorze, potrzebowałby jego obiektu.'),
    77: Q('D', 'Dlaczego InsertCommand w edytorze nie jest static?', ['Bo ma konstruktor', 'Bo dziedziczy po Command', 'Bo jest krótka', 'Bo zmienia prywatny tekst tego edytora'], 'content jest pod ręką bez przekazywania. Zamiast tego można dać komendzie edytor w konstruktorze, wtedy mogłaby być static.'),
    78: Q('A', 'Komenda „usuń 3 znaki” ma umieć się cofnąć. Co musi zapamiętać?', ['Usunięte znaki', 'Tylko liczbę 3', 'Datę', 'Nic'], 'Sama liczba powie, ile brakuje, ale nie co. Historia trzyma wykonane komendy, a cofanie bierze zawsze ostatnią.'),
    79: Q('A', 'Klasa Cache leży w Memoize i jest static. Kiedy trzeba by to zmienić?', ['Gdyby czytała pola obiektu Memoize', 'Gdyby miała więcej pól', 'Gdyby miała konstruktor', 'Gdyby używano jej dwa razy'], 'Cache dostaje klucz i wartość z zewnątrz, więc niczego więcej nie potrzebuje. Zaczynaj od static i zdejmuj je dopiero z powodu.'),
    80: Q('D', 'Funkcja z zapamiętywaniem wyników dostaje trzy razy liczbę 5. Ile razy naprawdę liczy?', ['Trzy', 'Dwa', 'Ani razu', 'Raz'], 'Pierwszy wynik trafia do pamięci, dwa następne są z niej odczytane. Sztuczka jest dobra tylko wtedy, gdy dla 5 zawsze wychodzi to samo.'),
    81: Q('D', 'Just i Nothing są private w Maybe. Jak użytkownik dostaje obiekt?', ['new Maybe.Just<>(5)', 'new Nothing<>()', 'Przez refleksję', 'Maybe.of(5) albo Maybe.empty()'], 'W zmiennej ma typ Maybe i nie musi wiedzieć, który wariant trzyma. Tak samo buduje się Optional.of() i Optional.empty().'),
    82: Q('C', 'Co zwróci map(v -> v * 2) na pustym Maybe?', ['0', 'Wyjątek', 'Puste Maybe', 'null'], 'Nie ma czego mnożyć, więc lambda się nie uruchomi. Dzięki temu można łączyć kilka map() bez sprawdzania po drodze.'),
    83: Q('A', 'Jak zamienić CachedProxy na klasę static?', ['Podać Service w konstruktorze i zapisać w polu', 'Usunąć metodę execute()', 'Zmienić Service na final', 'Nie da się'], 'Ukryta strzałka staje się wtedy zwykłym polem, które widać w kodzie. Do tego proxy może opakować także podklasę Service.'),
    84: Q('C', 'Klasa jest abstract static i leży w innej klasie. Czy to się nie kłóci?', ['Tak, kod się nie skompiluje', 'Tak, metody muszą być static', 'Nie, static dotyczy tylko powiązania z Outer', 'Nie, ale nikt po niej nie odziedziczy'], 'abstract mówi „dokończ mnie w podklasie”, static „nie potrzebuję obiektu Outer”. Zakaz abstract static obowiązuje przy metodach.'),
    85: Q('D', 'Outer zawiera Middle, a Middle zawiera Inner, wszystkie bez static. Jak utworzyć Inner?', ['new Outer.Middle.Inner()', 'outer.new Inner()', 'Inner.new()', 'outer.new Middle().new Inner()'], 'Każde piętro potrzebuje obiektu z piętra wyżej. Jeśli piszesz taki łańcuch w prawdziwym kodzie, to znak, że zagnieżdżeń jest za dużo.'),
    86: Q('A', 'Co wypisze:', ['A B C', 'C C C', 'C B A', 'Błąd kompilacji'], 'Nazwa klasy przed this wybiera piętro. Samo x to zawsze najbliższe.', M('class A {\n    String x = "A";\n    class B {\n        String x = "B";\n        class C {\n            String x = "C";\n            String pokaz() { return A.this.x + " " + B.this.x + " " + x; }\n        }\n    }\n}', 'System.out.println(new A().new B().new C().pokaz());')),
    87: Q('C', 'Klasy Head, Body i Div leżą w klasie Html. Co by się zmieniło po przeniesieniu do osobnych plików?', ['Przestałyby działać', 'Działałyby wolniej', 'Głównie nazwy i porządek', 'Musiałyby być final'], 'Są static, więc nie potrzebują Html. W środku nazwa Html.Div od razu mówi, o jaki Div chodzi.'),
    88: Q('B', 'W łańcuchu html.body().p("a").build() ostatnia metoda oddaje String. Czemu nie this?', ['Bo String jest szybszy', 'Bo to koniec budowania', 'Bo this byłoby null', 'Bo tak każe interfejs'], 'Metody po drodze oddają this, żeby pisać dalej. Ostatnia oddaje to, po co cały łańcuch powstał.'),
    89: Q('D', 'Metoda publiczna drzewa zwraca typ TreeNode, który jest private. Co zrobi z tym użytkownik?', ['Zmieni drzewo', 'Utworzy własny węzeł', 'Odczyta value', 'Nie zapisze nawet zmiennej tego typu'], 'Kompilator: TreeNode has private access in BinaryTree. Na zewnątrz oddawaj wartości, np. int[] z inOrder().'),
    90: Q('C', 'insert(5) woła prywatną insertRec(root, 5). Po co dwie metody?', ['Żeby było szybciej', 'Bo rekurencja tego wymaga', 'Żeby użytkownik nie podawał węzła root', 'Żeby dodać dwa elementy'], 'Rekurencja potrzebuje dodatkowego parametru, ale to sprawa drzewa. Użytkownik chce napisać tylko insert(5).'),
    91: Q('B', 'Która para zapisów jest poprawna? I to klasa bez static, N ze static.', ['new Outer.I() i outer.new N()', 'outer.new I() i new Outer.N()', 'new I.Outer() i new N.Outer()', 'Outer.I() i Outer.N()'], 'Na pamięć: static nie potrzebuje obiektu, więc przed new nic nie stoi.'),
    92: Q('C', 'Piszesz własne drzewo. Jak zapisać klasę węzła?', ['Jako anonimową', 'Jako lokalną w insert()', 'Jako private static w klasie drzewa', 'Jako public w osobnym pliku'], 'Lokalnej nie zobaczyłyby inne metody, a anonimowej nie da się użyć w polu left. Publiczna zdradzałaby budowę drzewa.'),
    93: Q('A', 'Potrzebujesz jednego obiektu interfejsu z dwiema metodami, w jednym miejscu. Co wybrać?', ['Klasę anonimową', 'Lambdę', 'Enum', 'Pakiet'], 'Lambda obsługuje tylko jedną metodę. Jeśli drugi raz będziesz pisać to samo, nadaj klasie nazwę.'),
    94: Q('A', 'Klasa pomocnicza ma sens tylko w jednej metodzie i potrzebuje nazwy. Co wybrać?', ['Klasę lokalną', 'Klasę public', 'Statyczną w innym pakiecie', 'Interfejs'], 'Kto czyta resztę klasy, w ogóle jej nie widzi. Jeśli jednak metoda robi się przez to długa, przenieś ją wyżej jako private static.'),
    95: Q('C', 'Klasa anonimowa powstaje w metodzie static. Czy ma Outer.this?', ['Tak, zawsze', 'Tak, ale równe null', 'Nie, bo metoda nie działa na obiekcie', 'Tylko w main'], 'Zobaczy za to pola static i niezmieniane zmienne metody. W zwykłej metodzie miałaby dostęp także do pól obiektu.'),
    96: Q('A', 'Którą klasę lepiej przenieść do osobnego pliku?', ['Adres, używaną przez Klienta, Sklep i Fakturę', 'Builder dla Pizzy', 'Węzeł listy', 'Stan w sygnalizatorze'], 'Klient.Adres w kodzie faktury brzmiałby dziwnie. Zagnieżdżaj to, co poza jedną klasą nie ma sensu.'),
    97: Q('C', 'Kiedy zamiast klasy anonimowej lepiej napisać zwykłą klasę z nazwą?', ['Gdy ma jedną linię', 'Gdy używasz jej raz', 'Gdy ma 40 linii i chcesz ją przetestować', 'Nigdy'], 'Klasy bez nazwy nie utworzysz w teście. Długa klamra w środku metody utrudnia też czytanie wszystkiego dookoła.'),
    98: Q('C', 'Co po kompilacji dostaje każda klasa zapisana wewnątrz innej?', ['Nic, wchodzi do pliku klasy zewnętrznej', 'Własny folder', 'Własny plik .class', 'Własną metodę main'], 'Dla JVM to osobne klasy. Outer$Builder.class i Outer$1.class pochodzą z jednego Outer.java.'),
    99: Q('A', 'Sortowanie ma dostać sposób porównywania użyty raz, w jednej linii. Co wybrać?', ['Lambdę', 'Klasę wewnętrzną', 'Trzy pliki', 'Dziedziczenie po ArrayList'], 'Gdy sposobów jest kilka i mają nazwy używane w wielu miejscach, lepsze będą zwykłe klasy albo enum.'),
    100: Q('C', 'Nie wiesz, czy klasa w klasie ma być static. Jak zdecydować?', ['Nigdy nie pisać static', 'Rzucić monetą', 'Napisać static i zobaczyć, czy się kompiluje', 'Zawsze robić osobny plik'], 'Błąd „non-static variable ... cannot be referenced” pokaże, że klasa naprawdę potrzebuje obiektu Outer. Brak błędu znaczy, że static może zostać.'),
  },
  grafiki: [
    { plik: 'q-kto-czego', pytania: [3, 10, 21, 28, 95], svg: ['warstwy', { title: 'Co klasa widzi z obiektu Outer',
      alt: 'Klasa niestatyczna widzi wszystkie pola swojego obiektu Outer, statyczna tylko pola static, a pola obiektu dopiero wtedy, gdy ktoś poda jej ten obiekt.',
      rows: [{ name: 'niestatyczna', desc: 'imie, haslo: pola jej obiektu, także private', tag: 'widzi', tone: 'ok' }, { name: 'static', desc: 'pola static klasy Outer', tag: 'widzi', tone: 'ok' }, { name: 'static', desc: 'samo imie: czyje?', tag: 'błąd', tone: 'no' }, { name: 'static', desc: 'o.imie, gdy dostanie obiekt o', tag: 'widzi', tone: 'net' }], note: 'static zabiera domyślny obiekt, a nie prawo dostępu.' }] },
    { plik: 'q-tworzenie', pytania: [11, 12, 14, 22, 91], svg: ['warstwy', { title: 'Jak utworzyć obiekt z innej klasy',
      alt: 'Dla klasy niestatycznej poprawny jest zapis outer.new Inner, a dla statycznej new Outer.Nested. Zamiana tych zapisów daje błąd kompilacji.',
      rows: [{ name: 'outer.new Inner()', desc: 'Inner bez static: przed new stoi obiekt', tag: 'dobrze', tone: 'ok' }, { name: 'new Outer.Inner()', desc: 'Inner bez static: brakuje obiektu', tag: 'błąd', tone: 'no' }, { name: 'new Outer.Nested()', desc: 'Nested ze static', tag: 'dobrze', tone: 'ok' }, { name: 'outer.new Nested()', desc: 'Nested ze static: obiekt zbędny', tag: 'błąd', tone: 'no' }], note: 'Obiekt przed new piszesz tylko wtedy, gdy klasa nie jest static.' }] },
    { plik: 'q-silniki', pytania: [18, 19], svg: ['pamiec', { title: 'Turbo zrobione z silnika a zmienia tylko a',
      alt: 'Obiekt Turbo wskazuje silnik a z mocą 15, a silnik b z mocą 0 nie jest z nim połączony.',
      vars: [{ name: 't', to: 0, row: 0 }, { name: 'a', to: 1, row: 1 }, { name: 'b', to: 2, row: 2 }], objects: [{ name: 'Turbo', lines: ['Silnik.this'], col: 0, row: 0, tone: 'host', to: 1 }, { name: 'Silnik', lines: ['moc = 15'], col: 1, row: 0.5, tone: 'ok' }, { name: 'Silnik', lines: ['moc = 0'], col: 1, row: 2, tone: 'net' }], note: 'O połączeniu decyduje obiekt przed .new.' }] },
    { plik: 'q-this', pytania: [16, 65, 68, 86], svg: ['warstwy', { title: 'Kogo oznacza this',
      alt: 'W klasie wewnętrznej i anonimowej this oznacza jej własny obiekt, obiekt zewnętrzny jest pod Outer.this, a w lambdzie this oznacza obiekt zewnętrzny.',
      rows: [{ name: 'this w klasie', desc: 'wewnętrznej, lokalnej, anonimowej', tag: 'ona sama', tone: 'net' }, { name: 'Outer.this', desc: 'w tej samej klasie', tag: 'obiekt Outer', tone: 'ok' }, { name: 'this w lambdzie', desc: 'lambda nie ma własnego this', tag: 'obiekt Outer', tone: 'ok' }], note: 'Zamieniasz klasę anonimową na lambdę? Sprawdź każde this.' }] },
    { plik: 'q-kopia', pytania: [33, 34, 62, 66], svg: ['przeplyw', { title: 'powitanie("Ola"): imię przeżyło metodę',
      alt: 'Metoda powitanie tworzy obiekt, który kopiuje wartość parametru imie. Metoda się kończy, a run nadal wypisuje Hej Ola.',
      steps: [{ code: 'imie = "Ola"', lines: ['parametr', 'metody'], tone: 'host' }, { code: 'new Witacz()', lines: ['zabiera', 'kopię'], tone: 'net' }, { code: 'return', lines: ['metoda i jej', 'zmienne znikają'], tone: 'brak' }, { code: 'r.run()', lines: ['Hej Ola', 'z kopii'], tone: 'ok' }], note: 'Dlatego skopiowanej zmiennej nie wolno później zmieniać.' }] },
    { plik: 'q-tablica', pytania: [46, 61, 67], svg: ['pamiec', { title: 'Kopiuje się strzałka, a nie tablica',
      alt: 'Zmienna licznik w metodzie i jej kopia w obiekcie anonimowym wskazują tę samą tablicę, więc zmiana liczby w środku jest widoczna w obu miejscach.',
      vars: [{ name: 'licznik', to: 1, row: 1 }, { name: 'r', to: 0, row: 0 }], objects: [{ name: 'obiekt Runnable', lines: ['kopia: licznik'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'int[]', lines: ['{ 2 }'], col: 1, row: 0.5, tone: 'ok' }], note: 'licznik[0]++ wolno, licznik = inna już nie.' }] },
    { plik: 'q-liczniki', pytania: [38, 63], svg: ['pamiec', { title: 'Dwa obiekty tej samej klasy, dwa osobne pola',
      alt: 'Zmienna a wskazuje obiekt z polem n równym 2, a zmienna b osobny obiekt z polem n równym 1.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 1, row: 1 }], objects: [{ name: 'Licznik', lines: ['n = 2'], row: 0, tone: 'net' }, { name: 'Licznik', lines: ['n = 1'], row: 1, tone: 'ok' }], note: 'Klasa jest jedna, ale każdy obiekt liczy po swojemu.' }] },
    { plik: 'q-lambda-czy-klasa', pytania: [7, 45, 47, 93], svg: ['warstwy', { title: 'Lambda czy klasa anonimowa',
      alt: 'Interfejs z jedną metodą pasuje do lambdy, a dwie metody, własne pole i dziedziczenie po klasie wymagają klasy anonimowej.',
      rows: [{ name: 'jedna metoda', desc: 'interfejs funkcyjny, np. Runnable', tag: 'lambda', tone: 'ok' }, { name: 'dwie metody', desc: 'obie trzeba napisać', tag: 'anonimowa', tone: 'host' }, { name: 'własne pole', desc: 'obiekt ma coś pamiętać', tag: 'anonimowa', tone: 'host' }, { name: 'nadklasa', desc: 'dziedziczysz po klasie, a nie interfejsie', tag: 'anonimowa', tone: 'host' }], note: 'Gdy robi się długa, nadaj jej nazwę i wynieś z metody.' }] },
    { plik: 'q-builder', pytania: [25, 53, 54, 88], svg: ['przeplyw', { title: 'Co oddaje każda kropka w łańcuchu',
      alt: 'Metody imie i wiek oddają tego samego Buildera, a build sprawdza dane i oddaje gotowy obiekt Osoba.',
      steps: [{ code: 'new Builder()', lines: ['pusty', 'Builder'], tone: 'host' }, { code: '.imie("Jan")', lines: ['wpisuje i oddaje', 'tego samego'], tone: 'net' }, { code: '.wiek(30)', lines: ['wpisuje i oddaje', 'tego samego'], tone: 'net' }, { code: '.build()', lines: ['sprawdza, oddaje', 'gotową Osobę'], tone: 'ok' }], note: 'Dopiero ostatni krok zmienia typ z Builder na Osoba.' }] },
    { plik: 'q-pliki', pytania: [50, 98], svg: ['warstwy', { title: 'Jeden Sklep.java, kilka plików .class',
      alt: 'Z jednego pliku źródłowego powstaje osobny plik class dla klasy Sklep, jej klasy Builder, klasy lokalnej i klasy anonimowej.',
      rows: [{ name: 'Sklep', desc: 'klasa zewnętrzna', tag: 'Sklep.class', tone: 'net' }, { name: 'Builder', desc: 'zagnieżdżona', tag: 'Sklep$Builder', tone: 'ok' }, { name: 'Pomoc', desc: 'lokalna: numer i nazwa', tag: 'Sklep$1Pomoc', tone: 'host' }, { name: '(bez nazwy)', desc: 'anonimowa: sam numer', tag: 'Sklep$1', tone: 'vio' }], note: 'Znak $ w śladzie błędu mówi więc, o którą klasę chodzi.' }] },
  ],
};
