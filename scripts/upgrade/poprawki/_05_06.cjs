// 05/06 Cykl życia i stany wątku
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const SLEEP = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}`;
const S = SLEEP + '\n\n';
const AWAIT = `static void await(Object lock) {
    synchronized (lock) {
        try {
            lock.wait();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program stoi i nic nie robi. Dlaczego? Odpowiedź dają stany wątków. Poznasz sześć stanów i nauczysz się z nich czytać, na co czeka wątek.' },
    { naglowek: 'Czym jest Thread.State — i czym NIE jest', nowyNaglowek: 'Sześć stanów', tekst: '`thread.getState()` zwraca jeden z sześciu stanów:\n- `NEW`: utworzony, przed `start()`,\n- `RUNNABLE`: pracuje albo czeka na wolny rdzeń,\n- `BLOCKED`: czeka na wejście do zajętego bloku `synchronized`,\n- `WAITING`: czeka na innego bez limitu czasu,\n- `TIMED_WAITING`: czeka z limitem czasu,\n- `TERMINATED`: skończył.' },
    { naglowek: 'Stany wątku jako etapy podróży pociągu', nowyNaglowek: 'Kucharz w kuchni', tekst: '`NEW` to kucharz przed zmianą, a `RUNNABLE` kucharz przy pracy. `BLOCKED` stoi pod drzwiami zajętej chłodni. `WAITING` czeka, aż kelner go zawoła. `TIMED_WAITING` ustawił minutnik. `TERMINATED` poszedł do domu i już dziś nie wróci.' },
    { naglowek: 'Diagram przejść między stanami', nowyNaglowek: 'Co zmienia stan?', tekst: 'Wątek może wiele razy przechodzić od pracy do czekania i z powrotem. Do `NEW` nie wraca nigdy:', kod: `new Thread(task)               NEW
start()                        RUNNABLE
wejście do zajętego bloku      BLOCKED
wait(), join()                 WAITING
sleep(100), join(100)          TIMED_WAITING
koniec run() albo wyjątek      TERMINATED`, grafika: { plik: 'stany', svg: ['warstwy', { title: 'Na co czeka wątek?',
      alt: 'RUNNABLE na nic lub rdzeń, BLOCKED na blokadę, WAITING na sygnał, TIMED_WAITING na sygnał lub czas.',
      rows: [{ name: 'RUNNABLE', desc: 'pracuje albo czeka na wolny rdzeń', tag: 'działa', tone: 'ok' }, { name: 'BLOCKED', desc: 'aż inny wątek wyjdzie z synchronized', tag: 'blokada', tone: 'no' }, { name: 'WAITING', desc: 'aż ktoś go obudzi: notify(), koniec wątku', tag: 'sygnał', tone: 'vio' }, { name: 'TIMED_WAITING', desc: 'aż minie czas albo przyjdzie sygnał', tag: 'zegar', tone: 'host' }], note: 'Trzy ostatnie nie zajmują procesora.' }] } },
    { naglowek: 'NEW i RUNNABLE', nowyNaglowek: 'Od początku do końca', tekst: 'Pętla `while` udaje pracę, a `sleep()` w `main` daje wątkowi czas na start:', kod: `long end = System.nanoTime() + 300_000_000L;
Thread worker = new Thread(() -> {
    while (System.nanoTime() < end) { } // liczy przez 0,3 s
});
System.out.println(worker.getState()); // NEW
worker.start();
Thread.sleep(50);
System.out.println(worker.getState()); // RUNNABLE
worker.join();
System.out.println(worker.getState()); // TERMINATED` },
    { naglowek: 'Praktyczny przypadek: BLOCKED przy rywalizacji o monitor', nowyNaglowek: 'Praktyka: zajęta blokada', tekst: 'Pierwszy wątek śpi z blokadą, a drugi stoi pod drzwiami. Zwróć uwagę, że mają różne stany:', kod: `Object lock = new Object();
Runnable task = () -> {
    synchronized (lock) {
        sleep(400); // własna metoda z try-catch
    }
};
Thread first = new Thread(task);
Thread second = new Thread(task);
first.start();
Thread.sleep(50);
second.start();
Thread.sleep(50);
System.out.println(first.getState());  // TIMED_WAITING
System.out.println(second.getState()); // BLOCKED` },
    { naglowek: 'Co dzieje się przy przejściu WAITING -> RUNNABLE', nowyNaglowek: 'wait() i notify()', tekst: '1. Wątek w bloku `synchronized` wywołuje `lock.wait()`. Oddaje blokadę i zasypia: `WAITING`.\n2. Inny wątek wchodzi do bloku na tym samym obiekcie i woła `lock.notify()`.\n3. Obudzony wątek musi odzyskać blokadę. Dopóki jest zajęta, ma stan `BLOCKED`.\n4. Gdy ją dostanie, idzie dalej od linii po `wait()`.\n\nSzczegóły `wait()` są w osobnej lekcji.', grafika: { plik: 'notify', svg: ['przeplyw', { title: 'Od wait() do dalszej pracy',
      alt: 'wait oddaje blokadę i WAITING, notify budzi, BLOCKED czeka na blokadę, RUNNABLE pracuje dalej.',
      steps: [{ code: 'lock.wait()', lines: ['WAITING,', 'oddaje blokadę'], tone: 'vio' }, { code: 'notify()', lines: ['inny wątek', 'ma blokadę'], tone: 'net' }, { code: 'obudzony', lines: ['BLOCKED,', 'czeka na nią'], tone: 'no' }, { code: 'ma blokadę', lines: ['RUNNABLE,', 'idzie dalej'], tone: 'ok' }],
      note: 'sleep() działa inaczej: nie oddaje blokady.' }] } },
    { naglowek: 'TIMED_WAITING ma wiele źródeł', nowyNaglowek: 'RUNNABLE nie zawsze znaczy „liczy”', tekst: 'Java nie widzi, co robi system. Wątek, który czeka na zwykły odczyt z sieci lub dysku, ma stan `RUNNABLE`, choć nie używa procesora.\n\nDlatego przy zawieszonym programie patrz też na ślad stosu. Linia w stylu `SocketInputStream.read` mówi więcej niż sam stan.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zrzut wątków: `jstack <numer procesu>` pokazuje stan i ślad stosu każdego wątku.\n- Debugger i profiler w IDE.\n- Wiele wątków `BLOCKED` na jednej blokadzie: wąskie gardło.\n- Wątki puli w `WAITING`: zwykle nic złego, czekają na zadania.' },
    { naglowek: 'Pułapka: mylenie BLOCKED z WAITING przy diagnozowaniu problemów', nowyNaglowek: 'Pułapki', tekst: '- `ReentrantLock.lock()` daje `WAITING`, a nie `BLOCKED`. `BLOCKED` dotyczy tylko `synchronized`.\n- `interrupt()` nie obudzi wątku `BLOCKED`. Ustawi tylko znacznik.\n- `wait()` i `notify()` poza `synchronized` rzucają `IllegalMonitorStateException`.\n- Stan mógł się zmienić tuż po odczycie, więc nie opieraj na nim działania programu.' },
    { naglowek: 'Wątek WAITING bez nikogo, kto wywoła notify()', nowyNaglowek: 'Źle: notify() za wcześnie', tekst: '`notify()` budzi tylko tych, którzy już czekają. Sygnał nie zostaje na później:', kod: `synchronized (lock) {
    lock.notify(); // nikt jeszcze nie czeka, sygnał przepada
}
// później, w innym wątku:
synchronized (lock) {
    lock.wait(); // może czekać bez końca
}` },
    { naglowek: 'Naprawa: zawsze zapewnij odpowiadające notify()', nowyNaglowek: 'Dobrze: warunek i pętla', tekst: 'Zapisz fakt w polu i sprawdzaj go w pętli. Wtedy kolejność nie ma znaczenia:', kod: `// wątek czekający
synchronized (lock) {
    while (!ready) {
        lock.wait();
    }
}

// wątek, który daje sygnał
synchronized (lock) {
    ready = true;
    lock.notifyAll();
}` },
    { naglowek: 'Kiedy sprawdzać stan wątku', nowyNaglowek: 'Do czego służy getState()?', tekst: 'Do szukania błędów, nauki i podglądu. Nie do sterowania. Zamiast „czekaj, aż stan będzie `TERMINATED`” użyj `join()`. Zamiast „czy już czeka?” użyj `CountDownLatch` lub kolejki.' },
    { naglowek: 'Katalog: sześć stanów Thread.State', nowyNaglowek: 'Ściąga: co daje jaki stan', tekst: '`BLOCKED`: zajęty `synchronized`, także przy powrocie z `wait()`.\n\n`WAITING`: `wait()`, `join()`, `LockSupport.park()`, `lock.lock()` na zajętym `ReentrantLock`, `queue.take()`, `future.get()`.\n\n`TIMED_WAITING`: `sleep(ms)`, `wait(ms)`, `join(ms)`, `parkNanos()`, `tryLock(czas)`.\n\n`TERMINATED`: koniec `run()` lub wyjątek. Drugi `start()` rzuca `IllegalThreadStateException`.', kod: `for (Thread.State state : Thread.State.values()) {
    System.out.println(state);
}
// NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED` },
    { naglowek: 'Podsumowanie', tekst: '`BLOCKED` czeka na `synchronized`, `WAITING` na sygnał, a `TIMED_WAITING` na sygnał lub czas. `RUNNABLE` może też oznaczać czekanie na sieć. Po `notify()` wątek musi najpierw odzyskać blokadę. `getState()` służy do szukania błędów, a nie do sterowania programem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz wątek bez uruchamiania. Wypisz jego stan i isAlive().', hint: 'Przed start() stan to NEW, a isAlive() daje false.', solution: main(`Thread thread = new Thread(() -> System.out.println("praca"));
System.out.println(thread.getState());  // NEW
System.out.println(thread.isAlive());   // false`, '') },
    2: { prompt: 'Uruchom wątek, który liczy przez 200 ms, i sprawdź jego stan w trakcie.', hint: 'Pętla while z System.nanoTime() daje pracę o znanej długości.', solution: main(`long end = System.nanoTime() + 200_000_000L;
Thread thread = new Thread(() -> {
    long steps = 0;
    while (System.nanoTime() < end) steps++;
    System.out.println("policzone: " + (steps > 0));
});
thread.start();
Thread.sleep(50);
System.out.println(thread.getState()); // RUNNABLE
thread.join();`) },
    3: { prompt: 'Sprawdź stan wątku po join(). Zrób to dla wątku, który skończył normalnie, i dla takiego, który rzucił wyjątek.', hint: 'W obu przypadkach TERMINATED. Ustaw handler, żeby nie zaśmiecać wydruku.', solution: main(`Thread good = new Thread(() -> { });
Thread bad = new Thread(() -> { throw new IllegalStateException("awaria"); });
bad.setUncaughtExceptionHandler((thread, e) -> System.out.println("błąd: " + e.getMessage()));
good.start();
bad.start();
good.join();
bad.join();
System.out.println(good.getState() + " " + bad.getState()); // TERMINATED TERMINATED`) },
    4: { prompt: 'Uśpij wątek na 300 ms i sprawdź jego stan w trakcie snu oraz po nim.', hint: 'sleep() to czekanie z limitem, czyli TIMED_WAITING.', solution: S + main(`Thread thread = new Thread(() -> sleep(300));
thread.start();
Thread.sleep(50); // niech zdąży zasnąć
System.out.println(thread.getState()); // TIMED_WAITING
thread.join();
System.out.println(thread.getState()); // TERMINATED`) },
    5: { prompt: 'Wątek A czeka na B przez join(), a wątek C przez join(1000). Porównaj stany A i C, gdy B śpi 300 ms.', hint: 'Bez limitu WAITING, z limitem TIMED_WAITING.', solution: S + `static void join(Thread thread, long millis) {
    try {
        thread.join(millis); // 0 oznacza bez limitu
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`Thread b = new Thread(() -> sleep(300));
Thread a = new Thread(() -> join(b, 0));
Thread c = new Thread(() -> join(b, 1000));
b.start();
a.start();
c.start();
Thread.sleep(100);
System.out.println("A " + a.getState()); // WAITING
System.out.println("C " + c.getState()); // TIMED_WAITING
a.join();
c.join();`) },
    6: { prompt: 'Dwa wątki używają tego samego bloku synchronized, w którym pierwszy śpi 300 ms. Wypisz stany obu.', hint: 'Śpiący ma TIMED_WAITING, a stojący przed blokiem BLOCKED.', solution: S + main(`Object lock = new Object();
Runnable task = () -> {
    synchronized (lock) {
        sleep(300);
    }
};
Thread first = new Thread(task), second = new Thread(task);
first.start();
Thread.sleep(50); // pierwszy na pewno jest w środku
second.start();
Thread.sleep(50);
System.out.println("pierwszy " + first.getState()); // TIMED_WAITING
System.out.println("drugi " + second.getState());   // BLOCKED
first.join();
second.join();`) },
    7: { prompt: 'Wypisz wszystkie stany z krótkim opisem po polsku. Użyj switch bez default, żeby kompilator pilnował kompletności.', hint: 'Thread.State.values() i switch jako wyrażenie.', solution: `static String describe(Thread.State state) {
    return switch (state) {
        case NEW -> "utworzony, nieuruchomiony";
        case RUNNABLE -> "pracuje lub czeka na rdzeń";
        case BLOCKED -> "czeka na synchronized";
        case WAITING -> "czeka na sygnał bez limitu";
        case TIMED_WAITING -> "czeka z limitem czasu";
        case TERMINATED -> "zakończony";
    };
}

` + main(`for (Thread.State state : Thread.State.values()) {
    System.out.println(state + ": " + describe(state));
}`, '') },
    8: { prompt: 'Spróbuj uruchomić skończony wątek drugi raz. Pokaż wyjątek i stan, a potem wykonaj zadanie ponownie w poprawny sposób.', hint: 'IllegalThreadStateException. Do powtórki potrzebny jest nowy Thread z tym samym Runnable.', solution: main(`Runnable task = () -> System.out.println("praca");
Thread thread = new Thread(task);
thread.start();
thread.join();
try {
    thread.start();
} catch (IllegalThreadStateException e) {
    System.out.println("nie można, stan " + thread.getState()); // TERMINATED
}
Thread again = new Thread(task);
again.start();
again.join();`) },
    9: { prompt: 'Zatrzymaj wątek przez LockSupport.park(), sprawdź stan i wznów go przez unpark(). Potem wywołaj unpark() przed park(). Czy sygnał przepadł?', hint: 'unpark() zostawia przepustkę, więc następne park() wraca od razu. Inaczej niż notify().', solution: imp('util.concurrent.locks.LockSupport') + S + main(`Thread thread = new Thread(() -> {
    LockSupport.park();
    System.out.println("wznowiony");
});
thread.start();
Thread.sleep(100);
System.out.println(thread.getState()); // WAITING
LockSupport.unpark(thread);
thread.join();

Thread early = new Thread(() -> {
    sleep(100);
    LockSupport.park(); // przepustka już czeka
    System.out.println("wcześniejszy sygnał zadziałał");
});
early.start();
LockSupport.unpark(early);
early.join();`) },
    10: { prompt: 'Zapisz historię stanów wątku śpiącego 200 ms: po utworzeniu, w trakcie snu i po zakończeniu. Zapisuj tylko zmiany.', hint: 'Metoda note() dodaje stan do listy, jeśli różni się od ostatniego.', solution: imp('util.ArrayList', 'util.List') + S + `static void note(List<Thread.State> history, Thread thread) {
    Thread.State state = thread.getState();
    if (history.isEmpty() || history.getLast() != state) history.add(state);
}

` + main(`List<Thread.State> history = new ArrayList<>();
Thread thread = new Thread(() -> sleep(200));
note(history, thread);
thread.start();
Thread.sleep(50);
note(history, thread);
Thread.sleep(50);
note(history, thread); // bez zmian, więc nic nie doda
thread.join();
note(history, thread);
System.out.println(history); // [NEW, TIMED_WAITING, TERMINATED]`) },
    11: { prompt: 'Wątek czeka na zamówienie przez wait(), a main je składa i woła notifyAll(). Pokaż stan przed sygnałem. Użyj warunku w pętli, żeby sygnał nie przepadł.', hint: 'while (order == null) lock.wait(). Pole order zmieniaj w bloku synchronized.', solution: `private static final Object LOCK = new Object();
private static String order;

static void cook() {
    synchronized (LOCK) {
        while (order == null) {
            try {
                LOCK.wait();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
        System.out.println("gotuję: " + order);
    }
}

` + main(`Thread cook = new Thread(() -> cook());
cook.start();
Thread.sleep(100);
System.out.println(cook.getState()); // WAITING
synchronized (LOCK) {
    order = "zupa";
    LOCK.notifyAll();
}
cook.join();
System.out.println(cook.getState()); // TERMINATED`) },
    12: { prompt: 'Wywołaj lock.wait(300) bez żadnego sygnału. Sprawdź stan w trakcie i zmierz, po jakim czasie wątek poszedł dalej.', hint: 'Po upływie limitu wait() wraca zwyczajnie, bez wyjątku.', solution: main(`Object lock = new Object();
Thread thread = new Thread(() -> {
    long start = System.nanoTime();
    synchronized (lock) {
        try {
            lock.wait(300);
        } catch (InterruptedException e) {
            return;
        }
    }
    System.out.println("czekał co najmniej 290 ms: " + ((System.nanoTime() - start) / 1_000_000 >= 290));
});
thread.start();
Thread.sleep(100);
System.out.println(thread.getState()); // TIMED_WAITING
thread.join();`) },
    13: { prompt: 'Main trzyma blokadę, a trzy wątki próbują wejść do bloku. Wypisz ich stany, potem zwolnij blokadę i poczekaj na wszystkie.', hint: 'Wątki uruchom wewnątrz bloku synchronized w main. join() wywołaj już poza nim.', solution: main(`Object lock = new Object();
Thread[] threads = new Thread[3];
synchronized (lock) {
    for (int i = 0; i < threads.length; i++) {
        threads[i] = new Thread(() -> {
            synchronized (lock) {
                System.out.println(Thread.currentThread().getName() + " wszedł");
            }
        }, "w" + (i + 1));
        threads[i].start();
    }
    Thread.sleep(100);
    for (Thread thread : threads) System.out.println(thread.getName() + " " + thread.getState()); // BLOCKED
} // tu main oddaje blokadę
for (Thread thread : threads) thread.join(); // w środku bloku program by zawisł`) },
    14: { prompt: 'Wątek śpi, liczy i znowu śpi, każdy etap po 200 ms. Odczytaj stan w połowie każdego etapu.', hint: 'Sprawdź po 100, 300 i 500 ms.', solution: S + `static void work(long millis) {
    long end = System.nanoTime() + millis * 1_000_000;
    while (System.nanoTime() < end) { }
}

` + main(`Thread thread = new Thread(() -> {
    sleep(200);
    work(200);
    sleep(200);
});
thread.start();
Thread.sleep(100);
System.out.println("śpi:   " + thread.getState()); // TIMED_WAITING
Thread.sleep(200);
System.out.println("liczy: " + thread.getState()); // RUNNABLE
Thread.sleep(200);
System.out.println("śpi:   " + thread.getState()); // TIMED_WAITING
thread.join();
System.out.println("koniec " + thread.getState());`) },
    15: { prompt: 'Porównaj stan wątku stojącego na zajętym synchronized i na zajętym ReentrantLock.', hint: 'BLOCKED dotyczy tylko synchronized. Przy lock() zobaczysz WAITING.', solution: imp('util.concurrent.locks.ReentrantLock') + main(`Object monitor = new Object();
ReentrantLock lock = new ReentrantLock();
Thread first = new Thread(() -> {
    synchronized (monitor) { }
});
Thread second = new Thread(() -> {
    lock.lock();
    lock.unlock();
});
lock.lock();
try {
    synchronized (monitor) {
        first.start();
        second.start();
        Thread.sleep(100);
        System.out.println("synchronized:  " + first.getState());  // BLOCKED
        System.out.println("ReentrantLock: " + second.getState()); // WAITING
    }
} finally {
    lock.unlock();
}
first.join();
second.join();`) },
    16: { prompt: 'Napisz canChange(z, na), która mówi, czy stan może zmienić się bezpośrednio. Uwzględnij, że po notify() wątek może przejść z WAITING do BLOCKED.', hint: 'Z NEW tylko do RUNNABLE, z TERMINATED donikąd. Z BLOCKED tylko do RUNNABLE.', solution: imp('util.EnumMap', 'util.EnumSet', 'util.Map', 'util.Set') + `private static final Map<Thread.State, Set<Thread.State>> NEXT = new EnumMap<>(Map.of(
        Thread.State.NEW, EnumSet.of(Thread.State.RUNNABLE),
        Thread.State.RUNNABLE, EnumSet.of(Thread.State.BLOCKED, Thread.State.WAITING, Thread.State.TIMED_WAITING, Thread.State.TERMINATED),
        Thread.State.BLOCKED, EnumSet.of(Thread.State.RUNNABLE),
        Thread.State.WAITING, EnumSet.of(Thread.State.RUNNABLE, Thread.State.BLOCKED),
        Thread.State.TIMED_WAITING, EnumSet.of(Thread.State.RUNNABLE, Thread.State.BLOCKED),
        Thread.State.TERMINATED, EnumSet.noneOf(Thread.State.class)));

static boolean canChange(Thread.State from, Thread.State to) {
    return NEXT.get(from).contains(to);
}

` + main(`System.out.println(canChange(Thread.State.NEW, Thread.State.RUNNABLE));        // true
System.out.println(canChange(Thread.State.WAITING, Thread.State.BLOCKED));     // true, po notify()
System.out.println(canChange(Thread.State.BLOCKED, Thread.State.WAITING));     // false
System.out.println(canChange(Thread.State.TERMINATED, Thread.State.RUNNABLE)); // false`, '') },
    17: { prompt: 'Pokaż jednym wydrukiem trzy wątki: śpiący, stojący przed zajętym blokiem i liczący.', hint: 'Blokadę niech trzyma main, wtedy nie potrzebujesz czwartego wątku.', solution: imp('util.Map', 'util.TreeMap') + S + main(`Object lock = new Object();
long end = System.nanoTime() + 300_000_000L;
Map<String, Thread> threads = new TreeMap<>();
threads.put("śpiący", new Thread(() -> sleep(300)));
threads.put("stojący", new Thread(() -> {
    synchronized (lock) { }
}));
threads.put("liczący", new Thread(() -> {
    while (System.nanoTime() < end) { }
}));
synchronized (lock) {
    for (Thread thread : threads.values()) thread.start();
    Thread.sleep(100);
    threads.forEach((name, thread) -> System.out.println(name + " " + thread.getState()));
}
for (Thread thread : threads.values()) thread.join();`) },
    18: { prompt: 'Trzy wątki czekają przez wait(). Wywołaj raz notify() i policz, ile się obudziło. Potem obudź resztę przez notifyAll().', hint: 'notify() budzi jeden, notifyAll() wszystkie.', solution: AWAIT + `static long waiting(Thread[] threads) {
    return java.util.Arrays.stream(threads).filter(t -> t.getState() == Thread.State.WAITING).count();
}

` + main(`Object lock = new Object();
Thread[] threads = new Thread[3];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> await(lock));
    threads[i].start();
}
Thread.sleep(100);
System.out.println("czeka: " + waiting(threads)); // 3
synchronized (lock) {
    lock.notify();
}
Thread.sleep(100);
System.out.println("czeka: " + waiting(threads)); // 2
synchronized (lock) {
    lock.notifyAll();
}
for (Thread thread : threads) thread.join();
System.out.println("czeka: " + waiting(threads)); // 0`) },
    19: { prompt: 'Sprawdź 1000 razy stan wątku z pustym zadaniem zaraz po start(). Policz, jakie stany zobaczysz.', hint: 'NEW się nie pojawi. RUNNABLE i TERMINATED mogą wystąpić w dowolnej proporcji.', solution: imp('util.EnumMap', 'util.Map') + main(`Map<Thread.State, Integer> seen = new EnumMap<>(Thread.State.class);
for (int i = 0; i < 1000; i++) {
    Thread thread = new Thread(() -> { });
    thread.start();
    seen.merge(thread.getState(), 1, Integer::sum);
    thread.join();
}
System.out.println(seen); // głównie RUNNABLE, czasem TERMINATED
System.out.println("NEW po start(): " + seen.containsKey(Thread.State.NEW)); // false`) },
    20: { prompt: 'Pokaż naraz BLOCKED, WAITING i TIMED_WAITING. Przy każdym napisz, co musi się stać, żeby wątek poszedł dalej.', hint: 'Zajęty synchronized, wait() na osobnym obiekcie i sleep().', solution: S + AWAIT + main(`Object lock = new Object(), signal = new Object();
Thread blocked = new Thread(() -> {
    synchronized (lock) { }
});
Thread waiting = new Thread(() -> await(signal));
Thread timed = new Thread(() -> sleep(300));
synchronized (lock) {
    blocked.start();
    waiting.start();
    timed.start();
    Thread.sleep(100);
    System.out.println(blocked.getState() + ": ktoś musi wyjść z synchronized");
    System.out.println(waiting.getState() + ": ktoś musi wywołać notify()");
    System.out.println(timed.getState() + ": wystarczy, że minie czas");
}
synchronized (signal) {
    signal.notifyAll();
}
blocked.join();
waiting.join();
timed.join();`) },
    21: { prompt: 'Napisz obserwatora: osobny wątek zapisuje każdą zmianę stanu innego wątku, aż ten skończy. Sprawdź go na wątku, który śpi, liczy i znowu śpi.', hint: 'Pętla co 5 ms. Zapisz stan tylko wtedy, gdy różni się od poprzedniego.', solution: imp('util.ArrayList', 'util.List') + S + `static List<Thread.State> watch(Thread thread) {
    List<Thread.State> history = new ArrayList<>();
    Thread.State last = null;
    while (last != Thread.State.TERMINATED) {
        Thread.State now = thread.getState();
        if (now != last) history.add(now);
        last = now;
        sleep(5);
    }
    return history;
}

` + main(`Thread worker = new Thread(() -> {
    sleep(150);
    long end = System.nanoTime() + 150_000_000L;
    while (System.nanoTime() < end) { }
    sleep(150);
});
Thread observer = new Thread(() -> System.out.println(watch(worker)));
observer.start();
Thread.sleep(50); // obserwator zobaczy jeszcze NEW
worker.start();
observer.join();
// Zwykle: NEW, TIMED_WAITING, RUNNABLE, TIMED_WAITING, TERMINATED.
// Czasem złapie też krótkie RUNNABLE przed końcem, a czasem jakiś stan przeoczy.`) },
    22: { prompt: 'Pięć wątków po kolei wchodzi do jednego bloku na 100 ms. Co 100 ms licz, ile z nich ma stan BLOCKED.', hint: 'Zacznij liczyć po 50 ms. Liczba maleje o jeden: 4, 3, 2, 1, 0.', solution: imp('util.Arrays') + S + main(`Object lock = new Object();
Thread[] threads = new Thread[5];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> {
        synchronized (lock) {
            sleep(100);
        }
    });
    threads[i].start();
}
Thread.sleep(50);
for (int i = 0; i < 5; i++) {
    long blocked = Arrays.stream(threads).filter(t -> t.getState() == Thread.State.BLOCKED).count();
    System.out.println("stoi w kolejce: " + blocked); // zwykle 4, 3, 2, 1, 0
    Thread.sleep(100);
}
for (Thread thread : threads) thread.join();`) },
    23: { prompt: 'Sprawdź pięć sposobów czekania: sleep(ms), parkNanos(), wait(ms), queue.take() i queue.poll(czas). Który da WAITING?', hint: 'Tylko ten bez limitu czasu, czyli take().', solution: imp('util.LinkedHashMap', 'util.Map', 'util.concurrent.Callable', 'util.concurrent.LinkedBlockingQueue', 'util.concurrent.TimeUnit', 'util.concurrent.locks.LockSupport') + `static Thread start(Callable<?> task) {
    Thread thread = new Thread(() -> {
        try {
            task.call();
        } catch (Exception e) {
            // przerwane na końcu programu
        }
    });
    thread.start();
    return thread;
}

` + main(`Object lock = new Object();
LinkedBlockingQueue<String> queue = new LinkedBlockingQueue<>();
Map<String, Thread> threads = new LinkedHashMap<>();
threads.put("sleep(ms)", start(() -> { Thread.sleep(5000); return null; }));
threads.put("parkNanos()", start(() -> { LockSupport.parkNanos(5_000_000_000L); return null; }));
threads.put("wait(ms)", start(() -> {
    synchronized (lock) {
        lock.wait(5000);
    }
    return null;
}));
threads.put("take()", start(() -> queue.take()));
threads.put("poll(czas)", start(() -> queue.poll(5, TimeUnit.SECONDS)));
Thread.sleep(100);
threads.forEach((name, thread) -> System.out.println(name + " " + thread.getState()));
for (Thread thread : threads.values()) {
    thread.interrupt(); // nie czekamy 5 sekund
    thread.join();
}`) },
    24: { prompt: 'C czeka przez join() na B, B na A, a A śpi 300 ms. Wypisz stany w trakcie i po zakończeniu. W jakiej kolejności kończą?', hint: 'A, potem B, potem C. Każdy wypisuje swoją nazwę na końcu.', solution: S + `static Thread chained(String name, Thread before) {
    return new Thread(() -> {
        try {
            if (before == null) Thread.sleep(300);
            else before.join();
        } catch (InterruptedException e) {
            return;
        }
        System.out.println(name + " kończy");
    }, name);
}

` + main(`Thread a = chained("A", null), b = chained("B", a), c = chained("C", b);
a.start(); // najpierw a: join() na wątku przed start() wraca od razu
b.start();
c.start();
Thread.sleep(100);
System.out.println(a.getState() + " " + b.getState() + " " + c.getState()); // TIMED_WAITING WAITING WAITING
c.join(); // C jest ostatni, więc to wystarczy
System.out.println(a.getState() + " " + b.getState());`).replace(S, '') },
    25: { prompt: 'Zrób statystykę: z dziesięciu wątków cztery śpią, trzy stoją przed blokiem i trzy liczą. Wypisz, ile jest w każdym stanie.', hint: 'groupingBy(Thread::getState, TreeMap::new, counting()).', solution: imp('util.ArrayList', 'util.List', 'util.Map', 'util.TreeMap', 'util.stream.Collectors') + S + main(`Object lock = new Object();
long end = System.nanoTime() + 400_000_000L;
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 4; i++) threads.add(new Thread(() -> sleep(400)));
for (int i = 0; i < 3; i++) {
    threads.add(new Thread(() -> {
        synchronized (lock) { }
    }));
    threads.add(new Thread(() -> {
        while (System.nanoTime() < end) { }
    }));
}
synchronized (lock) {
    for (Thread thread : threads) thread.start();
    Thread.sleep(150);
    Map<Thread.State, Long> counts = threads.stream()
            .collect(Collectors.groupingBy(Thread::getState, TreeMap::new, Collectors.counting()));
    System.out.println(counts); // {RUNNABLE=3, BLOCKED=3, TIMED_WAITING=4}
}
for (Thread thread : threads) thread.join();`) },
    26: { prompt: 'Sprawdź, w jakich stanach start() rzuca wyjątek: NEW, TIMED_WAITING i TERMINATED.', hint: 'Udany start() jest możliwy tylko w stanie NEW.', solution: S + `static void tryStart(Thread thread) {
    Thread.State state = thread.getState();
    try {
        thread.start();
        System.out.println(state + ": ruszył");
    } catch (IllegalThreadStateException e) {
        System.out.println(state + ": nie można");
    }
}

` + main(`Thread thread = new Thread(() -> sleep(200));
tryStart(thread); // NEW: ruszył
Thread.sleep(50);
tryStart(thread); // TIMED_WAITING: nie można
thread.join();
tryStart(thread); // TERMINATED: nie można`) },
    27: { prompt: 'Pokaż, że interrupt() nie budzi wątku BLOCKED, a budzi śpiący. Co dzieje się z prośbą w pierwszym przypadku?', hint: 'Znacznik zostaje ustawiony i wątek zobaczy go po wejściu do bloku.', solution: main(`Object lock = new Object();
Thread blocked = new Thread(() -> {
    synchronized (lock) {
        System.out.println("w bloku, znacznik: " + Thread.currentThread().isInterrupted()); // true
    }
});
Thread sleeping = new Thread(() -> {
    try {
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        System.out.println("śpiący obudzony");
    }
});
synchronized (lock) {
    blocked.start();
    sleeping.start();
    Thread.sleep(50);
    blocked.interrupt();
    sleeping.interrupt();
    Thread.sleep(50);
    System.out.println(blocked.getState() + " " + sleeping.getState()); // BLOCKED TERMINATED
}
blocked.join();`) },
    28: { prompt: 'Pokaż, że wątek czekający na dane z sieci ma stan RUNNABLE. Znajdź w jego śladzie stosu, co naprawdę robi.', hint: 'ServerSocket na porcie 0 i accept(). Ślad da getStackTrace().', solution: imp('io.IOException', 'net.ServerSocket', 'util.Arrays') + main(`try (ServerSocket server = new ServerSocket(0)) { // 0 to dowolny wolny port
    Thread thread = new Thread(() -> {
        try {
            server.accept(); // nikt się nie połączy
        } catch (IOException e) {
            System.out.println("gniazdo zamknięte");
        }
    });
    thread.start();
    Thread.sleep(100);
    System.out.println(thread.getState()); // RUNNABLE, choć tylko czeka
    boolean accepting = Arrays.stream(thread.getStackTrace()).anyMatch(line -> line.getMethodName().equals("accept"));
    System.out.println("czeka w accept(): " + accepting); // true
    server.close(); // to kończy czekanie, interrupt() by nie pomógł
    thread.join();
}`, 'Exception') },
    29: { prompt: 'Napisz findStuck(wątki, czas): zwraca wątki, które przez cały czas obserwacji miały stan BLOCKED. Sprawdź na jednym stojącym i jednym śpiącym.', hint: 'Zacznij od wszystkich i co 20 ms usuwaj te, które nie są BLOCKED.', solution: imp('util.ArrayList', 'util.List') + S + `static List<Thread> findStuck(List<Thread> threads, long millis) throws InterruptedException {
    List<Thread> stuck = new ArrayList<>(threads);
    long end = System.nanoTime() + millis * 1_000_000;
    while (System.nanoTime() < end) {
        stuck.removeIf(thread -> thread.getState() != Thread.State.BLOCKED);
        Thread.sleep(20);
    }
    return stuck;
}

` + main(`Object lock = new Object();
Thread blocked = new Thread(() -> {
    synchronized (lock) { }
}, "zapis");
Thread sleeping = new Thread(() -> sleep(400), "przerwa");
synchronized (lock) {
    blocked.start();
    sleeping.start();
    Thread.sleep(50);
    for (Thread thread : findStuck(List.of(blocked, sleeping), 200)) {
        System.out.println("podejrzany: " + thread.getName()); // zapis
    }
}
blocked.join();
sleeping.join();`) },
    30: { prompt: 'Zrób własny mały zrzut wątków: dla każdego wątku swojego programu wypisz nazwę, stan i metodę, w której stoi.', hint: 'Pierwszy element getStackTrace() to bieżąca metoda. Dla skończonego wątku tablica jest pusta.', solution: imp('util.List') + S + AWAIT + `static String line(Thread thread) {
    StackTraceElement[] stack = thread.getStackTrace();
    String where = stack.length == 0 ? "brak" : stack[stack.length > 1 ? 1 : 0].getMethodName();
    return String.format("%-8s %-14s %s", thread.getName(), thread.getState(), where);
}

` + main(`Object lock = new Object();
Thread sleeping = new Thread(() -> sleep(400), "przerwa");
Thread waiting = new Thread(() -> await(lock), "sygnał");
Thread done = new Thread(() -> { }, "gotowy");
List<Thread> threads = List.of(sleeping, waiting, done);
for (Thread thread : threads) thread.start();
Thread.sleep(100);
for (Thread thread : threads) System.out.println(line(thread));
synchronized (lock) {
    lock.notifyAll();
}
for (Thread thread : threads) thread.join();
// Pełny zrzut całego procesu daje polecenie jstack.`) },
  },
  quiz: {
    1: Q('A', 'Ile stanów wątku rozróżnia Java?', ['6', '3', '4', '10'], 'NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING i TERMINATED.'),
    2: Q('B', 'Jaki stan ma wątek przed start()?', ['RUNNABLE', 'NEW', 'WAITING', 'null'], 'Obiekt już istnieje, ale system nie utworzył jeszcze wątku.'),
    3: Q('A', 'Jak odczytać stan wątku?', ['thread.getState()', 'thread.isState()', 'Thread.status(thread)', 'thread.run()'], 'Dostajesz stan z chwili odczytu. Moment później może być już inny.'),
    4: Q('B', 'Wątek jest RUNNABLE. Czy na pewno właśnie działa na procesorze?', ['Tak, zawsze', 'Nie, może czekać na wolny rdzeń', 'Nie, na pewno śpi', 'Tak, jeśli ma priorytet 10'], 'Java nie rozróżnia „działa” i „gotowy do działania”. O rdzeniu decyduje system.'),
    5: Q('B', 'Kiedy wątek ma stan BLOCKED?', ['Gdy śpi', 'Gdy czeka na wejście do zajętego synchronized', 'Gdy skończył', 'Gdy czeka na koniec innego wątku'], 'Ruszy, gdy inny wątek wyjdzie z bloku i odda blokadę.'),
    6: Q('D', 'Które wywołanie da stan WAITING?', ['Thread.sleep(100)', 'worker.join(100)', 'lock.wait(100)', 'worker.join()'], 'Nie ma limitu czasu. Pozostałe trzy mają limit, więc dają TIMED_WAITING.'),
    7: Q('D', 'Które wywołanie da stan TIMED_WAITING?', ['lock.wait()', 'worker.join()', 'LockSupport.park()', 'Thread.sleep(1000)'], 'Wątek obudzi się sam po upływie czasu.'),
    8: Q('D', 'Wątek jest BLOCKED. Czy może od razu przejść do WAITING?', ['Tak, po sekundzie', 'Tak, po interrupt()', 'Tak, gdy blokada jest długo zajęta', 'Nie, najpierw musi dostać blokadę'], 'Żeby wywołać wait(), wątek musi działać, czyli najpierw być RUNNABLE.'),
    9: Q('A', 'Metoda run() się skończyła. Jaki jest stan wątku?', ['TERMINATED', 'NEW', 'WAITING', 'Obiekt wątku znika'], 'Obiekt zostaje i można odczytać jego stan, ale uruchomić go drugi raz już nie.'),
    10: Q('C', 'start() na wątku TERMINATED. Co się stanie?', ['Ruszy od nowa', 'Nic', 'Poleci IllegalThreadStateException', 'Stan zmieni się na NEW'], 'Utwórz nowy Thread z tym samym zadaniem.'),
    11: Q('A', 'queue.take() na pustej kolejce. Jaki stan ma czekający wątek?', ['WAITING', 'RUNNABLE', 'BLOCKED', 'TIMED_WAITING'], 'Czeka na element bez limitu czasu. poll(5, SECONDS) dałoby TIMED_WAITING.'),
    12: Q('A', 'queue.poll(5, TimeUnit.SECONDS) na pustej kolejce. Jaki stan?', ['TIMED_WAITING', 'WAITING', 'BLOCKED', 'NEW'], 'Jest limit. Po pięciu sekundach metoda zwróci null.'),
    13: Q('B', 'Czym różni się notify() od notifyAll()?', ['Niczym', 'Pierwsza budzi jeden wątek, druga wszystkie', 'Pierwsza działa bez synchronized', 'Druga kończy wątki'], 'Przy notify() nie wybierasz, który się obudzi. Dlatego bezpieczniejsze jest notifyAll().'),
    14: Q('A', 'Czy odczyt getState() wpływa na wątek?', ['Nie, to tylko podgląd', 'Tak, budzi go', 'Tak, zatrzymuje go', 'Tak, kasuje znacznik'], 'Możesz go bezpiecznie używać do podglądu.'),
    15: Q('A', 'Co wypisze:', ['NEW', 'RUNNABLE', 'TERMINATED', 'null'], 'join() na wątku, który nie wystartował, wraca od razu i nic nie zmienia.', M('', 'Thread thread = new Thread(() -> {});\nthread.join();\nSystem.out.println(thread.getState());')),
    16: Q('B', 'Wątek czeka na zajęty ReentrantLock przez lock(). Jaki ma stan?', ['BLOCKED', 'WAITING', 'RUNNABLE', 'NEW'], 'BLOCKED jest tylko dla synchronized. To częsta pomyłka przy czytaniu zrzutu wątków.'),
    17: Q('C', 'Wątek czeka na odpowiedź z serwera przez socketInput.read(). Jaki stan zwykle zobaczysz?', ['WAITING', 'BLOCKED', 'RUNNABLE', 'TERMINATED'], 'Czeka system, a Java tego nie widzi. Prawdę pokaże ślad stosu.'),
    18: Q('C', 'W zrzucie jest 50 wątków BLOCKED na tej samej blokadzie. Co to znaczy?', ['Program działa szybko', 'Wątki skończyły pracę', 'Wszystkie stoją w kolejce do jednego bloku', 'Brakuje pamięci'], 'Znajdź wątek, który trzyma blokadę, i sprawdź, co robi w środku.'),
    19: Q('C', 'Serwer nic nie robi, a 10 wątków puli ma WAITING. Czy to awaria?', ['Tak, to zakleszczenie', 'Tak, trzeba je uruchomić', 'Nie, czekają na zadania', 'Nie, już się skończyły'], 'Bezczynne wątki puli czekają na kolejce. To ich zwykły stan.'),
    20: Q('B', 'Co wypisze:', ['WAITING', 'TIMED_WAITING', 'RUNNABLE', 'BLOCKED'], 'Wątek śpi z limitem czasu, a main zagląda w środku tego snu.', M(SLEEP, 'Thread thread = new Thread(() -> sleep(500));\nthread.start();\nThread.sleep(100);\nSystem.out.println(thread.getState());')),
    21: Q('A', 'Wątek rzucił wyjątek i nikt go nie złapał. Jaki ma potem stan?', ['TERMINATED', 'BLOCKED', 'FAILED', 'NEW'], 'Nie ma osobnego stanu dla błędu. Stan nie powie ci, czy praca się udała.'),
    22: Q('A', 'Kod: if (t.getState() == WAITING) { wyślij sygnał }. Co jest nie tak?', ['Stan może się zmienić tuż po sprawdzeniu', 'getState() działa tylko raz', 'Stanów nie można porównywać przez ==', 'WAITING nie istnieje'], 'Do porozumiewania się wątków służą kolejki i synchronizatory, a nie stan.'),
    23: Q('D', 'Co oddaje wątek, gdy wywoła lock.wait()?', ['Nic', 'Wszystkie blokady w programie', 'Swój priorytet', 'Blokadę obiektu lock'], 'Dzięki temu inny wątek może wejść do bloku i dać sygnał.'),
    24: Q('D', 'Wątek śpi przez sleep() w bloku synchronized. Jaki stan ma on, a jaki wątek czekający na ten blok?', ['Oba BLOCKED', 'Oba TIMED_WAITING', 'BLOCKED i WAITING', 'TIMED_WAITING i BLOCKED'], 'Pierwszy czeka na zegar, a drugi na blokadę, której pierwszy nie oddał.'),
    25: Q('D', 'notify() wywołano, zanim wątek zaczął wait(). Co się stanie?', ['Sygnał poczeka', 'Poleci wyjątek', 'wait() od razu wróci', 'Sygnał przepadnie i wątek może czekać bez końca'], 'Dlatego zapisuje się warunek w polu, np. ready = true, i sprawdza go przed wait().'),
    26: Q('C', 'lock.wait() poza blokiem synchronized (lock). Co się stanie?', ['Wątek poczeka normalnie', 'Kod się nie skompiluje', 'Poleci IllegalMonitorStateException', 'Nic'], 'Nie można oddać blokady, której się nie ma. To samo dotyczy notify().'),
    27: Q('D', 'Czemu wait() pisze się w while, a nie w if?', ['Bo jest szybciej', 'Bo if się nie kompiluje', 'Żeby czekać dwa razy', 'Bo po obudzeniu warunek może nadal nie być spełniony'], 'Inny wątek mógł być pierwszy. Zdarzają się też obudzenia bez powodu.'),
    28: Q('D', 'Wątek ma stan BLOCKED i dostaje interrupt(). Co się stanie?', ['Poleci InterruptedException', 'Skończy pracę', 'Dostanie blokadę poza kolejką', 'Nadal czeka, ma tylko ustawiony znacznik'], 'ReentrantLock.lockInterruptibly() pozwala przerwać takie czekanie.'),
    29: Q('A', 'Wątek ma stan WAITING przez wait() i dostaje interrupt(). Co się stanie?', ['Dostanie InterruptedException', 'Nic, czeka dalej', 'Zmieni się w NEW', 'Od razu zniknie'], 'Wyjątek poleci, gdy wątek odzyska blokadę. Tak samo reaguje join().'),
    30: Q('D', 'Co wypisze:', ['WAITING', 'RUNNABLE', 'TIMED_WAITING', 'BLOCKED'], 'Main trzyma blokadę, więc wątek stoi przed blokiem.', M('', 'Object lock = new Object();\nThread thread = new Thread(() -> {\n    synchronized (lock) { }\n});\nsynchronized (lock) {\n    thread.start();\n    Thread.sleep(100);\n    System.out.println(thread.getState());\n}')),
    31: Q('C', 'Obudzony przez notify() wątek widzi, że blokada jest zajęta. Jaki ma stan?', ['WAITING', 'RUNNABLE', 'BLOCKED', 'NEW'], 'Czeka już na blokadę, a nie na sygnał. Ruszy, gdy wywołujący notify() wyjdzie z bloku.'),
    32: Q('B', 'Czy notify() od razu oddaje blokadę obudzonemu wątkowi?', ['Tak, w tej samej chwili', 'Nie, dopiero po wyjściu z bloku synchronized', 'Tak, ale tylko raz', 'Nie, nigdy'], 'Reszta kodu w bloku wykona się najpierw. Dlatego nie śpij po notify().'),
    33: Q('A', 'Które narzędzie pokaże stany wszystkich wątków działającego programu?', ['jstack', 'javac', 'jar', 'javadoc'], 'Podajesz numer procesu, który znajdziesz przez jps. Program działa przy tym dalej.'),
    34: Q('C', 'Zrzut wątków zrobiony raz pokazuje BLOCKED. Czemu warto zrobić trzy w odstępach?', ['Pierwszy jest zawsze błędny', 'Bo jstack wymaga trzech prób', 'Żeby odróżnić chwilę czekania od zawieszenia', 'Żeby odblokować wątek'], 'Ten sam wątek w tym samym miejscu na każdym zrzucie to poważny znak.'),
    35: Q('A', 'Dwa wątki są BLOCKED i każdy trzyma blokadę, na którą czeka drugi. Co to jest?', ['Zakleszczenie', 'Zwykła kolejka', 'Pula wątków', 'Koniec programu'], 'Samo nigdy nie minie. jstack potrafi to wykryć i wypisać.'),
    36: Q('C', 'Procesor zajęty w 100%, a program nie robi postępu. Jakiego stanu szukasz w zrzucie?', ['WAITING', 'BLOCKED', 'RUNNABLE', 'NEW'], 'Czekające wątki nie używają procesora. Szukaj pętli, która się nie kończy.'),
    37: Q('A', 'Procesor prawie bezczynny, a żądania stoją. Co jest bardziej prawdopodobne?', ['Wątki czekają na blokadę, bazę lub sieć', 'Wątki liczą w nieskończonej pętli', 'Procesor jest za wolny', 'Za mało kodu'], 'Szybszy procesor nic nie da. Zobacz, na co czekają wątki.'),
    38: Q('B', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'isAlive() jest prawdą tylko między startem a końcem.', M('', 'Thread thread = new Thread(() -> {});\nboolean before = thread.isAlive();\nthread.start();\nthread.join();\nSystem.out.println(before + " " + thread.isAlive());')),
    39: Q('D', 'W których stanach isAlive() daje true?', ['Tylko w RUNNABLE', 'We wszystkich', 'W NEW i RUNNABLE', 'We wszystkich poza NEW i TERMINATED'], 'Wątek, który śpi lub czeka, wystartował i jeszcze nie skończył.'),
    40: Q('C', 'Który stan może wystąpić w życiu wątku tylko raz?', ['RUNNABLE', 'BLOCKED', 'NEW', 'WAITING'], 'Do NEW i TERMINATED nie da się wrócić. Między pracą a czekaniem można przechodzić wiele razy.'),
    41: Q('D', 'Wątek po sleep(100) ma iść dalej, ale wszystkie rdzenie są zajęte. Jaki ma stan?', ['TIMED_WAITING', 'BLOCKED', 'WAITING', 'RUNNABLE'], 'Czas minął, więc jest gotowy. Czeka tylko na wolny rdzeń.'),
    42: Q('D', 'future.get() na niegotowym wyniku. Jaki stan ma wywołujący?', ['RUNNABLE', 'BLOCKED', 'TERMINATED', 'WAITING'], 'Lepiej get(5, TimeUnit.SECONDS): wtedy jest limit i stan TIMED_WAITING.'),
    43: Q('D', 'Main wywołał join() na trzech wątkach po kolei. Pierwszy jeszcze działa. Jaki stan ma main?', ['RUNNABLE', 'BLOCKED', 'NEW', 'WAITING'], 'Czeka na koniec pierwszego wątku bez limitu czasu.'),
    44: Q('B', 'Co wypisze:', ['RUNNABLE', 'WAITING', 'BLOCKED', 'TERMINATED'], 'park() zatrzymuje wątek, aż ktoś wywoła unpark().', M('', 'Thread thread = new Thread(() -> java.util.concurrent.locks.LockSupport.park());\nthread.start();\nThread.sleep(100);\nSystem.out.println(thread.getState());\njava.util.concurrent.locks.LockSupport.unpark(thread);')),
    45: Q('C', 'unpark(t) wywołano przed park() w wątku t. Co zrobi park()?', ['Będzie czekać bez końca', 'Rzuci wyjątek', 'Wróci od razu', 'Zakończy wątek'], 'unpark() zostawia jedną przepustkę. Tym różni się od notify().'),
    46: Q('B', 'Czego nie dowiesz się z samego getState()?', ['Czy wątek skończył', 'Na którą blokadę czeka wątek', 'Czy wątek wystartował', 'Czy czeka z limitem'], 'Obiekt blokady i linię kodu pokaże zrzut wątków.'),
    47: Q('C', 'W zrzucie widać: TIMED_WAITING (sleeping). Skąd to słowo?', ['Od nazwy wątku', 'Z komentarza w kodzie', 'Z rodzaju czekania: Thread.sleep()', 'Z priorytetu'], 'Inne dopiski to np. (parking) i (on object monitor). Pomagają odróżnić źródło czekania.'),
    48: Q('C', 'Który stan nie zajmuje procesora, ale zajmuje pamięć?', ['Tylko NEW', 'Żaden', 'WAITING', 'Tylko RUNNABLE'], 'Czekający wątek nadal ma swój stos. Tysiące takich wątków też kosztują.'),
    49: Q('A', 'Thread.currentThread().getState() we własnym wątku. Co zawsze zwróci?', ['RUNNABLE', 'WAITING', 'NEW', 'Losowy stan'], 'Skoro wykonuje tę linię, to właśnie działa.'),
    50: Q('D', 'Trzy wątki czekają na lock.wait(). Wywołano raz lock.notify(). Ile nadal czeka na sygnał?', ['0', '1', '3', '2'], 'Budzi się jeden. Jeśli nikt nie da kolejnego sygnału, dwa pozostałe zostaną.'),
    51: Q('B', 'Te same trzy wątki i notifyAll(). Czy wszystkie ruszą w tej samej chwili?', ['Tak, naraz', 'Nie, po kolei odzyskują blokadę', 'Nie, ruszy tylko jeden, a reszta zaśnie', 'Tak, ale bez blokady'], 'Każdy musi wrócić do bloku synchronized, a tam mieści się jeden.'),
    52: Q('C', 'lock.wait(1000) i nikt nie dał sygnału. Co po sekundzie?', ['TimeoutException', 'Czeka dalej', 'wait() wraca, jeśli blokada jest wolna', 'Wątek się kończy'], 'Nie ma informacji, czy minął czas, czy przyszedł sygnał. Sprawdź warunek.'),
    53: Q('A', 'Minął limit w wait(1000), ale blokadę trzyma inny wątek. Co wtedy?', ['Wątek czeka na blokadę jako BLOCKED', 'Wchodzi do bloku mimo to', 'Dostaje wyjątek', 'Czeka kolejne 1000 ms na sygnał'], 'Limit dotyczy czekania na sygnał. Na blokadę można czekać dłużej.'),
    54: Q('B', 'Co wypisze:', ['WAITING', 'RUNNABLE', 'NEW', 'BLOCKED'], 'Wątek jest w trakcie pętli, więc pracuje.', M('', 'long end = System.nanoTime() + 400_000_000L;\nThread thread = new Thread(() -> {\n    while (System.nanoTime() < end) { }\n});\nthread.start();\nThread.sleep(100);\nSystem.out.println(thread.getState());')),
    55: Q('D', 'Czemu test „stan po start() to RUNNABLE” czasem zawodzi?', ['start() bywa pomijany', 'getState() zwraca losowe wartości', 'RUNNABLE działa tylko w main', 'Wątek mógł już skończyć albo zasnąć'], 'Pewne jest tylko to, że po start() nie zobaczysz NEW.'),
    56: Q('A', 'Jak w teście poczekać, aż wątek na pewno dojdzie do wybranego miejsca?', ['Użyć CountDownLatch w tym miejscu', 'Dać sleep(10) i liczyć na szczęście', 'Sprawdzić jego priorytet', 'Wywołać start() drugi raz'], 'Wątek sam daje znak, że dotarł. Nie trzeba zgadywać czasu.'),
    57: Q('A', 'Ile czasu wątek może być BLOCKED?', ['Dowolnie długo, nie ma limitu', 'Najwyżej sekundę', 'Tyle, ile podasz w synchronized', 'Do pierwszego interrupt()'], 'Gdy potrzebny jest limit, użyj ReentrantLock.tryLock(czas).'),
    58: Q('C', 'Który stan ma wątek czekający przez lock.tryLock(2, SECONDS)?', ['BLOCKED', 'RUNNABLE', 'TIMED_WAITING', 'NEW'], 'Jest limit czasu. Po dwóch sekundach metoda zwróci false.'),
    59: Q('A', 'Wątek wirtualny śpi. Jaki stan pokaże getState()?', ['TIMED_WAITING', 'RUNNABLE', 'VIRTUAL', 'NEW'], 'Stany są te same. Różnica jest taka, że w czasie snu oddaje on wątek systemowy.'),
    60: Q('D', 'Wątek A trzyma blokadę i robi b.join(). Wątek B chce wejść do tego samego bloku. Jakie są stany?', ['Oba RUNNABLE', 'A BLOCKED, B WAITING', 'Oba TERMINATED', 'A WAITING, B BLOCKED'], 'Czekają na siebie nawzajem bez końca. Nie wywołuj join() w bloku synchronized.'),
    61: Q('D', 'Wyświetlasz stan wątku w dzienniku co minutę. Do czego to dobre?', ['Do przyspieszenia wątku', 'Do sterowania pracą', 'Do zwalniania blokad', 'Do zauważenia, że coś długo stoi'], 'To pomoc przy szukaniu błędów. Sam odczyt nic nie naprawi.'),
    62: Q('C', 'Kod zapisuje bazę wewnątrz synchronized. Co zobaczysz przy dużym ruchu?', ['Wątki TERMINATED', 'Wątki NEW', 'Jeden RUNNABLE, reszta BLOCKED', 'Wszystkie TIMED_WAITING'], 'Wszyscy czekają na jeden zapis. W bloku trzymaj tylko krótkie operacje na pamięci.'),
    63: Q('B', 'Co wypisze:', ['RUNNABLE', 'TERMINATED', 'NEW', 'WAITING'], 'Drugi start() się nie udał, a stan się nie zmienił.', M('', 'Thread thread = new Thread(() -> {});\nthread.start();\nthread.join();\ntry {\n    thread.start();\n} catch (IllegalThreadStateException e) {\n    System.out.println(thread.getState());\n}')),
    64: Q('A', 'Dwa wątki czekają na dwóch różnych obiektach. Wywołano a.notifyAll(). Kto się obudzi?', ['Tylko czekający na a', 'Oba', 'Żaden', 'Losowy'], 'Sygnał dotyczy jednego obiektu. Pomylenie obiektów to częsty powód zawieszenia.'),
    65: Q('C', 'Która metoda należy do Object, a nie do Thread?', ['sleep()', 'join()', 'wait()', 'getState()'], 'Czekać można na każdym obiekcie, bo każdy może być blokadą.'),
    66: Q('B', 'Wywołano worker.wait() zamiast worker.join(). Co się stanie bez synchronized?', ['Poczeka na koniec wątku', 'Poleci IllegalMonitorStateException', 'Uśpi wątek worker', 'Nic'], 'Nazwy są podobne, ale wait() dotyczy sygnałów na obiekcie. Chodziło o join().'),
    67: Q('D', 'Która para jest dobrana dobrze?', ['BLOCKED: sleep()', 'WAITING: praca w pętli', 'TIMED_WAITING: wait() bez limitu', 'BLOCKED: zajęty synchronized'], 'sleep() i czekanie z limitem to TIMED_WAITING, a praca to RUNNABLE.'),
    68: Q('A', 'Dlaczego w stanach Javy nie ma RUNNING?', ['JVM nie śledzi przydziału rdzeni', 'Wątki nigdy naprawdę nie działają', 'Nazwę usunięto z powodu błędu', 'RUNNING oznacza cały program'], 'Zmienia się to bardzo często i zależy od systemu. Java łączy oba przypadki w RUNNABLE.'),
    69: Q('C', 'W zrzucie: „waiting to lock <0x7a> (held by thread main)”. Co z tego wynika?', ['main czeka na ten wątek', 'Blokada jest wolna', 'Blokadę trzyma main', 'Adres pamięci jest uszkodzony'], 'Teraz sprawdź, co robi main. To on wstrzymuje resztę.'),
    70: Q('C', 'Co jest pewne, gdy getState() zwróci TERMINATED?', ['Praca się udała', 'Wątek był w puli', 'Wątek już nic nie wykona', 'Cały program się skończył'], 'To jedyny stan poza chwilą odczytu pewny na zawsze.'),
    71: Q('A', 'Pętla while (t.getState() != TERMINATED) {} zamiast t.join(). Co jest gorsze?', ['Zajmuje rdzeń podczas czekania', 'Skończy się za wcześnie', 'Zatrzyma wątek t', 'Nie skompiluje się'], 'join() czeka bez użycia procesora i lepiej pokazuje zamiar.'),
    72: Q('C', 'Co wypisze:', ['WAITING', 'NEW', 'BLOCKED', 'RUNNABLE'], 'Wątek dostał sygnał, ale main nadal trzyma blokadę.', M('', 'Object lock = new Object();\nThread thread = new Thread(() -> {\n    synchronized (lock) {\n        try {\n            lock.wait();\n        } catch (InterruptedException e) { }\n    }\n});\nthread.start();\nThread.sleep(100);\nsynchronized (lock) {\n    lock.notify();\n    Thread.sleep(100);\n    System.out.println(thread.getState());\n}')),
    73: Q('B', 'Wątek obsługuje kolejkę: take(), praca, take(), praca… Jakie stany będą się powtarzać?', ['NEW i TERMINATED', 'WAITING i RUNNABLE', 'Tylko BLOCKED', 'NEW i RUNNABLE'], 'Czeka na element, pracuje i wraca do czekania. Tak żyją wątki w puli.'),
    74: Q('A', 'Wątek ma WAITING od godziny. Czy to zawsze błąd?', ['Nie, zależy, na co czeka', 'Tak, po minucie powinien skończyć', 'Tak, WAITING oznacza awarię', 'Nie, bo to samo co RUNNABLE'], 'Wątek czekający na zadania jest w porządku. Czekający na odpowiedź, która nie przyjdzie, już nie.'),
    75: Q('C', 'Jak ochronić się przed czekaniem bez końca na cudzy sygnał?', ['Zwiększyć priorytet', 'Zmienić nazwę wątku', 'Użyć wersji z limitem czasu', 'Wywołać getState()'], 'Po upływie limitu można spróbować ponownie albo zgłosić błąd.'),
    76: Q('B', 'Debugger zatrzymał program na punkcie przerwania. Czemu inne wątki mogą nadal działać?', ['To błąd debuggera', 'Można ustawić zatrzymanie tylko jednego wątku', 'Punkt przerwania dotyczy tylko main', 'Wątki nie mają stanów w debuggerze'], 'W IDE wybierasz: zatrzymaj wszystkie albo tylko ten. To zmienia kolejność zdarzeń.'),
    77: Q('D', 'Błąd z wątkami znika, gdy uruchamiasz program w debuggerze. Czemu?', ['Debugger naprawia kod', 'Debugger wyłącza wątki', 'Błędu nigdy nie było', 'Zatrzymania zmieniają kolejność wątków'], 'Pomaga dziennik z nazwą wątku i zrzut wątków w chwili awarii.'),
    78: Q('B', 'Wątek czeka na wpis użytkownika: scanner.nextLine(). Jaki stan jest typowy?', ['WAITING', 'RUNNABLE', 'BLOCKED', 'NEW'], 'To czekanie na system, tak jak przy zwykłym odczycie z sieci.'),
    79: Q('B', 'Czy wątek może przejść z WAITING do BLOCKED bez wykonania własnego kodu?', ['Nie, zawsze jest RUNNABLE', 'Tak, po notify() przy zajętej blokadzie', 'Tak, po sekundzie', 'Nie, to ten sam stan'], 'Sygnał już przyszedł, ale zanim wykona następną linię, musi odzyskać blokadę.'),
    80: Q('C', 'Które działanie wykona się w stanie NEW?', ['Kod metody run()', 'Czekanie na blokadę', 'setName() wywołane z main', 'sleep() tego wątku'], 'Obiekt można już ustawiać. Własnego kodu wątek jeszcze nie wykonuje.'),
    81: Q('D', 'setDaemon(true) na wątku, który już działa. Co się stanie?', ['Zmieni się od razu', 'Zmieni się po końcu', 'Nic', 'Poleci IllegalThreadStateException'], 'Rodzaj wątku ustala się przed start().'),
    82: Q('B', 'Wątek ma stan TIMED_WAITING przez sleep(60000). Jak skończyć jego sen wcześniej?', ['notify()', 'interrupt()', 'start()', 'unpark()'], 'sleep() reaguje tylko na przerwanie albo upływ czasu. notify() budzi z wait().'),
    83: Q('B', 'Który wątek obudzi lock.notify(), gdy na lock nikt nie czeka?', ['Najstarszy w programie', 'Żaden, sygnał przepada', 'Wątek main', 'Pierwszy, który zacznie czekać później'], 'Nie poleci też żaden błąd, dlatego taką pomyłkę trudno zauważyć.'),
    84: Q('C', 'Co wypisze:', ['WAITING', 'RUNNABLE', 'TIMED_WAITING', 'BLOCKED'], 'wait() z liczbą ma limit czasu. Samo wait() dałoby WAITING.', M('', 'Object lock = new Object();\nThread thread = new Thread(() -> {\n    synchronized (lock) {\n        try {\n            lock.wait(500);\n        } catch (InterruptedException e) { }\n    }\n});\nthread.start();\nThread.sleep(100);\nSystem.out.println(thread.getState());')),
    85: Q('B', 'Aplikacja webowa ma 200 wątków. Wszystkie czekają na odpowiedź wolnego serwisu. Co z nowymi żądaniami?', ['Obsłużą się normalnie', 'Będą stać w kolejce', 'Przejmą zajęte wątki', 'Dostaną więcej pamięci'], 'Nie ma wolnego wątku. Pomaga limit czasu na wywołanie serwisu.'),
    86: Q('C', 'Które czekanie da się przerwać przez interrupt()?', ['BLOCKED na synchronized', 'Zwykły odczyt z gniazda', 'WAITING w join()', 'Długa pętla bez sprawdzania'], 'Zwykłe wait(), join() i sleep() reagują wyjątkiem. Pozostałe nie zauważą prośby od razu.'),
    87: Q('A', 'Jakiego typu jest wynik getState()?', ['Thread.State, czyli enum', 'String', 'int', 'boolean'], 'Możesz go porównywać przez == i użyć w switch.'),
    88: Q('C', 'Wątek czeka na zakończenie innego przez join(). Kto daje mu sygnał?', ['Programista przez notify()', 'Nikt, sprawdza co sekundę', 'JVM, gdy tamten wątek się skończy', 'Garbage collector'], 'Dlatego join() nie wymaga od ciebie żadnego dodatkowego kodu.'),
    89: Q('A', 'Wątek skończył, a zmienna thread nadal istnieje. Co można z nim zrobić?', ['Odczytać nazwę i stan', 'Uruchomić go ponownie', 'Zmienić go na NEW', 'Obudzić przez notify()'], 'Obiekt działa jak każdy inny. Zniknie dopiero, gdy nikt nie będzie go używać.'),
    90: Q('D', 'W zrzucie nazwy wątków to Thread-0 do Thread-87. Jaki to kłopot?', ['Program ma za mało wątków', 'Stany są przez to błędne', 'jstack ich nie pokaże', 'Nie wiadomo, który co robi'], 'Nazwy typu „mail-3” od razu wskazują część programu.'),
    91: Q('B', 'Który zapis poprawnie czeka na ready == true?', ['if (!ready) lock.wait();', 'while (!ready) lock.wait();', 'while (!ready) { }', 'lock.wait(ready);'], 'Całość musi być w synchronized (lock). Pusta pętla zajmowałaby procesor.'),
    92: Q('D', 'Pole ready zmieniono, ale zapomniano o notifyAll(). Co z wątkiem w wait() bez limitu?', ['Sam zauważy zmianę', 'Obudzi się po sekundzie', 'Dostanie wyjątek', 'Będzie czekać dalej'], 'Śpiący wątek nie sprawdza pola. Potrzebuje sygnału.'),
    93: Q('A', 'Co lepiej wybrać w nowym kodzie zamiast ręcznego wait() i notify()?', ['BlockingQueue lub CountDownLatch', 'Pętlę ze sprawdzaniem stanu', 'Thread.stop()', 'Wyższy priorytet'], 'Mają te zasady już w środku, więc trudniej o zgubiony sygnał.'),
    94: Q('C', 'Czemu łańcuch C czeka na B, B czeka na A jest bezpieczny?', ['Bo ma trzy wątki', 'Bo join() ma ukryty limit', 'Bo nikt nie czeka na C ani w kółko', 'Bo A ma wyższy priorytet'], 'Kłopot zaczyna się, gdy ostatni czeka na pierwszego. Wtedy powstaje koło.'),
    95: Q('D', 'Podgląd stanu co 100 ms nie pokazał BLOCKED. Czy to znaczy, że wątek nigdy nie czekał na blokadę?', ['Tak, na pewno', 'Tak, jeśli podgląd był długi', 'Nie, BLOCKED jest niewidoczny', 'Nie, mógł czekać krótko między odczytami'], 'Próbki pokazują tylko wybrane chwile. Dokładniejszy jest profiler, np. JFR.'),
    96: Q('B', 'Co wypisze:', ['4', '6', '5', '3'], 'values() zwraca wszystkie wartości enuma.', M('', 'System.out.println(Thread.State.values().length);')),
    97: Q('B', 'Co się stanie z blokadą, gdy w bloku synchronized poleci wyjątek?', ['Zostanie zajęta na zawsze', 'Zwolni się przy wyjściu z bloku', 'Przejdzie na main', 'Program się zatrzyma'], 'synchronized oddaje blokadę zawsze. Przy ReentrantLock musisz sam napisać unlock() w finally.'),
    98: Q('B', 'Wątek czeka na wynik zadania w tej samej puli o rozmiarze 1. Co zobaczysz?', ['Zadania wykonają się normalnie', 'WAITING bez końca', 'TERMINATED', 'Nową, większą pulę'], 'Jedyny wątek czeka na zadanie, którego nie ma kto wykonać.'),
    99: Q('D', 'Od czego zacząć, gdy program się zawiesił?', ['Od zwiększenia pamięci', 'Od zmiany priorytetów', 'Od dodania sleep()', 'Od zrzutu wątków'], 'Pokaże, kto czeka i na co. Zrób go, zanim uruchomisz program ponownie.'),
    100: Q('D', 'Które zdanie jest prawdziwe?', ['BLOCKED i WAITING to to samo', 'Wątek RUNNABLE zawsze zajmuje rdzeń', 'TERMINATED można uruchomić ponownie', 'WAITING nie ma limitu czasu'], 'Limit zmienia stan na TIMED_WAITING. BLOCKED dotyczy tylko synchronized.'),
  },
  grafiki: [
    { plik: 'q-metody', pytania: [6, 7, 11, 12, 16, 58], svg: ['warstwy', { title: 'Jaki stan da to wywołanie?',
      alt: 'join, take, lock dają WAITING; z czasem TIMED_WAITING; synchronized BLOCKED; odczyt z sieci RUNNABLE.',
      rows: [{ name: 'join(), take()', desc: 'bez limitu czasu', tag: 'WAITING', tone: 'vio' }, { name: 'lock.lock()', desc: 'zajęty ReentrantLock', tag: 'WAITING', tone: 'vio' }, { name: 'sleep(), tryLock()', desc: 'z podanym czasem, także join(100)', tag: 'TIMED_WAITING', tone: 'host' }, { name: 'synchronized', desc: 'zajęty blok', tag: 'BLOCKED', tone: 'no' }, { name: 'socket.read()', desc: 'zwykły odczyt z sieci', tag: 'RUNNABLE', tone: 'ok' }], note: 'Jest limit czasu? Szukaj słowa TIMED.' }] },
    { plik: 'q-zycie', pytania: [2, 9, 10, 40, 63], svg: ['przeplyw', { title: 'Życie wątku idzie w jedną stronę',
      alt: 'NEW, start, RUNNABLE, czekanie i powrót, TERMINATED bez powrotu.',
      steps: [{ code: 'NEW', lines: ['przed', 'start()'], tone: 'brak' }, { code: 'RUNNABLE', lines: ['pracuje'], tone: 'ok' }, { code: 'czekanie', lines: ['BLOCKED lub', '...WAITING'], tone: 'host' }, { code: 'RUNNABLE', lines: ['wraca, nawet', 'wiele razy'], tone: 'ok' }, { code: 'TERMINATED', lines: ['koniec,', 'bez powrotu'], tone: 'no' }],
      note: 'Do powtórki zadania potrzebny jest nowy Thread.' }] },
    { plik: 'q-zrzut', pytania: [17, 18, 19, 36, 37], svg: ['warstwy', { title: 'Co podpowiada zrzut wątków?',
      alt: 'Wiele BLOCKED to wąskie gardło, RUNNABLE i 100% procesora to pętla, RUNNABLE i bezczynny procesor to sieć, WAITING w puli to norma.',
      rows: [{ name: 'wiele BLOCKED', desc: 'kolejka do jednego synchronized', tag: 'wąskie gardło', tone: 'no' }, { name: 'RUNNABLE, CPU 100%', desc: 'może pętla bez końca', tag: 'zła pętla', tone: 'no' }, { name: 'RUNNABLE, CPU 0%', desc: 'czekanie na sieć lub dysk', tag: 'sprawdź stos', tone: 'host' }, { name: 'pula w WAITING', desc: 'czeka na zadania', tag: 'norma', tone: 'ok' }], note: 'Zrób trzy zrzuty co kilka sekund i porównaj.' }] },
    { plik: 'q-interrupt', pytania: [28, 29, 82, 86], svg: ['warstwy', { title: 'Czy interrupt() skończy czekanie?',
      alt: 'sleep i join tak, wait tak po odzyskaniu blokady, synchronized nie, odczyt z sieci nie.',
      rows: [{ name: 'sleep(), join()', desc: 'InterruptedException', tag: 'tak', tone: 'ok' }, { name: 'wait()', desc: 'wyjątek po odzyskaniu blokady', tag: 'tak', tone: 'ok' }, { name: 'synchronized', desc: 'zostaje tylko znacznik', tag: 'nie', tone: 'no' }, { name: 'socket.read()', desc: 'zamknij gniazdo', tag: 'nie', tone: 'no' }], note: 'Zamiast synchronized możesz użyć lockInterruptibly().' }] },
    { plik: 'q-sygnal', pytania: [25, 27, 83, 91, 92], svg: ['warstwy', { title: 'Czy sygnał dotrze?',
      alt: 'notify przed wait bez warunku przepada, z polem ready nie, zmiana pola bez notify nie budzi, unpark przed park działa.',
      rows: [{ name: 'notify(), wait()', desc: 'sygnał przed czekaniem', tag: 'przepada', tone: 'no' }, { name: 'ready i while', desc: 'warunek sprawdzany przed wait()', tag: 'działa', tone: 'ok' }, { name: 'samo ready = true', desc: 'śpiący nie sprawdza pola', tag: 'czeka dalej', tone: 'no' }, { name: 'unpark(), park()', desc: 'przepustka zostaje na później', tag: 'działa', tone: 'ok' }], note: 'Zmień pole, wywołaj notifyAll() i sprawdzaj w pętli while.' }] },
  ],
};
