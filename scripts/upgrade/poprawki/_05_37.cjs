// 05/37 Typowe bledy
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', SES = C + 'ScheduledExecutorService', AI = C + 'atomic.AtomicInteger', TU = C + 'TimeUnit', BQ = C + 'BlockingQueue', ABQ = C + 'ArrayBlockingQueue', CDL = C + 'CountDownLatch', RL = C + 'locks.ReentrantLock', FU = C + 'Future', CHM = C + 'ConcurrentHashMap', MAP = 'util.Map', HM = 'util.HashMap', CF = C + 'CompletableFuture', TE = C + 'TimeoutException', IE = 'InterruptedException', IS = 'util.stream.IntStream';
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
const CROWD = `// 8 wątków, każdy wykonuje krok 2000 razy
static void crowd(Runnable step) throws InterruptedException {
    Thread[] threads = new Thread[8];
    for (int i = 0; i < 8; i++) {
        threads[i] = new Thread(() -> {
            for (int j = 0; j < 2000; j++) step.run();
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
const DEMON = `static Thread start(Runnable task) {
    Thread thread = new Thread(task);
    thread.setDaemon(true); // wątek, który utknie, nie zatrzyma końca programu
    thread.start();
    return thread;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program działa, tylko czasem gubi złotówkę, czasem wisi, a czasem w ogóle nie jest szybszy. Prawie zawsze winny jest jeden z kilku znanych błędów. W tej lekcji nauczysz się rozpoznawać je **po objawach**.' },
    { naglowek: 'Sześć typowych błędów w skrócie', nowyNaglowek: 'Sześć błędów', tekst: '1. `run()` zamiast `start()`: nowego wątku nie ma.\n2. Brak `join()`: czytasz wynik, zanim powstał.\n3. `count++` bez ochrony: część zmian ginie.\n4. `wait()` poza `synchronized`: od razu wyjątek.\n5. `notify()` zamiast `notifyAll()`: ktoś śpi dalej.\n6. Niezamknięta pula: program się nie kończy.' },
    { naglowek: 'Te błędy jako klasyczne wypadki drogowe', nowyNaglowek: 'Jak wypadki na drodze', tekst: 'Większość stłuczek ma kilka tych samych przyczyn: za mały odstęp, telefon, czerwone światło. Dlatego uczy się ich na kursie. Z wątkami jest tak samo. Kto zna krótką listę, ten większość kłopotów zauważy, zanim ruszy.' },
    { naglowek: 'Błąd 1: run() zamiast start()', nowyNaglowek: 'Objaw prowadzi do błędu', tekst: 'Zacznij od tego, co widzisz:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Co widzisz, a co sprawdzić?',
      alt: 'Nic nie przyspieszyło: run lub get w pętli. Wynik zero: brak join. Wynik za mały: count++. Program nie kończy się: pula.',
      rows: [{ name: 'nic nie przyspieszyło', desc: 'zadania idą jedno po drugim', tag: 'run(), get()', tone: 'net' }, { name: 'wynik 0 lub null', desc: 'czytasz, zanim wątek skończył', tag: 'brak join()', tone: 'host' }, { name: 'wynik trochę za mały', desc: 'dwa wątki nadpisały sobie zmianę', tag: 'count++', tone: 'no' }, { name: 'program nie znika', desc: 'zwykłe wątki nadal czekają na pracę', tag: 'brak close()', tone: 'vio' }], note: 'Dobrze opisany objaw to połowa naprawy.' }] } },
    { naglowek: 'Błąd 2: brak join() gdy jest potrzebny', nowyNaglowek: 'Praktyka: run() i brak join()', tekst: 'Dwa błędy, które łatwo pomylić ze sobą:', kod: `Thread thread = new Thread(() -> total = compute());

thread.run();     // źle: liczy main, nowego wątku nie ma

thread.start();
print(total);     // źle: wątek dopiero zaczyna, widzisz 0

thread.join();
print(total);     // dobrze: wątek skończył, wynik jest widoczny` },
    { naglowek: 'Błędy 3-5: race condition, wait() poza synchronized, notify() zamiast notifyAll()', nowyNaglowek: 'Praktyka: licznik i czekanie', tekst: 'Te trzy poprawki warto znać na pamięć:', kod: `counter++;                    // źle: odczyt, dodanie, zapis
atomic.incrementAndGet();     // dobrze: jeden krok

synchronized (lock) {
    while (!ready) {          // while, a nie if
        lock.wait();          // tylko wewnątrz synchronized
    }
}

synchronized (lock) {
    ready = true;             // najpierw zmień warunek
    lock.notifyAll();         // potem obudź wszystkich
}` },
    { naglowek: 'Jak sprawdzić kod pod kątem tych sześciu błędów', nowyNaglowek: 'Czego szukać w kodzie?', tekst: 'Zwykłe wyszukiwanie tekstu znajdzie większość podejrzanych miejsc:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Wpisz w wyszukiwarkę i sprawdź',
      alt: 'run: czy na Thread. ++: czy pole wspólne. wait: czy while. Executors: czy zamknięte. sleep: czy zamiast sygnału.',
      rows: [{ name: '.run()', desc: 'czy to obiekt Thread?', tag: 'start()', tone: 'net' }, { name: '++   +=', desc: 'czy pole zmienia kilka wątków?', tag: 'Atomic…', tone: 'no' }, { name: '.wait()', desc: 'czy stoi w while i synchronized?', tag: 'kolejka', tone: 'vio' }, { name: 'Executors.new', desc: 'kto i kiedy to zamyka?', tag: 'try', tone: 'ok' }, { name: 'Thread.sleep', desc: 'czy to czekanie „aż zdąży”?', tag: 'join(), zatrzask', tone: 'host' }], note: 'Po prawej: czym zwykle zastąpić.' }] } },
    { naglowek: 'Błąd 6: brak shutdown() na ExecutorService — tylko opis słowny', nowyNaglowek: 'Czemu program się nie kończy?', tekst: 'Wątki puli czekają na następne zadania i nie są demonami. Dopóki żyją, żyje program. Zamknij pulę blokiem `try` albo przez `shutdown()` i `awaitTermination()`. Na serwerze gorsza jest odmiana: nowa pula przy każdym żądaniu, której nikt nie zamyka.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pytania na rozmowie o pracę: „znajdź błąd w tym kodzie”.\n- Przegląd kodu kolegi.\n- Test, który raz przechodzi, a raz nie.\n- Stary kod, który po zmianie serwera na szybszy nagle zaczął się psuć.' },
    { naglowek: 'Pułapka: błędy łączą się i wzmacniają nawzajem', nowyNaglowek: 'Pułapki', tekst: '- Jeden błąd zasłania drugi: przy `run()` licznik zawsze się zgadza. Po zmianie na `start()` nagle nie.\n- `volatile` nie naprawia `count++`.\n- Blokada na złym obiekcie wygląda dobrze, a nic nie chroni.\n- `sleep(100)` „naprawia” test do pierwszego wolniejszego dnia.\n- Wyjątek z `submit()` siedzi cicho w `Future`.' },
    { naglowek: 'Kilka błędów naraz w jednym fragmencie', nowyNaglowek: 'Źle: trzy błędy w pięciu liniach', tekst: 'Wypisuje 2000, czyli „działa”. Czemu to przypadek?', kod: `Thread first = new Thread(() -> addThousand());
Thread second = new Thread(() -> addThousand());
first.run();                 // 1. liczy main
second.run();                //    i znowu main, po kolei
System.out.println(total);   // 2. po zmianie na start() zabraknie join()
// w addThousand(): total++  // 3. a potem zaczną ginąć zmiany` },
    { naglowek: 'Naprawa wszystkich naraz', nowyNaglowek: 'Dobrze: wszystkie trzy naprawione', tekst: 'Albo jeszcze prościej: zadania zwracają wynik przez `Future`:', kod: `static final AtomicInteger total = new AtomicInteger();

Thread first = new Thread(() -> addThousand());
Thread second = new Thread(() -> addThousand());
first.start();
second.start();
first.join();
second.join();
System.out.println(total.get()); // 2000, zawsze` },
    { naglowek: 'Kiedy wracać do tej listy', nowyNaglowek: 'Jak naprawiać?', tekst: '- Najpierw **powtórz błąd** testem z wieloma wątkami.\n- Znajdź przyczynę, a nie miejsce, gdzie widać skutek.\n- Popraw jedną rzecz i uruchom ten sam test.\n- Sprawdź, czy naprawa nie odsłoniła następnego błędu.\n- Zostaw test, żeby błąd nie wrócił.' },
    { naglowek: 'Podsumowanie', tekst: '`start()`, nie `run()`. Czekaj przez `join()`, nie `sleep()`. Licznik atomowy. `wait()` w pętli i pod blokadą, `notifyAll()` po zmianie warunku. Pulę zamknij. A gdy coś się psuje, zacznij od objawu i testu, który go pokazuje.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom to samo zadanie przez run() i start(). Wypisz nazwę wątku, który je wykonał, i stan obiektu Thread po run().', hint: 'Po run() stan to nadal NEW, bo wątek nigdy nie ruszył.', solution: main(`Runnable task = () -> System.out.println("wykonuje " + Thread.currentThread().getName());

Thread wrong = new Thread(task, "robot");
wrong.run(); // wykonuje main
System.out.println("stan po run(): " + wrong.getState()); // NEW

Thread right = new Thread(task, "robot");
right.start(); // wykonuje robot
right.join();
System.out.println("stan po start() i join(): " + right.getState()); // TERMINATED`, IE) },
    2: { prompt: 'Spróbuj uruchomić ten sam wątek dwa razy. Co się stanie? Wykonaj pracę dwa razy poprawnie.', hint: 'Drugi start() rzuca IllegalThreadStateException. Użyj ponownie Runnable, a nie Thread.', solution: imp(AI) + main(`AtomicInteger runs = new AtomicInteger();
Runnable task = () -> runs.incrementAndGet();

Thread thread = new Thread(task);
thread.start();
thread.join();
try {
    thread.start();
} catch (IllegalThreadStateException e) {
    System.out.println("wątek działa tylko raz"); // także po zakończeniu
}

Thread second = new Thread(task); // nowy wątek, to samo zadanie
second.start();
second.join();
System.out.println("wykonań " + runs.get()); // 2`, IE) },
    3: { prompt: 'Wątek po 100 ms zapisuje wynik 42. Odczytaj go zaraz po start() i jeszcze raz po join(). Potem zrób to samo bez wspólnego pola.', hint: 'Bez wspólnego pola: CompletableFuture.supplyAsync() i join().', solution: imp(CF) + PAUSE + `static volatile int result;

` + main(`Thread thread = new Thread(() -> {
    pause(100);
    result = 42;
});
thread.start();
System.out.println("zaraz po start(): " + result); // 0
thread.join();
System.out.println("po join(): " + result); // 42

CompletableFuture<Integer> future = CompletableFuture.supplyAsync(() -> {
    pause(100);
    return 42;
});
System.out.println("z obietnicy: " + future.join()); // 42, nie da się odczytać za wcześnie`, IE) },
    4: { prompt: 'Pięć zadań po 50 ms w puli 5 wątków. Zmierz wersję, która w tej samej pętli robi submit() i get(), oraz wersję z dwiema pętlami.', hint: 'get() zaraz po submit() czeka, zanim zlecisz następne.', solution: imp(EX, ES, FU, LI, AL) + MS + `static int work(int number) throws InterruptedException {
    Thread.sleep(50);
    return number;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    long begin = System.nanoTime();
    int sum = 0;
    for (int i = 1; i <= 5; i++) {
        int number = i;
        sum += pool.submit(() -> work(number)).get(); // zlecam i od razu czekam
    }
    System.out.println("jedna pętla: " + sum + ", " + millisSince(begin) + " ms"); // 15, około 260

    begin = System.nanoTime();
    List<Future<Integer>> futures = new ArrayList<>();
    for (int i = 1; i <= 5; i++) {
        int number = i;
        futures.add(pool.submit(() -> work(number)));
    }
    sum = 0;
    for (Future<Integer> future : futures) sum += future.get();
    System.out.println("dwie pętle: " + sum + ", " + millisSince(begin) + " ms"); // 15, około 50
}`) },
    5: { prompt: 'Osiem wątków po 2000 razy zwiększa zwykłe pole int. Powtórz próbę 5 razy i wypisz wyniki. Ile powinno wyjść?', hint: 'Rozpisz ++ na odczyt i zapis z Thread.yield() pomiędzy, żeby błąd było łatwiej zobaczyć.', solution: CROWD + `static int count;

static void increment() {
    int old = count;  // odczyt
    Thread.yield();   // tu inny wątek zdąży odczytać to samo
    count = old + 1;  // zapis, który kasuje cudzą zmianę
}

` + main(`for (int i = 0; i < 5; i++) {
    count = 0;
    crowd(() -> increment());
    System.out.println(count + " z 16000"); // za każdym razem inaczej i dużo za mało
}
// Zwykłe count++ robi to samo, tylko okno na błąd jest dużo krótsze.`, IE) },
    6: { prompt: 'Napraw licznik trzema próbami: volatile, synchronized i AtomicInteger. Która nie działa i czemu?', hint: 'volatile pokazuje zmiany od razu, ale nie łączy odczytu z zapisem.', solution: imp(AI) + CROWD + `static volatile int withVolatile;
static int withLock;
static final AtomicInteger ATOMIC = new AtomicInteger();
static final Object LOCK = new Object();

static void volatileIncrement() { // to samo co withVolatile++, tylko w dwóch krokach
    int old = withVolatile;
    Thread.yield(); // żeby błąd było łatwiej zobaczyć
    withVolatile = old + 1;
}

static void lockedIncrement() {
    synchronized (LOCK) {
        int old = withLock;
        Thread.yield();
        withLock = old + 1;
    }
}

` + main(`crowd(() -> volatileIncrement());
crowd(() -> lockedIncrement());
crowd(() -> ATOMIC.incrementAndGet());
System.out.println("volatile: " + withVolatile); // dużo mniej niż 16000
System.out.println("synchronized: " + withLock); // 16000
System.out.println("AtomicInteger: " + ATOMIC.get()); // 16000`, IE) },
    7: { prompt: 'Wywołaj wait() i notify() bez synchronized i złap wyjątki. Potem wait(100) poprawnie i zmierz, ile trwało.', hint: 'IllegalMonitorStateException. Pod blokadą wait(100) wróci samo po czasie.', solution: MS + main(`Object lock = new Object();
try {
    lock.wait(100);
} catch (IllegalMonitorStateException e) {
    System.out.println("wait() bez blokady: wyjątek");
}
try {
    lock.notify();
} catch (IllegalMonitorStateException e) {
    System.out.println("notify() bez blokady: wyjątek");
}
long begin = System.nanoTime();
synchronized (lock) {
    lock.wait(100); // na czas czekania oddaje blokadę
}
System.out.println("poprawnie, co najmniej 90 ms: " + (millisSince(begin) >= 90)); // true`, IE) },
    8: { prompt: 'Kod trzyma blokadę A, a woła notifyAll() na B. Pokaż, co się stanie, i popraw tak, by czekający wątek ruszył.', hint: 'Metody wait() i notifyAll() wołaj na tym samym obiekcie, który jest w nawiasie synchronized.', solution: DEMON + PAUSE + `static final Object A = new Object(), B = new Object();
static boolean ready; // zawsze pod blokadą B

static void waitForReady() {
    synchronized (B) {
        try {
            while (!ready) B.wait();
            System.out.println("czekający ruszył");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`Thread waiting = start(() -> waitForReady());
pause(50);
try {
    synchronized (A) {
        B.notifyAll(); // mam A, a budzę na B
    }
} catch (IllegalMonitorStateException e) {
    System.out.println("zła blokada");
}
synchronized (B) {
    ready = true;
    B.notifyAll(); // czekający ruszył
}
waiting.join(1000);
System.out.println("skończył: " + !waiting.isAlive()); // true`, IE) },
    9: { prompt: 'Trzy wątki czekają na otwarcie sklepu. Otwórz go raz z notify(), a raz z notifyAll(). Policz, ilu weszło po 200 ms.', hint: 'Wspólna klasa Shop z metodami enter() i open(czyWszystkich).', solution: imp(AI) + DEMON + PAUSE + `static class Shop {
    private boolean open;
    final AtomicInteger inside = new AtomicInteger();

    synchronized void enter() {
        try {
            while (!open) wait();
            inside.incrementAndGet();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    synchronized void open(boolean everyone) {
        open = true;
        if (everyone) notifyAll();
        else notify(); // błąd: warunek zmienił się dla wszystkich, a budzisz jednego
    }
}

static int enteredAfterOpening(boolean everyone) {
    Shop shop = new Shop();
    for (int i = 0; i < 3; i++) start(() -> shop.enter());
    pause(100); // wszyscy zdążą zacząć czekać
    shop.open(everyone);
    pause(200);
    return shop.inside.get();
}

` + main(`System.out.println("notify(): weszło " + enteredAfterOpening(false)); // 1
System.out.println("notifyAll(): weszło " + enteredAfterOpening(true)); // 3`, '') },
    10: { prompt: 'Sygnał przychodzi, zanim wątek zacznie czekać. Pokaż, że samo wait() go nie zauważy, a wait() z warunkiem ready tak.', hint: 'notifyAll() budzi tylko tych, którzy już czekają. Użyj wait(200), by przykład się skończył.', solution: MS + `static final Object LOCK = new Object();
static boolean ready;

` + main(`synchronized (LOCK) {
    ready = true;
    LOCK.notifyAll(); // nikt jeszcze nie czeka
}

long begin = System.nanoTime();
synchronized (LOCK) {
    LOCK.wait(200); // sygnał przepadł, czekam do końca limitu
}
System.out.println("bez warunku czekał: " + (millisSince(begin) >= 150)); // true

begin = System.nanoTime();
synchronized (LOCK) {
    while (!ready) LOCK.wait(200); // warunek spełniony, więc nie czekam
}
System.out.println("z warunkiem czekał: " + (millisSince(begin) >= 150)); // false`, IE) },
    11: { prompt: 'Dwaj odbiorcy czekają na pustą listę, przychodzi jeden element i notifyAll(). Pokaż różnicę między if a while.', hint: 'Z if obaj po obudzeniu robią removeFirst(), a drugi trafia na pustą listę.', solution: imp('util.ArrayDeque', 'util.Deque', 'util.NoSuchElementException', AI) + DEMON + PAUSE + `static class Box {
    private final Deque<String> items = new ArrayDeque<>();
    final AtomicInteger taken = new AtomicInteger(), failed = new AtomicInteger();

    synchronized void take(boolean loop) {
        try {
            if (loop) {
                while (items.isEmpty()) wait(); // sprawdź znowu po obudzeniu
            } else {
                if (items.isEmpty()) wait(); // błąd: wierzy, że element nadal jest
            }
            items.removeFirst();
            taken.incrementAndGet();
        } catch (NoSuchElementException e) {
            failed.incrementAndGet();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    synchronized void put(String item) {
        items.addLast(item);
        notifyAll();
    }
}

static void test(String name, boolean loop) {
    Box box = new Box();
    for (int i = 0; i < 2; i++) start(() -> box.take(loop));
    pause(100);
    box.put("paczka");
    pause(100);
    System.out.println(name + ": odebrane " + box.taken.get() + ", awarie " + box.failed.get());
}

` + main(`test("if", false); // odebrane 1, awarie 1
test("while", true); // odebrane 1, awarie 0, drugi dalej spokojnie czeka`, '') },
    12: { prompt: 'Ktoś zrobił synchronized (total), gdzie total to pole Integer zwiększane w środku. Pokaż, że blokada co chwilę jest inna i gubi zmiany. Napraw.', hint: 'total++ tworzy nowy obiekt Integer. Blokada ma być final.', solution: CROWD + `static Integer total = 0;
static int fixedTotal;
static final Object LOCK = new Object();

static void broken() {
    synchronized (total) { // za chwilę będzie tu inny obiekt
        int old = total;
        Thread.yield();
        total = old + 1;
    }
}

static void fixed() {
    synchronized (LOCK) {
        int old = fixedTotal;
        Thread.yield();
        fixedTotal = old + 1;
    }
}

` + main(`Object before = total;
total++;
System.out.println("ten sam obiekt po ++: " + (before == total)); // false
total = 0;
crowd(() -> broken());
System.out.println("blokada na Integer gubi: " + (total < 16_000)); // true
crowd(() -> fixed());
System.out.println("blokada final: " + fixedTotal); // 16000`, IE) },
    13: { prompt: 'Pole jest static, a metoda synchronized zwykła. Dwa obiekty zwiększają to pole. Pokaż, że blokady są dwie, i popraw.', hint: 'Zwykła metoda blokuje this, a static synchronized całą klasę.', solution: `static class Ticket {
    static int brokenCount, fixedCount;

    synchronized void brokenAdd() { // blokuje tylko ten obiekt
        int old = brokenCount;
        Thread.yield();
        brokenCount = old + 1;
    }

    static synchronized void fixedAdd() { // jedna blokada dla wszystkich
        int old = fixedCount;
        Thread.yield();
        fixedCount = old + 1;
    }
}

static void both(Runnable first, Runnable second) throws InterruptedException {
    Thread a = new Thread(() -> {
        for (int i = 0; i < 5000; i++) first.run();
    });
    Thread b = new Thread(() -> {
        for (int i = 0; i < 5000; i++) second.run();
    });
    a.start();
    b.start();
    a.join();
    b.join();
}

` + main(`Ticket one = new Ticket(), two = new Ticket();
both(() -> one.brokenAdd(), () -> two.brokenAdd());
both(() -> Ticket.fixedAdd(), () -> Ticket.fixedAdd());
System.out.println("dwie blokady gubią: " + (Ticket.brokenCount < 10_000)); // true
System.out.println("jedna blokada: " + Ticket.fixedCount); // 10000`, IE) },
    14: { prompt: 'Osiem wątków liczy głosy w mapie przez getOrDefault() i put(). Zrób to w HashMap i ConcurrentHashMap, a potem popraw jedną metodą.', hint: 'Bezpieczna mapa nie wystarczy, bo to dwa kroki. merge() łączy je w jeden.', solution: imp(MAP, HM, CHM) + CROWD + `static void twoSteps(Map<String, Integer> votes) {
    int old = votes.getOrDefault("Ala", 0);
    Thread.yield();
    votes.put("Ala", old + 1);
}

` + main(`Map<String, Integer> plain = new HashMap<>(Map.of("Ala", 0));
Map<String, Integer> concurrent = new ConcurrentHashMap<>();
Map<String, Integer> merged = new ConcurrentHashMap<>();
crowd(() -> twoSteps(plain));
crowd(() -> twoSteps(concurrent));
crowd(() -> merged.merge("Ala", 1, Integer::sum));
System.out.println("HashMap gubi: " + (plain.get("Ala") < 16_000)); // true
System.out.println("ConcurrentHashMap w dwóch krokach gubi: " + (concurrent.get("Ala") < 16_000)); // true
System.out.println("merge(): " + merged.get("Ala")); // 16000`, IE) },
    15: { prompt: 'Usuń z listy parzyste liczby wewnątrz pętli for-each. Co się stanie, choć wątek jest jeden? Popraw na dwa sposoby.', hint: 'ConcurrentModificationException. removeIf() albo iteracja po kopii.', solution: imp(LI, AL, 'util.ConcurrentModificationException') + main(`List<Integer> numbers = new ArrayList<>(List.of(1, 2, 3, 4, 5));
try {
    for (Integer number : numbers) {
        if (number % 2 == 0) numbers.remove(number);
    }
} catch (ConcurrentModificationException e) {
    System.out.println("lista zmieniona w trakcie pętli");
}

List<Integer> first = new ArrayList<>(List.of(1, 2, 3, 4, 5));
first.removeIf(number -> number % 2 == 0);
System.out.println(first); // [1, 3, 5]

List<Integer> second = new ArrayList<>(List.of(1, 2, 3, 4, 5));
for (Integer number : List.copyOf(second)) { // pętla idzie po kopii
    if (number % 2 == 0) second.remove(number);
}
System.out.println(second); // [1, 3, 5]
// Przy wielu wątkach ten wyjątek pojawia się czasem. Brak wyjątku nie znaczy, że jest dobrze.`, '') },
    16: { prompt: 'Program czeka sleep(50) „aż dane się wczytają”, a wczytywanie trwa raz 10, raz 150 ms. Pokaż oba przypadki i popraw przez CountDownLatch.', hint: 'Zatrzask z limitem czasu: await(1, SECONDS).', solution: imp(CDL, TU) + PAUSE + MS + `static volatile String data;

static CountDownLatch load(long millis) {
    data = null;
    CountDownLatch loaded = new CountDownLatch(1);
    new Thread(() -> {
        pause(millis);
        data = "cennik";
        loaded.countDown();
    }).start();
    return loaded;
}

` + main(`for (long millis : new long[]{10, 150}) {
    CountDownLatch loaded = load(millis);
    pause(50); // zgadywanie
    System.out.println("wczytywanie " + millis + " ms, po sleep(50): " + data); // cennik, potem null
    loaded.await(); // tylko po to, by zacząć następną próbę od zera
}
for (long millis : new long[]{10, 150}) {
    long begin = System.nanoTime();
    CountDownLatch loaded = load(millis);
    boolean ready = loaded.await(1, TimeUnit.SECONDS);
    System.out.println("zatrzask: " + ready + " " + data + " po " + millisSince(begin) + " ms"); // tyle, ile trzeba
}`, IE) },
    17: { prompt: 'Zadanie okresowe co 20 ms rzuca wyjątek przy drugim uruchomieniu. Policz uruchomienia po 200 ms. Popraw tak, by błąd był zapisany, a zadanie działało dalej.', hint: 'Niezłapany wyjątek po cichu kończy powtarzanie. try/catch wewnątrz zadania.', solution: imp(EX, SES, TU, AI) + PAUSE + `static int runsIn200Millis(boolean guarded) {
    AtomicInteger runs = new AtomicInteger(), errors = new AtomicInteger();
    Runnable task = () -> {
        if (runs.incrementAndGet() == 2) throw new IllegalStateException("chwilowa awaria");
    };
    Runnable safe = () -> {
        try {
            task.run(); // tu run() jest w porządku: to Runnable, a nie Thread
        } catch (RuntimeException e) {
            errors.incrementAndGet(); // w prawdziwym programie zapis do logu
        }
    };
    ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();
    timer.scheduleAtFixedRate(guarded ? safe : task, 0, 20, TimeUnit.MILLISECONDS);
    pause(200);
    timer.shutdownNow();
    System.out.println("zapisanych błędów " + errors.get());
    return runs.get();
}

` + main(`System.out.println("bez ochrony uruchomień: " + runsIn200Millis(false)); // 2 i koniec, bez śladu
System.out.println("z ochroną więcej niż 5: " + (runsIn200Millis(true) > 5)); // true, zapisany 1 błąd`, '') },
    18: { prompt: 'Zadanie w puli jednowątkowej zleca drugie zadanie tej samej puli i czeka na wynik. Pokaż, że utyka. Popraw przez thenApplyAsync() bez czekania.', hint: 'Czekaj z limitem 200 ms, bo inaczej program się nie skończy.', solution: imp(EX, ES, TU, TE, CF, FU) + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
Future<Integer> outer = pool.submit(() -> {
    Future<Integer> inner = pool.submit(() -> 20);
    return inner.get() + 1; // jedyny wątek czeka na zadanie z własnej kolejki
});
try {
    outer.get(200, TimeUnit.MILLISECONDS);
} catch (TimeoutException e) {
    System.out.println("utknęło");
}
pool.shutdownNow(); // przerywa czekanie

ExecutorService second = Executors.newFixedThreadPool(1);
int result = CompletableFuture.supplyAsync(() -> 20, second)
        .thenApplyAsync(value -> value + 1, second) // ruszy, gdy wynik będzie gotowy
        .get(1, TimeUnit.SECONDS);
System.out.println("bez czekania w środku: " + result); // 21
second.shutdown();`) },
    19: { prompt: 'Metoda bierze ReentrantLock, woła drugą, która bierze go jeszcze raz, ale unlock() jest tylko jeden. Pokaż skutek dla innego wątku. Popraw.', hint: 'getHoldCount() liczy wejścia. Tyle samo musi być unlock().', solution: imp(RL) + `static boolean freeForOthers(ReentrantLock lock) throws InterruptedException {
    boolean[] got = {false};
    Thread other = new Thread(() -> {
        if (lock.tryLock()) {
            got[0] = true;
            lock.unlock();
        }
    });
    other.start();
    other.join();
    return got[0];
}

static void innerBad(ReentrantLock lock) {
    lock.lock(); // brak unlock()
}

static void innerGood(ReentrantLock lock) {
    lock.lock();
    try {
        System.out.println("wejść: " + lock.getHoldCount()); // 2
    } finally {
        lock.unlock();
    }
}

` + main(`ReentrantLock bad = new ReentrantLock();
bad.lock();
innerBad(bad);
bad.unlock();
System.out.println("zostało wejść " + bad.getHoldCount() + ", wolna: " + freeForOthers(bad)); // 1, false

ReentrantLock good = new ReentrantLock();
good.lock();
try {
    innerGood(good);
} finally {
    good.unlock();
}
System.out.println("zostało wejść " + good.getHoldCount() + ", wolna: " + freeForOthers(good)); // 0, true`, IE) },
    20: { prompt: 'tryLock() się nie udał, a kod w finally i tak woła unlock(). Pokaż wyjątek i napisz poprawną wersję, która mówi „zajęte”.', hint: 'unlock() tylko wtedy, gdy tryLock() zwrócił true.', solution: imp(RL, CDL) + `static void bad(ReentrantLock lock) {
    try {
        if (lock.tryLock()) System.out.println("pracuję");
    } finally {
        lock.unlock(); // także wtedy, gdy blokady nie mam
    }
}

static void good(ReentrantLock lock) {
    if (!lock.tryLock()) {
        System.out.println("zajęte");
        return;
    }
    try {
        System.out.println("pracuję");
    } finally {
        lock.unlock();
    }
}

` + main(`ReentrantLock lock = new ReentrantLock();
CountDownLatch taken = new CountDownLatch(1), end = new CountDownLatch(1);
Thread holder = new Thread(() -> {
    lock.lock();
    try {
        taken.countDown();
        end.await();
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        lock.unlock();
    }
});
holder.start();
taken.await(); // blokada na pewno zajęta
try {
    bad(lock);
} catch (IllegalMonitorStateException e) {
    System.out.println("zwalniam cudzą blokadę: wyjątek");
}
good(lock); // zajęte
end.countDown();
holder.join();
good(lock); // pracuję`, IE) },
    21: { prompt: 'Osiem wątków dodaje po 2000 elementów do zwykłej ArrayList. Policz elementy i wyjątki. Popraw przez Collections.synchronizedList().', hint: 'Wyjątek ArrayIndexOutOfBoundsException łap w kroku, żeby wątek działał dalej.', solution: imp(LI, AL, 'util.Collections', AI) + CROWD + main(`List<Integer> plain = new ArrayList<>();
AtomicInteger errors = new AtomicInteger();
crowd(() -> {
    try {
        plain.add(1);
    } catch (RuntimeException e) {
        errors.incrementAndGet(); // np. tablica w środku właśnie rosła
    }
});
System.out.println("zwykła lista: " + plain.size() + ", wyjątków " + errors.get()); // zwykle mniej niż 16000

List<Integer> safe = Collections.synchronizedList(new ArrayList<>());
crowd(() -> safe.add(1));
System.out.println("bezpieczna: " + safe.size()); // 16000`, IE) },
    22: { prompt: 'Sprawdź bez zawieszania programu, czemu niezamknięta pula go trzyma: czy po pracy jej wątek żyje i czy jest demonem. Potem ją zamknij i sprawdź znowu.', hint: 'Złap wątek przez Thread.currentThread() w zadaniu.', solution: imp(EX, ES, TU) + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
Thread worker = pool.submit(() -> Thread.currentThread()).get();
Thread.sleep(100); // pracy już nie ma
System.out.println("żyje " + worker.isAlive() + ", demon " + worker.isDaemon()
        + ", stan " + worker.getState()); // true, false, WAITING
// Zwykły, żywy wątek: program by się nie skończył.

pool.shutdown();
System.out.println("zamknięta: " + pool.awaitTermination(1, TimeUnit.SECONDS)); // true
worker.join(1000);
System.out.println("żyje " + worker.isAlive()); // false`) },
    23: { prompt: 'Zbierz kwadraty liczb 1–10000 strumieniem równoległym: raz przez forEach() i add() do ArrayList (20 prób), raz przez toList(). Policz zepsute próby i sprawdź kolejność.', hint: 'forEach() w parallel() działa w wielu wątkach naraz.', solution: imp(LI, AL, IS) + main(`int broken = 0;
for (int i = 0; i < 20; i++) {
    List<Integer> shared = new ArrayList<>();
    try {
        IntStream.rangeClosed(1, 10_000).parallel().forEach(number -> shared.add(number * number));
        if (shared.size() != 10_000) broken++;
    } catch (RuntimeException e) {
        broken++; // tablica w środku listy właśnie rosła
    }
}
System.out.println("zepsute próby: " + broken + " z 20"); // zwykle większość

List<Integer> squares = IntStream.rangeClosed(1, 10_000).parallel()
        .map(number -> number * number).boxed().toList();
System.out.println("toList(): " + squares.size()); // 10000
System.out.println(squares.subList(0, 4)); // [1, 4, 9, 16], kolejność zachowana`, '') },
    24: { prompt: 'Konstruktor klasy bazowej uruchamia wątek, który czyta pole klasy pochodnej. Pokaż, że widzi null. Popraw przez osobną metodę start().', hint: 'Pola klasy pochodnej są ustawiane dopiero po konstruktorze bazowym.', solution: `static abstract class BadService {
    BadService() throws InterruptedException {
        Thread thread = new Thread(() -> System.out.println("w trakcie budowy: " + name()));
        thread.start();
        thread.join(); // żeby wynik był zawsze taki sam
    }

    abstract String name();
}

static class BadMail extends BadService {
    private final String name;

    BadMail() throws InterruptedException {
        this.name = "mail";
    }

    @Override
    String name() {
        return name;
    }
}

static class GoodMail {
    private final String name = "mail";

    Thread start() { // wołane na gotowym obiekcie
        Thread thread = new Thread(() -> System.out.println("po budowie: " + name));
        thread.start();
        return thread;
    }
}

` + main(`BadMail bad = new BadMail(); // w trakcie budowy: null
System.out.println("a potem: " + bad.name()); // mail
new GoodMail().start().join(); // po budowie: mail`, IE) },
    25: { prompt: 'Na koncie jest 100 zł, a dwa wątki naraz wypłacają po 80. Pokaż ujemne saldo przy sprawdzaniu poza blokadą i popraw.', hint: 'Sprawdzenie i odjęcie muszą być w jednym synchronized.', solution: imp(AI) + PAUSE + `static class Account {
    private int balance = 100;

    boolean badWithdraw(int amount) {
        if (balance() < amount) return false;
        pause(50); // w tym czasie drugi też sprawdza
        subtract(amount);
        return true;
    }

    synchronized boolean goodWithdraw(int amount) {
        if (balance < amount) return false;
        pause(50);
        balance -= amount;
        return true;
    }

    synchronized int balance() {
        return balance;
    }

    private synchronized void subtract(int amount) {
        balance -= amount;
    }
}

static void twice(Runnable withdraw) throws InterruptedException {
    Thread a = new Thread(withdraw), b = new Thread(withdraw);
    a.start();
    b.start();
    a.join();
    b.join();
}

` + main(`Account bad = new Account(), good = new Account();
AtomicInteger paid = new AtomicInteger();
twice(() -> bad.badWithdraw(80));
twice(() -> {
    if (good.goodWithdraw(80)) paid.incrementAndGet();
});
System.out.println("źle: " + bad.balance()); // -60
System.out.println("dobrze: " + good.balance() + ", wypłat " + paid.get()); // 20, 1`, IE) },
    26: { prompt: 'Napisz własne pudełko na 3 elementy z put() i take(), bez żadnego z poznanych błędów. Dwóch producentów i dwóch odbiorców przenosi 2000 liczb. Sprawdź sumę.', hint: 'while, wait(), notifyAll() po każdej zmianie. W prawdziwym programie weź ArrayBlockingQueue.', solution: imp('util.ArrayDeque', 'util.Deque', C + 'atomic.AtomicLong') + `static class SmallBox {
    private final Deque<Integer> items = new ArrayDeque<>();

    synchronized void put(int item) throws InterruptedException {
        while (items.size() == 3) wait();
        items.addLast(item);
        notifyAll(); // mogą czekać i odbiorcy, i producenci
    }

    synchronized int take() throws InterruptedException {
        while (items.isEmpty()) wait();
        int item = items.removeFirst();
        notifyAll();
        return item;
    }
}

interface Step {
    void run() throws InterruptedException;
}

static Thread start(Step step) {
    Thread thread = new Thread(() -> {
        try {
            for (int i = 0; i < 1000; i++) step.run();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    thread.start();
    return thread;
}

` + main(`SmallBox box = new SmallBox();
AtomicLong sum = new AtomicLong();
Thread[] threads = {
        start(() -> box.put(1)), start(() -> box.put(2)),
        start(() -> sum.addAndGet(box.take())), start(() -> sum.addAndGet(box.take()))};
for (Thread thread : threads) thread.join(5000);
System.out.println("suma " + sum.get()); // 3000
System.out.println("wszyscy skończyli: " + !threads[3].isAlive()); // true`, IE) },
    27: { prompt: 'Popraw klasę, która liczy znaki w plikach: używa run(), nie czeka, zwiększa zwykłe pole i nie widzi błędów. Zadania dla tekstów „ala”, „kot”, null i „dom”.', hint: 'Pula i Future rozwiązują wszystkie cztery kłopoty naraz.', solution: imp(EX, ES, FU, LI, 'util.Arrays', AL, C + 'ExecutionException') + `// Było:
// int total;
// void count(String text) {
//     new Thread(() -> total += text.length()).run();
// }
// ... System.out.println(total);

record Result(int characters, int errors) { }

static Result count(List<String> texts) throws InterruptedException {
    int characters = 0, errors = 0; // zmienia je tylko wątek wołający
    try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
        List<Future<Integer>> lengths = new ArrayList<>();
        for (String text : texts) lengths.add(pool.submit(() -> text.length()));
        for (Future<Integer> length : lengths) {
            try {
                characters += length.get();
            } catch (ExecutionException e) {
                errors++; // jeden zły plik nie psuje reszty
            }
        }
    }
    return new Result(characters, errors);
}

` + main(`System.out.println(count(Arrays.asList("ala", "kot", null, "dom"))); // Result[characters=9, errors=1]`, IE) },
    28: { prompt: 'Tablica liczników jest volatile, a wątki robią counts[0]++. Pokaż, że to nie pomaga, i zamień na AtomicIntegerArray.', hint: 'volatile dotyczy tylko zmiennej wskazującej na tablicę, a nie jej elementów.', solution: imp(C + 'atomic.AtomicIntegerArray') + CROWD + `static volatile int[] counts = new int[2];

static void increment() {
    int old = counts[0];
    Thread.yield();
    counts[0] = old + 1;
}

` + main(`crowd(() -> increment());
System.out.println("volatile int[] gubi: " + (counts[0] < 16_000)); // true
AtomicIntegerArray safe = new AtomicIntegerArray(2);
crowd(() -> safe.incrementAndGet(0));
System.out.println("AtomicIntegerArray: " + safe.get(0) + " " + safe.get(1)); // 16000 0`, IE) },
    29: { prompt: 'Trzy wątki zmniejszają zatrzask na końcu pracy, ale jeden rzuca wyjątek. Pokaż, że await() nie doczeka się zera. Popraw.', hint: 'countDown() w finally. Limit 200 ms w obu wersjach.', solution: imp(CDL, TU) + `static void work(int number) {
    if (number == 1) throw new IllegalStateException("awaria");
}

static boolean everyoneFinished(boolean useFinally) throws InterruptedException {
    CountDownLatch done = new CountDownLatch(3);
    for (int i = 0; i < 3; i++) {
        int number = i;
        Thread thread = new Thread(() -> {
            if (useFinally) {
                try {
                    work(number);
                } finally {
                    done.countDown();
                }
            } else {
                work(number);
                done.countDown(); // po wyjątku tu nie dojdziemy
            }
        });
        thread.setUncaughtExceptionHandler((t, error) -> System.out.println("błąd: " + error.getMessage()));
        thread.start();
    }
    return done.await(200, TimeUnit.MILLISECONDS);
}

` + main(`System.out.println("bez finally: " + everyoneFinished(false)); // false
System.out.println("z finally: " + everyoneFinished(true)); // true
// Zatrzask mówi tylko „skończyli”. O tym, czy się udało, musisz pamiętać osobno.`, IE) },
    30: { prompt: 'Połącz cały rozdział. 60 zamówień trafia do kolejki z limitem. Dla każdego trzy ceny pobierane są naraz, co 20. zamówienie jest zepsute. Policz udane, błędy i kwotę, a na końcu zamknij wszystko.', hint: 'ArrayBlockingQueue, 4 odbiorców z własnym raportem, wątki wirtualne do cen, znaczniki końca, blok try.', solution: imp(EX, ES, BQ, ABQ, FU, LI, AL, C + 'ExecutionException') + `record Order(int id) { }

record Report(int done, int failed, int money) {
    Report merge(Report other) {
        return new Report(done + other.done, failed + other.failed, money + other.money);
    }
}

static final Order END = new Order(-1);

static int price(Order order, int product) throws InterruptedException {
    Thread.sleep(5); // zapytanie do sklepu
    if (order.id() % 20 == 0 && product == 2) throw new IllegalStateException("brak ceny");
    return product * 10;
}

static int total(Order order, ExecutorService io) throws InterruptedException, ExecutionException {
    List<Future<Integer>> prices = new ArrayList<>();
    for (int product = 1; product <= 3; product++) {
        int number = product;
        prices.add(io.submit(() -> price(order, number))); // najpierw zleć wszystkie
    }
    int sum = 0;
    for (Future<Integer> price : prices) sum += price.get();
    return sum;
}

static Report serve(BlockingQueue<Order> queue, ExecutorService io) throws InterruptedException {
    int done = 0, failed = 0, money = 0; // własne liczby każdego odbiorcy
    for (Order order = queue.take(); order != END; order = queue.take()) {
        try {
            money += total(order, io);
            done++;
        } catch (ExecutionException e) {
            failed++;
        }
    }
    return new Report(done, failed, money);
}

` + main(`BlockingQueue<Order> queue = new ArrayBlockingQueue<>(10);
Report all = new Report(0, 0, 0);
try (ExecutorService io = Executors.newVirtualThreadPerTaskExecutor(); // zamknie się jako druga
     ExecutorService desk = Executors.newFixedThreadPool(4)) {
    List<Future<Report>> reports = new ArrayList<>();
    for (int i = 0; i < 4; i++) reports.add(desk.submit(() -> serve(queue, io)));
    for (int i = 1; i <= 60; i++) queue.put(new Order(i));
    for (int i = 0; i < 4; i++) queue.put(END);
    for (Future<Report> report : reports) all = all.merge(report.get());
}
System.out.println(all); // Report[done=57, failed=3, money=3420]`) },
  },
  quiz: {
    1: Q('A', 'Wywołujesz thread.run(). Kto wykona zadanie?', ['Wątek, który wywołał run()', 'Nowy wątek, tylko trochę później', 'Wątek z puli systemowej', 'Nikt, dopóki nie wywołasz join()'], 'run() to zwykła metoda. Nowy wątek tworzy dopiero start().'),
    2: Q('A', 'main czyta wynik wątku bez join(). Co zobaczy?', ['Możliwe, że starą wartość, np. 0', 'Zawsze gotowy wynik, bo Java poczeka', 'Zawsze wyjątek o niegotowym wyniku', 'Losową liczbę z pamięci'], 'Wątek może jeszcze pracować. join() czeka i sprawia, że zmiany są widoczne.'),
    3: Q('C', 'Czemu count++ psuje się przy wielu wątkach?', ['Bo ++ działa tylko w pętli', 'Bo int ma za mało miejsca', 'Bo to odczyt, dodanie i zapis', 'Bo Java wykonuje ++ dwa razy w każdym wątku'], 'Dwa wątki czytają 5 i oba zapisują 6. Jedna zmiana ginie.'),
    4: Q('C', 'Co naprawi licznik używany przez wiele wątków?', ['Zamiana int na long', 'Dopisanie volatile do pola', 'AtomicInteger albo wspólna blokada', 'Uruchamianie wątków przez run()'], 'run() też „naprawia”, bo wszystko robi jeden wątek, ale wtedy wątki są niepotrzebne.'),
    5: Q('C', 'Wołasz lock.wait() bez synchronized (lock). Co się stanie?', ['Wątek zaśnie na zawsze', 'Nic, wywołanie zostanie pominięte', 'IllegalMonitorStateException', 'Java sama założy brakującą blokadę'], 'wait() oddaje blokadę na czas czekania, więc najpierw trzeba ją mieć.'),
    6: Q('B', 'Czeka 5 wątków. Ile obudzi jedno notify()?', ['Pięć', 'Jeden, i nie wiesz który', 'Zawsze ten, który czeka najdłużej', 'Zero, dopóki nie zwolnisz pamięci'], 'Wybór należy do Javy. Jeśli obudzi niewłaściwy, reszta śpi dalej.'),
    7: Q('D', 'Na tej samej blokadzie czekają producenci i odbiorcy. Co grozi przy notify()?', ['Podwójne przetworzenie elementu', 'Błąd kompilacji', 'Zbyt szybkie działanie programu', 'Obudzi się nie ten i wszyscy utkną'], 'notifyAll() budzi wszystkich, a pętla while odsyła niepotrzebnych z powrotem do czekania.'),
    8: Q('D', 'main się skończył, a program działa. Jest pula z Executors. Co sprawdzasz?', ['Czy zadania mają nazwy', 'Czy main ma throws', 'Czy pula miała dość wątków', 'Czy ktoś ją zamyka'], 'Jej wątki nie są demonami i czekają na zadania. Najprościej użyć bloku try.'),
    9: Q('D', 'Czemu przykład z niezamkniętą pulą trudno uruchomić w teście?', ['Bo się nie skompiluje', 'Bo pula zamknie się sama po teście', 'Bo wymaga serwera', 'Bo program nigdy by się nie skończył'], 'Można za to sprawdzić, że wątek puli żyje i nie jest demonem.'),
    10: Q('A', 'Który błąd daje wynik „prawie dobry”, np. 99 871 zamiast 100 000?', ['count++ bez ochrony', 'run() zamiast start()', 'wait() poza synchronized', 'Niezamknięta pula'], 'Ginie tylko część zmian. Pozostałe błędy dają zero, wyjątek albo wiszący program.'),
    11: Q('B', 'Co wypisze:', ['robot', 'main', 'Thread-0', 'nic'], 'run() wykonał main, mimo że wątek ma swoją nazwę.', M('', 'Thread thread = new Thread(() -> System.out.println(Thread.currentThread().getName()), "robot");\nthread.run();')),
    12: Q('B', 'Dodałeś wątki, a czas się nie zmienił: 5 zadań po 1 s trwa 5 s. Co podejrzewasz najpierw?', ['Za wolny dysk', 'run() albo get() zaraz po submit()', 'Zbyt krótką nazwę puli', 'Zbyt wiele rdzeni w komputerze'], 'W obu przypadkach zadania idą po kolei. Najpierw uruchom wszystkie, potem czekaj.'),
    13: Q('C', 'Co wypisze:', ['TERMINATED', 'RUNNABLE', 'NEW', 'WAITING'], 'run() nie uruchomił wątku, więc jego stan się nie zmienił.', M('', 'Thread thread = new Thread(() -> { });\nthread.run();\nSystem.out.println(thread.getState());')),
    14: Q('C', 'Ten sam obiekt Thread i drugie wywołanie start(). Co się stanie?', ['Zadanie wykona się drugi raz', 'Nic, wywołanie zostanie pominięte', 'IllegalThreadStateException', 'Wątek wznowi pracę od miejsca, w którym skończył'], 'Wątek działa raz. Do powtarzania utwórz nowy Thread z tym samym Runnable albo użyj puli.'),
    15: Q('B', 'for (…) { t = new Thread(…); t.start(); t.join(); } Co jest nie tak?', ['join() musi być przed start()', 'Wątki idą po kolei', 'Zmienna t musi być static', 'Pętla uruchomi tylko pierwszy wątek, a resztę pominie'], 'Czekasz na każdy, zanim ruszy następny. Potrzebne są dwie pętle: start, potem join.'),
    16: Q('A', 'Co wypisze:', ['0', '42', 'null', 'zawsze coś innego'], 'Wątek ustawi 42 dopiero po sekundzie, a main czyta od razu.', M('static volatile int result;', 'Thread thread = new Thread(() -> {\n    try {\n        Thread.sleep(1000);\n        result = 42;\n    } catch (InterruptedException e) {\n        return;\n    }\n});\nthread.setDaemon(true);\nthread.start();\nSystem.out.println(result);')),
    17: Q('C', 'Zamiast join() ktoś napisał sleep(500). Kiedy to zawiedzie?', ['Nigdy, pół sekundy to bardzo dużo', 'Tylko na starych wersjach Javy', 'Gdy praca potrwa dłużej niż 500 ms', 'Gdy wątek skończy się przed upływem 500 ms'], 'A gdy praca trwa 10 ms, tracisz 490. join() czeka dokładnie tyle, ile trzeba.'),
    18: Q('C', 'Co wypisze:', ['1', '5 lub mniej', '3', '0'], 'Wątki idą jeden po drugim przez join(), więc nikt nikomu nie przeszkadza.', M('static int count;', 'for (int i = 0; i < 3; i++) {\n    Thread thread = new Thread(() -> count++);\n    thread.start();\n    thread.join();\n}\nSystem.out.println(count);')),
    19: Q('C', 'Pole licznika jest volatile, a wątki robią ++. Co to daje?', ['Pełną ochronę licznika', 'Błąd kompilacji', 'Widać nowe wartości, ale zmiany dalej giną', 'Ochronę, o ile wątków jest mniej niż rdzeni'], 'Dwa wątki nadal mogą odczytać to samo. Trzeba jednego niepodzielnego kroku.'),
    20: Q('C', 'synchronized (counter), gdzie counter to pole Integer zwiększane w środku. Co jest złe?', ['Integer nie może być w synchronized', 'Nic, to typowy zapis', 'Po ++ blokadą jest już inny obiekt', 'Blokada działa tylko dla liczb mniejszych niż 128'], 'Wątki czekają na różnych obiektach. Użyj private final Object lock.'),
    21: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'false', 'null'], 'Integer jest niezmienny, więc ++ podstawia nowy obiekt.', M('', 'Integer total = 1000;\nObject before = total;\ntotal++;\nSystem.out.println(before == total);')),
    22: Q('A', 'Pole static zmienia zwykła metoda synchronized w dwóch obiektach. Czy jest chronione?', ['Nie, każdy obiekt ma własną blokadę', 'Tak, synchronized zawsze chroni static', 'Tak, jeśli obiekty są tej samej klasy', 'Nie, bo pól static nie da się chronić'], 'Zwykła metoda blokuje this. Dla static użyj static synchronized albo wspólnej blokady.'),
    23: Q('D', 'if (list.isEmpty()) wait(); Czemu if to błąd?', ['if nie działa w synchronized', 'if jest wolniejsze od while', 'wait() zwraca wartość, którą trzeba sprawdzić', 'Po obudzeniu lista może znów być pusta'], 'Inny odbiorca mógł być szybszy, a Java może też obudzić wątek bez powodu. while sprawdza jeszcze raz.'),
    24: Q('B', 'notifyAll() padło, zanim wątek zaczął czekać. Co z sygnałem?', ['Poczeka na niego w kolejce', 'Przepada', 'Zamieni się w wyjątek', 'Obudzi go zaraz po wejściu w wait()'], 'Dlatego oprócz sygnału musi być warunek, np. ready. Sprawdzasz go przed wait().'),
    25: Q('C', 'Co wypisze:', ['mam', 'nic, program wisi', 'zła blokada', 'false'], 'Trzymasz blokadę a, a budzisz na b, więc Java zgłasza błąd.', M('', 'Object a = new Object(), b = new Object();\ntry {\n    synchronized (a) {\n        b.notifyAll();\n    }\n    System.out.println("mam");\n} catch (IllegalMonitorStateException e) {\n    System.out.println("zła blokada");\n}')),
    26: Q('C', 'Zmieniasz ready = true po notifyAll(), już poza synchronized. Skutek?', ['Żaden, kolejność nie ma znaczenia', 'Program się nie skompiluje', 'Obudzony może zobaczyć false i zasnąć na nowo', 'notifyAll() poczeka, aż ready się zmieni'], 'Najpierw zmień warunek, potem budź, a jedno i drugie pod tą samą blokadą.'),
    27: Q('D', 'Czym zastąpić własne wait() i notifyAll() przy przekazywaniu zadań?', ['Pętlą while (true) bez czekania', 'Polem volatile i sleep(1)', 'Dwoma zagnieżdżonymi synchronized', 'BlockingQueue'], 'put() i take() mają w środku poprawnie napisane czekanie i budzenie.'),
    28: Q('B', 'Pętla: submit(zadanie).get(). Czemu to nie jest szybkie?', ['submit() działa tylko raz', 'Czekasz na wynik, zanim zlecisz następne', 'get() uruchamia zadanie w main', 'Pula wykonuje zadania od końca listy'], 'Rozdziel to: jedna pętla zleca i zbiera Future, druga czeka.'),
    29: Q('B', 'Co wypisze:', ['6', '12', '4', '0'], 'Trzy zadania zwracają 2, 4 i 6, a main dodaje wyniki.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(3)) {\n    List<Future<Integer>> futures = new ArrayList<>();\n    for (int i = 1; i <= 3; i++) {\n        int number = i;\n        futures.add(pool.submit(() -> number * 2));\n    }\n    int sum = 0;\n    for (Future<Integer> future : futures) sum += future.get();\n    System.out.println(sum);\n}')),
    30: Q('D', 'Zadanie przez submit() nic nie zrobiło, a w konsoli cisza. Od czego zacząć?', ['Od dodania drugiej puli', 'Od zwiększenia pamięci', 'Od zmiany priorytetu wątków', 'Od wywołania get() na Future'], 'Rzuci ExecutionException z prawdziwą przyczyną w getCause().'),
    31: Q('B', 'To samo zadanie z wyjątkiem, ale przez execute(). Co widać?', ['Cisza, jak przy submit()', 'Ślad stosu w konsoli', 'Wyjątek w main', 'Zamknięcie całego programu'], 'Trafia do obsługi niezłapanych wyjątków. Pula utworzy nowy wątek i działa dalej.'),
    32: Q('D', 'Co wypisze:', ['5', 'IllegalStateException', 'null', 'zepsute'], 'Prawdziwy błąd jest w getCause(), a jego treść to „zepsute”.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> {\n        if (true) throw new IllegalStateException("zepsute");\n        return 5;\n    });\n    System.out.println(future.get());\n} catch (ExecutionException e) {\n    System.out.println(e.getCause().getMessage());\n}')),
    33: Q('C', 'Zadanie okresowe rzuciło jeden wyjątek. Co dalej?', ['Uruchomi się ponownie za chwilę', 'Zatrzyma się cały program', 'Już nigdy się nie uruchomi', 'Będzie uruchamiane dwa razy częściej, by nadrobić'], 'Harmonogram po cichu je porzuca. Złap wyjątki wewnątrz zadania.'),
    34: Q('D', 'Pula ma 2 wątki, a oba zadania czekają na podzadania w tej samej puli. Co zobaczysz?', ['Wyjątek o pełnej puli', 'Podzadania wykonane w main', 'Wolniejszą, ale poprawną pracę', 'Program stoi bez żadnego komunikatu'], 'Podzadania leżą w kolejce, a wątków brak. Rozdziel pule albo łącz kroki bez czekania.'),
    35: Q('B', 'Dwa wątki biorą blokady w odwrotnej kolejności. Jaki objaw?', ['Zły wynik o jeden', 'Czasem oba stają na zawsze', 'IllegalMonitorStateException', 'Zajęty procesor i szybkie odpowiedzi'], 'To zakleszczenie. Zrzut wątków pokaże „Found one Java-level deadlock”.'),
    36: Q('B', 'Co wypisze:', ['[1, 3]', 'wyjątek', '[1, 2, 3]', '[]'], 'Pętla for-each zauważyła, że lista zmieniła się w trakcie.', M('', 'List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));\ntry {\n    for (Integer number : list) if (number % 2 == 0) list.remove(number);\n    System.out.println(list);\n} catch (ConcurrentModificationException e) {\n    System.out.println("wyjątek");\n}')),
    37: Q('C', 'ConcurrentModificationException w programie z jednym wątkiem. Jak to możliwe?', ['To niemożliwe, więc wątków jest więcej', 'To błąd w Javie', 'Zmieniasz listę w środku pętli for-each', 'Lista ma za dużo elementów, by przejść ją pętlą'], 'Użyj removeIf(), iteratora z remove() albo pętli po kopii.'),
    38: Q('A', 'Wiele wątków dodaje do ArrayList. Co może się stać?', ['Zginą elementy albo poleci wyjątek', 'Lista sama założy blokadę', 'Elementy posortują się same', 'Nic, dodawanie na koniec jest bezpieczne'], 'Dwa wątki wpisują w to samo miejsce albo jeden trafia na moment powiększania tablicy.'),
    39: Q('B', 'Co wypisze:', ['5', '4', 'wyjątek', '1'], 'Dwie jedynki i dwie dwójki to dwa klucze, a merge() policzył cztery elementy.', M('', 'Map<Integer, Integer> counts = new ConcurrentHashMap<>();\nfor (int number : new int[]{1, 2, 1, 2}) counts.merge(number, 1, Integer::sum);\nint sum = 0;\nfor (int count : counts.values()) sum += count;\nSystem.out.println(sum);')),
    40: Q('A', 'getOrDefault() i put() na ConcurrentHashMap giną głosy. Czemu?', ['Bo to dwa osobne kroki', 'Bo mapa jest za mała', 'Bo getOrDefault() czyści klucz', 'Bo ConcurrentHashMap nie obsługuje liczb'], 'Każdy krok jest bezpieczny, ale pomiędzy nimi wchodzi inny wątek. Użyj merge().'),
    41: Q('D', 'Lambda zmienia int total z metody i kompilator się nie zgadza. Ktoś daje int[] total. Czy to naprawa?', ['Tak, tablica jest bezpieczna dla wątków', 'Tak, bo tablica jest final', 'Tak, jeśli ma jeden element', 'Nie, kompilator milczy, a wyścig zostaje'], 'Kompilator ostrzegał przed prawdziwym kłopotem. Weź AtomicInteger lub zwróć wynik.'),
    42: Q('B', 'volatile int[] counts. Co jest tu volatile?', ['Każdy element tablicy', 'Tylko zmienna wskazująca na tablicę', 'Długość tablicy i jej pierwszy element', 'Tablica oraz wszystkie jej kopie'], 'Zmiana counts[0] nie ma żadnej ochrony. Jest do tego AtomicIntegerArray.'),
    43: Q('A', 'Co wypisze:', ['2', '1', '0', 'wyjątek'], 'Ten sam wątek wszedł dwa razy, więc musi też dwa razy zwolnić.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nlock.lock();\nSystem.out.println(lock.getHoldCount());')),
    44: Q('A', 'lock() wywołano dwa razy, unlock() raz. Co z innymi wątkami?', ['Dalej czekają', 'Mogą wejść, jeden unlock() wystarcza', 'Dostaną IllegalMonitorStateException', 'Wejdą, ale tylko do odczytu'], 'Blokada liczy wejścia. Przy try/finally w każdej metodzie liczby zawsze się zgadzają.'),
    45: Q('C', 'tryLock() zwrócił false, a finally woła unlock(). Skutek?', ['Nic, unlock() jest pomijane', 'Zwolni blokadę innego wątku', 'IllegalMonitorStateException', 'Wątek poczeka, aż dostanie blokadę'], 'Zwolnić może tylko ten, kto ją ma. Najpierw if (!tryLock()) return, dopiero potem try.'),
    46: Q('B', 'Zatrzask miał zejść do zera, a await() wisi. Jeden z wątków rzucił wyjątek. Co poprawić?', ['Zwiększyć licznik zatrzasku', 'Przenieść countDown() do finally', 'Zamienić await() na sleep()', 'Wywołać countDown() przed rozpoczęciem pracy'], 'I dać await() limit czasu, żeby następny taki błąd dał się zauważyć.'),
    47: Q('B', 'Co wypisze:', ['true', 'false', 'wyjątek', '1'], 'Licznik zatrzasku to 2, a zmniejszono go raz.', M('', 'CountDownLatch latch = new CountDownLatch(2);\nlatch.countDown();\nSystem.out.println(latch.await(50, TimeUnit.MILLISECONDS));')),
    48: Q('B', 'Konstruktor uruchamia wątek. Co może zobaczyć ten wątek?', ['Zawsze gotowy obiekt', 'Pola jeszcze nieustawione, np. null', 'Kopię obiektu z poprzedniego uruchomienia', 'Tylko pola oznaczone jako private'], 'Szczególnie pola klasy pochodnej. Uruchamiaj w osobnej metodzie start().'),
    49: Q('D', 'Test przechodzi z println w środku, a bez niego nie. Co to mówi?', ['println naprawia pamięć', 'Test jest zbyt krótki', 'Konsola jest częścią algorytmu', 'Jest wyścig, a println zmienia czasy'], 'println ma w środku blokadę i zwalnia wątek. Szukaj wspólnych danych bez ochrony.'),
    50: Q('C', 'Pętla while (!stop) nie kończy się, choć inny wątek ustawił stop = true. Przyczyna?', ['Za wolny procesor', 'stop powinno mieć typ Boolean', 'Brakuje volatile przy polu stop', 'Pętla while nie może czytać pól innych wątków'], 'Java może odczytać pole raz i dalej używać starej wartości.'),
    51: Q('A', 'Co wypisze:', ['praca koniec', 'koniec praca', 'praca', 'koniec'], 'close() na końcu bloku try czeka na zadanie.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    pool.execute(() -> System.out.print("praca "));\n}\nSystem.out.println("koniec");')),
    52: Q('A', 'Wątki wypisują linie w innej kolejności, niż je uruchomiono. Czy to błąd?', ['Nie, kolejność nie jest obiecana', 'Tak, trzeba podnieść priorytet pierwszego', 'Tak, to wyścig danych', 'Nie, o ile wątków jest parzysta liczba'], 'Jeśli kolejność ma znaczenie, zbierz wyniki z Future w kolejności zlecania.'),
    53: Q('D', 'Kod ustawia priorytety, żeby A zawsze skończył przed B. Co powiesz?', ['Dobrze, do tego służą', 'Wystarczy to tylko w Windows', 'Trzeba jeszcze ustawić demona', 'Priorytet to prośba, użyj join() lub zatrzasku'], 'System może go pominąć. Kolejność zapewnia tylko czekanie na zdarzenie.'),
    54: Q('C', 'Pętla while (true) sprawdza kolejkę przez poll() bez czekania. Jaki objaw?', ['Program nigdy nie dostanie zadania', 'Kolejka traci elementy', 'Jeden rdzeń zajęty w 100%', 'Wyjątek po około tysiącu sprawdzeń'], 'Użyj take() albo poll() z limitem czasu. Wątek będzie wtedy spał.'),
    55: Q('D', 'Co wypisze:', ['A', 'B', 'BA', 'AB'], 'Pierwszy wątek kończy pracę, zanim drugi zostanie uruchomiony.', M('', 'Thread first = new Thread(() -> System.out.print("A"));\nThread second = new Thread(() -> System.out.println("B"));\nfirst.start();\nfirst.join();\nsecond.start();\nsecond.join();')),
    56: Q('A', 'Zamieniasz run() na start() i nagle licznik się nie zgadza. Czy to start() jest winny?', ['Nie, odsłonił wyścig, którego run() nie pokazywał', 'Tak, wróć do run()', 'Tak, start() gubi co któreś wywołanie', 'Nie, winny jest za szybki procesor'], 'Przy run() pracował jeden wątek. Teraz trzeba jeszcze chronić licznik i dodać join().'),
    57: Q('D', 'W jakiej kolejności naprawiać kod z kilkoma błędami?', ['Wszystko naraz, a test na końcu', 'Od najdłuższej metody', 'Losowo, i tak trzeba poprawić wszystko', 'Po jednym, za każdym razem uruchamiając test'], 'Wiesz wtedy, która zmiana co naprawiła i co odsłoniła.'),
    58: Q('A', 'Od czego zacząć naprawę błędu, który pojawia się raz na 100 uruchomień?', ['Od testu, który pokaże go częściej', 'Od dodania sleep() w podejrzanym miejscu na stałe', 'Od przepisania klasy od nowa', 'Od czekania, aż pojawi się znowu'], 'Więcej wątków, wspólny start, tysiące powtórzeń. Bez tego nie sprawdzisz naprawy.'),
    59: Q('D', 'Co wypisze:', ['0', '1', 'wyjątek', '2'], 'Zadanie jest jedno, ale uruchamiają je dwa różne wątki.', M('', 'AtomicInteger runs = new AtomicInteger();\nRunnable task = () -> runs.incrementAndGet();\nThread a = new Thread(task), b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(runs.get());')),
    60: Q('D', 'Usługa w Springu ma pole private List results, dopisywane w każdym żądaniu. Jaki błąd?', ['Pole powinno być public', 'Lista powinna być posortowana', 'Żaden, Spring czyści pola po każdym żądaniu', 'Jedna lista dla wszystkich klientów i wątków'], 'Listę utwórz w metodzie. Usługa jest jedna na cały program.'),
    61: Q('A', 'ThreadLocal w puli bez remove(). Jaki objaw?', ['Zadanie widzi dane poprzedniego klienta', 'Każde zadanie dostaje nowy wątek', 'Dane znikają w połowie zadania', 'Pula odmawia przyjmowania nowych zadań'], 'Wątek puli żyje dalej razem ze swoją wartością. Sprzątaj w finally.'),
    62: Q('B', 'parallelStream() z forEach(sum::add) na zwykłym obiekcie sumy. Co poprawić?', ['Dodać drugie parallel()', 'Użyć sum() albo reduce()', 'Zmienić forEach() na peek()', 'Zwiększyć listę, żeby podział był równy'], 'Strumień sam łączy częściowe wyniki, bez wspólnych zmiennych.'),
    63: Q('D', 'Co wypisze:', ['[4, 1, 9]', '[9, 4, 1]', 'za każdym razem inaczej', '[1, 4, 9]'], 'toList() zachowuje kolejność źródła także przy pracy równoległej.', M('', 'System.out.println(List.of(1, 2, 3).parallelStream().map(number -> number * number).toList());')),
    64: Q('B', 'Dwa wątki wypłacają po 80 z konta, na którym jest 100, i saldo wynosi −60. Gdzie jest błąd?', ['W typie int', 'Sprawdzenie i wypłata nie są jedną całością', 'W braku priorytetów', 'W tym, że oba wątki mają taką samą kwotę'], 'Oba zobaczyły 100. Jedna metoda synchronized ma zrobić obie rzeczy.'),
    65: Q('D', 'Deadlock czy livelock: procesor 100%, a zadania się nie kończą?', ['Zakleszczenie', 'Żadne z nich, to norma', 'Brak pamięci', 'Livelock lub pętla bez końca'], 'Przy zakleszczeniu wątki śpią i procesor się nudzi.'),
    66: Q('B', 'Co wypisze:', ['2', '1', '0', 'wyjątek'], 'Klucz „a” już istnieje, więc putIfAbsent() nic nie zmienia.', M('', 'Map<String, Integer> map = new ConcurrentHashMap<>();\nmap.putIfAbsent("a", 1);\nmap.putIfAbsent("a", 2);\nSystem.out.println(map.get("a"));')),
    67: Q('D', 'Kod tworzy pulę w metodzie obsługi żądania. Jaki objaw po kilku godzinach?', ['Coraz krótsze odpowiedzi', 'Znikające żądania', 'Zmiana kolejności klientów', 'Tysiące wątków i brak pamięci'], 'Pulę utwórz raz, przy starcie, i zamknij na końcu programu.'),
    68: Q('C', 'catch (InterruptedException e) { } w pętli wątku. Jaki objaw?', ['Program kończy się za szybko', 'Pętla wykonuje się tylko raz', 'Zamykanie programu trwa albo wisi', 'Wyjątek pojawia się w wątku głównym'], 'Prośba o koniec została skasowana. Wyjdź z pętli i przywróć znacznik.'),
    69: Q('C', 'CompletableFuture.runAsync(zadanie), a potem koniec main. Co z zadaniem?', ['Zawsze się dokończy', 'Wykona się przed końcem main', 'Może nie zdążyć', 'Program poczeka, bo to wspólna pula'], 'Wątki wspólnej puli są demonami. Dodaj join() na obietnicy.'),
    70: Q('B', 'Co wypisze:', ['wejście 2', 'pusto', 'null', 'wyjątek'], 'Lista była pusta, więc poll() z limitem po czasie oddał null.', M('', 'BlockingQueue<String> queue = new LinkedBlockingQueue<>();\nString item = queue.poll(20, TimeUnit.MILLISECONDS);\nSystem.out.println(item == null ? "pusto" : item);')),
    71: Q('A', 'Metoda getItems() zwraca wspólną listę, a wywołujący ją zmienia. Czemu blokada w klasie nie pomaga?', ['Zmiana odbywa się poza nią', 'Listy nie da się chronić', 'Blokada działa tylko dla liczb', 'Wywołujący ma inną wersję Javy'], 'Oddawaj kopię przez List.copyOf(). Prywatne dane nie powinny wychodzić na zewnątrz.'),
    72: Q('B', 'Odczyt pola typu long bez ochrony. Co jeszcze może zaskoczyć oprócz starej wartości?', ['Zmiana typu na int', 'Na niektórych systemach połowa starej i połowa nowej liczby', 'Automatyczne zaokrąglenie do tysięcy', 'Podwojenie wartości przy każdym odczycie'], 'Specyfikacja pozwala zapisać long i double w dwóch częściach. volatile lub AtomicLong temu zapobiega.'),
    73: Q('D', 'Czemu nie używać napisu "lock" jako blokady?', ['Bo napisy są zmienne', 'Bo synchronized nie przyjmuje napisów', 'Bo napis jest usuwany po użyciu', 'Bo ten sam napis może zablokować ktoś inny'], 'Stałe napisy są wspólne dla całego programu. Użyj private final Object.'),
    74: Q('D', 'Co wypisze:', ['false', 'wyjątek', 'null', 'true'], 'Oba napisy to ten sam wspólny obiekt, więc jako blokady też byłyby jedną.', M('', 'String first = "lock", second = "lock";\nSystem.out.println(first == second);')),
    75: Q('A', 'Sekcja krytyczna wysyła maila. Klienci czekają po kilka sekund. Co poprawić?', ['Wysłać maila po zwolnieniu blokady', 'Dodać drugą blokadę wokół pierwszej', 'Zmniejszyć liczbę klientów', 'Zamienić synchronized na volatile'], 'Pod blokadą zostaw tylko zmianę wspólnych danych.'),
    76: Q('C', 'Kopia przez new ArrayList<>(shared), gdy inny wątek dodaje do shared. Czy to bezpieczne?', ['Tak, kopiowanie jest zawsze bezpieczne', 'Tak, jeśli lista jest krótka', 'Nie, kopiuj pod tą samą blokadą co zmiany', 'Nie, bo list nie można kopiować w wątkach'], 'Kopiowanie też czyta listę. Może trafić na środek zmiany.'),
    77: Q('A', 'Co wypisze:', ['[1, 2]', '[1, 2, 3]', 'wyjątek', '[3]'], 'Kopia powstała przed dodaniem trójki.', M('', 'List<Integer> shared = new ArrayList<>(List.of(1, 2));\nList<Integer> copy = List.copyOf(shared);\nshared.add(3);\nSystem.out.println(copy);')),
    78: Q('A', 'W teście wątek rzuca AssertionError, a test jest zielony. Czemu?', ['Błąd został w innym wątku niż test', 'AssertionError nie jest błędem', 'Test sprawdza tylko kompilację', 'Wątki są wyłączone podczas testów'], 'Zbierz wynik przez Future.get() albo zapisz błąd i sprawdź go w wątku testu.'),
    79: Q('B', 'Kod sprawdza if (queue.size() > 0) queue.take(). Dwóch odbiorców. Co grozi?', ['Podwójne pobranie elementu', 'Jeden z nich zawiśnie na take()', 'Wyjątek o pustej kolejce', 'Element trafi do obu odbiorców jednocześnie'], 'Drugi zabrał ostatni element po sprawdzeniu. Użyj poll() i sprawdź null.'),
    80: Q('D', 'Dwa wątki tworzą „jedyną” instancję: if (x == null) x = new X(). Co może wyjść?', ['Zawsze jedna', 'Żadna', 'Błąd kompilacji', 'Dwie różne instancje'], 'Oba zobaczyły null. Najprościej: private static final X x = new X().'),
    81: Q('D', 'Co wypisze:', ['1', '3', '0', '2'], 'Semafor ma 2 miejsca, więc trzecia próba się nie udaje.', M('', 'Semaphore places = new Semaphore(2);\nint inside = 0;\nfor (int i = 0; i < 3; i++) if (places.tryAcquire()) inside++;\nSystem.out.println(inside);')),
    82: Q('C', 'release() semafora wywołano dwa razy, a acquire() raz. Co się stanie?', ['Wyjątek przy drugim release()', 'Nic, nadmiar zostanie pominięty', 'Limit urośnie o jeden', 'Semafor zostanie zamknięty na stałe'], 'Semafor nie sprawdza, kto zwalnia. Po czasie limit przestaje cokolwiek ograniczać.'),
    83: Q('B', 'Kod wygląda na wielowątkowy, ale przyspieszył tylko 1,2 raza na 8 rdzeniach. Częsta przyczyna?', ['Zbyt krótkie nazwy klas', 'Prawie cała praca pod jedną blokadą', 'Za dużo pamięci w komputerze', 'Użycie AtomicInteger zamiast zwykłego int'], 'Pod blokadą pracuje jeden wątek naraz. Zmierz, ile czasu wątki na nią czekają.'),
    84: Q('A', 'Pula 200 wątków do obliczeń na 8 rdzeniach. Co poprawić?', ['Zmniejszyć do liczby rdzeni', 'Zwiększyć do 2000', 'Zamienić na wątki wirtualne', 'Dać każdemu wątkowi najwyższy priorytet'], 'Nadmiar tylko się przełącza. Do czekania na sieć 200 mogłoby mieć sens.'),
    85: Q('B', 'Co wypisze:', ['20 20', '20 -60', '-60 -60', '100 20'], 'Pierwsze konto sprawdza przed wypłatą, drugie odejmuje bez pytania.', M('', 'int checked = 100, unchecked = 100;\nfor (int i = 0; i < 2; i++) {\n    if (checked >= 80) checked -= 80;\n    unchecked -= 80;\n}\nSystem.out.println(checked + " " + unchecked);')),
    86: Q('A', 'Future.get() rzuca InterruptedException. Czy zadanie zostało przerwane?', ['Nie, przerwano wątek, który czekał', 'Tak, i trzeba je zlecić od nowa', 'Tak, a jego wynik to null', 'Nie, zadanie skończyło się poprawnym wynikiem'], 'Zadanie może dalej działać. Jeśli nie jest już potrzebne, wywołaj cancel(true).'),
    87: Q('A', 'Zadanie nie zdążyło w limicie, więc zlecasz je ponownie. Co może pójść źle?', ['Pierwsze dalej działa i zrobi to samo drugi raz', 'Drugie zawsze dostanie wynik pierwszego', 'Pula odrzuci powtórzone zadanie', 'Nic, limit usuwa pierwsze zadanie z puli'], 'Płatność może pójść dwa razy. Anuluj stare i daj operacji numer, po którym poznasz powtórkę.'),
    88: Q('C', 'Log mówi „początek” dwa razy i raz „koniec”. Co podejrzewasz?', ['Log pomylił kolejność liter', 'Oba zadania skończyły się poprawnie', 'Jedno zadanie padło lub utknęło', 'Log zapisuje co drugą linię, by oszczędzać miejsce'], 'Zapisuj „koniec” w finally razem z informacją, czy się udało.'),
    89: Q('B', 'Co wypisze:', ['początek koniec', 'początek błąd koniec', 'początek błąd', 'koniec'], 'catch obsłużył wyjątek, a finally i tak dopisał „koniec”.', M('', 'System.out.print("początek ");\ntry {\n    throw new IllegalStateException();\n} catch (IllegalStateException e) {\n    System.out.print("błąd ");\n} finally {\n    System.out.println("koniec");\n}')),
    90: Q('D', 'Rekrutacja: „ten kod czasem wypisuje 0”. Kod: start(), a zaraz println(result). Odpowiadasz:', ['„Trzeba zmienić typ result na long”', '„Trzeba wywołać run()”', '„Trzeba podnieść priorytet main”', '„Brakuje join(), main czyta za wcześnie”'], 'Dodaj, że join() daje też pewność, że zmiana będzie widoczna.'),
    91: Q('A', 'Rekrutacja: „popraw count++ dla wielu wątków”. Która odpowiedź jest pełna?', ['AtomicInteger, bo zmiana jest jednym krokiem', 'volatile, bo zmiana jest od razu widoczna', 'sleep() przed ++, żeby wątki się nie spotkały', 'final, bo wtedy nikt pola nie zepsuje'], 'Możesz dodać: przy bardzo dużym ruchu LongAdder, a przy kilku polach jedna blokada.'),
    92: Q('A', 'Rekrutacja: „czym różni się wait() od sleep()?”', ['wait() oddaje blokadę, a sleep() nie', 'sleep() oddaje blokadę, a wait() nie', 'Niczym, to dwie nazwy tej samej metody', 'wait() działa tylko w wątku głównym'], 'Sen wewnątrz synchronized zatrzymuje wszystkich, którzy czekają na tę blokadę.'),
    93: Q('C', 'Co wypisze:', ['0', '2000', '1000', '1'], 'Zadania zwracają po 500, a dodaje je tylko main.', M('static int half() {\n    int count = 0;\n    for (int i = 0; i < 500; i++) count++;\n    return count;\n}', 'try (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    Future<Integer> a = pool.submit(() -> half());\n    Future<Integer> b = pool.submit(() -> half());\n    System.out.println(a.get() + b.get());\n}')),
    94: Q('B', 'Kolega „naprawił” test przez sleep(1000). Co proponujesz?', ['Zwiększyć do 5000, będzie pewniej', 'Czekać na zdarzenie: zatrzask lub Future z limitem', 'Usunąć test, skoro jest niestabilny', 'Uruchamiać test tylko na szybkim komputerze'], 'Test będzie i szybszy, i pewniejszy. sleep() jest naraz za długi i za krótki.'),
    95: Q('D', 'Która poprawka usuwa przyczynę, a nie objaw?', ['Restart serwera co noc przy wycieku wątków', 'Złapanie i pominięcie NullPointerException', 'Ponowienie testu, aż przejdzie', 'Zamykanie puli, która była porzucana'], 'Pozostałe tylko odsuwają kłopot i utrudniają jego znalezienie.'),
    96: Q('D', 'Naprawiłeś wyścig. Co zostawić w projekcie?', ['Komentarz „nie dotykać”', 'sleep() na wszelki wypadek', 'Obie wersje kodu i przełącznik między nimi', 'Test, który na starym kodzie zawodził'], 'Gdy ktoś za rok „uprości” kod, test od razu to pokaże.'),
    97: Q('C', 'Co wypisze:', ['0 0', '2 0', '0 2', '2 2'], 'getAndIncrement() oddaje starą wartość, a po dwóch wywołaniach licznik ma 2.', M('', 'AtomicInteger counter = new AtomicInteger();\nint first = counter.getAndIncrement();\ncounter.incrementAndGet();\nSystem.out.println(first + " " + counter.get());')),
    98: Q('A', 'Które trzy słowa w cudzym kodzie sprawdzisz najpierw?', ['static, ++, sleep', 'public, return, new', 'int, String, boolean', 'import, package, class'], 'Wspólne pole, zmiana w kilku krokach i czekanie na oko to najczęstsze ślady kłopotów.'),
    99: Q('A', 'Masz naprawić stary kod pełen wait() i notify(). Najbezpieczniejszy kierunek?', ['Zastąpić go BlockingQueue lub pulą', 'Dopisać więcej notify() w różnych miejscach', 'Zamienić każde wait() na sleep(10)', 'Usunąć synchronized, by nie było zakleszczeń'], 'Gotowe klasy mają te błędy dawno naprawione. Najpierw napisz test obecnego zachowania.'),
    100: Q('C', 'Które zdanie podsumowuje rozdział o wątkach?', ['Im więcej wątków i blokad, tym lepiej', 'Wątków lepiej nigdy nie używać', 'Mało wspólnych danych, gotowe klasy, limity i zamykanie', 'Wystarczy dodać synchronized do każdej metody w projekcie'], 'A gdy coś się psuje: objaw, test, przyczyna, naprawa i ten sam test jeszcze raz.'),
  },
  grafiki: [
    { plik: 'q-kolejno', pytania: [12, 15, 28], svg: ['warstwy', { title: '5 zadań po 1 sekundzie w 5 wątkach',
      alt: 'run: 5 s. start i join w jednej pętli: 5 s. submit i get w jednej pętli: 5 s. Dwie pętle: 1 s.',
      rows: [{ name: 'run()', desc: 'wszystko robi main', tag: '5 s', tone: 'no' }, { name: 'start(), join()', desc: 'w jednej pętli: następny czeka na poprzedni', tag: '5 s', tone: 'no' }, { name: 'submit().get()', desc: 'w jednej pętli: to samo, tylko z pulą', tag: '5 s', tone: 'no' }, { name: 'dwie pętle', desc: 'pierwsza uruchamia, druga czeka', tag: '1 s', tone: 'ok' }], note: 'Najpierw uruchom wszystkie. Dopiero potem czekaj.' }] },
    { plik: 'q-licznik', pytania: [3, 10, 19], svg: ['przeplyw', { title: 'Dwa wątki robią count++, było 5',
      alt: 'A czyta 5, B czyta 5, A zapisuje 6, B zapisuje 6, a powinno być 7.',
      steps: [{ code: 'A czyta', lines: ['widzi', '5'], tone: 'net' }, { code: 'B czyta', lines: ['też widzi', '5'], tone: 'vio' }, { code: 'A zapisuje', lines: ['5 + 1', '= 6'], tone: 'net' }, { code: 'B zapisuje', lines: ['znowu', '6'], tone: 'no' }],
      note: 'Powinno być 7. volatile nic tu nie zmieni, bo oba odczyty były poprawne.' }] },
    { plik: 'q-sygnal', pytania: [23, 24, 26], svg: ['warstwy', { title: 'Czekanie na sygnał: trzy błędy i naprawa',
      alt: 'if: po obudzeniu nikt nie sprawdza. Samo wait: wcześniejszy sygnał przepada. notifyAll przed zmianą: zasypia znowu. while: działa.',
      rows: [{ name: 'if zamiast while', desc: 'po obudzeniu warunek może być już nieprawdą', tag: 'awaria', tone: 'no' }, { name: 'samo wait()', desc: 'sygnał był wcześniej i przepadł', tag: 'śpi bez końca', tone: 'no' }, { name: 'zmiana po sygnale', desc: 'obudzony widzi stary warunek', tag: 'zasypia znowu', tone: 'no' }, { name: 'while (!ready)', desc: 'zmień warunek, potem notifyAll(), pod blokadą', tag: 'działa', tone: 'ok' }], note: 'Albo krócej: BlockingQueue, CountDownLatch, Future.' }] },
    { plik: 'q-blokada', pytania: [20, 22, 73], svg: ['warstwy', { title: 'Na czym zakładasz blokadę?',
      alt: 'Integer: obiekt się zmienia. this przy polu static: wiele blokad. Napis: wspólny z obcym kodem. private final Object: dobrze.',
      rows: [{ name: 'pole Integer', desc: 'po ++ to już inny obiekt', tag: 'nie chroni', tone: 'no' }, { name: 'this, pole static', desc: 'każdy obiekt ma swoją blokadę', tag: 'nie chroni', tone: 'no' }, { name: 'napis "lock"', desc: 'obcy kod może użyć tego samego', tag: 'ryzyko', tone: 'host' }, { name: 'private final Object', desc: 'jeden, stały i tylko Twój', tag: 'dobrze', tone: 'ok' }], note: 'Dla danych static blokada też ma być static.' }] },
    { plik: 'q-naprawa', pytania: [56, 57, 58, 96], svg: ['przeplyw', { title: 'Jak naprawić błąd, który pojawia się czasem?',
      alt: 'Test, który pokazuje błąd, przyczyna, jedna poprawka, ten sam test zostaje w projekcie.',
      steps: [{ code: 'test', lines: ['pokazuje', 'błąd często'], tone: 'net' }, { code: 'przyczyna', lines: ['co wspólne,', 'co chroni?'], tone: 'vio' }, { code: 'poprawka', lines: ['jedna', 'naraz'], tone: 'host' }, { code: 'ten sam test', lines: ['przechodzi', 'i zostaje'], tone: 'ok' }],
      note: 'Bez testu z początku nie wiesz, czy naprawa coś zmieniła.' }] },
  ],
};
