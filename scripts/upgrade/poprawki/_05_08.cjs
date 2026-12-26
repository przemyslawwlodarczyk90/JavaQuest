// 05/08 Widoczność zmian i volatile
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'InterruptedException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const S = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const RUN = `static void runInThreads(int count, Runnable task) throws InterruptedException {
    Thread[] threads = new Thread[count];
    for (int i = 0; i < count; i++) {
        threads[i] = new Thread(task);
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Jeden wątek ustawia `running = false`, a drugi kręci się dalej, jakby nic się nie stało. Zmiana jest zapisana, ale jej nie widać. Zobaczysz, skąd to się bierze i jak naprawia to `volatile`.' },
    { naglowek: 'Czym jest problem widoczności — i czym różni się od race condition', nowyNaglowek: 'Problem widoczności', tekst: 'Problem widoczności: jeden wątek zmienia dane, a drugi może tej zmiany nie zobaczyć, nawet nigdy.\n\nPrzy wyścigu zapisy się nadpisują. Tu pisze tylko jeden wątek, a kłopot ma czytający. Java obiecuje, że zobaczy nową wartość, tylko wtedy, gdy ją o to poprosisz, np. słowem `volatile`.' },
    { naglowek: 'Problem widoczności jako tablica ogłoszeń z opóźnioną aktualizacją', nowyNaglowek: 'Kartka i tablica', tekst: 'Pracownik przepisał z tablicy „pracujemy” na kartkę i patrzy już tylko na nią. Szef zmienił napis na „koniec”, ale kartka jest stara. `volatile` to zasada: za każdym razem spójrz na tablicę.' },
    { naglowek: 'Cache rdzenia procesora a pamięć główna', nowyNaglowek: 'Skąd bierze się stara wartość?', tekst: 'Najczęściej to zasługa kompilatora JIT, który przyspiesza kod w trakcie działania. Widzi, że pętla sama nie zmienia pola, więc czyta je raz:', kod: `// tak napisano
while (running) { count++; }

// tak może to wykonać JIT
if (running) {
    while (true) { count++; } // pole nie jest już czytane
}`, grafika: { plik: 'petla', svg: ['przeplyw', { title: 'Pętla, która nie widzi zmiany',
      alt: 'Wątek czyta running true, JIT czyta pole tylko raz, main zapisuje false, pętla działa dalej.',
      steps: [{ code: 'odczyt', lines: ['running:', 'true'], tone: 'net' }, { code: 'JIT', lines: ['nie czyta', 'pola ponownie'], tone: 'host' }, { code: 'main', lines: ['zapisuje', 'false'], tone: 'vio' }, { code: 'pętla', lines: ['nie wie o tym,', 'działa dalej'], tone: 'no' }],
      note: 'Z volatile każdy obrót pętli czyta pole od nowa.' }] } },
    { naglowek: 'Demonstracja: wątek, który może nigdy nie zauważyć zmiany', nowyNaglowek: 'Zobacz to u siebie', tekst: 'Na zwykłym JVM ten wątek najczęściej nigdy nie kończy. `setDaemon(true)` pozwala programowi mimo to się zamknąć:', kod: `static boolean running = true; // bez volatile

Thread worker = new Thread(() -> {
    while (running) { }
    System.out.println("koniec");
});
worker.setDaemon(true);
worker.start();
Thread.sleep(300);
running = false;
worker.join(1000);
System.out.println(worker.isAlive()); // zwykle true` },
    { naglowek: 'Praktyczny przypadek: naprawa przez volatile', nowyNaglowek: 'Praktyka: flaga z volatile', tekst: 'Jedno słowo wystarczy, bo wątek tylko czyta flagę, a `main` tylko ją ustawia:', kod: `static volatile boolean running = true;

Thread worker = new Thread(() -> {
    while (running) { }
    System.out.println("koniec");
});
worker.start();
Thread.sleep(300);
running = false; // worker zobaczy to w następnym obrocie
worker.join();` },
    { naglowek: 'Co dzieje się przy odczycie pola volatile', nowyNaglowek: 'Co daje volatile?', tekst: '1. Odczyt zwraca ostatnio zapisaną wartość, a nie zapamiętaną kopię.\n2. Kto zobaczy nową wartość, zobaczy też wszystko, co zapisano przed nią.\n\nDzięki drugiej zasadzie możesz przygotować zwykłe dane, a na końcu ustawić flagę `volatile`. Kolejność ma znaczenie: flaga zawsze ostatnia.', grafika: { plik: 'flaga', svg: ['przeplyw', { title: 'Najpierw dane, na końcu flaga',
      alt: 'Wątek A zapisuje dane, potem ready volatile. Wątek B widzi ready true i ma pewność, że widzi dane.',
      steps: [{ code: 'data = "x"', lines: ['wątek A,', 'zwykłe pole'], tone: 'net' }, { code: 'ready = true', lines: ['wątek A,', 'volatile'], tone: 'vio' }, { code: 'if (ready)', lines: ['wątek B', 'widzi true'], tone: 'vio' }, { code: 'czyta data', lines: ['wątek B,', 'na pewno "x"'], tone: 'ok' }],
      note: 'Odwrotna kolejność zapisów psuje tę gwarancję.' }] } },
    { naglowek: 'Java Memory Model definiuje happens-before', nowyNaglowek: 'Kiedy zmiana jest widoczna na pewno?', tekst: 'Zasady opisuje model pamięci Javy. Relacja „wydarzyło się wcześniej” (happens-before) łączy:\n- zapis pola `volatile` z jego późniejszym odczytem,\n- wyjście z `synchronized` z wejściem na tę samą blokadę,\n- wszystko przed `start()` z kodem nowego wątku,\n- wszystko w wątku z kodem po jego `join()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Flaga zatrzymania wątku w tle.\n- Aktualne ustawienia podmieniane w całości podczas pracy.\n- Znak życia: czas ostatniej aktywności wątku.\n- Pole z gotowym obiektem, na który czekają inne wątki.' },
    { naglowek: 'Pułapka: volatile NIE rozwiązuje race condition', nowyNaglowek: 'Pułapki', tekst: '- `volatile int count` i `count++` nadal gubi zmiany: to trzy kroki.\n- `volatile List` dotyczy zmiennej, a nie zawartości listy.\n- `println()` w pętli potrafi ukryć błąd, bo ma w środku blokadę.\n- `volatile` tylko dla pól. Zmienne lokalne i `final` go nie przyjmą.\n- `synchronized` przy zapisie, a zwykły odczyt, to za mało.' },
    { naglowek: 'volatile jako (błędne) rozwiązanie race condition', nowyNaglowek: 'Źle: volatile jako licznik', tekst: 'Każdy wątek widzi świeżą wartość, ale dwa mogą odczytać tę samą:', kod: `static volatile int counter = 0;

void increment() {
    counter++; // odczyt, dodanie, zapis: zmiany giną
}` },
    { naglowek: 'Naprawa: AtomicInteger dla operacji złożonych', nowyNaglowek: 'Dobrze: AtomicInteger', tekst: '`AtomicInteger` daje obie rzeczy naraz: widoczność i jeden nierozdzielny krok:', kod: `static final AtomicInteger counter = new AtomicInteger();

void increment() {
    counter.incrementAndGet();
}` },
    { naglowek: 'Kiedy volatile wystarcza, a kiedy potrzeba więcej', nowyNaglowek: 'Kiedy volatile wystarczy?', tekst: 'Gdy nowa wartość nie zależy od starej: `stop = true`, `config = newConfig`.\n\nGdy zależy od starej (`count++`), weź klasę atomową. Gdy kilka pól musi do siebie pasować, weź `synchronized` albo włóż je do jednego niezmiennego obiektu i podmieniaj cały.' },
    { naglowek: 'Podsumowanie', tekst: 'Bez ochrony wątek może nigdy nie zobaczyć cudzej zmiany, najczęściej przez kompilator JIT. `volatile` gwarantuje świeżą wartość i widoczność tego, co zapisano przed nią. Nie zamienia `count++` w jeden krok. Widoczność dają też `synchronized`, klasy atomowe, `start()` i `join()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zatrzymaj wątek flagą volatile. Wątek liczy obroty pętli i na końcu wypisuje, że zauważył zmianę.', hint: 'static volatile boolean running. Main śpi 100 ms i ustawia false.', solution: `static volatile boolean running = true;

` + main(`Thread worker = new Thread(() -> {
    long rounds = 0;
    while (running) rounds++;
    System.out.println("zauważył, obrotów więcej niż 0: " + (rounds > 0));
});
worker.start();
Thread.sleep(100);
running = false;
worker.join();
System.out.println("koniec");`) },
    2: { prompt: 'Zrób to samo bez volatile. Użyj wątku daemon i join(1000), żeby program się skończył, nawet jeśli wątek nie zauważy zmiany.', hint: 'Pusta pętla while (running) { } najczęściej zawiśnie. Wynik zależy od JVM.', solution: `static boolean running = true; // bez volatile

` + main(`Thread worker = new Thread(() -> {
    while (running) { }
});
worker.setDaemon(true); // program zamknie się mimo działającej pętli
worker.start();
Thread.sleep(300); // JIT zdąży przyspieszyć pętlę
running = false;
worker.join(1000);
System.out.println("nadal działa: " + worker.isAlive()); // zwykle true`) },
    3: { prompt: 'Porównaj jednym programem trzy flagi: zwykłą, volatile i AtomicBoolean. Która zatrzyma wątek na pewno?', hint: 'Metoda stops(warunek, zatrzymanie) uruchamia pętlę i zwraca true, gdy wątek skończył w ciągu sekundy.', solution: imp('util.concurrent.atomic.AtomicBoolean') + `static boolean plain = true;
static volatile boolean fresh = true;
static final AtomicBoolean atomic = new AtomicBoolean(true);

static boolean stops(Runnable loop, Runnable stop) throws InterruptedException {
    Thread thread = new Thread(loop);
    thread.setDaemon(true);
    thread.start();
    Thread.sleep(300);
    stop.run();
    thread.join(1000);
    return !thread.isAlive();
}

` + main(`System.out.println("zwykła:        " + stops(() -> { while (plain) { } }, () -> plain = false)); // zwykle false
System.out.println("volatile:      " + stops(() -> { while (fresh) { } }, () -> fresh = false)); // true
System.out.println("AtomicBoolean: " + stops(() -> { while (atomic.get()) { } }, () -> atomic.set(false))); // true`) },
    4: { prompt: 'Zrób wątek z dwiema flagami: paused i stopped. W pauzie nie pracuje, po stopped kończy.', hint: 'W pauzie krótko śpij, żeby nie zajmować rdzenia.', solution: S + `static volatile boolean paused, stopped;
static volatile int steps;

` + main(`Thread worker = new Thread(() -> {
    while (!stopped) {
        if (!paused) steps++; // pisze tylko ten wątek, więc ++ jest bezpieczne
        sleep(5);
    }
});
worker.start();
Thread.sleep(100);
paused = true;
Thread.sleep(50); // niech dokończy bieżący obrót
int before = steps;
Thread.sleep(100);
System.out.println("w pauzie bez zmian: " + (steps == before)); // true
paused = false;
Thread.sleep(100);
System.out.println("po pauzie rośnie: " + (steps > before));     // true
stopped = true;
worker.join();`) },
    5: { prompt: 'Cztery wątki robią counter++ na volatile int, po 200 000 razy. Obok zwiększaj AtomicInteger. Porównaj wyniki.', hint: 'volatile daje świeżą wartość, ale nie łączy trzech kroków.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static volatile int counter;

` + main(`AtomicInteger atomic = new AtomicInteger();
runInThreads(4, () -> {
    for (int i = 0; i < 200_000; i++) {
        counter++;
        atomic.incrementAndGet();
    }
});
System.out.println("volatile: " + counter);      // zwykle mniej niż 800000
System.out.println("atomic:   " + atomic.get()); // 800000`) },
    6: { prompt: 'Wątek co 20 ms sprawdza flagę signal, ale najwyżej 50 razy. Wypisz, czy sygnał przyszedł. Sprawdź oba przypadki.', hint: 'Metoda waitForSignal() zwraca true albo false. Flagę ustaw po 100 ms.', solution: S + `static volatile boolean signal;

static boolean waitForSignal(int attempts) {
    for (int i = 0; i < attempts; i++) {
        if (signal) return true;
        sleep(20);
    }
    return false;
}

` + main(`Thread patient = new Thread(() -> System.out.println("cierpliwy: " + waitForSignal(50)));  // true
Thread hurried = new Thread(() -> System.out.println("niecierpliwy: " + waitForSignal(2))); // false
patient.start();
hurried.start();
Thread.sleep(200);
signal = true;
patient.join();
hurried.join();`) },
    7: { prompt: 'Pokaż, że join(limit) nie zatrzymuje wątku, a dopiero flaga to robi. Wypisz isAlive() przed ustawieniem flagi i po nim.', hint: 'join(100), isAlive(), stop = true, join(), isAlive().', solution: `static volatile boolean stop;

` + main(`Thread worker = new Thread(() -> {
    while (!stop) Thread.onSpinWait(); // podpowiedź: czekam aktywnie
});
worker.start();
worker.join(100);
System.out.println("po limicie: " + worker.isAlive()); // true
stop = true;
worker.join();
System.out.println("po fladze: " + worker.isAlive());  // false`) },
    8: { prompt: 'Zamień flagę volatile na interrupt(). Wątek w pętli śpi po 5 sekund. Która wersja skończy się szybciej?', hint: 'Flaga zostanie sprawdzona dopiero po obudzeniu. interrupt() budzi od razu.', solution: main(`Thread worker = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        try {
            Thread.sleep(5000); // przy samej fladze trzeba by czekać do końca snu
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // zakończ pętlę
        }
    }
    System.out.println("koniec pracy");
});
long start = System.nanoTime();
worker.start();
Thread.sleep(50);
worker.interrupt();
worker.join();
System.out.println("szybciej niż 1 s: " + ((System.nanoTime() - start) / 1_000_000 < 1000)); // true`) },
    9: { prompt: 'Napisz klasę Worker z metodami start(), pause(), resume() i stop(). Pola volatile ukryj w środku. stop() ma poczekać na koniec wątku.', hint: 'Klasa trzyma swój Thread. W stop() ustaw flagę, a potem join().', solution: `static class Worker {
    private volatile boolean paused, stopped;
    private volatile int done;
    private final Thread thread = new Thread(() -> loop(), "robotnik");

    void start() { thread.start(); }
    void pause() { paused = true; }
    void resume() { paused = false; }
    int done() { return done; }

    void stop() throws InterruptedException {
        stopped = true;
        thread.join();
    }

    private void loop() {
        while (!stopped) {
            if (!paused) done++;
            try {
                Thread.sleep(5);
            } catch (InterruptedException e) {
                return;
            }
        }
    }
}

` + main(`Worker worker = new Worker();
worker.start();
Thread.sleep(100);
worker.pause();
Thread.sleep(50);
int before = worker.done();
Thread.sleep(50);
System.out.println("pauza działa: " + (worker.done() == before)); // true
worker.resume();
Thread.sleep(50);
worker.stop();
System.out.println("po wznowieniu więcej: " + (worker.done() > before)); // true`) },
    10: { prompt: 'Sprawdź, jak zmienia się pętla bez volatile, gdy dodasz do niej Thread.sleep(1). Czy to jest naprawa?', hint: 'Zwykle zacznie działać, ale Java niczego tu nie obiecuje.', solution: S + `static boolean empty = true, withSleep = true; // oba bez volatile

` + main(`Thread first = new Thread(() -> {
    while (empty) { }
});
Thread second = new Thread(() -> {
    while (withSleep) sleep(1);
});
for (Thread thread : new Thread[]{first, second}) {
    thread.setDaemon(true);
    thread.start();
}
Thread.sleep(300);
empty = false;
withSleep = false;
first.join(1000);
second.join(1000);
System.out.println("pusta pętla skończyła: " + !first.isAlive());  // zwykle false
System.out.println("ze snem skończyła:     " + !second.isAlive()); // zwykle true
// To przypadek, a nie naprawa. Poprawnie: volatile.`) },
    11: { prompt: 'Zatrzymaj trzy wątki jedną flagą i wypisz, ile obrotów zrobił każdy. Wyniki zapisz do tablicy i odczytaj po join().', hint: 'Każdy wątek ma swoją komórkę. join() sprawia, że main widzi zwykłe zapisy.', solution: `static volatile boolean stop;

` + main(`long[] rounds = new long[3]; // zwykła tablica wystarczy dzięki join()
Thread[] threads = new Thread[3];
for (int i = 0; i < threads.length; i++) {
    int index = i;
    threads[i] = new Thread(() -> {
        long count = 0;
        while (!stop) count++;
        rounds[index] = count;
    });
    threads[i].start();
}
Thread.sleep(100);
stop = true;
for (int i = 0; i < threads.length; i++) {
    threads[i].join();
    System.out.println("wątek " + i + " pracował: " + (rounds[i] > 0));
}`) },
    12: { prompt: 'Zrób pasek postępu: jeden wątek zwiększa progress do 100, a main co 50 ms pokazuje wartość. Czemu progress++ jest tu bezpieczne?', hint: 'Zmienia go tylko jeden wątek. Pozostałe czytają.', solution: S + `static volatile int progress;

` + main(`Thread worker = new Thread(() -> {
    for (int i = 0; i < 100; i++) {
        sleep(2);
        progress++; // jeden piszący, więc nic nie zginie
    }
});
worker.start();
int last = 0;
while (progress < 100) {
    int now = progress;
    if (now < last) System.out.println("cofnęło się"); // nigdy
    last = now;
    System.out.println("postęp " + now + "%");
    Thread.sleep(50);
}
System.out.println("gotowe " + progress + "%");
worker.join();`) },
    13: { prompt: 'Ustawienia to rekord Config(host, port). Podmieniaj cały obiekt w polu volatile i sprawdź, że czytający nigdy nie widzi pomieszanej pary.', hint: 'Czytaj pole raz do zmiennej lokalnej, a potem używaj jej obu pól.', solution: `record Config(String host, int port) {
    boolean matches() {
        return this.equals(new Config("test", 1)) || this.equals(new Config("prod", 2));
    }
}

static volatile Config config = new Config("test", 1);
static volatile boolean stop;

` + main(`int[] bad = new int[1];
Thread reader = new Thread(() -> {
    while (!stop) {
        Config current = config; // jeden odczyt, jedna spójna para
        if (!current.matches()) bad[0]++;
    }
});
reader.start();
for (int i = 0; i < 100_000; i++) {
    config = i % 2 == 0 ? new Config("prod", 2) : new Config("test", 1);
}
stop = true;
reader.join();
System.out.println("pomieszanych par: " + bad[0]); // 0`) },
    14: { prompt: 'Pokaż błąd podwójnego odczytu: config.host() i config.port() z pola volatile w dwóch liniach. Wymuś podmianę między nimi i napraw kod.', hint: 'Odegraj to w jednym wątku: odczyt hosta, podmiana, odczyt portu.', solution: `record Config(String host, int port) { }

static volatile Config config = new Config("test", 1);

` + main(`String host = config.host();
config = new Config("prod", 2); // tu wszedł inny wątek
int port = config.port();
System.out.println("źle: " + host + ":" + port); // test:2, takiej pary nie było

config = new Config("test", 1);
Config current = config;        // raz
config = new Config("prod", 2);
System.out.println("dobrze: " + current.host() + ":" + current.port()); // test:1`, '') },
    15: { prompt: 'Jeden wątek przygotowuje zwykłą tablicę danych i na końcu ustawia flagę ready. Drugi czeka na flagę i czyta dane. Powtórz 1000 razy i sprawdź, że dane są zawsze gotowe.', hint: 'volatile ma być tylko flaga. Zapis danych musi być przed zapisem flagi.', solution: `static class Box {
    int[] data;             // zwykłe pole
    volatile boolean ready; // chroni też to, co zapisano wcześniej
}

` + main(`int bad = 0;
for (int round = 0; round < 1000; round++) {
    Box box = new Box();
    int[] seen = new int[1];
    Thread reader = new Thread(() -> {
        while (!box.ready) Thread.onSpinWait();
        seen[0] = box.data[2];
    });
    reader.start();
    box.data = new int[]{1, 2, 3}; // najpierw dane
    box.ready = true;              // na końcu flaga
    reader.join();
    if (seen[0] != 3) bad++;
}
System.out.println("złych odczytów: " + bad); // 0`) },
    16: { prompt: 'Zatrzymaj wątek bez volatile, używając metod synchronized do odczytu i zapisu flagi. Czemu obie muszą być synchronized?', hint: 'Widoczność działa między wyjściem a wejściem na tę samą blokadę. Sam zapis to połowa.', solution: `static class Switch {
    private boolean on = true; // zwykłe pole, chroni je blokada

    synchronized boolean isOn() {
        return on;
    }

    synchronized void turnOff() {
        on = false;
    }
}

` + main(`Switch power = new Switch();
Thread worker = new Thread(() -> {
    while (power.isOn()) { }
    System.out.println("wyłączony");
});
worker.start();
Thread.sleep(100);
power.turnOff();
worker.join();`) },
    17: { prompt: 'Pole volatile int[] snapshot: pokaż różnicę między podmianą całej tablicy a zmianą jednego elementu. Zrób bezpieczną zmianę elementu.', hint: 'volatile dotyczy zmiennej. Zmień kopię i podstaw ją w całości albo użyj AtomicIntegerArray.', solution: imp('util.Arrays', 'util.concurrent.atomic.AtomicIntegerArray') + `static volatile int[] snapshot = {1, 2, 3};

` + main(`// snapshot[0] = 10;  // zapis elementu nie jest volatile, bez gwarancji widoczności
int[] copy = snapshot.clone();
copy[0] = 10;
snapshot = copy; // zapis pola volatile: inni zobaczą całość
Thread reader = new Thread(() -> System.out.println("suma " + Arrays.stream(snapshot).sum())); // 15
reader.start();
reader.join();

AtomicIntegerArray numbers = new AtomicIntegerArray(new int[]{1, 2, 3});
numbers.set(0, 10); // tu widoczny jest każdy element
System.out.println(numbers);`) },
    18: { prompt: 'Zmierz, po jakim czasie wątek w pętli zauważa zmianę flagi volatile. Powtórz 20 razy i podaj najmniejszy wynik w mikrosekundach.', hint: 'Czas zauważenia zapisz w zwykłym polu i odczytaj po join().', solution: `static volatile boolean flag;
static long noticed;

` + main(`long best = Long.MAX_VALUE;
for (int i = 0; i < 20; i++) {
    flag = false;
    Thread watcher = new Thread(() -> {
        while (!flag) Thread.onSpinWait();
        noticed = System.nanoTime();
    });
    watcher.start();
    Thread.sleep(20);
    long set = System.nanoTime();
    flag = true;
    watcher.join();
    best = Math.min(best, noticed - set);
}
System.out.println("najszybciej: " + best / 1000.0 + " µs"); // zwykle poniżej 1 µs
System.out.println("mniej niż 5 ms: " + (best < 5_000_000)); // true`) },
    19: { prompt: 'Napisz runFor(zadanie, czas): powtarza zadanie w dwóch wątkach przez podany czas, zatrzymuje je flagą i czeka na nie.', hint: 'Zmienna lokalna nie może być volatile. Użyj AtomicBoolean.', solution: imp('util.concurrent.atomic.AtomicBoolean', 'util.concurrent.atomic.LongAdder') + `static void runFor(Runnable task, long millis) throws InterruptedException {
    AtomicBoolean stop = new AtomicBoolean();
    Runnable loop = () -> {
        while (!stop.get()) task.run();
    };
    Thread first = new Thread(loop), second = new Thread(loop);
    first.start();
    second.start();
    Thread.sleep(millis);
    stop.set(true);
    first.join();
    second.join();
}

` + main(`LongAdder count = new LongAdder();
long start = System.nanoTime();
runFor(() -> count.increment(), 200);
long time = (System.nanoTime() - start) / 1_000_000;
System.out.println("trwało około 200 ms: " + (time >= 195 && time < 400));
System.out.println("wykonano: " + (count.sum() > 0));`) },
    20: { prompt: 'Zmień ustawienia w trakcie pracy: wątek co 20 ms zapisuje bieżący tryb, a main w połowie podmienia obiekt Settings. Wypisz kolejność trybów bez powtórzeń.', hint: 'LinkedHashSet zachowa kolejność pierwszych wystąpień.', solution: imp('util.LinkedHashSet', 'util.Set') + S + `record Settings(String mode, int limit) { }

static volatile Settings settings = new Settings("zwykły", 5);

` + main(`Set<Settings> seen = new LinkedHashSet<>();
Thread worker = new Thread(() -> {
    for (int i = 0; i < 10; i++) {
        seen.add(settings);
        sleep(20);
    }
});
worker.start();
Thread.sleep(100);
settings = new Settings("szybki", 10);
worker.join();
System.out.println(seen); // najpierw zwykły z 5, potem szybki z 10`) },
    21: { prompt: 'Zrób klasę StatusMonitor z polem volatile i metodą waitFor(status, limit), która czeka na dany status najwyżej podany czas.', hint: 'Sprawdzaj co 5 ms i licz czas przez nanoTime().', solution: S + `static class StatusMonitor {
    private volatile String status = "czeka";

    void set(String status) {
        this.status = status;
    }

    boolean waitFor(String expected, long millis) {
        long end = System.nanoTime() + millis * 1_000_000;
        while (System.nanoTime() < end) {
            if (status.equals(expected)) return true;
            sleep(5);
        }
        return false;
    }
}

` + main(`StatusMonitor monitor = new StatusMonitor();
Thread worker = new Thread(() -> {
    sleep(100);
    monitor.set("gotowe");
});
worker.start();
System.out.println(monitor.waitFor("gotowe", 20));   // false, za wcześnie
System.out.println(monitor.waitFor("gotowe", 2000)); // true
worker.join();`) },
    22: { prompt: 'Nadawca ustawia pięć wiadomości w polu volatile co 10 ms, a odbiorca czyta co 35 ms. Policz, ile zobaczył. Zamień pole na kolejkę, żeby nic nie zginęło.', hint: 'volatile trzyma tylko ostatnią wartość. LinkedBlockingQueue przechowa wszystkie.', solution: imp('util.LinkedHashSet', 'util.Set', 'util.concurrent.BlockingQueue', 'util.concurrent.LinkedBlockingQueue') + S + `static volatile String latest = "brak";

` + main(`BlockingQueue<String> queue = new LinkedBlockingQueue<>();
Thread sender = new Thread(() -> {
    for (int i = 1; i <= 5; i++) {
        latest = "wiadomość " + i;
        queue.add("wiadomość " + i);
        sleep(10);
    }
});
sender.start();
Set<String> seen = new LinkedHashSet<>();
while (!seen.contains("wiadomość 5")) {
    Thread.sleep(35);
    seen.add(latest);
}
sender.join();
System.out.println("z pola, mniej niż 5: " + (seen.size() < 5)); // true
System.out.println("z kolejki: " + queue.size());                // 5`) },
    23: { prompt: 'Pokaż dane widoczne bez volatile: pole ustawione przed start(), pole final i wynik odczytany po join(). Napisz, która zasada to gwarantuje.', hint: 'start(), final i join() mają własne gwarancje w modelu pamięci Javy.', solution: `static class Limits {
    final int max; // po zakończeniu konstruktora widoczne dla każdego

    Limits(int max) {
        this.max = max;
    }
}

static int before;
static int result;

` + main(`Limits limits = new Limits(42);
before = 8; // przed start()
Thread worker = new Thread(() -> result = limits.max + before);
worker.start(); // wątek widzi wszystko sprzed tej linii
worker.join();  // main widzi wszystko, co zrobił wątek
System.out.println(result); // 50`) },
    24: { prompt: 'Zatrzymaj pięć wątków flagą i zmierz, w ile milisekund skończyły wszystkie. Każdy śpi po 20 ms w obrocie.', hint: 'Najgorszy wątek właśnie zasnął, więc razem około 20 ms, a nie 100.', solution: S + `static volatile boolean stop;

` + main(`Thread[] threads = new Thread[5];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> {
        while (!stop) sleep(20);
    });
    threads[i].start();
}
Thread.sleep(100);
long start = System.nanoTime();
stop = true;
for (Thread thread : threads) thread.join();
long time = (System.nanoTime() - start) / 1_000_000;
System.out.println("szybciej niż 90 ms: " + (time < 90)); // true, kończą równolegle`) },
    25: { prompt: 'Zrób znak życia: wątek co 20 ms zapisuje czas w volatile long. Main sprawdza, czy ostatni znak jest młodszy niż 100 ms, przed zawieszeniem wątku i po nim.', hint: 'Zapisuj System.nanoTime(). Zawieszenie udaj długim snem.', solution: S + `static volatile long lastBeat = System.nanoTime();

static boolean alive() {
    return (System.nanoTime() - lastBeat) / 1_000_000 < 100;
}

` + main(`Thread worker = new Thread(() -> {
    for (int i = 0; i < 10; i++) {
        lastBeat = System.nanoTime();
        sleep(20);
    }
    sleep(400); // udaje zawieszenie
});
worker.start();
Thread.sleep(100);
System.out.println("pracuje: " + alive()); // true
Thread.sleep(350);
System.out.println("pracuje: " + alive() + ", choć isAlive() to " + worker.isAlive()); // false, true
worker.join();`) },
    26: { prompt: 'Utwórz obiekt dopiero przy pierwszym użyciu, bezpiecznie dla wielu wątków: podwójne sprawdzenie z polem volatile. Policz, ile obiektów powstało w 8 wątkach.', hint: 'Sprawdź null, wejdź do synchronized i sprawdź jeszcze raz. Bez volatile ten wzorzec jest błędny.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger CREATED = new AtomicInteger();

static class Database {
    private static volatile Database instance;

    private Database() {
        CREATED.incrementAndGet();
    }

    static Database get() {
        Database current = instance;
        if (current == null) {
            synchronized (Database.class) {
                current = instance;
                if (current == null) instance = current = new Database();
            }
        }
        return current;
    }
}

` + main(`runInThreads(8, () -> Database.get());
System.out.println("obiektów: " + CREATED.get()); // 1`) },
    27: { prompt: 'Zrób to samo bez volatile i bez synchronized: klasa wewnętrzna z polem static final. Pokaż, że obiekt powstaje dopiero przy pierwszym użyciu.', hint: 'JVM wczytuje klasę wewnętrzną dopiero, gdy ktoś jej użyje, i pilnuje, żeby stało się to raz.', solution: RUN + `static class Database {
    private Database() {
        System.out.println("tworzę połączenie"); // tylko raz
    }

    private static class Holder {
        static final Database INSTANCE = new Database();
    }

    static Database get() {
        return Holder.INSTANCE;
    }
}

` + main(`System.out.println("program ruszył");
runInThreads(8, () -> Database.get());
System.out.println("koniec");`) },
    28: { prompt: 'Trzymaj listę w polu volatile i zmieniaj ją przez podmianę na nową, niezmienną. Dwa wątki czytają ją w pętli, main dodaje 100 elementów. Czy polecą wyjątki?', hint: 'List.copyOf() albo Stream.concat(). Czytający dostaje jedną wersję listy i nikt jej nie zmienia.', solution: imp('util.ArrayList', 'util.List', 'util.concurrent.atomic.AtomicInteger') + `static volatile List<Integer> items = List.of();
static volatile boolean stop;

static void add(int item) { // dodaje tylko jeden wątek; przy kilku potrzeba synchronized
    List<Integer> copy = new ArrayList<>(items);
    copy.add(item);
    items = List.copyOf(copy);
}

` + main(`AtomicInteger errors = new AtomicInteger();
Runnable read = () -> {
    while (!stop) {
        int sum = 0;
        try {
            for (int item : items) sum += item;
        } catch (RuntimeException e) {
            errors.incrementAndGet();
        }
    }
};
Thread first = new Thread(read), second = new Thread(read);
first.start();
second.start();
for (int i = 1; i <= 100; i++) add(i);
stop = true;
first.join();
second.join();
System.out.println("elementów " + items.size() + ", wyjątków " + errors.get()); // 100, 0`) },
    29: { prompt: 'Napisz pętlę z trzema powodami zakończenia: flaga stop, limit czasu i przerwanie. Metoda zwraca, który zadziałał. Sprawdź wszystkie trzy.', hint: 'Zwróć enum. Limit czasu licz przez nanoTime().', solution: `enum Reason { FLAG, TIMEOUT, INTERRUPTED }

static volatile boolean stop;

static Reason work(long millis) {
    long end = System.nanoTime() + millis * 1_000_000;
    while (true) {
        if (stop) return Reason.FLAG;
        if (Thread.currentThread().isInterrupted()) return Reason.INTERRUPTED;
        if (System.nanoTime() >= end) return Reason.TIMEOUT;
        Thread.onSpinWait();
    }
}

static Thread start(long millis) {
    Thread thread = new Thread(() -> System.out.println(work(millis)));
    thread.start();
    return thread;
}

` + main(`start(50).join(); // TIMEOUT
Thread second = start(5000);
second.interrupt();
second.join();    // INTERRUPTED
Thread third = start(5000);
stop = true;
third.join();     // FLAG`) },
    30: { prompt: 'Zbierz wszystko w małej usłudze: wątek w tle co 10 ms odświeża Snapshot(numer, tekst) w polu volatile, a trzy wątki go czytają. Sprawdź spójność i zatrzymaj wszystko porządnie.', hint: 'Rekord podmieniaj w całości. Najpierw zatrzymaj czytających, potem usługę.', solution: imp('util.concurrent.atomic.AtomicInteger') + `record Snapshot(int number, String text) { }

static class Service {
    private volatile Snapshot current = new Snapshot(0, "wersja 0");
    private final Thread thread = new Thread(() -> refresh(), "odświeżanie");

    void start() { thread.start(); }
    Snapshot get() { return current; }

    void stop() throws InterruptedException {
        thread.interrupt();
        thread.join();
    }

    private void refresh() {
        try {
            for (int i = 1; ; i++) {
                current = new Snapshot(i, "wersja " + i);
                Thread.sleep(10);
            }
        } catch (InterruptedException e) {
            System.out.println("usługa zatrzymana");
        }
    }
}

` + main(`Service service = new Service();
AtomicInteger bad = new AtomicInteger();
Thread[] readers = new Thread[3];
service.start();
for (int i = 0; i < readers.length; i++) {
    readers[i] = new Thread(() -> {
        for (int j = 0; j < 100_000; j++) {
            Snapshot snapshot = service.get();
            if (!snapshot.text().equals("wersja " + snapshot.number())) bad.incrementAndGet();
        }
    });
    readers[i].start();
}
for (Thread reader : readers) reader.join();
service.stop();
System.out.println("niespójnych odczytów: " + bad.get()); // 0`) },
  },
  quiz: {
    1: Q('A', 'Na czym polega problem widoczności?', ['Wątek może nie zobaczyć zmiany zrobionej przez inny', 'Dwa wątki piszą na konsolę naraz', 'Zmienna ma za długą nazwę', 'Pole jest prywatne'], 'Zapis się udał, ale czytający wątek dalej używa starej wartości.'),
    2: Q('D', 'Pisze jeden wątek, a czyta drugi. Czy coś może pójść źle?', ['Nie, piszący jest jeden', 'Nie, odczyt zawsze jest świeży', 'Tak, odczyt zepsuje zapis', 'Tak, czytający może widzieć starą wartość'], 'Nie ma nadpisywania jak przy wyścigu. Brakuje gwarancji, że zmiana dotrze.'),
    3: Q('A', 'Czemu pętla while (running) { } bez volatile może nigdy się nie skończyć?', ['JIT może odczytać pole tylko raz', 'Pole znika z pamięci', 'main nie może zmieniać pól wątku', 'Pętla blokuje każdy zapis do tego pola'], 'Kompilator nie widzi w pętli żadnej zmiany pola, więc uznaje kolejne odczyty za zbędne.'),
    4: Q('D', 'Co gwarantuje volatile przy polu?', ['Że pole się nie zmieni', 'Że tylko jeden wątek naraz czyta to pole', 'Że ++ jest jednym krokiem', 'Że odczyt da ostatnio zapisaną wartość'], 'Działa też na to, co zapisano przed tym polem.'),
    5: Q('C', 'Czy volatile int count naprawi count++ w kilku wątkach?', ['Tak, zawsze', 'Tak, dla dwóch wątków', 'Nie, to nadal trzy kroki', 'Nie, volatile działa tylko dla boolean'], 'Dwa wątki mogą odczytać tę samą świeżą wartość. Użyj AtomicInteger.'),
    6: Q('A', 'Co opisuje model pamięci Javy (JMM)?', ['Kiedy zmiana jednego wątku jest widoczna w drugim', 'Ile pamięci dostanie program', 'Jak działa garbage collector', 'Gdzie leżą pliki klas'], 'To zbiór zasad, na których opierają się volatile, synchronized, start() i join().'),
    7: Q('D', 'Co, oprócz volatile, daje widoczność zmian?', ['Dłuższa nazwa pola', 'Wyższy priorytet', 'Słowo private', 'synchronized przy odczycie i zapisie'], 'Obie strony muszą używać tej samej blokady.'),
    8: Q('B', 'Pole ustawiono przed thread.start(). Czy nowy wątek je zobaczy bez volatile?', ['Nie, nigdy go nie zobaczy', 'Tak, start() to gwarantuje', 'Tylko czasem', 'Tylko gdy jest static'], 'Dotyczy to wartości sprzed start(). Późniejsze zmiany wymagają już ochrony.'),
    9: Q('A', 'Czemu w pokazie bez volatile wątek jest daemon?', ['Żeby program się zamknął mimo wiszącej pętli', 'Żeby pętla była szybsza', 'Żeby zobaczył zmianę flagi', 'Żeby działał na innym rdzeniu'], 'Zwykły wątek w pętli bez końca nie pozwoliłby JVM się zakończyć.'),
    10: Q('B', 'config = new Config("prod", 2) do pola volatile. Co zobaczy czytający?', ['Host z nowego obiektu, port ze starego', 'Cały stary albo cały nowy obiekt', 'null w trakcie podmiany', 'Zawsze tylko nowy'], 'Podmiana odnośnika to jeden krok. Warunek: pole czytasz raz do zmiennej lokalnej.'),
    11: Q('D', 'Program bez volatile działa dobrze w trybie debug, a zawisa na serwerze. Czemu?', ['Serwer ma inną składnię Javy', 'Debugger dopisuje volatile', 'Na serwerze flagi nie działają', 'JIT przyspieszył pętlę dopiero w długo działającym programie'], 'W debuggerze lub przy krótkim teście kod często nie zostaje tak zoptymalizowany.'),
    12: Q('A', 'Co wypisze:', ['koniec', 'nic, program zawiśnie', 'false', 'true'], 'Flaga jest volatile, więc pętla zobaczy zmianę.', M('static volatile boolean running = true;', 'Thread worker = new Thread(() -> {\n    while (running) { }\n    System.out.println("koniec");\n});\nworker.start();\nThread.sleep(100);\nrunning = false;\nworker.join();')),
    13: Q('C', 'Który zapis pola jest poprawny?', ['final volatile int x = 1;', 'volatile void x;', 'private volatile int x;', 'int volatile() x;'], 'final i volatile się wykluczają: pole, które się nie zmienia, nie potrzebuje odświeżania.'),
    14: Q('B', 'W metodzie piszesz volatile boolean stop = false; Co się stanie?', ['Zadziała', 'Kod się nie skompiluje', 'Stanie się polem', 'Będzie działać tylko w main'], 'volatile dotyczy pól. W metodzie użyj AtomicBoolean.'),
    15: Q('B', 'data = "x"; ready = true; Tylko ready jest volatile. Drugi wątek widzi ready == true. Co z data?', ['Może widzieć null', 'Na pewno widzi "x"', 'Musi poczekać sekundę', 'Dostanie wyjątek'], 'Zapis volatile pokazuje też wszystko, co wątek zapisał przed nim.'),
    16: Q('C', 'ready = true; data = "x"; w tej kolejności. Co może zobaczyć drugi wątek po if (ready)?', ['Zawsze "x"', 'Zawsze wyjątek', 'Jeszcze null', 'ready równe false'], 'Flaga ogłasza gotowość za wcześnie. Ustaw ją na samym końcu.'),
    17: Q('C', 'volatile List<String> list i list.add("a") z kilku wątków. Czy jest bezpiecznie?', ['Tak, lista jest volatile', 'Tak, add() to jeden krok', 'Nie, volatile dotyczy tylko zmiennej', 'Nie, listy nigdy nie mogą być volatile'], 'Zawartość ArrayList nadal jest bez ochrony. Użyj listy dla wielu wątków albo podmieniaj całą.'),
    18: Q('B', 'Która zmiana jest bezpieczna przy volatile i wielu piszących?', ['count++', 'stop = true', 'total += 5', 'max = Math.max(max, x)'], 'Nowa wartość nie zależy od starej. W pozostałych najpierw trzeba odczytać pole.'),
    19: Q('B', 'volatile int progress zwiększa tylko jeden wątek, a inne czytają. Czy progress++ jest w porządku?', ['Nie, nigdy', 'Tak, bo piszący jest jeden', 'Tak, bo volatile łączy kroki', 'Nie, odczyty go zepsują'], 'Zmiany giną tylko wtedy, gdy piszą co najmniej dwa wątki.'),
    20: Q('B', 'Dodano println() do pętli i nagle widzi ona zmianę flagi. Czemu?', ['println() ustawia flagę', 'println() ma w środku blokadę i zmienia optymalizację', 'Konsola odświeża pola', 'To zamienia pole na volatile'], 'To szczęśliwy skutek uboczny. Po usunięciu wydruku błąd wróci.'),
    21: Q('D', 'Pętla while (running) Thread.sleep(1) bez volatile zwykle działa. Czy można tak zostawić?', ['Tak, sleep() odświeża pola', 'Tak, jeśli czas jest krótki', 'Nie, bo sleep() blokuje zapis', 'Nie, Java tego nie obiecuje'], 'Specyfikacja mówi wprost, że sleep() nie daje widoczności. Dopisz volatile.'),
    22: Q('A', 'Co main zobaczy po worker.join() w zwykłym polu ustawionym przez worker?', ['Na pewno nową wartość', 'Może starą', 'Zawsze null', 'Losową'], 'join() gwarantuje widoczność wszystkiego, co zrobił zakończony wątek.'),
    23: Q('C', 'Zapis jest w synchronized, a odczyt zwykły. Czy odczyt zobaczy zmianę?', ['Tak, zapis wystarczy', 'Tak, po wyjściu z bloku', 'Nie ma takiej gwarancji', 'Nie, kod się nie skompiluje'], 'Czytający też musi wejść na tę samą blokadę albo pole musi być volatile.'),
    24: Q('A', 'Jeden wątek używa synchronized (a), drugi synchronized (b). Czy zobaczą swoje zmiany na pewno?', ['Nie, blokady są różne', 'Tak, oba są w synchronized', 'Tak, jeśli działają po kolei', 'Nie, synchronized nie daje widoczności'], 'Gwarancja działa tylko między blokami na tym samym obiekcie.'),
    25: Q('A', 'Flaga volatile, ale wątek śpi po minucie w każdym obrocie. Kiedy się zatrzyma?', ['Nawet po minucie, gdy się obudzi', 'Od razu, zmiana flagi go budzi', 'Nigdy', 'Po sekundzie'], 'Flagę sprawdza dopiero po śnie. Od razu budzi interrupt().'),
    26: Q('C', 'Co wypisze:', ['0', 'różnie', '5', 'nic'], 'Pole ustawiono przed start(), więc wątek na pewno je widzi.', M('static int value = 0;', 'value = 5;\nThread thread = new Thread(() -> System.out.println(value));\nthread.start();\nthread.join();')),
    27: Q('C', 'Co jest częstszym powodem zawieszonej pętli z flagą bez volatile?', ['Zepsuta pamięć', 'Zbyt wolny dysk', 'Optymalizacja kompilatora JIT', 'Za mało rdzeni'], 'Procesory same uzgadniają pamięć podręczną między rdzeniami. Pętla w ogóle nie czyta już pola.'),
    28: Q('A', 'Czy volatile może przydać się na komputerze z jednym rdzeniem?', ['Tak, JIT działa tak samo', 'Nie, jest jedna pamięć', 'Tak, bo dodaje drugi rdzeń', 'Nie, kod się nie skompiluje'], 'Zbędne odczyty usuwa kompilator, niezależnie od liczby rdzeni.'),
    29: Q('C', 'String host = config.host(); int port = config.port(); config jest volatile. Co może się stać?', ['Nic, volatile chroni obie linie', 'port będzie zerem', 'Dane mogą pochodzić z dwóch różnych obiektów', 'config zmieni się w null'], 'Między liniami ktoś mógł podmienić obiekt. Najpierw: Config c = config.'),
    30: Q('C', 'Co jest najlepsze na ustawienia zmieniane w trakcie pracy?', ['Osobne pola volatile: host, port, limit', 'Zwykła HashMap', 'Jeden niezmienny obiekt w polu volatile', 'Plik czytany przy każdym użyciu'], 'Czytający dostaje pasujący komplet. Osobne pola mogłyby się pomieszać.'),
    31: Q('D', 'Co jest potrzebne, żeby wzorzec z podwójnym sprawdzeniem null był poprawny?', ['Pole final', 'Dwa bloki synchronized', 'sleep() w środku', 'Pole volatile'], 'Bez tego inny wątek mógłby dostać obiekt, którego pól jeszcze nie widzi.'),
    32: Q('A', 'Jaki jest prostszy sposób na jeden obiekt tworzony przy pierwszym użyciu?', ['static final w klasie wewnętrznej', 'Trzy sprawdzenia null', 'Zwykłe pole i if', 'volatile i sleep()'], 'JVM wczytuje klasę raz i dopiero wtedy, gdy ktoś jej użyje.'),
    33: Q('B', 'Czym AtomicBoolean różni się od volatile boolean?', ['Nie daje widoczności', 'Ma też compareAndSet()', 'Działa tylko w main', 'Nie można go zmienić na false'], 'Możesz sprawdzić i ustawić w jednym kroku, np. „zamknij tylko raz”.'),
    34: Q('D', 'Dwa wątki robią if (!closed) { closed = true; release(); }, a closed jest volatile. Co może się stać?', ['Nic złego', 'closed wróci do false', 'release() nie wykona się ani razu', 'release() wykona się dwa razy'], 'Oba zobaczyły false. Użyj closed.compareAndSet(false, true).'),
    35: Q('D', 'Co wypisze:', ['true true', 'false true', 'false false', 'true false'], 'Zmiana z false na true udaje się tylko pierwszemu wywołaniu.', M('', 'var closed = new java.util.concurrent.atomic.AtomicBoolean();\nboolean first = closed.compareAndSet(false, true);\nboolean second = closed.compareAndSet(false, true);\nSystem.out.println(first + " " + second);')),
    36: Q('D', 'Pole volatile long zamiast long. Co dodatkowo dostajesz?', ['Większy zakres liczb', 'Szybszy zapis', 'Zapis na dysk', 'Pewność, że nie odczytasz połowy zapisu'], 'Specyfikacja pozwala zapisać zwykły long i double w dwóch częściach.'),
    37: Q('B', 'Czy volatile spowalnia program?', ['Tak, wielokrotnie', 'Odczyt prawie nic nie kosztuje, zapis trochę więcej', 'Nie, przyspiesza', 'Tak, zatrzymuje inne wątki'], 'Nie używaj go „na wszelki wypadek”, ale też nie bój się go przy fladze.'),
    38: Q('B', 'Czy dopisanie volatile do wszystkich pól naprawi klasę dla wielu wątków?', ['Tak, zawsze', 'Nie, operacje z kilku kroków nadal są zagrożone', 'Tak, jeśli pola są prywatne', 'Nie, w klasie może być tylko jedno pole volatile'], 'Zacznij od pytania, które dane są wspólne i co musi być całością.'),
    39: Q('D', 'Pole final ustawione w konstruktorze. Czy inne wątki zobaczą je bez volatile?', ['Nie', 'Tylko klasy w tym samym pakiecie', 'Dopiero po sekundzie', 'Tak, gdy konstruktor się skończył'], 'To kolejny powód, by używać pól final i rekordów.'),
    40: Q('D', 'Konstruktor robi listeners.add(this), a dopiero potem ustawia pola final. Co grozi?', ['Nic', 'Kod się nie skompiluje', 'Lista się zepsuje', 'Inny wątek zobaczy niegotowy obiekt'], 'Nie oddawaj this na zewnątrz, zanim konstruktor się skończy.'),
    41: Q('C', 'Co znaczy „happens-before”?', ['Wątek ma wyższy priorytet', 'Kod jest wyżej w pliku', 'Skutki pierwszej operacji są widoczne w drugiej', 'Pierwsza operacja jest szybsza'], 'Chodzi o gwarancję widoczności, a nie o zegar.'),
    42: Q('A', 'Wątek A zapisał pole o 12:00:00, B odczytał je o 12:00:01 bez żadnej ochrony. Czy na pewno widzi nową wartość?', ['Nie, upływ czasu nic nie gwarantuje', 'Tak, minęła sekunda', 'Tak, bo zapis się skończył', 'Nie, bo odczyt trwa zwykle minutę'], 'Potrzebny jest volatile, synchronized, start(), join() lub podobna zasada.'),
    43: Q('C', 'Czy kompilator może zmienić kolejność data = 1; other = 2; ?', ['Nigdy', 'Tak, ale tylko w main', 'Tak, jeśli ten sam wątek nie zauważy różnicy', 'Nie, bo linie mają numery'], 'Inny wątek może zauważyć. Dlatego flaga gotowości musi być volatile.'),
    44: Q('D', 'Co wypisze:', ['test:1', 'prod:2', 'prod:1', 'test:2'], 'Pole odczytano dwa razy, a między odczytami zmienił się obiekt.', M('record Config(String host, int port) { }\n\nstatic volatile Config config = new Config("test", 1);', 'String host = config.host();\nconfig = new Config("prod", 2);\nint port = config.port();\nSystem.out.println(host + ":" + port);')),
    45: Q('D', 'volatile int[] data i data[0] = 5. Czy inne wątki na pewno zobaczą 5?', ['Tak, tablica jest volatile', 'Tak, ale tylko pierwszy element', 'Nie, tablic nie da się współdzielić między wątkami', 'Nie, volatile dotyczy tylko zmiennej data'], 'Podstaw całą nową tablicę albo użyj AtomicIntegerArray.'),
    46: Q('A', 'volatile String latest zmienia się 100 razy na sekundę, a wątek czyta co sekundę. Ile wartości zobaczy?', ['Około jednej na sekundę', 'Wszystkie 100', 'Żadnej', 'Dwie naraz'], 'Pole trzyma tylko ostatnią wartość. Gdy liczy się każda, użyj kolejki.'),
    47: Q('A', 'Potrzebujesz przekazać każde zamówienie do drugiego wątku. Co wybrać?', ['BlockingQueue', 'volatile Order last', 'Zwykłe pole Order', 'volatile int number'], 'Kolejka przechowa wszystkie i sama zadba o widoczność.'),
    48: Q('D', 'Włożono obiekt do ConcurrentHashMap w wątku A. Czy B po get() zobaczy jego pola?', ['Nie, pola muszą być volatile', 'Tylko klucz', 'Tylko gdy B czekał z odczytem sekundę', 'Tak, zapisane przed włożeniem'], 'Kolekcje z java.util.concurrent dają taką gwarancję. Późniejsze zmiany pól już nie są objęte.'),
    49: Q('C', 'Zadanie w puli czyta pole ustawione tuż przed pool.submit(). Czy widzi nową wartość?', ['Nie', 'Czasem', 'Tak, submit() daje taką gwarancję', 'Tylko gdy pula ma dokładnie jeden wątek'], 'Tak samo future.get() pokazuje wszystko, co zrobiło zadanie.'),
    50: Q('B', 'Czemu flaga powinna być prywatna, z metodą stop()?', ['Publiczne pola nigdy nie mogą być volatile', 'Nikt nie zmieni jej przez przypadek na true', 'Metoda działa szybciej', 'Inaczej nie da się jej odczytać'], 'Łatwiej też później zamienić flagę na interrupt() bez zmian w innych klasach.'),
    51: Q('A', 'Pętla while (!ready) { } z volatile. Działa, ale co jest w niej złego?', ['Zajmuje cały rdzeń podczas czekania', 'Może nie zobaczyć zmiany', 'Zablokuje zapis do ready', 'Skończy się za wcześnie'], 'Do dłuższego czekania użyj CountDownLatch albo kolejki.'),
    52: Q('D', 'Co wypisze:', ['0', 'różnie', 'nic', '7'], 'Po join() main na pewno widzi zapis zrobiony w wątku.', M('static int result = 0;', 'Thread thread = new Thread(() -> result = 7);\nthread.start();\nthread.join();\nSystem.out.println(result);')),
    53: Q('A', 'Która sytuacja to problem widoczności, a nie wyścig?', ['Jeden wątek pisze, drugi widzi stare', 'Dwa wątki robią ++ i ginie zmiana', 'Sprzedano ten sam bilet dwóm osobom naraz', 'Dwa wątki zakleszczyły się'], 'Przy wyścigu piszą co najmniej dwa wątki albo działanie opiera się na starym sprawdzeniu.'),
    54: Q('C', 'Co daje synchronized, czego nie daje volatile?', ['Widoczność zmian', 'Szybszy odczyt', 'Kilka kroków jako jedną całość', 'Możliwość zapisu'], 'Widoczność dają oba. Blokada dodatkowo wpuszcza jeden wątek naraz.'),
    55: Q('A', 'Co daje volatile, czego nie daje synchronized?', ['Brak czekania na blokadę', 'Widoczność zmian', 'Bezpieczne count++', 'Ochronę kilku pól jednocześnie'], 'Żaden wątek nie stoi w kolejce, więc nie grozi też zakleszczenie.'),
    56: Q('C', 'min i max w dwóch polach volatile muszą spełniać min <= max. Wątek zmienia je po kolei. Co grozi?', ['Nic, oba są volatile', 'Pola zamienią się miejscami', 'Czytający trafi na chwilę, gdy warunek nie zachodzi', 'Kod się nie skompiluje'], 'Włóż oba do jednego rekordu Range i podmieniaj cały.'),
    57: Q('D', 'Test 1000 razy sprawdza pole bez volatile i zawsze jest dobrze. Czy pole jest poprawne?', ['Tak', 'Tak, i to na każdym komputerze', 'Nie, za 1001. razem zawsze się nie uda', 'Nie wiadomo, test tego nie dowodzi'], 'Inna wersja JVM lub procesor może zachować się inaczej. Liczą się zasady.'),
    58: Q('D', 'Kto zyska na volatile w tym kodzie: jeden wątek main, bez innych wątków?', ['Main będzie szybszy', 'Pętle będą krótsze', 'Pole zajmie mniej pamięci', 'Nikt, widoczność jest potrzebna tylko między wątkami'], 'Wątek zawsze widzi własne zapisy, więc jeden wątek nie ma tego problemu.'),
    59: Q('B', 'Co wypisze:', ['0', '3', 'różnie', 'nic'], 'Flaga volatile jest ustawiona po danych, więc wątek widzi gotową wartość.', M('static int data = 0;\nstatic volatile boolean ready = false;', 'Thread reader = new Thread(() -> {\n    while (!ready) { }\n    System.out.println(data);\n});\nreader.start();\ndata = 3;\nready = true;\nreader.join();')),
    60: Q('B', 'W kodzie wyżej usunięto volatile przy ready. Co może się stać?', ['Kod się nie skompiluje', 'Pętla bez końca albo wydruk 0', 'Zawsze wypisze 3', 'Zawsze poleci NullPointerException'], 'Znikają obie gwarancje: świeża flaga i widoczne dane.'),
    61: Q('B', 'A ustawia data = 3 już po ready = true (volatile). B widzi ready. Czy zobaczy 3?', ['Tak, zawsze', 'Nie ma takiej pewności', 'Nie, nigdy', 'Tak, ale po sleep()'], 'Gwarancja obejmuje to, co zapisano przed flagą, a nie po niej.'),
    62: Q('A', 'Usługa ma metodę isHealthy() czytającą volatile long lastBeat. Do czego to służy?', ['Do wykrycia, że wątek dawno nie dał znaku życia', 'Do budzenia uśpionego wątku', 'Do liczenia czasu systemowego', 'Do zmiany priorytetu wątku'], 'isAlive() powie true nawet o wątku, który utknął. Znak życia powie więcej.'),
    63: Q('D', 'Który typ może mieć pole volatile?', ['Tylko boolean', 'Tylko typy proste', 'Tylko int i long', 'Każdy'], 'Dla obiektów dotyczy samego odnośnika, a nie ich wnętrza.'),
    64: Q('C', 'private volatile Order order; a kod robi order.setStatus("OK"). Czy inni na pewno zobaczą status?', ['Tak, order jest volatile', 'Tak, jeśli status to String', 'Nie, zapisano pole innego obiektu', 'Nie, setter to zbyt długa operacja'], 'Nie było zapisu do order. Utwórz nowy obiekt ze zmienionym statusem i podstaw go.'),
    65: Q('D', 'Która para jest dobrana dobrze?', ['Licznik wielu wątków: volatile', 'Flaga stop: zwykłe pole', 'Lista zmieniana przez wątki: volatile List', 'Flaga stop: volatile'], 'Licznik potrzebuje AtomicInteger, a lista kolekcji dla wielu wątków.'),
    66: Q('B', 'Wątek ma stop = true, ale nie zareagował, bo czeka na queue.take(). Co zrobić?', ['Dodać drugie volatile', 'Użyć interrupt() albo włożyć znak końca do kolejki', 'Zwiększyć priorytet', 'Ustawić stop dwa razy'], 'Wątek nie sprawdza flagi, dopóki stoi na take().'),
    67: Q('D', 'Dlaczego problem widoczności trudno znaleźć w testach?', ['Testy wyłączają pola', 'JUnit dopisuje volatile', 'Test zawsze działa na jednym rdzeniu', 'JIT optymalizuje dopiero często wykonywany kod'], 'Krótki test kończy się, zanim błąd ma szansę się pokazać.'),
    68: Q('B', 'Co pokaże przegląd kodu przy polu bez volatile, które jeden wątek zmienia, a drugi czyta w pętli?', ['Styl nazewnictwa', 'Brak gwarancji widoczności', 'Zbyt długą metodę w klasie', 'Wyciek pamięci'], 'To jeden z najłatwiejszych do zauważenia błędów z wątkami.'),
    69: Q('D', 'Co wypisze:', ['mniej niż 1000', 'różnie', '0', '1000'], 'Pole zwiększa tylko jeden wątek, a main czyta po join().', M('static volatile int count = 0;', 'Thread thread = new Thread(() -> {\n    for (int i = 0; i < 1000; i++) count++;\n});\nthread.start();\nthread.join();\nSystem.out.println(count);')),
    70: Q('C', 'Pole Map w volatile. Jak dodać wpis bez blokady dla czytających?', ['map.put(k, v)', 'map.clear() i put()', 'Skopiować mapę, dodać i podstawić kopię', 'Oznaczyć klucz jako volatile'], 'Dobre, gdy zmian jest mało, a odczytów dużo. Przy kilku piszących potrzebna jest jeszcze blokada zapisu.'),
    71: Q('B', 'Dwa wątki naraz robią: kopia listy, dodanie, podstawienie do pola volatile. Co może się stać?', ['Nic, to bezpieczny wzorzec', 'Jeden z elementów zginie', 'Lista się zablokuje', 'Poleci wyjątek przy odczycie'], 'To znowu odczyt, zmiana i zapis. CopyOnWriteArrayList robi to z blokadą.'),
    72: Q('A', 'Kiedy CopyOnWriteArrayList jest dobrym wyborem?', ['Wiele odczytów, rzadkie zmiany', 'Tysiące zmian na sekundę', 'Gdy lista ma milion elementów i ciągle rośnie', 'Gdy jest tylko jeden wątek'], 'Każda zmiana kopiuje całą listę, więc przy częstych zmianach jest kosztowna.'),
    73: Q('C', 'Czy oznaczenie metody jako volatile ma sens?', ['Tak, działa szybciej', 'Tak, działa jak synchronized', 'Nie, kod się nie skompiluje', 'Nie, ale jest dozwolone'], 'To słowo tylko dla pól. Metody chroni synchronized.'),
    74: Q('C', 'static boolean stop bez volatile. Czy static pomaga w widoczności?', ['Tak, static jest wspólne', 'Tak, jeśli klasa jest publiczna', 'Nie, static mówi tylko, że pole jest jedno', 'Nie, static zabrania odczytu'], 'Wspólne pole i widoczna zmiana to dwie różne sprawy.'),
    75: Q('C', 'Co jest prawdą o Thread.onSpinWait() w pętli czekającej?', ['Usypia wątek na sekundę', 'Zastępuje volatile', 'Podpowiada procesorowi, że to aktywne czekanie', 'Kończy pętlę'], 'Pętla nadal zajmuje rdzeń. Pole nadal musi być volatile.'),
    76: Q('C', 'Kiedy aktywne czekanie w pętli ma sens?', ['Przy czekaniu na użytkownika', 'Przy pobieraniu pliku', 'Gdy czeka się bardzo krótko', 'Zawsze, bo jest najprostsze'], 'W zwykłym kodzie wybieraj metody, które usypiają wątek.'),
    77: Q('D', 'Co wypisze:', ['[a]', '[]', 'błąd', '[a, b]'], 'Zmienna current wskazuje starą listę, a pole już nową. Wypisujemy pole.', M('static volatile List<String> list = List.of("a");', 'List<String> current = list;\nList<String> copy = new ArrayList<>(current);\ncopy.add("b");\nlist = List.copyOf(copy);\nSystem.out.println(list);')),
    78: Q('B', 'Czytający pobrał listę do zmiennej lokalnej, a chwilę później pole podmieniono. Co widzi?', ['Nową listę', 'Starą, ale całą i spójną', 'Pół starej, pół nowej listy', 'null'], 'To zwykle w porządku. Następny odczyt pola da już nową wersję.'),
    79: Q('C', 'Flagę ustawia przycisk w oknie, a czyta ją wątek w tle. Czego potrzebuje pole?', ['static', 'final', 'volatile', 'public'], 'To typowe „jeden pisze, drugi czyta” między wątkiem okna a wątkiem pracy.'),
    80: Q('A', 'Po co flaga stop, skoro jest interrupt()?', ['Dobra, gdy wątek nie śpi i sam często sprawdza', 'Budzi z sleep()', 'Działa bez udziału wątku', 'Jest wymagana przez Javę'], 'interrupt() budzi też z czekania, dlatego zwykle jest lepszym wyborem.'),
    81: Q('B', 'Ile wątków może naraz czytać pole volatile?', ['Jeden', 'Dowolnie wiele', 'Tyle, ile rdzeni', 'Dwa'], 'Nie ma blokady, więc nikt na nikogo nie czeka.'),
    82: Q('D', 'Pole double price zmienia wątek A, czyta B. Bez volatile. Co jest możliwe?', ['Tylko opóźnienie o sekundę', 'Wyjątek arytmetyczny', 'Zaokrąglenie do int', 'Stara wartość, a w teorii nawet połowa zapisu'], 'volatile usuwa oba kłopoty: starość i podział zapisu.'),
    83: Q('D', 'Czy wątek zobaczy własny zapis zwykłego pola?', ['Nie, dopiero po join()', 'Tylko z volatile', 'Po chwili', 'Zawsze'], 'W obrębie jednego wątku wszystko działa tak, jak napisano.'),
    84: Q('A', 'Co wypisze:', ['false', 'true', 'nic', 'null'], 'compareAndSet() oczekiwało false, a wartość to już true, więc nic nie zmieniło.', M('', 'var flag = new java.util.concurrent.atomic.AtomicBoolean(true);\nSystem.out.println(flag.compareAndSet(false, true));')),
    85: Q('A', 'Zmiana ustawień ma działać od następnego zadania, a nie w środku bieżącego. Jak to zrobić?', ['Pobrać ustawienia raz na początku zadania', 'Czytać pole volatile w każdej linii', 'Usunąć volatile', 'Uśpić zadanie na czas zmiany ustawień'], 'Zadanie pracuje wtedy na jednym spójnym zestawie do końca.'),
    86: Q('A', 'Kto powinien ustawiać lastBeat, znak życia wątku?', ['Sam wątek, przy każdym obrocie pracy', 'Wątek, który go sprawdza', 'Garbage collector', 'System operacyjny'], 'Gdyby ustawiał go ktoś inny, nie mówiłby nic o tym, czy praca idzie.'),
    87: Q('B', 'Pole ma być czytane i zmieniane przez kilka wątków, zawsze parą odczyt + zapis. Co wybrać?', ['volatile', 'Klasę atomową lub synchronized', 'final', 'Zwykłe pole'], 'Potrzebna jest całość z kilku kroków, a nie tylko świeża wartość.'),
    88: Q('B', 'Co się stanie: volatile boolean ready; i nikt nie ustawia wartości na starcie?', ['Kod się nie skompiluje', 'Pole ma wartość false', 'Pole ma wartość null', 'Wartość jest losowa'], 'Pola dostają wartość domyślną: false, 0 lub null.'),
    89: Q('C', 'Czy volatile gwarantuje, że zmianę zobaczą „natychmiast” inne wątki?', ['Tak, zatrzymuje je na chwilę', 'Tak, wysyła im sygnał', 'Zobaczą ją przy najbliższym odczycie pola', 'Nie, dopiero po sekundzie'], 'Nikt nie jest powiadamiany. Wątek, który nie czyta pola, nic nie zauważy.'),
    90: Q('A', 'Co powiadomi czekający wątek bez ciągłego sprawdzania pola?', ['CountDownLatch', 'volatile', 'final', 'getState()'], 'await() usypia wątek, a countDown() go budzi i daje też widoczność.'),
    91: Q('A', 'Zadeklarowano volatile, ale wątek ma kopię: boolean run = running; while (run) { }. Co się stanie?', ['Pętla nie zobaczy zmiany', 'Kopia też jest volatile', 'Kod się nie skompiluje', 'Pętla skończy się po jednym obrocie'], 'Zmienna lokalna została ustawiona raz. W warunku czytaj pole.'),
    92: Q('B', 'Co wypisze:', ['0', '42', 'różnie', 'null'], 'Pole final jest ustawione w konstruktorze, a wątek ruszył po nim.', M('record Limits(int max) { }', 'Limits limits = new Limits(42);\nThread thread = new Thread(() -> System.out.println(limits.max()));\nthread.start();\nthread.join();')),
    93: Q('C', 'Klasa ma pole volatile int stock i metodę: if (stock > 0) stock--. Kilka wątków. Czy jest dobrze?', ['Tak, stock jest świeży', 'Tak, warunek chroni', 'Nie, sprawdzenie i zmiana to osobne kroki', 'Nie, volatile zabrania --'], 'Świeża wartość może się zmienić tuż po sprawdzeniu.'),
    94: Q('C', 'Czemu nie należy polegać na „u mnie bez volatile działa”?', ['Bo Java usunie to pole', 'Bo kompilator zgłosi błąd', 'Bo inna wersja JVM może zoptymalizować inaczej', 'Bo działa to tylko w nocy'], 'Zachowanie bez gwarancji może się zmienić po zwykłej aktualizacji.'),
    95: Q('D', 'Która z tych operacji nie daje widoczności między wątkami?', ['thread.join()', 'Wejście do synchronized na tej samej blokadzie', 'queue.put() i queue.take()', 'Thread.sleep()'], 'Sen tylko wstrzymuje wątek. Nie zmusza go do ponownego odczytu pola.'),
    96: Q('B', 'Dwie flagi volatile: paused i stopped. Wątek w pauzie nie sprawdza stopped. Co się stanie po stopped = true?', ['Skończy od razu', 'Będzie stał w pauzie bez końca', 'Wznowi pracę', 'Poleci wyjątek'], 'W pętli pauzy też sprawdzaj stopped.'),
    97: Q('C', 'Która zasada pomaga unikać problemów z widocznością?', ['Więcej wątków', 'Więcej pól static', 'Mniej danych zmienianych wspólnie', 'Dłuższe sleep()'], 'Obiekty niezmienne i kolejki załatwiają większość przypadków.'),
    98: Q('B', 'Program ma zawieszony wątek w pętli while (running) { }. Co pokaże zrzut wątków?', ['BLOCKED', 'RUNNABLE i tę samą linię za każdym razem', 'WAITING', 'TERMINATED'], 'Do tego zajęty rdzeń. Sprawdź, czy running jest volatile.'),
    99: Q('A', 'Które zdanie o volatile jest prawdziwe?', ['Wystarcza, gdy nowa wartość nie zależy od starej', 'Zastępuje każde synchronized', 'Blokuje inne wątki na czas zapisu', 'Chroni wnętrze obiektu'], 'Dlatego pasuje do flag i podmiany całych obiektów.'),
    100: Q('B', 'Co powinno być na końcu przy przekazywaniu danych drugiemu wątkowi?', ['Zapis danych', 'Zapis flagi volatile', 'Odczyt flagi', 'sleep()'], 'Kto zobaczy flagę, zobaczy też dane zapisane wcześniej.'),
  },
  grafiki: [
    { plik: 'q-wybor', pytania: [5, 18, 19, 65, 87], svg: ['warstwy', { title: 'Czy volatile wystarczy?',
      alt: 'Flaga tak, podmiana obiektu tak, licznik jednego piszącego tak, licznik wielu nie, zawartość listy nie.',
      rows: [{ name: 'stop = true', desc: 'nowa wartość nie zależy od starej', tag: 'tak', tone: 'ok' }, { name: 'config = nowy', desc: 'cały niezmienny obiekt', tag: 'tak', tone: 'ok' }, { name: 'n++, jeden pisze', desc: 'inni tylko czytają', tag: 'tak', tone: 'ok' }, { name: 'n++, wielu pisze', desc: 'weź AtomicInteger', tag: 'nie', tone: 'no' }, { name: 'list.add()', desc: 'volatile dotyczy zmiennej, nie listy', tag: 'nie', tone: 'no' }], note: 'Zapytaj: czy muszę najpierw odczytać starą wartość?' }] },
    { plik: 'q-gwarancje', pytania: [7, 8, 22, 23, 95], svg: ['warstwy', { title: 'Czy drugi wątek na pewno zobaczy zmianę?',
      alt: 'volatile, synchronized po obu stronach, start i join tak. Sleep, sam zapis w synchronized i upływ czasu nie.',
      rows: [{ name: 'volatile', desc: 'zapis, potem odczyt pola', tag: 'tak', tone: 'ok' }, { name: 'synchronized', desc: 'ta sama blokada po obu stronach', tag: 'tak', tone: 'ok' }, { name: 'start(), join()', desc: 'przed startem i po zakończeniu', tag: 'tak', tone: 'ok' }, { name: 'połowa ochrony', desc: 'zapis w synchronized, odczyt zwykły', tag: 'nie', tone: 'no' }, { name: 'sleep(), czas', desc: 'może zadziałać, ale bez gwarancji', tag: 'nie', tone: 'no' }], note: 'Klasy z java.util.concurrent też dają tę gwarancję.' }] },
    { plik: 'q-dwaodczyty', pytania: [10, 29, 44, 78, 85], svg: ['przeplyw', { title: 'Dwa odczyty pola i pomieszane dane',
      alt: 'Odczyt host z test 1, podmiana na prod 2, odczyt port, wynik test 2.',
      steps: [{ code: 'config.host()', lines: ['stary obiekt:', 'test'], tone: 'net' }, { code: 'podmiana', lines: ['nowy obiekt:', 'prod, 2'], tone: 'vio' }, { code: 'config.port()', lines: ['nowy obiekt:', '2'], tone: 'host' }, { code: 'wynik', lines: ['test:2,', 'nie istniało'], tone: 'no' }],
      note: 'Config c = config; i dalej używaj tylko c.' }] },
    { plik: 'q-flaga-interrupt', pytania: [25, 66, 80, 96], svg: ['warstwy', { title: 'Jak szybko wątek się zatrzyma?',
      alt: 'Flaga w pętli szybko, flaga przy śnie po obudzeniu, flaga przy take nigdy, interrupt przy śnie od razu.',
      rows: [{ name: 'flaga, liczenie', desc: 'sprawdzana w każdym obrocie', tag: 'od razu', tone: 'ok' }, { name: 'flaga, sleep()', desc: 'dopiero po obudzeniu', tag: 'po śnie', tone: 'host' }, { name: 'flaga, take()', desc: 'pusta kolejka, nikt nie sprawdza', tag: 'może nigdy', tone: 'no' }, { name: 'interrupt()', desc: 'budzi ze sleep() i take()', tag: 'od razu', tone: 'ok' }], note: 'Gdy wątek śpi lub czeka, wybierz interrupt().' }] },
    { plik: 'q-kolejnosc', pytania: [15, 16, 59, 61, 100], svg: ['warstwy', { title: 'A pisze, B widzi ready == true. Co z data?',
      alt: 'data potem ready volatile pewne, ready potem data niepewne, ready bez volatile niepewne.',
      rows: [{ name: 'data, ready', desc: 'ready jest volatile', tag: 'na pewno nowe', tone: 'ok' }, { name: 'ready, data', desc: 'flaga za wcześnie', tag: 'może stare', tone: 'no' }, { name: 'data, ready', desc: 'ready bez volatile', tag: 'może stare', tone: 'no' }], note: 'Flaga volatile zawsze na końcu.' }] },
  ],
};
