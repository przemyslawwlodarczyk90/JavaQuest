// 05/27 Zaglodzenie watku (starvation)
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', CDL = C + 'CountDownLatch', RL = C + 'locks.ReentrantLock', LK = C + 'locks.Lock', TU = C + 'TimeUnit', AL = 'util.ArrayList', LI = 'util.List', TLR = C + 'ThreadLocalRandom', EX = C + 'Executors', ES = C + 'ExecutorService', SEM = C + 'Semaphore', PQ = 'util.PriorityQueue', CMP = 'util.Comparator', DQ = 'util.ArrayDeque', DE = 'util.Deque', MAP = 'util.Map', LHM = 'util.LinkedHashMap', ARR = 'util.Arrays';
const START = `interface Task {
    void run() throws Exception;
}

// wątek-demon: gdy utknie, program i tak się skończy
static Thread start(String name, Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            // poproszono o koniec
        } catch (Exception e) {
            System.out.println(name + ": " + e);
        }
    }, name);
    thread.setDaemon(true);
    thread.start();
    return thread;
}

`;
const WORK = `// udaje pracę: zajmuje procesor przez podany czas
static void work(long micros) {
    long end = System.nanoTime() + micros * 1000;
    while (System.nanoTime() < end) Thread.onSpinWait();
}

`;
const CONT = `static volatile boolean stop;

// 4 wątki w kółko walczą o blokadę; wynik: ile razy wszedł każdy
static int[] contend(Lock lock, int millis) throws InterruptedException {
    int[] entries = new int[4]; // każdy wątek pisze tylko do swojej komórki
    Thread[] threads = new Thread[4];
    CountDownLatch together = new CountDownLatch(4);
    stop = false;
    for (int i = 0; i < 4; i++) {
        int me = i;
        threads[i] = start("wątek" + i, () -> {
            together.countDown();
            together.await();
            while (!stop) {
                lock.lock();
                try {
                    entries[me]++;
                    work(20);
                } finally {
                    lock.unlock();
                }
            }
        });
    }
    Thread.sleep(millis);
    stop = true;
    for (Thread thread : threads) thread.join();
    return entries;
}

`;
const ORDER = `// uruchamia wątek i czeka, aż stanie w kolejce
static Thread enqueue(String name, Task task) throws InterruptedException {
    Thread thread = start(name, task);
    while (thread.getState() != Thread.State.WAITING) Thread.sleep(1);
    return thread;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program działa, zadania się kończą, a jedno czeka od godziny. Nie ma zakleszczenia, po prostu inni ciągle są pierwsi. Zobaczysz, skąd bierze się takie zagłodzenie, jak je zmierzyć i jak podzielić zasób sprawiedliwie.' },
    { naglowek: 'Czym jest starvation', nowyNaglowek: 'Zagłodzenie (starvation)', tekst: 'Wątek lub zadanie mogłoby ruszyć, ale **zawsze ktoś je wyprzedza**. Całość idzie do przodu, więc wykresy wyglądają dobrze. Cierpi jeden pechowiec: klient, który czeka bez końca.' },
    { naglowek: 'Starvation jako nieśmiały klient w tłocznym sklepie bez kolejki', nowyNaglowek: 'Sklep bez kolejki', tekst: 'Sprzedawca obsługuje tego, kto najgłośniej woła. Głośni kupują raz za razem, a cichy klient stoi. Nikt nie robi mu na złość, tylko brakuje kolejki. Wystarczą numerki i każdy wie, kiedy wejdzie.' },
    { naglowek: 'Starvation na tle deadlocka i livelocka', nowyNaglowek: 'Trzy podobne kłopoty', tekst: 'Najpierw sprawdź, kto nie robi postępu:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Kto stoi?',
      alt: 'Zakleszczenie: stoją wszyscy w kole. Livelock: wszyscy pracują na darmo. Zagłodzenie: stoi jeden, reszta działa.',
      rows: [{ name: 'zakleszczenie', desc: 'czekają na siebie nawzajem', tag: 'stoją w kole', tone: 'no' }, { name: 'livelock', desc: 'wszyscy próbują i się wycofują', tag: 'nikt nie kończy', tone: 'host' }, { name: 'zagłodzenie', desc: 'reszta kończy pracę raz za razem', tag: 'stoi pechowiec', tone: 'vio' }], note: 'Średni czas bywa świetny. Zagłodzenie widać w najdłuższym czekaniu.' }] } },
    { naglowek: 'Demo starvation — zwykły synchronized', nowyNaglowek: 'Praktyka: wątek, który ciągle wraca', tekst: 'Wątek oddaje blokadę i od razu bierze ją znowu. Śpiący sąsiad nie zdąży się nawet obudzić:', kod: `while (running) {
    synchronized (lock) {
        doWork(); // długo
    }             // przerwa trwa ułamek mikrosekundy
}`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Czemu czekający przegrywa?',
      alt: 'Wątek A oddaje blokadę, B zaczyna się budzić, A bierze blokadę znowu, B zasypia.',
      steps: [{ code: 'A oddaje', lines: ['blokada', 'wolna'], tone: 'ok' }, { code: 'B się budzi', lines: ['to trwa', 'mikrosekundy'], tone: 'host' }, { code: 'A wraca', lines: ['bierze ją', 'od razu'], tone: 'no' }, { code: 'B zasypia', lines: ['i czeka', 'dalej'], tone: 'vio' }],
      note: 'synchronized nie obiecuje kolejności. Zwykle jednak każdy w końcu wejdzie.' }] } },
    { naglowek: 'Rozwiązanie: ReentrantLock(true) — tryb fair', nowyNaglowek: 'Praktyka: blokada z kolejką', tekst: 'Argument `true` włącza tryb uczciwy: pierwszy wchodzi ten, kto czeka najdłużej.', kod: `ReentrantLock lock = new ReentrantLock(true);

lock.lock();
try {
    doWork();
} finally {
    lock.unlock(); // teraz kolej następnego z kolejki
}` },
    { naglowek: 'Jak zdiagnozować i naprawić starvation', nowyNaglowek: 'Jak zmierzyć?', tekst: 'Średnia tu kłamie. Mierz:\n\n- **najdłuższe czekanie**, a nie średnie,\n- ile razy wszedł każdy wątek lub klient,\n- wiek najstarszego zadania w kolejce.\n\nGdy najstarsze zadanie ma godzinę, a reszta sekundę, masz pechowca.' },
    { naglowek: 'Typowe przyczyny starvation', nowyNaglowek: 'Skąd się bierze?', tekst: '- Długa praca pod blokadą i natychmiastowy powrót po nią.\n- Kolejka z priorytetem i stały napływ ważnych zadań.\n- Długie raporty zajmują całą pulę i szybkie prośby stoją.\n- Jeden klient wysyła tysiąc zadań przed innymi.\n- Czytający wchodzą bez przerwy i piszący nie ma chwili dla siebie.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zgłoszenia „mało ważne”, których nikt nigdy nie otwiera.\n- Raport nocny, przez który rano stoją zwykłe zapytania.\n- Pula połączeń zajęta przez jedną część programu.\n- Darmowi użytkownicy czekający za płacącymi.' },
    { naglowek: 'Pułapka: fair lock nie jest darmowy', nowyNaglowek: 'Pułapki', tekst: '- Tryb uczciwy bywa wielokrotnie wolniejszy: co wejście budzi się inny wątek.\n- `tryLock()` bez limitu **omija kolejkę** nawet w trybie uczciwym.\n- Priorytety wątków to tylko podpowiedź. Na Linuksie zwykle nic nie zmieniają.\n- Uczciwa blokada dba o czekających. Kto prosi częściej, i tak wejdzie więcej razy.\n- Za mało sił na całą pracę? Kolejność nie pomoże, ktoś będzie czekał.' },
    { naglowek: 'Fair lock stosowany wszędzie bez potrzeby', nowyNaglowek: 'Źle: ważne zawsze pierwsze', tekst: 'Dopóki przychodzą ważne zadania, zwykłe nie ruszy nigdy:', kod: `Comparator<Job> order =
        Comparator.comparing(job -> job.priority());` },
    { naglowek: 'Naprawa: fair lock tylko tam, gdzie faktycznie jest ryzyko starvation', nowyNaglowek: 'Dobrze: czekanie podnosi ważność', tekst: 'Zwykłe zadanie zachowuje się jak ważne, które przyszło 10 minut później. W końcu przyjdzie jego kolej:', kod: `// ważne: +0 minut, zwykłe: +10 minut
Comparator<Job> order =
        Comparator.comparing(job -> job.arrived().plus(job.allowance()));` },
    { naglowek: 'Kiedy stosować tryb fair', nowyNaglowek: 'Co wybrać?', tekst: '- Najpierw **skróć pracę pod blokadą**. Często to wystarcza.\n- Długie i krótkie zadania rozdziel do osobnych pul.\n- Dla priorytetów dodaj starzenie albo stałą część, np. co piąte zadanie zwykłe.\n- Wielu klientów? Bierz po jednym zadaniu od każdego.\n- `ReentrantLock(true)` wybierz, gdy kolejność naprawdę ma znaczenie.' },
    { naglowek: 'Podsumowanie', tekst: 'Zagłodzenie to sytuacja, w której całość działa, a ktoś stale przegrywa. Mierz najdłuższe czekanie. Pomaga kolejka, krótsza praca pod blokadą, starzenie priorytetów i osobne pule.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Cztery wątki przez 200 ms w kółko wchodzą do tego samego synchronized i pracują tam 20 µs. Policz wejścia każdego i wypisz też najmniejszą i największą liczbę.', hint: 'Każdy wątek zwiększa tylko swoją komórkę tablicy. Wyniki czytaj po join().', solution: imp(CDL, ARR) + START + WORK + `static volatile boolean stop;

` + main(`Object lock = new Object();
int[] entries = new int[4];
Thread[] threads = new Thread[4];
CountDownLatch together = new CountDownLatch(4);
for (int i = 0; i < 4; i++) {
    int me = i;
    threads[i] = start("wątek" + i, () -> {
        together.countDown();
        together.await();
        while (!stop) {
            synchronized (lock) {
                entries[me]++;
                work(20);
            } // i od razu znowu
        }
    });
}
Thread.sleep(200);
stop = true;
for (Thread thread : threads) thread.join();
System.out.println("wejścia " + Arrays.toString(entries));
System.out.println("najmniej " + Arrays.stream(entries).min().getAsInt()
        + ", najwięcej " + Arrays.stream(entries).max().getAsInt()); // za każdym razem inaczej, zwykle nierówno`) },
    2: { prompt: 'Zrób tę samą walkę czterech wątków dla new ReentrantLock() i new ReentrantLock(true). Porównaj podział wejść oraz ich sumę.', hint: 'Metoda contend(Lock, ms) zwraca tablicę. Suma pokaże cenę uczciwości.', solution: imp(CDL, LK, RL, ARR) + START + WORK + CONT + main(`int[] unfair = contend(new ReentrantLock(), 200);
int[] fair = contend(new ReentrantLock(true), 200);
System.out.println("zwykła  " + Arrays.toString(unfair) + ", razem " + Arrays.stream(unfair).sum()); // mniej równo
System.out.println("uczciwa " + Arrays.toString(fair) + ", razem " + Arrays.stream(fair).sum()); // prawie po równo, ale razem mniej`) },
    3: { prompt: 'Sprawdź, co dają priorytety: uruchom dwa razy więcej wątków niż rdzeni, połowę z MIN_PRIORITY, połowę z MAX_PRIORITY. Policz ich pętle przez 200 ms. Czemu nie wolno na tym polegać?', hint: 'Gdy wątków jest mniej niż rdzeni, każdy ma swój rdzeń i różnicy nie zobaczysz.', solution: imp(CDL) + `static volatile boolean stop;

` + main(`int count = Runtime.getRuntime().availableProcessors() * 2;
long[] loops = new long[count];
Thread[] threads = new Thread[count];
CountDownLatch together = new CountDownLatch(1);
for (int i = 0; i < count; i++) {
    int me = i;
    threads[i] = new Thread(() -> {
        try {
            together.await();
        } catch (InterruptedException e) {
            return;
        }
        long done = 0;
        while (!stop) done++;
        loops[me] = done;
    });
    threads[i].setPriority(i % 2 == 0 ? Thread.MIN_PRIORITY : Thread.MAX_PRIORITY);
    threads[i].start();
}
together.countDown();
Thread.sleep(200);
stop = true;
long low = 0, high = 0;
for (int i = 0; i < count; i++) {
    threads[i].join();
    if (i % 2 == 0) low += loops[i];
    else high += loops[i];
}
System.out.println("niski priorytet: " + 100 * low / (low + high) + "% pracy");
// Windows: zwykle dużo mniej niż połowa. Linux: około 50%, bo Java domyślnie
// nie przekazuje tam priorytetów. Program nie może od nich zależeć.`, 'InterruptedException') },
    4: { prompt: 'Napisz fairness(int[]) zwracające najmniej / najwięcej: 1.0 to równo, 0.0 to ktoś nie wszedł ani razu. Co zwrócisz, gdy nikt nie wszedł? Sprawdź na danych i na prawdziwej walce o blokadę.', hint: 'Dzielenie 0 / 0.0 da NaN. Same zera to też równy podział.', solution: imp(CDL, LK, RL, ARR) + START + WORK + CONT + `static double fairness(int[] entries) {
    if (entries.length == 0) throw new IllegalArgumentException("brak danych");
    int max = Arrays.stream(entries).max().getAsInt();
    return max == 0 ? 1.0 : (double) Arrays.stream(entries).min().getAsInt() / max;
}

` + main(`System.out.println(fairness(new int[]{10, 10, 10})); // 1.0
System.out.println(fairness(new int[]{5, 10, 20}));  // 0.25
System.out.println(fairness(new int[]{0, 100}));     // 0.0
System.out.println(fairness(new int[]{0, 0}));       // 1.0
System.out.printf("zwykła %.2f, uczciwa %.2f%n",
        fairness(contend(new ReentrantLock(), 200)), fairness(contend(new ReentrantLock(true), 200))); // druga blisko 1`) },
    5: { prompt: 'Sprawdź tryb domyślny ReentrantLock, ReentrantReadWriteLock i Semaphore. Dodaj metodę opisującą blokadę słowami: tryb, czy zajęta, ilu czeka.', hint: 'isFair(), isLocked(), getQueueLength(). Kolejka to przybliżenie, dobre do logów.', solution: imp(RL, C + 'locks.ReentrantReadWriteLock', SEM) + START + `static String describe(ReentrantLock lock) {
    return (lock.isFair() ? "uczciwa" : "zwykła") + ", " + (lock.isLocked() ? "zajęta" : "wolna")
            + ", czeka " + lock.getQueueLength();
}

` + main(`System.out.println(new ReentrantLock().isFair());          // false
System.out.println(new ReentrantReadWriteLock().isFair()); // false
System.out.println(new Semaphore(1).isFair());             // false: wszędzie trzeba poprosić o true

ReentrantLock lock = new ReentrantLock(true);
System.out.println(describe(lock)); // uczciwa, wolna, czeka 0
lock.lock();
for (int i = 0; i < 2; i++) start("wątek" + i, () -> {
    lock.lock();
    lock.unlock();
});
while (lock.getQueueLength() < 2) Thread.sleep(1);
System.out.println(describe(lock)); // uczciwa, zajęta, czeka 2
lock.unlock();`) },
    6: { prompt: 'Zmierz cenę uczciwości: 4 wątki robią razem 40 000 bardzo krótkich wejść. Porównaj czas dla zwykłej i uczciwej blokady.', hint: 'Praca pod blokadą to jedno dodawanie. Wtedy prawie cały czas to przekazywanie blokady.', solution: imp(RL) + START + `static long counter;

static long millis(ReentrantLock lock) throws InterruptedException {
    counter = 0;
    long begin = System.nanoTime();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        threads[i] = start("wątek" + i, () -> {
            for (int j = 0; j < 10_000; j++) {
                lock.lock();
                try {
                    counter++;
                } finally {
                    lock.unlock();
                }
            }
        });
    }
    for (Thread thread : threads) thread.join();
    if (counter != 40_000) throw new IllegalStateException("zgubione wejścia");
    return (System.nanoTime() - begin) / 1_000_000;
}

` + main(`System.out.println("zwykła " + millis(new ReentrantLock()) + " ms");      // kilka
System.out.println("uczciwa " + millis(new ReentrantLock(true)) + " ms"); // wielokrotnie więcej
// W trybie uczciwym prawie każde wejście budzi inny, śpiący wątek.`) },
    7: { prompt: 'Zmierz najdłuższe i średnie czekanie na blokadę: 4 wątki, praca 100 µs, 300 ms. Porównaj obie blokady i powiedz, czemu sama średnia myli.', hint: 'Czas od chwili przed lock() do chwili po nim. Każdy wątek zbiera własne wyniki.', solution: imp(RL) + START + WORK + `static volatile boolean stop;

static void measure(String name, ReentrantLock lock) throws InterruptedException {
    long[] longest = new long[4], sum = new long[4], entries = new long[4];
    Thread[] threads = new Thread[4];
    stop = false;
    for (int i = 0; i < 4; i++) {
        int me = i;
        threads[i] = start("wątek" + i, () -> {
            while (!stop) {
                long before = System.nanoTime();
                lock.lock();
                try {
                    long waited = (System.nanoTime() - before) / 1000;
                    longest[me] = Math.max(longest[me], waited);
                    sum[me] += waited;
                    entries[me]++;
                    work(100);
                } finally {
                    lock.unlock();
                }
            }
        });
    }
    Thread.sleep(300);
    stop = true;
    long max = 0, total = 0, count = 0;
    for (int i = 0; i < 4; i++) {
        threads[i].join();
        max = Math.max(max, longest[i]);
        total += sum[i];
        count += entries[i];
    }
    System.out.println(name + ": średnio " + total / count + " µs, najdłużej " + max + " µs");
}

` + main(`measure("zwykła", new ReentrantLock());      // średnio mało, najdłużej bardzo dużo
measure("uczciwa", new ReentrantLock(true)); // obie liczby bliżej siebie
// Wielu szczęściarzy zaniża średnią i pechowca w niej nie widać.`) },
    8: { prompt: 'Zachłanny wątek trzyma synchronized przez 1 ms i od razu wraca. Drugi potrzebuje blokady na chwilę. Policz wejścia drugiego w 300 ms. Napraw bez zmiany blokady: policz wynik poza nią.', hint: 'Pod blokadą zostaw tylko zapis gotowego wyniku.', solution: START + WORK + `static volatile boolean stop;
static int shared; // chroni lock

static int victimEntries(boolean workOutside) throws InterruptedException {
    Object lock = new Object();
    int[] entries = {0};
    stop = false;
    Thread greedy = start("zachłanny", () -> {
        while (!stop) {
            if (workOutside) work(1000);
            synchronized (lock) {
                if (!workOutside) work(1000);
                shared++;
            }
        }
    });
    Thread victim = start("drugi", () -> {
        while (!stop) {
            synchronized (lock) {
                entries[0]++;
            }
            Thread.sleep(1); // robi coś innego
        }
    });
    Thread.sleep(300);
    stop = true;
    greedy.join();
    victim.join();
    return entries[0];
}

` + main(`System.out.println("praca pod blokadą: wejść " + victimEntries(false)); // zwykle kilka do kilkudziesięciu
System.out.println("praca poza blokadą: wejść " + victimEntries(true)); // ponad sto`) },
    9: { prompt: 'Napisz test sprawiedliwości: przy uczciwej blokadzie żaden z 4 wątków nie może wejść ponad dwa razy częściej niż inny. Rzuć wyjątek z liczbami, gdy reguła jest złamana.', hint: 'Porównuj max > 2 * min, bez dzielenia. Wspólny start jest ważny.', solution: imp(CDL, LK, RL, ARR) + START + WORK + CONT + `static void assertFair(int[] entries) {
    int min = Arrays.stream(entries).min().getAsInt(), max = Arrays.stream(entries).max().getAsInt();
    if (max > 2 * min) throw new AssertionError("nierówny podział: " + Arrays.toString(entries));
}

` + main(`assertFair(contend(new ReentrantLock(true), 300));
System.out.println("uczciwa: w porządku");
try {
    assertFair(new int[]{100, 3, 90, 95});
} catch (AssertionError e) {
    System.out.println(e.getMessage()); // nierówny podział: [100, 3, 90, 95]
}
// Zwykłej blokady tak nie testuj: czasem przejdzie, a czasem nie.`) },
    10: { prompt: 'Narysuj wykres z gwiazdek: wejścia czterech wątków, najdłuższy pasek ma 40 znaków. Wątek z choćby jednym wejściem ma mieć co najmniej jedną gwiazdkę, a z zerem żadnej.', hint: 'Zaokrąglij w górę: (wejścia * 40 + max − 1) / max. Uważaj na max równe 0.', solution: imp(CDL, LK, RL, ARR) + START + WORK + CONT + `static void chart(int[] entries) {
    int max = Math.max(1, Arrays.stream(entries).max().getAsInt());
    for (int i = 0; i < entries.length; i++) {
        int stars = (int) (((long) entries[i] * 40 + max - 1) / max);
        System.out.printf("wątek %d %6d %s%n", i, entries[i], "*".repeat(stars));
    }
}

` + main(`chart(new int[]{1000, 500, 1, 0}); // 40, 20, 1 i 0 gwiazdek
System.out.println("zwykła blokada");
chart(contend(new ReentrantLock(), 200));
System.out.println("uczciwa blokada");
chart(contend(new ReentrantLock(true), 200));`) },
    11: { prompt: 'Pokaż kolejność wejść do Semaphore(1, true): main trzyma pozwolenie, 5 wątków ustawia się po kolei, potem main je oddaje. Sprawdź to 20 razy.', hint: 'Następny wątek uruchom dopiero, gdy poprzedni jest w stanie WAITING.', solution: imp(SEM, AL, LI, C + 'CopyOnWriteArrayList') + START + ORDER + `static List<Integer> order() throws InterruptedException {
    Semaphore semaphore = new Semaphore(1, true);
    List<Integer> entered = new CopyOnWriteArrayList<>();
    List<Thread> threads = new ArrayList<>();
    semaphore.acquire();
    for (int i = 0; i < 5; i++) {
        int me = i;
        threads.add(enqueue("wątek" + i, () -> {
            semaphore.acquire();
            try {
                entered.add(me);
            } finally {
                semaphore.release();
            }
        }));
    }
    semaphore.release();
    for (Thread thread : threads) thread.join();
    return entered;
}

` + main(`System.out.println(order()); // [0, 1, 2, 3, 4]
boolean always = true;
for (int i = 0; i < 20; i++) always &= order().equals(List.of(0, 1, 2, 3, 4));
System.out.println("zawsze po kolei: " + always); // true`) },
    12: { prompt: 'Napisz własną blokadę odczytu i zapisu. W pierwszej wersji czytający wchodzą, gdy nikt nie pisze, i piszący nie doczeka się 8 czytających. Napraw: czekający piszący zatrzymuje nowych czytających.', hint: 'Licznik waitingWriters. Czytający czeka, gdy ktoś pisze albo chce pisać.', solution: imp(TLR) + START + `static class ReadWrite {
    private final boolean writersFirst;
    private int readers, waitingWriters;
    private boolean writing;

    ReadWrite(boolean writersFirst) {
        this.writersFirst = writersFirst;
    }

    synchronized void lockRead() throws InterruptedException {
        while (writing || writersFirst && waitingWriters > 0) wait();
        readers++;
    }

    synchronized void unlockRead() {
        if (--readers == 0) notifyAll();
    }

    synchronized void lockWrite() throws InterruptedException {
        waitingWriters++;
        try {
            while (writing || readers > 0) wait();
            writing = true;
        } finally {
            waitingWriters--;
            if (!writing) notifyAll(); // rezygnuję: czytający mogą wejść
        }
    }

    synchronized void unlockWrite() {
        writing = false;
        notifyAll();
    }
}

static boolean writerGetsIn(boolean writersFirst) throws InterruptedException {
    ReadWrite lock = new ReadWrite(writersFirst);
    boolean[] stop = {false};
    Thread[] readers = new Thread[8];
    for (int i = 0; i < 8; i++) {
        readers[i] = start("czyta" + i, () -> {
            while (!Thread.currentThread().isInterrupted()) {
                lock.lockRead();
                long end = System.nanoTime() + ThreadLocalRandom.current().nextInt(2_000_000, 6_000_000);
                while (System.nanoTime() < end) Thread.onSpinWait(); // czytanie
                lock.unlockRead();
            }
        });
    }
    Thread.sleep(50);
    Thread writer = start("pisze", () -> {
        lock.lockWrite();
        lock.unlockWrite();
        stop[0] = true;
    });
    writer.join(300);
    boolean entered = !writer.isAlive();
    for (Thread reader : readers) reader.interrupt();
    return entered;
}

` + main(`System.out.println("czytający bez ograniczeń: " + writerGetsIn(false)); // prawie zawsze false
System.out.println("piszący ma pierwszeństwo: " + writerGetsIn(true)); // true
// ReentrantReadWriteLock ma podobne zabezpieczenie już wbudowane.`) },
    13: { prompt: 'Kolejka z priorytetem: co krok przychodzi jedno ważne zadanie, a obsłużyć można jedno. Zwykłe czeka od początku. Sprawdź po 1000 krokach, czy ruszyło, i co się stanie, gdy ważne przestaną napływać.', hint: 'PriorityQueue i komparator: priorytet, potem numer. Bez wątków, zwykła pętla.', solution: imp(PQ, CMP) + `record Job(String name, int priority, int number) { }

` + main(`PriorityQueue<Job> queue = new PriorityQueue<>(Comparator.comparingInt(Job::priority).thenComparingInt(Job::number));
queue.add(new Job("zwykłe", 2, 0));
int servedAt = -1;
for (int step = 1; step <= 1100; step++) {
    if (step <= 1000) queue.add(new Job("ważne", 1, step));
    Job job = queue.poll();
    if (job != null && job.name().equals("zwykłe")) servedAt = step;
    if (step == 1000) System.out.println("po 1000 krokach zwykłe obsłużone: " + (servedAt != -1)); // false
}
System.out.println("obsłużone w kroku " + servedAt); // 1001, gdy ważne się skończyły`, '') },
    14: { prompt: 'Dodaj starzenie: zwykłe zadanie traktuj jak ważne, które przyszło 10 kroków później. W którym kroku ruszy? Sprawdź też zapas 0 i 100 kroków.', hint: 'Klucz sortowania: chwila przyjścia + zapas. Nie zmienia się, więc nie trzeba przebudowywać kolejki.', solution: imp(PQ, CMP) + `record Job(boolean important, int arrived, int allowance) {
    int key() {
        return arrived + allowance;
    }
}

static int servedAt(int allowance) {
    PriorityQueue<Job> queue = new PriorityQueue<>(Comparator.comparingInt(Job::key).thenComparingInt(Job::arrived));
    queue.add(new Job(false, 0, allowance));
    for (int step = 0; step < 1000; step++) {
        queue.add(new Job(true, step, 0));
        if (!queue.poll().important()) return step;
    }
    return -1;
}

` + main(`System.out.println("zapas 10: krok " + servedAt(10));   // 10
System.out.println("zapas 0: krok " + servedAt(0));     // 0, czyli brak pierwszeństwa ważnych
System.out.println("zapas 100: krok " + servedAt(100)); // 100
// Zapas to obietnica: „nie później niż tyle po ważnym, które przyszło razem z tobą”.`, '') },
    15: { prompt: 'Zwykła pula obsługuje zadania w kolejności zgłoszeń. Sprawdź to dla puli z 1 wątkiem i 10 zadań. Potem zmierz, jak długo ostatnie czeka, gdy każde trwa 20 ms.', hint: 'Zapamiętaj czas zgłoszenia i odejmij go na początku zadania.', solution: imp(ES, EX, LI, C + 'CopyOnWriteArrayList', C + 'atomic.AtomicLong') + main(`List<Integer> order = new CopyOnWriteArrayList<>();
AtomicLong lastWaited = new AtomicLong();
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    for (int i = 1; i <= 10; i++) {
        int number = i;
        long submitted = System.nanoTime();
        pool.submit(() -> {
            lastWaited.set((System.nanoTime() - submitted) / 1_000_000);
            order.add(number);
            Thread.sleep(20);
            return null;
        });
    }
} // close() czeka na wszystkie
System.out.println(order); // [1, 2, ..., 10]
System.out.println("ostatnie czekało " + lastWaited.get() + " ms"); // około 180-200
// Nikt nikogo nie wyprzedza, ale przy długiej kolejce i tak czeka się długo.`, '') },
    16: { prompt: 'Zrób raport: trzy zachłanne wątki i jeden, który między wejściami śpi 1 ms. Ile razy ten czwarty wejdzie w 200 ms przy zwykłej blokadzie, a ile przy uczciwej? Wynik zwróć jako mapę.', hint: 'LinkedHashMap zachowa kolejność wierszy raportu.', solution: imp(LK, RL, MAP, LHM) + START + WORK + `static volatile boolean stop;

static int quietEntries(Lock lock) throws InterruptedException {
    int[] quiet = {0};
    Thread[] threads = new Thread[4];
    stop = false;
    for (int i = 0; i < 4; i++) {
        boolean isQuiet = i == 3;
        threads[i] = start("wątek" + i, () -> {
            while (!stop) {
                lock.lock();
                try {
                    if (isQuiet) quiet[0]++;
                    else work(100);
                } finally {
                    lock.unlock();
                }
                if (isQuiet) Thread.sleep(1);
            }
        });
    }
    Thread.sleep(200);
    stop = true;
    for (Thread thread : threads) thread.join();
    return quiet[0];
}

` + main(`Map<String, Integer> report = new LinkedHashMap<>();
report.put("zwykła", quietEntries(new ReentrantLock()));
report.put("uczciwa", quietEntries(new ReentrantLock(true)));
report.forEach((name, entries) -> System.out.println(name + ": cichy wątek wszedł " + entries + " razy"));
// Uczciwa zwykle wpuszcza go wyraźnie częściej: czeka najwyżej na trzech przed sobą.`) },
    17: { prompt: 'Wątki uruchamiane w pętli nie startują razem. Zmierz różnicę między pierwszym a ostatnim startem 20 wątków, bez bramy i z CountDownLatch(1). Czemu to ważne przy badaniu sprawiedliwości?', hint: 'Każdy zapisuje System.nanoTime() na początku pracy. Z bramą: po await().', solution: imp(CDL, ARR) + START + `static long spreadMicros(boolean gate) throws InterruptedException {
    int count = 20;
    long[] started = new long[count];
    CountDownLatch ready = new CountDownLatch(count), go = new CountDownLatch(gate ? 1 : 0);
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        int me = i;
        threads[i] = start("wątek" + i, () -> {
            ready.countDown();
            go.await();
            started[me] = System.nanoTime();
        });
    }
    ready.await(); // wszystkie stoją przed bramą
    go.countDown();
    for (Thread thread : threads) thread.join();
    return (Arrays.stream(started).max().getAsLong() - Arrays.stream(started).min().getAsLong()) / 1000;
}

` + main(`spreadMicros(true); // rozgrzewka
System.out.println("bez bramy: " + spreadMicros(false) + " µs");
System.out.println("z bramą: " + spreadMicros(true) + " µs"); // zwykle mniej
// Kto ruszył wcześniej, zdąży wejść wiele razy, zanim inni w ogóle się pojawią.
// Taki pomiar pokazałby kolejność startu, a nie zachowanie blokady.`) },
    18: { prompt: 'Napisz blokadę z kolejką na synchronized i wait(): wchodzi tylko wątek z początku kolejki. Obsłuż przerwanie czekającego, żeby nie zatrzymał reszty. Sprawdź kolejność.', hint: 'Przerwany musi usunąć się z kolejki i obudzić innych.', solution: imp(DQ, DE, LI, AL, C + 'CopyOnWriteArrayList') + `interface Task {
    void run() throws Exception;
}

static Thread enqueue(String name, Task task) throws InterruptedException {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (InterruptedException e) {
            System.out.println(name + " zrezygnował");
        } catch (Exception e) {
            System.out.println(name + ": " + e);
        }
    }, name);
    thread.start();
    while (thread.getState() != Thread.State.WAITING) Thread.sleep(1);
    return thread;
}

static class QueueLock {
    private final Deque<Thread> waiting = new ArrayDeque<>();
    private boolean busy;

    synchronized void lock() throws InterruptedException {
        Thread me = Thread.currentThread();
        waiting.addLast(me);
        try {
            while (busy || waiting.peekFirst() != me) wait();
            busy = true;
        } finally {
            waiting.remove(me);       // wszedłem albo rezygnuję
            if (!busy) notifyAll();   // następny musi zobaczyć, że jest pierwszy
        }
    }

    synchronized void unlock() {
        busy = false;
        notifyAll();
    }
}

` + main(`QueueLock lock = new QueueLock();
List<Integer> entered = new CopyOnWriteArrayList<>();
List<Thread> threads = new ArrayList<>();
lock.lock();
for (int i = 0; i < 5; i++) {
    int me = i;
    threads.add(enqueue("wątek" + i, () -> {
        lock.lock();
        entered.add(me);
        lock.unlock();
    }));
}
threads.get(0).interrupt(); // wątek0 zrezygnował
threads.get(0).join();
lock.unlock();
for (Thread thread : threads) thread.join(2000);
System.out.println(entered); // [1, 2, 3, 4]`) },
    19: { prompt: 'Klient A wrzuca 100 zadań, a po nim B, C i D po jednym. Policz, jako które zostaną obsłużone B, C i D w jednej wspólnej kolejce, a jako które, gdy bierzesz po jednym od każdego klienta.', hint: 'Druga wersja: osobna kolejka na klienta i krążenie po klientach.', solution: imp(MAP, LHM, DQ, DE, LI, AL) + `record Job(String client, int number) { }

static List<Job> takeTurns(List<Job> arrived) {
    Map<String, Deque<Job>> queues = new LinkedHashMap<>();
    for (Job job : arrived) queues.computeIfAbsent(job.client(), key -> new ArrayDeque<>()).add(job);
    List<Job> served = new ArrayList<>();
    while (served.size() < arrived.size()) {
        for (Deque<Job> queue : queues.values()) {
            if (!queue.isEmpty()) served.add(queue.poll()); // po jednym od każdego
        }
    }
    return served;
}

static void positions(String name, List<Job> served) {
    StringBuilder text = new StringBuilder(name + ":");
    for (int i = 0; i < served.size(); i++) {
        if (!served.get(i).client().equals("A")) text.append(' ').append(served.get(i).client()).append("=").append(i + 1);
    }
    System.out.println(text);
}

` + main(`List<Job> arrived = new ArrayList<>();
for (int i = 1; i <= 100; i++) arrived.add(new Job("A", i));
for (String client : List.of("B", "C", "D")) arrived.add(new Job(client, 1));
positions("wspólna kolejka", arrived);          // B=101 C=102 D=103
positions("po jednym", takeTurns(arrived));     // B=2 C=3 D=4
// Klient A prawie nic nie traci: jego ostatnie zadanie kończy się tylko 3 miejsca później.`, '') },
    20: { prompt: 'Policz współczynnik zmienności: odchylenie standardowe podzielone przez średnią. Sprawdź na równym i skrajnie nierównym podziale, a potem dla obu trybów blokady.', hint: '{97, 1, 1, 1}: średnia 25, odchylenie około 41,6.', solution: imp(CDL, LK, RL, ARR) + START + WORK + CONT + `static double variation(int[] values) {
    double mean = Arrays.stream(values).average().orElseThrow();
    if (mean == 0) return 0;
    double squares = Arrays.stream(values).mapToDouble(x -> (x - mean) * (x - mean)).average().orElseThrow();
    return Math.sqrt(squares) / mean;
}

` + main(`System.out.printf("%.2f%n", variation(new int[]{25, 25, 25, 25})); // 0,00
System.out.printf("%.2f%n", variation(new int[]{97, 1, 1, 1}));     // 1,66
System.out.printf("zwykła %.2f, uczciwa %.2f%n",
        variation(contend(new ReentrantLock(), 200)), variation(contend(new ReentrantLock(true), 200))); // druga blisko 0`) },
    21: { prompt: 'Pula ma 2 wątki, a dwa raporty po 300 ms zajmują oba. Zmierz, jak długo czeka szybka prośba. Potem daj raportom osobną pulę i zmierz ponownie.', hint: 'Czas od zgłoszenia do startu prośby. Osobna pula to osobny limit dla raportów.', solution: imp(ES, EX) + `static long quickWaits(ExecutorService reports, ExecutorService quick) throws Exception {
    for (int i = 0; i < 2; i++) {
        reports.submit(() -> {
            Thread.sleep(300);
            return null;
        });
    }
    long submitted = System.nanoTime();
    return quick.submit(() -> (System.nanoTime() - submitted) / 1_000_000).get();
}

` + main(`try (ExecutorService shared = Executors.newFixedThreadPool(2)) {
    System.out.println("wspólna pula: " + quickWaits(shared, shared) + " ms"); // około 300
}
try (ExecutorService reports = Executors.newFixedThreadPool(1);
     ExecutorService quick = Executors.newFixedThreadPool(1)) {
    System.out.println("osobne pule: " + quickWaits(reports, quick) + " ms"); // kilka albo 0
}
// Wątków jest tyle samo. Zmieniło się to, że raporty nie mogą zająć wszystkich.`) },
    22: { prompt: 'Jeden wątek obsługuje kolejkę, a ważne zadania napływają szybciej, niż nadąża. Sprawdź, czy zwykłe ruszy w 500 ms przy samym priorytecie. Dodaj starzenie z zapasem 50 ms i sprawdź znowu.', hint: 'PriorityBlockingQueue z kluczem long: czas przyjścia + zapas. Bez starzenia zapas jest ogromny.', solution: imp(C + 'PriorityBlockingQueue', CMP, CDL, TU) + START + `record Job(boolean important, long key) { }

static boolean ordinaryServed(long allowanceMillis, long limitMillis) throws InterruptedException {
    PriorityBlockingQueue<Job> queue = new PriorityBlockingQueue<>(100, Comparator.comparingLong(Job::key));
    CountDownLatch served = new CountDownLatch(1);
    long begin = System.nanoTime();
    for (int i = 0; i < 20; i++) queue.add(new Job(true, 0)); // już jest zaległość
    queue.add(new Job(false, allowanceMillis));
    Thread producer = start("napływ", () -> {
        while (!Thread.currentThread().isInterrupted()) {
            long now = (System.nanoTime() - begin) / 1_000_000;
            queue.add(new Job(true, now));
            queue.add(new Job(true, now)); // dwa ważne na jedno obsłużone
            Thread.sleep(2);
        }
    });
    Thread worker = start("obsługa", () -> {
        while (true) {
            if (!queue.take().important()) served.countDown();
            Thread.sleep(2);
        }
    });
    boolean result = served.await(limitMillis, TimeUnit.MILLISECONDS);
    producer.interrupt(); // oba wątki kończą pracę
    worker.interrupt();
    return result;
}

` + main(`System.out.println("sam priorytet: " + ordinaryServed(1_000_000, 500)); // false
System.out.println("ze starzeniem: " + ordinaryServed(50, 3000)); // true`) },
    23: { prompt: 'Kasa ma kolejkę VIP i zwykłą. Najpierw obsługuje VIP, ale co piąta osoba musi być ze zwykłej, jeśli ktoś tam czeka. Napisz next() i sprawdź 25 obsłużonych oraz pustą kolejkę zwykłą.', hint: 'Licznik obsłużonych. Gdy wybrana kolejka jest pusta, weź z drugiej.', solution: imp(DQ, DE) + `static class Desk {
    final Deque<String> vip = new ArrayDeque<>(), ordinary = new ArrayDeque<>();
    private int served;

    synchronized String next() {
        boolean ordinaryTurn = served % 5 == 4;
        Deque<String> first = ordinaryTurn ? ordinary : vip, second = ordinaryTurn ? vip : ordinary;
        String person = first.isEmpty() ? second.poll() : first.poll();
        if (person != null) served++;
        return person; // null: nikogo nie ma
    }
}

` + main(`Desk desk = new Desk();
for (int i = 0; i < 100; i++) desk.vip.add("vip" + i);
for (int i = 0; i < 100; i++) desk.ordinary.add("zwykły" + i);
int ordinary = 0;
for (int i = 0; i < 25; i++) if (desk.next().startsWith("zwykły")) ordinary++;
System.out.println("zwykłych " + ordinary + " z 25"); // 5

desk.ordinary.clear();
boolean allVip = true;
for (int i = 0; i < 10; i++) allVip &= desk.next().startsWith("vip");
System.out.println("bez zwykłych kasa nie stoi: " + allVip); // true
System.out.println("pusto: " + new Desk().next()); // null`, '') },
    24: { prompt: 'Rozdziel 300 zadań na 3 serwery. Co trzecie zadanie trwa 10, pozostałe 1. Porównaj obciążenie: zawsze serwer 0, po kolei i ten najmniej zajęty.', hint: 'Po kolei trafi pechowo: wszystkie długie dostanie jeden serwer.', solution: imp(ARR) + `interface Choice {
    int server(int task, int[] load);
}

static int leastLoaded(int[] load) {
    int best = 0;
    for (int i = 1; i < load.length; i++) if (load[i] < load[best]) best = i;
    return best;
}

static void test(String name, Choice choice) {
    int[] load = new int[3];
    for (int task = 0; task < 300; task++) {
        load[choice.server(task, load)] += task % 3 == 0 ? 10 : 1;
    }
    System.out.println(name + " " + Arrays.toString(load) + ", koniec po " + Arrays.stream(load).max().getAsInt());
}

` + main(`test("zawsze 0", (task, load) -> 0);                    // [1200, 0, 0]
test("po kolei", (task, load) -> task % 3);             // [1000, 100, 100]
test("najmniej zajęty", (task, load) -> leastLoaded(load)); // po około 400`, '') },
    25: { prompt: 'Wymuś wchodzenie po kolei: 4 wątki, każdy 100 razy, zawsze 0, 1, 2, 3, 0… Sprawdź dziennik wejść. Co się stanie, gdy jeden skończy wcześniej?', hint: 'Zmienna turn i wait() w pętli. Po wejściu turn = (turn + 1) % 4.', solution: imp(LI, AL) + START + `static class Turns {
    private final int count;
    private int turn;
    final List<Integer> log = new ArrayList<>(); // chroniona przez this

    Turns(int count) {
        this.count = count;
    }

    synchronized void enter(int me) throws InterruptedException {
        while (turn != me) wait();
        log.add(me);
        turn = (turn + 1) % count;
        notifyAll();
    }
}

static int entries(int shorterBy) throws InterruptedException {
    Turns turns = new Turns(4);
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        int me = i, times = i == 2 ? 100 - shorterBy : 100;
        threads[i] = start("wątek" + i, () -> {
            for (int j = 0; j < times; j++) turns.enter(me);
        });
    }
    for (Thread thread : threads) thread.join(500);
    synchronized (turns) {
        for (int i = 0; i < turns.log.size(); i++) {
            if (turns.log.get(i) != i % 4) throw new IllegalStateException("zła kolejność");
        }
        return turns.log.size();
    }
}

` + main(`System.out.println("wejść " + entries(0)); // 400, kolejność sprawdzona
System.out.println("jeden kończy po 50: wejść " + entries(50)); // 202 i koniec, reszta czeka na zawsze
// Sztywna kolejka tur wymaga, by każdy ciągle chciał wejść. Kolejka czekających tej wady nie ma.`) },
    26: { prompt: 'Zrób strażnika, który co 100 ms porównuje liczniki wątków. Gdy ktoś stoi przez 3 sprawdzenia, a inni idą do przodu, podaje jego numer. Sprawdź na wątku czekającym na zajętą blokadę.', hint: 'AtomicIntegerArray na liczniki, druga tablica na liczbę sprawdzeń bez zmian.', solution: imp(C + 'atomic.AtomicIntegerArray', RL) + START + `static int findStarved(AtomicIntegerArray progress) throws InterruptedException {
    int count = progress.length();
    int[] last = new int[count], still = new int[count];
    for (int i = 0; i < count; i++) last[i] = progress.get(i);
    for (int check = 0; check < 30; check++) {
        Thread.sleep(100);
        boolean someoneMoves = false;
        for (int i = 0; i < count; i++) {
            int now = progress.get(i);
            someoneMoves |= now > last[i];
            still[i] = now > last[i] ? 0 : still[i] + 1;
            last[i] = now;
        }
        for (int i = 0; i < count; i++) if (someoneMoves && still[i] >= 3) return i;
    }
    return -1;
}

` + main(`AtomicIntegerArray progress = new AtomicIntegerArray(4);
ReentrantLock taken = new ReentrantLock();
taken.lock(); // wątek 2 nie doczeka się tej blokady
for (int i = 0; i < 4; i++) {
    int me = i;
    start("wątek" + i, () -> {
        while (true) {
            if (me == 2) taken.lock();
            progress.incrementAndGet(me);
            Thread.sleep(5);
        }
    });
}
System.out.println("stoi wątek " + findStarved(progress)); // 2
// Gdy stoją wszyscy, someoneMoves jest false: to już zastój albo zakleszczenie.`) },
    27: { prompt: 'Zrób kolejkę do zasobu, w której każdy czekający ma własny Condition i budzisz tylko pierwszego. Sprawdź kolejność 6 wątków i policz pobudki.', hint: 'Kolejka obiektów Condition. signal() na pierwszym zamiast notifyAll() na wszystkich.', solution: imp(DQ, DE, RL, C + 'locks.Condition', LI, AL, C + 'CopyOnWriteArrayList', C + 'atomic.AtomicInteger') + START + ORDER + `static class OrderedResource {
    private final ReentrantLock lock = new ReentrantLock();
    private final Deque<Condition> waiting = new ArrayDeque<>();
    private boolean busy;
    final AtomicInteger wakeUps = new AtomicInteger();

    void acquire() throws InterruptedException {
        lock.lock();
        try {
            if (busy || !waiting.isEmpty()) {
                Condition turn = lock.newCondition();
                waiting.addLast(turn);
                try {
                    while (busy || waiting.peekFirst() != turn) {
                        turn.await();
                        wakeUps.incrementAndGet();
                    }
                } finally {
                    waiting.remove(turn);
                    if (Thread.currentThread().isInterrupted()) signalFirst();
                }
            }
            busy = true;
        } finally {
            lock.unlock();
        }
    }

    void release() {
        lock.lock();
        try {
            busy = false;
            signalFirst();
        } finally {
            lock.unlock();
        }
    }

    private void signalFirst() {
        if (!waiting.isEmpty()) waiting.peekFirst().signal();
    }
}

` + main(`OrderedResource resource = new OrderedResource();
List<Integer> entered = new CopyOnWriteArrayList<>();
List<Thread> threads = new ArrayList<>();
resource.acquire();
for (int i = 0; i < 6; i++) {
    int me = i;
    threads.add(enqueue("wątek" + i, () -> {
        resource.acquire();
        entered.add(me);
        resource.release();
    }));
}
resource.release();
for (Thread thread : threads) thread.join(2000);
System.out.println(entered); // [0, 1, 2, 3, 4, 5]
System.out.println("pobudek " + resource.wakeUps.get()); // 6, po jednej na wątek`) },
    28: { prompt: 'Dwóch klientów używa uczciwej blokady: jeden prosi co 1 ms, drugi co 20 ms, przez 400 ms. Policz wejścia. Czemu nie jest po równo? Dodaj limit 10 wejść na klienta.', hint: 'Uczciwa blokada pilnuje kolejności czekających, a nie liczby wejść.', solution: imp(RL) + START + `static int[] entries(int limit) throws InterruptedException {
    ReentrantLock lock = new ReentrantLock(true);
    int[] entries = new int[2], pause = {1, 20};
    long end = System.nanoTime() + 400_000_000L;
    Thread[] clients = new Thread[2];
    for (int i = 0; i < 2; i++) {
        int me = i;
        clients[i] = start("klient" + i, () -> {
            while (System.nanoTime() < end && entries[me] < limit) {
                lock.lock();
                try {
                    entries[me]++;
                } finally {
                    lock.unlock();
                }
                Thread.sleep(pause[me]);
            }
        });
    }
    for (Thread client : clients) client.join();
    return entries;
}

` + main(`int[] free = entries(Integer.MAX_VALUE), limited = entries(10);
System.out.println("bez limitu: " + free[0] + " i " + free[1]); // częsty ma wielokrotnie więcej
System.out.println("limit 10: " + limited[0] + " i " + limited[1]); // 10 i 10
// Nikt tu nie głoduje. O równy podział trzeba jednak zadbać osobno, np. limitem na klienta.`) },
    29: { prompt: 'Pokaż, że tryLock() omija kolejkę uczciwej blokady, a tryLock(0, SECONDS) nie. Jeden wątek czeka w kolejce, main oddaje blokadę i od razu próbuje znów. Powtórz 100 razy.', hint: 'Między unlock() a próbą main czekający nie zdąży się obudzić, ale kolejkę widać.', solution: imp(RL, TU, C + 'atomic.AtomicBoolean') + START + `static int jumpedQueue(boolean respectQueue) throws InterruptedException {
    int jumped = 0;
    for (int i = 0; i < 100; i++) {
        ReentrantLock lock = new ReentrantLock(true);
        AtomicBoolean entered = new AtomicBoolean();
        lock.lock();
        Thread waiting = start("czeka", () -> {
            lock.lock();
            entered.set(true);
            lock.unlock();
        });
        while (waiting.getState() != Thread.State.WAITING) Thread.sleep(1);
        lock.unlock();
        boolean mine = respectQueue ? lock.tryLock(0, TimeUnit.SECONDS) : lock.tryLock();
        if (mine) {
            if (!entered.get()) jumped++; // tamten wciąż czekał
            lock.unlock();
        }
        waiting.join();
    }
    return jumped;
}

` + main(`System.out.println("tryLock(): poza kolejką " + jumpedQueue(false) + " na 100"); // zwykle większość
System.out.println("tryLock(0, SECONDS): poza kolejką " + jumpedQueue(true) + " na 100"); // 0`) },
    30: { prompt: 'Zasymuluj serwer robiący jedno zadanie na krok. VIP przychodzi co 2 kroki, zwykłe co 3, a raporty co 4, czyli pracy jest za dużo. Porównaj najdłuższe czekanie: sam priorytet, starzenie, starzenie z limitem kolejki 20.', hint: 'Do najdłuższego czekania dolicz też zadania, które zostały w kolejce na końcu.', solution: imp(PQ, CMP) + `enum Kind {
    VIP(2, 0), ORDINARY(3, 10), REPORT(4, 30);

    final int every, allowance;

    Kind(int every, int allowance) {
        this.every = every;
        this.allowance = allowance;
    }
}

record Job(Kind kind, int arrived) { }

static void simulate(String name, Comparator<Job> order, int maxQueue) {
    PriorityQueue<Job> queue = new PriorityQueue<>(order);
    int[] longest = new int[Kind.values().length];
    int rejected = 0, steps = 1200;
    for (int step = 0; step < steps; step++) {
        for (Kind kind : Kind.values()) {
            if (step % kind.every != 0) continue;
            if (queue.size() < maxQueue) queue.add(new Job(kind, step));
            else rejected++; // „spróbuj później” od razu, a nie po godzinie
        }
        Job job = queue.poll();
        if (job != null) longest[job.kind().ordinal()] = Math.max(longest[job.kind().ordinal()], step - job.arrived());
    }
    for (Job job : queue) longest[job.kind().ordinal()] = Math.max(longest[job.kind().ordinal()], steps - job.arrived());
    System.out.println(name + ": VIP " + longest[0] + ", zwykłe " + longest[1] + ", raporty " + longest[2]
            + ", odmów " + rejected);
}

` + main(`Comparator<Job> strict = Comparator.comparing(Job::kind).thenComparingInt(Job::arrived);
Comparator<Job> aging = Comparator.comparingInt(job -> job.arrived() + job.kind().allowance);
simulate("sam priorytet", strict, Integer.MAX_VALUE);      // raporty czekają setki kroków
simulate("starzenie", aging, Integer.MAX_VALUE);           // czekanie podzielone na wszystkich
simulate("starzenie z limitem 20", aging, 20);             // krótkie czekanie, za to są odmowy
// Kolejność tylko dzieli czekanie. Gdy pracy jest za dużo, trzeba odmawiać albo dodać serwer.`, '') },
  },
  quiz: {
    1: Q('C', 'Czym jest zagłodzenie wątku?', ['Brakiem pamięci dla wątku', 'Dwoma wątkami, które czekają na siebie nawzajem', 'Wątkiem, który ciągle przegrywa z innymi', 'Wątkiem, który zakończył się wyjątkiem'], 'Mógłby ruszyć, ale zasób zawsze dostaje ktoś inny. Reszta programu działa normalnie.'),
    2: Q('C', 'Czym zagłodzenie różni się od zakleszczenia?', ['Zatrzymuje cały program w jednej chwili', 'Dotyczy zawsze dokładnie dwóch wątków', 'Inni w tym czasie kończą pracę', 'Zawsze kończy się wyjątkiem'], 'W zakleszczeniu nie ruszy nikt z koła. Tu zasób krąży, tylko omija pechowca.'),
    3: Q('D', 'Czy synchronized wpuszcza wątki w kolejności przybycia?', ['Tak, zawsze', 'Tak, gdy jest ich mniej niż 10', 'Tak, według priorytetu', 'Nie, niczego nie obiecuje'], 'Często wygrywa ten, kto właśnie oddał blokadę, bo jako jedyny nie śpi.'),
    4: Q('C', 'Jak utworzyć blokadę, która wpuszcza po kolei?', ['new ReentrantLock(1)', 'new FairLock()', 'new ReentrantLock(true)', 'synchronized (true)'], 'Argument włącza tryb uczciwy. Pierwszy wchodzi ten, kto czeka najdłużej.'),
    5: Q('A', 'Jaki tryb ma new ReentrantLock()?', ['Zwykły, bez kolejności', 'Uczciwy', 'Losowy, wybierany przy starcie programu', 'Taki jak ostatnio użyta blokada'], 'Domyślnie liczy się szybkość. O kolejność trzeba poprosić argumentem true.'),
    6: Q('D', 'Co tracisz, włączając tryb uczciwy?', ['Możliwość użycia finally', 'Ponowne wejście tego samego wątku', 'Ochronę danych', 'Szybkość przy dużym tłoku'], 'Prawie każde wejście wymaga obudzenia innego wątku. Przy krótkiej pracy budzenie trwa dłużej niż ona sama.'),
    7: Q('D', 'Jak dostać semafor, który wpuszcza w kolejności?', ['Semafor nie ma takiej możliwości', 'new FairSemaphore(3)', 'semaphore.setFair(true)', 'new Semaphore(3, true)'], 'Drugi argument działa jak w ReentrantLock. Trybu nie da się zmienić po utworzeniu.'),
    8: Q('B', 'Niski priorytet wątku a zagłodzenie: co jest prawdą?', ['Niski priorytet zawsze zatrzymuje wątek', 'Przy zajętych rdzeniach może dostawać mniej czasu', 'Priorytet zmienia kolejność wejść do synchronized', 'Priorytet 1 oznacza najważniejszy wątek'], 'Dzieje się tak np. na Windowsie. Na Linuksie Java domyślnie priorytetów nie przekazuje.'),
    9: Q('D', 'Na czym polega starzenie zadań w kolejce?', ['Stare zadania są usuwane', 'Zadania zmieniają nazwę po godzinie', 'Najstarsze idą zawsze na koniec', 'Im dłużej zadanie czeka, tym jest ważniejsze'], 'W końcu wyprzedzi nawet świeże ważne zadania, więc nie czeka bez końca.'),
    10: Q('A', 'Czy zadanie w Executors.newFixedThreadPool(4) może zostać wyprzedzone przez późniejsze?', ['Nie, kolejka jest zwykła: kto pierwszy, ten lepszy', 'Tak, losowo', 'Tak, krótsze idą pierwsze', 'Tak, przez zadania z main'], 'Może jednak długo czekać, gdy wcześniejsze zadania są powolne.'),
    11: Q('C', 'Która liczba najszybciej pokaże pechowca?', ['Średni czas czekania', 'Liczba wątków', 'Najdłuższe czekanie', 'Suma wszystkich wejść'], 'Średnią zaniżają ci, którzy mają szczęście. Jedno zadanie czekające godzinę w niej zniknie.'),
    12: Q('A', 'Zwykłe zadanie dostaje klucz „przyjście + 10 minut”, a ważne „przyjście”. Kiedy zwykłe wyprzedzi ważne?', ['Gdy ważne przyszło ponad 10 minut po nim', 'Nigdy', 'Zawsze', 'Tylko gdy kolejka jest pełna'], 'Klucz się nie zmienia, więc zwykła PriorityQueue wystarcza i nie trzeba jej przebudowywać.'),
    13: Q('A', 'Co wypisze:', ['true false', 'false false', 'true true', 'false true'], 'Tryb uczciwy trzeba włączyć argumentem. Bez niego blokada jest zwykła.', M('', 'System.out.println(new ReentrantLock(true).isFair() + " " + new ReentrantLock().isFair());')),
    14: Q('B', 'Wątek oddał zwykłą blokadę i od razu prosi o nią znowu. Kto zwykle wygra z wątkiem, który śpi w kolejce?', ['Śpiący, bo czeka dłużej', 'Ten, który właśnie oddał', 'Zawsze ten o wyższym numerze', 'Obaj wejdą naraz'], 'Śpiącego trzeba dopiero obudzić, a to trwa mikrosekundy. Tamten już działa.'),
    15: Q('B', 'Kiedy uczciwa blokada prawie nic nie kosztuje?', ['Gdy walczy o nią 100 wątków', 'Gdy rzadko ktoś na nią czeka', 'Gdy praca pod nią trwa nanosekundy', 'Gdy program działa na jednym rdzeniu'], 'Bez kolejki nie ma kogo budzić. Koszt pojawia się przy tłoku.'),
    16: Q('D', 'Czemu nie sterować ważnością zadań przez Thread.setPriority()?', ['Metoda została usunięta', 'Działa tylko w main', 'Zmienia kolejność w każdej kolejce', 'System może priorytet zignorować'], 'Program działałby inaczej na każdym komputerze. Ważność zapisz w kolejce zadań.'),
    17: Q('C', 'Semaphore(2, true), czekają A, B, C w tej kolejności. Zwolniło się jedno miejsce. Kto wejdzie?', ['Losowy z trójki', 'C, bo przyszedł ostatni', 'A', 'Wszyscy po kolei bez czekania'], 'Tryb uczciwy daje pozwolenie temu, kto pierwszy stanął w kolejce.'),
    18: Q('D', 'Zgłoszenia „niski priorytet” leżą od roku. Która zasada to naprawi?', ['Dodać priorytet „bardzo niski”', 'Obsługiwać najpierw najnowsze', 'Usunąć priorytet „wysoki”', 'Podnosić priorytet co tydzień czekania'], 'Po kilku tygodniach nawet najmniej ważne trafi na początek.'),
    19: Q('B', 'PriorityBlockingQueue: ważne zadania napływają szybciej, niż je obsługujesz. Co ze zwykłymi?', ['Są obsługiwane na zmianę z ważnymi', 'Mogą nie ruszyć nigdy', 'Kolejka je po cichu usuwa', 'Awansują same po minucie'], 'Kolejka nie zna czasu czekania. Starzenie musisz wpisać w porównywanie.'),
    20: Q('C', 'Kasa obsługuje VIP, ale co piąta osoba jest ze zwykłej kolejki. Co to daje zwykłym?', ['Taki sam czas czekania jak VIP', 'Pierwszeństwo przed VIP', 'Pewny, choć mniejszy udział', 'Nic, VIP i tak są pierwsi'], 'Co najmniej 20% obsługi należy do nich, nawet gdy VIP-ów jest bez liku.'),
    21: Q('D', 'Wejścia wątków: 5, 10, 20. Ile wynosi najmniej / najwięcej?', ['0,5', '4', '1', '0,25'], '5 / 20. Jedynka oznacza równy podział, a zero, że ktoś nie wszedł ani razu.'),
    22: Q('C', 'Wątki weszły 1000, 990, 1010 i 0 razy. Co mówi średnia 750?', ['Że podział jest równy', 'Że blokada jest uczciwa', 'Niewiele, bo ukrywa zero', 'Że każdy wszedł 750 razy'], 'Oglądaj wszystkie wartości albo najmniejszą. To zero jest tu najważniejsze.'),
    23: Q('C', 'Zachłanny wątek trzyma blokadę 1 ms i od razu wraca. Najlepsza pierwsza poprawka?', ['Niższy priorytet', 'Większa pamięć programu', 'Liczyć poza blokadą, pod nią tylko zapisać', 'Dodatkowa blokada w środku'], 'Blokada jest wtedy wolna przez prawie cały czas i tryb uczciwy może nie być potrzebny.'),
    24: Q('C', 'Co wypisze:', ['[2, 1, 0]', 'różnie', '[0, 1, 2]', '[]'], 'Wątki stają w kolejce po kolei, a uczciwa blokada tę kolejność zachowuje.', M('', 'ReentrantLock lock = new ReentrantLock(true);\nList<Integer> order = new CopyOnWriteArrayList<>();\nList<Thread> threads = new ArrayList<>();\nlock.lock();\nfor (int i = 0; i < 3; i++) {\n    int me = i;\n    Thread thread = new Thread(() -> {\n        lock.lock();\n        order.add(me);\n        lock.unlock();\n    });\n    thread.start();\n    while (!lock.hasQueuedThread(thread)) Thread.sleep(1);\n    threads.add(thread);\n}\nlock.unlock();\nfor (Thread thread : threads) thread.join();\nSystem.out.println(order);')),
    25: Q('C', 'Blokada jest uczciwa, a wątek w pętli woła tryLock() bez argumentów. Co się dzieje?', ['Staje na końcu kolejki', 'Dostaje wyjątek za brak limitu', 'Może wejść przed czekającymi', 'Czeka najwyżej sekundę'], 'tryLock() bierze blokadę, gdy tylko jest wolna, i nie patrzy na kolejkę.'),
    26: Q('A', 'Jak spróbować bez czekania, ale z szacunkiem dla kolejki uczciwej blokady?', ['tryLock(0, TimeUnit.SECONDS)', 'tryLock()', 'lock()', 'tryLock(true)'], 'Wersja z czasem sprawdza, czy ktoś czeka. Pamiętaj, że może rzucić InterruptedException.'),
    27: Q('C', 'Dwa raporty zajęły obie sztuki w puli, a szybkie prośby stoją. Co zrobić?', ['Podnieść priorytet próśb', 'Usunąć kolejkę', 'Dać raportom osobną, małą pulę', 'Zamienić execute() na submit()'], 'Raporty nie mogą wtedy zająć wszystkich wątków. Pojemność dla próśb jest zagwarantowana.'),
    28: Q('A', 'Klient A wysłał 1000 zadań, a B jedno, zaraz po nim. Jak pomóc B?', ['Brać na zmianę po jednym od każdego klienta', 'Brać zadania od końca', 'Usunąć połowę zadań A', 'Kazać B wysłać zadanie jeszcze raz'], 'B będzie drugi zamiast 1001., a A prawie nie zauważy różnicy.'),
    29: Q('C', 'Czytający wchodzą bez przerwy i zawsze jakiś jest w środku. Kto głoduje?', ['Pierwszy czytający', 'Nikt', 'Piszący, który musi wejść sam', 'Ostatni czytający'], 'Potrzebuje chwili, gdy nie ma nikogo. Pomaga zasada: gdy ktoś chce pisać, nowi czytający czekają.'),
    30: Q('B', 'Czy zwykły ReentrantReadWriteLock całkiem pomija czekającego piszącego?', ['Tak, dopóki ktoś czyta', 'Nie, gdy jest pierwszy w kolejce, nowi czytający zwykle czekają', 'Tak, piszący musi użyć tryLock()', 'Nie, bo piszących wpuszcza razem z czytającymi'], 'To wbudowane zabezpieczenie przed zagłodzeniem. Pełną kolejność daje dopiero tryb uczciwy.'),
    31: Q('D', 'Który objaw pasuje do zagłodzenia?', ['Wszyscy klienci widzą błąd', 'Procesor jest zawsze wolny', 'Program nie startuje', 'Większość dostaje odpowiedź w 50 ms, a ktoś po 20 minutach'], 'Rozrzut jest ogromny, choć średnia wygląda dobrze.'),
    32: Q('B', 'Co wypisze:', ['false', 'true', 'wyjątek', 'nic, utknie'], 'W 1000 krokach zawsze było jakieś ważne zadanie, więc zwykłe zostało w kolejce.', M('', 'PriorityQueue<Integer> queue = new PriorityQueue<>();\nqueue.add(5);\nfor (int step = 0; step < 1000; step++) {\n    queue.add(1);\n    queue.poll();\n}\nSystem.out.println(queue.contains(5));')),
    33: Q('D', 'Pracy przychodzi o 10% więcej, niż serwer zdąży zrobić. Co da uczciwa kolejka?', ['Wszyscy będą obsłużeni od razu', 'Serwer przyspieszy o 10%', 'Zniknie potrzeba limitu', 'Czekanie rozłoży się równo, ale będzie rosło'], 'Kolejność nie tworzy mocy. Trzeba odmawiać części, dodać serwer albo skrócić pracę.'),
    34: Q('B', 'Czemu uczciwa blokada nie daje równej liczby wejść klientom proszącym co 1 ms i co 20 ms?', ['Bo ma błąd w Javie', 'Bo ustawia tylko tych, którzy właśnie czekają', 'Bo działa tylko dla dwóch wątków', 'Bo liczy wejścia od końca'], 'Kto prosi rzadziej, wejdzie rzadziej. Równy podział wymaga limitu na klienta.'),
    35: Q('B', 'Alarm na jaką wartość ostrzeże o zagłodzonych zadaniach w kolejce?', ['Średnią długość nazwy zadania', 'Wiek najstarszego zadania', 'Liczbę zadań zrobionych od startu programu', 'Rozmiar logu'], 'Rośnie bez przerwy, gdy ktoś jest ciągle omijany.'),
    36: Q('B', 'Jak nazwać rozwiązanie „raporty mają swoją pulę, zwykłe prośby swoją”?', ['Zakleszczenie kontrolowane', 'Grodzie (bulkhead)', 'Ponawianie z przerwą', 'Blokada optymistyczna'], 'Jak na statku: zalana jedna część nie topi reszty.'),
    37: Q('A', 'Co wypisze:', ['202', '400', '200', '100'], 'Każda kolejka po równo, a wątek 2 wychodzi po 50 rundach. Reszta zrobi jeszcze ruch 0 i 1, a potem czeka na niego.', M('', 'int[] left = {100, 100, 50, 100};\nint entries = 0, turn = 0;\nwhile (left[turn] > 0) {\n    left[turn]--;\n    entries++;\n    turn = (turn + 1) % 4;\n}\nSystem.out.println(entries);')),
    38: Q('A', 'Sztywne tury „A, B, C, A, B, C”. Jaka jest ich wada?', ['Gdy B nic nie chce, wszyscy na niego czekają', 'A wchodzi częściej niż C', 'Nie da się ich napisać w Javie', 'Wątki wchodzą po dwa'], 'Lepsza jest kolejka czekających: są w niej tylko ci, którzy naprawdę chcą wejść.'),
    39: Q('D', 'Badasz sprawiedliwość blokady. Czemu wszystkie wątki mają ruszyć razem?', ['Bo blokada tego wymaga', 'Żeby zużyć więcej pamięci', 'Żeby wątki miały takie same nazwy', 'Bo pierwszy zdążyłby wejść wiele razy sam'], 'Bez wspólnego startu mierzysz kolejność uruchamiania. Użyj CountDownLatch jako bramy.'),
    40: Q('B', 'Testujesz zwykłą blokadę: „żaden wątek nie wejdzie 2 razy częściej”. Co z tym testem?', ['Zawsze przejdzie', 'Raz przejdzie, raz nie, bo blokada tego nie obiecuje', 'Zawsze się nie uda', 'Nie skompiluje się'], 'Testuj tylko to, co kod gwarantuje. Dla ReentrantLock(true) taki test ma sens.'),
    41: Q('A', 'Zadania mają termin wykonania i bierzesz to z najbliższym. Czemu zwykłe zadanie nie będzie czekać wiecznie?', ['Jego termin w końcu będzie najbliższy', 'Bo terminy są losowe', 'Bo ważne zadania nie mają terminów', 'Bo kolejka usuwa stare terminy'], 'Nowe zadania dostają coraz późniejsze terminy. To starzenie w prostej postaci.'),
    42: Q('C', 'Darmowi użytkownicy czekają za płacącymi. Jak dać firmie zysk i nie zagłodzić nikogo?', ['Obsługiwać wyłącznie płacących', 'Losować jednego dziennie', 'Dać płacącym np. 80% mocy, a darmowym 20%', 'Ukryć czas czekania'], 'Płacący są szybciej, ale każdy ma gwarantowaną część.'),
    43: Q('A', 'Co wypisze:', ['0', '-1', '9', '10'], 'Oba zadania mają klucz 0, a przy remisie komparator stawia false, czyli zwykłe, przed true.', M('record Job(boolean important, int key) { }', 'PriorityQueue<Job> queue = new PriorityQueue<>(\n        Comparator.comparingInt(Job::key).thenComparing(Job::important));\nqueue.add(new Job(false, 0));\nint servedAt = -1;\nfor (int step = 0; step < 10 && servedAt == -1; step++) {\n    queue.add(new Job(true, step));\n    if (!queue.poll().important()) servedAt = step;\n}\nSystem.out.println(servedAt);')),
    44: Q('B', 'Czy zagłodzony wątek zawsze jest w stanie BLOCKED?', ['Tak, z definicji', 'Nie, może też być WAITING albo gotowy, lecz bez procesora', 'Tak, ale tylko przy synchronized', 'Nie, zawsze jest TERMINATED'], 'Zależy, na co czeka. Zadanie w kolejce w ogóle nie ma jeszcze wątku.'),
    45: Q('B', 'Zadanie leży w kolejce i czeka na wolny wątek puli. Czy da się je zobaczyć w jstack?', ['Tak, jako osobny wątek', 'Nie, dopóki nie dostanie wątku', 'Tak, w stanie NEW', 'Nie, jstack pokazuje tylko main'], 'Zrzut pokazuje wątki, a nie zadania. Mierz długość kolejki i wiek najstarszego zadania.'),
    46: Q('B', 'Pętla while (!stop) synchronized (lock) { … } nie robi przerw. Czy sleep(0) po bloku naprawi zagłodzenie?', ['Tak, zawsze', 'Nie daje żadnej gwarancji', 'Tak, bo oddaje blokadę', 'Tak, bo zmienia priorytet'], 'Może trochę pomóc albo nic nie zmienić. Pewność daje dopiero kolejka lub krótsza praca pod blokadą.'),
    47: Q('C', 'Jeden klient API wysyła 10 000 żądań na minutę. Jak ochronić innych?', ['Zwiększyć mu limit', 'Odpowiadać wszystkim wolniej', 'Ustawić limit żądań na klienta', 'Zapisywać jego żądania dwa razy'], 'Nadmiar dostaje odpowiedź 429 i nie zajmuje miejsca spokojnym klientom.'),
    48: Q('D', 'Zadania krótkie idą zawsze przed długimi. Kto może głodować?', ['Najkrótsze zadanie', 'Zadanie zgłoszone jako pierwsze', 'Nikt', 'Długie zadania'], 'Średni czas wychodzi świetny, dopóki nie zapytasz właściciela długiego zadania.'),
    49: Q('D', 'Co wypisze:', ['25', '0', '20', '5'], 'Do zwykłych należy co piąte miejsce, więc 25 / 5. Reszta z dzielenia 4 wskazuje piątą osobę.', M('', 'int ordinary = 0;\nfor (int served = 0; served < 25; served++) {\n    if (served % 5 == 4) ordinary++;\n}\nSystem.out.println(ordinary);')),
    50: Q('C', 'Kasa ma regułę „co piąty zwykły”, ale zwykła kolejka jest pusta. Co powinna zrobić?', ['Poczekać na zwykłego', 'Zakończyć pracę', 'Obsłużyć VIP-a', 'Obsłużyć tę samą osobę jeszcze raz'], 'Gwarancja nie może marnować mocy. Niewykorzystany udział dostają pozostali.'),
    51: Q('C', 'Wirtualne wątki liczą bez przerwy i nie czekają na nic. Co z pozostałymi wirtualnymi?', ['Java przerwie liczące po 1 ms', 'Dostaną własne wątki systemowe', 'Mogą długo czekać na swoją kolej', 'Zakończą się wyjątkiem'], 'Wirtualny wątek oddaje rdzeń dopiero, gdy na coś czeka. Ciężkie liczenie zostaw zwykłej puli.'),
    52: Q('A', 'notify() budzi jeden z wielu czekających wątków. Który?', ['Dowolny, Java nie obiecuje kolejności', 'Zawsze najdłużej czekający', 'Ten o najwyższym priorytecie', 'Ostatnio uruchomiony'], 'Gdy kolejność ma znaczenie, prowadź własną listę czekających albo użyj uczciwej blokady.'),
    53: Q('A', 'Co daje osobny Condition dla każdego czekającego?', ['Budzisz dokładnie tego, czyja jest kolej', 'Nie potrzebujesz blokady', 'Wątki nie muszą czekać', 'Wszyscy budzą się naraz'], 'notifyAll() budzi całą kolejkę, choć wejdzie jeden. Przy 100 czekających to spora różnica.'),
    54: Q('D', 'Wątek z początku Twojej własnej kolejki został przerwany i odszedł. O czym nie wolno zapomnieć?', ['O zmianie jego nazwy', 'O zwiększeniu priorytetu', 'O zapisaniu godziny', 'O usunięciu go z kolejki i obudzeniu następnego'], 'Inaczej wszyscy czekają na kogoś, kogo już nie ma.'),
    55: Q('C', 'W 100 ms zwykła blokada: 5000 wejść, uczciwa: 1200. Co wybierzesz do licznika odwiedzin?', ['Uczciwą, bo jest sprawiedliwa', 'Obie naraz', 'Zwykłą, kolejność nie ma tu znaczenia', 'Żadną, licznik nie potrzebuje ochrony'], 'Nikomu nie szkodzi, że czyjeś +1 weszło chwilę później. Jeszcze lepszy będzie LongAdder.'),
    56: Q('B', 'Kiedy kolejność przybycia jest wymaganiem, a nie ozdobą?', ['Przy liczniku odwiedzin', 'Przy sprzedaży ostatnich biletów czekającym', 'Przy zapisie logu', 'Przy odczycie ustawień'], 'Ludzie widzą, kto był pierwszy. Kolejkę trzymaj w danych, bo blokada nie przetrwa restartu.'),
    57: Q('B', 'Co wypisze:', ['A A A B', 'A B A A', 'B A A A', 'A A B A'], 'Bierzemy po jednym od każdego klienta, aż kolejki się opróżnią.', M('', 'Map<String, Integer> left = new LinkedHashMap<>();\nleft.put("A", 3);\nleft.put("B", 1);\nStringJoiner served = new StringJoiner(" ");\nfor (int round = 0; round < 3; round++) {\n    for (String client : left.keySet()) {\n        if (left.get(client) > 0) {\n            served.add(client);\n            left.merge(client, -1, Integer::sum);\n        }\n    }\n}\nSystem.out.println(served);')),
    58: Q('A', 'Po dodaniu starzenia ważne zadania czekają trochę dłużej. Czy to błąd?', ['Nie, to cena za to, że zwykłe też ruszą', 'Tak, ważne nie mogą czekać nigdy', 'Tak, kolejka jest zepsuta', 'Nie, bo zadania ważne są wtedy usuwane'], 'Wielkością zapasu ustawiasz, jak dużo mogą stracić.'),
    59: Q('A', 'Zapas dla zwykłych zadań ustawiono na 100 lat. Jak zachowa się kolejka?', ['Jak przy samym priorytecie', 'Jak przy zwykłej kolejce', 'Zwykłe będą pierwsze', 'Rzuci wyjątek'], 'Ważne przychodzące przez 100 lat będą pierwsze. Zapas 0 daje z kolei zwykłą kolejkę.'),
    60: Q('B', 'Wątek trzyma jedyne połączenie z bazą i czeka 30 s na użytkownika. Co się dzieje?', ['Baza sama odbierze połączenie natychmiast', 'Pozostali stoją, choć baza się nudzi', 'Inni dostaną kopię połączenia', 'Nic, 30 s to krótko'], 'Bierz rzadki zasób tuż przed użyciem i oddawaj zaraz po nim.'),
    61: Q('C', 'Która zmiana skraca czekanie wszystkim naraz?', ['Tryb uczciwy', 'Dodanie priorytetów', 'Krótsza praca pod blokadą', 'Losowa kolejność'], 'Pozostałe tylko dzielą czekanie inaczej między wątki.'),
    62: Q('D', 'Jak podzielić jedną gorącą blokadę na mapę klientów?', ['Dodać drugą blokadę na tę samą mapę', 'Zamienić ją na volatile', 'Używać jej tylko w main', 'Użyć ConcurrentHashMap albo blokady na klienta'], 'Różni klienci przestają na siebie czekać, więc jest mniej okazji do zagłodzenia.'),
    63: Q('D', 'Serwer ma 3 maszyny, a wszystkie zadania trafiają na pierwszą. Co się dzieje?', ['Zadania same się przeniosą', 'Pozostałe przyspieszą pierwszą', 'Nic złego, jest porządek', 'Pierwsza się dusi, dwie się nudzą'], 'Wybieraj maszynę z najmniejszą liczbą zadań w toku.'),
    64: Q('B', 'Zadania rozdzielasz po kolei na 3 serwery, a co trzecie jest 10 razy dłuższe. Skutek?', ['Równe obciążenie', 'Jeden serwer dostanie wszystkie długie', 'Długie zadania podzielą się na trzy', 'Serwery zamienią się rolami'], 'Równa liczba zadań to nie równa praca. Lepiej wybierać najmniej zajęty serwer.'),
    65: Q('A', 'Co wypisze:', ['[400, 400, 400]', '[1000, 100, 100]', '[1200, 0, 0]', '[300, 300, 300]'], 'Każde zadanie trafia do serwera z najmniejszym obciążeniem, więc długie rozkładają się po równo.', M('', 'int[] load = new int[3];\nfor (int task = 0; task < 300; task++) {\n    int best = 0;\n    for (int i = 1; i < 3; i++) if (load[i] < load[best]) best = i;\n    load[best] += task < 100 ? 10 : 1;\n}\nSystem.out.println(Arrays.toString(load));')),
    66: Q('D', 'Wątek zagłodzony ma ustawiony limit: tryLock(2, SECONDS). Co to zmienia?', ['Wejdzie najpóźniej po 2 s', 'Przeskoczy kolejkę', 'Blokada stanie się uczciwa', 'Zamiast czekać bez końca, dowie się o kłopocie'], 'Limit nie daje mu dostępu, ale można zgłosić błąd i policzyć takie przypadki.'),
    67: Q('D', 'Która para słów opisuje zysk i koszt trybu uczciwego?', ['Zysk: pamięć, koszt: kolejność', 'Zysk: szybkość, koszt: pamięć', 'Zysk: brak zakleszczeń, koszt: czas', 'Zysk: przewidywalne czekanie, koszt: szybkość'], 'Przed zakleszczeniem tryb uczciwy nie chroni.'),
    68: Q('D', 'Czy uczciwa blokada gwarantuje, że wątek wejdzie?', ['Tak, w ciągu sekundy', 'Tak, nawet gdy ktoś jej nie odda', 'Nie, kolejność jest losowa', 'Tylko jeśli każdy przed nim ją odda'], 'Jeden wątek, który zapomni o unlock(), zatrzyma całą kolejkę.'),
    69: Q('C', 'Zadania w puli czekają na wynik innych zadań z tej samej puli, a wolnych wątków brak. Jak to się nazywa?', ['Uczciwa kolejka', 'Starzenie zadań', 'Zakleszczenie przez zagłodzenie puli', 'Livelock dwóch pul'], 'Zadania w kolejce nie dostaną wątku, a wątki czekają na te zadania. Nie czekaj w puli na tę samą pulę.'),
    70: Q('B', 'Zadanie okresowe co minutę zajmuje jedyny wątek harmonogramu na 5 minut. Co z innymi zadaniami?', ['Uruchomią się na main', 'Będą się spóźniać', 'Zostaną skasowane', 'Podzielą się wątkiem w połowie'], 'Długą pracę przekaż do innej puli albo daj harmonogramowi więcej wątków.'),
    71: Q('A', 'Czemu najdłuższe czekanie lepiej podawać jako „99% poniżej 200 ms, maksimum 4 s”?', ['Widać i typowy przypadek, i pechowców', 'Bo średniej nie da się policzyć', 'Bo maksimum jest zawsze małe', 'Bo tak wymaga ReentrantLock'], 'Sama średnia ukrywa ogon, a samo maksimum może być jednym przypadkiem na milion.'),
    72: Q('D', 'Który kod najłatwiej prowadzi do zagłodzenia innych?', ['Krótki blok i dużo pracy poza nim', 'Osobna blokada na klienta', 'Zadania w zwykłej kolejce', 'Pętla, w której prawie wszystko jest pod wspólną blokadą'], 'Między oddaniem a ponownym wzięciem mija ułamek mikrosekundy, więc inni nie mają okna.'),
    73: Q('B', 'Co wypisze:', ['false', 'true', 'wyjątek', 'nic, utknie'], 'Wątek czeka w kolejce uczciwej blokady i nie przeszkadza to main sprawdzić, że ktoś tam stoi.', M('', 'ReentrantLock lock = new ReentrantLock(true);\nlock.lock();\nThread other = new Thread(() -> {\n    lock.lock();\n    lock.unlock();\n});\nother.start();\nThread.sleep(200);\nSystem.out.println(lock.hasQueuedThreads());\nlock.unlock();')),
    74: Q('A', 'Szef mówi: „wszystkie zgłoszenia mają priorytet najwyższy”. Co to daje?', ['To samo co brak priorytetów', 'Wszystkie będą obsłużone szybciej', 'Najnowsze będą pierwsze', 'Kolejka przestanie działać'], 'Priorytet działa tylko wtedy, gdy coś jest mniej ważne.'),
    75: Q('C', 'PriorityQueue: dwa zadania mają ten sam priorytet. Które wyjdzie pierwsze?', ['Zawsze starsze', 'Zawsze nowsze', 'Nie wiadomo, chyba że dodasz numer', 'Oba naraz'], 'Dopisz thenComparing po numerze zgłoszenia. Bez tego jedno z równych może długo zostawać z tyłu.'),
    76: Q('C', 'Ile razy tryb uczciwy naprawi zagłodzenie, gdy zadania czekają w kolejce z priorytetem, a nie na blokadzie?', ['Zawsze', 'Raz na dwa przypadki', 'Ani razu, bo problem jest w kolejce', 'Tylko przy dwóch wątkach'], 'Najpierw znajdź miejsce, w którym ktoś jest omijany. Naprawiaj właśnie je.'),
    77: Q('B', 'Zużycie procesora 100%, cztery wątki liczą, a wątek wysyłający odpowiedzi ledwo działa. Co zrobić?', ['Dodać więcej wątków liczących', 'Zmniejszyć liczbę wątków liczących', 'Usunąć wątek wysyłający', 'Dodać synchronized do liczenia'], 'Zostaw rdzeń na szybką pracę. Więcej liczących wątków jeszcze pogorszy sprawę.'),
    78: Q('C', 'Klient A ma 1000 zadań, B 10. Obsługujesz po jednym na zmianę. Jako które skończy się ostatnie zadanie B?', ['Jako 1010.', 'Jako 10.', 'Jako 20.', 'Jako 500.'], 'Zaczyna A: na parę zadań przypada jedno A i jedno B, więc dziesiąte B jest dwudzieste.'),
    79: Q('A', 'Zadanie wielkie dzielisz na małe kawałki i każdy zgłaszasz osobno. Jaki jest zysk dla innych?', ['Mogą wejść między kawałki', 'Wielkie zadanie znika', 'Kawałki nie zajmują wątku', 'Pula dostaje więcej wątków'], 'Kawałki zgłaszaj po kolei, jeden po drugim. Wszystkie naraz znów zatkałyby kolejkę.'),
    80: Q('C', 'Co wypisze:', ['0.5', '1.0', '0.0', 'NaN'], 'Jeden z wątków nie wszedł ani razu, a 0 / 100.0 to zero.', M('static double fairness(int... entries) {\n    int min = Arrays.stream(entries).min().getAsInt();\n    int max = Arrays.stream(entries).max().getAsInt();\n    return max == 0 ? 1.0 : (double) min / max;\n}', 'System.out.println(fairness(100, 50, 0));')),
    81: Q('B', 'Czemu w metodzie liczącej najmniej / najwięcej sprawdzasz, czy największa liczba to 0?', ['Bo tablica byłaby pusta', 'Bo 0 / 0.0 daje NaN', 'Bo Java nie zna zera', 'Bo najmniejsza byłaby ujemna'], 'Przy dzieleniu int byłby wyjątek, a przy double po cichu wychodzi NaN.'),
    82: Q('B', 'Które rozwiązanie najlepiej pasuje do „każdy klient najwyżej 5 zadań w toku”?', ['Jedna uczciwa blokada', 'Semaphore(5) dla każdego klienta', 'Priorytet 5 dla każdego klienta', 'Pula z 5 wątkami dla wszystkich'], 'Zachłanny klient zatrzyma się na własnym limicie, a nie na cudzej cierpliwości.'),
    83: Q('C', 'Trzy wątki: jeden trzyma blokadę 100 ms, dwa po 1 ms. Tryb uczciwy. Ile najdłużej czeka krótki?', ['1 ms', 'Bez końca', 'Około 101 ms', 'Około 300 ms'], 'Przed nim jest najwyżej jeden długi i jeden krótki. Dalej długo, ale przewidywalnie.'),
    84: Q('A', 'Co wskazuje, że kłopotem jest za mała moc, a nie zła kolejność?', ['Czekanie rośnie u wszystkich', 'Czeka tylko jeden klient', 'Procesor jest wolny', 'Kolejka jest zwykle pusta'], 'Gdy cierpi jeden, popraw kolejność. Gdy wszyscy, dodaj mocy lub ogranicz napływ.'),
    85: Q('B', 'Kolejka jest pełna i serwer od razu odmawia nowym. Czemu to bywa lepsze niż przyjęcie?', ['Odmowa przyspiesza zadania z kolejki', 'Klient od razu wie, na czym stoi', 'Odmówione zadania wykonają się same', 'Serwer zapomni o tym kliencie'], 'Zadanie przyjęte i zrobione po godzinie często już nikomu nie służy.'),
    86: Q('A', 'Dwa wątki mają na zmianę pisać „tik” i „tak”. Czy wystarczy uczciwa blokada?', ['Nie, trzeba sprawdzać, czyja jest kolej', 'Tak, zawsze', 'Tak, jeśli startują razem', 'Nie, bo uczciwa blokada działa od 3 wątków'], 'Drugi wątek może nie zdążyć stanąć w kolejce. Użyj zmiennej z numerem tury.'),
    87: Q('C', 'Co wypisze:', ['1', '3', '2', '0'], 'Najdłuższe czekanie ma zadanie, które przyszło w kroku 1 i zostało obsłużone w kroku 3.', M('', 'int[] arrived = {0, 1, 2}, served = {1, 3, 2};\nint longest = 0;\nfor (int i = 0; i < 3; i++) longest = Math.max(longest, served[i] - arrived[i]);\nSystem.out.println(longest);')),
    88: Q('A', 'Dołożono starzenie, a zadania zwykłe nadal czekają godzinami. Co sprawdzić najpierw?', ['Czy pracy nie jest więcej, niż da się zrobić', 'Czy zadania mają polskie nazwy', 'Czy kolejka jest static', 'Czy main skończył działanie'], 'Porównaj liczbę zadań przychodzących i kończonych na minutę.'),
    89: Q('D', 'Którego wyniku pomiaru spodziewasz się po ReentrantLock(true) i 4 równych wątkach?', ['[9000, 12, 7, 9]', '[0, 0, 0, 4000]', '[5000, 100, 5000, 100]', '[801, 800, 800, 799]'], 'Wchodzą na zmianę, więc liczby różnią się o pojedyncze sztuki.'),
    90: Q('A', 'Wynik zwykłej blokady to [9000, 12, 7, 9]. Czy to błąd Javy?', ['Nie, tryb zwykły na to pozwala', 'Tak, trzeba go zgłosić', 'Tak, blokada nie chroni danych', 'Nie, bo tablica jest za mała'], 'Suma wejść jest wysoka i dane są bezpieczne. Brakuje tylko obietnicy podziału.'),
    91: Q('D', 'Pechowe zadanie ma specjalny znacznik „obsłuż ręcznie”. Czemu to słaba naprawa?', ['Znacznik zajmuje pamięć', 'Nie da się go dodać w Javie', 'Zadanie wykona się dwa razy', 'Jutro pechowcem będzie inne zadanie'], 'Zmień zasadę kolejki, a nie pojedynczy przypadek.'),
    92: Q('A', 'Które pytanie zadasz o każdą kolejkę z priorytetem?', ['Co, jeśli ważne nigdy się nie skończą?', 'Ile liter ma nazwa zadania?', 'Czy priorytet jest typu int?', 'Czy kolejka ma polski opis?'], 'Jeśli odpowiedź brzmi „zwykłe poczekają”, dodaj starzenie lub stały udział.'),
    93: Q('D', 'Zagłodzenie widać dopiero przy dużym ruchu. Jaki test je pokaże?', ['Jedno zadanie i jeden wątek', 'Test z pustą kolejką', 'Test sprawdzający nazwy metod', 'Stały napływ ważnych zadań i jedno zwykłe z limitem czasu'], 'Trzeba utrzymać tłok przez cały test, inaczej zwykłe wejdzie w pierwszej przerwie.'),
    94: Q('A', 'Wątek z uczciwej kolejki ma teraz blokadę i woła lock() drugi raz. Czy staje na końcu?', ['Nie, wchodzi od razu, bo blokada jest jego', 'Tak, kolejka obowiązuje każdego', 'Tak, i zakleszcza się', 'Nie, bo drugi lock() nic nie robi'], 'Licznik wejść rośnie do 2, więc potrzebne będą dwa unlock().'),
    95: Q('D', 'Ktoś proponuje: „dajmy zagłodzonemu wątkowi priorytet 10”. Co odpowiesz?', ['Świetnie, to zawsze działa', 'Trzeba dać 11', 'Trzeba też zmienić jego nazwę', 'To nie zmienia kolejności przy blokadzie'], 'Priorytet dotyczy najwyżej procesora, a wątek czeka na blokadę.'),
    96: Q('D', 'Dostajesz skargę: „moje zamówienie czeka 3 godziny”, a średnia to 2 minuty. Co robisz?', ['Pokazujesz klientowi średnią', 'Zamykasz zgłoszenie jako błąd klienta', 'Restartujesz bazę', 'Szukasz, co stale wyprzedza takie zamówienia'], 'Sprawdź rozkład czekania według rodzaju zamówień. Zwykle cierpi cała grupa.'),
    97: Q('B', 'Zakleszczenie, livelock, zagłodzenie: w którym liczba gotowych zadań na minutę może być wysoka?', ['W zakleszczeniu wszystkich wątków', 'W zagłodzeniu', 'W livelocku', 'W każdym'], 'Dlatego trzeci kłopot najłatwiej przeoczyć: ogólny wykres jest zielony.'),
    98: Q('D', 'Nowy, bardzo szybki klient dopisuje się do uczciwej kolejki. Co zrobi starym klientom?', ['Zawsze będzie przed nimi', 'Zatrzyma ich na stałe', 'Zmieni kolejkę w losową', 'Każdy z nich poczeka najwyżej o jedno jego zadanie dłużej'], 'W kolejce ma naraz tylko jedno miejsce, bo jest jednym wątkiem.'),
    99: Q('A', 'Jaka jest rozsądna kolejność działań przy zagłodzeniu?', ['Zmierz, skróć pracę, dopiero potem zmień kolejność', 'Włącz tryb uczciwy wszędzie, potem zmierz', 'Zwiększ priorytety, potem dodaj wątki', 'Zrestartuj i sprawdź za miesiąc'], 'Pomiar mówi, kto czeka i na co. Bez niego łatwo naprawić nie to miejsce.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Średni czas wystarczy do oceny programu', 'Patrz na najdłuższe czekanie i daj każdemu pewną kolej', 'Priorytety wątków rozwiązują zagłodzenie', 'Tryb uczciwy włączaj zawsze'], 'Pewną kolej daje kolejka, starzenie, stały udział albo osobna pula.'),
  },
  grafiki: [
    { plik: 'q-starzenie', pytania: [9, 12, 58, 59], svg: ['warstwy', { title: 'Zwykłe zadanie z 12:00, zapas 10 minut',
      alt: 'Klucze: ważne 12:05, zwykłe 12:10, ważne 12:12. Zwykłe wyprzedza ważne z 12:12.',
      rows: [{ name: 'ważne z 12:05', desc: 'klucz 12:05', tag: 'pierwsze', tone: 'net' }, { name: 'zwykłe z 12:00', desc: 'klucz 12:00 + 10 min = 12:10', tag: 'drugie', tone: 'ok' }, { name: 'ważne z 12:12', desc: 'klucz 12:12', tag: 'trzecie', tone: 'net' }], note: 'Klucze nowych zadań ciągle rosną, więc 12:10 w końcu będzie najmniejsze.' }] },
    { plik: 'q-klienci', pytania: [28, 78], svg: ['warstwy', { title: 'Klient A: 100 zadań, potem B: 1 zadanie',
      alt: 'Wspólna kolejka: B jest sto pierwszy. Na zmianę: B jest drugi.',
      rows: [{ name: 'wspólna kolejka', desc: 'A, A, A… (100 razy), B', tag: 'B jako 101.', tone: 'no' }, { name: 'na zmianę', desc: 'A, B, A, A, A…', tag: 'B jako 2.', tone: 'ok' }], note: 'Całej pracy jest tyle samo. A kończy tylko o jedno zadanie później.' }] },
    { plik: 'q-pule', pytania: [27, 36], svg: ['warstwy', { title: 'Dwa wątki, dwa długie raporty i szybka prośba',
      alt: 'Wspólna pula: prośba czeka, aż skończy się raport. Osobne: rusza od razu.',
      rows: [{ name: 'wspólna pula: 2', desc: 'raport 1, raport 2, a prośba w kolejce', tag: 'czeka', tone: 'no' }, { name: 'raporty: 1', desc: 'raport 1 działa, raport 2 w kolejce', tag: 'po kolei', tone: 'host' }, { name: 'prośby: 1', desc: 'wątek tylko dla szybkich próśb', tag: 'od razu', tone: 'ok' }], note: 'Raporty nigdy nie zajmą wątku zarezerwowanego dla próśb.' }] },
    { plik: 'q-srednia', pytania: [11, 22, 31, 71], svg: ['warstwy', { title: '999 osób czekało 1 s, jedna 1000 s',
      alt: 'Średnia około 2 s, 99 procent 1 s, najdłużej 1000 s.',
      rows: [{ name: 'średnia', desc: '(999 · 1 + 1000) / 1000', tag: 'około 2 s', tone: 'ok' }, { name: '99% osób', desc: 'typowy przypadek', tag: '1 s', tone: 'ok' }, { name: 'najdłużej', desc: 'pechowiec, którego nie widać wyżej', tag: '1000 s', tone: 'no' }], note: 'Na wykresie potrzebne są co najmniej dwie liczby: typowa i najgorsza.' }] },
    { plik: 'q-trylock', pytania: [25, 26, 3], svg: ['warstwy', { title: 'Uczciwa blokada jest wolna, a w kolejce ktoś stoi',
      alt: 'lock() staje na końcu, tryLock() wchodzi przed kolejką, tryLock(0, SECONDS) rezygnuje.',
      rows: [{ name: 'lock()', desc: 'staje na końcu kolejki i czeka', tag: 'po kolei', tone: 'ok' }, { name: 'tryLock()', desc: 'bierze blokadę przed czekającymi', tag: 'poza kolejką', tone: 'no' }, { name: 'tryLock(0, SECONDS)', desc: 'widzi czekających i zwraca false', tag: 'po kolei', tone: 'net' }], note: 'synchronized i zwykły ReentrantLock żadnej kolejności nie obiecują.' }] },
  ],
};
