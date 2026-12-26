// 05/20 Synchronizatory: CountDownLatch, CyclicBarrier, Semaphore
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', CDL = C + 'CountDownLatch', CB = C + 'CyclicBarrier', BB = C + 'BrokenBarrierException', TE = C + 'TimeoutException', SE = C + 'Semaphore', TU = C + 'TimeUnit', AI = C + 'atomic.AtomicInteger', TLR = C + 'ThreadLocalRandom', CLQ = C + 'ConcurrentLinkedQueue';
const START = `interface Task {
    void run() throws Exception;
}

static Thread start(Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (Exception e) {
            System.out.println("wyjątek: " + e.getClass().getSimpleName());
        }
    });
    thread.start();
    return thread;
}

`;
const RUN = `interface Job {
    void run(int number) throws Exception;
}

// uruchamia wątki, czeka na wszystkie i zwraca czas w ms
static long runThreads(int count, Job job) throws InterruptedException {
    long start = System.nanoTime();
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int number = i;
        threads[i] = new Thread(() -> {
            try {
                job.run(number);
            } catch (Exception e) {
                System.out.println("wyjątek: " + e.getClass().getSimpleName());
            }
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - start) / 1_000_000;
}

`;
const RANDOM = `static void randomSleep(int from, int to) throws InterruptedException {
    Thread.sleep(ThreadLocalRandom.current().nextInt(from, to));
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Blokady chronią dane. Czasem jednak chodzi o coś innego: poczekać, aż wszyscy skończą, ruszyć razem albo wpuścić najwyżej trzech naraz. Do każdej z tych sytuacji Java ma gotową klasę.' },
    { naglowek: 'Czym są synchronizatory', nowyNaglowek: 'Trzy klasy', tekst: '- `CountDownLatch`: odlicza zdarzenia do zera i wtedy puszcza czekających. Działa raz.\n- `CyclicBarrier`: wątki czekają na siebie nawzajem i ruszają razem. Działa wiele razy.\n- `Semaphore`: ma określoną liczbę pozwoleń. Kto nie dostał, czeka na zwrot.' },
    { naglowek: 'Trzy synchronizatory jako trzy sytuacje z życia', nowyNaglowek: 'Trzy sytuacje z życia', tekst: '**Latch:** autobus rusza, gdy odliczono 30 pasażerów. **Barrier:** wycieczka zbiera się przy każdym muzeum i dopiero razem idzie dalej. **Semaphore:** parking na 3 auta, a czwarte czeka przy szlabanie, aż któreś wyjedzie.' },
    { naglowek: 'Kiedy który synchronizator', nowyNaglowek: 'Który wybrać?', tekst: 'Zapytaj, na co czeka wątek: na zdarzenia, na inne wątki czy na wolne miejsce.', kod: `CountDownLatch   czekam, aż stanie się N rzeczy
CyclicBarrier    czekam, aż dojdą wszyscy z grupy
Semaphore        czekam na jedno z N miejsc`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Na co czeka wątek?',
      alt: 'CountDownLatch na zdarzenia raz, CyclicBarrier na innych uczestników wiele razy, Semaphore na wolne miejsce.',
      rows: [{ name: 'CountDownLatch', desc: 'aż licznik zdarzeń spadnie do zera', tag: 'jeden raz', tone: 'net' }, { name: 'CyclicBarrier', desc: 'aż dojdą wszyscy z grupy', tag: 'co rundę', tone: 'vio' }, { name: 'Semaphore', desc: 'aż ktoś zwolni miejsce', tag: 'limit naraz', tone: 'ok' }], note: 'Żadna z nich sama nie chroni Twoich pól przed zmianą przez kilka wątków.' }] } },
    { naglowek: 'CountDownLatch — czekanie na N zadań', nowyNaglowek: 'CountDownLatch: poczekaj na wszystkich', tekst: 'Każdy wątek na końcu odlicza. Zawsze w `finally`, żeby odliczył także po błędzie:', kod: `CountDownLatch done = new CountDownLatch(3);

// w każdym z trzech wątków:
try {
    loadModule();
} finally {
    done.countDown();
}

// wątek czekający:
if (!done.await(5, TimeUnit.SECONDS)) {
    System.out.println("Brakuje: " + done.getCount());
}` },
    { naglowek: 'CyclicBarrier — punkt synchronizacji wieloetapowej', nowyNaglowek: 'CyclicBarrier: spotkanie co rundę', tekst: 'Ostatni przybyły wykonuje wspólną czynność, a potem ruszają wszyscy. Bariera od razu jest gotowa na następną rundę:', kod: `CyclicBarrier barrier = new CyclicBarrier(3,
        () -> System.out.println("runda skończona"));

// w każdym z trzech wątków:
for (int round = 0; round < 5; round++) {
    computeMyPart();
    barrier.await(); // czekam na pozostałych
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Jedna runda bariery na trzy wątki',
      alt: 'Pierwszy czeka, drugi czeka, trzeci wykonuje wspólną czynność, wszyscy ruszają.',
      steps: [{ code: 'A: await()', lines: ['pierwszy,', 'czeka'], tone: 'host' }, { code: 'B: await()', lines: ['drugi,', 'czeka'], tone: 'host' }, { code: 'C: await()', lines: ['ostatni, robi', 'wspólną czynność'], tone: 'vio' }, { code: 'A, B, C', lines: ['ruszają,', 'nowa runda'], tone: 'ok' }],
      note: 'Bez trzeciego wątku pierwsze dwa czekałyby na zawsze.' }] } },
    { naglowek: 'Jak wybrać właściwy synchronizator', nowyNaglowek: 'Semaphore: najwyżej trzech naraz', tekst: '`acquire()` stoi przed `try`, a `release()` w `finally`. Kto nie dostał pozwolenia, nie może go oddawać:', kod: `Semaphore places = new Semaphore(3);

places.acquire();
try {
    download(file);
} finally {
    places.release();
}` },
    { naglowek: 'CountDownLatch jest jednorazowy', nowyNaglowek: 'Co warto wiedzieć', tekst: '- Licznik `CountDownLatch` nie wraca. Na drugi raz utwórz nowy obiekt.\n- `CountDownLatch(1)` to brama startowa: jedno `countDown()` puszcza wszystkich.\n- Dane zapisane przed `countDown()` są widoczne po `await()`.\n- `Semaphore` nie pamięta, kto wziął pozwolenie. Oddać może inny wątek.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Test czeka, aż kilka wątków skończy.\n- Aplikacja przyjmuje żądania dopiero po wczytaniu modułów.\n- Obliczenia w rundach, np. symulacja pogody.\n- Najwyżej 10 zapytań naraz do cudzego serwisu.' },
    { naglowek: 'Pułapka: brak timeoutu prowadzi do trwałego zawieszenia', nowyNaglowek: 'Pułapki', tekst: '- Wątek padł przed `countDown()`: czekający stoi na zawsze.\n- Bariera na 4, a wątków jest 3: nikt nie ruszy.\n- `release()` bez `acquire()`: limit po cichu rośnie.\n- `Semaphore(1)` wzięty dwa razy przez ten sam wątek: zatrzyma się na sobie.\n- `wait()` zamiast `await()`: kompiluje się, ale rzuca wyjątek.' },
    { naglowek: 'await() bez timeoutu — ryzyko wiecznego oczekiwania', nowyNaglowek: 'Źle: odliczanie bez finally', tekst: 'Wyjątek w `loadModule()` pomija odliczenie:', kod: `loadModule();        // wyjątek
done.countDown();    // tu nie dojdziemy

// a tam ktoś czeka bez końca:
done.await();` },
    { naglowek: 'Naprawa: await() z timeoutem jako bezpiecznik', nowyNaglowek: 'Dobrze: finally, limit i lista błędów', tekst: 'Zero na liczniku mówi tylko „wszyscy skończyli”, a nie „wszystkim się udało”. Dlatego błędy zapisuj osobno:', kod: `try {
    loadModule();
} catch (RuntimeException e) {
    errors.add(e); // kolekcja bezpieczna dla wątków
} finally {
    done.countDown();
}` },
    { naglowek: 'Katalog metod: CountDownLatch / CyclicBarrier / Semaphore', nowyNaglowek: 'Metody, które warto znać', tekst: 'Po limicie latch i semafor zwracają `false`, a bariera rzuca wyjątek:', kod: `latch.countDown()               odlicz jeden
latch.await()                   czekaj na zero
latch.await(5, SECONDS)         true albo false po limicie
latch.getCount()                ile zostało

barrier.await()                 czekaj na grupę
barrier.await(5, SECONDS)       po limicie TimeoutException
barrier.isBroken()              czy zepsuta
barrier.reset()                 zacznij od nowa

semaphore.acquire()             weź pozwolenie, czekaj
semaphore.acquire(3)            weź trzy naraz
semaphore.tryAcquire()          bez czekania: true/false
semaphore.tryAcquire(1, SECONDS)  z limitem
semaphore.release()             oddaj
semaphore.availablePermits()    ile wolnych` },
    { naglowek: 'Kiedy stosować synchronizatory zamiast ręcznego wait/notify', nowyNaglowek: 'Gotowa klasa czy wait/notify?', tekst: 'Gdy sytuacja pasuje do jednej z trzech klas, użyj jej. Mają już w sobie pętlę, budzenie i ochronę przed fałszywą pobudką. Do przekazywania danych między wątkami weź kolejkę, a do odebrania wyniku zadania `Future` z następnych lekcji.' },
    { naglowek: 'Podsumowanie', tekst: '`CountDownLatch` czeka na zdarzenia, `CyclicBarrier` na innych uczestników, a `Semaphore` na wolne miejsce. Odliczaj i oddawaj pozwolenia w `finally`, a przy czekaniu ustaw limit.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Trzy moduły wczytują się w osobnych wątkach 50, 100 i 150 ms. Main czeka przez CountDownLatch najwyżej 5 s i wypisuje, ile czekał.', hint: 'countDown() w finally. Czas ma być bliski najdłuższemu modułowi.', solution: imp(CDL, TU) + START + main(`CountDownLatch loaded = new CountDownLatch(3);
long start = System.nanoTime();
for (int i = 1; i <= 3; i++) {
    int millis = i * 50;
    start(() -> {
        try {
            Thread.sleep(millis);
        } finally {
            loaded.countDown(); // także po błędzie
        }
    });
}
System.out.println("zostało " + loaded.getCount()); // zwykle 3
boolean all = loaded.await(5, TimeUnit.SECONDS);
System.out.println("wszystkie: " + all + " po około " + (System.nanoTime() - start) / 1_000_000 + " ms"); // true, 150
System.out.println("zostało " + loaded.getCount()); // 0`) },
    2: { prompt: 'Pięć wątków pracuje, ale piąty trwa 300 ms. Czekaj najwyżej 100 ms, wypisz, ilu brakuje, a potem poczekaj do końca.', hint: 'await z limitem zwraca false i niczego nie przerywa. Można czekać drugi raz.', solution: imp(CDL, TU) + START + main(`CountDownLatch done = new CountDownLatch(5);
for (int i = 1; i <= 5; i++) {
    int millis = i == 5 ? 300 : 10;
    start(() -> {
        try {
            Thread.sleep(millis);
        } finally {
            done.countDown();
        }
    });
}
boolean inTime = done.await(100, TimeUnit.MILLISECONDS);
System.out.println("na czas: " + inTime + ", brakuje " + done.getCount()); // false, 1
System.out.println("później: " + done.await(5, TimeUnit.SECONDS)); // true, spóźniony skończył`) },
    3: { prompt: 'Trzy wątki dochodzą do CyclicBarrier w różnym czasie. Sprawdź licznikiem, że nikt nie ruszył dalej, zanim doszli wszyscy.', hint: 'Przed await() zwiększ arrived. Po await() wartość musi wynosić 3.', solution: imp(CB, AI) + RUN + main(`CyclicBarrier barrier = new CyclicBarrier(3);
AtomicInteger arrived = new AtomicInteger(), early = new AtomicInteger();
runThreads(3, number -> {
    Thread.sleep(number * 40);
    System.out.println("doszedł " + number); // 0, 1, 2
    arrived.incrementAndGet();
    barrier.await();
    if (arrived.get() < 3) early.incrementAndGet();
});
System.out.println("ruszyło za wcześnie: " + early.get()); // 0`) },
    4: { prompt: 'Bariera na 4 wątki ze wspólną czynnością. Sprawdź, ile razy się wykona, w którym wątku i co zwraca await().', hint: 'await() zwraca, ilu jeszcze brakowało: ostatni dostaje 0. Wspólną czynność robi ostatni przybyły.', solution: imp(CB, AI) + RUN + main(`AtomicInteger runs = new AtomicInteger();
String[] who = new String[1];
CyclicBarrier barrier = new CyclicBarrier(4, () -> {
    runs.incrementAndGet();
    who[0] = Thread.currentThread().getName();
});
runThreads(4, number -> {
    Thread.currentThread().setName("wątek " + number);
    Thread.sleep(number * 30);
    int missing = barrier.await();
    if (missing == 0) System.out.println("ostatni: wątek " + number); // wątek 3
});
System.out.println("wykonań " + runs.get() + ", zrobił " + who[0]); // 1, wątek 3`) },
    5: { prompt: 'Semaphore(1) wpuszcza jednego naraz. Sprawdź to licznikiem dla 3 wątków. Potem pokaż różnicę wobec blokady: pozwolenie oddaje inny wątek.', hint: 'Semafor nie ma właściciela. ReentrantLock rzuciłby w tej sytuacji wyjątek.', solution: imp(SE, AI) + START + RUN + main(`Semaphore one = new Semaphore(1);
AtomicInteger inside = new AtomicInteger(), max = new AtomicInteger();
runThreads(3, number -> {
    one.acquire();
    try {
        max.accumulateAndGet(inside.incrementAndGet(), Math::max);
        Thread.sleep(20);
        inside.decrementAndGet();
    } finally {
        one.release();
    }
});
System.out.println("najwięcej naraz " + max.get()); // 1

one.acquire();                      // bierze main
start(() -> one.release()).join();  // oddaje inny wątek
System.out.println("wolne " + one.availablePermits()); // 1`) },
    6: { prompt: 'Śledź availablePermits() dla Semaphore(3): po wzięciu 1, po wzięciu 2 naraz, po oddaniu wszystkich i po jednym release() za dużo.', hint: 'Semafor nie sprawdza, czy oddajesz więcej, niż wziąłeś.', solution: imp(SE) + main(`Semaphore places = new Semaphore(3);
System.out.println("start " + places.availablePermits()); // 3
places.acquire();
System.out.println("po jednym " + places.availablePermits()); // 2
places.acquire(2);
System.out.println("po dwóch kolejnych " + places.availablePermits()); // 0
places.release(3);
System.out.println("po oddaniu " + places.availablePermits()); // 3
places.release(); // błąd w programie: limit urósł
System.out.println("po dodatkowym release() " + places.availablePermits()); // 4`) },
    7: { prompt: 'Brama startowa: 4 biegaczy czeka na CountDownLatch(1), main puszcza ich po 100 ms. Sprawdź, że nikt nie ruszył wcześniej, i zmierz rozrzut startów.', hint: 'Każdy zapisuje System.nanoTime() zaraz po await().', solution: imp(CDL, 'util.Arrays') + START + main(`CountDownLatch gate = new CountDownLatch(1);
long[] started = new long[4];
Thread[] runners = new Thread[4];
for (int i = 0; i < 4; i++) {
    int number = i;
    runners[i] = start(() -> {
        gate.await();
        started[number] = System.nanoTime();
    });
}
Thread.sleep(100);
long signal = System.nanoTime();
gate.countDown(); // jeden sygnał dla wszystkich
for (Thread runner : runners) runner.join();
Arrays.sort(started);
System.out.println("falstart: " + (started[0] < signal)); // false
System.out.println("rozrzut " + (started[3] - started[0]) / 1000 + " mikrosekund"); // bardzo mały`) },
    8: { prompt: 'Trzy wątki robią dwie rundy z tą samą barierą. Pokaż dla porównania, że CountDownLatch w drugiej rundzie nikogo już nie zatrzyma.', hint: 'Po zejściu do zera await() na latchu wraca od razu.', solution: imp(CB, CDL, AI, TU) + RUN + main(`AtomicInteger round = new AtomicInteger();
CyclicBarrier barrier = new CyclicBarrier(3, () -> System.out.println("koniec rundy " + round.incrementAndGet()));
runThreads(3, number -> {
    for (int i = 0; i < 2; i++) {
        Thread.sleep(number * 20);
        barrier.await();
    }
}); // koniec rundy 1, koniec rundy 2

CountDownLatch latch = new CountDownLatch(1);
latch.countDown();
latch.await(); // pierwszy raz
long start = System.nanoTime();
System.out.println(latch.await(1, TimeUnit.SECONDS)); // true, bez czekania
System.out.println("od razu: " + (System.nanoTime() - start < 500_000_000)); // true`) },
    9: { prompt: 'Jedyne pozwolenie jest zajęte. Pokaż poprawne tryAcquire() oraz błędne, w którym release() jest w finally także po nieudanej próbie. Co stanie się z limitem?', hint: 'Po błędnej wersji availablePermits() rośnie, choć nikt nie skończył pracy.', solution: imp(SE) + `static boolean good(Semaphore semaphore) {
    if (!semaphore.tryAcquire()) return false;
    try {
        return true; // praca
    } finally {
        semaphore.release();
    }
}

static boolean bad(Semaphore semaphore) {
    boolean acquired = false;
    try {
        acquired = semaphore.tryAcquire();
        return acquired;
    } finally {
        semaphore.release(); // źle: oddaje coś, czego mogliśmy nie dostać
    }
}

` + main(`Semaphore one = new Semaphore(1);
one.acquire(); // ktoś pracuje
System.out.println(good(one) + ", wolne " + one.availablePermits()); // false, 0
System.out.println(bad(one) + ", wolne " + one.availablePermits());  // false, 1 (!)
System.out.println("wejdzie drugi: " + one.tryAcquire()); // true, limit przestał działać`) },
    10: { prompt: 'Zrób pomiar z dwiema bramami: start(1) i koniec(3). Trzy wątki czekają na start, pracują 50 ms i odliczają koniec. Zmierz czas samej pracy, bez tworzenia wątków.', hint: 'Trzecia brama ready(3) mówi, że wszystkie wątki stoją już na starcie.', solution: imp(CDL) + START + main(`CountDownLatch ready = new CountDownLatch(3), go = new CountDownLatch(1), done = new CountDownLatch(3);
for (int i = 0; i < 3; i++) {
    start(() -> {
        ready.countDown(); // jestem na starcie
        go.await();
        try {
            Thread.sleep(50);
        } finally {
            done.countDown();
        }
    });
}
ready.await();
long start = System.nanoTime();
go.countDown();
done.await();
System.out.println("praca " + (System.nanoTime() - start) / 1_000_000 + " ms"); // około 50`) },
    11: { prompt: 'Sześć zadań trwa 30, 60, …, 180 ms. Porównaj sumę czasów z czasem czekania na CountDownLatch. Potem ogranicz pracę do 2 naraz przez Semaphore.', hint: 'Bez limitu: najdłuższe zadanie. Z limitem 2: mniej więcej połowa sumy.', solution: imp(CDL, SE) + START + `static long time(int limit) throws InterruptedException {
    CountDownLatch done = new CountDownLatch(6);
    Semaphore places = new Semaphore(limit);
    long start = System.nanoTime();
    for (int i = 1; i <= 6; i++) {
        int millis = i * 30;
        start(() -> {
            places.acquire();
            try {
                Thread.sleep(millis);
            } finally {
                places.release();
                done.countDown();
            }
        });
    }
    done.await();
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`System.out.println("suma zadań " + 30 * (1 + 2 + 3 + 4 + 5 + 6) + " ms"); // 630
System.out.println("wszystkie naraz " + time(6) + " ms"); // około 180
System.out.println("po dwa " + time(2) + " ms"); // około 330-400`) },
    12: { prompt: 'Cztery wątki przez 3 rundy losują po liczbie od 1 do 6. Wspólna czynność bariery dodaje je i wypisuje wynik rundy. Zwykła tablica int[4] wystarczy. Czemu?', hint: 'Zapisy sprzed await() są widoczne we wspólnej czynności, a w tym czasie wszyscy stoją.', solution: imp(CB, TLR, 'util.Arrays') + RUN + main(`int[] dice = new int[4];
int[] rounds = new int[1];
CyclicBarrier barrier = new CyclicBarrier(4, () -> {
    rounds[0]++;
    System.out.println("runda " + rounds[0] + ": " + Arrays.toString(dice) + " = " + Arrays.stream(dice).sum());
});
runThreads(4, number -> {
    for (int i = 0; i < 3; i++) {
        dice[number] = ThreadLocalRandom.current().nextInt(1, 7); // każdy ma własne miejsce
        barrier.await();
    }
});
System.out.println("rund " + rounds[0]); // 3
// Przy czynności bariery nikt nie zmienia tablicy, bo wszystkie wątki czekają.`) },
    13: { prompt: 'Dwie drukarki, sześć wydruków po 30 ms. Sprawdź, że naraz drukują najwyżej dwa, i zmierz łączny czas.', hint: 'Semaphore(2) i licznik aktywnych. Trzy tury po 30 ms.', solution: imp(SE, AI) + RUN + main(`Semaphore printers = new Semaphore(2);
AtomicInteger active = new AtomicInteger(), max = new AtomicInteger();
long time = runThreads(6, number -> {
    printers.acquire();
    try {
        max.accumulateAndGet(active.incrementAndGet(), Math::max);
        Thread.sleep(30);
    } finally {
        active.decrementAndGet(); // przed oddaniem miejsca
        printers.release();
    }
});
System.out.println("najwięcej naraz " + max.get()); // 2
System.out.println("czas " + time + " ms"); // około 90`) },
    14: { prompt: 'Cztery wątki, jeden kończy się wyjątkiem. Main ma się dowiedzieć o końcu wszystkich i o błędzie. Pokaż też, co byłoby bez finally.', hint: 'Błędy w ConcurrentLinkedQueue. Wersję bez finally czekaj z limitem 200 ms.', solution: imp(CDL, TU, CLQ, 'util.Queue') + `static void work(int number) {
    if (number == 2) throw new IllegalStateException("moduł 2 nie działa");
}

` + main(`CountDownLatch safe = new CountDownLatch(4), unsafe = new CountDownLatch(4);
Queue<String> errors = new ConcurrentLinkedQueue<>();
for (int i = 0; i < 4; i++) {
    int number = i;
    new Thread(() -> {
        try {
            work(number);
            unsafe.countDown(); // po wyjątku pominięte
        } catch (IllegalStateException e) {
            errors.add(e.getMessage());
        } finally {
            safe.countDown();
        }
    }).start();
}
System.out.println("z finally: " + safe.await(5, TimeUnit.SECONDS)); // true
System.out.println("bez finally: " + unsafe.await(200, TimeUnit.MILLISECONDS) + ", brakuje " + unsafe.getCount()); // false, 1
System.out.println("błędy " + errors); // [moduł 2 nie działa]`) },
    15: { prompt: 'Obliczenia w rundach: tablica 8 liczb, w każdej rundzie element staje się średnią swoją i sąsiadów. Dwa wątki liczą po połowie, a czynność bariery zamienia starą tablicę z nową. Wynik ma być taki jak w jednym wątku.', hint: 'Czytaj tylko ze starej, pisz tylko do nowej. Zamiana w czynności bariery, gdy wszyscy stoją.', solution: imp(CB, 'util.Arrays') + RUN + `static int[] old = {0, 0, 0, 900, 0, 0, 0, 0}, next = new int[8];

static void compute(int from, int to) {
    for (int i = from; i < to; i++) {
        int left = i > 0 ? old[i - 1] : old[i];
        int right = i < old.length - 1 ? old[i + 1] : old[i];
        next[i] = (left + old[i] + right) / 3;
    }
}

static void swap() {
    int[] temp = old;
    old = next;
    next = temp;
}

` + main(`int[] input = old.clone();
for (int round = 0; round < 10; round++) { // jeden wątek
    compute(0, 8);
    swap();
}
int[] expected = old.clone();

old = input;
CyclicBarrier barrier = new CyclicBarrier(2, () -> swap());
runThreads(2, number -> {
    for (int round = 0; round < 10; round++) {
        compute(number * 4, number * 4 + 4);
        barrier.await(); // nikt nie zaczyna rundy na starych danych
    }
});
System.out.println(Arrays.toString(old));
System.out.println("zgodne: " + Arrays.equals(old, expected)); // true`) },
    16: { prompt: 'Parking ma 3 miejsca, przyjeżdża 8 aut naraz. Każde stoi 50 ms, a na wjazd czeka najwyżej 70 ms. Ile zaparkuje, a ile odjedzie?', hint: 'tryAcquire(70, MILLISECONDS). W dwóch turach zmieści się 6 aut.', solution: imp(SE, AI, TU) + RUN + main(`Semaphore places = new Semaphore(3);
AtomicInteger parked = new AtomicInteger(), left = new AtomicInteger();
runThreads(8, number -> {
    if (!places.tryAcquire(70, TimeUnit.MILLISECONDS)) {
        left.incrementAndGet();
        return; // nie mamy miejsca, więc nic nie oddajemy
    }
    try {
        parked.incrementAndGet();
        Thread.sleep(50);
    } finally {
        places.release();
    }
});
System.out.println("zaparkowało " + parked.get() + ", odjechało " + left.get()); // zwykle 6 i 2
System.out.println("wolne " + places.availablePermits()); // 3`) },
    17: { prompt: 'Aplikacja może ruszyć, gdy gotowe są 2 moduły ważne, a 3 dodatkowe mogą dojść później. Użyj dwóch CountDownLatch i wypisz, kiedy co jest gotowe.', hint: 'Ważne trwają 30 i 60 ms, dodatkowe po 150 ms.', solution: imp(CDL) + START + `static void load(int millis, CountDownLatch latch) {
    start(() -> {
        try {
            Thread.sleep(millis);
        } finally {
            latch.countDown();
        }
    });
}

` + main(`CountDownLatch important = new CountDownLatch(2), extra = new CountDownLatch(3);
long start = System.nanoTime();
load(30, important);
load(60, important);
for (int i = 0; i < 3; i++) load(150, extra);
important.await();
System.out.println("działamy po " + (System.nanoTime() - start) / 1_000_000 + " ms, dodatków brakuje " + extra.getCount()); // około 60, 3
extra.await();
System.out.println("komplet po " + (System.nanoTime() - start) / 1_000_000 + " ms"); // około 150`) },
    18: { prompt: 'Chroń licznik przez Semaphore(1): 8 wątków po 500 zwiększeń. Pokaż też, że ten sam wątek nie wejdzie drugi raz, inaczej niż przy ReentrantLock.', hint: 'Ponowne wejście sprawdź przez tryAcquire(), bo acquire() zatrzymałoby program.', solution: imp(SE, C + 'locks.ReentrantLock') + RUN + `static int counter;

` + main(`Semaphore one = new Semaphore(1);
runThreads(8, number -> {
    for (int i = 0; i < 500; i++) {
        one.acquire();
        try {
            counter++;
        } finally {
            one.release();
        }
    }
});
System.out.println(counter); // 4000

one.acquire();
System.out.println("semafor drugi raz: " + one.tryAcquire()); // false
one.release();
ReentrantLock lock = new ReentrantLock();
lock.lock();
System.out.println("blokada drugi raz: " + lock.tryLock()); // true
lock.unlock();
lock.unlock();
// Do zwykłej ochrony pola wybierz synchronized albo blokadę.`) },
    19: { prompt: 'Bariera na 3, ale przychodzą dwa wątki: jeden z limitem 100 ms, drugi bez limitu. Wypisz, jaki wyjątek dostał każdy, i napraw barierę przez reset().', hint: 'Limit psuje barierę dla wszystkich. Sprawdź isBroken().', solution: imp(CB, BB, TE, TU) + RUN + main(`CyclicBarrier barrier = new CyclicBarrier(3);
runThreads(2, number -> {
    try {
        if (number == 0) barrier.await(100, TimeUnit.MILLISECONDS);
        else barrier.await();
    } catch (TimeoutException e) {
        System.out.println(number + ": minął limit"); // 0
    } catch (BrokenBarrierException e) {
        System.out.println(number + ": ktoś zepsuł barierę"); // 1
    }
});
System.out.println("zepsuta: " + barrier.isBroken()); // true
barrier.reset();
System.out.println("zepsuta: " + barrier.isBroken()); // false
runThreads(3, number -> barrier.await()); // teraz komplet
System.out.println("runda się udała");`) },
    20: { prompt: 'Wyścig 5 biegaczy z losowym czasem. Main wypisuje podium, gdy tylko dobiegnie trzech, a wszystkich na końcu.', hint: 'Dwie bramy: podium(3) i finish(5). Każdy odlicza obie. Kolejność zapisuj w ConcurrentLinkedQueue.', solution: imp(CDL, TLR, CLQ, 'util.List', 'util.Queue') + START + RANDOM + main(`CountDownLatch go = new CountDownLatch(1), podium = new CountDownLatch(3), finish = new CountDownLatch(5);
Queue<Integer> order = new ConcurrentLinkedQueue<>();
for (int i = 1; i <= 5; i++) {
    int runner = i;
    start(() -> {
        go.await();
        randomSleep(20, 120);
        order.add(runner);
        podium.countDown(); // czwarty i piąty odliczą poniżej zera, to nie szkodzi
        finish.countDown();
    });
}
go.countDown();
podium.await();
List<Integer> best = order.stream().limit(3).toList();
System.out.println("podium " + best);
finish.await();
System.out.println("wszyscy " + order);
System.out.println(List.copyOf(order).subList(0, 3).equals(best)); // true`) },
    21: { prompt: 'Cztery wątki przez 3 etapy dodają swój numer (1–4) do wspólnej sumy. Każdy etap ma zacząć się dopiero po poprzednim. Zapamiętaj sumę na koniec każdego etapu.', hint: 'Sumę zapisuj w czynności bariery. Oczekiwane: 10, 20, 30.', solution: imp(CB, AI, 'util.ArrayList', 'util.List') + RUN + main(`AtomicInteger sum = new AtomicInteger();
List<Integer> afterStage = new ArrayList<>(); // zmienia ją tylko czynność bariery
CyclicBarrier barrier = new CyclicBarrier(4, () -> afterStage.add(sum.get()));
runThreads(4, number -> {
    for (int stage = 0; stage < 3; stage++) {
        Thread.sleep(number * 5);
        sum.addAndGet(number + 1);
        barrier.await();
    }
});
System.out.println(afterStage); // [10, 20, 30]`) },
    22: { prompt: 'Pobierz 10 plików, najwyżej 3 naraz. Wyniki mają być w kolejności plików, a nie zakończenia. Jeden plik jest uszkodzony: zapisz błąd, a limit ma dalej działać.', hint: 'Tablica wyników: każdy wątek ma swoje miejsce. release() w finally.', solution: imp(SE, AI, TLR, 'util.Arrays') + RUN + RANDOM + `static String download(int number) throws InterruptedException {
    randomSleep(5, 30);
    if (number == 4) throw new IllegalStateException("uszkodzony");
    return "plik" + number;
}

` + main(`Semaphore limit = new Semaphore(3);
AtomicInteger active = new AtomicInteger(), max = new AtomicInteger();
String[] results = new String[10];
runThreads(10, number -> {
    limit.acquire();
    try {
        max.accumulateAndGet(active.incrementAndGet(), Math::max);
        results[number] = download(number);
    } catch (IllegalStateException e) {
        results[number] = "błąd: " + e.getMessage();
    } finally {
        active.decrementAndGet();
        limit.release();
    }
});
System.out.println(Arrays.toString(results)); // [plik0, ..., błąd: uszkodzony, ..., plik9]
System.out.println("naraz najwyżej 3: " + (max.get() <= 3) + ", wolne " + limit.availablePermits()); // true, 3`) },
    23: { prompt: 'Zsumuj liczby 1–1 000 000 w 4 wątkach. Każdy zapisuje wynik do swojego miejsca w long[4], a potem odlicza. Czemu main nie potrzebuje volatile ani join()?', hint: 'Zapisy przed countDown() są widoczne po await(). Ostatnia część ma sięgać końca tablicy.', solution: imp(CDL, 'util.Arrays') + START + main(`int[] numbers = new int[1_000_000];
for (int i = 0; i < numbers.length; i++) numbers[i] = i + 1;
int parts = 4;
long[] sums = new long[parts];
CountDownLatch done = new CountDownLatch(parts);
for (int i = 0; i < parts; i++) {
    int part = i;
    int from = numbers.length / parts * i;
    int to = i == parts - 1 ? numbers.length : from + numbers.length / parts;
    start(() -> {
        try {
            long sum = 0;
            for (int j = from; j < to; j++) sum += numbers[j];
            sums[part] = sum; // zapis przed odliczeniem
        } finally {
            done.countDown();
        }
    });
}
done.await(); // po powrocie widać wszystkie zapisy
long n = numbers.length;
System.out.println(Arrays.stream(sums).sum()); // 500000500000
System.out.println(Arrays.stream(sums).sum() == n * (n + 1) / 2); // true`) },
    24: { prompt: 'Zrób pulę 3 połączeń: use(zadanie) wypożycza połączenie i zawsze je oddaje, także po wyjątku. Po 200 ms czekania zwraca false. Sprawdź 8 wątków.', hint: 'Semaphore pilnuje liczby, a ConcurrentLinkedQueue trzyma obiekty. Najpierw oddaj obiekt, potem pozwolenie.', solution: imp(SE, TU, AI, CLQ, 'util.Queue', 'util.List') + RUN + `interface Work {
    void run(String connection) throws Exception;
}

static class Pool {
    private final Queue<String> free;
    private final Semaphore permits;

    Pool(List<String> connections) {
        free = new ConcurrentLinkedQueue<>(connections);
        permits = new Semaphore(connections.size());
    }

    boolean use(Work work) throws Exception {
        if (!permits.tryAcquire(200, TimeUnit.MILLISECONDS)) return false;
        String connection = free.remove(); // pozwolenie gwarantuje, że coś jest
        try {
            work.run(connection);
            return true;
        } finally {
            free.add(connection); // najpierw obiekt
            permits.release();    // potem pozwolenie
        }
    }

    int free() {
        return free.size();
    }
}

` + main(`Pool pool = new Pool(List.of("A", "B", "C"));
AtomicInteger ok = new AtomicInteger(), errors = new AtomicInteger();
runThreads(8, number -> {
    try {
        boolean used = pool.use(connection -> {
            Thread.sleep(20);
            if (number == 5) throw new IllegalStateException("błąd zapytania");
        });
        if (used) ok.incrementAndGet();
    } catch (IllegalStateException e) {
        errors.incrementAndGet();
    }
});
System.out.println("udane " + ok.get() + ", błędy " + errors.get() + ", wolne " + pool.free()); // 7, 1, 3`) },
    25: { prompt: 'Jeden z 4 uczestników bariery spóźnia się o 200 ms, a pozostali czekają najwyżej 50 ms. Wypisz, co dostanie spóźniony, i dokończ pracę bez bariery.', hint: 'Po zepsuciu bariery await() od razu rzuca BrokenBarrierException.', solution: imp(CB, BB, TE, TU, AI) + RUN + main(`CyclicBarrier barrier = new CyclicBarrier(4);
AtomicInteger timeouts = new AtomicInteger(), broken = new AtomicInteger(), alone = new AtomicInteger();
runThreads(4, number -> {
    if (number == 3) Thread.sleep(200);
    try {
        barrier.await(50, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        timeouts.incrementAndGet();
        alone.incrementAndGet(); // plan awaryjny
    } catch (BrokenBarrierException e) {
        broken.incrementAndGet();
        if (number == 3) System.out.println("spóźniony: bariera już zepsuta");
        alone.incrementAndGet();
    }
});
System.out.println("limit " + timeouts.get() + ", zepsuta " + broken.get()); // razem 4, zwykle 1 i 3
System.out.println("dokończyło samodzielnie " + alone.get()); // 4`) },
    26: { prompt: 'Głosowanie: 4 uczestników przygotowuje zmianę i mówi tak lub nie. Main czeka na głosy, podejmuje decyzję i ogłasza ją wszystkim: zatwierdź albo wycofaj. Sprawdź oba przypadki.', hint: 'Latch votes(4), potem latch decision(1). Wynik zapisz przed countDown().', solution: imp(CDL, AI) + `static void vote(boolean someoneRefuses) throws InterruptedException {
    CountDownLatch votes = new CountDownLatch(4), decision = new CountDownLatch(1), done = new CountDownLatch(4);
    AtomicInteger yes = new AtomicInteger(), committed = new AtomicInteger();
    boolean[] commit = new boolean[1]; // zapis przed decision.countDown(), odczyt po await()
    for (int i = 0; i < 4; i++) {
        boolean agree = !(someoneRefuses && i == 2);
        new Thread(() -> {
            if (agree) yes.incrementAndGet();
            votes.countDown(); // głos oddany, także na nie
            try {
                decision.await();
                if (commit[0]) committed.incrementAndGet();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                done.countDown();
            }
        }).start();
    }
    votes.await();
    commit[0] = yes.get() == 4;
    decision.countDown();
    done.await();
    System.out.println("decyzja " + (commit[0] ? "zatwierdź" : "wycofaj") + ", zatwierdziło " + committed.get());
}

` + main(`vote(false); // zatwierdź, 4
vote(true);  // wycofaj, 0`) },
    27: { prompt: 'Zbuduj bufor na 5 miejsc z dwóch semaforów: free(5) i items(0), plus blokada na kolejkę. Przekaż 1–20 w dobrej kolejności. Czemu nie wolno wziąć blokady przed acquire()?', hint: 'put(): free.acquire(), dodaj, items.release(). take() odwrotnie.', solution: imp(SE, 'util.ArrayDeque', 'util.ArrayList', 'util.List', 'util.Queue') + START + `static class Buffer {
    private final Semaphore free = new Semaphore(5), items = new Semaphore(0);
    private final Queue<Integer> queue = new ArrayDeque<>();

    void put(int value) throws InterruptedException {
        free.acquire();  // czekaj na miejsce, jeszcze bez blokady
        synchronized (queue) {
            queue.add(value);
        }
        items.release(); // jest o jeden element więcej
    }

    int take() throws InterruptedException {
        items.acquire();
        int value;
        synchronized (queue) {
            value = queue.remove();
        }
        free.release();
        return value;
    }
}

` + main(`Buffer buffer = new Buffer();
Thread producer = start(() -> {
    for (int i = 1; i <= 20; i++) buffer.put(i);
});
List<Integer> received = new ArrayList<>();
for (int i = 0; i < 20; i++) received.add(buffer.take());
producer.join();
System.out.println(received); // [1, 2, ..., 20]
// Kto czekałby na miejsce, trzymając blokadę, nie wpuściłby nikogo,
// kto to miejsce zwolni.`) },
    28: { prompt: 'Rajd 5 zawodników: wspólny start, zbiórka w połowie i wąski most na 2 osoby, potem meta. Dobierz klasę do każdego punktu i sprawdź warunki licznikami.', hint: 'Start: CountDownLatch(1), zbiórka: CyclicBarrier(5), most: Semaphore(2), meta: CountDownLatch(5).', solution: imp(CDL, CB, SE, AI, TLR, TU) + START + RANDOM + main(`CountDownLatch go = new CountDownLatch(1), finish = new CountDownLatch(5);
AtomicInteger halfway = new AtomicInteger(), early = new AtomicInteger(), onBridge = new AtomicInteger(), max = new AtomicInteger();
CyclicBarrier meeting = new CyclicBarrier(5, () -> System.out.println("wszyscy na zbiórce"));
Semaphore bridge = new Semaphore(2);
for (int i = 0; i < 5; i++) {
    start(() -> {
        go.await();
        randomSleep(5, 40);
        halfway.incrementAndGet();
        meeting.await(2, TimeUnit.SECONDS);
        if (halfway.get() < 5) early.incrementAndGet();
        bridge.acquire();
        try {
            max.accumulateAndGet(onBridge.incrementAndGet(), Math::max);
            Thread.sleep(10);
        } finally {
            onBridge.decrementAndGet();
            bridge.release();
        }
        finish.countDown();
    });
}
go.countDown();
System.out.println("wszyscy na mecie: " + finish.await(5, TimeUnit.SECONDS)); // true
System.out.println("przed zbiórką ruszyło " + early.get() + ", na moście najwyżej " + max.get()); // 0, 2`) },
    29: { prompt: 'Napisz własny SimpleLatch na synchronized i wait(): countDown(), getCount() i await(limit ms) z wynikiem boolean. Sprawdź sukces, limit i nadmiarowe countDown().', hint: 'Pętla while (count > 0) i czekanie do chwili końca. notifyAll() przy zerze.', solution: imp() + START + `static class SimpleLatch {
    private int count;

    SimpleLatch(int count) {
        if (count < 0) throw new IllegalArgumentException("licznik: " + count);
        this.count = count;
    }

    synchronized void countDown() {
        if (count > 0 && --count == 0) notifyAll();
    }

    synchronized int getCount() {
        return count;
    }

    synchronized boolean await(long limitMillis) throws InterruptedException {
        long end = System.nanoTime() + limitMillis * 1_000_000;
        while (count > 0) {
            long left = (end - System.nanoTime()) / 1_000_000;
            if (left <= 0) return false;
            wait(left);
        }
        return true;
    }
}

` + main(`SimpleLatch latch = new SimpleLatch(4);
System.out.println("limit: " + latch.await(30) + ", zostało " + latch.getCount()); // false, 4
for (int i = 1; i <= 4; i++) {
    int millis = i * 10;
    start(() -> {
        Thread.sleep(millis);
        latch.countDown();
    });
}
System.out.println("sukces: " + latch.await(5000) + ", zostało " + latch.getCount()); // true, 0
latch.countDown(); // nadmiarowe
System.out.println("nadal " + latch.getCount()); // 0`) },
    30: { prompt: 'Start systemu: 6 modułów, najwyżej 2 wczytują się naraz, każdy ma 1 s. Main czeka na wszystkie z limitem. Gdy któryś padł, system nie rusza i wypisuje powód. Gdy wszystko dobrze, moduły otwierają się razem. Sprawdź oba przypadki.', hint: 'Semaphore(2), CountDownLatch(6), kolejka błędów i brama open(1). Bramę otwórz także po błędzie, żeby nikt nie został.', solution: imp(CDL, SE, TU, CLQ, AI, 'util.Queue') + START + `static boolean startSystem(int brokenModule) throws InterruptedException {
    int modules = 6;
    Semaphore loading = new Semaphore(2);
    CountDownLatch loaded = new CountDownLatch(modules), open = new CountDownLatch(1), closed = new CountDownLatch(modules);
    Queue<String> errors = new ConcurrentLinkedQueue<>();
    AtomicInteger working = new AtomicInteger();
    boolean[] ok = new boolean[1]; // zapis przed open.countDown()
    for (int i = 1; i <= modules; i++) {
        int number = i;
        start(() -> {
            try {
                loading.acquire();
                try {
                    Thread.sleep(15);
                    if (number == brokenModule) throw new IllegalStateException("moduł " + number + ": brak pliku");
                } catch (IllegalStateException e) {
                    errors.add(e.getMessage());
                } finally {
                    loading.release();
                    loaded.countDown();
                }
                open.await();
                if (ok[0]) working.incrementAndGet();
            } finally {
                closed.countDown();
            }
        });
    }
    boolean inTime = loaded.await(1, TimeUnit.SECONDS);
    ok[0] = inTime && errors.isEmpty();
    open.countDown(); // decyzja znana, nikt nie zostaje w kolejce
    closed.await();
    System.out.println((ok[0] ? "system działa" : "nie ruszamy " + errors) + ", działa modułów " + working.get());
    return ok[0];
}

` + main(`System.out.println(startSystem(0)); // system działa, 6; true
System.out.println(startSystem(4)); // nie ruszamy [moduł 4: brak pliku], 0; false`) },
  },
  quiz: {
    1: Q('B', 'Do czego służy CountDownLatch?', ['Do ograniczenia liczby wątków', 'Do czekania, aż stanie się N rzeczy', 'Do ochrony pola przed zmianą', 'Do usypiania wątku na N sekund'], 'Każde zdarzenie odlicza jeden. Przy zerze ruszają wszyscy czekający.'),
    2: Q('C', 'Licznik CountDownLatch doszedł do zera. Jak użyć go jeszcze raz?', ['latch.reset()', 'latch.countUp()', 'Utworzyć nowy obiekt', 'Wywołać await() dwa razy'], 'Jest jednorazowy. Do powtarzanych spotkań służy CyclicBarrier.'),
    3: Q('D', 'Na co czeka wątek w CyclicBarrier?', ['Na upływ czasu', 'Na wolne miejsce', 'Na zwolnienie blokady', 'Na pozostałych z grupy'], 'Każdy uczestnik sam woła await(). W CountDownLatch czeka ktoś inny niż odliczający.'),
    4: Q('A', 'Co robi drugi parametr: new CyclicBarrier(3, action)?', ['Wykonuje się raz na rundę, zanim wszyscy ruszą', 'Wykonuje się w każdym z trzech wątków', 'Uruchamia się po błędzie', 'Zamyka barierę'], 'To dobre miejsce na zebranie wyników rundy, bo w tej chwili nikt nie pracuje.'),
    5: Q('C', 'Najwyżej 10 zapytań naraz do cudzego serwisu. Co wybrać?', ['CountDownLatch(10)', 'CyclicBarrier(10)', 'Semaphore(10)', 'AtomicInteger(10)'], 'Latch odliczyłby raz, a bariera czekałaby na dziesięciu chętnych. AtomicInteger nie umie uśpić wątku.'),
    6: Q('B', 'Czym Semaphore(1) różni się od ReentrantLock?', ['Wpuszcza dwa wątki', 'Nie ma właściciela i nie wpuści tego samego wątku drugi raz', 'Zwalnia się sam', 'Działa tylko z wątkiem main'], 'Wpuszcza jednego, ale pozwolenie może oddać kto inny. Do ochrony pól lepsza jest blokada.'),
    7: Q('C', 'Nie ma wolnych pozwoleń. Co zrobi tryAcquire()?', ['Poczeka', 'Rzuci wyjątek', 'Od razu zwróci false', 'Doda nowe pozwolenie'], 'Wątek może wtedy odmówić klientowi albo zająć się czymś innym.'),
    8: Q('B', 'Co zwraca availablePermits()?', ['Ile wątków czeka', 'Ile pozwoleń jest teraz wolnych', 'Ile pozwoleń było na początku', 'Czy wolno wejść'], 'Dobre do logów. Do decyzji użyj tryAcquire(), bo liczba zaraz może się zmienić.'),
    9: Q('D', 'Bariera na 3, przyszły dwa wątki i minął limit w await(). Co się stanie?', ['Ruszą we dwoje', 'await() zwróci false', 'Bariera poczeka na trzeciego', 'Wyjątek u obu, bariera jest zepsuta'], 'Jeden dostanie TimeoutException, drugi BrokenBarrierException. Kolejne await() też się nie uda, aż do reset().'),
    10: Q('B', 'Dziesięć wątków ma ruszyć na jeden sygnał z main. Co pasuje?', ['Semaphore(10)', 'CountDownLatch(1)', 'CountDownLatch(10)', 'CyclicBarrier(1)'], 'Wszyscy stoją w await(), a jedno countDown() ich puszcza.'),
    11: Q('C', 'Gdzie umieścić countDown()?', ['Na początku pracy', 'W catch', 'W finally', 'W wątku, który czeka'], 'Po wyjątku licznik też musi spaść, inaczej ktoś zaczeka na zawsze.'),
    12: Q('A', 'Co wypisze:', ['0', '-1', '1', 'wyjątek'], 'Trzecie odliczenie nic nie zmienia, bo licznik zatrzymuje się na zerze.', M('', 'CountDownLatch latch = new CountDownLatch(2);\nlatch.countDown();\nlatch.countDown();\nlatch.countDown();\nSystem.out.println(latch.getCount());')),
    13: Q('A', 'latch.await(5, TimeUnit.SECONDS) zwróciło false. Co wiesz?', ['Nie wszyscy skończyli w 5 sekund', 'Wątki zostały zatrzymane', 'Któryś wątek rzucił wyjątek', 'Licznik wrócił do początku'], 'Limit dotyczy tylko czekającego. Spóźnione wątki nadal pracują.'),
    14: Q('D', 'latch.wait() zamiast latch.await(). Co się stanie?', ['Zadziała tak samo', 'Kod się nie skompiluje', 'Licznik spadnie', 'IllegalMonitorStateException'], 'wait() ma każdy obiekt, ale działa tylko w synchronized. Podpowiedzi edytora łatwo tu pomylić.'),
    15: Q('C', 'Licznik doszedł do zera. Czy to znaczy, że praca się udała?', ['Tak, zawsze', 'Tak, jeśli nie minął limit', 'Nie, tylko że wszyscy skończyli', 'Nie, znaczy to błąd'], 'finally odlicza także po wyjątku. Błędy zbieraj osobno i sprawdź po await().'),
    16: Q('A', 'Cztery wątki, a bariera utworzona jako CyclicBarrier(5). Objaw?', ['Wszystkie cztery czekają bez końca', 'Bariera zmniejszy się sama', 'Wyjątek przy tworzeniu', 'Ruszą po czwartym'], 'Bariera nie wie, ile masz wątków. Obie liczby bierz z jednej stałej.'),
    17: Q('B', 'Gdzie stoi acquire() w poprawnym wzorcu?', ['W finally', 'Tuż przed try', 'Po pracy', 'W catch'], 'Gdyby przerwano czekanie w środku try, finally oddałby pozwolenie, którego nie dostano.'),
    18: Q('C', 'Zapomniano release() po wyjątku. Co z czasem się stanie?', ['Limit urośnie', 'Nic, pozwolenia się odnawiają', 'Zabraknie pozwoleń i wszyscy staną', 'Semafor rzuci wyjątek'], 'Każdy błąd zabiera jedno miejsce na zawsze. Wygląda to jak powolne zawieszanie się programu.'),
    19: Q('C', 'release() wywołano dwa razy po jednym acquire(). Skutek?', ['Wyjątek', 'Drugie zostanie pominięte', 'Limit wzrośnie o jeden', 'Limit spadnie o jeden'], 'Semafor niczego nie pilnuje, więc wpuści potem o jeden wątek za dużo.'),
    20: Q('C', 'Cztery wątki liczą sumy części tablicy i odliczają. Skąd main zna wyniki?', ['Z wartości zwróconej przez await()', 'Z getCount()', 'Z tablicy, do której zapisały je wątki', 'Z countDown(wynik)'], 'Zapis przed countDown() jest widoczny po await(), więc zwykła tablica wystarczy.'),
    21: Q('B', 'Bufor z dwóch semaforów: free(5) i items(0). Co robi put()?', ['items.acquire(), dodaj, free.release()', 'free.acquire(), dodaj, items.release()', 'free.release(), dodaj, items.acquire()', 'tylko dodaje'], 'Najpierw potrzebne jest wolne miejsce, a potem przybywa jeden element do zabrania.'),
    22: Q('C', 'Co oznacza BrokenBarrierException?', ['Bariera ma złą liczbę wątków', 'Za dużo rund', 'Ktoś inny przerwał czekanie lub minął mu limit', 'Pamięć jest uszkodzona'], 'Skoro grupa nie będzie w komplecie, bariera budzi wszystkich, zamiast trzymać ich bez końca.'),
    23: Q('B', 'Jak naprawić zepsutą barierę?', ['Poczekać', 'Wywołać reset()', 'Wywołać await() jeszcze raz', 'Nie da się w żaden sposób'], 'Upewnij się wcześniej, że nikt przy niej nie stoi. Często czytelniej utworzyć nową.'),
    24: Q('B', 'Co wypisze:', ['2', '3', '1', 'wyjątek'], 'Po acquire() zostało 1, a dwa release() dały 3, więcej niż na początku.', M('', 'Semaphore semaphore = new Semaphore(2);\nsemaphore.acquire();\nsemaphore.release();\nsemaphore.release();\nSystem.out.println(semaphore.availablePermits());')),
    25: Q('B', 'Zadanie potrzebuje 3 miejsc naraz z 5. Jak je wziąć?', ['Trzy razy acquire() w pętli', 'acquire(3)', 'release(2)', 'new Semaphore(3) w zadaniu'], 'Pojedyncze pobieranie grozi zakleszczeniem: dwa zadania wezmą po dwa i oba czekają na trzecie.'),
    26: Q('C', 'Czy Semaphore(3) sprawia, że zwykła lista w środku jest bezpieczna?', ['Tak, chroni wszystko', 'Tak, bo wątków jest mało', 'Nie, trzy wątki zmieniają ją naraz', 'Nie, lista nie działa z semaforem'], 'Semafor liczy wchodzących, a nie chroni danych. Do listy potrzebna jest osobna blokada.'),
    27: Q('D', 'Pula 3 połączeń: Semaphore(3) i kolejka. W jakiej kolejności oddawać?', ['Najpierw pozwolenie, potem połączenie', 'Tylko pozwolenie', 'Kolejność jest dowolna', 'Najpierw połączenie, potem pozwolenie'], 'Inaczej ktoś dostanie pozwolenie, a w kolejce nie będzie jeszcze połączenia.'),
    28: Q('B', 'Co daje new Semaphore(3, true)?', ['Trzy pozwolenia dla jednego wątku', 'Wpuszczanie w kolejności czekania', 'Automatyczne release()', 'Limit czasu'], 'To tryb uczciwy. Przydatny, gdy ktoś stale nie może się doczekać.'),
    29: Q('D', 'Metoda main czeka na wątki przez join() albo CountDownLatch. Kiedy latch jest potrzebny?', ['Zawsze', 'Gdy wątków jest więcej niż 4', 'Gdy wątki są krótkie', 'Gdy wątek ma zgłosić etap, a potem działać dalej'], 'join() czeka na koniec wątku. Latch na dowolne zdarzenie, np. „jestem gotowy”.'),
    30: Q('B', 'Czy jeden wątek może odliczyć countDown() kilka razy?', ['Nie, tylko raz na wątek', 'Tak, liczą się wywołania, a nie wątki', 'Tak, ale tylko main', 'Nie, rzuci wyjątek'], 'Jeden wątek może np. wczytać trzy pliki i po każdym odliczyć.'),
    31: Q('A', 'Jeden wątek woła barrier.await() dwa razy pod rząd, a bariera jest na 2. Czy sam ją otworzy?', ['Nie, już pierwsze wywołanie go zatrzyma', 'Tak, bo liczą się wywołania', 'Tak, po limicie', 'Nie, rzuci od razu wyjątek'], 'Do drugiego wywołania nie dojdzie. Tu, inaczej niż w latchu, każdy czeka.'),
    32: Q('D', 'Ile czasu czeka main na latch, gdy trzy wątki naraz śpią 50, 100 i 150 ms?', ['Około 300 ms', 'Około 100 ms', 'Około 50 ms', 'Około 150 ms'], 'Pracują równocześnie, więc liczy się najwolniejszy.'),
    33: Q('A', 'Co wypisze:', ['Axx', 'xAx', 'xxA', 'A'], 'Wspólna czynność kończy się, zanim którykolwiek wątek ruszy dalej.', M('', 'StringBuffer text = new StringBuffer();\nCyclicBarrier barrier = new CyclicBarrier(2, () -> text.append("A"));\nThread thread = new Thread(() -> {\n    try {\n        barrier.await();\n    } catch (Exception e) {\n    }\n    text.append("x");\n});\nthread.start();\nbarrier.await();\ntext.append("x");\nthread.join();\nSystem.out.println(text);')),
    34: Q('D', 'Który wątek wykonuje wspólną czynność bariery?', ['Zawsze main', 'Osobny, nowy wątek', 'Pierwszy przybyły', 'Ostatni przybyły'], 'Pozostali w tym czasie czekają, więc czynność powinna być krótka.'),
    35: Q('A', 'Wspólna czynność bariery rzuca wyjątek. Co z pozostałymi wątkami?', ['Dostają BrokenBarrierException', 'Ruszają normalnie', 'Czekają na następną rundę', 'Zostają usunięte'], 'Sam wyjątek dostaje ten, który ją wykonywał. Bariera jest odtąd zepsuta.'),
    36: Q('A', 'Test współbieżności: jak sprawić, by 20 wątków uderzyło w metodę niemal naraz?', ['Wszystkie czekają na CountDownLatch(1), potem countDown()', 'Uruchomić je w pętli', 'Dać każdemu sleep(20)', 'Użyć Semaphore(1)'], 'Bez bramy pierwszy wątek często skończy, zanim ruszy ostatni.'),
    37: Q('A', 'Po co w pomiarze brama ready(N) obok bramy startowej?', ['Żeby zacząć mierzyć, gdy wszystkie wątki już stoją', 'Żeby wątki były szybsze', 'Żeby nie używać join()', 'Żeby zmniejszyć pamięć'], 'Dzięki temu czas tworzenia wątków nie wchodzi do wyniku.'),
    38: Q('C', 'Tysiąc wątków wirtualnych pyta bazę, która znosi 20 połączeń. Co zrobić?', ['Zmniejszyć liczbę wątków do 20', 'Dać sleep() losowej długości', 'Dodać Semaphore(20) wokół zapytania', 'Użyć CountDownLatch(20)'], 'Wątki są tanie, a miejsce w bazie nie. Ogranicz to, co naprawdę jest ograniczone.'),
    39: Q('B', 'Ile obliczeń naprawdę da się robić równocześnie przy Semaphore(100) i 8 rdzeniach?', ['100', '8', '1', '92'], 'Semafor pozwala stu wątkom wejść, ale procesor liczy najwyżej osiem naraz.'),
    40: Q('B', 'Etap 2 potrzebuje pełnych wyników etapu 1 od wszystkich wątków. Co wybrać?', ['Semaphore(1)', 'CyclicBarrier między etapami', 'sleep() po etapie 1', 'Osobny AtomicInteger dla każdego'], 'sleep() tylko zgaduje. Bariera puści dokładnie wtedy, gdy skończą wszyscy.'),
    41: Q('A', 'Co wypisze:', ['false', 'true', 'program zawiśnie', 'wyjątek'], 'Jedyne pozwolenie jest zajęte. Semafor nie patrzy, że to ten sam wątek.', M('', 'Semaphore semaphore = new Semaphore(1);\nsemaphore.acquire();\nSystem.out.println(semaphore.tryAcquire());')),
    42: Q('B', 'Czy await() trzeba umieścić w pętli while?', ['Tak, jak wait()', 'Nie, klasa sama sprawdza licznik', 'Tak, ale tylko w main', 'Nie, bo fałszywe pobudki nie istnieją'], 'Pętla jest w środku klasy. To jeden z powodów, by nie pisać tego ręcznie.'),
    43: Q('C', 'Wątek czeka w latch.await(), a ktoś woła na nim interrupt(). Co się stanie?', ['Czeka dalej', 'Licznik spadnie do zera', 'InterruptedException', 'await() zwróci false'], 'Dzięki temu czekanie można odwołać, np. przy zamykaniu programu.'),
    44: Q('A', 'Aplikacja ma ruszyć po dwóch ważnych modułach, a na trzy dodatkowe nie czekać. Jak?', ['Dwa osobne CountDownLatch', 'CountDownLatch(5) i getCount() w pętli', 'CyclicBarrier(5)', 'Semaphore(2)'], 'Każda grupa ma własny licznik, więc jedna nie wstrzymuje drugiej.'),
    45: Q('A', 'Wynik głosowania zapisujesz do zwykłego pola, potem decision.countDown(). Czy inni zobaczą go po await()?', ['Tak, zapis był przed odliczeniem', 'Nie, pole musi być volatile', 'Tak, ale tylko w main', 'Nie, trzeba jeszcze synchronized'], 'Odliczenie i powrót z await() ustalają kolejność. Zapis zrobiony później już takiej gwarancji nie ma.'),
    46: Q('C', 'Pole zapisane po countDown(). Co może zobaczyć czekający po await()?', ['Zawsze nową wartość', 'Wyjątek', 'Starą wartość', 'Zawsze null'], 'Odliczenie mówi „gotowe”, więc wszystkie zapisy muszą być przed nim.'),
    47: Q('B', 'W ilu miejscach może czekać na ten sam CountDownLatch?', ['Tylko w main', 'W dowolnej liczbie wątków', 'W tylu, ile wynosi licznik', 'W jednym'], 'Przy zerze ruszą wszyscy, a kto przyjdzie później, w ogóle nie zaczeka.'),
    48: Q('D', 'Co wypisze:', ['true', 'wyjątek', '1', 'false'], 'Nikt nie odliczył, więc po 10 ms czekanie kończy się niepowodzeniem.', M('', 'CountDownLatch latch = new CountDownLatch(1);\nSystem.out.println(latch.await(10, TimeUnit.MILLISECONDS));')),
    49: Q('D', 'Co się stanie przy new CountDownLatch(0) i await()?', ['Wyjątek przy tworzeniu', 'Czekanie bez końca', 'Czekanie na jedno zdarzenie', 'await() wróci od razu'], 'Licznik już jest zerem. Wyjątek dałaby liczba ujemna.'),
    50: Q('D', 'Sześć wydruków po 30 ms i Semaphore(2). Ile to potrwa?', ['Około 180 ms', 'Około 30 ms', 'Około 60 ms', 'Około 90 ms'], 'Drukują po dwa naraz, więc sześć wydruków to trzy tury po 30 ms.'),
    51: Q('C', 'Parking na 3 auta, 8 przyjeżdża naraz, postój 50 ms, czekanie najwyżej 70 ms. Ile zaparkuje?', ['3', '8', '6', '5'], 'Trzy od razu i trzy po 50 ms. Następna tura byłaby po 100 ms, za późno.'),
    52: Q('B', 'Ruch rośnie, a wątki czekają na acquire() coraz dłużej. Co jest rozsądne?', ['Usunąć semafor', 'tryAcquire z limitem i czytelna odmowa', 'Zwiększyć limit do miliona', 'Wołać release() na zapas'], 'Lepiej szybko powiedzieć „spróbuj później”, niż trzymać wszystkich w nieskończonej kolejce.'),
    53: Q('B', 'Czym różni się czekanie na semafor od pętli while (wolne == 0) { }?', ['Niczym', 'Wątek śpi i nie zajmuje procesora', 'Pętla jest dokładniejsza', 'Semafor sprawdza co sekundę'], 'Do tego pętla ze zwykłym polem mogłaby nigdy nie zobaczyć zmiany.'),
    54: Q('A', 'Dwa wątki biorą po dwa semafory w różnej kolejności. Co grozi?', ['Zakleszczenie', 'Nic, semafory nie są blokadami', 'Podwójne pozwolenie', 'Wyjątek'], 'Zasada wspólnej kolejności dotyczy także semaforów.'),
    55: Q('C', 'Kiedy użyć BlockingQueue zamiast semaforów?', ['Gdy wątki się nie znają', 'Do limitu połączeń', 'Gdy przekazujesz dane między wątkami', 'Gdy jest jeden wątek'], 'Kolejka ma w sobie i czekanie, i miejsce na dane, i ich ochronę.'),
    56: Q('D', 'Co wypisze:', ['false', '1', 'nic', 'true'], 'Drugi uczestnik nie przyszedł, więc limit zepsuł barierę.', M('', 'CyclicBarrier barrier = new CyclicBarrier(2);\ntry {\n    barrier.await(10, TimeUnit.MILLISECONDS);\n} catch (TimeoutException e) {\n    System.out.println(barrier.isBroken());\n}')),
    57: Q('B', 'Czym różnią się reakcje na limit czasu?', ['Wszystkie zwracają false', 'Latch i semafor zwracają false, bariera rzuca wyjątek', 'Wszystkie rzucają wyjątek', 'Semafor czeka dalej'], 'Przy barierze niepowodzenie dotyczy całej grupy, więc nie da się go pominąć.'),
    58: Q('D', 'W barierze na 3 jeden wątek zostaje przerwany przez interrupt(). Co dostaną dwa pozostałe?', ['Ruszą we dwoje', 'InterruptedException', 'Nic, czekają dalej', 'BrokenBarrierException'], 'InterruptedException dostaje tylko przerwany. Dla reszty grupa jest już niepełna.'),
    59: Q('C', 'Bariera na 4, a wątków jest 6 i każdy woła await() raz. Co się stanie?', ['Wszystkie ruszą', 'Wyjątek u dwóch', 'Cztery ruszą, dwa zostaną', 'Żaden nie ruszy'], 'Dwa ostatnie zaczynają nową rundę i czekają na jeszcze dwóch.'),
    60: Q('C', 'Zwiększasz dwie wspólne liczby w środku Semaphore(2). Czy wynik będzie dobry?', ['Tak, jest semafor', 'Tak, bo liczby są dwie', 'Nie, dwa wątki zmieniają je naraz', 'Nie, bo semafor zeruje pola'], 'Tylko limit 1 wykluczałby drugiego. Do liczb weź klasę atomową lub blokadę.'),
    61: Q('C', 'Gra turowa: 4 graczy wykonuje ruch, potem liczony jest wynik i zaczyna się nowa tura. Co pasuje?', ['CountDownLatch(4)', 'Semaphore(4)', 'CyclicBarrier(4, liczenie wyniku)', 'Cztery blokady'], 'Bariera sama przygotowuje się do kolejnej tury. Latch trzeba by co turę tworzyć od nowa.'),
    62: Q('B', 'Jeden gracz odszedł w trakcie gry z CyclicBarrier(4). Co z resztą?', ['Bariera zmniejszy się do 3', 'Będą czekać na czwartego', 'Zagrają bez zmian', 'Gra wróci do pierwszej tury'], 'Liczba uczestników jest stała. Zmienną liczbę obsługuje Phaser.'),
    63: Q('D', 'Co wypisze:', ['true 2', 'false 0', 'true 0', 'false 2'], 'Zostały 2 pozwolenia, a prośba o 3 jest odrzucana w całości.', M('', 'Semaphore semaphore = new Semaphore(5);\nsemaphore.acquire(3);\nboolean ok = semaphore.tryAcquire(3);\nSystem.out.println(ok + " " + semaphore.availablePermits());')),
    64: Q('D', 'Czym jest Phaser?', ['Szybszą blokadą', 'Kolejką z limitem', 'Rodzajem wątku', 'Barierą, do której można dołączać i odchodzić'], 'Sięgnij po niego, gdy liczba uczestników zmienia się między rundami.'),
    65: Q('A', 'Do czego służy Exchanger?', ['Dwa wątki wymieniają się obiektami', 'Zamienia wątek na wirtualny', 'Zmienia kolejność zadań', 'Kopiuje mapę'], 'Oba czekają na siebie i każdy wychodzi z tym, co przyniósł drugi. W zwykłym kodzie rzadko potrzebny.'),
    66: Q('D', 'Czy latch z limitem zatrzyma spóźnione wątki?', ['Tak, wszystkie', 'Tak, ale tylko śpiące', 'Tak, po drugim limicie', 'Nie, trzeba je samemu przerwać'], 'Zapamiętaj wątki i wywołaj interrupt(), jeśli ich praca nie jest już potrzebna.'),
    67: Q('A', 'Pętla w main: while (latch.getCount() > 0) { }. Co poprawić?', ['Użyć await()', 'Dodać println()', 'Zmienić na if', 'Dodać drugi latch'], 'Pętla zajmuje cały rdzeń. await() uśpi wątek i obudzi go w dobrej chwili.'),
    68: Q('D', 'Semafor z zerem pozwoleń: new Semaphore(0). Do czego?', ['To błąd, rzuci wyjątek', 'Do wyłączenia limitu', 'Do blokady wszystkich na zawsze', 'Do sygnału: ktoś zrobi release(), gdy będzie coś gotowe'], 'Czekający w acquire() rusza po release() z innego wątku. Sygnał przysłany wcześniej nie ginie.'),
    69: Q('B', 'Sygnał przyszedł, zanim ktoś zaczął czekać. Gdzie się zgubi?', ['W CountDownLatch', 'W samym notify()', 'W Semaphore', 'Nigdzie'], 'Latch i semafor pamiętają stan w liczniku. notify() działa tylko na tych, którzy już śpią.'),
    70: Q('B', 'W pętli tworzysz co obrót CountDownLatch(1) w tym samym polu, a wątki go czytają. Jakie ryzyko?', ['Brak pamięci', 'Ktoś zaczeka na starym lub nowym obiekcie nie w porę', 'Kod się nie skompiluje', 'Licznik będzie ujemny'], 'Przy powtarzanych rundach prostsza i bezpieczniejsza jest CyclicBarrier.'),
    71: Q('A', 'Co wypisze:', ['6', '0', 'różnie', '3'], 'Wszystkie zapisy nastąpiły przed odliczeniem, więc main je widzi.', M('', 'int[] parts = new int[3];\nCountDownLatch done = new CountDownLatch(3);\nfor (int i = 0; i < 3; i++) {\n    int number = i;\n    new Thread(() -> {\n        parts[number] = number + 1;\n        done.countDown();\n    }).start();\n}\ndone.await();\nSystem.out.println(parts[0] + parts[1] + parts[2]);')),
    72: Q('D', 'Dwa wątki pracują na wspólnej tablicy w rundach: czytają starą, piszą nową. Gdzie zamienić tablice?', ['Każdy wątek u siebie', 'Przed await()', 'Zaraz po await() w obu', 'We wspólnej czynności bariery'], 'Wtedy zamiana dzieje się raz i nikt akurat nie czyta. Dwie zamiany przywróciłyby stan początkowy.'),
    73: Q('C', 'Wątek trzyma blokadę i czeka w free.acquire() na miejsce. Miejsce zwalnia ktoś, kto potrzebuje tej blokady. Co się stanie?', ['Blokada się odda sama', 'acquire() zwróci false', 'Zakleszczenie', 'Nic złego'], 'acquire() nie oddaje blokady, inaczej niż wait(). Najpierw pozwolenie, dopiero potem blokada.'),
    74: Q('C', 'Zrzut wątków: main czeka w CountDownLatch.await(), a pozostałe wątki już się skończyły. Przyczyna?', ['Za mało pamięci', 'Za krótki limit', 'Któryś nie odliczył', 'Za dużo odliczeń'], 'Zwykle wyjątek przed countDown() poza finally albo za duża liczba w konstruktorze.'),
    75: Q('D', 'Ile wątków odliczających musi mieć CountDownLatch(4)?', ['Dokładnie cztery', 'Co najmniej cztery', 'Pięć, razem z main', 'Dowolnie, byle były cztery odliczenia'], 'Może to zrobić jeden wątek w pętli albo czterdzieści, z których cztery pierwsze otworzą bramę.'),
    76: Q('D', 'Nieudane tryAcquire(), a w finally jest release(). Skutek?', ['Wyjątek', 'Nic', 'Zakleszczenie', 'Limit rośnie przy każdej odmowie'], 'Im większy tłok, tym więcej nadmiarowych pozwoleń, więc ochrona znika, gdy jest najbardziej potrzebna.'),
    77: Q('B', 'Chcesz wynik zadania z innego wątku, a nie tylko wiadomość o końcu. Co będzie wygodniejsze?', ['Semaphore', 'Future', 'CyclicBarrier', 'Drugi latch'], 'Future przekaże też wyjątek. Poznasz go w lekcji o Callable.'),
    78: Q('C', 'Co wypisze:', ['1', 'true', '0', 'program zawiśnie'], 'Bariera na jeden wątek otwiera się od razu, a ostatni przybyły dostaje 0.', M('', 'CyclicBarrier barrier = new CyclicBarrier(1);\nSystem.out.println(barrier.await());')),
    79: Q('A', 'Do czego przydaje się wynik barrier.await()?', ['Żeby jeden wątek zrobił coś dodatkowego', 'Żeby poznać numer rundy', 'Żeby sprawdzić limit', 'Żeby policzyć wszystkie rundy'], 'Tylko ostatni przybyły dostaje 0, więc warunek spełni dokładnie jeden.'),
    80: Q('C', 'Limit 5 zapytań NA SEKUNDĘ. Czy sam Semaphore(5) wystarczy?', ['Tak, to dokładnie to', 'Tak, jeśli zapytania są krótkie', 'Nie, ogranicza liczbę naraz, a nie w czasie', 'Nie, trzeba Semaphore(1)'], 'Przy zapytaniach po 10 ms pięć miejsc przepuści 500 na sekundę.'),
    81: Q('A', 'Gdzie w aplikacji zwykle już działa mechanizm podobny do Semaphore?', ['W puli połączeń do bazy', 'W klasie String', 'W pętli for', 'W pliku konfiguracji'], 'Pula też ma stałą liczbę miejsc, kolejkę czekających i limit czasu.'),
    82: Q('B', 'Wewnątrz zadania z pozwoleniem uruchamiasz podzadania, które też biorą pozwolenia, i na nie czekasz. Co grozi?', ['Nic', 'Wszystkie miejsca zajmą czekający', 'Limit się podwoi', 'Podzadania ruszą wcześniej'], 'Każdy trzyma swoje miejsce i czeka na kolejne, którego nikt nie zwolni.'),
    83: Q('A', 'Które zadanie najlepiej pasuje do CountDownLatch?', ['Poczekać, aż serwer testowy wstanie', 'Ograniczyć liczbę pobrań', 'Chronić saldo', 'Powtarzać rundy symulacji'], 'To jedno zdarzenie, na które ktoś czeka raz. Kolejne to semafor, blokada i bariera.'),
    84: Q('B', 'Test wywołuje kod, który odpowiada w innym wątku. Jak na to poczekać?', ['sleep(5000)', 'CountDownLatch(1) z limitem w await()', 'Pętla do skutku', 'Nie czekać'], 'Test kończy się zaraz po odpowiedzi, a gdy ona nie przyjdzie, nie zawiśnie.'),
    85: Q('C', 'Co wypisze:', ['4 4', '0 4', '4 0', '0 0'], 'drainPermits() zabiera wszystkie wolne pozwolenia i zwraca ich liczbę.', M('', 'Semaphore semaphore = new Semaphore(4);\nint taken = semaphore.drainPermits();\nSystem.out.println(taken + " " + semaphore.availablePermits());')),
    86: Q('D', 'Test: assertTrue(latch.await(2, SECONDS)). Po co assertTrue?', ['Bo await() nic nie robi bez niego', 'Żeby przyspieszyć test', 'Żeby wyzerować licznik', 'Bo pominięty wynik ukryłby brak odpowiedzi'], 'Samo await() po limicie po prostu wraca i test przeszedłby mimo błędu.'),
    87: Q('D', 'Sześć zadań po 100 ms, Semaphore(6), ale komputer ma 2 rdzenie. Zadania to czekanie na sieć. Czas?', ['Około 600 ms', 'Około 300 ms', 'Około 50 ms', 'Około 100 ms'], 'Czekanie nie zajmuje procesora, więc liczba rdzeni tu nie ogranicza.'),
    88: Q('A', 'Jak nazwać bramy, żeby kod był czytelny?', ['ready, go, done', 'latch1, latch2, latch3', 'a, b, c', 'countDownLatch, countDownLatch2'], 'Wtedy done.await() czyta się jak zdanie, a pomyłkę widać od razu.'),
    89: Q('C', 'Wątek roboczy sam czeka na latch, który ma odliczyć po swojej pracy. Co się stanie?', ['Odliczy przed czekaniem', 'Wyjątek', 'Zaczeka na samego siebie', 'Licznik się podwoi'], 'Do countDown() nigdy nie dojdzie. Czekać powinien ktoś spoza odliczających.'),
    90: Q('A', 'Usunięto jeden moduł, a w kodzie zostało new CountDownLatch(4). Jak uniknąć takiego błędu?', ['Liczyć z rozmiaru listy modułów', 'Dodać komentarz', 'Użyć większej liczby na zapas', 'Zrezygnować z limitu'], 'new CountDownLatch(modules.size()) zawsze pasuje do liczby uruchomionych zadań.'),
    91: Q('D', 'Która klasa nadaje się do ochrony stanu konta?', ['CountDownLatch', 'CyclicBarrier', 'Semaphore(5)', 'Żadna z nich, lepsza jest blokada'], 'Te klasy ustalają, kto i kiedy działa, a nie pilnują wspólnych pól.'),
    92: Q('A', 'Co wypisze:', ['3', '6', '1', '2'], 'Czynność wykonuje się raz na rundę, a nie raz na wątek.', M('', 'AtomicInteger rounds = new AtomicInteger();\nCyclicBarrier barrier = new CyclicBarrier(2, () -> rounds.incrementAndGet());\nRunnable task = () -> {\n    try {\n        for (int i = 0; i < 3; i++) barrier.await();\n    } catch (Exception e) {\n    }\n};\nThread a = new Thread(task), b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(rounds.get());')),
    93: Q('D', 'Podium: ogłosić trzech pierwszych z pięciu biegaczy. Jak?', ['CountDownLatch(5) i sleep()', 'Semaphore(3) na trasie', 'CyclicBarrier(5)', 'CountDownLatch(3), odliczany na mecie'], 'Czwarty i piąty też odliczą, ale licznik zostanie na zerze.'),
    94: Q('A', 'Zadania różnią się wielkością: zużywają od 1 do 8 GB z 16. Jak to ograniczyć semaforem?', ['Semaphore(16) i acquire(tyle GB)', 'Semaphore(8)', 'Osobny semafor na każde zadanie', 'CountDownLatch(16)'], 'Pozwolenie nie musi oznaczać wątku. Może oznaczać gigabajt, a zadanie bierze ich tyle, ile potrzebuje.'),
    95: Q('D', 'Zadanie prosi o acquire(10) z Semaphore(5). Co się stanie?', ['Dostanie 5', 'Wyjątek', 'Limit wzrośnie do 10', 'Będzie czekać bez końca'], 'Tylu pozwoleń nigdy nie będzie. Sprawdź wielkość prośby wcześniej i odrzuć za dużą.'),
    96: Q('B', 'Czy w latch.await() bez limitu jest coś złego?', ['Tak, nie skompiluje się', 'Jeden błąd potrafi zatrzymać program na zawsze', 'Nie, limit jest dodany automatycznie', 'Zużywa procesor'], 'Limit zamienia ciche zawieszenie w informację, którą można obsłużyć.'),
    97: Q('A', 'Pomiar pokazuje, że 8 wątków czeka na barierę po 90 ms, a jeden liczy 100 ms. Co poprawić?', ['Równiej podzielić pracę', 'Zwiększyć barierę', 'Usunąć limit', 'Dodać drugą barierę'], 'Runda trwa tyle, ile najwolniejszy uczestnik. Reszta marnuje czas.'),
    98: Q('D', 'Co wypisze:', ['wynik 0', 'nic', 'wyjątek', 'wynik 42'], 'main czeka na pozwolenie, które wątek oddaje dopiero po zapisie.', M('', 'Semaphore ready = new Semaphore(0);\nint[] result = new int[1];\nnew Thread(() -> {\n    result[0] = 42;\n    ready.release();\n}).start();\nready.acquire();\nSystem.out.println("wynik " + result[0]);')),
    99: Q('C', 'Recenzja: await() w catch (Exception e) { } bez reakcji. Co jest źle?', ['Nic, wyjątek jest rzadki', 'catch musi być przed try', 'Wątek ruszy dalej, choć grupa nie doszła', 'Bariera wykona czynność dwa razy'], 'Zepsuta bariera wygląda wtedy jak udana runda i obliczenia idą na niepełnych danych.'),
    100: Q('A', 'Które zestawienie jest poprawne?', ['Latch: zdarzenia, bariera: grupa, semafor: miejsca', 'Latch: miejsca, bariera: zdarzenia, semafor: grupa', 'Latch: grupa, bariera: miejsca, semafor: zdarzenia', 'Wszystkie służą do ochrony pól'], 'Zapytaj, na co czeka wątek, a wybór klasy zrobi się sam.'),
  },
  grafiki: [
    { plik: 'q-latch', pytania: [1, 11, 13, 15, 74], svg: ['przeplyw', { title: 'CountDownLatch(3)',
      alt: 'await czeka, licznik 3, 2, 1, 0, main rusza.',
      steps: [{ code: 'await()', lines: ['main czeka,', 'licznik 3'], tone: 'host' }, { code: 'countDown()', lines: ['wątek A,', 'licznik 2'], tone: 'net' }, { code: 'countDown()', lines: ['wątek B,', 'licznik 1'], tone: 'net' }, { code: 'countDown()', lines: ['wątek C,', 'licznik 0'], tone: 'vio' }, { code: 'main', lines: ['rusza', 'dalej'], tone: 'ok' }],
      note: 'Gdy C rzuci wyjątek i nie odliczy, main czeka bez końca.' }] },
    { plik: 'q-pozwolenia', pytania: [5, 18, 19, 24, 76], svg: ['warstwy', { title: 'Semaphore(2): ile jest wolnych miejsc?',
      alt: 'Start 2, po acquire 1, po drugim 0, trzeci czeka, po release 1, release bez acquire za dużo.',
      rows: [{ name: 'start', desc: 'oba miejsca wolne', tag: '2', tone: 'ok' }, { name: 'A: acquire()', desc: 'A pracuje', tag: '1', tone: 'net' }, { name: 'B: acquire()', desc: 'B pracuje, następny musi czekać', tag: '0', tone: 'host' }, { name: 'A i B: release()', desc: 'oba oddały', tag: '2', tone: 'ok' }, { name: 'zbędne release()', desc: 'błąd w programie, limit urósł', tag: '3', tone: 'no' }], note: 'Semafor tylko liczy. Nie sprawdza, kto i co oddaje.' }] },
    { plik: 'q-limit', pytania: [9, 57, 58, 22], svg: ['warstwy', { title: 'Minął limit czekania',
      alt: 'Latch false, semafor false, bariera TimeoutException u jednego i BrokenBarrierException u reszty.',
      rows: [{ name: 'CountDownLatch', desc: 'await(5, SECONDS)', tag: 'false', tone: 'net' }, { name: 'Semaphore', desc: 'tryAcquire(5, SECONDS)', tag: 'false', tone: 'net' }, { name: 'CyclicBarrier', desc: 'TimeoutException, a u reszty BrokenBarrierException', tag: 'wyjątek', tone: 'no' }], note: 'Po false nie oddawaj pozwolenia: nie zostało przyznane.' }] },
    { plik: 'q-brama', pytania: [10, 36, 37, 88], svg: ['przeplyw', { title: 'Pomiar z trzema bramami',
      alt: 'ready, wszystkie wątki na starcie, go, start, praca, done, koniec pomiaru.',
      steps: [{ code: 'ready.await()', lines: ['wszyscy stoją', 'na starcie'], tone: 'net' }, { code: 'go.countDown()', lines: ['start pomiaru,', 'jeden sygnał'], tone: 'vio' }, { code: 'praca', lines: ['wszyscy', 'naraz'], tone: 'host' }, { code: 'done.await()', lines: ['koniec', 'pomiaru'], tone: 'ok' }],
      note: 'Czas tworzenia wątków nie wchodzi do wyniku.' }] },
    { plik: 'q-wybor', pytania: [3, 40, 61, 83, 91], svg: ['warstwy', { title: 'Zadanie i pasująca klasa',
      alt: 'Test czeka na odpowiedź: latch. Rundy: bariera. Limit połączeń: semafor. Pole: blokada.',
      rows: [{ name: 'czekam raz', desc: 'aż serwer testowy wstanie', tag: 'CountDownLatch', tone: 'net' }, { name: 'spotkanie co rundę', desc: 'tury gry, etapy symulacji', tag: 'CyclicBarrier', tone: 'vio' }, { name: 'limit naraz', desc: 'najwyżej 10 zapytań do serwisu', tag: 'Semaphore', tone: 'ok' }, { name: 'wspólne pole', desc: 'saldo konta, lista', tag: 'blokada', tone: 'host' }], note: 'Pytaj: na co czeka wątek?' }] },
  ],
};
