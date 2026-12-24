// 02/05 Dziedziczenie
const M = (klasy, main) => klasy + '\n\npublic class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
module.exports = {
  teoria: [
    { naglowek: 'Hierarchia klas: od ogólnej do coraz bardziej szczegółowej', kod: `CarBase          (brand, model, year, displayInfo())
   |
   v  extends
ElectricCar      (+ rangeKm, przesłania displayInfo() i dopisuje zasięg)

new ElectricCar("Tesla", "Model 3", 2024, 500) MA: brand, model, year (z CarBase) + rangeKm (własne)` },
    { naglowek: 'Co dzieje się przy new Dog("Rex", 3, "Labrador")', grafika: { plik: 'konstruktory', svg: ['osCzasu', {
      title: 'Konstruktory: najpierw zwierzę, potem pies',
      alt: 'Konstruktor Dog wywołuje Animal, który ustawia name i age, a dopiero potem Dog ustawia breed.',
      actors: ['Dog', 'Animal'],
      steps: [{ who: 0, text: 'super()', tone: 'net' }, { who: 1, text: 'name', tone: 'host' }, { who: 1, text: 'age', tone: 'host' }, { who: 0, text: 'breed', tone: 'ok' }],
      note: 'Powstaje jeden obiekt z trzema polami, a nie osobne zwierzę i osobny pies.' }] } },
    { naglowek: 'Co się dziedziczy, a co nie', tekst: 'Dziedziczą się: pola i metody `public`/`protected` (a package-private, jeśli podklasa jest w tym samym pakiecie), także statyczne. NIE dziedziczą się konstruktory (ale można je wywołać przez `super()`) ani składowe `private`: takie pole istnieje w obiekcie, lecz podklasa sięga do niego tylko przez metody nadklasy. Metoda statyczna działa przez nazwę podklasy, ale nie da się jej przesłonić: taka sama metoda w podklasie ją tylko ukrywa, a o wyborze decyduje typ zmiennej, nie obiekt.', grafika: { plik: 'co-dziedziczy', svg: ['warstwy', {
      title: 'Co podklasa może użyć wprost',
      alt: 'Podklasa używa wprost składowych public i protected, a prywatnych i konstruktorów nie.',
      rows: [{ name: 'public', desc: 'widzą wszyscy', tag: 'tak', tone: 'ok' }, { name: 'protected', desc: 'widzą podklasy i ten sam pakiet', tag: 'tak', tone: 'ok' }, { name: 'bez modyfikatora', desc: 'tylko ten sam pakiet', tag: 'zależy', tone: 'host' }, { name: 'private', desc: 'pole jest w obiekcie, ale zakryte', tag: 'nie', tone: 'no' }, { name: 'konstruktor', desc: 'można go tylko wywołać przez super(...)', tag: 'nie', tone: 'no' }],
      note: 'Zacznij od private i getterów. protected dodawaj, gdy podklasa naprawdę go potrzebuje.' }] } },
  ],
  zamianyKod: [['Zwierze je jedzenie.', 'Zwierzę je jedzenie.'], ['"Zwierze: "', '"Zwierzę: "'], ['ORYGINALNA wersje z Animal, NIE te z Dog', 'ORYGINALNĄ wersję z Animal, NIE tę z Dog'], ['// MUSI być pierwsza instrukcja', '// do Javy 24 MUSI być pierwszą instrukcją']],
  zamiany: [
    ['(dla wielu „ról” służą interfejsy, Lesson08)', '(do wielu „ról” służą interfejsy, osobna lekcja)'], ['musi to być PIERWSZA instrukcja. Podklasa', 'do Javy 24 musi to być PIERWSZA instrukcja (od Javy 25 wolno wcześniej np. sprawdzić parametry). Podklasa'],
    ['nadklasy (nie `private`, nie konstruktory, nie statyczne). `super(...)` w konstruktorze musi być pierwszą instrukcją.', 'nadklasy (nie `private` i nie konstruktory). `super(...)` przygotowuje część z nadklasy, zanim ruszy reszta konstruktora.'],
    ['To jest ksztalt', 'To jest kształt'], ['To jest kolo"', 'To jest koło"'], ['To jest prostokat"', 'To jest prostokąt"'], ['"Pracuje w "', '"Pracuję w "'], ['Wlasny krok 2', 'Własny krok 2'], ['wywołuje wersje Dog', 'wywołuje wersję Dog'], ['=== Naglowek', '=== Nagłówek'], ['Sprzedaz:', 'Sprzedaż:'],
    ['protected pozwala podklasie w innym pakiecie/pliku bezpośrednio modyfikować pole balance.', 'protected: podklasa zmienia balance wprost, nawet z innego pakietu.'],
    ["instanceof + rzutowanie w dół (Media) media = ... daje dostęp do metod specyficznych podklasy.", 'if (m instanceof Movie mv) sprawdza typ i od razu daje zmienną mv typu Movie z jej własnymi metodami.'],
    ['(all extend Shape)', '(wszystkie dziedziczą po Shape)'], ['describe() jest WSPÓLNA (niewirtualna logika), ale sound()/diet() są WIRTUALNE (nadpisane) - to esencja polimorfizmu.', 'describe() jest napisana raz w Animal, ale wołane w niej sound() i diet() pochodzą z klasy obiektu.'],
    ['BuyTwoGetOne (trzecia sztuka gratis - apply na cenę 1 sztuki)', 'BuyTwoGetOne (trzecia sztuka gratis - apply zwraca średnią cenę jednej sztuki z trzech)'],
    ['return price / 3; }', 'return price * 2 / 3; }'],
    ['Flyable - abstract (fly()), Swimmable - abstract (swim()). Duck extends Flyable + implementuje Swimmable (oba zachowania). Penguin extends Swimmable - nie lata.', 'klasa abstrakcyjna Flyable z fly() i interfejs Swimmable z swim(). Duck extends Flyable i implementuje Swimmable (oba zachowania). Penguin implementuje tylko Swimmable - nie lata.'],
    ['Wariant A: Logger extends FileWriter (dziedziczenie). Wariant B: Logger ma pole FileWriter writer (kompozycja).', 'Wariant A: LoggerA extends FileWriterHelper (dziedziczenie). Wariant B: LoggerB ma pole FileWriterHelper writer (kompozycja). FileWriterHelper to prosta klasa z metodą write(String).'],
  ],
  zadania: {
    5: { solution: `class Animal { String name = "Rex"; void eat() { System.out.println(name + " je"); } }
class Mammal extends Animal { int legs = 4; void walk() { System.out.println("Idzie, nogi: " + legs); } }
class Dog extends Mammal { String breed = "Labrador"; void bark() { System.out.println(breed + " szczeka"); } }

public static void main(String[] args) {
    Dog d = new Dog();
    d.eat(); d.walk(); d.bark();
    System.out.println((d instanceof Dog) + " " + (d instanceof Mammal) + " " + (d instanceof Animal)); // true true true
}` },
    12: { solution: `class Sorter {
    void sort(int[] arr) {
        for (int i = 0; i < arr.length; i++)
            for (int j = 0; j < arr.length - 1 - i; j++)
                if (arr[j] > arr[j+1]) { int t = arr[j]; arr[j] = arr[j+1]; arr[j+1] = t; }
    }
    String getAlgorithmName() { return "BubbleSort"; }
}
class SelectionSorter extends Sorter {
    @Override void sort(int[] arr) {
        for (int i = 0; i < arr.length - 1; i++) {
            int min = i;
            for (int j = i+1; j < arr.length; j++) if (arr[j] < arr[min]) min = j;
            int t = arr[i]; arr[i] = arr[min]; arr[min] = t;
        }
    }
    @Override String getAlgorithmName() { return "SelectionSort"; }
}

public static void main(String[] args) {
    Sorter[] sorters = { new Sorter(), new SelectionSorter() };
    for (Sorter s : sorters) {
        int[] data = {5, 2, 8, 1, 9}; // każdy dostaje świeżą tablicę
        s.sort(data);
        System.out.println(s.getAlgorithmName() + ": " + java.util.Arrays.toString(data));
    }
}` },
    16: { solution: `abstract class Shape { abstract double area(); abstract String name(); }
class Circle extends Shape { double r; Circle(double r) { this.r = r; } double area() { return Math.PI * r * r; } String name() { return "Koło"; } }
class Rectangle extends Shape { double w, h; Rectangle(double w, double h) { this.w = w; this.h = h; } double area() { return w * h; } String name() { return "Prostokąt"; } }
class Triangle extends Shape { double a, h; Triangle(double a, double h) { this.a = a; this.h = h; } double area() { return a * h / 2; } String name() { return "Trójkąt"; } }
class Pentagon extends Shape { double a; Pentagon(double a) { this.a = a; } double area() { return 5 * a * a / (4 * Math.tan(Math.PI / 5)); } String name() { return "Pięciokąt foremny"; } }
class Hexagon extends Shape { double a; Hexagon(double a) { this.a = a; } double area() { return 3 * Math.sqrt(3) / 2 * a * a; } String name() { return "Sześciokąt foremny"; } }

public static void main(String[] args) {
    Shape[] shapes = { new Circle(3), new Rectangle(4, 5), new Triangle(6, 4), new Pentagon(3), new Hexagon(2) };
    java.util.Arrays.sort(shapes, (a, b) -> Double.compare(b.area(), a.area())); // malejąco
    for (Shape s : shapes) System.out.printf("%s: %.2f%n", s.name(), s.area());
}` },
    18: { solution: `class FileWriterHelper { void write(String s) { System.out.println("Zapis: " + s); } }

// Wariant A: dziedziczenie
class LoggerA extends FileWriterHelper {
    void log(String msg) { write("[LOG] " + msg); }
}

// Wariant B: kompozycja
class LoggerB {
    private final FileWriterHelper writer = new FileWriterHelper();
    void log(String msg) { writer.write("[LOG] " + msg); }
}

public static void main(String[] args) {
    LoggerA a = new LoggerA();
    a.log("Start aplikacji");
    a.write("wpis bez [LOG]"); // da się obejść log(), bo write() jest odziedziczone
    new LoggerB().log("Start aplikacji");
    // Lepszy jest wariant B: logger MA narzędzie do zapisu, ale nim NIE JEST.
    // Na zewnątrz widać tylko log(), a writer można podmienić bez zmiany reszty programu.
}` },
    21: { hint: 'Wspólne pola i metody (hp, hit(), isAlive()) trzymaj w Character. Klasy niżej podają tylko siłę ciosu: super.attack() plus coś swojego.', solution: `class Character {
    String name; int hp, mp;
    Character(String name, int hp, int mp) { this.name = name; this.hp = hp; this.mp = mp; }
    int attack() { return 5; }
    String getStats() { return name + " hp=" + hp + " mp=" + mp; }
    boolean isAlive() { return hp > 0; }
    void hit(Character enemy) {
        int damage = attack();
        enemy.hp = Math.max(0, enemy.hp - damage);
        System.out.println(name + " zadaje " + damage + ", " + enemy.getStats());
    }
}
class Warrior extends Character {
    int attackPower;
    Warrior(String name, int hp, int mp, int attackPower) { super(name, hp, mp); this.attackPower = attackPower; }
    @Override int attack() { return super.attack() + attackPower; }
    @Override String getStats() { return super.getStats() + " siła=" + attackPower; }
}
class Paladin extends Warrior {
    int holyPower;
    Paladin(String name, int hp, int mp, int attackPower, int holyPower) { super(name, hp, mp, attackPower); this.holyPower = holyPower; }
    @Override int attack() { return super.attack() + holyPower; }
    @Override String getStats() { return super.getStats() + " świętość=" + holyPower; }
}
class Mage extends Character {
    int spellPower;
    Mage(String name, int hp, int mp, int spellPower) { super(name, hp, mp); this.spellPower = spellPower; }
    @Override int attack() { return super.attack() + spellPower; }
    @Override String getStats() { return super.getStats() + " czary=" + spellPower; }
}
class Archmage extends Mage {
    int manaMultiplier;
    Archmage(String name, int hp, int mp, int spellPower, int manaMultiplier) { super(name, hp, mp, spellPower); this.manaMultiplier = manaMultiplier; }
    @Override int attack() { return super.attack() * manaMultiplier; }
    @Override String getStats() { return super.getStats() + " mnożnik=" + manaMultiplier; }
}

public static void main(String[] args) {
    Character paladin = new Paladin("Artur", 150, 50, 20, 15);
    Character archmage = new Archmage("Merlin", 110, 100, 15, 2);
    for (int round = 1; round <= 3 && paladin.isAlive() && archmage.isAlive(); round++) {
        System.out.println("Runda " + round);
        paladin.hit(archmage);
        if (archmage.isAlive()) archmage.hit(paladin);
    }
    System.out.println("Wygrywa: " + (paladin.isAlive() ? paladin.name : archmage.name));
}` },
    22: { solution: `class Vehicle { String brand = "Porsche"; void describe() { System.out.println("Marka: " + brand); } }
class LandVehicle extends Vehicle { int wheels = 4; @Override void describe() { super.describe(); System.out.println("Koła: " + wheels); } }
class Car extends LandVehicle { int doors = 2; @Override void describe() { super.describe(); System.out.println("Drzwi: " + doors); } }
class SportsCar extends Car { int horsePower = 510; @Override void describe() { super.describe(); System.out.println("Moc: " + horsePower + " KM"); } }
class RaceCar extends SportsCar { int startNumber = 7; @Override void describe() { super.describe(); System.out.println("Numer startowy: " + startNumber); } }

public static void main(String[] args) {
    new RaceCar().describe(); // pięć linii, od marki do numeru
}` },
    23: { solution: `import java.util.Arrays;

abstract class DataProcessor {
    final void process(int[] data) { output(transform(filter(data))); }
    abstract int[] filter(int[] data);
    abstract int[] transform(int[] data);
    abstract void output(int[] data);
}
class EvenFilter extends DataProcessor {
    int[] filter(int[] data) { return Arrays.stream(data).filter(x -> x % 2 == 0).toArray(); }
    int[] transform(int[] data) { return Arrays.stream(data).map(x -> x * 2).toArray(); }
    void output(int[] data) { System.out.println("Parzyste x2: " + Arrays.toString(data)); }
}
class PositiveFilter extends DataProcessor {
    int[] filter(int[] data) { return Arrays.stream(data).filter(x -> x >= 0).toArray(); }
    int[] transform(int[] data) { return Arrays.stream(data).map(x -> x * x).toArray(); }
    void output(int[] data) { System.out.println("Nieujemne do kwadratu: " + Arrays.toString(data)); }
}

public static void main(String[] args) {
    int[] data = {1, -2, 3, 4, -5, 6};
    new EvenFilter().process(data);     // [-4, 8, 12]
    new PositiveFilter().process(data); // [1, 9, 16, 36]
}` },
    25: { solution: `class Animal {
    String name;
    Animal(String name) { this.name = name; }
    String sound() { return "..."; }
    String diet() { return "unknown"; }
    void describe() { System.out.println(name + " is " + diet() + " and says " + sound()); }
}
class Lion extends Animal { Lion(String n) { super(n); } @Override String sound() { return "Roar"; } @Override String diet() { return "carnivore"; } }
class Rabbit extends Animal { Rabbit(String n) { super(n); } @Override String sound() { return "Squeak"; } @Override String diet() { return "herbivore"; } }
class Eagle extends Animal { Eagle(String n) { super(n); } @Override String sound() { return "Screech"; } @Override String diet() { return "carnivore"; } }

public static void main(String[] args) {
    Animal[] animals = { new Lion("Leo"), new Rabbit("Bugs"), new Eagle("Sam") };
    for (Animal a : animals) a.describe();
}` },
    26: { solution: `class Button { String style; Button(String s) { style = s; } void render() { System.out.println("Przycisk " + style); } }
class TextField { String style; TextField(String s) { style = s; } void render() { System.out.println("Pole tekstowe " + style); } }
abstract class UIFactory { abstract Button createButton(); abstract TextField createTextField(); }
class WindowsFactory extends UIFactory { Button createButton() { return new Button("Windows"); } TextField createTextField() { return new TextField("Windows"); } }
class MacFactory extends UIFactory { Button createButton() { return new Button("Mac"); } TextField createTextField() { return new TextField("Mac"); } }
class LinuxFactory extends UIFactory { Button createButton() { return new Button("Linux"); } TextField createTextField() { return new TextField("Linux"); } }

public static void main(String[] args) {
    UIFactory[] factories = { new WindowsFactory(), new MacFactory(), new LinuxFactory() };
    for (UIFactory f : factories) {
        f.createButton().render();
        f.createTextField().render(); // zawsze ten sam styl co przycisk
    }
}` },
    27: { solution: `abstract class Flyable { abstract void fly(); }
interface Swimmable { void swim(); }
class Duck extends Flyable implements Swimmable {
    void fly() { System.out.println("Kaczka lata"); }
    public void swim() { System.out.println("Kaczka pływa"); }
}
class Penguin implements Swimmable {
    public void swim() { System.out.println("Pingwin pływa"); }
}

public static void main(String[] args) {
    Object[] animals = { new Duck(), new Penguin() };
    for (Object a : animals) {
        if (a instanceof Flyable f) f.fly();
        if (a instanceof Swimmable s) s.swim();
        System.out.println("lata: " + (a instanceof Flyable) + ", pływa: " + (a instanceof Swimmable));
    }
}` },
    29: { solution: `abstract class SortAlgorithm {
    abstract void sort(int[] arr);
    abstract String name();
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}
class BubbleSort extends SortAlgorithm {
    void sort(int[] a) {
        for (int i = 0; i < a.length; i++)
            for (int j = 0; j < a.length - 1 - i; j++) if (a[j] > a[j + 1]) swap(a, j, j + 1);
    }
    String name() { return "BubbleSort"; }
}
class InsertionSort extends SortAlgorithm {
    void sort(int[] a) {
        for (int i = 1; i < a.length; i++)
            for (int j = i; j > 0 && a[j - 1] > a[j]; j--) swap(a, j, j - 1);
    }
    String name() { return "InsertionSort"; }
}
class QuickSort extends SortAlgorithm {
    void sort(int[] a) { sort(a, 0, a.length - 1); }
    private void sort(int[] a, int from, int to) {
        if (from >= to) return;
        int pivot = a[to], border = from;
        for (int i = from; i < to; i++) if (a[i] < pivot) swap(a, i, border++);
        swap(a, border, to);
        sort(a, from, border - 1);
        sort(a, border + 1, to);
    }
    String name() { return "QuickSort"; }
}
class Sorter {
    void sortWith(SortAlgorithm algo, int[] data) {
        algo.sort(data);
        System.out.println(algo.name() + ": " + java.util.Arrays.toString(data));
    }
}

public static void main(String[] args) {
    SortAlgorithm[] all = { new BubbleSort(), new InsertionSort(), new QuickSort() };
    for (SortAlgorithm algo : all) new Sorter().sortWith(algo, new int[]{5, 3, 8, 1, 9, 2, 7, 4, 6});
}` },
    30: { hint: 'PaymentMethod to wspólny kontrakt. Klasy pośrednie zbierają to, co wspólne dla gałęzi, np. początek numeru transakcji. Do prawdziwych pieniędzy użyj BigDecimal.', solution: `abstract class PaymentMethod {
    private static int next = 1;
    private final String id;
    PaymentMethod(String prefix) { id = prefix + "-" + next++; }
    String getTransactionId() { return id; }
    abstract boolean process(double amount);
    abstract double getFee(double amount);
}
abstract class OnlinePayment extends PaymentMethod {
    OnlinePayment(String name) { super("ONLINE-" + name); }
    boolean process(double amount) { return amount > 0 && amount <= 5000; } // limit w sieci
}
abstract class OfflinePayment extends PaymentMethod {
    OfflinePayment(String name) { super("OFFLINE-" + name); }
    boolean process(double amount) { return amount > 0; }
}
class CreditCard extends OnlinePayment { CreditCard() { super("CARD"); } double getFee(double amount) { return amount * 0.02; } }
class PayPal extends OnlinePayment { PayPal() { super("PAYPAL"); } double getFee(double amount) { return amount * 0.03; } }
class Cash extends OfflinePayment { Cash() { super("CASH"); } double getFee(double amount) { return 0; } }
class BankTransfer extends OfflinePayment { BankTransfer() { super("BANK"); } double getFee(double amount) { return 1; } }

public static void main(String[] args) {
    PaymentMethod[] payments = { new CreditCard(), new PayPal(), new Cash(), new BankTransfer() };
    double fees = 0;
    for (PaymentMethod p : payments) {
        if (p.process(100)) {
            fees += p.getFee(100);
            System.out.println(p.getTransactionId() + ": opłata " + p.getFee(100));
        }
    }
    System.out.println("Razem opłaty: " + fees); // 6.0
}` },
  },
  quiz: {
    1: { q: 'Jak zapisać, że Dog dziedziczy po Animal?', A: 'class Dog implements Animal', B: 'class Dog super Animal', C: 'class Dog inherits Animal', D: 'class Dog extends Animal', w: 'extends znaczy „rozszerza”: Dog ma wszystko ze zwierzęcia i dokłada swoje. implements jest dla interfejsów.' },
    2: { q: 'W class Dog extends Animal klasa Animal to:', A: 'nadklasa', B: 'podklasa', C: 'interfejs', D: 'klasa wewnętrzna', w: 'Po angielsku superclass albo parent. Podklasą jest Dog. Nadklasa nic nie wie o swoich podklasach.' },
    3: { q: 'Które zdanie uzasadnia dziedziczenie?', A: 'Samochód ma silnik', B: 'Kot jest zwierzęciem', C: 'Student korzysta z biblioteki', D: 'Zamówienie zawiera pozycje', w: 'Szukaj słowa „jest”. „Ma”, „korzysta” i „zawiera” oznaczają zwykłe pole w klasie.' },
    4: { q: 'Po ilu klasach może wprost dziedziczyć jedna klasa?', A: 'Po dowolnie wielu', B: 'Po dwóch', C: 'Po jednej', D: 'Po trzech', w: 'Przy dwóch nie byłoby wiadomo, czyją wersję metody wziąć, gdy obie mają taką samą. Interfejsów można za to dodać wiele.' },
    5: { q: 'Animal ma publiczną metodę eat(). Co trzeba dopisać w Dog, by jej używać?', A: 'Skopiować jej kod', B: 'Napisać super.eat() w konstruktorze', C: 'Dodać @Override', D: 'Nic', w: 'Wystarczy extends. Kod metody istnieje w jednym miejscu, więc poprawka w Animal od razu działa też u psów.' },
    6: { q: 'Co wypisze:', kod: M('class Animal {\n    void eat() { System.out.println("je"); }\n}\nclass Cat extends Animal { }', 'Cat c = new Cat();\nc.eat();'), A: 'Błąd kompilacji', B: 'null', C: 'je', D: 'Nic', w: 'Klasa Cat jest pusta tylko z wyglądu: dostała eat() od Animal.' },
    7: { q: 'Dog extends Animal. Po kim dziedziczy Dog, licząc od najbliższej klasy?', A: 'Tylko Animal', B: 'Animal, Object', C: 'Object, Animal', D: 'Tylko Object', w: 'Animal nie ma extends, więc sama dziedziczy po Object. Na szczycie każdej takiej drabinki stoi Object.' },
    8: { q: 'Czy klasa może mieć naraz extends i implements?', A: 'Nie, trzeba wybrać', B: 'Tak, ale najpierw implements', C: 'Tylko klasa abstrakcyjna', D: 'Tak, najpierw extends', w: 'class Button extends UIComponent implements Drawable. Jedna klasa i ile chcesz interfejsów, po przecinku.' },
    9: { q: 'Co złego jest w class Car extends Engine?', A: 'Kod się nie skompiluje', B: 'Samochód udaje silnik, choć go tylko ma', C: 'Silnik nie może mieć metod', D: 'Nic', w: 'Skompiluje się, ale samochód dostanie np. metodę wymienTlok(). Daj w klasie Car pole Engine engine.' },
    10: { q: 'A, B extends A, C extends B. Czy C ma metody klasy A?', A: 'Nie, tylko metody B', B: 'Tylko gdy użyje super.super', C: 'Tylko gdy A jest abstrakcyjna', D: 'Tak, przechodzą przez B', w: 'Dziedziczy się po całej drabince. Zapisu super.super w Javie nie ma: C sięga wprost tylko do B.' },
    11: { q: 'W Javie 21 konstruktor podklasy woła super(name). W którym miejscu?', A: 'Gdziekolwiek', B: 'Na końcu', C: 'Na samym początku', D: 'Po ustawieniu własnych pól', w: 'Najpierw fundament, potem piętro. Od Javy 25 wolno wcześniej np. sprawdzić parametr, ale nie używać gotowego obiektu.' },
    12: { q: 'Konstruktor podklasy nie zawiera ani super(...), ani this(...). Co się stanie?', A: 'Kod nigdy się nie skompiluje', B: 'Nadklasa nie zostanie przygotowana', C: 'Poleci wyjątek', D: 'Kompilator dopisze super()', w: 'Bez argumentów, więc nadklasa musi mieć taki konstruktor. Dlatego w prostych przykładach super() w ogóle nie widać.' },
    13: { q: 'Animal ma tylko konstruktor Animal(String name). Klasa Dog extends Animal jest pusta. Co się stanie?', A: 'Kod się nie skompiluje', B: 'name będzie null', C: 'Wyjątek przy new Dog()', D: 'Zadziała normalnie', w: 'Dog dostaje pusty konstruktor z super(), a takiego w Animal nie ma. Błąd wygląda dziwnie, bo wskazuje klasę, w której nic nie napisano.' },
    14: { q: 'Co robi super(name) w konstruktorze Dog?', A: 'Tworzy osobny obiekt Animal', B: 'Ustawia pole o nazwie super', C: 'Uruchamia konstruktor Animal na tym samym obiekcie', D: 'Woła metodę name() z Animal', w: 'Obiekt jest jeden i ma pola z obu klas. Animal wypełnia swoją część, Dog swoją.' },
    15: { q: 'Animal ma prywatne pole name i konstruktor Animal(String name). Jak Dog ma ustawić imię?', A: 'this.name = name', B: 'super.name = name', C: 'Animal.name = name', D: 'super(name)', w: 'Pole jest prywatne, więc A i B się nie skompilują. Konstruktor nadklasy ma do niego dostęp i przy okazji może sprawdzić dane.' },
    16: { q: 'Co wypisze:', kod: M('class Vehicle { Vehicle() { System.out.print("V "); } }\nclass Car extends Vehicle { Car() { System.out.print("C "); } }\nclass ElectricCar extends Car { ElectricCar() { System.out.print("E "); } }', 'new ElectricCar();'), A: 'E', B: 'V C E', C: 'E C V', D: 'C E', w: 'Każdy konstruktor najpierw woła super(), a dopiero potem wypisuje swoje. Zaczyna więc E, ale kończy pierwszy V.' },
    17: { q: 'Konstruktor A() ma this(5), a konstruktor A(int x) ma super(x). Czy nadklasa zostanie przygotowana przy new A()?', A: 'Tak, dokładnie raz', B: 'Tak, dwa razy', C: 'Nie', D: 'Kod się nie skompiluje', w: 'A() oddaje sprawę do A(int), a dopiero ten woła super. Dlatego w jednym konstruktorze nie może być obu naraz.' },
    18: { q: 'Kto pierwszy skończy pracę przy new Dog(), gdy Dog extends Animal?', A: 'Konstruktor Dog', B: 'Konstruktor Object', C: 'Konstruktor Animal', D: 'Wszystkie razem', w: 'Łańcuch super() dochodzi aż do Object i dopiero stamtąd wraca: Object, Animal, Dog.' },
    19: { q: 'Co wypisze:', kod: M('class Animal {\n    Animal() { opis(); }\n    void opis() { System.out.println("zwierzę"); }\n}\nclass Dog extends Animal {\n    String rasa = "labrador";\n    @Override void opis() { System.out.println(rasa); }\n}', 'new Dog();'), A: 'zwierzę', B: 'labrador', C: 'Błąd kompilacji', D: 'null', w: 'Działa wersja z Dog, ale pole rasa nie dostało jeszcze wartości: Animal jest przygotowywane wcześniej. Nie wołaj w konstruktorze metod, które można nadpisać.' },
    20: { q: 'Dlaczego nadklasa jest przygotowywana przed podklasą?', A: 'Bo podklasa może korzystać z jej pól', B: 'Bo jest zapisana wyżej w pliku', C: 'Bo ma krótszy konstruktor', D: 'Bo tak jest szybciej', w: 'Konstruktor Dog może np. od razu wypisać name. Gdyby było odwrotnie, zobaczyłby null.' },
    21: { q: 'Co daje @Override?', A: 'Tworzy nową metodę', B: 'Przyspiesza wywołanie', C: 'Kompilator sprawdza, czy naprawdę coś nadpisujesz', D: 'Ukrywa metodę z nadklasy', w: 'Metoda nadpisze się i bez tego, jeśli zapis się zgadza. Adnotacja chroni przed sytuacją, gdy się nie zgadza, a ty o tym nie wiesz.' },
    22: { q: 'Animal ma displayInfo(). W Dog napisano @Override void displayinfo(). Co się stanie?', A: 'Metoda zostanie nadpisana', B: 'Kod się nie skompiluje', C: 'Dog będzie miał obie metody', D: 'Wyjątek przy wywołaniu', w: 'Java rozróżnia wielkość liter. Bez @Override wyszłoby C i nikt by cię nie ostrzegł.' },
    23: { q: 'Animal ma eat(). W Dog dodano eat(String co). Co to jest?', A: 'Nadpisanie', B: 'Błąd kompilacji', C: 'Przeciążenie: Dog ma obie metody', D: 'Ukrycie metody', w: 'Inne parametry to inna metoda. Nadpisanie wymaga tej samej nazwy i tych samych parametrów.' },
    24: { q: 'Co wypisze:', kod: M('class Animal {\n    void glos() { System.out.println("..."); }\n}\nclass Dog extends Animal {\n    @Override void glos() { System.out.println("Hau"); }\n}', 'Animal a = new Dog();\na.glos();'), A: '...', B: 'Hau', C: '... Hau', D: 'Błąd kompilacji', w: 'Zmienna mówi, co wolno wywołać, a obiekt, co się wykona. Obiekt jest psem.' },
    25: { q: 'Animal ma metodę Animal create(). Co może zwracać nadpisana wersja w Dog?', A: 'Tylko Animal', B: 'Dowolny typ', C: 'Object', D: 'Animal albo Dog', w: 'Kto czeka na zwierzę, z psa też się ucieszy. Object odpada, bo mógłby się okazać czymkolwiek.' },
    26: { q: 'Metoda w nadklasie jest public. Jaka może być w podklasie?', A: 'private', B: 'protected', C: 'Bez modyfikatora', D: 'Tylko public', w: 'Zawęzić nie wolno, bo zmienna typu nadklasy nadal obiecuje metodę dla wszystkich. Rozszerzyć można, np. z protected na public.' },
    27: { q: 'Co znaczy final przy metodzie?', A: 'Podklasa nie może jej nadpisać', B: 'Można ją wywołać raz', C: 'Zwraca stałą', D: 'Nie widać jej w podklasie', w: 'Podklasa dalej jej używa, tylko nie zmienia. Pasuje np. do metody, która sprawdza hasło.' },
    28: { q: 'Metoda w nadklasie ma throws IOException. Co wolno w nadpisanej wersji?', A: 'throws Exception', B: 'throws SQLException', C: 'Nie dodawać throws wcale', D: 'throws Throwable', w: 'Podklasa może rzucać mniej, a nie więcej. Kto napisał catch (IOException e), nie jest gotowy na nic szerszego.' },
    29: { q: 'Animal ma konstruktor Animal(String). Czy new Dog("Rex") zadziała, jeśli klasa Dog jest pusta?', A: 'Tak, konstruktor się dziedziczy', B: 'Tak, jeśli jest public', C: 'Tak, ale name będzie null', D: 'Nie, konstruktory się nie dziedziczą', w: 'Trzeba napisać Dog(String name) { super(name); }. Konstruktor Animal nie wie nic o polach psa, więc nie może go w pełni przygotować.' },
    30: { q: 'Programista napisał w swojej klasie boolean equals(Osoba o), bez @Override. Co się stanie w kolekcjach?', A: 'Zadziała jego wersja', B: 'Kod się nie skompiluje', C: 'Kolekcje użyją starego equals(Object)', D: 'Poleci wyjątek', w: 'Inny parametr, więc powstała druga metoda. Lista woła equals(Object). @Override pokazałoby ten błąd od razu.' },
    31: { q: 'Jak w nadpisanej metodzie describe() wywołać wersję z nadklasy?', A: 'describe()', B: 'super.describe()', C: 'Animal.describe()', D: 'super()', w: 'Samo describe() zawoła tę samą metodę w kółko, aż do StackOverflowError. super() działa tylko w konstruktorze.' },
    32: { q: 'Co wypisze:', kod: M('class Animal {\n    void info() { System.out.print("imię "); }\n}\nclass Dog extends Animal {\n    @Override void info() {\n        System.out.print("rasa ");\n        super.info();\n    }\n}', 'new Dog().info();'), A: 'imię rasa', B: 'rasa imię', C: 'rasa', D: 'imię', w: 'W zwykłej metodzie super.info() może stać gdziekolwiek, więc to ty decydujesz o kolejności. Reguła pierwszej linii dotyczy konstruktora.' },
    33: { q: 'Animal ma prywatne pole name. Czy obiekt Dog ma je w sobie?', A: 'Tak, ale Dog nie sięgnie do niego wprost', B: 'Tak i może je zmieniać wprost', C: 'Nie, pola prywatne znikają', D: 'Tylko gdy jest final', w: 'Metoda getName() z Animal działa na psie, więc pole musi tam być. Zakryta jest nazwa, a nie dane.' },
    34: { q: 'Pole ma być dostępne w podklasach z innych pakietów, ale nie dla wszystkich. Co wpisać?', A: 'private', B: 'public', C: 'protected', D: 'Nic', w: 'Uwaga: protected widzi też cały pakiet. Bez modyfikatora podklasa z innego pakietu pola nie zobaczy.' },
    35: { q: 'Animal ma static void info(). Czy Dog.info() zadziała, jeśli Dog jej nie ma?', A: 'Tak, wykona wersję z Animal', B: 'Nie, static się nie dziedziczy', C: 'Tak, ale tylko na obiekcie', D: 'Nie, poleci wyjątek', w: 'Metody static też się dziedziczą. Nie da się ich tylko nadpisać: taka sama metoda w Dog ukryłaby tę z Animal.' },
    36: { q: 'Klasa Dog jest całkiem pusta. Którą metodę mimo to ma jej obiekt?', A: 'run()', B: 'toString()', C: 'compareTo()', D: 'close()', w: 'Dostaje ją od Object, razem z equals(), hashCode() i getClass(). Pozostałe trzeba wziąć z interfejsów.' },
    37: { q: 'Co jest nadklasą klasy zapisanej jako class Foo { }?', A: 'Nic', B: 'Class', C: 'Main', D: 'Object', w: 'Kompilator dopisuje extends Object sam. Dlatego do parametru typu Object można podać dowolny obiekt.' },
    38: { q: 'Animal a = new Dog(); Co zwróci a.getClass().getSimpleName()?', A: 'Animal', B: 'Object', C: 'Dog', D: 'a', w: 'Pytasz obiekt, a on wie, czym jest. Typ zmiennej nie ma tu nic do powiedzenia.' },
    39: { q: 'Co wypisze:', kod: M('class Animal { }\nclass Dog extends Animal { }', 'Animal a = new Animal();\nAnimal d = new Dog();\nSystem.out.println((a instanceof Dog) + " " + (d instanceof Animal));'), A: 'true true', B: 'false true', C: 'true false', D: 'false false', w: 'Każdy pies jest zwierzęciem, ale nie każde zwierzę jest psem. instanceof działa tylko w górę drabinki.' },
    40: { q: 'Pole w Animal nie ma modyfikatora. Dog leży w innym pakiecie. Czy użyje pola wprost?', A: 'Nie, dziedziczenie tu nie pomaga', B: 'Tak, bo dziedziczy', C: 'Tak, ale tylko odczyta', D: 'Tak, przez super', w: 'Brak modyfikatora znaczy: tylko ten sam pakiet. super też nie obchodzi tej reguły.' },
    41: { q: 'Czym jest Animal a = new Dog();?', A: 'Rzutowaniem w górę', B: 'Rzutowaniem w dół', C: 'Kopiowaniem psa', D: 'Zamianą psa na zwierzę', w: 'Zmienia się tylko to, jak patrzysz na obiekt. Pies dalej ma rasę, choć przez zmienną a jej nie zobaczysz.' },
    42: { q: 'Czy przy Animal a = dog; trzeba napisać (Animal)?', A: 'Tak', B: 'Nie, pies zawsze jest zwierzęciem', C: 'Tylko gdy Animal jest abstrakcyjna', D: 'Tylko w tablicy', w: 'Nic nie może pójść źle, więc kompilator o nic nie pyta. Nawias jest potrzebny w drugą stronę.' },
    43: { q: 'Animal a = new Dog(); a Dog ma metodę bark(). Jak ją wywołać?', A: 'a.bark()', B: 'Dog.bark(a)', C: '((Dog) a).bark()', D: 'super.bark()', w: 'Zmienna typu Animal nie zna bark(), więc A się nie skompiluje. Rzutowanie mówi: wiem, że to pies.' },
    44: { q: 'Animal a = new Cat(); Dog d = (Dog) a; Co się stanie?', A: 'd będzie null', B: 'Kod się nie skompiluje', C: 'ClassCastException', D: 'Kot zamieni się w psa', w: 'Kompilator dopuszcza to, bo w zmiennej Animal mógłby być pies. Prawda wychodzi dopiero w czasie działania.' },
    45: { q: 'Jak bezpiecznie potraktować Animal a jako psa?', A: 'Dog d = a;', B: 'Dog d = (Dog) a; i liczyć na szczęście', C: 'if (a == Dog)', D: 'if (a instanceof Dog d)', w: 'Sprawdza i od razu daje gotową zmienną d. Dla null warunek jest fałszywy, więc osobnego sprawdzania nie trzeba.' },
    46: { q: 'Tablica Animal[] ma psa i kota, a pętla woła a.makeSound(). Kto decyduje, jaki będzie dźwięk?', A: 'Obiekt w danej komórce', B: 'Typ tablicy', C: 'Pierwszy element', D: 'Kompilator', w: 'Kompilator sprawdził tylko, że każde zwierzę ma makeSound(). Wyboru wersji dokonuje JVM przy każdym obrocie pętli.' },
    47: { q: 'Po co trzymać koła i prostokąty w jednej tablicy Shape[]?', A: 'Zajmą mniej pamięci', B: 'Same się posortują', C: 'Jedna pętla policzy pole każdej figury', D: 'Inaczej się nie da', w: 'Dodasz trójkąt i pętla zostanie bez zmian. Bez wspólnego typu trzeba by osobnej tablicy na każdą figurę.' },
    48: { q: 'Co wypisze:', kod: M('class Animal { }\nclass Dog extends Animal { String rasa = "mops"; }', 'Animal a = new Dog();\nif (a instanceof Dog d) System.out.println(d.rasa);\nelse System.out.println("inne");'), A: 'mops', B: 'inne', C: 'null', D: 'Błąd kompilacji', w: 'Zmienna d powstaje tylko wtedy, gdy warunek jest prawdziwy. Działa od Javy 16 i zastępuje osobną linię z rzutowaniem.' },
    49: { q: 'Metoda feed(Animal a) dostała psa. Co wolno jej wywołać na a bez rzutowania?', A: 'Wszystkie metody psa', B: 'Nic', C: 'Tylko metody static', D: 'Metody znane klasie Animal', w: 'Metoda obiecała obsłużyć każde zwierzę, więc nie może liczyć na bark(). Jeśli jej potrzebuje, niech przyjmuje Dog.' },
    50: { q: 'Program obsługuje Shape[] pętlą z area(). Dochodzi klasa Star. Co zmienić w pętli?', A: 'Dodać if dla gwiazdy', B: 'Zmienić typ tablicy', C: 'Nic', D: 'Dodać rzutowanie', w: 'Wystarczy, że Star extends Shape i ma area(). To główny zysk z polimorfizmu, tematu następnej lekcji.' },
    51: { q: 'Shape jest abstract. Który zapis się skompiluje?', A: 'Shape s = new Circle(3);', B: 'Shape s = new Shape();', C: 'Circle c = new Shape();', D: 'new Shape().area();', w: 'Zmienna może mieć typ abstrakcyjny, a obiekt nie. „Figura w ogóle” nie ma wzoru na pole.' },
    52: { q: 'Podklasa nie ma jednej z metod abstrakcyjnych nadklasy. Co wtedy?', A: 'Metoda nic nie zrobi', B: 'Metoda zwróci null', C: 'Podklasa też musi być abstract', D: 'Wyjątek przy wywołaniu', w: 'Kompilator nie wypuści klasy z dziurą. Brak wyjdzie od razu, a nie dopiero u klienta.' },
    53: { q: 'Klasa abstrakcyjna ma pole color. Kto wywoła jej konstruktor?', A: 'Podklasa przez super(color)', B: 'Nikt, nie może go mieć', C: 'Ty, przez new', D: 'Metoda main', w: 'Zakaz dotyczy samego new Shape(...). Część wspólną koła i tak ktoś musi przygotować.' },
    54: { q: 'Jak wygląda metoda abstrakcyjna?', A: 'abstract double area() { }', B: 'abstract double area();', C: 'double area() { return 0; }', D: 'abstract area();', w: 'Średnik zamiast klamer: tu nie ma nawet pustego kodu. Wersja C to zwykła metoda, o której nadpisaniu łatwo zapomnieć.' },
    55: { q: 'W Template metoda run() woła step1(), step2(), step3() i jest final. Co to gwarantuje?', A: 'Że kroki są szybkie', B: 'Że podklasa nie zmieni kolejności kroków', C: 'Że kroków nie da się nadpisać', D: 'Że run() działa raz', w: 'Same kroki zostają otwarte, zamknięta jest tylko kolejność. Jak przepis: wybierasz nadzienie, ale pieczesz na końcu.' },
    56: { q: 'Klasa jest abstract, choć nie ma żadnej metody abstrakcyjnej. Co to daje?', A: 'Nikt nie utworzy jej przez new', B: 'Błąd kompilacji', C: 'Nikt nie może po niej dziedziczyć', D: 'Jej metody stają się puste', w: 'Używa się tego dla klas, które są tylko wspólną bazą. Dziedziczenie blokuje inne słowo: final.' },
    57: { q: 'Metoda getFee() ma if dla każdego rodzaju płatności. Co poprawi podział na podklasy?', A: 'Program ruszy szybciej', B: 'Nowa płatność to nowa klasa, bez ruszania starych', C: 'Nie trzeba będzie testów', D: 'Zniknie potrzeba getFee()', w: 'Takie if-y zwykle powtarzają się w kilku metodach i o jednym ktoś zapomni. W klasie wszystko o danej płatności leży razem.' },
    58: { q: 'Shape jest abstrakcyjna. Czy abstrakcyjna Polygon może po niej dziedziczyć?', A: 'Nie', B: 'Tak, ale musi mieć area()', C: 'Tylko gdy obie są puste', D: 'Tak, i może zostawić area() następnym', w: 'Dopiero zwykła klasa, np. Rectangle, musi mieć komplet. Polygon może dodać to, co wspólne dla wielokątów.' },
    59: { q: 'Polygon (abstract) napisała area(), a Rectangle extends Polygon jest zwykłą klasą. Czy Rectangle musi pisać area()?', A: 'Nie, dostaje ją od Polygon', B: 'Tak, zawsze', C: 'Tak, ale może być pusta', D: 'Nie, bo ma tylko dwa boki', w: 'Kompilator patrzy, czy wszystkie luki są wypełnione, a nie przez kogo. Nadpisać i tak może.' },
    60: { q: 'Nadklasa ustala kolejność kroków, a podklasy piszą same kroki. Jak nazywa się ten wzorzec?', A: 'Singleton', B: 'Template Method', C: 'Builder', D: 'Adapter', w: 'Po polsku metoda szablonowa. Przykład z tej lekcji: DataProcessor z metodą process().' },
    61: { q: 'Rada „wybieraj kompozycję zamiast dziedziczenia” znaczy w praktyce:', A: 'trzymaj obiekt w polu, zamiast po nim dziedziczyć', B: 'nie używaj extends', C: 'łącz wszystko w jedną klasę', D: 'dziedzicz po wielu klasach', w: 'To rada na wypadek wątpliwości, nie zakaz. Pole łatwo podmienić, a extends wiąże klasy na stałe.' },
    62: { q: 'Klasa na szczycie ma 40 podklas. Zmieniasz w niej jedną metodę. Co ryzykujesz?', A: 'Nic', B: 'Że zepsujesz którąś z podklas', C: 'Że program przestanie się kompilować w 40 miejscach', D: 'Że zmiana zadziała tylko w jednej', w: 'Któraś mogła liczyć na stare zachowanie. Zwykle wszystko się kompiluje, a kłopot widać dopiero w działaniu.' },
    63: { q: 'HashSet.addAll() woła w środku add(). Podklasa liczy elementy w obu metodach. Co wyjdzie po dodaniu 3 rzeczy przez addAll()?', A: '3', B: '0', C: '6', D: '9', w: 'Raz policzy addAll(), a potem trzy razy add(). Dziedzicząc, zależysz od wnętrza cudzej klasy. Z HashSet w polu wyszłoby 3.' },
    64: { q: 'LoggerA extends FileWriterHelper. Co dostaje użytkownik loggera, choć nie powinien?', A: 'Dostęp do prywatnych pól', B: 'Dwa pliki', C: 'Metodę write(), która omija log()', D: 'Drugi konstruktor', w: 'Dziedziczy się wszystko, co publiczne, bez wyboru. Przy polu writer na zewnątrz widać tylko log().' },
    65: { q: 'Bird ma metodę fly(). Pingwin dziedziczy po Bird i rzuca w niej wyjątek. Co jest nie tak?', A: 'Nic, tak się robi', B: 'Wyjątek powinien być prywatny', C: 'fly() powinna być static', D: 'Pingwin nie zastąpi ptaka tam, gdzie program go oczekuje', w: 'Kod, który każe ptakom lecieć, wywróci się na pingwinie. To zasada podstawienia Liskov. Pomaga osobny typ dla latających.' },
    66: { q: 'Square extends Rectangle. Kod ustawia szerokość 5 i wysokość 4, a potem czyta pole. Co wyjdzie dla kwadratu?', A: '16 zamiast 20', B: '20', C: '25 zamiast 20', D: 'Błąd kompilacji', w: 'Ustawienie wysokości na 4 zmieniło też szerokość, bo boki kwadratu są równe. W geometrii kwadrat jest prostokątem, ale zmienny obiekt już się tak nie zachowuje.' },
    67: { q: 'ReportService extends MailSender i w metodzie wysyła maile. Co utrudnia test?', A: 'Nie ma gdzie podać udawanego nadawcy', B: 'Nie da się utworzyć obiektu', C: 'Metoda jest za krótka', D: 'Test nie widzi dziedziczenia', w: 'Wysyłanie jest wrośnięte w klasę. Z polem MailSender sender podasz w teście wersję, która niczego nie wysyła.' },
    68: { q: 'W którym przypadku dziedziczenie jest rozsądne?', A: 'Stos dziedziczy po liście, by mieć add()', B: 'Koło dziedziczy po figurze', C: 'Klient dziedziczy po adresie', D: 'Samochód dziedziczy po kole', w: 'Koło jest figurą i można go użyć wszędzie tam, gdzie figury. Stos z metodami listy pozwalałby wkładać rzeczy w środek.' },
    69: { q: 'Sorter dostaje SortAlgorithm w parametrze. Co można zrobić bez zmiany klasy Sorter?', A: 'Dać mu inny algorytm', B: 'Dodać mu pole', C: 'Zmienić nazwę jego metody', D: 'Nic', w: 'Sorter korzysta z algorytmu, a sam nim nie jest. Ten pomysł nazywa się wzorcem Strategy.' },
    70: { q: 'Jak mają się do siebie dziedziczenie i polimorfizm?', A: 'To dwa słowa na to samo', B: 'Wykluczają się', C: 'Polimorfizm jest starszą nazwą', D: 'Dziedziczenie łączy typy, a polimorfizm wybiera wersję metody', w: 'Najpierw musi być wspólny typ, np. Animal. Dopiero wtedy a.makeSound() może znaczyć co innego dla psa i kota.' },
    71: { q: 'Co wypisze:', kod: M('class A {\n    int x = 1;\n    void print() { System.out.print(x + " "); }\n}\nclass B extends A {\n    int x = 2;\n    @Override void print() { super.print(); System.out.print(x); }\n}', 'new B().print();'), A: '2 2', B: '1 1', C: '2 1', D: '1 2', w: 'Obiekt ma dwa pola x: metoda z A widzi swoje, a metoda z B swoje. Pól się nie nadpisuje, tylko zakrywa. Unikaj takich samych nazw.' },
    72: { q: 'Czego Dog nie dziedziczy po Animal?', A: 'Metod public', B: 'Metod protected', C: 'Metod static', D: 'Konstruktorów', w: 'Każda klasa pisze własne, bo tylko ona wie, jak przygotować swoje pola. Wywołać konstruktor nadklasy można przez super(...).' },
    73: { q: 'Klasa Dog nie ma toString(). Co mniej więcej wypisze System.out.println(dog)?', A: 'Dog{name=Rex}', B: 'null', C: 'Rex', D: 'Dog@1b6d3586', w: 'Tak robi wersja z Object: nazwa klasy, małpa i hashCode szesnastkowo. Nadpisz toString(), a w logach zobaczysz coś użytecznego.' },
    74: { q: 'Nadklasa ma final void run(), a podklasa void run() { }. Co się stanie?', A: 'Wygra podklasa', B: 'Kod się nie skompiluje', C: 'Wygra nadklasa', D: 'Będą dwie metody', w: 'Komunikat: overridden method is final. Usunięcie @Override nic nie zmieni, liczy się nazwa i parametry.' },
    75: { q: 'Czego nie dostaniesz przez implements, a przez extends tak?', A: 'Metod', B: 'Zwykłych pól z danymi obiektu', C: 'Stałych', D: 'Wspólnego typu', w: 'W interfejsie każde pole jest stałą static final. Gotowe metody interfejs może mieć, od Javy 8, ze słowem default.' },
    76: { q: 'Duck ma latać i pływać. Który zapis jest poprawny?', A: 'class Duck extends Flyable, Swimmable', B: 'class Duck extends Flyable extends Swimmable', C: 'class Duck implements Flyable, Swimmable', D: 'class Duck implements Flyable implements Swimmable', w: 'Zakładamy, że oba typy są interfejsami. Wystarczy jedno słowo implements i lista po przecinku.' },
    77: { q: 'Pięć klas w drabince, każda ma describe() z super.describe() na początku. Która linia wypisze się pierwsza?', A: 'Najniższej klasy, RaceCar', B: 'Najwyższej klasy, Vehicle', C: 'Losowa', D: 'Klasy ze środka', w: 'Każda klasa najpierw pyta tę wyżej. Do głosu dochodzi więc najpierw Vehicle, a RaceCar na końcu.' },
    78: { q: 'Folder woła show() na każdym dziecku: pliku albo folderze. Skąd wie, co to jest?', A: 'Sprawdza instanceof', B: 'Z nazwy', C: 'Z rozmiaru', D: 'Nie wie i nie musi', w: 'Każde dziecko samo umie się wypisać. Folder wywoła show() dla swoich dzieci i tak aż do samego dołu.' },
    79: { q: 'Usunięto extends Animal z klasy Cat. Co przestanie działać?', A: 'Animal a = new Cat();', B: 'new Cat()', C: 'Metody napisane w Cat', D: 'Nic', w: 'Nawet jeśli Cat ma identyczne metody, dla Javy nie jest już zwierzęciem. Liczy się zapisany związek, a nie podobieństwo.' },
    80: { q: 'Dwie klasy mają takie samo pole name, ale nic poza tym ich nie łączy: Produkt i Ulica. Co zrobić?', A: 'Wspólna nadklasa MaNazwe', B: 'Produkt extends Ulica', C: 'Zostawić osobno', D: 'Połączyć w jedną klasę', w: 'Jedna wspólna linijka to za mało. Gdy ulica dostanie kod pocztowy, produkt nie powinien o tym wiedzieć.' },
    81: { q: 'WindowsFactory tworzy przycisk i pole tekstowe. Przed czym chroni taka fabryka?', A: 'Przed błędem kompilacji', B: 'Przed zbyt dużą liczbą obiektów', C: 'Przed null', D: 'Przed pomieszaniem stylów różnych systemów', w: 'Wybierasz fabrykę raz, a ona pilnuje, by wszystko pasowało. Ten wzorzec to Abstract Factory.' },
    82: { q: 'Plik (Leaf) i folder (Composite) dziedziczą po Component. Co to daje?', A: 'Plik może mieć dzieci', B: 'W folderze można trzymać i pliki, i foldery', C: 'Mniej klas', D: 'Pliki zapisują się na dysku', w: 'Tablica Component[] przyjmie jedno i drugie, więc drzewo może być dowolnie głębokie.' },
    83: { q: 'Chcesz dodać MergeSort do programu z klasami SortAlgorithm i Sorter. Co piszesz?', A: 'Nowy if w klasie Sorter', B: 'Klasę MergeSort extends SortAlgorithm', C: 'Klasę MergeSort extends Sorter', D: 'Nową wersję BubbleSort', w: 'Sorter zna tylko wspólny typ, więc przyjmie ją bez zmian. MergeSort jest algorytmem, a nie kimś, kto algorytmu używa.' },
    84: { q: 'CreditCard i PayPal mają ten sam limit kwoty. Gdzie go zapisać w systemie płatności?', A: 'W klasie pośredniej OnlinePayment', B: 'W obu klasach', C: 'W PaymentMethod', D: 'W main', w: 'Wspólne dla gałęzi, więc na jej szczycie. W PaymentMethod limit objąłby też gotówkę.' },
    85: { q: 'Kto w DataProcessor woła metodę filter() z podklasy EvenFilter?', A: 'Metoda main', B: 'Sama podklasa', C: 'Konstruktor', D: 'Metoda process() z nadklasy', w: 'Kod ogólny woła szczegółowy, a nie odwrotnie. Tak działają frameworki: ty piszesz metodę, a Spring ją wywołuje.' },
    86: { q: 'Klasa implementuje dwa interfejsy i oba mają taką samą metodę default. Co się stanie?', A: 'Kompilator każe napisać własną wersję', B: 'Wygra pierwszy interfejs', C: 'Wykonają się obie', D: 'Wygra drugi interfejs', w: 'Java nie zgaduje. W swojej wersji możesz wskazać wybraną: Flyable.super.start().' },
    87: { q: 'Która klasa używa kompozycji?', A: 'class Car { Engine engine; }', B: 'class Car extends Engine { }', C: 'class Car implements Engine { }', D: 'abstract class Car { }', w: 'Silnik jest polem, więc można go wymienić nawet w trakcie działania programu. Nadklasy wymienić się nie da.' },
    88: { q: 'Metoda sort() ma switch z pięcioma algorytmami. Co zyskasz, robiąc z nich klasy?', A: 'Szybsze sortowanie', B: 'Mniej plików', C: 'Brak potrzeby testów', D: 'Każdy algorytm można zmieniać i testować osobno', w: 'Klas będzie więcej, ale małych. Przy dwóch prostych przypadkach switch bywa jednak czytelniejszy.' },
    89: { q: 'Ile zwróci evaluate() dla MulExpr(AddExpr(3, 4), AddExpr(2, 5))?', A: '19', B: '16', C: '49', D: '14', w: '(3 + 4) * (2 + 5) = 7 * 7. Każdy węzeł najpierw pyta dzieci o wynik. 16 wyszłoby bez nawiasów: 3 + 4 * 2 + 5.' },
    90: { q: 'Co łączy wzorce z tej lekcji: Strategy, Composite, Template Method?', A: 'Mają jeden obiekt', B: 'Kod woła metodę wspólnego typu, a wersję wybiera obiekt', C: 'Nie używają klas', D: 'Wymagają metod static', w: 'Różnią się celem, a pod spodem mają ten sam mechanizm. Dlatego warto dobrze zrozumieć nadpisywanie, zanim zaczniesz uczyć się nazw.' },
    91: { q: 'Media[] items, a w items[0] jest Movie z metodą play(). Dlaczego items[0].play() się nie kompiluje?', A: 'Bo play() jest prywatna', B: 'Bo tablica jest pusta', C: 'Bo klasa Media nie ma play()', D: 'Bo Movie jest final', w: 'Kompilator zna tylko typ tablicy. Skoro każde medium da się odtworzyć, najlepiej dodać abstrakcyjne play() do Media i pozbyć się rzutowania.' },
    92: { q: 'Karta zwraca opłatę 2%, a gotówka 0, choć obie nadpisują getFee(). Czy to błąd?', A: 'Tak, wynik musi być taki sam', B: 'Tak, gotówka powinna zwrócić null', C: 'Nie, wspólne jest pytanie, a nie odpowiedź', D: 'Nie, bo gotówka nie dziedziczy', w: 'Kod sumujący opłaty nie pyta, z czym ma do czynienia. Zero to pełnoprawna odpowiedź, więc nie wymaga osobnego if.' },
    93: { q: 'getFee() w nadklasie zwraca 0 i nie jest abstract. W nowej klasie Crypto o niej zapomniano. Co się stanie?', A: 'Kod się nie skompiluje', B: 'Wyjątek przy płatności', C: 'Opłata po cichu wyniesie 0', D: 'Opłata będzie null', w: 'Nikt nie zauważy, aż księgowość policzy pieniądze. Z abstract kompilator przypomni o metodzie od razu.' },
    94: { q: 'Kilka klas ma wspólne pola i część wspólnego kodu. Co wybrać?', A: 'Interfejs', B: 'Klasę abstrakcyjną', C: 'Klasę final', D: 'Same metody static', w: 'Interfejs nie przechowa pól obiektu. Gdy wspólne są tylko nazwy metod, lżejszy będzie właśnie interfejs.' },
    95: { q: 'Konstruktor Paladin ma 5 parametrów, z czego 4 tylko przekazuje wyżej. O czym to świadczy?', A: 'O błędzie w Javie', B: 'O braku słowa static', C: 'O głębokiej drabince klas', D: 'O zbyt małej liczbie pól', w: 'Nowe pole w Character oznacza poprawkę we wszystkich konstruktorach niżej. Pomaga płytsza drabinka albo jeden obiekt Stats w parametrze.' },
    96: { q: 'Co wypisze:', kod: M('class Animal {\n    String typ = "zwierzę";\n    String typ() { return "zwierzę"; }\n}\nclass Dog extends Animal {\n    String typ = "pies";\n    @Override String typ() { return "pies"; }\n}', 'Animal a = new Dog();\nSystem.out.println(a.typ + " " + a.typ());'), A: 'pies pies', B: 'zwierzę zwierzę', C: 'pies zwierzę', D: 'zwierzę pies', w: 'Metodę wybiera obiekt, a pole typ zmiennej. To kolejny powód, by pola trzymać prywatne i używać metod.' },
    97: { q: 'Dlaczego do List<Object> można włożyć i napis, i psa?', A: 'Bo lista zamienia je na tekst', B: 'Bo mają te same pola', C: 'Bo każda klasa dziedziczy po Object', D: 'Bo lista nie sprawdza typów', w: 'Po wyjęciu masz jednak tylko metody z Object, np. toString(). Dlatego zwykle lepsza jest lista z konkretnym typem.' },
    98: { q: 'Trzy gotowe klasy mają te same pola i metody, a każda jest pojazdem. Co zrobić?', A: 'Nic, kopie są wygodne', B: 'Usunąć dwie z nich', C: 'Połączyć je w jedną z polem typ', D: 'Wydzielić nadklasę Vehicle', w: 'Najpierw zobaczyłeś, co się naprawdę powtarza, a potem to przeniosłeś. IDE ma do tego gotowe polecenie Extract Superclass.' },
    99: { q: 'Masz jedną klasę Invoice i pomysł na nadklasę Document „na przyszłość”. Co wybrać?', A: 'Poczekać na drugi dokument', B: 'Napisać Document od razu', C: 'Zrobić z Invoice klasę final', D: 'Napisać od razu trzy poziomy', w: 'Z jednego przykładu nie widać, co jest wspólne. Wydzielić nadklasę później jest łatwo, a cofnąć złą trudno.' },
    100: { q: 'Stack w Javie dziedziczy po Vector i ma przez to metodę add(0, x). Co w tym złego?', A: 'Można włożyć coś na dno stosu', B: 'Stos jest za szybki', C: 'Nie działa push()', D: 'Nic', w: 'Dziedziczono dla gotowego kodu, choć stos nie jest listą. Tego błędu nie da się już cofnąć, więc dokumentacja poleca zamiast Stack klasę ArrayDeque.' },
  },
  grafiki: [
    { plik: 'q-pola', pytania: [14, 33, 41], svg: ['pamiec', {
      title: 'Jeden obiekt, dwie zmienne',
      alt: 'Zmienne typu Animal i Dog wskazują ten sam obiekt, który ma pola z obu klas.',
      vars: [{ name: 'Animal a', to: 0, row: 0 }, { name: 'Dog d', to: 0, row: 1 }],
      objects: [{ name: 'Dog', lines: ['z Animal: name, age', 'z Dog: breed'], tone: 'net', row: 0 }],
      note: 'Przez a nie zobaczysz breed, ale pole nadal tam jest.' }] },
    { plik: 'q-lancuch', pytania: [16, 18, 20], svg: ['osCzasu', {
      title: 'new ElectricCar()',
      alt: 'Konstruktory wołają się w górę, a kończą pracę od najwyższej klasy do najniższej.',
      actors: ['ElectricCar', 'Car', 'Vehicle'],
      steps: [{ who: 0, text: 'super', tone: 'brak' }, { who: 1, text: 'super', tone: 'brak' }, { who: 2, text: 'V', tone: 'ok' }, { who: 1, text: 'C', tone: 'host' }, { who: 0, text: 'E', tone: 'net' }],
      note: 'Zaczyna najniższa klasa, ale jej kod wykona się ostatni.' }] },
    { plik: 'q-null', pytania: [19], svg: ['osCzasu', {
      title: 'Dlaczego rasa jest null',
      alt: 'Konstruktor Animal woła metodę opis z klasy Dog, zanim pole rasa dostanie wartość.',
      actors: ['Animal', 'Dog'],
      steps: [{ who: 0, text: 'konstr.', tone: 'host' }, { who: 1, text: 'opis()', tone: 'no' }, { who: 1, text: 'rasa =', tone: 'net' }, { who: 1, text: 'konstr.', tone: 'net' }],
      note: 'Krok 2 czyta pole, które wypełni dopiero krok 3.' }] },
    { plik: 'q-rzutowanie', pytania: [39, 42, 43, 44, 45], svg: ['warstwy', {
      title: 'W górę zawsze, w dół czasem',
      alt: 'Przypisanie psa do zmiennej Animal zawsze działa, a rzutowanie na Dog tylko wtedy, gdy obiekt jest psem.',
      rows: [{ name: 'Animal a = dog', desc: 'pies jest zwierzęciem', tag: 'zawsze', tone: 'ok' }, { name: '(Dog) a, w a pies', desc: 'obiekt naprawdę jest psem', tag: 'działa', tone: 'ok' }, { name: '(Dog) a, w a kot', desc: 'kompiluje się, pada w działaniu', tag: 'wyjątek', tone: 'no' }],
      note: 'Zapis if (a instanceof Dog d) wpuści tylko drugi przypadek.' }] },
    { plik: 'q-pole-metoda', pytania: [24, 46, 71, 96], svg: ['warstwy', {
      title: 'Animal a = new Dog();',
      alt: 'O wersji metody decyduje obiekt, a o polu i metodzie static decyduje typ zmiennej.',
      rows: [{ name: 'a.metoda()', desc: 'decyduje obiekt', tag: 'z Dog', tone: 'ok' }, { name: 'a.pole', desc: 'decyduje typ zmiennej', tag: 'z Animal', tone: 'host' }, { name: 'a.metodaStatic()', desc: 'decyduje typ zmiennej', tag: 'z Animal', tone: 'host' }],
      note: 'Polimorfizm dotyczy tylko zwykłych metod.' }] },
    { plik: 'q-wyrazenie', pytania: [89], svg: ['przeplyw', {
      title: 'Wynik idzie od liści do korzenia',
      alt: 'Najpierw obie sumy dają po 7, a potem mnożenie daje 49.',
      steps: [{ code: '3 + 4', lines: ['AddExpr', '= 7'], tone: 'net' }, { code: '2 + 5', lines: ['AddExpr', '= 7'], tone: 'net' }, { code: '7 * 7', lines: ['MulExpr', '= 49'], tone: 'ok' }],
      note: 'Nawiasów nie trzeba, bo kolejność wynika z kształtu drzewa.' }] },
    { plik: 'q-jest-ma', pytania: [3, 9, 61, 68, 87], svg: ['warstwy', {
      title: 'Jest czy ma?',
      alt: 'Związek „jest” zapisuje się przez extends, a związek „ma” przez pole.',
      rows: [{ name: 'Kot, zwierzę', desc: 'kot jest zwierzęciem', tag: 'extends', tone: 'ok' }, { name: 'Koło, figura', desc: 'koło jest figurą', tag: 'extends', tone: 'ok' }, { name: 'Samochód, silnik', desc: 'samochód ma silnik', tag: 'pole', tone: 'net' }, { name: 'Klient, adres', desc: 'klient ma adres', tag: 'pole', tone: 'net' }],
      note: 'Masz wątpliwość? Zacznij od pola.' }] },
    { plik: 'q-kwadrat', pytania: [66], svg: ['przeplyw', {
      title: 'Kwadrat udający prostokąt',
      alt: 'Ustawienie wysokości na 4 zmienia też szerokość, więc pole wynosi 16 zamiast 20.',
      steps: [{ code: 'szer = 5', lines: ['kwadrat', '5 x 5'], tone: 'net' }, { code: 'wys = 4', lines: ['kwadrat', '4 x 4'], tone: 'host' }, { code: 'pole', lines: ['jest 16', 'miało być 20'], tone: 'no' }],
      note: 'Kod napisany dla prostokąta nie spodziewa się drugiej zmiany.' }] },
  ],
};
