// 03/18 Deque
const M = (klasy, main) => 'import java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Czasem dokładasz i zabierasz tylko z brzegu: cofanie w edytorze, kolejka zadań, historia stron. Do tego służy `Deque`. Najczęściej używana klasa to `ArrayDeque`.' },
    { naglowek: 'Czym jest Deque — i czym NIE jest', nowyNaglowek: 'Czym jest Deque — i czym nie jest', tekst: '`Deque` to kolejka z dwoma końcami: z każdego możesz dodać i z każdego zabrać. Czyta się „dek”, od „double-ended queue”.\n\nTo interfejs, a nie klasa. Obiekt tworzysz z `ArrayDeque` albo `LinkedList`. `Deque` nie daje dostępu po numerze: nie ma tu `get(3)`.' },
    { naglowek: 'ArrayDeque jako talia kart, z której można dobierać z obu stron', nowyNaglowek: 'Deque jak talia kart', tekst: 'Kartę możesz położyć na wierzchu albo wsunąć pod spód. Zabrać też możesz z wierzchu albo ze spodu. Środka nie ruszasz.' },
    { naglowek: 'Jeden interfejs, dwie role naraz', nowyNaglowek: 'Stos i kolejka w jednym', tekst: 'Zabierasz zawsze z przodu. O tym, co wyjdzie pierwsze, decyduje miejsce dodawania.\n\n- Stos: dodajesz z przodu, więc wychodzi ostatnio dodany. Jak sterta talerzy.\n- Kolejka: dodajesz z tyłu, więc wychodzi dodany najwcześniej. Jak ludzie do kasy.', kod: `Deque<Integer> stos = new ArrayDeque<>();
stos.push(1);
stos.push(2);
stos.push(3);
System.out.println(stos + " -> " + stos.pop());        // [3, 2, 1] -> 3

Queue<Integer> kolejka = new ArrayDeque<>();
kolejka.offer(1);
kolejka.offer(2);
kolejka.offer(3);
System.out.println(kolejka + " -> " + kolejka.poll()); // [1, 2, 3] -> 1`, grafika: { plik: 'stos-kolejka', svg: ['warstwy', {
      title: 'Dodajesz 1, 2, 3 i zabierasz jeden element',
      alt: 'Po push 1, 2, 3 w środku jest 3 2 1 i pop daje 3. Po offer 1, 2, 3 jest 1 2 3 i poll daje 1.',
      rows: [{ name: 'push 1, 2, 3', desc: 'każdy kolejny staje z przodu', tag: '3 2 1', tone: 'vio' }, { name: 'pop()', desc: 'z przodu: ostatnio dodany', tag: '3', tone: 'vio' }, { name: 'offer 1, 2, 3', desc: 'każdy kolejny staje z tyłu', tag: '1 2 3', tone: 'net' }, { name: 'poll()', desc: 'z przodu: dodany najwcześniej', tag: '1', tone: 'net' }],
      note: 'pop() i poll() biorą z tego samego końca. Różni je dodawanie.' }] } },
    { naglowek: 'Podstawowe operacje Deque', nowyNaglowek: 'Oba końce', tekst: '`First` to przód, `Last` to tył. `add` dodaje, `peek` podgląda, `poll` zabiera.', kod: `Deque<String> d = new ArrayDeque<>();
d.addFirst("B");
d.addFirst("A");
d.addLast("C");
System.out.println(d);             // [A, B, C]

System.out.println(d.peekFirst()); // A, zostaje
System.out.println(d.pollLast());  // C, zabrane
System.out.println(d);             // [A, B]` },
    { naglowek: 'Praktyczny przypadek: sprawdzanie palindromu', nowyNaglowek: 'Praktyka: czy słowo czyta się tak samo od tyłu', tekst: 'Bierz po jednej literze z obu końców. Jeśli choć jedna para się różni, słowo nie jest palindromem.', kod: `String slowo = "kajak";
Deque<Character> litery = new ArrayDeque<>();
for (char c : slowo.toCharArray()) litery.addLast(c);

boolean takieSamo = true;
while (takieSamo && litery.size() > 1) {
    takieSamo = litery.pollFirst().equals(litery.pollLast());
}
System.out.println(slowo + ": " + takieSamo); // kajak: true` },
    { naglowek: 'Co dzieje się przy push()/pop() (Deque jako stos)', nowyNaglowek: 'Ile nazw, tyle samo operacji', tekst: 'Stos i kolejka mają własne nazwy metod, ale to te same operacje na końcach:\n\n- `push(x)` to `addFirst(x)`,\n- `pop()` to `removeFirst()`,\n- `offer(x)` to `offerLast(x)`, a `add(x)` to `addLast(x)`,\n- `poll()` to `pollFirst()`,\n- `peek()` to `peekFirst()`.\n\nW jednym kodzie trzymaj się jednego zestawu nazw. `push` razem z `pop` mówi czytelnikowi: to jest stos.' },
    { naglowek: 'ArrayDeque zamiast przestarzałej klasy Stack', nowyNaglowek: 'A klasa Stack?', tekst: '`Stack` jest z pierwszych lat Javy. Każda jej metoda zakłada blokadę dla wątków, choć zwykle nie jest potrzebna. Pozwala też wkładać elementy w środek, bo dziedziczy po `Vector`, a to psuje pomysł stosu.\n\nUwaga przy zamianie: pętla po `Stack` idzie od spodu, a po `ArrayDeque` od wierzchu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Cofnij i ponów: dwa stosy.\n- Przycisk „wstecz” w przeglądarce.\n- Sprawdzanie, czy nawiasy się domykają.\n- Kolejka zadań do zrobienia.\n- Ostatnie N pomiarów, z których liczysz średnią.' },
    { naglowek: 'Pułapka: add()/remove() rzucają wyjątek tam, gdzie oczekiwano null', nowyNaglowek: 'Pułapka: wyjątek albo null', tekst: 'Każda operacja ma dwie wersje:\n\n- `removeFirst`, `getFirst`, `pop`: na pustej strukturze rzucają `NoSuchElementException`,\n- `pollFirst`, `peekFirst`, `poll`, `peek`: zwracają `null`.\n\nGdy pusta kolejka to normalna sprawa, bierz drugą grupę. Gdy oznacza błąd w programie, pierwszą.\n\nPonieważ `null` znaczy „pusto”, `ArrayDeque` nie pozwala go dodać.', grafika: { plik: 'dwie-rodziny', svg: ['warstwy', {
      title: 'Pusta kolejka: co zrobi metoda?',
      alt: 'getFirst, removeFirst i pop rzucają wyjątek na pustej kolejce, a peekFirst, pollFirst i poll dają null.',
      rows: [{ name: 'getFirst()', desc: 'pokaż pierwszy', tag: 'wyjątek', tone: 'no' }, { name: 'peekFirst()', desc: 'pokaż pierwszy', tag: 'null', tone: 'ok' }, { name: 'removeFirst()', desc: 'zabierz pierwszy; pop() tak samo', tag: 'wyjątek', tone: 'no' }, { name: 'pollFirst()', desc: 'zabierz pierwszy; poll() tak samo', tag: 'null', tone: 'ok' }],
      note: 'Wersje z Last zachowują się tak samo.' }] } },
    { naglowek: 'removeFirst() zamiast pollFirst() na potencjalnie pustej kolejce', nowyNaglowek: 'removeFirst() na pustej kolejce', tekst: 'Brak zadań to zwykła sytuacja, a program się zatrzymuje.', kod: `Deque<String> zadania = new ArrayDeque<>();
String nastepne = zadania.removeFirst(); // NoSuchElementException` },
    { naglowek: 'Naprawa: pollFirst() zwraca null zamiast rzucać wyjątek', nowyNaglowek: 'Naprawa: pollFirst()', tekst: 'Sprawdź wynik i idź dalej.', kod: `Deque<String> zadania = new ArrayDeque<>();
String nastepne = zadania.pollFirst();
if (nastepne == null) {
    System.out.println("Nie ma nic do zrobienia");
}` },
    { naglowek: 'Kiedy ArrayDeque, kiedy LinkedList jako Deque', nowyNaglowek: 'Co wybrać', tekst: '- Stos lub kolejka: `ArrayDeque`.\n- Dostęp po numerze: `ArrayList`.\n- Najważniejszy element ma wychodzić pierwszy: `PriorityQueue`.\n- Kilka wątków: `ConcurrentLinkedDeque` albo `LinkedBlockingDeque`.\n\n`LinkedList` też jest `Deque`, ale na każdy element tworzy osobny obiekt. Rzadko warto po nią sięgać.' },
    { naglowek: 'Katalog metod: Deque / ArrayDeque', nowyNaglowek: 'Metody Deque', tekst: 'Przód i tył (najpierw wersja z wyjątkiem, potem z `null` lub `false`):\n- dodaj: `addFirst` / `offerFirst`, `addLast` / `offerLast`,\n- podejrzyj: `getFirst` / `peekFirst`, `getLast` / `peekLast`,\n- zabierz: `removeFirst` / `pollFirst`, `removeLast` / `pollLast`.\n\nW `ArrayDeque` zawsze jest miejsce, więc `addLast` i `offerLast` działają tak samo. Różnią się w kolejkach z limitem.\n\nInne:\n- `contains(x)`: przegląda po kolei,\n- `removeFirstOccurrence(x)`, `removeLastOccurrence(x)`: usuń jedną wartość,\n- `descendingIterator()`: przejdź od tyłu,\n- `reversed()`: widok od tyłu, od Javy 21.', kod: `Deque<Integer> d = new ArrayDeque<>(List.of(1, 2, 3, 2, 1));

d.removeFirstOccurrence(2);
System.out.println(d);            // [1, 3, 2, 1]
d.removeLastOccurrence(1);
System.out.println(d);            // [1, 3, 2]
System.out.println(d.reversed()); // [2, 3, 1]` },
    { naglowek: 'Podsumowanie', tekst: '`Deque` pozwala dodawać i zabierać z obu końców. `push` i `pop` robią z niej stos, `offer` i `poll` kolejkę. Na co dzień używaj `ArrayDeque`. Gdy może być pusto, wybieraj metody zwracające `null`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Do pustej ArrayDeque dodaj: "B" z przodu, "C" z tyłu, "A" z przodu, "D" z tyłu. Wypisz wynik.', hint: 'addFirst() stawia z przodu, addLast() z tyłu.', solution: imp('ArrayDeque', 'Deque') + `public static void main(String[] args) {
    Deque<String> deque = new ArrayDeque<>();
    deque.addFirst("B");
    deque.addLast("C");
    deque.addFirst("A");
    deque.addLast("D");
    System.out.println(deque); // [A, B, C, D]
}` },
    2: { prompt: 'Dla 10, 20, 30, 40, 50 wypisz getFirst(), getLast(), peekFirst(), peekLast(). Sprawdź, że nic nie ubyło. Potem wyczyść i zawołaj peekFirst() jeszcze raz.', hint: 'get i peek różnią się dopiero na pustej strukturze.', solution: imp('ArrayDeque', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>(List.of(10, 20, 30, 40, 50));
    System.out.println(deque.getFirst() + " " + deque.getLast());   // 10 50
    System.out.println(deque.peekFirst() + " " + deque.peekLast()); // 10 50
    System.out.println(deque.size());      // 5
    deque.clear();
    System.out.println(deque.peekFirst()); // null, getFirst() rzuciłoby wyjątek
}` },
    3: { prompt: 'Dla a, b, c, d, e zabieraj na przemian z przodu i z tyłu, aż nic nie zostanie. Po każdym kroku wypisz zabrany element i resztę.', hint: 'Zmienna boolean pamięta, z której strony teraz bierzesz.', solution: imp('ArrayDeque', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<String> deque = new ArrayDeque<>(List.of("a", "b", "c", "d", "e"));
    boolean front = true;
    while (!deque.isEmpty()) {
        String taken = front ? deque.pollFirst() : deque.pollLast();
        System.out.println(taken + " " + deque);
        front = !front;
    }
    // kolejno: a, e, b, d, c
}` },
    4: { prompt: 'Na pustej ArrayDeque zawołaj removeFirst() i złap wyjątek. Potem zawołaj pollFirst() i wypisz wynik.', hint: 'Wyjątek to NoSuchElementException.', solution: imp('ArrayDeque', 'Deque', 'NoSuchElementException') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>();
    try {
        deque.removeFirst();
    } catch (NoSuchElementException e) {
        System.out.println(e.getClass().getSimpleName()); // NoSuchElementException
    }
    System.out.println(deque.pollFirst()); // null
}` },
    5: { prompt: 'Użyj Deque jako stosu: push 1, 2, 3. Wypisz stos i peek(), a potem dwa razy pop() razem z tym, co zostało.', hint: 'Na wierzchu leży ostatnio dodany.', solution: imp('ArrayDeque', 'Deque') + `public static void main(String[] args) {
    Deque<Integer> stack = new ArrayDeque<>();
    stack.push(1);
    stack.push(2);
    stack.push(3);
    System.out.println(stack);                     // [3, 2, 1]
    System.out.println(stack.peek());              // 3
    System.out.println(stack.pop() + " " + stack); // 3 [2, 1]
    System.out.println(stack.pop() + " " + stack); // 2 [1]
}` },
    6: { prompt: 'Użyj ArrayDeque jako kolejki: offer Ala, Bob, Ola. Wypisz ją, a potem dwa razy poll() razem z resztą.', hint: 'Pierwszy przyszedł, pierwszy wychodzi.', solution: imp('ArrayDeque', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new ArrayDeque<>();
    queue.offer("Ala");
    queue.offer("Bob");
    queue.offer("Ola");
    System.out.println(queue);                      // [Ala, Bob, Ola]
    System.out.println(queue.poll() + " " + queue); // Ala [Bob, Ola]
    System.out.println(queue.poll() + " " + queue); // Bob [Ola]
}` },
    7: { prompt: 'Dodaj liczby 1–5. Zabieraj je pętlą i licz sumę, aż kolejka będzie pusta. Wypisz sumę, size() i isEmpty().', hint: 'while (!deque.isEmpty()) sum += deque.pollFirst();', solution: imp('ArrayDeque', 'Deque') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>();
    for (int i = 1; i <= 5; i++) deque.addLast(i);
    int sum = 0;
    while (!deque.isEmpty()) sum += deque.pollFirst();
    System.out.println(sum);                                 // 15
    System.out.println(deque.size() + " " + deque.isEmpty()); // 0 true
}` },
    8: { prompt: 'Dla kot, pies, chomik, pies sprawdź contains("pies") i contains("ryba"). Usuń "pies" przez remove() i wypisz, co zostało.', hint: 'remove(obiekt) usuwa tylko pierwszy pasujący i mówi, czy coś usunął.', solution: imp('ArrayDeque', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<String> deque = new ArrayDeque<>(List.of("kot", "pies", "chomik", "pies"));
    System.out.println(deque.contains("pies")); // true
    System.out.println(deque.contains("ryba")); // false
    System.out.println(deque.remove("pies"));   // true
    System.out.println(deque);                  // [kot, chomik, pies]
}` },
    9: { prompt: 'Przejdź po 1–5 od przodu pętlą, a od tyłu na dwa sposoby: descendingIterator() i reversed() z Javy 21.', hint: 'Iterator obsłużysz pętlą while (it.hasNext()).', solution: imp('ArrayDeque', 'Deque', 'Iterator', 'List') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
    for (int n : deque) System.out.print(n + " "); // 1 2 3 4 5
    System.out.println();
    Iterator<Integer> it = deque.descendingIterator();
    while (it.hasNext()) System.out.print(it.next() + " "); // 5 4 3 2 1
    System.out.println();
    System.out.println(deque.reversed()); // [5, 4, 3, 2, 1]
}` },
    10: { prompt: 'Napisz fill(Deque<Integer> d), która dodaje 2 z przodu, 3 z tyłu, 1 z przodu, 4 z tyłu. Wywołaj ją dla ArrayDeque i LinkedList. Potem spróbuj dodać null do obu.', hint: 'Metoda przyjmuje interfejs, więc zadziała dla obu klas. Różnica wyjdzie przy null.', solution: imp('ArrayDeque', 'Deque', 'LinkedList') + `static void fill(Deque<Integer> d) {
    d.addFirst(2);
    d.addLast(3);
    d.addFirst(1);
    d.addLast(4);
    System.out.println(d); // [1, 2, 3, 4]
    try {
        d.add(null);
        System.out.println("null przyjęty");
    } catch (NullPointerException e) {
        System.out.println("null odrzucony");
    }
}

public static void main(String[] args) {
    fill(new ArrayDeque<>()); // null odrzucony
    fill(new LinkedList<>()); // null przyjęty
}` },
    11: { prompt: 'Napisz isPalindrome(String s), która porównuje litery z obu końców Deque. Pomiń spacje i wielkość liter. Sprawdź "kajak", "hello" i "Kobyła ma mały bok".', hint: 'Dodaj tylko litery: Character.isLetter(c), zamienione przez Character.toLowerCase(c).', solution: imp('ArrayDeque', 'Deque') + `static boolean isPalindrome(String s) {
    Deque<Character> chars = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (Character.isLetter(c)) chars.addLast(Character.toLowerCase(c));
    }
    while (chars.size() > 1) {
        if (!chars.pollFirst().equals(chars.pollLast())) return false;
    }
    return true;
}

public static void main(String[] args) {
    System.out.println(isPalindrome("kajak"));              // true
    System.out.println(isPalindrome("hello"));              // false
    System.out.println(isPalindrome("Kobyła ma mały bok")); // true
}` },
    12: { prompt: 'Napisz klasę Browser z metodami visit(strona), back() i forward(). Trzymaj dwa stosy. Nowa strona kasuje to, co było „do przodu”. Sprawdź: home, produkty, koszyk, wstecz, wstecz, dalej, kontakt, dalej.', hint: 'Przy cofaniu obecna strona idzie na stos „do przodu”. Gdy nie ma dokąd wrócić, zostań na miejscu.', solution: imp('ArrayDeque', 'Deque') + `static class Browser {
    private final Deque<String> behind = new ArrayDeque<>();
    private final Deque<String> ahead = new ArrayDeque<>();
    private String current;

    Browser(String start) { current = start; }

    void visit(String page) {
        behind.push(current);
        current = page;
        ahead.clear();
    }

    String back() { return move(behind, ahead); }
    String forward() { return move(ahead, behind); }

    private String move(Deque<String> from, Deque<String> to) {
        if (!from.isEmpty()) {
            to.push(current);
            current = from.pop();
        }
        return current;
    }
}

public static void main(String[] args) {
    Browser browser = new Browser("home");
    browser.visit("produkty");
    browser.visit("koszyk");
    System.out.println(browser.back());    // produkty
    System.out.println(browser.back());    // home
    System.out.println(browser.forward()); // produkty
    browser.visit("kontakt");
    System.out.println(browser.forward()); // kontakt, dalej nic nie ma
}` },
    13: { prompt: 'Odwróć listę 1–5 za pomocą stosu: wrzuć wszystko przez push(), a potem zdejmuj do nowej listy.', hint: 'Ostatnio wrzucony schodzi pierwszy.', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (int n : List.of(1, 2, 3, 4, 5)) stack.push(n);

    List<Integer> reversed = new ArrayList<>();
    while (!stack.isEmpty()) reversed.add(stack.pop());
    System.out.println(reversed); // [5, 4, 3, 2, 1]
}` },
    14: { prompt: 'Napisz isBalanced(String s), która sprawdza nawiasy (), [] i {}. Sprawdź "([{}])", "([)]", "(()" i ")".', hint: 'Na stos wrzucaj nawias, którego oczekujesz na zamknięcie. Na końcu stos musi być pusty.', solution: imp('ArrayDeque', 'Deque') + `static boolean isBalanced(String s) {
    Deque<Character> expected = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        switch (c) {
            case '(' -> expected.push(')');
            case '[' -> expected.push(']');
            case '{' -> expected.push('}');
            case ')', ']', '}' -> {
                if (expected.isEmpty() || expected.pop() != c) return false;
            }
            default -> { }
        }
    }
    return expected.isEmpty();
}

public static void main(String[] args) {
    System.out.println(isBalanced("([{}])")); // true
    System.out.println(isBalanced("([)]"));   // false
    System.out.println(isBalanced("(()"));    // false
    System.out.println(isBalanced(")"));      // false
}` },
    15: { prompt: 'Dla {1, 3, -1, -3, 5, 3, 6, 7} podaj największą liczbę w każdych 3 sąsiednich. Użyj Deque z numerami miejsc, żeby przejść tablicę tylko raz.', hint: 'Z przodu usuń numer, który wypadł z okna. Z tyłu usuń mniejsze od nowej liczby, bo już nigdy nie wygrają. Największa stoi z przodu.', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'List') + `static List<Integer> maxInWindows(int[] nums, int size) {
    Deque<Integer> best = new ArrayDeque<>(); // numery miejsc, liczby malejąco
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        if (!best.isEmpty() && best.peekFirst() <= i - size) best.pollFirst();
        while (!best.isEmpty() && nums[best.peekLast()] <= nums[i]) best.pollLast();
        best.addLast(i);
        if (i >= size - 1) result.add(nums[best.peekFirst()]);
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(maxInWindows(new int[]{ 1, 3, -1, -3, 5, 3, 6, 7 }, 3)); // [3, 3, 5, 5, 6, 7]
}` },
    16: { prompt: 'Podaj najmniejszą liczbę w każdych 3 sąsiednich dla {2, 1, 3, 4, 0, 5}. Sprawdź wynik drugą, prostą metodą z dwiema pętlami.', hint: 'Tym razem z tyłu usuwaj większe od nowej liczby.', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'List') + `static List<Integer> minInWindows(int[] nums, int size) {
    Deque<Integer> best = new ArrayDeque<>();
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        if (!best.isEmpty() && best.peekFirst() <= i - size) best.pollFirst();
        while (!best.isEmpty() && nums[best.peekLast()] >= nums[i]) best.pollLast();
        best.addLast(i);
        if (i >= size - 1) result.add(nums[best.peekFirst()]);
    }
    return result;
}

static List<Integer> simple(int[] nums, int size) {
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i + size <= nums.length; i++) {
        int min = nums[i];
        for (int j = i; j < i + size; j++) min = Math.min(min, nums[j]);
        result.add(min);
    }
    return result;
}

public static void main(String[] args) {
    int[] nums = { 2, 1, 3, 4, 0, 5 };
    System.out.println(minInWindows(nums, 3));                         // [1, 1, 0, 0]
    System.out.println(minInWindows(nums, 3).equals(simple(nums, 3))); // true
}` },
    17: { prompt: 'Dla {-8, 2, 3, -6, 10} i okna 2 podaj pierwszą ujemną liczbę w każdym oknie albo 0, gdy jej nie ma.', hint: 'W Deque trzymaj numery miejsc tylko ujemnych liczb. Z przodu usuwaj te spoza okna.', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'List') + `public static void main(String[] args) {
    int[] nums = { -8, 2, 3, -6, 10 };
    int size = 2;
    Deque<Integer> negatives = new ArrayDeque<>();
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        if (!negatives.isEmpty() && negatives.peekFirst() <= i - size) negatives.pollFirst();
        if (nums[i] < 0) negatives.addLast(i);
        if (i >= size - 1) result.add(negatives.isEmpty() ? 0 : nums[negatives.peekFirst()]);
    }
    System.out.println(result); // [-8, 0, -6, -6]
}` },
    18: { prompt: 'Zamień Deque 10, 20, 30, 40 na tablicę Integer[] i na ArrayList. Z listy odczytaj trzeci element.', hint: 'toArray(new Integer[0]) oraz new ArrayList<>(deque). Sama Deque nie ma get(2).', solution: imp('ArrayDeque', 'ArrayList', 'Arrays', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>(List.of(10, 20, 30, 40));
    Integer[] array = deque.toArray(new Integer[0]);
    List<Integer> list = new ArrayList<>(deque);
    System.out.println(Arrays.toString(array)); // [10, 20, 30, 40]
    System.out.println(list.get(2));            // 30
}` },
    19: { prompt: 'Napisz rotateLeft(deque, n), która n razy przenosi pierwszy element na koniec. Sprawdź 1–5 dla n = 2, n = 12 i pustą kolejkę.', hint: 'Przy 5 elementach 12 przesunięć daje to samo co 2, więc użyj reszty z dzielenia. Na pustej nic nie rób.', solution: imp('ArrayDeque', 'Deque', 'List') + `static void rotateLeft(Deque<Integer> deque, int n) {
    if (deque.isEmpty()) return;
    for (int i = 0; i < n % deque.size(); i++) deque.addLast(deque.pollFirst());
}

public static void main(String[] args) {
    Deque<Integer> a = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
    rotateLeft(a, 2);
    System.out.println(a); // [3, 4, 5, 1, 2]
    Deque<Integer> b = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
    rotateLeft(b, 12);
    System.out.println(b); // [3, 4, 5, 1, 2]
    Deque<Integer> empty = new ArrayDeque<>();
    rotateLeft(empty, 3);
    System.out.println(empty); // []
}` },
    20: { prompt: 'Zwykłe zadania idą na koniec kolejki, a pilne na początek. Dodaj: raport, pilne1, porządki, pilne2. Wypisz kolejność wykonania. Czy pilne wychodzą tak, jak przyszły? Popraw to dwiema kolejkami.', hint: 'addFirst() odwraca kolejność pilnych. Osobna kolejka pilnych zachowa ją.', solution: imp('ArrayDeque', 'Deque', 'Queue') + `public static void main(String[] args) {
    Deque<String> one = new ArrayDeque<>();
    one.addLast("raport");
    one.addFirst("pilne1");
    one.addLast("porządki");
    one.addFirst("pilne2");
    System.out.println(one); // [pilne2, pilne1, raport, porządki]

    Queue<String> urgent = new ArrayDeque<>();
    Queue<String> normal = new ArrayDeque<>();
    normal.offer("raport");
    urgent.offer("pilne1");
    normal.offer("porządki");
    urgent.offer("pilne2");
    while (!urgent.isEmpty() || !normal.isEmpty()) {
        System.out.println(!urgent.isEmpty() ? urgent.poll() : normal.poll());
    }
    // pilne1, pilne2, raport, porządki
}` },
    21: { prompt: 'Rozwiń zapis "3[a]2[bc]" na "aaabcbc". Napisz decode(String s) z dwoma stosami: liczb i zaczętych tekstów. Sprawdź też "2[a3[b]]" i "10[x]".', hint: 'Przy [ odłóż liczbę i dotychczasowy tekst na stosy. Przy ] powtórz bieżący tekst i doklej go do odłożonego.', solution: imp('ArrayDeque', 'Deque') + `static String decode(String s) {
    Deque<Integer> counts = new ArrayDeque<>();
    Deque<String> before = new ArrayDeque<>();
    StringBuilder current = new StringBuilder();
    int number = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) {
            number = number * 10 + (c - '0');
        } else if (c == '[') {
            counts.push(number);
            before.push(current.toString());
            number = 0;
            current = new StringBuilder();
        } else if (c == ']') {
            String repeated = current.toString().repeat(counts.pop());
            current = new StringBuilder(before.pop()).append(repeated);
        } else {
            current.append(c);
        }
    }
    return current.toString();
}

public static void main(String[] args) {
    System.out.println(decode("3[a]2[bc]")); // aaabcbc
    System.out.println(decode("2[a3[b]]"));  // abbbabbb
    System.out.println(decode("10[x]"));     // xxxxxxxxxx
}` },
    22: { prompt: 'Dla każdej liczby z {4, 5, 2, 10, 8} znajdź najbliższą większą po prawej albo -1.', hint: 'Na stosie czekają numery miejsc bez odpowiedzi. Nowa większa liczba jest odpowiedzią dla wszystkich mniejszych z wierzchu.', solution: imp('ArrayDeque', 'Arrays', 'Deque') + `static int[] nextGreater(int[] nums) {
    int[] result = new int[nums.length];
    Arrays.fill(result, -1);
    Deque<Integer> waiting = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!waiting.isEmpty() && nums[waiting.peek()] < nums[i]) {
            result[waiting.pop()] = nums[i];
        }
        waiting.push(i);
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(Arrays.toString(nextGreater(new int[]{ 4, 5, 2, 10, 8 }))); // [5, 10, 10, -1, -1]
}` },
    23: { prompt: 'W zapisie ONP działanie stoi za liczbami: "5 3 + 2 *" to (5 + 3) * 2. Napisz evaluate(String s) dla + - * /. Sprawdź "5 3 + 2 *", "10 4 -" i błędne "5 +".', hint: 'Liczbę wrzuć na stos. Przy działaniu zdejmij dwie: najpierw drugą, potem pierwszą.', solution: imp('ArrayDeque', 'Deque', 'NoSuchElementException') + `static int evaluate(String s) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (String token : s.split(" ")) {
        if (!"+-*/".contains(token)) {
            stack.push(Integer.parseInt(token));
            continue;
        }
        int b = stack.pop();
        int a = stack.pop();
        stack.push(switch (token) {
            case "+" -> a + b;
            case "-" -> a - b;
            case "*" -> a * b;
            default -> a / b;
        });
    }
    int result = stack.pop();
    if (!stack.isEmpty()) throw new IllegalArgumentException("Za dużo liczb: " + s);
    return result;
}

public static void main(String[] args) {
    System.out.println(evaluate("5 3 + 2 *")); // 16
    System.out.println(evaluate("10 4 -"));    // 6
    try {
        evaluate("5 +");
    } catch (NoSuchElementException e) {
        System.out.println("Za mało liczb");
    }
}` },
    24: { prompt: 'Pamiętaj 3 ostatnio używane numery. use(n) przenosi numer na początek, a gdy brakuje miejsca, usuwa ostatni. Sprawdź 1, 2, 3, 1, 4, 5. Wypisuj stan po każdym.', hint: 'remove(Object) przyjmuje obiekt i usuwa pierwszy pasujący. Zwraca false, gdy takiego nie było.', solution: imp('ArrayDeque', 'Deque') + `static class Recent {
    private final Deque<Integer> order = new ArrayDeque<>();
    private final int limit;

    Recent(int limit) { this.limit = limit; }

    void use(Integer n) {
        order.remove(n);
        order.addFirst(n);
        if (order.size() > limit) order.removeLast();
    }

    @Override public String toString() { return order.toString(); }
}

public static void main(String[] args) {
    Recent recent = new Recent(3);
    for (int n : new int[]{ 1, 2, 3, 1, 4, 5 }) {
        recent.use(n);
        System.out.println(n + " " + recent);
    }
    // 1 [1], 2 [2, 1], 3 [3, 2, 1], 1 [1, 3, 2], 4 [4, 1, 3], 5 [5, 4, 1]
}` },
    25: { prompt: 'Posortowane 1–7 ułóż na przemian: najmniejszy, największy, drugi najmniejszy, drugi największy itd.', hint: 'Bierz na zmianę pollFirst() i pollLast().', solution: imp('ArrayDeque', 'ArrayList', 'Deque', 'List') + `public static void main(String[] args) {
    Deque<Integer> deque = new ArrayDeque<>(List.of(1, 2, 3, 4, 5, 6, 7));
    List<Integer> result = new ArrayList<>();
    while (!deque.isEmpty()) {
        result.add(deque.pollFirst());
        if (!deque.isEmpty()) result.add(deque.pollLast());
    }
    System.out.println(result); // [1, 7, 2, 6, 3, 5, 4]
}` },
    26: { prompt: 'Napisz MovingAverage(rozmiar) z metodą next(liczba), która zwraca średnią z ostatnich liczb. Nie sumuj całego okna za każdym razem. Sprawdź rozmiar 3 i liczby 1, 10, 4, 7.', hint: 'Trzymaj sumę w polu typu long. Dodaj nową liczbę i odejmij tę, która wypadła.', solution: imp('ArrayDeque', 'Deque') + `static class MovingAverage {
    private final Deque<Integer> window = new ArrayDeque<>();
    private final int size;
    private long sum;

    MovingAverage(int size) { this.size = size; }

    double next(int value) {
        window.addLast(value);
        sum += value;
        if (window.size() > size) sum -= window.pollFirst();
        return (double) sum / window.size();
    }
}

public static void main(String[] args) {
    MovingAverage average = new MovingAverage(3);
    for (int n : new int[]{ 1, 10, 4, 7 }) System.out.println(average.next(n));
    // 1.0, 5.5, 5.0, 7.0
}` },
    27: { prompt: 'Zmierz czas 1 000 000 push() i pop() na Stack i na ArrayDeque. Powtórz pomiar 5 razy. Czemu pierwszy bywa inny?', hint: 'System.nanoTime() przed i po. Java przyspiesza kod dopiero, gdy go trochę poużywa, więc patrz na ostatnie pomiary.', solution: imp('ArrayDeque', 'Deque', 'Stack') + `static long stackTime(int n) {
    Stack<Integer> stack = new Stack<>();
    long start = System.nanoTime();
    for (int i = 0; i < n; i++) stack.push(i);
    for (int i = 0; i < n; i++) stack.pop();
    return (System.nanoTime() - start) / 1000;
}

static long dequeTime(int n) {
    Deque<Integer> deque = new ArrayDeque<>();
    long start = System.nanoTime();
    for (int i = 0; i < n; i++) deque.push(i);
    for (int i = 0; i < n; i++) deque.pop();
    return (System.nanoTime() - start) / 1000;
}

public static void main(String[] args) {
    for (int i = 1; i <= 5; i++) {
        System.out.println(i + ". Stack " + stackTime(1_000_000)
            + " µs, ArrayDeque " + dequeTime(1_000_000) + " µs");
    }
}` },
    28: { prompt: 'Dwa wątki dodają po 10 000 liczb do jednej kolejki. Sprawdź rozmiar dla ArrayDeque i dla ConcurrentLinkedDeque. Przygotuj się na wyjątek.', hint: 'Wątki uruchamia start(), a czeka się przez join(). ArrayDeque może zgubić elementy albo rzucić ArrayIndexOutOfBoundsException.', solution: imp('ArrayDeque', 'Deque', 'concurrent.ConcurrentLinkedDeque') + `static int fillFromTwoThreads(Deque<Integer> deque) throws InterruptedException {
    Runnable task = () -> {
        try {
            for (int i = 0; i < 10_000; i++) deque.addLast(i);
        } catch (RuntimeException e) {
            System.out.println("Wątek padł: " + e.getClass().getSimpleName());
        }
    };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    return deque.size();
}

public static void main(String[] args) throws InterruptedException {
    System.out.println("ArrayDeque: " + fillFromTwoThreads(new ArrayDeque<>())); // zwykle bzdura, czasem nawet liczba ujemna
    System.out.println("Concurrent: " + fillFromTwoThreads(new ConcurrentLinkedDeque<>())); // 20000
}` },
    29: { prompt: 'Napisz isValid(String s): nawiasy okrągłe muszą się domykać i żadna para nie może być pusta. Sprawdź "(1+2)*(3-4)", "()", "(1+(2*3)" i "2)".', hint: 'Na stos wrzucaj miejsca nawiasów otwierających. Para jest pusta, gdy nawias zamykający stoi tuż za otwierającym.', solution: imp('ArrayDeque', 'Deque') + `static boolean isValid(String s) {
    Deque<Integer> open = new ArrayDeque<>();
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') {
            open.push(i);
        } else if (s.charAt(i) == ')') {
            if (open.isEmpty() || open.pop() == i - 1) return false;
        }
    }
    return open.isEmpty();
}

public static void main(String[] args) {
    System.out.println(isValid("(1+2)*(3-4)")); // true
    System.out.println(isValid("()"));          // false
    System.out.println(isValid("(1+(2*3)"));    // false
    System.out.println(isValid("2)"));          // false
}` },
    30: { prompt: 'Graf: 1→2, 1→3, 2→4, 3→5. Odwiedź miejsca od 1 dwa razy: raz z kolejką (wszerz), raz ze stosem (w głąb). Porównaj kolejność.', hint: 'Kod jest ten sam. Zmienia się tylko to, czy sąsiada dodajesz z tyłu, czy z przodu.', solution: imp('ArrayDeque', 'Deque', 'LinkedHashSet', 'List', 'Map', 'Set') + `static Set<Integer> visit(Map<Integer, List<Integer>> graph, int start, boolean asStack) {
    Set<Integer> visited = new LinkedHashSet<>();
    Deque<Integer> todo = new ArrayDeque<>();
    todo.add(start);
    while (!todo.isEmpty()) {
        int node = todo.pollFirst();
        if (!visited.add(node)) continue;
        for (int next : graph.getOrDefault(node, List.of())) {
            if (asStack) todo.addFirst(next);
            else todo.addLast(next);
        }
    }
    return visited;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = Map.of(1, List.of(2, 3), 2, List.of(4), 3, List.of(5));
    System.out.println(visit(graph, 1, false)); // [1, 2, 3, 4, 5]
    System.out.println(visit(graph, 1, true));  // [1, 3, 5, 2, 4]
}` },
  },
  quiz: {
    1: Q('A', 'Czym Deque różni się od zwykłej kolejki?', ['Ma dwa końce do dodawania i zabierania', 'Sama sortuje elementy', 'Nie przyjmuje powtórek', 'Ma stały rozmiar'], 'Zwykła kolejka przyjmuje z tyłu, a wydaje z przodu. Tu każdy koniec robi jedno i drugie.'),
    2: Q('D', 'Metoda przyjmuje Queue<String>. Czy podasz jej ArrayDeque<String>?', ['Nie, to inny typ', 'Tylko pustą', 'Tylko po zamianie na listę', 'Tak'], 'Każda Deque jest też Queue. Metoda zobaczy po prostu mniej możliwości.'),
    3: Q('B', 'new Deque<>() się nie kompiluje. Co wpisać?', ['new Queue<>()', 'new ArrayDeque<>()', 'new Deque()', 'new Stack<>()'], 'Deque to interfejs, a obiekt trzeba zrobić z klasy. Queue też jest interfejsem.'),
    4: Q('C', 'Potrzebujesz zwykłego stosu w jednym wątku. Po co sięgniesz?', ['Stack', 'LinkedList', 'ArrayDeque', 'PriorityQueue'], 'Jest szybka i lekka. Stack zostaje w starym kodzie.'),
    5: Q('B', 'Czemu LinkedList zużywa więcej pamięci niż ArrayDeque?', ['Kopiuje każdy element', 'Tworzy osobny obiekt na każdy element', 'Trzyma elementy dwa razy', 'Zapisuje czas dodania'], 'Ten dodatkowy obiekt pamięta sąsiadów. ArrayDeque po prostu wkłada elementy do tablicy.'),
    6: Q('B', 'Co można zrobić z jednej Deque?', ['Mapę i zbiór', 'Stos i kolejkę', 'Listę i mapę', 'Zbiór i stos'], 'Decyduje to, na którym końcu dodajesz.'),
    7: Q('D', 'Którego elementu Deque nie zabierzesz jedną metodą?', ['Pierwszego', 'Ostatniego', 'Każdego się da', 'Trzeciego'], 'Nie ma metod z numerem miejsca. Do tego służy lista.'),
    8: Q('A', 'Co wypisze:', ['[2, 1]', '[1, 2]', '[2]', '[1]'], 'push() stawia element z przodu, więc drugi wyprzedza pierwszy.', M('', 'Deque<Integer> d = new ArrayDeque<>();\nd.push(1);\nd.push(2);\nSystem.out.println(d);')),
    9: Q('B', 'Nowy klient staje na końcu kolejki. Która metoda?', ['push()', 'addLast()', 'addFirst()', 'peekLast()'], 'push() i addFirst() wpuściłyby go przed wszystkich.'),
    10: Q('A', 'Dodajesz dwa razy „Ala”. Ile razy będzie w Deque?', ['2', '1', '0', 'Będzie wyjątek'], 'To nie zbiór. Powtórki pomija tylko Set, np. HashSet.'),
    11: Q('A', 'Kolejka ma limit 1 miejsca i jest pełna. Co zrobi addLast()?', ['Rzuci wyjątek', 'Zwróci false', 'Usunie pierwszy element', 'Powiększy limit'], 'To IllegalStateException. ArrayDeque limitu nie ma, ale ma go np. LinkedBlockingDeque.'),
    12: Q('C', 'Ta sama pełna kolejka. Co zrobi offerLast()?', ['Rzuci wyjątek', 'Zwróci null', 'Zwróci false', 'Usunie ostatni'], 'Możesz sprawdzić wynik i np. spróbować później.'),
    13: Q('B', 'Stos cofania jest pusty, a użytkownik klika „cofnij”. Co zrobi pop()?', ['Zwróci null', 'Rzuci wyjątek', 'Zwróci pusty napis', 'Nic'], 'To NoSuchElementException. Sprawdź najpierw isEmpty() albo użyj pollFirst().'),
    14: Q('A', 'Co wypisze:', ['null 0', '0 0', 'wyjątek', 'null -1'], 'poll na pustej kolejce mówi „nic nie ma” przez null.', M('', 'Deque<Integer> d = new ArrayDeque<>();\ntry {\n    System.out.println(d.pollLast() + " " + d.size());\n} catch (NoSuchElementException e) {\n    System.out.println("wyjątek");\n}')),
    15: Q('A', 'Co zrobi getLast() na pustej Deque?', ['Rzuci wyjątek', 'Zwróci null', 'Zwróci pierwszy element', 'Zwróci 0'], 'get należy do grupy, która uznaje brak elementu za błąd. Łagodniejsza wersja to peekLast().'),
    16: Q('B', 'Chcesz tylko zobaczyć, kto jest następny, a kolejka może być pusta. Co wybierzesz?', ['poll()', 'peek()', 'getFirst()', 'removeFirst()'], 'poll() i removeFirst() by go zabrały, a getFirst() rzuci wyjątek, gdy nikogo nie ma.'),
    17: Q('C', 'Pusta kolejka oznacza, że program ma błąd. Które metody wybrać?', ['peek i poll, bo dają null', 'Dowolne, wynik jest ten sam', 'get i remove, bo rzucą wyjątek', 'contains i size'], 'Błąd wyjdzie od razu w tym miejscu. null mógłby zostać zauważony dopiero dużo dalej.'),
    18: Q('A', 'Z którego końca biorą poll() i peek()?', ['Z przodu', 'Z tyłu', 'Raz z jednego, raz z drugiego', 'Ze środka'], 'To skróty od pollFirst() i peekFirst(). pop() też bierze z przodu.'),
    19: Q('D', 'pop() i poll() zabierają ten sam element. Czym się różnią?', ['Końcem kolejki', 'Szybkością', 'Typem wyniku', 'Zachowaniem na pustej'], 'pop() rzuca wyjątek, poll() zwraca null.'),
    20: Q('C', 'Zabierasz zawsze z przodu. Co zmienia stos w kolejkę?', ['Inna klasa', 'Rozmiar', 'Dodawanie z tyłu zamiast z przodu', 'Kolejność sortowania'], 'Z przodu nowy wyprzedza starych. Z tyłu musi poczekać.'),
    21: Q('C', 'Co wypisze:', ['10', '20', '30', '60'], 'Na wierzchu stosu leży ostatnio dodany.', M('', 'Deque<Integer> stos = new ArrayDeque<>();\nstos.push(10);\nstos.push(20);\nstos.push(30);\nSystem.out.println(stos.pop());')),
    22: Q('B', 'Czemu w nowym kodzie nie używa się klasy Stack?', ['Nie ma pop()', 'Zakłada zbędne blokady i pozwala grzebać w środku', 'Została usunięta z Javy', 'Mieści tylko 100 elementów'], 'Dalej działa, ale ArrayDeque robi to samo lżej.'),
    23: Q('B', 'Co wypisze:', ['B', 'A', 'AB', 'null'], 'offer() dodaje z tyłu, więc A stoi z przodu i wychodzi pierwsze.', M('', 'Queue<String> kolejka = new ArrayDeque<>();\nkolejka.offer("A");\nkolejka.offer("B");\nSystem.out.println(kolejka.poll());')),
    24: Q('A', 'Co wypisze:', ['[3, 1, 2]', '[1, 2, 3]', '[3, 2, 1]', '[2, 1, 3]'], 'Metody stosu i kolejki działają na tym samym obiekcie. push() wstawia 3 na początek.', M('', 'Deque<Integer> d = new ArrayDeque<>();\nd.offer(1);\nd.offer(2);\nd.push(3);\nSystem.out.println(d);')),
    25: Q('D', 'W ArrayDeque jest milion elementów. Ile zwykle trwa pollFirst()?', ['Milion kroków', 'Pół miliona kroków', '20 kroków', 'Tyle co w małej'], 'Przesuwa się tylko znacznik początku. Reszta elementów zostaje na miejscu.'),
    26: Q('C', 'Sprawdzasz „kajak” przez Deque. Które litery porównujesz ze sobą?', ['Sąsiednie', 'Pierwszą z drugą', 'Pierwszą z ostatnią', 'Tylko środkową'], 'Potem drugą z przedostatnią, aż zostanie najwyżej jedna.'),
    27: Q('C', 'Edytor ma „cofnij” i „ponów”. Użytkownik cofnął dwa kroki i zaczął pisać coś nowego. Co ze stosem „ponów”?', ['Zostaje', 'Trafia na stos „cofnij”', 'Trzeba go wyczyścić', 'Odwraca się'], 'Stare kroki nie pasują już do nowej treści.'),
    28: Q('B', 'Szukasz największej liczby w przesuwającym się oknie. Przychodzi 9, a przed nią w oknie jest 4. Co z czwórką?', ['Zostaje na wszelki wypadek', 'Można ją zapomnieć', 'Trzeba ją przesunąć na początek', 'Trzeba ją zsumować'], 'Dziewiątka jest większa i zostanie w oknie dłużej, więc 4 już nigdy nie wygra.'),
    29: Q('C', 'W tym samym zadaniu trzymasz numery miejsc, a nie liczby. Po co?', ['Numery zajmują mniej', 'Liczby są ujemne', 'By wiedzieć, co wypadło z okna', 'By posortować wynik'], 'Samą liczbę odczytasz z tablicy, a po niej nie widać, gdzie stała.'),
    30: Q('A', 'Okno 1000 liczb przesuwa się po milionie. Ile razy każda liczba wejdzie do Deque?', ['Raz', '1000 razy', 'Milion razy', 'Dwa razy na okno'], 'I najwyżej raz z niej wyjdzie. Dlatego cała praca rośnie tylko z liczbą danych, a nie z oknem.'),
    31: Q('C', 'Sprawdzasz nawiasy w „([)]”. Kiedy wykryjesz błąd?', ['Przy pierwszym (', 'Przy [', 'Przy )', 'Dopiero na końcu'], 'Na wierzchu stosu leży [, więc oczekujesz ], a przyszło ).'),
    32: Q('A', 'Rozwijasz „2[a3[b]]”. Po co odkładać na stos to, co już masz?', ['By po wewnętrznym nawiasie do tego wrócić', 'By to usunąć', 'By policzyć litery', 'By odwrócić napis'], 'Po rozwinięciu „bbb” zdejmujesz „a” i składasz „abbb”.'),
    33: Q('B', 'Dla 4, 2, 7 szukasz większej liczby po prawej. Na stosie czekają 4 i 2, przychodzi 7. Co robisz?', ['Zdejmujesz tylko 2', 'Zdejmujesz obie, odpowiedź to 7', 'Wrzucasz 7 i czekasz', 'Czyścisz tablicę'], 'Siódemka jest większa od obu. Dopiero potem sama trafia na stos.'),
    34: Q('B', 'Ile to „10 4 -” w zapisie ONP?', ['-6', '6', '14', '40'], 'Ze stosu pierwsza schodzi 4, czyli druga liczba. Liczysz 10 - 4, a nie odwrotnie.'),
    35: Q('D', 'Pamiętasz 3 ostatnio używane pliki. Plik z listy został znów otwarty. Co zrobić?', ['Nic', 'addLast()', 'removeLast()', 'remove(plik), a potem addFirst(plik)'], 'Bez usunięcia byłby na liście dwa razy.'),
    36: Q('A', 'Bierzesz na zmianę pollFirst() i pollLast() z 1, 2, 3, 4. Jaka kolejność?', ['1, 4, 2, 3', '1, 2, 3, 4', '4, 3, 2, 1', '1, 3, 2, 4'], 'Raz z przodu, raz z tyłu, aż spotkasz się w środku.'),
    37: Q('C', 'Liczysz średnią z 7 ostatnich dni. Przyszedł ósmy pomiar. Co zrobić?', ['addFirst() i pollFirst()', 'Wyczyścić wszystko', 'addLast(), a potem pollFirst()', 'addLast() i pollLast()'], 'Najstarszy stoi z przodu. pollLast() od razu zabrałoby nowy pomiar.'),
    38: Q('B', 'Zamieniasz Stack na ArrayDeque. Co może się zmienić w programie?', ['pop() zwróci inny element', 'Pętla po stosie pójdzie w drugą stronę', 'push() przestanie działać', 'Nic'], 'Stack przegląda od spodu, a ArrayDeque od wierzchu. push() i pop() działają tak samo.'),
    39: Q('B', 'Dwa wątki dodają do ArrayDeque i raz wszystko gra, a raz brakuje elementów. Dlaczego?', ['ArrayDeque ma limit', 'Czasem zapisują w to samo miejsce', 'Wątki dodają te same liczby', 'Komputer jest za wolny'], 'Zależy to od tego, jak wątki trafią na siebie w czasie. Dlatego taki błąd trudno złapać testem.'),
    40: Q('A', 'Odwiedzasz graf wszerz. Którym końcem wchodzą nowi sąsiedzi?', ['Tylnym', 'Przednim', 'Dowolnym', 'Raz tym, raz tym'], 'Muszą poczekać, aż skończysz bliższe miejsca. Z przodu wyszłoby przechodzenie w głąb.'),
    41: Q('A', 'Wołasz contains() tysiące razy na dużej Deque i program zwalnia. Czemu?', ['Przegląda elementy po kolei', 'Sortuje przy każdym pytaniu', 'Kopiuje całą kolejkę', 'Zakłada blokady'], 'Trzymaj obok HashSet z tymi samymi elementami.'),
    42: Q('C', 'Co wypisze:', ['[a, c]', '[a, b, c]', '[a, c, b]', '[a]'], 'remove() z wartością usuwa pierwsze pasujące b, licząc od przodu.', M('', 'Deque<String> d = new ArrayDeque<>(List.of("a", "b", "c", "b"));\nd.remove("b");\nSystem.out.println(d);')),
    43: Q('B', 'Chcesz przejść po Deque od końca i niczego nie usuwać. Jak?', ['pollLast() w pętli', 'descendingIterator() albo reversed()', 'Collections.reverse(d)', 'd.sort()'], 'pollLast() opróżniłoby kolejkę, a Collections.reverse() działa na listach.'),
    44: Q('B', 'for (String s : deque) zaczyna od...', ['Ostatniego', 'Pierwszego', 'Najmniejszego', 'Losowego'], 'Przy stosie oznacza to od wierzchu, czyli od ostatnio dodanego.'),
    45: Q('B', 'Potrzebujesz String[] z Deque<String>. Co wpiszesz?', ['deque.toArray()', 'deque.toArray(new String[0])', '(String[]) deque', 'deque.toString()'], 'Bez argumentu dostajesz Object[]. Java nie wie, jaki typ tablicy ma zrobić.'),
    46: Q('A', 'Masz Deque, a potrzebujesz elementu numer 5. Najprościej?', ['new ArrayList<>(deque).get(5)', 'deque.get(5)', 'deque[5]', 'deque.poll(5)'], 'Jeśli robisz to często, od początku użyj ArrayList.'),
    47: Q('A', 'Gracze siedzą w kole: Ala, Ola, Jan. Ala skończyła turę i siada na końcu. Jaki kod?', ['d.addLast(d.pollFirst())', 'd.addFirst(d.pollLast())', 'd.addLast(d.peekFirst())', 'd.pollFirst()'], 'peekFirst() nie zabiera, więc Ala byłaby w kole dwa razy.'),
    48: Q('D', 'Jak sprawdzić, czy w Deque coś jest?', ['deque == null', 'deque.length > 0', 'deque.getFirst()', '!deque.isEmpty()'], 'Pusta kolejka to dalej istniejący obiekt, a nie null.'),
    49: Q('D', 'W pętli for po Deque wołasz pollLast(). Czego się spodziewać?', ['Zawsze zadziała', 'Usunie wszystko', 'Pętla ruszy od nowa', 'ConcurrentModificationException'], 'Nie zmieniaj kolejki w trakcie przeglądania. Do usuwania weź removeIf() albo pętlę while.'),
    50: Q('C', 'Co wypisze:', ['[null]', '[]', 'wyjątek', 'null'], 'ArrayDeque nie przyjmuje null i rzuca NullPointerException.', M('', 'Deque<String> d = new ArrayDeque<>();\ntry {\n    d.add(null);\n    System.out.println(d);\n} catch (NullPointerException e) {\n    System.out.println("wyjątek");\n}')),
    51: Q('D', 'Czemu ArrayDeque nie pozwala na null?', ['Null zajmuje za dużo miejsca', 'Nie da się go wypisać', 'Bo sortuje elementy', 'Bo null z poll() ma znaczyć „pusto”'], 'Gdyby null mógł być elementem, nie wiedziałbyś, czy kolejka się skończyła.'),
    52: Q('A', 'Zadanie z bazy bywa null. Jak bezpiecznie dodać je do ArrayDeque?', ['if (z != null) d.add(z);', 'd.offer(z);', 'd.push(z);', 'd.addLast(z);'], 'Każda metoda dodająca rzuci wyjątek przy null, także offer().'),
    53: Q('D', 'LinkedList przyjmuje null. Jaki to daje kłopot, gdy używasz jej jako kolejki?', ['Jest wolniejsza', 'Rzuca wyjątek', 'Usuwa null sama', 'Null z poll() ma dwa znaczenia'], 'Albo kolejka jest pusta, albo wyjął się element null. Trzeba pytać isEmpty().'),
    54: Q('A', 'Jeden wątek dodaje do ArrayDeque, a drugi z niej zabiera. Czy to bezpieczne?', ['Nie, trzeba innej klasy albo blokady', 'Tak, bo pracują na różnych końcach', 'Tak, gdy kolejka jest duża', 'Tak, bo poll() zwraca null'], 'Oba końce używają tej samej tablicy i wspólnych znaczników.'),
    55: Q('C', 'Wątek ma czekać, aż w kolejce coś się pojawi. Która klasa to umie?', ['ArrayDeque', 'LinkedList', 'LinkedBlockingDeque', 'Stack'], 'Jej metoda take() zatrzymuje wątek do czasu, aż przyjdzie element.'),
    56: Q('D', 'Robisz stos = new ArrayDeque<>(lista) i zdejmujesz wszystko ze stosu. Co z listą?', ['Będzie pusta', 'Odwróci się', 'Zostanie jeden element', 'Nic, stos ma własną kopię'], 'Konstruktor przepisuje elementy. Potem to dwa osobne zbiory danych.'),
    57: Q('C', 'Chcesz usunąć wszystkie „x” z Deque. Co wpiszesz?', ['d.remove("x")', 'd.removeFirstOccurrence("x")', 'd.removeIf(s -> s.equals("x"))', 'd.pollLast()'], 'Pierwsze dwie usuną tylko jeden element.'),
    58: Q('D', 'Przeszedłeś cały napis „(()” bez błędu. Czemu nawiasy są złe?', ['Jest ich za mało', 'Brakuje [', 'Ostatni jest zamykający', 'Na stosie coś zostało'], 'Jeden nawias nigdy się nie zamknął. Dlatego na końcu trzeba sprawdzić isEmpty().'),
    59: Q('D', 'Do „cofnij” potrzebny jest stos, a nie kolejka. Dlaczego?', ['Stos jest szybszy', 'Stos nie ma limitu', 'Kolejka nie przyjmuje napisów', 'Cofasz najpierw ostatnią zmianę'], 'Kolejka oddałaby najstarszą zmianę, czyli tę, którą chcesz cofnąć na końcu.'),
    60: Q('D', 'Dla tysiąca liczb dwie pętle i stos dają ten sam wynik. Kiedy wybór stosu ma znaczenie?', ['Nigdy', 'Gdy liczby są ujemne', 'Gdy liczby się powtarzają', 'Gdy liczb jest bardzo dużo'], 'Milion liczb to w dwóch pętlach nawet setki miliardów kroków, a ze stosem parę milionów.'),
    61: Q('C', 'W szpitalu najcięższy przypadek ma wejść pierwszy. Co wybrać?', ['ArrayDeque', 'Stos', 'PriorityQueue', 'LinkedList'], 'Deque patrzy tylko na to, kto i gdzie stanął.'),
    62: Q('C', 'Co wypisze:', ['3 1', '1 3', '3 2', '2 3'], 'Z przodu stoi 3, z tyłu 2. Elementy nie są sortowane.', M('', 'Deque<Integer> d = new ArrayDeque<>(List.of(3, 1, 2));\nSystem.out.println(d.peekFirst() + " " + d.peekLast());')),
    63: Q('D', 'Ciągle dodajesz na początek dużej listy ArrayList. Co jest wolne?', ['Sprawdzanie rozmiaru', 'Odczyt pierwszego', 'Nic', 'Przesuwanie wszystkich elementów'], 'ArrayDeque nic nie przesuwa, więc addFirst() jest w niej szybkie.'),
    64: Q('B', 'ArrayDeque też ma w środku tablicę. Jak dodaje na początek bez przesuwania?', ['Tworzy nową tablicę za każdym razem', 'Traktuje tablicę jak koło', 'Zamienia ją na listę', 'Dodaje na końcu i sortuje'], 'Gdy przed początkiem brakuje miejsca, zapisuje na końcu tablicy. Pamięta, gdzie co się zaczyna.'),
    65: Q('D', 'Zmienna ma typ Queue. Czego na niej nie zawołasz?', ['offer()', 'poll()', 'peek()', 'push()'], 'push() jest dopiero w Deque. Gdy chcesz stosu, zadeklaruj zmienną jako Deque.'),
    66: Q('D', 'Queue<String> q = new ArrayDeque<>(); q.pollLast() się nie kompiluje. Dlaczego?', ['Kolejka jest pusta', 'ArrayDeque nie ma pollLast()', 'Brakuje rzutowania na String', 'Typ zmiennej nie zna tej metody'], 'Kompilator patrzy na typ zmiennej, a nie na to, co do niej włożyłeś.'),
    67: Q('A', 'Która klasa ma i get(2), i pollFirst()?', ['LinkedList', 'ArrayDeque', 'ArrayList', 'PriorityQueue'], 'Jest naraz listą i kolejką. Za to get(2) liczy w niej od brzegu, więc daleko trwa długo.'),
    68: Q('C', 'deque.get(0) na ArrayDeque. Co się stanie?', ['Zwróci pierwszy element', 'Zwróci null', 'Błąd kompilacji', 'Wyjątek w trakcie działania'], 'Nie ma takiej metody. Pierwszy element da getFirst() albo peekFirst().'),
    69: Q('D', 'Trzymasz 100 ostatnich wpisów dziennika. Który kod pilnuje limitu?', ['if (d.size() > 100) d.clear();', 'if (d.isEmpty()) d.pollFirst();', 'if (d.size() > 100) d.pollLast();', 'if (d.size() > 100) d.pollFirst();'], 'Nowe dodajesz z tyłu, więc najstarszy stoi z przodu.'),
    70: Q('A', 'Mierzysz czas Stack i ArrayDeque. Czemu pierwszego pomiaru nie traktować poważnie?', ['Java dopiero rozpędza ten kod', 'Zegar startuje od zera', 'Stack jest wtedy pusty', 'Pierwszy zawsze wynosi 0'], 'Często używany kod jest przyspieszany w trakcie działania. Powtórz pomiar kilka razy.'),
    71: Q('C', 'Średnia z ostatnich 1000 liczb. Czemu trzymać gotową sumę?', ['Suma zajmuje mniej niż Deque', 'Bo Deque nie da się zsumować', 'By nie dodawać 1000 liczb za każdym razem', 'By uniknąć ułamków'], 'Wystarczy dodać nową i odjąć tę, która wypadła.'),
    72: Q('B', 'Pilne zadania dodajesz przez addFirst(). Przyszły P1, potem P2. Które wyjdzie pierwsze?', ['P1', 'P2', 'Oba naraz', 'Zwykłe zadanie'], 'Pilne wychodzą od najnowszego. Gdy mają iść po kolei, zrób dla nich osobną kolejkę.'),
    73: Q('C', 'Ile stosów potrzeba do „cofnij” i „ponów”?', ['Żadnego', 'Jeden', 'Dwa', 'Tyle, ile jest zmian'], 'Cofnięta zmiana przechodzi z jednego na drugi, a przy ponowieniu wraca.'),
    74: Q('A', 'Szukasz pustych nawiasów „()”. Co wrzucać na stos?', ['Miejsca nawiasów otwierających', 'Same nawiasy', 'Liczbę nawiasów', 'Długość napisu'], 'Gdy zamykający stoi o 1 dalej niż otwierający, w środku nic nie ma.'),
    75: Q('C', 'Metoda woła samą siebie bardzo głęboko i pada ze StackOverflowError. Jak pomoże Deque?', ['Przyspieszy metodę', 'Usunie powtórki', 'Zastąpi wywołania własnym stosem w pętli', 'Złapie błąd'], 'Stos wywołań jest mały. ArrayDeque leży w zwykłej pamięci i mieści dużo więcej.'),
    76: Q('C', 'Liczysz ONP „5 +”. Skąd weźmie się wyjątek?', ['Plus nie jest liczbą', '5 jest za małe', 'Drugie pop() trafi na pusty stos', 'Napis jest za krótki'], 'Dodawanie potrzebuje dwóch liczb, a była jedna.'),
    77: Q('A', 'Lista ostatnio używanych na Deque działa, ale przy tysiącach wpisów zwalnia. Co wybrać?', ['LinkedHashMap w trybie użycia', 'Drugą Deque', 'Stack', 'PriorityQueue'], 'Tam przeniesienie wpisu na koniec nie wymaga szukania po kolei, jak przy remove(x).'),
    78: Q('B', 'List.of(1, 2, 3) wrzucasz po kolei przez push(). Co da pętla po stosie?', ['1, 2, 3', '3, 2, 1', '1, 3, 2', 'Tylko 3'], 'Każdy kolejny ląduje na wierzchu, a pętla idzie od wierzchu.'),
    79: Q('C', 'Program z dwoma wątkami na ArrayDeque przeszedł test 10 razy. Czy jest poprawny?', ['Tak, 10 razy wystarczy', 'Tak, bo wynik się zgadza', 'Nie, mógł mieć szczęście', 'Nie, bo test był za szybki'], 'Klasa nie obiecuje bezpieczeństwa przy wielu wątkach, więc błąd może wyjść u klienta.'),
    80: Q('A', 'Kolejka zadań na serwerze: wiele wątków dodaje i zabiera. Co wybrać?', ['Klasę z java.util.concurrent', 'ArrayDeque', 'LinkedList', 'Osobną ArrayDeque dla każdego zadania'], 'Np. LinkedBlockingDeque albo ArrayBlockingQueue. Mogą też mieć limit miejsc.'),
    81: Q('B', 'Która para robi dokładnie to samo?', ['push() i addLast()', 'push() i addFirst()', 'pop() i pollLast()', 'offer() i addFirst()'], 'Nazwa push() pochodzi od stosu i mówi czytelnikowi, że chodzi o wierzch.'),
    82: Q('B', 'pop() to inna nazwa dla...', ['pollFirst()', 'removeFirst()', 'removeLast()', 'peekFirst()'], 'pollFirst() zabiera to samo, ale na pustej daje null zamiast wyjątku.'),
    83: Q('D', 'offer(x) dodaje w tym samym miejscu co...', ['push(x)', 'addFirst(x)', 'offerFirst(x)', 'addLast(x)'], 'Czyli z tyłu, jak przystało na kolejkę.'),
    84: Q('A', 'Dodajesz przez add(), a chcesz zabrać najstarszy element. Która metoda?', ['poll()', 'pollLast()', 'peekLast()', 'removeLast()'], 'add() dokłada z tyłu, więc najstarszy stoi z przodu.'),
    85: Q('D', 'Co wypisze:', ['[2, 1]', '[2]', '[1]', '[1, 2]'], 'Samo add() dodaje z tyłu, tak samo jak addLast().', M('', 'Deque<Integer> d = new ArrayDeque<>();\nd.add(1);\nd.add(2);\nSystem.out.println(d);')),
    86: Q('C', 'Która operacja na dużej ArrayDeque jest najwolniejsza?', ['addFirst()', 'pollLast()', 'contains()', 'size()'], 'Musi przejrzeć elementy. Pozostałe dotyczą tylko brzegu albo gotowej liczby.'),
    87: Q('C', 'Każdy gracz ma własny stos kart. Jaki typ?', ['Deque<Gracz>', 'Map<Karta, Gracz>', 'Map<Gracz, Deque<Karta>>', 'Set<Deque>'], 'Deque to zwykły obiekt, więc może być wartością w mapie.'),
    88: Q('A', 'Trzymasz w Deque własne obiekty i wołasz contains(). Co musi mieć klasa?', ['equals()', 'compareTo()', 'toString()', 'Pusty konstruktor'], 'Bez equals() znajdzie tylko dokładnie ten sam obiekt, a nie taki sam.'),
    89: Q('D', 'Co daje d.reversed() z Javy 21?', ['Kopię od końca', 'Odwraca kolejność w d', 'Posortowaną kolejkę', 'Widok tej samej kolejki od końca'], 'Zmiany w d widać w widoku. Kopię zrobisz przez new ArrayDeque<>(d.reversed()).'),
    90: Q('D', 'Co wypisze:', ['true true', 'true false', 'false false', 'false true'], 'ArrayDeque nie porównuje zawartości, tylko to, czy to ten sam obiekt. Listy porównują elementy.', M('', 'Deque<Integer> a = new ArrayDeque<>(List.of(1, 2));\nDeque<Integer> b = new ArrayDeque<>(List.of(1, 2));\nSystem.out.println(a.equals(b) + " "\n        + new ArrayList<>(a).equals(new ArrayList<>(b)));')),
    91: Q('D', 'Które zdanie dobrze opisuje Deque?', ['Lista z numerami', 'Posortowana kolejka', 'Stos z limitem', 'Szybkie dodawanie i zabieranie na brzegach'], 'Gdy potrzebujesz środka albo sortowania, wybierz inną strukturę.'),
    92: Q('C', 'Zmienna nazywa się stos i ma typ Deque. Które metody będą czytelne?', ['offer i poll', 'addLast i pollLast', 'push i pop', 'add i remove'], 'addLast z pollLast też dałoby stos, ale czytelnik musiałby to dopiero rozszyfrować.'),
    93: Q('D', 'Stary kod używa Stack i działa. Co z nim zrobić?', ['Natychmiast usunąć', 'Dodać synchronized', 'Zamienić na TreeSet', 'Zamienić przy okazji, sprawdzając pętle'], 'push() i pop() działają tak samo, ale pętla po ArrayDeque idzie od wierzchu, a po Stack od spodu.'),
    94: Q('B', 'Które metody rzucą wyjątek na pustej Deque?', ['peekFirst() i pollFirst()', 'getFirst() i removeFirst()', 'size() i isEmpty()', 'offer() i add()'], 'Dołącz do nich pop(), bo to inna nazwa removeFirst().'),
    95: Q('A', 'Pętla: while ((z = kolejka.poll()) != null). Czemu działa?', ['poll() daje null, gdy nic nie zostało', 'poll() rzuca wyjątek na końcu', 'kolejka sama staje się null', 'poll() zwraca false'], 'Z remove() ta pętla skończyłaby się wyjątkiem.'),
    96: Q('B', 'Deque w przesuwającym się oknie trzyma liczby malejąco: 9, 5, 2. Przychodzi 6. Co zostanie?', ['9, 5, 2, 6', '9, 6', '6', '9, 6, 5, 2'], 'Z tyłu usuwasz mniejsze od 6, czyli 2 i 5. Potem dodajesz 6.'),
    97: Q('D', 'Dla każdego dnia szukasz pierwszego cieplejszego dnia później. Jaka struktura pomoże?', ['Zbiór dni', 'Mapa miast', 'PriorityQueue', 'Stos dni, które czekają na cieplejszy'], 'Gdy przyjdzie cieplejszy dzień, zdejmujesz ze stosu wszystkie chłodniejsze naraz.'),
    98: Q('B', 'Kolejka ma zawierać też informację „brak danych”. Czego użyć zamiast null?', ['Pustej kolejki', 'Specjalnego obiektu, np. BRAK', 'offer(null)', 'Liczby 0 zawsze'], 'ArrayDeque null odrzuci, a 0 może być prawdziwym pomiarem.'),
    99: Q('D', 'Pracujesz na brzegach, ale raz na jakiś czas potrzebujesz elementu ze środka. Co wybrać?', ['Stack', 'TreeSet', 'PriorityQueue', 'ArrayDeque i czasem kopię do listy'], 'Kopia kosztuje, ale rzadko. LinkedList ma get(), ale też musi iść do środka po kolei.'),
    100: Q('B', 'ArrayDeque czasem dodaje wolniej niż zwykle. Kiedy?', ['Gdy dodajesz z przodu', 'Gdy tablica jest pełna i trzeba większej', 'Gdy element się powtarza', 'Gdy jest pusta'], 'Przenosi wtedy elementy do większej tablicy. Zdarza się to coraz rzadziej, więc średnio jest szybko.'),
  },
  grafiki: [
    { plik: 'q-nazwy', pytania: [9, 18, 19, 65, 81, 82, 83, 84], svg: ['warstwy', { title: 'Różne nazwy, te same miejsca',
      alt: 'push to addFirst z przodu, offer i add to addLast z tyłu, pop, poll i peek działają z przodu.',
      rows: [{ name: 'push(x)', desc: 'to samo co addFirst(x)', tag: 'przód', tone: 'vio' }, { name: 'pop()', desc: 'to samo co removeFirst()', tag: 'przód', tone: 'vio' }, { name: 'offer(x), add(x)', desc: 'to samo co addLast(x)', tag: 'tył', tone: 'net' }, { name: 'poll()', desc: 'to samo co pollFirst()', tag: 'przód', tone: 'net' }, { name: 'peek()', desc: 'to samo co peekFirst()', tag: 'przód', tone: 'brak' }], note: 'Tył obsługują tylko offer(), add() i metody z Last.' }] },
    { plik: 'q-pusta', pytania: [13, 14, 15, 16, 17, 94, 95], svg: ['warstwy', { title: 'Pusta Deque',
      alt: 'pop, getFirst i removeLast rzucają wyjątek. poll, peek i pollLast zwracają null.',
      rows: [{ name: 'pop()', desc: 'brak elementu to błąd', tag: 'wyjątek', tone: 'no' }, { name: 'getFirst()', desc: 'brak elementu to błąd', tag: 'wyjątek', tone: 'no' }, { name: 'poll()', desc: 'brak elementu to zwykła sytuacja', tag: 'null', tone: 'ok' }, { name: 'peek()', desc: 'brak elementu to zwykła sytuacja', tag: 'null', tone: 'ok' }], note: 'Wyjątek to NoSuchElementException.' }] },
    { plik: 'q-stos', pytania: [8, 20, 21, 23, 24, 44, 78, 85], svg: ['warstwy', { title: 'Dodajesz A, potem B, potem C',
      alt: 'Przez push kolejność to C B A i pierwszy wychodzi C. Przez offer to A B C i pierwszy wychodzi A.',
      rows: [{ name: 'push', desc: 'nowy staje z przodu', tag: 'C B A', tone: 'vio' }, { name: 'potem pop()', desc: 'ostatnio dodany', tag: 'C', tone: 'vio' }, { name: 'offer', desc: 'nowy staje z tyłu', tag: 'A B C', tone: 'net' }, { name: 'potem poll()', desc: 'dodany najwcześniej', tag: 'A', tone: 'net' }], note: 'Przód jest po lewej stronie.' }] },
    { plik: 'q-nawiasy', pytania: [31, 58, 74], svg: ['przeplyw', { title: 'Sprawdzanie napisu ([)]',
      alt: 'Otwierający okrągły trafia na stos, potem kwadratowy, a zamykający okrągły nie pasuje do kwadratowego na wierzchu.',
      steps: [{ code: '(', lines: ['na stos', 'stos: ('], tone: 'net' }, { code: '[', lines: ['na stos', 'wierzch: ['], tone: 'net' }, { code: ')', lines: ['na wierzchu jest [', 'nie pasuje'], tone: 'no' }],
      note: 'Gdy wszystko pasuje, sprawdź jeszcze, czy stos jest pusty.' }] },
    { plik: 'q-okno', pytania: [28, 29, 30, 37, 69, 96], svg: ['przeplyw', { title: 'Największa w oknie: przychodzi 6',
      alt: 'W kolejce są 9, 5, 2. Usuwamy z tyłu 2 i 5, bo są mniejsze od 6, i zostaje 9, 6.',
      steps: [{ code: '9 5 2', lines: ['z przodu', 'największa'], tone: 'net' }, { code: '9 5', lines: ['2 < 6', 'pollLast()'], tone: 'host' }, { code: '9', lines: ['5 < 6', 'pollLast()'], tone: 'host' }, { code: '9 6', lines: ['addLast(6)'], tone: 'ok' }],
      note: 'Usunięte są starsze i mniejsze, więc nigdy już nie wygrają.' }] },
    { plik: 'q-cofnij', pytania: [27, 59, 73], svg: ['warstwy', { title: 'Cofnij i ponów to dwa stosy',
      alt: 'Po zmianach A, B, C cofnij oddaje C na stos ponów, ponów przenosi je z powrotem, a nowa zmiana D czyści stos ponów.',
      rows: [{ name: 'zmiany A, B, C', desc: 'cofnij: C B A', tag: 'ponów: pusty', tone: 'net' }, { name: 'cofnij', desc: 'cofnij: B A', tag: 'ponów: C', tone: 'host' }, { name: 'nowa zmiana D', desc: 'cofnij: D B A', tag: 'ponów: pusty', tone: 'ok' }], note: 'Nowa zmiana czyści „ponów”, bo C nie pasuje już do treści.' }] },
    { plik: 'q-wybor', pytania: [4, 7, 22, 46, 55, 61, 68, 80, 99], svg: ['warstwy', { title: 'Co wybrać?',
      alt: 'Stos i kolejka to ArrayDeque, numer miejsca ArrayList, najważniejszy pierwszy PriorityQueue, wiele wątków LinkedBlockingDeque.',
      rows: [{ name: 'stos, kolejka', desc: 'praca na brzegach', tag: 'ArrayDeque', tone: 'ok' }, { name: 'element numer 5', desc: 'dostęp po numerze', tag: 'ArrayList', tone: 'net' }, { name: 'najważniejszy', desc: 'wychodzi przed innymi', tag: 'PriorityQueue', tone: 'vio' }, { name: 'wiele wątków', desc: 'LinkedBlockingDeque i podobne', tag: 'concurrent', tone: 'host' }], note: 'Stack zostaw w starym kodzie.' }] },
    { plik: 'q-kolo', pytania: [5, 25, 63, 64, 100], svg: ['pamiec', null] },
  ],
};
// Koło w tablicy: pokazane jako wiersze, bo wzorzec warstwy jest najczytelniejszy
module.exports.grafiki[7].svg = ['warstwy', { title: 'addFirst(X) do trzech elementów A, B, C',
  alt: 'ArrayList musi przesunąć A, B i C. ArrayDeque zapisuje X w wolnym miejscu tablicy i zmienia znacznik początku.',
  rows: [{ name: 'ArrayList', desc: 'przesuwa każdy element o jedno miejsce', tag: '3 przesunięcia', tone: 'no' }, { name: 'ArrayDeque', desc: 'X do wolnego miejsca, początek wskazuje X', tag: '0 przesunięć', tone: 'ok' }, { name: 'LinkedList', desc: 'nowy obiekt, który pamięta sąsiadów', tag: '0 przesunięć', tone: 'host' }], note: 'Przy milionie elementów ArrayList przesunie cały milion.' }];
