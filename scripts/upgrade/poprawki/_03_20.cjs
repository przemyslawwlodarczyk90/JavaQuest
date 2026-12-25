// 03/20 Kolekcje dla wielu wątków
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.util.${x};\n`).join('') + '\n';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zwykłe `ArrayList` i `HashMap` zakładają, że korzysta z nich jeden wątek naraz. Gdy sięgnie po nie kilka, mogą zgubić dane. Poznasz kolekcje, które to wytrzymują, i dowiesz się, kiedy której użyć.' },
    { naglowek: 'Czym jest kolekcja thread-safe — i czym NIE jest', nowyNaglowek: 'Bezpieczna dla wątków, czyli jaka', tekst: 'Kolekcja bezpieczna dla wątków (po angielsku „thread-safe”) nie zepsuje się, gdy kilka wątków używa jej naraz.\n\nBezpieczna jest jednak tylko pojedyncza metoda. Dwie metody po kolei, np. „sprawdź, czy jest” i „dodaj”, mogą zostać rozdzielone przez inny wątek. Od tego są metody, które robią oba kroki naraz: `putIfAbsent`, `merge`, `computeIfAbsent`.\n\nBezpieczna mapa nie chroni też obiektów, które w niej trzymasz.' },
    { naglowek: 'Zwykła kolekcja jako jeden wspólny notes bez zasad', nowyNaglowek: 'Jeden notes, kilka osób', tekst: 'Gdy kilka osób pisze naraz w jednym notesie, zapiski się nakładają. Są trzy wyjścia: jeden długopis na wszystkich, osobne strony dla każdego albo nowa kopia notesu przy każdej zmianie. Dokładnie tak robią poznane tu kolekcje.' },
    { naglowek: 'Trzy strategie zapewnienia bezpieczeństwa wątkowego', nowyNaglowek: 'Cztery sposoby', tekst: 'Każdy sposób jest dobry do czegoś innego.', kod: `Collections.synchronizedList()  jeden długopis: naraz pracuje jeden wątek
ConcurrentHashMap               osobne strony: wątki rzadko sobie przeszkadzają
CopyOnWriteArrayList            nowa kopia przy każdej zmianie
BlockingQueue                   wątek czeka, aż coś przyjdzie albo zwolni się miejsce`, grafika: { plik: 'sposoby', svg: ['warstwy', {
      title: 'Dwa wątki naraz: kto czeka?',
      alt: 'W synchronizedMap czeka każdy. W ConcurrentHashMap czytający nie czekają, a piszący tylko przy tym samym miejscu. W CopyOnWriteArrayList czytający nigdy nie czekają. W BlockingQueue czeka się na element.',
      rows: [{ name: 'synchronizedMap', desc: 'nawet dwa odczyty idą po kolei', tag: 'czeka każdy', tone: 'no' }, { name: 'ConcurrentHashMap', desc: 'zapisy czekają tylko przy tym samym miejscu', tag: 'rzadko', tone: 'ok' }, { name: 'CopyOnWrite...', desc: 'czytanie nigdy, zapisy między sobą', tag: 'tylko zapis', tone: 'ok' }, { name: 'BlockingQueue', desc: 'czekanie jest tu celem', tag: 'na element', tone: 'vio' }],
      note: 'Im mniej czekania, tym więcej wątków może naprawdę pracować.' }] } },
    { naglowek: 'ConcurrentHashMap — bezpieczna mapa bez pełnej blokady', nowyNaglowek: 'ConcurrentHashMap', tekst: 'Odczyty niczego nie blokują. Zapis blokuje tylko jedno miejsce w tablicy, więc wątki piszące pod różne klucze zwykle sobie nie przeszkadzają.\n\nDo liczenia używaj `merge`. Czyta, dodaje i zapisuje w jednym kroku.', kod: `ConcurrentHashMap<String, Integer> wizyty = new ConcurrentHashMap<>();
Runnable praca = () -> {
    for (int i = 0; i < 10_000; i++) wizyty.merge("strona", 1, Integer::sum);
};
Thread a = new Thread(praca), b = new Thread(praca);
a.start();
b.start();
a.join();
b.join();
System.out.println(wizyty); // {strona=20000}, zawsze`, grafika: { plik: 'zgubione', svg: ['przeplyw', {
      title: 'get, a potem put: zgubione dodawanie',
      alt: 'Wątek A czyta 5, wątek B też czyta 5, oba zapisują 6. Dwa dodawania dały tylko o jeden więcej.',
      steps: [{ code: 'A: get()', lines: ['widzi 5'], tone: 'net' }, { code: 'B: get()', lines: ['też widzi 5'], tone: 'host' }, { code: 'A: put(6)', lines: ['zapisuje 5 + 1'], tone: 'net' }, { code: 'B: put(6)', lines: ['zapisuje 5 + 1'], tone: 'host' }, { code: '6', lines: ['a miało', 'być 7'], tone: 'no' }],
      note: 'merge() nie wpuszcza nikogo między odczyt a zapis.' }] } },
    { naglowek: 'Praktyczny przypadek: producent-konsument z BlockingQueue', nowyNaglowek: 'Praktyka: jeden wątek zleca, drugi wykonuje', tekst: '`put` czeka, gdy kolejka jest pełna. `take` czeka, gdy jest pusta. Nie musisz sam sprawdzać, czy coś już przyszło.', kod: `BlockingQueue<String> zadania = new ArrayBlockingQueue<>(5);

Thread pracownik = new Thread(() -> {
    try {
        System.out.println("Robię: " + zadania.take()); // czeka na zadanie
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
pracownik.start();
zadania.put("raport"); // budzi pracownika
pracownik.join();` },
    { naglowek: 'Co dzieje się przy iteracji CopyOnWriteArrayList podczas modyfikacji z innego wątku', nowyNaglowek: 'CopyOnWriteArrayList: pętla po zdjęciu', tekst: 'Każda zmiana tworzy nową tablicę. Pętla, która już trwa, idzie dalej po starej. Nie rzuci wyjątku, ale też nie zobaczy nowych elementów.\n\nTo dobre dla list, które często się czyta, a rzadko zmienia. Przy częstych zmianach ciągłe kopiowanie bardzo spowalnia.', kod: `List<Integer> lista = new CopyOnWriteArrayList<>(List.of(1, 2, 3));
for (int n : lista) lista.add(n * 10);
System.out.println(lista); // [1, 2, 3, 10, 20, 30]` },
    { naglowek: 'ConcurrentHashMap nie pozwala na null', nowyNaglowek: 'Bez null', tekst: '`ConcurrentHashMap` nie przyjmuje `null` ani jako klucza, ani jako wartości. Dzięki temu `null` z `get()` zawsze znaczy „nie ma takiego klucza”.\n\nTak samo jest w `BlockingQueue` i `ConcurrentLinkedQueue`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Liczniki i statystyki na serwerze.\n- Wspólna pamięć podręczna wyników.\n- Lista osób, które trzeba powiadomić o zdarzeniu.\n- Kolejka zadań dla grupy wątków. `ExecutorService` ma ją w środku.' },
    { naglowek: 'Pułapka: iteracja po Collections.synchronizedList bez ręcznej synchronizacji', nowyNaglowek: 'Pułapka: pętla to wiele wywołań', tekst: 'W `synchronizedList` bezpieczna jest każda metoda osobno. Pętla woła ich wiele, a między nimi inny wątek może zmienić listę. Skończy się to `ConcurrentModificationException`.' },
    { naglowek: 'Iteracja bez ręcznej synchronizacji', nowyNaglowek: 'Pętla bez blokady', tekst: 'Wyjątek pojawi się tylko czasem, gdy inny wątek trafi w zły moment.', kod: `List<String> lista = Collections.synchronizedList(new ArrayList<>());
lista.add("A");
lista.add("B");

for (String s : lista) { // inny wątek może tu wejść z add()
    System.out.println(s);
}` },
    { naglowek: 'Naprawa: jawny blok synchronized wokół całej iteracji', nowyNaglowek: 'Naprawa: blokada na całą pętlę', tekst: 'W nawiasie musi stać ta sama lista. Wtedy jej metody czekają, aż pętla się skończy.', kod: `List<String> lista = Collections.synchronizedList(new ArrayList<>());
lista.add("A");
lista.add("B");

synchronized (lista) {
    for (String s : lista) {
        System.out.println(s);
    }
}` },
    { naglowek: 'Kiedy która kolekcja concurrent', nowyNaglowek: 'Co wybrać', tekst: '- Mapa lub licznik: `ConcurrentHashMap`.\n- Lista częściej czytana niż zmieniana: `CopyOnWriteArrayList`.\n- Przekazywanie zadań między wątkami: `BlockingQueue`.\n- Posortowane klucze: `ConcurrentSkipListMap`.\n- Dane, których nikt nie zmienia: zwykłe `List.of(...)`.\n- Jeden wątek: zwykła `ArrayList` albo `HashMap`.' },
    { naglowek: 'Katalog klas: java.util.concurrent — kolekcje bezpieczne wątkowo', nowyNaglowek: 'Klasy i metody', tekst: 'Zamienniki:\n- `HashMap`: `ConcurrentHashMap`,\n- `HashSet`: `ConcurrentHashMap.newKeySet()`,\n- `ArrayList`: `CopyOnWriteArrayList`,\n- `TreeMap`, `TreeSet`: `ConcurrentSkipListMap`, `ConcurrentSkipListSet`,\n- `PriorityQueue`: `PriorityBlockingQueue`.\n\nKolejki `BlockingQueue`:\n- `ArrayBlockingQueue(n)`: zawsze z limitem,\n- `LinkedBlockingQueue()`: bez limitu, chyba że go podasz.\n\nMetody kolejki, gdy nie da się od razu:\n- `put`, `take`: czekają,\n- `offer`, `poll`: oddają `false` lub `null`,\n- `offer(x, czas, jednostka)`, `poll(czas, jednostka)`: czekają najwyżej tyle,\n- `add`, `remove`: rzucają wyjątek.\n\n`ConcurrentLinkedQueue` nigdy nie czeka. `AtomicInteger` to pojedyncza liczba, którą bezpiecznie zwiększysz przez `incrementAndGet()`.', kod: `BlockingQueue<Integer> kolejka = new ArrayBlockingQueue<>(2);
System.out.println(kolejka.offer(1)); // true
System.out.println(kolejka.offer(2)); // true
System.out.println(kolejka.offer(3)); // false, pełna
System.out.println(kolejka.poll());   // 1

AtomicInteger licznik = new AtomicInteger();
licznik.incrementAndGet();
System.out.println(licznik);          // 1` },
    { naglowek: 'Podsumowanie', tekst: 'Gdy z kolekcji korzysta kilka wątków, weź klasę z `java.util.concurrent`. Kilka kroków łącz w jeden metodą `merge` albo `computeIfAbsent`. Do przekazywania zadań służy `BlockingQueue`. Pamiętaj, że bezpieczna kolekcja nie chroni obiektów w środku.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Do ConcurrentHashMap dodaj a=1, b=2, c=3. Wypisz mapę, get("b") i containsKey("d").', hint: 'Metody są takie same jak w HashMap.', solution: imp('Map', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new ConcurrentHashMap<>();
    map.put("a", 1);
    map.put("b", 2);
    map.put("c", 3);
    System.out.println(map);                  // {a=1, b=2, c=3}
    System.out.println(map.get("b"));         // 2
    System.out.println(map.containsKey("d")); // false
}` },
    2: { prompt: 'Spróbuj dodać do ConcurrentHashMap klucz null, a potem wartość null. Złap oba wyjątki. Sprawdź to samo na HashMap.', hint: 'Napisz metodę tryPut(mapa, klucz, wartość) i wywołaj ją dla obu map.', solution: imp('HashMap', 'Map', 'concurrent.ConcurrentHashMap') + `static void tryPut(Map<String, Integer> map, String key, Integer value) {
    try {
        map.put(key, value);
        System.out.println(map.getClass().getSimpleName() + ": przyjęte");
    } catch (NullPointerException e) {
        System.out.println(map.getClass().getSimpleName() + ": wyjątek");
    }
}

public static void main(String[] args) {
    tryPut(new ConcurrentHashMap<>(), null, 1); // wyjątek
    tryPut(new ConcurrentHashMap<>(), "a", null); // wyjątek
    tryPut(new HashMap<>(), null, 1);           // przyjęte
    tryPut(new HashMap<>(), "a", null);         // przyjęte
}` },
    3: { prompt: 'Na ConcurrentHashMap wywołaj putIfAbsent("x", 10) i putIfAbsent("x", 99). Wypisz, co zwróciło każde wywołanie, i mapę.', hint: 'null znaczy „klucza nie było, dodałem”. Inaczej dostajesz wartość, która już tam jest.', solution: imp('Map', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) {
    Map<String, Integer> map = new ConcurrentHashMap<>();
    System.out.println(map.putIfAbsent("x", 10)); // null
    System.out.println(map.putIfAbsent("x", 99)); // 10
    System.out.println(map);                      // {x=10}
}` },
    4: { prompt: 'Do CopyOnWriteArrayList dodaj Java, Kotlin, Scala. Usuń Kotlin i wypisz listę przed i po.', hint: 'Używasz jej tak samo jak ArrayList.', solution: imp('List', 'concurrent.CopyOnWriteArrayList') + `public static void main(String[] args) {
    List<String> list = new CopyOnWriteArrayList<>();
    list.add("Java");
    list.add("Kotlin");
    list.add("Scala");
    System.out.println(list); // [Java, Kotlin, Scala]
    list.remove("Kotlin");
    System.out.println(list); // [Java, Scala]
}` },
    5: { prompt: 'Do ArrayBlockingQueue na 3 miejsca wstaw przez offer() 1, 2, 3, 4. Wypisz wyniki. Co zrobi add(4)?', hint: 'offer() na pełnej kolejce oddaje false, a add() rzuca wyjątek.', solution: imp('concurrent.ArrayBlockingQueue', 'concurrent.BlockingQueue') + `public static void main(String[] args) {
    BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(3);
    for (int i = 1; i <= 4; i++) System.out.println(i + " " + queue.offer(i)); // true, true, true, false
    System.out.println(queue); // [1, 2, 3]
    try {
        queue.add(4);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Queue full
    }
}` },
    6: { prompt: 'Na pustej BlockingQueue wywołaj poll(), a potem poll() z czekaniem 200 ms. Zmierz czas obu. Czemu nie próbować tu take()?', hint: 'take() czekałoby bez końca, bo nikt nic nie doda.', solution: imp('concurrent.ArrayBlockingQueue', 'concurrent.BlockingQueue', 'concurrent.TimeUnit') + `public static void main(String[] args) throws InterruptedException {
    BlockingQueue<String> queue = new ArrayBlockingQueue<>(5);
    long start = System.nanoTime();
    System.out.println(queue.poll()); // null, od razu
    System.out.println((System.nanoTime() - start) / 1_000_000 + " ms");

    start = System.nanoTime();
    System.out.println(queue.poll(200, TimeUnit.MILLISECONDS)); // null po czekaniu
    System.out.println((System.nanoTime() - start) / 1_000_000 + " ms"); // około 200
    // take() zatrzymałoby program na zawsze
}` },
    7: { prompt: 'Do ConcurrentLinkedQueue dodaj 1, 2, 3. Wypisz poll(), peek() i to, co zostało.', hint: 'poll() zabiera z przodu, peek() tylko pokazuje.', solution: imp('Queue', 'concurrent.ConcurrentLinkedQueue') + `public static void main(String[] args) {
    Queue<Integer> queue = new ConcurrentLinkedQueue<>();
    queue.offer(1);
    queue.offer(2);
    queue.offer(3);
    System.out.println(queue.poll()); // 1
    System.out.println(queue.peek()); // 2
    System.out.println(queue);        // [2, 3]
}` },
    8: { prompt: 'Utwórz listę przez Collections.synchronizedList() z A, B, C. Przejdź po niej bezpiecznie i złącz elementy w jeden napis.', hint: 'Cała pętla w bloku synchronized (list).', solution: imp('ArrayList', 'Collections', 'List') + `public static void main(String[] args) {
    List<String> list = Collections.synchronizedList(new ArrayList<>());
    list.add("A");
    list.add("B");
    list.add("C");
    StringBuilder text = new StringBuilder();
    synchronized (list) { // nikt nie zmieni listy, dopóki trwa pętla
        for (String s : list) text.append(s);
    }
    System.out.println(text); // ABC
}` },
    9: { prompt: 'Dwa wątki mają po 5000 razy zwiększyć w ConcurrentHashMap licznik "visits". Wypisz wynik.', hint: 'merge("visits", 1, Integer::sum). Przed wypisaniem poczekaj na oba wątki przez join().', solution: imp('Map', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<String, Integer> counter = new ConcurrentHashMap<>();
    Runnable task = () -> {
        for (int i = 0; i < 5000; i++) counter.merge("visits", 1, Integer::sum);
    };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    System.out.println(counter); // {visits=10000}
}` },
    10: { prompt: 'Do PriorityBlockingQueue dodaj 50, 10, 30, 20 i opróżnij ją przez poll(). Porównaj z wypisaniem całej kolejki.', hint: 'Po kolei wychodzą tylko przez poll(). Wypisana kolejka pokazuje układ wewnętrzny.', solution: imp('List', 'Queue', 'concurrent.PriorityBlockingQueue') + `public static void main(String[] args) {
    Queue<Integer> queue = new PriorityBlockingQueue<>();
    for (int n : List.of(50, 10, 30, 20)) queue.offer(n);
    System.out.println(queue); // nie musi być po kolei
    while (!queue.isEmpty()) System.out.print(queue.poll() + " "); // 10 20 30 50
}` },
    11: { prompt: 'Policz słowa w „ala ma kota kot ma ale ala kota lubi” na dwa sposoby: mapa z AtomicInteger i mapa z Integer oraz merge(). Porównaj wyniki.', hint: 'computeIfAbsent(słowo, k -> new AtomicInteger()).incrementAndGet().', solution: imp('Map', 'TreeMap', 'concurrent.ConcurrentHashMap', 'concurrent.atomic.AtomicInteger') + `public static void main(String[] args) {
    String[] words = "ala ma kota kot ma ale ala kota lubi".split(" ");
    Map<String, AtomicInteger> a = new ConcurrentHashMap<>();
    Map<String, Integer> b = new ConcurrentHashMap<>();
    for (String word : words) {
        a.computeIfAbsent(word, k -> new AtomicInteger()).incrementAndGet();
        b.merge(word, 1, Integer::sum);
    }
    System.out.println(new TreeMap<>(a)); // {ala=2, ale=1, kot=1, kota=2, lubi=1, ma=2}
    System.out.println(new TreeMap<>(b)); // to samo, a kod jest krótszy
}` },
    12: { prompt: 'Przejdź pętlą po CopyOnWriteArrayList [1, 2, 3] i przy każdym elemencie dodaj 99. Ile obrotów zrobi pętla?', hint: 'Pętla idzie po tablicy z chwili, gdy się zaczęła.', solution: imp('List', 'concurrent.CopyOnWriteArrayList') + `public static void main(String[] args) {
    List<Integer> list = new CopyOnWriteArrayList<>(List.of(1, 2, 3));
    int rounds = 0;
    for (int n : list) {
        list.add(99);
        rounds++;
    }
    System.out.println(rounds); // 3
    System.out.println(list);   // [1, 2, 3, 99, 99, 99]
}` },
    13: { prompt: 'Usuń 2 z listy [1, 2, 3, 4, 5] w pętli for-each: najpierw na ArrayList (złap wyjątek), potem na CopyOnWriteArrayList. Pokaż też najprostszy sposób dla jednego wątku.', hint: 'W jednym wątku wystarczy removeIf().', solution: imp('ArrayList', 'ConcurrentModificationException', 'List', 'concurrent.CopyOnWriteArrayList') + `static void removeTwo(List<Integer> list) {
    try {
        for (Integer n : list) {
            if (n == 2) list.remove(n);
        }
        System.out.println(list);
    } catch (ConcurrentModificationException e) {
        System.out.println("wyjątek");
    }
}

public static void main(String[] args) {
    List<Integer> numbers = List.of(1, 2, 3, 4, 5);
    removeTwo(new ArrayList<>(numbers));            // wyjątek
    removeTwo(new CopyOnWriteArrayList<>(numbers)); // [1, 3, 4, 5]

    List<Integer> simple = new ArrayList<>(numbers);
    simple.removeIf(n -> n == 2);
    System.out.println(simple); // [1, 3, 4, 5]
}` },
    14: { prompt: 'Jeden wątek wkłada do kolejki na 3 miejsca paczki 1–5, drugi je odbiera i zapisuje na liście. Poczekaj na oba i wypisz listę.', hint: 'put() i take() rzucają InterruptedException. W lambdzie trzeba go złapać.', solution: imp('ArrayList', 'List', 'concurrent.ArrayBlockingQueue', 'concurrent.BlockingQueue') + `public static void main(String[] args) throws InterruptedException {
    BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(3);
    List<Integer> received = new ArrayList<>(); // zmienia ją tylko odbiorca

    Thread sender = new Thread(() -> {
        try {
            for (int i = 1; i <= 5; i++) queue.put(i); // czeka, gdy brak miejsca
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    Thread receiver = new Thread(() -> {
        try {
            for (int i = 1; i <= 5; i++) received.add(queue.take()); // czeka, gdy pusto
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    sender.start();
    receiver.start();
    sender.join();
    receiver.join();
    System.out.println(received); // [1, 2, 3, 4, 5]
}` },
    15: { prompt: 'Dwa wątki grupują te same słowa (kot, kura, pies, piec) po pierwszej literze, każdy po 500 razy. Użyj ConcurrentHashMap i list, które to wytrzymają. Wypisz rozmiary grup.', hint: 'Bezpieczna mapa nie chroni listy w środku. Weź Collections.synchronizedList(new ArrayList<>()).', solution: imp('ArrayList', 'Collections', 'List', 'Map', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<Character, List<String>> groups = new ConcurrentHashMap<>();
    Runnable task = () -> {
        for (int i = 0; i < 500; i++) {
            for (String word : List.of("kot", "kura", "pies", "piec")) {
                groups.computeIfAbsent(word.charAt(0),
                    k -> Collections.synchronizedList(new ArrayList<>())).add(word);
            }
        }
    };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    groups.forEach((letter, words) -> System.out.println(letter + " " + words.size())); // k 2000, p 2000
}` },
    16: { prompt: 'Dwa wątki po 100 000 razy zwiększają zwykłe pole int i AtomicInteger. Porównaj wyniki.', hint: 'count++ to trzy kroki: odczytaj, dodaj, zapisz. Między nimi może wejść drugi wątek.', solution: 'import java.util.concurrent.atomic.AtomicInteger;\n\n' + `static int plain = 0;
static final AtomicInteger ATOMIC = new AtomicInteger();

public static void main(String[] args) throws InterruptedException {
    Runnable task = () -> {
        for (int i = 0; i < 100_000; i++) {
            plain++;
            ATOMIC.incrementAndGet();
        }
    };
    Thread a = new Thread(task), b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    System.out.println("int: " + plain);            // zwykle mniej niż 200000
    System.out.println("AtomicInteger: " + ATOMIC); // zawsze 200000
}` },
    17: { prompt: 'Napisz fill(mapa), która dwoma wątkami dodaje 20 000 różnych kluczy i zwraca size(). Sprawdź HashMap i ConcurrentHashMap po 3 razy.', hint: 'Jeden wątek dodaje 0–9999, drugi 10000–19999. HashMap zwykle coś zgubi.', solution: imp('HashMap', 'Map', 'concurrent.ConcurrentHashMap') + `static int fill(Map<Integer, Integer> map) throws InterruptedException {
    Thread a = new Thread(() -> { for (int i = 0; i < 10_000; i++) map.put(i, i); });
    Thread b = new Thread(() -> { for (int i = 10_000; i < 20_000; i++) map.put(i, i); });
    a.start();
    b.start();
    a.join();
    b.join();
    return map.size();
}

public static void main(String[] args) throws InterruptedException {
    for (int i = 0; i < 3; i++) {
        System.out.println("HashMap " + fill(new HashMap<>())                 // zwykle zły wynik
            + ", ConcurrentHashMap " + fill(new ConcurrentHashMap<>()));     // zawsze 20000
    }
}` },
    18: { prompt: 'Zapełnij kolejkę na 2 miejsca i spróbuj dodać trzeci element z czekaniem do 300 ms: raz, gdy nikt nie pomaga, i raz, gdy inny wątek po 100 ms zabierze element.', hint: 'offer(x, 300, TimeUnit.MILLISECONDS) zwraca true, jeśli miejsce zwolni się na czas.', solution: imp('List', 'concurrent.ArrayBlockingQueue', 'concurrent.BlockingQueue', 'concurrent.TimeUnit') + `public static void main(String[] args) throws InterruptedException {
    BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2, false, List.of(1, 2));
    System.out.println(queue.offer(3, 300, TimeUnit.MILLISECONDS)); // false

    Thread helper = new Thread(() -> {
        try {
            Thread.sleep(100);
            queue.take();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    helper.start();
    System.out.println(queue.offer(3, 300, TimeUnit.MILLISECONDS)); // true
    helper.join();
    System.out.println(queue); // [2, 3]
}` },
    19: { prompt: 'Dwa wątki dodają do ConcurrentSkipListMap klucze parzyste i nieparzyste od 1 do 10. Wypisz mapę, floorKey(7) i headMap(4).', hint: 'To odpowiednik TreeMap, więc klucze są posortowane bez względu na to, kto dodał je pierwszy.', solution: imp('concurrent.ConcurrentSkipListMap') + `public static void main(String[] args) throws InterruptedException {
    ConcurrentSkipListMap<Integer, String> map = new ConcurrentSkipListMap<>();
    Thread odd = new Thread(() -> { for (int i = 1; i <= 9; i += 2) map.put(i, "n"); });
    Thread even = new Thread(() -> { for (int i = 2; i <= 10; i += 2) map.put(i, "p"); });
    odd.start();
    even.start();
    odd.join();
    even.join();
    System.out.println(map); // {1=n, 2=p, 3=n, 4=p, 5=n, 6=p, 7=n, 8=p, 9=n, 10=p}
    System.out.println(map.floorKey(7)); // 7
    System.out.println(map.headMap(4));  // {1=n, 2=p, 3=n}
}` },
    20: { prompt: 'Dwa wątki P1 i P2 wkładają po 5 zadań, trzeci odbiera 10. Policz, ile zadań przyszło od każdego.', hint: 'Zadanie może być napisem "P1-3". Kolejność jest za każdym razem inna, ale liczby muszą się zgadzać.', solution: imp('Map', 'TreeMap', 'concurrent.BlockingQueue', 'concurrent.LinkedBlockingQueue') + `static Thread producer(String name, BlockingQueue<String> queue) {
    return new Thread(() -> {
        try {
            for (int i = 1; i <= 5; i++) queue.put(name + "-" + i);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
}

public static void main(String[] args) throws InterruptedException {
    BlockingQueue<String> queue = new LinkedBlockingQueue<>();
    producer("P1", queue).start();
    producer("P2", queue).start();
    Map<String, Integer> counts = new TreeMap<>(); // używa jej tylko główny wątek
    for (int i = 0; i < 10; i++) {
        counts.merge(queue.take().split("-")[0], 1, Integer::sum);
    }
    System.out.println(counts); // {P1=5, P2=5}
}` },
    21: { prompt: 'Trzy wątki naraz pytają o wynik wolnego obliczenia dla tego samego klucza. Zapamiętaj go w ConcurrentHashMap tak, by liczyć tylko raz. Policz wywołania.', hint: 'computeIfAbsent() dla jednego klucza policzy raz, a pozostali poczekają na wynik.', solution: imp('ArrayList', 'List', 'Map', 'concurrent.ConcurrentHashMap', 'concurrent.atomic.AtomicInteger') + `static final Map<Integer, Long> CACHE = new ConcurrentHashMap<>();
static final AtomicInteger CALLS = new AtomicInteger();

static long slowSquare(int n) {
    CALLS.incrementAndGet();
    try {
        Thread.sleep(100);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return (long) n * n;
}

public static void main(String[] args) throws InterruptedException {
    List<Thread> threads = new ArrayList<>();
    for (int i = 0; i < 3; i++) {
        Thread thread = new Thread(() ->
            System.out.println(CACHE.computeIfAbsent(10, key -> slowSquare(key)))); // 100
        threads.add(thread);
        thread.start();
    }
    for (Thread thread : threads) thread.join();
    System.out.println("policzono razy: " + CALLS); // policzono razy: 1
}` },
    22: { prompt: 'Trzej producenci wkładają do kolejki liczby 1–20. Dwaj konsumenci je sumują, aż dostaną znak końca. Wypisz sumę.', hint: 'Znak końca wyślij dopiero, gdy producenci skończą, po jednym dla każdego konsumenta. Suma w AtomicLong.', solution: imp('ArrayList', 'List', 'concurrent.BlockingQueue', 'concurrent.LinkedBlockingQueue', 'concurrent.atomic.AtomicLong') + `static final int END = -1;

public static void main(String[] args) throws InterruptedException {
    BlockingQueue<Integer> queue = new LinkedBlockingQueue<>();
    AtomicLong sum = new AtomicLong();
    List<Thread> producers = new ArrayList<>(), consumers = new ArrayList<>();

    for (int i = 0; i < 3; i++) producers.add(new Thread(() -> {
        for (int n = 1; n <= 20; n++) queue.add(n); // kolejka bez limitu, nie trzeba czekać
    }));
    for (int i = 0; i < 2; i++) consumers.add(new Thread(() -> {
        try {
            for (int n = queue.take(); n != END; n = queue.take()) sum.addAndGet(n);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }));

    for (Thread t : producers) t.start();
    for (Thread t : consumers) t.start();
    for (Thread t : producers) t.join();
    for (Thread t : consumers) queue.add(END);
    for (Thread t : consumers) t.join();
    System.out.println(sum); // 630, czyli 3 * 210
}` },
    23: { prompt: 'Ogranicz liczbę zapytań: masz zbiornik na 3 żetony, na początku pełny. Każde zapytanie zabiera żeton, a osobny wątek co 100 ms dokłada jeden. Wykonaj 5 zapytań od razu i szóste po 250 ms.', hint: 'Zbiornik to ArrayBlockingQueue. poll() zabiera żeton albo daje null, offer() pomija żeton, gdy zbiornik jest pełny. Wątek ustaw jako setDaemon(true).', solution: imp('concurrent.ArrayBlockingQueue', 'concurrent.BlockingQueue') + `static class RateLimiter {
    private final BlockingQueue<Boolean> tokens;

    RateLimiter(int capacity) {
        tokens = new ArrayBlockingQueue<>(capacity);
        while (tokens.offer(true)) { } // napełnij do pełna
        Thread refill = new Thread(() -> {
            try {
                while (true) {
                    Thread.sleep(100);
                    tokens.offer(true);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        refill.setDaemon(true); // nie blokuje końca programu
        refill.start();
    }

    boolean tryAcquire() { return tokens.poll() != null; }
}

public static void main(String[] args) throws InterruptedException {
    RateLimiter limiter = new RateLimiter(3);
    for (int i = 1; i <= 5; i++) System.out.println(i + " " + limiter.tryAcquire()); // 3 razy true, 2 razy false
    Thread.sleep(250);
    System.out.println(6 + " " + limiter.tryAcquire()); // true
}` },
    24: { prompt: 'Policz słowa w czterech zdaniach, każde w osobnym wątku: „ala ma kota”, „kot ma ale”, „kota lubi pies”, „pies i kot”. Każdy wątek niech liczy u siebie, a wspólną mapę zmienia tylko na końcu.', hint: 'W wątku zwykła HashMap. Na końcu forEach() i merge() do ConcurrentHashMap.', solution: imp('ArrayList', 'HashMap', 'List', 'Map', 'TreeMap', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) throws InterruptedException {
    Map<String, Integer> all = new ConcurrentHashMap<>();
    List<Thread> threads = new ArrayList<>();
    for (String part : List.of("ala ma kota", "kot ma ale", "kota lubi pies", "pies i kot")) {
        Thread thread = new Thread(() -> {
            Map<String, Integer> own = new HashMap<>(); // widzi ją tylko ten wątek
            for (String word : part.split(" ")) own.merge(word, 1, Integer::sum);
            own.forEach((word, count) -> all.merge(word, count, Integer::sum));
        });
        threads.add(thread);
        thread.start();
    }
    for (Thread thread : threads) thread.join();
    System.out.println(new TreeMap<>(all)); // {ala=1, ale=1, i=1, kot=2, kota=2, lubi=1, ma=2, pies=2}
}` },
    25: { prompt: 'Pięciu filozofów siedzi przy okrągłym stole. Między sąsiadami leży jeden widelec, a do jedzenia trzeba dwóch. Każdy ma zjeść 100 razy, bez zakleszczenia. Policz posiłki.', hint: 'Gdy każdy weźmie najpierw lewy, wszyscy czekają bez końca. Niech każdy bierze najpierw widelec o mniejszym numerze.', solution: imp('ArrayList', 'List', 'Map', 'concurrent.ConcurrentHashMap') + `public static void main(String[] args) throws InterruptedException {
    Object[] forks = new Object[5];
    for (int i = 0; i < 5; i++) forks[i] = new Object();
    Map<Integer, Integer> meals = new ConcurrentHashMap<>();
    List<Thread> threads = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        int person = i;
        int first = Math.min(i, (i + 1) % 5);
        int second = Math.max(i, (i + 1) % 5);
        threads.add(new Thread(() -> {
            for (int round = 0; round < 100; round++) {
                synchronized (forks[first]) {
                    synchronized (forks[second]) {
                        meals.merge(person, 1, Integer::sum);
                    }
                }
            }
        }));
    }
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    System.out.println(meals); // {0=100, 1=100, 2=100, 3=100, 4=100}
}` },
    26: { prompt: 'Napisz EventBus z metodami subscribe(), unsubscribe() i publish(). Jeden odbiorca ma się wypisać po pierwszej wiadomości, w trakcie jej rozsyłania. Wyślij dwie wiadomości.', hint: 'CopyOnWriteArrayList zniesie usunięcie w pętli. Odbiorca, który wypisuje sam siebie, najprościej jest klasą i używa this.', solution: imp('List', 'concurrent.CopyOnWriteArrayList', 'function.Consumer') + `static class EventBus {
    private final List<Consumer<String>> subscribers = new CopyOnWriteArrayList<>();

    void subscribe(Consumer<String> s) { subscribers.add(s); }
    void unsubscribe(Consumer<String> s) { subscribers.remove(s); }
    void publish(String event) { for (Consumer<String> s : subscribers) s.accept(event); }
}

static class OneTime implements Consumer<String> {
    private final EventBus bus;

    OneTime(EventBus bus) { this.bus = bus; }

    @Override public void accept(String event) {
        System.out.println("jednorazowy: " + event);
        bus.unsubscribe(this);
    }
}

public static void main(String[] args) {
    EventBus bus = new EventBus();
    bus.subscribe(new OneTime(bus));
    bus.subscribe(event -> System.out.println("stały: " + event));
    bus.publish("A"); // jednorazowy: A, stały: A
    bus.publish("B"); // stały: B
}` },
    27: { prompt: 'Zmierz czas 4 wątków, z których każdy robi 200 000 par put() i get(), na synchronizedMap i na ConcurrentHashMap. Powtórz 4 razy.', hint: 'Pierwszy pomiar bywa zawyżony, bo Java dopiero rozpędza kod. Patrz na ostatnie.', solution: imp('ArrayList', 'Collections', 'HashMap', 'List', 'Map', 'concurrent.ConcurrentHashMap') + `static long time(Map<Integer, Integer> map) throws InterruptedException {
    List<Thread> threads = new ArrayList<>();
    for (int t = 0; t < 4; t++) {
        int from = t * 200_000;
        threads.add(new Thread(() -> {
            for (int i = from; i < from + 200_000; i++) {
                map.put(i, i);
                map.get(i);
            }
        }));
    }
    long start = System.nanoTime();
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) throws InterruptedException {
    for (int i = 1; i <= 4; i++) {
        System.out.println(i + ". synchronizedMap " + time(Collections.synchronizedMap(new HashMap<>()))
            + " ms, ConcurrentHashMap " + time(new ConcurrentHashMap<>()) + " ms");
    }
}` },
    28: { prompt: 'Producent wkłada zadania 1–10 i specjalne zadanie END. Konsument liczy zadania i kończy, gdy zobaczy END. Czemu znakiem końca nie może być null?', hint: 'BlockingQueue nie przyjmuje null. Zrób stałą: static final Task END = new Task("koniec") i porównuj przez ==.', solution: imp('concurrent.BlockingQueue', 'concurrent.LinkedBlockingQueue') + `record Task(String name) { }

static final Task END = new Task("koniec");

public static void main(String[] args) throws InterruptedException {
    BlockingQueue<Task> queue = new LinkedBlockingQueue<>();
    Thread producer = new Thread(() -> {
        for (int i = 1; i <= 10; i++) queue.add(new Task("zadanie " + i));
        queue.add(END);
    });
    Thread consumer = new Thread(() -> {
        int done = 0;
        try {
            while (queue.take() != END) done++;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        System.out.println("wykonano: " + done); // wykonano: 10
    });
    producer.start();
    consumer.start();
    producer.join();
    consumer.join();
}` },
    29: { prompt: 'W magazynie jest 5 laptopów. Napisz reserve(produkt, ile), która zmniejsza stan, ale nigdy poniżej zera. Uruchom 10 wątków po jednej sztuce i policz udane rezerwacje.', hint: 'Pętla: odczytaj stan, sprawdź, czy starczy, i spróbuj compareAndSet(stary, nowy). Gdy ktoś zdążył przed tobą, dostaniesz false i próbujesz od nowa.', solution: imp('ArrayList', 'List', 'Map', 'concurrent.ConcurrentHashMap', 'concurrent.atomic.AtomicInteger') + `static final Map<String, AtomicInteger> STOCK = new ConcurrentHashMap<>();

static boolean reserve(String product, int count) {
    AtomicInteger stock = STOCK.get(product);
    if (stock == null) return false;
    while (true) {
        int now = stock.get();
        if (now < count) return false;
        if (stock.compareAndSet(now, now - count)) return true;
        // ktoś zmienił stan w międzyczasie, próbuj jeszcze raz
    }
}

public static void main(String[] args) throws InterruptedException {
    STOCK.put("laptop", new AtomicInteger(5));
    AtomicInteger success = new AtomicInteger();
    List<Thread> threads = new ArrayList<>();
    for (int i = 0; i < 10; i++) {
        threads.add(new Thread(() -> { if (reserve("laptop", 1)) success.incrementAndGet(); }));
    }
    for (Thread thread : threads) thread.start();
    for (Thread thread : threads) thread.join();
    System.out.println("udane: " + success + ", zostało: " + STOCK.get("laptop")); // udane: 5, zostało: 0
}` },
    30: { prompt: 'Napisz własną SimpleBlockingQueue<T> z limitem i metodami put() i take(). Użyj synchronized, wait() i notifyAll(). Przepuść przez kolejkę na 2 miejsca liczby 1–5.', hint: 'Warunek sprawdzaj w while, a nie w if. Po obudzeniu wątku sytuacja mogła się już zmienić.', solution: imp('ArrayDeque', 'ArrayList', 'List', 'Queue') + `static class SimpleBlockingQueue<T> {
    private final Queue<T> items = new ArrayDeque<>();
    private final int capacity;

    SimpleBlockingQueue(int capacity) { this.capacity = capacity; }

    synchronized void put(T item) throws InterruptedException {
        while (items.size() == capacity) wait();
        items.add(item);
        notifyAll();
    }

    synchronized T take() throws InterruptedException {
        while (items.isEmpty()) wait();
        T item = items.poll();
        notifyAll();
        return item;
    }
}

public static void main(String[] args) throws InterruptedException {
    SimpleBlockingQueue<Integer> queue = new SimpleBlockingQueue<>(2);
    Thread producer = new Thread(() -> {
        try {
            for (int i = 1; i <= 5; i++) queue.put(i);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    producer.start();
    List<Integer> received = new ArrayList<>();
    for (int i = 0; i < 5; i++) received.add(queue.take());
    producer.join();
    System.out.println(received); // [1, 2, 3, 4, 5]
}` },
  },
  quiz: {
    1: Q('D', 'Dwa wątki dodają do jednej ArrayList. Co może się stać?', ['Lista sama je ustawi w kolejce', 'Drugi wątek poczeka', 'Nic złego', 'Część elementów przepadnie albo poleci wyjątek'], 'Oba mogą zapisać w to samo miejsce tablicy. Najgorsze, że czasem nie widać żadnego błędu.'),
    2: Q('B', 'Potrzebujesz mapy dla wielu wątków w nowym programie. Od czego zacząć?', ['Od HashMap', 'Od ConcurrentHashMap', 'Od własnej klasy z blokadą', 'Od TreeMap'], 'Jest gotowa, sprawdzona i zwykle szybsza niż jedna blokada na wszystko.'),
    3: Q('A', 'Jeden wątek pisze pod klucz „a”, drugi pod „b” w ConcurrentHashMap. Czy muszą na siebie czekać?', ['Zwykle nie', 'Tak, zawsze', 'Tak, bo mapa jest jedna', 'Nie, bo zapisy nie są chronione'], 'Zapis blokuje tylko jedno miejsce w tablicy. Czekają dopiero, gdy oba klucze trafią w to samo.'),
    4: Q('A', 'Co wypisze:', ['wyjątek', '{null=1}', '{}', 'null'], 'ConcurrentHashMap nie przyjmuje klucza null i rzuca NullPointerException.', M('', 'Map<String, Integer> m = new ConcurrentHashMap<>();\ntry {\n    m.put(null, 1);\n    System.out.println(m);\n} catch (NullPointerException e) {\n    System.out.println("wyjątek");\n}')),
    5: Q('C', 'mapa.get("x") z ConcurrentHashMap dało null. Co wiesz na pewno?', ['Wartość to null', 'Mapa jest pusta', 'Klucza nie było w tej chwili', 'Inny wątek usunął klucz'], 'Wartość null jest zabroniona, więc innego znaczenia nie ma. W HashMap to nie byłoby pewne.'),
    6: Q('A', 'Mały zbiór adresów jest ciągle czytany, a zmienia się raz na dzień. Co pasuje?', ['CopyOnWriteArraySet', 'HashSet', 'TreeSet', 'ArrayList'], 'Czytanie nigdy nie czeka. Kopia przy zmianie raz dziennie nic nie kosztuje.'),
    7: Q('A', 'Co robi CopyOnWriteArrayList przy każdym add()?', ['Tworzy nową tablicę ze wszystkimi elementami', 'Blokuje czytających', 'Dopisuje do starej tablicy', 'Sortuje listę'], 'Kto właśnie czyta starą tablicę, może spokojnie skończyć.'),
    8: Q('A', 'Co wypisze:', ['3 6', '6 6', '3 3', 'wyjątek'], 'Pętla idzie po tablicy z chwili startu, więc ma 3 obroty. Każdy z nich dodaje element.', M('', 'List<Integer> l = new CopyOnWriteArrayList<>(List.of(1, 2, 3));\nint obroty = 0;\nfor (int n : l) {\n    l.add(0);\n    obroty++;\n}\nSystem.out.println(obroty + " " + l.size());')),
    9: Q('B', 'Kiedy CopyOnWriteArrayList ma sens?', ['Gdy dodajesz tysiące elementów na sekundę', 'Gdy dużo czytasz, a rzadko zmieniasz', 'Gdy lista ma milion elementów i ciągle rośnie', 'Gdy używa jej jeden wątek'], 'Płacisz za każdą zmianę, a czytanie masz za darmo.'),
    10: Q('D', 'Dodajesz po jednym 100 tysięcy elementów do CopyOnWriteArrayList. Czemu to trwa?', ['Lista przy każdym dodaniu szuka powtórek', 'Wątki się kłócą', 'Elementy są sortowane', 'Każde dodanie kopiuje całą listę'], 'To razem około 5 miliardów skopiowanych elementów. Dodaj wszystko naraz przez addAll().'),
    11: Q('A', 'Kolejka na 5 miejsc jest pełna. Co zrobi put()?', ['Poczeka na wolne miejsce', 'Zwróci false', 'Rzuci wyjątek', 'Wyrzuci najstarszy element'], 'Szybki producent sam zwalnia do tempa odbiorcy. Bez czekania działa offer().'),
    12: Q('C', 'Kolejka jest pusta. Co zrobi take()?', ['Zwróci null', 'Rzuci wyjątek', 'Poczeka na element', 'Zakończy wątek'], 'Wątek śpi i nie zużywa procesora. Null od razu zwróciłoby poll().'),
    13: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'true wyjątek'], 'Miejsce jest tylko jedno. offer() nie czeka, tylko od razu mówi, że się nie udało.', M('', 'BlockingQueue<Integer> q = new ArrayBlockingQueue<>(1);\nSystem.out.println(q.offer(1) + " " + q.offer(2));')),
    14: Q('C', 'Chcesz sprawdzić, czy jest zadanie, ale nie czekać. Która metoda?', ['take()', 'put()', 'poll()', 'remove()'], 'Gdy nic nie ma, da null. remove() rzuciłoby wyjątek.'),
    15: Q('A', 'offer(x, 2, TimeUnit.SECONDS) na pełnej kolejce. Co się stanie?', ['Poczeka do 2 sekund i ewentualnie zwróci false', 'Zawsze poczeka równe 2 sekundy', 'Doda element po 2 sekundach mimo braku miejsca', 'Rzuci wyjątek po 2 sekundach'], 'Jeśli miejsce zwolni się wcześniej, doda od razu i zwróci true.'),
    16: Q('D', 'new ArrayBlockingQueue<>() się nie kompiluje. Czego brakuje?', ['Typu elementów', 'Komparatora', 'Nazwy kolejki', 'Liczby miejsc'], 'Ta kolejka ma w środku tablicę o stałym rozmiarze, więc musi go znać.'),
    17: Q('D', 'new LinkedBlockingQueue<>() bez liczby. Jaki to ma skutek na serwerze?', ['Kolejka mieści 16 zadań', 'put() zawsze czeka', 'Nic nie da się dodać', 'Kolejka może rosnąć, aż zabraknie pamięci'], 'Gdy zadania przychodzą szybciej, niż są wykonywane, lepiej podać limit.'),
    18: Q('C', 'Kiedy put() na PriorityBlockingQueue poczeka?', ['Gdy jest 11 elementów', 'Gdy priorytet jest niski', 'Nigdy, bo nie ma limitu', 'Gdy kolejka jest pusta'], 'Czekać może tylko take(), gdy nic nie ma.'),
    19: Q('C', 'Jeden wątek wczytuje zdjęcia, drugi je zmniejsza. Jak je połączyć?', ['Wspólną zmienną', 'ArrayList', 'BlockingQueue', 'TreeMap'], 'Pierwszy wkłada, drugi czeka i odbiera. Nikt nie musi pytać w kółko, czy coś przyszło.'),
    20: Q('D', 'new BlockingQueue<>() się nie kompiluje. Dlaczego?', ['Brakuje importu', 'Trzeba podać limit', 'Działa tylko w wątku', 'To interfejs'], 'Obiekt tworzysz z klasy, np. LinkedBlockingQueue albo ArrayBlockingQueue.'),
    21: Q('B', 'ConcurrentLinkedQueue nie używa blokad. Co robi, gdy dwa wątki dodają naraz?', ['Jeden z elementów po prostu przepada', 'Jeden wątek próbuje jeszcze raz', 'Oba czekają', 'Rzuca wyjątek'], 'Zapis udaje się tylko, gdy nikt w międzyczasie nic nie zmienił. Ta technika nazywa się CAS.'),
    22: Q('D', 'poll() na pustej ConcurrentLinkedQueue...', ['czeka na element', 'rzuca wyjątek', 'zatrzymuje program', 'zwraca null'], 'Ta kolejka nigdy nie usypia wątku i nie ma metody take().'),
    23: Q('B', 'Co daje Collections.synchronizedList(lista)?', ['Bezpieczną kopię listy', 'Osłonę, która wpuszcza jeden wątek naraz', 'Listę tylko do odczytu', 'Szybszą listę'], 'W środku jest ta sama lista. Nie używaj jej potem bezpośrednio, bo ominiesz osłonę.'),
    24: Q('A', 'Jak bezpiecznie przejść pętlą po synchronizedList?', ['Objąć całą pętlę blokiem synchronized (lista)', 'Zwykłą pętlą, bo lista jest bezpieczna', 'Tylko pętlą z indeksem', 'Nie da się'], 'Pętla to wiele wywołań. Bez blokady ktoś zmieni listę między nimi.'),
    25: Q('D', 'Wiele wątków potrzebuje mapy z posortowanymi kluczami. Co wybrać?', ['TreeMap', 'ConcurrentHashMap', 'LinkedHashMap', 'ConcurrentSkipListMap'], 'Ma floorKey(), headMap() i resztę metod z TreeMap.'),
    26: Q('D', 'Co wypisze:', ['[3, 1, 2]', '[1, 2, 3, 3]', '[3, 2, 1]', '[1, 2, 3]'], 'To zbiór posortowany: porządkuje elementy i odrzuca powtórkę.', M('', 'Set<Integer> s = new ConcurrentSkipListSet<>();\nfor (int n : new int[]{3, 1, 3, 2}) s.add(n);\nSystem.out.println(s);')),
    27: Q('A', 'ConcurrentHashMap<String, List<String>> ma zwykłe ArrayList. Dwa wątki dodają do jednej z tych list. Czy to bezpieczne?', ['Nie, lista nie jest chroniona', 'Tak, chroni ją mapa', 'Tak, gdy klucz jest ten sam', 'Tak, bo używasz computeIfAbsent()'], 'Mapa pilnuje tylko swoich wpisów. Lista w środku też musi być bezpieczna.'),
    28: Q('C', 'Czemu zwykle wybiera się ConcurrentHashMap, a nie synchronizedMap?', ['Bo synchronizedMap usunięto z Javy', 'Bo przyjmuje null', 'Bo wątki rzadziej na siebie czekają', 'Bo zajmuje mniej pamięci'], 'W synchronizedMap nawet dwa odczyty idą po kolei. Pętla też wymaga tam dodatkowej blokady.'),
    29: Q('D', 'Czym jest AtomicInteger?', ['Listą liczb', 'Szybszym typem int', 'Liczbą, której po utworzeniu nie zmienisz', 'Jedną liczbą bezpieczną dla wielu wątków'], 'Przydaje się na licznik. To nie kolekcja, bo trzyma tylko jedną wartość.'),
    30: Q('C', 'Co wypisze:', ['5 5 5', '6 6 7', '5 6 7', '5 7 7'], 'Pierwsza metoda oddaje starą wartość, a druga już zwiększoną.', M('', 'AtomicInteger a = new AtomicInteger(5);\nSystem.out.println(a.getAndIncrement() + " " + a.get() + " " + a.incrementAndGet());')),
    31: Q('C', 'Ile kroków naprawdę robi licznik++?', ['Jeden', 'Dwa', 'Trzy', 'Zależy od liczby'], 'Odczytaj, dodaj, zapisz. Drugi wątek może wejść między każdy z nich.'),
    32: Q('D', 'Licznik ma 5. Dwa wątki naraz robią licznik++ i wychodzi 6. Co się stało?', ['Jeden wątek nie ruszył', 'Licznik ma limit', 'Dodano 0,5', 'Oba odczytały 5 i oba zapisały 6'], 'Jedno dodawanie przepadło. Pomoże AtomicInteger albo merge() w mapie.'),
    33: Q('B', 'Dwa wątki po 100 tysięcy razy robią count++ na zwykłym int. Jaki wynik zobaczysz?', ['Zawsze 200 000', 'Zwykle mniej niż 200 000', 'Zawsze 100 000', 'Zwykle więcej niż 200 000'], 'Za każdym razem inny, bo zależy od tego, ile razy wątki weszły sobie w drogę.'),
    34: Q('B', 'Zmieniasz int na AtomicInteger i licznik++ na incrementAndGet(). Co zyskujesz?', ['Szybkość w jednym wątku', 'Żadne dodawanie nie zginie', 'Kolejność wątków', 'Większy zakres liczb'], 'Cały krok jest niepodzielny. Kolejność wątków dalej jest dowolna.'),
    35: Q('C', 'Dwa wątki dodają po 1000 różnych kluczy do HashMap. Co pokaże size()?', ['Zawsze 2000', 'Zawsze 1000', 'Zwykle 2000, ale czasem inną liczbę', 'Wyjątek za każdym razem'], 'Ta niepewność jest najgorsza: test przejdzie, a u klienta zginą dane.'),
    36: Q('B', 'Trzy wątki naraz wołają computeIfAbsent("x", wolnaMetoda) na ConcurrentHashMap. Ile razy ruszy wolnaMetoda?', ['Trzy', 'Raz', 'Zero', 'Zależy od szczęścia'], 'Pierwszy liczy, a pozostali czekają na jego wynik.'),
    37: Q('B', 'Konsument robi take() w pętli bez końca. Jak mu powiedzieć, że to już wszystko?', ['Wyczyścić kolejkę metodą clear()', 'Wysłać umówiony znak końca', 'Wysłać null', 'Usunąć kolejkę'], 'Rozpoznaje go i wychodzi z pętli. Kolejka nie przyjmie null, więc znakiem jest zwykły obiekt.'),
    38: Q('C', 'Są 3 wątki odbierające i jeden znak końca. Co się stanie?', ['Skończą wszystkie', 'Nie skończy żaden', 'Skończy jeden, dwa będą czekać', 'Kolejka się zamknie'], 'take() zabiera znak z kolejki, więc reszta go nie zobaczy.'),
    39: Q('D', 'compareAndSet(5, 6) zwróciło false. Dlaczego?', ['Liczba 6 jest większa niż 5', 'Metoda się zepsuła', 'Wątek nie ma blokady', 'Wartość nie była już równa 5'], 'Ktoś ją zmienił. Odczytaj nową wartość i spróbuj jeszcze raz.'),
    40: Q('A', 'Zostało 1 krzesło, a dwa wątki chcą je sprzedać. Czemu if (n.get() > 0) n.decrementAndGet() nie wystarczy?', ['Oba mogą sprawdzić, zanim któryś odejmie', 'decrementAndGet() nie jest bezpieczne', 'get() zmienia wartość', 'AtomicInteger nie zna zera'], 'Każda metoda jest bezpieczna osobno, ale nie para. Sprawdzenie i odjęcie muszą być jednym krokiem.'),
    41: Q('D', 'Chcesz pamiętać wyniki wolnych obliczeń dla wielu wątków. Co napiszesz?', ['if (!m.containsKey(k)) m.put(k, licz(k))', 'm.put(k, licz(k))', 'm.get(licz(k))', 'm.computeIfAbsent(k, x -> licz(x))'], 'Pierwszy zapis może policzyć to samo kilka razy, bo sprawdzenie i dodanie to osobne kroki.'),
    42: Q('D', 'Rozsyłasz wiadomość do listy odbiorców, a jeden z nich właśnie się wypisuje. Która lista to zniesie?', ['ArrayList', 'LinkedList', 'synchronizedList bez blokady', 'CopyOnWriteArrayList'], 'Pętla idzie po dawnej kopii. Zmiana zadziała od następnej wiadomości.'),
    43: Q('D', 'Mierzysz, która mapa jest szybsza przy 4 wątkach. Czego nie robić?', ['Powtarzać pomiaru', 'Użyć tych samych danych', 'Poczekać na wszystkie wątki', 'Wierzyć pierwszemu pomiarowi'], 'Java na początku działa wolniej, bo dopiero przyspiesza często używany kod.'),
    44: Q('B', 'Program ma jeden wątek. Czy zamiana HashMap na ConcurrentHashMap go przyspieszy?', ['Tak, zawsze', 'Nie, zyski widać przy wielu wątkach', 'Tak, zwłaszcza przy bardzo dużej mapie', 'Nie, bo się nie skompiluje'], 'Zabezpieczenia trochę kosztują, a nie ma się przed kim zabezpieczać.'),
    45: Q('C', 'Zapytanie zabiera żeton z kolejki, a co sekundę przybywa jeden. Co to daje?', ['Szybsze zapytania', 'Kolejność alfabetyczną', 'Najwyżej tyle zapytań, ile żetonów', 'Zapytania bez wątków'], 'Gdy żetonów brak, zapytanie czeka albo zostaje odrzucone. Tak chroni się serwer przed zalaniem.'),
    46: Q('C', 'Dwa wątki potrzebują blokad A i B. Jeden bierze najpierw A, drugi B, i oba stoją. Jak temu zapobiec?', ['Dodać trzecią blokadę', 'Uruchomić wątki szybciej', 'Brać blokady zawsze w tej samej kolejności', 'Użyć ArrayList'], 'Każdy trzyma to, na co czeka drugi. Przy jednej kolejności taki układ nie powstanie.'),
    47: Q('D', 'Cztery wątki liczą słowa w wielkim tekście. Jak zrobić to najszybciej?', ['Wszystkie zwiększają jedną wspólną mapę co słowo', 'Jeden wątek czyta za wszystkich', 'Każdy sortuje cały tekst', 'Każdy liczy u siebie, a na końcu łączą wyniki'], 'Wspólna mapa jest wtedy potrzebna tylko na chwilę.'),
    48: Q('D', 'Czemu liczenie w osobnych mapach jest szybsze niż w jednej wspólnej?', ['Osobne mapy są mniejsze niż pliki', 'HashMap nie liczy powtórek', 'Wątki dostają mniej słów', 'Wątki nie przeszkadzają sobie co chwilę'], 'Najczęstsze słowa to te same klucze, więc wątki ciągle trafiałyby w to samo miejsce.'),
    49: Q('A', 'Piszesz własną kolejkę, która czeka. Czego użyjesz oprócz synchronized?', ['wait() i notifyAll()', 'sleep() i while(true)', 'compareTo()', 'tylko isEmpty()'], 'wait() usypia wątek i oddaje blokadę, a notifyAll() budzi czekających. W programie użyj gotowej kolejki.'),
    50: Q('B', 'while (pusta) wait(); Czemu nie if?', ['while jest szybsze', 'Po obudzeniu kolejka znów może być pusta', 'if nie działa z wait()', 'Żeby wątek nie zasnął'], 'Inny wątek mógł zabrać element pierwszy. Trzeba sprawdzić jeszcze raz.'),
    51: Q('B', 'Semaphore i CountDownLatch też są w java.util.concurrent. Czy to kolekcje?', ['Tak, przechowują wątki', 'Nie, ustalają, kto i kiedy rusza', 'Tak, to kolejki', 'Nie, to typy liczb'], 'Pierwszy wpuszcza określoną liczbę wątków, drugi każe czekać na kilka zdarzeń.'),
    52: Q('A', 'Jak ExecutorService łączy się z tą lekcją?', ['Ma w środku kolejkę zadań dla wątków', 'Jest mapą wątków', 'Zastępuje listy', 'Sortuje zadania'], 'Ty dodajesz zadania, a gotowe wątki je odbierają. Nie musisz pisać tej pętli sam.'),
    53: Q('B', 'Trzy wątki wkładają i dwa odbierają z jednej BlockingQueue. Czy to w porządku?', ['Nie, każdy musi mieć swoją', 'Tak', 'Nie, odbierać może tylko jeden', 'Tylko z blokiem synchronized'], 'Każdy element trafi dokładnie do jednego odbierającego.'),
    54: Q('A', '5 producentów i 3 konsumentów. Ile znaków końca wysłać?', ['3', '5', '8', '1'], 'Każdy konsument zjada jeden. Wyślij je dopiero, gdy wszyscy producenci skończą.'),
    55: Q('B', 'Kilka wątków dodaje kwoty do jednej sumy typu long. Czego użyć?', ['Zwykłego long', 'AtomicLong i addAndGet()', 'final long', 'List<Long> bez zabezpieczeń'], 'Zwykłe suma += x gubi dodawania tak samo jak licznik++.'),
    56: Q('B', 'Co wypisze:', ['{a=1}', '{a=2}', '{a=1, a=1}', '{a=11}'], 'Pierwsze merge() wstawia 1, a drugie dodaje 1 do tego, co jest.', M('', 'Map<String, Integer> m = new ConcurrentHashMap<>();\nm.merge("a", 1, Integer::sum);\nm.merge("a", 1, Integer::sum);\nSystem.out.println(m);')),
    57: Q('B', 'Liczysz w ConcurrentHashMap: m.put(k, m.get(k) + 1). Czemu wychodzi za mało?', ['Mapa ma limit', 'Między get() i put() wchodzi inny wątek', 'put() działa z opóźnieniem', 'get() zwraca kopię mapy'], 'Obie metody są bezpieczne, ale razem już nie. Użyj merge(k, 1, Integer::sum).'),
    58: Q('D', 'Czy Collections.synchronizedMap() jest zakazane?', ['Tak, usunięto je', 'Tak, rzuca wyjątek', 'Tak, od Javy 21', 'Nie, ale zwykle są lepsze wybory'], 'Bywa przydatne, np. gdy chcesz osłonić LinkedHashMap, która nie ma odpowiednika.'),
    59: Q('D', 'Jaki jest najprostszy sposób na brak kłopotów z wątkami?', ['Więcej blokad', 'Więcej wątków', 'Szybszy procesor', 'Mniej wspólnych danych, które się zmieniają'], 'Danych, które ma jeden wątek albo których nikt nie zmienia, nie trzeba chronić.'),
    60: Q('C', 'Czemu poznawać te klasy, jeśli nie tworzysz wątków sam?', ['Nie ma po co', 'Bo zastępują zwykłe listy', 'Bo serwer obsługuje żądania w wielu wątkach', 'Bo są szybsze w każdym programie'], 'W aplikacji webowej pole w serwisie jest wspólne dla wszystkich użytkowników naraz.'),
    61: Q('A', 'Wspólny licznik odwiedzin stron w aplikacji webowej. Co wybrać?', ['ConcurrentHashMap z merge()', 'HashMap z put()', 'TreeMap', 'CopyOnWriteArrayList'], 'Wiele osób wchodzi naraz, a każdy zapis ma się policzyć.'),
    62: Q('B', 'Lista ustawień: tysiące odczytów, zmiana raz na tydzień. Czemu CopyOnWriteArrayList, a nie synchronizedList?', ['Zajmuje mniej pamięci', 'Czytający nie czekają na siebie', 'Przyjmuje więcej elementów', 'Pozwala na null'], 'Nie trzeba też pamiętać o blokadzie wokół pętli.'),
    63: Q('D', 'Wątek ma spać, aż przyjdzie zadanie. Czemu nie ConcurrentLinkedQueue?', ['Gubi elementy', 'Nie jest bezpieczna', 'Ma limit', 'Nie umie czekać'], 'Trzeba by pytać poll() w kółko i męczyć procesor. BlockingQueue ma take().'),
    64: Q('C', 'Wątek zbiera wpisy dziennika, ale nigdy nie może stanąć. Co wybrać do dodawania?', ['ArrayBlockingQueue i put()', 'SynchronousQueue', 'ConcurrentLinkedQueue', 'ArrayDeque'], 'put() na pełnej kolejce by go zatrzymało. ArrayDeque nie jest dla wielu wątków.'),
    65: Q('B', 'Jeden wątek potrzebuje posortowanej mapy. Czy brać ConcurrentSkipListMap na zapas?', ['Tak, jest zawsze szybsza', 'Nie, TreeMap wystarczy', 'Tak, bo TreeMap jest przestarzała', 'Nie, bo nie sortuje'], 'Zabezpieczenia kosztują pamięć i czas, a nie dają tu nic.'),
    66: Q('A', 'Temat → lista odbiorców, wiele wątków, odbiorcy zmieniają się rzadko. Jaki typ?', ['ConcurrentHashMap z CopyOnWriteArrayList', 'HashMap z CopyOnWriteArrayList', 'ConcurrentHashMap z ArrayList', 'TreeMap z LinkedList'], 'Zabezpieczone muszą być oba poziomy: mapa i lista w środku.'),
    67: Q('C', 'Co wypisze:', ['pranie obiad pożar', 'obiad pożar pranie', 'pożar obiad pranie', 'pranie pożar obiad'], 'Wychodzi najpierw najmniejszy numer. Kolejność dodawania nie ma znaczenia.', M('record Zadanie(int numer, String nazwa) { }', 'BlockingQueue<Zadanie> q = new PriorityBlockingQueue<>(11,\n        Comparator.comparingInt(Zadanie::numer));\nq.put(new Zadanie(3, "pranie"));\nq.put(new Zadanie(2, "obiad"));\nq.put(new Zadanie(1, "pożar"));\nSystem.out.println(q.take().nazwa() + " " + q.take().nazwa() + " " + q.take().nazwa());')),
    68: Q('A', 'W ConcurrentHashMap trzymasz obiekty Konto. Dwa wątki zmieniają saldo jednego konta przez setter. Czy mapa to ochroni?', ['Nie, zmiana dzieje się poza mapą', 'Tak, bo mapa jest bezpieczna', 'Tak, bo klucz jest ten sam', 'Nie, bo mapa kopiuje obiekty'], 'Mapa oddaje zwykłą referencję. Najprościej trzymać obiekty niezmienne i podmieniać je przez compute().'),
    69: Q('A', 'Czy jest jedna kolekcja dobra na wszystkie wątkowe sytuacje?', ['Nie, zależy, ile czytasz, piszesz i czekasz', 'Tak, ConcurrentHashMap', 'Tak, synchronizedList', 'Tak, BlockingQueue'], 'Mapa nie zastąpi kolejki, a lista z kopiowaniem nie nadaje się do częstych zmian.'),
    70: Q('B', 'Zmienna lokalna w metodzie to nowa ArrayList i nikt inny jej nie widzi. Czy zamienić ją na CopyOnWriteArrayList?', ['Tak, dla bezpieczeństwa', 'Nie, używa jej jeden wątek', 'Tak, będzie szybsza', 'Nie, bo to się nie skompiluje'], 'Każde wywołanie metody ma własną listę, więc nie ma o co walczyć.'),
    71: Q('A', 'Inne wątki ciągle dodają do ConcurrentHashMap. Co mówi size()?', ['Mniej więcej, ile jest wpisów', 'Dokładną liczbę, która się nie zmieni', 'Zawsze 0', 'Liczbę wątków'], 'Zanim użyjesz wyniku, może być już nieaktualny. Nie podejmuj na nim ważnych decyzji.'),
    72: Q('C', 'Co wypisze:', ['wyjątek', '{a=1, b=2}', '{}', '{b=2}'], 'Zwykła HashMap rzuciłaby ConcurrentModificationException. Tu usuwanie w pętli jest dozwolone.', M('', 'Map<String, Integer> m = new ConcurrentHashMap<>(Map.of("a", 1, "b", 2));\nfor (String k : m.keySet()) m.remove(k);\nSystem.out.println(m);')),
    73: Q('B', 'Idziesz pętlą po ConcurrentHashMap, a inny wątek dodaje klucz. Czy go zobaczysz?', ['Na pewno tak', 'Może tak, może nie', 'Na pewno nie', 'Będzie wyjątek'], 'Zależy, czy pętla minęła już to miejsce. Wyjątku nie będzie nigdy.'),
    74: Q('A', 'Lista miliona punktów, które ciągle przybywają. Czy CopyOnWriteArrayList to dobry pomysł?', ['Nie, każde dodanie skopiuje milion', 'Tak, jest bezpieczna', 'Tak, bo punkty są małe', 'Nie, bo nie mieści miliona'], 'Do ciągłego dopisywania lepsza będzie kolejka, np. ConcurrentLinkedQueue.'),
    75: Q('B', 'Która lista to typowe miejsce dla CopyOnWriteArrayList?', ['Lista pomiarów co milisekundę', 'Lista odbiorców powiadomień', 'Lista w jednej metodzie', 'Lista zamówień z całego roku'], 'Jest krótka, rzadko się zmienia, a przechodzi się po niej przy każdym zdarzeniu.'),
    76: Q('C', 'Czemu ArrayList rzuca wyjątek, gdy zmienisz ją w pętli, a ConcurrentHashMap nie?', ['ArrayList ma błąd', 'Mapa zatrzymuje inne wątki', 'Pierwsza ostrzega o pomyłce, druga jest na to gotowa', 'Mapa robi kopię'], 'W zwykłej liście taka zmiana to prawie zawsze błąd programisty.'),
    77: Q('C', 'Ile razy obejrzy się każdy stary klucz ConcurrentHashMap w jednej pętli, gdy inni dodają nowe?', ['Czasem dwa', 'Zero', 'Dokładnie raz', 'Tyle, ile jest wątków'], 'Klucze, których nikt w trakcie nie rusza, pojawią się raz. Nowe mogą się pojawić lub nie.'),
    78: Q('C', 'Tworzysz wspólny spis połączonych użytkowników. Jak dodać kogoś tylko, gdy go jeszcze nie ma?', ['containsKey(), potem put()', 'put() dwa razy', 'putIfAbsent()', 'get(), potem put()'], 'Robi sprawdzenie i dodanie naraz. null w wyniku znaczy, że dodano właśnie teraz.'),
    79: Q('A', 'W programie jest już ConcurrentHashMap. Czy reszta kolekcji też musi być z tego pakietu?', ['Nie, tylko te, z których korzysta kilka wątków', 'Tak, inaczej się nie skompiluje', 'Tak, wszystkie', 'Nie, można mieć tylko jedną'], 'Pytaj o każdą osobno: kto ją widzi i czy ktoś ją zmienia.'),
    80: Q('A', 'Jak najłatwiej bezpiecznie trzymać obiekty w mapie wielu wątków?', ['Niech będą niezmienne, np. rekordy', 'Dać im publiczne pola', 'Trzymać je też w liście', 'Zmieniać je tylko nocą'], 'Zamiast zmieniać obiekt, wstawiasz nowy. Nikt nie zobaczy go w połowie zmiany.'),
    81: Q('D', 'Zwykły HashSet ma obsłużyć wiele wątków. Na co go zamienić?', ['TreeSet', 'ConcurrentHashSet', 'LinkedHashSet', 'ConcurrentHashMap.newKeySet()'], 'Klasy ConcurrentHashSet nie ma. Zbiór robi się z mapy.'),
    82: Q('B', 'Która lista jest z java.util.concurrent?', ['ArrayList', 'CopyOnWriteArrayList', 'LinkedList', 'Vector'], 'Vector też wpuszcza jeden wątek naraz, ale to stara klasa z java.util.'),
    83: Q('B', 'Zmienna ma mieć metody put() i take(). Jaki typ?', ['Queue', 'BlockingQueue', 'Collection', 'Deque'], 'Queue zna tylko metody, które nie czekają.'),
    84: Q('C', 'Producent jest dużo szybszy od konsumenta. Która kolejka nie pozwoli zapchać pamięci?', ['ConcurrentLinkedQueue', 'LinkedBlockingQueue bez liczby', 'ArrayBlockingQueue(100)', 'PriorityBlockingQueue'], 'Po 100 zadaniach put() zatrzyma producenta. Pozostałe rosną bez końca.'),
    85: Q('D', 'Potrzebna kolejka dla wielu wątków, w której nikt nigdy nie czeka. Która?', ['ArrayBlockingQueue i take()', 'ArrayDeque', 'LinkedList', 'ConcurrentLinkedQueue'], 'Gdy jest pusta, poll() daje null i wątek może zająć się czymś innym.'),
    86: Q('A', 'Terminarz używany przez wiele wątków: najbliższe wydarzenie po danej godzinie. Która mapa?', ['ConcurrentSkipListMap', 'ConcurrentHashMap', 'TreeMap', 'synchronizedMap z HashMap'], 'Potrzebne jest i ceilingEntry(), i bezpieczeństwo. TreeMap ma tylko pierwsze.'),
    87: Q('C', 'Masz synchronizedList zrobioną z listy dane. Ktoś woła dane.add() wprost. Co z tego?', ['Też jest bezpieczne', 'Rzuci wyjątek', 'Omija blokadę', 'Doda do kopii'], 'Osłona działa tylko wtedy, gdy wszyscy wchodzą przez nią.'),
    88: Q('D', 'Który zapis bezpiecznie zwiększy wspólny licznik?', ['licznik++', 'licznik = licznik + 1', 'licznik += 1', 'licznik.incrementAndGet()'], 'Pierwsze trzy to ten sam odczyt, dodawanie i zapis, tylko inaczej zapisany.'),
    89: Q('D', 'Czekasz na odpowiedź, ale najwyżej 5 sekund. Co wpisać?', ['take()', 'poll()', 'peek()', 'poll(5, TimeUnit.SECONDS)'], 'Po tym czasie dostaniesz null i możesz pokazać komunikat.'),
    90: Q('C', 'Wypisujesz PriorityBlockingQueue z 3, 1, 2 przez println. Czemu liczby mogą nie iść po kolei?', ['Wątki je mieszają', 'Kolejka jest zepsuta', 'Po kolei wychodzą tylko przez poll() lub take()', 'Trzeba najpierw sort()'], 'W środku pilnuje tylko tego, by najmniejszy był pierwszy. Reszta jest ułożona luźno.'),
    91: Q('B', 'Które zdanie jest prawdziwe?', ['Bezpieczna kolekcja chroni też obiekty w środku', 'Bezpieczna jest pojedyncza metoda, a nie dwie po kolei', 'Każda kolekcja w Javie jest bezpieczna dla wątków', 'Wątki nigdy nie czekają na siebie'], 'Dlatego są merge(), putIfAbsent() i computeIfAbsent(), które robią kilka kroków naraz.'),
    92: Q('C', 'Program z ArrayList i dwoma wątkami działał rok, a dziś zgubił dane. Jak to możliwe?', ['ArrayList się zużyła', 'Java zmieniła zasady', 'Wątki rzadko trafiały na siebie, aż trafiły', 'Lista była za krótka'], 'Taki błąd zależy od ułamków sekundy, więc testy często go nie pokazują.'),
    93: Q('B', 'Sto wątków tylko czyta mapę. Gdzie nie będą czekać na siebie?', ['W synchronizedMap', 'W ConcurrentHashMap', 'W Hashtable', 'W każdej będą'], 'Odczyt nie zakłada w niej blokady. Pozostałe wpuszczają po jednym.'),
    94: Q('A', 'Pętla po CopyOnWriteArrayList trwa, a ktoś usunął element. Co zobaczy pętla?', ['Element, jakby nic się nie stało', 'Wyjątek', 'null w jego miejscu', 'Pustą listę'], 'Idzie po starej kopii. Pamiętaj, że może przez to powiadomić kogoś, kto się już wypisał.'),
    95: Q('A', 'Do czego najlepiej użyć BlockingQueue?', ['Do przekazywania zadań między wątkami', 'Do szukania po kluczu', 'Do sortowania listy', 'Do usuwania powtórek'], 'Sama usypia i budzi wątki, kiedy trzeba.'),
    96: Q('C', 'Znak końca to stała END typu Zadanie. Jak go najlepiej rozpoznać?', ['z.equals(null)', 'z.toString().isEmpty()', 'z == END', 'z instanceof End'], 'To ma być dokładnie ten jeden obiekt, a nie zadanie, które przypadkiem ma taką samą nazwę.'),
    97: Q('B', 'Pole licznik ma dopisane volatile, a dwa wątki robią licznik++. Czy to już bezpieczne?', ['Tak', 'Nie, dodawania dalej mogą ginąć', 'Tak, ale tylko dla long', 'Nie, kod się nie skompiluje'], 'volatile sprawia, że wątki widzą świeżą wartość. Nie łączy jednak odczytu i zapisu w jeden krok.'),
    98: Q('D', 'W starym kodzie jest Hashtable. Co zwykle ją zastąpi, gdy używa jej wiele wątków?', ['HashMap', 'LinkedHashMap', 'ArrayList', 'ConcurrentHashMap'], 'Obie nie przyjmują null, więc zamiana bywa prosta. Hashtable wpuszcza jeden wątek naraz.'),
    99: Q('A', 'Które pytania zadać przed wyborem kolekcji dla wątków?', ['Kto czyta, kto zmienia i czy ktoś ma czekać?', 'Ile linii ma program?', 'Czy elementy są napisami?', 'Która nazwa jest najdłuższa?'], 'Dużo odczytów: kopiowanie. Dużo zapisów: ConcurrentHashMap. Czekanie: BlockingQueue.'),
    100: Q('D', 'Dane wczytujesz raz przy starcie i nikt ich potem nie zmienia. Co wybrać dla wielu wątków?', ['BlockingQueue', 'CopyOnWriteArrayList', 'synchronizedList', 'List.of() albo List.copyOf()'], 'Czego nie da się zmienić, tego nie da się zepsuć. Nie potrzeba żadnych blokad.'),
  },
  grafiki: [
    { plik: 'q-gubi', pytania: [31, 32, 33, 57, 88, 97], svg: ['przeplyw', { title: 'licznik++ w dwóch wątkach naraz',
      alt: 'A i B czytają 5, oba dodają 1 i zapisują 6. Jedno dodawanie przepada.',
      steps: [{ code: 'A czyta', lines: ['5'], tone: 'net' }, { code: 'B czyta', lines: ['5'], tone: 'host' }, { code: 'A zapisuje', lines: ['6'], tone: 'net' }, { code: 'B zapisuje', lines: ['6'], tone: 'host' }, { code: 'wynik 6', lines: ['powinno', 'być 7'], tone: 'no' }],
      note: 'incrementAndGet() nie da się przerwać w połowie.' }] },
    { plik: 'q-metody', pytania: [11, 12, 13, 14, 15, 63, 89], svg: ['warstwy', { title: 'BlockingQueue: gdy nie da się od razu',
      alt: 'put i take czekają, offer i poll wracają od razu z false lub null, wersje z czasem czekają do limitu, add i remove rzucają wyjątek.',
      rows: [{ name: 'put, take', desc: 'śpij, aż się uda', tag: 'czeka', tone: 'vio' }, { name: 'offer, poll', desc: 'false albo null od razu', tag: 'nie czeka', tone: 'ok' }, { name: 'offer, poll z czasem', desc: 'false albo null po limicie', tag: 'czeka do limitu', tone: 'net' }, { name: 'add, remove', desc: 'uznaje to za błąd', tag: 'wyjątek', tone: 'no' }], note: 'Dodawanie nie udaje się w pełnej kolejce, zabieranie w pustej.' }] },
    { plik: 'q-kopia', pytania: [7, 8, 10, 42, 74, 94], svg: ['przeplyw', { title: 'CopyOnWriteArrayList: add w trakcie pętli',
      alt: 'Pętla idzie po starej tablicy A B C. add tworzy nową tablicę A B C D. Pętla kończy na C, a następna zobaczy D.',
      steps: [{ code: 'A B C', lines: ['pętla rusza'], tone: 'net' }, { code: 'add(D)', lines: ['nowa tablica', 'A B C D'], tone: 'host' }, { code: 'A B C', lines: ['pętla kończy', 'po starej'], tone: 'net' }, { code: 'A B C D', lines: ['zobaczy', 'następna pętla'], tone: 'ok' }],
      note: 'Każda zmiana kopiuje wszystko, dlatego nie rób ich często.' }] },
    { plik: 'q-w-srodku', pytania: [27, 66, 68, 80, 91], svg: ['warstwy', { title: 'Co chroni ConcurrentHashMap?',
      alt: 'put, get i merge są chronione. add na liście z mapy i setter na obiekcie z mapy nie są.',
      rows: [{ name: 'm.put(k, v)', desc: 'zmiana samej mapy', tag: 'chronione', tone: 'ok' }, { name: 'm.merge(...)', desc: 'odczyt i zapis w jednym kroku', tag: 'chronione', tone: 'ok' }, { name: 'm.get(k).add(x)', desc: 'zmiana zwykłej listy z mapy', tag: 'niechronione', tone: 'no' }, { name: 'm.get(k).setX(1)', desc: 'zmiana obiektu z mapy', tag: 'niechronione', tone: 'no' }], note: 'Po get() pracujesz już poza mapą.' }] },
    { plik: 'q-wybor', pytania: [2, 6, 9, 25, 61, 69, 75, 99, 100], svg: ['warstwy', { title: 'Wiele wątków: co wybrać?',
      alt: 'Licznik to ConcurrentHashMap, rzadko zmieniana lista to CopyOnWriteArrayList, zadania to BlockingQueue, dane niezmienne to List.of.',
      rows: [{ name: 'licznik, spis', desc: 'ConcurrentHashMap', tag: 'mapa', tone: 'ok' }, { name: 'lista odbiorców', desc: 'CopyOnWriteArrayList', tag: 'rzadkie zmiany', tone: 'net' }, { name: 'zadania', desc: 'BlockingQueue', tag: 'czekanie', tone: 'vio' }, { name: 'ustawienia ze startu', desc: 'List.of() lub Map.of()', tag: 'bez zmian', tone: 'brak' }], note: 'Dla jednego wątku zostaw ArrayList i HashMap.' }] },
    { plik: 'q-koniec', pytania: [37, 38, 54, 96], svg: ['warstwy', { title: 'Trzech konsumentów, ile znaków końca?',
      alt: 'Przy jednym znaku kończy jeden konsument, a dwóch czeka. Przy trzech kończą wszyscy.',
      rows: [{ name: '1 znak końca', desc: 'zabiera go pierwszy konsument', tag: 'dwóch czeka', tone: 'no' }, { name: '3 znaki końca', desc: 'po jednym dla każdego', tag: 'kończą wszyscy', tone: 'ok' }], note: 'Wyślij je dopiero, gdy producenci skończą.' }] },
    { plik: 'q-zakleszczenie', pytania: [46], svg: ['warstwy', { title: 'Dwie blokady, dwa wątki',
      alt: 'Gdy pierwszy bierze A, a drugi B, oba czekają bez końca. Gdy oba biorą najpierw A, drugi czeka chwilę.',
      rows: [{ name: 'wątek 1', desc: 'ma A, czeka na B', tag: 'stoi', tone: 'no' }, { name: 'wątek 2', desc: 'ma B, czeka na A', tag: 'stoi', tone: 'no' }, { name: 'zawsze najpierw A', desc: 'drugi czeka, aż pierwszy skończy', tag: 'działa', tone: 'ok' }], note: 'Taki zastój nazywa się zakleszczeniem (deadlock).' }] },
    { plik: 'q-petla', pytania: [24, 72, 73, 76, 77], svg: ['warstwy', { title: 'Zmiana kolekcji w trakcie pętli',
      alt: 'ArrayList i synchronizedList bez blokady rzucają wyjątek. CopyOnWriteArrayList pokazuje stan ze startu, ConcurrentHashMap może pokazać nowe wpisy.',
      rows: [{ name: 'ArrayList', desc: 'uznaje to za pomyłkę', tag: 'wyjątek', tone: 'no' }, { name: 'synchronizedList', desc: 'bez bloku synchronized', tag: 'wyjątek', tone: 'no' }, { name: 'CopyOnWrite...', desc: 'widać stan z początku pętli', tag: 'działa', tone: 'ok' }, { name: 'ConcurrentHashMap', desc: 'nowe wpisy widać albo nie', tag: 'działa', tone: 'ok' }], note: 'Wyjątek to ConcurrentModificationException.' }] },
  ],
};
