// 05/16 Fałszywe pobudki (spurious wakeup)
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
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
const LOCK = `static final Object LOCK = new Object();
`;
const SIG = LOCK + `static boolean ready;

static void fakeWakeup() { // budzi, ale niczego nie zmienia
    synchronized (LOCK) {
        LOCK.notifyAll();
    }
}

static void signal() {
    synchronized (LOCK) {
        ready = true;
        LOCK.notifyAll();
    }
}

`;
const B = ['util.ArrayDeque', 'util.Queue'];
const BUF = `static class BoundedBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;

    BoundedBuffer(int capacity) {
        this.capacity = capacity;
    }

    synchronized void put(int value) throws InterruptedException {
        while (queue.size() == capacity) wait();
        queue.add(value);
        notifyAll();
    }

    synchronized int take() throws InterruptedException {
        while (queue.isEmpty()) wait();
        int value = queue.remove();
        notifyAll();
        return value;
    }

    synchronized void fakeWakeup() { // budzi, ale niczego nie zmienia
        notifyAll();
    }
}

`;
const AWAIT = `// zwraca false, gdy minął limit
static boolean awaitCondition(Object lock, BooleanSupplier condition, long limitMillis) throws InterruptedException {
    long deadline = System.nanoTime() + limitMillis * 1_000_000;
    synchronized (lock) {
        while (!condition.getAsBoolean()) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return false;
            lock.wait(left);
        }
        return true;
    }
}

`;
const BS = 'util.function.BooleanSupplier';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Wątek śpiący w `wait()` może się obudzić, choć nic się nie wydarzyło. Zobaczysz, skąd biorą się takie pobudki, i czemu jedna mała pętla załatwia sprawę.' },
    { naglowek: 'Czym jest spurious wakeup', nowyNaglowek: 'Fałszywa pobudka', tekst: 'Po angielsku spurious wakeup: `wait()` wraca bez `notify()`, bez przerwania i bez upływu czasu. Zdarza się rzadko, ale dokumentacja Javy na to pozwala, bo systemy operacyjne też tego nie wykluczają. To nie jest błąd JVM.\n\nPobudka znaczy więc tylko „sprawdź jeszcze raz”, a nie „gotowe”.' },
    { naglowek: 'Spurious wakeup jak fałszywy alarm przeciwpożarowy', nowyNaglowek: 'Budzik w środku nocy', tekst: 'Budzisz się i nie wiesz czemu. Zanim wstaniesz do pracy, patrzysz na zegarek. Jest trzecia? Śpisz dalej. Zegarek to warunek, a spojrzenie na niego to pętla `while`.' },
    { naglowek: 'if vs while po przebudzeniu', nowyNaglowek: 'Cztery powody pobudki', tekst: 'Po powrocie z `wait()` nie wiesz, który z nich zadziałał:\n\n- Ktoś spełnił Twój warunek.\n- Ktoś spełnił warunek, ale inny wątek był szybszy.\n- `notifyAll()` dotyczyło kogoś innego.\n- Pobudka była fałszywa.\n\nTylko pierwszy pozwala iść dalej. Dlatego zawsze sprawdzasz warunek, a nie powód.', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Obudziłem się. I co teraz?',
      alt: 'Warunek spełniony: pracuj. Ktoś szybszy, cudza zmiana, fałszywa pobudka: śpij dalej.',
      rows: [{ name: 'warunek spełniony', desc: 'jest element w kolejce', tag: 'pracuj', tone: 'ok' }, { name: 'ktoś był szybszy', desc: 'element już zabrany', tag: 'śpij dalej', tone: 'host' }, { name: 'cudza zmiana', desc: 'notifyAll() dla innego warunku', tag: 'śpij dalej', tone: 'net' }, { name: 'bez powodu', desc: 'fałszywa pobudka', tag: 'śpij dalej', tone: 'vio' }], note: 'Pętla while obsługuje wszystkie cztery przypadki jednym sprawdzeniem.' }] } },
    { naglowek: 'Błędny wzorzec: sprawdzanie warunku w if', nowyNaglowek: 'Źle: if', tekst: 'Po pobudce kod idzie dalej bez sprawdzenia:', kod: `synchronized (lock) {
    if (!ready) lock.wait();
    use(data); // data może być jeszcze puste
}` },
    { naglowek: 'Poprawny wzorzec: sprawdzanie warunku w pętli while', nowyNaglowek: 'Dobrze: while', tekst: 'Za pętlą warunek jest pewny, bo sprawdził go ten sam wątek i nadal ma blokadę:', kod: `synchronized (lock) {
    while (!ready) lock.wait();
    use(data);
}` },
    { naglowek: 'Demonstracja fałszywego obudzenia krok po kroku', nowyNaglowek: 'Jak to przetestować?', tekst: 'Prawdziwej fałszywej pobudki nie da się wywołać na żądanie. Udaj ją: zawołaj `notifyAll()` bez zmiany warunku. Kod z `while` wróci do snu, a kod z `if` ruszy za wcześnie.', kod: `synchronized (lock) {
    lock.notifyAll(); // ready nadal false
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Test z udawaną pobudką',
      alt: 'Wątek śpi, notifyAll bez zmiany, while wraca do snu, dopiero ready true przepuszcza.',
      steps: [{ code: 'wait()', lines: ['wątek śpi'], tone: 'vio' }, { code: 'notifyAll()', lines: ['ready nadal', 'false'], tone: 'host' }, { code: 'while', lines: ['sprawdza,', 'śpi dalej'], tone: 'net' }, { code: 'ready = true', lines: ['notifyAll(),', 'rusza'], tone: 'ok' }],
      note: 'Z if wątek ruszyłby już po drugim kroku.' }] } },
    { naglowek: 'To ten sam wzorzec co w BoundedBuffer z Lesson15', nowyNaglowek: 'Praktyka: czekanie z limitem', tekst: 'Fałszywa pobudka nie może wydłużać limitu. Licz czas do ustalonej chwili końca:', kod: `long end = System.nanoTime() + millis * 1_000_000;
synchronized (lock) {
    while (!ready) {
        long left = (end - System.nanoTime()) / 1_000_000;
        if (left <= 0) return false;
        lock.wait(left);
    }
    return true;
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `Object.wait()`, `Condition.await()` i `LockSupport.park()`: potrzebują pętli.\n- `BlockingQueue.take()`, `CountDownLatch.await()`, `Future.get()`, `Thread.join()`: mają ją już w środku.\n- Przegląd kodu: każde `wait()` bez `while` to uwaga do poprawy.' },
    { naglowek: 'Pułapka: błąd trudny do wykrycia w testach', nowyNaglowek: 'Pułapki', tekst: '- Kod z `if` przechodzi testy, a psuje się raz na wiele dni.\n- Wynik `wait(500)` nic nie mówi o powodzie. Sprawdź warunek.\n- `if (!a && !b) wait()` i podobne warunki łatwo odwrócić źle. Nazwij je: `while (!canStart()) wait()`.\n- Stała liczba prób to nie to samo co limit czasu.' },
    { naglowek: 'Błąd, który przechodzi testy przez tygodnie', nowyNaglowek: 'Źle: liczenie prób zamiast czasu', tekst: 'Każda pobudka zużywa próbę. Pięć szybkich pobudek i wątek rezygnuje po kilku milisekundach zamiast po sekundzie:', kod: `for (int i = 0; i < 5 && !ready; i++) {
    lock.wait(200);
}` },
    { naglowek: 'Naprawa: while jako jedyny bezpieczny wzorzec', nowyNaglowek: 'Dobrze: jedna metoda na czekanie', tekst: 'Wzorzec napisz raz i używaj wszędzie:', kod: `static void await(Object lock, BooleanSupplier condition)
        throws InterruptedException {
    synchronized (lock) {
        while (!condition.getAsBoolean()) lock.wait();
    }
}` },
    { naglowek: 'Kiedy stosować tę zasadę', tekst: 'Zawsze, gdy sam wołasz `wait()`, `await()` na `Condition` albo `park()`. Nie ma sytuacji, w której `if` jest lepszy: `while` kosztuje tyle samo. W nowym kodzie najprościej wziąć gotową klasę i nie pisać tej pętli wcale.' },
    { naglowek: 'Podsumowanie', tekst: 'Pobudka to nie dowód, że coś się stało. Po każdym `wait()` sprawdź warunek w pętli `while`. Limit licz do chwili końca, a nie w próbach. Odporność sprawdzisz przez `notifyAll()` bez zmiany warunku.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Pokaż błąd z if: wątek czeka na ready, a main budzi go bez zmiany pola. Wypisz wartość ready w chwili, gdy wątek ruszył.', hint: 'fakeWakeup() to samo notifyAll() w bloku. Wątek zobaczy false.', solution: START + SIG + main(`Thread waiter = start(() -> {
    synchronized (LOCK) {
        if (!ready) LOCK.wait(); // źle: tylko jedno sprawdzenie
        System.out.println("ruszam, ready = " + ready); // false
    }
});
Thread.sleep(100);
fakeWakeup();
waiter.join();`) },
    2: { prompt: 'Popraw poprzedni program: użyj while. Main najpierw budzi bez zmiany, a po 100 ms daje prawdziwy sygnał. Wypisz stan wątku pomiędzy.', hint: 'Po fałszywej pobudce wątek znów ma stan WAITING.', solution: START + SIG + main(`Thread waiter = start(() -> {
    synchronized (LOCK) {
        while (!ready) LOCK.wait();
        System.out.println("ruszam, ready = " + ready); // true
    }
});
Thread.sleep(100);
fakeWakeup();
Thread.sleep(100);
System.out.println("po fałszywej pobudce: " + waiter.getState()); // WAITING
signal();
waiter.join();`) },
    3: { prompt: 'Czekaj w pętli z wait(30) i licz powroty. Prawdziwy sygnał przychodzi po 100 ms. Czemu liczba powrotów nic nie mówi o tym, czy ktoś budził?', hint: 'Upływ czasu, sygnał i fałszywa pobudka wyglądają tak samo: wait() po prostu wraca.', solution: START + SIG + main(`int[] returns = new int[1];
Thread waiter = start(() -> {
    synchronized (LOCK) {
        while (!ready) {
            LOCK.wait(30);
            returns[0]++;
        }
    }
});
Thread.sleep(100);
signal();
waiter.join();
System.out.println("powrotów z wait(): " + returns[0]); // zwykle 4: trzy po czasie, jeden po sygnale`) },
    4: { prompt: 'Main budzi trzy razy co 50 ms, a pole ustawia dopiero za trzecim. Zapisz do listy wartość ready po każdej pobudce.', hint: 'Lista zmieniana tylko pod blokadą LOCK jest bezpieczna.', solution: imp('util.ArrayList', 'util.List') + START + SIG + main(`List<Boolean> seen = new ArrayList<>();
Thread waiter = start(() -> {
    synchronized (LOCK) {
        while (!ready) {
            LOCK.wait();
            seen.add(ready);
        }
    }
});
for (int i = 1; i <= 3; i++) {
    Thread.sleep(50);
    if (i < 3) fakeWakeup();
    else signal();
}
waiter.join();
System.out.println(seen); // [false, false, true]`) },
    5: { prompt: 'Dwóch konsumentów śpi na pustej kolejce, main wkłada jeden element i woła notifyAll(). Wersja z if ma zakończyć się wyjątkiem, a wersja z while nie.', hint: 'Drugi konsument obudzi się, gdy element już zabrano. remove() na pustej kolejce rzuca NoSuchElementException.', solution: imp(...B, 'util.NoSuchElementException', 'util.concurrent.atomic.AtomicInteger') + START + `static int errors(boolean loop) throws InterruptedException {
    Queue<Integer> queue = new ArrayDeque<>();
    AtomicInteger errors = new AtomicInteger();
    Thread[] consumers = new Thread[2];
    for (int i = 0; i < 2; i++) {
        consumers[i] = start(() -> {
            synchronized (queue) {
                if (loop) {
                    while (queue.isEmpty()) queue.wait();
                } else {
                    if (queue.isEmpty()) queue.wait();
                }
                try {
                    queue.remove();
                } catch (NoSuchElementException e) {
                    errors.incrementAndGet();
                }
            }
        });
    }
    Thread.sleep(100);
    synchronized (queue) {
        queue.add(1);
        queue.notifyAll();
    }
    Thread.sleep(100);
    for (Thread consumer : consumers) consumer.interrupt(); // jeden może nadal spać
    for (Thread consumer : consumers) consumer.join();
    return errors.get();
}

` + main(`System.out.println("if:    błędów " + errors(false)); // 1
System.out.println("while: błędów " + errors(true));  // 0`) },
    6: { prompt: 'Wątek czeka porcjami wait(50), a sygnał przychodzi w losowej chwili od 100 do 300 ms. Wypisz, ile porcji minęło, i sprawdź, że wątek ruszył najwyżej 100 ms po sygnale.', hint: 'Czas sygnału zapisz pod blokadą. Random z ziarnem daje powtarzalny wynik.', solution: imp('util.Random') + START + SIG + main(`long[] times = new long[2]; // sygnał, start
int[] portions = new int[1];
Thread waiter = start(() -> {
    synchronized (LOCK) {
        while (!ready) {
            LOCK.wait(50);
            if (!ready) portions[0]++;
        }
        times[1] = System.nanoTime();
    }
});
Thread.sleep(100 + new Random(7).nextInt(200));
synchronized (LOCK) {
    times[0] = System.nanoTime();
}
signal();
waiter.join();
System.out.println("pełnych porcji: " + portions[0]);
System.out.println("ruszył od razu: " + ((times[1] - times[0]) / 1_000_000 < 100)); // true`) },
    7: { prompt: 'Wątek potrzebuje dwóch rzeczy naraz: pliku i połączenia. Ustaw je w odstępie 100 ms. Warunek ukryj w metodzie canStart(). Sprawdź, że ruszył dopiero po drugiej.', hint: 'while (!canStart()) wait(). Zaprzeczenie „a i b” to „nie a lub nie b”.', solution: START + `static class Starter {
    private boolean fileReady, connected;

    private boolean canStart() { // wołana tylko pod blokadą
        return fileReady && connected;
    }

    synchronized void fileReady() {
        fileReady = true;
        notifyAll();
    }

    synchronized void connected() {
        connected = true;
        notifyAll();
    }

    synchronized void awaitStart() throws InterruptedException {
        while (!canStart()) wait();
    }
}

` + main(`Starter starter = new Starter();
Thread waiter = start(() -> starter.awaitStart());
Thread.sleep(50);
starter.fileReady();
Thread.sleep(100);
System.out.println("po pliku działa: " + !waiter.isAlive()); // false
starter.connected();
waiter.join();
System.out.println("po połączeniu działa: " + !waiter.isAlive()); // true`) },
    8: { prompt: 'Napisz metodę awaitCondition(lock, warunek, limit), która zwraca true albo false po upływie czasu. Sprawdź sygnał w czasie, brak sygnału i ciągłe fałszywe pobudki.', hint: 'Limit licz od jednej chwili końca. Pobudki nie mogą go wydłużyć ani skrócić.', solution: imp(BS) + START + SIG + AWAIT + main(`Thread signal = start(() -> {
    Thread.sleep(50);
    signal();
});
System.out.println(awaitCondition(LOCK, () -> ready, 1000)); // true
signal.join();

Thread noise = start(() -> {
    for (int i = 0; i < 15; i++) {
        Thread.sleep(10);
        fakeWakeup();
    }
});
long start = System.nanoTime();
System.out.println(awaitCondition(LOCK, () -> false, 100)); // false
long millis = (System.nanoTime() - start) / 1_000_000;
System.out.println("około 100 ms: " + (millis >= 90 && millis < 250)); // true
noise.join();`) },
    9: { prompt: 'Powtórz 5 razy ten sam scenariusz: fałszywa pobudka, potem sygnał. Policz, ile razy dobry wynik dała wersja z if, a ile z while.', hint: 'Dobry wynik: w chwili ruszenia ready ma wartość true. Każda próba potrzebuje własnego obiektu.', solution: START + `static class Attempt {
    private boolean ready;

    synchronized boolean await(boolean loop) throws InterruptedException {
        if (loop) {
            while (!ready) wait();
        } else {
            if (!ready) wait();
        }
        return ready; // czy ruszyliśmy słusznie?
    }

    synchronized void wake(boolean newReady) {
        ready = newReady;
        notifyAll();
    }
}

static int good(boolean loop) throws InterruptedException {
    int good = 0;
    for (int i = 0; i < 5; i++) {
        Attempt attempt = new Attempt();
        boolean[] result = new boolean[1];
        Thread waiter = start(() -> result[0] = attempt.await(loop));
        Thread.sleep(40);
        attempt.wake(false); // fałszywa
        Thread.sleep(40);
        attempt.wake(true);  // prawdziwa
        waiter.join();
        if (result[0]) good++;
    }
    return good;
}

` + main(`System.out.println("if:    " + good(false) + "/5"); // 0/5
System.out.println("while: " + good(true) + "/5");  // 5/5`) },
    10: { prompt: 'Porównaj limit „5 prób po 100 ms” z limitem „500 ms”. Budź fałszywie co 10 ms i zmierz, po jakim czasie każda wersja rezygnuje.', hint: 'Pętla for zużywa próbę przy każdej pobudce.', solution: imp(BS) + START + SIG + AWAIT + `static boolean awaitTries(int tries, long millis) throws InterruptedException {
    synchronized (LOCK) {
        for (int i = 0; i < tries && !ready; i++) LOCK.wait(millis);
        return ready;
    }
}

` + main(`Thread noise = start(() -> {
    while (true) {
        Thread.sleep(10);
        fakeWakeup();
    }
});
long start = System.nanoTime();
awaitTries(5, 100);
System.out.println("5 prób:  " + (System.nanoTime() - start) / 1_000_000 + " ms"); // około 50-80, za wcześnie
start = System.nanoTime();
awaitCondition(LOCK, () -> ready, 500);
System.out.println("limit:   " + (System.nanoTime() - start) / 1_000_000 + " ms"); // około 500
noise.interrupt();
noise.join();`) },
    11: { prompt: 'Sprawdź odporność bufora na 3 miejsca: producent wkłada 1–100, konsument sumuje, a trzeci wątek cały czas budzi bez powodu. Suma ma wynieść 5050.', hint: 'Dodaj do bufora metodę fakeWakeup() tylko na potrzeby testu.', solution: imp(...B) + START + BUF + main(`BoundedBuffer buffer = new BoundedBuffer(3);
Thread noise = start(() -> {
    while (true) {
        buffer.fakeWakeup();
        Thread.sleep(1);
    }
});
Thread producer = start(() -> {
    for (int i = 1; i <= 100; i++) buffer.put(i);
});
int sum = 0;
for (int i = 0; i < 100; i++) sum += buffer.take();
producer.join();
noise.interrupt();
noise.join();
System.out.println(sum); // 5050`) },
    12: { prompt: 'Zrób ten sam wzorzec na ReentrantLock i Condition: await() w pętli while. Udaj fałszywą pobudkę przez signalAll() bez zmiany pola.', hint: 'lock() przed try, unlock() w finally. await() też oddaje blokadę na czas snu.', solution: imp('util.concurrent.locks.Condition', 'util.concurrent.locks.ReentrantLock') + START + `static final ReentrantLock LOCK = new ReentrantLock();
static final Condition CHANGED = LOCK.newCondition();
static boolean ready;
static int wakeups;

static void wake(boolean newReady) {
    LOCK.lock();
    try {
        ready = newReady;
        CHANGED.signalAll();
    } finally {
        LOCK.unlock();
    }
}

` + main(`Thread waiter = start(() -> {
    LOCK.lock();
    try {
        while (!ready) { // Condition też może obudzić bez powodu
            CHANGED.await();
            wakeups++;
        }
        System.out.println("ready = " + ready + ", pobudek " + wakeups); // true, zwykle 2
    } finally {
        LOCK.unlock();
    }
});
Thread.sleep(50);
wake(false);
Thread.sleep(50);
wake(true);
waiter.join();`) },
    13: { prompt: 'LockSupport.park() też może wrócić bez powodu. Zrób czekanie na pole volatile: pętla while i park(). Obudź wątek raz fałszywie i raz naprawdę.', hint: 'unpark(wątek) budzi wskazany wątek. Najpierw ustaw pole, potem wołaj unpark().', solution: imp('util.concurrent.locks.LockSupport') + START + `static volatile boolean ready;
static volatile int wakeups; // jeden piszący

` + main(`Thread waiter = start(() -> {
    while (!ready) {
        LockSupport.park();
        wakeups++;
    }
    System.out.println("ruszam, ready = " + ready); // true
});
Thread.sleep(50);
LockSupport.unpark(waiter); // bez zmiany pola
Thread.sleep(50);
System.out.println("po fałszywej: " + waiter.getState() + ", pobudek " + wakeups); // WAITING, 1
ready = true;
LockSupport.unpark(waiter);
waiter.join();`) },
    14: { prompt: 'Trzy wątki czekają na jednym obiekcie na progi 10, 20 i 30. Main zwiększa licznik co 10 i budzi wszystkich. Wypisz, w jakiej kolejności ruszają, i policz zbędne pobudki.', hint: 'Zbędna: po powrocie z wait() próg nadal nie jest osiągnięty.', solution: START + `static final Object LOCK = new Object();
static int value, wasted;

static void awaitThreshold(int threshold) throws InterruptedException {
    synchronized (LOCK) {
        while (value < threshold) {
            LOCK.wait();
            if (value < threshold) wasted++;
        }
        System.out.println("próg " + threshold + " przy " + value);
    }
}

` + main(`Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int threshold = (3 - i) * 10; // startują od największego
    threads[i] = start(() -> awaitThreshold(threshold));
}
for (int i = 0; i < 3; i++) {
    Thread.sleep(50);
    synchronized (LOCK) {
        value += 10;
        LOCK.notifyAll();
    }
}
for (Thread thread : threads) thread.join(); // progi 10, 20, 30
System.out.println("zbędnych pobudek " + wasted); // zwykle 2 + 1 = 3`) },
    15: { prompt: 'Czekaj na odpowiedź serwera najwyżej 200 ms. Gdy nie przyjdzie, użyj wartości domyślnej. Sprawdź odpowiedź po 50 ms i po 500 ms.', hint: 'Po limicie nie wolno czytać pola jako odpowiedzi. Zwróć Optional.', solution: imp('util.Optional') + START + `static class Response {
    private String text;

    synchronized void set(String newText) {
        text = newText;
        notifyAll();
    }

    synchronized Optional<String> get(long limitMillis) throws InterruptedException {
        long deadline = System.nanoTime() + limitMillis * 1_000_000;
        while (text == null) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return Optional.empty();
            wait(left);
        }
        return Optional.of(text);
    }
}

` + main(`for (int delay : new int[]{50, 500}) {
    Response response = new Response();
    Thread server = start(() -> {
        Thread.sleep(delay);
        response.set("kurs 4,31");
    });
    System.out.println(delay + " ms: " + response.get(200).orElse("kurs z wczoraj"));
    server.join();
}
// 50 ms: kurs 4,31
// 500 ms: kurs z wczoraj`) },
    16: { prompt: 'Napisz klasę Signal, która liczy pobudki prawdziwe i fałszywe osobno. Po dwóch fałszywych i jednej prawdziwej wypisz raport.', hint: 'Po powrocie z wait() sprawdź warunek i zwiększ właściwy licznik.', solution: START + `static class Signal {
    private boolean ready;
    private int real, fake;

    synchronized void await() throws InterruptedException {
        while (!ready) {
            wait();
            if (ready) real++;
            else fake++;
        }
    }

    synchronized void wake(boolean newReady) {
        ready = newReady;
        notifyAll();
    }

    synchronized String report() {
        return "prawdziwe " + real + ", fałszywe " + fake;
    }
}

` + main(`Signal signal = new Signal();
Thread waiter = start(() -> signal.await());
for (boolean ready : new boolean[]{false, false, true}) {
    Thread.sleep(50);
    signal.wake(ready);
}
waiter.join();
System.out.println(signal.report()); // prawdziwe 1, fałszywe 2`) },
    17: { prompt: 'Użyj awaitCondition() dla dwóch niezależnych par: każda ma własną blokadę i licznik. Nadawca zwiększa licznik 5 razy, odbiorca czeka na 5. Szum z pierwszej pary nie może budzić drugiej.', hint: 'Klasa Pair z polem count. Warunek: () -> pair.count == 5.', solution: imp(BS) + START + AWAIT + `static class Pair {
    int count; // chronione przez this

    synchronized void add() {
        count++;
        notifyAll();
    }
}

` + main(`Pair first = new Pair(), second = new Pair();
Thread[] senders = new Thread[2];
Pair[] pairs = {first, second};
for (int i = 0; i < 2; i++) {
    Pair pair = pairs[i];
    int pause = (i + 1) * 10;
    senders[i] = start(() -> {
        for (int j = 0; j < 5; j++) {
            Thread.sleep(pause);
            pair.add();
        }
    });
}
System.out.println("pierwsza " + awaitCondition(first, () -> first.count == 5, 2000)); // true
System.out.println("druga    " + awaitCondition(second, () -> second.count == 5, 2000)); // true
for (Thread sender : senders) sender.join();`) },
    18: { prompt: 'Zrób test pod obciążeniem: 100 000 fałszywych pobudek bez przerwy, a dopiero potem sygnał. Sprawdź, że wątek nie ruszył ani razu za wcześnie.', hint: 'Sprawdź isAlive() tuż przed prawdziwym sygnałem.', solution: START + SIG + main(`int[] wakeups = new int[1];
Thread waiter = start(() -> {
    synchronized (LOCK) {
        while (!ready) {
            LOCK.wait();
            wakeups[0]++;
        }
    }
});
Thread.sleep(50);
for (int i = 0; i < 100_000; i++) fakeWakeup();
System.out.println("nadal czeka: " + waiter.isAlive()); // true
signal();
waiter.join();
System.out.println("pobudek było wiele: " + (wakeups[0] > 1)); // true, ale mniej niż wywołań notifyAll()`) },
    19: { prompt: 'Zbierz wyniki 5 prób: w każdej sygnał przychodzi po 20 ms albo wcale (Random z ziarnem). Limit to 100 ms. Wypisz „sukces” lub „limit” i porównaj z planem.', hint: 'Dla każdej próby utwórz nowy obiekt z polem ready.', solution: imp('util.Random') + START + `static class Attempt {
    private boolean ready;

    synchronized void signal() {
        ready = true;
        notifyAll();
    }

    synchronized boolean await(long limitMillis) throws InterruptedException {
        long deadline = System.nanoTime() + limitMillis * 1_000_000;
        while (!ready) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return false;
            wait(left);
        }
        return true;
    }
}

` + main(`Random random = new Random(11);
int agreed = 0;
for (int i = 1; i <= 5; i++) {
    boolean planned = random.nextBoolean();
    Attempt attempt = new Attempt();
    Thread sender = start(() -> {
        Thread.sleep(20);
        if (planned) attempt.signal();
    });
    boolean result = attempt.await(100);
    sender.join();
    System.out.println("próba " + i + ": " + (result ? "sukces" : "limit"));
    if (result == planned) agreed++;
}
System.out.println("zgodnych z planem " + agreed); // 5`) },
    20: { prompt: 'Sprawdź gotowe klasy: przerwij wątek na próżno nie wolno, ale czy CountDownLatch.await() i BlockingQueue.take() wymagają pętli? Obudź czekającego przez unpark() i pokaż, że nie rusza.', hint: 'Obie klasy mają pętlę w środku, więc zbędny unpark() nic nie zmieni.', solution: imp('util.concurrent.ArrayBlockingQueue', 'util.concurrent.CountDownLatch', 'util.concurrent.locks.LockSupport') + START + main(`CountDownLatch latch = new CountDownLatch(1);
ArrayBlockingQueue<Integer> queue = new ArrayBlockingQueue<>(1);
Thread a = start(() -> latch.await());
Thread b = start(() -> System.out.println("z kolejki: " + queue.take())); // 7
Thread.sleep(50);
LockSupport.unpark(a); // pobudka bez powodu
LockSupport.unpark(b);
Thread.sleep(50);
System.out.println(a.getState() + " " + b.getState()); // WAITING WAITING
latch.countDown();
queue.put(7);
a.join();
b.join();
System.out.println("oba ruszyły po prawdziwym zdarzeniu");`) },
    21: { prompt: 'Dwóch producentów (po 100 liczb), dwóch konsumentów, bufor na 4 miejsca i wątek z fałszywymi pobudkami. Sprawdź, że każda liczba od 1 do 200 przyszła dokładnie raz.', hint: 'Set.add() zwraca false, gdy element już jest. Użyj zbioru bezpiecznego dla wątków.', solution: imp(...B, 'util.Set', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + START + BUF + main(`BoundedBuffer buffer = new BoundedBuffer(4);
Set<Integer> seen = ConcurrentHashMap.newKeySet();
AtomicInteger repeated = new AtomicInteger();
Thread noise = start(() -> {
    while (true) {
        buffer.fakeWakeup();
        Thread.sleep(1);
    }
});
Thread[] threads = new Thread[4];
for (int i = 0; i < 2; i++) {
    int first = i * 100 + 1;
    threads[i] = start(() -> {
        for (int j = 0; j < 100; j++) buffer.put(first + j);
    });
    threads[i + 2] = start(() -> {
        for (int j = 0; j < 100; j++) if (!seen.add(buffer.take())) repeated.incrementAndGet();
    });
}
for (Thread thread : threads) thread.join();
noise.interrupt();
noise.join();
System.out.println("różnych " + seen.size() + ", powtórzonych " + repeated.get()); // 200, 0`) },
    22: { prompt: 'Bramkarz wpuszcza, gdy są bilet, dokument i wolne miejsce. Warunek trzymaj w jednej metodzie. Wypisz po każdej pobudce, czego brakuje.', hint: 'Metoda missing() zwraca listę braków. Pusta lista oznacza wejście.', solution: imp('util.ArrayList', 'util.List') + START + `static class Gate {
    private boolean ticket, document;
    private int freeSeats;

    private List<String> missing() { // wołana tylko pod blokadą
        List<String> missing = new ArrayList<>();
        if (!ticket) missing.add("bilet");
        if (!document) missing.add("dokument");
        if (freeSeats == 0) missing.add("miejsce");
        return missing;
    }

    synchronized void enter() throws InterruptedException {
        while (!missing().isEmpty()) {
            System.out.println("brakuje " + missing());
            wait();
        }
        freeSeats--;
        System.out.println("wchodzę");
    }

    synchronized void change(Runnable change) {
        change.run();
        notifyAll();
    }
}

` + main(`Gate gate = new Gate();
Thread guest = start(() -> gate.enter());
Thread.sleep(50);
gate.change(() -> gate.ticket = true);
Thread.sleep(50);
gate.change(() -> gate.freeSeats = 1);
Thread.sleep(50);
gate.change(() -> gate.document = true);
guest.join();
// brakuje [bilet, dokument, miejsce]
// brakuje [dokument, miejsce]
// brakuje [dokument]
// wchodzę`) },
    23: { prompt: 'Czekaj coraz dłuższymi porcjami: 20, 40, 80, 160 ms, i po każdej wypisz komunikat. Sygnał przychodzi po 100 ms. Pamiętaj, że sygnał kończy porcję od razu.', hint: 'Po trzeciej porcji minęłoby 140 ms, ale sygnał przerwie ją po 100 ms.', solution: START + SIG + main(`Thread sender = start(() -> {
    Thread.sleep(100);
    signal();
});
long start = System.nanoTime();
synchronized (LOCK) {
    for (long portion = 20; !ready && portion <= 160; portion *= 2) {
        LOCK.wait(portion);
        System.out.println("porcja " + portion + " ms: " + (ready ? "jest sygnał" : "jeszcze nie"));
    }
}
long millis = (System.nanoTime() - start) / 1_000_000;
System.out.println(ready + ", przed końcem trzeciej porcji: " + (millis < 140)); // zwykle true, true
sender.join();`) },
    24: { prompt: 'Zmierz koszt fałszywych pobudek: przekaż 20 000 liczb przez bufor na 10 miejsc bez szumu i z szumem. Porównaj czasy i sumy.', hint: 'Szum: wątek w pętli woła fakeWakeup() i Thread.onSpinWait(), aż ustawisz flagę.', solution: imp(...B) + START + BUF + `static volatile boolean stop;

static void test(boolean noisy) throws InterruptedException {
    BoundedBuffer buffer = new BoundedBuffer(10);
    stop = false;
    Thread noise = start(() -> {
        while (noisy && !stop) {
            buffer.fakeWakeup();
            Thread.onSpinWait();
        }
    });
    long start = System.nanoTime();
    Thread producer = start(() -> {
        for (int i = 1; i <= 20_000; i++) buffer.put(i);
    });
    long sum = 0;
    for (int i = 0; i < 20_000; i++) sum += buffer.take();
    long millis = (System.nanoTime() - start) / 1_000_000;
    stop = true;
    producer.join();
    noise.join();
    System.out.println((noisy ? "z szumem:  " : "bez szumu: ") + millis + " ms, suma dobra " + (sum == 200_010_000));
}

` + main(`test(false);
test(true); // zwykle wolniej, ale wynik jest ten sam`) },
    25: { prompt: 'Napisz test zwracający true, gdy klasa przetrwa fałszywą pobudkę. Uruchom go po 10 razy dla dwóch implementacji interfejsu Waiter: dobrej i złej.', hint: 'Test nie wie, co sprawdza: dostaje Supplier<Waiter>.', solution: imp('util.function.Supplier') + START + `interface Waiter {
    void await() throws InterruptedException;

    void wake(boolean ready);
}

static class Good implements Waiter {
    private boolean ready;

    public synchronized void await() throws InterruptedException {
        while (!ready) wait();
    }

    public synchronized void wake(boolean newReady) {
        ready = newReady;
        notifyAll();
    }
}

static class Bad implements Waiter {
    private boolean ready;

    public synchronized void await() throws InterruptedException {
        if (!ready) wait();
    }

    public synchronized void wake(boolean newReady) {
        ready = newReady;
        notifyAll();
    }
}

static boolean survives(Waiter waiter) throws InterruptedException {
    Thread thread = start(() -> waiter.await());
    Thread.sleep(20);
    waiter.wake(false);
    Thread.sleep(20);
    boolean stillWaiting = thread.isAlive();
    waiter.wake(true);
    thread.join(1000);
    return stillWaiting && !thread.isAlive();
}

static int passed(Supplier<Waiter> factory) throws InterruptedException {
    int passed = 0;
    for (int i = 0; i < 10; i++) if (survives(factory.get())) passed++;
    return passed;
}

` + main(`System.out.println("Good: " + passed(() -> new Good()) + "/10"); // 10/10
System.out.println("Bad:  " + passed(() -> new Bad()) + "/10");  // 0/10`) },
    26: { prompt: 'Pięć wątków czeka na numer zwycięzcy losowania. Każdy zwraca odczytany numer. Pokaż, że wszyscy widzą ten sam, choć wcześniej były dwie fałszywe pobudki.', hint: 'Użyj Integer winner z wartością null na początku. Wyniki zbierz w tablicy po join().', solution: imp('util.Arrays', 'util.Random') + START + `static class Draw {
    private Integer winner; // null: jeszcze nie wylosowano

    synchronized int await() throws InterruptedException {
        while (winner == null) wait();
        return winner;
    }

    synchronized void announce(int number) {
        winner = number;
        notifyAll();
    }

    synchronized void fakeWakeup() {
        notifyAll();
    }
}

` + main(`Draw draw = new Draw();
int[] seen = new int[5];
Thread[] threads = new Thread[5];
for (int i = 0; i < 5; i++) {
    int number = i;
    threads[i] = start(() -> seen[number] = draw.await());
}
for (int i = 0; i < 2; i++) {
    Thread.sleep(30);
    draw.fakeWakeup(); // z if byłby tu NullPointerException
}
int winner = new Random().nextInt(5) + 1;
draw.announce(winner);
for (Thread thread : threads) thread.join();
System.out.println(Arrays.stream(seen).allMatch(number -> number == winner)); // true`) },
    27: { prompt: 'Uruchomienie ma dwa etapy: połączenie i wczytanie danych. Oba razem mają wspólny limit 200 ms. Zwróć opis wyniku i sprawdź: pełny sukces oraz brak danych.', hint: 'Przekaż chwilę końca, a nie limit. Drugi etap dostaje tylko to, co zostało.', solution: imp(BS) + START + LOCK + `static boolean connected, loaded;

static void set(Runnable change) {
    synchronized (LOCK) {
        change.run();
        LOCK.notifyAll();
    }
}

static boolean awaitUntil(BooleanSupplier condition, long deadline) throws InterruptedException {
    synchronized (LOCK) {
        while (!condition.getAsBoolean()) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return false;
            LOCK.wait(left);
        }
        return true;
    }
}

static String startUp() throws InterruptedException {
    long deadline = System.nanoTime() + 200 * 1_000_000L; // wspólny dla obu etapów
    if (!awaitUntil(() -> connected, deadline)) return "brak połączenia";
    if (!awaitUntil(() -> loaded, deadline)) return "brak danych, sprzątam";
    return "gotowe";
}

` + main(`for (boolean full : new boolean[]{true, false}) {
    connected = false; // poprzednie wątki już skończyły
    loaded = false;
    Thread sender = start(() -> {
        Thread.sleep(30);
        set(() -> connected = true);
        Thread.sleep(30);
        if (full) set(() -> loaded = true);
    });
    System.out.println(startUp()); // gotowe, potem: brak danych, sprzątam
    sender.join();
}`) },
    28: { prompt: 'Cztery wątki czekają na wspólny start, a potem każdy dodaje 1000 do licznika. Przed startem jest 5 fałszywych pobudek. Sprawdź, że przed sygnałem licznik to 0, a na końcu 4000.', hint: 'Czekaj w krótkim bloku, a licz w osobnych. Inaczej wątki pracowałyby po kolei.', solution: START + SIG + `static int counter;

static void addOne() {
    synchronized (LOCK) {
        counter++;
    }
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    threads[i] = start(() -> {
        synchronized (LOCK) {
            while (!ready) LOCK.wait();
        }
        for (int j = 0; j < 1000; j++) addOne();
    });
}
for (int i = 0; i < 5; i++) {
    Thread.sleep(20);
    fakeWakeup();
}
Thread.sleep(20);
synchronized (LOCK) {
    System.out.println("przed startem " + counter); // 0
}
signal();
for (Thread thread : threads) thread.join();
System.out.println("na końcu " + counter); // 4000`) },
    29: { prompt: 'Wątek czeka na sygnał, ale ma też reagować na zatrzymanie. Zrób await() zwracające READY, STOPPED lub TIMEOUT. Sprawdź wszystkie trzy przy szumie co 5 ms.', hint: 'W pętli czekaj, dopóki nie ma żadnego z powodów. Po wyjściu ustal, który zadziałał.', solution: START + `enum Result { READY, STOPPED, TIMEOUT }

static class Waiter {
    private boolean ready, stopped;

    synchronized Result await(long limitMillis) throws InterruptedException {
        long deadline = System.nanoTime() + limitMillis * 1_000_000;
        while (!ready && !stopped) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return Result.TIMEOUT;
            wait(left);
        }
        return stopped ? Result.STOPPED : Result.READY; // zatrzymanie ma pierwszeństwo
    }

    synchronized void ready() {
        ready = true;
        notifyAll();
    }

    synchronized void stop() {
        stopped = true;
        notifyAll();
    }

    synchronized void fakeWakeup() {
        notifyAll();
    }
}

static Result test(Task action, Waiter waiter) throws InterruptedException {
    Thread noise = start(() -> {
        while (true) {
            Thread.sleep(5);
            waiter.fakeWakeup();
        }
    });
    Thread sender = start(() -> {
        Thread.sleep(50);
        action.run();
    });
    Result result = waiter.await(200);
    noise.interrupt();
    noise.join();
    sender.join();
    return result;
}

` + main(`Waiter first = new Waiter(), second = new Waiter(), third = new Waiter();
System.out.println(test(() -> first.ready(), first));  // READY
System.out.println(test(() -> second.stop(), second)); // STOPPED
System.out.println(test(() -> { }, third));            // TIMEOUT`) },
    30: { prompt: 'Zbuduj całość: bufor na 5 miejsc z take(limit), 2 producentów po 50 zadań, 2 konsumentów, szum przez cały czas. Konsument kończy, gdy przez 200 ms nic nie przyjdzie. Zrób raport i to samo na ArrayBlockingQueue.poll().', hint: 'Zlicz fałszywe pobudki w buforze. Gotowa klasa: poll(200, TimeUnit.MILLISECONDS) zwraca null po czasie.', solution: imp(...B, 'util.Optional', 'util.concurrent.ArrayBlockingQueue', 'util.concurrent.TimeUnit', 'util.concurrent.atomic.AtomicInteger') + START + `static class TimedBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;
    private int wasted;

    TimedBuffer(int capacity) {
        this.capacity = capacity;
    }

    synchronized void put(int value) throws InterruptedException {
        while (queue.size() == capacity) wait();
        queue.add(value);
        notifyAll();
    }

    synchronized Optional<Integer> take(long limitMillis) throws InterruptedException {
        long deadline = System.nanoTime() + limitMillis * 1_000_000;
        while (queue.isEmpty()) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return Optional.empty();
            wait(left);
            if (queue.isEmpty()) wasted++;
        }
        int value = queue.remove();
        notifyAll();
        return Optional.of(value);
    }

    synchronized void fakeWakeup() {
        notifyAll();
    }

    synchronized int wasted() {
        return wasted;
    }
}

` + main(`TimedBuffer buffer = new TimedBuffer(5);
AtomicInteger sum = new AtomicInteger();
Thread noise = start(() -> {
    while (true) {
        Thread.sleep(2);
        buffer.fakeWakeup();
    }
});
Thread[] threads = new Thread[4];
for (int i = 0; i < 2; i++) {
    threads[i] = start(() -> {
        for (int j = 1; j <= 50; j++) buffer.put(j);
    });
    threads[i + 2] = start(() -> {
        Optional<Integer> value;
        while ((value = buffer.take(200)).isPresent()) sum.addAndGet(value.get());
    });
}
for (Thread thread : threads) thread.join();
noise.interrupt();
noise.join();
System.out.println("własny bufor: suma " + sum.get()); // 2550
System.out.println("były zbędne pobudki: " + (buffer.wasted() > 0)); // true

ArrayBlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);
Thread producer = start(() -> {
    for (int i = 1; i <= 50; i++) queue.put(i);
});
int ready = 0;
Integer value;
while ((value = queue.poll(200, TimeUnit.MILLISECONDS)) != null) ready += value;
producer.join();
System.out.println("gotowa klasa: suma " + ready); // 1275`) },
  },
  quiz: {
    1: Q('A', 'Co to jest fałszywa pobudka (spurious wakeup)?', ['Powrót z wait() bez żadnego powodu', 'Powrót z wait() po upływie limitu czasu', 'notify() wywołane dwa razy', 'Wątek, który nie chce się obudzić'], 'Nikt nie wołał notify(), nikt nie przerwał wątku, a limit nie minął.'),
    2: Q('B', 'Czy fałszywa pobudka to błąd w JVM?', ['Tak, naprawiony w Javie 21', 'Nie, dokumentacja na nią pozwala', 'Tak, ale tylko na Windows', 'Nie, to skutek błędu w Twoim warunku'], 'Dlatego kod musi być na nią gotowy w każdej wersji i na każdym systemie.'),
    3: Q('A', 'Czemu if (!ready) wait(); jest błędem?', ['Po pobudce nikt nie sprawdza warunku', 'if nie działa razem z metodą wait()', 'Wątek zaśnie dwa razy', 'if zwalnia blokadę za wcześnie'], 'Kod ruszy dalej nawet wtedy, gdy ready nadal ma wartość false.'),
    4: Q('D', 'Co wiadomo na pewno tuż za pętlą while (!ready) wait();?', ['Że ktoś wywołał notify()', 'Że minął limit czasu', 'Że wątek obudził się raz', 'Że ready ma wartość true'], 'Sprawdził to ten sam wątek i nadal trzyma blokadę, więc nikt tego nie zmieni.'),
    5: Q('A', 'Używasz tylko notifyAll(). Czy while nadal jest potrzebne?', ['Tak, tym bardziej', 'Nie, wystarczy if', 'Tylko przy ponad dwóch wątkach', 'Tylko w metodach static'], 'notifyAll() budzi też tych, których warunek się nie zmienił.'),
    6: Q('A', 'Skąd wiadomo, że fałszywe pobudki są możliwe?', ['Mówi o nich opis Object.wait()', 'Z komunikatu kompilatora', 'Z nazwy metody notifyAll()', 'JVM wypisuje wtedy ostrzeżenie'], 'Ten sam opis podaje zalecany wzorzec: czekanie w pętli.'),
    7: Q('A', 'Bufor z while (queue.isEmpty()) wait(); Czy fałszywa pobudka mu zaszkodzi?', ['Nie, wątek zaśnie ponownie', 'Tak, odda null', 'Tak, zgubi element', 'Nie, bo bufor wyłącza takie pobudki'], 'Pętla nie blokuje pobudek. Sprawia tylko, że są nieszkodliwe.'),
    8: Q('A', 'Sygnał może nigdy nie nadejść. Jak się zabezpieczyć?', ['Czekać z limitem i obsłużyć jego upływ', 'Zamienić while na if', 'Wywołać wait() dwa razy', 'Budzić wątek z niego samego'], 'Po limicie zwróć false albo rzuć wyjątek, a nie idź dalej, jakby warunek był spełniony.'),
    9: Q('B', 'Testy kodu z if przechodzą od miesiąca. Co to znaczy?', ['Że if jest tu poprawne', 'Niewiele, takie pobudki są rzadkie', 'Że komputer nie ma tego problemu', 'Że wątków jest za mało, by był błąd'], 'Błąd może czekać na produkcji. Wymuś go w teście przez notifyAll() bez zmiany pola.'),
    10: Q('B', 'Który zapis jest bezpieczny?', ['if (!ready) lock.wait();', 'while (!ready) lock.wait();', 'do { lock.wait(); } while (!ready);', 'if (!ready) { lock.wait(); lock.wait(); }'], 'do-while śpi, zanim sprawdzi. Gdy sygnał już był, wątek może nie wstać nigdy.'),
    11: Q('B', 'Wątek obudził się, ale element zabrał ktoś szybszy. Czy to fałszywa pobudka?', ['Tak, zawsze tak się ją nazywa', 'Nie, sygnał był prawdziwy', 'Tak, jeśli to ten sam wątek', 'Nie, bo element nadal jest w kolejce'], 'Powód jest inny, ale lekarstwo to samo: ponowne sprawdzenie w while.'),
    12: Q('C', 'Który z powodów pobudki zdarza się w zwykłym programie najczęściej?', ['Fałszywa pobudka z systemu', 'Awaria procesora', 'notifyAll() po czyjejś zmianie', 'Zmiana czasu na letni'], 'Dlatego while jest potrzebne na co dzień, a nie tylko na wypadek rzadkiej pobudki bez powodu.'),
    13: Q('B', 'Co wypisze:', ['true', 'false', 'nic, program zawisa', 'wyjątek'], 'Pobudka przyszła bez zmiany pola, a if nie sprawdza go ponownie.', M('static boolean ready;\nstatic final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    synchronized (LOCK) {\n        LOCK.notifyAll(); // ready bez zmian\n    }\n});\nsynchronized (LOCK) {\n    thread.start();\n    if (!ready) LOCK.wait();\n    System.out.println(ready);\n}')),
    14: Q('A', 'Jak w teście udać fałszywą pobudkę?', ['notifyAll() bez zmiany warunku', 'System.gc()', 'Thread.yield() w main', 'Uruchomić test w nocy'], 'Czekający nie odróżni tego od prawdziwej fałszywej pobudki.'),
    15: Q('C', 'Limit ma wynosić 1 s, a wątek jest budzony co 10 ms bez powodu. Co jest poprawne?', ['5 prób po 200 ms', 'wait(1000) po każdej pobudce', 'Czekanie do ustalonej chwili końca', 'Jedno wait(1000) bez pętli'], 'Próby skończą się za wcześnie, a pełny limit po każdej pobudce nie skończy się nigdy.'),
    16: Q('A', 'for (int i = 0; i < 5 && !ready; i++) lock.wait(200); i 5 szybkich pobudek. Co się stanie?', ['Rezygnacja długo przed upływem sekundy', 'Czekanie dokładnie 1 s', 'Czekanie bez końca', 'Wyjątek po piątej próbie'], 'Każda pobudka zużywa próbę, nawet jeśli minęła milisekunda.'),
    17: Q('C', 'wait(100) wróciło. Który opis jest pełny?', ['Minęło 100 ms', 'Ktoś zawołał notify()', 'Nie wiadomo czemu, sprawdź warunek', 'Warunek jest spełniony'], 'Metoda nie zwraca wartości. Powodów może być kilka.'),
    18: Q('A', 'Jak często zdarzają się prawdziwe fałszywe pobudki?', ['Rzadko i nie da się ich przewidzieć', 'Przy każdym wait()', 'Raz na dziesięć wywołań', 'Tylko przy uruchamianiu programu'], 'Zależą od systemu i JVM. Możesz nie zobaczyć żadnej przez lata.'),
    19: Q('D', 'Wątek może ruszyć, gdy a i b są prawdziwe. Jaka pętla?', ['while (a && b) wait();', 'while (!a && !b) wait();', 'while (a || b) wait();', 'while (!(a && b)) wait();'], '!a && !b przestaje czekać już przy jednym spełnionym.'),
    20: Q('C', 'Co jest zapisem równoważnym while (!(a && b)) wait()?', ['while (!a && !b) wait()', 'while (a || b) wait()', 'while (!a || !b) wait()', 'while (a != b) wait()'], 'Śpij, gdy brakuje choć jednego. Negacja „i” zamienia się w „lub”.'),
    21: Q('A', 'Po co przenieść wzorzec do metody awaitCondition(lock, warunek)?', ['Pętla jest napisana raz i dobrze', 'Metoda usuwa fałszywe pobudki', 'Lambda nie potrzebuje blokady', 'wait() działa szybciej w metodzie'], 'Nikt nie wpisze już przypadkiem if zamiast while.'),
    22: Q('D', 'Jaki test pilnuje, żeby ktoś nie zamienił while na if?', ['Sprawdzający czas startu programu', 'Liczący linie w metodzie', 'Uruchamiający metodę raz bez wątków', 'Budzący bez zmiany warunku i sprawdzający, że wątek śpi'], 'Z if wątek skończy się po pobudce i test to pokaże.'),
    23: Q('D', 'W warunku pętli wołasz condition.getAsBoolean(). Pod jaką blokadą?', ['Żadną', 'Dowolną', 'Blokadą lambdy', 'Tą samą, na której wołasz wait()'], 'Warunek czyta wspólne pola, więc musi być chroniony tak jak ich zmiana.'),
    24: Q('B', 'Co wypisze:', ['3', '2', '1', '0'], 'Pętla sprawdza warunek przed każdym zaśnięciem. Sen był po 1 i po 2, a przy 3 już nie.', M('static int value = 1;', 'int sleeps = 0;\nwhile (value < 3) {\n    sleeps++;   // tu byłoby wait()\n    value++;    // a to zrobiłby inny wątek\n}\nSystem.out.println(sleeps);')),
    25: Q('D', 'Czy Condition.await() z ReentrantLock też wymaga pętli?', ['Nie, to nowsza klasa', 'Nie, jeśli używasz signal()', 'Tylko z limitem czasu', 'Tak, z tego samego powodu'], 'Jej dokumentacja również dopuszcza pobudki bez powodu.'),
    26: Q('D', 'Która metoda ma pętlę już w środku?', ['Object.wait()', 'Condition.await()', 'LockSupport.park()', 'BlockingQueue.take()'], 'take() wraca dopiero z prawdziwym elementem. Pozostałe trzy tylko usypiają.'),
    27: Q('C', 'Czy latch.await() z CountDownLatch trzeba wołać w while?', ['Tak, zawsze', 'Tak, z licznikiem prób', 'Nie, wraca dopiero przy zerze', 'Nie, bo nie usypia wątku'], 'Klasa sama obsługuje pobudki. Bez limitu wróci tylko przy zerze albo z InterruptedException.'),
    28: Q('A', 'Czy Thread.sleep(100) może skończyć się fałszywą pobudką?', ['Nie, ten opis dotyczy wait() i podobnych', 'Tak, tak samo często', 'Tak, gdy ktoś woła notify()', 'Nie, bo sleep() nie usypia naprawdę'], 'sleep() kończy się po czasie lub po przerwaniu. Długość zależy jednak od dokładności zegara systemu.'),
    29: Q('A', 'Kto może obudzić wątek z LockSupport.park()?', ['unpark(wątek), przerwanie albo nic', 'Tylko notifyAll()', 'Tylko koniec innego wątku', 'Wyłącznie wątek main'], 'Skoro może wrócić bez powodu, park() też woła się w pętli ze sprawdzeniem.'),
    30: Q('D', 'Wątek z if ruszył za wcześnie i woła data.size(). Jaki wyjątek jest prawdopodobny?', ['IllegalMonitorStateException', 'InterruptedException', 'TimeoutException', 'NullPointerException'], 'Danych jeszcze nie ma, więc pole nadal wskazuje null.'),
    31: Q('B', 'Kolejka jest pusta, a kod z if woła po pobudce queue.poll(). Co dostanie?', ['Wyjątek', 'null', 'Pusty napis', 'Poprzedni element'], 'poll() oddaje null, a remove() rzuca wyjątek. null często wybucha dopiero dużo dalej.'),
    32: Q('C', 'Czemu taki błąd trudno znaleźć na produkcji?', ['JVM usuwa go z logów', 'Pojawia się tylko w nocy', 'Wyjątek pada daleko od miejsca z if', 'Występuje zawsze w innym pliku'], 'Zły stan wędruje dalej, a zdarza się rzadko i nie daje się powtórzyć.'),
    33: Q('C', 'Ile kosztuje zamiana if na while?', ['Drugą blokadę', 'Dodatkowy wątek', 'Jedno sprawdzenie więcej po pobudce', 'Dłuższy czas snu wątku'], 'To ułamek mikrosekundy, więc nie ma powodu oszczędzać.'),
    34: Q('A', 'Co wypisze:', ['[false, true]', '[true]', '[false]', '[true, true]'], 'Pierwsza pobudka nic nie zmieniła, dopiero druga ustawiła pole.', M('static boolean ready;\nstatic final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    for (boolean value : new boolean[]{false, true}) {\n        synchronized (LOCK) {\n            ready = value;\n            LOCK.notifyAll();\n        }\n        try {\n            Thread.sleep(200);\n        } catch (InterruptedException e) {\n        }\n    }\n});\nList<Boolean> seen = new ArrayList<>();\nsynchronized (LOCK) {\n    thread.start();\n    while (!ready) {\n        LOCK.wait();\n        seen.add(ready);\n    }\n}\nSystem.out.println(seen);')),
    35: Q('A', 'W kodzie wyżej wątek śpi 200 ms poza blokiem. Po co?', ['Żeby main zdążył sprawdzić pole między zmianami', 'Żeby oddać blokadę', 'Żeby obudzić main', 'Bo notifyAll() trwa 200 ms'], 'Bez tej przerwy obie zmiany mogłyby zajść, zanim main odzyska blokadę.'),
    36: Q('D', 'Dwa szybkie notifyAll() pod rząd, a wątek obudził się raz. Czemu?', ['Drugie rzuciło wyjątek', 'JVM je zgubiła przez błąd', 'notifyAll() działa raz na sekundę', 'Przy drugim już nie spał'], 'Był obudzony i czekał na blokadę. Sygnały się nie zliczają, dlatego liczy się stan pola.'),
    37: Q('D', 'Czy można policzyć zdarzenia, licząc pobudki?', ['Tak, jedna pobudka to jedno zdarzenie', 'Tak, przy notifyAll()', 'Nie, wait() działa tylko raz', 'Nie, pobudek może być więcej lub mniej'], 'Liczbę zdarzeń trzymaj w polu, które zwiększa budzący.'),
    38: Q('B', 'Recenzja: „while jest zbędne, bo mamy tylko jeden wątek czekający”. Co odpowiesz?', ['Racja, wystarczy if', 'Zostaw while, pobudka bez powodu nadal jest możliwa', 'Racja, ale dodaj sleep()', 'Zamień wait() na pustą pętlę'], 'Jutro ktoś doda drugi wątek, a while nic nie kosztuje.'),
    39: Q('C', 'Wątek ma ruszyć po sygnale albo po zatrzymaniu. Jaki warunek snu?', ['while (!ready || !stopped)', 'while (ready && stopped)', 'while (!ready && !stopped)', 'while (stopped)'], 'Śpij, dopóki nie zaszło żadne z dwóch. Po wyjściu sprawdź, które.'),
    40: Q('B', 'Po wyjściu z while (!ready && !stopped) od razu przetwarzasz dane. Co jest źle?', ['Trzeba wywołać notify()', 'Powodem mogło być zatrzymanie', 'Pętla jest niepotrzebna', 'ready trzeba ustawić na false'], 'Sprawdź najpierw stopped. Danych może nie być.'),
    41: Q('B', 'Dwa etapy mają razem zmieścić się w 5 s. Co przekazać drugiemu etapowi?', ['Znowu 5 s', 'Tę samą chwilę końca', 'Liczbę prób pierwszego', '2,5 s, zawsze po połowie'], 'Drugi etap policzy sobie, ile naprawdę zostało.'),
    42: Q('C', 'Co wypisze:', ['100', '0', '30', '70'], 'Limit to 100, a do chwili końca zostało 100 - 70.', M('static long left(long end, long now) {\n    return Math.max(0, end - now);\n}', 'long start = 1000;\nlong end = start + 100;\nSystem.out.println(left(end, 1070));')),
    43: Q('D', 'left wynosi 0. Czemu nie wolno wywołać wait(left)?', ['Rzuci wyjątek', 'Wróci natychmiast', 'Obudzi inne wątki', 'wait(0) czeka bez limitu'], 'Dlatego przed wait() jest if (left <= 0) return false.'),
    44: Q('B', 'Co się stanie przy wait(-5)?', ['Wątek zaśnie na 5 ms', 'IllegalArgumentException', 'Czekanie bez limitu', 'Nic, wywołanie zostanie pominięte'], 'Ujemny czas jest niedozwolony. Sprawdzenie left <= 0 chroni i przed tym.'),
    45: Q('B', 'Pętla z limitem zwróciła false. Co powinien zrobić wywołujący?', ['Zawołać jeszcze raz bez końca', 'Użyć wartości zastępczej albo zgłosić błąd', 'Założyć, że dane są gotowe', 'Uruchomić drugi program'], 'false znaczy „nie doczekałem się”. To normalny wynik, który trzeba obsłużyć.'),
    46: Q('B', 'Sprawdzasz limit przed warunkiem i oba są spełnione naraz. Co jest rozsądne?', ['Zwrócić false', 'Najpierw sprawdzić warunek', 'Rzucić wyjątek', 'Czekać jeszcze jeden limit'], 'Skoro dane są, szkoda je odrzucać. Pętla while sprawdza warunek jako pierwszy.'),
    47: Q('A', 'Zewnętrzny kod woła notifyAll() na Twoim obiekcie. Kiedy to możliwe?', ['Gdy blokadą jest this i ktoś ma ten obiekt', 'Gdy lock jest private final', 'Nigdy, notifyAll() jest prywatne', 'Gdy obiekt jest typu String i jest nowy'], 'Prywatna blokada usuwa takie pobudki, ale while nadal zostaje.'),
    48: Q('C', 'Wątek czeka na kilku progach jednego licznika. Kto po zmianie licznika powinien się obudzić?', ['Losowy jeden', 'Tylko najdłużej czekający', 'Wszyscy, każdy sprawdzi swój próg', 'Nikt, wszyscy sami zauważą zmianę'], 'Budzący nie zna cudzych progów. Zbędne pobudki kończą się powrotem do snu.'),
    49: Q('A', 'Zbędnych pobudek jest bardzo dużo i program zwalnia. Co pomoże?', ['Osobne Condition dla różnych warunków', 'Zamiana while na if', 'Więcej wątków', 'Większy priorytet czekających'], 'signal() trafi wtedy tylko do poczekalni, której dotyczy zmiana.'),
    50: Q('A', 'Co wypisze:', ['WAITING', 'TERMINATED', 'RUNNABLE', 'BLOCKED'], 'Po pobudce bez zmiany pętla uśpiła wątek ponownie.', M('static boolean ready;\nstatic final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    synchronized (LOCK) {\n        try {\n            while (!ready) LOCK.wait();\n        } catch (InterruptedException e) {\n        }\n    }\n});\nthread.start();\nThread.sleep(200);\nsynchronized (LOCK) {\n    LOCK.notifyAll();\n}\nThread.sleep(200);\nSystem.out.println(thread.getState());\nthread.interrupt();')),
    51: Q('B', 'A co wypisałby ten program z if zamiast while?', ['WAITING', 'TERMINATED', 'NEW', 'TIMED_WAITING'], 'Wątek po pobudce wyszedłby z bloku i się skończył.'),
    52: Q('B', 'Test: budzę bez zmiany warunku i sprawdzam isAlive(). Czemu przed sprawdzeniem jest krótki sleep()?', ['Żeby pobudka zadziałała dwa razy', 'Żeby błędny wątek zdążył się skończyć', 'Żeby oddać blokadę LOCK', 'Bo isAlive() działa po 50 ms'], 'Bez przerwy test mógłby przepuścić zły kod, bo wątek jeszcze nie zdążył ruszyć.'),
    53: Q('D', 'Czekasz na obiekt: while (winner == null) wait(). Co dałoby if przy fałszywej pobudce?', ['Wątek spałby dłużej', 'winner byłby równy 0 zawsze', 'Kompilator zgłosiłby błąd', 'Zwrócenie null albo NullPointerException'], 'Zamiana null z Integer na int kończy się wyjątkiem.'),
    54: Q('B', 'Kto powinien ustawić warunek z powrotem na false, gdy sygnał ma działać wielokrotnie?', ['Budzący, zaraz po wywołaniu notifyAll()', 'Wątek, który sygnał wykorzystał', 'Nikt, zmieni się sam', 'Dowolny wątek co sekundę'], 'Gdyby zrobił to budzący od razu, czekający po odzyskaniu blokady zobaczyłby false i zasnął.'),
    55: Q('D', 'Budzący robi: ready = true; notifyAll(); ready = false; w jednym bloku. Co zobaczą czekający?', ['ready równe true', 'Raz true, raz false', 'Wyjątek', 'ready równe false i zasną znowu'], 'Blokadę dostaną dopiero po końcu bloku, a wtedy pole jest już wyzerowane.'),
    56: Q('B', 'Jak zrobić sygnał „ruszcie wszyscy, którzy teraz czekacie”, używany wiele razy?', ['ready = true na stałe', 'Numer rundy zwiększany przy każdym sygnale', 'Dwa notifyAll() pod rząd', 'notify() dla każdego wątku osobno'], 'Czekający pamięta numer i śpi, dopóki się nie zmieni. Numer nie wraca do starej wartości.'),
    57: Q('C', 'Co wypisze:', ['czekam', 'nic', 'dalej', 'czekam i dalej'], 'Numer rundy już się zmienił, więc pętla nie wykona się ani razu.', M('static int round = 1;', 'int mine = round;\nround++; // sygnał\nwhile (round == mine) {\n    System.out.println("czekam");\n    round++;\n}\nSystem.out.println("dalej");')),
    58: Q('C', 'Pobudka przez interrupt(). Czy pętla while uśpi wątek ponownie?', ['Tak, jak przy fałszywej', 'Tak, jeśli warunek jest false', 'Nie, leci InterruptedException', 'Nie, interrupt() ustawia warunek na true'], 'Przerwanie to prośba o koniec. Wyjątek wychodzi z pętli.'),
    59: Q('D', 'W pętli jest try { wait(); } catch (InterruptedException e) { }. Czym grozi przerwanie?', ['Pętla się zakończy', 'Warunek zmieni się na true', 'Program się zamknie', 'Wątek zaśnie znowu i zignoruje prośbę'], 'Tak przerwanie zamienia się w kolejną „fałszywą pobudkę”. try powinno być poza pętlą.'),
    60: Q('A', 'Metoda nie może rzucać InterruptedException. Co zrobić w catch?', ['interrupt() na bieżącym wątku i wyjść z metody', 'Pusty catch i dalsze czekanie', 'Wywołać notifyAll()', 'Ustawić ready = true'], 'Flaga przerwania zostaje dla kodu wyżej, a wątek nie czeka dalej.'),
    61: Q('C', 'Po co wypisywać „brakuje: dokument” przy każdej pobudce, gdy warunek jest złożony?', ['Żeby wątek nie zasnął', 'Bo metoda wait() wymaga komunikatu', 'Żeby wiedzieć, na co wątek czeka', 'Żeby pobudki były rzadsze'], 'Przy zawieszonym programie od razu widać, który warunek się nie spełnił.'),
    62: Q('D', 'Gdzie najlepiej umieścić złożony warunek startu?', ['W kilku if po wait()', 'W komentarzu', 'W osobnym wątku', 'W metodzie canStart() wołanej w while'], 'Jedno miejsce i czytelna nazwa zmniejszają ryzyko złej negacji.'),
    63: Q('A', 'canStart() sprawdza też plik na dysku, a plik tworzy inny program. Co jest problemem?', ['Nikt nie zawoła notifyAll() po jego utworzeniu', 'Plik nie może być warunkiem', 'canStart() musi być static', 'Metoda nie może zwracać boolean'], 'Tu potrzebne jest sprawdzanie co pewien czas, np. wait(1000) w pętli.'),
    64: Q('D', 'Warunek zależy od zegara: „po 12:00”. Czy samo wait() wystarczy?', ['Tak, zegar budzi wątki', 'Tak, w pętli while', 'Nie, warunek nie może używać czasu', 'Nie, trzeba czekać z limitem'], 'Upływ czasu nie woła notifyAll(). Prościej użyć ScheduledExecutorService.'),
    65: Q('D', 'Co jest prawdą o pętli z wait(50), w której nic nie woła notify()?', ['Nigdy się nie obudzi', 'Zużywa cały procesor', 'Poleci wyjątek po 50 ms', 'Sprawdza warunek co około 50 ms'], 'To zwykłe odpytywanie. Działa, ale reaguje z opóźnieniem i budzi się na próżno.'),
    66: Q('D', 'Program z buforem działa dobrze tylko dzięki wait(100) zamiast wait(). Co to może znaczyć?', ['100 ms to idealny czas', 'Bufor jest za mały', 'wait() bez limitu jest zepsute', 'Gdzieś brakuje notifyAll()'], 'Limit maskuje zgubiony sygnał. Znajdź zmianę warunku bez pobudki.'),
    67: Q('B', 'Co wypisze:', ['5', '4', '1', '0'], 'Lista ma cztery elementy, każdy dodany raz, mimo dodatkowych pobudek.', M('', 'var queue = new java.util.concurrent.ArrayBlockingQueue<Integer>(2);\nThread producer = new Thread(() -> {\n    try {\n        for (int i = 0; i < 4; i++) queue.put(i);\n    } catch (InterruptedException e) {\n    }\n});\nproducer.start();\nList<Integer> taken = new ArrayList<>();\nfor (int i = 0; i < 4; i++) {\n    java.util.concurrent.locks.LockSupport.unpark(producer); // zbędna pobudka\n    taken.add(queue.take());\n}\nSystem.out.println(taken.size());')),
    68: Q('D', 'Dwa wątki czekają na element. Przyszedł jeden i notifyAll(). Co robi drugi w wersji z while?', ['Bierze ten sam element', 'Kończy się wyjątkiem', 'Dostaje null', 'Sprawdza kolejkę i śpi dalej'], 'To zwykła, codzienna sytuacja, a nie awaria.'),
    69: Q('B', 'Na ile różnych sposobów wątek może wyjść z wait(1000)?', ['Na jeden', 'Sygnał, upływ czasu, przerwanie, bez powodu', 'Tylko sygnał i upływ czasu', 'Sygnał i koniec programu'], 'Przerwanie poznasz po wyjątku. Pozostałych trzech nie da się rozróżnić.'),
    70: Q('C', 'Która metoda z Condition mówi, czy minął czas?', ['signal()', 'await() bez argumentów', 'await(czas, jednostka)', 'newCondition()'], 'Zwraca false po upływie czasu. Warunek i tak trzeba sprawdzić w pętli.'),
    71: Q('D', 'awaitNanos(left) zwraca liczbę. Co ona oznacza?', ['Liczbę pobudek', 'Numer wątku', 'Czas, który już minął', 'Przybliżony czas, który został'], 'Można go od razu podać do następnego await. Wynik 0 lub mniej to koniec limitu.'),
    72: Q('A', 'Kod: lock.wait(500); if (!ready) throw new TimeoutException(). Co jest złe?', ['Wczesna pobudka udaje upływ czasu', 'TimeoutException nie istnieje', 'Wyjątku nie wolno rzucać w bloku', 'Limit nie może być krótszy niż sekunda'], 'Wątek mógł się obudzić po 3 ms. Najpierw sprawdź, ile czasu naprawdę zostało.'),
    73: Q('D', 'Co jest najlepszym opisem pobudki?', ['Dowód, że warunek jest spełniony', 'Błąd programu', 'Prośba o zakończenie', 'Zachęta, żeby sprawdzić warunek'], 'Kto tak myśli o pobudkach, sam z siebie pisze while.'),
    74: Q('A', 'Wątek po pobudce ma odczytać kilka pól ustawionych przez budzącego. Czy są widoczne?', ['Tak, oba bloki mają tę samą blokadę', 'Nie, trzeba volatile', 'Tylko pierwsze pole', 'Tylko gdy pobudka była prawdziwa i jedyna'], 'Oddanie i zajęcie tej samej blokady przekazuje wszystkie zmiany.'),
    75: Q('C', 'Fałszywa pobudka a wątki wirtualne: co się zmienia?', ['Nie występują', 'Występują zawsze', 'Nic, pętla nadal obowiązuje', 'wait() trzeba zamienić na sleep()'], 'Opis Object.wait() jest wspólny dla obu rodzajów wątków.'),
    76: Q('B', 'Przegląd kodu: szukasz wszystkich wait(). Na co patrzysz najpierw?', ['Czy nazwa blokady jest krótka', 'Czy wywołanie jest wewnątrz while', 'Czy metoda jest public', 'Czy limit jest liczbą parzystą'], 'To szybki przegląd, a znajduje jedne z najtrudniejszych do odtworzenia błędów.'),
    77: Q('C', 'Co wypisze:', ['true', 'false', 'wyjątek', 'nic, program zawisa'], 'wait(-1) nie dopuszcza ujemnego czasu i rzuca wyjątek, zanim wątek zaśnie.', M('', 'Object lock = new Object();\nsynchronized (lock) {\n    try {\n        lock.wait(-1);\n        System.out.println(true);\n    } catch (IllegalArgumentException e) {\n        System.out.println("wyjątek");\n    }\n}')),
    78: Q('C', 'Kiedy do-while z wait() w środku jest błędem?', ['Nigdy', 'Gdy warunek jest typu boolean', 'Gdy sygnał przyszedł przed pętlą', 'Gdy jest w nim limit czasu i return'], 'Pierwsze wait() uśpi wątek bez sprawdzenia, choć dane już są.'),
    79: Q('A', 'Start wyścigu: 4 wątki czekają na ready. Fałszywa pobudka przy if. Skutek?', ['Falstart: wątki ruszą przed sygnałem', 'Wątki nie ruszą nigdy', 'Ruszą w odwrotnej kolejności', 'Sygnał startu przyjdzie dwa razy'], 'Z while licznik przed startem ma zawsze wartość 0.'),
    80: Q('D', 'Wątki po starcie liczą w tym samym bloku, w którym czekały. Co jest nie tak?', ['Pętla while przestanie sprawdzać warunek', 'Zapomną sygnału', 'Nastąpi zakleszczenie', 'Pracują po kolei zamiast równolegle'], 'Blok z czekaniem skończ zaraz po pętli, a pracę zrób poza nim.'),
    81: Q('C', 'Szum co 1 ms budzi czekające wątki bez powodu. Czy wynik programu z while się zmieni?', ['Tak, zginą elementy', 'Tak, część elementów się powtórzy', 'Nie, będzie tylko wolniejszy', 'Nie, bo pętla zatrzyma szum'], 'Poprawność zostaje. Zbędne pobudki kosztują tylko czas procesora.'),
    82: Q('C', 'Jak wygląda while dla puli połączeń, gdy brak wolnych?', ['while (free.size() > 0) wait();', 'if (free.isEmpty()) wait();', 'while (free.isEmpty()) wait();', 'while (true) wait();'], 'Śpij, dopóki nie ma czego wziąć. Pierwszy zapis czeka dokładnie odwrotnie.'),
    83: Q('B', 'Zapis while (true) { wait(); if (ready) break; }. Czego mu brakuje?', ['Niczego', 'Sprawdzenia przed pierwszym wait()', 'Drugiego break', 'Wywołania notify()'], 'Gdy ready już jest true, wątek i tak zaśnie i może nie wstać.'),
    84: Q('A', 'Co wypisze:', ['20', '10', '30', '0'], 'Pętla przepuszcza dopiero przy wartości co najmniej 20.', M('static int value;\nstatic final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    for (int i = 0; i < 2; i++) {\n        synchronized (LOCK) {\n            value += 10;\n            LOCK.notifyAll();\n        }\n    }\n});\nsynchronized (LOCK) {\n    thread.start();\n    while (value < 20) LOCK.wait();\n    System.out.println(value);\n}')),
    85: Q('D', 'Prawda czy fałsz: „nowe klasy z java.util.concurrent usunęły fałszywe pobudki z Condition”?', ['Prawda, od Javy 5', 'Prawda, od Javy 21', 'Prawda, ale tylko przy signal()', 'Fałsz, dokumentacja nadal o nich mówi'], 'Pętlę ukrywają dopiero klasy wyższego poziomu, np. BlockingQueue.'),
    86: Q('D', 'Czego potrzebuje czekający, żeby ocenić, czy pobudka była potrzebna?', ['Nazwy budzącego wątku', 'Wyniku wait()', 'Godziny pobudki', 'Aktualnej wartości warunku'], 'Nieważne, kto i dlaczego budził. Ważne, czy można już pracować.'),
    87: Q('B', 'Licznik pobudek pokazał 1000 zbędnych na jedną potrzebną. Od czego zacząć?', ['Od usunięcia while', 'Od sprawdzenia, kto woła notifyAll() bez zmiany', 'Od dodania limitu do wait()', 'Od zmiany nazw wątków'], 'Często notifyAll() stoi w pętli albo w metodzie, która nic nie zmienia.'),
    88: Q('D', 'Budzisz tylko wtedy, gdy kolejka przeszła z pustej na niepustą. Czemu to ryzykowne przy notify()?', ['Kolejka się wyczyści', 'Pobudek będzie za dużo', 'notify() wymaga pełnej kolejki', 'Dwa szybkie put() obudzą jednego z dwóch czekających'], 'Drugi element zostanie w kolejce, choć ktoś na niego czeka. Takie skróty zostaw bibliotekom.'),
    89: Q('A', 'Czym różni się Future.get() od własnego czekania na pole result?', ['Nie wymaga od Ciebie pętli ani blokady', 'Nie usypia wątku', 'Działa tylko w wątku main', 'Zwraca null, gdy wyniku brak'], 'get() wraca z wynikiem, wyjątkiem z zadania albo po przerwaniu.'),
    90: Q('B', 'Co powinien zawierać dobry test klasy z czekaniem?', ['Tylko sygnał we właściwej chwili', 'Sygnał wcześniej, później, wcale i pobudkę bez zmiany', 'Same fałszywe pobudki', 'Wyłącznie pomiar czasu'], 'Każdy z tych przypadków wykrywa inny błąd.'),
    91: Q('B', 'Test sygnału „wcześniej” zawisa. Jaki błąd ma klasa?', ['Brak limitu pamięci', 'Śpi bez sprawdzenia warunku na początku', 'Budzi zbyt wiele wątków', 'Używa while zamiast if'], 'Sygnał już był, a pole o tym mówi. Trzeba je odczytać przed pierwszym snem.'),
    92: Q('C', 'Co wypisze:', ['limit', 'nic, program zawisa', 'gotowe', 'wyjątek'], 'countDown() było przed await(), a stan 0 jest zapamiętany.', M('', 'var latch = new java.util.concurrent.CountDownLatch(1);\nlatch.countDown();\nboolean done = latch.await(1, java.util.concurrent.TimeUnit.SECONDS);\nSystem.out.println(done ? "gotowe" : "limit");')),
    93: Q('C', 'Czekasz na sumę kilku wpłat: while (sum < 100) wait(). Każda wpłata budzi. Ile pobudek przy wpłatach 30, 30, 50?', ['Zawsze jedna', 'Dokładnie sto', 'Zwykle trzy, ale może być inaczej', 'Dokładnie dwie'], 'Dwie szybkie wpłaty mogą dać jedną pobudkę. Kod nie może zależeć od ich liczby.'),
    94: Q('C', 'W pętli z wait() ktoś dodał długie obliczenie przed sprawdzeniem warunku. Skutek?', ['Pobudki znikną', 'Warunek zawsze będzie false', 'Blokada jest zajęta przez cały ten czas', 'Pętla skończy się wcześniej'], 'Nawet zbędna pobudka uruchamia wtedy kosztowną pracę i zatrzymuje innych.'),
    95: Q('C', 'Co jest dobrym komentarzem przy pętli z wait()?', ['// pętla while', '// tu śpimy', '// czekamy na wolne miejsce, budzi take()', '// nie ruszać'], 'Mówi, na co wątek czeka i kto go obudzi. Resztę widać z kodu.'),
    96: Q('C', 'Zamieniasz własne wait() na BlockingQueue. Co znika z kodu?', ['Potrzeba obsługi przerwania', 'Czekanie wątków', 'Pętle while, bloki i notifyAll()', 'Limit rozmiaru bufora'], 'InterruptedException zostaje, bo wątek nadal może czekać.'),
    97: Q('D', 'Dlaczego specyfikacja w ogóle pozwala na fałszywe pobudki?', ['Żeby utrudnić pisanie programów', 'Bo wait() nie zna swojej blokady', 'Żeby wątki nie spały za długo', 'Bo ich wykluczenie kosztowałoby na części systemów'], 'Skoro i tak trzeba sprawdzać warunek, prostsza i szybsza wersja wystarcza.'),
    98: Q('B', 'Który kod poprawnie czeka z limitem?', ['if (!ready) wait(1000);', 'pętla while z czasem liczonym do chwili końca', 'while (!ready) wait(1000); bez innego wyjścia', 'wait(1000); return true;'], 'Trzeci zapis nigdy nie zrezygnuje: po każdej sekundzie zaśnie na nowo.'),
    99: Q('C', 'Kolega mówi: „dodałem while i program zawisa, a z if działał”. Co jest prawdopodobne?', ['while jest wolniejsze', 'if naprawia zgubione sygnały', 'Nikt nie ustawia warunku na true', 'Pętla while nie oddaje blokady innym'], 'if ukrywał błąd: kod ruszał przy niespełnionym warunku. Teraz widać brakującą zmianę pola.'),
    100: Q('A', 'Które zdanie warto zapamiętać z tej lekcji?', ['Obudziłeś się? Sprawdź warunek jeszcze raz', 'Jedna pobudka to jedno zdarzenie', 'if wystarczy, gdy wątków jest naprawdę mało', 'Fałszywe pobudki usuwa limit czasu'], 'Tę zasadę spełnia zwykła pętla while wokół wait().'),
  },
  grafiki: [
    { plik: 'q-limit', pytania: [15, 16, 43, 72, 98], svg: ['warstwy', { title: 'Limit 1 s przy pobudkach co 10 ms',
      alt: '5 prób po 200 ms rezygnuje po około 50 ms, pełny limit od nowa nigdy, chwila końca po 1 s.',
      rows: [{ name: '5 prób po 200 ms', desc: 'każda pobudka zużywa próbę', tag: 'po 50 ms', tone: 'no' }, { name: 'wait(1000) od nowa', desc: 'każda pobudka zaczyna limit od zera', tag: 'nigdy', tone: 'no' }, { name: 'do chwili końca', desc: 'wait() z tym, co zostało', tag: 'po 1 s', tone: 'ok' }], note: 'Zapamiętaj chwilę końca raz, przed pętlą.' }] },
    { plik: 'q-petla', pytania: [26, 27, 25, 89, 96], svg: ['warstwy', { title: 'Kto sam pilnuje warunku?',
      alt: 'wait, Condition.await i park wymagają pętli. take, latch, join i get mają ją w środku.',
      rows: [{ name: 'Object.wait()', desc: 'może wrócić bez powodu', tag: 'dodaj while', tone: 'host' }, { name: 'Condition.await()', desc: 'może wrócić bez powodu', tag: 'dodaj while', tone: 'host' }, { name: 'LockSupport.park()', desc: 'może wrócić bez powodu', tag: 'dodaj while', tone: 'host' }, { name: 'take(), get()', desc: 'BlockingQueue, Future', tag: 'gotowe', tone: 'ok' }, { name: 'await(), join()', desc: 'CountDownLatch, Thread', tag: 'gotowe', tone: 'ok' }], note: 'Klasy wyższego poziomu mają tę pętlę w środku.' }] },
    { plik: 'q-warunek', pytania: [19, 20, 39], svg: ['warstwy', { title: 'Kiedy spać? Odwróć warunek startu',
      alt: 'Potrzebne a i b: śpij gdy brakuje choć jednego. Wystarczy a lub b: śpij gdy nie ma żadnego.',
      rows: [{ name: 'start: a && b', desc: 'śpij, gdy brakuje choć jednego', tag: '!a || !b', tone: 'net' }, { name: 'start: a || b', desc: 'śpij, gdy nie ma żadnego', tag: '!a && !b', tone: 'vio' }], note: 'Bezpieczniej napisać while (!canStart()) i nie odwracać ręcznie.' }] },
    { plik: 'q-dwie', pytania: [36, 37, 93], svg: ['przeplyw', { title: 'Dwa sygnały, jedna pobudka',
      alt: 'Wątek śpi, pierwszy notifyAll go budzi, drugi przychodzi gdy czeka na blokadę, potem rusza raz.',
      steps: [{ code: 'wait()', lines: ['wątek śpi'], tone: 'vio' }, { code: 'notifyAll()', lines: ['count = 1,', 'obudzony'], tone: 'net' }, { code: 'notifyAll()', lines: ['count = 2,', 'już nie śpi'], tone: 'host' }, { code: 'wraca raz', lines: ['widzi', 'count = 2'], tone: 'ok' }],
      note: 'Pobudek nie licz. Zdarzenia licz w polu.' }] },
    { plik: 'q-reset', pytania: [54, 55, 56], svg: ['przeplyw', { title: 'Zbyt szybkie zerowanie sygnału',
      alt: 'ready true, notifyAll, ready false w jednym bloku, czekający dostaje blokadę i widzi false.',
      steps: [{ code: 'ready = true', lines: ['w bloku'], tone: 'net' }, { code: 'notifyAll()', lines: ['blokada', 'nadal zajęta'], tone: 'net' }, { code: 'ready = false', lines: ['ten sam blok'], tone: 'host' }, { code: 'czekający', lines: ['widzi false,', 'śpi dalej'], tone: 'no' }],
      note: 'Zerować powinien ten, kto sygnał wykorzystał.' }] },
  ],
};
