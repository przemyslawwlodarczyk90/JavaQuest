// 05/34 Debugowanie watkow
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', SES = C + 'ScheduledExecutorService', AI = C + 'atomic.AtomicInteger', MAP = 'util.Map', TM = 'util.TreeMap', CHM = C + 'ConcurrentHashMap', TU = C + 'TimeUnit', TF = C + 'ThreadFactory', QU = 'util.Queue', CQ = C + 'ConcurrentLinkedQueue', SET = 'util.Set', TS = 'util.TreeSet', MF = 'lang.management.ManagementFactory', MX = 'lang.management.ThreadMXBean', TI = 'lang.management.ThreadInfo', CDL = C + 'CountDownLatch';
const PAUSE = `static void pause(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const DEMON = `static Thread start(String name, Runnable task) {
    Thread thread = new Thread(task, name);
    thread.setDaemon(true); // zablokowany wątek nie zatrzyma końca programu
    thread.start();
    return thread;
}

`;
const DEAD = `static final Object ACCOUNT_A = new Object(), ACCOUNT_B = new Object();

static void transfer(Object first, Object second) {
    synchronized (first) {
        pause(50); // drugi wątek zdąży wziąć swoją blokadę
        synchronized (second) {
            System.out.println("nigdy tu nie dojdziemy");
        }
    }
}

static void startDeadlock() {
    start("przelew-1", () -> transfer(ACCOUNT_A, ACCOUNT_B));
    start("przelew-2", () -> transfer(ACCOUNT_B, ACCOUNT_A));
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const DUMP = '"zapis-1" #22 prio=5 cpu=15.62ms elapsed=312.40s\n   java.lang.Thread.State: BLOCKED (on object monitor)\n    at Shop.save(Shop.java:41)\n    - waiting to lock <0x0000a1> (a java.lang.Object)\n\n"raport" #23 prio=5 cpu=31.25ms elapsed=312.10s\n   java.lang.Thread.State: TIMED_WAITING (sleeping)\n    at java.lang.Thread.sleep(Native Method)\n    at Shop.report(Shop.java:77)\n    - locked <0x0000a1> (a java.lang.Object)';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program stoi. Nie ma błędu, nie ma logów, procesor śpi. Co robią wątki? W tej lekcji zajrzysz do środka działającego programu i znajdziesz miejsce, w którym ktoś utknął.' },
    { naglowek: 'Dlaczego debugowanie wątków jest trudniejsze', nowyNaglowek: 'Czemu to trudniejsze?', tekst: 'Linie logu z wielu wątków mieszają się ze sobą. Błąd pojawia się raz na tysiąc uruchomień. A gdy zatrzymasz program w debugerze, zmieniasz czasy i błąd **znika**. Dlatego trzeba zbierać ślady, a nie tylko patrzeć krok po kroku.' },
    { naglowek: 'Thread dump jako zdjęcie grupowe z podpisami', nowyNaglowek: 'Zdjęcie z podpisami', tekst: 'Robisz zdjęcie całego biura. Pod każdą osobą jest podpis i opis: „Ala, czeka na klucz, który ma Olek”. Jedno zdjęcie pokazuje, kto na kogo czeka. Dwa zdjęcia zrobione w odstępie 10 sekund pokazują, kto się w ogóle nie ruszył.' },
    { naglowek: 'Nazywanie wątków — czytelne logi i stack trace', nowyNaglowek: 'Zrzut wątków', tekst: 'Takie zdjęcie to **zrzut wątków** (thread dump). Program działa dalej. O każdym wątku dowiesz się:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Jeden wątek w zrzucie',
      alt: 'Nazwa zapis-1, stan BLOCKED, miejsce Shop.save linia 41, czeka na blokadę a1.',
      rows: [{ name: 'nazwa', desc: 'kto to jest', tag: '"zapis-1"', tone: 'net' }, { name: 'stan', desc: 'co robi: pracuje, śpi, czeka', tag: 'BLOCKED', tone: 'no' }, { name: 'miejsce', desc: 'która linia kodu', tag: 'Shop.java:41', tone: 'vio' }, { name: 'blokada', desc: 'na co czeka, a niżej: co trzyma', tag: '<0x0000a1>', tone: 'host' }], note: 'Szukaj wątku, który ma „locked” z tym samym numerem.' }] } },
    { naglowek: 'Logowanie nazwy bieżącego wątku', nowyNaglowek: 'Praktyka: nazwij wątki', tekst: 'Z nazwą każda linia logu mówi, czyja jest:', kod: `Thread thread = new Thread(task, "zapis-1");

AtomicInteger number = new AtomicInteger();
ExecutorService pool = Executors.newFixedThreadPool(4,
        task -> new Thread(task, "zapis-" + number.incrementAndGet()));

static void log(String text) {
    System.out.println("[" + Thread.currentThread().getName() + "] " + text);
}` },
    { naglowek: 'Thread.getAllStackTraces() — odpowiednik jstack z kodu', nowyNaglowek: 'Praktyka: zrób zrzut', tekst: 'Najpierw znajdź numer programu, potem zrób zdjęcie:', kod: `jps -l                         # lista programów Javy, np. 12345 shop.Main
jstack 12345 > zrzut1.txt      # zrzut do pliku
jcmd 12345 Thread.print        # to samo innym poleceniem

# także wątki wirtualne:
jcmd 12345 Thread.dump_to_file -format=json watki.json` },
    { naglowek: 'Jak zdiagnozować „zawieszoną” aplikację wielowątkową', nowyNaglowek: 'Program stoi: co po kolei?', tekst: 'Najpierw sprawdź, czy procesor pracuje. To dzieli problemy na dwie grupy:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od objawu do linii kodu',
      alt: 'Sprawdź procesor, zrób trzy zrzuty co 10 sekund, znajdź wątek, który się nie rusza, sprawdź, na co czeka.',
      steps: [{ code: 'procesor', lines: ['0%: czeka', '100%: pętla'], tone: 'net' }, { code: '3 zrzuty', lines: ['co 10', 'sekund'], tone: 'vio' }, { code: 'bez ruchu', lines: ['kto stoi w tej', 'samej linii?'], tone: 'host' }, { code: 'przyczyna', lines: ['kto trzyma', 'blokadę?'], tone: 'no' }],
      note: 'Zrób zrzuty, zanim zrestartujesz program. Potem śladów już nie ma.' }] } },
    { naglowek: 'Czym jest thread dump', nowyNaglowek: 'Co mówią stany?', tekst: '- `RUNNABLE`: pracuje albo czeka na odpowiedź z sieci.\n- `BLOCKED`: czeka na `synchronized`, które ma ktoś inny.\n- `WAITING`: czeka bez limitu, np. `join()`, `take()`, `lock()`.\n- `TIMED_WAITING`: czeka z limitem, np. `sleep()`.\n\n`WAITING` w puli bez zadań to **normalny** widok.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sklep przestał odpowiadać, a restart „pomaga” do jutra.\n- Jeden wątek zajmuje cały rdzeń.\n- Liczba wątków rośnie z każdą godziną.\n- Test czasem wisi na serwerze, a na Twoim komputerze nigdy.' },
    { naglowek: 'Pułapka: brak nazw wątków w produkcyjnych logach', nowyNaglowek: 'Pułapki', tekst: '- Nazwy `pool-1-thread-7`: nie wiadomo, za co odpowiada wątek.\n- Jeden zrzut: nie odróżnisz chwilowego czekania od utknięcia.\n- Restart przed zrobieniem zrzutu kasuje dowody.\n- Dopisanie `println` zmienia czasy i potrafi ukryć wyścig.\n- Zwykły `jstack` nie pokaże wątków wirtualnych.\n- Zrzut może zawierać dane klientów w nazwach. Nie wklejaj go publicznie.' },
    { naglowek: 'Wątki bez nazw w puli', nowyNaglowek: 'Źle: nikt nie wie, kto to', tekst: 'W logu widać tylko numer:', kod: `ExecutorService pool = Executors.newFixedThreadPool(4);
pool.submit(() -> pay(order));
// [pool-3-thread-2] błąd zapisu … ale której puli i którego zamówienia?` },
    { naglowek: 'Naprawa: własna ThreadFactory z opisowymi nazwami', nowyNaglowek: 'Dobrze: nazwa i numer sprawy', tekst: 'Nazwa puli mówi, co robi wątek. Numer sprawy łączy linie jednego zamówienia:', kod: `ThreadFactory names = Thread.ofPlatform().name("platnosci-", 1).factory();
ExecutorService pool = Executors.newFixedThreadPool(4, names);

pool.submit(() -> {
    log("zamówienie " + order.id() + " początek");
    pay(order);
});
// [platnosci-2] zamówienie 731 początek` },
    { naglowek: 'Katalog narzędzi diagnostycznych', nowyNaglowek: 'Narzędzia w skrócie', tekst: 'Wszystkie, oprócz VisualVM, masz razem z Javą lub z IDE:', kod: `jps, jstack, jcmd                    // z konsoli, także na serwerze
Thread.getAllStackTraces()           // z kodu: wątki i ich stosy
thread.getState()                    // stan jednego wątku
ThreadMXBean.findDeadlockedThreads() // z kodu: zakleszczenia
ThreadMXBean.getThreadCpuTime(id)    // kto zużywa procesor
JFR (jcmd 12345 JFR.start)           // nagranie pracy programu
IntelliJ: panel Threads              // podczas debugowania
VisualVM                             // wykres stanów w czasie` },
    { naglowek: 'Kiedy sięgać po które narzędzie', nowyNaglowek: 'Co wybrać?', tekst: '- Zawsze: nazwy wątków i log z numerem sprawy.\n- Program stoi: trzy zrzuty przez `jstack`.\n- Procesor 100%: `getThreadCpuTime()`, kolumna `cpu=` w zrzucie albo JFR.\n- Zły wynik raz na jakiś czas: **przegląd wspólnych danych** i test powtarzany wiele razy. Zrzut tu nie pomoże.' },
    { naglowek: 'Podsumowanie', tekst: 'Nazywaj wątki i dopisuj do logu numer sprawy. Gdy program stoi, zrób trzy zrzuty, znajdź wątek bez ruchu i sprawdź, kto trzyma jego blokadę. Dopiero potem restartuj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom wątek bez nazwy, wątek „zapis-1” i zadanie w zwykłej puli. Wypisz nazwy. Która coś mówi osobie czytającej log?', hint: 'Nazwę podajesz jako drugi argument new Thread().', solution: imp(EX, ES) + main(`Runnable print = () -> System.out.println(Thread.currentThread().getName());
Thread unnamed = new Thread(print);
unnamed.start(); // Thread-0
unnamed.join();
Thread named = new Thread(print, "zapis-1");
named.start(); // zapis-1
named.join();
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    pool.execute(print); // pool-1-thread-1
}`, 'InterruptedException') },
    2: { prompt: 'Napisz log(tekst), które dopisuje czas od startu i nazwę wątku. Trzy wątki zapisują po 2 linie. Wybierz z logu tylko linie jednego wątku.', hint: 'Linie zbieraj w ConcurrentLinkedQueue, a potem filtruj po nazwie w nawiasach.', solution: imp(QU, CQ) + PAUSE + `static final long START = System.nanoTime();
static final Queue<String> LOG = new ConcurrentLinkedQueue<>();

static void log(String text) {
    long millis = (System.nanoTime() - START) / 1_000_000;
    LOG.add(millis + " ms [" + Thread.currentThread().getName() + "] " + text);
}

` + main(`Thread[] threads = new Thread[3];
String[] names = {"zapis", "mail", "raport"};
for (int i = 0; i < 3; i++) {
    threads[i] = new Thread(() -> {
        log("początek");
        pause(20);
        log("koniec");
    }, names[i]);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("wszystkich linii " + LOG.size()); // 6, wymieszane
LOG.stream().filter(line -> line.contains("[mail]")).forEach(line -> System.out.println(line)); // 2 linie po kolei`, 'InterruptedException') },
    3: { prompt: 'Wypisz wszystkie wątki programu: nazwę, stan i czy to demon. Ile jest ich na starcie i które utworzyła sama Java?', hint: 'Thread.getAllStackTraces().keySet(). Wątki Javy są demonami.', solution: main(`Thread.getAllStackTraces().keySet().stream()
        .sorted((a, b) -> a.getName().compareTo(b.getName()))
        .forEach(thread -> System.out.println(thread.getName() + ": " + thread.getState()
                + (thread.isDaemon() ? ", demon" : ""))); // main: RUNNABLE oraz m.in. Finalizer i Reference Handler
long mine = Thread.getAllStackTraces().keySet().stream().filter(thread -> !thread.isDaemon()).count();
System.out.println("zwykłych: " + mine); // zwykle 1, czyli main`, '') },
    4: { prompt: 'Zrób fabrykę wątków z nazwami „platnosci-1”, „platnosci-2” i raportem o niezłapanym błędzie. Uruchom w puli 2 wątków zadanie dobre i zepsute.', hint: 'execute(), a nie submit(). submit() schowałby błąd w Future.', solution: imp(EX, ES, TF, AI) + `static ThreadFactory named(String prefix) {
    AtomicInteger number = new AtomicInteger();
    return task -> {
        Thread thread = new Thread(task, prefix + "-" + number.incrementAndGet());
        thread.setUncaughtExceptionHandler((failed, error) ->
                System.out.println("[" + failed.getName() + "] " + error.getMessage()));
        return thread;
    };
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2, named("platnosci"))) {
    pool.execute(() -> {
        throw new IllegalStateException("brak połączenia z bankiem");
    }); // [platnosci-1] brak połączenia z bankiem
    pool.execute(() -> System.out.println("[" + Thread.currentThread().getName() + "] zapłacono"));
}`, '') },
    5: { prompt: 'Metoda order() woła pay(), a pay() woła save(). W save() wypisz nazwy metod ze stosu. W jakiej kolejności je czytać?', hint: 'Thread.currentThread().getStackTrace(). Pierwszy element to samo getStackTrace.', solution: `static void order() {
    pay();
}

static void pay() {
    save();
}

static void save() {
    StackTraceElement[] stack = Thread.currentThread().getStackTrace();
    for (int i = 1; i <= 4; i++) System.out.println(stack[i].getMethodName()); // save, pay, order, main
}

` + main(`order();
// Na górze jest to, co wykonuje się teraz. Niżej: kto to wywołał.`, '') },
    6: { prompt: 'Uruchom 5 wątków „robot-…”, które pracują po 150 ms. Sprawdź ich liczbę przed startem, w trakcie i po zakończeniu.', hint: 'Metoda countByPrefix(początek nazwy) na getAllStackTraces().', solution: PAUSE + `static long countByPrefix(String prefix) {
    return Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> thread.getName().startsWith(prefix)).count();
}

` + main(`System.out.println("przed: " + countByPrefix("robot-")); // 0
Thread[] threads = new Thread[5];
for (int i = 0; i < 5; i++) {
    threads[i] = new Thread(() -> pause(150), "robot-" + i);
    threads[i].start();
}
System.out.println("w trakcie: " + countByPrefix("robot-")); // 5
for (Thread thread : threads) thread.join();
System.out.println("po: " + countByPrefix("robot-")); // 0, skończonych wątków tu nie widać`, 'InterruptedException') },
    7: { prompt: 'Doprowadź wątki do wszystkich sześciu stanów i wypisz je z main.', hint: 'BLOCKED: main trzyma blokadę, na którą wątek czeka. RUNNABLE: pętla bez czekania.', solution: DEMON + PAUSE + `static final Object LOCK = new Object();
static volatile boolean stop;

static void waitForLock() {
    synchronized (LOCK) {
        System.out.println("mam blokadę");
    }
}

` + main(`Thread fresh = new Thread(() -> { });
Thread busy = start("pętla", () -> {
    while (!stop) Thread.onSpinWait();
});
Thread sleeping = start("śpi", () -> pause(5000));
Thread waiting = start("czeka", () -> {
    try {
        sleeping.join();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
Thread finished = start("koniec", () -> { });
Thread blocked;
synchronized (LOCK) {
    blocked = start("blokada", () -> waitForLock());
    pause(100); // wszyscy zdążą dojść na swoje miejsca
    System.out.println(fresh.getState());    // NEW
    System.out.println(busy.getState());     // RUNNABLE
    System.out.println(blocked.getState());  // BLOCKED
    System.out.println(waiting.getState());  // WAITING
    System.out.println(sleeping.getState()); // TIMED_WAITING
    System.out.println(finished.getState()); // TERMINATED
}
stop = true;
blocked.join();`, 'InterruptedException') },
    8: { prompt: 'Wątek śpi w metodzie download() wywołanej z refresh(). Znajdź w jego stosie pierwszą metodę z Twojego kodu, a nie z biblioteki Javy.', hint: 'Pomiń elementy, których klasa zaczyna się od java. lub jdk.', solution: DEMON + PAUSE + `static void refresh() {
    download();
}

static void download() {
    try {
        Thread.sleep(2000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static String myPlace(Thread thread) {
    for (StackTraceElement element : thread.getStackTrace()) {
        String type = element.getClassName();
        if (!type.startsWith("java.") && !type.startsWith("jdk.")) return element.getMethodName();
    }
    return "brak";
}

` + main(`Thread worker = start("kursy", () -> refresh());
pause(100);
System.out.println("na górze stosu: " + worker.getStackTrace()[0].getMethodName()); // np. sleepNanos0, nic nam nie mówi
System.out.println("w naszym kodzie: " + myPlace(worker)); // download`, '') },
    9: { prompt: 'Trzy zamówienia zapisują po 3 etapy pracy. Z wymieszanego logu odtwórz etapy każdego zamówienia i znajdź to, które trwało najdłużej.', hint: 'Zapisuj rekord Entry(czas, zamówienie, etap). Grupuj po zamówieniu.', solution: imp(QU, CQ, MAP, TM, LI, 'util.stream.Collectors') + PAUSE + `record Entry(long nanos, String order, String step) { }

static final Queue<Entry> LOG = new ConcurrentLinkedQueue<>();

static void log(String step) {
    LOG.add(new Entry(System.nanoTime(), Thread.currentThread().getName(), step));
}

` + main(`int[] times = {20, 90, 40};
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int time = times[i];
    threads[i] = new Thread(() -> {
        log("przyjęte");
        pause(time);
        log("opłacone");
        pause(5);
        log("wysłane");
    }, "zamówienie-10" + i);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
Map<String, List<Entry>> byOrder = LOG.stream()
        .collect(Collectors.groupingBy(entry -> entry.order(), () -> new TreeMap<>(), Collectors.toList()));
String slowest = "";
long longest = 0;
for (var order : byOrder.entrySet()) {
    List<Entry> steps = order.getValue();
    System.out.println(order.getKey() + " " + steps.stream().map(entry -> entry.step()).toList());
    long time = steps.getLast().nanos() - steps.getFirst().nanos();
    if (time > longest) {
        longest = time;
        slowest = order.getKey();
    }
}
System.out.println("najdłużej: " + slowest); // zamówienie-101`, 'InterruptedException') },
    10: { prompt: 'Zrób własny mały zrzut: dla wątków o nazwach „sklep-…” wypisz nazwę, stan i dla zablokowanych: kto trzyma ich blokadę.', hint: 'ThreadMXBean.getThreadInfo(id) ma getLockOwnerName().', solution: imp(MF, MX, TI) + DEMON + PAUSE + `static final Object WAREHOUSE = new Object();

static void dump(String prefix) {
    ThreadMXBean bean = ManagementFactory.getThreadMXBean();
    Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> thread.getName().startsWith(prefix))
            .sorted((a, b) -> a.getName().compareTo(b.getName()))
            .forEach(thread -> {
                ThreadInfo info = bean.getThreadInfo(thread.threadId());
                if (info == null) return; // wątek właśnie się skończył
                String owner = info.getLockOwnerName();
                System.out.println(info.getThreadName() + ": " + info.getThreadState()
                        + (owner == null ? "" : ", blokadę ma " + owner));
            });
}

` + main(`start("sklep-raport", () -> {
    synchronized (WAREHOUSE) {
        pause(2000); // długo trzyma magazyn
    }
});
pause(50);
start("sklep-klient", () -> {
    synchronized (WAREHOUSE) {
        System.out.println("klient obsłużony");
    }
});
pause(50);
dump("sklep-");
// sklep-klient: BLOCKED, blokadę ma sklep-raport
// sklep-raport: TIMED_WAITING`, '') },
    11: { prompt: 'Cztery wątki obsługują żądania o różnej długości. Zapisz początki i końce, a potem z posortowanych zdarzeń policz, ile żądań trwało najwięcej naraz.', hint: 'Początek: +1, koniec: −1. Idź po zdarzeniach według czasu.', solution: imp(QU, CQ, LI) + PAUSE + `record Event(long nanos, int change, String name) { }

static final Queue<Event> EVENTS = new ConcurrentLinkedQueue<>();

static void handle(long millis) {
    String name = Thread.currentThread().getName();
    EVENTS.add(new Event(System.nanoTime(), 1, name));
    pause(millis);
    EVENTS.add(new Event(System.nanoTime(), -1, name));
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    int number = i + 1;
    threads[i] = new Thread(() -> {
        if (number == 4) pause(150); // przychodzi, gdy inni już skończyli
        handle(60);
    }, "http-" + number);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
List<Event> ordered = EVENTS.stream().sorted((a, b) -> Long.compare(a.nanos(), b.nanos())).toList();
int now = 0, most = 0;
for (Event event : ordered) {
    now += event.change();
    most = Math.max(most, now);
    System.out.println((event.nanos() - ordered.getFirst().nanos()) / 1_000_000 + " ms " + event.name()
            + (event.change() > 0 ? " początek" : " koniec") + ", trwa " + now);
}
System.out.println("najwięcej naraz " + most); // 3`, 'InterruptedException') },
    12: { prompt: 'Rejestruj czas startu zadań i napisz slowTasks(próg), które zwraca nazwy trwających dłużej. Sprawdź jedno szybkie i jedno wolne zadanie z progiem 100 ms.', hint: 'Mapa Thread → czas startu. Usuwaj wpis w finally.', solution: imp(MAP, CHM, LI) + DEMON + PAUSE + `static final Map<Thread, Long> RUNNING = new ConcurrentHashMap<>();

static void track(Runnable task) {
    RUNNING.put(Thread.currentThread(), System.nanoTime());
    try {
        task.run();
    } finally {
        RUNNING.remove(Thread.currentThread());
    }
}

static List<String> slowTasks(long thresholdMillis) {
    long now = System.nanoTime();
    return RUNNING.entrySet().stream()
            .filter(entry -> (now - entry.getValue()) / 1_000_000 > thresholdMillis)
            .map(entry -> entry.getKey().getName())
            .toList();
}

` + main(`start("szybkie", () -> track(() -> pause(20)));
start("wolne", () -> track(() -> pause(1000)));
pause(50);
System.out.println(slowTasks(100)); // [], jeszcze za wcześnie
pause(150);
System.out.println(slowTasks(100)); // [wolne]`, '') },
    13: { prompt: 'Dwa wątki kończą się tym samym wyjątkiem: jeden bez nazwy, drugi „zamówienie-731”. Ustaw wspólną obsługę niezłapanych błędów, która wypisze nazwę, błąd i metodę.', hint: 'Thread.setDefaultUncaughtExceptionHandler(). Pierwszy element stosu wyjątku to miejsce błędu.', solution: `static void pay() {
    throw new IllegalStateException("brak ceny");
}

` + main(`Thread.setDefaultUncaughtExceptionHandler((thread, error) ->
        System.out.println("[" + thread.getName() + "] " + error.getMessage()
                + " w " + error.getStackTrace()[0].getMethodName()));
Thread unnamed = new Thread(() -> pay());
unnamed.start();
unnamed.join(); // [Thread-0] brak ceny w pay: ale którego zamówienia?
Thread named = new Thread(() -> pay(), "zamówienie-731");
named.start();
named.join(); // [zamówienie-731] brak ceny w pay`, 'InterruptedException') },
    14: { prompt: 'Napisz filterByPrefix(początek), które z getAllStackTraces() zostawia tylko pasujące wątki. Policz, ile z wątków „baza-…” stoi w metodzie query().', hint: 'Sprawdź, czy dowolny element stosu ma nazwę metody query.', solution: imp(MAP, 'util.HashMap', 'util.Arrays') + DEMON + PAUSE + `static Map<Thread, StackTraceElement[]> filterByPrefix(String prefix) {
    Map<Thread, StackTraceElement[]> result = new HashMap<>(Thread.getAllStackTraces());
    result.keySet().removeIf(thread -> !thread.getName().startsWith(prefix));
    return result;
}

static void query() {
    pause(2000);
}

static void rest() {
    pause(2000);
}

` + main(`for (int i = 0; i < 3; i++) start("baza-" + i, () -> query());
start("baza-3", () -> rest());
start("mail-0", () -> query());
pause(100);
var threads = filterByPrefix("baza-");
long inQuery = threads.values().stream()
        .filter(stack -> Arrays.stream(stack).anyMatch(element -> element.getMethodName().equals("query")))
        .count();
System.out.println("wątków bazy " + threads.size() + ", w query() " + inQuery); // 4, 3`, '') },
    15: { prompt: 'Uruchom 100 wątków wirtualnych i 3 zwykłe. Ile z nich widzi getAllStackTraces()? Policz wirtualne własnym licznikiem.', hint: 'Zwykły jstack i getAllStackTraces() pokazują tylko zwykłe wątki.', solution: imp(AI, EX, ES) + PAUSE + main(`AtomicInteger active = new AtomicInteger();
Runnable task = () -> {
    active.incrementAndGet();
    try {
        pause(300);
    } finally {
        active.decrementAndGet();
    }
};
for (int i = 0; i < 3; i++) new Thread(task, "zadanie-zwykłe-" + i).start();
try (ExecutorService pool = Executors.newThreadPerTaskExecutor(
        Thread.ofVirtual().name("zadanie-wirtualne-", 0).factory())) {
    for (int i = 0; i < 100; i++) pool.execute(task);
    pause(100);
    long visible = Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> thread.getName().startsWith("zadanie-")).count();
    System.out.println("widoczne " + visible + ", naprawdę " + active.get()); // 3, 103
}
// Wątki wirtualne pokaże jcmd <pid> Thread.dump_to_file.`, '') },
    16: { prompt: 'Co 50 ms zapisuj w tle krótki raport: ile wątków „praca-…” jest w każdym stanie. Uruchom 2 liczące i 3 śpiące.', hint: 'Harmonogram na demonie, a wynik grupowania po getState().', solution: imp(EX, SES, TU, MAP, TM, 'util.stream.Collectors', AI) + DEMON + PAUSE + `static volatile boolean stop;

static Map<Thread.State, Long> byState(String prefix) {
    return Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> thread.getName().startsWith(prefix))
            .collect(Collectors.groupingBy(thread -> thread.getState(), () -> new TreeMap<>(), Collectors.counting()));
}

` + main(`for (int i = 0; i < 2; i++) {
    start("praca-liczy-" + i, () -> {
        while (!stop) Thread.onSpinWait();
    });
}
for (int i = 0; i < 3; i++) start("praca-śpi-" + i, () -> pause(5000));
pause(50);
AtomicInteger reports = new AtomicInteger();
ScheduledExecutorService monitor = Executors.newScheduledThreadPool(1, task -> {
    Thread thread = new Thread(task, "raport");
    thread.setDaemon(true);
    return thread;
});
monitor.scheduleAtFixedRate(() -> {
    if (reports.incrementAndGet() <= 3) System.out.println(byState("praca-")); // {RUNNABLE=2, TIMED_WAITING=3}
}, 0, 50, TimeUnit.MILLISECONDS);
pause(200);
stop = true;
monitor.shutdownNow();`, '') },
    17: { prompt: 'Na czas zadania dopisz do nazwy wątku puli numer zamówienia, a potem przywróć starą nazwę. Sprawdź nazwy w trakcie i po wyjątku.', hint: 'setName() i finally. Bez przywrócenia następne zadanie miałoby cudzy numer.', solution: imp(EX, ES, C + 'ExecutionException') + `static void withName(String suffix, Runnable task) {
    Thread thread = Thread.currentThread();
    String old = thread.getName();
    thread.setName(old + " [" + suffix + "]");
    try {
        task.run();
    } finally {
        thread.setName(old);
    }
}

static void print() {
    System.out.println(Thread.currentThread().getName());
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1, task -> new Thread(task, "platnosci-1"))) {
    pool.submit(() -> withName("zam. 731", () -> print())).get(); // platnosci-1 [zam. 731]
    try {
        pool.submit(() -> withName("zam. 732", () -> {
            throw new IllegalStateException("awaria");
        })).get();
    } catch (ExecutionException e) {
        System.out.println(e.getCause().getMessage()); // awaria
    }
    pool.submit(() -> print()).get(); // platnosci-1, nazwa wróciła mimo wyjątku
}
// Taka nazwa od razu pokaże w zrzucie, które zamówienie utknęło.`) },
    18: { prompt: 'Doprowadź dwa przelewy do zakleszczenia, wykryj je z kodu i wypisz: kto, w jakiej metodzie stoi i kto trzyma jego blokadę.', hint: 'findDeadlockedThreads() zwraca null, gdy zakleszczenia nie ma.', solution: imp(MF, MX, TI, 'util.Comparator', 'util.Arrays') + DEMON + PAUSE + DEAD + `static void report() {
    ThreadMXBean bean = ManagementFactory.getThreadMXBean();
    long[] ids = bean.findDeadlockedThreads();
    if (ids == null) {
        System.out.println("zakleszczenia nie ma");
        return;
    }
    Arrays.stream(bean.getThreadInfo(ids, 10)) // 10 najwyższych elementów stosu
            .sorted(Comparator.comparing(info -> info.getThreadName()))
            .forEach(info -> System.out.println(info.getThreadName() + " stoi w "
                    + info.getStackTrace()[0].getMethodName() + "(), blokadę ma " + info.getLockOwnerName()));
}

` + main(`report(); // zakleszczenia nie ma
startDeadlock();
pause(200);
report();
// przelew-1 stoi w transfer(), blokadę ma przelew-2
// przelew-2 stoi w transfer(), blokadę ma przelew-1`, '') },
    19: { prompt: 'Masz 30 wątków. Pogrupuj je według metody Twojego kodu, w której stoją, i wypisz od najliczniejszej grupy. Co mówi o programie duża grupa w jednym miejscu?', hint: 'Dla każdego wątku weź pierwszy element stosu, który nie jest z java. ani jdk. i nie jest pomocniczym pause().', solution: imp(MAP, 'util.HashMap') + DEMON + PAUSE + `static void waitForConnection() { pause(2000); }

static void sendMail() { pause(2000); }

static String place(StackTraceElement[] stack) {
    for (StackTraceElement element : stack) {
        String type = element.getClassName();
        boolean library = type.startsWith("java.") || type.startsWith("jdk.");
        if (!library && !element.getMethodName().equals("pause")) return element.getMethodName();
    }
    return "?";
}

` + main(`for (int i = 0; i < 27; i++) start("w-" + i, () -> waitForConnection());
for (int i = 27; i < 30; i++) start("w-" + i, () -> sendMail());
pause(150);
Map<String, Integer> places = new HashMap<>();
Thread.getAllStackTraces().forEach((thread, stack) -> {
    if (thread.getName().startsWith("w-")) places.merge(place(stack), 1, Integer::sum);
});
places.entrySet().stream()
        .sorted((a, b) -> b.getValue() - a.getValue())
        .forEach(entry -> System.out.println(entry.getValue() + " × " + entry.getKey())); // 27 × waitForConnection, 3 × sendMail
// 27 wątków czeka na połączenie: brakuje połączeń albo ktoś ich nie oddaje.`, '') },
    20: { prompt: 'Porównaj trzy zrzuty co 50 ms i znajdź wątki, które cały czas stoją w tym samym miejscu jako BLOCKED. Jeden wątek utknij na blokadzie, drugi niech pracuje normalnie.', hint: 'Opis wątku: stan i cały stos jako tekst. Zostaw te, których opis się nie zmienił.', solution: imp(MAP, 'util.HashMap', 'util.Arrays') + DEMON + PAUSE + `static final Object LOCK = new Object();
static volatile int progress;

static Map<String, String> snapshot() {
    Map<String, String> result = new HashMap<>();
    Thread.getAllStackTraces().forEach((thread, stack) -> {
        if (thread.getState() == Thread.State.BLOCKED) result.put(thread.getName(), Arrays.toString(stack));
    });
    return result;
}

` + main(`start("pracuje", () -> {
    while (true) {
        progress = progress + 1;
        pause(1);
    }
});
synchronized (LOCK) { // main nie oddaje blokady
    start("utknął", () -> {
        synchronized (LOCK) {
            System.out.println("mam");
        }
    });
    pause(50);
    Map<String, String> suspects = snapshot();
    for (int i = 0; i < 2; i++) {
        pause(50);
        Map<String, String> next = snapshot();
        suspects.entrySet().removeIf(entry -> !entry.getValue().equals(next.get(entry.getKey())));
    }
    System.out.println("bez ruchu: " + suspects.keySet()); // [utknął]
}`, '') },
    21: { prompt: 'Zapisz zbiór nazw wątków przed i po fragmencie programu. Wypisz, które przybyły, a które zniknęły. Fragment kończy jeden wątek i zostawia nowy.', hint: 'Różnica zbiorów: skopiuj i removeAll().', solution: imp(SET, TS, 'util.stream.Collectors') + DEMON + PAUSE + `static Set<String> names() {
    return Thread.getAllStackTraces().keySet().stream()
            .map(thread -> thread.getName())
            .filter(name -> name.startsWith("app-"))
            .collect(Collectors.toCollection(() -> new TreeSet<>()));
}

static Set<String> minus(Set<String> a, Set<String> b) {
    Set<String> result = new TreeSet<>(a);
    result.removeAll(b);
    return result;
}

` + main(`Thread importer = start("app-import", () -> pause(100));
start("app-zegar", () -> pause(5000));
Set<String> before = names();

importer.join();
start("app-podgląd", () -> pause(5000)); // ktoś zapomniał go zamknąć

Set<String> after = names();
System.out.println("przybyły " + minus(after, before)); // [app-podgląd]
System.out.println("zniknęły " + minus(before, after)); // [app-import]
System.out.println("bez zmian " + minus(after, minus(after, before))); // [app-zegar]`, 'InterruptedException') },
    22: { prompt: 'Śledź stan jednego wątku co 5 ms i zapisuj tylko zmiany. Wątek śpi 80 ms, potem przez 80 ms czeka na zajętą blokadę i kończy.', hint: 'Porównuj z ostatnim zapisanym stanem. Zacznij przed start().', solution: imp(LI, AL) + PAUSE + `static final Object LOCK = new Object();

` + main(`Thread worker = new Thread(() -> {
    pause(80);
    synchronized (LOCK) {
        LOCK.notifyAll();
    }
});
Thread holder = new Thread(() -> {
    synchronized (LOCK) {
        pause(160);
    }
});
List<Thread.State> history = new ArrayList<>(List.of(worker.getState()));
holder.start();
pause(10); // blokada na pewno zajęta
worker.start();
while (history.getLast() != Thread.State.TERMINATED) {
    Thread.State state = worker.getState();
    if (state != history.getLast()) history.add(state);
    pause(5);
}
System.out.println(history); // [NEW, TIMED_WAITING, BLOCKED, TERMINATED], czasem jeszcze RUNNABLE
// Pytanie co 5 ms nie zobaczy krótszych stanów. Pełną historię nagrywa JFR.`, '') },
    23: { prompt: 'Zapisz do pliku tekstowego zrzut wątków „sklep-…” z pełnymi stosami, podobny do jstack. Sprawdź w pliku stany i nazwę metody, a potem go usuń.', hint: 'StringBuilder, Files.createTempFile() i Files.writeString().', solution: imp('nio.file.Files', 'nio.file.Path', 'io.IOException') + DEMON + PAUSE + `static volatile boolean stop;

static String dump(String prefix) {
    StringBuilder text = new StringBuilder();
    Thread.getAllStackTraces().forEach((thread, stack) -> {
        if (!thread.getName().startsWith(prefix)) return;
        text.append('"').append(thread.getName()).append("\\" ").append(thread.getState()).append("\\n");
        for (StackTraceElement element : stack) text.append("    at ").append(element).append("\\n");
        text.append("\\n");
    });
    return text.toString();
}

static void exportOrders() {
    pause(3000);
}

` + main(`start("sklep-eksport", () -> exportOrders());
start("sklep-pętla", () -> {
    while (!stop) Thread.onSpinWait();
});
pause(100);
Path file = Files.createTempFile("zrzut", ".txt");
try {
    Files.writeString(file, dump("sklep-"));
    String text = Files.readString(file);
    System.out.println("linii " + text.lines().count());
    System.out.println(text.contains("\\"sklep-eksport\\" TIMED_WAITING") + " " + text.contains("exportOrders")); // true true
    System.out.println(text.contains("\\"sklep-pętla\\" RUNNABLE")); // true
} finally {
    Files.deleteIfExists(file);
}
stop = true;`, 'IOException') },
    24: { prompt: 'Napisz diagnose(licznik postępu): zwraca „zakleszczenie”, „brak postępu” albo „OK”. Sprawdź trzy przypadki: praca, kręcenie się bez skutku i zakleszczenie.', hint: 'Postęp mierz licznikiem skończonych zadań przed i po 100 ms.', solution: imp(MF, 'util.function.LongSupplier', C + 'atomic.AtomicLong') + DEMON + PAUSE + DEAD + `static String diagnose(LongSupplier finishedTasks) {
    if (ManagementFactory.getThreadMXBean().findDeadlockedThreads() != null) return "zakleszczenie";
    long before = finishedTasks.getAsLong();
    pause(100);
    return finishedTasks.getAsLong() > before ? "OK" : "brak postępu";
}

` + main(`AtomicLong done = new AtomicLong();
start("pracuje", () -> {
    while (true) {
        pause(5);
        done.incrementAndGet();
    }
});
System.out.println(diagnose(() -> done.get())); // OK

AtomicLong neverDone = new AtomicLong(), attempts = new AtomicLong();
start("próbuje", () -> {
    while (true) {
        attempts.incrementAndGet(); // ciągle zajęty, nic nie kończy
        pause(1);
    }
});
System.out.println(diagnose(() -> neverDone.get())); // brak postępu

startDeadlock();
pause(150);
System.out.println(diagnose(() -> done.get())); // zakleszczenie, choć inne wątki pracują`, '') },
    25: { prompt: 'Jeden z czterech wątków zajmuje cały rdzeń. Znajdź go, mierząc czas procesora każdego wątku w odstępie 200 ms.', hint: 'ThreadMXBean.getThreadCpuTime(id) zwraca nanosekundy pracy, bez czekania.', solution: imp(MF, MX, MAP, 'util.HashMap') + DEMON + PAUSE + `static volatile boolean stop;

static Map<String, Long> cpuTimes(String prefix) {
    ThreadMXBean bean = ManagementFactory.getThreadMXBean();
    Map<String, Long> result = new HashMap<>();
    for (Thread thread : Thread.getAllStackTraces().keySet()) {
        if (thread.getName().startsWith(prefix)) result.put(thread.getName(), bean.getThreadCpuTime(thread.threadId()));
    }
    return result;
}

` + main(`for (int i = 0; i < 3; i++) start("w-czeka-" + i, () -> pause(5000));
start("w-pętla", () -> {
    while (!stop) Thread.onSpinWait();
});
pause(50);
Map<String, Long> before = cpuTimes("w-");
pause(200);
Map<String, Long> after = cpuTimes("w-");
String hottest = null;
long most = -1;
for (String name : after.keySet()) {
    long used = after.get(name) - before.getOrDefault(name, 0L);
    if (used > most) {
        most = used;
        hottest = name;
    }
}
System.out.println("najwięcej: " + hottest + ", " + most / 1_000_000 + " ms z 200"); // w-pętla, prawie 200
stop = true;
// W zrzucie z jstack to samo pokazuje pole cpu= przy każdym wątku.`, '') },
    26: { prompt: 'Uruchom falę 20 wątków po 100 ms. Odczytaj największą liczbę wątków z ThreadMXBean, zaczynając pomiar od nowa. Czemu to lepsze niż własne sprawdzanie co jakiś czas?', hint: 'resetPeakThreadCount() i getPeakThreadCount().', solution: imp(MF, MX) + PAUSE + main(`ThreadMXBean bean = ManagementFactory.getThreadMXBean();
bean.resetPeakThreadCount();
int before = bean.getThreadCount();
Thread[] threads = new Thread[20];
for (int i = 0; i < 20; i++) {
    threads[i] = new Thread(() -> pause(100), "fala-" + i);
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println("w szczycie przybyło co najmniej 20: " + (bean.getPeakThreadCount() - before >= 20)); // true
System.out.println("teraz fali już nie ma: " + (bean.getThreadCount() < before + 20)); // true
// Własne sprawdzanie co 200 ms mogłoby w ogóle nie trafić na tę falę.`, 'InterruptedException') },
    27: { prompt: 'Metoda obsługi żądania tworzy pulę i jej nie zamyka. Zmierz liczbę wątków po 5, 10 i 15 żądaniach. Napraw metodę i porównaj.', hint: 'Każda porzucona pula zostawia swoje wątki. Naprawa: jedna wspólna pula albo try.', solution: imp(EX, ES, LI, AL, C + 'Future', C + 'ExecutionException') + `static ExecutorService pool() {
    return Executors.newFixedThreadPool(2, task -> {
        Thread thread = new Thread(task, "żądanie");
        thread.setDaemon(true); // tylko po to, by ten przykład mógł się skończyć
        return thread;
    });
}

static void leaking() throws Exception {
    ExecutorService pool = pool();
    Future<?> a = pool.submit(() -> { }), b = pool.submit(() -> { });
    a.get();
    b.get();
} // puli nikt nie zamknął

static void fixed() throws Exception {
    try (ExecutorService pool = pool()) {
        pool.submit(() -> { });
        pool.submit(() -> { });
    }
}

static long count() {
    return Thread.getAllStackTraces().keySet().stream().filter(thread -> thread.getName().equals("żądanie")).count();
}

` + main(`for (int i = 1; i <= 15; i++) fixed();
System.out.println("z zamykaniem: " + count()); // 0
for (int i = 1; i <= 15; i++) {
    leaking();
    if (i % 5 == 0) System.out.println("bez zamykania po " + i + ": " + count()); // 10, 20, 30
}`) },
    28: { prompt: 'Zbuduj krótki raport o programie: liczba wątków zwykłych i demonów, liczba w każdym stanie, zakleszczenia i najdłużej zablokowany wątek. Sprawdź go na programie z zakleszczeniem.', hint: 'ThreadMXBean.dumpAllThreads(false, false) da ThreadInfo wszystkich wątków. Czas blokady wymaga setThreadContentionMonitoringEnabled(true).', solution: imp(MF, MX, TI, MAP, TM) + DEMON + PAUSE + DEAD + `static void report() {
    ThreadMXBean bean = ManagementFactory.getThreadMXBean();
    Map<Thread.State, Integer> states = new TreeMap<>();
    int daemons = 0, ordinary = 0;
    ThreadInfo longest = null;
    for (ThreadInfo info : bean.dumpAllThreads(false, false)) {
        states.merge(info.getThreadState(), 1, Integer::sum);
        if (info.isDaemon()) daemons++;
        else ordinary++;
        if (info.getThreadState() == Thread.State.BLOCKED
                && (longest == null || info.getBlockedTime() > longest.getBlockedTime())) longest = info;
    }
    long[] deadlocked = bean.findDeadlockedThreads();
    System.out.println("zwykłe " + ordinary + ", demony " + daemons);
    System.out.println("stany " + states);
    System.out.println("zakleszczone " + (deadlocked == null ? 0 : deadlocked.length)); // 2
    if (longest != null) {
        System.out.println("zablokowany od ponad 100 ms: " + (longest.getBlockedTime() > 100)); // true
    }
}

` + main(`ManagementFactory.getThreadMXBean().setThreadContentionMonitoringEnabled(true);
startDeadlock();
start("sprzątanie", () -> pause(5000));
pause(300);
report();`, '') },
    29: { prompt: 'Zmierz, ile trwa getAllStackTraces() przy 10, 100 i 400 wątkach. Czy można wywoływać je co sekundę? A przy każdym żądaniu?', hint: 'Najlepszy czas z 10 prób. Wątki zatrzymaj na CountDownLatch.', solution: imp(CDL) + `static long measureMicros(int count) throws InterruptedException {
    CountDownLatch started = new CountDownLatch(count), finish = new CountDownLatch(1);
    for (int i = 0; i < count; i++) {
        new Thread(() -> {
            started.countDown();
            try {
                finish.await();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }).start();
    }
    started.await();
    long best = Long.MAX_VALUE;
    for (int i = 0; i < 10; i++) {
        long begin = System.nanoTime();
        Thread.getAllStackTraces();
        best = Math.min(best, System.nanoTime() - begin);
    }
    finish.countDown();
    return best / 1000;
}

` + main(`for (int count : new int[]{10, 100, 400}) {
    System.out.println(count + " wątków: " + measureMicros(count) + " µs"); // rośnie z liczbą wątków
}
// Co sekundę: bez znaczenia. Przy każdym żądaniu: nie, bo na czas zdjęcia
// Java wstrzymuje wszystkie wątki.`, 'InterruptedException') },
    30: { prompt: 'Zrób strażnika: co 50 ms sprawdza zakleszczenie i po wykryciu raz zapisuje raport do pliku. Uruchom najpierw zdrowy program, potem zakleszczenie. Sprawdź, że raport jest jeden.', hint: 'AtomicBoolean.compareAndSet(false, true) pilnuje jednego zapisu. Wyjątek w zadaniu okresowym zatrzymałby strażnika, więc go łap.', solution: imp(MF, MX, TI, EX, SES, TU, AI, C + 'atomic.AtomicBoolean', 'nio.file.Files', 'nio.file.Path', 'io.IOException') + DEMON + PAUSE + DEAD + `static class Guard implements AutoCloseable {
    private final ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();
    private final AtomicBoolean reported = new AtomicBoolean();
    final AtomicInteger checks = new AtomicInteger(), files = new AtomicInteger();

    Guard(Path file) {
        timer.scheduleWithFixedDelay(() -> {
            try {
                check(file);
            } catch (Exception e) {
                System.out.println("strażnik: " + e.getMessage()); // i sprawdza dalej
            }
        }, 0, 50, TimeUnit.MILLISECONDS);
    }

    private void check(Path file) throws IOException {
        checks.incrementAndGet();
        ThreadMXBean bean = ManagementFactory.getThreadMXBean();
        long[] ids = bean.findDeadlockedThreads();
        if (ids == null || !reported.compareAndSet(false, true)) return;
        StringBuilder text = new StringBuilder("ZAKLESZCZENIE\\n");
        for (ThreadInfo info : bean.getThreadInfo(ids, 20)) text.append(info); // nazwa, stan, blokada i stos
        Files.writeString(file, text);
        files.incrementAndGet();
    }

    @Override
    public void close() {
        timer.shutdownNow();
    }
}

` + main(`Path file = Files.createTempFile("straznik", ".txt");
try (Guard guard = new Guard(file)) {
    pause(200);
    System.out.println("zdrowy program, raportów " + guard.files.get()); // 0
    startDeadlock();
    pause(400);
    System.out.println("po zakleszczeniu, raportów " + guard.files.get()); // 1
    String text = Files.readString(file);
    System.out.println(text.contains("przelew-1") && text.contains("przelew-2") && text.contains("BLOCKED")); // true
    System.out.println("sprawdzał wiele razy: " + (guard.checks.get() > 5)); // true
} finally {
    Files.deleteIfExists(file);
}`, 'IOException') },
  },
  quiz: {
    1: Q('B', 'Czemu błędy w wątkach trudniej znaleźć niż zwykłe?', ['Bo wątki nie mogą pisać do logu', 'Bo przy każdym uruchomieniu kolejność może być inna', 'Bo debuger nie działa w Javie', 'Bo wyjątki w wątkach nie mają stosu'], 'Ten sam program raz działa, a raz nie. Dlatego zbiera się ślady, a nie tylko uruchamia ponownie.'),
    2: Q('B', 'Po co nadawać wątkom nazwy?', ['Żeby system przydzielał im więcej czasu', 'Żeby w logu było widać, kto pisze', 'Bo Java tego wymaga', 'Żeby dostały wyższy priorytet'], '„platnosci-2” mówi, o co chodzi. „pool-3-thread-2” nie mówi nic.'),
    3: Q('C', 'Czym jest zrzut wątków?', ['Usunięciem wszystkich wątków', 'Kopią dysku programu', 'Zdjęciem tego, co robi teraz każdy wątek', 'Spisem wszystkich klas i metod w projekcie'], 'Zawiera nazwę, stan i stos wywołań. Program po zdjęciu działa dalej.'),
    4: Q('B', 'Kiedy zrzut wątków pomaga najbardziej?', ['Gdy kod się nie kompiluje', 'Gdy program stoi albo jest bardzo wolny', 'Gdy brakuje miejsca na dysku', 'Gdy wynik dodawania czasem jest zły o jeden'], 'Pokazuje miejsce czekania. Zgubionego dodania w nim nie zobaczysz.'),
    5: Q('C', 'Czym zrobisz zrzut działającego programu, znając jego numer?', ['javac 12345', 'java -version', 'jstack 12345', 'jar tf 12345'], 'Numer (PID) znajdziesz przez jps -l. Oba narzędzia są w JDK.'),
    6: Q('D', 'Które polecenie robi to samo co jstack?', ['jps 12345', 'jshell 12345', 'javap 12345', 'jcmd 12345 Thread.print'], 'jcmd ma więcej funkcji, np. start nagrania JFR i zrzut wątków wirtualnych.'),
    7: Q('B', 'Jak pobrać stosy wszystkich zwykłych wątków z kodu?', ['Thread.currentThread().getName()', 'Thread.getAllStackTraces()', 'Runtime.getRuntime().exit(0)', 'System.getenv()'], 'Dostajesz mapę: wątek → stos. Stan odczytasz z getState().'),
    8: Q('B', 'Co pokaże wykres wątków w VisualVM?', ['Błędy składni', 'Stany wątków w czasie', 'Zapytania wysłane do bazy', 'Ruch w sieci'], 'Długi pas jednego koloru BLOCKED rzuca się w oczy szybciej niż w tekście.'),
    9: Q('C', 'Zatrzymałeś program w debugerze IntelliJ. Gdzie zobaczysz inne wątki?', ['W oknie Git', 'W oknie Terminal', 'Na liście wątków w panelu debugera', 'Nigdzie, debuger pokazuje tylko wątek main'], 'Możesz się między nimi przełączać i oglądać zmienne każdego z nich.'),
    10: Q('B', 'Co wpisać do logu, by odtworzyć historię jednego zamówienia?', ['Tylko „ok” i „błąd”', 'Nazwę wątku i numer zamówienia', 'Kolor tekstu', 'Rozmiar wolnej pamięci i liczbę rdzeni'], 'Linie różnych zamówień się mieszają. Po numerze wybierzesz właściwe.'),
    11: Q('D', 'Wątek ma stan BLOCKED. Na co czeka?', ['Na odpowiedź z sieci', 'Na koniec sleep()', 'Na nowe zadanie w puli', 'Na synchronized zajęte przez inny wątek'], 'W zrzucie jest numer blokady. Szukaj wątku, który ma przy niej słowo locked.'),
    12: Q('C', 'W zrzucie: „waiting to lock <0x0000a1>”. Czego szukasz dalej?', ['Pliku o nazwie 0x0000a1', 'Drugiego zrzutu, zrobionego wczoraj', 'Wątku z „locked <0x0000a1>”', 'Klasy o tym numerze'], 'To on trzyma blokadę. Jego stos powie, czemu jej nie oddaje.'),
    13: Q('D', 'W tym zrzucie: kto wstrzymuje zapis?', ['Baza danych', 'zapis-1 sam siebie', 'Wątek main', 'raport, bo śpi i trzyma blokadę'], 'raport ma „locked <0x0000a1>”, a na tę samą blokadę czeka zapis-1. Sen wewnątrz blokady to błąd.', DUMP),
    14: Q('D', 'Ile zrzutów zrobić, gdy program stoi?', ['Jeden wystarczy', 'Żadnego, od razu restart', 'Sto zrzutów w ciągu jednej sekundy, dla pewności', 'Kilka, co kilka–kilkanaście sekund'], 'Wątek stojący w tej samej linii na każdym z nich naprawdę utknął.'),
    15: Q('D', 'Klient dzwoni: sklep stoi. Co zrobić przed restartem?', ['Wyczyścić logi', 'Zaktualizować Javę', 'Nic, restart jest najważniejszy', 'Zapisać zrzuty wątków'], 'Trwa to kilka sekund, a po restarcie nie będzie już czego badać.'),
    16: Q('C', 'Co wypisze:', ['RUNNABLE', 'TERMINATED', 'NEW', 'WAITING'], 'Wątek utworzony, ale jeszcze nieuruchomiony, jest w stanie NEW.', M('', 'Thread thread = new Thread(() -> { });\nSystem.out.println(thread.getState());')),
    17: Q('B', 'Procesor 0%, a program nie odpowiada. Co podejrzewasz?', ['Pętlę bez końca, która liczy w kółko to samo', 'Czekanie: blokadę, sieć lub pustą kolejkę', 'Za szybki komputer', 'Błąd kompilacji'], 'Nikt nie liczy, więc wszyscy na coś czekają. Zrzut powie na co.'),
    18: Q('A', 'Jeden rdzeń zajęty w 100% od godziny. Co podejrzewasz?', ['Wątek w pętli bez końca', 'Zakleszczenie dwóch wątków na synchronized', 'Wątek w sleep()', 'Pustą kolejkę zadań'], 'Czekające wątki nie zużywają procesora. Sprawdź, który ma największe cpu=.'),
    19: Q('A', 'Wątki puli stoją w LinkedBlockingQueue.take() jako WAITING. Czy to awaria?', ['Nie, czekają na zadania', 'Tak, to zakleszczenie całej puli', 'Tak, wyciek pamięci', 'Nie, bo to demony'], 'Tak wygląda zwykła bezczynna pula. Kłopot jest wtedy, gdy zadania powinny już tam być.'),
    20: Q('C', 'Na górze stosu widzisz java.lang.Thread.sleep. Co czytasz dalej?', ['Nic, wiadomo wszystko', 'Ostatnią linię stosu', 'Pierwszą niżej linię z własnego kodu', 'Tylko nazwę wątku'], 'Metoda biblioteki mówi, co się dzieje, a Twoja linia, gdzie i po co.'),
    21: Q('A', 'Jak nazwać wątki puli?', ['Podać własną fabrykę wątków', 'Wywołać pool.setName() po utworzeniu', 'Nazwać tak zmienną', 'Dodać komentarz'], 'Najkrócej: Thread.ofPlatform().name("mail-", 1).factory().'),
    22: Q('C', 'Liczba wątków: rano 50, w południe 400, wieczorem 900. Co podejrzewasz?', ['Zakleszczenie dwóch wątków, które się namnożyło', 'Zbyt krótkie nazwy', 'Wyciek: ktoś tworzy pule i ich nie zamyka', 'Zwykłe działanie puli'], 'Zrób zrzut i policz nazwy. Setki „pool-N-thread-1” z różnym N to pewny ślad.'),
    23: Q('D', 'Co wypisze:', ['Thread-0', 'main', 'null', 'zapis-1'], 'Drugi argument konstruktora to nazwa wątku.', M('', 'Thread thread = new Thread(() -> System.out.println(Thread.currentThread().getName()), "zapis-1");\nthread.start();\nthread.join();')),
    24: Q('A', 'Dopisałeś println i błąd zniknął. Co to znaczy?', ['Zmieniły się czasy, a błąd dalej tam jest', 'println naprawił wspólne dane', 'Błąd był tylko w konsoli', 'Kompilator usunął błąd'], 'To częste przy wyścigach. Znajdź wspólne dane bez ochrony, zamiast zostawiać println.'),
    25: Q('C', 'Zatrzymałeś jeden wątek w debugerze na minutę, a program zgłasza przekroczenia czasu. Czemu?', ['Debuger psuje sieć', 'To prawdziwa awaria', 'Inne wątki czekają na zatrzymany', 'Zegar komputera stanął'], 'Debuger mocno zmienia czasy. Dla problemów z czasem lepsze są logi i JFR.'),
    26: Q('A', 'Jak zatrzymać w IntelliJ tylko jeden wątek, a resztę zostawić?', ['Ustawić w punkcie przerwania Suspend: Thread', 'Wyłączyć pozostałe rdzenie', 'Usunąć inne wątki z kodu', 'Nie da się'], 'Domyślnie stają wszystkie. Tryb Thread pozwala ręcznie wywołać niekorzystną kolejność.'),
    27: Q('A', 'Co wypisze:', ['TERMINATED', 'RUNNABLE', 'NEW', 'BLOCKED'], 'Po join() wątek na pewno skończył pracę.', M('', 'Thread thread = new Thread(() -> { });\nthread.start();\nthread.join();\nSystem.out.println(thread.getState());')),
    28: Q('C', 'Wątek czeka na odpowiedź z sieci. Jaki stan często pokaże zrzut zwykłego wątku?', ['BLOCKED', 'NEW', 'RUNNABLE', 'TERMINATED'], 'Java nie widzi czekania w systemie. Poznasz je po metodach z nazwą socket lub read na stosie.'),
    29: Q('D', 'jstack wypisał „Found one Java-level deadlock”. Co masz?', ['Listę wolnych metod', 'Pętlę bez końca', 'Brak pamięci', 'Nazwy zakleszczonych wątków i ich blokady'], 'Poniżej jest napisane, kto na kogo czeka. Popraw kolejność brania blokad.'),
    30: Q('A', 'Dwa wątki czekają na siebie przez kolejki, a nie przez blokady. Czy jstack ogłosi zakleszczenie?', ['Nie, zobaczysz tylko WAITING', 'Tak, zawsze', 'Tak, po minucie', 'Nie, bo kolejek nie widać na stosie'], 'Wykrywane są cykle na synchronized i Lock. Resztę trzeba wyczytać ze stosów.'),
    31: Q('D', 'Co zwraca findDeadlockedThreads(), gdy wszystko jest w porządku?', ['Pustą tablicę', '0', 'Wyjątek', 'null'], 'Sprawdź to przed użyciem wyniku, inaczej dostaniesz NullPointerException.'),
    32: Q('B', 'Co wypisze:', ['b a main', 'c b a', 'a b c', 'main a b'], 'Pierwszy element to getStackTrace(), a potem metody od najświeższej.', M('static void a() {\n    b();\n}\n\nstatic void b() {\n    c();\n}\n\nstatic void c() {\n    StackTraceElement[] stack = Thread.currentThread().getStackTrace();\n    System.out.println(stack[1].getMethodName() + " " + stack[2].getMethodName() + " " + stack[3].getMethodName());\n}', 'a();')),
    33: Q('C', 'Zrzut ma 200 wątków, a 180 stoi w getConnection(). Co to mówi?', ['Program ma za mało wątków', 'Procesor jest za wolny', 'Brakuje połączeń do bazy', 'Zrzut jest uszkodzony'], 'Teraz sprawdź pozostałe 20: to one trzymają połączenia i coś długo robią.'),
    34: Q('B', 'Czy zwykły jstack pokaże 10 000 wątków wirtualnych?', ['Tak, wszystkie', 'Nie, użyj jcmd Thread.dump_to_file', 'Tak, ale bez nazw', 'Nie da się ich obejrzeć'], 'Plik można zapisać jako tekst albo JSON i przeszukać.'),
    35: Q('C', 'Test wisi raz na 200 uruchomień na serwerze. Co dodać do testu?', ['Dłuższą nazwę', 'Thread.sleep(1000)', 'Limit czasu i zrzut wątków po jego przekroczeniu', 'Trzykrotne powtórzenie testu, aż w końcu przejdzie'], 'Następnym razem dostaniesz dowód, a nie tylko „przekroczono czas”.'),
    36: Q('D', 'Jak sprawdzić, który wątek zużywa procesor?', ['getName()', 'getState()', 'isAlive()', 'ThreadMXBean.getThreadCpuTime()'], 'Zmierz dwa razy i porównaj różnicę. RUNNABLE nie zawsze oznacza liczenie.'),
    37: Q('C', 'Czemu getState() == RUNNABLE nie dowodzi, że wątek liczy?', ['Bo stan wątku odświeża się tylko raz na minutę', 'Bo RUNNABLE oznacza koniec', 'Bo może czekać na sieć albo na wolny rdzeń', 'Bo getState() zawsze zwraca RUNNABLE'], 'Stan mówi „może działać”. Czas procesora mówi, ile naprawdę działał.'),
    38: Q('D', 'Co wypisze:', ['BLOCKED', 'NEW', 'RUNNABLE', 'TIMED_WAITING'], 'sleep() to czekanie z limitem czasu.', M('', 'Thread thread = new Thread(() -> {\n    try {\n        Thread.sleep(2000);\n    } catch (InterruptedException e) {\n        return;\n    }\n});\nthread.setDaemon(true);\nthread.start();\nThread.sleep(200);\nSystem.out.println(thread.getState());')),
    39: Q('A', 'Czym różni się WAITING od TIMED_WAITING?', ['Drugi ma limit czasu', 'Pierwszy oznacza błąd', 'Drugi zużywa procesor', 'Pierwszy trwa najwyżej sekundę'], 'join() to WAITING, a join(1000) to TIMED_WAITING. Czekanie bez limitu może się nigdy nie skończyć.'),
    40: Q('B', 'Wątek czeka na ReentrantLock.lock(). Jaki stan zobaczysz?', ['BLOCKED', 'WAITING', 'RUNNABLE', 'NEW'], 'BLOCKED dotyczy synchronized. Przy Lock szukaj na stosie metody lock().'),
    41: Q('D', 'Zadanie z submit() zginęło bez śladu. Gdzie jest wyjątek?', ['W logu systemu operacyjnego', 'W main', 'Nie było go', 'W zwróconym Future'], 'Wywołaj get() albo złap i zapisz wyjątek w samym zadaniu.'),
    42: Q('D', 'Wątek w pętli złapał wyjątek w pustym catch. Jaki objaw zobaczysz?', ['Program od razu się skończy z kodem błędu', 'Czerwony ekran', 'Wyjątek w main', 'Praca się nie posuwa, a w logu cisza'], 'Pusty catch usuwa najważniejszy dowód. Zawsze zapisz wyjątek ze stosem.'),
    43: Q('C', 'Co wypisze:', ['[main] brak ceny', '[Thread-0] IllegalStateException', '[zam-7] brak ceny', 'nic'], 'Obsługa niezłapanych wyjątków dostaje wątek i błąd.', M('', 'Thread thread = new Thread(() -> {\n    throw new IllegalStateException("brak ceny");\n}, "zam-7");\nthread.setUncaughtExceptionHandler((t, e) -> System.out.println("[" + t.getName() + "] " + e.getMessage()));\nthread.start();\nthread.join();')),
    44: Q('B', 'Do czego służy JFR (Java Flight Recorder)?', ['Do pisania testów', 'Do nagrywania pracy programu w czasie', 'Do kompilacji kodu', 'Do kopiowania bazy'], 'Zrzut to zdjęcie, a JFR to film: blokady, czekanie, procesor. Obciąża program zwykle o około 1%.'),
    45: Q('C', 'Kiedy wystarczy sam zrzut, a kiedy potrzebne jest nagranie?', ['Zrzut zawsze wystarczy', 'Nagranie tylko dla gier', 'Zrzut dla utknięcia, nagranie dla krótkich spowolnień', 'Nagranie, gdy kod się nie kompiluje'], 'Spowolnienia na 200 ms trudno złapać zdjęciem zrobionym ręcznie.'),
    46: Q('D', 'Licznik wychodzi raz 99 998, raz 100 000. Czym szukać?', ['Zrzutem wątków', 'Zegarkiem', 'Restartem', 'Przeglądem miejsc, które zmieniają wspólną zmienną'], 'Wyścig trwa ułamek mikrosekundy. Zrzut pokaże tylko zwykłą pracę.'),
    47: Q('A', 'Jak zwiększyć szansę, że test wykryje wyścig?', ['Wiele wątków, wspólny start i tysiące powtórzeń', 'Jeden wątek i długi sleep()', 'Uruchomić test raz, ale wolno', 'Dodać println w każdej linii'], 'CountDownLatch puszcza wszystkich naraz. Brak błędu nadal nie jest dowodem poprawności.'),
    48: Q('D', 'Co wypisze:', ['0', '1', '4', '3'], 'Trzy nazwy zaczynają się od „baza-”, a „mail-1” nie.', M('', 'long count = List.of("baza-1", "mail-1", "baza-2", "baza-3").stream()\n        .filter(name -> name.startsWith("baza-")).count();\nSystem.out.println(count);')),
    49: Q('B', 'Zmieniasz nazwę wątku puli na czas zadania. O czym pamiętać?', ['O zwiększeniu priorytetu tego wątku', 'O przywróceniu nazwy w finally', 'O zamknięciu puli', 'O restarcie wątku'], 'Inaczej następne zadanie będzie w logach miało cudzy numer.'),
    50: Q('C', 'Która nazwa puli najbardziej pomoże w nocy podczas awarii?', ['pool', 'x1', 'wysylka-maili', 'moja-pula-watkow-2'], 'Od razu wiadomo, która część programu stoi i do kogo dzwonić.'),
    51: Q('B', 'Log pokazuje czasy: „początek” 10:00:01, „koniec” 10:00:31. Czego brakuje, by znaleźć przyczynę?', ['Koloru', 'Wpisów między krokami', 'Nazwy pliku', 'Wersji systemu i Javy'], 'Zapisz czas po każdym większym kroku: baza, sieć, zapis. Zobaczysz, który trwa 29 sekund.'),
    52: Q('C', 'Linie „zapis początek” i „zapis początek” pojawiają się obok siebie bez „koniec”. Co to znaczy?', ['Log jest zepsuty', 'Program działa dwa razy wolniej niż zwykle', 'Dwa wątki są w tym miejscu naraz', 'Drugi zapis zastąpił pierwszy'], 'Jeśli to miejsce miało być chronione, właśnie znalazłeś brak blokady.'),
    53: Q('D', 'Czy kolejność linii w logu z wielu wątków dowodzi kolejności zdarzeń?', ['Tak, zawsze', 'Tak, jeśli są w jednym pliku', 'Tak, przy krótkich nazwach', 'Nie, zapis mógł nastąpić chwilę później'], 'Wątek może zostać wstrzymany między zdarzeniem a wpisem. Pewność daje dopiero join() lub blokada.'),
    54: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'null', '[]'], 'Nie ma zakleszczenia, więc metoda zwraca null, a nie pustą tablicę.', M('', 'System.out.println(java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads());')),
    55: Q('B', 'Jak zrobić zrzut programu uruchomionego w konsoli Windows, bez jstack?', ['Alt+F4', 'Ctrl+Break', 'Ctrl+C', 'Ctrl+S'], 'Zrzut pojawi się w konsoli programu. W Linuksie zrobi to kill -3, a program działa dalej.'),
    56: Q('A', 'Czym grozi kill -9 zamiast kill -3?', ['Zabija program bez zrzutu', 'Robi dziewięć zrzutów po kolei', 'Usuwa plik programu', 'Niczym, to to samo'], '-3 prosi o zrzut, -9 kończy natychmiast. Pomyłka kosztuje utratę dowodów.'),
    57: Q('B', 'Czy zrzut wątków przeszkadza klientom sklepu?', ['Tak, zamyka program', 'Zwykle nie, wstrzymuje go na chwilę', 'Tak, zatrzymuje sklep na około minutę', 'Nie, bo robi kopię programu'], 'Przy setkach wątków to zwykle milisekundy. Nie rób go jednak przy każdym żądaniu.'),
    58: Q('B', 'Program działa w kontenerze Docker. Jak zrobić zrzut?', ['Tylko po restarcie kontenera z nową wersją Javy', 'docker exec kontener jcmd 1 Thread.print', 'Nie da się', 'docker stop kontener'], 'Potrzebne jest JDK w obrazie. Sam JRE często nie ma jcmd, wtedy pomaga kill -3 1 i docker logs.'),
    59: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Działający wątek main znajduje się w zrzucie samego siebie.', M('', 'System.out.println(Thread.getAllStackTraces().containsKey(Thread.currentThread()));')),
    60: Q('C', 'Serwis ma 200 wątków, wszystkie w odczycie z sieci od 5 minut. Co naprawić?', ['Dodać 200 wątków', 'Skrócić nazwy', 'Ustawić limit czasu na zapytania', 'Usunąć logi'], 'Cudzy serwer nie odpowiada, a brak limitu zablokował całą pulę.'),
    61: Q('A', 'W trzech zrzutach wątek jest w innych metodach za każdym razem. Co to znaczy?', ['Pracuje, nie utknął', 'Jest zakleszczony z innym wątkiem', 'Skończył się', 'Zrzuty są błędne'], 'Jeśli mimo to nic nie kończy, może się kręcić w kółko. Sprawdź licznik skończonych zadań.'),
    62: Q('C', 'Wszystkie wątki pracują, a licznik skończonych zadań stoi. Co to może być?', ['Zakleszczenie', 'Brak pamięci dyskowej', 'Livelock: ciągłe ustępowanie lub ponawianie', 'Zwykła cisza nocna'], 'Procesor jest zajęty, ale postępu nie ma. Dlatego warto mierzyć skończone zadania, a nie ruch.'),
    63: Q('D', 'Która miara najlepiej pokaże, że program naprawdę działa?', ['Liczba wątków', 'Zajęta pamięć', 'Czas od startu', 'Liczba zadań skończonych w ostatniej minucie'], 'Wątki mogą istnieć i nic nie robić. Spadek tej liczby do zera to powód do alarmu.'),
    64: Q('B', 'Co wypisze:', ['false', 'true', 'BLOCKED', 'null'], 'main trzyma blokadę, więc drugi wątek na nią czeka.', M('', 'Object lock = new Object();\nThread thread = new Thread(() -> {\n    synchronized (lock) {\n        lock.notifyAll();\n    }\n});\nsynchronized (lock) {\n    thread.start();\n    Thread.sleep(200);\n    System.out.println(thread.getState() == Thread.State.BLOCKED);\n}\nthread.join();')),
    65: Q('A', 'Który wątek trzyma program po końcu main?', ['Szukaj w zrzucie wątku bez słowa daemon', 'Ten o najdłuższej nazwie', 'Zawsze wątek odśmiecania', 'Ostatni na liście'], 'Zwykle to niezamknięta pula albo Timer.'),
    66: Q('B', 'W kodzie jest catch (InterruptedException e) { }. Jaki problem zobaczysz przy zamykaniu?', ['Program zamknie się, zanim zapisze swoje dane', 'Wątek zignoruje prośbę i będzie działał dalej', 'Wątek zmieni nazwę', 'Pula się powiększy'], 'W zrzucie po shutdownNow() ten wątek nadal pracuje. Przywróć przerwanie i wyjdź z pętli.'),
    67: Q('B', 'Zrzut chcesz wkleić na publiczne forum. Co najpierw?', ['Nic, to tylko tekst', 'Usunąć nazwy klientów, adresy i nazwy firmowe', 'Zamienić na obrazek', 'Dodać hasło do puli'], 'W nazwach wątków i pakietów bywają dane, których nie wolno ujawniać.'),
    68: Q('B', 'Pule pokazują pool-1-thread-1, pool-2-thread-1, …, pool-300-thread-1. Co jest w kodzie?', ['Jedna duża pula', 'Nowa pula tworzona przy każdym wywołaniu', '300 rdzeni', 'Zakleszczenie'], 'Pulę utwórz raz i trzymaj w polu albo zamykaj blokiem try.'),
    69: Q('C', 'Co wypisze:', ['pool-1-thread-1', 'mail-0', 'mail-1', 'mail-'], 'Fabryka numeruje wątki od podanej liczby 1.', M('', 'ThreadFactory factory = Thread.ofPlatform().name("mail-", 1).factory();\ntry (ExecutorService pool = Executors.newFixedThreadPool(1, factory)) {\n    System.out.println(pool.submit(() -> Thread.currentThread().getName()).get());\n}')),
    70: Q('A', 'Zadanie okresowe przestało się uruchamiać po tygodniu. Pierwszy trop?', ['Rzuciło wyjątek, więc harmonogram je porzucił', 'Skończyły się numery wątków', 'Zegar się cofnął', 'Zadanie stało się demonem'], 'Złap wyjątki w środku zadania i zapisz je w logu. Wtedy następne uruchomienia będą działać.'),
    71: Q('A', 'elapsed=3600s, cpu=12ms przy wątku. Co to mówi?', ['Przez godzinę prawie tylko czekał', 'Pracował przez godzinę bez żadnej przerwy', 'Skończył się po 12 ms', 'Zajmuje 12 MB'], 'elapsed to wiek wątku, a cpu to czas prawdziwej pracy.'),
    72: Q('C', 'elapsed=600s, cpu=598000ms. Co to mówi?', ['Wątek śpi', 'Wątek czeka na odpowiedź bazy', 'Wątek liczy bez przerwy', 'Wątek dopiero powstał'], '598 z 600 sekund na procesorze. Zobacz, w której pętli stoi.'),
    73: Q('D', 'Jak znaleźć w dużym zrzucie zablokowane wątki?', ['Czytać od początku do końca', 'Policzyć linie', 'Wydrukować go', 'Wyszukać tekst BLOCKED'], 'Potem znajdź numer blokady i jego posiadacza. Do dużych zrzutów są też gotowe analizatory.'),
    74: Q('D', 'Co wypisze:', ['{1=a, 2=b}', '3', '{a=1, b=1}', '{a=2, b=1}'], 'Tak grupuje się wątki według miejsca, w którym stoją.', M('', 'Map<String, Integer> places = new TreeMap<>();\nfor (String place : List.of("a", "b", "a")) places.merge(place, 1, Integer::sum);\nSystem.out.println(places);')),
    75: Q('A', 'Po czym poznasz, że wątek utknął na dobre?', ['Ten sam wątek, ta sama linia, kilka zrzutów', 'Jeden wątek w stanie WAITING', 'Dużo demonów', 'Krótki stos'], 'Pojedynczy zrzut mógł trafić na zwykłe, krótkie czekanie.'),
    76: Q('A', 'Wątek od 5 minut stoi w zapisie do logu, a 50 innych czeka na blokadę loggera. Co podejrzewasz?', ['Pełny lub bardzo wolny dysk', 'Za mało wątków', 'Zły priorytet', 'Zbyt krótkie wiadomości w logu'], 'Wspólna blokada wokół wolnego dysku zatrzymuje wszystkich. Pisz logi w tle przez kolejkę.'),
    77: Q('C', 'Po co zapisywać wyjątek ze stosem, a nie samym komunikatem?', ['Żeby log był dłuższy', 'Bo tak szybciej', 'Bo komunikat nie mówi, która linia zawiodła', 'Bo Java tego wymaga'], 'log.error("zapis nieudany", e) zapisze całość. Samo e.getMessage() bywa równe null.'),
    78: Q('C', 'Co wypisze:', ['zapis zapis', 'zapis [7] zapis [7]', 'zapis [7] zapis', '[7] zapis'], 'Na czas zadania nazwa ma dopisek, a potem wraca stara.', M('', 'Thread me = Thread.currentThread();\nme.setName("zapis");\nString old = me.getName();\nme.setName(old + " [7]");\nSystem.out.print(me.getName() + " ");\nme.setName(old);\nSystem.out.println(me.getName());')),
    79: Q('A', 'Strażnik co 10 s sprawdza zakleszczenie. Co powinien zrobić po wykryciu?', ['Zapisać zrzut i powiadomić ludzi', 'Zabić losowy wątek', 'Nic', 'Zwiększyć pulę'], 'Program sam się z tego nie wydostanie. Zapisz dowody, a potem kontrolowany restart.'),
    80: Q('D', 'Czemu nie wołać Thread.getAllStackTraces() przy każdym żądaniu?', ['Bo działa tylko raz', 'Bo usuwa wątki', 'Bo wymaga internetu', 'Bo wstrzymuje wszystkie wątki na chwilę'], 'Raz na kilka sekund to nic, ale tysiąc razy na sekundę spowolni program.'),
    81: Q('D', 'Błąd pojawia się tylko na serwerze z 32 rdzeniami. Czemu nie u Ciebie na 4?', ['Serwer zawsze ma inną Javę niż laptop', 'Laptop ukrywa błędy', 'Serwer jest starszy', 'Więcej wątków naraz to więcej zderzeń'], 'Uruchom test z dużą liczbą wątków i powtórzeń, najlepiej na podobnej maszynie.'),
    82: Q('A', 'Co wypisze:', ['WAITING', 'BLOCKED', 'TIMED_WAITING', 'RUNNABLE'], 'await() bez limitu czasu to stan WAITING.', M('', 'CountDownLatch latch = new CountDownLatch(1);\nThread thread = new Thread(() -> {\n    try {\n        latch.await();\n    } catch (InterruptedException e) {\n        return;\n    }\n});\nthread.start();\nThread.sleep(200);\nSystem.out.println(thread.getState());\nlatch.countDown();')),
    83: Q('D', 'Dwa zrzuty: w pierwszym jest wątek app-podglad, w drugim, godzinę później, jest ich 60. Co robisz?', ['Zwiększasz pamięć', 'Usuwasz pierwszy zrzut', 'Zmieniasz nazwę', 'Szukasz miejsca, które tworzy app-podglad'], 'Dobra nazwa prowadzi prosto do kodu. Porównywanie zrzutów pokazuje, co przybywa.'),
    84: Q('B', 'OutOfMemoryError: unable to create native thread. Co najpierw?', ['Zwiększyć -Xmx', 'Policzyć wątki i sprawdzić, kto je tworzy', 'Usunąć logi', 'Zmienić procesor'], 'Brakuje miejsca poza stertą lub limitu systemu. Większe -Xmx może nawet pogorszyć sytuację.'),
    85: Q('D', 'Zakleszczenie zdarza się raz w miesiącu. Jak znaleźć je szybciej w teście?', ['Czekać miesiąc', 'Dodać logi w main', 'Zmniejszyć liczbę wątków do 1', 'Wstawić krótką pauzę między dwie blokady'], 'Pauza poszerza niebezpieczne okno. W teście błąd wyjdzie wtedy od razu.'),
    86: Q('D', 'Która informacja z raportu użytkownika jest najcenniejsza?', ['„Nie działa”', '„Jest wolno”', '„Wczoraj było lepiej”', '„Stoi od 10:42, zamówienie 731”'], 'Czas i numer prowadzą prosto do właściwych linii w logu.'),
    87: Q('A', 'Wątek BLOCKED w jednym zrzucie, a w dwóch następnych pracuje. Czy to awaria?', ['Nie, chwilę czekał na blokadę', 'Tak, zakleszczenie', 'Tak, wyciek wątków', 'Nie, bo BLOCKED to normalna praca'], 'Krótkie czekanie jest zwyczajne. Martw się, gdy na jednej blokadzie stoi wielu i to długo.'),
    88: Q('A', 'Co wypisze:', ['3', '2', '6', '1'], 'Początek dodaje 1, koniec odejmuje 1. Najwięcej było trzy naraz.', M('', 'int now = 0, most = 0;\nfor (int change : new int[]{1, 1, -1, 1, 1, -1, -1, -1}) {\n    now += change;\n    most = Math.max(most, now);\n}\nSystem.out.println(most);')),
    89: Q('B', 'Każda linia logu ma czas z dokładnością do sekundy. Czemu to za mało?', ['Bo zapis sekund zajmuje za dużo miejsca', 'Bo wątki robią tysiące rzeczy na sekundę', 'Bo zegar się myli', 'Bo log musi być krótki'], 'Użyj co najmniej milisekund. Inaczej nie ustalisz nawet przybliżonej kolejności.'),
    90: Q('B', 'Wspólna zmienna bez ochrony, ale „w testach działa”. Co odpowiesz?', ['Dobrze, testy decydują', 'Test nie dowodzi braku wyścigu, popraw to', 'Trzeba dodać println', 'Trzeba uruchomić test wolniej'], 'Zależy to od czasu, sprzętu i wersji Javy. Poprawność musi wynikać z kodu.'),
    91: Q('B', 'Od czego zacząć szukanie wyścigu w kodzie?', ['Od zmiany wersji Javy', 'Od listy danych zmienianych przez więcej niż jeden wątek', 'Od nazw metod', 'Od najdłuższej klasy'], 'Przy każdej zapytaj: co ją chroni? Brak odpowiedzi wskazuje podejrzane miejsce.'),
    92: Q('A', 'Co wypisze:', ['[c]', '[a]', '[a, b, c]', '[]'], 'Z nowego zbioru nazw usuwasz stare i zostaje to, co przybyło.', M('', 'Set<String> before = Set.of("a", "b");\nSet<String> added = new TreeSet<>(Set.of("a", "b", "c"));\nadded.removeAll(before);\nSystem.out.println(added);')),
    93: Q('C', 'Zrzut pokazuje, że main stoi w future.get(), a jedyny wątek puli też w future.get(). Co się stało?', ['Pula odpoczywa', 'main liczy wynik', 'Zadanie czeka na zadanie w tej samej, pełnej puli', 'Future jest zepsuty'], 'Drugie zadanie leży w kolejce i nigdy nie ruszy. Rozdziel pule albo nie czekaj w środku zadania.'),
    94: Q('B', 'Serwer w chmurze: nie masz konsoli. Co przygotować wcześniej?', ['Nic', 'Sposób pobrania zrzutu, np. adres diagnostyczny dostępny dla obsługi', 'Większy ekran', 'Kopię kodu na pendrive'], 'W Springu służy do tego /actuator/threaddump. Zabezpiecz go hasłem, bo zdradza wnętrze programu.'),
    95: Q('A', 'Naprawiłeś zakleszczenie. Jak sprawdzić naprawę?', ['Testem, który wcześniej zawsze się zakleszczał', 'Uruchomić program raz', 'Zrobić jeden zrzut', 'Zapytać użytkownika za rok'], 'Najpierw zobacz, że test zawodzi na starym kodzie. Dopiero wtedy jego sukces coś znaczy.'),
    96: Q('D', 'Co wypisze:', ['true true', 'false false', 'false true', 'true false'], 'Podczas działania wątek żyje, a po join() już nie.', M('', 'CountDownLatch latch = new CountDownLatch(1);\nThread thread = new Thread(() -> {\n    try {\n        latch.await();\n    } catch (InterruptedException e) {\n        return;\n    }\n});\nthread.start();\nSystem.out.print(thread.isAlive() + " ");\nlatch.countDown();\nthread.join();\nSystem.out.println(thread.isAlive());')),
    97: Q('A', 'Które trzy pytania zadać o utknięty wątek?', ['Kto to, gdzie stoi, na co czeka', 'Ile ma lat, jaki kolor, jaki rozmiar', 'Kto go napisał, kiedy i po co', 'Ile ma pamięci, dysku i rdzeni'], 'Zrzut odpowiada na wszystkie: nazwa, stos, blokada.'),
    98: Q('D', 'Po restarcie sklep działa, a przyczyny nie znamy. Co dalej?', ['Zamknąć sprawę', 'Restartować co godzinę na zawsze', 'Usunąć monitoring', 'Przygotować automatyczny zrzut na następny raz'], 'Problem wróci. Wtedy będziesz mieć dowody bez budzenia kogokolwiek.'),
    99: Q('A', 'Które narzędzie do którego problemu?', ['Stoi: zrzut. Zwalnia: JFR. Zły wynik: przegląd kodu', 'Stoi: println. Zwalnia: restart', 'Do wszystkiego jeden zrzut', 'Zły wynik: zrzut. Stoi: kompilator'], 'Dobór narzędzia oszczędza godziny. Zrzut nie pokaże wyścigu, a przegląd kodu wolnej bazy.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Najpierw restart, potem myślenie', 'Wątki nazywa sama Java, to wystarczy', 'Nazwij wątki, zrób kilka zrzutów, znajdź trzymającego blokadę', 'println rozwiązuje wyścigi'], 'Dowody zbiera się, póki program stoi. Po restarcie jest za późno.'),
  },
  grafiki: [
    { plik: 'q-blokada', pytania: [11, 12, 13, 73], svg: ['przeplyw', { title: 'Kto kogo wstrzymuje?',
      alt: 'zapis-1 BLOCKED czeka na a1, szukamy locked a1, znajdujemy raport, który śpi w linii 77.',
      steps: [{ code: 'zapis-1', lines: ['BLOCKED', 'czeka na a1'], tone: 'no' }, { code: 'locked a1', lines: ['szukaj tego', 'w zrzucie'], tone: 'net' }, { code: 'raport', lines: ['trzyma a1', 'i śpi'], tone: 'host' }, { code: 'linia 77', lines: ['tu jest', 'przyczyna'], tone: 'vio' }],
      note: 'Zablokowany wątek to ofiara. Przyczyna jest w tym, który trzyma.' }] },
    { plik: 'q-stany', pytania: [19, 28, 39, 40], svg: ['warstwy', { title: 'Stan wątku i co z niego wynika',
      alt: 'RUNNABLE: liczy lub czeka na sieć. BLOCKED: synchronized. WAITING: bez limitu. TIMED_WAITING: z limitem.',
      rows: [{ name: 'RUNNABLE', desc: 'liczy, albo czeka na odpowiedź z sieci', tag: 'sprawdź cpu', tone: 'ok' }, { name: 'BLOCKED', desc: 'ktoś inny jest w synchronized', tag: 'szukaj locked', tone: 'no' }, { name: 'WAITING', desc: 'join(), take(), lock() bez limitu', tag: 'zobacz stos', tone: 'host' }, { name: 'TIMED_WAITING', desc: 'sleep() albo czekanie z limitem', tag: 'samo minie', tone: 'net' }], note: 'WAITING w take() bezczynnej puli to nic złego.' }] },
    { plik: 'q-procesor', pytania: [17, 18, 71, 72], svg: ['warstwy', { title: 'Czas życia i czas pracy',
      alt: 'cpu dużo mniejsze od elapsed: czeka. cpu prawie równe elapsed: liczy bez przerwy.',
      rows: [{ name: 'elapsed=3600s', desc: 'cpu=12ms: przez godzinę prawie nic nie liczył', tag: 'czeka', tone: 'net' }, { name: 'elapsed=600s', desc: 'cpu=598s: liczył prawie bez przerwy', tag: 'pętla?', tone: 'no' }], note: 'Dwa zrzuty: różnica cpu mówi, kto pracuje teraz.' }] },
    { plik: 'q-wybor', pytania: [4, 45, 46, 99], svg: ['warstwy', { title: 'Jaki objaw, takie narzędzie',
      alt: 'Program stoi: zrzuty. Czasem zwalnia: JFR. Zły wynik: przegląd kodu. Rośnie liczba wątków: porównanie zrzutów.',
      rows: [{ name: 'program stoi', desc: 'ten sam wątek w tej samej linii', tag: '3 zrzuty', tone: 'no' }, { name: 'czasem zwalnia', desc: 'krótkie czekanie trudno złapać', tag: 'nagranie JFR', tone: 'host' }, { name: 'zły wynik', desc: 'wyścigu na zdjęciu nie widać', tag: 'przegląd kodu', tone: 'vio' }, { name: 'coraz więcej wątków', desc: 'co przybyło od rana?', tag: 'porównaj', tone: 'net' }], note: 'Nazwy wątków i numer sprawy w logu przydają się zawsze.' }] },
    { plik: 'q-wyciek', pytania: [22, 68, 83], svg: ['warstwy', { title: 'Pula tworzona przy każdym żądaniu',
      alt: 'Po 5 żądaniach 10 wątków, po 15 żądaniach 30, po 500 żądaniach 1000.',
      rows: [{ name: 'po 5 żądaniach', desc: '5 pul po 2 wątki', tag: '10 wątków', tone: 'net' }, { name: 'po 15 żądaniach', desc: '15 pul, żadnej nie zamknięto', tag: '30 wątków', tone: 'host' }, { name: 'po 500 żądaniach', desc: 'w nazwach pool-1 … pool-500', tag: '1000 wątków', tone: 'no' }], note: 'Naprawa: jedna pula na cały program albo blok try.' }] },
  ],
};
