// 05/18 Lock i ReentrantLock
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const LK = 'util.concurrent.locks.ReentrantLock', CO = 'util.concurrent.locks.Condition', TU = 'util.concurrent.TimeUnit', AI = 'util.concurrent.atomic.AtomicInteger', F = 'util.function.IntConsumer';
const START = `interface Task {
    void run() throws InterruptedException;
}

static Thread start(Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    thread.start();
    return thread;
}

`;
const RUN = `static void runThreads(int count, IntConsumer task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> task.accept(number));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const LOCK = `static final ReentrantLock LOCK = new ReentrantLock();
`;
const BUF = `static class BoundedBuffer {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;

    BoundedBuffer(int capacity) {
        this.capacity = capacity;
    }

    void put(int value) throws InterruptedException {
        lock.lock();
        try {
            while (queue.size() == capacity) notFull.await();
            queue.add(value);
            notEmpty.signal(); // budzi jednego zabierającego
        } finally {
            lock.unlock();
        }
    }

    int take() throws InterruptedException {
        lock.lock();
        try {
            while (queue.isEmpty()) notEmpty.await();
            int value = queue.remove();
            notFull.signal(); // budzi jednego wkładającego
            return value;
        } finally {
            lock.unlock();
        }
    }
}

`;
const B = ['util.ArrayDeque', 'util.Queue', LK, CO];
const HOLD = `// zajmuje blokadę na podany czas i wraca, gdy już jest zajęta
static Thread hold(ReentrantLock lock, long millis) throws InterruptedException {
    CountDownLatch taken = new CountDownLatch(1);
    Thread thread = start(() -> {
        lock.lock();
        try {
            taken.countDown();
            Thread.sleep(millis);
        } finally {
            lock.unlock();
        }
    });
    taken.await();
    return thread;
}

`;
const CDL = 'util.concurrent.CountDownLatch';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`synchronized` każe czekać do skutku. Czasem wolisz powiedzieć: „poczekam sekundę, a potem zrobię coś innego”. Do tego służy `ReentrantLock`: ta sama ochrona, ale z większą kontrolą.' },
    { naglowek: 'Czym jest Lock / ReentrantLock', nowyNaglowek: 'ReentrantLock', tekst: 'To zwykły obiekt, który pełni rolę blokady:\n\n- `lock()`: zajmij, czekaj ile trzeba.\n- `unlock()`: zwolnij.\n- `tryLock()`: zajmij, jeśli jest wolna, i nie czekaj.\n- `tryLock(1, TimeUnit.SECONDS)`: czekaj najwyżej sekundę.\n\nReentrant znaczy, że ten sam wątek może wejść ponownie, tak jak w `synchronized`.' },
    { naglowek: 'Lock jako klucz, o który trzeba samemu zadbać', nowyNaglowek: 'Klucz do pokoju', tekst: '`synchronized` to drzwi, które zamykają się i otwierają same. `ReentrantLock` to klucz z recepcji: możesz zapytać, czy jest wolny, i odejść. Musisz go jednak sam oddać. Kto wyjdzie z kluczem w kieszeni, zablokuje pokój wszystkim.' },
    { naglowek: 'Lock vs synchronized — porównanie', nowyNaglowek: 'Porównanie', tekst: 'Szybkość jest dziś podobna. Wybierasz ze względu na możliwości:', kod: `                               synchronized   ReentrantLock
zwolni się sama                tak            nie, potrzebne finally
próba bez czekania             nie            tryLock()
czekanie z limitem             nie            tryLock(czas, jednostka)
można przerwać czekanie        nie            lockInterruptibly()
kilka poczekalni               nie            newCondition()
kolejka „kto pierwszy”         nie            new ReentrantLock(true)`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Blokada jest zajęta. Co robi wątek?',
      alt: 'lock czeka do skutku, tryLock wraca od razu, tryLock z czasem czeka do limitu, lockInterruptibly czeka i można go przerwać.',
      rows: [{ name: 'lock()', desc: 'czeka, aż się zwolni', tag: 'do skutku', tone: 'host' }, { name: 'tryLock()', desc: 'od razu zwraca false', tag: 'nie czeka', tone: 'ok' }, { name: 'tryLock(1, SECONDS)', desc: 'czeka, potem zwraca false', tag: 'do 1 s', tone: 'net' }, { name: 'lockInterruptibly()', desc: 'czeka, ale reaguje na interrupt()', tag: 'do przerwania', tone: 'vio' }], note: 'synchronized zachowuje się jak pierwszy wiersz.' }] } },
    { naglowek: 'Poprawny wzorzec: unlock() zawsze w finally', nowyNaglowek: 'Zawsze lock, try, finally', tekst: 'Zajmij blokadę tuż przed `try`, a zwolnij w `finally`. Zadziała także po wyjątku i po `return`:', kod: `private final ReentrantLock lock = new ReentrantLock();

void add(int amount) {
    lock.lock();
    try {
        balance += amount;
    } finally {
        lock.unlock();
    }
}` },
    { naglowek: 'tryLock() — bez czekania i z timeoutem', nowyNaglowek: 'Praktyka: nie czekaj w nieskończoność', tekst: '`unlock()` wołaj tylko wtedy, gdy blokadę naprawdę zdobyto:', kod: `if (lock.tryLock(1, TimeUnit.SECONDS)) {
    try {
        updateReport();
    } finally {
        lock.unlock();
    }
} else {
    System.out.println("Zajęte, spróbuj później");
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Bezpieczne tryLock()',
      alt: 'tryLock, gdy true to try, praca, finally unlock. Gdy false inna droga bez unlock.',
      steps: [{ code: 'tryLock()', lines: ['true czy', 'false?'], tone: 'vio' }, { code: 'true: try', lines: ['pracuj na', 'danych'], tone: 'net' }, { code: 'finally', lines: ['unlock()'], tone: 'ok' }, { code: 'false: else', lines: ['zrób coś innego,', 'bez unlock()'], tone: 'host' }],
      note: 'unlock() bez zdobytej blokady rzuca IllegalMonitorStateException.' }] } },
    { naglowek: 'Jak bezpiecznie używać Lock krok po kroku', nowyNaglowek: 'Przepis', tekst: '1. Jedno pole `private final ReentrantLock lock` na wspólne dane.\n2. `lock.lock()` przed `try`.\n3. W `try` tylko praca na wspólnych danych.\n4. `lock.unlock()` jako pierwsze w `finally`.\n5. Przy `tryLock()` całość w `if`.' },
    { naglowek: 'Reentrancy — ten sam wątek może zdobyć tę samą blokadę wielokrotnie', nowyNaglowek: 'Kilka poczekalni', tekst: '`Condition` to osobna poczekalnia przy tej samej blokadzie. W buforze wkładający śpią w `notFull`, a zabierający w `notEmpty`. Budzisz więc dokładnie tych, których trzeba, i `signal()` wystarcza:', kod: `lock.lock();
try {
    while (queue.size() == capacity) notFull.await();
    queue.add(value);
    notEmpty.signal();
} finally {
    lock.unlock();
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wnętrze `ArrayBlockingQueue` i pul połączeń.\n- Zadanie okresowe: jeśli poprzednie jeszcze trwa, pomiń.\n- Serwer, który woli odpowiedzieć „zajęte”, niż wisieć.\n- Przelewy między dwoma kontami bez zakleszczenia.' },
    { naglowek: 'Pułapka: zapomniany unlock() poza finally', nowyNaglowek: 'Pułapki', tekst: '- `unlock()` poza `finally`: po wyjątku blokada zostaje zajęta na zawsze.\n- Dwa razy `lock()`, a raz `unlock()`: blokada nadal zajęta.\n- `condition.wait()` zamiast `await()`: kompiluje się, ale rzuca wyjątek.\n- `synchronized (lock)` na obiekcie `ReentrantLock` to zupełnie inna blokada.\n- Nowy `ReentrantLock` w każdej metodzie niczego nie chroni.' },
    { naglowek: 'unlock() bez finally — cichy deadlock przy wyjątku', nowyNaglowek: 'Źle: bez finally', tekst: 'Jeden błędny plik i wszystkie następne wątki czekają bez końca:', kod: `lock.lock();
process(file); // wyjątek
lock.unlock(); // tu już nie dojdziemy` },
    { naglowek: 'Naprawa: unlock() w finally', nowyNaglowek: 'Dobrze: finally', tekst: 'Wyjątek leci dalej, ale blokada jest wolna:', kod: `lock.lock();
try {
    process(file);
} finally {
    lock.unlock();
}` },
    { naglowek: 'Katalog metod: Lock / ReentrantLock / Condition', nowyNaglowek: 'Metody, które warto znać', tekst: 'Trzy ostatnie z pierwszej grupy służą do testów i logów, a nie do podejmowania decyzji:', kod: `lock.lock()                     zajmij, czekaj do skutku
lock.unlock()                   zwolnij, zawsze w finally
lock.tryLock()                  bez czekania: true/false
lock.tryLock(1, SECONDS)        z limitem: true/false
lock.lockInterruptibly()        czekaj, ale daj się przerwać
lock.newCondition()             nowa poczekalnia
lock.isLocked()                 czy ktoś trzyma
lock.isHeldByCurrentThread()    czy trzymam ja
lock.getHoldCount()             ile razy wszedłem

condition.await()               śpij i oddaj blokadę
condition.await(1, SECONDS)     śpij najwyżej sekundę
condition.signal()              obudź jednego
condition.signalAll()           obudź wszystkich` },
    { naglowek: 'Kiedy używać Lock, a kiedy synchronized', nowyNaglowek: 'Co wybrać?', tekst: 'Zacznij od `synchronized`: jest krótszy i sam się zwalnia. Po `ReentrantLock` sięgnij, gdy naprawdę potrzebujesz próby z limitem, przerywania, kilku poczekalni lub kolejki. Licznik zrób klasą atomową, a przekazywanie zadań kolejką.' },
    { naglowek: 'Podsumowanie', tekst: '`ReentrantLock` chroni tak samo jak `synchronized`, ale pozwala nie czekać, czekać z limitem i mieć kilka poczekalni. Ceną jest ręczne zwalnianie: `lock()`, `try`, a `unlock()` w `finally`. Bez tych dodatków wybierz `synchronized`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób licznik z ReentrantLock. Wypisz isLocked(), isHeldByCurrentThread() i cały obiekt blokady przed zajęciem, w środku i po zwolnieniu.', hint: 'toString() blokady pokazuje, kto ją trzyma. Zwalniaj w finally.', solution: imp(LK) + LOCK + `static int counter;

static void show(String when) {
    String text = LOCK.toString();
    System.out.println(when + ": " + LOCK.isLocked() + " " + LOCK.isHeldByCurrentThread() + " " + text.substring(text.indexOf('[')));
}

` + main(`show("przed"); // false false [Unlocked]
for (int i = 0; i < 10; i++) {
    LOCK.lock();
    try {
        counter++;
        if (i == 0) show("w środku"); // true true [Locked by thread main]
    } finally {
        LOCK.unlock();
    }
}
show("po"); // false false [Unlocked]
System.out.println(counter); // 10`, '') },
    2: { prompt: 'Cztery wątki zwiększają wspólny licznik po 10 000 razy pod ReentrantLock. Potem usuń (w drugiej metodzie) blokadę i porównaj wyniki.', hint: 'W wersji bez blokady oznacz licznik volatile, żeby kompilator nie połączył dodawań.', solution: imp(LK, F) + LOCK + `static int guarded;
static volatile int plain;

static void add() {
    LOCK.lock();
    try {
        guarded++;
    } finally {
        LOCK.unlock();
    }
}

` + RUN + main(`runThreads(4, number -> {
    for (int i = 0; i < 10_000; i++) {
        add();
        plain++;
    }
});
System.out.println("z blokadą:   " + guarded); // 40000
System.out.println("bez blokady: " + plain);   // zwykle mniej`) },
    3: { prompt: 'Metoda rzuca wyjątek, gdy trzyma blokadę. Porównaj wersję z finally i bez. Drugi wątek sprawdza przez tryLock(100 ms), czy da się wejść.', hint: 'Każda wersja dostaje własny ReentrantLock. Sprawdzaj z innego wątku, bo ten sam wszedłby ponownie.', solution: imp(LK, TU) + START + `static void withoutFinally(ReentrantLock lock) {
    lock.lock();
    Integer.parseInt("abc"); // wyjątek
    lock.unlock();           // tu nie dojdziemy
}

static void withFinally(ReentrantLock lock) {
    lock.lock();
    try {
        Integer.parseInt("abc");
    } finally {
        lock.unlock();
    }
}

static void check(String name, ReentrantLock lock) throws InterruptedException {
    start(() -> {
        boolean entered = lock.tryLock(100, TimeUnit.MILLISECONDS);
        System.out.println(name + ", inny wątek wejdzie: " + entered);
        if (entered) lock.unlock();
    }).join();
}

` + main(`ReentrantLock bad = new ReentrantLock(), good = new ReentrantLock();
try {
    withoutFinally(bad);
} catch (NumberFormatException e) {
    check("bez finally", bad); // false
}
try {
    withFinally(good);
} catch (NumberFormatException e) {
    check("z finally", good);  // true
}`) },
    4: { prompt: 'Zadanie okresowe: jeśli poprzednie jeszcze trwa, nowe ma się pominąć. Zrób runIfFree(zadanie) z tryLock() i sprawdź dwa uruchomienia naraz.', hint: 'Zwróć true albo false. unlock() tylko wtedy, gdy tryLock() dało true.', solution: imp(LK) + START + LOCK + `static boolean runIfFree(Task task) throws InterruptedException {
    if (!LOCK.tryLock()) return false; // poprzednie trwa
    try {
        task.run();
        return true;
    } finally {
        LOCK.unlock();
    }
}

` + main(`Thread first = start(() -> System.out.println("pierwsze: " + runIfFree(() -> Thread.sleep(200)))); // true
Thread.sleep(50);
System.out.println("drugie: " + runIfFree(() -> { }));  // false, pominięte
first.join();
System.out.println("trzecie: " + runIfFree(() -> { })); // true`) },
    5: { prompt: 'Sprawdź, co się stanie, gdy unlock() zawoła wątek, który nie trzyma blokady: po nieudanym tryLock() i na wolnej blokadzie.', hint: 'Typowy błąd: tryLock() wewnątrz try, a unlock() w finally bez warunku.', solution: imp(LK, CDL) + START + HOLD + `static void wrong(ReentrantLock lock) {
    try {
        if (lock.tryLock()) System.out.println("mam");
        else System.out.println("nie mam");
    } finally {
        lock.unlock(); // źle: wykona się także, gdy nie mamy blokady
    }
}

` + main(`ReentrantLock lock = new ReentrantLock();
wrong(lock); // mam, działa przypadkiem
Thread holder = hold(lock, 100);
try {
    wrong(lock); // nie mam
} catch (IllegalMonitorStateException e) {
    System.out.println("wyjątek: " + e.getClass().getSimpleName());
}
holder.join();
try {
    lock.unlock(); // nikt nie trzyma
} catch (IllegalMonitorStateException e) {
    System.out.println("wolna blokada: też wyjątek");
}`) },
    6: { prompt: 'Inny wątek trzyma blokadę 100 ms. Spróbuj wejść z limitem 1 s i zmierz czas czekania. Potem powtórz z limitem 30 ms.', hint: 'Metoda enter(limit) zwraca opis: udało się albo nie, i po ilu ms.', solution: imp(LK, CDL, TU) + START + HOLD + `static void enter(ReentrantLock lock, long limit) throws InterruptedException {
    long start = System.nanoTime();
    boolean entered = lock.tryLock(limit, TimeUnit.MILLISECONDS);
    long waited = (System.nanoTime() - start) / 1_000_000;
    try {
        System.out.println("limit " + limit + ": " + entered + " po około " + waited + " ms");
    } finally {
        if (entered) lock.unlock();
    }
}

` + main(`ReentrantLock lock = new ReentrantLock();
Thread holder = hold(lock, 100);
enter(lock, 1000); // true po około 100 ms
holder.join();
holder = hold(lock, 100);
enter(lock, 30);   // false po około 30 ms
holder.join();`) },
    7: { prompt: 'Wątek czeka na zajętą blokadę. Pokaż, że interrupt() nie budzi go z lock(), a z lockInterruptibly() tak.', hint: 'Zajmij blokadę w main. Po przerwaniu sprawdź join(100) i isAlive().', solution: imp(LK) + START + main(`ReentrantLock lock = new ReentrantLock();
lock.lock();
Thread stubborn, polite;
try {
    stubborn = start(() -> {
        lock.lock(); // nie reaguje na przerwanie, tylko zapamiętuje flagę
        try {
            System.out.println("wszedł, flaga przerwania: " + Thread.currentThread().isInterrupted()); // true
        } finally {
            lock.unlock();
        }
    });
    polite = start(() -> {
        try {
            lock.lockInterruptibly();
        } catch (InterruptedException e) {
            System.out.println("rezygnuję z czekania");
            return;
        }
        lock.unlock();
    });
    Thread.sleep(50);
    stubborn.interrupt();
    polite.interrupt();
    polite.join();
    stubborn.join(100);
    System.out.println("lock() nadal czeka: " + stubborn.isAlive()); // true
} finally {
    lock.unlock();
}
stubborn.join();`) },
    8: { prompt: 'Wejdź do tej samej blokady dwa razy z jednego wątku i wypisuj getHoldCount(). Pokaż, że po jednym unlock() inny wątek nadal nie wejdzie.', hint: 'Tyle unlock(), ile było lock().', solution: imp(LK) + START + LOCK + `static void tryFromOther() throws InterruptedException {
    start(() -> {
        boolean entered = LOCK.tryLock();
        System.out.println("  inny wątek: " + entered);
        if (entered) LOCK.unlock();
    }).join();
}

` + main(`LOCK.lock();
try {
    LOCK.lock();
    try {
        System.out.println("wejść " + LOCK.getHoldCount()); // 2
    } finally {
        LOCK.unlock();
    }
    System.out.println("wejść " + LOCK.getHoldCount()); // 1
    tryFromOther(); // false
} finally {
    LOCK.unlock();
}
System.out.println("wejść " + LOCK.getHoldCount()); // 0
tryFromOther(); // true`) },
    9: { prompt: 'Przepisz bramę z wait() na Condition: await() czeka na open, open() budzi wszystkich. Trzy wątki czekają, sprawdź też spóźniony czwarty.', hint: 'await() i signalAll() wymagają zajętej blokady. Warunek w while.', solution: imp(LK, CO, AI) + START + `static class Gate {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition opened = lock.newCondition();
    private boolean open;

    void await() throws InterruptedException {
        lock.lock();
        try {
            while (!open) opened.await(); // nie wait()!
        } finally {
            lock.unlock();
        }
    }

    void open() {
        lock.lock();
        try {
            open = true;
            opened.signalAll();
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Gate gate = new Gate();
AtomicInteger passed = new AtomicInteger();
Thread[] threads = new Thread[4];
for (int i = 0; i < 3; i++) {
    threads[i] = start(() -> {
        gate.await();
        passed.incrementAndGet();
    });
}
Thread.sleep(50);
System.out.println("przed otwarciem " + passed.get()); // 0
gate.open();
threads[3] = start(() -> { // spóźniony
    gate.await();
    passed.incrementAndGet();
});
for (Thread thread : threads) thread.join();
System.out.println("po otwarciu " + passed.get()); // 4`) },
    10: { prompt: 'Porównaj czas synchronized i ReentrantLock: 4 wątki po 500 000 zwiększeń, trzy powtórzenia. Czy szybkość jest dobrym powodem wyboru?', hint: 'Pierwsze powtórzenie to rozgrzewka. Wyniki będą się wahać.', solution: imp(LK, F) + LOCK + `static int a, b;

static synchronized void addSync() {
    a++;
}

static void addLock() {
    LOCK.lock();
    try {
        b++;
    } finally {
        LOCK.unlock();
    }
}

` + RUN + `static long time(Runnable task) throws InterruptedException {
    long start = System.nanoTime();
    runThreads(4, number -> {
        for (int i = 0; i < 500_000; i++) task.run();
    });
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`for (int i = 1; i <= 3; i++) {
    System.out.println("próba " + i + ": synchronized " + time(() -> addSync()) + " ms, ReentrantLock " + time(() -> addLock()) + " ms");
}
System.out.println(a + " " + b); // 6000000 6000000
// Oba są poprawne. Wybieraj według potrzebnych możliwości, a nie kilku milisekund.`) },
    11: { prompt: 'Blokada jest zajęta przez 100 ms. Ponawiaj tryLock() co 30 ms, najwyżej 10 razy, i wypisz numer udanej próby. Kiedy lepsze jest tryLock z limitem?', hint: 'Między próbami wątek może zrobić coś pożytecznego.', solution: imp(LK, CDL) + START + HOLD + `static int enterWithRetry(ReentrantLock lock, int maxTries, Task work) throws InterruptedException {
    for (int i = 1; i <= maxTries; i++) {
        if (lock.tryLock()) {
            try {
                work.run();
                return i;
            } finally {
                lock.unlock();
            }
        }
        Thread.sleep(30); // tu można zrobić coś innego
    }
    return -1;
}

` + main(`ReentrantLock lock = new ReentrantLock();
Thread holder = hold(lock, 100);
System.out.println("próba " + enterWithRetry(lock, 10, () -> System.out.println("wszedłem"))); // zwykle 5
holder.join();
// Gdy między próbami nie ma nic do roboty, lepsze jest tryLock(300, MILLISECONDS):
// obudzi się zaraz po zwolnieniu blokady.`) },
    12: { prompt: 'Dwa niezależne liczniki: raz pod wspólną blokadą, raz pod osobnymi. Praca pod blokadą trwa 5 ms. Zmierz oba warianty dla 2 wątków po 20 rund.', hint: 'Wspólna: 40 · 5 ms. Osobne: około 20 · 5 ms.', solution: imp(LK, F) + RUN + `static final int[] COUNTERS = new int[2];

static void work(ReentrantLock lock, int index) {
    lock.lock();
    try {
        Thread.sleep(5);
        COUNTERS[index]++;
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        lock.unlock();
    }
}

static long time(ReentrantLock first, ReentrantLock second) throws InterruptedException {
    ReentrantLock[] locks = {first, second};
    long start = System.nanoTime();
    runThreads(2, number -> {
        for (int i = 0; i < 20; i++) work(locks[number], number);
    });
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`ReentrantLock shared = new ReentrantLock();
System.out.println("wspólna " + time(shared, shared) + " ms");
System.out.println("osobne  " + time(new ReentrantLock(), new ReentrantLock()) + " ms"); // około dwa razy szybciej
System.out.println(COUNTERS[0] + " " + COUNTERS[1]); // 40 40`) },
    13: { prompt: 'Napisz bufor na 3 miejsca z dwiema poczekalniami: notFull i notEmpty. Przekaż liczby 1–10 i sprawdź sumę. Czemu tu wystarcza signal()?', hint: 'put() czeka na notFull i budzi notEmpty, a take() odwrotnie.', solution: imp(...B) + START + BUF + main(`BoundedBuffer buffer = new BoundedBuffer(3);
Thread producer = start(() -> {
    for (int i = 1; i <= 10; i++) buffer.put(i);
});
int sum = 0;
for (int i = 0; i < 10; i++) sum += buffer.take();
producer.join();
System.out.println(sum); // 55
// W każdej poczekalni wszyscy czekają na to samo, a jeden element wystarcza jednemu wątkowi.`) },
    14: { prompt: 'Policz silnię metodą rekurencyjną, która przy każdym wejściu zajmuje tę samą blokadę. Wypisz największe getHoldCount() i sprawdź, że na końcu blokada jest wolna.', hint: 'Każde wywołanie ma własne try i finally.', solution: imp(LK) + LOCK + `static int maxHolds;

static long factorial(int n) {
    LOCK.lock();
    try {
        maxHolds = Math.max(maxHolds, LOCK.getHoldCount());
        return n <= 1 ? 1 : n * factorial(n - 1); // ten sam wątek wchodzi ponownie
    } finally {
        LOCK.unlock();
    }
}

` + main(`System.out.println(factorial(5)); // 120
System.out.println("najwięcej wejść " + maxHolds); // 5
System.out.println("wolna: " + !LOCK.isLocked()); // true`, '') },
    15: { prompt: 'Trzy wątki chcą odświeżyć te same dane. Pierwszy robi to 100 ms, pozostali zamiast czekać oddają ostatnie znane. Policz odświeżenia.', hint: 'if (tryLock()) odśwież, a w przeciwnym razie zwróć pole volatile z poprzednią wartością.', solution: imp(LK, AI) + START + `static class Rates {
    private final ReentrantLock lock = new ReentrantLock();
    private volatile String last = "kurs z wczoraj";
    final AtomicInteger refreshes = new AtomicInteger();

    String get() throws InterruptedException {
        if (!lock.tryLock()) return last; // ktoś już odświeża
        try {
            Thread.sleep(100); // pobieranie
            refreshes.incrementAndGet();
            last = "kurs z dziś";
            return last;
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Rates rates = new Rates();
Thread first = start(() -> System.out.println("1: " + rates.get())); // kurs z dziś
Thread.sleep(30);
Thread second = start(() -> System.out.println("2: " + rates.get())); // kurs z wczoraj, od razu
Thread third = start(() -> System.out.println("3: " + rates.get()));  // kurs z wczoraj, od razu
first.join();
second.join();
third.join();
System.out.println("odświeżeń " + rates.refreshes.get()); // 1`) },
    16: { prompt: 'Zrób listę dla wielu wątków: ArrayList i ReentrantLock w środku klasy. Metody: add(), addIfAbsent(), copy(). Pięć wątków dodaje te same 200 liczb przez addIfAbsent().', hint: 'Sprawdzenie i dodanie w jednym bloku. Na zewnątrz oddawaj tylko kopię.', solution: imp(LK, F, 'util.ArrayList', 'util.List') + RUN + `static class SafeList {
    private final ReentrantLock lock = new ReentrantLock();
    private final List<Integer> items = new ArrayList<>();

    void add(int value) {
        lock.lock();
        try {
            items.add(value);
        } finally {
            lock.unlock();
        }
    }

    boolean addIfAbsent(int value) {
        lock.lock();
        try {
            if (items.contains(value)) return false;
            add(value); // ponowne wejście do tej samej blokady
            return true;
        } finally {
            lock.unlock();
        }
    }

    List<Integer> copy() {
        lock.lock();
        try {
            return List.copyOf(items);
        } finally {
            lock.unlock();
        }
    }
}

` + main(`SafeList list = new SafeList();
runThreads(5, number -> {
    for (int i = 0; i < 200; i++) list.addIfAbsent(i);
});
System.out.println(list.copy().size()); // 200
System.out.println(list.copy().stream().distinct().count()); // 200`) },
    17: { prompt: 'Cztery wątki chcą użyć drukarki, a każdy wydruk trwa 50 ms. Każdy czeka najwyżej 120 ms. Ile wydrukuje, a ile zrezygnuje?', hint: 'Zdążą ci, na których kolej wypadnie po 0, 50 i 100 ms. Czwarty czekałby 150 ms.', solution: imp(LK, AI, F, TU) + RUN + LOCK + main(`AtomicInteger printed = new AtomicInteger(), resigned = new AtomicInteger();
runThreads(4, number -> {
    try {
        if (LOCK.tryLock(120, TimeUnit.MILLISECONDS)) {
            try {
                Thread.sleep(50);
                printed.incrementAndGet();
            } finally {
                LOCK.unlock();
            }
        } else {
            resigned.incrementAndGet();
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
System.out.println("wydruków " + printed.get() + ", rezygnacji " + resigned.get()); // zwykle 3 i 1`) },
    18: { prompt: 'Winda: wątki czekają na różne piętra, każde piętro ma własną Condition. Gdy winda dojedzie, obudź tylko czekających na to piętro. Policz zbędne pobudki.', hint: 'Tablica Condition[] dla 4 pięter. Przyjazd: floor = n i signalAll() na odpowiedniej.', solution: imp(LK, CO) + START + `static class Elevator {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition[] floors = new Condition[4];
    private int floor = -1, wasted;

    Elevator() {
        for (int i = 0; i < floors.length; i++) floors[i] = lock.newCondition();
    }

    void waitFor(int number) throws InterruptedException {
        lock.lock();
        try {
            while (floor != number) {
                floors[number].await();
                if (floor != number) wasted++;
            }
            System.out.println("wysiadam na " + number);
        } finally {
            lock.unlock();
        }
    }

    void arrive(int number) {
        lock.lock();
        try {
            floor = number;
            floors[number].signalAll();
        } finally {
            lock.unlock();
        }
    }

    int wasted() {
        lock.lock();
        try {
            return wasted;
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Elevator elevator = new Elevator();
Thread[] people = new Thread[4];
for (int i = 0; i < 4; i++) {
    int floor = i;
    people[i] = start(() -> elevator.waitFor(floor));
}
Thread.sleep(50);
for (int i = 0; i < 4; i++) {
    elevator.arrive(i);
    Thread.sleep(30);
}
for (Thread person : people) person.join(); // 0, 1, 2, 3
System.out.println("zbędnych pobudek " + elevator.wasted()); // 0, z jedną poczekalnią byłoby ich 6`) },
    19: { prompt: 'Zajmuj dwie blokady zawsze w tej samej kolejności: A, potem B. Cztery wątki po 100 razy przenoszą 1 między dwoma licznikami, w obie strony. Suma ma się nie zmienić.', hint: 'Kolejność blokad nie zależy od kierunku przenoszenia. Drugi try wewnątrz pierwszego.', solution: imp(LK, F) + RUN + `static final ReentrantLock LOCK_A = new ReentrantLock(), LOCK_B = new ReentrantLock();
static int a = 1000, b = 1000;

static void move(int amount) { // ujemna kwota przenosi z B do A
    LOCK_A.lock(); // zawsze najpierw A
    try {
        LOCK_B.lock();
        try {
            a -= amount;
            b += amount;
        } finally {
            LOCK_B.unlock();
        }
    } finally {
        LOCK_A.unlock();
    }
}

` + main(`runThreads(4, number -> {
    for (int i = 0; i < 100; i++) move(number % 2 == 0 ? 1 : -1);
});
System.out.println(a + " " + b + ", suma " + (a + b)); // 1000 1000, suma 2000`) },
    20: { prompt: 'Zmierz, ile czekają wątki: klasa TimedLock liczy próby, wejścia od razu i łączny czas czekania. Cztery wątki po 25 rund, praca 1 ms. Czemu tak wiele wejść jest od razu?', hint: 'Najpierw tryLock(). Gdy się nie uda, zmierz czas lock().', solution: imp(LK, F, 'util.concurrent.atomic.LongAdder') + RUN + `static class TimedLock {
    private final ReentrantLock lock = new ReentrantLock();
    private final LongAdder immediate = new LongAdder(), waited = new LongAdder(), nanos = new LongAdder();

    void lock() {
        if (lock.tryLock()) {
            immediate.increment();
            return;
        }
        long start = System.nanoTime();
        lock.lock();
        waited.increment();
        nanos.add(System.nanoTime() - start);
    }

    void unlock() {
        lock.unlock();
    }

    String report() {
        return "od razu " + immediate.sum() + ", po czekaniu " + waited.sum() + ", czekanie " + nanos.sum() / 1_000_000 + " ms";
    }

    long entries() {
        return immediate.sum() + waited.sum();
    }
}

` + main(`TimedLock lock = new TimedLock();
runThreads(4, number -> {
    for (int i = 0; i < 25; i++) {
        lock.lock();
        try {
            Thread.sleep(1);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            lock.unlock();
        }
    }
});
System.out.println(lock.report()); // liczby zależą od komputera
// Zwykła blokada nie jest uczciwa: kto ją oddał, często od razu bierze ją znowu.
// Wejść po czekaniu bywa więc mało, ale każde z nich trwa długo.
System.out.println("wejść " + lock.entries()); // 100`) },
    21: { prompt: 'Sprawdź bufor z dwiema poczekalniami pod obciążeniem: 2 producentów i 2 konsumentów po 10 000 liczb, bufor na 5. Porównaj czas z ArrayBlockingQueue.', hint: 'ArrayBlockingQueue ma w środku właśnie ReentrantLock, notFull i notEmpty.', solution: imp(...B, 'util.concurrent.ArrayBlockingQueue', 'util.concurrent.atomic.AtomicLong') + START + BUF + `interface Put {
    void put(int value) throws InterruptedException;
}

interface Take {
    int take() throws InterruptedException;
}

static void test(String name, Put put, Take take) throws InterruptedException {
    AtomicLong sum = new AtomicLong();
    long start = System.nanoTime();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 2; i++) {
        threads[i] = start(() -> {
            for (int j = 1; j <= 10_000; j++) put.put(j);
        });
        threads[i + 2] = start(() -> {
            for (int j = 0; j < 10_000; j++) sum.addAndGet(take.take());
        });
    }
    for (Thread thread : threads) thread.join();
    System.out.println(name + ": " + (sum.get() == 100_010_000) + ", " + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`BoundedBuffer own = new BoundedBuffer(5);
ArrayBlockingQueue<Integer> ready = new ArrayBlockingQueue<>(5);
test("własny", value -> own.put(value), () -> own.take());      // true
test("gotowy", value -> ready.put(value), () -> ready.take()); // true, podobny czas`) },
    22: { prompt: 'Zatrzymywanie: 5 wątków zwiększa licznik, dopóki pole running pod tą samą blokadą jest true. Po zatrzymaniu licznik nie może już wzrosnąć nawet o 1. Sprawdź to.', hint: 'Sprawdzenie running i zwiększenie w jednym bloku. stop() zwraca stan z chwili zatrzymania.', solution: imp(LK) + START + `static class Work {
    private final ReentrantLock lock = new ReentrantLock();
    private boolean running = true;
    private int done;

    boolean step() {
        lock.lock();
        try {
            if (!running) return false;
            done++;
            return true;
        } finally {
            lock.unlock();
        }
    }

    int stop() {
        lock.lock();
        try {
            running = false;
            return done;
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Work work = new Work();
Thread[] threads = new Thread[5];
for (int i = 0; i < 5; i++) {
    threads[i] = start(() -> {
        while (work.step()) Thread.onSpinWait();
    });
}
Thread.sleep(50);
int atStop = work.stop();
for (Thread thread : threads) thread.join();
System.out.println("coś zrobiono: " + (atStop > 0)); // true
System.out.println("po zatrzymaniu bez zmian: " + (work.stop() == atStop)); // true
// Przy samej fladze volatile kilka wątków mogłoby jeszcze dokończyć swój krok.`) },
    23: { prompt: 'Zrób zamek z autozwalnianiem: klasa, której acquire() zwraca AutoCloseable, więc można użyć try-with-resources. Sprawdź, że zwalnia się po wyjątku.', hint: 'Interfejs Held extends AutoCloseable z close() bez throws. Zwróć lock::unlock.', solution: imp(LK) + `interface Held extends AutoCloseable {
    @Override
    void close(); // bez throws
}

static class AutoLock {
    private final ReentrantLock lock = new ReentrantLock();

    Held acquire() {
        lock.lock();
        return lock::unlock;
    }

    boolean isLocked() {
        return lock.isLocked();
    }
}

` + main(`AutoLock lock = new AutoLock();
try (Held held = lock.acquire()) {
    System.out.println("w środku: " + lock.isLocked()); // true
}
System.out.println("po bloku: " + lock.isLocked()); // false
try (Held held = lock.acquire()) {
    throw new IllegalStateException("awaria");
} catch (IllegalStateException e) {
    System.out.println("po wyjątku: " + lock.isLocked()); // false, zwolniona przed catch
}`, '') },
    24: { prompt: 'Porównaj blokadę zwykłą i uczciwą (true): 4 wątki przez 100 ms wchodzą, jak często się da. Wypisz liczbę wejść każdego i sumę.', hint: 'Uczciwa wpuszcza w kolejności czekania. Wyniki wątków są wtedy podobne, ale suma dużo mniejsza.', solution: imp(LK, F, CDL, 'util.Arrays') + RUN + `static void test(boolean fair) throws InterruptedException {
    ReentrantLock lock = new ReentrantLock(fair);
    int[] entries = new int[4];
    CountDownLatch ready = new CountDownLatch(4); // wszyscy startują razem
    long[] end = new long[4];
    runThreads(4, number -> {
        ready.countDown();
        while (ready.getCount() > 0) Thread.onSpinWait();
        end[number] = System.nanoTime() + 100_000_000;
        while (System.nanoTime() < end[number]) {
            lock.lock();
            try {
                entries[number]++;
            } finally {
                lock.unlock();
            }
        }
    });
    System.out.println((fair ? "uczciwa: " : "zwykła:  ") + Arrays.toString(entries) + ", razem " + Arrays.stream(entries).sum());
}

` + main(`test(false);
test(true); // podobne liczby, ale razem dużo mniej`) },
    25: { prompt: 'Pięć wątków ma trzy rundy: nikt nie zaczyna następnej, dopóki wszyscy nie skończą bieżącej. Zrób to na Condition i numerze rundy.', hint: 'Ostatni przybyły zeruje licznik, zwiększa rundę i woła signalAll(). Pozostali czekają na zmianę numeru.', solution: imp(LK, CO, AI) + START + `static class RoundGate {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition nextRound = lock.newCondition();
    private final int count;
    private int arrived, round;

    RoundGate(int count) {
        this.count = count;
    }

    void await() throws InterruptedException {
        lock.lock();
        try {
            int mine = round;
            if (++arrived == count) {
                arrived = 0;
                round++;
                System.out.println("koniec rundy " + round);
                nextRound.signalAll();
            } else {
                while (round == mine) nextRound.await();
            }
        } finally {
            lock.unlock();
        }
    }
}

` + main(`RoundGate gate = new RoundGate(5);
AtomicInteger finished = new AtomicInteger(), early = new AtomicInteger();
Thread[] threads = new Thread[5];
for (int i = 0; i < 5; i++) {
    int millis = i * 5;
    threads[i] = start(() -> {
        for (int round = 1; round <= 3; round++) {
            Thread.sleep(millis);
            finished.incrementAndGet();
            gate.await();
            if (finished.get() < round * 5) early.incrementAndGet();
        }
    });
}
for (Thread thread : threads) thread.join(); // koniec rundy 1, 2, 3
System.out.println("za wcześnie: " + early.get()); // 0`) },
    26: { prompt: 'Dwa wątki zajmują dwie blokady w przeciwnej kolejności. Uniknij zakleszczenia: tryLock(20 ms) na drugiej, a po niepowodzeniu oddaj pierwszą i spróbuj po losowej przerwie.', hint: 'Losowa przerwa jest ważna. Przy równych oba wątki mogłyby ciągle przeszkadzać sobie w tym samym rytmie.', solution: imp(LK, TU, AI, 'util.concurrent.ThreadLocalRandom') + START + `static final AtomicInteger RETRIES = new AtomicInteger();

static void withBoth(ReentrantLock first, ReentrantLock second, Task work) throws InterruptedException {
    while (true) {
        first.lock();
        try {
            Thread.sleep(5); // zwiększa szansę na konflikt
            if (second.tryLock(20, TimeUnit.MILLISECONDS)) {
                try {
                    work.run();
                    return;
                } finally {
                    second.unlock();
                }
            }
        } finally {
            first.unlock(); // oddajemy, żeby drugi wątek mógł ruszyć
        }
        RETRIES.incrementAndGet();
        Thread.sleep(ThreadLocalRandom.current().nextInt(1, 20));
    }
}

` + main(`ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
int[] done = new int[1]; // chronione przez obie blokady
Thread one = start(() -> {
    for (int i = 0; i < 5; i++) withBoth(a, b, () -> done[0]++);
});
Thread two = start(() -> {
    for (int i = 0; i < 5; i++) withBoth(b, a, () -> done[0]++);
});
one.join(10_000);
two.join(10_000);
System.out.println("skończyły: " + (!one.isAlive() && !two.isAlive()) + ", wykonano " + done[0]); // true, 10
System.out.println("ponowień: " + RETRIES.get());`) },
    27: { prompt: 'Magazyn: mapa stanów pod jedną blokadą. 8 wątków po 50 razy dostarcza 10 sztuk lub sprzedaje 5, jeśli są. Na końcu sprawdź stan z liczbą udanych operacji.', hint: 'sell() sprawdza i odejmuje w jednym bloku, zwraca boolean.', solution: imp(LK, AI, F, 'util.HashMap', 'util.Map', 'util.concurrent.ThreadLocalRandom') + RUN + `static class Warehouse {
    private final ReentrantLock lock = new ReentrantLock();
    private final Map<String, Integer> stock = new HashMap<>();

    void deliver(String product, int count) {
        lock.lock();
        try {
            stock.merge(product, count, Integer::sum);
        } finally {
            lock.unlock();
        }
    }

    boolean sell(String product, int count) {
        lock.lock();
        try {
            int available = stock.getOrDefault(product, 0);
            if (available < count) return false;
            stock.put(product, available - count);
            return true;
        } finally {
            lock.unlock();
        }
    }

    int stock(String product) {
        lock.lock();
        try {
            return stock.getOrDefault(product, 0);
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Warehouse warehouse = new Warehouse();
AtomicInteger delivered = new AtomicInteger(), sold = new AtomicInteger();
runThreads(8, number -> {
    for (int i = 0; i < 50; i++) {
        if (ThreadLocalRandom.current().nextInt(4) == 0) {
            warehouse.deliver("kubek", 10);
            delivered.addAndGet(10);
        } else if (warehouse.sell("kubek", 5)) {
            sold.addAndGet(5);
        }
    }
});
int stock = warehouse.stock("kubek");
System.out.println("zgodne: " + (stock == delivered.get() - sold.get()) + ", nieujemne: " + (stock >= 0)); // true, true`) },
    28: { prompt: 'Czekaj na wynik najwyżej 200 ms przez Condition.awaitNanos(). Sprawdź wynik po 50 ms i brak wyniku. Czym to jest wygodniejsze od wait(ms)?', hint: 'awaitNanos(left) zwraca, ile jeszcze zostało. Wynik 0 lub mniej to koniec limitu.', solution: imp(LK, CO, TU, 'util.Optional') + START + `static class Result {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition ready = lock.newCondition();
    private String value;

    void set(String newValue) {
        lock.lock();
        try {
            value = newValue;
            ready.signalAll();
        } finally {
            lock.unlock();
        }
    }

    Optional<String> get(long limitMillis) throws InterruptedException {
        long left = TimeUnit.MILLISECONDS.toNanos(limitMillis);
        lock.lock();
        try {
            while (value == null) {
                if (left <= 0) return Optional.empty();
                left = ready.awaitNanos(left); // sama liczy pozostały czas
            }
            return Optional.of(value);
        } finally {
            lock.unlock();
        }
    }
}

` + main(`Result fast = new Result(), never = new Result();
Thread sender = start(() -> {
    Thread.sleep(50);
    fast.set("gotowe");
});
System.out.println(fast.get(200));  // Optional[gotowe]
System.out.println(never.get(200)); // Optional.empty
sender.join();`) },
    29: { prompt: 'Linia montażowa z trzech wątków i dwóch buforów na 2 miejsca: krojenie, składanie, liczenie. Przekaż 10 produktów w dobrej kolejności, koniec oznacz przez -1.', hint: 'Użyj bufora z dwiema poczekalniami. Każdy etap przekazuje -1 dalej.', solution: imp(...B, 'util.ArrayList', 'util.List') + START + BUF + main(`BoundedBuffer cut = new BoundedBuffer(2), assembled = new BoundedBuffer(2);
Thread cutting = start(() -> {
    for (int i = 1; i <= 10; i++) cut.put(i);
    cut.put(-1);
});
Thread assembling = start(() -> {
    int product;
    while ((product = cut.take()) != -1) assembled.put(product * 100);
    assembled.put(-1);
});
List<Integer> finished = new ArrayList<>();
int product;
while ((product = assembled.take()) != -1) finished.add(product);
cutting.join();
assembling.join();
System.out.println(finished.size() + " " + finished); // 10 [100, 200, ..., 1000]`) },
    30: { prompt: 'Bank: 5 kont po 1000, każde z własną blokadą. transfer() zajmuje obie według numeru konta, sprawdza saldo i odrzuca złe dane. 10 wątków po 200 losowych przelewów. Suma ma zostać 5000.', hint: 'Mniejszy numer zawsze pierwszy. Sprawdź kwotę i przelew na to samo konto przed zajęciem blokad.', solution: imp(LK, AI, F, 'util.concurrent.ThreadLocalRandom') + RUN + `static class Account {
    private final int id;
    private final ReentrantLock lock = new ReentrantLock();
    private int balance = 1000; // chronione przez lock

    Account(int id) {
        this.id = id;
    }
}

static boolean transfer(Account from, Account to, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("kwota: " + amount);
    if (from == to) return false;
    Account first = from.id < to.id ? from : to;
    Account second = first == from ? to : from;
    first.lock.lock();
    try {
        second.lock.lock();
        try {
            if (from.balance < amount) return false;
            from.balance -= amount;
            to.balance += amount;
            return true;
        } finally {
            second.lock.unlock();
        }
    } finally {
        first.lock.unlock();
    }
}

` + main(`Account[] accounts = new Account[5];
for (int i = 0; i < 5; i++) accounts[i] = new Account(i);
AtomicInteger done = new AtomicInteger();
runThreads(10, number -> {
    ThreadLocalRandom random = ThreadLocalRandom.current();
    for (int i = 0; i < 200; i++) {
        if (transfer(accounts[random.nextInt(5)], accounts[random.nextInt(5)], random.nextInt(1, 300))) done.incrementAndGet();
    }
});
int sum = 0;
boolean negative = false;
for (Account account : accounts) { // po join() nikt już nie zmienia kont
    sum += account.balance;
    negative |= account.balance < 0;
}
System.out.println("suma " + sum + ", ujemne salda: " + negative); // 5000, false
System.out.println("były udane przelewy: " + (done.get() > 0)); // true`) },
  },
  quiz: {
    1: Q('A', 'Z jakiego pakietu jest ReentrantLock?', ['java.util.concurrent.locks', 'java.lang', 'java.util.lock', 'java.util.concurrent.atomic'], 'Interfejs nazywa się Lock, a najczęściej używana klasa to ReentrantLock.'),
    2: Q('D', 'Czego musisz dopilnować przy ReentrantLock, a przy synchronized nie?', ['Uruchomienia wątku', 'Typu chronionych pól', 'Kolejności importów', 'Zwolnienia blokady'], 'Koniec bloku synchronized zwalnia blokadę sam. Tu robi to dopiero unlock().'),
    3: Q('B', 'Czemu unlock() ma być w finally?', ['Bo działa tam szybciej', 'Żeby wykonał się też po wyjątku', 'Bo inaczej kod się nie skompiluje', 'Żeby wykonał się przed try'], 'Bez tego jeden wyjątek zostawia blokadę zajętą na zawsze. Kompilator Cię nie ostrzeże.'),
    4: Q('A', 'Blokada jest zajęta przez inny wątek. Co zrobi tryLock()?', ['Od razu zwróci false', 'Poczeka, aż się zwolni', 'Rzuci wyjątek', 'Zabierze blokadę'], 'Dzięki temu wątek może zająć się czymś innym.'),
    5: Q('D', 'Jak w synchronized czekać najwyżej 2 sekundy na wejście?', ['synchronized (lock, 2000)', 'Dodać wait(2000)', 'Dodać sleep(2000)', 'Nie da się'], 'synchronized czeka do skutku. Limit daje tryLock(2, TimeUnit.SECONDS).'),
    6: Q('C', 'tryLock(2, TimeUnit.SECONDS), a blokada zwolni się po 1 s. Co się stanie?', ['false po 2 s', 'true po 2 s', 'true po około 1 s', 'false po około 1 s'], 'Limit to najdłuższe czekanie, a nie stały czas.'),
    7: Q('C', 'Czym jest Condition?', ['Warunkiem logicznym w if', 'Drugą blokadą', 'Poczekalnią przy danej blokadzie', 'Limitem czasu dla wątku'], 'Wątek śpi w niej po await(), aż ktoś wywoła signal() albo signalAll().'),
    8: Q('B', 'Co daje bufor z dwiema poczekalniami: notFull i notEmpty?', ['Dwa razy większy bufor', 'Budzenie tylko właściwych wątków', 'Brak potrzeby blokady', 'Pracę bez pętli while'], 'Po włożeniu elementu budzisz zabierającego, a nie przypadkowego wkładającego.'),
    9: Q('A', 'Co znaczy „reentrant”?', ['Ten sam wątek może wejść ponownie', 'Każdy wątek może wejść naraz', 'Blokada zwalnia się sama', 'Blokady można użyć tylko raz'], 'Dzięki temu metoda z blokadą może wołać drugą metodę z tą samą blokadą.'),
    10: Q('A', 'Co mówi getHoldCount()?', ['Ile razy bieżący wątek zajął blokadę', 'Ile wątków czeka', 'Ile blokad jest w programie', 'Ile sekund trwa blokada'], 'Dla wątku, który jej nie trzyma, wynik to 0.'),
    11: Q('D', 'Która potrzeba uzasadnia ReentrantLock zamiast synchronized?', ['Krótszy kod', 'Ochrona jednego licznika', 'Automatyczne zwalnianie', 'Rezygnacja z czekania po limicie'], 'Dwie środkowe załatwia synchronized lub AtomicInteger, a krótszy kod daje synchronized.'),
    12: Q('C', 'Co wypisze:', ['0 1', '1 0', '2 1', '2 0'], 'Dwa wejścia dają 2. Po jednym unlock() zostaje jeszcze jedno.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nlock.lock();\nint before = lock.getHoldCount();\nlock.unlock();\nSystem.out.println(before + " " + lock.getHoldCount());')),
    13: Q('B', 'Gdzie stoi lock.lock() we wzorcu?', ['W finally', 'Tuż przed try', 'Na końcu try', 'W osobnym wątku'], 'Gdyby zajęcie się nie udało wewnątrz try, finally próbowałby zwolnić coś, czego nie masz.'),
    14: Q('A', 'unlock() woła wątek, który nie trzyma blokady. Co się stanie?', ['IllegalMonitorStateException', 'Blokada się zwolni', 'Nic', 'Wątek zacznie czekać'], 'Zwolnić może tylko właściciel, więc nikt nie otworzy cudzej blokady przez pomyłkę.'),
    15: Q('A', 'try { lock.tryLock(); work(); } finally { lock.unlock(); } Co jest źle?', ['Praca ruszy także bez blokady', 'tryLock() nie działa w try', 'Brakuje catch', 'unlock() trzeba wywołać dwa razy'], 'Wynik tryLock() pominięto. Do tego unlock() rzuci wyjątek, gdy blokady nie zdobyto.'),
    16: Q('D', 'Condition ready. Wywołujesz ready.wait(). Co się stanie?', ['To samo co await()', 'Kod się nie skompiluje', 'Wątek zaśnie na zawsze', 'IllegalMonitorStateException'], 'wait() ma każdy obiekt, ale wymaga synchronized (ready). Tu chodzi o await().'),
    17: Q('A', 'Jak nazywa się odpowiednik notifyAll() w Condition?', ['signalAll()', 'awaitAll()', 'wakeAll()', 'releaseAll()'], 'A odpowiednikiem wait() jest await(), notify() to signal().'),
    18: Q('C', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'Pierwszy wątek zajął blokadę, a drugi wątek nie czeka i dostaje false.', M('', 'ReentrantLock lock = new ReentrantLock();\nboolean mine = lock.tryLock();\nboolean[] other = new boolean[1];\nThread thread = new Thread(() -> other[0] = lock.tryLock());\nthread.start();\nthread.join();\nSystem.out.println(mine + " " + other[0]);')),
    19: Q('C', 'main trzyma blokadę i sam woła tryLock() jeszcze raz. Wynik?', ['false, bo jest zajęta', 'Wyjątek', 'true, bo to ten sam wątek', 'Zakleszczenie'], 'Dlatego zajętość sprawdza się z innego wątku.'),
    20: Q('A', 'if (!lock.isLocked()) lock.lock(); Czemu to nie chroni przed czekaniem?', ['Ktoś może zająć blokadę pomiędzy', 'isLocked() zajmuje blokadę', 'isLocked() zawsze zwraca true', 'lock() i tak nigdy nie czeka'], 'Sprawdzenie i zajęcie w jednym kroku robi tryLock().'),
    21: Q('A', 'Do czego nadaje się isLocked()?', ['Do logów i testów', 'Do decyzji, czy wejść', 'Do zwalniania blokady', 'Do liczenia czekających wątków'], 'Odpowiedź może być nieaktualna, zanim ją odczytasz.'),
    22: Q('B', 'Co daje new ReentrantLock(true)?', ['Blokadę zajętą od początku', 'Kolejkę: najdłużej czekający pierwszy', 'Blokadę dla dwóch wątków', 'Większą szybkość'], 'To tryb uczciwy. Zwykle zmniejsza liczbę wejść na sekundę.'),
    23: Q('D', 'Czemu uczciwa blokada jest zwykle wolniejsza?', ['Sprawdza hasło', 'Zajmuje dwie blokady', 'Liczy czas co do sekundy', 'Trzeba obudzić konkretny śpiący wątek'], 'Zwykła blokada pozwala wejść temu, kto akurat działa, bez usypiania i budzenia.'),
    24: Q('A', 'Kiedy uczciwa kolejka ma sens?', ['Gdy ktoś stale nie może się doczekać', 'Zawsze', 'Gdy blokady używa jeden wątek', 'Gdy liczy się największa szybkość'], 'Najpierw jednak skróć pracę pod blokadą. Często to wystarcza.'),
    25: Q('B', 'Wątek czeka w lock(). Ktoś woła na nim interrupt(). Co się stanie?', ['Przestanie czekać z wyjątkiem', 'Czeka dalej, zapamięta przerwanie', 'Dostanie blokadę od razu', 'Zostanie usunięty'], 'Do czekania, które można przerwać, służy lockInterruptibly().'),
    26: Q('B', 'Jaki wyjątek może rzucić lockInterruptibly()?', ['TimeoutException', 'InterruptedException', 'IOException', 'LockException'], 'Tak samo tryLock z limitem czasu. Zwykłe lock() i tryLock() go nie rzucają.'),
    27: Q('B', 'Co wypisze:', ['zajęta', 'wolna', 'wyjątek', 'nic'], 'finally zwolnił blokadę, zanim wyjątek dotarł do catch.', M('static final ReentrantLock LOCK = new ReentrantLock();\n\nstatic void work() {\n    LOCK.lock();\n    try {\n        throw new IllegalStateException();\n    } finally {\n        LOCK.unlock();\n    }\n}', 'try {\n    work();\n} catch (IllegalStateException e) {\n    System.out.println(LOCK.isLocked() ? "zajęta" : "wolna");\n}')),
    28: Q('D', 'W metodzie tworzysz ReentrantLock lock = new ReentrantLock(); i go zajmujesz. Czy pole jest chronione?', ['Tak, zawsze', 'Tak, przy finally', 'Nie, trzeba dodać true', 'Nie, każdy wątek ma inną blokadę'], 'Blokada działa tylko wtedy, gdy wszyscy używają tego samego obiektu. Zrób z niej pole final.'),
    29: Q('B', 'Jedna metoda używa synchronized (lock), druga lock.lock(), a lock to ReentrantLock. Co jest prawdą?', ['Wykluczają się wzajemnie', 'To dwie niezależne ochrony', 'Kod się nie skompiluje', 'Druga zawsze czeka na pierwszą'], 'synchronized używa wbudowanej blokady obiektu, a lock() stanu w środku klasy.'),
    30: Q('B', 'W metodzie masz kilka return w try. Ile razy napisać unlock()?', ['Przed każdym return', 'Raz, w finally', 'Raz na początku try', 'Wcale, return zwalnia blokadę'], 'finally wykona się przy każdym wyjściu z try.'),
    31: Q('C', 'W jakim stanie jest wątek czekający w lock()?', ['BLOCKED', 'RUNNABLE', 'WAITING', 'NEW'], 'BLOCKED dotyczy synchronized. W zrzucie zobaczysz „WAITING (parking)”.'),
    32: Q('D', 'Zrzut wątków: „parking to wait for ReentrantLock”. Jak znaleźć właściciela blokady?', ['Zgadnąć po nazwie wątku', 'Sprawdzić rozmiar pamięci', 'Policzyć wątki', 'Zrobić zrzut jstack -l'], 'Opcja -l dopisuje blokady z java.util.concurrent trzymane przez każdy wątek.'),
    33: Q('C', 'Dwa wątki utknęły na dwóch ReentrantLock. Czy JVM to wykryje?', ['Nie, tylko przy synchronized', 'Tak, i sama przerwie jeden wątek', 'Tak, pokaże to zrzut wątków', 'Nie, trzeba poczekać na limit'], 'JVM umie to pokazać, ale nie naprawi. Limit czasu musisz dodać sam.'),
    34: Q('D', 'Przelew zajmuje blokady dwóch kont. Jak uniknąć zakleszczenia?', ['Zająć obie w losowej kolejności', 'Użyć uczciwej blokady', 'Zająć tylko konto nadawcy', 'Zajmować je zawsze według numeru konta'], 'Przy jednej wspólnej kolejności nie powstanie koło czekających.'),
    35: Q('A', 'Masz pierwszą blokadę, a tryLock z limitem na drugiej się nie udał. Co dalej?', ['Zwolnić pierwszą i spróbować po przerwie', 'Trzymać pierwszą i czekać', 'Pracować bez drugiej', 'Zwolnić drugą'], 'Trzymając pierwszą, możesz blokować właśnie tego, na kogo czekasz.'),
    36: Q('B', 'Czemu przerwa między ponowieniami powinna być losowa?', ['Żeby była dłuższa', 'Żeby wątki nie zderzały się w tym samym rytmie', 'Bo sleep() wymaga losowej liczby', 'Żeby oszczędzić pamięć'], 'Przy równych przerwach oba mogą bez końca ustępować sobie jednocześnie.'),
    37: Q('C', 'Co wypisze:', ['1', '3', '4', '0'], 'Ten sam wątek wchodzi przy każdym wywołaniu: dla n równego 4, 3, 2 i 1.', M('static final ReentrantLock LOCK = new ReentrantLock();\nstatic int max;\n\nstatic void down(int n) {\n    if (n == 0) return;\n    LOCK.lock();\n    try {\n        max = Math.max(max, LOCK.getHoldCount());\n        down(n - 1);\n    } finally {\n        LOCK.unlock();\n    }\n}', 'down(4);\nSystem.out.println(max);')),
    38: Q('A', 'Zadanie rusza co minutę, ale czasem trwa dłużej. Jak pominąć nowe, gdy stare trwa?', ['if (!lock.tryLock()) return;', 'lock.lock(); na początku', 'lock.unlock(); przed startem', 'sleep() na minutę'], 'lock() ustawiłby nowe uruchomienia w coraz dłuższej kolejce.'),
    39: Q('C', 'Metoda zwraca wynik obliczony ze wspólnych pól. Gdzie go policzyć?', ['Po unlock()', 'Przed lock()', 'W try, przed return', 'W finally, po unlock()'], 'Po zwolnieniu blokady pola mogą się już zmienić.'),
    40: Q('A', 'Wolna praca sieciowa jest między lock() a unlock(). Czy ReentrantLock to poprawia?', ['Nie, inni nadal czekają', 'Tak, blokada zwalnia się sama', 'Tak, bo nie jest to synchronized', 'Nie, bo sieć nie działa pod blokadą'], 'Zasada jest ta sama: pod blokadą tylko wspólne dane.'),
    41: Q('B', 'await() na Condition. Co dzieje się z blokadą?', ['Zostaje zajęta', 'Jest oddawana na czas snu', 'Przechodzi na wątek main', 'Jest usuwana'], 'Przed powrotem z await() wątek zajmuje ją ponownie, tyle samo razy co wcześniej.'),
    42: Q('B', 'Czy await() wymaga pętli while?', ['Nie, to nowsze API', 'Tak, warunek trzeba sprawdzić po pobudce', 'Tylko przy signalAll()', 'Tylko przy uczciwej blokadzie'], 'Ktoś mógł być szybszy, a pobudka mogła przyjść bez powodu.'),
    43: Q('B', 'signal() bez zajętej blokady. Skutek?', ['Obudzi losowy wątek', 'IllegalMonitorStateException', 'Nic', 'Zajmie blokadę automatycznie'], 'Tak samo jak notify() poza synchronized.'),
    44: Q('D', 'Condition z blokady A użyto, trzymając blokadę B. Co się stanie?', ['Zadziała', 'Zajmie obie blokady', 'Obudzi czekających na B', 'IllegalMonitorStateException'], 'Condition należy do tej blokady, na której wywołano newCondition().'),
    45: Q('C', 'Co wypisze:', ['55', '6', '10', '4'], 'Producent włożył 1, 2, 3 i 4, a suma tych liczb to 10.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);\nnew Thread(() -> {\n    try {\n        for (int i = 1; i <= 4; i++) queue.put(i);\n    } catch (InterruptedException e) {\n    }\n}).start();\nint sum = 0;\nfor (int i = 0; i < 4; i++) sum += queue.take();\nSystem.out.println(sum);')),
    46: Q('C', 'ArrayBlockingQueue w środku używa:', ['czystego synchronized', 'pól volatile bez blokady', 'ReentrantLock i dwóch Condition', 'jednego AtomicInteger'], 'To dokładnie bufor z notFull i notEmpty, więc własnego zwykle nie musisz pisać.'),
    47: Q('B', 'W poczekalni notEmpty czekają trzej konsumenci, przyszedł jeden element. Co wystarczy?', ['signalAll()', 'signal()', 'Trzy razy signal()', 'unlock()'], 'Wszyscy czekają na to samo, a element wystarczy dla jednego.'),
    48: Q('D', 'Brama się otworzyła i mają przejść wszyscy czekający. Co wołasz?', ['signal()', 'await()', 'tryLock()', 'signalAll()'], 'signal() wypuściłby jednego, a reszta spałaby dalej.'),
    49: Q('C', 'awaitNanos(left) zwróciło -500. Co to znaczy?', ['Wystąpił błąd', 'Sygnał przyszedł 500 ns temu', 'Limit już minął', 'Zostało jeszcze 500 ns'], 'Wynik 0 lub mniej to koniec czasu. Sprawdź jeszcze raz warunek i zrezygnuj.'),
    50: Q('A', 'Która klasa wystarczy zamiast ReentrantLock dla samego licznika?', ['AtomicInteger', 'Condition', 'TimeUnit', 'Thread'], 'incrementAndGet() to jedna linia, bez try i finally.'),
    51: Q('A', 'Pomiar: synchronized 60 ms, ReentrantLock 55 ms na milion wejść. Jaki wniosek?', ['Różnica jest nieistotna', 'Zawsze wybieraj ReentrantLock', 'synchronized jest błędny', 'Trzeba dodać wątków'], 'Wybieraj według potrzeb i czytelności. Sama wartość zmienia się z każdym pomiarem.'),
    52: Q('B', 'Co wypisze:', ['czekał', 'zajęta', 'wyjątek', 'wszedł'], 'main trzyma blokadę cały czas, więc 50 ms nie wystarcza.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nThread thread = new Thread(() -> {\n    try {\n        System.out.println(lock.tryLock(50, TimeUnit.MILLISECONDS) ? "wszedł" : "zajęta");\n    } catch (InterruptedException e) {\n        System.out.println("wyjątek");\n    }\n});\nthread.start();\nthread.join();\nlock.unlock();')),
    53: Q('A', 'lock.tryLock(5) bez jednostki. Co się stanie?', ['Kod się nie skompiluje', 'Czeka 5 ms', 'Czeka 5 s', 'Próbuje 5 razy'], 'Trzeba podać jednostkę: tryLock(5, TimeUnit.SECONDS). Dzięki temu nie pomylisz sekund z milisekundami.'),
    54: Q('C', 'Pole Lock lock; bez final i bez wartości. Co zrobi lock.lock()?', ['Utworzy blokadę', 'Zajmie obiekt this', 'NullPointerException', 'Zwróci false'], 'Zapisz private final ReentrantLock lock = new ReentrantLock(). final wymusi przypisanie.'),
    55: Q('C', 'Jak najlepiej ukryć blokadę w klasie SafeList?', ['public Lock lock', 'getLock() dla wygody', 'private final i metody, które jej używają', 'Przekazywać ją jako parametr'], 'Nikt z zewnątrz nie zajmie jej na długo ani nie zapomni zwolnić.'),
    56: Q('A', 'addIfAbsent() woła add(), a obie zajmują tę samą blokadę. Co się stanie?', ['Zadziała, wątek wejdzie ponownie', 'Zakleszczenie z samym sobą', 'Wyjątek przy drugim lock()', 'add() pominie dodanie'], 'Licznik wejść wzrośnie do 2 i po obu finally wróci do 0.'),
    57: Q('D', 'Metoda zwraca wewnętrzną listę chronioną blokadą. Co jest źle?', ['Lista będzie pusta', 'Blokada się nie zwolni', 'Nic, blokada chroni listę wszędzie', 'Wywołujący zmieni ją bez blokady'], 'Ochrona działa tylko w metodach klasy. Oddaj kopię: List.copyOf(items).'),
    58: Q('D', 'Czy zmiany zrobione pod ReentrantLock są widoczne dla następnego wątku?', ['Tylko w polach volatile', 'Tylko po join()', 'Nie, trzeba synchronized', 'Tak, jeśli zajmie tę samą blokadę'], 'unlock() i późniejszy lock() dają te same gwarancje co synchronized.'),
    59: Q('D', 'Zapis pola jest pod lock(), a odczyt bez blokady. Co grozi?', ['Nic, odczyt jest bezpieczny', 'IllegalMonitorStateException', 'Zakleszczenie', 'Stara lub niepełna wartość'], 'Obie strony muszą używać tej samej ochrony.'),
    60: Q('D', 'Co wypisze:', ['30000', 'mniej niż 20000', '10000', '20000'], 'Wszystkie zwiększenia są pod tą samą blokadą.', M('static final Lock LOCK = new ReentrantLock();\nstatic int count;', 'Runnable task = () -> {\n    for (int i = 0; i < 10_000; i++) {\n        LOCK.lock();\n        try {\n            count++;\n        } finally {\n            LOCK.unlock();\n        }\n    }\n};\nThread a = new Thread(task), b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(count);')),
    61: Q('D', 'Interfejs Lock ma metody lock(), unlock(), tryLock(). Czego w nim brak, a jest w ReentrantLock?', ['newCondition()', 'lockInterruptibly()', 'tryLock z limitem', 'getHoldCount()'], 'Metody opisujące stan są dopiero w klasie. Dla nich typ pola to ReentrantLock.'),
    62: Q('C', 'finally { log("koniec"); lock.unlock(); } a log() może rzucić wyjątek. Co poprawić?', ['Usunąć finally', 'Dodać drugie unlock()', 'unlock() dać jako pierwsze', 'Przenieść log() przed lock()'], 'Wyjątek z log() pominąłby unlock(). Zwolnienie musi być pierwsze.'),
    63: Q('A', 'Serwer ma odpowiadać w 1 s, a dane bywają zajęte dłużej. Co wybrać?', ['tryLock z limitem i odpowiedź „spróbuj później”', 'lock() i nadzieję', 'synchronized', 'sleep(1000) i odczyt bez blokady'], 'Klient dostaje jasną odpowiedź, a wątki serwera nie zbierają się w kolejce.'),
    64: Q('B', 'tryLock() się nie udało, więc zwracasz ostatnią znaną wartość z pola. Jakie musi być to pole?', ['static final', 'volatile albo inaczej chronione', 'typu Optional', 'chronione drugą blokadą, zajmowaną przez piszącego na zawsze'], 'Czytasz bez tej blokady, więc widoczność trzeba zapewnić osobno.'),
    65: Q('C', 'Dwie blokady: zajmujesz A, potem B. W jakiej kolejności zwalniać?', ['Koniecznie A, potem B', 'Kolejność zmienia wynik programu', 'Zwykle B, potem A, przez zagnieżdżone finally', 'Obie naraz jedną metodą'], 'Przed zakleszczeniem chroni kolejność zajmowania. Odwrotne zwalnianie wychodzi samo z zagnieżdżenia.'),
    66: Q('C', 'Czym jest try-with-resources dla ReentrantLock?', ['Działa od razu, bo Lock ma close()', 'Nie da się tego zrobić', 'Wymaga własnej małej klasy z close()', 'Zastępuje lock() przez tryLock()'], 'Lock nie jest AutoCloseable. Można zwrócić obiekt, którego close() woła unlock().'),
    67: Q('C', 'Co wypisze:', ['A', 'B', 'AB', 'BA'], 'Najpierw wykona się try, potem finally, choć w try jest return.', M('static final ReentrantLock LOCK = new ReentrantLock();\n\nstatic String text = "";\n\nstatic void work() {\n    LOCK.lock();\n    try {\n        text += "A";\n        return;\n    } finally {\n        text += "B";\n        LOCK.unlock();\n    }\n}', 'work();\nSystem.out.println(text);')),
    68: Q('C', 'hasQueuedThreads() zwraca true. Co to znaczy?', ['Blokada jest wolna', 'Bieżący wątek czeka', 'Ktoś prawdopodobnie czeka na blokadę', 'Wykryto zakleszczenie'], 'Wynik może się zmienić w każdej chwili. Przydaje się w pomiarach.'),
    69: Q('D', 'Wątek zakończył się, nie wołając unlock(). Co z blokadą?', ['JVM ją zwolni', 'Przejdzie na main', 'Zwolni się po minucie', 'Zostanie zajęta na zawsze'], 'Przy synchronized to niemożliwe. Tu ratuje tylko finally.'),
    70: Q('A', 'Zajęto blokadę w jednym wątku, a zwolnić ma ją drugi. Czy ReentrantLock się nadaje?', ['Nie, lepszy będzie Semaphore', 'Tak, przez unlock()', 'Tak, w trybie uczciwym', 'Nie, trzeba dwóch blokad'], 'Semaphore nie ma właściciela, więc release() może zawołać każdy wątek.'),
    71: Q('D', 'Dane są często czytane, a rzadko zmieniane. Co rozważyć zamiast ReentrantLock?', ['Dwa ReentrantLock', 'Condition', 'Brak ochrony odczytu', 'ReentrantReadWriteLock'], 'Pozwala wielu wątkom czytać naraz. Przy krótkich odczytach zmierz, czy to coś daje.'),
    72: Q('D', 'Wątki wirtualne w Javie 21–23 i długie czekanie w synchronized. Czemu zalecano ReentrantLock?', ['synchronized tam nie działał', 'ReentrantLock jest krótszy', 'Wątki wirtualne nie mają stosu', 'synchronized zajmował wątek systemowy'], 'Od Javy 24 ten problem w zasadzie zniknął, więc nie jest to już powód do zmian.'),
    73: Q('A', 'Pętla: while (!lock.tryLock()) { }. Co jest złe?', ['Czeka, zajmując cały rdzeń', 'Nigdy nie zdobędzie blokady', 'Zajmie ją wiele razy', 'Nie skompiluje się'], 'Zwykłe lock() usypia wątek i nie marnuje procesora.'),
    74: Q('B', 'Wejście po tryLock() w uczciwej blokadzie: czy czeka w kolejce?', ['Tak, zawsze na końcu', 'Nie, może się wepchnąć', 'Tak, ale najwyżej sekundę', 'Nie, bo zawsze zwraca false'], 'Dokumentacja mówi to wprost. Wersja z limitem szanuje kolejkę.'),
    75: Q('C', 'Co wypisze:', ['wolna', 'wyjątek', 'zajęta', 'nic'], 'Były dwa lock(), a tylko jedno unlock(), więc main nadal trzyma blokadę.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nlock.lock();\nlock.unlock();\nThread thread = new Thread(() -> System.out.println(lock.tryLock() ? "wolna" : "zajęta"));\nthread.start();\nthread.join();')),
    76: Q('B', 'Metoda publiczna zajmuje blokadę i woła obcy kod: listener.changed(). Jakie jest ryzyko?', ['Obcy kod zwolni blokadę', 'Obcy kod może długo trwać lub zająć inną blokadę', 'Blokada przestanie być reentrant', 'Listener wykona się dwa razy'], 'Najpierw zwolnij blokadę, a potem powiadom.'),
    77: Q('C', 'Lista jest pod blokadą. Kto odpowiada za to, żeby zawsze ją zajmować?', ['Kompilator', 'JVM', 'Autor klasy, który ukrywa listę', 'Każdy użytkownik klasy'], 'Gdy lista jest prywatna, nie da się jej dotknąć z pominięciem blokady.'),
    78: Q('B', 'Warunek zatrzymania i zwiększenie licznika są w jednym bloku. Co to daje po stop()?', ['Wątki skończą się natychmiast', 'Licznik już nie wzrośnie', 'Licznik się wyzeruje', 'Blokada zniknie'], 'Kto wejdzie po stop(), zobaczy running równe false i nic nie doda.'),
    79: Q('A', 'Czemu Thread.sleep() między tryLock() a następną próbą to gorszy pomysł niż tryLock z limitem?', ['Wątek może przespać chwilę zwolnienia', 'sleep() zajmuje blokadę', 'sleep() rzuca wyjątek zawsze', 'tryLock() działa tylko raz'], 'Wersja z limitem budzi się zaraz po zwolnieniu blokady.'),
    80: Q('B', 'Condition.await() skończyło się przerwaniem. Czy w finally wolno wołać unlock()?', ['Nie, blokady już nie ma', 'Tak, wątek odzyskał ją przed wyjątkiem', 'Tylko po sprawdzeniu isLocked()', 'Nie, trzeba najpierw lock()'], 'await() zawsze wraca z zajętą blokadą, także gdy rzuca wyjątek.'),
    81: Q('B', 'Co wypisze:', ['[Unlocked]', '[Locked by thread main]', 'null', 'true'], 'toString() blokady pokazuje, kto ją trzyma.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nString text = lock.toString();\nSystem.out.println(text.substring(text.indexOf(\'[\')));')),
    82: Q('A', 'Które dane mogą mieć osobne blokady?', ['Licznik odwiedzin i lista wiadomości', 'Suma i liczba do średniej', 'Dwa konta w jednym przelewie, bez kolejności', 'Kolejka i jej rozmiar'], 'Nic ich nie łączy. Pozostałe pary muszą zmieniać się razem.'),
    83: Q('A', 'Bufor ma jedną poczekalnię i signal(). Co grozi?', ['Obudzi się wątek, któremu to nie pomoże', 'Bufor zgubi element', 'Blokada się nie zwolni', 'Nic, signal() wybierze właściwy'], 'Wkładający może obudzić wkładającego. Użyj dwóch poczekalni albo signalAll().'),
    84: Q('B', 'Recenzja: lock.lock(); a try zaczyna się 5 linii niżej. Czemu to błąd?', ['Kod jest za długi', 'Wyjątek w tych liniach zostawi blokadę', 'try musi być przed lock()', 'lock() działa dopiero w try'], 'Między lock() a try nie powinno być nic.'),
    85: Q('B', 'Czy synchronized jest przestarzały, skoro jest ReentrantLock?', ['Tak, kompilator ostrzega', 'Nie, to nadal dobry pierwszy wybór', 'Tak, od Javy 21', 'Nie, ale działa tylko dla jednego wątku'], 'Prostszy kod to mniej miejsc na pomyłkę.'),
    86: Q('D', 'Wątek ma ograniczyć czekanie na dwie blokady do 1 s łącznie. Jak?', ['tryLock(1 s) na każdej', 'lock() na pierwszej, tryLock(1 s) na drugiej', 'tryLock(0,5 s) na każdej, bez wyjątku', 'Policzyć chwilę końca i drugiej dać resztę'], 'Dwa razy po sekundzie dałoby do dwóch sekund.'),
    87: Q('C', 'Pięć wątków kończy rundę i czeka na resztę. Ostatni woła signalAll(). Na co patrzy pętla czekających?', ['Na licznik przybyłych', 'Na zegar', 'Na zmianę numeru rundy', 'Na getHoldCount()'], 'Licznik jest już wyzerowany dla następnej rundy, a numer rundy się nie cofa.'),
    88: Q('D', 'Która klasa zastąpi własną bramę rund?', ['CountDownLatch', 'Exchanger', 'AtomicBoolean', 'CyclicBarrier'], 'Też liczy przybyłych i puszcza wszystkich naraz, i można jej używać wiele razy.'),
    89: Q('A', 'Co wypisze:', ['2', '1', '0', '3'], 'Zliczane są tylko udane próby: przed zajęciem przez main i po zwolnieniu.', M('static final ReentrantLock LOCK = new ReentrantLock();\nstatic int entered;\n\nstatic void other() throws InterruptedException {\n    Thread thread = new Thread(() -> {\n        if (LOCK.tryLock()) {\n            entered++;\n            LOCK.unlock();\n        }\n    });\n    thread.start();\n    thread.join();\n}', 'other();\nLOCK.lock();\nother();\nLOCK.unlock();\nother();\nSystem.out.println(entered);')),
    90: Q('C', 'Pole typu Lock czy ReentrantLock? Co jest zwykle lepsze?', ['Zawsze Object', 'Zawsze var', 'Lock, gdy wystarczą podstawowe metody', 'ReentrantLock, bo Lock nie ma unlock()'], 'Łatwiej wtedy podmienić rodzaj blokady. Do getHoldCount() potrzebny jest ReentrantLock.'),
    91: Q('D', 'Test ma wykryć zapomniane unlock() po wyjątku. Jak?', ['Sprawdzić czas metody', 'Wywołać metodę bez wyjątku', 'Policzyć linie finally', 'Wywołać z wyjątkiem i spróbować wejść z innego wątku'], 'Z tego samego wątku tryLock() udałby się mimo błędu.'),
    92: Q('D', 'Cztery wątki, wydruk trwa 50 ms, limit czekania 120 ms. Kto zrezygnuje?', ['Wszyscy poza pierwszym', 'Nikt', 'Dwóch ostatnich', 'Czwarty, bo czekałby 150 ms'], 'Kolejne wejścia są po 0, 50, 100 i 150 ms, więc trzy mieszczą się w limicie.'),
    93: Q('D', 'Która para jest dobrana dobrze?', ['Unikalny numer: Condition', 'Przekazywanie zadań: tryLock()', 'Jeden licznik: dwie blokady', 'Czekanie z limitem: tryLock(czas, jednostka)'], 'Numer nada AtomicLong, zadania przekaże BlockingQueue, a licznik to AtomicInteger.'),
    94: Q('C', 'Blokadę zajmujesz na czas sprawdzenia stanu, potem zwalniasz i zajmujesz do zmiany. Co jest źle?', ['Za dużo unlock()', 'Nic, dane są chronione', 'Stan może zmienić się pomiędzy', 'Druga lock() się nie uda'], 'Sprawdzenie i zmiana muszą być w jednym bloku, bez względu na rodzaj blokady.'),
    95: Q('C', 'Czy ReentrantLock chroni między dwoma serwerami?', ['Tak, po nazwie pola', 'Tak, w trybie uczciwym', 'Nie, działa w jednej JVM', 'Nie, ale static to naprawia'], 'Do tego służy np. blokada w bazie danych lub w Redis.'),
    96: Q('A', 'Kod z ReentrantLock używa tylko lock() i unlock(). Co można zrobić?', ['Zamienić na synchronized', 'Dodać Condition', 'Usunąć blokadę', 'Dodać drugą blokadę'], 'Skoro dodatkowe możliwości są nieużywane, krótszy zapis jest bezpieczniejszy.'),
    97: Q('B', 'Co wypisze:', ['obudzony, koniec', 'koniec', 'wyjątek', 'nic, program zawisa'], 'Warunek był już spełniony, więc wątek w ogóle nie zasnął.', M('', 'ReentrantLock lock = new ReentrantLock();\nCondition ready = lock.newCondition();\nboolean open = true;\nlock.lock();\ntry {\n    while (!open) {\n        ready.await();\n        System.out.print("obudzony, ");\n    }\n    System.out.println("koniec");\n} finally {\n    lock.unlock();\n}')),
    98: Q('B', 'Czas czekania na blokadę rośnie z godziny na godzinę. Co sprawdzić?', ['Czy blokada jest private', 'Co trwa coraz dłużej pod blokadą', 'Czy wątki mają nazwy', 'Czy użyto Lock zamiast ReentrantLock'], 'Częsty powód to rosnąca lista przeglądana w całości w środku bloku.'),
    99: Q('D', 'Który fragment jest poprawny?', ['lock.lock(); work(); lock.unlock();', 'try { lock.lock(); work(); } catch (Exception e) { lock.unlock(); }', 'lock.unlock(); try { work(); } finally { lock.lock(); }', 'lock.lock(); try { work(); } finally { lock.unlock(); }'], 'Drugi zwalnia tylko po wyjątku, a pierwszy tylko bez wyjątku.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['ReentrantLock zawsze zastępuje synchronized', 'tryLock() nie wymaga unlock()', 'Condition działa bez blokady', 'Więcej możliwości, ale zwalniasz sam w finally'], 'Gdy tych możliwości nie potrzebujesz, zostań przy synchronized.'),
  },
  grafiki: [
    { plik: 'q-finally', pytania: [3, 27, 69, 84, 99], svg: ['warstwy', { title: 'Wyjątek w środku pracy',
      alt: 'Bez finally blokada zajęta na zawsze, z finally wolna, synchronized wolna.',
      rows: [{ name: 'bez finally', desc: 'lock(); work(); unlock();', tag: 'zajęta', tone: 'no' }, { name: 'z finally', desc: 'lock(); try { work(); } finally { unlock(); }', tag: 'wolna', tone: 'ok' }, { name: 'synchronized', desc: 'synchronized (lock) { work(); }', tag: 'wolna', tone: 'ok' }], note: 'Zajęta blokada to wszyscy następni czekający bez końca.' }] },
    { plik: 'q-poczekalnie', pytania: [7, 8, 47, 83], svg: ['warstwy', { title: 'Jedna blokada, dwie poczekalnie',
      alt: 'notFull: czekają wkładający, budzi take. notEmpty: czekają zabierający, budzi put.',
      rows: [{ name: 'notFull', desc: 'śpią wkładający, bo bufor pełny', tag: 'budzi take()', tone: 'net' }, { name: 'notEmpty', desc: 'śpią zabierający, bo bufor pusty', tag: 'budzi put()', tone: 'vio' }], note: 'Przy synchronized obie grupy śpią w jednej poczekalni.' }] },
    { plik: 'q-dwie', pytania: [34, 35, 36, 86], svg: ['przeplyw', { title: 'Dwie blokady bez zakleszczenia',
      alt: 'Zajmij pierwszą, spróbuj drugiej z limitem, nieudane: oddaj pierwszą, losowa przerwa, od nowa.',
      steps: [{ code: 'A.lock()', lines: ['pierwsza', 'zajęta'], tone: 'net' }, { code: 'B.tryLock(…)', lines: ['z limitem', 'czasu'], tone: 'vio' }, { code: 'false', lines: ['A.unlock(),', 'oddaj pierwszą'], tone: 'host' }, { code: 'przerwa', lines: ['losowa,', 'potem od nowa'], tone: 'ok' }],
      note: 'Prościej: zajmuj blokady zawsze w tej samej kolejności.' }] },
    { plik: 'q-licznik', pytania: [9, 10, 12, 56, 75], svg: ['przeplyw', { title: 'Ponowne wejście tego samego wątku',
      alt: 'lock 1, lock 2, unlock 1, unlock 0 i dopiero wtedy wolna.',
      steps: [{ code: 'lock()', lines: ['wejść: 1'], tone: 'net' }, { code: 'lock()', lines: ['wejść: 2'], tone: 'net' }, { code: 'unlock()', lines: ['wejść: 1,', 'nadal zajęta'], tone: 'host' }, { code: 'unlock()', lines: ['wejść: 0,', 'wolna'], tone: 'ok' }],
      note: 'Tyle unlock(), ile było lock().' }] },
    { plik: 'q-uczciwa', pytania: [22, 23, 24, 74], svg: ['warstwy', { title: 'Zwykła czy uczciwa?',
      alt: 'Zwykła: wchodzi kto akurat działa, szybka. Uczciwa: najdłużej czekający, wolniejsza.',
      rows: [{ name: 'zwykła', desc: 'wejdzie ten, kto akurat działa', tag: 'szybka', tone: 'ok' }, { name: 'uczciwa (true)', desc: 'wejdzie najdłużej czekający', tag: 'wolniejsza', tone: 'host' }], note: 'tryLock() bez limitu potrafi wejść poza kolejką także w uczciwej.' }] },
  ],
};
