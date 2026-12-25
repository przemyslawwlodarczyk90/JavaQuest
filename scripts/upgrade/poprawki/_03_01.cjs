// 03/01 ArrayList
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const IMP = 'import java.util.ArrayList;\nimport java.util.List;\n\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Tablica ma stały rozmiar, a w programie liczba elementów zwykle się zmienia: dochodzą użytkownicy, produkty w koszyku, wiersze wyników. Ta lekcja pokazuje `ArrayList`, czyli listę, która daje szybki dostęp po numerze jak tablica, a do tego sama rośnie.' },
    { naglowek: 'Czym jest ArrayList — i czym NIE jest', tekst: '`ArrayList<T>` to lista, która w środku trzyma zwykłą tablicę. Gdy brakuje w niej miejsca, lista robi większą i przepisuje do niej elementy.\n\nNie jest odmianą tablicy: to osobny obiekt z metodami `add`, `remove`, `contains` i nie działają na niej nawiasy `[]`. `List` to interfejs, czyli spis tego, co lista umie. `ArrayList` to jedna z klas, które ten interfejs realizują, obok np. `LinkedList`.\n\nLista przechowuje obiekty, więc dla liczb piszesz `List<Integer>`, a nie `List<int>`.' },
    { naglowek: 'ArrayList jako pociąg, który sam dokłada wagony', tekst: 'Tablica jest jak pociąg z ustaloną liczbą wagonów: zabraknie miejsc i nic nie zrobisz.\n\n`ArrayList` to pociąg z obsługą, która pilnuje miejsc. Gdy robi się ciasno, podstawia dłuższy skład i przesadza wszystkich pasażerów. Zdarza się to rzadko, bo nowy skład jest dłuższy o połowę. Pasażer z miejsca numer 5 nadal siedzi na miejscu numer 5.', grafika: { plik: 'rosniecie', svg: ['warstwy', {
      title: 'Rozmiar i pojemność to dwie różne liczby',
      alt: 'Pusta lista po pierwszym add ma rozmiar 1 i tablicę na 10 miejsc. Przy jedenastym elemencie powstaje tablica na 15 miejsc, a stare elementy są przepisywane.',
      rows: [{ name: '1 element', desc: 'tablica w środku ma 10 miejsc', tag: '9 wolnych', tone: 'net' }, { name: '10 elementów', desc: 'tablica w środku ma 10 miejsc', tag: 'pełna', tone: 'host' }, { name: '11. element', desc: 'nowa tablica na 15 miejsc i przepisanie 10', tag: '4 wolne', tone: 'no' }, { name: '12. element', desc: 'wchodzi na gotowe miejsce', tag: '3 wolne', tone: 'ok' }],
      note: 'size() podaje liczbę elementów. O wolnych miejscach lista nie mówi.' }] } },
    { naglowek: 'List to interfejs, ArrayList to jedna z jego implementacji', tekst: 'Zmiennej daj typ `List`, a konkretną klasę wybierz tylko przy `new`. Reszta kodu nie musi wiedzieć, jaka to lista:', kod: `List<String>  (interfejs: add, get, remove, size...)
     |
     +-- ArrayList<String>   (w środku tablica; domyślny wybór)
     +-- LinkedList<String>  (w środku węzły ze strzałkami; lekcja 04)

List<String> lista = new ArrayList<>(); // typ zmiennej to interfejs, obiekt to konkretna klasa` },
    { naglowek: 'Tworzenie listy i podstawowe operacje', tekst: 'Utwórz listę, dodaj dwa elementy, odczytaj jeden po numerze. Numery (indeksy) zaczynają się od zera.', kod: `List<String> owoce = new ArrayList<>();
owoce.add("Jabłko");
owoce.add("Banan");

System.out.println(owoce.get(0));  // Jabłko
System.out.println(owoce.size());  // 2
System.out.println(owoce);         // [Jabłko, Banan]` },
    { naglowek: 'Praktyczny przypadek: koszyk zakupów', tekst: 'Lista jest prywatna, a z zewnątrz dostępne są tylko metody koszyka. Dzięki temu nikt nie wyczyści go przypadkiem.' },
    { naglowek: 'Co dzieje się przy add(index, element)', tekst: '1. `add(index, element)` wstawia element na podane miejsce, a nie na koniec.\n2. Java sprawdza, czy indeks mieści się od 0 do `size()` włącznie. Jeśli nie, rzuca `IndexOutOfBoundsException`.\n3. Element stojący na tym miejscu i wszystkie za nim przesuwają się o jedno miejsce w prawo.\n4. Nowy element trafia na zwolnione miejsce.\n5. `size()` rośnie o 1.\n\nIm bliżej początku wstawiasz, tym więcej elementów trzeba przesunąć. Dlatego mówi się, że wstawianie w środku kosztuje O(n), czyli rośnie z długością listy, a dodawanie na końcu zwykle O(1), czyli tyle samo dla każdej listy.', grafika: { plik: 'przesuwanie', svg: ['warstwy', {
      title: 'add(1, "X") na liście [A, B, C]',
      alt: 'A zostaje na miejscu 0, X trafia na miejsce 1, a B i C przesuwają się na miejsca 2 i 3.',
      rows: [{ name: 'indeks 0', desc: 'przedtem A, potem A', tag: 'bez zmian', tone: 'brak' }, { name: 'indeks 1', desc: 'przedtem B, potem X', tag: 'nowy', tone: 'ok' }, { name: 'indeks 2', desc: 'przedtem C, potem B', tag: 'przesunięty', tone: 'host' }, { name: 'indeks 3', desc: 'przedtem nic, potem C', tag: 'przesunięty', tone: 'host' }],
      note: 'remove(1) robi to samo w drugą stronę: wszystko za usuniętym idzie w lewo.' }] } },
    { naglowek: 'subList() zwraca WIDOK, nie kopię', tekst: '`subList(from, to)` pokazuje fragment listy od `from` do `to`, bez elementu `to`. To tylko widok, jak okno na tę samą listę: `sub.clear()` usunie te elementy z oryginału.\n\nPotrzebujesz osobnej kopii? Napisz `new ArrayList<>(lista.subList(from, to))`. Po dodaniu lub usunięciu czegoś w oryginale stary widok przestaje działać i rzuca `ConcurrentModificationException`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '`ArrayList` to domyślny wybór dla większości list: wyniki z bazy danych, produkty, dane z pliku lub API. Metody przyjmują i zwracają zwykle `List<T>`, bo wtedy mogą dostać dowolną listę, także niezmienną z `List.of()`.' },
    { naglowek: 'Pułapka: remove(int) kontra remove(Object) na ArrayList<Integer>', tekst: 'Metoda `remove` ma dwie wersje: `remove(int index)` usuwa element z podanego miejsca, a `remove(Object o)` pierwsze wystąpienie podanej wartości. Przy `List<Integer>` łatwo się pomylić: `remove(5)` usuwa element z miejsca 5, a nie liczbę 5.' },
    { naglowek: 'remove(5) na ArrayList<Integer> — usuwa nie to, co zamierzone', tekst: 'Ktoś chce usunąć liczbę 20, ale `20` to `int`, więc Java wybiera wersję z indeksem. Tu przynajmniej poleci wyjątek. Przy `remove(2)` po cichu zniknąłby zły element.', kod: `List<Integer> liczby = new ArrayList<>(List.of(10, 20, 30, 40, 50));
liczby.remove(20); // IndexOutOfBoundsException: nie ma miejsca numer 20
liczby.remove(2);  // usuwa 30, bo stoi na miejscu 2` },
    { naglowek: 'Naprawa: jawne opakowanie w Integer wymusza wersję Object', tekst: '`Integer.valueOf(20)` to już obiekt, więc Java wybiera `remove(Object)` i szuka wartości. Ta wersja zwraca `true` lub `false`, zależnie od tego, czy coś usunęła.', kod: `List<Integer> liczby = new ArrayList<>(List.of(10, 20, 30, 40, 50));
liczby.remove(Integer.valueOf(20)); // usuwa liczbę 20
liczby.remove((Integer) 5);         // nie ma takiej liczby: false, lista bez zmian
System.out.println(liczby); // [10, 30, 40, 50]` },
    { naglowek: 'Kiedy ArrayList, a kiedy inna struktura', tekst: '- `ArrayList`: prawie zawsze. Szybki odczyt po numerze i dodawanie na końcu.\n- `ArrayDeque`: gdy dokładasz i zabierasz głównie z początku, np. kolejka zadań.\n- `LinkedList`: rzadko. Wstawienie w środku nie wymaga przesuwania, ale najpierw trzeba dojść do tego miejsca węzeł po węźle, więc w praktyce i tak zwykle przegrywa z `ArrayList`.\n- `HashSet`: gdy najczęściej pytasz „czy to już jest?”.\n- Tablica: gdy rozmiar jest stały, a liczy się pamięć, np. miliony liczb `int`.\n- `List.of(...)`: gdy lista ma się już nie zmieniać.' },
    { naglowek: 'Katalog metod: List / ArrayList', tekst: 'Dodawanie:\n- `add(e)`: na koniec,\n- `add(i, e)`: na miejsce i, reszta przesuwa się w prawo,\n- `addAll(kolekcja)`: wszystkie elementy na koniec.\n\nOdczyt:\n- `get(i)`: element z miejsca i,\n- `getFirst()`, `getLast()`: pierwszy i ostatni (Java 21),\n- `indexOf(e)`, `lastIndexOf(e)`: pierwsze i ostatnie miejsce wartości albo -1,\n- `contains(e)`, `containsAll(kolekcja)`: czy jest, czy są wszystkie,\n- `size()`, `isEmpty()`.\n\nZmiana:\n- `set(i, e)`: podmienia element i zwraca stary,\n- `sort(comparator)`: sortuje tę samą listę,\n- `replaceAll(funkcja)`: każdy element zamienia na wynik funkcji.\n\nUsuwanie:\n- `remove(i)`: z miejsca i, zwraca usunięty element,\n- `remove(obiekt)`: pierwsze wystąpienie wartości, zwraca true lub false,\n- `removeIf(warunek)`: wszystkie, które spełniają warunek,\n- `removeAll(kolekcja)`: wszystkie, które są w podanej kolekcji,\n- `retainAll(kolekcja)`: zostawia tylko te, które są w podanej kolekcji,\n- `clear()`: wszystko.\n\nWidoki i zamiana na coś innego:\n- `subList(od, do)`: widok fragmentu,\n- `toArray(new String[0])`: nowa tablica,\n- `stream()`, `iterator()`, `forEach(akcja)`: następne lekcje.\n\nListy, których nie da się powiększyć: `List.of(...)` nie pozwala na żadną zmianę, a `Arrays.asList(...)` pozwala tylko na `set`. Reszta rzuca `UnsupportedOperationException`.' },
    { naglowek: 'Podsumowanie', tekst: '`ArrayList` to lista z tablicą w środku, która sama rośnie. Odczyt i podmiana po numerze są natychmiastowe, dodawanie na końcu zwykle też, a wstawianie i usuwanie w środku wymaga przesuwania. `subList()` to widok, a nie kopia. Przy liczbach `remove(5)` usuwa miejsce 5, a `remove(Integer.valueOf(5))` liczbę 5. Zmiennej dawaj typ `List`.' },
  ],
  zamiany: [],
  zadania: {
    1: { solution: `import java.util.ArrayList;

public static void main(String[] args) {
    ArrayList<String> names = new ArrayList<>();
    names.add("Anna");
    names.add("Bartek");
    names.add("Celina");
    names.add("Damian");
    names.add(1, "Zofia"); // Bartek i reszta przesuwają się w prawo
    System.out.println(names); // [Anna, Zofia, Bartek, Celina, Damian]
}` },
    2: { solution: IMP + `public static void main(String[] args) {
    List<Integer> numbers = new ArrayList<>(List.of(10, 20, 30, 40, 50));
    System.out.println("Pierwszy: " + numbers.get(0));
    System.out.println("Ostatni: " + numbers.get(numbers.size() - 1)); // od Javy 21 także getLast()
    System.out.println("Na miejscu 2: " + numbers.get(2));
    System.out.println("Gdzie jest 30: " + numbers.indexOf(30));       // 2
    System.out.println("Czy jest 25: " + numbers.contains(25));        // false
}` },
    3: { solution: IMP + `public static void main(String[] args) {
    List<String> langs = new ArrayList<>(List.of("java", "python", "c++"));
    String old = langs.set(1, "kotlin");
    System.out.println("Stary: " + old);          // python
    System.out.println("Nowa lista: " + langs);   // [java, kotlin, c++]
}` },
    4: { hint: 'remove(0) usuwa z miejsca 0, a remove(Integer.valueOf(6)) usuwa liczbę 6.', solution: IMP + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 10; i++) list.add(i);
    list.remove(0);                   // z miejsca 0, czyli liczbę 1
    list.remove(Integer.valueOf(6));  // liczbę 6
    list.removeIf(n -> n % 2 == 0);
    System.out.println(list);         // [3, 5, 7, 9]
}` },
    5: { solution: IMP + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    System.out.println("Pusta na start: " + list.isEmpty());                              // true
    for (int i = 1; i <= 5; i++) list.add(i);
    System.out.println("Rozmiar: " + list.size() + ", pusta: " + list.isEmpty());         // 5, false
    list.clear();
    System.out.println("Po clear: rozmiar " + list.size() + ", pusta: " + list.isEmpty()); // 0, true
}` },
    6: { solution: IMP + `public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 10; i++) list.add(i);
    List<Integer> sub = list.subList(2, 7);
    System.out.println("Podlista: " + sub);           // [3, 4, 5, 6, 7]
    sub.clear();
    System.out.println("Oryginał: " + list);          // [1, 2, 8, 9, 10]
}` },
    7: { hint: 'addAll(b) dodaje na koniec wszystkie elementy b, a containsAll(b) sprawdza, czy są wszystkie.', solution: IMP + `public static void main(String[] args) {
    List<String> a = new ArrayList<>(List.of("a", "b", "c"));
    List<String> b = List.of("d", "e", "f");
    a.addAll(b);
    System.out.println("A: " + a);                                   // [a, b, c, d, e, f]
    System.out.println("A zawiera całe B: " + a.containsAll(b));     // true
    System.out.println("B zawiera całe A: " + b.containsAll(a));     // false
}` },
    8: { solution: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public static void main(String[] args) {
    List<String> list = new ArrayList<>(List.of("raz", "dwa", "trzy"));
    String[] arr = list.toArray(new String[0]);
    System.out.println(Arrays.toString(arr));
    arr[0] = "ZMIENIONE";
    System.out.println("Tablica: " + Arrays.toString(arr));
    System.out.println("Lista: " + list); // bez zmian, bo tablica jest osobna
}` },
    9: { solution: IMP + `public static void main(String[] args) {
    List<String> list = new ArrayList<>(List.of("a", "b", "c", "b", "a", "b"));
    System.out.println("indexOf(b): " + list.indexOf("b"));         // 1: pierwsze b
    System.out.println("lastIndexOf(b): " + list.lastIndexOf("b")); // 5: ostatnie b
    System.out.println("indexOf(z): " + list.indexOf("z"));         // -1: nie ma
}` },
    10: { hint: 'new ArrayList<>(inna) robi nową listę z tymi samymi elementami. Dodawanie i podmiana w kopii nie ruszają oryginału.', solution: IMP + `public static void main(String[] args) {
    List<Integer> original = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    List<Integer> copy = new ArrayList<>(original);
    copy.add(6);
    copy.set(0, 100);
    System.out.println("Oryginał: " + original); // [1, 2, 3, 4, 5]
    System.out.println("Kopia: " + copy);        // [100, 2, 3, 4, 5, 6]
}` },
    11: { hint: 'Trzymaj listę w prywatnym polu klasy ShoppingCart, a metody niech wołają add, remove, size i clear.', solution: IMP + `class ShoppingCart {
    private final List<String> items = new ArrayList<>();
    void addItem(String item) { items.add(item); }
    boolean removeItem(String item) { return items.remove(item); } // false, gdy nie było
    int getTotal() { return items.size(); }
    void displayCart() { System.out.println("Koszyk: " + items); }
    void clearCart() { items.clear(); }
}

public static void main(String[] args) {
    ShoppingCart cart = new ShoppingCart();
    cart.addItem("Chleb");
    cart.addItem("Mleko");
    cart.addItem("Jajka");
    cart.displayCart();
    System.out.println("Usunięto mleko: " + cart.removeItem("Mleko")); // true
    System.out.println("Usunięto masło: " + cart.removeItem("Masło")); // false
    System.out.println("Pozycji: " + cart.getTotal());                 // 2
    cart.clearCart();
    cart.displayCart(); // Koszyk: []
}` },
    12: { solution: IMP + `static void addUnique(List<Integer> list, int value) {
    if (!list.contains(value)) list.add(value);
}

public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int v : new int[]{ 1, 2, 3, 2, 4, 3, 5 }) addUnique(list, v);
    System.out.println(list); // [1, 2, 3, 4, 5]
    // contains() przegląda całą listę. Przy dużych danych użyj LinkedHashSet.
}` },
    13: { hint: 'binarySearch działa tylko na posortowanej liście, więc szukaj między jednym sortowaniem a drugim.', solution: `import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(64, 34, 25, 12, 22, 11, 90));
    Collections.sort(list);
    System.out.println("Rosnąco: " + list);                                    // [11, 12, 22, 25, 34, 64, 90]
    System.out.println("Miejsce 25: " + Collections.binarySearch(list, 25));   // 3
    list.sort(Comparator.reverseOrder());
    System.out.println("Malejąco: " + list);
}` },
    14: { prompt: 'Lista: {1, 2, 3, 4, 5}. Wykonaj obrót o 2 w prawo (Collections.rotate). Wypisz wynik (powinno być {4, 5, 1, 2, 3}). Wykonaj na tej samej liście obrót o -1 i wypisz.', solution: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public static void main(String[] args) {
    List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    Collections.rotate(list, 2);
    System.out.println("Po rotate(2): " + list);   // [4, 5, 1, 2, 3]
    Collections.rotate(list, -1);
    System.out.println("Po rotate(-1): " + list);  // [5, 1, 2, 3, 4]
}` },
    15: { hint: 'disjoint znaczy „rozłączne”: true, gdy nie ma ani jednego wspólnego elementu.', solution: `import java.util.Collections;
import java.util.List;

public static void main(String[] args) {
    List<Integer> a = List.of(1, 2, 3), b = List.of(4, 5, 6), c = List.of(3, 4, 5);
    System.out.println("A i B rozłączne: " + Collections.disjoint(a, b)); // true
    System.out.println("A i C rozłączne: " + Collections.disjoint(a, c)); // false, wspólna jest trójka
}` },
    16: { solution: IMP + `public static void main(String[] args) {
    List<Integer> a = List.of(1, 2, 3, 4, 5, 6);
    List<Integer> b = List.of(2, 4, 6);

    List<Integer> withoutB = new ArrayList<>(a);
    withoutB.removeAll(b);
    System.out.println("Bez B: " + withoutB); // [1, 3, 5]

    List<Integer> onlyB = new ArrayList<>(a);
    onlyB.retainAll(b);
    System.out.println("Tylko B: " + onlyB);  // [2, 4, 6]
}` },
    17: { hint: 'replaceAll zmienia tę samą listę: każdy element zastępuje wynikiem podanej funkcji.', solution: IMP + `public static void main(String[] args) {
    List<String> list = new ArrayList<>(List.of("hello", "world", "java"));
    list.replaceAll(String::toUpperCase);
    System.out.println("Wielkie litery: " + list); // [HELLO, WORLD, JAVA]
    list.replaceAll(s -> new StringBuilder(s).reverse().toString());
    System.out.println("Odwrócone: " + list);      // [OLLEH, DLROW, AVAJ]
}` },
    18: { solution: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public static void main(String[] args) {
    List<Integer> original = new ArrayList<>(List.of(5, 2, 8, 1, 9, 3, 7, 4, 6, 10));
    List<Integer> copy = new ArrayList<>(original);
    copy.sort(Comparator.reverseOrder());
    List<Integer> top3 = new ArrayList<>(copy.subList(0, 3)); // kopia, żeby nie trzymać całej listy
    System.out.println("Top 3: " + top3);                     // [10, 9, 8]
    System.out.println("Oryginał bez zmian: " + original);
}` },
    19: { hint: 'Pętla po liście list, a w środku addAll dla każdej z nich.', solution: IMP + `public static void main(String[] args) {
    List<List<Integer>> nested = List.of(List.of(1, 2, 3), List.of(4, 5), List.of(6, 7, 8, 9));

    List<Integer> flat = new ArrayList<>();
    for (List<Integer> inner : nested) flat.addAll(inner); // addAll zastępuje drugą pętlę
    System.out.println(flat); // [1, 2, 3, 4, 5, 6, 7, 8, 9]
}` },
    20: { hint: 'Strona N zaczyna się od indeksu (N - 1) * pageSize. Pamiętaj o ostatniej, niepełnej stronie i o stronie, której nie ma.', solution: IMP + `static <T> List<T> getPage(List<T> list, int pageNumber, int pageSize) {
    if (pageNumber < 1 || pageSize < 1) throw new IllegalArgumentException("Numer i rozmiar strony od 1");
    int from = Math.min((pageNumber - 1) * pageSize, list.size());
    int to = Math.min(from + pageSize, list.size());
    return new ArrayList<>(list.subList(from, to));
}

public static void main(String[] args) {
    List<Integer> list = new ArrayList<>();
    for (int i = 1; i <= 20; i++) list.add(i);
    for (int page = 1; page <= 3; page++) System.out.println("Strona " + page + ": " + getPage(list, page, 5));
    System.out.println("Strona 3 po 8: " + getPage(list, 3, 8)); // [17, 18, 19, 20]
    System.out.println("Strona 9: " + getPage(list, 9, 5));      // []
}` },
    21: { hint: 'set() najpierw szuka wpisu dla tego miejsca i go podmienia, a dopiero gdy go nie ma, dodaje nowy. get() bez wpisu zwraca 0.', solution: IMP + `class SparseMatrix { // zapisujemy tylko liczby różne od zera
    private final int columns;
    private final List<int[]> entries = new ArrayList<>(); // {wiersz, kolumna, wartość}
    SparseMatrix(int columns) { this.columns = columns; }

    void set(int r, int c, int v) {
        entries.removeIf(e -> e[0] == r && e[1] == c); // stary wpis, jeśli był
        if (v != 0) entries.add(new int[]{ r, c, v });
    }
    int get(int r, int c) {
        for (int[] e : entries) if (e[0] == r && e[1] == c) return e[2];
        return 0;
    }
    List<Integer> getRow(int r) {
        List<Integer> row = new ArrayList<>();
        for (int c = 0; c < columns; c++) row.add(get(r, c));
        return row;
    }
}

public static void main(String[] args) {
    SparseMatrix m = new SparseMatrix(5);
    m.set(0, 0, 5);
    m.set(1, 2, 8);
    m.set(2, 4, 3);
    m.set(3, 1, 9);
    m.set(4, 4, 7);
    m.set(1, 2, 6); // podmiana
    System.out.println(m.get(1, 2) + " " + m.get(0, 1)); // 6 0
    for (int r = 0; r < 5; r++) System.out.println(m.getRow(r));
}` },
    22: { hint: 'Dwa indeksy, po jednym na listę. Za każdym razem bierz mniejszy z dwóch elementów, a na końcu dopisz resztę.', solution: IMP + `static List<Integer> merge(List<Integer> a, List<Integer> b) {
    List<Integer> result = new ArrayList<>(a.size() + b.size()); // od razu z miejscem na wszystko
    int i = 0, j = 0;
    while (i < a.size() && j < b.size()) {
        if (a.get(i) <= b.get(j)) result.add(a.get(i++));
        else result.add(b.get(j++));
    }
    while (i < a.size()) result.add(a.get(i++));
    while (j < b.size()) result.add(b.get(j++));
    return result;
}

public static void main(String[] args) {
    System.out.println(merge(List.of(1, 3, 5, 7), List.of(2, 4, 6, 8))); // [1, 2, 3, 4, 5, 6, 7, 8]
    System.out.println(merge(List.of(1, 2), List.of(0, 9, 10)));         // [0, 1, 2, 9, 10]
}` },
    23: { prompt: 'Stwórz macierz NxN jako List<List<Integer>>. Wypełnij ją liczbami 1..N², wiersz po wierszu. Wypisz jako tabelkę. Napisz transpose() → nowa macierz, w której wiersze stały się kolumnami.', solution: IMP + `static List<List<Integer>> create(int n) {
    List<List<Integer>> matrix = new ArrayList<>();
    int next = 1;
    for (int i = 0; i < n; i++) {
        List<Integer> row = new ArrayList<>();
        for (int j = 0; j < n; j++) row.add(next++);
        matrix.add(row);
    }
    return matrix;
}
static List<List<Integer>> transpose(List<List<Integer>> matrix) {
    List<List<Integer>> result = new ArrayList<>();
    for (int j = 0; j < matrix.get(0).size(); j++) {
        List<Integer> row = new ArrayList<>();
        for (List<Integer> old : matrix) row.add(old.get(j)); // j-ta kolumna staje się wierszem
        result.add(row);
    }
    return result;
}
static void print(List<List<Integer>> matrix) {
    for (List<Integer> row : matrix) {
        for (int v : row) System.out.printf("%4d", v);
        System.out.println();
    }
}

public static void main(String[] args) {
    List<List<Integer>> m = create(3);
    print(m);
    System.out.println("Po transpozycji:");
    print(transpose(m)); // pierwszy wiersz: 1 4 7
}` },
    24: { prompt: 'Napisz kompresję RLE z użyciem listy. Wejście: "aaabbccdddd" → lista par [{a,3},{b,2},{c,2},{d,4}]. Napisz encode(String) → List<Run> i decode(List<Run>) → String, gdzie Run to rekord (char znak, int ile). Przetestuj oba.', hint: 'Jeśli znak jest taki sam jak w ostatnim wpisie, zwiększ jego licznik (set na ostatnim miejscu). Jeśli inny, dodaj nowy wpis.', solution: IMP + `record Run(char symbol, int count) { }

static List<Run> encode(String input) {
    List<Run> runs = new ArrayList<>();
    for (char c : input.toCharArray()) {
        int last = runs.size() - 1;
        if (last >= 0 && runs.get(last).symbol() == c) runs.set(last, new Run(c, runs.get(last).count() + 1));
        else runs.add(new Run(c, 1));
    }
    return runs;
}
static String decode(List<Run> runs) {
    StringBuilder sb = new StringBuilder();
    for (Run r : runs) sb.append(String.valueOf(r.symbol()).repeat(r.count()));
    return sb.toString();
}

public static void main(String[] args) {
    List<Run> encoded = encode("aaabbccdddd");
    for (Run r : encoded) System.out.print("{" + r.symbol() + "," + r.count() + "} ");
    System.out.println();
    System.out.println(decode(encoded));                       // aaabbccdddd
    System.out.println(decode(encode("")).isEmpty());          // true
}` },
    25: { prompt: 'Dana lista słów. Policz, ile razy występuje każde, bez HashMap (tylko listy). Wypisz słowa od najczęstszych do najrzadszych. Wskazówka: trzymaj słowa w jednej liście, a liczniki w drugiej, na tych samych miejscach.', hint: 'indexOf(słowo) w liście słów poda miejsce licznika albo -1, jeśli słowa jeszcze nie było.', solution: IMP + `record WordCount(String word, int count) { }

public static void main(String[] args) {
    List<String> words = List.of("java", "python", "java", "c++", "java", "python");
    List<String> unique = new ArrayList<>();
    List<Integer> counts = new ArrayList<>();

    for (String w : words) {
        int i = unique.indexOf(w);
        if (i == -1) { unique.add(w); counts.add(1); }
        else counts.set(i, counts.get(i) + 1);
    }

    List<WordCount> result = new ArrayList<>();
    for (int i = 0; i < unique.size(); i++) result.add(new WordCount(unique.get(i), counts.get(i)));
    result.sort((a, b) -> Integer.compare(b.count(), a.count()));
    for (WordCount wc : result) System.out.println(wc.word() + ": " + wc.count()); // java 3, python 2, c++ 1
}` },
    26: { hint: 'emit() przechodzi po kopii listy. Dzięki temu słuchacz może się wypisać w trakcie powiadamiania i nie wywoła ConcurrentModificationException.', solution: IMP + `interface EventListener { void onEvent(String event); }

class EventBus {
    private final List<EventListener> listeners = new ArrayList<>();
    void addEventListener(EventListener l) { listeners.add(l); }
    void removeEventListener(EventListener l) { listeners.remove(l); }
    void emit(String event) { for (EventListener l : new ArrayList<>(listeners)) l.onEvent(event); }
}

public static void main(String[] args) {
    EventBus bus = new EventBus();
    EventListener l1 = e -> System.out.println("Pierwszy: " + e);
    EventListener l2 = e -> System.out.println("Drugi: " + e);
    EventListener l3 = e -> System.out.println("Trzeci: " + e);
    bus.addEventListener(l1);
    bus.addEventListener(l2);
    bus.addEventListener(l3);
    bus.emit("start");
    bus.removeEventListener(l2);
    bus.emit("stop"); // już bez drugiego
}` },
    27: { hint: 'Trzymaj wszystkie wersje na liście i osobno numer bieżącej. save() po cofnięciu odcina wersje „z przyszłości”.', solution: IMP + `class VersionHistory<T> {
    private final List<T> history = new ArrayList<>();
    private int current = -1;

    void save(T value) {
        history.subList(current + 1, history.size()).clear(); // wersje po bieżącej przepadają
        history.add(value);
        current++;
    }
    T undo() { if (current > 0) current--; return get(); }
    T redo() { if (current < history.size() - 1) current++; return get(); }
    private T get() {
        if (current < 0) throw new IllegalStateException("Nic nie zapisano");
        return history.get(current);
    }
    List<T> getHistory() { return List.copyOf(history); }
}

public static void main(String[] args) {
    VersionHistory<String> doc = new VersionHistory<>();
    doc.save("wersja 1");
    doc.save("wersja 2");
    doc.save("wersja 3");
    System.out.println("Undo: " + doc.undo()); // wersja 2
    System.out.println("Undo: " + doc.undo()); // wersja 1
    System.out.println("Redo: " + doc.redo()); // wersja 2
    doc.save("wersja 2b");                     // wersja 3 znika
    System.out.println(doc.getHistory());      // [wersja 1, wersja 2, wersja 2b]
}` },
    28: { prompt: 'Zaimplementuj MultiMap<K,V>: jeden klucz → wiele wartości. W środku użyj listy par. Metody: put(k,v), getAll(k) → List<V>, remove(k), size(). Przetestuj: jeden klucz z 3 wartościami.', hint: 'Zrób rekord Entry<K, V> i trzymaj List<Entry<K, V>>. Rzutowanie z Object nie będzie potrzebne.', solution: IMP + `record Entry<K, V>(K key, V value) { }

class MultiMap<K, V> {
    private final List<Entry<K, V>> entries = new ArrayList<>();

    void put(K key, V value) { entries.add(new Entry<>(key, value)); }
    List<V> getAll(K key) {
        List<V> result = new ArrayList<>();
        for (Entry<K, V> e : entries) if (e.key().equals(key)) result.add(e.value());
        return result;
    }
    void remove(K key) { entries.removeIf(e -> e.key().equals(key)); }
    int size() { return entries.size(); }
}

public static void main(String[] args) {
    MultiMap<String, String> map = new MultiMap<>();
    map.put("owoce", "jabłko");
    map.put("owoce", "banan");
    map.put("owoce", "gruszka");
    map.put("warzywa", "marchew");
    System.out.println(map.getAll("owoce") + ", par: " + map.size()); // [jabłko, banan, gruszka], par: 4
    map.remove("owoce");
    System.out.println(map.getAll("owoce") + ", par: " + map.size()); // [], par: 1
}` },
    29: { solution: IMP + `static List<int[]> pairs(List<Integer> list, int target) {
    List<int[]> result = new ArrayList<>();
    for (int i = 0; i < list.size(); i++)
        for (int j = i + 1; j < list.size(); j++) // od i + 1, żeby nie brać pary dwa razy
            if (list.get(i) + list.get(j) == target) result.add(new int[]{ i, j });
    return result;
}

public static void main(String[] args) {
    List<Integer> list = List.of(2, 7, 11, 15, 1, 8);
    for (int[] p : pairs(list, 9)) System.out.println("(" + p[0] + "," + p[1] + ")"); // (0,1) i (4,5)
}` },
    30: { hint: 'Gdy bufor jest pełny, przed dodaniem usuń element z miejsca 0, bo jest najstarszy.', solution: IMP + `class CircularBuffer<T> {
    private final List<T> buffer = new ArrayList<>();
    private final int capacity;
    CircularBuffer(int capacity) {
        if (capacity < 1) throw new IllegalArgumentException("Pojemność od 1");
        this.capacity = capacity;
    }

    void add(T item) {
        if (isFull()) buffer.remove(0); // przesuwa resztę; dla dużego bufora lepszy ArrayDeque
        buffer.add(item);
    }
    int size() { return buffer.size(); }
    boolean isFull() { return buffer.size() == capacity; }
    T get(int index) { return buffer.get(index); }
    List<T> toList() { return new ArrayList<>(buffer); }
}

public static void main(String[] args) {
    CircularBuffer<Integer> cb = new CircularBuffer<>(3);
    for (int i = 1; i <= 5; i++) {
        cb.add(i);
        System.out.println(cb.toList() + ", pełny: " + cb.isFull());
    }
    System.out.println("Najstarszy: " + cb.get(0)); // 3
}` },
  },
  quiz: {
    1: Q('D', 'Co jest w środku ArrayList?', ['Drzewo', 'Węzły ze strzałkami', 'Plik', 'Zwykła tablica'], 'Stąd nazwa: lista na tablicy. Węzły ze strzałkami ma LinkedList.'),
    2: Q('B', 'Z którego pakietu importujesz ArrayList?', ['java.lang', 'java.util', 'java.list', 'java.io'], 'Z java.lang (np. String) import jest zbędny, a z java.util już potrzebny. Bez niego: cannot find symbol.'),
    3: Q('C', 'Co ArrayList umie, a tablica nie?', ['Trzymać napisy', 'Zaczynać od indeksu 0', 'Rosnąć', 'Trzymać int bez opakowania'], 'D jest odwrotnie: to tablica trzyma goły int. Lista każdą liczbę pakuje w obiekt Integer.'),
    4: Q('B', 'Kiedy wystarczy zwykła tablica?', ['Gdy elementów przybywa', 'Gdy liczba elementów jest stała', 'Gdy trzeba usuwać', 'Nigdy'], 'Dwanaście miesięcy zmieści się w tablicy. Koszyk w sklepie już lepiej trzymać na liście.'),
    5: Q('D', 'Co wypisze:', ['10', 'null', 'Błąd kompilacji', '0'], 'Dziesiątka to miejsca zarezerwowane na zapas, a nie elementy. Lista nadal jest pusta i może urosnąć ponad 10.', M('', 'List<String> lista = new ArrayList<>(10);\nSystem.out.println(lista.size());')),
    6: Q('B', 'Gdzie trafia element po lista.add("X")?', ['Na początek', 'Na koniec', 'Na losowe miejsce', 'Według alfabetu'], 'Nic nie trzeba przesuwać, więc to najtańszy sposób dodawania.'),
    7: Q('C', 'Co wypisze:', ['[A, B, X]', '[X, A, B]', '[A, X, B]', '[A, X]'], 'Miejsce 1 zajmuje X, a B przesuwa się w prawo. Nic nie ginie.', M('', 'List<String> l = new ArrayList<>(List.of("A", "B"));\nl.add(1, "X");\nSystem.out.println(l);')),
    8: Q('A', 'a.addAll(b): co się stanie z listą b?', ['Nic', 'Zostanie wyczyszczona', 'Połączy się z a', 'Zmieni kolejność'], 'Elementy b trafiają na koniec a, a sama b zostaje bez zmian. Uwaga: a.add(b) dodałoby całą listę jako jeden element.'),
    9: Q('A', 'Czy skompiluje się List<String> l = new ArrayList<>();?', ['Tak', 'Nie, typy są różne', 'Tylko z rzutowaniem', 'Tylko w Javie 21'], 'ArrayList jest Listą, więc pasuje. Tak właśnie zaleca się pisać.'),
    10: Q('B', 'Co wpisać, żeby lista trzymała liczby całkowite?', ['List<int>', 'List<Integer>', 'List<number>', 'List[int]'], 'W nawiasach <> mieszczą się tylko obiekty. Pakowanie int w Integer dzieje się samo, więc piszesz po prostu add(5).'),
    11: Q('D', 'Lista ma milion elementów. Ile trwa get(999_999) w porównaniu z get(0)?', ['Milion razy dłużej', 'Dwa razy dłużej', 'Zależy od wartości', 'Tyle samo'], 'Tablica od razu wie, gdzie leży dane miejsce. Zapisuje się to O(1).'),
    12: Q('A', 'Lista nie zawiera "Ola". Co odda indexOf("Ola")?', ['-1', '0', 'null', 'Wyjątek'], '0 oznaczałoby pierwsze miejsce. Pamiętaj o sprawdzeniu, bo get(-1) rzuci wyjątek.'),
    13: Q('A', 'Lista [a, b, a, c]. Co da indexOf("a") i lastIndexOf("a")?', ['0 i 2', '1 i 3', '0 i 0', '2 i 0'], 'Pierwsza szuka od początku, druga od końca. Jeśli wyniki są równe, element jest tylko raz.'),
    14: Q('B', 'if (lista.contains("Ola")). Po czym lista rozpoznaje, że to ten element?', ['Po ==', 'Po equals()', 'Po długości', 'Po indeksie'], 'Własna klasa bez equals() nie zostanie znaleziona, nawet jeśli ma te same dane. Rekordy i String mają je gotowe.'),
    15: Q('B', 'Który zapis oddaje ostatni element?', ['l.get(l.size())', 'l.get(l.size() - 1)', 'l.get(-1)', 'l.last'], 'Przy 5 elementach ostatni ma numer 4. Od Javy 21 jest też l.getLast().'),
    16: Q('D', 'Lista ma 3 elementy. Co zrobi get(3)?', ['Odda ostatni', 'Odda null', 'Doda miejsce', 'Rzuci IndexOutOfBoundsException'], 'Komunikat: Index 3 out of bounds for length 3. Numery kończą się na 2.'),
    17: Q('A', 'Dodajesz "Ola" trzy razy. Jaki będzie size()?', ['3', '1', '0', 'Wyjątek'], 'Lista nie pilnuje powtórek. Robi to Set.'),
    18: Q('A', 'Dodajesz kolejno C, A, B. Co wypisze lista?', ['[C, A, B]', '[A, B, C]', '[B, A, C]', 'Za każdym razem inaczej'], 'Lista trzyma kolejność dodawania. Posortuje się dopiero, gdy ją o to poprosisz.'),
    19: Q('B', 'Jaki numer ma pierwszy element listy?', ['1', '0', '-1', 'size()'], 'Tak samo jak w tablicy i w napisie. Pętla idzie więc od 0 do i < size().'),
    20: Q('A', 'Wykonałeś lista.get(0) pięć razy. Co się zmieniło w liście?', ['Nic', 'Ubyło 5 elementów', 'Ubył jeden element', 'Zmieniła się kolejność'], 'get() tylko pokazuje. Zabiera dopiero remove(0).'),
    21: Q('C', 'Co wypisze:', ['X [A, X]', 'B [A, B]', 'B [A, X]', 'null [A, X]'], 'set() podmienia i oddaje to, co było tam wcześniej.', M('', 'List<String> l = new ArrayList<>(List.of("A", "B"));\nString s = l.set(1, "X");\nSystem.out.println(s + " " + l);')),
    22: Q('C', 'Lista ma 4 elementy. Jaki rozmiar będzie po add(0, "X"), a jaki po set(0, "X")?', ['4 i 4', '5 i 5', '5 i 4', '4 i 5'], 'add dokłada, set podmienia. set na pustej liście rzuci wyjątek, bo nie ma czego podmienić.'),
    23: Q('C', 'Co wypisze:', ['[10, 30]', '[20, 30]', '[10, 20]', '[10, 20, 30]'], 'Dwójka to int, więc działa jak numer miejsca. Znika 30.', M('', 'List<Integer> l = new ArrayList<>(List.of(10, 20, 30));\nl.remove(2);\nSystem.out.println(l);')),
    24: Q('B', 'Jak usunąć z List<Integer> liczbę 5, a nie miejsce 5?', ['l.remove("5")', 'l.remove(Integer.valueOf(5))', 'l.delete(5)', 'l.remove(int 5)'], 'Obiekt Integer kieruje do wersji szukającej wartości. A też się skompiluje, ale nic nie usunie, bo napis to nie liczba.'),
    25: Q('D', 'List<String> l: co zwróci l.remove("Ola"), gdy Oli nie ma?', ['null', '-1', 'Wyjątek', 'false'], 'Brak elementu to nie błąd. Wyjątek dostaniesz przy złym numerze miejsca.'),
    26: Q('A', 'Co zostaje po lista.clear()?', ['Pusta lista, gotowa do użycia', 'null', 'Lista samych zer', 'Nic, zmienna znika'], 'Możesz od razu dodawać następne. Kto inny ma tę samą listę, też zobaczy pustą.'),
    27: Q('D', 'Usuń wszystkie ujemne liczby jedną linią. Czym?', ['l.remove(-1)', 'l.clear(n < 0)', 'l.set(0)', 'l.removeIf(n -> n < 0)'], 'Metoda pyta każdy element i usuwa te, dla których odpowiedź brzmi tak. Działa od Javy 8.'),
    28: Q('D', 'Co wypisze:', ['[5, 12]', '[20]', '[12, 20, 5]', '[20, 30]'], 'Warunek opisuje, co wyrzucić, a nie co zostawić. Łatwo to odwrócić.', M('', 'List<Integer> l = new ArrayList<>(List.of(5, 20, 12, 30));\nl.removeIf(n -> n < 15);\nSystem.out.println(l);')),
    29: Q('D', 'List<String> l = [A, B]. Co zwróci l.remove(0)?', ['true', '0', 'Nową listę', '"A"'], 'Wersja z numerem oddaje zabrany element, wersja z wartością true lub false.'),
    30: Q('D', 'Usuwasz pierwszy element. Co z resztą?', ['Zostaje na swoich miejscach', 'Na początku zostaje null', 'Sortuje się', 'Przesuwa się o jedno w lewo'], 'Dziur w liście nie ma. Element z miejsca 5 jest teraz na miejscu 4.'),
    31: Q('C', 'Co podaje size()?', ['Zarezerwowane miejsca', 'Ostatni indeks', 'Liczbę elementów', 'Rozmiar w bajtach'], 'Tablica ma length bez nawiasów, napis length(), a lista size(). Trzeba po prostu zapamiętać.'),
    32: Q('B', 'Który warunek sprawdza, czy lista jest pusta?', ['l == null', 'l.isEmpty()', 'l.size() == -1', 'l.empty'], 'Pusta lista to istniejący obiekt, a null to brak listy. Dla null samo isEmpty() rzuci wyjątek.'),
    33: Q('C', 'Co wypisze:', ['[10, 20, 30]', '[20, 30, 40]', '[20, 30]', '[30, 40]'], 'Od miejsca 1 do miejsca 3, ale bez trzeciego. Zostają miejsca 1 i 2.', M('', 'List<Integer> l = List.of(10, 20, 30, 40);\nSystem.out.println(l.subList(1, 3));')),
    34: Q('B', 'Co wypisze:', ['[1, 2, 3, 4]', '[1, 4]', '[]', '[2, 3]'], 'subList to okno na tę samą listę. Wyczyściłeś okno, więc zniknął środek oryginału.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));\nl.subList(1, 3).clear();\nSystem.out.println(l);')),
    35: Q('A', 'Jak dostać trzy pierwsze elementy?', ['l.subList(0, 3)', 'l.subList(0, 2)', 'l.subList(1, 3)', 'l.subList(3)'], 'Końca się nie wlicza, więc 3 - 0 daje liczbę elementów. Lista musi mieć ich co najmniej trzy.'),
    36: Q('B', 'Jak zrobić z fragmentu osobną listę?', ['l.subList(0, 3)', 'new ArrayList<>(l.subList(0, 3))', 'l.copy(0, 3)', 'l.subList(0, 3).clone()'], 'Konstruktor przepisuje elementy do nowej listy. Od tej chwili zmiany w jednej nie ruszają drugiej.'),
    37: Q('A', 'Lista ma 11 elementów. Ile miejsc ma tablica w środku?', ['Co najmniej 11', 'Zawsze 11', 'Zawsze 10', 'Zawsze 100'], 'Zwykle jest ich więcej, na zapas. Dzięki temu nie trzeba powiększać tablicy przy każdym add().'),
    38: Q('D', 'Co się stanie po clear() na pustej liście?', ['Wyjątek', 'Zwróci false', 'Lista stanie się null', 'Nic'], 'Nie musisz wcześniej sprawdzać isEmpty(). Lista była pusta i pusta zostaje.'),
    39: Q('A', 'Ile elementów ma subList(2, 6)?', ['4', '5', '6', '8'], '6 - 2 = 4: miejsca 2, 3, 4 i 5. Gdyby koniec się wliczał, byłoby 5.'),
    40: Q('D', 'Czy size() przelicza całą listę?', ['Tak', 'Tylko dużą', 'Tylko po usuwaniu', 'Nie, lista pamięta tę liczbę'], 'add ją zwiększa, remove zmniejsza. Możesz więc spokojnie pisać i < l.size() w pętli.'),
    41: Q('B', 'Co zwraca toArray() bez niczego w nawiasie?', ['String[]', 'Object[]', 'int[]', 'List'], 'W czasie działania lista nie wie, że miała być <String>. Typ trzeba jej podpowiedzieć.'),
    42: Q('A', 'Po co to dziwne new String[0] w l.toArray(new String[0])?', ['Podaje typ tablicy', 'Czyści listę', 'Usuwa zera', 'Ogranicza rozmiar'], 'Lista i tak zrobi tablicę odpowiedniej długości. Zero oznacza „tylko pokazuję, jaki ma być typ”.'),
    43: Q('A', 'Czy do listy z List.of("a", "b") można coś dodać?', ['Nie, rzuci wyjątek', 'Tak', 'Tylko na końcu', 'Tylko jeden element'], 'List.of() robi listę, której nie da się zmienić. Do zmieniania opakuj ją: new ArrayList<>(List.of("a", "b")).'),
    44: Q('D', 'Metoda dostała listę i woła na niej add(). Leci UnsupportedOperationException. Dlaczego?', ['Lista jest pełna', 'Element się powtarza', 'Element to null', 'Lista jest niezmienna'], 'Ktoś podał List.of(), Collections.emptyList() albo wynik toList(). Zrób własną kopię, jeśli chcesz ją zmieniać.'),
    45: Q('A', 'Arrays.asList("a", "b") pozwala na...', ['set(), ale nie add()', 'add(), ale nie set()', 'wszystko', 'nic'], 'To tablica przebrana za listę. Podmienić można, wydłużyć nie. List.of() nie pozwala nawet na set().'),
    46: Q('A', 'Co wypisze:', ['X', 'a', 'Wyjątek', 'null'], 'Lista z asList() patrzy na tę samą tablicę. Zmiana w liście jest zmianą w tablicy.', M('', 'String[] t = { "a", "b" };\nList<String> l = Arrays.asList(t);\nl.set(0, "X");\nSystem.out.println(t[0]);')),
    47: Q('C', 'Jak zamienić List<String> na String[]?', ['(String[]) l', 'l.toArray()', 'l.toArray(new String[0])', 'new String[](l)'], 'B zwraca Object[], którego nie włożysz do String[]. A się nie skompiluje.'),
    48: Q('A', 'Zmieniasz element w tablicy z toArray(). Co z listą?', ['Bez zmian', 'Też się zmieni', 'Wyjątek', 'Zmaleje'], 'To nowa tablica, osobna od tej w środku listy. Ale jeśli elementem jest obiekt, oba miejsca wskazują ten sam.'),
    49: Q('C', 'Masz String[] t. Jak zrobić z niej listę, którą można powiększać?', ['Arrays.asList(t)', 'List.of(t)', 'new ArrayList<>(Arrays.asList(t))', 'new ArrayList<>(t)'], 'A i B dają listy o stałej długości. D się nie skompiluje, bo konstruktor chce kolekcji.'),
    50: Q('A', 'Co zrobi List.of("a", null)?', ['Rzuci NullPointerException', 'Zrobi listę z null', 'Pominie null', 'Zamieni null na ""'], 'Listy z List.of() nie przyjmują null. ArrayList przyjmie, choć potem łatwo się o niego potknąć.'),
    51: Q('B', 'Ile elementów trzeba przesunąć przy lista.add("X")?', ['Wszystkie', 'Żadnego', 'Połowę', 'Jeden'], 'Koniec jest wolny. Dlatego dodawanie na końcu nie zwalnia, gdy lista rośnie.'),
    52: Q('C', 'Lista ma 1000 elementów. Ile się przesunie przy add(0, "X")?', ['Żaden', '1', '1000', '999'], 'Wszystkie robią miejsce na początku. W pętli zsumuje się to do milionów ruchów.'),
    53: Q('C', 'Które usuwanie jest dla ArrayList najdroższe?', ['Ostatniego elementu', 'Ze środka', 'Pierwszego elementu', 'Każde tak samo'], 'Za pierwszym stoi cała reszta i każdy idzie o krok w lewo. Za ostatnim nie stoi nikt.'),
    54: Q('C', 'Większość add() jest błyskawiczna, ale co jakiś czas jedno trwa dłużej. Dlaczego?', ['Lista się sortuje', 'Działa GC', 'Lista przepisuje się do większej tablicy', 'Lista sprawdza powtórki'], 'Nowa tablica jest o połowę większa, więc zdarza się to coraz rzadziej. Średnio wychodzi stały koszt (O(1) amortyzowane).'),
    55: Q('C', 'Lista ma milion napisów, a szukanego nie ma. Ile porówna contains()?', ['Jeden', 'Około 20', 'Milion', 'Żadnego'], 'Lista musi sprawdzić każdy, zanim powie „nie”. Pytasz tak często? Weź HashSet.'),
    56: Q('A', 'Program w kółko czyta losowe miejsca listy. ArrayList czy LinkedList?', ['ArrayList', 'LinkedList', 'Bez różnicy', 'Żadna się nie nadaje'], 'LinkedList do miejsca 5000 musi dojść krok po kroku. ArrayList trafia tam od razu.'),
    57: Q('D', 'Zadania dokładasz na koniec, a zabierasz z początku. Co lepsze niż ArrayList?', ['Zwykła tablica', 'List.of()', 'HashSet', 'ArrayDeque'], 'remove(0) z ArrayList przesuwa całą resztę. ArrayDeque zabiera z początku bez przesuwania.'),
    58: Q('D', 'Dlaczego indexOf() bywa wolne na dużej liście?', ['Sortuje listę', 'Kopiuje listę', 'Zapisuje wynik', 'Sprawdza element po elemencie'], 'Nie wie, gdzie szukać, więc idzie od początku. get(i) wie, bo podajesz numer.'),
    59: Q('B', 'Kto powiększa tablicę w środku ArrayList?', ['Ty, przez resize()', 'Lista sama', 'Garbage collector', 'Nikt'], 'Możesz tylko pomóc: new ArrayList<>(10_000), gdy z góry wiesz, ile będzie elementów.'),
    60: Q('D', 'Ile trwa posortowanie listy w porównaniu z tablicą o tej samej długości?', ['Kwadrat dłużej', 'Dużo krócej', 'Zależy od pojemności', 'Podobnie'], 'ArrayList sortuje swoją wewnętrzną tablicę. W obu przypadkach to O(n log n).'),
    61: Q('C', 'Collections.sort(imiona) dla List<String>. Jaka będzie kolejność?', ['Po długości', 'Odwrotna', 'Alfabetyczna', 'Losowa'], 'String sam wie, jak się porównać (compareTo). Wielkie litery stoją przed małymi, a „Ł” na końcu.'),
    62: Q('D', 'Potrzebujesz listy posortowanej i oryginału. Co zrobić?', ['Nic, sort() zwraca nową', 'Posortować dwa razy', 'Użyć clear()', 'Najpierw skopiować, potem sortować'], 'sort() zmienia kolejność w tej samej liście i nic nie zwraca. Stara kolejność przepada.'),
    63: Q('B', 'binarySearch() na nieposortowanej liście. Co się stanie?', ['Posortuje ją sama', 'Wynik może być zły', 'Zawsze wyjątek', 'Będzie tylko wolniej'], 'Metoda zagląda do środka i wybiera połowę. Bez porządku wybierze złą i powie, że elementu nie ma.'),
    64: Q('C', 'binarySearch() zwróciło -4. Co to znaczy?', ['Element jest 4 od końca', 'Błąd programu', 'Nie ma go, pasowałby na miejsce 3', 'Jest cztery razy'], 'Ujemny wynik znaczy brak, a miejsce to -(-4) - 1 = 3. Sprawdzaj więc wynik < 0, a nie == -1.'),
    65: Q('B', 'Co wypisze:', ['[2, 3, 4, 1]', '[4, 1, 2, 3]', '[4, 3, 2, 1]', '[1, 2, 3, 4]'], 'Wszystko idzie o jedno miejsce w prawo, a ostatni wraca na początek.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));\nCollections.rotate(l, 1);\nSystem.out.println(l);')),
    66: Q('D', 'Collections.rotate(l, -1) dla [A, B, C]. Jaki wynik?', ['[C, A, B]', '[C, B, A]', 'Wyjątek', '[B, C, A]'], 'Minus znaczy w lewo. Pierwszy wypada z początku i trafia na koniec.'),
    67: Q('B', 'Collections.disjoint(a, b) zwróciło true. Co wiesz?', ['Listy są równe', 'Nie mają nic wspólnego', 'Mają wspólny element', 'Obie są puste'], 'Nazwa znaczy „rozłączne”. Łatwo odczytać to odwrotnie.'),
    68: Q('C', 'l.sort(Comparator.reverseOrder()) dla [3, 1, 2]. Co dostaniesz?', ['[2, 1, 3]', '[1, 2, 3]', '[3, 2, 1]', '[3, 1, 2]'], 'Sortuje malejąco. A to samo odwrócenie listy, które robi Collections.reverse().'),
    69: Q('A', 'Czym różni się l.sort(c) od Collections.sort(l, c)?', ['Tylko zapisem', 'Pierwsze zwraca nową listę', 'Drugie działa na tablicach', 'Pierwsze sortuje malejąco'], 'Collections.sort() w środku woła l.sort(). Krótszy zapis doszedł w Javie 8.'),
    70: Q('B', 'Lista [1, 2, 3, 4] i druga [2, 4]. Co zostanie po removeAll, a co po retainAll?', ['[2, 4] i [1, 3]', '[1, 3] i [2, 4]', '[] i [1, 2, 3, 4]', '[1, 3] i [1, 3]'], 'remove znaczy usuń, retain znaczy zachowaj. Razem dają całą listę.'),
    71: Q('A', 'Co wypisze:', ['[2, 4, 6]', '[1, 2, 3]', '[1, 2, 3, 2, 4, 6]', '[6]'], 'Każdy element został zastąpiony wynikiem funkcji. Rozmiar listy się nie zmienia.', M('', 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3));\nl.replaceAll(n -> n * 2);\nSystem.out.println(l);')),
    72: Q('A', 'Dlaczego List<String> n = l.replaceAll(...) się nie skompiluje?', ['Metoda nic nie zwraca', 'Zwraca tablicę', 'Zwraca boolean', 'Działa tylko na liczbach'], 'Zmienia listę l na miejscu. Nową listę zrobisz strumieniem: l.stream().map(...).toList().'),
    73: Q('B', 'Potrzebujesz 3 najlepszych wyników i nietkniętej listy. Co zrobić?', ['Posortować ją i wziąć 3', 'Posortować kopię i wziąć 3', 'Usunąć resztę', 'Zawołać get(3)'], 'Sortowanie oryginału zmieniłoby kolejność także innym, którzy z niego korzystają.'),
    74: Q('D', 'Masz List<List<Integer>>. Jak zebrać wszystkie liczby w jednej liście?', ['wynik.add(lista)', 'lista.get(0)', '(List<Integer>) lista', 'Pętla i wynik.addAll(wewn)'], 'add() włożyłoby listę do listy. addAll() przesypuje jej zawartość.'),
    75: Q('B', 'Po 10 wyników na stronie. Od którego indeksu zaczyna się strona 3?', ['30', '20', '3', '21'], '(3 - 1) * 10 = 20. Dwie poprzednie strony zajęły miejsca 0-19.'),
    76: Q('C', 'Lista ma trzymać tylko 100 ostatnich wpisów. Co zrobić, gdy jest pełna i przychodzi nowy?', ['Nic, sama usunie', 'clear() i add()', 'remove(0), a potem add()', 'add(0, nowy)'], 'Najstarszy leży na początku. ArrayList nie ma górnego limitu, więc musisz go pilnować sam.'),
    77: Q('D', 'Mapa 1000 na 1000 pól, a zajętych jest 50. Jak to zapisać oszczędnie?', ['Tablicą 1000 na 1000', 'Listą miliona zer', 'Jednym napisem', 'Listą 50 zajętych pól'], 'Czego nie ma na liście, to zero. Milion pól skurczył się do 50 wpisów.'),
    78: Q('C', 'Łączysz dwie posortowane listy w jedną posortowaną. Co wystarczy za każdym razem porównać?', ['Wszystkie elementy', 'Ostatnie elementy', 'Dwa pierwsze jeszcze niewzięte', 'Nic'], 'Mniejszy idzie do wyniku i w jego liście przesuwasz się o krok. Sortować od nowa nie trzeba.'),
    79: Q('C', 'Cofnij i ponów: wersje leżą na liście. Co jeszcze trzeba pamiętać?', ['Datę', 'Długość tekstu', 'Numer bieżącej wersji', 'Nic'], 'Cofnij zmniejsza numer, ponów zwiększa. Wersje zostają na liście, dopóki nie zapiszesz czegoś nowego.'),
    80: Q('C', 'Jeden klucz ma mieć wiele wartości. Co zwykle wybierzesz w prawdziwym kodzie?', ['Listę par', 'Dwie listy', 'Map<K, List<V>>', 'Tablicę Object[]'], 'Lista par działa, ale szuka po kolei. Mapa znajduje klucz od razu, a pod nim leży cała lista.'),
    81: Q('C', 'Co wypisze:', ['[5, 7]', 'false', 'Wyjątek', '[6, 7]'], 'Miejsca numer 5 nie ma, a są tylko 0, 1 i 2. Żeby usunąć liczbę 5, użyj Integer.valueOf(5).', M('', 'List<Integer> l = new ArrayList<>(List.of(5, 6, 7));\ntry {\n    l.remove(5);\n    System.out.println(l);\n} catch (IndexOutOfBoundsException e) {\n    System.out.println("Wyjątek");\n}')),
    82: Q('D', 'Co wypisze:', ['[]', '[2, 2]', 'Wyjątek', '[2]'], 'Po usunięciu z miejsca 0 druga dwójka wskakuje na jej miejsce, a i idzie już na 1. Nikt jej nie sprawdził.', M('', 'List<Integer> l = new ArrayList<>(List.of(2, 2));\nfor (int i = 0; i < l.size(); i++) {\n    if (l.get(i) == 2) l.remove(i);\n}\nSystem.out.println(l);')),
    83: Q('D', 'for (String s : l) if (s.isEmpty()) l.remove(s); rzuca ConcurrentModificationException. Co napisać?', ['Dodać try-catch', 'Użyć while (true)', 'Dodać synchronized', 'l.removeIf(String::isEmpty)'], 'for-each nie znosi zmian listy w trakcie. Z wątkami, mimo nazwy, nie ma to nic wspólnego.'),
    84: Q('D', 'Kopia new ArrayList<>(klienci) jest „płytka”. Co to znaczy?', ['Ma mniej elementów', 'Jest tylko do odczytu', 'Zniknie po metodzie', 'Klienci w obu listach to te same obiekty'], 'Skopiowały się strzałki. Zmiana nazwiska klienta przez kopię będzie widoczna w oryginale.'),
    85: Q('C', 'Co wypisze:', ['Ala', 'Błąd kompilacji', 'Ala Kowalska', 'null'], 'Obie listy wskazują ten sam StringBuilder. Kopia listy nie kopiuje tego, co w niej leży.', M('', 'List<StringBuilder> a = new ArrayList<>();\na.add(new StringBuilder("Ala"));\nList<StringBuilder> b = new ArrayList<>(a);\nb.get(0).append(" Kowalska");\nSystem.out.println(a.get(0));')),
    86: Q('B', 'Do kopii listy dodajesz element. Co z oryginałem?', ['Też go dostanie', 'Bez zmian', 'Straci ostatni', 'Wyjątek'], 'Listy są dwie, każda z własną długością. Wspólne są tylko obiekty w środku.'),
    87: Q('B', 'Program 100 000 razy robi add(0, x) i jest bardzo wolny. Dlaczego?', ['add() sprawdza powtórki', 'Za każdym razem przesuwa całą resztę', 'Lista się sortuje', 'Brakuje pamięci'], 'Dodawaj na koniec i na koniec wywołaj Collections.reverse(), albo użyj ArrayDeque.'),
    88: Q('B', 'Co wypisze:', ['3', '1', '0', 'Błąd kompilacji'], 'Tablica int[] wchodzi do listy jako jeden element. Z Integer[] byłyby trzy.', M('', 'int[] t = { 1, 2, 3 };\nSystem.out.println(Arrays.asList(t).size());')),
    89: Q('A', 'Metoda ma przyjąć dowolną listę napisów. Jaki typ parametru?', ['List<String>', 'ArrayList<String>', 'Object', 'String[]'], 'Z ArrayList nie podałbyś List.of() ani LinkedList. Im ogólniejszy typ parametru, tym więcej pasuje.'),
    90: Q('B', 'Dwa wątki naraz dodają do jednej ArrayList. Co może się stać?', ['Nic złego', 'Zginą elementy albo poleci wyjątek', 'Drugi poczeka', 'Lista się podwoi'], 'Oba mogą zapisać w to samo miejsce. Dla wielu wątków są np. CopyOnWriteArrayList i Collections.synchronizedList().'),
    91: Q('B', 'Do czego ArrayList pasuje najlepiej?', ['Do sprawdzania powtórek', 'Do wyników z bazy, które wypisujesz po kolei', 'Do szukania po nazwisku', 'Do zabierania z początku'], 'Dokładasz na koniec i czytasz po kolei. Dla A i C są Set i Map, dla D ArrayDeque.'),
    92: Q('C', 'Która metoda należy do klasy Collections, a nie do listy?', ['add()', 'removeIf()', 'reverse()', 'subList()'], 'Piszesz Collections.reverse(l), a nie l.reverse(). Podobnie shuffle(), rotate() i max().'),
    93: Q('C', 'Która operacja zwalnia, gdy lista rośnie?', ['get(5)', 'size()', 'add(0, "X")', 'set(5, "X")'], 'Pozostałe trafiają od razu w jedno miejsce. Ta przesuwa wszystkich.'),
    94: Q('A', 'Musisz usuwać w trakcie ręcznego przechodzenia po liście. Czym?', ['it.remove() z iteratora', 'l.remove() w for-each', 'l.clear()', 'break'], 'Iterator wie o usunięciu i nie gubi miejsca. Jeśli wystarczy sam warunek, krótsze jest removeIf().'),
    95: Q('D', 'Gdzie szukać gotowych metod shuffle(), max() i reverse()?', ['W Collection', 'W List', 'W Arrays', 'W Collections'], 'Collection bez „s” to interfejs, po którym dziedziczy List. Arrays to pomocnik dla tablic.'),
    96: Q('A', 'Metoda zwraca listę ról i nikt nie ma jej zmieniać. Co zwrócić?', ['List.copyOf(role)', 'role', 'new ArrayList<>(role)', 'null'], 'Każda próba zmiany rzuci wyjątek. Z C odbiorca dostanie kopię, którą wolno mu zmieniać, więc pomyłki nie zauważy.'),
    97: Q('D', 'List<Integer> l = [3, 1, 2]. Które wywołanie usunie jedynkę?', ['l.remove(0)', 'l.remove(3)', 'l.remove("1")', 'l.remove(Integer.valueOf(1))'], 'l.remove(1) też by ją usunęło, ale przypadkiem: jedynka stoi akurat na miejscu 1.'),
    98: Q('C', 'Zmieniasz element przez subList(0, 2).set(0, "X"). Gdzie to widać?', ['Tylko w podliście', 'Nigdzie', 'W podliście i w oryginale', 'Tylko w kopii'], 'Podlista nie ma własnych danych, tylko pokazuje cudze.'),
    99: Q('A', 'Która lista pozwala na add()?', ['new ArrayList<>(List.of(1))', 'List.of(1)', 'Arrays.asList(1)', 'List.copyOf(l)'], 'Pozostałe rzucą UnsupportedOperationException, i to dopiero podczas działania programu.'),
    100: Q('D', 'Nie wiesz, jakiej listy użyć. Od czego zacząć?', ['LinkedList', 'Tablica', 'Vector', 'ArrayList'], 'W większości programów wystarcza. Zmień ją dopiero, gdy pomiar pokaże kłopot. Vector to pozostałość z pierwszych lat Javy.'),
  },
  grafiki: [
    { plik: 'q-rozmiar', pytania: [5, 31, 37, 54, 59], svg: ['warstwy', { title: 'Elementy i miejsca na zapas',
      alt: 'Lista utworzona z liczbą 10 ma zero elementów i 10 wolnych miejsc, po trzech dodaniach ma trzy elementy i siedem wolnych, a przy jedenastym elemencie tablica rośnie do 15 miejsc.',
      rows: [{ name: 'new ArrayList<>(10)', desc: '       10 wolnych miejsc', tag: 'size() = 0', tone: 'net' }, { name: 'po 3 add()', desc: '7 wolnych miejsc', tag: 'size() = 3', tone: 'ok' }, { name: 'po 10 add()', desc: 'brak wolnych miejsc', tag: 'size() = 10', tone: 'host' }, { name: 'po 11 add()', desc: 'nowa tablica na 15, przepisanie starych', tag: 'size() = 11', tone: 'no' }], note: 'Rośnięcie jest rzadkie, bo za każdym razem przybywa połowa miejsc.' }] },
    { plik: 'q-przesuwanie', pytania: [7, 22, 30, 52, 53, 87, 93], svg: ['warstwy', { title: 'Ile elementów musi się ruszyć (lista 1000)',
      alt: 'Dodanie na końcu i podmiana nie przesuwają niczego, wstawienie w środku około 500, a na początku wszystkie 1000.',
      rows: [{ name: 'add("X")', desc: 'na koniec', tag: '0', tone: 'ok' }, { name: 'set(0, "X")', desc: 'podmiana, bez wstawiania', tag: '0', tone: 'ok' }, { name: 'add(500, "X")', desc: 'w środek', tag: '500', tone: 'host' }, { name: 'add(0, "X")', desc: 'na początek', tag: '1000', tone: 'no' }], note: 'Usuwanie działa tak samo, tylko przesuwa w lewo.' }] },
    { plik: 'q-remove', pytania: [23, 24, 81, 97], svg: ['warstwy', { title: 'Lista [5, 6, 7] i cztery wywołania remove',
      alt: 'remove(0) usuwa miejsce zero, czyli liczbę 5, remove(5) rzuca wyjątek, bo nie ma miejsca 5, remove(Integer.valueOf(5)) usuwa liczbę 5, a remove(Integer.valueOf(9)) zwraca false.',
      rows: [{ name: 'remove(0)', desc: 'int: miejsce 0', tag: 'znika 5', tone: 'net' }, { name: 'remove(5)', desc: 'int: miejsce 5, a jego nie ma', tag: 'wyjątek', tone: 'no' }, { name: 'valueOf(5)', desc: 'Integer: liczba 5', tag: 'znika 5', tone: 'ok' }, { name: 'valueOf(9)', desc: 'Integer: liczby 9 nie ma', tag: 'false', tone: 'brak' }], note: 'Sama liczba to numer miejsca. Obiekt Integer to szukana wartość.' }] },
    { plik: 'q-sublist', pytania: [33, 34, 35, 39, 98], svg: ['warstwy', { title: 'subList(1, 3): od pierwszego do trzeciego, bez trzeciego',
      alt: 'Miejsca 1 i 2 z wartościami 20 i 30 są w widoku, miejsca 0 i 3 nie.',
      rows: [{ name: 'indeks 0', desc: '10', tag: 'poza', tone: 'brak' }, { name: 'indeks 1', desc: '20', tag: 'w widoku', tone: 'ok' }, { name: 'indeks 2', desc: '30', tag: 'w widoku', tone: 'ok' }, { name: 'indeks 3', desc: '40', tag: 'poza', tone: 'brak' }], note: 'Liczba elementów to 3 - 1 = 2. Zmiana w widoku zmienia oryginał.' }] },
    { plik: 'q-ktora-lista', pytania: [43, 44, 45, 49, 96, 99], svg: ['warstwy', { title: 'Na co pozwala która lista',
      alt: 'ArrayList pozwala na add i set, Arrays.asList tylko na set, a List.of i List.copyOf na żadną zmianę.',
      rows: [{ name: 'new ArrayList<>()', desc: '     add i set', tag: 'wszystko', tone: 'ok' }, { name: 'Arrays.asList()', desc: 'set tak, add nie', tag: 'stała długość', tone: 'host' }, { name: 'List.of()', desc: 'ani add, ani set, ani null', tag: 'niezmienna', tone: 'no' }, { name: 'List.copyOf()', desc: 'jak List.of, ale z innej kolekcji', tag: 'niezmienna', tone: 'no' }], note: 'Zakazana operacja rzuca UnsupportedOperationException.' }] },
    { plik: 'q-plytka', pytania: [48, 84, 85, 86], svg: ['pamiec', { title: 'Kopia listy, ale obiekt wspólny',
      alt: 'Listy a i b to dwa osobne obiekty, a ich pierwsze elementy wskazują ten sam StringBuilder.',
      vars: [{ name: 'a', to: 0, row: 0 }, { name: 'b', to: 1, row: 1 }], objects: [{ name: 'ArrayList', lines: ['miejsce 0'], col: 0, row: 0, tone: 'net', to: 2 }, { name: 'ArrayList', lines: ['miejsce 0'], col: 0, row: 1, tone: 'host', to: 2 }, { name: 'StringBuilder', lines: ['Ala Kowalska'], col: 1, row: 0.5, tone: 'ok' }], note: 'b.add() zmienia tylko b. b.get(0).append() widać z obu stron.' }] },
    { plik: 'q-pomijanie', pytania: [82], svg: ['przeplyw', { title: 'Dlaczego druga dwójka przetrwała',
      alt: 'Dla i równego 0 usuwana jest pierwsza dwójka, druga przesuwa się na miejsce 0, a i rośnie do 1, więc pętla się kończy.',
      steps: [{ code: 'i = 0', lines: ['[2, 2]', 'pasuje'], tone: 'net' }, { code: 'remove(0)', lines: ['[2]', 'druga na 0'], tone: 'no' }, { code: 'i = 1', lines: ['1 < size()?', '1 < 1: nie'], tone: 'host' }, { code: 'koniec', lines: ['zostało', '[2]'], tone: 'brak' }], note: 'Idź od końca albo napisz l.removeIf(n -> n == 2).' }] },
    { plik: 'q-dostep', pytania: [11, 55, 56, 58], svg: ['warstwy', { title: 'Szukanie w liście z milionem elementów',
      alt: 'get trafia od razu, contains i indexOf sprawdzają nawet milion elementów, a contains w HashSet zwykle jeden lub kilka.',
      rows: [{ name: 'get(700_000)', desc: 'wiadomo, gdzie leży', tag: '1 krok', tone: 'ok' }, { name: 'contains("X")', desc: 'od początku, aż znajdzie', tag: 'do 1 000 000', tone: 'no' }, { name: 'indexOf("X")', desc: 'od początku, aż znajdzie', tag: 'do 1 000 000', tone: 'no' }, { name: 'HashSet', desc: 'contains("X") w zbiorze', tag: 'kilka kroków', tone: 'ok' }], note: 'Numer znajdziesz od razu. Wartości trzeba poszukać.' }] },
    { plik: 'q-binary', pytania: [63, 64], svg: ['przeplyw', { title: 'binarySearch szuka 25 w posortowanej liście 7 liczb',
      alt: 'Lista 11, 12, 22, 25, 34, 64, 90. Metoda patrzy na środkowe miejsce 3 i od razu trafia w 25. Gdyby szukała 30, wzięłaby prawą połowę.',
      steps: [{ code: '11 ... 90', lines: ['7 liczb', 'po kolei'], tone: 'net' }, { code: 'środek: 25', lines: ['miejsce 3'], tone: 'host' }, { code: 'szukasz 25?', lines: ['jest,', 'wynik 3'], tone: 'ok' }], note: 'Szukasz 30? Lewa połowa odpada. To działa tylko, gdy liczby są po kolei.' }] },
  ],
};
