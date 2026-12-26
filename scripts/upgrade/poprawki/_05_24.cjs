// 05/24 Kolekcje wspolbiezne i BlockingQueue
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AT = C + 'atomic.', MAP = 'util.Map', CHM = C + 'ConcurrentHashMap', BQ = C + 'BlockingQueue', ABQ = C + 'ArrayBlockingQueue', LBQ = C + 'LinkedBlockingQueue', AI = AT + 'AtomicInteger', AL = 'util.ArrayList', LI = 'util.List', TU = C + 'TimeUnit', LA = AT + 'LongAdder';
const START = `interface Task {
    void run() throws Exception;
}

static Thread start(Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (Exception e) {
            System.out.println("błąd wątku: " + e);
        }
    });
    thread.start();
    return thread;
}

`;
const RUN = `interface Job {
    void run(int number) throws Exception;
}

// uruchamia wątki o numerach od 0 i czeka na wszystkie
static void runThreads(int count, Job job) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> {
            try {
                job.run(number);
            } catch (Exception e) {
                System.out.println("błąd wątku: " + e);
            }
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zwykłe `HashMap` i `ArrayList` psują się, gdy zmienia je kilka wątków. Java ma gotowe wersje, które to wytrzymują, oraz kolejki, przez które wątki bezpiecznie przekazują sobie pracę.' },
    { naglowek: 'Dlaczego zwykła kolekcja pęka przy wielu wątkach', nowyNaglowek: 'Co się psuje?', tekst: 'Dodanie elementu to kilka kroków: znajdź miejsce, wpisz, zwiększ licznik. Gdy dwa wątki zrobią to naraz, element ginie, licznik się nie zgadza albo leci dziwny wyjątek. Najgorsze jest to, że zwykle **nic nie widać**, tylko dane są złe.' },
    { naglowek: 'ConcurrentHashMap jak biuro z wieloma niezależnymi szafkami', nowyNaglowek: 'Jeden klucz do biura czy klucz do szuflady?', tekst: 'Biuro z jednym kluczem wpuszcza jedną osobę naraz. Tak działa `Collections.synchronizedMap()`. W `ConcurrentHashMap` każda szuflada ma własny zamek, więc osoby przy różnych szufladach sobie nie przeszkadzają. Czytać można bez żadnego klucza.' },
    { naglowek: 'ConcurrentModificationException w praktyce', nowyNaglowek: 'Zmiana listy w czasie pętli', tekst: 'Ten wyjątek dostaniesz nawet w jednym wątku:', kod: `List<String> names = new ArrayList<>(List.of("Ala", "Olek"));
for (String name : names) {
    names.add("Ewa"); // ConcurrentModificationException
}

names.removeIf(name -> name.startsWith("O")); // tak wolno` },
    { naglowek: 'Bezpieczne współbieżne zliczanie z ConcurrentHashMap', nowyNaglowek: 'Praktyka: liczenie', tekst: 'Metoda `merge()` robi wszystko jednym krokiem: brak klucza oznacza 1, a gdy jest, dodaje 1:', kod: `Map<String, Integer> visits = new ConcurrentHashMap<>();

visits.merge("/cennik", 1, Integer::sum);`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Którą kolekcję wybrać?',
      alt: 'Mapa: ConcurrentHashMap. Lista czytana często, zmieniana rzadko: CopyOnWriteArrayList. Przekazywanie pracy: BlockingQueue.',
      rows: [{ name: 'ConcurrentHashMap', desc: 'klucz i wartość, wiele wątków czyta i pisze', tag: 'mapa', tone: 'net' }, { name: 'CopyOnWriteArrayList', desc: 'czytana ciągle, zmieniana rzadko', tag: 'lista', tone: 'vio' }, { name: 'ArrayBlockingQueue', desc: 'jeden wątek wkłada, drugi wyjmuje', tag: 'kolejka', tone: 'ok' }], note: 'Żadna nie chroni obiektów, które do niej włożysz.' }] } },
    { naglowek: 'Producent-konsument z BlockingQueue i poison pill', nowyNaglowek: 'Praktyka: kolejka między wątkami', tekst: '`put()` czeka, gdy kolejka jest pełna, a `take()`, gdy jest pusta. Na koniec wkładasz umówiony znak końca:', kod: `BlockingQueue<String> queue = new ArrayBlockingQueue<>(100);

// wątek, który dodaje
queue.put("zamówienie 1");
queue.put(END);

// wątek, który pracuje
String order;
while ((order = queue.take()) != END) {
    process(order);
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Kolejka sama usypia i budzi wątki',
      alt: 'Producent woła put, kolejka na 3 miejsca, konsument woła take.',
      steps: [{ code: 'producent', lines: ['tworzy', 'zadania'], tone: 'net' }, { code: 'put()', lines: ['pełno?', 'poczekaj'], tone: 'host' }, { code: 'kolejka', lines: ['ma limit', 'miejsc'], tone: 'vio' }, { code: 'take()', lines: ['pusto?', 'poczekaj'], tone: 'host' }, { code: 'konsument', lines: ['wykonuje', 'zadania'], tone: 'ok' }],
      note: 'Limit miejsc zwalnia producenta, gdy konsument nie nadąża.' }] } },
    { naglowek: 'Jak wybrać właściwą kolekcję współbieżną', nowyNaglowek: 'Cztery sposoby wkładania i wyjmowania', tekst: 'Różnią się tym, co zrobią, gdy nie ma miejsca albo elementu:', kod: `             wyjątek    od razu       czeka    z limitem
włóż         add(x)     offer(x)      put(x)   offer(x, 1, SECONDS)
wyjmij       remove()   poll()        take()   poll(1, SECONDS)

offer() zwraca false, poll() zwraca null` },
    { naglowek: 'ConcurrentHashMap — blokowanie segmentowe', nowyNaglowek: 'Jak działa ConcurrentHashMap', tekst: 'Mapa dzieli wpisy na wiele małych „szuflad”. Zapis zamyka **tylko swoją**, a odczyt nie zamyka żadnej. Dlatego zapisy do różnych kluczy zwykle idą naraz. Mapa nie przyjmuje `null` jako klucza ani wartości.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pamięć podręczna w serwerze: `ConcurrentHashMap`.\n- Liczniki wejść na strony.\n- Lista obserwatorów zdarzeń: `CopyOnWriteArrayList`.\n- Zadania dla puli wątków: `BlockingQueue` w środku `ThreadPoolExecutor`.\n- Pula połączeń z bazą.' },
    { naglowek: 'Pułapka: get()+put() na ConcurrentHashMap wciąż jest race condition', nowyNaglowek: 'Pułapki', tekst: '- `get()` i `put()` to dwa kroki: ktoś może wejść pomiędzy.\n- Lista **w środku** mapy nadal jest zwykłą listą.\n- `LinkedBlockingQueue` bez podanego rozmiaru może zapełnić pamięć.\n- Jeden znak końca przy trzech konsumentach zatrzyma tylko jednego.\n- `CopyOnWriteArrayList` kopiuje wszystko przy każdej zmianie.' },
    { naglowek: 'Fałszywe poczucie bezpieczeństwa: get() + put()', nowyNaglowek: 'Źle: dwa kroki', tekst: 'Dwa wątki mogą odczytać to samo 5 i oba wpisać 6. Jedno wejście przepada:', kod: `Integer count = visits.get(page);
visits.put(page, count == null ? 1 : count + 1);` },
    { naglowek: 'Naprawa: atomowa metoda merge()', nowyNaglowek: 'Dobrze: jeden krok', tekst: 'Wybierz metodę, która sprawdza i zmienia naraz:', kod: `visits.merge(page, 1, Integer::sum);        // policz
users.putIfAbsent(login, user);             // zajmij, jeśli wolne
cache.computeIfAbsent(id, key -> load(key)); // wczytaj raz` },
    { naglowek: 'Katalog metod: ConcurrentHashMap i BlockingQueue', nowyNaglowek: 'Metody, które warto znać', tekst: 'Każda z metod mapy działa jednym krokiem dla swojego klucza:', kod: `map.merge(k, 1, Integer::sum)     dodaj albo połącz
map.putIfAbsent(k, v)             null = udało się wstawić
map.computeIfAbsent(k, f)         policz tylko przy braku
map.computeIfPresent(k, f)        zmień tylko, gdy jest
map.compute(k, f)                 zmień zawsze
map.replace(k, stara, nowa)       zamień, jeśli się zgadza
ConcurrentHashMap.newKeySet()     bezpieczny zbiór

queue.drainTo(list, 100)          zabierz do 100 naraz
queue.remainingCapacity()         ile wolnych miejsc` },
    { naglowek: 'Kiedy używać kolekcji współbieżnych', nowyNaglowek: 'Co wybrać?', tekst: '- Nikt nie zmienia: `List.of()`, `Map.copyOf()`.\n- Mapa zmieniana przez wiele wątków: `ConcurrentHashMap`.\n- Mapa posortowana: `ConcurrentSkipListMap`.\n- Rzadkie zmiany i częste przeglądanie: `CopyOnWriteArrayList`.\n- Przekazywanie pracy: `ArrayBlockingQueue` z limitem.\n- Kilka kolekcji zmienianych razem: zwykłe i jedna wspólna blokada.' },
    { naglowek: 'Podsumowanie', tekst: 'Zwykłych kolekcji nie zmieniaj z wielu wątków. W `ConcurrentHashMap` używaj `merge()` i `computeIfAbsent()` zamiast `get()` i `put()`. `BlockingQueue` z limitem sama usypia i budzi wątki.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Usuń z listy [A, B, C, D] w pętli for-each najpierw B (wyjątek), a potem w nowej liście C (brak wyjątku, ale D nie zostało sprawdzone). Napraw to przez removeIf().', hint: 'Po usunięciu przedostatniego elementu pętla myśli, że to już koniec, i pomija ostatni.', solution: imp(AL, LI, 'util.ConcurrentModificationException') + `static void removeInLoop(String unwanted) {
    List<String> list = new ArrayList<>(List.of("A", "B", "C", "D"));
    StringBuilder visited = new StringBuilder();
    try {
        for (String item : list) {
            visited.append(item);
            if (item.equals(unwanted)) list.remove(item);
        }
        System.out.println("bez wyjątku, ale sprawdzono tylko " + visited);
    } catch (ConcurrentModificationException e) {
        System.out.println("wyjątek po " + visited);
    }
}

` + main(`removeInLoop("B"); // wyjątek po AB
removeInLoop("C"); // bez wyjątku, sprawdzono ABC
List<String> list = new ArrayList<>(List.of("A", "B", "C", "D"));
list.removeIf(item -> item.equals("B") || item.equals("C"));
System.out.println(list); // [A, D]`, '') },
    2: { prompt: 'Cztery wątki po 10 000 razy liczą wejścia na jedną stronę w ConcurrentHashMap: raz przez get() i put(), raz przez merge(). Porównaj wyniki.', hint: 'Mapa jest bezpieczna w obu przypadkach. Różnica to liczba kroków.', solution: imp(MAP, CHM) + RUN + main(`Map<String, Integer> visits = new ConcurrentHashMap<>();
visits.put("dwa kroki", 0);
runThreads(4, number -> {
    for (int i = 0; i < 10_000; i++) {
        visits.put("dwa kroki", visits.get("dwa kroki") + 1); // ktoś może wejść pomiędzy
        visits.merge("jeden krok", 1, Integer::sum);
    }
});
System.out.println("get i put zgubiły " + (40_000 - visits.get("dwa kroki"))); // zwykle tysiące
System.out.println("merge " + visits.get("jeden krok")); // 40000`) },
    3: { prompt: 'Jeden wątek wkłada liczby 1–5 do ArrayBlockingQueue na 5 miejsc, drugi je wyjmuje. Uruchom najpierw wyjmujący i pokaż, że czeka na pierwszą liczbę.', hint: 'Wkładający zaczyna po 100 ms. Zmierz, kiedy wróci pierwsze take().', solution: imp(BQ, ABQ) + START + MS + main(`BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);
long begin = System.nanoTime();
Thread consumer = start(() -> {
    int first = queue.take(); // pusto, więc wątek śpi
    System.out.println("pierwsza " + first + " po około " + millisSince(begin) + " ms"); // około 100
    int sum = first;
    for (int i = 0; i < 4; i++) sum += queue.take();
    System.out.println("suma " + sum); // 15
});
Thread.sleep(100);
Thread producer = start(() -> {
    for (int i = 1; i <= 5; i++) queue.put(i);
});
producer.join();
consumer.join();`) },
    4: { prompt: 'Kolejka na 2 miejsca, szybki producent (6 zadań) i konsument pracujący 40 ms. Wypisz, po ilu ms producent włożył każde zadanie. Które wkładał bez czekania?', hint: 'Dwa mieszczą się w kolejce, a trzecie, bo konsument od razu jedno zabrał.', solution: imp(BQ, ABQ) + START + MS + main(`BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);
Thread consumer = start(() -> {
    for (int i = 0; i < 6; i++) {
        queue.take();
        Thread.sleep(40); // praca
    }
});
Thread.sleep(20); // konsument już czeka
long begin = System.nanoTime();
for (int i = 1; i <= 6; i++) {
    queue.put(i);
    System.out.println("zadanie " + i + " włożone po " + millisSince(begin) + " ms"); // 1-3: 0, potem około 40, 80, 120
}
consumer.join();`) },
    5: { prompt: 'Prześlij 5 zamówień i znak końca. Zrób z niego jeden stały obiekt typu Order i porównuj przez ==. Czemu tekst "KONIEC" byłby gorszy?', hint: 'Zwykłe zamówienie nigdy nie będzie tym samym obiektem, nawet gdy ma takie same dane.', solution: imp(BQ, ABQ, AL, LI) + START + `record Order(int id, String customer) { }

static final Order END = new Order(0, "");

` + main(`BlockingQueue<Order> queue = new ArrayBlockingQueue<>(2);
List<Integer> done = new ArrayList<>(); // używa jej tylko konsument, main czyta po join()
Thread consumer = start(() -> {
    Order order;
    while ((order = queue.take()) != END) done.add(order.id());
    System.out.println("koniec pracy");
});
for (int i = 1; i <= 5; i++) queue.put(new Order(i, "klient" + i));
queue.put(new Order(0, "")); // takie same dane, ale to nie jest znak końca
queue.put(END);
consumer.join();
System.out.println(done); // [1, 2, 3, 4, 5, 0]
// Klient o nazwie "KONIEC" zatrzymałby program sprawdzający tekst.`) },
    6: { prompt: 'Cztery wątki wczytują wartości dla czterech różnych kluczy, każde po 50 ms, przez computeIfAbsent(). Zmierz czas dla synchronizedMap i ConcurrentHashMap.', hint: 'Pierwsza ma jedną blokadę na całość, więc wczytywania idą po kolei.', solution: imp(MAP, CHM, 'util.Collections', 'util.HashMap') + RUN + MS + `static String load(int id) {
    try {
        Thread.sleep(50);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return "produkt " + id;
}

static long time(Map<Integer, String> map) throws InterruptedException {
    long start = System.nanoTime();
    runThreads(4, number -> map.computeIfAbsent(number, id -> load(id)));
    return millisSince(start);
}

` + main(`System.out.println("synchronizedMap " + time(Collections.synchronizedMap(new HashMap<>())) + " ms"); // około 200
System.out.println("ConcurrentHashMap " + time(new ConcurrentHashMap<>()) + " ms"); // około 50
// Różne klucze czasem trafią do tej samej „szuflady” i wtedy też na siebie czekają.`) },
    7: { prompt: 'Pełna kolejka na 2 miejsca. Sprawdź po kolei, co zrobi add(), offer(), offer() z limitem 50 ms i put() (zwolnij miejsce po 80 ms). Wypisz wynik lub wyjątek i czas.', hint: 'Dla put() uruchom wątek, który po chwili wywoła take().', solution: imp(BQ, ABQ, TU, LI) + START + MS + main(`BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
queue.addAll(List.of("a", "b"));
try {
    queue.add("c");
} catch (IllegalStateException e) {
    System.out.println("add: " + e.getMessage()); // Queue full
}
System.out.println("offer: " + queue.offer("c")); // false
long begin = System.nanoTime();
System.out.println("offer z limitem: " + queue.offer("c", 50, TimeUnit.MILLISECONDS) + " po " + millisSince(begin) + " ms"); // false, około 50
Thread helper = start(() -> {
    Thread.sleep(80);
    queue.take();
});
begin = System.nanoTime();
queue.put("c");
System.out.println("put: włożone po " + millisSince(begin) + " ms"); // około 80
helper.join();
System.out.println(queue); // [b, c]`) },
    8: { prompt: 'Serwer przyjmuje żądania do kolejki na 3 miejsca. Zamiast czekać, przy braku miejsca ma odpowiedzieć „spróbuj później”. Wyślij 5 żądań, zabierz 2 i wyślij jeszcze 3.', hint: 'offer() zwraca false. Policz przyjęte i odrzucone.', solution: imp(BQ, ABQ) + `static class Server {
    private final BlockingQueue<Integer> waiting = new ArrayBlockingQueue<>(3);
    private int accepted, rejected;

    String handle(int id) {
        if (waiting.offer(id)) {
            accepted++;
            return id + " przyjęte";
        }
        rejected++;
        return id + " spróbuj później"; // szybka odmowa zamiast długiego czekania
    }
}

` + main(`Server server = new Server();
for (int i = 1; i <= 5; i++) System.out.println(server.handle(i)); // 1-3 przyjęte, 4 i 5 nie
server.waiting.poll();
server.waiting.poll();
for (int i = 6; i <= 8; i++) System.out.println(server.handle(i)); // 6 i 7 przyjęte, 8 nie
System.out.println("przyjęte " + server.accepted + ", odrzucone " + server.rejected); // 5, 3
System.out.println(server.waiting); // [3, 6, 7]`, '') },
    9: { prompt: 'Na pustej kolejce porównaj remove(), poll(), poll() z limitem 50 ms i peek(). Potem włóż element i sprawdź, że peek() go nie zabiera.', hint: 'Dlatego kolejka nie przyjmuje null: null z poll() znaczy „pusto”.', solution: imp(BQ, ABQ, TU, 'util.NoSuchElementException') + MS + main(`BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
try {
    queue.remove();
} catch (NoSuchElementException e) {
    System.out.println("remove: wyjątek");
}
System.out.println("poll: " + queue.poll()); // null
long begin = System.nanoTime();
System.out.println("poll z limitem: " + queue.poll(50, TimeUnit.MILLISECONDS) + " po " + millisSince(begin) + " ms"); // null, około 50
System.out.println("peek: " + queue.peek()); // null

queue.put("zadanie");
System.out.println(queue.peek() + ", zostało " + queue.size()); // zadanie, 1
System.out.println(queue.poll() + ", zostało " + queue.size()); // zadanie, 0`) },
    10: { prompt: 'Cztery wątki zapisują wejścia na strony (każdy tę samą listę 1000 adresów). Wypisz trzy najczęstsze malejąco i sprawdź sumę wszystkich.', hint: 'Sortuj kopię wpisów po zakończeniu wątków.', solution: imp(MAP, CHM, LI) + RUN + main(`Map<String, Integer> visits = new ConcurrentHashMap<>();
String[] pages = {"/", "/", "/", "/", "/cennik", "/cennik", "/cennik", "/kontakt", "/kontakt", "/blog"};
runThreads(4, number -> {
    for (int i = 0; i < 1000; i++) visits.merge(pages[i % pages.length], 1, Integer::sum);
});
List<Map.Entry<String, Integer>> top = visits.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
        .limit(3)
        .toList();
System.out.println(top); // [/=1600, /cennik=1200, /kontakt=800]
System.out.println("razem " + visits.values().stream().mapToInt(x -> x).sum()); // 4000`) },
    11: { prompt: 'Producent wkłada liczby 1–50, a dwóch konsumentów je sumuje. Zakończ obu znakiem końca. Pokaż też inny sposób: jeden znak, który konsument odkłada z powrotem.', hint: 'Odłożony znak znajdzie następny konsument. Kolejka musi mieć na niego miejsce.', solution: imp(BQ, ABQ, LA) + RUN + `static final int END = -1;

static long run(boolean putBack) throws InterruptedException {
    BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);
    LongAdder total = new LongAdder();
    runThreads(3, number -> {
        if (number == 0) { // producent
            for (int i = 1; i <= 50; i++) queue.put(i);
            for (int i = 0; i < (putBack ? 1 : 2); i++) queue.put(END);
            return;
        }
        int value;
        while ((value = queue.take()) != END) total.add(value);
        if (putBack) queue.put(END); // dla następnego konsumenta
    });
    return total.sum();
}

` + main(`System.out.println("znak dla każdego: " + run(false)); // 1275
System.out.println("jeden znak odkładany: " + run(true)); // 1275`) },
    12: { prompt: 'Zapamiętuj ostatnią wizytę każdego klienta. Zapisy mogą przyjść w złej kolejności, więc starsza data nie może nadpisać nowszej. Sprawdź na 8 wątkach.', hint: 'merge(klient, czas, Long::max).', solution: imp(MAP, CHM) + RUN + main(`Map<String, Long> last = new ConcurrentHashMap<>();
runThreads(8, number -> {
    for (int i = 0; i < 1000; i++) {
        long time = (i * 7919L + number) % 1000; // czasy 0-999 w pomieszanej kolejności
        last.merge("klient" + i % 5, time, Long::max);
    }
});
last.put("spóźniony", 500L);
last.merge("spóźniony", 300L, Long::max);
System.out.println("klientów " + last.size());            // 6
System.out.println("spóźniony " + last.get("spóźniony")); // 500, starszy zapis nic nie zmienił
System.out.println("najnowszy " + last.values().stream().mapToLong(x -> x).max().orElseThrow()); // 999`) },
    13: { prompt: 'Osiem wątków naraz prosi o ten sam produkt, a wczytanie trwa 50 ms. Policz wczytania dla „containsKey, potem put” i dla computeIfAbsent().', hint: 'Wystartuj wątki razem przez CountDownLatch.', solution: imp(MAP, CHM, AI, C + 'CountDownLatch') + RUN + `static final AtomicInteger LOADS = new AtomicInteger();

static String load(int id) {
    LOADS.incrementAndGet();
    try {
        Thread.sleep(50);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return "produkt " + id;
}

static int loads(boolean oneStep) throws InterruptedException {
    LOADS.set(0);
    Map<Integer, String> cache = new ConcurrentHashMap<>();
    CountDownLatch together = new CountDownLatch(8);
    runThreads(8, number -> {
        together.countDown();
        together.await();
        if (oneStep) cache.computeIfAbsent(7, id -> load(id));
        else if (!cache.containsKey(7)) cache.put(7, load(7));
    });
    return LOADS.get();
}

` + main(`System.out.println("dwa kroki: " + loads(false)); // zwykle 8
System.out.println("jeden krok: " + loads(true)); // 1, pozostałe wątki czekają`) },
    14: { prompt: 'Producent bez przerw wkłada 1000 zadań, a konsument robi jedno na milisekundę. Zmierz największą długość kolejki bez limitu i z limitem 10. Co by było przy milionach zadań?', hint: 'Rozmiar sprawdzaj po każdym put().', solution: imp(BQ, ABQ, LBQ) + START + `static int maxSize(BlockingQueue<Integer> queue) throws InterruptedException {
    int count = 1000, max = 0;
    Thread consumer = start(() -> {
        for (int i = 0; i < count; i++) {
            queue.take();
            if (i < 100) Thread.sleep(1); // wolny początek wystarczy, by zobaczyć różnicę
        }
    });
    for (int i = 0; i < count; i++) {
        queue.put(i);
        max = Math.max(max, queue.size());
    }
    consumer.join();
    return max;
}

` + main(`System.out.println("bez limitu " + maxSize(new LinkedBlockingQueue<>()));  // prawie 1000
System.out.println("limit 10: " + maxSize(new ArrayBlockingQueue<>(10))); // 10
// Bez limitu miliony zadań skończą się OutOfMemoryError.`) },
    15: { prompt: 'Trzech producentów po 10 zadań i jeden konsument. Znak końca wyślij dopiero, gdy skończą wszyscy producenci. Co się stanie, gdy każdy producent wyśle własny znak?', hint: 'Najpierw join() na producentach. Konsument kończy po pierwszym znaku.', solution: imp(BQ, ABQ, LBQ, AI) + START + RUN + `static final String END = new String("koniec"); // osobny obiekt, porównujemy przez ==

static int consumed(boolean endFromEach) throws InterruptedException {
    BlockingQueue<String> queue = endFromEach ? new LinkedBlockingQueue<>() : new ArrayBlockingQueue<>(5);
    AtomicInteger done = new AtomicInteger();
    Thread consumer = start(() -> {
        while (queue.take() != END) done.incrementAndGet();
    });
    runThreads(3, number -> {
        for (int i = 0; i < 10; i++) {
            queue.put(number + "-" + i);
            Thread.sleep(number * 2L); // producenci kończą w różnym czasie
        }
        if (endFromEach) queue.put(END);
    });
    if (!endFromEach) queue.put(END); // wszyscy producenci już skończyli
    consumer.join();
    return done.get();
}

` + main(`System.out.println("znak na końcu: " + consumed(false)); // 30
System.out.println("każdy swój: " + consumed(true)); // mniej niż 30, reszta została w kolejce`) },
    16: { prompt: 'Lista obserwatorów, z których jeden wypisuje się w czasie powiadamiania. Sprawdź to z ArrayList i z CopyOnWriteArrayList. Czy wypisany dostanie jeszcze bieżące powiadomienie?', hint: 'Pętla po CopyOnWriteArrayList idzie po liście z chwili rozpoczęcia.', solution: imp(AL, LI, C + 'CopyOnWriteArrayList', 'util.ConcurrentModificationException') + `static void test(List<Runnable> listeners) {
    StringBuilder calls = new StringBuilder();
    Runnable second = () -> calls.append("drugi ");
    listeners.add(() -> {
        calls.append("pierwszy ");
        listeners.remove(second); // zmiana w czasie pętli
    });
    listeners.add(second);
    listeners.add(() -> calls.append("trzeci "));
    try {
        for (Runnable listener : listeners) listener.run();
        System.out.println(calls + "| zostało " + listeners.size());
    } catch (ConcurrentModificationException e) {
        System.out.println(calls + "| wyjątek");
    }
}

` + main(`test(new ArrayList<>());            // pierwszy | wyjątek
test(new CopyOnWriteArrayList<>()); // pierwszy drugi trzeci | zostało 2
// Wypisany dostał jeszcze to jedno powiadomienie: musi być na to gotowy.`, '') },
    17: { prompt: 'Kolejka zgłoszeń: ważniejsze pierwsze, a przy tej samej wadze w kolejności przyjścia. Użyj PriorityBlockingQueue i numeru zgłoszenia.', hint: 'Comparator.comparingInt(Ticket::priority).thenComparingLong(Ticket::number). Sama kolejka nie pilnuje kolejności równych.', solution: imp(BQ, C + 'PriorityBlockingQueue', 'util.Comparator', AT + 'AtomicLong') + `record Ticket(int priority, long number, String text) { }

static class Helpdesk {
    private final AtomicLong numbers = new AtomicLong();
    private final BlockingQueue<Ticket> queue = new PriorityBlockingQueue<>(11,
            Comparator.comparingInt(Ticket::priority).thenComparingLong(Ticket::number));

    void add(int priority, String text) {
        queue.add(new Ticket(priority, numbers.incrementAndGet(), text)); // brak limitu, nigdy nie czeka
    }

    Ticket next() throws InterruptedException {
        return queue.take();
    }
}

` + main(`Helpdesk desk = new Helpdesk();
desk.add(3, "zmiana koloru");
desk.add(1, "serwer nie działa");
desk.add(3, "literówka");
desk.add(1, "brak płatności");
for (int i = 0; i < 4; i++) System.out.println(desk.next().text());
// serwer nie działa, brak płatności, zmiana koloru, literówka`) },
    18: { prompt: 'Konsument kończy pracę, gdy przez 100 ms nic nie przyszło. Pokaż, że przy producencie z przerwą 200 ms zgubi zadanie. Jaki sposób zakończenia jest pewny?', hint: 'poll(100, MILLISECONDS) zwraca null. Cisza to nie to samo co koniec.', solution: imp(BQ, LBQ, TU, AI) + START + main(`BlockingQueue<String> queue = new LinkedBlockingQueue<>();
AtomicInteger done = new AtomicInteger();
Thread consumer = start(() -> {
    while (queue.poll(100, TimeUnit.MILLISECONDS) != null) done.incrementAndGet();
    System.out.println("cisza, kończę");
});
queue.put("pierwsze");
queue.put("drugie");
Thread.sleep(200); // producent chwilę czekał, np. na sieć
queue.put("trzecie");
consumer.join();
System.out.println("wykonane " + done.get() + ", porzucone " + queue); // 2, [trzecie]
// Pewny jest tylko umówiony znak końca od producenta.`) },
    19: { prompt: 'Zdarzenia według kategorii: mapa z listami. Sześć wątków dodaje po 1000 zdarzeń do 3 kategorii. Porównaj zwykłą ArrayList w ConcurrentHashMap z ConcurrentLinkedQueue.', hint: 'Mapa chroni tylko siebie. Przy ArrayList część wpisów ginie albo leci wyjątek.', solution: imp(MAP, CHM, AL, 'util.Collection', C + 'ConcurrentLinkedQueue', 'util.function.Supplier') + RUN + `static int stored(Supplier<Collection<Integer>> newCollection) throws InterruptedException {
    Map<String, Collection<Integer>> events = new ConcurrentHashMap<>();
    runThreads(6, number -> {
        Collection<Integer> list = events.computeIfAbsent("kategoria" + number % 3, key -> newCollection.get());
        for (int i = 0; i < 1000; i++) {
            try {
                list.add(i);
            } catch (ArrayIndexOutOfBoundsException e) {
                // uszkodzona lista: to wpis, który przepadł
            }
        }
    });
    return events.values().stream().mapToInt(Collection::size).sum();
}

` + main(`System.out.println("ArrayList " + stored(() -> new ArrayList<>())); // zwykle mniej niż 6000
System.out.println("ConcurrentLinkedQueue " + stored(() -> new ConcurrentLinkedQueue<>())); // 6000`) },
    20: { prompt: 'Ośmiu klientów naraz rezerwuje to samo miejsce. Policz „udane” rezerwacje dla containsKey() i put() oraz dla putIfAbsent(). Kto jest w mapie na końcu?', hint: 'putIfAbsent() zwraca null temu, komu się udało.', solution: imp(MAP, CHM, AI, C + 'CountDownLatch') + RUN + `static void test(boolean oneStep) throws InterruptedException {
    Map<String, Integer> seats = new ConcurrentHashMap<>();
    AtomicInteger winners = new AtomicInteger();
    CountDownLatch together = new CountDownLatch(8);
    runThreads(8, client -> {
        together.countDown();
        together.await();
        boolean booked;
        if (oneStep) {
            booked = seats.putIfAbsent("12A", client) == null;
        } else {
            booked = !seats.containsKey("12A");
            Thread.sleep(5); // np. sprawdzenie płatności
            if (booked) seats.put("12A", client);
        }
        if (booked) winners.incrementAndGet();
    });
    System.out.println((oneStep ? "putIfAbsent" : "containsKey i put") + ": zadowolonych " + winners.get() + ", miejsc " + seats.size());
}

` + main(`test(false); // zadowolonych zwykle 8, a miejsce jedno
test(true);  // zadowolonych 1`) },
    21: { prompt: 'Trzech producentów po 20 liczb i trzech konsumentów na kolejce z 10 miejscami. Zakończ wszystko tak, by nic nie zginęło i nikt nie czekał bez końca. Sprawdź liczbę i sumę.', hint: 'Najpierw join() producentów, potem trzy znaki końca, na końcu join() konsumentów.', solution: imp(BQ, ABQ, LA) + START + RUN + `static final int END = Integer.MIN_VALUE;

` + main(`BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(10);
LongAdder count = new LongAdder(), sum = new LongAdder();
Thread[] consumers = new Thread[3];
for (int i = 0; i < consumers.length; i++) {
    consumers[i] = start(() -> {
        int value;
        while ((value = queue.take()) != END) {
            count.increment();
            sum.add(value);
        }
    });
}
runThreads(3, number -> { // producenci
    for (int i = 1; i <= 20; i++) queue.put(number * 20 + i); // razem 1-60
});
for (Thread consumer : consumers) queue.put(END); // po jednym dla każdego
for (Thread consumer : consumers) consumer.join();
System.out.println("liczb " + count.sum() + ", suma " + sum.sum()); // 60, 1830
System.out.println("w kolejce " + queue.size()); // 0`) },
    22: { prompt: 'Trzy etapy w osobnych wątkach: wczytanie tekstów, zamiana na liczbę, suma. Błędny tekst ma trafić do listy błędów i nie zatrzymać reszty. Znak końca idzie przez wszystkie etapy.', hint: 'Każdy etap po odebraniu znaku przekazuje go dalej i kończy.', solution: imp(BQ, ABQ, AL, LI, 'util.Optional') + START + main(`// pusty Optional to znak końca
BlockingQueue<Optional<String>> texts = new ArrayBlockingQueue<>(3);
BlockingQueue<Optional<Integer>> numbers = new ArrayBlockingQueue<>(3);
List<String> errors = new ArrayList<>(); // używa jej tylko drugi etap
int[] sum = {0};                         // a tej tylko trzeci

Thread reading = start(() -> {
    for (String text : List.of("10", "20", "abc", "30", "", "40")) texts.put(Optional.of(text));
    texts.put(Optional.empty());
});
Thread parsing = start(() -> {
    Optional<String> text;
    while ((text = texts.take()).isPresent()) {
        try {
            numbers.put(Optional.of(Integer.parseInt(text.get())));
        } catch (NumberFormatException e) {
            errors.add("\\"" + text.get() + "\\"");
        }
    }
    numbers.put(Optional.empty()); // przekaż koniec dalej
});
Thread adding = start(() -> {
    Optional<Integer> number;
    while ((number = numbers.take()).isPresent()) sum[0] += number.get();
});
reading.join();
parsing.join();
adding.join(); // po join() można bezpiecznie czytać
System.out.println("suma " + sum[0] + ", błędy " + errors); // 100, ["abc", ""]`) },
    23: { prompt: 'Pula 3 połączeń na kolejce. Metoda use(praca) bierze połączenie z limitem, oddaje je w finally, a przy braku rzuca wyjątek. Sprawdź 8 wątków i pracę z błędem.', hint: 'Po wszystkim w kolejce mają być znów 3 połączenia.', solution: imp(BQ, ABQ, TU, AI, 'util.function.Consumer') + RUN + `static class ConnectionPool {
    private final BlockingQueue<String> free = new ArrayBlockingQueue<>(3);

    ConnectionPool() {
        for (int i = 1; i <= 3; i++) free.add("połączenie" + i);
    }

    void use(Consumer<String> work) throws InterruptedException {
        String connection = free.poll(1, TimeUnit.SECONDS);
        if (connection == null) throw new IllegalStateException("brak wolnych połączeń");
        try {
            work.accept(connection);
        } finally {
            free.add(connection); // także po błędzie
        }
    }
}

static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`ConnectionPool pool = new ConnectionPool();
AtomicInteger active = new AtomicInteger(), max = new AtomicInteger(), done = new AtomicInteger();
runThreads(8, number -> {
    try {
        pool.use(connection -> {
            max.accumulateAndGet(active.incrementAndGet(), Math::max);
            sleep(20);
            active.decrementAndGet();
            if (number == 0) throw new IllegalArgumentException("złe zapytanie");
            done.incrementAndGet();
        });
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
});
System.out.println("udane " + done.get() + ", naraz " + max.get() + ", wolne " + pool.free.size()); // 7, 3, 3`) },
    24: { prompt: 'Dziesięć wątków zapisuje po 2000 logów na poziomach INFO, WARN, ERROR. Licz je w ConcurrentHashMap<Level, LongAdder>. Sprawdź sumę i wypisz w stałej kolejności poziomów.', hint: 'computeIfAbsent(level, key -> new LongAdder()).increment(). Do wypisania użyj EnumMap lub Level.values().', solution: imp(MAP, CHM, LA, C + 'ThreadLocalRandom') + RUN + `enum Level { INFO, WARN, ERROR }

` + main(`Map<Level, LongAdder> counts = new ConcurrentHashMap<>();
runThreads(10, number -> {
    for (int i = 0; i < 2000; i++) {
        int random = ThreadLocalRandom.current().nextInt(100);
        Level level = random < 80 ? Level.INFO : random < 95 ? Level.WARN : Level.ERROR;
        counts.computeIfAbsent(level, key -> new LongAdder()).increment();
    }
});
long total = 0;
for (Level level : Level.values()) {
    long count = counts.containsKey(level) ? counts.get(level).sum() : 0;
    total += count;
    System.out.println(level + " " + count); // około 16000, 3000, 1000
}
System.out.println("razem " + total); // 20000`) },
    25: { prompt: 'Opakuj kolejkę klasą, która mierzy: liczbę włożonych, największą długość i łączny czas czekania producentów. Porównaj wolnego i szybkiego konsumenta.', hint: 'Najpierw offer(): gdy się uda, producent nie czekał. Dopiero potem put() z pomiarem.', solution: imp(BQ, ABQ, LA, AI) + START + `static class MeasuredQueue<T> {
    private final BlockingQueue<T> queue;
    final LongAdder added = new LongAdder(), waitNanos = new LongAdder();
    final AtomicInteger maxSize = new AtomicInteger();

    MeasuredQueue(int capacity) {
        queue = new ArrayBlockingQueue<>(capacity);
    }

    void put(T item) throws InterruptedException {
        if (!queue.offer(item)) {
            long start = System.nanoTime();
            queue.put(item);
            waitNanos.add(System.nanoTime() - start);
        }
        added.increment();
        maxSize.accumulateAndGet(queue.size(), Math::max);
    }

    T take() throws InterruptedException {
        return queue.take();
    }
}

static void test(String name, long producerPause, long workMillis) throws InterruptedException {
    MeasuredQueue<Integer> queue = new MeasuredQueue<>(5);
    Thread consumer = start(() -> {
        for (int i = 0; i < 20; i++) {
            queue.take();
            Thread.sleep(workMillis);
        }
    });
    for (int i = 0; i < 20; i++) {
        queue.put(i);
        Thread.sleep(producerPause);
    }
    consumer.join();
    System.out.println(name + ": włożonych " + queue.added.sum() + ", najdłuższa " + queue.maxSize.get()
            + ", czekanie " + queue.waitNanos.sum() / 1_000_000 + " ms");
}

` + main(`test("wolny konsument", 0, 10); // 20, 5, około 140 ms
test("szybki konsument", 10, 0); // 20, najwyżej 1, 0 ms`) },
    26: { prompt: 'Zadania jednego klienta muszą iść po kolei, ale różni klienci mogą naraz. Zrób 3 wątki, każdy z własną kolejką, i wybieraj ją po kliencie. Sprawdź kolejność.', hint: 'Math.floorMod(klient.hashCode(), 3) zawsze da tę samą kolejkę. Zwykłe % może dać liczbę ujemną.', solution: imp(MAP, CHM, BQ, LBQ, AL, LI) + START + `record Job(String client, int number) { }

static final Job END = new Job("", 0);

` + main(`List<BlockingQueue<Job>> queues = new ArrayList<>();
List<Thread> workers = new ArrayList<>();
Map<String, List<Integer>> done = new ConcurrentHashMap<>();
for (int i = 0; i < 3; i++) {
    BlockingQueue<Job> queue = new LinkedBlockingQueue<>(100);
    queues.add(queue);
    workers.add(start(() -> {
        Job job;
        while ((job = queue.take()) != END) {
            Thread.sleep((long) (Math.random() * 3));
            // zwykła lista wystarczy: klienta obsługuje zawsze ten sam wątek
            done.computeIfAbsent(job.client(), key -> new ArrayList<>()).add(job.number());
        }
    }));
}
for (int number = 1; number <= 4; number++) {
    for (String client : List.of("Ala", "Olek", "Ewa", "Jan", "Iza")) {
        queues.get(Math.floorMod(client.hashCode(), queues.size())).put(new Job(client, number));
    }
}
for (BlockingQueue<Job> queue : queues) queue.put(END);
for (Thread worker : workers) worker.join();
System.out.println("po kolei: " + done.values().stream().allMatch(x -> x.equals(List.of(1, 2, 3, 4)))); // true
System.out.println("klientów " + done.size()); // 5`) },
    27: { prompt: 'SynchronousQueue nie ma żadnego miejsca: put() czeka na take(). Pokaż to pomiarem, wypisz size() i sprawdź offer(), gdy nikt nie czeka.', hint: 'Odbierający przychodzi po 100 ms. newCachedThreadPool() używa właśnie tej kolejki.', solution: imp(BQ, C + 'SynchronousQueue') + START + MS + main(`BlockingQueue<String> handover = new SynchronousQueue<>();
System.out.println("offer bez odbiorcy: " + handover.offer("paczka")); // false
System.out.println("miejsc " + handover.remainingCapacity() + ", rozmiar " + handover.size()); // 0, 0
Thread receiver = start(() -> {
    Thread.sleep(100);
    System.out.println("odebrano " + handover.take());
});
long begin = System.nanoTime();
handover.put("paczka"); // z ręki do ręki
System.out.println("oddane po około " + millisSince(begin) + " ms"); // około 100
receiver.join();`) },
    28: { prompt: 'DelayQueue oddaje element dopiero, gdy minie jego czas. Zrób przypomnienia z opóźnieniem 150, 50 i 100 ms, odbierz je i sprawdź kolejność. Co zwróci poll() na początku?', hint: 'Zapamiętaj chwilę końca z System.nanoTime(). getDelay() liczy resztę, a compareTo() porównuje chwile.', solution: imp(C + 'DelayQueue', C + 'Delayed', TU) + MS + `record Reminder(String text, long end) implements Delayed {
    static Reminder after(String text, long millis) {
        return new Reminder(text, System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(millis));
    }

    @Override
    public long getDelay(TimeUnit unit) {
        return unit.convert(end - System.nanoTime(), TimeUnit.NANOSECONDS);
    }

    @Override
    public int compareTo(Delayed other) {
        return Long.compare(end - ((Reminder) other).end, 0); // bezpieczne porównanie nanoTime
    }
}

` + main(`DelayQueue<Reminder> queue = new DelayQueue<>();
long begin = System.nanoTime();
queue.put(Reminder.after("spotkanie", 150));
queue.put(Reminder.after("kawa", 50));
queue.put(Reminder.after("telefon", 100));
System.out.println("od razu: " + queue.poll() + ", w środku " + queue.size()); // null, 3
for (int i = 0; i < 3; i++) {
    System.out.println(queue.take().text() + " po " + millisSince(begin) + " ms"); // kawa, telefon, spotkanie
}`) },
    29: { prompt: 'Przekaż 200 000 liczb z jednego wątku do drugiego przez ArrayBlockingQueue i LinkedBlockingQueue (po 1000 miejsc). Zmierz czas, a potem porównaj z wysyłaniem w paczkach po 100.', hint: 'Każdy pomiar powtórz i weź najlepszy. Paczka to zwykła tablica albo lista.', solution: imp(BQ, ABQ, LBQ) + START + MS + `static final int COUNT = 200_000;

static long single(BlockingQueue<Integer> queue) throws InterruptedException {
    long start = System.nanoTime();
    Thread consumer = start(() -> {
        for (int i = 0; i < COUNT; i++) queue.take();
    });
    for (int i = 0; i < COUNT; i++) queue.put(i);
    consumer.join();
    return millisSince(start);
}

static long inBatches(BlockingQueue<int[]> queue) throws InterruptedException {
    long start = System.nanoTime();
    long[] sum = {0};
    Thread consumer = start(() -> {
        for (int i = 0; i < COUNT / 100; i++) for (int number : queue.take()) sum[0] += number;
    });
    for (int from = 0; from < COUNT; from += 100) {
        int[] batch = new int[100]; // za każdym razem nowa: poprzednią czyta już konsument
        for (int i = 0; i < 100; i++) batch[i] = from + i;
        queue.put(batch);
    }
    consumer.join();
    if (sum[0] != (COUNT - 1L) * COUNT / 2) throw new IllegalStateException("zła suma");
    return millisSince(start);
}

` + main(`long array = Long.MAX_VALUE, linked = Long.MAX_VALUE, batches = Long.MAX_VALUE;
for (int i = 0; i < 5; i++) {
    array = Math.min(array, single(new ArrayBlockingQueue<>(1000)));
    linked = Math.min(linked, single(new LinkedBlockingQueue<>(1000)));
    batches = Math.min(batches, inBatches(new ArrayBlockingQueue<>(1000)));
}
System.out.println("tablica " + array + " ms, lista " + linked + " ms, paczki " + batches + " ms");
// Która kolejka wygra, zależy od komputera. Paczki są zwykle wielokrotnie szybsze.`) },
    30: { prompt: 'Obsłuż 30 zamówień: kolejka na 5 miejsc, 3 wątki, co piąte zamówienie ma błąd, a dwa numery przychodzą podwójnie. Powtórki pomiń, policz stany i zakończ znakami końca.', hint: 'Zbiór ConcurrentHashMap.newKeySet(): add() zwraca false dla powtórki.', solution: imp(MAP, CHM, BQ, ABQ, 'util.Set', AL, LI, 'util.TreeMap') + START + `record Order(int id) { }

static final Order END = new Order(-1);

static String process(Order order) throws InterruptedException {
    Thread.sleep(5);
    if (order.id() % 5 == 0) throw new IllegalArgumentException("zły adres");
    return "wysłane";
}

` + main(`BlockingQueue<Order> queue = new ArrayBlockingQueue<>(5);
Map<String, Integer> states = new ConcurrentHashMap<>();
Set<Integer> seen = ConcurrentHashMap.newKeySet();
List<Thread> workers = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    workers.add(start(() -> {
        Order order;
        while ((order = queue.take()) != END) {
            if (!seen.add(order.id())) { // sprawdza i dodaje jednym krokiem
                states.merge("powtórka", 1, Integer::sum);
                continue;
            }
            String state;
            try {
                state = process(order);
            } catch (IllegalArgumentException e) {
                state = "błąd: " + e.getMessage(); // wątek pracuje dalej
            }
            states.merge(state, 1, Integer::sum);
        }
    }));
}
for (int id = 1; id <= 30; id++) {
    queue.put(new Order(id)); // czeka, gdy wątki nie nadążają
    if (id == 7 || id == 12) queue.put(new Order(id));
}
for (Thread worker : workers) queue.put(END);
for (Thread worker : workers) worker.join();
System.out.println(new TreeMap<>(states)); // {błąd: zły adres=6, powtórka=2, wysłane=24}`) },
  },
  quiz: {
    1: Q('A', 'Dwa wątki naraz dodają do zwykłej ArrayList. Co może się stać?', ['Element zginie albo poleci wyjątek', 'Lista sama ustawi je w kolejce', 'Zawsze będzie wyjątek', 'Program z dwoma wątkami się nie skompiluje'], 'Oba wątki mogą wpisać w to samo miejsce. Zwykle nie ma żadnego komunikatu, tylko brakuje danych.'),
    2: Q('D', 'Skąd bierze się ConcurrentModificationException w jednym wątku?', ['Z dwóch pętli obok siebie', 'Z listy większej niż 1000', 'Z użycia słowa static', 'Ze zmiany listy w pętli po niej'], 'Pętla for-each pamięta stan listy z początku. Użyj removeIf() albo zbierz zmiany i zrób je po pętli.'),
    3: Q('A', 'Czemu ConcurrentHashMap jest szybsza niż mapa z jedną blokadą?', ['Zapis zamyka tylko małą część mapy', 'Trzyma dane na dysku', 'Każdy wątek ma w środku własną kopię', 'Nie sprawdza kluczy'], 'Wątki przy różnych kluczach zwykle na siebie nie czekają, a odczyt nie zamyka niczego.'),
    4: Q('C', 'Do czego służy BlockingQueue?', ['Do sortowania liczb', 'Do blokowania użytkowników', 'Do przekazywania pracy między wątkami', 'Do zapisu danych w pliku'], 'Sama usypia wątek, gdy nie ma miejsca lub elementu, i budzi go, gdy coś się zmieni.'),
    5: Q('B', 'Kolejka jest pełna. Co zrobi put()?', ['Rzuci wyjątek', 'Poczeka na miejsce', 'Zwróci false', 'Usunie najstarszy element'], 'Dzięki temu szybki producent sam zwalnia do tempa konsumenta.'),
    6: Q('B', 'Kolejka jest pusta. Co zrobi take()?', ['Zwróci null', 'Poczeka na element', 'Rzuci wyjątek', 'Zamknie kolejkę'], 'Czekający wątek nie zużywa procesora. null od razu zwraca poll().'),
    7: Q('B', 'Czym offer() różni się od put()?', ['Dodaje na początek kolejki', 'Przy braku miejsca od razu zwraca false', 'Działa tylko z jednym wątkiem', 'Powiększa pełną kolejkę'], 'Wybierz ją, gdy wolisz szybką odmowę niż czekanie. Sprawdź zwróconą wartość!'),
    8: Q('B', 'Po co wkładać do kolejki znak końca („poison pill”)?', ['Żeby ją opróżnić', 'Żeby konsument wiedział, kiedy skończyć', 'Żeby usunąć błędne zadania', 'Żeby zwiększyć limit'], 'Pusta kolejka nie znaczy, że to koniec: producent może mieć tylko przerwę.'),
    9: Q('B', 'Osiem wątków woła computeIfAbsent() dla tego samego nowego klucza. Ile razy ConcurrentHashMap policzy wartość?', ['8', '1', '0', 'Od 1 do 8'], 'Jeden wątek liczy, a pozostałe czekają i dostają ten sam wynik.'),
    10: Q('A', 'Czemu containsKey(), a potem put() to błąd nawet w ConcurrentHashMap?', ['Między krokami ktoś może wstawić klucz', 'put() nie działa po containsKey()', 'containsKey() jest za wolne', 'Mapa zamyka się po pierwszym kroku'], 'Każda metoda osobno jest bezpieczna, ale para już nie. Użyj putIfAbsent().'),
    11: Q('C', 'Która metoda jednym krokiem doda 1 do licznika w mapie?', ['get() i put()', 'containsKey()', 'merge(key, 1, Integer::sum)', 'replaceAll()'], 'Gdy klucza nie ma, wstawi 1. Gdy jest, połączy starą wartość z nową.'),
    12: Q('D', 'Co wypisze:', ['od 1 do 1000', '4', 'wyjątek', '1000'], 'merge() nie gubi zmian, a koniec bloku try czeka na wszystkie zadania.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>();\ntry (var pool = Executors.newFixedThreadPool(4)) {\n    for (int i = 0; i < 1000; i++) pool.execute(() -> map.merge("a", 1, Integer::sum));\n}\nSystem.out.println(map.get("a"));')),
    13: Q('A', 'Lista obserwatorów: zmiana raz na godzinę, przeglądanie tysiące razy na sekundę. Co wybrać?', ['CopyOnWriteArrayList', 'ArrayList bez ochrony', 'ArrayBlockingQueue', 'LinkedList z volatile'], 'Czytający nie czekają na nikogo. Koszt kopiowania płacisz tylko przy rzadkiej zmianie.'),
    14: Q('A', 'Co się dzieje przy dodaniu elementu do CopyOnWriteArrayList z 100 000 elementów?', ['Kopiuje się cała tablica', 'Kopiuje się tylko nowy element', 'Lista się sortuje', 'Czytający czekają na koniec'], 'Dlatego częste dodawanie do dużej listy jest bardzo wolne.'),
    15: Q('A', 'Ile miejsc ma new ArrayBlockingQueue<>(100)?', ['Zawsze 100', '100, a potem rośnie', 'Bez limitu', 'Zależy od pamięci'], 'Rozmiar podajesz raz. To dobra cecha: kolejka nie zapełni całej pamięci.'),
    16: Q('C', 'Jaki limit ma new LinkedBlockingQueue<>() bez podanej liczby?', ['16', '1000', 'Praktycznie żaden', 'Tyle, ile jest wątków'], 'Wolny konsument i szybki producent zapełnią wtedy pamięć. Podaj rozmiar w nawiasie.'),
    17: Q('A', 'Która para metod czeka bez limitu czasu?', ['put() i take()', 'offer() i poll()', 'add() i remove()', 'peek() i size()'], 'Obie można przerwać: rzucają InterruptedException.'),
    18: Q('B', 'Co zwraca poll() na pustej kolejce?', ['Wyjątek', 'null', '0', 'Pusty Optional'], 'Właśnie dlatego do BlockingQueue nie wolno włożyć null.'),
    19: Q('B', 'poll(2, SECONDS), a element przyszedł po sekundzie. Kiedy metoda wróci?', ['Po 2 sekundach', 'Po sekundzie, z elementem', 'Od razu, z null', 'Nigdy'], 'Limit to najdłuższe czekanie, a nie stały czas.'),
    20: Q('A', 'Co wypisze:', ['błąd', '[A, B, C]', '[A, B]', '[A, B, C, C]'], 'Dodanie w pętli for-each powoduje ConcurrentModificationException przy następnym elemencie.', M('', 'List<String> list = new ArrayList<>(List.of("A", "B"));\ntry {\n    for (String item : list) list.add("C");\n    System.out.println(list);\n} catch (ConcurrentModificationException e) {\n    System.out.println("błąd");\n}')),
    21: Q('C', 'Pętla idzie po CopyOnWriteArrayList, a inny wątek dodaje element. Co widzi pętla?', ['Nowy element od razu', 'Wyjątek', 'Listę z chwili swojego startu', 'Pustą listę do końca dodawania'], 'Nowy element zobaczy dopiero następna pętla.'),
    22: Q('B', 'Co oddaje take() z PriorityBlockingQueue?', ['Element dodany najdawniej', 'Element o najwyższej ważności według porównania', 'Element losowy', 'Ostatnio dodany element'], 'Domyślnie to najmniejszy. Przy równych kolejność nie jest gwarantowana, więc dodaj numer.'),
    23: Q('C', 'Pętla po ConcurrentHashMap, a inny wątek usuwa wpisy. Co się stanie?', ['ConcurrentModificationException', 'Pętla poczeka', 'Pętla pójdzie dalej, zmianę zobaczy albo nie', 'Usuwanie się nie uda'], 'Nie dostajesz więc zdjęcia mapy z jednej chwili. Do dokładnego raportu to za mało.'),
    24: Q('D', 'ConcurrentHashMap trzyma zwykłe ArrayList, a wiele wątków woła map.get(k).add(x). Co jest źle?', ['Nic, mapa chroni także listy', 'get() usuwa listę', 'Lista nie może być wartością', 'Lista w środku nadal nie jest chroniona'], 'Mapa pilnuje tylko tego, co pod którym kluczem leży. Włóż np. ConcurrentLinkedQueue.'),
    25: Q('A', 'Jak zrobić zbiór bezpieczny dla wielu wątków?', ['ConcurrentHashMap.newKeySet()', 'new HashSet<>() z volatile', 'Set.of()', 'new TreeSet<>()'], 'Jego add() zwraca false dla powtórki, więc sprawdza i dodaje jednym krokiem.'),
    26: Q('A', 'Trzech konsumentów, a producent wysłał jeden znak końca. Skutek?', ['Dwóch będzie czekać bez końca', 'Wszyscy skończą', 'Znak sam podzieli się na trzech', 'Producent dostanie wyjątek'], 'Każdy znak zabiera jeden konsument. Wyślij trzy albo niech każdy odkłada go z powrotem.'),
    27: Q('D', 'Co wypisze:', ['wyjątek', '3', '1', '0'], 'W ConcurrentHashMap wolno usuwać wpisy w trakcie pętli po niej.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>(Map.of("a", 1, "b", 2, "c", 3));\nfor (String key : map.keySet()) map.remove(key);\nSystem.out.println(map.size());')),
    28: Q('C', 'Trzech producentów i jeden konsument. Kiedy wysłać znak końca?', ['Gdy skończy pierwszy producent', 'Na samym początku', 'Gdy skończą wszyscy producenci', 'Gdy kolejka będzie pusta'], 'Wcześniejszy znak zatrzyma konsumenta, a reszta zadań zostanie w kolejce.'),
    29: Q('D', 'Jaki znak końca jest najbezpieczniejszy dla kolejki zamówień?', ['Tekst "KONIEC" w nazwisku', 'null', 'Zamówienie z kwotą 0', 'Jeden stały obiekt porównywany przez =='], 'Dane klienta mogą przypadkiem pasować do umówionej wartości. Ten sam obiekt nie trafi się nigdy.'),
    30: Q('B', 'Kolejka na zadania rośnie bez limitu, bo konsument jest wolny. Co zobaczysz na końcu?', ['Szybszego konsumenta', 'OutOfMemoryError', 'Pustą kolejkę', 'RejectedExecutionException'], 'Limit miejsc zamienia ten błąd na zwykłe czekanie producenta.'),
    31: Q('A', 'Serwer dostaje więcej żądań, niż obsłuży. Czemu szybka odmowa bywa lepsza niż długa kolejka?', ['Klient nie czeka na odpowiedź, która i tak się spóźni', 'Odmowa zużywa więcej pamięci', 'Kolejki nie działają w sieci', 'Odmowa przyspiesza bazę'], 'Po minucie czekania klient dawno zamknął stronę, a serwer nadal pracuje na jego żądanie.'),
    32: Q('A', 'Która mapa jest posortowana i bezpieczna dla wątków?', ['ConcurrentSkipListMap', 'TreeMap', 'LinkedHashMap', 'ConcurrentHashMap'], 'To odpowiednik TreeMap. Ma też metody typu firstKey() i headMap().'),
    33: Q('B', 'Co wypisze:', ['true true true', 'true true false', 'true false false', 'wyjątek'], 'Kolejka ma dwa miejsca, więc trzecie offer() się nie udaje.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);\nSystem.out.println(queue.offer(1) + " " + queue.offer(2) + " " + queue.offer(3));')),
    34: Q('C', 'Kod woła queue.offer(order) i nie sprawdza wyniku. Co grozi?', ['Zakleszczenie', 'Podwójne zamówienie', 'Zamówienie po cichu przepadnie', 'Wyjątek przy każdej pełnej kolejce'], 'false łatwo przeoczyć. Gdy zadanie jest ważne, użyj put() albo obsłuż odmowę.'),
    35: Q('B', 'Collections.synchronizedMap(): co trzeba zrobić przy pętli po niej?', ['Nic', 'Objąć pętlę synchronized (map)', 'Zamienić ją na listę', 'Dodać volatile'], 'Chronione są tylko pojedyncze metody. Pętla to wiele wywołań.'),
    36: Q('D', 'Mapa jest tworzona raz przy starcie i nikt jej nie zmienia. Co wystarczy?', ['CopyOnWriteArrayList', 'synchronizedMap()', 'ConcurrentHashMap i merge()', 'Map.copyOf() w polu final'], 'Danych, których nikt nie zmienia, nie trzeba chronić.'),
    37: Q('C', 'computeIfAbsent(id, key -> loadFromDatabase(key)), a wczytanie trwa 5 s. Kto może przez to czekać?', ['Nikt', 'Cały program', 'Wątki przy tym kluczu i czasem przy sąsiednich', 'Tylko main'], 'Zamknięta jest „szuflada”, w której mogą leżeć też inne klucze. Bardzo wolne prace trzymaj w mapie jako Future.'),
    38: Q('B', 'W funkcji dla computeIfAbsent() zmieniasz tę samą mapę. Czy wolno?', ['Tak, zawsze', 'Nie, grozi wyjątkiem lub utknięciem', 'Tak, ale tylko dla innych kluczy', 'Tak, w synchronized'], 'Mapa jest w połowie zmiany. Funkcja ma tylko policzyć i zwrócić wartość.'),
    39: Q('C', 'Co znaczy null zwrócony przez putIfAbsent("12A", client)?', ['Miejsce było zajęte', 'Mapa jest pełna', 'Miejsce było wolne i jest Twoje', 'Klucz jest zły'], 'Gdy było zajęte, dostajesz tego, kto je ma. Łatwo to odczytać odwrotnie.'),
    40: Q('D', 'Co wypisze:', ['0', 'wyjątek', 'nic, będzie czekać', 'null'], 'poll() nie czeka i nie rzuca wyjątku, tylko oddaje null.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);\nSystem.out.println(queue.poll());')),
    41: Q('C', 'if (queue.size() > 0) { queue.take(); } przy dwóch konsumentach. Co jest nie tak?', ['size() rzuca wyjątek', 'take() usuwa dwa elementy', 'Drugi może zabrać element po sprawdzeniu', 'Nic'], 'Wtedy take() będzie czekać. Zamiast pary kroków użyj poll().'),
    42: Q('D', 'Konsument kończy, gdy przez sekundę nic nie przyszło. Czemu to ryzykowne?', ['Sekunda to za dużo', 'poll() gubi elementy', 'Kolejka się wtedy zamyka', 'Producent mógł mieć tylko przerwę'], 'Zadania włożone później zostaną na zawsze. Koniec powinien ogłosić producent.'),
    43: Q('A', 'Jak zabrać z kolejki do 100 elementów naraz?', ['queue.drainTo(list, 100)', 'queue.take(100)', 'queue.poll(100)', 'queue.subList(0, 100)'], 'Bierze tyle, ile jest, i nie czeka. Dobre do zapisu paczkami do bazy.'),
    44: Q('A', 'Pętla woła drainTo() bez przerwy, a kolejka jest pusta. Jak to naprawić?', ['Pierwszy element brać przez take(), resztę przez drainTo()', 'Dodać drugą kolejkę', 'Wołać drainTo() dwa razy', 'Zmniejszyć limit kolejki'], 'take() uśpi wątek do czasu, aż coś się pojawi. Samo drainTo() kręciłoby się na darmo.'),
    45: Q('D', 'Która kolejka nie ma ani jednego miejsca i przekazuje z ręki do ręki?', ['PriorityBlockingQueue', 'ArrayBlockingQueue', 'DelayQueue', 'SynchronousQueue'], 'put() czeka, aż ktoś zawoła take(). Używa jej newCachedThreadPool().'),
    46: Q('D', 'Co wypisze:', ['ABCC4', 'wyjątek', 'ABC3', 'AB4'], 'Pętla widzi listę z początku, czyli A i B, a w tym czasie dochodzą dwa C.', M('', 'List<String> list = new CopyOnWriteArrayList<>(List.of("A", "B"));\nfor (String item : list) {\n    System.out.print(item);\n    list.add("C");\n}\nSystem.out.println(list.size());')),
    47: Q('D', 'Która kolejka oddaje element dopiero, gdy minie jego czas?', ['LinkedBlockingQueue', 'SynchronousQueue', 'ArrayBlockingQueue', 'DelayQueue'], 'Pasuje do przypomnień i wygasania. Element musi implementować Delayed.'),
    48: Q('B', 'Czy ConcurrentHashMap przyjmie wartość null?', ['Tak, jak HashMap', 'Nie, rzuci NullPointerException', 'Tak, ale raz', 'Nie, wstawi pusty tekst'], 'Dzięki temu null z get() zawsze znaczy „nie ma takiego klucza”.'),
    49: Q('C', 'Trzeba przenieść pieniądze między dwoma kluczami mapy. Czy dwa merge() wystarczą?', ['Tak, oba są bezpieczne', 'Tak, jeśli są w jednej linii', 'Nie, ktoś zobaczy stan w połowie', 'Nie, merge() nie odejmuje'], 'Zasada obejmująca dwa klucze wymaga wspólnej blokady.'),
    50: Q('A', 'Zwykła mapa pod synchronized czy ConcurrentHashMap, gdy zmieniasz razem trzy kolekcje?', ['Zwykłe kolekcje i jedna blokada na całość', 'Trzy ConcurrentHashMap bez blokady', 'Trzy blokady w dowolnej kolejności', 'CopyOnWriteArrayList zamiast map'], 'Bezpieczne kolekcje osobno nie dadzą spójnej całości.'),
    51: Q('D', 'Ile wynosi size() w ConcurrentHashMap, gdy inni właśnie piszą?', ['Zawsze dokładną liczbę', 'Zawsze 0', 'Rzuca wyjątek', 'Liczbę, która zaraz może być nieaktualna'], 'Dobra do wykresu, zła do decyzji typu „jeśli jest miejsce, dodaj”.'),
    52: Q('B', 'Co wypisze:', ['1 2', 'null 1', 'null 2', '1 1'], 'Pierwsze wywołanie wstawia i oddaje null, a drugie niczego nie zmienia i oddaje wartość z mapy.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>();\nSystem.out.println(map.putIfAbsent("a", 1) + " " + map.putIfAbsent("a", 2));')),
    53: Q('A', 'Pamięć podręczna w ConcurrentHashMap bez usuwania. Problem po miesiącu?', ['Zajmie coraz więcej pamięci', 'Zacznie gubić klucze', 'Zwolni do jednego wątku', 'Sama usunie najstarsze wpisy'], 'Potrzebny jest limit lub czas ważności. Gotowe rozwiązanie to np. biblioteka Caffeine.'),
    54: Q('C', 'Klucz mapy to obiekt z polem, które się zmienia po wstawieniu. Co grozi?', ['Mapa go skopiuje', 'Nic, klucz to klucz', 'Nie znajdziesz wpisu', 'Mapa sama się posortuje'], 'Zmiana pola zmienia hashCode(), więc szukasz w innym miejscu. Użyj String lub rekordu.'),
    55: Q('C', 'Zadania jednego klienta muszą iść po kolei, a konsumentów jest trzech. Jak to zrobić?', ['Jedna kolejka dla wszystkich', 'sleep() między zadaniami', 'Kolejka na konsumenta, wybierana po kliencie', 'PriorityBlockingQueue po nazwisku'], 'Ten sam klient trafia zawsze do tego samego wątku. Tak działają też partycje w Kafce.'),
    56: Q('C', 'client.hashCode() % 3 jako numer kolejki. Gdzie jest pułapka?', ['Zawsze wyjdzie 0', 'Wynik się zmienia', 'Wynik może być ujemny', 'hashCode() nie działa dla String'], 'Indeks -1 to wyjątek. Math.floorMod() daje zawsze 0, 1 lub 2.'),
    57: Q('B', 'Jaki rozmiar kolejki wybrać na start?', ['Największy możliwy', 'Taki, by czekanie w niej nadal miało sens', 'Zawsze 1', 'Liczbę rdzeni'], 'Przy 100 zadaniach na sekundę kolejka na 1000 oznacza do 10 s czekania.'),
    58: Q('D', 'Kolejka jest prawie zawsze pełna. Co to mówi?', ['Kolejka jest za mała', 'Producent jest zepsuty', 'Wszystko działa najlepiej', 'Konsumenci nie nadążają'], 'Większa kolejka tylko odsunie kłopot. Przyspiesz lub dodaj konsumentów.'),
    59: Q('A', 'Co wypisze:', ['123', '312', '321', 'różnie'], 'take() oddaje zawsze najmniejszy element, bez względu na kolejność dodania.', M('', 'BlockingQueue<Integer> queue = new PriorityBlockingQueue<>(List.of(3, 1, 2));\nfor (int i = 0; i < 3; i++) System.out.print(queue.take());')),
    60: Q('D', 'Czy put() do PriorityBlockingQueue kiedyś czeka?', ['Tak, na wolne miejsce', 'Tak, na ważniejszy element', 'Tak, na konsumenta', 'Nie, bo nie ma limitu'], 'Liczba w konstruktorze to tylko rozmiar początkowy. Uważaj więc na pamięć.'),
    61: Q('C', 'Konsument rzucił wyjątek przy trzecim zadaniu i jego wątek się skończył. Skutek dla kolejki na 5 miejsc?', ['Kolejka się opróżni', 'Zadanie wróci na początek', 'Zapełni się, a producent stanie', 'Kolejka utworzy nowego konsumenta'], 'Łap błąd pojedynczego zadania w pętli, żeby wątek pracował dalej.'),
    62: Q('C', 'take() rzuciło InterruptedException. Co zwykle zrobić w konsumencie?', ['Wywołać take() ponownie', 'Pominąć i pracować dalej', 'Zakończyć pętlę', 'Zamknąć JVM'], 'Ktoś prosi o koniec. Gdy nie możesz rzucić wyjątku dalej, odtwórz flagę.'),
    63: Q('B', 'Pula połączeń na kolejce: czemu oddawać połączenie w finally?', ['Bo kolejka tego wymaga', 'Bo błąd zapytania nie może go zgubić', 'Żeby szybciej się łączyć', 'Żeby take() nie czekało nigdy'], 'Po kilku zgubionych połączeniach wszyscy czekaliby bez końca.'),
    64: Q('D', 'Która metoda usunie wpis tylko wtedy, gdy ma spodziewaną wartość?', ['clear()', 'remove(key)', 'compute(key, f)', 'remove(key, value)'], 'Chroni przed usunięciem czegoś, co ktoś właśnie podmienił.'),
    65: Q('C', 'ConcurrentHashMap<String, LongAdder> zamiast <String, Integer>. Kiedy warto?', ['Gdy kluczy jest milion', 'Gdy wartości są ujemne', 'Gdy wiele wątków ciągle podbija te same klucze', 'Gdy liczysz raz na dobę'], 'LongAdder rozkłada dodawanie na kilka liczników, więc wątki mniej na siebie czekają.'),
    66: Q('B', 'Co wypisze:', ['0', '15', '14', 'nic, będzie czekać'], 'Konsument sumuje 1–5 i kończy na znaku -1, którego nie dodaje.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);\nThread.startVirtualThread(() -> {\n    try {\n        for (int i = 1; i <= 5; i++) queue.put(i);\n        queue.put(-1);\n    } catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n    }\n});\nint sum = 0, value;\nwhile ((value = queue.take()) != -1) sum += value;\nSystem.out.println(sum);')),
    67: Q('C', 'Czemu znak końca nie powinien być liczbą -1 w kolejce z temperaturami?', ['-1 nie mieści się w int', 'Kolejka odrzuci ujemne', '-1 może być prawdziwym pomiarem', 'Konsument nie porówna liczb'], 'Weź wartość spoza zakresu danych, osobny obiekt albo Optional.empty().'),
    68: Q('B', 'Pobierasz listę zamówień getterem return orders;, a orders to CopyOnWriteArrayList. Co może zrobić odbiorca?', ['Tylko czytać', 'Także dodawać i usuwać', 'Nic, lista jest prywatna', 'Zmienić ją w ArrayList'], 'Bezpieczna dla wątków nie znaczy tylko do odczytu. Oddaj List.copyOf(orders).'),
    69: Q('D', 'Czy ArrayBlockingQueue może oddać elementy w innej kolejności, niż weszły?', ['Tak, zawsze losowo', 'Tak, gdy jest pełna', 'Tak, od najmniejszych', 'Nie, pierwszy wchodzi i pierwszy wychodzi'], 'Kilku konsumentów może jednak skończyć pracę nad nimi w innej kolejności.'),
    70: Q('B', 'Wątek główny ma poczekać, aż konsumenci opróżnią kolejkę. Co jest pewne?', ['while (!queue.isEmpty()) { }', 'Znaki końca i join() na konsumentach', 'sleep(1000)', 'queue.clear()'], 'Pusta kolejka nie znaczy, że ostatnie zadanie jest skończone. Ktoś może je właśnie robić.'),
    71: Q('A', 'Które zadanie pasuje do ConcurrentLinkedQueue, a nie do BlockingQueue?', ['Zbieranie wyników, które main odczyta na końcu', 'Konsument czekający na zadania', 'Ograniczenie szybkiego producenta', 'Pula 3 połączeń'], 'Nie umie czekać ani nie ma limitu. Do samego zbierania z wielu wątków jest świetna.'),
    72: Q('A', 'Co wypisze:', ['3 2', '5 0', '2 3', '3 5'], 'drainTo() przeniosło najwyżej trzy elementy, a dwa zostały.', M('', 'BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(List.of(1, 2, 3, 4, 5));\nList<Integer> batch = new ArrayList<>();\nqueue.drainTo(batch, 3);\nSystem.out.println(batch.size() + " " + queue.size());')),
    73: Q('B', 'Przekazywanie miliona drobnych liczb przez kolejkę jest wolne. Co pomoże najbardziej?', ['Większa liczba konsumentów', 'Wysyłanie paczek, np. po 100 liczb', 'Zamiana int na long', 'Kolejka bez limitu'], 'Koszt przekazania płacisz raz na paczkę, a nie raz na liczbę.'),
    74: Q('D', 'Producent wysyła tablicę i zaraz wpisuje do niej nowe dane. Co jest źle?', ['Kolejka nie przyjmie tablicy', 'Kolejka kopiuje dane za wolno', 'Nic', 'Konsument czyta tablicę, która się zmienia'], 'Kolejka przekazuje ten sam obiekt, a nie kopię. Po put() już go nie ruszaj.'),
    75: Q('A', 'W jakiej kolejności ConcurrentHashMap wypisze wpisy?', ['W nieokreślonej', 'Alfabetycznie', 'Według dodania', 'Od największej wartości'], 'Do raportu posortuj kopię albo użyj ConcurrentSkipListMap.'),
    76: Q('D', 'Która metoda zmieni wpis tylko wtedy, gdy klucz już istnieje?', ['putIfAbsent()', 'merge()', 'computeIfAbsent()', 'computeIfPresent()'], 'Gdy funkcja zwróci null, wpis zostanie usunięty.'),
    77: Q('A', 'Czemu Vector i Hashtable są dziś odradzane?', ['Każda metoda blokuje całość', 'Nie działają z wątkami', 'Usunięto je z nowszej wersji Javy', 'Przyjmują tylko tekst'], 'Są bezpieczne tylko metoda po metodzie i do tego wolniejsze. Nowsze klasy robią to lepiej.'),
    78: Q('D', 'Co wypisze:', ['null', '1', '0', 'NullPointerException'], 'Ta mapa nie przyjmuje null ani jako klucza, ani jako wartości.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>();\ntry {\n    map.put("a", null);\n    System.out.println(map.size());\n} catch (NullPointerException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    79: Q('D', 'Funkcja w computeIfAbsent() rzuciła wyjątek. Co jest w mapie?', ['null pod tym kluczem', 'Wyjątek pod tym kluczem', 'Stara wartość', 'Nic nowego, wpis nie powstał'], 'Wyjątek trafia do wołającego, a następne wywołanie spróbuje od nowa.'),
    80: Q('A', 'Które stwierdzenie o iterowaniu po ConcurrentLinkedQueue jest prawdziwe?', ['Nie rzuci ConcurrentModificationException', 'Zamyka kolejkę dla innych', 'Usuwa odwiedzone elementy', 'Działa tylko w jednym wątku'], 'Tak jak w ConcurrentHashMap, zmiany w trakcie zobaczysz albo nie.'),
    81: Q('B', 'Test wielowątkowy z ArrayList przeszedł 100 razy. Czy kod jest dobry?', ['Tak, 100 prób to dowód', 'Nie, mógł mieć szczęście', 'Tak, jeśli lista jest krótka', 'Nie, bo testy nie używają list'], 'Błąd może wyjść dopiero na szybszym serwerze. Decyduje sposób użycia, a nie wynik testu.'),
    82: Q('D', 'Potok: czytanie, przeliczanie, zapis, a między nimi kolejki. Zapis jest najwolniejszy. Które kolejki się zapełnią?', ['Żadna', 'Tylko pierwsza', 'Tylko druga, na stałe', 'Najpierw druga, potem także pierwsza'], 'Zastój cofa się aż do czytania, które też zwolni. Dzięki limitom pamięć jest bezpieczna.'),
    83: Q('D', 'Praca idzie przez trzy etapy połączone kolejkami i całość jest za wolna. Który etap przyspieszyć?', ['Pierwszy', 'Dowolny', 'Wszystkie po równo', 'Najwolniejszy'], 'Tempo całości równa się tempu najwolniejszego etapu. Szukaj go przed ostatnią pełną kolejką.'),
    84: Q('B', 'Ile elementów naraz może „być w drodze” przy kolejce na 10 i 3 konsumentach?', ['10', '13', '3', '30'], 'Dziesięć czeka, a trzy są właśnie wykonywane. Tyle możesz stracić przy nagłym zatrzymaniu.'),
    85: Q('C', 'Co wypisze:', ['true', '2', 'false', 'null'], 'Gdy funkcja w merge() zwróci null, wpis znika z mapy.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>(Map.of("a", 1));\nmap.merge("a", 1, (old, added) -> null);\nSystem.out.println(map.containsKey("a"));')),
    86: Q('D', 'Lista zadań w pamięci czy w bazie: kiedy sama BlockingQueue nie wystarczy?', ['Gdy zadań jest 100', 'Gdy konsumentów jest dwóch', 'Gdy zadania są krótkie', 'Gdy nie wolno ich stracić przy restarcie'], 'Kolejka znika razem z programem. Wtedy pomaga baza albo broker, np. RabbitMQ.'),
    87: Q('C', 'Czemu ArrayBlockingQueue(10, true) bywa wolniejsza?', ['Ma mniej miejsc', 'Sprawdza powtórki', 'Wpuszcza czekające wątki po kolei', 'Kopiuje elementy'], 'Drugi parametr to uczciwa kolejka oczekujących. Bierz go tylko, gdy ktoś naprawdę bywa pomijany.'),
    88: Q('C', 'Kod: if (map.get(k) == null) map.put(k, new ArrayList<>()); map.get(k).add(x);. Co może zginąć?', ['Klucz k', 'Cała mapa', 'Element dodany do listy, którą ktoś podmienił', 'Nic'], 'Dwa wątki tworzą dwie listy i druga zastępuje pierwszą. computeIfAbsent() utworzy jedną.'),
    89: Q('A', 'Zamykasz program. Jaka kolejność jest dobra?', ['Producenci, znaki końca, konsumenci', 'Konsumenci, producenci', 'Wyczyść kolejkę, potem producenci', 'Dowolna'], 'Konsument zatrzymany za wcześnie zostawi zadania, a producent utknie na pełnej kolejce.'),
    90: Q('B', 'Pętla while (queue.isEmpty()) { } przed poll(). Co poprawić?', ['Dodać println()', 'Użyć take()', 'Użyć peek()', 'Zwiększyć kolejkę'], 'Pusta pętla zajmuje cały rdzeń. take() usypia wątek i samo go obudzi.'),
    91: Q('D', 'Która para błędnie łączy potrzebę z klasą?', ['Zbiór: newKeySet()', 'Mapa: ConcurrentHashMap', 'Praca dla wątków: ArrayBlockingQueue', 'Częste zapisy: CopyOnWriteArrayList'], 'Ta lista kopiuje się przy każdym zapisie, więc nadaje się do rzadkich zmian.'),
    92: Q('C', 'Co wypisze:', ['true', 'false', 'pełna', 'nic, będzie czekać'], 'add() przy braku miejsca rzuca IllegalStateException.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(1);\nqueue.add(1);\ntry {\n    System.out.println(queue.add(2));\n} catch (IllegalStateException e) {\n    System.out.println("pełna");\n}')),
    93: Q('C', 'Pętla po CopyOnWriteArrayList woła iterator.remove(). Skutek?', ['Element znika', 'Nic się nie dzieje', 'UnsupportedOperationException', 'Znika cała lista'], 'Iterator chodzi po starej kopii. Usuwaj przez list.remove() albo removeIf().'),
    94: Q('B', 'Powtórzone zamówienie ma być wykonane raz. Które sprawdzenie jest dobre?', ['if (!seen.contains(id)) seen.add(id);', 'if (seen.add(id)) process(order);', 'if (seen.size() > 0) process(order);', 'seen.clear(); process(order);'], 'add() w zbiorze z newKeySet() sprawdza i dodaje naraz, więc wygra tylko jeden wątek.'),
    95: Q('D', 'Zapamiętano id jako wykonane, a potem przetwarzanie rzuciło wyjątek. O czym pomyśleć?', ['O większej kolejce', 'O sortowaniu id', 'O zmianie typu id', 'O tym, że ponowienie zostanie uznane za powtórkę'], 'Po błędzie usuń id ze zbioru albo zapisuj osobno stan „w trakcie” i „gotowe”.'),
    96: Q('B', 'Czy ConcurrentHashMap w jednym wątku jest błędem?', ['Tak, nie zadziała', 'Nie, ale HashMap jest prostsza', 'Tak, będzie czekać na drugi wątek', 'Nie, i zawsze jest szybsza'], 'Zwykła klasa mówi też czytającemu, że nie ma tu wielu wątków.'),
    97: Q('A', 'Wczytany produkt z pamięci podręcznej ktoś zmienia setterem. Kto to zobaczy?', ['Wszyscy, którzy go pobiorą', 'Tylko on', 'Nikt, mapa daje kopię', 'Tylko następny czytający wątek'], 'Mapa oddaje ten sam obiekt. Trzymaj w niej rekordy albo inne niezmienne dane.'),
    98: Q('C', 'Która klasa ma w środku kolejkę zadań, o której łatwo zapomnieć?', ['ConcurrentHashMap', 'AtomicInteger', 'ThreadPoolExecutor', 'CountDownLatch'], 'Pula z newFixedThreadPool() ma LinkedBlockingQueue bez limitu.'),
    99: Q('A', 'Recenzja: „zmieniłem HashMap na ConcurrentHashMap, więc jest bezpiecznie”. O co zapytasz?', ['Czy operacje w kilku krokach też poprawiono', 'Czy zmieniono nazwę pola', 'Czy mapa jest posortowana', 'Czy dodano volatile do kluczy'], 'Sama podmiana typu zostawia błędy get() i put() oraz zwykłe listy w środku.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Bezpieczna kolekcja chroni też swoje elementy', 'Kolejka bez limitu jest najbezpieczniejsza', 'Zmieniaj jednym krokiem, a kolejkom dawaj limit', 'Każdą listę zamień na CopyOnWriteArrayList'], 'Resztę wyboru podpowiada pytanie: mapa, lista do czytania czy przekazywanie pracy?'),
  },
  grafiki: [
    { plik: 'q-metody', pytania: [5, 6, 7, 17, 18], svg: ['warstwy', { title: 'Brak miejsca albo elementu: co wtedy?',
      alt: 'add i remove rzucają wyjątek, offer i poll oddają false lub null, put i take czekają.',
      rows: [{ name: 'add() i remove()', desc: 'zgłaszają błąd', tag: 'wyjątek', tone: 'no' }, { name: 'offer() i poll()', desc: 'wracają od razu', tag: 'false lub null', tone: 'host' }, { name: 'offer i poll z limitem', desc: 'czekają najwyżej podany czas', tag: 'false lub null', tone: 'vio' }, { name: 'put() i take()', desc: 'czekają, aż się uda', tag: 'czeka', tone: 'ok' }], note: 'Domyślny wybór do przekazywania pracy to put() i take().' }] },
    { plik: 'q-dwakroki', pytania: [10, 11, 88], svg: ['przeplyw', { title: 'get() i put() gubią jedno wejście',
      alt: 'Wątek A czyta 5, wątek B czyta 5, A wpisuje 6, B wpisuje 6. Powinno być 7.',
      steps: [{ code: 'A: get()', lines: ['widzi 5'], tone: 'net' }, { code: 'B: get()', lines: ['też widzi 5'], tone: 'vio' }, { code: 'A: put(6)', lines: ['wpisuje 6'], tone: 'net' }, { code: 'B: put(6)', lines: ['znowu 6,', 'miało być 7'], tone: 'no' }],
      note: 'merge(key, 1, Integer::sum) robi to jednym krokiem.' }] },
    { plik: 'q-koniec', pytania: [26, 28, 70, 89], svg: ['przeplyw', { title: 'Jak skończyć, żeby nic nie zginęło',
      alt: 'Producenci kończą, potem znak końca dla każdego konsumenta, konsumenci opróżniają kolejkę, join.',
      steps: [{ code: 'producenci', lines: ['join(), nic', 'nie dojdzie'], tone: 'net' }, { code: 'znaki końca', lines: ['po jednym na', 'konsumenta'], tone: 'host' }, { code: 'konsumenci', lines: ['kończą zadania', 'przed znakiem'], tone: 'vio' }, { code: 'join()', lines: ['wszystko', 'zrobione'], tone: 'ok' }],
      note: 'Pusta kolejka to za mało: ostatnie zadanie może jeszcze trwać.' }] },
    { plik: 'q-limit', pytania: [16, 30, 58, 82], svg: ['warstwy', { title: 'Producent jest szybszy od konsumenta',
      alt: 'Kolejka bez limitu rośnie aż do braku pamięci, kolejka z limitem zatrzymuje producenta.',
      rows: [{ name: 'bez limitu', desc: '1000, 100 000, 10 000 000 zadań…', tag: 'brak pamięci', tone: 'no' }, { name: 'z limitem, put()', desc: 'producent czeka na wolne miejsce', tag: 'zwalnia', tone: 'ok' }, { name: 'z limitem, offer()', desc: 'nadmiar jest od razu odrzucany', tag: 'odmowa', tone: 'host' }], note: 'Pełna kolejka to znak, że konsumenci nie nadążają.' }] },
    { plik: 'q-wsrodku', pytania: [24, 97], svg: ['warstwy', { title: 'Co chroni ConcurrentHashMap?',
      alt: 'Mapa chroni klucze i podmianę wartości, ale nie wnętrze listy ani obiektu.',
      rows: [{ name: 'map.merge(…)', desc: 'zmiana wpisu w mapie', tag: 'chronione', tone: 'ok' }, { name: 'map.get(k).add(x)', desc: 'zmiana zwykłej listy, która leży w mapie', tag: 'niechronione', tone: 'no' }, { name: 'map.get(k).setPrice(5)', desc: 'zmiana obiektu, który leży w mapie', tag: 'niechronione', tone: 'no' }], note: 'Najlepiej trzymać w mapie rzeczy niezmienne.' }] },
  ],
};
