// 03/04 LinkedList
const M = (klasy, main) => 'import java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`ArrayList` szybko czyta po numerze, ale wstawianie na początku kosztuje, bo cała reszta musi się przesunąć. `LinkedList` jest zbudowana inaczej: błyskawicznie dokłada i zabiera na obu końcach, za to wolno szuka elementu o podanym numerze. Przy okazji poznasz stos i kolejkę.' },
    { naglowek: 'Czym jest LinkedList — i czym NIE jest', tekst: '`LinkedList` to lista dwukierunkowa. Każdy element leży w osobnym obiekcie, tak zwanym węźle, który zna sąsiada z lewej i z prawej. Sama lista pamięta tylko pierwszy i ostatni węzeł oraz liczbę elementów.\n\nJest jednocześnie listą (`List`) i kolejką z dwoma końcami (`Deque`), a więc także zwykłą kolejką (`Queue`). Nie jest „szybszą ArrayList do wstawiania”: wstawienie w środku jest tanie dopiero wtedy, gdy już stoisz we właściwym miejscu.' },
    { naglowek: 'LinkedList jako łańcuch osób trzymających się za ręce', tekst: '`ArrayList` to rząd ponumerowanych krzeseł: do krzesła 50 idziesz od razu.\n\n`LinkedList` to łańcuch ludzi trzymających się za ręce. Każdy zna tylko sąsiadów, więc do pięćdziesiątej osoby musisz przejść od końca łańcucha. Dołączenie nowej osoby na początku to za to chwila: wystarczy, że poda rękę pierwszej.' },
    { naglowek: 'Jedna klasa, trzy interfejsy', tekst: 'Ta sama lista może grać kilka ról. Rolę wybierasz typem zmiennej, bo wtedy widać tylko pasujące metody:', kod: `List<String>  lista   = new LinkedList<>(); // get(i), add(i, e), remove(i): trzeba dojść
Queue<String> kolejka = new LinkedList<>(); // offer, poll, peek: od razu
Deque<String> obaKonce = new LinkedList<>(); // addFirst, addLast, pollFirst, pollLast: od razu
                                             // oraz push, pop, peek, czyli stos`, grafika: { plik: 'role', svg: ['warstwy', {
      title: 'Kolejka i stos na tej samej liście [A, B, C]',
      alt: 'Kolejka dokłada na końcu i zabiera z przodu, więc wychodzi A. Stos dokłada i zabiera z przodu, więc wychodzi ostatnio dołożony element.',
      rows: [{ name: 'offer("D")', desc: 'kolejka dokłada na końcu', tag: '[A, B, C, D]', tone: 'net' }, { name: 'poll()', desc: 'kolejka zabiera z przodu', tag: 'wychodzi A', tone: 'ok' }, { name: 'push("X")', desc: 'stos dokłada z przodu', tag: '[X, B, C, D]', tone: 'host' }, { name: 'pop()', desc: 'stos zabiera z przodu', tag: 'wychodzi X', tone: 'vio' }],
      note: 'Zabierają z tego samego miejsca. Różnią się tym, gdzie dokładają.' }] } },
    { naglowek: 'Podstawowe operacje (jak List)', tekst: 'Metody są te same co w `ArrayList`. Inny jest tylko koszt: `get(1)` musi dojść do węzła krok po kroku.', kod: `LinkedList<String> lista = new LinkedList<>();
lista.add("Banan");
lista.add("Gruszka");
lista.add(1, "Kiwi"); // na miejsce 1

System.out.println(lista);        // [Banan, Kiwi, Gruszka]
System.out.println(lista.get(1)); // Kiwi` },
    { naglowek: 'LinkedList jako Deque: praca z początkiem i końcem', tekst: '`Deque` (czytaj „dek”) to kolejka z dwoma końcami. Na obu można dokładać, podglądać i zabierać, a czas nie zależy od długości listy.', kod: `Deque<String> historia = new LinkedList<>();
historia.addLast("strona-glowna.html");
historia.addLast("produkty.html");
historia.addLast("koszyk.html");

System.out.println(historia.getLast());     // koszyk.html: bieżąca strona
String poprzednia = historia.removeLast();  // przycisk „wstecz”
System.out.println("Z " + poprzednia + " na " + historia.getLast()); // Z koszyk.html na produkty.html` },
    { naglowek: 'Co dzieje się przy addFirst() na liście powiązanej', tekst: '1. Powstaje nowy węzeł z podanym elementem.\n2. Jego strzałka „następny” wskazuje węzeł, który dotąd był pierwszy.\n3. Dawny pierwszy dostaje strzałkę „poprzedni” do nowego.\n4. Lista zapamiętuje, że pierwszy jest teraz nowy węzeł.\n\nTo kilka strzałek, bez względu na to, czy lista ma trzy elementy, czy milion. W `ArrayList` wywołanie `add(0, e)` przesunęłoby cały milion.', grafika: { plik: 'wezly', svg: ['pamiec', {
      title: 'Po addFirst("X") na liście [A, B]',
      alt: 'Zmienna first wskazuje nowy węzeł X, X wskazuje A jako następny, a A wskazuje X jako poprzedni. Węzeł B się nie zmienił.',
      vars: [{ name: 'first', to: 0, row: 0 }], objects: [{ name: 'węzeł X (nowy)', lines: ['poprzedni: brak', 'następny: A'], col: 0, row: 0, tone: 'ok', to: 1 }, { name: 'węzeł A', lines: ['poprzedni: X', 'następny: B'], col: 1, row: 0, tone: 'net' }],
      note: 'Zmieniły się tylko X, A i first. Węzeł B i dalsze zostały nietknięte.' }] } },
    { naglowek: 'get()/remove() rzucają wyjątek, peek()/poll() zwracają null', tekst: 'Na pustej liście masz do wyboru dwa zachowania:\n- `getFirst()`, `removeFirst()`, `pop()`, `element()`: wyjątek `NoSuchElementException`,\n- `peekFirst()`, `pollFirst()`, `peek()`, `poll()`: wynik `null`.\n\nPusta kolejka to zwykła sytuacja? Weź `poll` i sprawdź `null`. To błąd w programie? Weź wersję z wyjątkiem.\n\n`LinkedList` pozwala dodać `null`, ale lepiej tego nie robić: `poll()` zwróciłoby wtedy `null`, choć kolejka nie jest pusta. `ArrayDeque` w ogóle nie przyjmuje `null`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kolejka zadań: pierwsze przyszło, pierwsze wychodzi.\n- Stos: cofanie zmian w edytorze, „wstecz” w przeglądarce.\n- Okno ostatnich N zdarzeń: nowe na koniec, stare z przodu.\n\nW nowym kodzie do wszystkich trzech używa się zwykle `ArrayDeque`, bo jest szybsza. `LinkedList` spotkasz w starszych programach, na rozmowach kwalifikacyjnych i w zadaniach z algorytmów.' },
    { naglowek: 'Pułapka: get(i) w pętli po dużej LinkedList', tekst: 'Każde `get(i)` idzie do elementu od nowa, od bliższego końca listy. Dla 100 000 elementów to średnio 25 000 kroków, i tak 100 000 razy: razem 2,5 miliarda. Dwa razy dłuższa lista oznacza cztery razy dłuższą pętlę (O(n²)).' },
    { naglowek: 'get(i) w pętli — O(n²) na LinkedList', tekst: 'Na `ArrayList` ta sama pętla skończy się w ułamku sekundy. Tu potrwa wiele sekund.', kod: `List<Integer> duza = new LinkedList<>();
for (int i = 0; i < 100_000; i++) duza.add(i);

long suma = 0;
for (int i = 0; i < duza.size(); i++) {
    suma += duza.get(i); // za każdym razem droga od końca listy
}` },
    { naglowek: 'Naprawa: iteruj przez for-each albo Iterator, nie przez indeks', tekst: 'for-each pamięta węzeł, na którym stoi, i robi jeden krok do sąsiada. Razem 100 000 kroków. Ta pętla jest dobra dla każdej listy, więc używaj jej domyślnie.', kod: `List<Integer> duza = new LinkedList<>();
for (int i = 0; i < 100_000; i++) duza.add(i);

long suma = 0;
for (int wartosc : duza) { // jeden krok na element
    suma += wartosc;
}
System.out.println(suma); // 4999950000` },
    { naglowek: 'ArrayList czy LinkedList', tekst: '- Zwykła lista: `ArrayList`. Prawie zawsze.\n- Stos albo kolejka: `ArrayDeque`.\n- `LinkedList`: gdy przechodzisz iteratorem i po drodze dużo wstawiasz lub usuwasz albo gdy potrzebujesz naraz listy i kolejki.\n\nDlaczego `ArrayList` zwykle wygrywa nawet przy wstawianiu w środku? Do miejsca w `LinkedList` trzeba dojść, a węzły leżą rozrzucone w pamięci, więc procesor co chwilę czeka na dane. Elementy tablicy leżą obok siebie i przesuwa je bardzo szybko.' },
    { naglowek: 'Katalog metod: LinkedList jako List, Deque, Queue i Stack', tekst: 'Oba końce (Deque):\n- `addFirst(e)`, `addLast(e)`: dokłada,\n- `getFirst()`, `getLast()`: podgląda, na pustej wyjątek,\n- `peekFirst()`, `peekLast()`: podgląda, na pustej `null`,\n- `removeFirst()`, `removeLast()`: zabiera, na pustej wyjątek,\n- `pollFirst()`, `pollLast()`: zabiera, na pustej `null`.\n\nStos (ostatni wchodzi, pierwszy wychodzi, LIFO):\n- `push(e)` = `addFirst(e)`,\n- `pop()` = `removeFirst()`,\n- `peek()` = `peekFirst()`.\n\nKolejka (pierwszy wchodzi, pierwszy wychodzi, FIFO):\n- `offer(e)` = `addLast(e)` (zwraca `true`),\n- `poll()` = `pollFirst()`,\n- `peek()` = `peekFirst()`.\n\nZwykła lista: `get(i)`, `set(i, e)`, `add(i, e)`, `remove(i)`, `indexOf(e)` jak w `ArrayList`.\n\nOd tyłu: `descendingIterator()`.' },
    { naglowek: 'Podsumowanie', tekst: '`LinkedList` składa się z węzłów połączonych strzałkami. Na końcach działa błyskawicznie, a do elementu o podanym numerze musi dojść, dlatego nie używaj `get(i)` w pętli. Może być listą, kolejką i stosem. `get` i `remove` na pustej rzucają wyjątek, `peek` i `poll` oddają `null`. Na co dzień wybieraj `ArrayList`, a na stos i kolejkę `ArrayDeque`.' },
  ],
  zamiany: [],
  zadania: {
    1: { hint: 'addFirst("X") dokłada na początku, add(2, "Y") wstawia na miejsce 2.', solution: imp('LinkedList') + `public static void main(String[] args) {
    LinkedList<String> list = new LinkedList<>();
    list.add("A");
    list.add("B");
    list.add("C");
    list.addFirst("X");
    list.add(2, "Y");
    System.out.println(list);                                     // [X, A, Y, B, C]
    System.out.println(list.get(0) + " " + list.get(2) + " " + list.size()); // X Y 5
}` },
    2: { hint: 'Typ zmiennej Deque pokazuje tylko metody dla dwóch końców.', solution: imp('Deque', 'LinkedList') + `public static void main(String[] args) {
    Deque<Integer> deque = new LinkedList<>();
    deque.addFirst(1);
    System.out.println("addFirst(1): " + deque);  // [1]
    deque.addLast(2);
    System.out.println("addLast(2): " + deque);   // [1, 2]
    deque.addFirst(0);
    System.out.println("addFirst(0): " + deque);  // [0, 1, 2]
    System.out.println("getFirst: " + deque.getFirst() + ", getLast: " + deque.getLast() + ", stan: " + deque);
    System.out.println("removeFirst: " + deque.removeFirst() + ", stan: " + deque); // [1, 2]
    System.out.println("removeLast: " + deque.removeLast() + ", stan: " + deque);   // [1]
}` },
    3: { prompt: 'Użyj LinkedList jako stosu (push/pop/peek). Włóż 5 liczb (1-5). Wypisz szczyt. Zdejmuj po jednej i wypisuj stos po każdym pop().', hint: 'push() kładzie na szczyt, pop() zdejmuje i oddaje, peek() tylko pokazuje.', solution: imp('Deque', 'LinkedList') + `public static void main(String[] args) {
    Deque<Integer> stack = new LinkedList<>();
    for (int i = 1; i <= 5; i++) stack.push(i);
    System.out.println("Szczyt: " + stack.peek()); // 5
    while (!stack.isEmpty()) System.out.println("pop: " + stack.pop() + ", zostało: " + stack); // 5, 4, 3, 2, 1
}` },
    4: { solution: imp('LinkedList', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new LinkedList<>();
    for (int i = 1; i <= 5; i++) {
        queue.offer("Klient" + i);
        System.out.println("offer: " + queue);
    }
    System.out.println("peek: " + queue.peek() + ", kolejka: " + queue); // nikt nie ubył
    for (int i = 0; i < 2; i++) System.out.println("poll: " + queue.poll() + ", kolejka: " + queue);
}` },
    5: { hint: 'poll i peek oddają null, remove i element rzucają NoSuchElementException.', solution: imp('LinkedList', 'NoSuchElementException', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> empty = new LinkedList<>();
    System.out.println("poll: " + empty.poll()); // null
    System.out.println("peek: " + empty.peek()); // null
    try {
        empty.remove();
    } catch (NoSuchElementException e) {
        System.out.println("remove: wyjątek");
    }
    try {
        empty.element();
    } catch (NoSuchElementException e) {
        System.out.println("element: wyjątek");
    }
}` },
    6: { hint: 'lit.set(nowa) podmienia element, który przed chwilą oddało next().', solution: imp('LinkedList', 'List', 'ListIterator') + `public static void main(String[] args) {
    List<Integer> list = new LinkedList<>(List.of(10, 20, 30, 40, 50));
    System.out.println("Przed: " + list);
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) lit.set(lit.next() * 2); // najpierw next(), potem set()
    System.out.println("Po: " + list); // [20, 40, 60, 80, 100]
}` },
    7: { prompt: 'LinkedList: {1,2,3,4,5}. Podczas przechodzenia ListIteratorem wstaw po każdej liczbie parzystej tę samą liczbę ze znakiem minus. Wynik: {1, 2, -2, 3, 4, -4, 5}.', hint: 'lit.add(e) wstawia zaraz za ostatnio oddanym elementem i sam przechodzi nad wstawionym.', solution: imp('LinkedList', 'List', 'ListIterator') + `public static void main(String[] args) {
    List<Integer> list = new LinkedList<>(List.of(1, 2, 3, 4, 5));
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) {
        int n = lit.next();
        if (n % 2 == 0) lit.add(-n); // w LinkedList tylko przepina strzałki
    }
    System.out.println(list); // [1, 2, -2, 3, 4, -4, 5]
}` },
    8: { hint: 'it.remove() usuwa element, który przed chwilą oddało next().', solution: imp('Iterator', 'LinkedList', 'List') + `public static void main(String[] args) {
    List<String> list = new LinkedList<>(List.of("keep", "remove", "keep", "remove", "keep"));
    Iterator<String> it = list.iterator();
    while (it.hasNext()) if (it.next().equals("remove")) it.remove();
    System.out.println(list); // [keep, keep, keep]
}` },
    9: { hint: 'Metody są takie same jak w ArrayList. Brak elementu to false albo -1.', solution: imp('LinkedList', 'List') + `public static void main(String[] args) {
    List<Integer> list = new LinkedList<>(List.of(5, 10, 15, 20, 25));
    System.out.println(list.contains(15) + " " + list.contains(7));       // true false
    System.out.println(list.indexOf(20) + " " + list.lastIndexOf(15));    // 3 2
}` },
    10: { hint: 'equals() dla list porównuje elementy i kolejność, a nie klasę listy.', solution: imp('ArrayList', 'LinkedList', 'List') + `public static void main(String[] args) {
    List<Integer> linked = new LinkedList<>(List.of(1, 2, 3, 4, 5));
    List<Integer> array = new ArrayList<>(linked);
    System.out.println("Równe: " + linked.equals(array)); // true
    array.add(6);
    System.out.println("Po zmianie kopii: " + linked.equals(array) + ", " + linked); // false, oryginał bez zmian
}` },
    11: { prompt: 'Zasymuluj historię przeglądarki: visit(url) otwiera stronę, back() cofa, forward() idzie naprzód. Użyj dwóch stosów (Deque): stron wstecz i stron naprzód.', hint: 'back() odkłada bieżącą stronę na stos „naprzód” i zdejmuje stronę ze stosu „wstecz”. visit() czyści stos „naprzód”.', solution: imp('Deque', 'LinkedList') + `class BrowserHistory {
    private final Deque<String> back = new LinkedList<>(), forward = new LinkedList<>();
    private String current;

    void visit(String url) {
        if (current != null) back.push(current);
        current = url;
        forward.clear(); // nowa strona kasuje drogę naprzód
    }
    void back() {
        if (back.isEmpty()) return;
        forward.push(current);
        current = back.pop();
    }
    void forward() {
        if (forward.isEmpty()) return;
        back.push(current);
        current = forward.pop();
    }
    String getCurrent() { return current; }
}

public static void main(String[] args) {
    BrowserHistory h = new BrowserHistory();
    h.visit("a.pl");
    h.visit("b.pl");
    h.visit("c.pl");
    h.back();
    h.back();
    System.out.println(h.getCurrent()); // a.pl
    h.forward();
    System.out.println(h.getCurrent()); // b.pl
    h.visit("d.pl");
    h.forward();
    System.out.println(h.getCurrent()); // d.pl, bo droga do c.pl przepadła
}` },
    12: { prompt: 'LinkedList<String> to kolejka zadań. addTask(task) dodaje na koniec, processNext() pobiera i wykonuje pierwsze, addPriorityTask(task) dodaje na początek. Przetestuj sekwencję operacji, także na pustej kolejce.', hint: 'pollFirst() na pustej kolejce odda null, a removeFirst() rzuciłoby wyjątek.', solution: imp('Deque', 'LinkedList') + `class TaskQueue {
    private final Deque<String> tasks = new LinkedList<>();
    void addTask(String task) { tasks.addLast(task); }
    void addPriorityTask(String task) { tasks.addFirst(task); }
    void processNext() {
        String task = tasks.pollFirst();
        System.out.println(task != null ? "Wykonuję: " + task : "Brak zadań");
    }
}

public static void main(String[] args) {
    TaskQueue queue = new TaskQueue();
    queue.addTask("raport");
    queue.addTask("kopia");
    queue.addPriorityTask("PILNE");
    for (int i = 0; i < 4; i++) queue.processNext(); // PILNE, raport, kopia, Brak zadań
}` },
    13: { prompt: 'Sprawdź, czy słowo jest palindromem, używając Deque<Character>: zabieraj litery z obu końców (pollFirst i pollLast) i porównuj. Przetestuj: "racecar", "hello".', hint: 'Litery porównuj przez equals(). Pętla działa, dopóki zostały co najmniej dwie.', solution: imp('Deque', 'LinkedList') + `static boolean isPalindrome(String s) {
    Deque<Character> letters = new LinkedList<>();
    for (char c : s.toCharArray()) letters.addLast(c);
    while (letters.size() > 1)
        if (!letters.pollFirst().equals(letters.pollLast())) return false;
    return true;
}

public static void main(String[] args) {
    for (String s : new String[]{ "racecar", "hello", "abba", "" }) System.out.println("'" + s + "': " + isPalindrome(s)); // true, false, true, true
}` },
    14: { prompt: 'Dwie listy A={1,2,3} i B={a,b,c}. Przeplataj je: 1,a,2,b,3,c, używając Deque. Zadbaj, by listy mogły mieć różną długość.', hint: 'W każdym obiegu weź po jednym z każdej niepustej listy. Skończ, gdy obie będą puste.', solution: imp('Deque', 'LinkedList', 'List') + `static List<String> interleave(List<String> first, List<String> second) {
    Deque<String> a = new LinkedList<>(first), b = new LinkedList<>(second);
    List<String> result = new LinkedList<>();
    while (!a.isEmpty() || !b.isEmpty()) {
        if (!a.isEmpty()) result.add(a.pollFirst());
        if (!b.isEmpty()) result.add(b.pollFirst());
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(interleave(List.of("1", "2", "3"), List.of("a", "b", "c"))); // [1, a, 2, b, 3, c]
    System.out.println(interleave(List.of("1"), List.of("a", "b", "c")));           // [1, a, b, c]
}` },
    15: { prompt: 'Użyj LinkedList jako okna o rozmiarze K. Dla {1,2,3,4,5,6} i K=3 wypisz sumę każdych trzech kolejnych liczb. Nie licz sumy od nowa: dodaj nową liczbę i odejmij tę, która wypadła.', hint: 'Nowa liczba na koniec, a gdy jest ich więcej niż K, pollFirst() oddaje najstarszą do odjęcia.', solution: imp('LinkedList', 'Queue') + `public static void main(String[] args) {
    int k = 3, sum = 0;
    Queue<Integer> window = new LinkedList<>();
    for (int n : new int[]{ 1, 2, 3, 4, 5, 6 }) {
        window.offer(n);
        sum += n;
        if (window.size() > k) sum -= window.poll();
        if (window.size() == k) System.out.println(window + " suma " + sum); // 6, 9, 12, 15
    }
}` },
    16: { prompt: 'Prosta lista ostatnio używanych (LRU): LinkedList o maksymalnym rozmiarze N. access(element): jeśli jest, przesuń na początek; jeśli nie, dodaj na początek i usuń ostatni, gdy jest ich więcej niż N. Przetestuj z N=3: A,B,C,A,D.', hint: 'remove(element) nic nie zrobi, gdy elementu nie ma, więc oba przypadki załatwi ten sam kod.', solution: imp('LinkedList') + `class RecentlyUsed<T> {
    private final LinkedList<T> list = new LinkedList<>();
    private final int capacity;
    RecentlyUsed(int capacity) { this.capacity = capacity; }

    void access(T element) {
        list.remove(element);     // szuka po kolei; w dużych programach używa się LinkedHashMap
        list.addFirst(element);
        if (list.size() > capacity) list.removeLast();
        System.out.println(element + " -> " + list);
    }
}

public static void main(String[] args) {
    RecentlyUsed<String> recent = new RecentlyUsed<>(3);
    for (String s : new String[]{ "A", "B", "C", "A", "D" }) recent.access(s); // na końcu [D, A, C]: wypadło B
}` },
    17: { prompt: 'Problem Józefa: N osób stoi w kółku i co K-ta odpada, aż zostanie jedna. Użyj kolejki: k-1 razy przenieś osobę z przodu na koniec, a następną usuń. Przetestuj N=7, K=3.', hint: 'Przeniesienie z przodu na koniec udaje kółko: kto był pierwszy, czeka teraz na następne okrążenie.', solution: imp('ArrayList', 'LinkedList', 'List', 'Queue') + `public static void main(String[] args) {
    int n = 7, k = 3;
    Queue<Integer> circle = new LinkedList<>();
    for (int i = 1; i <= n; i++) circle.offer(i);

    List<Integer> out = new ArrayList<>();
    while (circle.size() > 1) {
        for (int i = 0; i < k - 1; i++) circle.offer(circle.poll());
        out.add(circle.poll());
    }
    System.out.println("Odpadają: " + out);           // [3, 6, 2, 7, 5, 1]
    System.out.println("Zostaje: " + circle.peek());  // 4
}` },
    18: { prompt: 'Bufor o pojemności 5: producent dodaje liczby 1-8 na koniec, a gdy bufor jest pełny, konsument pobiera jedną z przodu. Na końcu konsument opróżnia bufor. Wypisuj stan.', hint: 'Sprawdź size() przed dodaniem. LinkedList sama nie zna żadnego limitu.', solution: imp('LinkedList', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> buffer = new LinkedList<>();
    int capacity = 5;
    for (int i = 1; i <= 8; i++) {
        if (buffer.size() == capacity) System.out.println("  konsument: " + buffer.poll());
        buffer.offer(i);
        System.out.println("producent: " + i + " -> " + buffer);
    }
    while (!buffer.isEmpty()) System.out.println("  konsument: " + buffer.poll()); // 4, 5, 6, 7, 8
    // Dwa prawdziwe wątki potrzebują BlockingQueue: LinkedList nie jest na to gotowa.
}` },
    19: { hint: 'Gdy trafisz na element większy od wstawianego, cofnij się o krok (previous()) i dopiero wtedy add(). Jeśli większego nie ma, wstaw na końcu.', solution: imp('LinkedList', 'List', 'ListIterator') + `static void insertSorted(List<Integer> list, int value) {
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) {
        if (lit.next() > value) {
            lit.previous(); // z powrotem przed większy element
            break;
        }
    }
    lit.add(value);
}

public static void main(String[] args) {
    List<Integer> list = new LinkedList<>();
    for (int v : new int[]{ 5, 3, 7, 1, 4 }) {
        insertSorted(list, v);
        System.out.println("+" + v + ": " + list);
    }
    // na końcu [1, 3, 4, 5, 7]
}` },
    20: { prompt: 'Przetasuj LinkedList algorytmem Fishera-Yatesa, bez kopiowania do ArrayList. Do zamiany użyj listIterator(i) i set(). Potem sprawdź, czy lista ma nadal te same elementy.', hint: 'Idź od ostatniego miejsca i do 1 i zamieniaj element z losowym z miejsc 0..i. Dwa iteratory: jeden na miejscu i, drugi na j.', solution: imp('LinkedList', 'List', 'ListIterator', 'Random', 'TreeSet') + `static void swap(List<Integer> list, int i, int j) {
    ListIterator<Integer> a = list.listIterator(i), b = list.listIterator(j);
    int x = a.next(), y = b.next();
    a.set(y); // set() nie zmienia budowy listy, więc oba iteratory są bezpieczne
    b.set(x);
}

public static void main(String[] args) {
    List<Integer> list = new LinkedList<>(List.of(1, 2, 3, 4, 5, 6));
    Random rnd = new Random();
    for (int i = list.size() - 1; i > 0; i--) swap(list, i, rnd.nextInt(i + 1));
    System.out.println(list);
    System.out.println("Te same elementy: " + new TreeSet<>(list).equals(new TreeSet<>(List.of(1, 2, 3, 4, 5, 6)))); // true
    // Dojście do miejsc i, j trwa. Collections.shuffle dużą LinkedList przepisuje do tablicy.
}` },
    21: { hint: 'Zbieraj K elementów, dokładając każdy na początek grupy: wtedy grupa sama się odwróci.', solution: imp('Deque', 'LinkedList', 'List') + `static List<Integer> reverseInGroups(List<Integer> list, int k) {
    Deque<Integer> source = new LinkedList<>(list);
    List<Integer> result = new LinkedList<>();
    while (!source.isEmpty()) {
        LinkedList<Integer> group = new LinkedList<>();
        for (int i = 0; i < k && !source.isEmpty(); i++) group.addFirst(source.pollFirst());
        result.addAll(group);
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(reverseInGroups(List.of(1, 2, 3, 4, 5, 6), 2));    // [2, 1, 4, 3, 6, 5]
    System.out.println(reverseInGroups(List.of(1, 2, 3, 4, 5, 6, 7), 3)); // [3, 2, 1, 6, 5, 4, 7]
}` },
    22: { prompt: 'Scal dwie posortowane listy w jedną posortowaną. A={1,3,5,7}, B={2,4,6,8} → {1,2,3,4,5,6,7,8}. Zabieraj elementy z A i B przez pollFirst() i dokładaj do wyniku przez addLast().', hint: 'peekFirst() pozwala porównać dwa pierwsze elementy bez zabierania. Zabierz mniejszy.', solution: imp('Deque', 'LinkedList', 'List') + `static Deque<Integer> merge(Deque<Integer> a, Deque<Integer> b) {
    Deque<Integer> merged = new LinkedList<>();
    while (!a.isEmpty() && !b.isEmpty())
        merged.addLast(a.peekFirst() <= b.peekFirst() ? a.pollFirst() : b.pollFirst());
    merged.addAll(a); // jedna z nich jest już pusta
    merged.addAll(b);
    return merged;
}

public static void main(String[] args) {
    System.out.println(merge(new LinkedList<>(List.of(1, 3, 5, 7)), new LinkedList<>(List.of(2, 4, 6, 8))));
    System.out.println(merge(new LinkedList<>(List.of(9)), new LinkedList<>(List.of(1, 2)))); // [1, 2, 9]
}` },
    23: { prompt: 'Zaimplementuj dwa stosy w jednej LinkedList. Pierwszy używa addFirst/removeFirst, drugi addLast/removeLast. Zadbaj, by jeden nie zabrał elementów drugiego.', hint: 'Sama lista nie wie, gdzie kończy się pierwszy stos. Trzymaj liczbę jego elementów w polu.', solution: imp('Deque', 'LinkedList', 'NoSuchElementException') + `class TwoStacks<T> {
    private final Deque<T> list = new LinkedList<>();
    private int size1; // reszta należy do drugiego

    void push1(T v) { list.addFirst(v); size1++; }
    T pop1() {
        if (size1 == 0) throw new NoSuchElementException("Stos 1 jest pusty");
        size1--;
        return list.removeFirst();
    }
    void push2(T v) { list.addLast(v); }
    T pop2() {
        if (list.size() == size1) throw new NoSuchElementException("Stos 2 jest pusty");
        return list.removeLast();
    }
}

public static void main(String[] args) {
    TwoStacks<Integer> s = new TwoStacks<>();
    s.push1(1);
    s.push1(2);
    s.push2(10);
    System.out.println(s.pop1() + " " + s.pop1()); // 2 1
    try {
        s.pop1(); // bez licznika zabrałby 10 z drugiego stosu
    } catch (NoSuchElementException e) {
        System.out.println(e.getMessage());
    }
    System.out.println(s.pop2()); // 10
}` },
    24: { prompt: 'Posortuj LinkedList, używając tylko operacji Deque (addFirst, addLast, pollFirst, peekFirst). Wskazówka: dwa stosy, z których jeden jest zawsze posortowany.', hint: 'Weź liczbę ze źródła. Dopóki na stosie wyniku leżą mniejsze, odkładaj je z powrotem na źródło. Potem połóż liczbę.', solution: imp('Deque', 'LinkedList', 'List') + `static Deque<Integer> sort(List<Integer> list) {
    Deque<Integer> source = new LinkedList<>(list), sorted = new LinkedList<>(); // największa na dole
    while (!source.isEmpty()) {
        int value = source.pollFirst();
        while (!sorted.isEmpty() && sorted.peekFirst() < value) source.addFirst(sorted.pollFirst());
        sorted.addFirst(value);
    }
    return sorted;
}

public static void main(String[] args) {
    System.out.println(sort(List.of(5, 2, 8, 1, 9, 3))); // [1, 2, 3, 5, 8, 9]
}` },
    25: { prompt: 'Lista list: [[1,2],[3],[4,5,6]]. Spłaszcz ją do jednej LinkedList przez addAll. Potem wypisz wynik od końca przez descendingIterator().', solution: imp('Iterator', 'LinkedList', 'List') + `public static void main(String[] args) {
    List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3), List.of(4, 5, 6));
    LinkedList<Integer> flat = new LinkedList<>();
    for (List<Integer> inner : nested) flat.addAll(inner);
    System.out.println(flat); // [1, 2, 3, 4, 5, 6]

    Iterator<Integer> it = flat.descendingIterator();
    while (it.hasNext()) System.out.print(it.next() + " "); // 6 5 4 3 2 1
    System.out.println();
}` },
    26: { hint: 'Trzymaj listę stale posortowaną: każdą nową liczbę wstaw od razu na jej miejsce. Mediana leży w środku.', solution: imp('LinkedList', 'List', 'ListIterator') + `static void insertSorted(List<Integer> list, int value) {
    ListIterator<Integer> lit = list.listIterator();
    while (lit.hasNext()) if (lit.next() > value) { lit.previous(); break; }
    lit.add(value);
}
static double median(List<Integer> sorted) {
    int mid = sorted.size() / 2;
    return sorted.size() % 2 == 1 ? sorted.get(mid) : (sorted.get(mid - 1) + sorted.get(mid)) / 2.0;
}

public static void main(String[] args) {
    List<Integer> sorted = new LinkedList<>();
    for (int v : new int[]{ 5, 10, 3, 8, 1 }) {
        insertSorted(sorted, v);
        System.out.println("+" + v + ": " + sorted + " mediana " + median(sorted)); // 5.0, 7.5, 5.0, 6.5, 5.0
    }
}` },
    27: { prompt: 'Klasa, która zna najmniejszy i największy element: add(v), min(), max(), removeMin(), removeMax(). Trzymaj posortowaną LinkedList.', hint: 'W posortowanej liście najmniejszy jest pierwszy, a największy ostatni.', solution: imp('LinkedList', 'ListIterator') + `class MinMax {
    private final LinkedList<Integer> sorted = new LinkedList<>();
    void add(int v) {
        ListIterator<Integer> lit = sorted.listIterator();
        while (lit.hasNext()) if (lit.next() > v) { lit.previous(); break; }
        lit.add(v);
    }
    int min() { return sorted.getFirst(); }
    int max() { return sorted.getLast(); }
    int removeMin() { return sorted.removeFirst(); }
    int removeMax() { return sorted.removeLast(); }
}

public static void main(String[] args) {
    MinMax m = new MinMax();
    for (int v : new int[]{ 5, 2, 8, 1, 9 }) m.add(v);
    System.out.println(m.min() + " " + m.max()); // 1 9
    m.removeMin();
    m.removeMax();
    System.out.println(m.min() + " " + m.max()); // 2 8
    // Gotowa i szybsza przy wielu elementach jest klasa TreeSet albo TreeMap.
}` },
    28: { prompt: 'Klasa TimeWindow przechowuje zdarzenia z czasem w LinkedList. addEvent(time, data) dodaje na koniec. evict(cutoffTime) usuwa z przodu zdarzenia starsze niż podany czas. getCount(): ile zdarzeń zostało.', hint: 'Zdarzenia przychodzą po kolei, więc najstarsze są z przodu. Usuwaj, dopóki pierwsze jest za stare.', solution: imp('Deque', 'LinkedList') + `record Event(long time, String data) { }

class TimeWindow {
    private final Deque<Event> events = new LinkedList<>();
    void addEvent(long time, String data) { events.addLast(new Event(time, data)); }
    void evict(long cutoffTime) {
        while (!events.isEmpty() && events.peekFirst().time() < cutoffTime) events.pollFirst();
    }
    int getCount() { return events.size(); }
}

public static void main(String[] args) {
    TimeWindow window = new TimeWindow();
    window.addEvent(100, "A");
    window.addEvent(200, "B");
    window.addEvent(300, "C");
    System.out.println("Przed: " + window.getCount()); // 3
    window.evict(200);
    System.out.println("Po evict(200): " + window.getCount()); // 2, bo B nie jest starsze niż 200
}` },
    29: { hint: 'Sprawdzaj kolejki od najważniejszej i weź z pierwszej niepustej. Uwaga: przy ciągłym napływie ważnych zadań zwykłe mogą czekać bez końca.', solution: imp('ArrayList', 'LinkedList', 'List', 'Queue') + `enum Priority { HIGH, MEDIUM, LOW }

class MultiLevelQueue<T> {
    private final List<Queue<T>> queues = new ArrayList<>();
    MultiLevelQueue() { for (Priority p : Priority.values()) queues.add(new LinkedList<>()); }

    void add(T item, Priority p) { queues.get(p.ordinal()).offer(item); }
    T poll() {
        for (Queue<T> q : queues) if (!q.isEmpty()) return q.poll();
        return null;
    }
}

public static void main(String[] args) {
    MultiLevelQueue<String> queue = new MultiLevelQueue<>();
    queue.add("niski", Priority.LOW);
    queue.add("wysoki 1", Priority.HIGH);
    queue.add("średni", Priority.MEDIUM);
    queue.add("wysoki 2", Priority.HIGH);
    for (String s = queue.poll(); s != null; s = queue.poll()) System.out.println(s); // wysoki 1, wysoki 2, średni, niski
}` },
    30: { prompt: 'Taśma produkcyjna: 3 kolejki. Element idzie: kolejka 1 → etap 1 (razy 2) → kolejka 2 → etap 2 (plus 100) → kolejka 3 → etap 3 (napis "gotowe: X"). W każdej turze każdy etap przerabia najwyżej jeden element. Przepuść 5 liczb.', hint: 'W jednej turze zacznij od ostatniego etapu. Inaczej ten sam element przeszedłby całą taśmę od razu.', solution: imp('LinkedList', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> q1 = new LinkedList<>(), q2 = new LinkedList<>(), q3 = new LinkedList<>();
    for (int i = 1; i <= 5; i++) q1.offer(i);

    for (int turn = 1; !q1.isEmpty() || !q2.isEmpty() || !q3.isEmpty(); turn++) {
        if (!q3.isEmpty()) System.out.println("  gotowe: " + q3.poll());
        if (!q2.isEmpty()) q3.offer(q2.poll() + 100);
        if (!q1.isEmpty()) q2.offer(q1.poll() * 2);
        System.out.println("tura " + turn + ": " + q1 + " " + q2 + " " + q3);
    }
    // gotowe: 102, 104, 106, 108, 110 w siedmiu turach, choć 5 liczb razy 3 etapy to 15 kroków
}` },
  },
  quiz: {
    1: Q('D', 'Z czego zbudowana jest LinkedList?', ['Z jednej tablicy', 'Z drzewa', 'Z dwóch tablic', 'Z węzłów połączonych strzałkami'], 'Każdy węzeł trzyma element i zna obu sąsiadów. Tablicę w środku ma ArrayList.'),
    2: Q('B', 'Czym może być LinkedList poza zwykłą listą?', ['Zbiorem i mapą', 'Kolejką i stosem', 'Tablicą i napisem', 'Niczym innym'], 'Implementuje także Deque, a przez to Queue. Rolę wybierasz typem zmiennej.'),
    3: Q('C', 'Co znaczy Deque?', ['Kolejka malejąca', 'Kolejka usunięta', 'Kolejka z dwoma końcami', 'Kolejka z priorytetem'], 'Double-Ended Queue: dokładasz i zabierasz z przodu albo z tyłu.'),
    4: Q('B', 'LinkedList ma 1000 elementów. Jak lista znajdzie get(400)?', ['Od razu, po numerze', 'Przejdzie 400 węzłów', 'Zawsze przejdzie wszystkie', 'Wybierze losowy węzeł'], 'Numery nigdzie nie są zapisane, trzeba liczyć po drodze. Dlatego koszt rośnie z długością listy, O(n).'),
    5: Q('B', 'Dokładasz element na początek listy z milionem elementów. Ile węzłów się przesunie?', ['Milion', 'Żaden', 'Pół miliona', 'Jeden'], 'Zmienia się tylko kilka strzałek. ArrayList musiałaby przesunąć milion.'),
    6: Q('A', 'Dlaczego LinkedList zajmuje więcej pamięci niż ArrayList?', ['Każdy węzeł to obiekt z dwiema strzałkami', 'Trzyma wszystko podwójnie', 'Rezerwuje miejsca na zapas', 'Zapisuje numery elementów'], 'Około 24 bajtów na węzeł, a w ArrayList zwykle 4 bajty na strzałkę do elementu.'),
    7: Q('C', 'Idziesz iteratorem i co chwilę usuwasz element, na którym stoisz. Która lista nic nie przesuwa?', ['ArrayList', 'Obie przesuwają', 'LinkedList', 'Żadna nie pozwala usuwać'], 'Iterator stoi już przy węźle, więc wystarczy przepiąć sąsiadów.'),
    8: Q('D', 'Dwa wątki dokładają zadania do jednej LinkedList. Co na to lista?', ['Ustawi je w kolejce', 'Zablokuje drugi wątek', 'Rzuci wyjątek przy tworzeniu', 'Nie pilnuje tego, mogą zginąć zadania'], 'Do wielu wątków są np. ConcurrentLinkedDeque i LinkedBlockingQueue.'),
    9: Q('B', 'Queue<String> q = new LinkedList<>(); Czy to się skompiluje?', ['Nie, trzeba new Queue<>()', 'Tak', 'Nie, LinkedList to lista', 'Tylko z rzutowaniem'], 'Queue to interfejs, więc new Queue<>() nie istnieje. LinkedList go implementuje.'),
    10: Q('A', 'Która klasa też jest Deque i zwykle działa szybciej?', ['ArrayDeque', 'ArrayList', 'HashSet', 'TreeMap'], 'Trzyma elementy w tablicy, więc nie tworzy węzła dla każdego.'),
    11: Q('B', 'Zamieniasz new ArrayList<>() na new LinkedList<>(), a zmienna jest typu List. Co przestanie działać?', ['Metoda get()', 'Nic, zmieni się tylko szybkość', 'Pętla for-each', 'Metoda contains()'], 'Obie spełniają ten sam interfejs. Po to właśnie zmiennej daje się typ List.'),
    12: Q('C', 'Co wypisze:', ['[Kiwi, A, B]', '[A, B, Kiwi]', '[A, Kiwi, B]', '[A, Kiwi]'], 'Miejsce 1 zajmuje nowy element, a B jest teraz za nim. Dokładnie jak w ArrayList.', M('', 'List<String> l = new LinkedList<>(List.of("A", "B"));\nl.add(1, "Kiwi");\nSystem.out.println(l);')),
    13: Q('D', 'Dlaczego dodawanie na końcu LinkedList nie wymaga przejścia całej listy?', ['Bo lista jest krótka', 'Bo idzie od początku dwa razy szybciej', 'Bo elementy są posortowane', 'Bo lista pamięta ostatni węzeł'], 'Ma strzałki do pierwszego i do ostatniego. Do środka już nie.'),
    14: Q('C', 'Czy size() na LinkedList liczy węzły za każdym razem?', ['Tak, zawsze', 'Tak, ale od końca', 'Nie, liczba jest zapisana', 'Tylko po usunięciu'], 'Każde add i remove poprawia tę liczbę, więc size() od razu ją oddaje.'),
    15: Q('A', 'Która operacja na długiej LinkedList jest wolna?', ['contains("X")', 'getFirst()', 'addLast("X")', 'size()'], 'Musi pytać węzeł po węźle, aż znajdzie. W ArrayList jest z tym tak samo.'),
    16: Q('A', 'Jak zamienić LinkedList l na ArrayList?', ['new ArrayList<>(l)', '(ArrayList) l', 'l.toArrayList()', 'ArrayList.of(l)'], 'Rzutowanie B skończy się wyjątkiem, bo to dwie różne klasy. Konstruktor przepisuje elementy.'),
    17: Q('A', 'Co wypisze:', ['true', 'false', 'Wyjątek', 'Błąd kompilacji'], 'equals() dla list patrzy na elementy i kolejność. Rodzaj listy nie ma znaczenia.', M('', 'List<Integer> a = new ArrayList<>(List.of(1, 2));\nList<Integer> b = new LinkedList<>(List.of(1, 2));\nSystem.out.println(a.equals(b));')),
    18: Q('C', 'Co trzyma jeden węzeł?', ['Element i jego numer', 'Tylko element', 'Element, poprzednika i następnika', 'Całą resztę listy'], 'Numeru nie ma, bo po każdym wstawieniu trzeba by poprawiać wszystkie dalsze.'),
    19: Q('C', 'indexOf("X") na LinkedList. Jak lista ustala numer?', ['Odczytuje go z węzła', 'Zgaduje', 'Liczy węzły, idąc od początku', 'Pyta każdy przez get(i)'], 'Idzie raz i po drodze zwiększa licznik. D trwałoby wieki.'),
    20: Q('A', 'W for-each po LinkedList wołasz l.remove(x). Co zwykle dostaniesz?', ['ConcurrentModificationException', 'Poprawnie usunięty element', 'null', 'Błąd kompilacji'], 'Zasada jest ta sama co przy ArrayList. Użyj removeIf() albo it.remove().'),
    21: Q('D', 'l = [B, C]. Co zrobi l.addFirst("A")?', ['[B, C, A]', '[A, C]', '[B, A, C]', '[A, B, C]'], 'Nowy element staje z przodu, a reszta zostaje. Od Javy 21 tę metodę ma też ArrayList.'),
    22: Q('C', 'Czym różni się addLast(e) od add(e)?', ['Dodaje dwa razy', 'Usuwa ostatni', 'Tylko nazwą i tym, że nic nie zwraca', 'Dodaje przed ostatnim'], 'Oba dokładają na końcu. addLast() po prostu mówi to wprost.'),
    23: Q('D', 'Lista jest pusta. Co da getFirst(), a co peekFirst()?', ['null i null', 'null i wyjątek', 'wyjątek i wyjątek', 'wyjątek i null'], 'peek znaczy „zerknij”: nic nie widać, więc null. get obiecuje element i nie ma jak dotrzymać słowa.'),
    24: Q('C', 'Co wypisze:', ['A null', 'A A', 'A null null', 'A Wyjątek'], 'Pierwsze poll zabiera A. Na pustej kolejce poll i peek oddają null.', M('', 'Deque<String> d = new LinkedList<>(List.of("A"));\nSystem.out.println(d.pollFirst() + " " + d.pollFirst() + " " + d.peekFirst());')),
    25: Q('C', 'Trzy razy wołasz getFirst() na [A, B, C]. Ile elementów zostanie?', ['0', '1', '3', '2'], 'get i peek tylko patrzą. Zabierają remove, poll i pop.'),
    26: Q('A', 'Pusta kolejka zadań to u ciebie zwykła sprawa. Której metody użyć?', ['poll() i sprawdzić null', 'removeFirst() bez sprawdzania', 'getFirst() w pętli', 'pop() i złapać wyjątek'], 'Wyjątek zostaw na sytuacje, które nie powinny się zdarzyć.'),
    27: Q('C', 'offer("A") na LinkedList. Co zwraca?', ['"A"', 'Nic', 'true', 'Nowy rozmiar'], 'false zobaczysz przy kolejkach z limitem, gdy są pełne. LinkedList limitu nie ma.'),
    28: Q('A', 'Kiedy offer() zachowa się inaczej niż add()?', ['Gdy kolejka ma limit i jest pełna', 'Gdy kolejka jest pusta', 'Gdy element się powtarza', 'Zawsze'], 'add() rzuci wyjątek, offer() odda false. W LinkedList różnicy nie zobaczysz.'),
    29: Q('D', 'Sprawdzasz, czy słowo czyta się tak samo od tyłu. Jak pomoże Deque?', ['Posortuje litery', 'Usunie powtórki', 'Odwróci słowo metodą reverse()', 'Zabierasz po literze z obu końców i porównujesz'], 'Pierwsza różna para i już wiesz, że nie. Została jedna litera albo żadna? To palindrom.'),
    30: Q('C', 'Co wypisze:', ['Wyjątek', 'null 0', 'null 1', 'A 1'], 'LinkedList przyjmuje null. poll() oddał element null, a nie sygnał „pusto”: A nadal czeka. Dlatego nie wkładaj null do kolejek.', M('', 'Queue<String> q = new LinkedList<>();\nq.offer(null);\nq.offer("A");\nSystem.out.println(q.poll() + " " + q.size());')),
    31: Q('B', 'Stos talerzy. Który bierzesz pierwszy?', ['Położony najwcześniej', 'Położony ostatnio', 'Dowolny', 'Ze środka'], 'Tak działa stos, po angielsku LIFO: last in, first out.'),
    32: Q('B', 'Kolejka w sklepie. Kto wychodzi pierwszy?', ['Kto przyszedł ostatni', 'Kto przyszedł pierwszy', 'Kto ma najmniej zakupów', 'Losowa osoba'], 'To FIFO: first in, first out. C opisuje kolejkę z priorytetem.'),
    33: Q('B', 'Co wypisze:', ['[1, 2, 3]', '[3, 2, 1]', '[3]', '[1, 3, 2]'], 'push() dokłada z przodu, więc szczyt stosu widać jako pierwszy.', M('', 'Deque<Integer> stos = new LinkedList<>();\nstos.push(1);\nstos.push(2);\nstos.push(3);\nSystem.out.println(stos);')),
    34: Q('A', 'pop() to to samo co...', ['removeFirst()', 'removeLast()', 'peekFirst()', 'pollLast()'], 'Szczyt stosu to przód listy. Na pustym stosie też rzuci wyjątek, inaczej niż pollFirst().'),
    35: Q('A', 'pop() na pustym stosie. Co się stanie?', ['NoSuchElementException', 'Zwróci null', 'Zwróci 0', 'Nic'], 'Chcesz null? Weź poll(). Możesz też najpierw zapytać isEmpty().'),
    36: Q('D', 'Gdzie offer() dokłada element?', ['Na początku', 'Według wartości', 'W środku', 'Na końcu'], 'Kto przychodzi, staje na końcu kolejki. push() stawia na początku.'),
    37: Q('A', 'Co wypisze:', ['A [B, C]', 'C [A, B]', 'A [A, B, C]', 'C [B, A]'], 'Pierwszy przyszedł A, więc pierwszy wychodzi.', M('', 'Queue<String> q = new LinkedList<>();\nq.offer("A");\nq.offer("B");\nq.offer("C");\nSystem.out.println(q.poll() + " " + q);')),
    38: Q('A', 'Stos i kolejka zabierają z przodu. Czym więc się różnią?', ['Miejscem dokładania', 'Typem elementów', 'Liczbą elementów', 'Niczym'], 'Stos dokłada z przodu, więc nowy wychodzi od razu. Kolejka dokłada na końcu, więc nowy czeka.'),
    39: Q('B', 'Deque zawiera [X, Y, Z]. Co pokaże peek()?', ['Z', 'X', 'Y', '[X, Y, Z]'], 'Zawsze przód. Dla stosu to szczyt, dla kolejki następna osoba do obsługi.'),
    40: Q('D', 'Deklarujesz Queue<Zadanie> zamiast LinkedList<Zadanie>. Co zyskujesz?', ['Szybsze poll()', 'Mniej pamięci', 'Sortowanie zadań', 'Nikt nie wstawi zadania w środek'], 'Typ Queue nie ma add(i, e). Zmienna mówi też wprost, do czego służy.'),
    41: Q('C', 'Co pamięta iterator LinkedList, żeby szybko iść dalej?', ['Tylko numer', 'Kopię listy', 'Węzeł, przy którym stoi', 'Wszystkie strzałki'], 'Następny węzeł to jeden krok. Mając sam numer, musiałby za każdym razem iść od początku.'),
    42: Q('D', 'Usuwasz przez it.remove() połowę z miliona elementów. Co musi zrobić LinkedList przy każdym?', ['Przesunąć resztę', 'Skopiować listę', 'Policzyć elementy od nowa', 'Połączyć dwóch sąsiadów'], 'ArrayList przesuwałaby za każdym razem setki tysięcy. Najkrócej jednak i tak napisać removeIf().'),
    43: Q('D', 'lit.next(); lit.set("X"); Co się zmieniło?', ['Doszedł nowy element', 'Zniknął element', 'Zmienił się pierwszy element listy', 'Oddany element to teraz X'], 'Węzeł zostaje ten sam, wymienia się tylko jego zawartość.'),
    44: Q('A', 'Co wypisze:', ['[1, 9, 2]', '[9, 1, 2]', '[1, 2, 9]', '[9, 2]'], 'Po next() iterator stoi za jedynką i tam wstawia dziewiątkę.', M('', 'List<Integer> l = new LinkedList<>(List.of(1, 2));\nListIterator<Integer> it = l.listIterator();\nit.next();\nit.add(9);\nSystem.out.println(l);')),
    45: Q('B', 'Czy w pętli ListIteratorem wolno dodawać przez lit.add()?', ['Nie, zawsze wyjątek', 'Tak, bo robi to sam iterator', 'Tak, ale tylko raz', 'Tylko w ArrayList'], 'Zakaz dotyczy zmian za plecami iteratora, czyli l.add() w środku pętli.'),
    46: Q('B', 'Lista [1, 3, 7]. Gdzie wstawić 5, żeby zostało po kolei?', ['Na końcu', 'Przed pierwszym większym', 'Na początku', 'Za pierwszym mniejszym'], 'Idziesz, aż trafisz na 7. Za pierwszym mniejszym byłoby [1, 5, 3, 7].'),
    47: Q('A', 'Szukając miejsca dla 5, właśnie przeszedłeś nad 7. Co zrobić przed lit.add(5)?', ['Cofnąć się: lit.previous()', 'Nic', 'Usunąć 7', 'Zacząć od nowa'], 'Bez tego piątka trafi za siódemkę, bo iterator już za nią stoi.'),
    48: Q('C', 'Bierzesz po jednej karcie i wsuwasz ją na właściwe miejsce w ręce. Jaki to sposób sortowania?', ['Szybkie', 'Przez scalanie', 'Przez wstawianie', 'Losowe'], 'Karty w ręce są cały czas po kolei. Dla kilkunastu elementów jest świetne, dla tysięcy za wolne.'),
    49: Q('C', 'hasNext() i hasPrevious() oddały true. Gdzie stoi iterator?', ['Na początku', 'Na końcu', 'Gdzieś w środku', 'Lista jest pusta'], 'Z obu stron ma element. Na pustej liście oba dałyby false.'),
    50: Q('A', 'l.listIterator(3). Co odda pierwsze next()?', ['Element z miejsca 3', 'Trzeci element', 'Element z miejsca 4', 'Pierwszy element'], 'Miejsca liczy się od zera, więc to czwarty element. LinkedList musi do niego najpierw dojść.'),
    51: Q('D', 'Przyciski „wstecz” i „naprzód”. Jakich struktur użyć?', ['Jednego zbioru', 'Jednej kolejki', 'Tablicy adresów', 'Dwóch stosów'], 'Wstecz przekłada bieżącą stronę na drugi stos, naprzód robi odwrotnie.'),
    52: Q('A', 'Pamięć na 3 ostatnio używane pliki, najnowszy z przodu. Otwierasz czwarty. Który wypada?', ['Ostatni na liście', 'Pierwszy na liście', 'Największy', 'Losowy'], 'Na końcu leży ten, którego najdłużej nikt nie dotknął. Nazywa się to LRU.'),
    53: Q('A', 'Dzieci stoją w kółku i co trzecie odpada, aż zostanie jedno. Jak nazywa się to zadanie?', ['Problem Józefa', 'Sortowanie bąbelkowe', 'Problem plecakowy', 'Wieże Hanoi'], 'Kółko udaje zwykła kolejka: kto nie odpadł, wraca na jej koniec.'),
    54: Q('C', 'Co wypisze:', ['4', '2', '1', '3'], 'Odpadają kolejno 2, 4 i 3. Jedno przeniesienie na koniec i jedno usunięcie to „co drugi”.', M('', 'Queue<Integer> kolo = new LinkedList<>(List.of(1, 2, 3, 4));\nwhile (kolo.size() > 1) {\n    kolo.offer(kolo.poll());\n    kolo.poll();\n}\nSystem.out.println(kolo.peek());')),
    55: Q('B', 'Znasz sumę ostatnich 100 pomiarów. Przychodzi nowy. Jak szybko mieć nową sumę?', ['Dodać 100 liczb od nowa', 'Dodać nowy, odjąć najstarszy', 'Dodać nowy', 'Podzielić przez 100'], 'Dwa działania zamiast stu. Najstarszy leży z przodu kolejki, więc od razu wiadomo, który odjąć.'),
    56: Q('A', 'Jeden kawałek programu produkuje zamówienia, drugi je pakuje. Co postawić pomiędzy?', ['Kolejkę', 'Stos', 'Zbiór', 'Sortowanie'], 'Kolejka zachowuje kolejność i pozwala obu pracować we własnym tempie. Na stosie stare zamówienia czekałyby bez końca.'),
    57: Q('D', 'Przeplatasz [1, 2, 3] i [a]. Co ma wyjść?', ['[1, a]', '[1, 2, 3, a]', '[a, 1, 2, 3]', '[1, a, 2, 3]'], 'Gdy jedna się skończy, dopisujesz resztę drugiej. Pętla z warunkiem „obie niepuste” zgubiłaby 2 i 3.'),
    58: Q('A', 'Trzy kolejki: pilne, zwykłe, niskie. Z której bierzesz następne zadanie?', ['Z pierwszej niepustej, od pilnych', 'Zawsze z pilnych', 'Z najdłuższej', 'Po kolei z każdej'], 'Samo „z pilnych” zawiedzie, gdy ta kolejka jest pusta. Podobnie działa gotowa PriorityQueue.'),
    59: Q('D', 'Taśma: umyj, pokrój, zapakuj. Między etapami stoją kolejki. Co robi jeden etap?', ['Czyta wszystkie kolejki naraz', 'Sortuje swoją kolejkę', 'Czeka na koniec całej pracy', 'Bierze z poprzedniej, oddaje do następnej'], 'Etapy nie znają się nawzajem, tylko swoje kolejki. Łatwo więc dołożyć nowy.'),
    60: Q('A', 'Co wypisze:', ['B Y', 'A X', 'B X', 'Y B'], 'Z przodu ostatnio położono B, z tyłu Y. Jedna lista służy tu jako dwa stosy zwrócone w przeciwne strony.', M('', 'Deque<String> d = new LinkedList<>();\nd.addFirst("A");\nd.addFirst("B");\nd.addLast("X");\nd.addLast("Y");\nSystem.out.println(d.removeFirst() + " " + d.removeLast());')),
    61: Q('A', 'Odwracasz [1, 2, 3, 4, 5] po dwa. Co wyjdzie?', ['[2, 1, 4, 3, 5]', '[5, 4, 3, 2, 1]', '[4, 5, 2, 3, 1]', '[1, 3, 2, 5, 4]'], 'Pary (1, 2) i (3, 4) się odwracają. Piątka nie ma pary i zostaje.'),
    62: Q('B', 'Scalasz posortowane A i B. Jak wybrać następny element?', ['Zawsze z A', 'Porównać peekFirst() obu', 'Wziąć pollLast() z B', 'Posortować całość'], 'peek pozwala porównać bez zabierania. Potem poll na tej liście, gdzie był mniejszy.'),
    63: Q('C', 'Masz stos od najmniejszej na szczycie: [2, 5, 9]. Jak dołożyć 7 i zachować porządek?', ['Położyć na szczycie', 'Dodać na dole stosu', 'Zdjąć 2 i 5, położyć 7, potem wrócić z 5 i 2', 'Nie da się'], 'Tak sortuje się dwoma stosami. Zdjęte odkładasz na drugi.'),
    64: Q('C', 'Trzy listy trafiają do jednej przez wynik.add(lista). Dlaczego wynik ma tylko 3 elementy?', ['Reszta się nie zmieściła', 'add() usuwa powtórki', 'Każda lista weszła jako jeden element', 'LinkedList ma limit'], 'Żeby przesypać zawartość, użyj addAll(). Kompilator ostrzeże, jeśli dobrze opiszesz typ listy.'),
    65: Q('D', 'Po każdej nowej liczbie potrzebujesz mediany. Co zrobić, żeby nie sortować za każdym razem?', ['Zapamiętać średnią', 'Dodawać na początku', 'Trzymać tylko trzy liczby', 'Wstawiać od razu na właściwe miejsce'], 'Lista jest cały czas po kolei, a mediana leży w środku. Przy wielkich danych lepsze są dwie kolejki z priorytetem.'),
    66: Q('D', 'Lista jest stale posortowana rosnąco. Gdzie jest największy element?', ['getFirst()', 'get(1)', 'Trzeba przeszukać całą', 'getLast()'], 'Oba końce są pod ręką, więc min i max dostajesz od razu. Płacisz za to przy wstawianiu.'),
    67: Q('B', 'Liczysz kliknięcia z ostatniej minuty. Co robić ze starszymi?', ['Zostawić na liście', 'Usuwać z przodu, dopóki są za stare', 'Usuwać z końca', 'Wyczyścić całą listę co minutę'], 'Gdy trafisz na wystarczająco świeże, możesz przestać: dalsze są jeszcze nowsze.'),
    68: Q('D', 'Dlaczego najstarsze zdarzenie jest z przodu?', ['Lista sama sortuje', 'Tak działa stos', 'Bo ma najmniejszą wartość', 'Nowe zawsze dokładasz na końcu'], 'Czas płynie w jedną stronę, więc porządek robi się sam. Spóźnione zdarzenie by go zepsuło.'),
    69: Q('A', 'Problem Józefa: 1000 osób, odpada co dziesiąta. Ile mniej więcej ruchów w kolejce?', ['10 000', '1000', '100', '1 000 000'], 'Na każdą z prawie 1000 osób, które odpadają, przypada 10 ruchów: 9 przeniesień i jedno usunięcie.'),
    70: Q('D', 'Dlaczego do kółka z ludźmi pasuje kolejka?', ['Sama się zapętla', 'Trzyma osoby według wieku', 'Ma stałą długość', 'Osobę z przodu łatwo postawić na końcu'], 'q.offer(q.poll()) i po sprawie. W tablicy trzeba by pilnować numerów i dziur po usuniętych.'),
    71: Q('A', 'Pętla z l.get(i) po LinkedList: 10 000 elementów trwa 0,1 s. Ile potrwa 100 000?', ['Około 10 s', 'Około 1 s', '0,1 s', 'Około 0,2 s'], 'Dziesięć razy więcej wywołań i każde idzie dziesięć razy dalej: razem sto razy dłużej.'),
    72: Q('B', 'Jak przejść po całej LinkedList bez straty czasu?', ['for z get(i)', 'for-each', 'while z removeLast()', 'for z indexOf()'], 'Iterator robi jeden krok do sąsiada. C też jest szybkie, ale opróżnia listę.'),
    73: Q('B', 'Piszesz nowy kod i potrzebujesz stosu. Co wybrać?', ['LinkedList', 'ArrayDeque', 'Klasę Stack', 'Vector'], 'Tak radzi dokumentacja Javy. Stack to stara klasa, a LinkedList tworzy obiekt na każdy element.'),
    74: Q('C', '„LinkedList wstawia w środek natychmiast”. Co jest nie tak z tym zdaniem?', ['Nic', 'W środek nie wolno wstawiać', 'Najpierw trzeba tam dojść', 'Wstawianie przesuwa resztę'], 'Samo przepięcie jest szybkie, ale add(5000, x) idzie 5000 kroków. Szybko jest na końcach i tam, gdzie stoi iterator.'),
    75: Q('C', 'Dlaczego pętla po ArrayList bywa kilka razy szybsza niż po LinkedList, choć kroków jest tyle samo?', ['ArrayList jest posortowana', 'LinkedList kopiuje elementy', 'Strzałki tablicy leżą obok siebie w pamięci', 'ArrayList pomija część elementów'], 'Procesor wczytuje dane całymi kawałkami. Węzły są rozrzucone, więc za każdym razem trzeba czekać.'),
    76: Q('B', 'Od której listy zacząć, gdy nie masz szczególnych potrzeb?', ['LinkedList', 'ArrayList', 'Stack', 'Vector'], 'Szybko czyta, tanio dokłada na końcu i zajmuje mniej pamięci. Tyle zwykle wystarcza.'),
    77: Q('B', 'Lista ma 1000 elementów. Ile kroków zrobi get(990)?', ['990', 'Około 10', '1000', '1'], 'Lista sprawdza, który koniec jest bliżej, i idzie od tyłu. Najgorzej ma środek: 500 kroków.'),
    78: Q('B', 'for (int i = 0; i < l.size(); i++) if (...) l.remove(i). Co grozi?', ['ConcurrentModificationException', 'Pominięcie elementu za usuniętym', 'Nic', 'Nieskończona pętla'], 'Następny wskakuje na miejsce i, a pętla idzie dalej. W LinkedList jest to w dodatku bardzo wolne.'),
    79: Q('D', 'Czego nie zrobisz z ArrayDeque, a zrobisz z LinkedList?', ['push()', 'pollLast()', 'size()', 'get(3)'], 'ArrayDeque nie jest typu List, więc nie ma numerów. Nie przyjmie też null.'),
    80: Q('B', 'Ostatnio używany plik ma wrócić na początek listy. Które dwie operacje to zrobią?', ['get() i set()', 'remove(plik) i addFirst(plik)', 'sort() i reverse()', 'poll() i offer()'], 'Usunięcie ze środka wymaga najpierw znalezienia. Dlatego poważne wersje mają obok mapę.'),
    81: Q('A', 'W czym LinkedList zdecydowanie wygrywa z ArrayList?', ['Dodawanie na początku', 'get(i)', 'Zużycie pamięci', 'Pętla for-each'], 'Kilka strzałek zamiast przesuwania wszystkiego. W pozostałych trzech lepsza jest ArrayList.'),
    82: Q('D', 'Do którego zadania LinkedList pasuje lepiej niż ArrayList?', ['Losowanie pytania o numerze i', 'Tabela wyników czytana po numerach', 'Lista miesięcy w roku', 'Kolejka do drukarki'], 'Dokładasz na końcu, zabierasz z przodu. ArrayList przesuwałaby resztę przy każdym wydruku.'),
    83: Q('C', 'W której roli LinkedList sprawdza się najgorzej?', ['Jako kolejka', 'Jako stos', 'Jako lista czytana po numerach', 'Jako Deque'], 'get(i) musi dojść. Kolejka i stos używają tylko końców.'),
    84: Q('A', 'LinkedList<String> l. Które wywołanie nie skompiluje się?', ['l[0]', 'l.get(0)', 'l.push("A")', 'l.poll()'], 'Nawiasy kwadratowe działają tylko na tablicach. Reszta to metody listy, stosu i kolejki w jednym obiekcie.'),
    85: Q('C', 'Element nie istnieje. Jakie wyjście, inne niż null i wyjątek, często daje Java?', ['Liczbę 0', 'Pusty napis', 'Optional', 'false i nic więcej'], 'Optional mówi już w typie, że wyniku może nie być. Poznasz go przy strumieniach.'),
    86: Q('B', 'Cofnąłeś się o trzy strony i otwierasz nową. Co ze stosem „naprzód”?', ['Zostaje', 'Trzeba go wyczyścić', 'Dostaje nową stronę', 'Zamienia się z „wstecz”'], 'Poszedłeś inną drogą, więc dawne „naprzód” nie ma już sensu. Przeglądarki robią dokładnie to samo.'),
    87: Q('D', 'Na co patrzeć, wybierając rodzaj listy?', ['Na długość nazwy klasy', 'Na typ elementów', 'Na wersję Javy', 'Na to, co robisz z nią najczęściej'], 'Czytasz po numerach? ArrayList. Tylko końce? ArrayDeque. Pytasz „czy jest”? HashSet.'),
    88: Q('C', 'Lista ostatnio używanych na 100 000 pozycji działa wolno. Co jest wąskim gardłem?', ['addFirst()', 'removeLast()', 'Szukanie elementu przy remove(x)', 'size()'], 'Trzeba przejść listę. LinkedHashMap łączy szybkie szukanie z pamięcią kolejności.'),
    89: Q('D', 'Deque d. Których metod użyć, żeby działał jak kolejka?', ['push() i pop()', 'addFirst() i removeFirst()', 'addLast() i removeLast()', 'addLast() i removeFirst()'], 'Dokładać i zabierać trzeba z przeciwnych stron. Pozostałe pary używają jednej strony, czyli robią stos.'),
    90: Q('D', 'Ktoś zamienił w programie ArrayList na LinkedList „bo szybciej wstawia”. Co zrobić najpierw?', ['Pochwalić', 'Zamienić też resztę', 'Wrócić do tablic', 'Zmierzyć obie wersje'], 'Bardzo często okaże się wolniejsza. O szybkości decyduje pomiar na twoich danych.'),
    91: Q('D', 'Która deklaracja jest poprawna?', ['Deque<String> d = new Deque<>();', 'ArrayList<String> d = new LinkedList<>();', 'LinkedList<String> d = new Deque<>();', 'Deque<String> d = new LinkedList<>();'], 'Po lewej interfejs, po prawej klasa, która go implementuje. Interfejsu nie utworzysz przez new.'),
    92: Q('B', 'Czy do LinkedList można dodać null?', ['Nie, rzuci wyjątek', 'Tak, także gdy używasz jej jako Deque', 'Tylko jako List', 'Tylko raz'], 'Wyjątek rzuci dopiero ArrayDeque. Mimo to unikaj null w kolejkach: poll() i tak oddaje go, gdy jest pusto.'),
    93: Q('C', 'Co wypisze:', ['[20, 30]', '[10, 30]', '[20]', '[30]'], 'remove() bez niczego zabiera pierwszy element, 10. Zostaje [20, 30], a remove(1) usuwa z miejsca 1, czyli 30.', M('', 'LinkedList<Integer> l = new LinkedList<>(List.of(10, 20, 30));\nl.remove();\nl.remove(1);\nSystem.out.println(l);')),
    94: Q('B', 'W jednym kodzie ktoś miesza push(), addLast() i get(2) na tej samej liście. Jak ułatwić czytanie?', ['Dodać więcej metod', 'Dać zmiennej typ Deque lub Queue', 'Usunąć komentarze', 'Zmienić nazwę klasy'], 'Kompilator nie przepuści metod spoza tej roli. Od razu widać, czy to stos, kolejka, czy lista.'),
    95: Q('D', 'Lista służy tylko do wypisania 20 produktów. ArrayList czy LinkedList?', ['LinkedList, bo nowocześniejsza', 'LinkedList, bo produktów przybędzie', 'Koniecznie zmierzyć', 'ArrayList, a różnicy nie zauważysz'], 'Przy 20 elementach każda jest natychmiastowa. Bierz domyślną i zajmij się ważniejszymi rzeczami.'),
    96: Q('C', 'Mapa miast: każde ma listę sąsiadów, po której tylko chodzisz. Jakiej listy użyć?', ['Koniecznie LinkedList', 'List.of() z null', 'ArrayList wystarczy', 'Stosu'], 'Nazwa „lista sąsiedztwa” kusi, by wziąć LinkedList. Do samego przechodzenia ArrayList jest lepsza.'),
    97: Q('C', 'Szukasz najkrótszej drogi w labiryncie, sprawdzając najpierw pola najbliższe. Co przechowa pola do odwiedzenia?', ['Stos', 'Zbiór', 'Kolejka', 'Napis'], 'Bliższe trafiły do niej wcześniej, więc wyjdą pierwsze (BFS). Stos poszedłby jedną drogą do końca (DFS).'),
    98: Q('B', 'Szachownica 8 na 8 pól. LinkedList?', ['Tak, bo łatwo dodać pole', 'Nie, lepsza tablica', 'Tak, bo zajmuje mniej', 'Nie, lepszy HashSet'], 'Rozmiar jest stały, a pola czytasz po numerach. To dokładnie zadanie dla tablicy.'),
    99: Q('B', 'Ostatnie 1000 odczytów czujnika, milion razy na sekundę. Co będzie najoszczędniejsze?', ['LinkedList<Integer>', 'Tablica 1000 liczb nadpisywana w kółko', 'Milion osobnych zmiennych', 'Stos'], 'Następne miejsce to (i + 1) % 1000. Nie powstaje ani jeden nowy obiekt, więc GC odpoczywa.'),
    100: Q('D', 'Co najlepiej zapamiętać o LinkedList?', ['Jest zawsze szybsza', 'Nie wolno jej używać', 'Służy tylko do liczb', 'Szybkie końce, wolny środek'], 'Końce są pod ręką, do środka trzeba dojść. Stąd role kolejki i stosu.'),
  },
  grafiki: [
    { plik: 'q-koszt', pytania: [4, 5, 13, 77, 81, 83, 100], svg: ['warstwy', { title: 'Lista 1000 elementów: ile pracy wymaga operacja',
      alt: 'LinkedList na końcach robi stałą pracę, get(500) to 500 kroków, a ArrayList przy add(0) przesuwa 1000 elementów, za to get jest natychmiastowe.',
      rows: [{ name: 'addFirst(x)', desc: 'LinkedList: kilka strzałek, ArrayList: przesuń 1000', tag: 'Linked', tone: 'ok' }, { name: 'addLast(x)', desc: 'obie od razu', tag: 'remis', tone: 'brak' }, { name: 'get(500)', desc: 'LinkedList: 500 kroków, ArrayList: od razu', tag: 'Array', tone: 'net' }, { name: 'get(990)', desc: 'LinkedList: około 10 kroków od końca', tag: 'Array', tone: 'net' }], note: 'Po prawej zwycięzca. O zwykłej liście decyduje najczęściej get().' }] },
    { plik: 'q-lifo-fifo', pytania: [31, 32, 33, 36, 37, 38, 89], svg: ['warstwy', { title: 'Wchodzą po kolei 1, 2, 3. Kto wyjdzie pierwszy?',
      alt: 'Stos po trzech push to 3, 2, 1 i pop oddaje 3. Kolejka po trzech offer to 1, 2, 3 i poll oddaje 1.',
      rows: [{ name: 'stos: push', desc: 'dokłada z przodu', tag: '[3, 2, 1]', tone: 'host' }, { name: 'stos: pop', desc: 'zabiera z przodu', tag: 'wychodzi 3', tone: 'host' }, { name: 'kolejka: offer', desc: 'dokłada na końcu', tag: '[1, 2, 3]', tone: 'net' }, { name: 'kolejka: poll', desc: 'zabiera z przodu', tag: 'wychodzi 1', tone: 'net' }], note: 'Talerze kontra kolejka w sklepie.' }] },
    { plik: 'q-pusta', pytania: [23, 24, 25, 26, 34, 35], svg: ['warstwy', { title: 'Cztery metody na przodzie kolejki',
      alt: 'getFirst i peekFirst nie zabierają, removeFirst i pollFirst zabierają. Na pustej get i remove rzucają wyjątek, a peek i poll oddają null.',
      rows: [{ name: 'getFirst()', desc: 'patrzy', tag: 'pusta: wyjątek', tone: 'no' }, { name: 'peekFirst()', desc: 'patrzy', tag: 'pusta: null', tone: 'ok' }, { name: 'removeFirst()', desc: 'zabiera', tag: 'pusta: wyjątek', tone: 'no' }, { name: 'pollFirst()', desc: 'zabiera', tag: 'pusta: null', tone: 'ok' }], note: 'pop() to removeFirst(), poll() to pollFirst(), peek() to peekFirst().' }] },
    { plik: 'q-usuwanie', pytania: [7, 18, 41, 42], svg: ['pamiec', { title: 'Usunięcie B: sąsiedzi podają sobie ręce',
      alt: 'Węzeł A wskazuje teraz bezpośrednio C. Węzeł B jest odłączony i nikt go nie wskazuje.',
      vars: [{ name: 'first', to: 0, row: 0 }], objects: [{ name: 'węzeł A', lines: ['następny: C'], col: 0, row: 0, tone: 'net', to: 1 }, { name: 'węzeł C', lines: ['poprzedni: A'], col: 1, row: 0, tone: 'net' }, { name: 'węzeł B', lines: ['odłączony'], col: 0, row: 1, tone: 'brak' }], note: 'Dwie zmienione strzałki, nic się nie przesunęło. B posprząta GC.' }] },
    { plik: 'q-jozef', pytania: [53, 54, 69, 70], svg: ['przeplyw', { title: 'Co drugi odpada: [1, 2, 3, 4]',
      alt: 'Po odpadnięciu 2 zostaje 3, 4, 1. Po odpadnięciu 4 zostaje 1, 3. Po odpadnięciu 3 zostaje 1.',
      steps: [{ code: 'odpada 2', lines: ['1 na koniec', '[3, 4, 1]'], tone: 'net' }, { code: 'odpada 4', lines: ['3 na koniec', '[1, 3]'], tone: 'net' }, { code: 'odpada 3', lines: ['1 na koniec', '[1]'], tone: 'host' }, { code: 'wygrywa 1', lines: ['sam w kółku'], tone: 'ok' }], note: 'Przeniesienie z przodu na koniec zamienia kolejkę w kółko.' }] },
    { plik: 'q-okno', pytania: [55, 67, 68], svg: ['przeplyw', { title: 'Okno trzech ostatnich pomiarów',
      alt: 'Okno 1, 2, 3 ma sumę 6. Przychodzi 4 i sumę 6 zwiększamy o 4, a zmniejszamy o najstarszą 1. Nowe okno 2, 3, 4 ma sumę 9.',
      steps: [{ code: '[1, 2, 3]', lines: ['suma 6'], tone: 'net' }, { code: 'offer(4)', lines: ['6 + 4 = 10'], tone: 'host' }, { code: 'poll(): 1', lines: ['10 - 1 = 9'], tone: 'no' }, { code: '[2, 3, 4]', lines: ['suma 9'], tone: 'ok' }], note: 'Najstarszy jest z przodu, bo nowe dokładasz na końcu.' }] },
    { plik: 'q-wstaw', pytania: [46, 47], svg: ['warstwy', { title: 'Wstawianie 5 do [1, 3, 7]',
      alt: 'Iterator mija 1, 3 i 7. Siódemka jest większa, więc previous cofa go przed siódemkę i add wstawia tam piątkę.',
      rows: [{ name: 'next(), next()', desc: '1  3 | 7', tag: 'mniejsze, dalej', tone: 'net' }, { name: 'next()', desc: '1  3  7 |', tag: '7 > 5, stop', tone: 'host' }, { name: 'previous()', desc: '1  3 | 7', tag: 'krok wstecz', tone: 'vio' }, { name: 'add(5)', desc: '1  3  5 | 7', tag: 'gotowe', tone: 'ok' }], note: 'Bez previous() wyszłoby [1, 3, 7, 5].' }] },
    { plik: 'q-historia', pytania: [51, 86], svg: ['warstwy', { title: 'Dwa stosy w przeglądarce',
      alt: 'Na stronie C stos wstecz to B, A. Po cofnięciu bieżąca to B, wstecz A, naprzód C. Po otwarciu D stos naprzód jest pusty.',
      rows: [{ name: 'jesteś na C', desc: 'wstecz: B, A, naprzód: pusto', tag: 'start', tone: 'net' }, { name: 'klik „wstecz”', desc: 'wstecz: A, naprzód: C', tag: 'jesteś na B', tone: 'host' }, { name: 'otwierasz D', desc: 'wstecz: B, A, naprzód: pusto', tag: 'jesteś na D', tone: 'ok' }], note: 'Otwarcie nowej strony kasuje drogę do C.' }] },
  ],
};
