// 03/07 Comparator
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
const P = 'record Produkt(String nazwa, int cena) { }';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Liczby i napisy mają oczywistą kolejność. A produkty w sklepie? Raz od najtańszego, raz alfabetycznie, raz od najlepiej ocenianych. `Comparator` to obiekt, który odpowiada na jedno pytanie: który z tych dwóch ma stać wcześniej. Możesz mieć ich tyle, ile chcesz.' },
    { naglowek: 'Czym jest Comparator — i czym różni się od Comparable', tekst: '`Comparator` ma metodę `compare(a, b)`. Zwraca liczbę, w której liczy się tylko znak:\n- ujemna: `a` stoi przed `b`,\n- zero: remis,\n- dodatnia: `a` stoi po `b`.\n\n`Comparable` brzmi podobnie, ale jest częścią samej klasy: obiekt mówi, jak porównać się z innym (`compareTo`). Taki porządek jest jeden, zwany naturalnym. `Comparator` stoi obok klasy, więc pasuje też do klas, których nie możesz zmienić.', grafika: { plik: 'znak', svg: ['warstwy', {
      title: 'compare(a, b) według ceny',
      alt: 'Dla cen 5 i 9 wynik jest ujemny i a stoi pierwsze. Dla 7 i 7 wynik to zero, czyli remis. Dla 9 i 5 wynik jest dodatni i a stoi za b.',
      rows: [{ name: 'a = 5, b = 9', desc: 'wynik ujemny', tag: 'a przed b', tone: 'ok' }, { name: 'a = 7, b = 7', desc: 'zero', tag: 'remis', tone: 'brak' }, { name: 'a = 9, b = 5', desc: 'wynik dodatni', tag: 'a po b', tone: 'host' }],
      note: 'Ważny jest znak. -1 i -100 znaczą to samo.' }] } },
    { naglowek: 'Comparable jako wbudowana metryka, Comparator jako zewnętrzna miarka', nowyNaglowek: 'Comparable jako wbudowany numer, Comparator jako zewnętrzna miarka', tekst: '`Comparable` to numer wytłoczony na produkcie: jeden, na stałe. `Comparator` to miarka, którą przykładasz z zewnątrz. Raz mierzysz wagę, raz wysokość, raz cenę. Produkt się nie zmienia, zmienia się tylko miarka.' },
    { naglowek: 'Jedna klasa, wiele Comparatorów', tekst: 'Rekord z trzema polami i trzy sposoby układania. Zapis `Product::price` znaczy „weź z produktu cenę”.', kod: `record Product(String name, double price, int quantity) { }

Comparator<Product> poCenie = Comparator.comparingDouble(Product::price);
Comparator<Product> poNazwie = Comparator.comparing(Product::name);
Comparator<Product> poIlosci = Comparator.comparingInt(Product::quantity);` },
    { naglowek: 'Tworzenie Comparatora — od lambdy do fabryki metod', tekst: 'Te dwa zapisy robią to samo. Drugi czyta się jak zdanie: porównaj według długości.', kod: `List<String> slowa = new ArrayList<>(List.of("banana", "fig", "apple", "kiwi"));

Comparator<String> lambda = (a, b) -> Integer.compare(a.length(), b.length());
Comparator<String> krocej = Comparator.comparingInt(String::length);

slowa.sort(krocej);
System.out.println(slowa); // [fig, kiwi, apple, banana]` },
    { naglowek: 'Łączenie kryteriów: sortowanie produktów po cenie i nazwie', tekst: 'Od najdroższego, a przy tej samej cenie alfabetycznie. Ważne miejsce `reversed()`: odwraca wszystko, co stoi przed nim, więc nazwa po nim zostaje w zwykłej kolejności.', kod: `record Product(String name, double price) { }

List<Product> produkty = new ArrayList<>(List.of(
    new Product("Mysz", 150),
    new Product("Laptop", 3500),
    new Product("Klawiatura", 150)));

produkty.sort(Comparator.comparingDouble(Product::price)
                        .reversed()
                        .thenComparing(Product::name));

for (Product p : produkty) System.out.println(p.name() + " " + p.price());
// Laptop 3500.0, Klawiatura 150.0, Mysz 150.0` },
    { naglowek: 'Co dzieje się przy comparator1.thenComparing(comparator2)', tekst: '1. Najpierw porównuje pierwszy.\n2. Wynik inny niż zero? Koniec, drugi w ogóle się nie odzywa.\n3. Zero, czyli remis? Dopiero teraz pytany jest drugi.\n4. Kolejne `thenComparing` działają tak samo: każdy czeka na remis wszystkich poprzednich.', grafika: { plik: 'lancuch', svg: ['warstwy', {
      title: 'Najpierw cena, potem nazwa',
      alt: 'Przy cenach 100 i 200 decyduje cena, a nazwa nie jest sprawdzana. Przy cenach 100 i 100 jest remis i decyduje nazwa. Gdy oba są równe, wynik to zero.',
      rows: [{ name: 'Mysz 100, Hub 200', desc: 'cena rozstrzyga, nazwy nikt nie pyta', tag: 'Mysz pierwsza', tone: 'ok' }, { name: 'Mysz 100, Hub 100', desc: 'remis cen, więc decyduje nazwa', tag: 'Hub pierwszy', tone: 'host' }, { name: 'Hub 100, Hub 100', desc: 'remis w obu', tag: 'wynik 0', tone: 'brak' }],
      note: 'Drugie kryterium działa tylko przy remisie pierwszego.' }] } },
    { naglowek: 'comparingInt/Double/Long unikają zbędnego autoboxingu', tekst: '`comparing` pracuje na obiektach, więc każdą liczbę `int` musi zapakować w `Integer`. `comparingInt`, `comparingDouble` i `comparingLong` tego nie robią. Dla liczb bierz je, a `comparing` zostaw dla napisów, dat i innych obiektów.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Klik w nagłówek kolumny w tabeli: każda kolumna ma swój `Comparator`.\n- „Sortuj: od najtańszych” w sklepie.\n- Porządek w `TreeSet` i `TreeMap`.\n- Najdroższy, najstarszy, najlepszy: `Collections.max(lista, comparator)`.' },
    { naglowek: 'Pułapka: sortowanie listy zawierającej null', tekst: 'Porównanie woła metodę na elemencie, a na `null` nic nie da się wywołać. Jedna pusta wartość w środku listy i całe sortowanie kończy się `NullPointerException`.' },
    { naglowek: 'Sortowanie listy z null bez zabezpieczenia', tekst: 'Nie widać tego przy kompilacji. Program przerwie się dopiero podczas sortowania.', kod: `List<String> imiona = new ArrayList<>(List.of("Ola", "Jan"));
imiona.add(null);
imiona.sort(Comparator.naturalOrder()); // NullPointerException` },
    { naglowek: 'Naprawa: Comparator.nullsFirst()/nullsLast()', tekst: '`nullsFirst(...)` ustawia puste na początku, `nullsLast(...)` na końcu. W nawiasie podajesz, jak układać resztę.', kod: `List<String> imiona = new ArrayList<>(List.of("Ola", "Jan"));
imiona.add(null);
imiona.sort(Comparator.nullsLast(Comparator.naturalOrder()));
System.out.println(imiona); // [Jan, Ola, null]` },
    { naglowek: 'Kiedy Comparable, kiedy Comparator', tekst: '`Comparable` daj klasie, która ma jedną oczywistą kolejność: data, kwota, numer wersji.\n\n`Comparator` napisz, gdy kolejności jest kilka, zależy od sytuacji albo klasa nie jest twoja. Można mieć oba naraz: jedną domyślną i kilka na życzenie.' },
    { naglowek: 'Katalog metod: Comparator (metody statyczne i domyślne)', tekst: 'Tworzenie:\n- `Comparator.comparing(X::pole)`: po napisie, dacie, innym obiekcie,\n- `comparingInt`, `comparingDouble`, `comparingLong`: po liczbie,\n- `naturalOrder()`: zwykły porządek, rosnąco,\n- `reverseOrder()`: zwykły porządek, malejąco.\n\nŁączenie:\n- `.thenComparing(...)`: co przy remisie,\n- `.reversed()`: odwróć wszystko do tego miejsca.\n\nPuste wartości: `nullsFirst(...)`, `nullsLast(...)`.\n\nUżycie: `lista.sort(c)`, `Collections.sort(lista, c)`, `Arrays.sort(tablica, c)`, `Collections.max(lista, c)`, `new TreeSet<>(c)`, `new TreeMap<>(c)`.', kod: `record Product(String name, double price, int quantity) { }

List<Product> produkty = new ArrayList<>(List.of(
    new Product("Klawiatura", 200, 15),
    new Product("Mysz", 150, 50),
    new Product("Monitor", 2000, 15)));

// ilość rosnąco, przy remisie cena malejąco, na końcu nazwa
produkty.sort(Comparator.comparingInt(Product::quantity)
    .thenComparing(Comparator.comparingDouble(Product::price).reversed())
    .thenComparing(Product::name));
for (Product p : produkty) System.out.println(p.name()); // Monitor, Klawiatura, Mysz

Product najdrozszy = Collections.max(produkty, Comparator.comparingDouble(Product::price));
System.out.println(najdrozszy.name()); // Monitor` },
    { naglowek: 'Podsumowanie', tekst: '`Comparator` mówi, który z dwóch elementów stoi wcześniej. Najczęściej wystarczy `Comparator.comparing(...)`, a remis rozstrzyga `thenComparing(...)`. `reversed()` odwraca wszystko, co stoi przed nim. Listę z `null` ratują `nullsFirst` i `nullsLast`. `Comparable` to jeden porządek wpisany w klasę, a Comparatorów możesz mieć wiele.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Lista słów {"pies","kot","słoń","mrówka"}. Napisz Comparator<String> jako lambdę porównującą długości i posortuj listę rosnąco.', hint: 'Lambda dostaje dwa słowa: (a, b) -> Integer.compare(...).', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("pies", "kot", "słoń", "mrówka"));
    Comparator<String> byLength = (a, b) -> Integer.compare(a.length(), b.length());
    words.sort(byLength);
    System.out.println(words); // [kot, pies, słoń, mrówka]
}` },
    2: { prompt: 'Zapisz porównywanie słów {"pies","kot","słoń","mrówka"} po długości na dwa sposoby: jako lambdę i przez Comparator.comparingInt. Posortuj nimi dwie kopie listy i sprawdź, czy wynik jest ten sam.', hint: 'Zrób kopię listy, zanim posortujesz pierwszą.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> first = new ArrayList<>(List.of("pies", "kot", "słoń", "mrówka"));
    List<String> second = new ArrayList<>(first);
    first.sort((a, b) -> Integer.compare(a.length(), b.length()));
    second.sort(Comparator.comparingInt(String::length));
    System.out.println(first + " " + second);
    System.out.println("Takie same: " + first.equals(second)); // true
}` },
    3: { hint: 'reverseOrder() działa dla typów, które same umieją się porównać, np. Integer i String.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> numbers = new ArrayList<>(List.of(5, 3, 8, 1, 9));
    numbers.sort(Comparator.reverseOrder());
    System.out.println(numbers); // [9, 8, 5, 3, 1]
}` },
    4: { prompt: 'Lista {"banan","jabłko","gruszka","ananas"}. Posortuj ją rosnąco przez Comparator.naturalOrder().', hint: 'To ta sama kolejność, której używa Collections.sort(lista).', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> fruits = new ArrayList<>(List.of("banan", "jabłko", "gruszka", "ananas"));
    fruits.sort(Comparator.naturalOrder());
    System.out.println(fruits); // [ananas, banan, gruszka, jabłko]
}` },
    5: { prompt: 'Lista {"aa","bb","a","cc","b"}. Posortuj po długości, a przy remisie alfabetycznie, przez thenComparing.', hint: 'Do thenComparing() możesz przekazać Comparator.naturalOrder().', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("bb", "aa", "b", "cc", "a"));
    words.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    System.out.println(words); // [a, b, aa, bb, cc]
}` },
    6: { prompt: 'Lista {"banana","fig","apple","kiwi","cherry"}. Posortuj od najdłuższego słowa.', hint: 'Zbuduj porównanie po długości i dopisz .reversed().', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("banana", "fig", "apple", "kiwi", "cherry"));
    words.sort(Comparator.comparingInt(String::length).reversed());
    System.out.println(words); // [banana, cherry, apple, kiwi, fig]; przy remisie zostaje dawna kolejność
}` },
    7: { prompt: 'Klasa Person(name, age). Lista 5 osób w różnym wieku. Posortuj od najmłodszej.', hint: 'Wiek to liczba, więc weź Comparator.comparingInt(...).', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(new Person("Ewa", 34), new Person("Adam", 22),
        new Person("Beata", 45), new Person("Cezary", 19), new Person("Dawid", 28)));
    people.sort(Comparator.comparingInt(Person::age));
    for (Person p : people) System.out.println(p.name() + " " + p.age()); // Cezary, Adam, Dawid, Ewa, Beata
}` },
    8: { prompt: 'Osoby: Ewa 34, Adam 22, Beata 45, Cezary 19, Dawid 28. Posortuj je alfabetycznie po imieniu.', hint: 'Imię to napis, więc wystarczy Comparator.comparing(...).', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(new Person("Ewa", 34), new Person("Adam", 22),
        new Person("Beata", 45), new Person("Cezary", 19), new Person("Dawid", 28)));
    people.sort(Comparator.comparing(Person::name));
    for (Person p : people) System.out.println(p.name() + " " + p.age()); // Adam, Beata, Cezary, Dawid, Ewa
}` },
    9: { prompt: 'Osoby: Ewa 30, Adam 30, Beata 45, Cezary 19, Dawid 28. Posortuj od najstarszej, a przy równym wieku alfabetycznie.', hint: 'reversed() postaw zaraz po wieku, przed thenComparing(). Inaczej odwróci też imiona.', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(new Person("Ewa", 30), new Person("Adam", 30),
        new Person("Beata", 45), new Person("Cezary", 19), new Person("Dawid", 28)));
    people.sort(Comparator.comparingInt(Person::age).reversed().thenComparing(Person::name));
    for (Person p : people) System.out.println(p.name() + " " + p.age()); // Beata, Adam, Ewa, Dawid, Cezary
}` },
    10: { prompt: 'Lista {"c", null, "a", null, "b"}. Posortuj jedną kopię z null na początku, a drugą z null na końcu.', hint: 'List.of() nie przyjmie null. Użyj Arrays.asList().', solution: imp('ArrayList', 'Arrays', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> first = new ArrayList<>(Arrays.asList("c", null, "a", null, "b"));
    List<String> last = new ArrayList<>(first);
    first.sort(Comparator.nullsFirst(Comparator.naturalOrder()));
    last.sort(Comparator.nullsLast(Comparator.naturalOrder()));
    System.out.println(first); // [null, null, a, b, c]
    System.out.println(last);  // [a, b, c, null, null]
}` },
    11: { prompt: 'Klasa Product(name, price, quantity) i lista 5 produktów, w tym dwa po 150 zł. Posortuj po cenie rosnąco, potem malejąco. Czy drugi wynik to dokładne odbicie pierwszego?', hint: 'Przyjrzyj się produktom w tej samej cenie. Sortowanie nie zmienia ich wzajemnej kolejności.', solution: imp('ArrayList', 'Comparator', 'List') + `record Product(String name, double price, int quantity) {
    @Override public String toString() { return name + " " + price; }
}

public static void main(String[] args) {
    List<Product> products = new ArrayList<>(List.of(new Product("Laptop", 3500, 3), new Product("Mysz", 150, 50),
        new Product("Monitor", 2000, 10), new Product("Klawiatura", 300, 25), new Product("Hub", 150, 100)));
    products.sort(Comparator.comparingDouble(Product::price));
    System.out.println(products); // Mysz, Hub, Klawiatura, Monitor, Laptop
    products.sort(Comparator.comparingDouble(Product::price).reversed());
    System.out.println(products); // Laptop, Monitor, Klawiatura, Mysz, Hub: przy remisie nadal Mysz przed Hubem
}` },
    12: { prompt: 'Klasa Student(name, grade). Lista 6 studentów, kilku z tą samą oceną. Posortuj od najlepszej oceny, a przy remisie alfabetycznie.', hint: 'Ocena jest typu double, więc comparingDouble. Potem reversed() i thenComparing().', solution: imp('ArrayList', 'Comparator', 'List') + `record Student(String name, double grade) { }

public static void main(String[] args) {
    List<Student> students = new ArrayList<>(List.of(new Student("Ewa", 4.5), new Student("Adam", 5.0),
        new Student("Beata", 4.5), new Student("Cezary", 3.0), new Student("Dawid", 5.0), new Student("Franek", 4.0)));
    students.sort(Comparator.comparingDouble(Student::grade).reversed().thenComparing(Student::name));
    for (Student s : students) System.out.println(s.name() + " " + s.grade()); // Adam, Dawid, Beata, Ewa, Franek, Cezary
}` },
    13: { prompt: 'Lista {"bb","aa","c","dd","a"}. Posortuj od najkrótszych, a przy remisie od końca alfabetu.', hint: 'thenComparing() przyjmie też gotowy Comparator, np. Comparator.reverseOrder().', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("bb", "aa", "c", "dd", "a"));
    words.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.reverseOrder()));
    System.out.println(words); // [c, a, dd, bb, aa]
}` },
    14: { prompt: 'Tablica par int[][] {{3,4},{1,1},{5,0},{2,2}}. Posortuj ją po sumie liczb w parze, rosnąco.', hint: 'Arrays.sort(tablica, comparator). Każda para to jeden element, czyli int[].', solution: imp('Arrays', 'Comparator') + `public static void main(String[] args) {
    int[][] pairs = {{3, 4}, {1, 1}, {5, 0}, {2, 2}};
    Arrays.sort(pairs, Comparator.comparingInt(p -> p[0] + p[1]));
    System.out.println(Arrays.deepToString(pairs)); // [[1, 1], [2, 2], [5, 0], [3, 4]]
}` },
    15: { prompt: 'TreeSet<Person> porównujący tylko wiek. Dodaj dwie różne osoby w tym samym wieku i sprawdź, ile ich zostało. Wyjaśnij dlaczego i napraw porównanie.', hint: 'Dla TreeSet wynik 0 znaczy „to już mam”. Dołóż drugie kryterium.', solution: imp('Comparator', 'TreeSet') + `record Person(String name, int age) { }

public static void main(String[] args) {
    TreeSet<Person> byAge = new TreeSet<>(Comparator.comparingInt(Person::age));
    byAge.add(new Person("Ewa", 30));
    System.out.println(byAge.add(new Person("Adam", 30))); // false: porównanie dało 0, a equals() nikt nie pytał
    System.out.println(byAge.size()); // 1

    TreeSet<Person> fixed = new TreeSet<>(Comparator.comparingInt(Person::age).thenComparing(Person::name));
    fixed.add(new Person("Ewa", 30));
    fixed.add(new Person("Adam", 30));
    System.out.println(fixed.size()); // 2
}` },
    16: { prompt: 'Klasa Employee(department, salary). Lista 8 pracowników z kilku działów. Posortuj alfabetycznie po dziale, a w dziale od najwyższej pensji.', hint: 'Odwróć tylko pensję: zbuduj dla niej osobny Comparator z reversed() i włóż go do thenComparing().', solution: imp('ArrayList', 'Comparator', 'List') + `record Employee(String department, double salary) { }

public static void main(String[] args) {
    List<Employee> employees = new ArrayList<>(List.of(new Employee("IT", 8000), new Employee("HR", 6000),
        new Employee("IT", 9500), new Employee("Sales", 7000), new Employee("HR", 6500), new Employee("IT", 7200),
        new Employee("Sales", 7800), new Employee("HR", 5900)));
    employees.sort(Comparator.comparing(Employee::department)
        .thenComparing(Comparator.comparingDouble(Employee::salary).reversed()));
    for (Employee e : employees) System.out.println(e.department() + " " + e.salary());
    // HR 6500, 6000, 5900; IT 9500, 8000, 7200; Sales 7800, 7000
}` },
    17: { prompt: 'Lista {"Banana","apple","Cherry","aVocado"}. Posortuj ją raz zwyczajnie, a raz bez patrzenia na wielkość liter (String.CASE_INSENSITIVE_ORDER).', hint: 'CASE_INSENSITIVE_ORDER to gotowy Comparator zapisany w klasie String.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("Banana", "apple", "Cherry", "aVocado"));
    words.sort(Comparator.naturalOrder());
    System.out.println(words); // [Banana, Cherry, aVocado, apple]: wielkie litery przed małymi
    words.sort(String.CASE_INSENSITIVE_ORDER);
    System.out.println(words); // [apple, aVocado, Banana, Cherry]
}` },
    18: { prompt: 'Klasa Person(name, age, city). Lista 7 osób. Posortuj po mieście, potem po wieku, a na końcu po imieniu.', hint: 'Trzy kryteria to comparing() i dwa razy thenComparing. Dla wieku jest thenComparingInt().', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age, String city) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(new Person("Ewa", 30, "Kraków"), new Person("Adam", 25, "Warszawa"),
        new Person("Beata", 30, "Kraków"), new Person("Cezary", 22, "Warszawa"), new Person("Dawid", 40, "Gdańsk"),
        new Person("Franek", 25, "Kraków"), new Person("Grażyna", 35, "Gdańsk")));
    people.sort(Comparator.comparing(Person::city).thenComparingInt(Person::age).thenComparing(Person::name));
    for (Person p : people) System.out.println(p.city() + " " + p.age() + " " + p.name());
    // Grażyna, Dawid, Franek, Beata, Ewa, Cezary, Adam
}` },
    19: { prompt: 'Napisz metodę <T> void sortAndPrint(List<T> list, Comparator<T> cmp). Użyj jej dla liczb (malejąco) i dla napisów (po długości).', hint: 'Metoda nie musi wiedzieć, czym jest T. Wystarczy jej Comparator.', solution: imp('ArrayList', 'Comparator', 'List') + `static <T> void sortAndPrint(List<T> list, Comparator<T> cmp) {
    list.sort(cmp);
    System.out.println(list);
}

public static void main(String[] args) {
    sortAndPrint(new ArrayList<>(List.of(5, 2, 8, 1)), Comparator.reverseOrder());               // [8, 5, 2, 1]
    sortAndPrint(new ArrayList<>(List.of("banana", "fig", "apple")), Comparator.comparingInt(String::length)); // [fig, apple, banana]
}` },
    20: { prompt: 'Mapa priorytetów {"pilne":1,"ważne":2,"zwykłe":3} i lista {"zwykłe","pilne","inne","ważne","pilne"}. Posortuj listę według liczb z mapy. Słowo, którego w mapie nie ma, ma trafić na koniec.', hint: 'Lambda może zajrzeć do mapy. Brakujące słowo obsłuży getOrDefault().', solution: imp('ArrayList', 'Comparator', 'List', 'Map') + `public static void main(String[] args) {
    Map<String, Integer> priorities = Map.of("pilne", 1, "ważne", 2, "zwykłe", 3);
    List<String> tasks = new ArrayList<>(List.of("zwykłe", "pilne", "inne", "ważne", "pilne"));
    tasks.sort(Comparator.comparingInt(t -> priorities.getOrDefault(t, Integer.MAX_VALUE)));
    System.out.println(tasks); // [pilne, pilne, ważne, zwykłe, inne]
}` },
    21: { prompt: 'Klasa Employee(name, manager, salary). Lista 6 pracowników. Menedżerowie mają być przed pozostałymi, a w każdej grupie od najwyższej pensji.', hint: 'Zwykle false stoi przed true. Odwróć to przez reversed().', solution: imp('ArrayList', 'Comparator', 'List') + `record Employee(String name, boolean manager, double salary) { }

public static void main(String[] args) {
    List<Employee> employees = new ArrayList<>(List.of(new Employee("Ewa", true, 9000), new Employee("Adam", false, 6000),
        new Employee("Beata", true, 11000), new Employee("Cezary", false, 7000), new Employee("Franek", true, 9500),
        new Employee("Grażyna", false, 6200)));
    employees.sort(Comparator.comparing(Employee::manager).reversed()
        .thenComparing(Comparator.comparingDouble(Employee::salary).reversed()));
    for (Employee e : employees) System.out.println((e.manager() ? "[M] " : "    ") + e.name() + " " + e.salary());
    // Beata, Franek, Ewa, Cezary, Grażyna, Adam
}` },
    22: { prompt: 'Napisz własną klasę ComparatorChain<T>, która dostaje List<Comparator<T>> i pyta je po kolei: decyduje pierwszy wynik różny od zera. Przetestuj na produktach: cena, potem nazwa.', hint: 'To samo robi thenComparing(). Gdy wszystkie dadzą 0, zwróć 0.', solution: imp('ArrayList', 'Comparator', 'List') + `class ComparatorChain<T> implements Comparator<T> {
    private final List<Comparator<T>> comparators;
    ComparatorChain(List<Comparator<T>> comparators) { this.comparators = comparators; }
    @Override public int compare(T a, T b) {
        for (Comparator<T> c : comparators) {
            int result = c.compare(a, b);
            if (result != 0) return result; // dalszych już nie pytamy
        }
        return 0;
    }
}
record Product(String name, double price) { }

public static void main(String[] args) {
    List<Product> products = new ArrayList<>(List.of(new Product("B", 10), new Product("A", 10), new Product("C", 5)));
    products.sort(new ComparatorChain<>(List.of(Comparator.comparingDouble(Product::price), Comparator.comparing(Product::name))));
    for (Product p : products) System.out.println(p.name() + " " + p.price()); // C, A, B
}` },
    23: { prompt: 'Zadania mają pole level: ile kroków musi je poprzedzać. Posortuj je od najniższego poziomu, a na tym samym poziomie alfabetycznie. Dostaniesz kolejność, w której można je wykonać.', hint: 'Poziomy są już policzone, więc wystarczy comparingInt() i thenComparing().', solution: imp('ArrayList', 'Comparator', 'List') + `record Task(String name, int level) { }

public static void main(String[] args) {
    List<Task> tasks = new ArrayList<>(List.of(new Task("Kompiluj", 1), new Task("Pobierz biblioteki", 0),
        new Task("Testuj", 2), new Task("Pakuj", 2), new Task("Sklonuj repozytorium", 0)));
    tasks.sort(Comparator.comparingInt(Task::level).thenComparing(Task::name));
    for (Task t : tasks) System.out.println(t.level() + " " + t.name());
    // Pobierz biblioteki, Sklonuj repozytorium, Kompiluj, Pakuj, Testuj
}` },
    24: { prompt: 'Lista 20 produktów (name, price). Znajdź 5 najdroższych, nie zmieniając kolejności oryginalnej listy.', hint: 'Posortuj kopię malejąco i weź subList(0, 5).', solution: imp('ArrayList', 'Comparator', 'List') + `record Product(String name, int price) { }

public static void main(String[] args) {
    List<Product> products = new ArrayList<>();
    for (int i = 1; i <= 20; i++) products.add(new Product("Produkt" + i, i * 37 % 200));

    List<Product> sorted = new ArrayList<>(products);
    sorted.sort(Comparator.comparingInt(Product::price).reversed().thenComparing(Product::name));
    for (Product p : sorted.subList(0, 5)) System.out.println(p.name() + " " + p.price());
    // Produkt16 192, Produkt5 185, Produkt10 170, Produkt15 155, Produkt4 148
    System.out.println("Pierwszy na oryginalnej: " + products.get(0).name()); // Produkt1
}` },
    25: { prompt: 'Lista osób, w tym trzy trzydziestoletnie. Posortuj tylko po wieku i sprawdź, czy rówieśnicy zachowali kolejność z listy.', hint: 'Takie zachowanie nazywa się stabilnością. List.sort() je gwarantuje.', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String name, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(new Person("Zofia", 30), new Person("Adam", 25),
        new Person("Marek", 30), new Person("Beata", 30)));
    people.sort(Comparator.comparingInt(Person::age));
    for (Person p : people) System.out.println(p.age() + " " + p.name());
    // Adam, Zofia, Marek, Beata: trzydziestolatki stoją tak, jak na początku
}` },
    26: { prompt: 'Wersje programu jako napisy: {"1.2.10","1.2.9","1.10.0","1.2","2.0.0"}. Napisz Comparator<String>, który porównuje je liczbami, a nie literami. „1.2” traktuj jak „1.2.0”.', hint: 'Podziel przez split("\\\\.") i porównuj kolejne części przez Integer.compare. Brakująca część to 0.', solution: imp('ArrayList', 'Comparator', 'List') + `static int part(String[] parts, int i) { return i < parts.length ? Integer.parseInt(parts[i]) : 0; }

static int compareVersions(String a, String b) {
    String[] x = a.split("\\\\."), y = b.split("\\\\.");
    for (int i = 0; i < Math.max(x.length, y.length); i++) {
        int result = Integer.compare(part(x, i), part(y, i));
        if (result != 0) return result;
    }
    return 0;
}

public static void main(String[] args) {
    List<String> versions = new ArrayList<>(List.of("1.2.10", "1.2.9", "1.10.0", "1.2", "2.0.0"));
    versions.sort(Comparator.naturalOrder());
    System.out.println(versions); // [1.10.0, 1.2, 1.2.10, 1.2.9, 2.0.0]: źle, bo porównuje znaki
    versions.sort((a, b) -> compareVersions(a, b));
    System.out.println(versions); // [1.2, 1.2.9, 1.2.10, 1.10.0, 2.0.0]
}` },
    27: { prompt: 'Klasa FileEntry(name, directory, size). Foldery i pliki są wymieszane. Ustaw foldery przed plikami, a w każdej grupie układaj alfabetycznie, bez patrzenia na wielkość liter.', hint: 'comparing(FileEntry::directory).reversed() daje foldery pierwsze. thenComparing() przyjmie też drugi argument: jak porównywać nazwy.', solution: imp('ArrayList', 'Comparator', 'List') + `record FileEntry(String name, boolean directory, long size) { }

public static void main(String[] args) {
    List<FileEntry> entries = new ArrayList<>(List.of(new FileEntry("readme.txt", false, 100), new FileEntry("src", true, 0),
        new FileEntry("Docs", true, 0), new FileEntry("pom.xml", false, 200), new FileEntry("Dockerfile", false, 50)));
    entries.sort(Comparator.comparing(FileEntry::directory).reversed()
        .thenComparing(FileEntry::name, String.CASE_INSENSITIVE_ORDER));
    for (FileEntry e : entries) System.out.println((e.directory() ? "[folder] " : "[plik]   ") + e.name());
    // Docs, src, Dockerfile, pom.xml, readme.txt
}` },
    28: { prompt: 'Klasa Point(x,y) i lista 6 punktów. Znajdź 3 leżące najbliżej punktu (0,0).', hint: 'Odległość to pierwiastek z x*x + y*y. Do samego porównania pierwiastek nie jest potrzebny.', solution: imp('ArrayList', 'Comparator', 'List') + `record Point(int x, int y) { }

public static void main(String[] args) {
    List<Point> points = new ArrayList<>(List.of(new Point(3, 4), new Point(1, 1), new Point(-5, 5),
        new Point(0, -2), new Point(6, 8), new Point(1, 0)));
    points.sort(Comparator.comparingInt(p -> p.x() * p.x() + p.y() * p.y())); // kwadrat odległości
    points.subList(0, 3).forEach(System.out::println); // (1,0), (1,1), (0,-2)
}` },
    29: { prompt: 'Klasa Interval(start,end). Lista {[8,10],[1,3],[15,18],[2,6]}. Posortuj ją po początku i połącz przedziały, które na siebie nachodzą.', hint: 'Po sortowaniu wystarczy porównywać każdy przedział z ostatnim w wyniku.', solution: imp('ArrayList', 'Comparator', 'List') + `record Interval(int start, int end) { }

static List<Interval> merge(List<Interval> intervals) {
    List<Interval> sorted = new ArrayList<>(intervals), merged = new ArrayList<>();
    sorted.sort(Comparator.comparingInt(Interval::start));
    for (Interval next : sorted) {
        int last = merged.size() - 1;
        if (last >= 0 && next.start() <= merged.get(last).end())
            merged.set(last, new Interval(merged.get(last).start(), Math.max(merged.get(last).end(), next.end())));
        else
            merged.add(next);
    }
    return merged;
}

public static void main(String[] args) {
    merge(List.of(new Interval(8, 10), new Interval(1, 3), new Interval(15, 18), new Interval(2, 6)))
        .forEach(System.out::println); // [1,6], [8,10], [15,18]
}` },
    30: { prompt: 'Klasa Player(name, wins, losses, score). Lista 6 graczy. Posortuj ich: najpierw punkty malejąco, potem odsetek wygranych malejąco, na końcu nazwa.', hint: 'Gracz bez rozegranych meczów ma wins + losses równe 0. Wtedy zwróć 0.0, zamiast dzielić.', solution: imp('ArrayList', 'Comparator', 'List') + `record Player(String name, int wins, int losses, int score) {
    double winRatio() { return wins + losses == 0 ? 0.0 : (double) wins / (wins + losses); }
}

public static void main(String[] args) {
    List<Player> players = new ArrayList<>(List.of(new Player("Ala", 10, 5, 100), new Player("Bob", 8, 2, 100),
        new Player("Celina", 15, 10, 90), new Player("Ewa", 12, 3, 100), new Player("Gosia", 20, 5, 110), new Player("Nowy", 0, 0, 90)));
    players.sort(Comparator.comparingInt(Player::score).reversed()
        .thenComparing(Comparator.comparingDouble(Player::winRatio).reversed())
        .thenComparing(Player::name));
    for (Player p : players) System.out.println(p.name() + " " + p.score() + " " + Math.round(p.winRatio() * 100) + "%");
    // Gosia, Bob, Ewa, Ala, Celina, Nowy: Bob i Ewa mają po 80%, więc decyduje nazwa
}` },
  },
  quiz: {
    1: Q('C', 'Który z nich działa bez żadnego importu?', ['Comparator', 'Oba', 'Comparable', 'Żaden'], 'Comparable leży w java.lang, jak String. Comparator trzeba zaimportować z java.util.'),
    2: Q('A', 'Kompilator nie zna słowa Comparator. Czego brakuje?', ['import java.util.Comparator;', 'import java.lang.Comparator;', 'implements Comparable', 'Nowszej Javy'], 'Ten sam pakiet co listy i zbiory. import java.util.*; też zadziała.'),
    3: Q('D', 'Klasa ma implementować Comparable. Jaką metodę dopisujesz?', ['compare(a, b)', 'equals(o)', 'sort()', 'compareTo(other)'], 'Jeden argument, bo drugim obiektem jest this: „porównaj mnie z nim”.'),
    4: Q('D', 'Ile obiektów dostaje metoda Comparatora?', ['Żadnego', 'Jeden', 'Całą listę', 'Dwa'], 'compare(a, b) to sędzia, który patrzy z boku na dwa obiekty. Lista go nie interesuje.'),
    5: Q('D', 'Klasa Data ma już compareTo(). Chcesz drugi porządek. Co robisz?', ['Dopisujesz drugie compareTo()', 'Kopiujesz klasę', 'Nie da się', 'Piszesz Comparator'], 'Porządek wpisany w klasę może być jeden. Dodatkowe zapisuje się obok.'),
    6: Q('D', 'Ile Comparatorów możesz napisać dla klasy Produkt?', ['Jeden', 'Trzy', 'Tyle, ile ma pól', 'Tyle, ile chcesz'], 'Po cenie, po nazwie, po cenie od końca. Klasa nic o nich nie wie.'),
    7: Q('C', 'compare(jan, ola) zwróciło -5. Kto stoi pierwszy?', ['Ola', 'Nie wiadomo', 'Jan', 'Remis'], 'Ujemna: pierwszy argument przed drugim. Wielkość liczby nie ma znaczenia.'),
    8: Q('C', 'Sortujesz listę i compare() dało 0 dla dwóch elementów. Co z nimi?', ['Jeden zniknie', 'Będzie wyjątek', 'Zostaną oba, w dotychczasowej kolejności', 'Trafią na koniec'], 'Zero to remis, a sortowanie listy niczego nie usuwa. Zniknąłby dopiero w TreeSet.'),
    9: Q('B', 'W sklepie użytkownik wybiera: po cenie, po nazwie albo po ocenie. Co pasuje?', ['Jedno Comparable', 'Trzy Comparatory', 'Trzy klasy Produkt', 'Trzy listy'], 'Wybierasz właściwy w chwili sortowania. Comparable dałoby tylko jeden porządek.'),
    10: Q('C', 'Klasa Osoba ma Comparable po nazwisku. Czy możesz posortować ją po wieku?', ['Nie, klasa już zdecydowała', 'Tak, ale trzeba usunąć Comparable', 'Tak, podając Comparator do sort()', 'Tylko w TreeSet'], 'Podany Comparator ma pierwszeństwo. Bez niego sort użyje porządku z klasy.'),
    11: Q('C', 'Chcesz porównywać osoby po imieniu. Jak najkrócej?', ['new Comparator(imie)', 'Osoba.compare(imie)', 'Comparator.comparing(Osoba::imie)', 'imie.compareTo()'], 'Mówisz tylko, co z osoby wyjąć. Porównaniem napisów zajmie się reszta.'),
    12: Q('C', 'Sortujesz po int. Dlaczego comparingInt, a nie comparing?', ['comparing nie działa z liczbami', 'comparing sortuje malejąco', 'Nie pakuje każdej liczby w Integer', 'comparingInt usuwa powtórki'], 'Wynik będzie ten sam. Przy dużych listach mniej zbędnych obiektów to mniej pracy.'),
    13: Q('A', 'Co robi Comparator.comparingInt(String::length)?', ['Porównuje napisy po długości', 'Liczy długość listy', 'Porównuje napisy alfabetycznie', 'Skraca napisy'], 'Dla każdego napisu bierze length() i porównuje te liczby.'),
    14: Q('D', 'Który zapis sortuje słowa po długości i jest najkrótszy?', ['Klasa z metodą compare()', '(a, b) -> a.length() < b.length()', '(a, b) -> Integer.compare(a.length(), b.length())', 'Comparator.comparingInt(String::length)'], 'Trzecia opcja też działa, tylko jest dłuższa. Druga zwraca boolean, więc się nie skompiluje.'),
    15: Q('C', 'Dlaczego Comparator można zapisać lambdą?', ['Bo jest klasą', 'Bo zwraca int', 'Bo do napisania ma jedną metodę', 'Bo jest w java.util'], 'Kompilator wie, którą metodę wypełnia lambda. Taki interfejs nazywa się funkcyjnym.'),
    16: Q('C', 'List<String> b = a.sort(cmp); Dlaczego się nie kompiluje?', ['Brakuje importu', 'cmp to lambda', 'sort() nic nie zwraca', 'a jest pusta'], 'Zmienia listę a na miejscu. Potrzebujesz oryginału? Najpierw zrób kopię.'),
    17: Q('D', 'W starym kodzie widzisz new Comparator<String>() { public int compare(...) }. Co to jest?', ['Błąd, interfejsu nie da się utworzyć', 'Rekord', 'Tablica Comparatorów', 'Klasa anonimowa, dawny zapis lambdy'], 'Tak pisało się przed Javą 8. IDE zwykle proponuje zamianę na lambdę.'),
    18: Q('C', '(a, b) -> Integer.compare(b.length(), a.length()). Jaka to kolejność słów?', ['Od najkrótszego', 'Alfabetyczna', 'Od najdłuższego', 'Losowa'], 'Zamiana a i b miejscami odwraca porządek. Czytelniej napisać to przez reversed().'),
    19: Q('A', 'Co wypisze:', ['[2000000000, -2000000000]', '[-2000000000, 2000000000]', 'Wyjątek', '[0, 0]'], 'Różnica to 4 miliardy, a int tyle nie zmieści i wychodzi liczba ujemna. Sortowanie jest błędne, a wyjątku nie ma. Użyj Integer.compare().', M('', 'List<Integer> l = new ArrayList<>(List.of(2_000_000_000, -2_000_000_000));\nl.sort((a, b) -> a - b);\nSystem.out.println(l);')),
    20: Q('B', 'Co musi zwrócić compare()?', ['boolean', 'int', 'Mniejszy z dwóch obiektów', 'String'], 'Odpowiedzi są trzy: przed, remis, po. Zwykłe tak lub nie by nie wystarczyło.'),
    21: Q('B', 'Kiedy do głosu dochodzi thenComparing()?', ['Zawsze', 'Gdy poprzednie dało remis', 'Gdy lista jest długa', 'Gdy poprzednie rzuciło wyjątek'], 'Jak dogrywka: jest potrzebna tylko po remisie.'),
    22: Q('A', 'comparing(imie).thenComparing(wiek).reversed(). Co zostanie odwrócone?', ['Imię i wiek', 'Tylko wiek', 'Tylko imię', 'Nic'], 'reversed() działa na wszystko, co zbudowano przed nim. Żeby odwrócić sam wiek, odwróć go w środku thenComparing().'),
    23: Q('B', 'Co wypisze:', ['[a, bb, ccc]', '[ccc, bb, a]', '[bb, ccc, a]', '[ccc, a, bb]'], 'comparingInt dałoby od najkrótszego, reversed to odwraca.', M('', 'List<String> l = new ArrayList<>(List.of("bb", "ccc", "a"));\nl.sort(Comparator.comparingInt(String::length).reversed());\nSystem.out.println(l);')),
    24: Q('A', 'lista.sort(null) działa tak samo jak sort z...', ['Comparator.naturalOrder()', 'Comparator.reverseOrder()', 'Comparator.nullsFirst()', 'żadnym, rzuci wyjątek'], 'null znaczy „bez własnego porządku”, czyli według compareTo() elementów. naturalOrder() mówi to czytelniej.'),
    25: Q('D', 'Liczby od największej. Co przekazać do sort()?', ['Comparator.naturalOrder()', 'Comparator.max()', '-1', 'Comparator.reverseOrder()'], 'Odwraca zwykły porządek. Działa też dla napisów i dat.'),
    26: Q('C', 'Co wypisze:', ['[as, kot, byk, pies]', '[as, byk, pies, kot]', '[as, byk, kot, pies]', '[pies, byk, kot, as]'], '„kot” i „byk” mają po trzy litery, więc o ich kolejności decyduje alfabet. Resztę ustawiła już długość.', M('', 'List<String> l = new ArrayList<>(List.of("pies", "kot", "as", "byk"));\nl.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));\nSystem.out.println(l);')),
    27: Q('B', 'Ile razy można dopisać thenComparing()?', ['Raz', 'Ile chcesz', 'Dwa razy', 'Tyle, ile elementów na liście'], 'Każdy kolejny czeka na remis wszystkich wcześniejszych.'),
    28: Q('C', 'Co wypisze:', ['ABC', 'BAC', 'CAB', 'CBA'], 'Najpierw C za 9. A i B kosztują tyle samo, a nazwa stoi za reversed(), więc układa się zwyczajnie.', M(P, 'List<Produkt> l = new ArrayList<>(List.of(new Produkt("B", 5), new Produkt("A", 5), new Produkt("C", 9)));\nl.sort(Comparator.comparingInt(Produkt::cena).reversed().thenComparing(Produkt::nazwa));\nfor (Produkt p : l) System.out.print(p.nazwa());')),
    29: Q('D', 'Porównanie: kraj, potem miasto, potem ulica. Dwa adresy są w różnych krajach. Ile kryteriów zostanie sprawdzonych?', ['Trzy', 'Dwa', 'Żadne', 'Jedno'], 'Kraj rozstrzygnął, więc o miasto nikt nie pyta.'),
    30: Q('C', 'Co wypisze:', ['CAB', 'ABC', 'CBA', 'BAC'], 'reversed() na końcu odwraca i cenę, i nazwę. Dlatego przy tej samej cenie B wyprzedza A.', M(P, 'List<Produkt> l = new ArrayList<>(List.of(new Produkt("B", 5), new Produkt("A", 5), new Produkt("C", 9)));\nl.sort(Comparator.comparingInt(Produkt::cena).thenComparing(Produkt::nazwa).reversed());\nfor (Produkt p : l) System.out.print(p.nazwa());')),
    31: Q('A', 'cena jest typu double. Która metoda pasuje?', ['comparingDouble', 'comparingInt', 'comparingLong', 'comparingPrice'], 'comparingInt się nie skompiluje, bo double nie zmieni się sam w int.'),
    32: Q('C', 'Pensja to int, a sortujesz milion osób. Co wybrać?', ['comparing(Osoba::pensja)', '(a, b) -> a.pensja() - b.pensja()', 'comparingInt(Osoba::pensja)', 'comparing(o -> "" + o.pensja())'], 'Odejmowanie może się przepełnić, a zamiana na napis ustawi 1000 przed 200.'),
    33: Q('C', 'produkty.sort(comparingDouble(Produkt::cena)). Gdzie jest najtańszy?', ['produkty.getLast()', 'W środku', 'produkty.get(0)', 'W nowej liście'], 'Bez reversed() sortuje rosnąco. Lista jest ta sama, tylko przestawiona.'),
    34: Q('C', 'Od najdroższego, a przy remisie od A do Z. Który zapis jest dobry?', ['cena.thenComparing(nazwa).reversed()', 'cena.thenComparing(nazwa.reversed())', 'cena.reversed().thenComparing(nazwa)', 'nazwa.reversed().thenComparing(cena)'], 'Odwracasz samą cenę, zanim dołożysz nazwę. Pierwszy zapis ustawiłby nazwy od Z.'),
    35: Q('C', 'Masz zmienną poCenie typu Comparator. Gdzie jej użyjesz?', ['Tylko w lista.sort()', 'Tylko w TreeSet', 'Wszędzie, gdzie trzeba porównać produkty', 'Tylko w jednej klasie'], 'Sortowanie, TreeSet, szukanie najdroższego. To zwykły obiekt, który można przekazywać dalej.'),
    36: Q('A', 'comparing(Produkt::nazwa). Skąd wiadomo, jak porównać nazwy?', ['String sam to umie', 'Porównuje długości', 'Zgaduje', 'Trzeba dopisać lambdę'], 'String ma Comparable. Gdyby pole było własnej klasy bez niego, dostałbyś błąd kompilacji.'),
    37: Q('A', 'Jaką metodę można podać jako Produkt::cos do comparing()?', ['Taką, która zwraca coś porównywalnego', 'Taką, która nic nie zwraca', 'Tylko get z nazwą pola', 'Dowolną'], 'Może to być też metoda licząca, np. wartość zamówienia. Z void nie ma czego porównać.'),
    38: Q('D', 'lista.sort(comparing(p -> p.cena()).reversed()) nie chce się skompilować. Dlaczego?', ['Lambdy nie są dozwolone', 'reversed() nie istnieje', 'cena() zwraca liczbę', 'Kompilator nie wie, czym jest p'], 'Przez reversed() gubi typ. Pomaga Produkt::cena albo (Produkt p) -> p.cena().'),
    39: Q('D', 'Produkt ma compareTo() po cenie. lista.sort(comparing(Produkt::nazwa)) ułoży po...', ['cenie', 'cenie, potem nazwie', 'niczym, będzie błąd', 'nazwie'], 'Liczy się to, co podałeś. compareTo() działa, gdy nic nie podasz.'),
    40: Q('B', 'TreeSet układa produkty po cenie. Po co w porównaniu jeszcze nazwa?', ['Dla ładniejszego wypisu', 'By produkty w tej samej cenie nie znikały', 'Bo TreeSet wymaga dwóch pól', 'Żeby było szybciej'], 'Remis znaczy dla TreeSet „już mam”. Na liście taki remis byłby niegroźny.'),
    41: Q('B', 'Lista [„b”, null, „a”] i sort(naturalOrder()). Co się stanie?', ['null trafi na początek', 'NullPointerException', 'null zniknie', 'null trafi na koniec'], 'Nie da się zapytać null, czy jest przed „b”. Trzeba powiedzieć wprost, gdzie ma stać.'),
    42: Q('D', 'Na liście kontaktów brakujące telefony mają być na górze, żeby je uzupełnić. Czego użyć?', ['nullsLast(...)', 'reversed()', 'naturalOrder()', 'nullsFirst(...)'], 'Puste idą na początek. Resztę układa Comparator podany w nawiasie.'),
    43: Q('A', 'Produkty bez ceny mają być na końcu listy. Czego użyć?', ['nullsLast(...)', 'nullsFirst(...)', 'thenComparing(null)', 'comparingDouble(...)'], 'Pole musi być typu Double, bo double nigdy nie jest puste. comparingDouble rzuciłby przy null wyjątek.'),
    44: Q('B', 'nullsFirst(naturalOrder()). Czym zajmuje się to, co w nawiasie?', ['Ustawia null', 'Układa elementy, które nie są null', 'Usuwa null', 'Liczy null'], 'nullsFirst sam załatwia puste i do środka przepuszcza tylko prawdziwe wartości.'),
    45: Q('B', 'nullsFirst(null). Co to da?', ['Błąd kompilacji', 'null z przodu, reszta bez zmian', 'Pustą listę', 'Zwykłe sortowanie'], 'Wszystkie prawdziwe wartości są wtedy „równe”, więc zostają w swojej kolejności. Rzadko potrzebne, ale legalne.'),
    46: Q('C', 'Co wypisze:', ['[a, c, null]', '[null, c, a]', '[null, a, c]', 'Wyjątek'], 'null idzie na początek, a litery układają się zwyczajnie.', M('', 'List<String> l = new ArrayList<>(Arrays.asList("c", null, "a"));\nl.sort(Comparator.nullsFirst(Comparator.naturalOrder()));\nSystem.out.println(l);')),
    47: Q('B', 'Co wypisze:', ['[a, c, null]', '[c, a, null]', '[null, c, a]', '[null, a, c]'], 'Litery od końca, a null i tak zostaje ostatni, bo odwrócony jest tylko porządek w nawiasie.', M('', 'List<String> l = new ArrayList<>(Arrays.asList("a", null, "c"));\nl.sort(Comparator.nullsLast(Comparator.reverseOrder()));\nSystem.out.println(l);')),
    48: Q('D', 'Czy nullsLast() działa na liście dat?', ['Nie, tylko na napisach', 'Nie, tylko na liczbach', 'Tak, ale daty będą wymieszane', 'Tak, na każdym typie'], 'null wygląda tak samo wszędzie. W nawiasie musi być tylko coś, co umie porównać daty.'),
    49: Q('D', 'Osoba istnieje, ale jej miasto bywa null. Jak sortować po mieście?', ['nullsLast(comparing(Osoba::miasto))', 'comparing(Osoba::miasto)', 'comparing(Osoba::miasto).reversed()', 'comparing(Osoba::miasto, nullsLast(naturalOrder()))'], 'Puste jest pole, a nie osoba. Pierwszy zapis chroni tylko przed osobami równymi null.'),
    50: Q('D', 'Czy String.CASE_INSENSITIVE_ORDER poradzi sobie z null?', ['Tak, wstawi na początek', 'Tak, wstawi na koniec', 'Tak, pominie', 'Nie, rzuci wyjątek'], 'Owiń go: nullsLast(String.CASE_INSENSITIVE_ORDER).'),
    51: Q('A', 'int[][] pary. Jak posortować po drugiej liczbie w parze?', ['comparingInt(p -> p[1])', 'comparingInt(p -> p)', 'comparing(p[1])', 'comparingInt(pary[1])'], 'p to jedna para, czyli mała tablica. Z niej bierzesz element numer 1.'),
    52: Q('C', 'Działy od A do Z, w każdym pensje od najwyższej. Gdzie postawić reversed()?', ['Na samym końcu', 'Po dziale', 'Tylko przy pensji, w środku thenComparing()', 'Nigdzie'], 'Na końcu odwróciłby też działy. thenComparing(comparingInt(Osoba::pensja).reversed()) dotyka samej pensji.'),
    53: Q('A', 'Co wypisze:', ['[ala, Bob, cat]', '[Bob, ala, cat]', '[ala, cat, Bob]', '[Bob, cat, ala]'], 'Wielkość liter jest pomijana. Zwykłe sortowanie dałoby na początek Boba, bo wielkie litery stoją przed małymi.', M('', 'List<String> l = new ArrayList<>(List.of("cat", "Bob", "ala"));\nl.sort(String.CASE_INSENSITIVE_ORDER);\nSystem.out.println(l);')),
    54: Q('D', 'Metoda ma posortować listę dowolnego typu. Czego potrzebuje oprócz listy?', ['Nazwy klasy', 'Rozmiaru listy', 'Kopii listy', 'Comparatora tego typu'], 'static <T> void uloz(List<T> lista, Comparator<T> cmp). Metoda nie musi nic wiedzieć o T.'),
    55: Q('A', 'Priorytety zadań są w mapie. Jak posortować listę zadań według nich?', ['comparingInt(z -> mapa.get(z))', 'comparing(mapa)', 'mapa.sort(lista)', 'comparingInt(mapa)'], 'Lambda sama zagląda do mapy. Uwaga na zadanie, którego w niej nie ma: null da wyjątek.'),
    56: Q('D', 'comparing(Osoba::szef) porównuje true i false. Kto będzie pierwszy?', ['Szefowie', 'Kolejność losowa', 'Błąd, boolean się nie porównuje', 'Ci, którzy nie są szefami'], 'false stoi przed true. Szefów na początek da reversed().'),
    57: Q('B', 'Kryteria sortowania użytkownik klika w dowolnej kolejności. Jak złożyć z nich jeden Comparator?', ['Nie da się', 'W pętli: c = c.thenComparing(nastepny)', 'Sortować losowo', 'Napisać wszystkie układy ręcznie'], 'Każdy obrót dokłada kolejne kryterium na wypadek remisu.'),
    58: Q('D', 'Trzy najdroższe produkty. Po sortowaniu malejąco bierzesz...', ['subList(0, 2)', 'subList(1, 3)', 'subList(3)', 'subList(0, 3)'], 'Koniec się nie liczy, więc dostajesz miejsca 0, 1, 2. Gdy produktów jest mniej, subList rzuci wyjątek.'),
    59: Q('A', 'Co wypisze:', ['[as, kot, byk]', '[as, byk, kot]', '[byk, kot, as]', '[kot, byk, as]'], '„kot” i „byk” mają tę samą długość, więc zostają tak, jak stały. Taką cechę nazywamy stabilnością.', M('', 'List<String> l = new ArrayList<>(List.of("kot", "byk", "as"));\nl.sort(Comparator.comparingInt(String::length));\nSystem.out.println(l);')),
    60: Q('A', 'Lista jest ułożona po nazwisku. Sortujesz ją jeszcze raz, tylko po dziale. Co z nazwiskami?', ['W każdym dziale zostaną po kolei', 'Wymieszają się', 'Zostaną po kolei w całej liście', 'Odwrócą się'], 'Sortowanie jest stabilne, więc przy remisie działu trzyma dawną kolejność.'),
    61: Q('C', 'Dlaczego zwykłe sortowanie ustawia „1.10” przed „1.9”?', ['Bo jest krótsze', 'Bo 10 to mniej niż 9', 'Bo porównuje znaki: „1” przed „9”', 'To błąd Javy'], 'Napis nie wie, że w środku są liczby. Tak samo „plik10” stanie przed „plik2”.'),
    62: Q('B', 'Jak poprawnie porównać wersje „1.10” i „1.9”?', ['Po długości', 'Część po części, jako liczby', 'Zamienić na double', 'Od końca'], '1 i 1 to remis, potem 10 jest większe od 9. Jako double 1.10 to 1.1, czyli mniej niż 1.9.'),
    63: Q('B', 'Foldery przed plikami, a dalej alfabetycznie. Od czego zacząć porównanie?', ['Od nazwy', 'Od tego, czy to folder', 'Od rozmiaru', 'Obojętnie'], 'Pierwsze kryterium tworzy grupy, drugie układa wnętrze grup.'),
    64: Q('A', 'Który punkt jest bliżej zera? Dlaczego możesz porównać x·x + y·y bez pierwiastka?', ['Większa liczba ma większy pierwiastek', 'Pierwiastek jest niedokładny', 'Wynik będzie dokładnie odległością', 'Java nie ma pierwiastka'], 'Kolejność wychodzi ta sama, a liczenia jest mniej. Samą odległość trzeba już spierwiastkować.'),
    65: Q('C', 'Łączysz nachodzące spotkania w jednym przejściu. Po czym je najpierw ułożyć?', ['Po długości', 'Po nazwie', 'Po początku', 'Nie trzeba układać'], 'Wtedy to, co może zachodzić, stoi obok siebie. Bez tego każde trzeba by porównać z każdym.'),
    66: Q('C', 'Porównujesz graczy po wygrane / mecze. Nowy gracz ma zero meczów. Na co uważać?', ['Na zbyt długą nazwę', 'Na stabilność', 'Na dzielenie przez zero', 'Na null'], 'Dla int będzie wyjątek, dla double wyjdzie NaN i gracz trafi na dziwne miejsce. Zwróć wtedy 0.0.'),
    67: Q('D', 'Punkty malejąco, potem skuteczność malejąco, potem nazwa od A. Gdzie są reversed()?', ['Jedno, na końcu', 'Jedno, po punktach', 'Trzy, po każdym', 'Dwa: przy punktach i w środku przy skuteczności'], 'Każde odwraca tylko swoje kryterium. Nazwa stoi po nich i jest nieodwrócona.'),
    68: Q('A', 'Zadania mają numer etapu: 0, 1, 2. Jak dostać kolejność wykonania?', ['Posortować po numerze etapu', 'Posortować po nazwie', 'Odwrócić listę', 'Użyć HashSet'], 'Wcześniejsze etapy są pierwsze. Numery ktoś musiał oczywiście policzyć z zależności.'),
    69: Q('B', 'String[] tab. Jak posortować ją po długości?', ['tab.sort(cmp)', 'Arrays.sort(tab, cmp)', 'Collections.sort(tab)', 'cmp.sort(tab)'], 'Tablica nie ma metody sort(), robi to klasa Arrays. Collections pracuje na listach.'),
    70: Q('B', 'int[] tab. Dlaczego Arrays.sort(tab, reverseOrder()) się nie kompiluje?', ['Tablica jest za krótka', 'Comparator porównuje obiekty, a int nim nie jest', 'Brakuje importu', 'reverseOrder() jest dla napisów'], 'Zamień na Integer[] albo posortuj rosnąco i czytaj od końca.'),
    71: Q('D', 'TreeSet porównuje osoby tylko po wieku. Dodajesz drugą trzydziestolatkę. Co się stanie?', ['Obie zostaną', 'Zastąpi pierwszą', 'Wyjątek', 'Nie wejdzie do zbioru'], 'Porównanie dało 0, więc zbiór uznał, że już ją ma. Pierwsza zostaje.'),
    72: Q('B', 'Czym najlepiej zakończyć porównanie używane w TreeSet?', ['Losową liczbą', 'Polem, które się nie powtarza', 'Metodą reversed()', 'Zerem'], 'Np. numerem klienta. Imię bywa za mało, bo dwóch Janów może mieć tyle samo lat.'),
    73: Q('B', 'TreeSet nie przyjął osoby, choć equals() mówi, że jest inna. Dlaczego?', ['equals() jest zepsute', 'TreeSet pyta tylko porównanie', 'Zbiór jest pełny', 'Brakuje hashCode()'], 'equals() i hashCode() czyta HashSet. Ten sam obiekt może więc wejść do jednego, a do drugiego nie.'),
    74: Q('B', 'Nie masz Comparatora, tylko compareTo() po samym wieku. Czy TreeSet też zgubi rówieśnika?', ['Nie, to problem tylko Comparatora', 'Tak, 0 znaczy to samo', 'Nie, użyje wtedy equals()', 'Tylko przy ponad 100 elementach'], 'Dla zbioru obie metody mówią jednym językiem. Remis rozstrzygnij w compareTo().'),
    75: Q('D', 'Co wypisze:', ['2 2', '1 1', '1 2', '2 1'], 'Lista tylko przestawia i zostają oba słowa. TreeSet przy remisie długości przyjął jedno.', M('', 'Comparator<String> c = Comparator.comparingInt(String::length);\nList<String> l = new ArrayList<>(List.of("kot", "pas"));\nl.sort(c);\nTreeSet<String> t = new TreeSet<>(c);\nt.addAll(l);\nSystem.out.println(l.size() + " " + t.size());')),
    76: Q('B', 'Comparator daje 0 dla obiektów, które według equals() są różne. Czy to zabronione?', ['Tak, błąd kompilacji', 'Nie, ale TreeSet i TreeMap mogą zaskoczyć', 'Tak, wyjątek przy sort()', 'Nie i nigdy nie szkodzi'], 'Przy sortowaniu listy to zupełnie normalne. Uważaj tylko w kolekcjach, które szukają powtórek.'),
    77: Q('A', 'Pięć produktów, trzy po 10 zł i dwa po 20 zł, w TreeSet porównującym cenę. Ile zostanie?', ['2', '5', '3', '1'], 'Po jednym na każdą cenę. Remis ceny znaczy dla zbioru „już mam”, więc trzy sztuki po cichu odpadły.'),
    78: Q('B', 'Skąd program może wiedzieć, że TreeSet odrzucił element?', ['Z wyjątku', 'Z wyniku add()', 'Z logu', 'Nie może'], 'false znaczy „nie dodałem”. Większość kodu tego nie sprawdza i dlatego błąd bywa niezauważony.'),
    79: Q('A', 'Co wypisze:', ['{Ala=2}', '{ALA=2}', '{Ala=1}', '{Ala=1, ALA=2}'], 'Dla mapy to ten sam klucz. Zostaje stary klucz, a wartość się podmienia.', M('', 'Map<String, Integer> m = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);\nm.put("Ala", 1);\nm.put("ALA", 2);\nSystem.out.println(m);')),
    80: Q('A', 'Masz Comparator po dacie zamówienia i chcesz go użyć w TreeMap. O co zapytać najpierw?', ['Czy dwa zamówienia mogą mieć tę samą datę', 'Czy daty są po polsku', 'Czy mapa jest mała', 'Czy data jest z tego roku'], 'Jeśli mogą, jedno nadpisze drugie. Dołóż numer zamówienia.'),
    81: Q('D', '(a, b) -> a.cena() > b.cena() jako Comparator. Co na to kompilator?', ['Przyjmie', 'Ostrzeże', 'Zamieni true na 1', 'Odmówi, potrzebuje int'], 'true i false nie wystarczą, bo jest jeszcze remis. Napisz Integer.compare(a.cena(), b.cena()).'),
    82: Q('A', 'Jeden Comparator zwraca -1, drugi -37. Czy to różnica?', ['Nie, liczy się znak', 'Tak, drugi przesunie dalej', 'Tak, wolno tylko -1, 0 i 1', 'Tak, drugi rzuci wyjątek'], 'Nie sprawdzaj więc nigdy compare(...) == -1. Pisz < 0.'),
    83: Q('A', 'Comparator ma też reversed() i thenComparing(). Dlaczego lambda ich nie musi pisać?', ['Mają gotową treść w interfejsie', 'Są prywatne', 'Dopisze je IDE', 'Lambda je psuje'], 'To metody domyślne. Do napisania zostaje samo compare().'),
    84: Q('D', 'Której metody nie ma w Comparatorze?', ['reversed()', 'thenComparing()', 'nullsLast()', 'sort()'], 'Comparator tylko porównuje dwa elementy. Sortuje lista albo Arrays.'),
    85: Q('B', 'Ten sam Comparator jest potrzebny w pięciu miejscach. Co zrobić?', ['Skopiować go pięć razy', 'Zapisać go w stałej', 'Użyć pięciu klas', 'Zamienić na Comparable'], 'np. static final Comparator<Produkt> PO_CENIE. Zmiana zasad to potem jedna linia.'),
    86: Q('C', 'Która linia układa List<Integer> od największej?', ['lista.sort(null);', 'lista.sort(Comparator.naturalOrder());', 'lista.sort(Comparator.reverseOrder());', 'lista.reverse();'], 'Dwie pierwsze dają rosnąco. Collections.reverse(lista) tylko odwraca obecną kolejność, nie sortuje.'),
    87: Q('A', 'Czym różni się Collections.sort(lista, c) od lista.sort(c)?', ['Tylko zapisem', 'Zwraca nową listę', 'Sortuje malejąco', 'Usuwa powtórki'], 'Pierwszy jest starszy i woła drugi. W nowym kodzie zwykle pisze się lista.sort(c).'),
    88: Q('B', 'Masz metodę static int wiekWDniach(Osoba o) w klasie Daty. Czy użyjesz jej w comparingInt?', ['Nie, musi być w klasie Osoba', 'Tak: comparingInt(Daty::wiekWDniach)', 'Nie, statycznych nie wolno', 'Tylko po zamianie na lambdę'], 'Wystarczy, że bierze osobę i zwraca int. Gdzie leży, nie ma znaczenia.'),
    89: Q('B', 'Co wypisze:', ['[1, 2, 3]', '[3, 2, 1]', '[2, 3, 1]', '[1, 3, 2]'], 'b przed a odwraca porządek. Przy małych liczbach odejmowanie działa, ale to zły nawyk.', M('', 'List<Integer> l = new ArrayList<>(List.of(2, 3, 1));\nl.sort((a, b) -> b - a);\nSystem.out.println(l);')),
    90: Q('D', 'Kod (a, b) -> b - a przeszedł wszystkie testy. Kiedy zawiedzie?', ['Nigdy', 'Przy powtórkach', 'Przy zerach', 'Przy bardzo dużych i ujemnych liczbach'], 'Różnica nie mieści się wtedy w int i zmienia znak. Integer.compare(b, a) nie odejmuje.'),
    91: Q('C', 'Klasa pochodzi z cudzej biblioteki i nie ma Comparable. Jak ją posortować?', ['Nie da się', 'Zmienić bibliotekę', 'Napisać Comparator', 'Rzutować na String'], 'Comparator stoi poza klasą, więc nie trzeba jej ruszać.'),
    92: Q('D', 'Jak zwykle wygląda Comparator we współczesnym kodzie?', ['Osobna klasa w osobnym pliku', 'Klasa anonimowa', 'Pętla z ifami', 'Comparator.comparing(...).thenComparing(...)'], 'Czyta się jak zdanie: po cenie, a potem po nazwie. Własna klasa zostaje na trudniejsze przypadki.'),
    93: Q('C', 'Sortujesz po nazwisku i Kowalscy stoją w dziwnej kolejności. Co dopisać?', ['.reversed()', '.nullsLast()', '.thenComparing(Osoba::imie)', '.sort()'], 'Nazwiska są równe, więc bez drugiego kryterium zostaje kolejność, w jakiej ich wczytano.'),
    94: Q('A', 'Ten sam Comparator po cenie dobrze działa na liście, a w TreeSet gubi produkty. Dlaczego?', ['TreeSet traktuje remis jak powtórkę', 'TreeSet nie zna Comparatorów', 'Lista ma błąd', 'TreeSet zaokrągla ceny'], 'Na liście remis znaczy tylko „kolejność obojętna”.'),
    95: Q('B', 'Sortowanie w działającym programie nagle rzuca NullPointerException. Czego szukasz?', ['Za długiej listy', 'Pustej wartości w danych', 'Złej wersji Javy', 'Remisu'], 'Pusty może być element albo pole, po którym sortujesz. Od tego zależy, gdzie wstawić nullsLast().'),
    96: Q('A', 'Sortujesz po dacie typu LocalDate. Która metoda?', ['comparing', 'comparingInt', 'comparingLong', 'comparingDouble'], 'Data to obiekt, który umie się porównać. Wersje z typem w nazwie są dla liczb.'),
    97: Q('D', 'Co znaczy, że sortowanie listy jest stabilne?', ['Zawsze trwa tyle samo', 'Nie rzuca wyjątków', 'Nie zmienia listy', 'Remisy zostają w dawnej kolejności'], 'Możesz na tym polegać w list.sort(), Collections.sort() i Arrays.sort() dla obiektów.'),
    98: Q('B', 'Co wypisze:', ['true', 'false', 'Wyjątek', 'Błąd kompilacji'], 'a jest większe, więc różnica powinna być dodatnia. Nie zmieściła się w int i wyszła ujemna.', M('', 'int a = 2_000_000_000, b = -2_000_000_000;\nSystem.out.println(a - b > 0);')),
    99: Q('A', 'Jak znaleźć najdroższy produkt bez sortowania całej listy?', ['Collections.max(lista, poCenie)', 'lista.get(poCenie)', 'poCenie.max(lista)', 'lista.max()'], 'Przechodzi raz i zapamiętuje najlepszego. Sortowanie zrobiłoby dużo więcej pracy.'),
    100: Q('C', 'Co najlepiej zapamiętać o Comparatorze?', ['Usuwa powtórki', 'Zmienia klasę elementów', 'Mówi, który z dwóch stoi wcześniej', 'Działa tylko na liczbach'], 'Remis dogrywa thenComparing(), a kierunek zmienia reversed().'),
  },
  grafiki: [
    { plik: 'q-znak', pytania: [7, 8, 20, 81, 82], svg: ['warstwy', { title: 'Co mówi wynik compare(jan, ola)',
      alt: 'Liczba ujemna znaczy Jan przed Olą, zero znaczy remis, liczba dodatnia znaczy Jan po Oli.',
      rows: [{ name: '-1 albo -37', desc: 'ujemny', tag: 'Jan, Ola', tone: 'net' }, { name: '0', desc: 'remis', tag: 'bez zmian', tone: 'brak' }, { name: '1 albo 250', desc: 'dodatni', tag: 'Ola, Jan', tone: 'host' }], note: 'Dlatego pisz < 0, a nie == -1.' }] },
    { plik: 'q-reversed', pytania: [22, 28, 30, 34, 52, 67], svg: ['warstwy', { title: 'Gdzie stoi reversed()? Produkty: A 5 zł, B 5 zł, C 9 zł',
      alt: 'cena, potem nazwa daje A B C. cena reversed, potem nazwa daje C A B. cena, nazwa i reversed na końcu daje C B A.',
      rows: [{ name: 'bez reversed()', desc: 'cena, potem nazwa', tag: 'A B C', tone: 'net' }, { name: 'po cenie', desc: 'cena.reversed(), potem nazwa', tag: 'C A B', tone: 'ok' }, { name: 'na końcu', desc: 'cena, potem nazwa, i dopiero reversed()', tag: 'C B A', tone: 'host' }], note: 'reversed() odwraca wszystko, co stoi przed nim, a nic za nim.' }] },
    { plik: 'q-dogrywka', pytania: [21, 26, 27, 29, 93], svg: ['warstwy', { title: 'Długość, potem alfabet: jak, kot, as, byk',
      alt: 'as i kot rozstrzyga długość. kot i byk mają po trzy litery, więc decyduje alfabet i byk stoi przed kotem.',
      rows: [{ name: 'as i kot', desc: '2 litery i 3 litery', tag: 'decyduje długość', tone: 'net' }, { name: 'kot i byk', desc: 'po 3 litery, więc dogrywka', tag: 'decyduje alfabet', tone: 'host' }, { name: 'wynik', desc: 'as, byk, jak, kot', tag: 'gotowe', tone: 'ok' }], note: 'Drugie kryterium pyta się tylko przy remisie.' }] },
    { plik: 'q-null', pytania: [41, 42, 43, 44, 46, 47, 49, 95], svg: ['warstwy', { title: 'Lista [c, null, a]',
      alt: 'naturalOrder rzuca wyjątek, nullsFirst daje null, a, c, nullsLast daje a, c, null, a nullsLast z odwróconą kolejnością daje c, a, null.',
      rows: [{ name: 'naturalOrder()', desc: 'nie umie porównać null', tag: 'wyjątek', tone: 'no' }, { name: 'nullsFirst', desc: 'w nawiasie naturalOrder()', tag: 'null, a, c', tone: 'net' }, { name: 'nullsLast', desc: 'w nawiasie naturalOrder()', tag: 'a, c, null', tone: 'ok' }, { name: 'nullsLast', desc: 'w nawiasie reverseOrder()', tag: 'c, a, null', tone: 'vio' }], note: 'Nawias układa litery. Miejsce null wynika z nazwy metody.' }] },
    { plik: 'q-przepelnienie', pytania: [19, 90, 98], svg: ['przeplyw', { title: 'Dlaczego a - b oszukuje',
      alt: 'Dwa miliardy minus minus dwa miliardy to cztery miliardy. Int kończy się na około 2,1 miliarda, więc wychodzi liczba ujemna i program uznaje, że a jest mniejsze.',
      steps: [{ code: 'a - b', lines: ['2 mld', '- (-2 mld)'], tone: 'net' }, { code: '4 mld', lines: ['int mieści', 'do 2,1 mld'], tone: 'host' }, { code: '-294967296', lines: ['wynik ujemny'], tone: 'no' }, { code: 'a przed b', lines: ['a jest większe,', 'więc źle'], tone: 'no' }], note: 'Integer.compare(a, b) porównuje bez odejmowania.' }] },
    { plik: 'q-lista-zbior', pytania: [40, 71, 73, 75, 77, 94], svg: ['warstwy', { title: '„kot” i „pas”, porównanie po długości',
      alt: 'Wynik 0 na liście zostawia oba słowa, w TreeSet drugie odpada, a w TreeMap drugi put nadpisuje wartość pierwszego.',
      rows: [{ name: 'lista.sort()', desc: '0 znaczy: kolejność obojętna', tag: 'zostają oba', tone: 'ok' }, { name: 'TreeSet', desc: '0 znaczy: już to mam', tag: 'zostaje „kot”', tone: 'no' }, { name: 'TreeMap', desc: '0 znaczy: ten sam klucz', tag: 'nowa wartość', tone: 'no' }], note: 'W zbiorach i mapach zawsze rozstrzygaj remis.' }] },
    { plik: 'q-stabilne', pytania: [59, 60, 97], svg: ['warstwy', { title: 'Lista ułożona po nazwisku, sortowana po dziale',
      alt: 'Przed: Adamska IT, Bąk HR, Cis IT, Dudek HR. Po sortowaniu po dziale: Bąk, Dudek z HR, potem Adamska, Cis z IT.',
      rows: [{ name: 'przed', desc: 'Adamska IT, Bąk HR, Cis IT, Dudek HR', tag: 'po nazwisku', tone: 'net' }, { name: 'HR', desc: 'Bąk, Dudek', tag: 'nadal po kolei', tone: 'ok' }, { name: 'IT', desc: 'Adamska, Cis', tag: 'nadal po kolei', tone: 'ok' }], note: 'Remis działu nie zmienia dawnej kolejności. To jest stabilność.' }] },
    { plik: 'q-wersje', pytania: [61, 62], svg: ['warstwy', { title: 'Która wersja jest nowsza: 1.10 czy 1.9?',
      alt: 'Jako napisy 1.9 wygrywa, bo znak 9 jest po znaku 1. Jako liczby w częściach 10 jest większe od 9, więc nowsza jest 1.10.',
      rows: [{ name: 'jako napis', desc: 'trzeci znak: „1” i „9”', tag: '1.9, źle', tone: 'no' }, { name: 'jako double', desc: '1.10 to po prostu 1.1', tag: '1.9, źle', tone: 'no' }, { name: 'po częściach', desc: '1 i 1 to remis, 10 > 9', tag: '1.10, dobrze', tone: 'ok' }], note: 'Rozdziel po kropce i porównuj liczby.' }] },
  ],
};
