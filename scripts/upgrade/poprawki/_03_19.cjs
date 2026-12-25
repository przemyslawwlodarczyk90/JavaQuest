// 03/19 Comparable i Comparator
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const OSOBA = 'record Osoba(String imie, int wiek) { }';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Żeby coś posortować, Java musi wiedzieć, co jest mniejsze. Możesz to zapisać w samej klasie (`Comparable`) albo osobno, obok niej (`Comparator`). Po tej lekcji będziesz wiedzieć, co kiedy wybrać.' },
    { naglowek: 'Czym różnią się Comparable i Comparator', tekst: '`Comparable` klasa bierze na siebie. Metoda `compareTo(inny)` odpowiada: „jak mam się do tamtego?”. Klasa ma tylko jeden taki porządek, zwany naturalnym.\n\n`Comparator` to osobny obiekt. Metoda `compare(a, b)` porównuje dwa podane elementy. Takich obiektów możesz mieć, ile chcesz.\n\nObie metody zwracają liczbę. Ważny jest tylko jej znak: ujemna znaczy „pierwszy wcześniej”, dodatnia „pierwszy później”, zero „remis”.' },
    { naglowek: 'Comparable jako metryka wbudowana w produkt, Comparator jako zewnętrzna miarka', nowyNaglowek: 'Metka i miarka', tekst: '`Comparable` jest jak numer wydrukowany na metce: jeden i zawsze ten sam. `Comparator` jest jak miarka, którą przykładasz sam. Raz mierzysz wagę, raz wysokość, a produkt się nie zmienia.' },
    { naglowek: 'Gdzie każdy mechanizm jest używany automatycznie', nowyNaglowek: 'Kto z czego korzysta', tekst: 'Zasada jest wszędzie taka sama. Podałeś `Comparator`? Liczy się on. Nie podałeś? Java użyje `compareTo()`.', kod: `Collections.sort(lista)              // compareTo()
Collections.sort(lista, komparator)  // komparator
new TreeSet<>()                      // compareTo()
new TreeSet<>(komparator)            // komparator
// tak samo TreeMap, PriorityQueue, Collections.max() i min()`, grafika: { plik: 'kto-decyduje', svg: ['warstwy', {
      title: 'Osoba ma compareTo() po imieniu',
      alt: 'Sortowanie bez argumentu układa po imieniu, z komparatorem wieku po wieku. Klasa bez Comparable i bez komparatora się nie posortuje.',
      rows: [{ name: 'sort(lista)', desc: 'nic nie podano, działa compareTo()', tag: 'po imieniu', tone: 'net' }, { name: 'sort(lista, wiek)', desc: 'komparator zastępuje compareTo()', tag: 'po wieku', tone: 'vio' }, { name: 'bez Comparable', desc: 'i bez komparatora', tag: 'nie da się', tone: 'no' }],
      note: 'Obu sposobów naraz Java nie miesza.' }] } },
    { naglowek: 'Comparable — naturalne porządkowanie', nowyNaglowek: 'Comparable w klasie', tekst: 'Dopisz `implements Comparable<Osoba>` i metodę `compareTo`. W środku zwykle oddajesz pracę gotowemu porównaniu, np. napisów.', kod: `record Osoba(String imie, int wiek) implements Comparable<Osoba> {
    @Override
    public int compareTo(Osoba inna) {
        return imie.compareTo(inna.imie);
    }
}

List<Osoba> osoby = new ArrayList<>(List.of(new Osoba("Ola", 30), new Osoba("Adam", 45)));
Collections.sort(osoby);
System.out.println(osoby.get(0).imie()); // Adam` },
    { naglowek: 'Comparator — wiele niestandardowych porządków tej samej klasy', nowyNaglowek: 'Comparator obok klasy', tekst: 'Te same osoby ułożysz też po wieku, bez zmiany klasy. Komparatory składa się z gotowych metod:\n\n- `comparing(Osoba::imie)`: według tej wartości,\n- `comparingInt(Osoba::wiek)`: dla liczb,\n- `thenComparing(...)`: gdy poprzednie dało remis,\n- `reversed()`: odwróć wszystko, co stoi przed nim.', kod: `osoby.sort(Comparator.comparingInt(Osoba::wiek).reversed()
        .thenComparing(Osoba::imie));
System.out.println(osoby.get(0).imie()); // Adam, bo najstarszy` },
    { naglowek: 'Co dzieje się, gdy klasa MA Comparable, a sortujesz z Comparatorem', nowyNaglowek: 'Gdy są oba naraz', tekst: 'Podany `Comparator` całkowicie zastępuje `compareTo()`. Nie jest dodatkiem i nie rozstrzyga remisów po swojemu: przy remisie elementy zostają w dotychczasowej kolejności.\n\nJeśli przy remisie ma decydować porządek z klasy, dopisz `thenComparing(Comparator.naturalOrder())`.' },
    { naglowek: 'Integer.compare() zamiast ręcznego odejmowania', nowyNaglowek: 'Nie odejmuj', tekst: 'Zapis `a - b` wygląda sprytnie, ale dla dużych liczb wynik nie mieści się w `int` i zmienia znak. `2_000_000_000 - (-2_000_000_000)` daje liczbę ujemną.\n\nUżywaj `Integer.compare(a, b)`, `Long.compare(a, b)` i `Double.compare(a, b)`.', grafika: { plik: 'odejmowanie', svg: ['przeplyw', {
      title: 'Porównaj 2 000 000 000 i -2 000 000 000',
      alt: 'Prawdziwa różnica to 4 miliardy, int mieści około 2,1 miliarda, więc wychodzi liczba ujemna i zła kolejność.',
      steps: [{ code: 'a - b', lines: ['prawdziwy wynik:', '4 000 000 000'], tone: 'net' }, { code: 'int', lines: ['mieści najwyżej', '2 147 483 647'], tone: 'host' }, { code: '-294967296', lines: ['wynik się', 'przekręcił'], tone: 'no' }, { code: 'a przed b', lines: ['a jest większe,', 'więc źle'], tone: 'no' }],
      note: 'Integer.compare(a, b) da liczbę dodatnią, czyli dobrą odpowiedź.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Daty, liczby i napisy mają `Comparable`, dlatego sortują się od razu.\n- Lista w sklepie: po cenie, ocenie, nazwie. Każdy przycisk to inny `Comparator`.\n- Klasa z cudzej biblioteki: kodu nie zmienisz, więc zostaje `Comparator`.' },
    { naglowek: 'Pułapka: brak spójności między equals() a compareTo()', nowyNaglowek: 'Pułapka: remis znaczy „to samo”', tekst: '`TreeSet` i `TreeMap` nie pytają `equals()`. Gdy porównanie da 0, uznają elementy za ten sam i drugiego nie dodadzą.\n\nLista takiego kłopotu nie ma: przy remisie zostawia oba. Dlatego błąd często wychodzi dopiero po zamianie listy na `TreeSet`.' },
    { naglowek: 'compareTo() niespójne z equals()', nowyNaglowek: 'Porównanie tylko po pensji', tekst: 'Nowak zarabia tyle samo co Kowalski, więc go nie ma.', kod: `record Pracownik(String nazwisko, int pensja) implements Comparable<Pracownik> {
    @Override
    public int compareTo(Pracownik inny) {
        return Integer.compare(pensja, inny.pensja);
    }
}

TreeSet<Pracownik> zbior = new TreeSet<>();
zbior.add(new Pracownik("Kowalski", 5000));
zbior.add(new Pracownik("Nowak", 5000));
System.out.println(zbior.size()); // 1` },
    { naglowek: 'Naprawa: dodaj tie-breaker w compareTo()', nowyNaglowek: 'Naprawa: porównaj wszystkie ważne pola', tekst: 'Zero wychodzi teraz tylko wtedy, gdy zgadzają się i pensja, i nazwisko.', kod: `record Pracownik(String nazwisko, int pensja) implements Comparable<Pracownik> {
    @Override
    public int compareTo(Pracownik inny) {
        int wynik = Integer.compare(pensja, inny.pensja);
        return wynik != 0 ? wynik : nazwisko.compareTo(inny.nazwisko);
    }
}` },
    { naglowek: 'Kiedy Comparable, kiedy Comparator', nowyNaglowek: 'Co wybrać', tekst: '`Comparable`, gdy:\n- jest jeden oczywisty porządek, np. numer wersji,\n- możesz zmienić klasę.\n\n`Comparator`, gdy:\n- porządków jest kilka,\n- klasa jest cudza,\n- sortujesz tak tylko w jednym miejscu.\n\nMasz wątpliwości, który porządek jest „naturalny”? To znak, że lepszy będzie `Comparator`.' },
    { naglowek: 'Podsumowanie', tekst: '`Comparable` to jeden porządek zapisany w klasie. `Comparator` to dowolnie wiele porządków obok niej, a podany zawsze wygrywa. Liczby porównuj przez `Integer.compare()`. W `TreeSet` i `TreeMap` pilnuj, by różne elementy nie dawały zera.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Rekord Box(int size) z Comparable według rozmiaru. Posortuj pudełka 5, 2, 8, 1 przez Collections.sort().', hint: 'compareTo: return Integer.compare(size, other.size);', solution: imp('ArrayList', 'Collections', 'List') + `record Box(int size) implements Comparable<Box> {
    @Override public int compareTo(Box other) { return Integer.compare(size, other.size); }
}

public static void main(String[] args) {
    List<Box> boxes = new ArrayList<>(List.of(new Box(5), new Box(2), new Box(8), new Box(1)));
    Collections.sort(boxes);
    System.out.println(boxes); // [Box[size=1], Box[size=2], Box[size=5], Box[size=8]]
}` },
    2: { prompt: 'Rekord Person(name, age) z Comparable według imienia. Posortuj: Zosia 20, Adam 30, Beata 25.', hint: 'Napisy mają własne compareTo(): name.compareTo(other.name).', solution: imp('ArrayList', 'Collections', 'List') + `record Person(String name, int age) implements Comparable<Person> {
    @Override public int compareTo(Person other) { return name.compareTo(other.name); }
}

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(
        new Person("Zosia", 20), new Person("Adam", 30), new Person("Beata", 25)));
    Collections.sort(people);
    people.forEach(p -> System.out.println(p.name())); // Adam, Beata, Zosia
}` },
    3: { prompt: 'Porównaj przez compareTo() Adama z Zosią, Zosię z Adamem i Adama z drugim Adamem. Napisz metodę describe(int), która zamienia wynik na "wcześniej", "później" lub "remis".', hint: 'Patrz tylko na znak. Napisy zwracają różne liczby, nie tylko -1 i 1.', solution: `record Person(String name, int age) implements Comparable<Person> {
    @Override public int compareTo(Person other) { return name.compareTo(other.name); }
}

static String describe(int result) {
    if (result < 0) return "wcześniej";
    if (result > 0) return "później";
    return "remis";
}

public static void main(String[] args) {
    Person adam = new Person("Adam", 30);
    Person zosia = new Person("Zosia", 20);
    System.out.println(describe(adam.compareTo(zosia)));                 // wcześniej
    System.out.println(describe(zosia.compareTo(adam)));                 // później
    System.out.println(describe(adam.compareTo(new Person("Adam", 5)))); // remis
}` },
    4: { prompt: 'Person ma naturalny porządek według imienia. Posortuj Zosię 20, Adama 30 i Beatę 25 według wieku, nie zmieniając klasy.', hint: 'Comparator.comparingInt(Person::age).', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) implements Comparable<Person> {
    @Override public int compareTo(Person other) { return name.compareTo(other.name); }
}

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(
        new Person("Zosia", 20), new Person("Adam", 30), new Person("Beata", 25)));
    Comparator<Person> byAge = Comparator.comparingInt(Person::age);
    people.sort(byAge);
    people.forEach(p -> System.out.println(p.name() + " " + p.age())); // Zosia 20, Beata 25, Adam 30
}` },
    5: { prompt: 'Posortuj {"banan","kiwi","gruszka","figa"} według długości: rosnąco i malejąco. Co stanie się z „kiwi” i „figa”?', hint: 'Mają po 4 litery, więc to remis. Lista zostawia wtedy dotychczasową kolejność.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> up = new ArrayList<>(List.of("banan", "kiwi", "gruszka", "figa"));
    List<String> down = new ArrayList<>(up);
    up.sort(Comparator.comparingInt(String::length));
    down.sort(Comparator.comparingInt(String::length).reversed());
    System.out.println(up);   // [kiwi, figa, banan, gruszka]
    System.out.println(down); // [gruszka, banan, kiwi, figa], kiwi dalej przed figą
}` },
    6: { prompt: 'Liczby 5, 3, 9, 1, 7 ułóż rosnąco bez komparatora i malejąco z komparatorem.', hint: 'Integer ma Comparable. Malejąco: Comparator.reverseOrder().', solution: imp('ArrayList', 'Collections', 'Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> numbers = new ArrayList<>(List.of(5, 3, 9, 1, 7));
    Collections.sort(numbers);
    System.out.println(numbers); // [1, 3, 5, 7, 9]
    numbers.sort(Comparator.reverseOrder());
    System.out.println(numbers); // [9, 7, 5, 3, 1]
}` },
    7: { prompt: 'Zrób komparator byName dla rekordu Person(name, age) i użyj go odwróconego do ułożenia Zosi, Adama i Beaty od Z do A.', hint: 'byName.reversed() daje nowy komparator. Stary się nie zmienia.', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(
        new Person("Zosia", 20), new Person("Adam", 30), new Person("Beata", 25)));
    Comparator<Person> byName = Comparator.comparing(Person::name);
    people.sort(byName.reversed());
    people.forEach(p -> System.out.println(p.name())); // Zosia, Beata, Adam
}` },
    8: { prompt: 'Tablicę {8, 3, 6, 1, 9} posortuj malejąco przez Arrays.sort() z komparatorem. Czemu musi to być Integer[], a nie int[]?', hint: 'Komparator porównuje obiekty, a int nie jest obiektem.', solution: imp('Arrays', 'Comparator') + `public static void main(String[] args) {
    Integer[] numbers = { 8, 3, 6, 1, 9 };
    Arrays.sort(numbers, Comparator.reverseOrder()); // dla int[] to się nie skompiluje
    System.out.println(Arrays.toString(numbers));    // [9, 8, 6, 3, 1]
}` },
    9: { prompt: 'Rekord Product(name, price) nie ma Comparable. Sprawdź, że Collections.sort(products) się nie kompiluje, i zakomentuj to. Posortuj A 100, B 50, C 75 według ceny inaczej.', hint: 'Bez Comparable trzeba podać komparator.', solution: imp('ArrayList', 'Comparator', 'List') + `record Product(String name, int price) { }

public static void main(String[] args) {
    List<Product> products = new ArrayList<>(List.of(
        new Product("A", 100), new Product("B", 50), new Product("C", 75)));
    // Collections.sort(products); // błąd kompilacji: Product nie ma Comparable
    products.sort(Comparator.comparingInt(Product::price));
    products.forEach(p -> System.out.println(p.name() + " " + p.price())); // B 50, C 75, A 100
}` },
    10: { prompt: 'Dodaj produkty A 100, B 50, C 75 i D 50 do TreeSet ułożonego po cenie. Czemu brakuje D? Popraw komparator.', hint: 'B i D mają tę samą cenę, więc porównanie daje 0. Dodaj thenComparing(Product::name).', solution: imp('Comparator', 'List', 'Set', 'TreeSet') + `record Product(String name, int price) { }

public static void main(String[] args) {
    List<Product> all = List.of(new Product("A", 100), new Product("B", 50),
        new Product("C", 75), new Product("D", 50));
    Comparator<Product> byPrice = Comparator.comparingInt(Product::price);

    Set<Product> bad = new TreeSet<>(byPrice);
    bad.addAll(all);
    System.out.println(bad.size()); // 3

    Set<Product> good = new TreeSet<>(byPrice.thenComparing(Product::name));
    good.addAll(all);
    good.forEach(p -> System.out.println(p.name() + " " + p.price())); // B 50, D 50, C 75, A 100
}` },
    11: { prompt: 'Rekord Student(lastName, firstName). Ułóż Kowalski Jan, Nowak Anna, Kowalski Adam według nazwiska, a przy tym samym nazwisku według imienia.', hint: 'comparing(...).thenComparing(...).', solution: imp('ArrayList', 'Comparator', 'List') + `record Student(String lastName, String firstName) { }

public static void main(String[] args) {
    List<Student> students = new ArrayList<>(List.of(
        new Student("Kowalski", "Jan"), new Student("Nowak", "Anna"), new Student("Kowalski", "Adam")));
    students.sort(Comparator.comparing(Student::lastName).thenComparing(Student::firstName));
    students.forEach(s -> System.out.println(s.lastName() + " " + s.firstName()));
    // Kowalski Adam, Kowalski Jan, Nowak Anna
}` },
    12: { prompt: 'Rekord Student(lastName, grade). Ułóż od najlepszej oceny, a przy remisie po nazwisku od A. Dane: Kowalski 4.5, Nowak 5.0, Adamski 4.5. Co się zmieni, gdy reversed() dasz na końcu?', hint: 'reversed() odwraca wszystko, co stoi przed nim. Na końcu odwróci też nazwiska.', solution: imp('ArrayList', 'Comparator', 'List') + `record Student(String lastName, double grade) { }

static void print(List<Student> all, Comparator<Student> order) {
    List<Student> copy = new ArrayList<>(all);
    copy.sort(order);
    System.out.println(copy.stream().map(Student::lastName).toList());
}

public static void main(String[] args) {
    List<Student> all = List.of(
        new Student("Kowalski", 4.5), new Student("Nowak", 5.0), new Student("Adamski", 4.5));
    print(all, Comparator.comparingDouble(Student::grade).reversed().thenComparing(Student::lastName));
    // [Nowak, Adamski, Kowalski]
    print(all, Comparator.comparingDouble(Student::grade).thenComparing(Student::lastName).reversed());
    // [Nowak, Kowalski, Adamski]
}` },
    13: { prompt: 'Rekord Employee(name, department, salary): Ewa IT 8000, Adam HR 6000, Beata IT 9500, Cezary Sales 7000. Wypisz imiona trzy razy: według działu, od najwyższej pensji i według imienia.', hint: 'Metoda przyjmująca Comparator<Employee> oszczędzi powtarzania kodu.', solution: imp('Comparator', 'List') + `record Employee(String name, String department, int salary) { }

static void print(List<Employee> all, Comparator<Employee> order) {
    System.out.println(all.stream().sorted(order).map(Employee::name).toList());
}

public static void main(String[] args) {
    List<Employee> all = List.of(new Employee("Ewa", "IT", 8000), new Employee("Adam", "HR", 6000),
        new Employee("Beata", "IT", 9500), new Employee("Cezary", "Sales", 7000));
    print(all, Comparator.comparing(Employee::department));           // [Adam, Ewa, Beata, Cezary]
    print(all, Comparator.comparingInt(Employee::salary).reversed()); // [Beata, Ewa, Cezary, Adam]
    print(all, Comparator.comparing(Employee::name));                 // [Adam, Beata, Cezary, Ewa]
}` },
    14: { prompt: 'Rekord Movie(title, year, rating) ma naturalny porządek według roku. Filmy: A 2010 7.5, B 2005 8.9, C 2015 6.2. Wypisz je naturalnie i od najlepszej oceny.', hint: 'sorted() bez argumentu użyje compareTo().', solution: imp('Comparator', 'List') + `record Movie(String title, int year, double rating) implements Comparable<Movie> {
    @Override public int compareTo(Movie other) { return Integer.compare(year, other.year); }
}

public static void main(String[] args) {
    List<Movie> movies = List.of(
        new Movie("A", 2010, 7.5), new Movie("B", 2005, 8.9), new Movie("C", 2015, 6.2));
    System.out.println(movies.stream().sorted().map(Movie::title).toList()); // [B, A, C]
    System.out.println(movies.stream()
        .sorted(Comparator.comparingDouble(Movie::rating).reversed())
        .map(Movie::title).toList()); // [B, A, C], tu akurat tak samo
    System.out.println(movies.stream()
        .sorted(Comparator.comparing(Movie::title).reversed())
        .map(Movie::title).toList()); // [C, B, A]
}` },
    15: { prompt: 'Lista "banan", null, "jabłko", null, "kiwi". Sprawdź, że zwykłe sortowanie rzuca wyjątek. Potem ustaw null na początku i na końcu.', hint: 'Comparator.nullsFirst(Comparator.naturalOrder()). Listę z null zrobisz przez Arrays.asList().', solution: imp('ArrayList', 'Arrays', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = Arrays.asList("banan", null, "jabłko", null, "kiwi");
    try {
        new ArrayList<>(words).sort(Comparator.naturalOrder());
    } catch (NullPointerException e) {
        System.out.println("zwykłe sortowanie: wyjątek");
    }
    List<String> list = new ArrayList<>(words);
    list.sort(Comparator.nullsFirst(Comparator.naturalOrder()));
    System.out.println(list); // [null, null, banan, jabłko, kiwi]
    list.sort(Comparator.nullsLast(Comparator.naturalOrder()));
    System.out.println(list); // [banan, jabłko, kiwi, null, null]
}` },
    16: { prompt: 'Rekord Item(name, quantity). Posortuj A 5, B 2, C 8, D 1 według ilości na dwa sposoby: comparing() i comparingInt(). Czym się różnią?', hint: 'Wynik jest ten sam. comparing() zamienia każdy int na obiekt Integer, a comparingInt() nie.', solution: imp('Comparator', 'List') + `record Item(String name, int quantity) { }

public static void main(String[] args) {
    List<Item> items = List.of(new Item("A", 5), new Item("B", 2), new Item("C", 8), new Item("D", 1));
    List<Item> a = items.stream().sorted(Comparator.comparing(Item::quantity)).toList();
    List<Item> b = items.stream().sorted(Comparator.comparingInt(Item::quantity)).toList();
    System.out.println(b.stream().map(Item::name).toList()); // [D, B, A, C]
    System.out.println(a.equals(b)); // true, comparingInt() tylko oszczędza zamianę na Integer
}` },
    17: { prompt: 'Rekord Task(name, priority): A 2, B 5, C 1, D 4, E 3. PriorityQueue ma oddawać najpierw zadania o najwyższym numerze.', hint: 'PriorityQueue oddaje najmniejszy element, więc odwróć porównanie.', solution: imp('Comparator', 'PriorityQueue', 'Queue') + `record Task(String name, int priority) { }

public static void main(String[] args) {
    Queue<Task> queue = new PriorityQueue<>(Comparator.comparingInt(Task::priority).reversed());
    queue.add(new Task("A", 2));
    queue.add(new Task("B", 5));
    queue.add(new Task("C", 1));
    queue.add(new Task("D", 4));
    queue.add(new Task("E", 3));
    while (!queue.isEmpty()) System.out.print(queue.poll().name() + " "); // B D E A C
}` },
    18: { prompt: 'Rekord Point(x, y) porównuje w compareTo() tylko x. Dodaj (5,1) i (5,2) do TreeSet, HashSet i ArrayList. Wypisz rozmiary i napraw compareTo().', hint: 'HashSet pyta equals(), TreeSet pyta compareTo(), a lista nie pyta o nic.', solution: imp('ArrayList', 'HashSet', 'List', 'TreeSet') + `record Point(int x, int y) implements Comparable<Point> {
    @Override public int compareTo(Point other) { return Integer.compare(x, other.x); }
}

record GoodPoint(int x, int y) implements Comparable<GoodPoint> {
    @Override public int compareTo(GoodPoint other) {
        int result = Integer.compare(x, other.x);
        return result != 0 ? result : Integer.compare(y, other.y);
    }
}

public static void main(String[] args) {
    List<Point> points = List.of(new Point(5, 1), new Point(5, 2));
    System.out.println(new TreeSet<>(points).size());   // 1
    System.out.println(new HashSet<>(points).size());   // 2
    System.out.println(new ArrayList<>(points).size()); // 2
    System.out.println(new TreeSet<>(List.of(new GoodPoint(5, 1), new GoodPoint(5, 2))).size()); // 2
}` },
    19: { prompt: 'Rekord Order(customer, date, amount). Ułóż według klienta, potem daty, a na końcu od najwyższej kwoty. Dane: Nowak 5.01.2026 50, Kowalski 10.01 100, Kowalski 10.01 200, Kowalski 3.01 70.', hint: 'Tylko ostatni krok ma być odwrócony: thenComparing(Order::amount, Comparator.reverseOrder()).', solution: 'import java.time.LocalDate;\n' + imp('Comparator', 'List') + `record Order(String customer, LocalDate date, int amount) { }

public static void main(String[] args) {
    List<Order> orders = List.of(
        new Order("Nowak", LocalDate.of(2026, 1, 5), 50),
        new Order("Kowalski", LocalDate.of(2026, 1, 10), 100),
        new Order("Kowalski", LocalDate.of(2026, 1, 10), 200),
        new Order("Kowalski", LocalDate.of(2026, 1, 3), 70));
    orders.stream()
        .sorted(Comparator.comparing(Order::customer)
            .thenComparing(Order::date)
            .thenComparing(Order::amount, Comparator.reverseOrder()))
        .forEach(o -> System.out.println(o.customer() + " " + o.date() + " " + o.amount()));
    // Kowalski 3.01 70, Kowalski 10.01 200, Kowalski 10.01 100, Nowak 5.01 50
}` },
    20: { prompt: 'Listy [1,2,3], [5,5], [1,1,1], [10] ułóż według rozmiaru, a przy równym rozmiarze według sumy.', hint: 'Sumę wydziel do metody sum(List<Integer>) i podaj ją przez referencję.', solution: imp('ArrayList', 'Comparator', 'List') + `static int sum(List<Integer> list) {
    return list.stream().mapToInt(Integer::intValue).sum();
}

public static void main(String[] args) {
    List<List<Integer>> lists = new ArrayList<>(List.of(
        List.of(1, 2, 3), List.of(5, 5), List.of(1, 1, 1), List.of(10)));
    Comparator<List<Integer>> bySize = Comparator.comparingInt(List::size);
    lists.sort(bySize.thenComparingInt(list -> sum(list)));
    System.out.println(lists); // [[10], [5, 5], [1, 1, 1], [1, 2, 3]]
}` },
    21: { prompt: 'Rekord Player(name, score, timeMillis): wygrywa wyższy wynik, a przy remisie krótszy czas. Zapisz to w compareTo(). Wypisz podium z numerami: Ala 90 1200, Ola 95 1500, Jan 90 1100, Ela 70 900.', hint: 'Malejąco: zamień strony, czyli Integer.compare(other.score, score).', solution: imp('List') + `record Player(String name, int score, long timeMillis) implements Comparable<Player> {
    @Override public int compareTo(Player other) {
        int result = Integer.compare(other.score, score);
        return result != 0 ? result : Long.compare(timeMillis, other.timeMillis);
    }
}

public static void main(String[] args) {
    List<Player> ranking = List.of(new Player("Ala", 90, 1200), new Player("Ola", 95, 1500),
        new Player("Jan", 90, 1100), new Player("Ela", 70, 900)).stream().sorted().toList();
    for (int i = 0; i < Math.min(3, ranking.size()); i++) {
        System.out.println((i + 1) + ". " + ranking.get(i).name()); // 1. Ola, 2. Jan, 3. Ala
    }
}` },
    22: { prompt: 'Rekord Product(name, price, rating). Napisz orderFor(String), która dla "price_asc", "rating_desc" i "name" zwraca komparator, a dla innego napisu rzuca wyjątek. Sprawdź na B 100 4.5 i A 50 4.4 oraz na "xyz".', hint: 'switch ze strzałkami zwraca komparator, a default rzuca IllegalArgumentException.', solution: imp('Comparator', 'List') + `record Product(String name, int price, double rating) { }

static Comparator<Product> orderFor(String name) {
    return switch (name) {
        case "price_asc" -> Comparator.comparingInt(Product::price);
        case "rating_desc" -> Comparator.comparingDouble(Product::rating).reversed();
        case "name" -> Comparator.comparing(Product::name);
        default -> throw new IllegalArgumentException("Nieznane sortowanie: " + name);
    };
}

public static void main(String[] args) {
    List<Product> products = List.of(new Product("B", 100, 4.5), new Product("A", 50, 4.4));
    for (String order : List.of("price_asc", "rating_desc", "name", "xyz")) {
        try {
            System.out.println(order + " " + products.stream()
                .sorted(orderFor(order)).map(Product::name).toList());
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
    // price_asc [A, B], rating_desc [B, A], name [A, B], Nieznane sortowanie: xyz
}` },
    23: { prompt: 'Rekord Employee(name, salary): Ala 5000, Bartek 3000, Celina 7000. Posortuj według pensji i znajdź przez Collections.binarySearch() osobę z pensją 5000 oraz 4000.', hint: 'Podaj ten sam komparator, którym sortowałeś. Wynik ujemny znaczy, że takiej pensji nie ma.', solution: imp('ArrayList', 'Collections', 'Comparator', 'List') + `record Employee(String name, int salary) { }

public static void main(String[] args) {
    List<Employee> all = new ArrayList<>(List.of(
        new Employee("Ala", 5000), new Employee("Bartek", 3000), new Employee("Celina", 7000)));
    Comparator<Employee> bySalary = Comparator.comparingInt(Employee::salary);
    all.sort(bySalary);
    for (int salary : new int[]{ 5000, 4000 }) {
        int index = Collections.binarySearch(all, new Employee("", salary), bySalary);
        System.out.println(salary + ": " + (index >= 0 ? all.get(index).name() : "nie ma"));
    }
    // 5000: Ala, 4000: nie ma
}` },
    24: { prompt: 'TreeMap z kluczami kot, pies, a, koń ułóż według długości klucza, a potem alfabetycznie. Czemu „koń” stoi za „kot”?', hint: 'Zwykłe porównanie napisów stawia ń za wszystkimi literami od a do z.', solution: imp('Comparator', 'Map', 'TreeMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new TreeMap<>(
        Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    map.put("kot", 1);
    map.put("pies", 2);
    map.put("a", 3);
    map.put("koń", 4);
    System.out.println(map); // {a=3, kot=1, koń=4, pies=2}
}` },
    25: { prompt: 'Osoby: Dawid 25, Adam 30, Cezary 30, Beata 25. Posortuj najpierw według imienia, a potem osobno według wieku. Czy w tym samym wieku imiona dalej idą alfabetycznie? Zrób to samo jednym komparatorem.', hint: 'Sortowanie list nie zmienia kolejności remisów, więc pierwsze ułożenie przetrwa.', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> twice = new ArrayList<>(List.of(new Person("Dawid", 25), new Person("Adam", 30),
        new Person("Cezary", 30), new Person("Beata", 25)));
    List<Person> once = new ArrayList<>(twice);

    twice.sort(Comparator.comparing(Person::name));
    twice.sort(Comparator.comparingInt(Person::age));
    once.sort(Comparator.comparingInt(Person::age).thenComparing(Person::name));

    System.out.println(twice.stream().map(Person::name).toList()); // [Beata, Dawid, Adam, Cezary]
    System.out.println(twice.equals(once)); // true
}` },
    26: { prompt: 'Napisz ogólną metodę top(lista, ile, komparator), która zwraca najlepsze elementy od największego. Trzymaj ich tylko tyle, ile trzeba. Sprawdź 3 największe z 4, 9, 1, 7, 8, 2 i 2 najdłuższe słowa.', hint: 'PriorityQueue z tym komparatorem oddaje najmniejszy. Gdy jest ich za dużo, zabierz jeden.', solution: imp('ArrayList', 'Comparator', 'List', 'PriorityQueue') + `static <T> List<T> top(List<T> all, int count, Comparator<T> order) {
    PriorityQueue<T> best = new PriorityQueue<>(order);
    for (T item : all) {
        best.add(item);
        if (best.size() > count) best.poll();
    }
    List<T> result = new ArrayList<>(best);
    result.sort(order.reversed());
    return result;
}

public static void main(String[] args) {
    System.out.println(top(List.of(4, 9, 1, 7, 8, 2), 3, Comparator.naturalOrder())); // [9, 8, 7]
    System.out.println(top(List.of("kot", "żyrafa", "pies", "lew"), 2,
        Comparator.comparingInt(String::length))); // [żyrafa, pies]
}` },
    27: { prompt: 'Rekord Range(start, end). Połącz zachodzące przedziały 8–10, 1–3, 15–18, 2–6.', hint: 'Posortuj według początku. Potem porównuj każdy przedział tylko z ostatnim gotowym.', solution: imp('ArrayList', 'Comparator', 'List') + `record Range(int start, int end) { }

static List<Range> join(List<Range> ranges) {
    List<Range> result = new ArrayList<>();
    for (Range r : ranges.stream().sorted(Comparator.comparingInt(Range::start)).toList()) {
        Range last = result.isEmpty() ? null : result.getLast();
        if (last != null && r.start() <= last.end()) {
            result.set(result.size() - 1, new Range(last.start(), Math.max(last.end(), r.end())));
        } else {
            result.add(r);
        }
    }
    return result;
}

public static void main(String[] args) {
    join(List.of(new Range(8, 10), new Range(1, 3), new Range(15, 18), new Range(2, 6)))
        .forEach(r -> System.out.println(r.start() + "-" + r.end())); // 1-6, 8-10, 15-18
}` },
    28: { prompt: 'Rekord Candidate(name, years, test). Wynik to 40% lat pracy i 60% testu, licz go w komparatorze: years * 4 + test * 6. Ułóż od najlepszego: Ala 5 80, Bartek 2 95, Celina 8 70.', hint: 'Przy lambdzie przed reversed() trzeba podać typ: (Candidate c) -> ...', solution: imp('Comparator', 'List') + `record Candidate(String name, int years, int test) { }

public static void main(String[] args) {
    Comparator<Candidate> best = Comparator
        .comparingInt((Candidate c) -> c.years() * 4 + c.test() * 6)
        .reversed();
    List<Candidate> all = List.of(new Candidate("Ala", 5, 80),
        new Candidate("Bartek", 2, 95), new Candidate("Celina", 8, 70));
    all.stream().sorted(best)
        .forEach(c -> System.out.println(c.name() + " " + (c.years() * 4 + c.test() * 6) / 10.0));
    // Bartek 57.8, Ala 50.0, Celina 45.2
}` },
    29: { prompt: 'Rekord Version(major, minor, patch) z Comparable i metodą parse("2.1.0"). Ułóż wersje 2.1.0, 1.9.9, 2.0.5, 1.10.0. Porównaj ze zwykłym sortowaniem napisów.', hint: 'Porównuj po kolei trzy liczby. W split() kropkę trzeba poprzedzić: "\\\\.".', solution: imp('Comparator', 'List') + `record Version(int major, int minor, int patch) implements Comparable<Version> {
    private static final Comparator<Version> ORDER = Comparator.comparingInt(Version::major)
        .thenComparingInt(Version::minor)
        .thenComparingInt(Version::patch);

    @Override public int compareTo(Version other) { return ORDER.compare(this, other); }

    static Version parse(String s) {
        String[] p = s.split("\\\\.");
        return new Version(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]));
    }

    @Override public String toString() { return major + "." + minor + "." + patch; }
}

public static void main(String[] args) {
    List<String> texts = List.of("2.1.0", "1.9.9", "2.0.5", "1.10.0");
    System.out.println(texts.stream().map(Version::parse).sorted().toList()); // [1.9.9, 1.10.0, 2.0.5, 2.1.0]
    System.out.println(texts.stream().sorted().toList());                     // [1.10.0, 1.9.9, 2.0.5, 2.1.0]
}` },
    30: { prompt: 'Napisz własne sortowanie bąbelkowe bubbleSort(T[] tablica, Comparator<T> porządek). Sprawdź na liczbach 5, 2, 8, 1 i na słowach według długości.', hint: 'Porównuj sąsiadów i zamieniaj, gdy compare() da liczbę dodatnią. Skończ, gdy w całym przejściu nic nie zamieniono.', solution: imp('Arrays', 'Comparator') + `static <T> void bubbleSort(T[] array, Comparator<T> order) {
    boolean swapped = true;
    for (int end = array.length - 1; swapped; end--) {
        swapped = false;
        for (int i = 0; i < end; i++) {
            if (order.compare(array[i], array[i + 1]) > 0) {
                T temp = array[i];
                array[i] = array[i + 1];
                array[i + 1] = temp;
                swapped = true;
            }
        }
    }
}

public static void main(String[] args) {
    Integer[] numbers = { 5, 2, 8, 1 };
    bubbleSort(numbers, Comparator.naturalOrder());
    System.out.println(Arrays.toString(numbers)); // [1, 2, 5, 8]
    String[] words = { "żyrafa", "kot", "pies", "lew" };
    bubbleSort(words, Comparator.comparingInt(String::length));
    System.out.println(Arrays.toString(words)); // [kot, lew, pies, żyrafa]
}` },
  },
  quiz: {
    1: Q('C', 'Używasz Comparable i Comparator. Który wymaga importu?', ['Oba', 'Tylko Comparable', 'Tylko Comparator', 'Żaden'], 'Comparator jest w java.util. Comparable leży w java.lang, tak jak String, więc jest zawsze pod ręką.'),
    2: Q('A', 'Klient chce sortować produkty po cenie, ocenie i nazwie. Czego użyjesz?', ['Trzech Comparatorów', 'Trzech metod compareTo()', 'Jednego Comparable', 'Trzech klas Produkt'], 'Klasa może mieć tylko jeden naturalny porządek, a tu potrzebne są trzy.'),
    3: Q('C', 'Klasa ma implements Comparable<Osoba>. Jaką metodę musi mieć?', ['compare(Osoba a, Osoba b)', 'equals(Object o)', 'compareTo(Osoba inna)', 'sort()'], 'Obiekt porównuje siebie z jednym innym, więc wystarczy jeden argument.'),
    4: Q('B', 'Ile argumentów ma metoda Comparatora?', ['Jeden', 'Dwa', 'Żadnego', 'Dowolnie wiele'], 'Komparator stoi z boku, więc musi dostać oba porównywane obiekty.'),
    5: Q('D', 'Gdzie zapisujesz compareTo()?', ['W osobnym pliku', 'W metodzie main', 'W klasie Collections', 'W klasie, której obiekty sortujesz'], 'Dlatego nie dopiszesz jej do cudzej klasy. Wtedy zostaje Comparator.'),
    6: Q('D', 'Czy klasa może mieć dwie metody compareTo(): po imieniu i po wieku?', ['Tak, dowolnie wiele', 'Tak, ale o różnych nazwach', 'Tak, w rekordzie', 'Nie, jest jeden naturalny porządek'], 'Collections.sort(lista) nie wiedziałoby, której użyć. Drugi porządek zrób jako Comparator.'),
    7: Q('C', 'Ile Comparatorów możesz napisać dla klasy String?', ['Żadnego', 'Jeden', 'Dowolnie wiele', 'Dwa'], 'Po długości, bez wielkości liter, od końca. String nic o nich nie wie.'),
    8: Q('A', 'Co wypisze:', ['[1, 2, 3]', '[3, 1, 2]', '[3, 2, 1]', 'Nie skompiluje się'], 'Integer ma Comparable, więc TreeSet wie, jak ułożyć liczby.', M('', 'System.out.println(new TreeSet<>(List.of(3, 1, 2)));')),
    9: Q('B', 'compareTo() zwróciło -14. Co to znaczy?', ['Wystąpił błąd', 'Pierwszy stoi wcześniej', 'Pierwszy stoi później', 'Napisy różnią się 14 literami'], 'Liczy się tylko znak. Napisy zwracają różne liczby, nie tylko -1.'),
    10: Q('B', 'Porównanie dwóch osób po wieku dało 0. Co z tego wynika?', ['To ta sama osoba', 'Są w tym samym wieku', 'Mają to samo imię', 'Porównanie się nie udało'], 'Zero dotyczy tylko tego, co porównujesz. TreeSet uzna je jednak za jeden element.'),
    11: Q('D', 'Klasa NumerWersji ma jeden oczywisty porządek. Co wybrać?', ['Comparator w każdym miejscu', 'equals()', 'Nic', 'Comparable'], 'Zapisujesz to raz, a potem działa w sort(), TreeSet i max() bez dodatków.'),
    12: Q('D', 'Chcesz posortować obiekty z cudzej biblioteki. Nie mają Comparable. Co zrobisz?', ['Dopiszesz compareTo() do ich klasy', 'Nic się nie da', 'Zamienisz je na liczby', 'Podasz Comparator'], 'Komparator jest twoim kodem i korzysta tylko z publicznych metod tej klasy.'),
    13: Q('C', 'Dla której klasy naturalny porządek jest najbardziej oczywisty?', ['Osoba', 'Produkt', 'Data', 'Kolor'], 'Wcześniejsza przed późniejszą. Osoby można układać po imieniu, wieku albo wzroście.'),
    14: Q('A', 'Klasa w ogóle nie ma Comparable. Czy new TreeSet<>(komparator) ją przyjmie?', ['Tak', 'Nie, nigdy', 'Tylko jeden element', 'Tylko puste obiekty'], 'Komparator odpowiada na każde pytanie o kolejność, więc compareTo() nie jest potrzebne.'),
    15: Q('A', 'Osoba ma compareTo() po imieniu, a obok jest komparator po wieku. Czy to się kłóci?', ['Nie, używasz tego, którego potrzebujesz', 'Tak, kod się nie skompiluje', 'Tak, zadziała losowy', 'Tak, trzeba usunąć jeden'], 'Porządek z klasy działa domyślnie, a drugi wtedy, gdy go podasz.'),
    16: Q('D', 'Sortujesz listę w jeden sposób i tylko w jednym miejscu. Jak najkrócej?', ['Osobna klasa komparatora', 'Nowa klasa z Comparable', 'Stała w interfejsie', 'lista.sort(Comparator.comparing(...))'], 'Nazwaną stałą zrób dopiero, gdy ten sam porządek przyda się gdzieś jeszcze.'),
    17: Q('C', 'Co wypisze:', ['[Ala, Ola]', '[Jan, Ala]', '[Ola, Ala]', '[Ala, Jan]'], 'Podany komparator zastępuje naturalny porządek napisów, więc idzie od Z do A.', M('', 'List<String> l = new ArrayList<>(List.of("Ala", "Ola"));\nl.sort(Comparator.reverseOrder());\nSystem.out.println(l);')),
    18: Q('C', 'Pracownik ma imię, dział i pensję. Nie wiesz, który porządek jest naturalny. Co zrobić?', ['Wybrać losowo', 'Zapisać wszystkie w compareTo()', 'Zostawić klasę i napisać Comparatory', 'Dodać pole porządek'], 'Zły wybór w klasie zaskoczy każdego, kto zawoła sort() bez argumentu.'),
    19: Q('D', 'Data ma naturalny porządek. Czy kiedyś przyda się dla niej Comparator?', ['Nie, nigdy', 'Tylko przed Javą 8', 'Tylko dla null', 'Tak, np. od najnowszej'], 'Wiadomości zwykle pokazuje się od najnowszej: Comparator.reverseOrder().'),
    20: Q('C', 'Czemu lista napisów sortuje się bez żadnego przygotowania?', ['Napisy nie wymagają porównywania', 'Java zgaduje porządek', 'String ma Comparable', 'Lista sama wie'], 'To samo dotyczy Integer, LocalDate, enumów i wielu innych gotowych typów.'),
    21: Q('A', 'Masz Osoba::wiek typu int. Jak zrobić komparator po wieku?', ['Comparator.comparingInt(Osoba::wiek)', 'new Comparator(Osoba::wiek)', 'Osoba::wiek.compare()', 'Comparator.sort(Osoba::wiek)'], 'Podajesz tylko, co porównać. Resztą zajmuje się gotowa metoda.'),
    22: Q('B', 'comparing(Osoba::nazwisko).thenComparing(Osoba::imie). Kiedy liczy się imię?', ['Zawsze', 'Gdy nazwiska są takie same', 'Gdy nazwiska są różne', 'Gdy brakuje nazwiska na liście'], 'Dopiero remis uruchamia następne porównanie.'),
    23: Q('B', 'Co wypisze:', ['[Ola, Ala, Jan]', '[Jan, Ola, Ala]', '[Jan, Ala, Ola]', '[Ala, Ola, Jan]'], 'reversed() na końcu odwraca wszystko przed nim: i wiek, i imiona.', M(OSOBA, 'List<Osoba> l = new ArrayList<>(List.of(\n        new Osoba("Ala", 20), new Osoba("Jan", 30), new Osoba("Ola", 20)));\nl.sort(Comparator.comparingInt(Osoba::wiek).thenComparing(Osoba::imie).reversed());\nSystem.out.println(l.stream().map(Osoba::imie).toList());')),
    24: Q('C', 'W starym kodzie widzisz new Comparator<Osoba>() { public int compare(...) ... }. Co to?', ['Błąd', 'Osobny plik', 'Komparator jako klasa bez nazwy', 'Naturalny porządek'], 'Tak pisano przed lambdami. Działa tak samo, tylko zajmuje więcej linii.'),
    25: Q('D', '(a, b) -> Integer.compare(a.wiek(), b.wiek()) i comparingInt(Osoba::wiek). Różnica w wyniku?', ['Pierwszy sortuje malejąco', 'Drugi gubi remisy', 'Pierwszy nie działa dla list', 'Żadna'], 'Drugi zapis trudniej zepsuć, bo nie pomylisz a z b.'),
    26: Q('D', 'Co wypisze:', ['[ananas, kiwi, śliwka]', '[śliwka, kiwi, ananas]', '[ananas, śliwka, kiwi]', '[kiwi, ananas, śliwka]'], 'Liczy się długość. Ananas i śliwka mają po 6 liter, więc zostają w dotychczasowej kolejności.', M('', 'List<String> l = new ArrayList<>(List.of("ananas", "śliwka", "kiwi"));\nl.sort(Comparator.comparingInt(String::length));\nSystem.out.println(l);')),
    27: Q('B', 'Czemu compareTo() zwraca int, a nie boolean?', ['Bo jest szybszy', 'Bo są trzy możliwe odpowiedzi', 'Bo boolean nie istniał', 'Bo liczy różnicę liter'], 'Wcześniej, później albo remis. true i false to za mało.'),
    28: Q('D', 'Twoje compareTo() zwraca 5, 0 albo -7. Czy to poprawne?', ['Nie, ma być 1, 0, -1', 'Nie, liczby muszą być dodatnie', 'Tak, ale tylko dla liczb', 'Tak, liczy się znak'], 'Dlatego wynik sprawdzaj przez < 0 i > 0, a nie == 1.'),
    29: Q('B', 'Dlaczego Comparator można zapisać lambdą?', ['Bo ma metodę sort()', 'Bo trzeba napisać tylko jedną metodę', 'Bo jest klasą', 'Bo nie ma argumentów'], 'Tą metodą jest compare(). Reszta, np. reversed(), jest już gotowa.'),
    30: Q('B', 'Comparable też ma jedną metodę. Czemu nie zapisuje się go lambdą?', ['Lambdy są za wolne', 'Bo ma ją mieć klasa sortowanych obiektów', 'Bo zwraca int', 'Bo jest w java.lang'], 'Kompilator lambdę przyjmie, ale sort() i tak pyta same elementy, a nie ją.'),
    31: Q('C', 'compareTo() ma return wiek - inny.wiek. Kiedy to zawiedzie?', ['Dla równych liczb', 'Zawsze', 'Dla bardzo dużych różnic', 'Dla liczb parzystych'], 'Wynik nie mieści się w int i zmienia znak. Dla wieku się uda, dla identyfikatorów już niekoniecznie.'),
    32: Q('B', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'Pierwsza liczba jest większa, ale odejmowanie wyszło poza int i dało wynik ujemny.', M('', 'int a = 2_000_000_000;\nint b = -2_000_000_000;\nSystem.out.println((a - b > 0) + " " + (Integer.compare(a, b) > 0));')),
    33: Q('B', 'Jak porównać dwa imiona wewnątrz compareTo()?', ['imie - inny.imie', 'imie.compareTo(inny.imie)', 'imie == inny.imie', 'imie.equals(inny.imie)'], 'Napisów nie odejmiesz, a equals() powie tylko, czy są równe.'),
    34: Q('C', 'Lista ma null, a ty wołasz sort(Comparator.naturalOrder()). Co się stanie?', ['null trafi na początek', 'null zniknie', 'NullPointerException', 'Lista zostanie bez zmian'], 'null nie potrafi porównać się z niczym.'),
    35: Q('D', 'Co wypisze:', ['[null, a, b]', '[b, null, a]', 'wyjątek', '[a, b, null]'], 'nullsLast odsyła null na koniec, a resztę porównuje podany komparator.', M('', 'List<String> l = new ArrayList<>(Arrays.asList("b", null, "a"));\nl.sort(Comparator.nullsLast(Comparator.naturalOrder()));\nSystem.out.println(l);')),
    36: Q('C', 'Co wypisze:', ['2 2', '2 1', '1 2', '1 1'], 'TreeSet widzi remis i odrzuca drugi punkt. HashSet pyta equals(), a ono patrzy też na y.', M('record Punkt(int x, int y) implements Comparable<Punkt> {\n    public int compareTo(Punkt inny) { return Integer.compare(x, inny.x); }\n}', 'List<Punkt> p = List.of(new Punkt(5, 1), new Punkt(5, 2));\nSystem.out.println(new TreeSet<>(p).size() + " " + new HashSet<>(p).size());')),
    37: Q('B', 'compareTo() pomija nazwisko. Czemu na liście to mniej groźne niż w TreeSet?', ['Lista poprawi porównanie', 'Lista zostawi oba elementy', 'Lista nie woła compareTo()', 'Lista rzuci wyjątek'], 'Najwyżej kolejność będzie niepełna. TreeSet drugiej osoby po prostu nie doda.'),
    38: Q('C', 'Czy przejście z Comparable na Comparator usunie błąd z odejmowaniem?', ['Tak, Comparator liczy na long', 'Tak, bo ma compareInt()', 'Nie, a - b zepsuje oba', 'Nie, trzeba usunąć klasę'], 'To ten sam rachunek zapisany w innym miejscu. Pomaga Integer.compare() albo comparingInt().'),
    39: Q('B', 'compareTo() zawsze zwraca 0. Kiedy się o tym dowiesz?', ['Przy kompilacji', 'Gdy zobaczysz zły wynik', 'Przy tworzeniu obiektu', 'Nigdy nie ma to skutków'], 'Kompilator sprawdza tylko typy. TreeSet będzie miał jeden element, a lista się nie posortuje.'),
    40: Q('B', 'Jak porównać rok, miesiąc i dzień w compareTo()?', ['Dodać wszystkie i porównać sumy', 'Po kolei, aż któreś się różni', 'Tylko rok', 'Od dnia do roku'], 'Dzień ma znaczenie dopiero, gdy zgadzają się rok i miesiąc. Suma pomyliłaby różne daty.'),
    41: Q('A', 'Wyższy wynik ma stać pierwszy. Co wpisać w compareTo()?', ['Integer.compare(inny.wynik, wynik)', 'Integer.compare(wynik, inny.wynik)', 'wynik', '-1'], 'Zamiana stron odwraca kolejność. Druga opcja daje rosnąco.'),
    42: Q('A', 'Użytkownik wybiera sortowanie z listy: „cena”, „nazwa”. Jak to połączyć z kodem?', ['switch, który zwraca Comparator', 'Osobna klasa produktu na każdą opcję', 'compareTo() z parametrem', 'Sortowanie po napisie „cena”'], 'Reszta programu dostaje gotowy porządek i nie wie, skąd się wziął.'),
    43: Q('A', 'Lista jest posortowana malejąco. Jak szukać przez binarySearch()?', ['Podać też Comparator.reverseOrder()', 'Tak jak zwykle', 'Najpierw odwrócić klucz', 'Nie da się'], 'Szukanie musi wiedzieć, w którą stronę rosną elementy.'),
    44: Q('C', 'Co wypisze:', ['0', '3', '-5', 'wyjątek'], 'Szukanie założyło porządek rosnący i poszło w złą stronę. Liczba ujemna znaczy „nie znaleziono”.', M('', 'List<Integer> l = List.of(9, 7, 5, 3);\nSystem.out.println(Collections.binarySearch(l, 9));')),
    45: Q('B', 'Drużyny układasz według liczby graczy, a przy remisie według sumy punktów. Jak?', ['Dwa razy comparing()', 'comparingInt(...) i thenComparingInt(...)', 'Dwie listy', 'reversed()'], 'Drugi warunek rozstrzyga tylko remisy z pierwszego.'),
    46: Q('B', 'Chcesz sortować po sumie dwóch pól. Czy trzeba dodać pole suma?', ['Tak, zawsze', 'Nie, policzysz ją w lambdzie', 'Tak, i to prywatne', 'Nie da się po sumie'], 'comparingInt(p -> p.a() + p.b()). Komparator może liczyć, co chce.'),
    47: Q('B', 'Wersje 1.9.9 i 1.10.0. Która jest nowsza i jak to porównać?', ['1.9.9, jak napisy', '1.10.0, po kolei jako liczby', '1.9.9, bo cyfry mają większą sumę', 'Są równe'], '10 to więcej niż 9. Jako napisy przegrałaby, bo znak 1 stoi przed 9.'),
    48: Q('A', 'Piszesz własne sortowanie dla dowolnego typu. Skąd ma wiedzieć, co jest większe?', ['Z Comparatora w argumencie', 'Z operatora >', 'Z hashCode()', 'Z toString()'], 'Operator > działa tylko na liczbach. compare(a, b) > 0 zadziała dla wszystkiego.'),
    49: Q('A', 'Sortujesz po imieniu, a potem jeszcze raz po wieku. Jak stoją osoby w tym samym wieku?', ['Alfabetycznie', 'Losowo', 'Od Z do A', 'Najstarsze pierwsze'], 'Drugie sortowanie nie rusza remisów, więc zostaje po nich układ z pierwszego.'),
    50: Q('C', 'Co Java robi z remisami przy lista.sort()?', ['Usuwa jeden', 'Miesza je', 'Zostawia ich kolejność', 'Rzuca wyjątek'], 'Nazywa się to sortowaniem stabilnym i jest obiecane w dokumentacji.'),
    51: Q('C', 'PriorityQueue ma oddawać najpierw zadanie o największym numerze. Co podać?', ['Nic', 'comparingInt(Zadanie::numer)', 'comparingInt(Zadanie::numer).reversed()', 'thenComparing(Zadanie::numer)'], 'Sama z siebie oddaje najmniejszy element.'),
    52: Q('B', 'new TreeMap<>(komparator). Co on porównuje?', ['Wartości', 'Klucze', 'Całe wpisy', 'Rozmiary'], 'Żeby ułożyć mapę po wartościach, trzeba posortować jej wpisy strumieniem.'),
    53: Q('D', 'static final Comparator<Osoba> PO_WIEKU = ... Gdzie go użyjesz?', ['Tylko w sort()', 'Tylko w TreeSet', 'Tylko raz', 'Wszędzie, gdzie trzeba porównać osoby'], 'sort(), TreeSet, PriorityQueue i max() przyjmują ten sam typ.'),
    54: Q('D', 'new TreeSet<Produkt>() i Produkt nie ma Comparable. Czy to się skompiluje?', ['Nie', 'Tylko z ostrzeżeniem o błędzie', 'Tylko gdy Produkt to rekord', 'Tak, błąd wyjdzie dopiero przy dodawaniu'], 'Kompilator nie wie, czy podasz komparator. Collections.sort() sprawdza to od razu.'),
    55: Q('C', 'Co wypisze:', ['1', '0', 'wyjątek', 'Nie skompiluje się'], 'ClassCastException: TreeSet próbuje użyć produktu jako Comparable, a on nim nie jest.', M('record Produkt(String nazwa) { }', 'Set<Produkt> s = new TreeSet<>();\ntry {\n    s.add(new Produkt("chleb"));\n    System.out.println(s.size());\n} catch (ClassCastException e) {\n    System.out.println("wyjątek");\n}')),
    56: Q('C', 'Szukasz 5 największych liczb. Trzymasz je w PriorityQueue. Którą wyrzucasz, gdy jest ich 6?', ['Największą', 'Ostatnio dodaną', 'Najmniejszą', 'Pierwszą dodaną'], 'Ona nie ma już szans na podium. poll() oddaje właśnie najmniejszą.'),
    57: Q('C', 'Z miliona liczb potrzebujesz 5 największych. Co zyskujesz bez sortowania całości?', ['Dokładniejszy wynik', 'Gotową, posortowaną listę', 'Mniej pracy i pamięci', 'Nic'], 'Pamiętasz tylko 5 liczb. Reszty nie trzeba układać.'),
    58: Q('B', 'Łączysz zachodzące przedziały. Po co najpierw sortować je po początku?', ['Żeby usunąć powtórki', 'Żeby porównywać tylko z ostatnim', 'Żeby skrócić przedziały', 'Bo lista tego wymaga'], 'Po sortowaniu wcześniejsze przedziały nie wrócą, więc wystarczy jedno przejście.'),
    59: Q('A', 'Lista zawiera tablice int[]. Jak sortować po pierwszej liczbie?', ['Comparator.comparingInt(t -> t[0])', 'Collections.sort(lista)', 'Comparator.comparing(int[])', 'lista.sort(0)'], 'Tablica nie ma Comparable, ale możesz wskazać, co z niej porównać.'),
    60: Q('A', 'Zadanie ma compareTo() po dacie. Tworzysz PriorityQueue z komparatorem po pilności. Co wyjdzie pierwsze?', ['Najpilniejsze według komparatora', 'Najwcześniejsze', 'Dodane pierwsze', 'Losowe'], 'Podany komparator zawsze wygrywa z porządkiem z klasy.'),
    61: Q('D', 'Pliki: plik2, plik10. Zwykłe sortowanie napisów stawia plik10 pierwszy. Czemu?', ['10 jest mniejsze od 2', 'Bo jest dłuższy', 'Bo to błąd Javy', 'Porównuje znaki po kolei: 1 przed 2'], 'Napis nie wie, że zawiera liczbę. Wyciągnij ją i porównaj jako int.'),
    62: Q('D', 'Czy rekord może mieć Comparable?', ['Nie, rekord jest zamknięty', 'Nie, trzeba zwykłej klasy', 'Tak, ale bez compareTo()', 'Tak, jak każda klasa'], 'Dopisujesz implements Comparable<Wersja> i metodę. Rekord sam porządku nie wymyśli.'),
    63: Q('A', 'Porównujesz wersje 2.0.0 i 1.9.9. Ile liczb wystarczy sprawdzić?', ['Jedną', 'Dwie', 'Trzy', 'Wszystkie sześć'], 'Pierwsza już się różni, więc wynik jest znany. Resztę sprawdzasz tylko przy remisie.'),
    64: Q('C', 'Użytkownik podał sortowanie „xyz”, którego nie znasz. Co najlepiej zrobić?', ['Zwrócić null', 'Nie sortować i milczeć', 'Rzucić wyjątek z nazwą „xyz”', 'Zamknąć program'], 'null wybuchnie później i w innym miejscu. Jasny komunikat od razu mówi, co poprawić.'),
    65: Q('A', 'Twoja metoda wymaga Comparatora, a chcesz zwykłego porządku liczb. Co podać?', ['Comparator.naturalOrder()', 'null', 'Integer.compareTo', 'Comparable'], 'To komparator, który po prostu woła compareTo().'),
    66: Q('B', 'Napisałeś własne sortowanie bąbelkowe. Czy używać go w programie?', ['Tak, jest szybsze', 'Nie, gotowe sort() jest dużo szybsze', 'Tak, bo znasz jego kod', 'Nie, bo nie zadziała z żadnym Comparatorem'], 'Dla 100 tysięcy elementów to różnica między sekundami a ułamkiem sekundy. Pisze się je dla nauki.'),
    67: Q('D', 'binarySearch() na nieposortowanej liście. Czego się spodziewać?', ['Najpierw ją posortuje', 'Zawsze rzuci wyjątek', 'Zadziała, tylko wolniej', 'Może nie znaleźć tego, co jest'], 'Po każdym porównaniu odrzuca połowę listy, a element może być właśnie w niej.'),
    68: Q('B', 'Metoda <T> max(List<T> l, Comparator<T> c). Czemu działa dla psów i dla dat?', ['Bo psy mają daty', 'Bo sposób porównania dostaje z zewnątrz', 'Bo używa toString()', 'Bo T to zawsze liczba'], 'Sama metoda tylko pyta „który większy?” i nic nie wie o typie.'),
    69: Q('D', 'Co daje połączenie PriorityQueue i Comparatora?', ['Kolejkę bez limitu', 'Sortowaną listę', 'Kolejkę dla wątków', 'Kolejkę z porządkiem, który sam wybierasz'], 'Raz najpilniejsze, raz najtańsze. Kod kolejki się nie zmienia.'),
    70: Q('B', 'Gdzie poza sortowaniem listy przyda się Comparator?', ['W pętli for', 'W Collections.max()', 'W String.length()', 'W metodzie hashCode()'], 'Szukanie największego też wymaga porównywania.'),
    71: Q('C', 'Collections.max(osoby) się nie kompiluje. Czego brakuje?', ['Listy', 'equals() w klasie', 'Comparable albo Comparatora', 'Importu Osoby'], 'Dopisz drugi argument, np. Comparator.comparingInt(Osoba::wiek).'),
    72: Q('A', 'osoby.stream().max(...). Co trzeba podać?', ['Comparator', 'Liczbę', 'Nic', 'Pole klasy'], 'Strumień obiektów nie zgaduje porządku. Bez argumentu jest tylko max() w IntStream i podobnych.'),
    73: Q('B', 'comparing(Osoba::adres) się nie kompiluje. Dlaczego?', ['Adres jest za długi', 'Adres nie ma Comparable', 'Osoba nie ma Comparable', 'comparing() działa tylko na liczbach'], 'Java nie wie, który adres jest mniejszy. Podaj drugi argument albo porównaj np. miasto.'),
    74: Q('A', 'Masz gotowe komparatory PO_DZIALE i PO_PENSJI. Jak je połączyć?', ['PO_DZIALE.thenComparing(PO_PENSJI)', 'PO_DZIALE + PO_PENSJI', 'PO_DZIALE.reversed(PO_PENSJI)', 'new Comparator(PO_DZIALE, PO_PENSJI)'], 'Pensja rozstrzygnie kolejność wewnątrz działu.'),
    75: Q('D', 'Potrzebujesz tylko najtańszego produktu. Co wybrać?', ['Posortować i wziąć pierwszy', 'TreeSet wszystkich', 'binarySearch()', 'Collections.min() z komparatorem'], 'Jedno przejście po liście. Sortowanie układa też całą resztę, której nie potrzebujesz.'),
    76: Q('B', 'Komparator czyta zmienną zniżka, a ty zmieniasz ją po utworzeniu komparatora. Co powie Java?', ['Weźmie nową wartość', 'Kod się nie skompiluje', 'Weźmie zero', 'Rzuci wyjątek'], 'Lambda może używać tylko zmiennych lokalnych, których już nikt nie zmienia.'),
    77: Q('D', 'compare(a, b) daje 1 i compare(b, a) też daje 1. Co grozi?', ['Nic', 'Lista się odwróci', 'Lista będzie pusta', 'Zły wynik albo wyjątek'], 'Oba nie mogą być większe od siebie. Java czasem to wykryje: „Comparison method violates its general contract!”.'),
    78: Q('D', 'Sklepy mają być ułożone od najbliższego użytkownikowi. Jak to zrobić?', ['compareTo() w klasie Sklep', 'Nie da się', 'Osobna klasa na każdego użytkownika', 'Comparator, który liczy odległość'], 'Porządek zależy od tego, kto pyta, więc nie pasuje do samej klasy sklepu.'),
    79: Q('A', 'Pole wiek jest prywatne, a klasa ma metodę wiek(). Skąd komparator w innej klasie weźmie wartość?', ['Z metody wiek()', 'Z prywatnego pola wiek', 'Z compareTo()', 'Nie da się'], 'Komparator to zwykły kod z zewnątrz, więc widzi tylko to, co klasa udostępnia.'),
    80: Q('D', 'Arrays.sort(liczby, Comparator.reverseOrder()) dla int[] się nie kompiluje. Dlaczego?', ['Tablicy nie da się sortować', 'reverseOrder() jest tylko dla napisów', 'Brakuje rozmiaru', 'int nie jest obiektem'], 'Użyj Integer[] albo posortuj rosnąco i czytaj od końca.'),
    81: Q('D', 'Który podpis jest poprawny w klasie Osoba?', ['boolean compareTo(Osoba o)', 'int compareTo(Osoba a, Osoba b)', 'void compareTo(Osoba o)', 'public int compareTo(Osoba o)'], 'Metoda z interfejsu musi być publiczna. Bez public kod się nie skompiluje.'),
    82: Q('A', 'Która lambda jest poprawnym Comparatorem<String>?', ['(a, b) -> a.length() - b.length()', 'a -> a.length()', '(a, b) -> a.length() > b.length()', '() -> 0'], 'Dwa argumenty i int w wyniku. Długości są małe i nieujemne, więc tu odejmowanie nie zaszkodzi.'),
    83: Q('B', 'Sortujesz miliony obiektów po polu int. Czemu comparingInt(), a nie comparing()?', ['Daje inną kolejność', 'Nie tworzy obiektów Integer', 'Obsługuje null', 'Sortuje malejąco'], 'comparing() zamienia liczbę na obiekt przy każdym porównaniu.'),
    84: Q('C', 'Osoby mają iść po mieście, potem po nazwisku. Ktoś napisał dwa razy sort(): najpierw po mieście, potem po nazwisku. Co wyszło?', ['To, co trzeba', 'Lista bez zmian', 'Lista po nazwisku, miasta rozrzucone', 'Wyjątek'], 'Ostatnie sortowanie jest najważniejsze. Użyj thenComparing() albo zamień kolejność.'),
    85: Q('C', 'Data zakończenia bywa null i takie zadania mają być na końcu. Co wpisać?', ['comparing(Zadanie::koniec)', 'reversed()', 'comparing(Zadanie::koniec, nullsLast(naturalOrder()))', 'thenComparing(null)'], 'Drugi argument mówi, jak porównać same daty. nullsLast na zewnątrz pilnowałoby pustych zadań, a nie dat.'),
    86: Q('A', 'Collections.sort(lista) dla klasy bez Comparable. Kiedy zobaczysz błąd?', ['Przy kompilacji', 'Przy pierwszym porównaniu', 'Dopiero przy dwóch elementach', 'Nigdy'], 'Ta metoda wymaga w typie, by elementy umiały się porównać. TreeSet zgłosi to dopiero w działaniu.'),
    87: Q('D', 'Enum Priorytet { NISKI, SREDNI, WYSOKI }. Jak ułoży go TreeSet?', ['Alfabetycznie', 'Nie umie', 'Losowo', 'W kolejności zapisania w enumie'], 'Enum ma gotowe Comparable według miejsca na liście stałych.'),
    88: Q('D', 'new PriorityQueue<Produkt>() bez komparatora i bez Comparable. Co z pierwszym add()?', ['Zadziała, bo jest jeden element', 'Zwróci false', 'Nie skompiluje się', 'Rzuci ClassCastException'], 'Kolejka od razu sprawdza, czy element umie się porównać.'),
    89: Q('A', 'Ten sam komparator powtarza się w pięciu klasach. Co zrobić?', ['Zapisać go jako stałą, np. Osoba.PO_WIEKU', 'Zostawić', 'Przenieść do compareTo()', 'Skopiować szósty raz'], 'Zmiana reguły będzie wtedy w jednym miejscu, a nazwa mówi, co robi.'),
    90: Q('A', 'Figura ma Comparable po polu powierzchni. Czy koło i kwadrat, które po niej dziedziczą, da się razem posortować?', ['Tak', 'Nie, to różne klasy', 'Tylko koła', 'Tylko po zamianie na napisy'], 'Obie są figurami, a compareTo() porównuje to, co mają wspólne.'),
    91: Q('B', 'Które zdanie jest prawdziwe?', ['Comparator zapisuje się w sortowanej klasie', 'Comparable daje jeden porządek, Comparator dowolnie wiele', 'Comparable ma metodę compare()', 'Comparator działa tylko dla liczb'], 'Pierwszy odpowiada za siebie, drugi porównuje cudze obiekty.'),
    92: Q('A', 'Które pytanie najlepiej pomaga wybrać Comparable?', ['Czy każdy uzna ten porządek za oczywisty?', 'Czy klasa ma dużo pól?', 'Czy lista jest długa?', 'Czy używam lambdy?'], 'Jeśli trzeba się zastanowić, który porządek jest domyślny, lepszy będzie Comparator.'),
    93: Q('D', 'Która linia w compareTo() jest bezpieczna dla każdej liczby int?', ['return id - inny.id;', 'return inny.id - id;', 'return id > inny.id ? 1 : -1;', 'return Integer.compare(id, inny.id);'], 'Odejmowanie może się przekręcić, a trzecia linia nigdy nie zwróci zera dla równych.'),
    94: Q('A', 'Zamieniłeś ArrayList na TreeSet i zniknęła część zamówień. Co sprawdzisz?', ['Czy różne zamówienia nie dają 0', 'Czy lista była posortowana', 'Czy zamówienia mają toString()', 'Czy TreeSet nie jest pełny'], 'TreeSet pomija element, który przy porównaniu daje remis z już obecnym.'),
    95: Q('A', 'Kto ma dostać null: nullsFirst(PO_IMIENIU). Co się stanie, gdy cała osoba jest null?', ['Stanie na początku', 'NullPointerException', 'Zostanie usunięta', 'Stanie na końcu'], 'Ta osłona chroni przed pustym elementem listy. Puste imię w środku osoby dalej rzuci wyjątek.'),
    96: Q('D', 'Osoba ma compareTo() po imieniu. Jak posortować po wieku, a remisy rozstrzygnąć tym compareTo()?', ['Samo comparingInt(Osoba::wiek)', 'Collections.sort() dwa razy', 'reversed()', 'comparingInt(Osoba::wiek).thenComparing(naturalOrder())'], 'Sam komparator nie zagląda do compareTo(). Trzeba je dopisać jawnie.'),
    97: Q('C', 'Która z tych struktur w ogóle nie korzysta z porównywania kolejności?', ['TreeMap', 'PriorityQueue', 'HashSet', 'TreeSet'], 'Pyta tylko hashCode() i equals(), czyli „czy takie samo?”, a nie „czy mniejsze?”.'),
    98: Q('A', 'BigDecimal 2.0 i 2.00: equals() daje false, a compareTo() daje 0. Co zrobi TreeSet?', ['Zostawi jeden', 'Zostawi oba', 'Rzuci wyjątek', 'Zapisze ich sumę'], 'HashSet zostawiłby oba, bo pyta equals(). To znany przykład takiej niezgodności.'),
    99: Q('C', 'Sortujesz polskie nazwiska i „Ćwik” ląduje na końcu. Jaki komparator pomoże?', ['naturalOrder()', 'reverseOrder()', 'Collator dla języka polskiego', 'comparingInt(String::length)'], 'Zwykłe porównanie zna tylko numery znaków. Collator.getInstance(Locale.of("pl")) zna alfabet.'),
    100: Q('C', 'comparingInt(o -> o.wiek()).reversed() się nie kompiluje. Jak to naprawić?', ['Usunąć comparingInt()', 'Zamienić int na long', 'Napisać (Osoba o) -> albo Osoba::wiek', 'Dodać drugi reversed()'], 'Przez dopisane reversed() Java nie potrafi odgadnąć typu zmiennej o. Trzeba jej pomóc.'),
  },
  grafiki: [
    { plik: 'q-znak', pytania: [9, 10, 27, 28], svg: ['warstwy', { title: 'Co znaczy wynik compare(a, b)?',
      alt: 'Liczba ujemna: a stoi wcześniej. Zero: remis. Liczba dodatnia: a stoi później.',
      rows: [{ name: '-14 albo -1', desc: 'liczba ujemna', tag: 'a, potem b', tone: 'net' }, { name: '0', desc: 'zero', tag: 'remis', tone: 'brak' }, { name: '1 albo 25', desc: 'liczba dodatnia', tag: 'b, potem a', tone: 'vio' }], note: 'Wielkość liczby nie ma znaczenia, liczy się tylko znak.' }] },
    { plik: 'q-wybor', pytania: [2, 5, 6, 7, 11, 12, 18, 78, 91, 92], svg: ['warstwy', { title: 'Comparable czy Comparator?',
      alt: 'Jeden oczywisty porządek we własnej klasie to Comparable. Kilka porządków, cudza klasa albo porządek zależny od sytuacji to Comparator.',
      rows: [{ name: 'numer wersji', desc: 'jeden oczywisty porządek, twoja klasa', tag: 'Comparable', tone: 'ok' }, { name: 'produkty', desc: 'raz cena, raz ocena, raz nazwa', tag: 'Comparator', tone: 'vio' }, { name: 'cudza klasa', desc: 'nie zmienisz jej kodu', tag: 'Comparator', tone: 'vio' }, { name: 'najbliższy sklep', desc: 'zależy od tego, kto pyta', tag: 'Comparator', tone: 'vio' }], note: 'Możesz mieć oba naraz. Podany komparator zawsze wygrywa.' }] },
    { plik: 'q-remis', pytania: [36, 37, 94, 97, 98], svg: ['warstwy', { title: 'Punkty (5,1) i (5,2), porównywane tylko po x',
      alt: 'ArrayList ma dwa elementy, HashSet dwa, TreeSet jeden, bo porównanie dało zero.',
      rows: [{ name: 'ArrayList', desc: 'o nic nie pyta', tag: '2 punkty', tone: 'ok' }, { name: 'HashSet', desc: 'pyta equals(): różne', tag: '2 punkty', tone: 'ok' }, { name: 'TreeSet', desc: 'pyta compareTo(): 0, czyli to samo', tag: '1 punkt', tone: 'no' }], note: 'Naprawa: przy równym x porównaj y.' }] },
    { plik: 'q-reversed', pytania: [22, 23, 45, 74], svg: ['warstwy', { title: 'Ala 20, Ola 20, Jan 30: gdzie dać reversed()?',
      alt: 'reversed po wieku odwraca tylko wiek: Jan, Ala, Ola. reversed na końcu odwraca też imiona: Jan, Ola, Ala.',
      rows: [{ name: 'wiek, imię', desc: 'bez odwracania', tag: 'Ala Ola Jan', tone: 'net' }, { name: 'po wieku', desc: 'wiek.reversed(), potem imię', tag: 'Jan Ala Ola', tone: 'ok' }, { name: 'na końcu', desc: 'wiek, potem imię, reversed()', tag: 'Jan Ola Ala', tone: 'vio' }], note: 'reversed() odwraca wszystko, co stoi przed nim.' }] },
    { plik: 'q-stabilne', pytania: [26, 49, 50, 84], svg: ['przeplyw', { title: 'Dwa sortowania po kolei',
      alt: 'Najpierw po imieniu: Adam 30, Beata 25, Cezary 30, Dawid 25. Potem po wieku: Beata, Dawid, Adam, Cezary.',
      steps: [{ code: 'po imieniu', lines: ['Adam 30', 'Beata 25', 'Cezary 30', 'Dawid 25'], tone: 'net' }, { code: 'po wieku', lines: ['Beata 25', 'Dawid 25', 'Adam 30', 'Cezary 30'], tone: 'ok' }, { code: 'remisy', lines: ['Beata przed Dawidem', 'Adam przed Cezarym'], tone: 'vio' }],
      note: 'Najważniejszy warunek sortuj jako ostatni albo użyj thenComparing().' }] },
    { plik: 'q-kiedy-blad', pytania: [54, 55, 71, 86, 88], svg: ['warstwy', { title: 'Klasa bez Comparable, brak komparatora',
      alt: 'Collections.sort i max nie skompilują się. TreeSet i PriorityQueue skompilują się, ale rzucą wyjątek przy dodawaniu.',
      rows: [{ name: 'Collections.sort()', desc: 'wykrywa to kompilator', tag: 'nie kompiluje', tone: 'host' }, { name: 'Collections.max()', desc: 'wykrywa to kompilator', tag: 'nie kompiluje', tone: 'host' }, { name: 'TreeSet', desc: 'dopiero przy add()', tag: 'wyjątek', tone: 'no' }, { name: 'PriorityQueue', desc: 'dopiero przy add()', tag: 'wyjątek', tone: 'no' }], note: 'Wyjątek to ClassCastException.' }] },
    { plik: 'q-null', pytania: [34, 35, 85, 95], svg: ['warstwy', { title: 'null na liście: b, null, a',
      alt: 'naturalOrder rzuca wyjątek, nullsFirst daje null, a, b, nullsLast daje a, b, null.',
      rows: [{ name: 'naturalOrder()', desc: 'null nie umie się porównać', tag: 'wyjątek', tone: 'no' }, { name: 'nullsFirst(...)', desc: 'null na początek', tag: 'null a b', tone: 'ok' }, { name: 'nullsLast(...)', desc: 'null na koniec', tag: 'a b null', tone: 'ok' }], note: 'W nawiasie podaj, jak porównać resztę elementów.' }] },
    { plik: 'q-wersje', pytania: [40, 47, 61, 63], svg: ['przeplyw', { title: '1.9.9 i 1.10.0',
      alt: 'Pierwsze liczby są równe, drugie to 9 i 10, więc 1.10.0 jest nowsza. Ostatnich liczb nie trzeba sprawdzać.',
      steps: [{ code: '1 i 1', lines: ['remis', 'sprawdź dalej'], tone: 'brak' }, { code: '9 i 10', lines: ['9 jest mniejsze', 'wynik znany'], tone: 'ok' }, { code: '9 i 0', lines: ['już nie trzeba', 'sprawdzać'], tone: 'brak' }],
      note: 'Jako napisy wyszłoby odwrotnie, bo znak 1 stoi przed 9.' }] },
  ],
};
