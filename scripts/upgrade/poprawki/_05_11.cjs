// 05/11 synchronized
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
const BOTH = `static void runBoth(Runnable first, Runnable second) throws InterruptedException {
    Thread a = new Thread(first), b = new Thread(second);
    a.start();
    b.start();
    a.join();
    b.join();
}

`;
const REP = `static void repeat(int times, Runnable task) {
    for (int i = 0; i < times; i++) task.run();
}

`;
const COUNTER = `static class Counter {
    private int value;

    synchronized void increment() {
        value++;
    }

    synchronized int value() {
        return value;
    }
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
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Czasem stan musi być wspólny i zmienny. `synchronized` pilnuje wtedy, żeby w chronionym kodzie był naraz tylko jeden wątek. Nauczysz się wybierać właściwą blokadę, bo to na niej wykłada się większość programów.' },
    { naglowek: 'Czym jest synchronized', nowyNaglowek: 'synchronized', tekst: 'Każdy obiekt w Javie może służyć jako blokada. Wątek, który wchodzi do `synchronized`, zajmuje blokadę, a wychodząc ją zwalnia. Inni czekają w stanie `BLOCKED`.\n\nDaje to dwie rzeczy: nikt nie wejdzie w środek pracy, a następny wątek zobaczy wszystkie zmiany poprzedniego.' },
    { naglowek: 'synchronized jako jednoosobowa toaleta z zamkiem', nowyNaglowek: 'Pokój z jednym kluczem', tekst: 'Do pokoju wchodzi ten, kto ma klucz. Reszta czeka przy drzwiach. Klucz pomaga jednak tylko wtedy, gdy wszyscy używają tych samych drzwi. Drugi klucz do innego pokoju nikogo nie zatrzyma.' },
    { naglowek: 'Trzy warianty synchronized i ich blokady', nowyNaglowek: 'Co jest blokadą?', tekst: 'Zależy to od miejsca, w którym stoi `synchronized`:', kod: `class Shop {
    private final Object lock = new Object();

    synchronized void a() { }          // blokada: this, czyli ten obiekt

    static synchronized void b() { }   // blokada: Shop.class, jedna na klasę

    void c() {
        synchronized (lock) { }        // blokada: wskazany obiekt
    }
}`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Czy dwa wątki będą na siebie czekać?',
      alt: 'Ten sam obiekt tak, dwa obiekty nie, metoda static i zwykła nie, metoda bez synchronized nie.',
      rows: [{ name: 'a.inc() i a.dec()', desc: 'ta sama blokada: obiekt a', tag: 'tak', tone: 'ok' }, { name: 'a.inc() i b.inc()', desc: 'dwa obiekty, dwie blokady', tag: 'nie', tone: 'host' }, { name: 'static i zwykła', desc: 'Shop.class i this to różne blokady', tag: 'nie', tone: 'host' }, { name: 'z ochroną i bez', desc: 'metoda bez synchronized nie czeka', tag: 'nie', tone: 'no' }], note: 'Liczy się obiekt blokady, a nie nazwa metody.' }] } },
    { naglowek: 'Synchronized metoda instancyjna — blokada na this', nowyNaglowek: 'Metoda synchronized', tekst: 'Oba zapisy znaczą to samo:', kod: `synchronized void increment() {
    value++;
}

void increment() {
    synchronized (this) {
        value++;
    }
}` },
    { naglowek: 'Naprawa race condition z Lesson07 przy pomocy synchronized', nowyNaglowek: 'Praktyka: licznik', tekst: 'Chroń także odczyt. Bez tego czytający może dostać starą wartość:', kod: `class Counter {
    private int value;

    synchronized void increment() {
        value++;
    }

    synchronized int value() {
        return value;
    }
}
// 4 wątki po 500 000 zwiększeń: zawsze 2000000` },
    { naglowek: 'Jak dobrać właściwy wariant synchronized', nowyNaglowek: 'Jak dobrać blokadę?', tekst: '1. Wskaż pola, które muszą się zgadzać ze sobą.\n2. Daj im jedną blokadę: zwykle `private final Object lock`.\n3. Pola `static` chroń blokadą `static`.\n4. Użyj jej wszędzie, gdzie te pola czytasz lub zmieniasz.\n5. Wyrzuć z bloku wszystko, co wolne i niepotrzebne.', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Co powinno być w bloku?',
      alt: 'Przygotowanie poza blokiem, zmiana stanu w bloku, wysłanie wyniku poza blokiem.',
      steps: [{ code: 'przygotuj', lines: ['poza blokiem,', 'np. pobierz dane'], tone: 'ok' }, { code: 'synchronized', lines: ['sprawdź i zmień', 'wspólny stan'], tone: 'vio' }, { code: 'wyślij', lines: ['poza blokiem,', 'np. mail'], tone: 'ok' }],
      note: 'Sprawdzenie i zmiana muszą być w tym samym bloku.' }] } },
    { naglowek: 'Blokada instancyjna vs statyczna — to dwie różne blokady', nowyNaglowek: 'Ważne szczegóły', tekst: '- Wyjątek w bloku też zwalnia blokadę.\n- `Thread.sleep()` w bloku jej nie zwalnia: inni czekają cały ten czas.\n- Wątek, który ma już blokadę, wejdzie ponownie do kodu z tą samą blokadą.\n- Czekania na `synchronized` nie da się przerwać ani ograniczyć czasem. Do tego służy `ReentrantLock`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Kilka pól, które muszą do siebie pasować, np. suma i liczba.\n- Sprawdzenie i zmiana razem: czy jest miejsce, a potem rezerwacja.\n- Zwykła kolekcja używana przez kilka wątków.\n- Starsze klasy z JDK: `StringBuffer`, `Vector`, `Hashtable`.' },
    { naglowek: 'Pułapka: wąski zakres blokady zmniejsza rywalizację', nowyNaglowek: 'Pułapki', tekst: '- Pole `static` zmieniane w zwykłej metodzie `synchronized`: każdy obiekt ma inną blokadę.\n- `synchronized (new Object())`: nowa blokada za każdym razem, czyli żadna.\n- Blokowanie na `String` lub `Integer`: ten sam obiekt może mieć ktoś inny.\n- Pole blokady bez `final`: ktoś ją podmieni i wejdą dwa wątki.\n- Odczyt z sieci w bloku: jeden wolny klient zatrzyma wszystkich.' },
    { naglowek: 'Cała metoda zsynchronizowana bez potrzeby', nowyNaglowek: 'Źle: wolna praca pod blokadą', tekst: 'Pobieranie nie dotyczy wspólnych danych, a i tak wszyscy na nie czekają:', kod: `synchronized void addPage(String url) {
    String text = download(url); // 2 sekundy, nikt inny nie wejdzie
    pages.add(text);
}` },
    { naglowek: 'Naprawa: zawężony blok synchronized', nowyNaglowek: 'Dobrze: tylko zmiana stanu', tekst: 'Strony pobierają się równolegle, a czeka się tylko na krótkie `add()`:', kod: `private final Object lock = new Object();

void addPage(String url) {
    String text = download(url); // równolegle
    synchronized (lock) {
        pages.add(text);
    }
}` },
    { naglowek: 'Kiedy używać synchronized', tekst: 'Do kilku powiązanych pól i do krótkich zestawów kroków. Do jednej liczby wystarczy `AtomicInteger`, a do mapy `ConcurrentHashMap`. Gdy chcesz czekać najwyżej sekundę albo móc zrezygnować, weź `ReentrantLock`.' },
    { naglowek: 'Podsumowanie', tekst: '`synchronized` wpuszcza jeden wątek naraz do kodu z tą samą blokadą i pokazuje mu zmiany poprzednika. W zwykłej metodzie blokadą jest `this`, w metodzie `static` klasa, a w bloku wskazany obiekt. Chroń zapisy i odczyty jedną blokadą, a blok trzymaj krótki.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zrób klasę Counter z synchronized na increment() i value(). Uruchom 2 wątki po 1 000 000 zwiększeń na jednym obiekcie i porównaj z oczekiwanym wynikiem.', hint: 'Oba wątki muszą dostać ten sam obiekt.', solution: RUN + REP + COUNTER + main(`Counter counter = new Counter();
runInThreads(2, () -> repeat(1_000_000, () -> counter.increment()));
System.out.println("oczekiwane 2000000, jest " + counter.value()); // zawsze 2000000`) },
    2: { prompt: 'Pokaż pomiarem, że dwa obiekty mają dwie blokady: metoda synchronized śpi 200 ms. Uruchom dwa wątki na jednym obiekcie, a potem na dwóch.', hint: 'Na jednym obiekcie wyjdzie około 400 ms, na dwóch około 200 ms.', solution: BOTH + S + MS + `static class Worker {
    synchronized void work() {
        sleep(200);
    }
}

` + main(`Worker a = new Worker(), b = new Worker();
long start = System.nanoTime();
runBoth(() -> a.work(), () -> a.work());
System.out.println("jeden obiekt, ms: " + millisSince(start)); // około 400
start = System.nanoTime();
runBoth(() -> a.work(), () -> b.work());
System.out.println("dwa obiekty, ms:  " + millisSince(start)); // około 200`) },
    3: { prompt: 'Licz w polu static przez metodę static synchronized. Uruchom 4 wątki po 500 000. Napisz też tę samą metodę jako blok i dolicz drugie tyle.', hint: 'Blok dla pola static: synchronized (Main.class) albo prywatny obiekt static final.', solution: RUN + REP + `static class Stats {
    private static int total;

    static synchronized void add() { // blokada: Stats.class
        total++;
    }

    static void addInBlock() {
        synchronized (Stats.class) { // ta sama blokada
            total++;
        }
    }

    static synchronized int total() {
        return total;
    }
}

` + main(`runInThreads(4, () -> repeat(500_000, () -> {
    Stats.add();
    Stats.addInBlock();
}));
System.out.println(Stats.total()); // 4000000`) },
    4: { prompt: 'Weź licznik bez ochrony i porównaj trzy wersje: bez niczego, synchronized tylko w co drugim wywołaniu i synchronized wszędzie. Uruchom w 4 wątkach.', hint: 'Metoda bez synchronized nie czeka na blokadę, więc psuje także chronione wywołania.', solution: RUN + REP + `static class Counter {
    private volatile int value;

    void unsafe() {
        value++;
    }

    synchronized void safe() {
        value++;
    }
}

` + main(`Counter none = new Counter(), half = new Counter(), all = new Counter();
runInThreads(4, () -> repeat(250_000, () -> {
    none.unsafe();
    none.unsafe();
}));
runInThreads(4, () -> repeat(250_000, () -> {
    half.unsafe();
    half.safe();
}));
runInThreads(4, () -> repeat(250_000, () -> {
    all.safe();
    all.safe();
}));
System.out.println("bez ochrony: " + none.value); // zwykle mniej niż 2000000
System.out.println("połowicznie: " + half.value); // zwykle też mniej
System.out.println("wszędzie:    " + all.value);  // 2000000`) },
    5: { prompt: 'Zmień licznik na blok synchronized z prywatnym obiektem private final Object lock. Wyjaśnij w komentarzu, co daje prywatna blokada.', hint: 'Gdy blokadą jest this, każdy, kto ma obiekt, może ją zająć.', solution: RUN + REP + `static class Counter {
    private final Object lock = new Object(); // final: nikt jej nie podmieni
    private int value;

    void increment() {
        synchronized (lock) {
            value++;
        }
    }

    int value() {
        synchronized (lock) {
            return value;
        }
    }
}

` + main(`Counter counter = new Counter();
runInThreads(4, () -> repeat(250_000, () -> counter.increment()));
System.out.println(counter.value()); // 1000000
synchronized (counter) {
    // Obcy kod zajął obiekt, ale nie naszą blokadę, więc niczego nam nie zatrzyma.
    runInThreads(1, () -> counter.increment());
}
System.out.println(counter.value()); // 1000001`) },
    6: { prompt: 'Zrób konto z deposit(), withdraw() i balance(). withdraw() zwraca false, gdy brakuje środków. Uruchom 4 wątki wpłacające i 4 wypłacające i sprawdź saldo.', hint: 'Sprawdzenie i odjęcie muszą być w tej samej metodzie synchronized.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + REP + `static class Account {
    private int balance;

    synchronized void deposit(int amount) {
        balance += amount;
    }

    synchronized boolean withdraw(int amount) {
        if (balance < amount) return false;
        balance -= amount;
        return true;
    }

    synchronized int balance() {
        return balance;
    }
}

` + main(`Account account = new Account();
AtomicInteger number = new AtomicInteger(), withdrawn = new AtomicInteger();
runInThreads(8, () -> {
    if (number.getAndIncrement() % 2 == 0) {
        repeat(10_000, () -> account.deposit(10));
    } else {
        repeat(10_000, () -> {
            if (account.withdraw(7)) withdrawn.addAndGet(7);
        });
    }
});
int expected = 4 * 10_000 * 10 - withdrawn.get();
System.out.println("saldo zgodne: " + (account.balance() == expected) + ", nieujemne: " + (account.balance() >= 0));`) },
    7: { prompt: 'Jedna klasa ma dwie różne metody synchronized, a() i b(), obie śpią 200 ms. Zmierz dwa wątki na jednym obiekcie. Potem daj im dwie osobne blokady i zmierz znowu.', hint: 'Metody dzielą blokadę this, choć nazywają się inaczej.', solution: BOTH + S + MS + `static class Shared {
    synchronized void a() {
        sleep(200);
    }

    synchronized void b() {
        sleep(200);
    }
}

static class Separate {
    private final Object lockA = new Object(), lockB = new Object();

    void a() {
        synchronized (lockA) {
            sleep(200);
        }
    }

    void b() {
        synchronized (lockB) {
            sleep(200);
        }
    }
}

` + main(`Shared shared = new Shared();
long start = System.nanoTime();
runBoth(() -> shared.a(), () -> shared.b());
System.out.println("wspólna blokada, ms: " + millisSince(start)); // około 400
Separate separate = new Separate();
start = System.nanoTime();
runBoth(() -> separate.a(), () -> separate.b());
System.out.println("osobne blokady, ms:  " + millisSince(start)); // około 200`) },
    8: { prompt: 'Pokaż błąd: zwykła metoda synchronized zwiększa pole static, a wątki używają dwóch różnych obiektów. Napraw go.', hint: 'Każdy obiekt jest inną blokadą. Pole static potrzebuje blokady static.', solution: BOTH + REP + `static class Visit {
    static volatile int broken; // volatile nie zastąpi wspólnej blokady
    static int fixed;

    synchronized void addBroken() { // blokada: this
        broken++;
    }

    static synchronized void addFixed() { // blokada: Visit.class
        fixed++;
    }
}

` + main(`Visit first = new Visit(), second = new Visit();
runBoth(() -> repeat(1_000_000, () -> first.addBroken()), () -> repeat(1_000_000, () -> second.addBroken()));
runBoth(() -> repeat(1_000_000, () -> Visit.addFixed()), () -> repeat(1_000_000, () -> Visit.addFixed()));
System.out.println("blokada this:  " + Visit.broken); // zwykle mniej niż 2000000
System.out.println("blokada klasy: " + Visit.fixed);  // 2000000`) },
    9: { prompt: 'Metoda synchronized rzuca wyjątek. Sprawdź, czy inny wątek może potem wejść. Porównaj z sleep(200) w bloku: czy zwalnia blokadę?', hint: 'Wyjście z bloku zawsze zwalnia blokadę. Sen nie jest wyjściem.', solution: S + MS + `static class Service {
    synchronized void fail() {
        throw new IllegalStateException("awaria");
    }

    synchronized void slow() {
        sleep(200);
    }

    synchronized void quick() { }
}

` + main(`Service service = new Service();
Thread failing = new Thread(() -> {
    try {
        service.fail();
    } catch (IllegalStateException e) {
        System.out.println("wyjątek: " + e.getMessage());
    }
});
failing.start();
failing.join();
service.quick();
System.out.println("po wyjątku można wejść");

Thread sleeping = new Thread(() -> service.slow());
sleeping.start();
sleep(50); // sleeping jest już w środku
long start = System.nanoTime();
service.quick();
System.out.println("czekanie na śpiącego, ms: " + millisSince(start)); // około 150
sleeping.join();`) },
    10: { prompt: 'Pokaż, że dwie klasy blokujące na napisie "lock" przypadkiem dzielą blokadę. Zmierz czas, a potem daj im prywatne obiekty.', hint: 'Takie same napisy w kodzie to jeden obiekt.', solution: BOTH + S + MS + `static class Orders {
    private final Object privateLock = new Object();

    void work(boolean fixed) {
        synchronized (fixed ? privateLock : "lock") {
            sleep(200);
        }
    }
}

static class Mails { // zupełnie inna klasa
    private final Object privateLock = new Object();

    void work(boolean fixed) {
        synchronized (fixed ? privateLock : "lock") {
            sleep(200);
        }
    }
}

` + main(`Orders orders = new Orders();
Mails mails = new Mails();
long start = System.nanoTime();
runBoth(() -> orders.work(false), () -> mails.work(false));
System.out.println("napis \\"lock\\", ms:     " + millisSince(start)); // około 400
start = System.nanoTime();
runBoth(() -> orders.work(true), () -> mails.work(true));
System.out.println("prywatne obiekty, ms: " + millisSince(start)); // około 200`) },
    11: { prompt: 'Zrób przelew między dwoma kontami jedną wspólną blokadą banku. Cztery wątki przelewają, a main 1000 razy sprawdza, że suma to 2000.', hint: 'transfer() i total() mają tę samą blokadę: obiekt Bank.', solution: REP + `static class Bank {
    private int a = 1000, b = 1000;

    synchronized void transfer(int amount) { // ujemna kwota: z b do a
        if (a - amount < 0 || b + amount < 0) return;
        a -= amount;
        b += amount;
    }

    synchronized int total() {
        return a + b;
    }
}

` + main(`Bank bank = new Bank();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int amount = i % 2 == 0 ? 5 : -3;
    threads[i] = new Thread(() -> repeat(100_000, () -> bank.transfer(amount)));
    threads[i].start();
}
int bad = 0;
for (int i = 0; i < 1000; i++) if (bank.total() != 2000) bad++;
for (Thread thread : threads) thread.join();
System.out.println("złych sum: " + bad + ", na końcu " + bank.total()); // 0, 2000`) },
    12: { prompt: 'Klasa ma dwa niezależne liczniki. Porównaj czas z jedną blokadą i z dwiema: dwa wątki po 5 000 000 zwiększeń, każdy innego licznika.', hint: 'Niezależne pola mogą mieć osobne blokady. Wynik czasu zależy od komputera.', solution: BOTH + REP + MS + `static class TwoCounters {
    private final Object lockA = new Object(), lockB;
    private int a, b;

    TwoCounters(boolean oneLock) {
        lockB = oneLock ? lockA : new Object();
    }

    void incrementA() {
        synchronized (lockA) {
            a++;
        }
    }

    void incrementB() {
        synchronized (lockB) {
            b++;
        }
    }
}

static void test(String name, TwoCounters counters) throws InterruptedException {
    long start = System.nanoTime();
    runBoth(() -> repeat(5_000_000, () -> counters.incrementA()), () -> repeat(5_000_000, () -> counters.incrementB()));
    System.out.println(name + millisSince(start) + " ms, " + counters.a + " i " + counters.b);
}

` + main(`test("jedna blokada: ", new TwoCounters(true));
test("dwie blokady:  ", new TwoCounters(false)); // zwykle wyraźnie szybciej`) },
    13: { prompt: 'Zrób bezpieczny stos na ArrayList: push(), pop() zwracające Optional i size(). Cztery wątki wkładają po 1000 liczb i zdejmują po 500.', hint: 'pop() ma sprawdzić, czy stos jest pusty, i zdjąć element w jednej metodzie.', solution: imp('util.ArrayList', 'util.List', 'util.Optional') + RUN + `static class SafeStack<T> {
    private final List<T> items = new ArrayList<>();

    synchronized void push(T item) {
        items.add(item);
    }

    synchronized Optional<T> pop() { // sprawdzenie i zdjęcie razem
        return items.isEmpty() ? Optional.empty() : Optional.of(items.remove(items.size() - 1));
    }

    synchronized int size() {
        return items.size();
    }
}

` + main(`SafeStack<Integer> stack = new SafeStack<>();
runInThreads(4, () -> {
    for (int i = 0; i < 1000; i++) stack.push(i);
    for (int i = 0; i < 500; i++) stack.pop();
});
System.out.println(stack.size()); // 2000
System.out.println(new SafeStack<String>().pop()); // Optional.empty`) },
    14: { prompt: 'Zrób leniwe tworzenie ustawień: static synchronized getInstance(). Wywołaj z 8 wątków i pokaż, że konstruktor zadziałał raz. Dopisz prostszą wersję z klasą pomocniczą.', hint: 'Java ładuje klasę dopiero przy pierwszym użyciu i robi to bezpiecznie.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static final AtomicInteger CREATED = new AtomicInteger();

static class Config {
    private static Config instance;

    private Config() {
        CREATED.incrementAndGet();
    }

    static synchronized Config getInstance() {
        if (instance == null) instance = new Config();
        return instance;
    }
}

static class SimplerConfig {
    private static class Holder {
        static final SimplerConfig INSTANCE = new SimplerConfig(); // przy pierwszym użyciu
    }

    static SimplerConfig getInstance() {
        return Holder.INSTANCE; // bez blokady przy każdym odczycie
    }
}

` + main(`runInThreads(8, () -> Config.getInstance());
System.out.println("utworzono: " + CREATED.get()); // 1
System.out.println(Config.getInstance() == Config.getInstance()); // true
System.out.println(SimplerConfig.getInstance() == SimplerConfig.getInstance()); // true`) },
    15: { prompt: 'Metoda synchronized addAll() woła synchronized add() tego samego obiektu. Pokaż, że wątek nie czeka sam na siebie. Sprawdź też Thread.holdsLock().', hint: 'Wątek, który ma blokadę, może wejść ponownie.', solution: imp('util.ArrayList', 'util.List') + RUN + `static class Names {
    private final List<String> list = new ArrayList<>();

    synchronized void add(String name) {
        list.add(name);
    }

    synchronized void addAll(String... names) {
        for (String name : names) add(name); // wchodzi drugi raz, bez czekania
    }

    synchronized int size() {
        return list.size();
    }

    synchronized boolean lockedInside() {
        return Thread.holdsLock(this);
    }
}

` + main(`Names names = new Names();
runInThreads(4, () -> names.addAll("Ola", "Jan", "Ewa"));
System.out.println(names.size());             // 12
System.out.println(names.lockedInside());     // true
System.out.println(Thread.holdsLock(names)); // false, main jest już na zewnątrz`) },
    16: { prompt: 'Cztery wątki robią po 20 rund: 5 ms pracy i zwiększenie licznika. Porównaj czas, gdy praca jest w bloku synchronized i gdy jest poza nim.', hint: 'W bloku: 80 rund po kolei. Poza nim: praca idzie równolegle.', solution: RUN + REP + S + MS + `static final Object LOCK = new Object();
static int count;

static void wide() {
    synchronized (LOCK) {
        sleep(5);
        count++;
    }
}

static void narrow() {
    sleep(5);
    synchronized (LOCK) {
        count++;
    }
}

` + main(`long start = System.nanoTime();
runInThreads(4, () -> repeat(20, () -> wide()));
System.out.println("praca w bloku, ms:  " + millisSince(start) + ", licznik " + count); // ponad 400
start = System.nanoTime();
runInThreads(4, () -> repeat(20, () -> narrow()));
System.out.println("praca poza nim, ms: " + millisSince(start) + ", licznik " + count); // zwykle 100-150`) },
    17: { prompt: 'Pokaż trzy złe blokady: new Object() w każdym wywołaniu, pole Integer zmieniane w bloku i this w wątkach z osobnymi obiektami. Policz zgubione zmiany.', hint: 'W każdym przypadku wątki trafiają na różne obiekty blokady.', solution: REP + `static volatile int first, third;
static volatile Integer second = 0;

static void newLock() {
    synchronized (new Object()) { // każdy ma własną blokadę
        first++;
    }
}

@SuppressWarnings("synchronization")
static void changingLock() {
    synchronized (second) { // ++ podmienia obiekt, więc i blokadę
        second++;
    }
}

static class Worker {
    synchronized void add() { // this jest inne w każdym wątku
        third++;
    }
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    Worker worker = new Worker();
    threads[i] = new Thread(() -> repeat(250_000, () -> {
        newLock();
        changingLock();
        worker.add();
    }));
    threads[i].start();
}
for (Thread thread : threads) thread.join();
int expected = 1_000_000;
System.out.println("new Object(): zginęło " + (expected - first));
System.out.println("Integer:      zginęło " + (expected - second));
System.out.println("różne this:   zginęło " + (expected - third));`) },
    18: { prompt: 'Klasa Range ma min i max, gdzie min nie może być większe od max. Zrób settery i odczyt obu wartości naraz. Dwa wątki zmieniają granice, main szuka złych par.', hint: 'Obie wartości mają jedną blokadę. Odczyt zwraca rekord.', solution: REP + `record Pair(int min, int max) { }

static class Range {
    private int min = 0, max = 100;

    synchronized boolean setMin(int value) {
        if (value > max) return false;
        min = value;
        return true;
    }

    synchronized boolean setMax(int value) {
        if (value < min) return false;
        max = value;
        return true;
    }

    synchronized Pair get() { // para z jednej chwili
        return new Pair(min, max);
    }
}

` + main(`Range range = new Range();
Thread lower = new Thread(() -> {
    for (int i = 0; i < 300_000; i++) range.setMin(i % 100);
});
Thread upper = new Thread(() -> {
    for (int i = 0; i < 300_000; i++) range.setMax(100 - i % 100);
});
lower.start();
upper.start();
int bad = 0;
while (lower.isAlive() || upper.isAlive()) {
    Pair pair = range.get();
    if (pair.min() > pair.max()) bad++;
}
System.out.println("złych par: " + bad); // 0
System.out.println(new Range().setMin(101)); // false`) },
    19: { prompt: 'Zrób bufor na 100 liczb z metodami tryPut() i tryTake(), które nie czekają. Jeden wątek wkłada, drugi wyjmuje. Suma włożonych ma się zgadzać z sumą wyjętych i pozostałych.', hint: 'Sprawdzenie miejsca i zapis muszą być w jednej metodzie synchronized.', solution: `static class Buffer {
    private final int[] items = new int[100];
    private int head, size;

    synchronized boolean tryPut(int value) {
        if (size == items.length) return false;
        items[(head + size) % items.length] = value;
        size++;
        return true;
    }

    synchronized Integer tryTake() { // null, gdy pusto
        if (size == 0) return null;
        int value = items[head];
        head = (head + 1) % items.length;
        size--;
        return value;
    }
}

` + main(`Buffer buffer = new Buffer();
long[] sums = new long[2];
Thread producer = new Thread(() -> {
    for (int i = 1; i <= 200_000; i++) if (buffer.tryPut(i)) sums[0] += i;
});
Thread consumer = new Thread(() -> {
    for (int i = 0; i < 200_000; i++) {
        Integer value = buffer.tryTake();
        if (value != null) sums[1] += value;
    }
});
producer.start();
consumer.start();
producer.join();
consumer.join();
for (Integer rest = buffer.tryTake(); rest != null; rest = buffer.tryTake()) sums[1] += rest;
System.out.println("sumy równe: " + (sums[0] == sums[1])); // true`) },
    20: { prompt: 'Uruchom wątek, który trzyma blokadę 300 ms, i drugi, który na nią czeka. Wypisz stan drugiego i sprawdź, czy interrupt() przerywa czekanie.', hint: 'Czekający na synchronized ma stan BLOCKED. Przerwanie tylko ustawi mu flagę.', solution: S + MS + `static final Object LOCK = new Object();

` + main(`Thread holder = new Thread(() -> {
    synchronized (LOCK) {
        sleep(300);
    }
});
holder.start();
sleep(50);
long start = System.nanoTime();
Thread waiting = new Thread(() -> {
    synchronized (LOCK) {
        System.out.println("wszedł, flaga przerwania: " + Thread.currentThread().isInterrupted()); // true
    }
});
waiting.start();
sleep(50);
System.out.println(waiting.getState()); // BLOCKED
waiting.interrupt();
sleep(50);
System.out.println(waiting.getState()); // nadal BLOCKED
waiting.join();
System.out.println("czekał ms: " + millisSince(start)); // około 250`) },
    21: { prompt: 'Zrób parking na 3 miejsca: enter() zwraca false przy braku miejsca, exit() nie schodzi poniżej zera. 20 aut próbuje wjechać naraz.', hint: 'Warunek i zmiana w jednej metodzie synchronized.', solution: imp('util.concurrent.atomic.AtomicInteger') + RUN + `static class Parking {
    private final int capacity;
    private int occupied;

    Parking(int capacity) {
        this.capacity = capacity;
    }

    synchronized boolean enter() {
        if (occupied == capacity) return false;
        occupied++;
        return true;
    }

    synchronized boolean exit() {
        if (occupied == 0) return false;
        occupied--;
        return true;
    }

    synchronized int occupied() {
        return occupied;
    }
}

` + main(`Parking parking = new Parking(3);
AtomicInteger entered = new AtomicInteger();
runInThreads(20, () -> {
    if (parking.enter()) entered.incrementAndGet();
});
System.out.println("wjechało " + entered.get() + ", zajętych " + parking.occupied()); // 3, 3
runInThreads(5, () -> parking.exit());
System.out.println("zajętych " + parking.occupied()); // 0`) },
    22: { prompt: 'Klasa Statistics liczy count, sum, min i max. add() zmienia wszystkie naraz, a snapshot() zwraca komplet. Porównaj 4 wątki z jednym.', hint: 'Użyj liczb całkowitych, żeby kolejność dodawania nie zmieniała sumy.', solution: imp('util.Random') + `record Snapshot(int count, long sum, int min, int max) { }

static class Statistics {
    private int count, min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;
    private long sum;

    synchronized void add(int value) {
        count++;
        sum += value;
        min = Math.min(min, value);
        max = Math.max(max, value);
    }

    synchronized Snapshot snapshot() {
        return new Snapshot(count, sum, min, max);
    }
}

` + main(`int[] values = new Random(7).ints(40_000, 0, 10_000).toArray();
Statistics shared = new Statistics(), single = new Statistics();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    int from = i * 10_000;
    threads[i] = new Thread(() -> {
        for (int j = from; j < from + 10_000; j++) shared.add(values[j]);
    });
    threads[i].start();
}
for (Thread thread : threads) thread.join();
for (int value : values) single.add(value);
System.out.println(shared.snapshot().equals(single.snapshot())); // true`) },
    23: { prompt: 'Zrób pamięć podręczną na 3 wpisy, która usuwa najdawniej używany. Użyj LinkedHashMap i synchronized. Czemu get() też trzeba chronić?', hint: 'new LinkedHashMap<>(16, 0.75f, true) i removeEldestEntry(). W tym trybie get() zmienia kolejność.', solution: imp('util.LinkedHashMap', 'util.Map') + RUN + `static class LruCache<K, V> {
    private final Map<K, V> map;

    LruCache(int limit) {
        map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > limit;
            }
        };
    }

    synchronized V get(K key) { // przestawia wpis na koniec, więc też zmienia mapę
        return map.get(key);
    }

    synchronized void put(K key, V value) {
        map.put(key, value);
    }

    @Override
    public synchronized String toString() {
        return map.toString();
    }
}

` + main(`LruCache<String, Integer> cache = new LruCache<>(3);
cache.put("a", 1);
cache.put("b", 2);
cache.put("c", 3);
cache.get("a");
cache.put("d", 4);
System.out.println(cache); // {c=3, a=1, d=4}, wypadło b
LruCache<Integer, Integer> busy = new LruCache<>(3);
runInThreads(4, () -> {
    for (int i = 0; i < 50_000; i++) {
        busy.put(i % 10, i);
        busy.get(i % 7);
    }
});
System.out.println("wpisów po 4 wątkach: " + busy.map.size()); // 3`) },
    24: { prompt: 'Każde konto ma własną blokadę. Zrób transfer(from, to, amount), który nie zakleszczy się, gdy dwa wątki przelewają w przeciwne strony. Sprawdź sumę.', hint: 'Zawsze zajmuj najpierw konto z mniejszym numerem. Przelew na to samo konto odrzuć.', solution: BOTH + REP + `static class Account {
    final int id;
    private int balance;

    Account(int id, int balance) {
        this.id = id;
        this.balance = balance;
    }

    static boolean transfer(Account from, Account to, int amount) {
        if (from.id == to.id) throw new IllegalArgumentException("to samo konto");
        Account first = from.id < to.id ? from : to;
        Account second = first == from ? to : from;
        synchronized (first) { // ta sama kolejność w każdym wątku
            synchronized (second) {
                if (from.balance < amount) return false;
                from.balance -= amount;
                to.balance += amount;
                return true;
            }
        }
    }
}

` + main(`Account a = new Account(1, 1000), b = new Account(2, 1000);
runBoth(() -> repeat(200_000, () -> Account.transfer(a, b, 3)),
        () -> repeat(200_000, () -> Account.transfer(b, a, 2)));
System.out.println("suma: " + (a.balance + b.balance)); // 2000`) },
    25: { prompt: 'Zrób tablicę 4 liczników, każdy z własną blokadą. Cztery wątki zwiększają losowe liczniki po 100 000 razy. Suma ma się zgadzać.', hint: 'Utwórz osobny new Object() dla każdego miejsca w tablicy.', solution: imp('util.concurrent.ThreadLocalRandom') + RUN + REP + `static class CounterGroup {
    private final int[] counts = new int[4];
    private final Object[] locks = new Object[4];

    CounterGroup() {
        for (int i = 0; i < locks.length; i++) locks[i] = new Object();
    }

    void increment(int index) {
        synchronized (locks[index]) {
            counts[index]++;
        }
    }

    int get(int index) {
        synchronized (locks[index]) {
            return counts[index];
        }
    }
}

` + main(`CounterGroup group = new CounterGroup();
runInThreads(4, () -> repeat(100_000, () -> group.increment(ThreadLocalRandom.current().nextInt(4))));
int sum = 0;
for (int i = 0; i < 4; i++) sum += group.get(i);
System.out.println(sum); // 400000`) },
    26: { prompt: 'Porównaj czas 4 wątków po 1 000 000 zwiększeń: jeden wspólny licznik, osobny licznik dla każdego wątku i licznik static. Wypisz tabelę.', hint: 'Pomiar zależy od komputera, ale osobne liczniki zwykle wygrywają.', solution: REP + MS + COUNTER + `static int total;

static synchronized void addTotal() {
    total++;
}

static void test(String name, Runnable... actions) throws InterruptedException {
    Thread[] threads = new Thread[actions.length];
    long start = System.nanoTime();
    for (int i = 0; i < threads.length; i++) {
        Runnable action = actions[i];
        threads[i] = new Thread(() -> repeat(1_000_000, action));
        threads[i].start();
    }
    for (Thread thread : threads) thread.join();
    System.out.printf("%-14s %5d ms%n", name, millisSince(start));
}

` + main(`Counter one = new Counter();
Counter a = new Counter(), b = new Counter(), c = new Counter(), d = new Counter();
test("jeden obiekt", one::increment, one::increment, one::increment, one::increment);
test("cztery obiekty", a::increment, b::increment, c::increment, d::increment); // zwykle najszybciej
Runnable staticAdd = () -> addTotal();
test("static", staticAdd, staticAdd, staticAdd, staticAdd);
System.out.println(one.value() + " " + (a.value() + b.value() + c.value() + d.value()) + " " + total); // 4000000 każdy`) },
    27: { prompt: 'Napisz static synchronized long nextId(). Cztery wątki pobierają po 10 000 numerów do własnych list. Sprawdź, że nie ma powtórek i że numery w każdej liście rosną.', hint: 'Połącz listy po join() i porównaj rozmiar listy z rozmiarem HashSet.', solution: imp('util.ArrayList', 'util.HashSet', 'util.List') + `private static long next = 1;

static synchronized long nextId() {
    return next++;
}

static boolean isGrowing(List<Long> ids) {
    for (int i = 1; i < ids.size(); i++) if (ids.get(i) <= ids.get(i - 1)) return false;
    return true;
}

` + main(`List<List<Long>> parts = new ArrayList<>();
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 4; i++) {
    List<Long> own = new ArrayList<>();
    parts.add(own);
    Thread thread = new Thread(() -> {
        for (int j = 0; j < 10_000; j++) own.add(nextId());
    });
    threads.add(thread);
    thread.start();
}
for (Thread thread : threads) thread.join();
List<Long> all = new ArrayList<>();
boolean growing = true;
for (List<Long> part : parts) {
    all.addAll(part);
    growing &= isGrowing(part);
}
System.out.println("bez powtórek: " + (new HashSet<>(all).size() == all.size()) + ", rosną: " + growing); // true, true`) },
    28: { prompt: 'Zrób MovingAverage(n): średnia z ostatnich n wartości, bezpieczna dla wątków. Sprawdź na 10, 20, 30, 40 dla n = 3, a potem 4 wątkami wpisującymi stałą 5.', hint: 'Trzymaj tablicę, miejsce następnego zapisu i sumę. Przy pustym buforze zwróć 0.', solution: RUN + REP + `static class MovingAverage {
    private final double[] window;
    private int next, count;
    private double sum;

    MovingAverage(int size) {
        window = new double[size];
    }

    synchronized void add(double value) {
        sum += value - window[next]; // odejmij najstarszą
        window[next] = value;
        next = (next + 1) % window.length;
        count = Math.min(count + 1, window.length);
    }

    synchronized double average() {
        return count == 0 ? 0 : sum / count;
    }
}

` + main(`MovingAverage average = new MovingAverage(3);
System.out.println(average.average()); // 0.0
for (int value : new int[]{10, 20, 30, 40}) average.add(value);
System.out.println(average.average()); // 30.0, czyli (20 + 30 + 40) / 3
MovingAverage busy = new MovingAverage(100);
runInThreads(4, () -> repeat(10_000, () -> busy.add(5)));
System.out.println(busy.average()); // 5.0`) },
    29: { prompt: 'Jeden wątek 500 razy zwiększa licznik, a 4 wątki czytają go po 100 000 razy. Sprawdź, że odczyty nigdy nie maleją i mieszczą się w zakresie. Co kosztuje ochrona odczytu?', hint: 'Każdy czytający pamięta poprzednią wartość w zmiennej lokalnej.', solution: imp('util.concurrent.atomic.AtomicInteger') + REP + COUNTER + main(`Counter counter = new Counter();
AtomicInteger bad = new AtomicInteger();
Thread writer = new Thread(() -> repeat(500, () -> counter.increment()));
Thread[] readers = new Thread[4];
for (int i = 0; i < readers.length; i++) {
    readers[i] = new Thread(() -> {
        int previous = 0;
        for (int j = 0; j < 100_000; j++) {
            int current = counter.value();
            if (current < previous || current > 500) bad.incrementAndGet();
            previous = current;
        }
    });
    readers[i].start();
}
writer.start();
writer.join();
for (Thread reader : readers) reader.join();
System.out.println("złych odczytów: " + bad.get() + ", wynik " + counter.value()); // 0, 500
// Koszt: czytający czekają też na siebie nawzajem. Dla jednego licznika lepszy AtomicInteger.`) },
    30: { prompt: 'Zrób magazyn: reserve(towar, ile) zdejmuje towar tylko, gdy jest go dość, restock() dodaje, a reserveAll(mapa) rezerwuje cały koszyk albo nic. Sprawdź w 8 wątkach.', hint: 'W reserveAll() najpierw sprawdź wszystkie pozycje, a dopiero potem zdejmuj. Całość pod jedną blokadą.', solution: imp('util.HashMap', 'util.Map', 'util.concurrent.atomic.AtomicInteger') + RUN + `static class Warehouse {
    private final Object lock = new Object();
    private final Map<String, Integer> stock = new HashMap<>();

    void restock(String item, int count) {
        if (count <= 0) throw new IllegalArgumentException("ilość: " + count);
        synchronized (lock) {
            stock.merge(item, count, Integer::sum);
        }
    }

    boolean reserve(String item, int count) {
        return reserveAll(Map.of(item, count));
    }

    boolean reserveAll(Map<String, Integer> cart) {
        synchronized (lock) {
            for (var entry : cart.entrySet()) {
                if (stock.getOrDefault(entry.getKey(), 0) < entry.getValue()) return false; // nic nie zmieniono
            }
            cart.forEach((item, count) -> stock.merge(item, -count, Integer::sum));
            return true;
        }
    }

    Map<String, Integer> snapshot() {
        synchronized (lock) {
            return Map.copyOf(stock);
        }
    }
}

` + main(`Warehouse warehouse = new Warehouse();
warehouse.restock("kubek", 100);
warehouse.restock("talerz", 30);
AtomicInteger carts = new AtomicInteger();
runInThreads(8, () -> {
    for (int i = 0; i < 10; i++) {
        if (warehouse.reserveAll(Map.of("kubek", 2, "talerz", 1))) carts.incrementAndGet();
    }
});
Map<String, Integer> left = warehouse.snapshot();
System.out.println("koszyków " + carts.get() + ", kubków " + left.get("kubek") + ", talerzy " + left.get("talerz")); // 30, 40, 0
System.out.println(warehouse.reserve("kubek", 41)); // false
System.out.println(warehouse.reserve("kubek", 40)); // true`) },
  },
  quiz: {
    1: Q('C', 'Co robi synchronized?', ['Uruchamia metodę w nowym wątku', 'Przyspiesza zapis do pól', 'Wpuszcza naraz jeden wątek z daną blokadą', 'Zamienia wszystkie pola klasy na volatile'], 'Do tego następny wątek widzi zmiany zrobione przez poprzedni.'),
    2: Q('B', 'Co jest blokadą w metodzie synchronized void add()?', ['Nazwa metody', 'Obiekt, na którym ją wywołano', 'Klasa, w której ją napisano', 'Wątek, który pierwszy ją wywołał'], 'Zapis znaczy to samo, co synchronized (this) na całej treści metody.'),
    3: Q('C', 'Co jest blokadą w static synchronized void add() klasy Shop?', ['Pierwszy obiekt Shop', 'Pole static tej klasy', 'Obiekt Shop.class', 'Wszystkie obiekty Shop po kolei'], 'Metoda static nie ma this. Blokada jest więc jedna dla całej klasy.'),
    4: Q('A', 'Dwa wątki wołają a.add() i b.add(). Metoda jest synchronized, a i b to różne obiekty. Czy będą czekać?', ['Nie, to dwie różne blokady', 'Tak, bo to ta sama metoda', 'Tak, bo obiekty są tej samej klasy', 'Nie, bo metody z różnych wątków nigdy nie czekają'], 'To dobrze, gdy każdy obiekt ma własne dane, a źle, gdy zmieniają pole static.'),
    5: Q('D', 'Jeden wątek jest w metodzie synchronized, drugi w static synchronized tej samej klasy. Co się dzieje?', ['Drugi czeka na pierwszy', 'Program się zakleszczy', 'Kod się nie skompiluje', 'Oba działają, bo blokady są różne'], 'Jedna blokada to this, a druga obiekt klasy.'),
    6: Q('D', 'Który zapis bloku jest poprawny?', ['synchronized { count++; }', 'synchronized count++;', 'lock synchronized { count++; }', 'synchronized (lock) { count++; }'], 'Blok zawsze potrzebuje w nawiasie obiektu, który będzie blokadą.'),
    7: Q('C', 'Co zyskujesz, dając synchronized na blok, a nie na całą metodę?', ['Więcej blokad naraz', 'Pewność, że metoda się skończy', 'Krótsze czekanie innych wątków', 'Możliwość pominięcia blokady przy odczycie'], 'Wolna praca przed blokiem i po nim może iść równolegle.'),
    8: Q('B', 'Metoda synchronized a() woła synchronized b() tego samego obiektu. Co się stanie?', ['Wątek czeka sam na siebie', 'Wątek wejdzie bez czekania', 'b() wykona się w innym wątku', 'Blokada zostanie zwolniona przed wejściem do b()'], 'Wątek, który ma już blokadę, może wejść ponownie. Zwolni ją po wyjściu z a().'),
    9: Q('A', 'Czemu synchronized ("lock") to zły pomysł?', ['Ten sam napis może blokować też obcy kod', 'Napis nie może być blokadą', 'Napis zmieni się w trakcie pracy', 'Napisy zwalniają blokadę po sekundzie'], 'Takie same napisy w kodzie to jeden obiekt w całym programie.'),
    10: Q('A', 'Jak synchronized naprawia count++?', ['Nikt nie wejdzie między odczyt a zapis', 'Zamienia trzy kroki na jedną instrukcję', 'Zapisuje wynik dwa razy i porównuje', 'Uruchamia wątki jeden po drugim od początku do końca'], 'Kroki zostają trzy, ale inny wątek z tą blokadą czeka, aż się skończą.'),
    11: Q('C', 'Czemu private final Object lock jest lepsze niż this?', ['Zajmuje mniej miejsca', 'Działa też między różnymi obiektami', 'Obcy kod nie może jej zająć', 'Zwalnia się sama po wyjątku, a this nie'], 'Każdy, kto ma Twój obiekt, może napisać synchronized (obiekt) i zatrzymać jego metody.'),
    12: Q('D', 'W bloku synchronized poleciał wyjątek. Co z blokadą?', ['Zostaje zajęta na zawsze', 'Trzeba ją zwolnić w finally', 'Przejdzie na wątek main', 'Zwolni się sama'], 'Blokada zwalnia się przy każdym wyjściu z bloku: return, break i wyjątku.'),
    13: Q('D', 'Thread.sleep(1000) w metodzie synchronized. Co robią inne wątki, które chcą wejść?', ['Wchodzą, bo tamten śpi', 'Kończą się wyjątkiem', 'Budzą śpiący wątek', 'Czekają całą sekundę'], 'sleep() nie zwalnia blokady. Zwalnia ją dopiero wait().'),
    14: Q('A', 'Pole static int total zmienia zwykła metoda synchronized. Wątki używają różnych obiektów. Jaki jest wynik?', ['Zmiany mogą ginąć', 'Zawsze dobry, bo metoda jest chroniona', 'Zawsze dobry, bo pole jest static', 'Program się zakleszczy przy drugim obiekcie'], 'Każdy obiekt to inna blokada, a pole jest jedno. Użyj static synchronized lub blokady static final.'),
    15: Q('D', 'Metoda add() jest synchronized, a clear() nie. Czy lista w środku jest bezpieczna?', ['Tak, wystarczy chronić dodawanie', 'Tak, bo clear() jest krótkie', 'Nie, bo add() nie może być chronione', 'Nie, clear() wejdzie w środek add()'], 'Metoda bez synchronized nie sprawdza żadnej blokady.'),
    16: Q('D', 'Co powinno być polem blokady?', ['private Object lock', 'public static Object lock', 'private String lock = ""', 'private final Object lock'], 'final gwarantuje, że blokadą jest wciąż ten sam obiekt, a private odcina obcy kod.'),
    17: Q('B', 'synchronized (new Object()) { count++; } w metodzie. Co chroni ten kod?', ['Pole count', 'Nic', 'Całą klasę', 'Tylko pierwsze wywołanie metody'], 'Każde wywołanie tworzy własną blokadę, na którą nikt inny nie czeka.'),
    18: Q('A', 'Jaki stan ma wątek czekający na wejście do synchronized?', ['BLOCKED', 'WAITING', 'NEW', 'TERMINATED'], 'WAITING to czekanie na sygnał, np. po wait() lub join().'),
    19: Q('C', 'Kiedy czekanie na blokadę staje się problemem?', ['Gdy blokada jest prywatna', 'Gdy w klasie jest jedna metoda', 'Gdy wiele wątków chce wejść, a blok jest długi', 'Gdy wątek wchodzi drugi raz do tej samej blokady'], 'Wtedy wątki stoją w kolejce i dokładanie kolejnych nic nie daje.'),
    20: Q('A', 'Którą pracę wynieść z bloku synchronized?', ['Pobranie danych z sieci', 'Sprawdzenie, czy jest miejsce', 'Zwiększenie wspólnego licznika', 'Odczyt dwóch powiązanych pól'], 'Sieć jest wolna i nie dotyczy wspólnego stanu. Pozostałe muszą być chronione.'),
    21: Q('D', 'Klasa ma dwa niezależne liczniki i duży ruch. Co pomoże?', ['Usunięcie synchronized z odczytu', 'sleep() między zwiększeniami', 'Jedna blokada static dla obu', 'Osobna blokada dla każdego'], 'Wątki od pierwszego licznika nie czekają wtedy na wątki od drugiego.'),
    22: Q('D', 'Pola sum i count muszą do siebie pasować. Ile blokad?', ['Dwie, po jednej na pole', 'Żadnej, wystarczy volatile', 'Tyle, ile jest wątków', 'Jedna dla obu'], 'Przy dwóch blokadach ktoś odczyta nową sumę i starą liczbę.'),
    23: Q('C', 'Co wypisze:', ['mniej niż 2000', '1000', '2000', 'różnie'], 'Oba wątki używają tego samego obiektu, więc zmiany się nie nakładają.', M('static class Counter {\n    private int value;\n\n    synchronized void increment() {\n        value++;\n    }\n\n    synchronized int value() {\n        return value;\n    }\n}', 'Counter counter = new Counter();\nRunnable task = () -> {\n    for (int i = 0; i < 1000; i++) counter.increment();\n};\nThread a = new Thread(task), b = new Thread(task);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(counter.value());')),
    24: Q('D', 'Co wypisze:', ['zakleszczenie', 'a', 'b a', 'a b'], 'Ten sam wątek wchodzi do b(), choć trzyma blokadę z a().', M('static synchronized void a() {\n    System.out.print("a ");\n    b();\n}\n\nstatic synchronized void b() {\n    System.out.println("b");\n}', 'a();')),
    25: Q('A', 'Co wypisze:', ['true false', 'false true', 'true true', 'false false'], 'Wątek ma blokadę tylko w środku bloku.', M('', 'Object lock = new Object();\nboolean inside;\nsynchronized (lock) {\n    inside = Thread.holdsLock(lock);\n}\nSystem.out.println(inside + " " + Thread.holdsLock(lock));')),
    26: Q('B', 'Co wypisze:', ['nic, blokada jest zajęta', 'awaria wolna', 'wolna', 'awaria'], 'Wyjątek wyszedł z bloku i zwolnił blokadę, więc main mógł wejść.', M('static final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    try {\n        synchronized (LOCK) {\n            throw new IllegalStateException();\n        }\n    } catch (IllegalStateException e) {\n        System.out.print("awaria ");\n    }\n});\nthread.start();\nthread.join();\nsynchronized (LOCK) {\n    System.out.println("wolna");\n}')),
    27: Q('D', 'synchronized (lock), a lock ma wartość null. Co się stanie?', ['Blok wykona się bez ochrony', 'Wątek będzie czekał bez końca', 'Java utworzy nową blokadę', 'Poleci NullPointerException'], 'Zadeklaruj blokadę jako private final Object lock = new Object().'),
    28: Q('D', 'Czy konstruktor może mieć słowo synchronized?', ['Tak, i zawsze powinien je mieć', 'Tak, ale tylko prywatny', 'Nie, bo konstruktor zawsze jest static', 'Nie, kod się nie skompiluje'], 'Zwykle nie ma potrzeby: dopóki nie oddasz this, obiekt zna tylko jeden wątek.'),
    29: Q('B', 'Klasa bazowa ma synchronized void save(). Podklasa ją nadpisuje bez tego słowa. Co z ochroną?', ['Przechodzi na podklasę', 'Nowa wersja jej nie ma', 'Podklasa się nie skompiluje', 'Działa tylko dla obiektów klasy bazowej utworzonych wcześniej'], 'synchronized nie jest dziedziczone. Dopisz je albo wywołaj super.save().'),
    30: Q('B', 'Czy czekanie na synchronized można przerwać przez interrupt()?', ['Tak, poleci InterruptedException', 'Nie, ustawi się tylko flaga', 'Tak, ale tylko po sekundzie', 'Nie, interrupt() zakończy wtedy cały program'], 'Gdy potrzebujesz przerwania, użyj ReentrantLock i lockInterruptibly().'),
    31: Q('D', 'Chcesz czekać na blokadę najwyżej 2 sekundy. Co wybrać?', ['synchronized (lock, 2000)', 'synchronized i Thread.sleep(2000)', 'volatile boolean locked', 'ReentrantLock i tryLock(2, SECONDS)'], 'synchronized nie ma limitu czasu, a tryLock() po dwóch sekundach zwróci false.'),
    32: Q('B', 'if (!cart.contains(x)) cart.add(x); obie metody koszyka są synchronized. Czy to bezpieczne?', ['Tak, obie są chronione', 'Nie, między nimi blokada jest wolna', 'Tak, bo koszyk jest jeden', 'Nie, bo contains() nie może być chronione'], 'Zrób jedną metodę addIfAbsent() albo obejmij oba wywołania jednym blokiem.'),
    33: Q('C', 'Lista z Collections.synchronizedList(). Jak bezpiecznie przejść po niej pętlą?', ['Zwykłą pętlą for-each', 'Pętlą while z size()', 'W bloku synchronized (list)', 'W bloku synchronized (new Object())'], 'Taka lista używa siebie jako blokady, więc pętla musi zająć tę samą.'),
    34: Q('A', 'Dwa wątki: pierwszy zajął A i chce B, drugi zajął B i chce A. Co się stanie?', ['Będą czekać na siebie bez końca', 'Java wybierze jeden i go zatrzyma', 'Oba wejdą do środka', 'Poleci wyjątek po minucie'], 'To zakleszczenie. Zajmuj blokady zawsze w tej samej kolejności.'),
    35: Q('B', 'Przelew zajmuje dwa konta. Jak uniknąć zakleszczenia?', ['Najpierw konto nadawcy', 'Najpierw konto z mniejszym numerem', 'Najpierw konto z większym saldem', 'Oba konta zajmują jednocześnie dwa osobne wątki'], 'Numer się nie zmienia, więc każdy wątek ma tę samą kolejność. Saldo by jej nie dało.'),
    36: Q('D', 'Kod w bloku synchronized wywołuje obcą metodę listener.onChange(). Co grozi?', ['Metoda nie zobaczy obiektu', 'Blokada zostanie skasowana', 'Kompilator odrzuci wywołanie', 'Zakleszczenie lub długie czekanie'], 'Nie wiesz, co zrobi obcy kod. Wywołaj go po wyjściu z bloku.'),
    37: Q('C', 'Odczyt value nie jest chroniony, zapis tak. Co może zobaczyć czytający?', ['Zawsze najnowszą wartość', 'Wyjątek', 'Starą wartość', 'Wartość, której nikt nigdy nie zapisał do tego pola int'], 'Widoczność zapewnia ta sama blokada po obu stronach.'),
    38: Q('D', 'Wątek A zmienił w bloku pole x i zwolnił blokadę. B zajmuje tę samą blokadę. Co widzi?', ['Stare x, bo x nie jest volatile', 'x dopiero po sekundzie', 'x tylko, gdy jest final', 'Nowe x'], 'Zwolnienie blokady i jej zajęcie przekazują wszystkie wcześniejsze zmiany.'),
    39: Q('A', 'Jedna liczba zwiększana z wielu wątków. Co jest najprostsze?', ['AtomicInteger', 'synchronized i wait()', 'Osobna blokada dla każdego wątku', 'volatile i operator ++'], 'synchronized też zadziała, ale przyda się dopiero przy kilku polach lub krokach.'),
    40: Q('B', 'Liczniki słów z wielu wątków. Co jest prostsze niż HashMap z synchronized?', ['Hashtable z get() i put()', 'ConcurrentHashMap i merge()', 'TreeMap z polem volatile', 'Dwie mapy HashMap, zmieniane na przemian przez wątki'], 'merge() robi odczyt i zapis jednego klucza jako całość.'),
    41: Q('A', 'Ile wątków może być naraz w bloku chronionym tą samą blokadą?', ['Jeden', 'Tyle, ile jest rdzeni', 'Dwa: jeden pisze, drugi czyta', 'Dowolnie wiele, jeśli tylko czytają'], 'synchronized nie odróżnia czytania od pisania. Robi to ReadWriteLock.'),
    42: Q('D', 'W jakiej kolejności czekające wątki dostaną blokadę synchronized?', ['Zawsze według przyjścia', 'Według nazwy wątku', 'Od najkrótszego zadania', 'Java tego nie obiecuje'], 'Nie buduj programu na kolejności. Uczciwą kolejkę daje new ReentrantLock(true).'),
    43: Q('C', 'Co wypisze:', ['0', '1', '3', 'zakleszczenie'], 'Zagnieżdżone wejścia tego samego wątku są dozwolone, więc wszystkie trzy zwiększenia się wykonają.', M('static int count;\nstatic final Object LOCK = new Object();\n\nstatic void add(int depth) {\n    synchronized (LOCK) {\n        count++;\n        if (depth > 1) add(depth - 1);\n    }\n}', 'add(3);\nSystem.out.println(count);')),
    44: Q('A', 'Co wypisze:', ['BLOCKED', 'WAITING', 'RUNNABLE', 'TIMED_WAITING'], 'main trzyma blokadę, więc drugi wątek stoi przed wejściem do bloku.', M('static final Object LOCK = new Object();', 'Thread thread = new Thread(() -> {\n    synchronized (LOCK) { }\n});\nsynchronized (LOCK) {\n    thread.start();\n    Thread.sleep(200);\n    System.out.println(thread.getState());\n}\nthread.join();')),
    45: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'nic'], 'Dwa takie same napisy w kodzie to jeden obiekt, więc jako blokada też byłyby wspólne.', M('', 'String a = "lock";\nString b = "lock";\nSystem.out.println(a == b);')),
    46: Q('C', 'synchronized (counter), gdzie counter to Integer, a w środku counter++. Co jest źle?', ['Integer nie jest obiektem', 'Integer blokuje całą JVM', '++ podstawia inny obiekt, więc blokada się zmienia', 'Blok wykona się tylko raz, potem zostanie pominięty'], 'Następny wątek zajmie już inny obiekt i wejdzie równolegle.'),
    47: Q('C', 'Czemu kompilator ostrzega przy synchronized (Integer.valueOf(1))?', ['Liczba jest za mała', 'Integer nie ma pól', 'Takie obiekty mogą być wspólne w całym programie', 'Blokada na liczbie działa tylko w jednym wątku'], 'Java trzyma gotowe obiekty dla małych liczb. Użyj zwykłego new Object().'),
    48: Q('C', 'Czy metoda w interfejsie może mieć słowo synchronized?', ['Tak, każda', 'Tak, ale tylko default', 'Nie, kod się nie skompiluje', 'Nie, bo interfejs nie może mieć żadnych metod z treścią'], 'Sposób ochrony to sprawa klasy, która metodę pisze.'),
    49: Q('B', 'Wątki wirtualne i synchronized od JDK 24. Co się zmieniło?', ['synchronized nie działa w wątkach wirtualnych', 'Czekanie w bloku zwykle nie zajmuje już wątku systemu', 'synchronized sam tworzy wątek wirtualny', 'Każdy wątek wirtualny ma teraz własną kopię blokady'], 'Wcześniej, np. w JDK 21, czekanie na sieć w synchronized blokowało też wątek pod spodem.'),
    50: Q('C', 'Kiedy tworzy się obiekt w klasie pomocniczej Holder { static final Config C = new Config(); }?', ['Przy starcie programu', 'Przy każdym odczycie', 'Przy pierwszym użyciu Holder', 'Po zakończeniu wątku main'], 'Java ładuje klasę raz i pilnuje tego sama, więc nie trzeba synchronized.'),
    51: Q('C', 'static synchronized getInstance() jest wołane miliony razy. Jaka jest wada?', ['Za którymś razem zwróci null', 'Utworzy wiele obiektów', 'Każdy odczyt przechodzi przez blokadę', 'Metoda przestanie działać po Integer.MAX_VALUE wywołań'], 'Potrzebna jest tylko przy tworzeniu. Klasa Holder albo enum rozwiązują to prościej.'),
    52: Q('C', 'if (instance == null) synchronized (...) { if (instance == null) instance = new X(); }. Czego wymaga pole instance?', ['static final', 'private', 'volatile', 'Typu prostego, na przykład int'], 'Bez volatile inny wątek mógłby zobaczyć obiekt, którego pola nie są jeszcze ustawione.'),
    53: Q('D', 'Która para metod wyklucza się nawzajem na jednym obiekcie?', ['synchronized i zwykła', 'synchronized i static synchronized', 'Dwie zwykłe', 'Dwie różne metody synchronized'], 'Obie używają this, choć mają różne nazwy.'),
    54: Q('C', 'Metoda zwraca wewnętrzną listę z bloku synchronized (lock) { return items; }. Czy lista jest bezpieczna?', ['Tak, return jest w bloku', 'Tak, lista ma też tę blokadę', 'Nie, używa się jej już poza blokiem', 'Nie, return w bloku synchronized jest zabroniony'], 'Zwróć List.copyOf(items), wtedy odbiorca ma własną listę.'),
    55: Q('D', 'Program stoi, a zrzut wątków pokazuje 200 wątków BLOCKED na jednej blokadzie. Co sprawdzisz?', ['Ile pamięci ma dysk', 'Nazwy tych 200 wątków', 'Wersję kompilatora', 'Co robi wątek, który ją trzyma'], 'jstack pokazuje „locked” przy właścicielu. Często czeka on na bazę lub sieć.'),
    56: Q('A', 'Czym się różni Hashtable od ConcurrentHashMap?', ['Ma jedną blokadę na całą mapę', 'Nie jest bezpieczna dla wątków', 'Przyjmuje klucze null', 'Pozwala wielu wątkom pisać w tej samej chwili'], 'W nowym kodzie używaj ConcurrentHashMap: wątki rzadziej na siebie czekają.'),
    57: Q('B', 'Cztery wątki robią po 10 rund: 10 ms pracy w bloku synchronized. Ile to potrwa?', ['Około 100 ms', 'Około 400 ms', 'Około 10 ms', 'Około 40 ms'], 'Blok wpuszcza jednego naraz, więc 40 rund idzie po kolei.'),
    58: Q('B', 'Ta sama praca 10 ms przeniesiona przed blok. Ile teraz, w przybliżeniu?', ['400 ms', '100 ms', '40 ms', '10 ms'], 'Każdy wątek ma 10 rund po 10 ms i wszystkie pracują równolegle.'),
    59: Q('C', 'Wynik obliczony poza blokiem może się zdezaktualizować. Co zrobić w bloku?', ['Nic, to się nie zdarza', 'Uśpić wątek na chwilę', 'Sprawdzić warunek jeszcze raz', 'Zwolnić blokadę i zacząć cały program od nowa'], 'Między odczytem a wejściem do bloku stan mógł zmienić ktoś inny.'),
    60: Q('C', 'Klasa ma synchronized na każdej metodzie. Czy to dobry domyślny wybór?', ['Tak, każda klasa powinna', 'Tak, to nic nie kosztuje', 'Nie, często nikt jej nie dzieli', 'Nie, klasa może mieć tylko jedną taką metodę'], 'ArrayList celowo nie ma blokad: większość list należy do jednego wątku.'),
    61: Q('A', 'Dwa serwery z tą samą aplikacją. Czy synchronized ochroni wspólny wiersz w bazie?', ['Nie, blokada działa w jednej JVM', 'Tak, jeśli metoda jest static', 'Tak, jeśli baza jest ta sama', 'Nie, bo baza nie obsługuje wielu wątków'], 'Użyj transakcji, warunku w UPDATE albo SELECT ... FOR UPDATE.'),
    62: Q('A', 'W Springu metoda ma @Transactional i synchronized. Jaka jest pułapka?', ['Blokada zwalnia się przed zatwierdzeniem transakcji', 'Transakcja nigdy się nie zacznie', 'synchronized cofa transakcję', 'Dwa serwery zaczną dzielić jedną blokadę'], 'Zatwierdzenie dzieje się po wyjściu z metody. Drugi wątek może jeszcze zobaczyć stare dane.'),
    63: Q('A', 'Co wypisze:', ['-1', '0', '1', 'wyjątek'], 'Metoda sama nie pilnuje zera. synchronized chroni przed innymi wątkami, a nie przed złą logiką.', M('static int stock = 0;\n\nstatic synchronized void take() {\n    stock--;\n}', 'take();\nSystem.out.println(stock);')),
    64: Q('A', 'Co wypisze:', ['5', '10', 'mniej niż 5', 'różnie'], 'Sprawdzenie i zmiana są w jednej metodzie, więc sukces zapisało dokładnie pięć wątków.', M('static int free = 5, taken = 0;\n\nstatic synchronized void reserve() {\n    if (free > 0) {\n        free--;\n        taken++;\n    }\n}', 'Thread[] threads = new Thread[10];\nfor (int i = 0; i < 10; i++) {\n    threads[i] = new Thread(() -> reserve());\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(taken);')),
    65: Q('B', 'Blok obejmuje sprawdzenie miejsca, a rezerwacja jest już poza nim. Co może się stać?', ['Nic, najważniejsze jest sprawdzenie', 'Dwie osoby dostaną to samo miejsce', 'Miejsce zostanie zwolnione', 'Rezerwacja zaczeka na następne sprawdzenie'], 'Po wyjściu z bloku drugi wątek też sprawdzi i też zobaczy wolne miejsce.'),
    66: Q('A', 'Kto może zwolnić blokadę synchronized?', ['Tylko wątek, który ją trzyma', 'Dowolny wątek przez lock.notify()', 'Wątek main w każdej chwili', 'Odśmiecanie pamięci'], 'Robi to sam, wychodząc z bloku. Nie ma osobnej metody unlock().'),
    67: Q('A', 'Jaką przewagę ma synchronized nad ReentrantLock?', ['Nie da się zapomnieć o zwolnieniu', 'Można ustawić limit czekania', 'Można sprawdzić, czy jest wolna', 'Można oddzielić czytających od piszących'], 'Przy ReentrantLock musisz pamiętać o unlock() w finally.'),
    68: Q('A', 'Wiele pól, jedna blokada, krótkie metody, mały ruch. Czy coś dzielić?', ['Nie, prosta wersja wystarczy', 'Tak, zawsze jedna blokada na pole', 'Tak, każda metoda ma mieć własną', 'Nie, trzeba usunąć wszystkie blokady'], 'Więcej blokad to więcej okazji do błędu. Dziel dopiero, gdy pomiar pokaże kolejki.'),
    69: Q('B', 'Czy synchronized przyspiesza program?', ['Tak, wątki sobie pomagają', 'Nie, chroni dane kosztem czekania', 'Tak, bo kod wykonuje się raz', 'Nie, a do tego każdy blok trwa co najmniej sekundę'], 'Wolna, nieużywana blokada kosztuje niewiele. Drogie jest czekanie w kolejce.'),
    70: Q('C', 'Gdzie wysłać maila po zmianie stanu zamówienia?', ['W bloku, na początku', 'W bloku, na końcu', 'Po wyjściu z bloku', 'W osobnym bloku z tą samą blokadą, zaraz za pierwszym'], 'W bloku tylko zapamiętaj, co wysłać. Serwer poczty może odpowiadać kilka sekund.'),
    71: Q('C', 'Czemu notatka „chronione przez lock” przy polu jest przydatna?', ['Java sama doda blokadę', 'Pole stanie się final', 'Następna osoba użyje tej samej blokady', 'Kompilator odrzuci każdy zapis bez blokady'], 'Najczęstszy błąd to nowa metoda dopisana po roku bez blokady.'),
    72: Q('C', 'Która wersja jest dobra dla pola static int total?', ['synchronized void add()', 'synchronized (this) { total++; }', 'synchronized (Stats.class) { total++; }', 'synchronized (new Object()) { total++; }'], 'Blokada musi być jedna dla wszystkich obiektów. Pasuje też private static final Object.'),
    73: Q('D', 'Czemu blokowanie na obiekcie zwróconym przez getClass() jest ryzykowne?', ['getClass() zwraca null', 'getClass() tworzy nowy obiekt', 'Klasa nie może być blokadą', 'W podklasie to inny obiekt'], 'Napisz wprost Stats.class, wtedy blokada jest zawsze ta sama.'),
    74: Q('B', 'Dwa wątki czytają chronione pole. Czy przy synchronized mogą to robić naraz?', ['Tak, czytanie nie blokuje', 'Nie, drugi czeka', 'Tak, jeśli pole jest typu int', 'Nie, bo pole można odczytać tylko jeden raz'], 'Gdy odczytów jest bardzo dużo, rozważ niezmienny obiekt w polu volatile lub ReadWriteLock.'),
    75: Q('A', 'Co wypisze:', ['true', 'false', 'zakleszczenie', 'wyjątek'], 'Obca blokada na obiekcie nie zatrzymuje metody, która używa prywatnego lock.', M('static class Counter {\n    private final Object lock = new Object();\n    private int value;\n\n    void increment() {\n        synchronized (lock) {\n            value++;\n        }\n    }\n}', 'Counter counter = new Counter();\nThread thread = new Thread(() -> counter.increment());\nsynchronized (counter) {\n    thread.start();\n    thread.join();\n}\nSystem.out.println(counter.value == 1);')),
    76: Q('A', 'Wątek trzyma blokadę i woła join() na wątku, który na nią czeka. Co się stanie?', ['Oba będą czekać bez końca', 'join() zwolni blokadę', 'Drugi wejdzie poza kolejką', 'join() rzuci wyjątek od razu'], 'Pierwszy czeka na koniec drugiego, a drugi na blokadę. Czekaj na wątki poza blokiem.'),
    77: Q('D', 'Która metoda zwalnia blokadę na czas czekania?', ['Thread.sleep()', 'thread.join() na innym wątku', 'Thread.yield()', 'lock.wait()'], 'Poznasz ją w lekcji o wait() i notify(). Pozostałe trzymają blokadę dalej.'),
    78: Q('B', 'Metoda ma tylko zmienne lokalne. Po co jej synchronized?', ['Żeby zmienne były widoczne', 'Po nic, spowalnia tylko innych', 'Żeby nie zgubić wyniku return', 'Żeby każdy wątek dostał własny stos'], 'Nie ma wspólnych danych, więc nie ma czego chronić.'),
    79: Q('A', 'Test: 4 wątki, metoda synchronized, wynik dobry. Usuwasz synchronized i nadal jest dobry. Co to znaczy?', ['Test nie trafił na wyścig', 'synchronized był zbędny', 'Kod stał się bezpieczny', 'Java dodała ochronę sama'], 'Zwiększ liczbę rund, ale decyzję oprzyj na analizie wspólnych danych.'),
    80: Q('D', 'Która zmiana usuwa blokadę bez utraty poprawności?', ['Usunięcie synchronized z odczytu', 'Zamiana blokady na sleep()', 'Osobna blokada w każdym wywołaniu', 'Własna suma każdego wątku, łączona po join()'], 'Gdy dane nie są wspólne, blokada jest zbędna.'),
    81: Q('B', 'Dwa bloki synchronized (lock) po kolei w jednej metodzie. Czy razem są całością?', ['Tak, to ta sama blokada', 'Nie, między nimi ktoś może wejść', 'Tak, jeśli są w jednej metodzie', 'Nie, drugi blok nigdy się nie wykona'], 'Jeśli drugi blok korzysta z odczytu z pierwszego, połącz je w jeden.'),
    82: Q('B', 'Co wypisze:', ['0 1', '1 0', '1 1', '0 0'], 'Metoda skończyła pracę na obiekcie a. Obiekt b ma własne pole.', M('static class Box {\n    int value;\n\n    synchronized void add() {\n        value++;\n    }\n}', 'Box a = new Box(), b = new Box();\na.add();\nSystem.out.println(a.value + " " + b.value);')),
    83: Q('B', 'Pętla 1 000 000 razy wchodzi do synchronized i robi count++. Co często jest szybsze?', ['Dodanie sleep(1) w pętli', 'Policzenie lokalnie i jeden zapis na końcu', 'Zwiększenie liczby wątków do 1000', 'Zamiana int na long i dodanie drugiej blokady w pętli'], 'Zamiast miliona wejść jest jedno. Wynik pośredni nie jest wtedy widoczny dla innych.'),
    84: Q('D', 'Która klasa z JDK ma metody synchronized?', ['StringBuilder', 'ArrayList', 'HashMap', 'StringBuffer'], 'Dlatego w zwykłym, jednowątkowym kodzie lepszy jest StringBuilder.'),
    85: Q('B', 'Sprawdzasz w recenzji klasę z synchronized. Czego szukasz najpierw?', ['Czy metody mają krótkie nazwy', 'Czy każdy dostęp do pola ma tę samą blokadę', 'Czy bloków jest co najmniej tyle, ile pól', 'Czy klasa ma metodę main do ręcznego sprawdzenia'], 'Jeden niechroniony odczyt lub zapis wystarczy, żeby klasa była błędna.'),
    86: Q('B', 'Lambda dla wątku używa synchronized (this). Czym jest this?', ['Lambdą', 'Obiektem, w którego metodzie ją napisano', 'Nowym wątkiem', 'Klasą Thread, wspólną dla wszystkich wątków'], 'W klasie anonimowej this byłoby tym anonimowym obiektem, czyli inną blokadą.'),
    87: Q('C', 'Klasa rozszerza Thread i ma synchronized void work() zmieniające pole static. Uruchamiasz 4 obiekty. Co jest źle?', ['Thread nie może mieć pól static', 'Metoda work() uruchomi się 16 razy', 'Każdy wątek blokuje sam siebie', 'Wątki będą na siebie czekać aż do końca programu'], 'this to za każdym razem inny obiekt wątku, więc blokady są cztery.'),
    88: Q('B', 'Czy blok synchronized wewnątrz pętli może wpuścić inny wątek między obrotami?', ['Nie, pętla trzyma blokadę', 'Tak, po każdym obrocie jest wolna', 'Nie, dopóki trwa metoda', 'Tak, ale tylko co drugi obrót pętli'], 'Dzięki temu inni nie czekają na całą pętlę, ale mogą zobaczyć pracę w połowie.'),
    89: Q('D', 'Pięć tysięcy kont, blokada na każdym koncie. Co to daje?', ['Mniej pamięci', 'Brak ryzyka zakleszczeń', 'Jeden wątek obsłuży wszystkie konta', 'Przelewy między różnymi kontami idą równolegle'], 'Za to przy dwóch kontach naraz trzeba pilnować kolejności blokad.'),
    90: Q('A', 'Jaki jest typowy objaw za szerokiej blokady?', ['Więcej wątków nie zwiększa szybkości', 'Wyniki są czasem o jeden za małe', 'Program zużywa 100% wszystkich rdzeni', 'Kompilacja trwa coraz dłużej'], 'Wątki stoją w kolejce, a procesor się nudzi.'),
    91: Q('B', 'Jaki jest typowy objaw brakującej blokady?', ['Program zawsze stoi', 'Wynik jest czasem zły', 'Kod się nie kompiluje', 'Każde uruchomienie kończy się tym samym wyjątkiem'], 'Błąd pojawia się nieregularnie, dlatego trudno go złapać testem.'),
    92: Q('D', 'Co zrobi synchronized (5) { }?', ['Zablokuje liczbę 5', 'Zadziała jak bez blokady', 'Rzuci wyjątek po uruchomieniu', 'Nie skompiluje się'], 'Blokadą musi być obiekt, a 5 to typ prosty int.'),
    93: Q('B', 'Dwie metody zmieniają saldo: jedna z synchronized, druga z ReentrantLock. Czy to ochrona?', ['Tak, obie blokują', 'Nie, to dwie różne blokady', 'Tak, jeśli są w jednej klasie', 'Nie, ReentrantLock działa tylko przy odczycie'], 'Wybierz jeden sposób dla danego pola i trzymaj się go wszędzie.'),
    94: Q('A', 'Zadanie ma czekać, aż pojawi się element. while (list.isEmpty()) { } w bloku synchronized. Co jest źle?', ['Nikt inny nie wejdzie, żeby dodać element', 'Pętla skończy się za szybko', 'Lista sama się opróżni', 'isEmpty() zwolni blokadę po pierwszym obrocie'], 'Użyj wait(), a najlepiej gotowej BlockingQueue.'),
    95: Q('B', 'Czemu nie wypisywać długich logów w bloku?', ['Logi się skasują', 'Zapis bywa wolny, a inni czekają', 'println() zwalnia blokadę', 'Konsola nie działa w wielu wątkach'], 'Przygotuj dane w bloku, a wypisz po wyjściu.'),
    96: Q('D', 'Klasa Account jest z biblioteki i nie wiesz, czego używa jako blokady. Jak chronić własny zestaw kroków?', ['synchronized (account) na pewno wystarczy', 'Skopiować klasę do projektu', 'Uśpić wątek między krokami', 'Własną blokadą wokół każdego użycia'], 'Działa to pod warunkiem, że cały Twój kod sięga po konto tylko przez tę blokadę.'),
    97: Q('C', 'Ile razy trzeba wyjść z zagnieżdżonych bloków tej samej blokady, żeby ją zwolnić?', ['Raz, z dowolnego', 'Wcale', 'Tyle razy, ile razy się weszło', 'Zawsze dwa, bez względu na liczbę wejść'], 'Java liczy wejścia. Dopiero po ostatnim wyjściu wchodzi inny wątek.'),
    98: Q('A', 'Które zdanie o synchronized jest prawdziwe?', ['Chroni kod, a dane tylko gdy wszyscy go używają', 'Zamraża obiekt, więc nikt nie zmieni jego pól', 'Blokuje wszystkie wątki w programie', 'Działa także między dwoma programami'], 'Kto sięga po pole bez blokady, nie zostanie zatrzymany.'),
    99: Q('C', 'Metoda liczy raport przez 10 sekund na chronionych danych. Jak skrócić blokadę?', ['Podzielić raport na 10 wątków w bloku', 'Usunąć blokadę na czas raportu', 'Skopiować dane w bloku, liczyć poza nim', 'Wywoływać metodę tylko raz dziennie, o północy'], 'Raport opisuje stan z chwili kopii, a inni czekają tylko na kopiowanie.'),
    100: Q('D', 'Co najkrócej podsumowuje dobre użycie synchronized?', ['Jak najwięcej bloków', 'Cała klasa pod blokadą static', 'Nowa blokada w każdej metodzie', 'Jedna blokada na powiązane dane, krótki blok'], 'I każdy dostęp do tych danych, także odczyt, przez tę blokadę.'),
  },
  grafiki: [
    { plik: 'q-blokada', pytania: [2, 3, 5, 14, 53, 72], svg: ['warstwy', { title: 'Klasa Shop: co jest blokadą?',
      alt: 'synchronized void: this. static synchronized: Shop.class. synchronized lock: pole lock. new Object: żadna wspólna.',
      rows: [{ name: 'synchronized void', desc: 'obiekt, na którym wołasz metodę', tag: 'this', tone: 'net' }, { name: 'static synchronized', desc: 'jedna dla wszystkich obiektów', tag: 'Shop.class', tone: 'vio' }, { name: 'synchronized (lock)', desc: 'wskazany obiekt', tag: 'lock', tone: 'ok' }, { name: 'new Object()', desc: 'nowa przy każdym wejściu', tag: 'żadna', tone: 'no' }], note: 'Pole static potrzebuje blokady wspólnej dla wszystkich obiektów.' }] },
    { plik: 'q-kolejka', pytania: [1, 10, 38, 41, 44], svg: ['przeplyw', { title: 'Dwa wątki, jedna blokada',
      alt: 'A zajmuje blokadę, B czeka, A zapisuje i zwalnia, B wchodzi i widzi zmianę.',
      steps: [{ code: 'A wchodzi', lines: ['zajmuje', 'blokadę'], tone: 'net' }, { code: 'B czeka', lines: ['stan', 'BLOCKED'], tone: 'host' }, { code: 'A wychodzi', lines: ['count = 1,', 'blokada wolna'], tone: 'net' }, { code: 'B wchodzi', lines: ['widzi 1,', 'zapisuje 2'], tone: 'ok' }],
      note: 'Blokada daje dwie rzeczy: kolejkę i widoczność zmian.' }] },
    { plik: 'q-zwolnienie', pytania: [12, 13, 66, 76, 77, 97], svg: ['warstwy', { title: 'Czy blokada się zwolni?',
      alt: 'return i wyjątek tak, wait tak na czas czekania, sleep i join nie.',
      rows: [{ name: 'return, break', desc: 'wyjście z bloku', tag: 'tak', tone: 'ok' }, { name: 'wyjątek', desc: 'też wychodzi z bloku', tag: 'tak', tone: 'ok' }, { name: 'lock.wait()', desc: 'na czas czekania', tag: 'tak', tone: 'net' }, { name: 'Thread.sleep()', desc: 'wątek śpi z blokadą w ręku', tag: 'nie', tone: 'no' }, { name: 'thread.join()', desc: 'może skończyć się zakleszczeniem', tag: 'nie', tone: 'no' }], note: 'Nie czekaj na nic wolnego, gdy trzymasz blokadę.' }] },
    { plik: 'q-czas', pytania: [7, 20, 57, 58, 90], svg: ['warstwy', { title: '4 wątki, po 10 rund, praca 10 ms',
      alt: 'Praca w bloku 400 ms, praca poza blokiem 100 ms.',
      rows: [{ name: 'praca w bloku', desc: '40 rund, jedna po drugiej', tag: 'około 400 ms', tone: 'no' }, { name: 'praca poza nim', desc: '10 rund na wątek, równolegle', tag: 'około 100 ms', tone: 'ok' }], note: 'W bloku zostaw tylko odczyt i zmianę wspólnego stanu.' }] },
    { plik: 'q-kolejnosc', pytania: [34, 35, 36], svg: ['warstwy', { title: 'Przelewy A do B i B do A naraz',
      alt: 'Kolejność nadawca, odbiorca grozi zakleszczeniem. Kolejność według numeru jest bezpieczna.',
      rows: [{ name: 'najpierw nadawca', desc: 'jeden trzyma A, drugi trzyma B', tag: 'zakleszczenie', tone: 'no' }, { name: 'mniejszy numer', desc: 'oba zaczynają od konta A', tag: 'działa', tone: 'ok' }], note: 'Wszystkie wątki muszą zajmować blokady w tej samej kolejności.' }] },
  ],
};
