// 03/09 PriorityQueue
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zwykła kolejka obsługuje po kolei: kto pierwszy przyszedł, ten pierwszy wychodzi. Czasem jednak liczy się ważność. Awaria serwera powinna wyprzedzić literówkę na stronie, nawet zgłoszoną wcześniej. `PriorityQueue` zawsze wypuszcza najważniejszy element.' },
    { naglowek: 'Czym jest PriorityQueue — i czym NIE jest', tekst: '`PriorityQueue` to kolejka, w której na początku stoi zawsze najmniejszy element. Co znaczy „najmniejszy”, mówi `compareTo()` elementu albo podany `Comparator`.\n\nNie jest posortowaną listą. Pilnuje tylko tego, kto jest pierwszy. Reszta czeka w luźnym układzie zwanym kopcem.\n\nDwa równie ważne elementy mogą wyjść w dowolnej kolejności.' },
    { naglowek: 'PriorityQueue jako izba przyjęć na ostrym dyżurze', tekst: 'Na ostrym dyżurze nie decyduje godzina przyjścia. Osoba z zawałem wchodzi przed kimś ze skaleczeniem, choć przyszła później. Nikt też nie ustawia całej poczekalni w rządku. Wystarczy wiedzieć, kto jest następny.' },
    { naglowek: 'Min-heap kontra max-heap', nowyNaglowek: 'Najmniejszy albo największy pierwszy', tekst: 'Bez dodatkowych ustawień pierwszy wychodzi najmniejszy element (po angielsku min-heap). Odwrócony komparator daje największy (max-heap).', kod: `PriorityQueue<Integer> odNajmniejszych = new PriorityQueue<>();
PriorityQueue<Integer> odNajwiekszych = new PriorityQueue<>(Comparator.reverseOrder());

for (int n : List.of(30, 10, 50, 20, 40)) {
    odNajmniejszych.offer(n);
    odNajwiekszych.offer(n);
}
System.out.println(odNajmniejszych.poll()); // 10
System.out.println(odNajwiekszych.poll());  // 50` },
    { naglowek: 'Kolejka domyślna (min-heap)', nowyNaglowek: 'offer, peek i poll', tekst: '`offer` dodaje, `peek` pokazuje pierwszy element, a `poll` go zabiera. Gdy kolejka jest pusta, `peek` i `poll` oddają `null`.', kod: `PriorityQueue<Integer> kolejka = new PriorityQueue<>();
kolejka.offer(30);
kolejka.offer(10);
kolejka.offer(50);
kolejka.offer(20);

System.out.println(kolejka.peek()); // 10, nadal w kolejce
while (!kolejka.isEmpty()) {
    System.out.print(kolejka.poll() + " "); // 10 20 30 50
}` },
    { naglowek: 'Praktyczny przypadek: kolejka zadań z priorytetem', tekst: 'Kolejka musi wiedzieć, jak porównać dwa zadania. Najprościej podać `Comparator`. Druga droga to `Comparable` w samej klasie.', kod: `record Zadanie(String nazwa, int priorytet) { } // 1 = najpilniejsze

PriorityQueue<Zadanie> kolejka =
        new PriorityQueue<>(Comparator.comparingInt(Zadanie::priorytet));
kolejka.offer(new Zadanie("Wdrożenie", 2));
kolejka.offer(new Zadanie("Awaria", 1));
kolejka.offer(new Zadanie("Przegląd kodu", 3));

System.out.println(kolejka.poll().nazwa()); // Awaria
System.out.println(kolejka.poll().nazwa()); // Wdrożenie` },
    { naglowek: 'Co dzieje się przy poll() na kopcu', nowyNaglowek: 'Co dzieje się w środku przy poll()', tekst: 'Elementy tworzą drzewko, w którym rodzic nigdy nie jest większy od dzieci. Dlatego najmniejszy stoi na samym szczycie.\n\n1. `poll()` zabiera szczyt.\n2. Na wolne miejsce trafia ostatni element.\n3. Jeśli jest większy od któregoś dziecka, zamienia się z mniejszym z nich.\n4. Schodzi tak w dół, aż przestanie być za duży.\n\nDrzewko jest niskie: przy milionie elementów ma około 20 pięter. Tyle najwyżej trwa schodzenie, czyli O(log n).', grafika: { plik: 'poll', svg: ['przeplyw', {
      title: 'poll() na drzewku 10, 20, 50, 30',
      alt: 'Szczyt 10 wychodzi, na szczyt trafia ostatni element 30, zamienia się z mniejszym dzieckiem 20 i na szczycie jest 20.',
      steps: [{ code: 'szczyt: 10', lines: ['dzieci: 20 i 50', 'pod 20: 30'], tone: 'net' }, { code: 'zabierz 10', lines: ['30 z końca', 'na szczyt'], tone: 'host' }, { code: '30 > 20', lines: ['zamień z', 'mniejszym'], tone: 'host' }, { code: 'szczyt: 20', lines: ['dzieci: 30 i 50'], tone: 'ok' }],
      note: 'Element 50 nie ruszył się z miejsca. Nikt nie sortował całości.' }] } },
    { naglowek: 'contains()/remove(Object) są wolne — O(n)', nowyNaglowek: 'Szukanie w środku jest wolne', tekst: 'Kolejka zna tylko swój szczyt. `contains(x)` i `remove(x)` muszą przeglądać elementy po kolei, czyli O(n). Gdy robisz to często, dołóż `HashSet` albo wybierz `TreeSet`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zadania według pilności.\n- Dziesięć największych z miliona, bez sortowania całości.\n- Łączenie wielu posortowanych list.\n- Najkrótsza droga na mapie: zawsze sprawdzasz najbliższy punkt.\n- Zdarzenia w grze lub symulacji: najpierw to, które ma najwcześniejszą godzinę.' },
    { naglowek: 'Pułapka: for-each NIE zwraca elementów w kolejności priorytetu', nowyNaglowek: 'Pułapka: for-each nie idzie według ważności', tekst: 'Pętla for-each i zwykłe `println(kolejka)` pokazują, jak elementy leżą w środku. Pierwszy jest dobry, dalej bywa różnie. Kolejność ważności daje tylko `poll()`.', grafika: { plik: 'foreach', svg: ['warstwy', {
      title: 'Kolejka z liczb 30, 10, 50, 20',
      alt: 'Pętla for-each pokazuje 10, 20, 50, 30, a kolejne poll 10, 20, 30, 50.',
      rows: [{ name: 'for-each', desc: 'układ w środku, bez sortowania', tag: '10 20 50 30', tone: 'no' }, { name: 'println', desc: 'ten sam układ', tag: '10 20 50 30', tone: 'no' }, { name: 'poll() w pętli', desc: 'za każdym razem najmniejszy', tag: '10 20 30 50', tone: 'ok' }],
      note: 'Pętla z poll() opróżnia kolejkę. Potrzebujesz jej dalej? Zrób kopię.' }] } },
    { naglowek: 'for-each zamiast poll() do odczytu posortowanej kolejności', tekst: 'Ktoś liczył na 10 20 30 50.', kod: `PriorityQueue<Integer> kolejka = new PriorityQueue<>(List.of(30, 10, 50, 20));
for (int n : kolejka) {
    System.out.print(n + " "); // 10 20 50 30
}` },
    { naglowek: 'Naprawa: pętla z poll() (na kopii, jeśli oryginał wciąż potrzebny)', tekst: 'Kopia przejmuje też sposób porównywania z oryginału.', kod: `PriorityQueue<Integer> kolejka = new PriorityQueue<>(List.of(30, 10, 50, 20));
PriorityQueue<Integer> kopia = new PriorityQueue<>(kolejka);
while (!kopia.isEmpty()) {
    System.out.print(kopia.poll() + " "); // 10 20 30 50
}
System.out.println(kolejka.size()); // 4, oryginał cały` },
    { naglowek: 'Kiedy PriorityQueue', tekst: '- Elementy ciągle dochodzą, a ty raz po raz bierzesz najważniejszy: `PriorityQueue`.\n- Masz wszystko od razu i chcesz raz ułożyć: posortuj listę.\n- Chcesz też przeglądać po kolei i szukać sąsiadów, bez powtórek: `TreeSet`.\n- Liczy się tylko kolejność przyjścia: `ArrayDeque`.' },
    { naglowek: 'Katalog metod: PriorityQueue', tekst: 'Dodawanie:\n- `offer(e)` i `add(e)`: tutaj robią to samo,\n- `addAll(kolekcja)`.\n\nPierwszy element:\n- `peek()`: pokaż, `null` gdy pusto,\n- `poll()`: zabierz, `null` gdy pusto,\n- `element()` i `remove()`: to samo, ale na pustej rzucają `NoSuchElementException`.\n\nDowolny element, wolno:\n- `contains(x)`,\n- `remove(x)`: usuwa jedno wystąpienie.\n\nPozostałe: `size()`, `isEmpty()`, `clear()`. `toArray()` i iterator nie dają kolejności ważności.\n\nTworzenie:\n- `new PriorityQueue<>()`: najmniejszy pierwszy,\n- `new PriorityQueue<>(komparator)`,\n- `new PriorityQueue<>(kolekcja)`.\n\nElementem nie może być `null`. Nie zmieniaj też pola, po którym kolejka porównuje, dopóki obiekt w niej jest: kolejka tego nie zauważy. Wyjmij go, zmień i dodaj ponownie.', kod: `PriorityQueue<Integer> kolejka = new PriorityQueue<>(Comparator.reverseOrder());
kolejka.addAll(List.of(30, 10, 50, 20));
System.out.println(kolejka.peek());       // 50
System.out.println(kolejka.contains(10)); // true
kolejka.remove(30);
System.out.println(kolejka.size());       // 3

kolejka.clear();
System.out.println(kolejka.poll());       // null
try {
    kolejka.remove();
} catch (NoSuchElementException e) {
    System.out.println("Pusta kolejka");
}` },
    { naglowek: 'Podsumowanie', tekst: '`PriorityQueue` zawsze ma pod ręką najmniejszy element według twojego porównania. `offer` i `poll` są szybkie, `peek` natychmiastowy, a szukanie w środku wolne. Kolejność ważności daje tylko `poll()`, nigdy for-each. Równie ważne elementy mogą wyjść w dowolnej kolejności.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'PriorityQueue<Integer>: dodaj 30, 10, 50, 20, 40. Zabierz wszystkie przez poll() i wypisz.', hint: 'poll() oddaje za każdym razem najmniejszy z tych, które zostały.', solution: imp('List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : List.of(30, 10, 50, 20, 40)) pq.offer(n);
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // 10 20 30 40 50
    System.out.println();
}` },
    2: { prompt: 'Utwórz PriorityQueue<Integer> z Comparator.reverseOrder(). Dodaj 30, 10, 50, 20, 40. Wypisz peek(), a potem wszystkie elementy przez poll().', hint: 'Odwrócony komparator sprawia, że pierwszy jest największy.', solution: imp('Comparator', 'List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(Comparator.reverseOrder());
    pq.addAll(List.of(30, 10, 50, 20, 40));
    System.out.println("peek: " + pq.peek()); // 50
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // 50 40 30 20 10
    System.out.println();
}` },
    3: { hint: 'peek() tylko pokazuje, poll() zabiera.', solution: imp('List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(7, 2, 9, 4));
    for (int i = 0; i < 3; i++) System.out.println(pq.peek() + ", rozmiar " + pq.size()); // 2, rozmiar 4
    int before = pq.size();
    pq.poll();
    System.out.println("Przed poll: " + before + ", po: " + pq.size()); // 4 i 3
}` },
    4: { prompt: 'PriorityQueue<Integer>: {15, 8, 23, 4, 16}. Sprawdź contains(23) i contains(100). Usuń 8 przez remove(Object). Wypisz peek() i rozmiar przed usunięciem i po nim.', hint: 'remove(Object) usuwa wskazany element, nawet jeśli nie jest pierwszy.', solution: imp('List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(15, 8, 23, 4, 16));
    System.out.println(pq.contains(23) + " " + pq.contains(100)); // true false
    System.out.println(pq.peek() + ", rozmiar " + pq.size());     // 4, rozmiar 5
    System.out.println(pq.remove(8));                             // true
    System.out.println(pq.peek() + ", rozmiar " + pq.size());     // 4, rozmiar 4
}` },
    5: { prompt: 'PriorityQueue<String> od najkrótszych słów: "banana", "fig", "apple", "kiwi", "cherry". Przy równej długości ma decydować alfabet. Wypisz kolejność poll().', hint: 'comparingInt(String::length), a na remis thenComparing(Comparator.naturalOrder()). Bez drugiej części banana i cherry mogłyby wyjść w dowolnej kolejności.', solution: imp('Comparator', 'List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<String> pq = new PriorityQueue<>(
        Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
    pq.addAll(List.of("banana", "fig", "apple", "kiwi", "cherry"));
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // fig kiwi apple banana cherry
    System.out.println();
}` },
    6: { prompt: 'Dodaj 5 liczb do PriorityQueue<Integer>. Wypisz size() i isEmpty(). Wywołaj clear() i wypisz je jeszcze raz. Dodaj nowy element i sprawdź, że kolejka dalej działa.', hint: 'clear() opróżnia kolejkę, ale jej nie psuje.', solution: imp('List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 3, 8, 1, 9));
    System.out.println(pq.size() + " " + pq.isEmpty()); // 5 false
    pq.clear();
    System.out.println(pq.size() + " " + pq.isEmpty()); // 0 true
    pq.offer(42);
    System.out.println(pq.peek()); // 42
}` },
    7: { prompt: 'Tablica int[] {9, 3, 7, 1, 5}. Wrzuć liczby do PriorityQueue<Integer>, a potem przelej je do nowej tablicy. Powinna wyjść posortowana.', hint: 'Nową tablicę wypełniaj od początku kolejnymi wynikami poll().', solution: imp('Arrays', 'PriorityQueue') + `public static void main(String[] args) {
    int[] arr = {9, 3, 7, 1, 5};
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : arr) pq.offer(n);
    int[] sorted = new int[arr.length];
    for (int i = 0; i < sorted.length; i++) sorted[i] = pq.poll();
    System.out.println(Arrays.toString(sorted)); // [1, 3, 5, 7, 9]
}` },
    8: { prompt: 'Klasa Task(name, priority) implementująca Comparable<Task>: 1 to najpilniejsze, a przy remisie decyduje nazwa. Dodaj ("Deploy",1), ("Testy",3), ("Bug",1), ("Docs",5) i zabierz wszystkie przez poll().', hint: 'Zacznij od Integer.compare(priority, other.priority). Gdy wyjdzie 0, porównaj nazwy.', solution: imp('PriorityQueue') + `record Task(String name, int priority) implements Comparable<Task> {
    @Override
    public int compareTo(Task other) {
        int byPriority = Integer.compare(priority, other.priority);
        return byPriority != 0 ? byPriority : name.compareTo(other.name);
    }
}

public static void main(String[] args) {
    PriorityQueue<Task> pq = new PriorityQueue<>();
    pq.offer(new Task("Deploy", 1));
    pq.offer(new Task("Testy", 3));
    pq.offer(new Task("Bug", 1));
    pq.offer(new Task("Docs", 5));
    while (!pq.isEmpty()) System.out.println(pq.poll()); // Bug, Deploy, Testy, Docs
}` },
    9: { prompt: 'Dodaj 10 i 30 przez offer(), a 20 i 5 przez add(). Zabierz wszystko przez poll(). Czy sposób dodania coś zmienił?', hint: 'Różnica między offer() i add() dotyczy kolejek z limitem miejsc. Ta limitu nie ma.', solution: imp('PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    pq.offer(10);
    pq.offer(30);
    pq.add(20);
    pq.add(5);
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // 5 10 20 30, sposób dodania bez znaczenia
    System.out.println();
}` },
    10: { prompt: 'PriorityQueue<Integer>: {50, 10, 30, 20, 40}. Wypisz liczby pętlą for-each, a potem z kopii przez poll(). Porównaj.', hint: 'Kopia: new PriorityQueue<>(oryginal). Dzięki niej oryginał zostanie cały.', solution: imp('List', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(50, 10, 30, 20, 40));
    PriorityQueue<Integer> copy = new PriorityQueue<>(pq);
    for (int n : pq) System.out.print(n + " "); // 10 20 30 50 40, układ w środku
    System.out.println();
    while (!copy.isEmpty()) System.out.print(copy.poll() + " "); // 10 20 30 40 50
    System.out.println("\\nW oryginale zostało " + pq.size()); // 5
}` },
    11: { prompt: 'Tablica {3, 1, 5, 12, 2, 11, 9, 7} i k=3. Znajdź 3 największe liczby, trzymając w kolejce najwyżej 3 elementy.', hint: 'Gdy w kolejce są już 4 liczby, poll() wyrzuci najmniejszą. Zostaną największe.', solution: imp('PriorityQueue') + `public static void main(String[] args) {
    int[] arr = {3, 1, 5, 12, 2, 11, 9, 7};
    int k = 3;
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : arr) {
        pq.offer(n);
        if (pq.size() > k) pq.poll(); // odpada najmniejsza z czterech
    }
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // 9 11 12
    System.out.println();
}` },
    12: { prompt: 'Tablica {3, 1, 5, 12, 2, 11, 9, 7} i k=3. Znajdź 3 najmniejsze liczby, trzymając w kolejce najwyżej 3 elementy.', hint: 'Tym razem ma odpadać największa, więc odwróć kolejkę.', solution: imp('Comparator', 'PriorityQueue') + `public static void main(String[] args) {
    int[] arr = {3, 1, 5, 12, 2, 11, 9, 7};
    int k = 3;
    PriorityQueue<Integer> pq = new PriorityQueue<>(Comparator.reverseOrder());
    for (int n : arr) {
        pq.offer(n);
        if (pq.size() > k) pq.poll(); // odpada największa z czterech
    }
    while (!pq.isEmpty()) System.out.print(pq.poll() + " "); // 3 2 1
    System.out.println();
}` },
    13: { prompt: 'Napisz metodę sortDescending(int[]), która przez PriorityQueue zwraca nową tablicę posortowaną malejąco. Sprawdź na {8, 3, 6, 1, 9, 2} i na pustej tablicy.', hint: 'Zwykła kolejka oddaje od najmniejszej, więc wypełniaj wynik od końca. Obejdzie się bez komparatora.', solution: imp('Arrays', 'PriorityQueue') + `static int[] sortDescending(int[] arr) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : arr) pq.offer(n);
    int[] sorted = new int[arr.length];
    for (int i = sorted.length - 1; i >= 0; i--) sorted[i] = pq.poll();
    return sorted;
}

public static void main(String[] args) {
    System.out.println(Arrays.toString(sortDescending(new int[]{ 8, 3, 6, 1, 9, 2 }))); // [9, 8, 6, 3, 2, 1]
    System.out.println(Arrays.toString(sortDescending(new int[0])));                    // []
}` },
    14: { prompt: 'Dwie posortowane tablice: {1, 4, 7, 10} i {2, 3, 8, 9, 11}. Scal je w jedną posortowaną, używając PriorityQueue.', hint: 'Wrzuć wszystko do jednej kolejki i przelej do wyniku. Dwa wskaźniki byłyby tu szybsze, ale to ćwiczenie kolejki.', solution: imp('Arrays', 'PriorityQueue') + `public static void main(String[] args) {
    int[] a = {1, 4, 7, 10}, b = {2, 3, 8, 9, 11};
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : a) pq.offer(n);
    for (int n : b) pq.offer(n);
    int[] merged = new int[a.length + b.length];
    for (int i = 0; i < merged.length; i++) merged[i] = pq.poll();
    System.out.println(Arrays.toString(merged)); // [1, 2, 3, 4, 7, 8, 9, 10, 11]
}` },
    15: { prompt: 'Lista {"a","b","c","a","c","c","d","b","a","a"}. Policz słowa w mapie, a potem przez PriorityQueue wypisz 2 najczęstsze.', hint: 'Do kolejki wrzuć wpisy mapy. Porównanie po wartości malejąco: Map.Entry.comparingByValue(Comparator.reverseOrder()).', solution: imp('Comparator', 'HashMap', 'List', 'Map', 'PriorityQueue') + `public static void main(String[] args) {
    Map<String, Integer> counts = new HashMap<>();
    for (String w : List.of("a", "b", "c", "a", "c", "c", "d", "b", "a", "a")) counts.merge(w, 1, Integer::sum);

    PriorityQueue<Map.Entry<String, Integer>> pq =
        new PriorityQueue<>(Map.Entry.comparingByValue(Comparator.reverseOrder()));
    pq.addAll(counts.entrySet());
    for (int i = 0; i < 2 && !pq.isEmpty(); i++) System.out.println(pq.poll()); // a=4, c=3
}` },
    16: { prompt: 'Rekord Employee(name, department, salary). Kolejka: najpierw dział alfabetycznie, w dziale pensja malejąco. Dodaj 5 osób z różnych działów i wypisz w kolejności poll().', hint: 'comparing(Employee::department), a dalej thenComparing z odwróconym comparingDouble. Nie dawaj reversed() na końcu, bo odwróci też działy.', solution: imp('Comparator', 'PriorityQueue') + `record Employee(String name, String department, double salary) { }

public static void main(String[] args) {
    PriorityQueue<Employee> pq = new PriorityQueue<>(
        Comparator.comparing(Employee::department)
                  .thenComparing(Comparator.comparingDouble(Employee::salary).reversed()));
    pq.offer(new Employee("Ewa", "IT", 8000));
    pq.offer(new Employee("Adam", "HR", 6000));
    pq.offer(new Employee("Beata", "IT", 9500));
    pq.offer(new Employee("Cezary", "Sprzedaż", 7000));
    pq.offer(new Employee("Dawid", "HR", 6500));
    while (!pq.isEmpty()) System.out.println(pq.poll()); // Dawid, Adam, Beata, Ewa, Cezary
}` },
    17: { prompt: 'PriorityQueue<int[]>, gdzie każda tablica to para {wartość, waga}. Najlżejsze mają wychodzić pierwsze. Dodaj kilka par i wypisz w kolejności poll().', hint: 'Tablice nie umieją się porównywać same, więc komparator jest konieczny: comparingInt(pair -> pair[1]).', solution: imp('Arrays', 'Comparator', 'PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(pair -> pair[1]));
    pq.offer(new int[]{ 100, 5 });
    pq.offer(new int[]{ 200, 2 });
    pq.offer(new int[]{ 300, 8 });
    pq.offer(new int[]{ 400, 1 });
    while (!pq.isEmpty()) System.out.print(Arrays.toString(pq.poll()) + " "); // [400, 1] [200, 2] [100, 5] [300, 8]
    System.out.println();
}` },
    18: { prompt: 'Masz PriorityQueue<Integer> z liczbami {5, 1, 4, 2, 3}. Utwórz drugą z tymi samymi elementami, ale od największych. Porównaj kolejność poll().', hint: 'new PriorityQueue<>(original) przejęłoby stary porządek. Utwórz kolejkę z odwróconym komparatorem i użyj addAll(original).', solution: imp('Comparator', 'List', 'PriorityQueue') + `static void drain(PriorityQueue<Integer> pq) {
    while (!pq.isEmpty()) System.out.print(pq.poll() + " ");
    System.out.println();
}

public static void main(String[] args) {
    PriorityQueue<Integer> original = new PriorityQueue<>(List.of(5, 1, 4, 2, 3));
    PriorityQueue<Integer> reversed = new PriorityQueue<>(Comparator.reverseOrder());
    reversed.addAll(original);
    drain(original); // 1 2 3 4 5
    drain(reversed); // 5 4 3 2 1
}` },
    19: { prompt: 'Harmonogram: kolejka zadań (1 = najpilniejsze) z trzema zadaniami na start. Pięć razy zabierz najpilniejsze i wypisz je. Po co drugim dodaj nowe z losowym priorytetem (Random z ziarnem 7).', hint: 'Przed użyciem wyniku poll() sprawdź, czy kolejka nie jest pusta.', solution: imp('Comparator', 'PriorityQueue', 'Random') + `record Task(String name, int priority) { }

public static void main(String[] args) {
    PriorityQueue<Task> queue = new PriorityQueue<>(Comparator.comparingInt(Task::priority));
    queue.offer(new Task("Start1", 2));
    queue.offer(new Task("Start2", 4));
    queue.offer(new Task("Start3", 1));

    Random random = new Random(7);
    for (int i = 1; i <= 5 && !queue.isEmpty(); i++) {
        System.out.println("Wykonuję: " + queue.poll());
        if (i % 2 == 0) {
            Task added = new Task("Nowe" + i, random.nextInt(5) + 1);
            queue.offer(added);
            System.out.println("  Dodano: " + added);
        }
    }
}` },
    20: { prompt: 'Tablica {7, 10, 4, 3, 20, 15} i k=3. Znajdź trzecią co do wielkości liczbę bez sortowania całej tablicy.', hint: 'Zostaw w kolejce 3 największe. Najmniejsza z nich, czyli peek(), to odpowiedź.', solution: imp('PriorityQueue') + `public static void main(String[] args) {
    int[] arr = {7, 10, 4, 3, 20, 15};
    int k = 3;
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : arr) {
        pq.offer(n);
        if (pq.size() > k) pq.poll();
    }
    System.out.println(pq.peek()); // 10, bo większe są tylko 20 i 15
}` },
    21: { prompt: 'Trzy posortowane listy: {1,4,5}, {1,3,4}, {2,6}. Scal je w jedną posortowaną, trzymając w kolejce najwyżej po jednym elemencie z każdej listy.', hint: 'W kolejce trzymaj trójki {wartość, numer listy, miejsce na liście}. Po zabraniu trójki dołóż następny element z tej samej listy.', solution: imp('ArrayList', 'Comparator', 'List', 'PriorityQueue') + `static List<Integer> merge(List<List<Integer>> lists) {
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
    for (int i = 0; i < lists.size(); i++)
        if (!lists.get(i).isEmpty()) pq.offer(new int[]{ lists.get(i).get(0), i, 0 });

    List<Integer> merged = new ArrayList<>();
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        merged.add(top[0]);
        List<Integer> source = lists.get(top[1]);
        int next = top[2] + 1;
        if (next < source.size()) pq.offer(new int[]{ source.get(next), top[1], next });
    }
    return merged;
}

public static void main(String[] args) {
    System.out.println(merge(List.of(List.of(1, 4, 5), List.of(1, 3, 4), List.of(2, 6)))); // [1, 1, 2, 3, 4, 4, 5, 6]
}` },
    22: { prompt: 'Mapa dróg: punkt -> lista par {sąsiad, długość}. Algorytmem Dijkstry znajdź najkrótszą drogę z punktu 1 do wszystkich pozostałych. W kolejce trzymaj pary {punkt, odległość od startu}.', hint: 'Zawsze bierz najbliższy punkt. Gdy ten sam punkt wyjdzie z kolejki drugi raz, pomiń go: krótsza droga była pierwsza.', solution: imp('Comparator', 'HashMap', 'List', 'Map', 'PriorityQueue') + `static Map<Integer, Integer> shortest(Map<Integer, List<int[]>> graph, int source) {
    Map<Integer, Integer> done = new HashMap<>(); // punkt -> ostateczna odległość
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[1]));
    pq.offer(new int[]{ source, 0 });
    while (!pq.isEmpty()) {
        int[] current = pq.poll();
        if (done.putIfAbsent(current[0], current[1]) != null) continue; // ten punkt był już bliżej
        for (int[] road : graph.getOrDefault(current[0], List.of()))
            if (!done.containsKey(road[0])) pq.offer(new int[]{ road[0], current[1] + road[1] });
    }
    return done;
}

public static void main(String[] args) {
    Map<Integer, List<int[]>> graph = Map.of(
        1, List.of(new int[]{ 2, 4 }, new int[]{ 3, 1 }),
        2, List.of(new int[]{ 4, 1 }),
        3, List.of(new int[]{ 2, 1 }, new int[]{ 4, 5 }),
        4, List.of());
    System.out.println(shortest(graph, 1)); // {1=0, 2=2, 3=1, 4=3}: do 2 bliżej przez 3
}` },
    23: { prompt: 'Klasa MedianFinder z metodami addNum(int) i findMedian(). Mniejszą połowę liczb trzymaj w kolejce od największych, a większą w kolejce od najmniejszych. Sprawdź na 5, 15, 1, 3, 8.', hint: 'Po każdym dodaniu wyrównaj rozmiary. Mediana leży na szczytach obu kolejek.', solution: imp('Comparator', 'PriorityQueue') + `class MedianFinder {
    private final PriorityQueue<Integer> lower = new PriorityQueue<>(Comparator.reverseOrder());
    private final PriorityQueue<Integer> upper = new PriorityQueue<>();

    void addNum(int num) {
        lower.offer(num);
        upper.offer(lower.poll()); // największa z mniejszych przechodzi wyżej
        if (upper.size() > lower.size()) lower.offer(upper.poll());
    }
    double findMedian() {
        if (lower.isEmpty()) throw new IllegalStateException("Brak liczb");
        if (lower.size() > upper.size()) return lower.peek();
        return ((double) lower.peek() + upper.peek()) / 2;
    }
}

public static void main(String[] args) {
    MedianFinder finder = new MedianFinder();
    for (int n : new int[]{ 5, 15, 1, 3, 8 }) {
        finder.addNum(n);
        System.out.print(finder.findMedian() + " "); // 5.0 10.0 5.0 4.0 5.0
    }
    System.out.println();
}` },
    24: { prompt: 'Lista {"i","love","leetcode","i","love","coding"} i k=3. Zwróć 3 najczęstsze słowa, od najczęstszego. Przy remisie wcześniejsze w alfabecie jest lepsze. W kolejce trzymaj najwyżej 3 wpisy.', hint: 'Na szczycie ma stać najgorsze słowo, bo ono odpada: najrzadsze, a przy remisie dalsze w alfabecie. Na końcu odwróć wynik.', solution: imp('ArrayList', 'Collections', 'HashMap', 'List', 'Map', 'PriorityQueue') + `static List<String> topWords(List<String> words, int k) {
    Map<String, Integer> counts = new HashMap<>();
    for (String w : words) counts.merge(w, 1, Integer::sum);

    PriorityQueue<Map.Entry<String, Integer>> worstFirst = new PriorityQueue<>((a, b) -> {
        int byCount = a.getValue().compareTo(b.getValue());
        return byCount != 0 ? byCount : b.getKey().compareTo(a.getKey()); // alfabet na odwrót
    });
    for (Map.Entry<String, Integer> entry : counts.entrySet()) {
        worstFirst.offer(entry);
        if (worstFirst.size() > k) worstFirst.poll();
    }
    List<String> result = new ArrayList<>();
    while (!worstFirst.isEmpty()) result.add(worstFirst.poll().getKey());
    Collections.reverse(result);
    return result;
}

public static void main(String[] args) {
    System.out.println(topWords(List.of("i", "love", "leetcode", "i", "love", "coding"), 3)); // [i, love, coding]
}` },
    25: { prompt: 'Tablica {1,3,-1,-3,5,3,6,7} i okno 3 sąsiednich liczb. Podaj największą liczbę w każdym położeniu okna. W kolejce trzymaj pary {wartość, miejsce} i wyrzucaj ze szczytu te, które wypadły z okna.', hint: 'Usuwanie ze środka kolejki jest wolne. Wystarczy sprawdzić miejsce elementu, gdy dojdzie na szczyt.', solution: imp('ArrayList', 'List', 'PriorityQueue') + `public static void main(String[] args) {
    int[] arr = {1, 3, -1, -3, 5, 3, 6, 7};
    int k = 3;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0])); // największa pierwsza
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < arr.length; i++) {
        pq.offer(new int[]{ arr[i], i });
        while (pq.peek()[1] <= i - k) pq.poll(); // ta liczba jest już poza oknem
        if (i >= k - 1) result.add(pq.peek()[0]);
    }
    System.out.println(result); // [3, 3, 5, 5, 6, 7]
}` },
    26: { prompt: 'Zadania A, A, A, B, B, B. Każde trwa 1 jednostkę, a między dwoma takimi samymi muszą minąć co najmniej 2 jednostki. Policz najkrótszy łączny czas, zawsze wybierając zadanie, którego zostało najwięcej.', hint: 'Po wykonaniu odłóż zadanie do drugiej kolejki razem z chwilą, od której znów wolno je wziąć.', solution: imp('ArrayDeque', 'Comparator', 'HashMap', 'Map', 'PriorityQueue', 'Queue') + `static int totalTime(String tasks, int pause) {
    Map<Character, Integer> counts = new HashMap<>();
    for (char t : tasks.toCharArray()) counts.merge(t, 1, Integer::sum);
    PriorityQueue<Integer> ready = new PriorityQueue<>(Comparator.reverseOrder()); // ile sztuk zostało
    ready.addAll(counts.values());
    Queue<int[]> waiting = new ArrayDeque<>(); // {ile zostało, od kiedy wolno}

    int time = 0;
    while (!ready.isEmpty() || !waiting.isEmpty()) {
        time++;
        if (!waiting.isEmpty() && waiting.peek()[1] <= time) ready.offer(waiting.poll()[0]);
        if (!ready.isEmpty()) {
            int left = ready.poll() - 1;
            if (left > 0) waiting.offer(new int[]{ left, time + pause + 1 });
        } // pusto w ready? ta jednostka to przestój
    }
    return time;
}

public static void main(String[] args) {
    System.out.println(totalTime("AAABBB", 2)); // 8: A B _ A B _ A B
    System.out.println(totalTime("AAABBB", 0)); // 6, bez przestojów
}` },
    27: { prompt: 'Klasa KthLargest(int k, int[] start) z metodą add(int), która zwraca k-tą co do wielkości liczbę spośród wszystkich dotąd dodanych. Dla k=3 i startu {4,5,8,2} dodaj kolejno 3, 5, 10, 9, 4.', hint: 'Trzymaj tylko k największych liczb. Szczyt kolejki to odpowiedź.', solution: imp('PriorityQueue') + `class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> pq = new PriorityQueue<>();

    KthLargest(int k, int[] start) {
        this.k = k;
        for (int n : start) add(n);
    }
    int add(int val) { // zanim zbierze się k liczb, zwraca najmniejszą z nich
        pq.offer(val);
        if (pq.size() > k) pq.poll();
        return pq.peek();
    }
}

public static void main(String[] args) {
    KthLargest third = new KthLargest(3, new int[]{ 4, 5, 8, 2 });
    for (int val : new int[]{ 3, 5, 10, 9, 4 }) System.out.print(third.add(val) + " "); // 4 5 5 8 8
    System.out.println();
}` },
    28: { prompt: 'Ułóż litery napisu tak, by dwie takie same nie stały obok siebie. "aab" daje "aba", a dla "aaab" się nie da: zwróć pusty napis. Użyj kolejki od najczęstszej litery.', hint: 'Użytą literę odłóż na jeden krok i dopiero potem oddaj do kolejki. Jeśli wynik wyjdzie za krótki, rozwiązania nie ma.', solution: imp('Comparator', 'HashMap', 'Map', 'PriorityQueue') + `record Letter(char sign, int left) { }

static String rearrange(String s) {
    Map<Character, Integer> counts = new HashMap<>();
    for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);
    PriorityQueue<Letter> pq = new PriorityQueue<>(Comparator.comparingInt(Letter::left).reversed());
    counts.forEach((c, n) -> pq.offer(new Letter(c, n)));

    StringBuilder result = new StringBuilder();
    Letter resting = null; // litera użyta przed chwilą
    while (!pq.isEmpty()) {
        Letter current = pq.poll();
        result.append(current.sign());
        if (resting != null && resting.left() > 0) pq.offer(resting);
        resting = new Letter(current.sign(), current.left() - 1);
    }
    return result.length() == s.length() ? result.toString() : "";
}

public static void main(String[] args) {
    System.out.println(rearrange("aab"));            // aba
    System.out.println(rearrange("aaab").isEmpty()); // true, nie da się
}` },
    29: { prompt: 'Liny o długościach {4, 3, 2, 6}. Połączenie dwóch kosztuje tyle, ile wynosi suma ich długości. Połącz wszystkie w jedną najtaniej, jak się da, i podaj koszt.', hint: 'Zawsze łącz dwie najkrótsze i oddawaj wynik do kolejki. Długa lina liczy się w koszcie przy każdym kolejnym łączeniu, więc zostaw ją na koniec.', solution: imp('PriorityQueue') + `public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int rope : new int[]{ 4, 3, 2, 6 }) pq.offer(rope);
    int total = 0;
    while (pq.size() > 1) {
        int joined = pq.poll() + pq.poll();
        System.out.println("Nowa lina: " + joined); // 5, 9, 15
        total += joined;
        pq.offer(joined);
    }
    System.out.println("Koszt: " + total); // 29
}` },
    30: { prompt: 'Cztery domy i możliwe kable: dom -> lista par {sąsiad, koszt}. Algorytmem Prima połącz wszystkie domy najmniejszym łącznym kosztem. W kolejce trzymaj pary {koszt, dom}.', hint: 'Zawsze bierz najtańszy kabel, który prowadzi do domu jeszcze niepodłączonego.', solution: imp('Comparator', 'HashSet', 'List', 'Map', 'PriorityQueue', 'Set') + `static int cheapest(Map<Integer, List<int[]>> graph, int start) {
    Set<Integer> connected = new HashSet<>();
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
    pq.offer(new int[]{ 0, start });
    int total = 0;
    while (!pq.isEmpty()) {
        int[] cable = pq.poll();
        if (!connected.add(cable[1])) continue; // ten dom już ma kabel
        total += cable[0];
        for (int[] next : graph.get(cable[1]))
            if (!connected.contains(next[0])) pq.offer(new int[]{ next[1], next[0] });
    }
    if (connected.size() < graph.size()) throw new IllegalArgumentException("Nie da się połączyć wszystkich");
    return total;
}

public static void main(String[] args) {
    Map<Integer, List<int[]>> graph = Map.of(
        1, List.of(new int[]{ 2, 1 }, new int[]{ 3, 4 }),
        2, List.of(new int[]{ 1, 1 }, new int[]{ 3, 2 }, new int[]{ 4, 5 }),
        3, List.of(new int[]{ 1, 4 }, new int[]{ 2, 2 }, new int[]{ 4, 1 }),
        4, List.of(new int[]{ 2, 5 }, new int[]{ 3, 1 }));
    System.out.println(cheapest(graph, 1)); // 4, czyli 1 + 2 + 1
}` },
  },
  quiz: {
    1: Q('B', 'Jak PriorityQueue trzyma elementy w środku?', ['Jako posortowaną listę', 'Jako kopiec', 'Jako kubełki', 'Jako stos'], 'Kopiec pilnuje tylko tego, żeby najmniejszy był na szczycie. To tańsze niż ciągłe sortowanie całości.'),
    2: Q('A', 'W kolejce zgłoszeń stoi awaria i trzy drobiazgi zgłoszone wcześniej. Co wyjdzie pierwsze?', ['Awaria', 'Najstarsze zgłoszenie', 'Najnowsze zgłoszenie', 'Losowe zgłoszenie'], 'Liczy się ważność, a nie czas przyjścia. Według czasu działa zwykła kolejka, np. ArrayDeque.'),
    3: Q('C', 'Co wypisze:', ['5', '8', '2', '3'], 'Bez komparatora pierwszy jest najmniejszy, a nie ostatnio dodany.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>();\npq.offer(5);\npq.offer(2);\npq.offer(8);\nSystem.out.println(pq.poll());')),
    4: Q('B', 'W kolejce jest milion zadań. Ile mniej więcej kroków zajmie poll()?', ['1', '20', '500 000', '1 000 000'], 'Drzewko z milionem elementów ma około 20 pięter, a element schodzi po jednym. To O(log n).'),
    5: Q('B', 'A ile kroków zajmie peek()?', ['20', 'Jeden', 'Milion', 'Zależy od wartości'], 'Najmniejszy stoi na szczycie, więc wystarczy na niego spojrzeć.'),
    6: Q('A', 'Wypisujesz kolejkę pętlą for-each. Czy elementy będą od najważniejszego?', ['Nie ma takiej gwarancji', 'Zawsze', 'Tylko dla liczb', 'Tylko przy komparatorze'], 'Pętla pokazuje układ w kopcu. Kolejność ważności daje dopiero poll().'),
    7: Q('C', 'Jak dostać trzeci element PriorityQueue?', ['pq.get(2)', 'pq[2]', 'Zabrać dwa i zrobić peek()', 'pq.peek(2)'], 'Nie ma numerów, bo znany jest tylko pierwszy. Pracuj na kopii, bo poll() usuwa.'),
    8: Q('A', 'Do zmiennej jakiego typu można przypisać PriorityQueue?', ['Queue', 'List', 'Set', 'Deque'], 'To kolejka, ale nie dwustronna: nie ma metod dla ostatniego elementu.'),
    9: Q('C', 'pq.offer(5), gdy piątka już jest w kolejce. Co się stanie?', ['Zwróci false', 'Rzuci wyjątek', 'Doda drugą i zwróci true', 'Podmieni starą'], 'To nie zbiór, więc powtórki są dozwolone. Obie piątki wyjdą po sobie.'),
    10: Q('B', 'Co wypisze:', ['null null', 'null wyjątek', 'wyjątek null', '0 wyjątek'], 'poll() na pustej kolejce spokojnie oddaje null, a remove() rzuca NoSuchElementException.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>();\nSystem.out.print(pq.poll() + " ");\ntry {\n    System.out.println(pq.remove());\n} catch (NoSuchElementException e) {\n    System.out.println("wyjątek");\n}')),
    11: Q('D', 'Chcesz zawsze dostawać największą liczbę. Jak utworzyć kolejkę?', ['new PriorityQueue<>().reversed()', 'new PriorityQueue<>(true)', 'new MaxQueue<>()', 'new PriorityQueue<>(Comparator.reverseOrder())'], 'Kolejka dalej bierze „najmniejszy”, tylko porównanie jest odwrócone.'),
    12: Q('A', 'Co wypisze:', ['50 30', '50 10', '10 30', '30 50'], 'Po zabraniu 50 na szczyt wchodzi następna największa.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>(Comparator.reverseOrder());\npq.addAll(List.of(30, 50, 10));\nSystem.out.println(pq.poll() + " " + pq.peek());')),
    13: Q('D', 'Lekarze przyjmują od najstarszego pacjenta. Jaki komparator?', ['comparing(Pacjent::nazwisko)', 'comparingInt(Pacjent::wiek)', 'naturalOrder()', 'comparingInt(Pacjent::wiek).reversed()'], 'Bez reversed() pierwszy wszedłby najmłodszy, bo ma najmniejszą liczbę lat.'),
    14: Q('A', 'Co wypisze:', ['fig', 'banana', 'apple', 'kiwi'], 'Kolejka porównuje długości, więc pierwszy jest najkrótszy napis, a nie pierwszy w alfabecie.', M('', 'PriorityQueue<String> pq = new PriorityQueue<>(Comparator.comparingInt(String::length));\npq.addAll(List.of("banana", "kiwi", "fig", "apple"));\nSystem.out.println(pq.peek());')),
    15: Q('A', 'Nie podajesz komparatora. Co musi umieć twoja klasa Zadanie?', ['Implementować Comparable', 'Mieć pole priority', 'Mieć hashCode()', 'Być rekordem'], 'Kolejka zawoła compareTo(). Sama nazwa pola nic jej nie mówi.'),
    16: Q('D', 'compareTo() porównuje priorytety rosnąco. Które zadanie wyjdzie pierwsze?', ['Z priorytetem 5', 'Dodane pierwsze', 'Dodane ostatnie', 'Z priorytetem 1'], 'Najmniejsza liczba wygrywa. Dlatego 1 zwykle oznacza „najpilniejsze”.'),
    17: Q('D', 'Klasa ma compareTo(), a kolejka dostała komparator. Kto decyduje?', ['compareTo()', 'Oba po trochu', 'Nikt, będzie wyjątek', 'Komparator'], 'Jego podałeś dla tej jednej kolejki, więc ma pierwszeństwo. compareTo() działa dalej gdzie indziej.'),
    18: Q('C', 'Jedna kolejka układa zadania po terminie, druga po pilności. Jak to zrobić?', ['Dwa razy napisać compareTo()', 'Użyć dwóch klas Zadanie', 'Dać każdej inny komparator', 'Nie da się'], 'compareTo() w klasie jest tylko jedno. Komparatorów może być dowolnie wiele.'),
    19: Q('B', 'Co wypisze:', ['1', '5', '3', '4'], 'reversed() odwraca porównanie, więc pierwszy jest najwyższy numer.', M('record Zadanie(int priorytet) { }', 'PriorityQueue<Zadanie> pq = new PriorityQueue<>(\n        Comparator.comparingInt(Zadanie::priorytet).reversed());\npq.offer(new Zadanie(3));\npq.offer(new Zadanie(5));\npq.offer(new Zadanie(1));\nSystem.out.println(pq.poll().priorytet());')),
    20: Q('A', 'Dwa zadania mają ten sam priorytet, a ma wygrać starsze. Co dopisać do komparatora?', ['thenComparing(Zadanie::czasZgloszenia)', 'reversed()', 'Nic, starsze zawsze wygrywa', 'comparing(null)'], 'Przy remisie kolejka nie patrzy na czas dodania. Trzeba jej to powiedzieć.'),
    21: Q('A', 'W kolejce jest milion elementów. Jak działa contains(x)?', ['Ogląda je po kolei', 'Idzie prosto do x', 'Sprawdza tylko szczyt', 'Schodzi 20 pięter'], 'Kopiec nie mówi, w której gałęzi szukać. Gdy pytasz często, trzymaj obok HashSet.'),
    22: Q('C', 'Klient odwołał zgłoszenie ze środka kolejki. Dlaczego pq.remove(zgloszenie) jest wolne?', ['Sortuje całą kolejkę', 'Tworzy kopię', 'Musi je najpierw znaleźć', 'Czeka na inne'], 'Samo wyjęcie jest szybkie, ale szukanie może objąć wszystkie elementy.'),
    23: Q('A', 'Co da pq.toArray()?', ['Elementy tak, jak leżą w kopcu', 'Elementy posortowane', 'Tylko pierwszy element', 'Pustą tablicę'], 'Chcesz porządku? Potem posortuj tablicę tym samym komparatorem.'),
    24: Q('A', 'Czym w PriorityQueue różni się add() od offer()?', ['Niczym', 'add() wstawia na koniec', 'offer() jest wolniejsze', 'add() pomija powtórki'], 'Element i tak trafia tam, gdzie wynika z porównania. Różnica pojawia się w kolejkach z limitem miejsc.'),
    25: Q('D', 'Kolejka z limitem miejsc jest pełna. Co zrobi offer()?', ['Rzuci wyjątek', 'Usunie pierwszy element', 'Powiększy kolejkę', 'Zwróci false'], 'add() w tej sytuacji rzuci wyjątek. PriorityQueue limitu nie ma, więc nigdy na to nie trafisz.'),
    26: Q('D', 'Co wypisze:', ['30 10 50 20', '10 20 30 50', '50 30 20 10', '10 20 50 30'], 'println pokazuje układ kopca. Pierwszy jest najmniejszy, ale 50 stoi przed 30.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(30, 10, 50, 20));\nfor (int n : pq) System.out.print(n + " ");\nSystem.out.println();')),
    27: Q('C', 'Chcesz wypisać zgłoszenia od najważniejszego i zachować kolejkę. Jak?', ['for-each po kolejce', 'println(kolejka)', 'poll() w pętli na kopii', 'poll() w pętli na oryginale'], 'Ostatni sposób wypisze dobrze, ale zostawi pustą kolejkę.'),
    28: Q('A', 'Po wypisaniu raportu kolejka zadań jest pusta. Co się stało?', ['Raport użył poll()', 'Raport użył peek()', 'for-each usuwa elementy', 'Kolejka się zamknęła'], 'poll() zabiera to, co pokazuje. Raport powinien dostać kopię.'),
    29: Q('B', 'Kolejka układa od największych. Co da new PriorityQueue<>(kolejka)?', ['Kopię od najmniejszych', 'Kopię od największych', 'Pustą kolejkę', 'Błąd kompilacji'], 'Kopiowany jest także komparator. Z listy powstałaby kolejka od najmniejszych.'),
    30: Q('C', 'Po pq.clear() wołasz pq.offer(7). Co zwróci peek()?', ['null', 'Wyjątek', '7', '0'], 'Kolejka jest opróżniona, a nie zepsuta. Komparator też zostaje.'),
    31: Q('B', 'Szukasz 10 najlepszych wyników z miliona. Która liczba powinna stać na szczycie małej kolejki?', ['Najlepsza z dziesięciu', 'Najsłabsza z dziesięciu', 'Ostatnio dodana', 'Średnia'], 'To ona ma odpaść, gdy pojawi się coś lepszego. Dlatego używasz zwykłej kolejki od najmniejszych.'),
    32: Q('D', 'A gdy szukasz 10 najtańszych lotów? Jaka kolejka?', ['Od najtańszych', 'Dowolna', 'Od najkrótszych', 'Od najdroższych'], 'Odpaść ma najdroższy z dziesiątki, więc to on musi stać na szczycie.'),
    33: Q('D', 'Jak posortować liczby samą PriorityQueue?', ['Wrzucić i wypisać println', 'Wrzucić i zrobić for-each', 'Wrzucić dwa razy', 'Wrzucić i zabierać przez poll()'], 'Każde poll() daje następną najmniejszą. Na tym pomyśle opiera się sortowanie przez kopcowanie.'),
    34: Q('A', 'Wrzucasz n liczb do kolejki i wszystkie zabierasz. Ile to pracy?', ['O(n log n)', 'O(n)', 'O(n²)', 'O(1)'], 'n razy schodzisz po drzewku o wysokości log n. Tyle samo co zwykłe sortowanie listy.'),
    35: Q('D', 'Masz całą listę od razu i chcesz ją raz wypisać rosnąco. Co jest najprostsze?', ['PriorityQueue i poll()', 'Dwie kolejki', 'Stos', 'Posortować listę'], 'Kolejka opłaca się, gdy elementy dochodzą w trakcie zabierania.'),
    36: Q('D', 'Scalasz 5 posortowanych list. Po co w kolejce przy liczbie zapisywać numer listy?', ['Żeby sortować po numerze', 'Żeby pominąć powtórki', 'Żeby policzyć listy', 'Żeby wiedzieć, skąd wziąć następną'], 'Po zabraniu liczby dokładasz kolejną z tej samej listy. Dzięki temu w kolejce jest najwyżej 5 elementów.'),
    37: Q('C', 'Mapa dróg: z każdego miasta kilka dróg, każda ma długość. Jaki typ?', ['List<Integer>', 'Map<String, Integer>', 'Map<String, List<Droga>>', 'Set<String>'], 'Droga trzyma cel i długość. Druga opcja pomieści tylko jedną liczbę na miasto.'),
    38: Q('B', 'Nawigacja szuka najkrótszej trasy. Który punkt sprawdza jako następny?', ['Najdawniej znaleziony', 'Najbliższy od startu', 'Najdalszy od startu', 'Losowy'], 'Do najbliższego nie dotrzesz już krócej, bo każdy objazd idzie przez punkty dalsze. To pomysł Dijkstry.'),
    39: Q('C', 'Znalazłeś krótszą drogę do punktu, który już czeka w kolejce. Jak zwykle się to robi?', ['Sortuje się kolejkę', 'Zmienia się pole starego wpisu', 'Dodaje się nowy wpis, stary pomija później', 'Zaczyna się od nowa'], 'Lepszy wpis wyjdzie wcześniej. Gdy stary dojdzie do głosu, punkt jest już załatwiony.'),
    40: Q('A', 'Skąd log w koszcie algorytmu Dijkstry z PriorityQueue?', ['Z offer() i poll()', 'Z peek()', 'Z mapy sąsiadów', 'Z wypisywania'], 'Każdą drogę można raz wrzucić do kolejki i raz zabrać, a obie operacje schodzą po drzewku.'),
    41: Q('C', 'Mediana to środkowa liczba. Liczby wciąż dochodzą. Ile kolejek wystarczy, by mieć ją pod ręką?', ['Jedna', 'Trzy', 'Dwie', 'Tyle, ile liczb'], 'Jedna trzyma mniejszą połowę, druga większą. Środek jest tam, gdzie się stykają.'),
    42: Q('D', 'Mniejsza połowa to 1, 3, 5. Która liczba ma być na szczycie jej kolejki?', ['1', '3', 'Dowolna', '5'], 'Sąsiaduje ze środkiem. Dlatego ta kolejka jest odwrócona: od największej.'),
    43: Q('A', 'Po dodaniu liczby mniejsza połowa ma 5 elementów, a większa 3. Co zrobić?', ['Przenieść jedną do większej', 'Nic', 'Usunąć jedną', 'Posortować obie'], 'Połowy mogą różnić się najwyżej o jeden. Inaczej szczyt przestaje być środkiem.'),
    44: Q('D', 'Mniejsza połowa: 1, 3, 5. Większa: 8, 15. Jaka jest mediana?', ['8', '6.5', '3', '5'], 'Liczb jest pięć, więc środkowa leży na szczycie liczniejszej połowy.'),
    45: Q('D', 'Trzy najczęstsze słowa w książce. Jaki plan jest dobry?', ['Sama PriorityQueue słów', 'Sama HashMap', 'HashSet i sortowanie słów', 'Policzyć w HashMap, wybrać przez PriorityQueue'], 'Mapa zna liczby, ale nie wie, która jest największa. Kolejka wybierze najlepsze bez sortowania wszystkiego.'),
    46: Q('C', 'Mała kolejka trzyma 3 najczęstsze słowa. Dwa mają po 2 wystąpienia, a wcześniejsze w alfabecie jest lepsze. Które ma stać bliżej szczytu?', ['Wcześniejsze w alfabecie', 'Krótsze', 'Dalsze w alfabecie', 'Bez znaczenia'], 'Na szczycie stoi to, co odpada pierwsze, czyli gorsze.'),
    47: Q('C', 'Wybierasz 10 najlepszych z miliona. Czemu kolejka 10-elementowa wygrywa z sortowaniem?', ['Nie porównuje liczb', 'Omija połowę danych', 'Schodzi po malutkim drzewku', 'Działa w wielu wątkach'], 'Ma najwyżej 4 piętra zamiast 20. Poza tym w pamięci jest 10 liczb, a nie milion.'),
    48: Q('C', 'Największa temperatura z ostatnich 7 dni. Co zapisać w kolejce obok temperatury?', ['Nic', 'Sumę', 'Numer dnia', 'Średnią'], 'Po nim poznasz, że rekord jest już za stary i trzeba go wyrzucić.'),
    49: Q('C', 'Stary pomiar leży gdzieś w środku kolejki. Kiedy najlepiej go usunąć?', ['Od razu przez remove(x)', 'Nigdy', 'Gdy dojdzie na szczyt', 'Po posortowaniu'], 'W środku nikomu nie szkodzi, a szukanie go kosztuje. Na szczycie wystarczy jedno poll().'),
    50: Q('B', 'Zostało: A trzy razy, B raz. Takie same nie mogą iść po sobie. Od czego zacząć?', ['Od B', 'Od A', 'Bez znaczenia', 'Od przerwy'], 'Tego, czego jest najwięcej, najtrudniej potem upchnąć. Dlatego kolejka wybiera najliczniejsze.'),
    51: Q('C', 'Chcesz połączyć wszystkie domy kablem jak najtaniej. Który algorytm to robi?', ['Dijkstry', 'BFS', 'Prima', 'Sortowanie bąbelkowe'], 'Dijkstra szuka najkrótszej drogi z jednego miejsca, a to co innego niż najtańsza cała sieć.'),
    52: Q('B', 'Co Prim wkłada do kolejki jako „koszt”, a czego Dijkstra tak nie liczy?', ['Drogę od startu', 'Cenę samego jednego kabla', 'Liczbę domów', 'Numer domu'], 'Dijkstra dodaje całą drogę od startu. Dla sieci kabli liczy się tylko cena następnego odcinka.'),
    53: Q('C', 'Liny 2, 3, 10. Łączenie kosztuje sumę długości. Które połączyć najpierw?', ['2 i 10', '3 i 10', '2 i 3', 'Bez znaczenia'], 'Koszt: 5, potem 15, razem 20. Zaczynając od 3 i 10, zapłacisz 13 + 15 = 28.'),
    54: Q('A', 'Dlaczego po połączeniu dwóch lin wynik wraca do kolejki?', ['Też trzeba go połączyć', 'Żeby go policzyć', 'Żeby kolejka nie była pusta', 'Żeby odwrócić kolejność'], 'Nowa lina konkuruje z resztą. Może się okazać, że nie jest już jedną z dwóch najkrótszych.'),
    55: Q('B', 'Układasz „aaabb” tak, by takie same litery nie stały obok siebie. Jak wybierać kolejną?', ['Alfabetycznie', 'Najliczniejszą, ale inną niż poprzednia', 'Najrzadszą', 'Na przemian dowolne'], 'Wyjdzie „ababa”. Zaczynając od b, dostaniesz „baba” i zostanie „a”, którego nie ma gdzie wstawić.'),
    56: Q('C', 'Właśnie użyłeś litery „a”. Dlaczego nie oddać jej od razu do kolejki?', ['Kolejka jest pełna', 'Zniknęłaby', 'Mogłaby wyjść drugi raz z rzędu', 'Zmieniłaby się w „b”'], 'Dlatego odkładasz ją na jeden krok i oddajesz dopiero po wybraniu następnej.'),
    57: Q('A', 'Dla którego napisu nie da się rozdzielić takich samych liter?', ['aaab', 'aab', 'aabb', 'aaabb'], 'Trzy „a” potrzebują co najmniej dwóch innych liter pomiędzy, a jest jedna.'),
    58: Q('A', 'Kolejka trzyma 3 najlepsze wyniki: 80, 90, 95. Co pokaże peek()?', ['Trzeci wynik, czyli 80', 'Rekord, czyli 95', 'Średnią', 'Drugi wynik, czyli 90'], 'Szczyt to najsłabszy z trójki. Nowy wynik musi pobić właśnie jego, żeby wejść na podium.'),
    59: Q('A', 'Do rankingu top 10 przychodzi nowy wynik. Czy trzeba przeglądać wszystkie poprzednie?', ['Nie, wystarczy ta dziesiątka', 'Tak, od początku', 'Tak, co drugi', 'Nie, wystarczy rekord'], 'Kto wcześniej odpadł, już nie wróci, bo dziesiątka może się tylko poprawiać.'),
    60: Q('A', 'Dodajesz n wyników do kolejki, która trzyma najwyżej k. Ile to pracy?', ['O(n log k)', 'O(n log n)', 'O(n · n)', 'O(k)'], 'Każdy z n wyników schodzi po drzewku, w którym jest tylko k elementów.'),
    61: Q('D', 'Plik ma miliard liczb i nie mieści się w pamięci. Jak znaleźć 5 największych?', ['Wczytać i posortować', 'Nie da się', 'Użyć TreeSet z całością', 'Czytać po jednej i trzymać 5 w kolejce'], 'Reszta danych nie jest potrzebna, więc możesz ją od razu zapominać.'),
    62: Q('B', 'Dwa wątki wołają offer() na jednej PriorityQueue. Czy to bezpieczne?', ['Tak, zawsze', 'Nie', 'Tak, przy liczbach', 'Tak, gdy jest mała'], 'Mogą jednocześnie przestawiać elementy i zepsuć kopiec.'),
    63: Q('A', 'Kilka wątków ma wspólnie brać najpilniejsze zadania. Czego użyć?', ['PriorityBlockingQueue', 'ArrayDeque', 'TreeSet', 'LinkedList'], 'Dodatkowo jej take() poczeka, gdy kolejka jest pusta.'),
    64: Q('A', 'W for-each po kolejce wołasz pq.offer(x). Co grozi?', ['ConcurrentModificationException', 'Nic', 'Błąd kompilacji', 'Posortowanie kolejki'], 'Pętla nie znosi zmian w trakcie. while z poll() tego problemu nie ma i pozwala dokładać.'),
    65: Q('C', 'pq.offer(null). Co się stanie?', ['Doda null na początek', 'Zwróci false', 'NullPointerException', 'Doda null na koniec'], 'null zarezerwowano dla pustej kolejki: to właśnie wtedy zwraca go poll().'),
    66: Q('A', 'Dlaczego kopiec nie wie, co zrobić z null?', ['Nie da się go z niczym porównać', 'Zajmuje za dużo miejsca', 'Jest zawsze najmniejszy', 'Jest zawsze największy'], 'Każdy element musi trafić na właściwe piętro, a do tego trzeba wiedzieć, czy jest mniejszy od rodzica.'),
    67: Q('B', 'Ile elementów pomieści zwykła PriorityQueue?', ['11', 'Ile się zmieści w pamięci', '100', 'Tyle, ile podasz na początku'], 'Tablica w środku rośnie sama, jak w ArrayList. 11 to tylko rozmiar startowy.'),
    68: Q('B', 'new PriorityQueue<Integer>(3). Co oznacza trójka?', ['Pierwszy element', 'Miejsce na start, potem urośnie', 'Najwyżej trzy elementy', 'Trzy najlepsze zostają'], 'Czwarty element wejdzie bez kłopotu. Limitu trzeba pilnować samemu: gdy size() > 3, zrób poll().'),
    69: Q('D', 'Kiedy zamiast PriorityQueue lepszy będzie TreeSet?', ['Gdy są powtórki', 'Gdy bierzesz tylko pierwszy', 'Gdy nie da się porównywać', 'Gdy chcesz też przeglądać po kolei'], 'TreeSet jest cały uporządkowany, ale odrzuca elementy równe w porównaniu.'),
    70: Q('B', 'Co wypisze:', ['1', '3', '2', '5'], 'Powtórki zostają, w odróżnieniu od zbioru.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>();\npq.offer(5);\npq.offer(5);\npq.offer(1);\nSystem.out.println(pq.size());')),
    71: Q('C', 'Co trzyma wpis w kolejce algorytmu Dijkstry?', ['Same nazwy miast', 'Liczbę dróg', 'Miasto i drogę od startu', 'Dwa miasta'], 'Kolejka porównuje drogę, a miasto mówi, dokąd wchodzimy.'),
    72: Q('D', 'Miasto wyszło z kolejki drugi raz. Co robi Dijkstra?', ['Liczy je ponownie', 'Zwiększa drogę', 'Kończy program', 'Pomija je'], 'Za pierwszym razem droga była krótsza, więc drugi wpis niczego nie poprawi.'),
    73: Q('B', 'Prim łączy domy kablem. Kolejka daje kabel do domu, który jest już podłączony. Co zrobić?', ['Podłączyć drugi raz', 'Pominąć go', 'Odłączyć dom', 'Zakończyć'], 'Drugi kabel tylko podniósłby koszt i zrobił pętlę.'),
    74: Q('A', 'Do domu C prowadzą kable za 5 i za 2. Oba są w kolejce. Który zostanie użyty?', ['Za 2, bo wyjdzie pierwszy', 'Za 5, bo dodany pierwszy', 'Oba', 'Żaden'], 'Drogi wpis wyjdzie później i trafi na dom już podłączony. Nie trzeba go wcześniej usuwać.'),
    75: Q('B', 'W kolejce Dijkstry jedno miasto może być kilka razy. Ile razy naprawdę je przetwarzamy?', ['Tyle, ile jest wpisów', 'Raz', 'Dwa razy', 'Ani razu'], 'Pilnuje tego zbiór odwiedzonych. Kolejne wpisy kończą się na continue.'),
    76: Q('C', 'Scalasz posortowane listy A i B. Kolejka oddała 3 z listy A. Co do niej dokładasz?', ['Następny z B', 'Trójkę jeszcze raz', 'Następny z A', 'Nic'], 'Z B jeden już czeka. W kolejce ma być po jednym kandydacie z każdej listy.'),
    77: Q('D', 'Scalasz k list, razem n liczb, z jednym kandydatem na listę. Ile to pracy?', ['O(n · n)', 'O(k)', 'O(n · k · k)', 'O(n log k)'], 'Każda z n liczb raz przechodzi przez kolejkę, a w kolejce jest najwyżej k elementów.'),
    78: Q('D', 'Zadanie po wykonaniu musi odpocząć 2 minuty. Gdzie je trzymać?', ['W tej samej kolejce', 'Na szczycie', 'Nigdzie, można zapomnieć', 'W drugiej kolejce, z godziną powrotu'], 'Gdyby wróciło od razu, mogłoby zostać wybrane za wcześnie.'),
    79: Q('B', 'Zadania A, A, a między nimi 2 minuty przerwy. Każde trwa minutę. Ile to razem?', ['2 minuty', '4 minuty', '3 minuty', '6 minut'], 'A, przerwa, przerwa, A. Po ostatnim zadaniu nie trzeba już czekać.'),
    80: Q('D', 'Jak skrócić bezczynne przerwy między zadaniami A?', ['Robić A dwa razy', 'Czekać krócej', 'Zacząć od przerwy', 'Wstawić w nie inne zadania'], 'A, B, C, A trwa tyle samo co A z dwiema pustymi minutami, a zrobione są dwa zadania więcej.'),
    81: Q('B', 'Czy elementem kolejki może być int[]?', ['Nie, nigdy', 'Tak, z komparatorem', 'Tak, zawsze', 'Tylko jednoelementowa tablica'], 'Tablica nie ma compareTo(), więc musisz powiedzieć, co porównać, np. t -> t[0].'),
    82: Q('D', 'Co wypisze:', ['1', '[1, 2]', 'null', 'Wyjątek'], 'Kod się kompiluje, ale bez komparatora kolejka nie umie porównać tablic. Leci ClassCastException.', M('', 'PriorityQueue<int[]> pq = new PriorityQueue<>();\ntry {\n    pq.offer(new int[]{1, 2});\n    System.out.println(pq.size());\n} catch (ClassCastException e) {\n    System.out.println("Wyjątek");\n}')),
    83: Q('C', 'Co wypisze:', ['7', '1', '9', '3'], 'Porównujemy drugie liczby: 3 i 1. Wygrywa para {9, 1}, a wypisujemy jej pierwszą liczbę.', M('', 'PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(p -> p[1]));\npq.offer(new int[]{7, 3});\npq.offer(new int[]{9, 1});\nSystem.out.println(pq.peek()[0]);')),
    84: Q('D', 'Zamiast int[]{miasto, droga} można użyć rekordu. Co zyskujesz?', ['Kolejka sama się posortuje', 'Komparator jest zbędny', 'Mniej elementów', 'Nazwy zamiast [0] i [1]'], 'Trasa::droga czyta się lepiej niż t[1], a pomylić numer jest łatwo.'),
    85: Q('B', 'Czy do kolejki można wrzucić wpisy z mapy?', ['Nie, tylko klucze', 'Tak, podając komparator', 'Tak, bez komparatora', 'Tylko z TreeMap'], 'Map.Entry nie ma compareTo(), więc kolejka musi wiedzieć, czy porównać klucze, czy wartości.'),
    86: Q('C', 'Map.Entry.comparingByValue(). Który wpis wyjdzie z kolejki pierwszy?', ['Z najmniejszym kluczem', 'Z największą wartością', 'Z najmniejszą wartością', 'Pierwszy dodany'], 'Porównuje wartości rosnąco. Do „najczęstszych” trzeba je odwrócić.'),
    87: Q('B', 'Jak ułożyć wpisy od największej wartości?', ['comparingByValue(max)', 'comparingByValue(Comparator.reverseOrder())', 'comparingByKey()', 'comparingByValue() dwa razy'], 'Tak omijasz też kłopot z typami, który pojawia się przy dopisaniu .reversed().'),
    88: Q('C', 'Jak wrzucić do kolejki całą listę naraz?', ['pq.offer(lista)', 'pq.push(lista)', 'pq.addAll(lista)', 'pq.setAll(lista)'], 'offer(lista) próbowałoby dodać listę jako jeden element.'),
    89: Q('B', 'Metoda przyjmuje Collection<Integer>. Czy dasz jej PriorityQueue?', ['Nie', 'Tak', 'Tak, po zamianie na listę', 'Tylko pustą'], 'Kolejka też jest kolekcją. Uważaj tylko, że metoda zobaczy elementy w układzie kopca.'),
    90: Q('D', 'new PriorityQueue<Integer>(new int[]{5, 3, 1}). Co się stanie?', ['Kolejka od 1', 'Kolejka od 5', 'Pusta kolejka', 'Błąd kompilacji'], 'Tablica nie jest kolekcją. Dodaj liczby w pętli albo podaj List.of(5, 3, 1).'),
    91: Q('B', 'Zgłoszenia ciągle dochodzą, a ty bierzesz najpilniejsze. Co daje PriorityQueue zamiast listy?', ['Mniej pamięci', 'Nie trzeba ciągle sortować', 'Dostęp po numerze', 'Brak powtórek'], 'Po każdym dodaniu porządkuje się tylko jedna ścieżka drzewka, a nie cała lista.'),
    92: Q('D', 'Program pokazuje kolejkę przez println i użytkownicy narzekają na złą kolejność. Co jest nie tak?', ['Komparator jest odwrócony', 'Kolejka jest zepsuta', 'Za mało elementów', 'println pokazuje układ kopca'], 'Kolejka działa dobrze. Do wyświetlenia zabieraj elementy z kopii albo posortuj listę.'),
    93: Q('A', 'W którym zadaniu PriorityQueue pasuje najlepiej?', ['Kolejne zdarzenie według godziny', 'Usuwanie powtórek', 'Szukanie po nazwisku', 'Cofanie ostatniej zmiany'], 'Kolejne opcje to po kolei HashSet, HashMap i stos.'),
    94: Q('D', 'Dodajesz "Zebra", "ananas" i "Kot" bez komparatora. Co wyjdzie pierwsze?', ['Zebra', 'ananas', 'Najkrótsze', 'Kot'], 'Napisy porównują się według kodów znaków, a wielkie litery są przed małymi. „ananas” wyjdzie ostatni.'),
    95: Q('B', 'Zmieniasz priorytet obiektu, który stoi w kolejce. Co się stanie?', ['Sam przejdzie na przód', 'Nic, kolejka tego nie zauważy', 'Wyjątek', 'Obiekt zniknie'], 'Wyjmij go, zmień i dodaj ponownie. Inaczej może wyjść w złym momencie.'),
    96: Q('C', 'Co wypisze:', ['1 3', '1 1', '1 2', '2 1'], 'peek() tylko pokazał jedynkę. Zabrał ją dopiero poll(), więc zostały dwa elementy.', M('', 'PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(3, 1, 2));\npq.peek();\nSystem.out.println(pq.poll() + " " + pq.size());')),
    97: Q('C', 'Chcesz zabrać zadanie tylko wtedy, gdy nadeszła jego godzina. Co wywołasz najpierw?', ['poll()', 'remove()', 'peek()', 'clear()'], 'Sprawdzasz godzinę bez zabierania. Pasuje? Dopiero wtedy poll().'),
    98: Q('B', 'Klasa pochodzi z cudzej biblioteki i nie ma compareTo(). Czy użyjesz jej w kolejce?', ['Nie', 'Tak, z własnym komparatorem', 'Tak, bez niczego', 'Po zmianie biblioteki'], 'Sposób porównania podajesz z zewnątrz, więc klasy nie trzeba ruszać.'),
    99: Q('A', 'Dwa zadania mają priorytet 1 i nic więcej nie porównujesz. Które wyjdzie pierwsze?', ['Tego nie wiadomo', 'Dodane wcześniej', 'Dodane później', 'O krótszej nazwie'], 'Przy remisie kolejka nie obiecuje kolejności przyjścia. Dołóż do komparatora numer zgłoszenia.'),
    100: Q('D', 'Co najlepiej opisuje PriorityQueue?', ['Posortowana lista', 'Zbiór bez powtórek', 'Kolejka według czasu', 'Najważniejszy zawsze pod ręką'], 'O reszcie elementów wiadomo tylko tyle, że nie są ważniejsze od pierwszego.'),
  },
  grafiki: [
    { plik: 'q-min-max', pytania: [3, 11, 12, 13, 16, 19], svg: ['warstwy', { title: 'Liczby 30, 50, 10 w dwóch kolejkach',
      alt: 'Zwykła kolejka oddaje 10, 30, 50, a kolejka z reverseOrder 50, 30, 10.',
      rows: [{ name: 'bez komparatora', desc: 'najmniejsza pierwsza', tag: '10, 30, 50', tone: 'net' }, { name: 'reverseOrder()', desc: 'największa pierwsza', tag: '50, 30, 10', tone: 'host' }], note: 'To kolejność wychodzenia przez poll().' }] },
    { plik: 'q-foreach', pytania: [6, 23, 26, 27, 92], svg: ['warstwy', { title: 'Jak leżą w środku liczby 10, 20, 50, 30',
      alt: 'Na szczycie 10, pod nim 20 i 50, a pod 20 leży 30. Czytanie po piętrach daje 10, 20, 50, 30.',
      rows: [{ name: 'szczyt', desc: 'najmniejsza ze wszystkich', tag: '10', tone: 'ok' }, { name: 'piętro niżej', desc: 'obie nie mniejsze od 10', tag: '20 i 50', tone: 'net' }, { name: 'na dole', desc: 'pod 20, więc nie mniejsza od 20', tag: '30', tone: 'host' }], note: 'for-each czyta piętrami, dlatego 50 wypada przed 30.' }] },
    { plik: 'q-koszt', pytania: [4, 5, 21, 22], svg: ['warstwy', { title: 'Milion elementów: ile kroków?',
      alt: 'peek to jeden krok, offer i poll najwyżej około 20, a contains i remove konkretnego elementu do miliona.',
      rows: [{ name: 'peek()', desc: 'patrzy na szczyt', tag: '1', tone: 'ok' }, { name: 'offer(), poll()', desc: 'jedna ścieżka w drzewku', tag: 'do ok. 20', tone: 'ok' }, { name: 'contains(x)', desc: 'przegląda elementy', tag: 'do 1 000 000', tone: 'no' }, { name: 'remove(x)', desc: 'najpierw musi znaleźć', tag: 'do 1 000 000', tone: 'no' }], note: 'Kolejka jest szybka tylko na szczycie.' }] },
    { plik: 'q-top', pytania: [31, 47, 58, 59, 60, 61], svg: ['przeplyw', { title: 'Trzy najlepsze: 80, 95, 60, 90, 70',
      alt: 'Po trzech wynikach kolejka ma 60, 80, 95. Wynik 90 wypycha 60, a wynik 70 sam odpada.',
      steps: [{ code: '80, 95, 60', lines: ['jest miejsce', 'szczyt: 60'], tone: 'net' }, { code: 'plus 90', lines: ['czterech za dużo', 'odpada 60'], tone: 'host' }, { code: 'plus 70', lines: ['czterech za dużo', 'odpada 70'], tone: 'host' }, { code: 'zostają', lines: ['80, 90, 95', 'szczyt: 80'], tone: 'ok' }], note: 'Na szczycie zawsze stoi najsłabszy z trójki.' }] },
    { plik: 'q-mediana', pytania: [41, 42, 43, 44], svg: ['warstwy', { title: 'Liczby 5, 15, 1, 3, 8 w dwóch kolejkach',
      alt: 'Mniejsza połowa to 1, 3, 5 ze szczytem 5, większa to 8 i 15 ze szczytem 8. Mediana to 5.',
      rows: [{ name: 'mniejsza połowa', desc: '1, 3, 5, kolejka od największej', tag: 'szczyt 5', tone: 'net' }, { name: 'większa połowa', desc: '8, 15, kolejka od najmniejszej', tag: 'szczyt 8', tone: 'host' }, { name: 'mediana', desc: 'szczyt liczniejszej połowy', tag: '5', tone: 'ok' }], note: 'Przy równych połowach mediana to średnia obu szczytów.' }] },
    { plik: 'q-scalanie', pytania: [36, 76, 77], svg: ['przeplyw', { title: 'Scalanie A = 1, 4 oraz B = 2, 3',
      alt: 'Kolejka zaczyna z 1 z listy A i 2 z listy B. Po zabraniu jedynki dochodzi 4 z A, po zabraniu dwójki 3 z B.',
      steps: [{ code: '1(A), 2(B)', lines: ['zabierz 1', 'dołóż 4 z A'], tone: 'net' }, { code: '2(B), 4(A)', lines: ['zabierz 2', 'dołóż 3 z B'], tone: 'net' }, { code: '3(B), 4(A)', lines: ['zabierz 3', 'B pusta'], tone: 'net' }, { code: '4(A)', lines: ['zabierz 4', 'razem 1 2 3 4'], tone: 'ok' }], note: 'W kolejce jest najwyżej po jednej liczbie z każdej listy.' }] },
    { plik: 'q-dijkstra', pytania: [38, 39, 71, 72, 75], svg: ['warstwy', { title: 'Do B prosto 4 km, a przez C 1 + 1 km',
      alt: 'Najpierw wychodzi C z drogą 1, potem B z drogą 2, a stary wpis B z drogą 4 jest pomijany.',
      rows: [{ name: 'C, 1 km', desc: 'najbliższe, odkrywa B za 1 + 1', tag: 'wychodzi 1.', tone: 'ok' }, { name: 'B, 2 km', desc: 'nowy, krótszy wpis', tag: 'wychodzi 2.', tone: 'ok' }, { name: 'B, 4 km', desc: 'stary wpis, B już załatwione', tag: 'pomiń', tone: 'brak' }], note: 'Starego wpisu nie trzeba szukać ani usuwać.' }] },
    { plik: 'q-liny', pytania: [53, 54], svg: ['warstwy', { title: 'Liny 2, 3, 10: dwie kolejności łączenia',
      alt: 'Najkrótsze najpierw kosztuje 5 plus 15, czyli 20. Najdłuższe najpierw kosztuje 13 plus 15, czyli 28.',
      rows: [{ name: 'najpierw 2 i 3', desc: '5, potem 5 + 10 = 15', tag: 'razem 20', tone: 'ok' }, { name: 'najpierw 3 i 10', desc: '13, potem 13 + 2 = 15', tag: 'razem 28', tone: 'no' }], note: 'Długa lina połączona wcześnie jest liczona dwa razy.' }] },
    { plik: 'q-remis', pytania: [20, 95, 99], svg: ['warstwy', { title: 'Czego kolejka sama nie zrobi',
      alt: 'Przy remisie nie zachowa kolejności przyjścia, po zmianie pola nie przestawi elementu, nie pilnuje też limitu.',
      rows: [{ name: 'remis', desc: 'dodaj thenComparing z numerem zgłoszenia', tag: 'nie wiadomo kto', tone: 'host' }, { name: 'zmiana pola', desc: 'wyjmij, zmień, dodaj ponownie', tag: 'nie zauważy', tone: 'no' }, { name: 'limit miejsc', desc: 'gdy za dużo, zrób poll()', tag: 'nie pilnuje', tone: 'host' }], note: 'Porównuje tylko przy dodawaniu i zabieraniu.' }] },
  ],
};
