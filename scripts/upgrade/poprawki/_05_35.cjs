// 05/35 Bezpieczne konczenie watkow
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', SES = C + 'ScheduledExecutorService', AI = C + 'atomic.AtomicInteger', AB = C + 'atomic.AtomicBoolean', TU = C + 'TimeUnit', BQ = C + 'BlockingQueue', LBQ = C + 'LinkedBlockingQueue', CDL = C + 'CountDownLatch', IE = 'InterruptedException';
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
const SLEEPER = `static class Sleeper implements Runnable {
    private volatile boolean running = true;

    @Override
    public void run() {
        while (running) {
            try {
                Thread.sleep(800);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt(); // zostaw ślad prośby
                running = false;
            }
        }
    }

    void stop() {
        running = false;
    }
}

`;
const STUBBORN = `static void stubborn() {
    while (true) {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            // błąd: prośba o koniec znika bez śladu
        }
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zamykasz program, a wątek właśnie zapisuje zamówienie. Jak go zatrzymać, żeby nie zostawił połowy danych i nie kazał czekać minuty? W tej lekcji zbudujesz zamykanie, któremu można zaufać.' },
    { naglowek: 'Problem: jak bezpiecznie zatrzymać wątek', nowyNaglowek: 'Wątku się nie zabija, wątek się prosi', tekst: 'Z zewnątrz nie wiadomo, czy wątek nie jest w połowie zapisu. Dlatego Java nie pozwala go uciąć. Możesz wysłać **prośbę**, a wątek sam wybiera bezpieczną chwilę na koniec. Musi więc regularnie sprawdzać, czy ktoś go o to prosi.' },
    { naglowek: 'Bezpieczne zatrzymanie jak poproszenie kierowcy o zjazd na najbliższym zjeździe', nowyNaglowek: 'Kucharz pod koniec dnia', tekst: 'Mówisz kucharzowi: „kończymy”. Dokańcza danie, wyłącza gaz i wychodzi. Nie wyciągasz go z kuchni z patelnią w ręce. A jeśli drzemie na zapleczu, samo wywieszenie kartki „zamknięte” nie wystarczy. Trzeba go **obudzić**.' },
    { naglowek: 'Dwa uzupełniające się mechanizmy', nowyNaglowek: 'Flaga i interrupt()', tekst: 'Flaga to kartka na drzwiach, a `interrupt()` dodatkowo budzi. Co działa, zależy od tego, co wątek robi:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Czym zatrzymać wątek?',
      alt: 'Pracuje w pętli: wystarczy flaga. Śpi lub czeka: interrupt. Czeka na sieć: zamknięcie gniazda.',
      rows: [{ name: 'pracuje w pętli', desc: 'co chwilę wraca do warunku', tag: 'flaga', tone: 'ok' }, { name: 'sleep(), take()', desc: 'nie sprawdza flagi, dopóki czeka', tag: 'interrupt()', tone: 'net' }, { name: 'accept(), read()', desc: 'zwykły wątek w sieci nie reaguje na interrupt', tag: 'close()', tone: 'host' }], note: 'interrupt() sam jest też flagą: czytasz ją przez isInterrupted().' }] } },
    { naglowek: 'Wzorzec 1: flaga volatile boolean running', nowyNaglowek: 'Praktyka: flaga', tekst: 'Wystarcza, gdy pętla nigdy długo nie czeka. Bez `volatile` wątek mógłby nie zobaczyć zmiany:', kod: `static class Worker implements Runnable {
    private volatile boolean running = true;

    public void run() {
        while (running) {
            processNext(); // krótka praca
        }
    }

    void stop() {
        running = false;
    }
}` },
    { naglowek: 'Wzorzec 2: flaga + interrupt() dla zablokowanego wątku', nowyNaglowek: 'Praktyka: interrupt()', tekst: 'Tu osobna flaga nie jest potrzebna. Przerwanie wychodzi z pętli, a `finally` sprząta:', kod: `public void run() {
    try {
        while (!Thread.currentThread().isInterrupted()) {
            Order order = queue.take(); // przerwanie rzuca wyjątek
            save(order);
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        connection.close();
    }
}` },
    { naglowek: 'Jak zaimplementować kompletny graceful shutdown', nowyNaglowek: 'Zamykanie krok po kroku', tekst: 'Zawsze z limitem czasu, bo wątek może nie posłuchać:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Zamykanie, któremu można zaufać',
      alt: 'Nie przyjmuj nowych zadań, daj czas na dokończenie, przerwij resztę, poczekaj jeszcze chwilę i zapisz, kto został.',
      steps: [{ code: 'zamknij', lines: ['nic nowego', 'nie przyjmuj'], tone: 'net' }, { code: 'poczekaj', lines: ['np. 10 s na', 'dokończenie'], tone: 'ok' }, { code: 'przerwij', lines: ['interrupt()', 'dla reszty'], tone: 'host' }, { code: 'zapisz', lines: ['kto dalej', 'nie skończył'], tone: 'no' }],
      note: 'W puli to: shutdown(), awaitTermination(), shutdownNow().' }] }, kod: `static boolean stop(Thread thread, long millis) throws InterruptedException {
    thread.interrupt();
    thread.join(millis);      // nigdy bez limitu
    return !thread.isAlive(); // false: wątek nie posłuchał
}` },
    { naglowek: 'Dlaczego Thread.stop()/suspend()/resume() są zakazane', nowyNaglowek: 'A Thread.stop()?', tekst: 'Zatrzymywał wątek w dowolnej linii, także w połowie przelewu: z jednego konta już zeszło, na drugie nie wpłynęło. Od Javy 20 rzuca tylko `UnsupportedOperationException`. `suspend()` zatrzymywał wątek razem z jego blokadami, więc inni mogli czekać bez końca. Też już nie działa.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wdrożenie nowej wersji: serwer kończy rozpoczęte żądania.\n- Kubernetes i Docker: dostajesz zwykle 30 lub 10 sekund, potem program jest zabijany.\n- Przycisk „Anuluj” przy eksporcie pliku.\n- Zamykanie aplikacji na telefonie lub komputerze.' },
    { naglowek: 'Pułapka: sama flaga bez interrupt() dla zablokowanego wątku', nowyNaglowek: 'Pułapki', tekst: '- Sama flaga, a wątek śpi minutę: zamykanie też potrwa minutę.\n- Pusty `catch (InterruptedException e) { }`: wątek pracuje dalej.\n- `join()` bez limitu: jeden uparty wątek blokuje całe zamykanie.\n- Zamykanie po kolei: 10 wątków po sekundzie to 10 sekund. **Najpierw poproś wszystkich**, potem czekaj.\n- Sprawdzanie prośby w połowie zapisu: zostają niepełne dane.' },
    { naglowek: 'Sama flaga bez interrupt — powolna reakcja', nowyNaglowek: 'Źle: prośba, której nikt nie słyszy', tekst: 'Wątek śpi i zobaczy flagę dopiero po przebudzeniu. A nawet obudzony, zlekceważy prośbę:', kod: `while (running) {
    try {
        Thread.sleep(60_000);
    } catch (InterruptedException e) {
        // pusto, więc pętla kręci się dalej
    }
    refresh();
}

void stop() {
    running = false; // reakcja nawet po minucie
}` },
    { naglowek: 'Naprawa: flaga + interrupt() razem', nowyNaglowek: 'Dobrze: przerwanie kończy pętlę', tekst: 'Łapiesz wyjątek **poza** pętlą, więc nie da się do niej wrócić przypadkiem:', kod: `try {
    while (!Thread.currentThread().isInterrupted()) {
        refresh();
        Thread.sleep(60_000);
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}

void stop() {
    thread.interrupt(); // budzi od razu
}` },
    { naglowek: 'Kiedy stosować ten wzorzec', nowyNaglowek: 'Co wybrać?', tekst: '- Zwykle: `ExecutorService` w bloku `try` albo `shutdown()` z limitem.\n- Własny wątek w tle: `interrupt()` i `join(limit)`.\n- Kolejka, którą trzeba dokończyć: znacznik końca albo `poll()` z limitem.\n- Sieć w zwykłym wątku: zamknij gniazdo.' },
    { naglowek: 'Podsumowanie', tekst: 'Wątek poproś, a nie zabijaj. Flaga działa, gdy pętla pracuje, a `interrupt()` także wtedy, gdy czeka. Sprawdzaj prośbę między całymi krokami, sprzątaj w `finally` i czekaj zawsze z limitem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wątek w pętli zwiększa licznik, dopóki flaga running jest prawdą. Zatrzymaj go po 50 ms i sprawdź, czy się skończył. Czemu flaga jest volatile?', hint: 'stop() ustawia false. Potem join(2000) i isAlive().', solution: `static class Counter implements Runnable {
    private volatile boolean running = true; // bez volatile wątek mógłby nie zobaczyć zmiany
    private long count;

    @Override
    public void run() {
        while (running) count++;
    }

    void stop() {
        running = false;
    }
}

` + main(`Counter counter = new Counter();
Thread thread = new Thread(counter);
thread.start();
Thread.sleep(50);
counter.stop();
thread.join(2000);
System.out.println("żyje: " + thread.isAlive()); // false
System.out.println("policzył coś: " + (counter.count > 0)); // true, po join() odczyt jest bezpieczny`, IE) },
    2: { prompt: 'Wątek w pętli śpi po 800 ms i sprawdza flagę. Po 100 ms ustaw samą flagę i zmierz, jak długo kończy.', hint: 'Flagę zobaczy dopiero po przebudzeniu.', solution: SLEEPER + MS + main(`Sleeper sleeper = new Sleeper();
Thread thread = new Thread(sleeper);
thread.start();
Thread.sleep(100);
long begin = System.nanoTime();
sleeper.stop();
thread.join();
System.out.println("czekaliśmy " + millisSince(begin) + " ms"); // około 700
// Przy śnie trwającym minutę byłaby to prawie minuta.`, IE) },
    3: { prompt: 'Powtórz zamykanie śpiącego wątku, ale dodaj interrupt(). Zmierz czas i sprawdź po zakończeniu, że wątek skończył się sam, a nie został ucięty.', hint: 'Po zakończeniu pętli wypisz linię „sprzątam”.', solution: MS + main(`Thread thread = new Thread(() -> {
    try {
        while (true) Thread.sleep(800);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    System.out.println("sprzątam"); // wątek sam doszedł do końca
});
thread.start();
Thread.sleep(100);
long begin = System.nanoTime();
thread.interrupt();
thread.join();
System.out.println("szybciej niż 200 ms: " + (millisSince(begin) < 200)); // true, zwykle kilka ms`, IE) },
    4: { prompt: 'Napisz boolean stop(wątek, limit): prosi o koniec, czeka najwyżej tyle, ile wolno, i mówi, czy się udało. Sprawdź na wątku grzecznym i upartym.', hint: 'interrupt(), join(limit), !isAlive(). Uparty ma pusty catch.', solution: STUBBORN + `static void polite() {
    try {
        while (true) Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static boolean stop(Thread thread, long millis) throws InterruptedException {
    thread.interrupt();
    thread.join(millis);
    return !thread.isAlive();
}

` + main(`Thread good = new Thread(() -> polite());
Thread bad = new Thread(() -> stubborn());
bad.setDaemon(true); // inaczej program by się nie skończył
good.start();
bad.start();
Thread.sleep(50);
System.out.println("grzeczny: " + stop(good, 1000)); // true
System.out.println("uparty: " + stop(bad, 200)); // false`, IE) },
    5: { prompt: 'Wywołaj Thread.stop() na śpiącym wątku i złap wyjątek. Czy wątek się skończył? Zatrzymaj go poprawnie.', hint: 'Od Javy 20 stop() rzuca UnsupportedOperationException. Kompilator też ostrzega.', solution: `@SuppressWarnings("removal") // wyłącza ostrzeżenie, bo używamy tego celowo
` + main(`Thread thread = new Thread(() -> {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        System.out.println("kończę na prośbę");
    }
});
thread.start();
Thread.sleep(50);
try {
    thread.stop();
} catch (UnsupportedOperationException e) {
    System.out.println("stop() już nie działa, wątek żyje: " + thread.isAlive()); // true
}
thread.interrupt(); // kończę na prośbę
thread.join();
System.out.println("żyje: " + thread.isAlive()); // false`, IE) },
    6: { prompt: 'Wątek co 300 ms wykonuje pomiar. Zamiast flagi i sleep() użyj jednego CountDownLatch jako sygnału końca. Zmierz czas reakcji.', hint: 'await(300, MILLISECONDS) zwraca true, gdy przyszedł sygnał, a false po upływie czasu.', solution: imp(CDL, TU, AI) + MS + main(`CountDownLatch stop = new CountDownLatch(1);
AtomicInteger measurements = new AtomicInteger();
Thread thread = new Thread(() -> {
    try {
        do {
            measurements.incrementAndGet();
        } while (!stop.await(300, TimeUnit.MILLISECONDS)); // przerwa i sprawdzenie w jednym
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
thread.start();
Thread.sleep(450);
long begin = System.nanoTime();
stop.countDown();
thread.join();
System.out.println("pomiarów " + measurements.get()); // 2
System.out.println("szybka reakcja: " + (millisSince(begin) < 100)); // true, nie czekał do końca przerwy`, IE) },
    7: { prompt: 'Zrób pętlę z dwoma warunkami: running i brak przerwania. Pokaż, że kończy ją zarówno stop(), jak i samo interrupt(), i wypisz powód.', hint: 'Po pętli isInterrupted() powie, co zadziałało.', solution: `static class Worker implements Runnable {
    private volatile boolean running = true;

    @Override
    public void run() {
        while (running && !Thread.currentThread().isInterrupted()) Thread.onSpinWait();
        System.out.println(Thread.currentThread().isInterrupted() ? "koniec przez interrupt()" : "koniec przez flagę");
    }

    void stop() {
        running = false;
    }
}

` + main(`Worker first = new Worker();
Thread firstThread = new Thread(first);
firstThread.start();
Thread.sleep(20);
first.stop(); // koniec przez flagę
firstThread.join();

Thread secondThread = new Thread(new Worker());
secondThread.start();
Thread.sleep(20);
secondThread.interrupt(); // koniec przez interrupt()
secondThread.join();`, IE) },
    8: { prompt: 'Sprawdź, że finally sprząta w trzech przypadkach: zwykły koniec, przerwanie i wyjątek w pracy.', hint: 'Jedna metoda run(rodzaj) i trzy wątki. Dla wyjątku ustaw obsługę niezłapanych błędów.', solution: `static void work(String kind) {
    try {
        if (kind.equals("awaria")) throw new IllegalStateException("zepsute");
        Thread.sleep(kind.equals("przerwanie") ? 5000 : 10);
        System.out.println(kind + ": praca skończona");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        System.out.println(kind + ": zamykam połączenie");
    }
}

` + main(`for (String kind : new String[]{"zwykły", "przerwanie", "awaria"}) {
    Thread thread = new Thread(() -> work(kind));
    thread.setUncaughtExceptionHandler((t, error) -> System.out.println("błąd: " + error.getMessage()));
    thread.start();
    if (kind.equals("przerwanie")) thread.interrupt();
    thread.join();
}
// „zamykam połączenie” pojawia się trzy razy`, IE) },
    9: { prompt: 'Porównaj czas zamykania samą flagą i flagą z interrupt() dla wątku, który śpi po 100, 300 i 600 ms.', hint: 'Zacznij zamykać 20 ms po starcie. Metoda measure(sen, czyPrzerwać).', solution: MS + `static class Napper implements Runnable {
    private final long nap;
    private volatile boolean running = true;

    Napper(long nap) {
        this.nap = nap;
    }

    @Override
    public void run() {
        while (running) {
            try {
                Thread.sleep(nap);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }
}

static long measure(long nap, boolean interrupt) throws InterruptedException {
    Napper napper = new Napper(nap);
    Thread thread = new Thread(napper);
    thread.start();
    Thread.sleep(20);
    long begin = System.nanoTime();
    napper.running = false;
    if (interrupt) thread.interrupt();
    thread.join();
    return millisSince(begin);
}

` + main(`for (long nap : new long[]{100, 300, 600}) {
    System.out.println("sen " + nap + ": flaga " + measure(nap, false)
            + " ms, z interrupt() " + measure(nap, true) + " ms"); // około 80, 280, 580 i zawsze blisko 0
}`, IE) },
    10: { prompt: 'Zatrzymaj trzy wątki w jednym wspólnym limicie 300 ms, a nie po 300 ms na każdy. Dwa z nich ignorują prośbę. Zmierz całość.', hint: 'Zapisz chwilę końca. Dla każdego wątku join(ile zostało), najmniej 1 ms, bo join(0) czeka bez końca.', solution: imp(LI, AL) + STUBBORN + MS + `static List<String> stopAll(List<Thread> threads, long millis) throws InterruptedException {
    for (Thread thread : threads) thread.interrupt();
    long end = System.nanoTime() + millis * 1_000_000;
    List<String> left = new ArrayList<>();
    for (Thread thread : threads) {
        long remaining = (end - System.nanoTime()) / 1_000_000;
        thread.join(Math.max(1, remaining));
        if (thread.isAlive()) left.add(thread.getName());
    }
    return left;
}

` + main(`Thread good = new Thread(() -> {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}, "grzeczny");
List<Thread> threads = List.of(new Thread(() -> stubborn(), "uparty-1"), good, new Thread(() -> stubborn(), "uparty-2"));
for (Thread thread : threads) {
    thread.setDaemon(true);
    thread.start();
}
long begin = System.nanoTime();
System.out.println("zostały " + stopAll(threads, 300)); // [uparty-1, uparty-2]
System.out.println("mniej niż 500 ms: " + (millisSince(begin) < 500)); // true, a nie 600`, IE) },
    11: { prompt: 'Wątek czeka w wait() na wiadomość. Pokaż, że sama flaga go nie kończy, a flaga z notifyAll() już tak.', hint: 'stop() ustawia flagę i budzi wewnątrz tej samej blokady. Warunek pętli sprawdza też flagę.', solution: `static class Mailbox implements Runnable {
    private final Object lock = new Object();
    private boolean running = true; // zawsze pod blokadą, więc bez volatile
    private String message;

    @Override
    public void run() {
        synchronized (lock) {
            try {
                while (running && message == null) lock.wait();
                System.out.println(message == null ? "koniec bez wiadomości" : message);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    void onlyFlag() {
        synchronized (lock) {
            running = false;
        }
    }

    void wakeUp() {
        synchronized (lock) {
            lock.notifyAll();
        }
    }
}

` + main(`Mailbox mailbox = new Mailbox();
Thread thread = new Thread(mailbox);
thread.start();
Thread.sleep(50);
mailbox.onlyFlag();
thread.join(200);
System.out.println("po samej fladze żyje: " + thread.isAlive()); // true
mailbox.wakeUp(); // koniec bez wiadomości
thread.join();
System.out.println("po obudzeniu żyje: " + thread.isAlive()); // false
// interrupt() też by go obudził, przez InterruptedException.`, IE) },
    12: { prompt: 'Pięć wątków po prośbie sprząta jeszcze 100 ms. Zamknij je po kolei oraz wszystkie naraz i porównaj czas.', hint: 'Naraz: najpierw interrupt() dla wszystkich, potem join() dla wszystkich.', solution: imp(LI, AL) + PAUSE + MS + `static List<Thread> startFive() {
    List<Thread> threads = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        Thread thread = new Thread(() -> {
            try {
                Thread.sleep(10_000);
            } catch (InterruptedException e) {
                pause(100); // zapis danych przed końcem
            }
        });
        thread.start();
        threads.add(thread);
    }
    return threads;
}

` + main(`List<Thread> threads = startFive();
long begin = System.nanoTime();
for (Thread thread : threads) {
    thread.interrupt();
    thread.join();
}
System.out.println("po kolei: " + millisSince(begin) + " ms"); // około 500

threads = startFive();
begin = System.nanoTime();
for (Thread thread : threads) thread.interrupt();
for (Thread thread : threads) thread.join();
System.out.println("naraz: " + millisSince(begin) + " ms"); // około 100`, IE) },
    13: { prompt: 'Napisz klasę Background, którą da się użyć w bloku try: konstruktor uruchamia powtarzaną pracę, a close() ją kończy z limitem czasu.', hint: 'implements AutoCloseable. Przerwę między powtórzeniami daj w środku klasy.', solution: imp(AI) + `static class Background implements AutoCloseable {
    private final Thread thread;

    Background(String name, long everyMillis, Runnable work) {
        thread = new Thread(() -> {
            try {
                while (!Thread.currentThread().isInterrupted()) {
                    work.run();
                    Thread.sleep(everyMillis);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, name);
        thread.start();
    }

    @Override
    public void close() {
        thread.interrupt();
        try {
            thread.join(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (thread.isAlive()) System.out.println(thread.getName() + " nie skończył w sekundę");
    }
}

` + main(`AtomicInteger runs = new AtomicInteger();
try (Background clock = new Background("zegar", 20, () -> runs.incrementAndGet())) {
    Thread.sleep(150);
} // close() działa także po wyjątku
int after = runs.get();
Thread.sleep(100);
System.out.println("wykonał kilka razy: " + (after > 2)); // true
System.out.println("po close() nic nowego: " + (runs.get() == after)); // true`, IE) },
    14: { prompt: 'Pula 2 wątków dostała 6 zadań po 200 ms. Zamknij ją: czekaj 300 ms, potem przerwij resztę. Policz skończone, przerwane i nierozpoczęte.', hint: 'shutdown(), awaitTermination(), shutdownNow(). Ostatnia zwraca listę nierozpoczętych.', solution: imp(EX, ES, TU, AI) + main(`AtomicInteger done = new AtomicInteger(), interrupted = new AtomicInteger();
ExecutorService pool = Executors.newFixedThreadPool(2);
for (int i = 0; i < 6; i++) {
    pool.execute(() -> {
        try {
            Thread.sleep(200);
            done.incrementAndGet();
        } catch (InterruptedException e) {
            interrupted.incrementAndGet();
        }
    });
}
pool.shutdown(); // nowych już nie przyjmie
int notStarted = 0;
if (!pool.awaitTermination(300, TimeUnit.MILLISECONDS)) {
    notStarted = pool.shutdownNow().size(); // przerywa działające
    pool.awaitTermination(1, TimeUnit.SECONDS);
}
System.out.println("skończone " + done.get() + ", przerwane " + interrupted.get()
        + ", nierozpoczęte " + notStarted); // 2, 2, 2`, IE) },
    15: { prompt: 'Wątek ma pusty catch wewnątrz pętli. Policz, ile próśb zignorował. Popraw go jedną zmianą: przenieś catch za pętlę.', hint: 'Zwiększaj licznik w catch. Po trzech prośbach sprawdź isAlive().', solution: imp(AI) + `static void broken(AtomicInteger ignored) {
    while (true) {
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            ignored.incrementAndGet(); // i wraca do pętli
        }
    }
}

static void fixed() {
    try {
        while (true) Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // za pętlą, więc nie ma dokąd wrócić
    }
}

static boolean stopsAfterThree(Runnable work) throws InterruptedException {
    Thread thread = new Thread(work);
    thread.setDaemon(true);
    thread.start();
    for (int i = 0; i < 3; i++) {
        Thread.sleep(50);
        thread.interrupt();
    }
    thread.join(200);
    return !thread.isAlive();
}

` + main(`AtomicInteger ignored = new AtomicInteger();
System.out.println("zepsuty skończył: " + stopsAfterThree(() -> broken(ignored))
        + ", zignorował " + ignored.get()); // false, 3
System.out.println("poprawiony skończył: " + stopsAfterThree(() -> fixed())); // true`, IE) },
    16: { prompt: 'Gdy wątek nie skończy w limicie, wypisz jego nazwę, stan i metodę z Twojego kodu, w której stoi. Po co te dane?', hint: 'getStackTrace(). Pomiń elementy z klas java. i jdk.', solution: STUBBORN + `static void stopOrReport(Thread thread, long millis) throws InterruptedException {
    thread.interrupt();
    thread.join(millis);
    if (!thread.isAlive()) {
        System.out.println(thread.getName() + " skończył");
        return;
    }
    String place = "?";
    for (StackTraceElement element : thread.getStackTrace()) {
        String type = element.getClassName();
        if (!type.startsWith("java.") && !type.startsWith("jdk.")) {
            place = element.getMethodName();
            break;
        }
    }
    System.out.println(thread.getName() + " nie posłuchał: " + thread.getState() + " w " + place + "()");
}

` + main(`Thread thread = new Thread(() -> stubborn(), "eksport");
thread.setDaemon(true);
thread.start();
Thread.sleep(50);
stopOrReport(thread, 220); // eksport nie posłuchał: TIMED_WAITING w stubborn()
// Od razu wiadomo, w której metodzie szukać pustego catch.`, IE) },
    17: { prompt: 'Zrób dwa stopnie zamykania: finish() pozwala dokończyć bieżącą paczkę, a cancel() przerywa ją w środku. Paczka trwa 200 ms. Pokaż oba.', hint: 'finish() to flaga sprawdzana między paczkami, cancel() to interrupt().', solution: MS + `static class Packer {
    private volatile boolean accepting = true;
    private int packed;
    private boolean cut;
    private final Thread thread = new Thread(() -> run());

    private void run() {
        try {
            while (accepting) {
                Thread.sleep(200); // pakowanie jednej paczki
                packed++;
            }
        } catch (InterruptedException e) {
            cut = true; // tu odłóż niedokończoną paczkę
        }
    }

    void finish() {
        accepting = false;
    }

    void cancel() {
        thread.interrupt();
    }
}

` + main(`for (boolean cancel : new boolean[]{false, true}) {
    Packer packer = new Packer();
    packer.thread.start();
    Thread.sleep(50);
    long begin = System.nanoTime();
    packer.finish();
    if (cancel) packer.cancel();
    packer.thread.join();
    System.out.println("paczek " + packer.packed + ", przerwana " + packer.cut + ", " + millisSince(begin) + " ms");
}
// paczek 1, przerwana false, około 150 ms
// paczek 0, przerwana true, blisko 0 ms`, IE) },
    18: { prompt: 'Uruchom 100 wątków śpiących po losowe 200–2000 ms. Poproś wszystkie o koniec i policz, ile skończyło w 500 ms.', hint: 'Wspólna chwila końca dla wszystkich join().', solution: imp(LI, AL, C + 'ThreadLocalRandom') + main(`List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 100; i++) {
    long nap = ThreadLocalRandom.current().nextLong(200, 2001);
    Thread thread = new Thread(() -> {
        try {
            while (true) Thread.sleep(nap);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
    thread.start();
    threads.add(thread);
}
Thread.sleep(50);
for (Thread thread : threads) thread.interrupt();
long end = System.nanoTime() + 500_000_000;
for (Thread thread : threads) thread.join(Math.max(1, (end - System.nanoTime()) / 1_000_000));
long stopped = threads.stream().filter(thread -> !thread.isAlive()).count();
System.out.println("skończyło " + stopped + " ze 100"); // 100, długość snu nie ma znaczenia`, IE) },
    19: { prompt: 'Wątek liczy porcjami po 1 ms. Sprawdzaj prośbę co 1 porcję i co 300 porcji. Zmierz najdłuższy czas reakcji z 3 prób.', hint: 'Porcja: pętla do chwili nanoTime() + 1 ms. Tu nic nie śpi, więc interrupt() tylko ustawia znacznik.', solution: MS + `static void portion() {
    long end = System.nanoTime() + 1_000_000;
    while (System.nanoTime() < end) Thread.onSpinWait();
}

static void compute(int portionsPerCheck) {
    while (!Thread.currentThread().isInterrupted()) {
        for (int i = 0; i < portionsPerCheck; i++) portion();
    }
}

static long slowestReaction(int portionsPerCheck) throws InterruptedException {
    long slowest = 0;
    for (int i = 0; i < 3; i++) {
        Thread thread = new Thread(() -> compute(portionsPerCheck));
        thread.start();
        Thread.sleep(40);
        long begin = System.nanoTime();
        thread.interrupt();
        thread.join();
        slowest = Math.max(slowest, millisSince(begin));
    }
    return slowest;
}

` + main(`System.out.println("co 1 ms: " + slowestReaction(1) + " ms"); // kilka ms
System.out.println("co 300 ms: " + slowestReaction(300) + " ms"); // około 260
// Obliczeń interrupt() nie zatrzyma. Reakcja zależy od tego, jak często sprawdzasz.`, IE) },
    20: { prompt: 'Zakończ pętlę raz przez Thread.interrupted(), a raz przez isInterrupted(). Sprawdź po pętli, czy ślad przerwania został i czy kolejny sleep() go zauważy.', hint: 'interrupted() odczytuje i kasuje znacznik.', solution: `static void after(String name) {
    boolean flag = Thread.currentThread().isInterrupted();
    String next;
    try {
        Thread.sleep(10);
        next = "sleep() nic nie zauważył";
    } catch (InterruptedException e) {
        next = "sleep() od razu przerwany";
    }
    System.out.println(name + ": znacznik " + flag + ", " + next);
}

` + main(`Thread clearing = new Thread(() -> {
    while (!Thread.interrupted()) Thread.onSpinWait();
    after("interrupted()"); // znacznik false, sleep() nic nie zauważył
});
Thread keeping = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) Thread.onSpinWait();
    after("isInterrupted()"); // znacznik true, sleep() od razu przerwany
});
for (Thread thread : new Thread[]{clearing, keeping}) {
    thread.start();
    thread.interrupt();
    thread.join();
}
// Dalszy kod zwykle powinien wiedzieć o prośbie, więc wybieraj isInterrupted().`, IE) },
    21: { prompt: 'Dwóch odbiorców bierze zadania z kolejki. Zakończ ich dopiero po obsłużeniu wszystkich 20 zadań, używając znacznika końca. Ile znaczników potrzeba?', hint: 'Każdy odbiorca zjada jeden znacznik, więc tyle, ilu odbiorców.', solution: imp(BQ, LBQ, AI) + `static final String END = new String("koniec"); // osobny obiekt, porównywany przez ==

static void consume(BlockingQueue<String> queue, AtomicInteger handled) {
    try {
        while (true) {
            String task = queue.take();
            if (task == END) return;
            Thread.sleep(5);
            handled.incrementAndGet();
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`BlockingQueue<String> queue = new LinkedBlockingQueue<>();
AtomicInteger handled = new AtomicInteger();
Thread[] consumers = new Thread[2];
for (int i = 0; i < 2; i++) {
    consumers[i] = new Thread(() -> consume(queue, handled));
    consumers[i].start();
}
for (int i = 1; i <= 20; i++) queue.put("zadanie " + i);
for (int i = 0; i < 2; i++) queue.put(END); // po jednym dla każdego, na końcu kolejki
for (Thread consumer : consumers) consumer.join();
System.out.println("obsłużone " + handled.get() + ", w kolejce " + queue.size()); // 20, 0`, IE) },
    22: { prompt: 'Dziesięć wątków naraz woła close(). Zasób ma zamknąć się dokładnie raz. Sprawdź, czemu volatile boolean by nie wystarczyło.', hint: 'AtomicBoolean.compareAndSet(false, true) wygrywa tylko jeden wątek.', solution: imp(AB, AI, CDL) + `static class Connection implements AutoCloseable {
    private final AtomicBoolean closed = new AtomicBoolean();
    final AtomicInteger cleanups = new AtomicInteger();

    @Override
    public void close() {
        if (!closed.compareAndSet(false, true)) return; // ktoś już zamyka
        cleanups.incrementAndGet();
    }
}

` + main(`Connection connection = new Connection();
CountDownLatch start = new CountDownLatch(1);
Thread[] threads = new Thread[10];
for (int i = 0; i < 10; i++) {
    threads[i] = new Thread(() -> {
        try {
            start.await(); // wszyscy ruszają razem
        } catch (InterruptedException e) {
            return;
        }
        connection.close();
    });
    threads[i].start();
}
start.countDown();
for (Thread thread : threads) thread.join();
System.out.println("sprzątań " + connection.cleanups.get()); // 1
// Z volatile dwa wątki mogłyby odczytać false, zanim któryś wpisze true.`, IE) },
    23: { prompt: 'Zrób zarządcę usług: uruchamia bazę, kolejkę i serwer www w tej kolejności, a zamyka w odwrotnej. Czemu w odwrotnej?', hint: 'Lista uruchomionych i reversed(). Serwer korzysta z bazy, więc musi skończyć przed nią.', solution: imp(LI, AL) + `static class Service {
    final String name;
    private final Thread thread;

    Service(String name) {
        this.name = name;
        thread = new Thread(() -> {
            try {
                while (true) Thread.sleep(1000);
            } catch (InterruptedException e) {
                System.out.println("zamykam: " + name);
            }
        }, name);
    }

    void start() {
        thread.start();
        System.out.println("działa: " + name);
    }

    boolean stop(long millis) throws InterruptedException {
        thread.interrupt();
        thread.join(millis);
        return !thread.isAlive();
    }
}

` + main(`List<Service> started = new ArrayList<>();
for (String name : new String[]{"baza", "kolejka", "www"}) {
    Service service = new Service(name);
    service.start();
    started.add(service);
}
for (Service service : started.reversed()) { // www, kolejka, baza
    if (!service.stop(1000)) System.out.println("nie skończyła: " + service.name);
}
// Gdyby baza zamknęła się pierwsza, ostatnie żądania www kończyłyby się błędem.`, IE) },
    24: { prompt: 'Dodaj zamykanie przy końcu programu: hak prosi wszystkie wątki i czeka łącznie najwyżej 300 ms. Jeden wątek ignoruje prośbę. Wypisz, kto nie zdążył.', hint: 'Runtime.getRuntime().addShutdownHook(new Thread(…)). Wspólna chwila końca.', solution: imp(LI, AL) + STUBBORN + `static void polite() {
    try {
        Thread.sleep(60_000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static void stopAll(List<Thread> threads) {
    for (Thread thread : threads) thread.interrupt();
    long end = System.nanoTime() + 300_000_000;
    List<String> late = new ArrayList<>();
    try {
        for (Thread thread : threads) {
            thread.join(Math.max(1, (end - System.nanoTime()) / 1_000_000));
            if (thread.isAlive()) late.add(thread.getName());
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    System.out.println("nie zdążyły: " + late); // [eksport]
}

` + main(`List<Thread> threads = List.of(new Thread(() -> polite(), "zegar"),
        new Thread(() -> stubborn(), "eksport"), new Thread(() -> polite(), "mail"));
for (Thread thread : threads) thread.start();
Runtime.getRuntime().addShutdownHook(new Thread(() -> stopAll(threads)));
Thread.sleep(50);
System.out.println("koniec main");
System.exit(0); // tak samo hak ruszy po Ctrl+C`, IE) },
    25: { prompt: 'Wątek przenosi po 1 zł między kontami. Zła wersja śpi między odjęciem a dodaniem, dobra między całymi przelewami. Przerwij obie i sprawdź sumę.', hint: 'Suma ma wynosić 1000. Dobra wersja przyjmuje prośbę tylko wtedy, gdy oba konta się zgadzają.', solution: `static class Accounts {
    int first = 1000, second;

    void bad() {
        try {
            while (true) {
                first--;
                Thread.sleep(20); // przerwanie tutaj zostawia połowę przelewu
                second++;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    void good() {
        try {
            while (true) {
                first--;
                second++;
                Thread.sleep(20); // tu dane są zgodne
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    int sum() {
        return first + second;
    }
}

static void runAndStop(Runnable work) throws InterruptedException {
    Thread thread = new Thread(work);
    thread.start();
    Thread.sleep(110);
    thread.interrupt();
    thread.join(); // po join() wolno czytać konta
}

` + main(`Accounts bad = new Accounts();
runAndStop(() -> bad.bad());
System.out.println("zła wersja: " + bad.sum()); // 999, złotówka zniknęła
Accounts good = new Accounts();
runAndStop(() -> good.good());
System.out.println("dobra wersja: " + good.sum() + ", przelano coś: " + (good.second > 0)); // 1000, true`, IE) },
    26: { prompt: 'Przetwarzaj 100 elementów. Przerwij w trakcie, zapamiętaj miejsce i dokończ drugim uruchomieniem. Sprawdź, że każdy element zrobiono dokładnie raz.', hint: 'Zwiększaj next dopiero po skończeniu elementu. Prośbę sprawdzaj na początku kroku.', solution: `static class Import {
    private final int[] times = new int[100]; // ile razy zrobiono element
    private int next; // pierwszy niezrobiony

    void run() {
        while (next < times.length && !Thread.currentThread().isInterrupted()) {
            process(next);
            next++;
        }
    }

    private void process(int index) {
        long end = System.nanoTime() + 2_000_000; // 2 ms obliczeń
        while (System.nanoTime() < end) Thread.onSpinWait();
        times[index]++;
    }
}

` + main(`Import job = new Import();
Thread first = new Thread(() -> job.run());
first.start();
Thread.sleep(60);
first.interrupt();
first.join();
int stoppedAt = job.next;
System.out.println("przerwane w środku: " + (stoppedAt > 0 && stoppedAt < 100)); // true, zwykle około 30

Thread second = new Thread(() -> job.run());
second.start();
second.join();
boolean onceEach = true;
for (int count : job.times) if (count != 1) onceEach = false;
System.out.println("zrobione " + job.next + ", każdy raz: " + onceEach); // 100, true
// W prawdziwym programie next zapisz w pliku lub bazie.`, IE) },
    27: { prompt: 'Zrób mały serwer: zamówienia przychodzą co 5 ms, obsługują je 4 wątki. Przy zamykaniu nie przyjmuj nowych, ale dokończ kolejkę. Sprawdź, że nic nie zginęło.', hint: 'Kolejność: zamknij przyjmowanie, potem poczekaj, aż pula opróżni kolejkę przez shutdown().', solution: imp(EX, ES, SES, TU, AI, C + 'RejectedExecutionException') + `static class Server {
    private final ExecutorService workers = Executors.newFixedThreadPool(4);
    final AtomicInteger accepted = new AtomicInteger(), handled = new AtomicInteger(), rejected = new AtomicInteger();

    void order() {
        try {
            workers.execute(() -> {
                try {
                    Thread.sleep(30);
                    handled.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            });
            accepted.incrementAndGet();
        } catch (RejectedExecutionException e) {
            rejected.incrementAndGet(); // klient dostaje: spróbuj za chwilę
        }
    }

    boolean close() throws InterruptedException {
        workers.shutdown(); // kolejka zostanie dokończona
        if (workers.awaitTermination(3, TimeUnit.SECONDS)) return true;
        workers.shutdownNow();
        return false;
    }
}

` + main(`Server server = new Server();
ScheduledExecutorService clients = Executors.newSingleThreadScheduledExecutor();
clients.scheduleAtFixedRate(() -> server.order(), 0, 5, TimeUnit.MILLISECONDS);
Thread.sleep(200);
System.out.println("zamknięty w limicie: " + server.close()); // true
Thread.sleep(50); // klienci jeszcze próbują
clients.shutdown();
clients.awaitTermination(1, TimeUnit.SECONDS);
System.out.println("nic nie zginęło: " + (server.accepted.get() == server.handled.get())); // true
System.out.println("odrzucone po zamknięciu: " + (server.rejected.get() > 0)); // true`, IE) },
    28: { prompt: 'Zwykły wątek czeka w ServerSocket.accept(). Pokaż, że interrupt() go nie budzi, a zamknięcie gniazda tak.', hint: 'close() z innego wątku kończy accept() wyjątkiem SocketException.', solution: imp('net.ServerSocket', 'net.InetAddress', 'net.SocketException', 'io.IOException') + main(`ServerSocket socket = new ServerSocket(0, 1, InetAddress.getLoopbackAddress()); // wolny port, tylko ten komputer
Thread thread = new Thread(() -> {
    try {
        socket.accept();
    } catch (SocketException e) {
        System.out.println("gniazdo zamknięte, kończę");
    } catch (IOException e) {
        System.out.println("inny błąd: " + e.getMessage());
    }
});
thread.start();
Thread.sleep(100);
thread.interrupt();
thread.join(200);
System.out.println("po interrupt() żyje: " + thread.isAlive()); // true
socket.close(); // gniazdo zamknięte, kończę
thread.join(1000);
System.out.println("po close() żyje: " + thread.isAlive()); // false
// Wątek wirtualny zareagowałby także na interrupt().`) },
    29: { prompt: 'Uruchom 30 wątków trzech rodzajów: kręcące się, śpiące i czekające na kolejkę. Zatrzymaj wszystkie jedną metodą i policz skończone.', hint: 'Każdy rodzaj ma tylko reagować na interrupt().', solution: imp(LI, AL, LBQ) + `static void spin() {
    while (!Thread.currentThread().isInterrupted()) Thread.onSpinWait();
}

static void sleep() {
    try {
        while (true) Thread.sleep(5000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static void waitForTask() {
    try {
        new LinkedBlockingQueue<String>().take(); // nic nigdy nie przyjdzie
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`List<Runnable> kinds = List.of(() -> spin(), () -> sleep(), () -> waitForTask());
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 30; i++) {
    Thread thread = new Thread(kinds.get(i % 3));
    thread.start();
    threads.add(thread);
}
Thread.sleep(50);
for (Thread thread : threads) thread.interrupt();
long end = System.nanoTime() + 2_000_000_000L;
for (Thread thread : threads) thread.join(Math.max(1, (end - System.nanoTime()) / 1_000_000));
System.out.println("skończyło " + threads.stream().filter(thread -> !thread.isAlive()).count() + " z 30"); // 30`, IE) },
    30: { prompt: 'Obsłuż 1000 klientów w wątkach wirtualnych: połowa potrzebuje 2 kroków po 50 ms, połowa 40. Po 400 ms przerwij pozostałych. Każdy klient ma być policzony jako skończony albo przerwany.', hint: 'shutdown(), awaitTermination(), shutdownNow(), jeszcze raz awaitTermination().', solution: imp(EX, ES, TU, AI) + `static final AtomicInteger FINISHED = new AtomicInteger(), INTERRUPTED = new AtomicInteger();

static void serve(int steps) {
    try {
        for (int i = 0; i < steps; i++) Thread.sleep(50); // baza, sieć…
        FINISHED.incrementAndGet();
    } catch (InterruptedException e) {
        INTERRUPTED.incrementAndGet(); // tu: odpowiedz klientowi „spróbuj ponownie”
        Thread.currentThread().interrupt();
    }
}

` + main(`ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();
for (int i = 0; i < 1000; i++) {
    int steps = i % 2 == 0 ? 2 : 40;
    pool.execute(() -> serve(steps));
}
pool.shutdown();
if (!pool.awaitTermination(400, TimeUnit.MILLISECONDS)) {
    pool.shutdownNow();
    System.out.println("po przerwaniu zamknięta: " + pool.awaitTermination(1, TimeUnit.SECONDS)); // true
}
System.out.println("skończeni " + FINISHED.get() + ", przerwani " + INTERRUPTED.get()); // 500, 500
// Uwaga: samo close() czekałoby na długich klientów bez limitu.`, IE) },
  },
  quiz: {
    1: Q('C', 'Czemu nie można po prostu uciąć wątku?', ['Bo wątek jest częścią systemu i nie należy do programu', 'Bo Java nie wie, który to wątek', 'Bo może być w połowie zapisu danych', 'Bo ucięcie zajęłoby zbyt dużo czasu procesora'], 'Zostałyby niepełne dane i niezamknięte pliki. Tylko sam wątek wie, kiedy może skończyć.'),
    2: Q('A', 'Kto decyduje, w której chwili wątek się skończy?', ['Sam wątek', 'System operacyjny po upływie minuty', 'Wątek, który wywołał interrupt()', 'Metoda join() w głównym wątku'], 'Inni mogą tylko poprosić. Jeśli kod nie sprawdza prośby, będzie działać dalej.'),
    3: Q('A', 'Kiedy sama flaga volatile wystarczy, by szybko zatrzymać wątek?', ['Gdy pętla często sprawdza warunek', 'Gdy wątek śpi po minucie między sprawdzeniami', 'Gdy wątek czeka na pustej kolejce', 'Zawsze, bo volatile budzi wątek'], 'volatile sprawia, że zmianę widać. Nikogo jednak nie budzi.'),
    4: Q('A', 'Wątek śpi w sleep(60_000), a Ty ustawiasz running = false. Co się dzieje?', ['Zauważy to dopiero po przebudzeniu', 'Od razu kończy sen', 'Rzuca InterruptedException', 'Kończy się razem z najbliższym odśmiecaniem'], 'Warunek pętli nie jest sprawdzany podczas snu. Potrzebny jest interrupt().'),
    5: Q('A', 'Które zamykanie jednego wątku jest kompletne?', ['interrupt(), join(limit), sprawdzenie isAlive()', 'Ustawienie thread = null i wywołanie System.gc()', 'join() bez limitu, a potem interrupt()', 'setDaemon(true) na działającym wątku'], 'Prosisz, czekasz najwyżej tyle, ile możesz, i sprawdzasz, czy się udało.'),
    6: Q('B', 'Co było złego w Thread.stop()?', ['Działało dopiero po minucie', 'Przerywało wątek w dowolnej linii', 'Zatrzymywało cały program razem z main', 'Wymagało uprawnień administratora systemu'], 'Blokady były zwalniane, a dane zostawały w połowie zmiany. Inni widzieli wtedy bzdury.'),
    7: Q('B', 'Czemu Thread.suspend() groziło zakleszczeniem?', ['Bo usypiało wszystkie wątki programu naraz', 'Bo wstrzymany wątek nadal trzymał blokady', 'Bo tworzyło nową blokadę dla każdego wątku', 'Bo wymagało dwóch rdzeni'], 'Jeśli ktoś potrzebował tej blokady, by wywołać resume(), obaj czekali bez końca.'),
    8: Q('C', 'Co było ryzykiem przy resume()?', ['Uruchamiało wątek od początku, od pierwszej linii', 'Zmieniało nazwę wątku', 'Mogło zadziałać przed suspend() i przepaść', 'Zwalniało blokady innych wątków w programie'], 'Potem przychodziło suspend() i nikt już wątku nie budził. Dziś używa się wait() lub Lock.'),
    9: Q('C', 'Łapiesz InterruptedException w wątku w tle. Co zrobić?', ['Zostawić pusty catch, bo wyjątek nic nie znaczy', 'Wypisać stos i wrócić na początek pętli', 'Przywrócić znacznik i wyjść z pętli', 'Zwiększyć czas snu, żeby się nie powtórzyło'], 'Wyjątek kasuje znacznik. Bez przywrócenia kod wyżej nie dowie się o prośbie.'),
    10: Q('B', 'Co robi shutdownNow() na puli?', ['Zabija wątki bez możliwości reakcji', 'Wysyła interrupt() i zwraca nierozpoczęte zadania', 'Czeka, aż wszystkie zadania same się skończą', 'Kończy cały program razem z innymi pulami'], 'To nadal tylko prośba. Zadanie z pustym catch będzie działać dalej.'),
    11: Q('A', 'Co wypisze:', ['false', 'true', 'wyjątek', 'nic, program będzie działał bez końca'], 'Po ustawieniu flagi pętla się kończy, a join() na to czeka.', M('static volatile boolean running = true;', 'Thread thread = new Thread(() -> {\n    while (running) Thread.onSpinWait();\n});\nthread.start();\nrunning = false;\nthread.join();\nSystem.out.println(thread.isAlive());')),
    12: Q('B', 'Usuwasz volatile z flagi running. Co może się stać?', ['Kod się nie skompiluje', 'Wątek może nigdy nie zobaczyć zmiany', 'Flaga sama wróci do wartości true', 'Program zawsze zgłosi wyjątek przy odczycie'], 'Java może odczytać pole raz i trzymać starą wartość. Taki błąd często widać dopiero na serwerze.'),
    13: Q('D', 'Wątek czeka w queue.take() na pustej kolejce. Jak go zakończyć?', ['Ustawić flagę volatile', 'Opróżnić kolejkę jeszcze raz', 'Zmniejszyć rozmiar kolejki do zera', 'Wywołać interrupt() na wątku'], 'take() rzuci InterruptedException. Drugi sposób to włożyć umówiony znacznik końca.'),
    14: Q('B', 'Co wypisze:', ['nic', 'przerwany', 'wyspany', 'przerwany, a potem wyspany'], 'interrupt() budzi ze snu przez wyjątek, więc linia po sleep() się nie wykona.', M('', 'Thread thread = new Thread(() -> {\n    try {\n        Thread.sleep(10_000);\n        System.out.println("wyspany");\n    } catch (InterruptedException e) {\n        System.out.println("przerwany");\n    }\n});\nthread.start();\nthread.interrupt();\nthread.join();')),
    15: Q('B', 'Co zrobi Thread.stop() w Javie 21?', ['Zatrzyma wątek natychmiast', 'Rzuci UnsupportedOperationException', 'Poprosi wątek o koniec, tak jak interrupt()', 'Zatrzyma wątek po dokończeniu bieżącej metody'], 'Od Javy 20 metoda tylko rzuca wyjątek u wywołującego. Wątek działa dalej.'),
    16: Q('C', '10 wątków, każdy po prośbie sprząta sekundę. Zamykasz: interrupt, join, następny. Ile to trwa?', ['Około 1 s', 'Około 100 ms', 'Około 10 s', 'Zawsze dokładnie tyle, ile najwolniejszy wątek'], 'Drugi dostaje prośbę dopiero po końcu pierwszego. Najpierw poproś wszystkich.'),
    17: Q('D', 'Ta sama dziesiątka, ale najpierw interrupt() dla wszystkich, potem join(). Ile teraz?', ['Około 10 s', 'Około 5 s', 'Około 100 ms', 'Około 1 s'], 'Wszyscy sprzątają w tym samym czasie, a Ty czekasz na najwolniejszego.'),
    18: Q('C', 'Co złego robi catch (InterruptedException e) { } w pętli?', ['Zatrzymuje cały program zamiast jednego wątku', 'Podwaja liczbę przerwań', 'Gubi prośbę i pętla kręci się dalej', 'Sprawia, że sleep() trwa dwa razy dłużej'], 'Wyjątek skasował znacznik, a kod nic z tym nie zrobił. Taki wątek trudno zamknąć.'),
    19: Q('B', 'Gdzie zamknąć plik, by stało się to także po przerwaniu?', ['W pierwszej linii metody run()', 'W finally albo przez try-with-resources', 'W metodzie, która woła interrupt()', 'W osobnym wątku, który sprawdza plik co sekundę'], 'finally działa po zwykłym końcu, wyjątku i przerwaniu.'),
    20: Q('D', 'Co znaczy zamykanie dwustopniowe?', ['Dwa razy wywołać interrupt() dla pewności', 'Zamknąć najpierw parzyste, potem nieparzyste wątki', 'Uruchomić program ponownie i dopiero go zamknąć', 'Pozwolić dokończyć, a po limicie przerwać'], 'W puli: shutdown(), czekanie, potem shutdownNow().'),
    21: Q('B', 'Zadanie w puli liczy bez końca i nie sprawdza przerwania. Co da shutdownNow()?', ['Zatrzyma je po sekundzie', 'Nic, wątek będzie liczył dalej', 'Przeniesie je do innej puli', 'Zamknie zadanie, ale wątek puli zostawi'], 'interrupt() ustawi tylko znacznik. Dodaj w pętli sprawdzanie isInterrupted().'),
    22: Q('B', 'Pętla liczy i sprawdza prośbę raz na 5 sekund. Jaka będzie reakcja?', ['Natychmiastowa, bo interrupt() przerywa obliczenia', 'Do 5 sekund', 'Zawsze dokładnie 5 sekund', 'Nigdy nie nastąpi'], 'Czas reakcji to najdłuższy odcinek bez sprawdzenia. Zwykle wystarczy co kilkadziesiąt milisekund.'),
    23: Q('A', 'Co wypisze:', ['false true', 'true true', 'true false', 'false false'], 'Złapanie wyjątku skasowało znacznik, a interrupt() na sobie go przywróciło.', M('', 'Thread.currentThread().interrupt();\ntry {\n    Thread.sleep(10);\n} catch (InterruptedException e) {\n    System.out.print(Thread.currentThread().isInterrupted() + " ");\n    Thread.currentThread().interrupt();\n}\nSystem.out.println(Thread.currentThread().isInterrupted());')),
    24: Q('C', 'Czemu join() przy zamykaniu powinien mieć limit?', ['Bo bez limitu się nie skompiluje', 'Bo limit przyspiesza kończony wątek', 'Bo wątek może nigdy nie skończyć', 'Bo join() bez limitu przerywa wątek w środku pracy'], 'Jeden uparty wątek zatrzymałby całe zamykanie. Po limicie zapisz w logu, kto został.'),
    25: Q('B', 'Co robi thread.join(0)?', ['Wraca od razu, bez czekania', 'Czeka bez limitu', 'Rzuca wyjątek o złym argumencie', 'Czeka dokładnie jedną milisekundę'], 'Zero oznacza „bez limitu”. Gdy liczysz, ile czasu zostało, pilnuj, by było co najmniej 1.'),
    26: Q('A', 'Trzy wątki i razem 300 ms na zamknięcie. Jak liczyć limit?', ['Wspólna chwila końca, każdy join() dostaje resztę', 'join(300) dla każdego wątku', 'join(100) dla każdego, niezależnie od reszty', 'Jeden join(300) dla pierwszego, pozostałych pominąć'], 'Trzy razy po 300 ms mogłoby dać 900 ms, a system da Ci tylko tyle, ile obiecał.'),
    27: Q('C', 'Przelew: odejmij, dodaj. Gdzie sprawdzać prośbę o koniec?', ['Między odjęciem a dodaniem', 'W dowolnym miejscu, byle często', 'Między całymi przelewami', 'Tylko raz, przed pierwszym przelewem dnia'], 'W tym miejscu konta się zgadzają. W środku zniknęłyby pieniądze.'),
    28: Q('C', 'Co wypisze:', ['1000', '0', '999', '1001'], 'Przerwanie w połowie kroku: odjęto, ale nie dodano.', M('', 'int first = 1000, second = 0;\nThread.currentThread().interrupt();\ntry {\n    first--;\n    Thread.sleep(10);\n    second++;\n} catch (InterruptedException e) {\n    // koniec w złym miejscu\n}\nSystem.out.println(first + second);')),
    29: Q('A', 'Ma zostać obsłużona cała kolejka, a potem wątek ma się skończyć. Co wybrać?', ['Znacznik końca na końcu kolejki', 'interrupt() od razu po ostatnim zadaniu', 'Wyczyszczenie kolejki', 'Demona, bo demon zawsze kończy swoją kolejkę'], 'Znacznik dotrze do odbiorcy dopiero po wcześniejszych zadaniach. interrupt() mógłby je pominąć.'),
    30: Q('B', 'Trzech odbiorców jednej kolejki. Ile znaczników końca włożyć?', ['Jeden, bo jest wspólny', 'Trzy', 'Dwa, bo ostatni skończy się sam', 'Tyle, ile było zadań'], 'Każdy odbiorca zabiera jeden i kończy. Z jednym znacznikiem dwóch czekałoby dalej.'),
    31: Q('B', 'Co wypisze:', ['3', '6', '0', '1'], 'Odbiorca sumuje 1 + 2 + 3 i kończy na −1.', M('', 'BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(List.of(1, 2, 3, -1, 50));\nint sum = 0;\nwhile (true) {\n    int value = queue.take();\n    if (value == -1) break;\n    sum += value;\n}\nSystem.out.println(sum);')),
    32: Q('B', 'Zwykły wątek stoi w ServerSocket.accept(). Czym go zakończyć?', ['Flagą volatile', 'Zamknięciem gniazda', 'Wywołaniem interrupt()', 'Zmniejszeniem priorytetu i poczekaniem'], 'accept() rzuci wtedy SocketException. Na interrupt() zwykły wątek tu nie reaguje.'),
    33: Q('D', 'Po zamknięciu gniazda dostajesz SocketException. Jak odróżnić to od awarii?', ['Nie da się tego odróżnić', 'Po godzinie wystąpienia', 'Po nazwie wątku, bo zmienia się przy awarii', 'Sprawdzić, czy sami prosiliśmy o koniec'], 'Ustaw flagę zamykania przed close(). W catch sprawdź ją i nie strasz fałszywym błędem w logu.'),
    34: Q('B', 'Która metoda kasuje znacznik przerwania?', ['isInterrupted()', 'Thread.interrupted()', 'interrupt()', 'isAlive()'], 'Nazwy są podobne. Do warunku pętli bezpieczniejsze jest isInterrupted().'),
    35: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'Pierwsze wywołanie odczytało i skasowało znacznik.', M('', 'Thread.currentThread().interrupt();\nSystem.out.print(Thread.interrupted() + " ");\nSystem.out.println(Thread.interrupted());')),
    36: Q('B', 'Metoda close() może być wołana kilka razy z różnych wątków. Jak sprzątać raz?', ['Sprawdzić zwykłe pole boolean', 'AtomicBoolean.compareAndSet(false, true)', 'Dodać sleep() przed sprzątaniem', 'Zapisać w dokumentacji, żeby wołać ją tylko raz'], 'Tylko jeden wątek zmieni false na true. Reszta od razu wróci.'),
    37: Q('B', 'Czemu do tego celu nie wystarczy volatile boolean closed?', ['Bo volatile spowalnia zamykanie do sekundy', 'Bo dwa wątki mogą naraz odczytać false', 'Bo volatile działa tylko dla liczb', 'Bo volatile nie pokazuje zmian innym wątkom'], 'Odczyt i zapis to dwa kroki. compareAndSet() robi je jako jeden.'),
    38: Q('B', 'Serwer www korzysta z bazy. W jakiej kolejności zamykać?', ['Najpierw baza, potem serwer', 'Najpierw serwer, potem baza', 'Oba w losowej kolejności', 'Bazę zamknąć, a serwer zostawić systemowi'], 'Ostatnie żądania potrzebują jeszcze bazy. Zwykle zamyka się odwrotnie niż uruchamiało.'),
    39: Q('A', 'Co wypisze:', ['cba', 'abc', 'acb', 'bca'], 'reversed() daje odwrotną kolejność, tak jak przy zamykaniu usług.', M('', 'List<String> started = new ArrayList<>(List.of("a", "b", "c"));\nfor (String name : started.reversed()) System.out.print(name);\nSystem.out.println();')),
    40: Q('A', 'Kubernetes wysyła SIGTERM. Ile masz domyślnie czasu, zanim zabije program?', ['30 sekund', '5 minut', 'Tyle, ile program potrzebuje', '1 sekundę'], 'Potem idzie SIGKILL, którego nie da się obsłużyć. Zamykanie musi zmieścić się w tym czasie.'),
    41: Q('C', 'Limit systemu to 30 s. Jaki limit dać na dokończenie żądań?', ['Równo 30 s, żeby wykorzystać wszystko', '60 s, system na pewno poczeka', 'Około 20 s, by został czas na resztę', 'Bez limitu, bo żądania są najważniejsze'], 'Po żądaniach trzeba jeszcze zamknąć bazę i zapisać logi.'),
    42: Q('C', 'Co uruchomi się po SIGTERM lub Ctrl+C w Javie?', ['Metoda main od początku', 'Bloki finally wszystkich działających wątków', 'Haki z addShutdownHook()', 'Nic, program znika natychmiast'], 'Zwykłe wątki nie są zawiadamiane. To hak musi je poprosić i poczekać.'),
    43: Q('A', 'Kiedy hak zamykania się nie uruchomi?', ['Po kill -9 lub zaniku prądu', 'Po zwykłym końcu main', 'Po System.exit(0)', 'Po Ctrl+C w konsoli'], 'Program nie dostaje wtedy żadnej szansy. Ważne dane zapisuj na bieżąco.'),
    44: Q('A', 'Zamykanie wisi. W zrzucie eksport stoi w sleep() w pętli. Co sprawdzasz?', ['Czy jego catch nie jest pusty', 'Czy eksport ma dobrą nazwę', 'Czy procesor ma dość rdzeni', 'Czy main nie skończył się przed eksportem'], 'Dostał prośbę i ją zgubił. Przenieś catch za pętlę.'),
    45: Q('A', 'Co wypisze:', ['2', '1', '3', '0'], 'Pętla sprawdza flagę na początku, więc bieżący krok zawsze się dokończy.', M('', 'boolean running = true;\nint done = 0;\nwhile (running) {\n    if (done == 1) running = false; // prośba w trakcie drugiego kroku\n    done++;\n}\nSystem.out.println(done);')),
    46: Q('D', 'Import 100 000 wierszy przerwano po 40 000. Jak go wznowić?', ['Zacząć od nowa i liczyć na szczęście', 'Usunąć połowę wierszy', 'Nie da się, import musi przejść jednym ciągiem', 'Zapisywać numer ostatniego zrobionego wiersza'], 'Numer zapisuj razem z wierszem, najlepiej w jednej transakcji. Inaczej wiersz może wejść dwa razy.'),
    47: Q('B', 'Kiedy zwiększyć licznik zrobionych: przed czy po przetworzeniu?', ['Przed, bo tak jest szybciej', 'Po, bo inaczej przerwany element zginie', 'Bez różnicy, bo wątek jest jeden', 'Przed i po, a na końcu podzielić przez dwa'], 'Przerwany element po wznowieniu będzie zrobiony jeszcze raz. To lepsze niż pominięcie.'),
    48: Q('A', 'Jak napisać przycisk „Anuluj” dla eksportu w puli?', ['Zachować Future i wywołać cancel(true)', 'Wywołać shutdownNow() na puli całej aplikacji', 'Ustawić future = null', 'Zamknąć okno, a eksport skończy się razem z nim'], 'cancel(true) przerywa tylko to zadanie. Zamknięcie puli zabrałoby pracę wszystkim.'),
    49: Q('C', 'Czym różni się cancel(false) od cancel(true)?', ['Niczym, argument jest pomijany', 'Pierwsze zamyka całą pulę', 'Pierwsze nie przerywa zadania, które już działa', 'Drugie czeka, aż zadanie samo się skończy'], 'cancel(false) usuwa tylko zadanie, które jeszcze nie ruszyło.'),
    50: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'CancellationException'], 'Anulowane Future zgłasza to przez isCancelled().', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<?> future = pool.submit(() -> {\n        Thread.sleep(10_000);\n        return 1;\n    });\n    future.cancel(true);\n    System.out.println(future.isCancelled());\n}')),
    51: Q('A', 'Czy samo demon = true wystarczy, by bezpiecznie zamknąć wątek zapisujący plik?', ['Nie, demon może zostać ucięty w pół zapisu', 'Tak, demon zawsze dokańcza zapis', 'Tak, jeśli plik jest mały', 'Nie, bo demon nie może pisać do plików'], 'Demon nie trzyma programu, ale też nikt na niego nie czeka.'),
    52: Q('C', 'Zadanie w catch łapie Exception, a w środku woła sleep(). Co się stanie z przerwaniem?', ['Zawsze przejdzie dalej do wątku puli', 'Skompiluje się tylko z throws', 'Zostanie złapane razem z innymi błędami', 'Zamieni się w zwykły RuntimeException'], 'InterruptedException to też Exception. Złap je osobno, wcześniej, i zakończ pracę.'),
    53: Q('D', 'Metoda biblioteczna czeka i może być przerwana. Co powinna zrobić z wyjątkiem?', ['Zapisać w logu i zwrócić null', 'Złapać go i czekać od nowa', 'Zakończyć program', 'Przekazać dalej przez throws InterruptedException'], 'Biblioteka nie wie, czy to koniec całego programu. Decyzję zostaw wywołującemu.'),
    54: Q('D', 'Metoda run() nie może mieć throws. Co wtedy z InterruptedException?', ['Pominąć', 'Zamienić na System.exit(1)', 'Owinąć w Error i rzucić dalej do main', 'Złapać, przywrócić znacznik i zakończyć run()'], 'Runnable nie deklaruje wyjątków sprawdzanych. Callable już je dopuszcza.'),
    55: Q('C', 'Co wypisze:', ['pracasprzątam', 'praca', 'sprzątam', 'nic'], 'Wątek był przerwany przed sleep(), więc „praca” się nie pojawi, a finally tak.', M('', 'Thread.currentThread().interrupt();\ntry {\n    Thread.sleep(10);\n    System.out.print("praca");\n} catch (InterruptedException e) {\n    // koniec\n} finally {\n    System.out.println("sprzątam");\n}')),
    56: Q('C', 'interrupt() przyszedł, zanim wątek wszedł w sleep(). Co się stanie?', ['Prośba przepadnie', 'Wątek prześpi cały czas i dopiero skończy', 'sleep() od razu rzuci wyjątek', 'Program zgłosi błąd stanu wątku'], 'Znacznik czeka. Dzięki temu prośba nie ginie w złym momencie.'),
    57: Q('D', 'interrupt() na wątku, który już się skończył. Skutek?', ['Uruchomi go ponownie', 'Rzuci IllegalThreadStateException', 'Przerwie wątek, który go wywołał', 'Żaden'], 'Można go bezpiecznie wołać bez sprawdzania isAlive().'),
    58: Q('C', 'finally zapisuje raport do bazy, a znacznik przerwania jest ustawiony. Na co uważać?', ['finally zostanie pominięte', 'Zapis wykona się dwa razy', 'Operacje, które czekają, mogą od razu się przerwać', 'Baza odrzuci dane od przerwanego wątku'], 'Najpierw posprzątaj, a znacznik przywróć na samym końcu.'),
    59: Q('A', 'Sprzątanie w finally trwa 2 minuty. Co z tym zrobić?', ['Skrócić je i dać mu limit', 'Nic, finally nie wlicza się do czasu zamykania', 'Przenieść je na początek pracy', 'Wywołać interrupt() jeszcze kilka razy'], 'System zabije program wcześniej. Długą pracę zapisuj na bieżąco, małymi porcjami.'),
    60: Q('D', 'Co wypisze:', ['4', '0', '6', '2'], 'Jeden wątek wziął pierwsze zadanie, a pozostałe dwa nie ruszyły.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nCountDownLatch started = new CountDownLatch(1);\nfor (int i = 0; i < 3; i++) {\n    pool.execute(() -> {\n        started.countDown();\n        try {\n            Thread.sleep(10_000);\n        } catch (InterruptedException e) {\n            return;\n        }\n    });\n}\nstarted.await();\nSystem.out.println(pool.shutdownNow().size());')),
    61: Q('D', 'Co zrobić z listą zwróconą przez shutdownNow()?', ['Uruchomić w tej samej puli', 'Nic, te zadania już się wykonały', 'Przerwać każde z nich osobno', 'Zapisać, by wykonać po ponownym starcie'], 'To zadania, które nigdy nie ruszyły. Bez zapisu zginą.'),
    62: Q('B', 'Czy pool.close() z Javy 19+ ma limit czasu?', ['Tak, 30 sekund', 'Nie, czeka tak długo, jak trzeba', 'Tak, tyle co awaitTermination()', 'Nie, bo w ogóle nie czeka na zadania'], 'Wygodne dla krótkich zadań. Przy zamykaniu serwera użyj awaitTermination() z limitem.'),
    63: Q('D', 'Pętla: while (running) { task = queue.poll(200, MILLISECONDS); … }. Czym się wyróżnia?', ['Nigdy się nie skończy', 'Zajmuje cały procesor', 'Gubi zadania co 200 ms', 'Zauważy samą flagę najpóźniej po 200 ms'], 'Prosty sposób bez przerywania. Płacisz krótkim opóźnieniem i budzeniem kilka razy na sekundę.'),
    64: Q('D', 'Co wypisze:', ['BLOCKED', 'NEW', 'RUNNABLE', 'TERMINATED'], 'Wątek dostał prośbę, wyszedł z pętli i się skończył.', M('', 'Thread thread = new Thread(() -> {\n    while (!Thread.currentThread().isInterrupted()) Thread.onSpinWait();\n});\nthread.start();\nthread.interrupt();\nthread.join();\nSystem.out.println(thread.getState());')),
    65: Q('D', 'Wątek czeka na synchronized trzymane przez innego. Czy interrupt() go wyrwie?', ['Tak, rzuci InterruptedException', 'Tak, odbierze blokadę', 'Tak, po sekundzie', 'Nie, dalej czeka na blokadę'], 'Znacznik się ustawi, ale czekanie trwa. Lock.lockInterruptibly() pozwala przerwać.'),
    66: Q('D', 'Potrzebujesz blokady, na którą czekanie da się przerwać. Co wybierasz?', ['Zwykłe lock()', 'Dwa zagnieżdżone synchronized', 'volatile', 'lockInterruptibly()'], 'Rzuca InterruptedException podczas czekania. tryLock(czas) także reaguje na przerwanie.'),
    67: Q('C', 'Zadanie w wątku wirtualnym śpi. Jak je zatrzymać?', ['Trzeba zatrzymać nośnik', 'Nie da się, bo to demon', 'Tak samo: interrupt()', 'Specjalną metodą stopVirtual()'], 'Zasady są te same, a wątki wirtualne reagują na przerwanie nawet w sieci.'),
    68: Q('D', 'Program po zamknięciu okna nadal widać na liście procesów. Czemu?', ['System nie odświeżył listy', 'Pamięć nie została jeszcze zwolniona', 'Okno zostało zamknięte zbyt szybko', 'Działa jeszcze zwykły wątek, np. pula'], 'Znajdź go w zrzucie: nie ma słowa daemon. Potem dopisz jego zamykanie.'),
    69: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'nic'], 'Limit 50 ms minął, a wątek śpi dalej, więc żyje.', M('', 'Thread thread = new Thread(() -> {\n    try {\n        Thread.sleep(5000);\n    } catch (InterruptedException e) {\n        return;\n    }\n});\nthread.start();\nthread.join(50);\nSystem.out.println(thread.isAlive());\nthread.interrupt();')),
    70: Q('B', 'Uparty wątek nie skończył w limicie. Co teraz?', ['Czekać bez końca, bo inaczej się nie da', 'Zapisać nazwę i stos, a potem kończyć program', 'Wywołać na nim start() od nowa', 'Udawać, że się skończył, i nic nie zapisywać'], 'System.exit() i tak go zabierze. Zapisany stos pokaże, co poprawić.'),
    71: Q('D', 'Biblioteka w pętli ignoruje przerwanie, a nie możesz jej zmienić. Co robisz?', ['Wołasz interrupt() tysiąc razy', 'Zmieniasz jej wątek na main', 'Używasz Thread.stop()', 'Uruchamiasz ją w osobnym procesie'], 'Proces można zabić bez szkody dla reszty programu. To ostateczność, ale działa.'),
    72: Q('C', 'Ustawiasz flagę i wołasz interrupt(). W jakiej kolejności?', ['Najpierw interrupt(), potem flaga', 'Bez różnicy, bo to jedna operacja', 'Najpierw flaga, potem interrupt()', 'Flaga dopiero po join()'], 'Obudzony wątek od razu sprawdza flagę. Odwrotnie mógłby zobaczyć jeszcze true i zasnąć ponownie.'),
    73: Q('C', 'Czemu lepiej, by wątek zatrzymywał jego właściciel?', ['Bo tylko właściciel ma uprawnienia systemowe', 'Bo obce interrupt() jest pomijane', 'Bo zna umowę, co znaczy przerwanie', 'Bo tak wymaga kompilator'], 'Wątki puli należą do puli. Przerywaj je przez Future.cancel() lub shutdownNow().'),
    74: Q('A', 'Co wypisze:', ['1', '2', '0', '10'], 'compareAndSet() udaje się tylko pierwszemu wywołaniu.', M('', 'AtomicBoolean closed = new AtomicBoolean();\nint cleanups = 0;\nfor (int i = 0; i < 10; i++) {\n    if (closed.compareAndSet(false, true)) cleanups++;\n}\nSystem.out.println(cleanups);')),
    75: Q('C', 'Wątek zapisuje plik na dysk zwykłym write(). Co zrobi interrupt()?', ['Skasuje plik', 'Przerwie zapis w połowie bajtu', 'Ustawi znacznik, zapis pójdzie dalej', 'Zamknie plik i rzuci wyjątek'], 'Dziel zapis na porcje i sprawdzaj prośbę między nimi.'),
    76: Q('D', 'Jak zapisać plik tak, by przerwanie nie zostawiło połowy?', ['Pisać bardzo szybko', 'Pisać w dwóch wątkach naraz', 'Zablokować przycisk zamykania', 'Pisać do pliku tymczasowego, potem zmienić nazwę'], 'Stary plik zostaje nietknięty do chwili, gdy nowy jest gotowy.'),
    77: Q('D', 'Zadanie okresowe scheduleAtFixedRate() trzeba zatrzymać, resztę harmonogramu zostawić. Jak?', ['shutdownNow() na harmonogramie', 'Rzucić Error w innym zadaniu', 'Ustawić okres na zero', 'Zachować ScheduledFuture i wywołać cancel()'], 'cancel(false) pozwoli skończyć bieżące wykonanie i nie zacznie następnych.'),
    78: Q('B', 'Czy po stop() ten sam obiekt Thread można uruchomić ponownie?', ['Tak, przez start()', 'Nie, trzeba utworzyć nowy', 'Tak, po wywołaniu join()', 'Tak, jeśli wątek był demonem'], 'Drugi start() rzuca IllegalThreadStateException. Pracę do wznowienia trzymaj w osobnym obiekcie.'),
    79: Q('B', 'Co wypisze:', ['1 2 3 4 5', '1 2 3', '1 2', '3'], 'Po trzecim kroku znacznik jest ustawiony, więc warunek pętli nie przepuści czwartego.', M('', 'StringJoiner out = new StringJoiner(" ");\nfor (int i = 1; i <= 5 && !Thread.currentThread().isInterrupted(); i++) {\n    out.add(String.valueOf(i));\n    if (i == 3) Thread.currentThread().interrupt();\n}\nSystem.out.println(out);')),
    80: Q('C', 'Czemu używać isInterrupted() zamiast własnej flagi?', ['Bo jest nowsze o kilka wersji Javy', 'Bo własna flaga jest zabroniona w pulach', 'Bo ten sam sygnał także budzi z czekania', 'Bo wtedy nie trzeba niczego sprawdzać w pętli'], 'Jeden mechanizm zamiast dwóch, a do tego rozumieją go pule i Future.'),
    81: Q('D', 'Kiedy własna flaga jest mimo to lepsza?', ['Gdy wątek śpi godzinami', 'Gdy flaga jest potrzebna do kompilacji', 'Nigdy, flagi są przestarzałe', 'Gdy bieżący krok ma się dokończyć bez zakłóceń'], 'interrupt() mógłby przerwać czekanie w środku kroku. Flaga działa dopiero między krokami.'),
    82: Q('D', 'Test zamykania: co sprawdzić?', ['Tylko to, że stop() się skompilował', 'Że wątek ma ładną nazwę', 'Że zamykanie trwa co najmniej sekundę', 'Że wątek skończył w limicie i dane są pełne'], 'Zacznij zamykanie w różnych chwilach: podczas pracy, snu i pustej kolejki.'),
    83: Q('A', 'Co wypisze:', ['RejectedExecutionException', 'praca', 'null', 'praca, a potem wyjątek'], 'Po shutdown() pula nie przyjmuje nowych zadań.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.shutdown();\ntry {\n    pool.execute(() -> System.out.println("praca"));\n} catch (RejectedExecutionException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    84: Q('A', 'Serwer się zamyka, a przychodzi nowe żądanie. Co zrobić?', ['Od razu odmówić, by klient spróbował gdzie indziej', 'Przyjąć i mieć nadzieję, że się zdąży', 'Zatrzymać zamykanie do wieczora', 'Przyjąć i nie odpowiadać wcale'], 'Szybkie 503 jest lepsze niż zerwane połączenie w połowie odpowiedzi.'),
    85: Q('A', 'awaitTermination(10, SECONDS) zwróciło false. Co to znaczy?', ['Czas minął, a zadania jeszcze działają', 'Pula skończyła z błędem', 'Pula nie była uruchomiona', 'Zadania zostały przerwane i już się skończyły'], 'Metoda sama niczego nie przerywa. Następny krok to shutdownNow().'),
    86: Q('B', 'awaitTermination() bez wcześniejszego shutdown(). Co zobaczysz?', ['Zamknięcie puli po pierwszym zadaniu', 'Czekanie do końca limitu i false', 'Od razu true, gdy kolejka jest pusta', 'Wyjątek o złej kolejności wywołań'], 'Pula czeka na nowe zadania, więc nigdy się nie kończy. Najpierw shutdown().'),
    87: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'Zadanie jest krótkie, więc po shutdown() pula kończy przed limitem.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.execute(() -> { });\npool.shutdown();\nSystem.out.println(pool.awaitTermination(5, TimeUnit.SECONDS));')),
    88: Q('D', 'Główny wątek czeka w awaitTermination() i sam dostaje przerwanie. Co zrobić w catch?', ['Czekać od nowa bez limitu', 'Zignorować, bo main jest ważniejszy', 'Uruchomić pulę ponownie', 'shutdownNow() i przywrócić znacznik'], 'Ktoś chce, żebyś skończył szybciej. Przekaż to zadaniom i zostaw ślad.'),
    89: Q('C', 'W Spring Boot chcesz, by serwer dokończył rozpoczęte żądania. Co ustawić?', ['server.port=0', 'spring.main.lazy=true', 'server.shutdown=graceful', 'Większą liczbę wątków serwera'], 'Limit ustawia spring.lifecycle.timeout-per-shutdown-phase. W nowych wersjach (3.4+) to ustawienie domyślne.'),
    90: Q('D', 'Która praca najmniej lubi nagłe przerwanie?', ['Odświeżanie zegara', 'Rysowanie animacji', 'Sprawdzanie, czy jest nowa wiadomość', 'Pobranie płatności i zapis zamówienia'], 'Dwa kroki muszą zajść razem. Dokończ całość albo umiej ją cofnąć.'),
    91: Q('A', 'Dwa kroki: pobierz płatność, zapisz zamówienie. Program zabito między nimi. Co pomoże?', ['Zapisany wcześniej zamiar i sprawdzenie po starcie', 'Większy priorytet wątku płatności', 'Dłuższy sen między krokami', 'Pusty catch w obu krokach'], 'Po kill -9 żaden kod w Javie nie zadziała. Program po starcie musi umieć dokończyć rozpoczęte sprawy.'),
    92: Q('D', 'Jak często sprawdzać prośbę w obliczeniach?', ['Po każdym dodawaniu', 'Raz, przed rozpoczęciem', 'Raz na godzinę', 'Co porcję trwającą najwyżej ułamek sekundy'], 'Sprawdzenie jest tanie, ale nie darmowe. Porcja 10–100 ms daje szybką reakcję bez kosztu.'),
    93: Q('B', 'Co wypisze:', ['0', '2', '1', '3'], 'Pętla sprawdza prośbę co 2 elementy, więc po prośbie dokończy porcję.', M('', 'boolean stop = false;\nint done = 0;\nwhile (!stop) {\n    for (int i = 0; i < 2; i++) {\n        done++;\n        stop = true; // prośba po pierwszym elemencie\n    }\n}\nSystem.out.println(done);')),
    94: Q('C', 'W recenzji widzisz while (true) { … } w wątku w tle bez żadnego wyjścia. O co pytasz?', ['O nazwę klasy', 'O liczbę rdzeni na serwerze', 'Jak ten wątek się kończy', 'Czemu nie ma tam większej liczby wątków'], 'Każdy wątek powinien mieć odpowiedź: kto go kończy, jak i w jakim czasie.'),
    95: Q('A', 'Zadanie zleca podzadania innej puli i czeka na get(). Dostaje przerwanie. Co z podzadaniami?', ['Trzeba je anulować samemu', 'Skończą się automatycznie razem z rodzicem', 'Przejmie je wątek główny', 'Zostaną dopisane na koniec kolejki'], 'W catch wywołaj cancel(true) na każdym Future. Inaczej będą pracować dla nikogo.'),
    96: Q('D', 'Wątek trzyma Lock i dostaje przerwanie. Co zapewni, że blokada nie zostanie zajęta?', ['Samo interrupt()', 'Zamknięcie puli', 'volatile przy blokadzie', 'unlock() w finally'], 'Lock nie zwalnia się sam, nawet gdy wątek zniknie. synchronized zwalnia się przy wyjściu z bloku.'),
    97: Q('C', 'Co wypisze:', ['start', 'koniec', 'start koniec', 'koniec start'], 'await() od razu widzi sygnał, więc pętla nie robi drugiego kroku.', M('', 'CountDownLatch stop = new CountDownLatch(1);\ndo {\n    System.out.print("start ");\n    stop.countDown();\n} while (!stop.await(5, TimeUnit.SECONDS));\nSystem.out.println("koniec");')),
    98: Q('C', 'Zatrzask zamiast flagi i sleep(). Co zyskujesz?', ['Mniej zużytej pamięci', 'Możliwość wielokrotnego zatrzymywania i wznawiania', 'Przerwę, którą sygnał końca od razu skraca', 'Gwarancję, że krok nigdy nie rzuci wyjątku'], 'stop.await(300, MILLISECONDS) czeka i sprawdza sygnał w jednym wywołaniu.'),
    99: Q('D', 'Które zamykanie puli jest najlepsze dla serwera?', ['Samo shutdownNow()', 'Samo shutdown() i koniec main', 'Nic, wątki znikną same', 'shutdown(), czekanie z limitem, shutdownNow()'], 'Krótkie zadania się dokończą, a długie nie zatrzymają zamykania na zawsze.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Wątek zatrzymuje się metodą stop(), a dane naprawia po restarcie', 'Poproś, daj czas, przerwij resztę, zapisz, kto nie skończył', 'Wystarczy flaga, bo volatile budzi śpiące wątki', 'Demony kończą się same, więc nie trzeba o nich myśleć'], 'A sam wątek ma reagować między pełnymi krokami i sprzątać w finally.'),
  },
  grafiki: [
    { plik: 'q-kolejno', pytania: [16, 17, 26], svg: ['warstwy', { title: '10 wątków, każdy sprząta 1 sekundę',
      alt: 'Po kolei: 10 s. Najpierw prośba do wszystkich: 1 s.',
      rows: [{ name: 'prośba, czekanie ×10', desc: 'drugi zaczyna sprzątać po pierwszym', tag: '10 s', tone: 'no' }, { name: 'prośba do wszystkich', desc: 'sprzątają w tym samym czasie', tag: '1 s', tone: 'ok' }], note: 'Dwie pętle: pierwsza z interrupt(), druga z join(limit).' }] },
    { plik: 'q-przelew', pytania: [27, 28, 90], svg: ['przeplyw', { title: 'Gdzie wolno przerwać przelew?',
      alt: 'Przed odjęciem można. Między odjęciem a dodaniem nie. Po dodaniu można.',
      steps: [{ code: '1000 + 0', lines: ['tu wolno', 'skończyć'], tone: 'ok' }, { code: 'first--', lines: ['999 + 0', 'nie teraz!'], tone: 'no' }, { code: 'second++', lines: ['999 + 1', 'suma dobra'], tone: 'net' }, { code: 'sprawdź', lines: ['tu wolno', 'skończyć'], tone: 'ok' }],
      note: 'Prośbę sprawdzaj tam, gdzie dane do siebie pasują.' }] },
    { plik: 'q-czekanie', pytania: [13, 32, 65, 75], svg: ['warstwy', { title: 'Co zrobi interrupt()?',
      alt: 'sleep i take: wyjątek. Obliczenia: tylko znacznik. synchronized: czeka dalej. accept: czeka dalej.',
      rows: [{ name: 'sleep(), take()', desc: 'budzi przez InterruptedException', tag: 'działa', tone: 'ok' }, { name: 'obliczenia, zapis', desc: 'ustawia znacznik, resztę robi kod', tag: 'sprawdzaj', tone: 'host' }, { name: 'synchronized', desc: 'czeka dalej, użyj lockInterruptibly()', tag: 'nie budzi', tone: 'no' }, { name: 'accept(), read()', desc: 'w zwykłym wątku zamknij gniazdo', tag: 'nie budzi', tone: 'no' }], note: 'Znacznik ustawi się zawsze. Nie zawsze ktoś na niego patrzy.' }] },
    { plik: 'q-limit', pytania: [40, 41, 99], svg: ['przeplyw', { title: 'Jak podzielić 30 sekund od systemu?',
      alt: '0 s: nie przyjmuj nowych. Do 20 s: dokończ. Do 25 s: przerwij resztę. Do 30 s: zamknij bazę i logi.',
      steps: [{ code: '0 s', lines: ['shutdown()', 'nic nowego'], tone: 'net' }, { code: 'do 20 s', lines: ['kończą się', 'żądania'], tone: 'ok' }, { code: 'do 25 s', lines: ['shutdownNow()', 'dla reszty'], tone: 'host' }, { code: 'do 30 s', lines: ['zamknij bazę', 'i logi'], tone: 'vio' }],
      note: 'Po 30 s przychodzi SIGKILL i żaden kod już nie zadziała.' }] },
    { plik: 'q-znacznik', pytania: [9, 23, 34, 35], svg: ['warstwy', { title: 'Co dzieje się ze znacznikiem przerwania?',
      alt: 'interrupt ustawia, isInterrupted czyta, Thread.interrupted czyta i kasuje, InterruptedException kasuje.',
      rows: [{ name: 'interrupt()', desc: 'ktoś prosi o koniec', tag: 'ustawia', tone: 'net' }, { name: 'isInterrupted()', desc: 'dobre do warunku pętli', tag: 'tylko czyta', tone: 'ok' }, { name: 'Thread.interrupted()', desc: 'następne sprawdzenie da już false', tag: 'czyta i kasuje', tone: 'host' }, { name: 'InterruptedException', desc: 'dlatego w catch wołasz interrupt() na sobie', tag: 'kasuje', tone: 'no' }], note: 'Skasowany znacznik = prośba, o której nikt więcej nie wie.' }] },
  ],
};
