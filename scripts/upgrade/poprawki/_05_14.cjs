// 05/14 volatile
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const RUN = `static void runInThreads(int count, Runnable task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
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
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Wiesz już, że bez ochrony zmiana pola może być niewidoczna. Teraz poznasz `volatile` dokładniej: co obiecuje, w jakich wzorcach się sprawdza i kiedy trzeba sięgnąć po coś innego.' },
    { naglowek: 'Czym jest volatile', nowyNaglowek: 'volatile', tekst: 'Pole `volatile` ma dwie obietnice:\n\n- Świeżość: odczyt widzi ostatni zapis tego pola.\n- Kolejność: kto zobaczył ten zapis, widzi też wszystko, co piszący zrobił wcześniej.\n\nTo nie znaczy „omija pamięć podręczną procesora”. Procesory same uzgadniają pamięć. `volatile` zabrania głównie kompilatorowi i procesorowi pomijania i przestawiania takich odczytów i zapisów.' },
    { naglowek: 'volatile jako telefon zamiast karteczki', nowyNaglowek: 'Tablica ogłoszeń', tekst: 'Jedna osoba wiesza kartkę „wyniki gotowe”, a inni ją czytają. Kto widzi kartkę, znajdzie też wyniki, bo położono je wcześniej. Tablica nie pomoże jednak, gdy pięć osób naraz poprawia na niej tę samą liczbę.' },
    { naglowek: 'Tabela porównawcza: volatile vs synchronized', nowyNaglowek: 'volatile, Atomic czy synchronized?', tekst: 'Zapytaj, co robisz z polem:', kod: `Co robisz?                         Czym chronić?
tylko podstawiasz nową wartość     volatile
x++, dodaj, ustaw jeśli            AtomicInteger, AtomicReference
kilka pól ma do siebie pasować     synchronized
podmieniasz cały niezmienny obiekt volatile
czekasz na zdarzenie               CountDownLatch, BlockingQueue`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Co potrafi które narzędzie?',
      alt: 'volatile: świeżość. Atomic: świeżość i zmiana jednej wartości. synchronized: świeżość i wiele kroków, ale z czekaniem.',
      rows: [{ name: 'volatile', desc: 'świeży odczyt, nikt nie czeka', tag: 'sygnał', tone: 'net' }, { name: 'AtomicInteger', desc: 'do tego ++ i „ustaw, jeśli”', tag: 'jedna wartość', tone: 'ok' }, { name: 'synchronized', desc: 'do tego kilka kroków i pól, wątki czekają', tag: 'wiele pól', tone: 'vio' }], note: 'Wybierz najwyższe na liście, które wystarcza.' }] } },
    { naglowek: 'Kiedy volatile wystarcza — proste flagi sterujące', nowyNaglowek: 'Flaga zatrzymania', tekst: 'Jeden wątek ustawia, inny sprawdza. Nikt nie liczy nowej wartości ze starej:', kod: `private volatile boolean running = true;

public void run() {
    while (running) {
        doOneTask();
    }
}

public void stop() {
    running = false;
}` },
    { naglowek: 'Demo: volatile NIE gwarantuje atomowości', nowyNaglowek: 'Praktyka: szybki odczyt, chroniony zapis', tekst: 'Gdy odczytów jest dużo, a zmian mało, zapis chroni `synchronized`, a odczyt obywa się bez czekania:', kod: `private volatile int version;

int version() {
    return version;          // bez blokady, zawsze świeża
}

synchronized void change() { // zapisy nie giną
    version++;
}` },
    { naglowek: 'Jak zdecydować: volatile czy synchronized', nowyNaglowek: 'Jak zdecydować?', tekst: '1. Czy nowa wartość zależy od starej? Jeśli tak i pisze więcej niż jeden wątek, `volatile` nie wystarczy.\n2. Czy kilka pól musi się zgadzać? Zrób z nich jeden niezmienny obiekt albo użyj `synchronized`.\n3. Czy ktoś ma czekać na zmianę? Weź `CountDownLatch` lub `BlockingQueue`.\n4. W pozostałych przypadkach `volatile` jest dobry.', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Przekazanie danych przez jedno pole volatile',
      alt: 'Piszący ustawia zwykłe pola, potem ready. Czytający widzi ready i dopiero wtedy czyta pola.',
      steps: [{ code: 'data = 42', lines: ['zwykłe pole'], tone: 'net' }, { code: 'ready = true', lines: ['volatile,', 'na końcu'], tone: 'vio' }, { code: 'if (ready)', lines: ['volatile,', 'na początku'], tone: 'vio' }, { code: 'data', lines: ['na pewno 42'], tone: 'ok' }],
      note: 'Piszący: flaga na końcu. Czytający: flaga na początku.' }] } },
    { naglowek: 'Dlaczego counter++ na polu volatile wciąż jest race condition', nowyNaglowek: 'Jeden piszący', tekst: '`progress++` na polu `volatile` jest poprawne, jeśli zmienia je tylko jeden wątek. Nikt mu wtedy nie wejdzie między odczyt a zapis. Przy drugim piszącym zmiany zaczną ginąć. Zapisz tę zasadę w komentarzu przy polu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Flaga zatrzymania usługi i anulowania zadania.\n- Ustawienia podmieniane w trakcie pracy.\n- Znak życia wątku i pasek postępu.\n- Leniwe tworzenie obiektu z podwójnym sprawdzeniem.\n- Wnętrze klas z `java.util.concurrent`.' },
    { naglowek: 'Pułapka: mylne przekonanie, że volatile = thread-safe', nowyNaglowek: 'Pułapki', tekst: '- `volatile int[]` dotyczy odnośnika do tablicy, a nie jej elementów. Do elementów służy `AtomicIntegerArray`.\n- Dwa odczyty pola mogą dać dwie różne wartości. Zapamiętaj jedną w zmiennej lokalnej.\n- `if (state == NEW) state = RUNNING` przepuści dwa wątki.\n- Pętla sprawdzająca pole bez przerwy zajmuje cały rdzeń.' },
    { naglowek: 'volatile jako fałszywe zabezpieczenie licznika', nowyNaglowek: 'Źle: zmiana stanu w dwóch krokach', tekst: 'Dwa wątki mogą naraz zobaczyć `NEW` i oba uruchomią usługę:', kod: `private volatile State state = State.NEW;

void start() {
    if (state == State.NEW) {
        state = State.RUNNING;
        openConnections(); // może wykonać się dwa razy
    }
}` },
    { naglowek: 'Naprawa: AtomicInteger zamiast volatile int', nowyNaglowek: 'Dobrze: jeden nierozdzielny krok', tekst: '`AtomicReference` ma tę samą świeżość co `volatile` i do tego „ustaw, jeśli”:', kod: `private final AtomicReference<State> state =
        new AtomicReference<>(State.NEW);

void start() {
    if (state.compareAndSet(State.NEW, State.RUNNING)) {
        openConnections(); // dokładnie raz
    }
}` },
    { naglowek: 'Kiedy używać volatile', tekst: 'Do sygnałów i do podmiany całych, niezmiennych obiektów. Nie do liczników z wielu wątków, nie do sprawdzania i zmiany stanu i nie do długiego czekania. Gdy masz wątpliwości, weź klasę atomową: ma te same obietnice i więcej możliwości.' },
    { naglowek: 'Podsumowanie', tekst: '`volatile` daje świeży odczyt i porządek: widzisz flagę, więc widzisz też wszystko, co zrobiono przed nią. Nie łączy kilku kroków w jeden. Sprawdza się przy fladze, jednym piszącym i podmianie całego obiektu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób pobieranie, które można przerwać: wątek pobiera części co 20 ms, aż skończy 100 części albo ktoś ustawi flagę cancelled. Przerwij po 200 ms i wypisz, ile pobrano.', hint: 'Flagę sprawdzaj w warunku pętli, przed każdą częścią. Liczbę części odczytaj po join().', solution: S + `static class Download implements Runnable {
    private volatile boolean cancelled;
    private int parts; // czytane po join(), więc nie musi być volatile

    void cancel() {
        cancelled = true;
    }

    @Override
    public void run() {
        while (!cancelled && parts < 100) {
            sleep(20); // jedna część
            parts++;
        }
    }
}

` + main(`Download download = new Download();
Thread thread = new Thread(download);
thread.start();
sleep(200);
download.cancel();
thread.join();
System.out.println("pobrano " + download.parts + " ze 100"); // około 10`) },
    2: { prompt: 'Sprawdź zasadę jednego piszącego: volatile int zwiększa najpierw 1 wątek 1 000 000 razy, a potem 2 wątki po 500 000. Porównaj wyniki.', hint: 'Przy jednym piszącym ++ jest poprawne, bo nikt nie wejdzie w środek.', solution: RUN + REP + `static volatile int counter;

` + main(`runInThreads(1, () -> repeat(1_000_000, () -> counter++));
System.out.println("jeden piszący: " + counter); // 1000000
counter = 0;
runInThreads(2, () -> repeat(500_000, () -> counter++));
System.out.println("dwóch:         " + counter); // zwykle mniej`) },
    3: { prompt: 'Wątek 20 razy zmienia światło na zielone lub czerwone: 10 razy co 1 ms i 10 razy co 20 ms. Main sprawdza je co 5 ms i liczy zauważone zmiany. Czemu nie widzi wszystkich?', hint: 'Pole volatile pokazuje tylko ostatnią wartość, a nie historię.', solution: S + `static volatile boolean green;

` + main(`Thread lights = new Thread(() -> {
    for (int i = 0; i < 20; i++) {
        green = !green; // jeden piszący
        sleep(i < 10 ? 1 : 20);
    }
});
lights.start();
int seen = 0;
boolean last = false;
while (lights.isAlive()) {
    boolean now = green;
    if (now != last) {
        seen++;
        last = now;
    }
    sleep(5);
}
lights.join();
System.out.println("zmian 20, zauważonych " + seen); // zwykle mniej niż 20
// Gdy każda zmiana jest ważna, użyj BlockingQueue.`) },
    4: { prompt: 'Zrób klasę Session z polem volatile long lastUsed. touch() zapisuje czas, a isExpired(limit) mówi, czy minął. Jeden wątek używa sesji przez 100 ms, main sprawdza ją w trakcie i po czasie.', hint: 'System.nanoTime() dobrze mierzy odstępy. Porównuj różnicę, nie same wartości.', solution: S + `static class Session {
    private volatile long lastUsed = System.nanoTime(); // long w całości i świeży

    void touch() {
        lastUsed = System.nanoTime();
    }

    boolean isExpired(long limitMillis) {
        return System.nanoTime() - lastUsed > limitMillis * 1_000_000;
    }
}

` + main(`Session session = new Session();
Thread user = new Thread(() -> {
    for (int i = 0; i < 10; i++) {
        session.touch();
        sleep(10);
    }
});
user.start();
sleep(60);
System.out.println("w trakcie: " + session.isExpired(80)); // false
user.join();
sleep(120);
System.out.println("później:   " + session.isExpired(80)); // true`) },
    5: { prompt: 'Main czeka na status „gotowe” ustawiany przez wątek po 50 ms. Porównaj dwa sposoby: pętla z Thread.onSpinWait() i CountDownLatch. Policz obroty pętli.', hint: 'Pętla zużywa procesor przez cały czas. Latch usypia wątek do sygnału.', solution: imp('util.concurrent.CountDownLatch') + S + `static volatile String status = "start";

` + main(`new Thread(() -> {
    sleep(50);
    status = "gotowe";
}).start();
long turns = 0;
while (!status.equals("gotowe")) {
    turns++;
    Thread.onSpinWait();
}
System.out.println("pętla: tysiące obrotów na próżno: " + (turns > 1000)); // true

CountDownLatch ready = new CountDownLatch(1);
new Thread(() -> {
    sleep(50);
    ready.countDown();
}).start();
ready.await(); // śpi, nie zajmuje rdzenia
System.out.println("latch: " + ready.getCount()); // 0`) },
    6: { prompt: 'Dwa wątki zwiększają po 500 000 razy ten sam element tablicy: w volatile int[] i w AtomicIntegerArray. Porównaj wyniki.', hint: 'incrementAndGet(indeks). volatile przy tablicy pilnuje tylko odnośnika.', solution: imp('util.concurrent.atomic.AtomicIntegerArray') + RUN + REP + `static volatile int[] plain = new int[3];

` + main(`AtomicIntegerArray atomic = new AtomicIntegerArray(3);
runInThreads(2, () -> repeat(500_000, () -> {
    plain[1]++;
    atomic.incrementAndGet(1);
}));
System.out.println("volatile int[]:     " + plain[1]);      // zwykle mniej
System.out.println("AtomicIntegerArray: " + atomic.get(1)); // 1000000`) },
    7: { prompt: 'Napisz Worker implements AutoCloseable: konstruktor przyjmuje zadanie, start() uruchamia pętlę z przerwą 10 ms, a close() ustawia flagę i czeka na koniec. Użyj go w try-with-resources.', hint: 'close() nie musi rzucać wyjątku: po przerwaniu ustaw flagę przerwania od nowa.', solution: S + `static class Worker implements AutoCloseable {
    private volatile boolean running = true;
    private final Thread thread;

    Worker(Runnable task) {
        thread = new Thread(() -> {
            while (running) {
                task.run();
                sleep(10);
            }
        }, "worker");
    }

    Worker start() { // osobno, żeby nie oddać this z konstruktora
        thread.start();
        return this;
    }

    @Override
    public void close() {
        running = false;
        try {
            thread.join();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`int[] rounds = new int[1];
try (Worker worker = new Worker(() -> rounds[0]++).start()) {
    sleep(100);
}
System.out.println("rund więcej niż 3: " + (rounds[0] > 3)); // true
int after = rounds[0];
sleep(50);
System.out.println("po close() stoi: " + (rounds[0] == after)); // true`) },
    8: { prompt: 'Trzy wątki czekają na jeden sygnał startu w polu volatile. Zmierz, w jakim odstępie ruszyły pierwszy i ostatni. Przy czekaniu użyj limitu 2 s, żeby nic nie zawisło.', hint: 'W pętli sprawdzaj flagę i czas. Każdy wątek zapisuje swój nanoTime() do tablicy.', solution: imp('util.Arrays') + S + `static volatile boolean go;

static boolean awaitGo(long limitMillis) {
    long start = System.nanoTime();
    while (!go) {
        if (System.nanoTime() - start > limitMillis * 1_000_000) return false;
        Thread.onSpinWait();
    }
    return true;
}

` + main(`long[] started = new long[3];
boolean[] seen = new boolean[3];
Thread[] threads = new Thread[3];
for (int i = 0; i < threads.length; i++) {
    int number = i;
    threads[i] = new Thread(() -> {
        seen[number] = awaitGo(2000);
        started[number] = System.nanoTime();
    });
    threads[i].start();
}
sleep(50);
go = true; // jeden zapis widzą wszyscy
for (Thread thread : threads) thread.join();
System.out.println("sygnał dostali: " + Arrays.toString(seen)); // [true, true, true]
Arrays.sort(started);
System.out.println("odstęp µs: " + (started[2] - started[0]) / 1000); // zwykle bardzo mały`) },
    9: { prompt: 'Zrób pasek postępu dla dwóch wątków, z których każdy obrabia 50 plików. Nie używaj jednego wspólnego progress++. Każdy wątek ma własny licznik, a main je sumuje.', hint: 'Klasa Progress z polem volatile int done i jednym piszącym. Suma to dwa odczyty.', solution: S + `static class Progress {
    private volatile int done; // zmienia tylko jeden wątek

    void step() {
        done++;
    }

    int done() {
        return done;
    }
}

` + main(`Progress[] parts = {new Progress(), new Progress()};
Thread[] threads = new Thread[2];
for (int i = 0; i < 2; i++) {
    Progress own = parts[i];
    threads[i] = new Thread(() -> {
        for (int file = 0; file < 50; file++) {
            sleep(2);
            own.step();
        }
    });
    threads[i].start();
}
while (threads[0].isAlive() || threads[1].isAlive()) {
    System.out.println((parts[0].done() + parts[1].done()) + "%");
    sleep(50);
}
for (Thread thread : threads) thread.join();
System.out.println((parts[0].done() + parts[1].done()) + "%"); // 100%`) },
    10: { prompt: 'Pokaż, że po join() zwykłe pole wystarcza, a dopóki wątek działa, potrzebny jest volatile. Policz sumę w wątku do zwykłego pola i pokazuj postęp przez pole volatile.', hint: 'Wynik czytaj dopiero po join(). Postęp zapisuj co 10 milionów obrotów.', solution: `static long result;            // czytany tylko po join()
static volatile int progress; // czytany w trakcie

` + main(`Thread thread = new Thread(() -> {
    long sum = 0;
    for (int i = 1; i <= 100_000_000; i++) {
        sum += i;
        if (i % 10_000_000 == 0) progress = i / 1_000_000;
    }
    result = sum;
});
thread.start();
int last = -1;
while (thread.isAlive()) {
    int now = progress;
    if (now != last) System.out.println("postęp " + now + "%");
    last = now;
    Thread.sleep(5);
}
thread.join();
System.out.println("wynik " + result); // 5000000050000000`) },
    11: { prompt: 'Połącz dwa narzędzia: flaga volatile kończy pracę 4 wątków, a synchronized chroni wspólne count i sum. Po zatrzymaniu sum ma się równać count · 3.', hint: 'Oba pola zmieniaj w jednej metodzie add().', solution: S + `static class Stats {
    private long count, sum;

    synchronized void add(int value) {
        count++;
        sum += value;
    }

    synchronized boolean isConsistent() {
        return sum == count * 3;
    }

    synchronized long count() {
        return count;
    }
}

static volatile boolean stopped;

` + main(`Stats stats = new Stats();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> {
        while (!stopped) stats.add(3);
    });
    threads[i].start();
}
sleep(100);
stopped = true;
for (Thread thread : threads) thread.join();
System.out.println("policzono coś: " + (stats.count() > 0) + ", zgodne: " + stats.isConsistent()); // true, true`) },
    12: { prompt: 'Dwa wątki mają wspólną flagę stopAll i każdy własną stop. Zatrzymaj najpierw jeden, a po 50 ms wszystkie. Pokaż przez isAlive(), kto działa.', hint: 'Warunek pętli: !stopAll && !stop.', solution: S + `static volatile boolean stopAll;

static class Task implements Runnable {
    volatile boolean stop;

    @Override
    public void run() {
        while (!stopAll && !stop) sleep(5);
    }
}

` + main(`Task first = new Task(), second = new Task();
Thread a = new Thread(first), b = new Thread(second);
a.start();
b.start();
first.stop = true;
a.join();
System.out.println(a.isAlive() + " " + b.isAlive()); // false true
sleep(50);
stopAll = true;
b.join();
System.out.println(a.isAlive() + " " + b.isAlive()); // false false`) },
    13: { prompt: 'Usługa ma stany NEW, RUNNING, STOPPED. Dziesięć wątków naraz woła start(). Pokaż, że przy volatile może uruchomić się kilka razy, a przy AtomicReference tylko raz.', hint: 'Między sprawdzeniem a zapisem wstaw sleep(1), żeby błąd było widać.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.concurrent.atomic.AtomicReference') + S + RUN + `enum State { NEW, RUNNING, STOPPED }

static volatile State plain = State.NEW;
static final AtomicReference<State> SAFE = new AtomicReference<>(State.NEW);
static final AtomicInteger BROKEN_STARTS = new AtomicInteger(), STARTS = new AtomicInteger();

static void startBroken() {
    if (plain == State.NEW) {
        sleep(1); // dowolny kod między sprawdzeniem a zapisem
        plain = State.RUNNING;
        BROKEN_STARTS.incrementAndGet();
    }
}

static void start() {
    if (SAFE.compareAndSet(State.NEW, State.RUNNING)) STARTS.incrementAndGet();
}

` + main(`runInThreads(10, () -> startBroken());
runInThreads(10, () -> start());
System.out.println("volatile, startów:        " + BROKEN_STARTS.get()); // zwykle kilka
System.out.println("AtomicReference, startów: " + STARTS.get());        // 1
System.out.println(SAFE.compareAndSet(State.NEW, State.STOPPED)); // false, stan to RUNNING`) },
    14: { prompt: 'Napisz lost(wątki, powtórzenia), które zwraca liczbę zgubionych zmian przy volatile int ++. Uruchom 5 razy z 4 wątkami i podaj najmniejszą i największą liczbę.', hint: 'Zeruj pole na początku. Wyniki będą różne, bo zależą od przeplotu.', solution: RUN + REP + `static volatile int counter;

static int lost(int threads, int times) throws InterruptedException {
    counter = 0;
    runInThreads(threads, () -> repeat(times, () -> counter++));
    return threads * times - counter;
}

` + main(`int min = Integer.MAX_VALUE, max = 0;
for (int i = 1; i <= 5; i++) {
    int lost = lost(4, 200_000);
    System.out.println("próba " + i + ": zginęło " + lost);
    min = Math.min(min, lost);
    max = Math.max(max, lost);
}
System.out.println("od " + min + " do " + max);`) },
    15: { prompt: 'Pętla może skończyć się przez flagę, limit obrotów lub limit czasu. Zwróć powód jako enum i sprawdź wszystkie trzy przypadki.', hint: 'Sprawdzaj warunki w stałej kolejności. Flagę ustaw przed startem lub z drugiego wątku.', solution: S + `enum Reason { FLAG, ROUNDS, TIME }

static volatile boolean stop;

static Reason work(int maxRounds, long maxMillis, long pause) {
    long start = System.nanoTime();
    int rounds = 0;
    while (true) {
        if (stop) return Reason.FLAG;
        if (rounds >= maxRounds) return Reason.ROUNDS;
        if (System.nanoTime() - start > maxMillis * 1_000_000) return Reason.TIME;
        rounds++;
        sleep(pause);
    }
}

` + main(`System.out.println(work(3, 5000, 1));      // ROUNDS
System.out.println(work(1_000_000, 50, 1)); // TIME
new Thread(() -> {
    sleep(50);
    stop = true;
}).start();
System.out.println(work(1_000_000, 5000, 1)); // FLAG`) },
    16: { prompt: 'Zrób pauzę bez kręcenia się w pętli: pause(), resume() i stop() na ReentrantLock z Condition albo synchronized z wait(). Wątek w pauzie ma stan WAITING i reaguje na stop().', hint: 'Metoda awaitIfPaused() czeka w pętli while (paused && !stopped). Zmiany stanu wołają notifyAll().', solution: S + `static class PausableWorker implements Runnable {
    private boolean paused, stopped; // chronione przez this
    private volatile int rounds;     // jeden piszący, czyta main

    synchronized void pause() {
        paused = true;
    }

    synchronized void resume() {
        paused = false;
        notifyAll();
    }

    synchronized void stop() {
        stopped = true;
        notifyAll();
    }

    private synchronized boolean canWork() throws InterruptedException {
        while (paused && !stopped) wait(); // śpi, oddaje blokadę
        return !stopped;
    }

    @Override
    public void run() {
        try {
            while (canWork()) {
                rounds++;
                Thread.sleep(5);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

` + main(`PausableWorker worker = new PausableWorker();
Thread thread = new Thread(worker);
thread.start();
sleep(50);
worker.pause();
sleep(50);
int before = worker.rounds;
sleep(50);
System.out.println(thread.getState() + ", stoi: " + (worker.rounds == before)); // WAITING, stoi: true
worker.resume();
sleep(50);
System.out.println("ruszył: " + (worker.rounds > before)); // true
worker.pause();
worker.stop(); // działa także w pauzie
thread.join();
System.out.println("koniec");`) },
    17: { prompt: 'Zwiększaj w 4 wątkach po 500 000 razy trzy liczniki: volatile int, int z synchronized i AtomicInteger. Wypisz wynik i czas każdego.', hint: 'Napisz metodę measure(nazwa, zadanie, odczyt) z IntSupplier.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.function.IntSupplier') + RUN + REP + `static volatile int plain;
static int guarded;

static synchronized void addGuarded() {
    guarded++;
}

static synchronized int guarded() {
    return guarded;
}

static void measure(String name, Runnable task, IntSupplier result) throws InterruptedException {
    long start = System.nanoTime();
    runInThreads(4, () -> repeat(500_000, task));
    System.out.printf("%-14s %7d %4d ms%n", name, result.getAsInt(), (System.nanoTime() - start) / 1_000_000);
}

` + main(`AtomicInteger atomic = new AtomicInteger();
measure("volatile ++", () -> plain++, () -> plain); // zwykle zły wynik
measure("synchronized", () -> addGuarded(), () -> guarded()); // 2000000
measure("AtomicInteger", () -> atomic.incrementAndGet(), () -> atomic.get()); // 2000000`) },
    18: { prompt: 'Dwa wątki piszą na zmianę „ping” i „pong”, po 3 razy, przez pole volatile int turn. Potem wyłącz wypisywanie i zmierz średni czas jednej wymiany dla 100 000 rund.', hint: 'Wątek czeka, aż turn ma jego numer, a potem ustawia numer drugiego.', solution: `static volatile int turn;

static void play(int me, int rounds, String text) {
    for (int i = 0; i < rounds; i++) {
        while (turn != me) Thread.onSpinWait();
        if (text != null) System.out.println(text);
        turn = 1 - me; // na końcu: oddaję kolej
    }
}

static long run(int rounds, boolean print) throws InterruptedException {
    turn = 0;
    long start = System.nanoTime();
    Thread ping = new Thread(() -> play(0, rounds, print ? "ping" : null));
    Thread pong = new Thread(() -> play(1, rounds, print ? "pong" : null));
    ping.start();
    pong.start();
    ping.join();
    pong.join();
    return System.nanoTime() - start;
}

` + main(`run(3, true); // ping pong ping pong ping pong
System.out.println("jedna wymiana ns: " + run(100_000, false) / 100_000);`) },
    19: { prompt: 'Zrób licznik z szybkim odczytem: volatile int, zapis przez synchronized, odczyt bez blokady. Dwa wątki zapisują po 100 000 razy, dwa czytają i sprawdzają, że wartość nie maleje.', hint: 'Czytający pamięta poprzednią wartość w zmiennej lokalnej.', solution: imp('util.concurrent.atomic.AtomicInteger') + `static class FastReadCounter {
    private volatile int value;

    int value() {
        return value; // bez czekania
    }

    synchronized void increment() { // tylko zapisy czekają na siebie
        value++;
    }
}

` + main(`FastReadCounter counter = new FastReadCounter();
AtomicInteger bad = new AtomicInteger();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    boolean writer = i < 2;
    threads[i] = new Thread(() -> {
        int previous = 0;
        for (int j = 0; j < 100_000; j++) {
            if (writer) {
                counter.increment();
            } else {
                int now = counter.value();
                if (now < previous) bad.incrementAndGet();
                previous = now;
            }
        }
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
System.out.println(counter.value() + ", cofnięć " + bad.get()); // 200000, 0`) },
    20: { prompt: 'Zmierz 20 000 000 odczytów z 4 wątków: volatile, AtomicInteger i synchronized. Wypisz czasy. Czemu różnica przy synchronized jest tak duża?', hint: 'Sumuj odczyty do zmiennej lokalnej i użyj wyniku. Zrób najpierw próbę na rozgrzewkę.', solution: imp('util.concurrent.atomic.AtomicInteger', 'util.concurrent.atomic.LongAdder', 'util.function.IntSupplier') + RUN + `static volatile int fast = 1;
static int guarded = 1;
static final LongAdder SINK = new LongAdder();

static synchronized int guarded() {
    return guarded;
}

static long time(IntSupplier read, int times) throws InterruptedException {
    long start = System.nanoTime();
    runInThreads(4, () -> {
        long sum = 0;
        for (int i = 0; i < times; i++) sum += read.getAsInt();
        SINK.add(sum);
    });
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`AtomicInteger atomic = new AtomicInteger(1);
for (int times : new int[]{100_000, 5_000_000}) { // pierwsza próba to rozgrzewka
    System.out.println("volatile " + time(() -> fast, times) + " ms, Atomic " + time(() -> atomic.get(), times)
            + " ms, synchronized " + time(() -> guarded(), times) + " ms");
}
System.out.println(SINK.sum()); // 61200000
// synchronized wpuszcza jeden wątek naraz, więc czytający czekają na siebie.`) },
    21: { prompt: 'Pięć wątków pracuje do wspólnej flagi, każdy liczy własne rundy w zmiennej lokalnej i oddaje wynik przez Future. Zsumuj je w main.', hint: 'Zadanie to Callable<Integer>. future.get() zapewnia widoczność wyniku.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future') + `static volatile boolean shutdown;

` + main(`int total = 0, workers = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    List<Future<Integer>> results = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
        results.add(pool.submit(() -> {
            int rounds = 0;
            while (!shutdown) {
                Thread.sleep(5);
                rounds++;
            }
            return rounds;
        }));
    }
    Thread.sleep(100);
    shutdown = true;
    for (Future<Integer> result : results) {
        if (result.get() > 0) workers++;
        total += result.get();
    }
}
System.out.println("pracowało " + workers + ", rund więcej niż 25: " + (total > 25)); // 5, true`, 'Exception') },
    22: { prompt: 'Trzy wątki kończą sprzątanie w różnym czasie: 30, 60 i 90 ms po sygnale stop. Zmierz czas zamykania każdego i wypisz, który przekroczył limit 70 ms.', hint: 'Wątek zapisuje swój czas końca do tablicy. main czyta po join().', solution: S + `static volatile boolean stop;

` + main(`long[] finished = new long[3];
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int number = i;
    threads[i] = new Thread(() -> {
        while (!stop) sleep(1);
        sleep(30L * (number + 1)); // sprzątanie
        finished[number] = System.nanoTime();
    });
    threads[i].start();
}
sleep(30);
long start = System.nanoTime();
stop = true;
for (int i = 0; i < 3; i++) {
    threads[i].join();
    long millis = (finished[i] - start) / 1_000_000;
    System.out.println("wątek " + i + ": " + millis + " ms" + (millis > 70 ? ", za wolno" : "")); // ostatni za wolno
}`) },
    23: { prompt: 'Zrób skrzynkę na jedną wiadomość dla jednego nadawcy i jednego odbiorcy: zwykłe pole message i volatile boolean full. Przekaż 100 000 liczb i sprawdź kolejność.', hint: 'Nadawca: wiadomość, potem full = true. Odbiorca: odczyt, potem full = false.', solution: `static class Slot {
    private int message;           // zwykłe pole, chroni je kolejność
    private volatile boolean full;

    void put(int value) {
        while (full) Thread.onSpinWait();
        message = value;
        full = true; // na końcu
    }

    int take() {
        while (!full) Thread.onSpinWait();
        int value = message;
        full = false; // na końcu
        return value;
    }
}

` + main(`Slot slot = new Slot();
Thread sender = new Thread(() -> {
    for (int i = 1; i <= 100_000; i++) slot.put(i);
});
sender.start();
int bad = 0;
for (int i = 1; i <= 100_000; i++) if (slot.take() != i) bad++;
sender.join();
System.out.println("błędów " + bad); // 0
// Przy dwóch nadawcach to przestaje działać. Wtedy użyj ArrayBlockingQueue.`) },
    24: { prompt: 'Trzy etapy w trzech wątkach: pobierz, policz, zapisz. Każdy czeka na flagę poprzedniego. Wynik przekazuj zwykłym polem. Uruchom je w odwrotnej kolejności i pokaż, że wynik jest dobry.', hint: 'Każdy etap najpierw zapisuje dane, a potem ustawia swoją flagę volatile.', solution: S + `static int downloaded, computed;
static String saved;
static volatile boolean downloadDone, computeDone;

` + main(`Thread save = new Thread(() -> {
    while (!computeDone) sleep(1);
    saved = "wynik " + computed;
});
Thread compute = new Thread(() -> {
    while (!downloadDone) sleep(1);
    computed = downloaded * 2;
    computeDone = true;
});
Thread download = new Thread(() -> {
    sleep(30);
    downloaded = 21;
    downloadDone = true;
});
save.start();
compute.start();
download.start();
save.join();
System.out.println(saved); // wynik 42
// W pracy prościej: CompletableFuture.supplyAsync(...).thenApply(...).thenAccept(...)`) },
    25: { prompt: 'Zrób zadanie do anulowania, które szuka liczb pierwszych. cancel() zatrzymuje je, a count() i last() pokazują postęp w trakcie. Obie wartości mają do siebie pasować.', hint: 'Podmieniaj niezmienny rekord Found(count, last) w polu volatile.', solution: S + `record Found(int count, int last) { }

static class PrimeSearch implements Runnable {
    private volatile boolean cancelled;
    private volatile Found found = new Found(0, 0);

    void cancel() {
        cancelled = true;
    }

    Found found() {
        return found;
    }

    @Override
    public void run() {
        for (int n = 2; !cancelled && n < Integer.MAX_VALUE; n++) {
            if (isPrime(n)) found = new Found(found.count() + 1, n); // jeden piszący
        }
    }

    static boolean isPrime(int n) {
        for (int i = 2; (long) i * i <= n; i++) if (n % i == 0) return false;
        return n >= 2;
    }
}

` + main(`PrimeSearch search = new PrimeSearch();
Thread thread = new Thread(search);
thread.start();
sleep(50);
System.out.println("w trakcie: " + search.found());
sleep(50);
search.cancel();
thread.join();
Found end = search.found();
int check = 0;
for (int n = 2; n <= end.last(); n++) if (PrimeSearch.isPrime(n)) check++;
System.out.println("na końcu:  " + end + ", zgodne " + (check == end.count())); // true`) },
    26: { prompt: 'Wątek co 10 ms zapisuje znak życia, a po 5 razach „zawisa” na 150 ms. Strażnik co 20 ms sprawdza, czy znak jest młodszy niż 60 ms. Wypisz tylko zmiany stanu.', hint: 'Zapamiętaj poprzedni stan i wypisuj, gdy się różni.', solution: S + `static volatile long lastBeat;

` + main(`lastBeat = System.nanoTime();
Thread worker = new Thread(() -> {
    for (int i = 0; i < 5; i++) {
        lastBeat = System.nanoTime();
        sleep(10);
    }
    sleep(150); // np. czeka na serwer
    for (int i = 0; i < 5; i++) {
        lastBeat = System.nanoTime();
        sleep(10);
    }
});
worker.start();
String last = "";
while (worker.isAlive()) {
    String now = System.nanoTime() - lastBeat < 60_000_000 ? "żyje" : "brak znaku";
    if (!now.equals(last)) System.out.println(now); // żyje, brak znaku, żyje
    last = now;
    sleep(20);
}`) },
    27: { prompt: 'Napisz klasę Lazy<T>: wartość tworzy przekazany Supplier przy pierwszym get(), dokładnie raz, także dla 8 wątków. Późniejsze odczyty mają nie czekać na blokadę.', hint: 'Podwójne sprawdzenie: pole volatile, zmienna lokalna, blok synchronized. Null jako wartość odrzuć.', solution: imp('util.Objects', 'util.concurrent.atomic.AtomicInteger', 'util.function.Supplier') + S + RUN + `static class Lazy<T> {
    private final Supplier<T> supplier;
    private volatile T value;

    Lazy(Supplier<T> supplier) {
        this.supplier = supplier;
    }

    T get() {
        T current = value; // jeden odczyt pola
        if (current != null) return current;
        synchronized (this) {
            if (value == null) value = Objects.requireNonNull(supplier.get());
            return value;
        }
    }
}

` + main(`AtomicInteger created = new AtomicInteger();
Lazy<String> config = new Lazy<>(() -> {
    created.incrementAndGet();
    sleep(20);
    return "ustawienia";
});
System.out.println("przed użyciem: " + created.get()); // 0
runInThreads(8, () -> config.get());
System.out.println(config.get() + ", utworzono " + created.get()); // ustawienia, utworzono 1`) },
    28: { prompt: 'Sprawdź, jaki procent zmian ginie przy volatile int ++ dla 1, 2, 4 i 8 wątków po 200 000 zwiększeń. Czy 0% oznacza, że kod jest poprawny?', hint: '100.0 · zgubione / wszystkie. Dla jednego wątku zawsze 0.', solution: 'import java.util.Locale;\n\n' + RUN + REP + `static volatile int counter;

` + main(`System.out.println("wątki  zgubione");
for (int threads : new int[]{1, 2, 4, 8}) {
    counter = 0;
    runInThreads(threads, () -> repeat(200_000, () -> counter++));
    int all = threads * 200_000;
    System.out.printf(Locale.US, "%5d %8.1f%%%n", threads, 100.0 * (all - counter) / all);
}
// Nie. 0% przy wielu wątkach to szczęście, a poprawny jest dopiero AtomicInteger.`) },
    29: { prompt: 'Zrób prostą barierę: 4 wątki kończą fazę 1 w różnym czasie i żaden nie zaczyna fazy 2 przed innymi. Najpierw AtomicInteger i czekanie w pętli, potem CyclicBarrier. Sprawdź warunek.', hint: 'Przy wejściu do fazy 2 policz, ile wątków skończyło fazę 1. Ma być 4.', solution: imp('util.concurrent.BrokenBarrierException', 'util.concurrent.CyclicBarrier', 'util.concurrent.atomic.AtomicInteger') + S + `static int early(boolean ready) throws InterruptedException {
    AtomicInteger arrived = new AtomicInteger(), finished = new AtomicInteger(), early = new AtomicInteger();
    CyclicBarrier barrier = new CyclicBarrier(4);
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        int millis = 10 * i;
        threads[i] = new Thread(() -> {
            sleep(millis); // faza 1
            finished.incrementAndGet();
            if (ready) {
                try {
                    barrier.await(); // usypia, aż przyjdą wszyscy
                } catch (InterruptedException | BrokenBarrierException e) {
                    return;
                }
            } else {
                arrived.incrementAndGet();
                while (arrived.get() < 4) Thread.onSpinWait(); // zajmuje procesor
            }
            if (finished.get() < 4) early.incrementAndGet(); // faza 2 za wcześnie?
        });
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    return early.get();
}

` + main(`System.out.println("własna bariera, za wcześnie: " + early(false)); // 0
System.out.println("CyclicBarrier, za wcześnie:  " + early(true));  // 0`) },
    30: { prompt: 'Zrób usługę ustawień: current() bez czekania, update(zmiana) bezpieczny dla wielu piszących, numer wersji i cofnięcie do poprzedniej wersji. Sprawdź 4 piszących po 1000 zmian i czytającego.', hint: 'Niezmienny rekord z odnośnikiem do poprzedniej wersji w AtomicReference i updateAndGet().', solution: imp('util.concurrent.atomic.AtomicReference', 'util.function.IntUnaryOperator') + RUN + REP + `record Settings(int version, int limit, Settings previous) { }

static class SettingsService {
    // ma obietnice volatile i do tego bezpieczną zmianę
    private final AtomicReference<Settings> current = new AtomicReference<>(new Settings(1, 0, null));

    Settings current() {
        return current.get();
    }

    void update(IntUnaryOperator change) {
        current.updateAndGet(old -> new Settings(old.version() + 1, change.applyAsInt(old.limit()),
                new Settings(old.version(), old.limit(), null))); // pamiętamy jedną wersję wstecz
    }

    boolean undo() {
        Settings now = current.get();
        return now.previous() != null && current.compareAndSet(now, now.previous());
    }
}

` + main(`SettingsService service = new SettingsService();
Thread reader = new Thread(() -> {
    int bad = 0;
    for (int i = 0; i < 100_000; i++) {
        Settings now = service.current();
        if (now.limit() != now.version() - 1) bad++; // każda zmiana dodaje 1
    }
    System.out.println("niepasujących: " + bad); // 0
});
reader.start();
runInThreads(4, () -> repeat(1000, () -> service.update(limit -> limit + 1)));
reader.join();
System.out.println(service.current().version() + " " + service.current().limit()); // 4001 4000
System.out.println(service.undo() + " " + service.current().limit());              // true 3999
System.out.println(service.undo()); // false, starszej wersji nie ma`) },
  },
  quiz: {
    1: Q('B', 'Co daje volatile przy polu?', ['Blokadę na czas zapisu', 'Świeży odczyt i ustaloną kolejność zmian', 'Zamianę każdej operacji na jeden krok', 'Zakaz zmiany wartości pola po starcie wątku'], 'Kto zobaczy zapis tego pola, zobaczy też wszystko, co zrobiono przed nim.'),
    2: Q('B', 'Pięć wątków robi counter++ na volatile int. Co z wynikiem?', ['Zawsze dobry', 'Może być za mały', 'Może być za duży', 'Program się nie skompiluje'], 'Odczyt i zapis są świeże, ale osobne. Dwa wątki mogą zapisać tę samą liczbę.'),
    3: Q('C', 'Kiedy volatile wystarczy bez blokady?', ['Gdy pole zwiększa wiele wątków', 'Gdy dwa pola muszą do siebie pasować', 'Gdy tylko podstawiasz nową wartość', 'Gdy sprawdzasz pole i zaraz je zmieniasz'], 'Podstawienie nie zależy od starej wartości, więc nie ma kroków do przecięcia.'),
    4: Q('C', 'Które użycie volatile jest wzorcowe?', ['Licznik zamówień', 'Lista z add() z wielu wątków', 'Flaga zatrzymania', 'Saldo konta zmieniane przelewami'], 'Jeden wątek podstawia true lub false, a drugi tylko sprawdza.'),
    5: Q('A', 'Czy wątek może czekać w stanie BLOCKED na odczyt pola volatile?', ['Nie, volatile nie ma blokady', 'Tak, gdy ktoś właśnie pisze', 'Tak, gdy czyta wiele wątków', 'Nie, ale czeka wtedy w WAITING'], 'Dlatego volatile nie może też doprowadzić do zakleszczenia.'),
    6: Q('B', 'Odczyt volatile a odczyt w synchronized przy wielu czytających. Co jest prawdą?', ['Oba kosztują tyle samo', 'volatile zwykle jest dużo szybszy', 'synchronized zwykle jest szybszy', 'volatile zatrzymuje pozostałe rdzenie'], 'Czytający volatile nie czekają na siebie. W synchronized wchodzą po jednym.'),
    7: Q('B', 'Czego dotyczy volatile w polu volatile int[] data?', ['Każdego elementu tablicy', 'Podstawienia innej tablicy', 'Długości tablicy', 'Wszystkich odczytów z indeksem 0'], 'data[1] = 5 to zwykły zapis elementu. Do elementów jest AtomicIntegerArray.'),
    8: Q('C', 'Wątek zapisał wynik w zwykłym polu i skończył. main zrobił join(). Co zobaczy?', ['Może zobaczyć stary wynik', 'Zawsze 0', 'Zapisany wynik', 'Wyjątek, bo wątku już nie ma'], 'Koniec wątku i join() przekazują wszystkie jego zapisy.'),
    9: Q('A', 'Jak podzielić zadania między volatile a synchronized w jednej klasie?', ['Flaga volatile, powiązane liczby pod synchronized', 'Flaga pod synchronized, liczby jako volatile', 'Każde pole musi mieć oba naraz', 'Jedna klasa może używać tylko jednego z nich'], 'Każde pole ma jeden sposób ochrony, dobrany do tego, co się z nim robi.'),
    10: Q('D', 'Długie obliczenie ma dać się anulować. Gdzie sprawdzać flagę cancelled?', ['Raz, na początku', 'Tylko po zakończeniu pętli', 'W osobnym wątku', 'W pętli, co jakiś kawałek pracy'], 'Wątek zauważy sygnał dopiero, gdy spojrzy na flagę. Rzadkie sprawdzanie to późna reakcja.'),
    11: Q('A', 'Czy zwykłe pole long ma gwarancję zapisu w całości?', ['Nie, daje ją dopiero volatile', 'Tak, jak każdy typ', 'Tak, jeśli jest static', 'Nie, long nie może być wspólny'], 'Na typowym 64-bitowym komputerze problemu nie widać, ale specyfikacja go dopuszcza.'),
    12: Q('B', 'Często słyszysz: „volatile omija pamięć podręczną procesora”. Czy to dokładne?', ['Tak, dane idą wprost do RAM', 'Nie, chodzi o zakaz pomijania i przestawiania', 'Tak, dlatego jest 100 razy wolniejszy', 'Nie, volatile wyłącza jeden rdzeń'], 'Procesory same uzgadniają swoje pamięci podręczne. Kłopotem jest głównie kompilator i kolejność.'),
    13: Q('D', 'state jest volatile. Dwa wątki robią if (state == NEW) state = RUNNING; start(). Ile razy może zadziałać start()?', ['Zawsze raz', 'Nigdy', 'Tylko raz, bo pole jest świeże', 'Dwa razy'], 'Oba mogły zobaczyć NEW. Użyj compareAndSet() na AtomicReference.'),
    14: Q('B', 'progress++ na polu volatile, a pisze tylko jeden wątek. Czy to poprawne?', ['Nie, ++ jest zawsze błędem', 'Tak, nikt nie wejdzie między kroki', 'Nie, czytający też zmieniają pole', 'Tak, ale tylko do 100'], 'Zostaw komentarz „zmienia tylko wątek X”, żeby nikt nie dodał drugiego piszącego.'),
    15: Q('D', 'Która zmiana pola psuje klasę opartą na volatile i jednym piszącym?', ['Dodanie trzeciego czytającego', 'Zmiana nazwy pola', 'Odczyt pola co 5 ms', 'Dodanie drugiego piszącego z ++'], 'Czytających może być wielu, ale zmiany dwóch piszących zaczną ginąć.'),
    16: Q('A', 'Obrót pętli trwa 3 s, a wątek sprawdza running raz na obrót. Po stop() skończy się:', ['najpóźniej po około 3 s', 'natychmiast', 'nigdy', 'dopiero po ponownym uruchomieniu programu'], 'Flaga jest widoczna od razu, ale wątek na nią nie patrzy. Podziel pracę na mniejsze kawałki.'),
    17: Q('C', 'Co wypisze:', ['0', '3', '7', 'różnie'], 'Zwykłe pole data zapisano przed flagą volatile, więc kto widzi flagę, widzi też 7.', M('static int data = 3;\nstatic volatile boolean ready;', 'new Thread(() -> {\n    data = 7;\n    ready = true;\n}).start();\nwhile (!ready) Thread.onSpinWait();\nSystem.out.println(data);')),
    18: Q('D', 'Co jest droższe: 1000 odczytów volatile w pętli czy jeden odczyt do zmiennej lokalnej?', ['Jeden odczyt', 'Zawsze tyle samo', 'Zmienna lokalna nie działa w pętli', '1000 odczytów, a do tego wartość może się zmieniać'], 'Kopia lokalna daje też jedną, stałą wartość na całe obliczenie. Nie rób tak tylko z flagą stop.'),
    19: Q('B', 'Trzeba bezpiecznie zmieniać pojedyncze elementy tablicy z wielu wątków. Co wybrać?', ['volatile int[]', 'AtomicIntegerArray', 'final int[]', 'int[] i sleep(1) po każdym zapisie'], 'Ma incrementAndGet(i) i compareAndSet(i, stare, nowe) dla każdego miejsca.'),
    20: Q('C', 'Piszący: a = 1; b = 2; flag = true (volatile). Czytający widzi flag. Co wie o a i b?', ['Tylko, że b = 2', 'Nic pewnego', 'Oba mają nowe wartości', 'Mają nowe wartości, jeśli też są volatile'], 'Jeden zapis volatile na końcu przekazuje wszystkie wcześniejsze zmiany.'),
    21: Q('C', 'Czytający najpierw czyta data, a potem sprawdza ready. Co jest źle?', ['Nic, kolejność jest dowolna', 'data musi być typu boolean', 'data mogła być odczytana za wcześnie', 'ready zmieni się po odczycie na false'], 'Najpierw flaga, potem dane. Tylko wtedy obietnica kolejności działa.'),
    22: Q('C', 'lastBeat jest volatile long. Strażnik porównuje go z bieżącym czasem. Czemu nie wystarczy zwykły long?', ['long nie mieści czasu', 'Strażnik musi pisać do pola', 'Mógłby widzieć stary czas i zgłosić fałszywy alarm', 'nanoTime() działa tylko z polem volatile'], 'Bez volatile odczyt mógłby zostać wyniesiony przed pętlę.'),
    23: Q('A', 'Wiele odczytów, mało zmian typu x++. Który układ jest dobry?', ['Odczyt volatile, zapis w synchronized', 'Odczyt w synchronized, zapis volatile', 'Odczyt i zapis zwykłe', 'Odczyt volatile i zapis x++ bez blokady'], 'Zapisy czekają na siebie i nie giną, a odczyty nie czekają wcale.'),
    24: Q('A', 'Co wypisze:', ['2000', 'mniej niż 2000', '1000', 'różnie'], 'Każde zwiększenie odbywa się pod tą samą blokadą, więc nic nie ginie.', M('static volatile int value;\n\nstatic synchronized void increment() {\n    value++;\n}', 'Runnable task = () -> {\n    for (int i = 0; i < 1000; i++) increment();\n};\nThread a = new Thread(task), b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(value);')),
    25: Q('D', 'Podwójne sprawdzenie: po co drugie if (value == null) w synchronized?', ['Dla ładniejszego kodu', 'Bo pierwsze nie działa przy volatile', 'Żeby zwolnić blokadę', 'Ktoś mógł utworzyć obiekt, gdy czekaliśmy'], 'Bez niego każdy czekający wątek utworzyłby własny obiekt.'),
    26: Q('A', 'Podwójne sprawdzenie: po co pierwsze if poza synchronized?', ['Żeby gotowy obiekt oddać bez czekania', 'Żeby utworzyć obiekt dwa razy', 'Żeby uniknąć użycia volatile', 'Żeby blokada zajęła mniej pamięci'], 'Blokada jest potrzebna tylko przy tworzeniu, a odczytów będą miliony.'),
    27: Q('C', 'Czemu w podwójnym sprawdzeniu pole musi być volatile?', ['Żeby obiekt był niezmienny', 'Żeby konstruktor działał szybciej', 'Żeby nikt nie zobaczył niegotowego obiektu', 'Żeby Supplier mógł zwrócić null'], 'Bez tego odnośnik mógłby stać się widoczny przed polami ustawianymi w konstruktorze.'),
    28: Q('C', 'Czy pole może być jednocześnie final i volatile?', ['Tak, i to zalecane', 'Tak, ale tylko static', 'Nie, kod się nie skompiluje', 'Nie, ale pojawi się tylko ostrzeżenie'], 'final się nie zmienia, więc nie ma czego odświeżać.'),
    29: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'Tylko pierwsze wywołanie zastało NEW. Drugie widzi już RUNNING.', M('enum State { NEW, RUNNING }', 'var state = new java.util.concurrent.atomic.AtomicReference<>(State.NEW);\nboolean first = state.compareAndSet(State.NEW, State.RUNNING);\nboolean second = state.compareAndSet(State.NEW, State.RUNNING);\nSystem.out.println(first + " " + second);')),
    30: Q('B', 'Światło zmienia się co 1 ms, a czytający patrzy co 5 ms. Co zobaczy?', ['Wszystkie zmiany z opóźnieniem', 'Tylko część zmian', 'Każdą zmianę dwa razy', 'Żadnej, bo pole zmienia się za szybko'], 'volatile trzyma jedną, ostatnią wartość. Historię przechowa kolejka.'),
    31: Q('A', 'Wątek ma czekać na wynik, być może kilka minut. Co jest lepsze niż pętla na polu volatile?', ['CountDownLatch albo Future', 'Dwie pętle na zmianę', 'Pętla z długim obliczeniem w środku', 'Większy priorytet czekającego wątku'], 'Wątek śpi do sygnału i nie zajmuje procesora.'),
    32: Q('C', 'while (!ready) { } na volatile przez 10 sekund. Jaki jest koszt?', ['Żaden, wątek śpi', 'Zajęta blokada', 'Jeden rdzeń pracuje na 100%', 'Pamięć rośnie z każdym obrotem'], 'Dodaj sleep() albo użyj klasy, która usypia czekającego.'),
    33: Q('A', 'Co robi Thread.onSpinWait() w krótkiej pętli czekającej?', ['Podpowiada procesorowi, że to tylko czekanie', 'Usypia wątek na 1 ms', 'Zwalnia wszystkie blokady wątku', 'Kończy pętlę po ustalonym czasie'], 'Oszczędza trochę energii, ale nadal zajmuje rdzeń. Nadaje się do bardzo krótkich czekań.'),
    34: Q('C', 'Pauza: while (paused) Thread.sleep(10). Co daje wersja z wait() i notifyAll()?', ['Mniej linii kodu', 'Pewność, że pauza potrwa dokładnie 10 ms', 'Reakcję od razu i brak zbędnych pobudek', 'Możliwość użycia pola bez żadnej ochrony'], 'Przy sleep() reakcja może przyjść nawet 10 ms później, a wątek budzi się na próżno.'),
    35: Q('D', 'Wątek w pauzie sprawdza tylko paused. Co stanie się po stop()?', ['Skończy się od razu', 'Poleci wyjątek', 'Pauza sama minie', 'Nie skończy się, dopóki trwa pauza'], 'Warunek czekania powinien brzmieć: paused && !stopped.'),
    36: Q('D', 'Dwa pola volatile: x i y. Zapisujesz x = 1; y = 1. Czy inny wątek może zobaczyć x = 1 i y = 0?', ['Nie, oba są volatile', 'Nie, zapisują się razem', 'Tak, bo volatile zmienia kolejność', 'Tak, gdy zajrzy między zapisami'], 'Kolejność jest zachowana, ale to nadal dwa kroki. Komplet włóż do jednego rekordu.'),
    37: Q('D', 'Te same pola volatile: x = 1; y = 1. Czytasz najpierw y, potem x. Czego na pewno nie zobaczysz?', ['y = 0 i x = 0', 'y = 1 i x = 1', 'y = 0 i x = 1', 'y = 1 i x = 0'], 'Skoro widać y = 1, to wcześniejszy zapis x też jest widoczny.'),
    38: Q('D', 'Czy volatile zastąpi transakcję w bazie?', ['Tak, dla jednej tabeli', 'Tak, jeśli pole ma tę samą nazwę', 'Nie, volatile działa tylko z plikami', 'Nie, dotyczy pól w pamięci programu'], 'Drugi serwer ma własną pamięć i własne pole.'),
    39: Q('A', 'Usługę zamyka close(): running = false. Co jeszcze zwykle powinno zrobić close()?', ['Poczekać na wątek przez join()', 'Ustawić pole na null', 'Uruchomić wątek od nowa', 'Uśpić program na sekundę'], 'Bez tego program może iść dalej, gdy wątek nadal zapisuje plik.'),
    40: Q('B', 'Wątek czeka w queue.take(). Ustawiasz running = false. Co się stanie?', ['Skończy się od razu', 'Nadal będzie czekał', 'Kolejka się opróżni', 'take() zwróci null'], 'Flaga nie budzi. Użyj interrupt() albo włóż do kolejki znak końca.'),
    41: Q('A', 'Czym interrupt() jest lepszy od własnej flagi?', ['Budzi też sleep(), wait() i take()', 'Zatrzymuje wątek siłą', 'Działa bez współpracy wątku', 'Cofa zmiany zrobione przez wątek'], 'Własna flaga jest czytelna, ale działa dopiero, gdy wątek na nią spojrzy.'),
    42: Q('B', 'Co wypisze:', ['3 5', '3 3', '5 5', '5 3'], 'Zmienna lokalna zapamiętała wartość 3 i nie zmienia się razem z polem.', M('static volatile int limit = 3;', 'int mine = limit;\nlimit = 5;\nSystem.out.println(mine + " " + Math.min(mine, limit));')),
    43: Q('D', 'if (config != null) return config.name(); config jest volatile i ktoś ustawia je na null. Co grozi?', ['Nic, sprawdzono null', 'Zwróci starą nazwę', 'Pętla bez końca', 'NullPointerException między odczytami'], 'To dwa odczyty pola. Zapisz je raz do zmiennej lokalnej i na niej pracuj.'),
    44: Q('D', 'Kilka wątków dodaje wpisy do niezmiennej mapy w polu volatile (kopia, dodanie, podstawienie). Jak nie zgubić wpisu?', ['Podstawiać dwa razy', 'Kopiować większą mapę', 'Dodać drugie pole volatile', 'AtomicReference i updateAndGet()'], 'Gdy ktoś był szybszy, funkcja policzy się od nowa na świeżej mapie.'),
    45: Q('B', 'Kiedy dla podmiany mapy wystarczy samo volatile?', ['Gdy mapa ma do 10 wpisów', 'Gdy podmienia ją jeden wątek', 'Gdy klucze są typu String', 'Gdy mapa jest typu HashMap'], 'Jeden piszący nie ma z kim się ścigać. Czytających może być dowolnie wielu.'),
    46: Q('B', 'Czy pole AtomicInteger powinno być oznaczone jako volatile?', ['Tak, inaczej zmiany nie będą widoczne', 'Nie, zwykle ma być final', 'Tak, gdy używa go wiele wątków', 'Nie, bo kod się nie skompiluje'], 'Świeżość wartości zapewnia sama klasa. final pilnuje, żeby nikt nie podstawił innego licznika.'),
    47: Q('D', 'Ping i pong piszą na zmianę przez volatile int turn. Czemu dwa piszące wątki nic nie psują?', ['Bo zapis trwa krótko', 'Bo turn ma tylko dwie wartości', 'Bo każdy ma własne pole', 'Bo pisze tylko ten, czyja jest kolej'], 'W każdej chwili jest jeden uprawniony piszący i nie liczy wartości ze starej.'),
    48: Q('C', 'Trzy etapy przekazują dane przez flagi volatile. Kiedy etap ma ustawić swoją flagę?', ['Na początku pracy', 'W połowie, żeby następny zdążył', 'Po zapisaniu wyniku', 'Przed odczytaniem wyniku poprzedniego etapu'], 'Flaga mówi „dane gotowe”, więc musi być ostatnim zapisem.'),
    49: Q('D', 'Które narzędzie JDK zastąpi trzy etapy z flagami jednym opisem?', ['Thread.yield()', 'Object.hashCode()', 'Runtime.exit()', 'CompletableFuture'], 'supplyAsync(), thenApply() i thenAccept() same pilnują kolejności i widoczności.'),
    50: Q('C', 'Pomiar: volatile int ++ jest szybszy niż synchronized. Czy to dobry powód wyboru?', ['Tak, szybkość jest najważniejsza', 'Tak, jeśli gubi mało zmian', 'Nie, wynik jest zły', 'Nie, volatile jest zawsze wolniejszy'], 'Szybki, ale błędny licznik jest bezużyteczny. Porównuj tylko poprawne wersje.'),
    51: Q('A', 'Test zgubił 0 zmian przy volatile ++ i 2 wątkach. Co z tego wynika?', ['Nic, wyścig mógł się nie zdarzyć', 'Kod jest poprawny', 'volatile naprawił ++', 'Dwa wątki to za mało, by powstał wyścig'], 'O poprawności decyduje zasada: odczyt i zapis osobno, a piszących dwóch.'),
    52: Q('C', 'Co wypisze:', ['0', '5', '10', 'różnie'], 'Oba wątki kończą się przed następnym krokiem, więc nigdy nie piszą naraz.', M('static volatile int total;', 'for (int i = 0; i < 2; i++) {\n    Thread thread = new Thread(() -> {\n        for (int j = 0; j < 5; j++) total++;\n    });\n    thread.start();\n    thread.join();\n}\nSystem.out.println(total);')),
    53: Q('B', 'Sesja wygasa po 30 minutach. touch() zapisuje czas z wielu wątków. Czy volatile long wystarczy?', ['Nie, giną wtedy zmiany', 'Tak, liczy się dowolny z ostatnich zapisów', 'Nie, czas musi być w synchronized', 'Tak, ale tylko dla jednej sesji'], 'Zapisy nie liczą nowej wartości ze starej, więc nic ważnego nie przepada.'),
    54: Q('B', 'Chcesz pamiętać największą wartość z wielu wątków. if (v > max) max = v; na volatile. Co jest źle?', ['Porównanie nie działa na volatile', 'Mniejsza wartość może nadpisać większą', 'max zawsze będzie równe 0', 'Nic, volatile daje świeży odczyt'], 'Użyj accumulateAndGet(v, Math::max).'),
    55: Q('B', 'Zmienna lokalna w metodzie. Czy można dać jej volatile?', ['Tak, gdy używa jej lambda', 'Nie, tylko pola mogą być volatile', 'Tak, ale tylko typu int', 'Nie, chyba że metoda jest static'], 'Zmienne lokalne należą do jednego wątku, więc nie ma czego odświeżać.'),
    56: Q('B', 'Lambda w innym wątku ma zobaczyć sygnał z metody. Zmienna lokalna boolean stop nie działa. Co wybrać?', ['int stop zamiast boolean', 'AtomicBoolean', 'boolean[] bez ochrony', 'final boolean stop = false'], 'Zmienna w lambdzie musi być w praktyce final. AtomicBoolean to obiekt, którego wartość można zmienić.'),
    57: Q('B', 'boolean[] stop = {false}; lambda sprawdza while (!stop[0]). Czy to pewne?', ['Tak, tablica jest wspólna', 'Nie, element tablicy nie jest volatile', 'Tak, bo lambda widzi tablicę', 'Nie, tablicy nie można użyć w lambdzie'], 'Pętla może nigdy nie zobaczyć zmiany. Weź AtomicBoolean lub pole volatile.'),
    58: Q('A', 'Cztery wątki czekają na sygnał startu w jednym polu volatile. Ile zapisów potrzeba?', ['Jeden', 'Cztery', 'Jeden na rdzeń', 'Dwa: true i false'], 'Wszyscy czytają to samo pole. Nikt nie „zużywa” sygnału.'),
    59: Q('D', 'Jak zrobić, by czekanie na flagę nie trwało bez końca?', ['Dodać drugą flagę', 'Czytać pole dwa razy', 'Oznaczyć wątek jako daemon', 'Sprawdzać też upływ czasu'], 'Po limicie zwróć false i pozwól wywołującemu zdecydować, co dalej.'),
    60: Q('B', 'Czym mierzyć odstęp czasu w pętli z limitem?', ['LocalDate.now()', 'System.nanoTime()', 'Liczbą obrotów pętli', 'new Date().toString()'], 'Nie zależy od zmiany zegara systemowego, a liczba obrotów zależy od szybkości komputera.'),
    61: Q('C', 'Trzy wątki mają po własnym liczniku volatile z jednym piszącym. Jak dostać łączny postęp?', ['Czytać tylko największy', 'Zwiększać czwarty licznik z trzech wątków', 'Dodać trzy odczyty', 'Poczekać, aż wszystkie będą równe'], 'Suma w trakcie jest przybliżona, a po join() dokładna.'),
    62: Q('A', 'volatile Found found to rekord (count, last). Jeden wątek go podmienia. Czemu to lepsze niż dwa pola volatile?', ['count i last zawsze do siebie pasują', 'Rekord zajmuje mniej pamięci', 'Dwa pola volatile nie są dozwolone', 'Rekord można zmieniać przez settery'], 'Czytający dostaje jeden odnośnik do gotowego kompletu.'),
    63: Q('A', 'Co wypisze:', ['wynik 42', 'wynik 0', 'wynik null', 'różnie'], 'Flaga jest ustawiana po zapisaniu value, a czytana przed jego użyciem.', M('static int value;\nstatic volatile boolean done;', 'Thread thread = new Thread(() -> {\n    value = 42;\n    done = true;\n});\nthread.start();\nwhile (!done) Thread.sleep(1);\nSystem.out.println("wynik " + value);')),
    64: Q('C', 'Skrzynka: message (zwykłe) i volatile boolean full. Dla ilu nadawców jest bezpieczna?', ['Dowolnie wielu', 'Dwóch', 'Jednego', 'Czterech, jeśli jest też czterech odbiorców'], 'Dwóch nadawców zobaczyłoby naraz full == false i jeden nadpisałby drugiego.'),
    65: Q('B', 'Ta sama skrzynka dla wielu nadawców. Co wybrać?', ['Dwie flagi volatile', 'ArrayBlockingQueue', 'Większą tablicę bez ochrony', 'message też jako volatile'], 'Ma gotowe czekanie, gdy jest pusta lub pełna.'),
    66: Q('D', 'W skrzynce odbiorca najpierw robi full = false, a potem czyta message. Co grozi?', ['Nic, dane są już widoczne', 'full wróci na true', 'Wiadomość się skasuje', 'Nadawca może zdążyć ją nadpisać'], 'Po full = false miejsce jest wolne. Odczyt musi być przed tym zapisem.'),
    67: Q('A', 'Nikt nie może zobaczyć nowych ustawień do połowy uzupełnionych. Jak je przygotować?', ['Zbudować w zmiennej lokalnej, podstawić na końcu', 'Zmieniać po kolei pola wspólnego obiektu', 'Podstawić pusty obiekt i uzupełniać go później', 'Podstawiać obiekt po każdej zmianie pola'], 'Dopiero podstawienie do pola volatile udostępnia gotowy obiekt.'),
    68: Q('B', 'volatile Order order; robisz order = o; a potem o.setPrice(5). Czy inni zobaczą cenę?', ['Tak, na pewno', 'Bez gwarancji, zmiana jest po podstawieniu', 'Nigdy', 'Tak, bo pole order jest volatile'], 'Obietnica dotyczy tego, co zrobiono przed zapisem pola. Używaj niezmiennych obiektów.'),
    69: Q('C', 'W jakim stanie jest wątek w pętli while (running) { }?', ['WAITING', 'BLOCKED', 'RUNNABLE', 'TIMED_WAITING'], 'Pracuje bez przerwy. W zrzutach wątków zobaczysz go ciągle w tej samej linii.'),
    70: Q('C', 'Komentarz przy polu volatile powinien mówić przede wszystkim:', ['kiedy powstało pole', 'ile bajtów zajmuje', 'kto może do niego pisać', 'w której wersji Javy działa'], 'Od liczby piszących zależy, czy ++ i podobne kroki są poprawne.'),
    71: Q('A', 'Wątek po sygnale stop potrzebuje 5 s na zapis danych, a system daje 3 s. Co zrobić?', ['Skrócić zapis lub robić go częściej', 'Usunąć flagę stop', 'Sprawdzać flagę rzadziej', 'Oznaczyć dane jako volatile'], 'Mniejsze porcje pracy to mniej do zrobienia na końcu.'),
    72: Q('C', 'Program ma try-with-resources z Worker. Kiedy zadziała close()?', ['Przy starcie wątku', 'Gdy wątek sam się skończy', 'Przy wyjściu z bloku try', 'Dopiero przy zamykaniu JVM'], 'Także po wyjątku, więc wątek nie zostanie bez opieki.'),
    73: Q('D', 'Czemu nie uruchamiać wątku w konstruktorze klasy z flagą running?', ['Konstruktor nie może tworzyć obiektów', 'Flaga nie działa w konstruktorze', 'Wątek uruchomi się dwa razy', 'Wątek mógłby zobaczyć niegotowy obiekt'], 'Zrób osobną metodę start(). Dotyczy to zwłaszcza klas, po których ktoś dziedziczy.'),
    74: Q('B', 'Co wypisze:', ['0', '1', '2', 'różnie'], 'Tylko pierwsze get() tworzy wartość, następne oddają gotową.', M('static int created;\nstatic volatile String value;\n\nstatic String get() {\n    if (value == null) {\n        synchronized (Main.class) {\n            if (value == null) {\n                created++;\n                value = "gotowe";\n            }\n        }\n    }\n    return value;\n}', 'get();\nget();\nget();\nSystem.out.println(created);')),
    75: Q('D', 'Która klasa atomowa odpowiada polu volatile typu String z „ustaw, jeśli”?', ['AtomicString', 'AtomicBoolean', 'LongAdder', 'AtomicReference<String>'], 'AtomicString nie istnieje. compareAndSet() porównuje odnośniki, a nie treść napisu.'),
    76: Q('D', 'ref.compareAndSet("a", "b") na AtomicReference<String> z napisem "a" wczytanym z pliku. Czemu może zwrócić false?', ['Napisów nie wolno porównywać', 'Plik jest zamknięty', '"b" jest krótsze', 'To inny obiekt o tej samej treści'], 'Najpierw odczytaj ref.get(), porównaj przez equals() i ten sam obiekt podaj do compareAndSet().'),
    77: Q('A', 'Czego volatile nie zapewni polom sum i count zmienianym razem?', ['Wspólnej chwili zmiany', 'Świeżego odczytu sum', 'Świeżego odczytu count', 'Odczytu bez czekania'], 'Między dwoma zapisami ktoś odczyta nową sumę i starą liczbę.'),
    78: Q('C', 'Wątek sprawdza flagę co 1 000 000 obrotów zamiast w każdym. Co zyskuje i traci?', ['Traci poprawność wyniku', 'Zyskuje pewność, że się skończy', 'Trochę szybciej liczy, trochę później reaguje', 'Nic, odczyt volatile jest za darmo'], 'To rozsądny kompromis, gdy pojedynczy obrót jest bardzo krótki.'),
    79: Q('A', 'Pole volatile czytane miliony razy, zmieniane raz dziennie. Jaki jest koszt odczytów na typowym PC?', ['Bardzo mały', 'Tyle, co odczyt z dysku', 'Każdy odczyt usypia wątek', 'Rośnie z każdym czytającym wątkiem'], 'Droższe są zapisy, zwłaszcza gdy wiele rdzeni ciągle zmienia to samo pole.'),
    80: Q('B', 'Dlaczego częste zapisy tego samego pola volatile z wielu rdzeni są wolne?', ['Java zapisuje je na dysk', 'Rdzenie muszą ciągle przekazywać sobie dane', 'Każdy zapis tworzy nowy wątek', 'Zapis blokuje wszystkie pola klasy'], 'Każdy zapis unieważnia kopię w pozostałych rdzeniach. LongAdder rozkłada to na części.'),
    81: Q('A', 'Czy pole volatile w jednym obiekcie wpływa na to samo pole w drugim obiekcie?', ['Nie, każdy obiekt ma własne', 'Tak, volatile robi pole wspólnym', 'Tak, jeśli obiekty są równe', 'Nie, chyba że pisze jeden wątek'], 'Wspólne dla klasy jest dopiero pole static.'),
    82: Q('C', 'Wątek A zapisuje volatile x, a B czyta volatile y. Czy B widzi zwykłe zmiany A?', ['Tak, oba są volatile', 'Tak, jeśli x i y są w jednej klasie', 'Nie ma gwarancji', 'Nie, volatile ukrywa inne pola'], 'Porządek powstaje, gdy B odczyta to samo pole, które zapisał A, i zobaczy ten zapis.'),
    83: Q('B', 'Zamieniasz AtomicBoolean na volatile boolean. Co musisz sprawdzić?', ['Czy pole jest static', 'Czy nikt nie używa compareAndSet() ani getAndSet()', 'Czy pole ma długą nazwę', 'Czy czytają je najwyżej dwa wątki'], 'Te metody łączą sprawdzenie i zmianę. volatile tego nie potrafi.'),
    84: Q('D', 'Trzy powody końca pętli: flaga, limit rund, limit czasu. Po co zwracać powód jako enum?', ['Enum jest szybszy od boolean', 'Pętla wymaga enuma', 'Żeby pole było volatile', 'Żeby odróżnić przerwanie od zakończenia'], 'Wynik pobrany w całości i przerwany w połowie to dla programu dwie różne sytuacje.'),
    85: Q('C', 'Strażnik zgłosił brak znaku życia, a wątek po prostu długo liczył. Co poprawić?', ['Usunąć strażnika', 'Zapisywać znak życia z innego wątku', 'Dopasować limit lub zapisywać znak częściej', 'Zmienić pole lastBeat na zwykły long'], 'Znak musi zapisywać sam pilnowany wątek, inaczej nic nie mówi.'),
    86: Q('D', 'Który opis pasuje do „jedno pole niesie całą zmianę”?', ['Setter dla każdej wartości', 'Lista zmieniana w miejscu', 'Tablica z polami volatile', 'Podmiana niezmiennego obiektu'], 'Tak działa większość ustawień i pamięci podręcznych czytanych bez blokady.'),
    87: Q('B', 'Czy pole volatile może wskazywać null?', ['Nie, musi mieć wartość', 'Tak, sprawdź to po odczycie do zmiennej lokalnej', 'Tak, ale odczyt rzuci wyjątek', 'Nie, volatile dotyczy tylko typów prostych'], 'Domyślna wartość pola obiektowego to null, tak samo jak bez volatile.'),
    88: Q('D', 'Metoda synchronized ustawia zwykłe pole, a inna metoda czyta je bez blokady. Najmniejsza poprawka, gdy zapis to jedno podstawienie?', ['Dodać sleep() przed odczytem', 'Usunąć synchronized', 'Czytać dwa razy', 'Oznaczyć pole jako volatile'], 'Odczyt będzie świeży i nadal bez czekania.'),
    89: Q('D', 'Co jest prawdą o volatile w Javie i w języku C?', ['Znaczą to samo', 'W Javie dotyczy tylko sprzętu', 'W C daje blokadę', 'W Javie ma mocniejsze obietnice dla wątków'], 'Porady o volatile z C lub C++ często w Javie nie pasują, i odwrotnie.'),
    90: Q('A', 'Do czego służy klasa VarHandle?', ['Daje operacje atomowe na zwykłym polu lub tablicy', 'Zamienia zmienne lokalne na pola', 'Wypisuje wszystkie pola obiektu', 'Zastępuje słowo var'], 'Używają jej głównie biblioteki. W zwykłym kodzie wystarczą volatile i klasy atomowe.'),
    91: Q('C', 'Co wypisze:', ['2', '1', '3', 'błąd'], 'Pole trzyma ostatnią podstawioną wartość, bez historii.', M('static volatile int latest;', 'Thread thread = new Thread(() -> {\n    latest = 1;\n    latest = 2;\n    latest = 3;\n});\nthread.start();\nthread.join();\nSystem.out.println(latest);')),
    92: Q('D', 'Recenzja: ktoś dodał volatile do pola int hits z hits++ w kontrolerze. Co napiszesz?', ['„Dobrze, teraz jest bezpiecznie”', '„Dodaj jeszcze static”', '„Zmień int na long”', '„Zmiany nadal giną, użyj AtomicInteger”'], 'Kontroler obsługuje wiele wątków, więc piszących jest wielu.'),
    93: Q('B', 'Kiedy wybrać LongAdder zamiast volatile lub AtomicLong?', ['Przy fladze stop', 'Przy liczniku z bardzo wieloma zapisami', 'Przy numerach zamówień', 'Przy podmianie ustawień'], 'Suma po częściach jest szybsza przy tłoku, ale nie nadaje się do unikalnych numerów.'),
    94: Q('A', 'Czy volatile rozwiązuje zakleszczenie?', ['Nie, ale samo też go nie tworzy', 'Tak, przerywa czekanie', 'Tak, zwalnia blokady', 'Nie, a nawet częściej do niego prowadzi'], 'Zakleszczenie wynika z blokad zajmowanych w różnej kolejności.'),
    95: Q('A', 'Ile obrotów zrobi pętla po ustawieniu flagi volatile?', ['Zwykle najwyżej kilka, bez dokładnej obietnicy', 'Zawsze dokładnie jeden', 'Tyle samo co bez volatile', 'Tyle, ile trwa sekunda'], 'Java nie podaje limitu czasu, ale w praktyce to ułamki mikrosekundy.'),
    96: Q('A', 'Wspólna flaga stopAll i własna stop każdego zadania. Jaki warunek pętli?', ['!stopAll && !stop', '!stopAll || !stop', 'stopAll && stop', 'stopAll == stop'], 'Praca trwa, dopóki żadna z flag nie jest ustawiona. Przy || trzeba by ustawić obie.'),
    97: Q('D', 'Który błąd zdarza się przy barierze z volatile int arrived i arrived++?', ['Wątki ruszą w jednej chwili', 'Licznik będzie za duży', 'Pole zniknie po fazie 1', 'Zgubiona zmiana i wieczne czekanie'], 'Licznik zatrzyma się na 3 z 4. Użyj AtomicInteger albo CyclicBarrier.'),
    98: Q('A', 'Co wypisze:', ['4', '3', 'różnie', '0'], 'incrementAndGet() nie gubi zmian, a main czeka na wszystkie wątki.', M('', 'var arrived = new java.util.concurrent.atomic.AtomicInteger();\nThread[] threads = new Thread[4];\nfor (int i = 0; i < 4; i++) {\n    threads[i] = new Thread(() -> {\n        arrived.incrementAndGet();\n        while (arrived.get() < 4) Thread.onSpinWait();\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(arrived.get());')),
    99: Q('D', 'Masz wątpliwość, czy volatile wystarczy. Co jest rozsądnym wyborem?', ['Zostawić zwykłe pole', 'Dodać volatile do całej klasy', 'Uruchomić test dwa razy', 'Klasa atomowa lub synchronized'], 'Klasa atomowa ma te same obietnice co volatile i do tego bezpieczne zmiany.'),
    100: Q('C', 'Które zdanie dobrze podsumowuje volatile?', ['Zastępuje wszystkie blokady', 'Przyspiesza każde pole', 'Dobre do sygnałów, złe do liczników', 'Potrzebne przy każdym polu static'], 'Sygnał tylko podstawiasz. Licznik musisz najpierw odczytać, a to już kilka kroków.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [17, 20, 21, 48, 63], svg: ['przeplyw', { title: 'Jeden zapis volatile przekazuje resztę',
      alt: 'a = 1, b = 2, potem flag true. Czytający sprawdza flag, a potem czyta a i b.',
      steps: [{ code: 'a = 1; b = 2', lines: ['zwykłe pola'], tone: 'net' }, { code: 'flag = true', lines: ['volatile'], tone: 'vio' }, { code: 'if (flag)', lines: ['volatile'], tone: 'vio' }, { code: 'a, b', lines: ['1 i 2,', 'na pewno'], tone: 'ok' }],
      note: 'Zmiana zrobiona po ustawieniu flagi nie ma już tej gwarancji.' }] },
    { plik: 'q-piszacy', pytania: [2, 14, 15, 45, 92], svg: ['warstwy', { title: 'volatile int x: czy to poprawne?',
      alt: 'x = 5 z wielu wątków tak. x++ jeden piszący tak. x++ wielu nie. sprawdź i zmień wielu nie.',
      rows: [{ name: 'x = 5', desc: 'dowolnie wielu piszących', tag: 'tak', tone: 'ok' }, { name: 'x++', desc: 'jeden piszący, wielu czytających', tag: 'tak', tone: 'ok' }, { name: 'x++', desc: 'dwóch lub więcej piszących', tag: 'nie', tone: 'no' }, { name: 'if (x == 0) x = 1', desc: 'dwóch lub więcej piszących', tag: 'nie', tone: 'no' }], note: 'Pytanie brzmi: czy nowa wartość zależy od starej i ilu pisze?' }] },
    { plik: 'q-podwojne', pytania: [25, 26, 27, 74], svg: ['przeplyw', { title: 'Podwójne sprawdzenie',
      alt: 'Pierwsze if bez blokady, synchronized, drugie if, utworzenie obiektu.',
      steps: [{ code: 'if (v == null)', lines: ['szybko,', 'bez blokady'], tone: 'ok' }, { code: 'synchronized', lines: ['jeden wątek'], tone: 'vio' }, { code: 'if (v == null)', lines: ['może ktoś', 'już utworzył'], tone: 'host' }, { code: 'v = new X()', lines: ['v musi być', 'volatile'], tone: 'net' }],
      note: 'Prościej: klasa wewnętrzna z polem static final.' }] },
    { plik: 'q-czekanie', pytania: [31, 32, 33, 34, 40, 41], svg: ['warstwy', { title: 'Jak czekać na sygnał?',
      alt: 'Pusta pętla zajmuje rdzeń, onSpinWait tylko bardzo krótko, sleep z opóźnieniem, latch lub kolejka najlepiej.',
      rows: [{ name: 'while (!ready) { }', desc: 'zajmuje cały rdzeń', tag: 'źle', tone: 'no' }, { name: 'onSpinWait()', desc: 'tylko na ułamki milisekundy', tag: 'rzadko', tone: 'host' }, { name: 'sleep(10)', desc: 'reakcja nawet 10 ms później', tag: 'czasem', tone: 'net' }, { name: 'latch, kolejka', desc: 'wątek śpi do sygnału', tag: 'najlepiej', tone: 'ok' }], note: 'Flaga volatile nikogo nie budzi. Trzeba na nią spojrzeć.' }] },
    { plik: 'q-dwa', pytania: [36, 37, 62, 77], svg: ['warstwy', { title: 'Zapis: x = 1, potem y = 1 (oba volatile)',
      alt: 'x 0 y 0 możliwe, x 1 y 0 możliwe, x 1 y 1 możliwe, x 0 y 1 niemożliwe gdy najpierw czytasz y.',
      rows: [{ name: 'y = 0, x = 0', desc: 'przed zapisami', tag: 'możliwe', tone: 'net' }, { name: 'y = 0, x = 1', desc: 'pomiędzy zapisami', tag: 'możliwe', tone: 'host' }, { name: 'y = 1, x = 1', desc: 'po zapisach', tag: 'możliwe', tone: 'net' }, { name: 'y = 1, x = 0', desc: 'gdy najpierw czytasz y, potem x', tag: 'niemożliwe', tone: 'no' }], note: 'Porządek jest zachowany, ale to nadal dwa kroki. Komplet daj w rekordzie.' }] },
  ],
};
