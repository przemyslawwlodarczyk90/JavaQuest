// 05/15 wait(), notify(), notifyAll()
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
const B = ['util.ArrayDeque', 'util.Queue'];
const BUF = `static class BoundedBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;

    BoundedBuffer(int capacity) {
        this.capacity = capacity;
    }

    synchronized void put(int value) throws InterruptedException {
        while (queue.size() == capacity) wait(); // pełny
        queue.add(value);
        notifyAll();
    }

    synchronized int take() throws InterruptedException {
        while (queue.isEmpty()) wait(); // pusty
        int value = queue.remove();
        notifyAll();
        return value;
    }

    synchronized int size() {
        return queue.size();
    }
}

`;
const GATE = `static class Gate {
    private boolean open;

    synchronized void await() throws InterruptedException {
        while (!open) wait();
    }

    synchronized void open() {
        open = true;
        notifyAll();
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Kucharz nie może wydać dania, którego jeszcze nie ma. Wątki też czasem muszą na siebie poczekać. Zobaczysz, jak zrobić to bez ciągłego sprawdzania: zasnąć i zostać obudzonym.' },
    { naglowek: 'Czym są wait(), notify() i notifyAll()', nowyNaglowek: 'Trzy metody', tekst: 'Ma je każdy obiekt, bo należą do klasy `Object`:\n\n- `wait()`: oddaj blokadę i śpij, aż ktoś cię obudzi.\n- `notify()`: obudź jeden z czekających wątków. Nie wiesz który.\n- `notifyAll()`: obudź wszystkich.\n\nBudzisz i czekasz zawsze na tym samym obiekcie, którego blokadę trzymasz.' },
    { naglowek: 'wait/notify jako poczekalnia u lekarza', nowyNaglowek: 'Poczekalnia u lekarza', tekst: 'Pacjent wychodzi z gabinetu do poczekalni, żeby inni mogli wejść. To `wait()`. Pielęgniarka woła jedną osobę albo wszystkich. Zawołany nie wchodzi od razu: czeka, aż gabinet będzie wolny, i sprawdza, czy jego wyniki już są.' },
    { naglowek: 'Wymóg: tylko wewnątrz synchronized', nowyNaglowek: 'Tylko w synchronized', tekst: 'Czekający sprawdza warunek, a budzący go zmienia. To wspólne dane, więc obaj muszą mieć tę samą blokadę:', kod: `// czekający                    // budzący
synchronized (lock) {           synchronized (lock) {
    while (!ready) {                ready = true;
        lock.wait();                lock.notifyAll();
    }                           }
    use(data);
}`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga czekającego wątku',
      alt: 'Wątek ma blokadę, woła wait i śpi bez blokady, po notify staje w kolejce do blokady, wraca i sprawdza warunek.',
      steps: [{ code: 'while (!ready)', lines: ['ma blokadę,', 'sprawdza'], tone: 'net' }, { code: 'wait()', lines: ['śpi,', 'blokada wolna'], tone: 'vio' }, { code: 'obudzony', lines: ['czeka', 'na blokadę'], tone: 'host' }, { code: 'while (!ready)', lines: ['ma blokadę,', 'sprawdza znów'], tone: 'ok' }],
      note: 'notifyAll() nie oddaje blokady. Oddaje ją dopiero koniec bloku.' }] } },
    { naglowek: 'Demo błędu: IllegalMonitorStateException', nowyNaglowek: 'Bez blokady', tekst: 'Kompilator tego nie wykryje, błąd zobaczysz dopiero po uruchomieniu. Tak samo skończy się czekanie na innym obiekcie niż ten w nawiasie `synchronized`.', kod: `Object lock = new Object();
lock.wait(); // IllegalMonitorStateException` },
    { naglowek: 'Klasyczny przykład: bufor producent-konsument', nowyNaglowek: 'Praktyka: bufor z limitem', tekst: 'Jeden wątek wkłada zadania, a drugi je zabiera. Wkładający czeka przy pełnym buforze, zabierający przy pustym:', kod: `synchronized void put(int value) throws InterruptedException {
    while (queue.size() == capacity) wait();
    queue.add(value);
    notifyAll(); // jest co zabrać
}

synchronized int take() throws InterruptedException {
    while (queue.isEmpty()) wait();
    int value = queue.remove();
    notifyAll(); // jest wolne miejsce
    return value;
}`, grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Bufor na 2 elementy',
      alt: 'Pusty: put działa, take czeka. Jeden element: oba działają. Pełny: put czeka, take działa.',
      rows: [{ name: 'pusty: 0', desc: 'put() działa, take() czeka', tag: 'take śpi', tone: 'host' }, { name: 'jeden: 1', desc: 'put() i take() działają', tag: 'nikt nie śpi', tone: 'ok' }, { name: 'pełny: 2', desc: 'put() czeka, take() działa', tag: 'put śpi', tone: 'vio' }], note: 'Każda zmiana liczby elementów może kogoś odblokować, więc budzimy.' }] } },
    { naglowek: 'Jak poprawnie zaimplementować oczekiwanie na warunek', nowyNaglowek: 'Przepis', tekst: '1. Zapisz warunek w polu, np. `ready` albo rozmiar kolejki.\n2. Czekaj w pętli: `while (!warunek) wait();`.\n3. Kto zmienia warunek, robi to pod tą samą blokadą.\n4. Zaraz po zmianie woła `notifyAll()`.\n5. `InterruptedException` przekaż dalej przez `throws`.' },
    { naglowek: 'Dlaczego pętla while, nie if', nowyNaglowek: 'while, nie if', tekst: 'Między obudzeniem a odzyskaniem blokady ktoś inny mógł zabrać element. Wątek może też czasem obudzić się bez powodu. Dlatego po powrocie z `wait()` sprawdź warunek jeszcze raz.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wnętrze starszych kolejek i pul połączeń.\n- Wznawianie wątku po pauzie.\n- Rozmowy o pracę: bufor producenta i konsumenta to klasyk.\n- Zrzuty wątków: stan `WAITING (on object monitor)`.' },
    { naglowek: 'Pułapka: notify() zamiast notifyAll() przy różnych warunkach', nowyNaglowek: 'Pułapki', tekst: '- `notify()` nie pamięta sygnału. Kto zacznie czekać później, nie dowie się o nim. Dlatego potrzebne jest pole z warunkiem.\n- `wait()` oddaje tylko blokadę swojego obiektu. Inne nadal trzymasz.\n- `Thread.sleep()` w środku bloku nie oddaje niczego.\n- `wait(0)` czeka bez limitu.' },
    { naglowek: 'notify() przy różnych warunkach oczekiwania', nowyNaglowek: 'Źle: notify() dla różnych warunków', tekst: 'Czekają wkładający i zabierający. Sygnał może trafić do niewłaściwego, który sprawdzi warunek i znów zaśnie. Właściwy śpi dalej i program staje:', kod: `synchronized void put(int value) throws InterruptedException {
    while (queue.size() == capacity) wait();
    queue.add(value);
    notify(); // może obudzić innego wkładającego
}` },
    { naglowek: 'Naprawa: notifyAll() jako domyślny, bezpieczny wybór', nowyNaglowek: 'Dobrze: notifyAll()', tekst: 'Każdy obudzony sam sprawdza swój warunek:', kod: `synchronized void put(int value) throws InterruptedException {
    while (queue.size() == capacity) wait();
    queue.add(value);
    notifyAll();
}` },
    { naglowek: 'Kiedy używać wait/notify, a kiedy czegoś nowszego', nowyNaglowek: 'Co wybrać w nowym kodzie?', tekst: '- Przekazywanie zadań: `BlockingQueue`.\n- Czekanie na koniec kilku prac: `CountDownLatch`.\n- Spotkanie wątków: `CyclicBarrier`.\n- Wynik z innego wątku: `Future`.\n\n`wait()` poznajesz po to, żeby rozumieć te klasy i starszy kod.' },
    { naglowek: 'Podsumowanie', tekst: 'Czekaj w pętli `while`, trzymając blokadę. `wait()` oddaje ją na czas snu. Zmień warunek pod tą samą blokadą i wołaj `notifyAll()`. W nowym kodzie zwykle wystarczy gotowa klasa, np. `BlockingQueue`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Sprawdź cztery wywołania: wait(), notify() i notifyAll() bez synchronized oraz notify() wewnątrz synchronized na innym obiekcie. Które rzucą wyjątek?', hint: 'Napisz metodę test(nazwa, zadanie), która łapie IllegalMonitorStateException.', solution: START.split('\n\n')[0] + `

static void test(String name, Task task) throws InterruptedException {
    try {
        task.run();
        System.out.println(name + ": działa");
    } catch (IllegalMonitorStateException e) {
        System.out.println(name + ": " + e.getClass().getSimpleName());
    }
}

` + main(`Object lock = new Object(), other = new Object();
test("wait", () -> lock.wait());           // wyjątek
test("notify", () -> lock.notify());       // wyjątek
test("notifyAll", () -> lock.notifyAll()); // wyjątek
test("inny obiekt", () -> {
    synchronized (other) {
        lock.notify(); // mamy blokadę other, a nie lock: wyjątek
    }
});
test("poprawnie", () -> {
    synchronized (lock) {
        lock.notify(); // nikt nie czeka, więc nic się nie dzieje
    }
});`) },
    2: { prompt: 'Wątek B czeka na pole ready, a wątek A ustawia je po 100 ms i budzi. Sprawdź też odwrotną kolejność: sygnał przychodzi, zanim B zacznie czekać.', hint: 'Dzięki polu ready i pętli while druga kolejność też działa, bo B w ogóle nie zaśnie.', solution: START + `static final Object LOCK = new Object();
static boolean ready;

static void await() throws InterruptedException {
    synchronized (LOCK) {
        while (!ready) LOCK.wait();
        System.out.println("otrzymano sygnał");
    }
}

static void signal() {
    synchronized (LOCK) {
        ready = true;
        LOCK.notifyAll();
    }
}

` + main(`Thread b = start(() -> await());
Thread.sleep(100);
System.out.println(b.getState()); // WAITING
signal();
b.join();

ready = false; // żaden inny wątek już nie działa
signal();      // najpierw sygnał
Thread late = start(() -> await());
late.join(2000);
System.out.println("spóźniony skończył: " + !late.isAlive()); // true`) },
    3: { prompt: 'Zrób bufor na 1 element, który zapisuje do listy każde put i take. Przekaż 3 liczby i pokaż, że operacje idą na zmianę.', hint: 'Wpis do listy dodawaj w metodach synchronized, zaraz po zmianie bufora.', solution: imp('util.ArrayList', 'util.List') + START + `static class OneSlot {
    private Integer value; // null oznacza pusty
    private final List<String> log = new ArrayList<>();

    synchronized void put(int newValue) throws InterruptedException {
        while (value != null) wait();
        value = newValue;
        log.add("put " + newValue);
        notifyAll();
    }

    synchronized int take() throws InterruptedException {
        while (value == null) wait();
        int result = value;
        value = null;
        log.add("take " + result);
        notifyAll();
        return result;
    }

    synchronized List<String> log() {
        return List.copyOf(log);
    }
}

` + main(`OneSlot slot = new OneSlot();
Thread producer = start(() -> {
    for (int i = 1; i <= 3; i++) slot.put(i);
});
Thread consumer = start(() -> {
    for (int i = 1; i <= 3; i++) slot.take();
});
producer.join();
consumer.join();
System.out.println(slot.log()); // [put 1, take 1, put 2, take 2, put 3, take 3]`) },
    4: { prompt: 'Napisz klasę BoundedBuffer z put() i take(). Bufor ma 5 miejsc, producent wkłada liczby 1–10, konsument je zabiera. Sprawdź sumę i to, że bufor na końcu jest pusty.', hint: 'Suma 1 + 2 + … + 10 to 55. Wynik odczytaj po join().', solution: imp(...B) + START + BUF + main(`BoundedBuffer buffer = new BoundedBuffer(5);
int[] sum = new int[1];
Thread producer = start(() -> {
    for (int i = 1; i <= 10; i++) buffer.put(i);
});
Thread consumer = start(() -> {
    for (int i = 1; i <= 10; i++) sum[0] += buffer.take();
});
producer.join();
consumer.join();
System.out.println("suma " + sum[0] + ", zostało " + buffer.size()); // 55, 0`) },
    5: { prompt: 'Trzy wątki czekają na otwarcie bramy. Otwórz ją raz z notify(), a raz z notifyAll(). Ile wątków przejdzie w ciągu 100 ms?', hint: 'Pole open jest prawdziwe dla wszystkich, ale śpiący o tym nie wie. Na końcu obudź resztę.', solution: START + `static class Gate {
    private boolean open;
    private int passed;

    synchronized void await() throws InterruptedException {
        while (!open) wait();
        passed++;
    }

    synchronized void open(boolean all) {
        open = true;
        if (all) notifyAll();
        else notify();
    }

    synchronized int passed() {
        return passed;
    }
}

static int test(boolean all) throws InterruptedException {
    Gate gate = new Gate();
    Thread[] threads = new Thread[3];
    for (int i = 0; i < 3; i++) threads[i] = start(() -> gate.await());
    Thread.sleep(100); // wszystkie śpią
    gate.open(all);
    Thread.sleep(100);
    int passed = gate.passed();
    gate.open(true); // żeby nikt nie został na zawsze
    for (Thread thread : threads) thread.join();
    return passed;
}

` + main(`System.out.println("notify():    " + test(false)); // 1
System.out.println("notifyAll(): " + test(true));  // 3`) },
    6: { prompt: 'Jeden producent wkłada 12 zadań do bufora na 4 miejsca, trzej konsumenci biorą po 4. Sprawdź, że każde zadanie wzięto dokładnie raz.', hint: 'Zbieraj numery w zbiorze z ConcurrentHashMap.newKeySet() i policz też wszystkie pobrania.', solution: imp(...B, 'util.Set', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.atomic.AtomicInteger') + START + BUF + main(`BoundedBuffer buffer = new BoundedBuffer(4);
Set<Integer> seen = ConcurrentHashMap.newKeySet();
AtomicInteger taken = new AtomicInteger();
Thread producer = start(() -> {
    for (int i = 1; i <= 12; i++) buffer.put(i);
});
Thread[] consumers = new Thread[3];
for (int i = 0; i < 3; i++) {
    consumers[i] = start(() -> {
        for (int j = 0; j < 4; j++) {
            seen.add(buffer.take());
            taken.incrementAndGet();
        }
    });
}
producer.join();
for (Thread consumer : consumers) consumer.join();
System.out.println("pobrań " + taken.get() + ", różnych " + seen.size()); // 12, 12`) },
    7: { prompt: 'Czekający ma limit 1000 ms, a sygnał przychodzi po 100 ms. Zmierz czas czekania. Potem powtórz bez sygnału, z limitem 100 ms.', hint: 'wait(ms) nie mówi, czemu się skończyło. Rozstrzyga pole ready.', solution: START + `static final Object LOCK = new Object();
static boolean ready;

static boolean await(long limitMillis) throws InterruptedException {
    long deadline = System.nanoTime() + limitMillis * 1_000_000;
    synchronized (LOCK) {
        while (!ready) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return false; // wait(0) czekałoby bez końca
            LOCK.wait(left);
        }
        return true;
    }
}

static void test(long limit) throws InterruptedException {
    long start = System.nanoTime();
    boolean result = await(limit);
    System.out.println(result + " po około " + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`Thread signal = start(() -> {
    Thread.sleep(100);
    synchronized (LOCK) {
        ready = true;
        LOCK.notifyAll();
    }
});
test(1000); // true po około 100 ms
signal.join();
ready = false;
test(100);  // false po około 100 ms`) },
    8: { prompt: 'Wątek A pięć razy co 20 ms zwiększa count i budzi. Wątek B czeka, aż count osiągnie 5. Policz, ile razy B się obudził.', hint: 'Licznik pobudek zwiększaj zaraz po wait(), w środku pętli.', solution: START + `static final Object LOCK = new Object();
static int count;

` + main(`int[] wakeups = new int[1];
Thread b = start(() -> {
    synchronized (LOCK) {
        while (count < 5) {
            LOCK.wait();
            wakeups[0]++;
        }
        System.out.println("count = " + count); // 5
    }
});
Thread.sleep(50); // B już czeka
for (int i = 0; i < 5; i++) {
    Thread.sleep(20);
    synchronized (LOCK) {
        count++;
        LOCK.notifyAll();
    }
}
b.join();
System.out.println("pobudek " + wakeups[0]); // zwykle 5, cztery na próżno`) },
    9: { prompt: 'Na jednym obiekcie jeden wątek czeka na stageA, a drugi na stageB. Ustaw stageB. Pokaż stany obu wątków, a potem ustaw stageA. Wołaj notifyAll().', hint: 'Po pierwszym notifyAll() budzą się obaj, ale tylko jeden ma spełniony warunek.', solution: START + `static final Object LOCK = new Object();
static boolean stageA, stageB;

` + main(`Thread a = start(() -> {
    synchronized (LOCK) {
        while (!stageA) LOCK.wait();
        System.out.println("A gotowe");
    }
});
Thread b = start(() -> {
    synchronized (LOCK) {
        while (!stageB) LOCK.wait();
        System.out.println("B gotowe");
    }
});
Thread.sleep(50);
synchronized (LOCK) {
    stageB = true;
    LOCK.notifyAll(); // notify() mogłoby obudzić tylko wątek a, a b by nie ruszył
}
b.join();
Thread.sleep(50);
System.out.println("a: " + a.getState() + ", b: " + b.getState()); // WAITING, TERMINATED
synchronized (LOCK) {
    stageA = true;
    LOCK.notifyAll();
}
a.join();`) },
    10: { prompt: 'Dwa wątki piszą na zmianę „ping” i „pong”, po 5 razy. Czyja kolej, mówi pole pingTurn.', hint: 'Czekaj w while, wypisz, zmień kolej, obudź. Wszystko w jednym bloku.', solution: START + `static final Object LOCK = new Object();
static boolean pingTurn = true;

static void play(String text, boolean ping) throws InterruptedException {
    for (int i = 0; i < 5; i++) {
        synchronized (LOCK) {
            while (pingTurn != ping) LOCK.wait();
            System.out.println(text);
            pingTurn = !ping;
            LOCK.notifyAll();
        }
    }
}

` + main(`Thread ping = start(() -> play("ping", true));
Thread pong = start(() -> play("pong", false));
ping.join();
pong.join(); // ping pong ping pong ...`) },
    11: { prompt: 'Dwóch producentów wkłada po 5 liczb (1–5 i 6–10), dwóch konsumentów zabiera po 5. Bufor ma 4 miejsca. Sprawdź łączną sumę i to, że bufor nigdy nie miał więcej niż 4 elementy.', hint: 'Największy rozmiar zapamiętuj w put(), pod blokadą.', solution: imp(...B, 'util.concurrent.atomic.AtomicInteger') + START + BUF.replace('private final int capacity;', 'private final int capacity;\n    private int maxSize;').replace('queue.add(value);', 'queue.add(value);\n        maxSize = Math.max(maxSize, queue.size());').replace('synchronized int size() {\n        return queue.size();', 'synchronized int maxSize() {\n        return maxSize;') + main(`BoundedBuffer buffer = new BoundedBuffer(4);
AtomicInteger sum = new AtomicInteger();
Thread[] threads = new Thread[4];
for (int i = 0; i < 2; i++) {
    int first = i * 5 + 1;
    threads[i] = start(() -> {
        for (int j = 0; j < 5; j++) buffer.put(first + j);
    });
    threads[i + 2] = start(() -> {
        for (int j = 0; j < 5; j++) sum.addAndGet(buffer.take());
    });
}
for (Thread thread : threads) thread.join();
System.out.println("suma " + sum.get()); // 55
System.out.println("nigdy ponad 4: " + (buffer.maxSize() <= 4)); // true`) },
    12: { prompt: 'Czekaj na warunek krótkimi porcjami wait(50), najwyżej 10 razy, i po każdej wypisz „jeszcze czekam”. Sygnał przychodzi po 120 ms. Po co takie porcje?', hint: 'Porcje pozwalają pokazać postęp albo sprawdzić inny warunek. Obudzenie sygnałem kończy porcję wcześniej.', solution: START + `static final Object LOCK = new Object();
static boolean ready;

static boolean awaitWithProgress(int maxTries) throws InterruptedException {
    synchronized (LOCK) {
        for (int i = 1; !ready && i <= maxTries; i++) {
            LOCK.wait(50);
            if (!ready) System.out.println("jeszcze czekam, próba " + i);
        }
        return ready;
    }
}

` + main(`Thread signal = start(() -> {
    Thread.sleep(120);
    synchronized (LOCK) {
        ready = true;
        LOCK.notifyAll();
    }
});
System.out.println(awaitWithProgress(10)); // zwykle po dwóch komunikatach: true
signal.join();`) },
    13: { prompt: 'Zakończ konsumenta specjalną wartością: producent wkłada 8 liczb, a na końcu END. Konsument kończy po END i podaje liczbę zadań.', hint: 'END to stała, która nigdy nie jest prawdziwą daną, np. Integer.MIN_VALUE.', solution: imp(...B) + START + BUF + `static final int END = Integer.MIN_VALUE;

` + main(`BoundedBuffer buffer = new BoundedBuffer(3);
int[] count = new int[1];
Thread consumer = start(() -> {
    while (true) {
        int value = buffer.take();
        if (value == END) break;
        count[0]++;
    }
});
for (int i = 1; i <= 8; i++) buffer.put(i);
buffer.put(END); // na końcu, więc wcześniejsze zadania nie zginą
consumer.join();
System.out.println("zadań " + count[0]); // 8`) },
    14: { prompt: 'Trzy wątki czekają na trzy różne flagi. Ustaw wszystkie w jednym bloku i obudź jednym notifyAll(). Potem sprawdź, co byłoby przy notify().', hint: 'Zapisz flagi w tablicy boolean[3]. Dla notify() użyj join() z limitem.', solution: START + `static int finished(boolean all) throws InterruptedException {
    Object lock = new Object();
    boolean[] flags = new boolean[3];
    Thread[] threads = new Thread[3];
    for (int i = 0; i < 3; i++) {
        int number = i;
        threads[i] = start(() -> {
            synchronized (lock) {
                while (!flags[number]) lock.wait();
            }
        });
    }
    Thread.sleep(100);
    synchronized (lock) {
        for (int i = 0; i < 3; i++) flags[i] = true;
        if (all) lock.notifyAll();
        else lock.notify();
    }
    int finished = 0;
    for (Thread thread : threads) {
        thread.join(100);
        if (!thread.isAlive()) finished++;
    }
    for (Thread thread : threads) thread.interrupt(); // zwalnia tych, którzy nadal śpią
    return finished;
}

` + main(`System.out.println("notifyAll(): " + finished(true));  // 3
System.out.println("notify():    " + finished(false)); // 1`) },
    15: { prompt: 'Zmierz, po jakim czasie od notifyAll() czekający wątek rusza. Zrób 20 rund i podaj najmniejszy oraz średni czas w mikrosekundach.', hint: 'Czas sygnału zapisz pod blokadą tuż przed notifyAll(). Czekający odejmuje go po wyjściu z pętli.', solution: START + `static final Object LOCK = new Object();
static boolean ready;
static long signalAt, seenAt;

` + main(`long min = Long.MAX_VALUE, sum = 0;
for (int i = 0; i < 20; i++) {
    ready = false; // poprzedni wątek już się skończył
    Thread waiter = start(() -> {
        synchronized (LOCK) {
            while (!ready) LOCK.wait();
            seenAt = System.nanoTime();
        }
    });
    Thread.sleep(10); // niech zaśnie
    synchronized (LOCK) {
        ready = true;
        signalAt = System.nanoTime();
        LOCK.notifyAll();
    }
    waiter.join();
    long micros = (seenAt - signalAt) / 1000;
    min = Math.min(min, micros);
    sum += micros;
}
System.out.println("najmniej " + min + " µs, średnio " + sum / 20 + " µs"); // zwykle dziesiątki µs`) },
    16: { prompt: 'Wątek zwiększa licznik do 100, co 1 ms o jeden. Drugi czeka tylko na próg 50 i podaje wartość, przy której ruszył. Budź wyłącznie w chwili przekroczenia progu.', hint: 'if (counter == THRESHOLD) notifyAll(). Czekający może zobaczyć nieco więcej niż 50.', solution: START + `static final int THRESHOLD = 50;

static class Counter {
    private int value;

    synchronized void increment() {
        value++;
        if (value == THRESHOLD) notifyAll(); // jedna pobudka zamiast stu
    }

    synchronized int awaitThreshold() throws InterruptedException {
        while (value < THRESHOLD) wait();
        return value;
    }

    synchronized int value() {
        return value;
    }
}

` + main(`Counter counter = new Counter();
Thread waiter = start(() -> {
    int seen = counter.awaitThreshold();
    System.out.println("ruszył przed końcem: " + (seen >= 50 && seen < 100)); // true
});
for (int i = 0; i < 100; i++) {
    counter.increment();
    Thread.sleep(1);
}
waiter.join();
System.out.println("na końcu " + counter.value()); // 100`) },
    17: { prompt: 'Zrób potok z trzech wątków i dwóch buforów: pierwszy wkłada liczby 1–5, drugi podnosi je do kwadratu, trzeci sumuje. Koniec przekazuj wartością END.', hint: 'Każdy etap po odebraniu END przekazuje go dalej i kończy.', solution: imp(...B) + START + BUF + `static final int END = -1;

` + main(`BoundedBuffer numbers = new BoundedBuffer(2), squares = new BoundedBuffer(2);
int[] sum = new int[1];
Thread first = start(() -> {
    for (int i = 1; i <= 5; i++) numbers.put(i);
    numbers.put(END);
});
Thread second = start(() -> {
    int value;
    while ((value = numbers.take()) != END) squares.put(value * value);
    squares.put(END);
});
Thread third = start(() -> {
    int value;
    while ((value = squares.take()) != END) sum[0] += value;
});
first.join();
second.join();
third.join();
System.out.println(sum[0]); // 1 + 4 + 9 + 16 + 25 = 55`) },
    18: { prompt: 'Napisz własny SimpleLatch(n) z countDown() i await(). Main czeka, aż trzy wątki przygotują dane. Sprawdź też, że await() po zakończeniu nie czeka.', hint: 'Budź, gdy licznik dojdzie do zera. Nie schodź poniżej zera.', solution: imp('util.concurrent.atomic.AtomicInteger') + START + `static class SimpleLatch {
    private int count;

    SimpleLatch(int count) {
        this.count = count;
    }

    synchronized void countDown() {
        if (count > 0 && --count == 0) notifyAll();
    }

    synchronized void await() throws InterruptedException {
        while (count > 0) wait();
    }
}

` + main(`SimpleLatch latch = new SimpleLatch(3);
AtomicInteger prepared = new AtomicInteger();
for (int i = 1; i <= 3; i++) {
    int millis = i * 20;
    start(() -> {
        Thread.sleep(millis);
        prepared.incrementAndGet();
        latch.countDown();
    });
}
latch.await();
System.out.println("gotowe " + prepared.get()); // 3
latch.await(); // licznik to już 0, więc przechodzi od razu
System.out.println("drugi raz bez czekania");
// W pracy: java.util.concurrent.CountDownLatch`) },
    19: { prompt: 'Dwa wątki mają spotkać się 3 razy. Zrób klasę Meeting z numerem rundy. Czemu samo zerowanie licznika przybyłych by nie wystarczyło?', hint: 'Czekaj, dopóki numer rundy się nie zmieni. Ostatni przybyły zeruje licznik i zwiększa numer.', solution: START + `static class Meeting {
    private int arrived, round;

    synchronized int await() throws InterruptedException {
        int myRound = round;
        if (++arrived == 2) {
            arrived = 0;
            round++;
            System.out.println("spotkanie " + round);
            notifyAll();
        } else {
            // while (arrived < 2) zasnęłoby znowu, bo licznik został wyzerowany
            while (round == myRound) wait();
        }
        return myRound + 1;
    }
}

` + main(`Meeting meeting = new Meeting();
Task task = () -> {
    for (int i = 0; i < 3; i++) meeting.await();
};
Thread a = start(task), b = start(task);
a.join();
b.join(); // spotkanie 1, 2, 3
System.out.println("koniec");`) },
    20: { prompt: 'Cztery wątki czekają na pustym buforze. Producent wkłada 4 elementy co 20 ms. Policz, ile razy ktoś obudził się na próżno przy notifyAll().', hint: 'Na próżno: wrócił z wait(), a kolejka nadal jest pusta.', solution: imp(...B) + START + `static class CountingBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private int wasted;

    synchronized void put(int value) {
        queue.add(value);
        notifyAll();
    }

    synchronized int take() throws InterruptedException {
        while (queue.isEmpty()) {
            wait();
            if (queue.isEmpty()) wasted++; // ktoś był szybszy
        }
        return queue.remove();
    }

    synchronized int wasted() {
        return wasted;
    }
}

` + main(`CountingBuffer buffer = new CountingBuffer();
Thread[] consumers = new Thread[4];
for (int i = 0; i < 4; i++) consumers[i] = start(() -> buffer.take());
Thread.sleep(50);
for (int i = 1; i <= 4; i++) {
    buffer.put(i);
    Thread.sleep(20);
}
for (Thread consumer : consumers) consumer.join();
System.out.println("na próżno: " + buffer.wasted()); // zwykle 3 + 2 + 1 + 0 = 6`) },
    21: { prompt: 'Czterech producentów wkłada po 2500 liczb, czterech konsumentów zabiera po 2500. Sprawdź sumę i zmierz czas dla bufora na 1 i na 100 miejsc.', hint: 'Mały bufor to więcej usypiania i budzenia.', solution: imp(...B, 'util.concurrent.atomic.AtomicLong') + START + BUF + `static void test(int capacity) throws InterruptedException {
    BoundedBuffer buffer = new BoundedBuffer(capacity);
    AtomicLong sum = new AtomicLong();
    Thread[] threads = new Thread[8];
    long start = System.nanoTime();
    for (int i = 0; i < 4; i++) {
        threads[i] = start(() -> {
            for (int j = 1; j <= 2500; j++) buffer.put(j);
        });
        threads[i + 4] = start(() -> {
            for (int j = 1; j <= 2500; j++) sum.addAndGet(buffer.take());
        });
    }
    for (Thread thread : threads) thread.join();
    long expected = 4L * 2500 * 2501 / 2;
    System.out.println("miejsc " + capacity + ": " + (sum.get() == expected) + ", "
            + (System.nanoTime() - start) / 1_000_000 + " ms");
}

` + main(`test(1);   // true, zwykle dużo wolniej
test(100); // true`) },
    22: { prompt: 'Jeden producent, trzech konsumentów, 30 zadań. Po zadaniach włóż tyle znaków END, ilu jest konsumentów. Wypisz, ile zadań wykonał każdy.', hint: 'Każdy konsument zabiera jeden END i kończy. Przy jednym END dwóch czekałoby zawsze.', solution: imp(...B) + START + BUF + `static final int END = Integer.MIN_VALUE;

` + main(`BoundedBuffer buffer = new BoundedBuffer(5);
int[] done = new int[3];
Thread[] consumers = new Thread[3];
for (int i = 0; i < 3; i++) {
    int number = i;
    consumers[i] = start(() -> {
        while (buffer.take() != END) {
            done[number]++;
            Thread.sleep(2);
        }
    });
}
for (int i = 1; i <= 30; i++) buffer.put(i);
for (int i = 0; i < 3; i++) buffer.put(END);
for (Thread consumer : consumers) consumer.join();
System.out.println(done[0] + " + " + done[1] + " + " + done[2]); // zwykle po równo
System.out.println("razem " + (done[0] + done[1] + done[2])); // 30`) },
    23: { prompt: 'Dodaj do bufora take(limit), które po upływie czasu zwraca Optional.empty(). Uwaga: po każdej pobudce czekaj tylko tyle, ile zostało.', hint: 'Zapamiętaj chwilę końca. Pełny limit po każdej pobudce mógłby wydłużać czekanie bez końca.', solution: imp(...B, 'util.Optional') + START + `static class TimedBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();

    synchronized void put(int value) {
        queue.add(value);
        notifyAll();
    }

    synchronized void wakeOnly() { // pobudka bez danych
        notifyAll();
    }

    synchronized Optional<Integer> take(long limitMillis) throws InterruptedException {
        long deadline = System.nanoTime() + limitMillis * 1_000_000;
        while (queue.isEmpty()) {
            long left = (deadline - System.nanoTime()) / 1_000_000;
            if (left <= 0) return Optional.empty();
            wait(left);
        }
        return Optional.of(queue.remove());
    }
}

` + main(`TimedBuffer buffer = new TimedBuffer();
buffer.put(7);
System.out.println(buffer.take(100)); // Optional[7]
Thread noise = start(() -> {
    for (int i = 0; i < 20; i++) {
        Thread.sleep(20);
        buffer.wakeOnly();
    }
});
long start = System.nanoTime();
System.out.println(buffer.take(100)); // Optional.empty
System.out.println("mimo pobudek krócej niż 300 ms: " + ((System.nanoTime() - start) / 1_000_000 < 300)); // true
noise.join();`) },
    24: { prompt: 'Trzy wątki wypisują swoje numery po kolei: 1 2 3 1 2 3, przez 4 rundy. Czemu tu notify() mogłoby zawiesić program?', hint: 'Pole turn z numerem 0–2. Następny: (turn + 1) % 3.', solution: START + `static class Turns {
    private final int count;
    private int turn;

    Turns(int count) {
        this.count = count;
    }

    synchronized void print(int me) throws InterruptedException {
        while (turn != me) wait();
        System.out.print((me + 1) + " ");
        turn = (turn + 1) % count;
        notifyAll(); // notify() mogłoby obudzić wątek, który nie ma teraz kolei
    }
}

` + main(`Turns turns = new Turns(3);
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int me = i;
    threads[i] = start(() -> {
        for (int round = 0; round < 4; round++) turns.print(me);
    });
}
for (Thread thread : threads) thread.join();
System.out.println(); // 1 2 3 1 2 3 1 2 3 1 2 3`) },
    25: { prompt: 'Zamień kolejkę w buforze na PriorityQueue. Najpierw włóż 10 losowych liczb, potem zabierz wszystkie. Kiedy kolejność przestałaby być w pełni rosnąca?', hint: 'Zabierasz najmniejszą z tych, które są teraz w buforze. Mniejsza może przyjść później.', solution: imp('util.ArrayList', 'util.List', 'util.PriorityQueue', 'util.Queue', 'util.Random') + START + BUF.replace('new ArrayDeque<>()', 'new PriorityQueue<>()') + main(`BoundedBuffer buffer = new BoundedBuffer(10);
Random random = new Random(3);
Thread producer = start(() -> {
    for (int i = 0; i < 10; i++) buffer.put(random.nextInt(100));
});
producer.join(); // najpierw wszystkie są w środku
List<Integer> taken = new ArrayList<>();
while (buffer.size() > 0) taken.add(buffer.take()); // zabiera tylko main
System.out.println(taken);
System.out.println("rosnąco: " + taken.equals(taken.stream().sorted().toList())); // true
// Gdy producent i konsument pracują razem, mniejsza liczba może przyjść po zabraniu większej.`) },
    26: { prompt: 'Zmierz czekanie w buforze: ile razy i jak długo czekali wkładający i zabierający. Konsument jest wolniejszy (5 ms na element), bufor ma 2 miejsca, elementów jest 20.', hint: 'Mierz czas wokół wait(). Kto więcej czeka, ten jest szybszy.', solution: imp(...B) + START + `static class MeasuredBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;
    private long putWait, takeWait; // nanosekundy, chronione przez this

    MeasuredBuffer(int capacity) {
        this.capacity = capacity;
    }

    synchronized void put(int value) throws InterruptedException {
        long start = System.nanoTime();
        while (queue.size() == capacity) wait();
        putWait += System.nanoTime() - start;
        queue.add(value);
        notifyAll();
    }

    synchronized int take() throws InterruptedException {
        long start = System.nanoTime();
        while (queue.isEmpty()) wait();
        takeWait += System.nanoTime() - start;
        int value = queue.remove();
        notifyAll();
        return value;
    }

    synchronized void report() {
        System.out.println("put czekał " + putWait / 1_000_000 + " ms, take " + takeWait / 1_000_000 + " ms");
        System.out.println(putWait > takeWait ? "wolniejszy jest konsument" : "wolniejszy jest producent");
    }
}

` + main(`MeasuredBuffer buffer = new MeasuredBuffer(2);
Thread producer = start(() -> {
    for (int i = 0; i < 20; i++) buffer.put(i);
});
for (int i = 0; i < 20; i++) {
    buffer.take();
    Thread.sleep(5);
}
producer.join();
buffer.report(); // wolniejszy jest konsument`) },
    27: { prompt: 'Zrób klasę Job ze stanami NEW, RUNNING, DONE, FAILED. waitForEnd() czeka na jeden z dwóch końcowych. Sprawdź zadanie udane i takie, które rzuca wyjątek.', hint: 'Stan końcowy ustawiaj też w catch. Inaczej czekający nigdy by nie ruszył.', solution: START + `enum State { NEW, RUNNING, DONE, FAILED }

static class Job {
    private State state = State.NEW;

    private synchronized void setState(State newState) {
        state = newState;
        notifyAll();
    }

    synchronized State waitForEnd() throws InterruptedException {
        while (state != State.DONE && state != State.FAILED) wait();
        return state;
    }

    void run(Runnable work) {
        setState(State.RUNNING);
        try {
            work.run(); // długa praca bez blokady
            setState(State.DONE);
        } catch (RuntimeException e) {
            setState(State.FAILED);
        }
    }
}

` + main(`Job good = new Job(), bad = new Job();
start(() -> good.run(() -> System.out.println("pracuję")));
start(() -> bad.run(() -> {
    throw new IllegalStateException("brak pliku");
}));
System.out.println(good.waitForEnd()); // DONE
System.out.println(bad.waitForEnd());  // FAILED`) },
    28: { prompt: 'Dodaj do bufora close(): po zamknięciu put() rzuca wyjątek, a take() oddaje resztę i potem Optional.empty(). Dwóch konsumentów ma skończyć bez znaków END.', hint: 'take() czeka, gdy bufor jest pusty i otwarty. close() musi obudzić wszystkich.', solution: imp(...B, 'util.Optional', 'util.concurrent.atomic.AtomicInteger') + START + `static class ClosableBuffer {
    private final Queue<Integer> queue = new ArrayDeque<>();
    private final int capacity;
    private boolean closed;

    ClosableBuffer(int capacity) {
        this.capacity = capacity;
    }

    synchronized void put(int value) throws InterruptedException {
        while (queue.size() == capacity && !closed) wait();
        if (closed) throw new IllegalStateException("bufor zamknięty");
        queue.add(value);
        notifyAll();
    }

    synchronized Optional<Integer> take() throws InterruptedException {
        while (queue.isEmpty() && !closed) wait();
        if (queue.isEmpty()) return Optional.empty(); // zamknięty i pusty
        int value = queue.remove();
        notifyAll();
        return Optional.of(value);
    }

    synchronized void close() {
        closed = true;
        notifyAll();
    }
}

` + main(`ClosableBuffer buffer = new ClosableBuffer(4);
AtomicInteger count = new AtomicInteger();
Task consume = () -> {
    while (buffer.take().isPresent()) count.incrementAndGet();
};
Thread a = start(consume), b = start(consume);
for (int i = 0; i < 15; i++) buffer.put(i);
buffer.close();
a.join();
b.join();
System.out.println("zadań " + count.get()); // 15
try {
    buffer.put(1);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // bufor zamknięty
}`) },
    29: { prompt: 'Trzech producentów wkłada po 10 zadań, jeden konsument. Znak END wolno włożyć dopiero, gdy skończą wszyscy. Pokaż dobrą wersję i powiedz, co dałby END od każdego producenta.', hint: 'Main robi join() na producentach, a potem wkłada jeden END.', solution: imp(...B) + START + BUF + `static final int END = Integer.MIN_VALUE;

` + main(`BoundedBuffer buffer = new BoundedBuffer(4);
int[] count = new int[1];
Thread consumer = start(() -> {
    while (buffer.take() != END) count[0]++;
});
Thread[] producers = new Thread[3];
for (int i = 0; i < 3; i++) {
    producers[i] = start(() -> {
        for (int j = 1; j <= 10; j++) buffer.put(j);
    });
}
for (Thread producer : producers) producer.join();
buffer.put(END);
consumer.join();
System.out.println("zadań " + count[0]); // 30
// Gdyby END wkładał każdy producent, konsument skończyłby po pierwszym
// i pozostali mogliby na zawsze czekać na wolne miejsce.`) },
    30: { prompt: 'Zbuduj cały system: 2 producentów po 10 zadań, 2 konsumentów, bufor na 5 miejsc, znaki END i podgląd zapełnienia co 20 ms. Potem zrób to samo z ArrayBlockingQueue i porównaj sumy.', hint: 'Napisz wspólny interfejs Channel z put() i take(). ArrayBlockingQueue ma metody o tych samych nazwach.', solution: imp(...B, 'util.concurrent.ArrayBlockingQueue', 'util.concurrent.atomic.AtomicInteger') + START + BUF.replace('static class BoundedBuffer {', `interface Channel {
    void put(int value) throws InterruptedException;

    int take() throws InterruptedException;

    int size();
}

static class BoundedBuffer implements Channel {`).replace('synchronized void put', 'public synchronized void put').replace('synchronized int take', 'public synchronized int take').replace('synchronized int size', 'public synchronized int size') + `static class ReadyMade implements Channel {
    private final ArrayBlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);

    public void put(int value) throws InterruptedException {
        queue.put(value); // sama czeka, gdy jest pełna
    }

    public int take() throws InterruptedException {
        return queue.take(); // sama czeka, gdy jest pusta
    }

    public int size() {
        return queue.size();
    }
}

static final int END = Integer.MIN_VALUE;

static int run(Channel channel) throws InterruptedException {
    AtomicInteger sum = new AtomicInteger();
    Thread[] producers = new Thread[2], consumers = new Thread[2];
    for (int i = 0; i < 2; i++) {
        producers[i] = start(() -> {
            for (int j = 1; j <= 10; j++) channel.put(j);
        });
        consumers[i] = start(() -> {
            int value;
            while ((value = channel.take()) != END) {
                sum.addAndGet(value);
                Thread.sleep(5);
            }
        });
    }
    Thread monitor = start(() -> {
        while (true) {
            System.out.print("[" + channel.size() + "] ");
            Thread.sleep(20);
        }
    });
    for (Thread producer : producers) producer.join();
    for (int i = 0; i < 2; i++) channel.put(END);
    for (Thread consumer : consumers) consumer.join();
    monitor.interrupt(); // sleep() rzuci wyjątek i wątek się skończy
    monitor.join();
    System.out.println();
    return sum.get();
}

` + main(`System.out.println("własny bufor:       " + run(new BoundedBuffer(5))); // 110
System.out.println("ArrayBlockingQueue: " + run(new ReadyMade()));      // 110`) },
  },
  quiz: {
    1: Q('D', 'Skąd każdy obiekt ma metody wait() i notify()?', ['Z klasy Thread', 'Z interfejsu Runnable', 'Z pakietu java.util.concurrent', 'Z klasy Object'], 'Blokadę ma każdy obiekt, więc każdy też może mieć czekających na siebie.'),
    2: Q('D', 'Co robi lock.wait() w bloku synchronized (lock)?', ['Śpi i trzyma blokadę', 'Kończy wątek', 'Czeka, aż skończy się blok', 'Śpi i oddaje blokadę'], 'Gdyby jej nie oddał, nikt nie mógłby wejść i zmienić warunku.'),
    3: Q('C', 'Co się stanie przy lock.wait() bez synchronized?', ['Wątek zaśnie na zawsze', 'Kod się nie skompiluje', 'Poleci IllegalMonitorStateException', 'Nic, wywołanie zostanie pominięte'], 'Kompilator tego nie sprawdza. Musisz trzymać blokadę dokładnie tego obiektu.'),
    4: Q('C', 'Czeka pięć wątków. Ile obudzi notify()?', ['Pięć', 'Żadnego', 'Jeden, nie wiadomo który', 'Jeden, ten który czeka najdłużej'], 'Java nie obiecuje kolejności, więc nie wolno na niej polegać.'),
    5: Q('C', 'Czeka pięć wątków, a ktoś woła notifyAll(). Co się dzieje?', ['Rusza pięć naraz', 'Budzi się jeden', 'Budzą się wszyscy, ale wchodzą po jednym', 'Najpierw rusza ten o najwyższym priorytecie'], 'Każdy musi jeszcze odzyskać blokadę, a ma ją zawsze tylko jeden.'),
    6: Q('D', 'Czemu piszemy while (!ready) wait(), a nie if?', ['while jest szybsze', 'if nie działa w synchronized', 'Żeby wątek nie zasnął', 'Po pobudce warunek może znów być fałszywy'], 'Ktoś mógł być szybszy albo wątek obudził się bez powodu. Trzeba sprawdzić jeszcze raz.'),
    7: Q('A', 'Kiedy notify() grozi zawieszeniem programu?', ['Gdy wątki czekają na różne warunki', 'Gdy czeka dokładnie jeden wątek', 'Gdy nikt nie czeka', 'Gdy wołasz je w metodzie synchronized'], 'Sygnał może trafić do wątku, któremu nie pomoże. Ten właściwy śpi dalej.'),
    8: Q('A', 'Co wybrać, gdy nie masz pewności: notify() czy notifyAll()?', ['notifyAll()', 'notify()', 'Oba, jedno po drugim', 'Żadnego, wystarczy wyjść z bloku'], 'Najwyżej kilka wątków obudzi się na próżno. To lepsze niż wątek śpiący na zawsze.'),
    9: Q('B', 'Na czym polega układ producent i konsument?', ['Dwa wątki robią to samo szybciej', 'Jeden wkłada zadania, drugi je zabiera', 'Jeden wątek czeka na koniec drugiego', 'Dwa wątki mają wspólną zmienną lokalną'], 'Bufor między nimi wyrównuje tempo, gdy jeden bywa szybszy.'),
    10: Q('C', 'Producent wkłada na końcu specjalną wartość END. Po co?', ['Żeby wyczyścić bufor', 'Żeby obudzić producenta', 'Żeby konsument wiedział, że to koniec', 'Żeby bufor nigdy nie był pusty'], 'Bez tego konsument czekałby na następne zadanie bez końca. Znak nazywa się poison pill.'),
    11: Q('A', 'wait(1000), a sygnał przyszedł po 200 ms. Ile trwa czekanie?', ['Około 200 ms', 'Dokładnie 1000 ms', '1200 ms', '800 ms'], 'Limit to górna granica. Po pobudce trzeba jeszcze odzyskać blokadę.'),
    12: Q('D', 'Co znaczy wait(0)?', ['Nie czekaj wcale', 'Oddaj blokadę na chwilę', 'Rzuć wyjątek', 'Czekaj bez limitu'], 'Gdy liczysz pozostały czas, wynik 0 obsłuż osobno. Inaczej wątek zaśnie na stałe.'),
    13: Q('A', 'Nikt nie czeka, a ktoś woła notify(). Co się stanie?', ['Nic, sygnał przepada', 'Poleci wyjątek', 'Obudzi następny wątek, który zaśnie', 'Wątek wołający sam zaśnie'], 'Sygnał nie jest zapamiętywany. Dlatego stan trzyma się w polu, np. ready.'),
    14: Q('A', 'Co wypisze:', ['1 2 3', '1 3 2', '2 1 3', '1 2 i zawisa'], 'notify() bez czekających nic nie robi, więc program idzie dalej.', M('', 'Object lock = new Object();\nSystem.out.print("1 ");\nsynchronized (lock) {\n    lock.notify();\n    System.out.print("2 ");\n}\nSystem.out.println("3");')),
    15: Q('C', 'synchronized (a) { b.wait(); } Co się stanie?', ['Wątek zaśnie na obu', 'Wątek zaśnie na a', 'IllegalMonitorStateException', 'Kompilator zgłosi błąd'], 'Trzymasz blokadę a, a wait() wymaga blokady b.'),
    16: Q('D', 'W metodzie synchronized piszesz samo wait(). Na czym czeka wątek?', ['Na klasie', 'Na nowym obiekcie', 'Na bieżącym wątku', 'Na this'], 'To to samo co this.wait(), a metoda synchronized trzyma właśnie blokadę this.'),
    17: Q('A', 'Wątek wywołał notifyAll() w środku bloku. Kiedy obudzony ruszy?', ['Po wyjściu wołającego z bloku', 'Od razu, w tej samej chwili', 'Po upływie jednej sekundy', 'Gdy wołający skończy cały program'], 'notifyAll() nie oddaje blokady. Obudzony czeka, aż będzie wolna.'),
    18: Q('B', 'Kiedy put() w buforze z limitem powinno czekać?', ['Gdy bufor jest pusty', 'Gdy bufor jest pełny', 'Gdy ktoś woła take()', 'Zawsze po włożeniu elementu'], 'Limit chroni pamięć. Szybki producent nie zapełni jej zadaniami.'),
    19: Q('D', 'Jest trzech konsumentów i jeden znak END. Co się stanie?', ['Skończą wszyscy', 'Nie skończy żaden', 'Program zgłosi wyjątek', 'Skończy jeden, dwaj czekają dalej'], 'Kto zabierze END, ten kończy. Włóż tyle znaków, ilu jest konsumentów.'),
    20: Q('C', 'Wróciłeś z wait(500). Skąd wiesz, czy był sygnał, czy minął czas?', ['wait() zwraca true lub false', 'Po czasie poleci wyjątek', 'Sprawdzasz warunek', 'Sprawdzasz nazwę wątku'], 'Metoda nic nie zwraca. Liczy się tylko to, czy warunek jest spełniony.'),
    21: Q('D', 'Bufor na 1 miejsce, 2 producentów i 2 konsumentów, wszędzie notify(). Czemu może stanąć?', ['Bufor się przepełni', 'notify() rzuci wyjątek', 'Dwa wątki to za mało', 'Producent może obudzić producenta'], 'Obudzony widzi pełny bufor i zasypia, a konsument nie dostał sygnału.'),
    22: Q('B', 'Jaki jest koszt notifyAll() w porównaniu z notify()?', ['Gubi zmiany', 'Część wątków budzi się na próżno', 'Zwalnia wszystkie blokady', 'Wymaga dwóch bloków synchronized'], 'Obudzeni sprawdzają warunek i zasypiają. Przy setkach czekających to już widać.'),
    23: Q('A', 'Co wypisze:', ['WAITING', 'BLOCKED', 'TIMED_WAITING', 'RUNNABLE'], 'wait() bez limitu daje WAITING. BLOCKED to czekanie na wejście do bloku.', M('', 'Object lock = new Object();\nThread thread = new Thread(() -> {\n    synchronized (lock) {\n        try {\n            lock.wait();\n        } catch (InterruptedException e) {\n        }\n    }\n});\nthread.start();\nThread.sleep(200);\nSystem.out.println(thread.getState());\nthread.interrupt();')),
    24: Q('D', 'Jaki stan ma wątek w wait(5000)?', ['WAITING', 'BLOCKED', 'RUNNABLE', 'TIMED_WAITING'], 'Limit czasu odróżnia go w zrzucie wątków od czekania bez końca.'),
    25: Q('A', 'Wątek w wait() dostał interrupt(). Co się dzieje?', ['Odzyska blokadę i dostanie InterruptedException', 'Zniknie bez śladu', 'Będzie spał dalej do notify()', 'Obudzi też pozostałe wątki'], 'Nawet wyjątek leci dopiero po odzyskaniu blokady, bo wątek jest nadal w bloku.'),
    26: Q('B', 'Co zrobić z InterruptedException w metodzie take() biblioteki?', ['Połknąć pustym catch', 'Przekazać dalej przez throws', 'Zamienić na null', 'Wołać wait() od nowa bez końca'], 'Wywołujący decyduje, czy kończyć pracę. Pusty catch ukrywa prośbę o zatrzymanie.'),
    27: Q('C', 'take() po przerwaniu zwraca -1. Co jest w tym złego?', ['-1 zajmuje więcej pamięci', 'Metoda nie może zwracać liczb ujemnych', 'Konsument może uznać -1 za prawdziwe zadanie', 'Przerwanie zadziała dwa razy'], 'Lepiej rzucić InterruptedException niż oddać udawaną wartość.'),
    28: Q('C', 'Czym różni się sleep(100) od wait(100) w bloku synchronized?', ['Niczym', 'sleep() budzi się przez notify()', 'sleep() nie oddaje blokady', 'wait() działa tylko w wątku main'], 'Przez 100 ms snu nikt inny nie wejdzie do bloku. wait() wpuszcza innych.'),
    29: Q('D', 'Wątek trzyma blokady a i b, po czym woła b.wait(). Co oddaje?', ['Obie', 'Żadnej', 'Tylko a', 'Tylko b'], 'a nadal jest zajęta. Jeśli budzący jej potrzebuje, oba wątki utkną.'),
    30: Q('A', 'Budzący ustawia ready = true bez synchronized, a potem w bloku woła notifyAll(). Co jest złe?', ['Zmiana warunku nie jest chroniona', 'notifyAll() rzuci wyjątek', 'Blok jest za długi', 'Nic, ważne jest tylko notifyAll()'], 'Warunek zmieniaj w tym samym bloku. Prawie zawsze działająca wersja to najgorszy rodzaj błędu.'),
    31: Q('D', 'if (!ready) { synchronized (lock) { lock.wait(); } } Gdzie jest błąd?', ['Brakuje catch', 'lock powinien być napisem', 'Blok powinien być dłuższy o notify()', 'Sygnał może przyjść między if a wait()'], 'Sprawdzenie i zaśnięcie muszą być w jednym bloku. Inaczej wątek prześpi swój sygnał.'),
    32: Q('B', 'Co wypisze:', ['czekam, gotowe', 'gotowe', 'czekam', 'nic, program zawisa'], 'Warunek był spełniony, zanim wątek go sprawdził, więc nie zasnął.', M('static boolean ready;', 'Object lock = new Object();\nsynchronized (lock) {\n    ready = true;\n    lock.notifyAll(); // nikt jeszcze nie czeka\n}\nsynchronized (lock) {\n    while (!ready) {\n        System.out.println("czekam");\n        lock.wait();\n    }\n}\nSystem.out.println("gotowe");')),
    33: Q('D', 'Usunięto pole ready i zostało samo wait() i notify(). Co może się stać?', ['Program będzie szybszy', 'Kod się nie skompiluje', 'notify() zacznie budzić wszystkich', 'Sygnał przyjdzie za wcześnie i przepadnie'], 'Pole pamięta, że zdarzenie już było. Sam sygnał tego nie potrafi.'),
    34: Q('B', 'Wątki czekają, a nikt nigdy nie woła notify(). Co z programem?', ['Skończy się po minucie', 'Nie skończy się', 'JVM obudzi wątki przy wyjściu z main', 'Poleci TimeoutException'], 'Zwykłe wątki trzymają JVM przy życiu. Nic ich nie obudzi oprócz sygnału lub przerwania.'),
    35: Q('C', 'Gdzie w metodzie put() umieścić notifyAll()?', ['Przed pętlą while', 'W środku pętli while', 'Po zmianie kolejki, w tym samym bloku', 'W osobnym wątku uruchamianym po put()'], 'Budzisz dlatego, że warunek właśnie się zmienił.'),
    36: Q('A', 'Zmieniłeś warunek i zapomniałeś notifyAll(). Co zrobi czekający?', ['Będzie spał dalej', 'Zauważy zmianę po chwili', 'Obudzi się przy wyjściu z bloku', 'Dostanie wyjątek'], 'Śpiący nie sprawdza pól. Sam zapis nikogo nie budzi.'),
    37: Q('A', 'Pętla while (!ready) { } zamiast wait(). Co jest źle, nawet gdy ready jest volatile?', ['Zajmuje procesor bez pożytku', 'Nigdy nie zauważy zmiany', 'Blokuje inne wątki na lock', 'Kończy się po pierwszym obrocie'], 'wait() usypia wątek, więc czekanie nic nie kosztuje.'),
    38: Q('C', 'Co wypisze:', ['pong ping', 'ping', 'ping pong', 'różnie'], 'Drugi wątek czeka, aż pole turn zmieni się na 2.', M('static int turn = 1;\nstatic final Object LOCK = new Object();', 'Thread pong = new Thread(() -> {\n    synchronized (LOCK) {\n        try {\n            while (turn != 2) LOCK.wait();\n            System.out.println("pong");\n        } catch (InterruptedException e) {\n        }\n    }\n});\npong.start();\nsynchronized (LOCK) {\n    System.out.print("ping ");\n    turn = 2;\n    LOCK.notifyAll();\n}\npong.join();')),
    39: Q('C', 'W nowym projekcie potrzebujesz bufora między wątkami. Co wybrać?', ['Własne wait() i notify()', 'ArrayList i sleep()', 'ArrayBlockingQueue', 'Tablicę z polem volatile'], 'Ma gotowe put() i take(), które czekają poprawnie, oraz wersje z limitem czasu.'),
    40: Q('B', 'main czeka, aż skończą się trzy prace. Która klasa zastąpi własne wait()?', ['ArrayDeque', 'CountDownLatch', 'ThreadLocal', 'StringBuilder'], 'Każda praca woła countDown(), a main czeka w await().'),
    41: Q('D', 'Co daje Condition z ReentrantLock, czego nie ma wait()?', ['Czekanie bez blokady', 'Działanie bez pętli while', 'Budzenie według priorytetu', 'Kilka osobnych poczekalni na jednej blokadzie'], 'Można mieć notFull i notEmpty i budzić dokładnie tych, których trzeba.'),
    42: Q('D', 'Ile „poczekalni” ma jeden obiekt przy wait()?', ['Po jednej na wątek', 'Dwie', 'Tyle, ile jest warunków', 'Jedną, wspólną dla wszystkich'], 'Stąd kłopot z notify(): w jednej sali czekają wątki o różnych potrzebach.'),
    43: Q('A', 'Kiedy notify() jest w pełni bezpieczne?', ['Gdy wszyscy czekają na to samo i ruszyć może jeden', 'Gdy wątków jest więcej niż pięć', 'Gdy warunek sprawdza się przez if', 'Gdy bufor ma dokładnie jedno miejsce'], 'Wtedy nieważne, który się obudzi. W innych przypadkach wybierz notifyAll().'),
    44: Q('A', 'Brama: po otwarciu mają przejść wszyscy. Czemu notify() to za mało?', ['Przejdzie jeden, reszta zostanie', 'Brama się zamknie', 'Nie przejdzie nikt', 'Przejdą wszyscy, ale wolniej'], 'Warunek jest prawdziwy dla wszystkich, ale śpiący o tym nie wiedzą.'),
    45: Q('C', 'Co wypisze:', ['0', '3', '55', '10'], 'Bufor z limitem spowalnia producenta, ale nie gubi liczb.', M('static final Deque<Integer> QUEUE = new ArrayDeque<>();\n\nstatic synchronized void put(int value) throws InterruptedException {\n    while (QUEUE.size() == 3) Main.class.wait();\n    QUEUE.add(value);\n    Main.class.notifyAll();\n}\n\nstatic synchronized int take() throws InterruptedException {\n    while (QUEUE.isEmpty()) Main.class.wait();\n    Main.class.notifyAll();\n    return QUEUE.remove();\n}', 'new Thread(() -> {\n    try {\n        for (int i = 1; i <= 10; i++) put(i);\n    } catch (InterruptedException e) {\n    }\n}).start();\nint sum = 0;\nfor (int i = 0; i < 10; i++) sum += take();\nSystem.out.println(sum);')),
    46: Q('C', 'Czemu w metodzie static synchronized piszemy Main.class.wait()?', ['Bo static nie ma blokady', 'Bo wait() działa tylko na klasach', 'Bo nie ma this, a blokadą jest klasa', 'Bo to szybsze niż wait() na obiekcie'], 'Metoda static synchronized blokuje obiekt klasy, więc na nim trzeba czekać.'),
    47: Q('B', 'Po zabraniu elementu take() woła notifyAll(). Kogo to ma obudzić?', ['Konsumentów, bo jest co brać', 'Producentów, bo zwolniło się miejsce', 'Wątek main', 'Nikogo, to tylko zwyczaj'], 'Gdy bufor był pełny, producenci spali. Teraz mogą dołożyć element.'),
    48: Q('C', 'Producent jest dwa razy szybszy od konsumenta. Co zrobi mały bufor z limitem?', ['Zgubi połowę zadań', 'Przyspieszy konsumenta', 'Zmusi producenta do czekania', 'Powiększy się dwukrotnie'], 'Tempo całości wyznacza wolniejszy. Limit nie pozwala, by zadania zajęły całą pamięć.'),
    49: Q('D', 'Bufor bez limitu, a producent jest stale szybszy. Co się stanie po kilku godzinach?', ['Konsument przyspieszy', 'Producent zaśnie', 'Bufor sam się wyczyści', 'Może zabraknąć pamięci'], 'Zaległości tylko rosną. Limit zamienia ten problem w zwykłe czekanie.'),
    50: Q('A', 'Mierzysz, że put() prawie cały czas czeka, a take() wcale. Kto jest za wolny?', ['Konsument', 'Producent', 'Obaj tak samo', 'Bufor'], 'Bufor jest ciągle pełny. Dodaj konsumentów albo przyspiesz ich pracę.'),
    51: Q('B', 'Kod pracuje na zadaniu w środku metody synchronized take(). Co poprawić?', ['Dodać drugie notifyAll()', 'Wykonywać zadanie po wyjściu z take()', 'Zamienić while na if', 'Zmniejszyć bufor do jednego miejsca'], 'Długa praca w środku trzyma blokadę i zatrzymuje wszystkich wokół bufora.'),
    52: Q('B', 'Która linia może być pierwsza po wyjściu z while (queue.isEmpty()) wait()?', ['notify();', 'int value = queue.remove();', 'if (queue.isEmpty()) return null;', 'queue = new ArrayDeque<>();'], 'Po pętli warunek jest pewny, bo wątek ma blokadę i nikt go już nie zmieni.'),
    53: Q('B', 'Z if zamiast while dwóch konsumentów budzi się po jednym put(). Co grozi drugiemu?', ['Dostanie ten sam element', 'NoSuchElementException przy remove()', 'Zaśnie na zawsze', 'Dostanie wartość 0'], 'Pierwszy zabrał jedyny element. Drugi nie sprawdza warunku i sięga do pustej kolejki.'),
    54: Q('C', 'Wątek ma czekać najwyżej 100 ms łącznie, a budzi się co 20 ms bez danych. Jak liczyć czas?', ['Za każdym razem wait(100)', 'Raz wait(100), bez pętli', 'wait() z tym, co zostało do końca', 'sleep(100) przed sprawdzeniem'], 'Zapamiętaj chwilę końca. Pełny limit po każdej pobudce wydłużałby czekanie.'),
    55: Q('A', 'Który zegar jest najlepszy do liczenia limitu czekania?', ['System.nanoTime()', 'LocalTime.now()', 'System.currentTimeMillis()', 'new Date()'], 'Nie przeskakuje po zmianie godziny w systemie. Pozostałe mogą.'),
    56: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'nic, program zawisa', 'false'], 'Nikt nie ustawił ready, więc po upływie limitu metoda oddaje false.', M('static boolean ready;\n\nstatic synchronized boolean await(long millis) throws InterruptedException {\n    long end = System.nanoTime() + millis * 1_000_000;\n    while (!ready) {\n        long left = (end - System.nanoTime()) / 1_000_000;\n        if (left <= 0) return false;\n        Main.class.wait(left);\n    }\n    return true;\n}', 'System.out.println(await(50));')),
    57: Q('C', 'Czemu blokadą dla wait() nie powinien być napis "lock"?', ['Napis nie ma metody wait()', 'Napis można zmienić w trakcie', 'Inny kod może używać tego samego obiektu', 'Napisy nie działają w synchronized'], 'Jednakowe napisy w kodzie to jeden obiekt. Obcy notifyAll() budziłby Twoje wątki.'),
    58: Q('D', 'Który obiekt najlepiej nadaje się do czekania i budzenia?', ['Integer z małą liczbą', 'Pole, które jest podmieniane', 'Nowy obiekt w każdym wywołaniu', 'private final Object lock'], 'Musi być jeden, stały i niedostępny z zewnątrz.'),
    59: Q('B', 'Pole lock podmieniono, gdy wątek czekał na starym obiekcie. Co da lock.notifyAll()?', ['Obudzi wszystkich', 'Nie obudzi tego wątku', 'Rzuci NullPointerException', 'Obudzi go po chwili'], 'Sygnał idzie do nowego obiektu, a wątek śpi na starym. Dlatego blokada ma być final.'),
    60: Q('D', 'Trzy wątki mają pisać 1 2 3 po kolei. Czemu notify() może to zatrzymać?', ['Budzi wszystkie naraz', 'Zmienia numer kolejki', 'Pomija wątek trzeci', 'Może obudzić wątek, którego kolej nie przyszła'], 'Obudzony zaśnie znowu, a właściwy nie dostał sygnału. Tu potrzebne jest notifyAll().'),
    61: Q('D', 'Jak ustalić następnego z trzech wątków o numerach 0, 1, 2?', ['turn + 1', 'turn % 3', '3 - turn', '(turn + 1) % 3'], 'Po numerze 2 wracamy do 0. Samo turn + 1 dałoby 3, a takiego wątku nie ma.'),
    62: Q('C', 'Zadanie skończyło się wyjątkiem i nie ustawiło DONE. Co z wątkiem w waitForEnd()?', ['Dostanie ten sam wyjątek', 'Skończy się po chwili', 'Będzie czekał bez końca', 'Zobaczy stan NEW i pójdzie dalej'], 'Ustaw stan FAILED w catch i też wywołaj notifyAll().'),
    63: Q('C', 'Czekasz na stan DONE lub FAILED. Jaki warunek pętli?', ['while (state == DONE || state == FAILED)', 'while (state != DONE || state != FAILED)', 'while (state != DONE && state != FAILED)', 'while (state == NEW)'], 'Śpij, dopóki stan nie jest żadnym z końcowych. Z || warunek byłby zawsze prawdziwy.'),
    64: Q('B', 'close() ustawia closed = true, ale nie woła notifyAll(). Kto ucierpi?', ['Producent, który już skończył', 'Konsument śpiący na pustym buforze', 'Nikt, pole wystarczy', 'Wątek wołający close()'], 'Nic go nie obudzi, bo nowych elementów już nie będzie.'),
    65: Q('C', 'Bufor jest zamknięty, ale ma jeszcze 3 elementy. Co powinno zrobić take()?', ['Rzucić wyjątek', 'Oddać Optional.empty()', 'Oddać kolejny element', 'Czekać na nowe elementy'], 'Zamknięcie oznacza „nic nowego nie przyjdzie”. To, co przyjęto, trzeba obsłużyć.'),
    66: Q('D', 'Jaki warunek czekania ma take() w buforze z zamykaniem?', ['queue.isEmpty() || closed', '!queue.isEmpty()', 'closed', 'queue.isEmpty() && !closed'], 'Czekać warto tylko, gdy nic nie ma, ale jeszcze coś może przyjść.'),
    67: Q('B', 'Trzech producentów, jeden konsument. Kto powinien włożyć END?', ['Każdy producent po swojej pracy', 'Ktoś, kto poczekał na wszystkich trzech', 'Pierwszy, który skończy', 'Konsument przed startem'], 'Za wczesny END zakończy konsumenta, gdy inni jeszcze wkładają zadania.'),
    68: Q('C', 'Co wypisze:', ['0', '4', '3', 'nic, program zawisa'], 'Trzy zadania przyszły przed znakiem -1, a sam znak się nie liczy.', M('', 'var queue = new java.util.concurrent.ArrayBlockingQueue<Integer>(2);\nThread producer = new Thread(() -> {\n    try {\n        for (int value : new int[]{5, 6, 7, -1}) queue.put(value);\n    } catch (InterruptedException e) {\n    }\n});\nproducer.start();\nint count = 0;\nwhile (queue.take() != -1) count++;\nSystem.out.println(count);')),
    69: Q('A', 'Jako znak końca wybrano 0, a prawdziwe zadania też mogą mieć wartość 0. Co grozi?', ['Konsument skończy za wcześnie', 'Bufor odrzuci zero', 'Producent się zatrzyma', 'Zadanie wykona się dwa razy'], 'Znak musi być nie do pomylenia. Dla obiektów użyj jednej stałej i porównuj przez ==.'),
    70: Q('B', 'Potok ma trzy etapy i dwa bufory. Co robi środkowy etap po odebraniu END?', ['Kończy i nic nie mówi', 'Przekazuje END dalej i kończy', 'Wkłada END z powrotem do pierwszego bufora', 'Czyści drugi bufor'], 'Bez przekazania ostatni etap czekałby zawsze.'),
    71: Q('A', 'Spotkanie dwóch wątków powtarza się. Po co numer rundy oprócz licznika?', ['Licznik jest zerowany, zanim śpiący go sprawdzi', 'Do ładniejszego wydruku', 'Bo licznik nie może przekroczyć 1', 'Żeby nie używać synchronized'], 'Obudzony zobaczyłby licznik 0 i zasnął znowu. Zmiana numeru rundy zostaje.'),
    72: Q('A', 'Która gotowa klasa robi takie powtarzalne spotkania?', ['CyclicBarrier', 'CountDownLatch', 'AtomicInteger', 'BlockingQueue'], 'CountDownLatch działa raz, bo jego licznika nie da się ustawić od nowa.'),
    73: Q('B', 'W zrzucie wątków widać „WAITING (on object monitor)” w Object.wait(). Co to znaczy?', ['Wątek liczy coś długo', 'Wątek śpi i czeka na sygnał', 'Wątek czeka na wejście do bloku', 'Wątek się zakończył'], 'Szukaj, kto miał wywołać notifyAll() i czemu tego nie zrobił.'),
    74: Q('B', 'Pracownicy puli w WAITING na pustej kolejce. Czy to błąd?', ['Tak, zakleszczenie', 'Nie, po prostu nie mają zadań', 'Tak, trzeba ich przerwać', 'Nie, ale zużywają cały procesor'], 'To normalny stan bezczynnej puli. Śpiący wątek nie zajmuje procesora.'),
    75: Q('B', 'Czy Thread.sleep(100) w teście wystarczy, żeby drugi wątek na pewno już czekał?', ['Tak, zawsze', 'Zwykle tak, ale bez gwarancji', 'Nie, sleep() budzi wątki', 'Tak, jeśli to wątek daemon'], 'Poprawny kod nie może od tego zależeć. Pole z warunkiem działa przy każdej kolejności.'),
    76: Q('B', 'Licznik rośnie do 100, a czekający potrzebuje progu 50. Kiedy wystarczy obudzić?', ['Przy każdej zmianie, inaczej to błąd', 'Raz, gdy licznik osiąga 50', 'Dopiero przy 100', 'Przed pierwszą zmianą'], 'Wcześniejsze pobudki są zbędne, bo warunek nadal byłby fałszywy.'),
    77: Q('D', 'Dwa wątki czekają na różne progi: 50 i 80. Budzisz tylko przy 50. Co się stanie?', ['Oba ruszą przy 50', 'Żaden nie ruszy', 'Oba ruszą przy 80', 'Drugi zaśnie znowu i już nie wstanie'], 'Budzić trzeba przy każdej zmianie, która może spełnić czyjś warunek.'),
    78: Q('A', 'Co wypisze:', ['5', '0', '4', 'różnie'], 'Czekający może budzić się wiele razy, ale wychodzi z pętli dopiero przy 5.', M('static int count;\nstatic final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    for (int i = 0; i < 5; i++) {\n        synchronized (LOCK) {\n            count++;\n            LOCK.notifyAll();\n        }\n    }\n});\nsynchronized (LOCK) {\n    thread.start();\n    while (count < 5) LOCK.wait();\n    System.out.println(count);\n}')),
    79: Q('A', 'W kodzie wyżej wątek startuje, gdy main trzyma blokadę. Czemu się nie zatną?', ['wait() oddaje blokadę', 'Wątek ma własną kopię LOCK', 'main kończy blok przed startem', 'count jest polem static'], 'Wątek czeka na wejście, a main wpuszcza go, gdy sam zasypia.'),
    80: Q('D', 'Budzący woła notifyAll(), a potem w tym samym bloku robi sleep(2000). Co z obudzonymi?', ['Ruszają od razu', 'Zasypiają na nowo', 'Dostają wyjątek', 'Czekają te 2 sekundy na blokadę'], 'notifyAll() powinno być blisko końca bloku, a długa praca poza nim.'),
    81: Q('C', 'W jakim stanie jest wątek obudzony, który czeka jeszcze na blokadę?', ['WAITING', 'TERMINATED', 'BLOCKED', 'NEW'], 'Już nie czeka na sygnał, tylko na wejście, tak jak każdy inny przed zajętym blokiem.'),
    82: Q('B', 'Czy wątek może odczytać warunek bez blokady, tuż przed synchronized?', ['Tak, i to wystarczy', 'Może, ale decyduje sprawdzenie w bloku', 'Nie, kod się nie skompiluje', 'Tak, jeśli warunek jest typu int'], 'Między odczytem a wejściem do bloku stan może się zmienić.'),
    83: Q('B', 'Pula ma 3 połączenia, a czwarty wątek prosi o kolejne. Co robi borrow() z wait()?', ['Zwraca null', 'Czeka, aż ktoś odda połączenie', 'Tworzy czwarte połączenie', 'Zabiera połączenie innemu wątkowi'], 'giveBack() dodaje połączenie i budzi czekających. Lepiej dodać też limit czasu.'),
    84: Q('C', 'Wątek nie oddał połączenia do puli po wyjątku. Co się stanie po kilku takich błędach?', ['Pula sama utworzy nowe', 'Połączenia wrócą po minucie', 'Wszyscy będą czekać w wait()', 'Wyjątek obudzi czekających'], 'Oddawaj w finally albo przez try-with-resources.'),
    85: Q('C', 'Co wypisze:', ['wait działa', 'nic', 'IllegalMonitorStateException', 'InterruptedException'], 'Program trzyma blokadę a, więc na b nie wolno mu czekać, nawet przez 10 ms.', M('', 'Object a = new Object(), b = new Object();\nsynchronized (a) {\n    try {\n        b.wait(10);\n        System.out.println("wait działa");\n    } catch (IllegalMonitorStateException e) {\n        System.out.println(e.getClass().getSimpleName());\n    }\n}')),
    86: Q('D', 'W metodzie synchronized obiektu Buffer wołasz lock.wait(), gdzie lock to inne pole. Co jest nie tak?', ['Nic, jeden obiekt drugiego nie dotyczy', 'lock musi być static', 'Brakuje notify()', 'Metoda trzyma this, a nie lock'], 'Zdecyduj się na jedno: metody synchronized i wait() albo bloki na lock i lock.wait().'),
    87: Q('A', 'Czemu thread.wait() na obiekcie typu Thread to zły pomysł?', ['Klasa Thread sama używa tej blokady w join()', 'Thread nie ma metody wait()', 'Zatrzymuje wtedy ten wątek', 'Działa tylko dla wątków daemon'], 'Koniec wątku woła na nim notifyAll(). Zakłócisz join() albo dostaniesz obce pobudki.'),
    88: Q('C', 'Dwa wątki wołają naraz notifyAll() na tym samym obiekcie. Co się stanie?', ['Oba zasną', 'Czekający ruszą dwa razy', 'Zrobią to po kolei, bo potrzebują blokady', 'Jeden z nich dostanie wyjątek'], 'Drugi wywoła je dopiero po wyjściu pierwszego z bloku.'),
    89: Q('D', 'Producent sprawdza warunek „pełny” przez if i czeka. Co grozi po pobudce?', ['Zgubi swój element', 'Wyczyści bufor', 'Zaśnie na zawsze', 'Włoży element ponad limit'], 'Miejsce mógł już zająć inny producent. Dlatego także tu potrzebne jest while.'),
    90: Q('B', 'Jak najlepiej sprawdzić własny bufor?', ['Jednym put() i jednym take()', 'Wieloma wątkami, sumą i limitem czasu testu', 'Przeczytać kod dwa razy', 'Uruchomić go na szybszym komputerze'], 'Suma wykryje zgubione elementy, a limit czasu wykryje zawieszenie.'),
    91: Q('B', 'Po co w teście join(5000) zamiast join()?', ['Wątek dostanie więcej pamięci', 'Test nie zawiśnie, gdy kod ma błąd', 'Wątek będzie działał dokładnie 5 s', 'join() nie działa w testach'], 'Potem sprawdź isAlive(). Jeśli wątek nadal żyje, test ma się nie udać.'),
    92: Q('A', 'Co wypisze:', ['[1, 2, 3]', '[3, 2, 1]', '[1, 3, 2]', 'różnie'], 'Kolejka oddaje elementy w kolejności wkładania, a producent jest jeden.', M('', 'var queue = new java.util.concurrent.ArrayBlockingQueue<Integer>(1);\nnew Thread(() -> {\n    try {\n        for (int i = 1; i <= 3; i++) queue.put(i);\n    } catch (InterruptedException e) {\n    }\n}).start();\nList<Integer> taken = new ArrayList<>();\nfor (int i = 0; i < 3; i++) taken.add(queue.take());\nSystem.out.println(taken);')),
    93: Q('D', 'Dwóch producentów wkłada zadania do jednego bufora. Co wiadomo o kolejności?', ['Najpierw wszystkie zadania pierwszego', 'Zawsze na zmianę', 'Według wartości zadań', 'Zachowana jest tylko w obrębie jednego producenta'], 'Zadania różnych producentów mieszają się dowolnie.'),
    94: Q('B', 'Bufor używa PriorityQueue. Konsument działa równolegle z producentem. Czy dostanie liczby rosnąco?', ['Tak, zawsze', 'Nie, mniejsza może przyjść później', 'Tak, jeśli bufor ma jedno miejsce', 'Nie, PriorityQueue miesza losowo'], 'Zabiera najmniejszą z tych, które są w buforze w tej chwili.'),
    95: Q('A', 'Dlaczego większy bufor bywa szybszy od bufora na 1 miejsce?', ['Wątki rzadziej zasypiają i się budzą', 'Zadania stają się krótsze', 'Blokada przestaje być potrzebna', 'Producent wykonuje część zadań konsumenta'], 'Usypianie i budzenie kosztuje mikrosekundy. Większy bufor nie pomoże jednak, gdy konsument jest stale za wolny.'),
    96: Q('C', 'Czy wątek wirtualny może używać wait()?', ['Nie, rzuci wyjątek', 'Tak, ale wait() od razu wraca', 'Tak, działa tak samo', 'Nie, wątki wirtualne nie mają stanów'], 'Od Javy 24 czekanie w wait() nie zajmuje też zwykle wątku systemowego pod spodem.'),
    97: Q('D', 'Recenzja: catch (InterruptedException e) { } w pętli z wait(). Co napiszesz?', ['„Dobrze, wyjątek nie przeszkadza”', '„Dodaj sleep() w catch”', '„Zmień wait() na notify()”', '„Tego wątku nie da się teraz zatrzymać”'], 'Pętla połyka prośbę i znów zasypia. Przekaż wyjątek dalej.'),
    98: Q('A', 'Który zapis jest poprawny?', ['synchronized (lock) { while (!ready) lock.wait(); }', 'while (!ready) { synchronized (lock) { lock.wait(); } }', 'synchronized (lock) { if (!ready) lock.wait(); }', 'synchronized (lock) { while (!ready) wait(); }'], 'Sprawdzenie i czekanie są w jednym bloku, w pętli i na tym samym obiekcie.'),
    99: Q('A', 'Co musi mieć budzący?', ['Tę samą blokadę i zmieniony warunek', 'Wyższy priorytet niż czekający', 'Odnośnik do czekającego wątku', 'Pewność, że ktoś już czeka'], 'Nie musi wiedzieć, kto czeka ani czy w ogóle ktoś czeka.'),
    100: Q('B', 'Które zdanie najlepiej podsumowuje lekcję?', ['Zamiast warunku wystarczy sam sygnał', 'Czekaj w pętli, zmieniaj warunek pod blokadą, budź wszystkich', 'wait() trzyma blokadę, a sleep() ją oddaje', 'Własne wait() jest lepsze niż BlockingQueue'], 'Ten wzorzec jest zawsze taki sam. W nowym kodzie zwykle ukrywa go gotowa klasa.'),
  },
  grafiki: [
    { plik: 'q-zgubiony', pytania: [31, 33, 13], svg: ['przeplyw', { title: 'Zgubiony sygnał',
      alt: 'A sprawdza, że nie gotowe. B ustawia ready i woła notify. A zasypia i nikt go nie obudzi.',
      steps: [{ code: 'A: if (!ready)', lines: ['jeszcze nie,', 'będę czekać'], tone: 'net' }, { code: 'B: notify()', lines: ['ready = true,', 'nikt nie śpi'], tone: 'host' }, { code: 'A: wait()', lines: ['śpi', 'na zawsze'], tone: 'no' }],
      note: 'Sprawdzenie i wait() w jednym bloku nie zostawiają tej przerwy.' }] },
    { plik: 'q-notify', pytania: [7, 21, 60, 44], svg: ['przeplyw', { title: 'notify() trafia do niewłaściwego',
      alt: 'Producent 1 zapełnia bufor i woła notify, budzi producenta 2, ten widzi pełny bufor i zasypia, konsument śpi dalej.',
      steps: [{ code: 'producent 1', lines: ['bufor pełny,', 'notify()'], tone: 'net' }, { code: 'producent 2', lines: ['obudzony,', 'nadal pełny'], tone: 'host' }, { code: 'producent 2', lines: ['zasypia'], tone: 'vio' }, { code: 'konsument', lines: ['nie dostał', 'sygnału'], tone: 'no' }],
      note: 'notifyAll() obudziłby też konsumenta.' }] },
    { plik: 'q-if', pytania: [6, 53, 89], svg: ['przeplyw', { title: 'Czemu if to za mało?',
      alt: 'Jest jeden element, budzą się K1 i K2, K1 zabiera, K2 bez ponownego sprawdzenia sięga do pustej kolejki.',
      steps: [{ code: 'put(1)', lines: ['jeden element,', 'notifyAll()'], tone: 'net' }, { code: 'K1', lines: ['wchodzi,', 'zabiera'], tone: 'ok' }, { code: 'K2 z if', lines: ['wchodzi,', 'nie sprawdza'], tone: 'host' }, { code: 'remove()', lines: ['pusta kolejka,', 'wyjątek'], tone: 'no' }],
      note: 'Z while K2 zobaczyłby pustą kolejkę i zasnął.' }] },
    { plik: 'q-sen', pytania: [2, 28, 29, 81], svg: ['warstwy', { title: 'Kto trzyma blokadę, gdy czeka?',
      alt: 'sleep trzyma, wait oddaje swoją, przed blokiem nie ma jej wcale.',
      rows: [{ name: 'sleep(100)', desc: 'śpi w bloku, stan TIMED_WAITING', tag: 'trzyma', tone: 'no' }, { name: 'lock.wait()', desc: 'śpi, stan WAITING', tag: 'oddaje lock', tone: 'ok' }, { name: 'po notify()', desc: 'czeka na wejście, stan BLOCKED', tag: 'jeszcze nie ma', tone: 'host' }], note: 'wait() oddaje tylko blokadę obiektu, na którym je wywołano.' }] },
    { plik: 'q-klasy', pytania: [39, 40, 41, 72], svg: ['warstwy', { title: 'Co zamiast własnego wait()?',
      alt: 'Zadania BlockingQueue, koniec prac CountDownLatch, spotkania CyclicBarrier, kilka warunków Condition.',
      rows: [{ name: 'BlockingQueue', desc: 'przekazywanie zadań między wątkami', tag: 'put, take', tone: 'ok' }, { name: 'CountDownLatch', desc: 'czekanie na koniec kilku prac', tag: 'raz', tone: 'net' }, { name: 'CyclicBarrier', desc: 'spotkanie wątków w każdej rundzie', tag: 'wiele razy', tone: 'host' }, { name: 'Condition', desc: 'osobne poczekalnie na jednej blokadzie', tag: 'z Lock', tone: 'vio' }], note: 'W środku działa ta sama zasada: warunek, sen, pobudka.' }] },
  ],
};
