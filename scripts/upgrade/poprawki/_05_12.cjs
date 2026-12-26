// 05/12 Monitor
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const REP = `static void repeat(int times, Runnable task) {
    for (int i = 0; i < times; i++) task.run();
}

`;
const S = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const WORK = S + `static void work(Object monitor, long millis) {
    synchronized (monitor) {
        sleep(millis);
    }
}

`;
const ALL = `static long runAll(Runnable... tasks) throws InterruptedException {
    long start = System.nanoTime();
    Thread[] threads = new Thread[tasks.length];
    for (int i = 0; i < tasks.length; i++) {
        threads[i] = new Thread(tasks[i], "w" + (i + 1));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - start) / 1_000_000; // czas w ms
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już `synchronized`. Teraz zobaczysz, co kryje się pod spodem: monitor. Dzięki temu przeczytasz zrzut wątków i znajdziesz przyczynę programu, który stanął.' },
    { naglowek: 'Czym jest monitor', nowyNaglowek: 'Monitor', tekst: 'Każdy obiekt w Javie ma monitor. Składa się on z trzech części:\n\n- właściciela, czyli wątku, który jest w środku,\n- licznika wejść tego wątku,\n- dwóch grup czekających: na wejście i na sygnał `notify()`.' },
    { naglowek: 'Monitor jako niewidoczny klucz przypisany do każdego przedmiotu', nowyNaglowek: 'Gabinet i dwie poczekalnie', tekst: 'W gabinecie jest jeden pacjent. W pierwszej poczekalni siedzą ci, którzy chcą wejść. W drugiej ci, którzy już byli, ale czekają na wyniki. Gdy wyniki przyjdą, wracają do pierwszej poczekalni i znów czekają na wejście.' },
    { naglowek: 'Relacja monitor a synchronized', nowyNaglowek: 'Co robi kompilator?', tekst: 'Polecenie `javap -c` pokazuje, że blok `synchronized` to wejście do monitora i dwa wyjścia:', kod: `monitorenter      // zajmij monitor obiektu
  ... treść bloku
monitorexit       // zwykłe wyjście
  ...
monitorexit       // wyjście po wyjątku
athrow
// Metoda synchronized ma zamiast tego znacznik ACC_SYNCHRONIZED`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga wątku przez monitor',
      alt: 'Czeka na wejście w stanie BLOCKED, jest w środku, wait przenosi go do czekających na sygnał, notify zwraca do kolejki wejścia.',
      steps: [{ code: 'wejście', lines: ['zajęty:', 'BLOCKED'], tone: 'host' }, { code: 'w środku', lines: ['właściciel,', 'jeden wątek'], tone: 'ok' }, { code: 'wait()', lines: ['oddaje monitor,', 'WAITING'], tone: 'vio' }, { code: 'notify()', lines: ['wraca do', 'kolejki wejścia'], tone: 'host' }],
      note: 'wait() jest potrzebne rzadko. Zwykle wątek po prostu wychodzi z bloku.' }] } },
    { naglowek: 'Różne obiekty = różne monitory = brak blokowania', nowyNaglowek: 'Dwa obiekty, dwa monitory', tekst: 'Każdy wątek zajmuje inny monitor, więc pracują równocześnie:', kod: `Object x = new Object(), y = new Object();

new Thread(() -> work(x, 300)).start();
new Thread(() -> work(y, 300)).start();
// razem około 300 ms` },
    { naglowek: 'Ten sam obiekt = ten sam monitor = blokowanie sekwencyjne', nowyNaglowek: 'Praktyka: kto trzyma monitor?', tekst: 'Program może sam zapytać, na kogo czeka wątek. To samo znajdziesz w zrzucie z `jstack`:', kod: `ThreadInfo info = ManagementFactory.getThreadMXBean()
        .getThreadInfo(waiting.threadId());

System.out.println(info.getThreadState());   // BLOCKED
System.out.println(info.getLockOwnerName()); // nazwa właściciela` },
    { naglowek: 'Co dzieje się, gdy wątek napotyka synchronized', nowyNaglowek: 'Jak czytać zrzut wątków?', tekst: '1. Znajdź numer procesu: `jps`.\n2. Zrób zrzut: `jstack NUMER`.\n3. Szukaj `BLOCKED` i wiersza `waiting to lock <0x...>`.\n4. Znajdź wątek z `locked` i tym samym adresem. To właściciel.\n5. Zobacz, co on robi. Na dole `jstack` sam wypisze znalezione zakleszczenia.', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co znaczą wiersze w jstack?',
      alt: 'waiting to lock czeka na wejście, locked trzyma monitor, waiting on czeka na notify, deadlock zakleszczenie.',
      rows: [{ name: 'waiting to lock', desc: 'chce wejść, ale monitor jest zajęty', tag: 'BLOCKED', tone: 'host' }, { name: 'locked', desc: 'trzyma ten monitor', tag: 'właściciel', tone: 'ok' }, { name: 'waiting on', desc: 'wywołał wait() i czeka na sygnał', tag: 'WAITING', tone: 'vio' }, { name: 'Found deadlock', desc: 'wątki czekają na siebie w kółko', tag: 'zakleszczenie', tone: 'no' }], note: 'Ten sam adres <0x...> znaczy: ten sam obiekt.' }] } },
    { naglowek: 'Monitor jest reentrant', nowyNaglowek: 'Licznik wejść', tekst: 'Właściciel może wejść do swojego monitora ponownie. Każde wejście zwiększa licznik, każde wyjście go zmniejsza. Monitor jest wolny dopiero przy zerze.\n\nBez tego metoda `synchronized` nie mogłaby wywołać drugiej metody `synchronized` tego samego obiektu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Aplikacja przestała odpowiadać: robisz zrzut wątków i szukasz właściciela.\n- Dwa niezwiązane fragmenty programu dziwnie na siebie czekają.\n- Trzeba wybrać, ile blokad ma mieć klasa.\n- Czytanie starszego kodu z `wait()` i `notify()`.' },
    { naglowek: 'Pułapka: synchronizowanie się na obiekcie „przypadkowym”', nowyNaglowek: 'Pułapki', tekst: '- Napisy z kodu i małe liczby `Integer` (od -128 do 127) to wspólne obiekty.\n- Java nie obiecuje, że pierwszy czekający wejdzie pierwszy.\n- Dwa monitory zajmowane w różnej kolejności grożą zakleszczeniem.\n- `wait()` i `notify()` poza blokiem tego monitora rzucają `IllegalMonitorStateException`.' },
    { naglowek: 'Synchronizowanie na współdzielonym literale', nowyNaglowek: 'Źle: wspólny obiekt', tekst: 'Dwie klasy nie wiedzą o sobie, a mają jeden monitor:', kod: `class Orders {
    private final Integer lock = 100; // obiekt z pamięci podręcznej
}

class Mails {
    private final Integer lock = 100; // ten sam obiekt!
}` },
    { naglowek: 'Naprawa: dedykowany, prywatny obiekt blokady', nowyNaglowek: 'Dobrze: własny obiekt', tekst: '`new Object()` zawsze tworzy nowy obiekt z własnym monitorem:', kod: `class Orders {
    private final Object lock = new Object();
}

class Mails {
    private final Object lock = new Object();
}` },
    { naglowek: 'Kiedy myśleć wprost o monitorach', nowyNaglowek: 'Kiedy o tym myśleć?', tekst: 'Na co dzień wystarczy `synchronized`. O monitorach myśl, gdy program stoi, gdy czytasz zrzut wątków i gdy jeden wątek musi czekać na sygnał od drugiego. W nowym kodzie do sygnałów zwykle wystarczy `BlockingQueue` lub `CountDownLatch`.' },
    { naglowek: 'Podsumowanie', tekst: 'Monitor ma każdy obiekt: właściciela, licznik wejść i dwie grupy czekających. Ten sam obiekt to ten sam monitor, więc wątki czekają. Właściciel może wejść ponownie. W zrzucie wątków szukaj pary `waiting to lock` i `locked` z tym samym adresem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dwa wątki zajmują dwa różne monitory i śpią po 300 ms. Zmierz czas całości. Napisz pomocniczą metodę work(monitor, ms).', hint: 'Różne obiekty to różne monitory, więc wyjdzie około 300 ms.', solution: WORK + ALL + main(`Object a = new Object(), b = new Object();
System.out.println(runAll(() -> work(a, 300), () -> work(b, 300)) + " ms"); // około 300`) },
    2: { prompt: 'Zrób to samo z jednym wspólnym monitorem. Wypisz też stan drugiego wątku, gdy czeka.', hint: 'Sprawdź stan po 100 ms od startu. Całość potrwa około 600 ms.', solution: WORK + main(`Object monitor = new Object();
Thread first = new Thread(() -> work(monitor, 300));
Thread second = new Thread(() -> work(monitor, 300));
long start = System.nanoTime();
first.start();
sleep(50); // pierwszy na pewno jest w środku
second.start();
sleep(50);
System.out.println(second.getState()); // BLOCKED
first.join();
second.join();
System.out.println((System.nanoTime() - start) / 1_000_000 + " ms"); // około 600`) },
    3: { prompt: 'Metoda a() i b() są synchronized, a() woła b(). Pokaż przez Thread.holdsLock(this), że monitor jest nasz w obu metodach i nadal po powrocie z b().', hint: 'Wyjście z b() tylko zmniejsza licznik wejść.', solution: `static class Service {
    synchronized void a() {
        System.out.println("w a():     " + Thread.holdsLock(this));
        b();
        System.out.println("po b():    " + Thread.holdsLock(this));
    }

    synchronized void b() {
        System.out.println("w b():     " + Thread.holdsLock(this));
    }
}

` + main(`Service service = new Service();
service.a(); // trzy razy true
System.out.println("po a():    " + Thread.holdsLock(service)); // false`, '') },
    4: { prompt: 'Trzy wątki śpią po 200 ms pod blokadą. Zmierz czas dla 1, 2 i 3 różnych monitorów.', hint: 'Wątek i używa monitora i % liczba. Liczy się najdłuższa kolejka.', solution: WORK + ALL + main(`for (int count = 1; count <= 3; count++) {
    Object[] monitors = new Object[count];
    for (int i = 0; i < count; i++) monitors[i] = new Object();
    Runnable[] tasks = new Runnable[3];
    for (int i = 0; i < 3; i++) {
        Object monitor = monitors[i % count];
        tasks[i] = () -> work(monitor, 200);
    }
    System.out.println("monitorów " + count + ": " + runAll(tasks) + " ms"); // około 600, 400, 200
}`) },
    5: { prompt: 'Zrób celowe zakleszczenie dwóch wątków daemon i wykryj je programem przez ThreadMXBean. Wypisz, kto na kogo czeka.', hint: 'CountDownLatch(2) sprawi, że oba najpierw zajmą swój monitor. Potem findDeadlockedThreads().', solution: imp('lang.management.ManagementFactory', 'lang.management.ThreadInfo', 'lang.management.ThreadMXBean', 'util.concurrent.CountDownLatch') + `static void lockBoth(Object first, Object second, CountDownLatch ready) {
    synchronized (first) {
        ready.countDown();
        try {
            ready.await(); // czekaj, aż drugi wątek zajmie swój monitor
        } catch (InterruptedException e) {
            return;
        }
        synchronized (second) {
            System.out.println("tu nikt nie dojdzie");
        }
    }
}

` + main(`Object a = new Object(), b = new Object();
CountDownLatch ready = new CountDownLatch(2);
Thread one = new Thread(() -> lockBoth(a, b, ready), "jeden");
Thread two = new Thread(() -> lockBoth(b, a, ready), "dwa");
one.setDaemon(true); // dzięki temu program i tak się skończy
two.setDaemon(true);
one.start();
two.start();
Thread.sleep(200);
ThreadMXBean bean = ManagementFactory.getThreadMXBean();
long[] ids = bean.findDeadlockedThreads(); // null, gdy nie ma zakleszczenia
if (ids == null) {
    System.out.println("brak zakleszczenia");
} else {
    for (ThreadInfo info : bean.getThreadInfo(ids)) {
        System.out.println(info.getThreadName() + " czeka na: " + info.getLockOwnerName());
    }
}`) },
    6: { prompt: 'Wątek wchodzi do tego samego monitora dwa razy, wychodzi z wewnętrznego bloku i śpi 200 ms. Pokaż pomiarem, że drugi wątek wejdzie dopiero po wyjściu z zewnętrznego.', hint: 'Drugi wątek mierzy czas od startu do wejścia.', solution: S + `static final Object MONITOR = new Object();

` + main(`Thread owner = new Thread(() -> {
    synchronized (MONITOR) {
        synchronized (MONITOR) {
            System.out.println("w środku dwa razy");
        }
        sleep(200); // licznik wejść to nadal 1
    }
});
owner.start();
sleep(50);
long start = System.nanoTime();
synchronized (MONITOR) {
    System.out.println("main wszedł po ms: " + (System.nanoTime() - start) / 1_000_000); // około 150
}
owner.join();`) },
    7: { prompt: 'Dwa liczniki mają osobne monitory. Dwa wątki zwiększają każdy swój po 1 000 000 razy. Sprawdź wyniki. Potem niech oba wątki zwiększają oba liczniki.', hint: 'Każdego licznika pilnuje jego własny monitor, bez względu na to, który wątek go używa.', solution: ALL + REP + `static class Counter {
    private int value;

    synchronized void increment() {
        value++;
    }

    synchronized int value() {
        return value;
    }
}

` + main(`Counter a = new Counter(), b = new Counter();
runAll(() -> repeat(1_000_000, () -> a.increment()), () -> repeat(1_000_000, () -> b.increment()));
System.out.println(a.value() + " " + b.value()); // 1000000 1000000
Runnable both = () -> repeat(1_000_000, () -> {
    a.increment();
    b.increment();
});
runAll(both, both);
System.out.println(a.value() + " " + b.value()); // 3000000 3000000`) },
    8: { prompt: 'Metoda synchronized doWork() śpi 200 ms. Zmierz trzy sytuacje: dwa obiekty, jeden obiekt oraz jeden obiekt z drugą metodą bez synchronized.', hint: 'Metoda bez synchronized w ogóle nie pyta o monitor.', solution: S + ALL + `static class Worker {
    synchronized void doWork() {
        sleep(200);
    }

    void free() {
        sleep(200);
    }
}

` + main(`Worker a = new Worker(), b = new Worker();
System.out.println("dwa obiekty:   " + runAll(() -> a.doWork(), () -> b.doWork()) + " ms"); // około 200
System.out.println("jeden obiekt:  " + runAll(() -> a.doWork(), () -> a.doWork()) + " ms"); // około 400
System.out.println("bez monitora:  " + runAll(() -> a.doWork(), () -> a.free()) + " ms");   // około 200`) },
    9: { prompt: 'Jeden wątek wchodzi do monitora A, a w środku do B. Wypisz, które monitory trzyma na każdym etapie.', hint: 'Metoda pomocnicza show() z dwoma wywołaniami Thread.holdsLock().', solution: `static final Object A = new Object(), B = new Object();

static void show(String where) {
    System.out.printf("%-10s A: %-5s B: %s%n", where, Thread.holdsLock(A), Thread.holdsLock(B));
}

` + main(`show("przed");       // false false
synchronized (A) {
    show("w A");     // true  false
    synchronized (B) {
        show("w B"); // true  true
    }
    show("po B");    // true  false
}
show("po A");        // false false`, '') },
    10: { prompt: 'Uruchom wątek, który trzyma monitor, i drugi, który na niego czeka. Odczytaj z programu stan drugiego i nazwę właściciela monitora.', hint: 'ManagementFactory.getThreadMXBean().getThreadInfo(thread.threadId()).', solution: imp('lang.management.ManagementFactory', 'lang.management.ThreadInfo') + WORK + main(`Object monitor = new Object();
Thread owner = new Thread(() -> work(monitor, 400), "raport");
Thread waiting = new Thread(() -> work(monitor, 1), "klient");
owner.start();
sleep(50);
waiting.start();
sleep(50);
ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiting.threadId());
System.out.println(info.getThreadName() + ": " + info.getThreadState()); // klient: BLOCKED
System.out.println("czeka na: " + info.getLockOwnerName());               // raport
owner.join();
waiting.join();`) },
    11: { prompt: 'Cztery drukarki to cztery monitory, 8 wątków drukuje po 50 ms. Zapisz początek i koniec każdego wydruku i sprawdź, że na jednej drukarce nic się nie nakłada.', hint: 'Czas zapisuj wewnątrz monitora drukarki. Listę wpisów chroń osobno.', solution: imp('util.ArrayList', 'util.Collections', 'util.List') + S + ALL + `record Print(int printer, long start, long end) {
    boolean overlaps(Print other) {
        return printer == other.printer && start < other.end && other.start < end;
    }
}

` + main(`Object[] printers = {new Object(), new Object(), new Object(), new Object()};
List<Print> prints = Collections.synchronizedList(new ArrayList<>());
Runnable[] tasks = new Runnable[8];
for (int i = 0; i < tasks.length; i++) {
    int printer = i * 3 % 4;
    tasks[i] = () -> {
        synchronized (printers[printer]) {
            long start = System.nanoTime();
            sleep(50);
            prints.add(new Print(printer, start, System.nanoTime()));
        }
    };
}
long time = runAll(tasks);
int bad = 0;
for (int i = 0; i < prints.size(); i++) {
    for (int j = i + 1; j < prints.size(); j++) {
        if (prints.get(i).overlaps(prints.get(j))) bad++;
    }
}
System.out.println("wydruków " + prints.size() + ", nakładek " + bad + ", ms: " + time); // 8, 0, około 100`) },
    12: { prompt: 'Napisz metodę synchronized, która woła samą siebie do głębokości 5. Wypisz głębokość i pokaż, że po wszystkim monitor jest wolny dla innego wątku.', hint: 'Każde wywołanie to kolejne wejście tego samego wątku. Potem uruchom drugi wątek i poczekaj przez join().', solution: `static class Nested {
    synchronized int enter(int depth) {
        if (depth == 5) return depth;
        return enter(depth + 1);
    }
}

` + main(`Nested nested = new Nested();
System.out.println("głębokość: " + nested.enter(1)); // 5
Thread other = new Thread(() -> System.out.println("inny wątek też wszedł: " + nested.enter(1)));
other.start();
other.join();`) },
    13: { prompt: 'Dwa wątki po 1000 razy zajmują monitory A i B, zawsze w tej samej kolejności. Pokaż, że kończą pracę. W komentarzu napisz, co by się stało przy różnej kolejności.', hint: 'join(5000) i isAlive() pokażą, czy wątek utknął.', solution: `static final Object A = new Object(), B = new Object();
static int count;

static void both() {
    synchronized (A) {
        synchronized (B) {
            count++;
        }
    }
}

` + main(`Runnable task = () -> {
    for (int i = 0; i < 1000; i++) both();
};
Thread one = new Thread(task), two = new Thread(task);
one.start();
two.start();
one.join(5000);
two.join(5000);
System.out.println("utknęły: " + (one.isAlive() || two.isAlive()) + ", licznik " + count); // false, 2000
// Gdyby jeden brał A, B, a drugi B, A, każdy mógłby trzymać jeden monitor i czekać na drugi.`) },
    14: { prompt: 'Osiem wątków zwiększa cztery liczniki: wątek i używa licznika i % 4. Każdy licznik ma swój monitor. Sprawdź sumę i to, że każdy ma tyle samo.', hint: 'Na każdy licznik przypadają dwa wątki.', solution: ALL + `static class Counter {
    private int value;

    synchronized void increment() {
        value++;
    }

    synchronized int value() {
        return value;
    }
}

` + main(`Counter[] counters = new Counter[4];
for (int i = 0; i < 4; i++) counters[i] = new Counter();
Runnable[] tasks = new Runnable[8];
for (int i = 0; i < tasks.length; i++) {
    Counter counter = counters[i % 4];
    tasks[i] = () -> {
        for (int j = 0; j < 100_000; j++) counter.increment();
    };
}
runAll(tasks);
int sum = 0;
for (Counter counter : counters) {
    System.out.print(counter.value() + " "); // 200000 każdy
    sum += counter.value();
}
System.out.println("razem " + sum); // 800000`) },
    15: { prompt: 'Cztery wątki śpią po 100 ms pod blokadą. Zmierz czas z czterema monitorami i z jednym. Wypisz, ile razy jest wolniej.', hint: 'Podziel czasy jako double. Wyjdzie blisko 4.', solution: 'import java.util.Locale;\n\n' + WORK + ALL + main(`Object shared = new Object();
Runnable[] separate = new Runnable[4], common = new Runnable[4];
for (int i = 0; i < 4; i++) {
    Object own = new Object();
    separate[i] = () -> work(own, 100);
    common[i] = () -> work(shared, 100);
}
long fast = runAll(separate), slow = runAll(common);
System.out.println("osobne " + fast + " ms, wspólny " + slow + " ms");
System.out.printf(Locale.US, "wolniej %.1f razy%n", (double) slow / fast); // około 4`) },
    16: { prompt: 'Dwa zasoby to dwa monitory, a używa ich 6 wątków. Policz, ile wątków naraz było w środku, i zapamiętaj największą liczbę. Nie może przekroczyć 2.', hint: 'Licznik aktywnych ma własny monitor. Zwiększ go po wejściu, zmniejsz przed wyjściem.', solution: S + ALL + `static final Object STATS = new Object();
static int active, maxActive;

static void use(Object resource) {
    synchronized (resource) {
        synchronized (STATS) {
            active++;
            maxActive = Math.max(maxActive, active);
        }
        sleep(30);
        synchronized (STATS) {
            active--;
        }
    }
}

` + main(`Object[] resources = {new Object(), new Object()};
Runnable[] tasks = new Runnable[6];
for (int i = 0; i < tasks.length; i++) {
    Object resource = resources[i % 2];
    tasks[i] = () -> use(resource);
}
runAll(tasks);
System.out.println("najwięcej naraz: " + maxActive + ", na końcu " + active); // 2, 0`) },
    17: { prompt: 'Portfel ma synchronized add(kwota) i addAll(kwoty...), które woła add(). Cztery wątki dodają paczki 1, 2, 3. Sprawdź, że nikt nie widzi połowy paczki.', hint: 'Saldo widziane z zewnątrz musi się dzielić przez 6.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static class Wallet {
    private int balance;

    synchronized void add(int amount) {
        balance += amount;
    }

    synchronized void addAll(int... amounts) {
        for (int amount : amounts) add(amount); // ponowne wejście, monitor cały czas nasz
    }

    synchronized int balance() {
        return balance;
    }
}

` + main(`Wallet wallet = new Wallet();
AtomicInteger bad = new AtomicInteger();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> {
        for (int j = 0; j < 50_000; j++) {
            wallet.addAll(1, 2, 3);
            if (wallet.balance() % 6 != 0) bad.incrementAndGet();
        }
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("połówek " + bad.get() + ", saldo " + wallet.balance()); // 0, 1200000`) },
    18: { prompt: 'Pokaż pomiarem, że dwa zadania blokujące na Integer 100 dzielą monitor. Sprawdź też, czy dwa obiekty Integer 100 i dwa Integer 1000 są tym samym obiektem.', hint: 'Integer a = 100 korzysta z gotowych obiektów od -128 do 127. Porównuj przez ==.', solution: WORK + ALL + main(`Integer a = 100, b = 100;
System.out.println("100:  " + (a == b)); // true, jeden obiekt
Integer c = 1000, d = 1000;
System.out.println("1000: " + (c == d)); // zwykle false
System.out.println("Integer: " + runAll(() -> work(a, 200), () -> work(b, 200)) + " ms"); // około 400
Object lockA = new Object(), lockB = new Object();
System.out.println("Object:  " + runAll(() -> work(lockA, 200), () -> work(lockB, 200)) + " ms"); // około 200`) },
    19: { prompt: 'Dwie klasy używają wspólnej blokady Locks.GLOBAL, choć nic ich nie łączy. Zmierz ich pracę naraz, a potem daj im własne blokady.', hint: 'Wyjdzie około 400 ms i około 200 ms.', solution: WORK + ALL + `static class Locks {
    static final Object GLOBAL = new Object(); // wygodne, ale łączy obce klasy
}

static class Reports {
    private final Object lock = new Object();

    void create(boolean own) {
        work(own ? lock : Locks.GLOBAL, 200);
    }
}

static class Mails {
    private final Object lock = new Object();

    void send(boolean own) {
        work(own ? lock : Locks.GLOBAL, 200);
    }
}

` + main(`Reports reports = new Reports();
Mails mails = new Mails();
System.out.println("wspólna: " + runAll(() -> reports.create(false), () -> mails.send(false)) + " ms");
System.out.println("własne:  " + runAll(() -> reports.create(true), () -> mails.send(true)) + " ms");`) },
    20: { prompt: 'Napisz dziennik zdarzeń: „w1 wchodzi do A”, „w1 wychodzi z A”. Trzy wątki używają monitorów A, A i B. Wypisz dziennik i sprawdź, że wejścia do A się nie przeplatają.', hint: 'Wpis dodawaj wewnątrz monitora. Dla A po każdym „wchodzi” musi iść „wychodzi” tego samego wątku.', solution: imp('util.ArrayList', 'util.List') + S + ALL + `record Event(String thread, String monitor, boolean enter) {
    @Override
    public String toString() {
        return thread + (enter ? " wchodzi do " : " wychodzi z ") + monitor;
    }
}

static final List<Event> LOG = new ArrayList<>();

static void log(String monitor, boolean enter) {
    synchronized (LOG) { // osobny monitor tylko dla dziennika
        LOG.add(new Event(Thread.currentThread().getName(), monitor, enter));
    }
}

static void visit(Object monitor, String name) {
    synchronized (monitor) {
        log(name, true);
        sleep(30);
        log(name, false);
    }
}

` + main(`Object a = new Object(), b = new Object();
runAll(() -> visit(a, "A"), () -> visit(a, "A"), () -> visit(b, "B"));
for (Event event : LOG) System.out.println(event);
List<Event> onlyA = LOG.stream().filter(event -> event.monitor().equals("A")).toList();
boolean correct = true;
for (int i = 0; i < onlyA.size(); i += 2) {
    Event in = onlyA.get(i), out = onlyA.get(i + 1);
    correct &= in.enter() && !out.enter() && in.thread().equals(out.thread());
}
System.out.println("A bez przeplatania: " + correct); // true`) },
    21: { prompt: 'Trzy pokoje czatu, każdy z własną listą. Po 3 wątki na pokój dodają po 1000 wiadomości. Sprawdź rozmiary i to, że nie ma wiadomości z innego pokoju.', hint: 'Wiadomość zaczyna się od nazwy pokoju. messages() zwraca kopię.', solution: imp('util.ArrayList', 'util.List') + ALL + `static class Room {
    private final List<String> messages = new ArrayList<>();

    synchronized void add(String message) {
        messages.add(message);
    }

    synchronized List<String> messages() {
        return List.copyOf(messages);
    }
}

` + main(`String[] names = {"java", "sieci", "linux"};
Room[] rooms = {new Room(), new Room(), new Room()};
Runnable[] tasks = new Runnable[9];
for (int i = 0; i < tasks.length; i++) {
    int number = i % 3;
    tasks[i] = () -> {
        for (int j = 0; j < 1000; j++) rooms[number].add(names[number] + ": " + j);
    };
}
runAll(tasks);
for (int i = 0; i < 3; i++) {
    String prefix = names[i] + ":";
    List<String> messages = rooms[i].messages();
    boolean clean = messages.stream().allMatch(message -> message.startsWith(prefix));
    System.out.println(names[i] + " " + messages.size() + " " + clean); // 3000 true
}`) },
    22: { prompt: 'Pięć kont, każde ze swoim monitorem. Przygotuj 40 000 losowych operacji, wykonaj je w 4 wątkach i porównaj salda z wykonaniem po kolei.', hint: 'Dodawanie w dowolnej kolejności daje ten sam wynik, jeśli nic nie ginie.', solution: imp('util.Random') + ALL + `record Operation(int account, int delta) { }

static class Account {
    private long balance;

    synchronized void adjust(int delta) {
        balance += delta;
    }

    synchronized long balance() {
        return balance;
    }
}

` + main(`Random random = new Random(11);
Operation[] operations = new Operation[40_000];
for (int i = 0; i < operations.length; i++) operations[i] = new Operation(random.nextInt(5), random.nextInt(-50, 51));
long[] expected = new long[5];
for (Operation operation : operations) expected[operation.account()] += operation.delta();

Account[] accounts = new Account[5];
for (int i = 0; i < 5; i++) accounts[i] = new Account();
Runnable[] tasks = new Runnable[4];
for (int i = 0; i < 4; i++) {
    int from = i * 10_000;
    tasks[i] = () -> {
        for (int j = from; j < from + 10_000; j++) accounts[operations[j].account()].adjust(operations[j].delta());
    };
}
runAll(tasks);
boolean same = true;
for (int i = 0; i < 5; i++) same &= accounts[i].balance() == expected[i];
System.out.println("salda zgodne: " + same); // true`) },
    23: { prompt: 'Budynek wpuszcza najwyżej 3 osoby, a w środku są 2 pokoje, każdy dla jednej osoby. Osiem wątków próbuje wejść raz. Nie trzymaj monitora budynku podczas pobytu w pokoju.', hint: 'enter() i leave() to krótkie metody budynku. leave() wołaj w finally.', solution: imp('util.concurrent.atomic.AtomicInteger') + S + ALL + `static class Building {
    private int inside, max;

    synchronized boolean enter() {
        if (inside == 3) return false;
        inside++;
        max = Math.max(max, inside);
        return true;
    }

    synchronized void leave() {
        inside--;
    }

    synchronized String report() {
        return "w środku " + inside + ", najwięcej " + max;
    }
}

` + main(`Building building = new Building();
Object[] rooms = {new Object(), new Object()};
AtomicInteger served = new AtomicInteger(), refused = new AtomicInteger();
Runnable[] tasks = new Runnable[8];
for (int i = 0; i < tasks.length; i++) {
    Object room = rooms[i % 2];
    tasks[i] = () -> {
        if (!building.enter()) {
            refused.incrementAndGet();
            return;
        }
        try {
            synchronized (room) { // monitor budynku jest już wolny
                sleep(20);
                served.incrementAndGet();
            }
        } finally {
            building.leave();
        }
    };
}
runAll(tasks);
System.out.println("obsłużeni i odprawieni: " + (served.get() + refused.get())); // 8
System.out.println(building.report()); // w środku 0, najwięcej 3`) },
    24: { prompt: 'Zmierz, jak rośnie czas przy jednym monitorze: 2, 4 i 8 wątków śpi po 30 ms pod blokadą. Wypisz też czas na jeden wątek.', hint: 'Całość rośnie razem z liczbą wątków, a czas na wątek zostaje podobny.', solution: WORK + ALL + main(`Object monitor = new Object();
System.out.println("wątki  razem  na wątek");
for (int count : new int[]{2, 4, 8}) {
    Runnable[] tasks = new Runnable[count];
    for (int i = 0; i < count; i++) tasks[i] = () -> work(monitor, 30);
    long time = runAll(tasks);
    System.out.printf("%5d %6d %9d%n", count, time, time / count);
}`) },
    25: { prompt: 'Zasoby mają numer id. Napisz useBoth(x, y), które zajmuje monitory zawsze od mniejszego numeru. Uruchom dwa wątki z odwrotnymi argumentami po 100 000 razy.', hint: 'Zamień argumenty miejscami, gdy x ma większy numer.', solution: `record Resource(int id) { }

static int used;

static void useBoth(Resource x, Resource y) {
    Resource first = x.id() < y.id() ? x : y;
    Resource second = first == x ? y : x;
    synchronized (first) {
        synchronized (second) {
            used++;
        }
    }
}

` + main(`Resource a = new Resource(1), b = new Resource(2);
Thread one = new Thread(() -> {
    for (int i = 0; i < 100_000; i++) useBoth(a, b);
});
Thread two = new Thread(() -> {
    for (int i = 0; i < 100_000; i++) useBoth(b, a);
});
one.start();
two.start();
one.join();
two.join();
System.out.println(used); // 200000, bez zakleszczenia`) },
    26: { prompt: 'Podziel licznik na 4 części z osobnymi monitorami: wątek zwiększa część o numerze threadId % 4, a sum() dodaje wszystkie. Porównaj czas z jednym monitorem.', hint: 'Thread.currentThread().threadId() % 4. Wynik czasu zależy od komputera.', solution: ALL + `static class SplitCounter {
    private final Object[] locks;
    private final int[] counts;

    SplitCounter(int parts) {
        locks = new Object[parts];
        counts = new int[parts * 16]; // odstęp, żeby części nie przeszkadzały sobie w pamięci procesora
        for (int i = 0; i < parts; i++) locks[i] = new Object();
    }

    void increment() {
        int part = (int) (Thread.currentThread().threadId() % locks.length);
        synchronized (locks[part]) {
            counts[part * 16]++;
        }
    }

    long sum() { // dokładna dopiero po zakończeniu wątków
        long sum = 0;
        for (int i = 0; i < locks.length; i++) {
            synchronized (locks[i]) {
                sum += counts[i * 16];
            }
        }
        return sum;
    }
}

static void test(int parts) throws InterruptedException {
    SplitCounter counter = new SplitCounter(parts);
    Runnable task = () -> {
        for (int i = 0; i < 1_000_000; i++) counter.increment();
    };
    long time = runAll(task, task, task, task);
    System.out.println("części " + parts + ": " + counter.sum() + ", " + time + " ms");
}

` + main(`test(1); // 4000000
test(4); // 4000000, zwykle szybciej
// Tak samo działa gotowy LongAdder, więc w pracy użyj jego.`) },
    27: { prompt: 'Zrób EventBus z subscribe(Runnable) i publish(). Słuchaczy wywołuj poza monitorem. Sprawdź 4 wątkami i pokaż, że słuchacz może w środku wywołać subscribe().', hint: 'W monitorze zrób tylko kopię listy: List.copyOf(listeners).', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.atomic.AtomicInteger') + ALL + `static class EventBus {
    private final List<Runnable> listeners = new ArrayList<>();

    synchronized void subscribe(Runnable listener) {
        listeners.add(listener);
    }

    synchronized int size() {
        return listeners.size();
    }

    void publish() {
        List<Runnable> copy;
        synchronized (this) {
            copy = List.copyOf(listeners);
        }
        for (Runnable listener : copy) listener.run(); // obcy kod już bez monitora
    }
}

` + main(`EventBus bus = new EventBus();
AtomicInteger calls = new AtomicInteger();
bus.subscribe(() -> calls.incrementAndGet());
bus.subscribe(() -> calls.incrementAndGet());
Runnable publisher = () -> {
    for (int i = 0; i < 1000; i++) bus.publish();
};
runAll(publisher, publisher, publisher, publisher);
System.out.println("wywołań: " + calls.get()); // 8000
bus.subscribe(() -> bus.subscribe(() -> { }));
bus.publish();
System.out.println("słuchaczy: " + bus.size()); // 4`) },
    28: { prompt: 'Jeden zachłanny wątek przez 300 ms ciągle wchodzi do monitora na 1 ms, a trzy zwykłe chcą wejść po 5 razy. Zmierz najdłuższe czekanie i porównaj z new ReentrantLock(true).', hint: 'synchronized nie obiecuje kolejki. Uczciwa blokada wpuszcza najdłużej czekającego.', solution: imp('util.concurrent.atomic.AtomicLong', 'util.concurrent.locks.ReentrantLock') + S + `interface Guard {
    void run(Runnable task);
}

static long longestWait(Guard guard) throws InterruptedException {
    AtomicLong longest = new AtomicLong();
    Thread greedy = new Thread(() -> {
        long end = System.nanoTime() + 300_000_000L;
        while (System.nanoTime() < end) guard.run(() -> sleep(1));
    });
    greedy.start();
    sleep(20);
    Thread[] others = new Thread[3];
    for (int i = 0; i < others.length; i++) {
        others[i] = new Thread(() -> {
            for (int j = 0; j < 5; j++) {
                long start = System.nanoTime();
                guard.run(() -> longest.accumulateAndGet(System.nanoTime() - start, Math::max));
            }
        });
        others[i].start();
    }
    for (Thread other : others) other.join();
    greedy.join();
    return longest.get() / 1_000_000;
}

` + main(`Object monitor = new Object();
ReentrantLock fair = new ReentrantLock(true);
System.out.println("synchronized: " + longestWait(task -> {
    synchronized (monitor) {
        task.run();
    }
}) + " ms"); // bywa długo, bez gwarancji
System.out.println("uczciwa:      " + longestWait(task -> {
    fair.lock();
    try {
        task.run();
    } finally {
        fair.unlock();
    }
}) + " ms"); // zwykle kilka ms`) },
    29: { prompt: 'Zasoby mają nazwy. Trzymaj ich blokady w ConcurrentHashMap i zrób withBoth(a, b, zadanie), które zajmuje je alfabetycznie. Uruchom 3 wątki z różnymi parami.', hint: 'computeIfAbsent(name, k -> new Object()). Nie blokuj na samych napisach.', solution: imp('util.concurrent.ConcurrentHashMap') + ALL + `static class NamedLocks {
    private final ConcurrentHashMap<String, Object> locks = new ConcurrentHashMap<>();

    private Object lock(String name) {
        return locks.computeIfAbsent(name, key -> new Object());
    }

    void withBoth(String a, String b, Runnable task) {
        String first = a.compareTo(b) <= 0 ? a : b;
        String second = first == a ? b : a;
        synchronized (lock(first)) {
            synchronized (lock(second)) { // dla tej samej nazwy to ponowne wejście
                task.run();
            }
        }
    }
}

static final int[] USES = new int[1];

` + main(`NamedLocks locks = new NamedLocks();
Runnable add = () -> USES[0]++; // każda para zawiera "baza", więc licznik jest chroniony
runAll(() -> {
    for (int i = 0; i < 50_000; i++) locks.withBoth("baza", "plik", add);
}, () -> {
    for (int i = 0; i < 50_000; i++) locks.withBoth("plik", "baza", add);
}, () -> {
    for (int i = 0; i < 50_000; i++) locks.withBoth("sieć", "baza", add);
});
System.out.println(USES[0]); // 150000`) },
    30: { prompt: 'Sala ma 20 miejsc, każde ze swoim monitorem. 8 klientów próbuje po 10 losowych miejsc. Każde miejsce może mieć jednego właściciela. Dodaj reservePair(), które bierze dwa miejsca albo żadnego.', hint: 'Parę zajmuj od mniejszego numeru. Najpierw sprawdź oba miejsca, potem zapisz.', solution: imp('util.concurrent.ThreadLocalRandom', 'util.concurrent.atomic.AtomicInteger') + ALL + `static class Seat {
    final int number;
    private String owner; // chronione monitorem miejsca

    Seat(int number) {
        this.number = number;
    }

    synchronized boolean reserve(String client) {
        if (owner != null) return false;
        owner = client;
        return true;
    }

    synchronized boolean isTaken() {
        return owner != null;
    }
}

static boolean reservePair(Seat a, Seat b, String client) {
    if (a.number == b.number) return false;
    Seat first = a.number < b.number ? a : b;
    Seat second = first == a ? b : a;
    synchronized (first) {
        synchronized (second) {
            if (first.isTaken() || second.isTaken()) return false;
            return first.reserve(client) && second.reserve(client);
        }
    }
}

` + main(`Seat[] seats = new Seat[20];
for (int i = 0; i < seats.length; i++) seats[i] = new Seat(i + 1);
AtomicInteger reserved = new AtomicInteger();
Runnable[] clients = new Runnable[8];
for (int i = 0; i < clients.length; i++) {
    String client = "klient " + (i + 1);
    boolean wantsPair = i % 2 == 0;
    clients[i] = () -> {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        for (int j = 0; j < 10; j++) {
            Seat a = seats[random.nextInt(20)], b = seats[random.nextInt(20)];
            if (wantsPair) {
                if (reservePair(a, b, client)) reserved.addAndGet(2);
            } else if (a.reserve(client)) {
                reserved.incrementAndGet();
            }
        }
    };
}
runAll(clients);
int taken = 0;
for (Seat seat : seats) if (seat.isTaken()) taken++;
System.out.println("zajęte miejsca zgodne z rezerwacjami: " + (taken == reserved.get())); // true`) },
  },
  quiz: {
    1: Q('B', 'Które obiekty w Javie mają monitor?', ['Tylko obiekty klasy Lock', 'Wszystkie', 'Tylko obiekty z metodą synchronized', 'Tylko te utworzone w wątku main'], 'Dlatego w synchronized (x) możesz podać dowolny obiekt. Najlepiej prywatny new Object().'),
    2: Q('A', 'Co robi wątek na początku bloku synchronized (x)?', ['Próbuje zająć monitor obiektu x', 'Kopiuje obiekt x do swojej pamięci', 'Zamraża pola obiektu x', 'Tworzy nowy obiekt blokady'], 'Gdy monitor jest wolny, wchodzi od razu. Gdy zajęty, czeka.'),
    3: Q('C', 'Monitor zajął inny wątek. Co się dzieje z tym, który chce wejść?', ['Dostaje wyjątek', 'Pomija blok i idzie dalej', 'Czeka w stanie BLOCKED', 'Przechodzi w stan TERMINATED'], 'Nie zużywa przy tym procesora przez cały czas. Wejdzie, gdy monitor się zwolni.'),
    4: Q('D', 'Z bloku synchronized wychodzi wyjątek. Co z monitorem?', ['Zostaje zajęty', 'Zwolni go dopiero koniec programu', 'Trzeba wywołać notify()', 'Zwalnia się sam'], 'Kompilator dodaje drugie monitorexit właśnie na taki przypadek.'),
    5: Q('D', 'Co znaczy, że monitor pozwala na ponowne wejście?', ['Każdy wątek może wejść dwa razy', 'Po wyjściu można wejść znowu', 'Dwa wątki mogą być w środku', 'Właściciel może wejść do niego jeszcze raz'], 'Dzięki temu metoda synchronized może wołać drugą na tym samym obiekcie.'),
    6: Q('A', 'Wątki blokują na dwóch różnych obiektach. Czy na siebie czekają?', ['Nie, to dwa monitory', 'Tak, jeśli obiekty są tej samej klasy', 'Tak, bo synchronized działa globalnie', 'Nie, ale tylko gdy obiekty są final'], 'Każdy obiekt ma własny monitor, niezależny od pozostałych.'),
    7: Q('C', 'Czemu nie blokować na Integer o wartości 100?', ['100 to za duża liczba', 'Integer nie ma monitora', 'Ten sam obiekt może mieć obcy kod', 'Monitor liczby zwalnia się po 100 ms'], 'Java trzyma gotowe obiekty dla liczb od -128 do 127, wspólne dla całego programu.'),
    8: Q('B', 'Jaki obiekt najlepiej nadaje się na blokadę?', ['Napis z nazwą klasy', 'private final Object lock = new Object()', 'Pole, które zmieniasz w bloku', 'Obiekt przekazany w parametrze'], 'Nikt inny go nie ma i nigdy się nie zmieni.'),
    9: Q('B', 'Pięć wątków czeka na monitor. Kto wejdzie pierwszy?', ['Zawsze najdłużej czekający', 'Java tego nie określa', 'Ten o najwyższym numerze', 'Wątek main, jeśli czeka'], 'Kolejności nie wolno zakładać. Uczciwą kolejkę daje new ReentrantLock(true).'),
    10: Q('B', 'Jedna blokada chroni licznik, o który walczy 16 wątków. Co zmniejszy kolejkę?', ['Drugi blok z tą samą blokadą', 'Podział licznika na części z osobnymi blokadami', 'Dłuższy blok synchronized', 'Więcej wątków'], 'Każda grupa wątków ma wtedy swoją część. Tak działa LongAdder.'),
    11: Q('C', 'Trzeba zająć monitory dwóch kont. Co chroni przed zakleszczeniem?', ['Najpierw konto z parametru from', 'Losowa kolejność', 'Stała kolejność, np. według numeru konta', 'sleep() między blokadami'], 'Gdy wszyscy zaczynają od tego samego konta, nie powstanie koło czekających.'),
    12: Q('C', 'Co przechowuje monitor?', ['Kopię pól obiektu', 'Listę metod synchronized', 'Właściciela, licznik wejść i czekających', 'Czas utworzenia obiektu'], 'Dane obiektu leżą osobno. Monitor pilnuje tylko tego, kto może wejść.'),
    13: Q('D', 'Wątek trzyma monitor x. Czy inny wątek może zmienić pole x.value poza synchronized?', ['Nie, obiekt jest zamrożony', 'Nie, dostanie wyjątek', 'Tak, ale dopiero po chwili', 'Tak, monitor pilnuje tylko kodu synchronized'], 'Ochrona działa, gdy każdy dostęp do pola idzie przez tę samą blokadę.'),
    14: Q('C', 'Co wypisze:', ['WAITING', 'RUNNABLE', 'BLOCKED', 'NEW'], 'main trzyma monitor, więc drugi wątek nie może wejść do bloku.', M('', 'Object monitor = new Object();\nThread thread = new Thread(() -> {\n    synchronized (monitor) { }\n});\nsynchronized (monitor) {\n    thread.start();\n    Thread.sleep(200);\n    System.out.println(thread.getState());\n}\nthread.join();')),
    15: Q('A', 'Co wypisze:', ['true true false', 'true false false', 'false true false', 'true true true'], 'Wyjście z wewnętrznego bloku nie zwalnia monitora. Zwalnia go dopiero wyjście z zewnętrznego.', M('', 'Object m = new Object();\nsynchronized (m) {\n    synchronized (m) {\n        System.out.print(Thread.holdsLock(m) + " ");\n    }\n    System.out.print(Thread.holdsLock(m) + " ");\n}\nSystem.out.println(Thread.holdsLock(m));')),
    16: Q('A', 'Trzy wątki śpią po 300 ms, każdy pod innym monitorem. Ile to potrwa razem?', ['Około 300 ms', 'Około 900 ms', 'Około 100 ms', 'Około 600 ms'], 'Nikt na nikogo nie czeka, więc śpią w tym samym czasie.'),
    17: Q('D', 'Trzy wątki śpią po 300 ms pod jednym monitorem. Ile to potrwa?', ['Około 300 ms', 'Około 100 ms', 'Około 600 ms', 'Około 900 ms'], 'Wchodzą po kolei, a sleep() nie zwalnia monitora.'),
    18: Q('B', 'Ile instrukcji monitorexit zwykle widać w javap dla jednego bloku synchronized?', ['Żadnej', 'Dwie: dla zwykłego wyjścia i dla wyjątku', 'Jedną na każdy wątek', 'Jedną na każdą linię bloku'], 'Druga gwarantuje zwolnienie monitora także po błędzie.'),
    19: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'różnie'], 'Dla liczb od -128 do 127 Java oddaje jeden wspólny obiekt.', M('', 'Integer a = 100;\nInteger b = 100;\nSystem.out.println(a == b);')),
    20: Q('B', 'Czemu pole blokady powinno być final?', ['Żeby zajmowało mniej pamięci', 'Żeby nie dało się podstawić innego obiektu', 'Żeby monitor działał szybciej', 'Żeby inne klasy mogły go używać'], 'Po podmianie jeden wątek czekałby na stary obiekt, a drugi wszedłby przez nowy.'),
    21: Q('C', 'Licznik podzielony na 4 części. Jak odczytać wynik?', ['Z pierwszej części', 'Z największej części', 'Dodać wszystkie części', 'Pomnożyć jedną część przez 4'], 'Podczas pracy wątków suma jest przybliżona, bo części czytasz po kolei.'),
    22: Q('C', 'Wątek 1 bierze A, potem B. Wątek 2 bierze B, potem A. Czy zakleszczenie wystąpi zawsze?', ['Tak, za każdym razem', 'Nie, Java na to nie pozwoli', 'Nie, tylko przy pechowym momencie', 'Tak, ale po godzinie'], 'Dlatego program może działać miesiąc i nagle stanąć. Popraw kolejność, a nie szczęście.'),
    23: Q('C', 'W jstack widzisz: waiting to lock <0x0a1>. Czego szukasz dalej?', ['Wątku z najdłuższą nazwą', 'Drugiego waiting to lock <0x0a1>', 'Wątku z wpisem locked <0x0a1>', 'Klasy o nazwie 0x0a1'], 'Ten sam adres przy „locked” wskazuje właściciela monitora.'),
    24: Q('C', 'Jakim poleceniem zrobisz zrzut wątków działającego programu?', ['javap -c Main', 'java -version', 'jstack NUMER_PROCESU', 'jar tf program.jar'], 'Numer procesu pokaże jps. Tak samo działa jcmd NUMER Thread.print.'),
    25: Q('A', 'W zrzucie 50 wątków ma stan BLOCKED na jednym monitorze, a właściciel czyta z sieci. Co poprawić?', ['Wynieść odczyt z sieci poza blok', 'Dodać 50 kolejnych wątków', 'Oznaczyć metodę jako static', 'Zwiększyć pamięć programu'], 'Dopóki właściciel czeka na sieć, wszyscy stoją.'),
    26: Q('C', 'Czym różni się BLOCKED od WAITING?', ['Niczym, to synonimy', 'BLOCKED znaczy koniec wątku', 'BLOCKED chce wejść, WAITING czeka na sygnał', 'WAITING zużywa cały procesor'], 'WAITING powstaje np. po wait() lub join(). Do BLOCKED prowadzi zajęty monitor.'),
    27: Q('D', 'Co robi monitor.wait()?', ['Śpi, trzymając monitor', 'Czeka na wejście do monitora', 'Kończy wątek', 'Oddaje monitor i czeka na sygnał'], 'Po sygnale wątek musi jeszcze zająć monitor od nowa.'),
    28: Q('A', 'Co się stanie, gdy wywołasz monitor.notify() poza blokiem synchronized (monitor)?', ['Poleci IllegalMonitorStateException', 'Obudzi się losowy wątek', 'Nic, sygnał przepadnie', 'Kod się nie skompiluje'], 'wait() i notify() może wołać tylko właściciel monitora.'),
    29: Q('C', 'Co wypisze:', ['obudzono', 'nic', 'nie mój monitor', 'błąd kompilacji'], 'Wątek main nie jest właścicielem monitora, więc notify() rzuca wyjątek.', M('', 'Object monitor = new Object();\ntry {\n    monitor.notify();\n    System.out.println("obudzono");\n} catch (IllegalMonitorStateException e) {\n    System.out.println("nie mój monitor");\n}')),
    30: Q('A', 'Do czego służy Thread.holdsLock(x)?', ['Mówi, czy bieżący wątek trzyma monitor x', 'Zajmuje monitor x', 'Mówi, który wątek trzyma monitor x', 'Zwalnia monitor x'], 'Przydaje się w sprawdzeniach typu assert, np. w metodzie, która wymaga blokady od wywołującego.'),
    31: Q('D', 'Która metoda powie, że w programie jest zakleszczenie?', ['Thread.activeCount()', 'Object.notifyAll()', 'Runtime.freeMemory()', 'ThreadMXBean.findDeadlockedThreads()'], 'Zwraca numery wątków albo null. Podobną informację jstack wypisuje na końcu.'),
    32: Q('D', 'Program stoi w zakleszczeniu na synchronized. Jak go odblokować bez restartu?', ['interrupt() na obu wątkach', 'notifyAll() z wątku main', 'Większy priorytet jednego wątku', 'Nie da się, trzeba uruchomić ponownie'], 'Czekania na monitor nie przerwie żadna metoda. Dlatego trzeba zapobiegać.'),
    33: Q('A', 'Klasa ma trzy metody synchronized. Ile monitorów używa jeden jej obiekt?', ['Jeden', 'Trzy', 'Zero', 'Tyle, ile jest wątków'], 'Wszystkie blokują na this, więc wykluczają się nawzajem.'),
    34: Q('A', 'Klasa ma pola lockA i lockB. Metody a1() i a2() używają lockA, a b() lockB. Co może iść równolegle?', ['a1() i b()', 'a1() i a2()', 'a2() i a1() w dwóch wątkach', 'Nic'], 'Równolegle idą tylko metody z różnymi monitorami.'),
    35: Q('A', 'Czy dwa bloki z lockA i lockB mogą chronić to samo pole?', ['Nie, wątki nie będą na siebie czekać', 'Tak, dwie blokady są mocniejsze', 'Tak, jeśli są w jednej klasie', 'Nie, bo klasa może mieć jedną blokadę'], 'Jedno pole to jedna blokada, używana przy każdym odczycie i zapisie.'),
    36: Q('D', 'Metoda synchronized woła obcy kod, który czeka na inny wątek potrzebujący tego obiektu. Co grozi?', ['Wyjątek przy kompilacji', 'Utrata właściciela monitora', 'Podwójne wykonanie metody', 'Zakleszczenie'], 'Trzymając monitor, nie wołaj kodu, którego nie znasz. Zrób kopię danych i wyjdź z bloku.'),
    37: Q('C', 'EventBus woła słuchaczy wewnątrz monitora. Jeden działa 3 sekundy. Co z subscribe() w innym wątku?', ['Przerwie słuchacza', 'Zadziała od razu', 'Zaczeka 3 sekundy', 'Rzuci ConcurrentModificationException'], 'Skopiuj listę w bloku, a słuchaczy wołaj po wyjściu.'),
    38: Q('C', 'Co wypisze:', ['0', '1', '4', 'zakleszczenie'], 'Metoda wchodzi do tego samego monitora cztery razy i nie czeka sama na siebie.', M('static synchronized int depth(int n) {\n    return n == 0 ? 0 : 1 + depth(n - 1);\n}', 'System.out.println(depth(4));')),
    39: Q('B', 'Właściciel wszedł do monitora 3 razy i wyszedł 2 razy. Czy inny wątek wejdzie?', ['Tak, zostało mniej niż połowa', 'Nie, licznik wejść to nadal 1', 'Tak, po pierwszym wyjściu', 'Nie, monitor już się nie zwolni'], 'Monitor jest wolny dopiero, gdy licznik spadnie do zera.'),
    40: Q('D', 'Jak w kodzie bajtowym widać całą metodę synchronized?', ['Jako osobny wątek', 'Jako wywołanie lock()', 'Jako pole volatile', 'Jako znacznik ACC_SYNCHRONIZED'], 'monitorenter i monitorexit pojawiają się przy blokach. Działanie jest takie samo.'),
    41: Q('A', 'Dwie niezwiązane klasy blokują na Locks.GLOBAL. Jaki jest skutek?', ['Czekają na siebie bez powodu', 'Jedna z nich się nie uruchomi', 'Dane obu klas się pomieszają', 'Nic, klasy są różne'], 'Wolny raport zatrzyma wysyłkę maili. Daj każdej klasie własną blokadę.'),
    42: Q('C', 'Czy tablica może być blokadą?', ['Nie, tylko obiekty klas', 'Tak, ale tylko pusta', 'Tak, tablica też jest obiektem', 'Nie, bo ma wiele elementów'], 'Zajęcie monitora tablicy nie chroni jednak jej elementów przed kodem bez blokady.'),
    43: Q('B', 'Czego nie można podać w synchronized (...)?', ['Obiektu this', 'Zmiennej typu int', 'Obiektu Main.class', 'Tablicy int[]'], 'int nie jest obiektem i nie ma monitora. Kod się nie skompiluje.'),
    44: Q('B', 'Zasoby mają nazwy typu String z żądania. Jak zrobić blokadę na nazwę?', ['synchronized (name)', 'Mapa: nazwa na new Object(), przez computeIfAbsent()', 'synchronized (name.length())', 'synchronized (new String(name))'], 'Równe napisy mogą być różnymi obiektami albo wspólne z obcym kodem. Mapa daje jeden obiekt na nazwę.'),
    45: Q('B', 'Mapa blokad na nazwy rośnie bez końca. Czemu nie wystarczy po prostu usuwać wpisu po użyciu?', ['Mapa nie ma remove()', 'Ktoś może jeszcze czekać na stary obiekt', 'Obiekt zniknie razem z danymi', 'Usuwanie zwalnia wszystkie monitory'], 'Nowy wątek utworzyłby drugi obiekt i wszedł obok. Prościej mieć stałą liczbę blokad i wybierać przez hashCode().'),
    46: Q('D', 'Stała tablica 64 blokad wybieranych po hashCode() nazwy. Co, gdy dwie nazwy trafią na tę samą?', ['Dane się pomieszają', 'Poleci wyjątek', 'Druga nazwa zostanie bez ochrony', 'Będą czasem na siebie czekać'], 'Poprawność zostaje, spada tylko trochę równoległość.'),
    47: Q('C', 'Wątek w środku monitora kończy zadanie i wychodzi. Co zobaczy następny właściciel?', ['Stan sprzed wejścia poprzednika', 'Tylko pola volatile', 'Wszystkie zmiany poprzednika', 'Nic, dopóki nie wywoła wait()'], 'Zwolnienie monitora i jego późniejsze zajęcie przekazują zmiany między wątkami.'),
    48: Q('B', 'Czy wątek w stanie BLOCKED zużywa cały rdzeń procesora?', ['Tak, sprawdza monitor bez przerwy', 'Nie, system go odkłada', 'Tak, jeśli jest daemonem', 'Nie, bo jest już zakończony'], 'Może krótko próbować od razu, a potem jest usypiany. Koszt ma też jego późniejsze wybudzenie.'),
    49: Q('C', 'Zwiększasz liczbę wątków z 4 do 8, a wszystkie czekają na jeden monitor. Co z szybkością?', ['Wzrośnie dwa razy', 'Wzrośnie cztery razy', 'Prawie się nie zmieni', 'Program przestanie się kompilować'], 'W środku i tak jest jeden wątek. Najpierw skróć blok albo podziel blokadę.'),
    50: Q('B', 'Wątek trzyma monitor i dostaje interrupt(). Co z monitorem?', ['Zwalnia się od razu', 'Zostaje zajęty do wyjścia z bloku', 'Przechodzi na wątek, który przerwał', 'Zostaje zajęty na zawsze'], 'Przerwanie to tylko sygnał. Jeśli rzuci wyjątek, który wyjdzie z bloku, wtedy monitor się zwolni.'),
    51: Q('B', 'Co wypisze:', ['200000 0', '100000 100000', '0 200000', 'różnie'], 'Każdy obiekt ma własne pole i własny monitor.', M('static class Counter {\n    int value;\n\n    synchronized void increment() {\n        value++;\n    }\n}', 'Counter a = new Counter(), b = new Counter();\nThread one = new Thread(() -> { for (int i = 0; i < 100_000; i++) a.increment(); });\nThread two = new Thread(() -> { for (int i = 0; i < 100_000; i++) b.increment(); });\none.start();\ntwo.start();\none.join();\ntwo.join();\nSystem.out.println(a.value + " " + b.value);')),
    52: Q('D', 'Dwa miejsca w kinie, każde ze swoim monitorem. Jak zarezerwować oba albo żadne?', ['Zarezerwować po kolei bez blokad', 'Zająć jeden monitor, potem drugi po zwolnieniu pierwszego', 'Zrobić dwa wątki, po jednym na miejsce', 'Zająć oba monitory, sprawdzić oba, potem zapisać'], 'Monitory bierz według numeru miejsca, żeby nie doszło do zakleszczenia.'),
    53: Q('B', 'Monitor obiektu Bank czy monitory kont? Kiedy wystarczy jeden wspólny?', ['Nigdy', 'Gdy ruch jest mały, a kod ma być prosty', 'Gdy kont jest dokładnie dwa', 'Gdy przelewy trwają wiele sekund'], 'Jedna blokada nie grozi zakleszczeniem. Dziel ją dopiero, gdy pomiar pokaże kolejki.'),
    54: Q('B', 'Wątek trzyma monitor A i zajmuje B, którego nikt nie używa. Czy to zakleszczenie?', ['Tak, dwa monitory to zawsze zakleszczenie', 'Nie, B jest wolny, więc wejdzie', 'Tak, jeśli A i B są tej samej klasy', 'Nie, bo wejście do B zwalnia A'], 'Problem powstaje, gdy inny wątek trzyma B i czeka na A.'),
    55: Q('C', 'Do ilu wątków może prowadzić koło w zakleszczeniu?', ['Tylko do dwóch', 'Do tylu, ile jest rdzeni', 'Do dwóch lub więcej', 'Do dokładnie trzech'], 'Np. A czeka na B, B na C, a C na A. Stała kolejność blokad chroni w każdym przypadku.'),
    56: Q('A', 'Które zdanie o kolejności blokad jest dobre?', ['Cały program zajmuje je w tej samej kolejności', 'Każda klasa wybiera własną kolejność', 'Najpierw ta, która jest akurat wolna', 'Kolejność nie ma znaczenia, gdy są final'], 'Zapisz kolejność w komentarzu przy polach, np. „budynek przed pokojem”.'),
    57: Q('A', 'Co daje nadanie nazw wątkom, np. „raport-1”?', ['Zrzut wątków jest czytelny', 'Wątki szybciej zajmują monitor', 'Nazwa chroni przed zakleszczeniem', 'Wątek dostaje wyższy priorytet'], '„Thread-37 trzyma monitor” nic nie mówi. „raport-1” od razu wskazuje miejsce.'),
    58: Q('B', 'Zrobiłeś jeden zrzut wątków i widzisz BLOCKED. Czemu warto zrobić trzy co kilka sekund?', ['Pierwszy zrzut jest zawsze pusty', 'Żeby sprawdzić, czy wątki stoją, czy tylko mijają się', 'Każdy zrzut pokazuje inny wątek', 'Trzeci zrzut usuwa zakleszczenie'], 'Ten sam układ w trzech zrzutach znaczy prawdziwy zator.'),
    59: Q('C', 'Co wypisze:', ['a', 'b a', 'a b', 'różnie'], 'main zajął monitor przed startem wątku, więc wątek wypisze dopiero po wyjściu main z bloku.', M('', 'Object monitor = new Object();\nThread thread = new Thread(() -> {\n    synchronized (monitor) {\n        System.out.println("b");\n    }\n});\nsynchronized (monitor) {\n    thread.start();\n    Thread.sleep(100);\n    System.out.print("a ");\n}\nthread.join();')),
    60: Q('C', 'Wątek 1 i 2 zajmują monitor na 10 ms, na przemian, a wątek 3 czeka bardzo długo. Jak to nazwać?', ['Wyścig', 'Zakleszczenie', 'Zagłodzenie', 'Wyciek pamięci'], 'Program działa, ale jeden wątek nie dostaje szansy. Pomaga uczciwa blokada lub krótsze bloki.'),
    61: Q('A', 'Czemu uczciwa blokada nie jest domyślna?', ['Zwykle daje mniejszą łączną szybkość', 'Częściej prowadzi do zakleszczeń', 'Nie chroni danych', 'Działa tylko dla dwóch wątków'], 'Trzeba budzić dokładnie ten wątek, który czekał najdłużej, choć inny mógłby wejść od razu.'),
    62: Q('D', 'Dwa obiekty są równe według equals(). Czy mają wspólny monitor?', ['Tak, bo są równe', 'Tak, jeśli to rekordy', 'Tak, jeśli mają ten sam hashCode()', 'Nie, monitor należy do konkretnego obiektu'], 'Liczy się tożsamość (==). Dwa równe obiekty Account z bazy to dwa monitory.'),
    63: Q('A', 'Metoda blokuje na obiekcie User wczytanym z bazy w każdym żądaniu. Co chroni?', ['Nic, każde żądanie ma inny obiekt', 'Użytkownika w całej aplikacji', 'Wiersz w tabeli bazy', 'Wszystkich użytkowników naraz'], 'Użyj blokady po numerze użytkownika lub mechanizmów bazy, np. kolumny z wersją.'),
    64: Q('D', 'Co wypisze:', ['true', '1', 'wyjątek', 'false'], 'equals() da true, ale to dwa obiekty, więc i dwa monitory.', M('record Key(int id) { }', 'Key a = new Key(1);\nKey b = new Key(1);\nSystem.out.println(a == b);')),
    65: Q('D', 'Monitor.wait() jest w pętli while (!ready). Po co pętla?', ['Żeby wątek nie zasnął', 'Żeby sygnał przyszedł szybciej', 'Żeby zająć monitor dwa razy', 'Żeby po obudzeniu sprawdzić warunek jeszcze raz'], 'Wątek może się obudzić bez sygnału albo ktoś zdążył już zmienić stan.'),
    66: Q('C', 'Do czego w nowym kodzie zwykle zamiast wait() i notify()?', ['Do sleep() w pętli', 'Do pola int', 'Do BlockingQueue lub CountDownLatch', 'Do dwóch bloków synchronized'], 'Gotowe klasy obsługują budzenie i warunki, więc trudniej o błąd.'),
    67: Q('C', 'Wątek czeka 10 minut na monitor i nie masz jak mu pomóc. Co by pozwoliło zrezygnować?', ['synchronized z limitem', 'Thread.yield()', 'ReentrantLock z tryLock(czas)', 'notify() na tym wątku'], 'Po upływie czasu tryLock() zwraca false i możesz zwrócić klientowi komunikat.'),
    68: Q('D', 'Klasa ma jedną blokadę i 20 krótkich metod. W pomiarze wątki prawie nie czekają. Co zrobić?', ['Dodać 20 blokad', 'Usunąć ochronę odczytów', 'Zamienić na wait() i notify()', 'Zostawić, jest dobrze'], 'Każda dodatkowa blokada to nowe miejsce na pomyłkę. Zmieniaj, gdy jest problem.'),
    69: Q('D', 'Co wypisze:', ['0', '1', '2', '3'], 'Trzy wywołania na tym samym obiekcie wykonują się po kolei i żadna zmiana nie ginie.', M('static int count;\nstatic final Object LOCK = new Object();', 'Thread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) {\n    threads[i] = new Thread(() -> {\n        synchronized (LOCK) {\n            count++;\n        }\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(count);')),
    70: Q('D', 'Lista jest chroniona monitorem samej listy. Ktoś podstawia nową listę do pola. Co z ochroną?', ['Przechodzi na nową listę bez luki', 'Pole przestaje być widoczne', 'Obie listy mają wspólny monitor', 'Wątki mogą blokować na dwóch różnych obiektach'], 'Trzymaj osobną blokadę final, niezależną od danych.'),
    71: Q('A', 'Monitor zajęty przez wątek, który wpadł w nieskończoną pętlę. Co z innymi?', ['Będą czekać bez końca', 'Wejdą po minucie', 'Dostaną InterruptedException', 'Java zabije pętlę'], 'Nie ma limitu czasu. W zrzucie właściciel będzie miał stan RUNNABLE i ciągle to samo miejsce w kodzie.'),
    72: Q('A', 'Dwa programy Java na jednym komputerze blokują na Integer 100. Czy na siebie czekają?', ['Nie, każdy ma własne obiekty', 'Tak, liczba jest ta sama', 'Tak, jeśli to ta sama wersja Javy', 'Nie, bo Integer nie ma monitora'], 'Monitor żyje w pamięci jednego programu. Między programami użyj bazy lub blokady pliku.'),
    73: Q('A', 'Który wątek może wywołać monitor.wait()?', ['Właściciel tego monitora', 'Dowolny wątek', 'Tylko wątek main', 'Wątek w stanie BLOCKED'], 'Czyli kod w środku synchronized (monitor). Inaczej poleci IllegalMonitorStateException.'),
    74: Q('B', 'Czemu blokowanie na this bywa kłopotliwe w klasie biblioteki?', ['this może być null', 'Użytkownik klasy może zająć ten sam monitor', 'this zmienia się przy każdej metodzie', 'Klasa nie może wtedy mieć pól'], 'Obcy synchronized (obiekt) zatrzyma wtedy Twoje metody. Prywatny lock temu zapobiega.'),
    75: Q('D', 'Collections.synchronizedList(list) używa jako monitora:', ['listy podanej w parametrze', 'obiektu Collections.class', 'elementu, który dodajesz', 'zwróconej listy'], 'Dlatego pętlę po niej piszesz w synchronized (zwróconaLista).'),
    76: Q('A', 'Zajmujesz A, potem B. Czy zwalniać trzeba w odwrotnej kolejności?', ['Zagnieżdżone bloki robią to same', 'Nie, najpierw zwolni się A', 'Tak, przez dwa wywołania unlock()', 'Tak, inaczej kod się nie skompiluje'], 'Najpierw kończy się blok wewnętrzny. Dla bezpieczeństwa liczy się kolejność zajmowania.'),
    77: Q('A', 'Co z monitorami robi wątek, który się skończył?', ['Nie trzyma już żadnego', 'Trzyma je do końca programu', 'Oddaje je wątkowi main', 'Blokuje je na sekundę'], 'Żeby się skończyć, musiał wyjść ze wszystkich bloków synchronized.'),
    78: Q('D', 'Czym ReentrantLock różni się od monitora obiektu?', ['Nie pozwala na ponowne wejście', 'Zwalnia się sam po wyjątku', 'Nie daje widoczności zmian', 'Trzeba go zwolnić samemu w finally'], 'W zamian daje limit czasu, przerwanie czekania i kilka warunków.'),
    79: Q('B', 'Lista użyć drukarki pokazuje dwa nakładające się wydruki. Co jest najpewniejszą przyczyną?', ['Drukarka jest za szybka', 'Wątki blokowały na różnych obiektach', 'Monitor zwolnił się po 50 ms', 'sleep() zwolnił monitor'], 'Sprawdź, czy tablica blokad nie jest tworzona od nowa przy każdym zadaniu.'),
    80: Q('A', 'Pole active zwiększasz w dwóch miejscach: pod monitorem A i pod monitorem B. Co może się stać?', ['Zmiany mogą ginąć', 'Nic, oba miejsca są chronione', 'Program się nie skompiluje', 'A i B połączą się w jeden monitor'], 'Wątki z różnymi monitorami wchodzą naraz. Licznik potrzebuje własnej, jednej blokady.'),
    81: Q('D', 'Co jest najlepszym dowodem, że blokada jest za szeroka?', ['Klasa ma dużo linii', 'Pole blokady jest prywatne', 'Metody mają długie nazwy', 'Wątki długo stoją w BLOCKED'], 'Pokaże to zrzut wątków albo Java Flight Recorder. Zmieniaj na podstawie pomiaru.'),
    82: Q('D', 'Wątek A jest w monitorze, B chce wejść. A robi sleep(5000). Co z B?', ['Wejdzie po chwili', 'Obudzi A', 'Dostanie wyjątek', 'Czeka co najmniej 5 sekund'], 'Sen nie oddaje monitora. Zrobiłoby to wait().'),
    83: Q('A', 'Ile wątków może naraz czekać po wait() na tym samym obiekcie?', ['Wiele', 'Jeden', 'Dwa', 'Żaden, dopóki ktoś jest w środku'], 'Każdy, wołając wait(), oddaje monitor, więc następny może wejść i też zacząć czekać.'),
    84: Q('A', 'Co zrobi notifyAll()?', ['Obudzi wszystkich, ale wejdą po kolei', 'Wpuści wszystkich naraz do środka', 'Przerwie wszystkie wątki programu', 'Zwolni monitor od razu'], 'Obudzone wątki muszą zająć monitor, a ten zwolni się dopiero, gdy wołający wyjdzie z bloku.'),
    85: Q('B', 'Kiedy monitor zwolni się po wywołaniu notify()?', ['Od razu', 'Gdy wołający wyjdzie z bloku', 'Gdy obudzony wątek skończy', 'Po sekundzie'], 'notify() tylko przenosi czekającego do kolejki. Kod po nim nadal wykonuje się w środku.'),
    86: Q('B', 'Co wypisze:', ['BLOCKED', 'WAITING', 'RUNNABLE', 'TERMINATED'], 'Wątek oddał monitor przez wait() i czeka na sygnał, dlatego main mógł wejść do bloku.', M('', 'Object monitor = new Object();\nThread thread = new Thread(() -> {\n    synchronized (monitor) {\n        try {\n            monitor.wait();\n        } catch (InterruptedException e) {\n            // koniec czekania\n        }\n    }\n});\nthread.start();\nThread.sleep(200);\nsynchronized (monitor) {\n    System.out.println(thread.getState());\n}\nthread.interrupt();\nthread.join();')),
    87: Q('A', 'Obiekt lokalny utworzony w metodzie i użyty jako blokada. Co chroni?', ['Nic, każdy wątek ma swój', 'Wszystkie wywołania metody', 'Pola klasy', 'Zmienne lokalne innych wątków'], 'JIT może taką blokadę wręcz usunąć, bo nikt inny jej nie zobaczy.'),
    88: Q('C', 'Czy synchronized (obiekt) zmienia sam obiekt lub jego pola?', ['Tak, ustawia pole locked', 'Tak, robi z pól final', 'Nie, zmienia się tylko stan monitora', 'Nie, ale tworzy jego kopię'], 'Dlatego pole można zmienić z kodu, który nie używa blokady.'),
    89: Q('D', 'Dlaczego dwa równoległe żądania dla różnych sklepów czekają na siebie, choć mają osobne dane?', ['Bo sklepy mają równe nazwy', 'Bo wątki mają ten sam priorytet', 'Bo dane są w ArrayList', 'Bo metoda jest static synchronized'], 'Monitor klasy jest jeden. Blokada na obiekcie sklepu wystarczy.'),
    90: Q('D', 'Jak sprawdzić w kodzie, że metodę wołasz z zajętą blokadą?', ['if (lock.isLocked())', 'lock.wait(0)', 'Thread.sleep(0)', 'assert Thread.holdsLock(lock)'], 'Sprawdzenie działa po włączeniu przez java -ea. W zwykłym uruchomieniu nic nie kosztuje.'),
    91: Q('B', 'Zakleszczyły się dwa wątki, a reszta programu działa. Co zobaczy użytkownik?', ['Komunikat Javy o błędzie', 'Część funkcji przestanie odpowiadać', 'Natychmiastowy koniec programu', 'Wolniejsze działanie wszystkich ekranów o połowę'], 'Wyjątku nie będzie. Z czasem na te same blokady wpadną kolejne wątki.'),
    92: Q('C', 'Monitor i volatile: co daje tylko monitor?', ['Widoczność nowych wartości', 'Zapis long w całości', 'Wykluczanie: jeden wątek w środku', 'Odczyt bez czekania'], 'volatile nie zatrzyma drugiego wątku, więc nie ochroni kilku kroków.'),
    93: Q('C', 'Wątek wirtualny czeka na monitor w JDK 21, a w JDK 25. Jaka jest różnica?', ['W 25 nie może używać synchronized', 'Żadna', 'W 25 zwykle nie zajmuje wtedy wątku systemu', 'W 21 monitor się nie zwalnia'], 'Zmiana przyszła w JDK 24. Wcześniej wiele takich czekań mogło zatrzymać inne wątki wirtualne.'),
    94: Q('D', 'Klasa Cache blokuje na this, a kod obok robi synchronized (cache) { cały raport }. Co się stanie?', ['Nic, to różne blokady', 'Raport zmieni dane cache', 'Kod obok się nie skompiluje', 'Cache stanie na czas raportu'], 'To ten sam monitor. Prywatna blokada w Cache uniemożliwiłaby taki skutek.'),
    95: Q('C', 'Który wiersz zrzutu mówi o zakleszczeniu wprost?', ['java.lang.Thread.State: RUNNABLE', 'locked <0x0a1>', 'Found one Java-level deadlock', 'waiting on condition'], 'Pod nim jstack wypisuje, który wątek czeka na monitor trzymany przez który.'),
    96: Q('B', 'Dziennik zdarzeń ma własny monitor, zajmowany w środku innych. Czemu to nie grozi zakleszczeniem?', ['Bo dziennik jest szybki', 'Bo w jego środku nie zajmuje się już innych blokad', 'Bo dziennik jest typu List', 'Bo wątki mają różne nazwy'], 'Taka blokada jest zawsze ostatnia, więc nie zamknie koła.'),
    97: Q('B', 'Zmierzono: 4 osobne monitory 100 ms, jeden wspólny 400 ms. Co mówi wynik?', ['Wspólny monitor jest zepsuty', 'Praca pod wspólnym idzie po kolei', 'Wątki śpią cztery razy dłużej', 'Osobne monitory nie chronią danych'], 'Każdy wątek pracował tyle samo, ale trzy z nich czekały na swoją kolej.'),
    98: Q('B', 'Co się dzieje z monitorem, gdy obiekt nie jest już nikomu potrzebny?', ['Trzeba go zamknąć metodą close()', 'Znika razem z obiektem', 'Zostaje w pamięci na zawsze', 'Przechodzi na następny obiekt'], 'Dopóki jakiś wątek trzyma monitor, ma też odnośnik do obiektu, więc obiekt nie zniknie.'),
    99: Q('B', 'Kod używa synchronized (getLock()), a getLock() zwraca za każdym razem nowy obiekt. Co z ochroną?', ['Działa jak zwykle', 'Nie ma jej', 'Działa, ale wolniej', 'Działa tylko dla odczytu'], 'Każdy wątek dostaje inny monitor. Blokada musi być jednym, stałym obiektem.'),
    100: Q('D', 'Które zdanie najlepiej opisuje monitor?', ['Osobny wątek, który pilnuje obiektu', 'Program do oglądania wątków', 'Kopia obiektu dla jednego wątku', 'Blokada każdego obiektu z właścicielem i kolejką'], 'synchronized korzysta z niej przy wejściu do bloku i przy wyjściu.'),
  },
  grafiki: [
    { plik: 'q-budowa', pytania: [12, 26, 27, 84, 85, 100], svg: ['warstwy', { title: 'Z czego składa się monitor?',
      alt: 'Właściciel jeden wątek, licznik wejść, czekający na wejście BLOCKED, czekający na sygnał WAITING.',
      rows: [{ name: 'właściciel', desc: 'wątek, który jest w środku', tag: 'jeden', tone: 'ok' }, { name: 'licznik wejść', desc: 'rośnie przy ponownym wejściu właściciela', tag: 'do zera', tone: 'net' }, { name: 'chcą wejść', desc: 'czekają, aż monitor się zwolni', tag: 'BLOCKED', tone: 'host' }, { name: 'po wait()', desc: 'czekają na notify(), potem znów na wejście', tag: 'WAITING', tone: 'vio' }], note: 'notify() nie wpuszcza do środka. Przenosi do kolejki chętnych.' }] },
    { plik: 'q-licznik', pytania: [5, 15, 38, 39], svg: ['przeplyw', { title: 'Ten sam wątek wchodzi dwa razy',
      alt: 'Wejście licznik 1, ponowne wejście 2, wyjście 1, ostatnie wyjście 0 i monitor wolny.',
      steps: [{ code: 'wejście', lines: ['licznik 1'], tone: 'net' }, { code: 'ponownie', lines: ['licznik 2'], tone: 'net' }, { code: 'wyjście', lines: ['licznik 1,', 'nadal zajęty'], tone: 'host' }, { code: 'wyjście', lines: ['licznik 0,', 'wolny'], tone: 'ok' }],
      note: 'Inny wątek wejdzie dopiero przy zerze.' }] },
    { plik: 'q-czas', pytania: [6, 16, 17, 49, 97], svg: ['warstwy', { title: 'Trzy wątki śpią po 300 ms pod blokadą',
      alt: 'Trzy monitory 300 ms, dwa 600 ms, jeden 900 ms.',
      rows: [{ name: 'trzy monitory', desc: 'wszystkie wątki pracują naraz', tag: '300 ms', tone: 'ok' }, { name: 'dwa monitory', desc: 'dwa wątki muszą iść po kolei', tag: '600 ms', tone: 'host' }, { name: 'jeden monitor', desc: 'wszystkie idą po kolei', tag: '900 ms', tone: 'no' }], note: 'O czasie decyduje najdłuższa kolejka do jednego monitora.' }] },
    { plik: 'q-kolo', pytania: [11, 22, 31, 32, 55, 95], svg: ['przeplyw', { title: 'Zakleszczenie krok po kroku',
      alt: 'Wątek 1 bierze A, wątek 2 bierze B, wątek 1 czeka na B, wątek 2 czeka na A.',
      steps: [{ code: 'wątek 1', lines: ['zajmuje A'], tone: 'net' }, { code: 'wątek 2', lines: ['zajmuje B'], tone: 'host' }, { code: 'wątek 1', lines: ['czeka na B'], tone: 'no' }, { code: 'wątek 2', lines: ['czeka na A'], tone: 'no' }],
      note: 'Gdyby oba zaczynały od A, drugi po prostu by poczekał.' }] },
    { plik: 'q-wspolne', pytania: [7, 19, 62, 63, 64, 74, 89], svg: ['warstwy', { title: 'Czy ten monitor ma ktoś jeszcze?',
      alt: 'Integer 100 i napis wspólne w programie, this znany użytkownikom klasy, private final Object tylko nasz.',
      rows: [{ name: 'Integer 100', desc: 'jeden obiekt w całym programie', tag: 'tak', tone: 'no' }, { name: '"lock"', desc: 'takie same napisy to jeden obiekt', tag: 'tak', tone: 'no' }, { name: 'this', desc: 'każdy, kto ma Twój obiekt', tag: 'możliwe', tone: 'host' }, { name: 'nowy obiekt z bazy', desc: 'każde żądanie ma inny', tag: 'nie chroni', tone: 'no' }, { name: 'private final lock', desc: 'tylko Twoja klasa', tag: 'nie', tone: 'ok' }], note: 'Liczy się konkretny obiekt, a nie equals().' }] },
  ],
};
