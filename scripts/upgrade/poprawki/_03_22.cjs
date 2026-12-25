// 03/22 Queue
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Kolejka oddaje elementy w tej kolejności, w jakiej przyszły. Poznasz jej metody i zobaczysz, jak pomaga znaleźć najkrótszą drogę, np. w labiryncie.' },
    { naglowek: 'Czym jest Queue — i czym NIE jest', nowyNaglowek: 'Czym jest Queue', tekst: '`Queue` to interfejs. Zwykła kolejka działa tak: kto pierwszy wszedł, ten pierwszy wychodzi. Po angielsku to „first in, first out”, w skrócie FIFO.\n\nNie każda klasa się tego trzyma. `PriorityQueue` też jest `Queue`, ale oddaje najpierw najważniejszy element.' },
    { naglowek: 'Queue jako kolejka do kasy', nowyNaglowek: 'Kolejka do kasy', tekst: 'Nowa osoba staje na końcu. Kasjer obsługuje tę z przodu. Nikt nie wchodzi w środek, dlatego `Queue` nie ma metody `add` z numerem miejsca.' },
    { naglowek: 'Trzy pary metod, dwa style obsługi błędów', nowyNaglowek: 'Dwie wersje każdej metody', tekst: 'Różnią się tym, co robią, gdy się nie uda: jedna rzuca wyjątek, druga daje spokojną odpowiedź.', kod: `             wyjątek      spokojnie
dodaj        add(x)       offer(x)   false, gdy pełna
zabierz      remove()     poll()     null, gdy pusta
podejrzyj    element()    peek()     null, gdy pusta`, grafika: { plik: 'metody', svg: ['warstwy', {
      title: 'Pusta kolejka: co dostaniesz?',
      alt: 'poll i peek zwracają null, remove i element rzucają NoSuchElementException.',
      rows: [{ name: 'poll()', desc: 'chce zabrać', tag: 'null', tone: 'ok' }, { name: 'peek()', desc: 'chce podejrzeć', tag: 'null', tone: 'ok' }, { name: 'remove()', desc: 'chce zabrać', tag: 'wyjątek', tone: 'no' }, { name: 'element()', desc: 'chce podejrzeć', tag: 'wyjątek', tone: 'no' }],
      note: 'Wyjątek to NoSuchElementException.' }] } },
    { naglowek: 'Podstawowe operacje: offer, poll, peek', nowyNaglowek: 'offer, poll i peek', tekst: 'Do zwykłej kolejki bierz `ArrayDeque`.', kod: `Queue<String> kolejka = new ArrayDeque<>();
kolejka.offer("Ala");
kolejka.offer("Ola");
System.out.println(kolejka.peek()); // Ala, zostaje
System.out.println(kolejka.poll()); // Ala, wychodzi
System.out.println(kolejka);        // [Ola]` },
    { naglowek: 'Praktyczny przypadek: BFS — przeszukiwanie grafu wszerz', nowyNaglowek: 'Praktyka: przeszukiwanie wszerz', tekst: 'Masz miejsca i połączenia między nimi, czyli graf. Zaczynasz od jednego i chcesz odwiedzić wszystkie, od najbliższych do najdalszych. To przeszukiwanie wszerz, po angielsku „breadth-first search” (BFS).\n\nMiejsce zaznacz jako znane od razu, gdy dodajesz je do kolejki. Inaczej trafi do niej kilka razy.', kod: `Map<Integer, List<Integer>> graf = Map.of(
    1, List.of(2, 3), 2, List.of(4), 3, List.of(4), 4, List.of());
Queue<Integer> kolejka = new ArrayDeque<>(List.of(1));
Set<Integer> znane = new LinkedHashSet<>(List.of(1));

while (!kolejka.isEmpty()) {
    int miejsce = kolejka.poll();
    for (int sasiad : graf.get(miejsce)) {
        if (znane.add(sasiad)) kolejka.offer(sasiad); // tylko nowe
    }
}
System.out.println(znane); // [1, 2, 3, 4]` },
    { naglowek: 'Co dzieje się krok po kroku w pętli BFS', nowyNaglowek: 'Krok po kroku', tekst: '1. Start trafia do kolejki.\n2. Zabierasz miejsce z przodu.\n3. Jego nowych sąsiadów dodajesz na koniec.\n4. Powtarzasz, aż kolejka będzie pusta.\n\nBliżsi stoją przed dalszymi, więc zawsze najpierw obejrzysz wszystko w odległości 1, potem 2 i tak dalej. Gdybyś zamiast kolejki użył stosu, szedłbyś jedną drogą jak najdalej. To przeszukiwanie w głąb (DFS).', grafika: { plik: 'fale', svg: ['przeplyw', {
      title: 'Kolejka w kolejnych krokach',
      alt: 'Najpierw w kolejce jest 1, potem 2 i 3, potem 3 i 4, potem 4, a na końcu jest pusta.',
      steps: [{ code: '[1]', lines: ['start'], tone: 'net' }, { code: '[2, 3]', lines: ['zabrano 1', 'doszły 2 i 3'], tone: 'host' }, { code: '[3, 4]', lines: ['zabrano 2', 'doszło 4'], tone: 'host' }, { code: '[4]', lines: ['zabrano 3', '4 już znane'], tone: 'vio' }, { code: '[]', lines: ['zabrano 4', 'koniec'], tone: 'ok' }],
      note: 'Połączenia: 1 z 2 i 3, a 2 i 3 z 4.' }] } },
    { naglowek: 'Nie każdy Queue to FIFO', nowyNaglowek: 'Kolejka z priorytetem', tekst: '`PriorityQueue` oddaje najpierw najmniejszy element albo ten, który wskaże komparator. Jeśli metoda dostaje typ `Queue`, sama nie wie, w jakiej kolejności będą wychodzić elementy. To zależy od klasy.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zadania wykonywane w kolejności zgłoszeń, np. wydruki.\n- Najkrótsza droga w labiryncie lub sieci znajomych.\n- Wypisywanie drzewa poziom po poziomie.\n- Przekazywanie zadań między wątkami, przez `BlockingQueue`.' },
    { naglowek: 'Pułapka: użycie remove()/element() zamiast poll()/peek() na potencjalnie pustej kolejce', nowyNaglowek: 'Pułapka: pusta kolejka to nie błąd', tekst: 'Kolejka zwykle w końcu się opróżnia i to normalne. `remove()` i `element()` rzucą wtedy wyjątek. Użyj ich tylko tam, gdzie pusta kolejka naprawdę znaczy błąd w programie.' },
    { naglowek: 'element() na kolejce, która może być pusta', nowyNaglowek: 'element() na pustej kolejce', tekst: 'Program zatrzyma się na wyjątku.', kod: `Queue<Integer> zadania = new ArrayDeque<>();
int nastepne = zadania.element(); // NoSuchElementException` },
    { naglowek: 'Naprawa: peek() zwraca null zamiast rzucać wyjątek', nowyNaglowek: 'Naprawa: peek() i sprawdzenie null', tekst: 'Zmienna musi być typu `Integer`. Przy `int` wartość `null` też rzuciłaby wyjątek.', kod: `Queue<Integer> zadania = new ArrayDeque<>();
Integer nastepne = zadania.peek();
if (nastepne == null) {
    System.out.println("Brak zadań");
}` },
    { naglowek: 'Kiedy która implementacja Queue', nowyNaglowek: 'Którą klasę wybrać', tekst: '- Zwykła kolejka: `ArrayDeque`.\n- Najpierw najważniejsze: `PriorityQueue`.\n- Kilka wątków, czekanie na zadania: `ArrayBlockingQueue` albo `LinkedBlockingQueue`.\n- Kilka wątków, bez czekania: `ConcurrentLinkedQueue`.\n- `LinkedList` też jest kolejką, ale zwykle wolniejszą. Jako jedyna z nich przyjmuje `null`, co tylko myli przy `poll()`.' },
    { naglowek: 'Katalog metod: Queue (interfejs podstawowy)', nowyNaglowek: 'Metody', tekst: '- `offer(x)`, `add(x)`: dodaje na koniec,\n- `poll()`, `remove()`: zabiera z przodu,\n- `peek()`, `element()`: pokazuje pierwszy,\n- `remove(x)`: usuwa podaną wartość z dowolnego miejsca,\n- `contains(x)`, `size()`, `isEmpty()`, `clear()`: jak w innych kolekcjach.\n\nPętla for-each idzie od przodu do końca i nic nie usuwa. W `PriorityQueue` kolejność w pętli jest przypadkowa, po kolei wychodzą tylko przez `poll()`.', kod: `Queue<String> kolejka = new ArrayDeque<>();
System.out.println(kolejka.poll());    // null
kolejka.offer("jedyny");
System.out.println(kolejka.element()); // jedyny
System.out.println(kolejka.size());    // 1` },
    { naglowek: 'Podsumowanie', tekst: '`Queue` oddaje to, co przyszło pierwsze. Używaj `offer`, `poll` i `peek`, bo pusta kolejka to zwykła sytuacja. Domyślna klasa to `ArrayDeque`. Kolejka pomaga szukać najkrótszej drogi, bo najpierw sprawdza to, co bliżej.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Do kolejki dodaj A, B, C. Wypisz peek(), dwa razy poll() i to, co zostało.', hint: 'peek() tylko pokazuje, poll() zabiera.', solution: imp('ArrayDeque', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new ArrayDeque<>();
    queue.offer("A");
    queue.offer("B");
    queue.offer("C");
    System.out.println(queue.peek()); // A
    System.out.println(queue.poll()); // A
    System.out.println(queue.poll()); // B
    System.out.println(queue);        // [C]
}` },
    2: { prompt: 'Do kolejki dodaj 1, 2, 3. Wypisz element() i remove(), opróżnij kolejkę i wywołaj remove() jeszcze raz. Złap wyjątek.', hint: 'Na pustej kolejce remove() rzuca NoSuchElementException.', solution: imp('ArrayDeque', 'List', 'NoSuchElementException', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> queue = new ArrayDeque<>(List.of(1, 2, 3));
    System.out.println(queue.element()); // 1
    System.out.println(queue.remove());  // 1
    queue.clear();
    try {
        queue.remove();
    } catch (NoSuchElementException e) {
        System.out.println("kolejka jest pusta");
    }
}` },
    3: { prompt: 'Na pustej kolejce wywołaj peek() i poll(). Wypisz wyniki. Co się stanie, gdy wynik poll() z Queue<Integer> zapiszesz do int?', hint: 'null nie zamieni się na int, więc poleci NullPointerException.', solution: imp('ArrayDeque', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> queue = new ArrayDeque<>();
    System.out.println(queue.peek()); // null
    System.out.println(queue.poll()); // null
    try {
        int n = queue.poll();
        System.out.println(n);
    } catch (NullPointerException e) {
        System.out.println("null nie zmieści się w int");
    }
}` },
    4: { prompt: 'Zrób kolejkę jako LinkedList z 1–5 i opróżnij ją w pętli. Zamień klasę na ArrayDeque. Ile linii trzeba zmienić?', hint: 'Zmienna ma typ Queue, więc zmieniasz tylko to, co stoi po new.', solution: imp('ArrayDeque', 'LinkedList', 'Queue') + `static void fillAndDrain(Queue<Integer> queue) {
    for (int i = 1; i <= 5; i++) queue.offer(i);
    while (!queue.isEmpty()) System.out.print(queue.poll() + " ");
    System.out.println();
}

public static void main(String[] args) {
    fillAndDrain(new LinkedList<>()); // 1 2 3 4 5
    fillAndDrain(new ArrayDeque<>()); // 1 2 3 4 5, zmienia się jedno miejsce
}` },
    5: { prompt: 'Do kolejki dodaj 5 napisów. Wypisz size(), zabierz dwa i wypisz size() ponownie.', hint: 'Każde poll() zmniejsza size() o 1.', solution: imp('ArrayDeque', 'List', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new ArrayDeque<>(List.of("a", "b", "c", "d", "e"));
    System.out.println(queue.size()); // 5
    queue.poll();
    queue.poll();
    System.out.println(queue.size()); // 3
}` },
    6: { prompt: 'Zasymuluj kasę: w kolejce stoi Klient1–Klient3. Po obsłużeniu pierwszego dochodzi Klient4. Wypisz, w jakiej kolejności są obsługiwani.', hint: 'Nowy klient staje na końcu, więc nikogo nie wyprzedzi.', solution: imp('ArrayDeque', 'List', 'Queue') + `public static void main(String[] args) {
    Queue<String> clients = new ArrayDeque<>(List.of("Klient1", "Klient2", "Klient3"));
    System.out.println(clients.poll()); // Klient1
    clients.offer("Klient4");
    while (!clients.isEmpty()) System.out.println(clients.poll()); // Klient2, Klient3, Klient4
}` },
    7: { prompt: 'Do PriorityQueue i ArrayDeque dodaj 50, 10, 40, 20, 30. Opróżnij obie i porównaj kolejność.', hint: 'Pierwsza oddaje od najmniejszej, druga tak, jak przyszły.', solution: imp('ArrayDeque', 'List', 'PriorityQueue', 'Queue') + `static void drain(Queue<Integer> queue) {
    while (!queue.isEmpty()) System.out.print(queue.poll() + " ");
    System.out.println();
}

public static void main(String[] args) {
    List<Integer> numbers = List.of(50, 10, 40, 20, 30);
    drain(new PriorityQueue<>(numbers)); // 10 20 30 40 50
    drain(new ArrayDeque<>(numbers));    // 50 10 40 20 30
}` },
    8: { prompt: 'Do PriorityQueue dodaj "a", "abc", "ab", "abcd" tak, by najdłuższe wychodziły pierwsze.', hint: 'Comparator.comparingInt(String::length).reversed().', solution: imp('Comparator', 'List', 'PriorityQueue', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new PriorityQueue<>(Comparator.comparingInt(String::length).reversed());
    queue.addAll(List.of("a", "abc", "ab", "abcd"));
    while (!queue.isEmpty()) System.out.println(queue.poll()); // abcd, abc, ab, a
}` },
    9: { prompt: 'Skopiuj kolejkę 1–5 do listy, nie psując kolejki. Zmień listę i wypisz obie.', hint: 'new ArrayList<>(queue) tworzy osobną listę.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> queue = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
    List<Integer> list = new ArrayList<>(queue);
    list.remove(0);
    System.out.println(queue); // [1, 2, 3, 4, 5]
    System.out.println(list);  // [2, 3, 4, 5]
}` },
    10: { prompt: 'Przejdź po kolejce w, x, y, z dwa razy: pętlą for-each i pętlą z poll(). Po każdej wypisz size().', hint: 'for-each tylko patrzy, a poll() zabiera.', solution: imp('ArrayDeque', 'List', 'Queue') + `public static void main(String[] args) {
    Queue<String> queue = new ArrayDeque<>(List.of("w", "x", "y", "z"));
    for (String s : queue) System.out.print(s + " ");
    System.out.println(queue.size()); // w x y z 4
    while (!queue.isEmpty()) System.out.print(queue.poll() + " ");
    System.out.println(queue.size()); // w x y z 0
}` },
    11: { prompt: 'Napisz klasę Recent, która pamięta najwyżej 3 ostatnie liczby. Dodaj 1–5 i po każdej wypisz stan.', hint: 'Gdy jest już 3, najpierw poll(), potem offer().', solution: imp('ArrayDeque', 'Queue') + `static class Recent {
    private final Queue<Integer> items = new ArrayDeque<>();
    private final int limit;

    Recent(int limit) { this.limit = limit; }

    void add(int x) {
        if (items.size() == limit) items.poll(); // wypada najstarsza
        items.offer(x);
    }

    @Override public String toString() { return items.toString(); }
}

public static void main(String[] args) {
    Recent recent = new Recent(3);
    for (int i = 1; i <= 5; i++) {
        recent.add(i);
        System.out.println(recent); // na końcu [3, 4, 5]
    }
}` },
    12: { prompt: 'Zrób rekord Task(nazwa, priorytet) i PriorityQueue, w której mniejszy numer jest pilniejszy. Przy równym numerze ma wygrać to, co przyszło wcześniej. Dodaj 5 zadań, w tym dwa z numerem 1.', hint: 'PriorityQueue nie pamięta, co przyszło pierwsze. Dodaj do rekordu numer zgłoszenia i porównaj go przez thenComparingInt().', solution: imp('Comparator', 'PriorityQueue', 'Queue') + `record Task(String name, int priority, int order) { }

public static void main(String[] args) {
    Queue<Task> tasks = new PriorityQueue<>(
        Comparator.comparingInt(Task::priority).thenComparingInt(Task::order));
    int order = 0;
    tasks.offer(new Task("wdrożenie", 3, order++));
    tasks.offer(new Task("błąd logowania", 1, order++));
    tasks.offer(new Task("opis", 5, order++));
    tasks.offer(new Task("błąd płatności", 1, order++));
    tasks.offer(new Task("awaria", 0, order++));
    while (!tasks.isEmpty()) System.out.println(tasks.poll().name());
    // awaria, błąd logowania, błąd płatności, wdrożenie, opis
}` },
    13: { prompt: 'Porównaj czas ArrayDeque i LinkedList: utrzymuj w kolejce 1000 elementów i wykonaj 5 milionów par offer() i poll(). Powtórz 5 razy.', hint: 'Jedna metoda time(Queue<Integer>) dla obu. Patrz na ostatnie wyniki, bo pierwsze bywają zawyżone.', solution: imp('ArrayDeque', 'LinkedList', 'Queue') + `static long time(Queue<Integer> queue) {
    for (int i = 0; i < 1000; i++) queue.offer(i);
    long start = System.nanoTime();
    for (int i = 0; i < 5_000_000; i++) queue.offer(queue.poll());
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) {
    for (int i = 1; i <= 5; i++) {
        System.out.println(i + ". ArrayDeque " + time(new ArrayDeque<>())
            + " ms, LinkedList " + time(new LinkedList<>()) + " ms");
    }
}` },
    14: { prompt: 'Do LinkedBlockingQueue na 3 miejsca dodawaj po kolei 8 elementów przez offer(). Po co drugim zabierz jeden przez poll(). Wypisz stan i to, które elementy się nie zmieściły.', hint: 'offer() zwraca false, gdy brak miejsca. Element przepada, jeśli nic z tym nie zrobisz.', solution: imp('concurrent.BlockingQueue', 'concurrent.LinkedBlockingQueue') + `public static void main(String[] args) {
    BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(3);
    for (int i = 1; i <= 8; i++) {
        if (!queue.offer(i)) System.out.println(i + " się nie zmieścił");
        if (i % 2 == 0) queue.poll();
        System.out.println(queue);
    }
}` },
    15: { prompt: 'Do ArrayBlockingQueue na 3 miejsca dodaj 1–3. Porównaj offer(4) i add(4). Zwolnij miejsce i dodaj 4 jeszcze raz.', hint: 'offer() da false, add() rzuci IllegalStateException.', solution: imp('List', 'Queue', 'concurrent.ArrayBlockingQueue') + `public static void main(String[] args) {
    Queue<Integer> queue = new ArrayBlockingQueue<>(3, false, List.of(1, 2, 3));
    System.out.println(queue.offer(4)); // false
    try {
        queue.add(4);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Queue full
    }
    queue.poll();
    System.out.println(queue.offer(4) + " " + queue); // true [2, 3, 4]
}` },
    16: { prompt: 'Są trzy kasy, każda ma swoją kolejkę: 101–103, 201–202, 301–304. Obsługuj po jednej osobie z każdej kasy na zmianę, aż wszyscy przejdą. Wypisz kolejność.', hint: 'Pusta kolejka da z poll() null, więc ją pomijasz. Skończ, gdy w całej rundzie nikogo nie było.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `public static void main(String[] args) {
    List<Queue<Integer>> desks = List.of(
        new ArrayDeque<>(List.of(101, 102, 103)),
        new ArrayDeque<>(List.of(201, 202)),
        new ArrayDeque<>(List.of(301, 302, 303, 304)));
    List<Integer> served = new ArrayList<>();
    boolean anyone = true;
    while (anyone) {
        anyone = false;
        for (Queue<Integer> desk : desks) {
            Integer client = desk.poll();
            if (client != null) {
                served.add(client);
                anyone = true;
            }
        }
    }
    System.out.println(served); // [101, 201, 301, 102, 202, 302, 103, 303, 304]
}` },
    17: { prompt: 'Odwróć kolejkę 1–5 za pomocą stosu.', hint: 'Przełóż wszystko na stos, a potem ze stosu z powrotem do kolejki.', solution: imp('ArrayDeque', 'Deque', 'List', 'Queue') + `static void reverse(Queue<Integer> queue) {
    Deque<Integer> stack = new ArrayDeque<>();
    while (!queue.isEmpty()) stack.push(queue.poll());
    while (!stack.isEmpty()) queue.offer(stack.pop());
}

public static void main(String[] args) {
    Queue<Integer> queue = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
    reverse(queue);
    System.out.println(queue); // [5, 4, 3, 2, 1]
}` },
    18: { prompt: 'Połącz dwie posortowane kolejki w jedną posortowaną. Sprawdź 1, 3, 5 i 2, 4, 6 oraz 1, 2 i 5, 6, 7.', hint: 'Porównuj pierwsze elementy i zabieraj mniejszy. Gdy jedna się skończy, dołóż resztę drugiej.', solution: imp('ArrayDeque', 'List', 'Queue') + `static Queue<Integer> merge(Queue<Integer> a, Queue<Integer> b) {
    Queue<Integer> result = new ArrayDeque<>();
    while (!a.isEmpty() && !b.isEmpty()) {
        result.offer(a.peek() <= b.peek() ? a.poll() : b.poll());
    }
    result.addAll(a); // jedna z nich jest już pusta
    result.addAll(b);
    return result;
}

public static void main(String[] args) {
    System.out.println(merge(new ArrayDeque<>(List.of(1, 3, 5)), new ArrayDeque<>(List.of(2, 4, 6)))); // [1, 2, 3, 4, 5, 6]
    System.out.println(merge(new ArrayDeque<>(List.of(1, 2)), new ArrayDeque<>(List.of(5, 6, 7))));    // [1, 2, 5, 6, 7]
}` },
    19: { prompt: 'Dla liczb 1, 3, -1, -3, 5, 3, 6, 7 policz sumy każdych trzech sąsiednich. Nie licz każdej sumy od nowa.', hint: 'Dodaj nową liczbę do sumy, a gdy w kolejce jest już więcej niż 3, odejmij najstarszą.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `static List<Integer> sums(int[] numbers, int size) {
    Queue<Integer> window = new ArrayDeque<>();
    List<Integer> result = new ArrayList<>();
    int sum = 0;
    for (int n : numbers) {
        window.offer(n);
        sum += n;
        if (window.size() > size) sum -= window.poll();
        if (window.size() == size) result.add(sum);
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(sums(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)); // [3, -1, 1, 5, 14, 16]
}` },
    20: { prompt: 'Siedem osób stoi w kole. Co trzecia odpada, aż zostanie jedna. Wypisz, kto odpadał i kto wygrał.', hint: 'Dwie osoby przełóż na koniec kolejki, a trzecią usuń.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> circle = new ArrayDeque<>();
    for (int i = 1; i <= 7; i++) circle.offer(i);
    List<Integer> out = new ArrayList<>();
    while (circle.size() > 1) {
        for (int i = 0; i < 2; i++) circle.offer(circle.poll()); // ci zostają
        out.add(circle.poll());
    }
    System.out.println(out);           // [3, 6, 2, 7, 5, 1]
    System.out.println(circle.peek()); // 4
}` },
    21: { prompt: 'Znajdź najkrótszą drogę między miejscami 1 i 6. Połączenia: 1–2, 1–3, 2–4, 3–5, 4–6, 5–6, 1–4. Wypisz całą drogę. Gdy jej nie ma, zwróć pustą listę.', hint: 'Zapisuj w mapie, skąd przyszedłeś do każdego miejsca. Drogę odtwórz od celu do startu.', solution: imp('ArrayDeque', 'HashMap', 'LinkedList', 'List', 'Map', 'Queue') + `static List<Integer> path(Map<Integer, List<Integer>> graph, int start, int target) {
    Map<Integer, Integer> from = new HashMap<>(); // skąd przyszliśmy, zarazem lista znanych
    Queue<Integer> queue = new ArrayDeque<>();
    from.put(start, null);
    queue.offer(start);
    while (!queue.isEmpty() && !from.containsKey(target)) {
        int place = queue.poll();
        for (int next : graph.getOrDefault(place, List.of())) {
            if (!from.containsKey(next)) {
                from.put(next, place);
                queue.offer(next);
            }
        }
    }
    LinkedList<Integer> path = new LinkedList<>();
    if (!from.containsKey(target)) return path;
    for (Integer p = target; p != null; p = from.get(p)) path.addFirst(p);
    return path;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = Map.of(
        1, List.of(2, 3, 4), 2, List.of(1, 4), 3, List.of(1, 5),
        4, List.of(2, 6, 1), 5, List.of(3, 6), 6, List.of(4, 5));
    System.out.println(path(graph, 1, 6)); // [1, 4, 6]
    System.out.println(path(graph, 1, 9)); // []
}` },
    22: { prompt: 'Znajdź długość najkrótszej drogi z lewego górnego do prawego dolnego rogu labiryntu (. to przejście, # to ściana). Gdy drogi nie ma, zwróć -1.', hint: 'W kolejce trzymaj pola. Tablica dist mówi, ile kroków jest do każdego pola, a -1 znaczy „jeszcze nie byłem”.', solution: imp('ArrayDeque', 'Arrays', 'Queue') + `static int shortest(String... maze) {
    int rows = maze.length, cols = maze[0].length();
    int[][] dist = new int[rows][cols];
    for (int[] row : dist) Arrays.fill(row, -1);
    Queue<int[]> queue = new ArrayDeque<>();
    queue.offer(new int[]{0, 0});
    dist[0][0] = 0;
    int[][] moves = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};
    while (!queue.isEmpty()) {
        int[] here = queue.poll();
        for (int[] move : moves) {
            int r = here[0] + move[0], c = here[1] + move[1];
            if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
            if (maze[r].charAt(c) == '#' || dist[r][c] != -1) continue;
            dist[r][c] = dist[here[0]][here[1]] + 1;
            queue.offer(new int[]{r, c});
        }
    }
    return dist[rows - 1][cols - 1];
}

public static void main(String[] args) {
    System.out.println(shortest(
        "..#..",
        ".#...",
        "...#.",
        "##.#.",
        ".....")); // 8
    System.out.println(shortest(".#", "#.")); // -1
}` },
    23: { prompt: 'Zbuduj drzewo: 1 ma dzieci 2 i 3, 2 ma 4 i 5, a 3 ma 6 po prawej. Wypisz je poziomami, każdy w osobnym wierszu.', hint: 'Zanim zaczniesz poziom, zapamiętaj size(). Tyle elementów do niego należy, a dzieci dojdą za nimi.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `record Node(int value, Node left, Node right) { }

public static void main(String[] args) {
    Node root = new Node(1,
        new Node(2, new Node(4, null, null), new Node(5, null, null)),
        new Node(3, null, new Node(6, null, null)));
    Queue<Node> queue = new ArrayDeque<>();
    queue.offer(root);
    while (!queue.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        for (int left = queue.size(); left > 0; left--) {
            Node node = queue.poll();
            level.add(node.value());
            if (node.left() != null) queue.offer(node.left());
            if (node.right() != null) queue.offer(node.right());
        }
        System.out.println(level); // [1], [2, 3], [4, 5, 6]
    }
}` },
    24: { prompt: 'Na planszy 2 to zgniła pomarańcza, 1 świeża, 0 puste pole. Co minutę zgniła psuje sąsiadów z czterech stron. Po ilu minutach zgniją wszystkie? Gdy to niemożliwe, zwróć -1.', hint: 'Na początku włóż do kolejki wszystkie zgniłe naraz. Jedna minuta to jeden poziom, więc zapamiętaj size().', solution: imp('ArrayDeque', 'Queue') + `static int minutes(int[][] grid) { // zmienia przekazaną planszę
    Queue<int[]> queue = new ArrayDeque<>();
    int fresh = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[r].length; c++) {
            if (grid[r][c] == 2) queue.offer(new int[]{r, c});
            if (grid[r][c] == 1) fresh++;
        }
    }
    int[][] moves = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};
    int minutes = 0;
    while (fresh > 0 && !queue.isEmpty()) {
        for (int left = queue.size(); left > 0; left--) {
            int[] here = queue.poll();
            for (int[] move : moves) {
                int r = here[0] + move[0], c = here[1] + move[1];
                if (r < 0 || r >= grid.length || c < 0 || c >= grid[r].length || grid[r][c] != 1) continue;
                grid[r][c] = 2;
                fresh--;
                queue.offer(new int[]{r, c});
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}

public static void main(String[] args) {
    System.out.println(minutes(new int[][]{{2, 1, 1}, {1, 1, 0}, {0, 1, 1}})); // 4
    System.out.println(minutes(new int[][]{{2, 0, 1}}));                       // -1
    System.out.println(minutes(new int[][]{{0, 2}}));                          // 0
}` },
    25: { prompt: 'Zadania oznaczono literami. Po wykonaniu litery trzeba odczekać 2 kroki, zanim zrobi się ją znowu. Ułóż najkrótszy plan dla AAABBB i dla AAABC. Przerwę oznacz _.', hint: 'W PriorityQueue trzymaj litery gotowe, najpierw te, których zostało najwięcej. W zwykłej kolejce trzymaj odpoczywające, razem z krokiem powrotu.', solution: imp('ArrayDeque', 'Comparator', 'Map', 'PriorityQueue', 'Queue', 'TreeMap') + `record Job(char name, int left, int readyAt) { }

static String plan(String tasks, int rest) {
    Map<Character, Integer> counts = new TreeMap<>();
    for (char c : tasks.toCharArray()) counts.merge(c, 1, Integer::sum);
    Queue<Job> ready = new PriorityQueue<>(
        Comparator.comparingInt(Job::left).reversed().thenComparing(Job::name));
    counts.forEach((name, count) -> ready.offer(new Job(name, count, 0)));
    Queue<Job> resting = new ArrayDeque<>(); // wracają w tej samej kolejności

    StringBuilder result = new StringBuilder();
    while (!ready.isEmpty() || !resting.isEmpty()) {
        int step = result.length();
        if (!resting.isEmpty() && resting.peek().readyAt() <= step) ready.offer(resting.poll());
        if (ready.isEmpty()) {
            result.append('_');
            continue;
        }
        Job job = ready.poll();
        result.append(job.name());
        if (job.left() > 1) resting.offer(new Job(job.name(), job.left() - 1, step + rest + 1));
    }
    return result.toString();
}

public static void main(String[] args) {
    System.out.println(plan("AAABBB", 2)); // AB_AB_AB
    System.out.println(plan("AAABC", 2));  // ABCA__A
}` },
    26: { prompt: 'Znajdź 2 liczby, które najczęściej występują w 1, 1, 1, 2, 2, 3, 3, 3, 3, 4. Nie sortuj wszystkich.', hint: 'Policz je w mapie. W PriorityQueue trzymaj najwyżej 2 wpisy i wyrzucaj ten z najmniejszą liczbą.', solution: imp('Comparator', 'HashMap', 'LinkedList', 'List', 'Map', 'PriorityQueue', 'Queue') + `static List<Integer> top(int k, int... numbers) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int n : numbers) counts.merge(n, 1, Integer::sum);
    Queue<Map.Entry<Integer, Integer>> best = new PriorityQueue<>(Comparator.comparingInt(Map.Entry::getValue));
    for (Map.Entry<Integer, Integer> entry : counts.entrySet()) {
        best.offer(entry);
        if (best.size() > k) best.poll(); // odpada najrzadszy
    }
    LinkedList<Integer> result = new LinkedList<>();
    while (!best.isEmpty()) result.addFirst(best.poll().getKey()); // najczęstszy wychodzi ostatni
    return result;
}

public static void main(String[] args) {
    System.out.println(top(2, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4)); // [3, 1]
}` },
    27: { prompt: 'Jeden wątek wkłada do kolejki na 5 miejsc liczby 1–20, drugi je odbiera i sumuje. Poczekaj na oba i wypisz sumę.', hint: 'put() i take() czekają, kiedy trzeba. InterruptedException złap w lambdzie.', solution: imp('concurrent.BlockingQueue', 'concurrent.LinkedBlockingQueue', 'concurrent.atomic.AtomicInteger') + `public static void main(String[] args) throws InterruptedException {
    BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(5);
    AtomicInteger sum = new AtomicInteger();
    Thread producer = new Thread(() -> {
        try {
            for (int i = 1; i <= 20; i++) queue.put(i);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    Thread consumer = new Thread(() -> {
        try {
            for (int i = 1; i <= 20; i++) sum.addAndGet(queue.take());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    producer.start();
    consumer.start();
    producer.join();
    consumer.join();
    System.out.println(sum); // 210
}` },
    28: { prompt: 'Zrób pamięć na 3 wpisy, która przy braku miejsca usuwa najdawniej używany. Użyj HashMap i kolejki kluczy. Dodaj 1, 2, 3, odczytaj 1 i dodaj 4. Co zniknęło?', hint: 'Po każdym użyciu usuń klucz z kolejki i dodaj na koniec. Takie usuwanie szuka klucza po kolei, więc przy dużej pamięci lepszy jest LinkedHashMap.', solution: imp('ArrayDeque', 'HashMap', 'Map', 'Queue') + `static class RecentCache {
    private final Map<Integer, String> data = new HashMap<>();
    private final Queue<Integer> order = new ArrayDeque<>(); // z przodu najdawniej używany
    private final int limit;

    RecentCache(int limit) { this.limit = limit; }

    private void touch(int key) {
        order.remove(key);
        order.offer(key);
    }

    String get(int key) {
        if (data.containsKey(key)) touch(key);
        return data.get(key);
    }

    void put(int key, String value) {
        if (!data.containsKey(key) && data.size() == limit) data.remove(order.poll());
        data.put(key, value);
        touch(key);
    }
}

public static void main(String[] args) {
    RecentCache cache = new RecentCache(3);
    cache.put(1, "A");
    cache.put(2, "B");
    cache.put(3, "C");
    cache.get(1);
    cache.put(4, "D");
    System.out.println(cache.get(2)); // null, wypadło
    System.out.println(cache.get(1)); // A
}` },
    29: { prompt: 'Połącz trzy posortowane kolejki: 1, 4, 7 i 2, 5, 8 oraz 3, 6, 9 w jedną. Użyj PriorityQueue.', hint: 'Trzymaj w niej same kolejki, porównywane po pierwszym elemencie. Kolejkę wyjmij, zabierz element i włóż ją z powrotem, jeśli coś zostało.', solution: imp('ArrayDeque', 'Comparator', 'List', 'PriorityQueue', 'Queue') + `static Queue<Integer> merge(List<Queue<Integer>> sources) {
    Queue<Queue<Integer>> byFirst = new PriorityQueue<>(Comparator.comparingInt(q -> q.peek()));
    for (Queue<Integer> source : sources) if (!source.isEmpty()) byFirst.offer(source);
    Queue<Integer> result = new ArrayDeque<>();
    while (!byFirst.isEmpty()) {
        Queue<Integer> source = byFirst.poll(); // najpierw wyjmij, dopiero potem zmieniaj
        result.offer(source.poll());
        if (!source.isEmpty()) byFirst.offer(source);
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(merge(List.of(
        new ArrayDeque<>(List.of(1, 4, 7)),
        new ArrayDeque<>(List.of(2, 5, 8)),
        new ArrayDeque<>(List.of(3, 6, 9))))); // [1, 2, 3, 4, 5, 6, 7, 8, 9]
}` },
    30: { prompt: 'Do infolinii z 3 konsultantami dzwoni naraz 10 osób. Rozmowy trwają 5, 3, 8, 2, 6, 4, 7, 3, 5, 6 minut. Każdą dostaje ten, kto najwcześniej się zwolni. Policz średni czas czekania.', hint: 'W PriorityQueue trzymaj minuty, o których konsultanci będą wolni. Klient czeka właśnie do najmniejszej z nich.', solution: imp('ArrayDeque', 'List', 'PriorityQueue', 'Queue') + `public static void main(String[] args) {
    Queue<Integer> calls = new ArrayDeque<>(List.of(5, 3, 8, 2, 6, 4, 7, 3, 5, 6));
    Queue<Integer> freeAt = new PriorityQueue<>(List.of(0, 0, 0));
    int people = calls.size(), waiting = 0;
    while (!calls.isEmpty()) {
        int start = freeAt.poll();
        waiting += start; // wszyscy zadzwonili w minucie 0
        freeAt.offer(start + calls.poll());
    }
    System.out.println("średnio: " + waiting / (double) people + " min"); // średnio: 5.3 min
}` },
  },
  quiz: {
    1: Q('B', 'Co znaczy skrót FIFO?', ['Ostatni wchodzi, pierwszy wychodzi', 'Pierwszy wchodzi, pierwszy wychodzi', 'Najmniejszy wychodzi pierwszy', 'Każdy wychodzi losowo'], 'Od „first in, first out”. Pierwsza odpowiedź opisuje stos.'),
    2: Q('B', 'Kolejka jest pełna, a ty nie chcesz wyjątku przy dodawaniu. Co wywołasz?', ['add(x)', 'offer(x)', 'put(x)', 'push(x)'], 'Dostaniesz false i sam zdecydujesz, co dalej. add() rzuciłoby wyjątek.'),
    3: Q('C', 'Co wypisze:', ['null', '0', 'pusta', 'nic'], 'remove() na pustej kolejce rzuca NoSuchElementException. poll() dałoby null.', M('', 'Queue<Integer> q = new ArrayDeque<>();\ntry {\n    System.out.println(q.remove());\n} catch (NoSuchElementException e) {\n    System.out.println("pusta");\n}')),
    4: Q('D', 'Queue<Integer> q jest pusta. Co zrobi int n = q.poll();?', ['Zapisze 0', 'Zapisze -1', 'Poczeka na element', 'Rzuci NullPointerException'], 'poll() da null, a int nie ma jak go przechować. Użyj typu Integer albo sprawdź isEmpty().'),
    5: Q('A', 'Czym element() różni się od peek()?', ['Na pustej kolejce rzuca wyjątek', 'Usuwa element', 'Pokazuje ostatni', 'Działa szybciej'], 'Gdy coś w kolejce jest, obie pokażą to samo i niczego nie zabiorą.'),
    6: Q('B', 'Metoda przyjmuje Collection<String>. Czy podasz jej kolejkę?', ['Nie, kolejka jest osobno', 'Tak, bo Queue to też Collection', 'Tylko po zamianie na listę', 'Tylko LinkedList'], 'Dlatego kolejka ma też size(), contains() i stream(). Mapa Collection już nie jest.'),
    7: Q('B', 'Potrzebujesz zwykłej kolejki w jednym wątku. Co po new?', ['Queue', 'ArrayDeque', 'PriorityQueue', 'Stack'], 'Queue to interfejs, więc new Queue<>() się nie skompiluje.'),
    8: Q('D', 'Do PriorityQueue dodajesz 5, potem 1. Co odda poll()?', ['5, bo przyszło pierwsze', 'Losową z nich', 'Obie naraz', '1, bo jest mniejsze'], 'Liczy się wartość, a nie to, kto przyszedł wcześniej.'),
    9: Q('C', 'Szukasz najmniejszej liczby przesiadek między przystankami. Jaka struktura prowadzi takie szukanie?', ['Stos', 'TreeMap', 'Kolejka', 'Zbiór'], 'Najpierw sprawdzisz przystanki o jedną przesiadkę, potem o dwie. Pierwsze trafienie jest najbliższe.'),
    10: Q('B', 'Chcesz iść jedną drogą do końca, a dopiero potem wracać. Czego użyjesz?', ['Kolejki', 'Stosu', 'PriorityQueue', 'HashMap'], 'Stos oddaje ostatnio dodane miejsce, więc wchodzisz coraz głębiej. To przeszukiwanie w głąb.'),
    11: Q('C', 'Czy Queue<String> q = new LinkedList<>() zadziała?', ['Nie, LinkedList to lista', 'Tak, ale bez poll()', 'Tak, LinkedList jest listą i kolejką', 'Tylko dla liczb'], 'Klasa może mieć kilka interfejsów. Do samej kolejki lepszy jest zwykle ArrayDeque.'),
    12: Q('A', 'Co zrobi ArrayDeque przy offer(null)?', ['Rzuci wyjątek', 'Doda null', 'Zwróci false', 'Pominie null'], 'poll() daje null, gdy kolejka jest pusta. Gdyby null mógł być elementem, nie dałoby się tego odróżnić.'),
    13: Q('D', 'LinkedList jako kolejka zawiera jeden element: null. Czym to grozi?', ['Kolejka się zapętli', 'size() da 0', 'offer() przestanie działać', 'poll() da null, jakby była pusta'], 'Pętla „dopóki poll() nie da null” skończy się za wcześnie. Nie wkładaj null do kolejek.'),
    14: Q('D', 'Co się dzieje w ArrayDeque, gdy zabierasz pierwszy element?', ['Wszystkie przesuwają się o jeden', 'Tablica jest kopiowana', 'Elementy się sortują', 'Zmienia się tylko numer początku'], 'Dlatego trwa to tyle samo przy 10 i przy milionie. ArrayList przy remove(0) przesuwa resztę.'),
    15: Q('C', 'Czemu println(PriorityQueue) nie pokazuje liczb po kolei?', ['Bo jest zepsuta', 'Bo liczby są losowe', 'Bo w środku nie są w pełni posortowane', 'Bo trzeba dodać sort()'], 'Pewne jest tylko to, że najmniejsza stoi z przodu. Resztę układa przy kolejnych poll().'),
    16: Q('C', 'Kolejka, w której wątek ma spać, aż coś przyjdzie. Która?', ['ArrayDeque', 'PriorityQueue', 'LinkedBlockingQueue', 'LinkedList'], 'Ma metodę take(). Pozostałe na pustej kolejce od razu dają null.'),
    17: Q('C', 'LinkedBlockingQueue ma 5 miejsc i jest pełna. Co zrobi put()?', ['Zwróci false', 'Wyrzuci najstarszy', 'Poczeka na miejsce', 'Powiększy kolejkę'], 'Program ruszy dalej, gdy inny wątek coś zabierze.'),
    18: Q('D', 'W jednym wątku wywołujesz take() na pustej kolejce. Co się stanie?', ['Dostaniesz null', 'Poleci wyjątek', 'Program się zakończy', 'Program zawiśnie'], 'Czeka na element, którego nikt nie doda. take() ma sens, gdy dodaje inny wątek.'),
    19: Q('C', 'Której kolejce zawsze musisz podać liczbę miejsc?', ['LinkedBlockingQueue', 'PriorityBlockingQueue', 'ArrayBlockingQueue', 'ArrayDeque'], 'Jej tablica nie rośnie. LinkedBlockingQueue też przyjmie limit, ale nie musi go mieć.'),
    20: Q('C', 'Kilka wątków potrzebuje kolejki z priorytetem. Co wybrać?', ['PriorityQueue', 'ArrayDeque', 'PriorityBlockingQueue', 'TreeMap'], 'Zwykła PriorityQueue nie chroni przed wątkami i może zgubić element.'),
    21: Q('B', 'Szukasz wszerz od miejsca A. Co odwiedzisz najpierw?', ['Najdalsze miejsca', 'Wszystkich sąsiadów A', 'Jedną drogę do końca', 'Miejsca według alfabetu'], 'Potem dopiero sąsiadów sąsiadów. Jak fala po wrzuceniu kamienia do wody.'),
    22: Q('C', 'Wypisujesz drzewo poziomami. Skąd wiadomo, ile elementów ma bieżący poziom?', ['Zawsze dwa razy więcej niż poprzedni', 'Z wysokości drzewa', 'Z size() kolejki, zanim zaczniesz poziom', 'Z ostatniego elementu'], 'W tej chwili stoją w niej tylko elementy tego poziomu. Dzieci dojdą za nimi.'),
    23: Q('A', 'Pożar zaczyna się w trzech miejscach naraz. Jak policzyć, kiedy dotrze do każdego pola?', ['Włożyć do kolejki wszystkie trzy na start', 'Zacząć od najbliższego', 'Zrobić trzy osobne kolejki i dodać czasy', 'Zacząć od środka mapy'], 'Fale ruszają razem, a pole dostaje czas od tej, która dotrze pierwsza.'),
    24: Q('A', 'Dzieci stoją w kole, a co trzecie odpada. Co zrobić z tym, które zostaje?', ['q.offer(q.poll())', 'q.poll()', 'q.peek()', 'q.clear()'], 'Przechodzi z przodu na koniec, więc kolejka zachowuje się jak koło.'),
    25: Q('D', 'Znalazłeś cel, a chcesz wypisać całą drogę. Co trzeba było zapisywać?', ['Liczbę miejsc', 'Najdłuższą drogę', 'Kolejkę na każdym kroku', 'Skąd przyszedłeś do każdego miejsca'], 'Wtedy cofasz się od celu do startu i odwracasz wynik.'),
    26: Q('D', 'Czemu przeszukiwanie wszerz znajduje drogę z najmniejszą liczbą kroków?', ['Sprawdza wszystkie drogi i porównuje', 'Kolejka sortuje miejsca', 'Omija ślepe uliczki', 'Bliższe miejsca ogląda przed dalszymi'], 'Gdy drogi mają różne długości, np. w kilometrach, to już nie wystarczy. Wtedy bierze się PriorityQueue.'),
    27: Q('B', 'Z miliona liczb chcesz 10 największych. Trzymasz 10 w PriorityQueue. Co usunąć, gdy jest ich 11?', ['Największą', 'Najmniejszą', 'Ostatnio dodaną', 'Losową'], 'Najmniejsza na pewno nie jest w dziesiątce. Zwykła PriorityQueue odda ją przez poll().'),
    28: Q('C', 'Łączysz trzy posortowane kolejki. Skąd wziąć następną liczbę?', ['Zawsze z pierwszej kolejki', 'Z najdłuższej kolejki', 'Najmniejszą z trzech pierwszych', 'Z końca kolejek'], 'W środku każdej kolejki stoją tylko większe, więc wystarczy patrzeć na początki.'),
    29: Q('C', 'W PriorityQueue jest milion elementów. Ile mniej więcej porównań kosztuje poll()?', ['Jedno', 'Milion', 'Kilkadziesiąt', 'Pół miliona'], 'Przestawia elementy tylko na jednej ścieżce, a ta ma około 20 stopni. Zapisuje się to O(log n).'),
    30: Q('A', 'W ArrayDeque jest milion elementów. Jak długo trwa poll()?', ['Tyle samo co przy dziesięciu', 'Milion razy dłużej', 'Dwa razy dłużej', 'Zależy od wartości'], 'Zabiera pierwszy i przesuwa numer początku. Zapisuje się to O(1).'),
    31: Q('D', 'Co wypisze:', ['2 [1]', '1 [1, 2]', '2 [2]', '1 [2]'], 'Wychodzi ten, kto wszedł pierwszy. Dwójka zostaje.', M('', 'Queue<Integer> q = new ArrayDeque<>();\nq.offer(1);\nq.offer(2);\nSystem.out.println(q.poll() + " " + q);')),
    32: Q('A', 'Co wypisze:', ['1 1 2', '1 2 0', '1 2 2', '1 1 0'], 'peek() tylko pokazuje, więc dwa razy da to samo i niczego nie ubędzie.', M('', 'Queue<Integer> q = new ArrayDeque<>(List.of(1, 2));\nSystem.out.println(q.peek() + " " + q.peek() + " " + q.size());')),
    33: Q('B', 'Kolejka zadań się opróżniła i program padł na element(). Jak to naprawić?', ['Złapać Exception i nic nie robić', 'Użyć peek() i sprawdzić null', 'Dodać do kolejki null', 'Użyć remove()'], 'Brak zadań to zwykła sytuacja. remove() też rzuciłoby wyjątek.'),
    34: Q('B', 'Co wypisze:', ['5 1 3', '1 3 5', '5 3 1', '3 1 5'], 'Bez komparatora wychodzi zawsze najmniejsza z tych, które zostały.', M('', 'Queue<Integer> q = new PriorityQueue<>(List.of(5, 1, 3));\nSystem.out.println(q.poll() + " " + q.poll() + " " + q.poll());')),
    35: Q('A', 'Do kolejki dodajesz „a”, „a”, „b” i robisz poll(). Co da size()?', ['2', '1', '3', '0'], 'Kolejka przyjmuje powtórki. Było trzy, wyszło jedno „a”.'),
    36: Q('C', 'Metoda dostaje Queue<String> i woła offer(null). Kiedy zadziała?', ['Zawsze', 'Nigdy', 'Tylko dla niektórych klas, np. LinkedList', 'Tylko dla pustej kolejki'], 'Interfejs tego nie obiecuje, a większość klas rzuci wyjątek. Bezpieczniej nie używać null.'),
    37: Q('B', 'Co wypisze:', ['true [1, 2, 3]', 'false [1, 2]', 'false [2, 3]', 'true [2, 3]'], 'Limit to 2. offer() nie czeka i niczego nie wyrzuca, tylko odmawia.', M('', 'Queue<Integer> q = new LinkedBlockingQueue<>(2);\nq.offer(1);\nq.offer(2);\nSystem.out.println(q.offer(3) + " " + q);')),
    38: Q('C', 'List<Integer> kopia = new ArrayList<>(q); Co z kolejką q?', ['Będzie pusta', 'Zostanie połączona z kopią', 'Nic się nie zmieni', 'Zostanie odwrócona'], 'Kopiowanie tylko czyta. Późniejsze zmiany w liście też nie ruszą kolejki.'),
    39: Q('C', 'PriorityQueue ma oddawać największe liczby pierwsze. Co podać w konstruktorze?', ['true', '"max"', 'Comparator.reverseOrder()', 'Integer.MAX_VALUE'], 'Osobnej klasy na to nie ma. Zmieniasz tylko sposób porównywania.'),
    40: Q('D', 'Kolejka ma jeden element, a ty wołasz remove() dwa razy. Co się stanie?', ['Dostaniesz element dwa razy', 'Drugi raz będzie null', 'Drugi raz będzie false', 'Drugi raz poleci wyjątek'], 'Za drugim razem nie ma czego zabrać. poll() dałoby null.'),
    41: Q('D', 'Czemu ArrayDeque jest zwykle szybszy od LinkedList?', ['Sortuje elementy', 'Trzyma mniej elementów', 'Używa kilku wątków', 'Nie tworzy osobnego obiektu dla każdego elementu'], 'LinkedList robi dla każdego elementu dodatkowe pudełko z adresami sąsiadów. To pamięć i czas.'),
    42: Q('B', 'W programie jest Queue<Zadanie> q = new LinkedList<>(). Ile zmienisz, by użyć ArrayDeque?', ['Wszystkie wywołania offer()', 'Tylko to, co stoi po new', 'Typ zmiennej i metody', 'Nie da się'], 'Zmienna ma typ interfejsu, więc reszta kodu nie wie, jaka klasa jest w środku.'),
    43: Q('D', 'Kiedy add() i offer() zachowają się różnie?', ['Zawsze', 'Gdy element jest już w kolejce', 'Gdy kolejka jest pusta', 'Gdy kolejka z limitem jest pełna'], 'add() rzuci wyjątek, offer() da false. W ArrayDeque nie ma limitu, więc nie zobaczysz różnicy.'),
    44: Q('A', 'Każdą literę można powtórzyć dopiero po 2 krokach przerwy. Od której zacząć plan?', ['Od tej, której zostało najwięcej', 'Od pierwszej w alfabecie', 'Od tej, której zostało najmniej', 'Od losowej'], 'Najczęstsza sprawia najwięcej kłopotu z przerwami. PriorityQueue pokaże ją od razu.'),
    45: Q('D', 'Pamięć usuwająca najdawniej używane wpisy z HashMap i kolejki działa wolno. Czemu?', ['HashMap jest wolna', 'Kolejka sortuje klucze', 'offer() kopiuje wszystko', 'q.remove(klucz) szuka po kolei'], 'Robisz to przy każdym odczycie. LinkedHashMap z accessOrder ma to gotowe i szybkie.'),
    46: Q('D', 'W zabawie w kole co trzecia osoba odpada. Czemu nie ArrayList i remove(0)?', ['ArrayList nie ma metody remove() z numerem', 'ArrayList gubi osoby', 'ArrayList nie przyjmie liczb', 'Za każdym razem przesuwa resztę listy'], 'Przy milionie osób to mnóstwo zbędnej pracy. ArrayDeque niczego nie przesuwa.'),
    47: Q('D', 'Co robi for-each po ArrayDeque?', ['Zabiera elementy', 'Idzie od końca', 'Sortuje elementy', 'Idzie od przodu i nic nie zabiera'], 'Po pętli kolejka jest taka sama. Zabiera dopiero poll().'),
    48: Q('A', 'Chcesz obejrzeć PriorityQueue po kolei, ale jej nie opróżnić. Jak?', ['Zrobić kopię i z niej wołać poll()', 'Zwykłą pętlą for-each', 'Przez println()', 'Przez peek() w pętli'], 'Pętla i println pokazują układ wewnętrzny. peek() ciągle dawałby ten sam element.'),
    49: Q('D', 'Trzy kasy mają osobne kolejki. Jak obsługiwać je sprawiedliwie, na zmianę?', ['Najpierw całą pierwszą', 'Połączyć je przez addAll()', 'Zawsze najdłuższą', 'W każdej rundzie po jednym poll() z każdej'], 'Pusta kolejka da null i ją pomijasz. addAll() ustawiłoby całą drugą kasę za pierwszą.'),
    50: Q('A', 'Liczysz sumy 1000 kolejnych pomiarów. Przyszedł nowy. Jak najszybciej?', ['Dodać nowy, odjąć najstarszy', 'Zsumować cały tysiąc od nowa', 'Posortować pomiary', 'Dodać nowy i podzielić przez 1000'], 'Najstarszy stoi z przodu kolejki. Dwa działania zamiast tysiąca.'),
    51: Q('B', 'Po co między dwoma wątkami stawia się BlockingQueue?', ['Żeby je połączyć w jeden', 'Żeby jeden czekał na zadania od drugiego', 'Żeby posortować zadania', 'Żeby zakończyć program'], 'Szybszy wątek czeka na wolniejszy, a ty nie piszesz własnych blokad.'),
    52: Q('B', 'Przed put() ktoś napisał: while (q.size() == 5) { }. Czemu to zły pomysł?', ['size() jest zabronione', 'put() i tak samo poczeka, bez męczenia procesora', 'Kolejka się wyczyści', 'Pętla nigdy nie ruszy'], 'Pusta pętla kręci się na pełnych obrotach. Wątek czekający w put() śpi.'),
    53: Q('C', 'take() rzuciło InterruptedException, a ty je łapiesz. Co zrobić w catch?', ['Nic', 'Wywołać take() jeszcze raz', 'Thread.currentThread().interrupt() i zakończyć pracę', 'System.exit(1)'], 'Złapanie wyjątku kasuje znacznik przerwania. Trzeba go ustawić, by reszta programu wiedziała o prośbie.'),
    54: Q('C', 'main() uruchamia dwa wątki i od razu wypisuje sumę. Wychodzi 0. Czego brakuje?', ['Drugiego start()', 'Większej kolejki', 'join() na obu wątkach', 'Comparatora'], 'main() nie czeka sam z siebie. join() zatrzyma go, aż wątki skończą.'),
    55: Q('C', 'Dwa wątki używają jednego ArrayDeque. Czym to grozi?', ['Niczym', 'Program się nie skompiluje', 'Zgubionymi elementami albo wyjątkiem', 'Tylko wolniejszą pracą'], 'Ta klasa nie ma żadnych zabezpieczeń. Weź BlockingQueue albo ConcurrentLinkedQueue.'),
    56: Q('D', 'Która metoda dodaje i w razie potrzeby czeka na miejsce?', ['offer(x)', 'add(x)', 'push(x)', 'put(x)'], 'Ma ją tylko BlockingQueue. Zmienna typu Queue jej nie pokaże.'),
    57: Q('A', 'Zadanie nie może przepaść, a kolejka bywa pusta. Wątek ma czekać. Co wywoła?', ['take()', 'poll()', 'peek()', 'element()'], 'poll() od razu dałoby null i trzeba by pytać w kółko.'),
    58: Q('B', 'Masz BlockingQueue, ale tym razem nie chcesz czekać. Czy się da?', ['Nie, zawsze czeka', 'Tak, przez offer() i poll()', 'Tylko w main()', 'Tak, przez put() i take()'], 'To też zwykła Queue, więc ma metody, które od razu odpowiadają.'),
    59: Q('A', 'Trzy wątki robią take() na jednej kolejce. Ile z nich dostanie to samo zadanie?', ['Jeden', 'Wszystkie trzy', 'Dwa', 'Zależy od limitu'], 'Zabranie usuwa element, więc pozostałe dostaną następne zadania.'),
    60: Q('D', 'Czemu lepiej użyć BlockingQueue niż pisać własne wait() i notifyAll()?', ['Własne się nie skompiluje', 'wait() usunięto z Javy', 'BlockingQueue nie używa blokad', 'Łatwo tam o błąd, który widać raz na tysiąc'], 'Gotowa klasa jest sprawdzona. Zapomniany while albo notify potrafi zawiesić program.'),
    61: Q('B', 'W labiryncie zapisujesz dla każdego pola liczbę kroków. Skąd ją wziąć dla nowego pola?', ['Zawsze 1', 'Kroki pola, z którego przyszedłeś, plus 1', 'Rozmiar kolejki', 'Numer wiersza plus kolumny'], 'Ostatnia odpowiedź działałaby tylko bez ścian.'),
    62: Q('D', 'W dist wpisałeś na start -1 w każde pole. Po co?', ['Żeby zaznaczyć ściany', 'Żeby kroki były ujemne', 'Bo int nie może być zerem', 'Żeby wiedzieć, gdzie jeszcze nie byłeś'], 'Zero nie wystarczy, bo tyle kroków ma pole startowe. Nie potrzeba osobnego zbioru.'),
    63: Q('B', 'Wypisujesz drzewo poziomami, ale warunek pętli to i < queue.size() zamiast zapamiętanej liczby. Co się stanie?', ['Nic, wynik będzie dobry', 'Poziomy się pomieszają', 'Drzewo się odwróci', 'Kod się nie skompiluje'], 'W trakcie pętli dochodzą dzieci i size() się zmienia. Zapamiętaj liczbę przed pętlą.'),
    64: Q('C', 'Pomarańcze psują sąsiadów. Kolejka jest pusta, a jedna świeża została. Co to znaczy?', ['Trzeba dodać jeszcze minutę', 'Program ma błąd', 'Zgniła nie ma do niej drogi', 'Kolejka była za mała'], 'Otaczają ją puste pola albo brzeg planszy. Dlatego liczy się świeże i na końcu sprawdza, czy jest zero.'),
    65: Q('D', 'Szukasz wszerz, ale miejsce zaznaczasz jako znane dopiero przy poll(). Co się stanie?', ['Nic się nie zmieni', 'Pominiesz miejsca', 'Program ruszy szybciej', 'To samo miejsce trafi do kolejki kilka razy'], 'Zdążą je dodać różni sąsiedzi. Zaznaczaj od razu przy offer().'),
    66: Q('A', 'Mapa ma 1000 miejsc i 5000 połączeń. Ile razy każde miejsce trafi do kolejki?', ['Najwyżej raz', 'Pięć razy', '1000 razy', 'Tyle, ile ma sąsiadów'], 'Znane się pomija. Dlatego praca rośnie z liczbą miejsc i połączeń, zapis O(V + E).'),
    67: Q('A', 'Konsultant w PriorityQueue skończył rozmowę. Jak zmienić jego czas?', ['poll(), zmiana, offer()', 'Zmienić pole, gdy jest w kolejce', 'Wywołać sort()', 'Dodać go drugi raz'], 'Kolejka ustala miejsce tylko przy dodawaniu. Zmiany pola w środku nie zauważy.'),
    68: Q('A', 'Co wypisze:', ['Ola', 'Jan', 'Ewa', 'Jan i Ola'], 'Wychodzi osoba, która zwolni się najwcześniej, czyli o 3.', M('record Osoba(String imie, int wolnaOd) { }', 'Queue<Osoba> q = new PriorityQueue<>(Comparator.comparingInt(Osoba::wolnaOd));\nq.offer(new Osoba("Jan", 7));\nq.offer(new Osoba("Ola", 3));\nq.offer(new Osoba("Ewa", 5));\nSystem.out.println(q.poll().imie());')),
    69: Q('C', 'Łączysz 10 posortowanych plików po milion wierszy. Czemu PriorityQueue, a nie sort() na wszystkim?', ['sort() nie umie porównywać napisów', 'PriorityQueue usuwa powtórki', 'Wystarczy trzymać w pamięci 10 wierszy', 'sort() działa tylko do miliona'], 'Po jednym wierszu z każdego pliku. Korzystasz z tego, że są już posortowane.'),
    70: Q('D', 'Szukasz trzech najczęstszych słów. Co robi w tym HashMap?', ['Sortuje słowa według alfabetu', 'Usuwa najrzadsze', 'Trzyma tylko trzy słowa', 'Liczy, ile razy każde wystąpiło'], 'Dopiero potem PriorityQueue wybiera trzy z największą liczbą.'),
    71: Q('A', 'Czym jest Queue?', ['Interfejsem', 'Zwykłą klasą', 'Klasą abstrakcyjną', 'Typem prostym'], 'Mówi, jakie metody musi mieć kolejka. Obiekt tworzysz z klasy, np. ArrayDeque.'),
    72: Q('B', 'Kod: Queue<String> q = new Queue<>(); Co na to kompilator?', ['Tworzy pustą kolejkę', 'Zgłasza błąd', 'Wybiera ArrayDeque', 'Pyta o rozmiar'], 'Z interfejsu nie da się utworzyć obiektu, bo nie ma w nim kodu metod.'),
    73: Q('A', 'Queue<Integer> q = new PriorityQueue<>(); Czy to dobry kod?', ['Tak, ale kolejność będzie według wartości', 'Nie, PriorityQueue to nie Queue', 'Tak, i będzie według dodania', 'Nie, brakuje komparatora'], 'Liczby umieją się porównać same. Typ zmiennej nie zdradza, w jakiej kolejności wyjdą.'),
    74: Q('B', 'Jak sprawdzić, czy w kolejce nic nie ma?', ['q == null', 'q.isEmpty()', 'q.poll() == null', 'q.equals("")'], 'Pierwsze pyta, czy w ogóle jest obiekt. Trzecie przy okazji zabrałoby element.'),
    75: Q('C', 'LinkedList<Integer> z 5, 6, 7. Co zrobi remove(1)?', ['Usunie wartość 1', 'Nic, bo jedynki nie ma', 'Usunie 6', 'Usunie 5'], 'W liście liczba int to numer miejsca. Zmienna typu Queue ma tylko remove(Object), więc szuka wartości.'),
    76: Q('C', 'Czemu pisać Queue<String> q, a nie ArrayDeque<String> q?', ['Bo działa szybciej', 'Bo ArrayDeque jest tajne', 'Bo łatwiej potem zmienić klasę', 'Bo inaczej nie ma poll()'], 'Do tego widać zamiar: używasz tylko przodu i końca kolejki.'),
    77: Q('C', 'Do PriorityQueue dodajesz obiekt klasy bez Comparable i bez komparatora. Co się stanie?', ['Trafi na koniec', 'Kod się nie skompiluje', 'Poleci ClassCastException', 'Zostanie pominięty'], 'Kolejka nie wie, kto jest ważniejszy. Podaj komparator w konstruktorze.'),
    78: Q('A', 'Obiekt jest już w PriorityQueue, a ty zmieniasz mu priorytet setterem. Co się stanie?', ['Może wyjść w złej kolejności', 'Kolejka sama go przestawi', 'Poleci wyjątek', 'Obiekt zniknie'], 'Najpierw go usuń, potem zmień i dodaj. Najbezpieczniej trzymać tam rekordy.'),
    79: Q('A', 'Czemu limit w kolejce między wątkami to dobry pomysł?', ['Nie zapcha pamięci, gdy odbiorca jest wolny', 'Kolejka szybciej sortuje', 'Zmniejsza liczbę wątków', 'Usuwa powtórki'], 'Nadawca poczeka, aż zwolni się miejsce. Bez limitu zadania rosną, aż zabraknie pamięci.'),
    80: Q('B', 'Chcesz pokazać komuś kolejkę, ale nie pozwolić jej zmienić. Co zwrócisz?', ['Samą kolejkę', 'List.copyOf(kolejka)', 'kolejka.poll()', 'null'], 'To niezmienna kopia. Gotowej metody unmodifiableQueue() w Javie nie ma.'),
    81: Q('A', 'W kolejce stoją a, b, c. Co da contains("b")?', ['true', 'false, bo b nie jest z przodu', 'wyjątek', '"b"'], 'Przegląda wszystkie po kolei. Przy długiej kolejce to kosztuje.'),
    82: Q('A', 'Ten sam numer klienta trafił do kolejki dwa razy. Co na to Queue?', ['Przyjmie oba', 'Odrzuci drugi', 'Zastąpi pierwszy', 'Rzuci wyjątek'], 'Powtórki odrzuca dopiero Set. Możesz trzymać obok zbiór znanych numerów.'),
    83: Q('B', 'Do PriorityQueue dodajesz 5, 5, 5. Co da size()?', ['1', '3', '0', '5'], 'Remis w porównaniu nie znaczy powtórki. Inaczej niż w TreeSet, gdzie zostałaby jedna.'),
    84: Q('A', 'Dwa zadania w PriorityQueue mają ten sam priorytet. Które wyjdzie pierwsze?', ['Nie wiadomo', 'Zawsze wcześniejsze', 'Zawsze późniejsze', 'Oba naraz'], 'Gdy kolejność zgłoszeń ma znaczenie, dodaj numer zgłoszenia i porównaj go jako drugi.'),
    85: Q('B', 'Do kolejki z LinkedList dodajesz c, a, b. Co wypisze pętla for-each?', ['a b c', 'c a b', 'b a c', 'Losowo'], 'Lista pamięta kolejność dodawania i niczego nie sortuje.'),
    86: Q('C', 'VIP ma wejść na środek kolejki. Czy Queue na to pozwoli?', ['Tak, add(3, vip)', 'Tak, offer(3, vip)', 'Nie, taka metoda tu nie istnieje', 'Tak, put(3, vip)'], 'Jeśli ważność ma znaczenie, weź PriorityQueue z komparatorem.'),
    87: Q('D', 'q ma 1, 2. Co będzie po q.addAll(List.of(3, 4))?', ['[3, 4, 1, 2]', '[3, 4]', '[1, 2, [3, 4]]', '[1, 2, 3, 4]'], 'Dodaje po jednym, na koniec, w kolejności z listy.'),
    88: Q('D', 'Metoda przyjmuje Queue, a ty masz zmienną typu Deque. Czy ją podasz?', ['Nie, to inne typy', 'Tylko po rzutowaniu', 'Tylko pustą', 'Tak, każdy Deque to też Queue'], 'Metoda zobaczy tylko koniec i przód. Drugiej strony nie użyje.'),
    89: Q('A', 'Zadania są już nieaktualne i chcesz opróżnić kolejkę. Najprościej?', ['q.clear()', 'q = null', 'q.poll()', 'q.isEmpty()'], 'poll() zabrałoby jedno, a isEmpty() tylko pyta.'),
    90: Q('B', 'W pamięci z kolejką kluczy ktoś odczytał klucz 1, a ty tylko dodałeś go na koniec. Co jest źle?', ['Nic', 'Stary wpis 1 dalej stoi z przodu', 'Klucz 1 zniknął', 'Kolejka się odwróciła'], 'Zostanie usunięty jako najdawniejszy, choć był przed chwilą użyty. Najpierw remove(), potem offer().'),
    91: Q('B', 'Dodajesz 1, 2, 3 do kolejki i na stos. Co wyjdzie pierwsze?', ['1 i 1', '1 z kolejki, 3 ze stosu', '3 z kolejki, 1 ze stosu', '3 i 3'], 'Kolejka oddaje najstarszy, stos najnowszy.'),
    92: Q('B', 'Która z nich nie trzyma kolejności dodawania?', ['ArrayDeque', 'PriorityQueue', 'LinkedList', 'LinkedBlockingQueue'], 'Patrzy na wartość albo komparator, a nie na to, kto przyszedł wcześniej.'),
    93: Q('A', 'Szpital przyjmuje najpierw najcięższe przypadki. Co wybrać?', ['PriorityQueue', 'ArrayDeque', 'LinkedList', 'ArrayList'], 'Pozostałe obsłużyłyby tego, kto przyszedł pierwszy.'),
    94: Q('C', 'Co ma BlockingQueue, czego nie ma zwykła Queue?', ['offer() i poll()', 'size() i isEmpty()', 'put() i take()', 'peek() i element()'], 'To metody, które czekają. Każda jej klasa jest też bezpieczna dla wątków.'),
    95: Q('A', 'Wspólni znajomi do trzeciego stopnia od Ani. Jak ich szukać?', ['Wszerz, z kolejką, trzy poziomy', 'W głąb, ze stosem, do końca', 'Sortując po imieniu', 'Losowo'], 'Każdy poziom to jeden stopień znajomości. Po trzecim przerywasz.'),
    96: Q('C', 'Kiedy LinkedList zamiast ArrayDeque jako kolejka?', ['Zawsze, jest szybsza', 'Gdy elementów jest bardzo dużo', 'Gdy potrzebujesz też metod listy, np. get(i)', 'Gdy używa jej kilka wątków'], 'Taki przypadek jest rzadki, a get(i) i tak idzie tam po kolei.'),
    97: Q('D', 'Trzy najlepsze wyniki z długiej listy. Co trzymać w PriorityQueue?', ['Wszystkie wyniki', 'Tylko najlepszy', 'Trzy pierwsze z listy', 'Najwyżej trzy i wyrzucać najgorszy'], 'Pamięć nie rośnie, choć lista może mieć miliony wyników.'),
    98: Q('D', 'Ktoś używa ArrayList jako kolejki: add(x) i remove(0). Co mu powiesz?', ['Tak jest najszybciej', 'To się nie skompiluje', 'Zamień na Vector', 'Zamień na ArrayDeque i poll()'], 'remove(0) za każdym razem przesuwa całą resztę. Dla krótkich list tego nie widać.'),
    99: Q('B', 'Co dokłada Deque do Queue?', ['Sortowanie', 'Dodawanie i zabieranie z obu stron', 'Dostęp po numerze', 'Bezpieczeństwo dla wątków'], 'Dlatego ArrayDeque nadaje się i na kolejkę, i na stos.'),
    100: Q('D', 'Pętla: while (!q.isEmpty()) { int x = q.peek(); System.out.println(x); }. Co jest źle?', ['peek() rzuca wyjątek', 'isEmpty() usuwa elementy', 'Brakuje komparatora', 'Nigdy się nie skończy'], 'peek() niczego nie zabiera, więc kolejka nie będzie pusta. Trzeba poll().'),
  },
  grafiki: [
    { plik: 'q-fifo', pytania: [1, 31, 32, 91, 100], svg: ['przeplyw', { title: 'Kolejka 1, 2, 3 i kolejne metody',
      alt: 'peek pokazuje 1 i niczego nie zmienia. poll zabiera 1, zostaje 2 i 3. offer 4 dodaje na koniec.',
      steps: [{ code: '[1, 2, 3]', lines: ['start'], tone: 'net' }, { code: 'peek()', lines: ['pokazuje 1', '[1, 2, 3]'], tone: 'ok' }, { code: 'poll()', lines: ['zabiera 1', '[2, 3]'], tone: 'host' }, { code: 'offer(4)', lines: ['na koniec', '[2, 3, 4]'], tone: 'vio' }],
      note: 'Stos zabrałby najpierw 3.' }] },
    { plik: 'q-pusta', pytania: [3, 4, 5, 33, 40], svg: ['warstwy', { title: 'Pusta kolejka liczb',
      alt: 'Integer x = poll daje null, int x = poll rzuca NullPointerException, remove i element rzucają NoSuchElementException.',
      rows: [{ name: 'Integer x = q.poll()', desc: 'null mieści się w Integer', tag: 'null', tone: 'ok' }, { name: 'int x = q.poll()', desc: 'NullPointerException', tag: 'wyjątek', tone: 'no' }, { name: 'q.remove()', desc: 'NoSuchElementException', tag: 'wyjątek', tone: 'no' }, { name: 'q.element()', desc: 'NoSuchElementException', tag: 'wyjątek', tone: 'no' }], note: 'Najprościej: pętla while (!q.isEmpty()).' }] },
    { plik: 'q-wszerz', pytania: [9, 10, 21, 26, 61, 95], svg: ['warstwy', { title: 'A łączy się z B i C, B z D, a D z E',
      alt: 'Wszerz: A w odległości 0, B i C w odległości 1, D w odległości 2, E w odległości 3. W głąb idzie najpierw A B D E, a C na końcu.',
      rows: [{ name: 'A', desc: 'start', tag: '0 kroków', tone: 'net' }, { name: 'B i C', desc: 'sąsiedzi A', tag: '1 krok', tone: 'ok' }, { name: 'D', desc: 'sąsiad B', tag: '2 kroki', tone: 'host' }, { name: 'E', desc: 'sąsiad D', tag: '3 kroki', tone: 'vio' }], note: 'Kolejka: A, B, C, D, E. Stos szedłby jedną drogą do końca.' }] },
    { plik: 'q-poziomy', pytania: [22, 63], svg: ['przeplyw', { title: 'Drzewo poziomami: zapamiętaj size()',
      alt: 'Kolejka z 1 ma rozmiar 1. Potem 2 i 3, rozmiar 2. Potem 4, 5 i 6, rozmiar 3.',
      steps: [{ code: '[1]', lines: ['size() 1', 'weź 1 element'], tone: 'net' }, { code: '[2, 3]', lines: ['size() 2', 'weź 2 elementy'], tone: 'host' }, { code: '[4, 5, 6]', lines: ['size() 3', 'weź 3 elementy'], tone: 'vio' }, { code: '[]', lines: ['koniec'], tone: 'ok' }],
      note: 'Po przejściu poziomu w kolejce stoją tylko elementy następnego.' }] },
    { plik: 'q-znane', pytania: [65, 66], svg: ['warstwy', { title: 'Do 4 prowadzą połączenia z 2 i z 3',
      alt: 'Zaznaczone przy offer: 4 trafia do kolejki raz. Zaznaczone dopiero przy poll: 4 trafia dwa razy.',
      rows: [{ name: 'zaznacz przy offer()', desc: '3 widzi, że 4 jest już znane', tag: '4 raz', tone: 'ok' }, { name: 'zaznacz przy poll()', desc: '3 dodaje 4 jeszcze raz', tag: '4 dwa razy', tone: 'no' }], note: 'Przy wielu połączeniach powtórek robi się bardzo dużo.' }] },
    { plik: 'q-priorytet', pytania: [8, 34, 73, 78, 84, 92], svg: ['warstwy', { title: 'offer(5), offer(1), offer(3)',
      alt: 'ArrayDeque oddaje 5 1 3, PriorityQueue 1 3 5, PriorityQueue z reverseOrder 5 3 1.',
      rows: [{ name: 'ArrayDeque', desc: 'kto pierwszy przyszedł', tag: '5 1 3', tone: 'net' }, { name: 'PriorityQueue', desc: 'od najmniejszej', tag: '1 3 5', tone: 'ok' }, { name: 'z reverseOrder()', desc: 'od największej', tag: '5 3 1', tone: 'vio' }], note: 'Przy remisie PriorityQueue nie obiecuje kolejności.' }] },
    { plik: 'q-najlepsze', pytania: [27, 70, 97], svg: ['przeplyw', { title: 'Dwie największe z 4, 9, 2, 7',
      alt: 'Po 4 i 9 kolejka ma dwa elementy. 2 przychodzi i od razu odpada. 7 przychodzi, a odpada 4. Zostają 7 i 9.',
      steps: [{ code: '4, 9', lines: ['mieszczą się', 'zostają'], tone: 'net' }, { code: '+ 2', lines: ['jest trzy', 'odpada 2'], tone: 'host' }, { code: '+ 7', lines: ['jest trzy', 'odpada 4'], tone: 'host' }, { code: '7, 9', lines: ['wynik'], tone: 'ok' }],
      note: 'poll() zawsze wyrzuca najmniejszą, więc duże zostają.' }] },
    { plik: 'q-klasy', pytania: [7, 16, 20, 41, 55, 93, 96], svg: ['warstwy', { title: 'Którą kolejkę wybrać?',
      alt: 'Zwykła kolejka to ArrayDeque, najważniejsze najpierw to PriorityQueue, wątki z czekaniem to LinkedBlockingQueue, wątki z priorytetem to PriorityBlockingQueue.',
      rows: [{ name: 'zwykła', desc: 'ArrayDeque', tag: 'jeden wątek', tone: 'ok' }, { name: 'z priorytetem', desc: 'PriorityQueue', tag: 'jeden wątek', tone: 'net' }, { name: 'zwykła', desc: 'LinkedBlockingQueue', tag: 'wiele wątków', tone: 'vio' }, { name: 'z priorytetem', desc: 'PriorityBlockingQueue', tag: 'wiele wątków', tone: 'vio' }], note: 'Zmienną zapisz jako Queue albo BlockingQueue.' }] },
  ],
};
