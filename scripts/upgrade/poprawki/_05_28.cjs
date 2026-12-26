// 05/28 Przerywanie watku (interrupt)
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', CDL = C + 'CountDownLatch', TU = C + 'TimeUnit', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', SES = C + 'ScheduledExecutorService', AI = C + 'atomic.AtomicInteger', BQ = C + 'BlockingQueue', ABQ = C + 'ArrayBlockingQueue', CALL = C + 'Callable', CQ = C + 'ConcurrentLinkedQueue', QU = 'util.Queue', OPT = 'util.Optional';
const START = `interface Task {
    void run() throws Exception;
}

static Thread start(String name, Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            System.out.println(name + ": przerwany");
        } catch (Exception e) {
            System.out.println(name + ": " + e);
        }
    }, name);
    thread.setDaemon(true);
    thread.start();
    return thread;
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
    { naglowek: 'O czym jest ta lekcja', tekst: 'Użytkownik klika „Anuluj”, a w tle trwa długa praca. Jak poprosić wątek, żeby skończył? Służy do tego `interrupt()`. Zobaczysz, jak wątek dowiaduje się o prośbie i czemu tak łatwo ją zgubić.' },
    { naglowek: 'Czym jest interrupt', nowyNaglowek: 'Prośba o zakończenie', tekst: '`thread.interrupt()` ustawia w wątku znacznik „proszę kończyć”. **Nie zatrzymuje go siłą.** Wątek musi sam sprawdzić znacznik i posprzątać po sobie. Gdy akurat śpi lub czeka, budzi go wyjątek `InterruptedException`.' },
    { naglowek: 'Interrupt jako uprzejma prośba, nie rozkaz', nowyNaglowek: 'Pukanie do kuchni', tekst: 'Pukasz do kuchni i mówisz: „zamykamy”. Kucharz wyłącza gaz, chowa jedzenie i wychodzi. Gdybyś wyciągnął go siłą, gaz zostałby włączony. Kucharz ze słuchawkami na uszach nie usłyszy pukania wcale.' },
    { naglowek: 'Trzy kluczowe elementy mechanizmu interrupt', nowyNaglowek: 'Trzy podobne nazwy', tekst: 'Najczęściej myli się dwie ostatnie:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Ustaw, sprawdź, sprawdź i wyczyść',
      alt: 'interrupt ustawia znacznik, isInterrupted tylko sprawdza, Thread.interrupted sprawdza i czyści.',
      rows: [{ name: 't.interrupt()', desc: 'ustawia znacznik w wątku t', tag: 'prośba', tone: 'net' }, { name: 't.isInterrupted()', desc: 'czyta znacznik i go zostawia', tag: 'odczyt', tone: 'ok' }, { name: 'Thread.interrupted()', desc: 'czyta znacznik bieżącego wątku', tag: 'i czyści!', tone: 'host' }], note: 'Drugie wywołanie Thread.interrupted() pod rząd zwróci już false.' }] } },
    { naglowek: 'isInterrupted() vs Thread.interrupted()', nowyNaglowek: 'Praktyka: znacznik znika', tekst: 'Do sprawdzania w pętli używaj `isInterrupted()`:', kod: `Thread.currentThread().interrupt();

Thread.currentThread().isInterrupted(); // true
Thread.currentThread().isInterrupted(); // true
Thread.interrupted();                   // true, i wyczyszczone
Thread.interrupted();                   // false` },
    { naglowek: 'Poprawny wzorzec pętli roboczej z interrupt', nowyNaglowek: 'Praktyka: wątek, który słucha', tekst: 'Pętla kończy się na dwa sposoby: przez warunek albo przez wyjątek ze `sleep()`:', kod: `try {
    while (!Thread.currentThread().isInterrupted()) {
        doOneStep();
        Thread.sleep(1000);
    }
} catch (InterruptedException e) {
    // poproszono o koniec, więc wychodzimy z pętli
} finally {
    closeFiles();
}` },
    { naglowek: 'Jak poprawnie obsłużyć przerwanie w pętli roboczej', nowyNaglowek: 'Co zrobić z InterruptedException?', tekst: '- Możesz przekazać dalej? Dopisz `throws InterruptedException`.\n- Nie możesz? Ustaw znacznik od nowa i zakończ metodę.\n- To główna pętla Twojego wątku? Posprzątaj i wyjdź.\n\nNie zostawiaj pustego `catch`: prośba przepadnie.' },
    { naglowek: 'InterruptedException czyści flagę przerwania', nowyNaglowek: 'Wyjątek kasuje znacznik', tekst: 'W chwili rzucenia wyjątku znacznik wraca na `false`. Kto złapie wyjątek, ten jedyny wie o prośbie:', kod: `void pause() {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // powiedz też innym
    }
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Droga prośby przez śpiący wątek',
      alt: 'interrupt ustawia znacznik, sleep rzuca wyjątek i kasuje znacznik, catch ustawia go od nowa, pętla kończy.',
      steps: [{ code: 'interrupt()', lines: ['znacznik:', 'true'], tone: 'net' }, { code: 'sleep()', lines: ['wyjątek,', 'znacznik: false'], tone: 'no' }, { code: 'catch', lines: ['interrupt(),', 'znacznik: true'], tone: 'host' }, { code: 'pętla', lines: ['widzi true', 'i kończy'], tone: 'ok' }],
      note: 'Bez trzeciego kroku pętla nigdy się o prośbie nie dowie.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `shutdownNow()` w puli przerywa pracujące wątki.\n- `future.cancel(true)` przerywa jedno zadanie.\n- Przycisk „Anuluj” przy eksporcie pliku.\n- Limit czasu na obliczenia.\n- Zamykanie serwera przed aktualizacją.' },
    { naglowek: 'Pułapka: „połykanie” InterruptedException', nowyNaglowek: 'Pułapki', tekst: '- Pusty `catch` w pętli: wątek działa dalej, a prośba zniknęła.\n- Długie liczenie bez sprawdzania znacznika: `interrupt()` nic nie zmieni.\n- Czekanie na `synchronized` i `lock()` nie reaguje. Użyj `lockInterruptibly()`.\n- `catch (Exception e)` łapie też przerwanie. Obsłuż je osobno.\n- Nie przerywaj cudzych wątków. Przerywaj zadanie, które sam uruchomiłeś.' },
    { naglowek: 'Ciche połknięcie przerwania', nowyNaglowek: 'Źle: pusty catch w pętli', tekst: 'Wyjątek skasował znacznik, więc warunek pętli nadal jest prawdziwy:', kod: `while (!Thread.currentThread().isInterrupted()) {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        // nic
    }
}` },
    { naglowek: 'Naprawa: przywrócenie flagi w catch', nowyNaglowek: 'Dobrze: try obejmuje całą pętlę', tekst: 'Najprościej nie wracać do pętli wcale:', kod: `try {
    while (true) {
        doOneStep();
        Thread.sleep(1000);
    }
} catch (InterruptedException e) {
    log("kończę na prośbę");
}` },
    { naglowek: 'Kiedy stosować mechanizm interrupt', nowyNaglowek: 'A dlaczego nie stop()?', tekst: 'Dawna metoda `Thread.stop()` ucinała wątek w dowolnym miejscu, np. między pobraniem pieniędzy a wpłatą. Dane zostawały zepsute. Od Javy 20 rzuca wyjątek zamiast działać. Został jeden dobry sposób: poprosić i dać skończyć.' },
    { naglowek: 'Podsumowanie', tekst: '`interrupt()` to prośba. Śpiący wątek dostaje wyjątek, a pracujący musi sam sprawdzać `isInterrupted()`. Wyjątek kasuje znacznik, więc przekaż go dalej albo ustaw znacznik od nowa.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom wątek, który liczy w pętli, dopóki nikt go nie przerwie. Przerwij go po 100 ms, poczekaj na koniec i wypisz jego znacznik.', hint: 'while (!Thread.currentThread().isInterrupted()). Po join() z limitem sprawdź isAlive().', solution: START + main(`Thread worker = start("licznik", () -> {
    long count = 0;
    while (!Thread.currentThread().isInterrupted()) count++;
    System.out.println("policzył coś: " + (count > 0)); // sam wyszedł z pętli i mógł posprzątać
});
Thread.sleep(100);
worker.interrupt();
worker.join(2000);
System.out.println("działa: " + worker.isAlive());         // false
System.out.println("znacznik: " + worker.isInterrupted()); // true: warunek pętli go nie skasował`) },
    2: { prompt: 'Ustaw znacznik we własnym wątku. Sprawdź go dwa razy przez isInterrupted(), a potem dwa razy przez Thread.interrupted(). Która para daje różne wyniki?', hint: 'Metoda statyczna po odczycie czyści znacznik.', solution: main(`Thread me = Thread.currentThread();
me.interrupt();
System.out.println(me.isInterrupted() + ", " + me.isInterrupted());           // true, true
System.out.println(Thread.interrupted() + ", " + Thread.interrupted()); // true, false
System.out.println(me.isInterrupted()); // false`, '') },
    3: { prompt: 'Uśpij wątek na 5 sekund i przerwij go po 100 ms. Zmierz, jak długo naprawdę spał, i sprawdź w catch, jaki jest znacznik.', hint: 'Czas zmierz przez System.nanoTime() przed sleep() i w catch.', solution: MS + main(`Thread sleeper = new Thread(() -> {
    long start = System.nanoTime();
    try {
        Thread.sleep(5000);
        System.out.println("wyspany");
    } catch (InterruptedException e) {
        System.out.println("spał " + millisSince(start) + " ms z 5000"); // około 100
        System.out.println("znacznik " + Thread.currentThread().isInterrupted()); // false: skasował go wyjątek
    }
});
sleeper.start();
Thread.sleep(100);
sleeper.interrupt();
sleeper.join();`, 'InterruptedException') },
    4: { prompt: 'Napisz dwie wersje metody pause(): jedna w catch nic nie robi, druga ustawia znacznik od nowa. Pokaż, co po każdej z nich widzi kod, który ją wywołał.', hint: 'Wywołujący sprawdza isInterrupted() zaraz po powrocie z pause().', solution: START + `static void pauseBad() {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        // prośba przepadła
    }
}

static void pauseGood() {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static void test(String name, Runnable pause) throws InterruptedException {
    Thread worker = start(name, () -> {
        pause.run();
        System.out.println(name + ": widzę prośbę " + Thread.currentThread().isInterrupted());
    });
    Thread.sleep(50);
    worker.interrupt();
    worker.join();
}

` + main(`test("pusty catch", () -> pauseBad());        // false
test("znacznik od nowa", () -> pauseGood()); // true`) },
    5: { prompt: 'Napisz wątek, który co 100 ms robi krok, a po przerwaniu kończy i sprząta w finally. Przerwij go po 350 ms. Ile kroków zrobił?', hint: 'try na zewnątrz pętli. Kroki w chwilach 0, 100, 200 i 300 ms.', solution: main(`Thread worker = new Thread(() -> {
    int steps = 0;
    try {
        while (!Thread.currentThread().isInterrupted()) {
            steps++;
            Thread.sleep(100);
        }
    } catch (InterruptedException e) {
        System.out.println("kończę na prośbę");
    } finally {
        System.out.println("kroków " + steps + ", posprzątane"); // zwykle 4
    }
});
worker.start();
Thread.sleep(350);
worker.interrupt();
worker.join(2000);
System.out.println("działa: " + worker.isAlive()); // false`, 'InterruptedException') },
    6: { prompt: 'Pokaż skutek pustego catch wewnątrz pętli: przerwij wątek trzy razy i sprawdź, czy działa. Policz połknięte prośby. Potem dopisz jedną linię, która to naprawia.', hint: 'Zmienna restore decyduje, czy w catch ustawić znacznik.', solution: imp(AI) + START + `static void test(boolean restore) throws InterruptedException {
    AtomicInteger requests = new AtomicInteger();
    Thread worker = start("pętla", () -> {
        while (!Thread.currentThread().isInterrupted()) {
            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                requests.incrementAndGet();
                if (restore) Thread.currentThread().interrupt(); // ta linia naprawia
            }
        }
    });
    for (int i = 0; i < 3; i++) {
        Thread.sleep(50);
        worker.interrupt();
    }
    worker.join(200);
    System.out.println("próśb odebranych " + requests.get() + ", nadal działa " + worker.isAlive());
}

` + main(`test(false); // 3, true
test(true);  // 1, false`) },
    7: { prompt: 'Przerwij trzy wątki: śpiący, liczący bez sprawdzania znacznika i czekający na wejście do synchronized. Które się skończą w 200 ms?', hint: 'Liczący wyłącz potem przez volatile. Blokadę dla trzeciego trzyma main.', solution: START + `static volatile boolean stop;

` + main(`Object lock = new Object();
Thread sleeping, counting, blocked;
synchronized (lock) {
    sleeping = start("śpiący", () -> Thread.sleep(5000));
    counting = start("liczący", () -> {
        while (!stop) Thread.onSpinWait(); // o znacznik nie pyta
    });
    blocked = start("przed synchronized", () -> {
        synchronized (lock) {
            System.out.println("wszedł, znacznik " + Thread.currentThread().isInterrupted()); // true
        }
    });
    Thread.sleep(50);
    for (Thread thread : new Thread[]{sleeping, counting, blocked}) {
        thread.interrupt();
        thread.join(200);
        System.out.println(thread.getName() + " skończył: " + !thread.isAlive()); // true, false, false
    }
}
stop = true;
counting.join();
blocked.join(); // dopiero po oddaniu blokady`) },
    8: { prompt: 'Wątek A czeka na B przez join(). Przerwij A i sprawdź, że B działa dalej. Czemu to rozsądne?', hint: 'Znacznik dostaje A, więc wyjątek rzuca join() w A.', solution: START + main(`Thread b = start("B", () -> Thread.sleep(500));
Thread a = start("A", () -> {
    b.join();
    System.out.println("nie doszło do tego");
});
Thread.sleep(50);
a.interrupt(); // A: przerwany
a.join(1000);
System.out.println("A działa: " + a.isAlive()); // false
System.out.println("B działa: " + b.isAlive()); // true
// Prośba dotyczy tylko A. Na wynik B może czekać ktoś jeszcze.`) },
    9: { prompt: 'Zewnętrzna pętla robi rundy, a wewnętrzna kroki, i obie sprawdzają przerwanie. Pokaż, że Thread.interrupted() w wewnętrznej kradnie prośbę zewnętrznej. Napraw.', hint: 'Zlicz rundy zaczęte po przerwaniu. Poprawna wersja używa isInterrupted().', solution: START + `static boolean asked(boolean clears) {
    return clears ? Thread.interrupted() : Thread.currentThread().isInterrupted();
}

static void test(boolean clears) throws InterruptedException {
    int[] roundsAfter = {0};
    Thread worker = start("rundy", () -> {
        boolean stoppedInside = false;
        for (int round = 0; round < 5 && !Thread.currentThread().isInterrupted(); round++) {
            if (stoppedInside) roundsAfter[0]++;
            for (int step = 0; step < 100_000_000; step++) {
                if (asked(clears)) {
                    stoppedInside = true;
                    break;
                }
            }
        }
    });
    Thread.sleep(20);
    worker.interrupt();
    worker.join(20_000);
    System.out.println((clears ? "Thread.interrupted()" : "isInterrupted()") + ": rund po przerwaniu " + roundsAfter[0]);
}

` + main(`test(false); // 0
test(true);  // zwykle 4: zewnętrzna pętla nic nie wie`) },
    10: { prompt: 'Co się stanie, gdy znacznik jest ustawiony, zanim wątek zaśnie? Sprawdź czas dla sleep(), wait(), join() i put() do wolnej kolejki.', hint: 'Metody sprawdzają znacznik na wejściu. Ustaw go od nowa przed każdą próbą.', solution: imp(BQ, ABQ) + `interface Task {
    void run() throws InterruptedException;
}

static void test(String name, Task task) {
    Thread.currentThread().interrupt();
    long start = System.nanoTime();
    try {
        task.run();
        System.out.println(name + ": wykonane");
    } catch (InterruptedException e) {
        System.out.println(name + ": wyjątek po " + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
    Thread.interrupted(); // porządek przed następną próbą
}

` + main(`Object lock = new Object();
BlockingQueue<String> queue = new ArrayBlockingQueue<>(10);
test("sleep", () -> Thread.sleep(5000));
test("wait", () -> {
    synchronized (lock) {
        lock.wait(5000);
    }
});
test("join", () -> Thread.currentThread().join(5000));
test("put", () -> queue.put("a")); // miejsce jest, a wyjątek i tak
System.out.println("w kolejce " + queue.size()); // 0
test("offer", () -> queue.offer("a")); // wykonane: offer() bez limitu nie czeka`, '') },
    11: { prompt: 'Uruchom w puli 3 zadania, które w pętli pracują i śpią, oraz 5 kolejnych w kolejce. Po 200 ms wywołaj shutdownNow(). Ile zadań przerwano, a ile nie zdążyło ruszyć?', hint: 'shutdownNow() przerywa trwające i zwraca listę tych, które czekały.', solution: imp(EX, ES, TU, AI) + main(`ExecutorService pool = Executors.newFixedThreadPool(3);
AtomicInteger interrupted = new AtomicInteger();
for (int i = 0; i < 8; i++) {
    pool.execute(() -> {
        try {
            while (true) Thread.sleep(20); // praca bez końca
        } catch (InterruptedException e) {
            interrupted.incrementAndGet();
        }
    });
}
Thread.sleep(200);
int neverStarted = pool.shutdownNow().size();
boolean finished = pool.awaitTermination(2, TimeUnit.SECONDS);
System.out.println("koniec " + finished);        // true
System.out.println("przerwane " + interrupted.get()); // 3
System.out.println("nie ruszyły " + neverStarted);    // 5`, 'InterruptedException') },
    12: { prompt: 'Producent stoi w put(), bo kolejka na 2 elementy jest pełna. Przerwij go i sprawdź, że element, którego nie włożył, nie zniknął: ma trafić na listę „do zapisania”.', hint: 'Zmienna z bieżącym elementem musi być widoczna w catch.', solution: imp(BQ, ABQ, LI, C + 'CopyOnWriteArrayList') + main(`BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);
List<Integer> unsent = new CopyOnWriteArrayList<>();
Thread producer = new Thread(() -> {
    int number = 1;
    try {
        while (true) {
            queue.put(number); // przy trzecim czeka
            number++;
        }
    } catch (InterruptedException e) {
        unsent.add(number); // przygotowany, ale niewłożony
    }
});
producer.start();
while (producer.getState() != Thread.State.WAITING) Thread.sleep(1);
producer.interrupt();
producer.join();
System.out.println("w kolejce " + queue);       // [1, 2]
System.out.println("do zapisania " + unsent); // [3]`, 'InterruptedException') },
    13: { prompt: 'Napisz stop(wątek, limit): prosi o koniec, czeka i mówi, czy się udało. Co zrobić, gdy ktoś przerwie samo czekanie? Sprawdź na wątku posłusznym i głuchym.', hint: 'join() rzuca InterruptedException: niech metoda go zadeklaruje.', solution: START + `static volatile boolean release;

static boolean stop(Thread thread, long limitMillis) throws InterruptedException {
    if (limitMillis <= 0) throw new IllegalArgumentException("join(0) czekałoby bez końca");
    thread.interrupt();
    thread.join(limitMillis);
    if (thread.isAlive()) {
        System.out.println("uwaga: „" + thread.getName() + "” nie reaguje, stoi w: " + thread.getStackTrace()[0]);
        return false;
    }
    return true;
}

` + main(`Thread good = start("posłuszny", () -> Thread.sleep(5000));
Thread deaf = start("głuchy", () -> {
    while (!release) Thread.onSpinWait();
});
Thread.sleep(50);
System.out.println(stop(good, 500)); // true
System.out.println(stop(deaf, 200)); // uwaga..., false
release = true;`) },
    14: { prompt: 'Długie sumowanie nie reaguje na przerwanie. Dodaj sprawdzanie co 1024 kroki i rzuć InterruptedException. Porównaj czas reakcji obu wersji.', hint: '(i & 1023) == 0. Thread.interrupted() przed rzuceniem wyjątku: tak robią metody Javy.', solution: MS + `static long sum(long limit, boolean polite) throws InterruptedException {
    long sum = 0;
    for (long i = 0; i < limit; i++) {
        if (polite && (i & 1023) == 0 && Thread.interrupted()) throw new InterruptedException("krok " + i);
        sum += i % 7;
    }
    return sum;
}

static void test(boolean polite) throws InterruptedException {
    Thread worker = new Thread(() -> {
        try {
            sum(300_000_000L, polite);
            System.out.print("policzył do końca");
        } catch (InterruptedException e) {
            System.out.print("przerwał pracę");
        }
    });
    worker.start();
    Thread.sleep(50);
    long asked = System.nanoTime();
    worker.interrupt();
    worker.join();
    System.out.println(", " + millisSince(asked) + " ms po prośbie");
}

` + main(`test(false); // do końca, setki ms albo więcej
test(true);  // przerwał, około 0 ms`, 'InterruptedException') },
    15: { prompt: 'Napisz withLimit(zadanie, ms), które wykonuje zadanie w bieżącym wątku, a strażnik przerywa je po limicie. Zadbaj, by spóźnione przerwanie nie trafiło w następną pracę.', hint: 'Flaga finished pod wspólną blokadą: strażnik przerywa tylko, gdy zadanie trwa.', solution: imp(EX, SES, CALL, TU, C + 'TimeoutException') + `static final ScheduledExecutorService GUARD = Executors.newScheduledThreadPool(1);

static <T> T withLimit(Callable<T> task, long limitMillis) throws Exception {
    Thread caller = Thread.currentThread();
    Object lock = new Object();
    boolean[] state = new boolean[2]; // zadanie skończone, limit minął
    var alarm = GUARD.schedule(() -> {
        synchronized (lock) {
            if (!state[0]) {
                state[1] = true;
                caller.interrupt();
            }
        }
    }, limitMillis, TimeUnit.MILLISECONDS);
    try {
        return task.call();
    } catch (InterruptedException e) {
        synchronized (lock) {
            if (state[1]) throw new TimeoutException("limit " + limitMillis + " ms");
        }
        throw e; // przerwał nas ktoś inny
    } finally {
        synchronized (lock) {
            state[0] = true; // od teraz strażnik już nie przerwie
            if (state[1]) Thread.interrupted(); // jego znacznik nie może zostać
        }
        alarm.cancel(false);
    }
}

` + main(`System.out.println(withLimit(() -> "szybkie", 200)); // szybkie
try {
    withLimit(() -> {
        Thread.sleep(5000);
        return "wolne";
    }, 100);
} catch (TimeoutException e) {
    System.out.println(e.getMessage()); // limit 100 ms
}
Thread.sleep(200); // spokojnie, znacznik nie został
System.out.println("znacznik " + Thread.currentThread().isInterrupted()); // false
GUARD.shutdown();`) },
    16: { prompt: 'Metoda export() woła saveRow(), a ta czeka. Przekaż przerwanie przez throws, ale po drodze usuń w finally plik tymczasowy. Pokaż kolejność zdarzeń.', hint: 'finally wykona się przed catch na wyższym poziomie. Pliku nie trzeba tworzyć naprawdę.', solution: START + `static void saveRow(int row) throws InterruptedException {
    Thread.sleep(30); // nie łapie: nie wie, co znaczy przerwanie dla całości
}

static void export() throws InterruptedException {
    boolean complete = false;
    System.out.println("tworzę plik tymczasowy");
    try {
        for (int row = 0; row < 1000; row++) saveRow(row);
        complete = true;
    } finally {
        if (!complete) System.out.println("usuwam niepełny plik");
    }
}

` + main(`Thread worker = start("eksport", () -> {
    try {
        export();
        System.out.println("gotowe");
    } catch (InterruptedException e) {
        System.out.println("anulowano przez użytkownika"); // decyzja zapada tu, na górze
    }
});
Thread.sleep(100);
worker.interrupt();
worker.join();`) },
    17: { prompt: 'Zewnętrzna biblioteka nie umie czekać: ma tylko isReady(). Napisz waitUntil(warunek, limit), które sprawdza co 20 ms, zwraca false po limicie i reaguje na przerwanie.', hint: 'Thread.sleep(20) w pętli daje obsługę przerwania za darmo.', solution: imp('util.function.BooleanSupplier') + START + MS + `static boolean waitUntil(BooleanSupplier ready, long limitMillis) throws InterruptedException {
    long start = System.nanoTime();
    while (!ready.getAsBoolean()) {
        if (millisSince(start) >= limitMillis) return false;
        Thread.sleep(20);
    }
    return true;
}

` + main(`long start = System.nanoTime();
System.out.println("gotowe " + waitUntil(() -> millisSince(start) > 100, 2000)); // true
System.out.println("gotowe " + waitUntil(() -> false, 100)); // false

Thread worker = start("czekający", () -> waitUntil(() -> false, 60_000));
Thread.sleep(50);
long asked = System.nanoTime();
worker.interrupt(); // czekający: przerwany
worker.join();
System.out.println("reakcja poniżej 100 ms: " + (millisSince(asked) < 100)); // true`) },
    18: { prompt: 'Pięć zadań działa w puli. Anuluj tylko zadania 1 i 3 przez Future.cancel(true). Sprawdź, które przerwano i że pula nadal przyjmuje pracę.', hint: 'Nie szukaj wątków puli. cancel(true) samo przerwie właściwy.', solution: imp(EX, ES, C + 'Future', LI, AL, 'util.Set', C + 'ConcurrentSkipListSet') + main(`Set<Integer> interrupted = new ConcurrentSkipListSet<>();
try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    List<Future<?>> futures = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        int number = i;
        futures.add(pool.submit(() -> {
            try {
                Thread.sleep(300);
            } catch (InterruptedException e) {
                interrupted.add(number);
            }
        }));
    }
    Thread.sleep(100);
    futures.get(1).cancel(true);
    futures.get(3).cancel(true);
    System.out.println("nowe zadanie: " + pool.submit(() -> "działa").get()); // wątki wróciły do pracy
} // czeka na pozostałe
System.out.println("przerwane " + interrupted); // [1, 3]`) },
    19: { prompt: 'Napisz responds(zadanie, limit): uruchamia zadanie, przerywa po 50 ms i mówi, czy skończyło na czas. Odróżnij to od zadania, które skończyło samo przed przerwaniem.', hint: 'Zwróć enum: REAGUJE, GŁUCHY, ZA KRÓTKIE. Głuchy wątek musi być demonem.', solution: START + `enum Result { RESPONDS, DEAF, TOO_SHORT }

static Result check(Task task, long limitMillis) throws InterruptedException {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (Exception e) {
            // przerwanie też kończy zadanie
        }
    });
    thread.setDaemon(true);
    thread.start();
    thread.join(50);
    if (!thread.isAlive()) return Result.TOO_SHORT; // niczego nie sprawdziliśmy
    thread.interrupt();
    thread.join(limitMillis);
    return thread.isAlive() ? Result.DEAF : Result.RESPONDS;
}

static volatile boolean stop;

` + main(`System.out.println(check(() -> Thread.sleep(5000), 200)); // RESPONDS
System.out.println(check(() -> {
    while (!stop) Thread.onSpinWait();
}, 200)); // DEAF
System.out.println(check(() -> { }, 200)); // TOO_SHORT
stop = true;`) },
    20: { prompt: 'Zadanie woła bibliotekę, która połyka przerwanie. Połącz interrupt() z własnym polem volatile, żeby stop() zadziałało mimo to.', hint: 'Najpierw ustaw pole, potem przerwij. Pętla sprawdza pole.', solution: START + `// cudzy kod, którego nie możemy zmienić
static void badLibrary() {
    try {
        Thread.sleep(200);
    } catch (InterruptedException e) {
        // połknięte
    }
}

static class Worker {
    private volatile boolean stopping;
    private int rounds;
    private final Thread thread = new Thread(() -> {
        while (!stopping && !Thread.currentThread().isInterrupted()) {
            badLibrary();
            rounds++;
        }
    });

    void start() {
        thread.start();
    }

    boolean stop(boolean useField) throws InterruptedException {
        if (useField) stopping = true; // tego nikt nie skasuje
        thread.interrupt();            // a to budzi ze snu
        thread.join(500);
        return !thread.isAlive();
    }
}

` + main(`Worker worker = new Worker();
worker.start();
Thread.sleep(50);
System.out.println("samo przerwanie: " + worker.stop(false)); // false
System.out.println("pole i przerwanie: " + worker.stop(true)); // true
System.out.println("rund " + worker.rounds); // kilka`) },
    21: { prompt: 'Napisz close(pula, limit): najpierw shutdown() i czekanie, potem shutdownNow() i znów czekanie. Gdy przerwano czekającego, też wywołaj shutdownNow() i ustaw znacznik. Sprawdź dla krótkich i długich zadań.', hint: 'Zwróć opis: skończone samo, przerwane albo nie reaguje.', solution: imp(EX, ES, TU) + `static String close(ExecutorService pool, long limitMillis) {
    pool.shutdown(); // nowych już nie przyjmuje
    try {
        if (pool.awaitTermination(limitMillis, TimeUnit.MILLISECONDS)) return "skończone";
        int waiting = pool.shutdownNow().size();
        boolean ended = pool.awaitTermination(limitMillis, TimeUnit.MILLISECONDS);
        return ended ? "przerwane, nie ruszyło " + waiting : "ktoś nie reaguje";
    } catch (InterruptedException e) {
        pool.shutdownNow();
        Thread.currentThread().interrupt();
        return "przerwano samo zamykanie";
    }
}

static ExecutorService poolWith(int tasks, long millis) {
    ExecutorService pool = Executors.newFixedThreadPool(2);
    for (int i = 0; i < tasks; i++) {
        pool.submit(() -> {
            Thread.sleep(millis);
            return null;
        });
    }
    return pool;
}

` + main(`System.out.println(close(poolWith(4, 20), 500));    // skończone
System.out.println(close(poolWith(5, 5000), 200)); // przerwane, nie ruszyło 3
Thread.currentThread().interrupt();
System.out.println(close(poolWith(2, 5000), 200)); // przerwano samo zamykanie
System.out.println("znacznik " + Thread.interrupted()); // true`, '') },
    22: { prompt: 'Potok: wytwarzanie → przeróbka → zapis, połączone kolejkami na 3 elementy. Przerwij wszystkie wątki naraz i policz, że nic nie zginęło: wytworzone = zapisane + w kolejkach + w rękach.', hint: 'Element, którego nie udało się włożyć, dodaj w catch do kolejki „niedokończone”.', solution: imp(BQ, ABQ, QU, CQ, AI) + `static final BlockingQueue<Integer> RAW = new ArrayBlockingQueue<>(3), READY = new ArrayBlockingQueue<>(3);
static final Queue<Integer> UNFINISHED = new ConcurrentLinkedQueue<>();
static final AtomicInteger CREATED = new AtomicInteger(), SAVED = new AtomicInteger();

// wkłada albo odkłada na bok i kończy wątek
static void pass(BlockingQueue<Integer> queue, int item) throws InterruptedException {
    try {
        queue.put(item);
    } catch (InterruptedException e) {
        UNFINISHED.add(item);
        throw e;
    }
}

static void produce() throws InterruptedException {
    while (true) pass(RAW, CREATED.incrementAndGet());
}

static void transform() throws InterruptedException {
    while (true) pass(READY, RAW.take() * 10); // przerwane take() niczego nie zabiera
}

static void save() throws InterruptedException {
    while (true) {
        READY.take();
        SAVED.incrementAndGet();
        Thread.sleep(5);
    }
}

interface Stage {
    void run() throws InterruptedException;
}

static Thread start(Stage stage) {
    Thread thread = new Thread(() -> {
        try {
            stage.run();
        } catch (InterruptedException e) {
            // koniec na prośbę
        }
    });
    thread.start();
    return thread;
}

` + main(`Thread[] stages = {start(() -> produce()), start(() -> transform()), start(() -> save())};
Thread.sleep(200);
for (Thread stage : stages) stage.interrupt();
for (Thread stage : stages) stage.join(1000);
int accounted = SAVED.get() + RAW.size() + READY.size() + UNFINISHED.size();
System.out.println("wytworzone " + CREATED.get() + ", odnalezione " + accounted);
System.out.println("nic nie zginęło: " + (CREATED.get() == accounted)); // true`, 'InterruptedException') },
    23: { prompt: 'Zmierz, ile kosztuje sprawdzanie znacznika co 1, co 1000 i co 1 000 000 kroków oraz jak szybko każda wersja reaguje. Co wybierzesz?', hint: 'Ten sam pomiar dwa razy: czas całej pracy bez przerwania i czas od interrupt() do końca.', solution: `static volatile double sink;

static boolean work(int steps, int every) {
    double x = 1;
    for (int i = 1; i <= steps; i++) {
        x = Math.sqrt(x + i);
        if (i % every == 0 && Thread.currentThread().isInterrupted()) return false;
    }
    sink = x; // bez użycia wyniku Java mogłaby pominąć liczenie
    return true;
}

static void test(int every) throws InterruptedException {
    long start = System.nanoTime();
    work(50_000_000, every);
    long full = (System.nanoTime() - start) / 1_000_000;

    Thread thread = new Thread(() -> work(Integer.MAX_VALUE, every));
    thread.start();
    Thread.sleep(50);
    long asked = System.nanoTime();
    thread.interrupt();
    thread.join();
    System.out.println("co " + every + ": cała praca " + full + " ms, reakcja " + (System.nanoTime() - asked) / 1000 + " µs");
}

` + main(`work(10_000_000, 1000); // rozgrzewka
for (int every : new int[]{1, 1000, 1_000_000}) test(every);
// Rozsądny środek: co około 1000 krótkich kroków. Nikt nie zauważy ani kosztu, ani czekania.`, 'InterruptedException') },
    24: { prompt: 'Napisz compute(zadanie, limit) bez puli: osobny wątek, join() z limitem, a po nim interrupt(). Zwróć Optional. Błąd zadania ma trafić do wywołującego.', hint: 'Wynik i błąd w tablicach. Po join() z zakończonym wątkiem odczyt jest bezpieczny.', solution: imp(OPT, CALL) + `static <T> Optional<T> compute(Callable<T> task, long limitMillis) throws Exception {
    Object[] result = new Object[1];
    Exception[] error = new Exception[1];
    Thread thread = new Thread(() -> {
        try {
            result[0] = task.call();
        } catch (Exception e) {
            error[0] = e;
        }
    });
    thread.setDaemon(true); // głuche zadanie nie zatrzyma programu
    thread.start();
    try {
        thread.join(limitMillis);
    } finally {
        if (thread.isAlive()) thread.interrupt(); // po limicie albo gdy przerwano nas
    }
    if (thread.isAlive() || error[0] instanceof InterruptedException) return Optional.empty();
    if (error[0] != null) throw error[0];
    @SuppressWarnings("unchecked")
    T value = (T) result[0];
    return Optional.ofNullable(value);
}

` + main(`System.out.println(compute(() -> 6 * 7, 500)); // Optional[42]
System.out.println(compute(() -> {
    Thread.sleep(5000);
    return 1;
}, 100)); // Optional.empty
try {
    compute(() -> Integer.parseInt("abc"), 500);
} catch (NumberFormatException e) {
    System.out.println("błąd zadania dotarł"); // ten
}`) },
    25: { prompt: 'Wątek śpi w wait(). Main bierze tę samą blokadę, przerywa go i trzyma ją jeszcze 200 ms. Sprawdź stan wątku w tym czasie. Kiedy dotrze do catch?', hint: 'Żeby wyjść z wait(), nawet wyjątkiem, wątek musi odzyskać blokadę.', solution: MS + main(`Object lock = new Object();
long[] asked = {0};
Thread waiter = new Thread(() -> {
    synchronized (lock) {
        try {
            lock.wait();
        } catch (InterruptedException e) {
            System.out.println("catch po " + millisSince(asked[0]) + " ms"); // około 200
            System.out.println("mam blokadę: " + Thread.holdsLock(lock)); // true
        }
    }
});
waiter.start();
while (waiter.getState() != Thread.State.WAITING) Thread.sleep(1);
synchronized (lock) {
    asked[0] = System.nanoTime();
    waiter.interrupt();
    Thread.sleep(200);
    System.out.println("stan: " + waiter.getState()); // BLOCKED
}
waiter.join();`, 'InterruptedException') },
    26: { prompt: 'Zatrzymaj 5 wątków jednym wywołaniem: przerwij wszystkie, a potem czekaj na nie ze wspólnym limitem 300 ms. Zwróć tych, którzy nie reagują. Czemu nie przerywać i czekać po jednym?', hint: 'Najpierw pętla z interrupt(), potem druga z join(). Resztę czasu licz przed każdym join().', solution: imp(LI, AL) + START + MS + `static volatile boolean stop;

static List<String> stopAll(List<Thread> threads, long limitMillis) throws InterruptedException {
    for (Thread thread : threads) thread.interrupt(); // wszyscy sprzątają równocześnie
    long start = System.nanoTime();
    List<String> stuck = new ArrayList<>();
    for (Thread thread : threads) {
        thread.join(Math.max(1, limitMillis - millisSince(start))); // join(0) to czekanie bez końca
        if (thread.isAlive()) stuck.add(thread.getName());
    }
    return stuck;
}

` + main(`List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 5; i++) {
    boolean deaf = i == 1 || i == 4;
    threads.add(start("w" + i, () -> {
        while (!stop && (deaf || !Thread.currentThread().isInterrupted())) Thread.onSpinWait();
    }));
}
Thread.sleep(50);
long start = System.nanoTime();
System.out.println("nie reagują " + stopAll(threads, 300)); // [w1, w4]
System.out.println("w limicie: " + (millisSince(start) < 500)); // true
stop = true;
// Po jednym: sprzątanie po 1 s w 5 wątkach trwałoby 5 s zamiast jednej.`) },
    27: { prompt: 'Pobieranie z ponawianiem: do 5 prób po 100 ms, każda nieudana. Przerwanie ma zakończyć całość, a nie jedną próbę. Pokaż też wersję, w której catch (Exception e) psuje anulowanie.', hint: 'InterruptedException to też Exception. Złap go wcześniej albo w ogóle nie łap.', solution: imp(AI, 'io.IOException') + START + `static final AtomicInteger ATTEMPTS = new AtomicInteger();

static String download() throws IOException, InterruptedException {
    ATTEMPTS.incrementAndGet();
    Thread.sleep(100);
    throw new IOException("brak połączenia");
}

static void retryBad() {
    for (int i = 0; i < 5; i++) {
        try {
            download();
        } catch (Exception e) {
            // przerwanie wygląda tu jak zwykła nieudana próba
        }
    }
}

static void retryGood() throws InterruptedException {
    for (int i = 0; i < 5; i++) {
        try {
            download();
        } catch (IOException e) { // tylko błędy, które warto ponowić
            System.out.println("próba " + (i + 1) + ": " + e.getMessage());
        }
    }
}

static void test(String name, Task retry) throws InterruptedException {
    ATTEMPTS.set(0);
    Thread worker = start(name, retry);
    Thread.sleep(150); // w trakcie drugiej próby
    worker.interrupt();
    worker.join();
    System.out.println(name + ": prób " + ATTEMPTS.get());
}

` + main(`test("źle", () -> retryBad());    // 5, anulowanie nie zadziałało
test("dobrze", () -> retryGood()); // przerwany, prób 2`) },
    28: { prompt: 'Zarejestruj sprzątanie na koniec programu: Runtime.addShutdownHook(). Ma przerwać wątek, poczekać do 1 s, a wątek ma zapisać, ile zrobił. Kiedy taki kod się nie wykona?', hint: 'Wątek pracujący oznacz jako demona, żeby program mógł się skończyć po main.', solution: main(`Thread worker = new Thread(() -> {
    int done = 0;
    try {
        while (true) {
            Thread.sleep(20);
            done++;
        }
    } catch (InterruptedException e) {
        System.out.println("zapisuję wynik: " + (done > 0));
    }
});
worker.setDaemon(true);
worker.start();

Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    System.out.println("zamykanie");
    worker.interrupt();
    try {
        worker.join(1000); // z limitem: system też nie będzie czekał wiecznie
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    System.out.println("do widzenia");
}));

Thread.sleep(100);
System.out.println("main skończył");
// Kolejność: main skończył, zamykanie, zapisuję wynik, do widzenia.
// Działa też po Ctrl+C. Nie zadziała po kill -9 i po odcięciu prądu.`, 'InterruptedException') },
    29: { prompt: 'Trzy metody: a() woła b(), b() woła c(), a c() śpi. Porównaj trzy style: throws, znacznik od nowa i pusty catch. Dla każdego sprawdź, ile kroków a() zrobi po przerwaniu.', hint: 'a() ma pętlę 5 kroków. Przy drugim stylu sama sprawdza isInterrupted().', solution: START + `enum Style { THROWS, RESTORES, SWALLOWS }

static int stepsAfter; // używa tylko jeden wątek, main czyta po join()

static void a(Style style) throws InterruptedException {
    boolean asked = false;
    for (int step = 0; step < 5; step++) {
        if (Thread.currentThread().isInterrupted()) return;
        if (asked) stepsAfter++;
        asked |= b(style);
    }
}

static boolean b(Style style) throws InterruptedException {
    return c(style);
}

// zwraca true, gdy właśnie przyszła prośba
static boolean c(Style style) throws InterruptedException {
    try {
        Thread.sleep(50);
        return false;
    } catch (InterruptedException e) {
        if (style == Style.THROWS) throw e;
        if (style == Style.RESTORES) Thread.currentThread().interrupt();
        return true;
    }
}

` + main(`for (Style style : Style.values()) {
    stepsAfter = 0;
    Thread worker = start("a()", () -> a(style));
    Thread.sleep(70); // w trakcie drugiego kroku
    worker.interrupt();
    worker.join();
    System.out.println(style + ": kroków po prośbie " + stepsAfter); // 0, 0, 3
}
// throws jest najlepsze: kompilator pilnuje, by nikt o przerwaniu nie zapomniał.`) },
    30: { prompt: 'Serwer: co 10 ms przychodzi zadanie po 60 ms, a pula ma 4 wątki. Po 300 ms zamknij go: przestań przyjmować, daj 100 ms, potem przerwij. Rozlicz każde zadanie: zrobione, przerwane, nieruszone.', hint: 'Kolejność: najpierw źródło zadań, potem pula. shutdownNow() zwróci nieruszone.', solution: imp(EX, ES, SES, TU, AI) + main(`ExecutorService pool = Executors.newFixedThreadPool(4);
ScheduledExecutorService source = Executors.newScheduledThreadPool(1);
AtomicInteger accepted = new AtomicInteger(), done = new AtomicInteger(), interrupted = new AtomicInteger();
source.scheduleAtFixedRate(() -> {
    pool.execute(() -> {
        try {
            Thread.sleep(60);
            done.incrementAndGet();
        } catch (InterruptedException e) {
            interrupted.incrementAndGet(); // np. wróci do kolejki na dysku
        }
    });
    accepted.incrementAndGet();
}, 0, 10, TimeUnit.MILLISECONDS);
Thread.sleep(300);

source.shutdown();
System.out.println("źródło stoi: " + source.awaitTermination(1, TimeUnit.SECONDS)); // true
pool.shutdown();
int neverStarted = 0;
if (!pool.awaitTermination(100, TimeUnit.MILLISECONDS)) {
    neverStarted = pool.shutdownNow().size();
    System.out.println("pula stoi: " + pool.awaitTermination(1, TimeUnit.SECONDS)); // true
}
System.out.println("przyjęte " + accepted.get() + ": zrobione " + done.get()
        + ", przerwane " + interrupted.get() + ", nieruszone " + neverStarted);
System.out.println("zgadza się: " + (accepted.get() == done.get() + interrupted.get() + neverStarted)); // true`, 'InterruptedException') },
  },
  quiz: {
    1: Q('C', 'Co robi thread.interrupt()?', ['Od razu zatrzymuje wątek', 'Usypia wątek na chwilę', 'Prosi wątek o zakończenie', 'Uruchamia wątek od początku'], 'Ustawia znacznik, a śpiący wątek budzi wyjątkiem. Czy i kiedy skończyć, decyduje kod wątku.'),
    2: Q('B', 'Czemu zrezygnowano z Thread.stop()?', ['Działała zbyt wolno na wielu rdzeniach', 'Ucinała wątek w połowie zmiany danych', 'Zatrzymywała wszystkie wątki naraz', 'Wymagała hasła administratora'], 'Pieniądze mogły zniknąć z jednego konta i nie trafić na drugie. Od Javy 20 metoda tylko rzuca wyjątek.'),
    3: Q('A', 'Czym różni się Thread.interrupted() od isInterrupted()?', ['Po odczycie czyści znacznik', 'Ustawia znacznik w innym wątku', 'Działa tylko dla śpiących wątków', 'Niczym, to dwie nazwy jednej metody'], 'Drugie wywołanie pod rząd zwróci więc false. isInterrupted() można pytać dowolnie często.'),
    4: Q('D', 'sleep() rzuciło InterruptedException. Jaki jest teraz znacznik przerwania?', ['true, do końca życia wątku', 'true, aż do następnego sleep()', 'Taki, jak ustawi go main', 'false'], 'Rzucenie wyjątku go kasuje. O prośbie wie już tylko ten, kto złapał wyjątek.'),
    5: Q('D', 'Metoda nie może rzucić InterruptedException. Co zrobić w catch?', ['Zostawić pusty blok z komentarzem', 'Wypisać stos i pracować dalej', 'Uśpić wątek jeszcze raz na ten sam czas', 'Ustawić znacznik od nowa i wyjść'], 'Służy do tego Thread.currentThread().interrupt(). Kod wyżej zobaczy wtedy prośbę.'),
    6: Q('B', 'Wątek mnoży liczby w długiej pętli i nie zagląda do znacznika. Co da interrupt()?', ['Pętla skończy się po bieżącym kroku', 'Nic, policzy do końca', 'Rzuci wyjątek z mnożenia', 'Wątek zostanie uśpiony'], 'Wyjątek rzucają tylko metody, które czekają. W obliczeniach sprawdzaj isInterrupted() samemu.'),
    7: Q('C', 'while (!isInterrupted()) { try { sleep(100); } catch (InterruptedException e) { } }: co po przerwaniu?', ['Pętla skończy się od razu', 'Program się zawiesi na sleep()', 'Pętla działa dalej, prośba przepadła', 'Wyjątek trafi do main'], 'Wyjątek skasował znacznik, a pusty catch nikomu o nim nie powiedział.'),
    8: Q('B', 'Wątek czeka w queue.take() na pustej kolejce. Co zrobi interrupt()?', ['Nic, dopóki ktoś czegoś nie włoży', 'take() rzuci InterruptedException', 'take() zwróci null', 'Kolejka zostanie zamknięta dla wszystkich'], 'Tak samo reaguje put() na pełnej kolejce. Żaden element przy tym nie znika.'),
    9: Q('C', 'Wątek śpi w wait() i zostaje przerwany. Co musi się stać, zanim dotrze do catch?', ['Ktoś musi wywołać notify()', 'Main musi się zakończyć', 'Musi odzyskać blokadę', 'Musi minąć minuta'], 'catch jest wewnątrz synchronized, więc bez blokady nie może się wykonać.'),
    10: Q('C', 'Piszesz pomocniczą metodę, która śpi 100 ms. Jak najlepiej potraktować InterruptedException?', ['Złapać i zwrócić null', 'Złapać i zakończyć program', 'Dopisać throws InterruptedException', 'Zamienić sleep() na pustą pętlę'], 'Metoda pomocnicza nie wie, co znaczy przerwanie dla całości. Decyzję zostaw wywołującemu.'),
    11: Q('A', 'Kto decyduje, czy przerwany wątek naprawdę skończy?', ['Kod tego wątku', 'System operacyjny', 'Ten, kto wywołał interrupt()', 'Zawsze wątek main'], 'Dlatego w długich zadaniach trzeba przewidzieć miejsca, w których można bezpiecznie wyjść.'),
    12: Q('D', 'Co wypisze:', ['false', 'nic, będzie spać 10 s', 'wyspany', 'przerwany'], 'Znacznik był ustawiony wcześniej, więc sleep() rzuca wyjątek od razu, bez spania.', M('', 'Thread.currentThread().interrupt();\ntry {\n    Thread.sleep(10_000);\n    System.out.println("wyspany");\n} catch (InterruptedException e) {\n    System.out.println("przerwany");\n}')),
    13: Q('B', 'Chcesz tylko zapytać o znacznik w warunku pętli. Czego użyjesz?', ['Thread.interrupted()', 'Thread.currentThread().isInterrupted()', 'Thread.currentThread().interrupt()', 'Thread.currentThread().isAlive()'], 'Pytanie nie powinno niczego zmieniać. Metoda statyczna skasowałaby prośbę dla reszty kodu.'),
    14: Q('B', 'Co wypisze:', ['true true', 'true false', 'false false', 'false true'], 'Pierwsze wywołanie czyta znacznik i od razu go czyści.', M('', 'Thread.currentThread().interrupt();\nSystem.out.println(Thread.interrupted() + " " + Thread.interrupted());')),
    15: Q('A', 'Które metody rzucają InterruptedException?', ['Te, które czekają, np. sleep(), join(), take()', 'Wszystkie metody klasy Thread', 'Tylko te oznaczone synchronized', 'println() i inne metody piszące'], 'Kompilator przypomni o tym wyjątku, bo jest sprawdzany.'),
    16: Q('D', 'Po co w catch wywołać Thread.currentThread().interrupt()?', ['Żeby zabić wątek', 'Żeby obudzić pozostałe wątki', 'Żeby zakończyć blok finally', 'Żeby kod wyżej też wiedział o prośbie'], 'Wyjątek skasował znacznik. Bez jego przywrócenia pętla piętro wyżej działa dalej.'),
    17: Q('D', 'Pętla ma while (!isInterrupted()), a w środku sleep(). Gdzie najprościej umieścić try?', ['Wokół samego sleep(), z pustym catch', 'W warunku pętli', 'Nigdzie, wystarczy warunek', 'Wokół całej pętli'], 'Wyjątek sam wyprowadzi wątek z pętli i niczego nie trzeba przywracać.'),
    18: Q('A', 'Jak nazywa się złapanie InterruptedException i nierobienie z nim nic?', ['Połknięcie przerwania', 'Uprzejme zakończenie', 'Przywrócenie znacznika', 'Podwójne przerwanie'], 'Efekt: „Anuluj” nie działa, a program długo się zamyka.'),
    19: Q('B', 'Jak sprawić, by długie obliczenia dały się przerwać?', ['Uruchomić je w main', 'Co pewną liczbę kroków sprawdzać znacznik', 'Dodać synchronized do pętli', 'Ustawić wątkowi najwyższy priorytet'], 'Co 1000 krótkich kroków wystarcza: koszt jest niezauważalny, a reakcja szybka.'),
    20: Q('B', 'Producent czeka w put(x) i zostaje przerwany. Gdzie jest x?', ['W kolejce, na końcu', 'Nadal u producenta', 'U konsumenta', 'Zostało zamienione na null'], 'Element nie został włożony. Zapisz go lub zgłoś, bo inaczej przepadnie.'),
    21: Q('A', 'Wątek czeka w wait(), main trzyma blokadę i go przerywa. W jakim stanie jest wątek?', ['BLOCKED, czeka na blokadę', 'TERMINATED, bo go przerwano', 'RUNNABLE, bo obsługuje wyjątek', 'NEW, bo zacznie od nowa'], 'Prośba już dotarła, ale z wait() można wyjść tylko z odzyskaną blokadą.'),
    22: Q('B', 'Co robi pool.shutdownNow() z trwającymi zadaniami?', ['Czeka, aż się skończą', 'Przerywa ich wątki', 'Usuwa je z pamięci', 'Przenosi je do innej puli'], 'To zwykłe interrupt(). Zadanie, które nie słucha, będzie działać dalej.'),
    23: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'nic', 'false'], 'W catch znacznik jest już skasowany przez wyjątek.', M('', 'Thread.currentThread().interrupt();\ntry {\n    Thread.sleep(100);\n} catch (InterruptedException e) {\n    System.out.println(Thread.currentThread().isInterrupted());\n}')),
    24: Q('C', 'future.cancel(true) i future.cancel(false): czym się różnią?', ['true usuwa zadanie z listy, false nie', 'false przerywa, true czeka', 'true przerywa też zadanie, które już trwa', 'Niczym, parametr jest ignorowany'], 'Przy false trwające zadanie dokończy pracę, a zatrzymane zostanie tylko takie, które jeszcze nie ruszyło.'),
    25: Q('B', 'Wątek czeka na wejście do synchronized. Czy interrupt() go obudzi?', ['Tak, dostanie InterruptedException', 'Nie, czeka dalej, a znacznik tylko się ustawi', 'Tak, wejdzie bez blokady', 'Nie, i znacznik też się nie ustawi'], 'Gdy musisz móc zrezygnować, użyj ReentrantLock i lockInterruptibly().'),
    26: Q('D', 'Które czekanie na ReentrantLock da się przerwać?', ['lock()', 'unlock()', 'Każde, wszystkie działają tak samo', 'lockInterruptibly()'], 'Zwykły lock() czeka mimo prośby. Także tryLock z limitem reaguje na przerwanie.'),
    27: Q('D', 'W retry jest catch (Exception e) { spróbuj jeszcze raz; }. Co z anulowaniem?', ['Działa, bo przerwanie to błąd systemu', 'Działa po ostatniej próbie sieciowej', 'Nie da się go skompilować', 'Nie działa, przerwanie wygląda jak nieudana próba'], 'InterruptedException jest rodzajem Exception. Złap go osobno, wcześniej, i zakończ pętlę.'),
    28: Q('D', 'Czemu nie przerywać wątku z cudzej puli?', ['Bo Java na to nie pozwala', 'Bo wątki puli nie mają znacznika', 'Bo pula od razu się zamknie', 'Bo może już robić inne zadanie'], 'Wątki są używane wielokrotnie. Bezpieczny sposób to cancel(true) na swoim Future.'),
    29: Q('B', 'Kto powinien wywoływać interrupt() na wątku?', ['Dowolny kod, który go zobaczy', 'Ten, kto go uruchomił i zna jego zadanie', 'Tylko system operacyjny', 'Zawsze sam ten wątek'], 'Właściciel wie, co znaczy przerwanie i kiedy jest bezpieczne.'),
    30: Q('D', 'Co wypisze:', ['true', 'wyspany true', 'nic', 'false'], 'Pętla sprawdza znacznik, więc wątek kończy zaraz po prośbie i już nie żyje.', M('', 'Thread worker = new Thread(() -> {\n    while (!Thread.currentThread().isInterrupted()) Thread.onSpinWait();\n});\nworker.start();\nworker.interrupt();\nworker.join();\nSystem.out.println(worker.isAlive());')),
    31: Q('B', 'Pole volatile boolean stop zamiast interrupt(). Kiedy to nie wystarczy?', ['Gdy wątek liczy w krótkiej pętli', 'Gdy wątek śpi godzinę lub czeka w take()', 'Gdy pole ma długą nazwę', 'Gdy program ma dwa wątki'], 'Pole samo nikogo nie budzi. Wątek zobaczy je dopiero po przebudzeniu.'),
    32: Q('D', 'Cudza biblioteka połyka przerwanie. Jak mimo to zatrzymać swój wątek?', ['Wywołać interrupt() dwa razy', 'Użyć Thread.stop()', 'Usunąć catch z biblioteki', 'Dodać własne pole volatile i sprawdzać je w pętli'], 'Przerwanie obudzi bibliotekę, a pola nikt nie skasuje. Oba razem działają pewnie.'),
    33: Q('A', 'Wątek A czeka na B przez join(). Przerywasz A. Co z B?', ['Pracuje dalej', 'Też zostaje przerwany', 'Zaczyna od początku', 'Czeka teraz na A'], 'Prośba dotyczy jednego wątku. Jeśli B ma skończyć, przerwij je osobno.'),
    34: Q('B', 'Przerywasz wątek, który już się skończył. Co się stanie?', ['Wątek ruszy od nowa', 'Nic złego', 'Dostaniesz IllegalThreadStateException', 'Przerwany zostanie następny wątek z puli'], 'Nie trzeba wcześniej sprawdzać isAlive(). Taka kontrola i tak mogłaby się zdezaktualizować.'),
    35: Q('A', 'Eksport do pliku został przerwany w połowie. Gdzie usunąć niepełny plik?', ['W finally, gdy eksport nie jest kompletny', 'W metodzie main przy starcie', 'Nigdzie, Java usunie go sama', 'W wątku, który wywołał interrupt()'], 'finally wykona się niezależnie od powodu: przerwania, błędu dysku czy zwykłego return.'),
    36: Q('B', 'Co wypisze:', ['A C', 'A B C', 'B C', 'A B'], 'Wyjątek przeskakuje do catch, potem zawsze wykonuje się finally.', M('', 'Thread.currentThread().interrupt();\ntry {\n    System.out.print("A ");\n    Thread.sleep(100);\n    System.out.print("X ");\n} catch (InterruptedException e) {\n    System.out.print("B ");\n} finally {\n    System.out.println("C");\n}')),
    37: Q('A', 'Zatrzymujesz 10 wątków, a każdy sprząta 1 s. Jak zrobić to szybko?', ['Przerwać wszystkie, potem czekać na wszystkie', 'Przerwać i czekać po jednym', 'Czekać na wszystkie, potem przerwać', 'Przerwać tylko pierwszy'], 'Sprzątają równocześnie, więc całość trwa około sekundy zamiast dziesięciu.'),
    38: Q('D', 'thread.join(0) po interrupt(). Jak długo poczeka?', ['Wcale', 'Jedną milisekundę', 'Aż minie domyślna minuta', 'Do końca wątku, choćby bez końca'], 'Zero znaczy „bez limitu”. Uważaj, gdy limit wychodzi Ci z odejmowania.'),
    39: Q('A', 'Zadanie nie reaguje na przerwanie. Co pokaże, gdzie utknęło?', ['thread.getStackTrace() albo jstack', 'thread.getName()', 'thread.isInterrupted()', 'thread.getPriority()'], 'Zobaczysz konkretną linię, np. odczyt z sieci albo pętlę bez sprawdzania znacznika.'),
    40: Q('C', 'Zwykły wątek czeka na dane z gniazda sieciowego (socket.read). Czy interrupt() go obudzi?', ['Tak, zawsze', 'Tak, po sekundzie', 'Nie, trzeba np. zamknąć gniazdo lub ustawić limit', 'Nie, trzeba uśpić main'], 'Klasyczne wejście i wyjście nie sprawdza znacznika. socket.close() kończy odczyt wyjątkiem.'),
    41: Q('A', 'Co wypisze:', ['true', 'false', 'przerwany', 'nic'], 'Metoda przywróciła znacznik, więc wywołujący wciąż widzi prośbę.', M('static void pause() {\n    try {\n        Thread.sleep(100);\n    } catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n    }\n}', 'Thread.currentThread().interrupt();\npause();\nSystem.out.println(Thread.currentThread().isInterrupted());')),
    42: Q('C', 'Zadanie w puli skończyło pracę z ustawionym znacznikiem. Czy następne zadanie zacznie przerwane?', ['Tak, i od razu się skończy', 'Tak, ale tylko przy execute()', 'Nie, pula czyści znacznik między zadaniami', 'Nie, bo pula zawsze tworzy nowy wątek'], 'W swoim zadaniu możesz więc spokojnie przywrócić znacznik.'),
    43: Q('A', 'Które zadanie najlepiej znosi przerwanie w dowolnej chwili?', ['Takie, które zapisuje wynik dopiero na końcu', 'Takie, które co krok zmienia dwa pliki', 'Takie, które połyka wyjątki', 'Takie, które trzyma blokadę przez cały czas'], 'Do ostatniego kroku nic nie jest zmienione, więc wystarczy wyrzucić robocze dane.'),
    44: Q('B', 'Przerwanie przyszło między pobraniem a wpłatą pieniędzy. Co powinien zrobić kod?', ['Wyjść natychmiast', 'Dokończyć przelew i dopiero wtedy wyjść', 'Pobrać pieniądze jeszcze raz', 'Uśpić wątek do rana'], 'To przewaga prośby nad zabiciem: sam wybierasz bezpieczne miejsce na wyjście.'),
    45: Q('A', 'Czemu shutdownNow() nie obiecuje, że zadania się skończą?', ['Tylko je przerywa, a one mogą nie słuchać', 'Działa dopiero po godzinie', 'Przerywa wyłącznie main', 'Najpierw kończy zadania z kolejki'], 'Po nim zawsze wywołaj awaitTermination() z limitem i sprawdź wynik.'),
    46: Q('B', 'Co wypisze:', ['0', '2', '1', 'nic, utknie'], 'Element trzeci nie wszedł do pełnej kolejki, a dwa pierwsze zostały.', M('', 'BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(2);\nThread producer = new Thread(() -> {\n    try {\n        for (int i = 0; i < 10; i++) queue.put(i);\n    } catch (InterruptedException e) {\n        // koniec\n    }\n});\nproducer.start();\nThread.sleep(200);\nproducer.interrupt();\nproducer.join();\nSystem.out.println(queue.size());')),
    47: Q('C', 'Runnable.run() nie pozwala na throws InterruptedException. Co z tego wynika?', ['W Runnable nie wolno spać', 'Kompilator doda throws sam', 'Wyjątek trzeba obsłużyć w środku', 'Trzeba użyć Thread.stop()'], 'Zwykle obejmujesz całą pętlę blokiem try i po wyjątku kończysz run(). Callable pozwala go rzucić.'),
    48: Q('B', 'Co zapisać w logu, gdy zadanie zakończyło się przez przerwanie?', ['Błąd krytyczny ze stosem', 'Zwykłą informację: anulowano, zrobiono 120 z 500', 'Nic, to nie ma znaczenia', 'Hasło użytkownika, który anulował'], 'To oczekiwane zakończenie, a nie awaria. Fałszywe alarmy zasłaniają prawdziwe.'),
    49: Q('C', 'Thread.sleep(50) w pętli czekającej na plik. Jaki jest dodatkowy zysk poza oszczędzaniem procesora?', ['Plik pojawi się szybciej', 'Pętla nie potrzebuje warunku', 'Pętla reaguje na przerwanie', 'Wątek dostaje wyższy priorytet'], 'Pusta pętla zajęłaby rdzeń i nie usłyszała prośby.'),
    50: Q('B', 'Jak często sprawdzać znacznik w pętli z szybkimi krokami?', ['Tylko na początku pracy', 'Co kilkaset lub kilka tysięcy kroków', 'Raz na minutę', 'Po zakończeniu pętli'], 'Liczy się czas reakcji: człowiek nie zauważy 50 ms opóźnienia.'),
    51: Q('D', 'Przycisk „Anuluj” wywołuje future.cancel(true), a zadanie działa dalej. Najczęstsza przyczyna?', ['Zła wersja przycisku', 'Za mała pamięć', 'Zbyt wiele wątków w puli', 'Kod zadania ignoruje przerwanie'], 'Szukaj pustych catch i długich pętli bez sprawdzania znacznika.'),
    52: Q('C', 'Co wypisze:', ['false', 'przerwany', 'true', 'nic'], 'cancel(true) oznacza Future jako anulowany od razu, niezależnie od kodu zadania.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nFuture<?> future = pool.submit(() -> {\n    Thread.sleep(5000);\n    return 1;\n});\nfuture.cancel(true);\nSystem.out.println(future.isCancelled());\npool.shutdown();')),
    53: Q('B', 'future.isDone() zwraca true zaraz po cancel(true). Czy wątek na pewno skończył?', ['Tak, isDone() na to czeka', 'Nie, mógł jeszcze nie zareagować', 'Tak, bo wątek usunięto', 'Nie, bo cancel() uruchamia go ponownie'], 'Future opisuje wynik, a nie wątek. Na wątki czeka awaitTermination() puli.'),
    54: Q('C', 'Czy przerwanie wątku zwalnia trzymaną przez niego blokadę ReentrantLock?', ['Tak, od razu', 'Tak, po sekundzie', 'Nie, trzeba unlock() w finally', 'Nie, blokada przepada na zawsze'], 'Dlatego finally jest tak ważne: wyjątek przerwania może wyjść ze środka pracy.'),
    55: Q('B', 'A blokada synchronized, gdy z bloku wychodzi InterruptedException?', ['Zostaje zajęta', 'Zwalnia się sama', 'Zwolni ją main', 'Trzeba wywołać notify()'], 'Wyjście z bloku, także wyjątkiem, zawsze oddaje blokadę.'),
    56: Q('C', 'Pętla wewnętrzna używa Thread.interrupted(), a zewnętrzna isInterrupted(). Co po przerwaniu?', ['Obie skończą', 'Żadna nie skończy', 'Skończy tylko wewnętrzna', 'Skończy tylko zewnętrzna'], 'Wewnętrzna skasowała znacznik. Zewnętrzna zacznie następną rundę, jakby nic się nie stało.'),
    57: Q('A', 'Kiedy Thread.interrupted() jest dobrym wyborem?', ['Tuż przed rzuceniem InterruptedException', 'W warunku każdej pętli', 'Przy sprawdzaniu cudzego wątku', 'Zamiast interrupt()'], 'Zasada Javy: gdy leci wyjątek, znacznik jest czysty. Tak działają też sleep() i take().'),
    58: Q('D', 'Co wypisze:', ['przerwany', 'false', 'nic, będzie czekać', 'true'], 'tryLock() bez limitu nie czeka, więc nie zagląda do znacznika i bierze wolną blokadę.', M('', 'Thread.currentThread().interrupt();\nReentrantLock lock = new ReentrantLock();\nSystem.out.println(lock.tryLock());')),
    59: Q('C', 'CompletableFuture.cancel(true): co z wątkiem, który liczy?', ['Dostanie InterruptedException', 'Zostanie zabity', 'Nikt go nie przerwie', 'Zwolni do połowy prędkości'], 'Anulowany jest tylko wynik, a obliczenia trwają. Gdy potrzebujesz przerwania, użyj Future z puli.'),
    60: Q('C', 'Zamykasz pulę metodą shutdown(). Czy trwające zadania dostaną przerwanie?', ['Tak, wszystkie', 'Tak, ale tylko najdłuższe', 'Nie, mogą spokojnie skończyć', 'Nie, zostaną usunięte bez śladu'], 'shutdown() tylko przestaje przyjmować nowe. Przerywa dopiero shutdownNow().'),
    61: Q('D', 'W jakiej kolejności zamykać serwer?', ['shutdownNow(), potem shutdown()', 'Od razu wyłączyć proces', 'Przerwać wszystko, potem przyjąć ostatnie zadania', 'Przestać przyjmować, poczekać, potem przerwać'], 'Większość zadań skończy normalnie, a przerywasz tylko te, które nie zdążyły.'),
    62: Q('A', 'Czekasz w awaitTermination() i ktoś przerywa Ciebie. Co zrobić?', ['shutdownNow() i przywrócić własny znacznik', 'Czekać od nowa bez limitu', 'Zignorować, bo pula i tak się zamyka', 'Wznowić przyjmowanie zadań'], 'Ktoś chce, żebyś skończył szybciej, więc przyspiesz zamykanie i nie gub prośby.'),
    63: Q('A', 'Co wypisze:', ['przerwany 0', 'przerwany 100', 'koniec 100', 'koniec 0'], 'Znacznik był ustawiony przed pętlą, więc pierwszy sleep() rzuca wyjątek, zanim licznik wzrośnie.', M('', 'Thread.currentThread().interrupt();\nint done = 0;\ntry {\n    for (int i = 0; i < 100; i++) {\n        Thread.sleep(1);\n        done++;\n    }\n    System.out.println("koniec " + done);\n} catch (InterruptedException e) {\n    System.out.println("przerwany " + done);\n}')),
    64: Q('A', 'Serwer dostaje od systemu sygnał zamknięcia (SIGTERM). Gdzie wpiąć sprzątanie?', ['Runtime.getRuntime().addShutdownHook()', 'W konstruktorze każdej klasy', 'W Thread.sleep()', 'W bloku static klasy Main'], 'Ma mało czasu: Kubernetes domyślnie zabija program po 30 sekundach.'),
    65: Q('C', 'Kiedy sprzątanie z addShutdownHook() się nie wykona?', ['Gdy main skończy normalnie', 'Gdy użytkownik naciśnie Ctrl+C', 'Gdy proces zabito przez kill -9', 'Gdy wywołano System.exit(0)'], 'Taki proces znika bez uprzedzenia. Ważne dane zapisuj na bieżąco.'),
    66: Q('D', 'Przerwałeś zadanie, które wysyłało 100 maili. Co jest potrzebne, by bezpiecznie dokończyć jutro?', ['Wysłanie wszystkich od początku', 'Większa pula wątków', 'Usunięcie listy adresów', 'Zapis, które już wysłano'], 'Bez niego część osób dostanie maila dwa razy albo wcale.'),
    67: Q('A', 'Limit czasu przez przerwanie: zadanie skończyło tuż przed limitem, a strażnik przerwał chwilę później. Co grozi?', ['Przerwana zostanie następna, niewinna praca', 'Nic, znacznik sam zniknie', 'Zadanie wykona się dwa razy', 'Strażnik zostanie przerwany'], 'Znacznik zostaje w wątku. Strażnik musi sprawdzić pod wspólną blokadą, czy zadanie jeszcze trwa.'),
    68: Q('D', 'Które rozwiązanie limitu czasu jest najprostsze w zwykłym kodzie?', ['Własny strażnik i dwa wątki', 'Thread.stop() po sekundzie', 'Pętla licząca milisekundy', 'future.get(1, SECONDS), a po wyjątku cancel(true)'], 'get() z limitem tylko przestaje czekać. Zadanie zatrzyma dopiero cancel(true).'),
    69: Q('A', 'Po TimeoutException z future.get() nic więcej nie robisz. Co z zadaniem?', ['Pracuje dalej i zajmuje wątek', 'Samo się przerywa', 'Wraca do kolejki', 'Kończy się z wynikiem null'], 'Po serii takich zadań pula może się zapchać. Dodaj cancel(true).'),
    70: Q('A', 'Co wypisze:', ['przerwany', 'wartość', 'null', 'nic, utknie'], 'join() sprawdza znacznik na wejściu tak samo jak sleep().', M('', 'Thread.currentThread().interrupt();\nThread other = new Thread(() -> { });\nother.start();\ntry {\n    other.join(5000);\n    System.out.println("wartość");\n} catch (InterruptedException e) {\n    System.out.println("przerwany");\n}')),
    71: Q('B', 'Czy przerwanie ma sens dla wątku wirtualnego?', ['Nie, takich wątków nie da się przerwać', 'Tak, działa tak samo', 'Tak, ale trzeba nadać mu nazwę', 'Nie, kończą się zawsze po sekundzie'], 'sleep(), take() i lockInterruptibly() reagują tak jak w zwykłych wątkach.'),
    72: Q('A', 'Program przy zamykaniu wisi 10 minut. Który kod jest podejrzany?', ['Pętla z pustym catch (InterruptedException e)', 'Metoda z throws InterruptedException', 'Pętla z warunkiem !isInterrupted()', 'finally z zamknięciem pliku'], 'Wątek nie wie, że ma skończyć, a nie jest demonem, więc trzyma cały program.'),
    73: Q('D', 'InterruptedException zamieniasz na RuntimeException i rzucasz dalej. O czym nie zapomnieć?', ['O zmianie nazwy wątku', 'O podwójnym rzuceniu', 'O System.exit(1)', 'O przywróceniu znacznika przed rzuceniem'], 'Kod wyżej może złapać wyjątek ogólnie i pracować dalej. Znacznik powie mu prawdę.'),
    74: Q('D', 'Test ma sprawdzić, że zadanie reaguje na przerwanie. Co jest konieczne?', ['Uruchomienie go w main', 'Wyłączenie wszystkich logów', 'Pomiar zużycia pamięci', 'Limit czekania, by głuche zadanie nie zawiesiło testów'], 'join(500) i sprawdzenie isAlive(). Wątek ustaw jako demona.'),
    75: Q('A', 'Zadanie skończyło się w 10 ms, a test przerywa je po 50 ms. Co udowodnił test?', ['Nic, przerwanie przyszło po fakcie', 'Że zadanie reaguje', 'Że zadanie jest głuche', 'Że przerwanie działa wstecz'], 'Najpierw upewnij się, że zadanie w chwili przerwania jeszcze trwa.'),
    76: Q('D', 'LockSupport.park() po przerwaniu:', ['Rzuca InterruptedException', 'Czeka dalej do unpark()', 'Kończy wątek bez śladu', 'Po prostu wraca i zostawia znacznik'], 'Kto używa park(), musi sam sprawdzić powód pobudki. Na co dzień wybieraj gotowe klasy.'),
    77: Q('C', 'Co wypisze:', ['true', 'przerwany', 'false', 'nic, utknie'], 'Main przestaje czekać po limicie, a wątek jest głuchy na prośbę. Znacznik jest ustawiony, ale nikt go nie czyta.', M('static volatile boolean stop;', 'Thread deaf = new Thread(() -> {\n    while (!stop) Thread.onSpinWait();\n});\ndeaf.start();\ndeaf.interrupt();\ndeaf.join(100);\nSystem.out.println(!deaf.isAlive());\nstop = true;')),
    78: Q('D', 'Zadanie składa się z 5 etapów po 2 s zwykłych obliczeń. Najmniejsza zmiana, by dało się je anulować?', ['Przepisać je na 5 wątków', 'Dodać sleep(1) na końcu', 'Zwiększyć priorytet', 'Sprawdzać znacznik między etapami'], 'Reakcja nastąpi najpóźniej po 2 s i w bezpiecznym miejscu.'),
    79: Q('C', 'Przerwano wątek, który właśnie wysyła zapytanie do bazy przez zwykły sterownik JDBC. Czego się spodziewać?', ['Baza natychmiast cofnie zmiany', 'Zawsze poleci InterruptedException', 'Często zapytanie dobiegnie do końca', 'Połączenie zmieni właściciela'], 'Zależy to od sterownika. Pewniejszy jest limit: statement.setQueryTimeout(10).'),
    80: Q('A', 'W kodzie: catch (InterruptedException e) { throw new RuntimeException(e); }. Lepiej niż pusty catch?', ['Tak, bo praca się kończy, a przyczyna jest widoczna', 'Nie, pusty jest bezpieczniejszy', 'Nie, bo to się nie skompiluje', 'Tak, bo wątek ruszy od nowa'], 'Brakuje tylko przywrócenia znacznika przed throw.'),
    81: Q('B', 'Konsument po przerwaniu ma w ręku pobrane zamówienie. Co zrobić?', ['Wyjść i o nim zapomnieć', 'Dokończyć je albo oddać do kolejki', 'Wywołać take() jeszcze raz', 'Zamknąć kolejkę'], 'Element nie jest już w kolejce, więc odpowiada za niego ten wątek.'),
    82: Q('C', 'Czym interrupt() różni się od znaku końca (poison pill) w kolejce?', ['Niczym', 'Znak końca działa tylko w main', 'Nie czeka, aż kolejka się opróżni', 'Przerwanie wymaga większej kolejki'], 'Znak końca oznacza „dokończ wszystko i wyjdź”, a przerwanie „kończ jak najszybciej”.'),
    83: Q('C', 'Co wypisze:', ['1', '0', '3', '5'], 'Przerwanie przychodzi w pierwszym kroku i jest połykane, więc pętla robi wszystkie trzy.', M('', 'Thread.currentThread().interrupt();\nint steps = 0;\ndo {\n    try {\n        Thread.sleep(1);\n    } catch (InterruptedException e) {\n        // połknięte\n    }\n    steps++;\n} while (steps < 3 && !Thread.currentThread().isInterrupted());\nSystem.out.println(steps);')),
    84: Q('A', 'Zadanie z harmonogramu zostało przerwane przez shutdownNow(). Co z następnymi uruchomieniami?', ['Nie będzie ich', 'Ruszą po minucie', 'Ruszą dwa naraz', 'Przejmie je wątek main'], 'Harmonogram jest zamknięty. Zadanie powinno tylko szybko posprzątać i wyjść.'),
    85: Q('B', 'Dwie osoby naraz wywołują interrupt() na tym samym wątku. Ile próśb zobaczy?', ['Zawsze dwie', 'Znacznik jest jeden, więc często jedną', 'Żadnej, bo się znoszą', 'Tyle, ile jest rdzeni'], 'To nie licznik ani kolejka. Nie buduj na przerwaniach przekazywania wiadomości.'),
    86: Q('C', 'Ktoś używa interrupt(), by powiedzieć wątkowi „są nowe dane”. Co odpowiesz?', ['Świetnie, to najszybszy sposób', 'Trzeba przerywać dwa razy', 'Do tego służy kolejka, przerwanie znaczy „kończ”', 'Trzeba dodać Thread.stop()'], 'Biblioteki uznają przerwanie za prośbę o koniec i przestaną pracować.'),
    87: Q('C', 'Która sygnatura mówi wywołującemu: „tę metodę można anulować”?', ['void load()', 'boolean load()', 'void load() throws InterruptedException', 'void load() throws RuntimeException'], 'Kompilator dopilnuje, by każdy, kto ją woła, pomyślał o przerwaniu.'),
    88: Q('C', 'Kucharz ze słuchawkami z przykładu o pukaniu to wątek, który:', ['śpi w sleep()', 'czeka w take()', 'liczy i nie sprawdza znacznika', 'już się zakończył'], 'Pukanie było, ale nikt go nie usłyszał. Dwa pierwsze wątki obudzi wyjątek.'),
    89: Q('C', 'Strumień równoległy liczy w puli wspólnej. Czy przerwanie wątku, który go uruchomił, zatrzyma obliczenia?', ['Tak, wszystkie części', 'Tak, po bieżącym elemencie', 'Nie, trzeba innego podejścia, np. puli i cancel', 'Nie, bo strumień działa po zakończeniu main'], 'Strumienie nie sprawdzają znacznika. Długie, anulowalne prace dziel na zadania samemu.'),
    90: Q('A', 'Co wypisze:', ['3', '5', '0', '2'], 'shutdownNow() zwraca zadania, które nie ruszyły: 5 minus 2 trwające.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(2);\nfor (int i = 0; i < 5; i++) {\n    pool.submit(() -> {\n        Thread.sleep(5000);\n        return null;\n    });\n}\nThread.sleep(100);\nSystem.out.println(pool.shutdownNow().size());')),
    91: Q('D', 'Pętla główna wątku złapała InterruptedException poza while. Czy musi przywracać znacznik?', ['Tak, inaczej program się zawiesi', 'Tak, dwa razy', 'Nie, bo znacznik nadal jest ustawiony', 'Zwykle nie, bo zaraz i tak kończy'], 'Nikt wyżej już nie czeka na tę wiadomość. Przywrócenie jednak nie szkodzi.'),
    92: Q('D', 'Ile czasu powinno zająć sprzątanie po przerwaniu?', ['Tyle, ile cała praca', 'Dokładnie sekundę', 'Dowolnie długo', 'Jak najmniej, bo ktoś na nie czeka'], 'Zamykający ma zwykle limit. Kto go przekroczy, zostanie ucięty bez pytania.'),
    93: Q('A', 'W finally wołasz queue.put(ostatni), a znacznik jest ustawiony. Co się stanie?', ['put() od razu rzuci InterruptedException', 'put() zaczeka na miejsce', 'put() zadziała, bo finally ma pierwszeństwo', 'Kolejka się zamknie'], 'W sprzątaniu użyj offer(), które nie czeka, albo wyczyść znacznik i na końcu go przywróć.'),
    94: Q('B', 'Czemu nowe zadanie warto od razu pisać tak, by reagowało na przerwanie?', ['Bo inaczej się nie skompiluje', 'Bo ktoś kiedyś będzie je musiał zatrzymać', 'Bo działa wtedy dwa razy szybciej', 'Bo pula odrzuca inne zadania'], 'Każdy program kiedyś się zamyka. Dopisywanie tego po awarii jest dużo trudniejsze.'),
    95: Q('C', 'Zadanie czeka na zewnętrzny program: process.waitFor(). Przerwano je. Co z tamtym programem?', ['Też się skończy', 'Zostanie wstrzymany', 'Działa dalej, trzeba wywołać process.destroy()', 'Przejmie go main'], 'Przerwanie kończy tylko czekanie. Procesy posprzątaj sam w catch lub finally.'),
    96: Q('B', 'Co wypisze:', ['0', '1', '2', 'różnie'], 'Prośba dociera w pierwszym sleep(), a throws wyprowadza z obu metod naraz.', M('static int entered;\n\nstatic void step() throws InterruptedException {\n    entered++;\n    Thread.sleep(10);\n}\n\nstatic void all() throws InterruptedException {\n    step();\n    step();\n}', 'Thread.currentThread().interrupt();\ntry {\n    all();\n} catch (InterruptedException e) {\n    System.out.println(entered);\n}')),
    97: Q('C', 'Recenzja: // nie powinno się zdarzyć w catch (InterruptedException e). Co powiesz?', ['Zgoda, przerwań się nie używa', 'Trzeba usunąć cały try', 'Zdarzy się przy zamykaniu programu', 'Trzeba dodać drugi taki komentarz'], 'shutdownNow() i cancel(true) przerywają wątki na co dzień. Dopisz obsługę.'),
    98: Q('D', 'Która lista metod w całości reaguje na przerwanie?', ['lock(), sleep(), println()', 'synchronized, wait(), take()', 'offer(), get(), size()', 'sleep(), wait(), take()'], 'lock() i wejście do synchronized czekają mimo prośby, a println() i size() nie czekają wcale.'),
    99: Q('B', 'Masz zatrzymać wątek. Jaki jest pierwszy krok?', ['Thread.stop()', 'interrupt() i join() z limitem', 'System.exit(0)', 'setPriority(1)'], 'Gdy nie skończy w limicie, zapisz w logu jego stos i popraw kod zadania.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Przerwanie zatrzymuje każdy wątek', 'Wyjątek przerwania można bezpiecznie pominąć', 'Znacznik ustawia się tylko w main', 'Przerwanie to prośba, której nie wolno zgubić'], 'Przekaż ją przez throws, przywróć znacznik albo zakończ pracę.'),
  },
  grafiki: [
    { plik: 'q-reakcja', pytania: [6, 8, 25, 40, 98], svg: ['warstwy', { title: 'Co robi wątek, gdy przychodzi interrupt()?',
      alt: 'sleep, wait, join, take: wyjątek. Obliczenia, lock i synchronized: tylko znacznik.',
      rows: [{ name: 'sleep, wait, join, take', desc: 'budzi się z InterruptedException', tag: 'od razu', tone: 'ok' }, { name: 'obliczenia', desc: 'liczy dalej, chyba że sam sprawdza', tag: 'zależy od kodu', tone: 'host' }, { name: 'lock, synchronized', desc: 'czeka dalej na blokadę', tag: 'nie reaguje', tone: 'no' }, { name: 'odczyt z gniazda', desc: 'zwykły wątek czeka na dane', tag: 'nie reaguje', tone: 'no' }], note: 'Znacznik ustawia się zawsze. Pytanie, czy ktoś go przeczyta.' }] },
    { plik: 'q-polkniecie', pytania: [7, 18, 72], svg: ['przeplyw', { title: 'Jak ginie prośba o zakończenie',
      alt: 'interrupt ustawia znacznik, sleep rzuca wyjątek i kasuje go, pusty catch, pętla widzi false i działa dalej.',
      steps: [{ code: 'interrupt()', lines: ['znacznik', 'true'], tone: 'net' }, { code: 'sleep()', lines: ['wyjątek,', 'znacznik false'], tone: 'host' }, { code: 'catch { }', lines: ['nic nie', 'robi'], tone: 'no' }, { code: 'while', lines: ['widzi false,', 'działa dalej'], tone: 'no' }],
      note: 'Wystarczy try wokół całej pętli albo przywrócenie znacznika.' }] },
    { plik: 'q-zamykanie', pytania: [22, 45, 60, 61], svg: ['przeplyw', { title: 'Zamykanie puli krok po kroku',
      alt: 'shutdown, awaitTermination, shutdownNow, znowu awaitTermination.',
      steps: [{ code: 'shutdown()', lines: ['nowych nie', 'przyjmuje'], tone: 'net' }, { code: 'czekaj', lines: ['większość', 'zdąży'], tone: 'ok' }, { code: 'shutdownNow()', lines: ['przerywa', 'resztę'], tone: 'host' }, { code: 'czekaj', lines: ['daj im', 'posprzątać'], tone: 'ok' }],
      note: 'Gdy po drugim czekaniu ktoś dalej działa, zapisz to w logu: jego kod nie słucha.' }] },
    { plik: 'q-catch', pytania: [5, 10, 47, 91], svg: ['warstwy', { title: 'Złapałem InterruptedException. Co teraz?',
      alt: 'Możesz rzucić: throws. Nie możesz: przywróć znacznik. Główna pętla: posprzątaj i wyjdź.',
      rows: [{ name: 'mogę dopisać throws', desc: 'nie łap wcale, niech decyduje wywołujący', tag: 'najlepiej', tone: 'ok' }, { name: 'nie mogę', desc: 'ustaw znacznik od nowa i zakończ metodę', tag: 'dobrze', tone: 'net' }, { name: 'to mój wątek', desc: 'posprzątaj i wyjdź z run()', tag: 'dobrze', tone: 'net' }, { name: 'pusty catch', desc: 'nikt się nie dowie o prośbie', tag: 'źle', tone: 'no' }], note: 'Zasada jest jedna: informacja o przerwaniu nie może zniknąć.' }] },
    { plik: 'q-kolejnosc', pytania: [37], svg: ['warstwy', { title: '10 wątków, każdy sprząta 1 sekundę',
      alt: 'Po jednym: 10 sekund. Najpierw przerwij wszystkie: około 1 sekundy.',
      rows: [{ name: 'po jednym', desc: 'przerwij, czekaj, przerwij, czekaj…', tag: '10 s', tone: 'no' }, { name: 'wszystkie naraz', desc: 'przerwij wszystkie, potem czekaj', tag: 'około 1 s', tone: 'ok' }], note: 'Dwie osobne pętle: pierwsza z interrupt(), druga z join() i wspólnym limitem.' }] },
  ],
};
