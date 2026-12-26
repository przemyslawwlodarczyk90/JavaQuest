// 05/33 Watki wirtualne
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', AI = C + 'atomic.AtomicInteger', CF = C + 'CompletableFuture', MAP = 'util.Map', CHM = C + 'ConcurrentHashMap', SEM = C + 'Semaphore', FU = C + 'Future', SET = 'util.Set', EE = C + 'ExecutionException', CDL = C + 'CountDownLatch', TF = C + 'ThreadFactory', RL = C + 'locks.ReentrantLock';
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
const CARRIER = `// opis wątku wirtualnego kończy się nazwą wątku, na którym teraz działa
static String carrier() {
    String text = Thread.currentThread().toString();
    return text.substring(text.indexOf('@') + 1);
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Serwer ma 10 000 klientów, a każdy głównie czeka na bazę. Zwykłych wątków tylu nie uruchomisz tanio. Od Javy 21 są **wątki wirtualne**: możesz mieć ich setki tysięcy i dalej pisać zwykły, prosty kod.' },
    { naglowek: 'Czym są wątki platformowe i wątki wirtualne', nowyNaglowek: 'Zwykły i wirtualny', tekst: 'Zwykły wątek należy do systemu operacyjnego. Jest drogi, więc ma się ich setki. Wątek wirtualny tworzy sama Java i zajmuje on zwykle kilka kilobajtów. Gdy **czeka**, nie zajmuje wątku systemu. O to właśnie w nich chodzi.' },
    { naglowek: 'Wątki wirtualne jako taksówki współdzielone zamiast prywatnych limuzyn', nowyNaglowek: 'Kucharz i garnki', tekst: 'Zły kucharz stoi przy jednym garnku, aż zupa się zagotuje. Dobry wstawia garnek i idzie do następnego. Gdy coś zawrze, wraca do niego. Jeden kucharz pilnuje tak wielu garnków. Garnki to wątki wirtualne, a kucharze to nieliczne zwykłe wątki.' },
    { naglowek: 'Jak JVM podstawia wątki wirtualne pod carrier threads', nowyNaglowek: 'Co się dzieje, gdy wątek czeka?', tekst: 'Wątek wirtualny pracuje na zwykłym wątku, zwanym **nośnikiem**. Na czas czekania schodzi z niego:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Zapytanie do bazy w wątku wirtualnym A',
      alt: 'A liczy na nośniku, zaczyna czekać i schodzi, nośnik bierze B, po odpowiedzi A wraca na wolny nośnik.',
      steps: [{ code: 'A pracuje', lines: ['na', 'nośniku'], tone: 'net' }, { code: 'A czeka', lines: ['schodzi', 'z nośnika'], tone: 'brak' }, { code: 'B pracuje', lines: ['na tym samym', 'nośniku'], tone: 'vio' }, { code: 'A wraca', lines: ['na dowolny', 'wolny nośnik'], tone: 'ok' }],
      note: 'Nośników jest tyle, ile rdzeni. Twój kod niczego nie zauważa.' }] } },
    { naglowek: 'Tworzenie wątków wirtualnych', nowyNaglowek: 'Praktyka: jeden wątek', tekst: 'Uruchamiasz go prawie tak samo jak zwykły:', kod: `Thread thread = Thread.ofVirtual().name("klient-1").start(() -> handle());
thread.join();

Thread.startVirtualThread(() -> handle()); // najkrócej

// Uwaga: to demon. Gdy main się skończy, program na niego nie poczeka.` },
    { naglowek: 'Executors.newVirtualThreadPerTaskExecutor()', nowyNaglowek: 'Praktyka: 10 000 zadań', tekst: 'Każde zadanie dostaje własny wątek. Blok `try` poczeka na wszystkie:', kod: `try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (Client client : clients) {
        pool.submit(() -> {
            User user = database.load(client.id()); // zwykłe czekanie, bez sztuczek
            return mail.send(user);
        });
    }
}` },
    { naglowek: 'Jak zdecydować: wątki wirtualne czy platformowe', nowyNaglowek: 'Zwykły czy wirtualny?', tekst: 'Zapytaj, co zadanie robi przez większość czasu:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Czeka czy liczy?',
      alt: 'Sieć i baza: wirtualne. Obliczenia: tyle wątków, ile rdzeni. Stały pomocnik w tle: zwykły demon.',
      rows: [{ name: 'czeka na sieć, bazę', desc: 'wątek i tak stoi przez 99% czasu', tag: 'wirtualny', tone: 'ok' }, { name: 'liczy, sortuje', desc: 'więcej wątków nie doda rdzeni', tag: 'parallel()', tone: 'net' }, { name: 'jeden pomocnik', desc: 'np. pomiar co minutę przez cały czas', tag: 'zwykły', tone: 'host' }], note: 'Wątki wirtualne nie są szybsze. Jest ich po prostu więcej.' }] } },
    { naglowek: 'Dlaczego nie 10 000 wątków platformowych', nowyNaglowek: 'Czemu nie 10 000 zwykłych?', tekst: 'Każdy zwykły wątek dostaje od systemu około 1 MB miejsca na stos, a system musi go obsługiwać. Dlatego używa się pul po 200 wątków. Klient numer 201 czeka w kolejce, choć procesor się nudzi, bo tamte 200 wątków tylko czeka na bazę.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot: `spring.threads.virtual.enabled=true`.\n- Pobieranie danych z wielu serwisów naraz.\n- Serwery czatu i powiadomień.\n- Programy, które sprawdzają tysiące adresów.' },
    { naglowek: 'Pułapka: wątki wirtualne nie przyspieszają zadań CPU-bound', nowyNaglowek: 'Pułapki', tekst: '- Obliczenia nie przyspieszą, bo rdzeni nie przybędzie.\n- Baza dalej ma np. 10 połączeń. Ogranicz dostęp **semaforem**.\n- Nie trzymaj wątków wirtualnych w puli. Twórz nowy na każde zadanie.\n- Duży obiekt w `ThreadLocal` razy 100 000 wątków to brak pamięci.\n- W Javie 21–23 czekanie wewnątrz `synchronized` blokowało nośnik. Od Javy 24 już nie.' },
    { naglowek: 'Wątki wirtualne dla obliczeń CPU-bound', nowyNaglowek: 'Źle: pula z wątków wirtualnych', tekst: 'Naraz ruszy znowu tylko 10 zadań, a cały zysk przepada:', kod: `ThreadFactory virtual = Thread.ofVirtual().factory();
ExecutorService pool = Executors.newFixedThreadPool(10, virtual);
// oraz: 10 000 wątków wirtualnych do liczenia skrótów,
// choć procesor ma 8 rdzeni` },
    { naglowek: 'Naprawa: ForkJoinPool/parallelStream dla CPU-bound', nowyNaglowek: 'Dobrze: nowy wątek i semafor', tekst: 'Zadań może być dowolnie dużo. Ogranicz tylko to, czego naprawdę brakuje:', kod: `Semaphore connections = new Semaphore(10); // tyle zniesie baza

pool.submit(() -> {
    connections.acquire();  // czekanie prawie nic nie kosztuje
    try {
        return database.load(id);
    } finally {
        connections.release();
    }
});` },
    { naglowek: 'Katalog metod: Thread.ofVirtual() / ofPlatform()', nowyNaglowek: 'Metody w skrócie', tekst: 'Reszta działa jak w zwykłym wątku: `join()`, `interrupt()`, `sleep()`.', kod: `Thread.startVirtualThread(task)
Thread.ofVirtual().name("nazwa").start(task)      // od razu
Thread.ofVirtual().unstarted(task)                // start() później
Thread.ofVirtual().name("klient-", 1).factory()   // klient-1, klient-2…
Thread.currentThread().isVirtual()

Executors.newVirtualThreadPerTaskExecutor()       // nowy wątek na zadanie
Executors.newThreadPerTaskExecutor(factory)       // to samo z nazwami` },
    { naglowek: 'Kiedy używać wątków wirtualnych', nowyNaglowek: 'Kiedy użyć?', tekst: '- **Tak**: wiele zadań, które czekają na sieć, bazę, inne serwisy.\n- **Nie zyskasz**: przy kilku zadaniach naraz albo przy samych obliczeniach.\n- Kod zostaje prosty: linia pod linią, zwykłe `try/catch`.\n- Sprawdź, czy to, na co czekasz, zniesie tylu chętnych.' },
    { naglowek: 'Podsumowanie', tekst: 'Wątek wirtualny jest tani, bo podczas czekania oddaje nośnik innym. Twórz nowy na każde zadanie i zamykaj executor blokiem `try`. Do obliczeń nadal liczą się rdzenie, a dostęp do bazy ogranicza semafor.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom wątek wirtualny „klient-1”, który wypisuje swoją nazwę oraz isVirtual() i isDaemon(). Co się stanie bez join()?', hint: 'Thread.ofVirtual().name("klient-1").start(…).', solution: main(`Thread thread = Thread.ofVirtual().name("klient-1").start(() -> {
    Thread me = Thread.currentThread();
    System.out.println(me.getName() + ", wirtualny " + me.isVirtual() + ", demon " + me.isDaemon()); // true, true
});
thread.join(); // bez tego program mógłby się skończyć, zanim wątek coś wypisze`, 'InterruptedException') },
    2: { prompt: 'Uruchom to samo zadanie czterema sposobami: startVirtualThread(), ofVirtual().start(), unstarted() ze start() oraz przez executor. Policz wykonania.', hint: 'Trzy pierwsze dają Thread, na który czekasz przez join().', solution: imp(EX, ES, AI) + main(`AtomicInteger runs = new AtomicInteger();
Runnable task = () -> runs.incrementAndGet();

Thread first = Thread.startVirtualThread(task);
Thread second = Thread.ofVirtual().start(task);
Thread third = Thread.ofVirtual().unstarted(task);
System.out.println(third.getState()); // NEW, jeszcze nie ruszył
third.start();
for (Thread thread : new Thread[]{first, second, third}) thread.join();

try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    pool.execute(task);
} // close() poczekało
System.out.println("wykonań " + runs.get()); // 4`, 'InterruptedException') },
    3: { prompt: 'Zleć 100 zadań po 20 ms i zbierz ich wyniki w kolejności zlecania. Sprawdź licznik tuż po bloku try.', hint: 'Lista Future. Po close() wszystkie są gotowe, więc resultNow() działa od razu.', solution: imp(EX, ES, FU, LI, AL) + main(`List<Future<Integer>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 100; i++) {
        int number = i;
        futures.add(pool.submit(() -> {
            Thread.sleep(20);
            return number * number;
        }));
    }
}
long done = futures.stream().filter(future -> future.isDone()).count();
System.out.println("gotowych " + done); // 100
System.out.println(futures.get(5).resultNow() + " " + futures.get(99).resultNow()); // 25 9801`, '') },
    4: { prompt: 'Uruchom 1000 zadań, z których każde czeka 50 ms. Zmierz całość i oblicz, ile trwałoby to po kolei.', hint: 'Po kolei: 1000 · 50 ms = 50 s.', solution: imp(EX, ES) + PAUSE + MS + main(`long begin = System.nanoTime();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1000; i++) pool.execute(() -> pause(50));
}
System.out.println("naraz: " + millisSince(begin) + " ms"); // około 60-120
System.out.println("po kolei byłoby " + 1000 * 50 + " ms"); // 50000`, '') },
    5: { prompt: 'Sprawdź isVirtual() dla: main, new Thread(), wątku ze zwykłej puli, wątku z executora wirtualnego i supplyAsync(). Najpierw zgadnij.', hint: 'Zwykłe pule i wspólna pula mają zwykłe wątki.', solution: imp(EX, ES, CF) + `static boolean virtual() {
    return Thread.currentThread().isVirtual();
}

` + main(`System.out.println("main: " + virtual()); // false
System.out.println("new Thread: " + new Thread(() -> { }).isVirtual()); // false
try (ExecutorService fixed = Executors.newFixedThreadPool(1);
     ExecutorService perTask = Executors.newVirtualThreadPerTaskExecutor()) {
    System.out.println("pula stała: " + fixed.submit(() -> virtual()).get()); // false
    System.out.println("na zadanie: " + perTask.submit(() -> virtual()).get()); // true
}
System.out.println("supplyAsync: " + CompletableFuture.supplyAsync(() -> virtual()).join()); // false`) },
    6: { prompt: 'Sprawdź nazwę wątku wirtualnego bez ustawień. Potem zrób executor, w którym wątki nazywają się klient-1, klient-2, klient-3.', hint: 'Domyślna nazwa jest pusta. Thread.ofVirtual().name("klient-", 1).factory().', solution: imp(EX, ES, TF, SET, 'util.TreeSet', 'util.Collections') + main(`Thread.ofVirtual().start(() ->
        System.out.println("domyślnie: „" + Thread.currentThread().getName() + "”")).join(); // „”

Set<String> names = Collections.synchronizedSet(new TreeSet<>());
ThreadFactory factory = Thread.ofVirtual().name("klient-", 1).factory();
try (ExecutorService pool = Executors.newThreadPerTaskExecutor(factory)) {
    for (int i = 0; i < 3; i++) pool.execute(() -> names.add(Thread.currentThread().getName()));
}
System.out.println(names); // [klient-1, klient-2, klient-3]
// W logach pusta nazwa nic nie mówi, więc nadawaj własne.`, 'InterruptedException') },
    7: { prompt: 'Sprawdź trzy ustawienia, które w wątku wirtualnym nie działają: priorytet 10, setDaemon(false) i własną grupę. Co dzieje się w każdym przypadku?', hint: 'Jedno jest ignorowane, jedno rzuca wyjątek, a grupa jest wspólna.', solution: main(`Thread virtual = Thread.ofVirtual().unstarted(() -> { });
virtual.setPriority(Thread.MAX_PRIORITY);
System.out.println("priorytet " + virtual.getPriority()); // 5, prośba pominięta

try {
    virtual.setDaemon(false);
} catch (IllegalArgumentException e) {
    System.out.println("zawsze jest demonem");
}
System.out.println("grupa " + virtual.getThreadGroup().getName()); // VirtualThreads

Thread platform = new Thread(() -> { });
platform.setPriority(Thread.MAX_PRIORITY);
System.out.println("zwykły: priorytet " + platform.getPriority()); // 10`, '') },
    8: { prompt: 'Uruchom 1000 wątków wirtualnych i sprawdź, na ilu zwykłych wątkach (nośnikach) naprawdę działały. Porównaj z liczbą rdzeni.', hint: 'Tekst z toString() wątku wirtualnego kończy się na @nazwa-nośnika.', solution: imp(EX, ES, SET, CHM) + PAUSE + CARRIER + main(`Set<String> carriers = ConcurrentHashMap.newKeySet();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1000; i++) {
        pool.execute(() -> {
            carriers.add(carrier());
            pause(10);
            carriers.add(carrier()); // po czekaniu może być już inny
        });
    }
}
int cores = Runtime.getRuntime().availableProcessors();
System.out.println("nośników " + carriers.size() + ", rdzeni " + cores); // najwyżej tyle, ile rdzeni
System.out.println(carriers.stream().sorted().findFirst().get()); // np. ForkJoinPool-1-worker-1
// Format toString() to szczegół Javy. Dobry do nauki, nie do prawdziwego programu.`, '') },
    9: { prompt: 'Dwieście wątków wirtualnych po 1000 razy zwiększa zwykłe pole int i AtomicInteger. Czy wątki wirtualne chronią przed wyścigiem?', hint: 'Działają naprawdę równolegle, na wielu rdzeniach.', solution: imp(EX, ES, AI) + `static int plain; // celowo bez ochrony

` + main(`AtomicInteger atomic = new AtomicInteger();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 200; i++) {
        pool.execute(() -> {
            for (int j = 0; j < 1000; j++) {
                plain++;
                atomic.incrementAndGet();
            }
        });
    }
}
System.out.println("int: " + plain); // zwykle mniej niż 200000
System.out.println("AtomicInteger: " + atomic.get()); // 200000
// Zasady ochrony wspólnych danych są takie same jak przy zwykłych wątkach.`, '') },
    10: { prompt: 'Sprawdź, czy wątek wirtualny po sleep() wraca na ten sam nośnik i czy z punktu widzenia kodu jest to ten sam wątek. Zbadaj 200 wątków.', hint: 'Porównaj Thread.currentThread() i nośnik przed czekaniem i po nim.', solution: imp(EX, ES, AI) + PAUSE + CARRIER + main(`AtomicInteger moved = new AtomicInteger(), sameThread = new AtomicInteger();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 200; i++) {
        pool.execute(() -> {
            Thread before = Thread.currentThread();
            String carrierBefore = carrier();
            pause(20);
            if (Thread.currentThread() == before) sameThread.incrementAndGet();
            if (!carrier().equals(carrierBefore)) moved.incrementAndGet();
        });
    }
}
System.out.println("ten sam wątek: " + sameThread.get()); // 200
System.out.println("zmieniło nośnik: " + (moved.get() > 0)); // true, zwykle większość
// Zmienne lokalne i ThreadLocal wędrują razem z wątkiem wirtualnym.`, '') },
    11: { prompt: '2000 zadań po 20 ms czekania uruchom w puli 50 zwykłych wątków i w wątkach wirtualnych. Najpierw oblicz czas dla puli.', hint: '2000 / 50 = 40 rund po 20 ms.', solution: imp(EX, ES) + PAUSE + MS + `static long run(ExecutorService executor) {
    long begin = System.nanoTime();
    try (executor) {
        for (int i = 0; i < 2000; i++) executor.execute(() -> pause(20));
    }
    return millisSince(begin);
}

` + main(`System.out.println("z rachunku: " + 2000 / 50 * 20 + " ms"); // 800
System.out.println("pula 50: " + run(Executors.newFixedThreadPool(50)) + " ms"); // około 850
System.out.println("wirtualne: " + run(Executors.newVirtualThreadPerTaskExecutor()) + " ms"); // około 30-100`, '') },
    12: { prompt: 'Uruchom 32 zadania, które tylko liczą, w puli o rozmiarze równym liczbie rdzeni i w wątkach wirtualnych. Czy drugie są szybsze?', hint: 'Zadanie: długa pętla bez czekania. Jedna runda na rozgrzewkę.', solution: imp(EX, ES, C + 'atomic.AtomicLong') + MS + `static long compute(long seed) {
    long value = seed;
    for (int i = 0; i < 10_000_000; i++) value = value * 31 + i;
    return value;
}

static long run(ExecutorService executor, AtomicLong sum) {
    long begin = System.nanoTime();
    try (executor) {
        for (int i = 0; i < 32; i++) {
            int seed = i;
            executor.execute(() -> sum.addAndGet(compute(seed)));
        }
    }
    return millisSince(begin);
}

` + main(`int cores = Runtime.getRuntime().availableProcessors();
AtomicLong sum = new AtomicLong();
run(Executors.newFixedThreadPool(cores), sum); // rozgrzewka
long platform = run(Executors.newFixedThreadPool(cores), sum);
long virtual = run(Executors.newVirtualThreadPerTaskExecutor(), sum);
System.out.println("pula " + platform + " ms, wirtualne " + virtual + " ms"); // podobnie
// Wszystkie rdzenie są zajęte w obu przypadkach. Nie ma czekania, które można by oddać innym.`, '') },
    13: { prompt: 'Uruchom 1000, 10 000 i 100 000 wątków wirtualnych, które czekają po 10 ms i zwiększają licznik. Sprawdź, że żaden nie zginął.', hint: 'Metoda run(liczba) zwraca wartość licznika po close().', solution: imp(EX, ES, AI) + PAUSE + MS + `static int run(int count) {
    AtomicInteger done = new AtomicInteger();
    try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < count; i++) {
            pool.execute(() -> {
                pause(10);
                done.incrementAndGet();
            });
        }
    }
    return done.get();
}

` + main(`for (int count : new int[]{1000, 10_000, 100_000}) {
    long begin = System.nanoTime();
    int done = run(count);
    System.out.println(count + " wątków, skończonych " + done + ", " + millisSince(begin) + " ms"); // zawsze komplet
}
// 100 000 zwykłych wątków to około 100 GB zarezerwowanych stosów.`, '') },
    14: { prompt: 'Zleć zadanie z wyjątkiem przez submit() i nic więcej nie rób. Co zobaczysz? Potem odbierz błąd przez Future.', hint: 'state() i exceptionNow() działają po zakończeniu zadania.', solution: imp(EX, ES, FU, EE) + `static int broken() {
    throw new IllegalStateException("baza nie odpowiada");
}

` + main(`Future<Integer> result;
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    result = pool.submit(() -> broken());
}
System.out.println("po bloku try cisza, żadnego śladu błędu");
System.out.println(result.state()); // FAILED
System.out.println(result.exceptionNow().getMessage()); // baza nie odpowiada
try {
    result.get();
} catch (ExecutionException e) {
    System.out.println("get(): " + e.getCause().getMessage()); // baza nie odpowiada
}`, 'InterruptedException') },
    15: { prompt: 'Ustaw obsługę niezłapanych wyjątków dla wszystkich wątków executora. Uruchom 5 zadań, z których dwa się psują. Policz błędy i udane zadania.', hint: 'Fabryka z .uncaughtExceptionHandler(…). Działa dla execute(), a nie dla submit().', solution: imp(EX, ES, AI, TF) + main(`AtomicInteger errors = new AtomicInteger(), done = new AtomicInteger();
ThreadFactory factory = Thread.ofVirtual()
        .name("klient-", 0)
        .uncaughtExceptionHandler((thread, error) -> errors.incrementAndGet()) // tu zapis do logu
        .factory();
try (ExecutorService pool = Executors.newThreadPerTaskExecutor(factory)) {
    for (int i = 0; i < 5; i++) {
        int number = i;
        pool.execute(() -> {
            if (number % 3 == 1) throw new IllegalStateException("zadanie " + number);
            done.incrementAndGet();
        });
    }
}
System.out.println("błędy " + errors.get() + ", udane " + done.get()); // 2, 3`, '') },
    16: { prompt: 'Trzymaj numer żądania w ThreadLocal dla 1000 wątków wirtualnych. Sprawdź, że nikt nie widzi cudzego. Czy potrzebne jest remove()? Kiedy ThreadLocal zaszkodzi?', hint: 'Każde zadanie ma nowy wątek, więc wartość znika razem z nim.', solution: imp(EX, ES, AI) + PAUSE + `static final ThreadLocal<Integer> REQUEST = new ThreadLocal<>();

` + main(`AtomicInteger wrong = new AtomicInteger(), leftovers = new AtomicInteger();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1000; i++) {
        int number = i;
        pool.execute(() -> {
            if (REQUEST.get() != null) leftovers.incrementAndGet();
            REQUEST.set(number);
            pause(5); // tu wątek pewnie zmieni nośnik
            if (REQUEST.get() != number) wrong.incrementAndGet();
        });
    }
}
System.out.println("pomyłek " + wrong.get() + ", resztek po innych " + leftovers.get()); // 0, 0
// remove() nie jest konieczne, bo wątek nie jest używany ponownie.
// Zaszkodzi duży obiekt: 1 MB razy 100 000 wątków to 100 GB.`, '') },
    17: { prompt: 'Sprawdź synchronized w wątkach wirtualnych. 1. Licznik chroniony jedną blokadą. 2. 200 wątków, każdy czeka 50 ms wewnątrz własnej blokady: ile to trwa?', hint: 'W Javie 21–23 drugie trwałoby dużo dłużej, bo czekający wątek nie schodził z nośnika.', solution: imp(EX, ES) + PAUSE + MS + `static int counter;
static final Object LOCK = new Object();

` + main(`try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1000; i++) {
        pool.execute(() -> {
            synchronized (LOCK) {
                counter++;
            }
        });
    }
}
System.out.println("licznik " + counter); // 1000

long begin = System.nanoTime();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 200; i++) {
        pool.execute(() -> {
            synchronized (new Object()) { // osobna blokada, nikt na nikogo nie czeka
                pause(50);
            }
        });
    }
}
System.out.println(millisSince(begin) + " ms"); // około 60 od Javy 24; w Javie 21 na 8 rdzeniach około 1250`, '') },
    18: { prompt: 'Obsłuż 2000 żądań. Każde po kolei: baza 20 ms, inny serwis 20 ms, zapis 20 ms. Policz przepustowość na sekundę i porównaj z pulą 200 wątków z rachunku.', hint: 'Pula 200: 2000 / 200 · 60 ms.', solution: imp(EX, ES, AI) + PAUSE + MS + `static void handle(AtomicInteger served) {
    pause(20); // baza
    pause(20); // inny serwis
    pause(20); // zapis
    served.incrementAndGet();
}

` + main(`AtomicInteger served = new AtomicInteger();
long begin = System.nanoTime();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 2000; i++) pool.execute(() -> handle(served));
}
long millis = millisSince(begin);
System.out.println("obsłużone " + served.get() + " w " + millis + " ms, na sekundę " + served.get() * 1000L / millis); // około 80-150 ms
System.out.println("pula 200 z rachunku: " + 2000 / 200 * 60 + " ms"); // 600`, '') },
    19: { prompt: 'Zmierz pamięć 20 000 czekających wątków wirtualnych i podziel przez ich liczbę. Porównaj z 1 MB stosu zwykłego wątku.', hint: 'Wątki zatrzymaj na CountDownLatch. Przed pomiarem System.gc().', solution: imp(CDL, LI, AL) + `static long usedBytes() throws InterruptedException {
    for (int i = 0; i < 3; i++) {
        System.gc();
        Thread.sleep(30);
    }
    Runtime runtime = Runtime.getRuntime();
    return runtime.totalMemory() - runtime.freeMemory();
}

` + main(`int count = 20_000;
CountDownLatch started = new CountDownLatch(count), finish = new CountDownLatch(1);
List<Thread> threads = new ArrayList<>(count);
long before = usedBytes();
for (int i = 0; i < count; i++) {
    threads.add(Thread.startVirtualThread(() -> {
        started.countDown();
        try {
            finish.await(); // czeka, więc nie zajmuje nośnika
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }));
}
started.await();
long perThread = (usedBytes() - before) / count;
System.out.println("na jeden wątek około " + perThread + " bajtów"); // zwykle około 2000
System.out.println("na 1 MB mieści się około " + 1_000_000 / perThread + " takich wątków");
finish.countDown();
for (Thread thread : threads) thread.join();
// Z głębszym stosem wywołań wątek zajmie więcej, np. kilkanaście kilobajtów.`, 'InterruptedException') },
    20: { prompt: 'Uruchom 40 obietnic supplyAsync() po 50 ms: we wspólnej puli i w executorze wirtualnym. Porównaj czas i rodzaj wątku.', hint: 'Wspólna pula ma tyle wątków, ile rdzeni, więc zadania pójdą w kilku rundach.', solution: imp(EX, ES, CF, C + 'Executor', C + 'ForkJoinPool', LI, 'util.stream.IntStream') + PAUSE + MS + `static void run(String name, Executor executor) {
    long begin = System.nanoTime();
    List<CompletableFuture<Boolean>> parts = IntStream.range(0, 40)
            .mapToObj(i -> CompletableFuture.supplyAsync(() -> {
                pause(50);
                return Thread.currentThread().isVirtual();
            }, executor))
            .toList(); // najpierw zleć wszystkie
    long virtual = parts.stream().filter(part -> part.join()).count(); // czeka na wszystkie
    System.out.println(name + ": " + millisSince(begin) + " ms, w wątkach wirtualnych " + virtual);
}

` + main(`run("wspólna pula", ForkJoinPool.commonPool()); // przy 8 rdzeniach około 300 ms, 0
try (ExecutorService io = Executors.newVirtualThreadPerTaskExecutor()) {
    run("na zadanie", io); // około 60 ms, 40
}`, '') },
    21: { prompt: 'Obsłuż 3000 klientów: sprawdzenie 5 ms, baza 20 ms, zewnętrzny serwis 20 ms. Co dziesiąty kończy się błędem serwisu. Policz udane, nieudane i nadal aktywne na końcu.', hint: 'Aktywnych zmniejszaj w finally, bo wyjątek nie może tego ominąć.', solution: imp(EX, ES, AI) + PAUSE + `static final AtomicInteger ACTIVE = new AtomicInteger(), OK = new AtomicInteger(), FAILED = new AtomicInteger();

static void handle(int client) {
    ACTIVE.incrementAndGet();
    try {
        pause(5);
        pause(20);
        callService(client);
        OK.incrementAndGet();
    } catch (IllegalStateException e) {
        FAILED.incrementAndGet(); // błąd jednego klienta nie rusza innych
    } finally {
        ACTIVE.decrementAndGet();
    }
}

static void callService(int client) {
    pause(20);
    if (client % 10 == 3) throw new IllegalStateException("serwis odmówił klientowi " + client);
}

` + main(`try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 3000; i++) {
        int client = i;
        pool.execute(() -> handle(client));
    }
}
System.out.println("udane " + OK.get() + ", błędy " + FAILED.get() + ", aktywne " + ACTIVE.get()); // 2700, 300, 0`, '') },
    22: { prompt: 'Zmierz 600 zadań po 20 ms w pulach 10, 50 i 200 wątków oraz w wątkach wirtualnych. Obok wypisz czas z rachunku. Od czego zależy wynik puli?', hint: 'Liczba rund = 600 / rozmiar puli.', solution: imp(EX, ES) + PAUSE + MS + `static long run(ExecutorService executor) {
    long begin = System.nanoTime();
    try (executor) {
        for (int i = 0; i < 600; i++) executor.execute(() -> pause(20));
    }
    return millisSince(begin);
}

` + main(`for (int size : new int[]{10, 50, 200}) {
    System.out.println("pula " + size + ": " + run(Executors.newFixedThreadPool(size))
            + " ms, z rachunku " + 600 / size * 20); // 1200, 240, 60
}
System.out.println("wirtualne: " + run(Executors.newVirtualThreadPerTaskExecutor()) + " ms, z rachunku 20");
// Pulę ogranicza jej rozmiar, a nie procesor, który prawie nic tu nie robi.`, '') },
    23: { prompt: 'Zapytaj naraz 50 serwisów o czasach 10–59 ms. Zbierz odpowiedzi w kolejności serwisów, a dla dwóch zepsutych wpisz „brak”. Całość ma trwać tyle, co najwolniejszy.', hint: 'Lista zadań Callable i invokeAll(). Future.state() odróżni sukces od błędu.', solution: imp(EX, ES, FU, LI, AL, C + 'Callable') + MS + `static String ask(int service) throws InterruptedException {
    Thread.sleep(10 + service);
    if (service % 25 == 7) throw new IllegalStateException("serwis " + service);
    return "s" + service;
}

` + main(`List<Callable<String>> questions = new ArrayList<>();
for (int i = 0; i < 50; i++) {
    int service = i;
    questions.add(() -> ask(service));
}
long begin = System.nanoTime();
List<String> answers;
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    answers = pool.invokeAll(questions).stream()
            .map(answer -> answer.state() == Future.State.SUCCESS ? answer.resultNow() : "brak")
            .toList();
}
System.out.println(answers.subList(5, 9) + " po " + millisSince(begin) + " ms"); // [s5, s6, brak, s8] po około 65
System.out.println("braków " + answers.stream().filter(answer -> answer.equals("brak")).count()); // 2`, 'InterruptedException') },
    24: { prompt: 'Uruchom 10 000 wątków wirtualnych, które śpią po 10 sekund. Po 100 ms przerwij wszystkie i sprawdź, ile zareagowało oraz ile trwało zamknięcie.', hint: 'interrupt() działa jak dla zwykłych wątków. Licznik zwiększaj w catch.', solution: imp(LI, AL, AI) + MS + main(`AtomicInteger interrupted = new AtomicInteger();
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 10_000; i++) {
    threads.add(Thread.startVirtualThread(() -> {
        try {
            Thread.sleep(10_000);
        } catch (InterruptedException e) {
            interrupted.incrementAndGet();
        }
    }));
}
Thread.sleep(100);
long begin = System.nanoTime();
for (Thread thread : threads) thread.interrupt();
for (Thread thread : threads) thread.join();
System.out.println("przerwanych " + interrupted.get()); // 10000
System.out.println("w mniej niż 2 s: " + (millisSince(begin) < 2000)); // true, zwykle ułamek sekundy`, 'InterruptedException') },
    25: { prompt: 'Zmierz przepustowość: 10, 100 i 1000 wątków wirtualnych przez 200 ms wykonuje zadania po 10 ms. Czy rośnie razem z liczbą wątków? Co zatrzyma ją w prawdziwym systemie?', hint: 'W pętli sprawdzaj czas końca. Najwięcej z rachunku: wątki · 20.', solution: imp(EX, ES, C + 'atomic.LongAdder') + PAUSE + `static long measure(int threads) {
    LongAdder done = new LongAdder();
    long end = System.nanoTime() + 200_000_000;
    try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < threads; i++) {
            pool.execute(() -> {
                while (System.nanoTime() < end) {
                    pause(10);
                    done.increment();
                }
            });
        }
    }
    return done.sum();
}

` + main(`for (int threads : new int[]{10, 100, 1000}) {
    System.out.println(threads + " wątków: zadań " + measure(threads) + ", z rachunku do " + threads * 20);
}
// Tu rośnie prawie liniowo, bo zadanie tylko czeka. Prawdziwy system
// zatrzyma się na bazie, sieci albo procesorze.`, '') },
    26: { prompt: 'Baza przyjmuje najwyżej 10 połączeń. Uruchom 200 wątków wirtualnych, które jej potrzebują po 10 ms. Ogranicz dostęp i zmierz największą liczbę połączeń oraz czas.', hint: 'Semaphore(10). Z rachunku: 200 / 10 · 10 ms.', solution: imp(EX, ES, SEM, AI) + PAUSE + MS + `static class Database {
    private final Semaphore connections = new Semaphore(10);
    private final AtomicInteger open = new AtomicInteger();
    final AtomicInteger mostOpen = new AtomicInteger();

    void query() {
        connections.acquireUninterruptibly();
        try {
            mostOpen.accumulateAndGet(open.incrementAndGet(), Math::max);
            pause(10);
        } finally {
            open.decrementAndGet();
            connections.release();
        }
    }
}

` + main(`Database database = new Database();
long begin = System.nanoTime();
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 200; i++) pool.execute(() -> database.query());
}
System.out.println("najwięcej połączeń " + database.mostOpen.get()); // 10
System.out.println(millisSince(begin) + " ms, z rachunku " + 200 / 10 * 10); // około 200-300
// Wątki czekają za darmo, ale baza nie zrobiła się od tego szybsza.`, '') },
    27: { prompt: 'Pokaż, czemu nie robi się puli z wątków wirtualnych. 200 zadań: 20 ms czekania na sieć i 5 ms w bazie z limitem 10. Porównaj pulę 10 wątków wirtualnych z nowym wątkiem na zadanie i semaforem.', hint: 'Pula ogranicza także czekanie na sieć, a semafor tylko bazę.', solution: imp(EX, ES, SEM) + PAUSE + MS + `static final Semaphore DATABASE = new Semaphore(10);

static void task() {
    pause(20); // sieć, może iść dowolnie wiele naraz
    DATABASE.acquireUninterruptibly();
    try {
        pause(5);
    } finally {
        DATABASE.release();
    }
}

static long run(ExecutorService executor) {
    long begin = System.nanoTime();
    try (executor) {
        for (int i = 0; i < 200; i++) executor.execute(() -> task());
    }
    return millisSince(begin);
}

` + main(`System.out.println("pula 10 wirtualnych: "
        + run(Executors.newFixedThreadPool(10, Thread.ofVirtual().factory())) + " ms"); // około 500-600
System.out.println("nowy wątek na zadanie: "
        + run(Executors.newVirtualThreadPerTaskExecutor()) + " ms"); // około 130-180`, '') },
    28: { prompt: 'Trzy kroki zależą od siebie: użytkownik, jego zamówienie, cena. Napisz je zwykłym kodem w wątku wirtualnym i przez CompletableFuture. Porównaj też obsługę błędu.', hint: 'Zwykły kod: trzy linie w try/catch.', solution: imp(EX, ES, CF) + PAUSE + `static String user(int id) {
    pause(10);
    if (id < 0) throw new IllegalArgumentException("zły numer " + id);
    return "Ala";
}

static String order(String user) {
    pause(10);
    return user + "/książka";
}

static int price(String order) {
    pause(10);
    return order.length() * 10;
}

static String simple(int id) {
    try {
        String user = user(id);
        String order = order(user);
        return order + " " + price(order); // obie zmienne są pod ręką
    } catch (IllegalArgumentException e) {
        return "błąd: " + e.getMessage();
    }
}

static CompletableFuture<String> chained(int id, ExecutorService pool) {
    return CompletableFuture.supplyAsync(() -> user(id), pool)
            .thenApply(user -> order(user))
            .thenApply(order -> order + " " + price(order))
            .exceptionally(error -> "błąd: " + error.getCause().getMessage());
}

` + main(`try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    System.out.println(pool.submit(() -> simple(1)).get());  // Ala/książka 110
    System.out.println(pool.submit(() -> simple(-1)).get()); // błąd: zły numer -1
    System.out.println(chained(1, pool).join());             // Ala/książka 110
    System.out.println(chained(-1, pool).join());            // błąd: zły numer -1
}
// Przy krokach po kolei pierwszy zapis jest prostszy, a wątek podczas czekania i tak nic nie kosztuje.`) },
    29: { prompt: 'Zrób licznik jednocześnie trwających zadań z zapamiętaniem największej wartości. Porównaj pulę 20 wątków z wątkami wirtualnymi dla 2000 zadań.', hint: 'incrementAndGet() na wejściu, accumulateAndGet(…, Math::max), a w finally decrementAndGet().', solution: imp(EX, ES, AI) + PAUSE + `static class Gauge {
    private final AtomicInteger active = new AtomicInteger();
    private final AtomicInteger most = new AtomicInteger();

    void watch(Runnable task) {
        most.accumulateAndGet(active.incrementAndGet(), Math::max);
        try {
            task.run();
        } finally {
            active.decrementAndGet();
        }
    }
}

static int mostActive(ExecutorService executor) {
    Gauge gauge = new Gauge();
    try (executor) {
        for (int i = 0; i < 2000; i++) executor.execute(() -> gauge.watch(() -> pause(1)));
    }
    return gauge.most.get();
}

static int mostActiveLong(ExecutorService executor) {
    Gauge gauge = new Gauge();
    try (executor) {
        for (int i = 0; i < 2000; i++) executor.execute(() -> gauge.watch(() -> pause(200)));
    }
    return gauge.most.get();
}

` + main(`System.out.println("pula 20: najwięcej naraz " + mostActive(Executors.newFixedThreadPool(20))); // 20
System.out.println("wirtualne: najwięcej naraz " + mostActiveLong(Executors.newVirtualThreadPerTaskExecutor())); // zwykle 2000
// Taki pomiar warto mieć na serwerze: nic innego nie ogranicza liczby wątków wirtualnych.`, '') },
    30: { prompt: 'Napisz pobieracz stron: zaczyna od „/”, poziom po poziomie pobiera naraz wszystkie nowe odnośniki, żadnej strony dwa razy, najwyżej 3 pobrania jednocześnie. Zepsutą stronę zapisz jako błąd.', hint: 'Dla poziomu użyj invokeAll(). Zbiór odwiedzonych: add() zwraca false dla powtórki.', solution: imp(EX, ES, FU, LI, AL, MAP, SET, 'util.TreeSet', 'util.HashSet', SEM, C + 'Callable', AI) + `static final Map<String, List<String>> SITE = Map.of(
        "/", List.of("/a", "/b", "/zepsuta"),
        "/a", List.of("/b", "/c"),
        "/b", List.of("/", "/d"),
        "/c", List.of("/a"),
        "/d", List.of());
static final Semaphore LIMIT = new Semaphore(3);
static final AtomicInteger DOWNLOADS = new AtomicInteger();

static List<String> download(String page) throws InterruptedException {
    LIMIT.acquire();
    try {
        Thread.sleep(20);
        DOWNLOADS.incrementAndGet();
        List<String> links = SITE.get(page);
        if (links == null) throw new IllegalStateException("404");
        return links;
    } finally {
        LIMIT.release();
    }
}

` + main(`Set<String> visited = new HashSet<>(Set.of("/")); // zmienia go tylko main
Set<String> broken = new TreeSet<>();
List<String> level = List.of("/");
try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    while (!level.isEmpty()) {
        List<Callable<List<String>>> tasks = new ArrayList<>();
        for (String page : level) tasks.add(() -> download(page));
        List<Future<List<String>>> results = pool.invokeAll(tasks);
        List<String> next = new ArrayList<>();
        for (int i = 0; i < results.size(); i++) {
            if (results.get(i).state() != Future.State.SUCCESS) {
                broken.add(level.get(i));
                continue;
            }
            for (String link : results.get(i).resultNow()) if (visited.add(link)) next.add(link);
        }
        level = next;
    }
}
System.out.println("odwiedzone " + new TreeSet<>(visited)); // [/, /a, /b, /c, /d, /zepsuta]
System.out.println("zepsute " + broken + ", pobrań " + DOWNLOADS.get()); // [/zepsuta], 6`, 'InterruptedException') },
  },
  quiz: {
    1: Q('D', 'Czym jest zwykły (platformowy) wątek w Javie?', ['Wątkiem działającym tylko w przeglądarce', 'Zapisem zadania bez własnej pamięci', 'Wątkiem, który zawsze jest demonem', 'Wątkiem systemu operacyjnego'], 'System daje mu stos (zwykle 1 MB) i sam nim zarządza. Dlatego ma się ich setki, a nie setki tysięcy.'),
    2: Q('B', 'Od której wersji Javy wątki wirtualne są na stałe?', ['8', '21', '11', '17'], 'W 19 i 20 były próbne. W Javie 17 zostają pule zwykłych wątków.'),
    3: Q('B', 'Ile pamięci zajmuje czekający wątek wirtualny?', ['Około 1 MB, jak zwykły', 'Zwykle od setek bajtów do kilku kilobajtów', 'Dokładnie 1 bajt', 'Tyle, ile cały program'], 'Jego stos leży w zwykłej pamięci Javy i ma tylko tyle, ile naprawdę potrzebuje.'),
    4: Q('B', 'Czym jest nośnik (carrier thread)?', ['Kablem sieciowym', 'Zwykłym wątkiem, na którym chwilowo działa wirtualny', 'Wątkiem przenoszącym dane na dysk', 'Kopią wątku wirtualnego'], 'Nośników jest domyślnie tyle, ile rdzeni, a obsługują tysiące wątków wirtualnych.'),
    5: Q('D', 'Do czego wątki wirtualne pasują najlepiej?', ['Do sortowania miliarda liczb', 'Do łamania haseł na wszystkich rdzeniach', 'Do rysowania grafiki 3D', 'Do tysięcy zadań czekających na sieć'], 'Podczas czekania nośnik obsługuje innych. Przy samych obliczeniach nie ma czego oddać.'),
    6: Q('A', 'Jak uruchomić jeden wątek wirtualny?', ['Thread.startVirtualThread(task)', 'new VirtualThread(task).run()', 'new Thread(task, "virtual").start()', 'Thread.virtual(task).go()'], 'Nazwa „virtual” w zwykłym konstruktorze to tylko napis, a wątek pozostanie zwykły.'),
    7: Q('A', 'Co robi newVirtualThreadPerTaskExecutor()?', ['Tworzy nowy wątek wirtualny na każde zadanie', 'Trzyma pulę 200 wątków', 'Uruchamia zadania po kolei w jednym wątku', 'Tworzy tyle wątków, ile rdzeni'], 'Nie ma tu puli ani kolejki. Wątek kończy się razem z zadaniem.'),
    8: Q('A', 'Czemu ten executor trzymasz w bloku try?', ['close() poczeka na wszystkie zadania', 'Bez try się nie skompiluje', 'try przyspiesza wątki', 'try zamienia wątki na zwykłe'], 'Wątki wirtualne są demonami. Bez czekania program mógłby skończyć się przed nimi.'),
    9: Q('C', 'Próbujesz uruchomić 100 000 zwykłych wątków. Co grozi?', ['Nic, to norma', 'Wątki zamienią się w wirtualne', 'Brak pamięci albo odmowa systemu', 'Program zadziała szybciej'], 'Same stosy to około 100 GB zarezerwowanego miejsca. Typowy komunikat: unable to create native thread.'),
    10: Q('B', 'Czy synchronized, interrupt() i ThreadLocal działają w wątkach wirtualnych?', ['Nie, trzeba nowych poleceń', 'Tak, tak samo jak w zwykłych', 'Tylko synchronized', 'Tylko w Springu'], 'To nadal obiekt Thread. Dlatego stary kod zwykle działa bez zmian.'),
    11: Q('D', 'Serwer ma pulę 200 zwykłych wątków, a wszystkie czekają na bazę. Co z klientem nr 201?', ['Dostanie błąd 404', 'Obsłuży go main', 'Zastąpi pierwszego', 'Czeka w kolejce, choć procesor się nudzi'], 'Brakuje wątków, a nie mocy. Ten kłopot rozwiązują wątki wirtualne.'),
    12: Q('A', 'Co się dzieje z nośnikiem, gdy wątek wirtualny czeka na sieć?', ['Bierze inny wątek wirtualny', 'Też czeka', 'Kończy się', 'Zwalnia o połowę'], 'Czekający schodzi z nośnika i nie zajmuje wątku systemu.'),
    13: Q('C', 'Co wypisze:', ['false true', 'true true', 'true false', 'false false'], 'Pierwszy tworzy ofVirtual(), drugi zwykły konstruktor.', M('', 'Thread first = Thread.ofVirtual().unstarted(() -> { });\nThread second = new Thread(() -> { });\nSystem.out.println(first.isVirtual() + " " + second.isVirtual());')),
    14: Q('C', '1000 zadań po 50 ms czekania, każde w wątku wirtualnym. Ile to potrwa?', ['Około 50 s', 'Około 5 s', 'Niewiele ponad 50 ms', 'Dokładnie 1 ms'], 'Wszystkie czekają w tym samym czasie. Dochodzi tylko koszt uruchomienia.'),
    15: Q('D', '1000 zadań po 50 ms w puli 100 zwykłych wątków. Ile to potrwa?', ['Około 50 ms', 'Około 50 s', 'Około 5 s', 'Około 500 ms'], '1000 / 100 = 10 rund, każda po 50 ms.'),
    16: Q('D', '8 rdzeni i 800 zadań, które tylko liczą. Czy wątki wirtualne pomogą?', ['Tak, 100 razy', 'Tak, 8 razy względem puli 8 wątków', 'Tak, bo są lżejsze', 'Nie, rdzeni nie przybędzie'], 'Pula ośmiu wątków już zajmuje cały procesor.'),
    17: Q('C', 'Co wypisze:', ['main', 'Thread-0', 'pusta', 'virtual-0'], 'Wątek wirtualny domyślnie nie ma nazwy. Nadaj ją przez name().', M('', 'Thread thread = Thread.ofVirtual().unstarted(() -> { });\nSystem.out.println(thread.getName().isEmpty() ? "pusta" : thread.getName());')),
    18: Q('B', 'Jak nadać wątkom executora nazwy klient-1, klient-2…?', ['setName() na executorze', 'Thread.ofVirtual().name("klient-", 1).factory()', 'Nie da się', 'Nazwać tak zmienną'], 'Fabrykę podajesz do Executors.newThreadPerTaskExecutor(). Nazwy ułatwiają czytanie logów.'),
    19: Q('B', 'Czemu nie robić puli z wątków wirtualnych?', ['Bo są jednorazowe z powodu błędu Javy', 'Bo są tanie, a pula tylko ogranicza ich liczbę', 'Bo pula zamienia je w demony', 'Bo zajmują za dużo pamięci'], 'Pule wymyślono, by oszczędzać drogie wątki. Tu nie ma czego oszczędzać.'),
    20: Q('D', 'Baza ma 10 połączeń, a masz 5000 wątków wirtualnych. Co zrobić?', ['Zmniejszyć liczbę klientów do 10', 'Wrócić do jednego wątku', 'Otworzyć 5000 połączeń', 'Pilnować połączeń semaforem lub pulą połączeń'], 'Ogranicz to, czego brakuje, a nie liczbę wątków. Reszta zaczeka prawie za darmo.'),
    21: Q('C', 'Jak wygląda kod w wątku wirtualnym w porównaniu z łańcuchem CompletableFuture?', ['Jest dłuższy i wymaga nowych klas', 'Nie może rzucać wyjątków', 'To zwykłe linie jedna pod drugą', 'Nie może mieć zmiennych lokalnych'], 'Zwykłe try/catch i zwykły ślad stosu. Łatwiej to czytać i szukać błędów.'),
    22: Q('B', 'Co się stanie: Thread.ofVirtual().unstarted(task).setPriority(10)?', ['Wątek dostanie więcej czasu', 'Nic, prośba jest pomijana', 'Wyjątek', 'Wątek stanie się zwykły'], 'Wątki wirtualne mają zawsze priorytet 5.'),
    23: Q('C', 'main uruchamia wątek wirtualny i kończy się bez join(). Co z zadaniem?', ['Zawsze się dokończy', 'Wykona się w main', 'Może zostać ucięte', 'Zmieni się w zwykły wątek'], 'Wątki wirtualne są demonami, więc nie trzymają programu.'),
    24: Q('C', 'Co wypisze:', ['0', '99', '100', 'mniej niż 100'], 'Po bloku try wszystkie zadania są skończone, a licznik jest bezpieczny.', M('', 'AtomicInteger done = new AtomicInteger();\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 100; i++) pool.execute(() -> done.incrementAndGet());\n}\nSystem.out.println(done.get());')),
    25: Q('B', 'Dwa wątki wirtualne zwiększają zwykłe pole int. Czy to bezpieczne?', ['Tak, działają po kolei', 'Nie, wyścig jest taki sam', 'Tak, na jednym nośniku', 'Nie, bo int jest za mały'], 'Mogą działać naraz na dwóch rdzeniach. Potrzebny jest AtomicInteger albo blokada.'),
    26: Q('C', 'Ile nośników jest domyślnie na komputerze z 8 rdzeniami?', ['1', '200', '8', 'Tyle, ile wątków wirtualnych'], 'Java dobiera je do rdzeni. Więcej nie pomogłoby w obliczeniach.'),
    27: Q('D', 'Po sleep() wątek wirtualny wraca na inny nośnik. Czy Twój kod to zauważy?', ['Tak, zmienią się zmienne lokalne', 'Tak, zniknie ThreadLocal', 'Tak, currentThread() będzie inny', 'Nie, to ten sam wątek wirtualny'], 'Zmienne, ThreadLocal i tożsamość wędrują razem z nim.'),
    28: Q('A', 'W Javie 21 czekanie wewnątrz synchronized miało wadę. Jaką?', ['Wątek nie schodził z nośnika', 'Blokada była pomijana', 'Wątek się kończył', 'synchronized nie działał'], 'Kilka takich wątków potrafiło zająć wszystkie nośniki. Poprawiono to w Javie 24.'),
    29: Q('B', 'Projekt jest na Javie 21 i długo czeka na sieć wewnątrz synchronized. Co zrobić?', ['Nic, to bez znaczenia', 'Użyć ReentrantLock albo przejść na Javę 24+', 'Dodać drugi synchronized', 'Zwiększyć liczbę klientów'], 'Przy ReentrantLock wątek normalnie schodzi z nośnika. Krótkie bloki bez czekania możesz zostawić.'),
    30: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'null'], 'Wątek wirtualny jest demonem zawsze i nie da się tego zmienić.', M('', 'System.out.println(Thread.startVirtualThread(() -> { }).isDaemon());')),
    31: Q('B', 'Trzymasz w ThreadLocal bufor 1 MB, a wątków wirtualnych jest 50 000. Skutek?', ['Jeden wspólny bufor', 'Potrzeba do 50 GB pamięci', 'Bufor zmieni się w plik', 'Nic, wirtualne nie mają pamięci'], 'Każdy wątek ma własny egzemplarz. Lepsza jest mała pula buforów w kolejce.'),
    32: Q('B', 'Czy w zadaniu z executora wirtualnego trzeba wołać remove() na ThreadLocal?', ['Tak, inaczej zobaczy je następne zadanie', 'Nie, wątek znika razem z zadaniem', 'Tak, bo inaczej zadanie się nie skończy', 'Nie, bo ThreadLocal tu nie działa'], 'Wątek nie jest używany ponownie. Kod wspólny ze zwykłą pulą i tak powinien sprzątać.'),
    33: Q('C', 'Jak włączyć wątki wirtualne w Spring Boot 3.2 i nowszym?', ['Przepisać wszystkie kontrolery', 'Dodać @Virtual do każdej metody', 'spring.threads.virtual.enabled=true', 'Usunąć bazę danych'], 'Każde żądanie dostanie własny wątek wirtualny. Potem sprawdź, czy baza zniesie większy ruch.'),
    34: Q('D', 'Po włączeniu wątków wirtualnych baza zgłasza brak wolnych połączeń. Czemu?', ['Wątki wirtualne psują bazę', 'Baza nie zna Javy 21', 'Połączenia są teraz większe', 'Pula 200 wątków wcześniej sama ograniczała ruch'], 'Zniknęło ukryte ograniczenie. Ustaw limit i czas oczekiwania na połączenie.'),
    35: Q('A', 'Zadanie: 5 ms liczenia i 95 ms czekania. 8 rdzeni. Ile takich zadań na sekundę zniesie procesor?', ['Około 1600', 'Około 80', 'Około 8', 'Bez ograniczeń'], 'Jeden rdzeń mieści 1000 / 5 = 200 zadań, a osiem 1600. Dalej nie pomogą żadne wątki.'),
    36: Q('C', 'Co wypisze:', ['wyjątek', 'puste', 'przerwany', 'koniec snu'], 'interrupt() budzi śpiący wątek wirtualny tak samo jak zwykły.', M('', 'Thread thread = Thread.startVirtualThread(() -> {\n    try {\n        Thread.sleep(10_000);\n        System.out.println("koniec snu");\n    } catch (InterruptedException e) {\n        System.out.println("przerwany");\n    }\n});\nthread.interrupt();\nthread.join();')),
    37: Q('C', 'Zadanie zlecone przez submit() rzuciło wyjątek, a nikt nie sprawdził Future. Co widać?', ['Program się kończy', 'Wyjątek w main', 'Nic', 'Zadanie rusza od nowa'], 'Błąd siedzi w Future. Sprawdź get() lub state(), albo złap go w zadaniu i zapisz.'),
    38: Q('D', 'Jak zrobić zrzut wszystkich wątków, także wirtualnych?', ['Zwykłym jstack', 'Thread.activeCount()', 'Menedżerem zadań', 'jcmd <pid> Thread.dump_to_file plik'], 'Zwykły jstack pokazuje głównie zwykłe wątki. Tysięcy wirtualnych tam nie znajdziesz.'),
    39: Q('A', 'Co mówi Thread.activeCount(), gdy działa 10 000 wątków wirtualnych?', ['Kilka, bo liczy tylko zwykłe', '10 000', '0', 'Dokładnie tyle, ile rdzeni'], 'Licz je sam: AtomicInteger na wejściu i w finally.'),
    40: Q('C', 'Kiedy zysk z wątków wirtualnych będzie prawie zerowy?', ['Przy 5000 klientach czekających na bazę', 'Przy pobieraniu 1000 stron', 'Przy 10 zadaniach naraz', 'Przy serwerze czatu'], 'Dziesięć zwykłych wątków to żaden koszt. Zysk rośnie z liczbą czekających.'),
    41: Q('A', 'Wątek wirtualny liczy przez 10 s bez czekania. Co z nośnikiem?', ['Jest zajęty przez cały ten czas', 'Zmienia wątek co milisekundę', 'Odrzuca zadanie po sekundzie', 'Tworzy nowy rdzeń'], 'Java nie odbiera nośnika na siłę. Długie obliczenia daj osobnej puli.'),
    42: Q('B', 'Osiem takich obliczeń na 8 rdzeniach. Co z tysiącem innych wątków wirtualnych?', ['Pójdą na dodatkowe rdzenie', 'Poczekają, bo nośniki są zajęte', 'Zostaną zamknięte', 'Zamienią się w zwykłe'], 'Serwer przestaje wtedy odpowiadać. Obliczenia trzymaj z dala od obsługi klientów.'),
    43: Q('C', 'Co wypisze:', ['10', '7', '5', '1'], 'Priorytet wątku wirtualnego jest stały i wynosi 5.', M('', 'Thread thread = Thread.ofVirtual().unstarted(() -> { });\nthread.setPriority(10);\nSystem.out.println(thread.getPriority());')),
    44: Q('C', 'Czy jedno żądanie do bazy będzie szybsze w wątku wirtualnym?', ['Tak, dwa razy', 'Tak, bo omija sieć', 'Nie, trwa tyle samo', 'Nie, trwa dużo dłużej'], 'Rośnie liczba żądań obsługiwanych naraz, a nie szybkość jednego.'),
    45: Q('A', 'Jaka jest różnica między startVirtualThread() i ofVirtual().unstarted()?', ['Pierwszy od razu rusza, drugi czeka na start()', 'Pierwszy jest zwykły, a drugi wirtualny', 'Drugi działa dwa razy', 'Pierwszy nie zwraca wątku'], 'unstarted() przydaje się, gdy przed startem chcesz coś jeszcze przygotować.'),
    46: Q('D', 'Zadanie najpierw czeka na sieć 20 ms, potem 5 ms w bazie z limitem 10. Gdzie postawić semafor?', ['Wokół całego zadania', 'Wokół samej sieci', 'W main przed executorem', 'Tylko wokół bazy'], 'Dłuższy zakres ograniczyłby też sieć, która zniosłaby więcej.'),
    47: Q('A', '200 zadań potrzebuje bazy po 10 ms, a połączeń jest 10. Najkrótszy czas?', ['Około 200 ms', 'Około 10 ms', 'Około 2 s', 'Około 20 ms'], '200 / 10 = 20 rund po 10 ms. Liczba wątków nic tu nie zmieni.'),
    48: Q('D', 'Co wypisze:', ['0', '1', '7', '3'], 'Semafor wpuszcza trzech, a czwarty tryAcquire() się nie uda.', M('', 'Semaphore semaphore = new Semaphore(3);\nint entered = 0;\nfor (int i = 0; i < 4; i++) if (semaphore.tryAcquire()) entered++;\nSystem.out.println(entered);')),
    49: Q('D', 'Która praca jest głównie czekaniem?', ['Kompresja filmu', 'Szukanie liczb pierwszych', 'Szyfrowanie dysku', 'Zapytanie do serwisu pogody'], 'Procesor wysyła pytanie i nic nie robi, aż przyjdzie odpowiedź.'),
    50: Q('D', 'Czytasz 10 000 plików z jednego dysku w wątkach wirtualnych. Co ogranicza?', ['Liczba wątków', 'Nazwy plików', 'Liczba rdzeni', 'Szybkość dysku'], 'Zwykłe odczyty plików mogą też zajmować nośnik. Zmierz i ewentualnie ogranicz semaforem.'),
    51: Q('A', 'Czym różni się zamiana newFixedThreadPool(200) na executor wirtualny?', ['Znika limit 200 zadań naraz', 'Zadania zaczną iść po kolei', 'Znikają wyjątki', 'Trzeba przepisać zadania'], 'Kod zadań zostaje ten sam. Sprawdź, co wcześniej chronił limit 200.'),
    52: Q('C', 'Co jest prawdą o liczbie wątków wirtualnych?', ['Najwyżej 1000', 'Musi być potęgą dwójki', 'Ogranicza ją głównie pamięć', 'Najwyżej tyle, ile rdzeni'], 'Setki tysięcy są realne. Liczą się dane, które każde zadanie trzyma w zmiennych.'),
    53: Q('B', 'Każde z 100 000 zadań trzyma listę 100 kB. Ile pamięci potrzeba?', ['Około 100 kB', 'Około 10 GB', 'Około 100 MB', 'Nic, bo wątki są lekkie'], '100 000 · 100 kB. Wątki są tanie, ale ich dane już nie.'),
    54: Q('B', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Executor uruchamia każde zadanie w nowym wątku wirtualnym.', M('', 'try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    System.out.println(pool.submit(() -> Thread.currentThread().isVirtual()).get());\n}')),
    55: Q('A', 'CompletableFuture.supplyAsync(praca, executorWirtualny). Co to daje?', ['Czekanie na sieć nie zajmuje wspólnej puli', 'Obietnica jest od razu gotowa', 'Praca wykona się w main', 'Nie trzeba wołać join()'], 'Łączysz wygodne thenCombine() z tanimi wątkami.'),
    56: Q('C', 'Kiedy wolisz zwykły wątek od wirtualnego?', ['Dla tysiąca żądań do sieci', 'Dla każdego klienta serwera', 'Dla jednego pomocnika działającego cały czas', 'Dla krótkiego zapytania do bazy'], 'Jeden wątek nic nie kosztuje, a możesz mu ustawić priorytet i stan demona.'),
    57: Q('B', 'Jak najprościej sprawdzić, czy program zyska na wątkach wirtualnych?', ['Policzyć linie kodu', 'Zobaczyć, czy wątki głównie czekają', 'Sprawdzić wersję systemu', 'Zwiększyć pamięć'], 'W zrzucie szukaj wątków stojących na odczycie z sieci i zadań w kolejce.'),
    58: Q('A', 'Jeden klient wysyła 100 000 żądań. Czemu serwer z wątkami wirtualnymi nadal potrzebuje limitu?', ['Każde żądanie zajmuje pamięć i bazę', 'Bo wątki się skończą po 1000', 'Bo Java tego wymaga', 'Bo procesor liczy wątki'], 'Tani wątek nie oznacza darmowej pracy. Nadmiar odrzucaj od razu.'),
    59: Q('D', 'Wątek wirtualny czeka na ReentrantLock.lock(). Co z nośnikiem?', ['Stoi zablokowany', 'Kończy się', 'Przejmuje blokadę', 'Obsługuje inne wątki'], 'To czekanie jak każde inne: wątek schodzi z nośnika i wraca, gdy dostanie blokadę.'),
    60: Q('A', 'Co wypisze:', ['a b', 'b a', 'a', 'b'], 'join() sprawia, że „b” pojawia się dopiero po zakończeniu wątku.', M('', 'Thread thread = Thread.startVirtualThread(() -> System.out.print("a "));\nthread.join();\nSystem.out.println("b");')),
    61: Q('A', 'Czemu Java może mieć tanie wątki wirtualne, a system nie?', ['Ich stos to mały obiekt w pamięci Javy', 'Bo działają bez procesora', 'Bo zapisuje je na dysku', 'Bo wykonuje je tylko raz dziennie'], 'Rośnie i maleje według potrzeb. Systemowy trzeba zarezerwować z góry.'),
    62: Q('B', 'Czat ma 50 000 połączonych osób, a pisze naraz 100. Ile pracy mają nośniki?', ['Dla 50 000 osób', 'Dla około 100 osób', 'Żadnej', 'Zawsze maksymalną'], 'Reszta wątków czeka i zajmuje tylko trochę pamięci.'),
    63: Q('B', 'Executor wirtualny i shutdownNow(). Co dostaną śpiące zadania?', ['Nic', 'Przerwanie, jak w zwykłej puli', 'Dodatkowy czas', 'Nowy nośnik'], 'sleep() i czekanie na kolejkę rzucą InterruptedException. Zadanie powinno się wtedy skończyć.'),
    64: Q('A', 'Jak wątki wirtualne mają się do WebFlux i podobnych bibliotek?', ['Dają podobną skalę przy zwykłym kodzie', 'Wymagają ich do działania', 'Działają tylko razem', 'Są ich starszą wersją'], 'Kod reaktywny osiąga tę skalę przez łańcuchy wywołań, które trudniej czytać i badać.'),
    65: Q('A', 'Co wypisze:', ['5', '0', '1', '4'], 'Każde z 5 zadań dostaje nowy wątek, więc wartość początkowa powstaje 5 razy.', M('', 'AtomicInteger created = new AtomicInteger();\nThreadLocal<Object> local = ThreadLocal.withInitial(() -> created.incrementAndGet());\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 5; i++) pool.execute(() -> local.get());\n}\nSystem.out.println(created.get());')),
    66: Q('C', 'W Thread.ofVirtual() która metoda ustawia reakcję na niezłapany wyjątek?', ['catchAll()', 'onError()', 'uncaughtExceptionHandler()', 'exceptionally()'], 'Działa dla zadań z execute(). Błędy z submit() trafiają do Future.'),
    67: Q('C', 'Trzy kroki po 20 ms, każdy zależy od poprzedniego. Ile trwa jedno żądanie w wątku wirtualnym?', ['20 ms', 'Mniej niż 1 ms', '60 ms', '180 ms'], 'Kroki idą po kolei. Naraz idą różne żądania, a nie kroki jednego.'),
    68: Q('B', 'Te trzy kroki są niezależne. Jak skrócić żądanie do 20 ms?', ['Użyć jednego wątku', 'Uruchomić każdy we własnym wątku i poczekać', 'Zwiększyć priorytet', 'Dodać synchronized'], 'Wątki wirtualne są tak tanie, że wolno dać osobny nawet na 20 ms czekania.'),
    69: Q('D', 'Co robi invokeAll(lista zadań) na executorze wirtualnym?', ['Uruchamia tylko pierwsze', 'Zwraca najszybszy wynik', 'Uruchamia zadania po kolei', 'Uruchamia wszystkie i czeka na koniec'], 'Dostajesz listę Future w kolejności zadań. Najszybszy wynik daje invokeAny().'),
    70: Q('D', 'Test porównał 100 zadań sleep(10) w puli 100 zwykłych wątków i w wirtualnych. Czemu wyszło podobnie?', ['Test jest zepsuty', 'sleep() nie działa w wirtualnych', 'Wirtualne są wolniejsze', 'Pula miała wątek dla każdego zadania'], 'Różnica pojawi się, gdy zadań będzie dużo więcej niż wątków w puli.'),
    71: Q('B', 'Co wypisze:', ['RUNNABLE', 'NEW', 'TERMINATED', 'WAITING'], 'Wątek z unstarted() czeka na wywołanie start().', M('', 'System.out.println(Thread.ofVirtual().unstarted(() -> { }).getState());')),
    72: Q('C', 'Kto rozdziela wątki wirtualne między nośniki?', ['System operacyjny', 'Baza danych', 'Java', 'Programista w pętli'], 'System widzi tylko kilka nośników i nie wie nic o tysiącach wątków wirtualnych.'),
    73: Q('D', 'Biblioteka w języku C blokuje się w środku wywołania. Co z wątkiem wirtualnym?', ['Zejdzie z nośnika', 'Skończy się wyjątkiem', 'Zmieni język', 'Zostanie na nośniku i go zajmie'], 'Java nie umie odłożyć wątku w obcym kodzie. Takie wywołania daj osobnej, zwykłej puli.'),
    74: Q('B', 'Kod liczy żądania w polu static int przez ++. Przed zmianą na wątki wirtualne „działało”. Co powiesz?', ['Wątki wirtualne to zepsuły', 'Błąd był wcześniej, teraz widać go częściej', 'Trzeba wrócić do Javy 8', 'Trzeba użyć long'], 'Więcej zadań naraz to więcej zderzeń. Użyj AtomicInteger lub LongAdder.'),
    75: Q('B', 'Co wypisze:', ['3 2 1', '1 2 3', '2 1 3', '1 3 2'], 'Czekasz na każdy wątek przed uruchomieniem następnego, więc idą po kolei.', M('', 'for (int i = 1; i <= 3; i++) {\n    int number = i;\n    Thread.startVirtualThread(() -> System.out.print(number + (number < 3 ? " " : "\\n"))).join();\n}')),
    76: Q('A', 'Trzeba pobrać 10 000 adresów z jednego serwera. Jak zrobić to uprzejmie?', ['Wątki wirtualne i semafor na kilka pobrań naraz', '10 000 pobrań w jednej chwili', 'Jeden wątek i brak limitu czasu', 'Pula 10 000 zwykłych wątków'], 'Technicznie dałbyś radę wysłać wszystko, ale serwer może Cię zablokować lub paść.'),
    77: Q('C', 'Która zmiana kodu jest potrzebna, by czekające zadanie schodziło z nośnika?', ['Dodać yield() po każdej linii', 'Napisać własny planista', 'Żadna, zwykłe sleep() i sieć już to robią', 'Zamienić pętle na strumienie'], 'Zmieniono wnętrze bibliotek Javy, a nie sposób pisania.'),
    78: Q('D', 'Zadania z wątków wirtualnych logują do jednego pliku z długą blokadą. Co zobaczysz?', ['Większą szybkość', 'Zniknięcie logów', 'Błąd kompilacji', 'Kolejkę do pliku'], 'Wspólne wąskie gardło działa jak zawsze. Pisz logi z jednego wątku przez kolejkę.'),
    79: Q('C', 'Co wypisze:', ['FAILED', 'RUNNING', 'SUCCESS', 'CANCELLED'], 'Po bloku try zadanie jest skończone i miało wynik.', M('', 'Future<Integer> future;\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    future = pool.submit(() -> 5);\n}\nSystem.out.println(future.state());')),
    80: Q('A', 'Zadanie wymaga 2 sekund obliczeń i pochodzi od klienta www. Jak je uruchomić?', ['W osobnej puli wielkości liczby rdzeni', 'W wątku obsługującym klienta', 'W 1000 wątkach wirtualnych', 'W metodzie main'], 'Wątek klienta poczeka tanio na wynik, a nośniki będą wolne dla innych.'),
    81: Q('D', 'Ile kosztuje utworzenie wątku wirtualnego?', ['Około sekundy', 'Tyle co nowy proces', 'Tyle co otwarcie pliku', 'Zwykle około mikrosekundy lub mniej'], 'Dlatego nie trzeba ich trzymać na zapas. Zwykły wątek kosztuje dziesiątki mikrosekund.'),
    82: Q('D', 'Który opis wątków wirtualnych jest mitem?', ['Są tanie podczas czekania', 'Są demonami', 'Mogą się ścigać o dane', 'Przyspieszają każdy program'], 'Zwiększają liczbę czekających zadań, a nie szybkość procesora czy bazy.'),
    83: Q('B', 'Na serwerze 10 000 wątków wirtualnych czeka na semafor bazy. Co zobaczy klient?', ['Szybką odpowiedź', 'Długie czekanie, więc ustaw limit', 'Pustą stronę', 'Nic nie zauważy'], 'tryAcquire() z limitem czasu i jasny komunikat są lepsze niż minuta ciszy.'),
    84: Q('A', 'Co wypisze:', ['1000', 'mniej niż 1000', '0', '1'], 'synchronized chroni licznik także w wątkach wirtualnych.', M('static int counter;\n\nstatic synchronized void increment() {\n    counter++;\n}', 'try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 1000; i++) pool.execute(() -> increment());\n}\nSystem.out.println(counter);')),
    85: Q('C', 'Czemu parallelStream() nie działa na wątkach wirtualnych?', ['Bo jest za stary', 'Bo wymaga jednego rdzenia', 'Bo służy do obliczeń, a tam liczą się rdzenie', 'Bo strumienie nie znają wątków'], 'Używa wspólnej puli o wielkości dobranej do procesora.'),
    86: Q('D', 'Masz zadanie: 100 zapytań do sieci i na końcu posortowanie wyników. Co wybrać?', ['Tylko parallel()', 'Jeden wątek do wszystkiego', '100 rdzeni', 'Zapytania w wątkach wirtualnych, potem zwykłe sort()'], 'Każdy etap dostaje narzędzie do swojej pracy.'),
    87: Q('C', 'Jak ograniczyć czas pojedynczego zadania w wątku wirtualnym?', ['Priorytetem', 'Rozmiarem puli', 'future.get(2, SECONDS) i cancel(true)', 'Dłuższą nazwą'], 'cancel(true) przerwie wątek, a ten ma zareagować. Limit ustaw też w kliencie HTTP.'),
    88: Q('B', 'Co wypisze:', ['wyjątek', 'zepsute', 'null', 'nic'], 'Wyjątek z zadania jest zapisany w Future i można go odczytać.', M('', 'Future<Object> future;\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    future = pool.submit(() -> {\n        throw new IllegalStateException("zepsute");\n    });\n}\nSystem.out.println(future.exceptionNow().getMessage());')),
    89: Q('B', 'Trzeba przetwarzać zadania pojedynczo, w kolejności. Czy wątki wirtualne to dobry wybór?', ['Tak, executor sam zachowa kolejność', 'Nie, użyj newSingleThreadExecutor()', 'Tak, z priorytetem 10', 'Nie, kolejności nie da się uzyskać'], 'Executor wirtualny uruchamia wszystko naraz, więc kolejność jest przypadkowa.'),
    90: Q('B', 'Wątek wirtualny a korutyna z Kotlina: co je łączy?', ['Obie wymagają osobnego procesora', 'Obie zwalniają zwykły wątek podczas czekania', 'Obie działają tylko na telefonie', 'Nic'], 'W Javie nie trzeba oznaczać metod słowem typu suspend, wystarczy zwykły kod.'),
    91: Q('A', 'Profiler pokazuje 100% procesora na serwerze. Czy dodać wątki wirtualne?', ['Nie, brakuje mocy, a nie wątków', 'Tak, odciążą procesor', 'Tak, po 1000 na rdzeń', 'Nie, trzeba je zakazać'], 'Znajdź, co tyle liczy. Wątki wirtualne pomagają, gdy procesor się nudzi, a klienci czekają.'),
    92: Q('D', 'Procesor zajęty w 5%, a klienci czekają w kolejce do puli 200 wątków. Co zrobić?', ['Kupić szybszy procesor', 'Zmniejszyć pulę', 'Dodać obliczenia', 'Przejść na wątki wirtualne'], 'To wzorcowy przypadek. Pilnuj tylko, czy baza i inne serwisy zniosą większy ruch.'),
    93: Q('D', 'Co wypisze:', ['klient-0', 'klient-1', 'klient-', 'klient-7'], 'Drugi argument name() to numer pierwszego wątku.', M('', 'ThreadFactory factory = Thread.ofVirtual().name("klient-", 7).factory();\nSystem.out.println(factory.newThread(() -> { }).getName());')),
    94: Q('D', 'Która para jest dobrana poprawnie?', ['Sortowanie i 1000 wątków wirtualnych', 'Serwer czatu i jeden wątek', 'Obliczenia i newCachedThreadPool()', 'Wiele zapytań HTTP i wątki wirtualne'], 'Czekanie do wirtualnych, liczenie do puli wielkości procesora.'),
    95: Q('A', 'W recenzji widzisz newFixedThreadPool(50, Thread.ofVirtual().factory()). Co proponujesz?', ['Nowy wątek na zadanie, a limit semaforem', 'Zwiększyć 50 do 51', 'Dodać drugą taką pulę', 'Zamienić na new Thread()'], 'Semafor stoi dokładnie tam, gdzie jest coś ograniczonego, a reszta zadania płynie swobodnie.'),
    96: Q('D', 'Pętla while(!gotowe) {} w wątku wirtualnym. Co jest złe?', ['Nie skompiluje się', 'Wątek zaśnie na zawsze', 'Zużyje dysk', 'Zajmuje nośnik i rdzeń, zamiast czekać'], 'Użyj CountDownLatch, kolejki lub sleep(). Wtedy wątek zejdzie z nośnika.'),
    97: Q('C', 'Czemu pierwsze uruchomienie 100 000 wątków wirtualnych trwa dłużej niż 10 ms czekania?', ['Bo wątki idą po kolei', 'Bo system je blokuje', 'Bo utworzenie i rozdzielenie też kosztuje', 'Bo sleep() liczy sekundy'], 'Koszt jednego jest mały, ale razy 100 000 daje się zauważyć.'),
    98: Q('A', 'Co zostaje bez zmian przy przejściu na wątki wirtualne?', ['Zasady ochrony wspólnych danych', 'Rozmiar puli', 'Limit 200 klientów', 'Zużycie pamięci na wątek'], 'Wyścigi, zakleszczenia i widoczność działają dokładnie tak samo.'),
    99: Q('A', 'Co wypisze:', ['200', '10', '0', '100'], 'invokeAll() uruchamia wszystkie zadania i oddaje po jednym Future na każde.', M('', 'List<Callable<Integer>> tasks = new ArrayList<>();\nfor (int i = 0; i < 200; i++) tasks.add(() -> 1);\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    int sum = 0;\n    for (var future : pool.invokeAll(tasks)) sum += future.get();\n    System.out.println(sum);\n}')),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Dużo czekania: wirtualne, dużo liczenia: rdzenie', 'Wirtualne zawsze zamiast zwykłych', 'Im więcej wątków, tym szybszy procesor', 'Wątki wirtualne trzymaj w puli'], 'A to, czego naprawdę brakuje, np. połączeń do bazy, ogranicz semaforem.'),
  },
  grafiki: [
    { plik: 'q-rundy', pytania: [11, 14, 15], svg: ['warstwy', { title: '1000 zadań, każde czeka 50 ms',
      alt: 'Jeden wątek: 50 s. Pula 100: 500 ms. Wirtualne: trochę ponad 50 ms.',
      rows: [{ name: '1 wątek', desc: '1000 rund po 50 ms', tag: '50 s', tone: 'no' }, { name: 'pula 100', desc: '10 rund po 50 ms', tag: '500 ms', tone: 'host' }, { name: 'wirtualne', desc: '1 runda, wszystkie czekają razem', tag: 'ponad 50 ms', tone: 'ok' }], note: 'Procesor w każdym wierszu prawie nic nie robi.' }] },
    { plik: 'q-pamiec', pytania: [3, 9, 53, 61], svg: ['warstwy', { title: '100 000 wątków: ile pamięci?',
      alt: 'Zwykłe: około 100 GB stosów. Wirtualne: około 0,2 GB. Wirtualne z danymi po 100 kB: około 10 GB.',
      rows: [{ name: 'zwykłe', desc: 'po 1 MB zarezerwowanego stosu', tag: '100 GB', tone: 'no' }, { name: 'wirtualne', desc: 'po około 2 kB, gdy czekają', tag: '0,2 GB', tone: 'ok' }, { name: 'wirtualne + dane', desc: 'gdy każdy trzyma jeszcze 100 kB', tag: '10 GB', tone: 'host' }], note: 'Sam wątek jest tani. Pilnuj tego, co trzyma.' }] },
    { plik: 'q-semafor', pytania: [19, 20, 46, 95], svg: ['warstwy', { title: 'Zadanie: sieć 20 ms, baza 5 ms (limit 10)',
      alt: 'Pula 10: ogranicza sieć i bazę. Semafor: ogranicza tylko bazę.',
      rows: [{ name: 'pula 10 wątków', desc: 'na sieć też czeka najwyżej 10 zadań', tag: 'za ciasno', tone: 'no' }, { name: 'bez limitu', desc: 'baza dostaje tysiące zapytań naraz', tag: 'awaria bazy', tone: 'no' }, { name: 'semafor przy bazie', desc: 'sieć bez limitu, w bazie najwyżej 10', tag: 'dobrze', tone: 'ok' }], note: 'Ogranicz to, czego brakuje, a nie wątki.' }] },
    { plik: 'q-nosnik', pytania: [41, 42, 73, 96], svg: ['warstwy', { title: 'Czy wątek schodzi z nośnika?',
      alt: 'sleep, sieć, blokada: schodzi. Obliczenia, pusta pętla, obcy kod: nie schodzi.',
      rows: [{ name: 'sleep(), sieć', desc: 'oddaje nośnik na czas czekania', tag: 'schodzi', tone: 'ok' }, { name: 'lock(), kolejka', desc: 'tak samo, od Javy 24 także synchronized', tag: 'schodzi', tone: 'ok' }, { name: 'długie obliczenia', desc: 'pracuje, więc nie ma kiedy zejść', tag: 'zajmuje', tone: 'no' }, { name: 'kod w języku C', desc: 'Java nie umie go odłożyć', tag: 'zajmuje', tone: 'no' }], note: 'Zajęte wszystkie nośniki = stoją wszystkie wątki wirtualne.' }] },
    { plik: 'q-diagnoza', pytania: [57, 91, 92], svg: ['warstwy', { title: 'Klienci czekają. Czy pomogą wątki wirtualne?',
      alt: 'Procesor 5%: tak. Procesor 100%: nie. Baza zajęta: nie.',
      rows: [{ name: 'procesor 5%', desc: 'wszystkie wątki puli czekają na odpowiedzi', tag: 'tak', tone: 'ok' }, { name: 'procesor 100%', desc: 'brakuje mocy, zmniejsz obliczenia', tag: 'nie', tone: 'no' }, { name: 'baza przeciążona', desc: 'więcej zapytań tylko pogorszy sprawę', tag: 'nie', tone: 'no' }], note: 'Najpierw sprawdź, czego brakuje: wątków, procesora czy bazy.' }] },
  ],
};
