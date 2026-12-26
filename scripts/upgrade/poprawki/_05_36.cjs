// 05/36 Dobre praktyki
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', AI = C + 'atomic.AtomicInteger', AR = C + 'atomic.AtomicReference', TU = C + 'TimeUnit', BQ = C + 'BlockingQueue', ABQ = C + 'ArrayBlockingQueue', CDL = C + 'CountDownLatch', RL = C + 'locks.ReentrantLock', FU = C + 'Future', CHM = C + 'ConcurrentHashMap', MAP = 'util.Map', SET = 'util.Set', CA = C + 'Callable', EE = C + 'ExecutionException', TE = C + 'TimeoutException', IE = 'InterruptedException';
const PAUSE = `static void pause(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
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
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już wątki, blokady, pule i kolejki. Teraz najważniejsze: jak pisać, żeby kłopotów w ogóle nie było? Dostaniesz krótką listę zasad i nauczysz się sprawdzać nią cudzy i własny kod.' },
    { naglowek: 'Sześć zasad dobrej praktyki wielowątkowości', nowyNaglowek: 'Sześć zasad', tekst: '1. Nie twórz wątków ręcznie. Użyj puli lub wątków wirtualnych.\n2. **Nie dziel danych**, jeśli nie musisz. Przekazuj je kolejką.\n3. Dzielone dane niech będą niezmienne.\n4. Blokadę trzymaj krótko.\n5. Zwalniaj ją w `finally`.\n6. Zamykaj to, co uruchamiasz, i czekaj zawsze z limitem.' },
    { naglowek: 'Zasady jako lista kontrolna pilota przed startem', nowyNaglowek: 'Lista pilota', tekst: 'Pilot z 20-letnim stażem i tak czyta listę przed każdym startem. Nie dlatego, że nie umie latać. Dlatego, że jedno pominięcie może kosztować wszystko, a pamięć zawodzi. Błąd w wątkach też zwykle nie boli od razu.' },
    { naglowek: 'Zasada 2: komunikacja przez BlockingQueue zamiast dzielenia stanu', nowyNaglowek: 'Od najbezpieczniejszego', tekst: 'Schodź niżej dopiero, gdy wyższy sposób nie wystarcza:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Jak chronić dane? Zacznij od góry',
      alt: 'Najpierw dane jednego wątku, potem niezmienne, gotowe klasy, a własna blokada na końcu.',
      rows: [{ name: '1. nie dziel', desc: 'każdy wątek ma własne dane i oddaje wynik', tag: 'Future, kolejka', tone: 'ok' }, { name: '2. nie zmieniaj', desc: 'gotowego obiektu nikt nie zepsuje', tag: 'record', tone: 'ok' }, { name: '3. weź gotowe', desc: 'ktoś już napisał i sprawdził ochronę', tag: 'Concurrent…', tone: 'net' }, { name: '4. własna blokada', desc: 'krótka, zwalniana w finally', tag: 'Lock', tone: 'host' }], note: 'Najlepsza blokada to ta, której nie potrzebujesz.' }] } },
    { naglowek: 'Zasada 4: kosztowne obliczenie poza sekcją krytyczną', nowyNaglowek: 'Praktyka: krótka blokada', tekst: 'Wolną pracę zrób przed blokadą. W środku zostaw tylko zmianę wspólnych danych:', kod: `// źle: wszyscy czekają, aż jeden skończy liczyć
synchronized (lock) {
    total += computePrice(order); // 100 ms
}

// dobrze: liczą naraz, czekają na jedno dodawanie
long price = computePrice(order);
synchronized (lock) {
    total += price;
}` },
    { naglowek: 'Zasady 5-6: unlock w finally, zawsze zamykaj ExecutorService', nowyNaglowek: 'Praktyka: zwolnij i zamknij', tekst: 'Te dwa kawałki warto pisać odruchowo:', kod: `lock.lock();          // przed try
try {
    total += price;
} finally {
    lock.unlock();    // także po wyjątku
}

try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    pool.submit(task);
}                     // czeka na zadania i zamyka pulę` },
    { naglowek: 'Jak stosować tę listę przy code review kodu wielowątkowego', nowyNaglowek: 'Pytania do cudzego kodu', tekst: 'Czytasz zmianę kolegi? Zadaj cztery pytania:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Cztery pytania przy przeglądzie kodu',
      alt: 'Co jest wspólne, co to chroni, jak długo trwa blokada, jak to się kończy.',
      steps: [{ code: 'co wspólne?', lines: ['pola zmieniane', 'przez 2 wątki'], tone: 'net' }, { code: 'co chroni?', lines: ['jedna i ta', 'sama blokada'], tone: 'vio' }, { code: 'jak długo?', lines: ['sieć i pliki', 'poza blokadą'], tone: 'host' }, { code: 'jaki koniec?', lines: ['zamykanie', 'i limit czasu'], tone: 'no' }],
      note: 'Brak odpowiedzi na któreś pytanie to miejsce do poprawy.' }] } },
    { naglowek: 'Dlaczego minimalizacja stanu współdzielonego to zasada nadrzędna', nowyNaglowek: 'Czemu „nie dziel” jest najważniejsze?', tekst: 'Krótka blokada i `finally` pomagają **radzić sobie** ze wspólnymi danymi. Gdy wspólnych danych nie ma, nie ma też wyścigu, zakleszczenia ani czekania. Dlatego najpierw pytaj „czy muszę to dzielić?”, a dopiero potem „jaką blokadę dać?”.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Przegląd kodu przed połączeniem zmian.\n- Rozmowa o pracę: „co jest nie tak z tym kodem?”.\n- Szukanie przyczyny awarii po wdrożeniu.\n- Projekt nowej usługi: co będzie wspólne i ile zadań naraz.' },
    { naglowek: 'Pułapka: znajomość zasad bez ich konsekwentnego stosowania', nowyNaglowek: 'Pułapki', tekst: '- „U mnie działa”: wyścig zależy od czasu i sprzętu.\n- Dwie bezpieczne operacje obok siebie nie tworzą jednej bezpiecznej.\n- Zapis pod blokadą, a odczyt bez niej.\n- Wołanie cudzego kodu z włączoną blokadą grozi zakleszczeniem.\n- `record` z listą w środku: listę nadal ktoś może zmienić.\n- Czekanie bez limitu, które „przecież zawsze się kończy”.' },
    { naglowek: 'Łamanie kilku zasad naraz', nowyNaglowek: 'Źle: cztery błędy naraz', tekst: 'Znajdź je, zanim przeczytasz komentarze:', kod: `for (Order order : orders) {
    new Thread(() -> {                // 1. wątek na każde zamówienie
        lock.lock();
        long price = callBank(order); // 2. sieć pod blokadą
        total += price;
        lock.unlock();                // 3. po wyjątku nigdy nie nastąpi
    }).start();                       // 4. nikt nie czeka na koniec
}` },
    { naglowek: 'Naprawa: zastosowanie wszystkich zasad razem', nowyNaglowek: 'Dobrze: bez wspólnej sumy', tekst: 'Zadania zwracają wyniki, a dodaje je jeden wątek. Blokada zniknęła:', kod: `long total = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    List<Future<Long>> prices = new ArrayList<>();
    for (Order order : orders) {
        prices.add(pool.submit(() -> callBank(order)));
    }
    for (Future<Long> price : prices) {
        total += price.get(5, TimeUnit.SECONDS); // błąd nie zginie
    }
}` },
    { naglowek: 'Kiedy stosować tę listę', nowyNaglowek: 'Co wybrać?', tekst: '- Licznik: `AtomicInteger` albo `LongAdder`.\n- Wspólna mapa: `ConcurrentHashMap` i jej `merge()`, `computeIfAbsent()`.\n- Ustawienia: `record` podmieniany w całości przez `AtomicReference`.\n- Przekazanie pracy: `ArrayBlockingQueue` z limitem.\n- Kilka pól, które muszą do siebie pasować: jedna blokada.' },
    { naglowek: 'Podsumowanie', tekst: 'Nie dziel danych, a jeśli musisz, niech się nie zmieniają. Bierz gotowe klasy. Blokada krótka i z `finally`. Każda pula ma zamknięcie, każde czekanie ma limit, a każdy błąd kogoś, kto go zobaczy.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wykonaj 20 zadań w puli 2 wątków. Policz, ile różnych wątków pracowało. Ile byłoby ich przy new Thread() dla każdego zadania?', hint: 'Nazwy wątków zbieraj w ConcurrentHashMap.newKeySet().', solution: imp(EX, ES, SET, CHM) + main(`Set<String> names = ConcurrentHashMap.newKeySet();
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    for (int i = 0; i < 20; i++) pool.execute(() -> names.add(Thread.currentThread().getName()));
}
System.out.println("najwyżej 2 wątki: " + (names.size() <= 2)); // true
System.out.println("przy new Thread() byłoby ich 20");`, '') },
    2: { prompt: 'Jeden wątek wkłada do kolejki 100 zamówień, drugi je sumuje. Suma ma być zmienną lokalną drugiego wątku. Czemu nie trzeba blokady?', hint: 'ArrayBlockingQueue i znacznik końca. Wynik oddaj przez Future.', solution: imp(EX, ES, FU, BQ, ABQ) + `record Order(int id, int price) { }

static final Order END = new Order(-1, 0);

` + main(`BlockingQueue<Order> queue = new ArrayBlockingQueue<>(10);
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    Future<Integer> sum = pool.submit(() -> {
        int total = 0; // widzi ją tylko ten wątek
        for (Order order = queue.take(); order != END; order = queue.take()) total += order.price();
        return total;
    });
    pool.submit(() -> {
        for (int i = 1; i <= 100; i++) queue.put(new Order(i, i));
        queue.put(END);
        return null;
    });
    System.out.println("suma " + sum.get()); // 5050
}
// Wspólna jest tylko kolejka, a ona ma ochronę w środku.`) },
    3: { prompt: 'Zrób record Point(x, y) z metodą movedBy(), która zwraca nowy punkt. Cztery wątki przesuwają ten sam punkt startowy. Sprawdź, że start się nie zmienił.', hint: 'Każdy wątek dostaje własny nowy obiekt.', solution: imp(EX, ES, LI, FU, CA, AL) + `record Point(int x, int y) {
    Point movedBy(int dx, int dy) {
        return new Point(x + dx, y + dy);
    }
}

` + main(`Point start = new Point(10, 10);
List<Callable<Point>> tasks = new ArrayList<>();
for (int i = 1; i <= 4; i++) {
    int step = i;
    tasks.add(() -> start.movedBy(step, 0));
}
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (Future<Point> moved : pool.invokeAll(tasks)) System.out.print(moved.get().x() + " "); // 11 12 13 14
}
System.out.println();
System.out.println("start " + start); // Point[x=10, y=10]`) },
    4: { prompt: 'Cztery wątki po 5 razy liczą cenę (10 ms) i dodają ją do sumy. Zmierz wersję z liczeniem pod blokadą i przed blokadą. Najpierw oblicz oba czasy.', hint: 'Pod blokadą: 4 · 5 · 10 ms. Przed: 5 · 10 ms.', solution: PAUSE + MS + `static final Object LOCK = new Object();
static int total;

static int price() {
    pause(10);
    return 3;
}

static void slow() {
    synchronized (LOCK) {
        total += price(); // wszyscy czekają na jednego
    }
}

static void fast() {
    int price = price();
    synchronized (LOCK) {
        total += price;
    }
}

static void run(String name, Runnable step) throws InterruptedException {
    total = 0;
    long begin = System.nanoTime();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        threads[i] = new Thread(() -> {
            for (int j = 0; j < 5; j++) step.run();
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    System.out.println(name + ": suma " + total + ", " + millisSince(begin) + " ms");
}

` + main(`run("pod blokadą", () -> slow()); // suma 60, około 210 ms
run("przed blokadą", () -> fast()); // suma 60, około 55 ms`, IE) },
    5: { prompt: 'W środku blokady poleci wyjątek. Pokaż, że z finally inny wątek może ją potem wziąć, a bez finally nie.', hint: 'Drugi wątek: tryLock(200, MILLISECONDS).', solution: imp(RL, TU, EX, ES) + `static void withFinally(ReentrantLock lock) {
    lock.lock();
    try {
        throw new IllegalStateException("awaria");
    } finally {
        lock.unlock();
    }
}

static void withoutFinally(ReentrantLock lock) {
    lock.lock();
    if (lock.isLocked()) throw new IllegalStateException("awaria");
    lock.unlock(); // tu już nie dojdziemy
}

static boolean freeForOthers(ReentrantLock lock) throws Exception {
    try (ExecutorService other = Executors.newSingleThreadExecutor()) {
        return other.submit(() -> {
            if (!lock.tryLock(200, TimeUnit.MILLISECONDS)) return false;
            lock.unlock();
            return true;
        }).get();
    }
}

` + main(`ReentrantLock good = new ReentrantLock(), bad = new ReentrantLock();
try {
    withFinally(good);
} catch (IllegalStateException e) {
    System.out.println("z finally wolna: " + freeForOthers(good)); // true
}
try {
    withoutFinally(bad);
} catch (IllegalStateException e) {
    System.out.println("bez finally wolna: " + freeForOthers(bad)); // false, i tak już zostanie
}`) },
    6: { prompt: 'Napisz boolean closeWithin(pula, limit): czeka na zadania, a po limicie je przerywa. Sprawdź na zadaniu 20 ms i 10 s.', hint: 'shutdown(), awaitTermination(), shutdownNow(). Obsłuż też przerwanie samego czekania.', solution: imp(EX, ES, TU) + PAUSE + `static boolean closeWithin(ExecutorService pool, long millis) {
    pool.shutdown();
    try {
        if (pool.awaitTermination(millis, TimeUnit.MILLISECONDS)) return true;
        pool.shutdownNow();
        pool.awaitTermination(1, TimeUnit.SECONDS); // czas na posprzątanie
    } catch (InterruptedException e) {
        pool.shutdownNow();
        Thread.currentThread().interrupt();
    }
    return false;
}

` + main(`ExecutorService quick = Executors.newFixedThreadPool(1);
quick.execute(() -> pause(20));
System.out.println("krótkie: " + closeWithin(quick, 1000)); // true

ExecutorService slow = Executors.newFixedThreadPool(1);
slow.execute(() -> pause(10_000));
System.out.println("długie: " + closeWithin(slow, 100)); // false
System.out.println("ale zamknięta: " + slow.isTerminated()); // true, zadanie posłuchało przerwania`, '') },
    7: { prompt: 'Zsumuj liczby od 1 do 1 000 000 w 4 zadaniach bez wspólnej zmiennej. Każde zwraca swoją część.', hint: 'Podziel zakres na 4 kawałki. Wyniki dodaje main.', solution: imp(EX, ES, LI, AL, FU, CA) + `static long sum(int from, int to) {
    long result = 0;
    for (int i = from; i <= to; i++) result += i;
    return result;
}

` + main(`List<Callable<Long>> parts = new ArrayList<>();
for (int i = 0; i < 4; i++) {
    int from = i * 250_000 + 1;
    parts.add(() -> sum(from, from + 249_999));
}
long total = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (Future<Long> part : pool.invokeAll(parts)) total += part.get();
}
System.out.println(total); // 500000500000
System.out.println(total == 1_000_000L * 1_000_001 / 2); // true`) },
    8: { prompt: 'Producent jest 10 razy szybszy niż odbiorca. Ogranicz kolejkę do 5 miejsc i zmierz jej największą długość. Co byłoby bez limitu?', hint: 'put() czeka na wolne miejsce, więc zwalnia producenta.', solution: imp(BQ, ABQ) + PAUSE + main(`BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);
Thread consumer = new Thread(() -> {
    try {
        while (queue.take() != -1) pause(5); // wolna obsługa
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
consumer.start();
int longest = 0;
for (int i = 0; i < 50; i++) {
    queue.put(i); // gdy pełna, producent czeka
    longest = Math.max(longest, queue.size());
}
queue.put(-1);
consumer.join();
System.out.println("najdłuższa kolejka: " + longest + ", limit 5"); // 5
// Bez limitu urosłaby prawie do 50, a na serwerze aż do braku pamięci.`, IE) },
    9: { prompt: 'Dziesięć wątków prosi o połączenie „bank”, które wolno utworzyć raz. Porównaj containsKey() z put() oraz computeIfAbsent(). Licz utworzenia.', hint: 'Między sprawdzeniem a wpisaniem wchodzą inni. computeIfAbsent() robi to jako całość.', solution: imp(MAP, CHM, AI, CDL) + PAUSE + `static final AtomicInteger CREATED = new AtomicInteger();

static String connect(String name) {
    CREATED.incrementAndGet();
    pause(20);
    return "połączenie z " + name;
}

static int run(Runnable step) throws InterruptedException {
    CREATED.set(0);
    CountDownLatch start = new CountDownLatch(1);
    Thread[] threads = new Thread[10];
    for (int i = 0; i < 10; i++) {
        threads[i] = new Thread(() -> {
            try {
                start.await();
            } catch (InterruptedException e) {
                return;
            }
            step.run();
        });
        threads[i].start();
    }
    start.countDown();
    for (Thread thread : threads) thread.join();
    return CREATED.get();
}

` + main(`Map<String, String> first = new ConcurrentHashMap<>();
int twoSteps = run(() -> {
    if (!first.containsKey("bank")) first.put("bank", connect("bank"));
});
Map<String, String> second = new ConcurrentHashMap<>();
int oneStep = run(() -> second.computeIfAbsent("bank", name -> connect(name)));
System.out.println("dwa kroki: " + twoSteps); // zwykle 10
System.out.println("computeIfAbsent: " + oneStep); // 1`, IE) },
    10: { prompt: 'Popraw kod: 100 razy new Thread(), liczenie pod blokadą, brak finally i brak czekania. Zadanie liczy kwadrat liczby od 1 do 100. Wynik: suma.', hint: 'Najprościej: pula, zadania zwracające wynik i dodawanie w main.', solution: imp(EX, ES, LI, AL, FU) + `// Było:
// for (int i = 1; i <= 100; i++) new Thread(() -> {
//     lock.lock(); total += square(n); lock.unlock();
// }).start();
// System.out.println(total); // wypisuje, zanim wątki skończą

static int square(int number) {
    return number * number;
}

` + main(`List<Future<Integer>> squares = new ArrayList<>();
int total = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 1; i <= 100; i++) {
        int number = i;
        squares.add(pool.submit(() -> square(number)));
    }
    for (Future<Integer> square : squares) total += square.get();
}
System.out.println(total); // 338350`) },
    11: { prompt: 'Napisz releasesLock(kod): uruchamia kod, który dostaje blokadę, i sprawdza, czy po nim jest wolna, także po wyjątku. Sprawdź trzy przykłady.', hint: 'Consumer<ReentrantLock>. Wyjątek złap, potem !lock.isLocked().', solution: imp(RL, 'util.function.Consumer') + `static boolean releasesLock(Consumer<ReentrantLock> code) {
    ReentrantLock lock = new ReentrantLock();
    try {
        code.accept(lock);
    } catch (RuntimeException e) {
        // interesuje nas tylko stan blokady
    }
    return !lock.isLocked();
}

static void work(boolean fail) {
    if (fail) throw new IllegalStateException("awaria");
}

` + main(`System.out.println(releasesLock(lock -> {
    lock.lock();
    try {
        work(true);
    } finally {
        lock.unlock();
    }
})); // true
System.out.println(releasesLock(lock -> {
    lock.lock();
    work(true);
    lock.unlock();
})); // false
System.out.println(releasesLock(lock -> {
    lock.lock();
    work(false);
    lock.unlock();
})); // true: bez awarii błędu nie widać, dlatego testuj też awarię`, '') },
    12: { prompt: 'Uruchom 500 zadań czekających po 10 ms: w puli 10 wątków, puli 100 i w wątkach wirtualnych. Oblicz i zmierz czasy. Co wybierzesz do czekania, a co do obliczeń?', hint: 'Pula 10: 500 / 10 · 10 ms.', solution: imp(EX, ES) + PAUSE + MS + `static void run(String name, ExecutorService executor) {
    long begin = System.nanoTime();
    try (executor) {
        for (int i = 0; i < 500; i++) executor.execute(() -> pause(10));
    }
    System.out.println(name + ": " + millisSince(begin) + " ms");
}

` + main(`run("pula 10", Executors.newFixedThreadPool(10));   // z rachunku 500
run("pula 100", Executors.newFixedThreadPool(100)); // z rachunku 50, plus start wątków
run("wirtualne", Executors.newVirtualThreadPerTaskExecutor()); // z rachunku 10, plus rozdzielenie
// Czekanie: wątki wirtualne. Obliczenia: pula wielkości liczby rdzeni.`, '') },
    13: { prompt: 'Osiem wątków zamienia tekst na datę jednym wspólnym SimpleDateFormat, a potem jednym DateTimeFormatter. Policz złe wyniki i wyjątki.', hint: 'Pierwszy trzyma w środku zmienne dane, drugi jest niezmienny.', solution: imp('text.SimpleDateFormat', 'time.LocalDate', 'time.format.DateTimeFormatter', EX, ES, AI, CA) + `static int errors(Callable<Boolean> correct) {
    AtomicInteger errors = new AtomicInteger();
    try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 8; i++) {
            pool.execute(() -> {
                for (int j = 0; j < 2000; j++) {
                    try {
                        if (!correct.call()) errors.incrementAndGet();
                    } catch (Exception e) {
                        errors.incrementAndGet();
                    }
                }
            });
        }
    }
    return errors.get();
}

` + main(`SimpleDateFormat old = new SimpleDateFormat("yyyy-MM-dd");
String text = "2026-03-15";
long expected = old.parse(text).getTime();
System.out.println("SimpleDateFormat, błędów: " + errors(() -> old.parse(text).getTime() == expected)); // zwykle tysiące

DateTimeFormatter modern = DateTimeFormatter.ofPattern("yyyy-MM-dd");
LocalDate date = LocalDate.of(2026, 3, 15);
System.out.println("DateTimeFormatter, błędów: " + errors(() -> LocalDate.parse(text, modern).equals(date))); // 0`) },
    14: { prompt: 'Zrób record Order(numer, pozycje), którego nie da się zmienić przez listę podaną z zewnątrz ani przez listę odczytaną. Sprawdź obie drogi.', hint: 'Konstruktor zwarty: items = List.copyOf(items).', solution: imp(LI, AL) + `record Order(int id, List<String> items) {
    Order {
        items = List.copyOf(items); // własna, niezmienna kopia
    }
}

` + main(`List<String> basket = new ArrayList<>(List.of("chleb", "mleko"));
Order order = new Order(1, basket);
basket.add("masło"); // klient zmienia koszyk po złożeniu zamówienia
System.out.println(order.items()); // [chleb, mleko]
try {
    order.items().add("ser");
} catch (UnsupportedOperationException e) {
    System.out.println("listy nie da się zmienić");
}`, '') },
    15: { prompt: 'Klasa liczy odsłony i zamówienia pod jedną blokadą. Rozdziel je na dwie blokady i zmierz czas dwóch wątków, z których każdy używa innego licznika 20 razy po 5 ms.', hint: 'Jedna blokada: 2 · 20 · 5 ms. Dwie: 20 · 5 ms.', solution: PAUSE + MS + `static long measure(Object forViews, Object forOrders) throws InterruptedException {
    Thread views = new Thread(() -> work(forViews));
    Thread orders = new Thread(() -> work(forOrders));
    long begin = System.nanoTime();
    views.start();
    orders.start();
    views.join();
    orders.join();
    return millisSince(begin);
}

static void work(Object lock) {
    for (int i = 0; i < 20; i++) {
        synchronized (lock) {
            pause(5);
        }
    }
}

` + main(`Object one = new Object();
System.out.println("jedna blokada: " + measure(one, one) + " ms"); // około 210
System.out.println("dwie blokady: " + measure(new Object(), new Object()) + " ms"); // około 110
// Rozdzielaj tylko dane, które nie muszą do siebie pasować.`, IE) },
    16: { prompt: 'Napisz klasę Guarded<T>, która trzyma dane i pozwala ich dotknąć tylko przez update() i read(), zawsze pod blokadą. Sprawdź na mapie i 4 wątkach.', hint: 'Consumer<T> i Function<T, R>. Pole z danymi prywatne.', solution: imp(RL, 'util.function.Consumer', 'util.function.Function', MAP, 'util.HashMap', EX, ES) + `static class Guarded<T> {
    private final ReentrantLock lock = new ReentrantLock();
    private final T value;

    Guarded(T value) {
        this.value = value;
    }

    void update(Consumer<T> change) {
        lock.lock();
        try {
            change.accept(value);
        } finally {
            lock.unlock();
        }
    }

    <R> R read(Function<T, R> question) {
        lock.lock();
        try {
            return question.apply(value);
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Guarded<Map<String, Integer>> votes = new Guarded<>(new HashMap<>());
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 4000; i++) {
        String name = i % 2 == 0 ? "Ala" : "Olek";
        pool.execute(() -> votes.update(map -> map.merge(name, 1, Integer::sum)));
    }
}
System.out.println(votes.read(map -> map.get("Ala")) + " " + votes.read(map -> map.get("Olek"))); // 2000 2000
// Nie da się zapomnieć o blokadzie. Nie oddawaj tylko samej mapy przez read(map -> map).`, '') },
    17: { prompt: 'Napisz leftThreads(kod): zwraca nazwy wątków, które pojawiły się i zostały po uruchomieniu kodu. Sprawdź na puli zamkniętej i porzuconej.', hint: 'Zbiór wątków przed i po. Nazwij wątki obu pul.', solution: imp(EX, ES, SET, 'util.HashSet', LI) + PAUSE + `static List<String> leftThreads(Runnable code) {
    Set<Thread> before = Thread.getAllStackTraces().keySet();
    code.run();
    pause(100); // kończące się wątki zdążą zniknąć
    Set<Thread> after = new HashSet<>(Thread.getAllStackTraces().keySet());
    after.removeAll(before);
    return after.stream().map(thread -> thread.getName()).filter(name -> name.startsWith("pula-")).sorted().toList();
}

static ExecutorService pool(String name) {
    return Executors.newFixedThreadPool(2, task -> {
        Thread thread = new Thread(task, "pula-" + name);
        thread.setDaemon(true); // żeby porzucona pula nie zatrzymała tego przykładu
        return thread;
    });
}

static final List<ExecutorService> FORGOTTEN = new java.util.ArrayList<>();

` + main(`System.out.println(leftThreads(() -> {
    try (ExecutorService pool = pool("dobra")) {
        pool.execute(() -> { });
    }
})); // []
System.out.println(leftThreads(() -> {
    ExecutorService pool = pool("porzucona");
    FORGOTTEN.add(pool);
    pool.execute(() -> { });
    pool.execute(() -> { });
})); // [pula-porzucona, pula-porzucona]`, '') },
    18: { prompt: 'Zrób niezmienny record Stats(liczba, suma, największa) z metodami add() i merge(). Cztery zadania liczą własne statystyki dla 1–1000, a main je łączy.', hint: 'Start: new Stats(0, 0, Integer.MIN_VALUE). Obie metody zwracają nowy obiekt.', solution: imp(EX, ES, LI, AL, FU, CA) + `record Stats(int count, long sum, int max) {
    static final Stats EMPTY = new Stats(0, 0, Integer.MIN_VALUE);

    Stats add(int value) {
        return new Stats(count + 1, sum + value, Math.max(max, value));
    }

    Stats merge(Stats other) {
        return new Stats(count + other.count, sum + other.sum, Math.max(max, other.max));
    }
}

static Stats collect(int from, int to) {
    Stats stats = Stats.EMPTY; // własna zmienna zadania
    for (int i = from; i <= to; i++) stats = stats.add(i);
    return stats;
}

` + main(`List<Callable<Stats>> tasks = new ArrayList<>();
for (int i = 0; i < 4; i++) {
    int from = i * 250 + 1;
    tasks.add(() -> collect(from, from + 249));
}
Stats all = Stats.EMPTY;
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (Future<Stats> part : pool.invokeAll(tasks)) all = all.merge(part.get());
}
System.out.println(all); // Stats[count=1000, sum=500500, max=1000]`) },
    19: { prompt: 'Pokaż cztery czekania z limitem 100 ms, gdy nic nie nadchodzi: na kolejkę, blokadę, zatrzask i wynik zadania. Co zwraca lub rzuca każde z nich?', hint: 'poll(), tryLock(), await() i get() przyjmują czas.', solution: imp(EX, ES, TU, CDL, RL, FU, TE, C + 'LinkedBlockingQueue') + PAUSE + main(`System.out.println("kolejka: " + new LinkedBlockingQueue<String>().poll(100, TimeUnit.MILLISECONDS)); // null
System.out.println("zatrzask: " + new CountDownLatch(1).await(100, TimeUnit.MILLISECONDS)); // false
ReentrantLock lock = new ReentrantLock();
lock.lock();
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    System.out.println("blokada: " + pool.submit(() -> lock.tryLock(100, TimeUnit.MILLISECONDS)).get()); // false
    Future<?> slow = pool.submit(() -> pause(10_000));
    try {
        slow.get(100, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        System.out.println("zadanie: TimeoutException"); // wyjątek, a nie null
        slow.cancel(true); // inaczej pracowałoby dalej
    }
} finally {
    lock.unlock();
}`) },
    20: { prompt: 'Metoda add(kwota) jest synchronized i zaczyna od sprawdzenia kwoty, które trwa 5 ms. Skróć blokadę. Porównaj 10 wątków po 5 wywołań i sprawdź sumę.', hint: 'Sprawdzenie nie dotyka wspólnych danych, więc może być przed synchronized.', solution: imp(EX, ES, 'util.function.IntConsumer') + PAUSE + MS + `static class Account {
    private int balance;

    synchronized void addSlow(int amount) {
        validate(amount);
        balance += amount;
    }

    void addFast(int amount) {
        validate(amount); // wiele wątków naraz
        synchronized (this) {
            balance += amount;
        }
    }

    synchronized int balance() { // odczyt też pod blokadą
        return balance;
    }

    private static void validate(int amount) {
        pause(5);
        if (amount <= 0) throw new IllegalArgumentException("kwota " + amount);
    }
}

static long run(IntConsumer add) {
    long begin = System.nanoTime();
    try (ExecutorService pool = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 50; i++) pool.execute(() -> add.accept(2));
    }
    return millisSince(begin);
}

` + main(`Account slow = new Account(), fast = new Account();
System.out.println("długa blokada: " + run(amount -> slow.addSlow(amount)) + " ms, " + slow.balance() + " zł"); // około 270 ms, 100
System.out.println("krótka: " + run(amount -> fast.addFast(amount)) + " ms, " + fast.balance() + " zł"); // około 35 ms, 100`, '') },
    21: { prompt: 'Record Team ma w środku listę osób, a osoba jest zwykłą klasą z setterem. Pokaż, że mimo record i List.copyOf() da się zmienić dane. Napraw.', hint: 'Niezmienne muszą być wszystkie poziomy: także osoba powinna być recordem.', solution: imp(LI) + `static class MutablePerson {
    private String name;

    MutablePerson(String name) {
        this.name = name;
    }

    void rename(String name) {
        this.name = name;
    }

    @Override
    public String toString() {
        return name;
    }
}

record WeakTeam(List<MutablePerson> people) {
    WeakTeam {
        people = List.copyOf(people); // chroni listę, ale nie osoby
    }
}

record Person(String name) { }

record Team(List<Person> people) {
    Team {
        people = List.copyOf(people);
    }

    Team withRenamed(int index, String name) {
        List<Person> copy = new java.util.ArrayList<>(people);
        copy.set(index, new Person(name));
        return new Team(copy); // stary zespół zostaje bez zmian
    }
}

` + main(`WeakTeam weak = new WeakTeam(List.of(new MutablePerson("Ala")));
weak.people().get(0).rename("Olek");
System.out.println(weak.people()); // [Olek], a miał być niezmienny

Team team = new Team(List.of(new Person("Ala")));
Team changed = team.withRenamed(0, "Olek");
System.out.println(team.people() + " " + changed.people()); // [Person[name=Ala]] [Person[name=Olek]]`, '') },
    22: { prompt: 'Sklep pod blokadą woła słuchacza, a ten prosi inny wątek o stan sklepu. Pokaż, że utyka. Napraw: zrób kopię danych pod blokadą, a słuchacza wołaj po jej zwolnieniu.', hint: 'Słuchacz: pool.submit(() -> shop.count()).get(200 ms).', solution: imp(EX, ES, TU, TE, 'util.function.IntConsumer') + `static class Shop {
    private int count;
    private final IntConsumer listener;

    Shop(IntConsumer listener) {
        this.listener = listener;
    }

    synchronized int count() {
        return count;
    }

    synchronized void sellBad() {
        count++;
        listener.accept(count); // cudzy kod z naszą blokadą
    }

    void sellGood() {
        int now;
        synchronized (this) {
            now = ++count;
        }
        listener.accept(now); // blokada już wolna
    }
}

static Shop shop;
static final ExecutorService POOL = Executors.newFixedThreadPool(1);

static void onSale(int sold) {
    try {
        int seen = POOL.submit(() -> shop.count()).get(200, TimeUnit.MILLISECONDS);
        System.out.println("inny wątek widzi " + seen);
    } catch (TimeoutException e) {
        System.out.println("utknął, bo sklep jest zablokowany");
    } catch (Exception e) {
        System.out.println("błąd: " + e);
    }
}

` + main(`shop = new Shop(sold -> onSale(sold));
shop.sellBad(); // utknął, bo sklep jest zablokowany
shop.sellGood(); // inny wątek widzi 2
POOL.shutdown();`, '') },
    23: { prompt: 'Zleć 5 zadań, z których 2 się psują. Porównaj submit() bez sprawdzania z metodą, która zbiera wyniki i błędy. Żaden błąd nie może zginąć.', hint: 'Przejdź po wszystkich Future, ExecutionException łap w pętli.', solution: imp(EX, ES, LI, AL, FU, EE) + `static int work(int number) {
    if (number % 2 == 1) throw new IllegalStateException("zadanie " + number);
    return number * 10;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    for (int i = 0; i < 5; i++) {
        int number = i;
        pool.submit(() -> work(number)); // wynik i błąd przepadają
    }
}
System.out.println("bez sprawdzania: cisza");

List<Integer> results = new ArrayList<>();
List<String> errors = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    List<Future<Integer>> futures = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        int number = i;
        futures.add(pool.submit(() -> work(number)));
    }
    for (Future<Integer> future : futures) {
        try {
            results.add(future.get());
        } catch (ExecutionException e) {
            errors.add(e.getCause().getMessage()); // jeden błąd nie zatrzymuje reszty
        }
    }
}
System.out.println(results + " " + errors); // [0, 20, 40] [zadanie 1, zadanie 3]`, IE) },
    24: { prompt: 'Zbuduj obsługę 200 zamówień: niezmienne zamówienie, kolejka z limitem 20, 4 obsługujących z własnymi wynikami i łączenie na końcu. Sprawdź liczbę i sumę.', hint: 'Każdy obsługujący zwraca przez Future swoją częściową sumę. Cztery znaczniki końca.', solution: imp(EX, ES, LI, AL, FU, BQ, ABQ) + `record Order(int id, int price) { }

record Report(int orders, long money) {
    Report merge(Report other) {
        return new Report(orders + other.orders, money + other.money);
    }
}

static final Order END = new Order(-1, 0);

static Report serve(BlockingQueue<Order> queue) throws InterruptedException {
    int orders = 0; // własne dane wątku, bez blokad
    long money = 0;
    for (Order order = queue.take(); order != END; order = queue.take()) {
        Thread.sleep(1); // bank
        orders++;
        money += order.price();
    }
    return new Report(orders, money);
}

` + main(`BlockingQueue<Order> queue = new ArrayBlockingQueue<>(20);
Report total = new Report(0, 0);
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Future<Report>> reports = new ArrayList<>();
    for (int i = 0; i < 4; i++) reports.add(pool.submit(() -> serve(queue)));
    for (int i = 1; i <= 200; i++) queue.put(new Order(i, 10)); // przy pełnej kolejce czeka
    for (int i = 0; i < 4; i++) queue.put(END);
    for (Future<Report> report : reports) total = total.merge(report.get());
}
System.out.println(total); // Report[orders=200, money=2000]`) },
    25: { prompt: 'Dwa wątki po 1000 razy przelewają pieniądze między tymi samymi kontami w przeciwne strony. Bierz blokady zawsze od konta o mniejszym numerze. Sprawdź sumę i to, że program się kończy.', hint: 'Ustal kolejność przez porównanie id, a nie przez „z” i „na”.', solution: `static class Account {
    final int id;
    private int balance;

    Account(int id, int balance) {
        this.id = id;
        this.balance = balance;
    }
}

static void transfer(Account from, Account to, int amount) {
    Account first = from.id < to.id ? from : to;
    Account second = first == from ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.balance -= amount;
            to.balance += amount;
        }
    }
}

` + main(`Account a = new Account(1, 5000), b = new Account(2, 5000);
Thread there = new Thread(() -> {
    for (int i = 0; i < 1000; i++) transfer(a, b, 3);
});
Thread back = new Thread(() -> {
    for (int i = 0; i < 1000; i++) transfer(b, a, 1);
});
there.start();
back.start();
there.join(5000);
back.join(5000);
System.out.println("zakleszczenie: " + (there.isAlive() || back.isAlive())); // false
System.out.println(a.balance + " + " + b.balance + " = " + (a.balance + b.balance)); // 3000 + 7000 = 10000`, IE) },
    26: { prompt: 'Zmierz, które miejsce kodu najdłużej trzyma blokadę. Trzy nazwane miejsca trzymają ją po 2, 5 i 80 ms, ale wywołano je 20, 4 i 2 razy.', hint: 'Mierz między lock() a unlock(). Sumuj przez merge() w ConcurrentHashMap.', solution: imp(RL, MAP, CHM) + PAUSE + `static class MeasuredLock {
    private final ReentrantLock lock = new ReentrantLock();
    final Map<String, Long> nanos = new ConcurrentHashMap<>();

    void run(String place, Runnable work) {
        lock.lock();
        long begin = System.nanoTime();
        try {
            work.run();
        } finally {
            long time = System.nanoTime() - begin;
            lock.unlock(); // najpierw zwolnij, potem zapisuj pomiar
            nanos.merge(place, time, Long::sum);
        }
    }
}

` + main(`MeasuredLock lock = new MeasuredLock();
for (int i = 0; i < 20; i++) lock.run("licznik", () -> pause(2));
for (int i = 0; i < 4; i++) lock.run("koszyk", () -> pause(5));
for (int i = 0; i < 2; i++) lock.run("raport", () -> pause(80));
lock.nanos.entrySet().stream()
        .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
        .forEach(entry -> System.out.println(entry.getKey() + " " + entry.getValue() / 1_000_000 + " ms"));
// raport około 160, licznik około 40-60, koszyk około 20-25
// Pojedynczy „raport” jest też najdłuższy, więc od niego zacznij skracanie.`, '') },
    27: { prompt: 'Ustawienia to para host i port, które muszą pasować. Jeden wątek je podmienia, a trzy czytają. Trzymaj je w niezmiennym obiekcie i sprawdź, że nikt nie zobaczył mieszanki.', hint: 'volatile Config albo AtomicReference<Config>. Czytający pobiera referencję raz.', solution: imp(AI, AR) + `record Config(String host, int port) { }

static final Config TEST = new Config("test", 8080), LIVE = new Config("sklep", 443);

` + main(`AtomicReference<Config> current = new AtomicReference<>(TEST);
AtomicInteger mixed = new AtomicInteger();
Thread[] readers = new Thread[3];
for (int i = 0; i < 3; i++) {
    readers[i] = new Thread(() -> {
        for (int j = 0; j < 200_000; j++) {
            Config config = current.get(); // jedno pobranie, potem ta sama para
            boolean matches = config.host().equals("test") == (config.port() == 8080);
            if (!matches) mixed.incrementAndGet();
        }
    });
    readers[i].start();
}
for (int i = 0; i < 100_000; i++) current.set(i % 2 == 0 ? LIVE : TEST);
for (Thread reader : readers) reader.join();
System.out.println("mieszanek " + mixed.get()); // 0
// Dwa osobne pola volatile pozwoliłyby zobaczyć host „sklep” z portem 8080.`, IE) },
    28: { prompt: 'Napisz test współbieżności losesUpdates(licznik): 8 wątków rusza naraz, po 2000 zwiększeń. Sprawdź nim licznik zepsuty i poprawny.', hint: 'CountDownLatch na wspólny start. Zepsuty: odczyt, Thread.yield(), zapis.', solution: imp(CDL, AI, 'util.function.IntSupplier') + `static volatile int broken;

static boolean losesUpdates(Runnable increment, IntSupplier value) throws InterruptedException {
    CountDownLatch start = new CountDownLatch(1);
    Thread[] threads = new Thread[8];
    for (int i = 0; i < 8; i++) {
        threads[i] = new Thread(() -> {
            try {
                start.await();
            } catch (InterruptedException e) {
                return;
            }
            for (int j = 0; j < 2000; j++) increment.run();
        });
        threads[i].start();
    }
    start.countDown();
    for (Thread thread : threads) thread.join();
    return value.getAsInt() != 16_000;
}

` + main(`System.out.println("zepsuty gubi: " + losesUpdates(() -> {
    int old = broken;
    Thread.yield(); // poszerza okno na błąd
    broken = old + 1;
}, () -> broken)); // true
AtomicInteger good = new AtomicInteger();
System.out.println("poprawny gubi: " + losesUpdates(() -> good.incrementAndGet(), () -> good.get())); // false
// Test umie znaleźć błąd, ale zielony wynik nie jest dowodem, że błędu nie ma.`, IE) },
    29: { prompt: 'Napisz prosty sprawdzacz tekstu programu: brak finally po lock(), pula bez zamknięcia, pusty catch przerwania. Sprawdź zły i dobry kod. Czego takie narzędzie nie zobaczy?', hint: 'contains() i wyrażenie regularne dla pustych klamer.', solution: imp(LI, AL, 'util.regex.Pattern') + `static final Pattern EMPTY_CATCH = Pattern.compile("catch\\\\s*\\\\(InterruptedException \\\\w+\\\\)\\\\s*\\\\{\\\\s*}");

static List<String> check(String code) {
    List<String> problems = new ArrayList<>();
    if (code.contains(".lock()") && !code.contains("finally")) problems.add("lock() bez finally");
    boolean closed = code.contains("shutdown") || code.contains("try (ExecutorService");
    if (code.contains("Executors.new") && !closed) problems.add("pula bez zamknięcia");
    if (EMPTY_CATCH.matcher(code).find()) problems.add("połknięte przerwanie");
    return problems;
}

` + main(`String bad = """
        ExecutorService pool = Executors.newFixedThreadPool(4);
        lock.lock(); total++; lock.unlock();
        try { Thread.sleep(10); } catch (InterruptedException e) { }
        """;
String good = """
        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            lock.lock();
            try { total++; } finally { lock.unlock(); }
        }
        """;
System.out.println(check(bad)); // [lock() bez finally, pula bez zamknięcia, połknięte przerwanie]
System.out.println(check(good)); // []
// Nie zobaczy wyścigu ani złej kolejności blokad. Lepsze gotowe narzędzia: SpotBugs, Error Prone.`, '') },
    30: { prompt: 'Zbuduj punkt obsługi: 300 klientów przychodzi naraz, pula ma 4 wątki i 50 miejsc w kolejce, nadmiar jest od razu odrzucany. Co 25. obsługa się psuje. Policz obsłużonych, błędy i odrzuconych. Zamknij z limitem.', hint: 'ThreadPoolExecutor z ArrayBlockingQueue i AbortPolicy. Liczby mają się sumować do 300.', solution: imp(C + 'ThreadPoolExecutor', ABQ, TU, AI, C + 'RejectedExecutionException') + `record Client(int id) { }

static class Desk implements AutoCloseable {
    private final AtomicInteger threads = new AtomicInteger();
    private final ThreadPoolExecutor pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(50), task -> new Thread(task, "obsługa-" + threads.incrementAndGet()));
    final AtomicInteger served = new AtomicInteger(), failed = new AtomicInteger(), rejected = new AtomicInteger();

    void enter(Client client) {
        try {
            pool.execute(() -> serve(client));
        } catch (RejectedExecutionException e) {
            rejected.incrementAndGet(); // „spróbuj za chwilę”
        }
    }

    private void serve(Client client) {
        try {
            Thread.sleep(5);
            if (client.id() % 25 == 0) throw new IllegalStateException("klient " + client.id());
            served.incrementAndGet();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            failed.incrementAndGet();
        } catch (RuntimeException e) {
            failed.incrementAndGet(); // w prawdziwym programie także log
        }
    }

    @Override
    public void close() throws InterruptedException {
        pool.shutdown();
        if (!pool.awaitTermination(3, TimeUnit.SECONDS)) pool.shutdownNow();
    }
}

` + main(`Desk desk = new Desk();
try (desk) {
    for (int i = 0; i < 300; i++) desk.enter(new Client(i));
}
int sum = desk.served.get() + desk.failed.get() + desk.rejected.get();
System.out.println("nikt nie zginął: " + (sum == 300)); // true
System.out.println("odrzucono nadmiar: " + (desk.rejected.get() > 200)); // true, zwykle około 246
System.out.println("błędy nie zatrzymały obsługi: " + (desk.failed.get() > 0 && desk.served.get() > 40)); // true`, IE) },
  },
  quiz: {
    1: Q('C', 'Trzeba obsłużyć 10 000 krótkich zadań. Jak uruchamiać wątki?', ['new Thread() dla każdego, bo tak jest najprościej', 'Wszystko w main, wątki są zbyt groźne', 'Pula albo wątki wirtualne', 'Jeden wątek demon, który sam utworzy resztę'], 'Zwykłe wątki są drogie. Pula używa ich ponownie, a wirtualne są bardzo tanie podczas czekania.'),
    2: Q('D', 'Jak najbezpieczniej przekazać dane między wątkami?', ['Przez wspólne pole bez żadnej ochrony', 'Przez plik tymczasowy odczytywany co sekundę', 'Przez zmienną static i dłuższy sleep()', 'Przez BlockingQueue'], 'Po przekazaniu danymi zajmuje się tylko odbiorca. Ochronę ma w środku sama kolejka.'),
    3: Q('B', 'Czemu niezmienny obiekt może czytać wiele wątków bez blokady?', ['Bo Java kopiuje go dla każdego wątku', 'Bo nikt go nie zmieni w trakcie czytania', 'Bo record sam zakłada blokadę', 'Bo wątki czytają go po kolei'], 'Wyścig wymaga choć jednego zapisu. Tu po utworzeniu nie ma żadnego.'),
    4: Q('C', 'Czemu długie liczenie wykonywać przed blokadą?', ['Bo pod blokadą nie wolno mnożyć', 'Bo procesor zwalnia wewnątrz synchronized', 'Bo inni nie muszą wtedy czekać', 'Bo wynik byłby zawsze błędny'], 'Pod blokadą zostaje tylko zmiana wspólnych danych, czyli ułamek mikrosekundy.'),
    5: Q('C', 'Czemu unlock() stoi w finally?', ['Bo bez tego kod się nie skompiluje', 'Bo finally przyspiesza zwalnianie', 'Bo po wyjątku blokada też musi zostać zwolniona', 'Bo unlock() działa wyłącznie w bloku finally'], 'Bez tego jeden wyjątek zatrzymałby na zawsze wszystkich, którzy tej blokady potrzebują.'),
    6: Q('D', 'Pula nie została zamknięta. Co zobaczysz po końcu main?', ['Wyjątek w ostatniej linii', 'Automatyczne zamknięcie po minucie', 'Utratę wyników zakończonych zadań', 'Program dalej działa'], 'Wątki puli zwykle nie są demonami i czekają na nowe zadania.'),
    7: Q('D', 'Która kolejność zamykania puli jest poprawna?', ['shutdownNow(), submit(), shutdown()', 'awaitTermination(), a potem shutdown()', 'System.exit(0) i nic więcej', 'shutdown(), czekanie z limitem, shutdownNow()'], 'Najpierw szansa na dokończenie, potem przerwanie. Dla krótkich zadań wystarczy blok try.'),
    8: Q('D', 'Gdzie postawić lock.lock()?', ['W finally', 'Na końcu bloku try', 'W catch, razem z obsługą błędu', 'Tuż przed try'], 'Gdyby lock() w środku try się nie udał, finally próbowałby zwolnić blokadę, której nie masz.'),
    9: Q('C', 'Która klasa sama wstrzyma producenta, gdy odbiorca nie nadąża?', ['ArrayList', 'ConcurrentLinkedQueue, bo jest bezpieczna dla wątków', 'ArrayBlockingQueue', 'CopyOnWriteArrayList'], 'put() czeka na wolne miejsce. Kolejki bez limitu rosną aż do braku pamięci.'),
    10: Q('C', 'Czy wątki wirtualne to dobry wybór do ciężkich obliczeń?', ['Tak, są szybsze od zwykłych', 'Tak, jeśli jest ich co najmniej tysiąc', 'Nie, tu liczy się liczba rdzeni', 'Nie, bo nie potrafią mnożyć dużych liczb'], 'Do obliczeń wystarczy pula wielkości procesora albo parallel().'),
    11: Q('D', 'Od czego zacząć projekt danych dla wielu wątków?', ['Od wyboru rodzaju blokady', 'Od ustawienia priorytetów wszystkich wątków', 'Od dodania volatile do każdego pola', 'Od pytania, czy trzeba je dzielić'], 'Brak wspólnych danych usuwa cały problem. Blokada jest ostatnią z możliwości.'),
    12: Q('C', 'Co wypisze:', ['10 20', '10 10', '20 10', '20 20'], 'withPort() tworzy nowy obiekt. Stary zostaje bez zmian.', M('record Config(int port) {\n    Config withPort(int port) {\n        return new Config(port);\n    }\n}', 'Config old = new Config(10);\nConfig fresh = old.withPort(20);\nSystem.out.println(fresh.port() + " " + old.port());')),
    13: Q('C', 'Zapis pola jest pod blokadą, a odczyt bez niej. Czy to wystarczy?', ['Tak, tylko zapis może coś zepsuć', 'Tak, o ile pole ma typ int', 'Nie, odczyt też musi użyć tej samej blokady', 'Nie, trzeba dwóch różnych blokad: do odczytu i zapisu'], 'Bez tego czytający może widzieć starą wartość albo zmianę w połowie.'),
    14: Q('A', 'if (!map.containsKey(k)) map.put(k, v) na ConcurrentHashMap. Co poprawić?', ['Użyć putIfAbsent() lub computeIfAbsent()', 'Nic, mapa jest bezpieczna', 'Dodać drugie containsKey() po put()', 'Zamienić mapę na HashMap, bo jest szybsza'], 'Każda operacja osobno jest bezpieczna, ale między nimi może wejść inny wątek.'),
    15: Q('A', 'Pod blokadą wywołujesz zapytanie do banku. Co jest nie tak?', ['Wszyscy czekają na cudzą sieć', 'Bank odrzuca wywołania z synchronized', 'Nic, blokada chroni przelew', 'Zapytanie wykona się dwa razy'], 'Gdy bank zwolni do 10 sekund, stanie cały sklep. Sieć i pliki trzymaj poza blokadą.'),
    16: Q('C', 'Co znaczy zasada „nie wołaj cudzego kodu z włączoną blokadą”?', ['Nie używaj bibliotek w programie wielowątkowym', 'Nie kopiuj kodu z internetu', 'Słuchacza wołaj dopiero po jej zwolnieniu', 'Blokadę przekazuj zawsze jako argument metody'], 'Nie wiesz, co on zrobi. Może wziąć inną blokadę i doprowadzić do zakleszczenia.'),
    17: Q('D', 'Dwa wątki potrzebują blokad A i B. Jak uniknąć zakleszczenia?', ['Dać wątkom różne priorytety', 'Zwalniać blokady przed użyciem danych', 'Dodać trzecią blokadę C bez żadnych zasad', 'Zawsze brać je w tej samej kolejności'], 'Wtedy nie powstanie kółko, w którym każdy trzyma coś, czego chce drugi.'),
    18: Q('A', 'Jak ustalić kolejność blokad przy przelewie z konta na konto?', ['Według numeru konta', 'Najpierw konto, z którego wychodzą pieniądze', 'Losowo, żeby było sprawiedliwie', 'Według wysokości salda w tej chwili'], '„Z” i „na” zamieniają się miejscami przy przelewie w drugą stronę. Numer jest stały.'),
    19: Q('A', 'Co wypisze:', ['[a]', '[a, b]', '[b]', 'UnsupportedOperationException'], 'Record zrobił własną kopię, więc późniejsza zmiana listy go nie dotyczy.', M('record Order(List<String> items) {\n    Order {\n        items = List.copyOf(items);\n    }\n}', 'List<String> basket = new ArrayList<>(List.of("a"));\nOrder order = new Order(basket);\nbasket.add("b");\nSystem.out.println(order.items());')),
    20: Q('D', 'Ustawienia (host i port) zmieniają się w trakcie pracy. Jak je trzymać?', ['Dwa zwykłe pola i settery', 'Dwa osobne pola volatile', 'W pliku czytanym przy każdym żądaniu', 'Niezmienny obiekt podmieniany w całości'], 'Czytający dostaje zawsze pasującą parę. Dwa osobne pola pozwalają zobaczyć mieszankę.'),
    21: Q('D', 'Kod pobiera config.get().host(), a linię dalej config.get().port(). Jaki błąd?', ['Żaden, get() jest bezpieczne', 'get() można wywołać tylko raz w programie', 'port() wykona się przed host()', 'Między wywołaniami ustawienia mogły się zmienić'], 'Pobierz obiekt raz do zmiennej lokalnej i z niej czytaj oba pola.'),
    22: Q('B', 'Co to jest record z polem ArrayList bez kopiowania?', ['W pełni niezmienny obiekt', 'Obiekt, którego listę nadal można zmienić', 'Błąd kompilacji', 'Obiekt bezpieczny, bo pola recordu są final'], 'final pilnuje tylko tego, na którą listę wskazuje pole. Zawartości nie chroni.'),
    23: Q('A', 'Czym jest zmienna lokalna metody dla innych wątków?', ['Niewidoczna, więc bezpieczna', 'Wspólna, gdy wątki wołają tę samą metodę', 'Chroniona przez ukrytą blokadę', 'Widoczna, jeśli ma tę samą nazwę'], 'Każde wywołanie ma własną. Uważaj tylko, gdy obiekt z niej przekazujesz dalej.'),
    24: Q('D', 'Cztery wątki sumują po ćwiartce tablicy. Jak połączyć wyniki najprościej?', ['Wspólne pole long i ++ w każdym kroku', 'Cztery blokady i jedna zmienna', 'Plik z czterema liniami', 'Każdy zwraca część, a dodaje je jeden wątek'], 'Zero wspólnych zmiennych i zero czekania w trakcie liczenia.'),
    25: Q('A', 'Co wypisze:', ['55', '45', '10', '0'], 'Dwa zadania zwracają 15 i 40, a dodaje je main.', M('static int sum(int from, int to) {\n    int result = 0;\n    for (int i = from; i <= to; i++) result += i;\n    return result;\n}', 'try (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    Future<Integer> first = pool.submit(() -> sum(1, 5));\n    Future<Integer> second = pool.submit(() -> sum(6, 10));\n    System.out.println(first.get() + second.get());\n}')),
    26: Q('D', 'Prosty licznik odwiedzin z wielu wątków. Co wybrać?', ['int i synchronized w całej klasie sklepu', 'volatile int i operator ++', 'ArrayList, do której dodajesz jedynki', 'AtomicInteger albo LongAdder'], 'volatile nie łączy odczytu i zapisu w jedno, więc ++ dalej gubi zmiany.'),
    27: Q('D', 'Kiedy LongAdder jest lepszy niż AtomicLong?', ['Gdy liczysz do dziesięciu', 'Gdy potrzebujesz kolejnych numerów faktur', 'Gdy program ma jeden wątek', 'Gdy bardzo wiele wątków ciągle dodaje'], 'Rozkłada dodawanie na kilka komórek. Do numerów się nie nadaje, bo nie zwraca nowej wartości.'),
    28: Q('B', 'Dwa liczniki, które nie muszą do siebie pasować. Ile blokad?', ['Zawsze jedna dla całej klasy', 'Mogą być dwie osobne', 'Zero, bo liczniki są małe', 'Tyle, ile wątków w programie'], 'Wątki używające różnych liczników nie będą na siebie czekać.'),
    29: Q('D', 'Stan magazynu i suma zamówienia muszą się zgadzać. Ile blokad?', ['Dwie, po jednej na pole', 'Żadnej, wystarczy volatile przy obu polach', 'Trzy, by było bezpieczniej', 'Jedna wspólna dla obu'], 'Zmiana obu pól ma być jedną całością. Przy dwóch blokadach ktoś zobaczy połowę zmiany.'),
    30: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'IllegalMonitorStateException'], 'finally zwolniło blokadę mimo wyjątku.', M('', 'ReentrantLock lock = new ReentrantLock();\ntry {\n    lock.lock();\n    try {\n        throw new IllegalStateException();\n    } finally {\n        lock.unlock();\n    }\n} catch (IllegalStateException e) {\n    System.out.println(lock.isLocked());\n}')),
    31: Q('B', 'Zadania w puli rzucają wyjątki, a log milczy. Jaka zasada została złamana?', ['Pula musi mieć jeden wątek', 'Każdy błąd ma ktoś zobaczyć', 'Zadania nie mogą rzucać wyjątków', 'Log musi być pisany z wątku głównego'], 'submit() chowa wyjątek w Future. Sprawdź je albo zapisz błąd w samym zadaniu.'),
    32: Q('D', 'Które czekanie jest dobrze napisane na serwerze?', ['future.get()', 'thread.join()', 'while (!done) { }', 'future.get(2, TimeUnit.SECONDS)'], 'Bez limitu jeden wolny serwis potrafi zatrzymać wszystkie wątki.'),
    33: Q('C', 'Po przekroczeniu limitu get() rzuca TimeoutException. Co z zadaniem?', ['Kończy się samo', 'Zaczyna się od nowa', 'Pracuje dalej, więc wywołaj cancel(true)', 'Zostaje przeniesione do innego wątku puli'], 'Limit dotyczy tylko Twojego czekania. Zadanie nic o nim nie wie.'),
    34: Q('A', 'Skąd wziąć rozmiar puli dla obliczeń?', ['Z liczby rdzeni', 'Z liczby klientów w sklepie', 'Im więcej, tym lepiej', 'Zawsze 10, bo tak jest w przykładach'], 'availableProcessors(). Więcej wątków tylko dokłada przełączanie.'),
    35: Q('B', 'Co wypisze:', ['4', '2', '1', '20'], 'Pula z dwoma wątkami nie uruchomi więcej niż dwóch zadań naraz.', M('', 'AtomicInteger now = new AtomicInteger(), most = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    for (int i = 0; i < 20; i++) {\n        pool.submit(() -> {\n            most.accumulateAndGet(now.incrementAndGet(), Math::max);\n            Thread.sleep(10);\n            return now.decrementAndGet();\n        });\n    }\n}\nSystem.out.println(most.get());')),
    36: Q('D', 'Czemu kolejka puli powinna mieć limit?', ['Bo Java ogranicza kolejki do 100 miejsc', 'Bo krótsza kolejka przyspiesza zadania', 'Bo bez limitu zadania mieszają się ze sobą', 'Bo przy nadmiarze zabraknie pamięci'], 'newFixedThreadPool() ma kolejkę bez limitu. Na serwerze użyj ThreadPoolExecutor z ArrayBlockingQueue.'),
    37: Q('B', 'Serwer jest przeciążony. Co jest lepsze dla klientów?', ['Przyjąć wszystkich i odpowiadać po minucie', 'Szybko odmówić nadmiarowi', 'Tworzyć nowe wątki bez ograniczeń', 'Zatrzymać serwer, aż zrobi się spokojniej'], 'Część dostanie dobrą obsługę, a reszta jasną informację. Inaczej źle mają wszyscy.'),
    38: Q('A', 'Czemu „u mnie działa” to za mało przy wątkach?', ['Wyścig zależy od czasu i sprzętu', 'Komputer programisty jest zawsze wolniejszy', 'Testy nie mogą używać wątków', 'Żadna, jeśli kod uruchomiono dwa razy'], 'Na serwerze z 32 rdzeniami ten sam błąd może się pojawić po minucie.'),
    39: Q('B', 'Co wypisze:', ['1 1', '1 2', '2 2', '2 1'], 'merge() dodaje jako jedna operacja: raz do „a”, dwa razy do „b”.', M('', 'Map<String, Integer> votes = new ConcurrentHashMap<>();\nfor (String name : List.of("a", "b", "b")) votes.merge(name, 1, Integer::sum);\nSystem.out.println(votes.get("a") + " " + votes.get("b"));')),
    40: Q('A', 'Klasa trzyma wspólną mapę w prywatnym polu i ma metodę getMap(). Co jest nie tak?', ['Każdy może zmienić mapę z pominięciem blokady', 'Mapa musi być publiczna', 'Metody get nie działają w wątkach', 'Nic, prywatne pole wystarcza do ochrony'], 'Zwróć kopię przez Map.copyOf() albo udostępnij metody, które robią konkretną rzecz.'),
    41: Q('B', 'Na jakim obiekcie robić synchronized?', ['Na napisie "lock"', 'Na prywatnym polu final Object', 'Na nowym obiekcie tworzonym w metodzie', 'Na zmiennym polu, które czasem podmieniasz'], 'Napis może być wspólny z cudzym kodem, a nowy obiekt nikogo nie zatrzyma.'),
    42: Q('D', 'synchronized (new Object()) { count++; } Co to chroni?', ['Pole count', 'Całą klasę', 'Tylko odczyt count', 'Nic'], 'Każdy wątek ma inną blokadę, więc nikt na nikogo nie czeka.'),
    43: Q('C', 'Przeglądasz kod: lock.lock(); save(); lock.unlock(); Co napiszesz?', ['„Zamień na dwie blokady”', '„Dodaj volatile do save()”', '„Dodaj try/finally, save() może rzucić wyjątek”', '„Dobrze, zostaw, metoda save() jest przecież krótka”'], 'Długość metody nie ma znaczenia. Wystarczy jeden wyjątek i blokada zostaje na zawsze.'),
    44: Q('C', 'Co wypisze:', ['0', '3', '6', '1'], 'Odbiorca trzyma sumę we własnej zmiennej i dostaje dane tylko przez kolejkę.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(1);\ntry (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> sum = pool.submit(() -> {\n        int total = 0;\n        for (int i = 0; i < 3; i++) total += queue.take();\n        return total;\n    });\n    for (int i = 1; i <= 3; i++) queue.put(i);\n    System.out.println(sum.get());\n}')),
    45: Q('D', 'SimpleDateFormat jako wspólne pole static. Co grozi?', ['Nic, bo static jest bezpieczne', 'Błąd kompilacji', 'Tylko wolniejsze działanie', 'Złe daty lub wyjątki przy wielu wątkach'], 'W środku trzyma zmieniane dane. DateTimeFormatter jest niezmienny i wolno go dzielić.'),
    46: Q('B', 'Skąd wiadomo, czy klasę z biblioteki wolno dzielić między wątki?', ['Po nazwie pakietu', 'Z dokumentacji klasy', 'Każdą wolno, jeśli jest w Javie', 'Po liczbie metod oznaczonych jako public'], 'Szukaj słów „thread-safe” i „immutable”. Gdy nic nie napisano, załóż, że nie wolno.'),
    47: Q('A', 'Piszesz klasę bezpieczną dla wątków. Co dopisać w jej opisie?', ['Że jest bezpieczna i co chroni jej dane', 'Nic, widać to z kodu', 'Listę wątków, które jej używają', 'Datę ostatniego testu wydajności'], 'Następna osoba musi wiedzieć, której blokady użyć przy nowej metodzie.'),
    48: Q('C', 'Kod z pętlą while (!ready) { } czeka na inny wątek. Co zaproponujesz?', ['Dodać println w środku pętli', 'Zwiększyć priorytet czekającego', 'CountDownLatch albo Future', 'Skrócić nazwę zmiennej ready'], 'Pusta pętla zajmuje cały rdzeń, a bez volatile może się nigdy nie skończyć.'),
    49: Q('D', 'Thread.sleep(1000), „żeby drugi wątek zdążył”. Co jest złego?', ['sleep() przyjmuje sekundy', 'sleep() zatrzymuje oba wątki', 'Nic, sekunda wystarcza każdemu wątkowi', 'Raz będzie za krótko, a zwykle za długo'], 'Czekaj na zdarzenie, a nie na czas: join(), Future.get(), CountDownLatch.'),
    50: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'TimeoutException'], 'Nikt nie zmniejszył zatrzasku, więc po 50 ms await() oddaje false.', M('', 'CountDownLatch latch = new CountDownLatch(1);\nSystem.out.println(latch.await(50, TimeUnit.MILLISECONDS));')),
    51: Q('B', 'Ile zadań naraz wysyłać do bazy z 10 połączeniami?', ['Bez ograniczeń, baza sama poczeka', 'Około 10', 'Dokładnie jedno', 'Tyle, ile rdzeni ma komputer klienta'], 'Reszta i tak czekałaby na połączenie. Ogranicz pulą połączeń lub semaforem.'),
    52: Q('A', 'Która klasa zwykle nie potrzebuje żadnej ochrony?', ['Taka, która nie ma pól', 'Taka, która ma tylko jedno pole int', 'Taka, która ma krótkie metody', 'Taka, która ma wszystkie pola static'], 'Nie ma danych, więc nie ma czego psuć. Takie są np. zwykłe usługi, które tylko liczą z argumentów.'),
    53: Q('A', 'Usługa w Springu ma pole currentUser ustawiane w każdym żądaniu. Co się stanie?', ['Klienci zobaczą cudze dane', 'Spring utworzy osobny obiekt dla każdego', 'Nic, pole jest prywatne', 'Żądania ustawią się w kolejkę'], 'Usługa jest jedna dla wszystkich wątków. Użytkownika przekazuj jako argument.'),
    54: Q('D', 'Co wypisze:', ['[1, 2, 3]', '[1, 2]', 'ConcurrentModificationException', 'UnsupportedOperationException'], 'List.copyOf() daje listę, której nie da się zmienić.', M('', 'List<Integer> list = List.copyOf(List.of(1, 2));\ntry {\n    list.add(3);\n    System.out.println(list);\n} catch (RuntimeException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    55: Q('D', 'Lista słuchaczy: częste czytanie, rzadkie zmiany. Co wybrać?', ['ArrayList bez ochrony', 'Vector i pętlę po indeksach', 'Plik z nazwami słuchaczy', 'CopyOnWriteArrayList'], 'Czytający nie czekają, bo zmiana robi nową kopię. Przy częstych zmianach byłoby to drogie.'),
    56: Q('B', 'Czemu Collections.synchronizedList() nie wystarcza do przejścia pętlą?', ['Bo lista zmienia kolejność', 'Bo pętla to wiele osobnych operacji', 'Bo pętla for działa tylko dla tablic', 'Bo synchronizedList() blokuje listę na zawsze'], 'Na czas pętli trzeba wziąć blokadę listy samemu albo zrobić kopię.'),
    57: Q('D', 'Kiedy warto dodać wątki do programu?', ['Zawsze, bo procesory mają wiele rdzeni', 'Gdy kod jest nieczytelny', 'Gdy metoda ma ponad sto linii', 'Gdy pomiar pokazał, że jest co robić naraz'], 'Wątki dodają trudne błędy. Bez zysku to sam koszt.'),
    58: Q('D', 'Czy krótka blokada zawsze oznacza szybki program?', ['Tak, zawsze', 'Tak, jeśli to synchronized', 'Nie, bo blokady nie mają wpływu na czas', 'Nie, gdy wątki biorą ją miliony razy'], 'Przy ciągłej walce o jedną blokadę lepiej zmienić podział danych, niż skracać ją dalej.'),
    59: Q('A', 'Co wypisze:', ['1', '10', '0', '2'], 'computeIfAbsent() tworzy wartość tylko przy pierwszym wywołaniu.', M('', 'AtomicInteger created = new AtomicInteger();\nMap<String, Integer> map = new ConcurrentHashMap<>();\nfor (int i = 0; i < 10; i++) map.computeIfAbsent("bank", name -> created.incrementAndGet());\nSystem.out.println(created.get());')),
    60: Q('B', 'Co powinno się dziać wewnątrz computeIfAbsent()?', ['Długie pobieranie z sieci', 'Krótka praca, bez zmieniania tej samej mapy', 'Usuwanie innych kluczy z tej mapy', 'Czekanie na inny wątek, który używa mapy'], 'Na czas wywołania część mapy jest zablokowana. Dla wolnej pracy zapisz w mapie CompletableFuture.'),
    61: Q('B', 'Jak nazwać wątki puli i po co?', ['Nie trzeba, numery wystarczą', 'Według zadania, by log i zrzut były czytelne', 'Imionami programistów zespołu', 'Losowo, żeby nazwy się nie powtarzały'], '„platnosci-3” prowadzi prosto do kodu. „pool-7-thread-3” nie mówi nic.'),
    62: Q('C', 'Ile osobnych pul powinna mieć aplikacja?', ['Nową na każde żądanie', 'Tyle, ile klas', 'Kilka, po jednej na rodzaj pracy', 'Zawsze dokładnie jedną do wszystkiego'], 'Wolny bank nie zajmie wtedy wątków wysyłki maili. Pule twórz raz, przy starcie.'),
    63: Q('D', 'Zadanie w puli czeka na wynik innego zadania z tej samej puli. Co grozi?', ['Podwójny wynik', 'Zbyt szybkie zakończenie', 'Nic, pula sama doda wątek', 'Wszystkie wątki czekają, a potrzebne zadanie stoi w kolejce'], 'Rozdziel pule albo połącz kroki przez CompletableFuture bez czekania.'),
    64: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'Pierwszy zmienia false na true, a drugi już zastaje true.', M('', 'AtomicBoolean started = new AtomicBoolean();\nSystem.out.print(started.compareAndSet(false, true) + " ");\nSystem.out.println(started.compareAndSet(false, true));')),
    65: Q('B', 'Co powinno być w teście kodu wielowątkowego?', ['Jeden wątek i jedno wywołanie', 'Wspólny start, wiele powtórzeń i sprawdzenie sumy', 'Tylko sprawdzenie, czy nie ma wyjątku', 'Długi sleep() zamiast sprawdzania wyniku'], 'Szukasz rzadkiego zderzenia, więc dawaj mu jak najwięcej okazji. I ustaw limit czasu testu.'),
    66: Q('C', 'Test wielowątkowy przeszedł 1000 razy. Co wiadomo?', ['Że kod jest poprawny', 'Że błąd jest w teście', 'Że błędu nie znaleziono', 'Że program zadziała tak samo na każdym komputerze'], 'Dowodem jest rozumowanie: co jest wspólne i co to chroni. Test tylko pomaga.'),
    67: Q('B', 'Jakim narzędziem dokładniej sprawdzać małe, trudne klasy współbieżne?', ['Kalkulatorem', 'jcstress', 'Edytorem tekstu', 'Poleceniem javac z opcją -version'], 'Uruchamia fragmenty w milionach układów i zlicza wyniki. SpotBugs szuka znanych wzorców błędów.'),
    68: Q('A', 'Pole jest zapisywane raz, w konstruktorze. Co dopisać?', ['final', 'volatile i synchronized', 'static', 'transient, żeby inne wątki go nie widziały'], 'Inne wątki na pewno zobaczą gotową wartość, a nikt jej przypadkiem nie zmieni.'),
    69: Q('B', 'Konstruktor uruchamia wątek, który używa this. Co jest złe?', ['Konstruktor nie może tworzyć wątków', 'Wątek może zobaczyć obiekt jeszcze niegotowy', 'Wątek dostanie kopię obiektu', 'Wątek będzie działał dwa razy wolniej'], 'Uruchom go w osobnej metodzie start(), gdy obiekt jest już w całości zbudowany.'),
    70: Q('A', 'Co wypisze:', ['30', '10', '20', '0'], 'Dodawanie jest pod blokadą, a main czyta sumę dopiero po zamknięciu puli.', M('static int total;\nstatic final Object LOCK = new Object();\n\nstatic void add(int price) {\n    synchronized (LOCK) {\n        total += price;\n    }\n}', 'try (ExecutorService pool = Executors.newFixedThreadPool(3)) {\n    for (int i = 0; i < 3; i++) pool.execute(() -> add(10));\n}\nSystem.out.println(total);')),
    71: Q('D', 'Czemu lepiej ConcurrentHashMap niż HashMap z własną blokadą?', ['Bo ma więcej metod w nazwie', 'Bo przechowuje dane na dysku', 'Bo pozwala na klucze null', 'Bo ochrona jest gotowa, sprawdzona i szybsza'], 'Wiele wątków może jej używać naraz. Kluczy null akurat nie przyjmuje.'),
    72: Q('C', 'Kiedy mimo to potrzebna jest własna blokada?', ['Przy każdej zmianie mapy', 'Gdy mapa ma ponad 1000 kluczy', 'Gdy kilka struktur ma się zmienić razem', 'Nigdy, bo ConcurrentHashMap zastępuje wszystkie blokady'], 'Na przykład mapa zamówień i lista kolejności. Gotowa klasa chroni tylko siebie.'),
    73: Q('A', 'Metoda łapie InterruptedException, żeby „kompilator nie marudził”. Co powinna zrobić?', ['Przywrócić znacznik i skończyć albo przekazać wyjątek', 'Zostawić pusty catch z komentarzem', 'Wypisać „ups” i czekać dalej', 'Zamienić sleep() na pustą pętlę'], 'Bez tego wątku nie da się grzecznie zatrzymać, a zamykanie programu trwa.'),
    74: Q('A', 'Które rozwiązanie jest najprostsze i poprawne dla pobrania 3 cen naraz?', ['invokeAll() i zsumowanie wyników', 'Trzy wątki, wspólne pole i sleep(2000)', 'Własna pula napisana na wait() i notify()', 'Trzy wątki i trzy zagnieżdżone blokady'], 'Mniej własnego kodu to mniej miejsc na błąd.'),
    75: Q('A', 'Co wypisze:', ['60', '0', '30', '10'], 'invokeAll() czeka na wszystkie zadania i oddaje ich wyniki.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(3)) {\n    int sum = 0;\n    List<Callable<Integer>> prices = List.of(() -> 10, () -> 20, () -> 30);\n    for (Future<Integer> price : pool.invokeAll(prices)) sum += price.get();\n    System.out.println(sum);\n}')),
    76: Q('C', 'Kiedy użyć parallel() w strumieniu?', ['Przy pobieraniu stron z sieci', 'Przy liście dziesięciu elementów', 'Przy długich, niezależnych obliczeniach', 'Zawsze, gdy lista ma więcej niż jeden element'], 'Używa wspólnej puli o wielkości procesora. Czekanie na sieć by ją zapchało.'),
    77: Q('A', 'W parallel().forEach(list::add) z ArrayList giną elementy. Jak poprawić?', ['Zebrać wynik przez toList()', 'Dodać sleep() w środku', 'Zwiększyć pojemność ArrayList', 'Wywołać parallel() dwa razy'], 'Strumień sam bezpiecznie łączy części. Nie zmieniaj w nim wspólnych zmiennych.'),
    78: Q('B', 'Co robi za długa kolejka zadań z czasem odpowiedzi?', ['Nic, liczy się tylko czas zadania', 'Wydłuża go o czas czekania w kolejce', 'Skraca, bo zadania idą paczkami', 'Dzieli go przez liczbę wątków'], '100 zadań po 50 ms przed Tobą w puli 5 wątków to sekunda czekania, zanim zaczniesz.'),
    79: Q('A', 'Co wypisze:', ['odrzucone 2', 'odrzucone 0', 'odrzucone 4', 'odrzucone 1'], 'Jedno zadanie działa, jedno czeka w kolejce, a dwa się nie mieszczą.', M('', 'CountDownLatch end = new CountDownLatch(1);\nThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1));\nint rejected = 0;\nfor (int i = 0; i < 4; i++) {\n    try {\n        pool.submit(() -> {\n            end.await();\n            return null;\n        });\n    } catch (RejectedExecutionException e) {\n        rejected++;\n    }\n}\nend.countDown();\npool.shutdown();\nSystem.out.println("odrzucone " + rejected);')),
    80: Q('C', 'Czemu w log dopisywać numer zamówienia, a nie tylko nazwę wątku?', ['Bo nazwa wątku jest tajna', 'Bo numer jest krótszy', 'Bo jeden wątek obsługuje kolejno wiele zamówień', 'Bo wątki zmieniają nazwę przy każdym wpisie'], 'Po numerze zbierzesz całą historię sprawy, nawet gdy przeszła przez kilka pul.'),
    81: Q('B', 'Dwa rozwiązania są równie szybkie: jedno z trzema blokadami, drugie z kolejką. Które wybrać?', ['Z blokadami, bo daje większą kontrolę', 'Z kolejką, bo łatwiej je sprawdzić', 'Oba naraz, dla pewności', 'To, które ma więcej linii kodu'], 'Prostszy kod łatwiej zrozumieć za rok. Przy wątkach czytelność to bezpieczeństwo.'),
    82: Q('C', 'Co wypisze:', ['2', '3', '4', '1'], 'Zbiór pomija powtórki, więc zostają cztery nazwy: a, b, c i d.', M('', 'Set<String> seen = ConcurrentHashMap.newKeySet();\ntry (ExecutorService pool = Executors.newFixedThreadPool(4)) {\n    for (String name : List.of("a", "b", "a", "c", "d", "b")) pool.execute(() -> seen.add(name));\n}\nSystem.out.println(seen.size());')),
    83: Q('A', 'Kod ma synchronized na każdej metodzie „na wszelki wypadek”. Co powiesz?', ['Trzeba wiedzieć, co chroni, inaczej to zgadywanie', 'Świetnie, więcej blokad to większe bezpieczeństwo', 'Trzeba dodać jeszcze volatile', 'Trzeba dopisać synchronized także do konstruktora'], 'Sekwencja dwóch takich metod dalej nie jest całością, a wątki niepotrzebnie czekają.'),
    84: Q('D', 'if (konto.saldo() >= 100) konto.wyplac(100), obie metody synchronized. Czy to bezpieczne?', ['Tak, bo obie mają blokadę', 'Tak, jeśli saldo jest dodatnie', 'Nie, bo brakuje volatile', 'Nie, ktoś może wypłacić między nimi'], 'Sprawdzenie i wypłatę połącz w jedną metodę, np. boolean wyplacJesliMozna(100).'),
    85: Q('A', 'Co wypisze:', ['true false 20', 'true true -60', 'false false 100', 'true false 100'], 'Pierwsza wypłata zostawia 20, a druga jest odrzucona w tej samej metodzie.', M('static int balance = 100;\n\nstatic synchronized boolean withdraw(int amount) {\n    if (balance < amount) return false;\n    balance -= amount;\n    return true;\n}', 'System.out.println(withdraw(80) + " " + withdraw(80) + " " + balance);')),
    86: Q('C', 'Kiedy ReadWriteLock ma sens?', ['Przy samych zapisach', 'Zawsze zamiast synchronized', 'Przy wielu długich odczytach i rzadkich zapisach', 'Przy jednym wątku, który czyta i zapisuje'], 'Czytający mogą wejść razem. Przy krótkich odczytach zysk zjada obsługa samej blokady.'),
    87: Q('C', 'Pomiar pokazał, że wątki 80% czasu czekają na jedną blokadę. Co najpierw?', ['Podwoić liczbę wątków', 'Zwiększyć priorytet czekających', 'Sprawdzić, co niepotrzebnie jest w jej środku', 'Zamienić synchronized na ReentrantLock i zakończyć pracę'], 'Najczęściej to sieć, plik albo logowanie. Potem rozważ podział danych.'),
    88: Q('A', 'Co z kodem, który celowo łamie zasadę?', ['Opisz w komentarzu, czemu to bezpieczne', 'Nic, zespół się domyśli', 'Usuń testy, bo i tak nie przejdą', 'Zakaż innym otwierania pliku'], 'Zasady mają wyjątki. Bez wyjaśnienia ktoś „naprawi” kod albo skopiuje go w złe miejsce.'),
    89: Q('C', 'Co wypisze:', ['sklep 8080', 'test 443', 'sklep 443', 'test 8080'], 'Referencja została podmieniona na cały nowy obiekt.', M('record Config(String host, int port) { }', 'AtomicReference<Config> current = new AtomicReference<>(new Config("test", 8080));\ncurrent.set(new Config("sklep", 443));\nConfig config = current.get();\nSystem.out.println(config.host() + " " + config.port());')),
    90: Q('A', 'Usługa ma działać na dwóch serwerach. Czy synchronized ochroni stan magazynu?', ['Nie, działa tylko w jednym programie', 'Tak, jeśli serwery mają tę samą wersję Javy', 'Tak, jeśli pole jest static', 'Nie, bo synchronized działa tylko w testach'], 'Wspólny stan jest w bazie i tam trzeba go chronić, np. UPDATE … WHERE stan >= 1.'),
    91: Q('B', 'Kiedy sprawdzać listę zasad?', ['Dopiero po awarii', 'Przy każdej zmianie, która dotyka wątków', 'Raz w roku, przy większym porządkowaniu', 'Tylko przy kodzie napisanym przez nowe osoby'], 'Znalezienie wyścigu przy czytaniu zajmuje minuty, a po wdrożeniu często dni.'),
    92: Q('B', 'Co najpierw wyszukasz w kodzie przy przeglądzie?', ['Długie nazwy metod', 'Pola zmieniane i używane przez kilka wątków', 'Liczbę importów', 'Komentarze napisane wielkimi literami'], 'Szczególnie static i pola usług tworzonych raz na cały program.'),
    93: Q('D', 'Co wypisze:', ['wynik', 'null', 'wynik, a potem błąd', 'za długo'], 'get() z limitem rzuca wyjątek, gdy zadanie nie zdąży. cancel(true) je zatrzymuje.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<String> future = pool.submit(() -> {\n        Thread.sleep(10_000);\n        return "wynik";\n    });\n    try {\n        System.out.println(future.get(50, TimeUnit.MILLISECONDS));\n    } catch (TimeoutException e) {\n        future.cancel(true);\n        System.out.println("za długo");\n    }\n}')),
    94: Q('C', 'Czemu wait() zawsze stoi w pętli while, a nie w if?', ['Bo if nie działa w synchronized', 'Bo pętla przyspiesza budzenie', 'Bo po obudzeniu warunek może być już nieprawdą', 'Bo wait() trzeba wywołać co najmniej dwa razy'], 'Ktoś mógł zabrać element wcześniej. Najlepiej jednak wziąć BlockingQueue i nie pisać tego samemu.'),
    95: Q('C', 'Które zdanie o double-checked locking jest prawdziwe?', ['Działa bez żadnych dodatków', 'Jest zalecane dla każdego pola', 'Wymaga volatile, a zwykle są prostsze sposoby', 'Działa tylko wtedy, gdy obiekt tworzy wątek główny'], 'Prostsze: pole static final, klasa pomocnicza albo computeIfAbsent().'),
    96: Q('B', 'Co wypisze:', ['b a', 'a b', 'a', 'b'], 'Pula z jednym wątkiem wykonuje zadania po kolei.', M('', 'try (ExecutorService pool = Executors.newSingleThreadExecutor()) {\n    pool.execute(() -> System.out.print("a "));\n    pool.execute(() -> System.out.println("b"));\n}')),
    97: Q('C', 'Dane zmienia zawsze jeden wątek, a inni proszą go przez kolejkę. Co to daje?', ['Większe zużycie pamięci bez korzyści', 'Konieczność dodania ReadWriteLock', 'Dane bez blokad, bo zmienia je tylko on', 'Gwarancję, że prośby wykonają się równolegle'], 'Tak działają okna programów i wiele serwerów. Pilnuj, by ten wątek nigdy długo nie czekał.'),
    98: Q('B', 'Program jest poprawny, ale za wolny. W jakiej kolejności działać?', ['Usunąć blokady, potem sprawdzić, czy działa', 'Zmierzyć, znaleźć wąskie gardło, zmienić jedno miejsce', 'Dodać wątki w każdej metodzie', 'Przepisać wszystko na wątki wirtualne i zobaczyć'], 'Zgadywanie zwykle poprawia miejsce, które nie miało znaczenia.'),
    99: Q('A', 'Który zestaw najlepiej opisuje dobrą pulę na serwerze?', ['Nazwa, limit wątków, limit kolejki, zamykanie', 'Bez limitu, bez nazwy, za to szybka', 'Jeden wątek i kolejka bez końca', 'Nowa pula dla każdego klienta, zamykana ręcznie'], 'Każdy z tych elementów chroni przed inną awarią: chaosem w logach, brakiem pamięci, wiszącym programem.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Więcej blokad to bezpieczniejszy program', 'Nie dziel, nie zmieniaj, a jeśli musisz, chroń krótko', 'Wątki dodaje się na końcu, gdy zostanie czas', 'Dobre testy zastępują myślenie o wspólnych danych'], 'Do tego limit przy każdym czekaniu i zamknięcie dla wszystkiego, co uruchamiasz.'),
  },
  grafiki: [
    { plik: 'q-kopia', pytania: [19, 22, 40], svg: ['warstwy', { title: 'Czy ten obiekt na pewno się nie zmieni?',
      alt: 'record z ArrayList: można zmienić. Z List.copyOf i zwykłymi osobami: można zmienić osobę. Z recordami w środku: nie.',
      rows: [{ name: 'record + ArrayList', desc: 'kto ma tę listę, ten coś do niej doda', tag: 'zmienny', tone: 'no' }, { name: '+ List.copyOf()', desc: 'lista stała, ale osoba w środku ma setter', tag: 'częściowo', tone: 'host' }, { name: '+ record w środku', desc: 'niezmienne są wszystkie poziomy', tag: 'bezpieczny', tone: 'ok' }], note: 'Sprawdzaj w głąb, a nie tylko pierwszy poziom.' }] },
    { plik: 'q-dwa-kroki', pytania: [14, 84], svg: ['przeplyw', { title: 'Saldo 100, dwie wypłaty po 100',
      alt: 'A sprawdza, B sprawdza, A wypłaca, B wypłaca, saldo minus 100.',
      steps: [{ code: 'A: saldo?', lines: ['100, więc', 'można'], tone: 'net' }, { code: 'B: saldo?', lines: ['też 100,', 'też można'], tone: 'vio' }, { code: 'A: −100', lines: ['zostaje', '0'], tone: 'host' }, { code: 'B: −100', lines: ['zostaje', '−100'], tone: 'no' }],
      note: 'Każda metoda miała blokadę. Zabrakło jednej na oba kroki.' }] },
    { plik: 'q-blokada', pytania: [4, 15, 87], svg: ['warstwy', { title: '4 wątki, każdy 5 razy liczy 10 ms',
      alt: 'Liczenie pod blokadą: 200 ms. Liczenie przed blokadą: 50 ms.',
      rows: [{ name: 'pod blokadą', desc: 'liczy jeden, trzech czeka', tag: '200 ms', tone: 'no' }, { name: 'przed blokadą', desc: 'liczą wszyscy, czekają tylko na dodanie', tag: '50 ms', tone: 'ok' }], note: 'Suma ta sama, a czas czterokrotnie krótszy.' }] },
    { plik: 'q-kolejnosc', pytania: [17, 18], svg: ['warstwy', { title: 'Przelewy 1 → 2 i 2 → 1 w tej samej chwili',
      alt: 'Kolejność z, na: wątki biorą 1 i 2, zakleszczenie. Kolejność według numeru: oba zaczynają od 1.',
      rows: [{ name: 'najpierw „z”', desc: 'jeden trzyma konto 1, drugi konto 2, obaj czekają', tag: 'zakleszczenie', tone: 'no' }, { name: 'najpierw mniejszy nr', desc: 'obaj zaczynają od konta 1, drugi grzecznie czeka', tag: 'działa', tone: 'ok' }], note: 'Stała kolejność nie pozwala zamknąć kółka.' }] },
    { plik: 'q-pula', pytania: [36, 37, 79, 99], svg: ['warstwy', { title: 'Dobra pula na serwerze',
      alt: 'Nazwa pomaga w logach, limit wątków chroni procesor, limit kolejki pamięć, zamykanie kończy program.',
      rows: [{ name: 'nazwa wątków', desc: 'w logu widać, kto zawiódł', tag: 'platnosci-3', tone: 'net' }, { name: 'limit wątków', desc: 'baza i procesor nie dostaną za dużo', tag: '8', tone: 'ok' }, { name: 'limit kolejki', desc: 'nadmiar od razu dostaje odmowę', tag: '200', tone: 'host' }, { name: 'zamykanie', desc: 'program kończy się w ustalonym czasie', tag: '20 s', tone: 'vio' }], note: 'Liczby dobierz pomiarem do swojego serwera.' }] },
  ],
};
