// 03/03 Klasa Collections
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sortowanie, odwracanie, tasowanie, szukanie największej wartości: tego nie trzeba pisać samemu. Gotowe metody ma klasa `Collections`. Poznasz też komparatory, czyli sposób na powiedzenie Javie, według czego sortować.' },
    { naglowek: 'Czym jest Collections — i czym NIE jest', tekst: '`Collections` to klasa z samymi metodami statycznymi, podobnie jak `Math` czy `Arrays`. Nie tworzysz jej przez `new`, tylko piszesz `Collections.sort(lista)`.\n\nNie pomyl jej z `Collection` bez „s” na końcu. To interfejs, po którym dziedziczą `List`, `Set` i `Queue`.' },
    { naglowek: 'Collections jako skrzynka narzędzi do gotowych list', tekst: 'Lista to deska, a `Collections` to skrzynka z narzędziami. Zamiast samemu strugać młotek, czyli pisać pętlę szukającą największej liczby, bierzesz gotowy. Wiele osób używa go od lat, więc błędy dawno z niego usunięto.' },
    { naglowek: 'Collections a Collection — dwie różne rzeczy o podobnej nazwie', tekst: 'Jedna litera robi dużą różnicę:', kod: `Collection<T>   (interfejs)  -> co umie każda kolekcja: add, remove, size...
Collections     (klasa)      -> gotowe metody statyczne, które działają na kolekcjach

List<Integer> lista = new ArrayList<>(); // lista jest typu Collection
Collections.sort(lista);                 // Collections pracuje na tej liście` },
    { naglowek: 'Sortowanie', tekst: '`Collections.sort(lista)` układa elementy w ich naturalnej kolejności: liczby rosnąco, napisy alfabetycznie. Elementy muszą umieć się porównać, czyli implementować `Comparable`. Inny porządek podajesz jako komparator.\n\nMetoda zmienia tę samą listę i nic nie zwraca. Krócej zapiszesz to jako `lista.sort(komparator)`.' },
    { naglowek: 'Sortowanie z wieloma kryteriami i szukanie ekstremów', tekst: 'Najpierw długość imienia, a przy tej samej długości alfabet. `thenComparing` rozstrzyga remisy. Gdy najdłuższych jest kilka, `max` oddaje pierwsze z nich.', kod: `List<String> imiona = new ArrayList<>(List.of("Zofia", "Adam", "Maria", "Jan"));
imiona.sort(Comparator.comparingInt(String::length)
    .thenComparing(Comparator.naturalOrder()));
System.out.println(imiona); // [Jan, Adam, Maria, Zofia]

String najkrotsze = Collections.min(imiona, Comparator.comparingInt(String::length));
String najdluzsze = Collections.max(imiona, Comparator.comparingInt(String::length));
System.out.println(najkrotsze + " / " + najdluzsze); // Jan / Maria`, grafika: { plik: 'kryteria', svg: ['warstwy', {
      title: 'Drugie kryterium działa tylko przy remisie',
      alt: 'Jan ma 3 litery, Adam 4, Maria i Zofia po 5. Kolejność Marii i Zofii ustala dopiero alfabet.',
      rows: [{ name: 'Jan', desc: 'długość 3', tag: 'bez remisu', tone: 'net' }, { name: 'Adam', desc: 'długość 4', tag: 'bez remisu', tone: 'net' }, { name: 'Maria', desc: 'długość 5, M jest przed Z', tag: 'remis: alfabet', tone: 'host' }, { name: 'Zofia', desc: 'długość 5', tag: 'remis: alfabet', tone: 'host' }],
      note: 'comparingInt(String::length).thenComparing(Comparator.naturalOrder())' }] } },
    { naglowek: 'Co dzieje się przy Collections.unmodifiableList(lista)', tekst: '1. Powstaje opakowanie, które w środku trzyma strzałkę do tej samej listy. Elementów nikt nie kopiuje.\n2. Odczyt przez opakowanie (`get`, `size`, pętla) czyta oryginał, więc widzisz zawsze aktualny stan.\n3. `add`, `set` lub `remove` przez opakowanie rzuca `UnsupportedOperationException`.\n4. Kto ma zmienną z oryginałem, nadal może go zmieniać, a opakowanie to pokaże.\n\nOpakowanie zamyka więc jedne drzwi, a nie cały dom.', grafika: { plik: 'widok', svg: ['pamiec', {
      title: 'unmodifiableList to okno na tę samą listę',
      alt: 'Zmienna oryginal wskazuje listę ArrayList, a zmienna widok wskazuje opakowanie bez add, które wskazuje tę samą listę.',
      vars: [{ name: 'widok', to: 0, row: 0 }, { name: 'oryginal', to: 1, row: 1 }], objects: [{ name: 'opakowanie', lines: ['add(): wyjątek'], col: 0, row: 0, tone: 'no', to: 1 }, { name: 'ArrayList', lines: ['[a, b, c]'], col: 1, row: 1, tone: 'ok' }],
      note: 'oryginal.add("d") zadziała i będzie widoczne przez widok.' }] } },
    { naglowek: 'unmodifiableList() to widok, List.of() to prawdziwa niemutowalność', tekst: 'Chcesz listy, której nikt już nie zmieni? `List.of(...)` tworzy ją z podanych elementów, a `List.copyOf(lista)` robi niezmienną kopię istniejącej. Późniejsze zmiany oryginału jej nie dotkną.\n\nNiezmienna jest sama lista. Jeśli leżą w niej zmienne obiekty, ich pola nadal można zmieniać.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sortowanie wyników przed pokazaniem ich użytkownikowi.\n- `shuffle` w grach i quizach, np. do mieszania pytań.\n- `unmodifiableList` lub `List.copyOf`, gdy klasa oddaje swoją listę na zewnątrz.\n- `max` i `min` z komparatorem, np. najdroższy produkt.' },
    { naglowek: 'Pułapka: Collections.copy() wymaga listy docelowej JUŻ odpowiedniej wielkości', tekst: '`Collections.copy(cel, zrodlo)` nie dodaje elementów, tylko nadpisuje istniejące miejsca. Gdy `cel` jest krótszy, dostaniesz `IndexOutOfBoundsException: Source does not fit in dest`. Uwaga na kolejność: najpierw cel, potem źródło.' },
    { naglowek: 'Collections.copy() do listy zbyt małej', tekst: 'Nazwa sugeruje, że powstanie kopia. Tymczasem lista docelowa ma jedno miejsce, a elementów jest cztery.', kod: `List<String> zrodlo = List.of("a", "b", "c", "d");
List<String> cel = new ArrayList<>(10);  // 10 to zapas, a nie rozmiar: size() wynosi 0
cel.add("x");
Collections.copy(cel, zrodlo); // IndexOutOfBoundsException` },
    { naglowek: 'Naprawa: przygotuj listę docelową o wystarczającym rozmiarze', tekst: 'Zwykle nie potrzebujesz `copy`: kopię robi konstruktor `new ArrayList<>(zrodlo)`. `copy` ma sens tylko wtedy, gdy chcesz nadpisać początek istniejącej, wystarczająco długiej listy.', kod: `List<String> zrodlo = List.of("a", "b", "c", "d");

List<String> kopia = new ArrayList<>(zrodlo); // zwykła kopia
System.out.println(kopia); // [a, b, c, d]

List<String> cel = new ArrayList<>(Collections.nCopies(5, "-")); // 5 miejsc
Collections.copy(cel, zrodlo);
System.out.println(cel); // [a, b, c, d, -]` },
    { naglowek: 'Kiedy sięgać po Collections', tekst: 'Zanim napiszesz pętlę, sprawdź, czy takiej metody już nie ma. Do list niezmiennych używaj raczej `List.of` i `List.copyOf`. `Collections.synchronizedList(...)` pozwala kilku wątkom używać jednej listy, ale samą pętlę po niej i tak trzeba otoczyć blokiem `synchronized`. Lepsze kolekcje dla wielu wątków poznasz pod koniec rozdziału.' },
    { naglowek: 'Katalog metod klasy Collections', tekst: 'Kolejność (zmieniają podaną listę):\n- `sort(lista)`, `sort(lista, komparator)`: sortuje,\n- `reverse(lista)`: odwraca,\n- `shuffle(lista)`: miesza; z `new Random(42)` zawsze tak samo,\n- `rotate(lista, n)`: przesuwa w kółko o n miejsc,\n- `swap(lista, i, j)`: zamienia dwa elementy.\n\nSzukanie (tylko czytają):\n- `min(k)`, `max(k)`, też z komparatorem,\n- `frequency(k, x)`: ile razy występuje x,\n- `disjoint(a, b)`: true, gdy nie ma wspólnych,\n- `binarySearch(lista, x)`: miejsce x w posortowanej liście, a gdy go nie ma, liczba ujemna.\n\nZmiana zawartości:\n- `fill(lista, x)`: x na każdym miejscu,\n- `copy(cel, zrodlo)`: nadpisuje początek celu,\n- `addAll(k, a, b, c)`: dodaje kilka elementów naraz.\n\nGotowe listy, których nie zmienisz:\n- `nCopies(n, x)`: n razy ten sam obiekt,\n- `emptyList()`, `singletonList(x)`: pusta i jednoelementowa.\n\nOpakowania:\n- `unmodifiableList(l)`: tylko do odczytu,\n- `synchronizedList(l)`: dla wielu wątków.', kod: `List<Integer> liczby = new ArrayList<>(List.of(4, 2, 9, 2, 7));
System.out.println(Collections.frequency(liczby, 2)); // 2, bo dwójka jest dwa razy
System.out.println(Collections.max(liczby));          // 9

Collections.rotate(liczby, 2);
System.out.println(liczby); // [2, 7, 4, 2, 9]

Collections.swap(liczby, 0, 4);
System.out.println(liczby); // [9, 7, 4, 2, 2]

Collections.sort(liczby);
System.out.println(liczby);                              // [2, 2, 4, 7, 9]
System.out.println(Collections.binarySearch(liczby, 7)); // 3
System.out.println(Collections.binarySearch(liczby, 5)); // -4: brak, pasowałaby na miejsce 3

System.out.println(Collections.nCopies(5, 0)); // [0, 0, 0, 0, 0]` },
    { naglowek: 'Podsumowanie', tekst: '`Collections` to skrzynka gotowych metod do kolekcji, a `Collection` to interfejs. Metody porządkujące zmieniają podaną listę i nic nie zwracają. Porządek ustala komparator, a remisy rozstrzyga `thenComparing`. `binarySearch` wymaga posortowanej listy. `unmodifiableList` to tylko okno, a niezmienną kopię daje `List.copyOf`. `copy` nadpisuje, zamiast dodawać.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'Collections.sort(list) sortuje rosnąco. Malejąco: drugi argument Comparator.reverseOrder().', solution: imp('ArrayList', 'Collections', 'Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> nums = new ArrayList<>(List.of(5, 2, 8, 1, 9, 3));
    Collections.sort(nums);
    System.out.println("Rosnąco: " + nums);  // [1, 2, 3, 5, 8, 9]
    Collections.sort(nums, Comparator.reverseOrder());
    System.out.println("Malejąco: " + nums); // [9, 8, 5, 3, 2, 1]

    List<String> names = new ArrayList<>(List.of("Zofia", "Adam", "Maria"));
    Collections.sort(names);
    System.out.println("Alfabetycznie: " + names); // [Adam, Maria, Zofia]
}` },
    2: { prompt: 'Lista: {1, 2, 3, 4, 5}. Odwróć ją (Collections.reverse). Sprawdź w kodzie, czy po odwróceniu jest posortowana malejąco. Zrób to samo dla {1, 5, 3}.', hint: 'Lista jest malejąca, gdy każdy element jest nie mniejszy od następnego.', solution: imp('ArrayList', 'Collections', 'List') + `static boolean isDescending(List<Integer> list) {
    for (int i = 0; i < list.size() - 1; i++)
        if (list.get(i) < list.get(i + 1)) return false;
    return true;
}

public static void main(String[] args) {
    for (List<Integer> source : List.of(List.of(1, 2, 3, 4, 5), List.of(1, 5, 3))) {
        List<Integer> list = new ArrayList<>(source);
        Collections.reverse(list);
        System.out.println(list + " malejąca: " + isDescending(list)); // true, potem false: reverse nie sortuje
    }
}` },
    3: { hint: 'Każde wywołanie Collections.shuffle miesza listę od nowa.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<String> cards = new ArrayList<>(List.of("As", "Król", "Dama", "Walet", "10", "9"));
    for (int i = 1; i <= 3; i++) {
        Collections.shuffle(cards);
        System.out.println("Tasowanie " + i + ": " + cards);
    }
}` },
    4: { prompt: 'Lista: {7, -2, 9, 1, -12, 8, 3}. Znajdź min i max przez Collections.min/max. Potem znajdź min i max według wartości bezwzględnej, podając własny Comparator.', hint: 'Wartość bezwzględna to odległość od zera: Comparator.comparingInt(Math::abs).', solution: imp('Collections', 'Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> list = List.of(7, -2, 9, 1, -12, 8, 3);
    System.out.println("Min: " + Collections.min(list) + ", max: " + Collections.max(list)); // -12 i 9

    Comparator<Integer> byAbs = Comparator.comparingInt(Math::abs);
    System.out.println("Najbliżej zera: " + Collections.min(list, byAbs));  // 1
    System.out.println("Najdalej od zera: " + Collections.max(list, byAbs)); // -12
}` },
    5: { hint: 'Żeby nie wypisać tego samego języka kilka razy, przejdź po zbiorze: new LinkedHashSet<>(langs) usuwa powtórki i zachowuje kolejność.', solution: imp('Collections', 'LinkedHashSet', 'List') + `public static void main(String[] args) {
    List<String> langs = List.of("java", "python", "java", "c++", "java", "python");
    for (String lang : new LinkedHashSet<>(langs))
        System.out.println(lang + ": " + Collections.frequency(langs, lang)); // java 3, python 2, c++ 1
}` },
    6: { prompt: 'Stwórz listę 10 elementów (dowolne). Wypełnij ją przez Collections.fill(lista, "X"). Wypisz przed i po.', hint: 'fill() podmienia istniejące elementy, więc na pustej liście nic nie zrobi.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<String> list = new ArrayList<>();
    for (int i = 0; i < 10; i++) list.add("el" + i);
    System.out.println("Przed: " + list);
    Collections.fill(list, "X");
    System.out.println("Po: " + list + ", rozmiar " + list.size()); // nadal 10
}` },
    7: { hint: 'Najpierw cel, potem źródło: Collections.copy(dest, src). Nadpisane zostaną tylko pierwsze 3 miejsca.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<Integer> src = List.of(1, 2, 3);
    List<Integer> dest = new ArrayList<>(List.of(0, 0, 0, 0, 0));
    Collections.copy(dest, src);
    System.out.println(dest); // [1, 2, 3, 0, 0]: reszta została
}` },
    8: { hint: 'Ujemny wynik r oznacza brak. Miejsce, na które pasowałby element, to -r - 1.', solution: imp('Collections', 'List') + `public static void main(String[] args) {
    List<Integer> list = List.of(2, 4, 6, 8, 10, 12, 14);
    for (int x : new int[]{ 8, 7, 14, 1 }) {
        int r = Collections.binarySearch(list, x);
        System.out.println(x + ": wynik " + r + (r >= 0 ? ", jest na miejscu " + r : ", brak, pasuje na miejsce " + (-r - 1)));
    }
    // 8: 3, 7: -4 (miejsce 3), 14: 6, 1: -1 (miejsce 0)
}` },
    9: { prompt: 'Stwórz listę 5 kopii "hello" przez Collections.nCopies. Zmień ostatni element na "świat". Zamień miejscami elementy 0 i 4 (Collections.swap). Wypisz przed i po.', hint: 'Listy z nCopies() nie da się zmieniać. Opakuj ją najpierw w new ArrayList<>().', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<String> list = new ArrayList<>(Collections.nCopies(5, "hello"));
    list.set(4, "świat");
    System.out.println("Przed: " + list); // [hello, hello, hello, hello, świat]
    Collections.swap(list, 0, 4);
    System.out.println("Po: " + list);    // [świat, hello, hello, hello, hello]
}` },
    10: { prompt: 'Stwórz zwykłą listę i opakuj ją w unmodifiableList. Spróbuj dodać element przez opakowanie i złap wyjątek. Sprawdź, czy zmiana oryginału jest widoczna przez opakowanie. Porównaj z List.copyOf.', hint: 'Opakowanie patrzy na tę samą listę. List.copyOf robi osobną kopię.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<String> original = new ArrayList<>(List.of("a", "b", "c"));
    List<String> view = Collections.unmodifiableList(original);
    List<String> copy = List.copyOf(original);
    try {
        view.add("d");
    } catch (UnsupportedOperationException e) {
        System.out.println("Przez widok nie wolno zmieniać");
    }
    original.add("e");
    System.out.println("Widok: " + view); // [a, b, c, e]
    System.out.println("Kopia: " + copy); // [a, b, c]
}` },
    11: { prompt: 'Lista słów: {"banana","fig","apple","kiwi","cherry","date"}. Posortuj po długości rosnąco, a przy tej samej długości alfabetycznie. Wypisz wynik.', hint: 'thenComparing() dokłada drugie kryterium, używane przy remisie w pierwszym.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<String> words = new ArrayList<>(List.of("banana", "fig", "apple", "kiwi", "cherry", "date"));
    words.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    System.out.println(words); // [fig, date, kiwi, apple, banana, cherry]
}` },
    12: { hint: 'Posortuj kopię. Trzy najmniejsze są na początku, trzy największe na końcu.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<Integer> original = List.of(3, 1, 4, 1, 5, 9, 2, 6, 5, 3);
    List<Integer> sorted = new ArrayList<>(original);
    Collections.sort(sorted);
    int n = sorted.size();
    System.out.println("3 najmniejsze: " + sorted.subList(0, 3));     // [1, 1, 2]
    System.out.println("3 największe: " + sorted.subList(n - 3, n));  // [5, 6, 9]
    System.out.println("Oryginał: " + original);
}` },
    13: { hint: 'Liczba dodatnia przesuwa w prawo, ujemna w lewo. Elementy, które wypadną z jednej strony, wracają z drugiej.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7, 8));
    Collections.rotate(list, 3);
    System.out.println("Po rotate(3): " + list);   // [6, 7, 8, 1, 2, 3, 4, 5]
    Collections.rotate(list, -3);
    System.out.println("Po rotate(-3): " + list);  // wraca [1, 2, ..., 8]
}` },
    14: { solution: imp('Collections', 'List') + `public static void main(String[] args) {
    System.out.println(Collections.disjoint(List.of(1, 2, 3), List.of(4, 5, 6)));              // true
    System.out.println(Collections.disjoint(List.of(1, 2, 3), List.of(3, 4, 5)));              // false, wspólna trójka
    System.out.println(Collections.disjoint(List.of("java"), List.of("python", "java")));      // false
}` },
    15: { prompt: 'Lista obiektów Person z polami firstName, lastName i age. Posortuj: najpierw po wieku malejąco, przy równym wieku po nazwisku. Przetestuj z 5 osobami.', hint: 'reversed() odwraca wszystko, co stoi przed nim. Wywołaj je zaraz po wieku, zanim dołożysz nazwisko.', solution: imp('ArrayList', 'Comparator', 'List') + `record Person(String firstName, String lastName, int age) { }

public static void main(String[] args) {
    List<Person> people = new ArrayList<>(List.of(
        new Person("Adam", "Zych", 30), new Person("Beata", "Wrona", 25), new Person("Cezary", "Bąk", 30),
        new Person("Dawid", "Adamski", 25), new Person("Ewa", "Kot", 35)));
    people.sort(Comparator.comparingInt(Person::age).reversed().thenComparing(Person::lastName));
    for (Person p : people) System.out.println(p.age() + " " + p.lastName()); // 35 Kot, 30 Bąk, 30 Zych, 25 Adamski, 25 Wrona
}` },
    16: { hint: 'Collections.nCopies(n, element) od razu da listę n powtórzeń. Dołóż ją do wyniku przez addAll.', solution: imp('ArrayList', 'Collections', 'List') + `static <T> List<T> replicate(List<T> list, int n) {
    List<T> result = new ArrayList<>();
    for (T item : list) result.addAll(Collections.nCopies(n, item));
    return result;
}

public static void main(String[] args) {
    System.out.println(replicate(List.of("a", "b", "c"), 3)); // [a, a, a, b, b, b, c, c, c]
    System.out.println(replicate(List.of("a", "b", "c"), 0)); // []
}` },
    17: { hint: 'Połącz trzy kryteria przez thenComparing(). Cenę trzymaj w groszach.', solution: imp('ArrayList', 'Comparator', 'List') + `record Product(String name, String category, int priceInGrosze) { }

public static void main(String[] args) {
    List<Product> products = new ArrayList<>(List.of(
        new Product("Chleb", "Pieczywo", 450), new Product("Bułka", "Pieczywo", 450),
        new Product("Ser", "Nabiał", 1200), new Product("Mleko", "Nabiał", 300)));
    products.sort(Comparator.comparing(Product::category)
        .thenComparingInt(Product::priceInGrosze)
        .thenComparing(Product::name));
    for (Product p : products) System.out.println(p.category() + " " + p.priceInGrosze() + " " + p.name());
    // Nabiał: Mleko, Ser; Pieczywo: Bułka, Chleb (ta sama cena, decyduje nazwa)
}` },
    18: { prompt: 'Napisz metodę findKthSmallest(List<Integer>, k), która zwraca k-ty najmniejszy element (k od 1). Nie zmieniaj podanej listy. Przetestuj dla k=1,3,5.', hint: 'Posortuj kopię i weź miejsce k - 1. Sprawdź, czy k mieści się w liście.', solution: imp('ArrayList', 'Collections', 'List') + `static int findKthSmallest(List<Integer> list, int k) {
    if (k < 1 || k > list.size()) throw new IllegalArgumentException("k od 1 do " + list.size());
    List<Integer> copy = new ArrayList<>(list);
    Collections.sort(copy);
    return copy.get(k - 1);
}

public static void main(String[] args) {
    List<Integer> nums = List.of(7, 2, 9, 1, 5, 8, 3);
    for (int k : new int[]{ 1, 3, 5 }) System.out.println("k=" + k + ": " + findKthSmallest(nums, k)); // 1, 3, 7
    // Istnieje szybszy algorytm bez pełnego sortowania: quickselect.
}` },
    19: { prompt: 'Lista: {3,1,4,1,5,9,2,6}. Oblicz medianę: posortuj, a gdy n jest parzyste, weź średnią dwóch środkowych. Sprawdź też listę o nieparzystej długości.', hint: 'Dziel przez 2.0, a nie przez 2. Inaczej 3 + 4 da 3 zamiast 3.5.', solution: imp('ArrayList', 'Collections', 'List') + `static double median(List<Integer> list) {
    if (list.isEmpty()) throw new IllegalArgumentException("Pusta lista");
    List<Integer> s = new ArrayList<>(list);
    Collections.sort(s);
    int mid = s.size() / 2;
    return s.size() % 2 == 1 ? s.get(mid) : (s.get(mid - 1) + s.get(mid)) / 2.0;
}

public static void main(String[] args) {
    System.out.println(median(List.of(3, 1, 4, 1, 5, 9, 2, 6))); // 3.5
    System.out.println(median(List.of(9, 1, 5)));                // 5.0
}` },
    20: { prompt: 'Scal N posortowanych list w jedną posortowaną. Użyj PriorityQueue: trzyma ona po jednym, najmniejszym jeszcze niewziętym elemencie z każdej listy.', hint: 'W kolejce trzymaj: wartość, numer listy i miejsce w niej. Po wyjęciu elementu dołóż następny z tej samej listy.', solution: imp('ArrayList', 'Comparator', 'List', 'PriorityQueue') + `record Head(int value, int list, int index) { }

static List<Integer> mergeAll(List<List<Integer>> lists) {
    PriorityQueue<Head> queue = new PriorityQueue<>(Comparator.comparingInt(Head::value));
    for (int i = 0; i < lists.size(); i++)
        if (!lists.get(i).isEmpty()) queue.add(new Head(lists.get(i).get(0), i, 0));

    List<Integer> result = new ArrayList<>();
    while (!queue.isEmpty()) {
        Head h = queue.poll(); // najmniejszy z pierwszych
        result.add(h.value());
        List<Integer> source = lists.get(h.list());
        int next = h.index() + 1;
        if (next < source.size()) queue.add(new Head(source.get(next), h.list(), next));
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(mergeAll(List.of(List.of(1, 5, 9), List.of(2, 6, 10), List.of(3, 4, 7, 8), List.of())));
    // [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
}` },
    21: { prompt: 'Zasymuluj sortowanie danych, które nie mieszczą się w pamięci (external sort): podziel listę na 3 fragmenty, posortuj każdy osobno, a potem scal je, biorąc za każdym razem najmniejszy z pierwszych elementów. Nie sortuj całości.', hint: 'Dla każdego fragmentu pamiętaj numer pierwszego niewziętego elementu. W każdym kroku znajdź fragment, w którym ten element jest najmniejszy.', solution: imp('ArrayList', 'Collections', 'List') + `static List<Integer> merge(List<List<Integer>> parts) {
    int[] pos = new int[parts.size()]; // ile już wzięto z każdego fragmentu
    List<Integer> result = new ArrayList<>();
    while (true) {
        int best = -1;
        for (int p = 0; p < parts.size(); p++) {
            if (pos[p] == parts.get(p).size()) continue; // ten fragment się skończył
            if (best == -1 || parts.get(p).get(pos[p]) < parts.get(best).get(pos[best])) best = p;
        }
        if (best == -1) return result;
        result.add(parts.get(best).get(pos[best]++));
    }
}

public static void main(String[] args) {
    List<Integer> list = List.of(9, 3, 7, 1, 8, 2, 6, 4, 5);
    int size = list.size() / 3;
    List<List<Integer>> parts = new ArrayList<>();
    for (int i = 0; i < 3; i++) {
        List<Integer> part = new ArrayList<>(list.subList(i * size, i == 2 ? list.size() : (i + 1) * size));
        Collections.sort(part); // w prawdziwym programie: posortowany fragment na dysk
        parts.add(part);
    }
    System.out.println("Fragmenty: " + parts);        // [[3, 7, 9], [1, 2, 8], [4, 5, 6]]
    System.out.println("Scalone: " + merge(parts));   // [1, 2, ..., 9]
}` },
    22: { hint: 'Posortuj po id, a potem po grupie. W obrębie grupy id powinny zostać po kolei.', solution: imp('ArrayList', 'Comparator', 'List') + `record Item(String group, int id) { }

public static void main(String[] args) {
    List<Item> items = new ArrayList<>(List.of(new Item("B", 3), new Item("A", 4), new Item("B", 1), new Item("A", 2)));
    items.sort(Comparator.comparingInt(Item::id));
    items.sort(Comparator.comparing(Item::group)); // o id już nie wspominamy
    for (Item i : items) System.out.print(i.group() + i.id() + " "); // A2 A4 B1 B3
    System.out.println();
    // Drugie sortowanie nie ruszyło kolejności elementów z tej samej grupy: to jest stabilność.
}` },
    23: { hint: 'Posortuj kopię malejąco. indexOf(wynik) + 1 to ranga: przy powtórkach indexOf zawsze poda pierwsze miejsce.', solution: imp('ArrayList', 'Comparator', 'List') + `public static void main(String[] args) {
    List<Integer> scores = List.of(85, 92, 78, 92, 88, 65);
    List<Integer> sorted = new ArrayList<>(scores);
    sorted.sort(Comparator.reverseOrder()); // [92, 92, 88, 85, 78, 65]
    for (int score : scores) System.out.println(score + ": ranga " + (sorted.indexOf(score) + 1));
    // 92 dwa razy ma rangę 1, a 88 rangę 3, tak jak w sporcie
}` },
    24: { prompt: 'Oblicz percentyle (25., 50., 75., 90.) dla listy 20 losowych liczb. Percentyl 90 to wartość, od której 90% liczb jest mniejszych lub równych. Wypisz wyniki.', hint: 'Posortuj listę. Miejsce percentyla p to p% z liczby elementów zaokrąglone w górę, minus 1, bo liczymy od zera.', solution: imp('ArrayList', 'Collections', 'List', 'Random') + `static int percentile(List<Integer> sorted, double p) {
    int rank = (int) Math.ceil(p / 100 * sorted.size()); // który z kolei, od 1
    return sorted.get(Math.max(rank, 1) - 1);
}

public static void main(String[] args) {
    Random rnd = new Random(42); // stałe ziarno: za każdym razem te same liczby
    List<Integer> list = new ArrayList<>();
    for (int i = 0; i < 20; i++) list.add(rnd.nextInt(100));
    Collections.sort(list);
    System.out.println(list);
    for (int p : new int[]{ 25, 50, 75, 90 }) System.out.println(p + ". percentyl: " + percentile(list, p));
}` },
    25: { hint: 'Najpierw rozdziel na dwie listy, potem posortuj obie i połącz przez addAll.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<Integer> small = new ArrayList<>(), big = new ArrayList<>();
    for (int n : List.of(1, 5, 3, 2, 7, 4, 6, 8)) (n <= 4 ? small : big).add(n);
    Collections.sort(small);
    Collections.sort(big);
    System.out.println(small + " " + big); // [1, 2, 3, 4] [5, 6, 7, 8]

    List<Integer> result = new ArrayList<>(small);
    result.addAll(big);
    System.out.println(result); // posortowane, bo każda z małych jest mniejsza od każdej z dużych: na tym polega quicksort
}` },
    26: { prompt: 'Użyj Collections.shuffle z new Random(42). Pokaż, że dwa tasowania z tym samym ziarnem dają ten sam wynik. Wypisz oba.', hint: 'Dla każdego tasowania utwórz nowy Random(42) i zacznij od takiej samej listy.', solution: imp('ArrayList', 'Collections', 'List', 'Random') + `static List<Integer> shuffled(long seed) {
    List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    Collections.shuffle(list, new Random(seed));
    return list;
}

public static void main(String[] args) {
    System.out.println("Pierwsze: " + shuffled(42));
    System.out.println("Drugie: " + shuffled(42));
    System.out.println("Takie same: " + shuffled(42).equals(shuffled(42))); // true
}` },
    27: { hint: 'Anagramy mają te same litery, więc po posortowaniu liter wychodzi to samo słowo.', solution: imp('Arrays') + `static boolean isAnagram(String a, String b) {
    return Arrays.equals(sortedLetters(a), sortedLetters(b));
}
static char[] sortedLetters(String s) {
    char[] letters = s.toLowerCase().toCharArray();
    Arrays.sort(letters);
    return letters;
}

public static void main(String[] args) {
    System.out.println(isAnagram("listen", "silent")); // true
    System.out.println(isAnagram("hello", "world"));   // false
    System.out.println(isAnagram("aab", "abb"));       // false: te same litery, ale nie tyle samo razy
}` },
    28: { prompt: 'Policz inwersje w liście {3,1,2}: pary (i,j), gdzie i<j, ale list[i]>list[j]. Wypisz liczbę inwersji dla kilku list.', hint: 'Podwójna pętla po parach i < j. Posortowana lista ma 0 inwersji, a im więcej ich jest, tym większy bałagan.', solution: imp('List') + `static int countInversions(List<Integer> list) {
    int count = 0;
    for (int i = 0; i < list.size(); i++)
        for (int j = i + 1; j < list.size(); j++)
            if (list.get(i) > list.get(j)) count++;
    return count;
}

public static void main(String[] args) {
    System.out.println(countInversions(List.of(3, 1, 2)));    // 2: (3,1) i (3,2)
    System.out.println(countInversions(List.of(1, 2, 3, 4))); // 0
    System.out.println(countInversions(List.of(4, 3, 2, 1))); // 6, czyli każda para
}` },
    29: { hint: 'Posortuj listę, a potem zamień miejscami pary (1,2), (3,4) i tak dalej.', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(1, 5, 3, 2, 7, 4));
    Collections.sort(list); // [1, 2, 3, 4, 5, 7]
    for (int i = 1; i < list.size() - 1; i += 2) Collections.swap(list, i, i + 1);
    System.out.println(list); // [1, 3, 2, 5, 4, 7], czyli 1 < 3 > 2 < 5 > 4 < 7
}` },
    30: { prompt: 'Posortuj listę Stringów w specjalnej kolejności: najpierw małe litery, potem wielkie, na końcu cyfry. Wewnątrz każdej grupy naturalnie. Wejście: {"b", "A", "1", "c", "3", "B", "2", "a"}', hint: 'Pierwsze kryterium to numer grupy: 0 dla małych liter, 1 dla wielkich, 2 dla cyfr. Drugie to naturalna kolejność.', solution: imp('ArrayList', 'Comparator', 'List') + `static int group(String s) {
    char c = s.charAt(0);
    if (Character.isLowerCase(c)) return 0;
    if (Character.isUpperCase(c)) return 1;
    return 2;
}

public static void main(String[] args) {
    List<String> list = new ArrayList<>(List.of("b", "A", "1", "c", "3", "B", "2", "a"));
    Comparator<String> byGroup = Comparator.comparingInt(s -> group(s));
    list.sort(byGroup.thenComparing(Comparator.naturalOrder()));
    System.out.println(list); // [a, b, c, A, B, 1, 2, 3], a zwykłe sort() dałoby dokładnie odwrotne grupy
}` },
  },
  quiz: {
    1: Q('C', 'Czym jest Collections?', ['Rodzajem listy', 'Interfejsem', 'Klasą z gotowymi metodami', 'Pakietem'], 'To skrzynka z narzędziami, jak Math. Sama niczego nie przechowuje.'),
    2: Q('B', 'Collection a Collections. Co jest czym?', ['To samo', 'Pierwsze to interfejs, drugie klasa z metodami', 'Pierwsze to klasa, drugie interfejs', 'Pierwsze to stara wersja drugiego'], 'List i Set są typu Collection. Collections.sort() to narzędzie, które na nich pracuje.'),
    3: Q('B', 'Jak odwrócić listę l gotową metodą?', ['new Collections().reverse(l)', 'Collections.reverse(l)', 'l.Collections.reverse()', 'reverse.Collections(l)'], 'Metody są statyczne, więc wystarczy nazwa klasy. Konstruktor jest prywatny.'),
    4: Q('B', 'Której metody nie ma w klasie Collections?', ['max()', 'size()', 'shuffle()', 'reverse()'], 'O rozmiar pytasz samą listę: l.size().'),
    5: Q('D', 'Collections.shuffle(zbior), gdzie zbior to HashSet. Co się stanie?', ['Pomiesza elementy', 'Wyjątek', 'Usunie powtórki', 'Nie skompiluje się'], 'Tasowanie i sortowanie potrzebują miejsc o numerach, więc przyjmują tylko listę. max() i frequency() zadziałają też na zbiorze.'),
    6: Q('D', 'List<Integer> n = Collections.sort(l); Co się stanie?', ['n to posortowana kopia', 'n będzie null', 'l i n będą równe', 'Nie skompiluje się'], 'sort() zmienia listę l i nic nie zwraca (void). Posortowaną kopię musisz zrobić sam.'),
    7: Q('B', 'Która metoda oddaje wynik i nie rusza listy?', ['reverse()', 'frequency()', 'fill()', 'swap()'], 'Tylko liczy wystąpienia. Pozostałe zmieniają podaną listę.'),
    8: Q('D', 'Co trzeba zaimportować, żeby użyć Collections?', ['Nic', 'java.lang.Collections', 'java.util.Collection', 'java.util.Collections'], 'Brak „s” w C daje interfejs. Wtedy Collection.sort(l) się nie skompiluje.'),
    9: Q('D', 'Klasa oddaje na zewnątrz swoją listę. Co zrobić, żeby odbiorca jej nie zmienił?', ['Oddać ją wprost', 'Zawołać sort()', 'Dopisać final', 'Collections.unmodifiableList(l)'], 'Próba add() skończy się wyjątkiem. final blokuje tylko przypisanie nowej listy do zmiennej, a nie jej zawartość.'),
    10: Q('C', 'Jak szybko dostać listę dziesięciu zer?', ['new ArrayList<>(10)', 'List.of(10)', 'Collections.nCopies(10, 0)', 'Collections.fill(10, 0)'], 'A daje pustą listę z zapasem miejsc, a B listę z jedną liczbą 10.'),
    11: Q('C', 'Co wypisze:', ['[ala, Bartek, Zofia]', '[Zofia, Bartek, ala]', '[Bartek, Zofia, ala]', '[ala, Zofia, Bartek]'], 'Wielkie litery mają mniejsze kody, więc stoją przed małymi. Wielkość liter pominie String.CASE_INSENSITIVE_ORDER.', M('', 'List<String> l = new ArrayList<>(List.of("Zofia", "ala", "Bartek"));\nCollections.sort(l);\nSystem.out.println(l);')),
    12: Q('A', 'Klasa Pies nie implementuje Comparable. Co z Collections.sort(psy)?', ['Nie skompiluje się', 'Posortuje po pierwszym polu', 'Posortuje po adresie', 'Nic nie zrobi'], 'Java nie wie, co znaczy „mniejszy pies”. Podaj komparator, np. Comparator.comparing(Pies::imie).'),
    13: Q('C', 'Jak posortować liczby malejąco?', ['Collections.sort(l, -1)', 'Collections.reverse(l)', 'l.sort(Comparator.reverseOrder())', 'l.sort(false)'], 'reverse() tylko odwróci obecną kolejność. Byłoby dobre dopiero po zwykłym sortowaniu.'),
    14: Q('A', 'l.sort(null). Co się stanie?', ['Posortuje w naturalnej kolejności', 'NullPointerException', 'Nic', 'Pomiesza listę'], 'null znaczy „elementy same wiedzą, jak się porównać”. Czytelniej jest napisać Comparator.naturalOrder().'),
    15: Q('C', 'Comparator.comparingInt(String::length). Co ustawi na początku?', ['Pierwsze w alfabecie', 'Najdłuższe', 'Najkrótsze', 'Zaczynające się cyfrą'], 'Z każdego napisu bierze długość i układa od najmniejszej.'),
    16: Q('A', 'Kiedy działa thenComparing()?', ['Gdy pierwsze kryterium da remis', 'Zawsze, dla każdej pary', 'Gdy lista jest pusta', 'Gdy pierwsze zawiedzie wyjątkiem'], 'Dwie osoby mają po 30 lat? Dopiero wtedy patrzymy na nazwisko.'),
    17: Q('D', 'Co wypisze:', ['[b, a, ccc]', '[ccc, a, b]', '[a, ccc, b]', '[a, b, ccc]'], 'Najpierw krótsze. a i b mają po jednej literze, więc o ich kolejności decyduje alfabet.', M('', 'List<String> l = new ArrayList<>(List.of("ccc", "b", "a"));\nl.sort(Comparator.comparingInt(String::length)\n    .thenComparing(Comparator.naturalOrder()));\nSystem.out.println(l);')),
    18: Q('A', 'Sortujesz zamówienia po dacie. Dwa mają tę samą. Które będzie pierwsze?', ['To, które stało wcześniej', 'Losowe', 'Droższe', 'To, które stało później'], 'Sortowanie list w Javie jest stabilne: remisów nie przestawia.'),
    19: Q('D', 'Dlaczego stabilność sortowania jest wygodna?', ['Działa szybciej', 'Zajmuje mniej pamięci', 'Usuwa powtórki', 'Zachowuje poprzedni porządek przy remisach'], 'Posortujesz tabelę po nazwisku, potem po mieście, a w każdym mieście nazwiska zostaną po kolei.'),
    20: Q('C', 'Chcesz porządku: miasto, a w nim nazwisko. Sortujesz dwa razy. W jakiej kolejności?', ['Najpierw miasto', 'Bez znaczenia', 'Najpierw nazwisko, potem miasto', 'Dwa razy po mieście'], 'Ostatnie sortowanie jest najważniejsze, a poprzednie widać tylko w remisach. Prościej jednym komparatorem z thenComparing().'),
    21: Q('C', 'Collections.reverse(l) dla [1, 2, 3]. Gdzie szukać wyniku?', ['W zwróconej liście', 'W nowej zmiennej', 'W samej liście l', 'Nigdzie'], 'Metoda zmienia l na [3, 2, 1]. Chcesz zachować oryginał? Odwróć kopię.'),
    22: Q('C', 'Co wypisze:', ['[3, 2, 1]', '[1, 2, 3]', '[2, 1, 3]', '[3, 1, 2]'], 'reverse() nie patrzy na wartości, tylko odwraca kolejność.', M('', 'List<Integer> l = new ArrayList<>(List.of(3, 1, 2));\nCollections.reverse(l);\nSystem.out.println(l);')),
    23: Q('A', 'Quiz ma pokazywać pytania w losowej kolejności. Czym je pomieszać?', ['Collections.shuffle()', 'Collections.rotate()', 'Collections.reverse()', 'Collections.random()'], 'rotate() tylko przesunie wszystko w kółko, a metody random() nie ma.'),
    24: Q('D', 'Test ma zawsze dostać tak samo pomieszaną listę. Co zrobić?', ['Pomieszać dwa razy', 'Użyć List.of()', 'Posortować po mieszaniu', 'shuffle(l, new Random(42))'], 'Ta sama liczba startowa (ziarno) daje ten sam ciąg „losowych” liczb.'),
    25: Q('D', 'Collections.min(List.of(4, 2, 7)). Co dostaniesz?', ['1', '[2]', 'true', '2'], 'Sam element, a nie jego miejsce. Miejsce znajdzie potem indexOf(2).'),
    26: Q('C', 'Jak znaleźć najdroższy produkt?', ['Collections.max(produkty)', 'produkty.max()', 'Collections.max(produkty, Comparator.comparingInt(Produkt::cena))', 'Collections.last(produkty)'], 'Produkt sam nie wie, że chodzi ci o cenę. Dostaniesz cały produkt, a nie samą cenę.'),
    27: Q('B', 'Collections.max() na pustej liście. Co dostaniesz?', ['0', 'NoSuchElementException', 'null', '-1'], 'Nie ma żadnego elementu, więc nie ma też największego. Najpierw sprawdź isEmpty().'),
    28: Q('D', 'Collections.shuffle(List.of(1, 2, 3)). Co się stanie?', ['Zwróci pomieszaną listę', 'Nic', 'Nie skompiluje się', 'UnsupportedOperationException'], 'shuffle() przestawia elementy w podanej liście, a tej zmienić nie wolno. Opakuj ją w new ArrayList<>().'),
    29: Q('D', 'Ktoś „tasuje” listę przez l.sort((a, b) -> losowa liczba). Co jest nie tak?', ['Nic', 'Działa tylko raz', 'Nie skompiluje się', 'Wynik nie jest uczciwie losowy, a czasem poleci wyjątek'], 'Komparator, który raz mówi tak, a raz inaczej, łamie umowę. shuffle() daje każdej kolejności równą szansę.'),
    30: Q('D', 'Ile różnych wyników może dać shuffle() listy [7]?', ['7', '2', 'Nieskończenie wiele', '1'], 'Jeden element nie ma z kim się zamienić. Dla trzech elementów kolejności jest 6.'),
    31: Q('D', 'Ile razy w liście ocen jest piątka? Którą metodą to policzyć?', ['oceny.indexOf(5)', 'oceny.contains(5)', 'oceny.size(5)', 'Collections.frequency(oceny, 5)'], 'A powie, gdzie jest pierwsza, a B tylko, czy w ogóle jest.'),
    32: Q('C', 'Collections.frequency(l, "Ola"), gdy Oli nie ma. Jaki wynik?', ['-1', 'null', '0', 'Wyjątek'], 'Wystąpień jest zero. Minus jeden oddaje indexOf(), bo tam 0 oznacza pierwsze miejsce.'),
    33: Q('B', 'Collections.fill(l, "X") dla listy [a, b, c]. Co zostanie?', ['[a, b, c, X]', '[X, X, X]', '[X]', '[X, a, b, c]'], 'Każde miejsce dostaje to samo. Stare elementy znikają.'),
    34: Q('A', 'Co wypisze:', ['[]', '[X, X, X, X, X]', '[X]', 'Wyjątek'], 'Lista ma zapas na 5 miejsc, ale żadnego elementu. fill() nie ma czego podmienić. Użyj nCopies().', M('', 'List<String> l = new ArrayList<>(5);\nCollections.fill(l, "X");\nSystem.out.println(l);')),
    35: Q('C', 'Collections.copy(cel, zrodlo) rzuca IndexOutOfBoundsException. Dlaczego?', ['Źródło jest puste', 'Listy mają różne typy', 'Cel ma mniej elementów niż źródło', 'Cel nie jest posortowany'], 'copy() nadpisuje, a nie dodaje. Zwykłą kopię zrobisz przez new ArrayList<>(zrodlo).'),
    36: Q('A', 'Co wypisze:', ['[a, b, 3]', '[a, b]', '[1, 2, 3, a, b]', '[1, a, b]'], 'Nadpisane są dwa pierwsze miejsca. Trzecie zostało, bo zabrakło na nie elementów.', M('', 'List<String> cel = new ArrayList<>(List.of("1", "2", "3"));\nCollections.copy(cel, List.of("a", "b"));\nSystem.out.println(cel);')),
    37: Q('B', 'Collections.nCopies(3, "a").add("b"). Co się stanie?', ['[a, a, a, b]', 'UnsupportedOperationException', '[b, a, a, a]', 'Nic'], 'Taka lista pamięta tylko element i liczbę powtórzeń. Do zmieniania skopiuj ją do ArrayList.'),
    38: Q('D', 'Co wypisze:', ['[!, , ]', '[, , ]', '[!]', '[!, !, !]'], 'nCopies() wstawia trzy strzałki do jednego obiektu. Dopisek widać więc wszędzie. Dla String to bez znaczenia, bo się nie zmienia.', M('', 'List<StringBuilder> l = Collections.nCopies(3, new StringBuilder());\nl.get(0).append("!");\nSystem.out.println(l);')),
    39: Q('D', 'Potrzebujesz zwykłej listy z pięcioma zerami, którą będziesz zmieniać. Jak ją zrobić?', ['Collections.nCopies(5, 0)', 'List.of(5, 0)', 'new ArrayList<>(5)', 'new ArrayList<>(Collections.nCopies(5, 0))'], 'Konstruktor przepisuje zera do zwykłej listy. Samej A nie wolno zmieniać.'),
    40: Q('B', 'Na czym zadziała Collections.max()?', ['Tylko na ArrayList', 'Na każdej kolekcji, też na zbiorze', 'Tylko na tablicach', 'Tylko na posortowanych listach'], 'Wystarczy przejść po elementach. Tablicę musiałbyś najpierw zamienić na listę.'),
    41: Q('A', 'Co wypisze:', ['2', '30', '3', 'true'], 'Dostajesz miejsce, liczone od zera, a nie samą wartość.', M('', 'List<Integer> l = List.of(10, 20, 30, 40);\nSystem.out.println(Collections.binarySearch(l, 30));')),
    42: Q('C', 'O co musisz zadbać przed binarySearch()?', ['Żeby lista była krótka', 'Żeby nie było powtórek', 'Żeby lista była posortowana', 'Żeby element na pewno był'], 'Metoda zagląda do środka i odrzuca połowę. Bez porządku odrzuci złą.'),
    43: Q('B', 'binarySearch() oddało -1. Co wiesz?', ['Element jest na końcu', 'Nie ma go, a pasowałby na sam początek', 'Lista jest pusta', 'Lista nie jest posortowana'], 'Miejsce to -(-1) - 1 = 0. Pusta lista też da -1, ale to tylko jeden z przypadków.'),
    44: Q('D', 'Posortowana lista ma milion liczb. Ile porównań potrzebuje binarySearch()?', ['Milion', '500 000', 'Jedno', 'Około 20'], 'Każde odrzuca połowę, a milion da się przepołowić około 20 razy. contains() sprawdzałby nawet milion.'),
    45: Q('A', 'Co robi widok z unmodifiableList(l), gdy ktoś woła na nim add()?', ['Rzuca wyjątek', 'Dodaje do kopii', 'Po cichu ignoruje', 'Dodaje do l'], 'UnsupportedOperationException. Pomyłka wychodzi od razu, a nie po tygodniu.'),
    46: Q('A', 'Co wypisze:', ['[a, b]', '[a]', 'Wyjątek', '[]'], 'Widok nie ma własnych elementów, tylko pokazuje oryginał.', M('', 'List<String> l = new ArrayList<>(List.of("a"));\nList<String> widok = Collections.unmodifiableList(l);\nl.add("b");\nSystem.out.println(widok);')),
    47: Q('C', 'unmodifiableList(l) czy List.copyOf(l). Czym się różnią?', ['Niczym', 'Drugie można zmieniać', 'Pierwsze pokazuje późniejsze zmiany l', 'Pierwsze jest posortowane'], 'copyOf() robi migawkę: co było w chwili kopiowania, to zostaje.'),
    48: Q('A', 'Raport ma pokazywać stan z chwili utworzenia. Co zapisać w polu?', ['List.copyOf(dane)', 'dane', 'Collections.unmodifiableList(dane)', 'dane.subList(0, 1)'], 'Przy B i C raport zmieniłby się po cichu razem z listą dane.'),
    49: Q('D', 'Jak zabezpieczyć mapę przed zmianami z zewnątrz?', ['Nie da się', 'Collections.unmodifiableList(m)', 'm.lock()', 'Collections.unmodifiableMap(m)'], 'Podobne metody są dla zbiorów i innych kolekcji. Kopię zrobi Map.copyOf(m).'),
    50: Q('C', 'widok.set(0, "X") na liście z unmodifiableList(). Co się stanie?', ['Podmieni w oryginale', 'Podmieni tylko w widoku', 'Wyjątek', 'Nic'], 'Rozmiar by się nie zmienił, ale to też zmiana. Arrays.asList() na set() pozwala, a ten widok nie.'),
    51: Q('A', 'Co wypisze:', ['[C, B, A]', '[B, A, C]', '[A, B, C]', '[C, A, B]'], 'Zamieniają się miejsca 0 i 2, a środek zostaje.', M('', 'List<String> l = new ArrayList<>(List.of("A", "B", "C"));\nCollections.swap(l, 0, 2);\nSystem.out.println(l);')),
    52: Q('A', 'Collections.swap(l, 1, 1). Co się stanie z listą?', ['Nic', 'Element zniknie', 'Wyjątek', 'Element się podwoi'], 'Zamiana z samym sobą. W algorytmach nie musisz więc dodawać warunku i != j.'),
    53: Q('D', 'Co wypisze:', ['[3, 4, 5, 1, 2]', '[5, 4, 3, 2, 1]', '[1, 2, 3, 4, 5]', '[4, 5, 1, 2, 3]'], 'Każdy idzie o dwa miejsca w prawo, a dwa ostatnie wracają na początek. A to wynik dla -2.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4, 5));\nCollections.rotate(l, 2);\nSystem.out.println(l);')),
    54: Q('D', 'Czy klient kupił coś z listy promocji? Którą metodą to sprawdzić?', ['koszyk.equals(promocje)', 'Collections.min(koszyk)', 'Collections.swap(...)', '!Collections.disjoint(koszyk, promocje)'], 'disjoint znaczy „nic wspólnego”, więc potrzebne jest zaprzeczenie.'),
    55: Q('D', 'Jak dodać do listy trzy elementy jedną linią?', ['l.add("a", "b", "c")', 'l.add("a" + "b" + "c")', 'l + "a" + "b" + "c"', 'Collections.addAll(l, "a", "b", "c")'], 'Zwykłe l.addAll() chce kolekcji, więc trzeba by pisać l.addAll(List.of("a", "b", "c")).'),
    56: Q('A', 'Zamieniasz miejscami a i b bez swap(). Czego potrzebujesz?', ['Trzeciej zmiennej', 'Pętli', 'Drugiej listy', 'Sortowania'], 'Po a = b stara wartość a znika. Najpierw trzeba ją gdzieś odłożyć.'),
    57: Q('C', 'rotate(l, 7) na liście pięciu elementów. Jaki będzie skutek?', ['Wyjątek', 'Nic', 'Taki jak rotate(l, 2)', 'Taki jak rotate(l, 5)'], 'Pełne okrążenie to 5 kroków i nic nie zmienia. Zostają 2.'),
    58: Q('B', 'Czy disjoint() porówna listę ze zbiorem?', ['Nie, muszą być tego samego typu', 'Tak, przyjmuje dowolne kolekcje', 'Tylko gdy są równej długości', 'Tylko po posortowaniu'], 'Obie są typu Collection i to wystarczy. Ze zbiorem jest nawet szybciej.'),
    59: Q('B', 'Do posortowanej listy dokładasz liczbę i chcesz zachować porządek. Skąd wziąć miejsce?', ['Z indexOf()', 'Z ujemnego wyniku binarySearch()', 'Z size()', 'Z frequency()'], 'Dla wyniku r miejsce to -r - 1. Potem l.add(miejsce, x) i listy nie trzeba sortować od nowa.'),
    60: Q('C', 'Która grupa metod zmienia podaną listę?', ['min, max, frequency', 'disjoint, binarySearch', 'sort, reverse, shuffle', 'nCopies, emptyList'], 'Rozpoznasz je po tym, że nic nie zwracają. Podaj im kopię, jeśli oryginał ma zostać.'),
    61: Q('A', 'Pięć najdroższych produktów, a oryginalna lista bez zmian. Od czego zacząć?', ['Od kopii listy', 'Od Collections.max()', 'Od sort() na oryginale', 'Od subList(0, 5)'], 'Kopię sortujesz malejąco i bierzesz pierwsze pięć. subList na nieposortowanej da przypadkowe.'),
    62: Q('A', 'Mediana z [9, 1, 5]. Ile wynosi?', ['5', '1', '9', '15'], 'Po posortowaniu [1, 5, 9] w środku stoi 5. Kuszące „środkowy na liście” dałoby 1.'),
    63: Q('B', 'Jak najprościej sprawdzić, czy „kot” i „tok” mają te same litery?', ['Porównać długości', 'Posortować litery obu i porównać', 'Odwrócić jedno słowo', 'Użyć =='], 'Oba dadzą „kot”. Odwracanie zadziała tu przypadkiem, ale dla „lato” i „alto” już nie.'),
    64: Q('B', 'Ile par stoi w złej kolejności w [3, 1, 2]?', ['1', '2', '3', '0'], '3 przed 1 oraz 3 przed 2. Para 1 i 2 stoi dobrze. Taka para to inwersja.'),
    65: Q('D', 'Wyniki: 92, 92, 88. Dwie osoby są pierwsze. Które miejsce ma 88, licząc jak w sporcie?', ['1', '2', '4', '3'], 'Drugiego miejsca nikt nie zajmuje. indexOf(88) + 1 w liście malejącej daje właśnie 3.'),
    66: Q('B', 'Percentyl 90 czasu odpowiedzi to 200 ms. Co to znaczy?', ['Średnia to 200 ms', '90% odpowiedzi trwa najwyżej 200 ms', '90 odpowiedzi trwało 200 ms', 'Najwolniejsza trwa 200 ms'], 'Sortujesz czasy i bierzesz ten na 90% długości listy. Średnia ukryłaby kilka bardzo wolnych.'),
    67: Q('B', 'Plik 100 GB nie mieści się w pamięci. Jak go posortować?', ['Nie da się', 'Po kawałku, a potem scalić', 'Przez Collections.sort()', 'Usunąć połowę'], 'Każdy kawałek wczytujesz, sortujesz i odkładasz na dysk. Scalanie trzyma w pamięci tylko początki kawałków.'),
    68: Q('B', 'Zgłoszenia mają iść: pilne, zwykłe, niskie. Jak to posortować?', ['Alfabetycznie', 'Nadać im numery 0, 1, 2 i sortować po numerze', 'Collections.shuffle()', 'Po długości nazwy'], 'Alfabet dałby: niskie, pilne, zwykłe. Enum ma takie numery gotowe, bo sortuje się w kolejności wypisania stałych.'),
    69: Q('D', 'Potrzebny jest trzeci najmniejszy element krótkiej listy. Co zrobisz?', ['Trzy razy min()', 'Trzy pętle', 'Napiszesz quickselect', 'Posortujesz kopię i weźmiesz get(2)'], 'A oddałoby trzy razy to samo. Szybszy, ale trudniejszy algorytm ma sens przy ogromnych danych.'),
    70: Q('A', 'Lista [1, 2, 3, 4, 5]. Zamieniasz miejsca (1, 2) i (3, 4). Co wyjdzie?', ['[1, 3, 2, 5, 4]', '[2, 1, 4, 3, 5]', '[5, 4, 3, 2, 1]', '[1, 2, 3, 5, 4]'], 'Wartości idą zygzakiem: w górę, w dół, w górę. Pamiętaj, że miejsca liczy się od zera.'),
    71: Q('B', 'Lista urosła z tysiąca do miliona elementów. Ile razy dłużej potrwa sortowanie?', ['Tysiąc razy', 'Około dwóch tysięcy razy', 'Milion razy', 'Tyle samo'], 'O(n log n): tysiąc razy więcej elementów i dwa razy większy logarytm (z 10 na 20). Proste sortowanie bąbelkowe zwolniłoby milion razy.'),
    72: Q('A', 'copy(cel, zrodlo) rzuca wyjątek, bo cel jest za krótki. Co jest teraz w celu?', ['To, co przedtem', 'Pierwsze elementy źródła', 'Same null', 'Nic'], 'Rozmiary sprawdzane są na początku, zanim cokolwiek się zmieni.'),
    73: Q('B', 'Oddajesz unmodifiableList(l), ale nadal dodajesz do l. Co widzi odbiorca?', ['Stan z chwili oddania', 'Twoje zmiany', 'Pustą listę', 'Wyjątek przy każdym get()'], 'On nie może zmieniać, ale ty tak. Gdy chodzi akurat przez nią pętlą, może dostać ConcurrentModificationException.'),
    74: Q('C', 'Sklep nie ma jeszcze żadnych opinii. Jak bezpiecznie podać najlepszą?', ['Collections.max(opinie)', 'opinie.get(0)', 'Najpierw sprawdzić isEmpty()', 'Zwrócić opinie.size()'], 'A i B rzucą wyjątek na pustej liście. To zwykła sytuacja, więc trzeba ją przewidzieć.'),
    75: Q('C', 'Co wypisze:', ['3', 'Wyjątek', '1', 'null'], 'Lista z asList() to okno na tablicę t. Sortowanie nie zmienia rozmiaru, więc wolno, a porządek widać w tablicy.', M('', 'Integer[] t = { 3, 1, 2 };\nCollections.sort(Arrays.asList(t));\nSystem.out.println(t[0]);')),
    76: Q('A', 'Collections.fill(Collections.nCopies(3, 0), 1). Co się stanie?', ['Wyjątek', '[1, 1, 1]', '[0, 0, 0, 1]', '[0, 0, 0]'], 'fill() próbuje podmieniać, a listy z nCopies() zmieniać nie wolno. Od razu napisz nCopies(3, 1).'),
    77: Q('B', 'binarySearch() mówi, że liczby nie ma, a contains() ją znajduje. Co się stało?', ['Błąd w Javie', 'Lista nie jest posortowana', 'Lista jest za długa', 'Liczba się powtarza'], 'Wyjątku nie będzie, tylko zły wynik. Ten sam kłopot jest przy liście posortowanej malejąco bez podania komparatora.'),
    78: Q('D', 'l.sort((a, b) -> a - b) zwykle działa. Kiedy zawiedzie?', ['Dla powtórek', 'Dla zera', 'Dla listy parzystej długości', 'Dla bardzo dużych i ujemnych liczb'], '2 000 000 000 - (-2 000 000 000) nie mieści się w int i wychodzi ujemne. Pisz Integer.compare(a, b).'),
    79: Q('A', 'Uruchamiasz dwa razy program z shuffle(l), bez ziarna. Czy wynik będzie ten sam?', ['Raczej nie', 'Tak, zawsze', 'Tak, na tym samym komputerze', 'Nie skompiluje się'], 'Za każdym razem start jest inny. Przy bardzo krótkiej liście ten sam wynik może się trafić przypadkiem.'),
    80: Q('B', 'Dla 100 000 wyników liczysz rangę przez sorted.indexOf(x). Dlaczego to trwa?', ['Sortowanie jest wolne', 'indexOf() za każdym razem idzie od początku', 'Lista się kopiuje', 'Rangi się powtarzają'], '100 000 razy po kilkadziesiąt tysięcy kroków. Lepiej zapisać rangi w mapie: wynik → miejsce.'),
    81: Q('C', 'Czy Collections.sort() zadziała na LinkedList?', ['Nie', 'Tak, ale bez komparatora', 'Tak', 'Tylko po zamianie na tablicę'], 'Przyjmuje każdą listę, którą wolno zmieniać. Zamianę na tablicę robi sama, w środku.'),
    82: Q('B', 'Dlaczego komparator można zapisać jako lambdę?', ['Bo jest klasą abstrakcyjną', 'Bo ma jedną metodę do napisania', 'Bo jest statyczny', 'Bo zwraca boolean'], 'To compare(a, b). Oddaje liczbę: ujemną, zero lub dodatnią, a nie true i false.'),
    83: Q('D', 'compare(a, b) oddało liczbę ujemną. Co to znaczy?', ['a i b są równe', 'b stoi przed a', 'Błąd porównania', 'a stoi przed b'], 'Zapamiętaj jak odejmowanie: 3 - 5 jest ujemne, bo 3 jest mniejsze i idzie pierwsze.'),
    84: Q('C', 'record Osoba(String imie, int wiek). Jak posortować po wieku?', ['osoby.sort(wiek)', 'Collections.sort(osoby)', 'osoby.sort(Comparator.comparingInt(Osoba::wiek))', 'osoby.sort(Osoba)'], 'Osoba::wiek mówi, którą wartość wziąć. Rekord sam z siebie nie jest Comparable, więc B się nie skompiluje.'),
    85: Q('B', 'Co wypisze:', ['Ala Ola Jan', 'Jan Ala Ola', 'Ola Ala Jan', 'Jan Ola Ala'], 'Najpierw najstarszy Jan. Ala i Ola mają po 20 lat, więc decyduje imię, już rosnąco.', M('record Osoba(String imie, int wiek) { }', 'List<Osoba> l = new ArrayList<>(List.of(\n    new Osoba("Ola", 20), new Osoba("Jan", 40), new Osoba("Ala", 20)));\nl.sort(Comparator.comparingInt(Osoba::wiek).reversed()\n    .thenComparing(Osoba::imie));\nfor (Osoba o : l) System.out.print(o.imie() + " ");')),
    86: Q('B', 'Dlaczego List<Integer> posortujesz bez komparatora?', ['Bo lista jest krótka', 'Bo Integer umie się porównać', 'Bo to typ prosty', 'Bo Java zgaduje'], 'Integer implementuje Comparable. Tak samo String, LocalDate i BigDecimal.'),
    87: Q('C', 'Polskie nazwiska po sort(): „Łukasik” ląduje za „Zając”. Co pomoże?', ['Collections.reverse()', 'toLowerCase()', 'Collator dla języka polskiego', 'Dłuższa lista'], 'String porównuje kody znaków, a Ł ma kod większy niż Z. Collator.getInstance(Locale.of("pl")) zna nasz alfabet.'),
    88: Q('C', 'l.sort(String::compareToIgnoreCase). Co to znaczy?', ['Błąd: zły typ', 'Sortuje malejąco', 'Porównuje napisy bez względu na wielkość liter', 'Zamienia na małe litery'], 'Referencja do metody udaje compare(a, b): pierwszy napis woła metodę, drugi jest argumentem.'),
    89: Q('C', 'Kiedy bardziej opłaca się binarySearch() niż contains()?', ['Zawsze', 'Dla nieposortowanej listy', 'Gdy lista jest posortowana i pytasz często', 'Gdy lista ma 5 elementów'], 'Jedno sortowanie zwróci się przy wielu pytaniach. Jeśli porządek nie jest potrzebny, prostszy będzie HashSet.'),
    90: Q('B', 'Ten sam komparator powtarza się w pięciu miejscach. Co zrobić?', ['Skopiować szósty raz', 'Zapisać go w stałej', 'Usunąć sortowanie', 'Nic, nie da się go zapisać'], 'static final Comparator<Osoba> PO_WIEKU = ... Nazwa od razu mówi, o jaki porządek chodzi.'),
    91: Q('A', 'Lista posortowana, milion elementów, szukasz jednego. Co wybrać?', ['binarySearch()', 'indexOf()', 'frequency()', 'Pętlę for'], 'Około 20 porównań zamiast nawet miliona. Pozostałe idą element po elemencie.'),
    92: Q('C', 'Metoda getProdukty() ma oddać listę, której odbiorca nie popsuje. Co wpisać po return?', ['produkty', 'produkty.clear()', 'List.copyOf(produkty)', 'null'], 'Przy A każdy mógłby zrobić getProdukty().clear() i opróżnić sklep.'),
    93: Q('A', 'Chcesz znaleźć największy element. Dlaczego Collections.max() zamiast pętli?', ['Jest krócej i nie ma się gdzie pomylić', 'Jest tysiąc razy szybsze', 'Działa na pustej liście', 'Sortuje przy okazji'], 'W pętli łatwo zacząć od max = 0, co psuje wynik dla samych liczb ujemnych.'),
    94: Q('B', 'Co łączy unmodifiableList(l) i l.subList(0, 3)?', ['Oba kopiują', 'Oba są oknem na l', 'Oba sortują', 'Oba zakazują zmian'], 'Zmiana w l może być przez nie widoczna. Przez subList można ją też zmieniać.'),
    95: Q('D', 'Metoda sortująca przyjmuje parametr List<T>. Co na tym zyskujesz?', ['Szybkość', 'Mniej pamięci', 'Automatyczną kopię', 'Działa z każdą listą'], 'Tak samo jest z metodami w Collections. Dlatego nie musisz mieć osobnej wersji dla LinkedList.'),
    96: Q('D', 'Która para metod razem da „trzy najlepsze”?', ['min() i swap()', 'fill() i copy()', 'shuffle() i subList()', 'sort() malejąco i subList(0, 3)'], 'C da trzy losowe, co z kolei przyda się w losowaniu nagród.'),
    97: Q('A', 'Dwie osoby mają po 100 punktów. Kogo odda Collections.max() po punktach?', ['Pierwszą z nich na liście', 'Ostatnią z nich', 'Obie w liście', 'Losową'], 'Następna musi być większa, żeby zająć jej miejsce, a jest równa. Wszystkich najlepszych musisz zebrać sam.'),
    98: Q('A', 'Anagram sprawdzisz sortując litery albo licząc je. Kiedy liczenie wygrywa?', ['Przy bardzo długich tekstach', 'Przy krótkich słowach', 'Nigdy', 'Gdy słowa są różne'], 'Liczenie to jedno przejście, sortowanie kosztuje trochę więcej. Dla słów różnicy nie zauważysz.'),
    99: Q('C', 'Ktoś klika nagłówek „cena”, potem „kategoria”. W kategoriach ceny są po kolei. Dlaczego?', ['Przypadek', 'Tabela pamięta dwa kryteria', 'Sortowanie jest stabilne', 'Kategorie zawierają ceny'], 'Drugie sortowanie nie rusza kolejności wierszy z tej samej kategorii, więc zostaje porządek cen.'),
    100: Q('A', 'Co zrobić, zanim napiszesz własną pętlę na liście?', ['Sprawdzić, czy metoda już istnieje', 'Zamienić listę na tablicę', 'Posortować listę', 'Zawsze użyć shuffle()'], 'Szukaj w trzech miejscach: w samej liście, w Collections i w strumieniach.'),
  },
  grafiki: [
    { plik: 'q-widok', pytania: [45, 46, 47, 48, 73, 94], svg: ['warstwy', { title: 'Lista [a], a potem l.add("b")',
      alt: 'Zwykła zmienna i widok unmodifiableList pokazują a i b, a kopie List.copyOf i new ArrayList nadal tylko a.',
      rows: [{ name: 'l', desc: 'oryginał, wolno zmieniać', tag: '[a, b]', tone: 'net' }, { name: 'widok', desc: 'unmodifiableList(l): okno na l', tag: '[a, b]', tone: 'host' }, { name: 'migawka', desc: 'List.copyOf(l): osobna, zamknięta', tag: '[a]', tone: 'ok' }, { name: 'kopia', desc: 'new ArrayList<>(l): osobna, wolno zmieniać', tag: '[a]', tone: 'vio' }], note: 'Widok chroni przed odbiorcą, ale nie przed właścicielem.' }] },
    { plik: 'q-stabilne', pytania: [18, 19, 20, 99], svg: ['przeplyw', { title: 'Najpierw sortowanie po cenie, potem po kategorii',
      alt: 'Po sortowaniu po cenie: ser 3, chleb 4, mleko 5, bułka 6. Po sortowaniu po kategorii: ser 3, mleko 5 w nabiale, chleb 4, bułka 6 w pieczywie.',
      steps: [{ code: 'na początku', lines: ['bułka 6, ser 3', 'mleko 5, chleb 4'], tone: 'brak' }, { code: 'po cenie', lines: ['ser 3, chleb 4', 'mleko 5, bułka 6'], tone: 'net' }, { code: 'po kategorii', lines: ['ser 3, mleko 5', 'chleb 4, bułka 6'], tone: 'ok' }], note: 'W nabiale i w pieczywie ceny zostały po kolei, bo remisy się nie ruszają.' }] },
    { plik: 'q-binary', pytania: [41, 43, 44, 59, 91], svg: ['warstwy', { title: 'binarySearch szuka 25 w [10, 20, 30, 40]',
      alt: 'Metoda porównuje 25 z 20, potem z 30 i kończy bez trafienia. Wynik -3 oznacza, że 25 pasuje na miejsce 2.',
      rows: [{ name: 'środek: 20', desc: '25 jest większe, lewa część odpada', tag: 'zostaje 30, 40', tone: 'net' }, { name: 'środek: 30', desc: '25 jest mniejsze, prawa część odpada', tag: 'nic nie zostaje', tone: 'host' }, { name: 'wynik', desc: 'nie ma 25', tag: '-3', tone: 'no' }, { name: 'miejsce', desc: '-(-3) - 1', tag: '2', tone: 'ok' }], note: 'add(2, 25) da [10, 20, 25, 30, 40], nadal po kolei.' }] },
    { plik: 'q-porzadek', pytania: [13, 21, 22, 23, 51, 53], svg: ['warstwy', { title: 'Co metody robią z listą [3, 1, 2, 5]',
      alt: 'sort daje 1 2 3 5, reverseOrder 5 3 2 1, reverse 5 2 1 3, rotate o jeden 5 3 1 2, a swap 0 i 3 daje 5 1 2 3.',
      rows: [{ name: 'sort(l)', desc: 'według wartości', tag: '[1, 2, 3, 5]', tone: 'ok' }, { name: 'reverseOrder()', desc: 'według wartości, malejąco', tag: '[5, 3, 2, 1]', tone: 'ok' }, { name: 'reverse(l)', desc: 'od tyłu, bez patrzenia na wartości', tag: '[5, 2, 1, 3]', tone: 'host' }, { name: 'rotate(l, 1)', desc: 'ostatni na początek', tag: '[5, 3, 1, 2]', tone: 'net' }, { name: 'swap(l, 0, 3)', desc: 'dwa zamieniają się miejscami', tag: '[5, 1, 2, 3]', tone: 'vio' }], note: 'Każda zmienia podaną listę. Tu każda zaczyna od [3, 1, 2, 5].' }] },
    { plik: 'q-copy', pytania: [34, 35, 36, 72], svg: ['warstwy', { title: 'copy(cel, [a, b]): liczy się rozmiar celu, a nie zapas',
      alt: 'Cel z trzema elementami daje a, b, 3. Cel z dwoma daje a, b. Cel z jednym i pusty cel z zapasem dają wyjątek.',
      rows: [{ name: '[1, 2, 3]', desc: 'nadpisane dwa miejsca, trzecie zostaje', tag: '[a, b, 3]', tone: 'ok' }, { name: '[1, 2]', desc: 'nadpisane oba', tag: '[a, b]', tone: 'ok' }, { name: '[1]', desc: 'za mało miejsc', tag: 'wyjątek', tone: 'no' }, { name: 'new ArrayList(9)', desc: 'zapas na 9, ale elementów 0', tag: 'wyjątek', tone: 'no' }], note: 'Zwykła kopia to po prostu new ArrayList<>(zrodlo).' }] },
    { plik: 'q-compare', pytania: [78, 82, 83, 85], svg: ['warstwy', { title: 'Co oznacza wynik compare(a, b)',
      alt: 'Liczba ujemna znaczy, że a stoi pierwsze, zero to remis, a dodatnia znaczy, że b stoi pierwsze.',
      rows: [{ name: 'ujemny', desc: 'compare(3, 5)', tag: 'najpierw a', tone: 'net' }, { name: 'zero', desc: 'compare(4, 4)', tag: 'remis', tone: 'brak' }, { name: 'dodatni', desc: 'compare(9, 2)', tag: 'najpierw b', tone: 'host' }, { name: 'a - b', desc: '2 mld - (-2 mld) nie mieści się w int', tag: 'zły znak!', tone: 'no' }], note: 'Remis przekazuje sprawę do thenComparing().' }] },
    { plik: 'q-ncopies', pytania: [38], svg: ['pamiec', { title: 'nCopies(3, obiekt): trzy strzałki do jednego obiektu',
      alt: 'Trzy miejsca listy wskazują ten sam StringBuilder.',
      vars: [{ name: 'l.get(0)', to: 0, row: 0 }, { name: 'l.get(1)', to: 0, row: 1 }, { name: 'l.get(2)', to: 0, row: 2 }], objects: [{ name: 'StringBuilder', lines: ['!'], row: 1, tone: 'ok' }], note: 'Trzy osobne obiekty zrobisz w pętli, z new za każdym razem.' }] },
    { plik: 'q-ranga', pytania: [65, 80, 97], svg: ['warstwy', { title: 'Ranga = pierwsze miejsce na liście malejącej + 1',
      alt: 'Dwie osoby z wynikiem 92 mają rangę 1, wynik 88 ma rangę 3, a 85 rangę 4.',
      rows: [{ name: 'miejsce 0', desc: '92', tag: 'ranga 1', tone: 'ok' }, { name: 'miejsce 1', desc: '92, ale indexOf(92) to 0', tag: 'ranga 1', tone: 'ok' }, { name: 'miejsce 2', desc: '88', tag: 'ranga 3', tone: 'net' }, { name: 'miejsce 3', desc: '85', tag: 'ranga 4', tone: 'net' }], note: 'Rangi 2 nie ma, bo pierwsze miejsce zajęły dwie osoby.' }] },
  ],
};
